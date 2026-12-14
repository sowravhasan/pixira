import Studio from "./studio";
import WebAppSchema from "./webapp-schema";
import { PHASE1_SLUGS, TOOLS } from "../lib/tools";
export const metadata = { alternates: { canonical: "/" } };
export default function Home() {
  const faqs = [["Is Pixira really free?","Yes — convert, compress and enhance with batch ZIP download, no sign-up and no watermark."],["Do images leave my device?","No. Processing runs locally in your browser; Pixira has no image upload server."],["Which formats are supported?","PNG, JPG, WebP, GIF, BMP, SVG, AVIF, ICO and HEIC input, with PNG, JPG, WebP, GIF, ICO, BMP, AVIF and SVG-image output."],["Can I compress to an exact KB size?","Yes. Use the 50KB, 100KB or 200KB tools, or set a custom target in Compress."],["Does enhancement invent detail?","No tool can recover detail that was never captured. Pixira upscales with smoothing and sharpening to improve perceived clarity."]];
  const faqLd = { "@context":"https://schema.org","@type":"FAQPage",mainEntity:faqs.map(([q,a])=>({"@type":"Question",name:q,acceptedAnswer:{"@type":"Answer",text:a}})) };
  return <><WebAppSchema />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
    <div className="hero"><div className="wrap">
      <p className="eyebrow">Pixira · PNG · JPG · WebP · AVIF · HEIC · ICO</p>
      <h1>Sharper images. <em>Smaller files.</em></h1>
      <p className="lede">Convert, compress and enhance images right in your browser. Zero uploads, no sign-up, no watermark — batch processing and ZIP download included.</p>
      <div className="hero-actions"><a className="btn" href="#converter">Start with your images</a><a className="btn secondary" href="/heic-to-jpg/">Convert HEIC to JPG</a></div>
      <ol className="steps"><li><strong>1</strong> Add images</li><li><strong>2</strong> Choose Convert, Compress or Enhance</li><li><strong>3</strong> Download one file or a ZIP</li></ol>
    </div></div>
    <Studio />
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
      {faqs.map(([q,a])=><div key={q}><h3>{q}</h3><p>{a}</p></div>)}
    </div></section>
  </>;
}
