/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const test = require('node:test');
const { chromium, webkit } = require('playwright');

const baseURL = process.env.KLARNA_RETURN_BASE_URL;

for (const [name, engine] of Object.entries({ chromium, webkit })) {
  test(`Network return clears the displayed cart only after a verified order (${name})`, { skip: !baseURL }, async () => {
    const browser = await engine.launch(engine === chromium ? { channel: process.env.BROWSER_CHANNEL } : {});
    try {
      const id = '00000000-0000-4000-8000-000000000001';
      const page = await browser.newPage();
      const operations = [];
      await page.route('**/*', route => {
        const request = route.request();
        const url = new URL(request.url());
        if (url.origin !== new URL(baseURL).origin) return route.fulfill({ status: 204 });
        if (url.pathname === '/api/klarna/network') {
          operations.push(request.postDataJSON());
          return route.fulfill({ json: { state: operations.length > 1 ? 'ordered' : 'pending' } });
        }
        return request.method() === 'GET' ? route.continue() : route.fulfill({ status: 204 });
      });
      const destination = new URL('/kjop/fullfort', baseURL);
      await page.goto(destination.href + '?attempt=' + id);
      await page.waitForURL(destination.href);
      assert.ok(operations.length >= 2);
      for (const operation of operations) assert.deepEqual(operation, { network: 'status', id });
      assert.equal(await page.locator('h1').innerText(), 'Din bestilling');
    } finally {
      await browser.close();
    }
  });
  test(`v2 reuses the same attempt during additional confirmation and preserves a changed cart (${name})`, { skip: !baseURL }, async () => {
    const browser = await engine.launch(engine === chromium ? {channel:process.env.BROWSER_CHANNEL}: {});
    try {
      for (const action of ['complete','abort','review']) {
        const id = '00000000-0000-4000-8000-000000000002';
        const page = await browser.newPage({viewport:{width:name === 'webkit'?390:1440,height:900}});
        const errors = [], calls = [];
        page.on('pageerror',error=>errors.push(error.message));
        await page.route('**/*',route=>{
          const request=route.request(), url=new URL(request.url());
          if (url.href==='https://js.klarna.com/web-sdk/v2/klarna.mjs') return route.fulfill({
            contentType:'application/javascript', headers:{'Access-Control-Allow-Origin':'*'},
            body:`export async function KlarnaSDK(options){
              if ('partnerAccountId' in options) throw Error('unexpected account option');
              const events={};
              return {Payment:{
                on:(event,fn)=>{events[event]=fn},off:event=>{delete events[event]},
                button:input=>({mount:selector=>{
                  const button=document.createElement('button');
                  button.textContent='Bekreft hos Klarna';
                  button.onclick=async()=>{
                    const data=await input.initiate();
                    if(data.paymentRequestUrl!=='https://pay.klarna.com/resume') throw Error('unexpected link');
                    events['${action}']();
                  };
                  document.querySelector(selector).append(button);
                }})
              }};
            }`
          });
          if (url.origin!==new URL(baseURL).origin) return route.fulfill({status:204});
          if (url.pathname==='/api/klarna/client-config') return route.fulfill({json:{client_id:'klarna_live_client_fixture',environment:'production'}});
          if (url.pathname==='/api/klarna/network'){
            const body = request.postDataJSON();
            calls.push(body);
            return route.fulfill({json:action==='review'?{state:'review'}:
              body.network==='cancel'?{state:'declined'}:
              calls.length<=2?{state:'confirm',paymentRequestUrl:'https://pay.klarna.com/resume'}:
              {state:'ordered',cartPreserved:true}});
          }
          return request.method()==='GET'?route.continue():route.fulfill({status:204});
        });
        const destination=new URL('/kjop/fullfort',baseURL);
        await page.goto(destination.href+'?attempt='+id);
        if(action==='review'){
          await page.getByText('Vi kan ikke bekrefte kjøpet',{exact:false}).waitFor();
          assert.equal(calls.length,1);
        } else {
          await page.getByText('Klarna trenger en ekstra bekreftelse.',{exact:false}).waitFor();
          assert.doesNotMatch(await page.locator('main').innerText(),/Se ordrebekreftelsen/);
          await page.getByRole('button',{name:'Bekreft hos Klarna'}).click();
          if(action==='abort') await page.getByText('Betalingen ble avbrutt',{exact:false}).waitFor();
          else {
            await page.waitForURL(destination.href+'?kontroller=handlekurv');
            await page.getByText('Vi lot handlekurven stå.',{exact:false}).waitFor();
          }
          assert.deepEqual(calls.map(c=>c.network),['status','status',action==='abort'?'cancel':'status']);
        }
        for(const body of calls) assert.deepEqual(body,{network:body.network,id});
        assert.deepEqual(errors,[]);
        await page.close();
      }
    }finally{await browser.close()}
  });
  test(`Klarna return page works without claiming payment from a query string (${name})`, { skip: !baseURL }, async () => {
    const browser = await engine.launch(engine === chromium ? { channel: process.env.BROWSER_CHANNEL } : {});
    try {
      for (const javaScriptEnabled of [true, false]) {
        for (const width of [390, 1440]) {
          const context = await browser.newContext({ javaScriptEnabled, viewport: { width, height: 900 } });
          // Render only: no production telemetry or payment requests.
          await context.route('**/*', route => {
            const request = route.request();
            const url = new URL(request.url());
            if (url.origin !== new URL(baseURL).origin || !['GET', 'HEAD'].includes(request.method()) || request.resourceType() === 'ping' || /\/(?:tr|collect)\/?$/.test(url.pathname)) {
              return route.fulfill({ status: 204 });
            }
            return route.continue();
          });
          const page = await context.newPage();
          const errors = [];
          page.on('pageerror', error => errors.push(error.message));
          const response = await page.goto(new URL('/kjop/fullfort?klarna_order_id=untrusted-fixture', baseURL).href, { waitUntil: 'load' });
          await page.evaluate(() => document.fonts.ready);
          if (javaScriptEnabled) await page.waitForTimeout(1000);
          assert.equal(response.status(), 200);
          assert.deepEqual(errors, []);
          assert.equal(await page.locator('h1').innerText(), 'Din bestilling');
          assert.match(await page.locator('meta[name="robots"]').getAttribute('content'), /noindex/);
          assert.doesNotMatch(await page.locator('main').innerText(), /untrusted-fixture|Betalingen din er registrert/);
          assert.equal(await page.getByRole('link', { name: 'Få hjelp med bestillingen' }).getAttribute('href'), '/kontaktskjema');
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), false);
          if (name === 'chromium' && javaScriptEnabled && process.env.KLARNA_SCREENSHOTS) await page.screenshot({ path: `${process.env.KLARNA_SCREENSHOTS}/utekos-klarna-return-${width}.png`, fullPage: true });
          await context.close();
        }
      }
    } finally {
      await browser.close();
    }
  });
}
