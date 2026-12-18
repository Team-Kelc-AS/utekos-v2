import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { privateHeaders, sameOrigin } from '@/lib/cart/request';
import {
  KLARNA_IDENTITY_STATE_COOKIE,
  createKlarnaState, klarnaIdentityConfig, klarnaStateMaxAge, safeReturnTo,
} from '@/lib/klarna/identity';
import { FIRST_PARTY_EXTERNAL_ID_COOKIE } from '@/lib/analytics/firstPartyExternalId';
import { selectMetaFbcCookie } from '@/lib/analytics/selectMetaFbcCookie';
import {
  META_IDENTITY_BACKUP_COOKIE,
  decodeMetaIdentityBackup,
} from '@/lib/analytics/server/metaIdentityBackupCookie';

function readRawCookieValues(header: string | null, name: '_fbc' | '_fbp'): string[] {
  const values: string[] = [];
  for (const part of header?.split(';') ?? []) {
    const separator = part.indexOf('=');
    if (separator < 1 || part.slice(0, separator).trim() !== name) continue;
    try {
      values.push(decodeURIComponent(part.slice(separator + 1).trim()));
    } catch {
      // Ignore malformed duplicate values.
    }
  }
  return values;
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Ugyldig forespørsel.' }, { status: 403, headers: privateHeaders });
  const config = klarnaIdentityConfig();
  if (!config) return NextResponse.json({ error: 'Klarna-innlogging er ikke tilgjengelig.' }, { status: 503, headers: privateHeaders });
  if (request.nextUrl.origin !== config.redirectOrigin) {
    return NextResponse.json({ error: 'Denne nettadressen er ikke registrert for Klarna-innlogging.' }, { status: 409, headers: privateHeaders });
  }
  if (Number(request.headers.get('content-length')) > 4096) return NextResponse.json({ error: 'Forespørselen er for stor.' }, { status: 413, headers: privateHeaders });
  const body = await request.text();
  if (Buffer.byteLength(body) > 4096) return NextResponse.json({ error: 'Forespørselen er for stor.' }, { status: 413, headers: privateHeaders });
  let input: unknown;
  try { input = JSON.parse(body); } catch { input = null; }
  const returnTo = safeReturnTo(input && typeof input === 'object' && 'returnTo' in input ? input.returnTo : null);
  const cookieHeader = request.headers.get('cookie');
  const backup = decodeMetaIdentityBackup(request.cookies.get(META_IDENTITY_BACKUP_COOKIE)?.value);
  const fbc = selectMetaFbcCookie(readRawCookieValues(cookieHeader, '_fbc')) ?? backup.fbc;
  const fbpValues = readRawCookieValues(cookieHeader, '_fbp');
  const fbp = (fbpValues.length === 1 ? fbpValues[0] : request.cookies.get('_fbp')?.value) ?? backup.fbp;
  const externalId = request.cookies.get(FIRST_PARTY_EXTERNAL_ID_COOKIE)?.value;
  const response = NextResponse.json({
    clientId: config.clientId,
    scope: config.scope,
    redirectUri: `${config.redirectOrigin}/klarna/identity/callback`,
  }, { headers: privateHeaders });
  response.cookies.set(
    KLARNA_IDENTITY_STATE_COOKIE,
    createKlarnaState(returnTo, config.key, { fbc, fbp, externalId }),
    {
      httpOnly: true, secure: request.nextUrl.protocol === 'https:', sameSite: 'lax',
      path: '/api/identity/klarna', maxAge: klarnaStateMaxAge,
    },
  );
  return response;
}
