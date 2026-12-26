"use client";

import {
  changeCart,
  closeCart,
  refreshCart,
  useCartState,
} from "@/lib/cart/client";
import { useEffect, useRef } from "react";

import { DeleteIcon } from "@/components/utekos-icons/DeleteIcon";
import Dialog from "./Dialog";
import CartFooter from "./CartFooter";
import EmptyCartRecommendations from "./EmptyCartRecommendations";
import SmartCartSuggestions from "./SmartCartSuggestions";
import Image from "next/image";
import Link from "next/link";
import { MinusIcon } from "@/components/utekos-icons/MinusIcon";
import { PlusIcon } from "@/components/utekos-icons/PlusIcon";
import { formatMoney } from "@/lib/products/money";
import {
  MAX_QUANTITY_PER_VARIANT,
  variantQuantity,
} from "@/lib/cart/limits";
import { reportCartView } from "@/lib/cart/tracking";
import styles from "./commerce.module.css";

export default function CartDrawer() {
  const dismissed = useRef<(() => void) | undefined>(undefined);
  const { cart, pending, error, warnings, opening } = useCartState();
  const observed = useRef(false);
  useEffect(() => {
    if (!cart?.commerce || observed.current) return;
    const frame = requestAnimationFrame(() => {
      observed.current = true;
      dismissed.current = reportCartView(cart, opening);
    });
    return () => cancelAnimationFrame(frame);
  }, [cart, opening]);
  return (
    <Dialog title="Handlekurven din" onClose={() => { closeCart(); dismissed.current?.(); }} drawer className={styles.cartDrawer}>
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
        <p role="status">Laster handlekurven …</p>
      ) : !cart.lines.length ? (
        <div className={styles.cartBody}>
          <EmptyCartRecommendations pending={pending} />
        </div>
      ) : (
        <>
          <div className={styles.cartBody}>
            <ul className={styles.cartLines}>
              {cart.lines.map((line) => (
                <li key={line.id} className={styles.cartLine}>
                  {line.image && (
                    <Image
                      src={line.image.url}
                      alt={line.image.altText || line.title}
                      width={line.image.width}
                      height={line.image.height}
                      sizes="80px"
                      className={styles.lineImage}
                    />
                  )}
                  <div>
                    <Link
                      href={`/produkter/${line.handle}?variant=${encodeURIComponent(line.variantId)}`}
                      onClick={closeCart}
                    >
                      {line.title}
                    </Link>
                    <p className={styles.muted}>{line.variantTitle}</p>
                    <strong>{formatMoney(line.total)}</strong>
                    {!line.available && <p>Ikke tilgjengelig</p>}
                    {variantQuantity(cart, line.variantId) >= MAX_QUANTITY_PER_VARIANT && (
                      <p className={styles.muted}>
                        Maks {MAX_QUANTITY_PER_VARIANT} av samme vare.{" "}
                        <Link href="/kontaktskjema" onClick={closeCart}>
                          Kontakt oss hvis du trenger flere
                        </Link>
                      </p>
                    )}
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
                                : {
                                    action: "update",
                                    lineId: line.id,
                                    quantity: line.quantity - 1,
                                  },
                            );
                          }}
                        >
                          <MinusIcon tone="orange" size={16} />
                        </button>
                        <span
                          className={styles.quantityValue}
                          aria-live="polite"
                          aria-atomic="true"
                        >
                          <span className="sr-only">Antall: </span>
                          {line.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={pending || variantQuantity(cart, line.variantId) >= MAX_QUANTITY_PER_VARIANT}
                          aria-label={`Øk antall for ${line.title}`}
                          onClick={() => {
                            void changeCart({
                              action: "update",
                              lineId: line.id,
                              quantity: line.quantity + 1,
                            });
                          }}
                        >
                          <PlusIcon tone="orange" size={16} />
                        </button>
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
                        <DeleteIcon tone="orange" size={18} />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className={styles.cartSuggestions}>
            <SmartCartSuggestions cart={cart} pending={pending} />
          </div>
          <CartFooter cart={cart} pending={pending} />
        </>
      )}
    </Dialog>
  );
}
