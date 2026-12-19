import DocTool from "../../components/DocTool";
export const metadata = {
  title: { absolute: "Image to PDF Converter \u2014 Free & Private | Pixira" },
  description: "Convert JPG, PNG and WebP images to one PDF free in your browser. One image per page, A4, Letter or fit-to-image. No upload, no sign-up.",
  alternates: { canonical: "/image-to-pdf/" },
  openGraph: { title: "Image to PDF Converter \u2014 Free & Private | Pixira", description: "Convert JPG, PNG and WebP images to one PDF free in your browser. One image per page, A4, Letter or fit-to-image. No upload, no sign-up.", url: "https://pixira.pages.dev/image-to-pdf/", images: [{ url: "/og/image-to-pdf.png", width: 1200, height: 630, alt: "Image to PDF converter online \u2014 Pixira" }] },
  twitter: { card: "summary_large_image", title: "Image to PDF Converter \u2014 Free & Private | Pixira", description: "Convert JPG, PNG and WebP images to one PDF free in your browser. One image per page, A4, Letter or fit-to-image. No upload, no sign-up.", images: ["/og/image-to-pdf.png"] },
};
export default function Page() {
  const faqs = [["Can I combine several images into one PDF?", "Yes, up to 50 images, one per page, in the order you arrange them."], ["Which page size should I choose?", "A4 for most of the world, US Letter for North America, Fit to image when the photo shape must not change."], ["Are my images uploaded?", "No. The PDF is built locally in your browser."]];
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  const appLd = { "@context": "https://schema.org", "@type": "WebApplication", name: "Pixira \u2014 Image to PDF converter online", url: "https://pixira.pages.dev/image-to-pdf/", applicationCategory: "UtilitiesApplication", operatingSystem: "Any modern browser", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, description: "Convert JPG, PNG and WebP images to one PDF free in your browser. One image per page, A4, Letter or fit-to-image. No upload, no sign-up." };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appLd) }} />
    <div className="hero"><div className="wrap">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <span>Image to PDF converter online</span></nav>
      <p className="eyebrow">Pixira · Free · No upload · No sign-up</p>
      <h1>Image to PDF converter online</h1>
      <p className="lede">Combine photos, scans and screenshots into a single PDF — one image per page, in the order you choose. Assignment pages, ID copies and receipts become one tidy file instead of a camera-roll dump.</p>
      <p className="quick-answer"><strong>Quick answer:</strong> Add up to 50 images, order them with the arrows, pick A4, US Letter or fit-to-image pages, and download one PDF. Files never leave your device.</p>
    </div></div>
    <DocTool mode="image-to-pdf" />
    <section><div className="wrap prose">
      <h2>How it works</h2>
      <ol><li>Add your JPG, PNG or WebP images — phone photos of documents work well.</li><li>Reorder them with the up/down arrows so pages read in sequence.</li><li>Choose A4 or US Letter for printing and portals, or Fit to image to keep each photo's exact shape.</li><li>Press Create PDF and download the combined file.</li></ol>
      <h2>Good to know</h2>
      <p>Portals, universities and offices ask for PDF because it prints identically everywhere and keeps pages in order. Photographing each page and combining them here is faster than a scanner for most paperwork. For sharp document photos, fill the frame, avoid shadows, and keep the page flat; the PDF keeps your image quality at high JPEG settings.</p>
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
        <li><a href="/pdf-to-image/">PDF to image</a></li><li><a href="/compress/image-to-100kb/">Compress image to 100KB</a></li><li><a href="/passport-photo-maker/">Passport photo maker</a></li><li><a href="/resize-image/">Resize image</a></li>
      </ul>
    </div></section>
  </>;
}
