import { applyDiscount } from './discounts.ts';
import { priceCart } from './pricing.ts';
import { quoteShipping } from './shipping.ts';
import { release, reserve, type StockLevels } from './stock.ts';
import type { Address, CartLine, Order } from './types.ts';

export interface ShopState {
  orders: Readonly<Record<string, Order>>;
  stock: StockLevels;
}

export interface OrderInput {
  lines: CartLine[];
  code?: string;
  address?: Address;
}

type Changed = { ok: true; order: Order; state: ShopState };

export type PlaceResult =
  | Changed
  | {
      ok: false;
      reason:
        | 'empty_cart'
        | 'unknown_product'
        | 'unknown_code'
        | 'below_minimum'
        | 'expired'
        | 'insufficient_stock';
    };

export type CancelResult = Changed | { ok: false; reason: 'not_found' | 'already_cancelled' };

export function findOrder(state: ShopState, id: string): Order | undefined {
  return state.orders[id];
}

function save(state: ShopState, order: Order, stock: StockLevels): Changed {
  return { ok: true, order, state: { stock, orders: { ...state.orders, [order.id]: order } } };
}

export function placeOrder(
  state: ShopState,
  input: OrderInput,
  meta: { id: string; now: Date },
): PlaceResult {
  if (input.lines.length === 0) return { ok: false, reason: 'empty_cart' };
  const priced = priceCart(input.lines);
  if (!priced.ok) return { ok: false, reason: priced.reason };
  const discount = input.code ? applyDiscount(input.code, priced.subtotalCents, meta.now) : null;
  if (discount && !discount.ok) return { ok: false, reason: discount.reason };
  const reserved = reserve(state.stock, input.lines);
  if (!reserved.ok) return { ok: false, reason: reserved.reason };
  const shipping = quoteShipping(priced.weightGrams, input.address);
  const discountCents = discount?.discountCents ?? 0;
  const order: Order = {
    id: meta.id,
    createdAt: meta.now.toISOString(),
    status: 'placed',
    lines: priced.lines,
    subtotalCents: priced.subtotalCents,
    discountCents,
    shippingCents: shipping.costCents,
    totalCents: priced.subtotalCents - discountCents + shipping.costCents,
    address: input.address,
  };
  return save(state, order, reserved.levels);
}

/** Cancels a placed order and returns its units to stock. */
export function cancelOrder(state: ShopState, id: string): CancelResult {
  const order = Object.hasOwn(state.orders, id) ? state.orders[id] : undefined;
  if (!order) return { ok: false, reason: 'not_found' };
  if (order.status === 'cancelled') return { ok: false, reason: 'already_cancelled' };
  return save(state, { ...order, status: 'cancelled' }, release(state.stock, order.lines));
}
