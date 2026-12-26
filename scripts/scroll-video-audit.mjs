/**
 * Continuous scroll-motion video audit (CDP screencast + ffmpeg .webm).
 * Playwright recordVideo-equivalent when npm playwright is unavailable.
 *
 * Usage: PORT=8765 node scripts/scroll-video-audit.mjs [--pages index,custom-systems]
 */
import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const PORT = Number(process.env.PORT || 8765);
const BASE = process.env.BASE_URL || `http://127.0.0.1:${PORT}`;
const OUT_ROOT = process.env.OUT_ROOT || "/opt/cursor/artifacts/scroll-video";
const CHROME =
  process.env.CHROME_PATH ||
  ["/usr/local/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium"].find((p) => {
    try {
      fs.accessSync(p);
      return true;
    } catch {
      return false;
    }
  });

if (!CHROME) throw new Error("Chrome not found");

const VIEWPORTS = [
  { name: "1920x1080", width: 1920, height: 1080 },
  { name: "1280x800", width: 1280, height: 800 },
  { name: "390x844", width: 390, height: 844 },
];

const PAGE_CATALOG = {
  index: {
    path: "/index.html",
    hero: ".hero",
    assertions: "index",
  },
  "custom-systems": {
    path: "/custom-systems.html",
    hero: ".cs-hero",
    assertions: "custom-systems",
  },
  "athere-mesh": {
    path: "/athere-mesh.html",
    hero: ".mesh-hero, .mesh-hero-visual, header",
    assertions: "athere-mesh",
  },
  armory: {
    path: "/armory/index.html",
    hero: ".armory-hero",
    assertions: "armory",
  },
};

const argPages = process.argv.find((a) => a.startsWith("--pages="))?.split("=")[1];
const pageKeys = argPages ? argPages.split(",").map((s) => s.trim()) : Object.keys(PAGE_CATALOG);

