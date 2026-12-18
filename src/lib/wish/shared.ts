// Shared by the wish dialog (client) and the wish link route (server).
// The sender writes the text; Utekos adds no marketing copy to it
// (Forbrukertilsynet, veileder om mfl. § 15, pkt. 2.6.6 «Tips en venn»).

export const WISH_NAME_MAX = 24;
export const WISH_MESSAGE_MAX = 140;
// Long enough for a Christmas wish to outlive the season, short enough that
// old links do not keep showing prices from another year.
export const WISH_TTL_SECONDS = 90 * 24 * 60 * 60;

// First-party campaign labels read by the existing UTM touch cookie and order
// attributes. No click IDs or personal data are ever added to a wish link.
export const WISH_UTM = {
  utm_source: 'onskelenke',
  utm_medium: 'deling',
  utm_campaign: 'jul-2026',
} as const;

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

export function wishPath(token: string) {
  const params = new URLSearchParams(WISH_UTM);
  return `/onske/${token}?${params}` as const;
}

export function wishShareTitle(name: string) {
  return name ? `Et juleønske fra ${name}` : 'Et juleønske';
}
