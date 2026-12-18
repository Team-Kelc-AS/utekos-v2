// Same verified Three.js build and R13 engine as the existing Utekos studio.
// The store serves prebuilt files and does not need the authoring checkout.
import { createRequire } from "node:module";
import { readFileSync as read, writeFileSync as write } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { createHash } from "node:crypto";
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
  motion: "../liten-2195f1bf7dbf.bin",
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
const pathsJSON = JSON.stringify(paths);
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
    verifiedMorphStorage(),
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
  write(join(dest, "studio.js"), "const assets=" + pathsJSON + ";" + script);
  write(join(dest, "index.html"), shell);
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
