"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowUpRight, ChevronRight, Heart } from "lucide-react";
import type { variantHref } from "@/lib/products/variants";
import { addWishlistItem, readWishlistState } from "@/lib/wishlist/wishlistStore";
import { CardQueue, type CardDecision } from "./CardQueue";
import buttons from "./card-queue.module.css";
import styles from "./utekos-card-queue.module.css";

export type QueueItem = {
  id: string;
  productId: string;
  handle: string;
  title: string;
  label: string;
  price: string;
  href: ReturnType<typeof variantHref>;
  image?: { url: string; alt: string };
  available: boolean;
};

function subscribeWishlist(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener("utekos:wishlist", notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener("utekos:wishlist", notify);
  };
}

function subscribeUrl(notify: () => void) {
  window.addEventListener("popstate", notify);
  return () => window.removeEventListener("popstate", notify);
}

const shortId = (id: string) => id.slice(id.lastIndexOf("/") + 1);
const empty = () => "";
const localIds = () => readWishlistState().entries.map(({ variantId }) => shortId(variantId)).join(",");
const sharedIds = () => new URLSearchParams(window.location.search).get("onsker") ?? "";

export function UtekosCardQueue({ items, deck }: { items: QueueItem[]; deck: QueueItem[] }) {
  const [showWishes, setShowWishes] = useState(false);
  const [notice, setNotice] = useState("");
  const [copyLink, setCopyLink] = useState("");
  const focus = useRef<HTMLHeadingElement>(null);
  const personal = useSyncExternalStore(subscribeWishlist, localIds, empty);
  const shared = useSyncExternalStore(subscribeUrl, sharedIds, empty);
  const catalog = new Map(items.map((item) => [shortId(item.id), item]));
  const saved = resolve(personal);
  const viewingWishes = Boolean(shared) || showWishes;
  const wishlist = shared ? resolve(shared) : saved;

  function resolve(ids: string) {
    return [...new Set(ids.split(","))].flatMap((id) => {
      const item = catalog.get(id);
      return item ? [item] : [];
    });
  }

  function moveFocus() {
    requestAnimationFrame(() => focus.current?.focus({ preventScroll: true }));
  }

  function choose(item: QueueItem, choice: CardDecision) {
    setNotice("");
    if (choice === "approve") {
      const saved = addWishlistItem({ productId: item.productId, productHandle: item.handle, variantId: item.id });
      if (!saved) {
        setNotice("Kunne ikke lagre ønsket. Prøv igjen.");
        return false;
      }
      window.dispatchEvent(new Event("utekos:wishlist"));
    }
  }

  function toggleWishes() {
    if (shared) {
      const url = new URL(window.location.href);
      url.searchParams.delete("onsker");
      window.history.replaceState(null, "", url);
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
    setShowWishes(!viewingWishes);
    setNotice("");
    setCopyLink("");
    moveFocus();
  }

  async function share() {
    const url = new URL(window.location.href);
    url.searchParams.set("onsker", wishlist.map(({ id }) => shortId(id)).join(","));
    setNotice("");
    if (navigator.share) {
      try {
        await navigator.share({ title: "Ønskeliste fra Utekos", url: url.href });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url.href);
      setNotice("Lenken er kopiert.");
    } catch {
      setCopyLink(url.href);
    }
  }

  return (
    <>
      <h1 className="sr-only">Finn din Utekos</h1>
      <div className={styles.toolbar}>
        <span className={styles.brand}>
          <Image src="/images/card-queue-app-icon.png" width={28} height={28} alt="Utekos" />
        </span>
        {viewingWishes || saved.length > 0 ? (
          <button
            type="button"
            className={styles.iconButton}
            aria-label={viewingWishes ? "Tilbake til kortene" : `Ønskeliste (${saved.length})`}
            onClick={toggleWishes}
          >
            {viewingWishes ? <ArrowLeft aria-hidden="true" /> : <Heart aria-hidden="true" />}
          </button>
        ) : null}
      </div>

      <div className={styles.stage}>
        <div className={styles.deck} data-inactive={viewingWishes} inert={viewingWishes || undefined}>
          <CardQueue
            items={deck}
            approveLabel={<><Heart size={16} aria-hidden="true" /> Lagre</>}
            rejectLabel="Hopp over"
            onDecision={choose}
            renderCard={(item, isFront) => (
              <Link className={styles.product} href={item.href} prefetch={false} aria-label={`Se ${item.title} ${item.label}`.trim()}>
                {item.image && (
                  <span className={styles.photo}>
                    <Image src={item.image.url} alt={item.image.alt} fill sizes="96px" loading={isFront ? "eager" : "lazy"} />
                  </span>
                )}
                <div className={styles.productText}>
                  <h2>{item.title}</h2>
                  {item.label && <p>{item.label}</p>}
                  <strong>{item.price}</strong>
                </div>
                <ChevronRight className={styles.chevron} size={18} aria-hidden="true" />
              </Link>
            )}
            renderComplete={(restart) => (
              <section className={styles.summary}>
                <h2>{deck.length ? "Du har sett alle kortene" : "Ingen plagg å vise"}</h2>
                {saved.length > 0 && <button type="button" className={buttons.approve} onClick={toggleWishes}><Heart size={16} aria-hidden="true" /> Se ønskelisten</button>}
                {deck.length > 0 ? (
                  <button type="button" className={buttons.reject} onClick={restart}>Se kortene på nytt</button>
                ) : <Link href="/produkter">Se nettbutikken</Link>}
              </section>
            )}
          />
          <p role="alert" className={styles.deckNotice}>{notice}</p>
        </div>

        {viewingWishes && (
          <section className={`${styles.summary} ${styles.wishlist}`}>
            <h2 ref={focus} tabIndex={-1}>{shared ? "Delt ønskeliste" : "Ønskelisten min"}</h2>
            {wishlist.length ? (
              <>
                <ul className={styles.wishes}>
                  {wishlist.map((item) => (
                    <li key={item.id}>
                      <Link href={item.href} prefetch={false}>
                        <div><strong>{item.title}</strong><small>{[item.label, item.price].filter(Boolean).join(" · ")}</small></div>
                        <span>{item.available ? "Kjøp" : "Se"} <ChevronRight size={16} aria-hidden="true" /></span>
                      </Link>
                    </li>
                  ))}
                </ul>
                {!shared && <button type="button" className={buttons.approve} onClick={() => void share()}>Send ønske <ArrowUpRight size={16} aria-hidden="true" /></button>}
                {copyLink && <input className={styles.copyLink} aria-label="Kopier ønskelisten" readOnly value={copyLink} onFocus={(event) => event.currentTarget.select()} />}
              </>
            ) : <p>Ingen tilgjengelige ønsker.</p>}
            <p role="status" className={styles.notice}>{notice}</p>
          </section>
        )}
      </div>
    </>
  );
}
