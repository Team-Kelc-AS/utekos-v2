"use client";

import { changeCart, useCartState } from "@/lib/cart/client";
import type { variantHref } from "@/lib/products/variants";

import { BagOutlineIcon } from "@/components/utekos-icons/BagOutlineIcon";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import styles from "./ProductOverview.module.css";
import { useState } from "react";

export function VariantCardActions({
  handle,
  variantId,
  available,
  title,
  href,
}: {
  handle: string;
  variantId: string;
  available: boolean;
  title: string;
  href: ReturnType<typeof variantHref>;
}) {
  const { pending } = useCartState();
  const [adding, setAdding] = useState(false);
  async function add() {
    setAdding(true);
    try {
      await changeCart({ action: "add", handle, variantId, quantity: 1 });
    } finally {
      setAdding(false);
    }
  }
  if (handle === "utekos-dun" && !available) {
    return (
      <div className={styles.actions}>
        <Button type="button" className={styles.buy} disabled>
          Kommer snart
        </Button>
        <Link href={href} prefetch={false} className={styles.detailLink}>
          Se produkt
        </Link>
      </div>
    );
  }

  return (
    <div className={styles.actions}>
      <Button
        className={styles.buy}
        disabled={!available || pending}
        aria-busy={adding}
        aria-label={
          available
            ? `Legg ${title} i handlekurv`
            : `${title} er utsolgt`
        }
        onClick={() => {
          void add();
        }}
      >
        {adding ? (
          <Loader2 className="size-4 motion-safe:animate-spin" />
        ) : (
          <BagOutlineIcon className={styles.bag} size={16} />
        )}
        <span>
          {adding
            ? "Legger til …"
            : available
              ? "Legg i handlekurv"
              : "Utsolgt"}
        </span>
      </Button>
    </div>
  );
}
