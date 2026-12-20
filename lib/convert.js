export const OUTPUT_FORMATS = [
  { value: "png", label: "PNG", mime: "image/png", note: "Lossless, keeps transparency" },
  { value: "jpg", label: "JPG", mime: "image/jpeg", note: "Small photos, no transparency" },
  { value: "webp", label: "WebP", mime: "image/webp", note: "Modern web, small size" },
  { value: "gif", label: "GIF", mime: "image/gif", note: "Single-frame GIF from still image" },
  { value: "ico", label: "ICO", mime: "image/x-icon", note: "Favicon / Windows icon" },
  { value: "bmp", label: "BMP", mime: "image/bmp", note: "Uncompressed bitmap" },
  { value: "avif", label: "AVIF", mime: "image/avif", note: "Smallest files, keeps transparency" },
  { value: "svg", label: "SVG wrapper", mime: "image/svg+xml", note: "Raster image inside SVG, not vector tracing" },
];

export function formatBytes(bytes) {
  if (!bytes) return "0 B";
  const units = ["B", "KiB", "MiB", "GiB"]; // binary units, distinct from decimal KB targets
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** i).toFixed(i ? 1 : 0)} ${units[i]}`;
}

export function baseName(name) {
  return name.replace(/\.[^.]+$/, "") || "image";
}

export async function loadImage(file) {
  const isHeic = /\.(heic|heif)$/i.test(file.name) || /heic|heif/.test(file.type || "");
  let nativeOk = false;
  if (isHeic) { try { const b = await createImageBitmap(file); nativeOk = b.width > 0; b.close?.(); } catch {} }
  if (isHeic && !nativeOk) {
    // heic-to/csp is the libheif build without unsafe-eval, so the CSP
    // needs only 'wasm-unsafe-eval' (WASM compile), never 'unsafe-eval'.
    const { heicTo } = await import("heic-to/csp");
    const blob = await heicTo({ blob: file, type: "image/png" });
    file = new File([blob], file.name.replace(/\.(heic|heif)$/i, ".png"), { type: "image/png" });
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error("This file could not be read as an image in this browser."));
      img.src = url;
    });
    return { img, url, width: img.naturalWidth, height: img.naturalHeight };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}

function targetSize(sourceWidth, sourceHeight, options) {
  let width = Number(options.width) || sourceWidth;
  let height = Number(options.height) || sourceHeight;
  if (options.format === "ico") {
    const size = Number(options.icoSize) || 256;
    return { width: size, height: size };
  }
  if (options.keepAspect) {
    if (options.width && !options.height) height = Math.round((sourceHeight * width) / sourceWidth);
    if (options.height && !options.width) width = Math.round((sourceWidth * height) / sourceHeight);
    if (options.width && options.height) {
      const scale = Math.min(width / sourceWidth, height / sourceHeight);
      width = Math.max(1, Math.round(sourceWidth * scale));
      height = Math.max(1, Math.round(sourceHeight * scale));
    }
  }
  return { width: Math.max(1, Math.round(width)), height: Math.max(1, Math.round(height)) };
}

function drawToCanvas(img, options) {
  let { width, height } = targetSize(img.naturalWidth || 1024, img.naturalHeight || 1024, options);
  const MAX_PX = /iPhone|iPad|Safari/.test(navigator.userAgent) && !/Chrome/.test(navigator.userAgent) ? 16700000 : 100000000;
  if (width * height > MAX_PX) { const sc = Math.sqrt(MAX_PX / (width * height)); width = Math.max(1, Math.floor(width * sc)); height = Math.max(1, Math.floor(height * sc)); }
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const needsBackground = ["jpg", "bmp", "gif"].includes(options.format);
  if (needsBackground || options.backgroundMode === "fill") {
    ctx.fillStyle = options.background || "#ffffff";
    ctx.fillRect(0, 0, width, height);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  if (options.format === "ico") {
    const scale = Math.min(width / img.naturalWidth, height / img.naturalHeight);
    const drawWidth = img.naturalWidth * scale;
    const drawHeight = img.naturalHeight * scale;
    ctx.drawImage(img, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
  } else {
    ctx.drawImage(img, 0, 0, width, height);
  }
  return canvas;
}

function canvasToBlob(canvas, mime, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) return reject(new Error(`Your browser could not encode ${mime}.`));
        if (mime !== "image/png" && blob.type !== mime) {
          return reject(new Error(mime === "image/avif" ? "Your browser cannot encode AVIF, so no AVIF file was created. Convert to WebP or JPG instead — WebP is nearly as small and works everywhere." : `Your browser does not support encoding ${mime}. Choose PNG, JPG or WebP instead.`));
        }
        resolve(blob);
      },
      mime,
      quality
    );
  });
}

let avifEncoderPromise = null;
export function avifFallbackAvailable() { return typeof WebAssembly !== "undefined"; }
async function encodeAvifWasm(canvas, quality) {
  if (!avifEncoderPromise) avifEncoderPromise = (async () => {
    const mod = await import(/* webpackIgnore: true */ "/avif/encode.js");
    const res = await fetch("/avif/avif_enc.wasm");
    if (!res.ok) throw new Error("AVIF encoder could not be loaded.");
    await mod.init(await WebAssembly.compile(await res.arrayBuffer()));
    return mod.default;
  })().catch((e) => { avifEncoderPromise = null; throw e; });
  const encode = await avifEncoderPromise;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const buffer = await encode(
    { data: imageData.data, width: canvas.width, height: canvas.height },
    { quality: Math.round(quality * 100), qualityAlpha: 100, speed: 8 }
  );
  const bytes = new Uint8Array(buffer);
  // Never mislabel: verify the AVIF ftyp box before naming it .avif.
  if (String.fromCharCode(...bytes.slice(4, 8)) !== "ftyp" || !String.fromCharCode(...bytes.slice(8, 12)).startsWith("avif"))
    throw new Error("AVIF encoding failed. Convert to WebP or JPG instead.");
  return new Blob([buffer], { type: "image/avif" });
}
// Native canvas AVIF where it works, lazy local WASM encoder where it does not.
export async function encodeAvif(canvas, quality) {
  try { return await canvasToBlob(canvas, "image/avif", quality); }
  catch { return encodeAvifWasm(canvas, quality); }
}
async function encodeCanvas(canvas, format, mime, quality) {
  return format === "avif" ? encodeAvif(canvas, quality) : canvasToBlob(canvas, mime, quality);
}

async function encodeGif(canvas) {
  const { encode } = await import("modern-gif");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const buffer = await encode({
    width: canvas.width,
    height: canvas.height,
    frames: [{ data: imageData.data, delay: 100 }],
  });
  return new Blob([buffer], { type: "image/gif" });
}

async function encodeIco(canvas, sizes = [256]) {
  const entries = [];
  for (const size of [...new Set(sizes.map(Number))].sort((a,b)=>a-b)) {
    const c = document.createElement("canvas"); c.width = size; c.height = size;
    const ctx = c.getContext("2d"); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
    ctx.drawImage(canvas, 0, 0, size, size);
    const blob = await canvasToBlob(c, "image/png", 1);
    entries.push({ size, bytes: new Uint8Array(await blob.arrayBuffer()) });
  }
  const header = new DataView(new ArrayBuffer(6 + 16 * entries.length));
  header.setUint16(2, 1, true); header.setUint16(4, entries.length, true);
  let offset = 6 + 16 * entries.length;
  entries.forEach((e, i) => { const o = 6 + 16 * i;
    header.setUint8(o, e.size >= 256 ? 0 : e.size); header.setUint8(o+1, e.size >= 256 ? 0 : e.size);
    header.setUint16(o+4, 1, true); header.setUint16(o+6, 32, true);
    header.setUint32(o+8, e.bytes.length, true); header.setUint32(o+12, offset, true); offset += e.bytes.length; });
  return new Blob([header.buffer, ...entries.map(e=>e.bytes)], { type: "image/x-icon" });
}

function encodeBmp(canvas) {
  const width = canvas.width;
  const height = canvas.height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const imageData = ctx.getImageData(0, 0, width, height).data;
  const rowSize = Math.ceil((width * 3) / 4) * 4;
  const pixelDataSize = rowSize * height;
  const fileSize = 54 + pixelDataSize;
  const buffer = new ArrayBuffer(fileSize);
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  bytes[0] = 0x42; bytes[1] = 0x4d; // BM
  view.setUint32(2, fileSize, true);
  view.setUint32(10, 54, true);
  view.setUint32(14, 40, true);
  view.setInt32(18, width, true);
  view.setInt32(22, height, true);
  view.setUint16(26, 1, true);
  view.setUint16(28, 24, true);
  view.setUint32(34, pixelDataSize, true);
  let offset = 54;
  for (let y = height - 1; y >= 0; y--) {
    let rowOffset = offset;
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      bytes[rowOffset++] = imageData[i + 2]; // B
      bytes[rowOffset++] = imageData[i + 1]; // G
      bytes[rowOffset++] = imageData[i]; // R
    }
    offset += rowSize;
  }
  return new Blob([buffer], { type: "image/bmp" });
}

async function encodeSvgWrapper(canvas) {
  const pngBlob = await canvasToBlob(canvas, "image/png", 1);
  const bytes = new Uint8Array(await pngBlob.arrayBuffer());
  let binary = "";
  bytes.forEach((b) => { binary += String.fromCharCode(b); });
  const base64 = btoa(binary);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${canvas.width}" height="${canvas.height}" viewBox="0 0 ${canvas.width} ${canvas.height}"><image width="${canvas.width}" height="${canvas.height}" href="data:image/png;base64,${base64}"/></svg>`;
  return new Blob([svg], { type: "image/svg+xml" });
}

