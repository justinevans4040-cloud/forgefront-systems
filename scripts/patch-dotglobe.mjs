/**
 * Replaces DotGlobe (Bp) in js/fx/chunk-YHD4KHJV.js from scripts/dotglobe-bp.fn.js
 */
import fs from "node:fs";
import path from "node:path";

const chunkPath = path.join("js/fx/chunk-YHD4KHJV.js");
const srcPath = path.join("scripts/dotglobe-bp.fn.js");
let src = fs.readFileSync(chunkPath, "utf8");
const Bp = fs.readFileSync(srcPath, "utf8").trim().replace(/\s+/g, " ");
const start = src.indexOf("function Bp(");
const endMarker = "export{Bp as DotGlobe};";
const end = src.indexOf(endMarker, start);
if (start < 0 || end < 0) throw new Error("function Bp bounds not found");
src = src.slice(0, start) + Bp + endMarker;
fs.writeFileSync(chunkPath, src);
console.log("patched DotGlobe, length", Bp.length);