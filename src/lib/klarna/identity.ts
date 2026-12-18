import 'server-only';

import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { z } from 'zod';

export const KLARNA_IDENTITY_STATE_COOKIE = 'utekos_v2_klarna_state';
export const KLARNA_IDENTITY_SESSION_COOKIE = 'utekos_v2_klarna_session';
export const KLARNA_IDENTITY_SCOPE = [
  'openid', 'offline_access', 'payment:request:create',
  'profile:name', 'profile:email', 'profile:phone',
  'profile:date_of_birth', 'profile:billing_address',
  'profile:shipping_address', 'profile:country', 'profile:locale',
].join(' ');
const SESSION_SECONDS = 60 * 60 * 24;
const STATE_SECONDS = 10 * 60;

// An undisclosed optional claim must not invalidate the authenticated identity.
const optionalClaim = <T extends z.ZodType>(schema: T) =>
  z.preprocess(value => value === null ? undefined : value, schema.optional());

const addressSchema = z.object({
  street_address: optionalClaim(z.string().max(160)),
  street_address2: optionalClaim(z.string().max(160)),
  postal_code: optionalClaim(z.string().max(20)),
  city: optionalClaim(z.string().max(100)),
  region: optionalClaim(z.string().max(100)),
  country: optionalClaim(z.string().regex(/^[A-Z]{2}$/i)),
});
const tokenBirthDateSchema = z.union([
  z.iso.date(),
  z.iso.datetime({ offset: true }),
]).transform(value => value.slice(0, 10));

const metaCookiePattern = /^fb\.\d+\.\d{13}\.[^;\s]+$/;
const externalIdPattern = /^[A-Za-z0-9._:-]{8,128}$/;

export type KlarnaMetaStateContext = {
  fbc?: string | undefined;
  fbp?: string | undefined;
  externalId?: string | undefined;
};

const stateSchema = z.strictObject({
  expiresAt: z.number().int(),
  returnTo: z.string().max(2048),
  fbc: z.string().max(600).regex(metaCookiePattern).optional(),
  fbp: z.string().max(128).regex(metaCookiePattern).optional(),
  externalId: z.string().regex(externalIdPattern).optional(),
});
const sessionSchema = z.strictObject({
  expiresAt: z.number().int(),
  subject: z.string().min(1).max(300),
  email: z.email().max(320),
  name: z.string().max(160),
  givenName: z.string().max(80).optional(),
  familyName: z.string().max(80).optional(),
  phone: z.string().regex(/^\+[1-9][0-9]{6,14}$/).optional(),
  dateOfBirth: z.iso.date().optional(),
  billingAddress: addressSchema.optional(),
  shippingAddress: addressSchema.optional(),
  country: z.string().regex(/^[A-Z]{2}$/i).optional(),
  locale: z.string().regex(/^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/).max(35).optional(),
});
export type KlarnaIdentitySession = z.infer<typeof sessionSchema>;

export function klarnaIdentityConfig() {
  if (process.env.KLARNA_IDENTITY_ENABLED !== 'true') return null;
  const clientId = process.env.KLARNA_IDENTITY_CLIENT_ID?.trim();
  const key = Buffer.from(process.env.KLARNA_IDENTITY_SESSION_KEY ?? '', 'base64');
  const environment = process.env.NEXT_PUBLIC_KLARNA_ENVIRONMENT?.trim() || 'production';
  const redirectOrigin = process.env.KLARNA_IDENTITY_REDIRECT_ORIGIN?.trim() || 'https://utekos.no';
  const redirectUrl = URL.canParse(redirectOrigin) ? new URL(redirectOrigin) : null;
  const localHttp = process.env.NODE_ENV !== 'production' && redirectUrl?.protocol === 'http:' &&
    ['localhost', '127.0.0.1'].includes(redirectUrl.hostname);
  if (!clientId || !/^[A-Za-z0-9._-]{8,256}$/.test(clientId) || key.length !== 32 ||
      !['production', 'playground'].includes(environment) || !redirectUrl ||
      redirectUrl.origin !== redirectOrigin || (redirectUrl.protocol !== 'https:' && !localHttp)) {
    throw new Error('Klarna identity configuration is incomplete');
  }
  const issuer = environment === 'playground'
    ? 'https://login.playground.klarna.com'
    : 'https://login.klarna.com';
  return { clientId, key, environment, issuer, scope: KLARNA_IDENTITY_SCOPE, redirectOrigin };
}

