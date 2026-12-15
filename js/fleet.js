/**
 * TITAN fleet + agent cluster renderer. Data: js/data/fleet.js (verbatim from the live pages).
 * Mount: <div data-fleet="home|titan"></div> and <div data-clusters="home|titan"></div>.
 * Agents are grouped under TITAN's four structural boundaries; every card opens the full record.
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
    var order = [];
    el.innerHTML = BOUNDARIES.map(function (b) {
      var cells = b.ids.map(function (id) {
        var a = byId[id]; if (!a) return "";
        order.push(a);
        var idx = order.length - 1;
        return '<button type="button" class="agent' + (a.prime ? " agent--prime" : "") + '" data-agent-idx="' + idx + '" aria-haspopup="dialog">' +
          '<span class="agent__mono" aria-hidden="true">' + esc(a.mono || MONO[a.id]) + "</span>" +
          '<span class="agent__pn mono">TTN-' + esc(b.n) + "-" + String(idx + 1).padStart(2, "0") + "</span>" +
          '<span class="agent__name">' + esc(a.name) + "</span>" +
          '<span class="agent__role">' + esc(a.role) + "</span>" +
          '<span class="agent__blurb">' + esc(a.blurb || a.desc) + "</span>" +
          '<span class="agent__foot"><span>' + esc(a.cluster || a.tag || a.authority) + '</span><span class="agent__go">Inspect <i class="arr"></i></span></span>' +
          "</button>";
      }).join("");
      return '<section class="bound" data-reveal aria-labelledby="bound-' + set + "-" + b.key + '">' +
        '<header class="bound__h"><span class="bound__n mono">' + b.n + '</span><div><h3 class="bound__t" id="bound-' + set + "-" + b.key + '">' + esc(b.title) + '</h3><p class="bound__head">' + esc(b.head) + '</p></div><p class="bound__text">' + esc(b.text) + "</p></header>" +
        '<div class="bound__grid" data-count-cells="' + b.ids.length + '">' + cells + "</div></section>";
    }).join("");
    var list = order.map(function (a) { return agentModal(a, set); });
    el.addEventListener("click", function (e) {
      var btn = e.target.closest && e.target.closest("[data-agent-idx]"); if (!btn) return;
      var i = parseInt(btn.getAttribute("data-agent-idx"), 10);
      window.FFModal.open(list[i], list, i);
    });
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
