import { finishExpressCheckout, markExpressCheckoutUncertain, UNCERTAIN_PAYMENT_MESSAGE } from '@/lib/cart/client';
import type { KlarnaExpressOrderPayload } from '@/lib/klarna/contracts';
import type { KlarnaButtonShape } from './types';

const url = 'https://js.klarna.com/web-sdk/v2/klarna.mjs';
type EventName = 'complete' | 'abort' | 'error';
type Handler = () => void;
type Payment = {
  button(config: {
    id: string; shape: KlarnaButtonShape; theme: 'light'; intent: 'PAY'; initiationMode: 'DEVICE_BEST';
    initiate: () => Promise<{paymentRequestId: string; returnUrl: string}>;
  }): { mount: (selector: string) => void; unmount?: () => void };
  on(name: EventName, handler: Handler): void;
  off(name: EventName, handler: Handler): void;
};
type Factory = (config: { clientId: string; locale: string; products: ['PAYMENT'] }) => Promise<{Payment: Payment}>;

async function send(command: object) {
  const result = await fetch('/api/klarna/network', {
    method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(command), signal: AbortSignal.timeout(35000),
  });
  if (!result.ok) throw new Error('Betalingsstatus kunne ikke bekreftes.');
  return result.json();
}

export async function mountNetworkButton(
  container: HTMLElement, clientId: string, shape: KlarnaButtonShape,
  prepare: () => Promise<KlarnaExpressOrderPayload | undefined>,
  done: (message: string | null) => void,
) {
  const { KlarnaSDK } = await import(/* webpackIgnore: true */ url) as { KlarnaSDK: Factory };
  const { Payment } = await KlarnaSDK({ clientId, locale: 'nb-NO', products: ['PAYMENT'] });
  if (!container.isConnected) return;
  let attempt: string | undefined;
  let checking = false;
  async function settle(cancel: boolean) {
    if (!attempt || checking) return;
    checking = true;
    try {
      for (let i = 0; i < 15; i++) {
        const { state } = await send({ network: cancel && !i ? 'cancel' : 'status', id: attempt });
        if (state === 'ordered') {
          // Reload after the server clears the cart cookie to reset the cart store.
          window.location.replace(new URL('/kjop/fullfort', window.location.origin));
          return;
        }
        if (state === 'declined') {
          attempt = undefined;
          finishExpressCheckout();
          done(cancel ? null : 'Klarna-betalingen ble ikke godkjent.');
          return;
        }
        await new Promise(resolve => setTimeout(resolve, 1500));
      }
      throw new Error('Klarna timeout');
    } catch {
      markExpressCheckoutUncertain();
      done(UNCERTAIN_PAYMENT_MESSAGE);
    } finally { checking = false; }
  }
  const complete = async () => {
    await settle(false);
    return false;
  };
  const abort = () => { void settle(true); };
  const button = Payment.button({
    id: container.id + '-payment', theme: 'light', shape, intent: 'PAY', initiationMode: 'DEVICE_BEST',
    initiate: async () => {
      const orderPayload = await prepare();
      if (!orderPayload) throw new Error('Klarna ble ikke startet.');
      try {
        const data = await send({ network: 'start', orderPayload });
        attempt = data.id;
        const returnUrl = new URL('/kjop/fullfort', window.location.origin);
        returnUrl.searchParams.set('attempt', data.id);
        return { paymentRequestId: data.paymentRequestId, returnUrl: returnUrl.href };
      } catch (error) {
        finishExpressCheckout();
        done('Klarna kunne ikke startes. Kontroller handlekurven.');
        throw error;
      }
    },
  });
  Payment.on('complete', complete);
  Payment.on('abort', abort);
  Payment.on('error', abort);
  button.mount('#' + container.id);
  return () => {
    if (attempt) void settle(false);
    Payment.off('complete', complete);
    Payment.off('abort', abort);
    Payment.off('error', abort);
    button.unmount?.();
  };
}
