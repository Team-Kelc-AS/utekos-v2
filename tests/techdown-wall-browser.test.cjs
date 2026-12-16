/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const test = require('node:test');
const { chromium, webkit } = require('playwright');

const base = process.env.TECHDOWN_WALL_BASE_URL;

for (const [engine, width, height] of [[chromium, 1440, 900], [chromium, 820, 1180], [webkit, 390, 844]]) {
  test(`The 3D hero replaces the old wall on the gift campaign at ${width}px`, { skip: !base }, async () => {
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
        assert.equal(await hero.count(), 1);
        assert.equal(await hero.getAttribute('data-live'), 'campaign');
        assert.equal(await page.locator('main h1').innerText(), 'Utekos TechDown™');
        assert.equal(await hero.evaluate(el => el === document.querySelector('main').firstElementChild), true);
        assert.equal(await page.evaluate(() => scrollY), 0);
        const product = hero.locator('[data-selected="true"] img');
        assert.equal(await product.getAttribute('loading'), 'eager');
        await product.evaluate(img => img.decode());
        assert.equal(await hero.locator('canvas').count(), 1);
        assert.equal(await hero.locator('a:visible').count(), 1);
        assert.equal(await page.locator('#gavekort').count(), 1);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
        await hero.getByRole('link', { name: 'Velg størrelse' }).click();
        await page.waitForFunction(() => location.hash === '#bestselgere' &&
          document.getElementById('bestselgere').getBoundingClientRect().top < innerHeight / 2);
      }
      assert.deepEqual(requests.filter(url => /julevegg|techdown-pa-henger|juster-hero-desktop|techdown-jul-hero-4x5/.test(url)), []);
    } finally {
      await browser.close();
    }
  });
}
