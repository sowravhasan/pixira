import ToolPage, { toolMetadata } from "../../tool-page";
import { PHASE1_SLUGS, TOOLS } from "../../../lib/tools";
import { notFound } from "next/navigation";
export function generateStaticParams() { return TOOLS.filter(t => t.category === "compress" && PHASE1_SLUGS.includes(t.slug)).map(t => ({ slug: t.slug })); }
export async function generateMetadata({ params }) { const { slug } = await params; const tool = TOOLS.find(t => t.slug === slug); return tool ? toolMetadata(tool) : {}; }
export default async function Page({ params }) { const { slug } = await params; const tool = TOOLS.find(t => t.slug === slug && t.category === "compress"); if (!tool) notFound(); return <ToolPage tool={tool} />; }

export const dynamicParams = false;
