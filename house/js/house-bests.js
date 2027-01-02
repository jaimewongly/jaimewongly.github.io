// House bests: ONE shared record of her new bests across the arcade (Jaime, 2026-12-30), so friends can write about
// them (arcade/js/letters.js: the "best" letters). Each game still keeps its own best saves; this is only a note
// beside them. Load it before the game's own script:
//   <script src="../house/js/house-bests.js?v=20261230bests"></script>
//
//   HOUSE_BESTS.record(game, what, kind, value, label)
//     game:  the game's folder id ("teeny-golf", "sock-drawer")
//     what:  which best ("ace", "round:tree", "best:hard", "6×6 Tough"): one entry per game + what
//     kind:  "time"    seconds, lower is better (the puzzle clocks)
//            "lap"     seconds, lower is better (the racer's race time on a track)
//            "strokes" a count, lower is better (a golf round)
//            "score"   points, higher is better (bowling, Trench Lights, pinball)
//            "event"   a moment (a hole in one, a win, a perfect game); always recorded, value is a plain count
//     value: the number; label: words for the letters ("Treetop", "Hard", "6×6 Tough"), optional
//   Called at a game's own "new best" moment. It checks again anyway: a value that isn't better is ignored.
//   Returns true when it recorded something.
//
// Saved as localStorage "cozy.bests.v1" = { "<game>|<what>": { kind, value, at, label } }. Never throws.
(function () {
  "use strict";
  const KEY = "cozy.bests.v1";
  const LOW = { time: 1, lap: 1, strokes: 1 };
  function all() {
    try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; }
  }
  function record(game, what, kind, value, label) {
    try {
      value = +value;
      if (!game || !isFinite(value) || value <= 0) return false;
      kind = kind || "time"; what = String(what == null ? "" : what);
      const o = all(), k = game + "|" + what, was = o[k];
      if (was && was.kind === kind && kind !== "event" && (LOW[kind] ? value >= was.value : value <= was.value)) return false;
      o[k] = { kind, value: kind === "score" || kind === "strokes" || kind === "event" ? Math.round(value) : Math.round(value * 100) / 100, at: Date.now() };
      if (label) o[k].label = String(label).slice(0, 40);
      localStorage.setItem(KEY, JSON.stringify(o));
      return true;
    } catch (e) { return false; }
  }
  window.HOUSE_BESTS = { KEY, record, all };
  // the app only: when its Game Center plugin is there, fetch the leaderboards (house/js/leaderboard.js). On the website: nothing.
  try {
    const P = window.Capacitor && window.Capacitor.Plugins, at = document.currentScript;
    if (P && P.CozyGameCenter && !window.HOUSE_BOARD && !document.getElementById("house-board")) {
      const s = document.createElement("script"); s.id = "house-board";
      s.src = new URL("leaderboard.js?v=20270102board", at.src).href; document.head.appendChild(s);
    }
  } catch (e) { /* no leaderboards then */ }
})();
