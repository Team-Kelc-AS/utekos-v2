/* eslint-disable @typescript-eslint/no-require-imports */
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadTypeScript } = require('./load-typescript.cjs');

function harness() {
  const callbacks = [];
  const tracked = [];
  const subject = loadTypeScript('lib/tracking/vercelCommerceEvents.ts', {
    mocks: {
      '@vercel/analytics/server': { track: async (...args) => tracked.push(args) },
      'next/server': { after: callback => callbacks.push(callback) },
      'node:net': require('node:net'),
    },
    globals: { Buffer, TextEncoder },
  });
  return { ...subject, callbacks, tracked };
}

const EVENT_ID = 'f347309b-4727-4826-866b-e5584105527a';

function body(name, analytics = 'granted') {
  return Buffer.from(JSON.stringify({
    event_name: name,
    event_id: EVENT_ID,
    consent: { analytics },
    custom_data: { currency: 'NOK', value: 845, customer_email: 'private@example.test' },
  }));
}

test('a campaign touch adds one partner funnel step with only the source and campaign labels', async () => {
  const subject = harness();
  const touch = new URLSearchParams({ utm_source: 'NBCC', utm_medium: 'email', utm_campaign: '🚐 MedlemsNytt –  Desember 2026' }).toString();
  const request = new Request('https://utekos.no/api/events/add-to-cart', { headers: {
    'user-agent': 'Fixture browser', cookie: `private=session; utekos_utm_v1=${encodeURIComponent(touch)}`,
  } });
  subject.scheduleVercelCommerceEvent('/api/events/add-to-cart', 202, body('add_to_cart'), request, '192.0.2.10');
  subject.scheduleVercelCommerceEvent('/api/events/begin-checkout', 202, body('begin_checkout'), request, '192.0.2.10');
  subject.scheduleVercelCommerceEvent('/api/events/add-to-cart', 200, body('add_to_cart'), request);
  subject.scheduleVercelCommerceEvent('/api/events/add-to-cart', 202, body('add_to_cart', 'denied'), request);
  for (const callback of subject.callbacks) await callback();
  assert.deepEqual(subject.tracked.map(call => call[0]), ['add_to_cart', 'campaign_add_to_cart', 'campaign_first_add_to_cart', 'begin_checkout', 'campaign_begin_checkout', 'campaign_first_begin_checkout']);
  const funnel = subject.tracked.filter(call => call[0].startsWith('campaign_'));
  for (const call of funnel) {
    assert.deepEqual(JSON.parse(JSON.stringify(call[1])), { utm_source: 'NBCC', utm_campaign: '🚐 MedlemsNytt –  Desember 2026' });
  }
  // First and last way in are reported separately when they differ.
  const both = harness();
  const cookie = new URLSearchParams({ f_utm_source: 'NBCC', f_utm_campaign: 'Desember', f_at: '2026-12-01T10:00:00.000Z', l_utm_source: 'fb', l_utm_campaign: '1202', l_at: '2026-12-03T10:00:00.000Z' }).toString();
  both.scheduleVercelCommerceEvent('/api/events/add-to-cart', 202, body('add_to_cart'), new Request('https://utekos.no/api/events/add-to-cart', { headers: { cookie: `utekos_utm_v2=${encodeURIComponent(cookie)}` } }));
  for (const callback of both.callbacks) await callback();
  assert.deepEqual(both.tracked.slice(1).map(call => [call[0], JSON.parse(JSON.stringify(call[1]))]), [
    ['campaign_add_to_cart', { utm_source: 'fb', utm_campaign: '1202' }],
    ['campaign_first_add_to_cart', { utm_source: 'NBCC', utm_campaign: 'Desember' }],
  ]);
  for (const call of subject.tracked) {
    assert.equal(call[2].headers.cookie, undefined);
    assert.equal(JSON.stringify(call).includes('email'), false);
  }
});

test('accepted add_to_cart and begin_checkout create only consented, minimal Vercel events', async () => {
  const subject = harness();
  const request = new Request('https://utekos.no/api/events/add-to-cart', { headers: {
    'user-agent': 'Fixture browser', cookie: 'private=session', 'x-forwarded-for': '203.0.113.200',
  } });
  subject.scheduleVercelCommerceEvent('/api/events/add-to-cart', 202, body('add_to_cart'), request, '192.0.2.10');
  subject.scheduleVercelCommerceEvent('/api/events/begin-checkout', 202, body('begin_checkout'), request, '192.0.2.10');
  subject.scheduleVercelCommerceEvent('/api/events/add-to-cart', 200, body('add_to_cart'), request);
  subject.scheduleVercelCommerceEvent('/api/events/add-to-cart', 202, body('add_to_cart', 'denied'), request);
  subject.scheduleVercelCommerceEvent('/api/events/add-to-cart', 202, body('begin_checkout'), request);
  subject.scheduleVercelCommerceEvent('/api/events/add-to-cart', 202, Buffer.from('not json'), request);
  assert.equal(subject.callbacks.length, 2);
  for (const callback of subject.callbacks) await callback();
  assert.deepEqual(subject.tracked.map(call => call[0]), ['add_to_cart', 'begin_checkout']);
  for (const call of subject.tracked) {
    assert.deepEqual(JSON.parse(JSON.stringify(call[1])), { currency: 'NOK', value: 845, event_id: EVENT_ID });
    assert.equal(call[2].headers.cookie, undefined);
    assert.equal(call[2].headers['x-forwarded-for'], '192.0.2.10');
    assert.equal(JSON.stringify(call).includes('private@example.test'), false);
  }
});
