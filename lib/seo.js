import { PHASE1_SLUGS, TOOLS } from "./tools.js";
const base = "https://pixira.pages.dev";
export const SEO = {};
function add(path, title, description, h1, og, type) {
  SEO[path] = { path, title: title.slice(0,60), description: description.slice(0,155), h1,
    ogTitle: title.slice(0,60), ogDescription: description.slice(0,155),
    ogImage: og, canonical: base + path, lastmod: "2026-12-19", jsonLd: type };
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
add("/tools/", "All Tools — Image & PDF Tools Directory | Pixira",
  "Search every free Pixira tool: image converter, compressor, resizer, background remover, passport photo maker and PDF/DOCX converters. No upload.",
  "All tools", "/og/home.png", "WebPage");
add("/docx-to-image/", "DOCX to Image Converter — PNG/JPG | Pixira",
  "Convert a DOCX Word document to PNG or JPG page images free in your browser. English and Bengali text supported. No upload, no sign-up.",
  "DOCX to image converter online", "/og/docx-to-image.png", "WebApplication");
add("/image-to-pdf/", "Image to PDF Converter — Free & Private | Pixira",
  "Convert JPG, PNG and WebP images to one PDF free in your browser. One image per page, A4, Letter or fit-to-image. No upload, no sign-up.",
  "Image to PDF converter online", "/og/image-to-pdf.png", "WebApplication");
add("/pdf-to-image/", "PDF to Image Converter — PNG/JPG | Pixira",
  "Convert PDF pages to PNG or JPG images free in your browser, up to print resolution, with ZIP download. No upload, no sign-up, no watermark.",
  "PDF to image converter online", "/og/pdf-to-image.png", "WebApplication");
add("/pdf-to-docx/", "PDF to DOCX Converter — Editable Word | Pixira",
  "Convert PDF to an editable DOCX Word document free in your browser. Text extracted locally into clean paragraphs. No upload, no sign-up.",
  "PDF to DOCX converter online", "/og/pdf-to-docx.png", "WebApplication");
add("/docx-to-pdf/", "DOCX to PDF Converter — Free & Private | Pixira",
  "Convert a DOCX Word document to PDF free in your browser for sharing and printing. Clean A4 layout, no upload, no sign-up, no watermark.",
  "DOCX to PDF converter online", "/og/docx-to-pdf.png", "WebApplication");
add("/pdf-to-text/", "PDF to Text Converter — Extract Text | Pixira",
  "Extract plain text from a PDF free in your browser, page by page, with .txt download. No upload, no sign-up. Works on born-digital PDFs.",
  "PDF to text converter online", "/og/pdf-to-text.png", "WebApplication");
add("/text-to-pdf/", "Text to PDF Converter — Free & Private | Pixira",
  "Convert typed or pasted text, or a .txt file, to a clean A4 or Letter PDF free in your browser. No upload, no sign-up, no watermark.",
  "Text to PDF converter online", "/og/text-to-pdf.png", "WebApplication");
add("/text-to-docx/", "Text to DOCX Converter — Word Document | Pixira",
  "Convert typed or pasted text, or a .txt file, to an editable DOCX Word document free in your browser. No upload, no sign-up.",
  "Text to DOCX converter online", "/og/text-to-docx.png", "WebApplication");
add("/docx-to-text/", "DOCX to Text Converter — Extract Text | Pixira",
  "Extract plain text from a DOCX Word document free in your browser, with .txt download. No upload, no sign-up, no watermark.",
  "DOCX to text converter online", "/og/docx-to-text.png", "WebApplication");
add("/passport-photo-maker/", "Passport Photo Maker Online — Free | Pixira",
  "Make passport-size photos free in your browser: 35×45mm, 2×2in and more, white background, printable 4×6 sheet, exact-KB output. No upload.",
  "Passport photo maker online", "/og/passport-photo-maker.png", "WebApplication");
add("/add-background/", "Add Background Colour to Image — Free | Pixira",
  "Add a white, custom or gradient background to a transparent PNG free in your browser. Remove the original background first if needed. No upload.",
  "Add background colour to an image online", "/og/add-background.png", "WebApplication");
add("/remove-exif/", "Remove EXIF Metadata from Photos — Free | Pixira",
  "See and remove EXIF metadata — camera, dates and GPS location — from JPG, PNG and WebP photos free in your browser. No upload, same format out.",
  "Remove EXIF metadata from photos online", "/og/remove-exif.png", "WebApplication");
add("/remove-background/", "Remove Background Online — Free & Private | Pixira",
  "Remove image backgrounds free in your browser. Transparent PNG, no upload, AI runs on your device.",
  "Remove background online", "/og/remove-background.png", "WebApplication");
add("/convert/", "Convert Images Online — Free Tools | Pixira",
  "Convert PNG, JPG, WebP, AVIF, GIF, BMP, SVG, ICO and HEIC free in your browser. Each tool does one conversion. No upload, no sign-up.",
  "Convert images online", "/og/convert-hub.png", "CollectionPage");
add("/compress/", "Compress Images Online — Free Tools | Pixira",
  "Compress JPG, PNG and WebP, or hit an exact 50KB, 100KB or 200KB limit, free in your browser. No upload, no sign-up.",
  "Compress images online", "/og/compress-hub.png", "CollectionPage");
add("/enhance/", "Enhance Images Online — Free Tools | Pixira",
  "Upscale, sharpen and enhance images free in your browser, plus resize, crop, rotate and remove backgrounds. No upload, no sign-up.",
  "Enhance images online", "/og/enhance-hub.png", "CollectionPage");
const guides = [["jpg-vs-png-vs-webp-vs-avif","JPG vs PNG vs WebP vs AVIF"],["compress-image-to-exact-kb","Compress to an Exact KB Size"],
["how-to-make-a-favicon","How to Make a Favicon"],["image-size-core-web-vitals","Image Size & Core Web Vitals"],
["is-online-image-conversion-safe","Is Online Conversion Safe?"],["can-i-convert-jpg-to-heic","Can I Convert JPG to HEIC?"]];
add("/guides/", "Image Guides — Formats & Compression | Pixira",
  "Practical guides to image formats, exact-KB compression, favicons, Core Web Vitals and private conversion.",
  "Image guides", "/og/guides.png", "CollectionPage");
const guideDesc = {
  "jpg-vs-png-vs-webp-vs-avif": "Compare JPG, PNG, WebP and AVIF for photos, logos, screenshots and websites, with file-size and transparency guidance.",
  "compress-image-to-exact-kb": "Hit 50KB, 100KB or 200KB upload limits without guessing quality settings, using target-size compression in your browser.",
  "how-to-make-a-favicon": "Create a favicon from a PNG logo, choose the right ICO sizes for browsers and Windows, and add it to your website.",
  "image-size-core-web-vitals": "How oversized images hurt LCP and CLS, and the resizing and compression steps that fix page-speed scores.",
  "is-online-image-conversion-safe": "What happens to your files on upload-based converters, and how Pixira processes images locally so nothing leaves your device.",
  "can-i-convert-jpg-to-heic": "Browsers cannot encode HEIC. Here is why, and the modern AVIF and WebP alternatives that work everywhere.",
};
for (const [slug,label] of guides)
  add(`/guides/${slug}/`, `${label} — Pixira Guide`, guideDesc[slug],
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