class CDP {
  constructor(ws) {
    this.ws = ws;
    this.id = 0;
    this.pending = new Map();
    this.events = [];
    ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method) {
        this.events.push(msg);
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
  drainEvents() {
    const e = this.events;
    this.events = [];
    return e;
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
      "--disable-background-timer-throttling",
      "--disable-renderer-backgrounding",
      "about:blank",
    ],
    { stdio: "ignore" },
  );
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${debugPort}/json/version`);
      if (r.ok) return proc;
    } catch (_) {}
    await sleep(100);
  }
  proc.kill("SIGKILL");
  throw new Error("Chrome CDP failed to start");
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
  return { cdp, ws, close: () => ws.close() };
}

async function smoothScrollHuman(cdp, { downMs = 22_000, upMs = 16_000, heroIdleMs = 3500 }) {
  await sleep(heroIdleMs);
  await cdp.evaluate(`(async () => {
    const el = document.scrollingElement;
    const max = Math.max(0, el.scrollHeight - el.clientHeight);
    const ease = (t) => 0.5 - Math.cos(t * Math.PI) / 2;
    const glide = (dur, from, to) => new Promise((done) => {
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
    await glide(${downMs}, 0, max);
    await new Promise((r) => setTimeout(r, ${Math.round(heroIdleMs / 2)}));
    await glide(${upMs}, max, 0);
    await new Promise((r) => setTimeout(r, ${Math.round(heroIdleMs / 2)}));
  })()`);
}

function assertionScript(kind) {
  const scripts = {
    index: `(() => {
      const out = { depth: { seen: [], pass: false }, ring: { indices: [] } };
      const host = document.querySelector('.factory__depth');
      if (host?.classList.contains('is-live')) {
        const outer = host.querySelector('.island-host > div');
        if (outer) {
          const top0 = host.getBoundingClientRect().top + scrollY;
          const seen = new Set();
          for (let s = 0; s <= 24; s++) {
            document.scrollingElement.scrollTop = top0 + (outer.offsetHeight - innerHeight) * (s / 24);
            window.dispatchEvent(new Event('scroll'));
            [...host.querySelectorAll('.depth-panel')].forEach((p, i) => {
              const op = parseFloat(getComputedStyle(p.parentElement).opacity || 0);
              if (op < 0.72) return;
              const r = p.getBoundingClientRect();
              const cx = Math.min(innerWidth - 1, Math.max(1, r.left + r.width / 2));
              const cy = Math.min(innerHeight - 1, Math.max(1, r.top + r.height * 0.42));
              if (cy < 90 || cy > innerHeight - 70) return;
              const hit = document.elementFromPoint(cx, cy);
              if (hit === p || p.contains(hit)) seen.add(i);
            });
          }
          out.depth.seen = [...seen].sort((a, b) => a - b);
          out.depth.pass = seen.size >= 5;
        }
      }
      const ring = document.querySelector('.ring-stage--apps .apps__ring');
      if (ring?.classList.contains('is-live')) {
        ring.scrollIntoView({ block: 'center' });
        const slots = ring.querySelectorAll('[role="region"] > div > div');
        out.ring.slotCount = slots.length;
        slots.forEach((slot, i) => {
          if (slot.getAttribute('aria-hidden') === 'false') out.ring.indices.push(i);
        });
      }
      return out;
    })()`,
    "custom-systems": `(() => ({
      flowLive: !!document.querySelector('.cs-hero__fx.is-live'),
      heroFx: !!document.querySelector('.cs-hero__fx canvas, .cs-hero__fx .island-host canvas'),
    }))()`,
    "athere-mesh": `(() => ({
      globeLive: !!document.querySelector('[data-island="DotGlobe"].is-live, .mesh-hero-globe.is-live'),
      canvas: !!document.querySelector('.mesh-hero-globe canvas, .mesh-hero-visual canvas'),
    }))()`,
    armory: `(() => ({
      ditherLive: !!document.querySelector('.armory-hero__fx.is-live'),
      heroCanvas: !!document.querySelector('.armory-hero__fx canvas'),
    }))()`,
  };
  return scripts[kind] || `({ ok: true })`;
}

async function recordPage(cdp, { width, height, framesDir, fps = 30 }) {
  fs.mkdirSync(framesDir, { recursive: true });
  let frameN = 0;
  let collecting = true;
  await cdp.send("Page.startScreencast", {
    format: "jpeg",
    quality: 82,
    maxWidth: width,
    maxHeight: height,
    everyNthFrame: 1,
  });

  const ackLoop = (async () => {
    while (collecting) {
      const evs = cdp.drainEvents();
      for (const ev of evs) {
        if (ev.method === "Page.screencastFrame") {
          const { data, sessionId } = ev.params;
          const buf = Buffer.from(data, "base64");
          const name = `f${String(frameN++).padStart(5, "0")}.jpg`;
          fs.writeFileSync(path.join(framesDir, name), buf);
          await cdp.send("Page.screencastFrameAck", { sessionId });
        }
      }
      await sleep(16);
    }
    for (let i = 0; i < 80; i++) {
      const evs = cdp.drainEvents();
      for (const ev of evs) {
        if (ev.method === "Page.screencastFrame") {
          const { data, sessionId } = ev.params;
          const buf = Buffer.from(data, "base64");
          const name = `f${String(frameN++).padStart(5, "0")}.jpg`;
          fs.writeFileSync(path.join(framesDir, name), buf);
          await cdp.send("Page.screencastFrameAck", { sessionId });
        }
      }
      await sleep(16);
    }
  })();

  return {
    async stop(outWebm) {
      collecting = false;
      await cdp.send("Page.stopScreencast").catch(() => {});
      await ackLoop;
      if (frameN < 8) throw new Error(`too few screencast frames (${frameN}) for ${outWebm}`);
      const pattern = path.join(framesDir, "f%05d.jpg");
      const ff = execFileSync(
        "ffmpeg",
        ["-y", "-framerate", String(fps), "-i", pattern, "-c:v", "libvpx-vp9", "-b:v", "1.8M", "-pix_fmt", "yuv420p", outWebm],
        { encoding: "utf8", maxBuffer: 4 * 1024 * 1024 },
      );
      if (!fs.statSync(outWebm).size) throw new Error(`ffmpeg produced empty file: ${ff}`);
      return frameN;
    },
  };
}

async function main() {
  fs.mkdirSync(OUT_ROOT, { recursive: true });
  const report = { pages: {}, sha: null };

  try {
    report.sha = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  } catch (_) {}

  const debugPort = 9777;
  for (const key of pageKeys) {
    const spec = PAGE_CATALOG[key];
    if (!spec) continue;
    const url = `${BASE}${spec.path}?scroll-audit=${Date.now()}`;
    report.pages[key] = { views: {}, assertions: {} };

    for (const vp of VIEWPORTS) {
      const label = `${key}-${vp.name}`;
      const framesDir = path.join(OUT_ROOT, label, "frames");
      const outWebm = path.join(OUT_ROOT, `${label}.webm`);
      fs.rmSync(framesDir, { recursive: true, force: true });

      const proc = await launchChrome(debugPort, vp.width, vp.height);
      const { cdp, close } = await connectCDP(debugPort);
      try {
        await cdp.send("Emulation.setDeviceMetricsOverride", {
          width: vp.width,
          height: vp.height,
          deviceScaleFactor: 1,
          mobile: vp.width < 500,
        });
        await cdp.send("Page.navigate", { url });
        for (let i = 0; i < 80; i++) {
          if ((await cdp.evaluate("document.readyState")) === "complete") break;
          await sleep(150);
        }
        await sleep(vp.width < 500 ? 4500 : 3200);
        if (spec.hero) {
          await cdp.evaluate(`document.querySelector("${spec.hero.split(",")[0].trim()}")?.scrollIntoView({block:'start'})`);
          await sleep(2500);
        }

        const rec = await recordPage(cdp, { ...vp, framesDir });
        await smoothScrollHuman(cdp, { heroIdleMs: vp.width < 500 ? 4000 : 3500 });
        const frames = await rec.stop(outWebm);

        const assertions = await cdp.evaluate(assertionScript(spec.assertions));
        report.pages[key].views[vp.name] = {
          video: outWebm,
          framesDir,
          frameCount: frames,
        };
        report.pages[key].assertions[vp.name] = assertions;
      } finally {
        close();
        proc.kill("SIGTERM");
        await sleep(300);
      }
      console.log(`[ok] ${label} -> ${outWebm}`);
    }
  }

  const reportPath = path.join(OUT_ROOT, "scroll-video-report.json");
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  const failDepth = report.pages.index?.assertions
    ? Object.values(report.pages.index.assertions).some((a) => a.depth && !a.depth.pass)
    : false;
  process.exit(failDepth ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});