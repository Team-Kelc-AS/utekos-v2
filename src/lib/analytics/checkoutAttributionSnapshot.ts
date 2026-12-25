import * as z from '@/lib/validation/zodMini'
import {
  consentedMetaAudience,
  metaAudienceSchema,
  type MetaAudience
} from './metaAudience'
import {
  BROWSER_EXTERNAL_ID_PATTERN,
  canonicalUserDataSchema,
  type ConsentSnapshot
} from './canonicalEventEnvelope'
import type { CanonicalClickIds } from './canonicalSignalContract'
import {
  campaignAttributionSchema,
  parseCampaignAttribution,
  type CampaignAttribution
} from './campaignAttribution'
import {
  orderConsentSnapshotSchema,
  parseOrderConsentFromNoteAttributes
} from './checkoutConsentSnapshot'
import { canonicalExperimentAssignmentSchema } from './experimentAssignment'

const META_AUDIENCE_ATTRIBUTE = 'utekos_meta_audience'
const CONSENT_ATTRIBUTE = 'utekos_consent'
const CAPTURED_AT_ATTRIBUTE = 'utekos_attribution_captured_at'
const EXTERNAL_ID_ATTRIBUTE = 'utekos_external_id'
const BROWSER_EXTERNAL_ID_ATTRIBUTE = 'utekos_browser_external_id'
const CUSTOMER_USER_DATA_ATTRIBUTE = 'utekos_customer_user_data_v1'
const PAGE_URL_ATTRIBUTE = 'utekos_page_url'
const REFERRER_URL_ATTRIBUTE = 'utekos_referrer_url'
const EXPERIMENT_KEY_ATTRIBUTE = 'utekos_experiment_key'
const EXPERIMENT_VARIANT_ATTRIBUTE = 'utekos_experiment_variant'
export const FACEBOOK_LOGIN_ID_ATTRIBUTE =
  'utekos_facebook_login_id'
export const FACEBOOK_EMAIL_SHA256_ATTRIBUTE =
  'utekos_facebook_email_sha256'
export const FACEBOOK_PHONE_SHA256_ATTRIBUTE =
  'utekos_facebook_phone_sha256'
export const BEGIN_CHECKOUT_EVENT_ATTRIBUTE =
  'utekos_begin_checkout_event_id'

const browserAttributeKeys = {
  fbc: '_fbc',
  fbp: '_fbp',
  ga_client: '_ga',
  ga_client_id: 'ga_client_id',
  ga_cookie: 'ga_cookie',
  ga_session_id: 'ga_session_id',
  sc_cookie1: '_scid',
  ttp: '_ttp',
  uet_session: '_uetsid',
  uet_visitor: '_uetvid'
} as const

const clickAttributeKeys = {
  ctwa_clid: 'ctwa_clid',
  dclid: 'dclid',
  epik: 'epik',
  fbclid: 'fbclid',
  gbraid: 'gbraid',
  gclid: 'gclid',
  msclkid: 'msclkid',
  sc_click_id: 'sc_click_id',
  ttclid: 'ttclid',
  twclid: 'twclid',
  wbraid: 'wbraid'
} as const

const campaignAttributeKeys = {
  campaign_id: 'utekos_campaign_id',
  campaign_name: 'utekos_campaign_name',
  adset_id: 'utekos_adset_id',
  adset_name: 'utekos_adset_name',
  ad_id: 'utekos_ad_id',
  ad_name: 'utekos_ad_name',
  source: 'utekos_campaign_source'
} as const

const identifierValueSchema = z
  .string()
  .check(z.minLength(1), z.maxLength(4096))
const identifierMapSchema = z.record(
  z.string().check(z.minLength(1)),
  identifierValueSchema
)
const MAX_ATTRIBUTION_URL_LENGTH = 4096
const attributionUrlSchema = z
  .string()
  .check(z.url(), z.maxLength(MAX_ATTRIBUTION_URL_LENGTH))
