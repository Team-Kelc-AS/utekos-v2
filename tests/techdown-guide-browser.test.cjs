/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const test = require('node:test');
const { chromium, webkit } = require('playwright');
const base = process.env.SIZE_GUIDE_BASE_URL;

for (const engine of [chromium, webkit]) {
  test(`TechDown size guide, reviews and 3D link (${engine.name()})`, {skip: !base,timeout:120000}, async () => {
    const browser = await engine.launch();
    try {
      const page = await browser.newPage({reducedMotion:'reduce'});
      await page.route('**/*', route => {
        const request = route.request();
        if (new URL(request.url()).origin !== new URL(base).origin || !['GET','HEAD'].includes(request.method())) return route.fulfill({status:204});
        return route.continue();
      });
      await page.goto(new URL('/produkter/utekos-techdown?farge=havdyp&storrelse=storre',base).href,{waitUntil:'domcontentloaded',timeout:60000});
      const guide = page.getByRole('dialog',{name:'Størrelsesguide',exact:true});
      const trigger = page.getByRole('button',{name:/Usikker på størrelsen/});
      const reviews = page.locator('a[href="#produktomtaler"]');
      await reviews.waitFor();
      await page.evaluate(() => document.fonts.ready);
      for (const width of [320,390,820,1366]) {
        await page.setViewportSize({width,height:850});
        const label = await page.getByText('Størrelse',{exact:true}).first().boundingBox();
        const rating = await reviews.boundingBox();
        const help = await trigger.boundingBox();
        assert.ok(rating.x >= label.x + label.width && Math.abs(rating.y-label.y)<2);
        assert.ok(width < 768 ? help.y > rating.y : help.y < rating.y);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth),width);
        await trigger.click();
        await guide.waitFor();
        await guide.getByRole('region',{name:'Måletabell for TechDown-størrelser'}).waitFor();
        await guide.getByText(/Legg plagget flatt/).waitFor();
        assert.equal(await guide.getByLabel('Høyde i cm').count(),0);
        assert.ok(await guide.evaluate(d=>d.scrollWidth<=d.clientWidth));
        if(process.env.GUIDE_SHOTS) await guide.screenshot({path:process.env.GUIDE_SHOTS+'/guide-'+width+'-'+engine.name()+'.png'});
        await page.keyboard.press('Escape');
        await guide.waitFor({state:'hidden'});
        assert.equal(await trigger.evaluate(el=>el===document.activeElement),true);
      }
      await reviews.click();
      await page.waitForURL(url=>url.hash==='#produktomtaler');
      await page.locator('#produktomtaler').waitFor();
      assert.equal(await page.getByRole('button',{name:/Hvorfor velge/}).count(), 0);
      const studio = page.getByRole('link',{name:'Se TechDown i 3D',exact:true});
      assert.equal(await studio.getAttribute('href'), '/produkter/utekos-techdown/3d');
      const dot = page.getByRole('button',{name:'Vis bilde 2',exact:true});
      await dot.click();
      await page.locator('[aria-label="Vis bilde 2"][aria-current="true"]').waitFor();
    } finally { await browser.close(); }
  });
}
