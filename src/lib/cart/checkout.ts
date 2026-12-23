import "server-only";
import { INTERNAL_TRAFFIC_COOKIE, browserHasInternalTrafficCookie } from "@/lib/tracking/internalTrafficCookie";
import {
  canonicalBeginCheckoutSchema,
  type CanonicalBeginCheckout,
} from "@/lib/analytics/beginCheckoutEvent";
import {
  BEGIN_CHECKOUT_EVENT_ATTRIBUTE,
  FACEBOOK_LOGIN_ID_ATTRIBUTE,
  createCheckoutAttributionSnapshot,
  checkoutAttributionSnapshotToShopifyAttributes,
} from "@/lib/analytics/checkoutAttributionSnapshot";
import { checkoutProductContextToShopifyAttributes } from "@/lib/analytics/checkoutProductContext";
import { resolveTrackingAuthorization } from "@/lib/consent/resolveTrackingAuthorization";
import { extractBrowserIds } from "@/lib/analytics/pageViewClientContext";
import { extractFbclidFromFbc } from "@/lib/analytics/extractFbclidFromFbc";
import {
  META_IDENTITY_BACKUP_COOKIE,
  decodeMetaIdentityBackup,
} from "@/lib/analytics/server/metaIdentityBackupCookie";
import type { CampaignAttribution } from "@/lib/analytics/campaignAttribution";
import {
  readUtmTouchesFromCookieHeader,
  utmTouchesToShopifyAttributes,
} from "@/lib/analytics/utmTouch";
import { shopifyFetch } from "@/lib/shopify/client";
import {
  CHECKOUT_METAFIELD_KEYS,
  checkoutMetafields,
  type CheckoutMetafield,
} from "./checkoutMetafields";
import type { Cart } from "./types";
import { CartError } from "./error";

type CheckoutMethod = "shopify" | "klarna";

