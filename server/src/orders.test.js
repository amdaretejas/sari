/**
 * End-to-end test of the money path: place an order, reserve stock, submit the
 * UPI reference, verify it as admin, and check what each shop is owed.
 * Runs against a throwaway in-memory MongoDB; nothing external is needed.
 */
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';

process.env.JWT_SECRET = 'test-secret';
process.env.COMMISSION_PCT = '10';
process.env.SHIPPING_FEE = '79';
process.env.FREE_SHIPPING_ABOVE = '1500';
process.env.UPI_ID = 'test@okaxis';
process.env.CORS_ORIGINS = 'http://localhost:5173';
process.env.GOOGLE_CLIENT_ID = 'unused-in-this-test';

let mongod, server, base;
const { User, Shop, Product, Order } = await import('./models.js');

before(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri() + 'saree_test');

  const express = (await import('express')).default;
  const { attachUser } = await import('./auth.js');
  const app = express();
  app.use(express.json());
  app.use(attachUser);
  app.use('/api/orders', (await import('./routes/orders.js')).default);
  app.use('/api/admin', (await import('./routes/admin.js')).default);
  app.use('/api', (await import('./routes/catalog.js')).default);

  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  server?.close();
  await mongoose.disconnect();
  await mongod?.stop();
});

const token = u => jwt.sign({ uid: String(u._id), role: u.role, typ: 'session' }, process.env.JWT_SECRET);

const call = (path, { user, method = 'GET', body } = {}) =>
  fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json', ...(user ? { authorization: `Bearer ${token(user)}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  }).then(async r => ({ status: r.status, body: await r.json() }));

const ADDRESS = {
  name: 'Lakshmi', phone: '9876543210', line1: '12 Main Road',
  city: 'Pune', state: 'Maharashtra', pincode: '411001',
};

async function fixture({ stock = 3, price = 120000, commissionPct = 10 } = {}) {
  await Promise.all([User, Shop, Product, Order].map(M => M.deleteMany({})));
  const buyer = await User.create({ email: 'buyer@test.com', role: 'customer' });
  const admin = await User.create({ email: 'admin@test.com', role: 'admin' });
  const owner = await User.create({ email: 'owner@test.com', role: 'seller' });
  const shop = await Shop.create({ owner: owner._id, name: 'Kala Sarees', phone: '9000000000', status: 'approved', commissionPct });
  const product = await Product.create({
    shop: shop._id, title: 'Red Kanjivaram silk saree', pricePaise: price, stock,
    images: [{ url: 'https://example.com/a.jpg' }], status: 'active',
  });
  return { buyer, admin, owner, shop, product };
}

test('a sale: order, pay, verify, and the shop is owed the right amount', async () => {
  const { buyer, admin, shop, product } = await fixture();

  const placed = await call('/api/orders', {
    user: buyer, method: 'POST',
    body: { items: [{ productId: String(product._id), qty: 2 }], address: ADDRESS },
  });
  assert.equal(placed.status, 201, JSON.stringify(placed.body));

  const order = placed.body.order;
  assert.equal(order.subtotalPaise, 240000);
  assert.equal(order.shippingPaise, 0, 'over the free shipping threshold');
  assert.equal(order.totalPaise, 240000);
  assert.equal(order.status, 'awaiting_payment');
  assert.match(placed.body.upi.link, /am=2400\.00/);
  assert.equal(order.payouts, undefined, 'a customer must never see commission figures');

  assert.equal((await Product.findById(product._id)).stock, 1, 'stock was reserved');

  const paid = await call(`/api/orders/${order._id}/paid`, {
    user: buyer, method: 'POST', body: { utr: '412345678901' },
  });
  assert.equal(paid.status, 200);
  assert.equal(paid.body.order.payment.status, 'submitted');

  const verified = await call(`/api/admin/orders/${order._id}/verify`, {
    user: admin, method: 'POST', body: { approve: true },
  });
  assert.equal(verified.status, 200);
  assert.equal(verified.body.order.status, 'confirmed');

  const payouts = await call('/api/admin/payouts', { user: admin });
  assert.equal(payouts.body.items.length, 1);
  const row = payouts.body.items[0];
  assert.equal(String(row.shop._id), String(shop._id));
  assert.equal(row.netPaise, 216000);
  assert.equal(row.commissionPaise, 24000);
  assert.equal(row.netPaise + row.commissionPaise, 240000, 'no money appears or disappears');

  const settled = await call(`/api/admin/payouts/${shop._id}/settle`, {
    user: admin, method: 'POST', body: { reference: 'UPI999' },
  });
  assert.equal(settled.body.settled, 1);
  assert.equal((await call('/api/admin/payouts', { user: admin })).body.items.length, 0);
});

test('the browser cannot set its own price', async () => {
  const { buyer, product } = await fixture();
  const res = await call('/api/orders', {
    user: buyer, method: 'POST',
    body: {
      items: [{ productId: String(product._id), qty: 1, pricePaise: 1, price: 1 }],
      address: ADDRESS, subtotalPaise: 1, totalPaise: 1,
    },
  });
  assert.equal(res.status, 201);
  assert.equal(res.body.order.subtotalPaise, 120000, 'price came from the database, not the request');
  assert.equal(res.body.order.items[0].pricePaise, 120000);
  assert.equal(res.body.order.totalPaise, 127900, 'shipping was recomputed too, not taken from the request');
});

