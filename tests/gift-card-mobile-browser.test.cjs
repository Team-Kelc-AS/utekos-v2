/* eslint-disable @typescript-eslint/no-require-imports */
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright');

const base = process.env.GIFT_CARD_BASE_URL;
const sizes = [[webkit, 390], [chromium, 320], [webkit, 820], [chromium, 1440]];

for (const [engine, width] of sizes) {
  test(`gift card controls and layout at ${width}px in ${engine.name()}`, { skip: !base, timeout: 90000 }, async () => {
    const browser = await engine.launch();
    try {
      const mobile = width < 768;
      const page = await browser.newPage({
        viewport: { width, height: 844 }, isMobile: mobile, hasTouch: mobile,
      });
      page.setDefaultTimeout(16000);
      let operation;
      await page.route('**/*', route => {
        const request = route.request();
        const url = new URL(request.url());
        // Capture the cart request locally. No payment, login or analytics traffic.
        if (url.pathname === '/api/cart' && request.method() === 'POST') {
          operation = request.postDataJSON();
          return route.fulfill({ json: { cart: null, warnings: [] } });
        }
        if (url.origin !== new URL(base).origin || request.method() !== 'GET' ||
            request.resourceType() === 'ping') return route.abort();
        return route.continue();
      });
      await page.addInitScript(() => {
        Object.defineProperty(navigator, 'share', {
          configurable: true, value: async data => { window.shared = data; },
        });
      });
      await page.goto(new URL('/produkter/gavekort?utm_source=layout', base).href, {
        waitUntil: 'domcontentloaded', timeout: 40000,
      });
      const product = page.locator('[data-tracking-product="/produkter/gavekort"]');
      const face = product.locator('[data-artwork]');
      const share = product.getByRole('button', { name: 'Del lenke til gavekort' });
      const options = product.locator('a[data-variant]');
      await product.locator('h1').waitFor();
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await product.locator('h1').count(), 1);
      assert.equal(await product.locator('[data-gallery-product]').isVisible(), !mobile);
      assert.equal(await share.isVisible(), mobile);
      assert.equal(await options.count(), 3);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      assert.equal(await product.locator('klarna-payment-button').count(), 0);
      assert.ok((await product.locator('[data-tracking-view-target]').boundingBox()).height > 0);
      if (!mobile) return;

      const firstBenefit = product.locator('img[src$="glass-Gift.png"]');
      const initial = await face.boundingBox();
      assert.ok((await firstBenefit.boundingBox()).y - initial.y - initial.height >= 22);
      await product.locator('img[src*="glass-"]').evaluateAll(async nodes => {
        await Promise.all(nodes.map(node => node.decode()));
      });
      // Check the intermediate positions as well as the pinned and full-size states.
      for (const y of [60, 90, 110, 130, 150, 210]) {
        const overlaps = await face.evaluate(async (card, y) => {
          window.scrollTo({ top: y, behavior: 'instant' });
          for (let i = 0; i < 3; i++) await new Promise(resolve => requestAnimationFrame(resolve));
          const rects = [...card.querySelectorAll('img, h1, h1 + span, button')].map(el => el.getBoundingClientRect());
          return rects.some((r, i) => rects.slice(i + 1).some(s =>
            Math.min(r.right, s.right) > Math.max(r.left, s.left) + 1 &&
            Math.min(r.bottom, s.bottom) > Math.max(r.top, s.top) + 1));
        }, y);
        assert.equal(overlaps, false, `overlapping controls at scroll offset ${y}`);
      }
      assert.ok(Math.abs((await face.boundingBox()).height - 76) < 1);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await product.locator('[data-gift-card][data-collapsible]').waitFor({ state: 'detached' });
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      assert.equal((await face.boundingBox()).height, initial.height);

      for (const [index, color] of ['kobber', 'marinebla', 'skogsgronn'].entries()) {
        const option = options.nth(index);
        const target = new URL(await option.getAttribute('href'), base);
        if (index) await option.tap();
        await product.locator(`[data-artwork="${color}"]`).waitFor();
        assert.equal(await option.getAttribute('aria-current'), 'true');
        assert.ok((await option.innerText()).includes(await face.locator('h1 + span').innerText()));
        await share.tap();
        const shared = await page.evaluate(() => window.shared.url);
        assert.equal(shared, target.href);
        assert.deepEqual([...new URL(shared).searchParams.keys()], ['variant']);
      }

      const variantId = await product.getAttribute('data-product-variant');
      await page.evaluate(() => {
        Object.defineProperty(navigator, 'share', { value: undefined });
        Object.defineProperty(navigator, 'clipboard', {
          value: { writeText: async value => { window.copiedLink = value; } },
        });
      });
      await share.tap();
      await page.getByText('Lenken er kopiert').waitFor();
      assert.equal(await page.evaluate(() => window.copiedLink), await page.evaluate(() => window.shared.url));

      const wishlist = product.locator('button[aria-label="Ønskeliste: Gavekort"]');
      await wishlist.tap();
      const dialog = page.getByRole('dialog', { name: 'Utekos ønskeliste' });
      await dialog.waitFor();
      await page.keyboard.press('Escape');
      await dialog.waitFor({ state: 'hidden' });
      assert.equal(await wishlist.getAttribute('aria-pressed'), 'true');
      await wishlist.tap();
      assert.equal(await wishlist.getAttribute('aria-pressed'), 'false');

      await Promise.all([
        page.waitForResponse(resp => new URL(resp.url()).pathname === '/api/cart' &&
          resp.request().method() === 'POST'),
        product.getByRole('button', { name: 'Legg i handlekurven' }).tap(),
      ]);
      assert.deepEqual(operation, { action: 'add', handle: 'gavekort', quantity: 1, variantId });
    } finally {
      await browser.close();
    }
  });
}
