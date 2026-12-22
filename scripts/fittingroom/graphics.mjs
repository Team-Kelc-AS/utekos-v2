// Compile shaders and upload images before the first frame that needs them.
// The browser compiles in parallel, so the page keeps responding meanwhile.
import { pause } from "./loading.mjs";

export function prepareGraphics(renderer, scene, camera) {
  const gl = renderer.getContext();
  const parallel = !!gl.getExtension("KHR_parallel_shader_compile");
  const materialsOf = (object) => {
    const found = new Set();
    object.traverse(({ material }) => {
      for (const m of [material ?? []].flat()) found.add(m);
    });
    return found;
  };
  const texturesOf = (materials) => {
    const found = new Set();
    for (const material of materials)
      for (const value of Object.values(material)) if (value?.isTexture) found.add(value);
    return found;
  };
  // A material can have one program per kind of mesh it is used on.
  const programsOf = (material) => [
    ...(renderer.properties.get(material).programs?.values() ?? []),
  ];
  // Without that extension the browser stops the page while it compiles.
  // Do one shader at a time, so a long freeze becomes many short steps.
  async function oneByOne(object) {
    const meshes = [],
      done = new Set();
    object.traverse((mesh) => mesh.material && meshes.push(mesh));
    for (const mesh of meshes) {
      if (gl.isContextLost()) return;
      const materials = renderer.compile(mesh, camera, scene);
      for (const program of [...materials].flatMap(programsOf)) {
        if (done.has(program)) continue;
        done.add(program);
        program.getUniforms();
        await pause();
        if (gl.isContextLost()) return;
      }
    }
  }
  return {
    async ready(object) {
      if (gl.isContextLost()) return;
      for (const texture of texturesOf(materialsOf(object))) {
        await pause();
        if (gl.isContextLost()) return;
        renderer.initTexture(texture);
      }
      if (!parallel) return oneByOne(object);
      const materials = renderer.compile(object, camera, scene);
      const limit = performance.now() + 20000;
      for (const program of new Set([...materials].flatMap(programsOf))) {
        while (!program.isReady() && performance.now() < limit) {
          if (gl.isContextLost()) return;
          await pause(16);
        }
        program.getUniforms();
      }
    },
    // Free the geometry and materials of something that is no longer shown.
    // Images are shared with the rest of the garment and stay.
    release(object) {
      object.traverse(({ geometry }) => geometry?.dispose());
      for (const material of materialsOf(object)) material.dispose();
    },
  };
}
