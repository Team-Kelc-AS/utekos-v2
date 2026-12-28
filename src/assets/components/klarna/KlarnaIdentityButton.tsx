'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { completeKlarnaIdentity } from './completeKlarnaIdentity';
import { klarnaIdentityIdToken, loadKlarnaIdentitySdk, type KlarnaIdentitySdk } from './loadKlarnaIdentitySdk';
import { refreshKlarnaPreferences } from '@/lib/klarna/preferences-client';
import { Button } from '@/components/ui/button';
import { invalidateCustomerMatching } from '@/lib/analytics/customerMatching';

type Status = 'loading' | 'ready' | 'pending' | 'connected' | 'unavailable' | 'unsupported-origin' | 'error';
type LoadingStage = 'status' | 'prepare' | 'sdk-import' | 'sdk-init' | 'mount' | 'provider';
type PrepareResponse = { clientId: string; scope: string; redirectUri: string };

export function KlarnaIdentityButton({ returnTo, showDisconnect = true, fullWidth = false, customButton, theme = 'default', shape, wrapperClassName, onConnected }: {
  returnTo?: string;
  showDisconnect?: boolean;
  fullWidth?: boolean;
  customButton?: { className: string; wrapperClassName?: string; children: ReactNode };
  theme?: 'default' | 'light' | 'outlined';
  shape?: 'default' | 'rectangle' | 'pill';
  wrapperClassName?: string;
  onConnected?: () => void;
}) {
  const id = useId().replaceAll(':', '');
  const container = useRef<HTMLDivElement>(null);
  const customButtonRef = useRef<HTMLButtonElement>(null);
  const custom = !!customButton;
  const connectedCallback = useRef(onConnected);
  useEffect(() => { connectedCallback.current = onConnected; }, [onConnected]);
  const [status, setStatus] = useState<Status>('loading');
  const [stage, setStage] = useState<LoadingStage>('status');
  const [errorMessage, setErrorMessage] = useState('Klarna-innloggingen kunne ikke fullføres. Last siden på nytt og prøv igjen.');

  useEffect(() => {
    let active = true;
    let clicked = false;
    let button: ReturnType<KlarnaIdentitySdk['Identity']['button']> | undefined;
    const onMessage = (event: MessageEvent) => {
      if (event.origin === window.location.origin && event.data === 'utekos:klarna-connected' && active) {
        invalidateCustomerMatching();
        setStatus('connected');
        connectedCallback.current?.();
        void refreshKlarnaPreferences();
      }
    };
    window.addEventListener('message', onMessage);

    async function setup() {
      const statusResponse = await fetch('/api/identity/klarna/status', {
        cache: 'no-store', signal: AbortSignal.timeout(12000),
      });
      if (!statusResponse.ok) throw new Error('Klarna status unavailable');
      const existing: { available: boolean; connected: boolean; originSupported: boolean } = await statusResponse.json();
      if (!active) return;
      if (!existing.available) { setStatus('unavailable'); return; }
      if (!existing.originSupported) { setStatus('unsupported-origin'); return; }
      if (existing.connected) { setStatus('connected'); connectedCallback.current?.();
        void refreshKlarnaPreferences(); return; }
      setStage('prepare');
      const prepareResponse = await fetch('/api/identity/klarna/prepare', {
        method: 'POST', credentials: 'same-origin', cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ returnTo: returnTo ?? window.location.pathname + window.location.search }), signal: AbortSignal.timeout(15000),
      });
      if (!prepareResponse.ok) throw new Error('Klarna preparation unavailable');
      const config: PrepareResponse = await prepareResponse.json();
      const klarna = await loadKlarnaIdentitySdk(config.clientId, nextStage => {
        if (active) setStage(nextStage);
      });
      if (!active || !(custom ? customButtonRef.current : container.current)) return;
      setStage('mount');
      klarna.Identity.on('signin', async (signinResponse) => {
        if (!active || !clicked) return;
        clicked = false;
        setStatus('pending');
        try {
          await completeKlarnaIdentity(klarnaIdentityIdToken(signinResponse));
          if (active) { setStatus('connected'); connectedCallback.current?.(); void refreshKlarnaPreferences(); }
        } catch (error) {
          const statusResponse = await fetch('/api/identity/klarna/status', { cache: 'no-store' })
            .then(response => response.ok ? response.json() as Promise<{ connected: boolean }> : null)
            .catch(() => null);
          if (active) {
            if (!statusResponse?.connected && error instanceof Error) setErrorMessage(error.message);
            setStatus(statusResponse?.connected ? 'connected' : 'error');
          }
        }
      });
      klarna.Identity.on('error', async () => {
        if (active) { setStage('provider'); setStatus('error'); }
      });
      button = klarna.Identity.button({
        clientType: 'public', id: `utekos-klarna-${id}`, locale: 'nb-NO',
        redirectUri: config.redirectUri, scope: config.scope, theme, ...(shape ? { shape } : {}),
      });
      button.on('ready', async () => { if (active) setStatus('ready'); });
      button.on('click', async () => { clicked = true; });
      if (custom) button.attach(`#utekos-klarna-target-${id}`);
      else button.mount(container.current!);
      if (active) setStatus('ready');
    }
    void setup().catch(() => { if (active) setStatus('error'); });
    return () => { active = false; window.removeEventListener('message', onMessage); button?.unmount(); };
  }, [id, returnTo, custom, theme, shape]);

  if (status === 'unavailable') return null;
  return <div className={wrapperClassName ?? customButton?.wrapperClassName ?? (fullWidth ? 'w-full' : 'w-full max-w-sm')} data-klarna-stage={stage}>
    {customButton ? <button
      ref={customButtonRef}
      id={`utekos-klarna-target-${id}`}
      type="button"
      aria-label="Fortsett med Klarna"
      className={customButton.className}
      onClickCapture={status === 'ready' ? undefined : event => {
        event.preventDefault();
        event.stopPropagation();
      }}
    >{customButton.children}</button> : <div ref={container} className={status === 'loading' || status === 'ready' ? 'min-h-11 w-full [&>*]:w-full!' : 'hidden'} />}
    {(status === 'loading' || status === 'ready') && <a className="mt-1 block text-center text-xs underline underline-offset-2" href="/personvern#klarna-lagring">Slik bruker Klarna nettleserlagring</a>}
    {status === 'loading' && <p role="status">Laster Klarna-innlogging …</p>}
    {status === 'pending' && <p role="status">Bekrefter Klarna-innlogging …</p>}
    {status === 'connected' && showDisconnect && <KlarnaDisconnectButton />}
    {status === 'unsupported-origin' && <p role="status">Denne nettadressen er ikke registrert for Klarna-innlogging. <a href="https://utekos.no/" className="underline underline-offset-4">Fortsett på utekos.no</a>.</p>}
    {status === 'error' && <p role="alert">{errorMessage}</p>}
  </div>;
}


export function KlarnaDisconnectButton() {
  const [status, setStatus] = useState<'ready' | 'pending' | 'error'>('ready');
  async function disconnect() {
    setStatus('pending');
    try {
      const response = await fetch('/api/identity/klarna/disconnect', {
        method: 'POST', credentials: 'same-origin', signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) throw new Error('Disconnect failed');
      window.location.reload();
    } catch { setStatus('error'); }
  }
  return <div>
    <Button type="button" variant="ghost" disabled={status === 'pending'} onClick={() => { void disconnect(); }} className="min-h-11 whitespace-normal underline underline-offset-4">Logg ut fra Utekos</Button>
    {status === 'error' && <p role="alert">Kunne ikke logge ut. Prøv igjen.</p>}
  </div>;
}
