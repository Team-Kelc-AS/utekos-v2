'use client';
import { productionTrackingEnabled, isTrackingOrigin } from './environment';
let intent: { destination: string; sourceVariantId: string; interactionId: string } | undefined;
const sizeIntents = new Set<string>();
export function recordVariantIntent(destination: string, sourceVariantId: string, option?: string) {
  if (!productionTrackingEnabled() || !isTrackingOrigin(location.href)) return;
  intent = { destination: new URL(destination, location.href).href, sourceVariantId, interactionId: crypto.randomUUID() };
  if (option === 'storrelse') {
    sizeIntents.add(intent.interactionId);
    if (sizeIntents.size > 32) sizeIntents.delete(sizeIntents.values().next().value!);
  }
}
export function hasSizeIntent(interactionId: string) { return sizeIntents.has(interactionId); }
export function getVariantIntent() { return intent; }
export function clearVariantIntent() { intent = undefined; }
