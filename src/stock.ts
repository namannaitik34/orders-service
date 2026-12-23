import { findProduct } from './catalog.ts';
import type { CartLine } from './types.ts';

export interface StockLevel {
  onHand: number;
  reserved: number;
}

/** Stock records by product id. Digital goods and unlisted items have no record. */
export type StockLevels = Readonly<Record<string, StockLevel>>;

export type ReserveResult =
  | { ok: true; levels: StockLevels }
  | { ok: false; reason: 'insufficient_stock'; productId: string };

export function initialStock(): StockLevels {
  const physical = [
    'mug', 'kettle', 'board', 'notebook', 'pen', 'lamp', 'bottle', 'blanket', 'lantern',
  ];
  return Object.fromEntries(physical.map((id) => [id, { onHand: 1_000_000, reserved: 0 }]));
}

/** Units free to sell. A product without a stock record has none. */
export function availableUnits(levels: StockLevels, productId: string): number {
  const level = levels[productId];
  return level ? level.onHand - level.reserved : 0;
}

/**
 * Reserves every line or none, failing with `insufficient_stock` on the first short line.
 * Digital goods without a stock record are accepted unreserved; other products without one are short.
 */
export function reserve(levels: StockLevels, lines: readonly CartLine[]): ReserveResult {
  const next = { ...levels };
  for (const { productId, quantity } of lines) {
    const level = next[productId];
    if (!level && findProduct(productId)?.category === 'digital') continue;
    if (!level || level.onHand - level.reserved < quantity) {
      return { ok: false, reason: 'insufficient_stock', productId };
    }
    next[productId] = { ...level, reserved: level.reserved + quantity };
  }
  return { ok: true, levels: next };
}

export function release(levels: StockLevels, lines: readonly CartLine[]): StockLevels {
  const next = { ...levels };
  for (const { productId, quantity } of lines) {
    const level = next[productId];
    if (level) next[productId] = { ...level, reserved: Math.max(0, level.reserved - quantity) };
  }
  return next;
}
