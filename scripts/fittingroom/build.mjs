// Same verified Three.js build and R13 engine as the existing Utekos studio.
// The store serves prebuilt files and does not need the authoring checkout.
import { createRequire } from "node:module";
import { readFileSync as read, writeFileSync as write } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import assert from "node:assert/strict";

const src = fileURLToPath(new URL(".", import.meta.url));
const studio = process.env.TECHDOWN_STUDIO;
assert(studio, "Set TECHDOWN_STUDIO to the local utekos-techdown checkout");
const { build } = createRequire(join(studio, "package.json"))("esbuild");
const { verifiedMorphStorage } = await import(
  join(studio, "scripts/morph_storage_plugin.mjs")
);
const root = join(src, "../../public/fittingroom"),
  dest = join(root, "studio");
const sizes = JSON.parse(
  read(join(studio, "references/maal/techdown-storrelser.json")),
).storrelser;
const paths = {
  raised: "raised.glb",
  waist: "waist.glb",
  jacket: "jacket.glb",
  full: "../full-3dc3e605865b.glb",
  parka: "../parka-f87dbf2cf36a.glb",
  man: "../ask-7420f818b496.glb",
  woman: "eira-2813b1f5484e.glb",
  motion: "../liten-9ec658289bd7.bin",
};
for (const file of Object.values(paths)) {
  const hash = file.match(/-([a-f0-9]{12})\./)?.[1];
  if (hash)
    assert.equal(
      createHash("sha256")
        .update(read(join(dest, file)))
        .digest("hex")
        .slice(0, 12),
      hash,
    );
}
// The address changes with the content, so browsers can keep a file for good
// (see next.config.ts) and still get a new one right away.
const versioned = (file, content = read(join(dest, file))) =>
  file + "?v=" + createHash("sha256").update(content).digest("hex").slice(0, 12);
// Start from the studio's checked patch of Three.js, and store the morph
// targets with morph-storage.mjs from here instead.
function compactMorphStorage() {
  const checked = verifiedMorphStorage();
  const swap = (text, from, to) => {
    assert.equal(text.split(from).length, 2, "Three.js changed near: " + from);
    return text.replace(from, () => to);
  };
  return {
    name: checked.name,
    setup(b) {
      checked.setup({
        onEnd: b.onEnd.bind(b),
        onLoad: (options, load) =>
          b.onLoad(options, async (args) => {
            const result = await load(args);
            let text = swap(
              result.contents,
              JSON.stringify(join(studio, "web/morph-storage.mjs")),
              JSON.stringify(join(src, "morph-storage.mjs")),
            );
            text = swap(text, "import {shareMorphStorage,", "import {morphTexture,shareMorphStorage,");
            text = swap(
              text,
              "new DataArrayTexture( buffer, width, height, morphTargetsCount );\n\t\t\ttexture.type = FloatType;",
              "morphTexture( buffer, width, height, morphTargetsCount );",
            );
            return { ...result, contents: text };
          }),
      });
    },
  };
}
const pathsJSON = JSON.stringify(
  Object.fromEntries(Object.entries(paths).map(([key, file]) => [key, versioned(file)])),
);
// loading.mjs shares images between the models by name and size.
const images = new Map();
for (const file of Object.values(paths)) {
  const data = read(join(dest, file)),
    glb = data[0] === 0x1f ? gunzipSync(data) : data,
    end = 20 + glb.readUInt32LE(12);
  const { images: list = [], bufferViews } = JSON.parse(glb.toString("utf8", 20, end));
  for (const { name, bufferView } of list) {
    const { byteOffset = 0, byteLength } = bufferViews[bufferView];
    const bytes = glb.subarray(end + 8 + byteOffset, end + 8 + byteOffset + byteLength);
    const key = name + "," + byteLength,
      known = images.get(key);
    assert(!known || known.equals(bytes), "Two different images are both " + key);
    images.set(key, bytes);
  }
}
const { outputFiles } = await build({
  entryPoints: [join(src, "app.mjs")],
  bundle: true,
  write: false,
  format: "iife",
  target: "es2022",
  minify: true,
  plugins: [
    {
      name: "studio-three",
      setup(b) {
        b.onResolve({ filter: /^three(\/|$)/ }, ({ path }) => ({
          path:
            path === "three"
              ? join(studio, "node_modules/three/build/three.module.js")
              : join(
                  studio,
                  "node_modules/three/examples/jsm",
                  path.slice("three/addons/".length),
                ),
        }));
      },
    },
    compactMorphStorage(),
  ],
  alias: { engine: join(studio, "web/fittingroom") },
  define: {
    FIT_SIZES: JSON.stringify(sizes),
    CAPTURE: String(!!process.env.CAPTURE),
  },
});
const css = read(join(src, "studio.css"), "utf8");
const shell = read(join(src, "studio.html"), "utf8").replace(
  /<style>[\s\S]*?<\/style>/,
  () => "<style>" + css + "</style>",
);
const script = outputFiles[0].text;
if (process.env.CAPTURE) {
  write(process.env.CAPTURE, "const assets=" + pathsJSON + ";" + script);
} else {
  const code = "const assets=" + pathsJSON + ";" + script;
  // Start fetching the first view before the script has arrived.
  const preload = [paths.parka, paths.woman]
    .map((file) => `<link rel="preload" as="fetch" crossorigin href="${versioned(file)}" />`)
    .join("\n    ");
  write(join(dest, "studio.js"), code);
  write(
    join(dest, "index.html"),
    shell
      .replace("<!--PRELOAD-->", preload)
      .replaceAll("fjord.jpg", versioned("fjord.jpg"))
      .replace('src="studio.js"', `src="${versioned("studio.js", code)}"`),
  );
}
if (process.env.STANDALONE) {
  const inline = (file, mime) =>
    "data:" + mime + ";base64," + read(join(dest, file)).toString("base64");
  const data = Object.fromEntries(
    Object.entries(paths).map(([k, file]) => [
      k,
      inline(file, "application/octet-stream"),
    ]),
  );
  for (const suffix of ["", "5", "6", "8", "9", "10"])
    data["photo" + suffix] = inline(
      "../techdown" + (suffix ? "-" + suffix : "") + ".webp",
      "image/webp",
    );
  const html = shell
    .replace("<!--PRELOAD-->", "")
    .replaceAll("fjord.jpg", () => inline("fjord.jpg", "image/jpeg"))
    .replace(
      /<script src="studio.js"><\/script>/,
      () =>
        "<script>const assets=" +
        JSON.stringify(data) +
        ";" +
        script.replaceAll("</script", "<\\/script") +
        "</script>",
    );
  write(process.env.STANDALONE, html);
}
