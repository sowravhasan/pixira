// Continue-editing handoff: store a result file in IndexedDB and send it to
// another tool page, which picks it up on load (?continue=1). Local only.
function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("pixira-handoff", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("files");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
export async function sendToTool(blob, filename, path) {
  const db = await openDb();
  await new Promise((resolve, reject) => {
    const tx = db.transaction("files", "readwrite");
    tx.objectStore("files").put({ blob, filename, type: blob.type }, "current");
    tx.oncomplete = resolve; tx.onerror = () => reject(tx.error);
  });
  window.location.href = path + "?continue=1";
}
export async function takeHandoffFile() {
  if (!new URLSearchParams(window.location.search).has("continue")) return null;
  try {
    const db = await openDb();
    const record = await new Promise((resolve, reject) => {
      const tx = db.transaction("files", "readwrite");
      const store = tx.objectStore("files");
      const get = store.get("current");
      get.onsuccess = () => { store.delete("current"); resolve(get.result); };
      get.onerror = () => reject(get.error);
    });
    if (!record) return null;
    return new File([record.blob], record.filename, { type: record.type });
  } catch { return null; }
}
export const CONTINUE_TARGETS = [
  ["/resize-image/", "Resize"], ["/crop-image/", "Crop"], ["/rotate-image/", "Rotate"],
  ["/remove-background/", "Remove background"], ["/add-background/", "Add background"],
  ["/passport-photo-maker/", "Passport photo"], ["/compress/image-to-100kb/", "Compress to 100KB"],
  ["/image-to-pdf/", "Image to PDF"], ["/remove-exif/", "Remove EXIF"],
];
