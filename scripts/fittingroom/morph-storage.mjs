// Morph targets as half floats where the browser has Float16Array. It halves
// the largest single use of memory in the motion, on the GPU and in the page.
// The offsets are at most 1.5 m, so the error stays below half a millimetre
// for the longest moves and far below that for the rest.
// The CPU side (bounds, zipper, back length) reads the same buffer.
import { DataArrayTexture, FloatType, HalfFloatType, InterleavedBuffer, InterleavedBufferAttribute } from "three";

const Storage = globalThis.Float16Array ?? Float32Array;
const half = Storage !== Float32Array;

export function createMorphBuffer(geometry, length) {
  // After a lost context the attributes already are views of the old buffer.
  const first = Object.values(geometry.morphAttributes).flat()[0];
  const kept = geometry.userData.morphStorage && first?.isInterleavedBufferAttribute && first.data.array.buffer;
  if (kept?.byteLength === length * Storage.BYTES_PER_ELEMENT) return new Storage(kept);
  return new Storage(length);
}

export function morphTexture(buffer, width, height, layers) {
  // WebGL takes the raw 16-bit words in every browser.
  const data = half ? new Uint16Array(buffer.buffer) : buffer;
  const texture = new DataArrayTexture(data, width, height, layers);
  texture.type = half ? HalfFloatType : FloatType;
  return texture;
}

export function shareMorphStorage(geometry, packed, width, height, count, channels) {
  const vertices = geometry.attributes.position.count,
    stride = channels * 4;
  const offsets = { position: 0, normal: 4, color: 8 };
  for (const [name, attributes] of Object.entries(geometry.morphAttributes)) {
    if (!(name in offsets) || attributes.length !== count) throw Error("Unsupported morph storage layout");
    for (const attribute of attributes)
      if (attribute.count !== vertices || attribute.normalized || attribute.itemSize > 4)
        throw Error("Unsupported morph attribute");
  }
  for (let layer = 0; layer < count; layer++) {
    const start = packed.byteOffset + layer * width * height * 4 * Storage.BYTES_PER_ELEMENT;
    const interleaved = new InterleavedBuffer(new Storage(packed.buffer, start, vertices * stride), stride);
    for (const [name, attributes] of Object.entries(geometry.morphAttributes)) {
      const original = attributes[layer];
      attributes[layer] = new InterleavedBufferAttribute(interleaved, original.itemSize, offsets[name]);
      attributes[layer].name = original.name;
    }
  }
  geometry.userData.morphStorage = { shared: true, textureBytes: packed.byteLength };
}
