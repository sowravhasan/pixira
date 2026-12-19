import ToolDirectory from "../../components/ToolDirectory";
import { TOOLS, PHASE1_SLUGS } from "../../lib/tools";
export const metadata = {
  title: { absolute: "All Tools — Image & PDF Tools Directory | Pixira" },
  description: "Search every free Pixira tool: image converter, compressor, resizer, background remover, passport photo maker and PDF/DOCX converters. No upload.",
  alternates: { canonical: "/tools/" },
  openGraph: { title: "All Tools — Pixira", description: "Search every free image and PDF tool on Pixira.", url: "https://pixira.pages.dev/tools/", images: [{ url: "/og/home.png", width: 1200, height: 630, alt: "Pixira tools directory" }] },
};
const EXTRA = [
  ["Remove background","Transparent PNG cutouts, AI on-device","/remove-background/","AI Tools"],
  ["Add background colour","White, custom or gradient backgrounds","/add-background/","AI Tools"],
  ["Passport photo maker","Correct sizes, white background, printable sheet","/passport-photo-maker/","Image Tools"],
  ["Resize image","Exact pixels, percentage, presets","/resize-image/","Image Tools"],
  ["Crop image","1:1, 4:3, 16:9 and more","/crop-image/","Image Tools"],
  ["Rotate image","90, 180 degrees and flip","/rotate-image/","Image Tools"],
  ["Remove EXIF metadata","Strip camera, date and GPS data","/remove-exif/","Image Tools"],
  ["HEIC to JPG","iPhone photos, converted privately","/heic-to-jpg/","Image Tools"],
  ["HEIC to PNG","Lossless iPhone photo conversion","/heic-to-png/","Image Tools"],
  ["Image to PDF","Photos and scans into one PDF","/image-to-pdf/","PDF & Document Tools"],
  ["PDF to image","Pages as PNG or JPG","/pdf-to-image/","PDF & Document Tools"],
  ["PDF to Word (DOCX)","Editable document from PDF text","/pdf-to-docx/","PDF & Document Tools"],
  ["Word (DOCX) to PDF","Clean A4 PDF from Word","/docx-to-pdf/","PDF & Document Tools"],
  ["PDF to text","Extract plain text","/pdf-to-text/","PDF & Document Tools"],
  ["Text to PDF","Notes into a tidy PDF","/text-to-pdf/","PDF & Document Tools"],
  ["Text to Word (DOCX)","Text into editable Word","/text-to-docx/","PDF & Document Tools"],
  ["Word (DOCX) to text","Plain text from Word","/docx-to-text/","PDF & Document Tools"],
  ["Word (DOCX) to image","Word pages as PNG/JPG","/docx-to-image/","PDF & Document Tools"],
];
export default function Page() {
  const fromTools = TOOLS.filter(t => PHASE1_SLUGS.includes(t.slug)).map(t => ({
    title: t.h1.replace(/ online$/i, ""), text: t.description.split(".")[0] + ".", path: t.path,
    group: t.category === "convert" ? "Convert Images" : t.category === "compress" ? "Compress Images" : "Enhance Images",
  }));
  const tools = [...EXTRA.map(([title, text, path, group]) => ({ title, text, path, group })), ...fromTools];
  return <>
    <div className="hero compact"><div className="wrap">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <span>All tools</span></nav>
      <h1>All tools</h1>
      <p className="lede">Every Pixira tool in one searchable directory. Pin favorites with the star; recently used tools appear automatically. Everything is free and runs in your browser.</p>
    </div></div>
    <section><div className="wrap"><ToolDirectory tools={tools} /></div></section>
  </>;
}
