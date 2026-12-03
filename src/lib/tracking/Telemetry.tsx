'use client'

import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { withoutTrackingQuery } from '@/lib/analytics/withoutTrackingQuery'
import { withUtmQueryOnly } from '@/lib/analytics/utmTouch'
import { isTrackingOrigin, productionTrackingEnabled, previewTrackingEnabled } from './environment'
import { useBrowserTrackingEnabled } from './useBrowserTrackingEnabled'

function beforeSend<T extends { url: string }>(event: T): T | null {
  if (previewTrackingEnabled() || !productionTrackingEnabled() || !isTrackingOrigin(event.url)) return null
  return { ...event, url: withoutTrackingQuery(event.url) }
}

// Web Analytics derives its UTM dimensions from the page URL. Campaign labels
// are kept; click IDs, discount codes and other parameters are still removed.
function analyticsBeforeSend<T extends { url: string }>(event: T): T | null {
  if (previewTrackingEnabled() || !productionTrackingEnabled() || !isTrackingOrigin(event.url)) return null
  return { ...event, url: withUtmQueryOnly(event.url) }
}

export function Telemetry() {
  const enabled = useBrowserTrackingEnabled()
  if (!enabled || previewTrackingEnabled()) return null

  return (
    <>
      <Analytics
        mode="production"
        beforeSend={analyticsBeforeSend}
      />
      <SpeedInsights
        beforeSend={beforeSend}
      />
    </>
  )
}
