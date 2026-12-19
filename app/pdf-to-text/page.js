import DocTool from "../../components/DocTool";
export const metadata = {
  title: { absolute: "PDF to Text Converter \u2014 Extract Text | Pixira" },
  description: "Extract plain text from a PDF free in your browser, page by page, with .txt download. No upload, no sign-up. Works on born-digital PDFs.",
  alternates: { canonical: "/pdf-to-text/" },
  openGraph: { title: "PDF to Text Converter \u2014 Extract Text | Pixira", description: "Extract plain text from a PDF free in your browser, page by page, with .txt download. No upload, no sign-up. Works on born-digital PDFs.", url: "https://pixira.pages.dev/pdf-to-text/", images: [{ url: "/og/pdf-to-text.png", width: 1200, height: 630, alt: "PDF to text converter online \u2014 Pixira" }] },
  twitter: { card: "summary_large_image", title: "PDF to Text Converter \u2014 Extract Text | Pixira", description: "Extract plain text from a PDF free in your browser, page by page, with .txt download. No upload, no sign-up. Works on born-digital PDFs.", images: ["/og/pdf-to-text.png"] },
};
export default function Page() {
  const faqs = [["Why is the extracted text empty?", "The PDF is scanned images rather than embedded text, so there is nothing to extract without OCR."], ["Does it keep page order?", "Yes, text is extracted page by page in reading order."], ["Is my PDF uploaded?", "No. Extraction runs entirely in your browser."]];
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  const appLd = { "@context": "https://schema.org", "@type": "WebApplication", name: "Pixira \u2014 PDF to text converter online", url: "https://pixira.pages.dev/pdf-to-text/", applicationCategory: "UtilitiesApplication", operatingSystem: "Any modern browser", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, description: "Extract plain text from a PDF free in your browser, page by page, with .txt download. No upload, no sign-up. Works on born-digital PDFs." };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appLd) }} />
    <div className="hero"><div className="wrap">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <span>PDF to text converter online</span></nav>
      <p className="eyebrow">Pixira · Free · No upload · No sign-up</p>
      <h1>PDF to text converter online</h1>
      <p className="lede">Pull the plain text out of a PDF — for quoting, searching, feeding notes or AI tools, or rescuing content from a document you cannot edit.</p>
      <p className="quick-answer"><strong>Quick answer:</strong> Add a PDF, read the extracted text in the box, copy it or download a .txt file. Extraction is local; scanned PDFs contain no text to extract.</p>
    </div></div>
    <DocTool mode="pdf-to-text" />
    <section><div className="wrap prose">
      <h2>How it works</h2>
      <ol><li>Add your PDF file.</li><li>Press Extract text; pages are processed in order.</li><li>Copy the text from the box, or download it as a .txt file.</li><li>If the result is empty, the PDF is scanned images — use PDF to image.</li></ol>
      <h2>Good to know</h2>
      <p>Plain text is the most reusable form of a document: it pastes anywhere, searches instantly, and feeds summarizers and translation tools without formatting noise. Line breaks follow the PDF's own layout, so hyphenated words and columns may need a quick tidy. Password-protected PDFs must be unlocked first.</p>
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
        <li><a href="/pdf-to-docx/">PDF to DOCX</a></li><li><a href="/docx-to-text/">DOCX to text</a></li><li><a href="/text-to-pdf/">Text to PDF</a></li><li><a href="/pdf-to-image/">PDF to image</a></li>
      </ul>
    </div></section>
  </>;
}
