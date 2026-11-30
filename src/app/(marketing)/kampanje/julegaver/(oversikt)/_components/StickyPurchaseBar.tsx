"use client";

import { useEffect, useState } from "react";
import { openCart, useCartState } from "@/lib/cart/client";
import { goToPurchase, useGiftSelection, usePurchaseState } from "./selection";
import { primaryLabel, resolvePurchase, type PurchaseOffer } from "./purchaseModel";
import styles from "./campaign.module.css";

// Dialogs (native and Base UI) and consent interfaces that may render at the
// bottom of the screen. The bar yields to any of them while they are visible.
const OVERLAY_SELECTOR = [
  "dialog[open]",
  "[role='dialog']",
  "[role='alertdialog']",
  "#CybotCookiebotDialog",
  "#usercentrics-root",
  "#onetrust-banner-sdk",
  ".cky-consent-container",
  "[data-consent-banner]",
  "[aria-label*='samtykke' i]",
  "[aria-label*='informasjonskapsler' i]",
].join(",");

function visibleElement(selector: string) {
  return [...document.querySelectorAll<HTMLElement>(selector)].some((element) => {
    if (element.closest("[data-gift-bar]")) return false;
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return rect.width > 0 && rect.height > 0 && style.visibility !== "hidden" && style.display !== "none";
  });
}

/**
 * Mobile purchase bar. Shown only after the hero has scrolled away and hidden
 * while the purchase module or footer is visible, while any modal dialog or
 * the cart is open, and while a consent interface is on screen.
 */
export function StickyPurchaseBar({ offers, onPrimary }: { offers: PurchaseOffer[]; onPrimary: () => Promise<void> }) {
  const selection = useGiftSelection();
  const { offer, variant } = resolvePurchase(offers, selection);
  const state = usePurchaseState(variant?.id ?? null);
  const cart = useCartState();
  const [inView, setInView] = useState({ hero: true, purchase: false, footer: false });
  const [overlay, setOverlay] = useState(false);

  useEffect(() => {
    const hero = document.querySelector('[data-journey-section="hero"]');
    const purchase = document.getElementById("kjop");
    const footer = document.querySelector("body > footer, footer");
    const targets = new Map<Element, "hero" | "purchase" | "footer">();
    if (hero) targets.set(hero, "hero");
    if (purchase) targets.set(purchase, "purchase");
    if (footer) targets.set(footer, "footer");
    const observer = new IntersectionObserver((entries) => {
      setInView((previous) => {
        const next = { ...previous };
        for (const entry of entries) {
          const key = targets.get(entry.target);
          if (key) next[key] = entry.isIntersecting;
        }
        return next;
      });
    });
    targets.forEach((_, element) => observer.observe(element));

    let frame = 0;
    const check = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        setOverlay(visibleElement(OVERLAY_SELECTOR));
      });
    };
    const mutations = new MutationObserver(check);
    mutations.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["open", "style", "class", "hidden"] });
    check();
    return () => {
      observer.disconnect();
      mutations.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  const visible = !inView.hero && !inView.purchase && !inView.footer && !overlay && !cart.open;
  const needsChoice = !variant || variant.availability === "sold_out";

  return (
    <aside
      className={styles.bar}
      data-gift-bar
      data-visible={visible ? "" : undefined}
      aria-label="Kjøp julegaven"
      aria-hidden={!visible}
      inert={!visible}
    >
      <div className={styles.barText}>
        <strong>{offer.title}</strong>
        <span>
          {variant?.size ? `${variant.size} · ` : variant ? "" : "Størrelse ikke valgt · "}
          {variant?.price ?? offer.price}
        </span>
      </div>
      <button
        type="button"
        className={styles.btnPrimary}
        aria-disabled={state === "adding" || cart.pending || undefined}
        data-tracking-cta="julegaver-mobil-kjop"
        data-tracking-destination="/kampanje/julegaver"
        onClick={() => {
          if (needsChoice) return goToPurchase("size");
          if (state === "added") return openCart();
          void onPrimary();
        }}
      >
        {state === "added" ? "Se handlekurven" : needsChoice ? "Velg størrelse" : primaryLabel(variant, state)}
      </button>
    </aside>
  );
}
