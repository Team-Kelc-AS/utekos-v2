import type { WebPage, WithContext } from 'schema-dts'
import techDown from '@public/images/gaveguide/techdown-pa-henger.webp'
import { absoluteUrl } from '../site'
import { SITE_ORGANIZATION_ID, SITE_WEBSITE_ID, siteIdentity } from '../siteIdentity'

type LandingPage = { title: string; description: string; url: string }

/** Both landing pages display the hanging TechDown as their main image. */
export function buildLandingPageJsonLd({ title, description, url }: LandingPage): WithContext<WebPage> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: title,
    description,
    inLanguage: siteIdentity.language,
    isPartOf: { '@id': SITE_WEBSITE_ID },
    publisher: { '@id': SITE_ORGANIZATION_ID },
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: absoluteUrl(techDown.src),
      width: String(techDown.width),
      height: String(techDown.height),
    },
  }
}
