import type { Request } from 'express';

/** Current timestamp, isolated so it can be stubbed in tests. */
export const getCurrentDate = (): Date => new Date();

/**
 * Best-effort caller identity.
 *
 * Submissions carry an explicit `userId` (the SDK resolves the visitor's public
 * IP client-side). Tracking events do not, so we fall back to the request IP so
 * that events can still be grouped per visitor.
 */
export const getRequestIp = (request: Request): string => {
  const forwarded = request.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    return forwarded[0].trim();
  }
  return request.ip ?? 'unknown';
};

/** `YYYY-MM-DD` bucket key, used for the submissions-by-date series. */
export const toDateKey = (value: Date): string =>
  value.toISOString().slice(0, 10);

/** Rounds to at most `places` decimals, avoiding long floating-point tails. */
export const round = (value: number, places = 2): number => {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
};

/** Counts occurrences of each key produced by `pick`. */
export const tally = <T>(
  items: T[],
  pick: (item: T) => string | undefined | null,
): Record<string, number> =>
  items.reduce<Record<string, number>>((acc, item) => {
    const key = pick(item);
    if (key) acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {});

/** True when a submitted value should count as "not answered". */
export const isEmptyValue = (value: unknown): boolean =>
  value === null ||
  value === undefined ||
  value === '' ||
  (Array.isArray(value) && value.length === 0);

/** Renders a submitted value as a string for frequency counting. */
export const valueToLabel = (value: unknown): string => {
  if (value === null || value === undefined) return '';
  if (Array.isArray(value)) return value.join(', ');
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
};
