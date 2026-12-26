/**
 * Playwright verification screenshots for quality-fix PR.
 * Usage: PORT=8765 node scripts/verify-fixes.mjs [before|after]
 */
import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import fs from "node:fs";
import path from "node:path";

const tag = process.argv[2] || "after";
const PORT = Number(process.env.PORT || 8765);
const BASE = `http://127.0.0.1:${PORT}`;
const OUT = "/opt/cursor/artifacts";
fs.mkdirSync(OUT, { recursive: true });

async function run() {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ headless: true });
  const shot = async (name, page, opts) => {
    await page.screenshot({ path: path.join(OUT, `${tag}-${name}.png`), ...opts });
  };

  for (const vp of [
    { w: 1280, h: 800, s: "1280x800" },
    { w: 1920, h: 1080, s: "1920x1080" },
  ]) {
    const page = await browser.newPage({ viewport: { width: vp.w, height: vp.h } });
    await page.goto(`${BASE}/custom-systems.html`, { waitUntil: "networkidle", timeout: 60000 });
    await sleep(1500);
    await shot(`custom-systems-hero-${vp.s}`, page, { fullPage: false });
    await shot(`custom-systems-full-${vp.s}`, page, { fullPage: true });

    await page.goto(`${BASE}/index.html`, { waitUntil: "networkidle", timeout: 60000 });
    await sleep(2000);
    await page.evaluate(() => document.querySelector("#factory-resilience")?.scrollIntoView({ block: "start" }));
    await sleep(800);
    await shot(`home-factory-depth-stage-${vp.s}`, page, { fullPage: false });
    for (const n of [1, 2, 3]) {
      await page.evaluate((i) => {
        const el = document.querySelector(".factory__depth");
        if (!el) return;
        const h = el.offsetHeight;
        window.scrollTo({ top: el.offsetTop + (h * i) / 4, behavior: "instant" });
      }, n);
      await sleep(700);
      await shot(`home-scroll-flythrough-pos${n}-${vp.s}`, page, { fullPage: false });
    }
    await page.evaluate(() => document.querySelector(".ring-stage--apps")?.scrollIntoView({ block: "center" }));
    await sleep(2000);
    await shot(`home-apps-ring-stage-${vp.s}`, page, { fullPage: false });
    await page.locator(".apps__ring a.ring-card").nth(2).click({ force: true });
    await sleep(900);
    await shot(`home-apps-ring-side-click-${vp.s}`, page, { fullPage: false });
    await page.evaluate(() => document.querySelector(".ring-stage--agents")?.scrollIntoView({ block: "center" }));
    await sleep(2500);
    await shot(`home-agents-ring-stage-${vp.s}`, page, { fullPage: false });
    const agentCard = page.locator(".agents__ring a.ring-card").nth(3);
    if (await agentCard.count()) {
      await agentCard.click({ force: true });
      await sleep(900);
      await shot(`home-agents-ring-side-click-${vp.s}`, page, { fullPage: false });
    }
    await page.evaluate(() => document.querySelector(".mesh__globe")?.scrollIntoView({ block: "center" }));
    await sleep(2500);
    await shot(`home-globe-${vp.s}`, page, { fullPage: false });
    await page.close();
  }

  const rm = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
  await rm.goto(`${BASE}/index.html?reduced=1`, { waitUntil: "networkidle" });
  await sleep(1500);
  await rm.evaluate(() => document.querySelector(".mesh__globe")?.scrollIntoView({ block: "center" }));
  await sleep(500);
  await shot("home-globe-reduced-motion-1280x800", rm, { fullPage: false });
  await rm.goto(`${BASE}/custom-systems.html?reduced=1`, { waitUntil: "networkidle" });
  await sleep(800);
  await shot("custom-systems-reduced-motion-1280x800", rm, { fullPage: true });
  await browser.close();

  if (tag === "after") {
    const rec = await chromium.launch({ headless: true });
    const ctx = await rec.newContext({
      viewport: { width: 1280, height: 800 },
      recordVideo: { dir: OUT, size: { width: 1280, height: 800 } },
    });
    const p = await ctx.newPage();
    await p.goto(`${BASE}/index.html`, { waitUntil: "networkidle" });
    await p.evaluate(() => document.querySelector(".mesh__globe")?.scrollIntoView({ block: "center" }));
    await sleep(6500);
    const v = p.video();
    await ctx.close();
    await rec.close();
    if (v) {
      const dest = path.join(OUT, "after-globe-traffic.webm");
      fs.renameSync(await v.path(), dest);
      console.log("wrote", dest);
    }
  }
}

async function main() {
  const proc = spawn("python3", ["-m", "http.server", String(PORT)], { cwd: process.cwd(), stdio: "ignore" });
  await sleep(800);
  try {
    await run();
  } finally {
    proc.kill("SIGTERM");
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});