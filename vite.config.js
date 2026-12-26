import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { createRequire } from "node:module";
import path from "node:path";

// react-pdf ships its own pdfjs-dist, different from the top-level one.
// Always use that copy (main code and worker versions must match), and its
// "legacy" build, which includes polyfills for older phones and browsers.
const require = createRequire(import.meta.url);
const pdfjsDir = path
  .dirname(
    createRequire(require.resolve("react-pdf")).resolve(
      "pdfjs-dist/package.json"
    )
  )
  .replace(/\\/g, "/");

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^pdfjs-dist$/, replacement: `${pdfjsDir}/legacy/build/pdf.mjs` },
      // "~" keeps the dev server from pre-bundling the worker file, which breaks it.
      { find: /^~pdfjs\//, replacement: `${pdfjsDir}/` },
    ],
  },
  define: {
    global: "window",
  },
  server: {
    historyApiFallback: true, // SPA fallback on refresh
    fs: {
      strict: false, // allow serving outside root if needed
    },
    proxy: {
      "/api": {
        target: "https://goatqcm-instance.com",
      },
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: "./index.html",
      },
    },
  },
  optimizeDeps: {
    include: ["buffer", "process"],
  },
});
// assetsInclude: ["**/*.pdf"], // ✅ let Vite treat PDFs as assets
