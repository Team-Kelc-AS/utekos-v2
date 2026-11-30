import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import { ArrowRightIcon } from "@/components/utekos-icons/ArrowRightIcon";
import { GIFT_COPY } from "./copy";
import { ChristmasReturnWindow } from "./ChristmasReturnWindow";
import type { GiftOffer } from "./offers";
import styles from "./campaign.module.css";

export function stockSummary(offer: GiftOffer) {
  const total = offer.sizes.length;
  const available = offer.inStockSizes.length;
  if (!total) return offer.purchasable ? "På lager" : "Utsolgt";
  if (available === total) return "Alle størrelser på lager";
  if (!available) return "Utsolgt";
  return `${available} av ${total} størrelser på lager`;
}

/** Live price and stock on a gift tag; streamed separately from the hero. */
export function HeroTag({ techdown }: { techdown: GiftOffer | undefined }) {
  if (!techdown) return null;
  return (
    <figcaption className={styles.tag}>
      <Image
        src="/assets/logo/UtekosOrangeSVG.svg"
        alt=""
        width={590}
        height={239}
        className={styles.tagLogo}
        unoptimized
      />
      <span className={styles.tagText}>
        <strong>{techdown.title}</strong>
        <span className={styles.tagMeta}>{techdown.colors.join(" · ") || "Havdyp"} · Unisex</span>
      </span>
      <span className={styles.tagText}>
        <span className={styles.tagPrice}>{techdown.price}</span>
        <span className={styles.tagMeta}>{stockSummary(techdown)}</span>
      </span>
    </figcaption>
  );
}

/** Static first screen: complete without data, motion or JavaScript. */
export function GiftHero({ tag }: { tag?: ReactNode }) {
  const image = GIFT_COPY["utekos-techdown"].image!;
  return (
    <section
      className={styles.hero}
      aria-labelledby="julegaver-tittel"
      data-journey-section="hero"
    >
      <div className={`${styles.inner} ${styles.heroGrid}`}>
        <div className={styles.heroText}>
          <div className={styles.breadcrumbs}>
            <Breadcrumbs items={[{ label: "Forsiden", href: "/" }, { label: "Julegaver" }]} />
          </div>
          <span className={styles.kicker}>Julegaver fra Utekos</span>
          <h1 id="julegaver-tittel" className={styles.h1}>
            Gaven som blir med ut.
          </h1>
          <p className={styles.heroLead}>
            Finn plagget som passer til deres øyeblikk ute – på terrassen, ved hytta eller i bobilen.
          </p>
        </div>

        <figure className={styles.stage}>
          <div className={styles.stageProduct}>
            <Image
              src={image.src}
              width={image.width}
              height={image.height}
              alt={image.alt}
              loading="eager"
              fetchPriority="high"
              sizes="(min-width: 960px) 26vw, 50vw"
            />
          </div>
          {tag}
        </figure>

        <div className={styles.heroActions}>
          <a
            href="#gavevalget"
            className={styles.btnPrimary}
            data-tracking-cta="julegaver-hero-finn-julegaven"
            data-tracking-destination="/kampanje/julegaver"
          >
            Finn julegaven
          </a>
          <Link
            href="/produkter/utekos-techdown"
            className={styles.btnGhost}
            data-tracking-cta="julegaver-hero-techdown"
            prefetch={false}
          >
            Se Utekos TechDown™
            <ArrowRightIcon size={18} className={styles.arrow} aria-hidden />
          </Link>
        </div>

        <ul className={styles.heroTrust} aria-label="Kjøpsinformasjon">
          <li>Gratis frakt fra 999 kr</li>
          <li>Sendes samme dag ved bestilling før kl. 14 på virkedager</li>
          <ChristmasReturnWindow>
            <li>30 dagers returfrist på julekjøp</li>
          </ChristmasReturnWindow>
        </ul>
      </div>
    </section>
  );
}
