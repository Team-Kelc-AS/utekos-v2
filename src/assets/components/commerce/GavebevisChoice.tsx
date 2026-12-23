"use client";

import Image from "next/image";
import { Check, ChevronRight } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { designs } from "@/lib/gavebevis/design";
import { setProof, useCartState } from "@/lib/cart/client";
import { GavebevisPicker } from "./GavebevisPicker";
import styles from "./gavebevis-choice.module.css";

export function GavebevisChoice() {
  const { proof, pending, cart } = useCartState();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLElement | null>(null);

  function choose(from: HTMLElement) {
    trigger.current = from;
    setOpen(true);
  }

  return (
    <div className={styles.choice} data-selected={!!proof}>
      <label className={styles.toggle}>
        <input
          type="checkbox"
          aria-label={
            proof
              ? "Gavebevis, valgt motiv " + designs[proof][0]
              : "Legg til gratis gavebevis som A4-PDF på e-post"
          }
          aria-haspopup={proof ? undefined : "dialog"}
          checked={!!proof}
          disabled={pending}
          onChange={(event) => {
            if (event.target.checked) choose(event.currentTarget);
            else setProof(undefined);
          }}
        />
        <span className={styles.box}>
          <Check size={14} strokeWidth={3} aria-hidden />
        </span>
        <span className={styles.copy}>
          <strong>{proof ? "Gavebevis" : "Gratis gavebevis"}</strong>{" "}
          <span>{proof ? "· " + designs[proof][0] : "på e-post"}</span>
        </span>
      </label>
      <button
        type="button"
        disabled={pending}
        className={styles.edit}
        aria-haspopup="dialog"
        aria-label={
          proof
            ? "Endre motiv, valgt " + designs[proof][0]
            : "Velg motiv til gavebevis"
        }
        onClick={(event) => choose(event.currentTarget)}
      >
        <span className={styles.stack} aria-hidden>
          <Image
            src={`/images/gavebevis/gavebevis-${proof ?? "smaragd"}.png`}
            width={48}
            height={38}
            alt=""
          />
        </span>
        {proof && <span>Endre</span>}
        <ChevronRight size={17} aria-hidden />
      </button>
      {open &&
        createPortal(
          <GavebevisPicker
            initial={proof ?? "smaragd"}
            stapper={
              !!cart?.lines.some((line) => line.handle === "utekos-stapper")
            }
            pending={pending}
            trigger={trigger}
            onFinish={(design) => {
              if (design && !pending) setProof(design);
              setOpen(false);
            }}
          />,
          document.body,
        )}
    </div>
  );
}

export function WithoutProof({
  children,
  enabled,
}: {
  children: ReactNode;
  enabled: boolean;
}) {
  return useCartState().proof && enabled ? null : children;
}
