import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Upstream PDF.js worker, copied verbatim by scripts/sync-pdf-worker.mjs.
    "public/pdfjs/**",
    // Upstream MIT qrcode-generator 1.4.4, copied verbatim (see its header).
    "src/lib/gavebevis/vendor/**",
  ]),
]);

export default eslintConfig;
