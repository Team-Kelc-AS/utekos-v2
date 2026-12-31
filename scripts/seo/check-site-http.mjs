/** Rendered root/leaf metadata regression, against an already running server. */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { load } from 'cheerio';

const base = process.env.SEO_TEST_ORIGIN ?? 'http://localhost:3000';
const output = process.env.SEO_TEST_OUTPUT ?? '/tmp/utekos-site-seo-http';
const preview = process.env.SEO_EXPECT_PREVIEW === '1';
fs.mkdirSync(output, { recursive: true });
const routes = ['/', '/kontaktskjema', '/om-oss', '/handlehjelp/storrelsesguide', '/handlehjelp/vask-og-vedlikehold', '/frakt-og-retur', '/personvern', '/forhandlere', '/produkter', '/produkter/camping-og-bobil', '/produkter/camping-og-bobil/nbcc', '/produkter/utekos-techdown', '/uteguiden', '/uteguiden/hvorfor-blir-man-kald'];
const agents = { browser: 'Mozilla/5.0', google: 'Googlebot', bing: 'bingbot', facebook: 'facebookexternalhit/1.1' };
const results = [];

function checkIdentity($, route) {
  const script = $('script#site-jsonld[type="application/ld+json"]');
  assert.equal(script.length, 1, `Root graph count: ${route}`);
  assert.equal(script.parent().is('head'), true, `Root graph outside head: ${route}`);
  const all = [];
  $('script[type="application/ld+json"]').each((_, el) => {
    const data = JSON.parse($(el).text());
    all.push(...(data['@graph'] ?? [data]));
  });
  const ids = all.filter(node => node['@id']).map(node => node['@id']);
  assert.equal(new Set(ids).size, ids.length, `Duplicate top-level IDs: ${route}`);
  assert.equal(all.filter(node => node['@id'] === 'https://utekos.no/#organization').length, 1);
  assert.equal(all.filter(node => node['@id'] === 'https://utekos.no/#website').length, 1);
  assert.equal(all.find(node => node['@id'] === 'https://utekos.no/#organization')['@type'], 'OnlineStore');
  assert.equal(all.find(node => node['@type'] === 'WebSite').url, 'https://utekos.no/');
  const inspect = node => {
    if (!node || typeof node !== 'object') return;
    // All Utekos organization definitions live at the root, even inside offers.
    if (['Organization', 'OnlineStore'].includes(node['@type']) && node.name === 'Utekos') {
      assert.equal(node['@id'], 'https://utekos.no/#organization');
      assert.equal(node['@type'], 'OnlineStore');
    }
    for (const value of Object.values(node)) {
      if (Array.isArray(value)) value.forEach(inspect);
      else inspect(value);
    }
  };
  all.forEach(inspect);
  return all;
}

function checkSizeGuide($, meta) {
  assert.equal($('main').length, 1);
  assert.equal($('body script[type="application/ld+json"]').length, 1);
  const script = $('main > script#support-sizeGuide[type="application/ld+json"]');
  assert.equal(script.length, 1, 'Size guide graph must be inside main');
  const graph = JSON.parse(script.text())['@graph'];
  const page = graph.find(node => node['@type'] === 'WebPage');
  assert.equal(page.url, $('link[rel="canonical"]').attr('href'));
  assert.equal($('main h1').text().trim(), 'Størrelsesguide');
  const tables = $('main table').toArray();
  assert.equal(tables.length, 3);
  assert.equal(page.hasPart.length, tables.length);
  tables.forEach((el, index) => {
    const table = $(el);
    const section = table.closest('section[id]');
    const part = page.hasPart[index];
    assert.equal(part['@type'], 'Table');
    assert.equal(part.url, `${page.url}#${section.attr('id')}`);
    assert.equal(part.name, section.find(`h3[id="${table.attr('aria-labelledby')}"]`).text().trim());
    assert.ok(table.find('tbody tr').length > 0, `Missing measurements for ${part.name}`);
  });
  const questions = $('#faq button[aria-expanded]');
  assert.equal(questions.length, 5);
  assert.equal($('#faq [role="region"]').filter((_, el) => $(el).text().trim()).length,
    questions.length, 'Each size guide FAQ answer must be present before interaction');
  assert.equal(meta('og:image:width', 'property'), '1200');
  assert.equal(meta('og:image:height', 'property'), '630');
  const alt = meta('og:image:alt', 'property');
  assert.ok(alt?.trim() && alt === alt.trim());
  assert.equal(meta('twitter:image:alt'), alt);
}

