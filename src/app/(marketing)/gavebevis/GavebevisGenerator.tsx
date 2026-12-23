"use client";

import type { Route } from "next";
import { Fragment, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  GAVEBEVIS_LIMITS,
  GAVEBEVIS_STAPPER,
  GAVEBEVIS_TECHDOWN,
  gavebevisGift,
  gavebevisPrintLines,
  parseGavebevisInput,
  type GavebevisInput,
} from "@/lib/gavebevis/gavebevis";
import { qrSvgPath } from "@/lib/gavebevis/qrSvg";
import styles from "./gavebevis.module.css";

/** The giver picks the gift first, so the choice starts out open. */
type GavebevisDraft = Omit<GavebevisInput, "includeStapper"> & {
  includeStapper: boolean | null;
};

type WalletStatus =
  | { kind: "idle" }
  | { kind: "creating" }
  | { kind: "ready"; walletUrl: string; saveUrl: string; snapshot: string }
  | { kind: "failed" };

type FieldErrors = Partial<Record<keyof GavebevisInput | "form", string>>;

const emptyDraft: GavebevisDraft = {
  includeStapper: null,
  recipient: "",
  sender: "",
  message: "",
  orderNumber: "",
};

const giftChoices = [
  { includeStapper: false, hint: "Plagget alene" },
  { includeStapper: true, hint: "Med kompresjonsbag" },
] as const;

