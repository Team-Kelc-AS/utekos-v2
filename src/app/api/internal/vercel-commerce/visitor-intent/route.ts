import { track } from '@vercel/analytics/server'
import { z } from 'zod'
import { projectionError, projectionReceipt, readBackendProjection } from '@/lib/tracking/backendProjection'
import { pageTypeFromUrl } from '@/lib/tracking/pageType'

const AUDIENCE = 'https://utekos.no/api/internal/vercel-commerce/visitor-intent'

const visitorIntentProjectionSchema = z.strictObject({
  event_id: z.uuid(),
  // The same groups the backend's own visitor metrics use.
  points_bucket: z.enum(['0-2', '3', '4', '5+']),
  visit_bucket: z.enum(['unknown', '1', '2', '3+']),
  page_url: z.url().max(2048).optional(),
  // Only passed on as request headers, so Vercel counts the same visitor.
  user_agent: z.string().max(1024).optional(),
  client_ip_address: z.union([z.ipv4(), z.ipv6()]).optional()
})

export async function POST(request: Request): Promise<Response> {
  const received = await readBackendProjection(request, AUDIENCE)
  if ('error' in received) return received.error
  const parsed = visitorIntentProjectionSchema.safeParse(received.payload)
  if (!parsed.success) return projectionError(400, 'invalid_event')

  const { event_id, points_bucket, visit_bucket, page_url, user_agent, client_ip_address } = parsed.data
  const pageType = pageTypeFromUrl(page_url)
  await track('visitor_intent', {
    event_id,
    ...(pageType && { page_type: pageType }),
    points_bucket,
    visit_bucket
  }, {
    headers: { 'user-agent': user_agent, 'x-forwarded-for': client_ip_address }
  })
  return projectionReceipt(event_id)
}
