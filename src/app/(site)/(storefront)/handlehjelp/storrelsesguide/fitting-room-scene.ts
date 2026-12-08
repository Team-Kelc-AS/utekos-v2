// 3D-scenen i prøverommet. Lastes bare med import() når besøkende åpner prøverommet, så three.js og
// modellene aldri er med i sidens første last. Lyssettingen følger førstevisningen på forsiden
// (src/assets/components/frontpage/techdown-model.ts): RoomEnvironment, to retningslys, ACES, eksponering 0,65.
import {
  ACESFilmicToneMapping,
  BoxGeometry,
  DirectionalLight,
  Group,
  MathUtils,
  Matrix4,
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
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import {
  FIGURE,
  FITTING_MODELS,
  FITTING_SIZES,
  hemCm,
  type FittingModeId,
  type FittingSizeId,
} from "./fitting-room-config";

export type FittingState = {
  height: number;
  size: FittingSizeId;
  mode: FittingModeId;
  compare: boolean;
};

export type FittingLabel = { id: FittingSizeId; x: number; y: number };

export type FittingScene = {
  update(state: FittingState): Promise<void>;
  setAzimuth(degrees: number): void;
  dispose(): void;
};

type Options = {
  signal: AbortSignal;
  onLabels?: (labels: FittingLabel[]) => void;
  onInteract?: () => void;
  onLost?: () => void;
};

type Parts = { figure: Mesh[]; garment: Mesh[] };

const FIGURE_MATERIAL = /^Mannekeng\b/;
const COMPARE_SPACING = 0.8;
const DRAG_DEGREES_PER_PIXEL = 0.45;
const HEM_COLOUR = 0xe35205;

export async function mountFittingRoom(
  canvas: HTMLCanvasElement,
  options: Options,
): Promise<FittingScene> {
  const { signal, onLabels, onInteract, onLost } = options;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.65;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  room.dispose();
  pmrem.dispose();
  scene.environment = environment.texture;
  const rearKey = new DirectionalLight("#ffffff", 2.2);
  rearKey.position.set(-2, 3, -4);
  const frontFill = new DirectionalLight("#ffffff", 0.8);
  frontFill.position.set(2, 2, 3);
  scene.add(rearKey, frontFill);

  const camera = new PerspectiveCamera(30, 1, 0.05, 40);
  const target = new Vector3();
  let distance = 4;
  let azimuth = 0;
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const hemGeometry = new BoxGeometry(0.62, 0.004, 0.004);
  const hemMaterial = new MeshBasicMaterial({ color: HEM_COLOUR, toneMapped: false });

  // Hver fil hentes én gang. Figuren hentes fra Liten-filen for samme modus.
  const files = new Map<string, Promise<Parts>>();
  const lowerToSoles = new Matrix4().makeTranslation(0, -FIGURE.floor, 0);
  const floorShift = new Matrix4();
  function load(url: string) {
    let job = files.get(url);
    if (!job) {
      job = fetch(url, { signal })
        .then((response) => {
          if (!response.ok) throw new Error(`3D-modellen kunne ikke lastes (${response.status})`);
          return response.arrayBuffer();
        })
        .then((bytes) => loader.parseAsync(bytes, ""))
        .then((gltf) => {
          gltf.scene.updateMatrixWorld(true);
          const parts: Parts = { figure: [], garment: [] };
          const meshes: Mesh[] = [];
          gltf.scene.traverse((object) => {
            if ((object as Mesh).isMesh) meshes.push(object as Mesh);
          });
          for (const mesh of meshes) {
            // Alt legges i samme rom med fotsålene på y = 0, så figuren kan skaleres rundt gulvet. Posisjonene
            // er kvantisert (KHR_mesh_quantization, 16-bit normalisert), så transformen beholdes på noden;
            // bakt inn i geometrien ville verdiene utenfor [-1, 1] blitt klippet.
            mesh.removeFromParent();
            floorShift.multiplyMatrices(lowerToSoles, mesh.matrixWorld);
            floorShift.decompose(mesh.position, mesh.quaternion, mesh.scale);
            const name = ([] as Material[]).concat(mesh.material)[0]?.name ?? "";
            (FIGURE_MATERIAL.test(name) ? parts.figure : parts.garment).push(mesh);
          }
          return parts;
        });
      files.set(url, job);
      job.catch(() => files.delete(url));
    }
    return job;
  }

  const seam = FIGURE.hoodSeam - FIGURE.floor;
  const figureHeight = FIGURE.top - FIGURE.floor;
  async function rig(sizeId: FittingSizeId, state: FittingState) {
    const size = FITTING_SIZES.find((item) => item.id === sizeId)!;
    const [base, garment] = await Promise.all([
      load(FITTING_MODELS.liten[state.mode]),
      load(FITTING_MODELS[sizeId][state.mode]),
    ]);
    const scale = state.height / 100 / figureHeight;
    const group = new Group();
    const figure = new Group();
    for (const mesh of base.figure) figure.add(mesh.clone());
    figure.scale.set(1, scale, 1);
    const clothing = new Group();
    for (const mesh of garment.garment) clothing.add(mesh.clone());
    // Plagget henger fra hettesømmen, som følger figurens høyde.
    clothing.position.y = seam * scale - seam;
    const hem = new Mesh(hemGeometry, hemMaterial);
    hem.position.set(0, hemCm(state.height, size, state.mode) / 100, 0.14);
    group.add(figure, clothing, hem);
    group.userData = { id: sizeId, hem: hem.position.y };
    return group;
  }

  let rigs: Group[] = [];
  let sequence = 0;
  let compare = false;
  let height = 1.75;

  function frame() {
    const top = height * 1.08;
    const bottom = Math.min(0, ...rigs.map((item) => item.userData.hem as number)) - 0.06;
    const span = top - bottom;
    const width = compare ? COMPARE_SPACING * 3 + 0.8 : 0.9;
    const half = Math.tan(MathUtils.degToRad(camera.fov / 2));
    distance = Math.max(span / (2 * half), width / (2 * half * camera.aspect)) * 1.08;
    target.set(0, bottom + span / 2, 0);
  }

  function place() {
    const angle = MathUtils.degToRad(azimuth);
    camera.position.set(
      target.x + distance * Math.sin(angle),
      target.y + distance * 0.04,
      target.z + distance * Math.cos(angle),
    );
    camera.lookAt(target);
  }

  const projected = new Vector3();
  function labels() {
    if (!onLabels) return;
    if (!compare) return onLabels([]);
    const width = canvas.clientWidth;
    const heightPx = canvas.clientHeight;
    onLabels(
      rigs.map((item) => {
        projected.set(item.position.x, height * 1.03, 0).project(camera);
        return {
          id: item.userData.id as FittingSizeId,
          x: ((projected.x + 1) / 2) * width,
          y: ((1 - projected.y) / 2) * heightPx,
        };
      }),
    );
  }

  let pending = 0;
  function render() {
    pending = 0;
    place();
    renderer.render(scene, camera);
    labels();
  }
  function invalidate() {
    if (!pending) pending = requestAnimationFrame(render);
  }

  function resize() {
    const width = Math.max(1, canvas.clientWidth);
    const heightPx = Math.max(1, canvas.clientHeight);
    renderer.setSize(width, heightPx, false);
    camera.aspect = width / heightPx;
    camera.updateProjectionMatrix();
    frame();
    invalidate();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  // Dra sideveis for å snu figuren; loddrett dra ruller siden som vanlig (touch-action: pan-y i CSS).
  let drag: { x: number; id: number } | null = null;
  const down = (event: PointerEvent) => {
    drag = { x: event.clientX, id: event.pointerId };
    canvas.setPointerCapture(event.pointerId);
  };
  const move = (event: PointerEvent) => {
    if (!drag || drag.id !== event.pointerId) return;
    const delta = event.clientX - drag.x;
    if (delta === 0) return;
    drag.x = event.clientX;
    azimuth -= delta * DRAG_DEGREES_PER_PIXEL;
    onInteract?.();
    invalidate();
  };
  const up = (event: PointerEvent) => {
    if (drag?.id === event.pointerId) drag = null;
  };
  const lost = (event: Event) => {
    event.preventDefault();
    onLost?.();
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("webglcontextlost", lost);

  function release(object: Object3D, textures: Set<Texture>) {
    const mesh = object as Mesh;
    if (!mesh.isMesh) return;
    mesh.geometry.dispose();
    for (const material of ([] as Material[]).concat(mesh.material)) {
      for (const value of Object.values(material))
        if ((value as Texture | null)?.isTexture) textures.add(value as Texture);
      material.dispose();
    }
  }

  return {
    async update(state) {
      const current = ++sequence;
      const ids = state.compare ? FITTING_SIZES.map((size) => size.id) : [state.size];
      const next = await Promise.all(ids.map((id) => rig(id, state)));
      if (current !== sequence || signal.aborted) return;
      for (const item of rigs) scene.remove(item);
      next.forEach((item, index) => {
        item.position.x = state.compare ? (index - 1.5) * COMPARE_SPACING : 0;
        scene.add(item);
      });
      rigs = next;
      compare = state.compare;
      height = state.height / 100;
      frame();
      await renderer.compileAsync(scene, camera);
      if (current === sequence) invalidate();
    },
    setAzimuth(degrees) {
      azimuth = degrees;
      invalidate();
    },
    dispose() {
      cancelAnimationFrame(pending);
      observer.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("webglcontextlost", lost);
      const textures = new Set<Texture>();
      // Klonene deler geometri og materialer med originalene, så det holder å frigjøre filenes deler.
      for (const job of files.values())
        job
          .then((parts) => {
            for (const mesh of [...parts.figure, ...parts.garment]) release(mesh, textures);
            for (const texture of textures) texture.dispose();
          })
          .catch(() => {});
      hemGeometry.dispose();
      hemMaterial.dispose();
      environment.dispose();
      renderer.dispose();
    },
  };
}
