"use client";

import Image from "next/image";
import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import styles from "./techdown-forms.module.css";

const forms = [
  { name: "Full lengde", detail: "Følg alle tre trinnene til plagget henger i full lengde.", film: "techdown-full-lengde.mp4" },
  { name: "Parkas", detail: "Fest nederkanten i ulike høyder for å justere parkaslengden.", film: "techdown-parkas.mp4" },
  { name: "Jakke", detail: "Bruk TechDown som kort jakke.", film: "techdown-jakke.mp4" },
  { name: "Oppjustert", detail: "Stram snoren i livet og heis opp lengden, så plagget ikke subber i bakken.", film: null, model: "/images/frontpage/techdown-3d-poster-oppjustert.webp" },
  { name: "Utekos Bag", detail: "Pakk TechDown i bagen når turen er over.", film: null, image: "/images/campaigns/julegaver/utekos-bag.png" },
] as const;

function FormFilm({ file, label }: { file: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const [playback, setPlayback] = useState<"paused" | "playing" | "ended">("paused");

  function play(video: HTMLVideoElement) {
    void video.play().catch((error: Error) => {
      if (error.name !== "NotAllowedError" && error.name !== "AbortError") setFailed(true);
    });
  }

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
        play(video);
      }
    }, { threshold: 0.25 });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  const Icon = playback === "playing" ? Pause : playback === "ended" ? RotateCcw : Play;
  const action = playback === "playing" ? "Pause" : playback === "ended" ? "Spill igjen" : "Spill av";

  return (
    <>
      <video id="techdown-form-video" ref={ref} src={`/videos/julegaver/${file}`} aria-label={`TechDown i ${label.toLowerCase()}`}
        muted playsInline preload="metadata" onPlaying={() => setPlayback("playing")}
        onPause={event => setPlayback(event.currentTarget.ended ? "ended" : "paused")}
        onEnded={() => setPlayback("ended")} onError={() => setFailed(true)} />
      {!failed && <button type="button" aria-controls="techdown-form-video" className={styles.playback} onClick={() => {
        const video = ref.current;
        if (!video) return;
        if (video.paused) play(video);
        else video.pause();
      }}><Icon size={15} aria-hidden="true" />{action}</button>}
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
          <span className={styles.kicker}>Funksjonen</span>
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
          {"model" in form && <Image src={form.model} width={1200} height={1600}
            sizes="(max-width: 52rem) 80vw, 400px" className={styles.bag}
            alt="Utekos TechDown™ oppjustert på en mannekeng, med nederkanten heist opp til anklene" />}
          {"image" in form && <Image src={form.image} width={1054} height={1843}
            sizes="(max-width: 52rem) 80vw, 310px" className={styles.bag}
            alt="Marineblå Utekos Bag med bærehåndtak og kobberfarget gavesløyfe." />}
          {form.detail && <figcaption aria-live="polite">{form.detail}</figcaption>}
          {"model" in form && <a href="#techdown-3d-heading" className={styles.modelLink}>Utforsk formene i 3D</a>}
        </figure>
      </div>
    </section>
  );
}
