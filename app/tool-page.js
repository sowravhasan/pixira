import Studio from "./studio";
import { TOOLS } from "../lib/tools";
import { seoMetadata } from "../lib/seo";
import { EXTRA_TIPS } from "../lib/tool-content";
export function toolMetadata(tool) { return seoMetadata(tool.path); }

const KNOWN_FORMATS = ["png", "jpg", "webp", "gif", "bmp", "svg", "avif", "ico", "heic"];
export function inputFormatFor(tool) {
  if (tool.slug === "compress-jpg") return "jpg";
  if (tool.slug === "compress-png") return "png";
  if (tool.slug === "compress-webp") return "webp";
  const first = tool.slug.split("-to-")[0];
  return KNOWN_FORMATS.includes(first) ? first : "";
}

const EDIT_TOOLS = [
  { slug: "resize-image", h1: "Resize image online", path: "/resize-image/", category: "edit" },
  { slug: "crop-image", h1: "Crop image online", path: "/crop-image/", category: "edit" },
  { slug: "rotate-image", h1: "Rotate image online", path: "/rotate-image/", category: "edit" },
  { slug: "remove-background", h1: "Remove background online", path: "/remove-background/", category: "edit" },
];

export default function ToolPage({ tool }) {
  const sameCategory = TOOLS.filter(t => t.slug !== tool.slug && t.category === tool.category);
  const others = TOOLS.filter(t => t.slug !== tool.slug && t.category !== tool.category);
  const related = [...sameCategory, ...EDIT_TOOLS, ...others].slice(0, 6);
  const faqs = tool.faqs || [];
  const url = "https://pixira.pages.dev" + tool.path;
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  const crumbLd = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: "https://pixira.pages.dev/" }, { "@type": "ListItem", position: 2, name: tool.h1, item: url }] };
  const appLd = { "@context": "https://schema.org", "@type": "WebApplication", name: `Pixira — ${tool.h1}`, url, applicationCategory: "MultimediaApplication", operatingSystem: "Any modern browser", browserRequirements: "Requires JavaScript", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, creator: { "@type": "Person", name: "Sowrav Hasan", url: "https://sowravhasan.pages.dev" }, description: tool.description };
  const howToLd = (tool.howTo || []).length ? { "@context": "https://schema.org", "@type": "HowTo", name: tool.h1, description: tool.description, step: tool.howTo.map((text, i) => ({ "@type": "HowToStep", position: i + 1, text })) } : null;
  const targetKb = ["50", "100", "200"].includes(tool.preset) ? tool.preset : "";
  const inputFormat = inputFormatFor(tool);
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appLd) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbLd) }} />
    {howToLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToLd) }} />}
    <div className="hero"><div className="wrap">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <span>{tool.h1}</span></nav>
      <p className="eyebrow">Pixira · Free · No upload · No sign-up</p>
      <h1>{tool.h1}</h1><p className="lede">{tool.intro}</p>
      <p className="quick-answer"><strong>Quick answer:</strong> {tool.description} Add up to 50 images below and download the results individually or as one ZIP — everything runs on your device.</p>
    </div></div>
    <Studio initialMode={tool.mode} presetFormat={tool.preset} targetKb={targetKb} heading="Add your images" inputFormat={inputFormat} locked slug={tool.slug} />
    <section><div className="wrap prose">
      <h2>How to use this tool</h2>
      <ol>{(tool.howTo || []).map(step => <li key={step}>{step}</li>)}</ol>
      <h2>Getting the best result</h2>
      {(tool.tips || []).map(tip => <p key={tip.slice(0, 40)}>{tip}</p>)}{EXTRA_TIPS[tool.slug] && <p>{EXTRA_TIPS[tool.slug]}</p>}
      <h2>Key facts</h2>
      <ul>
        <li>Price: free, no sign-up, no watermark.</li>
        <li>Privacy: files are processed in your browser and never uploaded.</li>
        <li>Batch: up to 50 images, 50 MB each, ZIP download included.</li>
        <li>Works on: Chrome, Edge, Firefox and Safari on desktop and mobile.</li>
      </ul>
      <h2>Frequently asked questions</h2>
      {faqs.map(([q, a]) => <details key={q} className="faq"><summary>{q}</summary><p>{a}</p></details>)}
      <h2>Related tools</h2>
      <ul className="related">{related.map(t => <li key={t.slug}><a href={t.path}>{t.h1}</a></li>)}</ul>
    </div></section>
  </>;
}
