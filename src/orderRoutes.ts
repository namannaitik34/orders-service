import { cancelOrder, findOrder, placeOrder } from './orders.ts';
import { salesReport } from './reports.ts';
import { badRequest, fail, ok, type Reply, type RouteRequest } from './reply.ts';
import { pageOf } from './shopRoutes.ts';
import type { Store } from './store.ts';
import { parseOrderInput } from './validate.ts';

export function getOrders(store: Store, { url }: RouteRequest): Reply {
  return pageOf(Object.values(store.state.orders), url);
}

export function getOrder(store: Store, id: string): Reply {
  const order = findOrder(store.state, id);
  return order ? ok(order) : fail('not_found');
}

export function postOrder(store: Store, { body }: RouteRequest): Reply {
  const input = parseOrderInput(body);
  if (!input) return badRequest();
  const meta = { id: `ord-${store.nextId}`, now: new Date() };
  const result = placeOrder(store.state, input, meta);
  if (!result.ok) return fail(result.reason);
  store.state = result.state;
  store.nextId += 1;
  return ok(result.order, 201);
}

export function postCancel(store: Store, id: string): Reply {
  const result = cancelOrder(store.state, id);
  if (!result.ok) return fail(result.reason);
  store.state = result.state;
  return ok(result.order);
}

export function getSalesReport(store: Store, { url }: RouteRequest): Reply {
  const day = url.searchParams.get('day') ?? undefined;
  return ok(salesReport(Object.values(store.state.orders), day));
}
