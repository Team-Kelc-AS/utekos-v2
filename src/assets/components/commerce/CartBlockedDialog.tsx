"use client";

import Link from "next/link";
import { dismissCartBlock } from "@/lib/cart/client";
import { MAX_QUANTITY_PER_VARIANT } from "@/lib/cart/limits";
import Dialog from "./Dialog";
import styles from "./commerce.module.css";

const time = new Intl.DateTimeFormat("nb-NO", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Oslo",
});

export default function CartBlockedDialog({ until }: { until: string }) {
  return (
    <Dialog
      title="Du kan ikke legge til flere varer nå"
      onClose={dismissCartBlock}
      footer={
        <Link href="/kontaktskjema" className={styles.primary} onClick={dismissCartBlock}>
          Kontakt oss
        </Link>
      }
    >
      <p>
        Samme vare er lagt i handlekurven uvanlig mange ganger fra nettet ditt.
        For å hindre misbruk har vi satt nye varer på pause til kl.&nbsp;
        <time dateTime={until}>{time.format(new Date(until))}</time>.
      </p>
      <p className="mt-4">
        Du kan fortsatt bruke nettbutikken og betale for det som ligger i
        handlekurven. Du kan kjøpe maks {MAX_QUANTITY_PER_VARIANT} av samme
        vare. Trenger du flere, eller er dette feil? Ta kontakt, så hjelper vi deg.
      </p>
    </Dialog>
  );
}
