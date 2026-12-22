"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { ChevronDown, ChevronUp, X } from "lucide-react";
import { closeTopLayer } from "@/lib/ui/topLayer";
import styles from "./liquid-sheet.module.css";

export type SheetDetent = "medium" | "large";

export function LiquidSheet({
  open,
  onOpenChange,
  title,
  subtitle,
  children,
  footer,
  triggerRef,
  variant = "sheet",
  initialDetent = "medium",
  expanded,
  allowDetents = true,
  className = "",
  bodyClassName = "",
  closeLabel = "Lukk",
}: {
  open: boolean;
  onOpenChange: (nextOpen: boolean) => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  triggerRef?: RefObject<HTMLElement | null>;
  variant?: "sheet" | "drawer" | "modal";
  initialDetent?: SheetDetent;
  expanded?: boolean;
  allowDetents?: boolean;
  className?: string;
  bodyClassName?: string;
  closeLabel?: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [detent, setDetent] = useState<SheetDetent>(initialDetent);
  const [wasExpanded, setWasExpanded] = useState(expanded);
  if (wasExpanded !== expanded) {
    setWasExpanded(expanded);
    if (expanded) setDetent("large");
  }
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<{ id: number; startY: number; startTime: number; deltaY: number } | null>(null);
  const dismissingRef = useRef(false);

  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) setDetent(initialDetent);
  }

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const trigger = triggerRef?.current;
    if (open) {
      dismissingRef.current = false;
      dialog.style.setProperty("--drag-y", "0px");
      dialog.removeAttribute("data-closing");
      if (!dialog.open) {
        const previousOverflow = document.body.style.overflow;
        dialog.showModal();
        document.body.style.overflow = "hidden";
        dialog.querySelector<HTMLElement>("[data-sheet-body]")?.focus({ preventScroll: true });
        return () => {
          document.body.style.overflow = previousOverflow;
          if (dialog.open) dialog.close();
          trigger?.focus({ preventScroll: true });
        };
      }
    } else if (dialog.open && !dismissingRef.current) {
      dialog.close();
    }
    return undefined;
  }, [open, triggerRef]);

  function dismiss() {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open) {
      onOpenChange(false);
      return;
    }
    if (dismissingRef.current) return;
    dismissingRef.current = true;
    dialog.style.setProperty("--drag-y", "0px");
    void closeTopLayer(dialog).then(() => {
      dismissingRef.current = false;
      onOpenChange(false);
    });
  }

  function onHandlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!allowDetents) return;
    if (event.target instanceof Element && event.target.closest("button:not([data-grabber]), a, input")) {
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      id: event.pointerId,
      startY: event.clientY,
      startTime: performance.now(),
      deltaY: 0,
    };
    setDragging(true);
  }

  function onHandlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    const dialog = dialogRef.current;
    if (!drag || drag.id !== event.pointerId || !dialog) return;
    const rawDelta = event.clientY - drag.startY;
    drag.deltaY = rawDelta;
    // Resist pulling above large detent while tracking downward swipe 1:1.
    const clamped = rawDelta < 0 ? rawDelta * 0.25 : rawDelta;
    dialog.style.setProperty("--drag-y", `${Math.round(clamped)}px`);
  }

  function onHandlePointerUp(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    const dialog = dialogRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    dragRef.current = null;
    setDragging(false);
    if (dialog) dialog.style.setProperty("--drag-y", "0px");

    const elapsed = Math.max(performance.now() - drag.startTime, 1);
    const velocity = drag.deltaY / elapsed;

    if (drag.deltaY < -55 || velocity < -0.55) {
      setDetent("large");
      return;
    }
    if (drag.deltaY > 110 || velocity > 0.65) {
      if (detent === "large" && drag.deltaY < 220 && velocity < 1.1) {
        setDetent("medium");
      } else {
        dismiss();
      }
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      data-variant={variant}
      data-detent={allowDetents ? detent : "large"}
      data-dragging={dragging ? "true" : undefined}
      className={`${styles.dialog} ${className}`}
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) dismiss();
      }}
    >
      <div
        className={styles.header}
        onPointerDown={onHandlePointerDown}
        onPointerMove={onHandlePointerMove}
        onPointerUp={onHandlePointerUp}
        onPointerCancel={onHandlePointerUp}
      >
        {allowDetents && (
          <button
            type="button"
            data-grabber=""
            className={styles.grabberButton}
            aria-label={detent === "medium" ? "Utvid panel til full høyde" : "Komprimer panel"}
            aria-expanded={detent === "large"}
            onClick={() => setDetent((current) => (current === "medium" ? "large" : "medium"))}
          >
            <span className={styles.grabber} aria-hidden />
          </button>
        )}
        <div className={styles.headingRow}>
          <div className={styles.headingText}>
            <h2 id={titleId}>{title}</h2>
            {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
          </div>
          <div className={styles.headerControls}>
            {allowDetents && (
              <button
                type="button"
                className={styles.circleButton}
                aria-label={detent === "medium" ? "Utvid visning" : "Reduser visning"}
                onClick={() => setDetent((current) => (current === "medium" ? "large" : "medium"))}
              >
                {detent === "medium" ? <ChevronUp size={18} aria-hidden /> : <ChevronDown size={18} aria-hidden />}
              </button>
            )}
            <button
              type="button"
              className={styles.circleButton}
              aria-label={closeLabel}
              onClick={dismiss}
            >
              <X size={18} aria-hidden />
            </button>
          </div>
        </div>
      </div>

      <div className={`${styles.body} ${bodyClassName}`} data-sheet-body="" tabIndex={-1}>
        {open ? children : null}
      </div>

      {open && footer ? <div className={styles.footer}>{footer}</div> : null}
    </dialog>
  );
}
