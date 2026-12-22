import {
  ACESFilmicToneMapping, Box3, CanvasTexture, DirectionalLight, MathUtils, Mesh, MeshBasicMaterial, OrthographicCamera, PlaneGeometry, type Material,
  PMREMGenerator, Scene, Texture, WebGLRenderer, type Object3D,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { createSizeCarousel } from "./sizeCarousel";
import { modes } from "./modes";
import { TECHDOWN_MODEL } from "@/components/frontpage/techdown-model-config";

function release(model: Object3D) {
  const maps = new Set<Texture>();
  model.traverse((mesh) => {
    if (!(mesh instanceof Mesh)) return;
    mesh.geometry.dispose();
    for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      for (const map of Object.values(material)) if (map instanceof Texture) maps.add(map);
      material.dispose();
    }
  });
  for (const map of maps) {
    map.dispose();
    if (typeof ImageBitmap !== "undefined" && map.source.data instanceof ImageBitmap) {
      map.source.data.close();
    }
  }
}

function contactShadow() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const context = canvas.getContext("2d")!;
  const shade = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  shade.addColorStop(0, "#031c22a6");
  shade.addColorStop(0.44, "#031c2245");
  shade.addColorStop(1, "#031c2200");
  context.fillStyle = shade;
  context.fillRect(0, 0, 128, 128);
  const shadow = new Mesh(new PlaneGeometry(), new MeshBasicMaterial({
    map: new CanvasTexture(canvas), transparent: true, depthWrite: false, toneMapped: false,
  }));
  shadow.renderOrder = -1;
  return shadow;
}

const AURORA = {
  exposure: 0.92,
  room: 0.42,
  // Key, fill and rim, in that order.
  lights: [
    { color: 0xc4e4f6, intensity: 6.5, from: [-3.8, 2.2, -2] },
    { color: 0xd2e0ff, intensity: 2.1, from: [-1.8, 2.6, 2.8] },
    { color: 0xffbe90, intensity: 3, from: [3.2, 1.4, -2.3] },
  ],
};

