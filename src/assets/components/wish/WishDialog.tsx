"use client";

import { useEffect, useId, useRef, useState } from "react";
import Dialog from "@/components/commerce/Dialog";
import { SendIcon } from "@/components/utekos-icons/SendIcon";
import { EmailOutlineIcon } from "@/components/utekos-icons/EmailOutlineIcon";
import { LinkIcon } from "@/components/utekos-icons/LinkIcon";
import { CheckMarkIcon } from "@/components/utekos-icons/CheckMarkIcon";
import { GiftIcon } from "@/components/utekos-icons/GiftIcon";
import { emitStorefrontAction } from "@/lib/tracking/browser-events";
import commerceStyles from "@/components/commerce/commerce.module.css";
import {
  WISH_MESSAGE_MAX,
  WISH_NAME_MAX,
  WISH_TONES,
  wishCardFileName,
  wishContent,
  wishShareTitle,
  type WishChannel,
} from "@/lib/wish/shared";
import type { WishProduct } from "./WishButton";
import styles from "./wish.module.css";

type Created = {
  wishId: string;
  urls: Record<WishChannel, string>;
  card: { image: string; pdf: string };
};
type Status = "form" | "creating" | "ready";

export default function WishDialog({
  product,
  commerce,
  onClose,
}: {
  product: WishProduct;
  commerce: string | null;
  onClose: () => void;
}) {
  const nameId = useId();
  const messageId = useId();
  const countId = useId();
  const linkRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [tone, setTone] = useState(WISH_TONES[0].id);
  const [message, setMessage] = useState(WISH_TONES[0].text);
  const [status, setStatus] = useState<Status>("form");
  const [created, setCreated] = useState<Created | null>(null);
  const [cardFile, setCardFile] = useState<File | null>(null);
  const [cardLoaded, setCardLoaded] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const title = wishShareTitle(name.trim());
  const text = message.trim() || "Denne ønsker jeg meg til jul.";
  const fileName = wishCardFileName(product.title);

  // The share sheet must open inside the click, so the card is fetched as soon
  // as the wish exists, not when the visitor taps «Del ønskekortet».
  useEffect(() => {
    if (!created) return;
    let cancelled = false;
    fetch(created.card.image)
      .then((response) => (response.ok ? response.blob() : null))
      .then((blob) => {
        if (!cancelled && blob) setCardFile(new File([blob], `${fileName}.png`, { type: "image/png" }));
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [created, fileName]);

  const canShareFiles = !!cardFile && typeof navigator !== "undefined" &&
    typeof navigator.canShare === "function" && navigator.canShare({ files: [cardFile] });
  const canShareLink = !!created && typeof navigator !== "undefined" &&
    typeof navigator.share === "function";

  async function create() {
    if (status === "creating") return;
    setStatus("creating");
    setError("");
    try {
      const response = await fetch("/api/onske", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ handle: product.handle, variantId: product.variantId, name, message }),
      });
      const result = await response.json().catch(() => null) as (Created & { error?: string }) | null;
      if (!response.ok || !result?.urls) {
        throw new Error(result?.error || "Kunne ikke lage ønskekortet. Prøv igjen.");
      }
      setCreated(result);
      setCardFile(null);
      setCardLoaded(false);
      setStatus("ready");
      // A wish is a stronger wishlist signal than the heart: tracked through
      // the existing add_to_wishlist contract, deduplicated by the wish ID.
      if (commerce) {
        try {
          emitStorefrontAction("utekos:wishlist-added", {
            commerce: JSON.parse(commerce),
            mutationId: wishContent(result.wishId),
            eventTime: new Date().toISOString(),
          });
        } catch {}
      }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Kunne ikke lage ønskekortet. Prøv igjen.");
      setStatus("form");
    }
  }

  async function share(data: ShareData) {
    setError("");
    try {
      await navigator.share(data);
    } catch (failure) {
      if (failure instanceof DOMException && failure.name === "AbortError") return;
      setError("Delingen ble ikke åpnet. Last ned kortet eller kopier lenken i stedet.");
    }
  }

  async function copy() {
    if (!created) return;
    setError("");
    try {
      await navigator.clipboard.writeText(created.urls.copy);
      setCopied(true);
    } catch {
      linkRef.current?.select();
      setError("Kopier lenken manuelt fra feltet.");
    }
  }

  const mailto = created
    ? `mailto:?${new URLSearchParams({ subject: title, body: `${text}\n\n${created.urls.email}` })}`.replace(/\+/g, "%20")
    : "";

  const footer = status === "ready" && created ? (
    canShareFiles ? (
      <button
        type="button"
        className={commerceStyles.primary}
        onClick={() => { void share({ files: [cardFile!], title, text: `${text}\n${created.urls.image}` }); }}
      >
        <SendIcon size={20} />
        Del ønskekortet
      </button>
    ) : canShareLink ? (
      <button
        type="button"
        className={commerceStyles.primary}
        onClick={() => { void share({ title, text, url: created.urls.share }); }}
      >
        <SendIcon size={20} />
        Del ønsket
      </button>
    ) : (
      <a className={commerceStyles.primary} href={created.card.image} download={`${fileName}.png`}>
        <GiftIcon size={20} />
        Last ned ønskekortet
      </a>
    )
  ) : (
    <button
      type="submit"
      form={`${nameId}-form`}
      className={commerceStyles.primary}
      disabled={status === "creating"}
      aria-busy={status === "creating"}
    >
      {status === "creating" ? "Lager ønskekortet …" : "Lag ønskekort"}
    </button>
  );

  return (
    <Dialog title="Ønsk deg denne" onClose={onClose} footer={footer} className={styles.dialog}>
      {status === "ready" && created ? (
        <div className={styles.ready}>
          <figure className={styles.preview}>
            {!cardLoaded && <span className={styles.previewLoading} aria-hidden="true">Lager kortet …</span>}
            {/* eslint-disable-next-line @next/next/no-img-element -- generated per wish, not optimisable */}
            <img
              src={created.card.image}
              alt={`Ønskekort: ${title}, ${product.title}${product.variantLabel ? `, ${product.variantLabel}` : ""}`}
              width={1080}
              height={1350}
              onLoad={() => setCardLoaded(true)}
              className={styles.previewImage}
              data-loaded={cardLoaded}
            />
          </figure>
          <p className={styles.muted} role="status">
            Ønskekortet er klart. Mottakeren skanner koden eller trykker på lenken og kommer rett til riktig størrelse.
            Du sender selv, og Utekos ser ikke hvem du sender til.
          </p>

          <div className={styles.channels}>
            {canShareFiles && canShareLink && (
              <button type="button" className={styles.channel} onClick={() => { void share({ title, text, url: created.urls.share }); }}>
                <SendIcon size={18} />
                Del bare lenken
              </button>
            )}
            {(canShareFiles || canShareLink) && (
              <a className={styles.channel} href={created.card.image} download={`${fileName}.png`}>
                <GiftIcon size={18} />
                Last ned bildet
              </a>
            )}
            <a className={styles.channel} href={created.card.pdf} target="_blank" rel="noopener">
              <GiftIcon size={18} />
              PDF for utskrift
            </a>
            <button type="button" className={styles.channel} onClick={() => { void copy(); }}>
              {copied ? <CheckMarkIcon size={18} /> : <LinkIcon size={18} />}
              {copied ? "Kopiert" : "Kopier lenke"}
            </button>
            <a className={styles.channel} href={mailto}>
              <EmailOutlineIcon size={18} />
              E-post
            </a>
          </div>

          <label className={styles.label} htmlFor={`${nameId}-link`}>Ønskelenke</label>
          <input
            ref={linkRef}
            id={`${nameId}-link`}
            className={styles.input}
            value={created.urls.copy}
            readOnly
            onFocus={(event) => event.currentTarget.select()}
          />
          <button
            type="button"
            className={styles.textButton}
            onClick={() => { setStatus("form"); setCreated(null); setCopied(false); }}
          >
            Endre hilsen
          </button>
        </div>
      ) : (
        <>
          <div className={styles.product}>
            <span className={styles.productLabel}>Ønsket gjelder</span>
            <strong>{product.title}</strong>
            {product.variantLabel && <span>{product.variantLabel}</span>}
          </div>
          <form
            id={`${nameId}-form`}
            className={styles.form}
            onSubmit={(event) => { event.preventDefault(); void create(); }}
          >
            <div className={styles.field}>
              <label className={styles.label} htmlFor={nameId}>Fra <span className={styles.optional}>(valgfritt)</span></label>
              <input
                id={nameId}
                className={styles.input}
                value={name}
                maxLength={WISH_NAME_MAX}
                autoComplete="given-name"
                placeholder="Fornavnet ditt"
                onChange={(event) => setName(event.target.value)}
              />
            </div>

            <fieldset className={styles.field}>
              <legend className={styles.label}>Hilsen</legend>
              <div className={styles.tones}>
                {WISH_TONES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={styles.tone}
                    aria-pressed={tone === item.id}
                    onClick={() => { setTone(item.id); setMessage(item.text); }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <textarea
                id={messageId}
                aria-label="Hilsen"
                aria-describedby={countId}
                className={`${styles.input} ${styles.textarea}`}
                value={message}
                maxLength={WISH_MESSAGE_MAX}
                rows={3}
                onChange={(event) => { setMessage(event.target.value); setTone(""); }}
              />
              <span id={countId} className={styles.count}>
                {message.length} av {WISH_MESSAGE_MAX} tegn
              </span>
            </fieldset>

            <p className={styles.muted}>
              Du får et ønskekort som bilde og som PDF for utskrift, med en kode som leder rett til gaven.
              Vil du ha en annen størrelse eller farge, velg den på produktsiden først.
            </p>
          </form>
        </>
      )}

      {error && <p className={styles.error} role="alert">{error}</p>}
    </Dialog>
  );
}
