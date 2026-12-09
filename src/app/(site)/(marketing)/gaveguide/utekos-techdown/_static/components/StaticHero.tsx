import 'server-only'

import Link from 'next/link'
import foundation from '../../_styles/landing.module.css'
import { getImageProps } from 'next/image'
import heroImage from '@public/images/frontpage/techdown-jul-hero-4x5.webp'
import styles from '../../_styles/hero.module.css'

export default function Hero() {
  const { props: imageProps } = getImageProps({
    src: heroImage,
    alt: 'Utekos TechDown™ i et snødekt grantre, omgitt av kompresjonsposer pakket inn som julegaver.',
    sizes: '(min-width: 1376px) 39rem, (min-width: 1024px) calc(50vw - 4rem), 100vw',
    loading: 'eager',
    fetchPriority: 'high',
    className: styles.image,
  })

  return (
    <section
      className={styles.hero}
      aria-labelledby="christmas-hero-heading"
    >
      <div className={styles.media}>
        {/* eslint-disable-next-line @next/next/no-img-element -- Optimized props from next/image. */}
        <img {...imageProps} />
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
          Opplev Utekos TechDown™ – tre funksjoner i ett plagg.
        </p>

        <div className={styles.actions}>
          <Link
            href="/produkter/utekos-techdown"
            prefetch={false}
            className={foundation.primaryAction}
          >
            Se Utekos TechDown™
          </Link>

          <Link
            href="/kampanje/julegaver#gavekort"
            prefetch={false}
            className={foundation.secondaryAction}
          >
            Gi et gavekort
          </Link>
        </div>
      </div>
    </section>
  )
}
