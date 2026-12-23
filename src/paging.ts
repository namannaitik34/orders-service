export const DEFAULT_PAGE_SIZE = 5;
export const MAX_PAGE_SIZE = 50;

export interface Page<T> {
  items: T[];
  page: number;
  size: number;
  totalPages: number;
  pageNumbers: number[];
}

/** Parses an integer query value, using the fallback when it is missing or not an integer. */
export function intParam(value: string | null, fallback: number): number {
  if (value === null || value.trim() === '') return fallback;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : fallback;
}

/**
 * Returns one page of items. Any integers are accepted: `page` is clamped to the
 * available pages and `size` to 1..MAX_PAGE_SIZE.
 */
export function paginate<T>(items: readonly T[], page: number, size: number): Page<T> {
  const limit = Math.min(Math.max(size, 1), MAX_PAGE_SIZE);
  const totalPages = Math.ceil(items.length / limit);
  const current = Math.min(Math.max(page, 1), Math.max(totalPages, 1));
  const start = (current - 1) * limit;
  const pageNumbers = new Array(totalPages).fill(0).map((_, index) => index + 1);
  return {
    items: items.slice(start, start + limit),
    page: current,
    size: limit,
    totalPages,
    pageNumbers,
  };
}
