/**
 * CDP screenshots when npm playwright is unavailable.
 */
import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import fs from "node:fs";
import path from "node:path";

const PORT = Number(process.env.PORT || 8765);
const BASE = `http://127.0.0.1:${PORT}`;
const OUT = "/opt/cursor/artifacts";
const CHROME = process.env.CHROME_PATH || "/usr/local/bin/google-chrome";
const tag = process.argv[2] || "after";

fs.mkdirSync(OUT, { recursive: true });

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
  async evaluate(expression) {
    const { result, exceptionDetails } = await this.send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (exceptionDetails) throw new Error(JSON.stringify(exceptionDetails));
    return result.value;
  }
}

async function launchChrome(debugPort, width, height) {
  const proc = spawn(
    CHROME,
    [
      "--headless=new",
      "--disable-gpu",
      `--remote-debugging-port=${debugPort}`,
      `--window-size=${width},${height}`,
      "--no-sandbox",
      "--disable-dev-shm-usage",
      "about:blank",
    ],
    { stdio: "ignore" }
  );
  for (let i = 0; i < 50; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${debugPort}/json/version`);
      if (r.ok) return proc;
    } catch (_) {}
    await sleep(100);
  }
  proc.kill("SIGKILL");
  throw new Error("Chrome did not start");
}

async function connectCDP(debugPort) {
  const list = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
  const target = list.find((t) => t.type === "page") || list[0];
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.addEventListener("open", res);
    ws.addEventListener("error", rej);
  });
  const cdp = new CDP(ws);
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  return { cdp, ws };
}

async function shot(cdp, name) {
  const { data } = await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
  const p = path.join(OUT, `${tag}-${name}.png`);
  fs.writeFileSync(p, Buffer.from(data, "base64"));
  console.log("wrote", p);
}

async function runViewport(vp) {
  const debugPort = 9333 + Math.floor(Math.random() * 200);
  const chrome = await launchChrome(debugPort, vp.w, vp.h);
  const { cdp, ws } = await connectCDP(debugPort);
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: vp.w,
    height: vp.h,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await cdp.send("Page.navigate", { url: `${BASE}/index.html` });
  await sleep(3500);
  await cdp.evaluate(`document.querySelector(".ring-stage--apps")?.scrollIntoView({block:"center"})`);
  await sleep(2000);
  await shot(cdp, `home-apps-ring-stage-${vp.s}`);
  await cdp.evaluate(`document.querySelector(".ring-stage--agents")?.scrollIntoView({block:"center"})`);
  await sleep(2500);
  await shot(cdp, `home-agents-ring-stage-${vp.s}`);
  await cdp.evaluate(`document.querySelector("#factory-resilience")?.scrollIntoView({block:"start"})`);
  await sleep(1200);
  await shot(cdp, `home-factory-depth-stage-${vp.s}`);
  await cdp.evaluate(`document.querySelector(".mesh__globe")?.scrollIntoView({block:"center"})`);
  await sleep(2000);
  await shot(cdp, `home-globe-${vp.s}`);
  ws.close();
  chrome.kill("SIGTERM");
}

async function main() {
  const proc = spawn("python3", ["-m", "http.server", String(PORT)], { cwd: process.cwd(), stdio: "ignore" });
  await sleep(600);
  try {
    for (const vp of [
      { w: 1280, h: 800, s: "1280x800" },
      { w: 1920, h: 1080, s: "1920x1080" },
    ]) {
      await runViewport(vp);
    }
  } finally {
    proc.kill("SIGTERM");
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});