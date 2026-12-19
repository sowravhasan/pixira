import { existsSync, readFileSync } from "fs";
import { SEO } from "../lib/seo.js";
let fail = 0; const titles = new Set(), descs = new Set();
for (const s of Object.values(SEO)) {
  console.log(`${s.path} | title ${s.title.length} | desc ${s.description.length} | ${s.jsonLd}`);
  if (s.title.length > 60 || s.description.length > 155) { console.error("TOO LONG", s.path); fail++; }
  if (titles.has(s.title)) { console.error("DUP TITLE", s.path); fail++; }
  if (descs.has(s.description)) { console.error("DUP DESC", s.path); fail++; }
  titles.add(s.title); descs.add(s.description);
  if (!existsSync(new URL("../public" + s.ogImage, import.meta.url))) { console.error("MISSING OG", s.path, s.ogImage); fail++; }
}
const sitemap = readFileSync(new URL("../public/sitemap.xml", import.meta.url), "utf8");
for (const s of Object.values(SEO)) if (!sitemap.includes(`<loc>${s.canonical}</loc>`)) { console.error("MISSING FROM SITEMAP", s.path); fail++; }
console.log(`pages ${Object.keys(SEO).length}, failures ${fail}`);
process.exit(fail ? 1 : 0);
