/* eslint-disable @typescript-eslint/no-require-imports */
// Wish links: sealed round trip, tampering, expiry and the shared link format.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadTypeScript } = require('./load-typescript.cjs');

const SECRET = 'test-secret-that-is-long-enough-0123456789';
const load = (env = { WISH_LINK_SECRET: SECRET }) =>
  loadTypeScript('lib/wish/token.ts', { env, globals: { Buffer } });
const shared = loadTypeScript('lib/wish/shared.ts');
const variantGid = 'gid://shopify/ProductVariant/43219876543210';

test('a sealed wish opens to the same product, variant, name and message', () => {
  const { sealWish, openWish } = load();
  const token = sealWish({ handle: 'utekos-techdown', variantGid, name: 'Ida', message: 'Denne ønsker jeg meg.' });
  const wish = openWish(token);
  assert.equal(wish.handle, 'utekos-techdown');
  assert.equal(wish.variantId, variantGid);
  assert.equal(wish.name, 'Ida');
  assert.equal(wish.message, 'Denne ønsker jeg meg.');
  assert.match(token, /^[A-Za-z0-9_-]+$/);
  assert.ok(!token.includes('Ida'), 'name must not be readable in the link');
});

test('each link is unique even for the same wish', () => {
  const { sealWish } = load();
  const input = { handle: 'comfyrobe', variantGid, name: 'Ida' };
  assert.notEqual(sealWish(input), sealWish(input));
});

test('a changed character, another secret or a wrong version is rejected', () => {
  const { sealWish, openWish } = load();
  const token = sealWish({ handle: 'comfyrobe', variantGid, message: 'Hei' });
  const flipped = token.slice(0, 20) + (token[20] === 'A' ? 'B' : 'A') + token.slice(21);
  assert.equal(openWish(flipped), null);
  assert.equal(load({ WISH_LINK_SECRET: `${SECRET}-other` }).openWish(token), null);
  const bytes = Buffer.from(token, 'base64url');
  bytes[0] = 2;
  assert.equal(openWish(bytes.toString('base64url')), null);
  assert.equal(openWish('not a token'), null);
  assert.equal(openWish('A'.repeat(2000)), null);
});

test('an expired wish is rejected', () => {
  const { sealWish, openWish } = load();
  const now = Date.UTC(2026, 11, 4);
  const token = sealWish({ handle: 'comfyrobe', variantGid, now });
  assert.ok(openWish(token, now + 1000));
  assert.equal(openWish(token, now + (shared.WISH_TTL_SECONDS + 1) * 1000), null);
});

test('links are disabled without a long enough secret', () => {
  assert.equal(load({}).wishLinksEnabled(), false);
  assert.equal(load({ WISH_LINK_SECRET: 'short' }).wishLinksEnabled(), false);
  assert.throws(() => load({}).sealWish({ handle: 'comfyrobe', variantGid }));
  assert.equal(load().wishLinksEnabled(), true);
});

test('text is cleaned and capped before it is sealed', () => {
  const { sealWish, openWish } = load();
  const long = `  Hei\u0000\n\n  ${'å'.repeat(400)}  `;
  const wish = openWish(sealWish({ handle: 'comfyrobe', variantGid, name: `${'N'.repeat(60)}`, message: long }));
  assert.equal(wish.name.length, shared.WISH_NAME_MAX);
  assert.equal(wish.message.length, shared.WISH_MESSAGE_MAX);
  assert.ok(wish.message.startsWith('Hei å'));
  assert.doesNotMatch(wish.message, /\p{Cc}/u);
});

test('an invalid handle or variant is never sealed', () => {
  const { sealWish } = load();
  assert.throws(() => sealWish({ handle: '../admin', variantGid }));
  assert.throws(() => sealWish({ handle: 'comfyrobe', variantGid: 'gid://shopify/ProductVariant/abc' }));
});

test('the shared path carries only first-party campaign labels', () => {
  const path = shared.wishPath('abc_DEF-123');
  const url = new URL(path, 'https://utekos.no');
  assert.equal(url.pathname, '/onske/abc_DEF-123');
  assert.deepEqual([...url.searchParams.keys()].sort(), ['utm_campaign', 'utm_medium', 'utm_source']);
  assert.equal(url.searchParams.get('utm_source'), 'onskelenke');
  assert.ok(![...url.searchParams.keys()].some((key) => /clid/i.test(key)));
});
