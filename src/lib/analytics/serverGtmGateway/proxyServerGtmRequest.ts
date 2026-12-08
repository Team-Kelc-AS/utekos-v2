import { metric } from '@vercel/functions'
import {
  buildServerGtmRequestHeaders,
  resolveServerGtmClientIp,
  type ServerGtmClientIpFamily
} from './buildServerGtmRequestHeaders'
import { buildServerGtmResponseHeaders } from './buildServerGtmResponseHeaders'
import { buildServerGtmUpstreamUrl } from './buildServerGtmUpstreamUrl'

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
  }
) {
  try {
    recordMetric('sgtm.proxy.request.count', 1, {
      client_ip: attributes.client_ip,
      route: attributes.route,
      status: String(attributes.status)
    })
  } catch {
    // Observability must never break the visitor's tracking request.
  }
}

export async function proxyServerGtmRequest(
  request: Request,
  context: ServerGtmRouteContext,
  fetchImpl: typeof fetch = fetch,
  recordMetric: RecordMetric = metric
) {
  const clientIp = resolveServerGtmClientIp(request)
  let route = 'invalid'
  try {
    const { path } = await context.params
    const upstreamUrl = buildServerGtmUpstreamUrl(
      path,
      new URL(request.url).search
    )

    if (!upstreamUrl) {
      recordServerGtmRequest(recordMetric, {
        client_ip: clientIp.family,
        route,
        status: 400
      })
      return new Response(null, {
        status: 400,
        headers: gatewayFailureHeaders
      })
    }
    route = serverGtmRoute(upstreamUrl.pathname)

    const requestInit: RequestInit = {
      method: request.method,
      headers: buildServerGtmRequestHeaders(request, clientIp.address),
      cache: 'no-store',
      redirect: 'manual',
      // Migration adaptation: bound the gateway and abort on a closed visitor request.
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(10_000)])
    }

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      requestInit.body = await request.arrayBuffer()
    }

    const upstreamResponse = await fetchImpl(
      upstreamUrl,
      requestInit
    )

    const response = new Response(
      request.method === 'HEAD' ? null : upstreamResponse.body,
      {
        status: upstreamResponse.status,
        statusText: upstreamResponse.statusText,
        headers: buildServerGtmResponseHeaders(
          upstreamResponse.headers,
          {
            method: request.method,
            pathname: upstreamUrl.pathname,
            status: upstreamResponse.status
          }
        )
      }
    )
    recordServerGtmRequest(recordMetric, {
      client_ip: clientIp.family,
      route,
      status: upstreamResponse.status
    })
    return response
  } catch {
    recordServerGtmRequest(recordMetric, {
      client_ip: clientIp.family,
      route,
      status: 502
    })
    return new Response(null, {
      status: 502,
      headers: gatewayFailureHeaders
    })
  }
}
