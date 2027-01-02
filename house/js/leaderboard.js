// House leaderboards: Game Center, in the iPhone and iPad app only (Jaime, 2027-01-02). On the website this file does
// nothing at all: it stops at the first line below unless the app's "CozyGameCenter" plugin is there.
//
// How it gets loaded: house-clock.js and house-bests.js fetch it by themselves when the plugin is there, so the games
// that load either need no tag. A scored game with neither loads it with a normal ?v= tag.
//
// The list of boards and badges is house/leaderboards.json. Scores are read from each game's OWN save, by the paths in
// that list, never from words on the screen, so renaming a button can't send a score to the wrong board.
//
//   HOUSE_BOARD.button(el, what)   the "Leaderboard" button, on its own line just under el (a win card's best-time or
//                                  score line). what: a board's "what" in the list ("best", "town", a track id);
//                                  leave it out and the game's save says which board is being played ("pick").
//                                  No board for this size? No button. Calling it again never makes a second one.
//   HOUSE_BOARD.clear(el)          takes it away again (a card that is not a win)
//   HOUSE_BOARD.sync()             sends whatever hasn't been sent yet (it runs by itself; see "when" below)
//
// Signing in is only ever asked for by a tap on a Leaderboard button. Until then nothing is sent and nothing is said.
// When: as a page opens, after a win, when the phone is back online, and when the app comes back to the front. Whatever
// Apple hasn't confirmed stays unsent here and goes the next time, so a best set with no signal is never lost.
//
// Saved: "gamecenter.sent.v1" = { best: { board id: the best value seen here, sent or not, so a save reset before it could
// go doesn't lose it }, scores: { board id: value sent }, badges: { badge id: percent sent }, player? } (this device and
// this player only, so Move my progress leaves it behind), and "cozy.solved.v1" = { game: the most puzzles its save has
// ever shown }, the all-games total. Each game's number only ever goes up, so a reset save, a retired game or a changed
// board never takes the total down, and a restored save is never counted twice.
(function () {
  "use strict";
  const C = window.Capacitor, GC = C && C.Plugins && C.Plugins.CozyGameCenter;
  if (!GC || window.HOUSE_BOARD) return;

  const SENT = "gamecenter.sent.v1", SOLVED = "cozy.solved.v1", LOW = { time: 1, lap: 1, strokes: 1 };
  const here = (document.currentScript && document.currentScript.src) || new URL("../house/js/leaderboard.js", location.href).href;
  const game = location.pathname.split("/").filter(Boolean).find((p) => !/\.html?$/.test(p)) || "";
  const isObj = (v) => !!v && typeof v === "object";
  const parse = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const ask = (name, arg) => { try { return Promise.resolve(GC[name](arg)).then((r) => r || {}, () => ({})); } catch (e) { return Promise.resolve({}); } };

  let list = null;
  const ready = fetch(new URL("../leaderboards.json", here)).then((r) => r.json()).then((d) => (list = d)).catch(() => null);

  // ---------- reading the saves ----------
  // "<localStorage key>#<path>": every value there ("*" is every entry). One read of each save per pass (cache).
  function values(at, cache) {
    const i = at.indexOf("#"), key = at.slice(0, i), path = at.slice(i + 1);
    if (!cache.has(key)) cache.set(key, parse(key));
    let on = [cache.get(key)];
    if (path) for (const p of path.split("/"))
      on = on.flatMap((v) => !isObj(v) ? [] : p === "*" ? Object.values(v) : Object.prototype.hasOwnProperty.call(v, p) ? [v[p]] : []);
    return on.filter((v) => v != null);
  }
  const num = (v) => (v === true ? 1 : typeof v === "number" && isFinite(v) && v > 0 ? v : 0);
  function count(c, cache, total) {
    if (c.total) return total;
    if (c.sum) return c.sum.reduce((n, x) => n + Math.min(x.cap || Infinity, count(x, cache, total)), 0);
    const v = values(c.at, cache);
    if (c.has) return c.has.filter((id) => v.some((o) => Array.isArray(o) ? o.includes(id) : isObj(o) && o[id])).length;
    if (c.size) return v.reduce((n, o) => n + (Array.isArray(o) ? new Set(o).size : isObj(o) ? Object.keys(o).length : 0), 0);
    if ("eq" in c) return v.filter((x) => x === c.eq).length;
    if (c.positive) return v.filter((x) => num(x) > 0).length;
    return Math.floor(v.reduce((n, x) => n + num(x), 0));
  }
  const most = (cs, cache, total) => Math.max(0, ...cs.map((c) => count(c, cache, total)));

  // every solve the saves can show. only: just this game (after a win), with the other games as last counted
  function solved(cache, only) {
    const had = parse(SOLVED), o = isObj(had) && !Array.isArray(had) ? had : {};
    let moved = false;
    for (const g in list.solved) if (!only || g === only) {
      const n = most(list.solved[g], cache); if (n > num(o[g])) { o[g] = n; moved = true; }
    }
    if (moved) keep(SOLVED, o);
    return Object.values(o).reduce((a, n) => a + num(n), 0);
  }
  const PER = { s: 100, ms: 0.1, n: 1 };   // times go to Apple in hundredths of a second
  function bestOf(b, cache) {
    const v = b.save.flatMap((at) => values(at, cache)).filter((x) => typeof x === "number" && isFinite(x) && x > 0);
    if (!v.length) return 0;
    return Math.max(1, Math.round((LOW[b.kind] ? Math.min(...v) : Math.max(...v)) * PER[b.unit]));
  }

  // ---------- sending ----------
  function marks(player) {
    const o = parse(SENT), m = isObj(o) ? o : {}, best = isObj(m.best) ? m.best : {};
    if (player && m.player && m.player !== player) return { best, scores: {}, badges: {}, player };   // someone else signed in: their own marks
    return { best, scores: isObj(m.scores) ? m.scores : {}, badges: isObj(m.badges) ? m.badges : {}, player: player || m.player };
  }
  async function send(only) {
    if (!list && !(await ready)) return;
    // first note what the saves show now, signed in or not, online or not
    const cache = new Map(), total = solved(cache, only), best = marks().best, scores = [], badges = [];
    const beats = (b, v, was) => v > 0 && !(was > 0 && (LOW[b.kind] ? v >= was : v <= was));
    let moved = false;
    for (const b of list.boards) {
      if (only && b.game !== only && b.kind !== "total") continue;
      const v = b.kind === "total" ? total : bestOf(b, cache);
      if (beats(b, v, best[b.id])) { best[b.id] = v; moved = true; }
    }
    if (moved) keep(SENT, Object.assign(marks(), { best }));
    const st = await ask("status");
    if (!st.available || !st.signedIn) return;
    const m = marks(st.player); m.best = best;
    for (const b of list.boards) if (beats(b, best[b.id], m.scores[b.id])) scores.push({ id: b.id, value: best[b.id] });
    for (const b of list.badges) {
      const pc = Math.min(100, Math.floor(100 * most(b.count, cache, total) / b.of));
      if (pc > num(m.badges[b.id])) badges.push({ id: b.id, percent: pc });
    }
    // only what Apple's side says it took is marked as sent; the rest waits for next time
    const took = (r, rows, into, f) => { const ok = new Set(Array.isArray(r.sent) ? r.sent : []); rows.forEach((x) => { if (ok.has(x.id)) into[x.id] = x[f]; }); if (ok.size) keep(SENT, m); return ok.size > 0; };
    for (let i = 0; i < scores.length; i += 50) { const part = scores.slice(i, i + 50); if (!took(await ask("submit", { scores: part }), part, m.scores, "value")) return; }
    if (badges.length) took(await ask("report", { badges }), badges, m.badges, "percent");
  }
  let chain = Promise.resolve(), waiting = null;
  function sync(only) {   // one at a time; calls that pile up become one
    if (waiting) { if (waiting.only !== only) waiting.only = undefined; return waiting.p; }
    const w = waiting = { only };
    return w.p = chain = chain.then(() => { waiting = null; return send(w.only); }).catch(() => {});
  }

  // ---------- the button ----------
  function css() {
    if (document.getElementById("hb-css")) return;
    const s = document.createElement("style"); s.id = "hb-css";
    s.textContent = ".hb-row{display:block;width:100%;margin:8px 0 7px;text-align:inherit;line-height:1.2;pointer-events:none}" +
      ".hb-row .hb-btn{all:unset;box-sizing:border-box;pointer-events:auto;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:36px;padding:4px 14px 4px 10px;" +
      "border:2.5px solid #7a4e32;border-radius:999px;background:#fffaf3;color:#7a4e32;box-shadow:0 3px 0 #e3cda6;font-family:Fredoka,inherit;font-size:.95rem;font-weight:600;white-space:nowrap;position:relative;-webkit-tap-highlight-color:transparent;touch-action:manipulation}" +
      ".hb-row .hb-btn::before{content:'';position:absolute;inset:-5px -4px}" +
      ".hb-row .hb-btn:active{transform:translateY(2px);box-shadow:0 1px 0 #e3cda6}.hb-row .hb-btn:focus-visible{outline:3px solid #8fc8ee;outline-offset:2px}" +
      ".hb-row .hb-btn svg{width:20px;height:20px;display:block;flex:none}";
    document.head.appendChild(s);
  }
  const rowOf = (el) => { const n = el && el.nextElementSibling; return n && n.classList.contains("hb-row") ? n : null; };
  function clear(el) { const r = rowOf(el); if (r) r.remove(); }
  function boardNow(what) {
    const mine = list.boards.filter((b) => b.game === game && b.save.length);
    if (what != null) return mine.find((b) => b.what === String(what)) || null;
    const cache = new Map();
    return mine.find((b) => b.pick && Object.keys(b.pick).every((at) => String(values(at, cache)[0] ?? list.startsAt[at]) === b.pick[at])) || null;
  }
  let opening = false;
  async function open(id) {
    if (opening) return; opening = true;
    try {
      let st = await ask("status");
      if (!st.signedIn) st = await ask("signIn");   // the only place a sign-in is ever asked for
      if (!st.signedIn) return;                     // "not now" is fine: the button just stays a button
      await Promise.race([sync(), new Promise((r) => setTimeout(r, 2500))]);
      await ask("show", { board: id });
    } finally { opening = false; }
  }
  async function button(el, what) {
    if (!el) return;
    if (!list && !(await ready)) return;
    await null;                           // some games save just after they write the line: look once they have
    setTimeout(() => sync(game), 1500);   // and send this win
    const b = boardNow(what);
    if (!b) return clear(el);
    let row = rowOf(el);
    if (!row) {
      css();
      row = document.createElement("div"); row.className = "hb-row"; row.style.textAlign = getComputedStyle(el).textAlign;
      const k = document.createElement("button"); k.type = "button"; k.className = "hb-btn";
      k.innerHTML = (window.HOUSE_ICONS ? window.HOUSE_ICONS.svg("ribbon") : "") + "<span>Leaderboard</span>";
      // the tap is the button's alone: cards that close on any tap stay open behind Apple's screen
      ["pointerdown", "pointerup", "touchstart", "touchend", "mousedown"].forEach((t) => k.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
      k.addEventListener("click", (e) => { e.stopPropagation(); open(row.dataset.board); });
      row.appendChild(k); el.after(row);
    }
    row.dataset.board = b.id;
  }

  window.HOUSE_BOARD = { button, clear, sync, boardNow: (w) => (list ? boardNow(w) : null), ready };
  ready.then(() => { sync(); setTimeout(sync, 5000); });   // and once more when the app has had time to reconnect
  window.addEventListener("online", () => sync());
  document.addEventListener("visibilitychange", () => { if (!document.hidden) sync(); });
})();
