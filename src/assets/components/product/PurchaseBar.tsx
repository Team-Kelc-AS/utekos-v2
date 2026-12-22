"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./product.module.css";

export function PurchaseBar({ contextual, children }: { contextual: boolean; children: ReactNode }) {
  const bar = useRef<HTMLElement>(null);
  const [pastActions, setPastActions] = useState(false);

  useEffect(() => {
    if (!contextual) return;
    const actions = bar.current?.closest("main")?.querySelector(`.${styles.purchaseActions}`);
    if (!actions) return;
    // Include the area below the fold so a jump past the buttons also crosses the observer boundary.
    const observer = new IntersectionObserver(([entry]) => {
      setPastActions(!entry.isIntersecting && entry.boundingClientRect.bottom <= 64);
    }, { rootMargin: "-64px 0px 200% 0px" });
    observer.observe(actions);
    return () => observer.disconnect();
  }, [contextual]);

  return (
    <aside ref={bar} className={styles.sticky} aria-label="Kjøp valgt variant"
      hidden={contextual && !pastActions}>
      {children}
    </aside>
  );
}
