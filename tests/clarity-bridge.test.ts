import test from 'node:test'
import assert from 'node:assert/strict'
import {
  CLARITY_CHECKOUT_TAG,
  CLARITY_META_EVENT_NAMES,
  clarityCallsFor,
  createClarityBridge,
  type ClarityTarget,
} from '../src/lib/tracking/clarityBridge'

const granted = { analytics: 'granted' }
const externalId = 'anon_3f2b8c1e-4d5a-4b6c-8d7e-9f0a1b2c3d4e'

function harness(withClarity = true) {
  const calls: unknown[][] = []
  const target: ClarityTarget = withClarity ? { clarity: (...args: unknown[]) => { calls.push(args) } } : {}
  const timers: (() => void)[] = []
  let clock = 0
  const mirror = createClarityBridge(() => target, run => { timers.push(run) }, () => clock)
  return {
    calls, target, mirror, timers,
    tick(ms: number) { clock += ms; const due = timers.splice(0); due.forEach(run => run()) },
  }
}

test('sends Meta event names with the utekos_ prefix', () => {
  const { calls, mirror } = harness()
  mirror({ event_name: 'view_item', event_id: 'e1', consent: granted })
  mirror({ event_name: 'variant_select', event_id: 'e2', consent: granted })
  mirror({ event_name: 'size_guide_view', event_id: 'e3', consent: granted })
  assert.deepEqual(calls, [
    ['event', 'utekos_ViewContent'],
    ['event', 'utekos_VariantSelect'],
    ['event', 'utekos_SizeGuideView'],
  ])
})

test('tags begin_checkout with its event ID before the InitiateCheckout event', () => {
  assert.deepEqual(clarityCallsFor({ event_name: 'begin_checkout', event_id: 'bc-1', consent: granted }), [
    ['set', CLARITY_CHECKOUT_TAG, 'bc-1'],
    ['event', 'utekos_InitiateCheckout'],
  ])
})

test('identifies page views with the pseudonymous external ID only', () => {
  assert.deepEqual(clarityCallsFor({ event_name: 'page_view', event_id: 'p', consent: granted, external_id: externalId }), [
    ['identify', externalId],
  ])
  assert.deepEqual(clarityCallsFor({ event_name: 'page_view', event_id: 'p', consent: granted, external_id: 'person@example.com' }), [])
  assert.deepEqual(clarityCallsFor({ event_name: 'page_view', event_id: 'p', consent: granted }), [])
})

test('sends nothing without analytics consent or for unmapped events', () => {
  assert.deepEqual(clarityCallsFor({ event_name: 'add_to_cart', event_id: 'a', consent: { analytics: 'denied' } }), [])
  assert.deepEqual(clarityCallsFor({ event_name: 'view_promotion', event_id: 'v', consent: granted }), [])
  assert.equal(Object.values(CLARITY_META_EVENT_NAMES).includes('PageView' as never), false)
})

test('queues until Clarity loads, without defining window.clarity', () => {
  const h = harness(false)
  h.mirror({ event_name: 'add_to_cart', event_id: 'a', consent: granted })
  assert.equal('clarity' in h.target, false)
  assert.equal(h.timers.length, 1)
  h.target.clarity = (...args: unknown[]) => { h.calls.push(args) }
  h.tick(500)
  assert.deepEqual(h.calls, [['event', 'utekos_AddToCart']])
})

test('drops queued calls when Clarity never loads, and survives a throwing Clarity', () => {
  const h = harness(false)
  h.mirror({ event_name: 'add_to_cart', event_id: 'a', consent: granted })
  for (let i = 0; i < 40; i++) h.tick(500)
  assert.equal(h.timers.length, 0)
  const thrower = createClarityBridge(() => ({ clarity: () => { throw new Error('boom') } }), () => {}, () => 0)
  assert.equal(thrower({ event_name: 'add_to_cart', event_id: 'a', consent: granted }), 1)
})
