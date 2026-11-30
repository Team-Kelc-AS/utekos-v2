import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/utekos-icons/ArrowRightIcon";
import { ChooseGiftButton } from "./ChooseGiftButton";
import { GIFT_COPY } from "./copy";
import type { GiftOffer } from "./offers";
import styles from "./campaign.module.css";

function availabilityText(offer: GiftOffer) {
  if (!offer.sizes.length) return offer.purchasable ? "På lager" : "Utsolgt";
  if (!offer.soldOutSizes.length) return "Alle størrelser på lager";
  if (!offer.inStockSizes.length) return "Utsolgt i alle størrelser";
  return `${offer.inStockSizes.join(" og ")} på lager · ${offer.soldOutSizes.join(" og ")} utsolgt`;
}

function availabilityState(offer: GiftOffer) {
  if (!offer.purchasable) return "sold_out";
  return offer.variants.some((v) => v.availability === "in_stock") ? "in_stock" : "backorder";
}

function GiftCard({ offer }: { offer: GiftOffer }) {
  const copy = GIFT_COPY[offer.handle];
  const image = copy.image ?? (offer.image && { src: offer.image.url, width: offer.image.width, height: offer.image.height, alt: offer.image.alt });
  return (
    <article
      className={styles.card}
      aria-labelledby={`gave-${offer.handle}`}
      data-tracking-commerce={JSON.stringify(offer.commerce)}
    >
      <div className={styles.cardStage}>
        {image && (
          <Image
            src={image.src}
            width={image.width}
            height={image.height}
            alt={image.alt}
            sizes="(min-width: 800px) 22vw, 50vw"
          />
        )}
      </div>
      <div className={styles.cardBody}>
        <h3 id={`gave-${offer.handle}`} className={styles.cardTitle}>
          {offer.title}
        </h3>
        <p className={styles.cardLead}>{copy.lead}</p>
        <p className={styles.cardFits}>{copy.fits}</p>
        <ul className={styles.proof}>
          {copy.proof.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <div className={styles.priceRow}>
          <span className={styles.price}>
            {offer.singlePrice ? offer.price : `fra ${offer.price}`}
          </span>
          <span className={styles.stock}>
            <span className={styles.dot} data-state={availabilityState(offer)} aria-hidden />
            {availabilityText(offer)}
          </span>
        </div>
        <div className={styles.cardActions}>
          <ChooseGiftButton
            handle={offer.handle}
            className={styles.btnLight}
            trackingId={`julegaver-velg-${offer.handle}`}
          >
            Velg størrelse
          </ChooseGiftButton>
          <Link href={offer.href} className={styles.btnGhost} prefetch={false}>
            Se produktet
          </Link>
        </div>
      </div>
    </article>
  );
}

export function GiftChooser({ offers }: { offers: GiftOffer[] | null }) {
  const garments = offers?.filter((o) => o.handle !== "utekos-stapper") ?? [];
  const available = garments.filter((o) => o.purchasable);
  const soldOut = garments.filter((o) => !o.purchasable);
  const stapper = offers?.find((o) => o.handle === "utekos-stapper" && o.purchasable);

  return (
    <section
      className={styles.section}
      aria-labelledby="gavevalget-tittel"
      data-tracking-list="julegaver-gavevalg"
      data-tracking-list-name="Julegaver – gavevalg"
    >
      <div className={styles.inner}>
        <div className={styles.choiceHead}>
          <div>
            <span className={styles.kicker}>Gavevalget</span>
            <h2 id="gavevalget-tittel" className={styles.h2}>
              Hvem skal pakke den opp?
            </h2>
          </div>
          <p className={styles.intro}>
            {available.length
              ? `${available.length === 1 ? "Én modell" : `${available.length} modeller`} på lager nå. Alle er unisex${available.every((o) => o.singlePrice) ? ", og prisen er den samme i alle størrelser" : ""}.`
              : "Alle modeller er unisex."}
          </p>
        </div>

        {offers === null ? (
          <p className={styles.fallback}>
            Produktene kunne ikke lastes akkurat nå.{" "}
            <Link href="/produkter" className={styles.textLink}>
              Se alle produkter
            </Link>
          </p>
        ) : (
          <>
            <div className={styles.cards}>
              {available.map((offer) => (
                <GiftCard key={offer.handle} offer={offer} />
              ))}
            </div>
            <div className={styles.extras}>
              {stapper && (
                <article
                  className={styles.mini}
                  aria-labelledby="gave-utekos-stapper"
                  data-tracking-commerce={JSON.stringify(stapper.commerce)}
                >
                  {stapper.image && (
                    <Image
                      src={stapper.image.url}
                      width={stapper.image.width}
                      height={stapper.image.height}
                      alt={stapper.image.alt}
                      sizes="96px"
                    />
                  )}
                  <div>
                    <h3 id="gave-utekos-stapper">
                      {stapper.title} · {stapper.price}
                    </h3>
                    <p>{GIFT_COPY["utekos-stapper"].fits}</p>
                    <div className={styles.miniActions}>
                      <ChooseGiftButton
                        handle="utekos-stapper"
                        className={styles.textLink}
                        trackingId="julegaver-velg-utekos-stapper"
                      >
                        Legg til som ekstra gave
                      </ChooseGiftButton>
                      <Link href={stapper.href} className={styles.textLink} prefetch={false}>
                        Se produktet
                      </Link>
                    </div>
                  </div>
                </article>
              )}
              {soldOut.length > 0 && (
                <div className={styles.soldOut}>
                  <h3>Utsolgt akkurat nå</h3>
                  <p>Disse modellene har ingen varianter på lager i nettbutikken.</p>
                  <ul>
                    {soldOut.map((offer) => (
                      <li key={offer.handle}>
                        <Link href={offer.href} className={styles.textLink} prefetch={false}>
                          {offer.title}
                          <ArrowRightIcon size={16} className={styles.arrow} aria-hidden />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
