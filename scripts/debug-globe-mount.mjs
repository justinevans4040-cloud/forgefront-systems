import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";

const CHROME = process.env.CHROME_PATH || "/usr/local/bin/google-chrome";
const URL = process.env.DEBUG_URL || "http://127.0.0.1:8766/athere-mesh.html";
const port = 9333;
const display = 108;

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

async function connectCDP(p) {
  for (let i = 0; i < 30; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${p}/json/list`)).json();
      const t = list.find((x) => x.type === "page") || list[0];
      const ws = new WebSocket(t.webSocketDebuggerUrl);
      await new Promise((r) => ws.addEventListener("open", r));
      const cdp = new CDP(ws);
      await cdp.send("Runtime.enable");
      await cdp.send("Log.enable");
      return cdp;
    } catch {
      await sleep(300);
    }
  }
  throw new Error("CDP connect failed");
}

const xvfb = spawn("Xvfb", [`:${display}`, "-screen", "0", "1280x800x24", "-ac", "+extension", "GLX", "+render", "-noreset"], {
  stdio: "ignore",
});
await sleep(600);
const env = { ...process.env, DISPLAY: `:${display}` };
const chrome = spawn(CHROME, ["--no-sandbox", `--remote-debugging-port=${port}`, "about:blank"], { env, stdio: "ignore" });
await sleep(2000);
const cdp = await connectCDP(port);
await cdp.send("Page.addScriptToEvaluateOnNewDocument", {
  source: `const _mq=window.matchMedia.bind(window);
window.matchMedia=(q)=>{if(String(q).includes('prefers-reduced-motion'))return{matches:false,media:q,addEventListener(){},removeEventListener(){}};return _mq(q);};`,
});
await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });
await cdp.send("Page.navigate", { url: URL });
await sleep(8000);
const snap = await cdp.evaluate(`(() => {
  const g = document.querySelector('.mesh-hero-globe');
  const card = document.querySelector('.mesh-surface');
  const cs = card ? getComputedStyle(card) : null;
  return {
    classes: g?.className,
    compose: g?.closest('.mesh-hero-compose')?.className,
    canvas: !!g?.querySelector('canvas'),
    cardBorder: cs ? cs.borderWidth + ' ' + cs.borderColor : null,
    cardShadow: cs?.boxShadow,
    cardBg: cs?.backgroundColor,
  };
})()`);
console.log(JSON.stringify(snap, null, 2));
chrome.kill("SIGTERM");
xvfb.kill("SIGTERM");
process.exit(0);