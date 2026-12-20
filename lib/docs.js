// Document conversions, all local. Heavy libraries are dynamically imported
// only when a document tool runs, so image pages stay fast.
const PAGE_SIZES = { a4: [595.28, 841.89], letter: [612, 792], fit: null };
const PAGE_BREAK_MARKER = "\uE000PIXIRA_PAGE_BREAK\uE001";

// Unicode PDF text: embed Noto fonts (SIL OFL) for the scripts present,
// fetched lazily from /fonts/unicode/. Latin-only text keeps the small
// standard font. Mixed-script lines are drawn in script runs.
const SCRIPT_FONTS = [
  [/[\u0980-\u09FF]/, "bengali", "/fonts/unicode/NotoSansBengali-Regular.ttf"],
  [/[\u0900-\u097F]/, "devanagari", "/fonts/unicode/NotoSansDevanagari-Regular.ttf"],
  [/[\u0600-\u06FF\u0750-\u077F]/, "arabic", "/fonts/unicode/NotoSansArabic-Regular.ttf"],
];
function scriptOf(ch) {
  const c = ch.codePointAt(0);
  if (c >= 0x0980 && c <= 0x09FF) return "bengali";
  if (c >= 0x0900 && c <= 0x097F) return "devanagari";
  if ((c >= 0x0600 && c <= 0x06FF) || (c >= 0x0750 && c <= 0x077F)) return "arabic";
  return "latin";
}
function runsOf(line) {
  const runs = [];
  for (const ch of line) {
    const script = /[\s\d.,;:!?'"()\[\]{}<>@#%&*+=/\\|_-]/.test(ch) && runs.length ? runs[runs.length - 1].script : scriptOf(ch);
    if (runs.length && runs[runs.length - 1].script === script) runs[runs.length - 1].text += ch;
    else runs.push({ script, text: ch });
  }
  return runs;
}

export async function textToPdfBlob(text, { pageSize = "a4", fontSize = 11, blocks = null } = {}) {
  if (/[\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF]/.test(text)) throw new Error("Chinese/Japanese/Korean text is not supported in PDF export yet — it would not render correctly, so no file was created. Use DOCX to image instead, which uses your device fonts.");
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const pdf = await PDFDocument.create();
  const fonts = { latin: await pdf.embedFont(StandardFonts.Helvetica) };
  const needed = SCRIPT_FONTS.filter(([re]) => re.test(text));
  if (needed.length) {
    await import("regenerator-runtime/runtime.js");
    const fontkit = (await import("@pdf-lib/fontkit")).default;
    pdf.registerFontkit(fontkit);
    // Unicode base font replaces Helvetica so mixed lines share metrics.
    const base = await fetch("/fonts/unicode/NotoSans-Regular.ttf").then(r => { if (!r.ok) throw new Error("Unicode font could not be loaded."); return r.arrayBuffer(); });
    fonts.latin = await pdf.embedFont(base, { subset: true });
    for (const [, name, url] of needed) {
      const bytes = await fetch(url).then(r => { if (!r.ok) throw new Error("Unicode font could not be loaded."); return r.arrayBuffer(); });
      fonts[name] = await pdf.embedFont(bytes, { subset: true });
    }
  }
  const clean = text; // never silently replace characters with "?"
  const [w, h] = PAGE_SIZES[pageSize] || PAGE_SIZES.a4;
  const margin = 56, lineHeight = fontSize * 1.5, maxWidth = w - margin * 2;
  const widthOf = (str, size) => runsOf(str).reduce((sum, run) => {
    try { return sum + (fonts[run.script] || fonts.latin).widthOfTextAtSize(run.text, size); }
    catch { return sum + run.text.length * size * 0.55; }
  }, 0);
  const lines = [];
  const sourceBlocks = blocks || clean.split("\n").map(t => ({ text: t, size: fontSize }));
  for (const block of sourceBlocks) {
    if (block.pageBreak) { lines.push({ pageBreak: true }); continue; }
    const size = block.size || fontSize;
    if (!block.text.trim()) { lines.push({ text: "", size }); continue; }
    let line = "";
    for (const word of block.text.split(/\s+/)) {
      const trial = line ? line + " " + word : word;
      if (widthOf(trial, size) > maxWidth && line) { lines.push({ text: line, size }); line = word; }
      else line = trial;
    }
    if (line) lines.push({ text: line, size });
    lines.push({ text: "", size: Math.round(size * 0.5) });
  }
  let page = pdf.addPage([w, h]), y = h - margin;
  for (const entry of lines) {
    if (entry.pageBreak) { page = pdf.addPage([w, h]); y = h - margin; continue; }
    const { text: line, size } = entry;
    if (y < margin) { page = pdf.addPage([w, h]); y = h - margin; }
    let x = margin;
    for (const run of runsOf(line)) {
      const font = fonts[run.script] || fonts.latin;
      page.drawText(run.text, { x, y, size, font, color: rgb(0.12, 0.1, 0.09) });
      try { x += font.widthOfTextAtSize(run.text, size); } catch { x += run.text.length * size * 0.55; }
    }
    y -= size * 1.5;
  }
  return new Blob([await pdf.save()], { type: "application/pdf" });
}

export async function imagesToPdfBlob(files, { pageSize = "a4", marginMm = 10 } = {}) {
  const { PDFDocument } = await import("pdf-lib");
  const pdf = await PDFDocument.create();
  for (const file of files) {
    const { loadImage } = await import("./convert.js");
    const { img, url, width, height } = await loadImage(file);
    const canvas = document.createElement("canvas"); canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0);
    URL.revokeObjectURL(url);
    const jpg = await new Promise(r => canvas.toBlob(r, "image/jpeg", 0.92));
    const embedded = await pdf.embedJpg(await jpg.arrayBuffer());
    if (pageSize === "fit") {
      const page = pdf.addPage([embedded.width * 0.75, embedded.height * 0.75]);
      page.drawImage(embedded, { x: 0, y: 0, width: page.getWidth(), height: page.getHeight() });
    } else {
      const [w, h] = PAGE_SIZES[pageSize] || PAGE_SIZES.a4;
      const margin = marginMm * 2.83465;
      const scale = Math.min((w - margin * 2) / embedded.width, (h - margin * 2) / embedded.height);
      const dw = embedded.width * scale, dh = embedded.height * scale;
      const page = pdf.addPage([w, h]);
      page.drawImage(embedded, { x: (w - dw) / 2, y: (h - dh) / 2, width: dw, height: dh });
    }
  }
  return new Blob([await pdf.save()], { type: "application/pdf" });
}

