"use client";
import type { CanonicalEvent } from "@/lib/analytics/canonicalEvent";
import { browserEventSchema } from "./browser-schema";
import { readBrowserReporterContext } from "@/lib/analytics/browserReporterContext";
import { browserFirstPartyExternalIdStore } from "@/lib/analytics/firstPartyExternalId";
import { browserPageViewSession } from "@/lib/analytics/pageViewSession";
import { mapEventDeviceInfo } from "@/lib/analytics/mapEventDeviceInfo";
import { enrichCanonicalBrowserJourneyContext } from "@/lib/analytics/internalJourneyContext";
import { captureLandingMetaIdentifiers, enrichCanonicalEventWithMetaAttribution } from "@/lib/analytics/enrichCanonicalEventWithMetaAttribution";
import { enrichCanonicalEventWithGoogleAnalyticsIds } from "@/lib/analytics/googleAnalyticsBrowserIds";
import { sendCanonicalGTMEvent } from "@/lib/analytics/sendCanonicalGTMEvent";
import { browserMicrosoftUetIdSyncEmitter } from "@/lib/analytics/emitMicrosoftUetIdSync";
import { reportClientCaughtError } from "@/lib/observability/client/reportClientCaughtError";
import { getConsentSnapshot } from "@/lib/analytics/pageViewClientContext";
import { canonicalGenerateLeadSchema } from "@/lib/analytics/generateLeadEvent";
import type { CanonicalBeginCheckout } from "@/lib/analytics/beginCheckoutEvent";
import type { Cart, CartMutation } from "@/lib/cart/types";
import { registerCheckoutTrackingPreparer } from "@/lib/cart/tracking";
import { productionTrackingEnabled, isTrackingOrigin } from "./environment";
import { landingOpenAiAdsReference } from "./openAiAdsReference";
import { track } from "@vercel/analytics";
import { journeyStep, sourceSignals } from "./sourceJourney";
import { recordJourney } from "./journey";
import { buildDataLayer } from "./data-layer";
import { claimCartEvent } from "./cartEventGate";
import { mirrorToClarity } from "./clarityBridge";
import { signalSnapchatEarly } from "./snapchatEarlySignal";
import {
  subscribeStorefrontActions,
  type ActionContext,
} from "./browser-events";
import type { CheckoutTrackingMethod } from "@/lib/cart/tracking";
import { collectBeforeBrowserDispatch, deliverCanonicalEvent } from "./delivery";
import { enrichWithCachedCustomerMatching } from '@/lib/analytics/customerMatching';

export function browserTrackingEnabled() {
  return (
    typeof window !== "undefined" &&
    productionTrackingEnabled() &&
    isTrackingOrigin(window.location.href)
  );
}
type WebEventName =
  | Extract<CanonicalEvent, { source: "web" }>["event_name"]
  | "remove_from_cart";
type StorefrontEvent = Exclude<
  CanonicalEvent,
  {
    event_name: "purchase" | "refund" | "meta_app_event" | "meta_offline_event";
  }
>;
import { guideSequence } from "./guideSequence";
const qualifiesAfterGuide = guideSequence();
const deliveries = new Map<string, Promise<StorefrontEvent>>();
const once = new Set<string>();
const acceptedActions = new Set<string>();
const LAST_PAGE = "utekos:analytics:last-page:v1";

