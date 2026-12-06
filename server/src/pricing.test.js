import test from 'node:test';
import assert from 'node:assert/strict';
import { computeTotals, rupeesToPaise, upiLink } from './pricing.js';

process.env.SHIPPING_FEE = '79';
process.env.FREE_SHIPPING_ABOVE = '1500';

test('single shop, under free-shipping threshold', () => {
  const t = computeTotals([{ shopId: 'a', pricePaise: 120000, qty: 1 }], { a: 10 });
  assert.equal(t.subtotalPaise, 120000);
  assert.equal(t.shippingPaise, 7900);
  assert.equal(t.totalPaise, 127900);
  assert.deepEqual(t.payouts, [{ shop: 'a', grossPaise: 120000, commissionPaise: 12000, netPaise: 108000, status: 'due' }]);
});

test('free shipping at exactly the threshold', () => {
  const t = computeTotals([{ shopId: 'a', pricePaise: 150000, qty: 1 }], { a: 10 });
  assert.equal(t.shippingPaise, 0);
  assert.equal(t.totalPaise, 150000);
});

test('two shops split commission separately and payouts sum to subtotal', () => {
  const t = computeTotals(
    [{ shopId: 'a', pricePaise: 99900, qty: 2 }, { shopId: 'b', pricePaise: 45000, qty: 1 }],
    { a: 12, b: 8 },
  );
  assert.equal(t.subtotalPaise, 244800);
  const byShop = Object.fromEntries(t.payouts.map(p => [p.shop, p]));
  assert.equal(byShop.a.grossPaise, 199800);
  assert.equal(byShop.a.commissionPaise, 23976);
  assert.equal(byShop.b.commissionPaise, 3600);
  const summed = t.payouts.reduce((s, p) => s + p.netPaise + p.commissionPaise, 0);
  assert.equal(summed, t.subtotalPaise, 'no paise may be lost or invented');
});

test('odd amounts never lose a paise', () => {
  const t = computeTotals([{ shopId: 'a', pricePaise: 33333, qty: 3 }], { a: 7 });
  const p = t.payouts[0];
  assert.equal(p.netPaise + p.commissionPaise, p.grossPaise);
});

test('missing commission falls back to 10 percent', () => {
  const t = computeTotals([{ shopId: 'z', pricePaise: 100000, qty: 1 }], {});
  assert.equal(t.payouts[0].commissionPaise, 10000);
});

test('rupeesToPaise avoids float drift', () => {
  assert.equal(rupeesToPaise(1299.99), 129999);
  assert.equal(rupeesToPaise(0.1 + 0.2), 30);
});

test('upi link carries the exact rupee amount', () => {
  process.env.UPI_ID = 'shop@okaxis';
  const link = upiLink({ amountPaise: 127900, orderNo: 'SR-1001' });
  assert.match(link, /am=1279\.00/);
  assert.match(link, /pa=shop%40okaxis/);
});