const capturedAtSchema = z
  .string()
  .check(z.iso.datetime({ offset: true }))

export const checkoutAttributionSnapshotSchema = z.strictObject({
  schema_version: z.literal(1),
  captured_at: capturedAtSchema,
  consent: orderConsentSnapshotSchema,
  experiment: z.optional(canonicalExperimentAssignmentSchema),
  browser_id: z.optional(identifierMapSchema),
  campaign: z.optional(campaignAttributionSchema),
  meta_audience: z.optional(metaAudienceSchema),
  click_id: z.optional(identifierMapSchema),
  external_id: z.optional(identifierValueSchema),
  browser_external_id: z.optional(
    z.string().check(z.regex(BROWSER_EXTERNAL_ID_PATTERN))
  ),
  user_data: z.optional(canonicalUserDataSchema),
  page_url: z.optional(attributionUrlSchema),
  referrer_url: z.optional(attributionUrlSchema)
})

export type CheckoutAttributionSnapshot = z.infer<
  typeof checkoutAttributionSnapshotSchema
>

type CheckoutAttributionSource = {
  browser_id?: Record<string, string> | undefined
  campaign?: CampaignAttribution | undefined
  meta_audience?: MetaAudience | undefined
  click_id?:
    | CanonicalClickIds
    | Record<string, string>
    | undefined
  consent: ConsentSnapshot
  experiment?:
    | z.infer<typeof canonicalExperimentAssignmentSchema>
    | undefined
  external_id?: string | undefined
  browser_external_id?: string | undefined
  user_data?: z.infer<typeof canonicalUserDataSchema> | undefined
  page_url?: string | undefined
  referrer_url?: string | undefined
}

type OrderNoteAttribute = { name: string; value: string }

// Keeps the address exactly as observed, including IDs and other parameters.
// Without marketing consent the address is origin and path, as on every event.
// So is an address the snapshot schema cannot hold: a long URL never blocks the
// checkout.
function attributionUrlForSnapshot(
  value: string | undefined,
  hasMarketingConsent: boolean
) {
  if (!value) return undefined
  if (hasMarketingConsent && value.length <= MAX_ATTRIBUTION_URL_LENGTH) {
    return value
  }

  const url = new URL(value)
  return `${url.origin}${url.pathname}`
}

function compactRecord(input: Record<string, string>) {
  return Object.keys(input).length > 0 ? input : undefined
}

function parseIdentifier(value: string | undefined) {
  const parsed = identifierValueSchema.safeParse(value)
  return parsed.success ? parsed.data : undefined
}

function parseAttributionUrl(value: string | undefined) {
  const parsed = attributionUrlSchema.safeParse(value)
  return parsed.success ? parsed.data : undefined
}

function selectIdentifiers(
  identifiers: Record<string, string | undefined> | undefined,
  keys: Record<string, string>
) {
  const selected: Record<string, string> = {}

  for (const key of Object.keys(keys)) {
    const value = identifiers?.[key]
    if (value) selected[key] = value
  }

  return compactRecord(selected)
}

