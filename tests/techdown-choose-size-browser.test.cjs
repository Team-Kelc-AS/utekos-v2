/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const test = require('node:test');
const { chromium } = require('playwright');

const baseURL = process.env.TECHDOWN_CHOOSE_SIZE_BASE_URL;
const productPath = '/produkter/utekos-techdown';
const emptyCart = {
  id: null, checkout: null, totalQuantity: 0, commerce: null, discountCodes: [],
  requiresStandardCheckout: false, subtotal: null, total: null, lines: [],
};

for (const [width, height] of [[320, 640], [360, 740], [390, 844], [1440, 900]]) {
  test(`TechDown asks for a size before purchase (${width}px)`, { skip: !baseURL, timeout: 90_000 }, async t => {
    const browser = await chromium.launch();
    t.after(() => browser.close());
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce', hasTouch: width < 768, serviceWorkers: 'block', deviceScaleFactor: 2 });
    page.setDefaultTimeout(15_000);
    await page.addInitScript(() => sessionStorage.setItem('utekos:klarna-arrival-dismissed:v1', '1'));
    const cartWrites = [];
    // Never send a cart mutation, payment or analytics to a real service.
    await page.route('**/*', route => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.origin !== new URL(baseURL).origin) return route.abort();
      if (url.pathname === '/api/cart') {
        if (request.method() !== 'GET') cartWrites.push(request.postDataJSON());
        return route.fulfill({ json: { cart: emptyCart, warnings: [] } });
      }
      if (request.method() !== 'GET') return route.abort();
      return route.continue();
    });

    const open = async query => {
      await page.goto(new URL(productPath + query, baseURL).href, { waitUntil: 'load' });
      await page.waitForFunction(() => {
        const link = document.querySelector('a[data-variant-option="storrelse"]');
        return link && Object.keys(link).some(key => key.startsWith('__reactProps$'));
      });
    };
    const actions = page.locator('section[aria-labelledby="product-title"]');
    const choose = actions.getByRole('button', { name: 'Velg størrelse', exact: true });
    const add = actions.getByRole('button', { name: 'Legg i handlekurven', exact: true });
    const sizes = page.locator('a[data-variant-option="storrelse"]');
    const selected = page.locator('a[data-variant-option="storrelse"][aria-current="true"]');
    const shot = async name => {
      if (process.env.SCREENSHOT_DIR) await page.screenshot({ path: `${process.env.SCREENSHOT_DIR}/${name}-${width}.png` });
    };

    const badge = page.locator('#size-popularity');
    // The badge floats over the button: it must not move, resize or block anything.
    const checkBadge = async () => {
      const { slots, legend, reviews, reviewLink } = await page.evaluate(() => {
        const rect = target => { const { left, right, top, bottom, width, height } = target.getBoundingClientRect(); return { left, right, top, bottom, width, height }; };
        const textRect = element => { const range = document.createRange(); range.selectNodeContents(element); return rect(range); };
        const links = [...document.querySelectorAll('a[data-variant-option="storrelse"]')];
        const fieldset = links[0].closest('fieldset');
        return {
          slots: links.map(link => ({ button: rect(link), label: textRect(link) })),
          legend: textRect(fieldset.querySelector('legend')),
          reviews: textRect(fieldset.nextElementSibling),
          reviewLink: rect(fieldset.nextElementSibling),
        };
      });
      const near = (actual, expected, what, tolerance = 0.6) => assert.ok(Math.abs(actual - expected) <= tolerance, `${what}: ${actual} vs ${expected}`);
      for (const { button, label } of slots) {
        near(button.width, slots[0].button.width, 'button width');
        near(button.height, slots[0].button.height, 'button height');
        near(button.top, slots[0].button.top, 'button top');
        near((label.left + label.right) / 2, (button.left + button.right) / 2, 'label is centred', 1);
        near((label.top + label.bottom) / 2, (button.top + button.bottom) / 2, 'label is centred vertically', 1);
      }
      assert.equal(await badge.count(), 1);
      const box = await badge.boundingBox();
      const { button, label } = slots[1];
      near(box.x + box.width / 2, (button.left + button.right) / 2, 'badge is centred');
      near(box.y + box.height / 2, button.top, 'badge straddles the top edge');
      assert.ok(box.y + box.height <= label.top, 'badge leaves the size label free');
      assert.ok(box.x >= slots[0].button.right - 0.6 && box.x + box.width <= slots[2].button.left + 0.6, 'badge stays off the neighbours');
      const overlaps = other => other.width > 0 && box.x < other.right && box.x + box.width > other.left && box.y < other.bottom && box.y + box.height > other.top;
      assert.ok(!overlaps(legend), 'badge stays off the legend');
      assert.ok(!overlaps(reviews), 'badge stays off the reviews');
      assert.ok(!overlaps(reviewLink), 'badge stays off the tap area of the reviews');
      if (process.env.TECHDOWN_EXPECT_REVIEWS) assert.ok(reviews.width > 0, 'reviews are shown');
      if (reviews.width > 0) assert.ok(legend.right + 8 <= reviews.left, `heading stays off the stars: ${legend.right} vs ${reviews.left}`);
      assert.ok(await badge.evaluate(element => element.scrollWidth <= element.clientWidth), 'badge text fits');
    };

    await open('?utm_source=test');
    assert.equal(await selected.count(), 0);
    assert.equal(await add.count(), 0);
    assert.deepEqual(await sizes.allInnerTexts(), ['Liten', 'Middels', 'Stor', 'Større']);
    await checkBadge();
    const tops = await sizes.evaluateAll(links => links.map(link => Math.round(link.getBoundingClientRect().top)));
    assert.equal(new Set(tops).size, 1, 'the sizes stay on one row');
    assert.ok(await sizes.evaluateAll(links => links.every(link => {
      const range = document.createRange();
      range.selectNodeContents(link);
      return range.getBoundingClientRect().width <= link.clientWidth;
    })));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await sizes.first().scrollIntoViewIfNeeded();
    await shot('uten-valg');

    // A quantity set before the size must survive the size choice.
    await actions.getByRole('button', { name: 'Øk antall', exact: true }).click();
    await choose.click();
    assert.equal(cartWrites.length, 0);
    await page.getByText('Velg en størrelse for å gå videre.').waitFor();
    assert.ok(await sizes.first().evaluate(link => link === document.activeElement));

    // The floating bar brings a customer further down back to the sizes.
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    const bar = page.getByRole('complementary', { name: 'Kjøp valgt variant' });
    await bar.waitFor();
    assert.doesNotMatch(await bar.innerText(), /Stor/);
    await shot('kjopslinje');
    await bar.getByRole('button', { name: 'Velg størrelse', exact: true }).click();
    assert.ok(await sizes.first().evaluate(link => {
      const { top, bottom } = link.getBoundingClientRect();
      return top >= 0 && bottom <= innerHeight;
    }));
    await shot('etter-trykk');

    // Stor was the old default, so choosing it must still count as a choice.
    await sizes.filter({ hasText: /^Stor$/ }).click();
    await add.waitFor();
    assert.equal(await selected.innerText(), 'Stor');
    assert.equal(new URL(page.url()).searchParams.get('storrelse'), 'stor');
    assert.equal(await page.getByText('Velg en størrelse for å gå videre.').count(), 0);
    await shot('valgt');
    await add.click();
    assert.equal(cartWrites.at(-1).variantId, 'gid://shopify/ProductVariant/46944403915000');
    assert.equal(cartWrites.at(-1).quantity, 2);

    await page.goBack();
    await choose.waitFor();
    assert.equal(await selected.count(), 0);

    // A click on the badge reaches the button underneath.
    const box = await badge.boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height - 3);
    await add.waitFor();
    assert.equal(await selected.innerText(), 'Middels');
    await checkBadge();
    await shot('middels-valgt');

    // Browsers move a finger tap to the nearest link, which must not be the reviews.
    if (width < 768) {
      for (const [x, y] of [[0.5, 0.5], [0.04, 0.08], [0.96, 0.08], [0.96, 0.5]]) {
        await open('');
        await sizes.first().scrollIntoViewIfNeeded();
        const target = await badge.boundingBox();
        await page.touchscreen.tap(target.x + target.width * x, target.y + target.height * y);
        await add.waitFor();
        assert.equal(await selected.innerText(), 'Middels');
        assert.equal(new URL(page.url()).hash, '');
      }
    }

    for (const [query, size] of [['?storrelse=liten', 'Liten'], ['?variant=46944403882232', 'Middels'], ['?storrelse=xl', 'Større']]) {
      await open(query);
      assert.equal(await selected.innerText(), size);
      assert.equal(await add.count(), 1);
      assert.equal(await choose.count(), 0);
    }
  });
}
