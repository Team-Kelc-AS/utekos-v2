// Partner newsletters link to ordinary pages with `?discount=CODE`, the form
// Shopify's own storefront understands. The headless storefront applies codes
// only through `/discount/<code>`, so the proxy forwards such navigations there.

export function validDiscountCode(value: string): string | null {
  const code = value.trim();
  if (!code || code.length > 255 || /[\x00-\x1f\x7f/\\]/u.test(code)) return null;
  return code;
}

function decodeQueryComponent(value: string): string | null {
  try {
    return decodeURIComponent(value.replace(/\+/g, " "));
  } catch {
    return null;
  }
}

/**
 * Returns `/discount/<first code>?redirect=<same page without that code>`, or
 * null when the URL carries no valid `discount` parameter. Other parameters keep
 * their exact original encoding, so `fbclid` and UTM labels are never rewritten.
 * Further comma-separated codes stay on the destination and are applied by the
 * next navigation, one code per hop, so the chain always terminates.
 */
export function discountQueryRedirect(url: URL): URL | null {
  if (/^\/discount(?:\/|$)/i.test(url.pathname) || url.search.length < 2) return null;

  const kept: string[] = [];
  const codes: string[] = [];
  let hasDiscount = false;
  for (const part of url.search.slice(1).split("&")) {
    if (!part) continue;
    const separator = part.indexOf("=");
    const key = decodeQueryComponent(separator < 0 ? part : part.slice(0, separator));
    if (key !== "discount") {
      kept.push(part);
      continue;
    }
    hasDiscount = true;
    const value = decodeQueryComponent(separator < 0 ? "" : part.slice(separator + 1));
    for (const candidate of value?.split(",") ?? []) {
      const code = validDiscountCode(candidate);
      if (code) codes.push(code);
    }
  }
  const [first, ...rest] = codes;
  if (!hasDiscount || !first) return null;

  if (rest.length) kept.push(`discount=${encodeURIComponent(rest.join(","))}`);
  const destination = `${url.pathname}${kept.length ? `?${kept.join("&")}` : ""}`;
  const target = new URL(`/discount/${encodeURIComponent(first)}`, url.origin);
  target.searchParams.set("redirect", destination);
  return target;
}
