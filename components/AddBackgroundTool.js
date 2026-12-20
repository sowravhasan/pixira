"use client";
import { useRef, useEffect, useState } from "react";
import { takeHandoffFile } from "../lib/handoff";
import { baseName, formatBytes, loadImage } from "../lib/convert";
import { removeBackgroundCanvas } from "../lib/bgremove";

const PRESETS = [["White", "#ffffff"], ["Black", "#000000"], ["Light grey", "#f2f2f2"], ["Pixira red", "#B8241A"], ["Sky blue", "#dbeafe"], ["Soft green", "#dcfce7"]];

// Adds a solid or gradient background behind a transparent image.
// If the photo still has its original background, it can be removed first
// with the same on-device AI model as the remove-background tool.
export default function AddBackgroundTool() {
  const [src, setSrc] = useState(null);
  const [colour, setColour] = useState("#ffffff");
  const [colour2, setColour2] = useState("#dbeafe");
  const [gradient, setGradient] = useState(false);
  const [removeFirst, setRemoveFirst] = useState(false);
  const [format, setFormat] = useState("jpg");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("Add a transparent PNG, or a photo to cut out first.");
  const [result, setResult] = useState(null);
  const inputRef = useRef(null);

  async function onFile(file) {
    if (!file) return;
    setResult(null);
    try {
      const loaded = await loadImage(file);
      setSrc({ ...loaded, name: file.name, file });
      setStatus("Choose a background colour, then press Add background.");
    } catch (e) { setSrc(null); setStatus(e.message || "This file could not be read as an image."); }
  }

  async function apply() {
    if (!src || busy) return;
    setBusy(true); setResult(null);
    try {
      let subject = src.img, sw = src.width, sh = src.height;
      if (removeFirst) {
        subject = await removeBackgroundCanvas(src.file, setStatus);
        sw = subject.width; sh = subject.height;
      }
      const canvas = document.createElement("canvas"); canvas.width = sw; canvas.height = sh;
      const ctx = canvas.getContext("2d");
      if (gradient) {
        const g = ctx.createLinearGradient(0, 0, 0, sh);
        g.addColorStop(0, colour); g.addColorStop(1, colour2);
        ctx.fillStyle = g;
      } else ctx.fillStyle = colour;
      ctx.fillRect(0, 0, sw, sh);
      ctx.drawImage(subject, 0, 0);
      const mime = format === "jpg" ? "image/jpeg" : "image/png";
      const blob = await new Promise(r => canvas.toBlob(r, mime, 0.92));
      setResult({ url: URL.createObjectURL(blob), blob, width: sw, height: sh });
      setStatus(`Done — ${sw} × ${sh}px ${format.toUpperCase()}, ${formatBytes(blob.size)}.`);
    } catch (e) { setStatus("Could not add the background. Try Chrome or Edge, or use a transparent PNG without removal."); }
    setBusy(false);
  }

  useEffect(() => { takeHandoffFile().then(file => { if (file) onFile(file); }); }, []);
  return (
    <section id="converter"><div className="wrap">
      <h2>Add your image</h2>
      <p className="privacy-badge">Private: files stay on your device.</p>
      <div className="drop" role="button" tabIndex="0" onClick={() => inputRef.current?.click()}
        onKeyDown={e => { if (e.key === "Enter" || e.key === " ") inputRef.current?.click(); }}
        onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); onFile(e.dataTransfer.files?.[0]); }}>
        <strong>Drop an image here, or click to browse</strong>
        <span>Transparent PNG works best · PNG, JPG or WebP</span>
      </div>
      <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp" style={{ display: "none" }}
        aria-label="Choose an image to add a background to" onChange={e => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
      {src && <>
        <div className="controls">
          <div role="group" aria-label="Background colour"><span className="field-label">Background colour</span>
            <div className="preset-row">{PRESETS.map(([label, value]) => (
              <button key={value} type="button" className={colour === value && !gradient ? "btn" : "btn secondary"}
                aria-pressed={colour === value && !gradient} onClick={() => { setColour(value); setGradient(false); setResult(null); }}>{label}</button>))}
            </div></div>
          <div><label htmlFor="bgColour">Custom colour</label>
            <input id="bgColour" type="color" value={colour} onChange={e => { setColour(e.target.value); setGradient(false); setResult(null); }} /></div>
          <div><label htmlFor="bgColour2">Gradient end colour</label>
            <input id="bgColour2" type="color" value={colour2} onChange={e => { setColour2(e.target.value); setGradient(true); setResult(null); }} /></div>
          <label className="check"><input type="checkbox" checked={gradient} onChange={e => { setGradient(e.target.checked); setResult(null); }} /> Gradient background</label>
          <label className="check"><input type="checkbox" checked={removeFirst} onChange={e => { setRemoveFirst(e.target.checked); setResult(null); }} /> Remove original background first (AI, on-device)</label>
          <div><label htmlFor="bgFormat">Output format</label>
            <select id="bgFormat" value={format} onChange={e => { setFormat(e.target.value); setResult(null); }}>
              <option value="jpg">JPG — photos, product listings</option>
              <option value="png">PNG — lossless</option>
            </select></div>
        </div>
        <div style={{ display: "flex", gap: 24, flexWrap: "wrap", alignItems: "flex-start" }}>
          <figure style={{ margin: 0 }}>
            <img src={src.url} alt="Your image before adding a background" style={{ maxWidth: 360, width: "100%", border: "1.5px solid var(--ink)", display: "block", background: "repeating-conic-gradient(#eee 0 25%,#fff 0 50%) 50%/16px 16px" }} />
            <figcaption className="muted">{src.width} × {src.height}px</figcaption>
          </figure>
          {result && <figure style={{ margin: 0 }}>
            <img src={result.url} alt="Your image with the new background" style={{ maxWidth: 360, width: "100%", border: "1.5px solid var(--ink)", display: "block" }} />
            <figcaption className="muted">{result.width} × {result.height}px · {formatBytes(result.blob.size)}</figcaption>
          </figure>}
        </div>
        <div className="actions">
          <button className="btn" disabled={busy} onClick={apply}>{busy ? "Working…" : "Add background"}</button>
          {result && <a className="btn" href={result.url} download={`${baseName(src.name)}-background.${format}`}>Download {format.toUpperCase()}</a>}
        </div>
      </>}
      <p className="notice" role="status">{status}</p>
    </div></section>
  );
}
