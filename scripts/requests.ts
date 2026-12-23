export interface Call {
  method: 'GET' | 'POST';
  path: string;
  body?: unknown;
}

const IDS = ['mug', 'kettle', 'board', 'notebook', 'pen', 'lamp', 'bottle', 'blanket', 'lantern'];
const COUNTRIES = ['DE', 'DE', 'FR', 'NL', 'ES', 'US'];
const CODES = [undefined, undefined, undefined, 'WELCOME10', 'BULK15', 'SUMMER20', 'NOPE'];

const pick = <T>(values: readonly T[]): T => values[Math.floor(Math.random() * values.length)];
const upTo = (max: number): number => 1 + Math.floor(Math.random() * max);
const get = (path: string): Call => ({ method: 'GET', path });
const post = (path: string, body?: unknown): Call => ({ method: 'POST', path, body });

const lines = () =>
  Array.from({ length: upTo(3) }, () => ({ productId: pick(IDS), quantity: upTo(3) }));
const address = () => ({ street: `Main Street ${upTo(90)}`, postcode: '10115', country: pick(COUNTRIES) });

/** Everyday requests. Order lookups are handled by the caller, which tracks order ids. */
const NORMAL: (() => Call)[] = [
  () => get(`/products?page=${upTo(3)}&size=${pick([3, 5, 10])}`),
  () => get('/products'),
  () => get(`/products/${pick(IDS)}`),
  () => get(`/products/${pick(IDS)}`),
  () => get(`/stock/${pick(IDS)}`),
  () => post('/cart/price', { lines: lines(), code: pick(CODES) }),
  () => post('/cart/price', { lines: lines() }),
  () => post('/shipping/quote', { weightGrams: upTo(5000), address: address() }),
  () => post('/orders', { lines: lines(), address: address() }),
  () => post('/orders', { lines: lines(), address: address(), code: 'WELCOME10' }),
  () => get(`/orders?page=${upTo(2)}&size=10`),
  () => get('/reports/sales'),
  () => get('/reports/sales?day=2026-01-15'),
];

export const normalCall = (): Call => pick(NORMAL)();

/** Rare but legitimate inputs, introduced one at a time. */
export const UNUSUAL: readonly Call[] = [
  get('/products/teapot'),
  post('/cart/price', { lines: [] }),
  get('/products?page=1&size=0'),
  post('/cart/price', { lines: [{ productId: 'mug', quantity: 1 }], code: 'FLASH25' }),
  post('/orders', { lines: [{ productId: 'giftcard', quantity: 1 }], address: address() }),
  post('/shipping/quote', { weightGrams: 700 }),
  post('/orders/ord-999999/cancel'),
  get('/reports/sales?day=2020-01-01'),
];
