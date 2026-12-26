/**
 * Additive checkout helpers — mounts into empty placeholders only (never replaces catalog).
 */
(function () {
  "use strict";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[c];
    });
  }

  function scopeMail(product) {
    return (
      "mailto:justin.evans4040@gmail.com?subject=" +
      encodeURIComponent("Request Scope: " + product)
    );
  }

  function renderIntro(host) {
    var C = window.FF_COMMERCE;
    if (!host || !C) return;
    host.innerHTML =
      '<div class="shop-intro plate" data-reveal id="payhip-cross"><span class="in"><span class="reg tl"></span><span class="reg br"></span>' +
      '<p class="k" style="margin:0 0 10px"><span class="pn">CHK</span> Payhip ↔ this site</p>' +
      '<p class="shop-intro__lede">Same ForgeFront apps whether you land on <strong>Payhip</strong>, the <strong>Microsoft Store</strong>, or here. Read the product on this site — checkout is one click away on the store you prefer.</p>' +
      '<div class="btn-row shop-intro__acts">' +
      '<a class="btn btn--pri" data-magnetic href="' +
      esc(C.msStoreSearch) +
      '" target="_blank" rel="noopener noreferrer">Microsoft Store — all ForgeFront apps <i class="arr"></i></a>' +
      '<a class="btn btn--ghost" data-magnetic href="#store">Payhip + Store buttons below</a>' +
      '<a class="btn btn--ghost" data-magnetic href="#referral">Android referral program</a>' +
      "</div></span></div>";
  }

  function academyRow(a, i) {
    return (
      '<article class="shelf-row plate academy-shop-row" data-reveal style="--d:' +
      i * 60 +
      'ms"><div class="in">' +
      '<div class="shelf-row__body">' +
      '<p class="app-card__k">' +
      esc(a.chip) +
      "</p>" +
      '<h3 class="app-card__t" style="margin:6px 0 8px">' +
      esc(a.name) +
      "</h3>" +
      '<p class="app-card__d">' +
      esc(a.blurb) +
      "</p></div>" +
      '<div class="shelf-row__act">' +
      '<a class="btn btn--sm btn--pri" data-magnetic href="' +
      esc(a.learn) +
      '">Open in Academy <i class="arr"></i></a>' +
      '<a class="btn btn--sm btn--ghost" data-magnetic href="' +
      esc(scopeMail(a.scope)) +
      '">Request access</a>' +
      '<a class="btn btn--sm btn--ghost" data-magnetic href="products.html#store">Paid apps ↗</a>' +
      "</div></div></article>"
    );
  }

  function renderAcademy(host) {
    var C = window.FF_COMMERCE;
    if (!host || !C || !C.academy) return;
    host.innerHTML =
      '<section class="cat" id="academy-checkout" aria-labelledby="academy-checkout-title">' +
      '<div class="cat__h"><div><p class="k"><span class="pn">+</span> Academy checkout paths</p>' +
      '<h2 class="d3" id="academy-checkout-title">Course pages + <em>where to pay.</em></h2></div>' +
      "<p>Everything above stays as-is. These buttons add a clear path from each live Academy app to checkout (Payhip / Microsoft Store) or a scope request.</p></div>" +
      '<div class="shelf academy-shop-shelf">' +
      C.academy.map(academyRow).join("") +
      "</div></section>";
  }

  function boot() {
    renderIntro(document.getElementById("ff-shop-intro"));
    renderAcademy(document.getElementById("ff-academy-shop"));
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();