import { writeFileSync } from "fs";
import { TOOLS } from "../lib/tools.js";
const base = "https://pixira.pages.dev";
const guides = [["JPG vs PNG vs WebP vs AVIF: Which Image Format Should You Use?","jpg-vs-png-vs-webp-vs-avif","Comparison of JPG, PNG, WebP and AVIF for photos, logos, transparency and websites."],
["How to Compress an Image to an Exact KB Size","compress-image-to-exact-kb","Hit 50KB, 100KB or 200KB upload limits with target-size compression."],
["How to Make a Favicon: ICO Sizes Explained","how-to-make-a-favicon","Create ICO favicons from PNG and choose sizes for browsers and Windows."],
["Why Image Size Matters for Core Web Vitals","image-size-core-web-vitals","How oversized images hurt LCP and CLS, and how resizing and compression fix it."],
["Is Online Image Conversion Safe? The No-Upload Architecture","is-online-image-conversion-safe","Why browser-local processing is safer than upload-based converters."],
["Can I Convert JPG to HEIC?","can-i-convert-jpg-to-heic","Browsers cannot encode HEIC; AVIF and WebP are the working alternatives."]];
let out = `# Pixira
> Free browser-based image converter, compressor, resizer, enhancer and background remover. Every tool runs locally in the user's browser: images are never uploaded, there is no sign-up, no watermark, and batch processing (up to 50 files, 50 MB each) with ZIP download is free.

## Key facts
- Price: free. No account, no watermark, no per-file paywall.
- Privacy: no image upload server exists. Files are decoded, processed and encoded on the user's device (Canvas API, local HEIC decoder, on-device U2-Net model for background removal).
- Each tool page does exactly one job with a fixed output: for example, PNG to WebP only converts PNG to WebP; Resize only changes dimensions and keeps the input format; Compress JPG only compresses JPG.
- Input formats: PNG, JPG, WebP, GIF, BMP, SVG, AVIF, ICO, HEIC. Output formats depend on the tool and browser encoder support; AVIF output needs a browser that can encode AVIF (Chrome/Edge), and browsers cannot encode HEIC at all.
- Built by Sowrav Hasan (https://sowravhasan.pages.dev), web developer and AI solutions specialist.

## Tools
`;
for (const t of TOOLS) out += `- [${t.h1}](${base}${t.path}): ${t.description}\n`;
out += `- [Resize image online](${base}/resize-image/): Resize to exact pixels or percentage with aspect-ratio lock. Resize only, same format out, batch ZIP.
- [Crop image online](${base}/crop-image/): Crop to 1:1, 4:3, 16:9 and more, same format out.
- [Rotate image online](${base}/rotate-image/): Rotate 90/180 degrees and flip horizontal or vertical, same format out.
- [Remove background online](${base}/remove-background/): Transparent PNG cutouts; the AI model runs on the user's device.
- [Passport photo maker](${base}/passport-photo-maker/): Passport and ID photos (35x45mm, 2x2in, 40x50mm and more) with white background, printable 4x6 sheet and exact-KB output.
- [Add background colour](${base}/add-background/): White, custom or gradient background behind a transparent image, with optional AI background removal first.
- [Remove EXIF metadata](${base}/remove-exif/): See and strip EXIF, GPS and other metadata from JPG, PNG and WebP photos, same format out.
- [Image to PDF](${base}/image-to-pdf/): Combine JPG/PNG/WebP images into one PDF, one per page.
- [PDF to image](${base}/pdf-to-image/): Render PDF pages to PNG/JPG up to print resolution.
- [PDF to DOCX](${base}/pdf-to-docx/): Extract PDF text into an editable Word document.
- [DOCX to PDF](${base}/docx-to-pdf/): Word document text as a clean A4 PDF.
- [PDF to text](${base}/pdf-to-text/): Extract plain text from a PDF.
- [Text to PDF](${base}/text-to-pdf/): Typed/pasted text or .txt to A4/Letter PDF.
- [Text to DOCX](${base}/text-to-docx/): Typed/pasted text or .txt to editable DOCX.
- [DOCX to text](${base}/docx-to-text/): Extract plain text from a Word document.
- [DOCX to image](${base}/docx-to-image/): Word document pages as A4 PNG/JPG images, English and Bengali supported.

## Guides
`;
for (const [title, slug, desc] of guides) out += `- [${title}](${base}/guides/${slug}/): ${desc}\n`;
out += `
## Hubs
- [Convert images](${base}/convert/): All conversion tools.
- [Compress images](${base}/compress/): All compression tools, including exact-KB targets.
- [Enhance images](${base}/enhance/): Upscale, sharpen, enhance, resize, crop, rotate, remove background.
- [Image guides](${base}/guides/): Format, compression, favicon and privacy guides.

## About
- [About Pixira](${base}/about/): Who built Pixira and how local processing works.
- [Privacy](${base}/privacy/): Local processing and privacy policy.
- [Terms](${base}/terms/): Terms of use.
- [Contact](${base}/contact/): Bug reports and tool requests.
`;
writeFileSync(new URL("../public/llms.txt", import.meta.url), out);
console.log("llms.txt generated");
