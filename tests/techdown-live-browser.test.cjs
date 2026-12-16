/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require("node:assert/strict");
const test = require("node:test");
const { chromium, webkit } = require("playwright");

const base = process.env.TECHDOWN_LIVE_BASE_URL;
const campaign = "/kampanje/julegaver";

for (const engine of [webkit, chromium]) {
  for (const [width, height] of [[390, 844], [820, 1180], [1440, 900]]) {
    test(`TechDown home and campaign (${engine.name()}, ${width}px)`, { skip: !base, timeout: 180000 }, async (t) => {
      const browser = await engine.launch();
      t.after(() => browser.close());
      const touch = width < 1400;
      const page = await browser.newPage({
        viewport: { width, height }, hasTouch: touch, isMobile: touch, reducedMotion: "reduce",
      });
      page.setDefaultTimeout(45000);
      const errors = [];
      const models = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.route("**/*", (route) => {
        const url = new URL(route.request().url());
        if (url.origin !== new URL(base).origin || route.request().method() !== "GET") return route.abort();
        if (url.pathname === "/api/cart") return route.fulfill({ json: { cart: { id: null, lines: [], totalQuantity: 0 }, warnings: [] } });
        if (url.pathname.endsWith(".glb")) models.push(url.pathname);
        return route.continue();
      });
      const live = page.locator("#julestue-live");
      const button = (name) => live.getByRole("button", { name, exact: true });
      const current = live.locator("[data-selected=true] [data-status=ready]");
      const size = live.locator("strong");
      for (const path of ["/", campaign]) {
        models.length = 0;
        const home = path === "/";
        const response = await page.goto(new URL(path, base).href, { waitUntil: "load" });
        assert.equal(response.status(), 200);
        await live.waitFor();
        await page.evaluate(() => document.fonts.ready);
        const heading = live.locator("h1");
        assert.equal(await heading.innerText(), "Utekos TechDown™");
        assert.equal(await page.locator("main").count(), 1);
        assert.equal(await page.locator("main h1").count(), 1);
        assert.equal(await live.getByRole("timer").count(), 0);
        assert.equal(await live.locator("header").innerText(), "Utekos TechDown™");
        assert.equal(await live.locator('time, a[href*="facebook.com"]').count(), 0);
        const action = live.getByRole("link", { name: home ? "Se julegaver" : "Velg størrelse" });
        assert.equal(await action.getAttribute("href"), home ? "/kampanje/julegaver" : "#bestselgere");
        assert.equal(await page.locator('[data-journey-section="hero"]').count(), 1);
        assert.equal(await live.getAttribute("data-tracking-promotion"), home ? "home-hero" : "julegaver-hero");
        assert.equal(await live.getAttribute("data-tracking-creative"), "Utekos TechDown™");
        assert.equal(await live.getAttribute("data-tracking-slot"), "hero");
        assert.equal(await action.getAttribute("data-tracking-hero-cta"), home ? "home_julegaver" : "julegaver_techdown");
        assert.equal(await live.evaluate(el => el.closest("[data-tracking-route]")?.dataset.trackingRoute), path);
        assert.equal(await page.evaluate(() => window.scrollY), 0);
        const bounds = await live.boundingBox();
        assert(bounds.y >= 0 && bounds.y <= 110 && bounds.y + bounds.height <= height + 1);
        if (!home) assert.equal(await page.locator("#bestselgere").count(), 1);
        const glass = touch
          ? live.getByRole("group", { name: "Vis plagget i en annen lengde" })
          : button("Utforsk i 3D");
        const panel = await glass.evaluate((el) => getComputedStyle(el).backgroundColor);
        assert.equal(panel, "rgba(0, 26, 24, 0.72)");
        if (touch) {
          await current.waitFor();
          assert.equal(await size.innerText(), "Middels");
          assert.equal(await live.locator("[data-frame]:visible").count(), 1);
          assert.equal(await current.getAttribute("data-frame"), "Full lengde");
          const colors = (el) => {
            const { backgroundColor, color } = getComputedStyle(el);
            return { backgroundColor, color };
          };
          const selected = await button("Full lengde").evaluate(colors);
          assert.equal(selected.backgroundColor, "rgb(255, 227, 189)");
          assert.deepEqual(await button("Skrått").evaluate(colors), selected);
          assert.equal(models.filter((url) => url.endsWith("58d9221ba088.glb")).length, 1);
          await button("Én størrelse ned").tap();
          assert.equal(await size.innerText(), "Liten");
          assert(await live.locator('[aria-label="Én størrelse ned"]').isDisabled());
          await button("Én størrelse opp").tap();
          await button("Én størrelse opp").tap();
          assert.equal(await size.innerText(), "Stor");
          assert(await live.locator('[aria-label="Én størrelse opp"]').isDisabled());
          for (const label of ["Jakke", "Parkas", "Oppjustert", "Full lengde"]) {
            await button(label).tap();
            await live.locator(`[data-frame="${label}"][data-status=ready]`).waitFor();
            assert.equal(await size.innerText(), "Stor");
          }
          await page.setViewportSize({ width: height, height: width });
          await button("Én størrelse ned").waitFor();
          assert.equal(await size.innerText(), "Stor");
          await page.setViewportSize({ width, height });
          await button("Nullstill visning").tap();
          assert.equal(await size.innerText(), "Middels");
        } else {
          const boxes = await live.locator("[data-frame]").evaluateAll((els) => els.map((el) => {
            const { x, top, right } = el.getBoundingClientRect();
            return { x, top, right, mode: el.dataset.frame };
          }));
          assert.deepEqual(boxes.map((b) => b.mode), ["Jakke", "Parkas", "Oppjustert", "Full lengde"]);
          assert.equal(new Set(boxes.map((b) => b.top)).size, 1);
          for (const [i, box] of boxes.entries()) assert(box.x >= (boxes[i - 1]?.right ?? 0) - 1 && box.right <= width);
          assert.equal(models.filter((u) => u.includes("58d9221ba088")).length, 0);
          await button("Utforsk i 3D").press("Enter");
          await page.waitForFunction(() => document.querySelectorAll("#julestue-live [data-status=ready]").length === 4);
          await button("Forstørr parkas").press("Enter");
          await button("Vis alle").press("Escape");
          await page.waitForFunction(() => document.activeElement.getAttribute("aria-label") === "Forstørr parkas");
        }
        await live.locator("canvas").press("ArrowRight");
        assert.equal(await button("Skrått").getAttribute("aria-pressed"), "false");
        await button("Bakfra").click();
        assert.equal(await button("Bakfra").getAttribute("aria-pressed"), "true");
        await button("Fullskjerm").click();
        await button("Avslutt fullskjerm").click();
        assert.equal(await action.isVisible(), true);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
        if (touch) {
          // Production injects this floating wrapper after hydration.
          await page.evaluate(() => {
            const badge = document.createElement("div");
            badge.id = "google-merchantwidget-iframe-wrapper";
            badge.style.cssText = "position:fixed;bottom:120px;left:16px;width:40px;height:40px";
            document.body.append(badge);
          });
          const badge = page.locator("#google-merchantwidget-iframe-wrapper");
          assert.equal(await badge.evaluate((el) => getComputedStyle(el).visibility), "hidden");
          await live.evaluate((el) => window.scrollBy({ top: el.getBoundingClientRect().bottom + 5, behavior: "instant" }));
          await badge.waitFor({ state: "visible" });
          await live.evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
          await badge.waitFor({ state: "hidden" });
        }
        assert.deepEqual(errors, []);
      }
    });
  }
}
