import { PRODUCT_CARD_CATALOG } from "./productCardCatalog";
import { toPublicProductCard } from "./productCardSchema";

// Only these shared facts cross the server boundary. Shopify owns live prices and stock.
export const catalogFacts = PRODUCT_CARD_CATALOG.activeProducts
  .filter(card => card.identity.catalogStatus === "active" && card.identity.storefrontVisible)
  .map(toPublicProductCard)
  .map(({ identity, variants, channelEligibility, materials, care, construction }) => {
    const insulation = materials.insulation;
    const material = [...new Set([
      materials.outer?.material,
      materials.lining?.material,
      insulation?.composition ?? insulation?.material ?? insulation?.name,
    ].filter(Boolean))].join(" / ") || null;
    return {
      handle: identity.slug,
      title: identity.name,
      productId: identity.shopifyProductId,
      subtitle: identity.subtitle,
      country: identity.countryOfOrigin,
      material,
      channels: channelEligibility,
      wash: care.washTemperatureC,
      modes: construction.modes,
      variants: variants.map(v => ({
        id: v.numericVariantId, sku: v.sku ?? `GAVEKORT-${v.numericVariantId}`,
        size: v.publicSize ?? v.denominationLabel,
        weightG: v.weightG, fillWeightG: v.fillWeightG, eligible: v.publicFeedEligible,
      })),
    };
  });

export function productFacts(handle: string) {
  return catalogFacts.find(p => p.handle === handle);
}

export function weightSummary(handle: string) {
  const sizes = productFacts(handle)?.variants.flatMap(v => v.weightG ? [
    `${v.size} ${v.weightG} g${v.fillWeightG ? ` (fyll ${v.fillWeightG} g)` : ""}`,
  ] : []) ?? [];
  return sizes.length ? `Vekt per størrelse: ${[...new Set(sizes)].join(", ")}.` : "";
}
