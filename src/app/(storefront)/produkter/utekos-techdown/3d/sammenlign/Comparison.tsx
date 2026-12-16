"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent } from "react";
import {
  ArrowRight, ChevronLeft, ChevronRight, Maximize, Minimize, Pause, Plus,
  Rotate3D, RotateCcw, Snowflake, X,
} from "lucide-react";
import { slugifyVariantOption } from "@/lib/products/slugifyVariantOption";
import { emitStorefrontAction } from "@/lib/tracking/browser-events";
import { TECH_DOWN_SIZES } from "@/lib/products/techDownSizes";
import { TECHDOWN_VIEWS } from "@/components/frontpage/techdown-model-config";
import { useExpandedStage } from "../useExpandedStage";
import { useComparison } from "./useComparison";
import { modes } from "./modes";
import styles from "./comparison.module.css";

// Match the CSS first paint on touch tablets, portrait windows and short phones.
const compactQuery = "(max-width: 1023px), (orientation: portrait), (max-width: 1366px) and (any-pointer: coarse)";
function subscribe(listener: () => void) {
  const query = matchMedia(compactQuery);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}
const isCompact = () => matchMedia(compactQuery).matches;
const onServer = () => false;
const sizes = TECH_DOWN_SIZES.slice(0, 3);

export function Comparison({ setting = "fjord", framing, live }: {
  setting?: "fjord" | "jul";
  framing?: "close";
  live?: "home" | "campaign";
}) {
  const christmas = setting === "jul";
  const title = live ? "Utekos TechDown™" : "TechDown™";
  const headingId = live === "campaign" ? "christmas-hero-heading" : live ? "hero-h1" : "comparison-title";
  const { stage, expanded, toggle, expand } = useExpandedStage();
  const compact = useSyncExternalStore(subscribe, isCompact, onServer);
  const showcase = !!live && compact;
  const [size, setSize] = useState(1);
  const [mode, setMode] = useState(3);
  const { canvas, statuses, manual, retry, spin, view, face, turn, toggleSpin } = useComparison(setting, showcase, size);
  const [detail, setSolo] = useState<number | null>(null);
  const solo = showcase ? null : detail;
  const drag = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null);
  const close = useRef<HTMLButtonElement>(null);
  const labels = useRef<(HTMLButtonElement | null)[]>([]);
  const shown = showcase ? [statuses[mode]] : statuses.filter((_, i) => solo === null || solo === i);
  const ready = shown.includes("ready");
  const failed = shown.includes("failed");
  const pending = !manual && shown.some((s) => s === "loading" || s === "waiting");
  const fullLabel = expanded ? "Avslutt fullskjerm" : "Fullskjerm";

  // The floating Merchant badge overlaps the length controls on small screens.
  useEffect(() => {
    const container = stage.current;
    if (!showcase || !container) return;
    const observer = new IntersectionObserver(([entry]) => {
      container.toggleAttribute("data-in-view", entry.isIntersecting);
    }, { rootMargin: "0px 0px -1px" });
    observer.observe(container);
    return () => {
      observer.disconnect();
      container.removeAttribute("data-in-view");
    };
  }, [showcase, stage]);

  // A change in the viewer is a hero interaction, never a purchase variant.
  function track3D(action: string) {
    if (live) emitStorefrontAction("utekos:hero-interact", `techdown_3d_${action}`);
  }

  function chooseSize(index: number) {
    if (!sizes[index] || index === size) return;
    track3D(`size_${sizes[index].id}`);
    setSize(index);
    // At the end of the rail the tapped arrow disappears. Keep keyboard
    // navigation on the other arrow so users can step back immediately.
    const control = stage.current?.querySelector("[data-size-control]");
    if ((index === 0 || index === sizes.length - 1) && control?.contains(document.activeElement)) {
      requestAnimationFrame(() => control.querySelector<HTMLButtonElement>("button:enabled")?.focus({ preventScroll: true }));
    }
    if (manual) retry();
  }

  function chooseLength(index: number) {
    track3D(`length_${slugifyVariantOption(modes[index].label)}`);
    if (showcase) setMode(index);
    else setSolo(index);
    if (christmas && manual) retry();
    if (!showcase && solo === null) {
      requestAnimationFrame(() => close.current?.focus({ preventScroll: true }));
    }
  }

  function unselect() {
    if (solo === null) return;
    track3D("show_all");
    restoreLineup(solo);
  }

  function restoreLineup(index: number) {
    setSolo(null);
    // The row buttons are mounted again when the detail view closes.
    requestAnimationFrame(() => labels.current[index]?.focus({ preventScroll: true }));
  }

  function reset() {
    track3D("reset");
    if (solo !== null) restoreLineup(solo);
    if (showcase) { setSize(1); setMode(3); }
    face();
  }

  function keyDown(event: KeyboardEvent) {
    if (event.key === "Escape" && !expanded && solo !== null) unselect();
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (showcase && event.target instanceof Element && event.target.closest("[data-size-control]")) {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        chooseSize(size + (event.key === "ArrowLeft" ? -1 : 1));
      }
      return;
    }
    if (!ready) return;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowLeft":
        if (!event.repeat) track3D("rotate_keyboard");
        turn(event.key === "ArrowRight" ? 15 : -15);
        break;
      case "Home": reset(); break;
      default: return;
    }
    event.preventDefault();
  }

  function move(event: PointerEvent<HTMLCanvasElement>) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    const delta = event.clientX - current.x;
    if (!current.moved) {
      const vertical = Math.abs(event.clientY - current.y);
      if (Math.max(Math.abs(delta), vertical) < 7) return;
      if (vertical > Math.abs(delta)) {
        drag.current = null;
        return;
      }
      // A scroll starting over the garments must not download all four GLBs.
      if (christmas && manual) retry();
      current.moved = true;
      track3D("rotate_drag");
    }
    current.x = event.clientX;
    turn(-delta * (event.pointerType === "touch" ? 0.8 : 0.5));
  }

  function finish(event: PointerEvent<HTMLCanvasElement>) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    drag.current = null;
    if (!live || current.moved || solo !== null ||
        Math.hypot(event.clientX - current.x, event.clientY - current.y) >= 7) return;
    if (showcase) {
      const { left, width } = event.currentTarget.getBoundingClientRect();
      const fraction = (event.clientX - left) / width;
      if (fraction < 0.28) chooseSize(size - 1);
      else if (fraction > 0.72) chooseSize(size + 1);
      else if (manual) { track3D("start"); retry(); }
      return;
    }
    const frames = stage.current?.querySelectorAll<HTMLElement>("[data-frame]");
    if (!frames) return;
    const index = Array.from(frames).findIndex((frame) => {
      const box = frame.getBoundingClientRect();
      return event.clientX >= box.left && event.clientX < box.right &&
        event.clientY >= box.top && event.clientY < box.bottom;
    });
    if (index >= 0) chooseLength(index);
  }

  return (
    <div ref={stage} id={live && "julestue-live"} data-live={live} className={styles.stage} data-setting={setting} data-framing={framing}
      data-journey-section={live && "hero"}
      data-tracking-route={live === "home" ? "/" : undefined}
      data-tracking-promotion={live && (live === "home" ? "home-hero" : "julegaver-hero")}
      data-tracking-creative={live && title}
      data-tracking-slot={live && "hero"}
      data-expanded={expanded} data-solo={solo !== null}
      onKeyDown={keyDown} role="region" aria-labelledby={headingId}>
      <header className={styles.title}>
        {christmas && !live && <Snowflake className={styles.ornament} aria-hidden />}
        <h1 id={headingId}>{title}</h1>
        {!live && <p>{christmas ? "Én julegave. Fire lengder." : "Ett plagg. Fire lengder."}</p>}
      </header>
      <button className={styles.full} type="button" ref={toggle} title={fullLabel}
        aria-label={fullLabel} onClick={() => { track3D(expanded ? "fullscreen_exit" : "fullscreen_enter"); expand(); }}>
        {expanded ? <Minimize /> : <Maximize />}
      </button>
      {solo !== null && (
        <button className={styles.close} ref={close} type="button" onClick={unselect}>
          <X /> Vis alle
        </button>
      )}

      <div className={styles.lineup} aria-busy={pending}>
        {live && (
          <div className={styles.sizes} data-size-control role="group" aria-label="Velg størrelse i 3D">
            <button type="button" disabled={size === 0} aria-label="Én størrelse ned"
              onClick={() => chooseSize(size - 1)}>
              <ChevronLeft aria-hidden /><span>{sizes[size - 1]?.size}</span>
            </button>
            <div aria-live="polite" aria-atomic="true">
              <strong>{sizes[size].size}</strong>
              <span>{sizes[size].heightGuide}</span>
              <span className="sr-only">Veiledende kroppshøyde. 3D-størrelsene er gradert fra Liten.</span>
            </div>
            <button type="button" disabled={size === sizes.length - 1} aria-label="Én størrelse opp"
              onClick={() => chooseSize(size + 1)}>
              <span>{sizes[size + 1]?.size}</span><ChevronRight aria-hidden />
            </button>
          </div>
        )}
        <canvas data-carousel={showcase ? "" : undefined} ref={canvas} className={styles.canvas} tabIndex={ready ? 0 : -1}
          aria-label="TechDown i 3D. Dra eller bruk piltastene for å rotere. Home nullstiller visningen."
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0) return;
            if (!ready && !christmas) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
          }}
          onPointerMove={move}
          onPointerUp={finish}
          onLostPointerCapture={() => { drag.current = null; }}
        />
        {modes.map(({ label, poster, christmasPoster }, i) => (
          <div className={styles.item} key={label} data-selected={mode === i} hidden={solo !== null && solo !== i}>
            <div className={styles.frame} data-frame={label} data-status={statuses[i]}>
              <Image src={christmas ? christmasPoster : poster}
                width={christmas ? 576 : 420} height={christmas ? 1152 : 840} unoptimized
                loading={live && i !== 3 ? "lazy" : "eager"}
                alt={`Utekos TechDown i Havdyp – ${label}`} draggable={false} />
            </div>
            {solo === null && (
              <button className={styles.label} type="button" aria-label={`Forstørr ${label.toLowerCase()}`}
                ref={(button) => { labels.current[i] = button; }}
                onClick={() => chooseLength(i)}>
                {label} <span><Plus /></span>
              </button>
            )}
          </div>
        ))}
        {solo !== null && (
          <div className={styles.switcher}>
            <button type="button" aria-label="Forrige lengde"
              onClick={() => chooseLength((solo + modes.length - 1) % modes.length)}><ChevronLeft /></button>
            <span aria-live="polite">{modes[solo].label}</span>
            <button type="button" aria-label="Neste lengde"
              onClick={() => chooseLength((solo + 1) % modes.length)}><ChevronRight /></button>
          </div>
        )}
      </div>

      {live && (
        <div className={styles.lengths} role="group" aria-label="Vis plagget i en annen lengde">
          {modes.map(({ label }, index) => (
            <button key={label} type="button" aria-pressed={mode === index}
              onClick={() => chooseLength(index)}>
              {label}
            </button>
          ))}
        </div>
      )}
      <div className={styles.actions}>
        {christmas && manual ? (
          <button className={styles.activate} type="button" onClick={() => {
            track3D("start");
            canvas.current?.focus({ preventScroll: true });
            retry();
          }}>
            <Rotate3D aria-hidden /> Utforsk i 3D
          </button>
        ) : failed || manual || !ready ? (
          <div className={styles.notice} role={failed ? "alert" : "status"}>
            {manual ? null : failed
              ? (showcase ? "Viser bilde av Liten." : "Viser stillbilder der 3D mangler.")
              : "Laster 3D …"}
            {(failed || manual) && (
              <button type="button" onClick={() => { track3D("retry"); retry(); }}>{manual ? "Last inn 3D" : "Prøv igjen"}</button>
            )}
          </div>
        ) : (
          <div className={styles.dock} role="group" aria-label="Roter plagget">
            <button type="button" title={spin ? "Stopp rotasjon" : "Roter én runde"}
              aria-label={spin ? "Stopp rotasjon" : "Roter én runde"} aria-pressed={spin} onClick={() => { track3D(spin ? "spin_stop" : "spin_start"); toggleSpin(); }}>
              {spin ? <Pause /> : <Rotate3D />}<span>360°</span>
            </button>
            <div className={styles.views}>
              {TECHDOWN_VIEWS.map(({ label, azimuth }) => (
                <button key={label} type="button" aria-pressed={view === azimuth}
                  onClick={() => { track3D(`view_${azimuth}`); face(azimuth); }}>{label}</button>
              ))}
            </div>
            <button type="button" aria-label="Nullstill visning" title="Nullstill visning" onClick={reset}>
              <RotateCcw /><span>Nullstill</span>
            </button>
          </div>
        )}
        {live === "home" ? (
          <Link href="/kampanje/julegaver" data-tracking-hero-cta="home_julegaver" prefetch={false} className={styles.buy}
            onNavigate={() => { if (expanded) expand(); }}>
            Se julegaver <ArrowRight aria-hidden />
          </Link>
        ) : live === "campaign" ? (
          <a href="#bestselgere" className={styles.buy} data-tracking-hero-cta="julegaver_techdown"
            onClick={() => { if (expanded) expand(); }}>
            Velg størrelse <ArrowRight aria-hidden />
          </a>
        ) : (
          <Link href="/produkter/utekos-techdown" prefetch={false} className={styles.buy}>
            Velg størrelse <ArrowRight aria-hidden />
          </Link>
        )}
      </div>
    </div>
  );
}
