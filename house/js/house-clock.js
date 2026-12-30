// House clock and status chips: the one way every puzzle game shows its counters and its clock (consistency
// pass, 2026-12-30). Load after house-kit.js, with ../house/css/house-status.css.
//
// The status strip, just under the pickers (house-status.css):
//   <div class="hs-strip"><div class="hs-left"><span class="hs-chip" id="prog"></span></div>
//     <span class="hs-chip hs-clock" id="clock"></span></div>
//
// Info chips (counters are not buttons):
//   HOUSE_STATUS.chip(el, [["Steps", 12], ["Par", 14]])   -> STEPS 12 · PAR 14
//   HOUSE_STATUS.chip(el, [["Words", "0/4"]])
//
// The clock (pauses by itself while the tab is hidden or any dialog / sheet / How to play is open):
//   const clock = HOUSE_CLOCK.make({ el: $("clock") });   // el: the clock chip
//   clock.start(savedSeconds)   // count on from there (0 for a fresh board)
//   clock.stop()                // returns the seconds (a win, a new board)
//   clock.reset()               // 0:00, stopped
//   clock.best = 65             // shows "BEST 1:05" (null hides it); keep the game's own best saves
//   clock.sec                   // the seconds so far (save them with the board if the game keeps boards)
//   options: onTick(sec) every second while running; pauseWhen() -> true to pause for a game's own overlay;
//            pauseSel: extra CSS selectors of overlays that pause it when visible.
//
// "Show the clock" (one arcade-wide switch, like cozy.colour-marks): localStorage cozy.show-clock = "off" hides
// every clock chip; anything else shows it. A hidden clock still counts and the game still saves bests.
//   HOUSE_CLOCK.shown()                       -> true / false
//   HOUSE_CLOCK.mountSwitch(parent, before?)  -> adds the quiet "Show the clock" switch (Settings, or the How to
//                                                play footer for games without Settings); taps never close a sheet.
(function () {
  "use strict";
  const KEY = "cozy.show-clock";
  const shown = () => { try { return localStorage.getItem(KEY) !== "off"; } catch (e) { return true; } };
  const fmt = (sec) => {
    sec = Math.max(0, Math.floor(sec || 0));
    const h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60, s = sec % 60;
    return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(s).padStart(2, "0");
  };
  const esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // an info chip: [[label, value], ...]; a part with no label shows just its value
  function chip(el, parts) {
    if (!el) return;
    const html = parts.filter(Boolean).map(([l, v], i) =>
      (i ? '<i class="hs-dot" aria-hidden="true"></i>' : "") +
      (l ? '<span class="hs-l">' + esc(l) + "</span>" : "") + '<b class="hs-v">' + esc(v) + "</b>").join("");
    if (el.__hs !== html) { el.__hs = html; el.innerHTML = html; }
  }

  const clocks = [];
  function applyShown() { const on = shown(); clocks.forEach((c) => { if (c.el) c.el.classList.toggle("hs-off", !on); }); }

  // is anything covering the game? (a native dialog, a house sheet or modal, an aria-modal box)
  const COVER = 'dialog[open], .modal, .sheet-back, [aria-modal="true"], [role="dialog"]';
  function showing(el) {
    if (el.hidden) return false;
    const r = el.getClientRects(); if (!r.length) return false;
    const st = getComputedStyle(el);
    return st.display !== "none" && st.visibility !== "hidden" && +st.opacity > 0.05;
  }
  function covered(extra) {
    if (document.hidden) return true;
    const list = document.querySelectorAll(extra ? COVER + "," + extra : COVER);
    for (const el of list) {
      if (el.closest("[data-clock-ignore]")) continue;
      if (el.tagName === "DIALOG" ? el.open : showing(el)) return true;
    }
    return false;
  }

  function make(opt = {}) {
    let acc = 0, run = false, last = 0, best = null, lastWhole = -1, timer = 0;
    const c = {
      el: opt.el || null,
      get sec() { return Math.floor(acc); },
      get running() { return run; },
      get best() { return best; },
      set best(v) { best = (v == null || !isFinite(v)) ? null : v; render(); },
      start(from) { if (from != null) acc = +from || 0; run = true; last = performance.now(); tick(); render(); return c; },
      stop() { if (run) { step(); run = false; } render(); return Math.floor(acc); },
      reset(to) { run = false; acc = +to || 0; render(); return c; },
      render, fmt,
    };
    function paused() { return covered(opt.pauseSel) || (opt.pauseWhen && opt.pauseWhen()); }
    function step() { const now = performance.now(); const d = (now - last) / 1000; last = now; if (d > 0 && d < 5 && !paused()) acc += d; }
    function tick() {
      clearTimeout(timer);
      if (!run) return;
      step();
      const w = Math.floor(acc);
      if (w !== lastWhole) { lastWhole = w; render(); if (opt.onTick) try { opt.onTick(w); } catch (e) {} }
      timer = setTimeout(tick, 250);
    }
    function render() {
      if (!c.el) return;
      chip(c.el, [["Time", fmt(acc)], best != null ? ["Best", fmt(best)] : null]);
      c.el.classList.toggle("hs-off", !shown());
      c.el.setAttribute("aria-label", "Time " + fmt(acc) + (best != null ? ", best " + fmt(best) : ""));
    }
    document.addEventListener("visibilitychange", () => { if (run) { last = performance.now(); } });
    clocks.push(c); render();
    return c;
  }

  function mountSwitch(parent, before) {
    if (!parent) return null;
    const b = document.createElement("button");
    b.type = "button"; b.className = "hs-sw"; b.setAttribute("role", "switch");
    b.innerHTML = '<span class="sw" aria-hidden="true"></span>Show the clock';
    const sync = () => b.setAttribute("aria-checked", shown() ? "true" : "false");
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      try { localStorage.setItem(KEY, shown() ? "off" : "on"); } catch (err) {}
      sync(); applyShown(); window.dispatchEvent(new Event("house:clock"));
    });
    sync(); parent.insertBefore(b, before || null);
    return b;
  }
  window.addEventListener("storage", (e) => { if (e.key === KEY) applyShown(); });

  window.HOUSE_STATUS = { chip, fmt };
  window.HOUSE_CLOCK = { make, shown, mountSwitch, fmt, KEY };
})();
