export interface Reply {
  status: number;
  body: unknown;
}

export interface RouteRequest {
  method: string;
  url: URL;
  body: unknown;
}

const STATUS_BY_REASON: Record<string, number> = {
  not_found: 404,
  unknown_product: 404,
  already_cancelled: 409,
  insufficient_stock: 409,
};

export const ok = (body: unknown, status = 200): Reply => ({ status, body });

export const fail = (reason: string): Reply => ({
  status: STATUS_BY_REASON[reason] ?? 422,
  body: { ok: false, reason },
});

export const badRequest = (): Reply => ({
  status: 400,
  body: { ok: false, reason: 'bad_request' },
});
