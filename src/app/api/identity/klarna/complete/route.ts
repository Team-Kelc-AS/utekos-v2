import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { privateHeaders, sameOrigin } from '@/lib/cart/request';
import {
  KLARNA_IDENTITY_SESSION_COOKIE, KLARNA_IDENTITY_STATE_COOKIE,
  createKlarnaSession, klarnaIdentityConfig, klarnaIdentityVerificationFailure, klarnaSessionMaxAge,
  readKlarnaState, verifyKlarnaIdToken,
} from '@/lib/klarna/identity';
import { forwardKlarnaProspect } from '@/lib/klarna/prospect';
import { klarnaLoginEventId } from '@/lib/klarna/login';
import { resolveTrackingAuthorization } from '@/lib/consent/resolveTrackingAuthorization';
import { FIRST_PARTY_EXTERNAL_ID_COOKIE } from '@/lib/analytics/firstPartyExternalId';
import { applyProxyMetaCookies } from '@/lib/analytics/server/applyProxyMetaCookies';
import {
  META_IDENTITY_BACKUP_MAX_AGE_SECONDS,
  remainingFbcSeconds,
} from '@/lib/analytics/server/metaIdentityBackupCookie';
import type { CookieSettings } from 'capi-param-builder-nodejs';

const inputSchema = z.strictObject({ idToken: z.string().min(100).max(12000) });

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Ugyldig forespørsel.' }, { status: 403, headers: privateHeaders });
  const config = klarnaIdentityConfig();
  if (!config) return NextResponse.json({ error: 'Klarna-innlogging er ikke tilgjengelig.' }, { status: 503, headers: privateHeaders });
  if (Number(request.headers.get('content-length')) > 16384) return NextResponse.json({ error: 'Forespørselen er for stor.' }, { status: 413, headers: privateHeaders });
  const body = await request.text();
  if (Buffer.byteLength(body) > 16384) return NextResponse.json({ error: 'Forespørselen er for stor.' }, { status: 413, headers: privateHeaders });
  let value: unknown;
  try { value = JSON.parse(body); } catch { value = null; }
  const input = inputSchema.safeParse(value);
  if (!input.success) return NextResponse.json({ error: 'Ugyldig Klarna-svar.' }, { status: 400, headers: privateHeaders });
  const state = readKlarnaState(request.cookies.get(KLARNA_IDENTITY_STATE_COOKIE)?.value, config.key);
  if (!state) return NextResponse.json({ error: 'Innloggingen er utløpt. Prøv igjen.' }, { status: 403, headers: privateHeaders });
  let identity: Awaited<ReturnType<typeof verifyKlarnaIdToken>>;
  try {
    identity = await verifyKlarnaIdToken(input.data.idToken, config.clientId, config.issuer);
  } catch (error) {
    const failure = klarnaIdentityVerificationFailure(error);
    console.warn('klarna_identity_verification_failed', failure);
    const response = NextResponse.json({
      error: 'Klarna-identiteten kunne ikke bekreftes. Prøv igjen.',
      code: failure.code,
    }, { status: 401, headers: privateHeaders });
    response.cookies.set(KLARNA_IDENTITY_STATE_COOKIE, '', {
      httpOnly: true, secure: request.nextUrl.protocol === 'https:', sameSite: 'lax',
      path: '/api/identity/klarna', maxAge: 0,
    });
    return response;
  }
  const metaFallback = (state.fbc || state.fbp || state.externalId) ? {
    ...(state.fbc && remainingFbcSeconds(state.fbc) > 0 ? { fbc: state.fbc } : {}),
    ...(state.fbp ? { fbp: state.fbp } : {}),
    ...(state.externalId ? { externalId: state.externalId } : {}),
  } : undefined;
  try {
    const eventId = klarnaLoginEventId(input.data.idToken);
    const stored = await forwardKlarnaProspect(request, identity, { action: 'authenticated_login', login: {
      eventId, eventTime: new Date().toISOString(),
      pageUrl: new URL(state.returnTo, request.nextUrl.origin).href,
      consent: resolveTrackingAuthorization(),
    } }, metaFallback);
    const receipt: unknown = stored.ok ? await stored.json() : null;
    if (!receipt || typeof receipt !== 'object' || !('stored' in receipt) || receipt.stored !== true ||
        !('login_event_id' in receipt) || receipt.login_event_id !== eventId) {
      throw new Error('Klarna profile storage was not confirmed');
    }
  } catch {
    return NextResponse.json({ error: 'Klarna-profilen kunne ikke lagres. Prøv igjen.' }, { status: 503, headers: privateHeaders });
  }
  const response = NextResponse.json({ returnTo: state.returnTo }, { headers: privateHeaders });
  const restoredMetaCookies: CookieSettings[] = [];
  if (metaFallback?.fbc && !request.cookies.get('_fbc')?.value) {
    const maxAge = remainingFbcSeconds(metaFallback.fbc);
    if (maxAge > 0) {
      restoredMetaCookies.push({ name: '_fbc', value: metaFallback.fbc, maxAge, domain: '' });
    }
  }
  if (metaFallback?.fbp && !request.cookies.get('_fbp')?.value) {
    restoredMetaCookies.push({
      name: '_fbp', value: metaFallback.fbp, maxAge: META_IDENTITY_BACKUP_MAX_AGE_SECONDS, domain: '',
    });
  }
  if (restoredMetaCookies.length > 0) {
    applyProxyMetaCookies(response, request, restoredMetaCookies);
  }
  if (metaFallback?.externalId && !request.cookies.get(FIRST_PARTY_EXTERNAL_ID_COOKIE)?.value) {
    response.cookies.set(FIRST_PARTY_EXTERNAL_ID_COOKIE, metaFallback.externalId, {
      httpOnly: false, secure: request.nextUrl.protocol === 'https:', sameSite: 'lax',
      path: '/', maxAge: 60 * 60 * 24 * 365,
    });
  }
  response.cookies.set(KLARNA_IDENTITY_SESSION_COOKIE, createKlarnaSession(identity, config.key), {
    httpOnly: true, secure: request.nextUrl.protocol === 'https:', sameSite: 'lax',
    path: '/', maxAge: klarnaSessionMaxAge,
  });
  response.cookies.set(KLARNA_IDENTITY_STATE_COOKIE, '', {
    httpOnly: true, secure: request.nextUrl.protocol === 'https:', sameSite: 'lax',
    path: '/api/identity/klarna', maxAge: 0,
  });
  return response;
}
