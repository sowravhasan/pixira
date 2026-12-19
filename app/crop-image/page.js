import TransformTool from "../../components/TransformTool";
export const metadata = {
  title: { absolute: "Crop Image Online — Free & Private | Pixira" },
  description: "Crop images free in your browser to 1:1, 4:3, 16:9 and more. PNG, JPG, WebP and HEIC. No uploads, no sign-up, no watermark.",
  alternates: { canonical: "/crop-image/" },
  openGraph: { title: "Crop Image Online — Free & Private | Pixira", description: "Crop images free in your browser to 1:1, 4:3, 16:9 and more. PNG, JPG, WebP and HEIC. No uploads, no sign-up, no watermark.", url: "https://pixira.pages.dev/crop-image/", images: [{ url: "/og/crop-image.png", width: 1200, height: 630, alt: "Crop image — Pixira" }] },
  twitter: { card: "summary_large_image", title: "Crop Image Online — Free & Private | Pixira", description: "Crop images free in your browser to 1:1, 4:3, 16:9 and more. PNG, JPG, WebP and HEIC. No uploads, no sign-up, no watermark.", images: ["/og/crop-image.png"] },
};
export default function Page() {
  const faqs = [["How do I crop an image to a square?", "Add your image, choose the 1:1 crop shape, adjust the horizontal and vertical position sliders, then press Crop image and download."], ["Does cropping reduce quality?", "Cropping removes pixels outside the frame but does not rescale the pixels that remain, so the kept area stays at original quality."], ["Which formats can I crop?", "PNG, JPG, WebP, GIF, BMP, AVIF and HEIC input, JPG, PNG and WebP keep their format."], ["Are my images uploaded?", "No. Pixira crops locally in your browser; files never leave your device."]];
  const faqLd = { "@context":"https://schema.org","@type":"FAQPage",mainEntity:faqs.map(([q,a])=>({"@type":"Question",name:q,acceptedAnswer:{"@type":"Answer",text:a}})) };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
    <div className="hero"><div className="wrap">
      <nav className="breadcrumbs"><a href="/">Home</a> / Crop image</nav>
      <p className="eyebrow">Pixira tool</p>
      <h1>Crop image online</h1>
      <p className="lede">Crop PNG, JPG, WebP and HEIC images to square, portrait or widescreen shapes, free in your browser. No uploads, no sign-up, no watermark.</p>
    </div></div>
    <TransformTool mode="crop" />
    <section><div className="wrap prose">
      <h2>How to crop an image</h2>
      <p>Add your image, choose a crop shape such as 1:1 for profile pictures or 16:9 for video thumbnails, and use the position sliders to choose which part of the photo is kept. Press Crop image, check the preview and its exact pixel size, then download in the same format as your image. Everything runs locally, so personal photos stay on your device.</p>
      <h2>Choosing a crop shape</h2>
      <p>1:1 for profile pictures and marketplace thumbnails, 4:3 for classic photo prints, 3:2 for camera-style photos, 16:9 for video thumbnails and presentation slides, 9:16 for phone wallpapers and stories, and 3:4 for portrait posts. Cropping to the destination shape before uploading stops platforms from cropping for you — usually through the subject's face. Keep important content away from the very edges, because some platforms overlay buttons and captions there.</p>
      <h2>Frequently asked questions</h2>
      {faqs.map(([q,a]) => <details key={q} className="faq"><summary>{q}</summary><p>{a}</p></details>)}
      <h2>Related tools</h2>
      <ul className="related"><li><a href="/resize-image/">Resize image</a></li><li><a href="/rotate-image/">Rotate image</a></li><li><a href="/remove-background/">Remove background</a></li><li><a href="/compress/">Compress image</a></li></ul>
    </div></section>
  </>;
}
