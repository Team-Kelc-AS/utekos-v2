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
 * - `utekos.channel`, `utekos.first_channel`, `utekos.campaign` (single line
 *   text): one short value each, so reports can group orders by them. Shopify
 *   copies them to the order only once their order definitions exist; until
 *   then the cart write still succeeds and nothing reaches the order.
 *
 * Every value is derived from the attributes this preparation writes, so the
 * metafields and the attributes always describe the same checkout.
 */
export const ORDER_ATTRIBUTION_SCHEMA = "utekos.order_attribution.v2";
export const CHECKOUT_METAFIELD_KEYS = {
  attribution: "utekos.attribution",
  productContext: "utekos.product_context",
  orderSource: "utekos.order_source",
  channel: "utekos.channel",
  firstChannel: "utekos.first_channel",
  campaign: "utekos.campaign",
} as const;

export type CheckoutMetafield = {
  key: (typeof CHECKOUT_METAFIELD_KEYS)[keyof typeof CHECKOUT_METAFIELD_KEYS];
  type: "json" | "single_line_text_field";
  value: string;
};

type Attribute = { key: string; value: string };

const ORDER_SOURCE_MAX_LENGTH = 250;
const REPORT_VALUE_MAX_LENGTH = 100;

const UNKNOWN_SOURCE = "Ukjent";
const NO_CONSENT_SOURCE = "Ukjent (uten samtykke)";
const NO_CAMPAIGN = "Ingen kjent kampanje";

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

// utm_source spellings that name the same channel in reports.
const UTM_SOURCE_CHANNELS: Record<string, string> = {
  ...CAMPAIGN_SOURCE_LABELS,
  facebook: "Meta",
  fb: "Meta",
  ig: "Meta",
  instagram: "Meta",
  bing: "Microsoft",
  newsletter: "E-post",
  nyhetsbrev: "E-post",
  resend: "E-post",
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

/** The external site the buyer came from. Our own pages are never a source. */
function externalReferrerHost(value: string | undefined) {
  if (!value) return undefined;
  try {
    const host = new URL(value).hostname.replace(/^www\./u, "");
    return !host || host === "utekos.no" || host.endsWith(".utekos.no")
      ? undefined
      : host;
  } catch {
    return undefined;
  }
}

function singleLine(value: string, maxLength: number) {
  const line = value.replace(/[\p{Cc}]+/gu, " ").trim();
  return line.length > maxLength ? `${line.slice(0, maxLength - 1)}…` : line;
}

function permitsSource(snapshot: CheckoutAttributionSnapshot) {
  return (
    snapshot.consent.analytics === "granted" ||
    snapshot.consent.marketing === "granted"
  );
}

/** The channel an ad click names, before any UTM label or referrer. */
function adChannel(snapshot: CheckoutAttributionSnapshot) {
  const campaignSource = snapshot.campaign?.source;
  return (
    (campaignSource && CAMPAIGN_SOURCE_LABELS[campaignSource]) ||
    CLICK_ID_LABELS.find(([key]) => snapshot.click_id?.[key])?.[1]
  );
}

function campaignLabel(
  snapshot: CheckoutAttributionSnapshot,
  utm: Partial<Record<string, string>>,
) {
  return (
    snapshot.campaign?.campaign_name ??
    snapshot.campaign?.campaign_id ??
    utm.utm_campaign
  );
}

function utmChannel(source: string | undefined) {
  if (!source) return undefined;
  const key = source.trim().toLowerCase();
  return Object.hasOwn(UTM_SOURCE_CHANNELS, key)
    ? UTM_SOURCE_CHANNELS[key]
    : key;
}

/**
 * Short values for reports. All three are always written, so none is left over
 * from an earlier preparation of the same cart. The first channel is the first
 * labelled visit we know of; it is never guessed from the latest one.
 */
export function orderReportValues(
  snapshot: CheckoutAttributionSnapshot,
  utm: Partial<Record<string, string>>,
) {
  if (!permitsSource(snapshot)) {
    return {
      channel: NO_CONSENT_SOURCE,
      firstChannel: NO_CONSENT_SOURCE,
      campaign: NO_CONSENT_SOURCE,
    };
  }
  const report = (value: string | undefined, fallback: string) =>
    (value && singleLine(value, REPORT_VALUE_MAX_LENGTH)) || fallback;
  const campaign = campaignLabel(snapshot, utm);
  return {
    channel: report(
      adChannel(snapshot) ??
        utmChannel(utm.utm_source) ??
        externalReferrerHost(snapshot.referrer_url),
      UNKNOWN_SOURCE,
    ),
    firstChannel: report(utmChannel(utm.first_utm_source), UNKNOWN_SOURCE),
    // An @ indicates an e-mail address, which never belongs in a report.
    campaign: report(campaign?.includes("@") ? undefined : campaign, NO_CAMPAIGN),
  };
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
  const parts: string[] = [];

  if (!permitsSource(snapshot)) {
    parts.push(NO_CONSENT_SOURCE);
  } else {
    parts.push(
      adChannel(snapshot) ??
        utm.utm_source ??
        externalReferrerHost(snapshot.referrer_url) ??
        UNKNOWN_SOURCE,
    );
    const campaign = campaignLabel(snapshot, utm);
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

  return singleLine(parts.join(" · "), ORDER_SOURCE_MAX_LENGTH);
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
  const report = orderReportValues(snapshot, utm);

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
    {
      key: CHECKOUT_METAFIELD_KEYS.channel,
      type: "single_line_text_field",
      value: report.channel,
    },
    {
      key: CHECKOUT_METAFIELD_KEYS.firstChannel,
      type: "single_line_text_field",
      value: report.firstChannel,
    },
    {
      key: CHECKOUT_METAFIELD_KEYS.campaign,
      type: "single_line_text_field",
      value: report.campaign,
    },
  ];
}
