/**
 * The second step of an admin sign-in. The admin panel lives at a guessable
 * address, so these tests pin down the properties that make the code worth
 * having: a half-finished sign-in carries no authority, wrong codes are
 * refused, and guessing runs out.
 */
import test, { before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

process.env.JWT_SECRET = 'test-secret';
process.env.GOOGLE_CLIENT_ID = 'unused-in-this-test';

let mongod, server, base;
const { User } = await import('./models.js');
const { signOtpChallenge, startOtp, signToken } = await import('./auth.js');

before(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri() + 'otp_test');

  const express = (await import('express')).default;
  const { attachUser } = await import('./auth.js');
  const app = express();
  app.use(express.json());
  app.use(attachUser);
  app.use('/api/auth', (await import('./routes/auth.js')).default);

  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  server?.close();
  await mongoose.disconnect();
  await mongod?.stop();
});

const call = (path, { token, method = 'GET', body } = {}) =>
  fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  }).then(async r => ({ status: r.status, body: await r.json().catch(() => ({})) }));

let admin;
beforeEach(async () => {
  await User.deleteMany({});
  admin = await User.create({ email: 'admin@kappat.in', role: 'admin', name: 'Owner' });
});

test('a challenge token is not a session: it cannot open the admin panel', async () => {
  const challenge = signOtpChallenge(admin);
  const res = await call('/api/auth/me', { token: challenge });
  assert.equal(res.status, 401, 'half way through sign-in must carry no authority');
});

test('a finished session still works', async () => {
  const res = await call('/api/auth/me', { token: signToken(admin) });
  assert.equal(res.status, 200);
  assert.equal(res.body.user.email, 'admin@kappat.in');
});

test('the right code hands over a real session', async () => {
  const code = await startOtp(admin);
  const res = await call('/api/auth/otp', {
    method: 'POST', body: { challenge: signOtpChallenge(admin), code },
  });
  assert.equal(res.status, 200, JSON.stringify(res.body));

  const me = await call('/api/auth/me', { token: res.body.token });
  assert.equal(me.status, 200);
  assert.equal(me.body.user.role, 'admin');
});

test('a wrong code is refused', async () => {
  const code = await startOtp(admin);
  const wrong = code === '000000' ? '111111' : '000000';
  const res = await call('/api/auth/otp', {
    method: 'POST', body: { challenge: signOtpChallenge(admin), code: wrong },
  });
  assert.equal(res.status, 401);
});

test('guessing runs out after five tries, even with the right code last', async () => {
  const code = await startOtp(admin);
  const challenge = signOtpChallenge(admin);
  const wrong = code === '000000' ? '111111' : '000000';

  for (let i = 0; i < 5; i++) {
    const r = await call('/api/auth/otp', { method: 'POST', body: { challenge, code: wrong } });
    assert.equal(r.status, 401, `attempt ${i + 1}`);
  }
  const last = await call('/api/auth/otp', { method: 'POST', body: { challenge, code } });
  assert.equal(last.status, 401, 'the real code must not work once the tries are spent');
});

test('a code stops working after ten minutes', async () => {
  const code = await startOtp(admin);
  await User.updateOne({ _id: admin._id }, { 'otp.expiresAt': new Date(Date.now() - 1000) });
  const res = await call('/api/auth/otp', {
    method: 'POST', body: { challenge: signOtpChallenge(admin), code },
  });
  assert.equal(res.status, 401);
});

test('the code is never stored in a readable form', async () => {
  const code = await startOtp(admin);
  const raw = await User.findById(admin._id).lean();
  assert.ok(raw.otp.hash, 'a hash is kept');
  assert.notEqual(raw.otp.hash, code, 'the digits themselves are not');
  assert.ok(!JSON.stringify(raw).includes(code), 'nothing in the record spells the code out');
});

test('a used code cannot be used twice', async () => {
  const code = await startOtp(admin);
  const first = await call('/api/auth/otp', {
    method: 'POST', body: { challenge: signOtpChallenge(admin), code },
  });
  assert.equal(first.status, 200);
  const second = await call('/api/auth/otp', {
    method: 'POST', body: { challenge: signOtpChallenge(admin), code },
  });
  assert.equal(second.status, 401, 'replaying the same code must fail');
});
