import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { OsCaravanSizeGuideDialog } from "@/components/size-guide/os-caravan/OsCaravanSizeGuideDialog";
import { christmasReturnPolicy } from "@/lib/commerce/returnPolicy";
import { TECH_DOWN_PUBLIC_SIZE_DEFINITIONS as TECH_DOWN_SIZES } from "@/lib/products/techDownSizes";
import { CampaignReviews } from "./CampaignReviews";
import { ChristmasReturnWindow } from "./ChristmasReturnWindow";
import type { GiftOffer } from "./offers";
import styles from "./campaign.module.css";

/*
 * Every answer restates a documented source, checked 30.11.2026:
 * shipping and exchange: /frakt-og-retur (commit 4cbedeb, 06.11.2026);
 * Christmas returns: src/lib/commerce/returnPolicy.ts;
 * fit: src/lib/products/techDownSizes.ts and src/lib/products/content.ts.
 * No Christmas delivery deadline or gift wrapping is documented for 2026.
 */
export function SizeGuideButtons({ offers }: { offers: GiftOffer[] | null }) {
  const guides = (offers ?? []).filter((offer) => offer.purchasable && offer.sizeGuide);
  if (!guides.length) return null;
  return (
    <div className={styles.guideRow} data-tracking-size-guide>
      {guides.map((offer) => (
        <div key={offer.handle} role="group" aria-label={offer.title} className={styles.guideItem}>
          <span className={styles.guideName} aria-hidden>
            {offer.title}
          </span>
          <OsCaravanSizeGuideDialog
            content={offer.sizeGuide!}
            trackingData={{ product_handle: offer.handle, placement: "julegaver-trygghet" }}
            triggerClassName={styles.btnGhost}
          />
        </div>
      ))}
    </div>
  );
}

export function OfferReviews({ offers }: { offers: GiftOffer[] | null }) {
  const targets = (offers ?? [])
    .filter((offer) => offer.purchasable && offer.handle !== "utekos-stapper")
    .map(({ productId, title, href }) => ({ productId, title, href }));
  if (!targets.length) return null;
  return (
    <Suspense fallback={null}>
      <CampaignReviews products={targets} />
    </Suspense>
  );
}

/** Static answers; only the size-guide buttons and reviews arrive with data. */
export function Assurance({ guides, reviews }: { guides?: ReactNode; reviews?: ReactNode }) {
  return (
    <section
      id="trygghet"
      className={styles.section}
      aria-labelledby="trygghet-tittel"
      data-journey-section="faq"
    >
      <div className={`${styles.inner} ${styles.assure}`}>
        <div>
          <span className={styles.kicker}>Tryggheten</span>
          <h2 id="trygghet-tittel" className={styles.h2}>
            Det du lurer på før du gir den bort
          </h2>
          <div className={styles.faq}>
            <details name="julegaver-faq" open>
              <summary>Riktig størrelse og passform</summary>
              <div className={styles.faqBody}>
                <p>Alle modellene er unisex. Utekos TechDown™ velges etter høyde:</p>
                <table className={styles.heights}>
                  <caption className={styles.srOnly}>Høydeveiledning for Utekos TechDown™</caption>
                  <thead>
                    <tr>
                      <th scope="col">Størrelse</th>
                      <th scope="col">Høyde</th>
                    </tr>
                  </thead>
                  <tbody>
                    {TECH_DOWN_SIZES.map((size) => (
                      <tr key={size.size}>
                        <td>{size.size}</td>
                        <td>{size.heightGuide}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p>
                  Comfyrobe™ har en romslig passform med plass til tykke lag under. Usikker? Gratis størrelsesbytte gjelder
                  samme modell og farge.
                </p>
                {guides}
                <p>
                  <Link href="/handlehjelp/storrelsesguide" prefetch={false}>
                    Se hele størrelsesguiden
                  </Link>
                </p>
              </div>
            </details>
            <details name="julegaver-faq">
              <summary>Frakt og levering</summary>
              <div className={styles.faqBody}>
                <p>Frakten koster 99 kr. Fra 999 kr er ordinær frakt gratis, og du ser beløpet i kassen før du betaler.</p>
                <p>
                  Bestiller du innen kl. 14.00 på en virkedag, sendes pakken samme dag fra lageret vårt i Bergen med
                  PostNord. Normal leveringstid er 1–4 virkedager etter at PostNord har hentet pakken (mandag–lørdag).
                  Til Nord-Norge bør du beregne 1–2 dager ekstra.
                </p>
                <p>
                  <Link href="/frakt-og-retur#frakt-og-levering" prefetch={false}>
                    Les mer om frakt og levering
                  </Link>
                </p>
              </div>
            </details>
            <details name="julegaver-faq">
              <summary>Retur og bytte</summary>
              <div className={styles.faqBody}>
                <ChristmasReturnWindow
                  fallback={<p>Du har 14 kalenderdagers angrerett fra dagen etter at du mottok varen.</p>}
                >
                  <p>{christmasReturnPolicy.description}</p>
                </ChristmasReturnWindow>
                <p>
                  Gratis størrelsesbytte gjelder samme modell og farge. Kontakt oss innen 14 kalenderdager fra du mottok
                  bestillingen, så ordner og betaler vi returfrakten for byttet.
                </p>
                <p>
                  <Link href="/frakt-og-retur#slik-returnerer-du" prefetch={false}>
                    Slik returnerer du
                  </Link>{" "}
                  ·{" "}
                  <Link href="/frakt-og-retur#storrelsesbytte" prefetch={false}>
                    Slik bytter du størrelse
                  </Link>
                </p>
              </div>
            </details>
          </div>
        </div>

        <div className={styles.aside}>
          {reviews}
          <section className={styles.panel} aria-labelledby="julegaver-kundeservice">
            <h3 id="julegaver-kundeservice">Spør oss før du bestiller</h3>
            <p>Lurer du på størrelse eller hvilken modell som passer? Kundeservice svarer deg.</p>
            <ul className={styles.contactList}>
              <li>
                <a href="mailto:kundeservice@utekos.no" className={styles.textLink}>
                  kundeservice@utekos.no
                </a>
              </li>
              <li>
                <a href="tel:+4740216343" className={styles.textLink}>
                  40 21 63 43
                </a>
              </li>
              <li>
                <Link href="/kontaktskjema" className={styles.textLink} prefetch={false}>
                  Kontaktskjema
                </Link>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </section>
  );
}
