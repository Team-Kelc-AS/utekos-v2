"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  FITTING_MODES,
  FITTING_SIZES,
  HEIGHT,
  clampHeight,
  guideSize,
  hemCm,
  type FittingModeId,
  type FittingSizeId,
} from "./fitting-room-config";
import type { FittingLabel, FittingScene } from "./fitting-room-scene";

type Status = "idle" | "loading" | "ready" | "failed";

const VIEWS = [
  { label: "Forfra", azimuth: 0 },
  { label: "Fra siden", azimuth: 90 },
  { label: "Bakfra", azimuth: 180 },
] as const;

const choice =
  "flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-white/25 px-4 py-2 text-sm font-bold transition-colors has-checked:border-[#f0eee9] has-checked:bg-[#f0eee9] has-checked:text-[#001211] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#75dbd3]";
const button =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-white/25 px-4 py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#75dbd3] disabled:opacity-40";

function describeHem(cm: number) {
  const rounded = Math.round(Math.abs(cm));
  return cm >= 0 ? `${rounded} cm over gulvet` : `${rounded} cm forbi fotsålene`;
}

// Tabellen og kontrollene står i serverens HTML og virker uten 3D. three.js og modellene (ca. 2,8 MB for
// første visning) hentes først når besøkende trykker «Vis i 3D».
export function TechDownFittingRoom() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<FittingScene | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [height, setHeight] = useState<number>(HEIGHT.initial);
  const [heightText, setHeightText] = useState(String(HEIGHT.initial));
  const [size, setSize] = useState<FittingSizeId>("stor");
  const [mode, setMode] = useState<FittingModeId>("parkas");
  const [compare, setCompare] = useState(false);
  const [labels, setLabels] = useState<FittingLabel[]>([]);
  const [hint, setHint] = useState(true);

  const guide = guideSize(height);
  const modeInfo = FITTING_MODES.find((item) => item.id === mode)!;

  useEffect(() => {
    const scene = sceneRef.current;
    if (status !== "ready" || !scene) return;
    scene.update({ height, size, mode, compare }).catch(() => setStatus("failed"));
  }, [status, height, size, mode, compare]);

  useEffect(
    () => () => {
      abortRef.current?.abort();
      sceneRef.current?.dispose();
      sceneRef.current = null;
    },
    [],
  );

  function changeHeight(value: number) {
    const next = clampHeight(value);
    setHeight(next);
    setHeightText(String(next));
    const match = guideSize(next);
    if (match) setSize(match.id);
  }

  function start() {
    const canvas = canvasRef.current;
    if (!canvas || status === "loading" || status === "ready") return;
    const controller = new AbortController();
    abortRef.current = controller;
    setStatus("loading");
    import("./fitting-room-scene")
      .then(({ mountFittingRoom }) =>
        mountFittingRoom(canvas, {
          signal: controller.signal,
          onLabels: setLabels,
          onInteract: () => setHint(false),
          onLost: () => {
            sceneRef.current?.dispose();
            sceneRef.current = null;
            setStatus("failed");
          },
        }),
      )
      .then(async (scene) => {
        if (controller.signal.aborted) return scene.dispose();
        await scene.update({ height, size, mode, compare });
        sceneRef.current = scene;
        setStatus("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("failed");
      });
  }

  const ready = status === "ready";

  return (
    <section
      id="proverom"
      aria-labelledby="proverom-heading"
      className="my-10 scroll-mt-28 overflow-hidden rounded-2xl border border-white/20 bg-[linear-gradient(145deg,#173e3b,#071f20)] text-[#f0eee9]"
    >
      <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="p-5 sm:p-8">
          <h2 id="proverom-heading" className="mt-0 text-2xl font-extrabold">
            Hvor langt rekker plagget?
          </h2>
          <p>
            Skriv inn høyden din. Du ser hvor nederkanten havner i hver størrelse, målt fra hettesømmen midt bak
            med plaggmålene våre.
          </p>

          <div className="mt-6 grid gap-2">
            <label htmlFor="proverom-hoyde" className="text-sm font-bold">
              Din høyde
            </label>
            <div className="flex items-center gap-3">
              <input
                id="proverom-hoyde"
                type="number"
                inputMode="numeric"
                min={HEIGHT.min}
                max={HEIGHT.max}
                step={1}
                value={heightText}
                onChange={(event) => setHeightText(event.target.value)}
                onBlur={() => changeHeight(Number(heightText))}
                onKeyDown={(event) => {
                  if (event.key === "Enter") changeHeight(Number(heightText));
                }}
                className="min-h-11 w-24 rounded-xl border border-white/25 bg-[#001211] px-3 text-lg font-bold text-[#f0eee9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#75dbd3]"
              />
              <span>cm</span>
            </div>
            <input
              type="range"
              aria-label="Din høyde i centimeter"
              min={HEIGHT.min}
              max={HEIGHT.max}
              step={1}
              value={height}
              onChange={(event) => changeHeight(Number(event.target.value))}
              className="w-full accent-[#e35205]"
            />
          </div>

          <fieldset className="mt-6 border-0 p-0">
            <legend className="mb-2 text-sm font-bold">Størrelse</legend>
            <div className="flex flex-wrap gap-2">
              {FITTING_SIZES.map((item) => (
                <label key={item.id} className={choice}>
                  <input
                    type="radio"
                    name="proverom-storrelse"
                    value={item.id}
                    checked={!compare && size === item.id}
                    onChange={() => {
                      setSize(item.id);
                      setCompare(false);
                    }}
                    className="sr-only"
                  />
                  {item.label}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-6 border-0 p-0">
            <legend className="mb-2 text-sm font-bold">Modus</legend>
            <div className="flex flex-wrap gap-2">
              {FITTING_MODES.map((item) => (
                <label key={item.id} className={choice}>
                  <input
                    type="radio"
                    name="proverom-modus"
                    value={item.id}
                    checked={mode === item.id}
                    onChange={() => setMode(item.id)}
                    className="sr-only"
                  />
                  {item.label}
                </label>
              ))}
            </div>
            <p className="mb-0 text-sm" aria-live="polite">
              {modeInfo.detail}
            </p>
          </fieldset>

          <label className="mt-6 flex min-h-11 cursor-pointer items-center gap-3 text-sm font-bold">
            <input
              type="checkbox"
              checked={compare}
              onChange={(event) => setCompare(event.target.checked)}
              className="size-5 accent-[#e35205]"
            />
            Sammenlign alle fire størrelser
          </label>

          <p className="mt-6 mb-2" aria-live="polite">
            Høydeguiden for {height} cm:{" "}
            <strong>{guide ? `${guide.label} (${guide.guide})` : "ingen størrelse i høydeguiden"}</strong>
          </p>
          <table className="my-0 w-full text-sm">
            <caption className="sr-only">
              Nederkanten i {modeInfo.label.toLowerCase()} for en person på {height} cm
            </caption>
            <thead>
              <tr>
                <th scope="col" className="text-left">
                  Størrelse
                </th>
                <th scope="col" className="text-right">
                  Rygglengde
                </th>
                <th scope="col" className="text-right">
                  Nederkant
                </th>
              </tr>
            </thead>
            <tbody>
              {FITTING_SIZES.map((item) => {
                const selected = compare || item.id === size;
                return (
                  <tr key={item.id} className={selected ? "font-bold" : "opacity-75"}>
                    <th scope="row" className="text-left">
                      {item.label}
                    </th>
                    <td className="text-right">{item[mode]} cm</td>
                    <td className="text-right">{describeHem(hemCm(height, item, mode))}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mb-0 text-xs text-[#f0eee9]/80">
            Middels, Stor og Større er beregnet fra Liten-modellen etter plaggmålene. Figuren er skalert til
            høyden din, ikke til kroppsformen. Høydeguiden er veiledende; dette er ikke en personlig anbefaling.
          </p>
        </div>

        <div className="flex min-h-[32rem] flex-col bg-[radial-gradient(ellipse_at_center,#245b59_0%,#0a2d30_55%,#041a1c_100%)]">
          <div className="relative flex-1">
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="absolute inset-0 size-full touch-pan-y"
              style={{ visibility: ready ? "visible" : "hidden" }}
            />
            {ready &&
              labels.map((label) => (
                <span
                  key={label.id}
                  aria-hidden="true"
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-full rounded-full bg-[#001211]/80 px-2 py-0.5 text-xs font-bold"
                  style={{ left: label.x, top: label.y }}
                >
                  {FITTING_SIZES.find((item) => item.id === label.id)?.label}
                </span>
              ))}
            {!ready && (
              <div className="absolute inset-0 flex flex-col items-center justify-end gap-3 p-6 text-center">
                <Image src={mode === "parkas" ? "/images/frontpage/techdown-3d-poster-parkas.webp" : "/images/frontpage/techdown-3d-poster.webp"} alt="" width={1200} height={1600} sizes="(max-width: 900px) 90vw, 480px" className="min-h-0 w-full flex-1 object-contain" />
                {status === "failed" ? (
                  <p className="m-0">3D-visningen kunne ikke vises på denne enheten. Tabellen gjelder fortsatt.</p>
                ) : (
                  <>
                    <button type="button" className={button} onClick={start} disabled={status === "loading"}>
                      {status === "loading" ? "Laster 3D …" : "Vis i 3D"}
                    </button>
                    <p className="m-0 text-xs text-[#f0eee9]/80">Henter omtrent 3 MB.</p>
                  </>
                )}
              </div>
            )}
          </div>
          {ready && (
            <div className="grid gap-2 px-4 pt-2 pb-4">
              <p className="m-0 text-center text-xs" aria-hidden="true">
                {hint ? "Dra sideveis for å snu figuren. " : ""}Den oransje streken er nederkanten.
              </p>
              <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Velg vinkel">
                {VIEWS.map((view) => (
                  <button
                    key={view.azimuth}
                    type="button"
                    className={button}
                    onClick={() => {
                      setHint(false);
                      sceneRef.current?.setAzimuth(view.azimuth);
                    }}
                  >
                    {view.label}
                  </button>
                ))}
              </div>
            </div>
          )}
          <p className="sr-only" role="status">
            {status === "loading" ? "Laster 3D-visningen" : ready ? "3D-visningen er klar" : ""}
          </p>
        </div>
      </div>
    </section>
  );
}
