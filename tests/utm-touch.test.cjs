/* eslint-disable @typescript-eslint/no-require-imports */
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadTypeScript } = require('./load-typescript.cjs');

const utm = loadTypeScript('lib/analytics/utmTouch.ts');
const granted = { analytics: 'granted', marketing: 'granted' };
const denied = { analytics: 'denied', marketing: 'denied' };
// The exact NBCC newsletter destination from Mailmojo, December 2026.
const newsletter = new URL('https://utekos.no/?utm_campaign=%F0%9F%9A%90+MedlemsNytt+%E2%80%93++Desember+2026&utm_source=NBCC+Haugaland+og+Sunnhordland+%E2%80%93+MedlemsNytt&utm_medium=email&discount=NBCC128');
const plain = value => JSON.parse(JSON.stringify(value));

test('the NBCC newsletter link becomes one decoded campaign touch without the discount code', () => {
  assert.deepEqual(plain(utm.readUtmTouch(newsletter.searchParams)), {
    utm_source: 'NBCC Haugaland og Sunnhordland – MedlemsNytt',
    utm_medium: 'email',
    utm_campaign: '🚐 MedlemsNytt –  Desember 2026',
  });
  const change = utm.resolveUtmTouchCookieChange(newsletter, undefined, granted);
  assert.equal(change.action, 'set');
  assert.equal(change.value.includes('NBCC128'), false);
  assert.deepEqual(plain(utm.parseUtmTouchCookie(change.value)), plain(utm.readUtmTouch(newsletter.searchParams)));
});

test('labels that are empty, oversized, control characters or e-mail addresses are never stored', () => {
  const url = new URL('https://utekos.no/');
  url.searchParams.set('utm_source', '   ');
  url.searchParams.set('utm_medium', 'x'.repeat(201));
  url.searchParams.set('utm_term', 'medlem@example.test');
  url.searchParams.set('utm_content', 'line\nbreak');
  assert.equal(utm.readUtmTouch(url.searchParams), undefined);
  assert.equal(utm.resolveUtmTouchCookieChange(url, undefined, granted), null);
});

test('a new touch replaces the old one; unrelated visits keep it; paid clicks or withdrawn purposes clear it', () => {
  const existing = utm.serializeUtmTouch({ utm_source: 'old', utm_campaign: 'old' });
  assert.equal(utm.resolveUtmTouchCookieChange(new URL('https://utekos.no/produkter'), existing, granted), null);
  assert.deepEqual(plain(utm.resolveUtmTouchCookieChange(new URL('https://utekos.no/?fbclid=fixture'), existing, granted)), { action: 'clear' });
  assert.equal(utm.resolveUtmTouchCookieChange(new URL('https://utekos.no/?fbclid=fixture'), undefined, granted), null);
  assert.equal(utm.resolveUtmTouchCookieChange(new URL('https://utekos.no/?gclid=a&utm_source=google&utm_medium=cpc'), existing, granted).action, 'set');
  assert.deepEqual(plain(utm.resolveUtmTouchCookieChange(newsletter, existing, denied)), { action: 'clear' });
  assert.equal(utm.resolveUtmTouchCookieChange(newsletter, undefined, denied), null);
  assert.equal(utm.resolveUtmTouchCookieChange(newsletter, undefined, { analytics: 'granted', marketing: 'denied' }).action, 'set');
});

test('Shopify receives every UTM key so a stale label cannot be mixed into the current touch', () => {
  const attributes = utm.utmTouchToShopifyAttributes({ utm_source: 'NBCC', utm_campaign: 'Desember' }, granted);
  assert.deepEqual(plain(attributes), [
    { key: 'utm_source', value: 'NBCC' },
    { key: 'utm_medium', value: '' },
    { key: 'utm_campaign', value: 'Desember' },
    { key: 'utm_content', value: '' },
    { key: 'utm_term', value: '' },
  ]);
  assert.ok(utm.utmTouchToShopifyAttributes({ utm_source: 'NBCC' }, denied).every(attribute => attribute.value === ''));
  assert.ok(utm.utmTouchToShopifyAttributes(undefined, granted).every(attribute => attribute.value === ''));
});

test('the cookie header reader decodes Next cookie encoding and rejects tampered values', () => {
  const value = utm.serializeUtmTouch(utm.readUtmTouch(newsletter.searchParams));
  const header = `other=1; ${utm.UTM_TOUCH_COOKIE}=${encodeURIComponent(value)}; last=2`;
  assert.equal(utm.readUtmTouchFromCookieHeader(header).utm_campaign, '🚐 MedlemsNytt –  Desember 2026');
  assert.equal(utm.readUtmTouchFromCookieHeader(`${utm.UTM_TOUCH_COOKIE}=%E0%A4%A`), undefined);
  assert.equal(utm.readUtmTouchFromCookieHeader(`${utm.UTM_TOUCH_COOKIE}=${'a'.repeat(1501)}`), undefined);
  assert.equal(utm.readUtmTouchFromCookieHeader(`${utm.UTM_TOUCH_COOKIE}=utm_term%3Dmedlem%40example.test`), undefined);
  assert.equal(utm.readUtmTouchFromCookieHeader(''), undefined);
});

test('Web Analytics keeps only validated UTM labels in the page URL', () => {
  assert.equal(
    utm.withUtmQueryOnly('https://utekos.no/produkter?fbclid=x&utm_medium=email&discount=NBCC128&utm_source=NBCC&utm_term=a%40b.no#top'),
    'https://utekos.no/produkter?utm_source=NBCC&utm_medium=email',
  );
  assert.equal(utm.withUtmQueryOnly('https://utekos.no/?gclid=x'), 'https://utekos.no/');
  assert.equal(utm.withUtmQueryOnly('not a url'), '');
});
