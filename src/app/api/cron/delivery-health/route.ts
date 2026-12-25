import { timingSafeEqual } from 'node:crypto'
import { z } from 'zod'
import { catalogClient } from '@/lib/ai-catalog/catalogClient'
import { productionMetric } from '@/lib/observability/productionMetric'

const transitions = z.array(z.object({
  platform: z.string().regex(/^[a-z0-9_]+$/),
  issue: z.string().regex(/^[a-z0-9_]+$/),
  state: z.enum(['open', 'resolved']),
  occurrences: z.number().int().nonnegative()
}))

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  const token = Buffer.from(request.headers.get('authorization') ?? '')
  const expected = Buffer.from('Bearer ' + secret)
  if (!secret || token.length !== expected.length || !timingSafeEqual(token, expected)) {
    return new Response(null, { status: 401 })
  }
  try {
    const { data, error } = await catalogClient().rpc('check_utekos_delivery_health')
      .abortSignal(AbortSignal.timeout(20000))
    if (error) throw error
    const { changes, openCount } = z.object({
      changes: transitions, openCount: z.number().int().nonnegative()
    }).parse(data)
    for (const change of changes) {
      const { state, platform, issue } = change
      if (state === 'open') console.error('delivery.alert.open', change)
      else console.info('delivery.alert.resolved', change)
      productionMetric('delivery.alert.count', 1, { state, platform, issue })
    }
    productionMetric('delivery.health.check.count', 1, { status: 'ok' })
    // Vercel Alerts observes 207 while incidents are open and 5xx on monitor errors.
    return Response.json({ changes, openCount }, {
      status: openCount ? 207 : 200, headers: { 'Cache-Control': 'no-store' }
    })
  } catch {
    console.error('delivery.health.check.failed')
    productionMetric('delivery.health.check.count', 1, { status: 'error' })
    return Response.json({ error: 'check_failed' }, { status: 503 })
  }
}
