import type { OrderInput } from './orders.ts';
import type { Address, CartLine } from './types.ts';

const MAX_LINES = 100;
const MAX_QUANTITY = 1000;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isCartLine(value: unknown): value is CartLine {
  if (!isObject(value) || typeof value.productId !== 'string') return false;
  const { quantity } = value;
  return Number.isInteger(quantity) && Number(quantity) > 0 && Number(quantity) <= MAX_QUANTITY;
}

function isAddress(value: unknown): value is Address {
  return (
    isObject(value) &&
    typeof value.street === 'string' &&
    typeof value.postcode === 'string' &&
    typeof value.country === 'string'
  );
}

/** Returns the typed input, or null when the request body has the wrong shape. */
export function parseOrderInput(body: unknown): OrderInput | null {
  if (!isObject(body)) return null;
  const { lines, code, address } = body;
  if (!Array.isArray(lines) || lines.length > MAX_LINES || !lines.every(isCartLine)) return null;
  if (code !== undefined && typeof code !== 'string') return null;
  if (address !== undefined && !isAddress(address)) return null;
  return { lines, code, address };
}

export function parseShippingInput(
  body: unknown,
): { weightGrams: number; address?: Address } | null {
  if (!isObject(body)) return null;
  const { weightGrams, address } = body;
  if (typeof weightGrams !== 'number' || !(weightGrams >= 0 && weightGrams <= 1e9)) return null;
  if (address !== undefined && !isAddress(address)) return null;
  return { weightGrams, address };
}
