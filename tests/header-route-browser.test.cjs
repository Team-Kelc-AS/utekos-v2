/* eslint-disable @typescript-eslint/no-require-imports */
// Next.js keeps the previous route in the document (display: none). Its body:has() rules
// must not restyle the header and footer on the page that replaced it.
//   HEADER_ROUTE_BASE_URL=http://localhost:3000 node --test tests/header-route-browser.test.cjs
const assert = require("node:assert/strict");
const test = require("node:test");
const { chromium } = require("playwright");

const base = process.env.HEADER_ROUTE_BASE_URL;
const channel = process.env.PLAYWRIGHT_CHANNEL;

const state = () => {
  const header = document.querySelector("body > header");
  const crumb = [...document.querySelectorAll('nav[aria-label*="rødsmul"]')].find((el) => el.checkVisibility());
  const [wordmark, icon] = header.querySelectorAll('a[aria-label="Utekos – til forsiden"] > svg');
  const shown = (el) => el.checkVisibility({ visibilityProperty: true });
  return {
    soft: window.__soft === true,
    header: header.checkVisibility(),
    footer: document.querySelector("body > footer").checkVisibility(),
    position: getComputedStyle(header).position,
    gap: crumb ? crumb.getBoundingClientRect().top - header.getBoundingClientRect().bottom : null,
    wordmark: shown(wordmark),
    icon: shown(icon),
  };
};

for (const [width, height] of [[390, 844], [1440, 900]]) {
  for (const from of ["/", "/kampanje/julegaver", "/opplev/techdown", "/fittingroom"]) {
    test(`header after ${from} (${width}px)`, { skip: !base, timeout: 120000 }, async (t) => {
      const browser = await chromium.launch({ channel });
      t.after(() => browser.close());
      const page = await browser.newPage({ viewport: { width, height } });
      const go = async (href) => {
        await page.evaluate((target) => {
          window.__soft = true;
          [...document.querySelectorAll("a")].find((a) => a.getAttribute("href") === target).click();
        }, href);
        await page.waitForURL(new URL(href, base).href);
        await page.waitForTimeout(1500);
        return page.evaluate(state);
      };
      await page.goto(new URL(from, base).href, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(2500);

      const support = await go("/frakt-og-retur");
      assert.ok(support.soft, "client navigation");
      assert.ok(support.header && support.footer, "header and footer are visible");
      assert.equal(support.position, "sticky");
      assert.ok(support.gap >= 0, `breadcrumbs start ${support.gap}px below the header`);
      assert.ok(support.wordmark && !support.icon, "wordmark outside the front page");

      const home = await go("/");
      assert.ok(home.soft && home.header && home.footer);
      assert.equal(home.position, "fixed");
      assert.ok(home.icon && !home.wordmark, "icon on the front page");
    });
  }
}
