import "./globals.css";
import Chrome from "./chrome";
export const metadata = {
  metadataBase: new URL("https://pixira.pages.dev"),
  title: { default: "Pixira — Image Converter, Compressor & Background Remover", template: "%s | Pixira" },
  description: "Pixira converts, compresses and enhances images right in your browser. Sharper images, smaller files, zero uploads. Free, no sign-up.",
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "Pixira", title: "Pixira — Image Converter, Compressor & Background Remover", description: "Sharper images. Smaller files. Zero uploads.", url: "https://pixira.pages.dev/", images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Pixira — Sharper images. Smaller files." }] },
  twitter: { card: "summary_large_image", title: "Pixira — Image Converter, Compressor & Background Remover", description: "Sharper images. Smaller files. Zero uploads.", images: ["/og-image.png"] },
  icons: { icon: [{ url: "/favicon.svg", type: "image/svg+xml" }, { url: "/favicon.ico", sizes: "48x48" }, { url: "/favicon-48.png", sizes: "48x48", type: "image/png" }, { url: "/favicon-32.png", sizes: "32x32", type: "image/png" }, { url: "/favicon-16.png", sizes: "16x16", type: "image/png" }, { url: "/favicon-96.png", sizes: "96x96", type: "image/png" }, { url: "/icon-192.png", sizes: "192x192", type: "image/png" }], apple: "/apple-touch-icon.png" },
  manifest: "/site.webmanifest",
  other: { "google-adsense-account": "ca-pub-1255729468967104" },
  verification: { google: "GA-T3fBTiZsY4RPWQFMrNfvQe-JN2dZb24eaywFVb80" },
};
export const viewport = { themeColor: "#B8241A" };
export default function RootLayout({ children }) {
  const orgLd = { "@context":"https://schema.org","@graph":[
    {"@type":"Organization",name:"Pixira",url:"https://pixira.pages.dev/",logo:"https://pixira.pages.dev/pixira-logo.png",founder:{"@type":"Person",name:"Sowrav Hasan",url:"https://sowravhasan.pages.dev"}},
    {"@type":"WebSite",name:"Pixira",url:"https://pixira.pages.dev/",inLanguage:"en"} ] };
  return <html lang="en" suppressHydrationWarning><head><link rel="preload" href="/fonts/fraunces-900.woff2" as="font" type="font/woff2" crossOrigin="anonymous" /><script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1255729468967104" crossOrigin="anonymous"></script></head><body suppressHydrationWarning><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd) }} /><Chrome>{children}</Chrome></body></html>;
}
