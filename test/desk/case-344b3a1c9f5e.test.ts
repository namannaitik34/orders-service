import assert from 'node:assert/strict';
import { test } from 'node:test';
import { productDetails } from '../../src/catalog.ts';
import { createRouter } from '../../src/router.ts';
import { createStore } from '../../src/store.ts';

test('productDetails reports unknown_product for an id not in the catalog', () => {
  assert.deepEqual(productDetails('teapot'), { ok: false, reason: 'unknown_product' });
});

test('GET /products/teapot replies 404 unknown_product', () => {
  const route = createRouter(createStore());
  const url = new URL('http://localhost/products/teapot');
  assert.deepEqual(route({ method: 'GET', url, body: null }), {
    status: 404,
    body: { ok: false, reason: 'unknown_product' },
  });
});
