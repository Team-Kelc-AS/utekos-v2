import 'server-only';
import { readCatalogStock } from '@/lib/shopify/catalogStock';
import { shopifyFetch } from '@/lib/shopify/client';
import { getProduct } from '@/lib/shopify/getProduct';
import { productTitle } from '@/lib/catalog/productTitle';
import type { ProductImage } from '@/lib/shopify/product-types';
import type { CartSuggestion } from './suggestions';

const fields = `id handle title
 variants(first: 100) { nodes { id title image { url altText width height } } pageInfo { hasNextPage } }`;
export const CART_SUGGESTIONS_QUERY = `query CartSuggestions {
 accessories: products(first: 10, query: "tag:\\"tilbehør\\"") { nodes { ${fields} } }
 recommended: products(first: 10) { nodes { ${fields} } }
}`;
type Candidate = { id: string; handle: string; title: string; variants: { nodes: { id: string; title: string; image: ProductImage | null }[]; pageInfo: { hasNextPage: boolean } } };
export async function getCartSuggestionProducts(): Promise<CartSuggestion[]> {
  const data = await shopifyFetch<{ accessories: { nodes: Candidate[] }; recommended: { nodes: Candidate[] } }>({ query: CART_SUGGESTIONS_QUERY, cache: 'no-store' });
  const applyStock = await readCatalogStock();
  const accessoryIds = new Set(data.accessories.nodes.map(product => product.id));
  const unique = [...new Map([...data.accessories.nodes, ...data.recommended.nodes].map(product => [product.id, product])).values()];
  const products = await Promise.all(unique.map(async product => {
    const variants = product.variants.pageInfo.hasNextPage
      ? (await getProduct(product.handle))?.variants.nodes ?? [] : applyStock(product.id, product.variants.nodes);
    const available = variants.filter(variant => variant.availableForSale && !variant.currentlyNotInStock && variant.price.currencyCode === 'NOK');
    if (!available.length) return null;
    return { id: product.id, handle: product.handle, title: productTitle(product), accessory: accessoryIds.has(product.id), minimumPrice: available.reduce((min, item) => Number(item.price.amount) < Number(min.amount) ? item.price : min, available[0].price),
      variants: available.map(({ id, title, price, image }) => ({ id, title, price, image })) };
  }));
  return products.filter(product => product !== null);
}
