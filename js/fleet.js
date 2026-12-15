/**
 * TITAN fleet + agent cluster renderer. Data: js/data/fleet.js.
 * Fleet is tabbed by structural boundary cluster — one cluster on stage at a
 * time, agents as alternating editorial rows with animated functioning art.
 * Clusters are tabbed too, pipeline shown as a chained sequence.
 * Every agent/cluster opens the full record modal.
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
  var esc = function (v) { return String(v == null ? "" : v).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  /* Functioning art: each agent drawn as the machine it is. No people. */
  function art(id) {
    var o = 'stroke="#ff5b1f"', s = 'stroke="#878f96"', f = 'fill="#ff5b1f"', g = 'fill="#3a3f44"';
    var A = {
      "miss-vale-prime": '<circle cx="200" cy="110" r="34" fill="none" ' + o + ' stroke-width="3" class="fa-spin"/><circle cx="200" cy="110" r="10" ' + f + '/>' +
        [70,130,270,330].map(function(x,i){var y=i%2?52:168;return '<path d="M200 110 L'+x+' '+y+'" '+s+' stroke-width="1.5" stroke-dasharray="5 5" class="fa-dash"/><rect x="'+(x-16)+'" y="'+(y-16)+'" width="32" height="32" fill="none" '+o+' stroke-width="2" class="fa-pulse"/>';}).join("") +
        '<path d="M200 76 V30 M186 44 L200 28 L214 44" fill="none" ' + o + ' stroke-width="3"/>',
      "the-britt": '<circle cx="150" cy="110" r="58" fill="none" ' + o + ' stroke-width="3" class="fa-spin"/><circle cx="250" cy="110" r="58" fill="none" ' + s + ' stroke-width="3" class="fa-spin-r"/>' +
        '<circle cx="150" cy="110" r="14" fill="none" ' + o + ' stroke-width="4"/><circle cx="250" cy="110" r="14" fill="none" ' + s + ' stroke-width="4"/>' +
        '<path d="M150 124 V176 M250 124 V176" ' + o + ' stroke-width="4"/><path d="M150 152 h22 M250 152 h-22" ' + s + ' stroke-width="4"/><circle cx="200" cy="110" r="7" ' + f + ' class="fa-pulse"/>',
      nyx: [0,1,2,3].map(function(i){return '<rect x="90" y="'+(38+i*42)+'" width="'+(220-i*36)+'" height="20" '+g+' opacity="'+(0.95-i*0.18)+'"/>';}).join("") +
        '<rect x="80" y="26" width="3" height="168" ' + f + ' class="fa-scan"/><circle cx="330" cy="58" r="16" fill="none" ' + o + ' stroke-width="3"/><path d="M342 70 L362 92" ' + o + ' stroke-width="4"/>',
      rune: '<path d="M70 180 L150 60 L230 180 L310 60" fill="none" ' + s + ' stroke-width="2" stroke-dasharray="6 6" class="fa-dash"/>' +
        [70,150,230,310].map(function(x,i){var y=i%2?60:180;return '<circle cx="'+x+'" cy="'+y+'" r="17" fill="#101213" '+o+' stroke-width="3" class="fa-pulse"/><path d="M'+(x-7)+' '+y+' l5 5 l9 -10" fill="none" '+o+' stroke-width="3"/>';}).join("") +
        '<path d="M40 110 H360" ' + o + ' stroke-width="1" opacity=".45"/>',
      loom: [0,1,2,3,4,5].map(function(i){var x=80+i*48;return '<path d="M'+x+' 30 V190" '+s+' stroke-width="1.5"/><circle cx="'+x+'" cy="'+(60+((i*37)%100))+'" r="9" fill="#101213" '+o+' stroke-width="3" class="fa-bob" style="animation-delay:'+(i*0.28)+'s"/>';}).join("") +
        '<path d="M60 110 H340" ' + o + ' stroke-width="3"/><rect x="176" y="92" width="48" height="36" fill="none" ' + o + ' stroke-width="3"/><path d="M188 110 h24" ' + f + ' stroke-width="4"/>',
      echo: '<path d="M20 110 Q70 30 120 110 T220 110 T320 110 T420 110" fill="none" ' + o + ' stroke-width="3" class="fa-wave"/>' +
        '<path d="M20 110 Q70 70 120 110 T220 110 T320 110 T420 110" fill="none" ' + s + ' stroke-width="2" opacity=".7" class="fa-wave2"/>' +
        '<circle cx="200" cy="110" r="26" fill="none" ' + o + ' stroke-width="2" class="fa-ring"/><circle cx="200" cy="110" r="5" ' + f + '/>',
      "qra-audit": [86,64,42].map(function(r,i){return '<circle cx="200" cy="110" r="'+r+'" fill="none" '+(i===1?s:o)+' stroke-width="2.5" stroke-dasharray="'+(i===1?'4 7':'none')+'" class="'+(i%2?'fa-spin-r':'fa-spin')+'"/>';}).join("") +
        '<path d="M178 110 l16 16 l30 -34" fill="none" ' + o + ' stroke-width="5"/><path d="M60 196 H340" ' + s + ' stroke-width="1.5" stroke-dasharray="3 6"/>',
      "qra-sentinel": '<path d="M200 26 L300 62 V118 C300 162 258 188 200 202 C142 188 100 162 100 118 V62 Z" fill="none" ' + o + ' stroke-width="3"/>' +
        '<circle cx="200" cy="108" r="30" fill="none" ' + s + ' stroke-width="2.5"/><circle cx="200" cy="108" r="9" ' + f + ' class="fa-pulse"/>' +
        '<path d="M86 108 H164 M236 108 H314" ' + o + ' stroke-width="2" stroke-dasharray="6 5" class="fa-dash"/>',
      "qra-recovery": '<rect x="120" y="66" width="160" height="104" fill="none" ' + s + ' stroke-width="3"/><path d="M162 66 V52 a38 38 0 0 1 76 0 V66" fill="none" ' + o + ' stroke-width="4"/>' +
        '<circle cx="200" cy="112" r="13" fill="none" ' + o + ' stroke-width="4"/><path d="M200 122 V146" ' + o + ' stroke-width="4"/>' +
        '<path d="M52 118 a52 52 0 0 1 30 -44 M348 118 a52 52 0 0 1 -30 44" fill="none" ' + o + ' stroke-width="2.5" stroke-dasharray="5 5" class="fa-dash"/>',
      caretaker: '<path d="M30 110 H130 L156 58 L196 162 L222 110 H370" fill="none" ' + o + ' stroke-width="3.5" class="fa-ecg"/>' +
        [70,330].map(function(x){return '<circle cx="'+x+'" cy="110" r="17" fill="#101213" '+s+' stroke-width="2.5"/><circle cx="'+x+'" cy="110" r="5" '+f+' class="fa-pulse"/>';}).join("") +
        '<path d="M30 176 H370" ' + s + ' stroke-width="1.5" stroke-dasharray="3 6"/>'
    };
    return '<svg class="fa-art" viewBox="0 0 400 220" role="img" aria-hidden="true" focusable="false">' + (A[id] || A.echo) + "</svg>";
  }

  function agentModal(a, set) {
    var tagline = a.cluster || a.tag || "";
    return {
      mono: a.mono || MONO[a.id] || "",
      kicker: [tagline || "TITAN", "TITAN Architecture", set === "titan" ? "Closed registry" : "Verified fleet"],
      title: a.name, role: a.role,
      chips: [["ID", a.runtimeId], ["Executor", a.executor], ["Authority", a.authority]].filter(function (c) { return c[1]; }),
      pitch: a.pitch, jobsHeading: "TITAN Responsibilities & Runtime Gates", jobs: a.jobs,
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
      title: c.name, role: c.role,
      chips: [["Build", c.sku], ["Handoffs", "SHA-256 chain"], ["Screening", "QRA Sentinel + QR18"]],
      pitch: c.pitch, jobsHeading: "Chained Specialist Role Pipeline", jobs: c.jobs,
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
    BOUNDARIES.forEach(function (b) { b.ids.forEach(function (id) { if (byId[id]) order.push(byId[id]); }); });
    var list = order.map(function (a) { return agentModal(a, set); });
    var idxOf = {}; order.forEach(function (a, i) { idxOf[a.id] = i; });

    var tabs = BOUNDARIES.map(function (b, i) {
      return '<button type="button" role="tab" class="ftab' + (i === 0 ? " is-on" : "") + '" id="ftab-' + set + "-" + b.key + '" aria-selected="' + (i === 0) + '" aria-controls="fpanel-' + set + "-" + b.key + '" data-ftab="' + i + '">' +
        '<span class="ftab__n mono">' + b.n + '</span><span class="ftab__t">' + esc(b.title) + '</span><span class="ftab__c mono">' + b.ids.length + " agents</span></button>";
    }).join("");

    var panels = BOUNDARIES.map(function (b, bi) {
      var rows = b.ids.map(function (id, ri) {
        var a = byId[id]; if (!a) return "";
        var idx = idxOf[id];
        return '<article class="frow' + (ri % 2 ? " frow--flip" : "") + '" style="--d:' + ri * 110 + 'ms">' +
          '<button type="button" class="frow__art" data-agent-idx="' + idx + '" aria-haspopup="dialog" aria-label="Inspect ' + esc(a.name) + '">' +
            '<span class="frow__mono" aria-hidden="true">' + esc(a.mono || MONO[a.id]) + "</span>" + art(a.id) +
            '<span class="frow__scan" aria-hidden="true"></span></button>' +
          '<div class="frow__body">' +
            '<p class="frow__pn mono">TTN-' + esc(b.n) + "-" + String(idx + 1).padStart(2, "0") + " · " + esc(a.cluster || a.tag || "") + "</p>" +
            '<h3 class="frow__name' + (a.prime ? " frow__name--prime" : "") + '">' + esc(a.name) + "</h3>" +
            '<p class="frow__role">' + esc(a.role) + "</p>" +
            '<p class="frow__blurb">' + esc(a.blurb || a.desc) + "</p>" +
            '<div class="frow__foot"><span class="tol"><span>Authority</span><span>' + esc(a.authority || "") + "</span></span>" +
            '<button type="button" class="frow__go" data-agent-idx="' + idx + '" aria-haspopup="dialog">Inspect <i class="arr"></i></button></div>' +
          "</div></article>";
      }).join("");
      return '<section role="tabpanel" class="fpanel' + (bi === 0 ? " is-on" : "") + '" id="fpanel-' + set + "-" + b.key + '" aria-labelledby="ftab-' + set + "-" + b.key + '"' + (bi === 0 ? "" : " hidden") + ">" +
        '<header class="fpanel__h"><span class="fpanel__n mono">' + b.n + '</span><div><h3 class="fpanel__t">' + esc(b.title) + '</h3><p class="fpanel__head">' + esc(b.head) + '</p></div><p class="fpanel__text">' + esc(b.text) + "</p></header>" +
        rows + "</section>";
    }).join("");

    el.innerHTML = '<div class="ftabs" role="tablist" aria-label="TITAN fleet by structural boundary">' + tabs + '</div><div class="fpanels">' + panels + "</div>";

    var tabBtns = el.querySelectorAll("[data-ftab]"), panelEls = el.querySelectorAll(".fpanel");
    function select(i, focus) {
      tabBtns.forEach(function (t, j) { t.classList.toggle("is-on", i === j); t.setAttribute("aria-selected", i === j); t.tabIndex = i === j ? 0 : -1; });
      panelEls.forEach(function (p, j) { p.classList.toggle("is-on", i === j); p.hidden = i !== j; });
      if (focus) tabBtns[i].focus();
    }
    tabBtns.forEach(function (t, i) {
      t.tabIndex = i === 0 ? 0 : -1;
      t.addEventListener("click", function () { select(i); });
      t.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") select((i + 1) % tabBtns.length, true);
        if (e.key === "ArrowLeft") select((i - 1 + tabBtns.length) % tabBtns.length, true);
      });
    });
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
    el.classList.add("ctabs-wrap");
    var tabs = data.clusters.map(function (c, i) {
      return '<button type="button" role="tab" class="ftab' + (i === 0 ? " is-on" : "") + '" aria-selected="' + (i === 0) + '" data-ctab="' + i + '">' +
        '<span class="ftab__n mono">CLR-' + String(i + 1).padStart(2, "0") + '</span><span class="ftab__t">' + esc(c.name.replace(/ Cluster$/, "")) + '</span><span class="ftab__c mono">' + c.jobs.length + " roles</span></button>";
    }).join("");
    var panels = data.clusters.map(function (c, i) {
      var chain = c.jobs.map(function (j, ri) {
        return '<li class="cstep" style="--d:' + ri * 90 + 'ms"><span class="cstep__n mono">' + String(ri + 1).padStart(2, "0") + '</span><b>' + esc(j[0]) + "</b></li>";
      }).join('<li class="cstep__link" aria-hidden="true"></li>');
      return '<section role="tabpanel" class="fpanel cpanel' + (i === 0 ? " is-on" : "") + '"' + (i === 0 ? "" : " hidden") + ">" +
        '<div class="cpanel__top"><span class="tag tag--line"><i></i>Verified live</span><span class="mono cluster__sku">' + esc(c.sku) + "</span></div>" +
        '<h3 class="cpanel__name">' + esc(c.name) + '</h3><p class="frow__role">' + esc(c.role) + '</p><p class="cpanel__blurb">' + esc(c.blurb) + "</p>" +
        '<p class="cluster__roles-h tech">Role pipeline — hash-chained handoffs</p><ol class="cchain">' + chain + "</ol>" +
        '<button type="button" class="frow__go" data-cluster-idx="' + i + '" aria-haspopup="dialog">Inspect pipeline <i class="arr"></i></button></section>';
    }).join("");
    el.innerHTML = '<div class="ftabs" role="tablist" aria-label="TITAN agent clusters">' + tabs + '</div><div class="fpanels">' + panels + "</div>";
    var tabBtns = el.querySelectorAll("[data-ctab]"), panelEls = el.querySelectorAll(".cpanel");
    function select(i, focus) {
      tabBtns.forEach(function (t, j) { t.classList.toggle("is-on", i === j); t.setAttribute("aria-selected", i === j); t.tabIndex = i === j ? 0 : -1; });
      panelEls.forEach(function (p, j) { p.classList.toggle("is-on", i === j); p.hidden = i !== j; });
      if (focus) tabBtns[i].focus();
    }
    tabBtns.forEach(function (t, i) {
      t.tabIndex = i === 0 ? 0 : -1;
      t.addEventListener("click", function () { select(i); });
      t.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") select((i + 1) % tabBtns.length, true);
        if (e.key === "ArrowLeft") select((i - 1 + tabBtns.length) % tabBtns.length, true);
      });
    });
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
