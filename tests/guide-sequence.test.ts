import assert from 'node:assert/strict'
import test from 'node:test'
import { guideSequence } from '../src/lib/tracking/guideSequence'

const guide = {
  event_name: 'size_guide_view', event_time: '2026-12-26T00:00:00Z', page_view_id: 'p',
  page_url: 'https://utekos.no/produkter/test', consent: { analytics: 'granted', marketing: 'granted' }
}
const variant = { ...guide, event_name: 'variant_select', event_time: '2026-12-26T00:00:01Z' }

test('same product and page only, once even after a second opening', () => {
  const step = guideSequence()
  assert.equal(step(variant, 'a'), false)
  step(guide, 'a')
  assert.equal(step(variant, 'b'), false)
  assert.equal(step({ ...variant, page_view_id: 'q' }, 'a'), false)
  assert.equal(step({ ...variant, event_time: '2026-12-25T23:59:59Z' }, 'a'), false)
  assert.equal(step(variant, 'a'), true)
  step(guide, 'a')
  assert.equal(step(variant, 'a'), false)
})
test('cart or checkout before or after opening excludes a page', () => {
  for (const event_name of ['view_cart','add_to_cart','remove_from_cart','begin_checkout']) {
    for (const after of [true, false]) {
      const step = guideSequence()
      if (after) step(guide, 'a')
      step({ ...guide, event_name })
      if (!after) step(guide, 'a')
      assert.equal(step(variant, 'a'), false)
    }
  }
})
test('a consent change, help page or missing product never qualifies', () => {
  const step = guideSequence()
  step({ ...guide, page_url: 'https://utekos.no/handlehjelp/storrelsesguide' }, 'a')
  step(guide)
  assert.equal(step(variant, 'a'), false)
  step(guide, 'a')
  assert.equal(step({ ...variant, consent: { analytics: 'granted', marketing: 'denied' } }, 'a'), false)
  assert.equal(step(variant, 'a'), false)
})
