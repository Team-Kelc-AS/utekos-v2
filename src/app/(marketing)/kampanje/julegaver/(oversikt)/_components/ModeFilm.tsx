"use client";

import { useEffect, useRef } from "react";
import styles from "./campaign.module.css";

type Visual = "parkas" | "full";

/**
 * Progressive enhancement for the TechDown length selector.
 *
 * The radios are the single source of truth and CSS shows the matching still
 * without JavaScript. This component only adds the real filmed transition
 * between parkas and full length:
 * - start: the previous still is held until the film renders its first frame;
 * - middle: the film plays at original speed above the stills;
 * - end: the film fades out over the identical last frame;
 * - reverse: the other clip (Opp/Ned) is used, never a reversed or simulated one;
 * - interruption: a new choice stops the film and the latest choice wins;
 * - reduced motion, Save-Data, slow or failed media: the still changes directly.
 */
export function ModeFilm() {
  const up = useRef<HTMLVideoElement>(null);
  const down = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const upFilm = up.current;
    const downFilm = down.current;
    const root = upFilm?.closest<HTMLElement>("[data-techdown-modes]");
    if (!upFilm || !downFilm || !root) return;
    const films = [upFilm, downFilm];
    const radios = [...root.querySelectorAll<HTMLInputElement>('input[name="techdown-modus"]')];
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const saveData = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
    const visualOf = (value: string | undefined): Visual => (value === "parkas" ? "parkas" : "full");
    let visual = visualOf(radios.find((radio) => radio.checked)?.value);
    let token = 0;
    let startTimer: ReturnType<typeof setTimeout> | undefined;

    const release = () => {
      clearTimeout(startTimer);
      delete root.dataset.hold;
    };
    const stop = () => {
      release();
      for (const film of films) {
        film.pause();
        delete film.dataset.active;
      }
    };

    const preload = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting) || saveData || reduce.matches) return;
        preload.disconnect();
        for (const film of films) {
          film.preload = "auto";
          film.load();
        }
      },
      { rootMargin: "320px 0px" },
    );
    preload.observe(root);

    const onChange = (event: Event) => {
      const radio = event.target as HTMLInputElement;
      const target = visualOf(radio.value);
      const from = visual;
      visual = target;
      const current = ++token;
      stop();
      if (from === target || reduce.matches || saveData) return;
      const film = target === "parkas" ? upFilm : downFilm;
      root.dataset.hold = from;
      const show = () => {
        if (current !== token) return;
        film.dataset.active = "";
        // The still underneath switches while the film covers it.
        requestAnimationFrame(release);
      };
      film.addEventListener("playing", show, { once: true });
      film.onended = () => {
        if (current === token) delete film.dataset.active;
      };
      film.onerror = () => {
        if (current === token) stop();
      };
      // Media that cannot start promptly must not delay the visible change.
      startTimer = setTimeout(() => {
        if (current !== token || film.dataset.active !== undefined) return;
        film.removeEventListener("playing", show);
        stop();
      }, 700);
      try {
        film.currentTime = 0;
      } catch {
        // Seeking before metadata is available is harmless to skip.
      }
      film.play().catch(() => {
        if (current === token) stop();
      });
    };

    const onMotionChange = () => {
      if (reduce.matches) stop();
    };

    radios.forEach((radio) => radio.addEventListener("change", onChange));
    reduce.addEventListener("change", onMotionChange);
    return () => {
      token++;
      stop();
      preload.disconnect();
      radios.forEach((radio) => radio.removeEventListener("change", onChange));
      reduce.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    <>
      <video
        ref={up}
        className={styles.modeFilm}
        src="/videos/julegaver/techdown-opp-720.mp4"
        muted
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        disablePictureInPicture
        aria-label="Utekos TechDown™ fra full lengde til parkas"
        data-tracking-video="julegaver-techdown-full-til-parkas"
      />
      <video
        ref={down}
        className={styles.modeFilm}
        src="/videos/julegaver/techdown-ned-720.mp4"
        muted
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        disablePictureInPicture
        aria-label="Utekos TechDown™ fra parkas til full lengde"
        data-tracking-video="julegaver-techdown-parkas-til-full"
      />
    </>
  );
}
