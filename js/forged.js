/**
 * FORGED HUD runtime: shared motion and interaction layer for every ForgeFront page.
 * Vanilla ES module. Heavy canvas/WebGL effects load on demand from ./fx/islands.js.
 * Every effect has a still fallback under prefers-reduced-motion (or ?reduced=1).
 */
const root = document.documentElement;
const qs = new URLSearchParams(location.search);
const REDUCE = qs.get("reduced") === "1" || matchMedia("(prefers-reduced-motion: reduce)").matches;
const FINE = matchMedia("(hover: hover) and (pointer: fine)").matches;
root.classList.add("js");
if (REDUCE) root.classList.add("ff-reduce");

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------- atmosphere layers ---------- */
function atmosphere() {
  const add = (cls) => { if (!$("." + cls)) { const d = document.createElement("div"); d.className = cls; d.setAttribute("aria-hidden", "true"); document.body.prepend(d); return d; } return $("." + cls); };
  add("ff-bp");
  if (!REDUCE) add("ff-grain");
  const prog = add("ff-progress");
  const spot = FINE && !REDUCE ? add("ff-spot") : null;
  let tx = innerWidth * 0.6, ty = innerHeight * 0.3, x = tx, y = ty;
  if (spot) {
    addEventListener("pointermove", (e) => { tx = e.clientX; ty = e.clientY; }, { passive: true });
    const tick = () => {
      x = lerp(x, tx, 0.12); y = lerp(y, ty, 0.12);
      spot.style.setProperty("--sx", x.toFixed(1) + "px"); spot.style.setProperty("--sy", y.toFixed(1) + "px");
      root.style.setProperty("--mx", ((x / innerWidth) * 100).toFixed(2) + "%"); root.style.setProperty("--my", ((y / innerHeight) * 100).toFixed(2) + "%");
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  const onScroll = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    prog.style.setProperty("--p", (scrollY / max).toFixed(4));
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
}

/* ---------- nav chrome: shrink + hide on scroll down ---------- */
function navChrome() {
  const nav = $(".ffx-nav"); if (!nav) return;
  let last = scrollY;
  addEventListener("scroll", () => {
    const y = scrollY;
    nav.classList.toggle("is-scrolled", y > 24);
    if (!nav.classList.contains("is-open")) nav.classList.toggle("is-hidden", y > 480 && y > last + 2);
    if (y < last - 2) nav.classList.remove("is-hidden");
    last = y;
  }, { passive: true });
}

/* ---------- split text: words rise out of masked lines ---------- */
function splitText(el) {
  if (el.dataset.splitDone) return;
  el.dataset.splitDone = "1";
  const label = el.textContent.replace(/\s+/g, " ").trim();
  let i = 0;
  const walk = (node) => {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === 3) {
        const parts = child.nodeValue.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        for (const p of parts) {
          if (!p) continue;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(" ")); continue; }
          const w = document.createElement("span"); w.className = "w"; w.setAttribute("aria-hidden", "true");
          const s = document.createElement("span"); s.style.setProperty("--i", String(i++)); s.textContent = p;
          w.appendChild(s); frag.appendChild(w);
        }
        child.replaceWith(frag);
      } else if (child.nodeType === 1 && child.tagName !== "BR") walk(child);
    }
  };
  walk(el);
  el.classList.add("split");
  el.setAttribute("aria-label", label);
}

/* ---------- text scramble (decode effect for labels and numerics) ---------- */
const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%/<>";
function scramble(el) {
  if (REDUCE || el.dataset.scrambling) return;
  const final = el.dataset.final || el.textContent; el.dataset.final = final; el.dataset.scrambling = "1";
  const len = final.length; let f = 0; const total = Math.min(28, 10 + len);
  const step = () => {
    let out = "";
    for (let i = 0; i < len; i++) {
      const ch = final[i];
      if (ch === " " || f / total > i / len + 0.15) out += ch; else out += GLYPHS[(Math.random() * GLYPHS.length) | 0];
    }
    el.textContent = out;
    if (++f <= total) requestAnimationFrame(step); else { el.textContent = final; delete el.dataset.scrambling; }
  };
  step();
}

