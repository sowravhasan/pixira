import DocTool from "../../components/DocTool";
export const metadata = {
  title: { absolute: "DOCX to Image Converter — PNG/JPG | Pixira" },
  description: "Convert a DOCX Word document to PNG or JPG page images free in your browser. English and Bengali text supported. No upload, no sign-up.",
  alternates: { canonical: "/docx-to-image/" },
  openGraph: { title: "DOCX to Image Converter — PNG/JPG | Pixira", description: "Word document pages as PNG/JPG images, English and Bengali supported, free in your browser.", url: "https://pixira.pages.dev/docx-to-image/", images: [{ url: "/og/docx-to-image.png", width: 1200, height: 630, alt: "DOCX to image converter — Pixira" }] },
  twitter: { card: "summary_large_image", title: "DOCX to Image Converter — PNG/JPG | Pixira", description: "Convert DOCX pages to images free in your browser. No upload.", images: ["/og/docx-to-image.png"] },
};
export default function Page() {
  const faqs = [
    ["Does Bengali text render correctly?", "Yes. Pixira loads Bengali and English fonts explicitly before rendering, so mixed বাংলা and English documents shape correctly in the page images."],
    ["PNG or JPG for document pages?", "PNG keeps text sharpest; JPG is smaller for sharing. Both are A4 page size at 1240 × 1754 pixels."],
    ["Will layout match Word exactly?", "Text is laid out in clean A4 pages and manual page breaks start a new page image; complex Word formatting, floating images and intricate tables are simplified."],
    ["Is my document uploaded?", "No. Extraction and rendering happen in your browser."],
  ];
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  const appLd = { "@context": "https://schema.org", "@type": "WebApplication", name: "Pixira — DOCX to image converter", url: "https://pixira.pages.dev/docx-to-image/", applicationCategory: "UtilitiesApplication", operatingSystem: "Any modern browser", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, description: "Convert a DOCX Word document to PNG or JPG page images, English and Bengali supported." };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appLd) }} />
    <div className="hero"><div className="wrap">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <span>DOCX to image converter</span></nav>
      <p className="eyebrow">Pixira · Free · No upload · No sign-up</p>
      <h1>DOCX to image converter online</h1>
      <p className="lede">Turn a Word document into A4 page images for sharing where DOCX is rejected — slides, social posts, previews. English and Bengali (বাংলা) text both render correctly.</p>
      <p className="quick-answer"><strong>Quick answer:</strong> Add a DOCX, choose PNG or JPG, and download each page as a 1240 × 1754 image, or all pages as one ZIP. Nothing is uploaded.</p>
    </div></div>
    <DocTool mode="docx-to-image" />
    <section><div className="wrap prose">
      <h2>How it works</h2>
      <ol>
        <li>Add your .docx file.</li>
        <li>Choose PNG for sharp text or JPG for smaller files.</li>
        <li>Press Convert pages to images. English and Bengali fonts are loaded before rendering.</li>
        <li>Download pages individually or as a ZIP.</li>
      </ol>
      <h2>Good to know</h2>
      <p>Page images are the safest way to share a document's content where files are blocked or formatting would break: the reader sees exactly the page you made. Pixira lays the document text out on clean A4 pages with proper Bengali shaping, so conjuncts and vowel signs stay intact — the usual failure of quick converters. Heavy Word design is simplified; for pixel-perfect pages, convert DOCX to PDF in Word first, then use PDF to image.</p>
      <h2>Key facts</h2>
      <ul>
        <li>Price: free, no sign-up, no watermark.</li>
        <li>Privacy: files are processed in your browser and never uploaded.</li>
        <li>Languages: English and Bengali fonts embedded; Hindi and Arabic also loaded.</li>
        <li>Output: A4 PNG or JPG, 1240 × 1754px per page.</li>
      </ul>
      <h2>Frequently asked questions</h2>
      {faqs.map(([q, a]) => <details key={q} className="faq"><summary>{q}</summary><p>{a}</p></details>)}
      <h2>Related tools</h2>
      <ul className="related">
        <li><a href="/docx-to-pdf/">DOCX to PDF</a></li>
        <li><a href="/pdf-to-image/">PDF to image</a></li>
        <li><a href="/image-to-pdf/">Image to PDF</a></li>
        <li><a href="/docx-to-text/">DOCX to text</a></li>
      </ul>
    </div></section>
  </>;
}
