import Studio from "./studio";
import WebAppSchema from "./webapp-schema";
import { PHASE1_SLUGS, TOOLS } from "../lib/tools";
export function toolMetadata(tool) {
  return { title: tool.title, description: tool.description, alternates: { canonical: tool.path },
    openGraph: { title: tool.title, description: tool.description, url: "https://pixira.pages.dev" + tool.path, images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Pixira" }] },
    twitter: { card: "summary_large_image", title: tool.title, description: tool.description, images: ["/og-image.png"] } };
}
export default function ToolPage({ tool }) {
  const related = TOOLS.filter(t => t.slug !== tool.slug && PHASE1_SLUGS.includes(t.slug)).slice(0, 6);
  const faqs = tool.faqs || [];
  const faqLd = { "@context":"https://schema.org", "@type":"FAQPage", mainEntity: faqs.map(([q,a])=>({"@type":"Question",name:q,acceptedAnswer:{"@type":"Answer",text:a}})) };
  const crumbLd = { "@context":"https://schema.org", "@type":"BreadcrumbList", itemListElement:[{"@type":"ListItem",position:1,name:"Home",item:"https://pixira.pages.dev/"},{"@type":"ListItem",position:2,name:tool.h1,item:"https://pixira.pages.dev"+tool.path}] };
  const targetKb = ["50","100","200"].includes(tool.preset) ? tool.preset : "";
  return <><WebAppSchema />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbLd) }} />
    <div className="hero"><div className="wrap">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <span>{tool.h1}</span></nav>
      <p className="eyebrow">Pixira · Free · No upload · No sign-up</p>
      <h1>{tool.h1}</h1><p className="lede">{tool.intro}</p>
    </div></div>
    <Studio initialMode={tool.mode} presetFormat={tool.preset} targetKb={targetKb} heading={tool.h1} />
    <section><div className="wrap prose">
      <h2>How to use this tool</h2>
      <ol>{(tool.howTo||[]).map(step=><li key={step}>{step}</li>)}</ol>
      <h2>Getting the best result</h2>
      {(tool.tips||[]).map(tip=><p key={tip.slice(0,40)}>{tip}</p>)}
      <h2>Frequently asked questions</h2>
      {faqs.map(([q,a]) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}
      <h2>Related tools</h2>
      <ul className="related">{related.map(t => <li key={t.slug}><a href={t.path}>{t.h1}</a></li>)}</ul>
    </div></section>
  </>;
}