export function claimObservation(key: string) {
  const page = browserPageViewSession.get(undefined);
  if (!page) return false;
  const scoped = `${page.pageViewId}:${key}`;
  if (once.has(scoped)) return false;
  once.add(scoped);
  if (once.size > 1024) once.delete(once.values().next().value!);
  return true;
}
export function createBrowserEvent(
  eventName: WebEventName,
  customData: unknown,
  overrides: {
    event_id?: string;
    event_time?: string;
    checkout_method?: "shopify_checkout" | "klarna_express";
    context?: ActionContext;
  } = {},
) {
  const context = readBrowserReporterContext(overrides.context?.pageUrl);
  if (!context) throw new Error("browser_context_unavailable");
  const page =
    overrides.context ??
    browserPageViewSession.ensure({
      pageUrl: context.pageUrl,
      documentReferrer: context.documentReferrer,
    });
  const externalId = browserFirstPartyExternalIdStore.forPage(
    page.pageViewId, context.externalId, context.consent,
  );
  const parsed = browserEventSchema.parse({
    schema_version: 1,
    event_name: eventName,
    source: "web",
    environment: "production",
    event_id: overrides.event_id ?? crypto.randomUUID(),
    event_time:
      overrides.event_time ??
      overrides.context?.eventTime ??
      new Date().toISOString(),
    consent: context.consent,
    page_view_id: page.pageViewId,
    page_url: context.pageUrl,
    page_title: overrides.context?.pageTitle ?? context.pageTitle,
    ...(page.referrerUrl ? { referrer_url: page.referrerUrl } : {}),
    ...(context.browserId ? { browser_id: context.browserId } : {}),
    ...(context.clickId ? { click_id: context.clickId } : {}),
    ...(externalId ? { external_id: externalId } : {}),
    ...(context.metaAudience ? { meta_audience: context.metaAudience } : {}),
    event_device_info: mapEventDeviceInfo(context.eventDeviceInfo),
    custom_data: customData,
    ...(overrides.checkout_method
      ? { checkout_method: overrides.checkout_method }
      : {}),
  });
  if (parsed.source !== "web") throw new Error("invalid_browser_event_source");
  return captureLandingMetaIdentifiers(parsed);
}
async function boundedEnrichment<T>(
  task: Promise<T>,
  fallback: T,
  milliseconds: number,
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      task.catch(() => fallback),
      new Promise<T>((resolve) => {
        timer = setTimeout(() => resolve(fallback), milliseconds);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}
async function prepareEvent(event: StorefrontEvent) {
  const journey = enrichCanonicalBrowserJourneyContext(event);
  // The SDK owns collection readiness, timeout and page-exit fallback. Racing
  // it here discarded in-app click IDs before the first PageView and checkout.
  const identified = enrichWithCachedCustomerMatching(journey);
  return enrichCanonicalEventWithMetaAttribution(identified);
}
function googleIds(event: { browser_id?: Record<string, string> }) {
  const ids = event.browser_id;
  return {
    ...(ids?.ga_client_id ? { ga_client_id: ids.ga_client_id } : {}),
    ...(ids?.ga_session_id ? { ga_session_id: ids.ga_session_id } : {}),
  };
}
export function stillAllowed(event: { consent: { analytics: string; marketing: string } }) {
  const now = getConsentSnapshot();
  return browserTrackingEnabled() &&
    (event.consent.analytics === "granted" || event.consent.marketing === "granted") &&
    event.consent.analytics === now.analytics && event.consent.marketing === now.marketing;
}
export async function dispatchEvent(event: StorefrontEvent, prepared = false, landing = false) {
  if (!browserTrackingEnabled()) return event;
  const key = `${event.event_name}:${event.event_id}`;
  const existing = deliveries.get(key);
  if (existing) return existing;
  const openAiClick = landing && Boolean(landingOpenAiAdsReference(window.location));
  // Before enrichment and collection, which a quick exit can cut short.
  if (stillAllowed(event)) signalSnapchatEarly(enrichWithCachedCustomerMatching(event));
  const work = (async () => {
    // Start Google readiness alongside Meta enrichment.
    const google = prepared ? Promise.resolve(event) : enrichCanonicalEventWithGoogleAnalyticsIds(event);
    let enriched = prepared ? event : await prepareEvent(event);
    enriched = { ...enriched, browser_id: { ...enriched.browser_id, ...googleIds(await google) } };
    const delivery = (async () => {
      const checked = browserEventSchema.parse(enriched);
      if (checked.source !== "web" || checked.environment !== "production" || !stillAllowed(checked)) return;
      // Clarity gets what Meta gets: after collector acceptance. begin_checkout is the
      // exception, mirrored before any await because the checkout redirect can follow quickly.
      if (checked.event_name === "begin_checkout") mirrorToClarity(checked);
      // Only the collector receives internal cart context.
      const forBrowser = checked.event_name === 'view_cart'
        ? { ...checked, custom_data: { ...checked.custom_data } } : checked;
      if (forBrowser.event_name === 'view_cart') {
        delete forBrowser.custom_data.open_reason;
        delete forBrowser.custom_data.opening_mutation_id;
      }
      const data = buildDataLayer(forBrowser);
      if (!(await collectBeforeBrowserDispatch(checked)) || !stillAllowed(checked)) return;
      if (checked.event_name !== "begin_checkout") mirrorToClarity(checked);
      if (landing && checked.event_name === "page_view" && checked.consent.analytics === "granted" &&
          checked.consent.marketing === "granted" && checked.page_url) {
        try {
          const signals = sourceSignals(checked.page_url, checked.referrer_url || document.referrer, checked.click_id, navigator.userAgent, openAiClick);
          if (signals) {
            const step = journeyStep(localStorage, checked.event_id, Date.parse(checked.event_time), signals.sources, Date.now(), signals.medium);
            if (step) {
              // Keep within Vercel's eight-property limit. The five original
              // UTM dimensions remain on the native pageview in Telemetry.
              track("journey_touch", {
                sources: signals.sources, carried: signals.carried, first: step.first,
                previous: step.previous, previous_known: step.previous_known, step: step.step,
                media: [step.first_medium, step.previous_medium, signals.medium].join(">"),
                unresolved: signals.unresolved,
              });
            }
          }
        } catch {
          reportClientCaughtError(new Error("source_journey_unavailable"), "page_view.journey");
        }
      }
      await sendCanonicalGTMEvent(data, async current => current);
      if (checked.event_name === "page_view") {
        if (checked.external_id && checked.consent.marketing === "granted")
          browserMicrosoftUetIdSyncEmitter.emit({
            externalId: checked.external_id,
            pageViewEventId: checked.event_id,
            pageViewId: checked.page_view_id,
          });
        await deliverCanonicalEvent("/api/events/page-view/capture", {
          capture_state: "granted", event: checked,
        });
      }
    })().catch((error: unknown) =>
      reportClientCaughtError(error, `${enriched.event_name}.collector`),
    );
    if (enriched.event_name === "begin_checkout") {
      let deadline: ReturnType<typeof setTimeout> | undefined;
      try {
        await Promise.race([
          delivery,
          new Promise<void>((resolve) => {
            deadline = setTimeout(resolve, 1500);
          }),
        ]);
      } finally {
        if (deadline) clearTimeout(deadline);
      }
    } else await delivery;
    return enriched;
  })();
  deliveries.set(key, work);
  if (deliveries.size > 256) deliveries.delete(deliveries.keys().next().value!);
  return work;
}
export function reportInteraction(
  eventName: WebEventName,
  customData: unknown,
  overrides?: Parameters<typeof createBrowserEvent>[2] & { guideProduct?: string | undefined },
) {
  if (!browserTrackingEnabled()) return;
  try {
    const event = createBrowserEvent(eventName, customData, overrides);
    const product = event.event_name === "variant_select" ? event.custom_data.product_id : overrides?.guideProduct;
    const qualified = qualifiesAfterGuide(event, product);
    void dispatchEvent(event).catch(() =>
      reportClientCaughtError(new Error("dispatch_failed"), eventName),
    );
    if (qualified && event.event_name === "variant_select") {
      // Keep the selection's attribution, consent and time. Pixel and CAPI
      // share a fresh ID distinct from the original VariantSelect event.
      const signal = browserEventSchema.parse({
        ...event, event_name: "size_guide_to_variant", event_id: crypto.randomUUID(),
        custom_data: { guide_id: "product-size-guide" },
      });
      void dispatchEvent(signal).catch(() =>
        reportClientCaughtError(new Error("dispatch_failed"), "size_guide_to_variant"),
      );
    }
  } catch {
    reportClientCaughtError(new Error("event_contract_invalid"), eventName);
  }
}
// Direct viewer actions and delegated link clicks share the same sequence.
let heroPage: string | undefined;
let heroSequence = 0;
export function reportHeroInteraction(ctaId: string, destination: string, context?: ActionContext) {
  const page = context?.pageViewId ?? browserPageViewSession.get(undefined)?.pageViewId;
  if (page !== heroPage) {
    heroPage = page;
    heroSequence = 0;
  }
  reportInteraction("hero_interact", {
    cta_id: ctaId,
    destination_path: destination,
    click_sequence: ++heroSequence,
  }, { context });
}

export function reportNavigation(restored = false) {
  if (!browserTrackingEnabled()) return;
  if (restored) browserPageViewSession.clear();
  const context = readBrowserReporterContext();
  if (!context) return;
  const first = !browserPageViewSession.get(undefined);
  let page = browserPageViewSession.ensure({
    pageUrl: context.pageUrl,
    documentReferrer: context.documentReferrer,
  });
  if (browserPageViewSession.hasEmitted(page.pageViewId)) return;
  if (first) {
    try {
      const previous = JSON.parse(sessionStorage.getItem(LAST_PAGE) ?? "null");
      if (previous && /^[0-9a-f-]{36}$/i.test(previous.pageViewId)) {
        page = { ...page, previousPageViewId: previous.pageViewId };
      }
    } catch {
      /* Storage access may be denied. */
    }
  }
  // Reserve ID before any async enrichment and before React can replay effects.
  browserPageViewSession.recordEmitted(page);
  try {
    sessionStorage.setItem(
      LAST_PAGE,
      JSON.stringify({ pageViewId: page.pageViewId }),
    );
  } catch {}
  try {
    const landing = first && !restored && !["reload", "back_forward"].includes(
      (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type ?? "",
    );
    void dispatchEvent(createBrowserEvent("page_view", {}), false, landing).catch(() =>
      reportClientCaughtError(new Error("dispatch_failed"), "page_view"),
    );
  } catch {
    reportClientCaughtError(new Error("event_contract_invalid"), "page_view");
  }
  recordJourney("page_arrival", {
    navigation_type: restored ? "back_forward" : first ? "initial" : "internal",
  });
}
export async function prepareCanonicalCheckout(
  cart: Cart,
  method: CheckoutTrackingMethod,
) {
  if (!browserTrackingEnabled() || !cart.id || !cart.commerce || !cart.checkout)
    return null;
  reportNavigation();
  const eventId = crypto.randomUUID();
  const event = createBrowserEvent(
    "begin_checkout",
    {
      ...cart.commerce,
      cart_id: cart.id,
      ...cart.checkout,
    },
    {
      event_id: eventId,
      checkout_method:
        method === "klarna" ? "klarna_express" : "shopify_checkout",
    },
  );
  const identityDeadline = performance.now() + 2000;
  const google = enrichCanonicalEventWithGoogleAnalyticsIds(event);
  const enriched = await prepareEvent(event);
  // Google gets the remaining two-second budget. Meta has its own shared
  // collection boundary and must finish before the checkout snapshot is made.
  const identified = await boundedEnrichment(google, event, Math.max(0, identityDeadline - performance.now()));
  return { ...enriched, browser_id: { ...enriched.browser_id, ...googleIds(identified) } } as CanonicalBeginCheckout;
}
export async function confirmCheckoutTracking(event: CanonicalBeginCheckout) {
  qualifiesAfterGuide(event);
  return dispatchEvent(event, true);
}
export function attachCommerceTracking() {
  const unregister = registerCheckoutTrackingPreparer(prepareCanonicalCheckout);
  const claimAction = (id: string) => {
    if (acceptedActions.has(id)) return false;
    acceptedActions.add(id);
    if (acceptedActions.size > 512)
      acceptedActions.delete(acceptedActions.values().next().value!);
    return true;
  };
  // Ordinal per runtime, part of the view_cart idempotency key with page_view_id.
  let cartViewSequence = 0;
  const stop = subscribeStorefrontActions(({ name, detail, context }) => {
    if (name === "utekos:hero-interact" && typeof detail === "string") {
      reportHeroInteraction(detail, new URL(context.pageUrl).pathname, context);
    } else if (name === "utekos:cart-mutation-confirmed") {
      const mutation = detail as CartMutation;
      if (!mutation || !claimAction(`cart-mutation:${mutation.id}`)) return;
      mutation.changes.forEach((change) => {
        const variantId = change.commerce.items[0]?.variant_id;
        if (
          browserTrackingEnabled() && variantId &&
          !claimCartEvent(change.event_name, mutation.cart_id, variantId)
        ) return;
        reportInteraction(
          change.event_name,
          {
            ...change.commerce,
            cart_id: mutation.cart_id,
            cart_mutation_id: mutation.id,
          },
          { event_time: mutation.event_time, context },
        );
      });
    } else if (name === "utekos:variant-selection-confirmed") {
      const selection =
        detail as import("@/lib/analytics/variantSelectEvent").CanonicalVariantSelectCustomData;
      if (selection?.interaction_id && claimAction(`variant:${selection.interaction_id}`))
        reportInteraction("variant_select", selection, { context });
    } else if (name === "utekos:cart-view") {
      const cart = detail as Cart & { eventId?: string; opening?: import('@/lib/cart/tracking').CartOpening };
      if (cart?.id && cart.commerce)
        reportInteraction(
          "view_cart",
          { ...cart.commerce, cart_id: cart.id, view_sequence: ++cartViewSequence,
            ...(getConsentSnapshot().analytics === 'granted' ? cart.opening : {}) },
          { context, event_id: cart.eventId },
        );
    } else if (name === "utekos:cart-dismissed") {
      if (!browserTrackingEnabled() || getConsentSnapshot().analytics !== "granted") return;
      const { opening_event_id, open_reason, duration_s } = detail as {
        opening_event_id: string; open_reason: string; duration_s: number;
      };
      try {
        track("cart_closed", { opening_event_id, open_reason, duration_s });
      } catch {
        reportClientCaughtError(new Error("cart_closed_unavailable"), "view_cart.dismiss");
      }
    } else if (name === "utekos:accepted-lead") {
      const entry =
        detail as import("@/lib/analytics/generateLeadEvent").GenerateLeadDataLayerEvent;
      const lead = canonicalGenerateLeadSchema.safeParse(entry?.canonical_event);
      if (lead.success && lead.data.event_id === entry.event_id && stillAllowed(lead.data) &&
        claimObservation(`accepted-lead:${entry.event_id}`)) {
        mirrorToClarity(lead.data);
        void sendCanonicalGTMEvent(buildDataLayer(lead.data));
      }
    } else if (name === "utekos:form-error") {
      const failure = detail as {
        formId: string;
        attemptId: string;
        category: string;
      };
      reportInteraction(
        "form_error",
        {
          form_id: failure.formId,
          attempt_id: failure.attemptId,
          error_category: failure.category,
        },
        { context },
      );
    } else if (name === "utekos:wishlist-added") {
      const mutation = detail as {
        commerce: unknown;
        mutationId: string;
        eventTime: string;
      };
      if (claimAction(`wishlist:${mutation.mutationId}`))
        reportInteraction(
          "add_to_wishlist",
          {
            ...(mutation.commerce as object),
            wishlist_mutation_id: mutation.mutationId,
          },
          { event_time: mutation.eventTime, context },
        );
    }
  });
  return () => {
    unregister();
    stop();
  };
}

export function captureFormTrackingContext() {
  if (!browserTrackingEnabled()) return;
  const context = readBrowserReporterContext();
  const page = browserPageViewSession.get(undefined);
  if (!context || !page) return;
  const identity = enrichCanonicalBrowserJourneyContext({
    consent: context.consent,
    page_view_id: page.pageViewId,
    journey_id: undefined as string | undefined,
  });
  const query = new URL(context.pageUrl).searchParams;
  return {
    consent: context.consent,
    page_url: context.pageUrl,
    page_view_id: page.pageViewId,
    journey_id: identity.journey_id,
    ...(page.referrerUrl ? { referrer_url: page.referrerUrl } : {}),
    ...Object.fromEntries(
      ["campaign", "medium", "content", "term"].flatMap((key) => {
        const value = query.get(`utm_${key}`);
        return value && value.length <= 200 ? [[key, value]] : [];
      }),
    ),
  };
}
