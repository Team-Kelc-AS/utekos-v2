"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./techdown-forms.module.css";

const forms = [
  { name: "Full lengde", detail: "La plagget falle helt ned når du setter deg.", film: "techdown-full-lengde.mp4" },
  { name: "Parkas", detail: "Løft nederkanten til parkaslengde for mer plass til steget.", film: "techdown-parkas.mp4" },
  { name: "Jakke", detail: "Trekk plagget opp til den korteste lengden.", film: "techdown-jakke.mp4" },
  { name: "Oppjustert", detail: "", film: null },
  { name: "TechDown Bag", detail: "Pakk TechDown i bagen når turen er over.", film: null },
] as const;

function FormFilm({ file, label }: { file: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let started = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        video.pause();
      } else if (!started && !reduceMotion.matches) {
        started = true;
        // Native controls remain available when the browser requires a gesture.
        void video.play().catch((error: Error) => {
          if (error.name !== "NotAllowedError" && error.name !== "AbortError") setFailed(true);
        });
      }
    }, { threshold: 0.25 });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <video ref={ref} src={`/videos/julegaver/${file}`} aria-label={`TechDown i ${label.toLowerCase()}`}
        controls muted playsInline preload="metadata" onError={() => setFailed(true)} />
      {failed && <p role="status">Filmen kunne ikke lastes. <a href={`/videos/julegaver/${file}`}>Åpne klippet</a></p>}
    </>
  );
}

export function TechDownForms() {
  const [selected, setSelected] = useState(0);
  const form = forms[selected];

  return (
    <section id="funksjonen" className={styles.section} aria-labelledby="funksjonen-tittel" data-journey-section="three_in_one">
      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={styles.kicker}>Funksjonen</p>
          <h2 id="funksjonen-tittel">Formskifte</h2>
          <p className={styles.intro}>Én TechDown, fra full lengde til kort jakke. Velg en form og se hvordan lengden endrer seg.</p>
          <fieldset className={styles.choices}>
            <legend className="sr-only">Velg TechDown-form</legend>
            {forms.map((item, index) => (
              <label key={item.name} className={styles.choice}>
                <input type="radio" name="techdown-form" checked={selected === index} onChange={() => setSelected(index)} aria-controls="techdown-film" />
                <span className={styles.number}>{index + 1}</span>
                <span>{item.name}</span>
              </label>
            ))}
          </fieldset>
        </div>
        <figure className={styles.stage} id="techdown-film" aria-label={form.name}>
          {form.film && <FormFilm key={form.film} file={form.film} label={form.name} />}
          {form.detail && <figcaption aria-live="polite">{form.detail}</figcaption>}
        </figure>
      </div>
    </section>
  );
}
