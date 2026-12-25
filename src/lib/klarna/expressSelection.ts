import "server-only";

import type { CartAbuseGuard } from "../cart/abuseGuard";
import { mutateCart } from "@/lib/cart/mutations";
import { cartView, readCart } from "@/lib/cart/server";
import type { Cart, CartOperation, CartResult } from "../cart/types";
import { clampExpressHold, planExpressSelection, type ExpressHold } from "./expressHold";

export type ConfirmedSelection = { id: string; result: CartResult; hold: ExpressHold };

/**
 * Brings the cart to the selection behind a Klarna click. Clicking again after
 * closing Klarna therefore adds nothing. `confirmed` runs after every accepted
 * Shopify write, so a later failure cannot lose the cart, its hold or its events.
 */
export async function applyExpressSelection({
  selection, existingId, hold, buyerIp, guard, confirmed,
}: {
  selection: { handle: string; variantId: string; quantity: number };
  existingId: string | undefined;
  hold: ExpressHold;
  buyerIp?: string;
  guard?: CartAbuseGuard;
  confirmed: (update: ConfirmedSelection) => void;
}) {
  const { variantId } = selection;
  let id = existingId;
  let result: CartResult | undefined;
  let held = hold;

  async function change(operation: CartOperation, variant: string) {
    const { id: cartId, ...update } = await mutateCart(operation, id, buyerIp, guard);
    id = cartId;
    // Only what Shopify confirmed for this write moves the hold. A partly accepted
    // quantity, or another tab, never turns the customer's own items into held ones.
    const sign = operation.action === "add" ? 1 : -1;
    const accepted = (update.mutation?.changes ?? [])
      .flatMap((entry) => entry.commerce.items)
      .reduce((sum, item) => sum + (item.variant_id === variant ? item.quantity : 0), 0);
    held = clampExpressHold({ ...held, [variant]: (held[variant] ?? 0) + sign * accepted }, update.cart);
    const changes = [...(result?.mutation?.changes ?? []), ...(update.mutation?.changes ?? [])];
    result = {
      cart: update.cart,
      warnings: result ? [...result.warnings, ...update.warnings] : update.warnings,
      // One click is one mutation for tracking, also when it takes several writes.
      ...(update.mutation && { mutation: { ...update.mutation, changes } }),
    };
    confirmed({ id: cartId, result, hold: held });
    return update.cart;
  }
  // Reductions follow Shopify's lines; a variant can be split across several.
  async function reduce(cart: Cart, variant: string, amount: number) {
    let remaining = amount;
    let latest = cart;
    for (const line of cart.lines) {
      if (line.variantId !== variant || remaining <= 0) continue;
      const taken = Math.min(line.quantity, remaining);
      remaining -= taken;
      latest = await change(
        taken === line.quantity
          ? { action: "remove", lineId: line.id }
          : { action: "update", lineId: line.id, quantity: line.quantity - taken },
        variant,
      );
    }
    return latest;
  }

  // Without an earlier Klarna click there is nothing to reconcile, and no extra read.
  if (!existingId || !Object.keys(hold).length) {
    await change({ action: "add", ...selection }, variantId);
    return;
  }

  let cart = await cartView(await readCart(existingId, buyerIp), buyerIp);
  const plan = planExpressSelection(cart, hold, selection);
  held = plan.held;
  // Add first: a sold-out size must not cost the customer what is already there.
  if (plan.target > plan.current)
    cart = await change({ action: "add", ...selection, quantity: plan.target - plan.current }, variantId);
  else if (plan.target < plan.current)
    cart = await reduce(cart, variantId, plan.current - plan.target);
  else confirmed({ id: existingId, result: { cart, warnings: [] }, hold: held });
  for (const [variant, amount] of plan.release) cart = await reduce(cart, variant, amount);
}
