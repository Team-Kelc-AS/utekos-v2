import { getImageProps } from "next/image";
import Link from "next/link";
import heroImage from "@public/images/frontpage/techdown-jul-hero-4x5.webp";
import mobileHeroImage from "@public/images/gaveguide/techdown-gave-hero-mobile.webp";
import styles from "./hero.module.css";

const mobileMedia = "(width < 640px)";

export function Hero() {
  const alt = "Utekos TechDown™ som julegave.";
  const { props: image } = getImageProps({
    src: heroImage,
    alt,
    sizes: "(min-width: 768px) 46vw, 100vw",
    loading: "eager",
    fetchPriority: "high",
    className: styles.image,
  });
  const { props: mobileImage } = getImageProps({
    src: mobileHeroImage,
    alt,
    sizes: "100vw",
  });

  return (
    <section className={styles.hero} aria-labelledby="julegaver-tittel" data-journey-section="hero">
      <link rel="preload" as="image" media={mobileMedia} imageSrcSet={mobileImage.srcSet} imageSizes={mobileImage.sizes} fetchPriority="high" />
      <link rel="preload" as="image" media="(width >= 640px)" imageSrcSet={image.srcSet} imageSizes={image.sizes} fetchPriority="high" />
      <div className={styles.media}>
        <picture>
          <source media={mobileMedia} srcSet={mobileImage.srcSet} sizes={mobileImage.sizes} width={mobileImage.width} height={mobileImage.height} />
          <img {...image} alt={alt} />
        </picture>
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
