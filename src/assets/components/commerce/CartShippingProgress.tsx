"use client";

import type { CSSProperties } from "react";
import { TruckOutlineIcon } from "@/components/utekos-icons/TruckOutlineIcon";
import { shippingStatus } from "@/lib/cart/suggestions";
import type { Cart } from "@/lib/cart/types";
import { formatMoney } from "@/lib/products/money";
import styles from "./commerce.module.css";

// Same threshold rule as before (lib/cart/suggestions); only the presentation changed.
export default function CartShippingProgress({ cart }: { cart: Cart }) {
  const shipping = shippingStatus(cart);
  if (!shipping) return null;
  const remaining = formatMoney({ amount: shipping.remaining.toFixed(2), currencyCode: "NOK" });
  return (
    <section
      className={styles.shipping}
      data-free={shipping.free ? "" : undefined}
      aria-label="Frakt"
    >
      <div className={styles.shippingRow} role="status">
        <span className={styles.shippingBadge} aria-hidden="true">
          {shipping.free ? (
            <svg viewBox="0 0 24 24" width="16" height="16" className={styles.shippingCheck}>
              <path d="M5.5 12.5l4.25 4.25L18.5 8" pathLength={1} />
            </svg>
          ) : (
            <TruckOutlineIcon tone="light" size={16} />
          )}
        </span>
        {shipping.free ? (
          <p className={styles.shippingText}>
            <strong>Gratulerer, du har gratis frakt</strong>
          </p>
        ) : (
          <p className={styles.shippingText}>
            Du er <strong>{remaining}</strong> unna gratis frakt
          </p>
        )}
      </div>
      <div className={styles.shippingMeter} aria-hidden="true">
        <span style={{ "--progress": shipping.progress / 100 } as CSSProperties} />
      </div>
    </section>
  );
}
