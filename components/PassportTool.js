"use client";
import { useEffect, useRef, useState } from "react";
import { takeHandoffFile } from "../lib/handoff";
import { baseName, formatBytes, loadImage, withJpegDensity } from "../lib/convert";
import { removeBackgroundCanvas } from "../lib/bgremove";

// Sizes at 300 DPI. Presets cover the most common portal requirements;
// always check your authority's exact specification before submitting.
const PRESETS = [
  ["35×45 mm — UK, EU, India, Schengen", 413, 531],
  ["2×2 in — USA", 600, 600],
  ["40×50 mm — Bangladesh, many portals", 472, 591],
  ["33×48 mm — China", 390, 567],
  ["50×70 mm — Canada", 591, 827],
  ["45×35 mm — landscape ID", 531, 413],
];
const BACKGROUNDS = [["keep", "Keep original background"], ["#ffffff", "White (AI remove + fill)"], ["#f2f2f2", "Light grey (AI remove + fill)"], ["#dbeafe", "Light blue (AI remove + fill)"]];

export default function PassportTool() {
  const [src, setSrc] = useState(null); // {img,url,width,height,name,file}
  const [preset, setPreset] = useState(0);
  const [zoom, setZoom] = useState(100);
  const [posX, setPosX] = useState(50);
  const [posY, setPosY] = useState(50);
  const [background, setBackground] = useState("#ffffff");
  const [targetKb, setTargetKb] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("Add a clear front-facing photo.");
  const [result, setResult] = useState(null); // {url,blob,width,height}
  const [sheet, setSheet] = useState(null);
  const cutoutRef = useRef(null);
  const inputRef = useRef(null);
  const [, pw, ph] = PRESETS[preset];

  useEffect(() => () => { if (src) URL.revokeObjectURL(src.url); }, [src]);

  async function onFile(file) {
    if (!file) return;
    setResult(null); setSheet(null); cutoutRef.current = null;
    try {
      const loaded = await loadImage(file);
      setSrc({ ...loaded, name: file.name, file });
      setStatus("Position your face inside the frame, choose a background, then create the photo.");
    } catch (e) { setSrc(null); setStatus(e.message || "This file could not be read as an image."); }
  }

  function drawPhoto(sourceCanvasOrImg, sw, sh) {
    const canvas = document.createElement("canvas"); canvas.width = pw; canvas.height = ph;
    const ctx = canvas.getContext("2d");
    if (background !== "keep") { ctx.fillStyle = background; ctx.fillRect(0, 0, pw, ph); }
    const scale = Math.max(pw / sw, ph / sh) * (zoom / 100);
    const dw = sw * scale, dh = sh * scale;
    const dx = (pw - dw) * posX / 100, dy = (ph - dh) * posY / 100;
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
    ctx.drawImage(sourceCanvasOrImg, dx, dy, dw, dh);
    return canvas;
  }

  async function encodeJpeg(canvas) {
    // Decimal KB (100KB = 100,000 bytes), matching portal limits.
    // Density is stamped before measuring so the final file stays <= target.
    const target = Number(targetKb) > 0 ? Number(targetKb) * 1000 : 0;
    const encode = async (q) => withJpegDensity(await new Promise(r => canvas.toBlob(r, "image/jpeg", q)), 300);
    let quality = 0.92;
    let blob = await encode(quality);
    if (target && blob.size > target) {
      let low = 0.3, high = quality;
      for (let i = 0; i < 8; i++) {
        const mid = (low + high) / 2;
        const cand = await encode(mid);
        if (cand.size > target) high = mid; else { low = mid; blob = cand; }
      }
    }
    return blob;
  }

  async function create() {
    if (!src || busy) return;
    setBusy(true); setResult(null); setSheet(null);
    try {
      let source = src.img, sw = src.width, sh = src.height;
      if (background !== "keep") {
        if (!cutoutRef.current) cutoutRef.current = await removeBackgroundCanvas(src.file, setStatus);
        source = cutoutRef.current; sw = source.width; sh = source.height;
      }
      const canvas = drawPhoto(source, sw, sh);
      const blob = await encodeJpeg(canvas);
      setResult({ url: URL.createObjectURL(blob), blob, width: pw, height: ph, canvas });
      setStatus(`Done — ${pw} × ${ph}px JPG, ${formatBytes(blob.size)}${targetKb ? ` (target ${targetKb}KB)` : ""}. Check the framing before submitting.`);
    } catch (e) { setStatus("Could not create the photo. Try Chrome or Edge, or keep the original background."); }
    setBusy(false);
  }

  async function makeSheet() {
    if (!result) return;
    // 4×6 inch sheet at 300 DPI with as many copies as fit, white gaps for cutting.
    const W = 1800, H = 1200, gap = 24;
    const cols = Math.max(1, Math.floor((W + gap) / (pw + gap)));
    const rows = Math.max(1, Math.floor((H + gap) / (ph + gap)));
    const canvas = document.createElement("canvas"); canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, W, H);
    const startX = (W - (cols * pw + (cols - 1) * gap)) / 2;
    const startY = (H - (rows * ph + (rows - 1) * gap)) / 2;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++)
      ctx.drawImage(result.canvas, startX + c * (pw + gap), startY + r * (ph + gap));
    const blob = await withJpegDensity(await new Promise(res => canvas.toBlob(res, "image/jpeg", 0.95)), 300);
    setSheet({ url: URL.createObjectURL(blob), blob, count: cols * rows });
  }

  useEffect(() => { takeHandoffFile().then(file => { if (file) onFile(file); }); }, []);
  return (
    <section id="converter"><div className="wrap">
      <h2>Add your photo</h2>
      <p className="privacy-badge">Private: your photo stays on your device.</p>
      <div className="drop" role="button" tabIndex="0" onClick={() => inputRef.current?.click()}
        onKeyDown={e => { if (e.key === "Enter" || e.key === " ") inputRef.current?.click(); }}
        onDragOver={e => e.preventDefault()}
        onDrop={e => { e.preventDefault(); onFile(e.dataTransfer.files?.[0]); }}>
        <strong>Drop a photo here, or click to browse</strong>
        <span>PNG, JPG or WebP · clear, front-facing, good light</span>
      </div>
      <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp" style={{ display: "none" }}
        aria-label="Choose a photo for passport size" onChange={e => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
      {src && <>
        <div className="controls">
          <div><label htmlFor="passportSize">Photo size</label>
            <select id="passportSize" value={preset} onChange={e => { setPreset(Number(e.target.value)); setResult(null); setSheet(null); }}>
              {PRESETS.map(([label], i) => <option key={label} value={i}>{label}</option>)}
            </select></div>
          <div><label htmlFor="passportBg">Background</label>
            <select id="passportBg" value={background} onChange={e => { setBackground(e.target.value); setResult(null); setSheet(null); }}>
              {BACKGROUNDS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select></div>
          <div><label htmlFor="passportZoom">Zoom: {zoom}%</label>
            <input id="passportZoom" type="range" min="60" max="220" value={zoom} onChange={e => setZoom(Number(e.target.value))} /></div>
          <div><label htmlFor="passportX">Horizontal position: {posX}%</label>
            <input id="passportX" type="range" min="0" max="100" value={posX} onChange={e => setPosX(Number(e.target.value))} /></div>
          <div><label htmlFor="passportY">Vertical position: {posY}%</label>
            <input id="passportY" type="range" min="0" max="100" value={posY} onChange={e => setPosY(Number(e.target.value))} /></div>
          <div><label htmlFor="passportKb">Target size KB, optional</label>
            <input id="passportKb" type="number" min="5" placeholder="e.g. 100" value={targetKb} onChange={e => setTargetKb(e.target.value)} /></div>
        </div>
        <div style={{ display: "flex", gap: 24, flexWrap: "wrap", alignItems: "flex-start" }}>
          <figure style={{ margin: 0 }}>
            <div style={{ position: "relative", width: 240, aspectRatio: `${pw}/${ph}`, overflow: "hidden", border: "1.5px solid var(--ink)", background: background === "keep" ? "#eee" : background }}>
              <img src={src.url} alt="Your photo in the passport frame"
                style={{ position: "absolute", width: `${Math.max(100, 100 * (pw / ph) / (src.width / src.height)) * zoom / 100}%`, maxWidth: "none", left: `${posX}%`, top: `${posY}%`, transform: "translate(-50%,-50%)" }} />
              <div aria-hidden="true" style={{ position: "absolute", inset: "8% 18% 18% 18%", border: "2px dashed rgba(184,36,26,.8)", borderRadius: "50%" }} />
            </div>
            <figcaption className="muted">Keep your face inside the dashed guide. Output {pw} × {ph}px (300 DPI).</figcaption>
          </figure>
          {result && <figure style={{ margin: 0 }}>
            <img src={result.url} alt="Your passport photo result" style={{ width: 240, maxWidth: "100%", border: "1.5px solid var(--ink)", display: "block" }} />
            <figcaption className="muted">{result.width} × {result.height}px · {formatBytes(result.blob.size)}</figcaption>
          </figure>}
          {sheet && <figure style={{ margin: 0 }}>
            <img src={sheet.url} alt="Printable sheet of passport photos" style={{ width: 320, maxWidth: "100%", border: "1.5px solid var(--ink)", display: "block" }} />
            <figcaption className="muted">{sheet.count} copies on a 4×6 inch sheet.</figcaption>
          </figure>}
        </div>
        <div className="actions">
          <button className="btn" disabled={busy} onClick={create}>{busy ? "Working…" : "Create passport photo"}</button>
          {result && <a className="btn" href={result.url} download={`${baseName(src.name)}-passport-${pw}x${ph}.jpg`}>Download JPG</a>}
          {result && <button className="btn secondary" onClick={makeSheet}>Make printable 4×6 sheet</button>}
          {sheet && <a className="btn" href={sheet.url} download="passport-photo-sheet-4x6.jpg">Download sheet JPG</a>}
        </div>
      </>}
      <p className="notice" role="status">{status}</p>
    </div></section>
  );
}
