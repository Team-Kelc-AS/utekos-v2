// Replace the identical PNGs on R13 poses with the already published webp
// textures, keyed by name. Keep meshopt buffer offsets aligned to 4 bytes.
import assert from "node:assert/strict";
import fs from "node:fs";
const [input, output, source] = process.argv.slice(2);
function unpack(path) {
  const file = fs.readFileSync(path),
    end = 20 + file.readUInt32LE(12);
  const doc = JSON.parse(file.toString("utf8", 20, end));
  function slice(start = 0, len) {
    return file.subarray(end + 8 + start, end + 8 + start + len);
  }
  return { doc, slice };
}
const { doc, slice } = unpack(input);
const reference = unpack(source);
const MESHOPT = "EXT_meshopt_compression",
  EXT = "EXT_texture_webp";
const replaced = new Map();
for (const image of doc.images) {
  const match = reference.doc.images.find((i) => i.name === image.name);
  assert(match?.name && match.mimeType === "image/webp");
  const view = reference.doc.bufferViews[match.bufferView];
  replaced.set(
    image.bufferView,
    reference.slice(view.byteOffset, view.byteLength),
  );
  image.mimeType = match.mimeType;
}
for (const texture of doc.textures) {
  texture.extensions = {
    ...texture.extensions,
    [EXT]: { source: texture.source },
  };
  delete texture.source;
}
doc.extensionsUsed = [...new Set([...(doc.extensionsUsed ?? []), EXT])];
doc.extensionsRequired = [...new Set([...(doc.extensionsRequired ?? []), EXT])];

// Ny BIN-blokk: alt som ligger i buffer 0 kopieres i opprinnelig rekkefølge med 4-byte-justering.
const chunks = [];
let offset = 0;
function append(bytes) {
  const pad = (4 - (offset % 4)) % 4;
  if (pad) {
    chunks.push(Buffer.alloc(pad));
    offset += pad;
  }
  const start = offset;
  chunks.push(bytes);
  offset += bytes.length;
  return start;
}
for (const [index, view] of doc.bufferViews.entries()) {
  const ext = view.extensions?.[MESHOPT];
  if (ext) {
    assert.equal(ext.buffer, 0);
    ext.byteOffset = append(slice(ext.byteOffset, ext.byteLength));
    continue;
  }
  assert.equal(view.buffer, 0);
  const bytes = replaced.get(index) ?? slice(view.byteOffset, view.byteLength);
  view.byteOffset = append(bytes);
  view.byteLength = bytes.length;
}
doc.buffers[0].byteLength = offset;
const json = Buffer.from(JSON.stringify(doc));
const jsonPadded = Buffer.alloc(Math.ceil(json.length / 4) * 4, 0x20);
json.copy(jsonPadded);
const body = Buffer.concat([...chunks, Buffer.alloc((4 - (offset % 4)) % 4)]);
const header = Buffer.alloc(12);
header.writeUInt32LE(0x46546c67, 0);
header.writeUInt32LE(2, 4);
header.writeUInt32LE(12 + 8 + jsonPadded.length + 8 + body.length, 8);
const jh = Buffer.alloc(8);
jh.writeUInt32LE(jsonPadded.length, 0);
jh.writeUInt32LE(0x4e4f534a, 4);
const bh = Buffer.alloc(8);
bh.writeUInt32LE(body.length, 0);
bh.writeUInt32LE(0x004e4942, 4);
fs.writeFileSync(output, Buffer.concat([header, jh, jsonPadded, bh, body]));
