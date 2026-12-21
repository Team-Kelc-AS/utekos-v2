'use client';
import { syncOpenAiAdsPixelConsent } from './openAiAdsPixel';
import { captureOpenAiAdsReference } from './openAiAdsReference';
import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { useReportWebVitals } from 'next/web-vitals';
import { stillAllowed, attachCommerceTracking, browserTrackingEnabled, createBrowserEvent, reportNavigation } from './runtime';
import { observeTrackedPage } from './dom-observers';
import { canonicalWebVitalSchema, buildWebVitalCustomData, buildWebVitalDataLayerEvent } from '@/lib/analytics/webVitalEvent';
import { webVitalMetricNameSchema } from '@/lib/analytics/webVitalMetricName';
import { sendCanonicalGTMEvent } from '@/lib/analytics/sendCanonicalGTMEvent';
import { enrichCanonicalBrowserJourneyContext } from '@/lib/analytics/internalJourneyContext';
import { collectBeforeBrowserDispatch } from './delivery';
import { reportClientCaughtError } from '@/lib/observability/client/reportClientCaughtError';
import { summarizeVitalEntries, vitalDocumentPath } from './web-vital-diagnostics';
import { primeCustomerMatching } from '@/lib/analytics/customerMatching';
import { syncShopifyTrackingConsent } from './shopifyConsentSync';
import { applyMetaClickHandoff } from './metaClickHandoff';
import { searchWithoutMetaClickHandoff } from '@/lib/analytics/metaClickHandoff';

const metricVersions = new Set<string>();
const reportVital: Parameters<typeof useReportWebVitals>[0] = metric => {
  if (!browserTrackingEnabled()) return;
  const name = webVitalMetricNameSchema.safeParse(metric.name);
  const key = `${metric.id}:${metric.value}`;
  if (!name.success || metricVersions.has(key)) return;
  metricVersions.add(key);
  try {
    const envelope = createBrowserEvent('page_view', {});
    const documentPath = vitalDocumentPath(performance.getEntriesByType('navigation')[0]?.name, location.href);
    const event = canonicalWebVitalSchema.parse({ ...envelope, event_name: 'web_vital',
      custom_data: buildWebVitalCustomData({
        name: name.data, metricId: metric.id, value: metric.value, delta: metric.delta,
        entries: summarizeVitalEntries(metric.entries), pathname: documentPath,
        attribution: { metric_scope: 'document', document_pathname: documentPath, reporting_pathname: location.pathname },
        rating: metric.rating, navigationType: metric.navigationType,
      }) });
    const enriched = canonicalWebVitalSchema.parse(enrichCanonicalBrowserJourneyContext(event));
    if (stillAllowed(enriched)) void collectBeforeBrowserDispatch(enriched).then(accepted => {
      if (accepted && stillAllowed(enriched)) return sendCanonicalGTMEvent(buildWebVitalDataLayerEvent(enriched));
    }).catch(error => reportClientCaughtError(error, 'web_vital.collector'));
  } catch (error) { reportClientCaughtError(error, 'web_vital.validation'); }
};
export default function TrackingRuntime() {
  const pathname = usePathname();
  // The in-app click handoff key is not a navigation (see metaClickHandoff).
  const search = searchWithoutMetaClickHandoff(useSearchParams().toString());
  useReportWebVitals(reportVital);
  useEffect(() => {
    if (!browserTrackingEnabled()) return;
    syncOpenAiAdsPixelConsent();
    void syncShopifyTrackingConsent();
    primeCustomerMatching();
    reportNavigation();
    const stopCommerce = attachCommerceTracking();
    return () => { stopCommerce(); };
  }, []);
  useEffect(() => {
    if (!browserTrackingEnabled()) return;
    reportNavigation();
    syncOpenAiAdsPixelConsent();
    captureOpenAiAdsReference();
    applyMetaClickHandoff();
    return observeTrackedPage();
  }, [pathname, search]);
  return null;
}
