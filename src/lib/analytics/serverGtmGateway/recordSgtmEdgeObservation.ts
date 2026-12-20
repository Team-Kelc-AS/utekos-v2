import { waitUntil } from '@vercel/functions'
import { recordTraceLink, type TraceLink } from './deliveryReceipt'
import { geolocation } from '@vercel/functions/headers'
import type { ServerGtmClientIpFamily } from './buildServerGtmRequestHeaders'

export type SgtmRouteCategory =
  | 'fps'
  | 'collect'
  | 'data'
  | 'gtag'
  | 'gtm'
  | 'cookie_keeper'
  | 'service_worker'
  | 'other'
  | 'invalid'

export type SgtmErrorCategory =
  | 'none'
  | 'invalid_path'
  | 'upstream_4xx'
  | 'upstream_5xx'
  | 'upstream_transport_error'

export type SgtmEdgeObservation = {
  observed_at: string
  host: string
  method: 'GET' | 'HEAD' | 'POST' | 'OPTIONS'
  route_category: SgtmRouteCategory
  request_pathname: string
  status_code: number
  error_category: SgtmErrorCategory
  client_ip_family: ServerGtmClientIpFamily
  geo_city?: string
  geo_region?: string
  geo_country?: string
  geo_postal_code?: string
  vercel_edge_region?: string
  stape_trace_id?: string
  stape_cache_status?: string
  duration_ms: number
  deployment_sha?: string
}

export type ScheduleSgtmEdgeObservation = (
  observation: SgtmEdgeObservation,
  link?: TraceLink
) => void

const ALLOWED_METHODS = new Set(['GET', 'HEAD', 'POST', 'OPTIONS'])
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const COUNTRY_RE = /^[A-Za-z]{2}$/
const SHA_RE = /^[0-9a-f]{40}$/

/** Classify the proxied `/__sgtm` path without retaining raw query strings. */
export function classifySgtmRouteCategory(
  pathname: string | undefined
): SgtmRouteCategory {
  if (!pathname) return 'invalid'
  if (pathname.startsWith('/fps/')) return 'fps'
  if (pathname.endsWith('/collect')) return 'collect'
  if (pathname === '/data' || pathname.startsWith('/data/')) return 'data'
  if (pathname === '/gtag/js' || pathname.startsWith('/gtag/')) return 'gtag'
  if (pathname === '/gtm.js') return 'gtm'
  if (
    /^\/(?:ap|kp)[a-z0-9]+\.js$/i.test(pathname)
  ) {
    return 'cookie_keeper'
  }
  if (pathname.startsWith('/_/service_worker/')) return 'service_worker'
  return 'other'
}

export function classifySgtmErrorCategory(
  routeCategory: SgtmRouteCategory,
  statusCode: number,
  transportFailed = false
): SgtmErrorCategory {
  if (routeCategory === 'invalid') return 'invalid_path'
  if (transportFailed) return 'upstream_transport_error'
  if (statusCode >= 500) return 'upstream_5xx'
  if (statusCode >= 400) return 'upstream_4xx'
  return 'none'
}

function normalizedBounded(
  value: string | undefined | null,
  maxLength: number
): string | undefined {
  if (!value) return undefined
  const trimmed = value.trim()
  if (!trimmed) return undefined
  return trimmed.slice(0, maxLength)
}

