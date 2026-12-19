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
  const soft = 0.2;
  for (let i = 0; i < size * size; i++) {
    let a = (mask[i] - mn) / (mx - mn || 1);
    const lo = 0.5 - soft / 2, hi = 0.5 + soft / 2;
    a = a <= 0.08 ? 0 : a >= hi ? 1 : a <= lo ? 0 : (a - lo) / (hi - lo);
    a = a * a * (3 - 2 * a);
    mimg.data[i * 4 + 3] = a * 255;
  }
  mctx.putImageData(mimg, 0, 0);
  const oc = document.createElement("canvas"); oc.width = bmp.width; oc.height = bmp.height;
  const octx = oc.getContext("2d");
  octx.drawImage(bmp, 0, 0);
  octx.globalCompositeOperation = "destination-in";
  octx.drawImage(mc, 0, 0, oc.width, oc.height);
  bmp.close?.();
  return oc;
}
