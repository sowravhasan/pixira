import DocTool from "../../components/DocTool";
export const metadata = {
  title: { absolute: "Text to PDF Converter \u2014 Free & Private | Pixira" },
  description: "Convert typed or pasted text, or a .txt file, to a clean A4 or Letter PDF free in your browser. No upload, no sign-up, no watermark.",
  alternates: { canonical: "/text-to-pdf/" },
  openGraph: { title: "Text to PDF Converter \u2014 Free & Private | Pixira", description: "Convert typed or pasted text, or a .txt file, to a clean A4 or Letter PDF free in your browser. No upload, no sign-up, no watermark.", url: "https://pixira.pages.dev/text-to-pdf/", images: [{ url: "/og/text-to-pdf.png", width: 1200, height: 630, alt: "Text to PDF converter online \u2014 Pixira" }] },
  twitter: { card: "summary_large_image", title: "Text to PDF Converter \u2014 Free & Private | Pixira", description: "Convert typed or pasted text, or a .txt file, to a clean A4 or Letter PDF free in your browser. No upload, no sign-up, no watermark.", images: ["/og/text-to-pdf.png"] },
};
export default function Page() {
  const faqs = [["Can I convert a .txt file to PDF?", "Yes, drop the file in and its text loads into the box, ready to convert."], ["How long can the text be?", "As long as you need; pages are added automatically."], ["Is my text uploaded?", "No. The PDF is generated in your browser."]];
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  const appLd = { "@context": "https://schema.org", "@type": "WebApplication", name: "Pixira \u2014 Text to PDF converter online", url: "https://pixira.pages.dev/text-to-pdf/", applicationCategory: "UtilitiesApplication", operatingSystem: "Any modern browser", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, description: "Convert typed or pasted text, or a .txt file, to a clean A4 or Letter PDF free in your browser. No upload, no sign-up, no watermark." };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appLd) }} />
    <div className="hero"><div className="wrap">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <span>Text to PDF converter online</span></nav>
      <p className="eyebrow">Pixira · Free · No upload · No sign-up</p>
      <h1>Text to PDF converter online</h1>
      <p className="lede">Turn plain text into a tidy, shareable PDF — notes, letters, lists and drafts become a document that prints and opens everywhere.</p>
      <p className="quick-answer"><strong>Quick answer:</strong> Type or paste text, or drop a .txt file, choose A4 or US Letter, and download the PDF. Created locally in your browser.</p>
    </div></div>
    <DocTool mode="text-to-pdf" />
    <section><div className="wrap prose">
      <h2>How it works</h2>
      <ol><li>Type or paste your text, or drop a .txt file to load it.</li><li>Choose A4 or US Letter page size.</li><li>Press Create PDF; long text flows onto as many pages as needed.</li><li>Download and share the PDF.</li></ol>
      <h2>Good to know</h2>
      <p>A PDF of your text keeps line breaks and pagination identical on every device, which plain .txt files do not. The layout is a clean single column in a readable size — ideal for notes and letters. Bengali, Hindi (Devanagari) and Arabic text are supported with embedded Unicode fonts; other scripts may not render correctly yet.</p>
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
        <li><a href="/text-to-docx/">Text to DOCX</a></li><li><a href="/pdf-to-text/">PDF to text</a></li><li><a href="/docx-to-pdf/">DOCX to PDF</a></li><li><a href="/image-to-pdf/">Image to PDF</a></li>
      </ul>
    </div></section>
  </>;
}
