import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { CART_COOKIE, cartIdentity } from '@/lib/cart/identity';
import { buyerIp, privateHeaders, sameOrigin } from '@/lib/cart/request';
import { prepareKlarnaOrderForwarder } from '@/lib/klarna/backend';
import { readKlarnaOrderAttribution } from '@/lib/klarna/attribution';
import { cartOrderPayload, headlessOrigin } from '@/lib/klarna/server';
import { orderPayloadSchema } from '@/lib/klarna/contracts';
import { EXPRESS_HOLD_COOKIE } from '@/lib/klarna/expressHold';
import { attemptId, webStartReply, webStatusReply } from '@/lib/klarna/network';

const purchasedLines = z
  .array(
    z.object({
      reference: z.string().min(1),
      quantity: z.number().int().positive(),
      total_amount: z.number().int().nonnegative(),
    }),
  )
  .min(1)
  .max(1000);

function compareLines(lines: z.infer<typeof purchasedLines>) {
  return JSON.stringify(
    lines.map(line => JSON.stringify([line.reference, line.quantity, line.total_amount])).sort(),
  );
}

const command = z.union([
  z.strictObject({ network: z.literal('web-start'), id: attemptId, orderPayload: orderPayloadSchema }),
  z.strictObject({ network: z.enum(['status', 'cancel']), id: attemptId }),
]);

export async function POST(request: NextRequest) {
  const reply = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: privateHeaders });
  const reject = (status: number) =>
    reply({ error: 'Kontroller handlekurven.', paymentStatus: 'not_submitted' }, status);
  const cart = cartIdentity(request.cookies.get(CART_COOKIE)?.value);
  if (process.env.KLARNA_NETWORK_ENABLED !== 'true' || !cart || !sameOrigin(request)) return reject(403);
  const parsed = command.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return reject(400);
  const input = parsed.data;
  const starting = input.network === 'web-start';
  // Keep status and cancellation available for in-flight orders during rollback.
  if (starting && process.env.KLARNA_WEB_EXPRESS_V2_ENABLED !== 'true') return reject(403);
  let submitted = false;
  try {
    const send = await prepareKlarnaOrderForwarder(request, cart.fullId);
    let body: object = input;
    if (input.network === 'web-start') {
      const ip = buyerIp(request);
      const payload = await cartOrderPayload(cart.fullId, headlessOrigin(request.nextUrl.origin), ip);
      if (JSON.stringify(input.orderPayload) !== JSON.stringify(payload)) return reject(409);
      body = {
        network: 'web-start',
        id: input.id,
        orderPayload: payload,
        shopifyCartId: cart.publicId,
        ...(await readKlarnaOrderAttribution(cart.fullId, ip)),
      };
    }
    const serialized = JSON.stringify(body);
    submitted = true;
    const result = await send(serialized);
    const data = await result.json();
    if (!result.ok) {
      if (starting && data?.paymentStatus === 'not_submitted') return reject(409);
      throw new Error('Klarna bridge failed');
    }
    if (starting) {
      const created = webStartReply.parse(data);
      if (created.id !== input.id) throw new Error('Klarna request mismatch');
      return reply(created);
    }
    const status = webStatusReply.parse(data);
    if (status.state !== 'ordered') return reply(status);
    // Only forget the private cart after a fresh read still matches the purchase.
    // A failed cart read must never turn a known order into a failed payment.
    const purchased = purchasedLines.safeParse(data.purchased);
    try {
      const current = await cartOrderPayload(
        cart.fullId,
        headlessOrigin(request.nextUrl.origin),
        buyerIp(request),
      );
      if (purchased.success && compareLines(purchased.data) === compareLines(current.order_lines)) {
        const response = reply({ state: 'ordered' });
        response.cookies.delete(CART_COOKIE);
        response.cookies.delete(EXPRESS_HOLD_COOKIE);
        return response;
      }
    } catch {
      // The customer may have changed the basket or lost access to it.
    }
    return reply({ state: 'ordered', cartPreserved: true });
  } catch {
    if (starting && !submitted) return reject(409);
    return reply({ error: 'Klarna-status kunne ikke bekreftes.', paymentStatus: 'unknown' }, 502);
  }
}
