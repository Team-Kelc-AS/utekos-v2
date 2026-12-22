// Bake the default example only, never customer measurements. Reproduce the
// static R13 sleeve and chamber deformation since Quick Look cannot run GLSL.
import * as T from "three";
import { USDZExporter } from "three/addons/exporters/USDZExporter.js";
import { rigidGroup, collar } from "engine/grade.mjs";
import { deform } from "./deform.mjs";

const { smoothstep: s } = T.MathUtils;
export async function bake({ rig, avatar, state, fit }) {
  if (
    !state.example ||
    state.gender !== "woman" ||
    rig.size.code !== "middels" ||
    rig.mode !== "parka"
  )
    throw Error("Bruk Eira i Middels parkas.");
  const sample = new T.Scene();
  for (const group of [rig.group, avatar.group]) {
    group.rotation.y = 0;
    group.updateMatrixWorld(true);
    group.traverseVisible((mesh) => {
      if (!mesh.isMesh) return;
      const geometry = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
      const mat = mesh.material.clone(),
        pos = geometry.attributes.position;
      if (mesh.parent === rig.garment) {
        const rigid = rigidGroup(mesh.name);
        const sleeve =
          rigid === "badge" || /^(02 |03 |Sleeve stitch)/.test(mesh.name);
        if (rigid) {
          const origin = rig.anchors.get(rigid).clone();
          origin.y += fit.neck - collar;
          geometry.translate(
            ...deform(origin.clone(), sleeve, fit, rig.size)
              .sub(origin)
              .toArray(),
          );
        } else {
          const p = new T.Vector3();
          for (let i = 0; i < pos.count; i++) {
            deform(p.fromBufferAttribute(pos, i), sleeve, fit, rig.size);
            pos.setXYZ(i, p.x, p.y, p.z);
          }
        }
      }
      if (mesh.name === "Outfit") {
        const hem = fit.neck - rig.size.parka / 100,
          ids = [];
        for (let i = 0; i < pos.count; i++) {
          const y = pos.getY(i),
            tuck =
              1 -
              0.15 * s(y, hem - 0.32, hem) * (1 - s(y, hem + 0.1, hem + 0.19));
          pos.setXYZ(i, pos.getX(i) * tuck, y, pos.getZ(i) * tuck);
        }
        for (let i = 0; i < geometry.index.count; i += 3) {
          const tri = Array.from(geometry.index.array.slice(i, i + 3));
          if (tri.every((j) => pos.getY(j) < hem + 0.08)) ids.push(...tri);
        }
        geometry.setIndex(ids);
      }
      if (mat.vertexColors) {
        mat.color.set(state.tone);
        mat.vertexColors = false;
      }
      const part = new T.Mesh(geometry, mat);
      part.name = "Piece_" + sample.children.length;
      sample.add(part);
    });
  }
  sample.updateMatrixWorld(true);
  const data = await new USDZExporter().parseAsync(sample, {
    quickLookCompatible: true,
    maxTextureSize: 1024,
  });
  const a = document.createElement("a");
  a.download = "Eira.usdz";
  a.href = URL.createObjectURL(
    new Blob([data], { type: "model/vnd.usdz+zip" }),
  );
  a.click();
}
