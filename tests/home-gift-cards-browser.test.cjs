/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const test = require('node:test');
const { chromium, webkit } = require('playwright');

const base = process.env.HOME_GIFT_CARDS_BASE_URL;

for (const [engine, width] of [[chromium, 1440], [webkit, 390]]) {
  test(`homepage shows products without gift card section at ${width}px`, { skip: !base }, async () => {
    const browser = await engine.launch();
    try {
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
      page.setDefaultTimeout(10000);
      await page.goto(base);
      const products = page.locator('[data-journey-section="hero"] ~ [data-tracking-list="home-products"]');
      await products.waitFor();
      assert.equal(await page.locator('[data-tracking-list="home-gift-cards"]').count(), 0);
      assert.equal(await products.locator('h2').textContent(), 'Finn din Utekos');
      const background = el => getComputedStyle(el).backgroundImage;
      const copper = await page.getByRole('link', { name: 'Se julegaver', exact: true }).evaluate(background);
      assert.match(copper, /linear-gradient/);
      assert.match(copper, /rgb\(218, 111, 45\)/);

      // Entering the viewport swaps the static product cards for the carousel.
      await products.scrollIntoViewIfNeeded();
      const liten = products.locator('[data-slot="carousel"] a[href*="storrelse=liten"] img').first();
      await liten.scrollIntoViewIfNeeded();
      await liten.evaluate(img => img.decode());
      assert.match(await liten.getAttribute('src'), /techdown-liten-gave/);
      assert.match(await liten.evaluate(background), /linear-gradient/);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    } finally {
      await browser.close();
    }
  });
}
