import type { NextRequest, NextResponse } from 'next/server'
import {
  LEGACY_UTM_TOUCH_COOKIE,
  UTM_TOUCH_COOKIE,
  UTM_TOUCH_MAX_AGE_SECONDS,
  type UtmTouchCookieChange
} from '@/lib/analytics/utmTouch'

export function applyUtmTouchCookie(
  response: NextResponse,
  request: NextRequest,
  change: UtmTouchCookieChange | null
): NextResponse {
  if (!change) return response
  const options = {
    httpOnly: true,
    path: '/',
    sameSite: 'lax' as const,
    secure: request.nextUrl.protocol === 'https:'
  }
  if (change.value) {
    response.cookies.set(UTM_TOUCH_COOKIE, change.value, { ...options, maxAge: UTM_TOUCH_MAX_AGE_SECONDS })
  } else if (change.clear) {
    response.cookies.set(UTM_TOUCH_COOKIE, '', { ...options, maxAge: 0 })
  }
  if (change.clearLegacy) {
    response.cookies.set(LEGACY_UTM_TOUCH_COOKIE, '', { ...options, maxAge: 0 })
  }
  return response
}
