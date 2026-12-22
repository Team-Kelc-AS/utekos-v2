"use client";

import type { Route } from "next";
import Link from "next/link";
import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import type { productPath } from "@/lib/seo/site";
import styles from "./SwipeToShuffle.module.css";

export type ShuffleLink = {
  href: Route<ReturnType<typeof productPath>>;
  label: string;
  icon: ReactNode;
  iconColor: "primary" | "green-600" | "light-teal";
};

type Drag = {
  pointer: number;
  x: number;
  y: number;
  scroll: number;
  horizontal: boolean;
  lastX: number;
  lastTime: number;
  velocity: number;
  pull: number;
};

const threshold = 48;
const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function shuffled(links: readonly ShuffleLink[]) {
  const next = [...links];
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  // Always show a different leading suggestion, even on narrow phones.
  if (next[0] === links[0]) next.push(next.shift()!);
  return next;
}

export function SwipeToShuffle({ initialLinks }: { initialLinks: readonly ShuffleLink[] }) {
  const [links, setLinks] = useState(initialLinks);
  const rail = useRef<HTMLDivElement>(null);
  const suggestions = useRef<HTMLDivElement>(null);
  const arrow = useRef<SVGSVGElement>(null);
  const gesture = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const busy = useRef(false);

  async function refresh(from = 0) {
    const strip = rail.current;
    const group = suggestions.current;
    if (!strip || !group || busy.current || links.length < 2) return;
    busy.current = true;
    const swap = () => {
      strip.scrollLeft = 0;
      setLinks(shuffled(links));
    };
    if (reducedMotion()) {
      swap();
      busy.current = false;
      return;
    }
    arrow.current?.animate([{ transform: `rotate(${from * 3}deg)` }, { transform: "rotate(360deg)" }], {
      duration: 430,
      easing: "cubic-bezier(.28,.62,.35,1)",
    });
    // Keep the control sharp and swap links in the pause between the fades.
    const fade = group.animate(
      [
        { opacity: 1, filter: "blur(0)" },
        { opacity: 0, filter: "blur(9px)", offset: 0.57 },
        { opacity: 0, filter: "blur(9px)" },
      ],
      { duration: 195, fill: "forwards" },
    );
    try {
      await fade.finished;
      if (!group.isConnected) return;
      swap();
      fade.reverse();
      await fade.finished;
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) throw error;
    } finally {
      fade.cancel();
      busy.current = false;
    }
  }

  function begin(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick.current = false;
    if (busy.current) return;
    const strip = event.currentTarget;
    strip.scrollTo({ left: strip.scrollLeft, behavior: "instant" });
    gesture.current = {
      pointer: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      scroll: strip.scrollLeft,
      horizontal: false,
      lastX: event.clientX,
      lastTime: event.timeStamp,
      velocity: 0,
      pull: 0,
    };
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const drag = gesture.current;
    if (!drag || drag.pointer !== event.pointerId) return;
    const strip = event.currentTarget;
    const dx = event.clientX - drag.x;
    if (!drag.horizontal) {
      const dy = event.clientY - drag.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        gesture.current = null;
        return;
      }
      drag.horizontal = true;
      suppressClick.current = true;
      strip.setPointerCapture(event.pointerId);
      strip.dataset.dragging = "";
    }
    drag.velocity = (drag.lastX - event.clientX) / Math.max(1, event.timeStamp - drag.lastTime);
    drag.lastX = event.clientX;
    drag.lastTime = event.timeStamp;
    strip.scrollLeft = Math.max(0, drag.scroll - dx);
    // Only stretch beyond the leading edge. A normal swipe browses the row.
    const excess = Math.max(0, dx - drag.scroll);
    drag.pull = 84 * (1 - Math.exp(-excess / 108));
    strip.style.setProperty("--pull", drag.pull + "px");
    strip.style.setProperty("--turn", drag.pull * 3 + "deg");
  }

  function finish(event: PointerEvent<HTMLDivElement>) {
    // A touch starts with implicit capture on the icon/text. Its loss bubbles
    // when the rail takes over and must not end the swipe.
    if (event.type === "lostpointercapture" && event.target !== event.currentTarget) return;
    const drag = gesture.current;
    if (!drag || drag.pointer !== event.pointerId) return;
    gesture.current = null;
    if (!drag.horizontal) return;
    const strip = event.currentTarget;
    delete strip.dataset.dragging;
    strip.style.removeProperty("--pull");
    strip.style.removeProperty("--turn");
    if (event.type !== "pointerup") return;
    if (drag.pull >= threshold) {
      void refresh(drag.pull);
    } else if (!drag.pull && event.timeStamp - drag.lastTime < 70 && !reducedMotion()) {
      strip.scrollBy({ left: Math.max(-1.6, Math.min(1.6, drag.velocity)) * 160, behavior: "smooth" });
    }
  }

  return (
    <div
      ref={rail}
      className={styles.rail}
      data-shuffle-links=""
      onPointerDown={begin}
      onPointerMove={move}
      onPointerUp={finish}
      onPointerCancel={finish}
      onLostPointerCapture={finish}
      onClickCapture={(event) => {
        if (busy.current || (suppressClick.current && event.detail > 0)) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}
    >
      <button
        type="button"
        className={styles.refresh}
        aria-label="Bland snarveiene"
        onClick={() => void refresh()}
      >
        <svg className={styles.outline} aria-hidden="true">
          <rect
            width="100%"
            height="100%"
            rx="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
        </svg>
        <svg
          className={styles.arrow}
          ref={arrow}
          width="20"
          height="20"
          viewBox="0 0 20 20"
          aria-hidden="true"
        >
          <path
            d="M10 1.7 13.4 5.1 10 8.5 M13 5.1H10a6.65 6.65 0 1 0 6.65 6.65"
            stroke="currentColor"
            strokeWidth="1.65"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      <div ref={suggestions} className={styles.prompts}>
        {links.map((link) => (
          <Link
            className={styles.chip}
            key={link.href}
            href={link.href}
            prefetch={false}
            draggable={false}
          >
            <span
              aria-hidden="true"
              className={styles.icon}
              style={{ color: `var(--${link.iconColor})` }}
            >
              {link.icon}
            </span>
            {link.label}
          </Link>
        ))}
      </div>
      <span className="sr-only" role="status">
        {links !== initialLinks && `Første snarvei er nå ${links[0].label}.`}
      </span>
    </div>
  );
}
