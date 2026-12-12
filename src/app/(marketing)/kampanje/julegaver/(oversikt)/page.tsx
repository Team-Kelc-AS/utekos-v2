import type { Metadata } from 'next'

import { absoluteUrl } from '@/lib/seo/site'
import { buildWebsiteSocialMetadata } from '@/lib/seo/siteMetadata'

import GiftCardPresentation from './_static/GiftCardPresentation'
import Hero from './_static/components/StaticHero'
import CampaignReviews from './_static/components/CampaignReviews'
import { TechDownModelSection } from '@/assets/components/frontpage/TechDownModelSection'
import TechDownPresentation from './_static/TechDownPresentation'
import { campaign } from './_data/campaign'

const pageDescription =
  'En gave som gir glede lenge etter julaften. Oppdag Utekos TechDown™ – tre funksjoner i ett plagg.'
const canonicalUrl = absoluteUrl(campaign.route)

export const metadata: Metadata = {
  title: 'Julegaver',
  description: pageDescription,
  alternates: {
    canonical: canonicalUrl,
  },
  ...buildWebsiteSocialMetadata(
    'Gi bort varme | Julegaver fra Utekos',
    pageDescription,
    canonicalUrl,
  ),
}

export const ensureStatic = 'shell'

export default function ChristmasLandingPage() {
  return (
    <>
      <Hero />

      <TechDownPresentation />

      <CampaignReviews />

      <TechDownModelSection
        showRating={false}
        showTerms={false}
        reviewsHref={null}
      />

      <GiftCardPresentation />
    </>
  )
}
