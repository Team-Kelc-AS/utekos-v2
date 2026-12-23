/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const test = require('node:test');
const { loadTypeScript } = require('./load-typescript.cjs');

// The gavebevis (gift proof) is issued on utekos.no; the Wallet pass itself is
// created by the backend ("pass" action, title <= 60, description <= 500).
// No network occurs in these tests.

// A gavebevis is always for one TechDown™; Stapper™ is an optional addition.
const valid = {
  includeStapper: false,
  recipient: 'Sofie',
  sender: 'Kristoffer',
  message: 'Til alle turene vi har foran oss.',
  orderNumber: '12345',
};

test('parsing trims names, upper-cases the order number and keeps message lines', () => {
  const { parseGavebevisInput } = loadTypeScript('lib/gavebevis/gavebevis.ts');
  const parsed = parseGavebevisInput({
    ...valid,
    recipient: '  Sofie   Marie ',
    message: 'Gratulerer!\n\n  Hilsen oss ',
    orderNumber: ' ab-123 ',
  });
  assert.equal(parsed.ok, true);
  assert.equal(parsed.value.recipient, 'Sofie Marie');
  assert.equal(parsed.value.message, 'Gratulerer!\nHilsen oss');
  assert.equal(parsed.value.orderNumber, 'AB-123');
});

test('missing giver or recipient, an unanswered Stapper choice and overlong fields are rejected', () => {
  const { parseGavebevisInput } = loadTypeScript('lib/gavebevis/gavebevis.ts');
  for (const [input, field] of [
    [{ ...valid, recipient: ' ' }, 'recipient'],
    [{ ...valid, sender: '' }, 'sender'],
    [{ ...valid, includeStapper: undefined }, 'includeStapper'],
    [{ ...valid, includeStapper: 'utekos-stapper' }, 'includeStapper'],
    // The first version of the page sent a product choice instead.
    [{ recipient: 'Sofie', sender: 'Kristoffer', message: '', orderNumber: '', productId: 'utekos-stapper' }, 'includeStapper'],
    [{ ...valid, message: 'x'.repeat(181) }, 'message'],
    [{ ...valid, orderNumber: 'x'.repeat(31) }, 'orderNumber'],
  ]) {
    const parsed = parseGavebevisInput(input);
    assert.equal(parsed.ok, false, field);
    assert.ok(parsed.errors[field], field);
  }
  assert.equal(parseGavebevisInput(null).ok, false);
});

test('wallet text names the product, parties, gift and exchange route within backend caps', () => {
  const { buildWalletPassText, GAVEBEVIS_LIMITS } = loadTypeScript('lib/gavebevis/gavebevis.ts');
  const techdown = buildWalletPassText(valid);
  assert.equal(techdown.title, 'Gavebevis · TechDown™');
  assert.ok(techdown.title.length <= GAVEBEVIS_LIMITS.walletTitle);
  assert.ok(techdown.description.length <= GAVEBEVIS_LIMITS.walletDescription);
  for (const line of [
    'Til: Sofie',
    'Fra: Kristoffer',
    'Til alle turene vi har foran oss.',
    'Din gave: Én Utekos TechDown™ er bestilt og på vei til deg.',
    'Ordrenummer: 12345',
    'utekos.no/frakt-og-retur',
  ]) assert.ok(techdown.description.includes(line), line);

  assert.equal(techdown.description.includes('Stapper'), false);

  const withStapper = buildWalletPassText({ ...valid, includeStapper: true, orderNumber: '' });
  assert.equal(withStapper.title, 'Gavebevis · TechDown™ + Stapper™');
  assert.ok(withStapper.title.length <= GAVEBEVIS_LIMITS.walletTitle);
  assert.ok(withStapper.description.includes(
    'Din gave: Én Utekos TechDown™ og én Utekos Stapper™ er bestilt og på vei til deg.',
  ));
  assert.equal(withStapper.description.includes('Ordrenummer:'), false);
});

