import { catalogClient } from '@/lib/ai-catalog/catalogClient'
import { receiptHeader, tagReceipt, verifyReceipt } from '@/lib/analytics/serverGtmGateway/deliveryReceipt'

function respond(status: number) {
  return new Response(null, { status, headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(request: Request) {
  const bridge = verifyReceipt(request.headers.get(receiptHeader))
  if (!bridge) return respond(401)
  if (Number(request.headers.get('content-length')) > 2048) return respond(413)
  const reader = request.body?.getReader()
  if (!reader) return respond(400)
  let payload: unknown
  try {
    let raw = ''
    let bytes = 0
    const decoder = new TextDecoder()
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      bytes += value.length
      if (bytes > 2048) {
        await reader.cancel()
        return respond(413)
      }
      raw += decoder.decode(value, { stream: true })
    }
    payload = JSON.parse(raw + decoder.decode())
  } catch {
    return respond(400)
  }
  const result = tagReceipt.safeParse(payload)
  if (!result.success) return respond(400)
  const { eventId, eventName, status, durationMs } = result.data
  try {
    const { error } = await catalogClient().rpc('record_utekos_sgtm_tag', {
      p_bridge: bridge, p_event: eventId, p_name: eventName, p_status: status, p_ms: durationMs
    }).abortSignal(AbortSignal.timeout(3500))
    if (!error) return respond(204)
  } catch {
    // Only emit the operation name.
  }
  console.error('sgtm.receipt.persist_failed')
  return respond(503)
}
