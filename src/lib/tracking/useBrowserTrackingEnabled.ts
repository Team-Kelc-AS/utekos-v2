'use client'

import { useSyncExternalStore } from 'react'
import { isTrackingOrigin, productionTrackingEnabled } from './environment'
import { browserHasInternalTrafficCookie } from './internalTrafficCookie'

const subscribe = () => () => {}
const serverSnapshot = () => false
// Utekos-internal browsers load no ad pixels and no tracking runtime.
const browserSnapshot = () => productionTrackingEnabled() && isTrackingOrigin(window.location.href) &&
  !browserHasInternalTrafficCookie(document.cookie)

// The UA is browser-only. Keep SSR and the first hydration render identical;
// mount tracking after hydration only for eligible visitors.
export function useBrowserTrackingEnabled(): boolean {
  return useSyncExternalStore(subscribe, browserSnapshot, serverSnapshot)
}
