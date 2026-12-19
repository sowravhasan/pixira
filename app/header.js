"use client";
import { useEffect, useRef, useState } from "react";
const MENUS = [
  ["Image Tools", [["/convert/","Convert"],["/compress/","Compress"],["/resize-image/","Resize"],["/crop-image/","Crop"],["/rotate-image/","Rotate"],["/passport-photo-maker/","Passport photo"],["/remove-exif/","Remove EXIF"],["/remove-background/","Remove background"],["/add-background/","Add background"],["/enhance/","Enhance"]]],
  ["PDF Tools", [["/image-to-pdf/","Image to PDF"],["/pdf-to-image/","PDF to image"],["/pdf-to-docx/","PDF to Word"],["/docx-to-pdf/","Word to PDF"],["/pdf-to-text/","PDF to text"],["/text-to-pdf/","Text to PDF"],["/text-to-docx/","Text to Word"],["/docx-to-text/","Word to text"],["/docx-to-image/","Word to image"]]],
];
export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileGroup, setMobileGroup] = useState(null);
  const [openMenu, setOpenMenu] = useState(null);
  const menuButtonRef = useRef(null);
  useEffect(() => {
    try {
      localStorage.removeItem("pixira-theme");
      // Remember recently used tools locally.
      const path = window.location.pathname;
      if (path !== "/" && !path.startsWith("/guides") && !["/about/","/privacy/","/terms/","/contact/","/tools/"].includes(path)) {
        const recent = JSON.parse(localStorage.getItem("pixira-recent") || "[]").filter(p => p !== path);
        localStorage.setItem("pixira-recent", JSON.stringify([path, ...recent].slice(0, 6)));
      }
    } catch {}
  }, []);
  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => { if (e.key === "Escape") { setMenuOpen(false); menuButtonRef.current?.focus(); } };
    const onResize = () => { if (window.innerWidth > 900) setMenuOpen(false); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener("keydown", onKey); window.removeEventListener("resize", onResize); };
  }, [menuOpen]);
  return <header><div className="wrap nav">
      <a className="brand" href="/" aria-label="Pixira home"><img src="/pixira-logo.svg" alt="Pixira" width="172" height="48" /></a>
      <nav className="navlinks" aria-label="Main">
        {MENUS.map(([label, links]) => (
          <span className="nav-menu" key={label} onMouseLeave={() => setOpenMenu(null)}>
            <button type="button" className="nav-menu-btn" aria-expanded={openMenu === label}
              onClick={() => setOpenMenu(openMenu === label ? null : label)}
              onMouseEnter={() => setOpenMenu(label)}>{label} ▾</button>
            {openMenu === label && <span className="nav-dropdown">
              {links.map(([href, text]) => <a key={href} href={href}>{text}</a>)}
            </span>}
          </span>))}
        <a href="/tools/">All Tools</a>
        <a href="/guides/">Guides</a>
        <a href="/about/">About</a>
      </nav>
      <span className="nav-actions">
        <button ref={menuButtonRef} className="menu-button" type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} aria-controls="mobile-menu" onClick={() => setMenuOpen(!menuOpen)}>
          <span className={menuOpen ? "menu-icon open" : "menu-icon"} aria-hidden="true"><span></span><span></span><span></span></span>
        </button>
      </span>
    </div>
      {menuOpen && <nav id="mobile-menu" className="mobile-menu" aria-label="Mobile">
        {MENUS.map(([label, links]) => <span key={label} className="mobile-group">
          <button type="button" className="mobile-group-btn" aria-expanded={mobileGroup === label} onClick={() => setMobileGroup(mobileGroup === label ? null : label)}>{label}<span aria-hidden="true">{mobileGroup === label ? "\u2303" : "\u2304"}</span></button>
          {mobileGroup === label && links.map(([href, text]) => <a key={href} className="mobile-sub" href={href} onClick={() => setMenuOpen(false)}>{text}</a>)}
        </span>)}
        <a href="/tools/" onClick={() => setMenuOpen(false)}>All Tools</a>
        <a href="/guides/" onClick={() => setMenuOpen(false)}>Guides</a>
        <a href="/about/" onClick={() => setMenuOpen(false)}>About</a>
      </nav>}
    </header>;
}
