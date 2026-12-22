import "server-only";

import type { Metadata } from "next";
import Link from "next/link";

import GavebevisGenerator from "./GavebevisGenerator";
import styles from "./gavebevis.module.css";

export const metadata: Metadata = {
  title: "Gavebevis – skriv ut og legg under treet",
  description:
    "Rekker ikke julegaven frem i tide? Lag et gavebevis for Utekos TechDown™ eller Stapper™ på et minutt. Skriv det ut, legg det under treet, og la mottakeren lagre det i Google Wallet.",
  alternates: { canonical: "/gavebevis" },
};

export default function GavebevisPage() {
  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <header className={styles.intro}>
          <h1 className={styles.heading}>Rekker ikke gaven frem til julaften?</h1>
          <p className={styles.lead}>
            Lag et gavebevis på et minutt. Skriv det ut og legg det under treet — plagget er
            allerede bestilt og på vei. Mottakeren kan også lagre beviset i Google Wallet med
            QR-koden på kortet.
          </p>
          <ol className={styles.steps}>
            <li>
              <strong>Bestill gaven</strong> på utekos.no som vanlig.
            </li>
            <li>
              <strong>Skriv kortet</strong> her, med navn og en hilsen.
            </li>
            <li>
              <strong>Skriv ut beviset</strong> og legg det under treet julaften.
            </li>
          </ol>
          <p className={styles.note}>
            Har du ikke bestilt ennå? Se{" "}
            <Link href="/produkter/utekos-techdown">Utekos TechDown™</Link> og{" "}
            <Link href="/produkter/utekos-stapper">Utekos Stapper™</Link>. Skal mottakeren velge
            helt selv i stedet, passer et <Link href="/produkter/gavekort">gavekort</Link>{" "}
            bedre — det er en pengeverdi, mens gavebeviset hører til en gave som allerede er
            på vei.
          </p>
        </header>

        <GavebevisGenerator />

        <section className={styles.help} aria-labelledby="gavebevis-help">
          <h2 id="gavebevis-help" className={styles.helpHeading}>
            Godt å vite
          </h2>
          <div className={styles.helpGrid}>
            <div>
              <h3>Beviset er et tillegg</h3>
              <p>
                Ta vare på ordrebekreftelsen. Gavebeviset forteller mottakeren hva som kommer,
                men kvitteringen og ordrenummeret er det som gjelder ved bytte og retur.
              </p>
            </div>
            <div>
              <h3>Bytte av størrelse og farge</h3>
              <p>
                Mottakeren kan bytte størrelse og farge etter jul. Se{" "}
                <Link href="/frakt-og-retur">frakt og retur</Link> eller kontakt
                kundeservice@utekos.no med ordrenummeret.
              </p>
            </div>
            <div>
              <h3>Google Wallet</h3>
              <p>
                QR-koden på utskriften og Wallet-lenken du kopierer her, åpner det samme
                beviset. Hold lenken privat, og velg Google-kontoen som brukes i Wallet på
                telefonen. Uten Android virker utskriften akkurat like godt.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
