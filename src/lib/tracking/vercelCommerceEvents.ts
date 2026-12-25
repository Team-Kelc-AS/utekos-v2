import 'server-only'

import { track } from '@vercel/analytics/server'
import { after } from 'next/server'
import { isAutomatedVisit } from '@/lib/analytics/serverGtmGateway/automatedMeasurement'
import {
  CAMPAIGN_FUNNEL_EVENTS,
  FIRST_TOUCH_FUNNEL_EVENTS,
  campaignFunnelProperties,
  readUtmTouchesFromCookieHeader
} from '@/lib/analytics/utmTouch'
import {
  interactionEventName,
  vercelEventId,
  vercelInteractionEvent,
  type VercelEvent
} from './vercelInteractionEvents'

const commerceEvents = {
  '/api/events/add-to-cart': 'add_to_cart',
  '/api/events/begin-checkout': 'begin_checkout'
} as const

type CommerceOperation = keyof typeof commerceEvents

function isCommerceOperation(value: string): value is CommerceOperation {
  return Object.hasOwn(commerceEvents, value)
}

export function acceptedVercelCommerceEvent(
  operation: string,
  status: number,
  body: Uint8Array
): {
  name: 'add_to_cart' | 'begin_checkout'
  data: { currency: string; value: number; event_id?: string }
} | null {
  if (status !== 202 || !isCommerceOperation(operation)) return null

  let payload: unknown
  try {
    payload = JSON.parse(Buffer.from(body).toString('utf8'))
  } catch {
    return null
  }

  if (typeof payload !== 'object' || payload === null) return null
  const event = payload as Record<string, unknown>
  if (event.event_name !== commerceEvents[operation]) return null
  const consent = event.consent
  if (typeof consent !== 'object' || consent === null ||
      (consent as Record<string, unknown>).analytics !== 'granted') return null
  const customData = event.custom_data
  if (typeof customData !== 'object' || customData === null) return null
  const { currency, value } = customData as Record<string, unknown>
  if (typeof currency !== 'string' || !/^[A-Z]{3}$/.test(currency) ||
      typeof value !== 'number' || !Number.isFinite(value) || value < 0) return null

  return { name: commerceEvents[operation], data: { currency, value, ...vercelEventId(event) } }
}

/** Everything but the cart and checkout steps; those keep their own rules above. */
export function acceptedVercelInteractionEvent(
  operation: string,
  status: number,
  body: Uint8Array
): VercelEvent | null {
  const name = interactionEventName(operation)
  // 202 is a new event; 200 is one our own log already has.
  if (!name || status !== 202) return null
  try {
    return vercelInteractionEvent(name, JSON.parse(Buffer.from(body).toString('utf8')))
  } catch {
    return null
  }
}

/**
 * Bots and Meta's own network never count as visitors here. Runs after the
 * response, so Vercel can never delay or lose the event itself.
 */
export function scheduleVercelInteractionEvent(
  event: VercelEvent | null,
  userAgent: string | null,
  clientIpAddress?: string
): void {
  if (!event || isAutomatedVisit(userAgent, clientIpAddress ?? null)) return
  const headers = {
    'user-agent': userAgent ?? undefined,
    'x-forwarded-for': clientIpAddress
  }
  try {
    after(async () => {
      try {
        await track(event.name, event.data, { headers })
      } catch {
        console.error('vercel_interaction_event_projection_failed', { event: event.name })
      }
    })
  } catch {
    console.error('vercel_interaction_event_schedule_failed', { event: event.name })
  }
}

export function scheduleVercelCommerceEvent(
  operation: string,
  status: number,
  body: Uint8Array,
  request: Request,
  clientIpAddress?: string
): void {
  const event = acceptedVercelCommerceEvent(operation, status, body)
  if (!event) {
    scheduleVercelInteractionEvent(
      acceptedVercelInteractionEvent(operation, status, body),
      request.headers.get('user-agent'),
      clientIpAddress
    )
    return
  }

  // Analytics consent was verified above. Only the partner (utm_source) and
  // mailing (utm_campaign) labels leave the first-party touch; never the cookie.
  const touches = readUtmTouchesFromCookieHeader(request.headers.get('cookie'))
  const steps = [
    { name: CAMPAIGN_FUNNEL_EVENTS[event.name], data: campaignFunnelProperties(touches?.last.labels) },
    { name: FIRST_TOUCH_FUNNEL_EVENTS[event.name], data: campaignFunnelProperties(touches?.first.labels) }
  ]
  const headers = {
    'user-agent': request.headers.get('user-agent') ?? undefined,
    'x-forwarded-for': clientIpAddress
  }

  try {
    after(async () => {
      try {
        // Only the value, currency and event ID leave the canonical payload.
        await track(event.name, event.data, { headers })
      } catch {
        console.error('vercel_commerce_event_projection_failed', { event: event.name })
      }
      for (const step of steps) {
        if (!step.data) continue
        try {
          await track(step.name, step.data, { headers })
        } catch {
          console.error('vercel_campaign_funnel_projection_failed', { event: step.name })
        }
      }
    })
  } catch {
    console.error('vercel_commerce_event_schedule_failed', { event: event.name })
  }
}
