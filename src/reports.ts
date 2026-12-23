import { sum } from './pricing.ts';
import type { Order } from './types.ts';

export interface SalesReport {
  orderCount: number;
  revenueCents: number;
  /** Best seller by units, or null when nothing was sold. */
  topProductId: string | null;
}

export function unitsByProduct(orders: readonly Order[]): Map<string, number> {
  const units = new Map<string, number>();
  for (const order of orders) {
    for (const { productId, quantity } of order.lines) {
      units.set(productId, (units.get(productId) ?? 0) + quantity);
    }
  }
  return units;
}

/** Summarises placed orders, optionally limited to one day (YYYY-MM-DD, UTC). */
export function salesReport(orders: readonly Order[], day?: string): SalesReport {
  const sold = orders.filter(
    (order) => order.status === 'placed' && (!day || order.createdAt.startsWith(day)),
  );
  const ranked = [...unitsByProduct(sold)].sort((a, b) => b[1] - a[1]);
  return {
    orderCount: sold.length,
    revenueCents: sum(sold.map((order) => order.totalCents)),
    topProductId: ranked[0]?.[0] ?? null,
  };
}
