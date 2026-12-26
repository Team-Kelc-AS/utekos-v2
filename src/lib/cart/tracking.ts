'use client';
import type { CanonicalBeginCheckout } from '@/lib/analytics/beginCheckoutEvent';
import { getConsentSnapshot } from '@/lib/analytics/pageViewClientContext';
import type { Cart, CartResult } from './types';
import { productionTrackingEnabled, isTrackingOrigin } from '@/lib/tracking/environment';
import { emitStorefrontAction } from '@/lib/tracking/browser-events';
import type { ComfyBuyNowSize } from './comfyBuyNow';

export type CheckoutTrackingMethod = 'shopify' | 'klarna';
type CheckoutPreparer = (cart: Cart, method: CheckoutTrackingMethod) => Promise<CanonicalBeginCheckout | null>;
let checkoutPreparer: CheckoutPreparer | undefined;

export function registerCheckoutTrackingPreparer(prepare: CheckoutPreparer) {
  checkoutPreparer = prepare;
  return () => { if (checkoutPreparer === prepare) checkoutPreparer = undefined; };
}
export async function prepareCheckoutTracking(cart: Cart, method: CheckoutTrackingMethod) {
  if (!productionTrackingEnabled() || !isTrackingOrigin(window.location.href)) return null;
  if (checkoutPreparer) return checkoutPreparer(cart, method);
  // An immediate checkout click can precede the deferred runtime's effect.
  // Resolve the shared implementation on demand instead of losing attribution.
  const { prepareCanonicalCheckout } = await import('@/lib/tracking/runtime');
  return prepareCanonicalCheckout(cart, method);
}
export function reportCartMutation(result: CartResult) {
  if (result.mutation?.changes.length) emitStorefrontAction('utekos:cart-mutation-confirmed', result.mutation);
}
export type CartOpening = {
  open_reason: NonNullable<import('@/lib/analytics/viewCartEvent').CanonicalViewCartCustomData['open_reason']>;
  opening_mutation_id?: string;
};

export function reportCartView(cart: Cart, opening?: CartOpening) {
  if (!cart.commerce) return;
  const eventId = crypto.randomUUID();
  const viewedAt = performance.now();
  const analytics = getConsentSnapshot().analytics === 'granted';
  emitStorefrontAction('utekos:cart-view', { ...cart, eventId, opening: analytics ? opening : undefined });
  if (!analytics) return;
  let closed = false;
  return () => {
    if (closed) return;
    closed = true;
    if (getConsentSnapshot().analytics !== 'granted') return;
    emitStorefrontAction('utekos:cart-dismissed', {
      opening_event_id: eventId,
      open_reason: opening?.open_reason ?? 'unknown',
      duration_s: Math.min(86400, Math.floor((performance.now() - viewedAt) / 1000)),
    });
  };
}

export async function persistCheckoutPreparation(
  cart: Cart,
  method: CheckoutTrackingMethod,
  buyNowSize?: ComfyBuyNowSize,
  proof?: import("../gavebevis/design").Design,
) {
  const event = await prepareCheckoutTracking(cart, method);
  const campaign = event
    ? (await import('@/lib/analytics/campaignAttributionSessionStore')).resolveCampaignAttribution(window.location.href)
    : undefined;
  const response = await fetch('/api/cart/checkout', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ method, event, ...(proof ? { proof } : {}), ...(campaign ? { campaign } : {}), ...(buyNowSize ? { buyNowSize } : {}) }),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Kassen kunne ikke åpnes.');
  // The same prepared identity is emitted only after a valid handoff and the
  // Shopify attribute write have both been confirmed by the server.
  if (event) {
    const { confirmCheckoutTracking } = await import('@/lib/tracking/runtime');
    await confirmCheckoutTracking(event);
  }
  return result as { checkoutUrl: string };
}
