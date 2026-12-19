import DocTool from "../../components/DocTool";
export const metadata = {
  title: { absolute: "PDF to DOCX Converter \u2014 Editable Word | Pixira" },
  description: "Convert PDF to an editable DOCX Word document free in your browser. Text extracted locally into clean paragraphs. No upload, no sign-up.",
  alternates: { canonical: "/pdf-to-docx/" },
  openGraph: { title: "PDF to DOCX Converter \u2014 Editable Word | Pixira", description: "Convert PDF to an editable DOCX Word document free in your browser. Text extracted locally into clean paragraphs. No upload, no sign-up.", url: "https://pixira.pages.dev/pdf-to-docx/", images: [{ url: "/og/pdf-to-docx.png", width: 1200, height: 630, alt: "PDF to DOCX converter online \u2014 Pixira" }] },
  twitter: { card: "summary_large_image", title: "PDF to DOCX Converter \u2014 Editable Word | Pixira", description: "Convert PDF to an editable DOCX Word document free in your browser. Text extracted locally into clean paragraphs. No upload, no sign-up.", images: ["/og/pdf-to-docx.png"] },
};
export default function Page() {
  const faqs = [["Will the DOCX look exactly like the PDF?", "No. Text is preserved in clean paragraphs; complex layout, tables and images are simplified."], ["Why is my DOCX empty?", "The PDF is probably scanned images with no embedded text. Convert pages to images instead."], ["Are my documents uploaded?", "No. Extraction and DOCX creation happen in your browser."]];
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  const appLd = { "@context": "https://schema.org", "@type": "WebApplication", name: "Pixira \u2014 PDF to DOCX converter online", url: "https://pixira.pages.dev/pdf-to-docx/", applicationCategory: "UtilitiesApplication", operatingSystem: "Any modern browser", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, description: "Convert PDF to an editable DOCX Word document free in your browser. Text extracted locally into clean paragraphs. No upload, no sign-up." };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appLd) }} />
    <div className="hero"><div className="wrap">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <span>PDF to DOCX converter online</span></nav>
      <p className="eyebrow">Pixira · Free · No upload · No sign-up</p>
      <h1>PDF to DOCX converter online</h1>
      <p className="lede">Get the words out of a PDF and into an editable Word document — for updating old reports, reusing contract text, or fixing a document whose source file is lost.</p>
      <p className="quick-answer"><strong>Quick answer:</strong> Add a PDF and download a DOCX with its text in clean, editable paragraphs. Extraction runs on your device; scanned-image PDFs have no text to extract. English and Bengali text keep their fonts in the DOCX.</p>
    </div></div>
    <DocTool mode="pdf-to-docx" />
    <section><div className="wrap prose">
      <h2>How it works</h2>
      <ol><li>Add your PDF file.</li><li>Press Convert to DOCX. Text is extracted page by page in reading order.</li><li>Open the DOCX in Word, Google Docs or LibreOffice and reformat as needed.</li><li>Download and edit — headings, tables and images need manual rebuilding.</li></ol>
      <h2>Good to know</h2>
      <p>Honest limits: this converts text, not layout. Multi-column pages, tables and forms come out as flowing paragraphs in reading order, and scanned PDFs contain only pictures of text, so nothing can be extracted without OCR. For born-digital PDFs — reports, ebooks, exported documents — the text is accurate and immediately editable, which is usually the point.</p>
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
        <li><a href="/pdf-to-text/">PDF to text</a></li><li><a href="/docx-to-pdf/">DOCX to PDF</a></li><li><a href="/text-to-docx/">Text to DOCX</a></li><li><a href="/pdf-to-image/">PDF to image</a></li>
      </ul>
    </div></section>
  </>;
}
