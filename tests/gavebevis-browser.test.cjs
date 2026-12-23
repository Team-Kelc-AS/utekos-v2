/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const test = require('node:test');
const { chromium } = require('playwright');
const baseURL = process.env.GAVEBEVIS_BASE_URL;

// Browser proof for /gavebevis. Run with GAVEBEVIS_BASE_URL set to a running
// storefront, e.g. GAVEBEVIS_BASE_URL=http://127.0.0.1:3000.
// Wallet creation depends on server environment, so the test accepts either
// a ready Wallet pass (with QR) or the honest unavailable state.

test('gavebevis page picks the gift, previews, validates, settles Wallet state and prints', {
  skip: !baseURL, timeout: 120_000,
}, async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.addInitScript(() => sessionStorage.setItem('utekos:klarna-arrival-dismissed:v1', '1'));
    await page.setViewportSize({ width: 1280, height: 950 });
    const response = await page.goto(new URL('/gavebevis', baseURL).href, { waitUntil: 'domcontentloaded' });
    assert.equal(response.status(), 200);
    assert.equal(new URL(page.url()).pathname, '/gavebevis');
    assert.equal(await page.locator('h1').count(), 1);
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), 'https://utekos.no/gavebevis');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);

    // The steps are a client component: wait until React owns the form.
    await page.waitForFunction(() => {
      const form = document.querySelector('form:has(#gavebevis-til)');
      return Boolean(form) && Object.keys(form).some(key => key.startsWith('__react'));
    });

    // TechDown is always the gift. Until the giver says whether Stapper is added,
    // the card cannot be written or made.
    const make = page.getByRole('button', { name: 'Lag gavebeviset' });
    assert.equal(await make.isDisabled(), true);
    assert.equal(await page.locator('#gavebevis-til').isDisabled(), true);
    assert.equal(await page.getByRole('radio').count(), 2);
    await page.getByRole('radio', { name: /Stapper/ }).check();
    assert.equal(await page.locator('#gavebevis-til').isEnabled(), true);

    // Empty submit explains what is missing instead of calling Wallet.
    await make.click();
    await page.getByText('Skriv hvem gaven er til.').waitFor({ state: 'visible' });
    await page.getByText('Skriv hvem gaven er fra.').waitFor({ state: 'visible' });

    // Filling the form updates the printable proof immediately.
    await page.locator('#gavebevis-til').fill('Sofie');
    await page.locator('#gavebevis-fra').fill('Kristoffer');
    await page.locator('#gavebevis-hilsen').fill('Til alle turene vi har foran oss.');
    await page.locator('#gavebevis-ordre').fill('12345');
    const card = page.locator('article[aria-label="Gavebevis"]');
    for (const text of ['TechDown™ + Stapper™', 'Én Utekos TechDown™ og én Utekos Stapper™ er bestilt og på vei til deg.', 'Sofie', 'Kristoffer', 'Til alle turene vi har foran oss.', 'Ordrenummer: 12345', 'Gaven er bestilt og på vei til deg.']) {
      await card.getByText(text, { exact: false }).first().waitFor({ state: 'visible' });
    }
    await page.waitForFunction(() => Array.from(document.querySelectorAll('article[aria-label="Gavebevis"] img')).every(image => image.complete && image.naturalWidth > 0));

    // Without the addition the proof is for the TechDown alone, never for a Stapper alone.
    await page.getByRole('radio', { name: /Plagget alene/ }).check();
    await card.getByText('Én Utekos TechDown™ er bestilt og på vei til deg.').waitFor({ state: 'visible' });
    assert.equal(await card.getByText('Stapper', { exact: false }).count(), 0);
    await page.getByRole('radio', { name: /Stapper/ }).check();
    await card.getByRole('heading', { name: 'TechDown™ + Stapper™' }).waitFor({ state: 'visible' });

    // Making the proof settles Wallet into a terminal, honest state in this
    // environment, and either way the proof can then be printed.
    await make.click();
    const outcome = page.getByText(/Gavebeviset er klart|Google Wallet er ikke tilgjengelig/);
    await outcome.waitFor({ state: 'visible', timeout: 30_000 });
    if ((await outcome.textContent()).includes('er klart')) {
      await page.locator('svg[aria-label="QR-kode til Google Wallet"]').waitFor({ state: 'visible' });
      await page.getByRole('button', { name: /Kopier Wallet-lenken/ }).waitFor({ state: 'visible' });
    }

    // Print goes through window.print and print media hides everything but the card.
    await page.evaluate(() => { window.__gavebevisPrints = 0; window.print = () => { window.__gavebevisPrints += 1; }; });
    await page.getByRole('button', { name: 'Skriv ut gavebeviset' }).click();
    assert.equal(await page.evaluate(() => window.__gavebevisPrints), 1);
    await page.emulateMedia({ media: 'print' });
    assert.equal(await page.locator('article[aria-label="Gavebevis"]').isVisible(), true);
    assert.equal(await page.locator('#gavebevis-til').isHidden(), true);
    assert.equal(await page.getByRole('heading', { level: 1 }).isHidden(), true);
    await page.emulateMedia({ media: 'screen' });

    // Mobile keeps the tool in one column without sideways scrolling.
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload({ waitUntil: 'domcontentloaded' });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await page.locator('article[aria-label="Gavebevis"]').waitFor({ state: 'visible' });
  } finally {
    await browser.close();
  }
});
