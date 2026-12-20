"use client";
import { useEffect, useRef, useState } from "react";
import CompareSlider from "../../components/CompareSlider";
import { takeHandoffFile } from "../../lib/handoff";
let sessionPromise = null;
export default function Remover() {
  const [status, setStatus] = useState("Choose or drop a photo.");
  const [modelCached, setModelCached] = useState(false);
  useEffect(() => { try { setModelCached(localStorage.getItem("pixira-model-cached") === "1"); } catch {} }, []);
  const [result, setResult] = useState("");
  const [resultSize, setResultSize] = useState(0);
  const [original, setOriginal] = useState(null);
  const [bg, setBg] = useState("transparent");
  const [softness, setSoftness] = useState(20);
  const [cleanup, setCleanup] = useState(0);
  const [hq, setHq] = useState(false);
  const [drag, setDrag] = useState(false);
  useEffect(() => { const onPaste = (e) => { const f = [...(e.clipboardData?.files || [])][0]; if (f) run(f); }; window.addEventListener("paste", onPaste); return () => window.removeEventListener("paste", onPaste); }, []);
  // Continue-editing handoff (?continue=1): pick up the file sent from another tool.
  useEffect(() => { takeHandoffFile().then(f => { if (f) run(f); }); }, []);
  const fileRef = useRef(null);
  const bmpRef = useRef(null);
  const maskRef = useRef(null); // { data, mn, mx, size }

  function composite(bgValue, softValue) {
    const bmp = bmpRef.current, m = maskRef.current;
    if (!bmp || !m) return;
    const { data: mask, mn, mx, size } = m;
    const mc = document.createElement("canvas"); mc.width = size; mc.height = size;
    const mctx = mc.getContext("2d"); const mimg = mctx.createImageData(size, size);
    const soft = Math.max(0.02, softValue / 100);
    const shift = Math.round(cleanup);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      let raw = mask[i];
      if (shift !== 0) { const r = Math.abs(shift); let best = shift < 0 ? Infinity : -Infinity;
        for (let dy=-r; dy<=r; dy++) for (let dx=-r; dx<=r; dx++) { const nx=Math.min(size-1,Math.max(0,x+dx)), ny=Math.min(size-1,Math.max(0,y+dy)); const v=mask[ny*size+nx]; best = shift<0 ? Math.min(best,v) : Math.max(best,v); }
        raw = best; }
      let a = (raw - mn) / (mx - mn || 1);
      const lo = 0.5 - soft / 2, hi = 0.5 + soft / 2;
      a = a <= 0.08 ? 0 : a >= hi ? 1 : a <= lo ? 0 : (a - lo) / (hi - lo);
      a = a * a * (3 - 2 * a); // smoothstep
      mimg.data[i * 4 + 3] = a * 255;
    }
    mctx.putImageData(mimg, 0, 0);
    const oc = document.createElement("canvas"); oc.width = bmp.width; oc.height = bmp.height;
    const octx = oc.getContext("2d");
    octx.drawImage(bmp, 0, 0);
    octx.globalCompositeOperation = "destination-in";
    octx.drawImage(mc, 0, 0, oc.width, oc.height);
    if (bgValue !== "transparent") {
      const fc = document.createElement("canvas"); fc.width = oc.width; fc.height = oc.height;
      const fctx = fc.getContext("2d"); fctx.fillStyle = bgValue; fctx.fillRect(0, 0, fc.width, fc.height); fctx.drawImage(oc, 0, 0);
      fc.toBlob(b=>{if(b){setResultSize(b.size);setResult(URL.createObjectURL(b));}},"image/png");
    } else oc.toBlob(b=>{if(b){setResultSize(b.size);setResult(URL.createObjectURL(b));}},"image/png");
  }

  async function run(file) {
    if (!file) return;
    if (!["image/png","image/jpeg","image/webp"].includes(file.type)) { setStatus("Please choose a PNG, JPG or WebP image."); return; }
    try {
      setStatus("Loading AI model on your device…");
      const ort = await import("onnxruntime-web/wasm");
      ort.env.wasm.wasmPaths = { mjs: "/ort/ort-wasm-simd-threaded.mjs", wasm: "/ort/ort-wasm-simd-threaded.wasm" }; ort.env.wasm.numThreads = window.crossOriginIsolated ? 4 : 1;
      if (!sessionPromise) {
        const conn = navigator.connection;
        if (!modelCached && conn && (conn.saveData || /2g|3g/.test(conn.effectiveType || "")) && !window.confirm("Download about 20 MB of AI model and runtime? (Wi-Fi recommended)")) throw new Error("Download cancelled. Connect to Wi-Fi and try again.");
        sessionPromise = ort.InferenceSession.create("/models/u2netp.onnx", { executionProviders: ["wasm"] }).then((sess) => { try { localStorage.setItem("pixira-model-cached", "1"); setModelCached(true); } catch {} return sess; });
      }
      let session; try { session = await sessionPromise; } catch(e) { sessionPromise = null; throw e; }
      setStatus("Finding the subject…");
      const bmp = await createImageBitmap(file);
      setOriginal((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url);
        return { url: URL.createObjectURL(file), name: file.name, size: file.size, width: bmp.width, height: bmp.height, format: (file.name.split(".").pop() || "").toLowerCase() };
      });
      const size = 320;
      const c = document.createElement("canvas"); c.width = size; c.height = size;
      const ctx = c.getContext("2d"); ctx.drawImage(bmp, 0, 0, size, size);
      const data = ctx.getImageData(0, 0, size, size).data;
      const input = new Float32Array(3 * size * size);
      const mean = [0.485, 0.456, 0.406], std = [0.229, 0.224, 0.225];
      for (let i = 0; i < size * size; i++) for (let ch = 0; ch < 3; ch++)
        input[ch * size * size + i] = (data[i * 4 + ch] / 255 - mean[ch]) / std[ch];
      const out = await session.run({ [session.inputNames[0]]: new ort.Tensor("float32", input, [1, 3, size, size]) });
      let mask = out[session.outputNames[0]].data;
      if (hq) {
        setStatus("High quality: running flipped pass (about twice as long)…");
        const finput = new Float32Array(input.length);
        for (let ch = 0; ch < 3; ch++) for (let y = 0; y < size; y++) for (let x = 0; x < size; x++)
          finput[ch * size * size + y * size + x] = input[ch * size * size + y * size + (size - 1 - x)];
        const fout = await session.run({ [session.inputNames[0]]: new ort.Tensor("float32", finput, [1, 3, size, size]) });
        const fmask = fout[session.outputNames[0]].data;
        const avg = new Float32Array(mask.length);
        for (let y = 0; y < size; y++) for (let x = 0; x < size; x++)
          avg[y * size + x] = (mask[y * size + x] + fmask[y * size + (size - 1 - x)]) / 2;
        mask = avg;
      }
      let mn = Infinity, mx = -Infinity;
      for (const v of mask) { mn = Math.min(mn, v); mx = Math.max(mx, v); }
      bmpRef.current = bmp;
      maskRef.current = { data: mask, mn, mx, size };
      composite(bg, softness);
      setStatus("Done. Check the edges, adjust softness or background, and download.");
    } catch (e) { console.error(e); setStatus("The background remover could not start. Try Chrome, Edge or Safari, or reload and try again."); }
  }

  return <section><div className="wrap">
    <div className={drag ? "drop drag" : "drop"} onClick={() => fileRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
      onDrop={(e) => { e.preventDefault(); setDrag(false); run(e.dataTransfer.files?.[0]); }}>
      <strong>Remove the background from your image</strong><span>PNG, JPG or WebP · or drop an image here, or press Ctrl+V to paste</span><button type="button" className="btn" onClick={(e) => { e.stopPropagation(); fileRef.current?.click(); }}>Choose an image</button>{!modelCached && <span>First use downloads about 20 MB (model + runtime), then it is cached.</span>}
    </div>
    <input ref={fileRef} type="file" aria-label="Choose an image to remove background" accept="image/png,image/jpeg,image/webp" hidden
      onChange={(e) => { run(e.target.files[0]); e.target.value = ""; }} />
    {result && <div className="controls">
      <div><label htmlFor="bgChoice">Background</label>
        <select id="bgChoice" value={bg} onChange={(e) => { setBg(e.target.value); composite(e.target.value, softness); }}>
          <option value="transparent">Transparent</option><option value="#ffffff">White</option>
          <option value="#000000">Black</option><option value="#B8241A">Pixira red</option>
        </select></div>
      <div><label htmlFor="cleanup">Edge shrink / grow: {cleanup}px</label>
        <input id="cleanup" type="range" min="-3" max="3" step="1" value={cleanup}
          onChange={(e) => { const v=Number(e.target.value); setCleanup(v); }} onMouseUp={()=>composite(bg, softness)} onTouchEnd={()=>composite(bg, softness)} /></div>
      <div><label className="check"><input type="checkbox" checked={hq} onChange={(e) => setHq(e.target.checked)} /> High quality (slower, about 2x)</label></div>
      <div><label htmlFor="softness">Edge softness: {softness}%</label>
        <input id="softness" type="range" min="2" max="60" value={softness}
          onChange={(e) => { setSoftness(e.target.value); composite(bg, Number(e.target.value)); }} /></div>
    </div>}
    <p className="notice" role="status">{status}</p>
    {result && original && <div className="panel">
      <CompareSlider
        before={original.url}
        after={result}
        beforeInfo={original}
        afterInfo={{
          size: resultSize,
          width: original.width,
          height: original.height,
          format: "png",
        }}
        download={{ href: result, filename: "pixira-no-background.png", label: "Download PNG" }}
        onShare={async () => { try { const blob = await (await fetch(result)).blob(); const file = new File([blob], "pixira-no-background.png", { type: "image/png" }); if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: "Pixira" }); } catch {} }}
        transparentHint={bg === "transparent"}
        showLargerWarning={false}
        onRemove={() => { setResult(""); setResultSize(0); setOriginal((prev) => { if (prev?.url) URL.revokeObjectURL(prev.url); return null; }); setStatus("Choose or drop a photo."); }}
      />
    </div>}
  </div></section>;
}
