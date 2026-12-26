import { writeFileSync } from "fs";
import { SEO } from "../lib/seo.js";
const priority = (path) => path === "/" ? "1.0" : ["/convert/","/compress/","/enhance/","/remove-background/","/resize-image/"].includes(path) ? "0.9" : path.startsWith("/guides/") ? "0.7" : ["/about/","/privacy/","/terms/","/contact/"].includes(path) ? "0.4" : "0.8";
const urls = Object.values(SEO).map(s => `  <url>\n    <loc>${s.canonical}</loc>\n    <lastmod>${s.lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${priority(s.path)}</priority>\n  </url>`).join("\n");
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
for (const name of ["sitemap.xml", "index_sitemap.xml"]) {
  writeFileSync(new URL(`../public/${name}`, import.meta.url), sitemap);
}
console.log(`sitemap.xml generated (${Object.keys(SEO).length} urls)`);