function stable(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stable).join(",")}]`;
  if (value !== null && typeof value === "object")
    return `{${Object.entries(value)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, entry]) => `${JSON.stringify(key)}:${stable(entry)}`)
      .join(",")}}`;
  return JSON.stringify(value);
}

export function parseCheckoutEvent(
  value: unknown,
  cart: Cart,
  origin: string,
  method: CheckoutMethod,
): CanonicalBeginCheckout | null {
  if (value === null || value === undefined) return null;
  const parsed = canonicalBeginCheckoutSchema.safeParse(value);
  if (!parsed.success)
    throw new CartError("Sporingsgrunnlaget for kassen er ugyldig.", 400);
  const event = parsed.data;
  const expectedEnvironment =
    process.env.VERCEL_ENV === "production"
      ? "production"
      : process.env.VERCEL_ENV === "preview"
        ? "preview"
        : "development";
  if (
    event.environment !== expectedEnvironment ||
    new URL(event.page_url).origin !== origin ||
    event.custom_data.cart_id !== cart.id ||
    event.checkout_method !==
      (method === "klarna" ? "klarna_express" : "shopify_checkout") ||
    event.custom_data.checkout_id !== cart.checkout?.checkout_id ||
    event.custom_data.creation_revision !== cart.checkout?.creation_revision
  ) {
    console.warn('checkout_preparation_rejected', {
      stage: 'identity',
      environment: event.environment === expectedEnvironment,
      origin: new URL(event.page_url).origin === origin,
      cart: event.custom_data.cart_id === cart.id,
      method: event.checkout_method === (method === 'klarna' ? 'klarna_express' : 'shopify_checkout'),
      checkout: event.custom_data.checkout_id === cart.checkout?.checkout_id,
      revision: event.custom_data.creation_revision === cart.checkout?.creation_revision,
    });
    throw new CartError("Kassen kunne ikke bekreftes. Prøv igjen.", 409);
  }
  // A newer cart in another tab must not attach stale product/value evidence.
  const {
    currency,
    value: net,
    gross_value,
    tax_value,
    items,
  } = event.custom_data;
  if (
    stable({ currency, value: net, gross_value, tax_value, items }) !==
    stable(cart.commerce)
  ) {
    throw new CartError(
      "Handlekurven ble endret. Kontroller den før du betaler.",
      409,
    );
  }
  return event;
}

export function checkoutAttributes(
  ...args: Parameters<typeof checkoutPreparation>
) {
  return checkoutPreparation(...args).attributes;
}

function parseFbcCreationTimeMs(fbc: string | undefined): number | undefined {
  if (!fbc) return undefined;
  const match = /^fb\.\d+\.(\d{13})\.[^;\s]+$/.exec(fbc);
  if (!match) return undefined;
  const timestamp = Number(match[1]);
  return Number.isSafeInteger(timestamp) && timestamp > 0 ? timestamp : undefined;
}

function readRawCookie(cookieHeader: string, name: string): string | undefined {
  const prefix = `${name}=`;
  for (const part of cookieHeader.split(";")) {
    const candidate = part.trim();
    if (!candidate.startsWith(prefix)) continue;
    const value = candidate.slice(prefix.length).trim();
    if (value) return value;
  }
  return undefined;
}

function recoverCheckoutMetaIds(
  event: CanonicalBeginCheckout | null,
  cookieHeader: string,
  consent: ReturnType<typeof resolveTrackingAuthorization>,
) {
  if (consent.marketing !== "granted" || !cookieHeader) return undefined;

  const eventTimeMs = event?.event_time ? Date.parse(event.event_time) : Number.NaN;
  const referenceNowMs = Number.isFinite(eventTimeMs) ? eventTimeMs : Date.now();
  const requestBrowserIds = extractBrowserIds(cookieHeader, consent);
  const backup = decodeMetaIdentityBackup(
    readRawCookie(cookieHeader, META_IDENTITY_BACKUP_COOKIE),
    referenceNowMs,
  );
  const hasRawFbcCookie = /(?:^|;\s*)_fbc=/.test(cookieHeader);
  const hasRawFbpCookie = /(?:^|;\s*)_fbp=/.test(cookieHeader);

  const candidateFbc =
    requestBrowserIds?.fbc ?? (!hasRawFbcCookie ? backup.fbc : undefined);
  const candidateFbp =
    requestBrowserIds?.fbp ?? (!hasRawFbpCookie ? backup.fbp : undefined);

  if (!event) {
    const fbc = candidateFbc;
    const fbp = candidateFbp;
    const fbclid = extractFbclidFromFbc(fbc);
    return {
      browserId: {
        ...(fbc ? { fbc } : {}),
        ...(fbp ? { fbp } : {}),
      },
      ...(fbclid ? { fbclid } : {}),
    };
  }

  let recoveredFbc: string | undefined;
  let recoveredFbclid: string | undefined;
  if (!event.browser_id?.fbc && candidateFbc) {
    const createdAtMs = parseFbcCreationTimeMs(candidateFbc);
    const click = extractFbclidFromFbc(candidateFbc);
    if (
      click &&
      createdAtMs !== undefined &&
      (!Number.isFinite(eventTimeMs) || createdAtMs <= eventTimeMs) &&
      (!event.click_id?.fbclid || event.click_id.fbclid === click)
    ) {
      recoveredFbc = candidateFbc;
      recoveredFbclid = click;
    }
  }

  const recoveredFbp = !event.browser_id?.fbp ? candidateFbp : undefined;
  if (!recoveredFbc && !recoveredFbp) return undefined;

  return {
    browserId: {
      ...(event.browser_id ?? {}),
      ...(recoveredFbc ? { fbc: recoveredFbc } : {}),
      ...(recoveredFbp ? { fbp: recoveredFbp } : {}),
    },
    ...(recoveredFbclid ? { fbclid: recoveredFbclid } : {}),
  };
}

function checkoutPreparation(
  cart: Cart,
  event: CanonicalBeginCheckout | null,
  facebookLoginId?: string,
  campaign?: CampaignAttribution,
  flow?: "comfyrobe_buy_now",
  cookieHeader = "",
  existingAttributes?: ReadonlyArray<{ key: string; value: string }>,
) {
  const consent = resolveTrackingAuthorization();
  const recovered = recoverCheckoutMetaIds(event, cookieHeader, consent);
  // Facebook's app-scoped ID is accepted only from the verified, encrypted v2
  // session. Client payloads cannot assert that identity on an order.
  const userData = { ...event?.user_data };
  delete userData.facebook_login_id;
  const snapshot = createCheckoutAttributionSnapshot(
    {
      ...event,
      ...(recovered && Object.keys(recovered.browserId).length
        ? { browser_id: recovered.browserId }
        : {}),
      ...(recovered?.fbclid
        ? { click_id: { ...(event?.click_id ?? {}), fbclid: recovered.fbclid } }
        : {}),
      consent,
      ...(campaign && event ? { campaign } : {}),
      user_data: {
        ...userData,
        ...(facebookLoginId ? { facebook_login_id: facebookLoginId } : {}),
      },
    },
    event?.event_time,
  );
  const attributionAttributes = checkoutAttributionSnapshotToShopifyAttributes(
    snapshot,
    event?.event_id,
  );
  const hasAttributionAttribute = (key: string) =>
    attributionAttributes.some(attribute => attribute.key === key);
  // Shopify retains omitted cart keys. A retained fbc may be the last valid
  // click, but an unrelated raw fbclid must not survive beside it.
  if (!hasAttributionAttribute('fbclid')) {
    attributionAttributes.push({ key: 'fbclid', value: '' });
  }
  if (
    consent.marketing !== 'granted' ||
    (snapshot.click_id?.fbclid && !snapshot.browser_id?.fbc)
  ) {
    if (!hasAttributionAttribute('_fbc')) {
      attributionAttributes.push({ key: '_fbc', value: '' });
    }
  }
  if (consent.marketing !== 'granted' && !hasAttributionAttribute('_fbp')) {
    attributionAttributes.push({ key: '_fbp', value: '' });
  }
  const attributes = [
    ...attributionAttributes,
    // Shopify preserves omitted cart keys. Explicitly remove prior identity or
    // checkout correlation when this preparation has no verified replacement.
    ...(!facebookLoginId
      ? [{ key: FACEBOOK_LOGIN_ID_ATTRIBUTE, value: "" }]
      : []),
    ...(!snapshot.user_data || Object.keys(snapshot.user_data).length === 0
      ? [{ key: 'utekos_customer_user_data_v1', value: '' }] : []),
    ...(!event ? [{ key: BEGIN_CHECKOUT_EVENT_ATTRIBUTE, value: "" }] : []),
    ...utmTouchesToShopifyAttributes(
      readUtmTouchesFromCookieHeader(cookieHeader),
      consent,
      existingAttributes,
    ),
    ...checkoutProductContextToShopifyAttributes(cart.commerce?.items ?? []),
    ...(event?.checkout_method
      ? [{ key: "utekos_checkout_method", value: event.checkout_method }]
      : []),
    ...(flow ? [{ key: "utekos_checkout_flow", value: flow }] : []),
    // Shopify retains omitted cart keys: always write the current marker so
    // the backend keeps internal purchases away from every ads provider.
    {
      key: INTERNAL_TRAFFIC_COOKIE,
      value: browserHasInternalTrafficCookie(cookieHeader) ? "1" : "",
    },
  ];
  return { attributes, snapshot };
}

export async function persistCheckoutAttributes(
  fullId: string,
  cart: Cart,
  event: CanonicalBeginCheckout | null,
  facebookLoginId?: string,
  buyerIp?: string,
  campaign?: CampaignAttribution,
  flow?: "comfyrobe_buy_now",
  cookieHeader = "",
  existingAttributes?: ReadonlyArray<{ key: string; value: string }>,
  proof?: import("../gavebevis/design").Design,
) {
  const { attributes, snapshot } = checkoutPreparation(cart, event, facebookLoginId, campaign, flow, cookieHeader, existingAttributes);
  const key = "utekos_gavebevis_v1";
  if (proof || existingAttributes?.some(a => a.key === key)) {
    attributes.push({key, value: proof ?? ""});
  }
  const result = await shopifyFetch<
    {
      cartAttributesUpdate: {
        cart: {
          id: string;
          attributes: { key: string; value: string }[];
        } | null;
        userErrors: { message: string }[];
        warnings: { message: string }[];
      };
    },
    { cartId: string; attributes: typeof attributes }
  >({
    query: `mutation CheckoutAttributes($cartId: ID!, $attributes: [AttributeInput!]!) {
      cartAttributesUpdate(cartId: $cartId, attributes: $attributes) {
        cart { id attributes { key value } } userErrors { message } warnings { message }
      }
    }`,
    variables: { cartId: fullId, attributes },
    buyerIp,
    cache: "no-store",
  });
  const payload = result.cartAttributesUpdate;
  if (
    !payload.cart ||
    payload.cart.id !== fullId ||
    payload.userErrors.length ||
    payload.warnings.length
  )
    throw new CartError("Kassen kunne ikke forberedes. Prøv igjen.", 409);
  const actual = new Map(
    payload.cart.attributes.map((attribute) => [
      attribute.key,
      attribute.value,
    ]),
  );
  const mismatched = attributes.filter(attribute =>
    attribute.value === ''
      ? actual.has(attribute.key) && actual.get(attribute.key) !== ''
      : actual.get(attribute.key) !== attribute.value,
  );
  if (mismatched.length) {
    console.warn('checkout_preparation_rejected', {
      stage: 'attribute_readback', keys: mismatched.map(attribute => attribute.key),
    });
    throw new CartError("Kassen kunne ikke bekreftes. Prøv igjen.", 409);
  }
  await persistCheckoutMetafields(
    fullId,
    // The cart's attributes as Shopify now holds them, read back above.
    checkoutMetafields(snapshot, payload.cart.attributes),
    buyerIp,
  );
}

function sameMetafieldValue(metafield: CheckoutMetafield, actual: string | undefined) {
  if (actual === undefined) return false;
  if (metafield.type !== "json") return actual === metafield.value;
  try {
    return stable(JSON.parse(actual)) === stable(JSON.parse(metafield.value));
  } catch {
    return false;
  }
}

/**
 * Writes the order-attribution cart metafields beside the attributes. While
 * both are written (migration phase 3) the attributes carry the checkout on
 * their own, so a failed metafield write does not stop the buyer: the cart's
 * attribution metafield is deleted instead, because a stale one from an
 * earlier preparation would win over these attributes in the backend. Only
 * when that delete fails too is the checkout refused.
 */
async function persistCheckoutMetafields(
  fullId: string,
  metafields: CheckoutMetafield[],
  buyerIp?: string,
) {
  let failure: string | undefined;
  try {
    const result = await shopifyFetch<
      {
        cartMetafieldsSet: {
          metafields: { namespace: string; key: string; value: string }[] | null;
          userErrors: { code: string | null; message: string }[];
        };
      },
      { metafields: Array<CheckoutMetafield & { ownerId: string }> }
    >({
      query: `mutation CheckoutMetafields($metafields: [CartMetafieldsSetInput!]!) {
        cartMetafieldsSet(metafields: $metafields) {
          metafields { namespace key value } userErrors { code message }
        }
      }`,
      variables: {
        metafields: metafields.map(metafield => ({ ...metafield, ownerId: fullId })),
      },
      buyerIp,
      cache: "no-store",
    });
    const payload = result.cartMetafieldsSet;
    const actual = new Map(
      (payload.metafields ?? []).map(metafield => [
        `${metafield.namespace}.${metafield.key}`,
        metafield.value,
      ]),
    );
    const mismatched = metafields
      .filter(metafield => !sameMetafieldValue(metafield, actual.get(metafield.key)))
      .map(metafield => metafield.key);
    if (payload.userErrors.length) {
      failure = `user_errors:${payload.userErrors.map(error => error.code ?? "unknown").join(",")}`;
    } else if (mismatched.length) {
      failure = `readback:${mismatched.join(",")}`;
    }
  } catch {
    failure = "request";
  }
  if (!failure) return;

  console.warn("checkout_metafields_not_written", { reason: failure });
  try {
    const deleted = await shopifyFetch<
      {
        cartMetafieldDelete: {
          deletedId: string | null;
          userErrors: { code: string | null }[];
        };
      },
      { input: { ownerId: string; key: string } }
    >({
      query: `mutation CheckoutMetafieldDelete($input: CartMetafieldDeleteInput!) {
        cartMetafieldDelete(input: $input) { deletedId userErrors { code } }
      }`,
      variables: {
        input: { ownerId: fullId, key: CHECKOUT_METAFIELD_KEYS.attribution },
      },
      buyerIp,
      cache: "no-store",
    });
    const { deletedId, userErrors } = deleted.cartMetafieldDelete;
    if (
      deletedId ||
      (userErrors.length > 0 &&
        userErrors.every(error => error.code === "METAFIELD_DOES_NOT_EXIST"))
    ) {
      return;
    }
  } catch {
    // Falls through to the refusal below.
  }
  console.warn("checkout_preparation_rejected", { stage: "metafield_cleanup" });
  throw new CartError("Kassen kunne ikke bekreftes. Prøv igjen.", 409);
}

export async function prefillKlarnaCheckoutEmail(
  cartId: string,
  checkoutUrl: string,
  email: string,
  buyerIp?: string,
): Promise<void> {
  const result = await shopifyFetch<{
    cartBuyerIdentityUpdate: {
      cart: { id: string; checkoutUrl: string; buyerIdentity: { email: string | null } } | null;
      userErrors: { message: string }[];
      warnings: { message: string }[];
    };
  }, { cartId: string; buyerIdentity: { email: string } }>({
    query: `mutation KlarnaCheckoutEmail($cartId: ID!, $buyerIdentity: CartBuyerIdentityInput!) {
      cartBuyerIdentityUpdate(cartId: $cartId, buyerIdentity: $buyerIdentity) {
        cart { id checkoutUrl buyerIdentity { email } }
        userErrors { message }
        warnings { message }
      }
    }`,
    variables: { cartId, buyerIdentity: { email } },
    buyerIp,
    cache: 'no-store',
  });
  const payload = result.cartBuyerIdentityUpdate;
  if (!payload.cart || payload.cart.id !== cartId ||
      payload.cart.buyerIdentity.email !== email ||
      payload.userErrors.length || payload.warnings.length) {
    throw new CartError('E-postadressen kunne ikke fylles inn i kassen. Prøv igjen.', 409);
  }
  if (payload.cart.checkoutUrl !== checkoutUrl) {
    // Checkout correlation is captured before this write. A changed URL needs
    // a fresh preparation and tracking snapshot rather than a stale redirect.
    throw new CartError('Kassen ble oppdatert. Prøv igjen.', 409);
  }
}
