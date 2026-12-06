import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:net';
import { findFreePort } from './port.js';

/**
 * Regression: the probe used to bind 0.0.0.0 while express binds "::", so a
 * process holding only the IPv6 address was reported free and startup crashed.
 */
test('a port held the way express holds it is treated as taken', async () => {
  const start = 4400;
  const blocker = createServer();
  await new Promise(r => blocker.listen(start, r));   // no host: dual-stack, same as express

  try {
    const chosen = await findFreePort(start);
    assert.notEqual(chosen, start, 'must skip the blocked port');

    // and the port it chose must really be listenable
    const real = createServer();
    await new Promise((resolve, reject) => {
      real.once('error', reject);
      real.listen(chosen, resolve);
    });
    await new Promise(r => real.close(r));
  } finally {
    await new Promise(r => blocker.close(r));
  }
});

test('an untouched range returns its first port', async () => {
  assert.equal(await findFreePort(4500), 4500);
});

test('a port that answers but was never bindable-blocked is still skipped', async () => {
  // Mimics the Windows case: something is serving the port even though a second
  // bind would succeed. Detection must be by connection, not only by binding.
  const start = 4600;
  const squatter = createServer(socket => socket.end());
  await new Promise(r => squatter.listen(start, r));
  try {
    assert.notEqual(await findFreePort(start), start);
  } finally {
    await new Promise(r => squatter.close(r));
  }
});
