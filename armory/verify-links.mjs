/**
 * Smoke-check Armory outbound links (no npm). Run from repo root:
 * node armory/verify-links.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const here = path.dirname(new URL(import.meta.url).pathname);
globalThis.window = globalThis;
const dataUrl = pathToFileURL(path.join(here, "tools-data.js")).href;
await import(dataUrl);
const tools = globalThis.ARMORY_TOOLS;
if (!tools) {
  console.error("ARMORY_TOOLS missing");
  process.exit(1);
}

const urls = [];
for (const t of tools) {
  if (t.store) urls.push(t.store);
  if (t.android) urls.push(t.android);
  if (t.page) urls.push(new URL(t.page, "http://127.0.0.1/armory/").pathname);
}

let fail = 0;
for (const u of urls) {
  if (u.startsWith("/")) {
    const p = path.join(here, "..", u.replace(/^\//, ""));
    if (!fs.existsSync(p)) {
      console.error("MISSING PAGE", u);
      fail++;
    } else console.log("ok local", u);
    continue;
  }
  try {
    const r = await fetch(u, { method: "HEAD", redirect: "follow" });
    if (r.ok || r.status === 405) console.log("ok", r.status, u);
    else {
      console.error("FAIL", r.status, u);
      fail++;
    }
  } catch (e) {
    console.error("ERR", u, e.message);
    fail++;
  }
}
process.exit(fail ? 1 : 0);