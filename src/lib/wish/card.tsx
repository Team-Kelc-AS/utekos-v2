import 'server-only';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import QRCode from 'qrcode';
import sharp from 'sharp';
import type { LoadedWish } from './load';
import { wishPath, type WishChannel } from './shared';
import { sealWish } from './token';

// Static Latin subsets of Google Sans Flex (OFL, see src/assets/fonts/wish/OFL.txt).
// Satori reads only ttf/otf/woff, and the site's own fonts are variable woff2.
const fonts = Promise.all([
  readFile(join(process.cwd(), 'src/assets/fonts/wish/GoogleSansFlex120pt-Regular-wish.ttf')),
  readFile(join(process.cwd(), 'src/assets/fonts/wish/GoogleSansFlex120pt-ExtraBold-wish.ttf')),
]);
// Official wordmarks, used unchanged: white on the dark share card, black on paper.
const wordmarks = Promise.all([
  readFile(join(process.cwd(), 'public/WordmarkWhite.svg')),
  readFile(join(process.cwd(), 'public/assets/logo/wordmark-black.svg')),
]);

export type CardFormat = 'share' | 'print';

const FORMATS = {
  // 4:5 is the tallest feed ratio Instagram and Messenger show uncropped.
  share: { width: 1080, height: 1350, unit: 1 },
  // A5 portrait at 300 dpi; the PDF places it on a 148 × 210 mm page.
  print: { width: 1748, height: 2480, unit: 1.6 },
} as const;

const THEMES = {
  share: {
    background: '#001a18',
    panel: '#012622',
    border: '#033b37',
    text: '#f0eee9',
    muted: '#96a5a3',
    accent: '#b94700',
    gold: '#d7a700',
  },
  // Paper: dark ink on the brand's linen, so a home printer does not flood
  // the sheet with ink. Gold is darkened to keep contrast on light paper.
  print: {
    background: '#f0eee9',
    panel: '#ffffff',
    border: '#d9d4ca',
    text: '#001a18',
    muted: '#475569',
    accent: '#b94700',
    gold: '#8a6a00',
  },
} as const;

async function productPhoto(url: string | undefined, width: number) {
  if (!url) return null;
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) return null;
    // Satori renders WebP as an empty box, so every photo becomes JPEG first.
    const jpeg = await sharp(Buffer.from(await response.arrayBuffer()))
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .jpeg({ quality: 86, mozjpeg: true })
      .toBuffer();
    return `data:image/jpeg;base64,${jpeg.toString('base64')}`;
  } catch {
    return null;
  }
}

/** QR modules drawn as one SVG path, so it stays sharp at any print size. */
function qrCode(url: string, ink: string) {
  const { modules } = QRCode.create(url, { errorCorrectionLevel: 'M' });
  const size = modules.size;
  let path = '';
  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      if (modules.get(row, col)) path += `M${col} ${row}h1v1h-1z`;
    }
  }
  const quiet = 4; // the quiet zone ISO/IEC 18004 asks for
  const box = size + quiet * 2;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-quiet} ${-quiet} ${box} ${box}" shape-rendering="crispEdges"><rect x="${-quiet}" y="${-quiet}" width="${box}" height="${box}" fill="#ffffff"/><path d="${path}" fill="${ink}"/></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

/**
 * The link behind the card's QR code. The card already shows the greeting, so
 * the scan link leaves it out: far fewer QR modules, easier to scan from paper
 * or another screen. It keeps the wish's ID and expiry, so tracking still sees
 * one wish.
 */
export function cardScanUrl(origin: string, loaded: LoadedWish, channel: WishChannel) {
  const { token } = sealWish({
    handle: loaded.product.handle,
    variantGid: loaded.variant.id,
    name: loaded.wish.name,
    derivedFrom: { id: loaded.wish.id, expiresAt: loaded.wish.expiresAt },
  });
  return `${origin}${wishPath(token, loaded.wish.id, channel)}`;
}

function photoSource(loaded: LoadedWish) {
  // Shopify CDN images are public on every environment; /public files are not
  // reachable from a function behind Vercel deployment protection.
  return loaded.variant.image?.url ?? loaded.product.images.nodes[0]?.url;
}

export async function renderWishCard(loaded: LoadedWish, format: CardFormat, giftUrl: string) {
  const { width, height, unit } = FORMATS[format];
  const theme = THEMES[format];
  const px = (value: number) => Math.round(value * unit);
  const [[regular, extraBold], [whiteMark, blackMark], photo] = await Promise.all([
    fonts,
    wordmarks,
    productPhoto(photoSource(loaded), width),
  ]);
  const mark = format === 'share' ? whiteMark : blackMark;
  const heading = loaded.wish.name ? `${loaded.wish.name} ønsker seg` : 'Et juleønske til deg';

  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          height: '100%',
          padding: px(64),
          background: theme.background,
          color: theme.text,
          fontFamily: 'Google Sans Flex',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt="Utekos"
            src={`data:image/svg+xml;base64,${mark.toString('base64')}`}
            height={px(38)}
            width={px(38 * (1280 / 311.16))}
          />
          <div
            style={{
              display: 'flex',
              padding: `${px(8)}px ${px(22)}px`,
              border: `${px(2)}px solid ${theme.gold}`,
              borderRadius: 9999,
              color: theme.gold,
              fontSize: px(24),
              fontWeight: 800,
              letterSpacing: '0.02em',
            }}
          >
            Juleønske
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexGrow: 1,
            marginTop: px(40),
            borderRadius: px(24),
            overflow: 'hidden',
            background: theme.panel,
            border: `${px(2)}px solid ${theme.border}`,
          }}
        >
          {photo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img alt="" src={photo} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 22%' }} />
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', marginTop: px(40) }}>
          <div style={{ display: 'flex', fontSize: px(34), color: theme.muted }}>{heading}</div>
          <div
            style={{
              display: 'flex',
              marginTop: px(6),
              fontSize: px(62),
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: '-0.03em',
            }}
          >
            {loaded.title}
          </div>
          {loaded.variantLabel && (
            <div style={{ display: 'flex', marginTop: px(10), fontSize: px(28), color: theme.muted }}>
              {loaded.variantLabel}
            </div>
          )}
          {loaded.wish.message && (
            <div
              style={{
                display: 'flex',
                marginTop: px(28),
                paddingLeft: px(24),
                borderLeft: `${px(5)}px solid ${theme.accent}`,
                fontSize: px(32),
                lineHeight: 1.35,
              }}
            >
              «{loaded.wish.message}»
            </div>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            marginTop: px(40),
            paddingTop: px(32),
            borderTop: `${px(2)}px solid ${theme.border}`,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="" src={qrCode(giftUrl, '#001a18')} width={px(236)} height={px(236)} style={{ borderRadius: px(12) }} />
          <div style={{ display: 'flex', flexDirection: 'column', marginLeft: px(32) }}>
            <div style={{ display: 'flex', fontSize: px(34), fontWeight: 800, letterSpacing: '-0.015em' }}>
              Skann for å se gaven
            </div>
            <div style={{ display: 'flex', marginTop: px(8), fontSize: px(26), color: theme.muted }}>
              Riktig størrelse er allerede valgt
            </div>
            <div style={{ display: 'flex', marginTop: px(8), fontSize: px(26), color: theme.muted }}>
              utekos.no
            </div>
          </div>
        </div>
      </div>
    ),
    {
      width,
      height,
      fonts: [
        { name: 'Google Sans Flex', data: regular, style: 'normal', weight: 400 },
        { name: 'Google Sans Flex', data: extraBold, style: 'normal', weight: 800 },
      ],
    },
  );
}
