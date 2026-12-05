import type { CollectionPage, WithContext } from "schema-dts";
import type { Money, ProductImage } from "@/lib/shopify/product-types";
import { serializeJsonLd } from "@/lib/seo/JSON-LD/serializeJsonLd";

type CampaignVariant = {
  title: string;
  href: string;
  price: Money;
  available: boolean;
  image?: ProductImage;
};

export function ChristmasCampaignJsonLd({ variants }: { variants: CampaignVariant[] }) {
  const baseUrl = "https://utekos.no";
  const jsonLd: WithContext<CollectionPage> = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Julegavetips | Utekos",
    url: baseUrl + "/kampanje/julegaver",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: variants.map((variant, index) => ({
        "@type": "ListItem" as const,
        position: index + 1,
        item: {
          "@type": "Product" as const,
          name: "Utekos TechDown™ – " + variant.title,
          image: variant.image?.url,
          url: baseUrl + variant.href,
          offers: {
            "@type": "Offer" as const,
            price: variant.price.amount,
            priceCurrency: variant.price.currencyCode,
            availability: variant.available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            url: baseUrl + variant.href,
          },
        },
      })),
    },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />;
}
