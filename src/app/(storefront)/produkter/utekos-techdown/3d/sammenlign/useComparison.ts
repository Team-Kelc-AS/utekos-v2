"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { TECHDOWN_MODEL } from "@/components/frontpage/techdown-model-config";
import type { createScene } from "./scene";
import { modes } from "./modes";

type Viewer = ReturnType<typeof createScene>;
type Status = "waiting" | "loading" | "ready" | "failed";
const start = TECHDOWN_MODEL.camera.azimuth;

export function useComparison(setting: "fjord" | "jul", showcase: boolean, size: number, julestue = false, aurora = false, lit = -1) {
  const onDemand = setting === "jul";
  const canvas = useRef<HTMLCanvasElement>(null);
  const viewer = useRef<Viewer | null>(null);
  const [statuses, setStatuses] = useState<Status[]>(() => modes.map(() => "waiting"));
  const [manual, setManual] = useState(onDemand);
  const [attempt, setAttempt] = useState(0);
  const [spin, setSpin] = useState(false);
  const [view, setView] = useState<number | null>(start);
  const angle = useRef<number>(start);
  const motion = useRef(0);
  const chosenSize = useRef(size);
  const mood = useRef({ aurora, lit });

  useLayoutEffect(() => {
    chosenSize.current = size;
    viewer.current?.selectSize(size, matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, [size]);

  useLayoutEffect(() => {
    mood.current = { aurora, lit };
    viewer.current?.relight(aurora);
    viewer.current?.highlight(lit, matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, [aurora, lit]);

  // The canvas is disposed when Next hides the route. Show the poster again
  // until its replacement has rendered, even on back/forward navigation.
  useLayoutEffect(() => () => {
    setStatuses(modes.map(() => "waiting"));
    setSpin(false);
  }, []);

  const enabled = showcase || !manual;
  useEffect(() => {
    const element = canvas.current;
    if (!enabled || !element?.parentElement) return;
    const frames = Array.from(element.parentElement.querySelectorAll<HTMLElement>("[data-frame]"));
    const controller = new AbortController();
    const { signal } = controller;
    let scene: Promise<Viewer> | undefined;
    const resize = () => viewer.current?.layout(frames);
    const bounds = new ResizeObserver(resize);
    const update = (index: number, state: Status) => {
      if (!signal.aborted) setStatuses((all) => all.map((old, i) => i === index ? state : old));
    };

    function failed() {
      if (signal.aborted) return;
      controller.abort();
      cancelAnimationFrame(motion.current);
      setSpin(false);
      setStatuses(modes.map(() => "failed"));
      viewer.current?.dispose();
      viewer.current = null;
    }

    async function init(target: HTMLCanvasElement) {
      const { createScene } = await import("./scene");
      signal.throwIfAborted();
      const engine = createScene(target, signal, { podium: setting === "jul", julestue });
      viewer.current = engine;
      engine.relight(mood.current.aurora);
      engine.highlight(mood.current.lit, true);
      bounds.observe(target);
      frames.forEach((frame) => bounds.observe(frame));
      resize();
      engine.selectSize(chosenSize.current, true);
      engine.rotate(angle.current);
      return engine;
    }

    async function load(index: number, target: HTMLCanvasElement) {
      setManual(false);
      update(index, "loading");
      try {
        const timeout = AbortSignal.timeout(30000);
        const [engine, bytes] = await Promise.all([
          (scene ??= init(target)),
          fetch(modes[index].url, { signal: AbortSignal.any([signal, timeout]) }).then((response) => {
            if (!response.ok) throw new Error(`GLB ${response.status}`);
            return response.arrayBuffer();
          }),
        ]);
        signal.throwIfAborted();
        await engine.load(index, bytes);
        update(index, "ready");
      } catch {
        update(index, "failed");
      }
    }

    // Each frame requests its own model once, only when it comes into view.
    const visible = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting || signal.aborted) continue;
        visible.unobserve(entry.target);
        void load(frames.indexOf(entry.target as HTMLElement), element);
      }
    });
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!attempt && connection?.saveData) {
      queueMicrotask(() => { if (!signal.aborted) setManual(true); });
    } else {
      // Start the visible hero immediately after hydration. Keep hidden lengths
      // and offscreen frames lazy, and skip the discarded Strict Mode mount.
      queueMicrotask(() => {
        if (signal.aborted) return;
        const carousel = element.hasAttribute("data-carousel");
        frames.forEach((frame, index) => {
          const rect = carousel && frame.getBoundingClientRect();
          if (rect && rect.width && rect.height && rect.bottom > 0 && rect.top < window.innerHeight) {
            void load(index, element);
          } else {
            visible.observe(frame);
          }
        });
      });
    }
    element.addEventListener("webglcontextlost", failed);
    return () => {
      controller.abort();
      visible.disconnect();
      bounds.disconnect();
      element.removeEventListener("webglcontextlost", failed);
      cancelAnimationFrame(motion.current);
      viewer.current?.dispose();
      viewer.current = null;
    };
  }, [attempt, enabled, julestue, setting]);

  function retry() {
    setManual(false);
    setStatuses(modes.map(() => "waiting"));
    setSpin(false);
    setAttempt((n) => n + 1);
  }

  function stop() {
    cancelAnimationFrame(motion.current);
    setSpin(false);
  }

  function rotate(to: number) {
    angle.current = to;
    viewer.current?.rotate(to);
  }

  function turn(delta: number) {
    stop();
    setView(null);
    rotate(angle.current + delta);
  }

  function animate(degrees: number, duration: number, target: number | null) {
    stop();
    const from = angle.current;
    const oneTurn = target === null;
    setSpin(oneTurn);
    setView(target);
    if (!oneTurn && matchMedia("(prefers-reduced-motion: reduce)").matches) {
      rotate(from + degrees);
      return;
    }
    const begin = performance.now();
    function tick(now: number) {
      const t = Math.min(Math.max(0, now - begin) / duration, 1);
      const progress = oneTurn ? t : t * t * (3 - 2 * t);
      rotate(from + progress * degrees);
      if (t < 1) motion.current = requestAnimationFrame(tick);
      else {
        setSpin(false);
        if (oneTurn) setView(view);
      }
    }
    motion.current = requestAnimationFrame(tick);
  }

  function face(degrees: number = start) {
    const delta = ((degrees - angle.current) % 360 + 540) % 360 - 180;
    animate(delta, 480, degrees);
  }

  return {
    canvas, statuses, manual, retry, spin, view, face, turn,
    toggleSpin: () => spin ? stop() : animate(360, 9000, null),
  };
}
