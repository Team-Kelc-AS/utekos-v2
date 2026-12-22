import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { CART_COOKIE, cartIdentity } from '@/lib/cart/identity';
import { buyerIp, privateHeaders, sameOrigin } from '@/lib/cart/request';
import { prepareKlarnaOrderForwarder } from '@/lib/klarna/backend';
import { readKlarnaOrderAttribution } from '@/lib/klarna/attribution';
import { cartOrderPayload, headlessOrigin } from '@/lib/klarna/server';
import { orderPayloadSchema } from '@/lib/klarna/contracts';

const command = z.union([
  z.strictObject({ network: z.literal('start'), orderPayload: orderPayloadSchema }),
  z.strictObject({ network: z.enum(['status', 'cancel']), id: z.uuid() }),
]);

export async function POST(request: NextRequest) {
  const reply = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: privateHeaders });
  const cart = cartIdentity(request.cookies.get(CART_COOKIE)?.value);
  if (process.env.KLARNA_NETWORK_ENABLED !== 'true' || !cart || !sameOrigin(request)) {
    return reply({ error: 'Kassen er utilgjengelig.' }, 403);
  }
  const parsed = command.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return reply({ error: 'Ugyldig forespørsel.' }, 400);
  const input = parsed.data;
  try {
    const send = await prepareKlarnaOrderForwarder(request, cart.fullId);
    let body: object = input;
    if (input.network === 'start') {
      const ip = buyerIp(request);
      const payload = await cartOrderPayload(cart.fullId, headlessOrigin(request.nextUrl.origin), ip);
      if (JSON.stringify(input.orderPayload) !== JSON.stringify(payload)) {
        return reply({ error: 'Handlekurven er endret.' }, 409);
      }
      body = { network: 'start', orderPayload: payload, shopifyCartId: cart.publicId,
        ...await readKlarnaOrderAttribution(cart.fullId, ip) };
    }
    const result = await send(JSON.stringify(body));
    if (!result.ok) throw new Error('Klarna bridge failed');
    const data = await result.json();
    if (input.network === 'start') {
      return reply(z.object({ id: z.uuid(), paymentRequestId: z.string().min(1) }).parse(data));
    }
    const { state } = z.object({ state: z.enum(['ordered', 'pending', 'declined']) }).parse(data);
    const response = reply({ state });
    if (state === 'ordered') response.cookies.delete(CART_COOKIE);
    return response;
  } catch {
    return reply({ error: 'Klarna-status kunne ikke bekreftes.' }, 502);
  }
}
