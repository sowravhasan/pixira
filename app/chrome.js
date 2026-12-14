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
  const navLinks = [["/convert/png-to-webp/","Convert"],["/compress/compress-jpg/","Compress"],["/enhance/upscale-image/","Enhance"],["/heic-to-jpg/","HEIC"],["/about/","About"]];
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
      <div className="footer-grid">
        {cats.map(([cat,label]) => <nav key={cat} aria-label={label}><strong>{label}</strong>{TOOLS.filter(t=>t.category===cat && PHASE1_SLUGS.includes(t.slug)).map(t=><a key={t.slug} href={t.path}>{t.h1.replace(" online","")}</a>)}</nav>)}
        <nav aria-label="Company"><strong>Pixira</strong><a href="/about/">About</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a><a href="/contact/">Contact</a></nav>
      </div>
      <p><a href="/contact/">Report a problem or suggest a tool</a></p>
      <p className="credit">Built by <a href="https://sowravhasan.pages.dev" target="_blank" rel="noreferrer">Sowrav Hasan</a> · Web Developer & AI Solutions Specialist · Last updated 14 December 2026</p>
    </div></footer>
  </>;
}
