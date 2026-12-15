import RouteJsonLd from "@/components/RouteJsonLd";
import type { CollectionPage, WithContext } from "schema-dts";
import { variantHref } from "@/lib/products/variants";
import { serializeJsonLd } from "@/lib/seo/JSON-LD/serializeJsonLd";
import { getCampaignProduct } from "./campaignProduct";

export async function ChristmasCampaignJsonLd() {
  const campaign = await getCampaignProduct();
  if (!campaign) return null;
  const { product, variants } = campaign;
  const baseUrl = "https://utekos.no";
  const path = "/kampanje/julegaver";
  const jsonLd: WithContext<CollectionPage> = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Julegavetips | Utekos",
    url: baseUrl + path,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: variants.map((variant, index) => ({
        "@type": "ListItem" as const,
        position: index + 1,
        item: {
          "@type": "Product" as const,
          name: "Utekos TechDown™ – " + variant.title,
          image: (variant.image ?? product.images.nodes[0])?.url,
          url: baseUrl + variantHref(product.handle, variant, variants),
          offers: {
            "@type": "Offer" as const,
            price: variant.price.amount,
            priceCurrency: variant.price.currencyCode,
            availability: variant.availableForSale ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            url: baseUrl + variantHref(product.handle, variant, variants),
          },
        },
      })),
    },
  };
  return <RouteJsonLd path={path} json={serializeJsonLd(jsonLd)} />;
}
