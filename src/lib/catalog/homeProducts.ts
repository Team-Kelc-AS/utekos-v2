import type { ProductCardData } from '@/lib/shopify/getProductCards';
import { TECH_DOWN_PUBLIC_SIZES } from '@/lib/products/techDownSizes';

const handles = ['utekos-techdown', 'utekos-mikrofiber', 'comfyrobe'];
const sizes = ['Middels', 'Stor', 'Større'];

function cardSize(card: ProductCardData) {
  return card.variant.selectedOptions.find(option => ['Størrelse', 'Size', 'Str'].includes(option.name))?.value;
}

function bySize(order: readonly string[]) {
  const rank = (card: ProductCardData) => {
    const index = order.indexOf(cardSize(card) ?? '');
    return index < 0 ? order.length : index;
  };
  return (a: ProductCardData, b: ProductCardData) => rank(a) - rank(b);
}

export function frontpageProducts(cards: ProductCardData[]): ProductCardData[] {
  const techDown = cards.filter(card => card.product.handle === 'utekos-techdown');
  const rest = homeProducts(cards, 'utekos-techdown');
  const giftIndex = rest.findIndex(card => card.product.handle === 'comfyrobe' && cardSize(card) === 'XL');
  if (giftIndex > 0) rest.unshift(...rest.splice(giftIndex, 1));
  return [...techDown.sort(bySize(TECH_DOWN_PUBLIC_SIZES)), ...rest];
}

export function homeProducts(cards: ProductCardData[], excludeProductHandle?: string, includeStapper = false): ProductCardData[] {
  const productHandles = includeStapper ? [...handles, 'utekos-stapper'] : handles;
  return productHandles.filter(handle => handle !== excludeProductHandle).flatMap(handle => {
    const products = cards.filter(card => card.product.handle === handle);
    if (handle !== 'utekos-techdown') return products;
    return products.sort(bySize(sizes));
  });
}
