/* Minimal Lenis-compatible smooth scroll (restored 2026-12-15 — the vendored
   file never made it into the GitHub mirror, so forged.js smooth() 404'd).
   Wheel-only inertial scrolling; touch/keyboard stay native. API surface used
   by forged.js: new Lenis({lerp, wheelMultiplier, anchors:{offset}}),
   lenis.raf(t), lenis.stop(), lenis.start(). */
export default class Lenis {
  constructor(opts = {}) {
    this.lerp = opts.lerp ?? 0.1;
    this.wheelMultiplier = opts.wheelMultiplier ?? 1;
    this.anchorOffset = opts.anchors?.offset ?? 0;
    this.target = scrollY;
    this.current = scrollY;
    this.stopped = false;
    this.animating = false;
    this._wheel = (e) => {
      if (this.stopped || e.ctrlKey || e.metaKey) return;
      if (e.target.closest?.(".fx-modal,.ffx-nav.is-open,textarea,select,[data-lenis-prevent]")) return;
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? innerHeight : 1;
      const max = document.documentElement.scrollHeight - innerHeight;
      this.target = Math.max(0, Math.min(max,
        this.target + e.deltaY * unit * this.wheelMultiplier));
      this.animating = true;
    };
    this._scroll = () => {
      if (!this.animating) { this.target = scrollY; this.current = scrollY; }
    };
    this._click = (e) => {
      const a = e.target.closest?.('a[href^="#"]');
      if (!a || this.stopped) return;
      const id = a.getAttribute("href").slice(1);
      const el = id && document.getElementById(id);
      if (!el) return;
      e.preventDefault();
      const max = document.documentElement.scrollHeight - innerHeight;
      this.target = Math.max(0, Math.min(max,
        el.getBoundingClientRect().top + scrollY + this.anchorOffset));
      this.animating = true;
      history.replaceState(null, "", "#" + id);
    };
    addEventListener("wheel", this._wheel, { passive: false });
    addEventListener("scroll", this._scroll, { passive: true });
    document.addEventListener("click", this._click);
  }
  raf() {
    if (this.stopped || !this.animating) return;
    this.current += (this.target - this.current) * this.lerp;
    if (Math.abs(this.target - this.current) < 0.4) {
      this.current = this.target;
      this.animating = false;
    }
    scrollTo(0, this.current);
  }
  stop() { this.stopped = true; this.animating = false; this.target = scrollY; this.current = scrollY; }
  start() { this.stopped = false; this.target = scrollY; this.current = scrollY; }
  destroy() {
    removeEventListener("wheel", this._wheel);
    removeEventListener("scroll", this._scroll);
    document.removeEventListener("click", this._click);
  }
}
