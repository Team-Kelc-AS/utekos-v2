import type { Metadata } from "next";
import styles from "./room.module.css";

export const metadata: Metadata = {
  title: { absolute: "Utekos Fittingroom · Utekos TechDown™" },
  description:
    "Prøv Utekos TechDown™ i 3D. Tilpass figuren til målene dine, sammenlign størrelser og se plagget i lang, oppjustert, parkas og jakke.",
  referrer: "no-referrer",
};

export default function FittingRoomPage() {
  return (
    <main className={styles.room}>
      <iframe
        src="/fittingroom/studio/index.html"
        title="Fittingroom – prøv TechDown i 3D"
      />
    </main>
  );
}
