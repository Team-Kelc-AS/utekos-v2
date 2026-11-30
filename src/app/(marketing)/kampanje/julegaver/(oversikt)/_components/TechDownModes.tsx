import Image from "next/image";
import { ModeFilm } from "./ModeFilm";
import styles from "./campaign.module.css";

/*
 * Mode texts restate `src/lib/products/content.ts` (3-i-1-funksjonalitet,
 * YKK® Dual V-Zip™) and /handlehjelp/funksjonalitet. Media are unaltered
 * frames and clips from the owner's real length-change footage (Opp/Ned,
 * Desktop/Utekos/Utekos_V2, exported 29.11.2026). No approved frame shows the
 * raised («oppfestet») state, so that state is presented truthfully from the
 * full-length photograph instead of a simulated garment.
 */
const MODES = [
  {
    value: "parkas",
    name: "Parkas",
    summary: "For turer og varig bevegelsesfrihet.",
    detail:
      "Gjennom YKK® Dual V-Zip™ når du heisesystemet på innsiden. Du trekker opp lengden og låser den i parkasmodus uten å slippe kulden inn.",
  },
  {
    value: "oppfestet",
    name: "Oppfestet",
    summary: "For en kort tur inn eller et ærend.",
    detail:
      "Stram snoren i livet, så løftes lengden og plagget subber ikke i bakken. Du beholder varmen mens du beveger deg.",
  },
  {
    value: "full",
    name: "Full lengde",
    summary: "For stillesitting og maksimal varme.",
    detail:
      "Plagget henger i full lengde og isolerer hele kroppen – på terrassen, i solveggen eller i hengekøya.",
  },
] as const;

export function TechDownModes() {
  return (
    <section
      id="funksjonen"
      className={`${styles.section} ${styles.function}`}
      aria-labelledby="funksjonen-tittel"
      data-journey-section="three_in_one"
    >
      <div className={`${styles.inner} ${styles.modes}`} data-techdown-modes>

        <div className={styles.modesHead}>
          <span className={styles.kicker}>Funksjonen</span>
          <h2 id="funksjonen-tittel" className={styles.h2}>
            Én TechDown. Tre lengder.
          </h2>
          <p className={styles.intro}>
            Utekos TechDown™ har 3-i-1-funksjon: du veksler mellom parkas, oppfestet og full lengde etter hva dagen
            krever. Velg en lengde for å se forskjellen.
          </p>
        </div>
        <figure className={styles.modesStage}>
          <Image
            className={styles.modeImage}
            data-mode="parkas"
            src="/images/campaigns/julegaver/2026/techdown-modus-parkas-1080x1920.webp"
            width={1080}
            height={1920}
            alt=""
            sizes="(min-width: 960px) 440px, 90vw"
          />
          <Image
            className={styles.modeImage}
            data-mode="full"
            src="/images/campaigns/julegaver/2026/techdown-modus-full-1080x1920.webp"
            width={1080}
            height={1920}
            alt=""
            sizes="(min-width: 960px) 440px, 90vw"
          />
          <ModeFilm />
          <p className={styles.stageNote}>
            Bildet viser full lengde. Oppfestet tar utgangspunkt i den, og lengden løftes med snoren i livet.
          </p>
          <figcaption className={styles.srOnly}>
            Utekos TechDown™ i Havdyp fotografert i studio. Bildet følger lengden du velger.
          </figcaption>
        </figure>
        <div className={styles.modesControls}>
          <fieldset className={styles.modeChoices}>
            <legend>Velg lengde</legend>
            {MODES.map((mode) => (
              <label key={mode.value} className={styles.modeOption}>
                <input
                  type="radio"
                  name="techdown-modus"
                  value={mode.value}
                  defaultChecked={mode.value === "full"}
                  data-tracking-cta={`julegaver-modus-${mode.value}`}
                  data-tracking-destination="/kampanje/julegaver"
                />
                <span>
                  <span className={styles.modeName}>{mode.name}</span>
                  <span className={styles.modeSummary}>{mode.summary}</span>
                  <span className={styles.modeDetail}>{mode.detail}</span>
                </span>
              </label>
            ))}
          </fieldset>
          <div className={styles.details}>
            <figure>
              <Image
                src="/images/campaigns/julegaver/2026/techdown-detalj-glidelas-1200x1500.webp"
                width={1200}
                height={1500}
                alt="Nærbilde av YKK-glidelåsen på Utekos TechDown™ med oransje snor og glidelåshempe med Utekos-stjernen."
                sizes="(min-width: 960px) 260px, 45vw"
              />
              <figcaption>YKK® Dual V-Zip™ med oransje snor</figcaption>
            </figure>
            <figure>
              <Image
                src="/images/campaigns/julegaver/2026/techdown-detalj-merke-1200x1500.webp"
                width={1200}
                height={1500}
                alt="Nærbilde av det runde Utekos-merket med oransje stjerne og ordmerke på ermet."
                sizes="(min-width: 960px) 260px, 45vw"
              />
              <figcaption>Originalmerket på ermet</figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
