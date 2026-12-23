import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cancelOrder, findOrder, placeOrder } from '../src/orders.ts';
import { salesReport } from '../src/reports.ts';
import { availableUnits } from '../src/stock.ts';
import { createStore } from '../src/store.ts';
import { parseOrderInput, parseShippingInput } from '../src/validate.ts';

const address = { street: 'A 1', postcode: '1', country: 'DE' };
const meta = { id: 'ord-2000', now: new Date('2026-03-01T00:00:00Z') };

test('an order is placed, found and cancelled once', () => {
  const { state } = createStore();
  const input = { lines: [{ productId: 'lamp', quantity: 1 }], code: 'WELCOME10', address };
  const placed = placeOrder(state, input, meta);
  assert.ok(placed.ok);
  assert.equal(placed.order.totalCents, 5900 - 590 + 690);
  assert.equal(findOrder(placed.state, 'ord-2000')?.status, 'placed');

  const cancelled = cancelOrder(placed.state, 'ord-2000');
  assert.ok(cancelled.ok);
  assert.equal(availableUnits(cancelled.state.stock, 'lamp'), 1_000_000);
  assert.deepEqual(cancelOrder(cancelled.state, 'ord-2000'), {
    ok: false,
    reason: 'already_cancelled',
  });
});

test('orders reject an empty cart and unknown products', () => {
  const { state } = createStore();
  assert.deepEqual(placeOrder(state, { lines: [], address }, meta), {
    ok: false,
    reason: 'empty_cart',
  });
  const unknown = { lines: [{ productId: 'x', quantity: 1 }], address };
  assert.deepEqual(placeOrder(state, unknown, meta), { ok: false, reason: 'unknown_product' });
});

test('the sales report summarises a day', () => {
  const orders = Object.values(createStore().state.orders);
  const report = salesReport(orders, '2026-01-16');
  assert.equal(report.orderCount, 1);
  assert.equal(report.topProductId, 'notebook');
  assert.equal(salesReport(orders).orderCount, 2);
});

test('request bodies are validated', () => {
  assert.equal(parseOrderInput(null), null);
  assert.equal(parseOrderInput({ lines: [null] }), null);
  assert.equal(parseOrderInput({ lines: [{ productId: 'mug', quantity: 0 }] }), null);
  assert.equal(parseShippingInput({ weightGrams: -1 }), null);
  assert.ok(parseShippingInput({ weightGrams: 1, address }));
});
