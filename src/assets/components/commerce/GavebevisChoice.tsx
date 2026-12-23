"use client";

import { GiftIcon } from "@/components/utekos-icons/GiftIcon";
import { CheckMarkIcon } from "@/components/utekos-icons/CheckMarkIcon";
import { ChevronRight } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { designs } from "@/lib/gavebevis/design";
import { setProof, useCartState } from "@/lib/cart/client";
import { GavebevisPicker } from "./GavebevisPicker";
import styles from "./gavebevis-choice.module.css";

export function GavebevisChoice() {
  const { proof, pending, cart } = useCartState();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className={styles.choice}
        data-selected={!!proof}
        aria-haspopup="dialog"
        disabled={pending}
        onClick={() => setOpen(true)}
      >
        {proof ? <CheckMarkIcon size={21} /> : <GiftIcon size={20} />}
        <span className={styles.copy}>
          <strong>{proof ? "Gavebevis" : "Gratis gavebevis"}</strong>{" "}
          <span>{proof ? "· " + designs[proof][0] : "på e-post"}</span>
        </span>
        {proof && <span className={styles.edit}>Endre</span>}
        <ChevronRight size={17} aria-hidden />
      </button>
      {open &&
        createPortal(
          <GavebevisPicker
            initial={proof}
            stapper={
              !!cart?.lines.some((line) => line.handle === "utekos-stapper")
            }
            pending={pending}
            trigger={trigger}
            onChange={setProof}
            onClose={() => setOpen(false)}
          />,
          document.body,
        )}
    </>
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
