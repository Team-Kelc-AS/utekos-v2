// 3D-visningen av TechDown™ for landingssider. Lastes med import() ved behov, så three.js
// og modellene aldri er med i sidens første last. Lyssettingen er den samme som i hele 3D-visningen
// (utekos-techdown/web/viewer.js), med ekstra kantlys på produktsidens 3D-visning.
import {
  ACESFilmicToneMapping,
  Box3,
  CanvasTexture,
  CircleGeometry,
  DirectionalLight,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  Vector3,
  WebGLRenderer,
  type Material,
  type Object3D,
  type Texture,
  type WebGLRenderTarget,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { TECHDOWN_DETAILS, TECHDOWN_MODEL, type TechDownDetail } from "./techdown-model-config";

export type TechDownModel = { url: string; floor: number; hemY?: number };

export type TechDownViewer = {
  readonly azimuth: number;
  setAzimuth(degrees: number): void;
  setZoom(zoom: number): void;
  spin(enabled: boolean): void;
  focusDetail(detail: TechDownDetail): void;
  rotateBy(degrees: number): void;
  /** Henter og klargjør en modus uten å vise den. Trygt å kalle flere ganger. */
  prepare(model: TechDownModel): Promise<void>;
  /** Viser en modus som er klargjort med prepare(). */
  show(model: TechDownModel): void;
  /** Dreier litt fram og tilbake én gang, så det synes at modellen kan dreies. */
  nudge(): void;
  dispose(): void;
};

type Options = {
  model: TechDownModel;
  /** Egen bilderamme, zoom og rotasjon i den store 3D-visningen. */
  studio?: {
    frame: HTMLElement;
    onZoom: (zoom: number) => void;
    onSpin: (spinning: boolean) => void;
  };
  response?: Response;
  signal?: AbortSignal;
  /** Kalles når brukeren eller en knapp har dreid modellen (grader, 0 = forfra). */
  onAzimuth?: (degrees: number) => void;
  /** Kalles første gang brukeren selv drar i modellen. */
  onInteract?: () => void;
  /** Kalles hvis nettleseren mister WebGL-konteksten; stillbildet vises da igjen. */
  onLost?: () => void;
  /** Bare for å lage stillbildene. */
  preserveDrawingBuffer?: boolean;
};

const DRAG_DEGREES_PER_PIXEL = 0.45;
// Hvert tungt steg (WebGL-kontekst, miljølys, modell, skyggeleggere) får sin egen oppgave, så rulling og
// trykk mellom stegene ikke venter (målt med 4× CPU-struping: ellers opptil 0,6 s i én oppgave).
const nextTask = () => new Promise<void>((resolve) => setTimeout(resolve, 0));
const TURN_MS = 520;
const NUDGE_MS = 1500;
const NUDGE_DEGREES = 16;

// Myk kontaktskygge på gulvet, som i et produktfoto: mørkest under plagget, borte ved kanten.
function contactShadow() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const context = canvas.getContext("2d")!;
  const gradient = context.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  );
  gradient.addColorStop(0, "rgba(16, 17, 26, 0.42)");
  gradient.addColorStop(0.45, "rgba(16, 17, 26, 0.2)");
  gradient.addColorStop(1, "rgba(16, 17, 26, 0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
  const map = new CanvasTexture(canvas);
  const mesh = new Mesh(
    new CircleGeometry(1, 48),
    new MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.renderOrder = -1;
  return mesh;
}

export async function mountTechDownViewer(
  canvas: HTMLCanvasElement,
  options: Options,
): Promise<TechDownViewer> {
  const { signal, onAzimuth, onInteract, onLost, studio } = options;
  const { camera: view, exposure, floorY } = TECHDOWN_MODEL;
  const first = options.response ?? await fetch(options.model.url, { signal });
  if (!first.ok)
    throw new Error(`3D-modellen kunne ikke lastes (${first.status})`);
  const firstBytes = await first.arrayBuffer();
  performance.mark("techdown:fetched");
  signal?.throwIfAborted();

  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: options.preserveDrawingBuffer ?? false,
  });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  let environment: WebGLRenderTarget | undefined;
  let shadow: Mesh | undefined;
  const models = new Map<string, Object3D>();
  const pending = new Map<string, Promise<void>>();
  // Frigjør GPU-ressursene også når oppstarten avbrytes (brukeren ruller bort) eller feiler.
  function release() {
    const textures = new Set<Texture>();
    const drop = (object: Object3D) => {
      const mesh = object as Mesh;
      if (!mesh.isMesh) return;
      mesh.geometry.dispose();
      for (const material of ([] as Material[]).concat(mesh.material)) {
        for (const value of Object.values(material))
          if ((value as Texture | null)?.isTexture)
            textures.add(value as Texture);
        material.dispose();
      }
    };
    for (const model of models.values()) model.traverse(drop);
    if (shadow) drop(shadow);
    for (const texture of textures) texture.dispose();
    environment?.dispose();
    renderer.dispose();
  }
  try {
    await nextTask();
    signal?.throwIfAborted();

    const scene = new Scene();
    const pmrem = new PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    environment = pmrem.fromScene(room, 0.04);
    room.dispose();
    pmrem.dispose();
    scene.environment = environment.texture;
    const rearKey = new DirectionalLight("#ffffff", 2.2);
    rearKey.position.set(-2, 3, -4);
    const frontFill = new DirectionalLight("#ffffff", 0.8);
    frontFill.position.set(2, 2, 3);
    shadow = contactShadow();
    shadow.position.y = floorY + 0.002;
    scene.add(rearKey, frontFill, shadow);
    // Kaldt kantlys gjør det lettere å se sømmene når man snur plagget.
    if (studio) {
      const rim = new DirectionalLight("#dbeaff", 1.65);
      rim.position.set(4, 2.6, -2);
      scene.add(rim);
    }
    performance.mark("techdown:environment");
    await nextTask();

    const camera = new PerspectiveCamera(view.fov, 1, 0.05, 30);
    const target = new Vector3(...view.target);
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    const bounds = new Box3();

    // Modellen står på scenens gulv, og skyggen følger omrisset sett ovenfra.
    async function parse(model: TechDownModel, bytes: ArrayBuffer) {
      const gltf = await loader.parseAsync(bytes, "");
      const object = gltf.scene;
      object.position.y = floorY - model.floor;
      object.updateMatrixWorld(true);
      bounds.setFromObject(object);
      object.userData.footprint = [
        (bounds.max.x - bounds.min.x) / 2 + 0.16,
        (bounds.max.z - bounds.min.z) / 2 + 0.16,
      ];
      models.set(model.url, object);
      await nextTask();
      signal?.throwIfAborted();
      await renderer.compileAsync(object, camera, scene);
    }

    let current: Object3D | undefined;
    let detail: TechDownDetail = TECHDOWN_DETAILS[0];
    let activeModel = options.model;

    let zoom: number = 1;
    let focus: { fromY: number; toY: number; fromZoom: number; start: number } | null = null;
    function frameDetail(next: TechDownDetail, amount: number, animate: boolean) {
      detail = next;
      // Hetten og midjen følger kroppen når føttene senkes til gulvet.
      const offset = floorY - activeModel.floor;
      const center = next === TECHDOWN_DETAILS[3]
        ? activeModel.hemY ?? next.y
        : next.y + (next === TECHDOWN_DETAILS[0] ? 0 : offset);
      zoom = MathUtils.clamp(amount, 1, 3.25);
      const toY = MathUtils.lerp(view.target[1], center, Math.min(1, (zoom - 1) * 2));
      if (studio && animate && !reducedMotion.matches) {
        focus = { fromY: target.y, toY, fromZoom: camera.zoom, start: performance.now() };
      } else {
        focus = null;
        target.y = toY;
        camera.zoom = zoom;
        camera.updateProjectionMatrix();
      }
      studio?.onZoom(zoom);
      invalidate();
    }
    function focusDetail(next: TechDownDetail) {
      frameDetail(next, next.zoom, true);
    }

    function show(model: TechDownModel) {
      const next = models.get(model.url);
      if (!next || next === current) return;
      if (current) scene.remove(current);
      scene.add(next);
      current = next;
      activeModel = model;
      frameDetail(detail, zoom, false);
      const [x, z] = next.userData.footprint as [number, number];
      shadow!.scale.set(x, z, 1);
      invalidate();
    }

    function prepare(model: TechDownModel) {
      if (pending.has(model.url)) return pending.get(model.url)!;
      if (models.has(model.url)) return Promise.resolve();
      const job = fetch(model.url, { signal })
          .then((response) => {
            if (!response.ok)
              throw new Error(
                `3D-modellen kunne ikke lastes (${response.status})`,
              );
            return response.arrayBuffer();
          })
          .then((bytes) => parse(model, bytes))
          .finally(() => pending.delete(model.url));
      pending.set(model.url, job);
      return job;
    }

    let azimuth: number = view.azimuth;
    function place() {
      const a = MathUtils.degToRad(azimuth);
      const e = MathUtils.degToRad(view.elevation);
      camera.position.set(
        target.x + view.distance * Math.cos(e) * Math.sin(a),
        target.y + view.distance * Math.sin(e),
        target.z + view.distance * Math.cos(e) * Math.cos(a),
      );
      camera.lookAt(target);
    }

    function resize() {
      const width = Math.max(1, canvas.clientWidth);
      const height = Math.max(1, canvas.clientHeight);
      renderer.setSize(width, height, false);
      if (studio) {
        // Innrammingen følger stillbildet. Tegn også bak knappene, så nærbilder fyller flaten.
        const frame = studio.frame;
        camera.setViewOffset(width, Math.max(1, frame.clientHeight), 0, -frame.offsetTop, width, height);
      } else {
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      }
    }

    let frame = 0;
    let velocity = 0;
    let rotation: { start: number; from: number } | null = null;
    function spin(enabled: boolean) {
      rotation = enabled ? { start: performance.now(), from: azimuth } : null;
      if (enabled) {
        turn = sway = null;
        velocity = 0;
        invalidate();
      }
      studio?.onSpin(enabled);
    }
    let turn: { from: number; to: number; start: number } | null = null;
    let sway: { from: number; start: number } | null = null;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function render() {
      place();
      renderer.render(scene, camera);
    }
    function tick(now: number) {
      frame = 0;
      if (focus) {
        const t = MathUtils.clamp((now - focus.start) / 440, 0, 1);
        const eased = t * t * (3 - 2 * t);
        target.y = MathUtils.lerp(focus.fromY, focus.toY, eased);
        camera.zoom = MathUtils.lerp(focus.fromZoom, zoom, eased);
        camera.updateProjectionMatrix();
        if (t === 1) focus = null;
      }
      if (rotation) {
        const t = MathUtils.clamp((now - rotation.start) / 9800, 0, 1);
        azimuth = rotation.from + 360 * t;
        if (t === 1) spin(false);
      } else if (sway) {
        const t = Math.min(1, (now - sway.start) / NUDGE_MS);
        azimuth = sway.from + NUDGE_DEGREES * Math.sin(Math.PI * 2 * t) * (1 - t);
        if (t === 1) {
          azimuth = sway.from;
          sway = null;
        }
      } else if (turn) {
        const t = Math.min(1, (now - turn.start) / TURN_MS);
        const eased = 1 - (1 - t) ** 3;
        azimuth = turn.from + (turn.to - turn.from) * eased;
        if (t === 1) turn = null;
      } else if (Math.abs(velocity) > 0.02) {
        azimuth += velocity;
        velocity *= 0.9;
      } else velocity = 0;
      render();
      if (!sway) onAzimuth?.(normalize(azimuth));
      if (rotation || focus || sway || turn || velocity) frame = requestAnimationFrame(tick);
    }
    function invalidate() {
      if (!frame) frame = requestAnimationFrame(tick);
    }
    // Avbryter en dreiing som går av seg selv; modellen blir stående der den er.
    function settle() {
      if (rotation) spin(false);
      sway = null;
      turn = null;
      velocity = 0;
    }

    resize();
    place();
    await parse(options.model, firstBytes);
    performance.mark("techdown:compiled");
    signal?.throwIfAborted();
    show(options.model);
    cancelAnimationFrame(frame);
    frame = 0;
    render();
    performance.mark("techdown:rendered");

    const observer = new ResizeObserver(() => {
      resize();
      invalidate();
    });
    observer.observe(canvas);
    if (studio) observer.observe(studio.frame);

    // Én finger dreier modellen vannrett. Vertikal rulling er forbeholdt siden utenfor fullskjerm.
    let dragging: { id: number; x: number; last: number; time: number } | null =
      null;
    let interacted = false;
    function down(event: PointerEvent) {
      if (event.button !== 0) return;
      if (dragging && event.pointerId !== dragging.id) {
        // En finger til betyr klyp-zoom: slipp dreiingen, så modellen ikke snur seg mens man zoomer.
        dragging = null;
        velocity = 0;
        return;
      }
      settle();
      dragging = {
        id: event.pointerId,
        x: event.clientX,
        last: event.clientX,
        time: event.timeStamp,
      };
      canvas.setPointerCapture(event.pointerId);
    }
    function move(event: PointerEvent) {
      if (!dragging || event.pointerId !== dragging.id) return;
      const dx = event.clientX - dragging.last;
      const dt = Math.max(1, event.timeStamp - dragging.time);
      azimuth -= dx * DRAG_DEGREES_PER_PIXEL;
      velocity = reducedMotion.matches
        ? 0
        : (-dx * DRAG_DEGREES_PER_PIXEL * 16) / dt;
      velocity = MathUtils.clamp(velocity, -5, 5);
      dragging.last = event.clientX;
      dragging.time = event.timeStamp;
      if (!interacted && Math.abs(event.clientX - dragging.x) > 6) {
        interacted = true;
        onInteract?.();
      }
      invalidate();
    }
    function up(event: PointerEvent) {
      if (!dragging || event.pointerId !== dragging.id) return;
      if (event.type === "pointercancel" || event.timeStamp - dragging.time > 75)
        velocity = 0;
      dragging = null;
      invalidate();
    }
    // Klyping justerer kameraet i den store visningen. Ellers zoomer nettleseren siden.
    let pinch: { distance: number; zoom: number } | null = null;
    function pinchDistance(event: TouchEvent) {
      const [a, b] = Array.from(event.touches);
      return Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY));
    }
    function touch(event: TouchEvent) {
      if (event.touches.length !== 2) {
        pinch = null;
        return;
      }
      if (event.cancelable) event.preventDefault();
      dragging = null;
      settle();
      const distance = pinchDistance(event);
      if (!pinch) pinch = { distance, zoom };
      else frameDetail(detail, pinch.zoom * distance / pinch.distance, false);
    }
    const touchEvents = ["touchstart", "touchmove", "touchend", "touchcancel"] as const;
    if (studio) for (const type of touchEvents)
      canvas.addEventListener(type, touch, { passive: false });

    function lost(event: Event) {
      event.preventDefault();
      onLost?.();
    }
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    canvas.addEventListener("webglcontextlost", lost);

    function setAzimuth(degrees: number) {
      settle();
      // Korteste vei rundt, så «Bakfra» etter «Forfra» dreier en halv runde og ikke halvannen.
      const delta = ((((degrees - azimuth) % 360) + 540) % 360) - 180;
      if (reducedMotion.matches) azimuth += delta;
      else
        turn = { from: azimuth, to: azimuth + delta, start: performance.now() };
      invalidate();
    }

    let disposed = false;
    return {
      get azimuth() {
        return normalize(azimuth);
      },
      focusDetail,
      spin,
      setZoom(amount: number) {
        frameDetail(detail, amount, true);
      },
      setAzimuth,
      rotateBy(degrees) {
        // Fra der en pågående dreiing skal ende, så to raske trykk gir to steg.
        setAzimuth((turn ? turn.to : azimuth) + degrees);
      },
      prepare,
      show,
      nudge() {
        if (reducedMotion.matches || dragging || turn || velocity) return;
        sway = { from: azimuth, start: performance.now() };
        invalidate();
      },
      dispose() {
        if (disposed) return;
        disposed = true;
        cancelAnimationFrame(frame);
        observer.disconnect();
        if (studio) for (const type of touchEvents) canvas.removeEventListener(type, touch);
        canvas.removeEventListener("pointerdown", down);
        canvas.removeEventListener("pointermove", move);
        canvas.removeEventListener("pointerup", up);
        canvas.removeEventListener("pointercancel", up);
        canvas.removeEventListener("webglcontextlost", lost);
        release();
      },
    };
  } catch (error) {
    release();
    throw error;
  }
}

function normalize(degrees: number) {
  return ((degrees % 360) + 360) % 360;
}
