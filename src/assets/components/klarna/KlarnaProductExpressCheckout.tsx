'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { ExpressPreparationError, finishExpressCheckout, markExpressCheckoutUncertain, prepareExpressCheckout, useCartState } from '@/lib/cart/client';
import type { Cart, CartResult } from '@/lib/cart/types';
import type { KlarnaExpressOrderPayload } from '@/lib/klarna/contracts';
import { matchesAuthorization, type ExpressQuote } from '@/lib/klarna/quote';
import { completeKlarnaExpressCheckout, KlarnaCompletionError } from './completeKlarnaExpressCheckout';
import { loadKlarnaExpressCheckoutSdk, loadKlarnaPublicConfig } from './loadKlarna';
import type { KlarnaAuthorizationResult, KlarnaAuthorize, KlarnaButtonShape } from './types';
import { useProductQuantity } from '@/components/commerce/ProductQuantity';
import styles from './KlarnaExpressCheckoutButton.module.css';

type Prepared = CartResult & (
  | { checkoutMethod: 'shopify' }
  | { checkoutMethod?: 'klarna'; orderPayload: KlarnaExpressOrderPayload; shopifyCartId: string }
);
type Selection = { handle: string; variantId: string; quantity?: number; scope?: never } | { scope: 'cart'; handle?: never; variantId?: never };
type Props = ((Selection & { onSelectSize?: never }) | {
  scope: 'select-size'; handle?: never; variantId?: never; onSelectSize: () => void;
}) & {
  shape?: KlarnaButtonShape;
  disabled?: boolean;
  quote?: ExpressQuote;
  onPurchaseStart?: () => void;
  onPrepared?: (cart: Cart) => void;
};

async function prepare(selection: Selection, onPrepared?: (cart: Cart) => void): Promise<Prepared> {
  const response = await fetch('/api/klarna/prepare', {
    method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-Utekos-Checkout-Fallback': 'shopify' },
    body: JSON.stringify(selection),
  });
  const result = await response.json();
  if (!response.ok) {
    const adjusted = result.cart && Array.isArray(result.warnings)
      ? { cart: result.cart, warnings: result.warnings, mutation: result.mutation } : undefined;
    if (adjusted?.mutation) onPrepared?.(adjusted.cart);
    throw new ExpressPreparationError(result.error || 'Klarna-kassen kunne ikke forberedes.', adjusted);
  }
  onPrepared?.(result.cart);
  return result;
}

