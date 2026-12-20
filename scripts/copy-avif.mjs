import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "fs";
// Local AVIF WASM encoder served as a lazy ES module from /avif/, so the
// 3.4 MB encoder never enters the Next bundle and loads only on demand.
const src = new URL("../node_modules/@jsquash/avif/", import.meta.url);
const dst = new URL("../public/avif/", import.meta.url);
mkdirSync(dst, { recursive: true });
for (const f of ["meta.js", "utils.js"]) copyFileSync(new URL(f, src), new URL(f, dst));
copyFileSync(new URL("codec/enc/avif_enc.js", src), new URL("avif_enc.js", dst));
copyFileSync(new URL("codec/enc/avif_enc.wasm", src), new URL("avif_enc.wasm", dst));
// Single-thread encoder only; drop the wasm-feature-detect dependency.
let encode = readFileSync(new URL("encode.js", src), "utf8");
encode = encode
  .replace("import { threads } from 'wasm-feature-detect';", "")
  .replace(/if \(!isRunningInNode\(\)[\s\S]*?return emscriptenModule;\n    \}/, "")
  .replace("./codec/enc/avif_enc.js", "./avif_enc.js");
writeFileSync(new URL("encode.js", dst), encode);
console.log("AVIF encoder copied to public/avif");
