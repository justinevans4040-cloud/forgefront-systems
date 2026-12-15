/**
 * Hollow ALL-CAPS transitional force-multiplier words in headings / hero lines.
 * Only matches fully uppercase tokens (THIS, IS, REST, OWN, …) — never title/lower case.
 */
(function () {
  var FORCE = {
    THIS: 1,
    THAT: 1,
    REST: 1,
    OWN: 1,
    NOW: 1,
    STILL: 1,
    ONLY: 1,
    YET: 1,
    BEYOND: 1,
    HERE: 1,
    THEN: 1,
    NOT: 1,
    IS: 1,
    ARE: 1,
    ALL: 1,
    ONE: 1,
    UP: 1,
    BEFORE: 1,
    AFTER: 1,
    INTO: 1,
    FROM: 1
  };

  var SELECTOR = [
    "h1",
    "h2",
    ".st",
    ".hero-line",
    ".lede",
    ".force-copy",
    "[data-hollow-force]"
  ].join(",");

  function hollowSpan(word) {
    var s = document.createElement("span");
    s.className = "hollow";
    s.textContent = word;
    return s;
  }

  function isAllCapsWord(part) {
    return /^[A-Z]{2,}$/.test(part);
  }

  function processTextNode(node) {
    var text = node.nodeValue;
    if (!text || !/[A-Z]{2,}/.test(text)) return;

    var parts = text.split(/(\b)/);
    var frag = document.createDocumentFragment();
    var changed = false;
    var prev = "";

    for (var i = 0; i < parts.length; i++) {
      var part = parts[i];
      if (!part) continue;
      var hit =
        isAllCapsWord(part) &&
        (FORCE[part] || (part === "IS" && prev === "THIS") || (part === "IS" && FORCE.IS));
      if (hit) {
        frag.appendChild(hollowSpan(part));
        changed = true;
        prev = part;
      } else {
        frag.appendChild(document.createTextNode(part));
        if (/^[A-Za-z]+$/.test(part)) prev = part;
      }
    }

    if (changed) node.parentNode.replaceChild(frag, node);
  }

  function walk(el) {
    if (!el || el.closest("code, pre, script, style, svg, button, .hollow")) return;
    var kids = Array.prototype.slice.call(el.childNodes);
    for (var i = 0; i < kids.length; i++) {
      var n = kids[i];
      if (n.nodeType === 3) processTextNode(n);
      else if (n.nodeType === 1) {
        if (n.classList && n.classList.contains("hollow")) continue;
        walk(n);
      }
    }
  }

  function run() {
    document.querySelectorAll(SELECTOR).forEach(walk);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else {
    run();
  }
})();
