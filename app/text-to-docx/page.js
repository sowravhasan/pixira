import DocTool from "../../components/DocTool";
export const metadata = {
  title: { absolute: "Text to DOCX Converter \u2014 Word Document | Pixira" },
  description: "Convert typed or pasted text, or a .txt file, to an editable DOCX Word document free in your browser. No upload, no sign-up.",
  alternates: { canonical: "/text-to-docx/" },
  openGraph: { title: "Text to DOCX Converter \u2014 Word Document | Pixira", description: "Convert typed or pasted text, or a .txt file, to an editable DOCX Word document free in your browser. No upload, no sign-up.", url: "https://pixira.pages.dev/text-to-docx/", images: [{ url: "/og/text-to-docx.png", width: 1200, height: 630, alt: "Text to DOCX converter online \u2014 Pixira" }] },
  twitter: { card: "summary_large_image", title: "Text to DOCX Converter \u2014 Word Document | Pixira", description: "Convert typed or pasted text, or a .txt file, to an editable DOCX Word document free in your browser. No upload, no sign-up.", images: ["/og/text-to-docx.png"] },
};
export default function Page() {
  const faqs = [["Can I convert a .txt file to DOCX?", "Yes, drop the file in and convert; lines become paragraphs."], ["Will it open in Google Docs?", "Yes, DOCX opens in Word, Google Docs and LibreOffice."], ["Is my text uploaded?", "No. The document is created in your browser."]];
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  const appLd = { "@context": "https://schema.org", "@type": "WebApplication", name: "Pixira \u2014 Text to DOCX converter online", url: "https://pixira.pages.dev/text-to-docx/", applicationCategory: "UtilitiesApplication", operatingSystem: "Any modern browser", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, description: "Convert typed or pasted text, or a .txt file, to an editable DOCX Word document free in your browser. No upload, no sign-up." };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appLd) }} />
    <div className="hero"><div className="wrap">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <span>Text to DOCX converter online</span></nav>
      <p className="eyebrow">Pixira · Free · No upload · No sign-up</p>
      <h1>Text to DOCX converter online</h1>
      <p className="lede">Turn plain text into an editable Word document — start a report, assignment or letter in DOCX without opening Word first.</p>
      <p className="quick-answer"><strong>Quick answer:</strong> Type or paste text, or drop a .txt file, and download a DOCX with one paragraph per line. Created locally, ready for Word or Google Docs. English and Bengali text are tagged with matching fonts.</p>
    </div></div>
    <DocTool mode="text-to-docx" />
    <section><div className="wrap prose">
      <h2>How it works</h2>
      <ol><li>Type or paste your text, or drop a .txt file.</li><li>Each line becomes a paragraph in the Word document.</li><li>Press Create DOCX and download it.</li><li>Open in Word, Google Docs or LibreOffice to format.</li></ol>
      <h2>Good to know</h2>
      <p>DOCX is the format collaborators expect: tracked changes, comments and styles all need a real Word document. Converting text this way gives you that starting point from notes, chat logs, AI drafts or .txt archives, with clean paragraphs instead of pasted formatting debris.</p>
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
        <li><a href="/text-to-pdf/">Text to PDF</a></li><li><a href="/docx-to-text/">DOCX to text</a></li><li><a href="/pdf-to-docx/">PDF to DOCX</a></li><li><a href="/docx-to-pdf/">DOCX to PDF</a></li>
      </ul>
    </div></section>
  </>;
}
