'use client';

import * as z from '@/lib/validation/zodMini';
import { BROWSER_EXTERNAL_ID_PATTERN, canonicalUserDataSchema, type CanonicalEventEnvelope } from './canonicalEventEnvelope';
import { browserFirstPartyExternalIdStore } from './firstPartyExternalId';
import { reportClientCaughtError } from '@/lib/observability/client/reportClientCaughtError';
import { resolveTrackingAuthorization } from '@/lib/consent/resolveTrackingAuthorization';

const matchingSchema = z.strictObject({
  matching: z.nullable(z.strictObject({
    externalId: z.string().check(z.minLength(1)),
    openAiAds: z.optional(z.strictObject({
      grantedAt: z.number().check(z.int(), z.gt(0)),
      expiresAt: z.number().check(z.int(), z.gt(0)),
      email_sha256: z.string().check(z.regex(/^[a-f0-9]{64}$/)),
      external_id_sha256: z.string().check(z.regex(/^[a-f0-9]{64}$/)),
    })),
    userData: canonicalUserDataSchema,
    location: z.optional(z.strictObject({
      source: z.literal('customer_provided'),
      country_code: z.string().check(z.regex(/^[A-Z]{2}$/)),
      city: z.optional(z.string()),
      region_code: z.optional(z.string()),
      postal_code: z.optional(z.string()),
    })),
  })),
});
type CustomerMatching = z.infer<typeof matchingSchema>['matching'];
let cachedMatching: CustomerMatching | undefined;
let matchingRevision = 0;

declare global {
  interface Window {
    // Shared with the app-owned Pixel bootstrap. No contact data is stored on disk.
    __utekosCustomerMatchingRequest?: Promise<unknown>;
    __utekosCustomerMatchingSnapshot?: CustomerMatching;
    __utekosCustomerMatchingInitialized?: string;
  }
}

const revisionKey = 'utekos:customer-matching-revision:v1';
const preferenceRevisionKey = 'utekos:matching-preferences-revision:v1';
let listening = false;
function listenForMatchingChanges() {
  if (listening) return;
  listening = true;
  // A restored or backgrounded document may outlive the login or consent on another device.
  const recheck = () => {
    if (cachedMatching?.openAiAds && document.visibilityState === 'visible') {
      invalidateCustomerMatching(false, 'preferences');
    }
  };
  window.addEventListener('visibilitychange', recheck);
  window.addEventListener('pageshow', event => { if (event.persisted) recheck(); });
  window.addEventListener('storage', event => {
    if (event.key === revisionKey) invalidateCustomerMatching(false);
    if (event.key === preferenceRevisionKey) invalidateCustomerMatching(false, 'preferences');
  });
}

export async function readCustomerMatching() {
  listenForMatchingChanges();
  window.__utekosCustomerMatchingRequest ??= fetch('/api/identity/klarna/prospect', {
    method: 'POST', credentials: 'same-origin', cache: 'no-store',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'matching' }), signal: AbortSignal.timeout(2000),
  }).then(response => {
    if (response.status === 401) return { matching: null };
    if (!response.ok) throw new Error('customer_matching_unavailable');
    return response.json();
  });
  const request = window.__utekosCustomerMatchingRequest;
  const revision = matchingRevision;
  try {
    const matching = matchingSchema.parse(await request).matching;
    // An older session lookup cannot restore identity after login/logout.
    if (revision !== matchingRevision) return null;
    cachedMatching = matching;
    window.__utekosCustomerMatchingSnapshot = cachedMatching;
    return cachedMatching;
  } catch (error) {
    if (window.__utekosCustomerMatchingRequest === request) window.__utekosCustomerMatchingRequest = undefined;
    throw error;
  }
}

export function primeCustomerMatching() {
  if (resolveTrackingAuthorization().marketing !== 'granted') return;
  void readCustomerMatching().catch(() => {
    reportClientCaughtError(new Error('customer_matching_unavailable'), 'customer_matching');
  });
}

export async function enrichCanonicalEventWithCustomerMatching<T extends CanonicalEventEnvelope>(event: T): Promise<T> {
  if (typeof window === 'undefined' || event.consent.marketing !== 'granted') return event;
  try {
    await readCustomerMatching();
    return enrichWithCachedCustomerMatching(event);
  } catch {
    reportClientCaughtError(new Error('customer_matching_unavailable'), 'customer_matching');
    return event;
  }
}

function currentBrowserExternalId(event: CanonicalEventEnvelope) {
  const fromEvent = [event.browser_external_id, event.external_id]
    .find(value => value && BROWSER_EXTERNAL_ID_PATTERN.test(value));
  if (fromEvent || typeof document === 'undefined') return fromEvent;
  try {
    return browserFirstPartyExternalIdStore.getOrCreate(event.consent);
  } catch {
    return undefined;
  }
}

// Keep Pixel dispatch synchronous after Meta's cookie/URL collection boundary.
export function enrichWithCachedCustomerMatching<T extends CanonicalEventEnvelope>(event: T): T {
  const matching = cachedMatching ?? window.__utekosCustomerMatchingSnapshot;
  if (!matching || event.consent.marketing !== 'granted') return event;
  // Keep the first-party browser cookie ID beside the matched customer ID so
  // server events can send Meta both, consistently with earlier events.
  const browserExternalId = currentBrowserExternalId(event);
  return {
    ...event, external_id: matching.externalId, user_data: matching.userData,
    ...(browserExternalId && browserExternalId !== matching.externalId
      ? { browser_external_id: browserExternalId } : {}),
    ...(matching.location ? { location: matching.location } : {}),
    meta_parameter_builder: undefined,
  };
}

export function invalidateCustomerMatching(notifyOtherTabs = true, reason: 'identity' | 'preferences' = 'identity') {
  if (typeof window === 'undefined') return;
  const matchingStarted = !!window.__utekosCustomerMatchingRequest || window.__utekosCustomerMatchingInitialized !== undefined;
  browserFirstPartyExternalIdStore.resetPage();
  matchingRevision++;
  window.__utekosCustomerMatchingRequest = undefined;
  cachedMatching = undefined;
  window.__utekosCustomerMatchingSnapshot = undefined;
  if (notifyOtherTabs) {
    try { localStorage.setItem(reason === 'identity' ? revisionKey : preferenceRevisionKey, crypto.randomUUID()); } catch { /* Matching remains private to this document. */ }
  }
  // No documented and verified Pixel identity update: stop this document's
  // Pixel on identity changes. CAPI continues; never reload or replay PageView.
  if (reason === 'preferences') {
    window.dispatchEvent(new CustomEvent('utekos:matching-preferences-changing'));
  } else if (matchingStarted) {
    window.dispatchEvent(new CustomEvent('utekos:customer-matching-changing'));
  }
  primeCustomerMatching();
}
