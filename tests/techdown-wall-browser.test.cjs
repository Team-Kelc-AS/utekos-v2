/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const test = require('node:test');
const { chromium, webkit } = require('playwright');

const base = process.env.TECHDOWN_WALL_BASE_URL;

for (const [engine, width, height] of [[chromium, 1440, 900], [chromium, 820, 1180], [webkit, 390, 844]]) {
  test(`TechDown wall on the homepage and gift campaign at ${width}px`, { skip: !base }, async () => {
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
      for (const route of ['/', '/kampanje/julegaver']) {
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
        if (route === '/') {
          const gifts = hero.getByRole('link', { name: 'Se julegaver' });
          const techDown = hero.getByRole('link', { name: 'TechDown™' });
          assert.equal(await gifts.getAttribute('href'), '/kampanje/julegaver');
          assert.equal(await techDown.getAttribute('href'), '/produkter/utekos-techdown');
          assert.ok(Math.abs(await hero.evaluate(el => el.getBoundingClientRect().bottom - innerHeight)) < 1);
          const gradient = el => getComputedStyle(el).backgroundImage;
          const copper = await gifts.evaluate(gradient);
          assert.match(copper, /linear-gradient.*rgb\(223, 102, 26\)/);
          assert.match(await techDown.evaluate(gradient), /linear-gradient.*rgb\(240, 238, 233\)/);
          const buy = page.locator('[data-tracking-list="home-products"] [data-slot="card-footer"] > button:enabled');
          await buy.first().waitFor({ state: 'attached', timeout: 10000 });
          assert.ok(await buy.evaluateAll((buttons, expected) =>
            buttons.every(button => getComputedStyle(button).backgroundImage === expected), copper));
          const trigger = hero.getByRole('button', { name: 'Se i 3D' });
          const modal = page.getByRole('dialog', { name: 'TechDown i 3D' });
          assert.ok(!requests.some(url => url.endsWith('.glb')));
          if (width < 1024) await trigger.tap();
          else await trigger.press('Enter');
          await modal.locator('[data-status="ready"][data-mode="full"]').waitFor();
          assert.equal(requests.filter(url => url.endsWith('.glb')).length, 1);
          await modal.getByRole('button', { name: 'Parkas' }).click();
          await modal.locator('[data-mode="parkas"][aria-busy="false"]').waitFor();
          if (width < 1024) await modal.getByRole('button', { name: 'Lukk 3D-visningen' }).tap();
          else await page.keyboard.press('Escape');
          await modal.waitFor({ state: 'hidden' });
          await hero.locator('canvas').waitFor({ state: 'detached' });
          assert.ok(await trigger.evaluate(button => document.activeElement === button));
          assert.equal(await page.evaluate(() => window.scrollY), 0);
        } else {
          assert.equal(await hero.getByRole('button', { name: 'Se i 3D' }).count(), 0);
        }
      }
      assert.ok(requests.some(url => url.includes('julevegg.webp')));
      assert.deepEqual(requests.filter(url => /juster-hero-desktop|techdown-jul-hero-4x5/.test(url)), []);
    } finally {
      await browser.close();
    }
  });
}
