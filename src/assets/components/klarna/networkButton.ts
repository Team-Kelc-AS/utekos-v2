import {
  finishExpressCheckout,
  markExpressCheckoutUncertain,
  UNCERTAIN_PAYMENT_MESSAGE,
} from '@/lib/cart/client';
import type { KlarnaExpressOrderPayload } from '@/lib/klarna/contracts';
import { webStartReply, webStatusReply } from '@/lib/klarna/network';
import type { KlarnaButtonShape } from './types';

const url = 'https://js.klarna.com/web-sdk/v2/klarna.mjs';
type EventName = 'complete' | 'abort' | 'error';
type Handler = () => void | Promise<boolean | undefined>;
type Component = { mount: (selector: string) => void; unmount?: () => void };
type Option = { paymentOptionId?: string; paymentButton?: unknown };
type Presentation = {
  instruction: string;
  paymentStatus?: string;
  preselectedPaymentOptionId?: string;
  paymentOption?: Option;
  savedPaymentOption?: Option;
  paymentOptions?: Option[];
};
type Initiate = () => Promise<{ paymentRequestUrl: string }>;
type Payment = {
  presentation(context: {
    amount: number;
    currency: 'NOK';
    locale: 'nb-NO';
    intent: 'PAY';
  }): Promise<Presentation>;
  button(options: {
    id: string;
    shape: KlarnaButtonShape;
    theme: 'default';
    intent: 'PAY';
    initiationMode: 'DEVICE_BEST';
    initiate: Initiate;
  }): Component;
  on(name: EventName, handler: Handler): void;
  off(name: EventName, handler: Handler): void;
};
type Factory = (config: {
  clientId: string;
  locale: string;
  products: ['PAYMENT'];
}) => Promise<{ Payment: Payment }>;

export function visibleOptions(view: Presentation) {
  if (
    !['SHOW_KLARNA', 'SHOW_ONLY_KLARNA', 'PRESELECT_KLARNA'].includes(view.instruction) ||
    (view.paymentStatus && view.paymentStatus !== 'REQUIRES_CUSTOMER_ACTION')
  )
    return [];
  const options =
    view.paymentOptions ??
    [view.savedPaymentOption, view.paymentOption].filter((entry): entry is Option =>
      Boolean(entry?.paymentButton),
    );
  if (view.instruction === 'SHOW_ONLY_KLARNA') {
    return view.preselectedPaymentOptionId
      ? options.filter(option => option.paymentOptionId === view.preselectedPaymentOptionId)
      : options.slice(0, 1);
  }
  return options;
}

class Rejected extends Error {}

