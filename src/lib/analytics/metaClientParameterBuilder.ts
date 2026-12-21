'use client'

import type { ClientParamBuilder } from 'meta-capi-param-builder-clientjs'
import type { ConsentSnapshot } from './canonicalEventEnvelope'
import { mapMetaClientParameterContext } from './mapMetaClientParameterContext'
import { fetchMetaClientIp } from './fetchMetaClientIp'
import { shouldCollectMetaClientIp } from './shouldCollectMetaClientIp'
import { extractFbclidFromFbc } from './extractFbclidFromFbc'
import { readObservedMetaFbclid } from './metaFbclid'
import { selectMetaFbcCookie } from './selectMetaFbcCookie'
import { withoutMetaClickHandoff } from './metaClickHandoff'
import { withoutOpenAiAdsReference } from './withoutOpenAiAdsReference'
import { reportClientCaughtError } from '@/lib/observability/client/reportClientCaughtError'

/** Compare the same URL that readBrowserReporterContext records on the event. */
export function currentMetaPageUrl() {
  return withoutOpenAiAdsReference(withoutMetaClickHandoff(window.location.href))
}

function marketingAllowed() {
  return typeof window !== 'undefined'
}
// Application liveness bound, not a Meta latency guarantee. The native in-app
// bridge has no SDK timeout. Keep one collection alive after this boundary so
// later events can use its result without starting overlapping collections.
const META_COLLECTION_TIMEOUT_MS = 5000
let completedPageUrl: string | undefined
let hasCollectedClientIpForDocument = false
let collectionEpoch = 0
let reconcileRevokedCollection: (() => void) | undefined
type Collection = {
  pageUrl: string
  pending: boolean
  ready: Promise<MetaClientParameterContext>
}
let collection: Collection | undefined

type EnsureMetaClientParameterContextInput = {
  consent: ConsentSnapshot
  pageUrl: string
  onIdentifiersReady?: (identifiers: MetaClientParameterContext) => void
  onStaleCompletion?: () => void
}

export type MetaClientParameterContext = {
  clientIpAddress?: string | undefined
  fbc?: string | undefined
  fbp?: string | undefined
}

async function loadClientParamBuilder(): Promise<ClientParamBuilder> {
  const imported =
    await import('meta-capi-param-builder-clientjs')
  return imported.default ?? (imported as unknown as ClientParamBuilder)
}

async function getConsentedClientIpAddress(
  consent: ConsentSnapshot
) {
  if (!marketingAllowed() || consent.marketing !== 'granted') return ''
  return fetchMetaClientIp(consent)
}

function readPersistedIdentifiers(): MetaClientParameterContext {
  const cookies: Record<string, string> = {}
  const fbcValues: string[] = []
  for (const entry of document.cookie.split(/;\s*/)) {
    const separator = entry.indexOf('=')
    if (separator < 0) continue
    const name = entry.slice(0, separator)
    if (!['_fbc', '_fbp', '_fbi'].includes(name)) continue
    try {
      const value = decodeURIComponent(entry.slice(separator + 1))
      if (name === '_fbc') fbcValues.push(value)
      else cookies[name] = value
    } catch { /* Ignore malformed cookies; never synthesize an identifier. */ }
  }
  const fbc = selectMetaFbcCookie(fbcValues)
  if (fbc) cookies._fbc = fbc
  return mapMetaClientParameterContext(cookies)
}

