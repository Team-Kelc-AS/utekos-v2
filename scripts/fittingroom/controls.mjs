const el = (id) => document.getElementById(id);
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const wrap = (deg) => ((((deg + 180) % 360) + 360) % 360) - 180;
export function controls(canvas, stage, schedule) {
  const view = {
    frame: "whole",
    angle: -14,
    tilt: 0,
    focus: 90,
    zoom: 1,
    spin: false,
  };
  const light = {
    look: "room",
    power: 100,
    key: 64,
    fill: 12,
    rim: 60,
    ambient: 88,
  };
  let span = 2,
    center = 1,
    min = 0,
    max = 2;
  // label: pixels the size pickers take from the top of the stage.
  function resize(bounds, aspect, pixels, label = 0) {
    max = Math.max(...bounds.map((b) => b.top));
    min = Math.min(...bounds.map((b) => b.bottom));
    const reserve = label ? Math.min(0.24, (label + 6) / pixels) : 0;
    const padding = 0.04;
    // 0.72 m holds the coat with the arms as they hang in every pose.
    span = Math.max(
      ((max - min) * (1 + padding)) / (1 - reserve),
      0.72 / aspect,
    );
    center = (max + min) / 2 + (reserve * span) / 2;
    if (view.zoom === 1) view.focus = center * 100;
  }
  function spin(active) {
    view.spin = active;
    el("spin").setAttribute("aria-pressed", String(active));
    schedule();
  }
  function setZoom(z, focus) {
    view.zoom = clamp(z, 1, 4);
    view.focus =
      view.zoom === 1 ? center * 100 : clamp(focus, min * 100, max * 100);
    view.frame = view.zoom > 1 ? "manual" : "whole";
    schedule();
  }
  function reset() {
    view.angle = -14;
    view.tilt = 0;
    spin(false);
    setZoom(1, 0);
  }
  const zoom = () => setZoom(view.zoom === 1 ? 1.84 : 1, (max - 0.58) * 100);
  el("spin").onclick = () => spin(!view.spin);
  el("magnify").onclick = zoom;
  el("home").onclick = reset;
  const syncCamera = () => schedule();
  const touches = new Map();
  let drag;
  const distance = (a, b) =>
    Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY));
  function start() {
    const [a, b] = touches.values();
    drag = a && {
      x: a.clientX,
      y: a.clientY,
      angle: view.angle,
      tilt: view.tilt,
      zoom: view.zoom,
      focus: view.focus,
      distance: b && distance(a, b),
      mid: b && (a.clientY + b.clientY) / 2,
    };
  }
  canvas.onpointerdown = (e) => {
    if (e.button !== 0 || touches.size >= 2) return;
    spin(false);
    canvas.setPointerCapture(e.pointerId);
    touches.set(e.pointerId, e);
    start();
  };
  canvas.onpointermove = (e) => {
    if (!touches.has(e.pointerId)) return;
    touches.set(e.pointerId, e);
    const [a, b] = touches.values();
    if (b) {
      const zoom = clamp((drag.zoom * distance(a, b)) / drag.distance, 1, 6);
      const rect = stage.getBoundingClientRect();
      const offset = (y) => (y - rect.top) / rect.height - 0.5;
      setZoom(
        zoom,
        drag.focus +
          100 *
            span *
            (offset((a.clientY + b.clientY) / 2) / zoom -
              offset(drag.mid) / drag.zoom),
      );
    } else {
      view.angle = wrap(
        drag.angle +
          ((a.clientX - drag.x) * 360) / Math.min(600, canvas.clientWidth),
      );
      view.tilt =
        el("measure").ariaPressed === "true"
          ? 0
          : clamp(
              drag.tilt + ((a.clientY - drag.y) * 25) / canvas.clientHeight,
              -12,
              12,
            );
      syncCamera();
      schedule();
    }
  };
  canvas.onpointercancel =
    canvas.onpointerup =
    canvas.onlostpointercapture =
      (e) => {
        if (touches.delete(e.pointerId)) start();
      };
  canvas.addEventListener(
    "wheel",
    (e) => {
      const delta =
        e.deltaY *
        (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? canvas.clientHeight : 1);
      if (!delta || (view.zoom === 1 && delta > 0 && !e.ctrlKey)) return;
      e.preventDefault();
      const zoom = clamp(
        view.zoom * Math.exp(-delta * (e.ctrlKey ? 0.01 : 0.0018)),
        1,
        6,
      );
      const rect = stage.getBoundingClientRect();
      const offset = (e.clientY - rect.top) / rect.height - 0.5;
      setZoom(
        zoom,
        view.focus + 100 * span * offset * (1 / zoom - 1 / view.zoom),
      );
    },
    { passive: false },
  );
  canvas.onkeydown = (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      spin(false);
      view.angle = wrap(view.angle + (e.key === "ArrowLeft" ? -15 : 15));
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown")
      view.tilt = clamp(view.tilt + (e.key === "ArrowUp" ? 5 : -5), -45, 45);
    else if (e.key === "+" || e.key === "=" || e.key === "-")
      setZoom(view.zoom + (e.key === "-" ? -0.25 : 0.25), view.focus);
    else if (e.key === "Home" || e.key === "Escape") reset();
    else return;
    e.preventDefault();
    syncCamera();
    schedule();
  };
  canvas.ondblclick = zoom;
  return {
    view,
    light,
    resize,
    reset,
    zoom,
    get span() {
      return span / view.zoom;
    },
    advance(t) {
      view.angle = wrap(view.angle + 26 * t);
    },
  };
}
