import Image from "next/image";
import Link from "next/link";
import styles from "./campaign.module.css";

/*
 * Photographs: Ingvaldsen Foto (EXIF artist Joran Ingvaldsen), the originals
 * behind images already published on utekos.no, plus two published square
 * images. No generated imagery is used in this chapter.
 */
export function Moments() {
  return (
    <section className={`${styles.section} ${styles.moment}`} aria-labelledby="oyeblikket-tittel">
      <div className={`${styles.inner} ${styles.momentGrid}`}>
        <figure className={styles.momentMain}>
          <Image
            src="/images/campaigns/julegaver/2026/to-venner-techdown-nipedalen-2000x2999.webp"
            width={2000}
            height={2999}
            alt="To venninner i Utekos TechDown™ sitter på en stein ved vannet i Nipedalen og ler sammen."
            sizes="(min-width: 960px) 52vw, 92vw"
          />
          <figcaption>Nipedalen, Bergen</figcaption>
        </figure>
        <div>
          <span className={styles.kicker}>Øyeblikket</span>
          <h2 id="oyeblikket-tittel" className={styles.momentQuote}>
            Litt lenger. Sammen.
          </h2>
          <p className={styles.momentText}>Til pausene, utsikten og den gode samtalen.</p>
          <div className={styles.momentSmalls}>
            <figure className={styles.momentSmall}>
              <Image
                src="/images/promise/techdown-monica-1080.webp"
                width={1080}
                height={1080}
                alt="Kvinne i Utekos TechDown™ sitter i en stol ved bålpanna på en gressplen ved vannet."
                sizes="(min-width: 960px) 18vw, 45vw"
              />
              <figcaption>Ved bålpanna</figcaption>
            </figure>
            <figure className={styles.momentSmall}>
              <Image
                src="/images/promise/techdown-kate-kikkert-1080.webp"
                width={1080}
                height={1080}
                alt="Kvinne i Utekos TechDown™ på terrassen ser gjennom en kikkert."
                sizes="(min-width: 960px) 18vw, 45vw"
              />
              <figcaption>På terrassen</figcaption>
            </figure>
          </div>
          <p style={{ marginTop: 20 }}>
            <Link href="/uteguiden/julegaven-til-den-som-har-alt" className={styles.textLink} prefetch={false}>
              Les gaveguiden: julegaven til den som har alt
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
