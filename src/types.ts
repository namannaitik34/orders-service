export type Currency = 'EUR';

export interface Product {
  id: string;
  name: string;
  category: 'kitchen' | 'office' | 'outdoor' | 'digital';
  priceCents: number;
  currency: Currency;
  weightGrams: number;
}

export interface CartLine {
  productId: string;
  quantity: number;
}

export interface PricedLine extends CartLine {
  unitCents: number;
  totalCents: number;
  currency: Currency;
  weightGrams: number;
}

export interface Address {
  street: string;
  postcode: string;
  /** ISO 3166-1 alpha-2 code. */
  country: string;
}

export interface Order {
  id: string;
  createdAt: string;
  status: 'placed' | 'cancelled';
  lines: PricedLine[];
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  totalCents: number;
  /** Absent for orders collected in store. */
  address?: Address;
}
