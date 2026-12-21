/* eslint-disable @typescript-eslint/no-require-imports */
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadTypeScript } = require('./load-typescript.cjs');

const utm = loadTypeScript('lib/analytics/utmTouch.ts');
const granted = { analytics: 'granted', marketing: 'granted' };
const denied = { analytics: 'denied', marketing: 'denied' };
// The exact NBCC newsletter destination from Mailmojo, December 2026.
const newsletter = new URL('https://utekos.no/?utm_campaign=%F0%9F%9A%90+MedlemsNytt+%E2%80%93++Desember+2026&utm_source=NBCC+Haugaland+og+Sunnhordland+%E2%80%93+MedlemsNytt&utm_medium=email&discount=NBCC128');
const metaAd = new URL('https://utekos.no/produkter/utekos-techdown?utm_source=fb&utm_medium=Facebook_Mobile_Feed&utm_campaign=120248632884410788&fbclid=IwAR_fixture');
const plain = value => JSON.parse(JSON.stringify(value));
const day = 24 * 60 * 60 * 1000;
const t0 = new Date('2026-12-01T10:00:00.000Z');
const later = days => new Date(t0.getTime() + days * day);
const touches = value => utm.parseUtmTouchesCookie(value);

test('the NBCC newsletter link becomes one decoded first and last touch without the discount code', () => {
  const change = utm.resolveUtmTouchCookieChange(newsletter, {}, granted, t0);
  assert.equal(change.value.includes('NBCC128'), false);
  const stored = touches(change.value);
  assert.deepEqual(plain(stored.first), plain(stored.last));
  assert.deepEqual(plain(stored.last.labels), {
    utm_source: 'NBCC Haugaland og Sunnhordland – MedlemsNytt',
    utm_medium: 'email',
    utm_campaign: '🚐 MedlemsNytt –  Desember 2026',
  });
  assert.equal(stored.last.at, t0.toISOString());
});

test('a later campaign keeps the first way in and records the latest; unlabelled visits change nothing', () => {
  const first = utm.resolveUtmTouchCookieChange(newsletter, {}, granted, t0).value;
  for (const url of ['https://utekos.no/', 'https://utekos.no/?srsltid=AY6E_fixture', 'https://utekos.no/?fbclid=IwAR_only', 'https://utekos.no/?gclid=Cj0_only']) {
    assert.equal(utm.resolveUtmTouchCookieChange(new URL(url), { current: first }, granted, later(1)), null, url);
  }
  const both = touches(utm.resolveUtmTouchCookieChange(metaAd, { current: first }, granted, later(6)).value);
  assert.equal(both.first.labels.utm_source, 'NBCC Haugaland og Sunnhordland – MedlemsNytt');
  assert.equal(both.first.at, t0.toISOString());
  assert.equal(both.last.labels.utm_source, 'fb');
  assert.equal(both.last.at, later(6).toISOString());
});

test('the first touch counts for 90 days; after that the latest touch is also the first', () => {
  const first = utm.resolveUtmTouchCookieChange(newsletter, {}, granted, t0).value;
  const ad15 = utm.resolveUtmTouchCookieChange(metaAd, { current: first }, granted, later(15)).value;
  assert.equal(utm.effectiveUtmTouches(touches(ad15), later(15)).first.labels.utm_source, 'NBCC Haugaland og Sunnhordland – MedlemsNytt');
  assert.equal(utm.effectiveUtmTouches(touches(ad15), later(91)).first.labels.utm_source, 'fb');
  const renewed = touches(utm.resolveUtmTouchCookieChange(metaAd, { current: first }, granted, later(91)).value);
  assert.equal(renewed.first.labels.utm_source, 'fb');
  assert.equal(renewed.first.at, later(91).toISOString());
});

test('the legacy single-touch cookie migrates into both touches and is removed', () => {
  const legacy = utm.serializeUtmTouch({ utm_source: 'NBCC', utm_campaign: 'Desember' });
  const migrated = utm.resolveUtmTouchCookieChange(new URL('https://utekos.no/produkter'), { legacy }, granted, t0);
  assert.equal(migrated.clearLegacy, true);
  assert.equal(touches(migrated.value).first.labels.utm_source, 'NBCC');
  const replaced = touches(utm.resolveUtmTouchCookieChange(metaAd, { legacy }, granted, t0).value);
  assert.equal(replaced.first.labels.utm_source, 'NBCC');
  assert.equal(replaced.last.labels.utm_source, 'fb');
  assert.equal(utm.readUtmTouchesFromCookieHeader(`utekos_utm_v1=${encodeURIComponent(legacy)}`).last.labels.utm_campaign, 'Desember');
});

