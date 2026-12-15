import "server-only";

import { cache } from "react";
import { publicVariants } from "@/lib/products/variants";
import { getProduct } from "@/lib/shopify/getProduct";

export const CAMPAIGN_HANDLE = "utekos-techdown";

export const getCampaignProduct = cache(async () => {
  try {
    const product = await getProduct(CAMPAIGN_HANDLE);
    const variants = product ? publicVariants(product) : [];
    return product && variants.length ? { product, variants } : null;
  } catch (error) {
    // En treg eller utilgjengelig Storefront API skal ikke ta ned hele kampanjesiden.
    console.error("Kunne ikke hente TechDown til julekampanjen", error);
    return null;
  }
});
