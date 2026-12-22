// Which layer lies outermost on the dressed figure.
//
// The coat, the hands and the customer's own body are three separate models.
// Each follows the measurements by its own rules, so at some measurements a
// thigh, a shoulder or a fingertip ends up a few centimetres on the wrong side
// of the cloth. Real cloth would yield. Here the order is settled in depth
// only: clothes underneath stand further back than they are, and the lower
// sleeves with cuffs and hands stand slightly further forward. That moves
// nothing on screen and costs no extra geometry.
//
// Depth alone cannot help a leg that stands wider than the coat, since it then
// shows outside the outline. stance() measures that and place() draws both legs
// in by the same amount, fading out down to the feet.
//
// Only valid for the orthographic camera in viewer.mjs, where depth is linear.
import * as THREE from "three";
import { characters, torso } from "engine/body.mjs";
import { deform } from "./deform.mjs";

const { lerp, smoothstep } = THREE.MathUtils;
const step = 0.03;
// Widest point on either side, by height from the hem and up.
function outline(count, base, positions, move) {
  const widest = new Float32Array(count);
  const p = new THREE.Vector3();
  for (const [position, stride] of positions)
    for (let i = 0; i < position.count; i += stride) {
      p.fromBufferAttribute(position, i);
      move?.(p);
      const row = Math.floor((p.y - base) / step);
      if (row >= 0 && row < count) widest[row] = Math.max(widest[row], Math.abs(p.x));
    }
  return widest;
}
// How far each leg must move in to stay inside the coat, in metres.
export function stance(rig, avatar, fit, length, settings, base) {
  const hem = fit.neck - length / 100,
    from = Math.max(hem + 0.015, 0.2);
  // engine/avatar.mjs already draws nothing above this height and narrows the
  // thighs under a high hem. Repeat its rule so only what is left counts.
  const open = 1 - smoothstep(hem, fit.neck * 0.22, fit.neck * 0.34),
    reach = 0.1 + 0.18 * open;
  const { gender } = settings;
  const hips = (body) => torso(body)[2].radii[0];
  const growth =
    1 + (hips(settings) / hips({ ...characters[gender], gender }) - 1) * 0.43;
  const narrow = Math.min(1, (0.85 * rig.size.bottom) / base.bottom / Math.max(0.94, growth));
  const count = Math.ceil((hem + reach - from) / step);
  if (count < 1) return 0;
  const cloth = rig.garment.children.find((m) => m.name.startsWith("01 |")),
    lift = rig.garment.position.y;
  const coat = outline(count, from, [[cloth.geometry.attributes.position, 2]], (p) => {
    p.y += lift;
    deform(p, false, fit, rig.size);
  });
  const legs = outline(
    count,
    from,
    avatar.group.children
      .filter((m) => m.name === "Outfit")
      .map((m) => [m.geometry.attributes.position, 1]),
    (p) => {
      const tuck = smoothstep(p.y, hem - 0.32, hem) * (1 - open);
      p.x *= lerp(1, narrow, tuck);
    },
  );
  let excess = 0;
  for (let i = 0; i < count; i++)
    if (coat[i]) excess = Math.max(excess, legs[i] - coat[i] + 0.014);
  return Math.min(excess, 0.09);
}

