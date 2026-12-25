"use client";

import { createContext, use, useState, type ReactNode } from "react";
import { MinusIcon } from "@/components/utekos-icons/MinusIcon";
import { PlusIcon } from "@/components/utekos-icons/PlusIcon";
import { useCartState } from "@/lib/cart/client";
import { MAX_QUANTITY_PER_VARIANT, variantQuantity } from "@/lib/cart/limits";
import styles from "./product-quantity.module.css";

type Selection = {
  quantity: number;
  max: number;
  note: string;
  setQuantity: (quantity: number) => void;
};

// Without a provider, for example in product cards, one item is added.
const QuantityContext = createContext<Selection>({
  quantity: 1,
  max: 1,
  note: "",
  setQuantity: () => {},
});
export const useProductQuantity = () => use(QuantityContext);

/** Shares one quantity between the purchase buttons, Klarna and the mobile bar. */
export function ProductQuantityProvider({
  variantId,
  stock,
  separateCart = false,
  children,
}: {
  variantId: string;
  /** Units in stock, or null when the variant is not stock controlled. */
  stock: number | null;
  /** Buy now opens its own cart, so the ordinary cart does not count. */
  separateCart?: boolean;
  children: ReactNode;
}) {
  const { cart } = useCartState();
  const [chosen, setQuantity] = useState(1);
  const inCart = cart && !separateCart ? variantQuantity(cart, variantId) : 0;
  const limit = Math.min(MAX_QUANTITY_PER_VARIANT, stock ?? MAX_QUANTITY_PER_VARIANT);
  // The cart counts too: a rejected addition would count towards the abuse pause.
  const max = Math.max(1, limit - inCart);
  const quantity = Math.min(chosen, max);
  const note = quantity < max ? "" :
    `${limit < MAX_QUANTITY_PER_VARIANT ? `Bare ${limit} på lager` : `Maks ${limit} av samme vare`}${
      inCart ? `. Du har ${inCart} i handlekurven` : ""}.`;
  return (
    <QuantityContext value={{ quantity, max, note, setQuantity }}>
      {children}
    </QuantityContext>
  );
}

export function ProductQuantitySelector() {
  const { pending } = useCartState();
  const { quantity, max, note, setQuantity } = useProductQuantity();
  return (
    <div className={styles.row}>
      <span className={styles.label} aria-hidden="true">Antall</span>
      <div className={styles.control} role="group" aria-label="Antall">
        <button
          type="button"
          aria-label="Reduser antall"
          disabled={pending || quantity <= 1}
          onClick={() => setQuantity(quantity - 1)}
        >
          <MinusIcon size={16} />
        </button>
        <span className={styles.value} aria-live="polite" aria-atomic="true">
          <span className="sr-only">Antall: </span>
          {quantity}
        </span>
        <button
          type="button"
          aria-label="Øk antall"
          disabled={pending || quantity >= max}
          onClick={() => setQuantity(quantity + 1)}
        >
          <PlusIcon size={16} />
        </button>
      </div>
      <p className={styles.note} role="status">{note}</p>
    </div>
  );
}

/** Keeps the mobile bar honest when its button adds more than one. */
export function ProductQuantitySuffix() {
  const { quantity } = useProductQuantity();
  return quantity > 1 ? ` · ${quantity} stk.` : null;
}
