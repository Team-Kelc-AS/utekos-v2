import "server-only";

import type {
  Money,
  ProductCollection,
  ProductVariant,
} from "@/lib/shopify/product-types";

import type { CommerceProduct } from "@/lib/shopify/commerce";
import type { CursorConnection } from "@/lib/catalog/paginateConnection";
import { shopifyFetch } from "@/lib/shopify/client";

export type RawDiscountAllocation = {
  __typename: string;
  discountedAmount: Money;
  title?: string | null;
  code?: string | null;
};
export type RawLine = {
  id: string;
  quantity: number;
  cost: { totalAmount: Money; subtotalAmount?: Money };
  // Display only: Shopify's own line discounts. Never used for event values.
  discountAllocations?: RawDiscountAllocation[];
  merchandise: ProductVariant & {
    __typename: string;
    product: CommerceProduct & {
      isGiftCard?: boolean;
      collections: CursorConnection<ProductCollection>;
    };
  };
};
export type RawCart = {
  discountCodes?: { code: string; applicable: boolean }[];
  id: string;
  checkoutUrl: string;
  buyerIdentity?: { email: string | null };
  totalQuantity: number;
  cost: { subtotalAmount: Money; totalAmount: Money };
  lines: CursorConnection<RawLine>;
  // Present on readCart only: lets checkout clear just the keys a cart holds.
  attributes?: { key: string; value: string }[];
};
export const LINE_FIELDS = `id quantity cost { totalAmount { amount currencyCode } subtotalAmount { amount currencyCode } } discountAllocations { __typename discountedAmount { amount currencyCode } ... on CartAutomaticDiscountAllocation { title } ... on CartCodeDiscountAllocation { code } ... on CartCustomDiscountAllocation { title } } merchandise { __typename ... on ProductVariant { id title availableForSale currentlyNotInStock quantityAvailable taxable sku barcode price { amount currencyCode } compareAtPrice { amount currencyCode } selectedOptions { name value } image { url altText width height } product { id handle title isGiftCard vendor productType collections(first: 100) { nodes { id title } pageInfo { hasNextPage endCursor } } } } }`;
export const CART_FIELDS = `id checkoutUrl buyerIdentity { email } totalQuantity discountCodes { code applicable } cost { subtotalAmount { amount currencyCode } totalAmount { amount currencyCode } } lines(first: 100) { nodes { ${LINE_FIELDS} } pageInfo { hasNextPage endCursor } }`;

export async function cartRequest<T>(
  query: string,
  variables: Record<string, unknown>,
  buyerIp?: string,
) {
  return shopifyFetch<T, Record<string, unknown>>({
    query,
    variables,
    buyerIp,
    cache: "no-store",
  });
}
