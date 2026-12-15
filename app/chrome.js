"use client";
import { useEffect, useRef, useState } from "react";
import { PHASE1_SLUGS, TOOLS } from "../lib/tools";
export default function Chrome({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);
  useEffect(() => { try { localStorage.removeItem("pixira-theme"); } catch {} }, []);
  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => { if (e.key === "Escape") { setMenuOpen(false); menuButtonRef.current?.focus(); } };
    const onResize = () => { if (window.innerWidth > 900) setMenuOpen(false); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    window.addEventListener("hashchange", () => setMenuOpen(false));
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener("keydown", onKey); window.removeEventListener("resize", onResize); };
  }, [menuOpen]);
  const navLinks = [["/?mode=convert#converter","Convert"],["/?mode=compress#converter","Compress"],["/?mode=enhance#converter","Enhance"],["/remove-background/","Remove background"],["/guides/","Guides"],["/about/","About"]];
  const cats = [["convert","Convert"],["compress","Compress"],["enhance","Enhance"]];
  return <>
    <header><div className="wrap nav">
      <a className="brand" href="/" aria-label="Pixira home"><img src="/pixira-logo.svg" alt="Pixira" width="172" height="48" /></a>
      <nav className="navlinks" aria-label="Main">{navLinks.map(([href,label]) => <a key={href} href={href}>{label}</a>)}</nav>
      <button ref={menuButtonRef} className="menu-button" type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} aria-controls="mobile-menu" onClick={() => setMenuOpen(!menuOpen)}>
        <span className={menuOpen ? "menu-icon open" : "menu-icon"} aria-hidden="true"><span></span><span></span><span></span></span>
      </button>
    </div>
      {menuOpen && <nav id="mobile-menu" className="mobile-menu" aria-label="Mobile">
        {navLinks.map(([href,label]) => <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}
      </nav>}
    </header>
    <main>{children}</main>
    <footer><div className="wrap">
      <p className="footer-title"><img src="/pixira-logo.svg" alt="Pixira" width="230" height="64" className="footer-logo" /></p>
      <p>Sharper images. Smaller files. Convert, compress and enhance in your browser — zero uploads.</p>
      <nav aria-label="Convert" className="footer-convert"><strong className="footer-heading">Convert</strong>
        <div className="footer-convert-grid">{TOOLS.filter(t=>t.category==="convert" && PHASE1_SLUGS.includes(t.slug)).map(t=><a key={t.slug} href={t.path}>{t.h1.replace("Convert ","").replace(" online","")}</a>)}</div>
      </nav>
      <div className="footer-grid">
        <nav aria-label="Compress"><strong className="footer-heading">Compress</strong><a href="/compress/compress-jpg/">JPG images</a><a href="/compress/image-to-100kb/">Image to 100KB</a></nav>
        <nav aria-label="Enhance and edit"><strong className="footer-heading">Enhance &amp; edit</strong><a href="/enhance/upscale-image/">Upscale images</a><a href="/remove-background/">Remove background</a></nav>
        <nav aria-label="Guides"><strong className="footer-heading">Guides</strong><a href="/guides/jpg-vs-png-vs-webp-vs-avif/">JPG vs PNG vs WebP vs AVIF</a><a href="/guides/compress-image-to-exact-kb/">Exact KB compression</a><a href="/guides/how-to-make-a-favicon/">Make a favicon</a><a href="/guides/can-i-convert-jpg-to-heic/">JPG to HEIC?</a><a href="/guides/">All guides</a></nav>
        <nav aria-label="Company"><strong className="footer-heading">Pixira</strong><a href="/about/">About</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a><a href="/contact/">Contact</a></nav>
      </div>
      <p><a href="/contact/">Report a problem or suggest a tool</a></p>
      <p className="credit">Built by <a href="https://sowravhasan.pages.dev" target="_blank" rel="noreferrer">Sowrav Hasan</a> · Web Developer & AI Solutions Specialist · Last updated 14 December 2026</p>
    </div></footer>
  </>;
}