export function safeReturnTo(value: unknown): string {
  if (typeof value !== 'string' || value.length > 2048 ||
      !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return '/';
  return value;
}

function seal(value: object, purpose: string, key: Buffer): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(Buffer.from(purpose));
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(value)), cipher.final()]);
  return [iv, encrypted, cipher.getAuthTag()].map(part => part.toString('base64url')).join('.');
}

function unseal(value: string | undefined, purpose: string, key: Buffer): unknown {
  if (!value || value.length > 4096) return null;
  try {
    const parts = value.split('.');
    if (parts.length !== 3) return null;
    const [iv, encrypted, tag] = parts.map(part => Buffer.from(part, 'base64url'));
    if (iv.length !== 12 || tag.length !== 16) return null;
    const decipher = createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAAD(Buffer.from(purpose));
    decipher.setAuthTag(tag);
    return JSON.parse(Buffer.concat([decipher.update(encrypted), decipher.final()]).toString());
  } catch {
    return null;
  }
}

function sanitizeMetaStateContext(
  metaContext?: KlarnaMetaStateContext,
): KlarnaMetaStateContext {
  if (!metaContext) return {};
  const fbc = typeof metaContext.fbc === 'string' && metaContext.fbc.length <= 600 &&
    metaCookiePattern.test(metaContext.fbc) ? metaContext.fbc : undefined;
  const fbp = typeof metaContext.fbp === 'string' && metaContext.fbp.length <= 128 &&
    metaCookiePattern.test(metaContext.fbp) ? metaContext.fbp : undefined;
  const externalId = typeof metaContext.externalId === 'string' &&
    externalIdPattern.test(metaContext.externalId) ? metaContext.externalId : undefined;
  return {
    ...(fbc ? { fbc } : {}),
    ...(fbp ? { fbp } : {}),
    ...(externalId ? { externalId } : {}),
  };
}

export function createKlarnaState(
  returnTo: string,
  key: Buffer,
  metaContext?: KlarnaMetaStateContext,
) {
  const expiresAt = Date.now() + STATE_SECONDS * 1000;
  const sanitized = sanitizeMetaStateContext(metaContext);
  const sealed = seal({ expiresAt, returnTo, ...sanitized }, 'klarna-state', key);
  // Never exceed standard 4 KB browser cookie limits if returnTo + fbc is large.
  if (sealed.length <= 3800) return sealed;
  return seal({ expiresAt, returnTo }, 'klarna-state', key);
}

export function readKlarnaState(value: string | undefined, key: Buffer) {
  const parsed = stateSchema.safeParse(unseal(value, 'klarna-state', key));
  return parsed.success && parsed.data.expiresAt > Date.now() ? parsed.data : null;
}

export function createKlarnaSession(session: Omit<KlarnaIdentitySession, 'expiresAt'>, key: Buffer) {
  return seal({ ...session, expiresAt: Date.now() + SESSION_SECONDS * 1000 }, 'klarna-session', key);
}

export function readKlarnaSession(value: string | undefined): KlarnaIdentitySession | null {
  if (!value) return null;
  const config = klarnaIdentityConfig();
  if (!config) return null;
  const parsed = sessionSchema.safeParse(unseal(value, 'klarna-session', config.key));
  return parsed.success && parsed.data.expiresAt > Date.now() ? parsed.data : null;
}

export const klarnaSessionMaxAge = SESSION_SECONDS;
export const klarnaStateMaxAge = STATE_SECONDS;

const jwks = new Map<string, ReturnType<typeof createRemoteJWKSet>>();

class KlarnaProfileClaimsError extends Error {
  constructor(readonly fields: string[]) {
    super('Klarna ID token profile claims are invalid');
  }
}

