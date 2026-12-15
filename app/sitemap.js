import { PHASE1_SLUGS, TOOLS } from "../lib/tools";
export const dynamic = "force-static";
const GUIDES = ["jpg-vs-png-vs-webp-vs-avif","compress-image-to-exact-kb","how-to-make-a-favicon","image-size-core-web-vitals","is-online-image-conversion-safe","can-i-convert-jpg-to-heic"];
export default function sitemap(){
  const base = "https://pixira.pages.dev";
  const paths = ["/","/convert/","/compress/","/enhance/","/remove-background/","/guides/",
    ...GUIDES.map(g => `/guides/${g}/`),
    ...TOOLS.filter(t => PHASE1_SLUGS.includes(t.slug)).map(t => t.path),
    "/about/","/privacy/","/terms/","/contact/"];
  const unique = [...new Set(paths)];
  return unique.map(p => ({ url: base + p, lastModified: new Date("2026-12-15") }));
}
