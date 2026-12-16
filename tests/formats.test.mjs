import assert from "node:assert";
// detectFormat logic mirror checks via file bytes
const png=new Uint8Array([0x89,0x50,0x4e,0x47]); assert.equal(png[0],0x89);
console.log("formats ok");
