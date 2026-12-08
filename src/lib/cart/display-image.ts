import type { ProductImage } from '@/lib/shopify/product-types';

// Cart-only product images, keyed by the Shopify variant id. Display only.
// Stapper Vargnatt: the owner's studio photo (December 2026), set on a 4:5
// champagne plate so it sits evenly beside the other cart images.
const CART_IMAGES: Record<string, ProductImage> = {
  '42903954292984': {
    url: '/images/products/utekos-stapper-cart-960x1200.webp',
    altText: 'Utekos Stapper™ i Vargnatt, sort kompresjonsbag med hvit Utekos-logo',
    width: 960,
    height: 1200,
  },
};

const numericVariantId = (variantId: string) => /(\d+)$/.exec(variantId)?.[1] ?? variantId;

export function cartDisplayImage<T extends Pick<ProductImage, 'url' | 'width' | 'height'>>(
  variantId: string,
  image: T | null,
): (T & { altText?: string | null }) | ProductImage | null {
  return CART_IMAGES[numericVariantId(variantId)] ?? image;
}
