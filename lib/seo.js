import { PHASE1_SLUGS, TOOLS } from "./tools.js";
const base = "https://pixira.pages.dev";
export const SEO = {};
function add(path, title, description, h1, og, type) {
  SEO[path] = { path, title: title.slice(0,60), description: description.slice(0,155), h1,
    ogTitle: title.slice(0,60), ogDescription: description.slice(0,155),
    ogImage: og, canonical: base + path, lastmod: "2026-12-15", jsonLd: type };
}
add("/", "Pixira — Image Converter, Compressor & Background Remover",
  "Free online image converter, compressor & enhancer. Convert PNG, JPG, WebP, AVIF & HEIC, compress to an exact KB size, upscale — private, in your browser.",
  "Pixira — convert, compress and enhance images", "/og/home.png", "WebSite");
for (const t of TOOLS.filter(t => PHASE1_SLUGS.includes(t.slug)))
  add(t.path, t.title.includes("| Pixira") ? t.title : `${t.h1.replace(" online","")} — Free & Private | Pixira`,
    t.description, t.h1, `/og/${t.slug}.png`, "WebApplication");
add("/resize-image/", "Resize Image Online — Free & Private | Pixira",
  "Resize images to exact pixels or percentage free in your browser. Batch resize PNG, JPG, WebP and HEIC. No uploads.",
  "Resize image online", "/og/resize-image.png", "WebApplication");
add("/crop-image/", "Crop Image Online — Free & Private | Pixira",
  "Crop images free in your browser to 1:1, 4:3, 16:9 and more. PNG, JPG, WebP and HEIC. No uploads, no sign-up.",
  "Crop image online", "/og/crop-image.png", "WebApplication");
add("/rotate-image/", "Rotate Image Online — Free & Private | Pixira",
  "Rotate and flip images free in your browser: 90, 180 degrees, mirror horizontal or vertical. No uploads.",
  "Rotate image online", "/og/rotate-image.png", "WebApplication");
add("/remove-background/", "Remove Background Online — Free & Private | Pixira",
  "Remove image backgrounds free in your browser. Transparent PNG, no upload, AI runs on your device.",
  "Remove background online", "/og/remove-background.png", "WebApplication");
for (const [path,label] of [["/convert/","Convert"],["/compress/","Compress"],["/enhance/","Enhance"]])
  add(path, `${label} Images Online — Free Tools | Pixira`,
    `Free ${label.toLowerCase()} image tools that run in your browser. No upload, no sign-up.`,
    `${label} images online`, `/og/${label.toLowerCase()}-hub.png`, "CollectionPage");
const guides = [["jpg-vs-png-vs-webp-vs-avif","JPG vs PNG vs WebP vs AVIF"],["compress-image-to-exact-kb","Compress to an Exact KB Size"],
["how-to-make-a-favicon","How to Make a Favicon"],["image-size-core-web-vitals","Image Size & Core Web Vitals"],
["is-online-image-conversion-safe","Is Online Conversion Safe?"],["can-i-convert-jpg-to-heic","Can I Convert JPG to HEIC?"]];
add("/guides/", "Image Guides — Formats & Compression | Pixira",
  "Practical guides to image formats, exact-KB compression, favicons, Core Web Vitals and private conversion.",
  "Image guides", "/og/guides.png", "CollectionPage");
for (const [slug,label] of guides)
  add(`/guides/${slug}/`, `${label} — Pixira Guide`, `Pixira guide: ${label.toLowerCase()}, explained practically with tool links.`,
    label, `/og/${slug}.png`, "Article");
add("/about/", "About Pixira — Free Private Image Tools", "Pixira is a free image studio that runs entirely in your browser, built by Sowrav Hasan.",
  "About Pixira", "/og/about.png", "Person");
add("/privacy/", "Privacy Policy | Pixira", "Pixira processes images locally in your browser. Your files never leave your device.",
  "Privacy Policy", "/og/privacy.png", "WebPage");
add("/terms/", "Terms of Use | Pixira", "Terms for using Pixira, the free browser-based image converter, compressor and enhancer.",
  "Terms of Use", "/og/terms.png", "WebPage");
add("/contact/", "Contact Pixira", "Contact Pixira for bug reports, tool requests and feedback.",
  "Contact Pixira", "/og/contact.png", "WebPage");
export function seoMetadata(path) {
  const s = SEO[path]; if (!s) return {};
  return { title: { absolute: s.title }, description: s.description, alternates: { canonical: s.path },
    openGraph: { title: s.ogTitle, description: s.ogDescription, url: s.canonical, type: "website", siteName: "Pixira",
      images: [{ url: s.ogImage, width: 1200, height: 630, alt: s.h1 }] },
    twitter: { card: "summary_large_image", title: s.ogTitle, description: s.ogDescription, images: [s.ogImage] } };
}
