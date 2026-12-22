/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const test = require('node:test');
const { chromium, webkit } = require('playwright');

const base = process.env.SHUFFLE_BASE_URL;

// Start on the link, not the empty gutter. On touch screens the link initially
// owns pointer capture and the row takes it over when motion goes horizontal.
async function drag(page, touch, start, distance, beforeRelease) {
  const point = x => ({ x: start.x + x, y: start.y });
  const dispatch = (type, offset) => touch.send('Input.dispatchTouchEvent', {
    type, touchPoints: type === 'touchEnd' ? [] : [point(offset)],
  });
  if (touch) {
    await dispatch('touchStart', 0);
    for (let i = 1; i <= 8; i++) await dispatch('touchMove', distance * i / 8);
  } else {
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(start.x + distance, start.y, { steps: 8 });
  }
  if (beforeRelease) await beforeRelease();
  if (touch) await dispatch('touchEnd');
  else await page.mouse.up();
}

for (const [engine, width, reduced] of [
  [chromium, 390, false], [webkit, 320, true], [webkit, 820, false], [chromium, 1440, true],
]) {
  test(`home shortcuts at ${width}px in ${engine.name()}`, { skip: !base, timeout: 60000 }, async () => {
    const browser = await engine.launch();
    try {
      const mobile = width < 1024;
      const page = await browser.newPage({
        viewport: { width, height: 900 }, isMobile: mobile, hasTouch: mobile,
        reducedMotion: reduced ? 'reduce' : 'no-preference',
      });
      page.setDefaultTimeout(10000);
      await page.route('**/*', route => {
        const req = route.request();
        if (req.method() !== 'GET' || new URL(req.url()).origin !== new URL(base).origin ||
          ['image', 'media', 'ping'].includes(req.resourceType())) return route.abort();
        return route.continue();
      });
      await page.goto(base, { waitUntil: 'load', timeout: 30000 });
      const nav = page.getByRole('navigation', { name: 'Utforsk Utekos' });
      const rail = nav.locator('[data-shuffle-links]');
      const refresh = rail.getByRole('button', { name: 'Bland snarveiene' });
      const links = rail.getByRole('link');
      const order = () => links.evaluateAll(list => list.map(link => link.pathname));
      const settle = () => rail.evaluate(async el => {
        await Promise.allSettled(el.getAnimations({ subtree: true }).map(a => a.finished));
      });
      // The streamed product section changes the footer's vertical position.
      await page.locator('[data-homepage] [aria-label="Produkter på lager"][aria-busy="true"]').waitFor({
        state: 'detached',
      });
      await page.evaluate(() => document.fonts.ready);
      await rail.scrollIntoViewIfNeeded();
      assert.ok(await nav.evaluate(el => !!el.nextElementSibling.querySelector('#footer-newsletter-heading')));
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      const original = await order();
      assert.ok(original.length > 3);
      assert.equal(new Set(original).size, original.length);
      await links.first().click({ trial: true });
      const button = await refresh.boundingBox();
      const first = await links.first().boundingBox();
      assert.deepEqual([button.width, button.height, first.height, first.x - button.x - button.width],
        [63, 60, 60, 8]);
      const palette = await rail.evaluate(el => {
        const sample = document.createElement('span');
        el.append(sample);
        const color = token => {
          sample.style.color = `var(--${token})`;
          return getComputedStyle(sample).color;
        };
        const text = color('foreground');
        const icons = ['primary', 'green-600', 'light-teal'].map(color);
        sample.remove();
        const all = [...el.querySelectorAll('a')];
        return {
          text, icons, labels: all.map(a => getComputedStyle(a).color),
          colors: all.map(a => getComputedStyle(a.querySelector('svg')).color),
        };
      });
      assert.deepEqual(new Set(palette.labels), new Set([palette.text]));
      assert.deepEqual(new Set(palette.colors), new Set(palette.icons));

      const touch = mobile && engine === chromium ? await page.context().newCDPSession(page) : null;
      const start = { x: first.x + 48, y: first.y + 30 };
      await drag(page, touch, start, 36);
      await settle();
      assert.deepEqual(await order(), original);
      await drag(page, touch, start, 135, async () => {
        assert.ok((await links.first().boundingBox()).x > first.x + 48);
      });
      await page.waitForFunction(href => document.querySelector('[data-shuffle-links] a')?.pathname !== href,
        original[0]);
      await settle();
      const shuffled = await order();
      assert.deepEqual(shuffled.toSorted(), original.toSorted());
      assert.equal(new URL(page.url()).pathname, '/');

      await refresh.press('Enter');
      if (reduced) assert.equal(await rail.evaluate(el => el.getAnimations({ subtree: true }).length), 0);
      await settle();
      assert.notEqual((await order())[0], shuffled[0]);
      // On macOS, WebKit uses Option-Tab to include links in keyboard navigation.
      await page.keyboard.press(engine === webkit && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab');
      assert.ok(await links.first().evaluate(el => el === document.activeElement));
      await drag(page, touch, start, -100);
      assert.ok(await rail.evaluate(el => el.scrollLeft > 50));
      assert.equal(new URL(page.url()).pathname, '/');

      const destination = rail.locator(`a[href="${original[0]}"]`);
      if (mobile) await destination.tap();
      else await destination.click();
      await page.waitForURL(url => url.pathname === original[0]);
      await nav.getByRole('link', { name: 'Forsiden' }).waitFor();
      assert.equal(await rail.count(), 0);
    } finally {
      await browser.close();
    }
  });
}
