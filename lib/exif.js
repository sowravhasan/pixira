// Minimal local metadata reader: JPEG EXIF (APP1), PNG text chunks, WebP EXIF/XMP chunks.
// Reads only; stripping is done by re-encoding the image in the browser.
const TAGS = { 0x010F: "Camera make", 0x0110: "Camera model", 0x0131: "Software", 0x0132: "Date/time", 0x0112: "Orientation", 0x0100: "Image width", 0x0101: "Image height", 0x9003: "Date taken", 0x9004: "Date digitised", 0xA002: "Pixel width", 0xA003: "Pixel height" };

function readIfd(view, base, offset, little, out, depth = 0) {
  if (depth > 3 || offset + 2 > view.byteLength) return;
  const count = view.getUint16(base + offset, little);
  for (let i = 0; i < count; i++) {
    const entry = base + offset + 2 + i * 12;
    if (entry + 12 > view.byteLength) break;
    const tag = view.getUint16(entry, little);
    const type = view.getUint16(entry + 2, little);
    const num = view.getUint32(entry + 4, little);
    const sizes = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };
    const total = (sizes[type] || 1) * num;
    const valueOffset = total <= 4 ? entry + 8 : base + view.getUint32(entry + 8, little);
    if (tag === 0x8769 || tag === 0x8825) { // Exif IFD / GPS IFD
      if (tag === 0x8825) out.push(["GPS location", "Present — coordinates embedded in file"]);
      readIfd(view, base, view.getUint32(entry + 8, little), little, out, depth + 1);
      continue;
    }
    if (!TAGS[tag]) continue;
    let value = "";
    if (type === 2) { // ASCII
      const bytes = new Uint8Array(view.buffer, valueOffset, Math.min(total, view.byteLength - valueOffset));
      value = new TextDecoder().decode(bytes).replace(/\0.*$/, "").trim();
    } else if (type === 3) value = String(view.getUint16(valueOffset, little));
    else if (type === 4) value = String(view.getUint32(valueOffset, little));
    if (value) out.push([TAGS[tag], value]);
  }
}

export async function readMetadata(file) {
  const buf = await file.arrayBuffer();
  const view = new DataView(buf);
  const bytes = new Uint8Array(buf);
  const out = [];
  if (bytes[0] === 0xFF && bytes[1] === 0xD8) { // JPEG
    let pos = 2;
    while (pos + 4 <= bytes.length) {
      if (bytes[pos] !== 0xFF) break;
      const marker = bytes[pos + 1];
      if (marker === 0xDA) break;
      const len = view.getUint16(pos + 2);
      const seg = bytes.slice(pos + 4, pos + 2 + len);
      const head = new TextDecoder().decode(seg.slice(0, 6));
      if (marker === 0xE1 && head.startsWith("Exif")) {
        const tiff = pos + 10;
        const little = view.getUint16(tiff) === 0x4949;
        const ifdOffset = view.getUint32(tiff + 4, little);
        readIfd(view, tiff, ifdOffset, little, out);
      } else if (marker === 0xE1 && new TextDecoder().decode(seg.slice(0, 29)).includes("xmp")) {
        out.push(["XMP metadata", "Present"]);
      } else if (marker === 0xFE) {
        out.push(["JPEG comment", new TextDecoder().decode(seg).slice(0, 80)]);
      }
      pos += 2 + len;
    }
  } else if (bytes[0] === 0x89 && bytes[1] === 0x50) { // PNG
    let pos = 8;
    while (pos + 12 <= bytes.length) {
      const len = view.getUint32(pos);
      const type = new TextDecoder().decode(bytes.slice(pos + 4, pos + 8));
      if (["tEXt", "iTXt", "zTXt"].includes(type)) {
        const text = new TextDecoder().decode(bytes.slice(pos + 8, pos + 8 + Math.min(len, 120)));
        out.push(["PNG text chunk", text.replace(/\0/g, ": ").slice(0, 100)]);
      } else if (type === "eXIf") out.push(["EXIF data", "Present"]);
      else if (type === "tIME") out.push(["PNG timestamp", "Present"]);
      if (type === "IEND") break;
      pos += 12 + len;
    }
  } else if (new TextDecoder().decode(bytes.slice(0, 4)) === "RIFF") { // WebP
    let pos = 12;
    while (pos + 8 <= bytes.length) {
      const type = new TextDecoder().decode(bytes.slice(pos, pos + 4));
      const len = view.getUint32(pos + 4, true);
      if (type === "EXIF") out.push(["EXIF data", "Present"]);
      if (type === "XMP ") out.push(["XMP metadata", "Present"]);
      pos += 8 + len + (len % 2);
    }
  }
  // Dedupe keeping first
  const seen = new Set();
  return out.filter(([k, v]) => { const key = k + v; if (seen.has(key)) return false; seen.add(key); return true; });
}
