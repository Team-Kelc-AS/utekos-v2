import type { Metadata } from 'next'

import { absoluteUrl } from '@/lib/seo/site'
import { buildWebsiteSocialMetadata } from '@/lib/seo/siteMetadata'

import GiftCardPresentation from './_static/GiftCardPresentation'
import Hero from './_static/components/StaticHero'
import CampaignReviews from './_static/components/CampaignReviews'
import { Comparison } from '@/app/(storefront)/produkter/utekos-techdown/3d/sammenlign/Comparison'
import { TechDownModelSection } from '@/assets/components/frontpage/TechDownModelSection'
import TechDownPresentation from './_static/TechDownPresentation'
import { campaign } from './_data/campaign'

const canonicalUrl = absoluteUrl(campaign.route)

export const metadata: Metadata = {
  title: { absolute: campaign.title },
  description: campaign.description,
  alternates: { canonical: canonicalUrl },
  // Use the route's opengraph-image and alt file for both social cards.
  ...buildWebsiteSocialMetadata(campaign.title, campaign.description, canonicalUrl, 'file'),
}

export const ensureStatic = 'navigation'

export default function ChristmasLandingPage() {
  return (
    <>
      <Hero />

      <Comparison setting="jul" framing="close" live="campaign" />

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
