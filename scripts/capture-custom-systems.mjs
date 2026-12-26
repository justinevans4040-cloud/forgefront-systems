/**
 * custom-systems.html — tag=before uses main branch snapshot; tag=after uses working tree.
 *   tag=before node scripts/capture-custom-systems.mjs
 *   tag=after  node scripts/capture-custom-systems.mjs
 */
import { spawn, execSync } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import fs from "node:fs";
import path from "node:path";

const tag = process.env.tag || "after";
const PORT = Number(process.env.PORT || 8784);
const BASE = `http://127.0.0.1:${PORT}`;
const OUT = "/opt/cursor/artifacts";
const CHROME = process.env.CHROME_PATH || "/usr/local/bin/google-chrome";
const SNAP = path.join(process.cwd(), "custom-systems.snap.html");

const sections = [
  { sel: ".cs-hero, .hero", name: "hero" },
  { sel: "#cs-build, .section", name: "build" },
  { sel: "#cs-deliverables", name: "deliverables" },
  { sel: "#cs-quote", name: "quote" },
  { sel: ".cs-foot, footer", name: "footer" },
];

fs.mkdirSync(OUT, { recursive: true });

class CDP {
  constructor(ws) {
    this.ws = ws;
    this.id = 0;
    this.pending = new Map();
    ws.addEventListener("message", (e) => {
      const m = JSON.parse(e.data);
      if (m.id && this.pending.has(m.id)) {
        const { resolve, reject } = this.pending.get(m.id);
        this.pending.delete(m.id);
        m.error ? reject(new Error(m.error.message)) : resolve(m.result);
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((res, rej) => {
      this.pending.set(id, { resolve: res, reject: rej });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expr) {
    const { result, exceptionDetails } = await this.send("Runtime.evaluate", {
      expression: expr,
      returnByValue: true,
      awaitPromise: true,
    });
    if (exceptionDetails) throw new Error(JSON.stringify(exceptionDetails));
    return result.value;
  }
}

async function chrome(w, h) {
  const port = 9520 + (w % 60);
  const proc = spawn(CHROME, ["--headless=new", "--no-sandbox", `--remote-debugging-port=${port}`, `--window-size=${w},${h}`, "about:blank"], {
    stdio: "ignore",
  });
  for (let i = 0; i < 50; i++) {
    try {
      if ((await fetch(`http://127.0.0.1:${port}/json/version`)).ok) break;
    } catch (_) {}
    await sleep(80);
  }
  const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const ws = new WebSocket(list[0].webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r));
  const cdp = new CDP(ws);
  await cdp.send("Page.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
  return { cdp, ws, proc };
}

async function runViewport(w, h, label, pagePath) {
  const { cdp, ws, proc } = await chrome(w, h);
  await cdp.send("Page.navigate", { url: `${BASE}/${pagePath}?t=${Date.now()}` });
  await sleep(tag === "after" ? 5500 : 2800);
  const audit = await cdp.eval(`(() => {
    const tri = !!document.querySelector('.hero-panel svg polygon, .panel-art svg path[d*="160"]');
    const broken = [...document.querySelectorAll('img')].filter(i => i.src && (!i.complete || i.naturalWidth === 0)).length;
    const empty = [...document.querySelectorAll('main section, .cs-sec, .section')].filter(s => s.getBoundingClientRect().height < 40).length;
    return { tri, broken, empty };
  })()`);
  console.log("audit", label, tag, audit);
  for (const sec of sections) {
    const ok = await cdp.eval(`(() => {
      const sels = ${JSON.stringify(sec.sel.split(", ").map((s) => s.trim()))};
      for (const s of sels) {
        const el = document.querySelector(s);
        if (el) { el.scrollIntoView({ block: "start" }); return true; }
      }
      return false;
    })()`);
    if (!ok) {
      console.warn("skip", sec.name, label);
      continue;
    }
    await sleep(550);
    const { data } = await cdp.send("Page.captureScreenshot", { format: "png" });
    const p = path.join(OUT, `${tag}-custom-systems-${sec.name}-${label}.png`);
    fs.writeFileSync(p, Buffer.from(data, "base64"));
    console.log("wrote", p);
  }
  const { data } = await cdp.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true });
  fs.writeFileSync(path.join(OUT, `${tag}-custom-systems-full-${label}.png`), Buffer.from(data, "base64"));
  ws.close();
  proc.kill();
}

async function main() {
  execSync("python3 build_assets.py", { cwd: process.cwd(), stdio: "inherit" });
  let pagePath = "custom-systems.html";
  if (tag === "before") {
    const mainHtml = execSync("git show main:custom-systems.html", { cwd: process.cwd() }).toString();
    fs.writeFileSync(SNAP, mainHtml);
    pagePath = "custom-systems.snap.html";
  }
  const proc = spawn("python3", ["-m", "http.server", String(PORT)], { cwd: process.cwd(), stdio: "ignore" });
  await sleep(600);
  try {
    await runViewport(1280, 800, "1280x800", pagePath);
    await runViewport(1920, 1080, "1920x1080", pagePath);
    await runViewport(390, 844, "390x844", pagePath);
  } finally {
    proc.kill();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});