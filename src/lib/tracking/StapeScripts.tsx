import 'server-only'

/* eslint-disable @next/next/no-before-interactive-script-outside-document -- Rendered only by the App Router root layout. Next's App Router supports beforeInteractive there. */

import Script from 'next/script'
import { productionTrackingEnabled, previewTrackingEnabled } from './environment'
import { GOOGLE_TAG_MANAGER_BOOTSTRAP } from './googleTagManagerBootstrap'
import { STAPE_CUSTOM_LOADER } from './stapeCustomLoader'
import { WEB_CRAWLER_PATTERN } from './webCrawler'
import { INTERNAL_TRAFFIC_COOKIE } from './internalTrafficCookie'

// A production artifact can also be opened through a preview/deployment alias.
// Guard the untouched, generated loader before it can use its absolute URLs.
// Utekos-internal browsers (utekos_internal cookie) load no GTM/Stape either,
// so no tag in the web or server container fires for them.
const PRODUCTION_ORIGIN_GUARD =
  `(window.location.origin==='https://utekos.no'||window.location.origin==='https://www.utekos.no')&&!${WEB_CRAWLER_PATTERN}.test(navigator.userAgent)&&!/(?:^|;\\s*)${INTERNAL_TRAFFIC_COOKIE}=1(?:;|$)/.test(document.cookie)`

export function StapeScripts() {
  if (!productionTrackingEnabled() || previewTrackingEnabled()) return null

  return (
    <>
      <Script
        id="_next-gtm-consent-defaults"
        strategy="beforeInteractive"
        dangerouslySetInnerHTML={{ __html: `if(${PRODUCTION_ORIGIN_GUARD}){${GOOGLE_TAG_MANAGER_BOOTSTRAP}}` }}
      />
      <Script
        id="_next-stape-custom-loader"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{ __html: `if(${PRODUCTION_ORIGIN_GUARD}){${STAPE_CUSTOM_LOADER}}` }}
      />
    </>
  )
}
