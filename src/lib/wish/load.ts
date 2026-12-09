import 'server-only';
import { connection } from 'next/server';
import { getProduct } from '@/lib/shopify/getProduct';
import { publicVariants } from '@/lib/products/variants';
import { isGiftCardProduct } from '@/lib/products/giftCard';
import { productTitle } from '@/lib/catalog/productTitle';
import { openWish } from './token';

export type LoadedWish = NonNullable<Awaited<ReturnType<typeof loadWish>>>;

/**
 * The one place a wish link is validated: intact, unexpired, a public
 * physical product and a variant that still exists. Used by the gift page,
 * the share image and the PDF so they can never disagree.
 */
export async function loadWish(token: string) {
  // Expiry is checked against the request time, never a prerendered clock.
  await connection();
  const wish = openWish(token);
  if (!wish) return null;
  const product = await getProduct(wish.handle);
  if (!product || isGiftCardProduct(product)) return null;
  const variant = publicVariants(product).find((item) => item.id === wish.variantId);
  if (!variant) return null;
  const variantLabel = variant.selectedOptions
    .filter((option) => option.value !== 'Default Title')
    .map((option) => option.value)
    .join(' / ');
  return { wish, product, variant, title: productTitle(product), variantLabel };
}
