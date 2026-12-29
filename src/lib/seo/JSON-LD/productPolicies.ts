import 'server-only';
import type { Offer, OfferShippingDetails } from 'schema-dts';
import type { Money } from '@/lib/shopify/product-types';

// Shipping terms confirmed by the merchant on 2026-11-06.
// Future products require review before applying these rates.
const policyHandles = new Set([
  'utekos-techdown', 'utekos-mikrofiber',
  'utekos-dun', 'comfyrobe', 'utekos-stapper',
]);

/** Apply policies to new variants of known products without a snapshot-ID dependency. */
export function productOfferPolicies(handle: string, money: Money): Pick<Offer, 'shippingDetails'> {
  if (!policyHandles.has(handle) || money.currencyCode !== 'NOK') return {};
  const shippingDetails: OfferShippingDetails = {
    '@type': 'OfferShippingDetails',
    shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'NO' },
    shippingRate: { '@type': 'MonetaryAmount', value: Number(money.amount) >= 999 ? 0 : 99, currency: 'NOK' },
    deliveryTime: {
      '@type': 'ShippingDeliveryTime',
      businessDays: {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['https://schema.org/Monday', 'https://schema.org/Tuesday', 'https://schema.org/Wednesday', 'https://schema.org/Thursday', 'https://schema.org/Friday', 'https://schema.org/Saturday'],
      },
      // Confirmed by the merchant on 2026-12-29: orders before 14:00 on a weekday
      // ship the same day, all others on the next weekday. Google documents only
      // min/max here; the cutoff itself is stated in merchantShippingService.
      handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 1, unitCode: 'DAY' },
      // Transit after carrier collection, NOT total time from order placement.
      transitTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 4, unitCode: 'DAY' },
    },
  };
  return { shippingDetails };
}