function checkAboutPage($, meta) {
  assert.equal($('main').length, 1);
  assert.equal($('body script[type="application/ld+json"]').length, 1);
  const script = $('main > script#support-about[type="application/ld+json"]');
  assert.equal(script.length, 1, 'About graph must be inside main');
  const graph = JSON.parse(script.text())['@graph'];
  const page = graph.find(node => node['@type'] === 'AboutPage');
  const founder = graph.find(node => node['@type'] === 'Person');
  const image = graph.find(node => node['@type'] === 'ImageObject');
  assert.equal($('main h1').text().trim(), 'Om Utekos');
  assert.equal(page.url, $('link[rel="canonical"]').attr('href'));
  assert.equal(page.mainEntity['@id'], 'https://utekos.no/#organization');
  assert.equal(page.primaryImageOfPage['@id'], image['@id']);
  assert.equal(founder.image['@id'], image['@id']);
  assert.ok($('main #historien').text().includes(founder.name));
  assert.equal($('main #historien img').attr('alt'), image.caption);
  assert.equal(meta('og:image:width', 'property'), '1200');
  assert.equal(meta('og:image:height', 'property'), '630');
  const alt = meta('og:image:alt', 'property');
  assert.ok(alt?.trim() && alt === alt.trim());
  assert.equal(meta('twitter:image:alt'), alt);
}

function checkContactPage($, nodes, meta) {
  assert.equal($('main').length, 1);
  assert.equal($('body script[type="application/ld+json"]').length, 1);
  const script = $('main > script#support-contact[type="application/ld+json"]');
  assert.equal(script.length, 1, 'Contact graph must be inside main');
  const graph = JSON.parse(script.text())['@graph'];
  const page = graph.find(node => node['@type'] === 'ContactPage');
  const crumbs = graph.find(node => node['@type'] === 'BreadcrumbList');
  const service = nodes.find(node => node['@type'] === 'OnlineStore').contactPoint;
  assert.equal(page.mainEntity['@id'], service['@id']);
  assert.equal(page.url, service.url);
  assert.equal(page.breadcrumb['@id'], crumbs['@id']);
  const labels = $('main nav[aria-label="Brødsmuler"] [data-slot="breadcrumb-item"]').toArray();
  assert.deepEqual(crumbs.itemListElement.map(item => item.name), labels.map(el => $(el).text().trim()));

  const links = $('main aside a[href]').toArray().map(el => $(el).attr('href'));
  assert.ok(links.includes(`mailto:${service.email}`));
  assert.ok(links.includes(`tel:${service.telephone}`));
  const faq = $('main section[aria-labelledby="contact-faq-heading"]');
  const questions = faq.find('button[aria-expanded]');
  assert.ok(questions.length > 0);
  assert.equal(faq.find('[role="region"]').filter((_, el) => $(el).text().trim()).length,
    questions.length, 'Each contact FAQ answer must be present before interaction');

  assert.equal(meta('og:image:width', 'property'), '1200');
  assert.equal(meta('og:image:height', 'property'), '630');
  assert.equal(meta('og:image:type', 'property'), 'image/jpeg');
  const alt = meta('og:image:alt', 'property');
  assert.ok(alt?.includes(service.email));
  assert.ok(alt.replace(/\s/g, '').includes(service.telephone));
  assert.equal(meta('twitter:image:alt'), alt);
}

