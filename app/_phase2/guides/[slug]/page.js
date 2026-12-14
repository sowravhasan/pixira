import { GUIDES } from "../../../lib/guides";
import { notFound } from "next/navigation";
export function generateStaticParams(){ return []; }
export const dynamicParams = false;
export async function generateMetadata({params}){ const {slug}=await params; const g=GUIDES.find(x=>x.slug===slug); return g?{title:g.title,description:g.description,alternates:{canonical:`/guides/${g.slug}/`}}:{}; }
export default async function Page({params}){ const {slug}=await params; const g=GUIDES.find(x=>x.slug===slug); if(!g) notFound();
 return <section><div className="wrap prose"><nav className="breadcrumbs"><a href="/">Home</a> / <a href="/guides/">Guides</a></nav><h1>{g.title}</h1><p className="lede">{g.description}</p>
 <h2>The short answer</h2><p>Start with the destination. A website hero, a favicon, a portal upload and a print file all reward different choices. Match format and dimensions to that destination first, then compress — in that order — and check the result at the size people will actually see it.</p>
 <h2>A practical workflow</h2><ol><li>Keep an untouched original.</li><li>Resize to the largest display size needed.</li><li>Choose format: WebP or AVIF for web photos, PNG for transparency and crisp graphics, JPG for maximum compatibility, ICO for favicons.</li><li>Compress with a quality or target-KB setting, then inspect faces, text and gradients.</li><li>Download, rename descriptively, and add alt text where the image is published.</li></ol>
 <h2>Common mistakes</h2><p>Uploading camera-sized images to small slots, converting JPG to PNG expecting lost detail to return, over-compressing until text breaks up, and using server-upload tools for private documents when a browser-based tool can do the job locally.</p>
 <h2>Try it in Pixira</h2><p><a href="/convert/png-to-webp/">Convert PNG to WebP</a>, <a href="/compress/image-to-100kb/">compress to 100KB</a>, or <a href="/enhance/image-enhancer/">enhance an image</a> — free and without uploads.</p>
 </div></section>; }