// Migrated from headless's KlarnaProductExpressCheckout and
// KlarnaExpressCheckoutButton. Product mode adds the selected variant; cart mode
// uses the existing lines. Both use the same payment lock and backend bridge.
export function KlarnaProductExpressCheckout({ handle, variantId, scope, shape = 'pill', disabled = false, quote, onPrepared, onPurchaseStart, onSelectSize }: Props) {
  const suffix = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const hostRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const generation = useRef(0);
  const { cart, pending } = useCartState();
  const { quantity } = useProductQuantity();
  const current = useRef({ handle, variantId, quantity, scope, disabled, pending, quote, onPrepared, onPurchaseStart, onSelectSize });
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    current.current = { handle, variantId, quantity, scope, disabled, pending, quote, onPrepared, onPurchaseStart, onSelectSize };
  }, [handle, variantId, quantity, scope, disabled, pending, quote, onPrepared, onPurchaseStart, onSelectSize]);
  // Freeze the displayed offer while the click itself updates the Shopify cart.
  const [network, setNetwork] = useState(false);
  const [useNetworkButton, setUseNetworkButton] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [standardOffer, setStandardOffer] = useState<string>();
  const nextKey = JSON.stringify([scope, handle, variantId, quantity, cart?.id, cart?.total?.amount,
    cart?.lines.map(line => [line.variantId, line.quantity, line.total.amount]), cart?.requiresStandardCheckout,
    quote?.checkoutMethod === 'klarna' && quote.orderPayload.order_amount]);
  const [offerKey, setOfferKey] = useState(nextKey);
  if (network && !pending && !processing && offerKey !== nextKey) {
    setOfferKey(nextKey);
    setHidden(false);
    setReady(false);
    if (loadFailed) setError(null);
    setLoadFailed(false);
    setStandardOffer(undefined);
  }
  const standardCheckout = quote?.checkoutMethod === 'shopify' || standardOffer === offerKey;
  const chooseSize = network && scope === 'select-size';
  const fallbackRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let inFlight = false;
    let dismiss: (() => void) | undefined;
    let classicOffer: ExpressQuote | undefined;

    async function authorizePurchase(authorize?: KlarnaAuthorize, networkOffer?: ExpressQuote) {
      if (disposed || inFlight || current.current.disabled || current.current.pending) return;
      if (current.current.scope === 'select-size') {
        current.current.onSelectSize?.();
        return;
      }
      inFlight = true;
      setProcessing(true);
      let ownsCartLock = false;
      setError(null);
      try {
        const selection = current.current;
        const offer = networkOffer ?? classicOffer ?? selection.quote;
        let authorization: Promise<KlarnaAuthorizationResult> | undefined;
        function openQuotedCheckout() {
          selection.onPurchaseStart?.();
          if (offer?.checkoutMethod !== 'klarna' || !authorize) return;
          // Enter the SDK in the original browser click, before Shopify or tracking I/O.
          let receive!: (result: KlarnaAuthorizationResult) => void;
          authorization = new Promise(resolve => { receive = resolve; });
          dismiss = () => receive({ approved: false });
          authorize({ auto_finalize: true, collect_shipping_address: true }, offer.orderPayload, receive);
        }
        const target: Selection = selection.scope === 'cart'
          ? { scope: 'cart' } : { handle: selection.handle!, variantId: selection.variantId!, quantity: selection.quantity };
        const prepared = await prepareExpressCheckout(
          () => prepare(target, selection.onPrepared),
          result => offer?.checkoutMethod === 'shopify' ? 'shopify' : result.checkoutMethod ?? 'klarna',
          openQuotedCheckout,
        );
        ownsCartLock = true;
        if (disposed) { finishExpressCheckout(); return; }
        if ((authorization || networkOffer) && offer?.checkoutMethod === 'klarna' &&
            (prepared.checkoutMethod === 'shopify' || !matchesAuthorization(offer.orderPayload, prepared.orderPayload))) {
          throw new Error('Handlekurven ble endret. Kontroller beløpet og start betalingen på nytt.');
        }
        if (offer?.checkoutMethod === 'shopify' || prepared.checkoutMethod === 'shopify') {
          window.location.assign(prepared.checkoutUrl);
          return;
        }
        if (networkOffer) return prepared.orderPayload;
        let handled = false;
        const handleResult = (result: KlarnaAuthorizationResult) => {
          if (handled) return;
          handled = true;
          dismiss = undefined;
          // A dismissed flow must release the shared cart lock, and only an
          // approved authorization token may reach the order backend.
          if (disposed || result.approved !== true || result.finalize_required === true ||
              typeof result.authorization_token !== 'string' || !result.authorization_token.trim()) {
            finishExpressCheckout();
            inFlight = false;
            setProcessing(false);
            if (result.show_form === false || result.finalize_required === true) setError('Klarna er ikke tilgjengelig for dette kjøpet akkurat nå.');
            return;
          }
          void completeKlarnaExpressCheckout(result, prepared).catch(error => {
            if (error instanceof KlarnaCompletionError && error.notSubmitted) {
              finishExpressCheckout();
              inFlight = false;
              setProcessing(false);
            } else {
              markExpressCheckoutUncertain();
            }
            setError(error instanceof Error ? error.message : 'Klarna-kjøpet kunne ikke fullføres.');
          });
        };
        if (authorization) handleResult(await authorization);
        else if (authorize) {
          dismiss = () => handleResult({ approved: false });
          authorize({ auto_finalize: true, collect_shipping_address: true }, prepared.orderPayload, handleResult);
        }
        else throw new Error('Handlekurven ble endret. Start betalingen på nytt.');
      } catch (error) {
        dismiss = undefined;
        if (ownsCartLock) finishExpressCheckout();
        inFlight = false;
        setProcessing(false);
        setError(error instanceof Error ? error.message : 'Klarna-kassen kunne ikke forberedes.');
      }
    }

    if (chooseSize) return;
    if (standardCheckout) {
      const fallback = fallbackRef.current;
      const proceed = () => { void authorizePurchase(); };
      fallback?.addEventListener('click', proceed);
      return () => { disposed = true; fallback?.removeEventListener('click', proceed); };
    }

    const slot = slotRef.current;
    if (!slot) return;
    // Next.js preserves the slot on back navigation. Give each SDK load its own
    // host so the previous shadow root and any late callbacks cannot be reused.
    const container = document.createElement('div');
    container.id = `klarna-express-checkout-${suffix}-${++generation.current}`;
    slot.replaceChildren(container);

    let unmount: (() => void) | undefined;
    async function initialize() {
      try {
        const config = await loadKlarnaPublicConfig();
        if (config.network) {
          if (disposed) return;
          setNetwork(true);
          setUseNetworkButton(config.networkPayments === true);
          const selection = current.current;
          if (selection.scope === 'select-size') return;
          const response = await fetch('/api/klarna/quote', {
            method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(selection.scope === 'cart' ? { scope: 'cart' }
              : { handle: selection.handle, variantId: selection.variantId, quantity: selection.quantity }),
            signal: AbortSignal.timeout(10000),
          });
          if (!response.ok) throw new Error('Prisen kunne ikke hentes.');
          const offer: ExpressQuote = await response.json();
          if (disposed) return;
          if (offer.checkoutMethod === 'shopify') { setStandardOffer(offerKey); return; }
          const amount = offer.orderPayload.order_amount;
          if (!Number.isSafeInteger(amount) || amount <= 0) throw new Error('Ugyldig beløp.');
          const { mountNetworkButton, networkPresentation, visibleOptions } = await import('./networkButton');
          if (disposed) return;
          if (config.networkPayments !== true) {
            // Start v1 in the original user gesture. Validate the prepared cart
            // against this quote again before passing the result to the server.
            classicOffer = offer;
            const { view } = await networkPresentation(config.client_id, amount);
            if (disposed) return;
            if (!view || !visibleOptions(view).length) {
              setHidden(true);
              setReady(true);
              return;
            }
          } else {
            unmount = await mountNetworkButton(container, config.client_id, shape, amount,
              () => authorizePurchase(undefined, offer), message => {
                inFlight = false;
                if (disposed) return;
                setError(message);
                setProcessing(false);
              });
            if (disposed) unmount?.();
            else {
              setHidden(!unmount);
              setReady(true);
            }
            return;
          }
        }
        await loadKlarnaExpressCheckoutSdk();
        if (disposed || !window.Klarna?.Payments.Buttons) return;
        window.Klarna.Payments.Buttons.init({ client_id: config.client_id }).load({
          container: `#${container.id}`, theme: 'default', shape, locale: 'nb-NO',
          on_click: authorize => { void authorizePurchase(authorize); },
        }, result => {
          if (disposed) return;
          if (result.show_form === false) {
            setLoadFailed(true);
            setError('Klarna er ikke tilgjengelig akkurat nå.');
          }
          else setReady(true);
        });
      } catch {
        if (!disposed) {
          setLoadFailed(true);
          setError('Klarna kunne ikke lastes.');
        }
      }
    }

    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      void initialize();
    }, { rootMargin: '240px 0px', threshold: 0 });
    observer.observe(host);
    return () => {
      disposed = true;
      unmount?.();
      dismiss?.();
      observer.disconnect();
      container.remove();
    };
  }, [suffix, standardCheckout, retry, shape, offerKey, chooseSize]);

  return (
    <div hidden={hidden} className="w-full min-w-0 font-sans">
      <div ref={hostRef} inert={disabled || pending} aria-busy={processing || (!chooseSize && !standardCheckout && !ready && !error)}>
        {chooseSize
          ? <button type="button" className={styles.standard} onClick={onSelectSize}>Velg størrelse</button>
          : standardCheckout
          ? <button type="button" ref={fallbackRef} disabled={disabled || pending} className={styles.standard}>Fortsett til kassen</button>
          : <div ref={slotRef} className={useNetworkButton ? styles.network : styles.host} />}
      </div>
      {scope !== 'select-size' && !standardCheckout && !loadFailed && (
        <p className="mt-1 text-center text-xs leading-snug font-normal">
          <a href="/personvern#klarna-lagring" className="underline underline-offset-2">Slik bruker Klarna nettleserlagring</a>
        </p>
      )}
      {processing && !error && <p role="status" className="mt-2 text-sm leading-snug">Åpner betaling …</p>}
      {error && <p role="alert" className="mt-2 text-sm leading-snug">{error}</p>}
      {loadFailed && !standardCheckout && <button type="button" onClick={() => {
        setError(null); setLoadFailed(false); setReady(false); setRetry(value => value + 1);
      }}>Prøv igjen</button>}
    </div>
  );
}

export function KlarnaCartExpressCheckout({ disabled = false }: { disabled?: boolean }) {
  return <KlarnaProductExpressCheckout scope="cart" disabled={disabled} />;
}
