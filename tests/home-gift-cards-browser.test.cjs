/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const test = require('node:test');
const { chromium, webkit } = require('playwright');

const base = process.env.HOME_GIFT_CARDS_BASE_URL;

for (const [engine, width] of [[chromium, 1440], [webkit, 390]]) {
  test(`homepage gift cards and TechDown Liten at ${width}px`, { skip: !base }, async () => {
    const browser = await engine.launch();
    try {
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
      page.setDefaultTimeout(10000);
      await page.goto(base);
      const gifts = page.locator('[data-journey-section="hero"] ~ [data-tracking-list="home-gift-cards"]');
      const products = page.locator('[data-tracking-list="home-gift-cards"] + [data-tracking-list="home-products"]');
      const links = gifts.locator('a[data-product-card]');
      await gifts.scrollIntoViewIfNeeded();
      const variants = await links.evaluateAll(cards => cards.map(card => ({
        id: card.dataset.productCard,
        selected: new URL(card.href).searchParams.get('variant'),
        image: card.querySelector('img').src,
      })));
      assert.equal(variants.length, 3);
      assert.equal(new Set(variants.map(v => v.image)).size, 3);
      for (const variant of variants) {
        assert.equal(variant.id, 'gid://shopify/ProductVariant/' + variant.selected);
      }
      const pair = links.nth(1);
      assert.match(await pair.textContent(), /Par-rabatt/);
      const offer = gifts.getByRole('link', { name: /Par-rabatt.*2 gratis Utekos Stapper/ });
      assert.equal(await offer.getAttribute('href'), await pair.getAttribute('href'));
      assert.ok((await offer.boundingBox()).y < (await pair.boundingBox()).y);
      const background = el => getComputedStyle(el).backgroundImage;
      const copper = await page.getByRole('link', { name: 'Se julegaver', exact: true }).evaluate(background);
      assert.match(copper, /linear-gradient/);
      assert.match(copper, /rgb\(218, 111, 45\)/);
      const offerText = offer.locator('strong');
      assert.match(await offerText.evaluate(background), /linear-gradient/);
      assert.equal(await offerText.evaluate(el => getComputedStyle(el).backgroundClip), 'text');

      async function checkLayout(center) {
        const cards = await links.evaluateAll(nodes => nodes.map(card => {
          const { left, right, width } = card.querySelector('img').getBoundingClientRect();
          return {
            left, width, id: card.dataset.productCard,
            fraction: (Math.min(right, innerWidth) - Math.max(left, 0)) / width,
          };
        }).sort((a, b) => a.left - b.left));
        const expected = width < 768 ? [.25, 1, .25] : [1, 1, 1];
        cards.forEach((card, i) => assert.ok(Math.abs(card.fraction - expected[i]) < .015));
        assert.equal(cards[1].id, variants[center].id);
        assert.ok(Math.abs(cards[1].left + cards[1].width / 2 - width / 2) < 1);
        if (width < 768) assert.ok(cards[1].width > Math.max(cards[0].width, cards[2].width));
      }

      await checkLayout(1);
      const next = gifts.getByRole('button', { name: 'Neste gavekort' });
      if (width < 768) {
        await next.click();
        await checkLayout(2);
        await next.press('ArrowRight');
        await checkLayout(0);
        await gifts.getByRole('button', { name: 'Forrige gavekort' }).click();
        await checkLayout(2);
      } else {
        assert.equal(await next.count(), 0);
      }

      // Entering the viewport swaps the static product cards for the carousel.
      await products.scrollIntoViewIfNeeded();
      const liten = products.locator('[data-slot="carousel"] a[href*="storrelse=liten"] img').first();
      await liten.scrollIntoViewIfNeeded();
      await liten.evaluate(img => img.decode());
      assert.match(await liten.getAttribute('src'), /techdown-liten-gave/);
      assert.equal(await liten.evaluate(background), await offerText.evaluate(background));
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    } finally {
      await browser.close();
    }
  });
}
