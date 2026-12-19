"use client";
import { useEffect, useRef, useState } from "react";
import { baseName, formatBytes } from "../lib/convert";
import * as docs from "../lib/docs";
import { takeHandoffFile } from "../lib/handoff";

// One document job per page; `mode` is fixed by the page, never user-switchable.
const MODES = {
  "image-to-pdf": { accept: "image/png,image/jpeg,image/webp", multiple: true, label: "Drop images here, or click to browse", hint: "PNG, JPG or WebP · one image per page · reorder with the arrows", button: "Create PDF" },
  "pdf-to-image": { accept: "application/pdf,.pdf", multiple: false, label: "Drop a PDF here, or click to browse", hint: "Each page becomes a PNG or JPG image", button: "Convert pages to images" },
  "pdf-to-docx": { accept: "application/pdf,.pdf", multiple: false, label: "Drop a PDF here, or click to browse", hint: "Extracts the text into an editable Word document", button: "Convert to DOCX" },
  "docx-to-pdf": { accept: ".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document", multiple: false, label: "Drop a DOCX here, or click to browse", hint: "Word document text laid out as a clean PDF", button: "Convert to PDF" },
  "pdf-to-text": { accept: "application/pdf,.pdf", multiple: false, label: "Drop a PDF here, or click to browse", hint: "Extracts plain text, page by page", button: "Extract text" },
  "text-to-pdf": { accept: "text/plain,.txt", multiple: false, label: "Drop a .txt file here, or click to browse", hint: "Or type/paste text below", button: "Create PDF" },
  "text-to-docx": { accept: "text/plain,.txt", multiple: false, label: "Drop a .txt file here, or click to browse", hint: "Or type/paste text below", button: "Create DOCX" },
  "docx-to-text": { accept: ".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document", multiple: false, label: "Drop a DOCX here, or click to browse", hint: "Extracts plain text from a Word document", button: "Extract text" },
  "docx-to-image": { accept: ".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document", multiple: false, label: "Drop a DOCX here, or click to browse", hint: "Each page becomes a PNG or JPG image — English and Bengali supported", button: "Convert pages to images" },
};

