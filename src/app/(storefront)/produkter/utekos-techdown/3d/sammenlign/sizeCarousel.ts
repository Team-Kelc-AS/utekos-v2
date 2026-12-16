import {
  Box3, BufferAttribute, Group, MathUtils, Mesh, Vector3,
  type Object3D, type OrthographicCamera, type Scene,
} from "three";
import { TECH_DOWN_SIZES } from "@/lib/products/techDownSizes";

// The R13 bake is Y-up in metres. Same grading anchors as the Blender
// fitting room (web/fittingroom/grade.mjs), A6, B5 and B9 from the Dec 2 sheet.
const collar = 1.745;
const wrist = 1.045;
const parkas = [103, 114, 116];
const hood = [32, 35, 35];
const hemWidth = [30.5, 30.5, 32];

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
  const lower = mode === 3 || mode === 1
    ? (cuff - collar + (mode === 3 ? back : parkas[index]) / 100) /
      (wrist - collar + (mode === 3 ? parseFloat(base.length) : parkas[0]) / 100)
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
    const pivot = rigid ? new Box3().setFromObject(mesh, true).getCenter(new Vector3()) : null;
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
  const garments = [source.clone(), grade(source, 1, mode), grade(source, 2, mode)];
  const actors = garments.map((garment) => {
    const bounds = new Box3().setFromObject(garment, true);
    const height = bounds.max.y - bounds.min.y;
    garment.position.y -= bounds.min.y;
    const actor = new Group();
    const contact = shadow.clone();
    contact.visible = true;
    contact.scale.set(.85, .11, 1);
    actor.add(garment, contact);
    root.add(actor);
    return { actor, contact, height };
  });
  return {
    position(scene: Scene, camera: OrthographicCamera, aspect: number, angle: number, focus: number) {
      const h = Math.max(actors[2].height * 1.09, 1.32 / aspect);
      const w = h * aspect;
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
        // Keep neighbours just inside the edges. On wide screens, move
        // the departing model off the stage before culling it.
        const pitch = Math.max(w * .29, Math.min(w * .425, 1.16));
        const x = d * (pitch + Math.max(0, Math.abs(d) - 1) * w);
        actor.position.set(x, h * (-.45 + .135 * depth), -depth * .72);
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