/* ---------- count-up ---------- */
function countUp(el) {
  const to = parseFloat(el.dataset.count); const dec = (el.dataset.count.split(".")[1] || "").length;
  if (REDUCE || isNaN(to)) { el.textContent = el.dataset.count; return; }
  const t0 = performance.now(), dur = 1400;
  const tick = (t) => { const p = clamp((t - t0) / dur, 0, 1); const e = 1 - Math.pow(1 - p, 4); el.textContent = (to * e).toFixed(dec); if (p < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}

/* ---------- in-view orchestration ---------- */
function reveals() {
  $$("[data-split]").forEach(splitText);
  const els = $$("[data-reveal],[data-mask],[data-split],[data-draw],[data-count],[data-scramble-in]");
  if (REDUCE || !("IntersectionObserver" in window)) { els.forEach((e) => { e.classList.add("is-in"); if (e.dataset.count) e.textContent = e.dataset.count; }); return; }
  const proxyOf = new WeakMap();
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      const masks = proxyOf.get(en.target); io.unobserve(en.target);
      if (masks) { masks.forEach((m) => m.classList.add("is-in")); if (!en.target.matches("[data-reveal],[data-split],[data-draw],[data-count],[data-scramble-in]")) continue; }
      const el = en.target; el.classList.add("is-in");
      if (el.dataset.count) countUp(el);
      if (el.hasAttribute("data-scramble-in")) scramble(el);
    }
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.01 });
  // A fully clipped element (clip-path: inset(100%)) never reports as intersecting, so masks are observed through their parent box.
  els.forEach((e) => {
    if (!e.hasAttribute("data-mask")) { io.observe(e); return; }
    const host = e.parentElement; const list = proxyOf.get(host);
    if (list) { list.push(e); return; }
    proxyOf.set(host, [e]); io.observe(host);
  });
  $$("[data-scramble]").forEach((el) => { const host = el.closest("a,button") || el; host.addEventListener("pointerenter", () => scramble(el)); });
}

/* ---------- magnetic controls ---------- */
function magnetic() {
  if (!FINE || REDUCE) return;
  $$("[data-magnetic]").forEach((el) => {
    const k = parseFloat(el.dataset.magnetic) || 0.28; let raf = 0, tx = 0, ty = 0, x = 0, y = 0;
    const loop = () => { x = lerp(x, tx, 0.18); y = lerp(y, ty, 0.18); el.style.transform = "translate3d(" + x.toFixed(2) + "px," + y.toFixed(2) + "px,0)"; if (Math.abs(x - tx) + Math.abs(y - ty) > 0.05) raf = requestAnimationFrame(loop); else raf = 0; };
    el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); tx = (e.clientX - r.left - r.width / 2) * k; ty = (e.clientY - r.top - r.height / 2) * k; if (!raf) raf = requestAnimationFrame(loop); });
    el.addEventListener("pointerleave", () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(loop); });
  });
}

/* ---------- plates: pointer glow + optional holo tilt ---------- */
function plates() {
  if (!FINE) return;
  document.addEventListener("pointermove", (e) => {
    const p = e.target.closest && e.target.closest(".plate,[data-tilt]"); if (!p) return;
    const r = p.getBoundingClientRect(); const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    const inner = p.querySelector(":scope > .in") || p;
    inner.style.setProperty("--px", (px * 100).toFixed(1) + "%"); inner.style.setProperty("--py", (py * 100).toFixed(1) + "%");
    if (p.hasAttribute("data-tilt") && !REDUCE) { const m = parseFloat(p.dataset.tilt) || 6; p.style.transform = "perspective(900px) rotateX(" + ((0.5 - py) * m).toFixed(2) + "deg) rotateY(" + ((px - 0.5) * m).toFixed(2) + "deg)"; }
  }, { passive: true });
  $$("[data-tilt]").forEach((p) => p.addEventListener("pointerleave", () => { p.style.transform = ""; }));
}

