import 'server-only'

import {
  TECH_DOWN_SIZES,
  type TechDownSize,
} from '@/lib/products/techDownSizes'

const variantIds = {
  Liten: 'gid://shopify/ProductVariant/46944403849464',
  Middels: 'gid://shopify/ProductVariant/46944403882232',
  Stor: 'gid://shopify/ProductVariant/46944403915000',
  Større: 'gid://shopify/ProductVariant/48249962135800',
} as const satisfies Record<
  TechDownSize,
  `gid://shopify/ProductVariant/${string}`
>

export const campaign = {
  route: '/gaveguide/utekos-techdown',

  techDown: {
    handle: 'utekos-techdown',
    productId: 'gid://shopify/Product/9240112693496',
    name: 'Utekos TechDown™',
    path: '/produkter/utekos-techdown',
    color: 'Havdyp',

    price: {
      amount: '1990',
      currencyCode: 'NOK',
    },

    variants: TECH_DOWN_SIZES.map(definition => ({
      id: variantIds[definition.size],
      size: definition.size,
      sizeCode: definition.sizeCode,
      heightGuide: 'heightGuide' in definition
        ? definition.heightGuide
        : undefined,
    })),
  },

  // Commercial information confirmed by the merchant
  // on 2026-12-09. Historical metrics are not guarantees.
  trust: {
    stockLabel: 'På lager i Bergen',
    shippingLabel: 'Gratis ordinær frakt i Norge',
    deliveryLabel:
      'Over 90 % av bestillingene er levert innen 2 virkedager',
    returnLabel:
      'Bare 1 av 100 bestillinger har ført til retur eller refusjon',
    exchangeDeadline: '15. januar 2027',
  },

  giftCard: {
    name: 'Gavekort fra Utekos',
    path: '/kampanje/julegaver#gavekort',
  },
} as const
