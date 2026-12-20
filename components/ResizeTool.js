"use client";
import { useEffect, useRef, useState } from "react";
import { takeHandoffFile } from "../lib/handoff";
import { baseName, formatBytes, loadImage, resolveOutputFormat } from "../lib/convert";

const ACCEPT = "image/png,image/jpeg,image/webp,image/gif,image/bmp,image/svg+xml,image/avif,image/heic,image/heif,.png,.jpg,.jpeg,.webp,.gif,.bmp,.svg,.avif,.heic,.heif";
const MAX_FILES = 50;
const PRESETS = [["Profile 512×512", 512, 512], ["HD / YouTube thumbnail 1280×720", 1280, 720], ["Full HD 1920×1080", 1920, 1080], ["Instagram 1080×1080", 1080, 1080], ["X post 1600×900", 1600, 900], ["Facebook cover 1640×924", 1640, 924], ["Web width 1200", 1200, ""]];

// Resize only: output keeps the input format (JPG stays JPG, PNG stays PNG,
// WebP stays WebP). Formats a browser cannot write back (HEIC, BMP, GIF,
// AVIF, SVG) are saved as PNG, and the page says so.
export default function ResizeTool() {
  const [items, setItems] = useState([]);
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [percent, setPercent] = useState("");
  const [keepAspect, setKeepAspect] = useState(true);
  const [quality, setQuality] = useState(92);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [drag, setDrag] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => () => { items.forEach(i => { URL.revokeObjectURL(i.preview); if (i.result) URL.revokeObjectURL(i.result.url); }); }, []); // eslint-disable-line

  async function addFiles(fileList) {
    const files = [...fileList].slice(0, MAX_FILES);
    const next = [];
    for (const file of files) {
      const item = { id: `${file.name}-${file.size}-${Math.random()}`, file, preview: URL.createObjectURL(file), width: null, height: null, result: null, error: file.size > 50 * 1024 * 1024 ? "File is larger than 50 MB." : "" };
      if (!item.error) {
        try { const loaded = await loadImage(file); item.width = loaded.width; item.height = loaded.height; URL.revokeObjectURL(loaded.url); }
        catch (e) { item.error = e.message; }
      }
      next.push(item);
    }
    setItems(cur => [...cur, ...next].slice(0, MAX_FILES));
    if (next.length && !width && !height && !percent && next[0].width) { setWidth(String(next[0].width)); setHeight(String(next[0].height)); }
    setMessage(next.length ? `${next.length} image${next.length === 1 ? "" : "s"} added. Set the new size, then press Resize.` : "");
  }

  function targetFor(item) {
    if (percent) { const p = Math.max(1, Number(percent)) / 100; return { w: Math.max(1, Math.round(item.width * p)), h: Math.max(1, Math.round(item.height * p)) }; }
    let w = Number(width) || item.width;
    let h = Number(height) || item.height;
    if (keepAspect) {
      if (width && !height) h = Math.round(item.height * w / item.width);
      else if (height && !width) w = Math.round(item.width * h / item.height);
      else if (width && height) { const s = Math.min(w / item.width, h / item.height); w = Math.max(1, Math.round(item.width * s)); h = Math.max(1, Math.round(item.height * s)); }
    }
    return { w: Math.max(1, Math.round(w)), h: Math.max(1, Math.round(h)) };
  }

  async function resizeOne(item) {
    if (item.error) return item;
    try {
      const { img, url } = await loadImage(item.file);
      try {
        const { w, h } = targetFor(item);
        const format = resolveOutputFormat(item.file, "same");
        const canvas = document.createElement("canvas"); canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (format === "jpg") { ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, w, h); }
        ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, w, h);
        const mime = format === "jpg" ? "image/jpeg" : `image/${format}`;
        const blob = await new Promise((res, rej) => canvas.toBlob(b => b ? res(b) : rej(new Error("Your browser could not encode that format.")), mime, quality / 100));
        return { ...item, result: { url: URL.createObjectURL(blob), blob, width: w, height: h, format, filename: `${baseName(item.file.name)}-${w}x${h}.${format}` }, error: "" };
      } finally { URL.revokeObjectURL(url); }
    } catch (e) { return { ...item, result: null, error: e.message }; }
  }

  async function resizeAll() {
    setBusy(true); setMessage("Resizing in your browser…");
    const updated = [];
    for (const item of items) { const done = await resizeOne(item); if (item.result && done.result?.url !== item.result.url) URL.revokeObjectURL(item.result.url); updated.push(done); setItems([...updated, ...items.slice(updated.length)]); }
    setItems(updated);
    const ok = updated.filter(i => i.result).length;
    setMessage(ok ? `${ok} image${ok === 1 ? "" : "s"} resized. Download individually or as a ZIP.` : "No images could be resized. Check the errors below.");
    setBusy(false);
  }

  async function downloadZip() {
    const { default: JSZip } = await import("jszip");
    const zip = new JSZip(); const used = new Set();
    items.filter(i => i.result).forEach(i => { let name = i.result.filename; let n = 2; while (used.has(name)) { const d = name.lastIndexOf("."); name = `${name.slice(0, d)} (${n++})${name.slice(d)}`; } used.add(name); zip.file(name, i.result.blob); });
    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href = url; a.download = "resized-images.zip"; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  // Percent scaling also updates the width/height fields so they never show stale values.
  function applyPercent(value) {
    setPercent(value);
    const p = Number(value);
    if (items[0]?.width && p > 0) {
      setWidth(String(Math.max(1, Math.round(items[0].width * p / 100))));
      setHeight(String(Math.max(1, Math.round(items[0].height * p / 100))));
    }
  }

  const done = items.filter(i => i.result);
  useEffect(() => { takeHandoffFile().then(file => { if (file) addFiles([file]); }); }, []);
  return (
    <section id="converter"><div className="wrap">
      <h2>Add your images</h2>
      <p className="privacy-badge">Private: files stay on your device.</p>
      <p className="muted">Resize only — no format conversion. JPG stays JPG, PNG stays PNG, WebP stays WebP. HEIC, BMP, GIF, AVIF and SVG inputs are saved as PNG because browsers cannot write those formats back.</p>
      <div className={`drop ${drag ? "drag" : ""}`} role="button" tabIndex="0"
        onClick={() => inputRef.current?.click()}
        onKeyDown={e => { if (e.key === "Enter" || e.key === " ") inputRef.current?.click(); }}
        onDragOver={e => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
        onDrop={e => { e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files); }}>
        <strong>Drop images here, or click to browse</strong>
        <span>PNG, JPG, WebP, GIF, BMP, SVG, AVIF or HEIC · up to 50 files · 50 MB each</span>
      </div>
      <input ref={inputRef} type="file" accept={ACCEPT} multiple style={{ display: "none" }} aria-label="Choose images to resize"
        onChange={e => { addFiles(e.target.files); e.target.value = ""; }} />
      <div className="controls">
        <div><label htmlFor="resizeWidth">New width px</label>
          <input id="resizeWidth" type="number" min="1" placeholder="Original" value={width} onChange={e => { setWidth(e.target.value); setPercent(""); if (keepAspect && items[0]?.width && e.target.value) setHeight(String(Math.round(items[0].height * Number(e.target.value) / items[0].width))); }} /></div>
        <div><label htmlFor="resizeHeight">New height px</label>
          <input id="resizeHeight" type="number" min="1" placeholder="Original" value={height} onChange={e => { setHeight(e.target.value); setPercent(""); if (keepAspect && items[0]?.height && e.target.value) setWidth(String(Math.round(items[0].width * Number(e.target.value) / items[0].height))); }} /></div>
        <div><label htmlFor="resizePercent">Or scale by percent</label>
          <input id="resizePercent" type="number" min="1" max="1000" placeholder="e.g. 50" value={percent} onChange={e => applyPercent(e.target.value)} /></div>
        <div><label htmlFor="resizeQuality">JPG/WebP quality: {quality}%</label>
          <input id="resizeQuality" type="range" min="40" max="100" value={quality} onChange={e => setQuality(Number(e.target.value))} /></div>
        <label className="check"><input type="checkbox" checked={keepAspect} onChange={e => setKeepAspect(e.target.checked)} /> Keep aspect ratio (never stretch)</label>
        <div><label htmlFor="resizeCommonSizes">Common sizes</label><div className="preset-row">
          <select id="resizeCommonSizes" defaultValue="" onChange={e => { const pr = PRESETS[Number(e.target.value)]; if (pr) { setWidth(String(pr[1])); setHeight(pr[2] ? String(pr[2]) : ""); setPercent(""); if (pr[2]) { setKeepAspect(false); setMessage(`Preset set to exact ${pr[1]} × ${pr[2]}px — aspect lock turned off so the output matches the preset exactly. Re-check "Keep aspect ratio" to fit inside ${pr[1]} × ${pr[2]} instead without stretching.`); } } }}>
            <option value="" disabled>Common sizes…</option>
            {PRESETS.map(([label], i) => <option key={label} value={i}>{label}</option>)}
          </select>
          {[25, 50, 75].map(p => <button key={p} type="button" className="btn secondary" onClick={() => applyPercent(String(p))}>{p}%</button>)}
        </div></div>
      </div>
      <div className="actions">
        <button className="btn" disabled={!items.length || busy} onClick={resizeAll}>{busy ? "Resizing…" : `Resize ${items.length || ""} image${items.length === 1 ? "" : "s"}`}</button>
        <button className="btn secondary" disabled={!done.length || busy} onClick={downloadZip}>Download all as ZIP</button>
        <button className="btn secondary" disabled={!items.length || busy} onClick={() => { items.forEach(i => { URL.revokeObjectURL(i.preview); if (i.result) URL.revokeObjectURL(i.result.url); }); setItems([]); setMessage(""); }}>Clear all</button>
      </div>
      {message && <div className="notice ok">{message}</div>}
      {items.length > 0 && <div className="filelist">
        {items.map(item => (
          <article className="file" key={item.id}>
            <img className="thumb" src={item.preview} alt="" />
            <div>
              <h3>{item.file.name}</h3>
              <div className="muted">{item.width ? `${item.width} × ${item.height}px · ` : ""}{formatBytes(item.file.size)}</div>
              {item.error && <div className="error">{item.error}</div>}
              {item.result && <div className="done">Resized: {item.result.filename} · {item.result.width} × {item.result.height}px · {formatBytes(item.result.blob.size)}</div>}
            </div>
            <div className="actions">
              {item.result && <a className="btn" href={item.result.url} download={item.result.filename}>Download {item.result.format.toUpperCase()}</a>}
              <button className="btn secondary" onClick={() => setItems(items.filter(i => i.id !== item.id))}>Remove</button>
            </div>
          </article>
        ))}
      </div>}
    </div></section>
  );
}
