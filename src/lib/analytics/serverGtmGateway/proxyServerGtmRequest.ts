import type { metric } from '@vercel/functions'
import { productionMetric } from '@/lib/observability/productionMetric'
import { inboundEvent, issueReceipt, receiptHeader, type TraceLink } from './deliveryReceipt'
import {
  buildServerGtmRequestHeaders,
  resolveServerGtmClientIp,
  type ServerGtmClientIpFamily
} from './buildServerGtmRequestHeaders'
import { buildServerGtmResponseHeaders } from './buildServerGtmResponseHeaders'
import { buildServerGtmUpstreamUrl } from './buildServerGtmUpstreamUrl'
import { isAutomatedVisit, isMeasurementRequest } from './automatedMeasurement'
import {
  buildSgtmEdgeObservation,
  scheduleSgtmEdgeObservation,
  type ScheduleSgtmEdgeObservation
} from './recordSgtmEdgeObservation'

type ServerGtmRouteContext = {
  params: Promise<{ path?: string[] }>
}

const gatewayFailureHeaders = {
  'Cache-Control': 'no-store, max-age=0',
  'CDN-Cache-Control': 'no-store',
  'Vercel-CDN-Cache-Control': 'no-store'
} satisfies HeadersInit

type RecordMetric = typeof metric

// Low-cardinality route label: never the raw path, which carries IDs.
function serverGtmRoute(pathname: string | undefined) {
  if (!pathname) return 'invalid'
  if (pathname.startsWith('/fps/')) return 'fps'
  if (pathname.endsWith('/collect')) return 'collect'
  return 'other'
}

// One data point per proxied request. Carries the IP family, never the IP.
function recordServerGtmRequest(
  recordMetric: RecordMetric,
  attributes: {
    client_ip: ServerGtmClientIpFamily
    route: string
    status: number
    traffic: 'bot' | 'visitor'
  }
) {
  try {
    recordMetric('sgtm.proxy.request.count', 1, {
      client_ip: attributes.client_ip,
      route: attributes.route,
      status: String(attributes.status),
      traffic: attributes.traffic
    })
  } catch {
    // Observability must never break the visitor's tracking request.
  }
}

// Emit low-cardinality metric + sanitized geo/error observation without ever failing the proxy.
function recordGatewayObservability(
  recordMetric: RecordMetric,
  scheduleObservation: ScheduleSgtmEdgeObservation,
  params: {
    request: Request
    clientIp: ServerGtmClientIpFamily
    automated: boolean
    route: string
    status: number
    startedAt: number
    upstreamPathname?: string
    upstreamHeaders?: Headers
    traceLink?: TraceLink
    transportFailed?: boolean
  }
) {
  recordServerGtmRequest(recordMetric, {
    client_ip: params.clientIp,
    route: params.route,
    status: params.status,
    traffic: params.automated ? 'bot' : 'visitor'
  })
  try {
    scheduleObservation(
      buildSgtmEdgeObservation({
        request: params.request,
        upstreamPathname: params.upstreamPathname,
        statusCode: params.status,
        clientIpFamily: params.clientIp,
        upstreamHeaders: params.upstreamHeaders,
        transportFailed: params.transportFailed,
        durationMs: performance.now() - params.startedAt
      }),
      params.traceLink
    )
  } catch {
    // Observation sinks must never break the visitor's tracking request.
  }
}

export async function proxyServerGtmRequest(
  request: Request,
  context: ServerGtmRouteContext,
  fetchImpl: typeof fetch = fetch,
  recordMetric: RecordMetric = productionMetric,
  scheduleObservation: ScheduleSgtmEdgeObservation = scheduleSgtmEdgeObservation
) {
  const startedAt = performance.now()
  const clientIp = resolveServerGtmClientIp(request)
  const automated = isAutomatedVisit(request.headers.get('user-agent'), clientIp.address)
  let route = 'invalid'
  let upstreamPathname: string | undefined
  try {
    const { path } = await context.params
    const upstreamUrl = buildServerGtmUpstreamUrl(
      path,
      new URL(request.url).search
    )

    if (!upstreamUrl) {
      recordGatewayObservability(recordMetric, scheduleObservation, {
        request,
        clientIp: clientIp.family,
        automated,
        route,
        status: 400,
        startedAt
      })
      return new Response(null, {
        status: 400,
        headers: gatewayFailureHeaders
      })
    }
    upstreamPathname = upstreamUrl.pathname
    route = serverGtmRoute(upstreamPathname)

    // Robots still get every script, so a tag check finds the tags. Their hits
    // stop here and are never counted as visitors.
    if (automated && isMeasurementRequest(request.method, upstreamPathname)) {
      recordGatewayObservability(recordMetric, scheduleObservation, {
        request,
        clientIp: clientIp.family,
        automated,
        route,
        status: 204,
        startedAt,
        upstreamPathname
      })
      return new Response(null, { status: 204, headers: gatewayFailureHeaders })
    }

    const headers = buildServerGtmRequestHeaders(request, clientIp.address)
    const requestInit: RequestInit = {
      method: request.method,
      headers,
      cache: 'no-store',
      redirect: 'manual',
      // Migration adaptation: bound the gateway and abort on a closed visitor request.
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(10_000)])
    }

    const body = request.method === 'POST' ? await request.arrayBuffer() : undefined
    if (body) requestInit.body = body
    let traceLink: TraceLink | undefined
    if (request.method === 'POST' || request.method === 'GET') {
      try {
        const receipt = issueReceipt()
        if (receipt) {
          traceLink = { bridgeId: receipt.bridgeId, event: inboundEvent(upstreamUrl, body) }
          headers.set(receiptHeader, receipt.token)
        }
      } catch {
        // Tracking remains available if receipt instrumentation fails.
        console.error('sgtm.receipt.prepare_failed')
      }
    }

    const upstreamResponse = await fetchImpl(
      upstreamUrl,
      requestInit
    )

    const cachePathname =
      Array.isArray(path) && path.length === 3 && path[0] === 'fps'
        ? `/${path.map(segment => encodeURIComponent(segment)).join('/')}`
        : upstreamPathname
    const response = new Response(
      request.method === 'HEAD' ? null : upstreamResponse.body,
      {
        status: upstreamResponse.status,
        statusText: upstreamResponse.statusText,
        headers: buildServerGtmResponseHeaders(
          upstreamResponse.headers,
          {
            method: request.method,
            pathname: cachePathname,
            status: upstreamResponse.status
          }
        )
      }
    )
    recordGatewayObservability(recordMetric, scheduleObservation, {
      request,
      clientIp: clientIp.family,
      automated,
      route,
      status: upstreamResponse.status,
      startedAt,
      upstreamPathname,
      upstreamHeaders: upstreamResponse.headers,
      traceLink
    })
    return response
  } catch {
    recordGatewayObservability(recordMetric, scheduleObservation, {
      request,
      clientIp: clientIp.family,
      automated,
      route,
      status: 502,
      startedAt,
      upstreamPathname,
      transportFailed: true
    })
    return new Response(null, {
      status: 502,
      headers: gatewayFailureHeaders
    })
  }
}
