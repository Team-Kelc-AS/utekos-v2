/* eslint-disable @typescript-eslint/no-require-imports */
// Offline integration: the real runtime, observers, Parameter Builder and pinned
// Pixel transport run in Chromium. Every request is fulfilled or aborted; no
// GTM container, provider event, Shopify mutation or production URL is fetched.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const { chromium, webkit } = require('playwright');
const esbuild = require('esbuild');
const pixel = fs.readFileSync(
  process.env.META_PIXEL_SCRIPT_PATH ?? path.join(root, 'public/analytics/meta-pixel-canonical-v1.js'),
  'utf8',
);
let browser, safari, bundle, previewBundle;

async function buildHarness(environment) {
  const result = await esbuild.build({
    stdin: { contents: `export {browserTrackingEnabled,reportNavigation,attachCommerceTracking,prepareCanonicalCheckout,confirmCheckoutTracking,createBrowserEvent,dispatchEvent} from './src/lib/tracking/runtime';
      export {primeCustomerMatching,invalidateCustomerMatching} from './src/lib/analytics/customerMatching';
      export {completeKlarnaIdentity} from './src/assets/components/klarna/completeKlarnaIdentity';
      export {enrichCanonicalEventWithMetaAttribution} from './src/lib/analytics/enrichCanonicalEventWithMetaAttribution';
      export {observeStorefront,observeTrackedPage} from './src/lib/tracking/dom-observers';
      export {emitStorefrontAction} from './src/lib/tracking/browser-events';
      export {createCanonicalGenerateLead,buildGenerateLeadDataLayerEvent} from './src/lib/analytics/generateLeadEvent';
      export {recordVariantIntent} from './src/lib/tracking/variant-selection';
      export {applyMetaClickHandoff} from './src/lib/tracking/metaClickHandoff';
      import {createElement,useEffect} from 'react';
      import {createRoot,hydrateRoot} from 'react-dom/client';
      import {Accordion,AccordionItem,AccordionTrigger,AccordionContent} from './src/assets/components/ui/Accordion';
      import {useBrowserTrackingEnabled} from './src/lib/tracking/useBrowserTrackingEnabled';
      export function mountProductAccordion() {
        const container=document.createElement('div');document.querySelector('[data-tracking-product]').append(container);
        createRoot(container).render(createElement(Accordion,null,
          createElement(AccordionItem,{id:'materialer',value:'materialer'},
            createElement(AccordionTrigger,null,'Materialer'),
            createElement(AccordionContent,null,'Produktets materialer')),
          createElement(AccordionItem,{value:'funksjoner-0'},
            createElement(AccordionTrigger,null,'YKK® Dual V-Zip™'),
            createElement(AccordionContent,null,'Glidelås'))));
      }
      export function hydrateTrackingGate() {
        const container=document.createElement('div');container.id='hydrated-tracking-gate';document.body.append(container);
        window.__gateHydrationErrors=[];
        function Gate() {
          const enabled=useBrowserTrackingEnabled();
          useEffect(()=>{window.__gateReady=true},[]);
          return enabled?createElement('span',null,'enabled'):null;
        }
        // SSR intentionally produces empty markup because browser eligibility is unknown.
        hydrateRoot(container,createElement(Gate),{onRecoverableError(error){window.__gateHydrationErrors.push(error.message)}});
      }`, resolveDir: root, loader: 'ts' },
    absWorkingDir: root, bundle: true, format: 'iife', globalName: 'UtekosTrackingHarness', platform: 'browser', target: 'chrome120', write: false,
    // CSS Modules in the real Accordion need an output path even for an in-memory build.
    outfile: 'tracking-harness.js',
    define: { 'process.env.NEXT_PUBLIC_TRACKING_ENABLED': '"true"', 'process.env.NEXT_PUBLIC_VERCEL_ENV': JSON.stringify(environment), 'process.env.VERCEL_ENV': JSON.stringify(environment), 'process.env.NODE_ENV': '"production"', 'process.env': '{}' },
  });
  return result.outputFiles[0].text;
}
test.before(async () => {
  bundle = await buildHarness('production');
  previewBundle = await buildHarness('preview');
  browser = await chromium.launch({ headless: true });
  safari = await webkit.launch({ headless: true });
});
test.after(async () => { await browser?.close(); await safari?.close(); });

test('accepted Dun reservation projects one rich unvalued Pixel Lead with the server ID', async t => {
  const api = await fixture(t, 'https://utekos.no/produkter/utekos-dun');
  await api.waitFor('page_view');
  const entry = await api.page.evaluate(pageEvent => {
    const event = UtekosTrackingHarness.createCanonicalGenerateLead({
      eventId: crypto.randomUUID(), eventTime: '2026-10-10T10:00:00.000Z', environment: 'production',
      consent: pageEvent.consent, pageUrl: location.href, pageViewId: pageEvent.page_view_id,
      browserId: pageEvent.browser_id,
      customData: { submission_id: 'accepted-reservation', form_id: 'product_reservation_utekos_dun', lead_type: 'product_reservation',
        product_handle: 'utekos-dun', product_id: 'gid://shopify/Product/1', variant_id: 'gid://shopify/ProductVariant/67610887160056', color: 'Vargnatt', size: 'Small' },
    });
    const entry = UtekosTrackingHarness.buildGenerateLeadDataLayerEvent(event);
    UtekosTrackingHarness.emitStorefrontAction('utekos:accepted-lead', entry);
    UtekosTrackingHarness.emitStorefrontAction('utekos:accepted-lead', entry);
    return entry;
  }, api.events('page_view')[0]);
  await api.waitFor('generate_lead');
  const result = await api.page.evaluate(() => ({ leads: dataLayer.filter(event => event?.event === 'generate_lead'), pixel: window.__pixelCalls.filter(call => call[2] === 'Lead') }));
  assert.equal(result.leads.length, 1);
  assert.equal(result.pixel.length, 1);
  assert.equal(result.pixel[0][4].eventID, entry.event_id);
  assert.deepEqual(result.pixel[0][3], { form_id: 'product_reservation_utekos_dun', lead_type: 'product_reservation', product_handle: 'utekos-dun',
    product_id: 'gid://shopify/Product/1', variant_id: 'gid://shopify/ProductVariant/67610887160056', color: 'Vargnatt', size: 'Small' });
  assert.equal(api.events('generate_lead').length, 0, 'confirmed server Lead is never collected again');
});

function commerce(id = '1') {
  return { currency: 'NOK', value: 800, gross_value: 1000, tax_value: 200, items: [{
    item_id: `gid://shopify/ProductVariant/${id}`, product_id: 'gid://shopify/Product/1', variant_id: `gid://shopify/ProductVariant/${id}`,
    item_name: 'Fixture product', product_handle: 'test-product', item_brand: 'Utekos', item_variant: `Variant ${id}`,
    quantity: 1, unit_price: 800, gross_unit_price: 1000, tax_amount: 200, tax_rate: .25, taxable: true, price_includes_tax: true,
    available_for_sale: true, currently_not_in_stock: false, quantity_available: 10, selected_options: [{ name: 'Størrelse', value: id }], collection_ids: [], collection_titles: [],
  }] };
}
test('already available verified matching initializes Pixel without waiting and follows PageView, cart and checkout', async t => {
  const h = 'a'.repeat(64);
  const matching = { externalId: 'prospect_fixture', userData: {
    email_sha256: [h], google_email_sha256: ['b'.repeat(64)], phone_sha256: [h], e164_phone_sha256: ['c'.repeat(64)],
    first_name_sha256: [h], last_name_sha256: [h], postal_code_sha256: [h], state_sha256: [h], country_sha256: [h],
    date_of_birth_sha256: ['d'.repeat(64)], gender_sha256: ['e'.repeat(64)],
  }, location: { source: 'customer_provided', country_code: 'NO', postal_code: '5000', region_code: 'Vestland' } };
  const api = await fixture(t, undefined, { customerMatching: matching, matchingPreloaded: true });
  await api.waitFor('page_view');
  await api.page.evaluate(data => {
    UtekosTrackingHarness.dispatchEvent(UtekosTrackingHarness.createBrowserEvent('add_to_cart', { ...data, cart_id: 'cart_fixture', cart_mutation_id: 'mutation_fixture' }));
    UtekosTrackingHarness.dispatchEvent(UtekosTrackingHarness.createBrowserEvent('begin_checkout', { ...data, cart_id: 'cart_fixture', checkout_id: 'checkout_fixture', creation_revision: 'revision_fixture' }));
  }, commerce());
  await api.waitFor('add_to_cart'); await api.waitFor('begin_checkout');
  const pixelInit = await api.page.evaluate(() => __pixelCalls.find(call => call[0] === 'init'));
  assert.deepEqual(pixelInit[2], { external_id: matching.externalId, em: h, ph: h, fn: h, ln: h, zp: h, country: h, db: 'd'.repeat(64), ge: 'e'.repeat(64) });
  for (const name of ['page_view', 'add_to_cart', 'begin_checkout']) {
    const collected = api.events(name)[0];
    assert.deepEqual(collected.user_data, matching.userData); assert.equal(collected.external_id, matching.externalId);
    const browser = await api.page.evaluate(name => __canonicalBrowser.find(entry => entry.event === name).canonical_event, name);
    assert.deepEqual(browser.user_data, collected.user_data); assert.equal(browser.event_id, collected.event_id);
    assert.equal(browser.event_time, collected.event_time); assert.deepEqual(browser.click_id, collected.click_id);
  }
  assert.equal(api.requests.filter(request => request.path === '/api/identity/klarna/prospect').length, 1);
});
for (const safariMode of [false, true]) test(`first PageView does not wait for profile or login, and login cannot replay it (webkit=${safariMode})`, async t => {
  const api = await fixture(t, undefined, { matchingDelay: 1900, safariMode });
  await api.waitFor('page_view');
  assert.equal(await api.page.evaluate(() => window.__utekosCustomerMatchingSnapshot), undefined);
  assert.equal(api.events('page_view').length, 1);
  const first = api.events('page_view')[0];
  const pixel = await api.page.evaluate(() => __pixelCalls.filter(c => c[0] === 'trackSingle' && c[2] === 'PageView'));
  assert.equal(pixel.length, 1);
  assert.equal(pixel[0][4].eventID, first.event_id);
  await api.page.evaluate(() => UtekosTrackingHarness.completeKlarnaIdentity('fixture-validated-token-'.repeat(8)));
  await api.page.waitForTimeout(2100);
  assert.equal(api.events('page_view').length, 1);
  assert.equal(api.requests.filter(r => r.path === '/api/identity/klarna/complete').length, 1);
  const calls = await api.page.evaluate(() => __pixelCalls);
  assert.equal(calls.filter(c => c[0] === 'trackSingle' && c[2] === 'PageView').length, 1);
  assert.equal(calls.filter(c => c[2] === 'Login').length, 0);
  assert.equal(api.events('login').length, 0);
});

for (const safariMode of [false, true]) test(`successful login needs no browser follow-up when the page closes immediately (webkit=${safariMode})`, async t => {
  const api = await fixture(t, undefined, { safariMode });
  await api.waitFor('page_view');
  await api.page.evaluate(() => UtekosTrackingHarness.completeKlarnaIdentity('fixture-validated-token-'.repeat(8)));
  await api.page.close();
  assert.equal(api.requests.filter(r => r.path === '/api/identity/klarna/complete').length, 1);
  assert.equal(api.events('login').length, 0);
  assert.equal(api.events('page_view').length, 1);
});

