"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ApparelIcon } from "@/components/utekos-icons/ApparelIcon";
import { BagIcon } from "@/components/utekos-icons/BagIcon";
import { HomeIcon } from "@/components/utekos-icons/HomeIcon";
import { WhiteGiftIcon } from "@/components/utekos-icons/WhiteGiftIcon";
import { openCart, useCartState } from "@/lib/cart/client";
import styles from "./MobileTabBar.module.css";

export function MobileTabBar() {
  const pathname = usePathname();
  const { cart } = useCartState();
  const [minimized, setMinimized] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    lastY.current = window.scrollY;
    const handleScroll = () => {
      const y = window.scrollY;
      const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (y < 48 || maxY - y < 96) {
        setMinimized(false);
      } else if (y - lastY.current > 18) {
        setMinimized(true);
      } else if (lastY.current - y > 10) {
        setMinimized(false);
      }
      lastY.current = y;
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Prøverommet fyller skjermen og har egne knapper nederst.
  if (pathname === "/produkter/utekos-techdown" || pathname === "/fittingroom/visning") return null;

  const quantity = cart?.totalQuantity ?? 0;
  const isHome = pathname === "/";
  const isGifts = pathname.startsWith("/kampanje/julegaver");
  const isProducts = pathname.startsWith("/produkter");

  return (
    <>
      <nav
        aria-label="Hurtignavigasjon for mobil"
        className={styles.dock}
        data-minimized={minimized ? "true" : undefined}
      >
        <div className={styles.pillGroup}>
          <Link
            href="/"
            prefetch={false}
            aria-current={isHome ? "page" : undefined}
            className={styles.tabItem}
          >
            <HomeIcon size={20} />
            <span>Hjem</span>
          </Link>
          <Link
            href="/produkter"
            prefetch={false}
            aria-current={isProducts ? "page" : undefined}
            className={styles.tabItem}
          >
            <ApparelIcon size={20} />
            <span>Utvalg</span>
          </Link>
          <Link
            href="/kampanje/julegaver"
            prefetch={false}
            aria-current={isGifts ? "page" : undefined}
            className={styles.tabItem}
          >
            <WhiteGiftIcon size={20} />
            <span>Julegaver</span>
          </Link>
          <button
            type="button"
            className={styles.tabItem}
            aria-label={`Handlekurv${quantity ? `, ${quantity} varer` : ""}`}
            aria-haspopup="dialog"
            onClick={openCart}
          >
            <span className={styles.cartWrap}>
              <BagIcon size={20} />
              {quantity > 0 && <span className={styles.cartBadge}>{quantity}</span>}
            </span>
            <span>Kurv</span>
          </button>
        </div>
      </nav>
      <div className={styles.edgeMask} aria-hidden="true" />
    </>
  );
}
