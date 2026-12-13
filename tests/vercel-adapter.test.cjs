/* eslint-disable @typescript-eslint/no-require-imports */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const wrapperPath = path.resolve(__dirname, '..', 'config', 'vercel-adapter.mjs');
let importCount = 0;

// The wrapper reads NEXT_ADAPTER_PATH when it is evaluated, so each case imports a fresh copy.
async function importWrapper(adapterPath) {
  const previous = process.env.NEXT_ADAPTER_PATH;
  if (adapterPath === undefined) delete process.env.NEXT_ADAPTER_PATH;
  else process.env.NEXT_ADAPTER_PATH = adapterPath;
  try {
    return (await import(`${pathToFileURL(wrapperPath).href}?case=${importCount++}`)).default;
  } finally {
    if (previous === undefined) delete process.env.NEXT_ADAPTER_PATH;
    else process.env.NEXT_ADAPTER_PATH = previous;
  }
}

function writeAdapter(source) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'utekos-adapter-'));
  const file = path.join(dir, 'index.js');
  fs.writeFileSync(file, source);
  return file;
}

// Shaped like @vercel/next's dist/adapter/index.js: CommonJS, `module.exports = myAdapter`.
const vercelLikeAdapter = writeAdapter(`
const calls = [];
module.exports = {
  name: 'Vercel',
  calls,
  getCapabilities({ config }) {
    calls.push(['getCapabilities', config.cacheComponents]);
    return { supportsHtmlLimitedBotPrerenders: true, supportsPrerenderMethodBypass: true };
  },
  async modifyConfig(config, ctx) { calls.push(['modifyConfig', ctx.phase]); return { ...config, modified: true }; },
  async onBuildComplete(ctx) { calls.push(['onBuildComplete', ctx.buildId]); },
};
`);

test('turns off only the HTML-limited bot prerender capability', async () => {
  const adapter = await importWrapper(vercelLikeAdapter);
  assert.equal(adapter.name, 'Vercel');
  assert.deepEqual(adapter.getCapabilities({ config: { cacheComponents: true } }), {
    supportsHtmlLimitedBotPrerenders: false,
    supportsPrerenderMethodBypass: true,
  });
});

test('forwards configuration and build completion to the Vercel adapter', async () => {
  const adapter = await importWrapper(vercelLikeAdapter);
  assert.deepEqual(await adapter.modifyConfig({ a: 1 }, { phase: 'phase-production-build' }), { a: 1, modified: true });
  await adapter.onBuildComplete({ buildId: 'build-1' });
  assert.deepEqual(adapter.calls.slice(-2), [['modifyConfig', 'phase-production-build'], ['onBuildComplete', 'build-1']]);
});

test('only complete static Christmas outputs skip the all-user-agent bypass', async () => {
  const adapter = await importWrapper(writeAdapter('module.exports = { onBuildComplete(ctx) { return ctx.outputs.prerenders; } };'));
  const action = { type: 'header', key: 'next-action' };
  const post = { type: 'method', value: 'POST' };
  const multipart = { type: 'header', key: 'content-type', value: 'multipart/form-data;.*' };
  const agents = { type: 'header', key: 'user-agent', value: '.*(?:.*).*' };
  const other = { ...agents, value: 'SomeBot' };
  const config = { bypassFor: [action, multipart, agents, post, other], bypassToken: 'fixture' };
  const page = {
    route: '/kampanje/julegaver', routeType: 'page', response: 'complete', compute: 'static',
    fallback: { filePath: 'julegaver.html' }, config,
  };
  const [html, rsc, ...unchanged] = await adapter.onBuildComplete({ outputs: { prerenders: [
    page, { ...page, fallback: { filePath: 'julegaver.rsc' } },
    { ...page, response: 'initial' }, { ...page, compute: 'resuming' },
    { ...page, fallback: { ...page.fallback, postponedState: 'resume' } },
    { ...page, fallback: undefined }, { ...page, route: '/produkter' },
    { ...page, route: '/kampanje/julegaver/lokal-levering' },
  ] } });
  assert.deepEqual(html.config, { ...config, bypassFor: [action, multipart, post, other] });
  assert.deepEqual(rsc.config, html.config);
  for (const output of unchanged) assert.equal(output.config, config);
  assert.ok(config.bypassFor.includes(agents));
});

test('adds the capability off when the wrapped adapter declares none', async () => {
  const adapter = await importWrapper(writeAdapter('module.exports = { async onBuildComplete() {} };'));
  assert.deepEqual(adapter.getCapabilities({ config: {} }), { supportsHtmlLimitedBotPrerenders: false });
});

test('fails the build instead of deploying without Vercel\'s adapter', async () => {
  await assert.rejects(importWrapper(undefined), /NEXT_ADAPTER_PATH, which is not set/);
  await assert.rejects(importWrapper(wrapperPath), /itself/);
  await assert.rejects(importWrapper(writeAdapter('module.exports = {};')), /does not export a Next\.js adapter/);
});