async function loadPdf(file) {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf-worker.min.mjs";
  return pdfjs.getDocument({ data: await file.arrayBuffer(), standardFontDataUrl: "/pdf-fonts/", cMapUrl: "/pdf-cmaps/", cMapPacked: true }).promise;
}

export async function pdfToText(file, onProgress = () => {}) {
  const pdf = await loadPdf(file);
  const pages = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    onProgress(i, pdf.numPages);
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    let text = "", lastY = null;
    for (const item of content.items) {
      const y = item.transform?.[5];
      if (lastY !== null && Math.abs(y - lastY) > 2) text += "\n";
      text += item.str + (item.hasEOL ? "\n" : " ");
      lastY = y;
    }
    pages.push(text.replace(/[ \t]+\n/g, "\n").trim());
  }
  return pages;
}

export async function pdfToImages(file, { format = "png", scale = 2, onProgress = () => {} } = {}) {
  const pdf = await loadPdf(file);
  const out = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    onProgress(i, pdf.numPages);
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = Math.floor(viewport.width); canvas.height = Math.floor(viewport.height);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport }).promise;
    const mime = format === "jpg" ? "image/jpeg" : "image/png";
    const blob = await new Promise(r => canvas.toBlob(r, mime, 0.92));
    out.push({ page: i, blob, width: canvas.width, height: canvas.height });
  }
  return out;
}

export async function textToDocxBlob(text) {
  const { Document, Packer, Paragraph, TextRun } = await import("docx");
  const FONT_NAMES = { latin: "Calibri", bengali: "Noto Sans Bengali", devanagari: "Noto Sans Devanagari", arabic: "Noto Sans Arabic" };
  const paragraphs = text.split("\n").map(line =>
    new Paragraph({
      children: runsOf(line || " ").map(run => new TextRun({ text: run.text, font: { name: FONT_NAMES[run.script], complexScript: FONT_NAMES[run.script] } })),
      spacing: { after: line.trim() ? 120 : 60 },
    }));
  const doc = new Document({ sections: [{ children: paragraphs }] });
  return Packer.toBlob(doc);
}

// Mammoth drops manual page breaks. Rewrite <w:br w:type="page"/> in the
// DOCX XML as a private-use marker character inside the same run, so the break
// survives extraction and converters can start a new page there.
async function docxBufferWithPageBreaks(file) {
  const original = await file.arrayBuffer();
  try {
    const JSZip = (await import("jszip")).default;
    const zip = await JSZip.loadAsync(original);
    const entry = zip.file("word/document.xml");
    if (!entry) return original;
    const xml = await entry.async("string");
    if (!/w:type="page"/.test(xml)) return original;
    const marked = xml.replace(/<w:br[^>]*w:type="page"[^>]*\/>/g,
      `<w:t xml:space="preserve">${PAGE_BREAK_MARKER}</w:t>`);
    if (marked === xml) return original;
    zip.file("word/document.xml", marked);
    return await zip.generateAsync({ type: "arraybuffer" });
  } catch { return original; }
}

