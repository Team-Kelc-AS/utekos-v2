'use client';
import dynamic from 'next/dynamic';
import Script from 'next/script';
import { useBrowserTrackingEnabled } from './useBrowserTrackingEnabled';
import { usePathname } from 'next/navigation';
import { previewTrackingEnabled } from './environment';
const Runtime = dynamic(() => import('./TrackingRuntime'), { ssr: false });
export function Tracking() {
  const enabled = useBrowserTrackingEnabled();
  const pathname = usePathname();
  if (!enabled || pathname.startsWith('/klarna/identity/')) return null;
  // Preview QA tracking never loads production ad pixels.
  const productionPixels = !previewTrackingEnabled();
  return <>
    {productionPixels && <Script src="/analytics/meta-pixel-canonical-v1.js" strategy="afterInteractive" />}
    {/* Pinterest Tag loads core.js only after a marketing-consented Canonical event. */}
    {productionPixels && <Script src="/analytics/pinterest-tag-canonical-v1.js" strategy="afterInteractive" />}
    {/* Snap Pixel loads scevent.min.js only after a marketing-consented Canonical event. */}
    {productionPixels && <Script src="/analytics/snapchat-pixel-canonical-v1.js" strategy="afterInteractive" />}
    <Runtime />
  </>;
}
