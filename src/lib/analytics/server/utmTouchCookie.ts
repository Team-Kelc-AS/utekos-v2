import type { NextRequest, NextResponse } from 'next/server'
import {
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
  response.cookies.set(UTM_TOUCH_COOKIE, change.action === 'set' ? change.value : '', {
    httpOnly: true,
    maxAge: change.action === 'set' ? UTM_TOUCH_MAX_AGE_SECONDS : 0,
    path: '/',
    sameSite: 'lax',
    secure: request.nextUrl.protocol === 'https:'
  })
  return response
}
