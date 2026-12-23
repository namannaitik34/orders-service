import { findProduct, listProducts, productDetails } from './catalog.ts';
import { applyDiscount } from './discounts.ts';
import { DEFAULT_PAGE_SIZE, intParam, paginate } from './paging.ts';
import { priceCart } from './pricing.ts';
import { badRequest, fail, ok, type Reply, type RouteRequest } from './reply.ts';
import { quoteShipping } from './shipping.ts';
import { availableUnits } from './stock.ts';
import type { Store } from './store.ts';
import { parseOrderInput, parseShippingInput } from './validate.ts';

export function pageOf<T>(items: readonly T[], url: URL): Reply {
  const page = intParam(url.searchParams.get('page'), 1);
  const size = intParam(url.searchParams.get('size'), DEFAULT_PAGE_SIZE);
  return ok(paginate(items, page, size));
}

export function getProducts({ url }: RouteRequest): Reply {
  return pageOf(listProducts(), url);
}

export function getProduct(id: string): Reply {
  const result = productDetails(id);
  return result.ok ? ok(result.product) : fail(result.reason);
}

export function getStock(store: Store, id: string): Reply {
  if (!findProduct(id)) return fail('unknown_product');
  return ok({ productId: id, available: availableUnits(store.state.stock, id) });
}

export function postCartPrice({ body }: RouteRequest): Reply {
  const input = parseOrderInput(body);
  if (!input) return badRequest();
  const priced = priceCart(input.lines);
  if (!priced.ok) return fail(priced.reason);
  const discount = input.code
    ? applyDiscount(input.code, priced.subtotalCents, new Date())
    : undefined;
  const totalCents = priced.subtotalCents - (discount?.ok ? discount.discountCents : 0);
  return ok({ ...priced, discount, totalCents });
}

export function postShippingQuote({ body }: RouteRequest): Reply {
  const input = parseShippingInput(body);
  if (!input) return badRequest();
  return ok(quoteShipping(input.weightGrams, input.address));
}
