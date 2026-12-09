'use client'

import { useState } from 'react'
import { SnapCameraTryOn } from '@/components/snap-camera/SnapCameraTryOn'

export function LensStudio({ configured }: { configured: boolean }) {
  const [token, setToken] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  async function connect() {
    setLoading(true)
    try {
      const response = await fetch('/api/snap-studio/session', { method: 'POST', cache: 'no-store' })
      if (response.status === 401) {
        if (new URLSearchParams(location.search).get('login') === 'failed') {
          history.replaceState(null, '', location.pathname)
          setMessage('Snap avviste innloggingen. Kontroller Demo Users og redirect-adressen, og prøv igjen.')
          return
        }
        // Start a full document OAuth redirect through the route handler.
        window.location.href = '/api/snap-studio/login'
        return
      }
      if (!response.ok) throw new Error()
      const data = await response.json()
      setToken(data.token)
      setMessage('Innlogget. Start kameraet for å koble til Lens Studio.')
      history.replaceState(null, '', location.pathname)
    } catch {
      setMessage('Kunne ikke koble til Snap. Prøv igjen.')
    } finally {
      setLoading(false)
    }
  }
  return <article className="mx-auto w-full max-w-6xl px-5 py-16">
    <h1 className="text-4xl font-bold">Test fra Lens Studio</h1>
    <p className="my-4">Bruk samme Snapchat-konto her og i Lens Studio.</p>
    {configured ? !token && <button type="button" disabled={loading} className="rounded-full border px-5 py-3" onClick={connect}>
      {loading ? 'Kobler til …' : 'Koble til Snapchat'}
    </button> : <p>Staging-klient-ID for Login Kit mangler i preview.</p>}
    <p className="my-4" role="status">{message}</p>
    {token && <SnapCameraTryOn studio={{ token, onStatus: setMessage }} />}
  </article>
}
