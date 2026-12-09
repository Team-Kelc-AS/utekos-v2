"use client"

import { useId, useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'

import {
  changeCart,
  useCartState,
} from '@/lib/cart/client'

import foundation from '../_styles/landing.module.css'
import styles from '../_styles/techdown.module.css'

const KlarnaExpress = dynamic(
  () => import(
    '@/components/klarna/KlarnaProductExpressCheckout'
  ).then(module => module.KlarnaProductExpressCheckout),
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
  reassurance: React.ReactNode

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
  reassurance,
}: Props) {
  const hintId = useId()
  const { pending } = useCartState()

  const [selectedId, setSelectedId] = useState('')

  const selected = variants.find(
    variant => variant.id === selectedId
  )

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
    <div className={styles.purchase}>
      <form
        className={styles.purchase}
        action={productPath}
        method="get"
        onSubmit={addToCart}
        aria-busy={pending}
      >
        <fieldset
          className={styles.fieldset}
          disabled={pending}
          aria-describedby={hintId}
        >
          <legend className={styles.legend}>
            Velg størrelse til mottakeren
          </legend>

          <p
            id={hintId}
            className={foundation.muted}
          >
            Ta utgangspunkt i personens høyde.
          </p>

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
                  onChange={() => setSelectedId(variant.id)}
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

        <details className={styles.sizeGuide}>
          <summary>
            Hjelp til å velge størrelse
          </summary>

          <div className={styles.sizeGuideContent}>
            <p>
              Velg primært etter mottakerens høyde,
              og ta hensyn til hvor mye plass personen
              ønsker til klær under plagget.
            </p>

            <Link
              href="/handlehjelp/storrelsesguide#techdown"
              prefetch={false}
              className={styles.textLink}
            >
              Se komplett størrelsesguide
            </Link>
          </div>
        </details>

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
            disabled={pending}
          />
        ) : (
          <p className={styles.expressHint}>
            Velg størrelse for Klarna Express Checkout
          </p>
        )}
      </div>
    </div>
  )
}
