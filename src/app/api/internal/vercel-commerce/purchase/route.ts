import { track } from '@vercel/analytics/server'
import { z } from 'zod'
import { projectionError, projectionReceipt, readBackendProjection } from '@/lib/tracking/backendProjection'
import { CAMPAIGN_FUNNEL_EVENTS, FIRST_TOUCH_FUNNEL_EVENTS, campaignFunnelProperties, utmValue } from '@/lib/analytics/utmTouch'

const AUDIENCE = 'https://utekos.no/api/internal/vercel-commerce/purchase'

const purchaseProjectionSchema = z.strictObject({
  event_id: z.uuid(),
  currency: z.string().regex(/^[A-Z]{3}$/),
  value: z.number().finite().nonnegative(),
  // The order's first-party UTM attributes, read by the backend.
  utm_source: z.string().refine(value => utmValue(value) === value).optional(),
  utm_campaign: z.string().refine(value => utmValue(value) === value).optional(),
  first_utm_source: z.string().refine(value => utmValue(value) === value).optional(),
  first_utm_campaign: z.string().refine(value => utmValue(value) === value).optional()
})

export async function POST(request: Request): Promise<Response> {
  const received = await readBackendProjection(request, AUDIENCE)
  if ('error' in received) return received.error
  const parsed = purchaseProjectionSchema.safeParse(received.payload)
  if (!parsed.success) return projectionError(400, 'invalid_event')

  const options = { headers: { 'user-agent': 'Utekos paid-order projection' } }
  await track('purchase', {
    event_id: parsed.data.event_id,
    currency: parsed.data.currency,
    value: parsed.data.value
  }, options)
  const steps = [
    { name: CAMPAIGN_FUNNEL_EVENTS.purchase, data: campaignFunnelProperties(parsed.data) },
    {
      name: FIRST_TOUCH_FUNNEL_EVENTS.purchase,
      data: campaignFunnelProperties({
        utm_source: parsed.data.first_utm_source,
        utm_campaign: parsed.data.first_utm_campaign
      })
    }
  ]
  for (const step of steps) {
    if (!step.data) continue
    try {
      await track(step.name, step.data, options)
    } catch {
      console.error('vercel_campaign_funnel_projection_failed', { event: step.name })
    }
  }

  return projectionReceipt(parsed.data.event_id)
}
