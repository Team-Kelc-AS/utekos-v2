"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  ChevronLeft,
  ChevronRight,
  Gift,
  Maximize,
  Minimize,
  MoveVertical,
  Pause,
  Plus,
  Rotate3D,
  RotateCcw,
  Share,
  SlidersHorizontal,
  Snowflake,
  X,
} from "lucide-react";
import { slugifyVariantOption } from "@/lib/products/slugifyVariantOption";
import { emitStorefrontAction } from "@/lib/tracking/browser-events";
import { TECHDOWN_VIEWS } from "@/components/frontpage/techdown-model-config";
import { LiquidSheet } from "@/components/ui/LiquidSheet";
import { useExpandedStage } from "../useExpandedStage";
import { useComparison } from "./useComparison";
import { fullLength, modes } from "./modes";
import styles from "./comparison.module.css";

// Match the CSS first paint on touch tablets, portrait windows and short phones.
const compactQuery =
  "(max-width: 1023px), (orientation: portrait), (max-width: 1366px) and (any-pointer: coarse)";
function subscribe(listener: () => void) {
  const query = matchMedia(compactQuery);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}
const isCompact = () => matchMedia(compactQuery).matches;
const onServer = () => false;
// The live heroes always show Middels. Size is chosen on the product page.
const displaySize = 1;

const AR_MODEL = "/fittingroom/studio/TechDown.usdz";
// Apple AR Quick Look checkout banner: the call-to-action posts a message back to the link.
// Price is left out on purpose, it is owned by Shopify and shown in the purchase section.
const AR_CAMPAIGN_HREF =
  `${AR_MODEL}#allowsContentScaling=0` +
  `&canonicalWebPageURL=${encodeURIComponent("https://utekos.no/kampanje/julegaver")}` +
  `&callToAction=${encodeURIComponent("Velg størrelse")}` +
  `&checkoutTitle=${encodeURIComponent("Utekos TechDown™")}` +
  `&checkoutSubtitle=${encodeURIComponent("Julegaven · Bytterett til 15. januar")}`;
const AR_DEFAULT_HREF = `${AR_MODEL}#allowsContentScaling=0`;

// Safari only opens ARKit Quick Look when the link's first element child is an <img>.
function ArQuickLook({
  campaign,
  className,
  label,
  onOpen,
  onTap,
  children,
}: {
  campaign: boolean;
  className?: string;
  label?: string;
  onOpen: () => void;
  onTap: () => void;
  children?: React.ReactNode;
}) {
  const link = useRef<HTMLAnchorElement>(null);
  const latest = useRef(onTap);
  useEffect(() => {
    latest.current = onTap;
  });
  useEffect(() => {
    const element = link.current;
    if (!element || !campaign) return;
    function message(event: Event) {
      if ((event as MessageEvent).data === "_apple_ar_quicklook_button_tapped") latest.current();
    }
    element.addEventListener("message", message);
    return () => element.removeEventListener("message", message);
  }, [campaign]);
  return (
    <a
      ref={link}
      rel="ar"
      href={campaign ? AR_CAMPAIGN_HREF : AR_DEFAULT_HREF}
      className={className}
      aria-label={label}
      onClick={onOpen}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- Quick Look requires a plain img as first child. */}
      <img src="/images/apple/arkit-badge.png" alt="" width={74} height={39} className={styles.arkitBadgeImg} />
      {children}
    </a>
  );
}

// Outline of the glass deck: open and faint at the horizon, bright along the near edge.
const DECK = "M 500 4 C 250 4 96 34 44 96 C 10 138 2 176 6 206 C 16 276 170 326 500 326 C 830 326 984 276 994 206 C 998 176 990 138 956 96 C 904 34 750 4 500 4 Z";

const MODE_HINTS = [
  "Kort passform",
  "Over hoften",
  "Løftet og strammet",
  "Maksimal varme",
] as const;

// Line icons for the wide mode bar: two garment outlines, then the two adjustments.
function ModeIcon({ index }: { index: number }) {
  if (index === 2) return <SlidersHorizontal strokeWidth={1.6} aria-hidden />;
  if (index === 3) return <MoveVertical strokeWidth={1.6} aria-hidden />;
  const hem = index === 0 ? 21.5 : 26;
  return (
    <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path
        d={`M10.4 5.6 6.6 7.4C5.3 8.1 4.6 9.1 4.3 10.6L2.8 19.4 6 20.1 7.9 12.4V${hem}H20.1V12.4L22 20.1 25.2 19.4 23.7 10.6C23.4 9.1 22.7 8.1 21.4 7.4L17.6 5.6C17.6 3.6 16.2 2.4 14 2.4S10.4 3.6 10.4 5.6C10.9 7.6 12.1 8.6 14 8.6S17.1 7.6 17.6 5.6M14 8.6V${hem}`}
      />
    </svg>
  );
}

