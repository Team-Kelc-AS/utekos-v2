import Image from "next/image";
import Link from "next/link";
import heroImage from "@public/images/gaveguide/techdown-gave-hero-mobile.webp";
import styles from "./hero.module.css";

/**
 * Kampanjebildet er TechDown-posen i 4:5 (eiers valg), samme fil på mobil og desktop.
 * Under 640 px vises hele bildet over teksten; fra 768 px ved siden av teksten.
 * All tekst og alle knapper ligger i HTML under bildet, aldri i selve bildefilen.
 * Begrunnelse og kilder: docs/design/julegaver-landingsside-2026.md
 */

export function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="julegaver-tittel" data-journey-section="hero">
      <div className={styles.media}>
        <Image
          src={heroImage}
          alt="Utekos TechDown™ som julegave."
          sizes="(min-width: 768px) 46vw, 100vw"
          preload
          loading="eager"
          fetchPriority="high"
          className={styles.image}
        />
      </div>
      <div className={styles.content}>
        <span className={styles.eyebrow}>Jul med Utekos</span>
        <h1 id="julegaver-tittel" className={styles.title}>
          <span>Gi bort varme.</span> <span>Gi bort gode øyeblikk.</span>
        </h1>
        <p className={styles.lead}>
          En gave som gir glede lenge etter julaften. Opplev Utekos TechDown™ – tre funksjoner i ett plagg.
        </p>
        <div className={styles.actions}>
          <Link href="#bestselgere" className={styles.primary} data-tracking-hero-cta="julegaver_techdown">
            Se Utekos TechDown™
          </Link>
          <Link href="#gavekort" className={styles.secondary} data-tracking-hero-cta="julegaver_gavekort">
            Gi et gavekort
          </Link>
        </div>
        <ul className={styles.assurance} aria-label="Kjøpstrygghet">
          <li>Gratis størrelsesbytte</li>
          <li>Gratis frakt fra 999 kr</li>
        </ul>
      </div>
    </section>
  );
}
