import Studio from "./studio";
import WebAppSchema from "./webapp-schema";
import { PHASE1_SLUGS, TOOLS } from "../lib/tools";
export const metadata = { alternates: { canonical: "/" }, openGraph: { images: [{ url: "/og/home.png", width: 1200, height: 630 }] }, twitter: { card: "summary_large_image", images: ["/og/home.png"] } };
export default function Home() {
  const faqs = [["Is Pixira really free?","Yes — convert, compress and enhance with batch ZIP download, no sign-up and no watermark."],["Do images leave my device?","No. Processing runs locally in your browser; Pixira has no image upload server."],["Which formats are supported?","PNG, JPG, WebP, GIF, BMP, SVG, AVIF, ICO and HEIC input, with PNG, JPG, WebP, GIF, ICO, BMP, AVIF and SVG-image output."],["Can I compress to an exact KB size?","Yes. Use the 50KB, 100KB or 200KB tools, or set a custom target in Compress."],["Does enhancement invent detail?","No tool can recover detail that was never captured. Pixira upscales with smoothing and sharpening to improve perceived clarity."]];
  const faqLd = { "@context":"https://schema.org","@type":"FAQPage",mainEntity:faqs.map(([q,a])=>({"@type":"Question",name:q,acceptedAnswer:{"@type":"Answer",text:a}})) };
  return <><WebAppSchema />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
    <div className="hero home-hero compact"><div className="wrap">
      <h1>Free Online Image Converter, Compressor &amp; <em>Background Remover</em></h1>
      <p className="lede">Convert, compress, resize and enhance images or remove backgrounds directly in your browser. Explore free PDF and document tools with no sign-up required.</p>
      <div className="hero-actions mode-pills"><a className="btn" href="/?mode=convert#converter">Convert</a><a className="btn secondary" href="/?mode=compress#converter">Compress</a><a className="btn secondary" href="/?mode=enhance#converter">Enhance</a></div>
    </div></div>
    <Studio />
    <section className="tool-grid-section"><div className="wrap">
      <h2>Popular tools</h2>
      <div className="tool-grid">
        {[["Resize","Exact pixel dimensions","/resize-image/"],["Remove background","Transparent PNG cutouts","/remove-background/"],["Image to PDF","Photos into one PDF","/image-to-pdf/"],["Crop","Square, portrait, widescreen","/crop-image/"],["Passport photo","Correct size, white background","/passport-photo-maker/"],["PDF to Word","Editable DOCX from PDF","/pdf-to-docx/"]].map(([title,text,href]) => (
          <a key={title} className="tool-card" href={href}><strong>{title}</strong><p>{text}</p><span aria-hidden="true">→</span></a>))}
      </div>
      <p className="explore-all"><a className="btn secondary" href="/tools/">Explore all tools</a></p>
      <p className="trust-row"><span>🔒 Private — no uploads</span><span>⚡ Fast — runs on your device</span><span>✓ Free forever — no watermark</span></p>
    </div></section>
    <section><div className="wrap">
      <h2>Why Pixira</h2>
      <div className="formats">
        <div className="format"><strong>Private</strong><p>Your images never leave your device. No upload server, no stored copies.</p></div>
        <div className="format"><strong>Free</strong><p>No sign-up, no watermark, no per-file paywall for everyday batches.</p></div>
        <div className="format"><strong>Fast</strong><p>Local processing starts instantly and shows size saved as files finish.</p></div>
        <div className="format"><strong>Batch</strong><p>Up to 50 images at once with one ZIP download.</p></div>
      </div>
      <h2>Pixira vs server-upload tools</h2>
      <table className="compare-table"><thead><tr><th></th><th>Pixira</th><th>Typical upload tool</th></tr></thead>
      <tbody><tr><td>Where files go</td><td>Stay on your device</td><td>Uploaded to a server</td></tr>
      <tr><td>Account</td><td>Not required</td><td>Often required for batches</td></tr>
      <tr><td>Watermark</td><td>None</td><td>Sometimes on free plans</td></tr>
      <tr><td>Speed</td><td>No upload wait</td><td>Upload + queue + download</td></tr></tbody></table>
      <h2>Popular tools</h2>
      <ul className="related">{TOOLS.filter(t=>PHASE1_SLUGS.includes(t.slug)).map(t=><li key={t.slug}><a href={t.path}>{t.h1}</a></li>)}</ul>
      <h2>Who uses Pixira</h2>
      <p className="lede">Bloggers shrinking hero images for Core Web Vitals, e-commerce sellers preparing product photos, developers generating favicons and WebP assets, and students or job applicants fitting photos into strict portal size limits.</p>
      <h2>Frequently asked questions</h2>
      {faqs.map(([q,a])=><details key={q} className="faq"><summary>{q}</summary><p>{a}</p></details>)}
    </div></section>
  </>;
}