const attr = value => JSON.stringify(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;');
function content(url, { longJourney = false } = {}) {
  const parsed = new URL(url);
  if (parsed.pathname === '/bli-forhandler' || parsed.pathname === '/bli-forhandler/pdf') {
    const isPdf = parsed.pathname.endsWith('/pdf');
    return `<main data-tracking-route="${parsed.pathname}"><h1>Forhandlerhenvendelse</h1>
      ${isPdf ? '' : '<a id="dealer-open" href="/bli-forhandler/pdf" data-tracking-cta="dealer_pdf_open" onclick="event.preventDefault()"><span>Åpne PDF</span></a>'}
      <a id="dealer-download" href="/images/kunnskap/forhandler-utfyllbar.pdf" data-tracking-cta="dealer_pdf_download" download onclick="event.preventDefault()">Last ned PDF</a>
      <form data-tracking-form="dealer_inquiry" data-tracking-form-name="${isPdf ? 'Forhandlersamarbeid PDF' : 'Forhandlersamarbeid'}" onsubmit="event.preventDefault()" novalidate>
        <input id="dealer-website" name="website" aria-label="Spamfelt">
        <input id="dealer-name" name="name" aria-label="Kontaktperson">
        <textarea id="dealer-message" name="message" aria-label="Melding"></textarea>
        <input id="dealer-privacy" name="privacy" type="checkbox" aria-label="Personvern">
        <button id="dealer-submit" type="submit" data-tracking-cta="${isPdf ? 'dealer_pdf_submit' : 'dealer_web_submit'}"><span>Send henvendelsen</span></button>
        <button id="dealer-disabled" type="button" data-tracking-cta="dealer_disabled" disabled>Venter</button>
      </form></main>`;
  }
  if (parsed.pathname === '/kampanje/julegaver') {
    // Same attributes as the static Christmas campaign: a purchase module and a gift card, each in its own list.
    return `<main data-tracking-route="${parsed.pathname}">
      <div data-journey-section="hero" data-tracking-promotion="julegaver-hero" data-tracking-creative="Utekos TechDown™" data-tracking-slot="hero">
        <h1>Utekos TechDown™</h1>
        <a href="#bestselgere" data-tracking-hero-cta="julegaver_techdown">Velg størrelse</a>
      </div>
      <section id="bestselgere" data-tracking-list="julegaver-techdown" data-tracking-list-name="Julegaver – Utekos TechDown™">
        <div id="purchase" data-tracking-commerce="${attr(commerce())}" style="height:300px;width:300px">
          <div data-tracking-size-guide><button id="campaign-size-guide" type="button" aria-haspopup="dialog" aria-expanded="false">Størrelsesguide</button></div>
        </div>
      </section>
      <div data-tracking-size-guide><button id="loose-size-guide" type="button" aria-haspopup="dialog" aria-expanded="false">Guide uten produkt</button></div>
      <section id="gavekort" data-tracking-list="julegaver-gavekort" data-tracking-list-name="Julegaver – gavekort" style="margin-top:1500px">
        <div id="gift-card" data-tracking-commerce="${attr(commerce('9'))}" style="height:200px;width:300px"><a id="gift-card-link" href="/produkter/gavekort" onclick="event.preventDefault()">Kjøp gavekort</a></div>
      </section></main>`;
  }
  if (parsed.pathname === '/produkter/test-product-hidden-heading') {
    // TechDown on mobile: the h1 is visually hidden by product.module.css while its row stays visible.
    return `<main data-tracking-route="${parsed.pathname}" style="min-height:3000px"><article data-tracking-product="${parsed.pathname}" data-tracking-selection="" data-tracking-commerce="${attr(commerce())}" style="display:block;padding-top:1200px">
      <div data-tracking-view-target style="display:flex;height:44px"><h1 style="position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0">Fixture product</h1><button type="button">Lagre</button></div>
    </article></main>`;
  }
  if (parsed.pathname.startsWith('/produkter/test-product')) {
    const id = parsed.searchParams.get('variant') || '1';
    const selection = parsed.searchParams.has('variant') ? `variant=${id}` : '';
    return `<main data-tracking-route="${parsed.pathname}" ${longJourney ? 'style="min-height:3500px"' : ''}><article data-tracking-product="${parsed.pathname}" data-tracking-selection="${selection}" data-tracking-commerce="${attr(commerce(id))}"><h1>Fixture product ${id}</h1></article>${longJourney ? '<section data-journey-section="reviews" style="position:absolute;top:1900px;height:250px;width:400px">Reviews fixture</section>' : ''}</main>`;
  }
  return `<main data-tracking-route="${parsed.pathname}" data-tracking-page="${Number(parsed.searchParams.get('page') ?? '1')}"><h1>Fixture list</h1><section data-tracking-list="fixture-list" data-tracking-list-name="Fixture list"><div id="card" data-tracking-commerce="${attr(commerce())}" style="height:200px;width:300px;margin-top:1000px"><a href="/produkter/test-product?variant=1">Fixture product</a></div></section></main>`;
}
async function fixture(t, initial = 'https://utekos.no/produkter/test-product?variant=1', { deferCommerce = false, deferObservers = false, preview = false, longJourney = false, gaDelay = 0, gaBlocked = false, safariMode = false, userAgent, documentReferrer, metaBackupDelay = 0, metaBackupBlocked = false, metaBackupRejected = false, metaAndroidResponse, metaIpDelay = 0, metaFirstIpDelay = 0, storedClicks, storedDurableClicks, metaCookie, metaHostFbcCookie, metaHostFbpCookie, metaFbpCookie, metaCookiesBlocked = false, metaContextFbc, metaContextFbp = 'fb.1.1700000000000.123456789', pixelConfigLockMs = 0, pixelReadinessSignal = true, customerMatching = null, matchingDelay = 0, matchingPreloaded = false, metaEdgeIp, collectorReply } = {}) {
  const context = await (safariMode ? safari : browser).newContext({ viewport: { width: 1000, height: 700 }, serviceWorkers: 'block', userAgent });
  t.after(() => context.close());
  await context.addInitScript(() => {
    window.__va = [];
    window.va = (type, data) => window.__va.push({type, ...data});
  });
  if (documentReferrer) await context.addInitScript(value => {
    Object.defineProperty(document, 'referrer', { configurable: true, get: () => value });
  }, documentReferrer);
  if (matchingPreloaded) await context.addInitScript(value => { window.__utekosCustomerMatchingSnapshot = value; }, customerMatching);
  if (storedClicks) await context.addInitScript(identifiers => {
    if (!sessionStorage.getItem('utekos_click_ids')) sessionStorage.setItem('utekos_click_ids', JSON.stringify(identifiers));
  }, storedClicks);
  if (storedDurableClicks) await context.addInitScript(identifiers => {
    if (!localStorage.getItem('utekos_click_ids_v1')) localStorage.setItem('utekos_click_ids_v1', JSON.stringify({ identifiers, updatedAt: new Date().toISOString() }));
  }, storedDurableClicks);
  if (metaAndroidResponse) await context.addInitScript(response => {
    const OriginalXHR = window.XMLHttpRequest;
    window.__androidBridgeCalls = 0;
    window.XMLHttpRequest = class extends OriginalXHR {
      open(...args) {
        this.nativeBridge = String(args[1]).startsWith('properties://browser/');
        if (!this.nativeBridge) return super.open(...args);
      }
      send(...args) {
        if (!this.nativeBridge) return super.send(...args);
        window.__androidBridgeCalls++;
        Object.defineProperties(this, {
          readyState: { value: 4 }, status: { value: response.status },
          responseText: { value: response.text },
        });
        queueMicrotask(() => this['on' + response.event]?.call(this, new ProgressEvent(response.event)));
      }
    };
  }, metaAndroidResponse);
  if (metaHostFbcCookie) await context.addCookies([{ name: '_fbc', value: metaHostFbcCookie, domain: 'utekos.no', path: '/' }]);
  if (metaCookie) await context.addCookies([{ name: '_fbc', value: metaCookie, domain: '.utekos.no', path: '/' }]);
  if (metaHostFbpCookie) await context.addCookies([{ name: '_fbp', value: metaHostFbpCookie, domain: 'utekos.no', path: '/produkter' }]);
  if (metaFbpCookie) await context.addCookies([{ name: '_fbp', value: metaFbpCookie, domain: '.utekos.no', path: '/' }]);
  if (metaCookiesBlocked) await context.addInitScript(() => Object.defineProperty(document, 'cookie', { get: () => '', set: () => {} }));
  const requests = [], forbidden = [], errors = [];
  let metaIpCalls = 0;
  const edgeRequests = [];
  t.after(() => { assert.deepEqual(forbidden, [], 'every external request must have an explicit offline fixture'); assert.deepEqual(errors, [], 'no uncaught browser errors'); });
  await context.route('**/*', async route => {
    const request = route.request(); const url = new URL(request.url());
    const body = request.postData();
    if (url.origin === 'https://utekos.no' && request.isNavigationRequest()) return route.fulfill({ contentType: 'text/html; charset=utf-8', body: `<!doctype html><html><head><meta charset="utf-8"><title>Tracking fixture</title><script>
      window.__pixelCalls=[];window.__canonicalBrowser=[];window.dataLayer=[];
      window.__metaBackupCalls=0;window.__pixelIdentity=[];
      if (${metaBackupDelay}>0 || ${metaBackupBlocked} || ${metaBackupRejected}) window.webkit={messageHandlers:{browserProperties:{postMessage(name){
        window.__metaBackupCalls++;
        if (${metaBackupRejected}) return Promise.reject(new Error('synthetic_native_rejection'));
        return new Promise(resolve=>{if(!${metaBackupBlocked})setTimeout(()=>resolve(name==='clickID'?'OfflineBackupClick':''),${metaBackupDelay})});
      }}}};
      window.__gaReadyAt=performance.now()+${gaDelay};window.__gaGetCount=0;
      dataLayer.push=function(...entries){for(const entry of entries){if(entry?.[0]==='get'&&typeof entry[3]==='function'){window.__gaGetCount++;if(!${gaBlocked})entry[3](performance.now()>=window.__gaReadyAt?(entry[2]==='client_id'?'123.456':'789'):undefined);}}return Array.prototype.push.apply(this,entries)};
      addEventListener('utekos:meta-canonical-browser-event',event=>window.__canonicalBrowser.push(event.detail));
      </script>${preview ? '' : '<script src="/analytics/meta-pixel-canonical-v1.js"></script>'}</head><body>${content(url, { longJourney })}<script src="/tracking-browser-fixture.js"></script><script>
      if(UtekosTrackingHarness.browserTrackingEnabled())UtekosTrackingHarness.primeCustomerMatching();UtekosTrackingHarness.reportNavigation();${deferCommerce ? '' : 'UtekosTrackingHarness.attachCommerceTracking();'}
      ${deferObservers ? '' : 'window.__stopObservers=UtekosTrackingHarness.observeTrackedPage();'}
      addEventListener('popstate',()=>{window.__stopObservers();UtekosTrackingHarness.reportNavigation();window.__stopObservers=UtekosTrackingHarness.observeTrackedPage()});
      </script></body></html>` });
    if (url.origin === 'https://utekos.no' && url.pathname === '/tracking-browser-fixture.js') return route.fulfill({ contentType: 'application/javascript', body: preview ? previewBundle : bundle });
    if (url.origin === 'https://utekos.no' && url.pathname === '/analytics/meta-pixel-canonical-v1.js') return route.fulfill({ contentType: 'application/javascript', body: pixel });
    if (url.href === 'https://connect.facebook.net/en_US/fbevents.js') return route.fulfill({ contentType: 'application/javascript', body: `var f=window.fbq;var locked=${pixelConfigLockMs}>0;if(${pixelReadinessSignal})f.instance={locks:{isLocked:function(){return locked}}};f.callMethod=function(){if(locked){f.queue.push(arguments);return}window.__pixelCalls.push(Array.from(arguments));window.__pixelIdentity.push({name:arguments[2],id:arguments[4]?.eventID,cookie:document.cookie})};for(var a of f.queue.splice(0))f.callMethod.apply(null,a);if(locked)setTimeout(function(){locked=false;for(var a of f.queue.splice(0))f.callMethod.apply(null,a)},${pixelConfigLockMs});` });
    if (url.origin === 'https://utekos.no' && url.pathname.startsWith('/api/')) {
      let json; try { json = JSON.parse(body); } catch { json = body; }
      requests.push({ path: url.pathname, body: json });
      if (url.pathname === '/api/identity/klarna/prospect') {
        if (matchingDelay) await new Promise(resolve => setTimeout(resolve, matchingDelay));
        return route.fulfill({ json: { matching: customerMatching } });
      }
      if (url.pathname === '/api/identity/klarna/complete') return route.fulfill({ json: { returnTo: '/produkter/test-product?variant=1' } });
      if (url.pathname === '/api/meta/client-ip') {
        const delay = ++metaIpCalls === 1 ? metaFirstIpDelay || metaIpDelay : metaIpDelay;
        if (delay) await new Promise(resolve => setTimeout(resolve, delay));
        return route.fulfill({ json: { client_ip_address: '192.0.2.1' } });
      }
      if (url.pathname === '/api/meta/parameter-context') return route.fulfill({
        headers: metaContextFbc ? { 'Set-Cookie': `_fbc=${metaContextFbc}; Domain=.utekos.no; Path=/` } : {},
        json: { fbp: metaContextFbp, ...(metaContextFbc ? { fbc: metaContextFbc } : {}) },
      });
      if (collectorReply && url.pathname === '/api/events/page-view') return route.fulfill(collectorReply);
      return route.fulfill({ status: 202, json: { status: 'accepted', event_id: json?.event_id } });
    }
    if (url.origin === 'https://utekos.no' && url.pathname === '/favicon.ico') return route.fulfill({ status: 204 });
    // Dual-stack sGTM edge echo for getIpFn. Blocked by default so the same-origin
    // IPv4 fallback stays the path under test unless a test opts in.
    if (url.origin === 'https://edge.utekos.no') {
      edgeRequests.push({ method: request.method(), path: url.pathname, headers: request.headers(), body: request.postData() });
      if (!metaEdgeIp) return route.abort('blockedbyclient');
      return route.fulfill({ headers: { 'Access-Control-Allow-Origin': 'https://utekos.no', 'Vary': 'Origin', 'Cache-Control': 'no-store, private' }, json: { client_ip_address: metaEdgeIp } });
    }
    forbidden.push(url.origin + url.pathname);
    return route.abort('blockedbyclient');
  });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(initial);
  await page.waitForFunction(() => typeof window.UtekosTrackingHarness === 'object').catch(async error => {
    throw new Error(`${error.message}\nFixture diagnostics: ${JSON.stringify(await page.evaluate(() => ({ title: document.title, scripts: Array.from(document.scripts, script => script.src), harness: typeof UtekosTrackingHarness, html: document.body.innerHTML.slice(0, 120) })))} errors=${JSON.stringify(errors)} forbidden=${JSON.stringify(forbidden)}`);
  });
  const events = name => requests.filter(request => request.path === `/api/events/${name.replaceAll('_', '-')}`).map(request => request.body);
  const journey = name => requests.filter(request => request.path === '/api/observability/journey' && request.body?.event_name === name).map(request => request.body);
  async function waitFor(name, count = 1) { await page.waitForFunction(({ name, count }) => window.dataLayer.filter(entry => entry?.event === name).length >= count, { name, count }); await new Promise(resolve => setTimeout(resolve, 50)); }
  async function waitForJourney(name, count = 1) {
    const deadline = Date.now() + 8000;
    while (journey(name).length < count && Date.now() < deadline) await new Promise(resolve => setTimeout(resolve, 20));
    assert.ok(journey(name).length >= count, `expected ${count} ${name} journey events`);
  }
  return { page, requests, events, journey, waitFor, waitForJourney, edgeRequests };
}

for (const crawlerName of ['Googlebot', 'AdsBot-Google', 'Storebot-Google', 'Google-Agent', 'GoogleOther', 'GoogleMessages', 'meta-externalads', 'meta-externalagent', 'meta-webindexer', 'facebookexternalhit', 'meta-externalfetcher'])
test(`${crawlerName} can read products without Pixel, customer events, identity or collector requests`, async t => {
  const api = await fixture(t, undefined, { userAgent: `Mozilla/5.0 Chrome/131.0 Safari/537.36 ${crawlerName}/1.1` });
  assert.equal(await api.page.locator('h1').textContent(), 'Fixture product 1');
  await api.page.evaluate(() => {
    UtekosTrackingHarness.reportNavigation();
    UtekosTrackingHarness.emitStorefrontAction('utekos:select-item', { fixture: true });
    dispatchEvent(new PageTransitionEvent('pagehide'));
  });
  await api.page.waitForTimeout(600);
  const state = await api.page.evaluate(() => ({
    events: dataLayer, pixel: window.__pixelCalls, canonical: window.__canonicalBrowser,
    fbq: typeof window.fbq, cookies: document.cookie,
    local: localStorage.length, session: sessionStorage.length,
  }));
  assert.deepEqual(api.requests, []);
  assert.deepEqual(state, { events: [], pixel: [], canonical: [], fbq: 'undefined', cookies: '', local: 0, session: 0 });
});

for (const crawler of [false, true]) test(`tracking hydration is stable and only enables ordinary visitors (crawler=${crawler})`, async t => {
  const api = await fixture(t, undefined, { userAgent: crawler ? 'meta-externalads/1.1' : 'Fixture browser' });
  await api.page.evaluate(() => UtekosTrackingHarness.hydrateTrackingGate());
  await api.page.waitForFunction(() => window.__gateReady);
  if (!crawler) await api.page.waitForFunction(() => document.getElementById('hydrated-tracking-gate').textContent === 'enabled');
  assert.equal(await api.page.locator('#hydrated-tracking-gate').textContent(), crawler ? '' : 'enabled');
  assert.deepEqual(await api.page.evaluate(() => window.__gateHydrationErrors), []);
});

for (const safariMode of [false, true]) test(`a product with a visually hidden heading reports one view when its title row is seen (${safariMode ? 'WebKit' : 'Chromium'})`, async t => {
  const api = await fixture(t, 'https://utekos.no/produkter/test-product-hidden-heading', { safariMode });
  await api.waitFor('page_view');
  await api.page.waitForTimeout(300);
  assert.equal(api.events('view_item').length, 0, 'the product is below the fold');
  await api.page.evaluate(() => scrollTo(0, 900));
  await api.waitFor('view_item');
  await api.page.evaluate(() => scrollTo(0, 0));
  await api.page.waitForTimeout(100);
  await api.page.evaluate(() => scrollTo(0, 900));
  await api.page.waitForTimeout(300);
  const events = api.events('view_item');
  assert.equal(events.length, 1);
  const pixel = await api.page.evaluate(() => window.__pixelCalls.filter(call => call[2] === 'ViewContent'));
  assert.equal(pixel.length, 1);
  assert.equal(pixel[0][4].eventID, events[0].event_id);
});

test('the product page marks its visible title row as the product view target', () => {
  const source = fs.readFileSync(path.join(root, 'src/assets/components/product/SelectedProduct.tsx'), 'utf8');
  assert.match(source, /<div className=\{styles\.titleRow\} data-tracking-view-target>/);
});

test('reviews below the purchase section report one section view only when they name the route', async t => {
  for (const marked of [false, true]) {
    const api = await fixture(t);
    await api.waitFor('page_view');
    // Same structure as the product page: the reviews are a later sibling of the
    // element that carries the product route, and they stream in after hydration.
    await api.page.evaluate(marked => {
      const column = document.createElement('div');
      if (marked) column.setAttribute('data-tracking-route', location.pathname);
      column.style.marginTop = '1500px';
      document.body.append(column);
      setTimeout(() => {
        column.innerHTML = '<section id="produktomtaler" data-journey-section="reviews" style="height:300px">Reviews</section>';
      }, 50);
    }, marked);
    await api.page.waitForSelector('#produktomtaler');
    const reviews = () => api.journey('section_view').filter(event => event.data.section_id === 'reviews');
    await api.page.waitForTimeout(1300);
    assert.equal(reviews().length, 0, 'reviews below the fold are not viewed');
    await api.page.locator('#produktomtaler').scrollIntoViewIfNeeded();
    await api.page.waitForTimeout(1500);
    await api.page.evaluate(() => window.scrollTo(0, 0));
    await api.page.waitForTimeout(100);
    await api.page.locator('#produktomtaler').scrollIntoViewIfNeeded();
    await api.page.waitForTimeout(1500);
    assert.equal(reviews().length, marked ? 1 : 0);
  }
});

test('the product page names the route around its reviews', () => {
  const source = fs.readFileSync(path.join(root, 'src/assets/components/product/ProductDetails.tsx'), 'utf8');
  assert.match(source, /className=\{styles\.reviewColumn\}\s+data-tracking-route=\{`\/produkter\/\$\{handle\}`\}/);
});

test('size guide dialog reports each opening without counting closing or other dialogs as accordion interactions', async t => {
  const api = await fixture(t);
  await api.waitFor('view_item');
  await api.page.evaluate(() => {
    const wrapper = document.createElement('div');
    wrapper.setAttribute('data-tracking-size-guide', '');
    // Same markup as OsCaravanSizeGuideDialog on the product page.
    wrapper.innerHTML = '<button id="size-guide" type="button" data-slot="button" aria-haspopup="dialog" aria-expanded="false" data-track="OsCaravanSizeGuideOpen">Størrelsesguide</button>';
    document.querySelector('[data-tracking-product]').append(wrapper);
    document.getElementById('size-guide').onclick = event => {
      const trigger = event.currentTarget;
      trigger.setAttribute('aria-expanded', String(trigger.getAttribute('aria-expanded') !== 'true'));
    };
  });
  await api.page.locator('#size-guide').click();
  await api.waitFor('size_guide_view');
  await api.page.locator('#size-guide').click();
  await api.page.locator('#size-guide').click();
  await api.waitFor('size_guide_view', 2);
  await api.page.evaluate(() => {
    for (const attribute of [['data-slot', 'dialog-trigger'], ['aria-haspopup', 'dialog']]) {
      const trigger = document.createElement('button');
      trigger.setAttribute(attribute[0], attribute[1]);
      trigger.setAttribute('aria-expanded', 'false');
      document.body.append(trigger);
      trigger.setAttribute('aria-expanded', 'true');
    }
  });
  await api.page.waitForTimeout(100);
  assert.equal(api.events('size_guide_view').length, 2);
  assert.deepEqual(api.events('size_guide_view').map(event => event.custom_data.open_sequence), [1, 2]);
  assert.equal(api.events('interact_with_accordion').length, 0);
  const sizeGuideCalls = await api.page.evaluate(() => window.__pixelCalls.filter(call => call[2] === 'SizeGuideView'));
  assert.deepEqual(sizeGuideCalls.map(call => call[0]), ['trackSingleCustom', 'trackSingleCustom']);
  assert.deepEqual(sizeGuideCalls.map(call => call[4].eventID), api.events('size_guide_view').map(event => event.event_id));
  assert.equal(sizeGuideCalls[0][3].guide_id, api.events('size_guide_view')[0].custom_data.guide_id);
  assert.deepEqual(sizeGuideCalls.map(call => call[3].open_sequence), [1, 2]);
});

test('automatic and scripted accordion openings are not product interactions', async t => {
  const api = await fixture(t);
  await api.waitFor('view_item');
  await api.page.evaluate(() => UtekosTrackingHarness.mountProductAccordion());
  const trigger = api.page.getByRole('button', { name: 'Materialer', exact: true });
  await trigger.evaluate(button => button.setAttribute('aria-expanded', 'true'));
  await trigger.evaluate(button => button.setAttribute('aria-expanded', 'false'));
  await trigger.evaluate(button => button.click());
  await api.page.waitForTimeout(150);
  assert.equal(api.events('interact_with_accordion').length, 0);
});

test('an accordion item without its own id reports a stable title-based accordion_id', async t => {
  const api = await fixture(t);
  await api.waitFor('view_item');
  await api.page.evaluate(() => UtekosTrackingHarness.mountProductAccordion());
  const trigger = api.page.getByRole('button', { name: 'YKK® Dual V-Zip™', exact: true });
  await trigger.click();
  await api.waitFor('interact_with_accordion');
  assert.match(await trigger.getAttribute('aria-controls'), /^base-ui-/);
  const [event] = api.events('interact_with_accordion');
  assert.equal(event.custom_data.accordion_id, 'ykk-dual-v-zip');
  assert.equal(event.custom_data.accordion_title, 'YKK® Dual V-Zip™');
});

for (const safariMode of [false, true]) test(`actual product Accordion reports each opening with commerce and identical Pixel identity (${safariMode ? 'WebKit' : 'Chromium'})`, async t => {
  const api = await fixture(t, undefined, { safariMode });
  await api.waitFor('view_item');
  await api.page.evaluate(() => UtekosTrackingHarness.mountProductAccordion());
  const trigger = api.page.getByRole('button', { name: 'Materialer', exact: true });
  await trigger.click();
  await api.waitFor('interact_with_accordion');
  await trigger.press('Enter');
  await trigger.press('Enter');
  await api.waitFor('interact_with_accordion', 2);
  const events = api.events('interact_with_accordion');
  assert.equal(events.length, 2, 'closing is not an opening');
  assert.deepEqual(events.map(event => event.custom_data.interaction_sequence), [1, 2]);
  for (const event of events) {
    assert.equal(event.custom_data.accordion_id, 'materialer');
    assert.equal(event.custom_data.accordion_title, 'Materialer');
    assert.equal(event.custom_data.interaction_type, 'open');
    assert.equal(event.custom_data.currency, 'NOK');
    assert.equal(event.custom_data.value, 800);
    assert.deepEqual(event.custom_data.items, commerce().items);
  }
  const calls = await api.page.evaluate(() => window.__pixelCalls.filter(call => call[2] === 'InteractWithAccordion'));
  assert.equal(calls.length, 2);
  assert.deepEqual(calls.map(call => call[4].eventID), events.map(event => event.event_id));
  assert.equal(calls[0][3].accordion_id, 'materialer');
  assert.equal(calls[0][3].accordion_title, 'Materialer');
  assert.equal(calls[0][3].interaction_type, 'open');
  assert.equal(calls[0][3].currency, 'NOK');
  assert.equal(calls[0][3].value, 1000);
  assert.equal(calls[0][3].net_value, 800);
  assert.equal(calls[0][3].tax_value, 200);
  assert.deepEqual(calls[0][3].content_ids, ['1']);
});

test('Pixel browser signal and collector retain identical canonical identity without hydration duplicates', async t => {
  const api = await fixture(t);
  await api.waitFor('page_view'); await api.waitFor('view_item');
  await api.page.evaluate(() => { UtekosTrackingHarness.reportNavigation(); UtekosTrackingHarness.reportNavigation(); });
  await api.page.waitForTimeout(600);
  const pages = api.events('page_view');
  assert.equal(pages.length, 1);
  assert.equal(api.events('view_item').length, 1);
  const received = await api.page.evaluate(() => ({ canonical: window.__canonicalBrowser, pixel: window.__pixelCalls }));
  const browserEvent = received.canonical.find(entry => entry.event === 'page_view').canonical_event;
  const pixelEvents = received.pixel.filter(entry => entry[2] === 'PageView');
  assert.equal(pixelEvents.length, 1);
  assert.equal(pixelEvents[0][4].eventID, pages[0].event_id);
  assert.equal(browserEvent.event_id, pages[0].event_id);
  assert.equal(browserEvent.event_time, pages[0].event_time);
  assert.equal(pages[0].consent.source, 'operator_policy');
  assert.equal(pages[0].browser_id.ga_client_id, '123.456');
});

const facebookInAppUserAgent = 'Mozilla/5.0 (iPhone; CPU iPhone OS 27_0_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/24A446 [FBAN/FBIOS;FBAV/503.0.0.56.104;FBDV/iPhone14,8;FBMD/iPhone;FBSN/iOS;IABMV/1]';

test('in-app browser keeps the click in the URL for another browser without a second PageView', async t => {
  const created = Date.now() - 60_000;
  const fbc = `fb.1.${created}.HandoffClick_aem_x.AQQCAQMC`;
  const fbp = `fb.1.${created}.HandoffBrowser`;
  const api = await fixture(t, undefined, { metaCookie: fbc, metaFbpCookie: fbp, userAgent: facebookInAppUserAgent });
  await api.waitFor('page_view');
  await api.page.evaluate(() => UtekosTrackingHarness.applyMetaClickHandoff());
  assert.equal(await api.page.evaluate(() => new URL(location.href).searchParams.get('utk_fbclid')), 'HandoffClick_aem_x');
  await api.page.evaluate(() => UtekosTrackingHarness.reportNavigation());
  await api.page.waitForTimeout(150);
  assert.equal(api.events('page_view').length, 1, 'the handoff key is not a navigation');
  for (const event of api.events('page_view')) assert.doesNotMatch(event.page_url, /utk_fbclid/);
});

test('no handoff outside the in-app browser or for a click older than 24 hours', async t => {
  const fresh = await fixture(t, undefined, { metaCookie: `fb.1.${Date.now() - 60_000}.FreshClick.AQQCAQMC` });
  await fresh.waitFor('page_view');
  await fresh.page.evaluate(() => UtekosTrackingHarness.applyMetaClickHandoff());
  assert.doesNotMatch(await fresh.page.evaluate(() => location.href), /utk_fbclid/);
  const old = await fixture(t, undefined, {
    metaCookie: `fb.1.${Date.now() - 25 * 60 * 60 * 1000}.OldClick.AQQCAQMC`, userAgent: facebookInAppUserAgent,
  });
  await old.waitFor('page_view');
  await old.page.evaluate(() => UtekosTrackingHarness.applyMetaClickHandoff());
  assert.doesNotMatch(await old.page.evaluate(() => location.href), /utk_fbclid/);
});

test('Pixel waits for SDK config before sending the original click', async t => {
  const first = Date.now() - 10000;
  const fbc = `fb.1.${first}.FirstClick`;
  const fbp = `fb.1.${first}.FirstBrowser`;
  const api = await fixture(t, undefined, { metaCookie: fbc, metaFbpCookie: fbp, pixelConfigLockMs: 1400 });
  await api.waitFor('page_view');
  const event = api.events('page_view')[0];
  const before = await api.page.evaluate(id => ({
    locked: fbq.instance.locks.isLocked(),
    calls: __pixelIdentity.filter(call => call.id === id),
  }), event.event_id);
  assert.equal(before.locked, true);
  assert.deepEqual(before.calls, []);
  await api.page.waitForFunction(id => __pixelIdentity.some(call => call.id === id), event.event_id);
  const sent = await api.page.evaluate(id => __pixelIdentity.find(call => call.id === id), event.event_id);
  assert.ok(sent.cookie.includes(`_fbc=${fbc}`));
  assert.ok(sent.cookie.includes(`_fbp=${fbp}`));
});

test('a clicked PageView keeps the matching timestamp across host and domain _fbc cookies', async t => {
  const observedAt = Date.now() - 24 * 60 * 60 * 1000;
  const prior = `fb.1.${observedAt - 1000}.OtherClick`;
  const matching = `fb.1.${observedAt}.MatchingClick`;
  const fbp = `fb.1.${observedAt}.BrowserId.AQQCAQMC`;
  const api = await fixture(t, 'https://utekos.no/produkter/test-product?fbclid=MatchingClick', {
    metaHostFbcCookie: prior,
    metaCookie: matching,
    metaFbpCookie: fbp,
  });
  await api.waitFor('page_view');
  const event = api.events('page_view')[0];
  assert.equal(event.click_id?.fbclid, 'MatchingClick');
  assert.ok(event.browser_id?.fbc?.startsWith(matching), JSON.stringify(event.browser_id));
  assert.equal(event.browser_id.fbc.split('.')[2], String(observedAt), 'existing click time must survive');
  await api.page.waitForFunction(id => __utekosMetaPixelState.dispatches[`PageView:${id}`], event.event_id);
  const delivered = await api.page.evaluate(id => ({
    pixel: __pixelIdentity.filter(call => call.id === id),
    cookie: document.cookie,
    dispatch: __utekosMetaPixelState.dispatches[`PageView:${id}`],
  }), event.event_id);
  assert.equal(delivered.pixel.length, 1, JSON.stringify({ ...delivered, browserId: event.browser_id }));
  assert.ok(delivered.cookie.split('; ').filter(part => part.startsWith('_fbc=')).every(part => part.includes('MatchingClick')));
});

test('same-click host and domain cookies retain the earliest original click time', async t => {
  const observedAt = Date.now() - 24 * 60 * 60 * 1000;
  const original = `fb.1.${observedAt}.MatchingClick`;
  const later = `fb.1.${observedAt + 1000}.MatchingClick`;
  for (const [hostCookie, domainCookie] of [[original, later], [later, original]]) {
    for (const initial of [
      'https://utekos.no/produkter/test-product?fbclid=MatchingClick',
      'https://utekos.no/produkter/test-product',
    ]) {
      const api = await fixture(t, initial, {
        metaHostFbcCookie: hostCookie,
        metaCookie: domainCookie,
        metaFbpCookie: `fb.1.${observedAt}.BrowserId.AQQCAQMC`,
      });
      await api.waitFor('page_view');
      const event = api.events('page_view')[0];
      assert.equal(event.browser_id?.fbc?.split('.')[2], String(observedAt));
      await api.page.waitForFunction(id => __utekosMetaPixelState.dispatches[`PageView:${id}`], event.event_id);
      const delivered = await api.page.evaluate(id => ({
        pixel: __pixelIdentity.filter(call => call.id === id),
        fbcCookies: document.cookie.split('; ').filter(part => part.startsWith('_fbc=')),
        dispatch: __utekosMetaPixelState.dispatches[`PageView:${id}`],
      }), event.event_id);
      assert.equal(delivered.pixel.length, 1, JSON.stringify({ delivered, browserId: event.browser_id }));
      assert.ok(delivered.fbcCookies.every(cookie => cookie.includes(String(observedAt))));
    }
  }
});

test('the first clicked PageView delivers the same identity to Pixel without preexisting _fbp', async t => {
  const api = await fixture(t, 'https://utekos.no/produkter/test-product?fbclid=FirstClick');
  await api.waitFor('page_view');
  const event = api.events('page_view')[0];
  await api.page.waitForFunction(id => __utekosMetaPixelState.dispatches[`PageView:${id}`], event.event_id);
  const delivered = await api.page.evaluate(id => ({
    pixel: __pixelIdentity.filter(call => call.id === id),
    cookies: document.cookie,
    dispatch: __utekosMetaPixelState.dispatches[`PageView:${id}`],
  }), event.event_id);
  assert.equal(event.click_id?.fbclid, 'FirstClick');
  assert.equal(delivered.pixel.length, 1, JSON.stringify({ ...delivered, browserId: event.browser_id }));
  assert.ok(delivered.cookies.includes(`_fbc=${event.browser_id.fbc}`));
  assert.ok(delivered.cookies.includes(`_fbp=${event.browser_id.fbp}`));
});

test('a PageView without a click selects the newest live _fbc cookie and refuses same-millisecond ties', async t => {
  const observedAt = Date.now() - 24 * 60 * 60 * 1000;
  const newestFbc = `fb.1.${observedAt + 1}.SecondClick`;
  const api = await fixture(t, 'https://utekos.no/produkter/test-product', {
    metaHostFbcCookie: `fb.1.${observedAt}.FirstClick`,
    metaCookie: newestFbc,
  });
  await api.waitFor('page_view');
  const event = api.events('page_view')[0];
  assert.equal(event.browser_id?.fbc, newestFbc);
  assert.equal(event.click_id?.fbclid, 'SecondClick');

  const tiedApi = await fixture(t, 'https://utekos.no/produkter/test-product', {
    metaHostFbcCookie: `fb.1.${observedAt}.TiedFirstClick`,
    metaCookie: `fb.1.${observedAt}.TiedSecondClick`,
  });
  await tiedApi.waitFor('page_view');
  const tiedEvent = tiedApi.events('page_view')[0];
  assert.equal(tiedEvent.browser_id?.fbc, undefined);
  assert.equal(tiedEvent.click_id?.fbclid, undefined);
});

test('a new URL click reaches Pixel despite an older host-scoped _fbc cookie', async t => {
  const observedAt = Date.now() - 10000;
  const oldFbc = `fb.1.${observedAt}.FirstClick`;
  const newFbc = `fb.1.${observedAt + 5000}.SecondClick`;
  const api = await fixture(t, 'https://utekos.no/produkter/test-product?fbclid=SecondClick', {
    metaHostFbcCookie: oldFbc,
    metaCookie: newFbc,
    metaContextFbp: `fb.1.${observedAt + 5000}.123456789`,
  });
  await api.waitFor('page_view');
  const event = api.events('page_view')[0];
  assert.equal(event.click_id?.fbclid, 'SecondClick');
  assert.equal(event.browser_id?.fbc, newFbc);
  await api.page.waitForFunction(id => __utekosMetaPixelState.dispatches[`PageView:${id}`], event.event_id);
  const delivered = await api.page.evaluate(id => ({
    pixel: __pixelIdentity.filter(call => call.id === id),
    dispatch: __utekosMetaPixelState.dispatches[`PageView:${id}`],
    cookies: document.cookie,
  }), event.event_id);
  assert.equal(delivered.pixel.length, 1, JSON.stringify(delivered));
  assert.ok(delivered.pixel[0].cookie.split('; ').filter(cookie => cookie.startsWith('_fbc='))
    .every(cookie => cookie === `_fbc=${newFbc}`), JSON.stringify(delivered));
  assert.ok(event.browser_id?.fbp);
  assert.ok(delivered.pixel[0].cookie.includes(`_fbp=${event.browser_id.fbp}`));
});

test('a live old _fbc cookie survives PageView and commerce without becoming a durable backup', async t => {
  const old = Date.now() - 174 * 24 * 60 * 60 * 1000;
  const fbc = `fb.1.${old}.LiveOldClick`;
  const api = await fixture(t, 'https://utekos.no/produkter/test-product', { metaCookie: fbc });
  await api.waitFor('page_view');
  await api.waitFor('view_item');
  await api.page.evaluate(value => {
    UtekosTrackingHarness.emitStorefrontAction('utekos:cart-mutation-confirmed', {
      id: 'old-cookie-mutation', event_time: new Date().toISOString(),
      cart_id: 'gid://shopify/Cart/fixture',
      changes: [{ event_name: 'add_to_cart', commerce: value }],
    });
  }, commerce());
  await api.waitFor('add_to_cart');
  const [pageView, viewItem, addToCart] = [
    api.events('page_view')[0], api.events('view_item')[0], api.events('add_to_cart')[0],
  ];
  for (const event of [pageView, viewItem, addToCart]) {
    assert.ok(event.browser_id?.fbc?.startsWith(fbc), event.event_name);
    assert.equal(event.click_id?.fbclid, 'LiveOldClick');
  }
  await api.page.waitForFunction(id => __pixelIdentity.some(call => call.id === id), addToCart.event_id);
  const pixel = await api.page.evaluate(id => __pixelIdentity.find(call => call.id === id), addToCart.event_id);
  assert.ok(pixel.cookie.includes(`_fbc=${fbc}`));
  const before = await api.page.evaluate(() => ({
    cookie: document.cookie,
    backup: JSON.parse(localStorage.getItem('utekos_meta_identifiers_v2') ?? '{}').fbc,
  }));
  assert.ok(before.cookie.includes(`_fbc=${fbc}`));
  assert.equal(before.backup, undefined, 'an old creation timestamp does not extend storage backup life');

  await api.page.context().clearCookies({ name: '_fbc' });
  await api.page.evaluate(() => {
    history.pushState({}, '', '/produkter');
    dispatchEvent(new PopStateEvent('popstate'));
  });
  await api.waitFor('page_view', 2);
  const later = api.events('page_view')[1];
  assert.equal(later.browser_id?.fbc, undefined);
  assert.equal(later.click_id?.fbclid, undefined);
});

test('a variant switch on a product page keeps the page view and sends no new PageView', async t => {
  const api = await fixture(t, 'https://utekos.no/produkter/test-product');
  await api.waitFor('page_view');
  const first = api.events('page_view')[0];
  await api.page.evaluate(() => {
    history.pushState({}, '', '/produkter/test-product?storrelse=middels');
    dispatchEvent(new PopStateEvent('popstate'));
  });
  await api.page.waitForTimeout(1500);
  assert.equal(api.events('page_view').length, 1, 'variant parameters are not a new page');
  await api.page.evaluate(() => {
    history.pushState({}, '', '/produkter');
    dispatchEvent(new PopStateEvent('popstate'));
  });
  await api.waitFor('page_view', 2);
  const second = api.events('page_view')[1];
  assert.notEqual(second.page_view_id, first.page_view_id);
  assert.equal(second.previous_page_view_id, first.page_view_id);
});

test('a variant switch that drops ad parameters after an ad click keeps the page view', async t => {
  const api = await fixture(t, 'https://utekos.no/produkter/test-product?storrelse=storre&utm_source=fb&utm_medium=Facebook_Mobile_Feed&audience=new_audience&campaign_id=1&ad_id=2');
  await api.waitFor('page_view');
  await api.page.evaluate(() => {
    history.replaceState({}, '', '/produkter/test-product?storrelse=stor');
    dispatchEvent(new PopStateEvent('popstate'));
  });
  await api.page.waitForTimeout(1500);
  assert.equal(api.events('page_view').length, 1, 'dropping ad parameters on a variant switch is not a new page');
});

test('Pixel sends a held event when its exact missing click cookie returns', async t => {
  const timestamp = Date.now() - 5000;
  const fbc = `fb.1.${timestamp}.RestoredClick`;
  const fbp = `fb.1.${timestamp}.RestoredBrowser`;
  const api = await fixture(t, undefined, { metaCookie: fbc, metaFbpCookie: fbp });
  await api.waitFor('page_view');
  const eventId = 'held-cookie-restoration';
  const missing = await api.page.evaluate(id => {
    const original = dataLayer.find(entry => entry?.event === 'page_view');
    document.cookie = '_fbc=; Domain=.utekos.no; Path=/; Max-Age=0';
    dispatchEvent(new CustomEvent('utekos:meta-canonical-browser-event', {
      detail: {
        ...original,
        event_id: id,
        canonical_event: { ...original.canonical_event, event_id: id },
      },
    }));
    return document.cookie;
  }, eventId);
  assert.ok(!missing.includes('_fbc='));
  await api.page.waitForTimeout(350);
  const before = await api.page.evaluate(id => ({
    sent: __utekosMetaPixelState.sent[`PageView:${id}`],
    pixel: __pixelIdentity.some(entry => entry.id === id),
  }), eventId);
  assert.equal(before.sent, undefined);
  assert.equal(before.pixel, false);

  await api.page.evaluate(value => {
    document.cookie = `_fbc=${value}; Domain=.utekos.no; Path=/`;
  }, fbc);
  await api.page.waitForFunction(id => __pixelIdentity.some(entry => entry.id === id), eventId);
  const pixel = await api.page.evaluate(id => __pixelIdentity.find(entry => entry.id === id), eventId);
  assert.ok(pixel.cookie.includes(`_fbc=${fbc}`));
  assert.ok(pixel.cookie.includes(`_fbp=${fbp}`));
});

test('Pixel keeps an old click out of the SDK queue when a new click arrives', async t => {
  const first = Date.now() - 10000;
  const fbc = `fb.1.${first}.FirstClick`;
  const fbp = `fb.1.${first}.FirstBrowser`;
  const api = await fixture(t, undefined, { metaCookie: fbc, metaFbpCookie: fbp, pixelConfigLockMs: 1400 });
  await api.waitFor('page_view');
  const event = api.events('page_view')[0];
  assert.ok(event.browser_id.fbc.startsWith(fbc));
  assert.equal(await api.page.evaluate(() => fbq.instance.locks.isLocked()), true);
  await api.page.evaluate(() => {
    const second = Date.now();
    document.cookie = `_fbc=fb.1.${second}.SecondClick; Path=/`;
    document.cookie = `_fbp=fb.1.${second}.SecondBrowser; Path=/`;
  });
  await api.page.waitForTimeout(1700);
  const state = await api.page.evaluate(id => ({
    calls: __pixelIdentity.filter(call => call.id === id),
    queued: fbq.queue.some(call => call[4]?.eventID === id),
    dispatch: __utekosMetaPixelState.dispatches[`PageView:${id}`],
    cookie: document.cookie,
  }), event.event_id);
  assert.deepEqual(state.calls, [], JSON.stringify(state));
  assert.equal(state.dispatch?.skipped, 'different_live_meta_identity', JSON.stringify(state));
  assert.equal(state.queued, false);
  assert.ok(api.events('page_view')[0].browser_id.fbc.startsWith(fbc), 'CAPI event retains the first click');
  const skipLogs = api.requests.filter(request => request.path === '/api/log' &&
    request.body?.data?.message === 'meta.pixel.skipped: different_live_meta_identity');
  assert.equal(skipLogs.length, 1);
  assert.equal(JSON.stringify(skipLogs[0].body).includes(fbc), false);
});

test('Pixel does not attach a later click to a PageView without fbc', async t => {
  const api = await fixture(t, undefined, { pixelConfigLockMs: 1400 });
  await api.waitFor('page_view');
  const event = api.events('page_view')[0];
  assert.equal(event.browser_id.fbc, undefined);
  await api.page.evaluate(() => {
    document.cookie = `_fbc=fb.1.${Date.now()}.LaterClick; Path=/`;
  });
  await api.page.waitForFunction(id =>
    __utekosMetaPixelState.dispatches[`PageView:${id}`]?.skipped === 'different_live_meta_identity', event.event_id);
  const calls = await api.page.evaluate(id => __pixelIdentity.filter(call => call.id === id), event.event_id);
  assert.deepEqual(calls, []);
});

test('Pixel observes a second tab cookie change before releasing the first tab event', async t => {
  const first = Date.now() - 10000;
  const fbc = `fb.1.${first}.FirstTabClick`;
  const fbp = `fb.1.${first}.FirstTabBrowser`;
  const api = await fixture(t, undefined, { metaCookie: fbc, metaFbpCookie: fbp, pixelConfigLockMs: 3000 });
  await api.waitFor('page_view');
  const event = api.events('page_view')[0];
  assert.equal(await api.page.evaluate(() => fbq.instance.locks.isLocked()), true);
  const second = await api.page.context().newPage();
  await second.goto('https://utekos.no/produkter/test-product?variant=2');
  // Let the second tab finish its own Meta collection first. Its completion
  // rewrites the identifiers it started from, which is not the new-click case.
  await second.waitForFunction(() => window.dataLayer.some(entry => entry?.event === 'page_view'));
  await second.waitForTimeout(50);
  await second.evaluate(() => {
    const clickTime = Date.now();
    document.cookie = `_fbc=fb.1.${clickTime}.SecondTabClick; Path=/`;
    document.cookie = `_fbp=fb.1.${clickTime}.SecondTabBrowser; Path=/`;
  });
  await api.page.waitForFunction(id =>
    __utekosMetaPixelState.dispatches[`PageView:${id}`]?.skipped === 'different_live_meta_identity', event.event_id);
  const calls = await api.page.evaluate(id => __pixelIdentity.filter(call => call.id === id), event.event_id);
  assert.deepEqual(calls, []);
});

test('Pixel leaves delivery to CAPI when SDK readiness cannot be verified', async t => {
  const api = await fixture(t, undefined, { pixelReadinessSignal: false });
  await api.waitFor('page_view');
  const event = api.events('page_view')[0];
  await api.page.waitForFunction(id =>
    __utekosMetaPixelState.dispatches[`PageView:${id}`]?.skipped === 'pixel_sdk_readiness_unverifiable', event.event_id);
  const calls = await api.page.evaluate(id => __pixelIdentity.filter(call => call.id === id), event.event_id);
  assert.deepEqual(calls, []);
  assert.equal(api.events('page_view').length, 1);
  const skipLogs = api.requests.filter(request => request.path === '/api/log' &&
    request.body?.data?.message === 'meta.pixel.skipped: pixel_sdk_readiness_unverifiable');
  assert.equal(skipLogs.length, 1);
});

test('Pixel does not release a queued event after marketing withdrawal', async t => {
  const timestamp = Date.now() - 10000;
  const api = await fixture(t, undefined, {
    metaCookie: `fb.1.${timestamp}.ConsentClick`,
    metaFbpCookie: `fb.1.${timestamp}.ConsentBrowser`,
    pixelConfigLockMs: 1400,
  });
  await api.waitFor('page_view');
  const event = api.events('page_view')[0];
  assert.equal(await api.page.evaluate(() => fbq.instance.locks.isLocked()), true);
  await api.page.evaluate(async () => {
    const current = dataLayer.find(entry => entry?.event === 'page_view').canonical_event;
    await UtekosTrackingHarness.enrichCanonicalEventWithMetaAttribution({
      ...current, consent: { ...current.consent, marketing: 'denied' },
    });
    window.__utekosConsentReloading = true;
  });
  await api.page.waitForTimeout(1700);
  const state = await api.page.evaluate(id => ({
    calls: __pixelIdentity.filter(call => call.id === id),
    queued: fbq.queue.some(call => call[4]?.eventID === id),
  }), event.event_id);
  assert.deepEqual(state.calls, []);
  assert.equal(state.queued, false);
});

test('Pixel cancels a queued event when a canonical event withdraws marketing consent', async t => {
  const timestamp = Date.now() - 10000;
  const api = await fixture(t, undefined, {
    metaCookie: `fb.1.${timestamp}.ConsentClick`,
    metaFbpCookie: `fb.1.${timestamp}.ConsentBrowser`,
    pixelConfigLockMs: 1400,
  });
  await api.waitFor('page_view');
  const event = api.events('page_view')[0];
  assert.equal(await api.page.evaluate(() => fbq.instance.locks.isLocked()), true);
  await api.page.evaluate(() => {
    const entry = dataLayer.find(item => item?.event === 'page_view');
    const deniedId = crypto.randomUUID();
    window.dispatchEvent(new CustomEvent('utekos:meta-canonical-browser-event', {
      detail: {
        ...entry,
        event_id: deniedId,
        canonical_event: {
          ...entry.canonical_event,
          event_id: deniedId,
          consent: { ...entry.canonical_event.consent, marketing: 'denied' },
        },
      },
    }));
  });
  await api.page.waitForTimeout(1700);
  const state = await api.page.evaluate(id => ({
    calls: __pixelIdentity.filter(call => call.id === id),
    dispatch: __utekosMetaPixelState.dispatches[`PageView:${id}`],
  }), event.event_id);
  assert.deepEqual(state.calls, []);
  assert.equal(state.dispatch?.skipped, 'marketing_consent_withdrawn');
});

test('Pixel cancels a missing-cookie wait when marketing consent is withdrawn', async t => {
  const timestamp = Date.now() - 5000;
  const fbc = `fb.1.${timestamp}.ConsentCookieClick`;
  const fbp = `fb.1.${timestamp}.ConsentCookieBrowser`;
  const api = await fixture(t, undefined, { metaCookie: fbc, metaFbpCookie: fbp });
  await api.waitFor('page_view');
  const eventId = 'held-consent-cookie';
  await api.page.evaluate(id => {
    const original = dataLayer.find(entry => entry?.event === 'page_view');
    document.cookie = '_fbc=; Domain=.utekos.no; Path=/; Max-Age=0';
    const held = {
      ...original,
      event_id: id,
      canonical_event: { ...original.canonical_event, event_id: id },
    };
    window.dispatchEvent(new CustomEvent('utekos:meta-canonical-browser-event', { detail: held }));
    window.dispatchEvent(new CustomEvent('utekos:meta-canonical-browser-event', {
      detail: {
        ...held,
        canonical_event: {
          ...held.canonical_event,
          consent: { ...held.canonical_event.consent, marketing: 'denied' },
        },
      },
    }));
  }, eventId);
  await api.page.evaluate(value => {
    document.cookie = `_fbc=${value}; Domain=.utekos.no; Path=/`;
  }, fbc);
  await api.page.waitForTimeout(450);
  const state = await api.page.evaluate(id => ({
    calls: __pixelIdentity.filter(call => call.id === id),
    dispatch: __utekosMetaPixelState.dispatches[`PageView:${id}`],
  }), eventId);
  assert.deepEqual(state.calls, []);
  assert.equal(state.dispatch?.skipped, 'marketing_consent_withdrawn');
});

for (const safariMode of [false, true]) {
  const engine = safariMode ? 'WebKit' : 'Chromium';
  test(`${engine}: cold Google initialization after 500 ms enriches first events before collector and Pixel`, async t => {
    const api = await fixture(t, undefined, { gaDelay: 1250, safariMode });
    await api.page.waitForFunction(() => window.__canonicalBrowser.some(entry => entry.event === 'page_view'));
    assert.equal(api.events('page_view').length, 1, 'Pixel waits for the collector');
    const early = await api.page.evaluate(() => ({
      event: window.__canonicalBrowser.find(entry => entry.event === 'page_view').canonical_event,
      time: performance.now(), readyAt: window.__gaReadyAt,
    }));
    assert.ok(early.time >= early.readyAt, 'Pixel waits for Google readiness');
    await api.waitFor('page_view'); await api.waitFor('view_item');
    for (const name of ['page_view', 'view_item']) {
      const events = api.events(name);
      assert.equal(events.length, 1);
      assert.equal(events[0].browser_id.ga_client_id, '123.456');
      assert.equal(events[0].browser_id.ga_session_id, '789');
      const dataLayer = await api.page.evaluate(name => window.dataLayer.find(entry => entry.event === name).canonical_event, name);
      assert.equal(dataLayer.browser_id.ga_client_id, events[0].browser_id.ga_client_id);
      assert.equal(dataLayer.browser_id.ga_session_id, events[0].browser_id.ga_session_id);
      assert.equal(dataLayer.event_id, events[0].event_id);
    }
    assert.equal(api.events('page_view')[0].event_id, early.event.event_id);
    assert.equal(api.events('page_view')[0].event_time, early.event.event_time);
    assert.ok(early.event.browser_id.fbp);
    assert.equal(api.events('page_view')[0].browser_id.fbp, early.event.browser_id.fbp, 'Google enrichment preserves Meta IDs');
    const gets = await api.page.evaluate(() => window.__gaGetCount);
    assert.ok(gets <= 14, `first page/product share one readiness attempt (${gets} get commands)`);
    await api.page.waitForTimeout(300);
    assert.equal(await api.page.evaluate(() => window.__gaGetCount), gets, 'retry timers stop after success');
  });

  test(`${engine}: pagehide flushes a blocked Google wait once with original identity`, async t => {
    const api = await fixture(t, undefined, { gaBlocked: true, safariMode });
    await api.page.waitForFunction(() => window.__gaGetCount > 0);
    await api.page.evaluate(() => dispatchEvent(new PageTransitionEvent('pagehide')));
    await api.waitFor('page_view');
    const early = await api.page.evaluate(() => window.__canonicalBrowser.find(entry => entry.event === 'page_view').canonical_event);
    const event = api.events('page_view')[0];
    assert.equal(event.event_id, early.event_id);
    assert.equal(event.event_time, early.event_time);
    assert.equal(event.browser_id.ga_client_id, undefined);
    assert.equal(event.browser_id.ga_session_id, undefined);
    await api.page.waitForTimeout(300);
    assert.equal(api.events('page_view').length, 1);
  });
}

test('blocked Google readiness times out without inventing IDs or stopping delivery', async t => {
  const api = await fixture(t, undefined, { gaBlocked: true });
  await api.waitFor('page_view'); await api.waitFor('view_item');
  assert.equal(api.events('page_view').length, 1);
  assert.equal(api.events('page_view')[0].browser_id.ga_client_id, undefined);
  assert.equal(api.events('page_view')[0].browser_id.ga_session_id, undefined);
  const gets = await api.page.evaluate(() => window.__gaGetCount);
  await api.page.waitForTimeout(300);
  assert.equal(await api.page.evaluate(() => window.__gaGetCount), gets);
});

for (const gaBlocked of [false, true]) {
test(`checkout preparation uses the identity budget and remains bounded (blocked=${gaBlocked})`, async t => {
  const api = await fixture(t, undefined, { gaBlocked, gaDelay: 1250 });
  const result = await api.page.evaluate(async commerce => {
    const start = performance.now();
    const event = await UtekosTrackingHarness.prepareCanonicalCheckout({
      id: 'gid://shopify/Cart/fixture', commerce,
      checkout: { checkout_id: 'fixture-checkout', creation_revision: 'fixture-revision' },
    }, 'shopify');
    const preparedMs = performance.now() - start;
    await UtekosTrackingHarness.confirmCheckoutTracking(event);
    return { event, preparedMs, totalMs: performance.now() - start };
  }, commerce());
  assert.ok(result.preparedMs < 2600, `preparation: ${result.preparedMs} ms`);
  assert.ok(result.totalMs < 3100, `confirmation: ${result.totalMs} ms`);
  await api.waitFor('begin_checkout');
  assert.equal(api.events('begin_checkout').length, 1);
  assert.equal(api.events('begin_checkout')[0].event_id, result.event.event_id);
  assert.equal(api.events('begin_checkout')[0].event_time, result.event.event_time);
  assert.equal(api.events('begin_checkout')[0].browser_id.ga_client_id, gaBlocked ? undefined : '123.456');
});
}

for (const safariMode of [false, true]) {
test(`Meta first dispatch and immediate checkout retain a delayed in-app click (webkit=${safariMode})`, async t => {
  const api = await fixture(t, 'https://utekos.no/produkter/test-product', { metaBackupDelay: 1900, safariMode });
  // Start checkout while the first PageView's native SDK collection is pending.
  const checkout = await api.page.evaluate(async commerce => {
    const event = await UtekosTrackingHarness.prepareCanonicalCheckout({
      id: 'gid://shopify/Cart/fixture', commerce,
      checkout: { checkout_id: 'fixture-checkout', creation_revision: 'fixture-revision' },
    }, 'shopify');
    await UtekosTrackingHarness.confirmCheckoutTracking(event);
    return event;
  }, commerce());
  await api.waitFor('page_view'); await api.waitFor('view_item'); await api.waitFor('begin_checkout');
  const state = await api.page.evaluate(() => ({
    calls: __pixelIdentity, canonical: __canonicalBrowser, backupCalls: __metaBackupCalls,
  }));
  const first = api.events('page_view')[0];
  assert.match(first.browser_id.fbc, /^fb\.\d+\.\d+\.OfflineBackupClick\./);
  assert.equal(checkout.browser_id.fbc, first.browser_id.fbc, 'checkout preserves complete fbc including timestamp');
  for (const [eventName, pixelName] of [['page_view', 'PageView'], ['view_item', 'ViewContent'], ['begin_checkout', 'InitiateCheckout']]) {
    const sent = api.events(eventName);
    assert.equal(sent.length, 1);
    assert.equal(sent[0].browser_id.fbc, first.browser_id.fbc);
    const browserEvent = state.canonical.find(entry => entry.event === eventName).canonical_event;
    assert.equal(browserEvent.browser_id.fbc, first.browser_id.fbc);
    assert.equal(browserEvent.event_id, sent[0].event_id);
    const pixels = state.calls.filter(call => call.name === pixelName);
    assert.equal(pixels.length, 1);
    assert.equal(pixels[0].id, sent[0].event_id);
    assert.ok(pixels[0].cookie.includes(first.browser_id.fbc));
  }
  assert.equal(state.backupCalls, 1, 'concurrent events share one SDK collection');
  assert.equal(api.requests.filter(r => r.path === '/api/meta/client-ip').length, 1);
});
}

test('Meta first dispatch keeps URL click and collected IP when IP takes longer than 1.5 seconds', async t => {
  const api = await fixture(t, 'https://utekos.no/produkter/test-product?fbclid=OfflineUrlClick', { metaIpDelay: 1900 });
  await api.waitFor('page_view'); await api.waitFor('view_item');
  const first = api.events('page_view')[0];
  assert.match(first.browser_id.fbc, /\.OfflineUrlClick\./);
  const state = await api.page.evaluate(() => ({ cookie: document.cookie, calls: __pixelIdentity, backupCalls: __metaBackupCalls }));
  assert.match(state.cookie, /_fbi=192\.0\.2\.1/);
  assert.equal(state.backupCalls, 0);
  assert.ok(state.calls.find(call => call.name === 'PageView').cookie.includes('_fbi='));
  assert.equal(api.requests.filter(r => r.path === '/api/meta/client-ip').length, 1);
});

test('Meta getIpFn stores the dual-stack edge IPv6 without cookies, preflight or same-origin fallback', async t => {
  const api = await fixture(t, 'https://utekos.no/produkter/test-product?fbclid=OfflineUrlClick', { metaEdgeIp: '2606:4700:4700::1111' });
  await api.waitFor('page_view'); await api.waitFor('view_item');
  const first = api.events('page_view')[0];
  assert.match(first.browser_id.fbc, /\.OfflineUrlClick\./);
  const cookie = await api.page.evaluate(() => decodeURIComponent(document.cookie));
  assert.match(cookie, /_fbi=2606:4700:4700::1111\./);
  assert.equal(api.edgeRequests.length, 1);
  const [edge] = api.edgeRequests;
  assert.equal(edge.method, 'POST');
  assert.equal(edge.body, null);
  assert.equal(edge.headers.cookie, undefined);
  assert.equal(edge.headers['content-type'], undefined);
  assert.equal(edge.headers.referer, undefined);
  assert.equal(api.requests.filter(r => r.path === '/api/meta/client-ip').length, 0);
});

for (const safariMode of [false, true]) {
test(`Meta recovered click replaces stale raw click through checkout (webkit=${safariMode})`, async t => {
  const api = await fixture(t, 'https://utekos.no/produkter/test-product', {
    metaBackupDelay: 150, safariMode, storedClicks: { fbclid: 'OfflinePreviousClick', ttclid: 'OfflineTikTokClick' },
  });
  await api.waitFor('page_view'); await api.waitFor('view_item');
  const checkout = await api.page.evaluate(async commerce => UtekosTrackingHarness.prepareCanonicalCheckout({
    id: 'gid://shopify/Cart/fixture', commerce,
    checkout: { checkout_id: 'fixture-checkout', creation_revision: 'fixture-revision' },
  }, 'shopify'), commerce());
  const first = api.events('page_view')[0];
  for (const event of [first, api.events('view_item')[0], checkout]) {
    assert.equal(event.click_id.fbclid, 'OfflineBackupClick');
    assert.equal(event.click_id.ttclid, 'OfflineTikTokClick');
    assert.equal(event.browser_id.fbc, first.browser_id.fbc);
  }
  const stored = await api.page.evaluate(() => ({
    session: JSON.parse(sessionStorage.getItem('utekos_click_ids')),
    local: JSON.parse(localStorage.getItem('utekos_click_ids_v1')).identifiers,
  }));
  assert.equal(stored.session.fbclid, 'OfflineBackupClick');
  assert.equal(stored.local.fbclid, 'OfflineBackupClick');
  const browserEvent = await api.page.evaluate(() => __canonicalBrowser.find(e => e.event === 'page_view').canonical_event);
  assert.equal(browserEvent.click_id.fbclid, first.click_id.fbclid);
  assert.equal(browserEvent.browser_id.fbc, first.browser_id.fbc);
});
}

test('Meta restored cookie takes precedence over stale raw storage, while a new URL click wins both', async t => {
  const timestamp = Date.now();
  const cookie = `fb.1.${timestamp}.OfflineRestoredClick`;
  const api = await fixture(t, 'https://utekos.no/produkter/test-product', {
    metaCookie: cookie, storedClicks: { fbclid: 'OfflinePreviousClick' },
  });
  await api.waitFor('page_view');
  assert.equal(api.events('page_view')[0].click_id.fbclid, 'OfflineRestoredClick');
  assert.equal(api.events('page_view')[0].browser_id.fbc.split('.')[2], String(timestamp));
  await api.page.evaluate(() => { history.pushState({}, '', '/produkter/test-product?fbclid=OfflineNewUrlClick'); dispatchEvent(new PopStateEvent('popstate')); });
  await api.waitFor('page_view', 2);
  const current = api.events('page_view')[1];
  assert.equal(current.click_id.fbclid, 'OfflineNewUrlClick');
  assert.match(current.browser_id.fbc, /\.OfflineNewUrlClick\./);
  assert.equal(await api.page.evaluate(() => JSON.parse(sessionStorage.getItem('utekos_click_ids')).fbclid), 'OfflineNewUrlClick');
});

for (const invalidFbclid of ['X'.repeat(501), '%ZZ']) {
test(`Meta rejects invalid URL fbclid without losing a valid click (${invalidFbclid.length > 500 ? 'oversized' : 'malformed'})`, async t => {
  const cookie = `fb.1.${Date.now()}.OfflineValidClick`;
  const api = await fixture(t, `https://utekos.no/produkter/test-product?fbclid=${invalidFbclid}`, { metaCookie: cookie });
  await api.waitFor('page_view');
  const event = api.events('page_view')[0];
  assert.equal(event.browser_id.fbc, cookie);
  assert.equal(event.click_id.fbclid, 'OfflineValidClick');
  const persisted = await api.page.evaluate(() => ({
    session: JSON.parse(sessionStorage.getItem('utekos_click_ids'))?.fbclid,
    cookie: document.cookie,
  }));
  assert.equal(persisted.session, 'OfflineValidClick');
  assert.ok(persisted.cookie.includes(`_fbc=${cookie}`));
  assert.ok(event.page_url.includes('fbclid='), 'canonical page URL remains the observed URL');
  assert.ok(api.requests.some(r => r.path === '/api/meta/parameter-context' && !new URL(r.body.page_url).searchParams.has('fbclid')),
    'server fallback receives a URL without the invalid click');
});
test(`Meta invalid URL fbclid is not stored or sent without a prior cookie (${invalidFbclid.length > 500 ? 'oversized' : 'malformed'})`, async t => {
  const api = await fixture(t, `https://utekos.no/produkter/test-product?fbclid=${invalidFbclid}`, {
    storedClicks: { fbclid: 'Y'.repeat(501), ttclid: 'OfflineTikTokClick' },
    storedDurableClicks: { fbclid: 'Y'.repeat(501), epik: 'OfflinePinterestClick' },
    metaContextFbp: `fb.1.${Date.now()}.123456789`,
  });
  await api.waitFor('page_view');
  const event = api.events('page_view')[0];
  assert.equal(event.browser_id?.fbc, undefined);
  assert.equal(event.click_id?.fbclid, undefined);
  assert.equal(event.click_id?.ttclid, 'OfflineTikTokClick');
  assert.equal(event.click_id?.epik, 'OfflinePinterestClick');
  assert.ok(event.browser_id?.fbp, 'Meta browser ID still arrives through the server fallback');
  const persisted = await api.page.evaluate(() => ({
    session: JSON.parse(sessionStorage.getItem('utekos_click_ids')),
    durable: JSON.parse(localStorage.getItem('utekos_click_ids_v1')),
  }));
  assert.equal(persisted.session.fbclid, undefined);
  assert.equal(persisted.durable.identifiers.fbclid, undefined);
  assert.equal(persisted.durable.identifiers.epik, 'OfflinePinterestClick');
  assert.ok(api.requests.some(r => r.path === '/api/meta/parameter-context' && !new URL(r.body.page_url).searchParams.has('fbclid')),
    'server fallback receives a URL without the invalid click');
});
}

test('Meta accepts a 500-character URL click at the SDK boundary', async t => {
  const click = 'Z'.repeat(500);
  const api = await fixture(t, `https://utekos.no/produkter/test-product?fbclid=${click}`);
  await api.waitFor('page_view');
  const event = api.events('page_view')[0];
  assert.equal(event.click_id.fbclid, click);
  assert.equal(event.browser_id.fbc.split('.')[3], click);
});

test('Meta chooses the first literal fbclid query key over an earlier encoded key', async t => {
  const api = await fixture(t, 'https://utekos.no/produkter/test-product?%66bclid=EncodedKeyClick&fbclid=LiteralClick');
  await api.waitFor('page_view');
  const event = api.events('page_view')[0];
  assert.equal(event.click_id.fbclid, 'LiteralClick');
  assert.equal(event.browser_id.fbc.split('.')[3], 'LiteralClick');
  assert.equal(await api.page.evaluate(() => JSON.parse(sessionStorage.getItem('utekos_click_ids')).fbclid), 'LiteralClick');
});

for (const invalidFirst of ['%ZZ', '%20%20']) {
test(`Meta rejects an invalid first literal fbclid even when a later duplicate is valid (${invalidFirst})`, async t => {
  const api = await fixture(t, `https://utekos.no/produkter/test-product?fbclid=${invalidFirst}&fbclid=LaterClick`, {
    metaContextFbp: `fb.1.${Date.now()}.123456789`,
  });
  await api.waitFor('page_view');
  const event = api.events('page_view')[0];
  assert.equal(event.click_id?.fbclid, undefined);
  assert.equal(event.browser_id?.fbc, undefined);
  assert.ok(event.browser_id?.fbp);
  assert.equal(await api.page.evaluate(() => JSON.parse(sessionStorage.getItem('utekos_click_ids'))?.fbclid), undefined);
});
}

test('Meta accepts an encoded percent sign as an opaque click byte', async t => {
  const api = await fixture(t, 'https://utekos.no/produkter/test-product?fbclid=%25ZZ');
  await api.waitFor('page_view');
  const event = api.events('page_view')[0];
  assert.equal(event.click_id.fbclid, '%ZZ');
  assert.equal(event.browser_id.fbc.split('.')[3], '%ZZ');
});

test('Meta browser Parameter Builder escapes dotted fbclid as __DOT__ and round-trips raw click_id', async t => {
  const api = await fixture(t, 'https://utekos.no/produkter/test-product?fbclid=IwY2xjaw.DotTest~1');
  await api.waitFor('page_view');
  const event = api.events('page_view')[0];
  const segments = event.browser_id.fbc.split('.');
  assert.equal(segments.length, 5);
  assert.equal(segments[3], 'IwY2xjaw__DOT__DotTest~1');
  assert.equal(event.click_id.fbclid, 'IwY2xjaw.DotTest~1');
});

test('Meta browser Parameter Builder survives malformed percent-escape in document.referrer without URIError', async t => {
  const api = await fixture(t, 'https://utekos.no/produkter/test-product', {
    documentReferrer: 'https://l.facebook.com/?fbclid=%E0%A4%A',
  });
  await api.waitFor('page_view');
  const event = api.events('page_view')[0];
  assert.match(event.browser_id?.fbp ?? '', /^fb\.1\.\d+\.\d+\./);
  assert.equal(event.browser_id?.fbc, undefined);
  assert.deepEqual(
    api.requests.filter(request => request.path === '/api/log' && request.body.event === 'client_error'),
    [],
    'malformed document.referrer must not trigger a client error beacon'
  );
  assert.equal(
    api.requests.some(request => request.path === '/api/meta/parameter-context'),
    false,
    'client Parameter Builder should succeed without falling back to /api/meta/parameter-context'
  );
});

test('Meta browser Parameter Builder preserves valid .utekos.no _fbp when a corrupt host-only _fbp precedes it', async t => {
  const validFbp = `fb.1.${Date.now() - 60_000}.158371138.ZZZZZZZZ`;
  const api = await fixture(t, 'https://utekos.no/produkter/test-product', {
    metaHostFbpCookie: 'corrupt',
    metaFbpCookie: validFbp,
  });
  await api.waitFor('page_view');
  const event = api.events('page_view')[0];
  assert.equal(event.browser_id?.fbp, validFbp);
  const rawCookie = await api.page.evaluate(() => document.cookie);
  assert.ok(
    rawCookie.includes(`_fbp=${validFbp}`),
    `expected valid .utekos.no _fbp to survive without being overwritten by a newly minted cookie, got: ${rawCookie}`
  );
  assert.equal(
    api.requests.some(request => request.path === '/api/meta/parameter-context'),
    false,
    'client Parameter Builder should preserve the valid _fbp without server fallback'
  );
});

for (const safariMode of [false, true]) {
for (const cookieMutation of ['deleted', 'reminted']) {
test(`Meta preserves first PageView identifiers when browser cookies are ${cookieMutation} before product view (webkit=${safariMode})`, async t => {
  const fbc = `fb.1.${Date.now()}.OfflineLandingClick.AQQCAQMC`;
  const fbp = `fb.1.${Date.now()}.123456789.AQQCAQMC`;
  const api = await fixture(t, 'https://utekos.no/produkter/test-product?fbclid=OfflineLandingClick', {
    deferCommerce: true, deferObservers: true, metaCookie: fbc, metaFbpCookie: fbp, safariMode,
  });
  await api.waitFor('page_view');
  const pageView = api.events('page_view')[0];
  assert.equal(pageView.browser_id.fbc, fbc);
  assert.equal(pageView.browser_id.fbp, fbp);
  assert.equal(api.events('view_item').length, 0);

  const afterMutation = await api.page.evaluate(mutation => {
    if (mutation === 'deleted') {
      document.cookie = '_fbc=; Domain=.utekos.no; Path=/; Max-Age=0';
      document.cookie = '_fbp=; Domain=.utekos.no; Path=/; Max-Age=0';
    } else {
      const remintedAt = Date.now() + 1000;
      document.cookie = `_fbc=fb.1.${remintedAt}.OfflineLandingClick.AQYCAQMC; Domain=.utekos.no; Path=/`;
      document.cookie = `_fbp=fb.1.${remintedAt}.987654321.AQYCAQMC; Domain=.utekos.no; Path=/`;
    }
    return document.cookie;
  }, cookieMutation);
  assert.ok(!afterMutation.includes(`_fbc=${fbc}`), 'the original click cookie is absent before product view');
  assert.ok(!afterMutation.includes(`_fbp=${fbp}`), 'the original browser cookie is absent before product view');
  await api.page.evaluate(() => { window.__stopObservers = UtekosTrackingHarness.observeTrackedPage(); });
  await api.waitFor('view_item');
  const productView = api.events('view_item')[0];
  assert.equal(productView.browser_id.fbc, fbc, 'the original click timestamp survives');
  assert.equal(productView.browser_id.fbp, fbp, 'the original browser ID survives');
  const pixel = await api.page.evaluate(() => __pixelIdentity.find(p => p.name === 'ViewContent'));
  assert.ok(pixel?.cookie.includes(`_fbc=${fbc}`), 'Pixel can read the restored click cookie');
  assert.ok(pixel?.cookie.includes(`_fbp=${fbp}`), 'Pixel can read the restored browser cookie');
  assert.deepEqual(api.requests.filter(request => request.path === '/api/log' && request.body.event === 'client_error'), [],
    'successful cookie restoration must not be logged as a client error');
});
}
}

for (const safariMode of [false, true]) {
test(`Meta failed cookie restoration logs one safe reason and preserves event identifiers (webkit=${safariMode})`, async t => {
  const fbc = `fb.1.${Date.now()}.OfflineLandingClick.AQQCAQMC`;
  const fbp = `fb.1.${Date.now()}.123456789.AQQCAQMC`;
  const api = await fixture(t, 'https://utekos.no/produkter/test-product?fbclid=OfflineLandingClick', {
    deferCommerce: true, deferObservers: true, metaCookie: fbc, metaFbpCookie: fbp, safariMode,
  });
  await api.waitFor('page_view');
  const report = api.page.waitForRequest(request => request.url().endsWith('/api/log'));
  const restored = await api.page.evaluate(async event => {
    Object.defineProperty(document, 'cookie', { get: () => '', set: () => {} });
    const first = await UtekosTrackingHarness.enrichCanonicalEventWithMetaAttribution(event);
    await UtekosTrackingHarness.enrichCanonicalEventWithMetaAttribution(event);
    return first;
  }, api.events('page_view')[0]);
  const payload = (await report).postDataJSON();
  assert.equal(payload.data.message, 'MetaCookieContinuityRestoreFailed');
  assert.equal(restored.browser_id.fbc, fbc);
  assert.equal(restored.browser_id.fbp, fbp);
  assert.deepEqual(restored.click_id, api.events('page_view')[0].click_id);
  assert.doesNotMatch(JSON.stringify(payload), /OfflineLandingClick|AQQCAQMC|123456789/);
  assert.equal(api.requests.filter(request => request.path === '/api/log').length, 1);
});
}

for (const safariMode of [false, true]) {
test(`Meta preserves the first click timestamp across a document navigation after cookie loss (webkit=${safariMode})`, async t => {
  const fbc = `fb.1.${Date.now()}.OfflineLandingClick.AQQCAQMC`;
  const fbp = `fb.1.${Date.now()}.123456789.AQQCAQMC`;
  const api = await fixture(t, 'https://utekos.no/produkter/test-product?fbclid=OfflineLandingClick', {
    deferObservers: true, metaCookie: fbc, metaFbpCookie: fbp, safariMode,
  });
  await api.waitFor('page_view');
  assert.equal(api.events('page_view')[0].browser_id.fbc, fbc);
  await api.page.evaluate(() => {
    document.cookie = '_fbc=; Domain=.utekos.no; Path=/; Max-Age=0';
    document.cookie = '_fbp=; Domain=.utekos.no; Path=/; Max-Age=0';
  });
  await api.page.reload();
  await api.waitFor('page_view');
  await api.page.waitForFunction(() => window.__canonicalBrowser.some(e => e.event === 'page_view'));
  assert.equal(api.events('page_view').length, 2);
  assert.equal(api.events('page_view')[1].browser_id.fbc, fbc);
  assert.equal(api.events('page_view')[1].browser_id.fbp, fbp);
  const pixel = await api.page.evaluate(() => __pixelIdentity.find(p => p.name === 'PageView'));
  assert.ok(pixel?.cookie.includes(`_fbc=${fbc}`));
  assert.ok(pixel?.cookie.includes(`_fbp=${fbp}`));
});
}

for (const safariMode of [false, true]) {
test(`Meta restores the original full identifiers in a new tab after cookie loss (webkit=${safariMode})`, async t => {
  const timestamp = Date.now();
  const fbc = `fb.1.${timestamp}.OfflineLandingClick.AQQCAQMC`;
  const fbp = `fb.1.${timestamp}.123456789.AQQCAQMC`;
  const api = await fixture(t, 'https://utekos.no/produkter/test-product?fbclid=OfflineLandingClick', {
    metaCookie: fbc, metaFbpCookie: fbp, safariMode,
  });
  await api.waitFor('page_view');
  assert.equal(api.events('page_view')[0].browser_id.fbc, fbc);
  assert.equal(await api.page.evaluate(() => JSON.parse(localStorage.getItem('utekos_meta_identifiers_v2')).fbc), fbc);
  await api.page.evaluate(() => {
    document.cookie = '_fbc=; Domain=.utekos.no; Path=/; Max-Age=0';
    document.cookie = '_fbp=; Domain=.utekos.no; Path=/; Max-Age=0';
  });
  const context = api.page.context();
  await api.page.close();
  const second = await context.newPage();
  await second.goto('https://utekos.no/produkter/test-product');
  await second.waitForFunction(() => window.dataLayer.some(entry => entry?.event === 'page_view'));
  await second.waitForFunction(() => window.__pixelIdentity.some(entry => entry.name === 'PageView'));
  const latest = api.events('page_view').at(-1);
  assert.equal(latest.browser_id.fbc, fbc);
  assert.equal(latest.browser_id.fbp, fbp);
  const pixelCookie = await second.evaluate(() => window.__pixelIdentity.find(entry => entry.name === 'PageView')?.cookie);
  assert.ok(pixelCookie.includes(`_fbc=${fbc}`));
  assert.ok(pixelCookie.includes(`_fbp=${fbp}`));
});
}

test('Meta session backup yields to a new URL click on the next document', async t => {
  const timestamp = Date.now();
  const api = await fixture(t, 'https://utekos.no/produkter/test-product?fbclid=OfflineOldClick', {
    deferObservers: true,
    metaCookie: `fb.1.${timestamp}.OfflineOldClick.AQQCAQMC`,
    metaFbpCookie: `fb.1.${timestamp}.123456789.AQQCAQMC`,
  });
  await api.waitFor('page_view');
  await api.page.evaluate(() => {
    document.cookie = '_fbc=; Domain=.utekos.no; Path=/; Max-Age=0';
  });
  await api.page.goto('https://utekos.no/produkter/test-product?fbclid=OfflineNewClick');
  await api.waitFor('page_view');
  assert.equal(api.events('page_view').length, 2);
  const current = api.events('page_view')[1];
  assert.equal(current.click_id.fbclid, 'OfflineNewClick');
  assert.match(current.browser_id.fbc, /\.OfflineNewClick\./);
  assert.ok(!current.browser_id.fbc.includes('OfflineOldClick'));
  assert.equal(await api.page.evaluate(() => JSON.parse(localStorage.getItem('utekos_meta_identifiers_v2')).fbc), current.browser_id.fbc);
});

test('marketing withdrawal clears Meta backups, click storage and first-party cookies', async t => {
  const timestamp = Date.now();
  const fbc = `fb.1.${timestamp}.OfflineLandingClick.AQQCAQMC`;
  const api = await fixture(t, 'https://utekos.no/produkter/test-product?fbclid=OfflineLandingClick', {
    metaCookie: fbc, metaFbpCookie: `fb.1.${timestamp}.123456789.AQQCAQMC`,
  });
  await api.waitFor('page_view');
  const state = await api.page.evaluate(async () => {
    const event = dataLayer.find(entry => entry?.event === 'page_view').canonical_event;
    await UtekosTrackingHarness.enrichCanonicalEventWithMetaAttribution({
      ...event, consent: { ...event.consent, marketing: 'denied' },
    });
    return {
      cookie: document.cookie,
      local: localStorage.getItem('utekos_meta_identifiers_v2'),
      session: sessionStorage.getItem('utekos_meta_identifiers_v1'),
      rawLocal: localStorage.getItem('utekos_click_ids_v1'),
      rawSession: sessionStorage.getItem('utekos_click_ids'),
    };
  });
  assert.equal(state.local, null);
  assert.equal(state.session, null);
  assert.equal(state.rawLocal, null);
  assert.equal(state.rawSession, null);
  assert.ok(!state.cookie.includes('_fbc='));
  assert.ok(!state.cookie.includes('_fbp='));
  await api.page.evaluate(() => { history.replaceState({}, '', '/produkter/test-product'); UtekosTrackingHarness.reportNavigation(); });
  await api.waitFor('page_view', 2);
  assert.equal(api.events('page_view')[1].browser_id?.fbc, undefined, 'regrant without a new click cannot revive withdrawn identity');
});

test('marketing withdrawal during native Meta collection leaves no late cookie or Meta ID', async t => {
  const api = await fixture(t, 'https://utekos.no/produkter/test-product', {
    metaBackupDelay: 450, storedClicks: { fbclid: 'OfflinePreviousClick' },
  });
  await api.page.waitForFunction(() => window.__metaBackupCalls === 1);
  const denied = await api.page.evaluate(async () => {
    const current = UtekosTrackingHarness.createBrowserEvent('page_view', {});
    return UtekosTrackingHarness.enrichCanonicalEventWithMetaAttribution({
      ...current, consent: { ...current.consent, marketing: 'denied' },
    });
  });
  assert.equal(denied.consent.marketing, 'denied');
  assert.equal(denied.browser_id, undefined);
  assert.equal(denied.click_id, undefined);
  await api.page.waitForTimeout(650);
  const state = await api.page.evaluate(() => ({
    cookies: document.cookie,
    durable: localStorage.getItem('utekos_meta_identifiers_v2'),
    session: sessionStorage.getItem('utekos_meta_identifiers_v1'),
  }));
  assert.ok(!state.cookies.includes('_fbc='));
  assert.ok(!state.cookies.includes('_fbp='));
  assert.equal(state.durable, null);
  assert.equal(state.session, null);
  for (const event of api.events('page_view')) {
    assert.equal(event.browser_id?.fbc, undefined);
    assert.equal(event.browser_id?.fbp, undefined);
  }
});

for (const record of ['{invalid', JSON.stringify({ fbc: 'fb.1.1700000000000.ExpiredClick.AQQCAQMC' })]) {
test(`Meta ignores ${record === '{invalid' ? 'malformed' : 'expired'} durable backup and captures a fresh URL click`, async t => {
  const api = await fixture(t, 'https://utekos.no/produkter/test-product');
  await api.waitFor('page_view');
  await api.page.evaluate(value => {
    localStorage.setItem('utekos_meta_identifiers_v2', value);
    sessionStorage.removeItem('utekos_meta_identifiers_v1');
    document.cookie = '_fbc=; Domain=.utekos.no; Path=/; Max-Age=0';
  }, record);
  await api.page.reload();
  await api.waitFor('page_view');
  assert.equal(api.events('page_view').length, 2);
  assert.equal(api.events('page_view')[1].browser_id?.fbc, undefined);
  await api.page.goto('https://utekos.no/produkter/test-product?fbclid=OfflineFreshClick');
  await api.waitFor('page_view');
  assert.equal(api.events('page_view').length, 3);
  assert.match(api.events('page_view')[2].browser_id.fbc, /\.OfflineFreshClick\./);
});
}

test('restoring a durable Meta identifier does not extend its original 90-day expiry', async t => {
  const originalTime = Date.now() - 89 * 24 * 60 * 60 * 1000;
  const fbc = `fb.1.${originalTime}.OfflineAgedClick.AQQCAQMC`;
  const api = await fixture(t, 'https://utekos.no/produkter/test-product');
  await api.waitFor('page_view');
  await api.page.evaluate(value => {
    localStorage.setItem('utekos_meta_identifiers_v2', JSON.stringify({ fbc: value }));
    sessionStorage.removeItem('utekos_meta_identifiers_v1');
    document.cookie = '_fbc=; Domain=.utekos.no; Path=/; Max-Age=0';
  }, fbc);
  await api.page.reload();
  await api.waitFor('page_view');
  assert.equal(api.events('page_view').at(-1).browser_id.fbc, fbc);
  const firstExpiry = (await api.page.context().cookies()).find(cookie => cookie.name === '_fbc').expires;
  assert.ok(firstExpiry <= (originalTime + 90 * 24 * 60 * 60 * 1000) / 1000 + 1);
  await api.page.evaluate(() => UtekosTrackingHarness.dispatchEvent(UtekosTrackingHarness.createBrowserEvent('page_view', {})));
  await api.waitFor('page_view', 2);
  const nextExpiry = (await api.page.context().cookies()).find(cookie => cookie.name === '_fbc').expires;
  assert.ok(nextExpiry <= firstExpiry + 1, 'later events cannot refresh the original click lifetime');
});

for (const safariMode of [false, true]) {
  for (const replacement of ['native recovery', 'different cookie', 'ambiguous cookies']) {
    test(`Meta landing fbc survives internal navigation and checkout after ${replacement} (webkit=${safariMode})`, async t => {
      const serverTimestamp = Date.now() - 1000;
      const serverFbc = `fb.1.${serverTimestamp}.OriginalLandingClick.AQQCAQMC`;
      const api = await fixture(t, 'https://utekos.no/?fbclid=OriginalLandingClick', {
        safariMode, metaBackupDelay: 20, deferObservers: true,
        ...(replacement === 'native recovery' ? {
          metaCookie: serverFbc, metaFbpCookie: `fb.1.${serverTimestamp}.123456789.AQQCAQMC`,
        } : {}),
      });
      await api.waitFor('page_view');
      const first = api.events('page_view')[0];
      const fbc = first.browser_id.fbc;
      assert.match(fbc, /\.OriginalLandingClick(?:\.|$)/);
      if (replacement === 'native recovery') assert.equal(fbc, serverFbc);
      await api.page.context().clearCookies({ name: '_fbc' });
      if (replacement !== 'native recovery') {
        const now = Date.now();
        const cookies = [{ name: '_fbc', value: `fb.1.${now}.UnrelatedClick`, domain: '.utekos.no', path: '/' }];
        if (replacement === 'ambiguous cookies')
          cookies.push({ name: '_fbc', value: `fb.1.${now}.OtherClick`, domain: 'utekos.no', path: '/' });
        await api.page.context().addCookies(cookies);
      }
      await api.page.evaluate(markup => {
        history.pushState({}, '', '/produkter/test-product');
        document.querySelector('main').outerHTML = markup;
        UtekosTrackingHarness.reportNavigation();
        window.__stopObservers = UtekosTrackingHarness.observeTrackedPage();
      }, content('https://utekos.no/produkter/test-product'));
      await api.waitFor('page_view', 2);
      await api.waitFor('view_item');
      await api.page.evaluate(async commerce => {
        const checkout = await UtekosTrackingHarness.prepareCanonicalCheckout({
          id: 'gid://shopify/Cart/fixture', commerce,
          checkout: { checkout_id: 'fixture-checkout', creation_revision: 'fixture-revision' },
        }, 'shopify');
        await UtekosTrackingHarness.confirmCheckoutTracking(checkout);
      }, commerce());
      await api.waitFor('begin_checkout');
      const events = [api.events('page_view')[1], api.events('view_item')[0], api.events('begin_checkout')[0]];
      assert.notEqual(events[0].page_view_id, first.page_view_id);
      if (replacement === 'native recovery') assert.equal(await api.page.evaluate(() => __metaBackupCalls), 0);
      const pixels = await api.page.evaluate(() => __pixelIdentity);
      for (const event of events) {
        assert.equal(event.browser_id?.fbc, fbc, event.event_name);
        assert.equal(event.click_id?.fbclid, 'OriginalLandingClick');
        const sent = pixels.filter(p => p.id === event.event_id);
        assert.equal(sent.length, 1, event.event_name);
        assert.ok(sent[0].cookie.split('; ').includes(`_fbc=${fbc}`));
      }
    });
  }
}

for (const existingCookie of [true, false]) {
test(`rapid internal navigation keeps fbc while the first SDK request is in flight (existing=${existingCookie})`, async t => {
  const api = await fixture(t, 'https://utekos.no/?fbclid=RapidOriginal', {
    metaCookie: existingCookie ? `fb.1.${Date.now() - 5000}.RapidOriginal.AQQCAQMC` : undefined,
    deferObservers: true, metaFirstIpDelay: 1200,
  });
  await api.page.waitForFunction(() => document.cookie.includes('.RapidOriginal'));
  const original = (await api.page.context().cookies()).find(c => c.name === '_fbc').value;
  assert.equal(api.events('page_view').length, 0);
  await api.page.evaluate(() => {
    document.cookie = `_fbc=fb.1.${Date.now()}.UnexpectedReplacement; Domain=.utekos.no; Path=/`;
    history.pushState({}, '', '/produkter');
    UtekosTrackingHarness.reportNavigation();
  });
  await api.waitFor('page_view', 2);
  const next = api.events('page_view').find(e => new URL(e.page_url).pathname === '/produkter');
  assert.equal(next?.browser_id?.fbc, original);
  assert.equal(next.click_id?.fbclid, 'RapidOriginal');
  assert.equal(api.events('page_view').find(e => e !== next).browser_id?.fbc, original);
});
}

test('a new document with just a matching durable backup restores fbc before native recovery', async t => {
  const api = await fixture(t, 'https://utekos.no/?fbclid=OriginalDocument', {
    deferObservers: true, metaBackupDelay: 20,
  });
  await api.waitFor('page_view');
  const first = api.events('page_view')[0];
  await api.page.context().clearCookies({ name: '_fbc' });
  await api.page.evaluate(() => sessionStorage.removeItem('utekos_meta_identifiers_v1'));
  await api.page.goto('https://utekos.no/produkter/test-product');
  await api.waitFor('page_view');
  const current = api.events('page_view').at(-1);
  assert.notEqual(current.page_view_id, first.page_view_id);
  assert.equal(current.browser_id.fbp, first.browser_id.fbp);
  assert.equal(current.browser_id.fbc, first.browser_id.fbc);
  assert.equal(current.click_id.fbclid, 'OriginalDocument');
  assert.equal(await api.page.evaluate(() => window.__metaBackupCalls), 0);
});

test('internal events without a verified click never acquire fbc from fbp or a raw stored ID', async t => {
  const api = await fixture(t, 'https://utekos.no/', {
    deferObservers: true, storedClicks: { fbclid: 'NoRecordedTime' },
  });
  await api.waitFor('page_view');
  await api.page.evaluate(() => {
    history.pushState({}, '', '/produkter');
    UtekosTrackingHarness.reportNavigation();
  });
  await api.waitFor('page_view', 2);
  await api.page.evaluate(item => {
    const h = UtekosTrackingHarness;
    return h.dispatchEvent(h.createBrowserEvent('view_item', item));
  }, commerce());
  for (const event of [api.events('page_view')[1], api.events('view_item')[0]]) {
    assert.ok(event.browser_id?.fbp);
    assert.equal(event.browser_id?.fbc, undefined);
    assert.equal(event.click_id?.fbclid, undefined);
  }
});

test('LandingScrollDepth after internal navigation and the following page retain the exact fbc', async t => {
  const api = await fixture(t, 'https://utekos.no/?fbclid=ScrollLanding', { deferObservers: true });
  await api.waitFor('page_view');
  const first = api.events('page_view')[0];
  await api.page.evaluate(markup => {
    history.pushState({}, '', '/produkter/test-product');
    document.querySelector('main').outerHTML = markup;
    UtekosTrackingHarness.reportNavigation();
    window.__stopObservers = UtekosTrackingHarness.observeTrackedPage();
  }, content('https://utekos.no/produkter/test-product', { longJourney: true }));
  await api.waitFor('page_view', 2);
  await api.page.evaluate(() => {
    document.cookie = `_fbc=fb.1.${Date.now()}.OtherClick; Domain=.utekos.no; Path=/`;
    window.scrollTo(0, document.documentElement.scrollHeight);
  });
  await api.waitFor('scroll_depth', 4);
  const scrolls = api.events('scroll_depth');
  assert.deepEqual(scrolls.map(e => e.custom_data.threshold).sort((a,b) => a-b), [25,50,75,90]);
  const pixels = await api.page.evaluate(() => __pixelIdentity.filter(p => p.name === 'LandingScrollDepth'));
  for (const event of scrolls) {
    assert.equal(event.page_view_id, api.events('page_view')[1].page_view_id);
    assert.equal(event.browser_id?.fbc, first.browser_id.fbc);
    assert.ok(pixels.find(p => p.id === event.event_id)?.cookie.includes(`_fbc=${first.browser_id.fbc}`));
  }
  await api.page.evaluate(() => {
    history.pushState({}, '', '/produkter');
    UtekosTrackingHarness.reportNavigation();
  });
  await api.waitFor('page_view', 3);
  assert.equal(api.events('page_view')[2].browser_id?.fbc, first.browser_id.fbc);
});

test('all storefront event types observed on internal pages keep their click through two page changes', async t => {
  const api = await fixture(t, 'https://utekos.no/?fbclid=FirstClick', { deferObservers: true });
  await api.waitFor('page_view');
  const original = api.events('page_view')[0].browser_id.fbc;
  const item = commerce();
  const rows = [
    ['scroll_depth', { threshold: 25, percent_scrolled: 26, document_height: 3000 }],
    ['view_item_list', { ...item, impression_sequence: 1, item_list_id: 'list', item_list_name: 'Products', total_item_count: 1 }],
    ['video_progress', { video_id: 'video', milestone: 25, video_title: 'Product', video_duration: 20, video_current_time: 5, video_percent: 25 }],
    ['hero_interact', { cta_id: 'cta', destination_path: '/produkter', click_sequence: 1 }],
    ['view_category', { category_id: 'outerwear', category_name: 'Outerwear', view_sequence: 1 }],
    ['select_item', { ...item, interaction_id: 'select', item_list_id: 'list' }],
    ['view_item', item],
    ['variant_select', { interaction_id: 'variant', product_id: '1', variant_id: '2', item_id: '2', item_variant: 'Blue', availability: 'available' }],
    ['size_guide_view', { guide_id: 'size', open_sequence: 1 }],
    ['interact_with_accordion', { ...item, accordion_id: 'a', accordion_title: 'Size', interaction_sequence: 1, interaction_type: 'open' }],
    ['add_to_cart', { ...item, cart_id: 'cart', cart_mutation_id: 'mutation' }],
    ['view_cart', { ...item, cart_id: 'cart', view_sequence: 1 }],
    ['begin_checkout', { ...item, cart_id: 'cart', checkout_id: 'checkout', creation_revision: 'revision' }],
  ];
  for (const [index, path] of ['/produkter', '/produkter/test-product'].entries()) {
    await api.page.evaluate(path => {
      history.pushState({}, '', path);
      UtekosTrackingHarness.reportNavigation();
    }, path);
    await api.waitFor('page_view', index + 2);
    const page = api.events('page_view').at(-1);
    assert.equal(new URL(page.page_url).pathname, path);
    assert.equal(page.browser_id?.fbc, original);
    await api.page.evaluate(async rows => {
      for (const [name, data] of rows) {
        document.cookie = `_fbc=fb.1.${Date.now()}.WrongClick; Domain=.utekos.no; Path=/`;
        const h = UtekosTrackingHarness;
        await h.dispatchEvent(h.createBrowserEvent(name, data));
      }
    }, rows);
    const calls = await api.page.evaluate(() => __pixelIdentity);
    for (const [name] of rows) {
      const event = api.events(name)[index];
      assert.equal(event?.page_view_id, page.page_view_id, name);
      assert.equal(event.browser_id?.fbc, original, name);
      assert.equal(event.click_id.fbclid, 'FirstClick', name);
      const pixel = calls.filter(p => p.id === event.event_id);
      assert.equal(pixel.length, 1, name);
      assert.ok(pixel[0].cookie.split('; ').includes(`_fbc=${original}`), name);
    }
  }
});

test('an internal page keeps the original fbc on synchronous event snapshots even before enrichment', async t => {
  const api = await fixture(t, 'https://utekos.no/?fbclid=FirstSnapshotClick', { deferObservers: true });
  await api.waitFor('page_view');
  const first = api.events('page_view')[0];
  assert.match(first.browser_id.fbc, /\.FirstSnapshotClick(?:\.|$)/);
  await api.page.evaluate(() => {
    history.pushState({}, '', '/produkter');
    UtekosTrackingHarness.reportNavigation();
  });
  await api.waitFor('page_view', 2);
  const internal = api.events('page_view')[1];
  assert.notEqual(internal.page_view_id, first.page_view_id);
  for (const tamper of ['missing', 'replacement']) {
    await api.page.context().clearCookies({ name: '_fbc' });
    if (tamper === 'replacement') await api.page.context().addCookies([{
      name: '_fbc', value: 'fb.1.' + Date.now() + '.DifferentClick', domain: '.utekos.no', path: '/'
    }]);
    // Web Vitals uses this same synchronous envelope at page exit.
    const snapshot = await api.page.evaluate(() =>
      UtekosTrackingHarness.createBrowserEvent('page_view', {}));
    assert.equal(snapshot.page_view_id, internal.page_view_id);
    assert.equal(snapshot.browser_id?.fbc, first.browser_id.fbc);
    assert.equal(snapshot.click_id?.fbclid, 'FirstSnapshotClick');
  }
});

test('Pixel recovers an internal page cookie lost after collector acceptance and before SDK dispatch', async t => {
  const api = await fixture(t, 'https://utekos.no/?fbclid=OnPageOne', { pixelConfigLockMs: 1300, deferObservers: true });
  await api.waitFor('page_view');
  const first = api.events('page_view')[0];
  await api.page.evaluate(() => {
    history.pushState({}, '', '/produkter');
    UtekosTrackingHarness.reportNavigation();
  });
  await api.waitFor('page_view', 2);
  const second = api.events('page_view')[1];
  assert.equal(second.browser_id.fbc, first.browser_id.fbc);
  await api.page.context().clearCookies({ name: '_fbc' });
  await api.page.waitForFunction(id => __utekosMetaPixelState.sent['PageView:' + id], second.event_id);
  const sent = await api.page.evaluate(id => __pixelIdentity.filter(p => p.id === id), second.event_id);
  assert.equal(sent.length, 1);
  assert.ok(sent[0].cookie.split('; ').includes(`_fbc=${first.browser_id.fbc}`));
});

test('navigation in the first tab cannot roll back the second tab click in shared storage', async t => {
  const api = await fixture(t, 'https://utekos.no/?fbclid=TabOne', { deferObservers: true });
  await api.waitFor('page_view');
  const first = api.events('page_view')[0].browser_id.fbc;
  const other = await api.page.context().newPage();
  await other.goto('https://utekos.no/?fbclid=TabTwo');
  await other.waitForFunction(() => window.dataLayer.some(e => e.event === 'page_view'));
  const second = await other.evaluate(() => JSON.parse(localStorage.getItem('utekos_meta_identifiers_v2')).fbc);
  await api.page.evaluate(() => {
    history.pushState({}, '', '/produkter');
    UtekosTrackingHarness.reportNavigation();
  });
  await api.waitFor('page_view', 2);
  assert.equal(api.events('page_view').at(-1).browser_id.fbc, first);
  assert.equal(await other.evaluate(() => JSON.parse(localStorage.getItem('utekos_meta_identifiers_v2')).fbc), second);
  assert.ok((await other.evaluate(() => document.cookie)).includes(`_fbc=${second}`));
});

test('a delayed action on an internal page retains its own fbc after cookie loss', async t => {
  const api = await fixture(t, 'https://utekos.no/?fbclid=OriginalLandingClick');
  await api.waitFor('page_view');
  const first = api.events('page_view')[0];
  await api.page.evaluate(() => {
    history.pushState({}, '', '/produkter');
    UtekosTrackingHarness.reportNavigation();
  });
  await api.waitFor('page_view', 2);
  await api.page.context().clearCookies({ name: '_fbc' });
  const delayed = await api.page.evaluate(async () => {
    const event = UtekosTrackingHarness.createBrowserEvent('scroll_depth', {
      threshold: 25, percent_scrolled: 27, document_height: 3200,
    });
    history.pushState({}, '', '/annen-side');
    return UtekosTrackingHarness.enrichCanonicalEventWithMetaAttribution(event);
  });
  assert.equal(delayed.browser_id?.fbc, first.browser_id.fbc);
  assert.equal(delayed.click_id?.fbclid, 'OriginalLandingClick');
});

test('an older event dispatched after a new URL click cannot roll back the current cookie', async t => {
  const timestamp = Date.now();
  const fbc = `fb.1.${timestamp}.OfflineOldClick.AQQCAQMC`;
  const api = await fixture(t, 'https://utekos.no/produkter/test-product?fbclid=OfflineOldClick', { metaCookie: fbc });
  await api.waitFor('page_view');
  const oldEvent = await api.page.evaluate(() => UtekosTrackingHarness.createBrowserEvent('page_view', {}));
  await api.page.evaluate(() => {
    history.pushState({}, '', '/produkter/test-product?fbclid=OfflineNewClick');
    dispatchEvent(new PopStateEvent('popstate'));
  });
  await api.waitFor('page_view', 2);
  const newFbc = api.events('page_view')[1].browser_id.fbc;
  assert.match(newFbc, /\.OfflineNewClick\./);
  await api.page.evaluate(event => UtekosTrackingHarness.dispatchEvent(event), oldEvent);
  await api.waitFor('page_view', 3);
  assert.equal(api.events('page_view')[2].browser_id.fbc, fbc);
  assert.ok((await api.page.evaluate(() => document.cookie)).includes(`_fbc=${newFbc}`));
});

test('an old tab retains its landing without overwriting a newer tab click, while a fresh navigation wins', async t => {
  const api = await fixture(t, 'https://utekos.no/produkter/test-product?fbclid=OfflineTabAClick');
  await api.waitFor('page_view');
  const tabA = api.page;
  const tabAFbc = api.events('page_view')[0].browser_id.fbc;
  const tabB = await tabA.context().newPage();
  await tabB.goto('https://utekos.no/produkter/test-product?fbclid=OfflineTabBClick');
  await tabB.waitForFunction(() => window.dataLayer.some(entry => entry?.event === 'page_view'));
  await tabB.waitForFunction(() => localStorage.getItem('utekos_meta_identifiers_v2')?.includes('OfflineTabBClick'));
  const tabBFbc = JSON.parse(await tabB.evaluate(() => localStorage.getItem('utekos_meta_identifiers_v2'))).fbc;
  assert.match(tabBFbc, /\.OfflineTabBClick\./);
  const priorClicks = JSON.parse(await tabB.evaluate(() => localStorage.getItem('utekos_meta_identifiers_v2'))).priorClicks;
  assert.ok(priorClicks?.some(prior => prior.fbclid === 'OfflineTabAClick'));

  await tabA.evaluate(() => UtekosTrackingHarness.dispatchEvent(UtekosTrackingHarness.createBrowserEvent('page_view', {})));
  await api.waitFor('page_view', 2);
  const oldTabEvent = api.events('page_view').at(-1);
  assert.equal(oldTabEvent.browser_id.fbc, tabAFbc);
  assert.equal(oldTabEvent.click_id.fbclid, 'OfflineTabAClick');
  assert.equal(new URL(oldTabEvent.page_url).searchParams.get('fbclid'), 'OfflineTabAClick');
  assert.ok((await tabA.evaluate(() => document.cookie)).includes(`_fbc=${tabBFbc}`));
  assert.equal(JSON.parse(await tabA.evaluate(() => localStorage.getItem('utekos_meta_identifiers_v2'))).fbc, tabBFbc);

  await tabA.evaluate(() => {
    history.pushState({}, '', '/produkter/test-product?fbclid=OfflineTabCClick');
    dispatchEvent(new PopStateEvent('popstate'));
  });
  await api.waitFor('page_view', 3);
  const freshEvent = api.events('page_view').at(-1);
  assert.equal(freshEvent.click_id.fbclid, 'OfflineTabCClick');
  assert.equal(new URL(freshEvent.page_url).searchParams.get('fbclid'), 'OfflineTabCClick');
  assert.match(freshEvent.browser_id.fbc, /\.OfflineTabCClick\./);
  const latestStored = JSON.parse(await tabB.evaluate(() => localStorage.getItem('utekos_meta_identifiers_v2')));
  assert.equal(latestStored.fbc, freshEvent.browser_id.fbc);
  assert.deepEqual(latestStored.priorClicks.map(prior => prior.fbclid),
    ['OfflineTabAClick', 'OfflineTabBClick']);
});

test('Pixel restores the latest captured click after an older tab remints its cookie', async t => {
  const api = await fixture(t, 'https://utekos.no/produkter/test-product?fbclid=OfflineTabAClick');
  await api.waitFor('page_view');
  const tabB = await api.page.context().newPage();
  await tabB.goto('https://utekos.no/produkter/test-product?fbclid=OfflineTabBClick');
  await tabB.waitForFunction(() => localStorage.getItem('utekos_meta_identifiers_v2')?.includes('OfflineTabBClick'));
  const stored = JSON.parse(await tabB.evaluate(() => localStorage.getItem('utekos_meta_identifiers_v2')));
  assert.ok(stored.priorClicks?.some(prior => prior.fbclid === 'OfflineTabAClick'));

  const eventId = 'pixel-after-old-tab-remint';
  await tabB.evaluate(id => {
    const original = dataLayer.find(entry => entry?.event === 'page_view');
    document.cookie = `_fbc=fb.1.${Date.now()}.OfflineTabAClick.AQQCAQMC; Domain=.utekos.no; Path=/`;
    dispatchEvent(new CustomEvent('utekos:meta-canonical-browser-event', {
      detail: {
        ...original,
        event_id: id,
        canonical_event: { ...original.canonical_event, event_id: id },
      },
    }));
  }, eventId);
  await tabB.waitForFunction(id => __pixelIdentity.some(call => call.id === id), eventId);
  const sent = await tabB.evaluate(id => __pixelIdentity.find(call => call.id === id), eventId);
  assert.ok(sent.cookie.split('; ').filter(part => part.startsWith('_fbc=')).every(part =>
    part === `_fbc=${stored.fbc}`), JSON.stringify(sent));
});

test('Pixel preserves the original fbc timestamp after a same-click SDK remint', async t => {
  const api = await fixture(t, 'https://utekos.no/produkter/test-product?fbclid=SameClick');
  await api.waitFor('page_view');
  const event = api.events('page_view')[0];
  const eventId = 'pixel-after-same-click-remint';
  await api.page.evaluate(id => {
    const original = dataLayer.find(entry => entry?.event === 'page_view');
    document.cookie = `_fbc=fb.1.${Date.now()}.SameClick.AQQCAQMC; Domain=.utekos.no; Path=/`;
    dispatchEvent(new CustomEvent('utekos:meta-canonical-browser-event', {
      detail: {
        ...original,
        event_id: id,
        canonical_event: { ...original.canonical_event, event_id: id },
      },
    }));
  }, eventId);
  await api.page.waitForFunction(id => __pixelIdentity.some(call => call.id === id), eventId);
  const sent = await api.page.evaluate(id => __pixelIdentity.find(call => call.id === id), eventId);
  assert.ok(sent.cookie.split('; ').filter(part => part.startsWith('_fbc=')).every(part =>
    part === `_fbc=${event.browser_id.fbc}`), JSON.stringify(sent));
});

test('an A landing created before B keeps its genuine URL click without inheriting B fbc', async t => {
  const api = await fixture(t, 'https://utekos.no/produkter/test-product?fbclid=OfflineTabALanding', {
    metaFirstIpDelay: 2200,
  });
  await api.page.waitForFunction(() => document.cookie.includes('OfflineTabALanding'));
  const tabAFbc = (await api.page.context().cookies()).find(c => c.name === '_fbc').value;
  assert.equal(api.events('page_view').length, 0, 'A remains in flight before B arrives');
  const tabB = await api.page.context().newPage();
  await tabB.goto('https://utekos.no/produkter/test-product?fbclid=OfflineTabBClick');
  await tabB.waitForFunction(() => localStorage.getItem('utekos_meta_identifiers_v2')?.includes('OfflineTabBClick'));
  const tabBFbc = JSON.parse(await tabB.evaluate(() => localStorage.getItem('utekos_meta_identifiers_v2'))).fbc;
  await api.waitFor('page_view');
  const landing = api.events('page_view').find(event => new URL(event.page_url).searchParams.get('fbclid') === 'OfflineTabALanding');
  assert.ok(landing, 'the earlier A landing retains its real URL observation');
  assert.equal(landing.click_id.fbclid, 'OfflineTabALanding');
  assert.equal(landing.browser_id?.fbc, tabAFbc, 'A retains its original cookie, including the creation time');
  assert.notEqual(landing.browser_id.fbc, tabBFbc, 'A cannot inherit later B fbc');
  assert.ok(Date.parse(landing.event_time) < Number(tabBFbc.split('.')[2]));
  assert.ok((await api.page.evaluate(() => document.cookie)).includes(`_fbc=${tabBFbc}`));
});

test('late native recovery in an old tab cannot undo a newer click in another tab', async t => {
  const api = await fixture(t, 'https://utekos.no/produkter/test-product', {
    metaBackupDelay: 6500, storedClicks: { fbclid: 'OfflinePreviousClick' },
  });
  await api.page.waitForFunction(() => window.__metaBackupCalls === 1);
  const tabB = await api.page.context().newPage();
  await tabB.goto('https://utekos.no/produkter/test-product?fbclid=OfflineTabBClick');
  await tabB.waitForFunction(() => localStorage.getItem('utekos_meta_identifiers_v2')?.includes('OfflineTabBClick'));
  const tabBFbc = JSON.parse(await tabB.evaluate(() => localStorage.getItem('utekos_meta_identifiers_v2'))).fbc;
  await api.page.waitForTimeout(6700);
  assert.ok((await api.page.evaluate(() => document.cookie)).includes(`_fbc=${tabBFbc}`));
  assert.equal(JSON.parse(await api.page.evaluate(() => localStorage.getItem('utekos_meta_identifiers_v2'))).fbc, tabBFbc);
  const tabAEvents = () => api.events('page_view').filter(event => !event.page_url.includes('OfflineTabBClick'));
  assert.equal(tabAEvents().length, 1);
  assert.equal(tabAEvents()[0].browser_id?.fbc, undefined, 'A event created before B must not inherit B fbc');
  assert.equal(tabAEvents()[0].click_id?.fbclid, undefined, 'old raw storage cannot stand in for A fbc');
  assert.ok(Date.parse(tabAEvents()[0].event_time) < Number(tabBFbc.split('.')[2]));

  await api.page.evaluate(() => UtekosTrackingHarness.dispatchEvent(UtekosTrackingHarness.createBrowserEvent('page_view', {})));
  await api.waitFor('page_view', 2);
  assert.equal(tabAEvents().length, 2);
  assert.equal(tabAEvents()[1].browser_id.fbc, tabBFbc, 'a new A event after B may carry B');
  assert.equal(tabAEvents()[1].click_id.fbclid, 'OfflineTabBClick');
  assert.ok((await api.page.evaluate(() => document.cookie)).includes(`_fbc=${tabBFbc}`));
});

test('Meta late native collection preserves a newer navigation click', async t => {
  const api = await fixture(t, 'https://utekos.no/produkter/test-product', {
    metaBackupDelay: 350, storedClicks: { fbclid: 'OfflinePreviousClick' },
  });
  await api.page.waitForFunction(() => __metaBackupCalls === 1);
  await api.page.evaluate(() => { history.pushState({}, '', '/produkter/test-product?fbclid=OfflineNewUrlClick'); dispatchEvent(new PopStateEvent('popstate')); });
  await api.waitFor('page_view', 2);
  const [first, next] = api.events('page_view');
  assert.equal(first.click_id.fbclid, 'OfflineBackupClick');
  assert.match(first.browser_id.fbc, /\.OfflineBackupClick\./);
  assert.equal(next.click_id.fbclid, 'OfflineNewUrlClick');
  assert.match(next.browser_id.fbc, /\.OfflineNewUrlClick\./);
  const stored = await api.page.evaluate(() => ({ session: JSON.parse(sessionStorage.getItem('utekos_click_ids')), cookie: document.cookie }));
  assert.equal(stored.session.fbclid, 'OfflineNewUrlClick');
  assert.match(stored.cookie, /\.OfflineNewUrlClick\./);
  await api.page.waitForFunction(id => __pixelIdentity.some(p => p.id === id), next.event_id);
  const state = await api.page.evaluate(id => ({
    pixels: __pixelIdentity.filter(p => p.name === 'PageView'),
    first: __utekosMetaPixelState.dispatches['PageView:' + id]
  }), first.event_id);
  assert.equal(state.pixels.filter(p => p.id === next.event_id).length, 1);
  if (!state.pixels.some(p => p.id === first.event_id))
    assert.equal(state.first?.skipped, 'different_live_meta_identity');
  for (const pixel of state.pixels) {
    const event = [first, next].find(e => e.event_id === pixel.id);
    assert.ok(pixel.cookie.includes(event.browser_id.fbc), 'No Pixel may use another navigation’s click');
  }
});

test('Meta cannot remint an expired stored click with a new observation timestamp', async t => {
  const api = await fixture(t, 'https://utekos.no/produkter/test-product', {
    metaCookiesBlocked: true, storedClicks: { fbclid: 'OfflinePreviousClick' },
  });
  await api.waitFor('page_view');
  assert.equal(api.events('page_view')[0].browser_id.fbc, undefined);
  assert.ok(api.requests.some(r => r.path === '/api/meta/parameter-context'), 'exercise the server fallback with unavailable cookies');
  assert.equal(api.requests.some(r => r.path === '/api/meta/parameter-context' && r.body.fbclid === 'OfflinePreviousClick'), false);
});

test('Meta rejects a stale server fallback cookie when the event has a newer URL click', async t => {
  const api = await fixture(t, 'https://utekos.no/produkter/test-product?fbclid=OfflineNewUrlClick', {
    metaCookiesBlocked: true, metaContextFbc: 'fb.1.1700000000000.OfflinePreviousClick',
  });
  await api.waitFor('page_view');
  const event = api.events('page_view')[0];
  assert.equal(event.click_id.fbclid, 'OfflineNewUrlClick');
  assert.equal(event.browser_id.fbc, undefined, 'an old click is not substituted for the new URL click');
  assert.equal(api.requests.find(r => r.path === '/api/meta/parameter-context').body.fbclid, 'OfflineNewUrlClick');
});

for (const safariMode of [false, true]) {
test(`Meta late native response preserves the newer server cookie and timestamp (webkit=${safariMode})`, async t => {
  const fresh = 'fb.1.1791974000000.OfflineNewUrlClick';
  const api = await fixture(t, 'https://utekos.no/produkter/test-product', {
    metaBackupDelay: 6500, metaContextFbc: fresh, safariMode,
  });
  await api.page.waitForFunction(() => __metaBackupCalls === 1);
  await api.page.evaluate(() => { history.pushState({}, '', '/produkter/test-product?fbclid=OfflineNewUrlClick'); dispatchEvent(new PopStateEvent('popstate')); });
  await api.waitFor('page_view', 2);
  assert.equal(api.events('page_view')[1].browser_id.fbc, fresh);
  await api.page.waitForTimeout(1800);
  const current = await api.page.evaluate(() => ({ cookie: document.cookie, click: JSON.parse(sessionStorage.getItem('utekos_click_ids')).fbclid }));
  assert.ok(current.cookie.includes(fresh), 'late native completion preserves newer click and original timestamp');
  assert.equal(current.click, 'OfflineNewUrlClick');
  assert.equal(api.events('page_view').length, 2, 'late result does not replay either navigation');
});
}

test('Meta unavailable native bridge releases checkout once and does not queue repeated collection timeouts', async t => {
  const api = await fixture(t, 'https://utekos.no/produkter/test-product', { metaBackupBlocked: true });
  const result = await api.page.evaluate(async commerce => {
    const start = performance.now();
    const event = await UtekosTrackingHarness.prepareCanonicalCheckout({
      id: 'gid://shopify/Cart/fixture', commerce,
      checkout: { checkout_id: 'fixture-checkout', creation_revision: 'fixture-revision' },
    }, 'shopify');
    await UtekosTrackingHarness.confirmCheckoutTracking(event);
    return { event, elapsed: performance.now() - start };
  }, commerce());
  assert.ok(result.elapsed < 6000, `checkout must settle: ${result.elapsed} ms`);
  assert.equal(result.event.browser_id.fbc, undefined);
  assert.ok(result.event.browser_id.fbp);
  await api.waitFor('page_view'); await api.waitFor('begin_checkout');
  await api.page.evaluate(() => { history.pushState({}, '', '/produkter'); dispatchEvent(new PopStateEvent('popstate')); });
  await api.waitFor('page_view', 2);
  assert.equal(await api.page.evaluate(() => __metaBackupCalls), 1);
  assert.equal(api.events('begin_checkout').length, 1);
  const logs = api.requests.filter(request => request.path === '/api/log');
  assert.equal(logs.length, 1, 'one bounded collection produces one diagnostic');
  assert.equal(logs[0].body.data.message, 'MetaParameterCollectionTimeout');
  assert.equal(logs[0].body.level, 'error', 'a timeout remains visible even when fallback succeeds');
});

test('Meta collects native click and client IP concurrently without a false combined timeout', async t => {
  const started = Date.now();
  const api = await fixture(t, 'https://utekos.no/produkter/test-product', {
    metaBackupDelay: 3500, metaIpDelay: 2300,
  });
  await api.waitFor('page_view');
  const elapsed = Date.now() - started;
  assert.ok(elapsed < 4800, `identity must be released before the unrelated IP request completes: ${elapsed} ms`);
  assert.match(api.events('page_view')[0].browser_id.fbc, /\.OfflineBackupClick\./);
  assert.match(await api.page.evaluate(() => document.cookie), /_fbi=192\.0\.2\.1/);
  assert.equal(await api.page.evaluate(() => __metaBackupCalls), 1);
  await api.page.waitForTimeout(2500);
  assert.equal(api.events('page_view').length, 1);
  assert.deepEqual(api.requests.filter(request => request.path === '/api/log'), [], 'successful identity recovery must not be reported as a collection timeout');
});

for (const safariMode of [false, true]) {
test(`Meta pagehide releases pending identity once and a late result cannot replay PageView (webkit=${safariMode})`, async t => {
  const api = await fixture(t, 'https://utekos.no/produkter/test-product', { metaBackupDelay: 1900, safariMode });
  await api.page.waitForFunction(() => __metaBackupCalls === 1);
  await api.page.evaluate(() => { dispatchEvent(new PageTransitionEvent('pagehide')); dispatchEvent(new PageTransitionEvent('pagehide')); });
  await api.waitFor('page_view');
  const first = api.events('page_view')[0];
  assert.equal(first.browser_id.fbc, undefined, 'an unavailable click is never invented');
  assert.ok(first.browser_id.fbp, 'read cookies at exit, not the original empty event');
  await api.page.waitForFunction(() => document.cookie.includes('OfflineBackupClick'));
  assert.equal(api.events('page_view').length, 1);
  assert.equal(await api.page.evaluate(() => __pixelCalls.filter(call => call[2] === 'PageView').length), 1);
  // A subsequent route can use the late result without replaying the old ID.
  await api.page.evaluate(() => { history.pushState({}, '', '/produkter'); dispatchEvent(new PopStateEvent('popstate')); });
  await api.waitFor('page_view', 2);
  assert.match(api.events('page_view')[1].browser_id.fbc, /\.OfflineBackupClick\./);
  assert.notEqual(api.events('page_view')[1].event_id, first.event_id);
});
}

test('list visibility requires 50 percent and a continuous second, then deduplicates repeated observation', async t => {
  const api = await fixture(t, 'https://utekos.no/produkter');
  await api.waitFor('page_view');
  await api.page.evaluate(() => { document.getElementById('card').style.marginTop = '580px'; });
  await api.page.waitForTimeout(1150);
  assert.equal(api.events('view_item_list').length, 0);
  await api.page.evaluate(() => { document.getElementById('card').style.marginTop = '200px'; });
  await api.page.waitForTimeout(450);
  assert.equal(api.events('view_item_list').length, 0);
  await api.page.evaluate(() => { document.getElementById('card').style.marginTop = '1000px'; });
  await api.page.waitForTimeout(100);
  await api.page.evaluate(() => { document.getElementById('card').style.marginTop = '200px'; });
  await api.waitFor('view_item_list');
  const listed = api.events('view_item_list');
  assert.equal(listed.length, 1);
  assert.equal(listed[0].custom_data.items[0].variant_id, commerce().items[0].variant_id);
  await api.page.evaluate(() => { window.__stopObservers(); window.__stopObservers=UtekosTrackingHarness.observeStorefront(); });
  await api.page.waitForTimeout(1400);
  assert.equal(api.events('view_item_list').length, 1);
});

for (const safariMode of [false, true]) {
test(`Meta pending first PageView survives actual document navigation once (webkit=${safariMode})`, async t => {
  const api = await fixture(t, 'https://utekos.no/produkter/test-product?variant=1', { metaBackupBlocked: true, safariMode });
  await api.page.waitForFunction(() => __metaBackupCalls === 1);
  await api.page.goto('https://utekos.no/produkter/test-product?variant=2');
  const deadline = Date.now() + 3000;
  while (!api.events('page_view').some(event => event.page_url.endsWith('variant=1')) && Date.now() < deadline) {
    await new Promise(resolve => setTimeout(resolve, 20));
  }
  const original = api.events('page_view').filter(event => event.page_url.endsWith('variant=1'));
  // Navigation can lose the first HTTP response. The existing delivery layer
  // may retry once, but must preserve the complete event for server idempotency.
  assert.ok(original.length >= 1 && original.length <= 2);
  for (const attempt of original) assert.deepEqual(attempt, original[0]);
  assert.equal(new Set(original.map(event => event.event_id)).size, 1, 'one logical event, including transport retries');
  assert.ok(original[0].browser_id.fbp);
  assert.equal(original[0].browser_id.fbc, undefined);
});
}

for (const safariMode of [false, true]) test(`3D hero tracks one impression, early interaction and link without selecting a purchase variant (webkit=${safariMode})`, async t => {
  const url = 'https://utekos.no/kampanje/julegaver?utm_source=fixture';
  const api = await fixture(t, url, { safariMode, deferCommerce: true });
  await api.waitFor('page_view');
  await api.page.evaluate(() => {
    UtekosTrackingHarness.emitStorefrontAction('utekos:hero-interact', 'techdown_3d_size_liten');
    UtekosTrackingHarness.attachCommerceTracking();
  });
  await api.waitFor('view_promotion');
  await api.page.locator('[data-tracking-hero-cta]').click();
  await api.waitFor('select_promotion');
  await api.waitFor('hero_interact', 2);
  for (const name of ['view_promotion', 'select_promotion']) {
    const events = api.events(name);
    assert.equal(events.length, 1);
    const { promotion_id, creative_name, creative_slot } = events[0].custom_data;
    assert.deepEqual([promotion_id, creative_name, creative_slot], ['julegaver-hero', 'Utekos TechDown™', 'hero']);
  }
  const clicks = api.events('hero_interact').sort((a, b) => a.custom_data.click_sequence - b.custom_data.click_sequence);
  assert.deepEqual(clicks.map(event => event.custom_data), [
    { cta_id: 'techdown_3d_size_liten', destination_path: '/kampanje/julegaver', click_sequence: 1 },
    { cta_id: 'julegaver_techdown', destination_path: '/kampanje/julegaver', click_sequence: 2 },
  ]);
  assert.ok(clicks.every(event => event.page_url === url && event.page_view_id === api.events('page_view')[0].page_view_id));
  assert.equal(api.events('variant_select').length, 0);
  assert.equal(api.events('add_to_cart').length, 0);
});

test('the Christmas campaign reports its purchase module, size choice, size guide and gift card without a product page', async t => {
  const api = await fixture(t, 'https://utekos.no/kampanje/julegaver?utm_source=fixture');
  await api.waitFor('page_view');
  await api.waitFor('view_item_list');
  const shown = api.events('view_item_list');
  assert.equal(shown.length, 1);
  assert.equal(shown[0].custom_data.item_list_id, 'julegaver-techdown');
  assert.equal(shown[0].custom_data.total_item_count, 1);
  assert.deepEqual(shown[0].custom_data.items.map(item => item.variant_id), [commerce().items[0].variant_id]);

  await api.page.evaluate(() => {
    for (const id of ['campaign-size-guide', 'loose-size-guide']) {
      document.getElementById(id).onclick = event => event.currentTarget.setAttribute('aria-expanded', 'true');
    }
  });
  // A guide outside the purchase module names no product and is not a product interaction.
  await api.page.locator('#loose-size-guide').click();
  await api.page.waitForTimeout(100);
  assert.equal(api.events('size_guide_view').length, 0);
  await api.page.locator('#campaign-size-guide').click();
  await api.waitFor('size_guide_view');
  assert.equal(api.events('size_guide_view').length, 1);
  assert.deepEqual(api.events('size_guide_view')[0].custom_data, { guide_id: 'product-size-guide', open_sequence: 1 });

  // What TechDownPurchase does when the customer picks a size.
  const chosen = commerce('2');
  await api.page.evaluate(value => {
    const item = value.items[0];
    document.getElementById('purchase').setAttribute('data-tracking-commerce', JSON.stringify(value));
    UtekosTrackingHarness.emitStorefrontAction('utekos:variant-selection-confirmed', {
      interaction_id: crypto.randomUUID(), product_id: item.product_id, variant_id: item.variant_id,
      item_id: item.item_id, item_variant: item.item_variant, availability: 'available',
    });
  }, chosen);
  await api.waitFor('variant_select');
  await api.waitFor('view_item_list', 2);
  assert.equal(api.events('variant_select').length, 1);
  assert.equal(api.events('variant_select')[0].custom_data.variant_id, chosen.items[0].variant_id);
  assert.equal(new URL(api.events('variant_select')[0].page_url).pathname, '/kampanje/julegaver');
  assert.deepEqual(api.events('view_item_list')[1].custom_data.items.map(item => item.variant_id), [chosen.items[0].variant_id]);

  await api.page.locator('#gift-card').scrollIntoViewIfNeeded();
  await api.waitFor('view_item_list', 3);
  assert.equal(api.events('view_item_list')[2].custom_data.item_list_id, 'julegaver-gavekort');
  await api.page.locator('#gift-card-link').click();
  await api.waitFor('select_item');
  assert.equal(api.events('select_item')[0].custom_data.item_list_id, 'julegaver-gavekort');
  assert.equal(new URL(api.events('select_item')[0].custom_data.destination_url).pathname, '/produkter/gavekort');

  // The campaign is not a product page: no product view is claimed for it.
  assert.equal(api.events('view_item').length, 0);
  const pixelNames = await api.page.evaluate(() => window.__pixelCalls.map(call => call[2]));
  for (const name of ['ViewItemList', 'SizeGuideView', 'VariantSelect', 'SelectItem']) assert.ok(pixelNames.includes(name), name);
  assert.ok(!pixelNames.includes('ViewContent'));
});

test('a confirmed guide to variant on a product page reaches the collector and Pixel once with the same ID', async t => {
  const api = await fixture(t);
  await api.waitFor('view_item');
  await api.page.evaluate(() => {
    const wrapper = document.createElement('div');
    wrapper.setAttribute('data-tracking-size-guide', '');
    // Same markup as OsCaravanSizeGuideDialog on the product page.
    wrapper.innerHTML = '<button id="size-guide" type="button" data-slot="button" aria-haspopup="dialog" aria-expanded="false" data-track="OsCaravanSizeGuideOpen">Størrelsesguide</button>';
    document.querySelector('[data-tracking-product]').append(wrapper);
    document.getElementById('size-guide').onclick = event => {
      const trigger = event.currentTarget;
      trigger.setAttribute('aria-expanded', String(trigger.getAttribute('aria-expanded') !== 'true'));
    };
  });
  await api.page.locator('#size-guide').click();
  await api.waitFor('size_guide_view');
  await api.page.evaluate(() => {
    UtekosTrackingHarness.recordVariantIntent('/produkter/test-product?variant=2', 'gid://shopify/ProductVariant/1');
    history.pushState({}, '', '/produkter/test-product?variant=2');
    UtekosTrackingHarness.reportNavigation();
    window.__stopObservers(); window.__stopObservers=UtekosTrackingHarness.observeStorefront();
  });
  await api.page.waitForTimeout(600);
  assert.equal(api.events('variant_select').length, 0);
  assert.equal(api.events('view_item').length, 1);
  await api.page.evaluate(value => {
    const product = document.querySelector('[data-tracking-product]');
    product.setAttribute('data-tracking-commerce', JSON.stringify(value));
    product.setAttribute('data-tracking-selection', 'variant=2');
  }, commerce('2'));
  await api.waitFor('variant_select'); await api.waitFor('view_item', 2);
  await api.waitFor('size_guide_to_variant');
  const [event] = api.events('size_guide_to_variant');
  assert.equal(event.page_view_id, api.events('size_guide_view')[0].page_view_id);
  assert.notEqual(event.event_id, api.events('variant_select')[0].event_id);
  assert.deepEqual(event.custom_data, { guide_id: 'product-size-guide' });
  await api.page.waitForFunction(() => window.__pixelCalls.some(c => c[2] === 'SizeGuideToVariant'));
  const hits = await api.page.evaluate(() => window.__pixelCalls.filter(c => c[2] === 'SizeGuideToVariant'));
  assert.equal(hits.length, 1);
  assert.equal(hits[0][0], 'trackSingleCustom');
  assert.equal(hits[0][4].eventID, event.event_id);
  assert.deepEqual(hits[0][3], { guide_id: 'product-size-guide', content_name: 'product-size-guide' });
});

test('delayed RSC variant commits only the selected merchandise after navigation', async t => {
  const api = await fixture(t);
  await api.waitFor('view_item');
  await api.page.evaluate(() => {
    UtekosTrackingHarness.recordVariantIntent('/produkter/test-product?variant=2', 'gid://shopify/ProductVariant/1');
    history.pushState({}, '', '/produkter/test-product?variant=2');
    UtekosTrackingHarness.reportNavigation();
    window.__stopObservers(); window.__stopObservers=UtekosTrackingHarness.observeStorefront();
  });
  await api.page.waitForTimeout(600);
  assert.equal(api.events('variant_select').length, 0);
  assert.equal(api.events('view_item').length, 1);
  await api.page.evaluate(value => {
    const product = document.querySelector('[data-tracking-product]');
    product.setAttribute('data-tracking-commerce', JSON.stringify(value));
    product.setAttribute('data-tracking-selection', 'variant=2');
  }, commerce('2'));
  await api.waitFor('variant_select'); await api.waitFor('view_item', 2);
  assert.equal(api.events('variant_select').length, 1);
  assert.equal(api.events('variant_select')[0].custom_data.variant_id, 'gid://shopify/ProductVariant/2');
  assert.equal(api.events('view_item')[1].custom_data.items[0].variant_id, 'gid://shopify/ProductVariant/2');
  const variantCalls = await api.page.evaluate(() => window.__pixelCalls.filter(call => call[2] === 'VariantSelect'));
  assert.equal(variantCalls.length, 1);
  assert.equal(variantCalls[0][0], 'trackSingleCustom');
  assert.equal(variantCalls[0][4].eventID, api.events('variant_select')[0].event_id);
  assert.deepEqual(variantCalls[0][3].content_ids, ['2']);
  assert.equal(variantCalls[0][3].content_type, 'product');
  assert.equal(variantCalls[0][3].item_variant, api.events('variant_select')[0].custom_data.item_variant);
});

test('choosing the previewed size counts as a selection when no size was chosen before', async t => {
  const api = await fixture(t);
  await api.waitFor('view_item');
  await api.page.evaluate(() => {
    const id = JSON.parse(document.querySelector('[data-tracking-product]').getAttribute('data-tracking-commerce')).items[0].variant_id;
    window.__previewId = id;
    // VariantOptions has no selected variant to report on TechDown before the first choice.
    UtekosTrackingHarness.recordVariantIntent('/produkter/test-product?storrelse=stor', '', 'storrelse');
    history.pushState({}, '', '/produkter/test-product?storrelse=stor');
    UtekosTrackingHarness.reportNavigation();
    document.querySelector('[data-tracking-product]').setAttribute('data-tracking-selection', 'storrelse=stor');
  });
  await api.waitFor('variant_select');
  assert.equal(api.events('variant_select').length, 1);
  assert.equal(api.events('variant_select')[0].custom_data.variant_id, await api.page.evaluate(() => window.__previewId));
  assert.equal(api.events('view_item').length, 1);
});

test('video milestones reach Meta Pixel as VideoProgress with the collector event ID', async t => {
  const api = await fixture(t);
  await api.waitFor('page_view');
  await api.page.evaluate(() => {
    const video = document.createElement('video');
    video.setAttribute('data-tracking-video', 'fixture-video');
    video.setAttribute('aria-label', 'Fixture video');
    Object.defineProperty(video, 'duration', { value: 20 });
    Object.defineProperty(video, 'currentTime', { value: 5.2, writable: true });
    document.body.append(video);
    video.dispatchEvent(new Event('timeupdate', { bubbles: true }));
  });
  await api.waitFor('video_progress', 2);
  const events = api.events('video_progress');
  assert.deepEqual(events.map(event => event.custom_data.milestone), [10, 25]);
  const calls = await api.page.evaluate(() => window.__pixelCalls.filter(call => call[2] === 'VideoProgress'));
  assert.deepEqual(calls.map(call => call[0]), ['trackSingleCustom', 'trackSingleCustom']);
  assert.deepEqual(calls.map(call => call[4].eventID), events.map(event => event.event_id));
  assert.deepEqual(calls.map(call => call[3].milestone), [10, 25]);
  assert.equal(calls[0][3].video_id, 'fixture-video');
  assert.equal(calls[0][3].video_title, 'Fixture video');
  assert.equal(calls[0][3].video_duration, 20);
});

test('replayed confirmed cart action emits once, while genuine navigation back and reload get new page IDs', async t => {
  const api = await fixture(t);
  await api.waitFor('page_view');
  const mutation = { id: 'fixture-mutation', event_time: '2026-10-07T12:00:00.000Z', cart_id: 'gid://shopify/Cart/fixture', changes: [{ event_name: 'add_to_cart', commerce: commerce() }] };
  await api.page.evaluate(mutation => {
    UtekosTrackingHarness.emitStorefrontAction('utekos:cart-mutation-confirmed', mutation);
    UtekosTrackingHarness.emitStorefrontAction('utekos:cart-mutation-confirmed', mutation);
  }, mutation);
  await api.waitFor('add_to_cart');
  assert.equal(api.events('add_to_cart').length, 1);
  assert.equal(api.events('add_to_cart')[0].event_time, mutation.event_time);
  await api.page.evaluate(() => { history.pushState({}, '', '/other'); UtekosTrackingHarness.reportNavigation(); });
  await api.waitFor('page_view', 2);
  await api.page.goBack();
  await api.waitFor('page_view', 3);
  await api.page.reload();
  await api.waitFor('page_view');
  const ids = api.events('page_view').map(event => event.page_view_id);
  assert.equal(ids.length, 4);
  assert.equal(new Set(ids).size, 4);
});

test('one actual product-link click remains one selection after observer teardown and remount', async t => {
  const api = await fixture(t, 'https://utekos.no/produkter');
  await api.waitFor('page_view');
  await api.page.evaluate(() => {
    window.__stopObservers(); window.__stopObservers=UtekosTrackingHarness.observeStorefront();
    document.getElementById('card').style.marginTop = '100px';
  });
  await api.page.locator('#card a').click();
  await api.page.waitForURL('**/produkter/test-product?variant=1');
  await api.waitFor('page_view');
  const selections = api.events('select_item');
  assert.equal(new Set(selections.map(event => event.event_id)).size, 1, 'one click must produce one logical selection, including keepalive retries');
  assert.ok(selections.every(event => JSON.stringify(event) === JSON.stringify(selections[0])), 'any retry keeps the exact original payload');
  assert.equal(api.events('select_item')[0].custom_data.items[0].variant_id, 'gid://shopify/ProductVariant/1');
});

test('confirmed action queued before runtime mount preserves its original page and time after navigation', async t => {
  const api = await fixture(t, undefined, { deferCommerce: true });
  await api.waitFor('page_view');
  const initialPage = api.events('page_view')[0];
  const mutation = { id: 'early-mutation', event_time: '2026-10-07T12:00:00.000Z', cart_id: 'gid://shopify/Cart/fixture', changes: [{ event_name: 'add_to_cart', commerce: commerce() }] };
  await api.page.evaluate(mutation => {
    UtekosTrackingHarness.emitStorefrontAction('utekos:cart-mutation-confirmed', mutation);
    history.pushState({}, '', '/other'); UtekosTrackingHarness.reportNavigation();
    UtekosTrackingHarness.attachCommerceTracking();
  }, mutation);
  await api.waitFor('add_to_cart');
  const event = api.events('add_to_cart')[0];
  assert.equal(event.page_url, initialPage.page_url);
  assert.equal(event.page_view_id, initialPage.page_view_id);
  assert.equal(event.event_time, mutation.event_time);
});

test('inline variant actions queued before runtime hydration keep their committed identity and page and deduplicate replays', async t => {
  const api = await fixture(t, 'https://utekos.no/produkter', { deferCommerce: true });
  await api.waitFor('page_view');
  const initialPage = api.events('page_view')[0];
  const selection = { interaction_id: 'inline-selection-1', product_id: 'gid://shopify/Product/1',
    variant_id: 'gid://shopify/ProductVariant/2', item_id: 'gid://shopify/ProductVariant/2',
    item_variant: 'Large / Blå', availability: 'available' };
  await api.page.evaluate(selection => {
    UtekosTrackingHarness.emitStorefrontAction('utekos:variant-selection-confirmed', selection);
    UtekosTrackingHarness.emitStorefrontAction('utekos:variant-selection-confirmed', selection);
    history.pushState({}, '', '/other'); UtekosTrackingHarness.reportNavigation();
    UtekosTrackingHarness.attachCommerceTracking();
  }, selection);
  await api.waitFor('variant_select');
  const events = api.events('variant_select');
  assert.equal(events.length, 1);
  assert.equal(events[0].page_url, initialPage.page_url);
  assert.equal(events[0].page_view_id, initialPage.page_view_id);
  assert.deepEqual(events[0].custom_data, selection);
  const next = { ...selection, interaction_id: 'inline-selection-2', variant_id: 'gid://shopify/ProductVariant/3',
    item_id: 'gid://shopify/ProductVariant/3', item_variant: 'Small / Blå', availability: 'unavailable' };
  await api.page.evaluate(next => {
    UtekosTrackingHarness.emitStorefrontAction('utekos:variant-selection-confirmed', next);
    UtekosTrackingHarness.emitStorefrontAction('utekos:variant-selection-confirmed', next);
  }, next);
  await api.waitFor('variant_select', 2);
  assert.equal(api.events('variant_select').length, 2);
  assert.deepEqual(api.events('variant_select')[1].custom_data, next);
});

test('preview runtime remains isolated even when actions execute on the production hostname fixture', async t => {
  const api = await fixture(t, undefined, { preview: true });
  await api.page.evaluate(value => {
    UtekosTrackingHarness.reportNavigation();
    UtekosTrackingHarness.emitStorefrontAction('utekos:cart-mutation-confirmed', { id: 'preview-mutation', event_time: new Date().toISOString(), cart_id: 'gid://shopify/Cart/fixture', changes: [{ event_name: 'add_to_cart', commerce: value }] });
  }, commerce());
  await api.page.waitForTimeout(1200);
  assert.equal(api.requests.length, 0);
  assert.deepEqual(await api.page.evaluate(() => window.__pixelCalls), []);
  assert.deepEqual(await api.page.evaluate(() => window.dataLayer), []);
});

// Synthetic persisted transitions exercise our lifecycle hook. They do not
// establish that Safari or Chromium actually admitted this page into BFCache.
test('persisted pageshow lifecycle creates one restored page scope and re-observes visible merchandise', async t => {
  const api = await fixture(t);
  await api.waitFor('page_view'); await api.waitFor('view_item');
  const initialPage = api.events('page_view')[0];
  await api.page.evaluate(() => dispatchEvent(new PageTransitionEvent('pageshow', { persisted: false })));
  await api.page.waitForTimeout(100);
  assert.equal(api.events('page_view').length, 1, 'ordinary pageshow does not create another navigation');
  await api.page.evaluate(() => {
    dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
    dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
  });
  await api.waitFor('page_view', 2); await api.waitFor('view_item', 2);
  await api.waitForJourney('page_arrival', 2); await api.waitForJourney('journey_progress');
  const restoredPage = api.events('page_view')[1];
  assert.notEqual(restoredPage.page_view_id, initialPage.page_view_id);
  assert.equal(restoredPage.previous_page_view_id, initialPage.page_view_id);
  assert.equal(api.events('view_item')[1].page_view_id, restoredPage.page_view_id);
  assert.equal(api.journey('page_arrival')[1].data.navigation_type, 'back_forward');
  assert.equal(api.journey('page_arrival')[1].page_view_id, restoredPage.page_view_id);
  assert.equal(api.journey('journey_progress')[0].page_view_id, initialPage.page_view_id);
  await api.page.evaluate(() => {
    UtekosTrackingHarness.reportNavigation();
    dispatchEvent(new PageTransitionEvent('pageshow', { persisted: false }));
  });
  await api.page.waitForTimeout(150);
  assert.equal(api.events('page_view').length, 2);
  assert.equal(api.events('view_item').length, 2);
});

test('journey progress preserves maximum scroll and old page context after scrolling back before navigation', async t => {
  const api = await fixture(t, undefined, { longJourney: true });
  await api.waitFor('page_view');
  const initialPage = api.events('page_view')[0];
  await api.page.evaluate(() => scrollTo(0, 1900));
  await api.page.waitForFunction(() => scrollY >= 1900);
  await api.waitForJourney('section_view');
  const highPoint = await api.page.evaluate(() => ({
    y: Math.round(scrollY),
    percent: Math.min(100, Math.round((scrollY + innerHeight) / Math.max(1, document.documentElement.scrollHeight, document.body.scrollHeight) * 100)),
  }));
  await api.page.evaluate(() => scrollTo(0, 0));
  await api.page.waitForFunction(() => scrollY === 0);
  await api.page.evaluate(() => {
    history.pushState({}, '', '/other');
    UtekosTrackingHarness.reportNavigation();
    window.__stopObservers();
    window.__stopObservers = UtekosTrackingHarness.observeTrackedPage();
  });
  await api.waitForJourney('journey_progress');
  const progress = api.journey('journey_progress')[0];
  assert.equal(progress.page_view_id, initialPage.page_view_id, 'cleanup retains the page that was observed');
  assert.equal(progress.page_path, '/produkter/:dynamic', 'the original product route remains redacted by the journey contract');
  assert.equal(progress.data.max_scroll_y, highPoint.y);
  assert.equal(progress.data.max_scroll_percent, highPoint.percent);
  assert.equal(progress.data.last_visible_section, 'reviews');
  assert.equal(progress.data.reason, 'navigation');
  assert.equal(api.journey('section_view')[0].page_view_id, initialPage.page_view_id);
  assert.equal(api.journey('section_view')[0].data.section_id, 'reviews');
});

test('same-path pagination waits for matching RSC page metadata before list impressions', async t => {
  const api = await fixture(t, 'https://utekos.no/produkter?page=1');
  await api.page.evaluate(() => { document.getElementById('card').style.marginTop = '100px'; });
  await api.waitFor('view_item_list');
  const initialList = api.events('view_item_list')[0];
  await api.page.evaluate(() => {
    history.pushState({}, '', '/produkter?page=2');
    window.__stopObservers();
    UtekosTrackingHarness.reportNavigation();
    window.__stopObservers = UtekosTrackingHarness.observeTrackedPage();
  });
  await api.waitFor('page_view', 2);
  await api.page.waitForTimeout(1200);
  assert.equal(api.events('view_item_list').length, 1, 'page-one merchandise is stale while the page-two RSC is pending');
  await api.page.evaluate(value => {
    document.getElementById('card').setAttribute('data-tracking-commerce', JSON.stringify(value));
    document.querySelector('main').setAttribute('data-tracking-page', '2');
  }, commerce('2'));
  await api.waitFor('view_item_list', 2);
  const nextList = api.events('view_item_list')[1];
  assert.notEqual(nextList.page_view_id, initialList.page_view_id);
  assert.equal(nextList.page_view_id, api.events('page_view')[1].page_view_id);
  assert.equal(nextList.custom_data.items.length, 1);
  assert.equal(nextList.custom_data.items[0].variant_id, 'gid://shopify/ProductVariant/2');
});

for (const pathname of ['/bli-forhandler', '/bli-forhandler/pdf']) {
  test(`${pathname}: dealer clicks retain exact CTA and destination without counting disabled buttons or claiming acceptance`, async t => {
    const api = await fixture(t, `https://utekos.no${pathname}`);
    await api.waitFor('page_view');
    const expected = [];
    if (pathname === '/bli-forhandler') {
      await api.page.locator('#dealer-open span').click();
      expected.push(['dealer_pdf_open', '/bli-forhandler/pdf']);
    }
    await api.page.locator('#dealer-download').click();
    expected.push(['dealer_pdf_download', '/images/kunnskap/forhandler-utfyllbar.pdf']);
    await api.page.locator('#dealer-submit span').click();
    expected.push([pathname.endsWith('/pdf') ? 'dealer_pdf_submit' : 'dealer_web_submit', pathname]);
    await api.waitFor('hero_interact', expected.length);
    await api.page.evaluate(() => {
      // Dispatch bypasses the browser's disabled-button guard to exercise the
      // delegated observer's own guard, including clicks on nested content.
      const button = document.getElementById('dealer-disabled');
      button.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    await api.page.waitForTimeout(100);
    const clicks = api.events('hero_interact');
    assert.deepEqual(clicks.map(event => [event.custom_data.cta_id, event.custom_data.destination_path]), expected);
    assert.deepEqual(clicks.map(event => event.custom_data.click_sequence), expected.map((_, index) => index + 1));
    assert.ok(clicks.every(event => event.page_url === `https://utekos.no${pathname}`));
    assert.equal(api.events('form_submit').length, 0, 'clicks are not server-accepted submissions');
    assert.equal(api.events('generate_lead').length, 0);
    assert.equal(await api.page.evaluate(() => dataLayer.filter(event => event?.event === 'generate_lead').length), 0);
  });

  test(`${pathname}: form start captures only field category once and preserves the source page in server context`, async t => {
    const api = await fixture(t, `https://utekos.no${pathname}`);
    await api.waitFor('page_view');
    await api.page.locator('#dealer-website').fill('must-not-leave-the-form');
    await api.page.evaluate(() => {
      const privacy = document.getElementById('dealer-privacy');
      privacy.checked = false;
      privacy.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await api.page.waitForTimeout(100);
    assert.equal(api.events('form_start').length, 0, 'honeypot and unchecked privacy are not meaningful form starts');
    await api.page.locator('#dealer-name').fill('Testkontakt aldri i analyse');
    await api.waitFor('form_start');
    await api.page.locator('#dealer-message').fill('Privat meldingsinnhold aldri i analyse');
    await api.page.locator('#dealer-privacy').check();
    await api.page.evaluate(() => {
      window.__stopObservers();
      window.__stopObservers = UtekosTrackingHarness.observeTrackedPage();
    });
    await api.page.locator('#dealer-name').fill('Endret kontaktperson');
    await api.page.waitForTimeout(100);
    const starts = api.events('form_start');
    assert.equal(starts.length, 1, 'observer reattachment does not start the form twice within the same page view');
    assert.deepEqual(starts[0].custom_data, {
      form_id: 'dealer_inquiry', form_name: pathname.endsWith('/pdf') ? 'Forhandlersamarbeid PDF' : 'Forhandlersamarbeid', field_category: 'contact',
    });
    assert.equal(starts[0].page_url, `https://utekos.no${pathname}`);
    const context = await api.page.locator('input[name="leadTrackingContext"]').inputValue();
    assert.equal(JSON.parse(context).page_url, starts[0].page_url);
    assert.equal(JSON.parse(context).page_view_id, starts[0].page_view_id);
    const payloads = JSON.stringify(api.requests);
    for (const privateValue of ['must-not-leave-the-form', 'Testkontakt', 'Privat meldingsinnhold', 'Endret kontaktperson']) {
      assert.ok(!payloads.includes(privateValue), `${privateValue} must not appear in observed requests`);
    }
  });

  test(`${pathname}: errors create no lead; accepted server readback preserves identity and deduplicates browser replay`, async t => {
    const api = await fixture(t, `https://utekos.no${pathname}`);
    await api.waitFor('page_view');
    await api.page.evaluate(() => UtekosTrackingHarness.emitStorefrontAction('utekos:form-error', {
      formId: 'dealer_inquiry', attemptId: 'dealer-fixture-rejected', category: 'delivery',
    }));
    await api.waitFor('form_error');
    assert.deepEqual(api.events('form_error')[0].custom_data, { form_id: 'dealer_inquiry', attempt_id: 'dealer-fixture-rejected', error_category: 'delivery' });
    assert.equal(await api.page.evaluate(() => dataLayer.filter(event => event?.event === 'generate_lead').length), 0);
    const entry = await api.page.evaluate(pageEvent => {
      const event = UtekosTrackingHarness.createCanonicalGenerateLead({
        eventId: crypto.randomUUID(), eventTime: '2026-10-08T10:00:00.000Z', environment: 'production',
        consent: pageEvent.consent, pageUrl: location.href, pageViewId: pageEvent.page_view_id,
        browserId: pageEvent.browser_id,
        customData: { submission_id: 'dealer-provider-receipt', form_id: 'dealer_inquiry', lead_type: 'dealer_inquiry' },
      });
      const entry = UtekosTrackingHarness.buildGenerateLeadDataLayerEvent(event);
      UtekosTrackingHarness.emitStorefrontAction('utekos:accepted-lead', entry);
      UtekosTrackingHarness.emitStorefrontAction('utekos:accepted-lead', entry);
      return entry;
    }, api.events('page_view')[0]);
    await api.waitFor('generate_lead');
    await api.page.waitForTimeout(100);
    const result = await api.page.evaluate(() => ({
      leads: dataLayer.filter(event => event?.event === 'generate_lead'),
      pixel: window.__pixelCalls.filter(call => call[2] === 'Lead'),
    }));
    assert.equal(result.leads.length, 1);
    assert.equal(result.leads[0].event_id, entry.event_id);
    assert.equal(result.leads[0].event_time, entry.event_time);
    assert.equal(result.leads[0].canonical_event.page_url, `https://utekos.no${pathname}`);
    assert.equal(result.leads[0].custom_data.form_id, 'dealer_inquiry');
    assert.equal(result.leads[0].custom_data.value, undefined);
    assert.equal(result.leads[0].custom_data.currency, undefined);
    assert.equal(result.pixel.length, 1);
    assert.equal(result.pixel[0][4].eventID, entry.event_id);
    assert.equal(result.pixel[0][3].value, undefined);
    assert.equal(result.pixel[0][3].currency, undefined);
    assert.equal(api.events('generate_lead').length, 0, 'server-accepted lead projection is not collected a second time');
    assert.equal(api.events('form_submit').length, 0, 'accepted form submission remains server-owned');
  });
}

for (const safariMode of [false, true]) {
  test(`Meta rejected native bridge does not leak an unhandled rejection (webkit=${safariMode})`, async t => {
    const api = await fixture(t, 'https://utekos.no/produkter/test-product', { metaBackupRejected: true, safariMode });
    await api.waitFor('page_view');
    assert.equal(await api.page.evaluate(() => __metaBackupCalls), 1);
    assert.equal(api.events('page_view').length, 1);
    assert.ok(api.events('page_view')[0].browser_id.fbp);
    assert.equal(api.events('page_view')[0].browser_id.fbc, undefined);
  });
}

for (const response of [
  { status: 200, text: '', event: 'load' },
  { status: 204, text: '', event: 'load' },
  { status: 404, text: 'not-a-click-id', event: 'load' },
  { status: 0, text: '', event: 'abort' },
  { status: 0, text: '', event: 'timeout' },
  { status: 0, text: '', event: 'error' },
  { status: 200, text: 'OfflineAndroidClick', event: 'load' },
]) {
  test(`Meta Android terminal response ${response.event}/${response.status}/${response.text || 'empty'} settles without application timeout`, async t => {
    const api = await fixture(t, 'https://utekos.no/produkter/test-product', {
      userAgent: 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/500.0.0.0]',
      metaAndroidResponse: response,
    });
    await api.page.waitForFunction(() => dataLayer.some(entry => entry?.event === 'page_view'), null, { timeout: 2500 });
    await api.waitFor('page_view');
    assert.equal(await api.page.evaluate(() => __androidBridgeCalls), 1);
    assert.equal(api.events('page_view').length, 1);
    const ids = api.events('page_view')[0].browser_id;
    assert.ok(ids.fbp);
    if (response.status === 200 && response.text) assert.match(ids.fbc, /OfflineAndroidClick/);
    else assert.equal(ids.fbc, undefined);
  });
}

for (const collectorReply of [{status:204}, {status:400}, {status:503}, {status:202,json:{status:'accepted',event_id:'unrelated'}}]) {
  test('closed gate blocks browser PageView on collector ' + collectorReply.status, async t => {
    const api = await fixture(t, undefined, {collectorReply, deferObservers:true});
    const deadline = Date.now()+8000;
    while (!api.events('page_view').length && Date.now()<deadline) await api.page.waitForTimeout(20);
    await api.page.waitForTimeout(350);
    assert.equal(api.events('page_view').length, collectorReply.status === 503 ? 2 : 1);
    assert.equal(await api.page.evaluate(() => window.__canonicalBrowser.some(x=>x.event==='page_view') ||
      window.dataLayer.some(x=>x.event==='page_view') || window.__pixelCalls.some(x=>x[2]==='PageView')), false);
  });
}

test('Vercel journey preserves the earlier source across documents without sending click IDs', async t => {
  const api = await fixture(t, 'https://utekos.no/?utm_source=fb&utm_medium=paid_social');
  await api.waitFor('page_view');
  const read = () => api.page.evaluate(() => window.__va.filter(v=>v.name==='journey_touch').map(v=>v.data));
  assert.equal((await read())[0].sources,'facebook');
  await api.page.goto('https://utekos.no/?utm_source=google&gclid=private-click');
  await api.waitFor('page_view');
  const [step] = await read();
  assert.equal(step.first,'facebook');
  assert.equal(step.media,'paid_social>paid_social>none');
  assert.equal(Object.keys(step).length,8);
  assert.equal(step.previous,'facebook');
  assert.equal(step.sources,'google');
  assert.equal(step.step,2);
  assert.doesNotMatch(JSON.stringify(step), /private-click|https|event_id/);
});

test('Vercel journey is withheld when the collector rejects a visit', async t => {
  const api = await fixture(t, 'https://utekos.no/?utm_source=fb', {collectorReply:{status:400,json:{}}});
  await api.page.waitForTimeout(1000);
  assert.equal(api.events('page_view').length,1);
  assert.deepEqual(await api.page.evaluate(() => window.__va),[]);
});

test('Vercel separates a paid visit with no campaign from a later app-only landing', async t => {
  const api = await fixture(t, 'https://utekos.no/?utm_source=facebook&utm_medium=paid', {userAgent: 'Mozilla/5.0 (iPhone) Instagram 345.0'});
  const read = () => api.page.evaluate(() => window.__va.filter(v=>v.name==='journey_touch').map(v=>v.data));
  await api.waitFor('page_view');
  const [paid] = await read();
  assert.equal(paid.sources, 'facebook');
  assert.equal(paid.unresolved, 'campaign_missing');
  await api.page.goto('https://utekos.no/produkter/');
  await api.waitFor('page_view');
  const [app] = await read();
  assert.equal(app.sources, 'app_instagram');
  assert.equal(app.previous_known, 'facebook');
  assert.equal(app.media, 'paid>paid>none');
  assert.equal(app.unresolved, 'none');
  assert.equal(Object.keys(app).length, 8);
});

test('cart opening context reaches only the collector with the original click', async t => {
  const api = await fixture(t, 'https://utekos.no/?fbclid=CartOpening');
  await api.waitFor('page_view');
  const id = 'b2753c8f-e045-47b4-b40e-4cd6f6c33cd7';
  const mutation = '65249b1d-2637-48c6-8450-38d2058725ce';
  await api.page.evaluate(cart => UtekosTrackingHarness.emitStorefrontAction('utekos:cart-view', cart),
    { id: 'cart', commerce: commerce(), eventId: id, opening: { open_reason: 'after_add', opening_mutation_id: mutation } });
  await api.waitFor('view_cart');
  const [view] = api.events('view_cart');
  assert.equal(view.event_id, id);
  assert.equal(view.custom_data.open_reason, 'after_add');
  assert.equal(view.custom_data.opening_mutation_id, mutation);
  assert.equal(view.browser_id.fbc, api.events('page_view')[0].browser_id.fbc);
  const layer = await api.page.evaluate(() => JSON.stringify(dataLayer.find(entry => entry?.event === 'view_cart')));
  assert.ok(!layer.includes('open_reason') && !layer.includes(mutation));
});
