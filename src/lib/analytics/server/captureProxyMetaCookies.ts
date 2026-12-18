import type { NextRequest } from 'next/server'
import type { CookieSettings } from 'capi-param-builder-nodejs'
import * as z from '@/lib/validation/zodMini'
import { resolveTrackingAuthorization } from '@/lib/consent/resolveTrackingAuthorization'
import { ensureCanonicalMetaBrowserIds } from './ensureCanonicalMetaBrowserIds'
import { readObservedMetaFbclid } from '../metaFbclid'
import {
  META_CLICK_HANDOFF_MARKER,
  META_CLICK_HANDOFF_TS_PARAM
} from '../metaClickHandoff'
import { extractFbclidFromFbc } from '../extractFbclidFromFbc'
import { selectMetaFbcCookie } from '../selectMetaFbcCookie'
import {
  META_IDENTITY_BACKUP_COOKIE,
  META_IDENTITY_BACKUP_MAX_AGE_SECONDS,
  decodeMetaIdentityBackup,
  remainingFbcSeconds
} from './metaIdentityBackupCookie'

const observedFbclidSchema = z.string().check(z.minLength(1), z.maxLength(500))
const observedCookieSchema = z.string().check(z.minLength(1), z.maxLength(3800))
const metaCookiePattern = /^fb\.\d+\.\d{13}\.[^;\s]+$/
const cookieSchema = z.strictObject({
  name: z.enum(['_fbp', '_fbc']),
  value: z.string().check(z.minLength(1), z.maxLength(3800)),
  maxAge: z
    .number()
    .check(z.int(), z.minimum(1), z.maximum(7776000))
})

function readCookieValues(header: string | null, name: '_fbp' | '_fbc') {
  const values: string[] = []
  let count = 0
  for (const part of header?.split(';') ?? []) {
    const separator = part.indexOf('=')
    if (separator < 1 || part.slice(0, separator).trim() !== name) continue
    count++
    try {
      values.push(decodeURIComponent(part.slice(separator + 1).trim()))
    } catch {
      // A malformed duplicate cannot hide another usable cookie.
    }
  }
  return { values, count }
}

