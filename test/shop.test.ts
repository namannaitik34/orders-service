import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findProduct, listProducts, productDetails } from '../src/catalog.ts';
import { applyDiscount } from '../src/discounts.ts';
import { intParam, paginate } from '../src/paging.ts';
import { priceCart } from '../src/pricing.ts';
import { quoteShipping } from '../src/shipping.ts';
import { availableUnits, initialStock, release, reserve } from '../src/stock.ts';

const now = new Date('2026-03-01T00:00:00Z');

test('catalog returns details with a display price', () => {
  const result = productDetails('mug');
  assert.ok(result.ok);
  assert.equal(result.product.displayPrice, '€12.00');
  assert.equal(findProduct('nothing'), undefined);
  assert.equal(listProducts().length, 10);
});

test('pricing totals lines and reports unknown products', () => {
  const priced = priceCart([{ productId: 'mug', quantity: 2 }, { productId: 'pen', quantity: 1 }]);
  assert.ok(priced.ok);
  assert.equal(priced.subtotalCents, 4500);
  assert.equal(priced.weightGrams, 760);
  assert.deepEqual(priceCart([{ productId: 'x', quantity: 1 }]), {
    ok: false,
    reason: 'unknown_product',
    productId: 'x',
  });
});

test('discounts apply, expire and enforce minimums', () => {
  assert.deepEqual(applyDiscount('welcome10', 2000, now), {
    ok: true,
    code: 'WELCOME10',
    discountCents: 200,
  });
  assert.deepEqual(applyDiscount('SUMMER20', 2000, now), {
    ok: false,
    reason: 'expired',
    endedOn: '2025-08-31',
  });
  assert.deepEqual(applyDiscount('BULK15', 2000, now), { ok: false, reason: 'below_minimum' });
  assert.deepEqual(applyDiscount('NOPE', 2000, now), { ok: false, reason: 'unknown_code' });
});

test('stock reserves all lines or none, and releases them', () => {
  const levels = initialStock();
  const reserved = reserve(levels, [{ productId: 'mug', quantity: 4 }]);
  assert.ok(reserved.ok);
  assert.equal(availableUnits(reserved.levels, 'mug'), 999_996);
  assert.equal(availableUnits(release(reserved.levels, [{ productId: 'mug', quantity: 4 }]), 'mug'), 1_000_000);
  const short = reserve({ mug: { onHand: 1, reserved: 0 } }, [{ productId: 'mug', quantity: 2 }]);
  assert.equal(short.ok, false);
});

test('shipping is priced by zone and started kilo', () => {
  const address = { street: 'A 1', postcode: '1', country: 'de' };
  assert.equal(quoteShipping(1500, address).costCents, 690);
  assert.equal(quoteShipping(500, { ...address, country: 'FR' }).costCents, 1190);
  assert.equal(quoteShipping(500, { ...address, country: 'JP' }).costCents, 2490);
});

test('paging slices and clamps', () => {
  const items = [1, 2, 3, 4, 5];
  assert.deepEqual(paginate(items, 2, 2).items, [3, 4]);
  assert.equal(paginate(items, 99, 2).page, 3);
  assert.equal(paginate(items, -1, 500).size, 50);
  assert.equal(intParam('abc', 7), 7);
  assert.equal(intParam('3', 7), 3);
});
