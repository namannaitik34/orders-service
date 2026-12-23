export interface Discount {
  code: string;
  percent: number;
  status: 'active' | 'retired';
  minimumCents?: number;
  /** Last valid day (YYYY-MM-DD). Open-ended and manually retired codes may have none. */
  endsAt?: string;
}

export type DiscountResult =
  | { ok: true; code: string; discountCents: number }
  | { ok: false; reason: 'unknown_code' | 'below_minimum' }
  /** `endedOn` is left out when no end date was recorded. */
  | { ok: false; reason: 'expired'; endedOn?: string };

const DISCOUNTS: readonly Discount[] = [
  { code: 'WELCOME10', percent: 10, status: 'active' },
  { code: 'BULK15', percent: 15, status: 'active', minimumCents: 10_000, endsAt: '2099-12-31' },
  { code: 'SUMMER20', percent: 20, status: 'active', endsAt: '2025-08-31' },
  { code: 'FLASH25', percent: 25, status: 'retired' },
];

export function findDiscount(code: string): Discount | undefined {
  return DISCOUNTS.find((discount) => discount.code === code.toUpperCase());
}

export function isExpired(discount: Discount, now: Date): boolean {
  if (discount.status === 'retired') return true;
  return discount.endsAt !== undefined && discount.endsAt < now.toISOString().slice(0, 10);
}

export function applyDiscount(code: string, subtotalCents: number, now: Date): DiscountResult {
  const discount = findDiscount(code);
  if (!discount) return { ok: false, reason: 'unknown_code' };
  if (isExpired(discount, now)) {
    return discount.endsAt === undefined
      ? { ok: false, reason: 'expired' }
      : { ok: false, reason: 'expired', endedOn: discount.endsAt.slice(0, 10) };
  }
  if (subtotalCents < (discount.minimumCents ?? 0)) return { ok: false, reason: 'below_minimum' };
  const discountCents = Math.round((subtotalCents * discount.percent) / 100);
  return { ok: true, code: discount.code, discountCents };
}
