'use client';

import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { useSearchParams } from 'next/navigation';
import { attemptId } from '@/lib/klarna/network';
import { loadKlarnaPublicConfig } from './loadKlarna';
import styles from './KlarnaExpressCheckoutButton.module.css';

type Phase = 'checking' | 'confirm' | 'declined' | 'review';

// Never use the redirect as proof of payment. The server binds the attempt
// to the private cart cookie before returning any state or step-up URL.
export function NetworkReturn({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={children}>
      <PaymentStatus>{children}</PaymentStatus>
    </Suspense>
  );
}

function PaymentStatus({ children }: { children: ReactNode }) {
  const params = useSearchParams();
  const parsed = attemptId.safeParse(params.get('attempt'));
  if (parsed.success) return <Attempt key={parsed.data} id={parsed.data} />;
  return (
    <>
      {children}
      {params.get('kontroller') === 'handlekurv' && (
        <p role="status" className="mt-4 font-medium">
          Vi lot handlekurven stå. Sjekk varene mot ordrebekreftelsen før du handler videre.
        </p>
      )}
    </>
  );
}

function Attempt({ id }: { id: string }) {
  const [phase, setPhase] = useState<Phase>('checking');
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let dispose: (() => void) | undefined;
    let checking = false;
    async function check(cancel = false, remaining = 14) {
      if (signal.aborted || checking) return;
      checking = true;
      dispose?.();
      dispose = undefined;
      setPhase('checking');
      try {
        const { checkAttempt, mountConfirmation } = await import('./networkButton');
        if (signal.aborted) return;
        const result = await checkAttempt(id, cancel, signal);
        if (signal.aborted) return;
        if (result.state === 'ordered') {
          const destination = new URL('/kjop/fullfort', window.location.origin);
          if (result.cartPreserved) destination.searchParams.set('kontroller', 'handlekurv');
          window.location.replace(destination);
        } else if (result.state === 'confirm') {
          const config = await loadKlarnaPublicConfig();
          if (signal.aborted || !host.current) return;
          setPhase('confirm');
          dispose = await mountConfirmation(
            host.current,
            config.client_id,
            id,
            canceled => {
              void check(canceled);
            },
            signal,
          );
        } else if (result.state === 'pending' && remaining > 0) {
          timer = setTimeout(() => void check(false, remaining - 1), 1500);
        } else setPhase(result.state === 'declined' ? 'declined' : 'review');
      } catch {
        if (!signal.aborted) setPhase('review');
      } finally {
        checking = false;
      }
    }
    void check();
    return () => {
      controller.abort();
      clearTimeout(timer);
      dispose?.();
    };
  }, [id]);

  return (
    <div className="mt-6 mb-6">
      <p role="status" className="mb-3 font-medium">
        {phase === 'checking' && 'Vi sjekker betalingsstatus hos Klarna …'}
        {phase === 'confirm' &&
          'Klarna trenger en ekstra bekreftelse. Trykk på knappen for å fortsette samme kjøp.'}
        {phase === 'review' && 'Vi kan ikke bekrefte kjøpet ennå. Kontakt oss før du prøver å betale igjen.'}
        {phase === 'declined' &&
          'Betalingen ble avbrutt eller avslått. Varene ligger fortsatt i handlekurven.'}
      </p>
      <div hidden={phase !== 'confirm'}>
        <div ref={host} id="klarna-confirm-payment" className={styles.network} />
        <a href="/personvern#klarna-lagring" className="text-xs underline">
          Slik bruker Klarna nettleserlagring
        </a>
      </div>
    </div>
  );
}
