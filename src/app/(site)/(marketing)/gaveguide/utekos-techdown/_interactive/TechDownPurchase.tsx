"use client"

import Link from 'next/link'
import { changeCart, useCartState } from '@/lib/cart/client'

import foundation from '../_styles/landing.module.css'
import styles from '../_styles/techdown.module.css'

type Props = {
  handle: string
  productPath: string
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
}: Props) {
  const { pending } = useCartState()

  function addToCart(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault()

    if (pending) return

    const data = new FormData(event.currentTarget)
    const variantId = data.get('variant')

    const selected = variants.find(
      variant => variant.id === variantId
    )

    if (!selected) return

    void changeCart({
      action: 'add',
      handle,
      variantId: selected.id,
      quantity: 1,
    })
  }

  return (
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
        aria-describedby="campaign-size-hint"
      >
        <legend className={styles.legend}>
          Velg størrelse til mottakeren
        </legend>

        <p
          id="campaign-size-hint"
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
                required
              />

              <span className={styles.sizeText}>
                <strong>{variant.size}</strong>
                {variant.heightGuide && <span>{variant.heightGuide}</span>}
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

      <p className={styles.reassurance}>
        <strong>Gratis størrelsesbytte.</strong>
        {' '}Samme modell og farge.{' '}
        <Link
          href="/frakt-og-retur#storrelsesbytte"
          prefetch={false}
          className={styles.textLink}
        >
          Se vilkårene
        </Link>
      </p>

      <button
        type="submit"
        disabled={pending}
        className={foundation.primaryAction}
      >
        {pending
          ? 'Handlekurven oppdateres …'
          : 'Legg i handlekurv'}
      </button>

      <noscript>
        <p>
          Du fortsetter til produktsiden med
          valgt størrelse for å gjennomføre kjøpet.
        </p>
      </noscript>
    </form>
  )
}
