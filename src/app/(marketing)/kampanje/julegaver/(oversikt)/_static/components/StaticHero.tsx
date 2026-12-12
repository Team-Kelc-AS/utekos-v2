import 'server-only'

import { getImageProps } from 'next/image'

import heroImage from '@public/images/frontpage/techdown-jul-hero-4x5.webp'
import mobileHeroImage from '@public/images/gaveguide/techdown-gave-hero-mobile.webp'

import foundation from '../../_styles/landing.module.css'
import styles from '../../_styles/hero.module.css'

export default function Hero() {
  const alt = 'Utekos TechDown™ som julegave.'
  const { props: imageProps } = getImageProps({
    src: heroImage,
    alt,
    sizes:
      '(min-width: 1376px) 39rem, (min-width: 1024px) calc(50vw - 4rem), 100vw',
    loading: 'eager',
    fetchPriority: 'high',
    className: styles.image,
  })
  const { props: mobileImageProps } = getImageProps({
    src: mobileHeroImage,
    alt,
    sizes: '100vw',
  })

  return (
    <section
      className={styles.hero}
      aria-labelledby="christmas-hero-heading"
      data-journey-section="hero"
    >
      <div className={styles.media}>
        <picture>
          <source
            media="(width < 640px)"
            srcSet={mobileImageProps.srcSet}
            sizes={mobileImageProps.sizes}
            width={mobileImageProps.width}
            height={mobileImageProps.height}
          />
          {/* eslint-disable-next-line @next/next/no-img-element -- Optimized props from next/image. */}
          <img {...imageProps} alt={alt} />
        </picture>
      </div>

      <div className={styles.content}>
        <p className={styles.eyebrow}>
          Kunsten å gi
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
            className={`${foundation.primaryAction} ${styles.copperAction}`}
            data-tracking-hero-cta="julegaver_techdown"
          >
            Kjøp Utekos TechDown
          </a>

          <a
            href="#gavekort"
            className={`${foundation.secondaryAction} ${styles.champagneAction}`}
            data-tracking-hero-cta="julegaver_gavekort"
          >
            Gi et gavekort
          </a>
        </div>
      </div>
    </section>
  )
}
