import "server-only";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { googleSansFlex } from "@/lib/fonts";
import poster from "../../../../public/images/frontpage/techdown-3d-poster.webp";
import styles from "./TechDownModelSection.module.css";
import { TechDownModelStage } from "./TechDownModelStage";
import { TECHDOWN_MODEL } from "./techdown-model-config";

// Stillbildet er tatt fra den samme 3D-modellen og kameraet (techdown-model-config.ts), så seksjonen
// ser ferdig ut før 3D-visningen er lastet, og byttet skjer uten hopp.
export function TechDownModelSection() {
  return (
    <section
      aria-labelledby="techdown-3d-heading"
      className={`${googleSansFlex.variable} ${styles.section}`}
    >
      <div className={styles.inner}>
        <div className={styles.copy}>
          <h2 id="techdown-3d-heading">Se Utekos TechDown™ fra alle kanter</h2>
          <p className={styles.intro}>
            Dra i modellen for å se hette, glidelåser og mansjetter fra den
            vinkelen du vil.
          </p>
          <p className={styles.body}>
            I den fulle 3D-visningen kan du følge hvordan plagget går fra full
            lengde til parkas og oppjustert.
          </p>
          <div className={styles.actions}>
            <Link
              href="/produkter/utekos-techdown"
              className={styles.secondary}
            >
              Se TechDown™
            </Link>
            <a href={TECHDOWN_MODEL.fullViewerUrl} className={styles.ghost}>
              Åpne den fulle 3D-visningen
              <ArrowRight size={18} aria-hidden />
            </a>
          </div>
        </div>
        <TechDownModelStage>
          <Image
            src={poster}
            alt="Utekos TechDown™ i full lengde på en mannekeng, sett skrått forfra"
            sizes="(min-width: 1024px) 34rem, (min-width: 640px) 28rem, 100vw"
            className={styles.poster}
          />
        </TechDownModelStage>
      </div>
    </section>
  );
}
