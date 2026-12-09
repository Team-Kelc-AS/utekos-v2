// Shared by the wish dialog (client), the wish routes and the card renderer.
// The sender writes the text; Utekos adds no marketing copy to it
// (Forbrukertilsynet, veileder om mfl. § 15, pkt. 2.6.6 «Tips en venn»).

export const WISH_NAME_MAX = 24;
export const WISH_MESSAGE_MAX = 140;
// Long enough for a Christmas wish to outlive the season, short enough that
// old links do not keep showing prices from another year.
export const WISH_TTL_SECONDS = 90 * 24 * 60 * 60;

/**
 * How a wish link left the sender. It becomes utm_medium, so GA4 traffic
 * sources and the existing first/last UTM order attributes show which way of
 * sharing leads to gift purchases, without a new event contract.
 */
export const WISH_CHANNELS = {
  share: 'deling',
  copy: 'kopi',
  email: 'epost',
  image: 'kort-bilde',
  pdf: 'kort-pdf',
} as const;
export type WishChannel = keyof typeof WISH_CHANNELS;

export const WISH_SOURCE = 'onskelenke';
export const WISH_CAMPAIGN = 'jul-2026';

export type WishTone = { id: string; label: string; text: string };

// Suggestions in the sender's own voice, editable before sending. No product
// claims: the gift page shows the facts.
export const WISH_TONES: readonly WishTone[] = [
  { id: 'varm', label: 'Varm', text: 'Denne ønsker jeg meg til jul. Riktig størrelse er valgt, så du trenger ikke lure.' },
  { id: 'kort', label: 'Kort', text: 'Juleønsket mitt. Størrelsen er valgt.' },
  { id: 'leken', label: 'Leken', text: 'Et lite hint til julenissen: denne, i akkurat denne størrelsen.' },
];

/** Trims, removes control characters and collapses runs of whitespace. */
export function cleanWishText(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\p{Cc}/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
    .trim();
}

/** Identifies one wish across its share, its gift page visits and the order. */
export function wishContent(wishId: string) {
  return `wish_${wishId}`;
}

/**
 * First-party campaign labels only: never click IDs or personal data. They
 * follow the visitor through the existing UTM touch cookie into Shopify and
 * Klarna order attributes.
 */
export function wishPath(token: string, wishId: string, channel: WishChannel) {
  const params = new URLSearchParams({
    utm_source: WISH_SOURCE,
    utm_medium: WISH_CHANNELS[channel],
    utm_campaign: WISH_CAMPAIGN,
    utm_content: wishContent(wishId),
  });
  return `/onske/${token}?${params}` as const;
}

export function wishShareTitle(name: string) {
  return name ? `Et juleønske fra ${name}` : 'Et juleønske';
}

export function wishCardFileName(productTitle: string) {
  const slug = productTitle
    .replace(/[™®©]/g, '')
    .replace(/[æÆ]/g, 'ae').replace(/[øØ]/g, 'o').replace(/[åÅ]/g, 'a')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
  return `juleonske-${slug || 'utekos'}`;
}
