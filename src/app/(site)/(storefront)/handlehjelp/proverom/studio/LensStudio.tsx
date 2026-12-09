'use client'

import { useEffect, useRef, useState } from 'react'
import { SnapCameraTryOn } from '@/components/snap-camera/SnapCameraTryOn'

async function receiveSession(): Promise<string> {
  const response = await fetch('/api/snap-studio/session', { method: 'POST', cache: 'no-store' })
  if (!response.ok) throw new Error('Innloggingen er utløpt. Koble til Snapchat igjen.')
  const data = await response.json()
  if (!data.token || typeof data.token !== 'string') throw new Error('Mangler tilgang til Lens Studio.')
  return data.token
}

export function LensStudio({ configured }: { configured: boolean }) {
  const [token, setToken] = useState('')
  const [message, setMessage] = useState('')
  const pending = useRef<Promise<string> | null>(null)

  useEffect(() => {
    const result = new URLSearchParams(location.search).get('login')
    if (!result) return
    let current = true
    async function finish() {
      try {
        if (result !== 'ok') throw new Error('Snap avviste innloggingen. Sjekk at kontoen er lagt til under Demo Users.')
        pending.current ??= receiveSession()
        const received = await pending.current
        if (current) {
          setToken(received)
          setMessage('Innlogget. Start kameraet for å koble til Lens Studio.')
        }
      } catch (error) {
        if (current) setMessage(error instanceof Error ? error.message : 'Kunne ikke koble til Snapchat.')
      } finally {
        if (current) history.replaceState(null, '', location.pathname)
      }
    }
    void finish()
    return () => { current = false }
  }, [])

  return <article className="mx-auto w-full max-w-6xl px-5 py-16">
    <h1 className="text-4xl font-bold">Test fra Lens Studio</h1>
    <p className="my-4">Bruk samme Snapchat-konto her og i Lens Studio.</p>
    {configured ? !token && <form action="/api/snap-studio/login" method="get">
      <button type="submit" className="rounded-full border px-5 py-3">Koble til Snapchat</button>
    </form>
      : <p>Staging-klient-ID for Login Kit mangler i preview.</p>}
    <p className="my-4" role="status">{message}</p>
    {token && <SnapCameraTryOn studio={{ token, onStatus: setMessage }} />}
  </article>
}
