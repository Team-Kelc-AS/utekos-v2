import 'server-only'

import { TechDownWallHero } from '@/components/frontpage/TechDownWallHero'

import foundation from '../../_styles/landing.module.css'
import styles from '../../_styles/hero.module.css'

export default function Hero() {
  return (
    <TechDownWallHero className={styles.hero} aria-labelledby="christmas-hero-heading">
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
    </TechDownWallHero>
  )
}
