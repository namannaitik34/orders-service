import * as orders from './orderRoutes.ts';
import { ok, type Reply, type RouteRequest } from './reply.ts';
import * as shop from './shopRoutes.ts';
import type { Store } from './store.ts';

type Handler = (request: RouteRequest, id: string) => Reply;

export type Router = (request: RouteRequest) => Reply;

export function createRouter(store: Store): Router {
  const routes: [method: string, path: RegExp, handler: Handler][] = [
    ['GET', /^\/health$/, () => ok({ status: 'up' })],
    ['GET', /^\/products$/, (request) => shop.getProducts(request)],
    ['GET', /^\/products\/([\w-]+)$/, (_, id) => shop.getProduct(id)],
    ['GET', /^\/stock\/([\w-]+)$/, (_, id) => shop.getStock(store, id)],
    ['POST', /^\/cart\/price$/, (request) => shop.postCartPrice(request)],
    ['POST', /^\/shipping\/quote$/, (request) => shop.postShippingQuote(request)],
    ['GET', /^\/orders$/, (request) => orders.getOrders(store, request)],
    ['POST', /^\/orders$/, (request) => orders.postOrder(store, request)],
    ['GET', /^\/orders\/(ord-\d+)$/, (_, id) => orders.getOrder(store, id)],
    ['POST', /^\/orders\/(ord-\d+)\/cancel$/, (_, id) => orders.postCancel(store, id)],
    ['GET', /^\/reports\/sales$/, (request) => orders.getSalesReport(store, request)],
  ];

  return (request) => {
    for (const [method, path, handler] of routes) {
      const match = method === request.method && path.exec(request.url.pathname);
      if (match) return handler(request, match[1] ?? '');
    }
    return { status: 404, body: { ok: false, reason: 'no_such_route' } };
  };
}
