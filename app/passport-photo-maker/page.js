import PassportTool from "../../components/PassportTool";
export const metadata = {
  title: { absolute: "Passport Photo Maker Online — Free | Pixira" },
  description: "Make passport-size photos free in your browser: 35×45mm, 2×2in and more, white background, printable 4×6 sheet, exact-KB output. No upload.",
  alternates: { canonical: "/passport-photo-maker/" },
  openGraph: { title: "Passport Photo Maker Online — Free | Pixira", description: "Passport-size photos with white background and printable sheet, free in your browser. No upload.", url: "https://pixira.pages.dev/passport-photo-maker/", images: [{ url: "/og/passport-photo-maker.png", width: 1200, height: 630, alt: "Passport photo maker — Pixira" }] },
  twitter: { card: "summary_large_image", title: "Passport Photo Maker Online — Free | Pixira", description: "Passport-size photos free in your browser. No upload.", images: ["/og/passport-photo-maker.png"] },
};
export default function Page() {
  const faqs = [
    ["What size is a passport photo?", "It depends on the country: 35×45mm for the UK, EU, India and Schengen visas; 2×2 inches for the USA; 40×50mm for Bangladesh and many job/exam portals; 33×48mm for China; 50×70mm for Canada. Pixira has presets for all of these at 300 DPI. Always check your authority's exact specification before submitting."],
    ["Can I make a passport photo with a white background at home?", "Yes. Add a clear front-facing photo, choose the white background option, and Pixira's on-device AI removes the original background and fills white. Your photo is never uploaded."],
    ["How do I print passport photos?", "Create the photo, then press Make printable 4×6 sheet. Pixira tiles as many copies as fit on a standard 4×6 inch photo print with cutting gaps. Print at 100 percent scale, not fit-to-page."],
    ["Can I compress the passport photo to 100KB for a portal?", "Yes. Set a target size in KB before creating the photo and Pixira searches quality settings to land at or under it. The same works for 50KB and 200KB limits."],
    ["Are my photos uploaded?", "No. Framing, background removal and compression all run locally in your browser. Identity photos are exactly the files that should never be uploaded to a stranger's server."],
  ];
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  const appLd = { "@context": "https://schema.org", "@type": "WebApplication", name: "Pixira — Passport photo maker", url: "https://pixira.pages.dev/passport-photo-maker/", applicationCategory: "MultimediaApplication", operatingSystem: "Any modern browser", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, description: "Make passport-size photos free in your browser with white background, printable sheet and exact-KB output." };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appLd) }} />
    <div className="hero"><div className="wrap">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <span>Passport photo maker</span></nav>
      <p className="eyebrow">Pixira · Free · No upload · No sign-up</p>
      <h1>Passport photo maker online</h1>
      <p className="lede">Turn a phone photo into a correctly sized passport or ID photo — 35×45mm, 2×2in, 40×50mm and more — with a clean white background, printable sheet and exact-KB output for portals. Free, in your browser.</p>
      <p className="quick-answer"><strong>Quick answer:</strong> Add a front-facing photo, pick your country size, position your face in the guide, choose a white background, and download a 300 DPI JPG — or a printable 4×6 sheet of copies. Nothing is uploaded.</p>
    </div></div>
    <PassportTool />
    <section><div className="wrap prose">
      <h2>How to make a passport photo</h2>
      <ol>
        <li>Take or choose a clear, front-facing photo in good, even light, with a neutral expression and no shadows on your face.</li>
        <li>Pick the size your authority requires — 35×45mm (UK, EU, India), 2×2in (USA), 40×50mm (Bangladesh and many portals), 33×48mm (China) or 50×70mm (Canada).</li>
        <li>Use zoom and position so your face sits inside the dashed guide with headroom above and shoulders below.</li>
        <li>Choose a white or light background. Pixira removes the original background with an AI model that runs on your device, then fills the colour you picked.</li>
        <li>Download the single JPG, set a target KB if a portal demands one, or make a printable 4×6 sheet and print it at 100 percent scale.</li>
      </ol>
      <h2>Getting accepted first time</h2>
      <p>Most rejections are not about size. Glasses glare, shadows behind the head, a tilted face, hair covering the eyes and busy backgrounds cause more failures than pixels do. Stand facing a window, keep the camera at eye level, and leave a little space above your head. If the background removal edge looks rough around hair, retake against a plain wall — even a kept original plain background beats a messy cut-out.</p>
      <p>Requirements differ by country and change over time, and some authorities (notably US passports) have strict rules about home-printed photos and digital edits. Pixira gives you the correct dimensions, background and file size; the final check against your authority's current specification is yours. For a strict file-size limit after sizing, the <a href="/compress/image-to-100kb/">image to 100KB</a> tool does the same target search on any image.</p>
      <h2>Key facts</h2>
      <ul>
        <li>Price: free, no sign-up, no watermark.</li>
        <li>Privacy: your photo is processed in your browser and never uploaded.</li>
        <li>Sizes: 35×45mm, 2×2in, 40×50mm, 33×48mm, 50×70mm at 300 DPI.</li>
        <li>Output: JPG, optional exact-KB target, printable 4×6 inch sheet.</li>
      </ul>
      <h2>Frequently asked questions</h2>
      {faqs.map(([q, a]) => <details key={q} className="faq"><summary>{q}</summary><p>{a}</p></details>)}
      <h2>Related tools</h2>
      <ul className="related">
        <li><a href="/compress/image-to-100kb/">Compress image to 100KB</a></li>
        <li><a href="/remove-background/">Remove background online</a></li>
        <li><a href="/add-background/">Add background colour online</a></li>
        <li><a href="/crop-image/">Crop image online</a></li>
        <li><a href="/resize-image/">Resize image online</a></li>
        <li><a href="/remove-exif/">Remove EXIF metadata online</a></li>
      </ul>
    </div></section>
  </>;
}
