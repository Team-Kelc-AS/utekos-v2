import "server-only";

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import GavebevisGenerator from "./GavebevisGenerator";
import styles from "./gavebevis.module.css";

export const metadata: Metadata = {
  title: "Gavebevis – skriv ut og legg under treet",
  description:
    "Rekker ikke julegaven frem i tide? Lag et gavebevis for Utekos TechDown™, med eller uten Utekos Stapper™, på et minutt. Skriv det ut, legg det under treet, og la mottakeren lagre det i Google Wallet.",
  alternates: { canonical: "/gavebevis" },
};

const goodToKnow = [
  {
    icon: "/images/gaveguide/glass-Gift.png",
    title: "Beviset er et tillegg",
    body: (
      <>
        Ta vare på ordrebekreftelsen. Gavebeviset forteller mottakeren hva som kommer, men
        kvitteringen og ordrenummeret er det som gjelder ved bytte og retur.
      </>
    ),
  },
  {
    icon: "/images/gaveguide/glass-Wallet.png",
    title: "Google Wallet",
    body: (
      <>
        QR-koden på utskriften og Wallet-lenken du kopierer her, åpner det samme beviset. Hold
        lenken privat. Uten Android virker utskriften akkurat like godt.
      </>
    ),
  },
  {
    icon: "/images/gaveguide/glass-Email.png",
    title: "Bytte av størrelse og farge",
    body: (
      <>
        Mottakeren kan bytte størrelse og farge etter jul. Se{" "}
        <Link href="/frakt-og-retur">frakt og retur</Link> eller kontakt
        kundeservice@utekos.no med ordrenummeret.
      </>
    ),
  },
];

export default function GavebevisPage() {
  return (
    <main className={styles.page}>
      <nav className={styles.localNav} aria-label="Gavebevis">
        <div className={styles.localNavInner}>
          <p className={styles.localNavTitle}>Gavebevis</p>
          <Link href="/produkter/utekos-techdown" className={styles.localNavLink}>
            Se Utekos TechDown™
          </Link>
        </div>
      </nav>

      <div className={styles.shell}>
        <div className={styles.buy}>
          <header className={styles.intro}>
            <h1 className={styles.heading}>Lag et gavebevis og legg det under treet</h1>
            <p className={styles.lead}>
              Rekker ikke gaven frem til julaften? Kryss av for gavebevis når du kjøper{" "}
              <Link href="/produkter/utekos-techdown">TechDown™</Link>, så sender vi deg en A4-PDF på e-post etter betaling.
              Har du allerede bestilt? Lag et personlig gavebevis her for utskrift eller Google Wallet.
            </p>
          </header>

          <GavebevisGenerator />
        </div>
      </div>

      <section className={styles.band} aria-labelledby="gavebevis-godt-a-vite">
        <div className={styles.shell}>
          <h2 id="gavebevis-godt-a-vite" className={styles.bandHeading}>
            Godt å vite om gavebeviset
          </h2>
          <ul className={styles.bandGrid}>
            {goodToKnow.map((item) => (
              <li key={item.title}>
                <Image src={item.icon} alt="" width={56} height={56} className={styles.bandIcon} />
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </li>
            ))}
          </ul>
          <p className={styles.finePrint}>
            Gavebeviset har ingen pengeverdi. Det hører til en gave som allerede er bestilt og
            på vei. Skal mottakeren velge helt selv i stedet, passer et{" "}
            <Link href="/produkter/gavekort">gavekort</Link> bedre.
          </p>
        </div>
      </section>
    </main>
  );
}
