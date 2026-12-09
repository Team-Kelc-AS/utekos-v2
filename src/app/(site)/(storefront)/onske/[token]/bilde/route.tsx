import type { NextRequest } from "next/server";
import { cardScanUrl, renderWishCard } from "@/lib/wish/card";
import { loadWish } from "@/lib/wish/load";
import { wishCardFileName } from "@/lib/wish/shared";

// The share card: a 1080 × 1350 PNG for Messenger, Instagram and Snapchat.
// Its QR code carries utm_medium=kort-bilde, so a scan is told apart from a
// tapped link in GA4 and in the order attributes.
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
  const loaded = await loadWish(token);
  if (!loaded) {
    return new Response("Fant ikke ønsket.", {
      status: 404,
      headers: { "X-Robots-Tag": "noindex", "Cache-Control": "no-store" },
    });
  }
  const giftUrl = cardScanUrl(request.nextUrl.origin, loaded, "image");
  const image = await renderWishCard(loaded, "share", giftUrl);
  const headers = new Headers(image.headers);
  headers.set("Content-Type", "image/png");
  headers.set("Content-Disposition", `inline; filename="${wishCardFileName(loaded.title)}.png"`);
  // A wish never changes; the unguessable token is the cache key.
  headers.set("Cache-Control", "public, max-age=86400, s-maxage=604800");
  headers.set("X-Robots-Tag", "noindex");
  return new Response(image.body, { status: 200, headers });
}
