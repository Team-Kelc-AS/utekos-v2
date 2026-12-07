import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, statSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { build } from "esbuild";

// TechDown-seksjonen skal ikke merkes i sidens første last: stillbildet står i HTML-en, klientøya er
// liten, og three.js og modellene hentes først med import() når seksjonen nærmer seg.
const result = await build({
  entryPoints: ["src/assets/components/frontpage/TechDownExplorer.tsx"],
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
  outputs[path].entryPoint?.endsWith("/TechDownExplorer.tsx"),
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
// Øya rommer lasteren, modusvelgeren med tekstene for de tre modusene, og kontrollene på scenen
// (2 818 B 7. desember 2026). Taket hindrer at three.js eller et ikonbibliotek sniker seg inn.
assert.ok(
  initialGzip <= 3000,
  `3D section island exceeds 3,000 B gzip: ${initialGzip}`,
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

// Modellene: innholdshash i filnavnet (cachen er uforanderlig, next.config.ts) og et tak på størrelsen.
// Full lengde hentes når seksjonen nærmer seg; de to andre modusene først når de velges.
const config = readFileSync(
  "src/assets/components/frontpage/techdown-model-config.ts",
  "utf8",
);
const urls = [
  ...config.matchAll(
    /url: "(\/3d\/techdown-liten-[a-z]+-([0-9a-f]{12})\.glb)"/g,
  ),
];
assert.equal(urls.length, 3, "Three TechDown modes must each have a model");
const models = urls.map(([, path, hash]) => {
  const bytes = readFileSync(`public${path}`);
  assert.equal(
    createHash("sha256").update(bytes).digest("hex").slice(0, 12),
    hash,
    `Model hash must match its file name: ${path}`,
  );
  assert.ok(
    bytes.length <= 1_700_000,
    `3D model exceeds 1,700,000 B: ${path} ${bytes.length}`,
  );
  return { path, bytes: bytes.length };
});
const posters = ["", "-oppjustert", "-parkas"].map((suffix) => {
  const path = `public/images/frontpage/techdown-3d-poster${suffix}.webp`;
  const bytes = statSync(path).size;
  assert.ok(bytes <= 60_000, `3D poster exceeds 60,000 B: ${path} ${bytes}`);
  return { path, bytes };
});
console.log(
  JSON.stringify(
    {
      techdownModel: {
        files,
        initialGzip,
        totalGzip,
        models,
        posters,
      },
    },
    null,
    2,
  ),
);
