'use client';
import { productionTrackingEnabled, isTrackingOrigin } from './environment';
import { forgetPendingSize, pendingSizeKey, pixelConfigured, pixelGrant } from './openAiAdsGrant';
import { selectionKey } from './selection-key';
import { browserHasInternalTrafficCookie } from './internalTrafficCookie';
let intent: { destination: string; sourceVariantId: string; interactionId: string } | undefined;
const sizeIntents = new Map<string, string>();
function rememberSize(id: string, grantId: string) {
  sizeIntents.set(id, grantId);
  if (sizeIntents.size > 32) sizeIntents.delete(sizeIntents.keys().next().value!);
}
export function recordVariantIntent(destination: string, sourceVariantId: string, option?: string) {
  if (!productionTrackingEnabled() || !isTrackingOrigin(location.href)) return;
  intent = { destination: new URL(destination, location.href).href, sourceVariantId, interactionId: crypto.randomUUID() };
  if (!pixelConfigured || browserHasInternalTrafficCookie(document.cookie)) return;
  const grant = pixelGrant();
  if (!grant) return;
  forgetPendingSize();
  if (option !== 'storrelse') return;
  rememberSize(intent.interactionId, grant.leadId);
  // A full document navigation loses the in-memory intent. Keep only the
  // product path and option keys, never the attribution query string.
  const target = new URL(intent.destination);
  try {
    sessionStorage.setItem(pendingSizeKey, JSON.stringify({
      path: target.pathname, options: selectionKey(target.searchParams), sourceVariantId,
      id: intent.interactionId, grant: grant.leadId, until: Date.now() + 90000,
    }));
  } catch {
    // The normal in-document variant confirmation remains available.
  }
}
export function hasSizeIntent(interactionId: string) {
  const grant = pixelGrant();
  return !!grant && sizeIntents.get(interactionId) === grant.leadId;
}
export function recoverSizeIntent(variantId: string) {
  if (!pixelConfigured || intent || !location.pathname.startsWith('/produkter/')) return;
  const grant = pixelGrant();
  if (!grant) return;
  try {
    const raw = sessionStorage.getItem(pendingSizeKey);
    if (!raw) return;
    forgetPendingSize();
    const saved = JSON.parse(raw);
    if (saved?.grant !== grant.leadId || saved.path !== location.pathname ||
        !saved.options || saved.options !== selectionKey(new URLSearchParams(location.search)) ||
        typeof saved.sourceVariantId !== 'string' || saved.sourceVariantId === variantId ||
        !Number.isFinite(saved.until) || saved.until < Date.now() || saved.until > Date.now() + 90000 ||
        typeof saved.id !== 'string' || !/^[0-9a-f-]{36}$/.test(saved.id)) return;
    rememberSize(saved.id, grant.leadId);
    return saved.id as string;
  } catch {
    // Unavailable or invalid storage cannot establish a size selection.
    return;
  }
}
export function getVariantIntent() { return intent; }
export function clearVariantIntent() {
  if (intent && sizeIntents.has(intent.interactionId)) forgetPendingSize();
  intent = undefined;
}
