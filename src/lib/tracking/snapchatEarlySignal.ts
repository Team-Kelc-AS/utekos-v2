import type { CanonicalEvent } from '@/lib/analytics/canonicalEvent'
import { browserHasInternalTrafficCookie } from './internalTrafficCookie'

type SnapchatWindow = {
  __utekosSnapchatCanonical?: {
    processCanonicalEvent: (event: unknown) => void
  }
  __utekosSnapchatPending?: unknown[]
}

const MAX_PENDING = 50

/**
 * Hands the event to the Snap Pixel bridge at once. Every other browser
 * destination waits for the collector, and a visitor who leaves within that
 * wait never reached the Pixel. The bridge remembers the event_id, so the
 * ordinary copy that follows the collector receipt is not sent twice.
 *
 * The collector drops internal browsers, so that check is repeated here. The
 * caller has already checked consent and crawlers.
 */
export function signalSnapchatEarly(event: CanonicalEvent) {
  try {
    if (
      event.consent.marketing !== 'granted' ||
      browserHasInternalTrafficCookie(document.cookie)
    )
      return
    const target = window as unknown as SnapchatWindow
    if (target.__utekosSnapchatCanonical) {
      target.__utekosSnapchatCanonical.processCanonicalEvent(event)
      return
    }
    const pending = (target.__utekosSnapchatPending ??= [])
    if (pending.length < MAX_PENDING) pending.push(event)
  } catch {
    // Tracking must never interrupt navigation or commerce.
  }
}
