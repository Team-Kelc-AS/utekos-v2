import 'server-only';
import { createHash } from 'node:crypto';
import { isWebCrawler } from './webCrawler';
import { isIP } from 'node:net';
import { getVercelOidcToken } from '@vercel/oidc';
import { geolocation, ipAddress } from '@vercel/functions/headers';
import type { NextRequest } from 'next/server';
import { FACEBOOK_SESSION_COOKIE, readSession } from '@/lib/facebook-login/session';
import { KLARNA_IDENTITY_SESSION_COOKIE, klarnaIdentityConfig, readKlarnaSession } from '@/lib/klarna/identity';
import { BRIDGE_URL, QA_BRIDGE_URL, isBridgeOperation, isCallbackOperation } from './bridge-contract';
import { productionTrackingEnabled, previewTrackingEnabled, isTrackingOrigin } from './environment';
import { isMetaCrawler, isBrowserTelemetryOperation } from './metaCrawler';
import { CANONICAL_EVENT_BRIDGE_TIMEOUT_MS } from './timeouts';
import { scheduleVercelCommerceEvent } from './vercelCommerceEvents';
import { requestIsInternalTraffic } from './internalTraffic';

const REQUEST_HEADERS = [
  'origin', 'referer', 'content-type', 'authorization', 'sec-fetch-site',
  'x-shopify-hmac-sha256', 'x-shopify-topic', 'x-shopify-shop-domain',
  'x-shopify-webhook-id', 'x-shopify-event-id', 'x-shopify-api-version',
  'x-shopify-triggered-at', 'x-utekos-synthetic-signature', 'x-utekos-synthetic-timestamp',
] as const;
const RESPONSE_HEADERS = [
  'content-type', 'retry-after', 'vary', 'access-control-allow-origin',
  'access-control-allow-methods', 'access-control-allow-headers', 'access-control-allow-credentials',
  'access-control-max-age', 'x-utekos-storefront-request-id',
  'access-control-expose-headers', 'cross-origin-resource-policy', 'x-shopify-checkout-observation-result',
  'x-shopify-checkout-canonical-result', 'x-utekos-traffic-classification', 'x-utekos-rejection',
  'x-utekos-storefront-deploy-sha', 'x-utekos-backend-deploy-sha',
] as const;
// Exclude v2 auth tokens and secret Shopify cart keys from analytics requests.
const IDENTITY_COOKIE = /^(?:_ga(?:_[A-Z0-9]+)?|_fbc|_fbp|_fbi|_uet(?:msclkid|sid|vid)|_scid|_sctr|_epik|_pin_unauth|_ttp|user_id|backup_msclkid|CookieConsent|utekos_external_id|utekos_consent|utekos_internal|utekos_[a-z_]*(?:journey|experiment|campaign)[a-z_]*)$/;

export function identityCookieHeader(request: NextRequest) {
  return request.cookies.getAll().filter(cookie => IDENTITY_COOKIE.test(cookie.name))
    .map(cookie => `${cookie.name}=${encodeURIComponent(cookie.value)}`).join('; ');
}
export function verifiedFacebookLoginId(request: NextRequest) {
  return readSession(request.cookies.get(FACEBOOK_SESSION_COOKIE)?.value, 'session')?.userId;
}
export async function readBoundedBody(request: Request, limit: number) {
  if (Number(request.headers.get('content-length')) > limit) throw new RangeError('body_limit');
  if (!request.body) return new Uint8Array();
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > limit) { await reader.cancel(); throw new RangeError('body_limit'); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  return bytes;
}
function failure(status: number, code: string, requestId: string) {
  return Response.json({ error: code }, { status, headers: {
    'Cache-Control': 'private, no-store', 'x-utekos-storefront-request-id': requestId,
  } });
}
const QA_EVENTS = new Set([
  '/api/events/page-view', '/api/events/page-view/capture',
  '/api/events/view-item', '/api/events/view-item-list', '/api/events/view-category',
  '/api/events/select-item', '/api/events/add-to-cart', '/api/events/remove-from-cart',
  '/api/events/view-cart', '/api/events/begin-checkout', '/api/events/scroll-depth',
  '/api/events/variant-select', '/api/events/add-to-wishlist',
  '/api/events/view-promotion', '/api/events/select-promotion',
  '/api/events/hero-interact', '/api/events/interact-with-accordion',
  '/api/events/open-quick-view', '/api/events/video-progress',
  '/api/events/size-guide-view', '/api/events/filter-apply', '/api/events/sort-apply',
  '/api/events/web-vital', '/api/events/form-start', '/api/events/form-error',
  '/api/events/search', '/api/events/view-search-results',
  '/api/meta/client-ip', '/api/meta/parameter-context'
]);

