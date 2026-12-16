/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const test = require('node:test');
const { load } = require('cheerio/slim');

// Inspect the actual production HTML before hydration, including Next's file metadata.
const base = process.env.CHRISTMAS_STATIC_BASE_URL;
const origin = 'https://utekos.no';
const campaign = '/kampanje/julegaver';

async function read(path, agent) {
  const response = await fetch(new URL(path, base), { headers: { 'User-Agent': agent } });
  assert.equal(response.status, 200, path);
  return response.text();
}

for (const path of ['/', campaign]) {
  test(`Canonical landing metadata and JSON-LD on ${path}`, { skip: !base }, async () => {
    const $ = load(await read(path + '?utm_source=test', 'facebookexternalhit/1.1'));
    const meta = key => {
      const tag = $(`head meta[name="${key}"], head meta[property="${key}"]`);
      assert.equal(tag.length, 1, key);
      return tag.attr('content');
    };
    const url = origin + path;
    assert.equal($('head link[rel=canonical]').length, 1);
    assert.equal(new URL($('head link[rel=canonical]').attr('href')).href, url);
    assert.equal(new URL(meta('og:url')).href, url);
    assert.equal(meta('og:locale'), 'nb_NO');
    assert.equal(meta('twitter:card'), 'summary_large_image');
    assert.equal(meta('twitter:image'), meta('og:image'));
    assert.ok(meta('og:image').startsWith(origin + '/'));
    assert.ok(meta('og:image:alt').trim());
    assert.equal(meta('twitter:image:alt'), meta('og:image:alt'));
    assert.ok(Number(meta('og:image:width')) >= 1200);
    const nodes = $('script[type="application/ld+json"]').toArray().flatMap(script => {
      const data = JSON.parse($(script).text());
      return data['@graph'] ?? [data];
    });
    const page = nodes.find(node => node['@id'] === url + '#webpage');
    assert.equal(page.url, url);
    assert.equal(page.inLanguage, 'nb-NO');
    assert.equal(page.isPartOf['@id'], origin + '/#website');
    assert.equal(page.publisher['@id'], origin + '/#organization');
    assert.equal(page.name, $('head title').text());
    assert.equal(page.description, meta('description'));
    for (const network of ['og', 'twitter']) {
      assert.equal(meta(network + ':title'), page.name);
      assert.equal(meta(network + ':description'), page.description);
    }
    const hero = $('[data-journey-section=hero] [data-selected=true] img').first().attr('src');
    assert.equal(hero, '/images/techdown-3d/jul/forstevisning.webp');
    assert.equal(page.primaryImageOfPage.url, new URL(hero, origin).href);
    if (path === campaign) {
      assert.equal(page['@type'], 'CollectionPage');
      const entries = page.mainEntity.itemListElement;
      assert.deepEqual(entries.map(entry => entry.item['@id']), [
        origin + '/produkter/utekos-techdown#product-group',
        origin + '/produkter/gavekort#product-group',
      ]);
      for (const entry of entries) assert.ok($(`main a[href="${new URL(entry.url).pathname}"]`).length);
    }
  });
}

test('Sitemap lists the current landing images once per page', { skip: !base }, async () => {
  const xml = load(await read('/sitemap.xml', 'OAI-SearchBot'), { xml: true });
  for (const path of ['/', campaign]) {
    const page = xml('url').filter((_, el) => xml(el).children('loc').text() === origin + path);
    assert.equal(page.length, 1);
    const images = page.find('image\\:loc').toArray().map(el => xml(el).text());
    assert.equal(images.filter(url => url.endsWith('/images/techdown-3d/jul/forstevisning.webp')).length, 1);
    assert.ok(!images.some(url => /techdown-pa-henger|TechDown_32\.|Hero-iPad\.|TechDown_1\./.test(url)));
    if (path === campaign) assert.ok(images.some(url => url.includes('gavekort-kobber')));
  }
});
