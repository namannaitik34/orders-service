import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRouter } from '../../src/router.ts';
import { quoteShipping } from '../../src/shipping.ts';
import { createStore } from '../../src/store.ts';

test('quoteShipping without an address quotes a free in-store pickup', () => {
  assert.deepEqual(quoteShipping(700), { method: 'pickup', costCents: 0 });
});

test('POST /shipping/quote without an address replies with a free pickup', () => {
  const route = createRouter(createStore());
  const url = new URL('http://localhost/shipping/quote');
  assert.deepEqual(route({ method: 'POST', url, body: { weightGrams: 700 } }), {
    status: 200,
    body: { method: 'pickup', costCents: 0 },
  });
});