export function klarnaIdentityVerificationFailure(error: unknown) {
  if (error instanceof KlarnaProfileClaimsError) {
    return { code: 'KLARNA_PROFILE_INVALID', fields: error.fields };
  }
  const codes = [
    'ERR_JWT_EXPIRED', 'ERR_JWT_CLAIM_VALIDATION_FAILED', 'ERR_JWT_INVALID',
    'ERR_JWS_INVALID', 'ERR_JWS_SIGNATURE_VERIFICATION_FAILED',
    'ERR_JOSE_ALG_NOT_ALLOWED', 'ERR_JWKS_TIMEOUT', 'ERR_JWKS_NO_MATCHING_KEY',
    'ERR_JWKS_MULTIPLE_MATCHING_KEYS', 'ERR_JWKS_INVALID',
    'ERR_JOSE_GENERIC', 'ERR_JOSE_NOT_SUPPORTED',
  ];
  if (error && typeof error === 'object' && 'code' in error &&
      typeof error.code === 'string' && codes.includes(error.code)) {
    const claim = 'claim' in error && typeof error.claim === 'string' &&
      ['iss', 'aud', 'exp', 'iat', 'nbf'].includes(error.claim) ? error.claim : undefined;
    return { code: error.code, ...(claim ? { claim } : {}) };
  }
  return { code: 'KLARNA_VERIFICATION_FAILED' };
}

export async function verifyKlarnaIdToken(idToken: string, clientId: string, issuer: string) {
  if (idToken.length > 12000) throw new Error('Invalid Klarna ID token');
  let keySet = jwks.get(issuer);
  if (!keySet) {
    keySet = createRemoteJWKSet(new URL(`${issuer}/.well-known/jwks.json`), {
      timeoutDuration: 8000,
    });
    jwks.set(issuer, keySet);
  }
  const { payload } = await jwtVerify(idToken, keySet, {
    issuer,
    audience: clientId,
    algorithms: ['RS256', 'ES256'],
    maxTokenAge: '10m',
  });
  const parsed = z.object({
    sub: z.string().min(1).max(300),
    email: z.email().max(320),
    email_verified: z.literal(true),
    given_name: optionalClaim(z.string().max(80)),
    family_name: optionalClaim(z.string().max(80)),
    phone: optionalClaim(z.string().regex(/^\+[1-9][0-9]{6,14}$/)),
    phone_verified: optionalClaim(z.boolean()),
    date_of_birth: optionalClaim(tokenBirthDateSchema),
    billing_address: optionalClaim(addressSchema),
    shipping_address: optionalClaim(addressSchema),
    address: optionalClaim(addressSchema),
    country: optionalClaim(z.string().regex(/^[A-Z]{2}$/i)),
    locale: optionalClaim(z.string().regex(/^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/).max(35)),
  }).safeParse(payload);
  if (!parsed.success) {
    throw new KlarnaProfileClaimsError([...new Set(parsed.error.issues.map(issue => String(issue.path[0])))]);
  }
  return {
    subject: parsed.data.sub,
    email: parsed.data.email,
    name: [parsed.data.given_name, parsed.data.family_name].filter(Boolean).join(' '),
    ...(parsed.data.given_name ? { givenName: parsed.data.given_name } : {}),
    ...(parsed.data.family_name ? { familyName: parsed.data.family_name } : {}),
    ...(parsed.data.phone_verified && parsed.data.phone ? { phone: parsed.data.phone } : {}),
    ...(parsed.data.date_of_birth ? { dateOfBirth: parsed.data.date_of_birth } : {}),
    ...(parsed.data.billing_address || parsed.data.address ?
      { billingAddress: parsed.data.billing_address ?? parsed.data.address } : {}),
    ...(parsed.data.shipping_address ? { shippingAddress: parsed.data.shipping_address } : {}),
    ...(parsed.data.country ? { country: parsed.data.country.toUpperCase() } : {}),
    ...(parsed.data.locale ? { locale: parsed.data.locale } : {}),
  };
}
