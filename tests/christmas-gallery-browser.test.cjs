/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const test = require('node:test');
const { chromium, webkit } = require('playwright');

const base = process.env.GIFT_GUIDE_BASE_URL;

for (const [engine, width, javaScriptEnabled] of [[chromium, 1440, true], [webkit, 390, false]]) {
  test(`TechDown thumbnails at ${width}px (JavaScript: ${javaScriptEnabled})`, { skip: !base, timeout: 45000 }, async () => {
    const browser = await engine.launch();
    try {
      const page = await browser.newPage({ viewport: { width, height: 900 }, javaScriptEnabled });
      await page.route('**/*', route => {
        const request = route.request();
        if (new URL(request.url()).origin !== new URL(base).origin || request.method() !== 'GET') {
          return route.fulfill({ status: 204 });
        }
        return route.continue();
      });
      await page.goto(new URL('/kampanje/julegaver', base).href, { waitUntil: 'domcontentloaded' });
      const gallery = page.getByRole('group', { name: 'Produktbilder av TechDown' });
      const thumbnails = gallery.locator('label');
      const photo = gallery.locator(':scope > img:visible');
      await gallery.scrollIntoViewIfNeeded();
      assert.equal(await thumbnails.count(), 7);
      assert.match(decodeURIComponent(await photo.getAttribute('src')), /_4\.webp/);
      const initial = await photo.boundingBox();
      const boxes = await thumbnails.evaluateAll(nodes => nodes.map(n => n.getBoundingClientRect().toJSON()));
      assert.ok(boxes.every(box => box.y >= initial.y + initial.height && box.y === boxes[0].y));
      assert.ok(boxes[0].left >= 0 && boxes.at(-1).right <= width);

      const size = page.getByRole('radio', { name: /Middels/ });
      await size.check();
      await thumbnails.first().click();
      assert.match(decodeURIComponent(await photo.getAttribute('src')), /_2\.webp/);
      await gallery.getByRole('radio').first().press('ArrowRight');
      assert.match(decodeURIComponent(await photo.getAttribute('src')), /_3\.webp/);
      await thumbnails.last().click();
      assert.match(decodeURIComponent(await photo.getAttribute('src')), /_9\.webp/);
      assert.ok(await gallery.getByRole('radio').last().isChecked());
      assert.ok(await size.isChecked());
      await page.waitForFunction(() => [...document.querySelectorAll('#bestselgere label img, #bestselgere [role=group] > img')]
        .filter(img => img.clientWidth > 0).every(img => img.complete && img.naturalWidth > 0));
    } finally {
      await browser.close();
    }
  });
}
