import type { CheckoutAttributionSnapshot } from "@/lib/analytics/checkoutAttributionSnapshot";
import { CHECKOUT_PRODUCT_CONTEXT_ATTRIBUTE } from "@/lib/analytics/checkoutProductContext";
import { UTM_ORDER_ATTRIBUTE_KEYS } from "@/lib/analytics/utmTouch";
import { INTERNAL_TRAFFIC_COOKIE } from "@/lib/tracking/internalTrafficCookie";

/**
 * Cart metafields Shopify copies to the order (order metafield definitions
 * with `cartToOrderCopyable`, created 10 December 2026). The contract is the
 * one the backend reads in utekos-tracking-backend
 * src/lib/analytics/orderAttributionMetafield.ts:
 *
 * - `utekos.attribution` (json): `utekos.order_attribution.v2` with the
 *   consent-gated snapshot, the flat UTM keys and the internal marker.
 * - `utekos.product_context` (json): item_id/brand/category per line.
 * - `utekos.order_source` (single line text): a readable summary for staff,
 *   pinned on the order page in Admin.
 *
 * Every value is derived from the attributes this preparation writes, so the
 * metafields and the attributes always describe the same checkout.
 */
export const ORDER_ATTRIBUTION_SCHEMA = "utekos.order_attribution.v2";
export const CHECKOUT_METAFIELD_KEYS = {
  attribution: "utekos.attribution",
  productContext: "utekos.product_context",
  orderSource: "utekos.order_source",
} as const;

export type CheckoutMetafield = {
  key: (typeof CHECKOUT_METAFIELD_KEYS)[keyof typeof CHECKOUT_METAFIELD_KEYS];
  type: "json" | "single_line_text_field";
  value: string;
};

type Attribute = { key: string; value: string };

const ORDER_SOURCE_MAX_LENGTH = 250;

const CAMPAIGN_SOURCE_LABELS: Record<string, string> = {
  google: "Google",
  meta: "Meta",
  microsoft: "Microsoft",
  pinterest: "Pinterest",
  snapchat: "Snapchat",
  tiktok: "TikTok",
  whatsapp: "WhatsApp",
  x: "X",
};

// Checked in order: the click ID of the ad click that brought the buyer.
const CLICK_ID_LABELS: ReadonlyArray<[string, string]> = [
  ["fbclid", "Meta"],
  ["ctwa_clid", "WhatsApp"],
  ["gclid", "Google"],
  ["gbraid", "Google"],
  ["wbraid", "Google"],
  ["dclid", "Google"],
  ["msclkid", "Microsoft"],
  ["ttclid", "TikTok"],
  ["sc_click_id", "Snapchat"],
  ["epik", "Pinterest"],
  ["twclid", "X"],
];

const osloDate = new Intl.DateTimeFormat("nb-NO", {
  timeZone: "Europe/Oslo",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

function formatDate(value: string | undefined) {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : osloDate.format(date);
}

function referrerHost(value: string | undefined) {
  if (!value) return undefined;
  try {
    return new URL(value).hostname.replace(/^www\./u, "");
  } catch {
    return undefined;
  }
}

function heldValues(attributes: ReadonlyArray<Attribute>) {
  const held = new Map<string, string>();
  for (const { key, value } of attributes) {
    if (value) held.set(key, value);
    else held.delete(key);
  }
  return held;
}

/** Staff-readable channel summary, e.g. "Meta · kampanje Vinter · annonse 1202…". */
export function orderSourceSummary(
  snapshot: CheckoutAttributionSnapshot,
  utm: Partial<Record<string, string>>,
  internal: boolean,
) {
  const permitted =
    snapshot.consent.analytics === "granted" ||
    snapshot.consent.marketing === "granted";
  const parts: string[] = [];

  if (!permitted) {
    parts.push("Ukjent (uten samtykke)");
  } else {
    const clickChannel = CLICK_ID_LABELS.find(
      ([key]) => snapshot.click_id?.[key],
    )?.[1];
    const campaignSource = snapshot.campaign?.source;
    parts.push(
      (campaignSource && CAMPAIGN_SOURCE_LABELS[campaignSource]) ??
        clickChannel ??
        utm.utm_source ??
        referrerHost(snapshot.referrer_url) ??
        "Direkte",
    );
    const campaign =
      snapshot.campaign?.campaign_name ??
      snapshot.campaign?.campaign_id ??
      utm.utm_campaign;
    if (campaign) parts.push(`kampanje ${campaign}`);
    const ad = snapshot.campaign?.ad_name ?? snapshot.campaign?.ad_id;
    if (ad) parts.push(`annonse ${ad}`);
    // The first touch is shown only when it is another visit than the last.
    if (
      utm.first_utm_source &&
      (utm.first_utm_source !== utm.utm_source ||
        utm.first_utm_at !== utm.last_utm_at)
    ) {
      const firstAt = formatDate(utm.first_utm_at);
      parts.push(
        `første ${utm.first_utm_source}${firstAt ? ` ${firstAt}` : ""}`,
      );
    }
  }
  if (internal) parts.unshift("Intern");

  const summary = parts.join(" · ").replace(/[\p{Cc}]+/gu, " ").trim();
  return summary.length > ORDER_SOURCE_MAX_LENGTH
    ? `${summary.slice(0, ORDER_SOURCE_MAX_LENGTH - 1)}…`
    : summary;
}

export function checkoutMetafields(
  snapshot: CheckoutAttributionSnapshot,
  attributes: ReadonlyArray<Attribute>,
): CheckoutMetafield[] {
  const held = heldValues(attributes);
  const utm: Partial<Record<string, string>> = {};
  for (const key of UTM_ORDER_ATTRIBUTE_KEYS) {
    const value = held.get(key);
    if (value) utm[key] = value;
  }
  const internal = held.get(INTERNAL_TRAFFIC_COOKIE) === "1";

  return [
    {
      key: CHECKOUT_METAFIELD_KEYS.attribution,
      type: "json",
      value: JSON.stringify({
        schema: ORDER_ATTRIBUTION_SCHEMA,
        snapshot,
        ...(Object.keys(utm).length > 0 ? { utm } : {}),
        internal,
      }),
    },
    {
      // Always written, so a context from an earlier preparation never stays.
      key: CHECKOUT_METAFIELD_KEYS.productContext,
      type: "json",
      value: held.get(CHECKOUT_PRODUCT_CONTEXT_ATTRIBUTE) ?? "[]",
    },
    {
      key: CHECKOUT_METAFIELD_KEYS.orderSource,
      type: "single_line_text_field",
      value: orderSourceSummary(snapshot, utm, internal),
    },
  ];
}
