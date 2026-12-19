import DocTool from "../../components/DocTool";
export const metadata = {
  title: { absolute: "PDF to Image Converter \u2014 PNG/JPG | Pixira" },
  description: "Convert PDF pages to PNG or JPG images free in your browser, up to print resolution, with ZIP download. No upload, no sign-up, no watermark.",
  alternates: { canonical: "/pdf-to-image/" },
  openGraph: { title: "PDF to Image Converter \u2014 PNG/JPG | Pixira", description: "Convert PDF pages to PNG or JPG images free in your browser, up to print resolution, with ZIP download. No upload, no sign-up, no watermark.", url: "https://pixira.pages.dev/pdf-to-image/", images: [{ url: "/og/pdf-to-image.png", width: 1200, height: 630, alt: "PDF to image converter online \u2014 Pixira" }] },
  twitter: { card: "summary_large_image", title: "PDF to Image Converter \u2014 PNG/JPG | Pixira", description: "Convert PDF pages to PNG or JPG images free in your browser, up to print resolution, with ZIP download. No upload, no sign-up, no watermark.", images: ["/og/pdf-to-image.png"] },
};
export default function Page() {
  const faqs = [["Can I convert a scanned PDF to images?", "Yes. Each scanned page becomes an image exactly as it appears."], ["PNG or JPG for PDF pages?", "PNG keeps text and line art sharp; JPG is smaller for photographic pages."], ["Is there a page limit?", "No fixed limit, but very long PDFs take time and memory on phones. Split huge files first if needed."]];
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  const appLd = { "@context": "https://schema.org", "@type": "WebApplication", name: "Pixira \u2014 PDF to image converter online", url: "https://pixira.pages.dev/pdf-to-image/", applicationCategory: "UtilitiesApplication", operatingSystem: "Any modern browser", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, description: "Convert PDF pages to PNG or JPG images free in your browser, up to print resolution, with ZIP download. No upload, no sign-up, no watermark." };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appLd) }} />
    <div className="hero"><div className="wrap">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <span>PDF to image converter online</span></nav>
      <p className="eyebrow">Pixira · Free · No upload · No sign-up</p>
      <h1>PDF to image converter online</h1>
      <p className="lede">Turn every PDF page into a PNG or JPG image — for slides, social posts, thumbnails, or systems that reject PDF. Rendered locally at up to print resolution.</p>
      <p className="quick-answer"><strong>Quick answer:</strong> Add a PDF, choose PNG or JPG and resolution, and download each page as an image or all pages as one ZIP. Nothing is uploaded.</p>
    </div></div>
    <DocTool mode="pdf-to-image" />
    <section><div className="wrap prose">
      <h2>How it works</h2>
      <ol><li>Add your PDF file.</li><li>Choose PNG for sharp text and graphics, JPG for smaller photo-heavy pages.</li><li>Pick a resolution: standard for web, high for slides, print for paper.</li><li>Convert, then download pages individually or as a ZIP.</li></ol>
      <h2>Good to know</h2>
      <p>Resolution decides whether text stays crisp. Standard 72 DPI suits quick previews; high 144 DPI covers presentations and social posts; print 216 DPI keeps A4 pages sharp on paper but makes larger files. Scanned PDFs become images of scans — this tool cannot add text that was never there; for extractable text use PDF to text.</p>
      <h2>Key facts</h2>
      <ul>
        <li>Price: free, no sign-up, no watermark.</li>
        <li>Privacy: files are processed in your browser and never uploaded.</li>
        <li>One job only: this page does exactly what its name says.</li>
      </ul>
      <h2>Frequently asked questions</h2>
      {faqs.map(([q, a]) => <details key={q} className="faq"><summary>{q}</summary><p>{a}</p></details>)}
      <h2>Related tools</h2>
      <ul className="related">
        <li><a href="/image-to-pdf/">Image to PDF</a></li><li><a href="/pdf-to-text/">PDF to text</a></li><li><a href="/compress/compress-jpg/">Compress JPG</a></li><li><a href="/crop-image/">Crop image</a></li>
      </ul>
    </div></section>
  </>;
}
