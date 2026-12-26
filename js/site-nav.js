/**
 * Canonical ForgeFront header + working Request Scope modal on every page.
 * Mount: <div id="ff-site-nav" data-active="home"></div>
 * Member easter egg: localStorage.ff_backroom = "1" reveals BACKROOM.
 */
(function () {
  var EMAIL = "justin.evans4040@gmail.com";
  var SCOPE_BY_PAGE = {
    "index.html": "Athere Mesh & TITAN",
    "titan.html": "TITAN",
    "athere-mesh.html": "Athere Mesh",
    "industrial.html": "ForgeFront Factory Resilience",
    "products.html": "ForgeFront Systems",
    "wake-engine-omega.html": "Omega Engine",
    "wake-engine.html": "Omega Engine",
    "wake-engine-original.html": "Omega Engine",
    "learning-suite.html": "ForgeFront Academy",
    "terminal-forge.html": "Terminal Forge",
    "python-pal.html": "Python Pal",
    "vanguard-hud.html": "TITAN",
    "apex-suite.html": "Apex Suite",
    "custom-systems.html": "Custom Systems",
    "odin-lineforge.html": "ODIN LineForge",
    "rack-runner.html": "Rack Runner",
    "speakeasy.html": "SpeakEasy",
    "toms-internet-guide.html": "Tom's Internet Guide",
    "raffle.html": "Raffle"
  };

  function isSubdir() {
    var path = (location.pathname || "").replace(/\/+$/, "");
    var parts = path.split("/").filter(Boolean);
    return parts.length >= 2 && parts[parts.length - 2] === "wake-poker-director";
  }

  function prefix() {
    return isSubdir() ? "../" : "";
  }

  function requestScopeHref(productName) {
    var subject = productName ? "Request Scope: " + productName : "Request Scope";
    return "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject);
  }

  function currentPage() {
    var path = (location.pathname || "").replace(/\/+$/, "");
    if (!path || path === "/") return "index.html";
    var parts = path.split("/").filter(Boolean);
    var file = parts[parts.length - 1] || "index.html";
    if (isSubdir()) return "Poker Director";
    return file;
  }

  function currentProduct() {
    var page = currentPage();
    if (page === "Poker Director") return "Poker Director";
    return SCOPE_BY_PAGE[page] || "ForgeFront Systems";
  }

  function parseProductFromHref(href) {
    if (!href) return currentProduct();
    var m = href.match(/[?&]subject=([^&]+)/i);
    if (!m) return currentProduct();
    try {
      var decoded = decodeURIComponent(m[1]).trim();
      var cleaned = decoded.replace(/^Request\s+Scope\s*:?\s*/i, "").trim();
      return cleaned || currentProduct();
    } catch (e) {
      return currentProduct();
    }
  }

  function ensureFooterContact() {
    var footer = document.querySelector("footer");
    if (!footer) return;
    if (footer.querySelector('a[href^="mailto:' + EMAIL + '"]')) return;
    var p = document.createElement("p");
    p.className = "ff-contact";
    p.innerHTML =
      'Contact: <a href="' +
      requestScopeHref(currentProduct()) +
      '">' +
      EMAIL +
      "</a>";
    footer.appendChild(p);
  }

  /* ---- Working Request Scope Modal (fixes silent browser mailto: no-ops) ---- */
  var scopeModalEl = null;

  function buildScopeText() {
    var prod = (document.getElementById("ff-scope-product").value || currentProduct()).trim();
    var env = document.getElementById("ff-scope-env").value;
    var llm = document.getElementById("ff-scope-llm").value;
    var notes = (document.getElementById("ff-scope-notes").value || "").trim();
    var subject = "Request Scope: " + prod;
    var lines = [
      "Hi Justin,",
      "",
      "I would like to request scope / a technical walkthrough for ForgeFront Systems.",
      "",
      "Product / Focus: " + prod,
      "Deployment Environment: " + env,
      "Preferred Model Stack: " + llm,
      "Page: " + window.location.href
    ];
    if (notes) {
      lines.push("", "Notes / Goals:", notes);
    }
    lines.push("", "Best,");
    return { subject: subject, body: lines.join("\n") };
  }

  function syncScopeLinks() {
    var data = buildScopeText();
    var gmailUrl =
      "https://mail.google.com/mail/?view=cm&fs=1&to=" +
      encodeURIComponent(EMAIL) +
      "&su=" +
      encodeURIComponent(data.subject) +
      "&body=" +
      encodeURIComponent(data.body);
    var mailtoUrl =
      "mailto:" +
      EMAIL +
      "?subject=" +
      encodeURIComponent(data.subject) +
      "&body=" +
      encodeURIComponent(data.body);
    var gmailBtn = document.getElementById("ff-scope-gmail");
    var mailtoBtn = document.getElementById("ff-scope-mailto");
    if (gmailBtn) gmailBtn.href = gmailUrl;
    if (mailtoBtn) mailtoBtn.href = mailtoUrl;
  }

  function copyText(text, statusMsg) {
    var status = document.getElementById("ff-scope-status");
    function ok() {
      if (status) status.textContent = statusMsg;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(ok).catch(function () {
        fallbackCopy(text, ok);
      });
    } else {
      fallbackCopy(text, ok);
    }
  }

  function fallbackCopy(text, cb) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      if (cb) cb();
    } catch (e) {}
    document.body.removeChild(ta);
  }

  function ensureScopeModal() {
    if (scopeModalEl) return scopeModalEl;
    var wrap = document.createElement("div");
    wrap.className = "ff-scope-backdrop";
    wrap.id = "ff-scope-modal";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-labelledby", "ff-scope-heading");
    wrap.setAttribute("data-lenis-prevent", "");
    wrap.innerHTML =
      '<div class="ff-scope-dialog" data-lenis-prevent>' +
      '  <div class="ff-scope-head">' +
      '    <button type="button" class="ff-scope-close" id="ff-scope-close">CLOSE</button>' +
      '    <div class="ff-scope-kicker">ForgeFront Systems · Direct Scope Request</div>' +
      '    <h2 class="ff-scope-title" id="ff-scope-heading">Request Scope</h2>' +
      '    <p class="ff-scope-sub">Tell us what you want to deploy and how you run models. Open a pre-filled draft in Gmail, your mail app, or copy the brief in one click.</p>' +
      "  </div>" +
      '  <div class="ff-scope-body">' +
      '    <div class="ff-scope-direct">' +
      '      <div><span class="ff-scope-direct-label">Direct Founder Email</span><span class="ff-scope-direct-addr">' + EMAIL + "</span></div>" +
      '      <button type="button" class="ff-scope-mini-btn" id="ff-scope-copy-email">Copy Email</button>' +
      "    </div>" +
      '    <div class="ff-scope-field">' +
      '      <label for="ff-scope-product">Product / Focus</label>' +
      '      <input id="ff-scope-product" type="text" value="Athere Mesh &amp; TITAN" autocomplete="off">' +
      "    </div>" +
      '    <div class="ff-scope-row">' +
      '      <div class="ff-scope-field">' +
      '        <label for="ff-scope-env">Deployment Environment</label>' +
      '        <select id="ff-scope-env">' +
      '          <option value="On-Premise / Customer Hardware">On-Premise / Customer Hardware</option>' +
      '          <option value="Air-Gapped / ITAR / CMMC">Air-Gapped / ITAR / CMMC</option>' +
      '          <option value="Private VPC (AWS / Azure / GCP)">Private VPC (AWS / Azure / GCP)</option>' +
      '          <option value="Windows Desktop / Workstation">Windows Desktop / Workstation</option>' +
      '          <option value="Evaluating / Pilot Discovery">Evaluating / Pilot Discovery</option>' +
      "        </select>" +
      "      </div>" +
      '      <div class="ff-scope-field">' +
      '        <label for="ff-scope-llm">Preferred Model Stack</label>' +
      '        <select id="ff-scope-llm">' +
      '          <option value="Model-Agnostic (Local + Commercial APIs)">Model-Agnostic (Local + APIs)</option>' +
      '          <option value="Local Open-Weights (Ollama / vLLM)">Local Open-Weights (Ollama / vLLM)</option>' +
      '          <option value="Google DeepMind / Gemini (BYOK)">Google DeepMind / Gemini (BYOK)</option>' +
      '          <option value="OpenAI / Anthropic / Meta (BYOK)">OpenAI / Anthropic / Meta (BYOK)</option>' +
      '          <option value="No LLM Required / Standalone App">No LLM Required / Standalone App</option>' +
      "        </select>" +
      "      </div>" +
      "    </div>" +
      '    <div class="ff-scope-field">' +
      '      <label for="ff-scope-notes">Name, Organization &amp; Goals (Optional)</label>' +
      '      <textarea id="ff-scope-notes" placeholder="e.g., 30-machine aerospace shop looking for a 90-day local verification pilot, or engineering team evaluating TITAN..."></textarea>' +
      "    </div>" +
      '    <div class="ff-scope-actions">' +
      '      <a class="ff-scope-btn ff-scope-btn--primary" id="ff-scope-gmail" href="#" target="_blank" rel="noopener">Open in Gmail</a>' +
      '      <a class="ff-scope-btn ff-scope-btn--secondary" id="ff-scope-mailto" data-direct-mailto="1" href="#">Open Mail App</a>' +
      '      <button type="button" class="ff-scope-btn ff-scope-btn--secondary" id="ff-scope-copy-brief">Copy Scope Brief</button>' +
      "    </div>" +
      '    <div class="ff-scope-status" id="ff-scope-status" aria-live="polite"></div>' +
      "  </div>" +
      "</div>";

    document.body.appendChild(wrap);
    scopeModalEl = wrap;

    var closeBtn = document.getElementById("ff-scope-close");
    function close() {
      wrap.classList.remove("is-open");
      document.body.style.overflow = "";
      if (window.ForgeFrontLenis) window.ForgeFrontLenis.start();
    }
    closeBtn.addEventListener("click", close);
    wrap.addEventListener("click", function (e) {
      if (e.target === wrap) close();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && wrap.classList.contains("is-open")) close();
    });

    ["ff-scope-product", "ff-scope-env", "ff-scope-llm", "ff-scope-notes"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) {
        el.addEventListener("input", syncScopeLinks);
        el.addEventListener("change", syncScopeLinks);
      }
    });

    document.getElementById("ff-scope-copy-email").addEventListener("click", function () {
      copyText(EMAIL, "Copied " + EMAIL + " to clipboard.");
    });
    document.getElementById("ff-scope-copy-brief").addEventListener("click", function () {
      var data = buildScopeText();
      copyText("To: " + EMAIL + "\nSubject: " + data.subject + "\n\n" + data.body, "Scope brief copied — paste into any email client.");
    });

    return wrap;
  }

  function openScopeModal(productName) {
    var modal = ensureScopeModal();
    var prodInput = document.getElementById("ff-scope-product");
    var status = document.getElementById("ff-scope-status");
    if (prodInput) prodInput.value = productName || currentProduct();
    if (status) status.textContent = "";
    syncScopeLinks();
    modal.classList.add("is-open");
    document.body.style.overflow = "hidden";
    if (window.ForgeFrontLenis) window.ForgeFrontLenis.stop();
    var closeBtn = document.getElementById("ff-scope-close");
    if (closeBtn) closeBtn.focus();
  }

  document.addEventListener("click", function (e) {
    var link = e.target && e.target.closest ? e.target.closest('a[href^="mailto:"]') : null;
    if (!link) return;
    if (link.getAttribute("data-direct-mailto") === "1") return;
    e.preventDefault();
    openScopeModal(parseProductFromHref(link.getAttribute("href")));
  });

  window.ForgeFrontScope = { open: openScopeModal };

  /* ---- Mount unified navigation (FORGED HUD information architecture) ---- */
  var mount = document.getElementById("ff-site-nav");
  if (mount) {
    var active = (mount.getAttribute("data-active") || "").toLowerCase();
    var base = prefix();
    var member = false;
    try {
      member = localStorage.getItem("ff_backroom") === "1";
    } catch (e) {}

    var GROUPS = [
      { key: "platform", label: "Platform", match: ["home", "titan", "mesh", "industrial", "vanguard"], items: [
        ["titan.html", "01", "TITAN", "Mission control with an independent auditor"],
        ["athere-mesh.html", "02", "Athere Mesh", "Model-agnostic private AI layer under TITAN"],
        ["index.html#factory-resilience", "03", "Factory Resilience", "Shop-floor disruption recovery"],
        ["industrial.html", "04", "Industrial Core", "Structured prompt-node workbench"]
      ] },
      { key: "agents", label: "Agents", match: ["crew", "clusters"], items: [
        ["titan.html#agents", "A1", "TITAN Fleet", "Ten named roles and what each cannot do"],
        ["titan.html#clusters", "A2", "Agent Clusters", "22 chained roles across 3 clusters"]
      ] },
      { key: "academy", label: "Academy", match: ["academy", "terminal", "pythonpal"], items: [
        ["learning-suite.html", "L1", "ForgeFront Academy", "Job training built to pass a real exam"],
        ["terminal-forge.html", "L2", "Terminal Forge", "Bilingual command-line lab"],
        ["python-pal.html", "L3", "Python Pal", "Python from zero, English and Spanish"]
      ] },
      { key: "apps", label: "Apps", match: ["fleet", "omega", "apex", "custom", "odin", "rackrunner", "speakeasy", "toms", "raffle", "poker"], items: [
        ["products.html", "P0", "All apps", "Every ForgeFront product, grouped"],
        ["wake-engine-omega.html", "P1", "Omega Engine", "Local-first content studio for Windows"],
        ["products.html#store", "P2", "Microsoft Store apps", "SpeakEasy, Python Pal, RackRunner and more"],
        ["products.html#payhip-cross", "P2b", "Payhip + Store checkout", "Buy Android APKs and Windows apps"],
        ["custom-systems.html", "P3", "Custom Systems", "Built around how your shop works"]
      ] }
    ];

    function dropItem(it) {
      return '<a href="' + base + it[0] + '"><span class="n">' + it[1] + "</span><b>" + it[2] + "</b><span>" + it[3] + "</span></a>";
    }
    var links = GROUPS.map(function (g) {
      var cur = g.match.indexOf(active) !== -1 ? " is-cur" : "";
      return '<li class="ffx-has' + cur + '"><button type="button" aria-expanded="false">' + g.label + '<i aria-hidden="true"></i></button><div class="ffx-drop">' + g.items.map(dropItem).join("") + "</div></li>";
    }).join("");
    if (member) {
      links += '<li><a class="ff-member" href="' + base + 'backroom.html"' + (active === "backroom" ? ' aria-current="page"' : "") + ">Backroom</a></li>";
    }

    var html =
      '<a class="skip" href="#main">Skip to content</a>' +
      '<nav class="ffx-nav" aria-label="Primary"><div class="ffx-nav__bar">' +
      '<a class="ffx-brand" href="' + base + 'index.html" aria-label="ForgeFront Systems home"><img src="' + base + 'assets/forgefront-animated-logo.png" alt="" width="38" height="38"><span><b>ForgeFront</b><small>SYSTEMS · LAS VEGAS NV</small></span></a>' +
      '<ul class="ffx-links" id="ff-nav-links">' + links + "</ul>" +
      '<a class="btn btn--pri btn--sm ffx-cta" data-magnetic="0.25" href="' + requestScopeHref(currentProduct()) + '">Request Scope <i class="arr"></i></a>' +
      '<button type="button" class="ffx-toggle" aria-expanded="false" aria-controls="ff-nav-links" aria-label="Menu"><i></i><i></i></button>' +
      "</div></nav>";

    mount.outerHTML = html;

    var nav = document.querySelector(".ffx-nav");
    var toggle = document.querySelector(".ffx-toggle");
    var list = document.getElementById("ff-nav-links");
    if (nav && toggle && list) {
      nav.setAttribute("data-lenis-prevent", "");
      list.setAttribute("data-lenis-prevent", "");
      var closeDrops = function (except) {
        Array.prototype.forEach.call(list.querySelectorAll(".ffx-has"), function (li) {
          if (li !== except) { li.classList.remove("is-open"); li.querySelector("button").setAttribute("aria-expanded", "false"); }
        });
      };
      var setOpen = function (open) {
        nav.classList.toggle("is-open", open);
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        document.body.classList.toggle("ffx-lock", open);
        if (window.ForgeFrontLenis) { open ? window.ForgeFrontLenis.stop() : window.ForgeFrontLenis.start(); }
        if (!open) closeDrops(null);
      };
      toggle.addEventListener("click", function () { setOpen(!nav.classList.contains("is-open")); });
      Array.prototype.forEach.call(list.querySelectorAll(".ffx-has"), function (li) {
        var btn = li.querySelector("button");
        btn.addEventListener("click", function (e) {
          e.stopPropagation();
          var open = !li.classList.contains("is-open");
          closeDrops(li);
          li.classList.toggle("is-open", open);
          btn.setAttribute("aria-expanded", open ? "true" : "false");
        });
        if (window.matchMedia("(hover: hover)").matches) {
          var t = 0;
          li.addEventListener("pointerenter", function () { if (nav.classList.contains("is-open")) return; clearTimeout(t); closeDrops(li); li.classList.add("is-open"); btn.setAttribute("aria-expanded", "true"); });
          li.addEventListener("pointerleave", function () { if (nav.classList.contains("is-open")) return; t = setTimeout(function () { li.classList.remove("is-open"); btn.setAttribute("aria-expanded", "false"); }, 160); });
        }
      });
      list.addEventListener("click", function (e) { if (e.target && e.target.closest && e.target.closest("a")) setOpen(false); });
      document.addEventListener("click", function (e) { if (!nav.contains(e.target)) closeDrops(null); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape") { setOpen(false); closeDrops(null); } });
    }
  }

  /* ---- Unified footer: replaces each page's footer, keeps its own line as the tagline ---- */
  function mountFooter() {
    var base = prefix();
    var old = document.querySelector("body > footer, footer#ff-foot, footer");
    if (!old || old.classList.contains("ffx-foot") || document.body.getAttribute("data-footer") === "keep") return;
    var tagline = old.getAttribute("data-tagline") || "Athere Mesh — TITAN — ForgeFront Factory Resilience — Las Vegas, NV";
    var col = function (title, rows) {
      return "<div><h4>" + title + "</h4><ul>" + rows.map(function (r) { return '<li><a href="' + (r[0].indexOf("mailto:") === 0 || r[0].indexOf("http") === 0 ? r[0] : base + r[0]) + '"' + (r[0].indexOf("http") === 0 ? ' rel="noopener" target="_blank"' : "") + ">" + r[1] + "</a></li>"; }).join("") + "</ul></div>";
    };
    var f = document.createElement("footer");
    f.className = "ffx-foot";
    f.innerHTML =
      '<div class="wrap">' +
      '<p class="ffx-foot__big" aria-hidden="true">Forge<span>Front</span></p>' +
      '<div class="ffx-foot__grid">' +
      '<div class="ffx-foot__brand"><img src="' + base + 'assets/wake-emblem-original.png" alt="WAKE Industries emblem" width="84" height="84" loading="lazy">' +
      "<p>ForgeFront Systems is the build-and-deliver arm of WAKE Industries. " + tagline + ".</p>" +
      '<a class="lnk" href="' + requestScopeHref(currentProduct()) + '">' + EMAIL + "</a></div>" +
      col("Platform", [["titan.html", "TITAN"], ["athere-mesh.html", "Athere Mesh"], ["index.html#factory-resilience", "Factory Resilience"], ["titan.html#clusters", "Agent Clusters"], ["industrial.html", "Industrial Core"]]) +
      col("Academy", [["learning-suite.html", "ForgeFront Academy"], ["terminal-forge.html", "Terminal Forge"], ["python-pal.html", "Python Pal"], ["toms-internet-guide.html", "Tom's Internet Guide"]]) +
      col("Apps", [["products.html", "All apps"], ["wake-engine-omega.html", "Omega Engine"], ["speakeasy.html", "SpeakEasy"], ["rack-runner.html", "RackRunner"], ["odin-lineforge.html", "ODIN LineForge"], ["apex-suite.html", "Apex Suite"], ["wake-poker-director/index.html", "Poker Director"]]) +
      col("Company", [[requestScopeHref(currentProduct()), "Request Scope"], ["custom-systems.html", "Custom Systems"], ["wake-engine-original.html", "WAKE Engine V6"], ["raffle.html", "Raffle tickets"]]) +
      "</div>" +
      '<div class="ffx-foot__base"><span>© 2026 <a href="' + base + 'index.html">ForgeFront Systems</a> by WAKE Industries. All rights reserved.</span><span>Las Vegas, NV · Built on hardware you control</span></div>' +
      "</div>";
    old.replaceWith(f);
  }

  function onReady() {
    ensureFooterContact();
    mountFooter();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", onReady);
  } else {
    onReady();
  }
})();
