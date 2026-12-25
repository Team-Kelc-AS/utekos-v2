'use client'

import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { isTrackingOrigin, productionTrackingEnabled } from './environment'
import { useBrowserTrackingEnabled } from './useBrowserTrackingEnabled'

// The address is sent as observed: UTM labels, click IDs and other parameters.
function beforeSend<T extends { url: string }>(event: T): T | null {
  if (!productionTrackingEnabled() || !isTrackingOrigin(event.url)) return null
  return event
}

export function Telemetry() {
  const enabled = useBrowserTrackingEnabled()
  if (!enabled) return null

  return (
    <>
      <Analytics
        mode="production"
        beforeSend={beforeSend}
      />
      <SpeedInsights
        beforeSend={beforeSend}
      />
    </>
  )
}
