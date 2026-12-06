// 3D-visningen av TechDown™ for landingssider. Lastes bare med import() fra TechDownModelStage, så three.js
// og modellen aldri er med i sidens første last. Lyssettingen er den samme som i hele 3D-visningen
// (utekos-techdown/web/viewer.js): RoomEnvironment, to retningslys, ACES og eksponering 0,65.
import {
  ACESFilmicToneMapping,
  DirectionalLight,
  MathUtils,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  Vector3,
  WebGLRenderer,
  type Material,
  type Mesh,
  type Object3D,
  type Texture,
  type WebGLRenderTarget,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { TECHDOWN_MODEL } from "./techdown-model-config";

export type TechDownViewer = {
  readonly azimuth: number;
  setAzimuth(degrees: number): void;
  rotateBy(degrees: number): void;
  dispose(): void;
};

type Options = {
  signal?: AbortSignal;
  /** Kalles når brukeren eller en knapp har dreid modellen (grader, 0 = forfra). */
  onAzimuth?: (degrees: number) => void;
  /** Kalles hvis nettleseren mister WebGL-konteksten; stillbildet vises da igjen. */
  onLost?: () => void;
  /** Bare for å lage stillbildet. */
  preserveDrawingBuffer?: boolean;
};

const DRAG_DEGREES_PER_PIXEL = 0.45;
// Hvert tungt steg (WebGL-kontekst, miljølys, modell, skyggeleggere) får sin egen oppgave, så rulling og
// trykk mellom stegene ikke venter (målt med 4× CPU-struping: ellers opptil 0,6 s i én oppgave).
const nextTask = () => new Promise<void>((resolve) => setTimeout(resolve, 0));
const TURN_MS = 520;

export async function mountTechDownViewer(
  canvas: HTMLCanvasElement,
  options: Options = {},
): Promise<TechDownViewer> {
  const { signal, onAzimuth, onLost } = options;
  const { camera: view, exposure } = TECHDOWN_MODEL;
  const response = await fetch(TECHDOWN_MODEL.url, { signal });
  if (!response.ok)
    throw new Error(`3D-modellen kunne ikke lastes (${response.status})`);
  const bytes = await response.arrayBuffer();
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
  let model: Object3D | undefined;
  // Frigjør GPU-ressursene også når oppstarten avbrytes (brukeren ruller bort) eller feiler.
  function release() {
    const textures = new Set<Texture>();
    model?.traverse((object) => {
      const mesh = object as Mesh;
      if (!mesh.isMesh) return;
      mesh.geometry.dispose();
      for (const material of ([] as Material[]).concat(mesh.material)) {
        for (const value of Object.values(material))
          if ((value as Texture | null)?.isTexture)
            textures.add(value as Texture);
        material.dispose();
      }
    });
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
    scene.add(rearKey, frontFill);
    performance.mark("techdown:environment");
    await nextTask();

    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    const gltf = await loader.parseAsync(bytes, "");
    model = gltf.scene;
    performance.mark("techdown:parsed");
    await nextTask();
    signal?.throwIfAborted();
    scene.add(model);

    const camera = new PerspectiveCamera(view.fov, 1, 0.05, 30);
    const target = new Vector3(...view.target);
    let azimuth = view.azimuth;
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
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }

    let frame = 0;
    let velocity = 0;
    let turn: { from: number; to: number; start: number } | null = null;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function render() {
      place();
      renderer.render(scene, camera);
    }
    function tick(now: number) {
      frame = 0;
      if (turn) {
        const t = Math.min(1, (now - turn.start) / TURN_MS);
        const eased = 1 - (1 - t) ** 3;
        azimuth = turn.from + (turn.to - turn.from) * eased;
        if (t === 1) turn = null;
      } else if (Math.abs(velocity) > 0.02) {
        azimuth += velocity;
        velocity *= 0.9;
      } else velocity = 0;
      render();
      onAzimuth?.(normalize(azimuth));
      if (turn || velocity) frame = requestAnimationFrame(tick);
    }
    function invalidate() {
      if (!frame) frame = requestAnimationFrame(tick);
    }

    resize();
    place();
    // Kompiler skyggeleggerne før første bilde, så overgangen fra stillbildet ikke hakker.
    await renderer.compileAsync(scene, camera);
    performance.mark("techdown:compiled");
    signal?.throwIfAborted();
    render();
    performance.mark("techdown:rendered");

    const observer = new ResizeObserver(() => {
      resize();
      invalidate();
    });
    observer.observe(canvas);

    // Vannrett dra dreier modellen; loddrett dra ruller siden (touch-action: pan-y i CSS).
    let dragging: { id: number; x: number; last: number; time: number } | null =
      null;
    function down(event: PointerEvent) {
      if (event.button !== 0) return;
      turn = null;
      velocity = 0;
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
      dragging.last = event.clientX;
      dragging.time = event.timeStamp;
      invalidate();
    }
    function up(event: PointerEvent) {
      if (!dragging || event.pointerId !== dragging.id) return;
      dragging = null;
      invalidate();
    }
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
      velocity = 0;
      // Korteste vei rundt, så «Bakfra» etter «Forfra» dreier en halv runde og ikke halvannen.
      const delta = ((((degrees - azimuth) % 360) + 540) % 360) - 180;
      if (reducedMotion.matches) {
        azimuth += delta;
        turn = null;
      } else
        turn = { from: azimuth, to: azimuth + delta, start: performance.now() };
      invalidate();
    }

    let disposed = false;
    return {
      get azimuth() {
        return normalize(azimuth);
      },
      setAzimuth,
      rotateBy(degrees) {
        setAzimuth(azimuth + degrees);
      },
      dispose() {
        if (disposed) return;
        disposed = true;
        cancelAnimationFrame(frame);
        observer.disconnect();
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
