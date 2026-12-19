import { copyFileSync, cpSync } from "fs";
copyFileSync(new URL("../node_modules/pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url), new URL("../public/pdf-worker.min.mjs", import.meta.url));
cpSync(new URL("../node_modules/pdfjs-dist/standard_fonts", import.meta.url), new URL("../public/pdf-fonts", import.meta.url), { recursive: true });
cpSync(new URL("../node_modules/pdfjs-dist/cmaps", import.meta.url), new URL("../public/pdf-cmaps", import.meta.url), { recursive: true });
console.log("pdf worker, fonts and cmaps copied");