export function createCheckoutAttributionSnapshot(
  source: CheckoutAttributionSource,
  capturedAt = new Date().toISOString()
): CheckoutAttributionSnapshot {
  const metaAudience = consentedMetaAudience(source)
  const hasAnalyticsConsent =
    source.consent.analytics === 'granted'
  const hasMarketingConsent =
    source.consent.marketing === 'granted'
  const browserId = {
    ...(hasAnalyticsConsent ?
      selectIdentifiers(source.browser_id, {
        ga_client: browserAttributeKeys.ga_client,
        ga_client_id: browserAttributeKeys.ga_client_id,
        ga_cookie: browserAttributeKeys.ga_cookie,
        ga_session_id: browserAttributeKeys.ga_session_id
      })
    : {}),
    ...(hasMarketingConsent ?
      selectIdentifiers(source.browser_id, {
        fbc: browserAttributeKeys.fbc,
        fbp: browserAttributeKeys.fbp,
        sc_cookie1: browserAttributeKeys.sc_cookie1,
        ttp: browserAttributeKeys.ttp,
        uet_session: browserAttributeKeys.uet_session,
        uet_visitor: browserAttributeKeys.uet_visitor
      })
    : {})
  }
  const hasPermittedPurpose =
    hasAnalyticsConsent || hasMarketingConsent

  return checkoutAttributionSnapshotSchema.parse({
    schema_version: 1,
    captured_at: capturedAt,
    consent: source.consent,
    ...(hasAnalyticsConsent && source.experiment ?
      { experiment: source.experiment }
    : {}),
    ...(Object.keys(browserId).length > 0 ?
      { browser_id: browserId }
    : {}),
    ...(hasMarketingConsent && source.click_id ?
      {
        click_id: selectIdentifiers(
          source.click_id,
          clickAttributeKeys
        )
      }
    : {}),
    ...(metaAudience ? { meta_audience: metaAudience } : {}),
    ...(hasMarketingConsent && source.campaign ?
      { campaign: source.campaign }
    : {}),
    ...(hasMarketingConsent && source.external_id ?
      { external_id: source.external_id }
    : {}),
    ...(hasMarketingConsent &&
    source.browser_external_id &&
    source.browser_external_id !== source.external_id ?
      { browser_external_id: source.browser_external_id }
    : {}),
    ...(hasMarketingConsent && source.user_data ?
      { user_data: source.user_data }
    : {}),
    ...(hasPermittedPurpose && source.page_url ?
      {
        page_url: attributionUrlForSnapshot(
          source.page_url,
          hasMarketingConsent
        )
      }
    : {}),
    ...(hasPermittedPurpose && source.referrer_url ?
      {
        referrer_url: attributionUrlForSnapshot(
          source.referrer_url,
          hasMarketingConsent
        )
      }
    : {})
  })
}

function buildCartAttributes(
  snapshot: CheckoutAttributionSnapshot
) {
  const attributes = [
    {
      key: META_AUDIENCE_ATTRIBUTE,
      value: consentedMetaAudience(snapshot) ?? ''
    },
    {
      key: CONSENT_ATTRIBUTE,
      value: JSON.stringify(snapshot.consent)
    }
  ]

  if (
    snapshot.consent.analytics !== 'granted' &&
    snapshot.consent.marketing !== 'granted'
  ) {
    return attributes
  }

  attributes.push({
    key: CAPTURED_AT_ATTRIBUTE,
    value: snapshot.captured_at
  })

  if (
    snapshot.consent.analytics === 'granted' &&
    snapshot.experiment
  ) {
    attributes.push(
      {
        key: EXPERIMENT_KEY_ATTRIBUTE,
        value: snapshot.experiment.key
      },
      {
        key: EXPERIMENT_VARIANT_ATTRIBUTE,
        value: snapshot.experiment.variant
      }
    )
  }

  if (snapshot.page_url) {
    attributes.push({
      key: PAGE_URL_ATTRIBUTE,
      value: snapshot.page_url
    })
  }
  if (snapshot.referrer_url) {
    attributes.push({
      key: REFERRER_URL_ATTRIBUTE,
      value: snapshot.referrer_url
    })
  }

  for (const [field, attributeKey] of Object.entries(
    campaignAttributeKeys
  )) {
    const value =
      snapshot.campaign?.[field as keyof CampaignAttribution]
    if (value) attributes.push({ key: attributeKey, value })
  }

  for (const [identifier, attributeKey] of Object.entries(
    browserAttributeKeys
  )) {
    const value = snapshot.browser_id?.[identifier]
    if (value) attributes.push({ key: attributeKey, value })
  }

  for (const [identifier, attributeKey] of Object.entries(
    clickAttributeKeys
  )) {
    const value = snapshot.click_id?.[identifier]
    if (value) attributes.push({ key: attributeKey, value })
  }

  if (snapshot.external_id) {
    attributes.push({
      key: EXTERNAL_ID_ATTRIBUTE,
      value: snapshot.external_id
    })
  }
  if (snapshot.browser_external_id) {
    attributes.push({
      key: BROWSER_EXTERNAL_ID_ATTRIBUTE,
      value: snapshot.browser_external_id
    })
  }

  if (snapshot.user_data?.facebook_login_id) {
    attributes.push({
      key: FACEBOOK_LOGIN_ID_ATTRIBUTE,
      value: snapshot.user_data.facebook_login_id
    })
  }
  for (const hash of snapshot.user_data?.email_sha256 ?? []) {
    attributes.push({
      key: FACEBOOK_EMAIL_SHA256_ATTRIBUTE,
      value: hash
    })
  }
  for (const hash of snapshot.user_data?.phone_sha256 ?? []) {
    attributes.push({
      key: FACEBOOK_PHONE_SHA256_ATTRIBUTE,
      value: hash
    })
  }

  if (snapshot.consent.marketing === 'granted' && snapshot.user_data && Object.keys(snapshot.user_data).length > 0) {
    attributes.push({ key: CUSTOMER_USER_DATA_ATTRIBUTE, value: JSON.stringify(snapshot.user_data) })
  }

  return attributes
}

