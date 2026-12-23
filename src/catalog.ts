import type { Product } from './types.ts';

const item = (
  id: string,
  name: string,
  category: Product['category'],
  priceCents: number,
  weightGrams: number,
): Product => ({ id, name, category, priceCents, weightGrams, currency: 'EUR' });

const PRODUCTS: readonly Product[] = [
  item('mug', 'Stoneware Mug', 'kitchen', 1200, 350),
  item('kettle', 'Gooseneck Kettle', 'kitchen', 4900, 1100),
  item('board', 'Oak Cutting Board', 'kitchen', 3200, 900),
  item('notebook', 'Dotted Notebook', 'office', 900, 250),
  item('pen', 'Brass Pen', 'office', 2100, 60),
  item('lamp', 'Desk Lamp', 'office', 5900, 1400),
  item('bottle', 'Steel Bottle', 'outdoor', 2400, 300),
  item('blanket', 'Picnic Blanket', 'outdoor', 3900, 800),
  item('lantern', 'Camp Lantern', 'outdoor', 2800, 450),
  item('giftcard', 'Digital Gift Card', 'digital', 2500, 0),
];

const BY_ID: Record<string, Product> = Object.create(null);
for (const product of PRODUCTS) BY_ID[product.id] = product;

export type ProductDetailsResult =
  | { ok: true; product: Product & { displayPrice: string } }
  | { ok: false; reason: 'unknown_product' };

export function listProducts(): readonly Product[] {
  return PRODUCTS;
}

export function findProduct(id: string): Product | undefined {
  return BY_ID[id];
}

export function formatPrice(cents: number): string {
  return `€${(cents / 100).toFixed(2)}`;
}

/** Product with a display price, or `unknown_product` when the id is not in the catalog. */
export function productDetails(id: string): ProductDetailsResult {
  const product = BY_ID[id];
  if (!product) return { ok: false, reason: 'unknown_product' };
  const displayPrice = formatPrice(product.priceCents);
  return { ok: true, product: { ...product, displayPrice } };
}
