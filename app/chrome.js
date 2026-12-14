"use client";
import { PHASE1_SLUGS, TOOLS } from "../lib/tools";
export default function Chrome({ children }) {
  const cats = [["convert","Convert"],["compress","Compress"],["enhance","Enhance"]];
  return <>
    <header><div className="wrap nav">
      <a className="brand" href="/" aria-label="Pixira home"><img src="/pixira-logo.svg" alt="Pixira" width="172" height="48" /></a>
      <nav className="navlinks" aria-label="Main">
        <a href="/convert/png-to-webp/">Convert</a><a href="/compress/compress-jpg/">Compress</a><a href="/enhance/upscale-image/">Enhance</a>
        <a href="/heic-to-jpg/">HEIC</a><a href="/about/">About</a>
      </nav>
    </div></header>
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
