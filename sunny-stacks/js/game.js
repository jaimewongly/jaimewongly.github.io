// Letter Links - game flow, input (swipe, tap, keyboard), scoring.
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const ui = {
    menu: $("menu"), game: $("game"), results: $("results"),
    play: $("play"), menuBest: $("menu-best"),
    timer: $("timer"), count: $("count"), score: $("score"),
    current: $("current"), board: $("board"), trail: $("trail"),
    found: $("found"), clear: $("clear"), enter: $("enter"), finish: $("finish"),
    resultsTitle: document.querySelector(".results-title"),
    resultsScore: $("results-score"), resultsBest: $("results-best"),
    foundCount: $("found-count"), missedCount: $("missed-count"),
    resultsFound: $("results-found"), resultsMissed: $("results-missed"),
    again: $("again"), toMenu: $("to-menu"), same: $("same"),
    daily: $("daily"), dailyNote: $("daily-note"), scoreItem: $("score-item"),
    peek: $("peek"), peekLabel: $("peek-label"), boardBest: $("board-best"),
  };
  const currentWord = ui.current.querySelector(".current-word");
  const currentNote = ui.current.querySelector(".current-note");
  const trailLines = [...ui.trail.querySelectorAll("polyline")]; // ribbon + its shine

  const BEST_KEY = "wordgrid.best.v1";
  const BOARDS_KEY = "sunnystacks.boards.v1";   // best score on each board you've played
  const DAILY_KEY = "sunnystacks.daily.v1";     // what you found on each day's board
  const COMBO_GAP = 4000;                       // words this close together make a combo
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const state = {
    size: 4, seconds: 90, running: false,   // seconds 0 = relaxed
    tiles: [], solutions: new Set(), found: new Map(), score: 0,
    path: [],          // tile indexes of the word being built
    typed: "",         // letters typed on the keyboard
    endsAt: 0, timerId: 0,
    daily: false, prevBest: 0, beatBest: false,   // the board's own best, from earlier games on it
    combo: 0, lastFound: -1e9,
  };

  // ---------- Scoring ----------
  function points(word) {
    const n = word.length;
    if (n <= 4) return 1;
    if (n === 5) return 2;
    if (n === 6) return 3;
    if (n === 7) return 5;
    return 11;
  }
  const RARE_BONUS = 1;

  // ---------- Personal best ----------
  function modeKey() { return `${state.size}-${state.seconds || "relaxed"}`; }
  function loadBest() {
    return loadJSON(BEST_KEY);
  }
  function saveBest(all) {
    try { localStorage.setItem(BEST_KEY, JSON.stringify(all)); } catch (e) { /* private mode */ }
  }
  // Timed (1:30) is the default, Jaime's pick: bite-sized rounds and fresh boards. Relaxed has no clock.
  // Your picks are remembered (v2: v1 saved Relaxed for everyone while it was briefly the default).
  const PREFS_KEY = "sunnystacks.prefs.v2";
  function readMenuChoice() {
    state.size = Number(document.querySelector("input[name=size]:checked").value);
    const timed = document.querySelector("input[name=pace-kind]:checked").value === "timed";
    state.seconds = timed ? Number(document.querySelector("input[name=pace]:checked").value) : 0;
    $("pace-len").hidden = !timed;
    saveJSON(PREFS_KEY, { size: state.size, timed, pace: Number(document.querySelector("input[name=pace]:checked").value) });
  }
  (function restorePrefs() {
    let p = {};
    try { p = JSON.parse(localStorage.getItem(PREFS_KEY)) || {}; } catch (e) { /* none yet */ }
    const pick = (name, value) => { const el = document.querySelector(`input[name=${name}][value="${value}"]`); if (el) el.checked = true; };
    if (p.size) pick("size", p.size);
    if (p.timed === false) pick("pace-kind", "relaxed");
    if (p.pace) pick("pace", p.pace);
  })();
  function showMenuBest() {
    readMenuChoice();
    const best = loadBest()[modeKey()];
    const mode = `${state.seconds ? "timed " + (state.seconds === 90 ? "1:30" : "3:00") : "relaxed"} ${state.size} × ${state.size}`;
    ui.menuBest.textContent = best ? `Best ${mode}: ${pointsText(best)}` : "";
    const days = loadJSON(DAILY_KEY), today = days[dayKey(0) + "|" + state.size], yday = days[dayKey(-1) + "|" + state.size];
    ui.dailyNote.textContent = today ? `Today's board: you found ${words(today.found)}`
      : yday ? `Yesterday you found ${words(yday.found)}` : "";
  }

  // ---------- Each board's own best, and the daily board ----------
  // always a plain object, so a damaged save can't stop the end of a game
  function loadJSON(k) {
    let v = null;
    try { v = JSON.parse(localStorage.getItem(k)); } catch (e) { /* unreadable: start fresh */ }
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  }
  function saveJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  const words = (n) => `${n} ${n === 1 ? "word" : "words"}`;
  const pointsText = (n) => `${n} ${n === 1 ? "point" : "points"}`;
  function dayKey(offset) {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  // the same letters for everyone on the same day: a small seeded random number maker
  function seeded(text) {
    let h = 1779033703 ^ text.length;
    for (let i = 0; i < text.length; i++) { h = Math.imul(h ^ text.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    let a = h >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function boardKey() { return `${state.tiles.join("")}|${state.seconds || "relaxed"}`; }
  // keep only the newest entries so the saved list never grows without end
  function remember(key, all, k, value, keep) {
    delete all[k]; all[k] = value;
    const ks = Object.keys(all);
    for (let i = 0; i < ks.length - keep; i++) delete all[ks[i]];
    saveJSON(key, all);
  }

  // ---------- Screens ----------
  function show(screen) {
    for (const s of [ui.menu, ui.game, ui.results]) s.hidden = s !== screen;
  }

  // ---------- Board rendering ----------
  let tileEls = [];
  function renderBoard() {
    ui.board.style.setProperty("--size", state.size);
    for (const el of tileEls) el.remove();
    tileEls = state.tiles.map((t, i) => {
      const el = document.createElement("div");
      el.className = "tile";
      el.dataset.index = i;
      el.dataset.letter = t;
      // every tile gets its own patch of wood grain
      el.style.setProperty("--gx", Math.floor(Math.random() * 100) + "%");
      el.style.setProperty("--gy", Math.floor(Math.random() * 100) + "%");
      const face = document.createElement("span");
      face.className = "tile-face";
      const letter = document.createElement("span");
      letter.className = "tile-letter";
      letter.textContent = t.toUpperCase();
      el.appendChild(face);
      el.appendChild(letter);
      ui.board.insertBefore(el, ui.trail);
      return el;
    });
    geometry = null;
  }

  // Tile centres in board pixels; measured once, re-measured on resize.
  let geometry = null;
  function measure() {
    const b = ui.board.getBoundingClientRect();
    const centres = tileEls.map((el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left - b.left + r.width / 2, y: r.top - b.top + r.height / 2 };
    });
    const tileW = tileEls[0].getBoundingClientRect().width;
    geometry = { left: b.left, top: b.top, centres, tileW };
    const tw = parseFloat(getComputedStyle(ui.board).getPropertyValue("--trail-width")) || 0.22;
    trailLines[0].style.strokeWidth = (tileW * tw) + "px";
    trailLines[1].style.strokeWidth = (tileW * tw * 0.3) + "px";
    return geometry;
  }
  window.addEventListener("resize", () => { geometry = null; drawPath(); });

  // ---------- Current word display ----------
  let noteTimer = 0;
  function pathWord() { return state.path.map((i) => state.tiles[i]).join(""); }

  // a wooden "tok" whenever a tile is added: not when backing up or clearing
  let soundedPath = [];
  function drawPath() {
    const p = state.path;
    const backedUp = p.length <= soundedPath.length && p.every((t, k) => soundedPath[k] === t);
    if (p.length && !backedUp && state.running) { Sound.tok(p.length); Sound.buzz("select"); }   // one tick per new tile
    soundedPath = p.slice();
    for (let i = 0; i < tileEls.length; i++) {
      tileEls[i].classList.toggle("selected", state.path.includes(i));
    }
    if (state.path.length && (geometry || tileEls.length)) {
      const g = geometry || measure();
      const pts = state.path.map((i) => `${g.centres[i].x},${g.centres[i].y}`).join(" ");
      for (const l of trailLines) l.setAttribute("points", pts);
    } else {
      for (const l of trailLines) l.setAttribute("points", "");
    }
    const shown = state.typed || pathWord();
    if (shown) {
      clearTimeout(noteTimer);
      ui.current.className = "current";
      currentNote.textContent = "";
      // typed letters that can't be traced on the board
      if (state.typed && !state.path.length) ui.current.classList.add("off");
    }
    if (shown || !currentNote.textContent) currentWord.textContent = shown;
  }

  function note(kind, text, word, ms) {
    clearTimeout(noteTimer);
    ui.current.className = "current " + kind;
    currentWord.textContent = word || "";
    currentNote.textContent = text;
    if (kind.startsWith("good") && !reducedMotion.matches) {
      void ui.current.offsetWidth;          // restart the stamp animation
      ui.current.classList.add("stamp");
    }
    noteTimer = setTimeout(() => {
      if (state.path.length || state.typed) return;
      ui.current.className = "current";
      currentWord.textContent = "";
      currentNote.textContent = "";
    }, ms || 1400);
  }

  function flash(indexes, cls) {
    if (reducedMotion.matches) return;
    const els = indexes.map((i) => tileEls[i]);
    for (const el of els) {
      el.classList.remove("flash-good", "flash-bad");
      el.classList.add(cls);
      clearTimeout(el._flash);
      el._flash = setTimeout(() => el.classList.remove(cls), 260);
    }
  }

  // ---------- Submitting a word ----------
  function submit() {
    if (!state.running) return;
    const path = state.path.slice();
    const word = state.typed && !path.length ? state.typed : pathWord();
    state.path = [];
    state.typed = "";
    drawPath();
    if (!word) return;

    if (!path.length) { Sound.thud(); return note("bad", "not on the board", word); }
    if (word.length < 3) { Sound.thud(); flash(path, "flash-bad"); return note("bad", "too short", word); }
    if (state.found.has(word)) { Sound.thud(); flash(path, "flash-bad"); return note("bad", "already found", word); }
    const tier = Dictionary.tier(word);
    if (!tier) { Sound.thud(); flash(path, "flash-bad"); return note("bad", "not in word list", word); }

    const rare = tier === "rare";
    const pts = points(word) + (rare ? RARE_BONUS : 0);
    state.found.set(word, { pts, rare });
    state.score += pts;
    ui.score.textContent = state.score;
    ui.count.textContent = state.found.size;
    const li = addFoundItem(ui.found, word, pts, rare, true);
    if (!reducedMotion.matches) li.classList.add("new");
    // words found close together climb in pitch, like a combo
    const now = performance.now();
    state.combo = now - state.lastFound <= COMBO_GAP ? state.combo + 1 : 0;
    state.lastFound = now;
    celebrate(path, word.length);
    flyUp(path, pts, word.length, state.combo);
    Sound.found(word.length, rare, state.combo);
    Sound.buzz(word.length >= 6 ? "medium" : "light", 0.04);   // a word found; a long one (with its music-box run) a little stronger
    if (state.prevBest > 0 && !state.beatBest && state.score > state.prevBest) newBestMoment();
    const praise = PRAISE[Math.min(word.length, 8)] || "";
    note(rare ? "good rare" : "good", `${rare ? "rare " : praise}+${pts}`, word);
    if (rare) currentNote.insertAdjacentHTML("afterbegin", HOUSE_ICONS.svg("gem") + " ");
  }

  // praise for longer words
  const PRAISE = { 6: "Splendid! ", 7: "Marvellous! ", 8: "Magnificent! " };

  // found a word: the tiles hop one after another; long words get a sunbeam
  function celebrate(path, length) {
    if (reducedMotion.matches) return;
    const big = Math.min(Math.max(length - 4, 0), 4);        // 0 for 3-4 letters, up to 4 for 8+
    ui.board.style.setProperty("--hop", -(14 + big * 5) + "%");
    ui.board.style.setProperty("--pop", 1 + big * 0.03);
    if (length >= 5) {
      const g = geometry || measure();
      path.forEach((i, k) => {
        for (let n = 0; n < (length >= 7 ? 2 : 1); n++) sparkle(ui.board, g.centres[i].x, g.centres[i].y, g.tileW * (0.38 + big * 0.05), k * 45 + n * 120, g.tileW);
      });
    }
    path.forEach((i, k) => {
      const el = tileEls[i];
      el.classList.remove("pop");
      el.style.setProperty("--d", k * 45 + "ms");
    });
    void ui.board.offsetWidth;
    for (const i of path) {
      const el = tileEls[i];
      el.classList.add("pop");
      clearTimeout(el._pop);
      el._pop = setTimeout(() => el.classList.remove("pop"), 340 + path.length * 45);
    }
    if (length >= 7) {
      ui.board.classList.remove("sunbeam");
      void ui.board.offsetWidth;
      ui.board.classList.add("sunbeam");
      setTimeout(() => ui.board.classList.remove("sunbeam"), 900);
    }
  }

  // the points fly from the word up into the score; longer words send bigger numbers
  function flyUp(path, pts, length, combo) {
    if (reducedMotion.matches) return;
    const g = geometry || measure(), c = g.centres[path[path.length - 1]];
    const el = document.createElement("span");
    el.className = "fly" + (length >= 6 ? " fly-big" : "");
    el.textContent = "+" + pts;
    // (no "N in a row" label: the house has no streak counters; a combo still climbs in pitch)
    el.style.fontSize = (1.5 + Math.min(Math.max(length - 4, 0), 4) * 0.35) + "rem";
    ui.board.appendChild(el);
    const b = ui.board.getBoundingClientRect(), s = ui.score.getBoundingClientRect();
    // keep it inside the screen: by the right-hand edge of a small phone, "+3 / 2 in a row" used to poke out
    // past the side, which widened the page and zoomed it out for a moment
    const half = el.offsetWidth * 0.6, x = Math.max(half + 4 - b.left, Math.min(innerWidth - half - 4 - b.left, c.x));
    el.style.left = x + "px"; el.style.top = c.y + "px";
    const tx = s.left + s.width / 2 - b.left - x, ty = s.top + s.height / 2 - b.top - c.y;
    const at = "translate(-50%, -50%)";
    el.animate([
      { transform: `${at} scale(0.3)`, opacity: 0 },
      { transform: `${at} translateY(-60%) scale(1.15)`, opacity: 1, offset: 0.2 },
      { transform: `${at} translateY(-80%) scale(1)`, opacity: 1, offset: 0.55 },
      { transform: `${at} translate(${tx}px, ${ty}px) scale(0.45)`, opacity: 0.2 },
    ], { duration: 950, easing: "cubic-bezier(.4,0,.6,1)" }).onfinish = () => {
      el.remove();
      ui.score.classList.remove("bump"); void ui.score.offsetWidth; ui.score.classList.add("bump");
    };
  }

  // a little drawn four-point sparkle that twinkles and drifts
  const SPARK = '<svg viewBox="-10 -10 20 20"><path d="M0-9.5C.9-2.6 2.6-.9 9.5 0 2.6.9.9 2.6 0 9.5-.9 2.6-2.6.9-9.5 0-2.6-.9-.9-2.6 0-9.5Z" fill="#fff8d2" stroke="#e0a23a" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  function sparkle(boardEl, x, y, size, delay, spread) {
    if (reducedMotion.matches) return;
    const s = document.createElement("span");
    s.className = "spark";
    s.innerHTML = SPARK;
    const a = Math.random() * Math.PI * 2, r = (spread || size * 2) * (0.25 + Math.random() * 0.3);
    s.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px;--dx:${Math.cos(a) * r}px;--dy:${Math.sin(a) * r}px;animation-delay:${delay || 0}ms`;
    boardEl.appendChild(s);
    setTimeout(() => s.remove(), 900 + (delay || 0));
  }

  // ---------- Tracing a word on a board, tile by tile, with a golden trail ----------
  function goldTrail(boardEl) {
    let svg = boardEl.querySelector(".gold-trail");
    if (!svg) {
      svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("class", "trail gold-trail");
      svg.setAttribute("aria-hidden", "true");
      svg.innerHTML = '<polyline class="ribbon" points=""/><polyline class="ribbon-shine" points=""/>';
      boardEl.appendChild(svg);
    }
    return svg;
  }
  function clearTrace(boardEl) {
    boardEl._trace = (boardEl._trace || 0) + 1;
    boardEl._gold = null;
    for (const t of boardEl.querySelectorAll(".tile.lit")) t.classList.remove("lit");
    for (const l of goldTrail(boardEl).querySelectorAll("polyline")) l.setAttribute("points", "");
  }
  // tile centres from the board's own layout (offsets ignore hops, zooms and slides, so the line
  // always sits on the letters), measured fresh each time it's drawn
  function tileCentres(boardEl) {
    const tiles = [...boardEl.querySelectorAll(".tile")];
    return { tiles, w: tiles[0].offsetWidth, pts: tiles.map((el) => ({ x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2 })) };
  }
  function drawGold(boardEl, path, upto) {
    const { w, pts } = tileCentres(boardEl);
    const lines = [...goldTrail(boardEl).querySelectorAll("polyline")];
    lines[0].style.strokeWidth = w * 0.2 + "px";
    lines[1].style.strokeWidth = w * 0.07 + "px";
    const line = path.slice(0, upto).map((i) => `${pts[i].x},${pts[i].y}`).join(" ");
    for (const l of lines) l.setAttribute("points", line);
    boardEl._gold = { path, upto };
  }
  // when a board changes size (phone turned, window resized, card layout settling), redraw its line to match
  const goldWatch = window.ResizeObserver ? new ResizeObserver((entries) => {
    for (const e of entries) if (e.target._gold) drawGold(e.target, e.target._gold.path, e.target._gold.upto);
  }) : null;
  // resolves true when the whole word is drawn, false if another trace took over
  function trace(boardEl, path, stepMs, onStep) {
    clearTrace(boardEl);
    if (goldWatch && !boardEl._watched) { goldWatch.observe(boardEl); boardEl._watched = true; }
    const my = boardEl._trace;
    const { tiles, w, pts } = tileCentres(boardEl);
    const step = reducedMotion.matches ? 0 : stepMs;
    return new Promise((resolve) => {
      let k = 0;
      (function next() {
        if (boardEl._trace !== my) return resolve(false);
        const upto = step ? k + 1 : path.length;
        for (; k < upto; k++) {
          tiles[path[k]].classList.add("lit");
          sparkle(boardEl, pts[path[k]].x, pts[path[k]].y, w * 0.36, 0, w);
          if (onStep) onStep(k + 1);
        }
        drawGold(boardEl, path, k);
        if (k >= path.length) return resolve(true);
        setTimeout(next, step);
      })();
    });
  }

  // time's up: the board stays a moment and the longest word you missed spells itself out
  function bestMissedMoment(word) {
    const path = Board.findPath(state.tiles, state.size, word);
    if (!path) return Promise.resolve();
    ui.game.classList.add("reveal");
    clearTimeout(noteTimer);
    ui.current.className = "current missed";
    currentNote.textContent = "Best word you missed";
    currentWord.textContent = "";
    return new Promise((resolve) => {
      let done = false;
      // the house win skip: taps and keys do nothing for the first 1.2 s, then a "Tap to skip" chip shows
      const GRACE = 1200;
      const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; chip.hidden = true; document.body.appendChild(chip);
      const finish = (e) => {
        if (done) return;
        if (e && e.type === "keydown" && !["Enter", " ", "Escape"].includes(e.key)) return;
        if (e && e.type === "keydown") e.preventDefault();
        done = true;
        clearTimeout(graceT); chip.remove();
        document.removeEventListener("click", finish, true);
        document.removeEventListener("keydown", finish, true);
        ui.game.classList.remove("reveal");
        resolve();
      };
      // after the grace, a tap or key skips ahead to the card
      const graceT = setTimeout(() => {
        chip.hidden = false;
        document.addEventListener("click", finish, true);
        document.addEventListener("keydown", finish, true);
      }, GRACE);
      // the word spells itself out in the same 1.2 s however long it is (a short word no slower than 300 ms a letter)
      const step = Math.min(300, 1200 / Math.max(1, path.length - 1));
      trace(ui.board, path, step, (n) => {
        currentWord.textContent = word.slice(0, n);
        Sound.tok(n);
      }).then((whole) => {
        if (!whole) return;
        Sound.twinkle();
        setTimeout(() => finish(), 1700);
      });
    });
  }

  // you just beat your own best on this board
  function newBestMoment() {
    state.beatBest = true;
    ui.scoreItem.classList.add("best-now");
    setTimeout(() => Sound.best(), 380);
    if (!reducedMotion.matches) {
      const b = ui.board.getBoundingClientRect(), s = ui.score.getBoundingClientRect();
      for (let n = 0; n < 5; n++) sparkle(ui.board, s.left + s.width / 2 - b.left, s.top + s.height / 2 - b.top, 18, n * 70, 60);
    }
  }

  function addFoundItem(list, word, pts, rare, prepend) {
    const li = document.createElement("li");
    if (rare) li.className = "rare";
    li.textContent = word; if (rare) li.insertAdjacentHTML("afterbegin", HOUSE_ICONS.svg("gem") + " ");
    if (pts != null) {
      const s = document.createElement("span");
      s.className = "pts";
      s.textContent = "+" + pts;
      li.appendChild(s);
    }
    if (prepend) list.prepend(li); else list.appendChild(li);
    return li;
  }

  // ---------- Pointer input (mouse, touch, pen) ----------
  // Swipes: a tile only counts when the finger is near its centre, so cutting
  // across a corner on a diagonal doesn't grab the neighbours. Fast swipes are
  // filled in between events so no tile is skipped.
  const HIT_RADIUS = 0.43; // share of tile width
  const drag = { id: null, moved: false, lastX: 0, lastY: 0, startTile: -1 };

  function tileAt(x, y, g) {
    const r = g.tileW * HIT_RADIUS, r2 = r * r;
    for (let i = 0; i < g.centres.length; i++) {
      const dx = x - g.centres[i].x, dy = y - g.centres[i].y;
      if (dx * dx + dy * dy <= r2) return i;
    }
    return -1;
  }

  // Try to add tile i to the path while dragging. Returns true if the path changed.
  function dragOnto(i) {
    const p = state.path;
    if (i < 0 || p[p.length - 1] === i) return false;
    if (p.length >= 2 && p[p.length - 2] === i) { p.pop(); return true; } // back up
    if (p.includes(i)) return false;
    if (p.length && !Board.adjacent(state.size, p[p.length - 1], i)) return false;
    p.push(i);
    return true;
  }

  function trackTo(x, y) {
    const g = geometry;
    const dx = x - drag.lastX, dy = y - drag.lastY;
    const dist = Math.hypot(dx, dy);
    const steps = Math.max(1, Math.ceil(dist / (g.tileW / 5)));
    let changed = false;
    for (let s = 1; s <= steps; s++) {
      const t = tileAt(drag.lastX + (dx * s) / steps, drag.lastY + (dy * s) / steps, g);
      if (t !== -1 && t !== drag.startTile) drag.moved = true;
      if (dragOnto(t)) changed = true;
    }
    drag.lastX = x; drag.lastY = y;
    return changed;
  }

  ui.board.addEventListener("pointerdown", (e) => {
    // a swipe we think is still held, but this is the same pointer pressing again or the only finger on the glass:
    // the phone never told us the last finger lifted, so let it go first
    if (drag.id !== null && (e.pointerId === drag.id || (e.pointerType !== "mouse" && e.isPrimary))) dropStale();
    if (!state.running || drag.id !== null || e.button > 0) return;
    const g = measure();
    const x = e.clientX - g.left, y = e.clientY - g.top;
    const i = tileAt(x, y, g);
    if (i === -1) return;
    e.preventDefault();
    try { ui.board.setPointerCapture(e.pointerId); } catch (err) { /* already gone */ }
    drag.id = e.pointerId;
    drag.moved = false;
    drag.lastX = x; drag.lastY = y;
    drag.startTile = i;
    drag.tappedLast = false;
    state.typed = "";

    const p = state.path;
    if (p.length && p[p.length - 1] === i) {
      drag.tappedLast = true;                       // tap last tile again = submit
    } else if (p.length && p.includes(i)) {
      state.path = p.slice(0, p.indexOf(i) + 1);    // tap earlier tile = cut back
    } else if (p.length && Board.adjacent(state.size, p[p.length - 1], i)) {
      p.push(i);                                    // tap a neighbour = extend
    } else {
      state.path = [i];                             // start a new word
    }
    drawPath();
  });

  function onMove(e) {
    if (e.pointerId !== drag.id) return;
    const g = geometry;
    const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    let changed = false;
    for (const ev of (events.length ? events : [e])) {
      if (trackTo(ev.clientX - g.left, ev.clientY - g.top)) changed = true;
    }
    if (changed) drawPath();
  }
  ui.board.addEventListener("pointermove", onMove);

  function endDrag(e, cancelled) {
    if (e.pointerId !== drag.id) return;
    drag.id = null;
    if (cancelled) { state.path = []; drawPath(); return; }
    if (drag.moved || drag.tappedLast) submit();
    // otherwise it was a tap: keep building
  }
  ui.board.addEventListener("pointerup", (e) => endDrag(e, false));
  ui.board.addEventListener("pointercancel", (e) => endDrag(e, true));
  // the letters picked so far stay picked (nothing is sent in), the same as after a tap
  function dropStale() { drag.id = null; }
  // safety net: some phones (in the app) now and then never say the finger lifted, and the swipe stayed "held", so the
  // board stopped answering. With no finger on the glass nothing is held, and nothing stays held in the background.
  window.addEventListener("touchend", (e) => { if (e.touches.length === 0) setTimeout(dropStale, 0); });
  window.addEventListener("touchcancel", (e) => { if (e.touches.length === 0) dropStale(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) dropStale(); });
  window.addEventListener("pagehide", () => dropStale());
  window.addEventListener("blur", () => dropStale());
  ui.board.addEventListener("contextmenu", (e) => e.preventDefault());

  ui.clear.addEventListener("click", () => { if (state.path.length) Sound.buzz("light"); state.path = []; state.typed = ""; drawPath(); });
  ui.enter.addEventListener("click", submit);

  // ---------- Keyboard ----------
  document.addEventListener("keydown", (e) => {
    if (!state.running || e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]")) return;
    const k = e.key;
    if (/^[a-zA-Z]$/.test(k)) {
      if (!state.typed && state.path.length) state.typed = pathWord();
      state.typed += k.toLowerCase();
    } else if (k === "Backspace") {
      if (!state.typed && state.path.length) state.typed = pathWord();
      state.typed = state.typed.slice(0, -1);
    } else if (k === "Enter") {
      e.preventDefault();
      if (state.typed || state.path.length) submit();
      return;
    } else if (k === "Escape") {
      state.typed = "";
    } else {
      return;
    }
    e.preventDefault();
    state.path = state.typed ? (Board.findPath(state.tiles, state.size, state.typed) || []) : [];
    drawPath();
  });

  // ---------- Timer ----------
  function tick() {
    const left = Math.max(0, Math.ceil((state.endsAt - performance.now()) / 1000));
    ui.timer.innerHTML = HOUSE_ICONS.svg("timer") + `<b>${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}</b>`;
    ui.timer.classList.toggle("low", left <= 15);
    if (left > 0 && left <= 10 && left !== state.tickedAt) {
      state.tickedAt = left;                 // one clock tick per second, last 10 s
      Sound.tick(left);
    }
    if (left <= 0) endGame(true);
  }

  // ---------- Game flow ----------
  // mode: "new" (a fresh board), "daily" (today's board, the same for everyone) or "same" (this board again)
  function startGame(mode) {
    Sound.stopWin();
    let tiles, solutions;
    if (mode === "same" && state.tiles.length) {
      ({ tiles, solutions } = state);
    } else {
      readMenuChoice();
      state.daily = mode === "daily";
      // the board's own day: its result is filed under this day even when the round ends after midnight
      state.day = state.daily ? dayKey(0) : "";
      const rng = state.daily ? seeded(`sunny-stacks|${state.day}|${state.size}`) : undefined;
      ({ tiles, words: solutions } = Board.newBoard(state.size, Dictionary, rng));
    }
    Object.assign(state, {
      tiles, solutions, found: new Map(), score: 0, path: [], typed: "", running: true,
      tickedAt: 0, combo: 0, lastFound: -1e9, beatBest: false,
    });
    state.prevBest = loadJSON(BOARDS_KEY)[boardKey()] || 0;
    clearSunburst();
    ui.scoreItem.classList.remove("best-now");
    ui.finish.disabled = false;
    ui.score.textContent = "0";
    ui.count.textContent = "0";
    ui.found.innerHTML = "";
    ui.current.className = "current";
    currentWord.textContent = "";
    currentNote.textContent = "";
    ui.finish.textContent = state.seconds ? "End game" : "I'm done";
    show(ui.game);
    renderBoard();
    clearTrace(ui.board);          // no golden line left over from last game's best missed word
    drawPath();
    clearInterval(state.timerId);
    if (state.seconds) {
      state.endsAt = performance.now() + state.seconds * 1000;
      tick();
      state.timerId = setInterval(tick, 250);
    } else {
      ui.timer.innerHTML = HOUSE_ICONS.svg("endless") + "<b>Relaxed</b>";
      ui.timer.classList.remove("low");
    }
    // a friendly word to start: the score to beat on this board, or how yesterday's daily went
    const yday = loadJSON(DAILY_KEY)[dayKey(-1) + "|" + state.size];
    const intro = state.prevBest ? `Your best on this board: ${pointsText(state.prevBest)}`
      : state.daily ? (yday ? `Yesterday you found ${words(yday.found)}` : "Today's board") : "";
    if (intro) note("info", intro, "", 3200);
  }

  async function endGame(timeUp) {
    if (!state.running) return;
    state.running = false;
    clearInterval(state.timerId);
    drag.id = null;
    state.path = [];
    state.typed = "";
    drawPath();
    ui.finish.disabled = true;

    const byLength = (a, b) => b.length - a.length || a.localeCompare(b);
    // the game never shows a swear word by itself (js/hidewords.js): a missed one is left off the list
    const missed = Hidewords.clean([...state.solutions].filter((w) => !state.found.has(w))).sort(byLength);
    // a personal best: the sun bursts out and the card comes first; the best missed word waits for the library card
    const pb = state.score > 0 && (state.score > (loadBest()[modeKey()] || 0) || (state.prevBest > 0 && state.score > state.prevBest));
    traceOnPeek = pb;
    if (pb) await sunburstMoment();
    else if (missed.length) await bestMissedMoment(missed[0]);
    showResults(timeUp, missed, byLength);
  }

  // ---------- Personal best: a big flat sunburst spins up behind the win card ----------
  let burstEl = null;
  function sunburst() {
    if (burstEl) burstEl.remove();
    const N = 24, R = 100;
    let wedges = "";
    for (let i = 0; i < N; i++) {
      const a0 = (i / N) * 2 * Math.PI, a1 = ((i + 1) / N) * 2 * Math.PI;
      const p = (a) => `${(R * Math.cos(a)).toFixed(2)} ${(R * Math.sin(a)).toFixed(2)}`;
      wedges += `<path d="M0 0L${p(a0)}L${p(a1)}Z" fill="${i % 2 ? "#ffe9a8" : "#ffd45e"}"/>`;
    }
    burstEl = document.createElement("div");
    burstEl.className = "pb-burst";
    burstEl.setAttribute("aria-hidden", "true");
    burstEl.innerHTML = `<svg viewBox="-100 -100 200 200"><g class="pb-rays">${wedges}</g>` +
      `<circle r="16" fill="#ffc24a"/><circle r="9" fill="#ffd45e"/></svg>`;
    document.body.appendChild(burstEl);
    return burstEl;
  }
  function clearSunburst() { if (burstEl) { burstEl.remove(); burstEl = null; } }

  function sunburstMoment() {
    const el = sunburst();
    if (reducedMotion.matches) { el.classList.add("still"); return Promise.resolve(); }
    el.classList.add("in");
    return new Promise((resolve) => {
      let done = false, timer = 0;
      const finish = (e) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        document.removeEventListener("pointerdown", skip, true);
        document.removeEventListener("keydown", skip, true);
        if (e) {
          // swallow the click that follows the tap, so it can't land on the card
          const eat = (c) => { c.stopPropagation(); c.preventDefault(); };
          document.addEventListener("click", eat, { capture: true, once: true });
          setTimeout(() => document.removeEventListener("click", eat, true), 400);
          el.classList.remove("in");
        }
        resolve();
      };
      const skip = (e) => finish(e);
      document.addEventListener("pointerdown", skip, true);
      document.addEventListener("keydown", skip, true);
      timer = setTimeout(() => finish(null), 650);   // the card arrives as the rays reach full size
    });
  }

  function showResults(timeUp, missed, byLength) {
    // this board's own best, and today's daily
    const boards = loadJSON(BOARDS_KEY), bk = boardKey(), prev = state.prevBest;
    if (state.score > (boards[bk] || 0)) remember(BOARDS_KEY, boards, bk, state.score, 80);
    const beat = prev > 0 && state.score > prev;
    const bits = [];
    if (prev > 0) bits.push(beat ? "New best on this board!" : `Your best on this board: ${pointsText(prev)}`);
    if (state.daily) {
      const days = loadJSON(DAILY_KEY), dk = (state.day || dayKey(0)) + "|" + state.size, t = days[dk] || { found: 0, score: 0 };
      remember(DAILY_KEY, days, dk, { found: Math.max(t.found, state.found.size), score: Math.max(t.score, state.score) }, 30);
      const yday = days[dayKey(-1) + "|" + state.size];
      bits.push(yday ? `Yesterday you found ${words(yday.found)}` : "Today's board");
    }
    ui.boardBest.textContent = bits.join(" · ");
    ui.boardBest.className = "best board-best" + (beat ? " new" : "");
    ui.boardBest.hidden = !bits.length;

    const all = loadBest();
    const key = modeKey();
    const isBest = state.score > 0 && state.score > (all[key] || 0);
    if (isBest) { all[key] = state.score; saveBest(all); }

    ui.resultsTitle.textContent = timeUp === true ? "Time's up!" : "Nice game!";
    ui.resultsScore.textContent = `${pointsText(state.score)} · ${words(state.found.size)}`;
    ui.resultsBest.className = "best" + (isBest ? " new" : "");
    ui.resultsBest.textContent = isBest ? "New personal best!" : `Personal best: ${pointsText(all[key] || 0)}`;

    const stampDate = new Date().toLocaleDateString("en-GB",
      { day: "2-digit", month: "short", year: "2-digit" }).toUpperCase();

    // found words: one ruled row each, with a date stamp and the points
    ui.resultsFound.innerHTML = "";
    const foundWords = [...state.found.keys()].sort(byLength);
    const longestFound = foundWords.length ? foundWords[0].length : 0;
    for (const w of foundWords) {
      const f = state.found.get(w);
      const li = document.createElement("li");
      if (f.rare) li.classList.add("rare");
      if (w.length === longestFound && w.length >= 5) li.classList.add("longest");
      const date = document.createElement("span");
      date.className = "due-date";
      date.textContent = stampDate;
      date.style.setProperty("--tilt", (Math.random() * 5 - 3).toFixed(1) + "deg");
      const word = document.createElement("span");
      word.className = "due-word";
      word.textContent = w; if (f.rare) word.insertAdjacentHTML("afterbegin", HOUSE_ICONS.svg("gem") + " ");
      const pts = document.createElement("span");
      pts.className = "due-pts";
      pts.textContent = "+" + f.pts;
      li.append(date, word, pts);
      ui.resultsFound.appendChild(li);
    }
    const commonFound = foundWords.filter((w) => !state.found.get(w).rare).length;
    ui.foundCount.textContent = `(${state.found.size})`;

    // highlight the longest missed words: the longest two lengths (5+ letters),
    // or just the longest length if that would be more than 10 words
    const longest = missed.length ? missed[0].length : 0;
    let cutoff = Math.max(longest - 1, 5);
    if (missed.filter((w) => w.length >= cutoff).length > 10) cutoff = Math.max(longest, 5);
    ui.resultsMissed.innerHTML = "";
    for (const w of missed) {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "shelf-word";
      btn.textContent = w;
      btn.setAttribute("aria-pressed", "false");
      btn.addEventListener("click", () => showOnPeek(w, btn, true));
      li.appendChild(btn);
      if (w.length >= cutoff) li.classList.add("longest");
      ui.resultsMissed.appendChild(li);
    }
    ui.missedCount.textContent =
      `(${missed.length}) · you got ${commonFound} of ${commonFound + missed.length}`;   // the total leaves out hidden words nobody found

    // the card's details and its rubber stamp
    $("slip-mode").textContent = `${state.size}×${state.size} · ` +
      (state.seconds ? `${Math.floor(state.seconds / 60)}:${String(state.seconds % 60).padStart(2, "0")}` : "relaxed");
    const stamp = $("slip-stamp");
    stamp.innerHTML = "";
    const small = document.createElement("small");
    small.textContent = isBest || beat ? "New best!" : stampDate;
    stamp.append(small, pointsText(state.score));

    // the gentle win card comes first; "See all the words" opens this library card
    openWin(timeUp, foundWords, isBest || beat, isBest ? "A new personal best!" : beat ? "A new best on this board!" : "");
    pendingMissed = missed;
  }

  // ---------- The win card ----------
  let pendingMissed = null, traceOnPeek = false;
  const win = $("win");
  function openWin(timeUp, foundWords, best, bestText) {
    const n = state.found.size;
    $("win-title").textContent = n ? "Wonderful words!" : "Nice try!";
    $("win-line").textContent = (timeUp === true ? "Time's up! " : "") + (n ? `You found ${words(n)}.` : "No words this time. Have another go!");
    $("win-score").textContent = state.score;
    const longest = foundWords[0];
    $("win-long-pill").hidden = !longest;
    $("win-long").textContent = longest ? longest.toUpperCase() : "";
    const gems = foundWords.filter((w) => state.found.get(w).rare).length;
    $("win-gem-pill").hidden = !gems;
    $("win-gems").textContent = gems;
    $("win-best").textContent = bestText;
    $("win-best").hidden = !bestText;
    if (window.HOUSE_BOARD) HOUSE_BOARD.button($("win-best"), modeKey());   // the app's Leaderboard button (house/js/leaderboard.js)
    win.classList.toggle("is-best", best);
    if (!win.open) win.showModal();
    // the surprise (js/stamped.js): a big library stamp thumps "WELL SPELLED!" onto the card. The win
    // sound starts with a stamp thump, so it waits for the stamp to land; a best keeps its own jingle
    // and gets the thump on top. No words found: no stamp. Reduced motion: the mark is simply there.
    const calm = reducedMotion.matches, stamped = n > 0;
    if (stamped) WinStamp.start(win, { calm, onDab: () => { Sound.buzz("light"); Sound.dab(); }, onThump: () => (best ? Sound.thump() : Sound.win()) });   // a light tap as the stamp drops onto the ink pad
    if (best) setTimeout(() => Sound.best(), 250); else if (!stamped || calm) Sound.win();
  }
  function openCard() {
    Sound.stopWin();
    if (win.open) win.close();
    show(ui.results);
    Sound.stamp();
    window.scrollTo(0, 0);
    showPeek(pendingMissed || []);
  }
  $("win-card").addEventListener("click", openCard);
  $("win-new").addEventListener("click", () => { win.close(); startGame("new"); });
  win.addEventListener("cancel", (e) => { e.preventDefault(); openCard(); });   // Esc: still go on to the card
  win.addEventListener("close", () => { WinStamp.stop(); clearSunburst(); });

  function showPeek(missed) {
    // the board you played, beside the card: the best missed word is already lit on it
    ui.peek.style.setProperty("--size", state.size);
    for (const t of ui.peek.querySelectorAll(".tile, .spark")) t.remove();
    const trailEl = goldTrail(ui.peek);
    for (const el of tileEls) {
      const c = el.cloneNode(true);
      c.className = "tile";
      c.removeAttribute("style");
      c.style.setProperty("--gx", el.style.getPropertyValue("--gx"));
      c.style.setProperty("--gy", el.style.getPropertyValue("--gy"));
      ui.peek.insertBefore(c, trailEl);
    }
    clearTrace(ui.peek);
    const first = ui.resultsMissed.querySelector(".shelf-word");
    // after a personal best the best missed word spells itself out here, after the card
    if (first) showOnPeek(missed[0], first, traceOnPeek && !reducedMotion.matches);
    else ui.peekLabel.textContent = "You found every word!";
    traceOnPeek = false;
  }

  // tap a missed word on the card to see where it was hiding
  function showOnPeek(word, btn, withSound) {
    const path = Board.findPath(state.tiles, state.size, word);
    for (const b of ui.resultsMissed.querySelectorAll(".shelf-word")) b.setAttribute("aria-pressed", String(b === btn));
    ui.peekLabel.innerHTML = "";
    const small = document.createElement("small");
    small.textContent = btn === ui.resultsMissed.querySelector(".shelf-word") ? "Best word you missed" : "Still on the shelf";
    const big = document.createElement("b");
    big.textContent = word;
    ui.peekLabel.append(small, big);
    if (path) trace(ui.peek, path, withSound ? 110 : 0, withSound ? (n) => Sound.tok(n) : null);
  }

  ui.finish.addEventListener("click", () => endGame(false));
  ui.play.addEventListener("click", () => startGame("new"));
  ui.daily.addEventListener("click", () => startGame("daily"));
  ui.again.addEventListener("click", () => startGame("new"));
  ui.same.addEventListener("click", () => startGame("same"));
  ui.toMenu.addEventListener("click", () => { showMenuBest(); show(ui.menu); });
  for (const input of document.querySelectorAll(".cards input")) {
    input.addEventListener("change", showMenuBest);
  }

  // the menu title, spelled in little wooden tiles
  (function titleTiles() {
    const h1 = $("title");
    const box = document.createElement("span");
    box.className = "title-tiles";
    box.setAttribute("aria-hidden", "true");
    for (const word of h1.dataset.title.split(" ")) {
      const row = document.createElement("span");
      row.className = "title-word";
      for (const ch of word) {
        const tile = document.createElement("span");
        tile.className = "tile";
        tile.style.setProperty("--gx", Math.floor(Math.random() * 100) + "%");
        tile.style.setProperty("--gy", Math.floor(Math.random() * 100) + "%");
        tile.innerHTML = '<span class="tile-face"></span><span class="tile-letter"></span>';
        tile.lastChild.textContent = ch.toUpperCase();
        row.appendChild(tile);
      }
      box.appendChild(row);
    }
    h1.setAttribute("aria-label", h1.dataset.title);
    h1.textContent = "";
    h1.appendChild(box);
  })();

  // ---------- House buttons: ? (How to play) and the gear (Settings: sound on/off) ----------
  const how = $("how"), settings = $("settings"), optSound = $("opt-sound");
  // How to play pauses a timed round: the clock stops while it is open and carries on when it closes
  let pausedLeft = null;
  const openHow = () => {
    if (state.running && state.seconds && pausedLeft === null) { pausedLeft = state.endsAt - performance.now(); clearInterval(state.timerId); }
    how.showModal(); how.scrollTop = 0;
  };
  how.addEventListener("click", () => how.close());   // a tap anywhere closes it, the card or around it (Jaime, 2026-12-23)
  how.addEventListener("close", () => {
    if (pausedLeft === null) return;
    const left = pausedLeft; pausedLeft = null;
    if (!state.running || !state.seconds) return;
    state.endsAt = performance.now() + left;
    clearInterval(state.timerId); tick(); state.timerId = setInterval(tick, 250);
  });
  // a tap on the dim area around Settings closes it, like the other games
  settings.addEventListener("click", (e) => {
    if (e.target !== settings) return;
    const r = settings.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) settings.close();
  });
  for (const b of document.querySelectorAll(".help-btn")) b.addEventListener("click", openHow);
  for (const b of document.querySelectorAll(".settings-btn")) b.addEventListener("click", () => { optSound.checked = Sound.enabled; settings.showModal(); });
  optSound.addEventListener("change", () => {
    Sound.setEnabled(optSound.checked);
    if (Sound.enabled) setTimeout(() => Sound.found(3, false), 30);  // a little "hello"
  });
  // How to play opens by itself once, on the first visit
  const SEEN_KEY = "sunnystacks.seenhow.v1";
  try { if (!localStorage.getItem(SEEN_KEY)) { localStorage.setItem(SEEN_KEY, "1"); openHow(); } } catch (e) { /* private mode */ }

  showMenuBest();
  Dictionary.load().then(() => {
    ui.play.disabled = false;
    ui.daily.disabled = false;
    ui.play.textContent = "Play";
  }).catch((err) => {
    console.error(err);
    ui.play.textContent = "Couldn't load the word list";
  });

  // for tests in the browser console
  window.__wordgrid = { state, submit, endGame, startGame, trace, ui, openCard };
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => Sound.tap());
