import Link from "next/link";
import { GIFT_COPY } from "./copy";
import type { GiftOffer } from "./offers";
import { PurchaseModule } from "./PurchaseModule";
import type { PurchaseOffer } from "./purchaseModel";
import styles from "./campaign.module.css";

function toPurchaseOffer(offer: GiftOffer): PurchaseOffer {
  const image =
    GIFT_COPY[offer.handle].image ??
    (offer.image && { src: offer.image.url, width: offer.image.width, height: offer.image.height, alt: offer.image.alt });
  return {
    handle: offer.handle,
    title: offer.title,
    href: offer.href,
    price: offer.price,
    singlePrice: offer.singlePrice,
    variants: offer.variants.map((variant) => ({
      id: variant.id,
      size: variant.size,
      color: variant.color,
      price: variant.price,
      compareAt: variant.compareAt,
      availability: variant.availability,
      availabilityLabel: variant.availabilityLabel,
      sizeHint: variant.sizeHint,
    })),
    colors: offer.colors,
    sizeGuide: offer.sizeGuide,
    image: image || null,
  };
}

export function Purchase({ offers }: { offers: GiftOffer[] | null }) {
  const items = (offers ?? []).filter((offer) => offer.purchasable).map(toPurchaseOffer);
  return (
    <section
      className={`${styles.section} ${styles.purchase}`}
      aria-labelledby="kjop-tittel"
    >
      <div className={styles.inner}>
        <div className={styles.choiceHead}>
          <div>
            <span className={styles.kicker}>Kjøpet</span>
            <h2 id="kjop-tittel" className={styles.h2}>
              Kjøp julegaven
            </h2>
          </div>
          <p className={styles.intro}>Velg modell og størrelse. Valget ditt huskes mens du blar på siden.</p>
        </div>
        {items.length ? (
          <PurchaseModule offers={items} />
        ) : (
          <p className={styles.fallback}>
            Vi får ikke hentet lagerstatus akkurat nå.{" "}
            <Link href="/produkter" className={styles.textLink}>
              Se alle produkter
            </Link>
          </p>
        )}
      </div>
    </section>
  );
}
