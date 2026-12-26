/**
 * Quick layout sanity: no zero-height main sections, hero globe optional.
 */
import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";

const PORT = 8782;
const BASE = `http://127.0.0.1:${PORT}/athere-mesh.html`;
const viewports = [
  [1280, 800],
  [1920, 1080],
  [390, 844],
];

async function chrome(w, h) {
  const port = 9700 + (w % 50);
  const CHROME = process.env.CHROME_PATH || "/usr/local/bin/google-chrome";
  const proc = spawn(CHROME, ["--headless=new", "--no-sandbox", `--remote-debugging-port=${port}`, `--window-size=${w},${h}`, "about:blank"], { stdio: "ignore" });
  for (let i = 0; i < 50; i++) {
    try {
      if ((await fetch(`http://127.0.0.1:${port}/json/version`)).ok) break;
    } catch (_) {}
    await sleep(80);
  }
  const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const ws = new WebSocket(list[0].webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r));
  let id = 0;
  const pending = new Map();
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      const { resolve, reject } = pending.get(m.id);
      pending.delete(m.id);
      m.error ? reject(new Error(m.error.message)) : resolve(m.result);
    }
  });
  const send = (method, params = {}) =>
    new Promise((res, rej) => {
      const mid = ++id;
      pending.set(mid, { resolve: res, reject: rej });
      ws.send(JSON.stringify({ id: mid, method, params }));
    });
  const eval_ = async (expr) => {
    const { result, exceptionDetails } = await send("Runtime.evaluate", { expression: expr, returnByValue: true });
    if (exceptionDetails) throw new Error(JSON.stringify(exceptionDetails));
    return result.value;
  };
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
  await send("Page.navigate", { url: BASE });
  await sleep(5500);
  const report = await eval_(`(() => {
    const ids = ['mesh-architecture','mesh-flow','mesh-byok','mesh-local','mesh-notes'];
    const sections = ids.map(id => {
      const el = document.getElementById(id);
      const r = el?.getBoundingClientRect();
      return { id, h: r?.height||0, ok: (r?.height||0) > 80 };
    });
    const hero = document.querySelector('.mesh-hero')?.getBoundingClientRect();
    const pills = document.querySelectorAll('.mesh-btn, .mesh-pill').length;
    const outlined = [...document.querySelectorAll('.athere-mesh-page *')].filter(e => {
      const b = getComputedStyle(e).borderWidth;
      return parseFloat(b) > 0 && e.closest('.athere-mesh-page');
    }).length;
    return { sections, heroH: hero?.height||0, pills, borderish: outlined, globe: !!document.querySelector('.mesh-hero-globe.is-live') };
  })()`);
  ws.close();
  proc.kill();
  return report;
}

const proc = spawn("python3", ["-m", "http.server", String(PORT)], { cwd: process.cwd(), stdio: "ignore" });
await sleep(500);
try {
  for (const [w, h] of viewports) {
    const r = await chrome(w, h);
    const bad = r.sections.filter((s) => !s.ok);
    console.log(`${w}x${h}`, JSON.stringify({ ...r, bad: bad.map((b) => b.id) }));
    if (bad.length) process.exitCode = 1;
  }
} finally {
  proc.kill();
}