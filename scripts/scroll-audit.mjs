/**
 * Headless Chromium scroll audit via Chrome DevTools Protocol (no npm deps).
 */
import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";

const PORT = Number(process.env.PORT || 8765);
const BASE = `http://127.0.0.1:${PORT}`;
const CHROME =
  process.env.CHROME_PATH ||
  (await (async () => {
    for (const p of ["/usr/bin/google-chrome-stable", "/usr/bin/google-chrome", "/usr/bin/chromium"]) {
      try {
        await import("node:fs/promises").then((fs) => fs.access(p));
        return p;
      } catch (_) {}
    }
    throw new Error("Chrome binary not found");
  })());

const PAGES_MAIN = [
  "index.html",
  "products.html",
  "speakeasy.html",
  "toms-internet-guide.html",
  "python-pal.html",
  "rack-runner.html",
  "learning-suite.html",
];

const MODAL_IDS = ["speakeasy", "toms-internet-guide", "python-pal", "green-rack-runner"];

const VIEWPORTS = [
  { name: "desktop-1280x720", width: 1280, height: 720 },
  { name: "desktop-1280x800", width: 1280, height: 800 },
  { name: "mobile-390x844", width: 390, height: 844 },
];

const results = [];
function push(ok, label, detail) {
  results.push({ ok, label, detail });
}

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
  throw new Error("Chrome did not start CDP");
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

async function goto(cdp, url) {
  await cdp.send("Page.navigate", { url });
  for (let i = 0; i < 80; i++) {
    const ready = await cdp.evaluate("document.readyState");
    if (ready === "complete") break;
    await sleep(100);
  }
  await sleep(400);
}

async function dispatchWheel(cdp, x, y, deltaY) {
  await cdp.send("Input.dispatchMouseEvent", {
    type: "mouseWheel",
    x,
    y,
    deltaX: 0,
    deltaY,
  });
}

async function scrollMainToBottom(cdp, label, width, height) {
  const doc = await cdp.evaluate(`(() => {
    const el = document.scrollingElement || document.documentElement;
    el.scrollTop = 0;
    if (window.ForgeFrontLenis && typeof window.ForgeFrontLenis.scrollTo === "function") {
      window.ForgeFrontLenis.scrollTo(0, { immediate: true });
    }
    return { max: Math.max(0, el.scrollHeight - el.clientHeight), scrollHeight: el.scrollHeight, clientHeight: el.clientHeight };
  })()`);
  if (doc.max <= 8) {
    push(true, label, `short page maxScroll=${doc.max}`);
    return;
  }
  const cx = Math.round(width / 2);
  const cy = Math.round(height / 2);
  for (let w = 0; w < 100; w++) {
    await dispatchWheel(cdp, cx, cy, 320);
    await sleep(25);
    const nearBottom = await cdp.evaluate(`(() => {
      const el = document.scrollingElement || document.documentElement;
      const target = el.scrollHeight - el.clientHeight;
      return el.scrollTop >= target - 16;
    })()`);
    if (nearBottom) break;
  }
  const atBottom = await cdp.evaluate(`(() => {
    const el = document.scrollingElement || document.documentElement;
    const target = el.scrollHeight - el.clientHeight;
    const footer = document.querySelector("footer, .ffx-foot");
    const footerVisible = footer
      ? footer.getBoundingClientRect().top < window.innerHeight && footer.getBoundingClientRect().bottom > 0
      : el.scrollTop >= target - 12;
    return { scrollTop: el.scrollTop, target, footerVisible, bodyOverflow: document.body.style.overflow, lenis: !!window.ForgeFrontLenis };
  })()`);
  const ok = atBottom.scrollTop >= atBottom.target - 24 && atBottom.footerVisible;
  push(ok, label, JSON.stringify(atBottom));
}

