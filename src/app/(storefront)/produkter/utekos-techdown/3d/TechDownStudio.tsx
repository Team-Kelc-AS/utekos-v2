"use client";

import Image from "next/image";
import { useRef, type KeyboardEvent } from "react";
import {
  Maximize,
  Minimize,
  Pause,
  Plus,
  Rotate3D,
  RotateCcw,
  RotateCw,
  Undo2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import full from "@public/images/frontpage/techdown-3d-poster.webp";
import raised from "@public/images/frontpage/techdown-3d-poster-oppjustert.webp";
import parka from "@public/images/frontpage/techdown-3d-poster-parkas.webp";
import {
  TECHDOWN_DETAILS,
  TECHDOWN_MODES,
  TECHDOWN_VIEWS,
} from "@/components/frontpage/techdown-model-config";
import { useExpandedStage } from "./useExpandedStage";
import { useStudio } from "./useStudio";
import styles from "./studio.module.css";

const modes = {
  full: { image: full, description: "Full lengde gir varme helt ned til føttene." },
  oppjustert: { image: raised, description: "Trekk nederkanten opp til anklene for å gå fritt." },
  parkas: { image: parka, description: "Fest nederkanten ved knærne for å ta lengre steg." },
};
const details = TECHDOWN_DETAILS.slice(1);
const descriptions = [
  "",
  "Den høye kragen og den romslige hetten skjermer halsen og hodet.",
  "Åpne de to glidelåsene for å justere lengden.",
  "Bytt lengde for å sammenligne nederkanten.",
];

export function TechDownStudio({ onDismiss }: { onDismiss?: () => void }) {
  const {
    canvas,
    bounds,
    mode,
    status,
    retry,
    detail,
    angle,
    zoom,
    spinning,
    swapping,
    ready,
    select,
    focus: focusDetail,
    reset,
    load,
    turn,
    setView,
    spin,
    magnify,
  } = useStudio();
  const { stage, toggle, expanded, expand } = useExpandedStage();
  const closeDetail = useRef<HTMLButtonElement>(null);
  const source = useRef<string | null>(null);
  const selected = TECHDOWN_MODES.find((item) => item.id === mode)!;
  const still = status === "manual" || status === "failed";
  const zoomed = zoom > 1.01;
  const detailVisible = detail > 0 && ready && zoomed;
  const display = status === "ready" && !swapping;
  const pending = status === "loading" || swapping;

  function focus(index: number, trigger?: HTMLButtonElement) {
    const next = detail === index && zoomed ? 0 : index;
    focusDetail(next);
    if (trigger) {
      source.current = trigger.dataset.point ?? null;
      requestAnimationFrame(() => closeDetail.current?.focus({ preventScroll: true }));
    } else if (!next && source.current) {
      requestAnimationFrame(() =>
        stage.current
          ?.querySelector<HTMLButtonElement>('[data-point="' + source.current + '"]')
          ?.focus({ preventScroll: true }),
      );
    }
  }
  function reveal() {
    const element = stage.current;
    if (element && element.getBoundingClientRect().top < -30)
      element.scrollIntoView({ block: "nearest" });
  }
  function keys(event: KeyboardEvent<HTMLCanvasElement>) {
    if (!ready) return;
    switch (event.key) {
      case "ArrowLeft":
        turn(-45);
        break;
      case "ArrowRight":
        turn(45);
        break;
      case "+":
      case "=":
        magnify(0.5);
        break;
      case "-":
        magnify(-0.5);
        break;
      case "Home":
      case "0":
        reset();
        break;
      default:
        return;
    }
    event.preventDefault();
  }
  const immersive = expanded || Boolean(onDismiss);
  const fullscreenLabel = onDismiss ? "Lukk 3D-visningen" : expanded ? "Avslutt fullskjerm" : "Fullskjerm";

  return (
    <>
      <div className={onDismiss ? styles.preview : styles.frame}>
        <div
          ref={stage}
          className={styles.stage}
          data-mode={mode}
          data-status={status}
          data-expanded={immersive}
          data-zoomed={zoomed}
          aria-busy={pending}
          role={expanded ? "dialog" : "group"}
          aria-modal={expanded || undefined}
          aria-label="Interaktiv visning av TechDown"
        >
          <canvas
            key={retry}
            ref={canvas}
            className={styles.canvas}
            data-visible={display}
            tabIndex={ready ? 0 : -1}
            onKeyDown={keys}
            aria-label={
              "TechDown i 3D, " +
              selected.label +
              ". Bruk venstre og høyre pil for å rotere, pluss og minus for å zoome og Home for å nullstille."
            }
          />
          <div ref={bounds} className={styles.scene}>
            <div className={styles.ring} aria-hidden />
            <Image
              src={modes[mode].image}
              unoptimized
              priority
              alt={"TechDown i Havdyp · " + selected.label}
              className={styles.poster}
              data-visible={!display}
              aria-hidden={display}
            />
            {ready &&
              !zoomed &&
              !spinning &&
              details.map(({ label }, i) => (
                <button
                  type="button"
                  key={label}
                  className={styles.point}
                  data-point={i}
                  aria-label={"Se nærmere på " + label.toLowerCase()}
                  title={label}
                  onClick={(event) => focus(i + 1, event.currentTarget)}
                >
                  <span>
                    <Plus size={20} aria-hidden />
                  </span>
                </button>
              ))}
          </div>
          <div className={styles.top}>
            <button
              type="button"
              className={styles.spin}
              disabled={!ready}
              aria-pressed={spinning}
              onClick={spin}
              aria-label={spinning ? "Stopp rotasjon" : "Roter én runde"}
            >
              {spinning ? <Pause /> : <Rotate3D />} 360°
            </button>
            <button
              type="button"
              title="Nullstill visning"
              aria-label="Nullstill visning"
              disabled={!ready}
              onClick={reset}
            >
              <Undo2 />
            </button>
            <button
              ref={toggle}
              type="button"
              title={fullscreenLabel}
              aria-label={fullscreenLabel}
              onClick={onDismiss ?? expand}
            >
              {onDismiss ? <X /> : expanded ? <Minimize /> : <Maximize />}
            </button>
          </div>
          {detailVisible && (
            <div className={styles.info} role="status">
              <div>
                <strong>{TECHDOWN_DETAILS[detail].label}</strong> {descriptions[detail]}
              </div>
              <button
                ref={closeDetail}
                type="button"
                onClick={() => focus(0)}
                aria-label="Vis hele plagget"
              >
                <X size={20} />
              </button>
            </div>
          )}
          <div className={styles.lower}>
            {immersive && (
              <div className={styles.quick} role="group" aria-label="Velg lengde">
                {TECHDOWN_MODES.map(({ label, id }) => (
                  <button key={id} type="button" aria-pressed={mode === id} onClick={() => select(id)}>
                    {label}
                  </button>
                ))}
              </div>
            )}
            {still ? (
              <div className={styles.retry}>
                {status === "failed" && (
                  <span role="alert">3D kunne ikke vises. Du kan fortsatt bytte lengde på bildene.</span>
                )}
                <button type="button" onClick={load}>
                  {status === "manual" ? "Last inn 3D" : "Prøv igjen"}
                </button>
              </div>
            ) : (
              <div className={styles.dock} role="group" aria-label="Kontroller for 3D">
                <button
                  type="button"
                  disabled={!ready}
                  onClick={() => turn(-45)}
                  aria-label="Snu mot venstre"
                >
                  <RotateCcw />
                </button>
                <span aria-live="polite">{pending ? "Laster 3D …" : "Dra for å rotere"}</span>
                <button
                  type="button"
                  disabled={!ready}
                  onClick={() => turn(45)}
                  aria-label="Snu mot høyre"
                >
                  <RotateCw />
                </button>
                <i aria-hidden />
                <button
                  type="button"
                  disabled={!ready || !zoomed}
                  onClick={() => magnify(-0.5)}
                  aria-label="Zoom ut"
                >
                  <ZoomOut />
                </button>
                <button
                  type="button"
                  disabled={!ready || zoom >= 3.25}
                  onClick={() => magnify(0.5)}
                  aria-label="Zoom inn"
                >
                  <ZoomIn />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      {!onDismiss && <div className={styles.selectors}>
        <section aria-labelledby="td-length">
          <h2 id="td-length">Velg lengde</h2>
          <div className={styles.choices}>
            {TECHDOWN_MODES.map(({ label, id }) => (
              <button key={id} type="button" aria-pressed={mode === id} onClick={() => select(id)}>
                <span>
                  <Image src={modes[id].image} alt="" unoptimized />
                </span>
                {label}
              </button>
            ))}
          </div>
          <p className={styles.explanation} aria-live="polite">
            {modes[mode].description}
          </p>
        </section>
        <section aria-labelledby="td-angle">
          <h2 id="td-angle">Synsvinkel</h2>
          <div className={styles.angles}>
            {TECHDOWN_VIEWS.map(({ label, azimuth }) => (
              <button
                key={label}
                type="button"
                disabled={!ready}
                aria-pressed={angle === azimuth}
                onClick={() => {
                  setView(azimuth);
                  reveal();
                }}
              >
                {azimuth === 90 ? "Siden" : label}
              </button>
            ))}
          </div>
        </section>
        <section aria-labelledby="td-details">
          <h2 id="td-details">Detaljer</h2>
          <div className={styles.details}>
            {details.map(({ label }, i) => (
              <button
                key={label}
                type="button"
                disabled={!ready}
                aria-pressed={detailVisible && detail === i + 1}
                onClick={() => {
                  source.current = null;
                  focus(i + 1);
                  reveal();
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </section>
      </div>}
    </>
  );
}