function ModeStepIcon({ index, active }: { index: number; active: boolean }) {
  const stroke = active ? "var(--ink)" : "currentColor";
  const accent = active ? "#df661a" : "currentColor";
  return (
    <svg
      className={styles.modeStepSvg}
      viewBox="0 0 22 26"
      fill="none"
      aria-hidden="true"
    >
      {/* Hood + shoulders stay fixed at top so length steps read top-to-bottom. */}
      <path
        d="M 8 5.2 C 8 3 9.3 2 11 2 C 12.7 2 14 3 14 5.2"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {index === 0 && (
        <>
          <path
            d="M 5.4 7.5 Q 11 5.6 16.6 7.5 L 17.5 12.6 Q 11 13.4 4.5 12.6 Z"
            stroke={stroke}
            strokeWidth="1.55"
            strokeLinejoin="round"
          />
          <line x1="6.4" y1="10" x2="15.6" y2="10" stroke={stroke} strokeWidth="1.1" strokeOpacity="0.6" />
          <line x1="11" y1="6.8" x2="11" y2="12.7" stroke={accent} strokeWidth="1.35" strokeLinecap="round" />
        </>
      )}
      {index === 1 && (
        <>
          <path
            d="M 5.4 7.5 Q 11 5.6 16.6 7.5 L 17.7 16.6 Q 11 17.5 4.3 16.6 Z"
            stroke={stroke}
            strokeWidth="1.55"
            strokeLinejoin="round"
          />
          <line x1="6.1" y1="10.2" x2="15.9" y2="10.2" stroke={stroke} strokeWidth="1.1" strokeOpacity="0.6" />
          <line x1="5.6" y1="13.5" x2="16.4" y2="13.5" stroke={stroke} strokeWidth="1.1" strokeOpacity="0.6" />
          <line x1="11" y1="6.8" x2="11" y2="16.8" stroke={accent} strokeWidth="1.35" strokeLinecap="round" />
        </>
      )}
      {index === 2 && (
        <>
          <path
            d="M 5.4 7.5 Q 11 5.6 16.6 7.5 L 16.1 15.8 L 17.7 20.4 Q 11 18.6 4.3 20.4 L 5.9 15.8 Z"
            stroke={stroke}
            strokeWidth="1.55"
            strokeLinejoin="round"
          />
          <line x1="6" y1="10.2" x2="16" y2="10.2" stroke={stroke} strokeWidth="1.1" strokeOpacity="0.6" />
          <line x1="6.1" y1="15.8" x2="15.9" y2="15.8" stroke={accent} strokeWidth="1.35" strokeLinecap="round" />
          <line x1="11" y1="6.8" x2="11" y2="19.1" stroke={accent} strokeWidth="1.35" strokeLinecap="round" />
        </>
      )}
      {index === 3 && (
        <>
          <path
            d="M 5.4 7.5 Q 11 5.6 16.6 7.5 L 17.8 23.3 Q 17.8 24.4 11 24.4 Q 4.2 24.4 4.2 23.3 Z"
            stroke={stroke}
            strokeWidth="1.55"
            strokeLinejoin="round"
          />
          <line x1="6" y1="10.3" x2="16" y2="10.3" stroke={stroke} strokeWidth="1.1" strokeOpacity="0.6" />
          <line x1="5.6" y1="14.2" x2="16.4" y2="14.2" stroke={stroke} strokeWidth="1.1" strokeOpacity="0.6" />
          <line x1="5.3" y1="18.2" x2="16.7" y2="18.2" stroke={stroke} strokeWidth="1.1" strokeOpacity="0.6" />
          <line x1="5.1" y1="21.6" x2="16.9" y2="21.6" stroke={stroke} strokeWidth="1.1" strokeOpacity="0.6" />
          <line x1="11" y1="6.8" x2="11" y2="24" stroke={accent} strokeWidth="1.35" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

export function Comparison({
  setting = "fjord",
  framing,
  live,
}: {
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
  const [mode, setMode] = useState(fullLength);
  const isCampaign = live === "campaign";
  // The desktop front page stands on a glass deck, with one shared bar for the four modes.
  const deck = live === "home" && !showcase;
  const [lit, setLit] = useState(0);
  const { canvas, statuses, manual, retry, spin, view, face, turn, toggleSpin } = useComparison(
    setting,
    showcase,
    displaySize,
    isCampaign,
    live === "home",
    deck ? lit : -1,
  );
  const [detail, setSolo] = useState<number | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [spatialPreview, setSpatialPreview] = useState(false);
  const [shareNote, setShareNote] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const [modeToast, setModeToast] = useState<{ label: string; hint: string; key: number } | null>(
    null,
  );
  const orbitId = useId();
  const toastTimerRef = useRef<number | null>(null);
  const lightShiftRef = useRef(0);
  const solo = showcase ? null : detail;

  const supportsAr = useSyncExternalStore(
    () => () => {},
    () => typeof document !== "undefined" && document.createElement("a").relList?.supports?.("ar") === true,
    onServer,
  );
  const supportsModelElement = useSyncExternalStore(
    () => () => {},
    () => typeof window !== "undefined" && "HTMLModelElement" in window,
    onServer,
  );

  const drag = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null);
  const close = useRef<HTMLButtonElement>(null);
  const labels = useRef<(HTMLButtonElement | null)[]>([]);
  const sheetTrigger = useRef<HTMLButtonElement>(null);

  const shown = showcase ? [statuses[mode]] : statuses.filter((_, i) => solo === null || solo === i);
  const ready = shown.includes("ready");
  const failed = shown.includes("failed");
  const pending = !manual && shown.some((s) => s === "loading" || s === "waiting");
  const fullLabel = expanded ? "Avslutt fullskjerm" : "Fullskjerm";

  // Next keeps hidden routes mounted. A new visit must start in full length,
  // even if the previous visit ended with a different length selected.
  useLayoutEffect(() => {
    if (!live) return;
    function resetLength() {
      setMode(fullLength);
      setSolo(null);
      setLit(0);
      setSheetOpen(false);
      setSpatialPreview(false);
      setInteracted(false);
      setModeToast(null);
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
        toastTimerRef.current = null;
      }
    }
    function restore(event: PageTransitionEvent) {
      if (event.persisted) resetLength();
    }
    window.addEventListener("pageshow", restore);
    return () => {
      window.removeEventListener("pageshow", restore);
      resetLength();
    };
  }, [live]);

  // The floating Merchant badge overlaps the lower deck on small screens.
  useEffect(() => {
    const container = stage.current;
    if (!showcase || !container) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        container.toggleAttribute("data-in-view", entry.isIntersecting);
      },
      { rootMargin: "0px 0px -1px" },
    );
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

  // Native share sheet on iOS, iPadOS and macOS. Falls back to copying the plain campaign link.
  async function shareWish() {
    track3D("share_wish");
    const data = {
      title: "Juleønske: Utekos TechDown™",
      text: "Jeg ønsker meg Utekos TechDown™ til jul.",
      url: `${window.location.origin}/kampanje/julegaver`,
    };
    try {
      if (navigator.share) {
        await navigator.share(data);
        return;
      }
      await navigator.clipboard?.writeText(data.url);
      setShareNote(true);
      window.setTimeout(() => setShareNote(false), 1800);
    } catch {
      // The user dismissed the share sheet.
    }
  }

  function arCheckoutTapped() {
    track3D("ar_cta");
    setSheetOpen(false);
    document.getElementById("bestselgere")?.scrollIntoView({ behavior: "smooth" });
  }

  useEffect(
    () => () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    },
    [],
  );

  function nudgeStudioLight(deltaDegrees: number) {
    if (!live || !stage.current) return;
    lightShiftRef.current = Math.max(-1, Math.min(1, lightShiftRef.current + deltaDegrees / 140));
    stage.current.style.setProperty("--studio-pan", lightShiftRef.current.toFixed(3));
  }

  function chooseLength(index: number) {
    track3D(`length_${slugifyVariantOption(modes[index].label)}`);
    if (showcase) {
      setMode(index);
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      setModeToast({
        label: modes[index].label,
        hint: MODE_HINTS[index] ?? "",
        key: index,
      });
      toastTimerRef.current = window.setTimeout(() => {
        setModeToast(null);
        toastTimerRef.current = null;
      }, 1750);
    } else {
      setSolo(index);
      setLit(index);
    }
    if (christmas && manual) retry();
    // The mode bar stays in place, so focus stays on it.
    if (!showcase && !deck && solo === null) {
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
    requestAnimationFrame(() => labels.current[index]?.focus({ preventScroll: true }));
  }

  function reset() {
    track3D("reset");
    setInteracted(false);
    lightShiftRef.current = 0;
    stage.current?.style.setProperty("--studio-pan", "0");
    if (solo !== null) restoreLineup(solo);
    if (showcase) {
      setMode(fullLength);
      setModeToast(null);
    }
    face();
  }

  function keyDown(event: KeyboardEvent) {
    if (event.key === "Escape" && !expanded && solo !== null) unselect();
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (!ready) return;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowLeft": {
        if (!event.repeat) track3D("rotate_keyboard");
        setInteracted(true);
        const step = event.key === "ArrowRight" ? 15 : -15;
        nudgeStudioLight(step);
        turn(step);
        break;
      }
      case "Home":
        reset();
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  function frameAt(x: number, y: number) {
    return Array.from(stage.current?.querySelectorAll<HTMLElement>("[data-frame]") ?? []).findIndex((frame) => {
      const box = frame.getBoundingClientRect();
      return x >= box.left && x < box.right && y >= box.top && y < box.bottom;
    });
  }

  function move(event: PointerEvent<HTMLCanvasElement>) {
    const current = drag.current;
    if (deck && !current && solo === null) {
      const index = frameAt(event.clientX, event.clientY);
      if (index >= 0) setLit(index);
    }
    if (!current || current.id !== event.pointerId) return;
    const delta = event.clientX - current.x;
    if (!current.moved) {
      const vertical = Math.abs(event.clientY - current.y);
      if (Math.max(Math.abs(delta), vertical) < 7) return;
      if (vertical > Math.abs(delta)) {
        drag.current = null;
        return;
      }
      if (christmas && manual) retry();
      current.moved = true;
      setInteracted(true);
      track3D("rotate_drag");
    }
    current.x = event.clientX;
    const step = -delta * (event.pointerType === "touch" ? 0.8 : 0.5);
    nudgeStudioLight(step);
    turn(step);
  }

  function finish(event: PointerEvent<HTMLCanvasElement>) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    drag.current = null;
    if (
      !live ||
      current.moved ||
      solo !== null ||
      Math.hypot(event.clientX - current.x, event.clientY - current.y) >= 7
    ) {
      return;
    }
    if (showcase) {
      if (manual) {
        track3D("start");
        retry();
      }
      return;
    }
    const index = frameAt(event.clientX, event.clientY);
    if (index >= 0) chooseLength(index);
  }

  const activeMode = modes[mode];

  return (
    <div
      ref={stage}
      id={live && "julestue-live"}
      data-live={live}
      className={styles.stage}
      data-setting={setting}
      data-framing={framing}
      data-journey-section={live && "hero"}
      data-tracking-route={live === "home" ? "/" : undefined}
      data-tracking-promotion={live && (live === "home" ? "home-hero" : "julegaver-hero")}
      data-tracking-creative={live && title}
      data-tracking-slot={live && "hero"}
      data-expanded={expanded}
      data-solo={solo !== null}
      style={live === "home" ? ({ "--lit": lit } as CSSProperties) : undefined}
      onKeyDown={keyDown}
      role="region"
      aria-labelledby={headingId}
    >
      {live && (
        <div className={styles.studioBackdrop} aria-hidden="true">
          {isCampaign ? (
            <>
              <picture className={styles.julestuePicture}>
                <source
                  media="(min-width: 1367px) and (orientation: landscape), (min-width: 1024px) and (orientation: landscape) and (pointer: fine)"
                  srcSet="/images/techdown-3d/jul/julestue-salong-desktop.avif"
                  type="image/avif"
                />
                <source
                  media="(min-width: 1367px) and (orientation: landscape), (min-width: 1024px) and (orientation: landscape) and (pointer: fine)"
                  srcSet="/images/techdown-3d/jul/julestue-salong-desktop.webp"
                  type="image/webp"
                />
                <source
                  media="(min-width: 768px)"
                  srcSet="/images/techdown-3d/jul/julestue-salong-ipad.avif"
                  type="image/avif"
                />
                <source
                  media="(min-width: 768px)"
                  srcSet="/images/techdown-3d/jul/julestue-salong-ipad.webp"
                  type="image/webp"
                />
                <source srcSet="/images/techdown-3d/jul/julestue-salong-mobil.avif" type="image/avif" />
                {/* eslint-disable-next-line @next/next/no-img-element -- Art-directed picture, LCP candidate. */}
                <img
                  className={styles.julestueImg}
                  src="/images/techdown-3d/jul/julestue-salong-mobil.webp"
                  alt=""
                  width={1260}
                  height={2240}
                  fetchPriority="high"
                  decoding="async"
                />
              </picture>
              <div className={styles.julestueGlow} />
              <div className={styles.julestueVignette} />
            </>
          ) : (
            <>
              <div className={styles.studioRays} />
              <div className={styles.studioHorizon} />
              {live === "home" && (
                <>
                  <picture className={styles.fjord}>
                    {/* Same graded fjord, cut to portrait for phones and tablets held upright. */}
                    <source
                      media="(orientation: portrait)"
                      srcSet="/images/techdown-3d/nordlys/fjord-nordlys-portrett.webp"
                      type="image/webp"
                    />
                    <img
                      src="/images/techdown-3d/nordlys/fjord-nordlys.webp"
                      alt=""
                      width={2560}
                      height={1437}
                      decoding="async"
                    />
                  </picture>
                  <div className={styles.aurora} />
                  <svg className={styles.deck} viewBox="0 0 1000 330" preserveAspectRatio="none" fill="none">
                    <defs>
                      <linearGradient id={`${orbitId}-rim`} x1="0" y1="0" x2="1000" y2="0" gradientUnits="userSpaceOnUse">
                        <stop offset="0" stopColor="#dff1ff" />
                        <stop offset="0.2" stopColor="#a9d3f2" />
                        <stop offset="0.5" stopColor="#8fa0cf" stopOpacity="0.5" />
                        <stop offset="0.8" stopColor="#f0a06c" />
                        <stop offset="1" stopColor="#ffd0a6" />
                      </linearGradient>
                      <linearGradient id={`${orbitId}-fall`} x1="0" y1="0" x2="0" y2="330" gradientUnits="userSpaceOnUse">
                        <stop offset="0" stopColor="#fff" stopOpacity="0" />
                        <stop offset="0.3" stopColor="#fff" stopOpacity="0.5" />
                        <stop offset="0.6" stopColor="#fff" />
                        <stop offset="1" stopColor="#fff" stopOpacity="0.72" />
                      </linearGradient>
                      <linearGradient id={`${orbitId}-pane`} x1="0" y1="0" x2="0" y2="330" gradientUnits="userSpaceOnUse">
                        <stop offset="0" stopColor="#8fa8d8" stopOpacity="0" />
                        <stop offset="0.55" stopColor="#8fa8d8" stopOpacity="0.07" />
                        <stop offset="1" stopColor="#0b1024" stopOpacity="0.5" />
                      </linearGradient>
                      <mask id={`${orbitId}-mask`} maskUnits="userSpaceOnUse" x="-20" y="-20" width="1040" height="370">
                        <rect x="-20" y="-20" width="1040" height="370" fill={`url(#${orbitId}-fall)`} />
                      </mask>
                    </defs>
                    <path d={DECK} fill={`url(#${orbitId}-pane)`} />
                    <g mask={`url(#${orbitId}-mask)`} stroke={`url(#${orbitId}-rim)`}>
                      <path className={styles.deckHalo} d={DECK} vectorEffect="non-scaling-stroke" />
                      <path className={styles.deckBloom} d={DECK} vectorEffect="non-scaling-stroke" />
                      <path className={styles.deckRim} d={DECK} vectorEffect="non-scaling-stroke" />
                    </g>
                  </svg>
                </>
              )}
            </>
          )}
          <div className={styles.studioGrain} />
        </div>
      )}

      <header className={styles.title}>
        {christmas && !live && <Snowflake className={styles.ornament} aria-hidden />}
        {isCampaign ? (
          <div className={styles.holidayLockup}>
            <span className={styles.holidayBadge}>
              <span className={styles.holidayBagFrame} aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element -- 6.8 KB Icon Composer gen-27 WebP badge. */}
                <img
                  src="/images/techdown-3d/jul/techdown-gavebag-badge.webp"
                  alt=""
                  width={32}
                  height={32}
                  decoding="async"
                  className={styles.holidayBagIcon}
                />
              </span>
              <span className={styles.holidayEyebrow}>Julegaven 2026</span>
            </span>
            <span className={styles.holidayEyebrowFacts}>Fri frakt · Bytterett til 15. januar</span>
          </div>
        ) : (
          live && (
            <p className={styles.slogan} aria-label="JUSTER. FORM. NYT.">
              <span>JUSTER.</span> <span>FORM.</span>{" "}
              <span className={styles.sloganCopper}>NYT.</span>
            </p>
          )
        )}
        <h1 id={headingId}>{title}</h1>
        {live ? (
          isCampaign && <p className={styles.subtitle}>Årets varmeste julegave · Fire lengder i ett plagg.</p>
        ) : (
          <p>{christmas ? "Én julegave. Fire moduser." : "Ett plagg. Fire moduser."}</p>
        )}
        {isCampaign && (
          <ul className={styles.holidayFacts}>
            <li>Fri frakt</li>
            <li>Bytterett til 15. januar</li>
            <li>Fire lengder</li>
          </ul>
        )}
      </header>

      {(!showcase || expanded) && (
        <button
          className={styles.full}
          type="button"
          ref={toggle}
          title={fullLabel}
          aria-label={fullLabel}
          onClick={() => {
            track3D(expanded ? "fullscreen_exit" : "fullscreen_enter");
            expand();
          }}
        >
          {expanded ? <Minimize /> : <Maximize />}
        </button>
      )}

      {solo !== null && (
        <button className={styles.close} ref={close} type="button" onClick={unselect}>
          <X /> Vis alle
        </button>
      )}

      <div className={styles.lineup} aria-busy={pending}>
        <canvas
          data-carousel={showcase ? "" : undefined}
          ref={canvas}
          className={styles.canvas}
          tabIndex={ready ? 0 : -1}
          aria-label="TechDown i 3D. Dra eller bruk piltastene for å rotere. Home nullstiller visningen."
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0) return;
            if (!ready && !christmas) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
          }}
          onPointerMove={move}
          onPointerUp={finish}
          onLostPointerCapture={() => {
            drag.current = null;
          }}
        />
        {modes.map(({ label, poster, christmasPoster, auroraPoster }, i) => (
          <div
            className={styles.item}
            key={label}
            data-selected={mode === i}
            data-lit={deck && lit === i}
            hidden={solo !== null && solo !== i}
          >
            <div className={styles.frame} data-frame={label} data-status={statuses[i]}>
              <picture>
                {live === "home" && <source srcSet={auroraPoster} type="image/webp" />}
                <Image
                  src={christmas ? christmasPoster : poster}
                  width={christmas ? 576 : 420}
                  height={christmas ? 1152 : 840}
                  unoptimized
                  loading={live && i !== fullLength ? "lazy" : "eager"}
                  fetchPriority={live && i === fullLength ? "high" : undefined}
                  alt={`Utekos TechDown i Havdyp – ${label}`}
                  draggable={false}
                />
              </picture>
            </div>
            {solo === null && !deck && (
              <button
                className={styles.label}
                type="button"
                aria-label={`Forstørr ${label.toLowerCase()}`}
                ref={(button) => {
                  labels.current[i] = button;
                }}
                onClick={() => chooseLength(i)}
              >
                {label} <span><Plus aria-hidden /></span>
              </button>
            )}
          </div>
        ))}
        {solo !== null && !deck && (
          <div className={styles.switcher}>
            <button
              type="button"
              aria-label="Forrige modus"
              onClick={() => chooseLength((solo + modes.length - 1) % modes.length)}
            >
              <ChevronLeft />
            </button>
            <span aria-live="polite">{modes[solo].label}</span>
            <button
              type="button"
              aria-label="Neste modus"
              onClick={() => chooseLength((solo + 1) % modes.length)}
            >
              <ChevronRight />
            </button>
          </div>
        )}
        {live === "home" && (
          // Phones and tablets: the single garment stands on the same lit glass as the desktop deck.
          <svg className={styles.glassRing} viewBox="0 0 268 41" preserveAspectRatio="none" fill="none" aria-hidden="true">
            <defs>
              <linearGradient id={`${orbitId}-ring`} x1="0" y1="0" x2="268" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#dff1ff" />
                <stop offset="0.2" stopColor="#a9d3f2" />
                <stop offset="0.5" stopColor="#8fa0cf" stopOpacity="0.5" />
                <stop offset="0.8" stopColor="#f0a06c" />
                <stop offset="1" stopColor="#ffd0a6" />
              </linearGradient>
              <linearGradient id={`${orbitId}-ringfall`} x1="0" y1="0" x2="0" y2="41" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#fff" stopOpacity="0.12" />
                <stop offset="0.6" stopColor="#fff" />
                <stop offset="1" stopColor="#fff" stopOpacity="0.8" />
              </linearGradient>
              <linearGradient id={`${orbitId}-ringpane`} x1="0" y1="0" x2="0" y2="41" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#8fa8d8" stopOpacity="0" />
                <stop offset="0.55" stopColor="#8fa8d8" stopOpacity="0.08" />
                <stop offset="1" stopColor="#0b1024" stopOpacity="0.45" />
              </linearGradient>
              <mask id={`${orbitId}-ringmask`} maskUnits="userSpaceOnUse" x="-20" y="-20" width="308" height="81">
                <rect x="-20" y="-20" width="308" height="81" fill={`url(#${orbitId}-ringfall)`} />
              </mask>
            </defs>
            <ellipse cx="134" cy="20.5" rx="133" ry="19.5" fill={`url(#${orbitId}-ringpane)`} />
            <g mask={`url(#${orbitId}-ringmask)`} stroke={`url(#${orbitId}-ring)`}>
              <ellipse className={styles.deckHalo} cx="134" cy="20.5" rx="133" ry="19.5" vectorEffect="non-scaling-stroke" />
              <ellipse className={styles.deckBloom} cx="134" cy="20.5" rx="133" ry="19.5" vectorEffect="non-scaling-stroke" />
              <ellipse className={styles.deckRim} cx="134" cy="20.5" rx="133" ry="19.5" vectorEffect="non-scaling-stroke" />
            </g>
          </svg>
        )}
        {live && (
          <div
            className={styles.orbitHint}
            data-orbit-hint=""
            data-visible={ready && !failed && !interacted ? "true" : "false"}
            aria-hidden="true"
          >
            <svg
              className={styles.orbitSvg}
              viewBox="0 0 320 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id={`${orbitId}-front`} x1="20" y1="22" x2="300" y2="22" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#963900" stopOpacity="0.82" />
                  <stop offset="20%" stopColor="#b94700" stopOpacity="0.96" />
                  <stop offset="38%" stopColor="#df661a" stopOpacity="1" />
                  <stop offset="50%" stopColor="#f59a5a" stopOpacity="1" />
                  <stop offset="62%" stopColor="#df661a" stopOpacity="1" />
                  <stop offset="80%" stopColor="#b94700" stopOpacity="0.96" />
                  <stop offset="100%" stopColor="#963900" stopOpacity="0.82" />
                </linearGradient>
                <linearGradient id={`${orbitId}-back`} x1="26" y1="22" x2="294" y2="22" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#732c00" stopOpacity="0.32" />
                  <stop offset="50%" stopColor="#df661a" stopOpacity="0.54" />
                  <stop offset="100%" stopColor="#732c00" stopOpacity="0.32" />
                </linearGradient>
                <linearGradient id={`${orbitId}-pulse`} x1="26" y1="22" x2="294" y2="22" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#4a1c00" stopOpacity="0" />
                  <stop offset="28%" stopColor="#b94700" stopOpacity="0.85" />
                  <stop offset="48%" stopColor="#df661a" stopOpacity="1" />
                  <stop offset="58%" stopColor="#ffbe85" stopOpacity="1" />
                  <stop offset="76%" stopColor="#b94700" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#4a1c00" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M 26 22 A 134 15 0 0 1 294 22"
                stroke={`url(#${orbitId}-back)`}
                strokeWidth="1.15"
                strokeDasharray="3 5"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d="M 26 22 A 134 26 0 0 0 294 22"
                stroke={`url(#${orbitId}-front)`}
                strokeWidth="1.85"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
              <path
                className={styles.orbitSweep}
                d="M 26 22 A 134 26 0 0 0 294 22"
                stroke={`url(#${orbitId}-pulse)`}
                strokeWidth="2.6"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d="M 35 16 L 23 20.5 L 30.5 30.5"
                stroke="#df661a"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d="M 285 16 L 297 20.5 L 289.5 30.5"
                stroke="#df661a"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
              <line x1="92" y1="45" x2="90.5" y2="50" stroke="rgba(223, 102, 26, 0.52)" strokeWidth="1.15" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              <line x1="126" y1="47.5" x2="125" y2="52" stroke="rgba(223, 102, 26, 0.72)" strokeWidth="1.15" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              <line x1="160" y1="47.5" x2="160" y2="54.5" stroke="#f59a5a" strokeWidth="1.75" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              <line x1="194" y1="47.5" x2="195" y2="52" stroke="rgba(223, 102, 26, 0.72)" strokeWidth="1.15" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              <line x1="228" y1="45" x2="229.5" y2="50" stroke="rgba(223, 102, 26, 0.52)" strokeWidth="1.15" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </svg>
            <span className={styles.orbitPill}>
              <Rotate3D size={12} aria-hidden />
              <span>Dra for å snu</span>
            </span>
          </div>
        )}
        {isCampaign && supportsAr && (
          <ArQuickLook
            campaign
            className={styles.arPill}
            label="Se TechDown i AR"
            onOpen={() => track3D("ar_quicklook")}
            onTap={arCheckoutTapped}
          />
        )}
      </div>

      {deck && (
        <div className={styles.modeBar} role="group" aria-label="Velg modus for plagget">
          {modes.map(({ label }, i) => (
            <button
              key={label}
              type="button"
              aria-label={`Forstørr ${label.toLowerCase()}`}
              aria-pressed={solo === i}
              ref={(button) => {
                labels.current[i] = button;
              }}
              onPointerEnter={() => {
                if (solo === null) setLit(i);
              }}
              onFocus={() => {
                if (solo === null) setLit(i);
              }}
              onClick={() => chooseLength(i)}
            >
              <ModeIcon index={i} />
              <span>{label}</span>
            </button>
          ))}
        </div>
      )}

      {showcase && (
        <aside
          className={styles.verticalDock}
          aria-label="Visning og lengdemodus"
          style={{ "--vmode-index": mode } as CSSProperties}
        >
          {!expanded && (
            <button
              className={styles.railFull}
              type="button"
              ref={toggle}
              title={fullLabel}
              aria-label={fullLabel}
              onClick={() => {
                track3D("fullscreen_enter");
                expand();
              }}
            >
              <Maximize aria-hidden />
            </button>
          )}

          <div className={styles.verticalModesWrap}>
            {modeToast && (
              <div key={modeToast.key} className={styles.modeToast} role="status" aria-live="polite">
                <strong>{modeToast.label}</strong>
                <span>{modeToast.hint}</span>
              </div>
            )}
            <div className={styles.verticalLengths} role="group" aria-label="Velg modus for plagget">
              {modes.map(({ label }, index) => (
                <button
                  key={label}
                  type="button"
                  title={label}
                  aria-label={label}
                  aria-pressed={mode === index}
                  onClick={() => chooseLength(index)}
                >
                  <ModeStepIcon index={index} active={mode === index} />
                </button>
              ))}
            </div>
          </div>
        </aside>
      )}

      <div className={styles.actions}>
        {live && (
          <div className={styles.mobileControls}>
            <button
              ref={sheetTrigger}
              type="button"
              className={styles.sheetTrigger}
              aria-label="3D og vinkel"
              aria-haspopup="dialog"
              aria-expanded={sheetOpen}
              onClick={() => {
                track3D("controls_open");
                setSheetOpen(true);
              }}
            >
              <Rotate3D size={17} strokeWidth={1.9} aria-hidden />
              <span className={styles.sheetTriggerText}>3D</span>
            </button>
          </div>
        )}

        <div className={styles.desktopTools}>
          {christmas && manual ? (
            <button
              className={styles.activate}
              type="button"
              onClick={() => {
                track3D("start");
                canvas.current?.focus({ preventScroll: true });
                retry();
              }}
            >
              {deck ? <Box aria-hidden /> : <Rotate3D aria-hidden />} Utforsk i 3D
            </button>
          ) : failed || manual || !ready ? (
            <div className={styles.notice} role={failed ? "alert" : "status"}>
              {manual
                ? null
                : failed
                  ? showcase
                    ? "Viser stillbilde."
                    : "Viser stillbilder der 3D mangler."
                  : "Laster 3D …"}
              {(failed || manual) && (
                <button
                  type="button"
                  onClick={() => {
                    track3D("retry");
                    retry();
                  }}
                >
                  {manual ? "Last inn 3D" : "Prøv igjen"}
                </button>
              )}
            </div>
          ) : (
            <div className={styles.dock} role="group" aria-label="Roter plagget">
              <button
                type="button"
                title={spin ? "Stopp rotasjon" : "Roter én runde"}
                aria-label={spin ? "Stopp rotasjon" : "Roter én runde"}
                aria-pressed={spin}
                onClick={() => {
                  track3D(spin ? "spin_stop" : "spin_start");
                  setInteracted(true);
                  toggleSpin();
                }}
              >
                {spin ? <Pause /> : <Rotate3D />}
                <span>360°</span>
              </button>
              <div className={styles.views}>
                {TECHDOWN_VIEWS.map(({ label, azimuth }) => (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={view === azimuth}
                    onClick={() => {
                      track3D(`view_${azimuth}`);
                      setInteracted(true);
                      face(azimuth);
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button type="button" aria-label="Nullstill visning" title="Nullstill visning" onClick={reset}>
                <RotateCcw />
                <span>Nullstill</span>
              </button>
            </div>
          )}
        </div>

        {live === "home" ? (
          <Link
            href="/kampanje/julegaver"
            data-tracking-hero-cta="home_julegaver"
            prefetch={false}
            className={styles.buy}
            onNavigate={() => {
              if (expanded) expand();
            }}
          >
            {deck && <Gift aria-hidden />}
            Se julegaver <ArrowRight aria-hidden />
          </Link>
        ) : live === "campaign" ? (
          <>
            <button type="button" className={styles.shareWish} onClick={shareWish}>
              <Share aria-hidden />
              <span>{shareNote ? "Lenke kopiert" : "Del ønske"}</span>
            </button>
            <a
              href="#bestselgere"
              className={styles.buy}
              data-tracking-hero-cta="julegaver_techdown"
              onClick={() => {
                if (expanded) expand();
              }}
            >
              Velg størrelse
              <span className={styles.buyArrow} aria-hidden="true">
                <ArrowRight />
              </span>
            </a>
            <a
              href="#gavekort"
              className={styles.giftLink}
              onClick={() => {
                track3D("giftcard_jump");
                if (expanded) expand();
              }}
            >
              Gi gavekort
            </a>
          </>
        ) : (
          <Link href="/produkter/utekos-techdown" prefetch={false} className={styles.buy}>
            Velg størrelse <ArrowRight aria-hidden />
          </Link>
        )}
      </div>

      {live && (
        <LiquidSheet
          open={sheetOpen}
          onOpenChange={setSheetOpen}
          triggerRef={sheetTrigger}
          title="3D & Tilpasning"
          subtitle={`TechDown™ · ${activeMode.label}`}
          variant="sheet"
          initialDetent="medium"
          closeLabel="Lukk 3D-valg"
        >
          {failed || manual || !ready ? (
            <div className={styles.sheetNotice} role={failed ? "alert" : "status"}>
              <span>
                {manual
                  ? "3D-visning er satt på pause."
                  : failed
                    ? "Viser stillbilde. 3D svarte ikke."
                    : "Laster 3D-modellen …"}
              </span>
              {(failed || manual) && (
                <button
                  type="button"
                  onClick={() => {
                    track3D("retry");
                    retry();
                  }}
                >
                  {manual ? "Last inn 3D" : "Prøv igjen"}
                </button>
              )}
            </div>
          ) : (
            <>
              <div className={styles.sheetSection}>
                <p className={styles.sheetLabel}>Synsvinkel</p>
                <div className={styles.sheetViews} role="group" aria-label="Synsvinkel">
                  {TECHDOWN_VIEWS.map(({ label, azimuth }) => (
                    <button
                      key={label}
                      type="button"
                      aria-pressed={view === azimuth}
                      onClick={() => {
                        track3D(`view_${azimuth}`);
                        setInteracted(true);
                        face(azimuth);
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div className={styles.sheetRow}>
                <button
                  type="button"
                  aria-pressed={spin}
                  onClick={() => {
                    track3D(spin ? "spin_stop" : "spin_start");
                    setInteracted(true);
                    toggleSpin();
                  }}
                >
                  {spin ? <Pause size={18} aria-hidden /> : <Rotate3D size={18} aria-hidden />}
                  <span>{spin ? "Stopp rotasjon" : "Roter 360°"}</span>
                </button>
                <button type="button" onClick={reset}>
                  <RotateCcw size={18} aria-hidden />
                  <span>Nullstill visning</span>
                </button>
              </div>
            </>
          )}

          {isCampaign && (
            <div className={styles.sheetRowSingle}>
              <button type="button" onClick={shareWish}>
                <Share size={18} aria-hidden />
                <span>{shareNote ? "Lenke kopiert" : "Del ønske"}</span>
              </button>
            </div>
          )}

          {supportsAr && (
            <ArQuickLook
              campaign={isCampaign}
              className={styles.arCard}
              onOpen={() => track3D("ar_quicklook")}
              onTap={arCheckoutTapped}
            >
              <span>
                <strong>Se TechDown™ i rommet</strong>
                <small>Apple AR Quick Look · skala 1:1</small>
              </span>
              <ArrowUpRight aria-hidden />
            </ArQuickLook>
          )}

          {supportsModelElement && (
            <div className={styles.spatialCard}>
              <div className={styles.spatialHeader}>
                <span className={styles.spatialIcon} aria-hidden>
                  <Box size={18} />
                </span>
                <div>
                  <strong>Spatial Web &lt;model&gt;</strong>
                  <small>Innebygd WebKit 3D-visningsvindu</small>
                </div>
                <button
                  type="button"
                  className={styles.spatialToggle}
                  aria-expanded={spatialPreview}
                  onClick={() => {
                    track3D("spatial_model_toggle");
                    setSpatialPreview((v) => !v);
                  }}
                >
                  {spatialPreview ? "Skjul" : "Åpne"}
                </button>
              </div>
              {spatialPreview && (
                <model
                  stagemode="orbit"
                  alt="Utekos TechDown™ i romlig 3D"
                  className={styles.spatialModel}
                >
                  <source src="/fittingroom/studio/TechDown.usdz" type="model/vnd.usdz+zip" />
                  <source src={activeMode.url} type="model/gltf-binary" />
                  <Image
                    src={activeMode.christmasPoster}
                    alt="Forhåndsvisning av TechDown™"
                    width={240}
                    height={360}
                    unoptimized
                  />
                </model>
              )}
            </div>
          )}
        </LiquidSheet>
      )}
    </div>
  );
}
