"use client";
import { useEffect, useRef, useState } from "react";
const navLinks = [["/?mode=convert#converter","Convert"],["/?mode=compress#converter","Compress"],["/?mode=enhance#converter","Enhance"],["/remove-background/","Remove background"],["/guides/","Guides"],["/about/","About"]];
export default function Header() {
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
  return <header><div className="wrap nav">
      <a className="brand" href="/" aria-label="Pixira home"><img src="/pixira-logo.svg" alt="Pixira" width="172" height="48" /></a>
      <nav className="navlinks" aria-label="Main">{navLinks.map(([href,label]) => <a key={href} href={href}>{label}</a>)}</nav>
      <button ref={menuButtonRef} className="menu-button" type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} aria-controls="mobile-menu" onClick={() => setMenuOpen(!menuOpen)}>
        <span className={menuOpen ? "menu-icon open" : "menu-icon"} aria-hidden="true"><span></span><span></span><span></span></span>
      </button>
    </div>
      {menuOpen && <nav id="mobile-menu" className="mobile-menu" aria-label="Mobile">
        {navLinks.map(([href,label]) => <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}
      </nav>}
    </header>;
}
