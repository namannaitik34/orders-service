import { placeOrder, type OrderInput, type ShopState } from './orders.ts';
import { initialStock } from './stock.ts';

export interface Store {
  state: ShopState;
  nextId: number;
}

const HISTORY: { day: string; input: OrderInput }[] = [
  {
    day: '2026-01-15',
    input: {
      lines: [{ productId: 'mug', quantity: 2 }],
      address: { street: 'Lindenweg 4', postcode: '10115', country: 'DE' },
    },
  },
  {
    day: '2026-01-16',
    input: {
      lines: [{ productId: 'notebook', quantity: 3 }, { productId: 'pen', quantity: 1 }],
      address: { street: 'Rue Verte 9', postcode: '69001', country: 'FR' },
    },
  },
];

/** A fresh in-memory store holding a little order history. */
export function createStore(): Store {
  const store: Store = { state: { orders: {}, stock: initialStock() }, nextId: 1001 };
  for (const { day, input } of HISTORY) {
    const meta = { id: `ord-${store.nextId++}`, now: new Date(`${day}T12:00:00Z`) };
    const result = placeOrder(store.state, input, meta);
    if (result.ok) store.state = result.state;
  }
  return store;
}
