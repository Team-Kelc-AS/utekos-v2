import 'server-only';
import type { Graph, ItemList } from 'schema-dts';
import { categories, listingPath } from '@/lib/catalog/categories';
import { productTitle } from '@/lib/catalog/productTitle';
import { variantHref } from '@/lib/products/variants';
import type { ProductVariant, ShopifyProduct } from '@/lib/shopify/product-types';
import { absoluteUrl, productPath } from '../site';
import { SITE_ORGANIZATION_ID, SITE_WEBSITE_ID, siteIdentity } from '../siteIdentity';

const key = 'camping-og-bobil';
const category = categories[key];
export const campingBreadcrumbs = [
  { label: 'Forsiden', href: '/' },
  { label: 'Produkter', href: '/produkter' },
  { label: category.label },
] as const;

type Card = { product: ShopifyProduct; variant: ProductVariant };

// The carousel is already filtered and ranked. Keep its order and exact variant links.
export function buildCampingJsonLd(cards: readonly Card[], page: number): Graph {
  const url = absoluteUrl(listingPath(key, page));
  const list: ItemList = {
    '@type': 'ItemList', '@id': `${url}#products`,
    name: 'Varmeplagg til camping og bobil',
    itemListElement: cards.map(({ product, variant }, index) => {
      const options = variant.selectedOptions.map(option => option.value).filter(value => value !== 'Default Title');
      return {
        '@type': 'ListItem' as const, position: index + 1,
        name: [productTitle(product), ...options].join(' – '),
        url: absoluteUrl(variantHref(product.handle, variant, product.variants.nodes)),
        item: { '@id': `${absoluteUrl(productPath(product.handle))}#variant-${variant.id.split('/').pop()}` },
      };
    }),
  };
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage', '@id': `${url}#webpage`, url,
        name: page > 1 ? `${category.title} – side ${page}` : category.title,
        description: category.description, inLanguage: siteIdentity.language,
        isPartOf: { '@id': SITE_WEBSITE_ID }, publisher: { '@id': SITE_ORGANIZATION_ID },
        breadcrumb: { '@id': `${url}#breadcrumb` },
        ...(cards.length > 0 && { mainEntity: { '@id': `${url}#products` } }),
      },
      ...(cards.length > 0 ? [list] : []),
      {
        '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`,
        itemListElement: campingBreadcrumbs.map((crumb, index) => ({
          '@type': 'ListItem', position: index + 1, name: crumb.label,
          item: 'href' in crumb ? absoluteUrl(crumb.href) : url,
        })),
      },
    ],
  };
}
