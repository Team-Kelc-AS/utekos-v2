/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const test = require('node:test');
const { chromium, webkit } = require('playwright');

const baseURL = process.env.GAVEBEVIS_CHOICE_BASE_URL;
const productPath = '/produkter/utekos-techdown';
const motifs = ['Smaragd', 'Kobber', 'Isblå', 'Grafitt', 'Indigo', 'Glidelås', 'Blåtime'];
const money = { amount: '1990', currencyCode: 'NOK' };
const cart = {
  id: 'fixture', checkout: null, totalQuantity: 1, commerce: null,
  discountCodes: [], requiresStandardCheckout: false, subtotal: money, total: money,
  lines: [{
    id: 'line', variantId: 'variant', quantity: 1, available: true,
    title: 'TechDown™', variantTitle: 'Havdyp', handle: 'utekos-techdown',
    selectedOptions: [], image: null, total: money, commerce: null,
  }],
};

for (const [width, height] of [[390, 844], [1440, 900]]) {
  test(`TechDown gift proof draft, cancellation and checkout (${width}px)`, {
    skip: !baseURL, timeout: 90_000,
  }, async t => {
    const browser = process.env.BROWSER_CHANNEL === 'webkit'
      ? await webkit.launch()
      : await chromium.launch({ channel: process.env.BROWSER_CHANNEL });
    t.after(() => browser.close());
    const mobile = width < 768;
    const page = await browser.newPage({
      viewport: { width, height }, hasTouch: mobile, isMobile: mobile,
      reducedMotion: mobile ? 'reduce' : 'no-preference', serviceWorkers: 'block',
    });
    page.setDefaultTimeout(12_000);
    await page.addInitScript(() => sessionStorage.setItem('utekos:klarna-arrival-dismissed:v1', '1'));

    // Never send an order, cart mutation, payment or analytics to a real service.
    const checkout = [];
    let finish;
    const hold = new Promise(resolve => { finish = resolve; });
    t.after(finish);
    await page.route('**/*', async route => {
      const req = route.request();
      const url = new URL(req.url());
      if (url.origin !== new URL(baseURL).origin) return route.abort();
      if (url.pathname === '/api/cart/checkout') {
        checkout.push(req.postDataJSON());
        await hold;
        return route.fulfill({ status: 409, json: { error: 'Teststopp før betaling' } });
      }
      if (url.pathname === '/api/cart') return route.fulfill({ json: { cart, warnings: [] } });
      if (url.pathname === '/api/cart/suggestions') return route.fulfill({ json: { products: [] } });
      if (req.method() !== 'GET' || req.resourceType() === 'ping' ||
          /^\/(analytics|telemetry|__sgtm|_vercel)\//.test(url.pathname)) return route.abort();
      return route.continue();
    });

    const product = page.locator(`[data-tracking-product="${productPath}"]`);
    const trigger = scope => scope.getByRole('button', { name: /^(Gratis )?Gavebevis/i });
    const add = scope => scope.getByRole('button', { name: 'Gratis gavebevis på e-post', exact: true });
    const edit = scope => scope.getByRole('button', { name: /^Gavebevis .*Endre/i });
    const picker = page.getByRole('dialog', { name: /Velg motiv/i });
    const radio = name => picker.getByRole('radio', { name: new RegExp(name, 'i') });
    const close = picker.getByRole('button', { name: /^Lukk/i });
    const apply = picker.getByRole('button', { name: 'Legg til gratis gavebevis', exact: true });
    const save = picker.getByRole('button', { name: 'Lagre endringer', exact: true });
    const remove = picker.getByRole('button', { name: 'Fjern gavebevis', exact: true });
    const press = async control => {
      const label = control.locator('xpath=ancestor::label[1]');
      const target = await label.count() ? label : control;
      if (mobile) await target.tap();
      else await target.click();
    };
    const closed = async trigger => {
      await picker.waitFor({ state: 'hidden' });
      await trigger.waitFor();
      if (!mobile) assert.ok(await trigger.evaluate(el => el === document.activeElement));
    };
    const checkTrigger = async () => {
      assert.equal(await product.getByRole('checkbox', { name: /gavebevis/i }).count(), 0);
      assert.equal(await trigger(product).count(), 1);
      const rowSize = await trigger(product).evaluate(row => {
        return [row.offsetHeight, row.offsetWidth, getComputedStyle(row).borderRadius];
      });
      const buttonSize = await product.getByRole('button', { name: 'Legg i handlekurven', exact: true })
        .evaluate(el => [el.offsetHeight, el.offsetWidth, getComputedStyle(el).borderRadius]);
      assert.ok(rowSize[0] >= 44 && rowSize[0] < buttonSize[0]);
      assert.deepEqual(rowSize.slice(1), buttonSize.slice(1));
    };

    await page.goto(new URL(productPath, baseURL).href, { waitUntil: 'domcontentloaded', timeout: 45_000 });
    await page.getByRole('button', { name: /Åpne handlekurv, 1/ }).waitFor();
    await add(product).waitFor();
    await checkTrigger();
    const variant = await product.getAttribute('data-product-variant');
    assert.ok(variant);
    assert.ok(await add(product).isVisible());
    if (mobile) await press(add(product));
    else await add(product).press('Space');
    await picker.waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await remove.count(), 0);
    assert.equal(await save.count(), 0);
    assert.equal(await picker.getByRole('radio').count(), motifs.length);
    for (const name of motifs) assert.equal(await radio(name).count(), 1);
    assert.ok(await radio('Smaragd').isChecked());
    await picker.evaluate(el => Promise.allSettled(el.getAnimations().map(a => a.finished)));
    assert.ok(await picker.evaluate(el =>
      el.querySelector('p').getBoundingClientRect().top - el.querySelector('header button').getBoundingClientRect().bottom >= 16));
    assert.ok(await picker.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    for (const button of [close, apply]) {
      assert.ok(await button.evaluate(el => el.offsetHeight >= 44 && el.offsetWidth >= 44));
    }
    await press(picker.getByRole('button', { name: 'Forrige motiv' }));
    assert.ok(await radio('Blåtime').isChecked());
    await press(picker.getByRole('button', { name: 'A4-ark' }));
    await picker.getByRole('img', { name: /A4-gavebevis i Blåtime/ }).waitFor();
    await press(picker.getByRole('button', { name: 'Neste motiv' }));
    assert.ok(await radio('Smaragd').isChecked());
    if (mobile) {
      assert.equal(await picker.evaluate(el => el.getAnimations({ subtree: true }).length), 0);
    } else {
      await apply.press('Tab');
      assert.ok(await close.evaluate(el => el === document.activeElement));
      await page.keyboard.press('Shift+Tab');
      assert.ok(await apply.evaluate(el => el === document.activeElement));
    }
    await press(radio('Indigo'));
    assert.ok(await radio('Indigo').isChecked());
    await press(close);
    await closed(add(product));
    assert.ok(await add(product).isVisible());

    await press(add(product));
    await picker.waitFor();
    assert.ok(await radio('Smaragd').isChecked());
    if (mobile) await press(radio('Kobber'));
    else await radio('Smaragd').press('ArrowRight');
    assert.ok(await radio('Kobber').isChecked());
    await press(apply);
    await picker.waitFor({ state: 'hidden' });
    await edit(product).waitFor();
    assert.match(await edit(product).innerText(), /Kobber/);
    await checkTrigger();
    assert.equal(await product.getAttribute('data-product-variant'), variant);

    await press(edit(product));
    await picker.waitFor();
    assert.ok(await radio('Kobber').isChecked());
    assert.equal(await apply.count(), 0);
    assert.ok(await remove.isVisible() && await save.isVisible());
    await press(radio('Grafitt'));
    if (mobile) await press(close);
    else await page.mouse.click(4, 4);
    await closed(edit(product));
    assert.match(await edit(product).innerText(), /Kobber/);
    await press(edit(product));
    await press(radio('Indigo'));
    await press(save);
    await closed(edit(product));
    assert.match(await edit(product).innerText(), /Indigo/);

    // Escape in a nested picker must not also dismiss the cart underneath.
    await press(page.getByRole('button', { name: /Åpne handlekurv/ }));
    const drawer = page.getByRole('dialog', { name: 'Handlekurven din' });
    const footer = drawer.locator('[data-slot="drawer-footer"]');
    await press(edit(footer));
    await picker.waitFor();
    assert.ok(await radio('Indigo').isChecked());
    await press(radio('Blåtime'));
    await page.keyboard.press('Escape');
    await closed(edit(footer));
    assert.ok(await drawer.isVisible());
    await press(edit(footer));
    await picker.waitFor();
    assert.ok(await radio('Indigo').isChecked());
    await press(radio('Blåtime'));
    await press(save);
    await picker.waitFor({ state: 'hidden' });

    const pay = footer.getByRole('button', { name: /Gå til kassen/ });
    assert.equal(checkout.length, 0);
    await Promise.all([
      page.waitForRequest(r => new URL(r.url()).pathname === '/api/cart/checkout'),
      press(pay),
    ]);
    try {
      assert.ok(await edit(footer).isDisabled());
    } finally {
      finish();
    }
    await drawer.getByText('Teststopp før betaling').waitFor();
    assert.equal(checkout[0].proof, 'fjord');
    await press(edit(footer));
    await picker.waitFor();
    assert.ok(await radio('Blåtime').isChecked());
    await press(remove);
    await closed(add(footer));
    assert.equal(await edit(footer).count(), 0);
    await press(add(footer));
    await picker.waitFor();
    assert.equal(await remove.count(), 0);
    assert.ok(await apply.isVisible());
    await press(close);
    await closed(add(footer));
    await Promise.all([
      page.waitForResponse(r => new URL(r.url()).pathname === '/api/cart/checkout'),
      press(pay),
    ]);
    await drawer.getByText('Teststopp før betaling').waitFor();
    assert.equal(checkout.length, 2);
    assert.equal(Object.hasOwn(checkout[1], 'proof'), false);
  });
}
