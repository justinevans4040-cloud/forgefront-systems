(function () {
  var tools = window.ARMORY_TOOLS || [];
  var grid = document.getElementById("armory-grid");
  var filters = document.getElementById("armory-filters");
  var spotlight = document.getElementById("armory-spotlight");
  if (!grid || !tools.length) return;
  var featured = tools.find(function (t) {
    return t.featured;
  });

  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[c];
    });
  };

  function emblemTile(emblem, name) {
    var mark = esc(emblem || name.slice(0, 2).toUpperCase());
    return (
      '<div class="armory-emblem" role="img" aria-label="' +
      esc(name) +
      '"><svg viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#2e3338"/><stop offset="100%" stop-color="#121416"/></linearGradient></defs><rect width="120" height="120" rx="16" fill="url(#g)"/><path d="M24 88 L60 28 L96 88 Z" fill="none" stroke="#ff5b1f" stroke-width="2.5" opacity=".85"/><circle cx="60" cy="62" r="10" fill="#ff5b1f" opacity=".9"/></svg><span class="armory-emblem__txt">' +
      mark +
      "</span></div>"
    );
  }

  function cardMedia(t) {
    var fallback = t.imageSvg || t.imageJpg || t.imageRaster;
    var parts = [];
    if (t.image) {
      parts.push('<source type="image/webp" srcset="' + esc(t.image) + '">');
    }
    var raster = fallback || t.image || "";
    if (raster) {
      return (
        '<div class="armory-card__img">' +
        "<picture>" +
        parts.join("") +
        '<img src="' +
        esc(raster) +
        '" alt="" loading="lazy" width="800" height="500" decoding="async">' +
        "</picture></div>"
      );
    }
    return '<div class="armory-card__img armory-card__img--emblem">' + emblemTile(t.emblem, t.name) + "</div>";
  }

  function pill(cls, text) {
    return '<span class="armory-pill ' + cls + '">' + esc(text) + "</span>";
  }

  function wireImages(root) {
    root.querySelectorAll(".armory-card__img img").forEach(function (img) {
      if (img.dataset.wired) return;
      img.dataset.wired = "1";
      img.addEventListener("error", function onErr() {
        img.removeEventListener("error", onErr);
        var card = img.closest(".armory-card");
        var id = card && card.getAttribute("data-id");
        var tool = tools.find(function (x) {
          return x.id === id;
        });
        var box = img.closest(".armory-card__img");
        if (!box || !tool) return;
        box.classList.add("armory-card__img--emblem");
        box.innerHTML = emblemTile(tool.emblem, tool.name);
      });
    });
  }

  function renderSpotlight(t) {
    if (!spotlight || !t) {
      if (spotlight) spotlight.innerHTML = "";
      return;
    }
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
        esc(t.androidLabel || "Payhip — Android APK") +
        "</a>";
    }
  if (t.page) foot += '<a class="armory-pill" href="' + esc(t.page) + '">Tool page</a>';
    spotlight.innerHTML =
      '<article class="armory-spotlight__card" data-id="' +
      esc(t.id) +
      '"><div class="armory-spotlight__media">' +
      cardMedia(t) +
      '</div><div class="armory-spotlight__copy"><div class="armory-spotlight__tags">' +
      '<span class="armory-pill armory-pill--or">Featured</span>' +
      (t.priceAndroid
        ? '<span class="armory-pill armory-pill--price">' + esc(String(t.priceAndroid).replace(/^From\s+/i, "")) + "</span>"
        : "") +
      "</div>" +
      '<h2 class="armory-spotlight__title">' +
      esc(t.name) +
      '</h2><p class="armory-spotlight__blurb">' +
      esc(t.blurb) +
      '</p><div class="armory-spotlight__foot">' +
      foot +
      "</div></article>";
    wireImages(spotlight);
  }

  function render(list) {
    grid.innerHTML = list
      .map(function (t) {
        var pills = pill("", t.platform);
        var priceBadge = t.priceAndroid
          ? '<span class="armory-card__price">From ' + esc(t.priceAndroid) + "</span>"
          : "";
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
          '">' +
          cardMedia(t) +
          '<div class="armory-card__meta">' +
          pills +
          priceBadge +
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
    wireImages(grid);
  }

  renderSpotlight(featured);
  render(
    featured
      ? tools.filter(function (t) {
          return t.id !== featured.id;
        })
      : tools
  );

  if (filters) {
    filters.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-filter]");
      if (!btn) return;
      var key = btn.getAttribute("data-filter");
      filters.querySelectorAll("[data-filter]").forEach(function (b) {
        b.classList.toggle("is-active", b === btn);
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      if (key === "all") {
        renderSpotlight(featured);
        render(
          tools.filter(function (t) {
            return !featured || t.id !== featured.id;
          })
        );
      } else {
        renderSpotlight(null);
        render(
          tools.filter(function (t) {
            return (t.filter || []).indexOf(key) >= 0;
          })
        );
      }
    });
  }
})();