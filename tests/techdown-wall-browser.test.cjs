/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const test = require('node:test');
const { chromium, webkit } = require('playwright');

const base = process.env.TECHDOWN_WALL_BASE_URL;

for (const [engine, width, height] of [[chromium, 1440, 900], [chromium, 820, 1180], [webkit, 390, 844]]) {
  test(`TechDown wall on the gift campaign at ${width}px`, { skip: !base }, async () => {
    const browser = await engine.launch();
    try {
      const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 1024 });
      const requests = [];
      await page.route('**/*', route => {
        const request = route.request();
        if (new URL(request.url()).origin !== new URL(base).origin || request.method() === 'POST') {
          return route.abort();
        }
        return route.continue();
      });
      page.on('request', request => requests.push(decodeURIComponent(request.url())));
      {
        const route = '/kampanje/julegaver';
        const response = await page.goto(new URL(route, base).href, { waitUntil: 'load' });
        assert.equal(response.status(), 200);
        const hero = page.locator('[data-journey-section="hero"]');
        const product = hero.locator('img');
        assert.equal(await product.count(), 1);
        assert.match(await product.getAttribute('src'), /techdown-pa-henger/);
        await product.evaluate(img => img.decode());
        const wall = await product.evaluate(img => {
          const panel = img.parentElement.parentElement;
          const reference = document.createElement('div');
          reference.style.backgroundImage = 'var(--utekos-gradient)';
          panel.appendChild(reference);
          const gradient = getComputedStyle(reference).backgroundImage;
          reference.remove();
          return {
            gradient,
            background: getComputedStyle(panel).backgroundImage,
            texture: getComputedStyle(panel, '::before').borderImageSource,
            width: panel.clientWidth,
            overflow: document.documentElement.scrollWidth > window.innerWidth,
          };
        });
        assert.match(wall.gradient, /linear-gradient/);
        assert.equal(wall.background, wall.gradient);
        assert.match(wall.texture, /julevegg/);
        assert.equal(wall.width, width);
        assert.equal(wall.overflow, false);
        assert.equal(await hero.locator('a:visible').count(), 2);
        assert.equal(await hero.getByRole('button', { name: 'Se i 3D' }).count(), 0);
        assert.equal(await hero.locator('a[href="#bestselgere"]').count(), 1);
        assert.equal(await hero.locator('a[href="#gavekort"]').count(), 1);
      }
      assert.ok(requests.some(url => url.includes('julevegg.webp')));
      assert.deepEqual(requests.filter(url => /juster-hero-desktop|techdown-jul-hero-4x5/.test(url)), []);
    } finally {
      await browser.close();
    }
  });
}
