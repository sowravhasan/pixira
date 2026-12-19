import Header from "./header";
const COLUMNS = [
  ["Convert", [["/convert/png-to-jpg/","PNG to JPG"],["/convert/jpg-to-png/","JPG to PNG"],["/heic-to-jpg/","HEIC to JPG"],["/convert/jpg-to-webp/","JPG to WebP"],["/convert/webp-to-jpg/","WebP to JPG"],["/convert/png-to-webp/","PNG to WebP"],["/convert/","All formats →"]]],
  ["Compress & Edit", [["/compress/","Compress image"],["/resize-image/","Resize image"],["/crop-image/","Crop image"],["/rotate-image/","Rotate image"],["/enhance/","Enhance image"],["/remove-background/","Remove background"],["/tools/","All image tools →"]]],
  ["PDF & Documents", [["/image-to-pdf/","Image to PDF"],["/pdf-to-image/","PDF to image"],["/pdf-to-docx/","PDF to DOCX"],["/docx-to-pdf/","DOCX to PDF"],["/pdf-to-text/","PDF to text"],["/docx-to-text/","DOCX to text"],["/tools/","All document tools →"]]],
  ["Resources", [["/guides/","Guides"],["/tools/","All tools"],["/passport-photo-maker/","Passport photo"],["/remove-exif/","Remove EXIF"],["/add-background/","Add background"],["/contact/","Report an issue"],["/sitemap.xml","Sitemap"]]],
  ["Pixira", [["/about/","About"],["/contact/","Contact"],["/privacy/","Privacy policy"],["/terms/","Terms of use"],["/guides/","Help guides"],["/tools/","Tool directory"],["/","Home"]]],
];
export default function Chrome({ children }) {
  return <><Header /><main>{children}</main><footer><div className="wrap">
      <p className="footer-title"><img src="/pixira-logo.svg" alt="Pixira" width="230" height="64" className="footer-logo" /></p>
      <p>Sharper images. Smaller files. Private browser tools — zero uploads.</p>
      <div className="footer-grid footer-balanced">
        {COLUMNS.map(([title, links]) => (
          <nav key={title} aria-label={title}><strong className="footer-heading">{title}</strong>
            {links.map(([href, label]) => <a key={href + label} href={href}>{label}</a>)}
          </nav>))}
      </div>
      <p className="credit">© Pixira · Built by <a href="https://sowravhasan.pages.dev" target="_blank" rel="noreferrer">Sowrav Hasan</a> · Web Developer &amp; AI Solutions Specialist · <a href="#top">Back to top</a></p>
    </div></footer>
  </>;
}
