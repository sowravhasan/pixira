# Pixira — Phase 1 audit, deploy and checklist

## Reality check
Built pages: 13 — home, About, Privacy, Terms, Contact, and 8 tools:
png-to-webp, jpg-to-png, webp-to-jpg, png-to-ico, heic-to-jpg,
compress-jpg, image-to-100kb, upscale-image. Plus sitemap.xml and robots.txt.
Phase 2 pages (remaining converters, compressors, enhancers, guides, blog)
are NOT built or in the sitemap yet.

## Audit summary (live Pixora predecessor, 14 Dec 2026)
Palette cream/deep red/ink, Fraunces serif. Missing canonical/OG/schema/
favicon on the old single page; one indexable URL for all intents.
Lighthouse mobile was not measured in the build environment — run
PageSpeed Insights after deploy and record scores; do not claim targets as results.

## NOT done yet
Web Worker / OffscreenCanvas processing, PWA offline service worker,
analytics token/event tracking, live estimated output size while sliding,
Phase 2 pages and guides. Fonts are now self-hosted (Fraunces 700/900 woff2).

## Deploy
1. Push source to GitHub (node_modules/.next/out ignored).
2. Cloudflare Pages new project `pixira`, branch main, framework
   next-js-static, build `npx next build`, output `out`, root `/`.
3. Old pixora-image-studio project: deploy `_redirects` containing
   `/* https://pixira.pages.dev/:splat 301` and keep it live 12+ months.
4. Verify trailing slash: `curl -I https://pixira.pages.dev/about/`
   (expect 200, no redirect). Also check /, one tool page, /sitemap.xml.
5. Submit https://pixira.pages.dev/sitemap.xml in Google Search Console
   and Bing Webmaster Tools; request indexing for home + 2-3 tool pages.
6. Run PageSpeed Insights (mobile) on home and one tool page; record
   LCP/CLS/INP and Lighthouse scores before claiming performance.
