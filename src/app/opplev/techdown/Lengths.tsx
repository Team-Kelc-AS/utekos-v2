import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Rotate3D } from "lucide-react";
import { TECHDOWN_MODES } from "@/components/frontpage/techdown-model-config";
import type { TechDownViewer } from "@/components/frontpage/techdown-model";
import s from "./story.module.css";

const descriptions = [
  "Trekk bena inn i varmen når du setter deg ned. Den lange delen omslutter deg helt ned til føttene.",
  "Stram snoren i livet og heis opp lengden. Nå kan du reise deg og hente mer kaffe.",
  "Brett den nedre delen opp og stram i livet. Da får du beina fri til å gå.",
];
const posters = ["forstevisning", "oppjustert", "parkas"];
const angles = [23, -38, 35];

export function Lengths() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const viewer = useRef<TechDownViewer | null>(null);
  const [near, setNear] = useState(false);
  const [mode, setMode] = useState(0);
  const [loaded, setLoaded] = useState(-1);
  const [fallback, setFallback] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const active = TECHDOWN_MODES[mode];
  const ready = !fallback && mode === loaded;

  useEffect(() => {
    const el = section.current!;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "400px" },
    );
    observer.observe(el);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      const rect = el.getBoundingClientRect();
      const span = rect.height - el.children[0].clientHeight;
      if (reduced.matches || span < 10 || rect.top > 2 || rect.bottom < 0)
        return;
      setMode(Math.max(0, Math.min(2, Math.round((-2 * rect.top) / span))));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
    };
  }, []);

  useEffect(() => {
    if (!near) return;
    const control = new AbortController();
    const { signal } = control;
    const mount = async () => {
      const { mountTechDownViewer } = await import(
        "@/components/frontpage/techdown-model"
      );
      if (signal.aborted) return;
      const mounted = await mountTechDownViewer(canvas.current!, {
        model: TECHDOWN_MODES[0],
        signal,
        onLost: () => {
          if (!signal.aborted) setFallback(true);
        },
      });
      if (signal.aborted) {
        mounted.dispose();
        return;
      }
      viewer.current = mounted;
      setLoaded(0);
    };
    mount().catch(() => {
      if (!signal.aborted) setFallback(true);
    });
    return () => {
      control.abort();
      viewer.current?.dispose();
      viewer.current = null;
    };
  }, [near, attempt]);

  useEffect(() => {
    if (fallback || loaded < 0 || loaded === mode) return;
    const instance = viewer.current;
    if (!instance) return;
    let current = true;
    instance
      .prepare(active)
      .then(() => {
        if (!current) return;
        instance.show(active);
        instance.setAzimuth(angles[mode]);
        setLoaded(mode);
      })
      .catch(() => {
        if (current) setFallback(true);
      });
    return () => {
      current = false;
    };
  }, [active, mode, loaded, fallback]);

  function choose(index: number) {
    const el = section.current!;
    const span = el.offsetHeight - el.children[0].clientHeight;
    if (span > 10)
      window.scrollTo({
        top: scrollY + el.getBoundingClientRect().top + (span * index) / 2,
        behavior: "instant",
      });
    setMode(index);
  }
  function rotate(delta: number) {
    viewer.current?.rotateBy(delta);
  }
  return (
    <section
      className={s.track}
      id="funksjoner"
      ref={section}
      aria-labelledby="lengder"
    >
      <div className={s.studio}>
        <div className={s.intro}>
          <h2 id="lengder">
            Ett plagg. <br />
            Tre lengder.
          </h2>
          <p aria-live="polite">{descriptions[mode]}</p>
          <div className={s.modes} role="group" aria-label="Velg lengde">
            {TECHDOWN_MODES.map((item, i) => (
              <button
                key={item.id}
                aria-pressed={i === mode}
                onClick={() => choose(i)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <div className={s.stage}>
          <div className={s.frame}>
            {/* The poster uses the same camera and transparent composition as the viewer. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={"/images/techdown-3d/" + posters[mode] + ".webp"}
              alt={"TechDown i " + active.label.toLowerCase()}
              loading="lazy"
              style={{ opacity: ready ? 0 : 1 }}
            />
            <canvas
              key={attempt}
              ref={canvas}
              tabIndex={ready ? 0 : -1}
              aria-label="Drei plagget med piltastene"
              style={{ opacity: ready ? 1 : 0 }}
              onKeyDown={(e) => {
                if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                  e.preventDefault();
                  rotate(e.key === "ArrowLeft" ? -45 : 45);
                }
              }}
            />
          </div>
          <div className={s.turn}>
            {fallback ? (
              <>
                <span>Viser stillbilde</span>
                <button
                  onClick={() => {
                    setLoaded(-1);
                    setFallback(false);
                    setAttempt((a) => a + 1);
                  }}
                >
                  Prøv 3D igjen
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => rotate(-45)}
                  disabled={!ready}
                  aria-label="Drei mot venstre"
                >
                  <ChevronLeft />
                </button>
                <Rotate3D aria-hidden size={19} />
                <span>{ready ? "Dra for å rotere" : "Laster 3D …"}</span>
                <button
                  onClick={() => rotate(45)}
                  disabled={!ready}
                  aria-label="Drei mot høyre"
                >
                  <ChevronRight />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
