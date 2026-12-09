import 'server-only'

import { getImageProps } from 'next/image'
import Link from 'next/link'

import productImage from '@public/UtekosTechDown_1440x1800_4.webp'

import foundation from '../_styles/landing.module.css'
import styles from '../_styles/techdown.module.css'

const benefits = [
  {
    title: 'Tre måter å bruke den på',
    description: 'Full lengde, oppjustert eller som parkas.',
  },
  {
    title: 'Utviklet for fuktige forhold',
    description: 'CloudWeave™-isolasjon som tåler fukt og tørker raskt.',
  },
  {
    title: 'Romslig unisex-passform',
    description: 'God plass til ekstra lag med klær.',
  },
] as const

export default function TechDownPresentation() {
  const { props: imageProps } = getImageProps({
    src: productImage,
    alt: 'Kvinne utendørs iført mørkeblå Utekos TechDown™ med hetten trukket opp og hendene i muffen.',
    sizes: '(min-width: 1376px) 39rem, (min-width: 1024px) calc(50vw - 4rem), (min-width: 640px) calc(100vw - 4rem), calc(100vw - 2rem)',
    loading: 'lazy',
    className: styles.image,
  })

  return (
    <section
      id="bestselgere"
      aria-labelledby="techdown-heading"
      className={`${foundation.section} ${foundation.lightSurface}`}
    >
      <div className={`${foundation.container} ${styles.grid}`}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>
            En gave som varer
          </p>

          <h2
            id="techdown-heading"
            className={foundation.heading}
          >
            Utekos TechDown™
          </h2>

          <p className={foundation.lead}>
            Et allsidig komfortplagg for hytta,
            bobilen og terrassen.
          </p>
        </header>

        <div className={styles.media}>
          {/* eslint-disable-next-line @next/next/no-img-element -- Optimized props from next/image. */}
          <img {...imageProps} />
        </div>

        <div className={styles.details}>
          <ul
            className={styles.benefits}
            aria-label="Produktfordeler"
          >
            {benefits.map(({ title, description }) => (
              <li key={title} className={styles.benefit}>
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

          <Link
            href="/produkter/utekos-techdown"
            prefetch={false}
            className={foundation.secondaryAction}
          >
            Se størrelser og pris
          </Link>
        </div>
      </div>
    </section>
  )
}
