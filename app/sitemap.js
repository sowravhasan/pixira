import { PHASE1_SLUGS, TOOLS } from "../lib/tools";
export const dynamic = "force-static";
export default function sitemap(){ const base="https://pixira.pages.dev"; const paths=["/","/about/","/privacy/","/terms/","/contact/",...TOOLS.filter(t=>PHASE1_SLUGS.includes(t.slug)).map(t=>t.path)]; return paths.map(p=>({url:base+p,lastModified:new Date("2026-12-14")})); }
