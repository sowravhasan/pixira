import Studio from "./studio";
import WebAppSchema from "./webapp-schema";
import { PHASE1_SLUGS, TOOLS } from "../lib/tools";
export const metadata = { alternates: { canonical: "/" }, openGraph: { images: [{ url: "/og/home.png", width: 1200, height: 630 }] }, twitter: { card: "summary_large_image", images: ["/og/home.png"] } };
export default function Home() {
  const faqs = [["Is Pixira really free?","Yes — convert, compress and enhance with batch ZIP download, no sign-up and no watermark."],["Do images leave my device?","No. Processing runs locally in your browser; Pixira has no image upload server."],["Which formats are supported?","PNG, JPG, WebP, GIF, BMP, SVG, AVIF, ICO and HEIC input, with PNG, JPG, WebP, GIF, ICO, BMP, AVIF and SVG-image output."],["Can I compress to an exact KB size?","Yes. Use the 50KB, 100KB or 200KB tools, or set a custom target in Compress."],["Does enhancement invent detail?","No tool can recover detail that was never captured. Pixira upscales with smoothing and sharpening to improve perceived clarity."]];
  const faqLd = { "@context":"https://schema.org","@type":"FAQPage",mainEntity:faqs.map(([q,a])=>({"@type":"Question",name:q,acceptedAnswer:{"@type":"Answer",text:a}})) };
  return <><WebAppSchema />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
    <div className="hero home-hero"><div className="wrap">
      <p className="eyebrow">Sharper images. Smaller files.</p>
      <h1>Free image converter, compressor and <em>background remover online</em></h1>
      <p className="lede">Convert, compress, enhance and cut out backgrounds right in your browser. No uploads, no sign-up, no watermark.</p>
      <div className="hero-actions"><a className="btn" href="#converter">Start with your images</a><a className="btn secondary" href="/remove-background/">Remove background</a><a className="btn secondary" href="/heic-to-jpg/">Convert HEIC to JPG</a></div>
      <ol className="steps"><li><strong>1</strong> Add images</li><li><strong>2</strong> Choose Convert, Compress or Enhance</li><li><strong>3</strong> Download one file or a ZIP</li></ol>
    </div></div>
    <section className="tool-grid-section"><div className="wrap">
      <h2>What do you want to do?</h2>
      <div className="tool-grid">
        {[["Convert","PNG, JPG, WebP, AVIF and more","/?mode=convert#converter"],["Compress","Smaller files, exact KB targets","/?mode=compress#converter"],["Enhance","Upscale 2x and 3x, sharper","/?mode=enhance#converter"],["Remove background","Transparent PNG cutouts, AI on-device","/remove-background/"],["HEIC to JPG","iPhone photos, converted privately","/heic-to-jpg/"],["Favicon","PNG to ICO in every size","/convert/png-to-ico/"],["Resize image","Exact pixel dimensions, batch","/resize-image/"],["Crop image","Square, portrait and widescreen shapes","/crop-image/"],["Rotate image","90, 180 degrees and flip","/rotate-image/"]].map(([title,text,href]) => (
          <a key={title} className={title === "Remove background" ? "tool-card highlight" : "tool-card"} href={href}>
            <strong>{title}</strong><p>{text}</p><span aria-hidden="true">→</span>
          </a>))}
      </div>
    </div></section>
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
      {faqs.map(([q,a])=><details key={q} className="faq"><summary>{q}</summary><p>{a}</p></details>)}
    </div></section>
  </>;
}
