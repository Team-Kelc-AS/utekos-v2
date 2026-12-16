/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const { readFileSync } = require("node:fs");
const { test } = require("node:test");
const { chromium, webkit } = require("playwright");

const base = process.env.TECHDOWN_COMPARISON_BASE_URL;
const route = "/produkter/utekos-techdown/3d/sammenlign";
const files = [
  "techdown-liten-jakke-682df86a01d2.glb",
  "techdown-liten-parkas-8e7fd3a83b28.glb",
  "techdown-liten-oppjustert-b20a6c668d13.glb",
  "techdown-liten-forstevisning-58d9221ba088.glb",
];
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");

test("R13 garment files can share materials, samplers and image buffers", () => {
  const libraries = files.map((file) => {
    const glb = readFileSync("public/3d/" + file);
    assert.ok(file.endsWith(hash(glb).slice(0, 12) + ".glb"));
    const length = glb.readUInt32LE(12);
    const doc = JSON.parse(glb.subarray(20, 20 + length));
    assert.ok(doc.extensionsRequired.includes("EXT_meshopt_compression"));
    assert.ok(!doc.materials.some((m) => m.name.includes("Mannekeng")));
    const images = doc.images.map((image) => {
      const { byteOffset, byteLength } = doc.bufferViews[image.bufferView];
      const start = 28 + length + byteOffset;
      return hash(glb.subarray(start, start + byteLength));
    });
    assert.equal(images.length, 10);
    return { materials: doc.materials, textures: doc.textures, samplers: doc.samplers, images };
  });
  for (const library of libraries.slice(1)) assert.deepEqual(library, libraries[0]);
});

for (const [engine, width, height] of [[chromium, 1440, 900], [webkit, 390, 844]]) {
  test(`TechDown comparison at ${width}px, including delayed GLB, failure and retry`,
    { skip: !base, timeout: 120000 }, async (t) => {
      const browser = await engine.launch();
      t.after(() => browser.close());
      const mobile = width < 600;
      const page = await browser.newPage({
        viewport: { width, height }, hasTouch: mobile, isMobile: mobile, reducedMotion: "reduce",
      });
      const button = (name) => page.getByRole("button", { name, exact: true });
      const errors = [];
      const requests = new Set();
      page.on("pageerror", (error) => errors.push(error.message));
      let release;
      const hold = new Promise((resolve) => { release = resolve; });
      let fail = true;
      await page.route("**/*", async (intercept) => {
        const url = new URL(intercept.request().url());
        if (url.origin !== new URL(base).origin || intercept.request().method() === "POST") return intercept.abort();
        if (url.pathname.endsWith(".glb")) {
          requests.add(url.pathname);
          await hold;
          if (fail && url.pathname.includes("-jakke-")) {
            fail = false;
            return intercept.fulfill({ status: 503 });
          }
        }
        return intercept.continue();
      });
      const response = await page.goto(base + route, { waitUntil: "domcontentloaded" });
      assert.equal(response.status(), 200);
      await page.locator('[data-status="loading"]').first().waitFor();
      await page.waitForFunction(() => [...document.querySelectorAll("[data-frame] img")]
        .every((image) => image.naturalHeight && getComputedStyle(image).visibility === "visible"));
      assert.equal(await page.locator("[data-frame] img").count(), 4);
      release();
      await page.getByRole("alert").filter({ hasText: "stillbilder" }).waitFor();
      assert.ok(await page.locator('[data-frame="Jakke"] img').isVisible());
      await button("Prøv igjen").click();
      await page.waitForFunction(() => document.querySelectorAll('[data-status="ready"]').length === 4);
      assert.deepEqual(requests, new Set(files.map((file) => "/3d/" + file)));
      assert.equal(await page.locator("main").count(), 1);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      const canvas = page.locator("main canvas");
      await canvas.press("ArrowLeft");
      assert.equal(await button("Skrått").getAttribute("aria-pressed"), "false");
      await canvas.press("Home");
      assert.equal(await button("Skrått").getAttribute("aria-pressed"), "true");
      if (mobile) await button("Forstørr jakke").tap();
      else await button("Forstørr jakke").press("Enter");
      await button("Neste lengde").click();
      assert.equal(await page.locator("[data-frame]:visible").getAttribute("data-frame"), "Parkas");
      await button("Vis alle").click();
      assert.equal(await page.locator("[data-frame]:visible").count(), 4);
      await button("Fullskjerm").click();
      await button("Avslutt fullskjerm").waitFor();
      await button("Bakfra").click();
      assert.equal(await button("Bakfra").getAttribute("aria-pressed"), "true");
      await button("Avslutt fullskjerm").click();
      await button("Fullskjerm").waitFor();
      assert.deepEqual(errors, []);
    });
}

