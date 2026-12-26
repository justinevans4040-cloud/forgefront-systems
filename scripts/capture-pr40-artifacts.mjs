/**
 * PR #40 artifact capture via CDP. Run from repo root at final HEAD:
 *   node scripts/capture-pr40-artifacts.mjs
 */
import { spawn, execSync } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import fs from "node:fs";
import path from "node:path";

const PORT = Number(process.env.PORT || 8777);
const BASE = `http://127.0.0.1:${PORT}`;
const OUT = "/opt/cursor/artifacts";
const CHROME = process.env.CHROME_PATH || "/usr/local/bin/google-chrome";
const tag = "after";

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
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${debugPort}/json/version`);
      if (r.ok) return proc;
    } catch (_) {}
    await sleep(100);
  }
  proc.kill("SIGKILL");
  throw new Error("Chrome failed to start");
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

async function ensureRing(cdp, sel) {
  const diag = await cdp.evaluate(`async () => {
    const el = document.querySelector(${JSON.stringify(sel)})?.querySelector('[data-island="Carousel3D"]');
    if (!el) return { step: "no-el" };
    if (el.classList.contains("is-live")) return { step: "live" };
    let err = "";
    try {
      const raw = el.getAttribute("data-props") || "";
      JSON.parse(raw);
    } catch (e) {
      return { step: "bad-json", err: String(e) };
    }
    try {
      const m = await import("/js/fx/islands.js");
      await m.mount(el);
    } catch (e) {
      err = String(e && e.message ? e.message : e);
    }
    return { step: "mounted", className: el.className, failed: el.classList.contains("is-failed"), err, region: !!el.querySelector('[aria-roledescription="carousel"]') };
  }`);
  if (diag?.failed || diag?.err) console.warn("ensureRing", sel, diag);
}

async function waitRing(cdp, sel) {
  await ensureRing(cdp, sel);
  for (let i = 0; i < 160; i++) {
    const st = await cdp.evaluate(`(() => {
      const stage = document.querySelector(${JSON.stringify(sel)});
      if (!stage) return null;
      const live = !!stage.querySelector('.is-live[aria-roledescription], .is-live [aria-roledescription="carousel"], [aria-roledescription="carousel"]');
      const title = stage.querySelector('.ring-stage__title')?.textContent?.trim() || '';
      const carousel = !!stage.querySelector('[aria-roledescription="carousel"]');
      return { live: !!stage.querySelector('[data-island].is-live'), carousel, title };
    })()`);
    if (st?.live && st.carousel && st.title && st.title !== "—") return st;
    if (i === 159) console.warn("ring state", sel, st);
    await sleep(200);
  }
  throw new Error(`Ring not ready: ${sel}`);
}

async function wheel(cdp, dy, cx = 640, cy = 400) {
  await cdp.send("Input.dispatchMouseEvent", { type: "mouseWheel", x: cx, y: cy, deltaX: 0, deltaY: dy });
}

async function runViewport(vp) {
  const debugPort = 9300 + Math.floor(Math.random() * 150);
  const chrome = await launchChrome(debugPort, vp.w, vp.h);
  const { cdp, ws } = await connectCDP(debugPort);
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: vp.w,
    height: vp.h,
    deviceScaleFactor: 1,
    mobile: vp.w < 500,
  });

  await cdp.send("Page.navigate", { url: `${BASE}/index.html` });
  await sleep(5000);

  await cdp.evaluate(`document.querySelector('#factory-resilience')?.scrollIntoView({block:'start'})`);
  await sleep(1200);
  const factoryHead = await cdp.evaluate(`(() => {
    const t = document.getElementById('factory-title');
    const l = document.querySelector('.factory .lede');
    if (!t || !l) return { ok: false, why: 'missing' };
    const a = t.getBoundingClientRect();
    const b = l.getBoundingClientRect();
    const clip = a.bottom > b.top + 4 && !(a.right < b.left || a.left > b.right);
    const clipped = a.bottom > window.innerHeight || t.scrollHeight > a.height + 2;
    return { ok: !clip && !clipped, clip, clipped, a, b };
  })()`);
  if (!factoryHead.ok) console.warn('factory header overlap', vp.s, factoryHead);
  await shot(cdp, `home-factory-header-${vp.s}`);

  await cdp.evaluate(`document.querySelector('.factory__depth')?.scrollIntoView({block:'start'})`);
  await sleep(2000);

  for (let panel = 1; panel <= 3; panel++) {
    for (let w = 0; w < 80; w++) {
      await wheel(cdp, 280, Math.round(vp.w / 2), Math.round(vp.h * 0.55));
      await sleep(60);
      const front = await cdp.evaluate(`(() => {
        const panels = [...document.querySelectorAll('.depth-panel__t, .depth-panel__n')];
        if (!panels.length) return { count: 0, text: '' };
        const scored = panels.map((el) => {
          const r = el.getBoundingClientRect();
          const cy = window.innerHeight * 0.42;
          return { text: el.textContent?.trim(), dist: Math.abs(r.top + r.height/2 - cy), op: parseFloat(getComputedStyle(el.closest('.depth-panel') || el).opacity || 1) };
        }).sort((a,b) => a.dist - b.dist);
        return { count: panels.length, text: scored[0]?.text || '', dist: scored[0]?.dist };
      })()`);
      if (front.count > 0 && front.dist < 120) break;
    }
    await sleep(500);
    await shot(cdp, `home-scroll-depth-panel${panel}-${vp.s}`);
  }

  await cdp.evaluate(`window.scrollTo({top:0, behavior:'instant'})`);
  await sleep(400);
  await waitRing(cdp, ".ring-stage--apps");
  await cdp.evaluate(`document.querySelector('.ring-stage--apps')?.scrollIntoView({block:'center'})`);
  await sleep(800);
  await shot(cdp, `home-apps-ring-stage-${vp.s}`);

  await wheel(cdp, 0);
  await cdp.evaluate(`(() => {
    const stage = document.querySelector('.ring-stage--apps');
    const region = stage?.querySelector('[aria-roledescription="carousel"]');
    if (!region) return false;
    const dots = region.parentElement?.querySelectorAll('button');
    if (dots && dots[2]) dots[2].click();
    else region.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    return true;
  })()`);
  await sleep(700);
  await shot(cdp, `home-apps-ring-rotated-${vp.s}`);

  await waitRing(cdp, ".ring-stage--agents");
  await cdp.evaluate(`document.querySelector('.ring-stage--agents')?.scrollIntoView({block:'center'})`);
  await sleep(1000);
  await shot(cdp, `home-agents-ring-stage-${vp.s}`);

  await cdp.evaluate(`document.querySelector('.mesh__globe')?.scrollIntoView({block:'center'})`);
  await sleep(2000);
  await shot(cdp, `home-globe-${vp.s}`);

  const check = await cdp.evaluate(`(() => ({
    appsTitle: document.querySelector('.ring-stage--apps .ring-stage__title')?.textContent?.trim(),
    agentsTitle: document.querySelector('.ring-stage--agents .ring-stage__title')?.textContent?.trim(),
    appsLive: !!document.querySelector('.ring-stage--apps .apps__ring.is-live'),
    listVisible: !!document.querySelector('.ring-stage--apps .apps__list a') && getComputedStyle(document.querySelector('.ring-stage--apps .apps__list')).display !== 'none'
  }))()`);
  console.log("self-check", vp.s, check);
  if (!check.appsLive || check.appsTitle === "—" || check.listVisible) {
    console.warn("WARN apps ring QA", vp.s);
  }

  ws.close();
  chrome.kill("SIGTERM");
}

async function main() {
  execSync("python3 build_assets.py", { cwd: process.cwd(), stdio: "inherit" });
  const proc = spawn("python3", ["-m", "http.server", String(PORT)], { cwd: process.cwd(), stdio: "ignore" });
  await sleep(700);
  try {
    await runViewport({ w: 1280, h: 800, s: "1280x800" });
    await runViewport({ w: 1920, h: 1080, s: "1920x1080" });
    await runViewport({ w: 390, h: 844, s: "390x844" });
  } finally {
    proc.kill("SIGTERM");
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});