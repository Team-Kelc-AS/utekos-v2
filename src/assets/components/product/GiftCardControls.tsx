"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ShareIcon } from "@/components/utekos-icons/ShareIcon";
import styles from "./GiftCardMobile.module.css";

export function CollapsingGiftCard({ children }: { children: ReactNode }) {
  const header = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = header.current;
    const section = node?.parentElement;
    if (!node || !section) return;
    const enabled = matchMedia("(max-width: 767px) and (prefers-reduced-motion: no-preference)");
    let frame = 0;
    let range = 0;
    const update = () => {
      frame = 0;
      // Sticky displacement is exactly the space consumed by the shrinking card.
      const offset = node.getBoundingClientRect().top - section.getBoundingClientRect().top;
      const fold = String(Math.max(0, Math.min(1, offset / range)));
      if (node.style.getPropertyValue("--fold") !== fold) node.style.setProperty("--fold", fold);
    };
    const scroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      window.removeEventListener("scroll", scroll);
      node.style.removeProperty("--fold");
      node.toggleAttribute("data-collapsible", enabled.matches);
      if (!enabled.matches) return;
      range = parseFloat(getComputedStyle(node).marginBottom);
      if (range > 0) {
        update();
        window.addEventListener("scroll", scroll, { passive: true });
      }
    };
    measure();
    enabled.addEventListener("change", measure);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      enabled.removeEventListener("change", measure);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  return (
    <div ref={header} className={styles.header} data-gift-card="">
      {children}
    </div>
  );
}

export function ShareGiftCard({ href, label }: { href: string; label: string }) {
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 3500);
    return () => clearTimeout(timer);
  }, [message]);

  async function share() {
    const url = new URL(href, window.location.origin).href;
    if (navigator.share) {
      try {
        await navigator.share({ title: `Gavekort fra Utekos – ${label}`, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Lenken er kopiert");
    } catch {
      setMessage("Kunne ikke dele. Kopier lenken fra adressefeltet.");
    }
  }
  return (
    <div className={styles.share}>
      <button type="button" aria-label="Del lenke til gavekort" onClick={share}>
        <ShareIcon size={21} />
      </button>
      <span role="status">{message}</span>
    </div>
  );
}
