const KEY = "utekos:analytics:cart-events:v1";
const WINDOW_MS = 30 * 60 * 1000;
const MAX_ENTRIES = 50;
type Seen = Record<string, number>;
let memory: Seen = {};

/**
 * One add_to_cart and one remove_from_cart per cart and variant per 30 minutes.
 * The first event goes out at once, so a page exit or checkout cannot lose it.
 * Repeats never reach the collector, and therefore no advertising platform.
 * Quantity and value are complete in view_cart, begin_checkout and purchase.
 */
export function claimCartEvent(
  eventName: string,
  cartId: string,
  variantId: string,
  now = Date.now(),
) {
  let seen = memory;
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (stored && typeof stored === "object") seen = { ...(stored as Seen), ...memory };
  } catch {
    /* Storage access may be denied; this page still deduplicates in memory. */
  }
  const active = Object.fromEntries(
    Object.entries(seen).filter(
      ([, at]) => typeof at === "number" && at <= now && now - at < WINDOW_MS,
    ),
  );
  const key = `${eventName}|${cartId}|${variantId}`;
  if (active[key] !== undefined) return false;
  active[key] = now;
  memory = Object.fromEntries(
    Object.entries(active).sort((a, b) => b[1] - a[1]).slice(0, MAX_ENTRIES),
  );
  try {
    localStorage.setItem(KEY, JSON.stringify(memory));
  } catch {
    /* Kept in memory. */
  }
  return true;
}
