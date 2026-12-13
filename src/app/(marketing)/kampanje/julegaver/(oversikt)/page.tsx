import type { Metadata } from 'next'

import { absoluteUrl } from '@/lib/seo/site'
import { siteIdentity } from '@/lib/seo/siteIdentity'

import GiftCardPresentation from './_static/GiftCardPresentation'
import Hero from './_static/components/StaticHero'
import CampaignReviews from './_static/components/CampaignReviews'
import { TechDownModelSection } from '@/assets/components/frontpage/TechDownModelSection'
import TechDownPresentation from './_static/TechDownPresentation'
import { campaign } from './_data/campaign'

const socialTitle = 'Gi bort varme | Julegaver fra Utekos'
const pageDescription =
  'En gave som gir glede lenge etter julaften. Oppdag Utekos TechDown™ – tre funksjoner i ett plagg.'
const canonicalUrl = absoluteUrl(campaign.route)

export const metadata: Metadata = {
  title: 'Julegaver',
  description: pageDescription,
  alternates: {
    canonical: canonicalUrl,
  },
  // Next.js reads the image and alt text for both cards from opengraph-image files.
  openGraph: {
    type: 'website',
    siteName: siteIdentity.name,
    locale: 'nb_NO',
    title: socialTitle,
    description: pageDescription,
    url: canonicalUrl,
  },
  twitter: {
    card: 'summary_large_image',
    title: socialTitle,
    description: pageDescription,
  },
}

export const ensureStatic = 'navigation'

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
