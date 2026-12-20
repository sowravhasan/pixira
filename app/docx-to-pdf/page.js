import DocTool from "../../components/DocTool";
export const metadata = {
  title: { absolute: "DOCX to PDF Converter \u2014 Free & Private | Pixira" },
  description: "Convert a DOCX Word document to PDF free in your browser for sharing and printing. Clean A4 layout, no upload, no sign-up, no watermark.",
  alternates: { canonical: "/docx-to-pdf/" },
  openGraph: { title: "DOCX to PDF Converter \u2014 Free & Private | Pixira", description: "Convert a DOCX Word document to PDF free in your browser for sharing and printing. Clean A4 layout, no upload, no sign-up, no watermark.", url: "https://pixira.pages.dev/docx-to-pdf/", images: [{ url: "/og/docx-to-pdf.png", width: 1200, height: 630, alt: "DOCX to PDF converter online \u2014 Pixira" }] },
  twitter: { card: "summary_large_image", title: "DOCX to PDF Converter \u2014 Free & Private | Pixira", description: "Convert a DOCX Word document to PDF free in your browser for sharing and printing. Clean A4 layout, no upload, no sign-up, no watermark.", images: ["/og/docx-to-pdf.png"] },
};
export default function Page() {
  const faqs = [["Does it keep my Word formatting?", "Paragraphs, text and manual page breaks are preserved in a clean layout; complex formatting is simplified."], ["Can I convert .doc files?", "Only .docx. Open old .doc files in Word or LibreOffice and save as .docx first."], ["Are files uploaded?", "No. Everything runs in your browser."]];
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  const appLd = { "@context": "https://schema.org", "@type": "WebApplication", name: "Pixira \u2014 DOCX to PDF converter online", url: "https://pixira.pages.dev/docx-to-pdf/", applicationCategory: "UtilitiesApplication", operatingSystem: "Any modern browser", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, description: "Convert a DOCX Word document to PDF free in your browser for sharing and printing. Clean A4 layout, no upload, no sign-up, no watermark." };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appLd) }} />
    <div className="hero"><div className="wrap">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <span>DOCX to PDF converter online</span></nav>
      <p className="eyebrow">Pixira · Free · No upload · No sign-up</p>
      <h1>DOCX to PDF converter online</h1>
      <p className="lede">Turn a Word document into a PDF that opens and prints the same everywhere — for CVs, assignments and documents you do not want edited.</p>
      <p className="quick-answer"><strong>Quick answer:</strong> Add your DOCX and download a clean A4 PDF of its text. Conversion runs locally; complex Word layout is simplified to readable paragraphs. English and Bengali (বাংলা) text both render with embedded Unicode fonts.</p>
    </div></div>
    <DocTool mode="docx-to-pdf" />
    <section><div className="wrap prose">
      <h2>How it works</h2>
      <ol><li>Add your .docx file.</li><li>Press Convert to PDF.</li><li>Download the PDF and check pagination before sending.</li><li>For pixel-perfect Word layout, export from Word itself instead.</li></ol>
      <h2>Good to know</h2>
      <p>PDF is the format for final versions: it locks pagination, opens on every device, and is what portals and employers expect. This converter extracts the document text and lays it out cleanly; heavy Word formatting — text boxes, floating images, intricate tables — is simplified. For a CV or assignment with careful design, Word's own Save as PDF preserves more; for quick, private conversion of text documents, this is enough.</p>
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
        <li><a href="/pdf-to-docx/">PDF to DOCX</a></li><li><a href="/text-to-pdf/">Text to PDF</a></li><li><a href="/docx-to-text/">DOCX to text</a></li><li><a href="/image-to-pdf/">Image to PDF</a></li>
      </ul>
    </div></section>
  </>;
}
