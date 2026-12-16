"use client";

import { useEffect, useRef, useState } from "react";

// Keep the same canvas, GPU resources and camera in both native and in-page fullscreen.
export function useExpandedStage() {
  const stage = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const element = stage.current;
    if (!expanded || !element) return;
    const siblings: HTMLElement[] = [];
    let branch: HTMLElement | null = element;
    while (branch && branch !== document.body) {
      for (const sibling of Array.from(branch.parentElement?.children ?? [])) {
        if (sibling !== branch && sibling instanceof HTMLElement && !sibling.inert) {
          sibling.inert = true;
          siblings.push(sibling);
        }
      }
      branch = branch.parentElement;
    }
    const change = () => {
      if (!document.fullscreenElement) setExpanded(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setExpanded(false);
    };
    const button = toggle.current;
    button?.focus({ preventScroll: true });
    document.addEventListener("fullscreenchange", change);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("fullscreenchange", change);
      document.removeEventListener("keydown", escape);
      if (document.fullscreenElement === element) void document.exitFullscreen().catch(() => {});
      for (const sibling of siblings) sibling.inert = false;
      button?.focus({ preventScroll: true });
    };
  }, [expanded]);

  function expand() {
    if (!expanded && document.fullscreenEnabled) {
      void stage.current?.requestFullscreen?.().catch(() => {
        // Browser policies can restrict fullscreen. The fixed stage still fills the viewport.
      });
    }
    setExpanded(!expanded);
  }
  return { stage, toggle, expanded, expand };
}