for (const route of routes) {
  for (const [agent, userAgent] of Object.entries(agents)) {
    const response = await fetch(`${base}${route}`, { headers: { 'user-agent': userAgent }, signal: AbortSignal.timeout(90_000) });
    assert.equal(response.status, 200, `${route} ${agent}`);
    const html = await response.text();
    const $ = load(html);
    const title = $('head title').text();
    const meta = (name, attribute = 'name') => $(`meta[${attribute}="${name}"]`).attr('content');
    assert.equal($('html').attr('lang'), 'nb');
    assert.equal($('link[rel="canonical"]').length, 1);
    assert.equal(new URL($('link[rel="canonical"]').attr('href')).href, `https://utekos.no${route}`);
    assert.ok(title.length > 'Utekos'.length, `Page title: ${route}`);
    assert.ok(!title.includes('| Utekos | Utekos'));
    assert.ok(meta('description')?.length > 20);
    assert.equal(meta('twitter:card'), 'summary_large_image');
    assert.equal(meta('twitter:title'), meta('og:title', 'property'), `Twitter title fallback: ${route}`);
    assert.equal(meta('twitter:description'), meta('og:description', 'property'), `Twitter description fallback: ${route}`);
    if (meta('og:image', 'property')) assert.equal(meta('twitter:image'), meta('og:image', 'property'), `Twitter image fallback: ${route}`);
    if (meta('og:url', 'property')) assert.equal(new URL(meta('og:url', 'property')).href, `https://utekos.no${route}`);
    assert.equal(meta('robots')?.includes('noindex'), preview);
    assert.match(meta('robots'), /max-image-preview:large/);
    const nodes = checkIdentity($, route);
    if (route === '/kontaktskjema') checkContactPage($, nodes, meta);
    if (route === '/om-oss') checkAboutPage($, meta);
    if (route === '/handlehjelp/storrelsesguide') checkSizeGuide($, meta);
    if (route === '/') assert.deepEqual(nodes.map(node => node['@type']), ['OnlineStore', 'WebSite', 'WebPage']);
    if (route === '/produkter/camping-og-bobil') {
      const pageGraph = $('main script[type="application/ld+json"]');
      assert.equal(pageGraph.length, 1);
      const graph = JSON.parse(pageGraph.text())['@graph'];
      assert.ok(graph.some(node => node['@type'] === 'CollectionPage'));
      assert.ok(graph.some(node => node['@type'] === 'BreadcrumbList'));
      const cards = $('#camping-products [data-product-card]').toArray();
      const entries = graph.find(node => node['@type'] === 'ItemList')?.itemListElement ?? [];
      assert.equal(entries.length, cards.length);
      cards.forEach((el, i) => {
        const card = $(el);
        assert.equal(entries[i].position, i + 1);
        assert.equal(entries[i].name, card.attr('aria-label'));
        assert.equal(entries[i].url, new URL(card.find('a[href]').first().attr('href'), 'https://utekos.no').href);
        assert.ok(entries[i].item['@id'].endsWith('#variant-' + card.attr('data-product-card').split('/').pop()));
      });
      assert.equal(meta('og:image:width', 'property'), '1200');
      assert.equal(meta('og:image:height', 'property'), '630');
      assert.ok(meta('og:image:alt', 'property')?.trim());
    }
    if (route.startsWith('/uteguiden/')) assert.equal(nodes.filter(node => node['@type'] === 'Article').length, 1);
    if (route === '/produkter/utekos-techdown') {
      const product = nodes.find(node => ['Product', 'ProductGroup'].includes(node['@type']));
      assert.ok(product);
      for (const variant of product.hasVariant ?? [product]) assert.equal(variant.offers.seller['@id'], 'https://utekos.no/#organization');
    }
    if (agent === 'browser') {
      const name = route === '/' ? 'home' : route.slice(1).replaceAll('/', '-');
      fs.writeFileSync(`${output}/${name}.html`, html);
      // Public schema + metadata only; suitable for external code validators.
      fs.writeFileSync(`${output}/${name}-schema.html`, `<!doctype html><html lang="nb"><head>${$('head').html()}</head><body>${$('body script[type="application/ld+json"]').toArray().map(el => $.html(el)).join('')}</body></html>`);
    }
    results.push({ route, agent, status: response.status, title, graphs: $('script[type="application/ld+json"]').length });
  }
}
for (const route of ['/?utm_source=seo-check', '/uteguiden/hvorfor-blir-man-kald?utm_source=seo-check']) {
  const $ = load(await (await fetch(`${base}${route}`)).text());
  assert.equal(new URL($('link[rel="canonical"]').attr('href')).href, `https://utekos.no${route.split('?')[0]}`);
}
const missing = await fetch(`${base}/uteguiden/seo-check-unknown`);
assert.equal(missing.status, 404);
const missingHtml = load(await missing.text());
assert.ok(missingHtml('meta[name="robots"]').toArray().some(el => missingHtml(el).attr('content')?.includes('noindex')));
const missingCanonical = missingHtml('link[rel="canonical"]').attr('href');
assert.ok(!missingCanonical || new URL(missingCanonical).href !== 'https://utekos.no/');
for (const [asset, mime] of [['/icon.png', 'image/png'], ['/og-image-skreddersy-varmen.jpg', 'image/jpeg']]) {
  const response = await fetch(`${base}${asset}`);
  assert.equal(response.status, 200);
  assert.ok(response.headers.get('content-type')?.startsWith(mime));
}
fs.writeFileSync(`${output}/results.json`, JSON.stringify(results, null, 2));
console.log(`${results.length} root/route × user-agent checks passed; attribution canonicals, unknown 404/noindex and assets passed. Evidence: ${output}`);
