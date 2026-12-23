import assert from 'node:assert/strict';
import { test } from 'node:test';
import { initialStock, reserve } from '../../src/stock.ts';

test('reserve accepts a digital gift card, which has no stock record, without changing levels', () => {
  const levels = initialStock();

  const result = reserve(levels, [{ productId: 'giftcard', quantity: 1 }]);

  assert.deepEqual(result, { ok: true, levels: initialStock() });
});
