import type { ProductVariant } from '@/lib/shopify/product-types';
import { formatMoney } from './money';

/**
 * Shopify gift cards are digital: Shopify Checkout issues them, so they skip
 * physical delivery copy, Klarna Express and portrait-only gallery rules.
 */
export function isGiftCardProduct(product: { isGiftCard?: boolean | null }): boolean {
  return product.isGiftCard === true;
}

/** Shopify stores denominations as option values such as "1790"; show them as prices. */
export function giftCardValueLabel(variant: Pick<ProductVariant, 'title' | 'price'>): string {
  const price = formatMoney(variant.price);
  const value = variant.title.trim();
  return /^\d+(?:[.,]\d+)?$/.test(value) && Number(value.replace(',', '.')) === Number(variant.price.amount)
    ? price
    : `${value} · ${price}`;
}