export function layerOrder() {
  // x: height of the neck seam, y: 1 while the coat is worn.
  const worn = { value: new THREE.Vector2() };
  // Hem, start of the hips, and how far each leg moves in.
  const legs = { value: new THREE.Vector3() };
  const installed = new WeakSet();
  function shift(material, metres, height, tuck = "", cut = "") {
    if (installed.has(material)) return;
    installed.add(material);
    const compile = material.onBeforeCompile;
    const key = material.customProgramCacheKey();
    material.onBeforeCompile = function (shader, renderer) {
      compile.call(this, shader, renderer);
      shader.uniforms.layerWorn = worn;
      shader.uniforms.layerLegs = legs;
      shader.vertexShader =
        "uniform vec2 layerWorn;\nuniform vec3 layerLegs;\n" +
        shader.vertexShader.replace("#include <project_vertex>", tuck + "\n#include <project_vertex>").replace(
          "#include <clipping_planes_vertex>",
          `#include <clipping_planes_vertex>
       {
         float below = layerWorn.x - (${height});
         gl_Position.z -= projectionMatrix[2][2]*layerWorn.y*(${metres});
       }`,
        );
      if (cut)
        shader.fragmentShader =
          "uniform vec2 layerWorn;\n" +
          shader.fragmentShader.replace(
            "#include <clipping_planes_fragment>",
            cut + "\n#include <clipping_planes_fragment>",
          );
    };
    material.customProgramCacheKey = () => key + "-layer-" + metres + tuck.length;
    material.needsUpdate = true;
  }
  const world = "(modelMatrix*vec4(transformed,1.)).y";
  // The face and the hood keep their true depth. Shirt and neck skin move
  // together, so the neckline between them stays where it is.
  const under = "0.055*smoothstep(-0.02,0.05,below)";
  const draw = `transformed.x -= clamp(position.x*25.,-1.,1.)*layerLegs.z*layerWorn.y
    *smoothstep(layerLegs.x-.40,layerLegs.x-.02,position.y)
    *(1.-smoothstep(layerLegs.y-.10,layerLegs.y+.04,position.y));`;
  // With the zip open the shirt shows in the neckline. Its shoulders and the
  // back of its collar stay under the coat, which is narrower there.
  const neckline = `{
    float rise = smoothstep(-.17,-.05,wearer.y-layerWorn.x)*layerWorn.y;
    if (rise>0. && (abs(wearer.x)>mix(.155,.08,rise) || wearer.z<mix(-.06,.005,rise))) discard;
  }`;
  // Elbow and down. The shoulder is part of the coat and must not move.
  const arm = "-0.035*smoothstep(0.38,0.55,below)";
  return {
    body(group) {
      group.traverse((mesh) => {
        if (mesh.isMesh && ["Outfit", "Boots"].includes(mesh.name))
          shift(mesh.material, under, world, draw, neckline);
      });
    },
    // The portrait inside the hood gets its material when it is dressed. Long
    // hair runs down inside the collar and reaches the back of the coat.
    neck(cap) {
      for (const name of ["Skin", "Hair"]) {
        const mesh = cap.getObjectByName(name);
        if (mesh) shift(mesh.material, under, world);
      }
    },
    // The bound edge of the hood and the facing inside the neck are one mesh
    // each. Their front part rides down with the flap and hangs loose from it,
    // so drop that part.
    edge(mount) {
      mount.traverse((mesh) => {
        if (!mesh.isMesh || !/^(Hood opening \| bound|Neck inner facing)/.test(mesh.userData.name || "")) return;
        const { onBeforeCompile, customProgramCacheKey } = mesh.material;
        const material = (mesh.material = mesh.material.clone());
        const key = customProgramCacheKey();
        material.onBeforeCompile = function (shader, renderer) {
          onBeforeCompile.call(this, shader, renderer);
          shader.vertexShader =
            "varying float edgeDrop;\n" +
            shader.vertexShader.replace(
              "#include <clipping_planes_vertex>",
              "#include <clipping_planes_vertex>\nedgeDrop = roomNeck - dressed.y;",
            );
          shader.fragmentShader =
            "varying float edgeDrop;\n" +
            shader.fragmentShader.replace(
              "#include <clipping_planes_fragment>",
              "if (edgeDrop > .07) discard;\n#include <clipping_planes_fragment>",
            );
        };
        material.customProgramCacheKey = () => key + "-edge";
      });
    },
    // Still poses only. While the coat is being folded the hands do reach
    // inside it, and the motion file already places them.
    sleeves(garment) {
      for (const mesh of garment.children)
        if (/^(02 |03 |07 |Sleeve stitch|Badge)/.test(mesh.name))
          shift(mesh.material, arm, "dressed.y+roomOrigin.y");
    },
    hands(mesh) {
      shift(mesh.material, arm, world);
    },
    place(neck, dressed, hem = 0, hips = 0, inward = 0) {
      worn.value.set(neck, dressed ? 1 : 0);
      legs.value.set(hem, hips, inward);
    },
  };
}
