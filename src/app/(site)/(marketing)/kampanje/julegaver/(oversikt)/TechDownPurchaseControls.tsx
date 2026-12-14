"use client";

import { Fragment, useEffect, useId, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { AddToCart } from "@/components/commerce/AddToCart";
import commerceStyles from "@/components/commerce/commerce.module.css";
import type { CanonicalCommerceValue } from "@/lib/analytics/canonicalCommerceItem";
import { useCartState } from "@/lib/cart/client";
import {
  initialModelChoice,
  isSizeOption,
  modelOptionAvailable,
  modelOptions,
  selectedModelVariant,
  type ModelVariant,
} from "@/lib/catalog/modelPurchase";
import { formatMoney } from "@/lib/products/money";
import { emitStorefrontAction } from "@/lib/tracking/browser-events";
import styles from "./techdown-purchase.module.css";

const CampaignExpress = dynamic(() => import("./CampaignExpress"), {
  ssr: false,
  loading: () => <p role="status">Laster Klarna …</p>,
});

export type PurchaseVariantDetails = {
  /** Samme tekst som produktsiden: «På lager», «Kan bestilles – ikke på lager» eller «Denne varianten er utsolgt». */
  label: string;
  inStock: boolean;
  commerce: CanonicalCommerceValue;
};

type Props = {
  handle: string;
  variants: ModelVariant[];
  details: Record<string, PurchaseVariantDetails>;
  sizeHints: Record<string, string>;
  previewVariantId: string;
  initialPrice: ReactNode;
  reviews: ReactNode;
  sizeGuide: ReactNode;
  children: ReactNode;
};

/**
 * Størrelsen velges alltid aktivt (ingen forhåndsvalg). Valget er vanlige radioknapper,
 * så tastatur og skjermleser fungerer uten egen logikk. Sporingen gjenbruker eksisterende
 * hendelser: variant_select via storefront-action og add_to_cart via handlekurven.
 */
export function TechDownPurchaseControls({
  handle,
  variants,
  details,
  sizeHints,
  previewVariantId,
  initialPrice,
  reviews,
  sizeGuide,
  children,
}: Props) {
  const id = useId();
  const [choice, setChoice] = useState(() => initialModelChoice(variants));
  const [missingChoice, setMissingChoice] = useState(false);
  const { pending } = useCartState();
  const groupRef = useRef<HTMLDivElement>(null);
  const options = modelOptions(variants);
  const fixed = options.filter(option => !isSizeOption(option.name) && option.values.length === 1 && option.values[0] !== "Default Title");
  const choices = options.filter(option => isSizeOption(option.name) || option.values.length > 1);
  const selected = selectedModelVariant(variants, choice);
  const presentation = details[selected?.id ?? previewVariantId];
  const errorId = (index: number) => `${id}-feil-${index}`;
  const firstMissing = choices.findIndex(option => !choice[option.name]);
  const hintId = `${id}-hint`;
  const statusId = `${id}-status`;

  const previousVariant = useRef(selected?.id);
  useEffect(() => {
    const previous = previousVariant.current;
    previousVariant.current = selected?.id;
    if (!selected || selected.id === previous) return;
    const item = presentation.commerce.items[0];
    emitStorefrontAction("utekos:variant-selection-confirmed", {
      interaction_id: crypto.randomUUID(),
      product_id: item.product_id,
      variant_id: selected.id,
      item_id: item.item_id,
      item_variant: item.item_variant ?? selected.id,
      availability: selected.available ? "available" : "unavailable",
    });
  }, [selected, presentation]);

  function choose(name: string, value: string) {
    setChoice(previous => ({ ...previous, [name]: value }));
    setMissingChoice(false);
  }

  function requireChoice() {
    setMissingChoice(true);
    const firstOpen = choices.find(option => !choice[option.name]);
    const input = groupRef.current?.querySelector<HTMLInputElement>(
      `fieldset[data-option="${CSS.escape(firstOpen?.name ?? "")}"] input`,
    );
    input?.focus();
  }

  function tileStatus(name: string, value: string) {
    const variant = selectedModelVariant(variants, { ...choice, [name]: value });
    if (variant) {
      if (!variant.available) return "Utsolgt";
      return details[variant.id]?.inStock ? null : "Bestillingsvare";
    }
    return modelOptionAvailable(variants, choice, name, value) ? null : "Utsolgt";
  }

  const missingLabel = choices.map(option => (isSizeOption(option.name) ? "størrelse" : option.name.toLowerCase())).join(" og ");

  return (
    <div
      ref={groupRef}
      className={styles.controls}
      data-selected-variant={selected?.id}
      data-tracking-commerce={JSON.stringify(presentation.commerce)}
    >
      {/* div, ikke p: kampanjens globale typografi låser alle p-elementer til 1rem. */}
      <div className={styles.priceRow}>
        <div className={styles.price} aria-live="polite" aria-atomic="true">
          {selected ? formatMoney(selected.price) : initialPrice}
        </div>
        {reviews}
      </div>

      {fixed.length > 0 && (
        <p className={styles.fixedOption}>
          {fixed.map((option, index) => (
            <Fragment key={option.name}>
              {index > 0 && " · "}
              {option.name}: <strong>{option.values[0]}</strong>
            </Fragment>
          ))}
        </p>
      )}

      {choices.map((option, index) => {
        const size = isSizeOption(option.name);
        const describedBy = [size ? hintId : null, missingChoice && !choice[option.name] ? errorId(index) : null]
          .filter(Boolean)
          .join(" ") || undefined;
        return (
          <fieldset
            key={option.name}
            className={styles.choiceGroup}
            data-option={option.name}
            disabled={pending}
            aria-describedby={describedBy}
          >
            <legend>{size ? "Velg størrelse" : `Velg ${option.name.toLowerCase()}`}</legend>
            {size && (
              <p id={hintId} className={styles.hint}>
                Velg etter høyden til den som skal ha gaven.
              </p>
            )}
            <div className={size ? styles.sizeGrid : styles.optionGrid}>
              {option.values.map(value => {
                const status = tileStatus(option.name, value);
                return (
                  <label key={value} className={styles.choice} data-status={status ? "limited" : undefined}>
                    <input
                      type="radio"
                      name={`${id}-${option.name}`}
                      value={value}
                      checked={choice[option.name] === value}
                      onChange={() => choose(option.name, value)}
                    />
                    <span className={styles.choiceName}>{value}</span>
                    {size && sizeHints[value] && <span className={styles.choiceHint}>{sizeHints[value]}</span>}
                    {status && <span className={styles.choiceStatus}>{status}</span>}
                  </label>
                );
              })}
            </div>
            {missingChoice && !choice[option.name] && (
              <p id={errorId(index)} className={styles.error} role="alert">
                Velg {missingLabel} før du legger TechDown i handlekurven.
              </p>
            )}
          </fieldset>
        );
      })}

      <div className={styles.sizeGuide} data-tracking-size-guide>{sizeGuide}</div>

      <p id={statusId} className={styles.status} aria-live="polite" aria-atomic="true">
        {selected && (
          <>
            <span className={styles.statusDot} data-in-stock={presentation.inStock || undefined} aria-hidden="true" />
            {presentation.label}
          </>
        )}
      </p>

      <div className={styles.buy}>
        {selected ? (
          <AddToCart handle={handle} variantId={selected.id} available={selected.available} label="Legg i handlekurv" />
        ) : (
          <button
            type="button"
            className={commerceStyles.primary}
            disabled={pending}
            aria-describedby={missingChoice && firstMissing >= 0 ? errorId(firstMissing) : undefined}
            onClick={requireChoice}
          >
            Legg i handlekurv
          </button>
        )}
      </div>

      {selected?.available && presentation.inStock ? (
        <div className={styles.express}>
          <CampaignExpress key={selected.id} handle={handle} variantId={selected.id} />
        </div>
      ) : !selected && <p className={styles.hint}>Velg størrelse for Klarna Express Checkout</p>}

      {children}
    </div>
  );
}
