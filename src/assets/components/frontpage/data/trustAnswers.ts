import type { Route } from 'next'

export type TrustAnswer = {
  /** Also the file name of the icon built by scripts/build-trust-icons.mjs. */
  id: string
  label: string
  title: string
  text: string
  link: { href: Route; label: string }
}

// Every claim is taken from /frakt-og-retur, /personvern or /kontaktskjema.
// Update the answer here when the linked policy changes.
export const trustAnswers: readonly TrustAnswer[] = [
  {
    id: 'frakt',
    label: 'Frakt',
    title: 'Fri frakt fra 999 kr',
    text: 'Normalt 1–4 virkedager etter at PostNord har hentet pakken.',
    link: { href: '/frakt-og-retur#frakt-og-levering', label: 'Se frakt og levering' },
  },
  {
    id: 'bytte',
    label: 'Bytte',
    title: 'Gratis størrelsesbytte',
    text: 'Samme modell og farge, innen 14 dager. Vi betaler returfrakten.',
    link: { href: '/frakt-og-retur#storrelsesbytte', label: 'Slik bytter du' },
  },
  {
    id: 'betaling',
    label: 'Betaling',
    title: 'Vipps eller Klarna',
    text: 'Vi mottar normalt ikke fullstendige kortopplysninger.',
    link: { href: '/personvern#opplysninger', label: 'Les om betaling' },
  },
  {
    id: 'hjelp',
    label: 'Hjelp',
    title: 'Snakk med oss',
    text: 'Vi hjelper deg med å velge riktig plagg og størrelse.',
    link: { href: '/kontaktskjema', label: 'Kontakt oss' },
  },
]
