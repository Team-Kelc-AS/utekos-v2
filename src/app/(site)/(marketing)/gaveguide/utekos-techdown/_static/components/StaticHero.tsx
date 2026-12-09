import 'server-only'

import { getImageProps } from 'next/image'

import heroImage from '@public/images/frontpage/techdown-jul-hero-4x5.webp'

import foundation from '../../_styles/landing.module.css'
import styles from '../../_styles/hero.module.css'

export default function Hero() {
  const { props: imageProps } = getImageProps({
    src: heroImage,
    alt: 'Utekos TechDown™ i et snødekt grantre, omgitt av kompresjonsposer pakket inn som julegaver.',
    sizes:
      '(min-width: 1376px) 39rem, (min-width: 1024px) calc(50vw - 4rem), 100vw',
    loading: 'eager',
    fetchPriority: 'high',
    className: styles.image,
  })

  return (
    <section
      className={styles.hero}
      aria-labelledby="christmas-hero-heading"
      data-journey-section="hero"
    >
      <div className={styles.media}>
        {/* eslint-disable-next-line @next/next/no-img-element -- Optimized props from next/image. */}
        <img {...imageProps} alt={imageProps.alt} />
      </div>

      <div className={styles.content}>
        <p className={styles.eyebrow}>
          Jul med Utekos
        </p>

        <h1
          id="christmas-hero-heading"
          className={`${foundation.display} ${styles.title}`}
        >
          Gi bort varme.
          <br />
          Gi bort gode øyeblikk.
        </h1>

        <p className={foundation.lead}>
          En gave som gir glede lenge etter julaften.
          Oppdag Utekos TechDown™ – tre funksjoner
          i ett plagg.
        </p>

        <div className={styles.actions}>
          <a
            href="#bestselgere"
            className={foundation.primaryAction}
            data-tracking-hero-cta="julegaver_techdown"
          >
            Se Utekos TechDown™
          </a>

          <a
            href="#gavekort"
            className={foundation.secondaryAction}
            data-tracking-hero-cta="julegaver_gavekort"
          >
            Gi et gavekort
          </a>
        </div>
      </div>
    </section>
  )
}
