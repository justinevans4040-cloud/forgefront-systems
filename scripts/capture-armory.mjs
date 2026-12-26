import { spawn, execSync } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import fs from "node:fs";
import path from "node:path";

const PORT = Number(process.env.PORT || 8780);
const BASE = `http://127.0.0.1:${PORT}`;
const OUT = "/opt/cursor/artifacts";
const tag = process.env.tag || "after";
const CHROME = process.env.CHROME_PATH || "/usr/local/bin/google-chrome";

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
  const port = 9500 + (w % 80);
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

async function runViewport(w, h, label) {
  const { cdp, ws, proc } = await chrome(w, h);
  await cdp.send("Page.navigate", { url: `${BASE}/armory/index.html?${Date.now()}` });
  await sleep(4500);
  await cdp.eval(`(() => {
    document.querySelectorAll('.armory-card__img img').forEach((img) => img.scrollIntoView({ block: 'center' }));
  })()`);
  await sleep(1500);
  const audit = await cdp.eval(`(() => {
    const imgs = [...document.querySelectorAll('img')];
    const broken = imgs.filter(i => !i.complete || i.naturalWidth === 0).map(i => i.currentSrc || i.src);
    const emblems = document.querySelectorAll('.armory-emblem').length;
    return { broken, emblems, imgs: imgs.length };
  })()`);
  console.log("armory images", label, audit);
  if (audit.broken?.length) console.warn("broken", label, audit.broken);
  const { data } = await cdp.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true });
  const p = path.join(OUT, `${tag}-armory-full-${label}.png`);
  fs.writeFileSync(p, Buffer.from(data, "base64"));
  console.log("wrote", p);
  ws.close();
  proc.kill();
}

async function main() {
  execSync("python3 build_assets.py", { cwd: process.cwd(), stdio: "inherit" });
  const proc = spawn("python3", ["-m", "http.server", String(PORT)], { cwd: process.cwd(), stdio: "ignore" });
  await sleep(600);
  try {
    await runViewport(1280, 800, "1280x800");
    await runViewport(1920, 1080, "1920x1080");
    await runViewport(390, 844, "390x844");
  } finally {
    proc.kill();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});