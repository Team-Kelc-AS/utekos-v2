"use client";

import type { Route } from "next";
import Image from "next/image";
import Link from "next/link";
import { DeleteOutlineIcon } from "@/components/utekos-icons/DeleteOutlineIcon";
import { MinusIcon } from "@/components/utekos-icons/MinusIcon";
import { PlusIcon } from "@/components/utekos-icons/PlusIcon";
import { changeCart, closeCart } from "@/lib/cart/client";
import { cartDisplayImage } from "@/lib/cart/display-image";
import { formatPercentOff, linePricing } from "@/lib/cart/pricing";
import type { CartLine } from "@/lib/cart/types";
import { formatMoney } from "@/lib/products/money";
import styles from "./commerce.module.css";

export default function CartLineItem({ line, pending }: { line: CartLine; pending: boolean }) {
  const image = cartDisplayImage(line.variantId, line.image);
  const pricing = linePricing(line);
  const href = `/produkter/${line.handle}?variant=${encodeURIComponent(line.variantId)}` as Route;
  return (
    <li className={styles.cartLine} data-discounted={pricing.percent ? "" : undefined}>
      <Link href={href} onClick={closeCart} className={styles.lineMedia} tabIndex={-1} aria-hidden="true">
        {image && (
          <Image
            src={image.url}
            alt=""
            width={image.width}
            height={image.height}
            sizes="(max-width: 448px) 24vw, 96px"
            className={styles.lineImage}
          />
        )}
      </Link>
      <div className={styles.lineBody}>
        <div className={styles.lineHead}>
          <div className={styles.lineIdentity}>
            <Link href={href} onClick={closeCart} className={styles.lineTitle}>
              {line.title}
            </Link>
            <p className={styles.lineVariant}>{line.variantTitle}</p>
          </div>
          <button
            type="button"
            className={styles.removeLine}
            disabled={pending}
            onClick={() => {
              void changeCart({ action: "remove", lineId: line.id });
            }}
            aria-label={`Fjern ${line.title}`}
          >
            <DeleteOutlineIcon tone="light" size={18} />
          </button>
        </div>
        {pricing.percent && (
          <p className={styles.lineOffer}>
            <span className={styles.percentPill} aria-hidden="true">{formatPercentOff(pricing.percent)}</span>
            <span className="sr-only">{pricing.percent} prosent rabatt</span>
            {pricing.labels.length > 0 && <span className={styles.offerLabel}>{pricing.labels.join(" · ")}</span>}
          </p>
        )}
        {!line.available && <p className={styles.lineUnavailable}>Ikke tilgjengelig</p>}
        <div className={styles.lineActions}>
          <div
            className={styles.quantityControl}
            role="group"
            aria-label={`Antall ${line.title}, ${line.variantTitle}`}
            aria-busy={pending}
          >
            <button
              type="button"
              disabled={pending || line.quantity < 1}
              aria-label={`Reduser antall for ${line.title}`}
              onClick={() => {
                void changeCart(
                  line.quantity === 1
                    ? { action: "remove", lineId: line.id }
                    : { action: "update", lineId: line.id, quantity: line.quantity - 1 },
                );
              }}
            >
              <MinusIcon tone="light" size={14} />
            </button>
            <span className={styles.quantityValue} aria-live="polite" aria-atomic="true">
              <span className="sr-only">Antall: </span>
              {line.quantity}
            </span>
            <button
              type="button"
              disabled={pending || line.quantity >= 99}
              aria-label={`Øk antall for ${line.title}`}
              onClick={() => {
                void changeCart({ action: "update", lineId: line.id, quantity: line.quantity + 1 });
              }}
            >
              <PlusIcon tone="light" size={14} />
            </button>
          </div>
          <p className={styles.linePrice}>
            {pricing.before && (
              <>
                <span className="sr-only">Før </span>
                <s className={styles.priceBefore}>{formatMoney(pricing.before)}</s>
                <span className="sr-only">, nå </span>
              </>
            )}
            <strong className={styles.priceNow}>{formatMoney(line.total)}</strong>
          </p>
        </div>
      </div>
    </li>
  );
}