export async function convertImage(file, options) {
  const { img, url } = await loadImage(file);
  try {
    const canvas = drawToCanvas(img, options);
    const quality = Math.min(1, Math.max(0.01, Number(options.quality || 92) / 100));
    let blob;
    if (options.format === "gif") blob = await encodeGif(canvas);
    else if (options.format === "ico") blob = await encodeIco(canvas, options.icoSizes || [options.icoSize || 256]);
    else if (options.format === "bmp") blob = encodeBmp(canvas);
    else if (options.format === "svg") blob = await encodeSvgWrapper(canvas);
    else {
      const format = OUTPUT_FORMATS.find((f) => f.value === options.format);
      blob = await encodeCanvas(canvas, options.format, format.mime, quality);
    }
    const icoMax = options.format === "ico" ? Math.max(...(options.icoSizes || [options.icoSize || 256]).map(Number)) : 0;
    return {
      blob,
      width: icoMax || canvas.width,
      height: icoMax || canvas.height,
      filename: `${baseName(file.name)}.${options.format}`,
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Stamp JFIF density (e.g. 300 DPI) into a JPEG blob. Canvas JPEGs carry
// no usable density, so print/portal tools read them as 72/96 DPI.
// Patches the existing JFIF APP0 segment, or inserts one after the SOI.
export async function withJpegDensity(blob, dpi = 300) {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return blob;
  const isJfif = bytes[2] === 0xff && bytes[3] === 0xe0 &&
    String.fromCharCode(...bytes.slice(6, 11)) === "JFIF\0";
  if (isJfif && bytes.length >= 18) {
    const out = new Uint8Array(bytes);
    out[13] = 1; // density units: dots per inch
    out[14] = dpi >> 8; out[15] = dpi & 0xff;
    out[16] = dpi >> 8; out[17] = dpi & 0xff;
    return new Blob([out], { type: "image/jpeg" });
  }
  const app0 = new Uint8Array([0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00,
    0x01, 0x01, 0x01, dpi >> 8, dpi & 0xff, dpi >> 8, dpi & 0xff, 0x00, 0x00]);
  return new Blob([bytes.slice(0, 2), app0, bytes.slice(2)], { type: "image/jpeg" });
}

// ---------- Compression / optimisation ----------
export function inputFormatOf(file) {
  const ext = (file.name.split(".").pop() || "").toLowerCase();
  if (["jpg", "jpeg", "jpe"].includes(ext) || file.type === "image/jpeg") return "jpg";
  if (ext === "png" || file.type === "image/png") return "png";
  if (ext === "webp" || file.type === "image/webp") return "webp";
  return ext;
}
// "same" keeps the input format where the browser can write it back.
// For target-KB compression, formats that cannot hit a KB target
// (PNG/GIF/BMP/HEIC/SVG/ICO/AVIF input) are saved as WebP instead.
export function resolveOutputFormat(file, format, { targetKb = false } = {}) {
  if (format !== "same") return format;
  const input = inputFormatOf(file);
  if (targetKb) return ["jpg", "webp"].includes(input) ? input : "webp";
  return ["jpg", "png", "webp"].includes(input) ? input : "png";
}

// Search quality (and only then resolution) for a strict byte cap.
// encodeAt(scale, quality) -> {blob,width,height}. Prefer the highest
// usable resolution: full size is kept whenever it fits at quality >= 0.4;
// otherwise candidate scales near the predicted size are scored by
// pixels^0.45 * quality^0.55 so we neither crush quality at full size nor
// downscale further than the cap requires. No padding: output is the
// highest-quality encode found at or under the cap.
export async function searchTargetSize(encodeAt, targetBytes) {
  async function bestAtScale(scale) {
    let lo = 0.05, hi = 0.97, best = null;
    const top = await encodeAt(scale, hi);
    if (top.blob.size <= targetBytes) return { ...top, scale, quality: hi };
    for (let i = 0; i < 7; i++) {
      const mid = (lo + hi) / 2;
      const cand = await encodeAt(scale, mid);
      if (cand.blob.size > targetBytes) hi = mid;
      else { lo = mid; best = { ...cand, scale, quality: mid }; }
    }
    if (!best) { const low = await encodeAt(scale, 0.05); if (low.blob.size <= targetBytes) best = { ...low, scale, quality: 0.05 }; }
    return best;
  }
  const full = await bestAtScale(1);
  if (full && full.quality >= 0.4) return full;
  // Predict the scale that fits around quality 0.65 from the full-size
  // result (bytes roughly proportional to pixels at fixed quality), then
  // test a small bracket around it instead of stepping down blindly.
  const candidates = [];
  if (full) candidates.push(full);
  let predicted = 0.5;
  if (full) predicted = Math.min(0.95, Math.max(0.2, Math.sqrt((targetBytes / Math.max(1, full.blob.size)) * Math.pow(full.quality / 0.65, 0.7))));
  else { const probe = await encodeAt(1, 0.05); predicted = Math.min(0.95, Math.max(0.15, Math.sqrt(targetBytes / Math.max(1, probe.blob.size)) * 0.55)); }
  const scales = [...new Set([1.18, 1.06, 0.95, 0.84].map((f) => Math.round(Math.min(0.98, predicted * f) * 100) / 100))].filter((sc) => sc < 1 && sc >= 0.15);
  for (const scale of scales) { const c = await bestAtScale(scale); if (c) candidates.push(c); }
  if (!candidates.length) {
    // Last resort: smallest scale, lowest quality (may still exceed cap).
    const c = await encodeAt(0.15, 0.05); return { ...c, scale: 0.15, quality: 0.05 };
  }
  const score = (c) => Math.pow(c.width * c.height, 0.45) * Math.pow(c.quality, 0.55) * Math.sqrt(Math.min(1, c.blob.size / targetBytes));
  return candidates.sort((a, b) => score(b) - score(a))[0];
}

export async function compressImage(file, options) {
  const { img, url } = await loadImage(file);
  try {
    const maxDimension = Number(options.maxDimension) || 0;
    let width = img.naturalWidth;
    let height = img.naturalHeight;
    if (maxDimension && Math.max(width, height) > maxDimension) {
      const scale = maxDimension / Math.max(width, height);
      width = Math.max(1, Math.round(width * scale));
      height = Math.max(1, Math.round(height * scale));
    }
    const format = options.format === "auto" ? "webp" : resolveOutputFormat(file, options.format, { targetKb: Number(options.targetSizeKb) > 0 });
    const mime = OUTPUT_FORMATS.find((f) => f.value === format)?.mime || "image/webp";
    const canvasAt = (scale) => drawToCanvas(img, {
      format,
      width: Math.max(1, Math.round(width * scale)),
      height: Math.max(1, Math.round(height * scale)),
      keepAspect: false,
      background: options.background || "#ffffff",
      backgroundMode: "auto",
    });
    const canvasCache = new Map();
    const encodeAt = async (scale, quality) => {
      if (!canvasCache.has(scale)) canvasCache.set(scale, canvasAt(scale));
      const canvas = canvasCache.get(scale);
      const blob = await encodeCanvas(canvas, format, mime, quality);
      return { blob, width: canvas.width, height: canvas.height };
    };
    // Decimal KB (50KB = 50,000 bytes): portals enforce decimal limits,
    // so output must be <= target*1000, not target*1024.
    const targetBytes = Number(options.targetSizeKb) > 0 ? Number(options.targetSizeKb) * 1000 : 0;
    let quality = Math.min(1, Math.max(0.05, Number(options.quality || 82) / 100));
    let blob, outWidth = width, outHeight = height;
    let warning = "";
    if (targetBytes && ["jpg", "webp", "avif"].includes(format)) {
      const found = await searchTargetSize(encodeAt, targetBytes);
      blob = found.blob; outWidth = found.width; outHeight = found.height; quality = found.quality;
      if (blob.size > targetBytes) warning = `Could not reach ${targetBytes.toLocaleString("en-US")} bytes; smallest possible is ${blob.size.toLocaleString("en-US")} bytes.`;
    } else {
      const canvas = canvasAt(1);
      blob = await encodeCanvas(canvas, format, mime, quality);
      outWidth = canvas.width; outHeight = canvas.height;
      // Compress mode: never return larger than original for lossy formats
      if (!targetBytes && ["jpg", "webp", "avif"].includes(format)) {
        while (blob.size > file.size && quality > 0.3) {
          quality = Math.max(0.3, quality - 0.12);
          blob = await encodeCanvas(canvas, format, mime, quality);
        }
      }
      if (targetBytes && format === "png") warning = "PNG cannot hit an exact KB target. Use WebP or JPG for target-size compression.";
    }
    return {
      blob, warning, targetBytes,
      targetReached: !targetBytes || blob.size <= targetBytes,
      width: outWidth,
      height: outHeight,
      filename: `${baseName(file.name)}-optimized.${format}`,
      qualityUsed: Math.round(quality * 100),
      savedPercent: file.size ? Math.round((1 - blob.size / file.size) * 100) : 0,
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}

// ---------- Quality enhancement ----------
function applyEnhancement(canvas, options) {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const width = canvas.width;
  const height = canvas.height;
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const brightness = Number(options.brightness || 0);
  const contrast = Number(options.contrast || 0);
  const saturation = Number(options.saturation || 0);
  const contrastFactor = (259 * (contrast + 255)) / (255 * (259 - contrast));
  const saturationFactor = 1 + saturation / 100;

  for (let i = 0; i < data.length; i += 4) {
    let r = data[i], g = data[i + 1], b = data[i + 2];
    r = contrastFactor * (r - 128) + 128 + brightness;
    g = contrastFactor * (g - 128) + 128 + brightness;
    b = contrastFactor * (b - 128) + 128 + brightness;
    const grey = 0.299 * r + 0.587 * g + 0.114 * b;
    data[i] = Math.max(0, Math.min(255, grey + (r - grey) * saturationFactor));
    data[i + 1] = Math.max(0, Math.min(255, grey + (g - grey) * saturationFactor));
    data[i + 2] = Math.max(0, Math.min(255, grey + (b - grey) * saturationFactor));
  }
  ctx.putImageData(imageData, 0, 0);

  const sharpness = Number(options.sharpness || 0) / 100;
  if (sharpness > 0) {
    const source = ctx.getImageData(0, 0, width, height);
    const output = ctx.createImageData(width, height);
    const s = source.data;
    const o = output.data;
    // Edge-aware unsharp mask: full strength on gentle detail, fading
    // out on high-contrast edges and clamping overshoot, so 2x/3x
    // upscales do not grow bright/dark halos around hard edges.
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;
        for (let c = 0; c < 3; c++) {
          const up = s[Math.max(0, y - 1) * width * 4 + x * 4 + c];
          const down = s[Math.min(height - 1, y + 1) * width * 4 + x * 4 + c];
          const left = s[y * width * 4 + Math.max(0, x - 1) * 4 + c];
          const right = s[y * width * 4 + Math.min(width - 1, x + 1) * 4 + c];
          const delta = s[idx + c] - (up + down + left + right) / 4;
          const fade = 1 / (1 + Math.abs(delta) / 42);
          const boost = Math.max(-16, Math.min(16, sharpness * 2.2 * delta * fade));
          o[idx + c] = Math.max(0, Math.min(255, s[idx + c] + boost));
        }
        o[idx + 3] = s[idx + 3];
      }
    }
    ctx.putImageData(output, 0, 0);
  }
  return canvas;
}

export async function enhanceImage(file, options) {
  const { img, url } = await loadImage(file);
  try {
    const scale = Math.min(3, Math.max(1, Number(options.scale || 2)));
    const maxDimension = 6000;
    let width = Math.round(img.naturalWidth * scale);
    let height = Math.round(img.naturalHeight * scale);
    if (Math.max(width, height) > maxDimension) {
      const cap = maxDimension / Math.max(width, height);
      width = Math.max(1, Math.round(width * cap));
      height = Math.max(1, Math.round(height * cap));
    }
    const format = resolveOutputFormat(file, options.format || "same");
    const canvas = drawToCanvas(img, {
      format,
      width,
      height,
      keepAspect: false,
      background: options.background || "#ffffff",
      backgroundMode: "auto",
    });
    applyEnhancement(canvas, options);
    const mime = OUTPUT_FORMATS.find((f) => f.value === format)?.mime || "image/png";
    const quality = Math.min(1, Math.max(0.05, Number(options.quality || 95) / 100));
    const blob = format === "gif" ? await encodeGif(canvas)
      : format === "ico" ? await encodeIco(canvas, options.icoSizes || [256])
      : format === "bmp" ? encodeBmp(canvas)
      : format === "svg" ? await encodeSvgWrapper(canvas)
      : await encodeCanvas(canvas, format, mime, quality);
    return {
      blob,
      width: canvas.width,
      height: canvas.height,
      filename: `${baseName(file.name)}-enhanced.${format}`,
      savedPercent: file.size ? Math.round((1 - blob.size / file.size) * 100) : 0,
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}
