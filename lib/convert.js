export const OUTPUT_FORMATS = [
  { value: "png", label: "PNG", mime: "image/png", note: "Lossless, keeps transparency" },
  { value: "jpg", label: "JPG", mime: "image/jpeg", note: "Small photos, no transparency" },
  { value: "webp", label: "WebP", mime: "image/webp", note: "Modern web, small size" },
  { value: "gif", label: "GIF", mime: "image/gif", note: "Single-frame GIF from still image" },
  { value: "ico", label: "ICO", mime: "image/x-icon", note: "Favicon / Windows icon" },
  { value: "bmp", label: "BMP", mime: "image/bmp", note: "Uncompressed bitmap" },
  { value: "avif", label: "AVIF", mime: "image/avif", note: "If your browser supports encoding" },
  { value: "svg", label: "SVG wrapper", mime: "image/svg+xml", note: "Raster image inside SVG, not vector tracing" },
];

export function formatBytes(bytes) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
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
      blob = await canvasToBlob(canvas, format.mime, quality);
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
    const canvas = drawToCanvas(img, {
      format,
      width,
      height,
      keepAspect: false,
      background: options.background || "#ffffff",
      backgroundMode: "auto",
    });
    const mime = OUTPUT_FORMATS.find((f) => f.value === format)?.mime || "image/webp";
    // Decimal KB (50KB = 50,000 bytes): portals enforce decimal limits,
    // so output must be <= target*1000, not target*1024.
    const targetBytes = Number(options.targetSizeKb) > 0 ? Number(options.targetSizeKb) * 1000 : 0;
    let quality = Math.min(1, Math.max(0.05, Number(options.quality || 82) / 100));
    let blob = await canvasToBlob(canvas, mime, quality);
    // Compress mode: never return larger than original for lossy formats
    if (!targetBytes && ["jpg","webp","avif"].includes(format)) {
      while (blob.size > file.size && quality > 0.3) {
        quality = Math.max(0.3, quality - 0.12);
        blob = await canvasToBlob(canvas, mime, quality);
      }
    }

    // Target-size mode: binary-search quality for lossy formats. This is
    // visually-lossless optimisation, not mathematically lossless compression.
    if (targetBytes && ["jpg", "webp", "avif"].includes(format) && blob.size > targetBytes) {
      let low = 0.05;
      let high = quality;
      for (let i = 0; i < 8; i++) {
        const mid = (low + high) / 2;
        const candidate = await canvasToBlob(canvas, mime, mid);
        if (candidate.size > targetBytes) {
          high = mid;
        } else {
          low = mid;
          blob = candidate;
          quality = mid;
        }
      }
    }
    let outWidth = canvas.width, outHeight = canvas.height;
    let targetReached = !targetBytes || blob.size <= targetBytes;
    let warning = "";
    if (targetBytes && format === "png") warning = "PNG cannot hit an exact KB target. Use WebP or JPG for target-size compression.";
    if (targetBytes && !targetReached && ["jpg","webp","avif"].includes(format)) {
      let scale = 0.9;
      while (scale >= 0.25 && blob.size > targetBytes) {
        const c2 = drawToCanvas(img, { format, width: Math.max(1,Math.round(width*scale)), height: Math.max(1,Math.round(height*scale)), keepAspect:false, background: options.background || "#ffffff", backgroundMode:"auto" });
        const cand = await canvasToBlob(c2, mime, 0.35);
        if (cand.size < blob.size) { blob = cand; outWidth = c2.width; outHeight = c2.height; }
        scale -= 0.15;
      }
      targetReached = blob.size <= targetBytes;
      if (!targetReached) warning = `Could not reach ${options.targetSizeKb} KB; smallest possible is ${Math.ceil(blob.size/1000)} KB.`;
    }
    return {
      blob, targetReached, warning,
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
    const centre = 1 + 4 * sharpness;
    const side = -sharpness;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;
        for (let c = 0; c < 3; c++) {
          const up = s[Math.max(0, y - 1) * width * 4 + x * 4 + c];
          const down = s[Math.min(height - 1, y + 1) * width * 4 + x * 4 + c];
          const left = s[y * width * 4 + Math.max(0, x - 1) * 4 + c];
          const right = s[y * width * 4 + Math.min(width - 1, x + 1) * 4 + c];
          o[idx + c] = Math.max(0, Math.min(255, centre * s[idx + c] + side * (up + down + left + right)));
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
      : await canvasToBlob(canvas, mime, quality);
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
