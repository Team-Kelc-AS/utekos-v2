/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const test = require('node:test');
const { chromium, webkit } = require('playwright');

const base = process.env.TECHDOWN_STUDIO_BASE_URL;
const route = '/produkter/utekos-techdown/3d';
const button = (root, name) => root.getByRole('button', { name, exact: true });

for (const [engine, width, height] of [[chromium, 1440, 900], [webkit, 390, 844]]) {
  test(`TechDown studio loads one model per length at ${width}px`, { skip: !base }, async (t) => {
    const browser = await engine.launch();
    t.after(() => browser.close());
    const mobile = width < 800;
    const page = await browser.newPage({
      viewport: { width, height }, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce',
    });
    const urls = [];
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', request => {
      const url = new URL(request.request().url());
      if (url.origin !== new URL(base).origin || request.request().method() === 'POST') return request.abort();
      if (url.pathname.endsWith('.glb')) urls.push(url.pathname);
      return request.continue();
    });
    if (mobile) {
      // Simulate a browser that only supports the fixed in-page viewer.
      await page.addInitScript(() => Object.defineProperty(document, 'fullscreenEnabled', { value: false }));
      await page.route('**/*.glb', request => request.abort(), { times: 1 });
    }
    // The server-rendered length buttons appear before the viewer effect starts.
    const firstModel = mobile ? page.waitForRequest('**/*.glb') : null;
    const response = await page.goto(new URL(route, base).href, { waitUntil: 'domcontentloaded' });
    assert.equal(response.status(), 200);
    const stage = page.locator('[data-status="ready"][aria-busy="false"]');
    if (mobile) {
      await firstModel;
      await button(page, 'Parkas').tap();
      await page.locator('[data-mode="parkas"]').waitFor();
      await page.getByRole('alert').filter({ hasText: '3D kunne ikke vises' }).waitFor();
      await button(page, 'Prøv igjen').tap();
    }
    await stage.waitFor();
    assert.equal(urls.length, 1);
    assert.equal(await stage.getAttribute('data-mode'), mobile ? 'parkas' : 'full');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    await button(stage, 'Se nærmere på hette').click();
    await button(stage, 'Vis hele plagget').click();
    await button(stage, 'Fullskjerm').click();
    await button(stage, 'Avslutt fullskjerm').waitFor();
    for (const [name, mode] of [['Oppjustert', 'oppjustert'], ['Parkas', 'parkas'], ['Full lengde', 'full']]) {
      await button(stage, name).click();
      const offset = await button(stage, 'Oppjustert').evaluate(el => {
        const middle = el.getBoundingClientRect();
        const group = el.parentElement.getBoundingClientRect();
        return Math.abs((middle.left + middle.right - group.left - group.right) / 2);
      });
      assert.ok(offset < 1, `Oppjustert is off center by ${offset}px`);
      await page.locator(`[data-mode="${mode}"][aria-busy="false"]`).waitFor();
      assert.equal(await button(stage, name).getAttribute('aria-pressed'), 'true');
    }
    await button(stage, 'Avslutt fullskjerm').click();
    await button(page, 'Bakfra').click();
    await page.getByRole('button', { name: 'Bakfra', pressed: true }).waitFor();
    const canvas = stage.locator('canvas');
    await canvas.press('=');
    assert.equal(await stage.getAttribute('data-zoomed'), 'true');
    await canvas.press('Home');
    await page.getByRole('button', { name: 'Skrått', pressed: true }).waitFor();
    assert.equal(await stage.getAttribute('data-zoomed'), 'false');
    assert.equal(urls.length, 3);
    assert.equal(new Set(urls).size, 3);
    assert.deepEqual(errors, []);
  });
}
