export const metadata = { title: { absolute: "Page not found | Pixira" }, description: "That Pixira page does not exist. Browse the free image tools instead.", robots: { index: false, follow: true } };
export default function NotFound() {
  return <div className="hero"><div className="wrap">
    <p className="eyebrow">Pixira</p>
    <h1>Page not found</h1>
    <p className="lede">That page does not exist — it may have moved, or the link had a typo. The tools below cover the most common jobs, all free and processed in your browser.</p>
    <ul className="related">
      <li><a href="/convert/">Convert images</a></li>
      <li><a href="/compress/">Compress images</a></li>
      <li><a href="/resize-image/">Resize image</a></li>
      <li><a href="/remove-background/">Remove background</a></li>
      <li><a href="/passport-photo-maker/">Passport photo maker</a></li>
      <li><a href="/guides/">Image guides</a></li>
    </ul>
  </div></div>;
}
