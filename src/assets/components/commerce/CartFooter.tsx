"use client";

import { checkout } from "@/lib/cart/client";
import { cartSummary } from "@/lib/cart/pricing";
import { shippingStatus } from "@/lib/cart/suggestions";
import type { Cart } from "@/lib/cart/types";
import { formatMoney } from "@/lib/products/money";
import { KlarnaCartCreditPromotion } from "@/assets/components/klarna/KlarnaCartCreditPromotion";
import { KlarnaConnectedCartExpress } from "@/components/klarna/KlarnaConnectedExpress";
import styles from "./commerce.module.css";

export default function CartFooter({ cart, pending }: { cart: Cart; pending: boolean }) {
  if (!cart.lines.length) return null;

  const hasUnavailableLines = cart.lines.some((line) => !line.available);
  const summary = cartSummary(cart);
  const shipping = shippingStatus(cart);
  const saved = summary && Number(summary.saved.amount) > 0 ? summary : null;
  // Display only: the amount after every discount Shopify has applied in the cart.
  const subtotal = formatMoney(summary?.payable ?? cart.subtotal, 2);
  const disabledReason = hasUnavailableLines
    ? "Fjern utsolgte varer fra handlekurven før du går til kassen."
    : undefined;

  return (
    <div className={styles.cartFooter} data-slot="drawer-footer">
      {hasUnavailableLines && (
        <p role="alert" className={styles.checkoutAlert}>
          En eller flere varer i handlekurven er ikke lenger tilgjengelige. Fjern dem før du går til kassen.
        </p>
      )}
      <dl className={styles.receipt}>
        {saved && (
          <div className={styles.receiptRow} data-saving="">
            <dt>
              Du sparer
              {saved.labels.length > 0 && <span className={styles.receiptNote}>{saved.labels.join(" · ")}</span>}
            </dt>
            <dd>−{formatMoney(saved.saved)}</dd>
          </div>
        )}
        {shipping && (
          <div className={styles.receiptRow}>
            <dt>Frakt</dt>
            <dd>{shipping.free ? "Gratis" : "Beregnes i kassen"}</dd>
          </div>
        )}
        <div className={styles.cartTotal}>
          <dt>Delsum</dt>
          <dd>{subtotal}</dd>
        </div>
      </dl>
      <KlarnaCartCreditPromotion total={cart.total} />
      <div className={styles.checkoutActions}>
        <button
          type="button"
          className={styles.checkoutButton}
          disabled={pending || hasUnavailableLines}
          aria-label={disabledReason ?? (pending ? "Behandler bestilling..." : `Gå til kassen med subtotal ${subtotal}`)}
          onClick={() => { void checkout(); }}
        >
          {disabledReason ?? (pending ? "Behandler..." : "Gå til kassen")}
        </button>
        {!cart.requiresStandardCheckout && <KlarnaConnectedCartExpress disabled={hasUnavailableLines || pending} />}
      </div>
    </div>
  );
}
