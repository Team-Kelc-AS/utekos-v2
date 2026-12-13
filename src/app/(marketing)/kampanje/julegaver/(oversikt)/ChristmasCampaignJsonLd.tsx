import type { WithContext, WebPage } from 'schema-dts'

import { absoluteUrl } from '@/lib/seo/site'
import { serializeJsonLd } from '@/lib/seo/JSON-LD/serializeJsonLd'

import productImage from '@public/UtekosTechDown_1440x1800_4.webp'

import { campaign } from './_data/campaign'

const pageDescription =
  'En gave som gir glede lenge etter julaften. Oppdag Utekos TechDown™ – tre funksjoner i ett plagg.'

export function ChristmasCampaignJsonLd() {
  const pageUrl = absoluteUrl(campaign.route)
  const productUrl = absoluteUrl(campaign.techDown.path)

  const jsonLd: WithContext<WebPage> = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${pageUrl}#webpage`,
    name: 'Julegaver | Utekos',
    description: pageDescription,
    url: pageUrl,
    mainEntity: {
      '@type': 'Product',
      '@id': `${productUrl}#product`,
      name: campaign.techDown.name,
      description:
        'Et allsidig 3-i-1-komfortplagg for hytta, bobilen og terrassen.',
      image: absoluteUrl(productImage.src),
      url: productUrl,
      productID: campaign.techDown.productId.replace(
        'gid://shopify/Product/',
        '',
      ),
      brand: {
        '@type': 'Brand',
        name: 'Utekos',
      },
      color: campaign.techDown.color,
      offers: {
        '@type': 'Offer',
        url: productUrl,
        price: campaign.techDown.price.amount,
        priceCurrency: campaign.techDown.price.currencyCode,
      },
    },
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
    />
  )
}