export async function forwardTrackingRequest(request: NextRequest) {
  const requestId = crypto.randomUUID();
  const { pathname: operation, search, origin } = new URL(request.url);
  if (!isBridgeOperation(operation)) return failure(404, 'unknown_operation', requestId);
  const callback = isCallbackOperation(operation);
  const qa = previewTrackingEnabled();
  if (qa && !QA_EVENTS.has(operation)) return failure(403, 'qa_operation_not_allowed', requestId);
  // Payment/webhook continuity is independent of the browser marketing switch.
  const identityProfileOperation = operation === '/api/identity/klarna/prospect';
  const enabled = callback || identityProfileOperation
    ? process.env.VERCEL_ENV === 'production' : productionTrackingEnabled();
  if (!enabled || !isTrackingOrigin(origin)) return failure(403, 'tracking_environment_disabled', requestId);
  // Discard crawler telemetry before reading bodies, identity or obtaining OIDC.
  // This is not an authorization bypass: callbacks and commerce APIs remain unchanged.
  if (request.method === 'POST' && isBrowserTelemetryOperation(operation) && isWebCrawler(request.headers.get('user-agent'))) {
    return new Response(null, { status: 204, headers: {
      'Cache-Control': 'private, no-store',
      'x-utekos-storefront-request-id': requestId,
      'x-utekos-traffic-classification': 'automated_bot',
      'x-utekos-rejection': isMetaCrawler(request.headers.get('user-agent')) ? 'meta_crawler' : 'google_crawler',
    } });
  }
  // Utekos-internal browsers (cookie or INTERNAL_TRAFFIC_IPS) never feed the
  // tracking backend, so no provider receives their browser events.
  if (request.method === 'POST' && (operation.startsWith('/api/events/') || operation.startsWith('/api/meta/')) &&
    requestIsInternalTraffic(request, ipAddress(request))) {
    return new Response(null, { status: 204, headers: {
      'Cache-Control': 'private, no-store',
      'x-utekos-storefront-request-id': requestId,
      'x-utekos-traffic-classification': 'internal_traffic',
    } });
  }
  if (!callback && request.headers.get('origin') !== origin) return failure(403, 'origin_mismatch', requestId);
  if (request.method !== 'POST' && !(request.method === 'OPTIONS' && ['/api/shopify/checkout-observations', '/api/shopify/checkout-recovery-evidence'].includes(operation))) {
    return failure(405, 'method_not_allowed', requestId);
  }
  try {
    const raw = await readBoundedBody(request, callback ? 2 * 1024 * 1024 : 64 * 1024);
    if (operation === '/api/events/generate-lead' || operation === '/api/events/form-submit') {
      let payload;
      try { payload = JSON.parse(Buffer.from(raw).toString('utf8')); } catch { /* Backend validates malformed payloads. */ }
      // Dealer acceptance is authoritative only through the receipt-bound server action.
      if (payload?.custom_data?.form_id === 'dealer_inquiry') return failure(403, 'server_receipt_required', requestId);
    }
    const headers: Record<string, string> = {};
    for (const key of REQUEST_HEADERS) {
      const value = request.headers.get(key);
      if (value !== null) headers[key] = value;
    }
    const isChoice = operation === '/api/observability/openai-choice';
    let cookies = isChoice ? '' : identityCookieHeader(request);
    if (isChoice || ['/api/events/page-view', '/api/events/view-item', '/api/events/add-to-cart', '/api/events/begin-checkout'].includes(operation)) {
      const receipt = request.cookies.get('__Host-utekos_oa')?.value;
      if (receipt && /^[0-9a-f-]{36}$/.test(receipt)) {
        cookies = [cookies, '__Host-utekos_oa=' + receipt].filter(Boolean).join('; ');
      }
    }
    if (cookies) headers.cookie = cookies;
    const geo = geolocation(request);
    const ip = ipAddress(request);
    const facebookLoginId = verifiedFacebookLoginId(request);
    let klarnaIdentityKey: string | undefined;
    if (operation.startsWith('/api/events/')) {
      try {
        const session = readKlarnaSession(request.cookies.get(KLARNA_IDENTITY_SESSION_COOKIE)?.value);
        const config = session ? klarnaIdentityConfig() : null;
        if (session && config) klarnaIdentityKey = createHash('sha256')
          .update(`${config.issuer}\0${session.subject}`).digest('hex');
      } catch { console.error('klarna_event_identity_unavailable'); }
    }
    const deploySha = process.env.VERCEL_GIT_COMMIT_SHA;
    const context = {
      publicOrigin: origin, environment: qa ? 'preview' : 'production', requestId,
      ...(deploySha && /^[a-f0-9]{40}$/.test(deploySha) ? { deploySha } : {}),
      ...(ip && isIP(ip) ? { clientIpAddress: ip } : {}),
      ...(request.headers.get('user-agent') ? { userAgent: request.headers.get('user-agent')!.slice(0, 2048) } : {}),
      ...(geo.city ? { city: geo.city } : {}),
      ...(geo.country ? { countryCode: geo.country } : {}),
      ...(geo.postalCode ? { postalCode: geo.postalCode } : {}),
      ...(geo.countryRegion ? { regionCode: geo.countryRegion } : {}),
      ...(facebookLoginId ? { facebookLoginId } : {}),
      ...(klarnaIdentityKey ? { klarnaIdentityKey } : {}),
    };
    const bridgeUrl = qa ? QA_BRIDGE_URL : BRIDGE_URL;
    const token = await getVercelOidcToken({ audience: bridgeUrl });
    // Vercel Deployment Protection is enforced independently of the
    // backend's strict OIDC audience. Use a branch-scoped QA automation secret,
    // never production's token, and never forward it from the browser.
    const qaBypass = qa ? process.env.TRACKING_QA_PROTECTION_BYPASS : undefined;
    if (qa && (!qaBypass || !/^[A-Za-z0-9]{32}$/.test(qaBypass)))
      return failure(503, 'qa_protection_bypass_unconfigured', requestId);
    const upstream = await fetch(bridgeUrl, {
      method: 'POST', redirect: 'manual', cache: 'no-store',
      headers: {
        authorization: `Bearer ${token}`,
        'content-type': 'application/json',
        ...(qaBypass ? { 'x-vercel-protection-bypass': qaBypass } : {})
      },
      body: JSON.stringify({ version: 1, operation, method: request.method,
        ...(search ? { search } : {}), bodyBase64: Buffer.from(raw).toString('base64'), context, headers }),
      signal: AbortSignal.timeout(operation.startsWith('/api/events/') ? CANONICAL_EVENT_BRIDGE_TIMEOUT_MS : 8000),
    });
    const responseHeaders = new Headers({ 'cache-control': 'private, no-store' });
    for (const name of RESPONSE_HEADERS) {
      const value = upstream.headers.get(name);
      if (value !== null) responseHeaders.set(name, value);
    }
    for (const value of upstream.headers.getSetCookie()) responseHeaders.append('set-cookie', value);
    responseHeaders.set('x-utekos-storefront-request-id', requestId);
    if (!qa) scheduleVercelCommerceEvent(operation, upstream.status, raw, request, ip && isIP(ip) ? ip : undefined);
    return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
  } catch (error) {
    // Never include payload, full URL, credentials, or personal data in logs.
    console.error('storefront_tracking_bridge_failed', { requestId, operation,
      category: error instanceof RangeError ? 'body_limit' : 'transport' });
    return failure(error instanceof RangeError ? 413 : 502, error instanceof RangeError ? 'body_limit' : 'backend_unavailable', requestId);
  }
}
