"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";

import {
  GAVEBEVIS_LIMITS,
  GAVEBEVIS_PRODUCTS,
  gavebevisPrintLines,
  parseGavebevisInput,
  type GavebevisInput,
  type GavebevisProductId,
} from "@/lib/gavebevis/gavebevis";
import { qrSvgPath } from "@/lib/gavebevis/qrSvg";
import styles from "./gavebevis.module.css";

type WalletStatus =
  | { kind: "idle" }
  | { kind: "creating" }
  | { kind: "ready"; walletUrl: string; saveUrl: string; snapshot: string }
  | { kind: "failed" };

type FieldErrors = Partial<Record<keyof GavebevisInput | "form", string>>;

const emptyInput: GavebevisInput = {
  productId: "utekos-techdown",
  recipient: "",
  sender: "",
  message: "",
  orderNumber: "",
};

export default function GavebevisGenerator() {
  const [input, setInput] = useState<GavebevisInput>(emptyInput);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [wallet, setWallet] = useState<WalletStatus>({ kind: "idle" });
  const [copied, setCopied] = useState(false);
  const requestIdRef = useRef<string | null>(null);

  const product =
    GAVEBEVIS_PRODUCTS.find((item) => item.id === input.productId) ?? GAVEBEVIS_PRODUCTS[0];
  const snapshot = JSON.stringify(input);
  const walletStale = wallet.kind === "ready" && wallet.snapshot !== snapshot;
  const lines = gavebevisPrintLines(input);
  const qr = useMemo(
    () => (wallet.kind === "ready" && !walletStale ? qrSvgPath(wallet.walletUrl) : null),
    [wallet, walletStale],
  );

  function update(field: keyof GavebevisInput, value: string) {
    setInput((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setCopied(false);
  }

  function validate(): GavebevisInput | null {
    const parsed = parseGavebevisInput(input);
    if (!parsed.ok) {
      setErrors(parsed.errors);
      return null;
    }
    setErrors({});
    if (parsed.value !== input) setInput(parsed.value);
    return parsed.value;
  }

  async function createWallet() {
    const value = validate();
    if (!value || wallet.kind === "creating") return;
    requestIdRef.current ??= crypto.randomUUID();
    setWallet({ kind: "creating" });
    try {
      const response = await fetch("/api/gavebevis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId: requestIdRef.current, ...value }),
      });
      const payload: unknown = await response.json().catch(() => null);
      const links = payload as { walletUrl?: unknown; saveUrl?: unknown } | null;
      if (
        !response.ok ||
        typeof links?.walletUrl !== "string" ||
        typeof links?.saveUrl !== "string"
      ) {
        setWallet({ kind: "failed" });
        return;
      }
      setWallet({
        kind: "ready",
        walletUrl: links.walletUrl,
        saveUrl: links.saveUrl,
        snapshot: JSON.stringify(value),
      });
    } catch {
      setWallet({ kind: "failed" });
    }
  }

  function printProof() {
    if (!validate()) return;
    window.print();
  }

  async function copyWalletLink() {
    if (wallet.kind !== "ready") return;
    try {
      await navigator.clipboard.writeText(wallet.walletUrl);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className={styles.tool}>
      <form
        className={styles.form}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void createWallet();
        }}
      >
        <fieldset className={styles.fieldset}>
          <legend className={styles.legend}>1 · Hvilken gave er på vei?</legend>
          <div className={styles.products} role="radiogroup" aria-label="Velg produkt">
            {GAVEBEVIS_PRODUCTS.map((item) => (
              <label key={item.id} className={styles.productChoice}>
                <input
                  type="radio"
                  name="productId"
                  value={item.id}
                  checked={input.productId === item.id}
                  onChange={() => update("productId", item.id satisfies GavebevisProductId)}
                />
                <span>{item.name}</span>
              </label>
            ))}
          </div>
          {errors.productId ? <p className={styles.error}>{errors.productId}</p> : null}
        </fieldset>

        <fieldset className={styles.fieldset}>
          <legend className={styles.legend}>2 · Skriv kortet</legend>
          <div className={styles.nameGrid}>
            <div className={styles.field}>
              <label htmlFor="gavebevis-til">Til</label>
              <input
                id="gavebevis-til"
                value={input.recipient}
                maxLength={GAVEBEVIS_LIMITS.recipient}
                placeholder="Sofie"
                autoComplete="off"
                aria-invalid={Boolean(errors.recipient)}
                onChange={(event) => update("recipient", event.target.value)}
              />
              {errors.recipient ? <p className={styles.error}>{errors.recipient}</p> : null}
            </div>
            <div className={styles.field}>
              <label htmlFor="gavebevis-fra">Fra</label>
              <input
                id="gavebevis-fra"
                value={input.sender}
                maxLength={GAVEBEVIS_LIMITS.sender}
                placeholder="Kristoffer"
                autoComplete="off"
                aria-invalid={Boolean(errors.sender)}
                onChange={(event) => update("sender", event.target.value)}
              />
              {errors.sender ? <p className={styles.error}>{errors.sender}</p> : null}
            </div>
          </div>
          <div className={styles.field}>
            <label htmlFor="gavebevis-hilsen">En hilsen til deg (valgfritt)</label>
            <textarea
              id="gavebevis-hilsen"
              value={input.message}
              maxLength={GAVEBEVIS_LIMITS.message}
              rows={3}
              placeholder="Til alle turene vi har foran oss."
              aria-invalid={Boolean(errors.message)}
              onChange={(event) => update("message", event.target.value)}
            />
            <p className={styles.hint}>
              {input.message.length}/{GAVEBEVIS_LIMITS.message} tegn
            </p>
            {errors.message ? <p className={styles.error}>{errors.message}</p> : null}
          </div>
          <div className={styles.field}>
            <label htmlFor="gavebevis-ordre">Ordrenummer (valgfritt)</label>
            <input
              id="gavebevis-ordre"
              value={input.orderNumber}
              maxLength={GAVEBEVIS_LIMITS.orderNumber}
              placeholder="Fra ordrebekreftelsen"
              autoComplete="off"
              aria-invalid={Boolean(errors.orderNumber)}
              onChange={(event) => update("orderNumber", event.target.value)}
            />
            <p className={styles.hint}>
              Hjelper mottakeren og kundeservice hvis størrelse eller farge skal byttes.
            </p>
            {errors.orderNumber ? <p className={styles.error}>{errors.orderNumber}</p> : null}
          </div>
        </fieldset>

        <div className={styles.actions}>
          <button type="submit" className={styles.primary} disabled={wallet.kind === "creating"}>
            {wallet.kind === "creating"
              ? "Lager Wallet-pass …"
              : wallet.kind === "ready"
                ? "Oppdater Wallet-passet"
                : "3 · Lag Wallet-pass til beviset"}
          </button>
          <button type="button" className={styles.secondary} onClick={printProof}>
            Skriv ut gavebeviset
          </button>
        </div>

        <div aria-live="polite">
          {wallet.kind === "ready" && !walletStale ? (
            <div className={styles.walletReady}>
              <p className={styles.statusOk}>
                Wallet-passet er klart. QR-koden på utskriften åpner det, og lenken kan
                sendes digitalt til mottakeren.
              </p>
              <a href={wallet.saveUrl} rel="noreferrer" className={styles.walletButton}>
                {/* Googles offisielle norske knapp, servert fra backend. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://backend.utekos.no/google-wallet-no.png"
                  width={299}
                  height={50}
                  alt="Legg til i Google Wallet"
                />
              </a>
              <button type="button" className={styles.copyButton} onClick={() => void copyWalletLink()}>
                {copied ? "Wallet-lenken er kopiert" : "Kopier Wallet-lenken til mottakeren"}
              </button>
              <p className={styles.hint}>
                Hold lenken privat. Den som åpner den, kan lagre beviset i sin Google Wallet.
              </p>
            </div>
          ) : null}
          {walletStale ? (
            <p className={styles.statusWarn}>
              Du har endret teksten etter at Wallet-passet ble laget. Oppdater passet, så
              stemmer kortet og utskriften overens.
            </p>
          ) : null}
          {wallet.kind === "failed" ? (
            <p className={styles.statusWarn}>
              Wallet er ikke tilgjengelig akkurat nå. Utskriften virker alene — ta vare på
              ordrebekreftelsen, og prøv gjerne igjen senere.
            </p>
          ) : null}
        </div>
      </form>

      <div className={styles.previewWrap}>
        <p className={styles.previewLabel}>Forhåndsvisning · Slik blir utskriften</p>
        <div className={styles.printArea}>
          <article className={styles.card} aria-label="Gavebevis">
            <div className={styles.strip}>
              <Image
                src={product.image.src}
                alt={product.image.alt}
                fill
                sizes="(min-width: 1024px) 560px, 92vw"
                className={styles.stripImage}
                priority
              />
            </div>
            <div className={styles.cardBody}>
              <div className={styles.cardTop}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/IconWhite.svg" alt="" width={34} height={30} className={styles.mark} />
                <span className={styles.wordmark}>UTEKOS</span>
                <span className={styles.proofLabel}>Gavebevis</span>
              </div>
              <h2 className={styles.cardTitle}>{product.shortName}</h2>
              <p className={styles.giftLine}>{product.giftLine}</p>
              <dl className={styles.parties}>
                <div>
                  <dt>Til</dt>
                  <dd className={input.recipient ? undefined : styles.sample}>{lines.recipient}</dd>
                </div>
                <div>
                  <dt>Fra</dt>
                  <dd className={input.sender ? undefined : styles.sample}>{lines.sender}</dd>
                </div>
              </dl>
              {lines.message ? (
                <div className={styles.message}>
                  <p className={styles.messageLabel}>En hilsen til deg</p>
                  <p className={styles.messageText}>{lines.message}</p>
                </div>
              ) : null}
              <div className={styles.cardFooter}>
                {qr ? (
                  <div className={styles.qrBox}>
                    <svg viewBox={qr.viewBox} role="img" aria-label="QR-kode til Google Wallet" className={styles.qr}>
                      <rect x={-4} y={-4} width={qr.modules + 8} height={qr.modules + 8} fill="#ffffff" />
                      <path d={qr.path} fill="#0b1824" />
                    </svg>
                    <p>Skann for Google Wallet</p>
                  </div>
                ) : (
                  <div className={styles.qrPlaceholder}>
                    <p>Be giveren om Wallet-lenken til dette beviset.</p>
                  </div>
                )}
                <div className={styles.cardFacts}>
                  <p className={styles.onItsWay}>Gaven er bestilt og på vei til deg.</p>
                  {lines.orderNumber ? <p>Ordrenummer: {lines.orderNumber}</p> : null}
                  <p>{lines.exchangeLine}</p>
                  <p className={styles.domain}>utekos.no</p>
                </div>
              </div>
            </div>
          </article>
        </div>
        <p className={styles.printTip}>
          Tips til utskrift: Velg «Bakgrunnsgrafikk» i utskriftsdialogen, så blir det mørke
          kortet riktig på papir. A4 holder fint — klipp langs kanten hvis du vil ha kortet
          alene under treet.
        </p>
      </div>
    </div>
  );
}
