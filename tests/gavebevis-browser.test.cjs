/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const test = require('node:test');
const { chromium } = require('playwright');
const baseURL = process.env.GAVEBEVIS_BASE_URL;

// Browser proof for /gavebevis. Run with GAVEBEVIS_BASE_URL set to a running
// storefront, e.g. GAVEBEVIS_BASE_URL=http://127.0.0.1:3000.
// Wallet creation depends on server environment, so the test accepts either
// a ready Wallet pass (with QR) or the honest unavailable state.

test('gavebevis generator previews, validates, prints and settles Wallet state', {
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

    // Empty submit explains what is missing instead of calling Wallet.
    await page.getByRole('button', { name: /Lag Wallet-pass/ }).click();
    await page.getByText('Skriv hvem gaven er til.').waitFor({ state: 'visible' });
    await page.getByText('Skriv hvem gaven er fra.').waitFor({ state: 'visible' });

    // Filling the form updates the printable proof immediately.
    await page.locator('#gavebevis-til').fill('Sofie');
    await page.locator('#gavebevis-fra').fill('Kristoffer');
    await page.locator('#gavebevis-hilsen').fill('Til alle turene vi har foran oss.');
    await page.locator('#gavebevis-ordre').fill('12345');
    await page.getByRole('radio', { name: /Stapper/ }).check();
    const card = page.locator('article[aria-label="Gavebevis"]');
    for (const text of ['Stapper™', 'Sofie', 'Kristoffer', 'Til alle turene vi har foran oss.', 'Ordrenummer: 12345', 'Gaven er bestilt og på vei til deg.']) {
      await card.getByText(text, { exact: false }).first().waitFor({ state: 'visible' });
    }
    await page.waitForFunction(() => Array.from(document.querySelectorAll('article[aria-label="Gavebevis"] img')).every(image => image.complete && image.naturalWidth > 0));

    // Print goes through window.print and print media hides everything but the card.
    await page.evaluate(() => { window.__gavebevisPrints = 0; window.print = () => { window.__gavebevisPrints += 1; }; });
    await page.getByRole('button', { name: 'Skriv ut gavebeviset' }).click();
    assert.equal(await page.evaluate(() => window.__gavebevisPrints), 1);
    await page.emulateMedia({ media: 'print' });
    assert.equal(await page.locator('article[aria-label="Gavebevis"]').isVisible(), true);
    assert.equal(await page.locator('#gavebevis-til').isHidden(), true);
    await page.emulateMedia({ media: 'screen' });

    // Wallet settles into a terminal, honest state in this environment.
    await page.getByRole('button', { name: /Lag Wallet-pass/ }).click();
    const outcome = page.getByText(/Wallet-passet er klart|Wallet er ikke tilgjengelig/);
    await outcome.waitFor({ state: 'visible', timeout: 30_000 });
    if ((await outcome.textContent()).includes('er klart')) {
      await page.locator('svg[aria-label="QR-kode til Google Wallet"]').waitFor({ state: 'visible' });
      await page.getByRole('button', { name: /Kopier Wallet-lenken/ }).waitFor({ state: 'visible' });
    }

    // Mobile keeps the tool in one column without sideways scrolling.
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload({ waitUntil: 'domcontentloaded' });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await page.locator('article[aria-label="Gavebevis"]').waitFor({ state: 'visible' });
  } finally {
    await browser.close();
  }
});
