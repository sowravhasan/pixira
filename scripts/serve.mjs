// Static production server for the exported site in out/.
// Pixira uses Next.js static export, so `next start` cannot serve it.
import { createServer } from "http";
import { readFile, stat } from "fs/promises";
import { extname, join, normalize } from "path";
const root = new URL("../out", import.meta.url).pathname;
const port = Number(process.env.PORT || 3000);
const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".woff2": "font/woff2", ".ttf": "font/ttf", ".wasm": "application/wasm", ".onnx": "application/octet-stream", ".xml": "application/xml", ".txt": "text/plain", ".webmanifest": "application/manifest+json" };
createServer(async (req, res) => {
  try {
    let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (path.endsWith("/")) path += "index.html";
    const file = join(root, normalize(path));
    if (!file.startsWith(root)) throw new Error("bad path");
    const info = await stat(file).catch(() => null);
    const target = info?.isDirectory() ? join(file, "index.html") : file;
    const body = await readFile(target);
    res.writeHead(200, { "Content-Type": types[extname(target)] || "application/octet-stream" });
    res.end(body);
  } catch {
    const body = await readFile(join(root, "404.html")).catch(() => Buffer.from("Not found"));
    res.writeHead(404, { "Content-Type": "text/html" }); res.end(body);
  }
}).listen(port, () => console.log(`Pixira static site at http://localhost:${port} (serving out/)`));
