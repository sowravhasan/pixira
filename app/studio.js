"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
const CompareSlider = dynamic(() => import("../components/CompareSlider"), { ssr: false });
import { OUTPUT_FORMATS, avifFallbackAvailable, compressImage, convertImage, enhanceImage, formatBytes, loadImage } from "../lib/convert";
import { detectFormat } from "../lib/formats";
import { CONTINUE_TARGETS, sendToTool, takeHandoffFile } from "../lib/handoff";

const ACCEPT = "image/png,image/jpeg,image/webp,image/gif,image/bmp,image/svg+xml,image/avif,image/x-icon,image/heic,image/heif,.png,.jpg,.jpeg,.webp,.gif,.bmp,.svg,.avif,.ico,.heic,.heif";
const MAX_FILES = 50;
const MAX_FILE_SIZE = 50 * 1024 * 1024;

const ACCEPT_BY_FORMAT = { png:"image/png,.png", jpg:"image/jpeg,.jpg,.jpeg", webp:"image/webp,.webp", gif:"image/gif,.gif", bmp:"image/bmp,.bmp", svg:"image/svg+xml,.svg", avif:"image/avif,.avif", ico:"image/x-icon,.ico", heic:"image/heic,image/heif,.heic,.heif" };
export default function Studio({ initialMode = "convert", presetFormat = "webp", targetKb = "", heading = "Add your images", inputFormat = "", locked = false, slug = "" }) {
  // Locked tool pages do only what the page says: fixed mode, fixed output
  // format, no cross-tool settings. The home studio (locked=false) stays general.
  const isTargetKb = locked && initialMode === "compress" && Boolean(targetKb);
  const isUpscale = slug === "upscale-image";
  const accept = ACCEPT_BY_FORMAT[inputFormat] || ACCEPT;
  const [items, setItems] = useState([]);
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(""); const [warning, setWarning] = useState(""); const cancelRef = useRef(false); const [progress, setProgress] = useState(null);
  const [mode, setMode] = useState(initialMode);
  useEffect(() => { takeHandoffFile().then(f => { if (f) addFiles([f]); }); }, []);
  useEffect(() => { try { const saved = JSON.parse(localStorage.getItem(`pixira-settings-${slug || "home"}`) || "null"); if (saved?.quality) { setOptions(o => ({ ...o, quality: saved.quality })); setCompressOptions(o => ({ ...o, quality: saved.quality })); } } catch {} }, []);
  useEffect(() => { if (locked) return; const m = new URLSearchParams(window.location.search).get("mode"); if (["convert","compress","enhance"].includes(m)) setMode(m); }, [locked]);
  const [compare, setCompare] = useState(50); const [selectedId, setSelectedId] = useState(null);
  const [compressOptions, setCompressOptions] = useState({
    format: locked ? (targetKb ? "same" : presetFormat) : (initialMode === "compress" && ["jpg","png","webp"].includes(presetFormat) ? presetFormat : "auto"), quality: 88, targetSizeKb: targetKb, maxDimension: "", background: "#ffffff",
  });
  const [enhanceOptions, setEnhanceOptions] = useState({
    format: locked ? "same" : "png", quality: 95, scale: slug === "sharpen-image" || slug === "image-enhancer" ? 1 : (["1","2","3"].includes(String(presetFormat)) ? Number(presetFormat) : 2), sharpness: slug === "upscale-image" ? 12 : 35, contrast: slug === "upscale-image" ? 0 : 12, saturation: slug === "upscale-image" ? 0 : 10, brightness: 0, background: "#ffffff",
  });
  const [options, setOptions] = useState({
    format: ["png","jpg","webp","gif","ico","bmp","avif","svg"].includes(presetFormat) ? presetFormat : "webp",
    quality: 92,
    width: "",
    height: "",
    keepAspect: true,
    background: "#ffffff",
    backgroundMode: "auto",
    icoSize: 256, icoSizes: [16, 32, 48],
  });
  const inputRef = useRef(null);

  const validItems = items.filter((i) => !i.error && i.width);
  const converted = items.filter((i) => i.result); const selected = converted.find(i=>i.id===selectedId) || converted[0];
  const totalOriginal = useMemo(() => items.reduce((sum, i) => sum + i.file.size, 0), [items]);
  const totalConverted = useMemo(() => converted.reduce((sum, i) => sum + i.result.blob.size, 0), [converted]);

  async function addFiles(fileList) {
    let files = [...fileList].slice(0, MAX_FILES);
    if (inputFormat) {
      const accepted=[]; const rejected=[];
      for (const f of files) { const fmt=await detectFormat(f); if (fmt===inputFormat) accepted.push(f); else rejected.push(`${f.name} (${fmt.toUpperCase()})`); }
      if (rejected.length) setWarning(`${rejected.length} file${rejected.length===1?" was":"s were"} not added: ${rejected.join(", ")}. This page only accepts ${inputFormat.toUpperCase()}.`);
      else setWarning("");
      files=accepted;
    }
    const seen=new Set(items.map(i=>`${i.file.name}-${i.file.size}-${i.file.lastModified}`));
    files=files.filter(f=>{const k=`${f.name}-${f.size}-${f.lastModified}`; if(seen.has(k))return false; seen.add(k); return true;});
    const next = [];
    for (const file of files) {
      const item = {
        id: `${file.name}-${file.size}-${file.lastModified}-${Math.random()}`,
        file,
        preview: URL.createObjectURL(file),
        width: null,
        height: null,
        result: null,
        error: file.size > MAX_FILE_SIZE ? "File is larger than 50 MB." : "",
      };
      if (!item.error) {
        try {
          const loaded = await loadImage(file);
          item.width = loaded.width;
          item.height = loaded.height;
          URL.revokeObjectURL(loaded.url);
        } catch (error) {
          item.error = error.message;
        }
      }
      next.push(item);
    }
    setItems((current) => [...current, ...next].slice(0, MAX_FILES));
    setMessage(next.length ? `${next.length} image${next.length === 1 ? "" : "s"} added.${locked ? " Press the button below to process." : " Choose a tool and settings, then process."}` : "");
  }

  async function convertOne(item) {
    if (item.error) return item;
    try {
      const result = mode === "compress"
        ? await compressImage(item.file, compressOptions)
        : mode === "enhance"
          ? await enhanceImage(item.file, enhanceOptions)
          : await convertImage(item.file, options);
      return { ...item, result: { ...result, tool: mode, url: URL.createObjectURL(result.blob) }, error: "" };
    } catch (error) {
      return { ...item, result: null, error: error.message };
    }
  }

  async function convertAll() {
    try { localStorage.setItem(`pixira-settings-${slug || "home"}`, JSON.stringify({ quality: mode === "compress" ? compressOptions.quality : options.quality })); } catch {}
    cancelRef.current=false; setBusy(true);
    setMessage(mode === "compress" ? "Optimising in your browser…" : mode === "enhance" ? "Enhancing in your browser…" : "Converting in your browser…");
    if (!validItems.length) { setMessage("No valid images to process. Check the errors below."); return; }
    const updated = [...items];
    let doneCount = 0;
    for (let index = 0; index < items.length; index++) { if(cancelRef.current) break; if (items[index].error || !items[index].width) continue; setProgress({done:doneCount,total:validItems.length});
      setMessage(`Processing ${doneCount + 1} of ${validItems.length}: ${items[index].file.name} — one at a time so large batches stay stable.`);
      const done = await convertOne(items[index]); doneCount++;
      if (items[index].result?.url && done.result?.url !== items[index].result.url) URL.revokeObjectURL(items[index].result.url);
      updated[index] = done;
      setItems([...updated]);
    }
    setItems(updated);
    const ok = updated.filter((i) => i.result).length;
    setMessage(ok ? `${ok} image${ok === 1 ? "" : "s"} processed. Download individually or as a ZIP.` : "No images could be processed. Check the errors below.");
    setProgress(null); setBusy(false);
  }

  async function downloadZip() {
    const { default: JSZip } = await import("jszip");
    const zip = new JSZip();
    const used=new Set(); converted.forEach((item)=>{let name=item.result.filename; if(used.has(name)){const dot=name.lastIndexOf("."); let n=2; while(used.has(`${name.slice(0,dot)} (${n})${name.slice(dot)}`))n++; name=`${name.slice(0,dot)} (${n})${name.slice(dot)}`;} used.add(name); zip.file(name,item.result.blob);});
    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${mode}-images.zip`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),10000);
  }

  function clearAll() {
    items.forEach((i) => {
      URL.revokeObjectURL(i.preview);
      if (i.result?.url) URL.revokeObjectURL(i.result.url);
    });
    setItems([]);
    setMessage("");
  }


  const [avifEncodeOk, setAvifEncodeOk] = useState(null);
  useEffect(() => {
    // Warn before upload when this browser cannot encode AVIF.
    if (options.format === "avif" || compressOptions.format === "avif" || enhanceOptions.format === "avif") {
      const c = document.createElement("canvas"); c.width = 2; c.height = 2;
      c.toBlob((b) => setAvifEncodeOk(Boolean(b && b.type === "image/avif")), "image/avif");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    try { localStorage.removeItem("pixira-settings"); } catch {}
    const onPaste = (e) => { const files = [...(e.clipboardData?.files || [])]; if (files.length) addFiles(files); };
    const onDrop = (e) => { e.preventDefault(); if (e.dataTransfer?.files?.length) addFiles(e.dataTransfer.files); };
    const onDrag = (e) => e.preventDefault();
    window.addEventListener("paste", onPaste);
    window.addEventListener("drop", onDrop);
    window.addEventListener("dragover", onDrag);
    return () => { window.removeEventListener("paste", onPaste); window.removeEventListener("drop", onDrop); window.removeEventListener("dragover", onDrag); };
  }, []);

  const demoFormat = ["", "png", "jpg", "webp", "svg"].includes(inputFormat) ? (inputFormat || "png") : null;
  function addSample() {
    if (!demoFormat) return;
    if (demoFormat === "svg") {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><rect width="1200" height="800" fill="#FAF5EF"/><circle cx="860" cy="240" r="170" fill="#B8241A"/><text x="90" y="360" font-family="Georgia" font-size="92" font-weight="700" fill="#201A17">Pixira</text><text x="94" y="440" font-family="Georgia" font-size="42" fill="#201A17">Sharper images. Smaller files.</text></svg>`;
      addFiles([new File([svg], "pixira-sample.svg", { type: "image/svg+xml" })]);
      return;
    }
    const canvas = document.createElement("canvas"); canvas.width = 1200; canvas.height = 800;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#FAF5EF"; ctx.fillRect(0, 0, 1200, 800);
    ctx.fillStyle = "#B8241A"; ctx.beginPath(); ctx.arc(860, 240, 170, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#201A17"; ctx.font = "700 92px Georgia"; ctx.fillText("Pixira", 90, 360);
    ctx.font = "42px Georgia"; ctx.fillText("Sharper images. Smaller files.", 94, 440);
    const mime = demoFormat === "jpg" ? "image/jpeg" : `image/${demoFormat}`;
    canvas.toBlob((blob) => { if (blob) addFiles([new File([blob], `pixira-sample.${demoFormat}`, { type: mime })]); }, mime, 0.92);
  }
  const settingsChanged = converted.length>0; const convertedOriginal = converted.reduce((sum, i) => sum + i.file.size, 0); const totalSaved = convertedOriginal - totalConverted;

  return (
        <section id="converter"><div className="wrap">
          <h2>{heading}</h2><p className="privacy-badge">Private: files stay on your device.</p>{avifEncodeOk === false && (avifFallbackAvailable()
            ? <p role="status" className="notice">Your browser has no built-in AVIF encoder, so Pixira will load its local AVIF encoder (about 3.4 MB, once) and encode on your device. Nothing is uploaded.</p>
            : <p role="alert" className="notice">AVIF encoding is unavailable in this browser. Convert to <button className="linklike" onClick={() => { setOptions(o => ({ ...o, format: "webp" })); setCompressOptions(o => ({ ...o, format: "webp" })); setEnhanceOptions(o => ({ ...o, format: "webp" })); }}>WebP</button> or <button className="linklike" onClick={() => { setOptions(o => ({ ...o, format: "jpg" })); setCompressOptions(o => ({ ...o, format: "jpg" })); setEnhanceOptions(o => ({ ...o, format: "jpg" })); }}>JPG</button> instead.</p>)}{warning && <p role="alert" aria-live="assertive" className="notice">{warning} <button className="linklike" onClick={()=>setWarning("")}>Dismiss</button></p>}{progress && <p role="status" aria-live="polite">Processing {progress.done+1} of {progress.total} <button className="linklike" onClick={()=>{cancelRef.current=true;}}>Cancel</button></p>}
          <details className="formats-disclosure"><summary>Supported formats</summary><p className="muted">{inputFormat ? `This page accepts ${inputFormat.toUpperCase()} files only.` : "Input: PNG, JPG, WebP, GIF, BMP, SVG, AVIF, ICO and HEIC."} Maximum 50 files, 50 MB each.</p></details>{demoFormat && <p><button className="linklike" onClick={addSample}>Try a demo image</button></p>}
          <div
            className={`drop ${drag ? "drag" : ""}`}
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); e.stopPropagation(); setDrag(false); addFiles(e.dataTransfer.files); }}
            role="button" tabIndex="0"
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") inputRef.current?.click(); }}
          >
            <strong>Drop images here, or click to browse</strong>
            <span>{inputFormat ? `${inputFormat.toUpperCase()} files only` : "PNG, JPG, WebP, GIF, BMP, SVG, AVIF, ICO or HEIC"} · up to 50 files · 50 MB each</span>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            multiple
            style={{ display: "none" }}
            onChange={(e) => {
              addFiles(e.target.files);
              e.target.value = "";
            }}
          />

          {!locked && <div className="mode-tabs" role="tablist" aria-label="Image tool">
            {[
              ["convert", "01 · Convert", "PNG, JPG, WebP, GIF, ICO and more"],
              ["compress", "02 · Compress", "Smaller file, visually high quality"],
              ["enhance", "03 · Enhance", "Sharpen & upscale (smooth), no AI"],
            ].map(([value, title, text]) => (
              <button key={value} role="tab" aria-selected={mode === value} className={mode === value ? "active" : ""} onClick={() => setMode(value)}>
                <strong>{title}</strong><span>{text}</span>
              </button>
            ))}
          </div>}

          {mode === "compress" && (
            <div className="controls">
              {!locked && <div><label htmlFor="compressFormat">Optimised format</label>
                <select id="compressFormat" value={compressOptions.format} onChange={(e) => setCompressOptions({ ...compressOptions, format: e.target.value })}>
                  <option value="auto">Auto — WebP, best size/quality</option>
                  <option value="webp">WebP</option><option value="jpg">JPG</option>
                  <option value="png">PNG — lossless, larger</option><option value="avif">AVIF — if browser supports it</option>
                </select></div>}
              {locked && <div><span className="field-label">Output</span><div>{isTargetKb ? `Under ${Number(targetKb).toLocaleString("en-US")},000 bytes (${targetKb} KB decimal) · JPG stays JPG, WebP stays WebP, other formats save as WebP` : `${presetFormat.toUpperCase()} — same format, compressed`}</div></div>}
              {!(locked && (presetFormat === "png" || isTargetKb)) && <div><label htmlFor="compressQuality">Visual quality: {compressOptions.quality}%</label>
                <input id="compressQuality" type="range" min="35" max="98" value={compressOptions.quality} onChange={(e) => setCompressOptions({ ...compressOptions, quality: e.target.value })} /></div>}
              {!locked && <div><label htmlFor="targetSize">Target size KB (decimal, 1 KB = 1,000 bytes), optional</label>
                <input id="targetSize" type="number" min="5" placeholder="e.g. 200" value={compressOptions.targetSizeKb} onChange={(e) => setCompressOptions({ ...compressOptions, targetSizeKb: e.target.value })} /></div>}
              {!locked && <div><label htmlFor="maxDimension">Max width/height px, optional</label>
                <input id="maxDimension" type="number" min="64" placeholder="Keep original" value={compressOptions.maxDimension} onChange={(e) => setCompressOptions({ ...compressOptions, maxDimension: e.target.value })} /></div>}
              {(compressOptions.format === "jpg" || isTargetKb) && <div><label htmlFor="compressBackground">Background for transparent areas (JPG has no transparency)</label>
                <input id="compressBackground" type="color" value={compressOptions.background} onChange={(e) => setCompressOptions({ ...compressOptions, background: e.target.value })} /></div>}
              <div className="preset-row">
                <button className="btn secondary" onClick={() => setCompressOptions({ ...compressOptions, quality: 92, ...(locked ? {} : { format: "auto" }) })}>High quality</button>
                <button className="btn secondary" onClick={() => setCompressOptions({ ...compressOptions, quality: 82, ...(locked ? {} : { format: "auto" }) })}>Balanced</button>
                <button className="btn secondary" onClick={() => setCompressOptions({ ...compressOptions, quality: 68, ...(locked ? {} : { format: "auto" }) })}>Smallest</button>
              </div>
            </div>
          )}

          {mode === "enhance" && (
            <div className="controls">
              {!locked && <div><label htmlFor="enhanceFormat">Enhanced output</label>
                <select id="enhanceFormat" value={enhanceOptions.format} onChange={(e) => setEnhanceOptions({ ...enhanceOptions, format: e.target.value })}>
                  <option value="png">PNG — best quality</option><option value="webp">WebP — smaller</option>
                  <option value="jpg">JPG — photos</option><option value="avif">AVIF — if supported</option>
                </select></div>}
              {locked && <div><span className="field-label">Output</span><div>Same format as your image{isUpscale ? ", larger dimensions" : ", same dimensions"}</div></div>}
              {(!locked || isUpscale) && <div><label htmlFor="scale">Upscale</label>
                <select id="scale" value={enhanceOptions.scale} onChange={(e) => setEnhanceOptions({ ...enhanceOptions, scale: e.target.value })}>
                  {!isUpscale && <option value="1">1× — enhance only</option>}<option value="2">2× — recommended</option><option value="3">3× — large output</option>
                </select></div>}
              {!isUpscale && <div><label htmlFor="sharpness">Sharpness: {enhanceOptions.sharpness}%</label>
                <input id="sharpness" type="range" min="0" max="100" value={enhanceOptions.sharpness} onChange={(e) => setEnhanceOptions({ ...enhanceOptions, sharpness: e.target.value })} /></div>}
              {!isUpscale && <div><label htmlFor="contrast">Contrast: {enhanceOptions.contrast}</label>
                <input id="contrast" type="range" min="-40" max="60" value={enhanceOptions.contrast} onChange={(e) => setEnhanceOptions({ ...enhanceOptions, contrast: e.target.value })} /></div>}
              {!isUpscale && <div><label htmlFor="saturation">Colour: {enhanceOptions.saturation}%</label>
                <input id="saturation" type="range" min="-40" max="80" value={enhanceOptions.saturation} onChange={(e) => setEnhanceOptions({ ...enhanceOptions, saturation: e.target.value })} /></div>}
              {!isUpscale && <div><label htmlFor="brightness">Brightness: {enhanceOptions.brightness}</label>
                <input id="brightness" type="range" min="-40" max="40" value={enhanceOptions.brightness} onChange={(e) => setEnhanceOptions({ ...enhanceOptions, brightness: e.target.value })} /></div>}
              <div><label htmlFor="enhanceQuality">Output quality: {enhanceOptions.quality}%</label>
                <input id="enhanceQuality" type="range" min="60" max="100" value={enhanceOptions.quality} onChange={(e) => setEnhanceOptions({ ...enhanceOptions, quality: e.target.value })} /></div>
              {!locked && <div className="preset-row">
                <button className="btn secondary" onClick={() => setEnhanceOptions({ ...enhanceOptions, scale: 2, sharpness: 35, contrast: 12, saturation: 10, brightness: 0 })}>Natural enhance</button>
                <button className="btn secondary" onClick={() => setEnhanceOptions({ ...enhanceOptions, scale: 2, sharpness: 60, contrast: 22, saturation: 24, brightness: 4 })}>Vivid enhance</button>
              </div>}
            </div>
          )}

          {mode === "convert" && <div className="controls">
            {!locked && <div><label htmlFor="format">Convert to</label>
              <select id="format" value={options.format} onChange={(e) => setOptions({ ...options, format: e.target.value })}>
                {OUTPUT_FORMATS.map((f) => <option key={f.value} value={f.value}>{f.label} — {f.note}</option>)}
              </select></div>}
            {locked && <div><span className="field-label">Output format</span><div>{options.format.toUpperCase()} — fixed for this page</div></div>}
            {["jpg","webp","avif"].includes(options.format) && <div><label htmlFor="quality">Quality: {options.quality}%</label>
              <input id="quality" type="range" min="10" max="100" value={options.quality} onChange={(e) => setOptions({ ...options, quality: e.target.value })} /></div>}
            <details className="advanced-settings"><summary>Advanced settings</summary><div className="advanced-grid">{(!locked || inputFormat === "svg") && <div><label htmlFor="width">{inputFormat === "svg" ? "Output width px" : "Width px, optional"}</label>
              <input id="width" type="number" min="1" placeholder="Original" value={options.width} onChange={(e) => setOptions({ ...options, width: e.target.value })} /></div>}
            {(!locked || inputFormat === "svg") && <div><label htmlFor="height">{inputFormat === "svg" ? "Output height px" : "Height px, optional"}</label>
              <input id="height" type="number" min="1" placeholder="Original" value={options.height} onChange={(e) => setOptions({ ...options, height: e.target.value })} /></div>}
            {["jpg","bmp","gif"].includes(options.format) && <div><label htmlFor="background">Background for transparent areas</label>
              <input id="background" type="color" value={options.background} onChange={(e) => setOptions({ ...options, background: e.target.value })} /></div>}
            {options.format === "ico" && <div role="group" aria-label="ICO sizes in one file"><span className="field-label">ICO sizes in one file</span><div className="preset-row">{[16,24,32,48,64,128,256].map((size) => <label key={size} className="check"><input type="checkbox" checked={(options.icoSizes||[]).includes(size)} onChange={(e)=>{const next=e.target.checked?[...(options.icoSizes||[]),size]:(options.icoSizes||[]).filter(x=>x!==size); setOptions({...options, icoSizes: next.length?next:[16]});}} /> {size}</label>)}</div></div>}
            {(!locked || inputFormat === "svg") && <label className="check"><input type="checkbox" checked={options.keepAspect} onChange={(e) => setOptions({ ...options, keepAspect: e.target.checked })} /> Keep aspect ratio</label>}
            <div><span className="field-label">Batch</span><div>{items.length} file{items.length === 1 ? "" : "s"} · {formatBytes(totalOriginal)}{converted.length ? ` → ${formatBytes(totalConverted)}` : ""}</div></div>
          </div></details>
            </div>}

          {!locked && <details className="more-options"><summary>More options</summary><div className="preset-row" aria-label="One-click presets">
            <button className="btn secondary" onClick={() => { setMode("compress"); setCompressOptions({ ...compressOptions, format: "auto", quality: 80, targetSizeKb: "" }); }}>Web preset</button>
            <button className="btn secondary" onClick={() => { setMode("compress"); setCompressOptions({ ...compressOptions, format: "auto", quality: 82, targetSizeKb: "200", maxDimension: "1600" }); }}>Email preset</button>
            {mode === "convert" && <button className="btn secondary" onClick={() => { setOptions({ ...options, format: "ico", icoSizes: [16,32,48] }); }}>Favicon preset</button>}
            <button className="btn secondary" onClick={() => { setMode("compress"); setCompressOptions({ ...compressOptions, format: "auto", quality: 95, targetSizeKb: "" }); }}>Max quality</button>
          </div></details>}
          {converted.length > 0 && <div className="result-card" role="status">
              <strong>✓ Done{totalSaved > 0 ? ` — ${Math.round(totalSaved / Math.max(1,convertedOriginal) * 100)}% smaller` : ""}</strong>
              <span>{formatBytes(convertedOriginal)} → {formatBytes(totalConverted)}</span>
              <span className="continue-row"><label htmlFor="continueTool">Continue editing in</label>
                <select id="continueTool" defaultValue="" onChange={e => { const t = e.target.value; if (t && selected) sendToTool(selected.result.blob, selected.result.filename, t); }}>
                  <option value="">Choose a tool…</option>
                  {CONTINUE_TARGETS.map(([path, label]) => <option key={path} value={path}>{label}</option>)}
                </select></span>
            </div>}
            {converted.length > 0 && <p className="notice ok">Batch total: {formatBytes(convertedOriginal)} → {formatBytes(totalConverted)} · {totalSaved > 0 ? `saved ${formatBytes(totalSaved)}` : totalSaved < 0 ? `${formatBytes(-totalSaved)} larger` : "same size"}</p>}
          <div className="actions">
            <button className="btn" disabled={!validItems.length || busy || (avifEncodeOk === false && !avifFallbackAvailable() && (options.format === "avif" || compressOptions.format === "avif" || enhanceOptions.format === "avif"))} onClick={convertAll}>{busy ? "Processing…" : mode === "compress" ? `Compress ${validItems.length || ""} image${validItems.length === 1 ? "" : "s"}` : mode === "enhance" ? `Enhance ${validItems.length || ""} image${validItems.length === 1 ? "" : "s"}` : `Convert ${validItems.length || ""} to ${options.format.toUpperCase()}`}</button>
            <button className="btn secondary" disabled={!converted.length || busy} onClick={downloadZip}>Download all as ZIP</button>
            <button className="btn secondary" disabled={!items.length || busy} onClick={clearAll}>Clear all</button>
          </div>
          {message && <div className="notice ok">{message}</div>}
          {mode === "convert" && options.format === "jpg" && <div className="notice">JPG does not support transparency. Transparent areas will use your selected background colour.</div>}
          {mode === "convert" && options.format === "gif" && <div className="notice">GIF output is a single-frame GIF. Animated GIF input will be converted from its first visible frame in this browser version.</div>}
          

          {mode === "compress" && !locked && <div className="notice">Smart compression keeps images visually high quality at a much smaller size by using WebP/JPG encoding, removing metadata, optional resizing, and target-size quality search. Truly lossless size reduction is limited; PNG mode is lossless but usually larger.</div>}
          {mode === "enhance" && !locked && <div className="notice">Enhancement upscales with high-quality smoothing, then applies sharpening, contrast, colour and brightness. It improves perceived clarity, but cannot invent real detail that was never in the original photo.</div>}

          {converted.length > 0 && (
            <div className="panel">
              <CompareSlider
                before={selected.preview}
                after={selected.result.url}
                beforeInfo={{
                  name: selected.file.name,
                  size: selected.file.size,
                  width: selected.width,
                  height: selected.height,
                  format: (selected.file.name.split(".").pop() || "").toLowerCase(),
                }}
                afterInfo={{
                  size: selected.result.blob.size,
                  width: selected.result.width,
                  height: selected.result.height,
                  format: (selected.result.filename.split(".").pop() || "").toLowerCase(),
                }}
                download={{ href: selected.result.url, filename: selected.result.filename }}
                keepOriginal={{ href: selected.preview, filename: selected.file.name }}
                showLargerWarning={["jpg","webp","avif"].includes((selected.result.filename.split(".").pop() || "").toLowerCase())}
                onRemove={() => setItems(items.filter((i) => i.id !== selected.id))}
              />
            </div>
          )}

          {items.length > 0 && <div className="filelist">
            {items.map((item) => (
              <article className="file" key={item.id}>
                <img className="thumb" src={item.preview} alt="" />
                <div>
                  <h3>{item.file.name}</h3>
                  <div className="muted">{item.width ? `${item.width} × ${item.height}px · ` : ""}{formatBytes(item.file.size)} · {item.file.type || "image"}</div>
                  {item.error && <div className="error">{item.error}</div>}
                  {item.result?.warning && <div className="error">{item.result.warning}</div>}{item.result && <div className="done">Processed: {item.result.filename} · {item.result.width} × {item.result.height}px · {formatBytes(item.result.blob.size)} ({item.result.blob.size.toLocaleString("en-US")} bytes{item.result.targetBytes ? `, cap ${item.result.targetBytes.toLocaleString("en-US")} bytes` : ""})</div>}
                </div>
                <div className="muted">Tool<br /><strong>{(item.result?.tool || mode).toUpperCase()}</strong>{item.result?.savedPercent > 0 && <><br />{item.result.savedPercent}% smaller</>}</div>
                <div className="actions">
                  {item.result && <a className="btn" href={item.result.url} download={item.result.filename}>Download</a>}
                  <button className="btn secondary" onClick={() => setItems(items.filter((i) => i.id !== item.id))}>Remove</button>
                </div>
              </article>
            ))}
          </div>}
        </div></section>

  );
}
