import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cancelOrder } from '../../src/orders.ts';
import { createRouter } from '../../src/router.ts';
import { createStore } from '../../src/store.ts';

test('cancelOrder reports not_found for an id with no order', () => {
  const { state } = createStore();
  assert.deepEqual(cancelOrder(state, 'ord-999999'), { ok: false, reason: 'not_found' });
});

test('POST /orders/ord-999999/cancel replies 404 not_found', () => {
  const route = createRouter(createStore());
  const url = new URL('http://localhost/orders/ord-999999/cancel');
  assert.deepEqual(route({ method: 'POST', url, body: null }), {
    status: 404,
    body: { ok: false, reason: 'not_found' },
  });
});
