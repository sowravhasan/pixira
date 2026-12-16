export async function detectFormat(file){
 if(!file||file.size===0) return "empty";
 const buf=new Uint8Array(await file.slice(0,64).arrayBuffer());
 const txt=new TextDecoder().decode(buf);
 if(buf[0]===0x89&&buf[1]===0x50) return "png";
 if(buf[0]===0xff&&buf[1]===0xd8) return "jpg";
 if(txt.startsWith("GIF8")) return "gif";
 if(txt.startsWith("RIFF")&&txt.slice(8,12)==="WEBP") return "webp";
 if(txt.startsWith("BM")) return "bmp";
 if(buf[0]===0&&buf[1]===0&&buf[2]===1&&buf[3]===0) return "ico";
 if(txt.slice(4,8)==="ftyp"){const b=txt.slice(8,12); if(/avif|avis/.test(b))return "avif"; if(/heic|heix|mif1|heif|hevc/.test(b))return "heic";}
 const head=await file.slice(0,2048).text().catch(()=> "");
 if(head.includes("<svg")) return "svg";
 const ext=(file.name.split(".").pop()||"").toLowerCase();
 if(["jpeg","jpe"].includes(ext))return "jpg"; if(ext==="heif")return "heic";
 return ["png","jpg","webp","gif","bmp","svg","avif","ico","heic"].includes(ext)?ext:"unknown";
}
