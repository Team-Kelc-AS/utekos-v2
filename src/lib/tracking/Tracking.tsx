'use client';
import dynamic from 'next/dynamic';
import Script from 'next/script';
import { useBrowserTrackingEnabled } from './useBrowserTrackingEnabled';
import { usePathname } from 'next/navigation';
const Runtime = dynamic(() => import('./TrackingRuntime'), { ssr: false });
export function Tracking() {
  const enabled = useBrowserTrackingEnabled();
  const pathname = usePathname();
  if (!enabled || pathname.startsWith('/klarna/identity/')) return null;
  return <>
    <Script src="/analytics/meta-pixel-canonical-v1.js" strategy="afterInteractive" />
    {/* Pinterest Tag loads core.js only after a marketing-consented Canonical event. */}
    <Script src="/analytics/pinterest-tag-canonical-v1.js" strategy="afterInteractive" />
    {/* Snap Pixel loads scevent.min.js only after a marketing-consented Canonical event. */}
    <Script src="/analytics/snapchat-pixel-canonical-v1.js" strategy="afterInteractive" />
    {/* TikTok Pixel stays a safe no-op until NEXT_PUBLIC_TIKTOK_PIXEL_ID is configured. */}
    <Script
      src="/analytics/tiktok-pixel-canonical-v1.js"
      data-tiktok-pixel-id={process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID}
      strategy="afterInteractive"
    />
    <Runtime />
  </>;
}
