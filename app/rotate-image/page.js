import TransformTool from "../../components/TransformTool";
export const metadata = {
  title: { absolute: "Rotate Image Online — Free & Private | Pixira" },
  description: "Rotate and flip images free in your browser: 90, 180 degrees, mirror horizontal or vertical. No uploads, no sign-up.",
  alternates: { canonical: "/rotate-image/" },
  openGraph: { title: "Rotate Image Online — Free & Private | Pixira", description: "Rotate and flip images free in your browser: 90, 180 degrees, mirror horizontal or vertical. No uploads, no sign-up.", url: "https://pixira.pages.dev/rotate-image/", images: [{ url: "/og/rotate-image.png", width: 1200, height: 630, alt: "Rotate image — Pixira" }] },
  twitter: { card: "summary_large_image", title: "Rotate Image Online — Free & Private | Pixira", description: "Rotate and flip images free in your browser: 90, 180 degrees, mirror horizontal or vertical. No uploads, no sign-up.", images: ["/og/rotate-image.png"] },
};
export default function Page() {
  const faqs = [["How do I rotate an image 90 degrees?", "Add your image, press Rotate left or Rotate right, then press Rotate image and download the result."], ["Can I flip an image as well?", "Yes. Flip horizontal mirrors the image left-to-right and flip vertical mirrors it top-to-bottom; both can combine with rotation."], ["Which formats can I rotate?", "PNG, JPG, WebP, GIF, BMP, AVIF and HEIC input, JPG, PNG and WebP keep their format."], ["Are my images uploaded?", "No. Pixira rotates locally in your browser; files never leave your device."]];
  const faqLd = { "@context":"https://schema.org","@type":"FAQPage",mainEntity:faqs.map(([q,a])=>({"@type":"Question",name:q,acceptedAnswer:{"@type":"Answer",text:a}})) };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
    <div className="hero"><div className="wrap">
      <nav className="breadcrumbs"><a href="/">Home</a> / Rotate image</nav>
      <p className="eyebrow">Pixira tool</p>
      <h1>Rotate image online</h1>
      <p className="lede">Rotate PNG, JPG, WebP and HEIC images 90 or 180 degrees, or flip them horizontally and vertically, free in your browser. No uploads, no sign-up.</p>
    </div></div>
    <TransformTool mode="rotate" />
    <section><div className="wrap prose">
      <h2>How to rotate an image</h2>
      <p>Add a sideways or upside-down photo, press Rotate left, Rotate right or Rotate 180 until it is upright, and add a horizontal or vertical flip if you need a mirror image. Press Rotate image, check the preview, then download in the same format as your image. Everything runs locally, so personal photos stay on your device.</p>
      <h2>Why photos arrive sideways</h2>
      <p>Phones record orientation in EXIF metadata instead of rotating the pixels. Some apps honour that flag and some ignore it, so the same photo looks upright in one place and sideways in another. Rotating here bakes the correct orientation into the pixels themselves, so the image displays upright everywhere. If you also want the location and camera data gone before sharing, run the result through <a href="/remove-exif/">Remove EXIF metadata</a>.</p>
      <h2>Frequently asked questions</h2>
      {faqs.map(([q,a]) => <details key={q} className="faq"><summary>{q}</summary><p>{a}</p></details>)}
      <h2>Related tools</h2>
      <ul className="related"><li><a href="/resize-image/">Resize image</a></li><li><a href="/crop-image/">Crop image</a></li><li><a href="/remove-background/">Remove background</a></li><li><a href="/convert/">Convert image</a></li></ul>
    </div></section>
  </>;
}