function attributeMap(
  noteAttributes: ReadonlyArray<OrderNoteAttribute>
) {
  return new Map(
    noteAttributes.map(attribute => [
      attribute.name,
      attribute.value
    ])
  )
}

export function parseOrderAttributionFromNoteAttributes(
  noteAttributes: ReadonlyArray<OrderNoteAttribute>
): CheckoutAttributionSnapshot {
  const attributes = attributeMap(noteAttributes)
  const consent =
    parseOrderConsentFromNoteAttributes(noteAttributes)
  const browserId: Record<string, string> = {}
  const clickId: Record<string, string> = {}
  const campaign: Record<string, string> = {}
  const userData: z.infer<typeof canonicalUserDataSchema> = {}
  const experiment =
    consent.analytics === 'granted' ?
      canonicalExperimentAssignmentSchema.safeParse({
        key: attributes.get(EXPERIMENT_KEY_ATTRIBUTE),
        variant: attributes.get(EXPERIMENT_VARIANT_ATTRIBUTE)
      })
    : undefined

  if (consent.analytics === 'granted') {
    for (const [identifier, attributeKey] of Object.entries(
      browserAttributeKeys
    )) {
      if (!identifier.startsWith('ga_')) continue
      const value = parseIdentifier(attributes.get(attributeKey))
      if (value) browserId[identifier] = value
    }
  }

  if (consent.marketing === 'granted') {
    for (const [field, attributeKey] of Object.entries(
      campaignAttributeKeys
    )) {
      const value = attributes.get(attributeKey)
      if (value) {
        campaign[field] = value
      }
    }

    for (const identifier of [
      'fbc',
      'fbp',
      'sc_cookie1',
      'ttp',
      'uet_session',
      'uet_visitor'
    ] as const) {
      const value = parseIdentifier(
        attributes.get(browserAttributeKeys[identifier])
      )
      if (value) browserId[identifier] = value
    }

    for (const [identifier, attributeKey] of Object.entries(
      clickAttributeKeys
    )) {
      const value = parseIdentifier(attributes.get(attributeKey))
      if (value) clickId[identifier] = value
    }

    const matchingJson = attributes.get(CUSTOMER_USER_DATA_ATTRIBUTE)
    if (matchingJson && matchingJson.length <= 4096) {
      let matching: unknown
      try { matching = JSON.parse(matchingJson) } catch { /* Invalid optional attribution is ignored. */ }
      const parsedMatching = canonicalUserDataSchema.safeParse(matching)
      if (parsedMatching.success) Object.assign(userData, parsedMatching.data)
    }

    const facebookLoginId = parseIdentifier(
      attributes.get(FACEBOOK_LOGIN_ID_ATTRIBUTE)
    )
    const emailSha256 = attributes.get(
      FACEBOOK_EMAIL_SHA256_ATTRIBUTE
    )
    const phoneSha256 = attributes.get(
      FACEBOOK_PHONE_SHA256_ATTRIBUTE
    )

    if (facebookLoginId && /^\d+$/u.test(facebookLoginId)) {
      userData.facebook_login_id = facebookLoginId
    }
    if (emailSha256 && /^[a-f0-9]{64}$/u.test(emailSha256)) {
      userData.email_sha256 = [emailSha256]
    }
    if (phoneSha256 && /^[a-f0-9]{64}$/u.test(phoneSha256)) {
      userData.phone_sha256 = [phoneSha256]
    }
  }

  const parsedCapturedAt = capturedAtSchema.safeParse(
    attributes.get(CAPTURED_AT_ATTRIBUTE)
  )
  const fallbackCapturedAt = '1970-01-01T00:00:00.000Z'
  const capturedAt =
    parsedCapturedAt.success ?
      parsedCapturedAt.data
    : fallbackCapturedAt
  const externalId =
    consent.marketing === 'granted' ?
      parseIdentifier(attributes.get(EXTERNAL_ID_ATTRIBUTE))
    : undefined
  const browserExternalId =
    consent.marketing === 'granted' ?
      parseIdentifier(attributes.get(BROWSER_EXTERNAL_ID_ATTRIBUTE))
    : undefined
  const metaAudience = consentedMetaAudience({
    consent,
    meta_audience: attributes.get(META_AUDIENCE_ATTRIBUTE)
  })
  const parsedCampaign = parseCampaignAttribution(campaign)
  const hasPermittedPurpose =
    consent.analytics === 'granted' ||
    consent.marketing === 'granted'
  const pageUrl =
    hasPermittedPurpose ?
      parseAttributionUrl(attributes.get(PAGE_URL_ATTRIBUTE))
    : undefined
  const referrerUrl =
    hasPermittedPurpose ?
      parseAttributionUrl(attributes.get(REFERRER_URL_ATTRIBUTE))
    : undefined

  return checkoutAttributionSnapshotSchema.parse({
    schema_version: 1,
    captured_at: capturedAt,
    consent,
    ...(experiment?.success ?
      { experiment: experiment.data }
    : {}),
    ...(Object.keys(browserId).length > 0 ?
      { browser_id: browserId }
    : {}),
    ...(Object.keys(clickId).length > 0 ?
      { click_id: clickId }
    : {}),
    ...(metaAudience ? { meta_audience: metaAudience } : {}),
    ...(parsedCampaign ? { campaign: parsedCampaign } : {}),
    ...(externalId ? { external_id: externalId } : {}),
    // An invalid optional browser ID is dropped, never allowed to fail the order.
    ...(browserExternalId &&
    browserExternalId !== externalId &&
    BROWSER_EXTERNAL_ID_PATTERN.test(browserExternalId) ?
      { browser_external_id: browserExternalId }
    : {}),
    ...(Object.keys(userData).length > 0 ?
      { user_data: userData }
    : {}),
    ...(pageUrl ? { page_url: pageUrl } : {}),
    ...(referrerUrl ? { referrer_url: referrerUrl } : {})
  })
}

export function checkoutAttributionSnapshotToShopifyAttributes(
  snapshot: CheckoutAttributionSnapshot,
  beginCheckoutEventId?: string
) {
  const attributes = buildCartAttributes(snapshot)
  if (
    snapshot.consent.analytics === 'granted' &&
    beginCheckoutEventId
  ) {
    attributes.push({
      key: BEGIN_CHECKOUT_EVENT_ATTRIBUTE,
      value: z
        .string()
        .check(z.uuid())
        .parse(beginCheckoutEventId)
    })
  }
  return attributes
}
