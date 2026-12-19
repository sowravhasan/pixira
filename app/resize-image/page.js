import ResizeTool from "../../components/ResizeTool";
export const metadata = {
  title: { absolute: "Resize Image Online — Free & Private | Pixira" },
  description: "Resize images to exact pixels or percentage free in your browser. Batch resize with aspect-ratio lock, same format out. No uploads, no sign-up.",
  alternates: { canonical: "/resize-image/" },
  openGraph: { title: "Resize Image Online — Free & Private | Pixira", description: "Resize images to exact pixels free in your browser. No uploads, no sign-up.", url: "https://pixira.pages.dev/resize-image/", images: [{ url: "/og/resize-image.png", width: 1200, height: 630, alt: "Resize Image — Pixira" }] },
  twitter: { card: "summary_large_image", title: "Resize Image Online — Free & Private | Pixira", description: "Resize images to exact pixels free in your browser.", images: ["/og/resize-image.png"] },
};
export default function Page() {
  const faqs = [["How do I resize an image to exact pixels?","Add your image, set the width and height in pixels, keep aspect ratio locked to avoid stretching, then download. Processing runs in your browser."],["Can I resize images in batch?","Yes. Add up to 50 images, apply the same dimensions, and download them together as a ZIP."],["Does resizing reduce quality?","Shrinking keeps visual quality well. Enlarging beyond the original size can soften detail; use Enhance for upscaling."],["Are my images uploaded?","No. Pixira resizes locally in your browser; files never leave your device."],["Which formats can I resize?","PNG, JPG, WebP, GIF, BMP, SVG, AVIF and HEIC input. JPG, PNG and WebP keep their format; the others save as PNG."],["Does resizing convert my image to another format?","No. This page only changes dimensions. To change format, use the Convert tools."]];
  const faqLd = { "@context":"https://schema.org","@type":"FAQPage",mainEntity:faqs.map(([q,a])=>({"@type":"Question",name:q,acceptedAnswer:{"@type":"Answer",text:a}})) };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
    <div className="hero"><div className="wrap">
      <nav className="breadcrumbs"><a href="/">Home</a> / Resize image</nav>
      <p className="eyebrow">Pixira tool</p>
      <h1>Resize image online</h1>
      <p className="lede">Resize PNG, JPG, WebP and HEIC images to exact pixel dimensions, free in your browser. No uploads, no sign-up, no watermark.</p>
      <p className="quick-answer"><strong>Quick answer:</strong> Add up to 50 images, set width, height or percentage, and download — resized only, same format, processed on your device.</p>
    </div></div>
    <ResizeTool />
    <section><div className="wrap prose">
      <h2>How to resize an image</h2>
      <p>Add one image or a batch of up to 50. Set the new width and height in pixels, scale by percentage, or pick a common size preset. Keep aspect ratio locked so the photo is never stretched. This page only resizes — there is no format conversion: JPG stays JPG, PNG stays PNG and WebP stays WebP (HEIC, BMP, GIF, AVIF and SVG inputs are saved as PNG because browsers cannot write those formats back). Download a single file or a ZIP of the whole batch. Everything runs locally, so client photos and personal images stay on your device.</p>
      <h2>Common resize jobs</h2>
      <p>Profile pictures, website hero images, marketplace product photos and document scans all demand exact dimensions. Resizing to the display size before uploading also cuts file size and improves page speed. For an exact file-size limit instead, use <a href="/compress/image-to-100kb/">compress image to 100KB</a>; to make a small image larger, use <a href="/enhance/upscale-image/">upscale image</a>.</p>
      <h2>Frequently asked questions</h2>
      {faqs.map(([q,a]) => <details key={q} className="faq"><summary>{q}</summary><p>{a}</p></details>)}
      <h2>Related tools</h2>
      <ul className="related"><li><a href="/compress/image-to-100kb/">Compress image to 100KB</a></li><li><a href="/enhance/upscale-image/">Upscale image</a></li><li><a href="/convert/png-to-webp/">PNG to WebP</a></li><li><a href="/remove-background/">Remove background</a></li></ul>
    </div></section>
  </>;
}
