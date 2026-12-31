/* Music Box: the board, pins, saving, hints, the Play key, the tune book and the win show (the drum turns and the
 * box plays the player's tune twice, then a glissando up the comb and a burst of notes). */
(function () {
  "use strict";
  const SVGNS = "http://www.w3.org/2000/svg";
  const STORE = "music-box-v1";
  const $ = (id) => document.getElementById(id);
  const board = $("board");
  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const NOTE_NAME = ["red", "orange", "yellow", "green", "teal", "blue", "violet"];
  const PASS = 6.0, GAP = 2;   // seconds for one turn of the drum (the same at every size: a longer tune plays faster); empty beats at its back
  const Q = new URLSearchParams(location.search);
  const DEMO = Q.get("demo");   // test pages never save
  const BOOK_MAX = 60;

  /* ---------- saved data ---------- */
  function loadStore() { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } }
  const store = Object.assign({ size: "small", diff: "easy", sound: true, games: {}, next: {}, stats: {}, book: [], bestTimes: {} }, loadStore());
  function saveStore() { if (DEMO) return; try { localStorage.setItem(STORE, JSON.stringify(store)); } catch (e) { /* full or blocked */ } }
  const okPins = (p, pins) => Array.isArray(pins) && pins.length === p.B && pins.every((rows, c) => Array.isArray(rows) && rows.length <= p.ch[c] &&
    rows.every((r) => Number.isInteger(r) && r >= 0 && r < p.K) && new Set(rows).size === rows.length);
  // a damaged save never stops the game: unknown settings go back to the defaults, broken tunes are dropped
  {
    const obj = (v) => v && typeof v === "object" && !Array.isArray(v);
    if (!Tune.SIZES.includes(store.size)) store.size = "small";
    if (!DIFF_NAME[store.diff]) store.diff = "easy";
    ["games", "next", "stats", "bestTimes"].forEach((k) => { if (!obj(store[k])) store[k] = {}; });
    store.sound = store.sound !== false;
    for (const k in store.next) if (!Tune.valid(store.next[k])) delete store.next[k];
    for (const k in store.games) {
      const g = store.games[k], p = g && g.puzzle;
      if (!obj(g) || !Tune.valid(p) || !okPins(p, g.pins)) { delete store.games[k]; continue; }
      // the pins that came in the box are always there
      p.givens.forEach(([c, r]) => { if (!g.pins[c].includes(r)) { g.pins[c] = g.pins[c].concat(r).slice(-p.ch[c]); if (!g.pins[c].includes(r)) g.pins[c] = [r]; } });
      const okRows = (rows, c) => Array.isArray(rows) && rows.length <= p.ch[c] && rows.every((r) => Number.isInteger(r) && r >= 0 && r < p.K);
      const okStep = (h) => h && Number.isInteger(h.c) && (h.c === -1 ? okPins(p, h.all) : h.c >= 0 && h.c < p.B && okRows(h.b, h.c) && okRows(h.a, h.c));
      if (!Array.isArray(g.hist) || !g.hist.every(okStep)) g.hist = [];
      g.hints = g.hints | 0;
      g.t = Math.max(0, +g.t || 0);   // the seconds on the clock so far (consistency pass 2026-12-30)
      g.solved = g.solved === true && Tune.judge(p, g.pins).done;
    }
    for (const k in store.bestTimes) if (!(store.bestTimes[k] > 0)) delete store.bestTimes[k];
    for (const k in store.stats) { const s = store.stats[k]; if (!obj(s)) { delete store.stats[k]; continue; } s.solved = s.solved | 0; }
    store.book = Array.isArray(store.book) ? store.book.filter((t) => t && typeof t.name === "string" && Number.isInteger(t.B) && Number.isInteger(t.K) && Array.isArray(t.sol) && t.sol.length === t.B &&
      t.sol.every((rows) => Array.isArray(rows) && rows.length && rows.every((r) => Number.isInteger(r) && r >= 0 && r < t.K))).slice(0, BOOK_MAX) : [];
  }
  const keyOf = () => `${store.size}-${store.diff}`;

  /* ---------- game state ---------- */
  let game = null;   // { key, puzzle, pins, hist, hints, solved }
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
      if (!SEL) return;   // no element to hide: callers gate the text with firstTips.on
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
  })("music-box-tips", null);
  // (only the play screen's opening toast is a how-to tip; every other toast is feedback and always shows)
  let geo = null, L = {}, show = null, playing = null, aspect = 0, scaleAt = 0;
  function persist() { if (game) { if (!game.solved && clock.running) game.t = clock.sec; store.games[game.key] = game; saveStore(); } }
  // the house clock (house-clock.js): TIME and this size + difficulty's BEST; it pauses by itself while the tab is
  // hidden or a pop-up is open, and the seconds are kept with the tune (bests in store.bestTimes["<size>-<diff>"])
  const clock = HOUSE_CLOCK.make({ el: $("clock"), onTick: (sec) => { if (game && !game.solved) { game.t = sec; if (sec % 5 === 0) persist(); } } });
  const isGiven = (c, r) => game.puzzle.givens.some((q) => q[0] === c && q[1] === r);

  // the next tune for this size and difficulty is made ahead and kept in the save, so New tune is instant
  function makeAhead() {
    const k = keyOf();
    if (DEMO || store.next[k]) return;
    setTimeout(() => {
      if (store.next[k]) return;
      const [size, diff] = k.split("-");
      try { store.next[k] = Tune.generate(size, diff, (Math.random() * 2 ** 32) >>> 0); saveStore(); } catch (e) { /* made when needed instead */ }
    }, 400);
  }
  function freshGame(p) {
    const pins = Array.from({ length: p.B }, () => []);
    p.givens.forEach(([c, r]) => pins[c].push(r));
    pins.forEach((rows) => rows.sort((a, b) => a - b));
    return { key: keyOf(), puzzle: p, pins, hist: [], hints: 0, solved: false, t: 0 };
  }
  function newGame(seed) {
    const k = keyOf();
    stopShow(); stopPlay(); Sfx.stopWin();
    let p = seed == null ? store.next[k] : null;
    delete store.next[k];
    if (!p || !Tune.valid(p)) p = Tune.generate(store.size, store.diff, seed != null ? seed >>> 0 : (Math.random() * 2 ** 32) >>> 0);
    startGame(freshGame(p));
  }
  function startGame(g) {
    game = g;
    stopShow(); stopPlay(); Sfx.stopWin();
    $("win-modal").hidden = true;
    buildBoard();
    clock.best = store.bestTimes[game.key] || null;
    if (game.solved) clock.reset(game.t || 0); else clock.start(game.t || 0);
    if (game.solved) tip("Solved! Tap Play to hear it, or New for another.", 0);
    else tip(game.hist.length || !firstTips.on ? "" : "Tap a hole to put in a pin. One pin in every beat.");
    updateStatus();
    persist();
    makeAhead();
    newDiffTip();
  }
  function openCurrent() {
    syncPickers();
    const saved = store.games[keyOf()];
    if (saved && saved.puzzle) startGame(saved); else newGame();
  }

  /* ---------- drawing ---------- */
  const el = (tag, attrs, parent) => { const n = document.createElementNS(SVGNS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; };
  function buildBoard() {
    const p = game.puzzle;
    const fi = fitInfo(); aspect = fi.aspect; scaleAt = fi.scale;
    const lay = ART.layers(p, game.pins, null, "mb", aspect, scaleAt);
    geo = lay.g;
    board.setAttribute("viewBox", `0 0 ${geo.W} ${geo.H}`);
    board.innerHTML = `<defs>${lay.clip}</defs>`;
    L = {};
    L.lid = el("g", { class: "lid" }, board); L.lid.innerHTML = lay.lid;
    L.sheet = el("g", { class: "sheet", "pointer-events": "none" }, board);
    L.back = el("g", { class: "back" }, board); L.back.innerHTML = lay.back;
    L.rollClip = el("g", { "clip-path": "url(#mb-drum)" }, board);
    L.roll = el("g", { class: "roll" }, L.rollClip);
    L.hi = el("g", { class: "hi" }, board);
    L.front = el("g", { class: "front" }, board); L.front.innerHTML = lay.front;
    L.counts = el("g", { class: "counts" }, board);
    L.arrows = el("g", { class: "arrows" }, board);
    L.key = el("g", {}, board); L.key.innerHTML = lay.key;
    L.fx = el("g", { class: "fx", "pointer-events": "none" }, board);
    drawPins();
    fitBoard();
    placeSheet();
  }

  /* ---------- the song sheet when the lid has no room to stand open ---------- */
  // "lid": the lid stands open behind the box (its sheet is L.sheet). "card": held sideways, the lid's sheet sits under
  // the buttons in the controls column. "tab": no room anywhere, so a little sheet tab on the box peeks at it (the
  // same card, floating just above the box until the next tap off the drum).
  const card = $("lid-card"), cardSvg = $("lid-svg");
  let sheetMode = "lid", cardGeo = null, cardSheet = null;
  function drawCard(h) {
    cardGeo = { W: 400, lidH: h, card: true };
    cardSvg.setAttribute("viewBox", `12 -1 376 ${h + 18}`);
    cardSvg.innerHTML = ART.lid(cardGeo);
    cardSheet = el("g", { class: "sheet" }, cardSvg);
  }
  function placeSheet() {
    closePeek();
    if (L.tab) { L.tab.remove(); L.tab = null; }
    const ps = $("play-screen");
    ps.classList.remove("has-card"); card.hidden = true; card.style.width = "";
    if (geo.lidH) { sheetMode = "lid"; return; }
    if (sideways()) {
      // the height left under the buttons (on big screens the controls are one centred stack, so under the stack)
      const tools = document.querySelector(".tools").getBoundingClientRect(), top = document.querySelector(".top").getBoundingClientRect();
      const pad = parseFloat(getComputedStyle($("app")).paddingBottom) || 12;
      const avail = innerWidth >= 1000 ? innerHeight - 40 - (tools.bottom - top.top) - 14 : innerHeight - pad - tools.bottom - 14;   // 6 px row gap, 8 to spare
      const w = tools.width, hpx = Math.min(avail, w * 0.36, 170);
      if (w && hpx >= 48) {
        // a short strip gets a narrower card instead of a squashed one (its lid at least 60 units tall)
        let h = Math.round((376 * hpx) / w - 18);
        if (h < 60) { h = 60; card.style.width = Math.floor((hpx * 376) / (h + 18)) + "px"; }
        sheetMode = "card"; drawCard(Math.min(128, h)); ps.classList.add("has-card"); card.hidden = false;
        if (!show) writeSheet(false);
        return;
      }
    }
    sheetMode = "tab";
    drawCard(96);
    L.tab = document.createElementNS(SVGNS, "g"); L.tab.innerHTML = ART.sheetTab(geo);
    board.insertBefore(L.tab, L.key);
    if (!show) writeSheet(false);
  }
  const peeking = () => card.classList.contains("pop");
  function openPeek() {
    if (sheetMode !== "tab" || !cardGeo) return;
    // just above the box, like the lid lifting; held sideways, at the foot of the controls column instead
    // as wide as the header (or the controls column), so it covers the pickers cleanly instead of half of them
    const side = sideways(), b = board.getBoundingClientRect(), c = document.querySelector(side ? ".tools" : ".top").getBoundingClientRect();
    const w = Math.min(c.width, side ? 420 : 640), h = (w * (cardGeo.lidH + 18)) / 376;
    card.classList.add("pop"); card.hidden = false;
    card.style.width = w + "px"; card.style.left = c.left + (c.width - w) / 2 + "px";
    card.style.top = (side ? Math.max(6, innerHeight - 10 - h) : Math.max(6, b.top + 8 - h)) + "px";
    if (L.tab) L.tab.querySelector(".sheet-tab").classList.add("on");
  }
  function closePeek() {
    if (!peeking()) return;
    card.classList.remove("pop"); card.hidden = true; card.style.width = card.style.left = card.style.top = "";
    if (L.tab) L.tab.querySelector(".sheet-tab").classList.remove("on");
  }
  // the peek stays open while you pin (it fills in as you go); any other tap closes it
  document.addEventListener("pointerdown", (ev) => {
    if (!peeking()) return;
    const t = ev.target;
    if (t.closest && (t.closest(".sheet-tab") || (t.closest("#board") && !t.closest(".key-btn")))) return;
    closePeek();
  }, true);
  function toggleSheet() { if (show) return; Sfx.tap(); if (peeking()) closePeek(); else openPeek(); }
  let lastJudge = null;
  function drawPins(popAt) {
    const p = game.puzzle;
    L.roll.innerHTML = ART.roll(geo, p, game.pins, isGiven);
    if (popAt) { const e = L.roll.querySelector(`.pin[data-c="${popAt[0]}"][data-r="${popAt[1]}"]`); if (e) e.classList.add(popAt[2] || "pop"); }
    const j = Tune.judge(p, game.pins);
    // a tag that has just turned gold pops once
    const was = lastJudge && lastJudge.key === game.key + p.seed ? lastJudge : null;
    L.counts.innerHTML = ART.counts(geo, p, j.counts);
    L.arrows.innerHTML = ART.arrows(geo, p, j.arrows);
    if (was) {
      j.counts.forEach((s, r) => { if (s === "ok" && was.counts[r] !== "ok") L.counts.querySelector(`.ctag[data-r="${r}"]`).classList.add("gold-pop"); });
      j.arrows.forEach((s, i) => { if (s === "ok" && was.arrows[i] !== "ok") { const e = L.arrows.querySelector(`.atag[data-i="${i}"]`); if (e) e.classList.add("gold-pop"); } });
    }
    lastJudge = { key: game.key + p.seed, counts: j.counts, arrows: j.arrows };
    if (!show) writeSheet(false);   // the lid's sheet shows the tune as it's pinned so far
    return j;
  }

  /* ---------- tapping the drum ---------- */
  function svgPoint(ev) {
    const m = board.getScreenCTM(); if (!m) return null;
    const pt = board.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
    return pt.matrixTransform(m.inverse());
  }
  board.addEventListener("pointerdown", (ev) => {
    if (!game || show) return;
    if (ev.target.closest && ev.target.closest(".sheet-tab")) { ev.preventDefault(); toggleSheet(); return; }
    const q = svgPoint(ev); if (!q) return;
    if (ev.target.closest && ev.target.closest(".key-btn")) return;   // the key has its own click
    const g = geo;
    if (q.x < g.x0 - 4 || q.x > g.x1 + 4 || q.y < g.drumTop || q.y > g.drumBot) return;
    const c = Math.max(0, Math.min(game.puzzle.B - 1, Math.floor((q.x - g.x0) / g.cw)));
    const r = Math.max(0, Math.min(game.puzzle.K - 1, Math.floor((g.drumBot - 8 - q.y) / g.rh)));
    ev.preventDefault();
    tapCell(c, r);
  });
  function tapCell(c, r) {
    if (!game || show) return;
    if (playing) stopPlay();
    if (game.solved) { tip("This tune is finished. Tap Play to hear it, or New for another.", 3500); return; }
    const p = game.puzzle, before = game.pins[c].slice();
    if (isGiven(c, r)) { Sfx.stuck(); drawPins([c, r, "nudge"]); tip("That pin came in the box, so it stays.", 2800); return; }
    let after;
    if (before.includes(r)) after = before.filter((x) => x !== r);
    else if (p.ch[c] === 1) {
      if (before.length && isGiven(c, before[0])) { Sfx.stuck(); drawPins([c, before[0], "nudge"]); tip("This beat's pin came in the box.", 2800); return; }
      after = [r];
    } else {
      if (before.length >= 2) {
        const free = before.filter((x) => !isGiven(c, x));
        if (!free.length) { Sfx.stuck(); tip("Both pins in this beat came in the box.", 2800); return; }
        // a full chord: the newest of its own pins moves to the new hole
        after = before.filter((x) => x !== free[free.length - 1]).concat(r);
      } else after = before.concat(r);
      after.sort((a, b) => a - b);
    }
    apply(c, before, after);
    if (after.includes(r)) Sfx.pluck(r); else Sfx.remove(r);
  }
  function apply(c, before, after, cls) {
    game.pins[c] = after;
    game.hist.push({ c, b: before, a: after });
    if (game.hist.length > 400) game.hist.shift();
    const added = after.find((x) => !before.includes(x));
    L.hi.innerHTML = "";
    const j = drawPins(added != null ? [c, added, cls] : null);
    tip("");
    updateStatus();
    if (j.done && !game.solved) { record(); setTimeout(win, 380); }
    persist();
  }
  function undo() {
    if (!game || game.solved || show || !game.hist.length) return;
    stopPlay();
    const h = game.hist.pop();
    if (h.c < 0) game.pins = h.all.map((rows) => rows.slice()); else game.pins[h.c] = h.b.slice();
    Sfx.undo();
    L.hi.innerHTML = "";
    drawPins(); tip(""); updateStatus(); persist();
  }
  function restart() {
    if (!game || game.solved || show) return;
    const placed = game.pins.some((rows, c) => rows.some((r) => !isGiven(c, r)));
    if (!placed) return;
    stopPlay();
    const keep = freshGame(game.puzzle).pins;
    game.hist.push({ c: -1, all: game.pins.map((rows) => rows.slice()) });   // one undo brings every pin back
    game.pins = keep;
    Sfx.undo();
    L.hi.innerHTML = "";
    drawPins(); tip("The drum is clear again. Undo brings the pins back.", 3000); updateStatus(); persist();
  }
  // a hint takes out a pin that doesn't belong first; otherwise it puts in one right pin, next to a beat that's done
  function hint() {
    if (!game || game.solved || show) return;
    stopPlay();
    const p = game.puzzle;
    for (let c = 0; c < p.B; c++) {
      const wrong = game.pins[c].find((r) => !p.sol[c].includes(r));
      if (wrong != null) {
        game.hints++;
        apply(c, game.pins[c].slice(), game.pins[c].filter((r) => r !== wrong));
        Sfx.hint();
        mark(c, wrong);
        tip(`Hint: beat ${c + 1} doesn't play the ${NOTE_NAME[wrong]} note, so that pin came out.`, 5000);
        return;
      }
    }
    const open = [...Array(p.B).keys()].filter((c) => game.pins[c].length < p.ch[c]);
    if (!open.length) return;
    const full = (c) => c >= 0 && c < p.B && game.pins[c].length === p.ch[c];
    let c = open.find((k) => full(k - 1) || full(k + 1)) ?? open[0];
    // better: a beat the clues settle for sure, in the fewest rounds of logic
    if (Tune.logic) for (let pass = 1, found = false; pass <= 2 * p.B && !found; pass++) {
      const { cand } = Tune.logic(p, pass, game.pins);
      for (const k of open) if (cand[k] && cand[k].length === 1) { c = k; found = true; break; }
    }
    const r = p.sol[c].find((x) => !game.pins[c].includes(x));
    game.hints++;
    apply(c, game.pins[c].slice(), game.pins[c].concat(r).sort((a, b) => a - b), "hinted");
    Sfx.hint(); setTimeout(() => Sfx.pluck(r), 260);
    tip(`Hint: beat ${c + 1} plays the ${NOTE_NAME[r]} note.`, 4500);
  }
  // a dashed ring round a hole, for the hint that took a pin out
  function mark(c, r) {
    L.hi.innerHTML = `<circle class="cell-hi" cx="${geo.cx(c).toFixed(1)}" cy="${geo.cy(r).toFixed(1)}" r="${(geo.pinR + 4).toFixed(1)}"/>`;
    clearTimeout(mark.t); mark.t = setTimeout(() => { if (L.hi) L.hi.innerHTML = ""; }, 3000);
  }

  /* ---------- the turning drum: the Play key and the win ---------- */
  const beatOf = (p) => PASS / (p.B + GAP);
  function setShift(x) { L.roll.setAttribute("transform", `translate(${(-x).toFixed(2)} 0)`); }
  // pluck the teeth and send up a note as each beat reaches the comb
  // the tune written on the lid's sheet: all at once, or one beat at a time as the box plays it
  // (the lid's own sheet, or the sheet card when the lid has no room: placeSheet)
  function writeSheet(animate, c) {
    const T = sheetMode === "lid" ? (L.sheet && geo.lidH ? { g: geo, el: L.sheet } : null) : (cardSheet ? { g: cardGeo, el: cardSheet } : null);
    if (!T) return;
    const p = game.puzzle;
    if (c == null) { T.el.innerHTML = ""; if (!animate) game.pins.forEach((rows, k) => writeSheet(false, k)); return; }
    const old = T.el.querySelector(`[data-c="${c}"]`);
    if (old) { if (animate && old.animate) old.animate([{ transform: "translateY(0)" }, { transform: "translateY(-6px)" }, { transform: "translateY(0)" }], { duration: 300, easing: "ease-out" }); return; }
    const g = el("g", { "data-c": c }, T.el);
    g.innerHTML = ART.sheetNote(T.g, p, c, game.pins[c]);
    if (animate && g.animate) g.animate([{ transform: "translateY(-10px)", opacity: 0 }, { transform: "translateY(0)", opacity: 1 }], { duration: 280, easing: "ease-out" });
  }
  function pluckFx(c, big, write) {
    const p = game.puzzle, rows = game.pins[c];
    if (write) writeSheet(true, c);
    rows.forEach((r, k) => {
      const t = L.back.querySelector(`.tooth[data-r="${r}"]`);
      if (t && t.animate) t.animate([{ transform: "translateY(0)" }, { transform: "translateY(-1.8px)" }, { transform: "translateY(1.3px)" }, { transform: "translateY(-0.6px)" }, { transform: "translateY(0)" }], { duration: 340, easing: "ease-out" });
      if (k > 0) return;
      const x = geo.x0 + 6 + Math.random() * 10, y = geo.cy(Math.max(...rows));
      const col = ART.NOTE[Math.max(...rows)], s = big ? 26 : 20;
      const outer = el("g", {}, L.fx);
      outer.innerHTML = rows.length > 1 ? ART.twoNotes(x, y, s, col) : ART.noteGlyph(x, y, s, col);
      const dx = (big ? 40 : 18) + Math.random() * (big ? 120 : 40), dy = -(y - geo.top + 10) * (big ? 1 : 0.55) - (big ? 30 : 16);
      if (!outer.animate) { setTimeout(() => outer.remove(), 1200); return; }
      const a = outer.animate([{ transform: "translate(0,0) rotate(0deg)", opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.62 },
        { transform: `translate(${dx.toFixed(0)}px, ${dy.toFixed(0)}px) rotate(${(Math.random() * 30 - 15).toFixed(0)}deg)`, opacity: 0 }],
      { duration: big ? 2600 : 1700, easing: "cubic-bezier(.2,.7,.4,1)" });
      a.onfinish = () => outer.remove();
    });
  }
  // turn the drum for `turns` turns from now, plucking as each beat passes; resolves when it's done
  function turn(turns, big, bag) {
    const p = game.puzzle, beat = beatOf(p), circ = (p.B + GAP) * geo.cw, t0 = performance.now(), total = turns * PASS * 1000;
    let next = 0;   // the next beat to pluck, counted across turns
    return new Promise((ok) => {
      const f = (now) => {
        const t = Math.min(total, now - t0), x = (t / 1000 / beat) * geo.cw;
        setShift(x % circ);
        while (next < turns * (p.B + GAP)) {
          const at = (next + 0.5) * beat * 1000;
          if (at > t) break;
          const c = next % (p.B + GAP);
          if (c < p.B) pluckFx(c, big && next >= p.B + GAP, big);
          next++;
        }
        if (t < total) bag.rafs.push(requestAnimationFrame(f)); else { setShift(0); ok(); }
      };
      bag.rafs.push(requestAnimationFrame(f));
    });
  }
  function wind() {
    const k = L.key.querySelector(".key-spin"); if (!k) return;
    k.classList.remove("wind"); void k.getBoundingClientRect(); k.classList.add("wind");
  }
  function playTune() {
    if (!game || show) return;
    if (playing) { stopPlay(); return; }
    const p = game.puzzle, beat = beatOf(p);
    if (!game.pins.some((rows) => rows.length)) { tip("Put some pins in first, then the box can play them.", 3000); return; }
    wind(); Sfx.wind();
    const bag = { rafs: [], timers: [] };
    playing = bag;
    L.key.querySelector(".key-btn").classList.add("on");
    const w = L.key.querySelector(".key-word"); if (w) w.textContent = "Stop";
    const lead = 0.5;
    Sfx.play(game.pins.map((rows, c) => ({ at: lead + (c + 0.5) * beat, rows })));
    bag.timers.push(setTimeout(() => { if (playing === bag) turn(1, false, bag).then(() => { if (playing === bag) stopPlay(); }); }, lead * 1000));
  }
  function stopPlay() {
    if (!playing) return;
    playing.rafs.forEach(cancelAnimationFrame); playing.timers.forEach(clearTimeout);
    playing = null;
    Sfx.stopPlay();
    if (L.roll) setShift(0);
    if (L.fx) L.fx.innerHTML = "";
    const k = L.key && L.key.querySelector(".key-btn"); if (k) k.classList.remove("on");
    const w = L.key && L.key.querySelector(".key-word"); if (w) w.textContent = "Play";
  }
  board.addEventListener("click", (ev) => { if (ev.target.closest && ev.target.closest(".key-btn")) { Sfx.tap(); playTune(); } });
  board.addEventListener("keydown", (ev) => { if ((ev.key === "Enter" || ev.key === " ") && ev.target.closest && ev.target.closest(".key-btn")) { ev.preventDefault(); playTune(); } });
  board.addEventListener("keydown", (ev) => { if ((ev.key === "Enter" || ev.key === " ") && ev.target.closest && ev.target.closest(".sheet-tab")) { ev.preventDefault(); toggleSheet(); } });

  /* ---------- status ---------- */
  function updateStatus() {
    const p = game.puzzle, total = p.ch.reduce((a, b) => a + b, 0), placed = game.pins.reduce((a, rows) => a + rows.length, 0);
    HOUSE_STATUS.chip($("pins"), [["Pins", `${placed}/${total}`]]);
    $("book-btn").innerHTML = `<svg viewBox="-12 -12 24 24" aria-hidden="true">${ART.noteGlyph(0, 0, 20, ART.COL.brassL)}</svg><span class="bk-word">Tune book</span><span class="bk-short">Tunes</span><b>${store.book.length}</b>`;
    const placedOwn = game.pins.some((rows, c) => rows.some((r) => !isGiven(c, r)));
    $("undo-btn").disabled = game.solved || !game.hist.length;
    $("restart-btn").disabled = game.solved || !placedOwn;
    $("hint-btn").disabled = game.solved;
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

  // how much room the box has: below the header, above the tip line and buttons (or beside them, held sideways)
  const sideways = () => matchMedia("(orientation: landscape) and (max-height: 520px), (min-width: 1000px) and (min-aspect-ratio: 5/4)").matches;
  function fitInfo() {
    // measured from the header's foot (the box's own top moves with its centring margin)
    const wrap = $("board-wrap"), side = sideways(), top = document.querySelector(".top").getBoundingClientRect().bottom + 8 + scrollY;
    const below = side ? 0 : [".hint-slot", ".tools"].reduce((n, s) => { const e = document.querySelector(s); const r = e ? e.getBoundingClientRect().height : 0; return n + (r > 0 ? r + 8 : 0); }, 0);
    const pad = parseFloat(getComputedStyle($("app")).paddingBottom) || 12;
    const h = Math.max(160, innerHeight - (side ? (innerWidth >= 1000 ? 50 : 10) : top) - below - pad - 6);   // a big screen on its side: a little air above and below the lid (iPad sweep 2026-12-31)
    // held sideways the box shares the width with the controls column (470 px wide on big screens)
    const w = side ? (innerWidth >= 1000 ? innerWidth - 470 - 28 - 40 : innerWidth * 0.56)
      : Math.min(wrap.parentElement.clientWidth || innerWidth, innerWidth >= 700 && innerHeight >= 700 ? 680 : 560);
    const a = Math.max(0.55, Math.min(1.5, h / w));
    return { h, w, aspect: a, scale: Math.min(w, h / a) / 400 };   // scale: screen px per board unit
  }
  // fit the box so the header, tip line and buttons all stay in view
  function fitBoard() {
    const f = fitInfo();
    $("board-wrap").style.setProperty("--fit-w", Math.floor(Math.min(f.w, f.h * (geo ? geo.W / geo.H : 1))) + "px");
  }
  addEventListener("resize", () => {
    // a new shape of screen: rows as tall as it has room for (never mid-show or mid-tune)
    const f = fitInfo();
    if (game && !show && !playing && (Math.abs(f.aspect - aspect) > 0.03 || Math.abs(f.scale / scaleAt - 1) > 0.06)) buildBoard();
    else { fitBoard(); if (game && !show && !playing) placeSheet(); else closePeek(); }
    drawWall();
  });

  /* ---------- the win show ---------- */
  // The clue tags turn gold in a sweep, the key winds, and the drum turns twice, playing the player's tune: as each
  // beat reaches the comb its tooth trembles and a note floats up. The second time round the box adds a low hum and
  // an echo, and bigger notes float right out of the box. Then a glissando runs up the comb, a ring of notes bursts
  // from the drum, and the box ends on a soft home chord. 1.2 s of grace, then a tap skips to the end.
  let pending = null, cardAt = 0;
  function record() {
    game.solved = true;
    if (!DEMO) firstTips.done(game);   // test pages never save
    const p = game.puzzle, s = store.stats[game.key] || (store.stats[game.key] = { solved: 0 });
    s.solved++;
    game.t = clock.stop();
    const prevBest = store.bestTimes[game.key] || null;   // this size + difficulty's best before this win (the card's line)
    if (game.t > 0 && !(store.bestTimes[game.key] <= game.t)) store.bestTimes[game.key] = game.t;
    clock.best = store.bestTimes[game.key] || null;
    store.book = [{ name: p.name, B: p.B, K: p.K, sol: game.pins.map((rows) => rows.slice()), diff: p.diff, size: p.size }].concat(store.book).slice(0, BOOK_MAX);
    persist();
    pending = { hints: game.hints | 0, t: game.t, prevBest };
    updateStatus();
  }
  function stopShow() {
    if (!show) return;
    show.timers.forEach(clearTimeout);
    show.rafs.forEach(cancelAnimationFrame);
    document.removeEventListener("pointerdown", show.skip, true);
    document.removeEventListener("keydown", show.skip, true);
    if (show.chip) show.chip.remove();
    show = null;
    if (L.roll) setShift(0);
    if (L.fx) L.fx.innerHTML = "";
  }
  function swallowNextClick() {
    const eat = (ev) => { ev.preventDefault(); ev.stopPropagation(); document.removeEventListener("click", eat, true); };
    document.addEventListener("click", eat, true);
    setTimeout(() => document.removeEventListener("click", eat, true), 600);
  }
  // a ring of notes bursts out of the middle of the drum and drifts down
  function burst() {
    const cx = (geo.x0 + geo.x1) / 2, cy = geo.drumTop + 10, n = 11;
    for (let i = 0; i < n; i++) {
      const a = Math.PI + (i / (n - 1)) * Math.PI, d = 90 + (i % 3) * 22, col = ART.NOTE[i % game.puzzle.K];
      const outer = el("g", {}, L.fx);
      outer.innerHTML = i % 4 === 1 ? ART.twoNotes(cx, cy, 22, col) : ART.noteGlyph(cx, cy, 22, col);
      if (!outer.animate) { setTimeout(() => outer.remove(), 1500); continue; }
      const dx = Math.cos(a) * d, dy = Math.sin(a) * d * 0.8;
      const an = outer.animate([{ transform: "translate(0,0) scale(0.4)", opacity: 0 }, { transform: `translate(${(dx * 0.7).toFixed(0)}px, ${(dy * 0.7).toFixed(0)}px) scale(1)`, opacity: 1, offset: 0.45 },
        { transform: `translate(${dx.toFixed(0)}px, ${(dy + 70).toFixed(0)}px) scale(0.9)`, opacity: 0 }], { duration: 2400, easing: "ease-out" });
      an.onfinish = () => outer.remove();
    }
  }
  function sweep(at0, bag) {
    const tags = [...L.counts.querySelectorAll(".ctag")].reverse().concat([...L.arrows.querySelectorAll(".atag")]);
    tags.forEach((t, i) => bag.timers.push(setTimeout(() => { t.classList.remove("gold-pop"); void t.getBoundingClientRect(); t.classList.add("gold-pop"); }, (at0 + (i / tags.length) * 0.7) * 1000)));
  }
  function win() {
    if (!game || !pending) return;
    const { hints, t: winT, prevBest } = pending; pending = null;
    stopShow(); stopPlay(); Sfx.stopWin(); tip(""); L.hi.innerHTML = ""; closePeek();
    writeSheet(true);   // a clean sheet: the show writes the tune onto it
    fillWinCard(hints, winT, prevBest);
    const toCard = () => { stopShow(); if (game && game.solved) { writeSheet(false); showWinCard(); Sfx.chime(); Sfx.buzz("success"); } };
    if (reduceMotion()) { setTimeout(toCard, 900); return; }
    const p = game.puzzle, beat = beatOf(p);
    const plan = { sweep: 0.1, key: 1.0, pass1: 1.6, beat, tune: game.pins.map((r) => r.slice()), K: p.K };
    plan.pass2 = plan.pass1 + PASS; plan.gliss = plan.pass2 + PASS + 0.05; plan.chord = plan.gliss + p.K * 0.07 + 0.3; plan.end = plan.chord + 2.4;
    Sfx.win(plan);
    const timers = [], rafs = [], at = (s, fn) => timers.push(setTimeout(fn, s * 1000));
    const bag = { timers, rafs };
    sweep(plan.sweep, bag);
    at(plan.key, wind);
    at(plan.pass1, () => turn(2, true, bag));
    at(plan.gliss, () => {
      for (let r = 0; r < p.K; r++) setTimeout(() => {
        const t = L.back.querySelector(`.tooth[data-r="${r}"]`);
        if (t && t.animate) t.animate([{ transform: "translateY(0)" }, { transform: "translateY(-2px)" }, { transform: "translateY(1.4px)" }, { transform: "translateY(0)" }], { duration: 380 });
      }, r * 70);
    });
    at(plan.chord - 0.1, burst);
    const GRACE = 1200;   // ms: taps and keys are ignored this long, then the "Tap to skip" chip shows
    const t0 = performance.now();
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; chip.hidden = true;
    if (sheetMode === "card") {   // held sideways with the sheet card: the chip sits in the (empty) tip line, off the card
      const t = document.querySelector(".hint-slot").getBoundingClientRect(), col = document.querySelector(".tools").getBoundingClientRect();
      chip.style.bottom = "auto"; chip.style.top = Math.round(t.top + t.height / 2 - 18) + "px"; chip.style.left = Math.round(col.left + col.width / 2) + "px";
    }
    document.body.appendChild(chip);
    at(GRACE / 1000, () => { chip.hidden = false; });
    at(plan.end, toCard);
    const finish = () => { Sfx.stopWin(); toCard(); };
    const skip = (ev) => {
      if (ev.type === "keydown" && !["Enter", " ", "Escape"].includes(ev.key)) return;
      if (performance.now() - t0 < GRACE) {   // the last pin never skips the show, and it never reaches a button either
        if (ev.type === "pointerdown") { ev.preventDefault(); swallowNextClick(); }
        return;
      }
      ev.preventDefault(); ev.stopPropagation();
      if (ev.type === "pointerdown" || ev.key === " " || ev.key === "Enter") swallowNextClick();
      finish();
    };
    show = { timers, rafs, skip, finish, chip };
    document.addEventListener("pointerdown", skip, true);
    document.addEventListener("keydown", skip, true);
  }
  function fillWinCard(hints, t, prevBest) {
    const p = game.puzzle, n = store.book.length;
    $("win-thumb").innerHTML = ART.thumb(p, game.pins, 196);
    $("win-name").textContent = `\u201c${p.name}\u201d`;
    $("win-info").textContent = `${DIFF_NAME[p.diff]}, ${p.B} beats` + (hints ? ` \u00b7 ${hints} ${hints === 1 ? "hint" : "hints"}` : "");
    $("win-best").textContent = n <= 1 ? "The first tune in your tune book." : `Tune ${n} in your tune book.`;
    HOUSE_CLOCK.bestLine($("win-best-t"), t, prevBest);   // the house "New best time!" line, only on a real new best
  }
  // the win card sits over the middle of the board
  function cardOverBoard() {
    const card = $("win-modal").querySelector(".win-card");
    card.style.translate = "";
    if (!card.offsetWidth) return;
    const o = card.offsetParent ? card.offsetParent.getBoundingClientRect() : { left: 0, top: 0 };
    const b = board.getBoundingClientRect(), w = card.offsetWidth, h = card.offsetHeight;
    if (!b.height || h > innerHeight - 16) return;
    const x = Math.max(8, Math.min(innerWidth - w - 8, b.left + b.width / 2 - w / 2));
    const y = Math.max(8, Math.min(innerHeight - h - 8, b.top + b.height / 2 - h / 2));
    card.style.translate = `${Math.round(x - o.left - card.offsetLeft)}px ${Math.round(y - o.top - card.offsetTop)}px`;
  }
  addEventListener("resize", cardOverBoard);
  function showWinCard() { $("win-modal").hidden = false; cardAt = performance.now(); cardOverBoard(); $("win-new-btn").focus({ preventScroll: true }); }
  function closeWinCard() { $("win-modal").hidden = true; }

  /* ---------- how to play ---------- */
  // A little box in the game's own art, without its front panel (the plate and key aren't part of the lesson).
  function howBox(p, pins, id) {
    const j = Tune.judge(p, pins);
    j.counts = j.counts.map((st, r) => (p.counts[r] === 0 && !pins.some((rows) => rows.includes(r)) ? "ok" : st));   // an empty 0 row is right from the start
    const L = ART.layers(p, pins, { counts: j.counts, arrows: j.arrows }, id), isGiven = (c, r) => p.givens.some((q) => q[0] === c && q[1] === r);
    return { L, j, isGiven, g: L.g };
  }
  // Page 1, a worked example that loops: a four-beat tune with one pin given. The pins go in one beat at a time and
  // each tag turns gold as its beats are filled, then the finished tune holds and it starts again.
  // (Reduced motion shows the finished picture.)
  function howPicture() {
    const p = { B: 4, K: 4, ch: [1, 1, 1, 1], sol: [[1], [3], [0], [0]], arrows: ["U", "D", "s"], counts: [2, 1, 0, 1], givens: [[0, 1]], name: "Little Tune" };
    const steps = [[[1], [], [], []], [[1], [3], [], []], [[1], [3], [0], []], [[1], [3], [0], [0]]];
    const still = reduceMotion(), D = 6.4, T = [0, 0.16, 0.36, 0.56, 1];   // when each picture starts (share of the loop)
    const base = howBox(p, steps[3], "mbh1"), g = base.g;
    let frames = "";
    steps.forEach((pins, k) => {
      const b = howBox(p, pins, "mbh1");
      const inner = `<g clip-path="url(#mbh1-drum)">${ART.roll(g, p, pins, b.isGiven)}</g>${ART.drumEnds(g)}${b.L.counts}${b.L.arrows}`;
      if (still) { if (k === 3) frames += inner; return; }
      const a = T[k], z = T[k + 1], v = k === 0 ? "1;1;0;0;1" : k === 3 ? "0;0;1;1;0" : "0;0;1;0;0";
      const kt = k === 0 ? `0;${z};${z + 0.001};0.999;1` : k === 3 ? `0;${a};${a + 0.001};0.97;1` : `0;${a};${a + 0.001};${z};1`;
      frames += `<g opacity="${k === 0 ? 1 : 0}"><animate attributeName="opacity" values="${v}" keyTimes="${kt}" calcMode="discrete" dur="${D}s" repeatCount="indefinite"/>${inner}</g>`;
    });
    // a soft ring pops round each new pin as it goes in
    let rings = "";
    if (!still) [[1, 3], [2, 0], [3, 0]].forEach(([c, r], k) => {
      const t = T[k + 1], x = g.cx(c), y = g.cy(r), R = g.pinR;
      rings += `<circle cx="${x}" cy="${y}" r="${R}" fill="none" stroke="#fff4e0" stroke-width="3.5" opacity="0">` +
        `<animate attributeName="r" values="${R};${R};${R * 2.1};${R * 2.1}" keyTimes="0;${t};${t + 0.08};1" dur="${D}s" repeatCount="indefinite"/>` +
        `<animate attributeName="opacity" values="0;0;0.95;0;0" keyTimes="0;${t};${t + 0.005};${t + 0.08};1" dur="${D}s" repeatCount="indefinite"/></circle>`;
    });
    const H = g.panelTop + 4;
    return `<svg viewBox="0 0 ${g.W} ${H}" aria-hidden="true"><defs>${base.L.clip}<clipPath id="mbh1-cut"><rect width="${g.W}" height="${H}"/></clipPath></defs>` +
      `<g clip-path="url(#mbh1-cut)">${base.L.back}${frames}${rings}</g></svg>`;
  }
  // Page 2: what Medium and Hard add, finished, with each new piece pointed out. Hard: a chord beat (two pins; the
  // tag on top goes by the higher one), a dot for no clue and a blank count. Medium: the same without the chord.
  function howPicture2(hard) {
    const p = hard
      ? { B: 4, K: 5, ch: [1, 2, 1, 1], sol: [[1], [1, 3], [2], [2]], arrows: ["U", "d", null], counts: [null, 2, 2, 1, 0], givens: [[0, 1]], name: "" }
      : { B: 4, K: 5, ch: [1, 1, 1, 1], sol: [[1], [3], [2], [2]], arrows: ["U", "d", null], counts: [null, 1, 2, 1, 0], givens: [[0, 1]], name: "" };
    const b = howBox(p, p.sol, "mbh2"), g = b.g, L = b.L;
    const H = (hard ? g.chordY + 16 : g.drumBot + 10);
    // a gold outline round each thing the words below explain
    const ring = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(w, h) / 2}" fill="none" stroke="#f8dc8a" stroke-width="3.5" stroke-dasharray="6 4"/>`;
    let marks = ring(g.x0 + 3 * g.cw - 16, g.arrowY - 16, 32, 32) + ring(g.tagX - 19, g.cy(0) - 19, 38, 38);
    if (hard) marks += ring(g.cx(1) - 24, g.cy(3) - 22, 48, g.chordY - g.cy(3) + 36);
    return `<svg viewBox="0 0 ${g.W} ${H}" aria-hidden="true"><defs>${L.clip}<clipPath id="mbh2-cut"><rect width="${g.W}" height="${H}"/></clipPath></defs>` +
      `<g clip-path="url(#mbh2-cut)">${L.back}<g clip-path="url(#mbh2-drum)">${L.roll}</g>${ART.drumEnds(g)}${ART.chordTags(g, p)}${L.counts}${L.arrows}${marks}</g></svg>`;
  }
  $("how-pic").innerHTML = howPicture();
  const mk = (code) => `<svg viewBox="-13 -11 26 22" aria-hidden="true"><rect x="-12" y="-10" width="24" height="20" rx="6" fill="#fff4e0" stroke="#7a4e32" stroke-width="1.8"/>${ART.glyph(code, 0, 0, 8.5, "#5a3a22")}</svg>`;
  $("mk-u").innerHTML = mk("u"); $("mk-U").innerHTML = mk("U"); $("mk-s").innerHTML = mk("s"); $("mk-d").innerHTML = mk("d"); $("mk-D").innerHTML = mk("D");
  // where to start: a 0 count with its row left empty
  $("mk-start").innerHTML = `<svg viewBox="-15 -15 30 30" aria-hidden="true">${ART.countTag({ tagX: 0, cy: () => 0, rh: 30 }, 2, 0, "ok")}</svg>`;
  $("mk-given").innerHTML = `<svg viewBox="-13 -11 26 22" aria-hidden="true">${ART.pin(0, 0, 6, 1, true)}</svg>`;
  $("mk-ch").innerHTML = `<svg viewBox="-14 -12 28 24" aria-hidden="true"><rect x="-13" y="-11" width="26" height="22" rx="6" fill="#fff4e0" stroke="#7a4e32" stroke-width="1.8"/>${ART.chordMark(-1.2, 0.8, 1.18)}</svg>`;
  // the dot as it looks in the top row: on the box's red velvet, between two tags
  $("mk-dot").innerHTML = `<svg viewBox="-15 -11 30 22" aria-hidden="true"><rect x="-14" y="-10" width="28" height="20" rx="6" fill="${ART.COL.velvet}" stroke="#7a4e32" stroke-width="1.6"/><circle r="4" fill="${ART.COL.woodLL}" stroke="#7a4e32" stroke-width="1.2"/></svg>`;
  $("mk-blank").innerHTML = `<svg viewBox="-15 -15 30 30" aria-hidden="true">${ART.countTag({ tagX: 0, cy: () => 0, rh: 30 }, 0, null, "")}</svg>`;
  // page: 1 or 2; mode (page 2): "all" from the button, or "medium" / "hard" the first time that difficulty opens
  function howPage(n, mode = "all") {
    $("how-p1").hidden = n !== 1; $("how-p2").hidden = n !== 2;
    if (n === 2) {
      const hard = mode !== "medium";
      $("how-title2").textContent = mode === "hard" ? "New on Hard" : mode === "medium" ? "New on Medium" : "Medium and Hard";
      $("how-pic2").innerHTML = howPicture2(hard);
      $("how-help2").textContent = mode === "hard" ? "Hard: 7 notes, 8 or 10 beats." : mode === "medium" ? "Medium: 6 notes, 8 or 10 beats." : "Medium: 6 notes. Hard: 7. Both 8 or 10 beats.";
      document.querySelector(".how-new .how-hard").hidden = !hard;
      document.querySelectorAll(".how-new li").forEach((li) => li.classList.toggle("new", mode === "hard" && li.classList.contains("how-hard")));
      $("how-back").hidden = mode !== "all";
    }
    $("how-modal").querySelector(".card").scrollTop = 0;
    const ex = $("how-pic").firstElementChild; if (n === 1 && ex && ex.setCurrentTime) ex.setCurrentTime(0);   // the worked example starts from the top
    $(n === 1 ? "how-close" : "how-close2").focus({ preventScroll: true });
  }
  function openHow(page = 1, mode) { if (show) show.finish(); stopPlay(); tip(""); closePeek(); $("how-modal").hidden = false; howPage(page, mode); }
  function closeHow() { $("how-modal").hidden = true; }
  $("how-btn").onclick = () => openHow(1);
  HOUSE_CLOCK.mountSwitch($("how-sws1"));   // "Show the clock", one switch for the whole arcade
  $("how-next").onclick = (ev) => { ev.stopPropagation(); Sfx.tap(); howPage(2); };
  $("how-back").onclick = (ev) => { ev.stopPropagation(); Sfx.tap(); howPage(1); };
  $("how-modal").addEventListener("click", () => { $("how-modal").hidden = true; });   // a tap anywhere else closes it
  // the first time a Medium or Hard tune opens, page 2 says what that difficulty adds (once each; Hard covers Medium)
  function newDiffTip() {
    if (DEMO || !game || game.solved || !$("how-modal").hidden) return;
    const d = game.puzzle.diff, seen = store.seenDiff || (store.seenDiff = {});
    if (d === "easy" || seen[d]) return;
    seen[d] = true; if (d === "hard") seen.medium = true;
    saveStore();
    openHow(2, d);
  }

  /* ---------- buttons ---------- */
  function ask(text, yes) {
    $("confirm-text").textContent = text;
    $("confirm-modal").hidden = false;
    $("confirm-yes").onclick = () => { $("confirm-modal").hidden = true; yes(); };
    $("confirm-no").onclick = () => { $("confirm-modal").hidden = true; };
    $("confirm-no").focus();
  }
  $("confirm-modal").addEventListener("click", (ev) => { if (ev.target === $("confirm-modal")) $("confirm-modal").hidden = true; });
  const inProgress = () => game && !game.solved && game.pins.some((rows, c) => rows.some((r) => !isGiven(c, r)));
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
    if (inProgress()) ask("Start a new tune? This one will be lost.", () => { firstTips.done(game); delete store.games[keyOf()]; newGame(); });
    else { delete store.games[keyOf()]; newGame(); }
  };
  $("win-new-btn").onclick = () => { closeWinCard(); delete store.games[keyOf()]; newGame(); };
  $("admire-btn").onclick = () => { closeWinCard(); tip("Tap Play on the box to hear it again, or New for another.", 4500); };
  // a tap anywhere around the win card closes it, the same as Admire it (wins.md); a tap on the card does nothing
  $("win-modal").addEventListener("click", (ev) => {
    if (ev.target !== $("win-modal") || performance.now() - cardAt < 400) return;
    $("admire-btn").click();
  });

  /* ---------- the tune book: every finished tune, newest first; tap one to hear it ---------- */
  let bookPlay = null;
  function openBook() {
    closePeek();
    stopPlay(); tip("");
    const list = store.book;
    $("book-sub").textContent = list.length ? `${list.length} ${list.length === 1 ? "tune" : "tunes"}` + (list.length >= BOOK_MAX ? ` (the newest ${BOOK_MAX} are kept)` : "") : "";
    $("book-list").innerHTML = list.length ? list.map((t, i) => `<button class="book-item" data-i="${i}">${ART.thumb(t, t.sol, 130)}<span>${ART.esc(t.name)}</span><small>${DIFF_NAME[t.diff] || ""}${t.diff ? " · " : ""}${t.B}</small></button>`).join("")
      : `<p class="muted book-empty">No tunes yet. Finish one and the box keeps it here for you.</p>`;
    $("book-modal").hidden = false; Sfx.tap();
  }
  function closeBook() { $("book-modal").hidden = true; Sfx.stopPlay(); clearTimeout(bookPlay); document.querySelectorAll(".book-item.playing").forEach((b) => b.classList.remove("playing")); }
  $("book-btn").onclick = openBook;
  $("book-modal").addEventListener("click", (ev) => {
    const b = ev.target.closest(".book-item");
    if (!b) { closeBook(); return; }
    const t = store.book[+b.dataset.i]; if (!t) return;
    document.querySelectorAll(".book-item.playing").forEach((x) => x.classList.remove("playing"));
    b.classList.add("playing");
    const beat = PASS / (t.B + GAP);
    Sfx.play(t.sol.map((rows, c) => ({ at: 0.1 + (c + 0.5) * beat, rows })));
    clearTimeout(bookPlay); bookPlay = setTimeout(() => b.classList.remove("playing"), (0.1 + t.B * beat + 0.6) * 1000);
  });

  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") {
      if (!$("book-modal").hidden) closeBook();
      else if (!$("confirm-modal").hidden) $("confirm-no").click();
      else if (!$("win-modal").hidden) $("admire-btn").click();
      else if (!$("how-modal").hidden) closeHow();
      else stopPlay();
      return;
    }
    if (modalOpen()) return;
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z") { ev.preventDefault(); undo(); }
  });
  const modalOpen = () => [...document.querySelectorAll(".modal")].some((m) => !m.hidden);
  function syncPickers() {
    document.querySelectorAll("#size-seg button").forEach((b) => { b.setAttribute("aria-checked", String(b.dataset.size === store.size)); b.textContent = `${Tune.beatCount(b.dataset.size, store.diff)} beats`; });
    document.querySelectorAll("#diff-seg button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.diff === store.diff)));
  }
  function switchTo(change) { persist(); stopShow(); stopPlay(); Sfx.stopWin(); Object.assign(store, change); saveStore(); openCurrent(); }
  document.querySelectorAll("#size-seg button").forEach((b) => { b.onclick = () => { if (b.dataset.size !== store.size || !game) switchTo({ size: b.dataset.size }); }; });
  document.querySelectorAll("#diff-seg button").forEach((b) => { b.onclick = () => { if (b.dataset.diff !== store.diff || !game) switchTo({ diff: b.dataset.diff }); }; });
  window.addEventListener("pagehide", () => { stopPlay(); persist(); });

  /* ---------- the wall: teal velvet with a loose scatter of little gold notes and dots (never a grid) ---------- */
  function drawWall() {
    const w = innerWidth, h = innerHeight, svg = $("page-wall"), r = Tune.rng(4242);
    let s = `<rect width="${w}" height="${h}" fill="${ART.COL.wall}"/>`;
    for (let i = 0; i < Math.ceil((w * h) / 90000) + 3; i++) {
      const x = r() * w, y = r() * h, rr = 60 + r() * 90;
      s += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${rr.toFixed(0)}" ry="${(rr * 0.7).toFixed(0)}" fill="${i % 2 ? "#2f6064" : "#295458"}"/>`;
    }
    const n = Math.ceil((w * h) / 7000);
    for (let i = 0; i < n; i++) {
      const x = r() * w, y = r() * h, t = r();
      s += t < 0.2 ? `<g opacity="0.55">${ART.noteGlyph(x, y, 10 + t * 30, "#c9a55a")}</g>`.replace(/#7a4e32/g, "#a5854a") : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.9 + t * 1.1).toFixed(2)}" fill="#8fa77a"/>`;
    }
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.innerHTML = s;
  }
  drawWall();
  $("orn").innerHTML = ART.ornament();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (game && !show && !playing && Math.abs(fitInfo().aspect - aspect) > 0.03) buildBoard(); else fitBoard(); });

  /* ---------- start ---------- */
  if (DEMO) {
    store.seenHow = true; store.games = {}; store.next = {};
    if (Tune.SIZES.includes(Q.get("size"))) store.size = Q.get("size");
    if (DIFF_NAME[Q.get("diff")]) store.diff = Q.get("diff");
    if (Q.get("book")) { const n = +Q.get("book"); for (let i = 0; i < n; i++) { const t = Tune.generate(i % 2 ? "large" : "small", ["easy", "medium", "hard"][i % 3], 900 + i); store.book.push({ name: t.name, B: t.B, K: t.K, sol: t.sol, diff: t.diff, size: t.size }); } }
    syncPickers();
    const p = Tune.generate(store.size, store.diff, +(Q.get("seed") || 4242));
    const g = freshGame(p);
    if (DEMO === "mid") {
      // about half the beats filled in, one of them wrong (so the coral shows)
      const order = [...Array(p.B).keys()].filter((c) => g.pins[c].length < p.ch[c]);
      order.slice(0, Math.ceil(order.length / 2)).forEach((c) => { g.pins[c] = p.sol[c].slice(); });
      if (Q.get("wrong") !== "0") { const c = order[order.length - 1]; const r = (p.sol[c][0] + 2) % p.K; if (!isGivenIn(p, c, r)) g.pins[c] = [r]; }
      g.hist = [{ c: 0, b: [], a: g.pins[0].slice() }];
    }
    startGame(g);
    if (DEMO === "solved") setTimeout(() => window.__music.solveIt(true), 0);
  } else {
    openCurrent();
    if (!store.seenHow) { openHow(); store.seenHow = true; saveStore(); }
  }
  function isGivenIn(p, c, r) { return p.givens.some((q) => q[0] === c && q[1] === r); }

  // test hooks (the smoke robot, the checker and the console)
  window.__music = {
    get game() { return game; }, store, tapCell, undo, hint, restart, playTune,
    // fill in the answer: at once (instant), or one pin at a time
    solveIt(instant) {
      if (!game || game.solved) return 0;
      const p = game.puzzle;
      if (instant) { game.pins = p.sol.map((rows) => rows.slice()); drawPins(); updateStatus(); record(); win(); if (show) show.finish(); return 1; }
      const todo = [];
      p.sol.forEach((rows, c) => rows.forEach((r) => { if (!game.pins[c].includes(r)) todo.push([c, r]); }));
      game.pins.forEach((rows, c) => rows.forEach((r) => { if (!p.sol[c].includes(r)) todo.unshift([c, r]); }));
      todo.forEach(([c, r], k) => setTimeout(() => tapCell(c, r), k * 260));
      return 1;
    },
    // every pin but one at once, then the last one for real, so the show plays as it does in a game
    demoWin() {
      if (!game || game.solved) return 0;
      const p = game.puzzle;
      let last = null;
      p.sol.forEach((rows, c) => rows.forEach((r) => { if (!isGiven(c, r)) last = [c, r]; }));
      if (!last) return 0;
      game.pins = p.sol.map((rows, c) => (c === last[0] ? rows.filter((r) => r !== last[1]) : rows.slice()));
      drawPins(); updateStatus();
      tapCell(last[0], last[1]);
      return 1;
    },
  };
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => Sfx.tap());