test('TechDown is always the gift and Stapper can only be added to it', () => {
  const { gavebevisGift, gavebevisPrintLines, parseGavebevisInput } = loadTypeScript('lib/gavebevis/gavebevis.ts');
  const alone = gavebevisGift(false);
  assert.equal(alone.title, 'TechDown™');
  assert.equal(alone.products.map(product => product.name).join(' | '), 'Utekos TechDown™');
  const both = gavebevisGift(true);
  assert.equal(both.title, 'TechDown™ + Stapper™');
  assert.equal(both.products.map(product => product.name).join(' | '), 'Utekos TechDown™ | Utekos Stapper™');
  assert.equal(parseGavebevisInput({ ...valid, includeStapper: true }).value.includeStapper, true);
  assert.equal(gavebevisPrintLines({ ...valid, includeStapper: true }).gift.title, 'TechDown™ + Stapper™');
  assert.equal(gavebevisPrintLines(valid).gift.giftLine, 'Én Utekos TechDown™ er bestilt og på vei til deg.');
});

test('a maximal message is shortened before recipient instructions are dropped', () => {
  const { buildWalletPassText, GAVEBEVIS_LIMITS } = loadTypeScript('lib/gavebevis/gavebevis.ts');
  const { description } = buildWalletPassText({
    includeStapper: true,
    recipient: 'A'.repeat(40),
    sender: 'B'.repeat(40),
    message: 'hilsen '.repeat(30).trim(),
    orderNumber: 'X'.repeat(30),
  });
  assert.ok(description.length <= GAVEBEVIS_LIMITS.walletDescription);
  assert.ok(description.endsWith('kontakt kundeservice@utekos.no.'));
  assert.ok(description.includes('Din gave: Én Utekos TechDown™ og én Utekos Stapper™'));
});

test('request ids must be UUIDs so a retried submit updates the same pass', () => {
  const { isGavebevisRequestId } = loadTypeScript('lib/gavebevis/gavebevis.ts');
  assert.equal(isGavebevisRequestId('67fd78ad-e678-436a-bda9-c0b3576d6102'), true);
  assert.equal(isGavebevisRequestId('67FD78AD-E678-436A-BDA9-C0B3576D6102'), true);
  for (const value of ['', 'soffe-jul', 42, null, undefined]) {
    assert.equal(isGavebevisRequestId(value), false);
  }
});

function loadRoute({ env = {}, fetch } = {}) {
  return loadTypeScript('app/api/gavebevis/route.ts', {
    env,
    fetch,
    globals: { Request, Response, Headers },
  });
}

function gavebevisRequest(body, headers = {}) {
  return new Request('http://localhost:3000/api/gavebevis', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'http://localhost:3000', ...headers },
    body: JSON.stringify(body),
  });
}

const routeBody = {
  requestId: '67FD78AD-E678-436A-BDA9-C0B3576D6102',
  ...valid,
};

test('route withholds Wallet and never calls the backend without its secret', async () => {
  let calls = 0;
  const { POST } = loadRoute({ fetch: async () => { calls += 1; throw new Error('unreachable'); } });
  const response = await POST(gavebevisRequest(routeBody));
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { error: 'wallet_unavailable' });
  assert.equal(calls, 0);
});

test('route issues a generic pass through the backend and returns only its links', async () => {
  const saveUrl = 'https://pay.google.com/gp/v/save/aaa.bbb.ccc';
  const walletUrl = `https://backend.utekos.no/wallet#${'a'.repeat(43)}`;
  let seen;
  const { POST } = loadRoute({
    env: { UTEKOS_WALLET_ISSUE_SECRET: 'test-issue-secret' },
    fetch: async (url, init) => {
      seen = { url, init };
      return Response.json({ objectId: 'x', saveUrl, delivery: { channel: 'web', url: walletUrl, html: '<a>x</a>' } });
    },
  });
  const response = await POST(gavebevisRequest(routeBody));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'private, no-store');
  assert.deepEqual(await response.json(), { walletUrl, saveUrl });
  assert.equal(seen.url, 'https://backend.utekos.no/api/internal/google/wallet');
  assert.equal(seen.init.headers.Authorization, 'Bearer test-issue-secret');
  const sent = JSON.parse(seen.init.body);
  assert.equal(sent.action, 'pass');
  assert.equal(sent.requestId, routeBody.requestId.toLowerCase());
  assert.equal(sent.title, 'Gavebevis · TechDown™');
  assert.ok(sent.description.includes('Til: Sofie'));
  assert.deepEqual(sent.delivery, { channel: 'web' });
});

