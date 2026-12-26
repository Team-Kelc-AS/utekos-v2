"use client";

import type { Cart, CartOperation, CartResult } from "./types";
import { persistCheckoutPreparation, reportCartMutation } from "./tracking";
import type { CheckoutTrackingMethod } from "./tracking";

import { useSyncExternalStore } from "react";

import type { Design } from "../gavebevis/design";

export function setProof(proof?: Design) { publish({ proof }); }

type State = {
  proof?: Design;
  /** ISO time when additions reopen; set only while the explanation is shown. */
  blockedUntil: string | null;
  cart: Cart | null;
  open: boolean;
  opening?: import('./tracking').CartOpening;
  pending: boolean;
  error: string | null;
  warnings: string[];
};
const initial: State = {
  blockedUntil: null,
  cart: null,
  open: false,
  pending: false,
  error: null,
  warnings: [],
};
let state = initial;
let loading: Promise<void> | undefined;
let expressCheckoutUncertain = false;
const listeners = new Set<() => void>();
function publish(patch: Partial<State>) {
  if (patch.cart && state.cart?.lines.some(line => line.handle === "utekos-techdown") &&
      !patch.cart.lines.some(line => line.handle === "utekos-techdown")) patch.proof = undefined;
  const opening = patch.open === false ? undefined
    : patch.open && !state.open ? patch.opening ?? { open_reason: 'unknown' as const }
    : state.opening;
  state = { ...state, ...patch, opening };
  listeners.forEach((l) => l());
}
export function useCartState() {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => initial,
  );
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
class CartBlocked extends Error {
  constructor(
    message: string,
    readonly until: string,
  ) {
    super(message);
  }
}
async function responseData(response: Response): Promise<CartResult> {
  const data = await response.json();
  if (!response.ok && typeof data.blockedUntil === "string")
    throw new CartBlocked(data.error, data.blockedUntil);
  if (!response.ok)
    throw new Error(data.error || "Handlekurven kunne ikke oppdateres.");
  return data;
}
export function closeCart() {
  publish({ open: false });
}
export function dismissCartBlock() {
  publish({ blockedUntil: null });
}
// A page restored from the back-forward cache keeps module state, including a
// checkout's navigation lock. Refresh the cart before accepting more changes.
export async function restoreCartAfterNavigation() {
  if (expressCheckoutUncertain) return;
  publish({ pending: false });
  await refreshCart();
}
export async function refreshCart() {
  if (loading || state.pending) return loading;
  loading = fetch("/api/cart", { cache: "no-store" })
    .then(responseData)
    .then((data) => {
      publish({ ...data, error: null });
    })
    .catch(() => {
      if (!state.pending) {
        publish({ error: "Handlekurven kunne ikke lastes. Prøv igjen." });
      }
    })
    .finally(() => {
      loading = undefined;
    });
  return loading;
}
export function initializeCart() {
  if (state.cart === null) return refreshCart();
}
export function openCart() {
  publish({ open: true, opening: { open_reason: 'manual' } });
  if (!state.cart) void refreshCart();
}
export async function changeCart(operation: CartOperation, options: { openOnSuccess?: boolean } = {}): Promise<boolean> {
  if (state.pending) return false;
  publish({ pending: true, error: null, warnings: [] });
  try {
    // Finish any older read before mutating, so it cannot overwrite the response.
    await loading;
    const result = await responseData(
      await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(operation),
      }),
    );
    publish({
      ...result, open: options.openOnSuccess ?? true,
      opening: result.mutation?.changes.length ? {
        open_reason: operation.action === 'add' ? 'after_add' : 'after_change',
        opening_mutation_id: result.mutation.id,
      } : { open_reason: 'unknown' },
    });
    reportCartMutation(result);
    return true;
  } catch (error) {
    if (error instanceof CartBlocked) {
      // One dialog at a time: the explanation replaces the cart drawer.
      publish({ blockedUntil: error.until, open: false });
      return false;
    }
    publish({
      error: error instanceof Error ? error.message : "Prøv igjen.",
      open: true,
    });
    return false;
  } finally {
    publish({ pending: false });
  }
}
export async function applyCartDiscount(code: string) {
  if (state.pending) return;
  publish({ pending: true, error: null, warnings: [] });
  try {
    await loading;
    const result = await responseData(await fetch('/api/cart/discount', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }),
    }));
    publish({ cart: result.cart, warnings: result.warnings });
  } catch (error) {
    publish({ error: error instanceof Error ? error.message : 'Rabattkoden kunne ikke legges til.' });
  } finally {
    publish({ pending: false });
  }
}

// Keep the cart fixed from Express preparation until Klarna returns. The same
// lock is shared by ordinary cart mutations and the standard checkout button.
export class ExpressPreparationError extends Error {
  constructor(
    message: string,
    public cartResult?: CartResult,
  ) {
    super(message);
  }
}
export async function prepareExpressCheckout<T extends CartResult>(
  prepare: () => Promise<T>,
  checkoutMethod: (result: T) => CheckoutTrackingMethod = () => "klarna",
  onLocked?: () => void,
): Promise<T & { checkoutUrl: string }> {
  if (state.pending)
    throw new Error("Vent til handlekurven er ferdig oppdatert.");
  publish({ pending: true, error: null, warnings: [] });
  try {
    // Klarna needs the original click's user activation. Acquire the shared
    // lock before opening it, while the browser is still in that click.
    onLocked?.();
    await loading;
    const result = await prepare();
    publish({ cart: result.cart, warnings: result.warnings });
    reportCartMutation(result);
    // Persist the begin_checkout ID and attribution before sending an order.
    const checkout = await persistCheckoutPreparation(result.cart, checkoutMethod(result));
    return { ...result, checkoutUrl: checkout.checkoutUrl };
  } catch (error) {
    // Shopify may have accepted the line before payload validation or the
    // response failed. Reconcile that cart while the shared lock is still held.
    if (error instanceof ExpressPreparationError && error.cartResult) {
      publish({
        cart: error.cartResult.cart,
        warnings: error.cartResult.warnings,
      });
      reportCartMutation(error.cartResult);
    } else {
      try {
        const result = await responseData(
          await fetch("/api/cart", { cache: "no-store" }),
        );
        publish({ cart: result.cart, warnings: result.warnings });
      } catch {
        publish({ error: "Handlekurven kunne ikke lastes. Prøv igjen." });
      }
    }
    publish({ pending: false });
    throw error;
  }
}
export function finishExpressCheckout() {
  if (!expressCheckoutUncertain) publish({ pending: false });
}
export const UNCERTAIN_PAYMENT_MESSAGE =
  "Betalingsstatus kunne ikke bekreftes. Kontroller kjøpet hos Klarna før du forsøker å betale igjen.";
export function markExpressCheckoutUncertain() {
  expressCheckoutUncertain = true;
  publish({ pending: true, error: UNCERTAIN_PAYMENT_MESSAGE });
}
export async function checkout() {
  if (state.pending) return;
  publish({ pending: true, error: null });
  try {
    await loading;
    const confirmed = await responseData(
      await fetch("/api/cart", { cache: "no-store" }),
    );
    publish({ cart: confirmed.cart, warnings: confirmed.warnings });
    const proof = confirmed.cart.lines.some(line => line.handle === "utekos-techdown") ? state.proof : undefined;
    const data = await persistCheckoutPreparation(confirmed.cart, "shopify", undefined, proof);
    window.location.assign(data.checkoutUrl);
  } catch (error) {
    publish({
      pending: false,
      error:
        error instanceof Error ? error.message : "Kassen kunne ikke åpnes.",
    });
  }
}
