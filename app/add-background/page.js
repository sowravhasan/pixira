import AddBackgroundTool from "../../components/AddBackgroundTool";
export const metadata = {
  title: { absolute: "Add Background Colour to Image — Free | Pixira" },
  description: "Add a white, custom or gradient background to a transparent PNG free in your browser. Remove the original background first if needed. No upload.",
  alternates: { canonical: "/add-background/" },
  openGraph: { title: "Add Background Colour to Image — Free | Pixira", description: "White, custom or gradient backgrounds for product and profile photos, free in your browser.", url: "https://pixira.pages.dev/add-background/", images: [{ url: "/og/add-background.png", width: 1200, height: 630, alt: "Add background colour — Pixira" }] },
  twitter: { card: "summary_large_image", title: "Add Background Colour to Image — Free | Pixira", description: "Add white or custom backgrounds free in your browser. No upload.", images: ["/og/add-background.png"] },
};
export default function Page() {
  const faqs = [
    ["How do I add a white background to a product photo?", "Add the photo, tick Remove original background first, keep White selected, and press Add background. Pixira cuts out the product with an on-device AI model and places it on clean white, ready for marketplace listings."],
    ["Can I add a background to a transparent PNG?", "Yes — that is the main job of this page. Add the transparent PNG, pick a solid colour or gradient, and download JPG or PNG. No background removal step is needed."],
    ["Which background colour is best for e-commerce?", "Pure white is required by Amazon and preferred by most marketplaces. Light grey or a soft brand colour suits social posts and profile photos where pure white looks stark."],
    ["Is my image uploaded?", "No. Compositing and optional background removal run locally in your browser."],
  ];
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  const appLd = { "@context": "https://schema.org", "@type": "WebApplication", name: "Pixira — Add background colour", url: "https://pixira.pages.dev/add-background/", applicationCategory: "MultimediaApplication", operatingSystem: "Any modern browser", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, description: "Add a white, custom or gradient background to a transparent image free in your browser." };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appLd) }} />
    <div className="hero"><div className="wrap">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <span>Add background colour</span></nav>
      <p className="eyebrow">Pixira · Free · No upload · No sign-up</p>
      <h1>Add background colour to an image online</h1>
      <p className="lede">Put a transparent cut-out on white, a brand colour or a soft gradient — for product listings, profile photos and presentations. Still have the original background? Remove it first with on-device AI, in the same step.</p>
      <p className="quick-answer"><strong>Quick answer:</strong> Add a transparent PNG (or tick remove-background-first for a normal photo), pick a colour, and download JPG or PNG. Free, no upload, no watermark.</p>
    </div></div>
    <AddBackgroundTool />
    <section><div className="wrap prose">
      <h2>How to add a background colour</h2>
      <ol>
        <li>Add a transparent PNG — for example one you made with the <a href="/remove-background/">background remover</a> — or a normal photo.</li>
        <li>If the photo still has its original background, tick Remove original background first.</li>
        <li>Pick white, a preset, a custom colour, or a two-colour gradient.</li>
        <li>Press Add background and download as JPG for listings and sharing, or PNG for lossless quality.</li>
      </ol>
      <h2>Choosing a background that works</h2>
      <p>Marketplaces reward consistency: the same white or light background across every listing looks professional and keeps the product as the only subject. For profile photos, a soft solid colour separates you from busy feeds better than a room corner does. Gradients suit social graphics and presentation slides; keep them subtle and make sure text placed over them stays readable.</p>
      <p>Edge quality decides whether the result looks edited. Hair, glass and fuzzy product edges are hardest for any cut-out; a background colour close in brightness to the original scene hides minor edge imperfections better than stark black or saturated colours.</p>
      <h2>Key facts</h2>
      <ul>
        <li>Price: free, no sign-up, no watermark.</li>
        <li>Privacy: files are processed in your browser and never uploaded.</li>
        <li>Backgrounds: white, black, presets, any custom colour, or gradient.</li>
        <li>Output: JPG or PNG at the original dimensions.</li>
      </ul>
      <h2>Frequently asked questions</h2>
      {faqs.map(([q, a]) => <details key={q} className="faq"><summary>{q}</summary><p>{a}</p></details>)}
      <h2>Related tools</h2>
      <ul className="related">
        <li><a href="/remove-background/">Remove background online</a></li>
        <li><a href="/passport-photo-maker/">Passport photo maker</a></li>
        <li><a href="/convert/png-to-jpg/">Convert PNG to JPG online</a></li>
        <li><a href="/crop-image/">Crop image online</a></li>
        <li><a href="/resize-image/">Resize image online</a></li>
        <li><a href="/enhance/image-enhancer/">Enhance images online</a></li>
      </ul>
    </div></section>
  </>;
}
