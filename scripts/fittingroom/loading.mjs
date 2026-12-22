// Loading that survives a poor connection and keeps one copy of each texture.
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

export const pause = (ms = 0) => new Promise((done) => setTimeout(done, ms));

export async function retry(task, waits = [500, 2000]) {
  for (const wait of waits) {
    try {
      return await task();
    } catch (error) {
      console.warn("Prøver nedlastingen på nytt", error);
      await pause(wait);
    }
  }
  return task();
}

// Remember finished downloads only. A failed one can be asked for again.
export function remember(load) {
  const cache = new Map();
  return (key) => {
    if (!cache.has(key)) {
      const result = retry(() => load(key));
      cache.set(key, result);
      result.catch(() => cache.delete(key));
    }
    return cache.get(key);
  };
}

// Every mode and the motion file embed the same fabric images. build.mjs
// verifies that images with the same name and size are identical, so the
// GPU needs only one copy of each.
export function createLoader() {
  const textures = new Map();
  return new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).register((parser) => ({
    name: "EXT_texture_webp",
    loadTexture(index) {
      const { json } = parser,
        definition = json.textures[index];
      const image = definition.extensions?.EXT_texture_webp?.source ?? definition.source;
      const { name, bufferView } = json.images[image];
      const load = () => parser.loadTextureImage(index, image, parser.textureLoader);
      if (!name || bufferView === undefined) return load();
      const { byteLength } = json.bufferViews[bufferView];
      const key = [name, byteLength, JSON.stringify(json.samplers?.[definition.sampler])].join();
      if (!textures.has(key)) {
        const result = load();
        textures.set(key, result);
        // GLTFLoader answers null when an image fails.
        result.then((texture) => texture || textures.delete(key));
      }
      return textures.get(key);
    },
  }));
}
