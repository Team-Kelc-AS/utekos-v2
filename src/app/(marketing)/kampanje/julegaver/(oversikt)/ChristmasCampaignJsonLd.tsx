import type { CollectionPage, WithContext } from "schema-dts";
import { serializeJsonLd } from "@/lib/seo/JSON-LD/serializeJsonLd";
import { absoluteUrl } from "@/lib/seo/site";
import { SITE_WEBSITE_ID } from "@/lib/seo/siteIdentity";
import type { GiftOffer } from "./_components/offers";

export const CAMPAIGN_TITLE = "Julegaver fra Utekos – gaven som blir med ut";
export const CAMPAIGN_DESCRIPTION =
  "Julegaver fra Utekos: TechDown™ og Comfyrobe™ med pris og lagerstatus. Gratis frakt fra 999 kr og gratis størrelsesbytte. Finn riktig størrelse og bestill.";

/**
 * Describes the campaign as a collection page. The list points to each
 * product page, which carries its own Product, Offer and review markup, so
 * different products are never merged into one product, price or rating.
 */
export function ChristmasCampaignJsonLd({ offers }: { offers: GiftOffer[] | null }) {
  const listed = (offers ?? []).filter((offer) => offer.purchasable);
  const jsonLd: WithContext<CollectionPage> = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${absoluteUrl("/kampanje/julegaver")}#webpage`,
    name: CAMPAIGN_TITLE,
    description: CAMPAIGN_DESCRIPTION,
    url: absoluteUrl("/kampanje/julegaver"),
    inLanguage: "nb-NO",
    isPartOf: { "@id": SITE_WEBSITE_ID },
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Forsiden", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "Julegaver", item: absoluteUrl("/kampanje/julegaver") },
      ],
    },
    ...(listed.length > 0 && {
      mainEntity: {
        "@type": "ItemList",
        name: "Julegaver fra Utekos",
        numberOfItems: listed.length,
        itemListElement: listed.map((offer, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: offer.title,
          url: absoluteUrl(offer.href),
        })),
      },
    }),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
    />
  );
}
