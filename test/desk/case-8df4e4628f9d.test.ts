import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyDiscount } from '../../src/discounts.ts';
import { createRouter } from '../../src/router.ts';
import { createStore } from '../../src/store.ts';

test('applyDiscount reports a retired code without an end date as expired', () => {
  assert.deepEqual(applyDiscount('FLASH25', 2000, new Date('2026-03-01T00:00:00Z')), {
    ok: false,
    reason: 'expired',
  });
});

test('POST /cart/price with FLASH25 replies with an expired discount and the full total', () => {
  const route = createRouter(createStore());
  const url = new URL('http://localhost/cart/price');
  const body = { lines: [{ productId: 'mug', quantity: 2 }], code: 'FLASH25' };
  const reply = route({ method: 'POST', url, body });
  assert.equal(reply.status, 200);
  const priced = reply.body as { discount: unknown; subtotalCents: number; totalCents: number };
  assert.deepEqual(priced.discount, { ok: false, reason: 'expired' });
  assert.equal(priced.totalCents, priced.subtotalCents);
});
