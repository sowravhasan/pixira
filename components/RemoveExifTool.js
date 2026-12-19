"use client";
import { useRef, useEffect, useState } from "react";
import { takeHandoffFile } from "../lib/handoff";
import { baseName, formatBytes, loadImage, resolveOutputFormat } from "../lib/convert";
import { readMetadata } from "../lib/exif";

// Shows the metadata a photo carries (camera, dates, GPS presence) and
// produces a clean copy in the same format with metadata stripped by
// re-encoding locally. Nothing is uploaded.
export default function RemoveExifTool() {
  const [items, setItems] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const inputRef = useRef(null);

  async function addFiles(fileList) {
    const files = [...fileList].slice(0, 50);
    const next = [];
    for (const file of files) {
      const item = { id: `${file.name}-${file.size}-${Math.random()}`, file, preview: URL.createObjectURL(file), metadata: null, result: null, error: "" };
      try { item.metadata = await readMetadata(file); } catch { item.metadata = []; }
      next.push(item);
    }
    setItems(cur => [...cur, ...next].slice(0, 50));
    setMessage(next.length ? `${next.length} image${next.length === 1 ? "" : "s"} checked. Review the metadata found, then remove it.` : "");
  }

  async function stripOne(item) {
    try {
      const { img, url, width, height } = await loadImage(item.file);
      try {
        const format = resolveOutputFormat(item.file, "same");
        const canvas = document.createElement("canvas"); canvas.width = width; canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (format === "jpg") { ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, width, height); }
        ctx.drawImage(img, 0, 0);
        const mime = format === "jpg" ? "image/jpeg" : `image/${format}`;
        const blob = await new Promise((res, rej) => canvas.toBlob(b => b ? res(b) : rej(new Error("Encoding failed.")), mime, 0.95));
        const cleanFile = new File([blob], "clean", { type: mime });
        const remaining = await readMetadata(cleanFile).catch(() => []);
        return { ...item, result: { url: URL.createObjectURL(blob), blob, format, filename: `${baseName(item.file.name)}-no-metadata.${format}`, remaining }, error: "" };
      } finally { URL.revokeObjectURL(url); }
    } catch (e) { return { ...item, result: null, error: e.message }; }
  }

  async function stripAll() {
    setBusy(true); setMessage("Removing metadata in your browser…");
    const updated = [];
    for (const item of items) { updated.push(await stripOne(item)); setItems([...updated, ...items.slice(updated.length)]); }
    setItems(updated);
    const ok = updated.filter(i => i.result).length;
    setMessage(ok ? `Metadata removed from ${ok} image${ok === 1 ? "" : "s"}. Download the clean copies below.` : "No images could be processed. Check the errors below.");
    setBusy(false);
  }

  async function downloadZip() {
    const { default: JSZip } = await import("jszip");
    const zip = new JSZip();
    items.filter(i => i.result).forEach(i => zip.file(i.result.filename, i.result.blob));
    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href = url; a.download = "no-metadata-images.zip"; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  const done = items.filter(i => i.result);
  useEffect(() => { takeHandoffFile().then(file => { if (file) addFiles([file]); }); }, []);
  return (
    <section id="converter"><div className="wrap">
      <h2>Add your images</h2>
      <p className="privacy-badge">Private: metadata is read and removed on your device.</p>
      <div className="drop" role="button" tabIndex="0" onClick={() => inputRef.current?.click()}
        onKeyDown={e => { if (e.key === "Enter" || e.key === " ") inputRef.current?.click(); }}
        onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); addFiles(e.dataTransfer.files); }}>
        <strong>Drop images here, or click to browse</strong>
        <span>JPG, PNG or WebP · up to 50 files · same format out, metadata stripped</span>
      </div>
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" multiple style={{ display: "none" }}
        aria-label="Choose images to remove EXIF metadata from" onChange={e => { addFiles(e.target.files); e.target.value = ""; }} />
      <div className="actions">
        <button className="btn" disabled={!items.length || busy} onClick={stripAll}>{busy ? "Removing…" : `Remove metadata from ${items.length || ""} image${items.length === 1 ? "" : "s"}`}</button>
        <button className="btn secondary" disabled={!done.length || busy} onClick={downloadZip}>Download all as ZIP</button>
        <button className="btn secondary" disabled={!items.length || busy} onClick={() => { setItems([]); setMessage(""); }}>Clear all</button>
      </div>
      {message && <div className="notice ok">{message}</div>}
      {items.length > 0 && <div className="filelist">
        {items.map(item => (
          <article className="file" key={item.id}>
            <img className="thumb" src={item.preview} alt="" />
            <div>
              <h3>{item.file.name}</h3>
              <div className="muted">{formatBytes(item.file.size)}</div>
              {item.metadata && (item.metadata.length
                ? <ul>{item.metadata.map(([k, v]) => <li key={k + v}><strong>{k}:</strong> {v}</li>)}</ul>
                : <p className="muted">No EXIF/metadata found in this file.</p>)}
              {item.error && <div className="error">{item.error}</div>}
              {item.result && <div className="done">Clean copy: {item.result.filename} · {formatBytes(item.result.blob.size)} · metadata after removal: {item.result.remaining.length ? item.result.remaining.map(([k]) => k).join(", ") : "none found"}</div>}
            </div>
            <div className="actions">
              {item.result && <a className="btn" href={item.result.url} download={item.result.filename}>Download clean {item.result.format.toUpperCase()}</a>}
              <button className="btn secondary" onClick={() => setItems(items.filter(i => i.id !== item.id))}>Remove</button>
            </div>
          </article>
        ))}
      </div>}
    </div></section>
  );
}
