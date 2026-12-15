import { copyFileSync, existsSync, mkdirSync } from "fs";
const files = ["ort-wasm-simd-threaded.mjs", "ort-wasm-simd-threaded.wasm"];
mkdirSync(new URL("../public/ort", import.meta.url), { recursive: true });
for (const f of files) {
  const src = new URL(`../node_modules/onnxruntime-web/dist/${f}`, import.meta.url);
  if (!existsSync(src)) { console.error("Missing ORT file:", f); process.exit(1); }
  copyFileSync(src, new URL(`../public/ort/${f}`, import.meta.url));
}
console.log("ORT wasm files copied");
