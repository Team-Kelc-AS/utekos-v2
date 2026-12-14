"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./TechDownModelSection.module.css";
import {
  TECHDOWN_DETAILS,
  TECHDOWN_MODEL,
  TECHDOWN_MODES,
  TECHDOWN_VIEWS,
  type TechDownModeId,
} from "./techdown-model-config";
import type { TechDownViewer } from "./techdown-model";

type Status = "poster" | "manual" | "loading" | "ready" | "failed";

type Connection = { saveData?: boolean };

type Props = {
  /** Stillbildet av hver modus, laget med samme kamera som 3D-visningen. */
  posters: Record<TechDownModeId, ReactNode>;
  /** Samme bilder i liten størrelse til modusvelgeren. */
  thumbs: Record<TechDownModeId, ReactNode>;
};

const TURN_STEP = 45;

const modeById = (id: TechDownModeId) =>
  TECHDOWN_MODES.find((mode) => mode.id === id) ?? TECHDOWN_MODES[0];

function nearestView(azimuth: number) {
  for (const view of TECHDOWN_VIEWS) {
    const delta = Math.abs(
      ((((azimuth - view.azimuth) % 360) + 540) % 360) - 180,
    );
    if (delta < 4) return view.azimuth;
  }
  return null;
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path
        d={direction === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Stillbildene står i serverens HTML. three.js og modellen hentes først når besøkende har begynt å rulle,
// seksjonen er omtrent én skjermhøyde unna og nettleseren er ledig; med Datasparing venter vi på et trykk. De to andre modusene
// hentes først når de velges. Uten 3D (Datasparing, uten WebGL eller nett) bytter modusvelgeren stillbilde.
export function TechDownExplorer({ posters, thumbs }: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewerRef = useRef<TechDownViewer | null>(null);
  const startRef = useRef<(() => void) | null>(null);
  const modeRef = useRef<TechDownModeId>(TECHDOWN_MODES[0].id);
  const applyRef = useRef<(id: TechDownModeId) => void>(() => {});
  const [status, setStatus] = useState<Status>("poster");
  const [mode, setMode] = useState<TechDownModeId>(TECHDOWN_MODES[0].id);
  const [swapping, setSwapping] = useState(false);
  const [detail, setDetail] = useState(0);
  const [hint, setHint] = useState(true);
  const [active, setActive] = useState<number | null>(
    TECHDOWN_MODEL.camera.azimuth,
  );

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas || !("IntersectionObserver" in window)) return;

    const controller = new AbortController();
    let idle: number | undefined;
    let timer: number | undefined;
    let started = false;
    let shown: TechDownModeId | null = null;

    const fail = () => {
      if (controller.signal.aborted) return;
      viewerRef.current?.dispose();
      viewerRef.current = null;
      setSwapping(false);
      setStatus("failed");
    };

    const apply = (id: TechDownModeId) => {
      const viewer = viewerRef.current;
      if (!viewer) return;
      setSwapping(shown !== id);
      if (shown === id) return;
      const model = modeById(id);
      viewer.prepare(model).then(() => {
        if (modeRef.current !== id || viewerRef.current !== viewer) return;
        viewer.show(model);
        shown = id;
        setSwapping(false);
      }).catch(() => {
        if (modeRef.current === id && viewerRef.current === viewer) fail();
      });
    };
    applyRef.current = apply;

    const start = () => {
      if (started) return;
      started = true;
      setStatus("loading");
      const first = modeRef.current;
      const model = modeById(first);
      Promise.all([
        import("./techdown-model"),
        fetch(model.url, { signal: controller.signal }),
      ])
        .then(([{ mountTechDownViewer }, response]) =>
          mountTechDownViewer(canvas, {
            model,
            response,
            signal: controller.signal,
            onAzimuth: (azimuth) => setActive(nearestView(azimuth)),
            onInteract: () => setHint(false),
            onLost: fail,
          }),
        )
        .then((viewer) => {
          if (controller.signal.aborted) return viewer.dispose();
          viewerRef.current = viewer;
          shown = first;
          setStatus("ready");
          if (modeRef.current !== first) apply(modeRef.current);
        })
        .catch(() => {
          // Uten WebGL eller nett står stillbildet igjen; siden fungerer som før.
          if (!controller.signal.aborted) setStatus("failed");
        });
    };
    startRef.current = start;

    // 3D-koden skal ikke være med i sidens første last. På mobil ligger scenen innen én skjermhøyde alt
    // når siden åpnes, og mens siden lastes kan den stå enda nærmere (produktene over strømmes inn).
    // Derfor starter vi først når besøkende har begynt å rulle, siden er lastet og nettleseren er ledig,
    // og sjekker da på nytt at scenen fortsatt er nær.
    let near = false;
    const schedule = () => {
      if (started || idle !== undefined || timer !== undefined) return;
      if (!near || window.scrollY < 1 || document.readyState !== "complete")
        return;
      const run = () => {
        idle = undefined;
        timer = undefined;
        if (!near || started) return;
        observer.disconnect();
        gate.abort();
        start();
      };
      if (typeof window.requestIdleCallback === "function")
        idle = window.requestIdleCallback(run, { timeout: 2000 });
      else timer = window.setTimeout(run, 200);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        near = Boolean(entry?.isIntersecting);
        if (!near) return;
        const connection = (
          navigator as Navigator & { connection?: Connection }
        ).connection;
        if (!started && connection?.saveData) {
          observer.disconnect();
          gate.abort();
          setStatus("manual");
          return;
        }
        schedule();
      },
      { rootMargin: "100% 0px" },
    );
    const gate = new AbortController();
    window.addEventListener("scroll", schedule, {
      passive: true,
      signal: gate.signal,
    });
    window.addEventListener("load", schedule, { signal: gate.signal });
    observer.observe(stage);

    return () => {
      observer.disconnect();
      gate.abort();
      if (idle !== undefined) window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
      controller.abort();
      viewerRef.current?.dispose();
      viewerRef.current = null;
      startRef.current = null;
      applyRef.current = () => {};
    };
  }, []);

  // Når 3D-visningen er klar og scenen er godt synlig, dreier modellen litt fram og tilbake én gang.
  useEffect(() => {
    const stage = stageRef.current;
    if (status !== "ready" || !stage) return;
    let timer: number | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        timer = window.setTimeout(() => viewerRef.current?.nudge(), 500);
      },
      { threshold: 0.6 },
    );
    observer.observe(stage);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [status]);

  const select = (id: TechDownModeId) => {
    modeRef.current = id;
    setMode(id);
    applyRef.current(id);
  };

  const turn = (degrees: number) => {
    setHint(false);
    viewerRef.current?.rotateBy(degrees);
  };

  const ready = status === "ready" && !swapping;
  const current = modeById(mode);

  return (
    <>
      <div
        className={styles.model}
        data-state={status}
        data-swapping={swapping || undefined}
      >
        <div
          ref={stageRef}
          className={styles.stage}
          role="group"
          aria-label={`3D-modell av Utekos TechDown™, ${current.label.toLowerCase()}`}
        >
          {TECHDOWN_MODES.map((item) => (
            <div
              key={item.id}
              className={styles.posterSlot}
              hidden={item.id !== mode}
            >
              {posters[item.id]}
            </div>
          ))}
          <canvas
            ref={canvasRef}
            className={styles.canvas}
            aria-hidden="true"
          />
          {ready && (
            <select
              className={styles.detail}
              aria-label="Velg nærbilde"
              value={detail}
              onChange={(event) => {
                const index = event.target.selectedIndex;
                setHint(false);
                setDetail(index);
                viewerRef.current?.focusDetail(TECHDOWN_DETAILS[index]);
              }}
            >
              {TECHDOWN_DETAILS.map(({ label }, index) => (
                <option key={label} value={index}>{label}</option>
              ))}
            </select>
          )}
          <p className={styles.colour}>
            <span className={styles.swatch} aria-hidden="true" />
            <span className={styles.colourPrefix}>Farge: </span>
            Havdyp
          </p>
          <button
            type="button"
            className={`${styles.turn} ${styles.turnLeft}`}
            aria-label="Snu modellen mot venstre"
            disabled={!ready}
            onClick={() => turn(-TURN_STEP)}
          >
            <Chevron direction="left" />
          </button>
          <button
            type="button"
            className={`${styles.turn} ${styles.turnRight}`}
            aria-label="Snu modellen mot høyre"
            disabled={!ready}
            onClick={() => turn(TURN_STEP)}
          >
            <Chevron direction="right" />
          </button>
          {ready && hint && (
            <p className={styles.hint} aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18">
                <path
                  d="M8 7l-5 5 5 5M16 7l5 5-5 5M3 12h18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Dra for å snu
            </p>
          )}
          {status === "manual" && (
            <button
              type="button"
              className={styles.load}
              onClick={() => startRef.current?.()}
            >
              Vis i 3D
            </button>
          )}
        </div>
        {/* Raden står alltid i layouten (skjult til visningen er klar), så ingenting flytter seg når den vises. */}
        <div className={styles.views} role="group" aria-label="Velg vinkel">
          {TECHDOWN_VIEWS.map((view) => (
            <button
              key={view.azimuth}
              type="button"
              className={styles.view}
              aria-pressed={active === view.azimuth}
              disabled={!ready}
              onClick={() => {
                setHint(false);
                viewerRef.current?.setAzimuth(view.azimuth);
              }}
            >
              {view.label}
            </button>
          ))}
        </div>
        <p className={styles.status} role="status">
          {status === "failed"
            ? "Viser stillbilder. 3D er utilgjengelig."
            : status === "loading" || swapping
            ? "Laster 3D-visningen"
            : ready
              ? "3D-visningen er klar"
              : ""}
        </p>
      </div>

      <fieldset className={styles.modes}>
        <legend className={styles.modesLegend}>Velg modus</legend>
        <div className={styles.modeList}>
          {TECHDOWN_MODES.map((item) => (
            <label key={item.id} className={styles.mode}>
              <input
                type="radio"
                name="techdown-modus"
                value={item.id}
                checked={mode === item.id}
                onChange={() => select(item.id)}
              />
              <span className={styles.modeCard}>
                <span className={styles.modeThumb}>{thumbs[item.id]}</span>
                <span className={styles.modeLabel}>{item.label}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    </>
  );
}
