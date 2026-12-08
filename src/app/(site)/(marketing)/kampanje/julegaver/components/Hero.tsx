import { getImageProps } from "next/image";
import Link from "next/link";
import wideImage from "@public/images/frontpage/techdown-gavepose-bred.webp";
import portraitImage from "@public/images/frontpage/techdown-gavepose-4x5.webp";
import styles from "./hero.module.css";

const desktopMedia = "(min-width: 768px)";
const mobileMedia = "(max-width: 767px)";
const alt = "Marineblå TechDown-pose med oransje gavesløyfe og Utekos-merkelapp, løftet opp av en hånd i hvit hanske.";

/**
 * Kampanjebildet er TechDown-posen (eiers valg 8. desember 2026), vist uendret og art-dirigert:
 * mobil viser det brede bildet i en lav ramme, så hånd, pose og sokkel står i bildet og knappene
 * i første skjermbilde. Fra 768 px vises 4:5-bildet ved siden av teksten.
 * All tekst og alle knapper ligger i HTML under bildet, aldri i selve bildefilen.
 * Begrunnelse og kilder: docs/design/julegaver-landingsside-2026.md
 */
function HeroImage() {
  const { props: mobile } = getImageProps({
    src: wideImage,
    alt,
    sizes: "100vw",
    loading: "eager",
    fetchPriority: "high",
  });
  const { props: desktop } = getImageProps({
    src: portraitImage,
    alt,
    sizes: "46vw",
    loading: "eager",
    fetchPriority: "high",
  });

  return (
    <>
      <link rel="preload" as="image" media={mobileMedia} imageSrcSet={mobile.srcSet} imageSizes={mobile.sizes} fetchPriority="high" />
      <link rel="preload" as="image" media={desktopMedia} imageSrcSet={desktop.srcSet} imageSizes={desktop.sizes} fetchPriority="high" />
      <picture>
        <source media={desktopMedia} srcSet={desktop.srcSet} sizes={desktop.sizes} width={desktop.width} height={desktop.height} />
        <img {...mobile} alt={alt} className={styles.image} />
      </picture>
    </>
  );
}

export function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="julegaver-tittel" data-journey-section="hero">
      <div className={styles.media}>
        <HeroImage />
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
