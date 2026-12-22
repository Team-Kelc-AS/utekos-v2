import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';

// Builds the layered glass icons in TrustSection with Apple's Icon Composer renderer.
// Glyphs are read unchanged from utekos-icons. macOS with Xcode and cwebp is required;
// the committed WebP files are what the storefront uses.
//   node scripts/build-trust-icons.mjs
import { execFile } from 'node:child_process';
import path from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);
const ICTOOL = process.env.ICTOOL
  ?? '/Applications/Xcode.app/Contents/Applications/Icon Composer.app/Contents/Executables/ictool';
const SOURCE = 'src/assets/components/utekos-icons';
const DOCUMENTS = 'output/icon-composer/trust';
const TARGET = 'public/images/frontpage/trust';
const CANVAS = 1024;
const GLYPH = 560;

const srgb = (hex, alpha = 1) => 'srgb:' + [1, 3, 5]
  .map((at) => (parseInt(hex.slice(at, at + 2), 16) / 255).toFixed(5))
  .concat(alpha.toFixed(5)).join(',');

// Copper leads, then the greens step from light to dark in the order they are shown.
const icons = {
  frakt: ['TruckIcon', ['#df661a', '#963900'], '#ffd8b8'],
  bytte: ['RulerIcon', ['#2f8f83', '#176a5f'], '#75dbd3'],
  betaling: ['PaymentIcon', ['#12574e', '#04352f'], '#75dbd3'],
  hjelp: ['HeadsetIcon', ['#05302b', '#000f0e'], '#75dbd3'],
};

async function glyphSvg(component) {
  const source = await readFile(path.join(SOURCE, `${component}.tsx`), 'utf8');
  const size = Number(source.match(/viewBox="0 0 ([\d.]+)/)?.[1]);
  const shapes = source.replace(/<defs>[\s\S]*?<\/defs>/g, '').match(/<(?:path|circle|rect)\b[^>]*\/>/g);
  if (!size || !shapes) throw new Error(`Could not read the glyph in ${component}`);
  const markup = shapes.join('')
    .replace(/fillRule/g, 'fill-rule').replace(/clipRule/g, 'clip-rule')
    .replace(/currentColor/g, '#f0eee9');
  const offset = (CANVAS - GLYPH) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CANVAS} ${CANVAS}">`
    + `<g fill="#f0eee9" transform="translate(${offset} ${offset}) scale(${GLYPH / size})">${markup}</g></svg>`;
}

const discSvg = (tint) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CANVAS} ${CANVAS}">`
  + `<circle cx="512" cy="512" r="408" fill="${tint}" fill-opacity="0.2"/></svg>`;

const group = (name, image, translucency, shadow) => ({
  name,
  layers: [{ name, 'image-name': image, glass: true }],
  shadow: { kind: 'neutral', opacity: shadow },
  specular: true,
  translucency: { enabled: true, value: translucency },
});

async function build([name, [component, fill, tint]]) {
  const document = path.join(DOCUMENTS, `${name}.icon`);
  await rm(document, { recursive: true, force: true });
  await mkdir(path.join(document, 'Assets'), { recursive: true });
  await Promise.all([
    writeFile(path.join(document, 'Assets/glyph.svg'), await glyphSvg(component)),
    writeFile(path.join(document, 'Assets/disc.svg'), discSvg(tint)),
    writeFile(path.join(document, 'icon.json'), JSON.stringify({
      fill: { 'linear-gradient': fill.map((hex) => srgb(hex)) },
      groups: [group('Glyph', 'glyph.svg', 0.12, 0.5), group('Disc', 'disc.svg', 0.6, 0.4)],
      'supported-platforms': { squares: 'shared' },
    }, null, 2)),
  ]);
  const png = path.join(DOCUMENTS, `${name}.png`);
  await run(ICTOOL, [document, '--export-image', '--output-file', png, '--platform', 'iOS',
    '--rendition', 'Default', '--width', '256', '--height', '256', '--scale', '1']);
  await run('cwebp', ['-quiet', '-q', '88', '-alpha_q', '100', png, '-o', path.join(TARGET, `${name}.webp`)]);
}

await mkdir(TARGET, { recursive: true });
await Promise.all(Object.entries(icons).map(build));
console.log(`${Object.keys(icons).length} icons written to ${TARGET}`);
