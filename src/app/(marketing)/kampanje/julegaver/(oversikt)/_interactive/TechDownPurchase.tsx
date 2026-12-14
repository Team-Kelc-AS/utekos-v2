"use client"

import { useRef, useState } from 'react'
import dynamic from 'next/dynamic'

import type { CanonicalCommerceValue } from '@/lib/analytics/canonicalCommerceItem'
import {
  changeCart,
  useCartState,
} from '@/lib/cart/client'
import { emitStorefrontAction } from '@/lib/tracking/browser-events'

import foundation from '../_styles/landing.module.css'
import styles from '../_styles/techdown.module.css'

const KlarnaExpress = dynamic(
  () => import('./CampaignExpress'),
  {
    ssr: false,
    loading: () => (
      <p role="status">
        Laster Klarna …
      </p>
    ),
  }
)

type Props = {
  handle: string
  productPath: string
  sizeGuide: React.ReactNode
  reassurance: React.ReactNode
  /** Mangler når Shopify ikke svarte da siden ble bygget. */
  tracking: {
    previewVariantId: string
    variants: Record<string, CanonicalCommerceValue>
  } | undefined

  variants: readonly {
    id: string
    size: string
    heightGuide: string | undefined
  }[]
}

export default function TechDownPurchase({
  handle,
  productPath,
  variants,
  sizeGuide,
  reassurance,
  tracking,
}: Props) {
  const { pending } = useCartState()
  const sizes = useRef<HTMLFieldSetElement>(null)

  const [selectedId, setSelectedId] = useState('')

  const selected = variants.find(
    variant => variant.id === selectedId
  )
  // Før størrelsen er valgt, beskrives produktet med varianten produktsiden åpner med.
  const commerce = tracking?.variants[
    selected?.id ?? tracking.previewVariantId
  ]

  function selectSize(id: string) {
    if (id === selectedId) return
    setSelectedId(id)

    const item = tracking?.variants[id]?.items[0]
    if (!item) return

    emitStorefrontAction('utekos:variant-selection-confirmed', {
      interaction_id: crypto.randomUUID(),
      product_id: item.product_id,
      variant_id: item.variant_id,
      item_id: item.item_id,
      item_variant: item.item_variant ?? item.variant_id,
      availability: item.available_for_sale ? 'available' : 'unavailable',
    })
  }

  function addToCart(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault()

    if (pending) return

    const data = new FormData(event.currentTarget)

    const variant = variants.find(
      item => item.id === data.get('variant')
    )

    if (!variant) return

    void changeCart({
      action: 'add',
      handle,
      variantId: variant.id,
      quantity: 1,
    })
  }

  return (
    <div
      className={styles.purchase}
      data-tracking-commerce={commerce ? JSON.stringify(commerce) : undefined}
    >
      <form
        className={styles.purchase}
        action={productPath}
        method="get"
        onSubmit={addToCart}
        aria-busy={pending}
      >
        <fieldset
          ref={sizes}
          className={styles.fieldset}
          disabled={pending}
        >
          <legend className={styles.legend}>
            Velg størrelse til mottakeren
          </legend>

          <div className={styles.sizeGrid}>
            {variants.map(variant => (
              <label
                key={variant.id}
                className={styles.sizeOption}
              >
                <input
                  type="radio"
                  name="variant"
                  value={variant.id}
                  checked={selectedId === variant.id}
                  onChange={() => selectSize(variant.id)}
                  required
                />

                <span className={styles.sizeText}>
                  <strong>{variant.size}</strong>

                  {variant.heightGuide && (
                    <span>{variant.heightGuide}</span>
                  )}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {sizeGuide}

        {reassurance}

        <button
          type="submit"
          disabled={pending}
          className={`${foundation.primaryAction} ${styles.purchaseButton}`}
        >
          {pending
            ? 'Handlekurven oppdateres …'
            : 'Legg i handlekurv'}
        </button>

        <noscript>
          <p>
            Du fortsetter til produktsiden med
            valgt størrelse.
          </p>
        </noscript>
      </form>

      <div className={styles.expressSlot}>
        {selected ? (
          <KlarnaExpress
            key={selected.id}
            handle={handle}
            variantId={selected.id}
          />
        ) : (
          <KlarnaExpress
            onSelectSize={() => {
              sizes.current?.querySelector('input')?.focus({ preventScroll: true })
              sizes.current?.scrollIntoView({ block: 'center' })
            }}
          />
        )}
      </div>
    </div>
  )
}
