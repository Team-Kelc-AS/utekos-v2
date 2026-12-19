"use client";

import { closeCart, refreshCart, useCartState } from "@/lib/cart/client";
import { useEffect, useRef } from "react";

import Dialog from "./Dialog";
import CartFooter from "./CartFooter";
import CartLineItem from "./CartLineItem";
import CartShippingProgress from "./CartShippingProgress";
import EmptyCartRecommendations from "./EmptyCartRecommendations";
import SmartCartSuggestions from "./SmartCartSuggestions";
import { reportCartView } from "@/lib/cart/tracking";
import styles from "./commerce.module.css";

export default function CartDrawer() {
  const { cart, pending, error, warnings } = useCartState();
  const observed = useRef(false);
  useEffect(() => {
    if (!cart?.commerce || observed.current) return;
    const frame = requestAnimationFrame(() => {
      observed.current = true;
      reportCartView(cart);
    });
    return () => cancelAnimationFrame(frame);
  }, [cart]);
  return (
    <Dialog title="Handlekurven din" onClose={closeCart} drawer className={styles.cartDrawer}>
      <div aria-live="polite" className={styles.cartNotices}>
        {error && (
          <p role="alert" className={styles.message}>
            {error}{" "}
            <button
              onClick={() => {
                void refreshCart();
              }}
            >
              Prøv igjen
            </button>
          </p>
        )}
        {warnings.filter((warning) => !/\bCOMFYFRI\b/i.test(warning)).map((w, i) => (
          <p key={i} className={styles.message}>
            {w}
          </p>
        ))}
      </div>
      {!cart ? (
        <p role="status" className={styles.cartLoading}>Laster handlekurven …</p>
      ) : !cart.lines.length ? (
        <div className={styles.cartBody}>
          <EmptyCartRecommendations pending={pending} />
        </div>
      ) : (
        <>
          <CartShippingProgress cart={cart} />
          <div className={styles.cartBody}>
            <ul className={styles.cartLines} aria-label="Varer i handlekurven">
              {cart.lines.map((line) => (
                <CartLineItem key={line.id} line={line} pending={pending} />
              ))}
            </ul>
            <SmartCartSuggestions cart={cart} pending={pending} />
          </div>
          <CartFooter cart={cart} pending={pending} />
        </>
      )}
    </Dialog>
  );
}
