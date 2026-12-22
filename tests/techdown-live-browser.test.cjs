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
      const mobile = width < 768;
      const page = await browser.newPage({
        viewport: { width, height }, hasTouch: touch, isMobile: touch, reducedMotion: "reduce",
      });
      page.setDefaultTimeout(45000);
      const errors = [];
      const models = [];
      const aurora = new Set();
      page.on("pageerror", (e) => errors.push(e.message));
      await page.route("**/*", (route) => {
        const url = new URL(route.request().url());
        if (url.origin !== new URL(base).origin || route.request().method() !== "GET") return route.abort();
        if (url.pathname === "/api/cart") return route.fulfill({ json: { cart: { id: null, lines: [], totalQuantity: 0 }, warnings: [] } });
        if (url.pathname.endsWith(".glb")) models.push(url.pathname);
        if (url.pathname.startsWith("/images/techdown-3d/nordlys/")) aurora.add(url.pathname.split("/").at(-1));
        return route.continue();
      });
      const live = page.locator("#julestue-live");
      const button = (name) => live.getByRole("button", { name, exact: true });
      const current = live.locator("[data-selected=true] [data-status=ready]");
      const tabBar = page.getByRole("navigation", { name: "Hurtignavigasjon for mobil" });

      for (const path of ["/", campaign]) {
        models.length = 0;
        aurora.clear();
        const home = path === "/";
        const response = await page.goto(new URL(path, base).href, { waitUntil: "load" });
        assert.equal(response.status(), 200);
        await live.waitFor();
        await page.evaluate(() => document.fonts.ready);
        const heading = live.locator("h1");
        assert.equal(await heading.innerText(), "Utekos TechDown™");
        assert.equal(await live.locator("header h1").innerText(), "Utekos TechDown™");
        assert.equal(await page.locator("main").count(), 1);
        assert.equal(await page.locator("main h1").count(), 1);
        assert.equal(await live.getByRole("timer").count(), 0);
        assert.equal(await live.locator('time, a[href*="facebook.com"]').count(), 0);

        const action = live.getByRole("link", { name: home ? "Se julegaver" : "Velg størrelse" });
        assert.equal(await action.getAttribute("href"), home ? "/kampanje/julegaver" : "#bestselgere");
        assert.equal(await page.locator('[data-journey-section="hero"]').count(), 1);
        assert.equal(await live.getAttribute("data-tracking-promotion"), home ? "home-hero" : "julegaver-hero");
        assert.equal(await live.getAttribute("data-tracking-creative"), "Utekos TechDown™");
        assert.equal(await live.getAttribute("data-tracking-slot"), "hero");
        assert.equal(await action.getAttribute("data-tracking-hero-cta"), home ? "home_julegaver" : "julegaver_techdown");
        assert.equal(await live.evaluate((el) => el.closest("[data-tracking-route]")?.dataset.trackingRoute), path);
        assert.equal(await page.evaluate(() => window.scrollY), 0);

        const bounds = await live.boundingBox();
        assert(bounds.y >= 0 && bounds.y <= 110 && bounds.y + bounds.height <= height + 1);
        if (!home) assert.equal(await page.locator("#bestselgere").count(), 1);

        const glass = touch
          ? live.getByRole("group", { name: "Velg modus for plagget" })
          : button("Utforsk i 3D");
        const glassStyle = await glass.evaluate((el) => {
          const s = getComputedStyle(el);
          return { bg: s.backgroundColor, blur: s.backdropFilter || s.webkitBackdropFilter };
        });
        // The front page stands on clear night-blue glass on every screen, the campaign on Utekos green.
        assert.equal(glassStyle.bg, home ? "rgba(17, 20, 42, 0.42)" : "rgba(0, 26, 24, 0.54)");
        // Size is chosen on the product page, not in either hero.
        assert.equal(await live.locator("button[popovertarget], [popover]").count(), 0);
        assert.match(glassStyle.blur, /blur\(/);

        if (mobile) {
          assert.equal(await tabBar.isVisible(), true);
          const activeNav = tabBar.locator('[aria-current="page"]');
          assert.equal(await activeNav.innerText(), home ? "Hjem" : "Julegaver");
        } else {
          assert.equal(await tabBar.isVisible(), false);
        }

        if (touch) {
          await current.waitFor();
          assert.equal(await live.locator("[data-frame]:visible").count(), 1);
          assert.equal(await current.getAttribute("data-frame"), "Full lengde");
          const selectedColor = await button("Full lengde").evaluate((el) => getComputedStyle(el).color);
          assert.equal(selectedColor, home ? "rgb(17, 20, 42)" : "rgb(0, 23, 21)");
          assert.equal(models.filter((url) => url.endsWith("58d9221ba088.glb")).length, 1);

          for (const label of ["Jakke", "Parkas", "Oppjustert", "Full lengde"]) {
            await button(label).tap();
            await live.locator(`[data-frame="${label}"][data-status=ready]`).waitFor();
            assert.equal(await live.locator("[data-frame]:visible").count(), 1);
          }

          await button("3D og vinkel").tap();
          const sheet = live.locator("dialog[open]");
          await sheet.waitFor({ state: "visible" });
          assert.equal(await sheet.getByRole("button", { name: /Middels|Større/ }).count(), 0);
          const angleSelected = await sheet.getByRole("button", { name: "Skrått", exact: true }).evaluate((el) => {
            const { backgroundColor, color } = getComputedStyle(el);
            return { backgroundColor, color };
          });
          assert.deepEqual(angleSelected, { backgroundColor: "rgb(240, 238, 233)", color: home ? "rgb(17, 20, 42)" : "rgb(0, 23, 21)" });

          if (mobile) {
            const medHeight = (await sheet.boundingBox()).height;
            await sheet.getByRole("button", { name: "Utvid visning", exact: true }).tap();
            const largeHeight = (await sheet.boundingBox()).height;
            assert(largeHeight > medHeight, `expected large detent (${largeHeight}) > medium (${medHeight})`);
          }

          await sheet.getByRole("button", { name: "Nullstill visning", exact: true }).tap();
          await sheet.getByRole("button", { name: "Lukk 3D-valg", exact: true }).tap();
          await sheet.waitFor({ state: "hidden" });
        } else {
          const boxes = await live.locator("[data-frame]").evaluateAll((els) => els.map((el) => {
            const { x, top, right } = el.getBoundingClientRect();
            return { x, top, right, mode: el.dataset.frame };
          }));
          assert.deepEqual(boxes.map((b) => b.mode), ["Jakke", "Parkas", "Oppjustert", "Full lengde"]);
          assert.equal(new Set(boxes.map((b) => b.top)).size, 1);
          for (const [i, box] of boxes.entries()) assert(box.x >= (boxes[i - 1]?.right ?? 0) - 1 && box.right <= width);
          assert.equal(models.filter((u) => u.includes("58d9221ba088")).length, 0);
          if (home) {
            // One bar for all four modes. Pointing lights a garment, pressing enlarges it.
            const bar = live.getByRole("group", { name: "Velg modus for plagget" });
            assert.deepEqual(await bar.getByRole("button").allInnerTexts(), ["Jakke", "Parkas", "Oppjustert", "Full lengde"]);
            await button("Forstørr oppjustert").hover();
            await live.locator('[data-lit="true"] [data-frame="Oppjustert"]').waitFor();
            assert.equal(await live.locator("[data-frame]:visible").count(), 4);
          }
          await button("Utforsk i 3D").press("Enter");
          await page.waitForFunction(() => document.querySelectorAll("#julestue-live [data-status=ready]").length === 4);
          await button("Forstørr parkas").press("Enter");
          if (home) {
            assert.equal(await button("Forstørr parkas").getAttribute("aria-pressed"), "true");
            assert.equal(await live.locator("[data-frame]:visible").getAttribute("data-frame"), "Parkas");
            assert.equal(await button("Forstørr parkas").evaluate((el) => el === document.activeElement), true);
          }
          await button("Vis alle").press("Escape");
          await page.waitForFunction(() => document.activeElement.getAttribute("aria-label") === "Forstørr parkas");
        }

        const orbitHint = live.locator("[data-orbit-hint]");
        assert.equal(await orbitHint.getAttribute("data-visible"), "true");

        await live.locator("canvas").press("ArrowRight");
        assert.equal(await orbitHint.getAttribute("data-visible"), "false");
        if (touch) {
          await button("3D og vinkel").tap();
          const sheet = live.locator("dialog[open]");
          await sheet.waitFor({ state: "visible" });
          assert.equal(await sheet.getByRole("button", { name: "Skrått", exact: true }).getAttribute("aria-pressed"), "false");
          await sheet.getByRole("button", { name: "Bakfra", exact: true }).tap();
          assert.equal(await sheet.getByRole("button", { name: "Bakfra", exact: true }).getAttribute("aria-pressed"), "true");
          await sheet.getByRole("button", { name: "Lukk 3D-valg", exact: true }).tap();
          await sheet.waitFor({ state: "hidden" });
        } else {
          assert.equal(await button("Skrått").getAttribute("aria-pressed"), "false");
          await button("Bakfra").click();
          assert.equal(await button("Bakfra").getAttribute("aria-pressed"), "true");
        }

        await button("Fullskjerm").click();
        await button("Avslutt fullskjerm").click();
        assert.equal(await action.isVisible(), true);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);

        if (mobile) {
          await tabBar.getByRole("button", { name: "Søk i produkter og sider" }).tap();
          const searchDialog = page.getByRole("dialog", { name: "Søk" });
          await searchDialog.waitFor({ state: "visible" });
          await searchDialog.getByRole("button", { name: "TechDown", exact: true }).waitFor();
          await searchDialog.getByRole("button", { name: "Lukk søk", exact: true }).tap();
          await searchDialog.waitFor({ state: "hidden" });
        }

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
        // The front page loads its own fjord and stills, cut for the screen. The campaign loads none.
        if (!home) assert.deepEqual([...aurora], []);
        else if (!touch) {
          assert.deepEqual([...aurora].sort(),
            ["fjord-nordlys.webp", "forstevisning.webp", "jakke.webp", "oppjustert.webp", "parkas.webp"]);
        } else {
          assert(aurora.has("fjord-nordlys-portrett.webp") && aurora.has("forstevisning.webp"), [...aurora].join());
          assert(!aurora.has("fjord-nordlys.webp"), [...aurora].join());
        }
        assert.deepEqual(errors, []);
      }
    });
  }
}

