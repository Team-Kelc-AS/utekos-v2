import { readFileSync } from 'node:fs';
import { validateXML } from 'xmllint-wasm';

function schema(fileName) {
  return { fileName, contents: readFileSync(new URL(`./xsd/${fileName}`, import.meta.url), 'utf8') };
}

export async function validateSitemap(contents) {
  const result = await validateXML({
    xml: [{ fileName: 'sitemap.xml', contents }],
    schema: [schema('combined.xsd')],
    preload: ['sitemap.xsd', 'sitemap-image.xsd', 'sitemap-video.xsd'].map(schema),
  });
  if (!result.valid) throw new Error(`Sitemap XSD validation failed\n${result.rawOutput}`);
}
