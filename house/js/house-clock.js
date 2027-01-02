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
//   clock.best = 65             // shows "BEST 1:05" (null shows "BEST –:––", no best yet); keep the game's own best saves
//   clock.sec                   // the seconds so far (save them with the board if the game keeps boards)
//   clock.won(sec)              // a win: note a new best for the friends' letters (the best setter does it by itself
//                               // when a game sets clock.best to the time it just stopped; this is for the others)
//   clock.bestLine(el)          // the win card's ONE "New best time! 1:42" line (see bestLine below); every clocked game
//   options: onTick(sec) every second while running; pauseWhen() -> true to pause for a game's own overlay;
//            pauseSel: extra CSS selectors of overlays that pause it when visible.
//            variant() -> words for the board ("8×8 Tricky"); by default the page's checked picker buttons.
//
// New bests for the friends' letters (2026-12-30): a win's new best goes into the shared record "cozy.bests.v1"
// (house/js/house-bests.js; the clock writes it the same way when that file isn't loaded), keyed by the page's
// folder and the board's variant. The games' own best saves are unchanged.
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

  // the shared bests record, for the friends' letters (house/js/house-bests.js; a copy here so no page needs it)
  const BESTS = "cozy.bests.v1";
  function recordBest(game, what, sec) {
    try {
      if (window.HOUSE_BESTS) return window.HOUSE_BESTS.record(game, what, "time", sec, what);
      sec = Math.round(+sec * 100) / 100; if (!game || !(sec > 0)) return false;
      const o = JSON.parse(localStorage.getItem(BESTS) || "{}") || {}, k = game + "|" + what, was = o[k];
      if (was && was.kind === "time" && sec >= was.value) return false;
      o[k] = { kind: "time", value: sec, at: Date.now() }; if (what) o[k].label = String(what).slice(0, 40);
      localStorage.setItem(BESTS, JSON.stringify(o)); return true;
    } catch (e) { return false; }
  }
  const gameId = () => (location.pathname.split("/").filter(Boolean).find((p) => !/\.html?$/.test(p)) || "");
  function pageVariant(opt) {
    try { if (opt && opt.variant) return String(opt.variant() || ""); } catch (e) { /* below */ }
    return [...document.querySelectorAll('[role="radiogroup"] [aria-checked="true"]')]
      .map((b) => b.textContent.trim().replace(/\s+/g, " ")).filter((t) => t && t.length < 20).join(" ");
  }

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
    let acc = 0, run = false, last = 0, best = null, lastWhole = -1, timer = 0, lastStop = null, stopped = null;
    const c = {
      el: opt.el || null,
      get sec() { return Math.floor(acc); },
      get running() { return run; },
      get best() { return best; },
      set best(v) {
        const nv = (v == null || !isFinite(v)) ? null : v;
        // a win's new best: set just after stop(), to the time just stopped, and better than what was showing
        if (nv != null && lastStop && performance.now() - lastStop.t < 15000 && Math.abs(nv - lastStop.sec) <= 1.5 &&
            (best == null || nv < best - 0.01)) { lastStop = null; recordBest(gameId(), pageVariant(opt), nv); }
        best = nv; render();
      },
      start(from) { stopped = null; if (from != null) acc = +from || 0; run = true; last = performance.now(); tick(); render(); return c; },
      stop() { if (run) { step(); run = false; lastStop = { sec: acc, t: performance.now() }; stopped = { sec: Math.floor(acc), prev: best }; } render(); return Math.floor(acc); },
      get prevBest() { return stopped ? stopped.prev : null; },   // the BEST showing when the clock last stopped
      bestLine(el, sec) { return bestLine(el, sec != null ? sec : stopped && stopped.sec, stopped && stopped.prev); },
      won(sec) { lastStop = null; return recordBest(gameId(), pageVariant(opt), sec == null ? Math.floor(acc) : sec); },
      reset(to) { run = false; stopped = null; acc = +to || 0; render(); return c; },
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
      // BEST always shows (Jaime, 2026-12-30: so it is clear bests are kept): a dash until the first solve at this board
      chip(c.el, [["Time", fmt(acc)], ["Best", best != null ? fmt(best) : "–:––"]]);
      c.el.classList.toggle("hs-off", !shown());
      c.el.setAttribute("aria-label", "Time " + fmt(acc) + (best != null ? ", best " + fmt(best) : ", no best yet"));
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

  // "New best time!" on a win card (Jaime, 2026-12-30): the ONE line every clocked game shows, same words, same look.
  //   HOUSE_CLOCK.bestLine(el, sec, prev)   el: the card's line (an empty <p>/<div>); sec: this win's time;
  //                                         prev: the best for this size + difficulty BEFORE this win
  //   HOUSE_CLOCK.bestHTML(sec, prev)       the same line as HTML ("" when it isn't one), for cards built as text
  //   clock.bestLine(el)                    the same, from the clock itself: the time it last stopped at, against
  //                                         the BEST it was showing then (set clock.best for the board before stop();
  //                                         start() and reset() forget it, so another board never shows it)
  // Shows only when sec really beats prev. No line on a first solve (no prev) or a slower one, and none while
  // "Show the clock" is off. The card says nothing else about times: the clock chip's BEST says the rest.
  const isNewBest = (sec, prev) => prev != null && isFinite(prev) && prev > 0 && sec != null && isFinite(sec) &&
    sec < prev - 0.005 && shown();
  const bestHTML = (sec, prev) => isNewBest(sec, prev)
    ? '<span class="hs-best">New best time! <b>' + fmt(sec) + "</b></span>" : "";
  function bestLine(el, sec, prev) {
    if (!el) return false;
    const h = bestHTML(sec, prev);
    el.innerHTML = h; el.hidden = !h; el.classList.add("hs-best-line");
    boardButton(el, sec);
    return !!h;
  }
  // the app's "Leaderboard" button, on its own line under the best-time line (house/js/leaderboard.js, 2027-01-02). It shows
  // for every win with a time, new best or not; sec null (a cleared line, a lost game) takes it away. bestLine() does this
  // by itself; a card built with bestHTML() calls HOUSE_CLOCK.boardButton(el) on the line's element. On the website: nothing.
  function boardButton(el, sec) {
    const B = window.HOUSE_BOARD; if (!B || !el) return;
    if (sec === null) B.clear(el); else B.button(el);
  }

  window.HOUSE_STATUS = { chip, fmt };
  window.HOUSE_CLOCK = { make, shown, mountSwitch, fmt, KEY, bestLine, bestHTML, isNewBest, boardButton,
    win: (sec, variant) => recordBest(gameId(), variant || pageVariant(), sec) };
  // the app only: when its Game Center plugin is there, fetch the leaderboards (house/js/leaderboard.js). On the website: nothing.
  try {
    const P = window.Capacitor && window.Capacitor.Plugins, at = document.currentScript;
    if (P && P.CozyGameCenter && !window.HOUSE_BOARD && !document.getElementById("house-board")) {
      const s = document.createElement("script"); s.id = "house-board";
      s.src = new URL("leaderboard.js?v=20270102board", at.src).href; document.head.appendChild(s);
    }
  } catch (e) { /* no leaderboards then */ }
})();
