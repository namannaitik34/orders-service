import assert from 'node:assert/strict';
import { test } from 'node:test';
import { priceCart } from '../../src/pricing.ts';
import { createRouter } from '../../src/router.ts';
import { createStore } from '../../src/store.ts';

const emptyPrice = { ok: true, currency: 'EUR', lines: [], subtotalCents: 0, weightGrams: 0 };

test('priceCart prices an empty cart as zero', () => {
  assert.deepEqual(priceCart([]), emptyPrice);
});

test('POST /cart/price with no lines replies 200 with zero totals', () => {
  const route = createRouter(createStore());
  const url = new URL('http://localhost/cart/price');
  assert.deepEqual(route({ method: 'POST', url, body: { lines: [] } }), {
    status: 200,
    body: { ...emptyPrice, discount: undefined, totalCents: 0 },
  });
});
