/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const test = require('node:test');
const { chromium, webkit } = require('playwright');
const base = process.env.GIFT_GUIDE_BASE_URL;

for (const [engine, width] of [[chromium, 1440], [webkit, 390]]) {
  test(`Christmas reviews at ${width}px`, { skip: !base, timeout: 45000 }, async () => {
    const browser = await engine.launch();
    try {
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
      await page.goto(new URL('/kampanje/julegaver#kundeomtaler', base).href, { waitUntil: 'domcontentloaded' });
      const section = page.locator('#kundeomtaler');
      await section.locator('ul[style]').waitFor();
      const authors = await section.getByRole('img').evaluateAll(images => images.map(img => img.alt.split(',')[0]));
      // The last review is placed first to provide the initial left-hand preview.
      authors.push(authors.shift());
      const total = authors.length;
      assert.ok(total >= 4);

      async function check(index) {
        const cards = await section.locator('ul').evaluate(list => {
          const view = list.parentElement.getBoundingClientRect();
          return Array.from(list.querySelectorAll('img'), img => {
            const rect = img.getBoundingClientRect();
            const visible = Math.min(view.right, rect.right) - Math.max(view.left, rect.left);
            return { x: rect.x, width: rect.width, fraction: visible / rect.width, alt: img.alt };
          }).filter(card => card.fraction > 0).sort((a, b) => a.x - b.x);
        });
        const expected = width >= 1024 ? [1, 1, 1, 0.2] : [0.25, 1, 0.25];
        assert.equal(cards.length, expected.length);
        cards.forEach((card, i) => assert.ok(Math.abs(card.fraction - expected[i]) < 0.015));
        assert.ok(cards[1].width > Math.max(cards[0].width, cards[2].width));
        assert.ok(cards[1].alt.startsWith(authors[index - 1] + ','));
        assert.ok((await section.getByRole('status').textContent()).includes(`${index} / ${total}`));
      }

      await check(1);
      const next = section.getByRole('button', { name: 'Neste omtale' });
      await next.click();
      await check(2);
      await next.press('ArrowLeft');
      await check(1);
      await section.getByRole('button', { name: 'Forrige omtale' }).click();
      await check(total);
      await next.press('ArrowRight');
      await check(1);
    } finally {
      await browser.close();
    }
  });
}
