import type { Cart } from "./types";

// The same variant, not the same product: ten of each size is a valid order.
export const MAX_QUANTITY_PER_VARIANT = 10;
export const QUANTITY_LIMIT_MESSAGE = `Du kan kjøpe maks ${MAX_QUANTITY_PER_VARIANT} av samme vare. Kontakt oss hvis du trenger flere.`;

export function variantQuantity(cart: Pick<Cart, "lines">, variantId: string) {
  return cart.lines.reduce(
    (sum, line) => sum + (line.variantId === variantId ? line.quantity : 0),
    0,
  );
}

export function exceedsQuantityLimit(cart: Pick<Cart, "lines">) {
  return cart.lines.some(
    (line) => variantQuantity(cart, line.variantId) > MAX_QUANTITY_PER_VARIANT,
  );
}
