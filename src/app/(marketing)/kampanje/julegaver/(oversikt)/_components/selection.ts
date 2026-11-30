"use client";

import { useSyncExternalStore } from "react";

/**
 * One authoritative gift selection shared by the gift cards, the purchase
 * module and the mobile purchase bar. It lives in memory and sessionStorage,
 * never in the URL, so ad and click identifiers in the query stay untouched.
 */
export type GiftSelection = {
  handle: string;
  /** Selected variant per model; null until the visitor picks a size. */
  variants: Record<string, string | null>;
};

const KEY = "utekos:julegaver:selection:v1";
const fallback: GiftSelection = { handle: "utekos-techdown", variants: {} };
let state: GiftSelection = fallback;
let hydrated = false;
const listeners = new Set<() => void>();

function read() {
  if (hydrated) return;
  hydrated = true;
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as GiftSelection | null;
    if (saved && typeof saved.handle === "string" && saved.variants && typeof saved.variants === "object") state = saved;
  } catch {
    // Storage can be unavailable; selection then lasts for this page view.
  }
}

function publish(next: GiftSelection) {
  state = next;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Ignore quota and privacy-mode failures.
  }
  listeners.forEach((listener) => listener());
}

export function selectModel(handle: string) {
  read();
  if (state.handle !== handle) publish({ ...state, handle });
}

export function selectVariant(handle: string, variantId: string | null) {
  read();
  publish({ handle, variants: { ...state.variants, [handle]: variantId } });
}

export function useGiftSelection() {
  return useSyncExternalStore(
    (listener) => {
      read();
      listeners.add(listener);
      // Publish restored state to components that rendered the fallback.
      if (state !== fallback) queueMicrotask(listener);
      return () => listeners.delete(listener);
    },
    () => state,
    () => fallback,
  );
}

/** Scroll the purchase module into view and move focus to its first choice. */
export function goToPurchase(focus: "model" | "size" = "size") {
  const target = document.getElementById("kjop");
  if (!target) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  const group = target.querySelector(focus === "size" ? "[data-gift-size]" : "[data-gift-model]")
    ?? target.querySelector("[data-gift-model]");
  const field = group?.querySelector<HTMLInputElement>("input:checked") ?? group?.querySelector<HTMLInputElement>("input");
  field?.focus({ preventScroll: true });
}

/* Add-to-cart status, shared by the module and the mobile bar. ---------------- */

export type PurchaseState = "idle" | "adding" | "added" | "failed";
let purchase: { variantId: string | null; state: PurchaseState } = { variantId: null, state: "idle" };
const purchaseListeners = new Set<() => void>();
const idle = { variantId: null, state: "idle" as const };

export function setPurchaseState(variantId: string | null, state: PurchaseState) {
  purchase = { variantId, state };
  purchaseListeners.forEach((listener) => listener());
}

export function usePurchaseState(variantId: string | null): PurchaseState {
  const current = useSyncExternalStore(
    (listener) => {
      purchaseListeners.add(listener);
      return () => purchaseListeners.delete(listener);
    },
    () => purchase,
    () => idle,
  );
  return variantId && current.variantId === variantId ? current.state : "idle";
}
