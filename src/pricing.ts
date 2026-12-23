import { findProduct } from './catalog.ts';
import type { CartLine, Currency, PricedLine } from './types.ts';

export type PriceResult =
  | {
      ok: true;
      currency: Currency;
      lines: PricedLine[];
      subtotalCents: number;
      weightGrams: number;
    }
  | { ok: false; reason: 'unknown_product'; productId: string };

/** Currency reported when a cart has no lines to take one from. */
const DEFAULT_CURRENCY: Currency = 'EUR';

export function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

/** Prices every line of a cart. An empty cart is valid and totals zero. */
export function priceCart(cart: readonly CartLine[]): PriceResult {
  const lines: PricedLine[] = [];
  for (const { productId, quantity } of cart) {
    const product = findProduct(productId);
    if (!product) return { ok: false, reason: 'unknown_product', productId };
    lines.push({
      productId,
      quantity,
      unitCents: product.priceCents,
      totalCents: product.priceCents * quantity,
      currency: product.currency,
      weightGrams: product.weightGrams * quantity,
    });
  }
  return {
    ok: true,
    currency: lines[0]?.currency ?? DEFAULT_CURRENCY,
    lines,
    subtotalCents: sum(lines.map((line) => line.totalCents)),
    weightGrams: sum(lines.map((line) => line.weightGrams)),
  };
}