function startCollection(input: EnsureMetaClientParameterContextInput): Collection {
  const startedAtEpoch = collectionEpoch
  const active: Collection = {
    pageUrl: input.pageUrl,
    pending: true,
    ready: Promise.resolve({})
  }
  active.ready = new Promise((resolve, reject) => {
    let released = false
    const release = (value: MetaClientParameterContext, error?: unknown) => {
      if (released) return
      released = true
      clearTimeout(timer)
      window.removeEventListener('pagehide', leave)
      if (error) reject(error)
      else resolve(value)
    }
    const leave = () => release(readPersistedIdentifiers())
    const timer = setTimeout(() => {
      reportClientCaughtError(
        new Error('meta_parameter_collection_timeout'),
        'meta.parameter_context'
      )
      release(readPersistedIdentifiers())
    }, META_COLLECTION_TIMEOUT_MS)
    window.addEventListener('pagehide', leave, { once: true })

    void (async () => {
      const shouldCollectClientIp =
        !hasCollectedClientIpForDocument &&
        currentMetaPageUrl() === input.pageUrl &&
        shouldCollectMetaClientIp(input.pageUrl, process.env.NODE_ENV)
      // IP lookup, SDK import and in-app click recovery are independent. Start
      // the one IP request before the import so the edge lookup gets the whole
      // collection window; the lookup itself writes no cookies. A healthy 3.5s
      // native bridge plus the IP lookup must not hit our 5s bound.
      const clientIpAddress = shouldCollectClientIp
        ? getConsentedClientIpAddress(input.consent)
        : undefined
      const builder = await loadClientParamBuilder()
      // An older event must not feed its URL to an SDK that writes cookies.
      if (startedAtEpoch !== collectionEpoch) return {}
      if (currentMetaPageUrl() !== input.pageUrl) return readPersistedIdentifiers()
      let parameters: Awaited<ReturnType<ClientParamBuilder['processAndCollectAllParams']>>
      try {
        parameters = await builder.processAndCollectAllParams(
          input.pageUrl,
          clientIpAddress ? () => {
            // The SDK has written the click cookie but will read it again
            // after the IP promise settles. Capture it before navigation.
            if (!released && startedAtEpoch === collectionEpoch && currentMetaPageUrl() === input.pageUrl) {
              input.onIdentifiersReady?.(readPersistedIdentifiers())
            }
            return clientIpAddress
          } : undefined
        )
      } finally {
        // Native click recovery can finish after consent was withdrawn. The
        // SDK writes cookies internally, so reconcile after its last write.
        if (startedAtEpoch !== collectionEpoch) reconcileRevokedCollection?.()
        else input.onStaleCompletion?.()
      }
      if (startedAtEpoch !== collectionEpoch) return {}
      if (parameters._fbi) hasCollectedClientIpForDocument = true
      completedPageUrl = input.pageUrl
      return mapMetaClientParameterContext(parameters)
    })().then(
      value => { active.pending = false; release(value) },
      error => { active.pending = false; release({}, error) }
    )
  })
  return active
}

export function revokeMetaClientParameterContext(reconcile: () => void) {
  collectionEpoch++
  reconcileRevokedCollection = reconcile
  completedPageUrl = undefined
  collection = undefined
}

export async function ensureMetaClientParameterContext(
  input: EnsureMetaClientParameterContextInput
): Promise<MetaClientParameterContext> {
  if (
    typeof window === 'undefined' ||
    input.consent.marketing !== 'granted' ||
    !marketingAllowed()
  ) {
    return {}
  }

  if (currentMetaPageUrl() !== input.pageUrl) return readPersistedIdentifiers()

  const observedClick = readObservedMetaFbclid(input.pageUrl)
  if (observedClick.invalid) return readPersistedIdentifiers()

  if (collection?.pending) {
    const active = collection
    const identifiers = await active.ready
    // A timed-out native bridge remains in flight, but cannot hold subsequent
    // events or checkout hostage. Read cookies again, not the earlier fallback.
    if (active.pending) return readPersistedIdentifiers()
    if (active.pageUrl === input.pageUrl) return identifiers
    return ensureMetaClientParameterContext(input)
  }

  const currentIdentifiers = readPersistedIdentifiers()
  const urlFbclid = observedClick.value
  if (
    completedPageUrl === input.pageUrl &&
    currentIdentifiers.fbp &&
    (!urlFbclid || urlFbclid === extractFbclidFromFbc(currentIdentifiers.fbc))
  ) return currentIdentifiers

  collection = startCollection(input)
  return collection.ready
}
