import {
  Box3, BufferAttribute, Group, MathUtils, Mesh, Vector3,
  type Object3D, type OrthographicCamera, type Scene,
} from "three";
import { fullLength } from "./modes";
import { TECH_DOWN_SIZES } from "@/lib/products/techDownSizes";

// The R13 bake is Y-up in metres. Same grading anchors as the Blender
// fitting room (web/fittingroom/grade.mjs) and techdown-storrelser.json.
const collar = 1.745;
const wrist = 1.045;
const parkas = [103, 114, 116, 118];
const hood = [32, 35, 35, 35];
const hemWidth = [30.5, 30.5, 32, 35];

function grade(source: Object3D, index: number, mode: number) {
  const group = new Group();
  const base = TECH_DOWN_SIZES[0].measurements;
  const target = TECH_DOWN_SIZES[index].measurements;
  const chest = parseFloat(target.chest) / parseFloat(base.chest);
  const sleeve = parseFloat(target.armCenter) / parseFloat(base.armCenter);
  const crown = hood[index] / hood[0];
  const hem = hemWidth[index] / hemWidth[0];
  const back = parseFloat(target.length);
  const cuff = collar + (wrist - collar) * sleeve;
  // Full length and parka have measured back lengths. For folded forms
  // keep the same fold and grade the remaining fabric proportionally.
  const lower = mode === fullLength || mode === 1
    ? (cuff - collar + (mode === fullLength ? back : parkas[index]) / 100) /
      (wrist - collar + (mode === fullLength ? parseFloat(base.length) : parkas[0]) / 100)
    : back / parseFloat(base.length);
  const span = wrist - collar + (mode === 1 ? parkas[0] : parseFloat(base.length)) / 100;
  const point = new Vector3();
  source.updateMatrixWorld(true);
  source.traverse((mesh) => {
    if (!(mesh instanceof Mesh)) return;
    // Keep all original PBR maps, UVs and colours. Convert quantised positions
    // to metres before grading, without adjusting the shared source buffer.
    const geo = mesh.geometry.clone();
    const src = mesh.geometry.getAttribute("position");
    const positions = new BufferAttribute(new Float32Array(src.count * 3), 3);
    const normals = geo.getAttribute("normal");
    const rigid = /^Logo v2|^Zipper grips|^Neck zipper sliders/.test(mesh.material.name);
    const pivot = rigid ? new Box3().setFromObject(mesh).getCenter(new Vector3()) : null;
    const rise = (y: number) => y >= collar ? collar + (y - collar) * crown
      : y >= wrist ? collar + (y - collar) * sleeve : cuff + (y - wrist) * lower;
    for (let i = 0; i < src.count; i++) {
      point.fromBufferAttribute(src, i).applyMatrix4(mesh.matrixWorld);
      const { x, y, z } = point;
      if (pivot) {
        positions.setXYZ(i, x + pivot.x * (chest - 1), y + rise(pivot.y) - pivot.y, z + pivot.z * (chest - 1));
        continue;
      }
      const sx = MathUtils.lerp(chest, hem, MathUtils.clamp((wrist - y) / span, 0, 1));
      const sy = y >= collar ? crown : y >= wrist ? sleeve : lower;
      positions.setXYZ(i, x * sx, rise(y), z * sx);
      if (normals) {
        point.fromBufferAttribute(normals, i);
        point.set(point.x / sx, point.y / sy, point.z / sx).normalize();
        normals.setXYZ(i, point.x, point.y, point.z);
      }
    }
    geo.setAttribute("position", positions);
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    group.add(new Mesh(geo, mesh.material));
  });
  return group;
}

// One shared camera and one set of textures. Only keep the graded meshes
// for the current length, and only render during a gesture or transition.
export function createSizeCarousel(source: Object3D, mode: number, shadow: Mesh) {
  const root = new Group();
  const garments = [
    source.clone(),
    ...TECH_DOWN_SIZES.slice(1).map((_, index) => grade(source, index + 1, mode)),
  ];
  const actors = garments.map((garment) => {
    const bounds = new Box3().setFromObject(garment);
    const height = bounds.max.y - bounds.min.y;
    garment.position.y -= (bounds.min.y + bounds.max.y) / 2;
    const actor = new Group();
    const contact = shadow.clone();
    contact.visible = true;
    contact.scale.set(.85, .11, 1);
    contact.position.y = -height / 2;
    actor.add(garment, contact);
    root.add(actor);
    return { actor, contact, height };
  });
  return {
    position(scene: Scene, camera: OrthographicCamera, aspect: number, angle: number, focus: number) {
      const tallest = actors[actors.length - 1]?.height ?? actors[0].height;
      // Use a stable full-length reference height on portrait viewports so switching
      // to shorter modes (Parkas/Jakke) never zooms the garment or drops its hem onto
      // the orbit hint ring on shorter phone screens.
      const portrait = aspect < 1.35;
      const frameHeight = Math.max(tallest, 1.98) * (portrait ? 1.24 : 1.12);
      const h = Math.max(frameHeight, 1.32 / aspect);
      const w = h * aspect;
      const liftY = portrait ? h * 0.045 : 0;
      camera.top = h / 2;
      camera.bottom = -camera.top;
      camera.right = w / 2;
      camera.left = -camera.right;
      camera.position.set(0, .2, 5);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
      for (const [i, { actor, contact }] of actors.entries()) {
        const d = i - focus;
        const depth = Math.min(1, Math.abs(d));
        const scale = 1 - .32 * depth * depth;
        actor.scale.setScalar(scale);
        // Keep neighbours outside the resting portrait spotlight on mobile so only the active
        // garment stands in view; slide cleanly through on size switches.
        const pitch = portrait
          ? Math.max(w * .74, 1.18)
          : Math.max(w * .29, Math.min(w * .425, 1.16));
        const x = d * (pitch + Math.max(0, Math.abs(d) - 1) * w);
        actor.position.set(x, liftY, -depth * .72);
        actor.rotation.y = -angle - .46 * d;
        actor.visible = Math.abs(x) < w / 2 + .46;
        contact.quaternion.copy(actor.quaternion).invert().multiply(camera.quaternion);
      }
      scene.add(root);
      return root;
    },
    dispose() {
      for (const garment of garments.slice(1)) garment.traverse((mesh) => {
        if (mesh instanceof Mesh) mesh.geometry.dispose();
      });
    },
  };
}
