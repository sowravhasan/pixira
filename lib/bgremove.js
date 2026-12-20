// Shared on-device background removal (U2-Net small via ONNX Runtime Web).
// Used by the passport photo maker and add-background tool. The model
// (~4.4 MB) and runtime (~15 MB) download once, then are cached by the browser.
let sessionPromise = null;

async function getSession() {
  if (!sessionPromise) {
    sessionPromise = (async () => {
      const ort = await import("onnxruntime-web/wasm");
      ort.env.wasm.wasmPaths = { mjs: "/ort/ort-wasm-simd-threaded.mjs", wasm: "/ort/ort-wasm-simd-threaded.wasm" };
      ort.env.wasm.numThreads = window.crossOriginIsolated ? 4 : 1;
      const session = await ort.InferenceSession.create("/models/u2netp.onnx", { executionProviders: ["wasm"] });
      try { localStorage.setItem("pixira-model-cached", "1"); } catch {}
      return { ort, session };
    })().catch((e) => { sessionPromise = null; throw e; });
  }
  return sessionPromise;
}

// Returns a canvas of the subject with transparent background.
export async function removeBackgroundCanvas(file, onStatus = () => {}) {
  onStatus("Loading AI model on your device…");
  const { ort, session } = await getSession();
  onStatus("Finding the subject…");
  const bmp = await createImageBitmap(file);
  const size = 320;
  const c = document.createElement("canvas"); c.width = size; c.height = size;
  const ctx = c.getContext("2d"); ctx.drawImage(bmp, 0, 0, size, size);
  const data = ctx.getImageData(0, 0, size, size).data;
  const input = new Float32Array(3 * size * size);
  const mean = [0.485, 0.456, 0.406], std = [0.229, 0.224, 0.225];
  for (let i = 0; i < size * size; i++) for (let ch = 0; ch < 3; ch++)
    input[ch * size * size + i] = (data[i * 4 + ch] / 255 - mean[ch]) / std[ch];
  const out = await session.run({ [session.inputNames[0]]: new ort.Tensor("float32", input, [1, 3, size, size]) });
  const mask = out[session.outputNames[0]].data;
  let mn = Infinity, mx = -Infinity;
  for (const v of mask) { mn = Math.min(mn, v); mx = Math.max(mx, v); }
  const mc = document.createElement("canvas"); mc.width = size; mc.height = size;
  const mctx = mc.getContext("2d"); const mimg = mctx.createImageData(size, size);
  const soft = 0.14; // steeper alpha curve: less semi-transparent fringe
  for (let i = 0; i < size * size; i++) {
    let a = (mask[i] - mn) / (mx - mn || 1);
    const lo = 0.5 - soft / 2, hi = 0.5 + soft / 2;
    a = a <= 0.08 ? 0 : a >= hi ? 1 : a <= lo ? 0 : (a - lo) / (hi - lo);
    a = a * a * (3 - 2 * a);
    mimg.data[i * 4 + 3] = a * 255;
  }
  // Remove small disconnected alpha islands (e.g. a retained background
  // patch near a shoulder): keep the largest component plus any component
  // at least 0.4% of the mask (hair masses survive; specks do not).
  {
    const alpha = new Float32Array(size * size);
    for (let i = 0; i < size * size; i++) alpha[i] = mimg.data[i * 4 + 3] / 255;
    const label = new Int32Array(size * size).fill(-1);
    const sizes = [];
    for (let start = 0; start < size * size; start++) {
      if (alpha[start] <= 0.5 || label[start] !== -1) continue;
      const id = sizes.length; let count = 0; const stack = [start]; label[start] = id;
      while (stack.length) {
        const i = stack.pop(); count++;
        const x = i % size, y = (i / size) | 0;
        for (const j of [x > 0 ? i - 1 : -1, x < size - 1 ? i + 1 : -1, y > 0 ? i - size : -1, y < size - 1 ? i + size : -1])
          if (j >= 0 && label[j] === -1 && alpha[j] > 0.5) { label[j] = id; stack.push(j); }
      }
      sizes.push(count);
    }
    if (sizes.length > 1) {
      const largest = Math.max(...sizes);
      for (let i = 0; i < size * size; i++) {
        const id = label[i];
        if (id >= 0 && sizes[id] !== largest && sizes[id] < size * size * 0.004) mimg.data[i * 4 + 3] = 0;
      }
    }
  }
  mctx.putImageData(mimg, 0, 0);
  const oc = document.createElement("canvas"); oc.width = bmp.width; oc.height = bmp.height;
  const octx = oc.getContext("2d");
  octx.drawImage(bmp, 0, 0);
  octx.globalCompositeOperation = "destination-in";
  octx.drawImage(mc, 0, 0, oc.width, oc.height);
  // Decontaminate semi-transparent edge pixels: estimate the background
  // colour from confidently-background mask pixels, then unmix it so a
  // light fringe does not show on dark backgrounds (and vice versa).
  try {
    let br = 0, bg = 0, bb = 0, bn = 0;
    for (let i = 0; i < size * size; i++) if (mimg.data[i * 4 + 3] === 0) { br += data[i * 4]; bg += data[i * 4 + 1]; bb += data[i * 4 + 2]; bn++; }
    if (bn > 100) {
      br /= bn; bg /= bn; bb /= bn;
      const img = octx.getImageData(0, 0, oc.width, oc.height);
      const d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        const a = d[i + 3] / 255;
        if (a > 0.04 && a < 0.96) {
          d[i] = Math.max(0, Math.min(255, (d[i] - (1 - a) * br) / a));
          d[i + 1] = Math.max(0, Math.min(255, (d[i + 1] - (1 - a) * bg) / a));
          d[i + 2] = Math.max(0, Math.min(255, (d[i + 2] - (1 - a) * bb) / a));
        }
      }
      octx.putImageData(img, 0, 0);
    }
  } catch {}
  bmp.close?.();
  return oc;
}