async function testModal(cdp, pid, vpName, width, height) {
  await goto(cdp, `${BASE}/products.html`);
  const clicked = await cdp.evaluate(`(() => {
    const el = document.querySelector('[data-pid="${pid}"]');
    if (!el) return false;
    el.scrollIntoView({ block: 'center' });
    el.click();
    return true;
  })()`);
  if (!clicked) {
    push(false, `modal:${pid}@${vpName}`, "button not found");
    return;
  }
  await sleep(600);
  const open = await cdp.evaluate(`!!document.querySelector('.fx-modal.is-open')`);
  if (!open) {
    push(false, `modal:${pid}@${vpName}`, "modal not open");
    return;
  }

  const metrics = await cdp.evaluate(`(() => {
    const body = document.querySelector('.fx-modal__body');
    const foot = document.querySelector('.fx-modal__foot');
    if (!body) return { error: 'no body' };
    return {
      scrollHeight: body.scrollHeight,
      clientHeight: body.clientHeight,
      overflows: body.scrollHeight > body.clientHeight + 2,
      footText: foot ? foot.innerText.slice(0, 120) : ''
    };
  })()`);

  if (metrics.error) {
    push(false, `modal:${pid}@${vpName}`, metrics.error);
    return;
  }

  if (!metrics.overflows) {
    push(true, `modal:${pid}@${vpName}:overflow`, `no overflow sh=${metrics.scrollHeight} ch=${metrics.clientHeight}`);
  } else {
    const scrollResult = await cdp.evaluate(`(async () => {
      const body = document.querySelector('.fx-modal__body');
      const foot = document.querySelector('.fx-modal__foot');
      const target = body.scrollHeight - body.clientHeight;
      body.scrollTop = 0;
      for (let i = 0; i < 50; i++) {
        body.scrollTop = Math.min(target, body.scrollTop + 140);
        await new Promise(r => requestAnimationFrame(r));
        if (body.scrollTop >= target - 2) break;
      }
      const bodyRect = body.getBoundingClientRect();
      const linkVisible = (a) => {
        if (!a) return false;
        const r = a.getBoundingClientRect();
        return r.top >= bodyRect.top && r.bottom <= bodyRect.bottom + 1;
      };
      const storeLink = foot && foot.querySelector('a[href*="microsoft.com"]');
      const payhipLink = foot && foot.querySelector('a[href*="payhip.com"]');
      return {
        scrollTop: body.scrollTop,
        target,
        storeVisible: linkVisible(storeLink),
        storeLabel: storeLink ? storeLink.textContent.trim() : null,
        payhipVisible: linkVisible(payhipLink),
        payhipLabel: payhipLink ? payhipLink.textContent.trim() : null,
        payhipHref: payhipLink ? payhipLink.getAttribute("href") : null
      };
    })()`);

    await cdp.evaluate(`(() => { const b = document.querySelector('.fx-modal__body'); if (b) b.scrollTop = 0; })()`);
    const cx = Math.round(width / 2);
    const cy = Math.round(height / 2);
    for (let w = 0; w < 25; w++) {
      await dispatchWheel(cdp, cx, cy, 200);
      await sleep(20);
    }
    const afterWheel = await cdp.evaluate(`(() => {
      const body = document.querySelector('.fx-modal__body');
      if (!body) return {};
      return { scrollTop: body.scrollTop, target: body.scrollHeight - body.clientHeight };
    })()`);

    const wheelMoved = (afterWheel.scrollTop || 0) > 20;
    const scrolledDown = scrollResult.scrollTop >= scrollResult.target - 12;
    const payhipExpected = ["speakeasy", "toms-internet-guide", "python-pal", "green-rack-runner"].includes(pid);
    const payhipOk = !payhipExpected || scrollResult.payhipVisible;
    const ok = scrolledDown && scrollResult.storeVisible && wheelMoved && payhipOk;
    push(ok, `modal:${pid}@${vpName}`, JSON.stringify({ metrics, scrollResult, afterWheel, wheelMoved }));
  }

  await cdp.evaluate(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
  await sleep(300);
  const closed = await cdp.evaluate(`!document.querySelector('.fx-modal.is-open')`);
  push(closed, `modal-close:${pid}@${vpName}`, String(closed));

  await dispatchWheel(cdp, Math.round(width / 2), Math.round(height / 2), 500);
  await sleep(100);
  const pageScroll = await cdp.evaluate(`(() => {
    const el = document.scrollingElement || document.documentElement;
    return { scrollTop: el.scrollTop, bodyOverflow: document.body.style.overflow };
  })()`);
  push(pageScroll.bodyOverflow !== "hidden" && pageScroll.scrollTop > 0, `page-scroll-after-modal:${pid}@${vpName}`, JSON.stringify(pageScroll));
}

async function main() {
  const debugPort = 9333;
  for (const vp of VIEWPORTS) {
    const proc = await launchChrome(debugPort, vp.width, vp.height);
    const { cdp, close } = await connectCDP(debugPort);
    try {
      for (const pid of MODAL_IDS) {
        try {
          await testModal(cdp, pid, vp.name, vp.width, vp.height);
        } catch (e) {
          push(false, `modal:${pid}@${vp.name}:exception`, e.message);
        }
      }
      for (const path of PAGES_MAIN) {
        try {
          await goto(cdp, `${BASE}/${path}`);
          await scrollMainToBottom(cdp, `main:${path}@${vp.name}`, vp.width, vp.height);
        } catch (e) {
          push(false, `main:${path}@${vp.name}:exception`, e.message);
        }
      }
    } finally {
      close();
      proc.kill("SIGTERM");
      await sleep(200);
    }
  }

  const failed = results.filter((r) => !r.ok);
  console.log(JSON.stringify({ total: results.length, failed: failed.length, results }, null, 2));
  process.exit(failed.length ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});