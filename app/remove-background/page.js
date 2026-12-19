import Remover from "./remover";
export const metadata = { title: { absolute: "Remove Background Online — Free & Private | Pixira" }, description: "Remove image backgrounds free in your browser. Transparent PNG, no upload, AI runs on your device.", alternates: { canonical: "/remove-background/" }, openGraph: { title: "Remove Background Online — Free & Private | Pixira", description: "Transparent PNG cutouts, processed on your device. No upload.", url: "https://pixira.pages.dev/remove-background/", images: [{ url: "/og/remove-background.png", width: 1200, height: 630, alt: "Pixira" }] } };
export default function Page() { return <>
  <div className="hero"><div className="wrap"><nav className="breadcrumbs"><a href="/">Home</a> / <span>Remove background</span></nav>
  <p className="eyebrow">Pixira · Free · No upload</p><h1>Remove background online</h1>
  <p className="lede">Turn a photo into a transparent PNG cutout. The AI model runs entirely in your browser, so your image never leaves your device.</p></div></div>
  <Remover />
  <section><div className="wrap prose"><h2>How it works</h2>
  <p>Add a PNG or JPG photo. On first use your browser downloads the U²-Net small segmentation model (about 4.4 MB) plus its runtime engine (about 15 MB, roughly 20 MB total), then caches them. The model finds the main subject, that mask becomes the transparency of your PNG, and you can optionally place the cutout on a solid background colour instead. Adjust edge softness if the outline looks too hard or too feathered, then download.</p>
  <h2>Honest quality notes</h2>
  <p>Results are strongest on people, products and pets with a clear subject. Hair, glass, transparent objects and very busy backgrounds are harder for any segmentation model, and edges there may need softness adjustment or manual cleanup. Very large images are analysed at reduced size and composited back at full resolution.</p>
  <h2>Frequently asked questions</h2>
  <h3>Is my photo uploaded?</h3><p>No. The model and engine download to your device and inference happens locally.</p>
  <h3>What format do I get?</h3><p>A PNG, transparent by default, or on white, black or red if you choose a background.</p>
  <h3>Why the first-use download?</h3><p>The AI model is about 4.4 MB and its runtime about 15 MB — roughly 20 MB total on first use. Both are cached after that and only loads on this page, keeping the rest of Pixira light.</p>
  <h2>Related tools</h2><ul className="related"><li><a href="/convert/png-to-webp/">Convert PNG to WebP online</a></li><li><a href="/compress/image-to-100kb/">Compress image to 100KB</a></li><li><a href="/enhance/upscale-image/">Upscale image online</a></li></ul>
  </div></section></>; }