test('ordering more than the stock is refused and reserves nothing', async () => {
  const { buyer, product } = await fixture({ stock: 1 });
  const res = await call('/api/orders', {
    user: buyer, method: 'POST',
    body: { items: [{ productId: String(product._id), qty: 2 }], address: ADDRESS },
  });
  assert.equal(res.status, 409);
  assert.equal((await Product.findById(product._id)).stock, 1, 'stock untouched');
});

test('two buyers racing for the last saree: exactly one wins', async () => {
  const { buyer, product } = await fixture({ stock: 1 });
  const other = await User.create({ email: 'other@test.com', role: 'customer' });

  const [a, b] = await Promise.all([
    call('/api/orders', { user: buyer, method: 'POST', body: { items: [{ productId: String(product._id), qty: 1 }], address: ADDRESS } }),
    call('/api/orders', { user: other, method: 'POST', body: { items: [{ productId: String(product._id), qty: 1 }], address: ADDRESS } }),
  ]);

  const wins = [a, b].filter(r => r.status === 201).length;
  assert.equal(wins, 1, 'the saree was sold exactly once');
  assert.equal((await Product.findById(product._id)).stock, 0);
});

test('rejecting a payment puts the saree back on sale', async () => {
  const { buyer, admin, product } = await fixture({ stock: 1 });
  const { body } = await call('/api/orders', {
    user: buyer, method: 'POST', body: { items: [{ productId: String(product._id), qty: 1 }], address: ADDRESS },
  });
  assert.equal((await Product.findById(product._id)).stock, 0);

  await call(`/api/admin/orders/${body.order._id}/verify`, {
    user: admin, method: 'POST', body: { approve: false, note: 'no payment found' },
  });
  assert.equal((await Product.findById(product._id)).stock, 1, 'stock returned');
});

test('cancelling returns the stock', async () => {
  const { buyer, product } = await fixture({ stock: 2 });
  const { body } = await call('/api/orders', {
    user: buyer, method: 'POST', body: { items: [{ productId: String(product._id), qty: 2 }], address: ADDRESS },
  });
  assert.equal((await Product.findById(product._id)).stock, 0);
  await call(`/api/orders/${body.order._id}/cancel`, { user: buyer, method: 'POST' });
  assert.equal((await Product.findById(product._id)).stock, 2);
});

test('a shop that is not approved is invisible and unbuyable', async () => {
  const { buyer, shop, product } = await fixture();
  await Shop.updateOne({ _id: shop._id }, { status: 'pending' });

  assert.equal((await call(`/api/products/${product._id}`)).status, 404);
  assert.equal((await call('/api/products')).body.items.length, 0);

  const res = await call('/api/orders', {
    user: buyer, method: 'POST', body: { items: [{ productId: String(product._id), qty: 1 }], address: ADDRESS },
  });
  assert.equal(res.status, 409);
});

test('a customer cannot reach the admin panel', async () => {
  const { buyer } = await fixture();
  assert.equal((await call('/api/admin/payouts', { user: buyer })).status, 403);
  assert.equal((await call('/api/admin/payouts')).status, 401);
});

test('a customer cannot open someone else’s order', async () => {
  const { buyer, product } = await fixture();
  const { body } = await call('/api/orders', {
    user: buyer, method: 'POST', body: { items: [{ productId: String(product._id), qty: 1 }], address: ADDRESS },
  });
  const stranger = await User.create({ email: 'stranger@test.com', role: 'customer' });
  assert.equal((await call(`/api/orders/${body.order._id}`, { user: stranger })).status, 404);
});

test('a bad address is rejected before any stock moves', async () => {
  const { buyer, product } = await fixture();
  const bad = { ...ADDRESS, pincode: '41' };
  const res = await call('/api/orders', {
    user: buyer, method: 'POST', body: { items: [{ productId: String(product._id), qty: 1 }], address: bad },
  });
  assert.equal(res.status, 400);
  assert.match(res.body.error, /6 digits/);
  assert.equal((await Product.findById(product._id)).stock, 3);
});

test('shipping is charged below the free threshold', async () => {
  const { buyer, product } = await fixture({ price: 50000 });
  const { body } = await call('/api/orders', {
    user: buyer, method: 'POST', body: { items: [{ productId: String(product._id), qty: 1 }], address: ADDRESS },
  });
  assert.equal(body.order.shippingPaise, 7900);
  assert.equal(body.order.totalPaise, 57900);
  const payout = (await Order.findById(body.order._id)).payouts[0];
  assert.equal(payout.grossPaise, 50000, 'the shop is never charged a share of delivery');
});

test('an order is refused while UPI is not configured', async () => {
  const { buyer, product } = await fixture();
  const saved = process.env.UPI_ID;
  delete process.env.UPI_ID;
  try {
    const res = await call('/api/orders', {
      user: buyer, method: 'POST',
      body: { items: [{ productId: String(product._id), qty: 1 }], address: ADDRESS },
    });
    assert.equal(res.status, 503, JSON.stringify(res.body));
    assert.equal((await Product.findById(product._id)).stock, 3, 'no stock may be reserved');
  } finally {
    process.env.UPI_ID = saved;
  }
});
