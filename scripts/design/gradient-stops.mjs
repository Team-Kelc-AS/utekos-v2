#!/usr/bin/env node
// Prints eased colour stops for src/app/gradients.css.
//
// A two-stop CSS gradient changes colour linearly, so its ends start and stop
// abruptly and the eye sees a band there (Mach banding). Each ramp here is
// sampled along an ease-in-out curve in OKLab, a perceptual colour space, and
// written as plain sRGB stops. Browsers without `in oklab` interpolation then
// draw nearly the same curve, and the file needs no build step.
//
//   node scripts/design/gradient-stops.mjs "#1d1f2d" "#13141d" 7

const srgbToLinear = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const linearToSrgb = c => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

export function hexToOklab(hex) {
  const [r, g, b] = [1, 3, 5].map(i => srgbToLinear(parseInt(hex.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

export function oklabToHex([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return `#${rgb.map(c => Math.round(Math.min(1, Math.max(0, linearToSrgb(c))) * 255).toString(16).padStart(2, '0')).join('')}`;
}

const easeInOut = t => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

export function easedStops(from, to, count = 7) {
  const a = hexToOklab(from);
  const b = hexToOklab(to);
  return Array.from({ length: count }, (_, i) => {
    const position = i / (count - 1);
    const t = easeInOut(position);
    return `${oklabToHex(a.map((v, k) => v + (b[k] - v) * t))} ${Math.round(position * 1000) / 10}%`;
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [from, to, count] = process.argv.slice(2);
  if (!/^#[0-9a-f]{6}$/i.test(from ?? '') || !/^#[0-9a-f]{6}$/i.test(to ?? '')) {
    console.error('Usage: node scripts/design/gradient-stops.mjs "#rrggbb" "#rrggbb" [stops]');
    process.exit(1);
  }
  console.log(easedStops(from, to, Number(count) || 7).join(',\n'));
}