test('route hides backend failures and rejects cross-origin or invalid submissions', async () => {
  const { POST } = loadRoute({
    env: { UTEKOS_WALLET_ISSUE_SECRET: 'test-issue-secret' },
    fetch: async () => Response.json({ error: 'test_only' }, { status: 403 }),
  });
  const failed = await POST(gavebevisRequest(routeBody));
  assert.equal(failed.status, 502);
  assert.deepEqual(await failed.json(), { error: 'wallet_unavailable' });

  const crossOrigin = await POST(gavebevisRequest(routeBody, { Origin: 'https://evil.example' }));
  assert.equal(crossOrigin.status, 403);

  const invalid = await POST(gavebevisRequest({ ...routeBody, recipient: '' }));
  assert.equal(invalid.status, 400);
  assert.ok((await invalid.json()).fields.recipient);

  const badId = await POST(gavebevisRequest({ ...routeBody, requestId: 'jul-2026' }));
  assert.equal(badId.status, 400);

  const withoutChoice = { ...routeBody };
  delete withoutChoice.includeStapper;
  const noChoice = await POST(gavebevisRequest(withoutChoice));
  assert.equal(noChoice.status, 400);
  assert.ok((await noChoice.json()).fields.includeStapper);
});

test('route sends the Stapper addition to the backend only when the giver chose it', async () => {
  const saveUrl = 'https://pay.google.com/gp/v/save/aaa.bbb.ccc';
  const walletUrl = `https://backend.utekos.no/wallet#${'a'.repeat(43)}`;
  const sent = [];
  const { POST } = loadRoute({
    env: { UTEKOS_WALLET_ISSUE_SECRET: 'test-issue-secret' },
    fetch: async (_url, init) => {
      sent.push(JSON.parse(init.body));
      return Response.json({ objectId: 'x', saveUrl, delivery: { channel: 'web', url: walletUrl } });
    },
  });
  assert.equal((await POST(gavebevisRequest({ ...routeBody, includeStapper: true }))).status, 200);
  assert.equal((await POST(gavebevisRequest(routeBody))).status, 200);
  assert.equal(sent[0].title, 'Gavebevis · TechDown™ + Stapper™');
  assert.ok(sent[0].description.includes('én Utekos Stapper™'));
  assert.equal(sent[1].title, 'Gavebevis · TechDown™');
  assert.equal(sent[1].description.includes('Stapper'), false);
});

test('QR paths are deterministic, quiet-zoned and refuse non-URL input', () => {
  const factory = require('../src/lib/gavebevis/vendor/qrcode-generator.js');
  const { qrSvgPath } = loadTypeScript('lib/gavebevis/qrSvg.ts', {
    mocks: { './vendor/qrcode-generator.js': { __esModule: true, default: factory } },
  });
  const url = 'https://backend.utekos.no/wallet#test';
  const first = qrSvgPath(url);
  assert.ok(first);
  // Observed directly from the vendored library: this URL is a 29-module symbol.
  assert.equal(first.modules, 29);
  assert.equal(first.viewBox, '-4 -4 37 37');
  assert.ok(first.path.startsWith('M0 0h7v1h-7z'), 'top-left finder row is seven dark modules');
  assert.deepEqual(qrSvgPath(url), first);
  const tokenUrl = `https://backend.utekos.no/wallet#${'Ab3_-'.repeat(8)}xyz`;
  assert.ok(qrSvgPath(tokenUrl));
  for (const value of ['', 'https://utekos.no/æøå', 'x'.repeat(513)]) {
    assert.equal(qrSvgPath(value), null);
  }
});