// One WebGL context for all lengths. The poster and the live view use the same
// two-metre orthographic frame, so folding the garment never changes its scale.
export function createScene(canvas: HTMLCanvasElement, signal: AbortSignal, { podium = false, julestue = false } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.autoClear = false;
  renderer.toneMapping = ACESFilmicToneMapping;
  let exposure = julestue ? 0.63 : 0.58;
  const scene = new Scene();
  const camera = new OrthographicCamera(-0.5, 0.5, 1, -1, 0.1, 12);
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  // The R13 files have identical material tables and texture bytes (checked by test).
  // Share the ten decoded textures instead of uploading four sets to the GPU.
  const library = new Map<number, Promise<Material>>();
  loader.register((parser) => ({
    name: "TechDownMaterials",
    loadMaterial(index) {
      const material = library.get(index) ?? parser.loadMaterial(index);
      library.set(index, material);
      return material;
    },
  }));
  const shadow = contactShadow();
  scene.add(shadow);
  const models = new Map<number, { object: Object3D; box: Box3 }>();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  // The small carousel shows rough fabric. A 64px cube face retains the
  // diffuse room light at a fraction of the start-up cost of the desktop map.
  const environment = pmrem.fromScene(room, 0.04, 0.1, 100, {
    size: canvas.hasAttribute("data-carousel") ? 64 : 256,
  });
  room.dispose();
  pmrem.dispose();
  scene.environment = environment.texture;
  const key = new DirectionalLight(julestue ? 0xfff3e2 : 0xffffff, julestue ? 2.65 : 2.7);
  key.position.set(-2, 3, -4);
  const fill = new DirectionalLight(julestue ? 0xffd8ad : 0xfff6eb, julestue ? 1.55 : 1.35);
  fill.position.set(2, 2, 3);
  const rim = new DirectionalLight(julestue ? 0xcfe4ff : 0xdbeaff, julestue ? 2.35 : 2.25);
  rim.position.set(4, 2.6, -2);
  scene.add(key, fill, rim);
  // Home desktop: aurora from the left and low sun from the right. The front stays
  // neutral, because the cool default pulls the Havdyp fabric (#27293d) towards cyan.
  const lights = [key, fill, rim];
  const studio = {
    exposure,
    room: 1,
    lights: lights.map(({ color, intensity, position }) => ({
      color: color.getHex(), intensity, from: position.toArray(),
    })),
  };
  function relight(aurora: boolean) {
    const mood = aurora ? AURORA : studio;
    exposure = mood.exposure;
    scene.environmentIntensity = mood.room;
    mood.lights.forEach(({ color, intensity, from: [x, y, z] }, i) => {
      lights[i].color.set(color);
      lights[i].intensity = intensity;
      lights[i].position.set(x, y, z);
    });
  }
  const glow = modes.map(() => 0);
  let lit = -1;
  let lastGlow = 0;
  let angle: number = TECHDOWN_MODEL.camera.azimuth;
  let paint = 0;
  let compact = false;
  let carousel: ReturnType<typeof createSizeCarousel> | undefined;
  let activeMode = -1;
  let focus = 1;
  let from = 1;
  let destination = 1;
  let began = 0;
  let slots: { index: number; left: number; bottom: number; width: number; height: number }[] = [];

  // Coalesce pointer, resize and loading updates before submitting the next frame.
  function redraw() {
    if (!paint) paint = requestAnimationFrame(draw);
  }

  function draw() {
    paint = 0;
    const rad = MathUtils.degToRad(angle);
    renderer.toneMappingExposure = exposure;
    renderer.setScissorTest(false);
    renderer.clear();
    if (activeMode >= 0) {
      const model = models.get(activeMode);
      if (!model || !slots[0]) return;
      carousel ??= createSizeCarousel(model.object, activeMode, shadow);
      const { width, height } = slots[0];
      const t = MathUtils.clamp((performance.now() - began) / 260, 0, 1);
      // Ease onto a shallow arc. A new tap departs from the rendered position.
      const smooth = 1 - (1 - t) ** 3;
      focus = MathUtils.lerp(from, destination, smooth);
      if (t < 1 && from !== destination) redraw();
      shadow.visible = false;
      renderer.setViewport(0, 0, width, height);
      const root = carousel.position(scene, camera, width / height, rad, focus);
      renderer.render(scene, camera);
      scene.remove(root);
      return;
    }
    renderer.setScissorTest(true);
    // The garment above the lit mode rises and brightens. Settles in about 300 ms.
    const now = performance.now();
    const pull = 1 - Math.exp(-Math.min(48, now - lastGlow) / 70);
    lastGlow = now;
    glow.forEach((value, index) => {
      const target = index === lit ? 1 : 0;
      glow[index] = Math.abs(target - value) < 0.004 ? target : MathUtils.lerp(value, target, pull);
      if (glow[index] !== target) redraw();
    });
    for (const { index, left, bottom, width, height } of slots) {
      const model = models.get(index);
      if (!model) continue;
      const { object, box } = model;
      const single = slots.length === 1;
      const raised = single ? 0 : glow[index];
      renderer.toneMappingExposure = exposure * (1 + 0.2 * raised);
      const y = single ? (box.max.y + box.min.y) / 2 : 1.12 - 0.022 * raised;
      const h = single ? Math.max(1.18, box.max.y - box.min.y + 0.085) : 2;
      // The widest R13 sleeve sweeps a radius of 0.369 m. The narrower
      // portrait crop can omit empty space, with clearance at every angle.
      const minWidth = single ? 0.88 : podium ? 0.78 : 1;
      const viewHeight = Math.max(h, minWidth * height / width);
      const viewWidth = viewHeight * width / height;
      camera.top = viewHeight / 2;
      camera.bottom = -camera.top;
      camera.right = viewWidth / 2;
      camera.left = -camera.right;
      camera.updateProjectionMatrix();
      camera.position.set(4 * Math.sin(rad), y + 0.21, 4 * Math.cos(rad));
      camera.lookAt(0, y, 0);
      const floor = y - viewHeight * 0.468;
      shadow.quaternion.copy(camera.quaternion);
      shadow.position.set(0, floor, 0);
      shadow.scale.set(0.77 + 0.09 * Math.cos(rad * 2), 0.07 * viewHeight, 1);
      shadow.visible = single || (!podium && (index >= 2 || !compact));
      renderer.setScissor(left, bottom, width, height);
      renderer.setViewport(left, bottom, width, height);
      scene.add(object);
      renderer.render(scene, camera);
      scene.remove(object);
    }
  }

  function layout(frames: HTMLElement[]) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const ratio = Math.min(2, window.devicePixelRatio, Math.sqrt(3600000 / (rect.width * rect.height)));
    const width = Math.round(rect.width * ratio);
    const height = Math.round(rect.height * ratio);
    if (canvas.width !== width || canvas.height !== height) renderer.setSize(width, height, false);
    slots = frames.flatMap((frame, index) => {
      const slot = frame.getBoundingClientRect();
      if (!slot.width || !slot.height) return [];
      return [{
        index, left: Math.round((slot.left - rect.left) * ratio),
        bottom: Math.round((rect.bottom - slot.bottom) * ratio),
        width: Math.round(slot.width * ratio), height: Math.round(slot.height * ratio),
      }];
    });
    const nextMode = canvas.hasAttribute("data-carousel") && slots.length === 1 ? slots[0].index : -1;
    if (activeMode !== nextMode) {
      carousel?.dispose();
      carousel = undefined;
      activeMode = nextMode;
    }
    compact = slots.length === 4 && slots[0].bottom !== slots[2].bottom;
    redraw();
  }

  return {
    layout,
    selectSize(index: number, immediate = false) {
      from = immediate || !carousel ? index : focus;
      destination = index;
      began = performance.now();
      redraw();
    },
    async load(index: number, bytes: ArrayBuffer) {
      const { scene: object } = await loader.parseAsync(bytes, "");
      if (signal.aborted) {
        release(object);
        return;
      }
      const box = new Box3().setFromObject(object);
      models.set(index, { object, box });
      // Keep the poster until the selected garment has been drawn.
      if (index === activeMode) {
        cancelAnimationFrame(paint);
        draw();
      } else {
        redraw();
      }
    },
    relight(aurora: boolean) {
      relight(aurora);
      redraw();
    },
    highlight(index: number, immediate = false) {
      lit = index;
      lastGlow = performance.now();
      if (immediate) glow.forEach((_, i) => { glow[i] = i === index ? 1 : 0; });
      redraw();
    },
    rotate(degrees: number) {
      angle = degrees;
      redraw();
    },
    dispose() {
      cancelAnimationFrame(paint);
      carousel?.dispose();
      for (const { object } of models.values()) release(object);
      models.clear();
      library.clear();
      release(shadow);
      environment.dispose();
      renderer.dispose();
    },
  };
}
