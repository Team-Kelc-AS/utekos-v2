import test from 'node:test'
import assert from 'node:assert/strict'
import { NextRequest, NextResponse } from 'next/server'
import {
  applyInternalTrafficCookie,
  isInternalTrafficIp,
  requestIsInternalTraffic,
  resolveInternalTrafficCookieChange,
} from '../src/lib/tracking/internalTraffic'
import { browserHasInternalTrafficCookie } from '../src/lib/tracking/internalTrafficCookie'

const LIST = '80.213.253.31, 2001:db8:b52c::/48, 10.0.0.0/8, not-an-ip, 1.2.3.4/99'

test('matches exact IPv4, IPv6 prefixes and CIDR ranges; ignores invalid entries', () => {
  assert.equal(isInternalTrafficIp('80.213.253.31', LIST), true)
  assert.equal(isInternalTrafficIp('80.213.253.32', LIST), false)
  assert.equal(isInternalTrafficIp('2001:db8:b52c:0:fcb3:b5b0:e7c9:7f20', LIST), true)
  assert.equal(isInternalTrafficIp('2001:db8:b52d::1', LIST), false)
  assert.equal(isInternalTrafficIp('1.2.3.4', LIST), false)
  assert.equal(isInternalTrafficIp('80.213.253.31', ''), false)
  assert.equal(isInternalTrafficIp(undefined, LIST), false)
})

function request(url: string, cookie?: string) {
  return new NextRequest(url, cookie ? { headers: { cookie } } : undefined)
}

test('an internal IP sets the cookie once; the cookie alone marks the request internal', () => {
  process.env.INTERNAL_TRAFFIC_IPS = LIST
  try {
    assert.equal(resolveInternalTrafficCookieChange(request('https://utekos.no/'), '80.213.253.31'), 'set')
    assert.equal(resolveInternalTrafficCookieChange(request('https://utekos.no/', 'utekos_internal=1'), '80.213.253.31'), null)
    assert.equal(resolveInternalTrafficCookieChange(request('https://utekos.no/'), '203.0.113.9'), null)
    assert.equal(requestIsInternalTraffic(request('https://utekos.no/', 'utekos_internal=1'), '203.0.113.9'), true)
    assert.equal(requestIsInternalTraffic(request('https://utekos.no/'), '203.0.113.9'), false)
  } finally {
    delete process.env.INTERNAL_TRAFFIC_IPS
  }
})

test('?utekos_internal=on|off toggles the marker off-network', () => {
  assert.equal(resolveInternalTrafficCookieChange(request('https://utekos.no/?utekos_internal=on'), '203.0.113.9'), 'set')
  assert.equal(resolveInternalTrafficCookieChange(request('https://utekos.no/?utekos_internal=off', 'utekos_internal=1'), '203.0.113.9'), 'clear')
  assert.equal(resolveInternalTrafficCookieChange(request('https://utekos.no/?utekos_internal=off'), '203.0.113.9'), null)
})

test('writes a readable, site-wide cookie and clears it', () => {
  const set = applyInternalTrafficCookie(NextResponse.next(), 'set').headers.get('set-cookie') ?? ''
  assert.match(set, /utekos_internal=1/)
  assert.match(set, /Domain=\.utekos\.no/i)
  assert.doesNotMatch(set, /HttpOnly/i)
  const cleared = applyInternalTrafficCookie(NextResponse.next(), 'clear').headers.get('set-cookie') ?? ''
  assert.match(cleared, /Max-Age=0/i)
  assert.equal(applyInternalTrafficCookie(NextResponse.next(), null).headers.get('set-cookie'), null)
})

test('the browser gate reads only the exact cookie value', () => {
  assert.equal(browserHasInternalTrafficCookie('_fbp=x; utekos_internal=1'), true)
  assert.equal(browserHasInternalTrafficCookie('utekos_internal=0'), false)
  assert.equal(browserHasInternalTrafficCookie('not_utekos_internal=1'), false)
})
