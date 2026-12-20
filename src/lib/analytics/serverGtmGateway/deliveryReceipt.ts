import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto'
import { z } from 'zod'
import { catalogClient } from '../../ai-catalog/catalogClient'

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const eventName = /^[a-zA-Z][a-zA-Z0-9_]{0,39}$/
export const receiptHeader = 'x-utekos-receipt'

function signature(body: string, secret: string) {
  return createHmac('sha256', secret).update('utekos:sgtm:receipt:v1:' + body).digest('hex')
}

// A per-request capability. Neither the cron credential nor a static key leaves Vercel.
export function issueReceipt(secret = process.env.CRON_SECRET, now = Date.now()) {
  if (!secret) return null
  const bridgeId = randomUUID()
  const body = bridgeId + '.' + Math.floor(now / 1000)
  return { bridgeId, token: body + '.' + signature(body, secret) }
}

export function verifyReceipt(token: string | null, secret = process.env.CRON_SECRET, now = Date.now()) {
  if (!secret || !token || token.length !== 112) return null
  const [id, ts, mac] = token.split('.')
  if (!uuid.test(id) || !/^\d{10}$/.test(ts) || !/^[a-f0-9]{64}$/.test(mac)) return null
  const age = Math.floor(now / 1000) - Number(ts)
  if (age < -15 || age > 300) return null
  const expected = signature(id + '.' + ts, secret)
  return timingSafeEqual(Buffer.from(mac), Buffer.from(expected)) ? id : null
}

export const tagReceipt = z.object({
  eventId: z.string().max(64).transform(value => uuid.test(value) ? value.toLowerCase() : null),
  eventName: z.string().regex(eventName),
  status: z.string().max(32).transform(value => {
    const status = value.toLowerCase()
    return ['success', 'failure', 'timeout', 'exception', 'missing'].includes(status) ? status : 'unknown'
  }),
  durationMs: z.number().int().min(0).max(600_000)
}).strict()

// Only project canonical IDs and names. Never retain a URL, body, cookie or click ID.
// For opaque FPS paths and batches the container can still report each event independently.
export function inboundEvent(url: URL, body?: ArrayBuffer) {
  if (body && body.byteLength > 65536) return null
  try {
    const raw = body ? new TextDecoder().decode(body).trim() : ''
    if (raw.includes('\n') || raw.startsWith('[')) return null
    const json = raw.startsWith('{') ? JSON.parse(raw) : null
    const fields = new URLSearchParams(json ? '' : raw)
    const field = (key: string) => json?.[key] ?? fields.get(key) ?? url.searchParams.get(key)
    const id = field('event_id') ?? field('ep.event_id')
    const name = field('event_name') ?? field('en') ?? field('event')
    if (typeof id !== 'string' || !uuid.test(id) || typeof name !== 'string' || !eventName.test(name)) return null
    const expected = (url.pathname === '/data' && ['page_view', 'add_to_cart', 'begin_checkout'].includes(name)) ||
      (url.pathname.endsWith('/collect') && name !== 'view_item' && field('tid') === 'G-FCES3L0M9M')
    return { id: id.toLowerCase(), name, expected }
  } catch {
    return null
  }
}

export type TraceLink = {
  bridgeId: string
  event: ReturnType<typeof inboundEvent>
}

export async function recordTraceLink(link: TraceLink, trace: string | undefined, status: number) {
  try {
    const { error } = await catalogClient().rpc('record_utekos_sgtm_link', {
      p_bridge: link.bridgeId, p_trace: trace ?? null, p_status: status,
      p_event: link.event?.id ?? null, p_name: link.event?.name ?? null,
      p_expected: link.event?.expected ?? false
    }).abortSignal(AbortSignal.timeout(4000))
    if (!error) return
  } catch {
    // Do not log a request, response, token or event ID.
  }
  console.error('sgtm.trace_link.failed')
}
