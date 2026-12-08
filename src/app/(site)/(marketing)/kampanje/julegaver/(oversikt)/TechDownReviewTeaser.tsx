import "server-only";

import Image from "next/image";
import { io } from "next/dist/server/request/io";
import { getJudgeMePreview, type JudgeMeReview } from "@/lib/products/judgeme";
import styles from "./techdown-purchase.module.css";

const dateFormat = new Intl.DateTimeFormat("nb-NO", { dateStyle: "long", timeZone: "Europe/Oslo" });

/** En kort, verifisert femstjerners omtale i Judge.me sin rekkefølge. Ingen omskriving eller forkorting. */
function featuredReview(reviews: JudgeMeReview[]) {
  return reviews.find(review =>
    review.verified && review.rating === 5 && review.body.length >= 40 && review.body.length <= 280,
  );
}

/**
 * Henter omtalene fra Judge.me på samme måte som produktkortene (getJudgeMePreview):
 * ekte gjennomsnitt og antall, og bare publiserte omtaler. Mangler data, vises ingenting.
 */
export async function TechDownReviewTeaser({ productId, productPath }: { productId: string; productPath: string }) {
  // Omtalene kan falle tilbake til en kort cache; løs dem ved forespørsel, som på produktsiden.
  await io();
  const data = await getJudgeMePreview(productId, 40);
  if (!data || data.count === 0) return null;

  const average = data.average.toLocaleString("nb-NO", { maximumFractionDigits: 2 });
  const review = featuredReview(data.reviews);
  const countLabel = `${data.count} ${data.count === 1 ? "kundeomtale" : "kundeomtaler"}`;

  return (
    <div className={styles.reviews} data-journey-section="reviews">
      <a href={`${productPath}#produktomtaler`} className={styles.reviewSummary}>
        <span className={styles.stars} aria-hidden="true">
          <span>★★★★★</span>
          <span className={styles.starsFill} style={{ width: `${(Math.max(0, Math.min(5, data.average)) / 5) * 100}%` }}>★★★★★</span>
        </span>
        <span>
          <strong>{average} av 5</strong> · {countLabel}
        </span>
        <span className="sr-only">. Les omtalene på produktsiden.</span>
        <Image src="/logo-judgme.svg" alt="Judge.me" width={1187} height={224} className={styles.reviewLogo} />
      </a>
      {review && (
        <figure className={styles.quote}>
          <blockquote>
            <p>«{review.body}»</p>
          </blockquote>
          <figcaption>
            {review.author} · Bekreftet kjøp
            {review.date && <> · <time dateTime={review.date}>{dateFormat.format(new Date(review.date))}</time></>}
          </figcaption>
        </figure>
      )}
    </div>
  );
}
