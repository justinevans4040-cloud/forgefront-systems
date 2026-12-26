(function () {
  var tools = window.ARMORY_TOOLS || [];
  var grid = document.getElementById("armory-grid");
  var filters = document.getElementById("armory-filters");
  if (!grid || !tools.length) return;

  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[c];
    });
  };

  function pill(cls, text) {
    return '<span class="armory-pill ' + cls + '">' + esc(text) + "</span>";
  }

  function render(list) {
    grid.innerHTML = list
      .map(function (t) {
        var pills = pill("", t.platform);
        if (t.priceAndroid) pills += pill("", "Android " + t.priceAndroid);
        var foot = "";
        if (t.store) {
          foot +=
            '<a class="armory-pill armory-pill--or" href="' +
            esc(t.store) +
            '" target="_blank" rel="noopener">' +
            esc(t.storeLabel || "Microsoft Store") +
            "</a>";
        }
        if (t.android) {
          foot +=
            '<a class="armory-pill" href="' +
            esc(t.android) +
            '" target="_blank" rel="noopener">' +
            esc(t.androidLabel || "Buy Android") +
            "</a>";
        }
        if (t.page) foot += '<a class="armory-pill" href="' + esc(t.page) + '">Tool page</a>';
        if (t.scope) {
          foot +=
            '<a class="armory-pill" href="' + esc(t.scope) + '">' + esc(t.scopeLabel || "Request Scope") + "</a>";
        }
        return (
          '<article class="armory-card" data-id="' +
          esc(t.id) +
          '"><div class="armory-card__img"><img src="' +
          esc(t.image) +
          '" alt="" loading="lazy" width="800" height="500"></div><div class="armory-card__meta">' +
          pills +
          '<span class="armory-card__k">' +
          esc(t.family) +
          '</span><h2 class="armory-card__t">' +
          esc(t.name) +
          '</h2><p class="armory-card__d">' +
          esc(t.blurb) +
          '</p></div><div class="armory-card__foot">' +
          foot +
          "</div></article>"
        );
      })
      .join("");
  }

  render(tools);

  if (filters) {
    filters.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-filter]");
      if (!btn) return;
      var key = btn.getAttribute("data-filter");
      filters.querySelectorAll("[data-filter]").forEach(function (b) {
        b.classList.toggle("is-active", b === btn);
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      if (key === "all") render(tools);
      else render(tools.filter(function (t) { return (t.filter || []).indexOf(key) >= 0; }));
    });
  }
})();