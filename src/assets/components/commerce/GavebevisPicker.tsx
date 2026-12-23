"use client";

import Image from "next/image";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { CloseIcon } from "@/components/utekos-icons/CloseIcon";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from "react";
import { designs, isDesign, type Design } from "@/lib/gavebevis/design";
import styles from "./gavebevis-choice.module.css";

const motifs = Object.keys(designs).filter(isDesign);

function Cover({ design }: { design: Design }) {
  const [name, ink] = designs[design];
  const [failed, setFailed] = useState(false);
  return (
    <div className={styles.cover} style={{ backgroundColor: "#" + ink }}>
      <Image
        className={styles.wordmark}
        src="/images/gavebevis/logo.png"
        width={262}
        height={82}
        sizes="165px"
        alt=""
        loading="eager"
      />
      {failed ? (
        <span className={styles.unavailable}>
          {name}
          <br />
          Bildet kunne ikke lastes
        </span>
      ) : (
        <Image
          className={styles.picture}
          src={`/images/gavebevis/gavebevis-${design}.png`}
          width={432}
          height={340}
          sizes="(max-width: 600px) 220px, 275px"
          alt=""
          loading="eager"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

// The A4 view follows the print template in lib/gavebevis/print.ts.
function Artwork({
  design,
  paper,
  stapper,
}: {
  design: Design;
  paper: boolean;
  stapper: boolean;
}) {
  const [name, ink] = designs[design];
  return (
    <div
      className={styles.print}
      data-paper={paper}
      role="img"
      aria-label={`${paper ? "A4-gavebevis" : "Motiv"} i ${name} for TechDown${stapper ? " og Stapper" : ""}`}
    >
      <Cover key={design} design={design} />
      {paper && (
        <svg
          aria-hidden
          viewBox="0 0 595 842"
          fill={"#" + ink}
          fontFamily="Helvetica, Arial, sans-serif"
        >
          <text
            x="297.5"
            y="542"
            textAnchor="middle"
            fontWeight="bold"
            fontSize="30"
          >
            En gave til deg
          </text>
          <text x="297.5" y="578" textAnchor="middle" fontSize="15">
            {stapper
              ? "Utekos TechDown™ og Stapper™ er bestilt til deg."
              : "En Utekos TechDown™ er bestilt til deg."}
          </text>
          {["Til", "Fra", "Hilsen", ""].map((label, index) => (
            <g key={label} transform={`translate(81.5 ${630 + 42 * index})`}>
              <text fontSize="13">{label}</text>
              <path
                d={`M${label ? 50 : 0} 3 H432`}
                stroke={"#" + ink}
                strokeWidth=".7"
                opacity=".4"
              />
            </g>
          ))}
          <text x="297.5" y="800" fontSize="10" textAnchor="middle">
            Gaven er allerede bestilt. Du trenger ikke å løse inn gavebeviset.
          </text>
        </svg>
      )}
    </div>
  );
}

export function GavebevisPicker({
  initial,
  stapper,
  pending,
  trigger,
  onChange,
  onClose,
}: {
  initial: Design | undefined;
  stapper: boolean;
  pending: boolean;
  trigger: RefObject<HTMLElement | null>;
  onChange: (design: Design | undefined) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<Design>(initial ?? "smaragd");
  const [paper, setPaper] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const drag = useRef<{ id: number; start: number } | null>(null);
  const id = useId();
  const [name, ink] = designs[draft];

  useEffect(() => {
    const element = dialog.current!;
    const previous = trigger.current;
    const keyboard = previous?.matches(":focus-visible");
    const overflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = "hidden";
    // Let keyboard focus scroll the checked option into view on short screens.
    if (keyboard) {
      element.querySelector<HTMLInputElement>("input:checked")?.focus();
    }
    return () => {
      element.close();
      document.body.style.overflow = overflow;
      previous?.focus({ preventScroll: true });
    };
  }, [trigger]);

  // Dismissal keeps the saved choice, even when the draft has changed.
  async function finish(action: "save" | "remove" | "cancel" = "cancel") {
    const element = dialog.current;
    if (!element || element.hasAttribute("data-closing")) return;
    element.setAttribute("data-closing", "");
    await Promise.race([
      Promise.allSettled(
        element.getAnimations().map((animation) => animation.finished),
      ),
      new Promise((resolve) => setTimeout(resolve, 350)),
    ]);
    if (!element.isConnected) return;
    if (!pending && action !== "cancel") {
      onChange(action === "remove" ? undefined : draft);
    }
    onClose();
  }
  function step(delta: number) {
    setDraft(
      (current) =>
        motifs[
          (motifs.indexOf(current) + delta + motifs.length) % motifs.length
        ],
    );
  }

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby={id}
      aria-describedby={id + "-info"}
      style={{ "--ink": "#" + ink } as CSSProperties}
      onCancel={(event) => {
        event.stopPropagation();
        event.preventDefault();
        void finish();
      }}
      onKeyDown={(event) => {
        // The cart drawer also handles Tab and Escape.
        event.stopPropagation();
        if (event.key === "Tab") {
          const controls = event.currentTarget.querySelectorAll<HTMLElement>(
            "button:enabled,input:checked",
          );
          const first = controls[0],
            last = controls[controls.length - 1];
          if (event.shiftKey && event.target === first) {
            event.preventDefault();
            last.focus();
          }
          if (!event.shiftKey && event.target === last) {
            event.preventDefault();
            first.focus();
          }
        }
      }}
      onClick={(event) => {
        event.stopPropagation();
        if (event.target === event.currentTarget) {
          const rect = event.currentTarget.getBoundingClientRect();
          if (
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom
          )
            void finish();
        }
      }}
    >
      <header
        className={styles.head}
        onPointerDown={(event) => {
          if (
            !event.isPrimary ||
            event.button !== 0 ||
            (event.target as Element).closest("button")
          )
            return;
          const element = dialog.current;
          if (
            !element ||
            !getComputedStyle(element).getPropertyValue("--sheet")
          )
            return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { id: event.pointerId, start: event.clientY };
          element.setAttribute("data-dragging", "");
        }}
        onPointerMove={(event) => {
          if (drag.current?.id !== event.pointerId) return;
          const offset = Math.max(0, event.clientY - drag.current.start);
          dialog.current?.style.setProperty("--drag-y", offset + "px");
        }}
        onPointerUp={(event) => {
          if (
            drag.current?.id === event.pointerId &&
            event.clientY - drag.current.start >= 80
          )
            void finish();
        }}
        onLostPointerCapture={(event) => {
          if (drag.current?.id !== event.pointerId) return;
          drag.current = null;
          const element = dialog.current;
          element?.removeAttribute("data-dragging");
          if (!element?.hasAttribute("data-closing"))
            element?.style.removeProperty("--drag-y");
        }}
      >
        <h2 id={id}>Velg motiv</h2>
        <button
          className={styles.circle}
          type="button"
          aria-label="Lukk uten å lagre"
          onClick={() => void finish()}
        >
          <CloseIcon size={22} />
        </button>
      </header>
      <div className={styles.content}>
        <div className={styles.stage}>
          <div
            className={styles.canvas}
            onTouchStart={({ touches }) => {
              swipe.current =
                touches.length === 1
                  ? { x: touches[0].clientX, y: touches[0].clientY }
                  : null;
            }}
            onTouchCancel={() => {
              swipe.current = null;
            }}
            onTouchEnd={({ changedTouches }) => {
              if (!swipe.current) return;
              const delta = changedTouches[0].clientX - swipe.current.x;
              if (
                Math.abs(delta) > 42 &&
                Math.abs(delta) >
                  Math.abs(changedTouches[0].clientY - swipe.current.y) * 1.5
              )
                step(delta > 0 ? -1 : 1);
              swipe.current = null;
            }}
          >
            <Artwork design={draft} paper={paper} stapper={stapper} />
          </div>
          <button
            type="button"
            className={styles.circle}
            aria-label="Forrige motiv"
            onClick={() => step(-1)}
          >
            <ChevronLeft aria-hidden size={21} />
          </button>
          <button
            type="button"
            className={styles.circle}
            aria-label="Neste motiv"
            onClick={() => step(1)}
          >
            <ChevronRight aria-hidden size={21} />
          </button>
          <div
            className={styles.switcher}
            role="group"
            aria-label="Forhåndsvisning"
          >
            <button
              type="button"
              aria-pressed={!paper}
              onClick={() => setPaper(false)}
            >
              Motiv
            </button>
            <button
              type="button"
              aria-pressed={paper}
              onClick={() => setPaper(true)}
            >
              A4-ark
            </button>
          </div>
        </div>
        <div className={styles.options}>
          <p id={id + "-info"}>
            Du får gavebeviset som PDF på e-post etter betaling. Skriv ut og
            fyll inn navn og hilsen.
          </p>
          <div
            className={styles.motifs}
            role="radiogroup"
            aria-label="Motiv på gavebeviset"
          >
            {motifs.map((key) => (
              <label key={key} className={styles.tile}>
                <input
                  type="radio"
                  name={id + "-motif"}
                  value={key}
                  checked={key === draft}
                  onChange={() => setDraft(key)}
                />
                <span
                  className={styles.thumbnail}
                  style={{ backgroundColor: "#" + designs[key][1] }}
                >
                  <Image
                    src={`/images/gavebevis/gavebevis-${key}.png`}
                    width={100}
                    height={79}
                    sizes="88px"
                    alt=""
                    loading="eager"
                  />
                  {key === draft && (
                    <span>
                      <Check size={13} strokeWidth={3} aria-hidden />
                    </span>
                  )}
                </span>
                {designs[key][0]}
              </label>
            ))}
          </div>
          <span role="status" className="sr-only">
            Valgt motiv er {name}
          </span>
        </div>
      </div>
      <footer className={styles.actions}>
        <button
          type="button"
          className={styles.apply}
          disabled={pending}
          onClick={() => void finish("save")}
        >
          {initial ? "Lagre endringer" : "Legg til gratis gavebevis"}
        </button>
        {initial && (
          <button
            type="button"
            className={styles.remove}
            disabled={pending}
            onClick={() => void finish("remove")}
          >
            Fjern gavebevis
          </button>
        )}
      </footer>
    </dialog>
  );
}
