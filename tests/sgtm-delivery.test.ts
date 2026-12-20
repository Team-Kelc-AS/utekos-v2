import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import {
  inboundEvent, issueReceipt, receiptHeader, tagReceipt, verifyReceipt
} from '../src/lib/analytics/serverGtmGateway/deliveryReceipt'
import { proxyServerGtmRequest } from '../src/lib/analytics/serverGtmGateway/proxyServerGtmRequest'
import { POST } from '../src/app/api/sgtm/receipt/route'
import { GET } from '../src/app/api/cron/delivery-health/route'

const now = 1797771177000
const key = randomUUID()
const id = randomUUID()
const raw = JSON.stringify({ event_id: id, event_name: 'page_view', user_data: { email: 'redact' } })
const url = new URL('https://edge.utekos.no/data')

test('receipt capabilities expire and reject tampering', () => {
  const cap = issueReceipt(key, now)!
  assert.equal(verifyReceipt(cap.token, key, now), cap.bridgeId)
  assert.equal(verifyReceipt(cap.token, 'other', now), null)
  assert.equal(verifyReceipt(cap.token, key, now + 301000), null)
  assert.equal(verifyReceipt(cap.token, key, now - 20000), null)
  assert.equal(verifyReceipt(cap.token.replace(cap.bridgeId, randomUUID()), key, now), null)
  assert.equal(issueReceipt(''), null)
})

test('project UUID and event name only, ignore batches and blocked events', () => {
  const body = (s: string) => new TextEncoder().encode(s).buffer
  assert.deepEqual(inboundEvent(url, body(raw)), { id, name: 'page_view', expected: true })
  assert.equal(inboundEvent(url, body(raw.replace(id, 'private'))), null)
  assert.equal(inboundEvent(url, body(raw + '\n' + raw)), null)
  assert.equal(inboundEvent(url, body('x'.repeat(65537))), null)
  assert.deepEqual(inboundEvent(new URL('https://edge.utekos.no/g/collect?tid=G-FCES3L0M9M&en=view_item&ep.event_id=' + id)),
    { id, name: 'view_item', expected: false })
  assert.equal(inboundEvent(url, body('{')), null)
})

test('no unknown properties or arbitrary status labels in callback', () => {
  const payload = { eventId: 'external-id', eventName: 'page_view', durationMs: 21, status: 'SUCCESS' }
  assert.deepEqual(tagReceipt.parse(payload), { ...payload, eventId: null, status: 'success' })
  assert.equal(tagReceipt.parse({ ...payload, status: '200' }).status, 'unknown')
  assert.equal(tagReceipt.safeParse({ ...payload, email: 'redact' }).success, false)
})

test('proxy overwrites forged proof, returns none, and preserves body and trace', async () => {
  const before = process.env.CRON_SECRET
  process.env.CRON_SECRET = key
  try {
    let bridge: string | null = null
    let observed: unknown
    const trace = randomUUID()
    const response = await proxyServerGtmRequest(
      new Request('https://utekos.no/__sgtm/data', {
        method: 'POST', body: raw, headers: { [receiptHeader]: 'forged' }
      }), { params: Promise.resolve({ path: ['data'] }) },
      async (_, init) => {
        const proof = new Headers(init?.headers).get(receiptHeader)!
        bridge = verifyReceipt(proof)
        assert.equal(new TextDecoder().decode(init?.body as ArrayBuffer), raw)
        return new Response(null, { status: 204, headers: { [receiptHeader]: proof, 'trace-id': trace } })
      }, () => {}, (obs, link) => { observed = [obs.stape_trace_id, link] }
    )
    assert.ok(bridge)
    assert.equal(response.status, 204)
    assert.equal(response.headers.has(receiptHeader), false)
    assert.deepEqual(observed, [trace, { bridgeId: bridge, event: { id, name: 'page_view', expected: true } }])
    const post = (body: string, proof: string) => POST(new Request(url, {
      method: 'POST', body, headers: { [receiptHeader]: proof }
    }))
    assert.equal((await post(raw, 'forged')).status, 401)
    assert.equal((await post(raw, issueReceipt()!.token)).status, 400)
    assert.equal((await post('X'.repeat(2049), issueReceipt()!.token)).status, 413)
    assert.equal((await GET(new Request(url))).status, 401)
  } finally {
    if (before === undefined) delete process.env.CRON_SECRET
    else process.env.CRON_SECRET = before
  }
})