async function send(command: object, signal?: AbortSignal) {
  const timeout = AbortSignal.timeout(35000);
  const result = await fetch('/api/klarna/network', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  const data = await result.json();
  if (!result.ok) {
    if (data?.paymentStatus === 'not_submitted') throw new Rejected();
    throw new Error('Betalingsstatus kunne ikke bekreftes.');
  }
  return data;
}

export async function checkAttempt(id: string, cancel = false, signal?: AbortSignal) {
  return webStatusReply.parse(await send({ network: cancel ? 'cancel' : 'status', id }, signal));
}

async function loadPayment(clientId: string) {
  const { KlarnaSDK } = (await import(/* webpackIgnore: true */ url)) as { KlarnaSDK: Factory };
  const { Payment } = await KlarnaSDK({ clientId, locale: 'nb-NO', products: ['PAYMENT'] });
  return Payment;
}

export async function networkPresentation(clientId: string, amount: number) {
  const Payment = await loadPayment(clientId);
  const view = await Payment.presentation({ amount, currency: 'NOK', locale: 'nb-NO', intent: 'PAY' });
  return { Payment, view };
}

function mountButton(
  Payment: Payment,
  container: HTMLElement,
  shape: KlarnaButtonShape,
  initiate: Initiate,
  complete: Handler,
  abort: Handler,
  error: Handler,
) {
  const button = Payment.button({
    id: container.id + '-button',
    shape,
    theme: 'default',
    intent: 'PAY',
    initiationMode: 'DEVICE_BEST',
    initiate,
  });
  function dispose() {
    Payment.off('complete', complete);
    Payment.off('abort', abort);
    Payment.off('error', error);
    button.unmount?.();
    container.replaceChildren();
  }
  Payment.on('complete', complete);
  Payment.on('abort', abort);
  Payment.on('error', error);
  try {
    button.mount('#' + container.id);
    return dispose;
  } catch (cause) {
    dispose();
    throw cause;
  }
}

export async function mountNetworkButton(
  container: HTMLElement,
  clientId: string,
  shape: KlarnaButtonShape,
  amount: number,
  prepare: () => Promise<KlarnaExpressOrderPayload | undefined>,
  done: (message: string | null) => void,
) {
  const { Payment, view } = await networkPresentation(clientId, amount);
  if (!container.isConnected || !view || !visibleOptions(view).length) return;
  let attempt: string | undefined;
  let checking = false;
  let starting = false;
  let dismissed = false;
  function release(message: string | null) {
    attempt = undefined;
    finishExpressCheckout();
    done(message);
  }
  function uncertain() {
    markExpressCheckoutUncertain();
    done(UNCERTAIN_PAYMENT_MESSAGE);
  }
  async function settle(cancel: boolean) {
    if (!attempt || checking) return;
    checking = true;
    try {
      for (let i = 0; i < 15; i++) {
        const result = await checkAttempt(attempt, cancel && !i);
        const { state } = result;
        if (state === 'ordered' || state === 'confirm') {
          const destination = new URL('/kjop/fullfort', window.location.origin);
          if (state === 'confirm') destination.searchParams.set('attempt', attempt);
          else if (result.cartPreserved) destination.searchParams.set('kontroller', 'handlekurv');
          window.location.replace(destination);
          return;
        }
        if (state === 'declined') {
          release(cancel ? null : 'Klarna-betalingen ble ikke godkjent.');
          return;
        }
        if (state === 'review') break;
        await new Promise(resolve => setTimeout(resolve, 1500));
      }
      uncertain();
    } catch {
      uncertain();
    } finally {
      checking = false;
    }
  }
  // The SDK owns the session and launch. The server trusts only the confirmed
  // request it reads back from Klarna, never an event or a token from the page.
  const initiate = async () => {
    if (!container.isConnected || checking || starting || attempt) throw new Error('Klarna er opptatt.');
    starting = true;
    dismissed = false;
    try {
      const orderPayload = await prepare();
      if (!orderPayload) throw new Error('Klarna ble ikke startet.');
      if (orderPayload.order_amount !== amount || !container.isConnected || dismissed) {
        release('Kontroller handlekurven og prøv igjen.');
        throw new Error('Handlekurven ble endret.');
      }
      attempt = crypto.randomUUID();
      try {
        const data = webStartReply.parse(await send({ network: 'web-start', id: attempt, orderPayload }));
        if (data.id !== attempt) throw new Error('Ukjent betalingsforsøk.');
        if (!container.isConnected || dismissed) {
          await settle(true);
          throw new Error('Betalingen ble avbrutt.');
        }
        return { paymentRequestUrl: data.paymentRequestUrl };
      } catch (cause) {
        if (cause instanceof Rejected) release('Klarna kunne ikke startes. Kontroller handlekurven.');
        else if (attempt && !dismissed) await settle(true);
        throw cause;
      }
    } finally {
      starting = false;
    }
  };
  const abort = () => {
    dismissed = true;
    if (!starting) void settle(true);
  };
  return mountButton(
    Payment,
    container,
    shape,
    initiate,
    async () => {
      if (!attempt) return;
      await settle(false);
      return false;
    },
    abort,
    () => {
      if (!starting) void settle(false);
    },
  );
}

export async function mountConfirmation(
  container: HTMLElement,
  clientId: string,
  id: string,
  onResult: (cancel: boolean) => void,
  signal: AbortSignal,
) {
  const payment = await loadPayment(clientId);
  if (signal.aborted || !container.isConnected) return;
  return mountButton(
    payment,
    container,
    'pill',
    async () => {
      const next = await checkAttempt(id, false, signal);
      if (next.state !== 'confirm') throw new Error('Bekreftelsen er ikke tilgjengelig.');
      return { paymentRequestUrl: next.paymentRequestUrl };
    },
    async () => {
      onResult(false);
      return false;
    },
    () => onResult(true),
    () => onResult(false),
  );
}
