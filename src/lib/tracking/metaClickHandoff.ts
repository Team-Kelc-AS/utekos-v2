'use client'

import { extractFbclidFromFbc } from '@/lib/analytics/extractFbclidFromFbc'
import { metaClickHandoffHref } from '@/lib/analytics/metaClickHandoff'
import { getConsentSnapshot } from '@/lib/analytics/pageViewClientContext'
import { selectMetaFbcCookie } from '@/lib/analytics/selectMetaFbcCookie'

/**
 * A visitor who switches browser does so within minutes of the ad click. Only
 * recent clicks are handed off, so the other browser's new `_fbc` timestamp
 * can never stretch an old click into a fresh attribution window.
 */
export const META_CLICK_HANDOFF_MAX_AGE_MS = 24 * 60 * 60 * 1000

function readFbcCookies(): string[] {
  const values: string[] = []
  for (const part of document.cookie.split(';')) {
    const candidate = part.trim()
    if (!candidate.startsWith('_fbc=')) continue
    try {
      const value = decodeURIComponent(candidate.slice(5))
      if (value) values.push(value)
    } catch {
      /* A malformed duplicate cannot hide another usable cookie. */
    }
  }
  return values
}

/** Keeps the current Meta click in the in-app browser URL (see metaClickHandoff). */
export function applyMetaClickHandoff(now = Date.now()) {
  try {
    if (getConsentSnapshot().marketing !== 'granted') return
    const fbc = selectMetaFbcCookie(readFbcCookies())
    const createdAt = Number(fbc?.split('.')[2])
    if (!fbc || !Number.isFinite(createdAt) ||
      now - createdAt > META_CLICK_HANDOFF_MAX_AGE_MS || createdAt > now + 60_000) {
      return
    }
    const next = metaClickHandoffHref({
      fbclid: extractFbclidFromFbc(fbc),
      fbcCreatedAtMs: createdAt,
      href: window.location.href,
      userAgent: navigator.userAgent
    })
    if (next) window.history.replaceState(window.history.state, '', next)
  } catch {
    /* The handoff is best effort and can never interrupt navigation. */
  }
}
