/**
 * Marks a browser as Utekos-internal traffic (owners, staff, test devices).
 * While the cookie is present the storefront loads no ad pixels and forwards
 * no browser events to the tracking backend, so nothing from this browser
 * reaches Meta, Google, Microsoft, Pinterest or Snapchat.
 *
 * Set automatically by the proxy for requests from INTERNAL_TRAFFIC_IPS, or
 * manually on any device with `?utekos_internal=on` (remove with `=off`).
 */
export const INTERNAL_TRAFFIC_COOKIE = 'utekos_internal'
export const INTERNAL_TRAFFIC_QUERY_PARAMETER = 'utekos_internal'
export const INTERNAL_TRAFFIC_COOKIE_MAX_AGE_SECONDS = 400 * 24 * 60 * 60

export function isInternalTrafficCookieValue(value: string | undefined | null) {
  return value === '1'
}

/** Browser-side read; the cookie is deliberately not HttpOnly. */
export function browserHasInternalTrafficCookie(cookieHeader: string) {
  return cookieHeader
    .split(';')
    .some(part => part.trim() === `${INTERNAL_TRAFFIC_COOKIE}=1`)
}
