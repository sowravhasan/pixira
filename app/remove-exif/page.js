import RemoveExifTool from "../../components/RemoveExifTool";
export const metadata = {
  title: { absolute: "Remove EXIF Metadata from Photos — Free | Pixira" },
  description: "See and remove EXIF metadata — camera, dates and GPS location — from JPG, PNG and WebP photos free in your browser. No upload, same format out.",
  alternates: { canonical: "/remove-exif/" },
  openGraph: { title: "Remove EXIF Metadata from Photos — Free | Pixira", description: "Check and strip camera, date and GPS metadata locally. No upload.", url: "https://pixira.pages.dev/remove-exif/", images: [{ url: "/og/remove-exif.png", width: 1200, height: 630, alt: "Remove EXIF metadata — Pixira" }] },
  twitter: { card: "summary_large_image", title: "Remove EXIF Metadata from Photos — Free | Pixira", description: "Strip EXIF and GPS metadata free in your browser. No upload.", images: ["/og/remove-exif.png"] },
};
export default function Page() {
  const faqs = [
    ["What is EXIF metadata?", "EXIF is information your camera or phone embeds in a photo file: camera make and model, date and time, settings, sometimes software, and — if location was on — GPS coordinates of where the photo was taken. It travels with the file wherever you send the original."],
    ["Does removing EXIF reduce photo quality?", "Pixira re-encodes at high quality (95 percent for JPG/WebP) in the same format and dimensions, so visual quality is effectively unchanged while metadata is stripped. PNG stays lossless."],
    ["Do social networks remove EXIF for me?", "Most large platforms strip metadata from displayed copies, but the original file you send by email, messaging apps in document mode, cloud links or marketplaces can still carry full EXIF including GPS. Removing it yourself is the only guarantee."],
    ["Can I check a photo before sharing it?", "Yes. Add the photo and Pixira lists the metadata it finds — including whether GPS location is present — before you decide to strip it. The check runs locally; the photo is not uploaded."],
    ["Which formats are supported?", "JPG, PNG and WebP, up to 50 files at once, with the clean copies in the same format and a ZIP download for batches."],
  ];
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  const appLd = { "@context": "https://schema.org", "@type": "WebApplication", name: "Pixira — Remove EXIF metadata", url: "https://pixira.pages.dev/remove-exif/", applicationCategory: "MultimediaApplication", operatingSystem: "Any modern browser", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, description: "See and remove EXIF metadata including GPS location from photos, locally in your browser." };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appLd) }} />
    <div className="hero"><div className="wrap">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <span>Remove EXIF metadata</span></nav>
      <p className="eyebrow">Pixira · Free · No upload · No sign-up</p>
      <h1>Remove EXIF metadata from photos online</h1>
      <p className="lede">See what your photo reveals — camera, dates, and whether GPS location is embedded — then download a clean copy with metadata stripped. Same format, same dimensions, processed on your device.</p>
      <p className="quick-answer"><strong>Quick answer:</strong> Add up to 50 JPG, PNG or WebP photos, review the metadata found in each, and download clean copies with EXIF, GPS and comments removed. Nothing is uploaded.</p>
    </div></div>
    <RemoveExifTool />
    <section><div className="wrap prose">
      <h2>How to remove EXIF data</h2>
      <ol>
        <li>Add your photos. Pixira reads their metadata locally and lists what it finds, including GPS presence.</li>
        <li>Press Remove metadata. Each photo is re-encoded in the same format and dimensions, which strips EXIF, GPS, XMP and comments.</li>
        <li>Pixira re-checks the clean copy and reports metadata after removal, so you can verify it worked.</li>
        <li>Download single files or the whole batch as a ZIP, and share the clean copies instead of the originals.</li>
      </ol>
      <h2>Why metadata matters</h2>
      <p>A photo taken at home with location services on can carry coordinates precise enough to identify your house. Sent as an original file — to a marketplace buyer, a forum, a client, or in a messaging app's document mode — that location goes with it. Camera serial data, timestamps and editing-software tags also build a profile across many shared photos.</p>
      <p>Removing metadata is not about hiding wrongdoing; it is the digital equivalent of not handing strangers your address with every picture. Keep your originals with metadata for your own archive, and share cleaned copies publicly. Read more in the guide on <a href="/guides/is-online-image-conversion-safe/">whether online image conversion is safe</a>.</p>
      <h2>Key facts</h2>
      <ul>
        <li>Price: free, no sign-up, no watermark.</li>
        <li>Privacy: metadata is read and removed in your browser; photos are never uploaded.</li>
        <li>Formats: JPG, PNG and WebP in and out, same dimensions.</li>
        <li>Batch: up to 50 files with ZIP download, verified after removal.</li>
      </ul>
      <h2>Frequently asked questions</h2>
      {faqs.map(([q, a]) => <details key={q} className="faq"><summary>{q}</summary><p>{a}</p></details>)}
      <h2>Related tools</h2>
      <ul className="related">
        <li><a href="/guides/is-online-image-conversion-safe/">Is online image conversion safe?</a></li>
        <li><a href="/compress/compress-jpg/">Compress JPG images online</a></li>
        <li><a href="/heic-to-jpg/">Convert HEIC to JPG online</a></li>
        <li><a href="/passport-photo-maker/">Passport photo maker</a></li>
        <li><a href="/remove-background/">Remove background online</a></li>
        <li><a href="/privacy/">Privacy policy</a></li>
      </ul>
    </div></section>
  </>;
}
