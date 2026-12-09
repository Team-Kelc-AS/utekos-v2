import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getProduct } from "@/lib/shopify/getProduct";
import { publicVariants } from "@/lib/products/variants";
import { isGiftCardProduct } from "@/lib/products/giftCard";
import { privateHeaders, sameOrigin } from "@/lib/cart/request";
import { sealWish, wishLinksEnabled } from "@/lib/wish/token";
import { WISH_CHANNELS, wishPath, type WishChannel } from "@/lib/wish/shared";

const MAX_BODY_BYTES = 2048;

// Lengths are enforced again (after cleaning) when the wish is sealed.
const inputSchema = z.strictObject({
  handle: z.string().regex(/^[a-z0-9-]{1,80}$/),
  variantId: z.string().regex(/^gid:\/\/shopify\/ProductVariant\/\d{1,20}$/),
  name: z.string().max(200).optional(),
  message: z.string().max(1000).optional(),
});

function failure(error: string, status: number) {
  return NextResponse.json({ error }, { status, headers: privateHeaders });
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return failure("Ugyldig forespørsel.", 403);
  if (!wishLinksEnabled()) return failure("Ønskelenker er ikke tilgjengelige akkurat nå.", 503);
  const body = await request.text();
  if (new TextEncoder().encode(body).byteLength > MAX_BODY_BYTES) {
    return failure("Hilsenen er for lang.", 413);
  }
  let input: unknown;
  try {
    input = JSON.parse(body);
  } catch {
    input = null;
  }
  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) return failure("Ugyldig ønske.", 400);

  const product = await getProduct(parsed.data.handle);
  const variant = product
    ? publicVariants(product).find((item) => item.id === parsed.data.variantId)
    : undefined;
  // Gift cards have their own delivery terms; the gift page promises physical-goods terms.
  if (!product || !variant || isGiftCardProduct(product)) return failure("Fant ikke produktet.", 404);
  if (!variant.availableForSale) return failure("Denne varianten er ikke tilgjengelig nå.", 409);

  const { token, wishId } = sealWish({
    handle: product.handle,
    variantGid: variant.id,
    name: parsed.data.name,
    message: parsed.data.message,
  });
  // The request origin keeps preview links on preview and production links on utekos.no.
  // One link per way of sharing, so each carries its own utm_medium.
  const urls = Object.fromEntries(
    (Object.keys(WISH_CHANNELS) as WishChannel[]).map((channel) => [
      channel,
      `${request.nextUrl.origin}${wishPath(token, wishId, channel)}`,
    ]),
  ) as Record<WishChannel, string>;
  return NextResponse.json(
    {
      wishId,
      urls,
      card: {
        image: `${request.nextUrl.origin}/onske/${token}/bilde`,
        pdf: `${request.nextUrl.origin}/onske/${token}/pdf`,
      },
    },
    { headers: privateHeaders },
  );
}
