import assert from 'node:assert/strict';
import { test } from 'node:test';
import { salesReport } from '../../src/reports.ts';

test('salesReport returns an empty report when no placed orders match the day', () => {
  assert.deepEqual(salesReport([], '2020-01-01'), {
    orderCount: 0,
    revenueCents: 0,
    topProductId: null,
  });
});
