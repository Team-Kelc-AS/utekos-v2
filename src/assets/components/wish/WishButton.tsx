"use client";

import { lazy, Suspense, useState } from "react";
import { GiftIcon } from "@/components/utekos-icons/GiftIcon";
import commerceStyles from "@/components/commerce/commerce.module.css";
import styles from "./wish.module.css";

const WishDialog = lazy(() => import("./WishDialog"));

export type WishProduct = {
  handle: string;
  variantId: string;
  title: string;
  variantLabel: string;
};

export function WishButton(product: WishProduct) {
  const [open, setOpen] = useState(false);
  return (
    <div className={styles.entry}>
      <button
        type="button"
        className={`${commerceStyles.secondary} ${styles.trigger}`}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <GiftIcon size={20} />
        Ønsk deg denne
      </button>
      <p className={styles.hint}>Send et hint til den som lurer på hva du ønsker deg</p>
      {open && (
        <Suspense fallback={null}>
          <WishDialog product={product} onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </div>
  );
}