export default function GavebevisGenerator() {
  const [draft, setDraft] = useState<GavebevisDraft>(emptyDraft);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [wallet, setWallet] = useState<WalletStatus>({ kind: "idle" });
  const [copied, setCopied] = useState(false);
  const requestIdRef = useRef<string | null>(null);

  const giftChosen = draft.includeStapper !== null;
  const includeStapper = draft.includeStapper === true;
  const input: GavebevisInput = { ...draft, includeStapper };
  const snapshot = JSON.stringify(input);
  const walletFresh = wallet.kind === "ready" && wallet.snapshot === snapshot;
  const walletStale = wallet.kind === "ready" && !walletFresh;
  const lines = gavebevisPrintLines(input);
  const qr = useMemo(
    () => (wallet.kind === "ready" && walletFresh ? qrSvgPath(wallet.walletUrl) : null),
    [wallet, walletFresh],
  );

  function update<Field extends keyof GavebevisDraft>(field: Field, value: GavebevisDraft[Field]) {
    setDraft((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setCopied(false);
  }

  function validate(): GavebevisInput | null {
    const parsed = parseGavebevisInput(draft);
    if (!parsed.ok) {
      setErrors(parsed.errors);
      return null;
    }
    setErrors({});
    setDraft(parsed.value);
    return parsed.value;
  }

  async function createProof() {
    if (wallet.kind === "creating") return;
    const value = validate();
    if (!value) return;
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

  const submitLabel =
    wallet.kind === "creating"
      ? "Lager gavebeviset …"
      : walletStale
        ? "Oppdater gavebeviset"
        : "Lag gavebeviset";

  return (
    <Fragment>
      <div className={styles.visual}>
        <div className={styles.printArea}>
          <article className={styles.card} aria-label="Gavebevis">
            <div className={styles.strip}>
              <Image
                src={GAVEBEVIS_TECHDOWN.image.src}
                alt={GAVEBEVIS_TECHDOWN.image.alt}
                fill
                sizes="(min-width: 1024px) 520px, 92vw"
                className={styles.stripImage}
                priority
              />
              {includeStapper ? (
                <div className={styles.addon}>
                  <Image
                    src={GAVEBEVIS_STAPPER.image.src}
                    alt={GAVEBEVIS_STAPPER.image.alt}
                    fill
                    sizes="96px"
                    className={styles.addonImage}
                  />
                </div>
              ) : null}
            </div>
            <div className={styles.cardBody}>
              <div className={styles.cardTop}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/IconWhite.svg" alt="" width={34} height={30} className={styles.mark} />
                <span className={styles.wordmark}>UTEKOS</span>
                <span className={styles.proofLabel}>Gavebevis</span>
              </div>
              <h2 className={styles.cardTitle}>{lines.gift.title}</h2>
              <p className={styles.giftLine}>{lines.gift.giftLine}</p>
              <dl className={styles.parties}>
                <div>
                  <dt>Til</dt>
                  <dd className={draft.recipient ? undefined : styles.sample}>{lines.recipient}</dd>
                </div>
                <div>
                  <dt>Fra</dt>
                  <dd className={draft.sender ? undefined : styles.sample}>{lines.sender}</dd>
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
                    <p>QR-koden til Google Wallet kommer her.</p>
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
        <p className={styles.visualCaption}>Slik blir utskriften. Den oppdateres mens du skriver.</p>
      </div>

      <form
        className={styles.steps}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void createProof();
        }}
      >
        <section className={styles.step} aria-labelledby="gavebevis-steg-gave">
          <h2 id="gavebevis-steg-gave" className={styles.stepHeading}>
            Velg gave.
          </h2>
          <div className={styles.tiles} role="radiogroup" aria-labelledby="gavebevis-steg-gave">
            {giftChoices.map((choice) => {
              const gift = gavebevisGift(choice.includeStapper);
              return (
                <label key={gift.title} className={styles.tile}>
                  <input
                    type="radio"
                    name="includeStapper"
                    value={choice.includeStapper ? "med-stapper" : "uten-stapper"}
                    checked={draft.includeStapper === choice.includeStapper}
                    onChange={() => update("includeStapper", choice.includeStapper)}
                  />
                  <span className={styles.tileMedia} aria-hidden="true">
                    {gift.products.map((product) => (
                      <span key={product.name} className={styles.tileThumb}>
                        <Image src={product.image.src} alt="" fill sizes="64px" />
                      </span>
                    ))}
                  </span>
                  <span className={styles.tileLabel}>{gift.title}</span>
                  <span className={styles.tileHint}>{choice.hint}</span>
                </label>
              );
            })}
          </div>
          <p className={styles.hint}>
            {GAVEBEVIS_TECHDOWN.name} er alltid med. {GAVEBEVIS_STAPPER.name} er et tillegg.
          </p>
          {errors.includeStapper ? <p className={styles.error}>{errors.includeStapper}</p> : null}
        </section>

        <fieldset
          className={styles.step}
          disabled={!giftChosen}
          aria-labelledby="gavebevis-steg-kort"
        >
          <h2 id="gavebevis-steg-kort" className={styles.stepHeading}>
            Skriv kortet.
          </h2>
          <div className={styles.nameGrid}>
            <div className={styles.field}>
              <label htmlFor="gavebevis-til">Til</label>
              <input
                id="gavebevis-til"
                value={draft.recipient}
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
                value={draft.sender}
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
            <label htmlFor="gavebevis-hilsen">Hilsen (valgfritt)</label>
            <textarea
              id="gavebevis-hilsen"
              value={draft.message}
              maxLength={GAVEBEVIS_LIMITS.message}
              rows={3}
              placeholder="Til alle turene vi har foran oss."
              aria-invalid={Boolean(errors.message)}
              onChange={(event) => update("message", event.target.value)}
            />
            <p className={styles.hint}>
              {draft.message.length}/{GAVEBEVIS_LIMITS.message} tegn
            </p>
            {errors.message ? <p className={styles.error}>{errors.message}</p> : null}
          </div>
          <div className={styles.field}>
            <label htmlFor="gavebevis-ordre">Ordrenummer (valgfritt)</label>
            <input
              id="gavebevis-ordre"
              value={draft.orderNumber}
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

        <div className={styles.summary} data-inactive={giftChosen ? undefined : ""}>
          <div className={styles.summaryActions}>
            {walletFresh || wallet.kind === "failed" ? (
              <Button type="button" className={styles.primary} onClick={printProof}>
                Skriv ut gavebeviset
              </Button>
            ) : (
              <Button
                type="submit"
                className={styles.primary}
                disabled={!giftChosen || wallet.kind === "creating"}
              >
                {submitLabel}
              </Button>
            )}
            {wallet.kind === "failed" ? (
              <button type="submit" className={styles.secondary}>
                Prøv Google Wallet igjen
              </button>
            ) : null}
          </div>

          <div aria-live="polite" className={styles.summaryStatus}>
            {wallet.kind === "ready" && walletFresh ? (
              <div className={styles.walletReady}>
                <p className={styles.statusOk}>
                  Gavebeviset er klart. QR-koden på utskriften åpner det i Google Wallet, og
                  lenken kan sendes digitalt til mottakeren.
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
                <button type="button" className={styles.secondary} onClick={() => void copyWalletLink()}>
                  {copied ? "Wallet-lenken er kopiert" : "Kopier Wallet-lenken til mottakeren"}
                </button>
                <p className={styles.hint}>
                  Hold lenken privat. Den som åpner den, kan lagre beviset i sin Google Wallet.
                </p>
              </div>
            ) : null}
            {walletStale ? (
              <p className={styles.statusWarn}>
                Du har endret gavebeviset etter at det ble laget. Oppdater det, så stemmer
                Wallet-passet og utskriften overens.
              </p>
            ) : null}
            {wallet.kind === "failed" ? (
              <p className={styles.statusWarn}>
                Google Wallet er ikke tilgjengelig akkurat nå. Utskriften virker alene — ta vare
                på ordrebekreftelsen, og prøv gjerne igjen senere.
              </p>
            ) : null}
          </div>

          <div className={styles.summaryNote}>
            <h3>Har du ikke bestilt ennå?</h3>
            <p>
              Gavebeviset hører til en gave som er bestilt og på vei. Se{" "}
              <Link href={GAVEBEVIS_TECHDOWN.path as Route}>{GAVEBEVIS_TECHDOWN.name}</Link> og{" "}
              <Link href={GAVEBEVIS_STAPPER.path as Route}>{GAVEBEVIS_STAPPER.name}</Link>.
            </p>
            <p>
              Tips til utskrift: Velg «Bakgrunnsgrafikk» i utskriftsdialogen, så blir det mørke
              kortet riktig på papir.
            </p>
          </div>
        </div>

        <p className={styles.helpLine}>
          Trenger du hjelp? Skriv til{" "}
          <a href="mailto:kundeservice@utekos.no">kundeservice@utekos.no</a>.
        </p>
      </form>
    </Fragment>
  );
}
