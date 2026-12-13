import type { CollectionPage, WithContext } from 'schema-dts'

import { absoluteUrl, productGroupId } from '@/lib/seo/site'
import { buildLandingPageJsonLd } from '@/lib/seo/JSON-LD/buildLandingPageJsonLd'
import { serializeJsonLd } from '@/lib/seo/JSON-LD/serializeJsonLd'

import { campaign } from './_data/campaign'

export function ChristmasCampaignJsonLd() {
  const url = absoluteUrl(campaign.route)
  // Product pages own current prices, stock and individual variant offers.
  const jsonLd: WithContext<CollectionPage> = {
    ...buildLandingPageJsonLd({ ...campaign, url }),
    '@type': 'CollectionPage',
    mainEntity: {
      '@type': 'ItemList',
      '@id': `${url}#gifts`,
      itemListElement: [campaign.techDown, campaign.giftCard].map(({ name, path }, index) => ({
        '@type': 'ListItem' as const,
        position: index + 1,
        name,
        url: absoluteUrl(path),
        item: { '@id': productGroupId(path) },
      })),
    },
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
    />
  )
}
