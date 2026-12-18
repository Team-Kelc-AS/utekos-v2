import 'server-only';
import type { PreferenceWrite } from './preferences';

import { NextRequest } from 'next/server';
import type { Cart } from '@/lib/cart/types';
import { forwardTrackingRequest, identityCookieHeader } from '@/lib/tracking/backend';
import { klarnaIdentityConfig, type KlarnaIdentitySession, type KlarnaMetaStateContext } from './identity';
import { ipAddress } from '@vercel/functions/headers';
import type { ConsentSnapshot } from '@/lib/analytics/canonicalEventEnvelope';

type CartSnapshot = { publicId: string; lines: {
  variantId: string; handle: string; variantTitle: string; quantity: number;
  selectedOptions: { name: string; value: string }[];
}[] } | null;

export function prospectCartSnapshot(cart: Cart): CartSnapshot {
  if (!cart.id || !cart.lines.length) return null;
  return {
    publicId: cart.id,
    lines: cart.lines.map(line => ({
      variantId: line.variantId, handle: line.handle,
      variantTitle: line.variantTitle, quantity: line.quantity,
      selectedOptions: line.selectedOptions,
    })),
  };
}

function mergedIdentityCookieHeader(
  request: NextRequest,
  metaFallback?: KlarnaMetaStateContext,
): string {
  const base = identityCookieHeader(request);
  if (!metaFallback) return base;
  const extras: string[] = [];
  if (metaFallback.fbc && !request.cookies.get('_fbc')?.value) {
    extras.push(`_fbc=${encodeURIComponent(metaFallback.fbc)}`);
  }
  if (metaFallback.fbp && !request.cookies.get('_fbp')?.value) {
    extras.push(`_fbp=${encodeURIComponent(metaFallback.fbp)}`);
  }
  if (metaFallback.externalId && !request.cookies.get('utekos_external_id')?.value) {
    extras.push(`utekos_external_id=${encodeURIComponent(metaFallback.externalId)}`);
  }
  return [base, ...extras].filter(Boolean).join('; ');
}

export async function forwardKlarnaProspect(
  request: NextRequest,
  session: Omit<KlarnaIdentitySession, 'expiresAt'>,
  input: { action: 'login' } | { action: 'authenticated_login'; login: { eventId: string; eventTime: string; pageUrl: string; consent: ConsentSnapshot } } | { action: 'state' } | { action: 'matching' } | { action: 'cart'; cart: CartSnapshot } | {
    action: 'save';
    cart: CartSnapshot;
  } & PreferenceWrite,
  metaFallback?: KlarnaMetaStateContext,
) {
  const config = klarnaIdentityConfig();
  if (!config) throw new Error('Klarna identity unavailable');
  const url = `${request.nextUrl.origin}/api/identity/klarna/prospect`;
  const clientIp = ipAddress(request);
  const userAgent = request.headers.get('user-agent');
  const referrer = request.headers.get('referer');
  const trustedRequest = new NextRequest(url, {
    method: 'POST',
    headers: {
      origin: request.nextUrl.origin,
      'content-type': 'application/json',
      cookie: mergedIdentityCookieHeader(request, metaFallback),
      ...(clientIp ? { 'x-forwarded-for': clientIp } : {}),
      ...(userAgent ? { 'user-agent': userAgent } : {}),
      ...(referrer ? { referer: referrer } : {}),
    },
    body: JSON.stringify({
      ...input,
      identity: { issuer: config.issuer, subject: session.subject, email: session.email, name: session.name,
        ...(session.givenName ? { givenName: session.givenName } : {}),
        ...(session.familyName ? { familyName: session.familyName } : {}),
        ...(session.phone ? { phone: session.phone } : {}),
        ...(session.dateOfBirth ? { dateOfBirth: session.dateOfBirth } : {}),
        ...(session.billingAddress ? { billingAddress: session.billingAddress } : {}),
        ...(session.shippingAddress ? { shippingAddress: session.shippingAddress } : {}),
        ...(session.country ? { country: session.country } : {}),
        ...(session.locale ? { locale: session.locale } : {}) },
    }),
  });
  return forwardTrackingRequest(trustedRequest);
}