function sanitizePathname(
  requestUrl: string,
  upstreamPathname?: string
): string {
  if (upstreamPathname && upstreamPathname.startsWith('/')) {
    return upstreamPathname.split(/[?#]/, 1)[0].slice(0, 512) || '/'
  }
  try {
    const rawPath = new URL(requestUrl).pathname.replace(/^\/__sgtm(?=\/|$)/, '')
    const normalized = rawPath.startsWith('/') ? rawPath : `/${rawPath}`
    return normalized.split(/[?#]/, 1)[0].slice(0, 512) || '/'
  } catch {
    return '/'
  }
}

function normalizedMethod(method: string): SgtmEdgeObservation['method'] {
  const upper = method.toUpperCase()
  return ALLOWED_METHODS.has(upper)
    ? (upper as SgtmEdgeObservation['method'])
    : 'GET'
}

/** Build a PII-free observation with Vercel native geolocation and Stape trace headers. */
export function buildSgtmEdgeObservation(input: {
  request: Request
  upstreamPathname?: string
  statusCode: number
  clientIpFamily: ServerGtmClientIpFamily
  upstreamHeaders?: Headers
  transportFailed?: boolean
  durationMs: number
}): SgtmEdgeObservation {
  const routeCategory = classifySgtmRouteCategory(input.upstreamPathname)
  const requestUrl = input.request.url
  let host = 'utekos.no'
  try {
    host = (new URL(requestUrl).hostname || 'utekos.no').toLowerCase().slice(0, 253)
  } catch {
    host = 'utekos.no'
  }

  let geo: ReturnType<typeof geolocation> = {}
  try {
    geo = geolocation(input.request)
  } catch {
    geo = {}
  }

  const traceIdRaw = input.upstreamHeaders?.get('trace-id')?.trim()
  const cacheStatusRaw =
    input.upstreamHeaders?.get('cache-status') ??
    input.upstreamHeaders?.get('x-cache')
  const deploySha = process.env.VERCEL_GIT_COMMIT_SHA?.trim()
  const edgeRegion = geo.region ?? process.env.VERCEL_REGION

  return {
    observed_at: new Date().toISOString(),
    host,
    method: normalizedMethod(input.request.method),
    route_category: routeCategory,
    request_pathname: sanitizePathname(requestUrl, input.upstreamPathname),
    status_code: Math.min(599, Math.max(100, Math.trunc(input.statusCode))),
    error_category: classifySgtmErrorCategory(
      routeCategory,
      input.statusCode,
      input.transportFailed
    ),
    client_ip_family: input.clientIpFamily,
    ...(normalizedBounded(geo.city, 128)
      ? { geo_city: normalizedBounded(geo.city, 128) }
      : {}),
    ...(normalizedBounded(geo.countryRegion, 32)
      ? { geo_region: normalizedBounded(geo.countryRegion, 32) }
      : {}),
    ...(geo.country && COUNTRY_RE.test(geo.country)
      ? { geo_country: geo.country.toUpperCase() }
      : {}),
    ...(normalizedBounded(geo.postalCode, 16)
      ? { geo_postal_code: normalizedBounded(geo.postalCode, 16) }
      : {}),
    ...(normalizedBounded(edgeRegion, 32)
      ? { vercel_edge_region: normalizedBounded(edgeRegion, 32) }
      : {}),
    ...(traceIdRaw && UUID_RE.test(traceIdRaw)
      ? { stape_trace_id: traceIdRaw.toLowerCase() }
      : {}),
    ...(normalizedBounded(cacheStatusRaw, 128)
      ? { stape_cache_status: normalizedBounded(cacheStatusRaw, 128) }
      : {}),
    duration_ms: Math.max(0, Math.min(600_000, Math.round(input.durationMs))),
    ...(deploySha && SHA_RE.test(deploySha)
      ? { deployment_sha: deploySha }
      : {})
  }
}

export async function sendSgtmEdgeObservation(
  observation: SgtmEdgeObservation,
  fetchImpl: typeof fetch = fetch
): Promise<boolean> {
  const supabaseUrl =
    process.env.SGTM_EDGE_OBSERVATION_SUPABASE_URL?.trim() ||
    process.env.META_WEBHOOK_SUPABASE_URL?.trim() ||
    process.env.WHATSAPP_SUPABASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    process.env.SUPABASE_URL?.trim()
  const apiKey =
    process.env.SGTM_EDGE_OBSERVATION_SUPABASE_KEY?.trim() ||
    process.env.SGTM_EDGE_OBSERVATION_SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.META_WEBHOOK_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.WHATSAPP_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  const ingestToken =
    process.env.SGTM_EDGE_OBSERVATION_INGEST_TOKEN?.trim() ||
    process.env.META_WEBHOOK_INGEST_TOKEN?.trim()

  if (!supabaseUrl || !apiKey) return false

  let endpoint: URL
  try {
    endpoint = new URL('/rest/v1/rpc/ingest_sgtm_edge_observations', supabaseUrl)
  } catch {
    return false
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    apikey: apiKey
  }
  if (!apiKey.startsWith('sb_publishable_')) {
    headers.Authorization = `Bearer ${apiKey}`
  }
  if (ingestToken) {
    headers['x-utekos-edge-observation-token'] = ingestToken
  }

  try {
    const response = await fetchImpl(endpoint, {
      method: 'POST',
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(3000),
      headers,
      body: JSON.stringify({ p_observations: [observation] })
    })
    return response.ok
  } catch {
    // Edge log ingestion must never impact tracking responses or throw unhandled rejections.
    return false
  }
}

export function scheduleSgtmEdgeObservation(
  observation: SgtmEdgeObservation,
  link?: TraceLink
): void {
  try {
    waitUntil(sendSgtmEdgeObservation(observation))
    if (link) waitUntil(recordTraceLink(link, observation.stape_trace_id, observation.status_code))
  } catch {
    // Ignore when executed outside a Vercel request context (e.g. unit tests).
  }
}
