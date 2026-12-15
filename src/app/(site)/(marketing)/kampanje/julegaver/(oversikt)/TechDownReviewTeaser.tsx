import "server-only";

import Image from "next/image";
import { getJudgeMePreview } from "@/lib/products/judgeme";
import styles from "./techdown-purchase.module.css";

export function TechDownReviewTeaser({ productId }: { productId: string }) {
  const rating = getJudgeMePreview(productId);

  return (
    <a href="#kundeomtaler" className={styles.reviewSummary}>
      {rating && rating.count > 0 && (
        <>
          <span className={styles.stars} aria-hidden="true">
            <span>★★★★★</span>
            <span className={styles.starsFill} style={{ width: `${rating.average / 5 * 100}%` }}>★★★★★</span>
          </span>
          <span>
            <strong>{rating.average.toLocaleString("nb-NO", { maximumFractionDigits: 2 })} av 5</strong>
            {" · "}
            {rating.count} {rating.count === 1 ? "kundeomtale" : "kundeomtaler"}
          </span>
        </>
      )}
      <Image src="/logo-judgme.svg" alt="Judge.me" width={1187} height={224} className={styles.reviewLogo} />
      <span className="sr-only">Les kundeomtalene</span>
    </a>
  );
}
