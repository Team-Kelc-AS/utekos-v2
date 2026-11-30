import "server-only";

import Link from "next/link";
import type { Route } from "next";
import { io } from "next/dist/server/request/io";
import { unstable_rethrow } from "next/dist/client/components/unstable-rethrow";
import { getJudgeMePreview } from "@/lib/products/judgeme";
import styles from "./campaign.module.css";

type ReviewTarget = { productId: string; title: string; href: string };

const dateFormat = new Intl.DateTimeFormat("nb-NO", { dateStyle: "long", timeZone: "Europe/Oslo" });

/**
 * Judge.me reviews per product. Each score and quote stays attached to its
 * own product; nothing is merged into a campaign-wide rating.
 */
export async function CampaignReviews({ products }: { products: ReviewTarget[] }) {
  // Review previews may fall back to a seconds cache; resolve at request time.
  await io();
  const results = await Promise.all(
    products.map(async (product) => {
      try {
        return { product, data: await getJudgeMePreview(product.productId, 3) };
      } catch (error) {
        unstable_rethrow(error);
        return { product, data: null };
      }
    }),
  );
  const rows = results.filter((row) => row.data && row.data.count > 0);
  if (!rows.length) return null;

  return (
    <section className={styles.panel} aria-labelledby="julegaver-omtaler" data-journey-section="reviews">
      <h3 id="julegaver-omtaler">Kundeomtaler fra Judge.me</h3>
      {rows.map(({ product, data }) => {
        const review = data!.reviews.find((item) => item.body) ?? null;
        return (
          <div key={product.productId} className={styles.reviewRow}>
            <Link href={`${product.href}#produktomtaler` as Route} className={styles.textLink} prefetch={false}>
              {product.title}
            </Link>
            <span className={styles.reviewScore}>
              {data!.average.toLocaleString("nb-NO", { maximumFractionDigits: 1 })} av 5
              <span style={{ fontSize: 15, fontWeight: 500, color: "var(--muted)" }}>
                {" "}
                · {data!.count} {data!.count === 1 ? "omtale" : "omtaler"}
              </span>
            </span>
            {review && (
              <blockquote className={styles.reviewQuote}>
                «{review.body.length > 220 ? `${review.body.slice(0, 217).trimEnd()} …` : review.body}»
                <footer style={{ marginTop: 4, color: "var(--muted)", fontSize: 14 }}>
                  {review.author}
                  {review.verified ? " · Bekreftet kjøp" : ""}
                  {review.date ? ` · ${dateFormat.format(new Date(review.date))}` : ""}
                </footer>
              </blockquote>
            )}
          </div>
        );
      })}
      <p style={{ fontSize: 14 }}>Nyeste omtale vises for hvert produkt.</p>
    </section>
  );
}