export async function docxToText(file, { keepPageBreaks = false } = {}) {
  const mammoth = (await import("mammoth")).default;
  const result = await mammoth.extractRawText({ arrayBuffer: await docxBufferWithPageBreaks(file) });
  const text = result.value.trim();
  return keepPageBreaks ? text : text.split(PAGE_BREAK_MARKER).join("\n\n");
}

export async function docxToPdfBlob(file) {
  const mammoth = (await import("mammoth")).default;
  const { value: html } = await mammoth.convertToHtml({ arrayBuffer: await docxBufferWithPageBreaks(file) });
  const doc = new DOMParser().parseFromString(html, "text/html");
  const sizes = { H1: 22, H2: 18, H3: 15, H4: 13, H5: 12, H6: 11 };
  const blocks = [];
  const pushText = (text, size) => {
    text.split(PAGE_BREAK_MARKER).forEach((part, i) => {
      if (i > 0) blocks.push({ pageBreak: true });
      if (part.trim()) blocks.push({ text: part.trim(), size });
    });
  };
  const walk = (node) => {
    for (const el of node.children) {
      const tag = el.tagName;
      if (sizes[tag]) pushText(el.textContent, sizes[tag]);
      else if (tag === "LI") pushText("•  " + el.textContent, 11);
      else if (tag === "TR") pushText([...el.children].map(c => c.textContent.trim()).join("   |   "), 10);
      else if (tag === "P") pushText(el.textContent, 11);
      else walk(el);
    }
  };
  walk(doc.body);
  const text = blocks.map(b => b.text || "").join("\n");
  if (!text.trim()) throw new Error("No readable text was found in this DOCX file.");
  return textToPdfBlob(text, { blocks });
}

export async function pdfToDocxBlob(file, onProgress = () => {}) {
  const pages = await pdfToText(file, onProgress);
  const text = pages.join("\n\n");
  if (!text.trim()) throw new Error("No extractable text in this PDF — it may be scanned images. Use PDF to image instead.");
  return textToDocxBlob(text);
}

// Render DOCX text to A4 page images. English and Bengali fonts are loaded
// explicitly so both scripts shape correctly on canvas.
export async function docxToImages(file, { format = "png" } = {}) {
  const text = await docxToText(file, { keepPageBreaks: true });
  if (!text) throw new Error("No readable text was found in this DOCX file.");
  const faces = [
    new FontFace("PixiraSans", "url(/fonts/unicode/NotoSans-Regular.ttf)"),
    new FontFace("PixiraBengali", "url(/fonts/unicode/NotoSansBengali-Regular.ttf)"),
    new FontFace("PixiraDevanagari", "url(/fonts/unicode/NotoSansDevanagari-Regular.ttf)"),
    new FontFace("PixiraArabic", "url(/fonts/unicode/NotoSansArabic-Regular.ttf)"),
  ];
  await Promise.all(faces.map(async f => { document.fonts.add(f); await f.load(); }));
  const W = 1240, H = 1754, margin = 110, fontSize = 34, lineHeight = 52;
  const fontStack = `${fontSize}px PixiraSans, PixiraBengali, PixiraDevanagari, PixiraArabic, sans-serif`;
  const measure = document.createElement("canvas").getContext("2d");
  measure.font = fontStack;
  const wrapSection = (section) => {
    const lines = [];
    for (const para of section.split("\n")) {
      if (!para.trim()) { lines.push(""); continue; }
      let line = "";
      for (const word of para.split(/\s+/)) {
        const trial = line ? line + " " + word : word;
        if (measure.measureText(trial).width > W - margin * 2 && line) { lines.push(line); line = word; }
        else line = trial;
      }
      if (line) lines.push(line);
    }
    return lines.length ? lines : [""];
  };
  // Manual DOCX page breaks each start a new page image.
  const pages = [];
  const perPage = Math.floor((H - margin * 2) / lineHeight);
  for (const section of text.split(PAGE_BREAK_MARKER)) {
    const lines = wrapSection(section);
    for (let start = 0; start < lines.length; start += perPage)
      pages.push(lines.slice(start, start + perPage));
  }
  const out = [];
  for (let pageNo = 1; pageNo <= pages.length; pageNo++) {
    const lines = pages[pageNo - 1];
    const canvas = document.createElement("canvas"); canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#201a17"; ctx.font = fontStack; ctx.textBaseline = "top";
    lines.forEach((line, i) => ctx.fillText(line, margin, margin + i * lineHeight));
    const mime = format === "jpg" ? "image/jpeg" : "image/png";
    const blob = await new Promise(r => canvas.toBlob(r, mime, 0.92));
    out.push({ page: pageNo, blob, width: W, height: H });
  }
  return out;
}
