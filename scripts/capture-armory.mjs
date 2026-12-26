import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import fs from "node:fs";
import path from "node:path";

const PORT = Number(process.env.PORT || 8780);
const BASE = `http://127.0.0.1:${PORT}`;
const OUT = "/opt/cursor/artifacts";
const CHROME = process.env.CHROME_PATH || "/usr/local/bin/google-chrome";

class CDP {
  constructor(ws) {
    this.ws = ws;
    this.id = 0;
    this.pending = new Map();
    ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
}

async function launchChrome(debugPort, w, h) {
  const proc = spawn(CHROME, ["--headless=new", "--no-sandbox", `--remote-debugging-port=${debugPort}`, `--window-size=${w},${h}`, "about:blank"], { stdio: "ignore" });
  for (let i = 0; i < 50; i++) {
    try {
      if ((await fetch(`http://127.0.0.1:${debugPort}/json/version`)).ok) return proc;
    } catch (_) {}
    await sleep(100);
  }
  throw new Error("chrome start failed");
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const proc = spawn("python3", ["-m", "http.server", String(PORT)], { cwd: process.cwd(), stdio: "ignore" });
  await sleep(600);
  for (const vp of [
    { w: 1280, h: 800, s: "1280x800" },
    { w: 1920, h: 1080, s: "1920x1080" },
    { w: 390, h: 844, s: "390x844" },
  ]) {
    const debugPort = 9400 + vp.w % 200;
    const chrome = await launchChrome(debugPort, vp.w, vp.h);
    const list = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
    const ws = new WebSocket(list[0].webSocketDebuggerUrl);
    await new Promise((r) => ws.addEventListener("open", r));
    const cdp = new CDP(ws);
    await cdp.send("Page.enable");
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: vp.w, height: vp.h, deviceScaleFactor: 1, mobile: vp.w < 500 });
    await cdp.send("Page.navigate", { url: `${BASE}/armory/index.html` });
    await sleep(4500);
    const { data } = await cdp.send("Page.captureScreenshot", { format: "png" });
    const p = path.join(OUT, `after-armory-full-${vp.s}.png`);
    fs.writeFileSync(p, Buffer.from(data, "base64"));
    console.log("wrote", p);
    ws.close();
    chrome.kill();
  }
  proc.kill();
}

main();