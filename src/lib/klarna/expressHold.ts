import "server-only";

import type { NextRequest } from "next/server";
import type { NextResponse } from "next/dist/server/web/spec-extension/response";
import { z } from "zod";
import { cartIdentity } from "../cart/identity";
import { MAX_QUANTITY_PER_VARIANT, variantQuantity } from "../cart/limits";
import type { Cart } from "../cart/types";

export const EXPRESS_HOLD_COOKIE = "utekos_klarna_hold";
const MAX_HELD_VARIANTS = 20;

/**
 * Quantities that only a Klarna product button has put in the cart, by variant.
 * They stay there when the customer closes Klarna, so the next click must count
 * them as already added. Everything else in the cart is the customer's own.
 */
export type ExpressHold = Record<string, number>;

const cookieSchema = z.strictObject({
  cart: z.string().max(255),
  held: z.record(
    z.string().regex(/^gid:\/\/shopify\/ProductVariant\/\d+$/),
    z.number().int().min(1).max(MAX_QUANTITY_PER_VARIANT),
  ),
});

/** The hold belongs to one cart. A new cart after a purchase ignores it. */
export function readExpressHold(
  request: Pick<NextRequest, "cookies">,
  cartId: string | undefined,
): ExpressHold {
  const value = request.cookies.get(EXPRESS_HOLD_COOKIE)?.value;
  const identity = cartIdentity(cartId);
  if (!value || !identity) return {};
  try {
    const parsed = cookieSchema.safeParse(JSON.parse(value));
    return parsed.success && parsed.data.cart === identity.publicId
      ? parsed.data.held
      : {};
  } catch {
    return {};
  }
}

export function writeExpressHold(
  request: Pick<NextRequest, "nextUrl" | "cookies">,
  response: NextResponse,
  cartId: string,
  hold: ExpressHold,
) {
  const identity = cartIdentity(cartId);
  const held = Object.entries(hold).slice(-MAX_HELD_VARIANTS);
  if (!identity || !held.length) {
    if (request.cookies.get(EXPRESS_HOLD_COOKIE)) response.cookies.delete(EXPRESS_HOLD_COOKIE);
    return;
  }
  response.cookies.set(
    EXPRESS_HOLD_COOKIE,
    JSON.stringify({ cart: identity.publicId, held: Object.fromEntries(held) }),
    {
      httpOnly: true,
      secure: request.nextUrl.protocol === "https:",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 10,
    },
  );
}

/** Never more than the cart still holds, so a line the customer removes is released. */
export function clampExpressHold(
  hold: ExpressHold,
  cart: Pick<Cart, "lines">,
): ExpressHold {
  return Object.fromEntries(
    Object.entries(hold)
      .filter(([, held]) => held > 0)
      .map(([id, held]) => [id, Math.min(held, variantQuantity(cart, id))] as const)
      .filter(([, held]) => held > 0),
  );
}

type Selection = { handle: string; variantId: string; quantity: number };

/**
 * What a Klarna click on a product should leave in the cart: the customer's own
 * items plus the current selection. Another size of the same product that only
 * an abandoned Klarna click added is replaced; other products are left alone.
 */
export function planExpressSelection(
  cart: Pick<Cart, "lines">,
  hold: ExpressHold,
  selection: Selection,
) {
  const held = clampExpressHold(hold, cart);
  const current = variantQuantity(cart, selection.variantId);
  const own = current - (held[selection.variantId] ?? 0);
  const release = new Map<string, number>();
  for (const line of cart.lines)
    if (
      line.handle === selection.handle &&
      line.variantId !== selection.variantId &&
      held[line.variantId]
    )
      release.set(line.variantId, held[line.variantId]);
  return { held, current, target: own + selection.quantity, release };
}
