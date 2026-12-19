"use client";
import { useEffect, useRef, useState } from "react";
import { takeHandoffFile } from "../lib/handoff";
import { baseName, loadImage, resolveOutputFormat } from "../lib/convert";

const ACCEPT = "image/png,image/jpeg,image/webp,image/gif,image/bmp,image/avif,image/heic,image/heif,.png,.jpg,.jpeg,.webp,.gif,.bmp,.avif,.heic,.heif";
const ASPECTS = [["1:1", 1], ["4:3", 4 / 3], ["3:2", 3 / 2], ["16:9", 16 / 9], ["9:16", 9 / 16], ["3:4", 3 / 4]];

export default function TransformTool({ mode }) {
  const [src, setSrc] = useState(null); // {img,url,width,height,name}
  const [error, setError] = useState("");
  const [aspect, setAspect] = useState(1);
  const [posX, setPosX] = useState(50);
  const [posY, setPosY] = useState(50);
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [format, setFormat] = useState("png"); // set from the input file; no conversion on this page
  const [result, setResult] = useState(null); // {url,width,height}
  const inputRef = useRef(null);

  useEffect(() => () => { if (src) URL.revokeObjectURL(src.url); }, [src]);
  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url); }, [result]);

  async function onFile(file) {
    if (!file) return;
    setError(""); setResult(null); setRotation(0); setFlipH(false); setFlipV(false);
    try {
      const loaded = await loadImage(file);
      setFormat(resolveOutputFormat(file, "same"));
      setSrc({ ...loaded, name: file.name });
    } catch (e) { setSrc(null); setError(e.message || "This file could not be read as an image."); }
  }

  function cropRect() {
    const { width: w, height: h } = src;
    let cw = w, ch = Math.round(w / aspect);
    if (ch > h) { ch = h; cw = Math.round(h * aspect); }
    const x = Math.round((w - cw) * posX / 100);
    const y = Math.round((h - ch) * posY / 100);
    return { x, y, cw, ch };
  }

  function apply() {
    if (!src) return;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (mode === "crop") {
      const { x, y, cw, ch } = cropRect();
      canvas.width = cw; canvas.height = ch;
      if (format === "jpg") { ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, cw, ch); }
      ctx.drawImage(src.img, x, y, cw, ch, 0, 0, cw, ch);
    } else {
      const swap = rotation % 180 !== 0;
      canvas.width = swap ? src.height : src.width;
      canvas.height = swap ? src.width : src.height;
      if (format === "jpg") { ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, canvas.width, canvas.height); }
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(rotation * Math.PI / 180);
      ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
      ctx.drawImage(src.img, -src.width / 2, -src.height / 2);
    }
    canvas.toBlob((blob) => {
      if (!blob) { setError("Your browser could not encode that format. Try PNG."); return; }
      setResult({ url: URL.createObjectURL(blob), width: canvas.width, height: canvas.height });
    }, format === "jpg" ? "image/jpeg" : format === "webp" ? "image/webp" : "image/png", 0.92);
  }

  const rect = src && mode === "crop" ? cropRect() : null;
  const verb = mode === "crop" ? "Crop" : "Rotate";

  useEffect(() => { takeHandoffFile().then(file => { if (file) onFile(file); }); }, []);
  return (
    <section><div className="wrap">
      <div className="panel">
        <h2>Add your image</h2>
        <p>PNG, JPG, WebP, GIF, BMP, AVIF or HEIC. Processing runs in your browser — nothing is uploaded.</p>
        <input ref={inputRef} type="file" accept={ACCEPT} aria-label={`Choose an image to ${verb.toLowerCase()}`}
          onChange={(e) => onFile(e.target.files?.[0])} />
        {error && <p role="alert">{error}</p>}
        {src && <>
          <p>{src.name} — {src.width} × {src.height}px</p>
          {mode === "crop" ? (
            <div style={{ position: "relative", overflow: "hidden", lineHeight: 0, margin: "16px 0" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src.url} alt="Your image before processing" style={{ width: "100%", height: "auto", display: "block" }} />
              <div aria-hidden="true" style={{
                position: "absolute",
                left: `${rect.x / src.width * 100}%`,
                top: `${rect.y / src.height * 100}%`,
                width: `${rect.cw / src.width * 100}%`,
                height: `${rect.ch / src.height * 100}%`,
                border: "3px dashed #BE2218",
                boxShadow: "0 0 0 9999px rgba(32,27,24,.45)",
                pointerEvents: "none",
              }} />
            </div>
          ) : (
            <div style={{
              position: "relative",
              overflow: "hidden",
              margin: "16px auto",
              width: `min(100%, ${Math.round(560 * (rotation % 180 !== 0 ? src.height / src.width : src.width / src.height))}px)`,
              aspectRatio: rotation % 180 !== 0 ? `${src.height} / ${src.width}` : `${src.width} / ${src.height}`,
            }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src.url} alt="Your image before processing" style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                width: rotation % 180 !== 0 ? `${src.width / src.height * 100}%` : "100%",
                height: "auto",
                display: "block",
                transform: `translate(-50%, -50%) rotate(${rotation}deg) scale(${flipH ? -1 : 1}, ${flipV ? -1 : 1})`,
                transition: "transform .2s ease",
              }} />
            </div>
          )}
          {mode === "crop" && <p className="muted">The dashed red frame is the area that will be kept; everything outside it is cropped away.</p>}
          {mode === "crop" ? <>
            <fieldset><legend>Crop shape</legend>
              {ASPECTS.map(([label, value]) => (
                <button key={label} type="button" className={aspect === value ? "btn" : "btn secondary"}
                  aria-pressed={aspect === value} onClick={() => { setAspect(value); setResult(null); }}>{label}</button>
              ))}
            </fieldset>
            <label>Horizontal position {posX}%
              <input type="range" min="0" max="100" value={posX} onChange={(e) => { setPosX(Number(e.target.value)); setResult(null); }} /></label>
            <label>Vertical position {posY}%
              <input type="range" min="0" max="100" value={posY} onChange={(e) => { setPosY(Number(e.target.value)); setResult(null); }} /></label>
            <p>Cropped size will be {rect.cw} × {rect.ch}px.</p>
          </> : <>
            <div>
              <button type="button" className="btn secondary" onClick={() => { setRotation((r) => (r + 270) % 360); setResult(null); }}>Rotate left 90°</button>{" "}
              <button type="button" className="btn secondary" onClick={() => { setRotation((r) => (r + 90) % 360); setResult(null); }}>Rotate right 90°</button>{" "}
              <button type="button" className="btn secondary" onClick={() => { setRotation((r) => (r + 180) % 360); setResult(null); }}>Rotate 180°</button>{" "}
              <button type="button" className={flipH ? "btn" : "btn secondary"} aria-pressed={flipH} onClick={() => { setFlipH(!flipH); setResult(null); }}>Flip horizontal</button>{" "}
              <button type="button" className={flipV ? "btn" : "btn secondary"} aria-pressed={flipV} onClick={() => { setFlipV(!flipV); setResult(null); }}>Flip vertical</button>
            </div>
            <p>Rotation: {rotation}°{flipH ? ", flipped horizontally" : ""}{flipV ? ", flipped vertically" : ""}.</p>
          </>}
          <p className="muted">Output: {format.toUpperCase()} — same format as your image, no conversion. (HEIC, BMP, GIF and AVIF inputs save as PNG because browsers cannot write those formats back.)</p>
          <button type="button" className="btn" onClick={apply}>{verb} image</button>
          {result && <>
            <p>Result — {result.width} × {result.height}px</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={result.url} alt={mode === "crop" ? "Your cropped image" : "Your rotated image"} style={{ maxWidth: "100%", height: "auto", display: "block", margin: "16px 0" }} />
            <a className="btn" href={result.url} download={`${baseName(src.name)}-${mode}.${format}`}>Download {format.toUpperCase()}</a>
          </>}
        </>}
      </div>
    </div></section>
  );
}
