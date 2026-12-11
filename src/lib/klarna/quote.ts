import type { z } from 'zod';
import type { authorizationPayloadSchema, KlarnaExpressOrderPayload } from './contracts';

// A first-time shopper has no Shopify cart reference until the purchase click.
export type AuthorizationPayload = z.infer<typeof authorizationPayloadSchema>;

export type ExpressQuote =
  | { checkoutMethod: 'klarna'; orderPayload: AuthorizationPayload }
  | { checkoutMethod: 'shopify' };

export function matchesAuthorization(quote: AuthorizationPayload, order: KlarnaExpressOrderPayload) {
  const sortedLines = (payload: AuthorizationPayload) =>
    payload.order_lines.map(line => JSON.stringify([
      line.reference, line.name, line.quantity, line.unit_price, line.total_amount, line.type, line.product_url,
    ])).sort();
  return (!quote.merchant_reference1 || quote.merchant_reference1 === order.merchant_reference1)
    && quote.order_amount === order.order_amount && quote.purchase_currency === order.purchase_currency
    && quote.purchase_country === order.purchase_country && quote.locale === order.locale
    && quote.merchant_urls.confirmation === order.merchant_urls.confirmation
    && quote.merchant_urls.notification === order.merchant_urls.notification
    && JSON.stringify(sortedLines(quote)) === JSON.stringify(sortedLines(order));
}
