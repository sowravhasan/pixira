import DocTool from "../../components/DocTool";
export const metadata = {
  title: { absolute: "DOCX to Text Converter \u2014 Extract Text | Pixira" },
  description: "Extract plain text from a DOCX Word document free in your browser, with .txt download. No upload, no sign-up, no watermark.",
  alternates: { canonical: "/docx-to-text/" },
  openGraph: { title: "DOCX to Text Converter \u2014 Extract Text | Pixira", description: "Extract plain text from a DOCX Word document free in your browser, with .txt download. No upload, no sign-up, no watermark.", url: "https://pixira.pages.dev/docx-to-text/", images: [{ url: "/og/docx-to-text.png", width: 1200, height: 630, alt: "DOCX to text converter online \u2014 Pixira" }] },
  twitter: { card: "summary_large_image", title: "DOCX to Text Converter \u2014 Extract Text | Pixira", description: "Extract plain text from a DOCX Word document free in your browser, with .txt download. No upload, no sign-up, no watermark.", images: ["/og/docx-to-text.png"] },
};
export default function Page() {
  const faqs = [["Can I convert .doc to text?", "Only .docx directly. Open .doc in Word or LibreOffice and save as .docx first."], ["Are tables included?", "Table cell text is included in reading order, without the grid."], ["Is my document uploaded?", "No. Extraction is local to your browser."]];
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  const appLd = { "@context": "https://schema.org", "@type": "WebApplication", name: "Pixira \u2014 DOCX to text converter online", url: "https://pixira.pages.dev/docx-to-text/", applicationCategory: "UtilitiesApplication", operatingSystem: "Any modern browser", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, description: "Extract plain text from a DOCX Word document free in your browser, with .txt download. No upload, no sign-up, no watermark." };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appLd) }} />
    <div className="hero"><div className="wrap">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <span>DOCX to text converter online</span></nav>
      <p className="eyebrow">Pixira · Free · No upload · No sign-up</p>
      <h1>DOCX to text converter online</h1>
      <p className="lede">Get clean plain text out of a Word document — for pasting into forms, emails, code, or AI tools without formatting debris.</p>
      <p className="quick-answer"><strong>Quick answer:</strong> Add a DOCX, read the extracted text, copy it or download a .txt file. Extraction runs on your device.</p>
    </div></div>
    <DocTool mode="docx-to-text" />
    <section><div className="wrap prose">
      <h2>How it works</h2>
      <ol><li>Add your .docx file.</li><li>Press Extract text.</li><li>Copy from the box or download the .txt file.</li><li>Formatting, images and tables are reduced to their text.</li></ol>
      <h2>Good to know</h2>
      <p>Plain text strips away fonts, colours and layout, leaving exactly the words — what you want for form fields, plain-text email, datasets and prompts. Paragraph breaks are preserved so the structure stays readable. Only .docx is supported; save old .doc files as .docx first.</p>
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
        <li><a href="/pdf-to-text/">PDF to text</a></li><li><a href="/text-to-docx/">Text to DOCX</a></li><li><a href="/docx-to-pdf/">DOCX to PDF</a></li><li><a href="/pdf-to-docx/">PDF to DOCX</a></li>
      </ul>
    </div></section>
  </>;
}
