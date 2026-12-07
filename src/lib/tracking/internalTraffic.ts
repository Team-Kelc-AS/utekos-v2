import 'server-only'
import { BlockList, isIP } from 'node:net'
import type { NextRequest, NextResponse } from 'next/server'
import {
  INTERNAL_TRAFFIC_COOKIE,
  INTERNAL_TRAFFIC_COOKIE_MAX_AGE_SECONDS,
  INTERNAL_TRAFFIC_QUERY_PARAMETER,
  isInternalTrafficCookieValue
} from './internalTrafficCookie'

/**
 * INTERNAL_TRAFFIC_IPS: comma-separated public IPv4/IPv6 addresses and CIDR
 * ranges, e.g. "84.48.12.34, 2001:db8:1234::/48". Private LAN addresses
 * (192.168.x.x, 10.x.x.x) never reach the server and cannot be used.
 * Values live in hosting env only; never commit them.
 */
export const INTERNAL_TRAFFIC_IPS_ENV_KEY = 'INTERNAL_TRAFFIC_IPS'

export function buildInternalTrafficBlockList(raw: string | undefined) {
  const list = new BlockList()
  let entries = 0
  for (const entry of (raw ?? '').split(',').map(value => value.trim()).filter(Boolean)) {
    const [address, prefixText] = entry.split('/')
    const family = isIP(address ?? '')
    if (!address || family === 0) continue
    const type = family === 6 ? 'ipv6' : 'ipv4'
    if (prefixText === undefined) {
      list.addAddress(address, type)
      entries += 1
      continue
    }
    const prefix = Number(prefixText)
    if (!Number.isInteger(prefix) || prefix < 0 || prefix > (family === 6 ? 128 : 32)) continue
    list.addSubnet(address, prefix, type)
    entries += 1
  }
  return { list, entries }
}

export function isInternalTrafficIp(
  ip: string | undefined | null,
  raw: string | undefined = process.env[INTERNAL_TRAFFIC_IPS_ENV_KEY]
) {
  if (!ip) return false
  const family = isIP(ip)
  if (family === 0) return false
  const { list, entries } = buildInternalTrafficBlockList(raw)
  return entries > 0 && list.check(ip, family === 6 ? 'ipv6' : 'ipv4')
}

export function requestIsInternalTraffic(request: NextRequest, ip: string | undefined) {
  return (
    isInternalTrafficCookieValue(request.cookies.get(INTERNAL_TRAFFIC_COOKIE)?.value) ||
    isInternalTrafficIp(ip)
  )
}

type InternalTrafficCookieChange = 'set' | 'clear' | null

/**
 * `?utekos_internal=on|off` toggles the marker manually. A request from an
 * internal IP always (re)sets it; `off` only clears it elsewhere.
 */
export function resolveInternalTrafficCookieChange(
  request: NextRequest,
  ip: string | undefined
): InternalTrafficCookieChange {
  const current = isInternalTrafficCookieValue(request.cookies.get(INTERNAL_TRAFFIC_COOKIE)?.value)
  const toggle = request.nextUrl.searchParams.get(INTERNAL_TRAFFIC_QUERY_PARAMETER)?.toLowerCase()
  if (isInternalTrafficIp(ip) || toggle === 'on') return current ? null : 'set'
  if (toggle === 'off') return current ? 'clear' : null
  return null
}

export function applyInternalTrafficCookie<T extends NextResponse>(
  response: T,
  change: InternalTrafficCookieChange
): T {
  if (change === 'set') {
    response.cookies.set({
      name: INTERNAL_TRAFFIC_COOKIE,
      value: '1',
      path: '/',
      domain: '.utekos.no',
      maxAge: INTERNAL_TRAFFIC_COOKIE_MAX_AGE_SECONDS,
      sameSite: 'lax',
      secure: true,
      httpOnly: false
    })
  } else if (change === 'clear') {
    response.cookies.set({
      name: INTERNAL_TRAFFIC_COOKIE,
      value: '',
      path: '/',
      domain: '.utekos.no',
      maxAge: 0,
      sameSite: 'lax',
      secure: true
    })
  }
  return response
}