test('withdrawn purposes clear both cookies; unsafe labels are never stored', () => {
  assert.deepEqual(plain(utm.resolveUtmTouchCookieChange(newsletter, { current: 'l_utm_source=x', legacy: 'utm_source=x' }, denied)), { clear: true, clearLegacy: true });
  assert.equal(utm.resolveUtmTouchCookieChange(newsletter, {}, denied), null);
  const url = new URL('https://utekos.no/');
  url.searchParams.set('utm_source', '   ');
  url.searchParams.set('utm_medium', 'x'.repeat(201));
  url.searchParams.set('utm_term', 'medlem@example.test');
  url.searchParams.set('utm_content', 'line\nbreak');
  assert.equal(utm.readUtmTouch(url.searchParams), undefined);
  assert.equal(utm.resolveUtmTouchCookieChange(url, {}, granted), null);
  assert.equal(utm.readUtmTouchesFromCookieHeader('utekos_utm_v2=%E0%A4%A'), undefined);
  assert.equal(utm.readUtmTouchesFromCookieHeader(`utekos_utm_v2=l_utm_term%3Dmedlem%2540example.test`), undefined);
});

test('long labels degrade to source, medium and campaign instead of dropping a touch', () => {
  const long = 'x'.repeat(200);
  const big = { labels: { utm_source: 'a', utm_medium: 'b', utm_campaign: long, utm_content: long, utm_term: long } };
  const stored = touches(utm.serializeUtmTouches({ first: big, last: big }));
  assert.equal(stored.first.labels.utm_campaign, long);
  assert.equal(stored.last.labels.utm_campaign, long);
  assert.ok(utm.serializeUtmTouches({ first: big, last: big }).length <= 1800);
});

test('Shopify gets last touch as utm_* and first touch as first_utm_*, clearing only keys the cart holds', () => {
  const both = {
    first: { labels: { utm_source: 'NBCC', utm_medium: 'email', utm_campaign: 'Desember' }, at: t0.toISOString() },
    last: { labels: { utm_source: 'fb', utm_campaign: '1202' }, at: later(6).toISOString() },
  };
  assert.deepEqual(plain(utm.utmTouchesToShopifyAttributes(both, granted, [])), [
    { key: 'utm_source', value: 'fb' },
    { key: 'utm_campaign', value: '1202' },
    { key: 'last_utm_at', value: later(6).toISOString() },
    { key: 'first_utm_source', value: 'NBCC' },
    { key: 'first_utm_medium', value: 'email' },
    { key: 'first_utm_campaign', value: 'Desember' },
    { key: 'first_utm_at', value: t0.toISOString() },
  ]);
  assert.deepEqual(plain(utm.utmTouchesToShopifyAttributes(undefined, granted, [{ key: '_fbp', value: 'x' }])), []);
  assert.deepEqual(plain(utm.utmTouchesToShopifyAttributes(undefined, granted, [{ key: 'utm_medium', value: 'email' }, { key: 'first_utm_source', value: '' }])), [{ key: 'utm_medium', value: '' }]);
  assert.ok(utm.utmTouchesToShopifyAttributes(both, denied).every(attribute => attribute.value === ''));
  assert.equal(utm.utmTouchesToShopifyAttributes(undefined, granted).length, utm.UTM_ORDER_ATTRIBUTE_KEYS.length);
});

test('Web Analytics keeps only validated UTM labels in the page URL', () => {
  assert.equal(
    utm.withUtmQueryOnly('https://utekos.no/produkter?fbclid=x&utm_medium=email&discount=NBCC128&utm_source=NBCC&utm_term=a%40b.no#top'),
    'https://utekos.no/produkter?utm_source=NBCC&utm_medium=email',
  );
  assert.equal(utm.withUtmQueryOnly('https://utekos.no/?gclid=x'), 'https://utekos.no/');
  assert.equal(utm.withUtmQueryOnly('not a url'), '');
});

test('Vercel keeps all five original UTM dimensions across separate Facebook and Google landings', () => {
  const first = new URL('https://utekos.no/?utm_source=fb&utm_medium=social&utm_campaign=winter&utm_term=robe&utm_content=video&fbclid=private')
  const last = new URL('https://utekos.no/?utm_source=google&utm_medium=cpc&utm_campaign=spring&utm_term=down&utm_content=photo&gclid=private')
  const labels = url => Object.fromEntries(new URL(utm.withUtmQueryOnly(url.href)).searchParams)
  const a = utm.resolveUtmTouchCookieChange(first, {}, granted, t0)
  const b = utm.resolveUtmTouchCookieChange(last, {current:a.value}, granted, later(5))
  assert.equal(Object.keys(labels(first)).length,5)
  assert.equal(Object.keys(labels(last)).length,5)
  assert.deepEqual(plain(touches(b.value).first.labels),labels(first))
  assert.deepEqual(plain(touches(b.value).last.labels),labels(last))
})
