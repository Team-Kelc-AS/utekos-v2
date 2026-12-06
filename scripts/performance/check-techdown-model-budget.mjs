import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, statSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { build } from "esbuild";

// TechDown-seksjonen skal ikke merkes i sidens første last: stillbildet står i HTML-en, laster-øya er
// liten, og three.js og modellen hentes først med import() når seksjonen nærmer seg.
const result = await build({
  entryPoints: ["src/assets/components/frontpage/TechDownModelStage.tsx"],
  outdir: "techdown-model-budget",
  bundle: true,
  splitting: true,
  minify: true,
  format: "esm",
  platform: "browser",
  jsx: "automatic",
  external: ["react", "react/jsx-runtime"],
  write: false,
  metafile: true,
  plugins: [
    {
      name: "css",
      setup(builder) {
        builder.onLoad({ filter: /\.css$/ }, () => ({
          contents: "export default {};",
          loader: "js",
        }));
      },
    },
  ],
});
const outputs = result.metafile.outputs;
const entry = Object.keys(outputs).find((path) =>
  outputs[path].entryPoint?.endsWith("/TechDownModelStage.tsx"),
);
assert.ok(entry, "The 3D section loader must be measurable");
const initial = new Set();
function visit(path) {
  if (initial.has(path)) return;
  initial.add(path);
  for (const dependency of outputs[path].imports) {
    if (!dependency.external && dependency.kind !== "dynamic-import")
      visit(dependency.path);
  }
}
visit(entry);
const files = Object.entries(outputs).map(([path, output], index) => ({
  path,
  bytes: output.bytes,
  gzip: gzipSync(result.outputFiles[index].contents).length,
  initial: initial.has(path),
}));
const initialGzip = files
  .filter((file) => file.initial)
  .reduce((sum, file) => sum + file.gzip, 0);
const totalGzip = files.reduce((sum, file) => sum + file.gzip, 0);
assert.ok(
  initialGzip <= 1600,
  `3D section loader exceeds 1,600 B gzip: ${initialGzip}`,
);
assert.ok(
  totalGzip <= 190_000,
  `3D viewer including three.js exceeds 190,000 B gzip: ${totalGzip}`,
);
assert.ok(
  [...initial].every(
    (path) =>
      !Object.keys(outputs[path].inputs).some((input) =>
        /node_modules\/three\//.test(input),
      ),
  ),
  "three.js must remain outside the initial 3D section entry",
);
assert.ok(
  outputs[entry].imports.some((item) => item.kind === "dynamic-import"),
  "3D viewer must be imported on demand",
);

// Modellen: innholdshash i filnavnet (cachen er uforanderlig, next.config.ts) og et tak på størrelsen.
const config = readFileSync(
  "src/assets/components/frontpage/techdown-model-config.ts",
  "utf8",
);
const url = config.match(
  /url: "(\/3d\/techdown-liten-forstevisning-([0-9a-f]{12})\.glb)"/,
);
assert.ok(url, "Model URL must carry a 12-character content hash");
const model = readFileSync(`public${url[1]}`);
assert.equal(
  createHash("sha256").update(model).digest("hex").slice(0, 12),
  url[2],
  "Model hash must match its file name",
);
assert.ok(
  model.length <= 1_700_000,
  `3D model exceeds 1,700,000 B: ${model.length}`,
);
const poster = statSync("public/images/frontpage/techdown-3d-poster.webp").size;
assert.ok(poster <= 60_000, `3D poster exceeds 60,000 B: ${poster}`);
console.log(
  JSON.stringify(
    {
      techdownModel: {
        files,
        initialGzip,
        totalGzip,
        modelBytes: model.length,
        posterBytes: poster,
      },
    },
    null,
    2,
  ),
);
