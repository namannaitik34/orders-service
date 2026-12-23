import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { createLogger } from '../src/logger.ts';
import { createRouter, type Router } from '../src/router.ts';
import { createApp } from '../src/server.ts';
import { createStore } from '../src/store.ts';

async function serve(t: TestContext, route: Router) {
  const dir = mkdtempSync(join(tmpdir(), 'orders-'));
  const logFile = join(dir, 'nested', 'service.log');
  const server = createApp(route, createLogger(logFile));
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => {
    server.close();
    rmSync(dir, { recursive: true, force: true });
  });
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const entries = () =>
    readFileSync(logFile, 'utf8').trim().split('\n').map((line) => JSON.parse(line));
  return { url, entries };
}

test('serves shop routes and logs successful requests', async (t) => {
  const { url, entries } = await serve(t, createRouter(createStore()));
  const paths = [
    '/health', '/products', '/products/mug', '/stock/mug', '/orders', '/orders/ord-1001',
    '/reports/sales',
  ];
  for (const path of paths) assert.equal((await fetch(url + path)).status, 200, path);
  const address = { street: 'A 1', postcode: '1', country: 'DE' };
  const post = (path: string, body: unknown) =>
    fetch(url + path, { method: 'POST', body: JSON.stringify(body) });
  const lines = [{ productId: 'mug', quantity: 1 }];
  assert.equal((await post('/cart/price', { lines })).status, 200);
  assert.equal((await post('/shipping/quote', { weightGrams: 10, address })).status, 200);
  assert.equal((await post('/orders', { lines, address })).status, 201);
  assert.equal((await post('/orders/ord-1003/cancel', {})).status, 200);
  assert.equal((await post('/orders', 'nonsense')).status, 400);
  assert.equal((await fetch(`${url}/missing`)).status, 404);
  assert.ok(entries().every((entry) => entry.level === 'info'));
  assert.equal(entries().length, 13);
});

test('an unhandled error returns 500 and logs one JSON line', async (t) => {
  const { url, entries } = await serve(t, () => {
    throw new RangeError('boom');
  });
  const response = await fetch(`${url}/x?y=1`, { method: 'POST', body: '{"a":1}' });
  assert.equal(response.status, 500);
  const [entry, ...rest] = entries();
  assert.equal(rest.length, 0);
  assert.equal(entry.level, 'error');
  assert.equal(entry.error.type, 'RangeError');
  assert.equal(entry.error.message, 'boom');
  assert.match(entry.error.stack, /server\.test\.ts:\d+/);
  assert.deepEqual(entry.request, { method: 'POST', path: '/x?y=1', body: { a: 1 } });
});
