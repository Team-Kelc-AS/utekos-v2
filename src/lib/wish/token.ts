import 'server-only';
import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from 'node:crypto';
import { z } from 'zod';
import { WISH_MESSAGE_MAX, WISH_NAME_MAX, WISH_TTL_SECONDS, cleanWishText } from './shared';

// A wish lives only in its link: AES-256-GCM keeps the sender's name and
// message unreadable in the URL and stops anyone from writing their own text
// onto a utekos.no page. Nothing about the sender or recipient is stored.
const VERSION = 1;
const IV_BYTES = 12;
const TAG_BYTES = 16;
const MAX_TOKEN_LENGTH = 1024;

const payloadSchema = z.strictObject({
  h: z.string().regex(/^[a-z0-9-]{1,80}$/),
  v: z.string().regex(/^\d{1,20}$/),
  n: z.string().max(WISH_NAME_MAX).optional(),
  m: z.string().max(WISH_MESSAGE_MAX).optional(),
  e: z.number().int().positive(),
});

export type Wish = {
  handle: string;
  variantId: string;
  name: string;
  message: string;
  expiresAt: number;
};

function key(): Buffer | null {
  const secret = process.env.WISH_LINK_SECRET?.trim();
  if (!secret || secret.length < 32) return null;
  return Buffer.from(hkdfSync('sha256', secret, '', 'utekos-wish-link-v1', 32));
}

export function wishLinksEnabled() {
  return key() !== null;
}

export function sealWish(input: {
  handle: string;
  variantGid: string;
  name?: string;
  message?: string;
  now?: number;
}): string {
  const secret = key();
  if (!secret) throw new Error('WISH_LINK_SECRET is not configured');
  const name = cleanWishText(input.name, WISH_NAME_MAX);
  const message = cleanWishText(input.message, WISH_MESSAGE_MAX);
  const payload = payloadSchema.parse({
    h: input.handle,
    v: input.variantGid.split('/').at(-1),
    ...(name && { n: name }),
    ...(message && { m: message }),
    e: Math.floor((input.now ?? Date.now()) / 1000) + WISH_TTL_SECONDS,
  });
  const version = Buffer.from([VERSION]);
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv('aes-256-gcm', secret, iv);
  cipher.setAAD(version);
  const sealed = Buffer.concat([cipher.update(JSON.stringify(payload), 'utf8'), cipher.final()]);
  return Buffer.concat([version, iv, sealed, cipher.getAuthTag()]).toString('base64url');
}

/** Returns null for anything that is not an intact, unexpired Utekos wish. */
export function openWish(token: string, now = Date.now()): Wish | null {
  const secret = key();
  if (!secret || token.length > MAX_TOKEN_LENGTH || !/^[A-Za-z0-9_-]+$/.test(token)) return null;
  const bytes = Buffer.from(token, 'base64url');
  if (bytes.length <= 1 + IV_BYTES + TAG_BYTES || bytes[0] !== VERSION) return null;
  try {
    const iv = bytes.subarray(1, 1 + IV_BYTES);
    const tag = bytes.subarray(bytes.length - TAG_BYTES);
    const decipher = createDecipheriv('aes-256-gcm', secret, iv);
    decipher.setAAD(bytes.subarray(0, 1));
    decipher.setAuthTag(tag);
    const plain = Buffer.concat([
      decipher.update(bytes.subarray(1 + IV_BYTES, bytes.length - TAG_BYTES)),
      decipher.final(),
    ]).toString('utf8');
    const payload = payloadSchema.safeParse(JSON.parse(plain));
    if (!payload.success || payload.data.e * 1000 <= now) return null;
    return {
      handle: payload.data.h,
      variantId: `gid://shopify/ProductVariant/${payload.data.v}`,
      name: payload.data.n ?? '',
      message: payload.data.m ?? '',
      expiresAt: payload.data.e,
    };
  } catch {
    return null;
  }
}
