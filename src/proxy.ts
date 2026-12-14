import { NextResponse, type NextRequest } from "next/server";
import { applyCookieKeeperUserIdCookie } from "@/lib/analytics/server/stapeCookieKeeperUserId";
import { captureProxyMetaCookies } from "@/lib/analytics/server/captureProxyMetaCookies";
import { applyProxyMetaCookies } from "@/lib/analytics/server/applyProxyMetaCookies";
import { applyMetaIdentityBackupCookie } from "@/lib/analytics/server/metaIdentityBackupCookie";
import { applyUtmTouchCookie } from "@/lib/analytics/server/utmTouchCookie";
import { LEGACY_UTM_TOUCH_COOKIE, UTM_TOUCH_COOKIE, resolveUtmTouchCookieChange } from "@/lib/analytics/utmTouch";
import { resolveTrackingAuthorization } from "@/lib/consent/resolveTrackingAuthorization";
import { isDocumentNavigation } from "@/lib/tracking/documentRequest";
import {
  isTrackingOrigin,
  productionTrackingEnabled,
  previewTrackingEnabled,
} from "@/lib/tracking/environment";
import { telemetryRewriteUrl } from "@/lib/tracking/telemetryRoutes";
import { isPassiveWebCrawler, isWebCrawler } from "@/lib/tracking/webCrawler";
import { discountQueryRedirect } from "@/lib/cart/discountLink";
import { metaClickHandoffRedirect } from "@/lib/analytics/metaClickHandoff";
import { invalidProductVariant } from "@/lib/shopify/invalidProductVariant";
import { ipAddress } from "@vercel/functions/headers";
import {
  applyInternalTrafficCookie,
  resolveInternalTrafficCookieChange,
} from "@/lib/tracking/internalTraffic";

function noStore<T extends NextResponse>(response: T): T {
  response.headers.set("Cache-Control", "private, no-store, max-age=0");
  response.headers.set("CDN-Cache-Control", "no-store");
  response.headers.set("Vercel-CDN-Cache-Control", "no-store");
  return response;
}

export async function proxy(request: NextRequest) {
  const enabled = productionTrackingEnabled() && isTrackingOrigin(request.url);

  if (request.nextUrl.pathname.startsWith("/telemetry/v1/")) {
    const target = enabled && !previewTrackingEnabled() ? telemetryRewriteUrl(new URL(request.url)) : null;
    return noStore(
      target
        ? NextResponse.rewrite(target)
        : new NextResponse(null, { status: 404 }),
    );
  }

  // Next 16.4 does not support URL-encoded fetch actions. Its not-found
  // fallback replays the page's PPR tree against a different 404 tree.
  // Reject only this invalid protocol combination before rendering; ordinary
  // forms (no Next-Action header) and supported action bodies pass through.
  if (
    request.method === "POST" &&
    request.headers.has("next-action") &&
    request.headers.get("content-type")?.split(";", 1)[0]?.trim().toLowerCase() ===
      "application/x-www-form-urlencoded"
  ) {
    return noStore(new NextResponse("Invalid Server Actions request.", {
      status: 400,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "x-nextjs-action-not-found": "1",
      },
    }));
  }

  // `?discount=CODE` links (partner newsletters) apply the code through the
  // existing discount route. Passive crawlers keep the page; shopping and
  // user-delegated agents get the same cart behavior as visitors.
  if (isDocumentNavigation(request) && !isPassiveWebCrawler(request.headers.get('user-agent'))) {
    const discountRedirect = discountQueryRedirect(new URL(request.url));
    if (discountRedirect) return noStore(NextResponse.redirect(discountRedirect, 307));
    // A page opened from the Facebook/Instagram in-app browser carries the ad
    // click as `utk_fbclid`. Restore the original `fbclid` so this browser's
    // normal landing chain records the same click (see metaClickHandoff).
    const handoffRedirect = metaClickHandoffRedirect(
      new URL(request.url),
      request.headers.get("user-agent"),
    );
    if (handoffRedirect) return noStore(NextResponse.redirect(handoffRedirect, 307));
  }

  if ((request.method === "GET" || request.method === "HEAD") && await invalidProductVariant(request.nextUrl)) {
    // Use the existing standalone 404 document before the product shell can stream.
    return noStore(NextResponse.rewrite(new URL("/404", request.url), { status: 404 }));
  }

  if (!isDocumentNavigation(request) || isWebCrawler(request.headers.get('user-agent'))) return NextResponse.next();

  // Mark owner/staff browsers before any tracking cookie is written.
  const internalTraffic = resolveInternalTrafficCookieChange(request, ipAddress(request));

  // First-party campaign attribution is not provider tracking: preview keeps
  // it so order attributes can be verified before production.
  const utmTouch = resolveUtmTouchCookieChange(
    request.nextUrl,
    {
      current: request.cookies.get(UTM_TOUCH_COOKIE)?.value,
      legacy: request.cookies.get(LEGACY_UTM_TOUCH_COOKIE)?.value,
    },
    resolveTrackingAuthorization(),
  );
  if (!enabled) {
    return utmTouch || internalTraffic
      ? noStore(applyInternalTrafficCookie(
          utmTouch ? applyUtmTouchCookie(NextResponse.next(), request, utmTouch) : NextResponse.next(),
          internalTraffic,
        ))
      : NextResponse.next();
  }

  const metaCookies = captureProxyMetaCookies(request);
  const response = NextResponse.next({
    request: { headers: new Headers(request.headers) },
  });

  // The master ID is available before the loader executes. Preserve valid IDs
  // and refresh the pinned 400-day lifetime on document responses only.
  const withMetaCookies = applyMetaIdentityBackupCookie(
    applyProxyMetaCookies(response, request, metaCookies),
    request,
  );
  // Preview never writes the production-wide Stape master cookie.
  return noStore(applyInternalTrafficCookie(
    applyUtmTouchCookie(
      previewTrackingEnabled() ? withMetaCookies :
        applyCookieKeeperUserIdCookie(withMetaCookies, request),
      request,
      utmTouch,
    ),
    internalTraffic,
  ));
}

export const config = {
  matcher: [
    "/telemetry/v1/:path*",
    {
      source:
        "/((?!design(?:/|$)|api(?:/|$)|__sgtm(?:/|$)|_next(?:/|$)|_vercel(?:/|$)|analytics(?:/|$)|telemetry(?:/|$)|.*\\.(?:avif|bmp|css|csv|gif|ico|jpe?g|js|json|map|mp3|mp4|pdf|png|svg|txt|webmanifest|webp|woff2?|xml)$).*)",
      has: [{ type: "header", key: "next-action" }],
    },
    {
      source:
        "/((?!design(?:/|$)|api(?:/|$)|__sgtm(?:/|$)|_next(?:/|$)|_vercel(?:/|$)|analytics(?:/|$)|telemetry(?:/|$)|.*\\.(?:avif|bmp|css|csv|gif|ico|jpe?g|js|json|map|mp3|mp4|pdf|png|svg|txt|webmanifest|webp|woff2?|xml)$).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
        { type: "header", key: "rsc", value: "1" },
      ],
    },
  ],
};
