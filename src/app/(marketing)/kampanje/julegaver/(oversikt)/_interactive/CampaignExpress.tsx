'use client'

import { useEffect, useState } from 'react'
import { KlarnaProductExpressCheckout } from '@/components/klarna/KlarnaProductExpressCheckout'
import { useCartState } from '@/lib/cart/client'
import type { Cart } from '@/lib/cart/types'
import type { ExpressQuote } from '@/lib/klarna/quote'

function quantityIn(cart: Cart | null, variantId: string) {
  return cart?.lines.reduce((quantity, line) => quantity + (line.variantId === variantId ? line.quantity : 0), 0) ?? 0
}

export default function CampaignExpress(props: { handle: string; variantId: string } | { onSelectSize: () => void }) {
  if ('onSelectSize' in props) {
    return <KlarnaProductExpressCheckout scope="select-size" shape="default" onSelectSize={props.onSelectSize} />
  }
  return <QuotedExpress {...props} />
}

// The parent keys this component by size, so a late quote for a previous
// selection can never become clickable for the next one.
function QuotedExpress({ handle, variantId }: { handle: string; variantId: string }) {
  const { cart, pending } = useCartState()
  const [added, setAdded] = useState<{ id: string | null; quantity: number }>()
  const [snapshot, setSnapshot] = useState<{ quote: ExpressQuote; cart: Cart | null; useExisting: boolean }>()
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const useExisting = !!added && !!cart?.id && (!added.id || added.id === cart.id)
    && added.quantity === quantityIn(cart, variantId)

  useEffect(() => {
    if (pending) return
    const controller = new AbortController()
    async function load() {
      try {
        const response = await fetch('/api/klarna/quote', {
          method: 'POST', credentials: 'same-origin', cache: 'no-store', signal: controller.signal,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(useExisting ? { scope: 'cart' } : { handle, variantId }),
        })
        const result = await response.json()
        if (!response.ok) throw new Error(result.error || 'Klarna-kassen kunne ikke forberedes.')
        if (!controller.signal.aborted) {
          setSnapshot({ quote: result, cart, useExisting })
          setError('')
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setSnapshot(undefined)
          setError(error instanceof Error ? error.message : 'Klarna-kassen kunne ikke forberedes.')
        }
      }
    }
    void load()
    return () => controller.abort()
  }, [handle, variantId, cart, pending, useExisting, attempt])

  function rememberAddition(updated: Cart) {
    const quantity = quantityIn(updated, variantId)
    if (updated.id && quantity > 0) setAdded({ id: updated.id, quantity })
  }

  function rememberTarget() {
    // A lost HTTP response can follow a successful Shopify write. Recognize
    // the intended quantity when the cart store subsequently reconciles it.
    const quote = snapshot?.quote
    if (quote?.checkoutMethod === 'klarna') {
      const quantity = quote.orderPayload.order_lines.reduce(
        (sum, line) => sum + (line.reference === variantId ? line.quantity : 0), 0)
      setAdded({ id: quote.orderPayload.merchant_reference1 ?? null, quantity })
    }
  }

  if (!snapshot) {
    return error
      ? <div><p role="alert">{error}</p><button type="button" onClick={() => { setError(''); setAttempt(attempt + 1) }}>Prøv igjen</button></div>
      : <p role="status">Laster Klarna …</p>
  }
  return <KlarnaProductExpressCheckout
    shape="default"
    {...(useExisting ? { scope: 'cart' } as const : { handle, variantId, onPurchaseStart: rememberTarget, onPrepared: rememberAddition })}
    quote={snapshot.quote}
    disabled={pending || snapshot.cart !== cart || snapshot.useExisting !== useExisting}
  />
}
