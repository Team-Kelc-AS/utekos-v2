"use client";

import { useId, useRef, useState } from "react";
import Dialog from "@/components/commerce/Dialog";
import { SendIcon } from "@/components/utekos-icons/SendIcon";
import { EmailOutlineIcon } from "@/components/utekos-icons/EmailOutlineIcon";
import { LinkIcon } from "@/components/utekos-icons/LinkIcon";
import { CheckMarkIcon } from "@/components/utekos-icons/CheckMarkIcon";
import commerceStyles from "@/components/commerce/commerce.module.css";
import {
  WISH_MESSAGE_MAX,
  WISH_NAME_MAX,
  WISH_TONES,
  wishShareTitle,
} from "@/lib/wish/shared";
import type { WishProduct } from "./WishButton";
import styles from "./wish.module.css";

type Status = "form" | "creating" | "ready";

export default function WishDialog({
  product,
  onClose,
}: {
  product: WishProduct;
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
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const title = wishShareTitle(name.trim());
  const text = message.trim() || "Denne ønsker jeg meg til jul.";
  const canShare = status === "ready" && typeof navigator !== "undefined" &&
    typeof navigator.share === "function" &&
    (typeof navigator.canShare !== "function" || navigator.canShare({ title, text, url }));

  async function create() {
    if (status === "creating") return;
    setStatus("creating");
    setError("");
    try {
      const response = await fetch("/api/onske", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          handle: product.handle,
          variantId: product.variantId,
          name,
          message,
        }),
      });
      const result = await response.json().catch(() => null) as { url?: string; error?: string } | null;
      if (!response.ok || !result?.url) {
        throw new Error(result?.error || "Kunne ikke lage ønskelenken. Prøv igjen.");
      }
      setUrl(result.url);
      setStatus("ready");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Kunne ikke lage ønskelenken. Prøv igjen.");
      setStatus("form");
    }
  }

  // Called directly from the click so the share sheet keeps its user activation.
  async function share() {
    setError("");
    try {
      await navigator.share({ title, text, url });
    } catch (failure) {
      if (failure instanceof DOMException && failure.name === "AbortError") return;
      setError("Delingen ble ikke åpnet. Kopier lenken i stedet.");
    }
  }

  async function copy() {
    setError("");
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      linkRef.current?.select();
      setError("Kopier lenken manuelt fra feltet.");
    }
  }

  const mailto = `mailto:?${new URLSearchParams({ subject: title, body: `${text}\n\n${url}` })}`
    .replace(/\+/g, "%20");

  const footer = status === "ready" ? (
    canShare ? (
      <button type="button" className={commerceStyles.primary} onClick={() => { void share(); }}>
        <SendIcon size={20} />
        Del ønsket
      </button>
    ) : (
      <button type="button" className={commerceStyles.primary} onClick={() => { void copy(); }}>
        {copied ? <CheckMarkIcon size={20} /> : <LinkIcon size={20} />}
        {copied ? "Lenken er kopiert" : "Kopier lenke"}
      </button>
    )
  ) : (
    <button
      type="submit"
      form={`${nameId}-form`}
      className={commerceStyles.primary}
      disabled={status === "creating"}
      aria-busy={status === "creating"}
    >
      {status === "creating" ? "Lager ønskelenke …" : "Lag ønskelenke"}
    </button>
  );

  return (
    <Dialog title="Ønsk deg denne" onClose={onClose} footer={footer} className={styles.dialog}>
      <div className={styles.product}>
        <span className={styles.productLabel}>Ønsket gjelder</span>
        <strong>{product.title}</strong>
        {product.variantLabel && <span>{product.variantLabel}</span>}
      </div>

      {status === "ready" ? (
        <div className={styles.ready} role="status">
          <p className={styles.readyLead}>Ønsket er klart til å sendes.</p>
          <p className={styles.muted}>
            Lenken åpner en gaveside med riktig variant og dagens pris. Du sender selv, og Utekos ser ikke hvem du sender til.
          </p>
          <label className={styles.label} htmlFor={`${nameId}-link`}>Ønskelenke</label>
          <input
            ref={linkRef}
            id={`${nameId}-link`}
            className={styles.input}
            value={url}
            readOnly
            onFocus={(event) => event.currentTarget.select()}
          />
          <div className={styles.channels}>
            {canShare && (
              <button type="button" className={styles.channel} onClick={() => { void copy(); }}>
                {copied ? <CheckMarkIcon size={18} /> : <LinkIcon size={18} />}
                {copied ? "Kopiert" : "Kopier lenke"}
              </button>
            )}
            <a className={styles.channel} href={mailto}>
              <EmailOutlineIcon size={18} />
              Send på e-post
            </a>
            <button type="button" className={styles.channel} onClick={() => { setStatus("form"); setCopied(false); }}>
              Endre hilsen
            </button>
          </div>
        </div>
      ) : (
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
            Vil du ha en annen størrelse eller farge, velg den på produktsiden før du lager lenken.
          </p>
        </form>
      )}

      {error && <p className={styles.error} role="alert">{error}</p>}
    </Dialog>
  );
}
