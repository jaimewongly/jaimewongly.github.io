/* Two by Two (was Double Bubble) - the sliding-tile game. */
(function () {
  "use strict";
  const SIZE = 4, WIN_LEVEL = 11, SLIDE_MS = 120, SAVE_KEY = "fins-frosting-v1" /* old name kept so saved games carry over */, HISTORY_MAX = 50;
  const THEMES = window.FF_THEMES, tileFor = window.FF_tileFor;
  const $ = (id) => document.getElementById(id);

  const boardEl = $("board"), tilesEl = $("tiles"), progEl = $("prog");
  const overlay = $("overlay"), toastEl = $("toast"), collEl = $("collection");

  let state, history = [], nextId = 1, pending = null, settings;
  const els = new Map(); // tile id -> element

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
  })("double-bubble.tips", ".help");
  let gameNo = 0;   // this visit's games, so a won or lost game only counts once for the tips

  // ---------- saving ----------
  function freshState() { return { tiles: [], score: 0, won: false, keepGoing: false }; }
  function load() {
    let data = null;
    try { data = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { /* ignore */ }
    settings = { theme: "fish", best: 0, sound: true, foundLevel: 1, ...(data && data.settings) };
    // fish and cupcakes are discovered separately; an old single save counts for the theme it was played in
    if (!settings.found) settings.found = { [settings.theme]: settings.foundLevel || 1 };
    delete settings.foundLevel;
    if (!THEMES[settings.theme]) settings.theme = "fish";
    // a damaged save never stops the game: only tiles that sit on the board, one per square
    const seen = new Set(), onBoard = (t) => t && [t.r, t.c, t.level].every(Number.isInteger) && t.level >= 1 &&
      t.r >= 0 && t.r < SIZE && t.c >= 0 && t.c < SIZE && !seen.has(t.r * SIZE + t.c) && seen.add(t.r * SIZE + t.c);
    const tiles = data && data.state && Array.isArray(data.state.tiles) ? data.state.tiles.filter(onBoard) : [];
    if (tiles.length) {
      state = { ...freshState(), ...data.state };
      state.tiles = tiles.map((t) => ({ id: nextId++, level: t.level, r: t.r, c: t.c }));
      history = (Array.isArray(data.history) ? data.history : []).filter((h) => h && Array.isArray(h.tiles)).slice(-HISTORY_MAX);
      return true;
    }
    state = freshState();
    return false;
  }
  // A town link can open the game in one theme: ?theme=fish (Sea Friends) or ?theme=cupcake (Cupcakes; "frosting"
  // works too). It shows that theme without changing the player's own saved pick; tapping a theme button saves as usual.
  const urlTheme = (() => {
    let t = ""; try { t = (new URLSearchParams(location.search).get("theme") || "").toLowerCase(); } catch (e) { /* ignore */ }
    if (t === "frosting" || t === "cupcakes") t = "cupcake";
    return THEMES[t] ? t : null;
  })();
  let keptTheme = null;   // the player's saved pick, kept aside while a link shows the other theme
  function save() {
    const plain = (s) => ({ ...s, tiles: s.tiles.map((t) => ({ level: t.level, r: t.r, c: t.c })) });
    const keep = keptTheme ? { ...settings, theme: keptTheme } : settings;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify({ settings: keep, state: plain(state), history: history.slice(-HISTORY_MAX) })); } catch (e) { /* ignore */ }
  }
  function snapshot() { return { tiles: state.tiles.map((t) => ({ level: t.level, r: t.r, c: t.c })), score: state.score, won: state.won, keepGoing: state.keepGoing }; }

  // ---------- grid helpers ----------
  function gridOf(tiles) {
    const g = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
    for (const t of tiles) g[t.r][t.c] = t;
    return g;
  }
  function emptyCells(tiles) {
    const g = gridOf(tiles), out = [];
    for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) if (!g[r][c]) out.push([r, c]);
    return out;
  }
  function spawn(tiles) {
    const cells = emptyCells(tiles);
    if (!cells.length) return null;
    const [r, c] = cells[Math.floor(Math.random() * cells.length)];
    const t = { id: nextId++, level: Math.random() < 0.9 ? 1 : 2, r, c, anim: "new" };
    tiles.push(t);
    return t;
  }
  function canMove(tiles) {
    if (tiles.length < SIZE * SIZE) return true;
    const g = gridOf(tiles);
    for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
      const l = g[r][c].level;
      if ((c + 1 < SIZE && g[r][c + 1].level === l) || (r + 1 < SIZE && g[r + 1][c].level === l)) return true;
    }
    return false;
  }

  // ---------- drawing ----------
  function theme() { return THEMES[settings.theme]; }
  function paintTile(el, level) {
    const info = tileFor(theme(), level);
    el.style.background = info.bg;
    el.dataset.level = level;
    el.title = info.name;
    el.innerHTML = `<img class="art" alt="" draggable="false" src="${info.art}"${info.hue ? ` style="filter:hue-rotate(${info.hue}deg)"` : ""}><span class="num">${2 ** level}</span>`;
    el.setAttribute("aria-label", `${info.name}, ${2 ** level}`);
  }
  function place(el, t) { el.style.setProperty("--r", t.r); el.style.setProperty("--c", t.c); }
  function makeEl(t) {
    const el = document.createElement("div");
    el.className = "tile" + (t.anim ? " " + t.anim : "");
    place(el, t);
    paintTile(el, t.level);
    tilesEl.appendChild(el);
    els.set(t.id, el);
    return el;
  }
  // make the DOM match state exactly (new tiles appear, old ones go away)
  function sync() {
    const keep = new Set(state.tiles.map((t) => t.id));
    for (const [id, el] of els) if (!keep.has(id)) { el.remove(); els.delete(id); }
    for (const t of state.tiles) {
      const el = els.get(t.id);
      if (el) place(el, t); else makeEl(t);
      delete t.anim;
    }
    // a tile that simply appears (like a 4) counts as found too
    const top = state.tiles.reduce((a, t) => Math.max(a, t.level), 1);
    if (top > found()) { setFound(top); renderCollection(); }
  }
  function repaintAll() {
    for (const t of state.tiles) { const el = els.get(t.id); if (el) paintTile(el, t.level); }
    renderCollection();
    renderThemeButtons();
  }
  function setScore(add) {
    if (state.score > settings.best) settings.best = state.score;
    HOUSE_STATUS.chip(progEl, [["Score", state.score], ["Best", settings.best]]);   // the house info chip (house-status.css)
    if (add) {
      const pop = document.createElement("span");
      pop.className = "score-pop";
      pop.textContent = "+" + add;
      progEl.parentElement.appendChild(pop);
      setTimeout(() => pop.remove(), 800);
    }
    $("undo").disabled = history.length === 0;
  }

  // ---------- moving ----------
  const DIRS = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };
  function finishPending() {
    if (pending) { clearTimeout(pending.timer); const f = pending.fn; pending = null; f(); }
  }
  function move(dir) {
    finishPending();
    if (!overlay.hidden) return;
    const [dr, dc] = DIRS[dir];
    const g = gridOf(state.tiles);
    const rows = [...Array(SIZE).keys()], cols = [...Array(SIZE).keys()];
    if (dr === 1) rows.reverse();
    if (dc === 1) cols.reverse();
    const before = snapshot();
    const merged = new Set(), result = [];
    let moved = false, gained = 0;
    const newTiles = [];
    for (const r of rows) for (const c of cols) {
      const t = g[r][c];
      if (!t) continue;
      let pr = r, pc = c, nr = r + dr, nc = c + dc;
      while (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && !g[nr][nc]) { pr = nr; pc = nc; nr += dr; nc += dc; }
      const next = nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE ? g[nr][nc] : null;
      g[r][c] = null;
      if (next && next.level === t.level && !merged.has(next)) {
        // a small squash-and-pop in place; a slightly bigger one the first time a new friend appears
        const lv = t.level + 1;
        const m = { id: nextId++, level: lv, r: nr, c: nc, anim: lv > found() && lv >= 3 ? "pop big" : "pop", from: [next, t] };
        merged.add(m);
        g[nr][nc] = m;
        t.r = nr; t.c = nc;
        gained += 2 ** m.level;
        newTiles.push(m);
        moved = true;
      } else {
        g[pr][pc] = t;
        if (pr !== r || pc !== c) moved = true;
        t.r = pr; t.c = pc;
      }
      result.push(t);
    }
    if (!moved) { nudge(dir); return; }
    // where each tile ended up, so undo can slide them back
    before.to = state.tiles.map((t) => [t.r, t.c]);
    history.push(before);
    if (history.length > HISTORY_MAX) history.shift();
    // phase 1: slide every old tile to where it ends up
    for (const t of result) { const el = els.get(t.id); if (el) { el.style.zIndex = 2; place(el, t); } }
    // final state: tiles that survived + merged ones + one new tile
    const gone = new Set(); for (const m of newTiles) for (const f of m.from) gone.add(f);
    state.tiles = result.filter((t) => !gone.has(t)).concat(newTiles.map((m) => { delete m.from; return m; }));
    spawn(state.tiles);
    state.score += gained;
    const topNew = newTiles.reduce((a, m) => Math.max(a, m.level), 0);
    sound(topNew ? "merge" : "slide", topNew);
    if (topNew) buzz(topNew >= BIG_MERGE ? "medium" : "light");   // one buzz a move, not per tile; a plain slide has none
    pending = {
      fn: () => {
        discover(newTiles);
        sync();
        setScore(gained);
        afterMove(topNew);
        save();
      },
    };
    pending.timer = setTimeout(finishPending, SLIDE_MS);
  }
  function nudge(dir) {
    boardEl.classList.remove("nudge-up", "nudge-down", "nudge-left", "nudge-right");
    void boardEl.offsetWidth;
    boardEl.classList.add("nudge-" + dir);
  }
  function afterMove(topNew) {
    if (topNew >= WIN_LEVEL && !state.won) {
      state.won = true; firstTips.done(gameNo);
      setTimeout(() => showWin(topNew), 260);
      return;
    }
    if (!canMove(state.tiles)) setTimeout(showLose, 380);
  }

  // ---------- collection & toasts ----------
  function found() { return settings.found[settings.theme] || 1; }
  function setFound(l) { settings.found[settings.theme] = l; }
  let winFresh = false;
  function discover(newTiles) {
    let top = 0;
    for (const m of newTiles) top = Math.max(top, m.level);
    if (top > found()) {
      if (top >= WIN_LEVEL && found() < WIN_LEVEL) winFresh = true;   // the win tile is a new find too: its card says so
      setFound(top); save();   // saved now, so the museum's list (and the plaque) knows a secret one straight away
      renderCollection(top);
      // every new one past the first two gets its moment, the secret ones after the win too (the win tile has the win card)
      if (top >= 3 && top !== WIN_LEVEL) { toast(`${theme().newWord}: ${tileFor(theme(), top).name}!`, top); sound("friend"); }
    }
  }
  function renderCollection(fresh) {
    const n = Math.max(WIN_LEVEL, found());
    $("coll-title").textContent = theme().collection;
    let h = "";
    for (let l = 1; l <= n; l++) {
      const info = tileFor(theme(), l);
      if (l <= found()) h += `<div class="mini${l === fresh ? " fresh" : ""}${findItem(l) ? " can-read" : ""}" data-l="${l}" style="background:${info.bg}" title="${info.name} (${2 ** l})"><img src="${info.mini || info.art}" alt="${info.name}"${info.hue ? ` style="filter:hue-rotate(${info.hue}deg)"` : ""}></div>`;
      else h += `<div class="mini locked" title="Not found yet (${2 ** l})"><span>?</span></div>`;
    }
    collEl.innerHTML = h;
  }
  // a sea friend or cupcake as the museum's plaque shows it (its words are the museum's own: ../arcade/js/museum-data.js),
  // with this game's own picture. null for a theme or tile the museum doesn't show.
  function findItem(level) {
    const kind = settings.theme, D = window.MUSEUM_DATA;
    if (!window.FIND_CARD || !D || (kind !== "fish" && kind !== "cupcake")) return null;
    let m = null; try { m = D.shown(kind).find((x) => x.tier === level); } catch (e) { m = null; }
    if (!m) return null;
    const info = tileFor(theme(), level), fish = kind === "fish";
    return { name: m.name, fact: m.fact, from: m.from, bg: info.bg, art: `<img src="${info.art}" alt="">`,
      eyebrow: fish ? "A sea friend" : "A cupcake", hall: fish ? "On show in the museum's Aquarium." : "On the menu in the museum's Café." };
  }
  // a tap on a friend in the collection row opens its plaque
  collEl.addEventListener("click", (e) => { const m = e.target.closest && e.target.closest(".mini[data-l]"); const it = m && findItem(+m.dataset.l); if (it) FIND_CARD.open(it); });
  let toastTimer, toastLevel = 0;
  function toast(text, level) {
    const info = tileFor(theme(), level), it = findItem(level);
    toastLevel = it ? level : 0;
    // as in Trench Lights: a new friend's moment, and a tap on it opens its card
    toastEl.innerHTML = `<img src="${info.small || info.art}" alt=""><span>${text}${it ? `<small>Tap to read about it</small>` : ""}</span>`;
    toastEl.classList.toggle("tap", !!it);
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.classList.remove("show", "tap"); toastLevel = 0; }, it ? 3400 : 2200);
  }
  toastEl.addEventListener("click", () => {
    const it = toastLevel && findItem(toastLevel); if (!it) return;
    clearTimeout(toastTimer); toastEl.classList.remove("show", "tap"); toastLevel = 0; FIND_CARD.open(it);
  });

  // ---------- overlays ----------
  function showOverlay(html, buttons) {
    overlay.innerHTML = `<div class="card">${html}<div class="btns"></div></div>`;
    const box = overlay.querySelector(".btns");
    for (const [label, cls, fn] of buttons) {
      const b = document.createElement("button");
      b.className = "btn " + cls; b.textContent = label; b.onclick = fn;
      box.appendChild(b);
    }
    overlay.hidden = false;
    requestAnimationFrame(() => overlay.classList.add("show"));
    const first = box.querySelector("button"); if (first) first.focus({ preventScroll: true });
  }
  function hideOverlay() { overlay.classList.remove("show"); overlay.hidden = true; overlay.style.background = ""; if (window.TBT_WIN) TBT_WIN.clear(); }
  function showWin(level) {
    // an Undo or New game in the moment before the card came: that tile isn't on the board any more
    if (!state.tiles.some((t) => t.level >= level)) return;
    const info = tileFor(theme(), level);
    setTimeout(() => { winFresh = false; }, 0);
    // the rework's win show (js/winshow.js) in place of paper confetti and a card over the board.
    // The overlay is held open and empty so no move slips in while the show plays.
    overlay.innerHTML = ""; overlay.hidden = false; overlay.style.background = "none";
    const th = theme(), arts = [], n = Math.max(WIN_LEVEL, 11);
    for (let l = 1; l <= n; l++) arts.push(tileFor(th, l).art);
    window.__winLen = TBT_WIN.play({ theme: settings.theme, arts, minis: [...collEl.children], board: boardEl,
      // sounds follow the show: a rising merge note as each friend lands, then the win tune at the big moment
      onCue: (name, n) => {
        const cake = settings.theme === "cupcake";
        // haptics in the show: a light tap as each cupcake lands on the stand (medium for the big one on top;
        // the fish only swim into place, so no tap); medium as the chest flies open; light as the crown's bubble pops
        if (name === "hop") { if (cake) buzz(n === 10 ? "medium" : "light"); sound("merge", n + 1); }
        else if (name === "open") { buzz("medium"); sound("open"); }
        else if (name === "pop") { buzz("light"); sound("pop"); }
        else { WIN_BUZZ[cake ? "cupcake" : "fish"].forEach(([k, at]) => buzz(k, at)); sound("win"); }
      },
      title: `You made a ${info.name}!`, text: `That's the ${2 ** level} tile. Stop here, or keep going for even fancier ones.`,
      find: findItem(level) ? FIND_CARD.strip([findItem(level)], winFresh ? null : { badge: false, label: "Tap to read about it" }) : null,
      buttons: [["Keep going", "primary", () => { state.keepGoing = true; hideOverlay(); save(); }], ["New game", "", () => { hideOverlay(); newGame(); }]] });
  }
  function showLose() {
    if (canMove(state.tiles)) return;   // an Undo or New game got in first
    firstTips.done(gameNo);
    sound("lose");
    showOverlay(`<h2>No more moves</h2><p>You scored <b>${state.score}</b>${state.score >= settings.best && state.score > 0 ? ", a new best!" : "."}</p>`,
      [["Undo", "primary", () => { hideOverlay(); undo(); }], ["New game", "", () => { hideOverlay(); newGame(); }]]);
    if (window.HOUSE_BOARD) HOUSE_BOARD.button(overlay.querySelector("p"), "best");   // the app's Leaderboard button (house/js/leaderboard.js)
  }
  function confetti() {
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = document.createElement("div");
    box.className = "confetti";
    const cols = ["#ff7aa8", "#ffd23f", "#6cc8ff", "#7be08a", "#b48bff"];
    for (let i = 0; i < 60; i++) {
      const p = document.createElement("i");
      p.style.left = Math.random() * 100 + "%";
      p.style.background = cols[i % cols.length];
      p.style.animationDelay = Math.random() * 0.6 + "s";
      p.style.animationDuration = 1.6 + Math.random() * 1.2 + "s";
      p.style.setProperty("--spin", (Math.random() * 720 - 360) + "deg");
      box.appendChild(p);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 3600);
  }

  // ---------- buttons ----------
  function newGame(boot) {
    finishPending(); hushWin(); if (!boot) buzz("light");
    hideOverlay();
    if (!boot && history.length) firstTips.done(gameNo);   // a game left unfinished for a new one (a won or lost one already counted)
    gameNo++;
    state = freshState();
    history = [];
    spawn(state.tiles); spawn(state.tiles);
    sync();
    setScore();
    save();
  }
  let lastUndo = 0;
  function undo() {
    finishPending();
    if (!history.length) return;
    // a quick double tap (or a tap the phone sends twice) only undoes one move
    const now = Date.now();
    if (now - lastUndo < 450) return;
    lastUndo = now;
    hideOverlay();
    const { to, ...s } = history.pop();
    const slide = Array.isArray(to) && to.length === s.tiles.length;
    const oldTiles = state.tiles;
    state = { ...s, tiles: s.tiles.map((t) => ({ id: nextId++, level: t.level, r: t.r, c: t.c, anim: slide ? "" : "fade" })) };
    if (slide) {
      // the move played backwards: the tile that popped in shrinks away, merged tiles split
      // back in two, and every tile slides back to where it was
      const landed = new Set(to.map(([r, c]) => r * SIZE + c));
      for (const t of oldTiles) {
        const el = els.get(t.id);
        if (!el) continue;
        els.delete(t.id);
        if (landed.has(t.r * SIZE + t.c)) { el.remove(); continue; }
        if (el.animate) el.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: 0.2 }], { duration: SLIDE_MS, fill: "forwards" });
        setTimeout(() => el.remove(), SLIDE_MS);
      }
      for (const el of els.values()) el.remove();
      els.clear();
      state.tiles.forEach((t, i) => { const el = makeEl({ ...t, r: to[i][0], c: to[i][1] }); el.style.zIndex = 2; });
      void tilesEl.offsetWidth; // let the browser see the start spots before sliding
    }
    sync();
    setScore();
    save();
    sound("undo"); buzz("light");
  }
  function setTheme(id) {
    if (THEMES[id] && keptTheme) { keptTheme = null; if (id === settings.theme) { save(); return; } }   // a tap makes it the player's own pick
    if (!THEMES[id] || id === settings.theme) return;
    settings.theme = id;
    document.body.dataset.theme = id;
    document.body.dataset.fit = THEMES[id].fit || "";
    document.querySelector('meta[name="theme-color"]').content = id === "fish" ? "#cdeff8" : "#ffe6ec";
    for (const el of els.values()) el.classList.add("swap");
    // what's on the board now counts as found in this theme too
    const top = state.tiles.reduce((a, t) => Math.max(a, t.level), 1);
    if (top > found()) setFound(top);
    repaintAll();
    setTimeout(() => { for (const el of els.values()) el.classList.remove("swap"); }, 400);
    save();
  }
  function renderThemeButtons() {
    for (const b of document.querySelectorAll(".theme-btn")) {
      const on = b.dataset.theme === settings.theme;
      b.classList.toggle("on", on);
      b.setAttribute("aria-checked", on);
      const img = b.querySelector("img");
      const t = THEMES[b.dataset.theme].tiles[b.dataset.theme === "fish" ? 0 : 3];
      img.src = t.mini || t.art; // a thin-outline mini of the level-4 tile
    }
  }
  function renderSound() {
    const b = $("sound");
    b.innerHTML = HOUSE_ICONS.svg(settings.sound ? "sound" : "sound-off");
    b.setAttribute("aria-label", settings.sound ? "Sound on" : "Sound off");
    b.title = settings.sound ? "Sound is on" : "Sound is off";
  }

  // ---------- sound (made on the fly, no files) ----------
  let actx;
  // The loudness standard shared by all the games (hub notes: volume-standard.md): one master
  // volume, a gentle compressor so fanfares never get harsh, then a safety limiter for the peaks.
  function outChain(c, input) {
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4;
    comp.attack.value = 0.003; comp.release.value = 0.2;
    const lim = c.createDynamicsCompressor();
    lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20;
    lim.attack.value = 0.001; lim.release.value = 0.1;
    input.connect(comp).connect(lim).connect(c.destination);
  }
  // master volume, tuned to the shared loudness target (see the note above)
  const VOLUME = 0.4477;
  // Phones pause audio when you leave the page, and iPhones sometimes leave it "running"
  // but silent. Browsers only let audio (re)start inside a real tap or key press (not a
  // swipe), so: after the page comes back, the next tap builds a fresh audio context and
  // plays a silent blip to unlock it.
  let audioStale = false;
  function makeAudio() {
    if (actx && actx.state !== "closed") { try { actx.close().catch(() => {}); } catch (e) { /* ignore */ } }
    actx = new (window.AudioContext || window.webkitAudioContext)(); actx.__born = performance.now();
    // the master volume, compressor and limiter that every sound plays through
    actx.__out = actx.createGain(); actx.__out.gain.value = VOLUME; outChain(actx, actx.__out);
    const b = actx.createBuffer(1, 1, 22050), src = actx.createBufferSource();
    src.buffer = b; src.connect(actx.destination); src.start(0);
    audioStale = false;
  }
  function wakeAudio(fromGesture) {
    // a context made in the last second is only resumed: one tap fires touchend, pointerup and click, and rebuilding on
    // each closed the new context before an iPhone had finished waking it (2026-12-27)
    const stuck = (c) => (audioStale || c.__houseStuck || c.state !== "running") && performance.now() - (c.__born || 0) > 1000;
    if (!actx || actx.state === "closed" || (fromGesture && stuck(actx))) makeAudio();
    if (actx.state !== "running") actx.resume().catch(() => {});
  }
  document.addEventListener("visibilitychange", () => { audioStale = true; });
  window.addEventListener("pageshow", () => { audioStale = true; });
  // Only a real tap or key press rebuilds the sound (2026-12-29, Jaime: "the sound didn't come back even when I
  // tapped"). This is a swipe game, so the first touch after coming back is nearly always a swipe; its touchend
  // used to build the fresh context and use up audioStale, but an iPhone won't start sound from a swipe, so the
  // fresh context sat silent and the tap that followed found nothing left to rebuild. A swipe now only resumes.
  let downAt = null;
  const down = (e) => { const p = e.touches ? e.touches[0] : e; downAt = p ? [p.clientX, p.clientY] : null; };
  const lift = (e) => { const p = e.changedTouches ? e.changedTouches[0] : e; return p && downAt ? Math.hypot(p.clientX - downAt[0], p.clientY - downAt[1]) : 0; };
  const unlock = (e) => {
    if (!settings.sound) return;
    const tap = e.type === "click" || e.type === "keydown" || lift(e) < 12;
    try { wakeAudio(tap); } catch (err) { /* ignore */ }
  };
  ["touchstart", "pointerdown"].forEach((ev) => document.addEventListener(ev, down, { capture: true, passive: true }));
  // these count as a real "tap" for the browser; pointerdown and swipes don't
  ["touchend", "pointerup", "click", "keydown"].forEach((ev) => document.addEventListener(ev, unlock, { capture: true, passive: true }));
  // phones won't restart sound from a swipe, so if a swipe finds the sound asleep, say how to wake it
  let hinted = false;
  function hintTap() {
    if (hinted) return;
    hinted = true;
    toastEl.innerHTML = `<span>${HOUSE_ICONS.svg("sound")} Tap anywhere to bring the sound back</span>`;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) hinted = false; });
  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its note starts (at = seconds from now). Buzzes follow their own switch, not the sound switch.
  function buzz(kind, at = 0) {
    if (!window.cozyHaptic) return;
    const ms = Math.round(at * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }
  // the win tune's strong beats (WinFX starts 0.01 s in), ending on success as the card comes up.
  // Rainbow Bubbles: the first bubbles, the big "bloop" with the chord, the last sparkle.
  // Birthday Party: the party popper, the big chord with the drum, then the card.
  const WIN_BUZZ = { fish: [["medium", 0.01], ["heavy", 0.96], ["success", 1.7]], cupcake: [["light", 0.01], ["heavy", 0.46], ["medium", 1.31], ["success", 1.62]] };
  const BIG_MERGE = 7;   // the 128 tile and up: a stronger buzz

  function sound(kind, level) {
    if (!settings.sound) return;
    if (actx && (audioStale || actx.state !== "running") && (kind === "slide" || kind === "merge")) hintTap();
    try {
      wakeAudio(false);
      // a move with no merge: a soft swish for the theme (a merge plays only its merge sound)
      if (kind === "slide") FF_SOUNDS.play(actx, FF_SOUNDS.SLIDE[settings.theme === "cupcake" ? "cupcake" : "fish"], 2, null, actx.__out);
      // merges and new friends: the sounds Jaime picked in the Sound Lab (js/sounds.js);
      // merges rise one note of a major scale per tile level
      else if (kind === "merge") FF_SOUNDS.play(actx, settings.theme === "cupcake" ? "cupcakeMerge" : "fishMerge", level, null, actx.__out);
      else if (kind === "friend") FF_SOUNDS.play(actx, "newFriend", 2, null, actx.__out);
      // the fish win show: the chest's lid flips open and coins tinkle out; the crown's bubble pops (js/sounds.js)
      else if (kind === "open") FF_SOUNDS.play(actx, "chestOpen", 2, null, actx.__out);
      else if (kind === "pop") FF_SOUNDS.play(actx, "bubblePop", 2, null, actx.__out);
      // undo: Rewind Pip, Jaime's house pick in the Sound Lab (js/sounds.js)
      else if (kind === "undo") FF_SOUNDS.play(actx, "undo", 2, null, actx.__out);
      // the win: Jaime's Sound Lab picks (js/winsound.js), "Rainbow Bubbles" for fish, "Birthday Party" for cupcakes
      else if (kind === "win") { const th = settings.theme === "cupcake" ? "cupcake" : "fish"; hushWin(); winH = WinSound.play(actx, actx.__out, WIN_GAIN[th], th); }
      // game over: Sleepy Bubbles, Jaime's pick in the Sound Lab (js/sounds.js)
      else if (kind === "lose") FF_SOUNDS.play(actx, "gameOver", 2, null, actx.__out);
      // a button with no sound of its own: the house Soft Tick (js/sounds.js)
      else if (kind === "tap") FF_SOUNDS.play(actx, "tap", 2, null, actx.__out);
    } catch (e) { /* no sound, no problem */ }
  }
  // loudness match per theme: each win's peak sits with the old win blips
  const WIN_GAIN = { fish: 0.302, cupcake: 0.18 };
  let winH = null;
  // stops the win sound (a new game starts)
  function hushWin() { if (winH) { winH.stop(); winH = null; } }
  // the house soft tap for buttons that make no sound of their own (house-kit.js)
  if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => sound("tap"));

  // ---------- input ----------
  const KEYS = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right", W: "up", S: "down", A: "left", D: "right" };
  document.addEventListener("keydown", (e) => {
    if (window.HowTo && HowTo.isOpen()) return;   // the How to play sheet is open
    if (e.target.closest && e.target.closest("button") && (e.key === "Enter" || e.key === " ")) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); undo(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "u" || e.key === "U") { undo(); return; }
    const dir = KEYS[e.key];
    if (dir) { e.preventDefault(); move(dir); }
  });
  let start = null;
  const swipeArea = $("play-area");
  swipeArea.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;
    start = { x: e.clientX, y: e.clientY, id: e.pointerId };
  });
  const endSwipe = (e) => {
    if (!start || e.pointerId !== start.id) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    start = null;
    const ax = Math.abs(dx), ay = Math.abs(dy);
    if (Math.max(ax, ay) < 22) return;
    move(ax > ay ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
  };
  swipeArea.addEventListener("pointerup", endSwipe);
  swipeArea.addEventListener("pointercancel", () => { start = null; });
  // stop the page from scrolling while swiping on the board (older iOS ignores touch-action)
  swipeArea.addEventListener("touchmove", (e) => { if (!e.target.closest(".overlay")) e.preventDefault(); }, { passive: false });

  window.__tbtWin = () => showWin(WIN_LEVEL);
  $("new").onclick = () => {
    // straight away (house rule); Undo brings the old board back
    const before = state.score > 0 ? snapshot() : null;
    newGame();
    if (before) { history.push(before); sync(); save(); }
  };
  $("undo").onclick = undo;
  $("sound").onclick = () => { settings.sound = !settings.sound; renderSound(); save(); if (settings.sound) sound("merge", 3); };
  for (const b of document.querySelectorAll(".theme-btn")) b.onclick = () => setTheme(b.dataset.theme);

  // ---------- start ----------
  // build the 16 empty cells
  const cellsEl = $("cells");
  for (let i = 0; i < SIZE * SIZE; i++) cellsEl.appendChild(document.createElement("div"));
  const resumed = load();
  if (urlTheme && urlTheme !== settings.theme) {
    keptTheme = settings.theme; settings.theme = urlTheme;
    const top = state.tiles.reduce((a, t) => Math.max(a, t.level), 1);   // as when switching: the board on show counts as found here too
    if (top > found()) setFound(top);
  }
  document.body.dataset.theme = settings.theme;
  document.body.dataset.fit = theme().fit || "";
  document.querySelector('meta[name="theme-color"]').content = settings.theme === "fish" ? "#cdeff8" : "#ffe6ec";
  renderSound();
  renderThemeButtons();
  renderCollection();
  if (resumed) {
    for (const t of state.tiles) t.anim = "new";
    sync();
    setScore();
    // won, but the page was left before Keep going or New game was picked (often mid-show): the win comes again
    const top = state.tiles.reduce((a, t) => Math.max(a, t.level), 0);
    if (state.won && !state.keepGoing && top >= WIN_LEVEL) setTimeout(() => showWin(top), 400);
    else if (!canMove(state.tiles)) showLose();
  } else newGame(true);

  // tiny hook for testing in the console
  window.FF_debug = {
    set(levels) { finishPending(); hideOverlay(); state.tiles = []; levels.forEach((l, i) => { if (l) state.tiles.push({ id: nextId++, level: l, r: Math.floor(i / 4), c: i % 4, anim: "new" }); }); sync(); setScore(); save(); },
    move,
  };
})();
