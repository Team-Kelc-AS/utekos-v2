'use client';

import { useEffect } from 'react';

// DEVICE_BEST can leave the product page. Only the server can confirm that
// this attempt belongs to the cart and clear its cookie after order creation.
export function NetworkReturn() {
  useEffect(() => {
    const id = new URL(window.location.href).searchParams.get('attempt');
    if (!id || !/^[a-f0-9-]{36}$/i.test(id)) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    async function check(remaining: number) {
      try {
        const response = await fetch('/api/klarna/network', {
          method: 'POST', credentials: 'same-origin', signal: controller.signal,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ network: 'status', id }),
        });
        if (!response.ok || controller.signal.aborted) return;
        const { state } = await response.json();
        if (controller.signal.aborted) return;
        if (state === 'ordered') {
          window.location.replace(new URL('/kjop/fullfort', window.location.origin));
        } else if (state === 'pending' && remaining > 0) {
          timer = setTimeout(() => void check(remaining - 1), 1500);
        }
      } catch {
        // Keep the neutral confirmation page and its support link on failure.
      }
    }
    void check(14);
    return () => { controller.abort(); clearTimeout(timer); };
  }, []);
  return null;
}