/* ---------- velocity marquee ---------- */
function marquees(getVelocity) {
  $$(".vm").forEach((vm) => {
    const track = $(".vm__track", vm); if (!track) return;
    const base = parseFloat(vm.dataset.speed || "50");
    track.innerHTML += track.innerHTML; // seamless loop
    if (REDUCE) return;
    let x = 0, skew = 0, w = track.scrollWidth / 2, last = performance.now(), visible = true;
    new ResizeObserver(() => { w = track.scrollWidth / 2; }).observe(track);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(vm);
    const tick = (t) => {
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      if (visible) {
        const v = getVelocity();
        const boost = clamp(v * 0.6, -14, 14);
        const dir = boost < -0.5 ? -1 : 1;
        x -= (base * dir + base * Math.abs(boost)) * dt;
        if (x <= -w) x += w; if (x > 0) x -= w;
        skew = lerp(skew, clamp(-boost * 0.9, -9, 9), 0.1);
        track.style.transform = "translate3d(" + x.toFixed(2) + "px,0,0) skewX(" + skew.toFixed(2) + "deg)";
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

/* ---------- radial orbit quick menu ---------- */
const ICONS = {
  scope: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 6h16v12H4z"/><path d="M4 7l8 6 8-6"/></svg>',
  titan: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/></svg>',
  mesh: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c3 3 3 14 0 17M12 3.5c-3 3-3 14 0 17"/></svg>',
  academy: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/></svg>',
  apps: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3.5" y="3.5" width="7" height="7"/><rect x="13.5" y="3.5" width="7" height="7"/><rect x="3.5" y="13.5" width="7" height="7"/><rect x="13.5" y="13.5" width="7" height="7"/></svg>',
  up: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
};
function orbit() {
  if ($(".orbit") || document.body.dataset.orbit === "off") return;
  const base = document.body.dataset.base || "";
  const items = [
    { k: "scope", label: "Request Scope", href: "mailto:justin.evans4040@gmail.com?subject=" + encodeURIComponent("Request Scope") },
    { k: "titan", label: "TITAN", href: base + "titan.html" },
    { k: "mesh", label: "Athere Mesh", href: base + "athere-mesh.html" },
    { k: "academy", label: "ForgeFront Academy", href: base + "learning-suite.html" },
    { k: "apps", label: "All apps", href: base + "products.html" },
    { k: "up", label: "Back to top", href: "#top" },
  ];
  const wrap = document.createElement("nav");
  wrap.className = "orbit"; wrap.setAttribute("aria-label", "Quick actions");
  const R = innerWidth < 760 ? 92 : 104; const a0 = 180, a1 = 270; // fan up-left from the corner
  wrap.innerHTML = '<span class="orbit__ring" aria-hidden="true"></span>' + items.map((it, i) => {
    const a = ((a0 + (a1 - a0) * (i / (items.length - 1))) * Math.PI) / 180;
    return '<a class="orbit__item" href="' + it.href + '" style="--i:' + i + ";--x:" + (Math.cos(a) * R).toFixed(1) + "px;--y:" + (Math.sin(a) * R).toFixed(1) + 'px" tabindex="-1">' + ICONS[it.k] + "<span>" + it.label + "</span></a>";
  }).join("") + '<button class="orbit__hub" type="button" aria-expanded="false" aria-label="Open quick actions"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 4v16M4 12h16"/></svg></button>';
  document.body.appendChild(wrap);
  const hub = $(".orbit__hub", wrap);
  const set = (open) => { wrap.classList.toggle("is-open", open); hub.setAttribute("aria-expanded", String(open)); $$(".orbit__item", wrap).forEach((a) => (a.tabIndex = open ? 0 : -1)); };
  hub.addEventListener("click", () => set(!wrap.classList.contains("is-open")));
  document.addEventListener("click", (e) => { if (!wrap.contains(e.target)) set(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
  $$(".orbit__item", wrap).forEach((a) => a.addEventListener("click", () => set(false)));
}

/* ---------- preloader: counted boot sequence, once per session ---------- */
function preloader() {
  const pre = $(".pre"); if (!pre) return Promise.resolve();
  let seen = false; try { seen = sessionStorage.getItem("ff_boot") === "1"; } catch (e) {}
  if (seen || REDUCE) { pre.remove(); return Promise.resolve(); }
  const num = $(".pre__num b", pre), bar = $(".pre__bar", pre), log = $(".pre__log", pre);
  const lines = (pre.dataset.log || "").split("|").filter(Boolean);
  return new Promise((res) => {
    const t0 = performance.now(), dur = 1500;
    const tick = (t) => {
      const p = clamp((t - t0) / dur, 0, 1); const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      num.textContent = String(Math.round(e * 100)).padStart(3, "0"); bar.style.setProperty("--p", e.toFixed(3));
      const li = Math.min(lines.length - 1, Math.floor(e * lines.length)); if (log && lines[li] && log.dataset.i !== String(li)) { log.dataset.i = String(li); log.innerHTML = lines.slice(Math.max(0, li - 1), li + 1).map((l) => "<div>" + l + "</div>").join(""); }
      if (p < 1) requestAnimationFrame(tick); else { try { sessionStorage.setItem("ff_boot", "1"); } catch (e2) {} pre.classList.add("is-done"); setTimeout(() => { pre.remove(); }, 1100); res(); }
    };
    requestAnimationFrame(tick);
  });
}

/* ---------- smooth scroll (Lenis) ---------- */
let lenis = null; let velocity = 0; let lastY = scrollY, lastT = performance.now();
function trackVelocity() {
  const tick = (t) => { const dy = scrollY - lastY, dt = Math.max(1, t - lastT); velocity = lerp(velocity, (dy / dt) * 16, 0.2); lastY = scrollY; lastT = t; requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
async function smooth() {
  if (REDUCE || !FINE || navigator.webdriver || document.body.dataset.smooth === "off") return;
  try {
    const { default: Lenis } = await import("./vendor/lenis.mjs");
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, anchors: { offset: -84 } });
    lenis.on("scroll", () => {
      window.dispatchEvent(new Event("scroll"));
    });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    window.ForgeFrontLenis = lenis;
  } catch (e) { /* native scroll is fine */ }
}

/* ---------- islands (canvas / WebGL effects) ---------- */

/* Image trail autopilot: when the visitor is not steering, a slow toolpath sweeps the field so the trail is never an empty box. */
function trailPilot() {
  if (REDUCE) return;
  document.querySelectorAll(".trail").forEach((box) => {
    let user = false, seen = false, t = Math.random() * 10;
    box.addEventListener("pointerenter", (e) => { if (e.isTrusted) user = true; });
    box.addEventListener("pointerleave", (e) => { if (e.isTrusted) user = false; });
    new IntersectionObserver(([en]) => { seen = en.isIntersecting; }, { threshold: 0.2 }).observe(box);
    setInterval(() => {
      if (!seen || user || document.hidden) return;
      const target = box.querySelector(".island-host") || box;
      const r = box.getBoundingClientRect();
      t += 0.055;
      const x = r.left + r.width * (0.5 + 0.38 * Math.sin(t * 1.0));
      const y = r.top + r.height * (0.45 + 0.3 * Math.sin(t * 1.7 + 0.6));
      target.dispatchEvent(new PointerEvent("pointermove", { clientX: x, clientY: y, bubbles: true }));
    }, 45);
  });
}

function islands() {
  const els = $$("[data-island]"); const metal = $$("[data-metal]");
  if (!els.length && !metal.length) return;
  let mod = null; const load = () => (mod ||= import("./fx/islands.js"));
  const proxyOf = new WeakMap();
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) if (en.isIntersecting) { io.unobserve(en.target); load().then((m) => m.mount(en.target)); }
  }, { rootMargin: "600px 0px" });
  const eagerRing = (e) => e.dataset.island === "Carousel3D" && (!!e.closest("[data-ring-readout]") || !!e.closest(".apps__ring"));
  const eagerDepth = (e) => e.dataset.island === "ScrollDepth" && !!e.closest(".depth-stage");
  const eagerGlobe =
    (e) => e.dataset.island === "DotGlobe" && (!!e.closest(".mesh__globe") || !!e.closest(".mesh-hero-globe"));
  const eagerHeroFx = (e) => (e.dataset.island === "FlowField" || e.dataset.island === "ToolpathSparks") && !!e.closest(".hero, .factory .toolpath, .cta, .cs-hero__fx, .armory-hero__fx");
  // A fully clipped element (clip-path: inset(100%)) never reports as intersecting, so masks are observed through a zero-cost proxy box.
  els.forEach((e) => {
    if (eagerRing(e) || eagerDepth(e) || eagerGlobe(e) || eagerHeroFx(e)) {
      load().then((m) => Promise.resolve(m.mount(e)).then(() => {
        if (eagerRing(e)) e.closest("[data-ring-readout]")?.dispatchEvent(new CustomEvent("ring:active", { detail: { index: 0 }, bubbles: true }));
        if (eagerGlobe(e) && e.closest(".mesh-hero-globe")) e.closest(".mesh-hero-compose")?.classList.add("has-globe");
      }).catch((err) => console.warn("[forged] eager island failed", e.dataset.island, err)));
      return;
    }
    if (!e.hasAttribute("data-mask")) { io.observe(e); return; }
    const p = document.createElement("span"); p.className = "mask-proxy"; p.setAttribute("aria-hidden", "true");
    e.parentNode.insertBefore(p, e); proxyOf.set(p, e);
    const sync = () => { const r = e.getBoundingClientRect(), pr = e.parentNode.getBoundingClientRect(); p.style.cssText = "position:absolute;pointer-events:none;left:" + (r.left - pr.left) + "px;top:" + (r.top - pr.top) + "px;width:" + r.width + "px;height:" + r.height + "px"; };
    if (getComputedStyle(e.parentNode).position === "static") e.parentNode.style.position = "relative";
    sync(); io.observe(p);
  });
  if (metal.length && !REDUCE) {
    const go = () => load().then((m) => m.skinMetal());
    "requestIdleCallback" in window ? requestIdleCallback(go, { timeout: 2500 }) : setTimeout(go, 1200);
  }
}

/* Ring cards open on click. The carousel island preventDefaults card clicks
   and only opens the front card; a direct click on any card opens its page.
   Drags (pointer moved > 6px) still rotate the ring and never navigate. */
const RING_COMMERCE = {
  "speakeasy.html": { status: "LIVE · Store + APK", commerce: "Microsoft Store · Android APK $9.99" },
  "python-pal.html": { status: "LIVE · Store + APK", commerce: "Microsoft Store · Android APK $9.99" },
  "toms-internet-guide.html": { status: "LIVE · Store + APK", commerce: "Microsoft Store · Android APK $5.99" },
  "rack-runner.html": { status: "LIVE · Store + APK", commerce: "Microsoft Store · Android APK $24.99" },
  "terminal-forge.html": { status: "ACADEMY · LAB", commerce: "Request Scope · Store in progress" },
  "wake-engine-omega.html": { status: "WINDOWS · STUDIO", commerce: "Request Scope" },
  "custom-systems.html": { status: "BUILD · CUSTOM", commerce: "Request Scope" },
  "learning-suite.html": { status: "ACADEMY · TRACKS", commerce: "Open catalog" },
  "titan.html": { status: "PLATFORM · LIVE", commerce: "Explore TITAN" },
  "athere-mesh.html": { status: "PLATFORM · LIVE", commerce: "Explore Athere Mesh" },
  "apex-suite.html": { status: "DESKTOP · SUITE", commerce: "Eight apps on your PC" },
  "odin-lineforge.html": { status: "ANALYTICS · ODIN", commerce: "Product page" }
};

function ringCommerceFor(href) {
  const path = (href || "").replace(/^\//, "").split("#")[0];
  return RING_COMMERCE[path] || { status: "CATALOG · READY", commerce: "Open product page" };
}

function ringFillFromItem(stage, item, href) {
  const set = (sel, v) => { const el = $(sel, stage); if (el) el.textContent = v; };
  set(".ring-stage__pn", item.pn || "—");
  set(".ring-stage__tag", item.tag || "—");
  set(".ring-stage__title", item.title || "—");
  set(".ring-stage__blurb", item.blurb || "—");
  const link = $(".ring-stage__link", stage);
  const h = href || item.href || "#";
  const isAgent = String(h).startsWith("#agent-");
  if (link) {
    link.href = h;
    link.textContent = isAgent ? "Open record" : "Open";
    if (!isAgent && /^https?:/.test(h)) { link.target = "_blank"; link.rel = "noopener"; } else { link.removeAttribute("target"); link.removeAttribute("rel"); }
  }
  if (isAgent) {
    set(".ring-stage__status", "STATUS · TITAN FLEET");
    set(".ring-stage__commerce", "MODAL · " + String(item.tag || "RECORD").toUpperCase());
  } else {
    const meta = ringCommerceFor(h);
    set(".ring-stage__status", "STATUS · " + meta.status);
    set(".ring-stage__commerce", meta.commerce);
  }
}

function ringReadouts() {
  const bind = (stage) => {
    if (stage.dataset.ringBound) return;
    stage.dataset.ringBound = "1";
    const host = stage.querySelector("[data-island]");
    if (host?.getAttribute("data-props")) {
      try {
        const items = JSON.parse(host.getAttribute("data-props")).items;
        if (items?.[0]) ringFillFromItem(stage, items[0]);
      } catch (_) {}
    }
    const fill = () => {
      const region = stage.querySelector('[role="region"][aria-roledescription="carousel"]');
      if (!region) return;
      const slots = region.querySelectorAll(":scope > div > div");
      let active = -1;
      slots.forEach((slot, i) => { if (slot.getAttribute("aria-hidden") === "false") active = i; });
      if (active < 0) return;
      const card = slots[active].querySelector(".ring-card");
      if (!card) return;
      const href = card.getAttribute("href") || "#";
      const isAgent = href.startsWith("#agent-");
      ringFillFromItem(stage, {
        pn: $(".ring-card__pn", card)?.textContent?.trim(),
        tag: $(".ring-card__tag", card)?.textContent?.trim(),
        title: $(".ring-card__title", card)?.textContent?.trim(),
        blurb: $(".ring-card__blurb", card)?.textContent?.trim(),
      }, href);
    };
    stage.addEventListener("ring:active", fill);
    stage.addEventListener("click", (e) => {
      const a = e.target.closest && e.target.closest(".ring-stage__link[href^='#agent-']");
      if (!a) return;
      e.preventDefault();
      const region = stage.querySelector('[role="region"][aria-roledescription="carousel"]');
      const card = region && Array.from(region.querySelectorAll(".ring-card")).find((c) => c.getAttribute("href") === a.getAttribute("href"));
      card?.click();
    });
    const mo = new MutationObserver(fill);
    mo.observe(stage, { subtree: true, attributes: true, attributeFilter: ["aria-hidden", "class"] });
    if (host) mo.observe(host, { attributes: true, attributeFilter: ["class"] });
    const waitHost = () => {
      if (host?.classList.contains("is-live")) { fill(); return; }
      requestAnimationFrame(waitHost);
    };
    if (host) requestAnimationFrame(waitHost);
    fill();
  };
  $$("[data-ring-readout]").forEach(bind);
}

function ringOpen() {
  const style = document.createElement("style");
  style.textContent = ".ring-card{cursor:pointer}";
  document.head.appendChild(style);
  let down = null;
  document.addEventListener("pointerdown", (e) => { down = { x: e.clientX, y: e.clientY }; }, true);
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a.ring-card[href]");
    if (!a) return;
    if ((a.getAttribute("href") || "").startsWith("#agent-")) return; /* fleet handler opens the modal */
    if (e.detail !== 0 && down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) return;
    const slot = a.parentElement;
    if (slot && slot.getAttribute("aria-hidden") === "true") {
      e.preventDefault();
      e.stopPropagation();
      slot.click();
      return;
    }
    e.preventDefault(); e.stopPropagation();
    location.href = a.href;
  }, true);
}

/* ---------- modal used by fleet, clusters and catalog ---------- */
const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[c]));
let modalEl = null, lastFocus = null, modalList = null, modalIdx = 0;
function ensureModal() {
  if (modalEl) return modalEl;
  modalEl = document.createElement("div");
  modalEl.className = "fx-modal"; modalEl.setAttribute("role", "dialog"); modalEl.setAttribute("aria-modal", "true"); modalEl.setAttribute("aria-labelledby", "fx-title"); modalEl.setAttribute("data-lenis-prevent", "");
  modalEl.innerHTML = '<div class="fx-modal__dlg" data-lenis-prevent><button class="fx-modal__close" type="button" aria-label="Close"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 5l14 14M19 5L5 19"/></svg></button><header class="fx-modal__head"></header><div class="fx-modal__body" data-lenis-prevent></div></div>';
  document.body.appendChild(modalEl);
  $(".fx-modal__close", modalEl).addEventListener("click", closeModal);
  modalEl.addEventListener("click", (e) => { if (e.target === modalEl) closeModal(); });
  document.addEventListener("keydown", (e) => {
    if (!modalEl.classList.contains("is-open")) return;
    if (e.key === "Escape") closeModal();
    if (e.key === "ArrowRight" && modalList) step(1);
    if (e.key === "ArrowLeft" && modalList) step(-1);
    if (e.key === "Tab") { const f = $$("a[href],button:not([disabled])", modalEl); if (!f.length) return; const first = f[0], last = f[f.length - 1]; if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); } else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); } }
  });
  return modalEl;
}
function step(d) { if (!modalList) return; modalIdx = (modalIdx + d + modalList.length) % modalList.length; fill(modalList[modalIdx]); }
function fill(m) {
  const head = $(".fx-modal__head", modalEl), body = $(".fx-modal__body", modalEl);
  head.dataset.mono = m.mono || "";
  head.innerHTML = '<div class="fx-modal__kick">' + (m.kicker || []).map((k, i) => '<span class="tag' + (i === 0 ? " tag--or" : "") + '">' + esc(k) + "</span>").join("") + "</div>" +
    '<h2 class="fx-modal__title" id="fx-title">' + esc(m.title) + "</h2>" + (m.role ? '<p class="fx-modal__role">' + esc(m.role) + "</p>" : "") +
    (m.chips && m.chips.length ? '<div class="fx-modal__chips">' + m.chips.map((c) => '<span class="tol"><span>' + esc(c[0]) + "</span><span>" + esc(c[1]) + "</span></span>").join("") + "</div>" : "");
  const jobs = (m.jobs || []).map((j, i) => '<li><span class="n">' + String(i + 1).padStart(2, "0") + "</span><b>" + esc(j[0]) + "</b><span>" + esc(j[1]) + "</span></li>").join("");
  const side = (m.side || []).map((s) => '<div class="fx-box' + (s.warn ? " fx-box--warn" : "") + '"><h4>' + esc(s.h) + "</h4>" + (s.chain ? '<p class="fx-chain">' + s.chain.split("→").map((x) => esc(x.trim())).join(" <b>→</b> ") + "</p>" : "<p>" + esc(s.text) + "</p>") + "</div>").join("");
  const nav = modalList && modalList.length > 1 ? '<div class="fx-modal__nav"><button class="btn btn--sm btn--ghost" type="button" data-step="-1">← Prev</button><span class="mono" style="font-size:11px;color:var(--dim)">' + String(modalIdx + 1).padStart(2, "0") + " / " + String(modalList.length).padStart(2, "0") + '</span><button class="btn btn--sm btn--ghost" type="button" data-step="1">Next →</button></div>' : "<span></span>";
  body.innerHTML = '<div><p class="fx-modal__pitch">' + esc(m.pitch) + "</p>" + (jobs ? "<h4>" + esc(m.jobsHeading || "Responsibilities") + '</h4><ul class="fx-jobs">' + jobs + "</ul>" : "") + "</div>" +
    '<div class="fx-side">' + side + "</div>" +
    '<div class="fx-modal__foot">' + nav + '<div class="btn-row">' + (m.links || []).map((l) => '<a class="btn btn--sm btn--ghost" href="' + esc(l.href) + '">' + esc(l.label) + "</a>").join("") +
    (m.scope ? '<a class="btn btn--sm btn--pri" href="mailto:justin.evans4040@gmail.com?subject=' + encodeURIComponent("Request Scope: " + m.scope) + '">Request Scope <i class="arr"></i></a>' : "") + "</div></div>";
  $$("[data-step]", body).forEach((b) => b.addEventListener("click", () => step(parseInt(b.dataset.step, 10))));
  body.scrollTop = 0;
}
function openModal(m, list, idx) {
  ensureModal(); lastFocus = document.activeElement; modalList = list || null; modalIdx = idx || 0;
  fill(m); modalEl.classList.add("is-open"); document.body.style.overflow = "hidden"; if (lenis) lenis.stop();
  setTimeout(() => $(".fx-modal__close", modalEl).focus(), 30);
}
function closeModal() {
  if (!modalEl) return; modalEl.classList.remove("is-open"); document.body.style.overflow = ""; if (lenis) lenis.start();
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}
window.FFModal = { open: openModal, close: closeModal, esc };

