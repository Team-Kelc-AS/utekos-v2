import { NextRequest, NextResponse } from 'next/server';
import { CART_COOKIE, cartView, readCart } from '@/lib/cart/server';
import { buyerIp, privateHeaders, sameOrigin } from '@/lib/cart/request';
import { authorizationPayloadSchema, prepareSchema } from '@/lib/klarna/contracts';
import { MAX_QUANTITY_PER_VARIANT, QUANTITY_LIMIT_MESSAGE } from '@/lib/cart/limits';
import type { ExpressQuote } from '@/lib/klarna/quote';
import { cartOrderPayload, expressMerchantUrls, headlessOrigin, KlarnaBridgeError, physicalOrderLine } from '@/lib/klarna/server';
import { planExpressSelection, readExpressHold } from '@/lib/klarna/expressHold';
import { getProduct } from '@/lib/shopify/getProduct';

// Size selection is read-only. A click commits the actual Shopify cart, whose
// confirmed price and lines must match this quote before an order is submitted.
export async function POST(request: NextRequest) {
  const json = (body: ExpressQuote | { error: string }, status = 200) =>
    NextResponse.json(body, { status, headers: privateHeaders });
  if (!sameOrigin(request)) return json({ error: 'Ugyldig forespørsel.' }, 403);
  const selection = prepareSchema.safeParse(await request.json().catch(() => null));
  if (!selection.success) return json({ error: 'Ugyldig produktvalg.' }, 400);
  try {
    const origin = headlessOrigin(request.nextUrl.origin);
    const ip = buyerIp(request);
    const id = request.cookies.get(CART_COOKIE)?.value;
    const cart = id ? await readCart(id, ip) : null;
    const view = cart ? await cartView(cart, ip) : null;
    if (view?.requiresStandardCheckout) return json({ checkoutMethod: 'shopify' });
    const current = cart?.totalQuantity ? await cartOrderPayload(cart.id, origin, ip) : null;
    if ('scope' in selection.data) {
      if (!current) return json({ error: 'Handlekurven er tom.' }, 409);
      return json({ checkoutMethod: 'klarna', orderPayload: current });
    }
    const { handle, variantId } = selection.data;
    const product = await getProduct(handle);
    const variant = product?.variants.nodes.find(item => item.id === variantId);
    if (!product || !variant) return json({ error: 'Produktvarianten finnes ikke.' }, 404);
    if (product.isGiftCard) return json({ checkoutMethod: 'shopify' });
    // Same rule as the click itself, or the quote would not match the order.
    const plan = planExpressSelection(view ?? { lines: [] }, readExpressHold(request, cart?.id), selection.data);
    const lines = (current?.order_lines ?? []).flatMap(item => {
      const quantity = item.quantity - (plan.release.get(item.reference) ?? 0);
      return quantity > 0 ? [{ ...item, quantity, total_amount: quantity * item.unit_price }] : [];
    });
    const line = lines.find(item => item.reference === variantId);
    const quantity = plan.target;
    if (quantity > MAX_QUANTITY_PER_VARIANT) return json({ error: QUANTITY_LIMIT_MESSAGE }, 422);
    if (!variant.availableForSale || variant.currentlyNotInStock ||
        (variant.quantityAvailable !== null && quantity > variant.quantityAvailable)) {
      return json({ error: 'Denne størrelsen er ikke på lager.' }, 409);
    }
    const replacement = physicalOrderLine(variant, product, quantity);
    const orderLines = line ? lines.map(item => item === line ? replacement : item) : [...lines, replacement];
    const quote = authorizationPayloadSchema.safeParse({
      purchase_country: 'NO', purchase_currency: 'NOK', locale: 'nb-NO',
      merchant_urls: expressMerchantUrls(origin),
      ...(current && { merchant_reference1: current.merchant_reference1 }),
      order_lines: orderLines, order_amount: orderLines.reduce((sum, item) => sum + item.total_amount, 0),
    });
    return quote.success ? json({ checkoutMethod: 'klarna', orderPayload: quote.data })
      : json({ error: 'Denne handlekurven må betales i vanlig kasse.' }, 422);
  } catch (error) {
    return error instanceof KlarnaBridgeError
      ? json({ error: error.message }, error.status)
      : json({ error: 'Klarna-kassen kunne ikke forberedes.' }, 502);
  }
}