export default function DocTool({ mode }) {
  const cfg = MODES[mode];
  const [files, setFiles] = useState([]);
  const [text, setText] = useState("");
  const [pageSize, setPageSize] = useState("a4");
  const [imgFormat, setImgFormat] = useState("png");
  const [scale, setScale] = useState(2);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("Add your file to begin. Everything runs in your browser.");
  const [result, setResult] = useState(null); // {url,blob,filename} or {images:[...]}
  const inputRef = useRef(null);
  const isTextInput = mode === "text-to-pdf" || mode === "text-to-docx";

  async function addFiles(list) {
    const picked = [...list];
    if (!picked.length) return;
    setResult(null);
    if (isTextInput) { setText(await picked[0].text()); setFiles(picked); setStatus("Text loaded. Press the button to create your file."); return; }
    setFiles(cfg.multiple ? [...files, ...picked].slice(0, 50) : picked.slice(0, 1));
    setStatus(`${picked.length} file${picked.length === 1 ? "" : "s"} ready.`);
  }
  function move(i, dir) {
    const next = [...files]; const j = i + dir;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]]; setFiles(next);
  }

  async function run() {
    if (busy) return;
    setBusy(true); setResult(null);
    try {
      const progress = (i, n) => setStatus(`Working on page ${i} of ${n}…`);
      if (mode === "image-to-pdf") {
        const blob = await docs.imagesToPdfBlob(files, { pageSize });
        setResult({ url: URL.createObjectURL(blob), blob, filename: "images.pdf" });
        setStatus(`Done — ${files.length}-page PDF, ${formatBytes(blob.size)}.`);
      } else if (mode === "pdf-to-image") {
        const images = await docs.pdfToImages(files[0], { format: imgFormat, scale, onProgress: progress });
        setResult({ images: images.map(im => ({ ...im, url: URL.createObjectURL(im.blob), filename: `${baseName(files[0].name)}-page-${im.page}.${imgFormat}` })) });
        setStatus(`Done — ${images.length} page image${images.length === 1 ? "" : "s"} at ${images[0].width} × ${images[0].height}px.`);
      } else if (mode === "pdf-to-docx") {
        const blob = await docs.pdfToDocxBlob(files[0], progress);
        setResult({ url: URL.createObjectURL(blob), blob, filename: `${baseName(files[0].name)}.docx` });
        setStatus(`Done — editable DOCX, ${formatBytes(blob.size)}. Layout is simplified to clean paragraphs.`);
      } else if (mode === "docx-to-pdf") {
        const blob = await docs.docxToPdfBlob(files[0]);
        setResult({ url: URL.createObjectURL(blob), blob, filename: `${baseName(files[0].name)}.pdf` });
        setStatus(`Done — PDF, ${formatBytes(blob.size)}.`);
      } else if (mode === "pdf-to-text") {
        const pages = await docs.pdfToText(files[0], progress);
        const joined = pages.join("\n\n");
        setText(joined);
        const blob = new Blob([joined], { type: "text/plain" });
        setResult({ url: URL.createObjectURL(blob), blob, filename: `${baseName(files[0].name)}.txt` });
        setStatus(joined.trim() ? `Done — text from ${pages.length} page${pages.length === 1 ? "" : "s"}, ${joined.length} characters.` : "No extractable text found — this PDF is probably scanned images. Try PDF to image instead.");
      } else if (mode === "docx-to-image") {
        const images = await docs.docxToImages(files[0], { format: imgFormat });
        setResult({ images: images.map(im => ({ ...im, url: URL.createObjectURL(im.blob), filename: `${baseName(files[0].name)}-page-${im.page}.${imgFormat}` })) });
        setStatus(`Done — ${images.length} page image${images.length === 1 ? "" : "s"} at ${images[0].width} × ${images[0].height}px.`);
      } else if (mode === "docx-to-text") {
        const value = await docs.docxToText(files[0]);
        setText(value);
        const blob = new Blob([value], { type: "text/plain" });
        setResult({ url: URL.createObjectURL(blob), blob, filename: `${baseName(files[0].name)}.txt` });
        setStatus(value ? `Done — ${value.length} characters extracted.` : "No readable text was found in this DOCX file.");
      } else if (mode === "text-to-pdf") {
        const blob = await docs.textToPdfBlob(text, { pageSize });
        setResult({ url: URL.createObjectURL(blob), blob, filename: "document.pdf" });
        setStatus(`Done — PDF, ${formatBytes(blob.size)}.`);
      } else if (mode === "text-to-docx") {
        const blob = await docs.textToDocxBlob(text);
        setResult({ url: URL.createObjectURL(blob), blob, filename: "document.docx" });
        setStatus(`Done — DOCX, ${formatBytes(blob.size)}.`);
      }
    } catch (e) { setStatus(e.message || "Conversion failed. Check the file is valid and try Chrome or Edge."); }
    setBusy(false);
  }

  async function downloadZip() {
    const { default: JSZip } = await import("jszip");
    const zip = new JSZip();
    result.images.forEach(im => zip.file(im.filename, im.blob));
    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href = url; a.download = "pdf-pages.zip"; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  useEffect(() => { if (mode === "image-to-pdf") takeHandoffFile().then(f => { if (f) addFiles([f]); }); }, []);
  const ready = isTextInput ? text.trim().length > 0 : files.length > 0;
  return (
    <section id="converter" className="doc-tool"><div className="wrap">
      <h2>Add your file</h2>
      <p className="privacy-badge">Private: documents are processed on your device, never uploaded.</p>
      <div className="drop" role="button" tabIndex="0" onClick={() => inputRef.current?.click()}
        onKeyDown={e => { if (e.key === "Enter" || e.key === " ") inputRef.current?.click(); }}
        onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); addFiles(e.dataTransfer.files); }}>
        <strong>{cfg.label}</strong><span>{cfg.hint}</span>
      </div>
      <input ref={inputRef} type="file" accept={cfg.accept} multiple={cfg.multiple} style={{ display: "none" }}
        aria-label={cfg.label} onChange={e => { addFiles(e.target.files); e.target.value = ""; }} />
      {files.length > 0 && !isTextInput && <div className="filelist">
        {files.map((f, i) => (
          <article className="file doc-file" key={f.name + i}>
            <div><h3>{cfg.multiple ? `${i + 1}. ` : ""}{f.name}</h3><div className="muted">{formatBytes(f.size)}</div></div>
            <div className="actions">
              {cfg.multiple && <><button className="btn secondary" onClick={() => move(i, -1)} aria-label="Move up">↑</button>
              <button className="btn secondary" onClick={() => move(i, 1)} aria-label="Move down">↓</button></>}
              <button className="btn secondary" onClick={() => setFiles(files.filter((_, j) => j !== i))}>Remove</button>
            </div>
          </article>))}
      </div>}
      {(mode === "image-to-pdf" || mode === "text-to-pdf" || mode === "pdf-to-image" || mode === "docx-to-image") && <div className="controls doc-controls">
        {(mode === "image-to-pdf" || mode === "text-to-pdf") && <div><label htmlFor="docPageSize">Page size</label>
          <select id="docPageSize" value={pageSize} onChange={e => setPageSize(e.target.value)}>
            <option value="a4">A4</option><option value="letter">US Letter</option>
            {mode === "image-to-pdf" && <option value="fit">Fit to image</option>}
          </select></div>}
        {(mode === "pdf-to-image" || mode === "docx-to-image") && <>
          <div><label htmlFor="docImgFormat">Image format</label>
            <select id="docImgFormat" value={imgFormat} onChange={e => setImgFormat(e.target.value)}>
              <option value="png">PNG — sharp text and graphics</option>
              <option value="jpg">JPG — smaller photo pages</option>
            </select></div>
          {mode === "pdf-to-image" && <div><label htmlFor="docScale">Resolution</label>
            <select id="docScale" value={scale} onChange={e => setScale(Number(e.target.value))}>
              <option value={1}>Standard (72 DPI)</option>
              <option value={2}>High (144 DPI)</option>
              <option value={3}>Print (216 DPI)</option>
            </select></div>}
        </>}
      </div>}
      {(isTextInput || ((mode === "pdf-to-text" || mode === "docx-to-text") && text)) && (
        <div><label htmlFor="docText">{isTextInput ? "Your text" : "Extracted text"}</label>
          <textarea id="docText" rows={12} value={text} readOnly={!isTextInput}
            onChange={e => setText(e.target.value)} placeholder="Type or paste your text here…"
            className="doc-textarea" /></div>
      )}
      <div className="actions">
        <button className="btn" disabled={!ready || busy} onClick={run}>{busy ? "Working…" : cfg.button}</button>
        {result?.url && <a className="btn" href={result.url} download={result.filename}>Download {result.filename.split(".").pop().toUpperCase()}</a>}
        {result?.images?.length > 1 && <button className="btn secondary" onClick={downloadZip}>Download all as ZIP</button>}
      </div>
      {result?.images && <div className="filelist">
        {result.images.map(im => (
          <article className="file doc-result" key={im.page}>
            <img className="thumb" src={im.url} alt={`Page ${im.page}`} />
            <div><h3>Page {im.page}</h3><div className="muted">{im.width} × {im.height}px · {formatBytes(im.blob.size)}</div></div>
            <div className="actions"><a className="btn" href={im.url} download={im.filename}>Download {imgFormat.toUpperCase()}</a></div>
          </article>))}
      </div>}
      <p className="notice" role="status">{status}</p>
    </div></section>
  );
}
