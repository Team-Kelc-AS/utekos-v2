// Run against local Next.js. No analytics, external requests or purchases.
import assert from "node:assert/strict";
import { webkit } from "playwright";
const base = new URL("http://127.0.0.1:" + (process.env.PORT || "3000"));
const browser = await webkit.launch();
try {
  for (const [width, height] of [
    [390, 844],
    [320, 568],
    [844, 390],
    [1280, 820],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: true,
    });
    page.setDefaultTimeout(18000);
    const files = new Set(),
      errors = [];
    page.on("pageerror", (err) => errors.push(err.message.slice(0, 100)));
    await page.route("**/*", (route) => {
      const url = new URL(route.request().url());
      if (
        url.origin !== base.origin ||
        /^\/(api|__sgtm|_vercel|collect|metrics)\//.test(url.pathname)
      )
        return route.abort();
      files.add(url.pathname);
      return route.continue();
    });
    const response = await page.goto(new URL("/fittingroom/visning", base).href, {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    });
    assert.equal(response.status(), 200);
    // The dev-only Next toolbar covers the lower-left action on iPhone.
    await page.addStyleTag({
      content: "nextjs-portal{display:none!important}",
    });
    const frame = page.frameLocator(
      'iframe[src="/fittingroom/studio/index.html"]',
    );
    const get = (selector) => frame.locator(selector);
    const ready = async () => {
      await get("#stage[aria-busy=false]").waitFor();
      assert.equal(await get("#fallback").isVisible(), false);
    };
    await ready();
    if (process.env.SCREEN_DIR)
      await page.screenshot({
        path: process.env.SCREEN_DIR + "/next" + width + ".png",
      });
    const box = await get("#room").boundingBox();
    assert(box.width > 200 && box.height > 200);
    assert.equal(
      await get("body").evaluate((b) => b.scrollWidth <= innerWidth),
      true,
    );
    await get("#measure").click();
    await get("#zones button").first().waitFor();
    assert.match(await get("#zones").innerText(), /91 cm/);
    if (width === 390) {
      await get("#customize").click();
      await get("#height").fill("180");
      await get("#manualNeck").check();
      await get("#neckFloor").fill("155");
      await get("#save").click();
      await get("#sizePick").click();
      await get("#sizeMenu [role=option]").nth(2).click();
      await get("#compare").click();
      await ready();
      await get("#fit").click();
      assert.match(await get("#prediction").innerText(), /39 cm/);
      await get("#close").click();
      await get("#compare").click();
      for (const mode of ["full", "raised", "jacket", "parka"]) {
        await get("[data-mode=" + mode + "]").click();
        await ready();
        assert.equal(
          await get("[data-mode=" + mode + "]").getAttribute("aria-pressed"),
          "true",
        );
      }
      assert.match(await get("#shop").getAttribute("href"), /storrelse=stor$/);
      assert(!Array.from(files).some((file) => file.endsWith(".bin")));
    }
    assert.deepEqual(errors, []);
    console.log("OK", width, height, box);
    await page.close();
  }
} finally {
  await browser.close();
}