/* ---------- x-ray spotlight: a lens reveals the drawing under the image ---------- */
function xray() {
  $$("[data-xray]").forEach((fig) => {
    let tx = 0.68, ty = 0.42, x = tx, y = ty, last = performance.now(), hover = false, visible = false;
    const set = () => { fig.style.setProperty("--rx", (x * 100).toFixed(2) + "%"); fig.style.setProperty("--ry", (y * 100).toFixed(2) + "%"); };
    set();
    if (REDUCE) return;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(fig);
    fig.addEventListener("pointermove", (e) => { const r = fig.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; hover = true; last = performance.now(); });
    fig.addEventListener("pointerleave", () => { hover = false; });
    const tick = (t) => {
      if (visible) {
        if (!hover && t - last > 1200) { const k = t / 1000; tx = 0.5 + Math.cos(k * 0.45) * 0.28; ty = 0.48 + Math.sin(k * 0.7) * 0.2; }
        x = lerp(x, tx, 0.1); y = lerp(y, ty, 0.1); set();
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

/* ---------- legacy pages: adopt the system's motion on existing markup ---------- */
function legacyAdapter() {
  if (!document.body.classList.contains("ff-legacy")) return;
  $$("main img, header img, section img").forEach((img) => {
    if (img.closest(".ffx-nav,.ffx-foot,.duo,a.ffx-brand") || img.width < 90 && img.naturalWidth && img.naturalWidth < 90) return;
    const src = img.getAttribute("src") || ""; if (/wake-emblem|animated-logo/.test(src) && img.closest("footer")) return;
    img.closest("figure, .hero-art, .media, .art, .visual, .shot") ? img.closest("figure, .hero-art, .media, .art, .visual, .shot").setAttribute("data-mask", "") : img.setAttribute("data-reveal", "");
  });
  // clearNav: legacy pages whose first block sits under the fixed nav get pushed clear of it.
  requestAnimationFrame(() => {
    const nav = $(".ffx-nav"); if (!nav) return; const nh = nav.getBoundingClientRect().height || 72;
    const first = Array.from(document.body.children).find((el) => !el.matches("#ff-site-nav,.ffx-nav,.skip,script,style,.pre,.ff-bp,.ff-grain,.ff-spot,.ff-progress,.orbit,.fx-modal,canvas,[hidden]") && getComputedStyle(el).position !== "fixed" && el.getBoundingClientRect().height > 0);
    if (!first) return; const top = first.getBoundingClientRect().top + scrollY;
    const h = first.querySelector("h1,h2"); const ht = h ? h.getBoundingClientRect().top + scrollY : top;
    if (ht < nh + 24) document.body.style.paddingTop = Math.ceil(nh + 32 - Math.min(ht - top, nh)) + "px";
  });
  $$("h1").forEach((h) => { if (!h.querySelector("img,svg")) h.setAttribute("data-split", ""); });
  $$("main h2, section h2").forEach((h) => h.setAttribute("data-reveal", ""));
  $$('a[href^="mailto:"], a[href*="apps.microsoft.com"], a.btn, .btn, .cta a').forEach((a) => a.setAttribute("data-magnetic", "0.2"));
}

/* ---------- boot ---------- */
async function boot() {
  atmosphere(); navChrome(); legacyAdapter();
  trackVelocity();
  await preloader();
  reveals(); xray(); magnetic(); plates(); marquees(() => velocity); orbit(); islands(); ringOpen(); ringReadouts(); trailPilot(); smooth();
  document.dispatchEvent(new CustomEvent("forged:ready"));
}
document.addEventListener("forged:ring-stage", () => {
  import("./fx/islands.js").then((m) => {
    $$("[data-ring-readout] [data-island=\"Carousel3D\"]").forEach((el) => {
      if (!el.classList.contains("is-live")) {
        Promise.resolve(m.mount(el)).then(() => el.closest("[data-ring-readout]")?.dispatchEvent(new CustomEvent("ring:active", { detail: { index: 0 }, bubbles: true })));
      }
    });
  });
  ringReadouts();
});
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
