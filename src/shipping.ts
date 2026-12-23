import type { Address } from './types.ts';

export interface Zone {
  name: 'domestic' | 'europe' | 'world';
  baseCents: number;
  perKiloCents: number;
}

export interface ShippingQuote {
  method: 'delivery' | 'pickup';
  costCents: number;
}

const DOMESTIC: Zone = { name: 'domestic', baseCents: 490, perKiloCents: 100 };
const EUROPE: Zone = { name: 'europe', baseCents: 990, perKiloCents: 200 };
const WORLD: Zone = { name: 'world', baseCents: 1990, perKiloCents: 500 };
const EUROPEAN = new Set(['AT', 'BE', 'DK', 'ES', 'FR', 'IT', 'NL', 'PL', 'PT', 'SE']);

export function zoneFor(country: string): Zone {
  const code = country.toUpperCase();
  if (code === 'DE') return DOMESTIC;
  return EUROPEAN.has(code) ? EUROPE : WORLD;
}

/** Quotes shipping. Without an address the goods are collected in store, which is free. */
export function quoteShipping(weightGrams: number, address?: Address): ShippingQuote {
  if (!address) return { method: 'pickup', costCents: 0 };
  const zone = zoneFor(address.country);
  const kilos = Math.ceil(weightGrams / 1000);
  return { method: 'delivery', costCents: zone.baseCents + kilos * zone.perKiloCents };
}
