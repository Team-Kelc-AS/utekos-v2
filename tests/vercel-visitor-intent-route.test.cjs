/* eslint-disable @typescript-eslint/no-require-imports */
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadTypeScript } = require('./load-typescript.cjs');

const EVENT_ID = 'f347309b-4727-4826-866b-e5584105527a';
const ENDPOINT = 'https://utekos.no/api/internal/vercel-commerce/visitor-intent';
const signal = {
  event_id: EVENT_ID, points_bucket: '5+', visit_bucket: '2',
  page_url: 'https://utekos.no/produkter/utekos-techdown', user_agent: 'Fixture browser', client_ip_address: '192.0.2.10',
};

function harness({ validToken = true } = {}) {
  const checks = [], tracked = [];
  const subject = loadTypeScript('app/api/internal/vercel-commerce/visitor-intent/route.ts', {
    mocks: {
      '@vercel/analytics/server': { track: async (...args) => tracked.push(args) },
      '@vercel/oidc': { verifyVercelOidcToken: async (...args) => {
        checks.push(args);
        if (!validToken) throw new Error('invalid signature');
      } },
      './environment': {
        productionTrackingEnabled: () => true,
        isTrackingOrigin: url => new URL(url).origin === 'https://utekos.no',
      },
    },
    globals: { Request, Response, Headers, TextEncoder },
  });
  return { ...subject, checks, tracked };
}

const request = body => new Request(ENDPOINT, {
  method: 'POST',
  headers: { authorization: 'Bearer signed', 'content-type': 'application/json' },
  body: JSON.stringify(body),
});

test('a new warm visitor is one event with groups, linked to the visitor by headers only', async () => {
  const subject = harness();
  const result = await subject.POST(request(signal));
  assert.equal(result.status, 202);
  assert.deepEqual(await result.json(), { event_id: EVENT_ID, status: 'submitted_unverified' });
  assert.equal(subject.checks[0][1].audience, ENDPOINT);
  assert.deepEqual(JSON.parse(JSON.stringify(subject.tracked)), [[
    'visitor_intent',
    { event_id: EVENT_ID, page_type: 'product', points_bucket: '5+', visit_bucket: '2' },
    { headers: { 'user-agent': 'Fixture browser', 'x-forwarded-for': '192.0.2.10' } },
  ]]);
});

test('other callers and unknown fields are refused', async () => {
  const invalid = harness({ validToken: false });
  assert.equal((await invalid.POST(request(signal))).status, 401);
  const extra = harness();
  assert.equal((await extra.POST(request({ ...signal, email: 'private@example.test' }))).status, 400);
  assert.equal((await extra.POST(request({ ...signal, points_bucket: '7' }))).status, 400);
  assert.equal(invalid.tracked.length + extra.tracked.length, 0);
});