test("Returning to either hero starts in full length after viewing Oppjustert", { skip: !base, timeout: 120000 }, async (t) => {
  const browser = await webkit.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== new URL(base).origin || route.request().method() !== "GET") return route.abort();
    if (url.pathname === "/api/cart") return route.fulfill({ json: { cart: { id: null, lines: [], totalQuantity: 0 }, warnings: [] } });
    return route.continue();
  });
  const home = page.locator('[data-live="home"]');
  const gifts = page.locator('[data-live="campaign"]');
  async function selectRaised(hero) {
    await hero.locator('[data-frame="Full lengde"][data-status="ready"]').waitFor();
    await hero.getByRole("button", { name: "Oppjustert", exact: true }).tap();
    await hero.locator('[data-frame="Oppjustert"][data-status="ready"]').waitFor();
  }
  async function expectFullLength(hero) {
    await hero.waitFor();
    assert.equal(await hero.locator("[data-selected=true] [data-frame]").getAttribute("data-frame"), "Full lengde");
    await hero.locator('[data-frame="Full lengde"][data-status="ready"]').waitFor();
    assert.equal(await hero.getByRole("button", { name: "Full lengde", exact: true }).getAttribute("aria-pressed"), "true");
  }
  await page.goto(new URL("/", base).href);
  await selectRaised(home);
  await home.getByRole("link", { name: "Se julegaver" }).tap();
  await selectRaised(gifts);
  await page.goBack();
  await expectFullLength(home);
  await page.goForward();
  await expectFullLength(gifts);
});