export function captureProxyMetaCookies(
  request: NextRequest
): CookieSettings[] {
  const pageUrl = new URL(request.url)
  const observedFbclid = readObservedMetaFbclid(pageUrl.href).value
  const isHandoffLanding =
    pageUrl.searchParams.get(META_CLICK_HANDOFF_MARKER) === '1'
  const rawHandoffTs = pageUrl.searchParams.get(META_CLICK_HANDOFF_TS_PARAM)
  const handoffTsMs =
    rawHandoffTs && /^\d{13}$/.test(rawHandoffTs) ? Number(rawHandoffTs) : undefined
  pageUrl.searchParams.delete(META_CLICK_HANDOFF_MARKER)
  pageUrl.searchParams.delete(META_CLICK_HANDOFF_TS_PARAM)
  if (pageUrl.searchParams.has('fbclid')) {
    // URLSearchParams also accepts encoded keys and later duplicates. Give the
    // server builder only the same first literal click seen by the client SDK.
    pageUrl.searchParams.delete('fbclid')
    if (observedFbclid && observedFbclidSchema.safeParse(observedFbclid).success) {
      pageUrl.searchParams.set('fbclid', observedFbclid)
    } else {
      console.warn('[tracking] proxy_meta_identifier_skipped', { field: 'fbclid' })
    }
  }
  const validCookie = (value: string | undefined) => Boolean(
    value && observedCookieSchema.safeParse(value).success &&
    metaCookiePattern.test(value) && encodeURIComponent(value).length <= 3800
  )
  const cookieHeader = request.headers.get('cookie')
  let requestCookieChanged = false
  let duplicateFbcHealed = false
  const selectCookie = (name: '_fbp' | '_fbc') => {
    const observed = readCookieValues(cookieHeader, name)
    const valid = [...new Set(observed.values.filter(validCookie))]
    const eligible = name === '_fbc' && observedFbclid ?
      valid.filter(value => extractFbclidFromFbc(value) === observedFbclid)
    : valid
    const selected = name === '_fbc' ?
      selectMetaFbcCookie(valid, observedFbclid)
    : eligible.length === 1 ? eligible[0] : undefined
    // NextRequest.cookies collapses same-name entries before get/getAll. Use
    // the raw header, then pass only the unambiguous value to rendering.
    if (observed.count > 1 || (observed.count > 0 && !selected)) {
      requestCookieChanged = true
      if (selected) {
        request.cookies.set(name, selected)
        if (name === '_fbc' && observed.count > 1 && valid.length > 1 && !observedFbclid) {
          duplicateFbcHealed = true
        }
      } else {
        request.cookies.delete(name)
      }
    }
    if (observed.count && !selected &&
      (valid.length === 0 || eligible.length > 1 || !observedFbclid)) {
      console.warn('[tracking] proxy_meta_identifier_skipped', { field: name })
    }
    return selected
  }
  const backup = decodeMetaIdentityBackup(
    request.cookies.get(META_IDENTITY_BACKUP_COOKIE)?.value
  )
  const restored: Array<{ name: '_fbp' | '_fbc'; value: string }> = []
  let fbp = selectCookie('_fbp')
  let fbc = selectCookie('_fbc')
  const nowMs = Date.now()
  if (duplicateFbcHealed && fbc && remainingFbcSeconds(fbc, nowMs) > 0) {
    restored.push({ name: '_fbc', value: fbc })
  }
  // Preserve the exact original IAB click timestamp when Safari lands from
  // our in-app browser handoff redirect (`utk_handoff=1&utk_fbc_ts=...`).
  if (
    !fbc &&
    isHandoffLanding &&
    observedFbclid &&
    observedFbclidSchema.safeParse(observedFbclid).success &&
    handoffTsMs !== undefined &&
    Number.isSafeInteger(handoffTsMs) &&
    handoffTsMs <= nowMs + 60_000 &&
    nowMs - handoffTsMs <= 24 * 60 * 60 * 1000
  ) {
    const candidate = `fb.1.${handoffTsMs}.${observedFbclid.replace(/\./gu, '__DOT__')}`
    if (validCookie(candidate) && remainingFbcSeconds(candidate, nowMs) > 0) {
      fbc = candidate
      restored.push({ name: '_fbc', value: fbc })
    }
  }
  // Safari may have expired the script-written cookies. Restore the exact
  // earlier values; a new URL click still mints a new fbc below.
  if (!fbp && backup.fbp) {
    fbp = backup.fbp
    restored.push({ name: '_fbp', value: fbp })
  }
  if (!fbc && backup.fbc &&
    (!observedFbclid || extractFbclidFromFbc(backup.fbc) === observedFbclid)) {
    fbc = backup.fbc
    restored.push({ name: '_fbc', value: fbc })
  }

  try {
    const captured = ensureCanonicalMetaBrowserIds({
      browserId: {
        ...(fbp ? { fbp } : {}),
        ...(fbc ? { fbc } : {})
      },
      consent: resolveTrackingAuthorization(),
      pageUrl: pageUrl.href
    })
    const cookies: CookieSettings[] = []
    for (const cookie of captured.cookiesToSet) {
      const parsed = cookieSchema.safeParse({
        name: cookie.name,
        value: cookie.value,
        maxAge: cookie.maxAge
      })
      if (!parsed.success || encodeURIComponent(cookie.value).length > 3800) {
        console.warn('[tracking] proxy_meta_cookie_skipped', { field: cookie.name })
        continue
      }
      cookies.push({ ...cookie, ...parsed.data })
    }
    for (const item of restored) {
      if (cookies.some(cookie => cookie.name === item.name)) continue
      cookies.push({
        name: item.name,
        value: item.value,
        maxAge: item.name === '_fbc' ?
          remainingFbcSeconds(item.value)
        : META_IDENTITY_BACKUP_MAX_AGE_SECONDS,
        domain: ''
      })
    }

    for (const cookie of cookies) {
      requestCookieChanged = true
      request.cookies.set(cookie.name, cookie.value)
    }
    return cookies
  } catch {
    console.error('[tracking] proxy_meta_capture_failed')
    return []
  } finally {
    if (requestCookieChanged && cookieHeader !== null) {
      // RequestCookies.set serializes its whole name-keyed map. Restore all
      // unrelated raw Cookie entries, including duplicate names, for rendering.
      const entries = cookieHeader.split(';').map(part => part.trim()).filter(part => {
        const separator = part.indexOf('=')
        return part && (separator < 1 || !['_fbp', '_fbc'].includes(part.slice(0, separator).trim()))
      })
      for (const name of ['_fbp', '_fbc'] as const) {
        const value = request.cookies.get(name)?.value
        if (value) entries.push(`${name}=${encodeURIComponent(value)}`)
      }
      request.headers.set('cookie', entries.join('; '))
    }
  }
}
