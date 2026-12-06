import test from 'node:test';
import assert from 'node:assert/strict';
import { safeNext } from './safeNext.js';

test('keeps ordinary in-app paths', () => {
  assert.equal(safeNext('/checkout'), '/checkout');
  assert.equal(safeNext('/orders/123?x=1#top'), '/orders/123?x=1#top');
  assert.equal(safeNext('/saree/65f0a1b2c3'), '/saree/65f0a1b2c3');
});

test('refuses anything that leaves the site', () => {
  const bad = [
    'https://evil.com',
    '//evil.com',
    '/' + String.fromCharCode(92) + 'evil.com',
    String.fromCharCode(92, 92) + 'evil.com',
    '/%2F%2Fevil.com',
    '%2F%2Fevil.com',
    'javascript:alert(1)',
    '/javascript:alert(1)',
    '/' + String.fromCharCode(9) + 'evil',
    '/' + String.fromCharCode(10) + 'evil',
    'checkout',
    '',
  ];
  for (const b of bad) {
    assert.equal(safeNext(b), '/', 'must reject ' + JSON.stringify(b));
  }
});

test('refuses non-strings', () => {
  assert.equal(safeNext(null), '/');
  assert.equal(safeNext(undefined), '/');
  assert.equal(safeNext({}), '/');
});

test('honours a custom fallback', () => {
  assert.equal(safeNext('//evil.com', '/bag'), '/bag');
});
