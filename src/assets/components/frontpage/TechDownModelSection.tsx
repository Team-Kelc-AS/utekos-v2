import "server-only";

import type { ReactNode } from "react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { ShippingReturnsSummary } from "@/components/commerce/ShippingReturnsSummary";
import { googleSansFlex } from "@/lib/fonts";
import posterFull from "../../../../public/images/frontpage/techdown-3d-poster.webp";
import posterRaised from "../../../../public/images/frontpage/techdown-3d-poster-oppjustert.webp";
import posterParka from "../../../../public/images/frontpage/techdown-3d-poster-parkas.webp";
import { techDownReviewSummary } from "./data/reviews";
import styles from "./TechDownModelSection.module.css";
import { TechDownExplorer } from "./TechDownExplorer";
import {
  TECHDOWN_MODEL,
  TECHDOWN_MODES,
  type TechDownModeId,
} from "./techdown-model-config";

// Stillbildene er tatt fra de samme 3D-modellene og kameraet (techdown-model-config.ts), så seksjonen
// ser ferdig ut før 3D-visningen er lastet, og byttet skjer uten hopp.
const POSTERS: Record<TechDownModeId, { src: StaticImageData; alt: string }> = {
  full: {
    src: posterFull,
    alt: "Utekos TechDown™ i full lengde på en mannekeng, sett skrått forfra",
  },
  oppjustert: {
    src: posterRaised,
    alt: "Utekos TechDown™ oppjustert på en mannekeng, med nederkanten heist opp til anklene",
  },
  parkas: {
    src: posterParka,
    alt: "Utekos TechDown™ som parkas på en mannekeng, med nederkanten ved knærne",
  },
};

function images(sizes: string, className: string, decorative: boolean) {
  return Object.fromEntries(
    TECHDOWN_MODES.map(({ id }) => [
      id,
      <Image
        key={id}
        src={POSTERS[id].src}
        alt={decorative ? "" : POSTERS[id].alt}
        sizes={sizes}
        className={className}
      />,
    ]),
  ) as Record<TechDownModeId, ReactNode>;
}

type TechDownModelSectionProps = {
  /** Anker til anmeldelsene på samme side. `null` viser vurderingen uten lenke. */
  reviewsHref?: string | null;
  /** Standard frakt- og returvilkår. Skjules der siden har egne kampanjevilkår. */
  showTerms?: boolean;
  /** Skjul den lagrede vurderingen der siden allerede viser omtaler hentet fra Judge.me. */
  showRating?: boolean;
};

export function TechDownModelSection({
  reviewsHref = "#reviews-section",
  showTerms = true,
  showRating = true,
}: TechDownModelSectionProps = {}) {
  const rating = techDownReviewSummary.ratingValue.toLocaleString("nb-NO", {
    maximumFractionDigits: 1,
  });
  const reviews = techDownReviewSummary.reviewCount;

  return (
    <section
      aria-labelledby="techdown-3d-heading"
      className={`${googleSansFlex.variable} ${styles.section}`}
    >
      <div className={styles.inner}>
        <header className={styles.head}>
          <p className={styles.eyebrow}>Utekos TechDown™ · 3-i-1</p>
          <h2 id="techdown-3d-heading">
            <span>Ett plagg.</span> <span>Tre måter å holde varmen på.</span>
          </h2>
          <p className={styles.lead}>
            Velg en modus og se plagget forandre seg. Dra i modellen, eller bruk
            pilene, for å se det fra alle kanter.
          </p>
        </header>

        <TechDownExplorer
          posters={images(
            "(min-width: 1024px) 34rem, (min-width: 640px) 28rem, 100vw",
            styles.poster,
            false,
          )}
          thumbs={images("64px", styles.thumb, true)}
        />

        <div className={styles.actions}>
          <Link href="/produkter/utekos-techdown" className={styles.primary}>
            Se pris og størrelser
          </Link>
          <a href={TECHDOWN_MODEL.fullViewerUrl} className={styles.ghost}>
            Åpne den fulle 3D-visningen
            <ArrowRight size={18} aria-hidden />
          </a>
          {!showRating ? null : reviewsHref ? (
            <a
              href={reviewsHref}
              className={styles.rating}
              aria-label={`${rating} av 5 stjerner fra ${reviews} anmeldelser. Gå til anmeldelsene`}
            >
              <Star size={18} fill="currentColor" strokeWidth={0} aria-hidden />
              <strong>{rating} av 5</strong>
              <span>· {reviews} anmeldelser</span>
            </a>
          ) : (
            <p className={styles.rating}>
              <Star size={18} fill="currentColor" strokeWidth={0} aria-hidden />
              <strong>{rating} av 5</strong>
              <span>· {reviews} anmeldelser</span>
            </p>
          )}
        </div>

        {showTerms && (
          <div className={styles.assurance}>
            <ShippingReturnsSummary className={styles.terms} />
            <Link href="/frakt-og-retur" className={styles.termsLink}>
              Les alt om frakt og retur
              <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
