import 'server-only'

import { getImageProps } from 'next/image'
import Link from 'next/link'

import { KlarnaLogo } from '@/components/payments/KlarnaLogo'
import { VippsLogo } from '@/components/payments/VippsLogo'
import { formatMoney } from '@/lib/products/money'

import productImage from '@public/UtekosTechDown_1440x1800_4.webp'

import { campaign } from '../_data/campaign'
import TechDownPurchase from '../_interactive/TechDownPurchase'
import CampaignReviews from './components/CampaignReviews'

import foundation from '../_styles/landing.module.css'
import styles from '../_styles/techdown.module.css'

const benefits = [
  {
    title: 'Tre måter å bruke den på',
    description:
      'Full lengde, oppjustert eller som parkas.',
  },
  {
    title: 'Utviklet for fuktige forhold',
    description:
      'CloudWeave™-isolasjon som tåler fukt og tørker raskt.',
  },
  {
    title: 'Romslig unisex-passform',
    description:
      'God plass til ekstra lag med klær.',
  },
] as const

export default function TechDownPresentation() {
  const product = campaign.techDown
  const trust = campaign.trust

  const { props: imageProps } = getImageProps({
    src: productImage,
    alt: 'Kvinne utendørs iført mørkeblå Utekos TechDown™ med hetten trukket opp og hendene i muffen.',
    sizes:
      '(min-width: 1376px) 39rem, (min-width: 1024px) calc(50vw - 4rem), (min-width: 640px) calc(100vw - 4rem), calc(100vw - 2rem)',
    loading: 'lazy',
    className: styles.image,
  })

  return (
    <section
      id="bestselgere"
      aria-labelledby="techdown-heading"
      data-journey-section="purchase"
      className={`${foundation.section} ${foundation.lightSurface}`}
    >
      <div
        className={`${foundation.container} ${styles.grid}`}
      >
        <header className={styles.intro}>
          <p className={styles.eyebrow}>
            En gave med omtanke
          </p>

          <h2
            id="techdown-heading"
            className={foundation.heading}
          >
            {product.name}
          </h2>

          <p className={foundation.lead}>
            Gi noen du er glad i mer tid til
            de gode øyeblikkene ute.
          </p>

          <CampaignReviews />

          <div className={styles.priceBlock}>
            <p className={styles.price}>
              {formatMoney(product.price)}
            </p>

            <p className={styles.stock}>
              <span aria-hidden="true" />
              {trust.stockLabel}
            </p>

            <p>{trust.shippingLabel}</p>

            <div className={styles.delivery}>
              <strong>{trust.deliveryLabel}</strong>

              <p className={foundation.muted}>
                Basert på tidligere bestillinger.
                Leveringstiden varierer.
              </p>
            </div>
          </div>
        </header>

        <div className={styles.media}>
          {/* eslint-disable-next-line @next/next/no-img-element -- Optimized props from next/image. */}
          <img {...imageProps} alt={imageProps.alt} />
        </div>

        <div className={styles.details}>
          <p>
            Et allsidig 3-i-1-komfortplagg for
            hytta, bobilen og terrassen.
          </p>

          <ul
            className={styles.benefits}
            aria-label="Produktfordeler"
          >
            {benefits.map(({ title, description }) => (
              <li
                key={title}
                className={styles.benefit}
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m5 12 4 4L19 6" />
                </svg>

                <div>
                  <strong>{title}</strong>
                  <p>{description}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className={styles.decision}>
            <p>
              Farge: <strong>{product.color}</strong>
            </p>

            <TechDownPurchase
              handle={product.handle}
              productPath={product.path}
              variants={product.variants}
              reassurance={
                <div className={styles.purchaseConfidence}>
                  <strong>Gi gaven med trygghet</strong>

                  <p>Gratis størrelsesbytte</p>

                  <p>
                    Utvidet bytterett for julegaver
                    {' '}til {trust.exchangeDeadline}.
                  </p>

                  <Link
                    href="/frakt-og-retur#storrelsesbytte"
                    prefetch={false}
                    className={styles.textLink}
                  >
                    Se vilkårene for størrelsesbytte
                  </Link>
                </div>
              }
            />

            <div className={styles.payment}>
              <p>Betalingsalternativer i kassen</p>

              <ul
                className={styles.paymentMethods}
                aria-label="Betalingsmetoder"
              >
                <li>
                  <KlarnaLogo
                    role="img"
                    aria-label="Klarna"
                  />
                </li>

                <li>
                  <VippsLogo
                    role="img"
                    aria-label="Vipps"
                  />
                </li>

                <li>Mastercard</li>
                <li>Google Pay</li>
                <li>Apple Pay</li>
                <li>Visa</li>
              </ul>

              <p className={styles.paymentNote}>
                Tilgjengelige betalingsmetoder vises
                i kassen.
              </p>
            </div>

            <div className={styles.returnEvidence}>
              <strong>{trust.returnLabel}.</strong>

              <p>
                Basert på Utekos’ historiske bestillinger.
              </p>
            </div>
          </div>

          <Link
            href={product.path}
            prefetch={false}
            className={styles.textLink}
          >
            Utforsk alle produktdetaljene
          </Link>
        </div>
      </div>
    </section>
  )
}
