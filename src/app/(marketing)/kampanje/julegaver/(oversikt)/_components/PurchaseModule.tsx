"use client";

import { useId, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { checkout, openCart, useCartState } from "@/lib/cart/client";
import { OsCaravanSizeGuideDialog } from "@/components/size-guide/os-caravan/OsCaravanSizeGuideDialog";
import { ChristmasReturnWindow } from "./ChristmasReturnWindow";
import { StickyPurchaseBar } from "./StickyPurchaseBar";
import {
  goToPurchase,
  selectModel,
  selectVariant,
  useGiftSelection,
  usePurchaseState,
} from "./selection";
import { addGift, primaryLabel, resolvePurchase, type PurchaseOffer } from "./purchaseModel";
import styles from "./campaign.module.css";

const swatches: Record<string, string> = {
  Havdyp: "#1f2b45",
  Fjellnatt: "#1d2433",
  Vargnatt: "#2a2a30",
  "Fjellblå": "#33456b",
};

/** Shows the cart API's own Norwegian message; hides browser network errors. */
function cartMessage(error: string | null) {
  if (!error || /fetch|network|load failed|abort/i.test(error)) return null;
  return `${error} Varen er ikke lagt til. Prøv igjen, eller velg en annen størrelse.`;
}

export function PurchaseModule({ offers }: { offers: PurchaseOffer[] }) {
  const selection = useGiftSelection();
  const { offer, variant, sizeless } = resolvePurchase(offers, selection);
  const cart = useCartState();
  const state = usePurchaseState(variant?.id ?? null);
  // The prompt belongs to the model it was raised for and clears on a choice.
  const [attention, setAttention] = useState<string | null>(null);
  const needsSize = attention === offer.handle && !variant;
  const [color, setColor] = useState<string | null>(null);
  const statusId = useId();
  const activeColor = variant?.color ?? (color && offer.colors.includes(color) ? color : offer.colors[0] ?? null);
  const sizeVariants = offer.variants.filter((item) => !activeColor || item.color === activeColor);

  function chooseSize(variantId: string) {
    selectVariant(offer.handle, variantId);
  }

  function chooseColor(value: string) {
    setColor(value);
    const sameSize = offer.variants.find((item) => item.color === value && item.size === variant?.size);
    selectVariant(offer.handle, sameSize?.id ?? null);
  }

  async function primary() {
    if (!variant) {
      setAttention(offer.handle);
      goToPurchase("size");
      return;
    }
    if (variant.availability === "sold_out" || state === "adding" || cart.pending) return;
    await addGift(offer.handle, variant.id);
  }

  const disabled = !!variant && (variant.availability === "sold_out" || state === "adding" || cart.pending);
  const price = variant?.price ?? offer.price;
  const compare = variant?.compareAt;

  return (
    <>
      <div className={styles.buy}>
        <div className={styles.buyStage}>
          {offer.image && (
            <Image
              key={offer.handle}
              src={offer.image.src}
              width={offer.image.width}
              height={offer.image.height}
              alt={offer.image.alt}
              sizes="(min-width: 960px) 30vw, 60vw"
            />
          )}
        </div>

        <div className={styles.buyForm}>
          <fieldset className={styles.field} data-gift-model>
            <legend>Modell</legend>
            <div className={styles.chips} data-count={offers.length}>
              {offers.map((item) => (
                <label key={item.handle} className={styles.chip}>
                  <input
                    type="radio"
                    name="julegave-modell"
                    value={item.handle}
                    checked={item.handle === offer.handle}
                    onChange={() => selectModel(item.handle)}
                    data-tracking-cta={`julegaver-kjop-modell-${item.handle}`}
                    data-tracking-destination="/kampanje/julegaver"
                  />
                  <span className={styles.chipLabel}>{item.title}</span>
                  <span className={styles.chipMeta}>{item.singlePrice ? item.price : `fra ${item.price}`}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className={styles.buyHead}>
            <h3 className={styles.buyTitle}>{offer.title}</h3>
            <p className={styles.buyPrice} aria-live="polite">
              {price}
              {compare && <del>{compare}</del>}
            </p>
          </div>

          {offer.colors.length > 0 &&
            (offer.colors.length === 1 ? (
              <p className={styles.field}>
                <span className={styles.colorValue}>
                  <span className={styles.swatch} style={{ background: swatches[offer.colors[0]] ?? "#555" }} aria-hidden />
                  Farge: {offer.colors[0]}
                </span>
              </p>
            ) : (
              <fieldset className={styles.field}>
                <legend>
                  Farge <b>{activeColor}</b>
                </legend>
                <div className={styles.chips}>
                  {offer.colors.map((value) => (
                    <label key={value} className={styles.chip}>
                      <input
                        type="radio"
                        name={`julegave-farge-${offer.handle}`}
                        value={value}
                        checked={value === activeColor}
                        onChange={() => chooseColor(value)}
                      />
                      <span className={styles.colorValue}>
                        <span className={styles.swatch} style={{ background: swatches[value] ?? "#555" }} aria-hidden />
                        {value}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}

          {sizeless ? (
            <p className={styles.fieldNote}>Én størrelse.</p>
          ) : (
            <fieldset
              className={styles.field}
              data-gift-size
              aria-describedby={needsSize ? `${statusId}-size` : undefined}
            >
              <legend>
                Størrelse {variant?.size ? <b>{variant.size}</b> : <span>Ikke valgt</span>}
              </legend>
              <div className={styles.chips}>
                {sizeVariants.map((item) => (
                  <label key={item.id} className={styles.chip} data-state={item.availability}>
                    <input
                      type="radio"
                      name={`julegave-storrelse-${offer.handle}`}
                      value={item.id}
                      checked={item.id === variant?.id}
                      onChange={() => chooseSize(item.id)}
                    />
                    <span className={styles.chipLabel}>
                      {item.size}
                      {item.availability === "sold_out" && <span className={styles.srOnly}> – utsolgt</span>}
                    </span>
                    <span className={styles.chipMeta}>
                      {item.availability === "sold_out"
                        ? "Utsolgt"
                        : item.availability === "backorder"
                          ? "Bestillingsvare"
                          : (item.sizeHint ?? "På lager")}
                    </span>
                  </label>
                ))}
              </div>
              {needsSize && (
                <p id={`${statusId}-size`} className={styles.fieldNote} data-tone="attention" role="alert">
                  Velg en størrelse først.
                </p>
              )}
            </fieldset>
          )}

          {offer.sizeGuide && (
            <div className={styles.guideRow} data-tracking-size-guide>
              <OsCaravanSizeGuideDialog
                content={offer.sizeGuide}
                trackingData={{ product_handle: offer.handle, placement: "julegaver-kjop" }}
                triggerClassName={styles.btnGhost}
              />
              <span className={styles.fieldNote} style={{ marginTop: 0 }}>
                Gratis størrelsesbytte i samme modell og farge.
              </span>
            </div>
          )}

          <p className={styles.status} id={statusId} aria-live="polite">
            {variant ? (
              <>
                <span className={styles.dot} data-state={variant.availability} aria-hidden />
                {variant.availabilityLabel}
                {variant.availability === "backorder" && ". Vi kan ikke love levering før jul."}
              </>
            ) : (
              <span style={{ color: "var(--muted)" }}>Velg størrelse for å se lagerstatus.</span>
            )}
          </p>

          <div className={styles.ctaRow}>
            <button
              type="button"
              className={styles.btnPrimary}
              onClick={() => void primary()}
              aria-disabled={disabled || undefined}
              aria-busy={state === "adding" || undefined}
              aria-describedby={statusId}
              data-journey-section="purchase_button"
            >
              {state === "adding" && <span className={styles.spinner} aria-hidden />}
              {primaryLabel(variant, state)}
            </button>

            {state === "added" && variant && (
              <div className={styles.feedback} data-tone="success" role="status">
                <p>
                  <strong>Lagt i handlekurven:</strong> {offer.title}
                  {variant.size ? `, ${variant.size}` : ""}.
                </p>
                <div className={styles.feedbackActions}>
                  <button type="button" className={styles.btnGhost} onClick={() => openCart()}>
                    Se handlekurven
                  </button>
                  <button type="button" className={styles.btnLight} onClick={() => void checkout()} disabled={cart.pending}>
                    Gå til kassen
                  </button>
                </div>
              </div>
            )}

            {state === "failed" && (
              <div className={styles.feedback} data-tone="error" role="alert">
                <p>
                  {cartMessage(cart.error) ??
                    "Vi fikk ikke kontakt med handlekurven, og varen er ikke lagt til. Sjekk nettforbindelsen og prøv igjen."}
                </p>
              </div>
            )}
          </div>

          <ul className={styles.assurances}>
            <li>Gratis frakt fra 999 kr · sendes samme dag ved bestilling før kl. 14 på virkedager</li>
            <ChristmasReturnWindow>
              <li>30 dagers returfrist for julekjøp gjort til og med 24. desember</li>
            </ChristmasReturnWindow>
            <li>
              <Link href={offer.href} prefetch={false}>
                Alt om {offer.title}
              </Link>{" "}
              ·{" "}
              <Link href="/frakt-og-retur" prefetch={false}>
                Frakt og retur
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <StickyPurchaseBar offers={offers} onPrimary={primary} />
    </>
  );
}
