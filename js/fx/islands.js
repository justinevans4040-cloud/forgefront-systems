/* ForgeFront islands — canvas/DOM effects mounted by forged.js via [data-island].
   Restored 2026-12-15: this module (and js/vendor/lenis.mjs) never made it into
   the GitHub mirror, so every island 404'd and the landing page lost its smoke.
   Implements: FluidSim, ImageTrail, ScrollDepth, Carousel3D, DotGlobe,
   ToolpathSparks, FlowField, and skinMetal() for [data-metal] buttons. */
const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches ||
  new URLSearchParams(location.search).get("reduced") === "1";
const DPR = Math.min(devicePixelRatio || 1, 2);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const esc = (v) => String(v == null ? "" : v).replace(/[&<>"]/g,
  (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function props(el) { try { return JSON.parse(el.dataset.props || "{}"); } catch { return {}; } }
function host(el, flow) {
  const h = document.createElement("div");
  h.className = "island-host";
  h.setAttribute("aria-hidden", "true");
  h.style.cssText = flow ? "position:relative" : "position:absolute;inset:0;overflow:hidden";
  el.appendChild(h);
  return h;
}
function canvasIn(h) {
  const c = document.createElement("canvas");
  c.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  h.appendChild(c);
  return c;
}
/* Run fn(t, dt) only while el is on screen; returns stop(). */
function loop(el, fn) {
  let raf = 0, seen = false, last = performance.now();
  const tick = (t) => {
    if (!seen) { raf = 0; return; }
    fn(t, Math.min(50, t - last)); last = t;
    raf = requestAnimationFrame(tick);
  };
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }, { rootMargin: "120px" }).observe(el);
  return () => { seen = false; cancelAnimationFrame(raf); };
}
function fit(c, h, scale = 1) {
  const r = h.getBoundingClientRect();
  const w = Math.max(2, Math.round(r.width * DPR * scale));
  const hh = Math.max(2, Math.round(r.height * DPR * scale));
  if (c.width !== w || c.height !== hh) { c.width = w; c.height = hh; }
  return [w, hh];
}
const hexA = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`;
};

/* ---------- FluidSim: cursor smoke / dye swooshes in the hero ---------- */
function fluidSim(el, p) {
  const h = host(el), c = canvasIn(h), ctx = c.getContext("2d");
  c.style.filter = "blur(14px) saturate(1.25)";
  c.style.transform = "scale(1.06)";
  const colors = p.colors || ["#ff5b1f", "#b8400c", "#ff8a4c", "#3a3f44"];
  const parts = [];
  let px = null, py = null, hue = 0, t = Math.random() * 100;
  const spawn = (x, y, vx, vy, big) => {
    for (let i = 0; i < (big ? 7 : 3); i++) {
      parts.push({
        x: x + (Math.random() - .5) * 26, y: y + (Math.random() - .5) * 26,
        vx: vx * .55 + (Math.random() - .5) * 1.6,
        vy: vy * .55 - .35 - Math.random() * .8,
        r: (big ? 46 : 30) + Math.random() * 55,
        life: 1, decay: .004 + Math.random() * .006,
        col: colors[(hue + (Math.random() * 2 | 0)) % colors.length],
      });
    }
    if (parts.length > 420) parts.splice(0, parts.length - 420);
  };
  const hero = el.closest("header,section") || el;
  hero.addEventListener("pointermove", (e) => {
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    if (px !== null) {
      const dx = x - px, dy = y - py, d = Math.hypot(dx, dy);
      const steps = clamp(Math.round(d / 14), 1, 8);
      for (let i = 1; i <= steps; i++)
        spawn(px + dx * i / steps, py + dy * i / steps, dx * .16, dy * .16, d > 46);
      hue++;
    }
    px = x; py = y;
  }, { passive: true });
  hero.addEventListener("pointerleave", () => { px = py = null; });
  // ambient swooshes so the hero smokes even before the cursor moves
  const ambient = (w, hh) => {
    t += .008;
    const x = w * (.5 + .42 * Math.sin(t * 1.3));
    const y = hh * (.62 + .26 * Math.sin(t * 2.1 + 1.2));
    spawn(x / DPR, y / DPR, Math.cos(t * 1.3) * 3.2, Math.sin(t * 2.1) * 1.4, false);
  };
  if (REDUCE) { const [w, hh] = fit(c, h, .5); ambient(w, hh); draw(16); return; }
  let frame = 0;
  function draw(dt) {
    const [w, hh] = fit(c, h, .5);
    ctx.clearRect(0, 0, w, hh);
    ctx.globalCompositeOperation = "lighter";
    const k = dt / 16.7;
    for (let i = parts.length - 1; i >= 0; i--) {
      const q = parts[i];
      q.life -= q.decay * k;
      if (q.life <= 0) { parts.splice(i, 1); continue; }
      // curl-ish swirl: swoosh, don't just drift
      const sw = Math.sin((q.x + q.y) * .008 + t * 2) * .05;
      q.vx += sw * k; q.vy -= .012 * k;
      q.vx *= .965; q.vy *= .972;
      q.x += q.vx * k; q.y += q.vy * k; q.r += .55 * k;
      const g = ctx.createRadialGradient(q.x * DPR * .5, q.y * DPR * .5, 0,
        q.x * DPR * .5, q.y * DPR * .5, q.r * DPR * .5);
      const a = .16 * q.life * (p.intensity ? p.intensity / .22 : 1);
      g.addColorStop(0, hexA(q.col, a));
      g.addColorStop(.55, hexA(q.col, a * .45));
      g.addColorStop(1, hexA(q.col, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(q.x * DPR * .5, q.y * DPR * .5, q.r * DPR * .5, 0, 7);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
  }
  loop(el, (now, dt) => {
    const [w, hh] = fit(c, h, .5);
    if (++frame % 3 === 0) ambient(w, hh);
    draw(dt);
  });
}

/* ---------- FlowField: hairline coolant trails (CTA bands) ---------- */
function flowField(el, p) {
  const h = host(el), c = canvasIn(h), ctx = c.getContext("2d");
  const N = Math.min(p.count || 600, 700);
  let pts = [], W = 0, H = 0;
  const seed = () => {
    pts = Array.from({ length: N }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      a: Math.random() < (p.accentRatio || .03), life: Math.random() * 220,
    }));
  };
  const draw = (t) => {
    const [w, hh] = fit(c, h);
    if (w !== W || hh !== H) { W = w; H = hh; ctx.fillStyle = p.background || "#0a0b0c"; ctx.fillRect(0, 0, W, H); seed(); }
    ctx.fillStyle = "rgba(10,11,12,.055)"; ctx.fillRect(0, 0, W, H);
    ctx.lineWidth = DPR;
    for (const q of pts) {
      const ang = (Math.sin(q.x * .0016 / DPR + t * .00022) +
                   Math.cos(q.y * .0021 / DPR - t * .00017)) * 1.9;
      const nx = q.x + Math.cos(ang) * 2.1 * DPR, ny = q.y + Math.sin(ang) * 2.1 * DPR;
      ctx.strokeStyle = q.a ? (p.accent || "rgba(255,91,31,.8)") : (p.color || "rgba(183,190,196,.22)");
      ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(nx, ny); ctx.stroke();
      q.x = nx; q.y = ny;
      if (--q.life < 0 || q.x < 0 || q.x > W || q.y < 0 || q.y > H) {
        q.x = Math.random() * W; q.y = Math.random() * H; q.life = 120 + Math.random() * 220;
      }
    }
  };
  if (REDUCE) { draw(0); return; }
  loop(el, (t) => draw(t));
}

/* ---------- DotGlobe: dotted sphere, Las Vegas marker, drag to spin ---------- */
function dotGlobe(el, p) {
  const h = host(el), c = canvasIn(h), ctx = c.getContext("2d");
  const N = p.dotCount || 2800, pts = [];
  const GA = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = GA * i;
    pts.push([Math.cos(th) * r, y, Math.sin(th) * r]);
  }
  const markers = (p.markers || []).map((m) => {
    const la = m.lat * Math.PI / 180, lo = m.lon * Math.PI / 180;
    return { v: [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)], label: m.label };
  });
  let rot = 2.1, tilt = .32, drag = null, vel = (p.autoRotate || 7) * .00004;
  el.addEventListener("pointerdown", (e) => { drag = [e.clientX, e.clientY]; el.setPointerCapture(e.pointerId); });
  el.addEventListener("pointermove", (e) => {
    if (!drag) return;
    rot += (e.clientX - drag[0]) * .006;
    tilt = clamp(tilt + (e.clientY - drag[1]) * .004, -.9, .9);
    drag = [e.clientX, e.clientY];
  });
  const end = () => { drag = null; };
  el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
  const draw = () => {
    const [w, hh] = fit(c, h);
    ctx.clearRect(0, 0, w, hh);
    const cx = w / 2, cy = hh / 2, R = Math.min(w, hh) * .44;
    const cr = Math.cos(rot), sr = Math.sin(rot), ct = Math.cos(tilt), st = Math.sin(tilt);
    const proj = ([x, y, z]) => {
      const X = x * cr + z * sr, Z = -x * sr + z * cr;
      const Y = y * ct - Z * st, Z2 = y * st + Z * ct;
      return [cx + X * R, cy - Y * R, Z2];
    };
    ctx.strokeStyle = "rgba(205,214,222,.14)"; ctx.lineWidth = DPR;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
    for (const q of pts) {
      const [x, y, z] = proj(q);
      if (z < -.12) continue;
      ctx.fillStyle = hexA(p.color || "#a7aeb3", .18 + .62 * (z + 1) / 2);
      ctx.beginPath(); ctx.arc(x, y, DPR * (0.9 + z * .7), 0, 7); ctx.fill();
    }
    for (const m of markers) {
      const [x, y, z] = proj(m.v);
      if (z < 0) continue;
      ctx.fillStyle = p.accent || "#ff5b1f";
      ctx.beginPath(); ctx.arc(x, y, 4 * DPR, 0, 7); ctx.fill();
      ctx.strokeStyle = hexA(p.accent || "#ff5b1f", .65);
      ctx.beginPath(); ctx.arc(x, y, 10 * DPR, 0, 7); ctx.stroke();
      if (p.showLabels && m.label) {
        ctx.font = `600 ${11 * DPR}px "Chakra Petch",sans-serif`;
        ctx.fillStyle = "#e8e4dc";
        ctx.fillText(m.label, x + 16 * DPR, y + 4 * DPR);
      }
    }
  };
  if (REDUCE) { draw(); return; }
  loop(el, (t, dt) => { if (!drag) rot += vel * dt; draw(); });
}

/* ---------- ToolpathSparks: cutter travels the path, throws hot chips ---------- */
function toolpath(el, p) {
  const h = host(el);
  const [vw, vh] = p.viewBox || [920, 270];
  h.innerHTML = `<svg viewBox="0 0 ${vw} ${vh}" preserveAspectRatio="none"
    style="position:absolute;inset:0;width:100%;height:100%">
    <path d="${esc(p.d)}" fill="none" stroke="${esc(p.pathColor || "rgba(205,214,222,.22)")}" stroke-width="1.5"/>
    <path class="tp-cut" d="${esc(p.d)}" fill="none" stroke="${esc(p.cutColor || "#ff5b1f")}" stroke-width="2.5"/>
    <circle class="tp-tool" r="7" fill="none" stroke="${esc(p.sparkColor || "#ff8a4c")}" stroke-width="2"/>
    <circle class="tp-core" r="2.4" fill="#fff"/></svg>`;
  const cut = h.querySelector(".tp-cut"), tool = h.querySelector(".tp-tool"), core = h.querySelector(".tp-core");
  const c = canvasIn(h), ctx = c.getContext("2d");
  const L = cut.getTotalLength(), dur = p.duration || 9000;
  cut.style.strokeDasharray = L;
  const sparks = [];
  const draw = (t) => {
    const prog = REDUCE ? .62 : (t % dur) / dur;
    cut.style.strokeDashoffset = L * (1 - prog);
    const pt = cut.getPointAtLength(L * prog);
    tool.setAttribute("cx", pt.x); tool.setAttribute("cy", pt.y);
    core.setAttribute("cx", pt.x); core.setAttribute("cy", pt.y);
    const [w, hh] = fit(c, h);
    ctx.clearRect(0, 0, w, hh);
    if (!REDUCE) for (let i = 0; i < 3; i++) sparks.push({
      x: pt.x / vw * w, y: pt.y / vh * hh,
      vx: (Math.random() - .5) * 5 * DPR, vy: (-Math.random() * 3.4 - .6) * DPR, life: 1,
    });
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life -= .022; if (s.life <= 0) { sparks.splice(i, 1); continue; }
      s.vy += .16 * DPR; s.x += s.vx; s.y += s.vy;
      ctx.fillStyle = hexA(p.sparkColor || "#ff8a4c", s.life);
      ctx.fillRect(s.x, s.y, 2 * DPR, 2 * DPR);
    }
    if (sparks.length > 260) sparks.splice(0, sparks.length - 260);
  };
  if (REDUCE) { draw(0); return; }
  loop(el, (t) => draw(t));
}

/* ---------- ScrollDepth: sticky stage, scroll dollies through panels ---------- */
function scrollDepth(el, p) {
  const items = p.items || [];
  if (!items.length || innerWidth <= 760) return; // fallback steps show on mobile
  const h = host(el, true);
  h.style.height = (items.length * 85) + "vh";
  const stage = document.createElement("div");
  stage.style.cssText = "position:sticky;top:0;height:100svh;overflow:hidden;perspective:1100px";
  stage.innerHTML =
    `<div class="depth-overlay"><span>${esc(p.title || "")}</span><span class="depth-overlay__bar"></span><span class="depth-count"></span></div>` +
    items.map((it) => `<article class="depth-panel" style="position:absolute;left:50%;top:50%;width:min(640px,86vw);margin:0">
      <div class="depth-panel__n">${esc(it.n)}</div>
      <div class="depth-panel__tag">${esc(it.tag)}</div>
      <div class="depth-panel__t">${esc(it.title)}</div>
      <p class="depth-panel__b">${esc(it.body)}</p></article>`).join("");
  h.appendChild(stage);
  const panels = [...stage.querySelectorAll(".depth-panel")];
  const count = stage.querySelector(".depth-count");
  const render = () => {
    const r = h.getBoundingClientRect();
    const total = r.height - innerHeight;
    const prog = clamp(-r.top / Math.max(1, total), 0, 1);
    const pos = prog * (items.length - 1);
    stage.style.setProperty("--depth-p", prog.toFixed(3));
    panels.forEach((pan, i) => {
      const d = i - pos; // 0 = in focus, + = ahead (deep), - = passed
      const z = d > 0 ? -d * 620 : -d * 340;
      const y = d > 0 ? d * 46 : d * 120;
      const op = d < -0.85 ? 0 : clamp(1.15 - Math.abs(d) * .62, 0, 1);
      pan.style.transform = `translate(-50%,-50%) translateY(${y}px) translateZ(${z}px) rotateX(${clamp(d * -7, -14, 14)}deg)`;
      pan.style.opacity = op;
      pan.style.zIndex = 100 - Math.round(Math.abs(d) * 10);
      pan.style.visibility = op <= 0 ? "hidden" : "visible";
    });
    count.textContent = String(Math.round(pos) + 1).padStart(2, "0") + " / " + String(items.length).padStart(2, "0");
  };
  render();
  if (REDUCE) return;
  loop(el, render);
  addEventListener("scroll", render, { passive: true });
}

/* ---------- Carousel3D: drag ring of app cards ---------- */
function carousel(el, p) {
  const items = p.items || [];
  if (!items.length) return;
  const h = host(el, true);
  h.style.height = "min(600px,128vw)";
  h.style.overflow = "hidden";
  h.style.cursor = "grab";
  h.style.touchAction = "pan-y";
  const stage = document.createElement("div");
  stage.style.cssText = "position:absolute;inset:0;perspective:1500px";
  const ring = document.createElement("div");
  ring.style.cssText = "position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d";
  stage.appendChild(ring); h.appendChild(stage);
  const W = Math.min(320, innerWidth * .72), H = W * 1.38;
  const radius = Math.max(430, (W / 2) / Math.tan(Math.PI / items.length) + 90);
  const cards = items.map((it, i) => {
    const a = document.createElement("a");
    a.className = "ring-card"; a.href = it.href || "#";
    a.style.cssText = `position:absolute;left:${-W / 2}px;top:${-H / 2}px;width:${W}px;height:${H}px;backface-visibility:hidden`;
    a.innerHTML = `<span class="ring-card__img"><img src="${esc(it.img)}" alt="" loading="lazy"></span>
      <span class="ring-card__pn">${esc(it.pn)}</span>
      <span class="ring-card__tag">${esc(it.tag)}</span>
      <span class="ring-card__title">${esc(it.title)}</span>
      <span class="ring-card__blurb">${esc(it.blurb)}</span>
      <span class="ring-card__go">Open →</span>`;
    a.addEventListener("click", (e) => {
      const front = Math.round(-rot / step) % items.length;
      const idx = ((front % items.length) + items.length) % items.length;
      if (idx !== i || moved > 6) { e.preventDefault(); target = -i * step; }
    });
    a.addEventListener("dragstart", (e) => e.preventDefault());
    ring.appendChild(a);
    return a;
  });
  const step = 360 / items.length;
  let rot = 0, target = 0, dragX = null, moved = 0, idle = 0;
  const render = () => {
    ring.style.transform = `translateZ(${-radius}px) rotateY(${rot}deg)`;
    cards.forEach((card, i) => {
      const ang = ((i * step + rot) % 360 + 540) % 360 - 180;
      card.style.transform = `rotateY(${i * step}deg) translateZ(${radius}px)`;
      card.style.opacity = clamp(1.25 - Math.abs(ang) / 130, .12, 1);
      card.style.pointerEvents = Math.abs(ang) > 105 ? "none" : "auto";
    });
  };
  h.addEventListener("pointerdown", (e) => { dragX = e.clientX; moved = 0; idle = 0; h.setPointerCapture(e.pointerId); });
  h.addEventListener("pointermove", (e) => {
    if (dragX === null) return;
    const dx = e.clientX - dragX; dragX = e.clientX; moved += Math.abs(dx);
    target += dx * .22; idle = 0;
  });
  const endDrag = () => { dragX = null; target = Math.round(target / step) * step; };
  h.addEventListener("pointerup", endDrag); h.addEventListener("pointercancel", endDrag);
  h.tabIndex = 0;
  h.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") target -= step;
    if (e.key === "ArrowLeft") target += step;
  });
  render();
  if (REDUCE) return;
  loop(el, (t, dt) => {
    idle += dt;
    if (dragX === null && idle > 4200) target -= dt * .0035; // slow showroom turn
    rot = lerp(rot, target, 1 - Math.pow(.0018, dt / 1000));
    render();
  });
}

/* ---------- ImageTrail: cursor drops tilted product art ---------- */
function imageTrail(el, p) {
  const images = p.images || [];
  if (!images.length) return;
  const h = host(el);
  h.style.pointerEvents = "none";
  let idx = 0, lastX = null, lastY = null, z = 1;
  const drop = (x, y) => {
    const img = document.createElement("img");
    img.src = images[idx++ % images.length];
    img.alt = "";
    const w = 190 + Math.random() * 90;
    img.style.cssText = `position:absolute;left:${x - w / 2}px;top:${y - w * .34}px;width:${w}px;` +
      `aspect-ratio:3/2;object-fit:cover;z-index:${z++};pointer-events:none;` +
      `border:1px solid rgba(255,91,31,.45);box-shadow:0 24px 50px -18px rgba(0,0,0,.85);` +
      `transform:rotate(${(Math.random() - .5) * 16}deg) scale(.6);opacity:0;` +
      `transition:transform .45s cubic-bezier(.2,.9,.25,1.2),opacity .3s`;
    h.appendChild(img);
    requestAnimationFrame(() => {
      img.style.opacity = "1";
      img.style.transform = img.style.transform.replace("scale(.6)", "scale(1)");
    });
    setTimeout(() => {
      img.style.transition = "transform 1.1s ease-in,opacity 1.1s";
      img.style.transform += " translateY(46px) scale(.92)";
      img.style.opacity = "0";
      setTimeout(() => img.remove(), 1150);
    }, 620);
    while (h.children.length > 22) h.firstChild.remove();
  };
  el.addEventListener("pointermove", (e) => {
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    if (lastX === null || Math.hypot(x - lastX, y - lastY) > 74) { drop(x, y); lastX = x; lastY = y; }
  }, { passive: true });
}

/* ---------- liquid-metal button skin ---------- */
export function skinMetal() {
  document.querySelectorAll("[data-metal]").forEach((btn) => {
    if (btn.querySelector(".metal-host")) return;
    const m = document.createElement("span");
    m.className = "metal-host"; m.setAttribute("aria-hidden", "true");
    m.innerHTML = `<span style="position:absolute;inset:0;display:block;
      background:linear-gradient(115deg,#2b2f32 0%,#17191b 34%,#3a3f44 52%,#141618 68%,#26292c 100%);
      box-shadow:inset 0 1px 0 rgba(255,255,255,.16),inset 0 -1px 0 rgba(0,0,0,.7),0 0 0 1px rgba(205,214,222,.22)"></span>
      <span class="metal-sheen" style="position:absolute;inset:0;display:block;opacity:.85;
      background:radial-gradient(120px 60px at var(--mx,50%) var(--my,50%),rgba(255,138,76,.38),rgba(255,91,31,.12) 45%,transparent 70%)"></span>`;
    btn.prepend(m);
    btn.addEventListener("pointermove", (e) => {
      const r = btn.getBoundingClientRect();
      m.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100) + "%");
      m.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100) + "%");
    }, { passive: true });
  });
}

const MOUNT = {
  FluidSim: fluidSim, FlowField: flowField, DotGlobe: dotGlobe,
  ToolpathSparks: toolpath, ScrollDepth: scrollDepth,
  Carousel3D: carousel, ImageTrail: imageTrail,
};
export function mount(el) {
  if (el.dataset.islandLive) return;
  const fn = MOUNT[el.dataset.island];
  if (!fn) return;
  el.dataset.islandLive = "1";
  try { fn(el, props(el)); el.classList.add("is-live"); }
  catch (e) { delete el.dataset.islandLive; console.warn("island", el.dataset.island, e); }
}
