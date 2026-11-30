import type { CampaignHandle } from "./offers";

/**
 * Campaign copy may only restate documented product facts.
 * Sources, checked 30 November 2026:
 * - `src/lib/products/content.ts` (product page content, in Git)
 * - Shopify Storefront product descriptions (API 2026-10)
 * - `src/app/(storefront)/frakt-og-retur/page.mdx` and
 *   `src/lib/commerce/returnPolicy.ts` (shipping and return terms)
 * Christmas delivery deadlines and gift wrapping are not documented for 2026
 * and are therefore not shown.
 */
export const GIFT_COPY: Record<
  CampaignHandle,
  { lead: string; fits: string; proof: readonly string[]; image?: { src: string; width: number; height: number; alt: string } }
> = {
  "utekos-techdown": {
    lead: "Fra parkas til full lengde.",
    fits: "Til den som vil sitte lenge ute og likevel kunne røre på seg – på hytta, på bobiltur eller hjemme på terrassen.",
    proof: [
      "Luméa™-skall og fukttolerant CloudWeave™-isolasjon",
      "YKK® Dual V-Zip™ for lengde og ventilasjon",
      "Tåler maskinvask og tørker raskt",
    ],
    image: {
      src: "/images/campaigns/julegaver/2026/techdown-havdyp-full-lengde-fritt-422x1413.webp",
      width: 422,
      height: 1413,
      alt: "Utekos TechDown™ i fargen Havdyp, i full lengde med hetten oppe.",
    },
  },
  comfyrobe: {
    lead: "Vanntett robe med sherpafôr.",
    fits: "Til den som er ute i all slags vær – i båten en kjølig kveld, på campingen eller utenpå dressen.",
    proof: [
      "HydroGuard™-skall med 8 000 mm vannsøyle",
      "Fôret med 250 GSM SherpaCore™",
      "Toveis YKK®-glidelås og romslig hette",
    ],
    image: {
      src: "/images/campaigns/julegaver/2026/comfyrobe-fjellnatt-fritt-510x933.webp",
      width: 510,
      height: 933,
      alt: "Comfyrobe™ i fargen Fjellnatt sett forfra, med sherpafôr i hetten.",
    },
  },
  "utekos-dun": {
    lead: "Andedun med justerbar passform.",
    fits: "Skapt for hytte, bobil og terrasseliv.",
    proof: ["Regulerbar ventilasjon", "Nøye utvalgt andedun"],
  },
  "utekos-mikrofiber": {
    lead: "Vår letteste modell med 3-i-1-funksjon.",
    fits: "Fiberisolasjon som tørker raskt og varmer også i fuktig klima.",
    proof: ["YKK® Dual V-Zip™", "Flammehemmende ytterstoff"],
  },
  "utekos-stapper": {
    lead: "Kompresjonsbag til Utekos.",
    fits: "En liten tilleggsgave: reduserer volumet på en Utekos med over 50 % og veier ca. 100 gram.",
    proof: ["Til bilen, teltet eller bagasjen"],
  },
};
