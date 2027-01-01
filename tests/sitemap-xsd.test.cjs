/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const test = require('node:test');
const { loadTypeScript } = require('./load-typescript.cjs');
const { serializeSitemap } = loadTypeScript('lib/seo/sitemapXml.ts');

const video = {
  thumbnail_loc: 'https://utekos.no/poster.jpg',
  title: 'Utekos & <detaljer>',
  description: 'Detaljer i nærbilde',
  content_loc: 'https://cdn.shopify.com/film.mp4?v=1&quality=high',
};
const entry = {
  url: 'https://utekos.no/uteguiden/hydroguard',
  images: ['https://utekos.no/stoff.webp', 'https://utekos.no/kaien.webp'],
  lastModified: '2026-11-05',
  videos: [video],
};

test('all three schemas accept mixed media, optional dates and plain URLs', async () => {
  const { validateSitemap } = await import('../scripts/seo/validate-sitemap.mjs');
  const xml = serializeSitemap([entry, { url: 'https://utekos.no/' }, {
    url: 'https://utekos.no/om-oss', lastModified: new Date('2026-11-05T11:00:00Z'),
  }]);
  assert.match(xml, /<lastmod>2026-11-05<\/lastmod>/);
  assert.match(xml, /<lastmod>2026-11-05T11:00:00.000Z<\/lastmod>/);
  assert.equal(xml.match(/<image:image>/g).length, 2);
  assert.match(xml, /<video:video>/);
  await validateSitemap(xml);
});

test('XSD rejects both previous ordering errors and validates image contents', async () => {
  const { validateSitemap } = await import('../scripts/seo/validate-sitemap.mjs');
  const xml = serializeSitemap([entry]);
  const date = '<lastmod>2026-11-05</lastmod>';
  const thumb = `<video:thumbnail_loc>${video.thumbnail_loc}</video:thumbnail_loc>`;
  const lateDate = xml.replace(date, '').replace('</url>', date + '</url>');
  const lateThumb = xml.replace(thumb, '').replace('</video:title>', '</video:title>' + thumb);
  await assert.rejects(validateSitemap(lateDate), /lastmod/);
  await assert.rejects(validateSitemap(lateThumb), /thumbnail_loc/);
  await assert.rejects(validateSitemap(xml.replaceAll('image:loc', 'image:wrong')), /wrong/);
  await assert.rejects(validateSitemap(xml.replace('2026-11-05', '2026-02-30')), /lastmod/);
});
