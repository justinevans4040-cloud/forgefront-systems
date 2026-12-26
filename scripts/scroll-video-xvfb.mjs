/**
 * Real-time scroll audit: Xvfb + headed Chrome + ffmpeg x11grab @ 30fps.
 * Usage: node scripts/scroll-video-xvfb.mjs --base https://preview.vercel.app
 */
import { spawn, execFileSync } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import fs from "node:fs";
import path from "node:path";

const CHROME = process.env.CHROME_PATH || "/usr/local/bin/google-chrome";
const OUT_ROOT = process.env.OUT_ROOT || "/opt/cursor/artifacts/scroll-video-rt";
const TOTAL_S = Number(process.env.SCROLL_TOTAL_S || 45);
const IDLE_S = Number(process.env.SCROLL_IDLE_S || 4);
const IDLE_BY_SLUG = { "athere-mesh": Number(process.env.SCROLL_IDLE_ATHERE_S || 8) };
const DOWN_S = Number(process.env.SCROLL_DOWN_S || 22);
const UP_S = Number(process.env.SCROLL_UP_S || 16);
const FPS = 30;

const args = {};
for (const a of process.argv.slice(2)) {
  if (!a.startsWith("--")) continue;
  const eq = a.indexOf("=");
  if (eq > 2) args[a.slice(2, eq)] = a.slice(eq + 1);
  else args[a.slice(2)] = true;
}
const LOCAL = args.local === "1" || args.local === true || process.env.LOCAL_RECORD === "1";
const BASE = (args.base || process.env.PREVIEW_BASE || args.base40 || "").replace(/\/$/, "");
if (!LOCAL && !BASE && !args.base40 && !args.base41 && !args.base42) {
  console.error("Pass --base40=… (and optionally --base41, --base42), or --local=1 for commit-matched static servers");
  process.exit(1);
}

const PAGES_ALL = [
  { slug: "index", path: "/index.html", preview: args.base40 || BASE },
  { slug: "custom-systems", path: "/custom-systems.html", preview: args.base40 || BASE },
  { slug: "athere-mesh", path: "/athere-mesh.html", preview: args.base42 || BASE },
  { slug: "armory", path: "/armory/index.html", preview: args.base41 || BASE },
];
const LOCAL_PORTS = {
  index: Number(process.env.LOCAL_PORT_40 || 8765),
  "custom-systems": Number(process.env.LOCAL_PORT_40 || 8765),
  "athere-mesh": Number(process.env.LOCAL_PORT_42 || 8766),
  armory: Number(process.env.LOCAL_PORT_41 || 8767),
};
const PAGES_LOCAL = [
  { slug: "index", path: "/index.html", preview: `http://127.0.0.1:${LOCAL_PORTS.index}` },
  { slug: "custom-systems", path: "/custom-systems.html", preview: `http://127.0.0.1:${LOCAL_PORTS["custom-systems"]}` },
  { slug: "athere-mesh", path: "/athere-mesh.html", preview: `http://127.0.0.1:${LOCAL_PORTS["athere-mesh"]}` },
  { slug: "armory", path: "/armory/index.html", preview: `http://127.0.0.1:${LOCAL_PORTS.armory}` },
];
const only = args.only ? String(args.only).split(",").map((s) => s.trim()) : null;
const PAGES_BASE = LOCAL ? PAGES_LOCAL : PAGES_ALL;
const PAGES = only ? PAGES_BASE.filter((p) => only.includes(p.slug)) : PAGES_BASE;

const VIEWPORTS = [
  { name: "1920x1080", width: 1920, height: 1080 },
  { name: "1280x800", width: 1280, height: 800 },
  { name: "390x844", width: 390, height: 844, mobile: true },
];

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

async function connectCDP(port) {
  for (let i = 0; i < 40; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const t = list.find((x) => x.type === "page") || list[0];
      const ws = new WebSocket(t.webSocketDebuggerUrl);
      await new Promise((res, rej) => {
        ws.addEventListener("open", res);
        ws.addEventListener("error", rej);
      });
      return new CDP(ws);
    } catch (_) {
      await sleep(250);
    }
  }
  throw new Error("CDP connect failed");
}

async function wallClockScroll(cdp, downMs, upMs) {
  await cdp.send("Runtime.evaluate", {
    expression: `(async () => {
      const downMs = ${downMs}, upMs = ${upMs};
      const el = document.scrollingElement;
      const max = Math.max(0, el.scrollHeight - el.clientHeight);
      const ease = (t) => 0.5 - Math.cos(t * Math.PI) / 2;
      const run = (dur, from, to) => new Promise((done) => {
        const t0 = performance.now();
        const tick = () => {
          const t = Math.min(1, (performance.now() - t0) / dur);
          el.scrollTop = from + (to - from) * ease(t);
          window.dispatchEvent(new Event("scroll"));
          if (t < 1) requestAnimationFrame(tick);
          else done();
        };
        requestAnimationFrame(tick);
      });
      el.scrollTop = 0;
      window.dispatchEvent(new Event("scroll"));
      await run(downMs, 0, max);
      await new Promise((r) => setTimeout(r, 800));
      await run(upMs, max, 0);
      await new Promise((r) => setTimeout(r, 800));
    })()`,
    awaitPromise: true,
    returnByValue: true,
  });
}

