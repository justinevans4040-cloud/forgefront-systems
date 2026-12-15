/**
 * ForgeFront catalog renderer. Product facts come verbatim from js/data/products.js (window.FF_PRODUCTS),
 * plus a short list of site pages that predate the catalog data. Every card opens the shared FORGED modal.
 */
(function () {
  "use strict";
  var P = {};
  (window.FF_PRODUCTS || []).forEach(function (p) { P[p.id] = p; });
  function duo(src) {
    if (!src) return "";
    var base = src.replace(/^assets\//, "").replace(/\.(png|jpe?g|svg)$/i, "");
    return "assets/opt/" + base + "-duo-800.webp";
  }
  var EXTRA = {
    "wake-engine-v6": { id: "wake-engine-v6", name: "WAKE Engine V6", family: "Automation runtime", platform: "Runtime", access: "Request Scope", page: "wake-engine-original.html", image: "assets/product-wake-engine-v6.svg",
      description: "The ForgeFront automation and agent runtime for repeatable execution, bounded workflows, verification, and operational continuity.",
      specs: ["Daemon sandboxing", "Bounded execution", "Verification engine"],
      features: ["Daemon Sandboxing: isolated process threads preventing state contamination or unhandled memory leaks.", "Bounded Execution: strict execution limits, automatic retries, and transaction rollback protections.", "Verification Engine: empirical output validation before committing pipeline results to downstream storage."],
      note: "Core background processing, task scheduling, and error-recovery infrastructure that keeps operations running without pause." },
    "factory-resilience": { id: "factory-resilience", name: "Factory Resilience", family: "Industrial recovery", platform: "Web", access: "Live app", page: "index.html#factory-resilience", image: "assets/forgefront-home-forge-hero.png",
      description: "Aerospace shop-floor disruption recovery: deterministic scheduling, claim-checked AI briefs, and second-shock invalidation.",
      specs: ["Shop floor", "Deterministic scheduling", "Human makes the call"],
      features: ["The shop floor is in trouble. The Britt finds the way forward. You make the call."],
      note: "Live demo runs on Render.", live: "https://forgefront-factory-resilience.onrender.com" },
    "industrial-core": { id: "industrial-core", name: "Industrial Core", family: "Prompt node builder", platform: "Web", access: "Open tool", page: "industrial.html", image: "assets/athere-mesh-titan-architecture.jpg",
      description: "Build structured prompt nodes—primary objective, technical context, operational constraints, output format—then save, copy, and stress-test them.",
      specs: ["Runs in the browser", "Saved locally"],
      features: ["Four-part node: objective, context, constraints, output format.", "Node library saved on this device.", "Copy all logic or run a stress-test simulation."],
      note: "Nothing leaves the browser: nodes live in local storage." },
    "toms-internet-guide": { id: "toms-internet-guide", name: "Tom's Internet Guide", family: "Internet safety", platform: "Windows", access: "Microsoft Store", page: "toms-internet-guide.html", image: "assets/product-toms-internet-guide.jpg",
      description: "Plain-language internet safety: accounts, privacy, permissions, passwords, verification, scams, tracking, and subscriptions—without the jargon wall.",
      specs: ["Windows", "Offline-capable", "No account required"],
      features: ["Ten internet-safety lessons, quizzes, real-life scenarios, glossary help, and recovery guidance.", "Read-aloud support, adjustable speech rate, text-size controls, high contrast, reduced motion.", "Progress, quiz results, and bookmarks stay on the device."],
      note: "Being upgraded to Tom's Internet and AI Coach.", store: "https://apps.microsoft.com/detail/9NL3V0STZW3N" }
  };
  function get(id) { return P[id] || EXTRA[id]; }
  var GROUPS = [
    { id: "platform", n: "01", k: "Platform & infrastructure", t: "The control <em>layer.</em>", p: "Deterministic verification and multi-agent control on hardware you own. Start here if you run agents.", ids: ["titan", "athere-mesh", "wake-engine-v6"] },
    { id: "factory", n: "02", k: "Factory & industrial", t: "Built for the <em>floor.</em>", p: "Recovery software and structured tooling from twenty years of aerospace machining.", ids: ["factory-resilience", "industrial-core"] },
    { id: "academy", n: "03", k: "ForgeFront Academy & learning", t: "Learn the work. <em>Keep the skill.</em>", p: "Job training built to sit a real exam, in English and Spanish, plus plain-language safety for everyone else.", ids: ["academy", "terminal-forge", "python-pal", "vibe-verified", "demo-trap", "ai-ml", "data-analytics", "toms-internet-guide"] },
    { id: "creator", n: "04", k: "Creator & everyday tools", t: "Content, voice, <em>files.</em>", p: "Desktop tools that turn notes into posts, voice into text, and messy folders into order.", ids: ["wake-engine", "speakeasy", "apex-suite", "mirror-me", "work-the-road"] },
    { id: "venue", n: "05", k: "Venue & analytics", t: "Run the <em>room.</em>", p: "Research, tournament clocks, and bracket control for live rooms.", ids: ["odin-lineforge", "wake-poker", "green-rack-runner"] },
    { id: "custom", n: "07", k: "Custom builds", t: "Built around <em>your</em> business.", p: "Websites, rebuilds, custom software, and automation that saves hours.", ids: ["custom-systems"] }
  ];
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[c]; }); };
  function modalFor(p) {
    var links = [];
    if (p.page) links.push({ label: "Open product page", href: p.page });
    if (p.live) links.push({ label: "Launch live app", href: p.live });
    if (p.store) links.push({ label: "Get on Microsoft Store", href: p.store });
    var side = [];
    if (p.specs && p.specs.length) side.push({ h: "Specs", text: p.specs.join(" · ") });
    if (p.access) side.push({ h: "How you get it", text: p.access });
    if (p.note) side.push({ h: "Note", text: p.note, warn: /coming|design|upgrad/i.test(p.note) });
    return {
      mono: p.name.split(/\s+/).map(function (w) { return w[0]; }).join("").slice(0, 3).toUpperCase(),
      kicker: [p.family || "ForgeFront", p.platform || ""].filter(Boolean),
      title: p.name, role: p.family, pitch: p.description,
      chips: [["Platform", p.platform], ["Access", p.access]].filter(function (c) { return c[1]; }),
      jobsHeading: "What's in it",
      jobs: (p.features || []).map(function (f) { var s = String(f); var i = s.indexOf(": "); return i > 0 && i < 40 ? [s.slice(0, i), s.slice(i + 2)] : [s, ""]; }),
      side: side, links: links, scope: p.access === "Microsoft Store" || p.access === "Live app" || p.access === "Open tool" ? null : p.name
    };
  }
  function card(p, gi, i) {
    var soon = /coming/i.test(p.access || "") || /coming/i.test(p.family || "");
    return '<button type="button" class="app-card plate" data-pid="' + esc(p.id) + '" aria-haspopup="dialog" data-reveal style="--d:' + (i * 70) + 'ms"><span class="in">' +
      '<span class="app-card__img duo"><img src="' + esc(duo(p.image)) + '" alt="" loading="lazy" width="800" height="500">' +
      '<span class="tag' + (soon ? "" : " tag--or") + '">' + esc(soon ? "Coming next" : (p.access || "")) + '</span><span class="app-card__pn">FF-' + gi + "-" + String(i + 1).padStart(2, "0") + "</span></span>" +
      '<span><span class="app-card__k">' + esc(p.family) + " · " + esc(p.platform) + '</span><span class="app-card__t">' + esc(p.name) + '</span><span class="app-card__d">' + esc(p.description) + "</span>" +
      (p.specs && p.specs.length ? '<span class="app-card__specs">' + p.specs.slice(0, 3).map(function (s) { return "<span>" + esc(s) + "</span>"; }).join("") + "</span>" : "") + "</span>" +
      '<span class="app-card__foot"><span>' + esc(p.page ? "Page + details" : "Details") + '</span><b>Inspect <i class="arr"></i></b></span></span></button>';
  }
  function render() {
    var hosts = Array.prototype.slice.call(document.querySelectorAll("[data-catalog]")); if (!hosts.length) return;
    var all = [];
    hosts.forEach(function (host) {
    var want = (host.getAttribute("data-catalog") || "").split(",").filter(Boolean);
    host.innerHTML = GROUPS.filter(function (g) { return !want.length || want.indexOf(g.id) > -1; }).map(function (g) {
      var items = g.ids.map(get).filter(Boolean);
      var html = '<section class="cat" id="' + g.id + '" aria-labelledby="cat-' + g.id + '"><div class="cat__h"><div><p class="k"><span class="pn">' + g.n + "</span> " + esc(g.k) + '</p><h2 class="d3" id="cat-' + g.id + '">' + g.t + "</h2></div><p>" + esc(g.p) + '</p></div><div class="cat__grid">' +
        items.map(function (p, i) { all.push(p); return card(p, g.n, i); }).join("") + "</div></section>";
      return html;
    }).join("");
    });
    var list = all.map(modalFor);
    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-pid]"); if (!b || !window.FFModal) return;
      var idx = all.findIndex(function (p) { return p.id === b.getAttribute("data-pid"); });
      window.FFModal.open(list[idx], list, idx);
    });
    var n = document.querySelector("[data-count-products]"); if (n) n.textContent = String(all.length);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render); else render();
})();
