"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./TechDownModelSection.module.css";
import { TECHDOWN_MODEL, TECHDOWN_VIEWS } from "./techdown-model-config";
import type { TechDownViewer } from "./techdown-model";

type Status = "poster" | "manual" | "loading" | "ready" | "failed";

type Connection = { saveData?: boolean };

function nearestView(azimuth: number) {
  for (const view of TECHDOWN_VIEWS) {
    const delta = Math.abs(
      ((((azimuth - view.azimuth) % 360) + 540) % 360) - 180,
    );
    if (delta < 4) return view.azimuth;
  }
  return null;
}

// Stillbildet (children) står i serverens HTML. three.js og modellen hentes først når seksjonen er
// omtrent én skjermhøyde unna og nettleseren er ledig; med Datasparing venter vi på et trykk.
export function TechDownModelStage({ children }: { children: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewerRef = useRef<TechDownViewer | null>(null);
  const startRef = useRef<(() => void) | null>(null);
  const [status, setStatus] = useState<Status>("poster");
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

    const start = () => {
      if (started) return;
      started = true;
      setStatus("loading");
      import("./techdown-model")
        .then(({ mountTechDownViewer }) =>
          mountTechDownViewer(canvas, {
            signal: controller.signal,
            onAzimuth: (azimuth) => setActive(nearestView(azimuth)),
            onLost: () => {
              viewerRef.current?.dispose();
              viewerRef.current = null;
              setStatus("failed");
            },
          }),
        )
        .then((viewer) => {
          if (controller.signal.aborted) return viewer.dispose();
          viewerRef.current = viewer;
          setStatus("ready");
        })
        .catch(() => {
          // Uten WebGL eller nett står stillbildet igjen; siden fungerer som før.
          if (!controller.signal.aborted) setStatus("failed");
        });
    };
    startRef.current = start;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        const connection = (
          navigator as Navigator & { connection?: Connection }
        ).connection;
        if (connection?.saveData) {
          setStatus("manual");
          return;
        }
        if (typeof window.requestIdleCallback === "function")
          idle = window.requestIdleCallback(start, { timeout: 2000 });
        else timer = window.setTimeout(start, 200);
      },
      { rootMargin: "100% 0px" },
    );
    observer.observe(stage);

    return () => {
      observer.disconnect();
      if (idle !== undefined) window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
      controller.abort();
      viewerRef.current?.dispose();
      viewerRef.current = null;
      startRef.current = null;
    };
  }, []);

  return (
    <div className={styles.model} data-state={status}>
      <div
        ref={stageRef}
        className={styles.stage}
        role="group"
        aria-label="3D-modell av Utekos TechDown™"
      >
        {children}
        <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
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
            disabled={status !== "ready"}
            onClick={() => viewerRef.current?.setAzimuth(view.azimuth)}
          >
            {view.label}
          </button>
        ))}
      </div>
      <p className={styles.status} role="status">
        {status === "loading"
          ? "Laster 3D-visningen"
          : status === "ready"
            ? "3D-visningen er klar"
            : ""}
      </p>
    </div>
  );
}