for (const [engine, width, height] of [[chromium, 1440, 900], [webkit, 390, 844]]) {
  test(`Christmas display at ${width}px keeps four Cycles stills in one row and loads 3D on request`,
    { skip: !base, timeout: 120000 }, async (t) => {
      const browser = await engine.launch();
      t.after(() => browser.close());
      const mobile = width < 600;
      const context = await browser.newContext({
        viewport: { width, height }, isMobile: mobile, hasTouch: mobile, reducedMotion: "reduce",
      });
      const page = await context.newPage();
      const errors = [];
      const urls = [];
      let resume;
      const hold = new Promise((resolve) => { resume = resolve; });
      let fail = true;
      page.on("pageerror", (error) => errors.push(error.message));
      const button = (name) => page.getByRole("button", { name, exact: true });
      await context.route("**/*", async (route) => {
        const url = new URL(route.request().url());
        if (url.origin !== new URL(base).origin || route.request().method() !== "GET") return route.abort();
        if (url.pathname.endsWith(".glb")) {
          urls.push(url.pathname);
          await hold;
          if (fail) {
            fail = false;
            return route.fulfill({ status: 503 });
          }
        }
        return route.continue();
      });
      const christmas = base + "/produkter/utekos-techdown/3d/jul";
      const readPosters = (tab) => tab.locator("[data-frame] img").evaluateAll((images) => images.map((image) => {
        const { width, height } = image.getBoundingClientRect();
        const fit = getComputedStyle(image).objectFit;
        // R13 has a 1:2 transparent frame. Cover only crops empty side margins.
        const projected = fit === "cover" ? Math.max(width * 2, height) : Math.min(width * 2, height);
        return { src: image.getAttribute("src"), projected, width };
      }));
      // Keep the original open. Reusing its tab cancels in-flight prefetches in WebKit.
      const reference = await context.newPage();
      reference.on("pageerror", (error) => errors.push(error.message));
      const original = await reference.goto(christmas + "/original", { waitUntil: "load" });
      assert.equal(original.status(), 200);
      const saved = await readPosters(reference);
      await page.bringToFront();
      assert.equal(saved.length, 4);
      const response = await page.goto(christmas, { waitUntil: "load" });
      assert.equal(response.status(), 200);
      await page.waitForFunction(() => [...document.querySelectorAll("[data-frame] img")]
        .filter((image) => image.naturalWidth === 576 && image.naturalHeight === 1152).length === 4);
      const current = await readPosters(page);
      for (const [index, frame] of current.entries()) {
        assert.equal(frame.src, saved[index].src);
        assert.ok(frame.projected > saved[index].projected * (mobile ? 1.45 : 1.15));
        assert.ok(2 * frame.width / frame.projected >= 0.78, "Leave room for sleeves at every angle");
      }
      const row = async () => {
        const frames = await page.locator("[data-frame]").evaluateAll((items) => items.map((el) => {
          const { top, left, right } = el.getBoundingClientRect();
          return { top, left, right, label: el.dataset.frame };
        }));
        assert.deepEqual(frames.map((item) => item.label), ["Jakke", "Parkas", "Oppjustert", "Full lengde"]);
        assert.equal(new Set(frames.map((item) => item.top)).size, 1);
        for (const [i, frame] of frames.entries()) {
          assert.ok(frame.left >= (frames[i - 1]?.right ?? 0) - 1 && frame.right <= width);
        }
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      };
      await row();
      assert.equal(urls.length, 0);
      if (mobile) await button("Forstørr jakke").tap();
      else await button("Utforsk i 3D").press("Enter");
      await page.locator('[data-status="loading"]').first().waitFor();
      assert.equal(await page.locator("[data-frame] img:visible").count(), mobile ? 1 : 4);
      resume();
      await page.getByRole("alert").filter({ hasText: "stillbilder" }).waitFor();
      if (mobile) assert.deepEqual(urls, ["/3d/" + files[0]]);
      await button("Prøv igjen").click();
      await page.locator('[data-status="ready"]').first().waitFor();
      if (mobile) await button("Vis alle").tap();
      await page.waitForFunction(() => document.querySelectorAll('[data-status="ready"]').length === 4);
      assert.deepEqual(new Set(urls), new Set(files.map((file) => "/3d/" + file)));
      await page.locator("main canvas").press("ArrowRight");
      assert.equal(await button("Skrått").getAttribute("aria-pressed"), "false");
      await button("Fullskjerm").click();
      await button("Avslutt fullskjerm").waitFor();
      await row();
      await button("Bakfra").click();
      assert.equal(await button("Bakfra").getAttribute("aria-pressed"), "true");
      await button("Avslutt fullskjerm").click();
      assert.deepEqual(errors, []);
    });
}
