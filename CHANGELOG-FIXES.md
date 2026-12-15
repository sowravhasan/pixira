# Pixira fixes changelog
- FIX 1: app/chrome.js Enhance -> /enhance/upscale-image/; Blog link removed. Link crawl of out/: 0 broken internal links.
- FIX 2: next.config.mjs trailingSlash:true; canonical/OG/sitemap/JSON-LD/internal links use trailing-slash form; home canonical https://pixira.pages.dev/.
- FIX 3: package.json name pixira; exact pins next 16.5.1, react/react-dom 19.3.1, jszip 3.10.2, modern-gif 2.1.0, heic2any 0.0.4; lockfile synced; npm ci passes.
- FIX 4: AUDIT-AND-DEPLOY.md rewritten to 13 built pages + not-done list; README HEIC + Pixira domain + old-project redirect fixed.
- FIX 5: lib/tool-content.js per-tool howTo/tips/faqs for 8 tools; app/tool-page.js renders them; FAQ JSON-LD synced. Visible words per tool page 641-781.
- FIX 6: About/Privacy/Terms/Contact rewritten; contact email constant in app/contact/page.js set to sowravhasan101@gmail.com.
- FIX 7: Absolute titles for About/Contact; all real page titles unique and <=60 chars (404 duplicates excluded).
- FIX 8: Feedback widget removed; plain contact link in footer.
- FIX 9: Deleted the Google Fonts @import (Fraunces + Instrument Sans) from app/globals.css line 1; added self-hosted @font-face rules for Fraunces 700/900 at /fonts/fraunces-700.woff2 and /fonts/fraunces-900.woff2 with font-display:swap and Georgia/"Times New Roman" fallback; moved the 900-weight preload into <head> in app/layout.js; verified grep -rl "googleapis|gstatic" out/ returns nothing.
- FIX 10: WebApplication JSON-LD only on home + 8 tool pages, verified in out/.
Build: npm ci && npm run build passes, 17 routes generated (13 pages + 404/not-found + sitemap + robots).
Not verified: Lighthouse/PageSpeed (run after deploy), live curl trailing-slash check (needs deploy), HEIC with a real iPhone file in this environment.
- Social tags: About/Privacy/Terms/Contact now have page-specific openGraph/twitter with og:url equal to canonical.
- Mobile menu: hamburger <=900px with aria-expanded/controls, Escape/link/resize close, body scroll lock, one-row header, logo 36px/28px, safe-area padding, scroll-margin for #converter.
- Light only: color-scheme:light, no theme toggle/logic; one-time localStorage cleanup for the old key remains.
- Drop-zone helper lists HEIC. Build and link crawl verified after changes.
- Phase A: footer contrast fixed (#FAF5EF text/links underlined, #FF8F80 accent on dark), llms.txt in llmstxt.org format, home title updated, conditional controls (quality only lossy, background only JPG/BMP/GIF or compress JPG, ICO size only ICO, favicon preset only in Convert), SVG wrapper output removed from UI.
- Not yet in Phase A delivery: multi-resolution ICO checkboxes, per-category OG images, Lighthouse/Agentic scores (not measured here).
- UI audit phases: homepage background-remover visibility (hero action, tool grid, header), container/prose layout fix, FAQ accordions, 44px targets, table scroll, reduced motion.
- Home SEO/hero exact update, unique OG per page verified 42/42, shorter tool text, More options, mobile input/dvh/safe-area/sticky actions.
- 1200px layout cleanup verified 2026-12-15: removed dead 1440px/1560px container rules, .prose 860px/70ch container widths, and header .wrap 20px padding override that misaligned the header logo by 4px on 381-767px screens; single .wrap/.container max-width:1200px, padding-inline 24px desktop / 16px below 768px. npm ci + build pass, check:seo 42 pages 0 failures, built CSS grep confirms no 1440/1560. Headless width screenshots not run (browser blocked here).
