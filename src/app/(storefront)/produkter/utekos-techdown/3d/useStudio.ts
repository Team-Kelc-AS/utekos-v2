"use client";

import { useEffect, useRef, useState } from "react";
import type { TechDownViewer } from "@/components/frontpage/techdown-model";
import {
  TECHDOWN_DETAILS,
  TECHDOWN_MODEL,
  TECHDOWN_MODES,
  TECHDOWN_VIEWS,
  type TechDownModeId,
} from "@/components/frontpage/techdown-model-config";

const model = (id: TechDownModeId) => TECHDOWN_MODES.find((item) => item.id === id)!;
const initial = TECHDOWN_MODES[0].id;
type Status = "loading" | "manual" | "ready" | "failed";

export function useStudio() {
  const bounds = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const viewer = useRef<TechDownViewer | null>(null);
  const requested = useRef<TechDownModeId>(initial);
  const [mode, setMode] = useState<TechDownModeId>(initial);
  const [status, setStatus] = useState<Status>("loading");
  const [retry, setRetry] = useState(0);
  const [detail, setDetail] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [spinning, setSpinning] = useState(false);
  const [angle, setAngle] = useState<number | null>(TECHDOWN_MODEL.camera.azimuth);
  const [swapping, setSwapping] = useState(false);
  const change = useRef<(id: TechDownModeId) => void>(() => {});

  useEffect(() => {
    const element = canvas.current;
    const frame = bounds.current;
    if (!element || !frame) return;
    const controller = new AbortController();
    const { signal } = controller;
    let shown = requested.current;
    function failed() {
      if (signal.aborted) return;
      controller.abort();
      viewer.current?.dispose();
      viewer.current = null;
      setSwapping(false);
      setSpinning(false);
      setStatus("failed");
    }
    async function swap(id: TechDownModeId) {
      const app = viewer.current;
      if (!app || signal.aborted) return;
      setSwapping(shown !== id);
      if (shown === id) return;
      try {
        await app.prepare(model(id));
        if (signal.aborted || requested.current !== id) return;
        app.show(model(id));
        shown = id;
        setSwapping(false);
      } catch {
        if (id === requested.current) failed();
      }
    }
    change.current = swap;
    async function start(el: HTMLCanvasElement, frame: HTMLElement) {
      const network = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
      if (network?.saveData && !retry) {
        setStatus("manual");
        return;
      }
      try {
        const first = model(shown);
        const [{ mountTechDownViewer }, response] = await Promise.all([
          import("@/components/frontpage/techdown-model"),
          fetch(first.url, { signal }),
        ]);
        if (signal.aborted) return;
        const app = await mountTechDownViewer(el, {
          model: first,
          response,
          signal,
          studio: { frame, onZoom: setZoom, onSpin: setSpinning },
          onAzimuth: (value) => {
            const nearest = TECHDOWN_VIEWS.find(
              ({ azimuth }) => Math.abs(((value - azimuth + 540) % 360) - 180) < 4,
            );
            setAngle(nearest?.azimuth ?? null);
          },
          onLost: failed,
        });
        if (signal.aborted) return app.dispose();
        viewer.current = app;
        setStatus("ready");
        if (shown !== requested.current) void swap(requested.current);
      } catch {
        failed();
      }
    }
    // Avoid a duplicate download on Strict Mode's initial mount/unmount cycle.
    const task = window.setTimeout(() => void start(element, frame), 0);
    const pause = () => {
      if (document.hidden) viewer.current?.spin(false);
    };
    document.addEventListener("visibilitychange", pause);
    const visibility =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            if (entry && !entry.isIntersecting) viewer.current?.spin(false);
          });
    visibility?.observe(element);
    return () => {
      window.clearTimeout(task);
      document.removeEventListener("visibilitychange", pause);
      visibility?.disconnect();
      controller.abort();
      viewer.current?.dispose();
      viewer.current = null;
    };
  }, [retry]);

  function select(id: TechDownModeId) {
    requested.current = id;
    setMode(id);
    change.current(id);
  }
  function focus(index: number) {
    viewer.current?.spin(false);
    setDetail(index);
    viewer.current?.focusDetail(TECHDOWN_DETAILS[index]);
  }
  function reset() {
    focus(0);
    viewer.current?.setAzimuth(TECHDOWN_MODEL.camera.azimuth);
  }
  function load() {
    setZoom(1);
    setDetail(0);
    setAngle(TECHDOWN_MODEL.camera.azimuth);
    setStatus("loading");
    setRetry((n) => n + 1);
  }

  return {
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
    ready: status === "ready" && !swapping,
    select,
    focus,
    reset,
    load,
    turn: (degrees: number) => viewer.current?.rotateBy(degrees),
    setView: (degrees: number) => viewer.current?.setAzimuth(degrees),
    spin: () => viewer.current?.spin(!spinning),
    magnify: (step: number) => {
      if (zoom + step <= 1) focus(0);
      else viewer.current?.setZoom(zoom + step);
    },
  };
}
