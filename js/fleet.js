/**
 * TITAN fleet + agent cluster renderer. Data: js/data/fleet.js (verbatim from the live pages).
 * Mount: <div data-fleet="home|titan"></div> and <div data-clusters="home|titan"></div>.
 * Agents ride the exact Carousel3D ring; every card opens the full record.
 * Clusters render as the original plates.
 */
(function () {
  var BOUNDARIES = [
    { n: "01", key: "command", title: "Command & Authority", head: "Human Operator → Miss Vale Prime",
      text: "Miss Vale Prime and The Britt 4.0 hold Tier #2 supervision and dual-key halt/approve authority directly below the human founder.",
      ids: ["miss-vale-prime", "the-britt"] },
    { n: "02", key: "exec", title: "Bounded Execution", head: "NYX, RUNE, LOOM, ECHO",
      text: "Deterministic repository inspection, live test execution, compute/API rate limits, and Resonance Bus drift telemetry—strictly barred from certifying completion.",
      ids: ["nyx", "rune", "loom", "echo"] },
    { n: "03", key: "audit", title: "Independent Audit & Safety", head: "QRA Audit & QRA Sentinel",
      text: "QRA Audit holds sole 6-level QR18 completion authority from service-recorded ledger actors; QRA Sentinel screens agent output for blast radius before delivery.",
      ids: ["qra-audit", "qra-sentinel"] },
    { n: "04", key: "recovery", title: "Resilience & Readiness", head: "QRA Recovery & Caretaker",
      text: "Interrupted or superseded missions lock cleanly into blocked checkpoints for operator retry, while Caretaker continuously verifies wired fleet health.",
      ids: ["qra-recovery", "caretaker"] }
  ];
  var MONO = { "miss-vale-prime": "MVP", "the-britt": "B4", nyx: "NX", rune: "RN", loom: "LM", echo: "EC", "qra-audit": "QA", "qra-sentinel": "QS", "qra-recovery": "QR", caretaker: "CT" };
  var esc = function (v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[c]; }); };

  function agentModal(a, set) {
    var tagline = a.cluster || a.tag || "";
    return {
      mono: a.mono || MONO[a.id] || "",
      kicker: [tagline || "TITAN", "TITAN Architecture", set === "titan" ? "Closed registry" : "Verified fleet"],
      title: a.name,
      role: a.role,
      chips: [["ID", a.runtimeId], ["Executor", a.executor], ["Authority", a.authority]].filter(function (c) { return c[1]; }),
      pitch: a.pitch,
      jobsHeading: "TITAN Responsibilities & Runtime Gates",
      jobs: a.jobs,
      side: [
        { h: "In one line", text: a.blurb || a.desc },
        { h: "Hard Structural Boundary (Enforced in Code)", text: a.boundary, warn: true },
        { h: "Authority Chain & Proof Contract", text: a.status }
      ],
      scope: "TITAN (" + a.name + ")",
      links: [{ label: "Explore TITAN", href: "titan.html#agents" }]
    };
  }
  function clusterModal(c) {
    return {
      mono: c.name.split(" ").map(function (w) { return w[0]; }).join("").slice(0, 3),
      kicker: ["Verified Live · Wave 1", "TITAN Agent Cluster"],
      title: c.name,
      role: c.role,
      chips: [["Build", c.sku], ["Handoffs", "SHA-256 chain"], ["Screening", "QRA Sentinel + QR18"]],
      pitch: c.pitch,
      jobsHeading: "Chained Specialist Role Pipeline",
      jobs: c.jobs,
      side: [
        { h: "Handoff chain", chain: c.chain },
        { h: "Enforcement, Safety & MEA Boundaries", text: c.boundary, warn: true },
        { h: "Cluster IDs, Verified Deliverables & Model Support", text: "Registered IDs: " + c.tiers + " · " + c.status }
      ],
      scope: c.name,
      links: [{ label: "Full cluster specs", href: "titan.html#clusters" }]
    };
  }

  function renderFleet(el) {
    var set = el.getAttribute("data-fleet") === "titan" ? "titan" : "home";
    var data = window.FF_FLEET && window.FF_FLEET[set]; if (!data) return;
    var byId = {}; data.agents.forEach(function (a) { byId[a.id] = a; });
    var order = [], boundOf = {};
    BOUNDARIES.forEach(function (b) { b.ids.forEach(function (id) { if (byId[id]) { boundOf[id] = b; order.push(byId[id]); } }); });
    var list = order.map(function (a) { return agentModal(a, set); });
    var items = order.map(function (a, idx) {
      return { title: a.name, tag: boundOf[a.id].title, img: "assets/agents/" + a.id + ".svg",
        href: "#agent-" + a.id, pn: "TTN-" + boundOf[a.id].n + "-" + String(idx + 1).padStart(2, "0"),
        blurb: a.role };
    });
    var fallback = order.map(function (a, idx) {
      return '<li><a href="#agent-' + esc(a.id) + '" data-agent-idx="' + idx + '" aria-haspopup="dialog"><span class="pn">' +
        esc(items[idx].pn) + "</span> " + esc(a.name) + ' <span class="tech">' + esc(boundOf[a.id].title) + "</span></a></li>";
    }).join("");
    el.innerHTML =
      '<div class="ring-stage ring-stage--agents" data-ring-readout data-sheet="03">' +
      '<div class="ring-stage__backdrop" aria-hidden="true">' +
      '<div class="ring-stage__blueprint"></div>' +
      '<span class="ring-stage__reg ring-stage__reg--tl"></span><span class="ring-stage__reg ring-stage__reg--tr"></span>' +
      '<span class="ring-stage__reg ring-stage__reg--bl"></span><span class="ring-stage__reg ring-stage__reg--br"></span>' +
      '<span class="ring-stage__dim ring-stage__dim--h"><i></i><b>720.00 ±0.0</b><i></i></span>' +
      '<span class="ring-stage__dim ring-stage__dim--v"><i></i><b>480.00</b><i></i></span>' +
      '<span class="ring-stage__depth" aria-hidden="true"></span></div>' +
      '<aside class="ring-stage__readout plate" aria-live="polite" aria-atomic="true"><span class="in">' +
      '<span class="tech ring-stage__fig">FIG. 03 · FOCUS READOUT</span>' +
      '<span class="mono ring-stage__pn">—</span>' +
      '<span class="tag tag--line ring-stage__stamp"><i></i><span class="ring-stage__tag">—</span></span>' +
      '<b class="ring-stage__title">—</b>' +
      '<p class="ring-stage__blurb">—</p>' +
      '<span class="mono ring-stage__status">STATUS · —</span>' +
      '<span class="mono ring-stage__commerce">—</span>' +
      '<a class="btn btn--sm btn--pri ring-stage__link" href="#">Open record <i class="arr"></i></a>' +
      "</span></aside>" +
      '<div class="ring-stage__carousel"><div class="agents__ring" data-island="Carousel3D" data-flow="1" data-props=\'' +
      esc(JSON.stringify({ items: items })).replace(/&#039;/g, "&apos;") +
      '\'><ul class="island-fallback apps__list agents__list">' + fallback + "</ul></div></div></div>";
    document.dispatchEvent(new CustomEvent("forged:ring-stage"));
    var down = null;
    el.addEventListener("pointerdown", function (e) { down = { x: e.clientX, y: e.clientY }; }, true);
    el.addEventListener("click", function (e) {
      var card = e.target.closest && e.target.closest("a.ring-card[href^='#agent-'], a[data-agent-idx]");
      if (!card) return;
      if (e.detail !== 0 && down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) return;
      e.preventDefault(); e.stopPropagation();
      var i = card.hasAttribute("data-agent-idx") ? parseInt(card.getAttribute("data-agent-idx"), 10)
        : order.findIndex(function (a) { return "#agent-" + a.id === card.getAttribute("href"); });
      if (i >= 0 && window.FFModal) window.FFModal.open(list[i], list, i);
    }, true);
  }

  function renderClusters(el) {
    var set = el.getAttribute("data-clusters") === "titan" ? "titan" : "home";
    var data = window.FF_FLEET && window.FF_FLEET[set]; if (!data) return;
    var list = data.clusters.map(clusterModal);
    el.innerHTML = data.clusters.map(function (c, i) {
      var roles = c.jobs.map(function (j) { return "<li>" + esc(j[0]) + "</li>"; }).join("");
      return '<button type="button" class="cluster plate" data-cluster-idx="' + i + '" aria-haspopup="dialog" data-reveal style="--d:' + i * 90 + 'ms"><span class="in">' +
        '<span class="cluster__top"><span class="tag tag--line"><i></i>Verified live</span><span class="mono cluster__pn">CLR-' + String(i + 1).padStart(2, "0") + "</span></span>" +
        '<span class="cluster__sku mono">' + esc(c.sku) + "</span>" +
        '<span class="cluster__name">' + esc(c.name) + "</span>" +
        '<span class="cluster__role">' + esc(c.role) + "</span>" +
        '<span class="cluster__blurb">' + esc(c.blurb) + "</span>" +
        '<span class="cluster__roles-h tech">Role pipeline</span><ol class="cluster__roles">' + roles + "</ol>" +
        '<span class="cluster__go">Inspect pipeline <i class="arr"></i></span>' +
        "</span></button>";
    }).join("");
    el.addEventListener("click", function (e) {
      var btn = e.target.closest && e.target.closest("[data-cluster-idx]"); if (!btn) return;
      var i = parseInt(btn.getAttribute("data-cluster-idx"), 10);
      window.FFModal.open(list[i], list, i);
    });
  }

  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-fleet]"), renderFleet);
    Array.prototype.forEach.call(document.querySelectorAll("[data-clusters]"), renderClusters);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
