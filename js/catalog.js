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
    { id: "custom", n: "02", k: "Custom Systems", t: "Your shop. <em>Your system.</em>", p: "Websites, rebuilds, custom software, and automation that saves hours. Built around your business, priced from the deliverables — not a template with your logo slapped on it.", ids: ["custom-systems"], layout: "headliner" },
    { id: "factory", n: "03", k: "Factory & industrial", t: "Built for the <em>floor.</em>", p: "Recovery software and structured tooling from twenty years of aerospace machining.", ids: ["factory-resilience", "industrial-core"] },
    { id: "academy", n: "04", k: "ForgeFront Academy & learning", t: "Learn the work. <em>Keep the skill.</em>", p: "Job training built to sit a real exam, in English and Spanish.", ids: ["academy", "terminal-forge"] },
    { id: "store", n: "05", k: "Microsoft Store", t: "Live on the <em>Store.</em>", p: "Published, priced, one click to install. Every Store app in one place.", ids: ["speakeasy", "python-pal", "toms-internet-guide"], layout: "shelf" },
    { id: "content", n: "06", k: "Content creation", t: "Make the <em>thing.</em>", p: "Tools that turn notes, voice, and raw footage into posts, reels, and a presence that looks like you meant it.", ids: ["wake-engine", "apex-suite", "mirror-me", "work-the-road"], layout: "editorial" },
    { id: "odin", n: "07", k: "ODIN LineForge", t: "Read the <em>board.</em>", p: "Lines, parlays, tournament clocks, and brackets — the whole room on one board.", ids: ["odin-lineforge", "odin-nfl", "odin-nba", "wake-poker", "green-rack-runner"], layout: "board" }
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

  function shelfRow(p, i) {
    return '<article class="shelf-row plate" data-reveal style="--d:' + (i * 70) + 'ms"><div class="in">' +
      '<a class="shelf-row__img duo" href="' + esc(p.page || "#") + '"><img src="' + esc(duo(p.image)) + '" alt="" loading="lazy" width="800" height="500"></a>' +
      '<div class="shelf-row__body"><p class="app-card__k">' + esc(p.family) + " · " + esc(p.platform) + '</p><h3 class="app-card__t">' + esc(p.name) + '</h3><p class="app-card__d">' + esc(p.description) + "</p>" +
      (p.specs && p.specs.length ? '<span class="app-card__specs">' + p.specs.slice(0, 3).map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("") + "</span>" : "") + "</div>" +
      '<div class="shelf-row__act">' + (p.store ? '<a class="btn btn--sm btn--pri" href="' + esc(p.store) + '" target="_blank" rel="noopener">Get on Microsoft Store</a>' : "") +
      '<button type="button" class="btn btn--sm btn--ghost" data-pid="' + esc(p.id) + '" aria-haspopup="dialog">Details</button></div>' +
      "</div></article>";
  }
  function editorialRow(p, i) {
    var soon = /coming/i.test(p.access || "");
    return '<article class="ed-row' + (i % 2 ? " ed-row--flip" : "") + '" data-reveal style="--d:' + (i * 70) + 'ms">' +
      '<span class="ed-row__n">' + String(i + 1).padStart(2, "0") + "</span>" +
      '<span class="ed-row__img duo"><img src="' + esc(duo(p.image)) + '" alt="" loading="lazy" width="800" height="500"><span class="tag' + (soon ? "" : " tag--or") + '">' + esc(soon ? "Coming next" : (p.access || "")) + "</span></span>" +
      '<div class="ed-row__body"><p class="app-card__k">' + esc(p.family) + " · " + esc(p.platform) + '</p><h3 class="app-card__t">' + esc(p.name) + '</h3><p class="app-card__d">' + esc(p.description) + "</p>" +
      (p.specs && p.specs.length ? '<span class="app-card__specs">' + p.specs.slice(0, 4).map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("") + "</span>" : "") +
      '<div class="btn-row"><button type="button" class="btn btn--sm btn--ghost" data-pid="' + esc(p.id) + '" aria-haspopup="dialog">Inspect</button></div></div></article>';
  }
  function boardRow(p, i) {
    var code = { "odin-lineforge": "MLB", "odin-nfl": "NFL", "odin-nba": "NBA", "wake-poker": "PKR", "green-rack-runner": "RKR" }[p.id] || "ODIN";
    return '<button type="button" class="board-row" data-pid="' + esc(p.id) + '" aria-haspopup="dialog" data-reveal style="--d:' + (i * 70) + 'ms">' +
      '<span class="board-row__code">' + code + "</span>" +
      '<span class="board-row__main"><b>' + esc(p.name) + '</b><small>' + esc(p.description) + "</small></span>" +
      '<span class="board-row__specs">' + (p.specs || []).slice(0, 3).map(esc).join(" · ") + "</span>" +
      '<span class="board-row__tag">' + esc(p.access || "") + "</span>" +
      '<span class="board-row__go">Inspect <i class="arr"></i></span></button>';
  }

  function customArt(){
    var nodes=[["WEB",92,86],["AUTOMATION",548,86],["INTERNAL TOOLS",92,414],["AI SYSTEMS",548,414]];
    var g='<svg viewBox="0 0 640 500" role="img" aria-label="Custom system blueprint: forge core wired to web, automation, internal tools and AI" style="width:100%;height:100%;display:block;background:#07090c">';
    g+='<defs><pattern id="csgrid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#1c2733" stroke-width="1"/></pattern>'
      +'<radialGradient id="cscor" cx="50%" cy="50%"><stop offset="0%" stop-color="#ff9a66"/><stop offset="35%" stop-color="#ff5b1f"/><stop offset="100%" stop-color="#ff5b1f" stop-opacity="0"/></radialGradient>'
      +'<linearGradient id="cssteel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d7dee6"/><stop offset=".5" stop-color="#6f7d8c"/><stop offset="1" stop-color="#2b3644"/></linearGradient></defs>';
    g+='<rect width="640" height="500" fill="url(#csgrid)"/><rect x="18" y="18" width="604" height="464" fill="none" stroke="#ff5b1f" stroke-width="2"/><path d="M18 58H622M18 442H622" stroke="#33465c"/>';
    g+='<text x="34" y="44" fill="#ff5b1f" font-family="monospace" font-size="15" letter-spacing="3">C-01 · CUSTOM BUILD</text><text x="606" y="44" text-anchor="end" fill="#8fa3b8" font-family="monospace" font-size="13">REV 2026.12</text>';
    // dimension lines
    g+='<g stroke="#48637e" stroke-width="1"><path d="M92 66V434M548 66V434M72 86H568M72 414H568"/></g>';
    // gantry / CNC rails
    g+='<g stroke="url(#cssteel)" stroke-width="7"><path d="M150 150H490M150 350H490M190 150V350M450 150V350"/></g>';
    g+='<g fill="#101820" stroke="#8fa3b8"><rect x="176" y="136" width="28" height="28"/><rect x="436" y="136" width="28" height="28"/><rect x="176" y="336" width="28" height="28"/><rect x="436" y="336" width="28" height="28"/></g>';
    // traces to nodes with pulses
    nodes.forEach(function(n,i){
      var x=n[1],y=n[2];
      g+='<path d="M320 250 L'+x+' '+y+'" stroke="#ff5b1f" stroke-width="2" stroke-dasharray="7 7" opacity=".75"><animate attributeName="stroke-dashoffset" from="28" to="0" dur="'+(1.2+i*.25)+'s" repeatCount="indefinite"/></path>';
      g+='<circle r="5" fill="#ff8a4c"><animateMotion dur="'+(2.4+i*.4)+'s" repeatCount="indefinite" path="M320 250 L'+x+' '+y+'"/></circle>';
      g+='<g><rect x="'+(x-72)+'" y="'+(y-24)+'" width="144" height="48" fill="#0b1119" stroke="#ff5b1f" stroke-width="2"/><circle cx="'+(x-52)+'" cy="'+y+'" r="6" fill="#ff5b1f"><animate attributeName="opacity" values="1;.25;1" dur="1.6s" begin="'+(i*.3)+'s" repeatCount="indefinite"/></circle><text x="'+(x+8)+'" y="'+(y+5)+'" text-anchor="middle" fill="#f2ede6" font-family="monospace" font-size="14" letter-spacing="1">'+n[0]+'</text></g>';
    });
    // rotating rings + forge core (hex, not triangle)
    g+='<g fill="none" stroke="#ff5b1f"><circle cx="320" cy="250" r="96" stroke-width="1" stroke-dasharray="4 10" opacity=".8"><animateTransform attributeName="transform" type="rotate" from="0 320 250" to="360 320 250" dur="26s" repeatCount="indefinite"/></circle>'
      +'<circle cx="320" cy="250" r="76" stroke-width="3" stroke-dasharray="70 18 24 18"><animateTransform attributeName="transform" type="rotate" from="360 320 250" to="0 320 250" dur="14s" repeatCount="indefinite"/></circle></g>';
    g+='<circle cx="320" cy="250" r="66" fill="url(#cscor)" opacity=".9"><animate attributeName="r" values="60;70;60" dur="2.6s" repeatCount="indefinite"/></circle>';
    g+='<polygon points="320,196 367,223 367,277 320,304 273,277 273,223" fill="#120b08" stroke="#ff8a4c" stroke-width="3"/>';
    g+='<path d="M292 272 L320 228 L348 272 M320 228 V286" fill="none" stroke="#ff5b1f" stroke-width="7" stroke-linecap="square"/>';
    // dashboard bars / readouts
    g+='<g font-family="monospace" font-size="12" fill="#8fa3b8"><text x="34" y="468">SHOP FLOOR → SOFTWARE</text><text x="606" y="468" text-anchor="end" fill="#ff5b1f">BUILT TO FIT</text></g>';
    for(var i=0;i<9;i++){var h=14+((i*17)%34);g+='<rect x="'+(238+i*19)+'" y="'+(430-h)+'" width="11" height="'+h+'" fill="'+(i%3?'#33465c':'#ff5b1f')+'"><animate attributeName="height" values="'+h+';'+(h+12)+';'+h+'" dur="'+(1.4+i*.13)+'s" repeatCount="indefinite"/><animate attributeName="y" values="'+(430-h)+';'+(418-h)+';'+(430-h)+'" dur="'+(1.4+i*.13)+'s" repeatCount="indefinite"/></rect>';}
    // sparks
    for(var j=0;j<14;j++){var a=j*25.7,x2=320+Math.round(118*Math.cos(a*Math.PI/180)),y2=250+Math.round(118*Math.sin(a*Math.PI/180));g+='<circle cx="'+x2+'" cy="'+y2+'" r="'+(j%3+1.6)+'" fill="#ff8a4c"><animate attributeName="opacity" values="0;1;0" dur="'+(1.1+j*.17)+'s" begin="'+(j*.11)+'s" repeatCount="indefinite"/></circle>';}
    return g+'</svg>';
  }
  function headliner(p) {
    return '<article class="headliner plate" data-reveal><div class="in">' +
      '<span class="headliner__img">' + customArt() + '</span>' +
      '<div class="headliner__body"><p class="app-card__k">' + esc(p.family) + " · " + esc(p.platform) + '</p><h3 class="headliner__t">' + esc(p.name) + '</h3><p class="headliner__d">' + esc(p.description) + "</p>" +
      '<ul class="headliner__list">' + (p.features || []).map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul>" +
      '<div class="btn-row"><a class="btn btn--pri" href="mailto:justin.evans4040@gmail.com?subject=Custom%20Systems%20Scope">Request Scope <i class="arr"></i></a>' +
      '<button type="button" class="btn btn--ghost" data-pid="' + esc(p.id) + '" aria-haspopup="dialog">Inspect</button></div></div>' +
      "</div></article>";
  }
  function render() {
    var hosts = Array.prototype.slice.call(document.querySelectorAll("[data-catalog]")); if (!hosts.length) return;
    var all = [];
    hosts.forEach(function (host) {
    var want = (host.getAttribute("data-catalog") || "").split(",").filter(Boolean);
    host.innerHTML = GROUPS.filter(function (g) { return !want.length || want.indexOf(g.id) > -1; }).map(function (g) {
      var items = g.ids.map(get).filter(Boolean);
      items.forEach(function (p) { all.push(p); });
      var inner;
      if (g.layout === "shelf") inner = '<div class="shelf">' + items.map(shelfRow).join("") + "</div>";
      else if (g.layout === "editorial") inner = '<div class="ed">' + items.map(editorialRow).join("") + "</div>";
      else if (g.layout === "board") inner = '<div class="board"><div class="board__head"><span>Line</span><span>Product</span><span>Specs</span><span>Access</span><span></span></div>' + items.map(boardRow).join("") + "</div>";
      else if (g.layout === "headliner") inner = items.map(headliner).join("");
      else inner = '<div class="cat__grid">' + items.map(function (p, i) { return card(p, g.n, i); }).join("") + "</div>";
      var html = '<section class="cat" id="' + g.id + '" aria-labelledby="cat-' + g.id + '"><div class="cat__h"><div><p class="k"><span class="pn">' + g.n + "</span> " + esc(g.k) + '</p><h2 class="d3" id="cat-' + g.id + '">' + g.t + "</h2></div><p>" + esc(g.p) + "</p></div>" + inner + "</section>";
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