function ffprobeDuration(file) {
  try {
    const out = execFileSync(
      "ffprobe",
      ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", file],
      { encoding: "utf8" },
    ).trim();
    return Number(out);
  } catch {
    return NaN;
  }
}

let displaySeq = 0;
async function recordOne({ preview, pagePath, slug, vp }) {
  const idleS = IDLE_BY_SLUG[slug] ?? IDLE_S;
  const slot = displaySeq++;
  const display = 100 + (slot % 30);
  const port = 9222 + (slot % 40);
  const outWebm = path.join(OUT_ROOT, `${slug}-${vp.name}.webm`);
  fs.mkdirSync(OUT_ROOT, { recursive: true });
  if (fs.existsSync(outWebm)) {
    const existing = ffprobeDuration(outWebm);
    if (existing >= 40) return { outWebm, duration: existing, pass: true, skipped: true };
  }

  const xvfb = spawn("Xvfb", [`:${display}`, "-screen", "0", `${vp.width}x${vp.height}x24`, "-ac", "+extension", "GLX", "+render", "-noreset"], {
    stdio: "ignore",
  });
  await sleep(800);

  const env = { ...process.env, DISPLAY: `:${display}` };
  const ff = spawn(
    "ffmpeg",
    [
      "-y",
      "-f",
      "x11grab",
      "-framerate",
      String(FPS),
      "-video_size",
      `${vp.width}x${vp.height}`,
      "-i",
      `:${display}.0`,
      "-t",
      String(TOTAL_S),
      "-c:v",
      "libvpx-vp9",
      "-b:v",
      "5M",
      "-pix_fmt",
      "yuv420p",
      outWebm,
    ],
    { env, stdio: "ignore" },
  );

  const targetUrl = new URL(pagePath.replace(/^\//, ""), preview.endsWith("/") ? preview : `${preview}/`).href;

  const chrome = spawn(
    CHROME,
    [
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-infobars",
      `--window-size=${vp.width},${vp.height}`,
      "--window-position=0,0",
      `--remote-debugging-port=${port}`,
      "--no-sandbox",
      "--disable-dev-shm-usage",
      "--use-gl=egl",
      "--enable-webgl",
      "--ignore-gpu-blocklist",
      "--disable-blink-features=AutomationControlled",
      "about:blank",
    ],
    { env, stdio: "ignore" },
  );

  await sleep(2500);
  const cdp = await connectCDP(port);
  await cdp.send("Page.addScriptToEvaluateOnNewDocument", {
    source: `Object.defineProperty(navigator,'webdriver',{get:()=>undefined});
const _mq=window.matchMedia.bind(window);
window.matchMedia=(q)=>{if(String(q).includes('prefers-reduced-motion'))return{matches:false,media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}};return _mq(q);};`,
  });
  await cdp.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "no-preference" }],
  });
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: vp.width,
    height: vp.height,
    deviceScaleFactor: 1,
    mobile: !!vp.mobile,
  });
  await cdp.send("Page.navigate", { url: targetUrl });

  for (let i = 0; i < 80 && (await cdp.evaluate("document.readyState")) !== "complete"; i++) await sleep(200);
  await cdp.send("Runtime.evaluate", {
    expression: `(() => new Promise((done) => {
      const t0 = performance.now();
      const need = document.querySelector(".mesh-hero-globe[data-island], .factory__depth[data-island], .cs-hero__fx[data-island], .armory-hero__fx[data-island]");
      const tick = () => {
        const live = need && need.classList.contains("is-live");
        if (!need || live || performance.now() - t0 > 14000) done();
        else requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }))()`,
    awaitPromise: true,
  });
  await sleep(idleS * 1000);
  await wallClockScroll(cdp, DOWN_S * 1000, UP_S * 1000);
  if (slug === "armory") {
    await cdp.evaluate(`(() => {
      const c = document.querySelector(".armory-card");
      if (!c) return;
      c.scrollIntoView({ block: "center", behavior: "instant" });
      c.classList.add("is-hover-demo");
    })()`);
    await sleep(3200);
  }
  const tail = Math.max(0, TOTAL_S - idleS - DOWN_S - UP_S - 2) * 1000;
  await sleep(tail);

  try {
    chrome.kill("SIGTERM");
  } catch (_) {}
  await sleep(500);
  try {
    xvfb.kill("SIGTERM");
  } catch (_) {}
  await new Promise((res) => ff.on("close", res));

  const dur = ffprobeDuration(outWebm);
  return { outWebm, duration: dur, pass: dur >= 40 };
}

async function main() {
  const report = { base: BASE, totalTargetS: TOTAL_S, fps: FPS, pages: {}, recordedAt: new Date().toISOString() };
  const sha = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  report.commitSha = sha;

  for (const page of PAGES) {
    report.pages[page.slug] = {};
    for (const vp of VIEWPORTS) {
      console.error(`[record] ${page.slug} ${vp.name} …`);
      const r = await recordOne({ preview: page.preview, pagePath: page.path, slug: page.slug, vp });
      report.pages[page.slug][vp.name] = r;
      console.error(`[ok] ${r.outWebm} duration=${r.duration}s pass=${r.pass}`);
    }
  }

  const reportPath = path.join(OUT_ROOT, "ffprobe-report.json");
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  const fail = Object.values(report.pages).some((v) => Object.values(v).some((x) => !x.pass));
  process.exit(fail ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});