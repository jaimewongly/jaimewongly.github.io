/* Seating Plan: the dining room, the place cards (tap or drag), the wishes, saving, hints and the win show (the
 * cards move to the plates' rims, dinner appears on every plate, a steaming pie comes to the middle, the candles
 * brighten, and dinner is served). */
(function () {
  "use strict";
  const SVGNS = "http://www.w3.org/2000/svg";
  const STORE = "seating-plan-v1";
  const $ = (id) => document.getElementById(id);
  const board = $("board"), wrap = $("board-wrap");
  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const Q = new URLSearchParams(location.search);
  const DEMO = Q.get("demo");   // test pages never save
  /* Tips: first 3 games only (house rule, handbook style-guide.md "Tips: first 3 games only").
     Copied, not shared. KEY must start with one of this game's saves: prefixes in arcade/js/games.js so
     Move my progress carries it. SEL picks the static tip element(s). Call firstTips.done(id) once per game
     that ends: won, or left unfinished for a new one (the id stops one game counting twice).
     After the 3rd, the tip fades out once; on later loads it's hidden from the start. visibility, not
     display, so nothing around it moves. */
  const firstTips = (function (KEY, SEL) {
    const LIMIT = 3;
    let last = null;
    const count = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
    function hide(fade) {
      if (!SEL) return;   // no element to hide: the static text is just not written once firstTips.on is false
      document.querySelectorAll(SEL).forEach((el) => {
        if (!fade) { el.style.visibility = "hidden"; return; }
        el.style.transition = "opacity .9s ease";
        el.style.opacity = "0";
        setTimeout(() => { if (el.matches(SEL)) el.style.visibility = "hidden"; else el.style.opacity = ""; }, 950);   // a feedback line came in meanwhile: keep it
      });
    }
    if (count() >= LIMIT) hide(false);
    return {
      get on() { return count() < LIMIT; },
      done(id) {
        if (id !== undefined && id === last) return;
        last = id;
        const n = count();
        if (n >= LIMIT) return;
        try { localStorage.setItem(KEY, String(n + 1)); } catch (e) {}
        if (n + 1 >= LIMIT) hide(true);
      },
    };
  })("seating-plan-tips", null);
  const OL = ART.OL;

  /* ---------- saved data ---------- */
  function loadStore() { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } }
  const store = Object.assign({ shape: "long", diff: "easy", sound: true, mistakes: false, games: {}, stats: {}, bestTimes: {} }, loadStore());
  function saveStore() { if (DEMO) return; try { localStorage.setItem(STORE, JSON.stringify(store)); } catch (e) { /* full or blocked */ } }
  const allowed = (shape, diff) => !!(SEAT.SIZES[shape] && SEAT.SIZES[shape][diff]);
  // a damaged save never stops the game: unknown settings go back to the defaults, broken dinners are dropped
  {
    const obj = (v) => v && typeof v === "object" && !Array.isArray(v);
    if (!SEAT.SHAPES.includes(store.shape)) store.shape = "long";
    if (!DIFF_NAME[store.diff]) store.diff = "easy";
    if (!allowed(store.shape, store.diff)) store.shape = "long";
    ["games", "stats", "bestTimes"].forEach((k) => { if (!obj(store[k])) store[k] = {}; });
    store.sound = store.sound !== false; store.mistakes = store.mistakes === true;
    const okSeats = (a, n) => Array.isArray(a) && a.length === n && a.every((v) => Number.isInteger(v) && v >= -1 && v < n) &&
      a.filter((v) => v >= 0).length === new Set(a.filter((v) => v >= 0)).size;
    for (const k in store.games) {
      const g = store.games[k];
      if (!obj(g) || !SEAT.valid(g.puzzle) || k !== `${g.puzzle.shape}-${g.puzzle.diff}`) { delete store.games[k]; continue; }
      const n = g.puzzle.n;
      if (!okSeats(g.seat, n)) g.seat = new Array(n).fill(-1);
      g.undo = Array.isArray(g.undo) ? g.undo.filter((u) => okSeats(u, n)).slice(-200) : [];
      g.hints = g.hints | 0; g.t = Math.max(0, +g.t || 0);
      g.solved = g.solved === true && isSolved(g.puzzle, g.seat);
    }
    for (const k in store.bestTimes) if (!(store.bestTimes[k] > 0)) delete store.bestTimes[k];
    for (const k in store.stats) { const s = store.stats[k]; if (!obj(s)) { delete store.stats[k]; continue; } s.solved = s.solved | 0; }
  }
  function isSolved(p, seat) { return seat.every((f, s) => f >= 0 && p.sol[f] === s); }
  const keyOf = () => `${store.shape}-${store.diff}`;
  const newSeed = () => (Math.random() * 2 ** 32) >>> 0;

  /* ---------- game state ---------- */
  let game = null;   // { key, puzzle, seat: [friend per seat or -1], undo, hints, solved, t }
  let P = null, sel = -1, show = null;
  const seatOf = () => { const a = new Array(game.puzzle.n).fill(-1); game.seat.forEach((f, s) => { if (f >= 0) a[f] = s; }); return a; };
  function persist() { if (game) { if (!game.solved && clock.running) game.t = clock.sec; store.games[game.key] = game; saveStore(); } }
  function freshGame(p) { return { key: `${p.shape}-${p.diff}`, puzzle: p, seat: new Array(p.n).fill(-1), undo: [], hints: 0, solved: false, t: 0 }; }
  const clock = HOUSE_CLOCK.make({ el: $("clock"), onTick: (sec) => { if (game && !game.solved) { game.t = sec; if (sec % 5 === 0) persist(); } } });
  function newGame() {
    stopShow(); Sfx.stopWin(); clock.reset(0);
    let p = null;
    try { p = SEAT.make(store.shape, store.diff, newSeed()); } catch (e) { p = SEAT.make("long", "easy", newSeed()); }
    startGame(freshGame(p));
  }
  function startGame(g) {
    game = g; sel = -1;
    stopShow(); Sfx.stopWin();
    P = SEAT.plan(g.puzzle.shape, g.puzzle.n, g.puzzle.opt | 0);
    $("served").hidden = true;
    buildBoard();
    clock.best = store.bestTimes[game.key] || null;
    if (game.solved) clock.reset(game.t || 0); else clock.start(game.t || 0);
    if (game.solved) finishedLook();
    else tip(game.seat.some((f) => f >= 0) || !firstTips.on ? "" : "Tap a place card, then tap a seat.", 6000);
    lastOk = wishOk();
    updateStatus();
    persist();
    PHOTOS.need(g.puzzle.ids).then(() => { if (game === g) { drawCards(); drawWishes(); } });
  }
  function openCurrent() {
    syncPickers();
    const saved = store.games[keyOf()];
    if (saved && saved.puzzle) startGame(saved); else newGame();
  }

  /* ---------- drawing ---------- */
  const el = (tag, attrs, parent) => { const n = document.createElementNS(SVGNS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; };
  let layers = {};
  function buildBoard() {
    board.innerHTML = "";
    layers = {};
    ["room", "plates", "food", "marks", "light", "candles", "centre", "cards", "fx"].forEach((k) => { layers[k] = el("g", { class: k }, board); });
    layers.room.innerHTML = ART.room(P);
    let pl = "", mk = "";
    P.seats.forEach((st, i) => {
      pl += ART.plate(st.x, st.y);
      mk += `<circle class="target" data-s="${i}" cx="${st.x}" cy="${st.y}" r="22" fill="none" stroke="#e0a93a" stroke-width="2.6" stroke-dasharray="5 4"/>`;
    });
    layers.plates.innerHTML = pl;
    layers.marks.innerHTML = mk;
    layers.candles.innerHTML = P.candles.map(([x, y]) => ART.candle(x, y, false)).join("");
    drawCards();
    drawWishes();
  }
  // where a card stands: at its seat (just past the plate, toward the chair), or in a row on the sideboard
  const SEATED = 1.1;   // a seated card: as big as the seat spacing allows, clear of its neighbours and the cutlery
  function cardSpot(f) {
    const s = game.seat.indexOf(f);
    if (s >= 0) { const st = P.seats[s], k = P.cardOut; return { x: st.x + st.ox * k, y: st.y + st.oy * k - 2, s: SEATED }; }
    const waiting = []; for (let g = 0; g < game.puzzle.n; g++) if (game.seat.indexOf(g) < 0) waiting.push(g);
    // the waiting cards stand bigger than the seated ones (easy to grab), packed closer when many are waiting
    const i = waiting.indexOf(f), m = waiting.length, k = Math.min(1.34, 368 / (Math.max(1, m) * 42)), gap = 42 * k;
    const T = ART.TRAY;
    return { x: T.x + T.w / 2 + (i - (m - 1) / 2) * gap, y: T.y + 35, s: k };
  }
  const cardEl = (f) => layers.cards.querySelector(`.card[data-f="${f}"]`);
  const place = (node, sp) => { node.style.transform = `translate(${sp.x.toFixed(1)}px, ${sp.y.toFixed(1)}px) scale(${sp.s})`; };
  function drawCards() {
    const p = game.puzzle;
    layers.cards.innerHTML = "";
    for (let f = 0; f < p.n; f++) {
      const id = p.ids[f], g = el("g", { class: "card", "data-f": f }, layers.cards);
      const w = ART.CARD_W, h = ART.CARD_H;
      g.innerHTML = `<g class="pc-lift"><rect class="pc-glow" x="${-w / 2 - 6}" y="${-h / 2 - 9}" width="${w + 12}" height="${h + 18}" rx="8" fill="#ffe7a0" stroke="#e0a93a" stroke-width="2"/>` +
        `<rect class="pc-ring" x="${-w / 2 - 4}" y="${-h / 2 - 7}" width="${w + 8}" height="${h + 14}" rx="6" fill="none" stroke="#e0a93a" stroke-width="3.4"/>` +
        ART.card(id, SEAT.NAME[id], PHOTOS.get(id), f) + `</g>`;
      place(g, cardSpot(f));
    }
    // a seated card sits over the seats behind it: draw them back (top) to front (bottom)
    [...layers.cards.children].sort((a, b) => cardSpot(+a.dataset.f).y - cardSpot(+b.dataset.f).y).forEach((n) => layers.cards.appendChild(n));
    markSel();
  }
  function moveCards() {
    for (let f = 0; f < game.puzzle.n; f++) { const n = cardEl(f); if (n && !n.classList.contains("drag")) place(n, cardSpot(f)); }
    [...layers.cards.children].sort((a, b) => cardSpot(+a.dataset.f).y - cardSpot(+b.dataset.f).y).forEach((n) => layers.cards.appendChild(n));
  }
  function markSel() {
    layers.cards.querySelectorAll(".card").forEach((n) => { const on = +n.dataset.f === sel; n.classList.toggle("sel", on); n.classList.toggle("lift", on); });
    board.classList.toggle("choosing", sel >= 0);
  }

  /* ---------- the wishes ---------- */
  const SEATDOT = (x, y, f = "#ffcf6a") => `<circle cx="${x}" cy="${y}" r="4" fill="${f}" stroke="${OL}" stroke-width="1.8"/>`;
  const ICON = {
    next: SEATDOT(5, 12) + SEATDOT(19, 12) + `<path d="M9.5 12h5" stroke="${OL}" stroke-width="2" stroke-linecap="round"/>`,
    apart: SEATDOT(4, 12) + SEATDOT(20, 12) + `<path d="M9 8.5l6 7M15 8.5l-6 7" stroke="#c4473d" stroke-width="2.6" stroke-linecap="round"/>`,
    across: `<rect x="4" y="7.5" width="16" height="9" rx="2" fill="#fcf4e5" stroke="${OL}" stroke-width="1.8"/>` + SEATDOT(12, 3.6) + SEATDOT(12, 20.4),
    same: `<circle cx="12" cy="12" r="6.5" fill="#fcf4e5" stroke="${OL}" stroke-width="1.8"/>` + SEATDOT(4, 6) + SEATDOT(20, 18),
    window: `<rect x="4" y="3" width="16" height="17" rx="2" fill="#f7d7ae" stroke="${OL}" stroke-width="1.9"/><path d="M12 3v17M4 11.5h16" stroke="${OL}" stroke-width="1.7"/>`,
    door: `<rect x="6" y="2.5" width="12" height="19" rx="1.5" fill="#f7efdc" stroke="${OL}" stroke-width="1.9"/><circle cx="12" cy="7.5" r="2.6" fill="#f7d7ae" stroke="${OL}" stroke-width="1.3"/><rect x="14" y="12" width="2" height="4" fill="#e4b452"/>`,
    end: `<rect x="2.5" y="7.5" width="14" height="9" rx="2" fill="#fcf4e5" stroke="${OL}" stroke-width="1.8"/>` + SEATDOT(20.5, 12, "#e98f76"),
  };
  const TICK = `<svg width="12" height="12" viewBox="0 0 12 12"><path d="M2.5 6.4L5 8.8L9.6 3.4" fill="none" stroke="#fff6ea" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  function face(f, small) {
    const id = game.puzzle.ids[f], u = PHOTOS.get(id);
    return `<span class="ph${small ? " sm" : ""}">${u ? `<img src="${u}" alt="">` : SEAT.NAME[id][0]}</span>`;
  }
  function drawWishes() {
    const p = game.puzzle;
    requestAnimationFrame(fitBoard);   // the wish list's height changes with the dinner, so the room is refitted
    $("wishes").innerHTML = p.wishes.map((w, i) => {
      const pair = SEAT.PAIR[w.t], nm = SEAT.NAME[p.ids[w.a]], words = SEAT.WISH_WORDS[w.t];
      const label = `${nm}: ${words.toLowerCase()}${pair ? " " + SEAT.NAME[p.ids[w.b]] : ""}`;
      return `<button class="wish" data-w="${i}" aria-label="${label}">${face(w.a)}<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICON[w.t]}</svg>` +
        `<span class="tx">${words}</span>${pair ? face(w.b, true) : ""}<span class="tick">${TICK}</span></button>`;
    }).join("");
    $("wishes").querySelectorAll(".wish").forEach((b) => { b.onclick = () => lookAt(+b.dataset.w); });
    syncWishes();
  }
  function wishOk() { return SEAT.wishStates(P, game.puzzle, seatOf()); }
  let lastOk = [];
  function syncWishes() {
    const st = wishOk(), n = st.filter((x) => x === "ok").length, m = st.length;
    $("wishes").querySelectorAll(".wish").forEach((b, i) => {
      b.classList.toggle("ok", st[i] === "ok"); b.classList.toggle("wait", st[i] === "wait");
      b.classList.toggle("bad", st[i] === "no" && store.mistakes && !game.solved);
    });
    $("wishes-head").textContent = game.solved ? `Every wish came true · ${m} of ${m}` : `Their wishes · ${n} of ${m} happy`;
    return st;
  }
  // a tap on a wish: the seats it is about pulse (a friend still on the sideboard: their card pulses there)
  function lookAt(i) {
    if (show) return;
    const w = game.puzzle.wishes[i], so = seatOf();
    Sfx.look();
    let seats = [];
    if (w.t === "window") seats = P.window.slice(); else if (w.t === "door") seats = P.door.slice(); else if (w.t === "end") seats = P.end.slice();
    SEAT.friendsOf(w).forEach((f) => { if (so[f] >= 0) seats.push(so[f]); else { const c = cardEl(f); if (c) { c.classList.remove("hinted"); void c.getBoundingClientRect(); c.classList.add("hinted"); setTimeout(() => c.classList.remove("hinted"), 3300); } } });
    [...new Set(seats)].forEach((s) => {
      const st = P.seats[s];
      const c = el("circle", { class: "pulse", cx: st.x, cy: st.y, r: 25, fill: "#cfe3c2", "fill-opacity": "0.45", stroke: "#4f7d52", "stroke-width": 3 }, layers.fx);
      setTimeout(() => c.remove(), 1900);
    });
    const b = $("wishes").querySelector(`.wish[data-w="${i}"]`);
    if (b) { b.classList.remove("flash"); void b.offsetWidth; b.classList.add("flash"); }
    const t = { window: "the seats by the window", door: "the seats by the kitchen door", end: "the seats at an end" }[w.t];
    if (b && getComputedStyle(b.querySelector(".tx")).display === "none") tip(b.getAttribute("aria-label") + ".", 2600);   // short phones show the wishes as pictures: say it in words
    else if (t) tip(`Those are ${t}.`, 2600);
  }

  /* ---------- moves ---------- */
  // put friend f at seat s; whoever sat there takes f's old place (another seat, or the sideboard)
  function seatAt(f, s, why) {
    if (!game || game.solved || show) return;
    const from = game.seat.indexOf(f), there = game.seat[s];
    if (there === f) { sel = -1; markSel(); return; }
    game.undo.push(game.seat.slice()); if (game.undo.length > 200) game.undo.shift();
    game.seat[s] = f;
    if (from >= 0) game.seat[from] = there;
    sel = -1;
    afterMove(there >= 0 && from >= 0 ? "swap" : "place", why);
  }
  function unseat(f) {
    const from = game.seat.indexOf(f);
    if (from < 0 || game.solved || show) { sel = -1; markSel(); return; }
    game.undo.push(game.seat.slice());
    game.seat[from] = -1; sel = -1;
    afterMove("unseat");
  }
  function afterMove(kind, why) {
    moveCards(); markSel();
    if (why !== "hint") Sfx[kind]();
    tip("");
    const st = syncWishes();
    // a bell for each wish that has just come true
    let k = 0;
    st.forEach((v, i) => { if (v === "ok" && lastOk[i] !== "ok") Sfx.wish(st.filter((x) => x === "ok").length - 1 + k, 0.12 + 0.12 * k++); });
    // a soft low note if a wish that was true is broken now
    if (k === 0 && kind !== "pick" && st.some((v, i) => v !== "ok" && lastOk[i] === "ok")) Sfx.broken(0.1);
    lastOk = st;
    if (isSolved(game.puzzle, game.seat)) { record(); win(); }
    else if (game.seat.every((x) => x >= 0)) tip("All seated, but some wishes aren't happy yet.", 3200);
    updateStatus(); persist();
  }
  function undo() {
    if (!game || game.solved || show || !game.undo.length) return;
    game.seat = game.undo.pop(); sel = -1;
    moveCards(); markSel(); lastOk = syncWishes(); Sfx.undo(); updateStatus(); persist();
  }
  function restart() {
    if (!game || game.solved || show || !game.seat.some((f) => f >= 0)) return;
    // straight away, no question: Undo brings the whole seating back
    game.undo.push(game.seat.slice()); game.seat = game.seat.map(() => -1); sel = -1; moveCards(); markSel(); lastOk = syncWishes(); Sfx.unseat(); updateStatus(); persist();
  }
  // a hint: one card goes to its own seat (a card sitting in someone else's seat is fixed first)
  function hint() {
    if (!game || game.solved || show) return;
    const p = game.puzzle, wrong = [], waiting = [];
    for (let f = 0; f < p.n; f++) { const s = game.seat.indexOf(f); if (s >= 0 && s !== p.sol[f]) wrong.push(f); else if (s < 0) waiting.push(f); }
    let pool = wrong.length ? wrong : waiting;
    if (!pool.length) return;
    // no card in the wrong seat: one the wishes settle for sure, in the fewest rounds of logic
    if (!wrong.length && SEAT.logic) {
      const fixed = new Array(p.n).fill(-1);
      for (let f = 0; f < p.n; f++) { const s = game.seat.indexOf(f); if (s >= 0) fixed[f] = s; }
      for (let pass = 1; pass <= 12; pass++) {
        const { cand } = SEAT.logic(P, p.wishes, fixed, pass), sure = waiting.filter((f) => cand[f] === 1 << p.sol[f]);
        if (sure.length) { pool = sure; break; }
      }
    }
    const f = pool[Math.floor(Math.random() * pool.length)], s = p.sol[f];
    game.hints++;
    game.undo.push(game.seat.slice());
    const from = game.seat.indexOf(f);
    if (from >= 0) game.seat[from] = -1;
    game.seat[s] = f;   // whoever sat there goes back to the sideboard
    sel = -1;
    Sfx.hint();
    const c = cardEl(f); if (c) { c.classList.remove("hinted"); void c.getBoundingClientRect(); c.classList.add("hinted"); setTimeout(() => c.classList.remove("hinted"), 3300); }
    tip(`${SEAT.NAME[p.ids[f]]} sits here.`, 2600);
    afterMove("place", "hint");
  }

  /* ---------- tapping and dragging ---------- */
  function toBoard(ev) {
    const m = board.getScreenCTM(); if (!m) return { x: 0, y: 0 };
    const pt = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse());
    return { x: pt.x, y: pt.y };
  }
  function seatNear(pt, r = 34) {
    let best = -1, d = r;
    P.seats.forEach((st, i) => { const k = P.cardOut, dd = Math.hypot(pt.x - st.x - st.ox * k, pt.y - st.y - st.oy * k); if (dd < d) { d = dd; best = i; } });
    return best;
  }
  const inTray = (pt) => { const T = ART.TRAY; return pt.x > T.x - 4 && pt.x < T.x + T.w + 4 && pt.y > T.y - 8 && pt.y < T.y + T.h + 8; };
  function cardAt(pt) {
    // the topmost card under the point (cards are 40 x 48, plus the stand, times their size)
    const nodes = [...layers.cards.children].reverse();
    for (const n of nodes) { const f = +n.dataset.f, sp = cardSpot(f), k = sp.s; if (Math.abs(pt.x - sp.x) <= 23 * k && pt.y >= sp.y - 31 * k && pt.y <= sp.y + 31 * k) return f; }
    return -1;
  }
  function tapAt(pt) {
    const f = cardAt(pt), s = seatNear(pt);
    if (f >= 0) {
      const fs = game.seat.indexOf(f);
      if (sel === f) { sel = -1; markSel(); return; }
      if (sel >= 0 && fs >= 0) { seatAt(sel, fs); return; }   // the picked card goes to that seat, the two swap
      if (sel >= 0 && fs < 0 && game.seat.indexOf(sel) >= 0) { unseat(sel); return; }   // a seated card back to the sideboard
      sel = f; markSel(); Sfx.pick();
      if (fs < 0) tip("Now tap a seat.", 2400);
      else tip("Tap another seat to move them, or the sideboard to take the card back.", 3000);
      return;
    }
    if (s >= 0 && sel >= 0) { seatAt(sel, s); return; }
    if (inTray(pt) && sel >= 0 && game.seat.indexOf(sel) >= 0) { unseat(sel); return; }
    if (sel >= 0) { sel = -1; markSel(); tip(""); }
  }
  let press = null;
  const hold = HOUSE_KIT.hold ? HOUSE_KIT.hold({ end: (cancelled) => endPress(cancelled) }) : null;
  board.addEventListener("pointerdown", (ev) => {
    if (!game || game.solved || show || ev.button > 0) return;
    if (hold && !hold.start(ev)) return;
    const pt = toBoard(ev), f = cardAt(pt);
    press = { pt, f, x: ev.clientX, y: ev.clientY, drag: false, id: ev.pointerId, last: pt };
    try { board.setPointerCapture(ev.pointerId); } catch (e) { /* fine */ }
    ev.preventDefault();
  });
  board.addEventListener("pointermove", (ev) => {
    if (!press || ev.pointerId !== press.id) return;
    const pt = toBoard(ev); press.last = pt;
    if (!press.drag && press.f >= 0 && Math.hypot(ev.clientX - press.x, ev.clientY - press.y) > 7) {
      press.drag = true; sel = -1; markSel();
      const n = cardEl(press.f); n.classList.add("drag", "lift"); layers.cards.appendChild(n);
      board.classList.add("choosing"); Sfx.pick();
    }
    if (press.drag) {
      const n = cardEl(press.f), sp = cardSpot(press.f);
      place(n, { x: sp.x + (pt.x - press.pt.x), y: sp.y + (pt.y - press.pt.y) - 6, s: sp.s * 1.08 });
    }
  });
  function endPress(cancelled) {
    const p = press; press = null;
    if (hold) hold.clear();
    if (!p || !game) return;
    if (!p.drag) { if (!cancelled) tapAt(p.pt); return; }
    const n = cardEl(p.f); if (n) n.classList.remove("drag", "lift");
    board.classList.remove("choosing");
    const sp = cardSpot(p.f), at = { x: sp.x + (p.last.x - p.pt.x), y: sp.y + (p.last.y - p.pt.y) };
    const s = cancelled ? -1 : seatNear(at, 40);
    if (s >= 0) seatAt(p.f, s);
    else if (!cancelled && inTray(at) && game.seat.indexOf(p.f) >= 0) unseat(p.f);
    else { moveCards(); markSel(); }
  }
  board.addEventListener("pointerup", (ev) => { if (press && ev.pointerId === press.id) endPress(false); });
  board.addEventListener("pointercancel", () => { if (hold) hold.cancel(); else endPress(true); });

  /* ---------- status ---------- */
  function updateStatus() {
    const st = wishOk(), m = st.length, n = game.solved ? m : st.filter((x) => x === "ok").length;
    HOUSE_STATUS.chip($("prog"), [["Happy", `${n} of ${m}`]]);
    syncButtons();
  }
  function syncButtons() {
    const g = game, off = !g || g.solved || !!show;
    $("undo-btn").disabled = off || !g.undo.length;
    $("restart-btn").disabled = off || !g.seat.some((f) => f >= 0);
    $("hint-btn").disabled = off;
  }
  let tipTimer = 0;
  function tip(text, ms = 0) {
    const t = $("hint-toast");
    clearTimeout(tipTimer);
    if (!text) { t.hidden = true; return; }
    t.textContent = text; t.hidden = false;
    t.classList.remove("show"); void t.offsetWidth; t.classList.add("show");
    if (ms) tipTimer = setTimeout(() => { t.hidden = true; }, ms);
  }
  // fit the room so the header, the wishes and the buttons all stay in view
  function fitBoard() {
    const top = wrap.getBoundingClientRect().top + scrollY;
    const side = matchMedia("(orientation: landscape) and (max-height: 520px), (min-width: 1000px) and (min-aspect-ratio: 5/4)").matches;
    const below = side ? 0 : [".hint-slot", ".wishes-box", ".tools"].reduce((n, s) => { const e = document.querySelector(s); const r = e ? e.getBoundingClientRect().height : 0; return n + (r > 0 ? r + 8 : 0); }, 0);
    const pad = parseFloat(getComputedStyle($("app")).paddingBottom) || 12;
    const h = Math.max(170, innerHeight - (side ? Math.max(8, top) : top) - below - pad - 4);
    const fw = Math.floor(h * SEAT.W / ART.VIEW.h);
    wrap.style.setProperty("--fit-w", fw + "px");
    // on a phone held upright the room runs edge to edge when it can be full width
    wrap.classList.toggle("bleed", !side && innerWidth <= 520 && fw >= innerWidth + 5);   // + 5: room for its top and bottom border
  }
  addEventListener("resize", () => { fitBoard(); drawWall(); });

  /* ---------- the win show ---------- */
  // One build to one finale: the place cards shrink to their plates' rims, dinner appears on every plate round the
  // table, the steaming pie comes to the middle, the candles brighten, and "Dinner is served". Tap to skip after 1.2 s.
  function record() {
    game.solved = true;
    if (!DEMO) firstTips.done(game.puzzle);
    const s = store.stats[game.key] || (store.stats[game.key] = { solved: 0 });
    s.solved++;
    game.t = clock.stop();
    const was = store.bestTimes[game.key];
    game.newBest = game.t > 0 && !(was <= game.t) && !!was;
    if (game.t > 0 && !(was <= game.t)) store.bestTimes[game.key] = game.t;
    clock.best = store.bestTimes[game.key] || null;
    persist();
    updateStatus();
  }
  function stopShow() {
    if (!show) return;
    show.timers.forEach(clearTimeout);
    document.removeEventListener("pointerdown", show.skip, true);
    document.removeEventListener("keydown", show.skip, true);
    if (show.chip) show.chip.remove();
    show = null;
    syncButtons();
  }
  function swallowNextClick() {
    const eat = (ev) => { ev.preventDefault(); ev.stopPropagation(); document.removeEventListener("click", eat, true); };
    document.addEventListener("click", eat, true);
    setTimeout(() => document.removeEventListener("click", eat, true), 600);
  }
  // the order the plates are served: round each table, starting at the top
  function serveOrder() {
    const o = [];
    P.tables.forEach((t) => t.sides.forEach((s) => s.forEach((i) => o.push(i))));
    return o;
  }
  function rimSpot(s) { const st = P.seats[s], k = 26; return { x: st.x + st.ox * k, y: st.y + st.oy * k - 1, s: 0.7 }; }
  // the win's food, pie and candle light are all laid out at the start of the show, hidden, and shown in turn
  function layDinner() {
    layers.food.innerHTML = ""; layers.centre.innerHTML = ""; layers.light.innerHTML = "";
    P.seats.forEach((st, s) => { const g = el("g", { class: "dish-g", "data-s": s, visibility: "hidden" }, layers.food); g.innerHTML = ART.dish(st.x, st.y, s * 3 + game.puzzle.seed); });
    P.stands.forEach((st) => { const g = el("g", { class: "pie-g", visibility: "hidden" }, layers.centre); g.innerHTML = ART.pie(st.x, st.y, st.r - 5) + ART.steam(st.x, st.y - 13); });
    P.candles.forEach(([x, y]) => { const g = el("g", { class: "light-g", visibility: "hidden" }, layers.light); g.innerHTML = ART.candleLight(x, y); });
  }
  const reveal = (g, cls) => { if (!g) return; if (cls) g.classList.add(cls); g.setAttribute("visibility", "visible"); };
  function showDish(s, anim) { reveal(layers.food.querySelector(`.dish-g[data-s="${s}"]`), anim && "dish-in"); }
  function showPie(anim) { layers.centre.querySelectorAll(".pie-g").forEach((g) => reveal(g, anim && "pie-in")); }
  function brighten(anim) {
    layers.light.querySelectorAll(".light-g").forEach((g) => reveal(g, anim && "glowin"));
    layers.candles.querySelectorAll(".candle").forEach((n) => n.classList.add("lit"));
  }
  function servedCard() {
    const p = game.puzzle, b = $("served"); b.hidden = false;
    $("served-title").textContent = "Dinner is served";
    HOUSE_CLOCK.boardButton($("served-title"));   // the app's Leaderboard button (house/js/leaderboard.js)
    const t = game.t | 0, mm = Math.floor(t / 60), ss = String(t % 60).padStart(2, "0");
    tip(game.newBest ? `New best time! ${mm}:${ss} for ${p.n} friends.` : `${p.n} friends, all happy, in ${mm}:${ss}${game.hints ? ` · ${game.hints} ${game.hints === 1 ? "hint" : "hints"}` : ""}.`, 0);
  }
  function finishedLook() {
    stopShow();
    if (!layers.food.querySelector(".dish-g")) layDinner();
    for (let f = 0; f < game.puzzle.n; f++) { const n = cardEl(f); if (n) place(n, rimSpot(game.puzzle.sol[f])); }
    serveOrder().forEach((s) => showDish(s, false));
    showPie(false); brighten(false);
    sel = -1; markSel(); syncWishes(); updateStatus(); servedCard();
  }
  function win() {
    stopShow(); Sfx.stopWin(); sel = -1; markSel(); tip("");
    const toCard = () => { stopShow(); if (game && game.solved) { finishedLook(); Sfx.chime(); $("next-btn").focus({ preventScroll: true }); } };
    if (reduceMotion()) { setTimeout(toCard, 700); return; }
    const p = game.puzzle, n = p.n, order = serveOrder();
    layDinner();
    // the same length at every size: more friends go a little faster
    const cStep = 0.75 / n, cards = order.map((_, i) => 0.45 + i * cStep);
    const fStep = 1.5 / n, food = order.map((_, i) => 1.45 + i * fStep);
    const pie = food[n - 1] + 0.55, bright = pie + 0.85, end = bright + 1.1;
    const plan = { cards, food, pie, bright, end };
    Sfx.win(plan);
    const timers = [], at = (s, fn) => timers.push(setTimeout(fn, s * 1000));
    layers.cards.querySelectorAll(".card").forEach((c) => { c.style.transition = "transform 0.55s cubic-bezier(.4,1.2,.5,1)"; });
    order.forEach((s, i) => at(cards[i], () => { const f = game.seat[s], c = cardEl(f); if (c) place(c, rimSpot(s)); }));
    order.forEach((s, i) => at(food[i], () => showDish(s, true)));
    at(pie, () => showPie(true));
    at(bright, () => brighten(true));
    const GRACE = 1200;   // ms: taps and keys are ignored this long, then the "Tap to skip" chip shows
    const t0 = performance.now();
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; chip.hidden = true;
    document.body.appendChild(chip);
    at(GRACE / 1000, () => { chip.hidden = false; });
    at(end, toCard);
    const finish = () => { Sfx.stopWin(); toCard(); };
    const skip = (ev) => {
      if (ev.type === "keydown" && !["Enter", " ", "Escape"].includes(ev.key)) return;
      if (performance.now() - t0 < GRACE) { if (ev.type === "pointerdown") { ev.preventDefault(); swallowNextClick(); } return; }
      ev.preventDefault(); ev.stopPropagation();
      if (ev.type === "pointerdown" || ev.key === " " || ev.key === "Enter") swallowNextClick();
      finish();
    };
    show = { timers, skip, finish, chip };
    syncButtons();
    document.addEventListener("pointerdown", skip, true);
    document.addEventListener("keydown", skip, true);
  }

  /* ---------- how to play ---------- */
  function howPicture() {
    // a little table for two: a place card going to its seat by the window
    const st = { x: 130, y: 70, ox: 0, oy: -1 }, st2 = { x: 130, y: 120, ox: 0, oy: 1 };
    let s = `<rect x="0" y="0" width="300" height="190" rx="12" fill="${ART.C.rug}"/>`;
    s += ART.chair(130, 30, 0, -1) + ART.chair(130, 160, 0, 1);
    s += `<rect x="70" y="40" width="120" height="110" rx="8" fill="${ART.C.cloth}" stroke="${OL}" stroke-width="2.4"/>`;
    s += ART.plate(st.x, st.y) + ART.plate(st2.x, st2.y) + ART.candle(172, 100, false);
    s += `<g transform="translate(130 64)">${ART.card("pip", "Pip", PHOTOS.get("pip"), "h1")}</g>`;
    s += `<g transform="translate(250 125)">${ART.card("lion", "Lion", PHOTOS.get("lion"), "h2")}</g>`;
    s += `<path d="M232 108 Q205 80 160 116" fill="none" stroke="${OL}" stroke-width="6" stroke-linecap="round"/><path d="M232 108 Q205 80 160 116" fill="none" stroke="#fff4e0" stroke-width="2.6" stroke-linecap="round"/><path d="M152 106 L158 122 L170 112 Z" fill="#fff4e0" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`;
    return `<svg viewBox="0 0 300 190" aria-hidden="true"><style>.pc-name{font-family:"Playfair Display",Georgia,serif;font-style:italic;font-weight:700}</style>${s}</svg>`;
  }
  $("how-pic").innerHTML = howPicture();
  PHOTOS.need(["pip", "lion"]).then(() => { $("how-pic").innerHTML = howPicture(); });
  function openHow() { if (show) show.finish(); $("how-modal").hidden = false; $("how-modal").querySelector(".card").scrollTop = 0; $("how-close").focus({ preventScroll: true }); }
  function closeHow() { $("how-modal").hidden = true; }
  $("how-btn").onclick = openHow;
  $("how-modal").addEventListener("click", () => { $("how-modal").hidden = true; });   // a tap anywhere closes it
  function syncMistakes() { $("mistakes-btn").setAttribute("aria-checked", String(store.mistakes)); }
  $("mistakes-btn").addEventListener("click", (ev) => {
    ev.stopPropagation();
    store.mistakes = !store.mistakes; saveStore(); syncMistakes(); Sfx.tap();
    if (game) syncWishes();
  });
  syncMistakes();
  HOUSE_CLOCK.mountSwitch($("how-sws"));   // "Show the clock", one switch for the whole arcade

  /* ---------- buttons ---------- */
  function ask(text, yes) {
    $("confirm-text").textContent = text;
    $("confirm-modal").hidden = false;
    $("confirm-yes").onclick = () => { $("confirm-modal").hidden = true; yes(); };
    $("confirm-no").onclick = () => { $("confirm-modal").hidden = true; };
    $("confirm-no").focus();
  }
  $("confirm-modal").addEventListener("click", (ev) => { if (ev.target === $("confirm-modal")) $("confirm-modal").hidden = true; });
  const inProgress = () => game && !game.solved && game.seat.some((f) => f >= 0);
  $("undo-btn").onclick = undo;
  $("restart-btn").onclick = restart;
  $("hint-btn").onclick = hint;
  function syncSound() {
    Sfx.setEnabled(store.sound);
    const b = $("sound-btn");
    b.setAttribute("aria-pressed", String(store.sound)); b.setAttribute("aria-label", store.sound ? "Sound on" : "Sound off"); b.title = store.sound ? "Sound on" : "Sound off";
  }
  $("sound-btn").onclick = () => { store.sound = !store.sound; saveStore(); syncSound(); if (store.sound) Sfx.tap(); };
  syncSound();
  $("new-btn").onclick = () => {
    if (inProgress()) ask("Start a new dinner? This seating will be lost.", () => { if (!DEMO) firstTips.done(game.puzzle); delete store.games[keyOf()]; newGame(); });
    else { delete store.games[keyOf()]; newGame(); }
  };
  $("next-btn").onclick = () => { delete store.games[keyOf()]; newGame(); };
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") {
      if (!$("confirm-modal").hidden) $("confirm-no").click();
      else if (!$("how-modal").hidden) closeHow();
      else if (!$("dinner-modal").hidden) closeDinner();
      else if (sel >= 0) { sel = -1; markSel(); }
      return;
    }
    if (modalOpen()) return;
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z") { ev.preventDefault(); undo(); }
  });
  // the dinner sheet: the table and the difficulty, folded behind one button
  function openDinner() { if (show) show.finish(); $("dinner-note").textContent = ""; $("dinner-modal").hidden = false; $("dinner-done").focus({ preventScroll: true }); }
  function closeDinner() { $("dinner-modal").hidden = true; }
  $("dinner-btn").onclick = openDinner;
  $("dinner-done").onclick = closeDinner;
  $("dinner-modal").addEventListener("click", (ev) => { if (ev.target === $("dinner-modal")) closeDinner(); });
  const modalOpen = () => [...document.querySelectorAll(".modal")].some((m) => !m.hidden);
  function syncPickers() {
    $("dinner-name").textContent = SEAT.SHAPE_NAME[store.shape];
    $("dinner-diff").textContent = DIFF_NAME[store.diff];
    document.querySelectorAll("#shape-seg button").forEach((b) => {
      b.setAttribute("aria-checked", String(b.dataset.shape === store.shape));
      b.setAttribute("aria-disabled", String(!allowed(b.dataset.shape, store.diff)));
    });
    document.querySelectorAll("#diff-seg button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.diff === store.diff)));
  }
  function switchTo(change) { persist(); stopShow(); Sfx.stopWin(); Object.assign(store, change); if (!allowed(store.shape, store.diff)) store.shape = "long"; saveStore(); openCurrent(); fitBoard(); }
  document.querySelectorAll("#shape-seg button").forEach((b) => { b.onclick = () => {
    if (!allowed(b.dataset.shape, store.diff)) { $("dinner-note").textContent = "Two tables are set for Medium and Hard dinners."; return; }
    $("dinner-note").textContent = "";
    if (b.dataset.shape !== store.shape || !game) switchTo({ shape: b.dataset.shape });
  }; });
  document.querySelectorAll("#diff-seg button").forEach((b) => { b.onclick = () => { if (b.dataset.diff !== store.diff || !game) switchTo({ diff: b.dataset.diff }); }; });
  window.addEventListener("pagehide", () => persist());

  /* ---------- the page wall: a warm linen paper with a faint posy ---------- */
  function drawWall() {
    const w = innerWidth, h = innerHeight, svg = $("page-wall"), r = ART.rng(5151), M = "#d3c5ab";
    let s = `<rect width="${w}" height="${h}" fill="#e6dccb"/>`;
    for (let row = 0; row * 44 < h + 44; row++) for (let col = 0; col * 52 < w + 52; col++) {
      const x = col * 52 + (row % 2 ? 26 : 0) + (r() - 0.5) * 8, y = row * 44 + (r() - 0.5) * 6;
      let p = "";
      for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 - Math.PI / 2; p += `<circle cx="${(Math.cos(a) * 2.3).toFixed(1)}" cy="${(Math.sin(a) * 2.3).toFixed(1)}" r="1.7" fill="${M}"/>`; }
      s += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><ellipse cx="-4.1" cy="2.7" rx="2.9" ry="1.35" transform="rotate(-30 -4.1 2.7)" fill="${M}"/><ellipse cx="4.1" cy="3.1" rx="2.9" ry="1.35" transform="rotate(30 4.1 3.1)" fill="${M}"/>${p}</g>`;
    }
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.innerHTML = s;
  }
  drawWall();
  $("orn").innerHTML = `<svg viewBox="-14 -40 28 44"><ellipse cx="0" cy="1" rx="12" ry="4.4" fill="${ART.C.brass}" stroke="${OL}" stroke-width="2"/>` +
    `<path d="M-5 -0.5 V-21 Q0 -23 5 -21 V-0.5 Z" fill="#fbf3e2" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/><path d="M0 -22 v-3" stroke="${OL}" stroke-width="1.4"/>` +
    `<g class="orn-flame"><path d="M0 -39 C5.4 -32 6 -27 0 -24 C-6 -27 -5.4 -32 0 -39 Z" fill="#f6a23e" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/><path d="M0 -33 C2.4 -30 2.6 -27.4 0 -26 C-2.6 -27.4 -2.4 -30 0 -33 Z" fill="#ffdb74"/></g></svg>`;
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitBoard);

  /* ---------- start ---------- */
  if (DEMO) {
    store.seenHow = true; store.games = {};
    if (SEAT.SHAPES.includes(Q.get("shape"))) store.shape = Q.get("shape");
    if (DIFF_NAME[Q.get("diff")]) store.diff = Q.get("diff");
    if (!allowed(store.shape, store.diff)) store.diff = "medium";
    syncPickers();
    const p = SEAT.make(store.shape, store.diff, +(Q.get("seed") || 4242));
    const g = freshGame(p);
    if (DEMO === "mid" || DEMO === "near") {
      // some friends already in their seats (and, for mid, one in the wrong seat), the rest on the sideboard
      const left = DEMO === "near" ? 1 : Math.ceil(p.n / 2);
      for (let f = 0; f < p.n - left; f++) g.seat[p.sol[f]] = f;
    }
    startGame(g);
  } else {
    openCurrent();
    if (!store.seenHow) { openHow(); store.seenHow = true; saveStore(); }
  }
  fitBoard();

  // test hooks (the smoke robot, the checker and the console)
  window.__seat = {
    get game() { return game; }, get plan() { return P; }, store, seatAt, unseat, undo, hint, restart, tapAt,
    // the screen point of a seat or a card (for real taps from the robot)
    where(kind, i) {
      const sp = kind === "card" ? cardSpot(i) : kind === "tray" ? { x: ART.TRAY.x + ART.TRAY.w * (i == null ? 0.9 : i), y: ART.TRAY.y + ART.TRAY.h / 2 } : { x: P.seats[i].x + P.seats[i].ox * P.cardOut, y: P.seats[i].y + P.seats[i].oy * P.cardOut };
      const m = board.getScreenCTM(), pt = new DOMPoint(sp.x, sp.y).matrixTransform(m);
      return { x: pt.x, y: pt.y };
    },
    // seat everyone but the last friend at once, then the last one for real, so the show plays as it does in a game
    demoWin() {
      if (!game || game.solved) return 0;
      const p = game.puzzle;
      game.seat = new Array(p.n).fill(-1);
      for (let f = 0; f < p.n - 1; f++) game.seat[p.sol[f]] = f;
      moveCards(); lastOk = syncWishes();
      seatAt(p.n - 1, p.sol[p.n - 1]);
      return 1;
    },
  };
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => Sfx.tap());
