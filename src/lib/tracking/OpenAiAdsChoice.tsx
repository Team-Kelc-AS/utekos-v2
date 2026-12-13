'use client'

import { useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { useBrowserTrackingEnabled } from './useBrowserTrackingEnabled'
import styles from './OpenAiAdsChoice.module.css'

const changes = 'utekos:openai-choice'

function subscribe(refresh: () => void) {
  window.addEventListener(changes, refresh)
  window.addEventListener('pageshow', refresh)
  window.addEventListener('focus', refresh)
  return () => {
    window.removeEventListener(changes, refresh)
    window.removeEventListener('pageshow', refresh)
    window.removeEventListener('focus', refresh)
  }
}

function choice() {
  return document.cookie.match(/(?:^|;\s*)__Host-utekos_oa_choice=(yes|no)(?:;|$)/)?.[1] ?? ''
}

function landingReference() {
  if (!/^(?:\/$|\/(?:produkter|kampanje|uteguiden|kategori|handlekurv|handlehjelp)(?:\/|$))/.test(location.pathname) ||
      /(?:^|\/)(?:identity|account|konto|kunde|ordre|order|checkout|preferanser)(?:\/|$)/i.test(location.pathname)) return
  const parts = location.search.slice(1).split('&').filter(part => part.startsWith('oppref='))
  const value = parts.length === 1 ? parts[0]?.slice(7) : undefined
  return value && value.length <= 2048 ? value : undefined
}

export default function OpenAiAdsChoice() {
  const enabled = useBrowserTrackingEnabled()
  const stored = useSyncExternalStore(subscribe, choice, () => '')
  const reference = useSyncExternalStore(subscribe, landingReference, () => undefined)
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)
  const [review, setReview] = useState(false)
  async function save(decision: 'granted' | 'denied') {
    setPending(true)
    setFailed(false)
    try {
      const response = await fetch('/api/observability/openai-choice', {
        method: 'POST', credentials: 'same-origin', cache: 'no-store', keepalive: true,
        referrerPolicy: 'origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ version: 1, decision, ...(decision === 'granted' ? { oppref: reference } : {}) }),
        signal: AbortSignal.timeout(10000)
      })
      // WebKit can expose Set-Cookie after the fetch promise resolves.
      const expected = decision === 'granted' ? 'yes' : 'no'
      if (response.status !== 200 || (await response.json()).decision !== decision) {
        throw new Error('choice_not_saved')
      }
      for (let attempt = 0; attempt < 12 && choice() !== expected; attempt++) {
        await new Promise(resolve => setTimeout(resolve, 50))
      }
      if (choice() !== expected) {
        throw new Error('choice_not_confirmed')
      }
      setReview(false)
      window.dispatchEvent(new Event(changes))
    } catch {
      setFailed(true)
    } finally {
      setPending(false)
    }
  }

  if (stored === 'yes') return (
    <div className={styles.settings}>
      <button disabled={pending} type="button" onClick={() => save('denied')}>Trekk tilbake samtykke til OpenAI-måling</button>
      {failed && <p role="alert">Vi fikk ikke bekreftet endringen. Prøv igjen.</p>}
    </div>
  )
  if (!reference || !enabled || process.env.NEXT_PUBLIC_OPENAI_ADS_CHOICE_ENABLED !== 'true' ||
      /\b(?:OAI-SearchBot|GPTBot|ChatGPT-User)\b/i.test(navigator.userAgent)) return null
  if (stored === 'no' && !review) return (
    <div className={styles.settings}>
      <button type="button" onClick={() => setReview(true)}>Endre valg for OpenAI-måling</button>
    </div>
  )
  return createPortal(
    <aside className={styles.notice} aria-labelledby="openai-ads-title">
      <h2 id="openai-ads-title">Kan vi måle effekten av annonsen?</h2>
      <p>Med ditt samtykke lagrer Utekos klikk-ID og informasjonskapsler i opptil 30 dager. Vi måler effekten av ChatGPT-annonser hos Utekos og deler klikk-ID, sidevisninger, produktvalg, handlekurv, kassestart og kjøpsbeløp med OpenAI.</p>
      <p>Du kan trekke tilbake samtykket nederst på siden. <a href="/personvern#cookies" target="_blank" rel="noreferrer">Les om personvern</a></p>
      {failed && <p role="alert">Valget ble ikke bekreftet. Prøv igjen.</p>}
      <div className={styles.actions}>
        <button type="button" disabled={pending} onClick={() => save('denied')}>Nei takk</button>
        <button type="button" disabled={pending} onClick={() => save('granted')}>Ja, tillat</button>
      </div>
    </aside>, document.body
  )
}
