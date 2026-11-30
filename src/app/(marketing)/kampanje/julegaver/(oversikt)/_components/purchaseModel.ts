import { changeCart } from "@/lib/cart/client";
import type { ProductSizeGuideContent } from "@/lib/products/getProductSizeGuideContent";
import { setPurchaseState, type GiftSelection, type PurchaseState } from "./selection";

/* Shared purchase model for the module and the mobile bar. */

export type PurchaseVariant = {
  id: string;
  size: string | null;
  color: string | null;
  price: string;
  compareAt: string | null;
  availability: "in_stock" | "backorder" | "sold_out";
  availabilityLabel: string;
  sizeHint: string | null;
};

export type PurchaseOffer = {
  handle: string;
  title: string;
  href: `/produkter/${string}`;
  price: string;
  singlePrice: boolean;
  variants: PurchaseVariant[];
  colors: string[];
  sizeGuide: ProductSizeGuideContent | null;
  image: { src: string; width: number; height: number; alt: string } | null;
};


export function resolvePurchase(offers: PurchaseOffer[], selection: GiftSelection) {
  const offer = offers.find((item) => item.handle === selection.handle) ?? offers[0];
  const sizeless = offer.variants.every((variant) => !variant.size);
  const stored = offer.variants.find((variant) => variant.id === selection.variants[offer.handle]);
  const variant = stored ?? (sizeless || offer.variants.length === 1 ? offer.variants[0] : null);
  return { offer, variant, sizeless };
}

/** Adds one unit through the shared cart client; success only after Shopify confirms. */
export async function addGift(handle: string, variantId: string) {
  setPurchaseState(variantId, "adding");
  const ok = await changeCart({ action: "add", handle, variantId, quantity: 1 });
  setPurchaseState(variantId, ok ? "added" : "failed");
  return ok;
}

export function primaryLabel(variant: PurchaseVariant | null, state: PurchaseState) {
  if (!variant) return "Velg størrelse";
  if (variant.availability === "sold_out") return "Utsolgt – velg en annen størrelse";
  if (state === "adding") return "Legger i handlekurven …";
  if (state === "failed") return "Prøv igjen";
  if (state === "added") return "Legg til én til";
  return variant.availability === "backorder" ? "Bestill – ikke på lager" : "Legg i handlekurven";
}
