import "server-only";

import { createHash } from "node:crypto";
import { getCache } from "@vercel/functions";
import { MAX_QUANTITY_PER_VARIANT } from "./limits";
import { CartBlockedError } from "./error";

const WINDOW_SECONDS = 10 * 60;
const BLOCK_SECONDS = 30 * 60;
// Beyond a full line twice over, the visitor has emptied and refilled the same
// variant repeatedly. Ordering ten of each size never reaches this.
const MAX_INCREASES_PER_VARIANT = MAX_QUANTITY_PER_VARIANT * 2;
const MAX_REJECTED = 5;

type Activity = {
  since: number;
  rejected: number;
  increases: Record<string, number>;
  blockedUntil?: number;
};
type Store = {
  get(key: string): Promise<unknown>;
  set(key: string, value: unknown, options: { ttl: number; name: string }): Promise<void>;
};
export type CartAbuseGuard = {
  assertAllowed(): Promise<void>;
  recordIncrease(variantId: string): Promise<void>;
  /** Throws CartBlockedError when this attempt starts the pause. */
  recordRejected(): Promise<void>;
};

// Mobile operators put many customers behind one address, so the browser type
// is part of the key. Only a hash is stored, and it expires by itself.
function visitorKey(ip: string, userAgent: string) {
  return `cart-guard:v1:${createHash("sha256").update(`${ip}|${userAgent}`).digest("hex")}`;
}

/**
 * Pauses additions only. Reading, reducing, removing and checkout stay open.
 * The counter is a best-effort safeguard: when the cache is unavailable the
 * customer can shop, and the quantity limit still applies.
 */
export function cartAbuseGuard(
  ip: string | undefined,
  userAgent: string | null,
  store?: Store,
  now: () => number = Date.now,
): CartAbuseGuard | undefined {
  if (!ip) return undefined;
  const key = visitorKey(ip, userAgent ?? "");
  const cache = () => store ?? getCache();

  async function read(): Promise<Activity | null> {
    try {
      const value = (await cache().get(key)) as Activity | null | undefined;
      if (!value) return null;
      const expires = value.blockedUntil ?? value.since + WINDOW_SECONDS * 1000;
      return expires > now() ? value : null;
    } catch {
      console.warn("cart_guard_unavailable", { operation: "read" });
      return null;
    }
  }
  async function record(change: (activity: Activity) => void) {
    const activity = (await read()) ?? { since: now(), rejected: 0, increases: {} };
    if (activity.blockedUntil) return activity;
    change(activity);
    if (
      activity.rejected >= MAX_REJECTED ||
      Object.values(activity.increases).some((count) => count > MAX_INCREASES_PER_VARIANT)
    ) {
      activity.blockedUntil = now() + BLOCK_SECONDS * 1000;
      console.warn("cart_guard_blocked", {
        rejected: activity.rejected,
        max_increases: Math.max(0, ...Object.values(activity.increases)),
      });
    }
    const expires = activity.blockedUntil ?? activity.since + WINDOW_SECONDS * 1000;
    try {
      await cache().set(key, activity, {
        ttl: Math.max(1, Math.ceil((expires - now()) / 1000)),
        name: "cart-guard",
      });
    } catch {
      console.warn("cart_guard_unavailable", { operation: "write" });
    }
    return activity;
  }
  function assertOpen(activity: Activity | null) {
    if (activity?.blockedUntil)
      throw new CartBlockedError(new Date(activity.blockedUntil).toISOString());
  }

  return {
    async assertAllowed() {
      assertOpen(await read());
    },
    async recordIncrease(variantId) {
      await record((activity) => {
        activity.increases[variantId] = (activity.increases[variantId] ?? 0) + 1;
      });
    },
    async recordRejected() {
      assertOpen(await record((activity) => { activity.rejected += 1; }));
    },
  };
}
