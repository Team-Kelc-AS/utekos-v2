import "server-only";

import { cache } from "react";
import { unstable_rethrow } from "next/dist/client/components/unstable-rethrow";
import type { CanonicalCommerceValue } from "@/lib/analytics/canonicalCommerceItem";
import { productTitle } from "@/lib/catalog/productTitle";
import { productAvailability } from "@/lib/products/availability";
import { getProductSizeGuideDialogContent, type ProductSizeGuideContent } from "@/lib/products/getProductSizeGuideContent";
import { formatMoney } from "@/lib/products/money";
import { TECH_DOWN_SIZES } from "@/lib/products/techDownSizes";
import { optionParam, publicVariants, resolveVariant } from "@/lib/products/variants";
import { productCommerce } from "@/lib/shopify/commerce";
import { getProduct } from "@/lib/shopify/getProduct";
import type { ShopifyProduct } from "@/lib/shopify/product-types";

/**
 * Campaign offers are read from the same cached Storefront product records as
 * the product pages (`getProduct`: cache tags `shopify:product:<handle>`).
 * Prices, variants and availability are never copied into campaign files.
 */
export const CAMPAIGN_HANDLES = [
  "utekos-techdown",
  "comfyrobe",
  "utekos-dun",
  "utekos-mikrofiber",
  "utekos-stapper",
] as const;

export type CampaignHandle = (typeof CAMPAIGN_HANDLES)[number];

export type OfferAvailability = "in_stock" | "backorder" | "sold_out";

export type GiftVariant = {
  id: string;
  size: string | null;
  color: string | null;
  price: string;
  amount: number;
  compareAt: string | null;
  availability: OfferAvailability;
  availabilityLabel: string;
  /** Documented height guidance; only TechDown has it. */
  sizeHint: string | null;
};

export type GiftOffer = {
  productId: string;
  handle: CampaignHandle;
  title: string;
  href: `/produkter/${string}`;
  price: string;
  /** True when all public variants share one price. */
  singlePrice: boolean;
  variants: GiftVariant[];
  sizes: string[];
  colors: string[];
  purchasable: boolean;
  inStockSizes: string[];
  soldOutSizes: string[];
  commerce: CanonicalCommerceValue;
  sizeGuide: ProductSizeGuideContent | null;
  /** Storefront image of the representative variant. */
  image: { url: string; width: number; height: number; alt: string } | null;
};

const techDownHeights: Record<string, string> = Object.fromEntries(
  TECH_DOWN_SIZES.map((size) => [size.size, size.heightGuide]),
);

function option(variant: ShopifyProduct["variants"]["nodes"][number], key: "storrelse" | "farge") {
  const value = variant.selectedOptions.find((o) => optionParam(o.name) === key)?.value;
  return value && value !== "Default Title" ? value : null;
}

function availabilityOf(variant: { availableForSale: boolean; currentlyNotInStock: boolean }): OfferAvailability {
  const { schema } = productAvailability(variant);
  return schema.endsWith("InStock") ? "in_stock" : schema.endsWith("BackOrder") ? "backorder" : "sold_out";
}

function toOffer(product: ShopifyProduct): GiftOffer | null {
  const variants = publicVariants(product);
  const representative = resolveVariant(product);
  if (!variants.length || !representative) return null;
  const sizeOrder = product.options.find((o) => optionParam(o.name) === "storrelse")?.values ?? [];
  const giftVariants: GiftVariant[] = variants
    .map((variant) => {
      const size = option(variant, "storrelse");
      const compare =
        variant.compareAtPrice &&
        variant.compareAtPrice.currencyCode === variant.price.currencyCode &&
        Number(variant.compareAtPrice.amount) > Number(variant.price.amount)
          ? formatMoney(variant.compareAtPrice)
          : null;
      return {
        id: variant.id,
        size,
        color: option(variant, "farge"),
        price: formatMoney(variant.price),
        amount: Number(variant.price.amount),
        compareAt: compare,
        availability: availabilityOf(variant),
        availabilityLabel: productAvailability(variant).label,
        sizeHint: product.handle === "utekos-techdown" && size ? (techDownHeights[size] ?? null) : null,
      };
    })
    .sort((a, b) => sizeOrder.indexOf(a.size ?? "") - sizeOrder.indexOf(b.size ?? ""));
  const sizes = [...new Set(giftVariants.map((v) => v.size).filter((v): v is string => !!v))];
  const amounts = new Set(giftVariants.map((v) => v.amount));
  const cheapest = [...giftVariants].sort((a, b) => a.amount - b.amount)[0];
  const sizeState = (wanted: OfferAvailability[]) =>
    sizes.filter((size) => giftVariants.some((v) => v.size === size && wanted.includes(v.availability)));
  return {
    productId: product.id,
    handle: product.handle as CampaignHandle,
    title: productTitle(product),
    href: `/produkter/${product.handle}`,
    price: cheapest.price,
    singlePrice: amounts.size === 1,
    variants: giftVariants,
    sizes,
    colors: [...new Set(giftVariants.map((v) => v.color).filter((v): v is string => !!v))],
    purchasable: giftVariants.some((v) => v.availability !== "sold_out"),
    inStockSizes: sizeState(["in_stock", "backorder"]),
    soldOutSizes: sizes.filter((size) => !giftVariants.some((v) => v.size === size && v.availability !== "sold_out")),
    commerce: productCommerce(product, representative),
    sizeGuide: sizes.length > 1 ? getProductSizeGuideDialogContent(product) : null,
    image: representative.image
      ? {
          url: representative.image.url,
          width: representative.image.width,
          height: representative.image.height,
          alt: representative.image.altText ?? productTitle(product),
        }
      : null,
  };
}

/**
 * Returns null when Shopify cannot be reached; callers render a fallback.
 * React `cache` shares one result between the chapters of a render.
 */
export const getCampaignOffers = cache(async function getCampaignOffers(): Promise<GiftOffer[] | null> {
  try {
    const products = await Promise.all(CAMPAIGN_HANDLES.map((handle) => getProduct(handle)));
    const offers = products.flatMap((product) => {
      const offer = product ? toOffer(product) : null;
      return offer ? [offer] : [];
    });
    return offers.length ? offers : null;
  } catch (error) {
    unstable_rethrow(error);
    console.error("Campaign offers unavailable", error);
    return null;
  }
});

export function offerByHandle(offers: GiftOffer[], handle: CampaignHandle) {
  return offers.find((offer) => offer.handle === handle);
}
