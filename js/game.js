// Sunny Stacks - game flow, input (swipe, tap, keyboard), scoring.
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
    again: $("again"), toMenu: $("to-menu"),
  };
  const currentWord = ui.current.querySelector(".current-word");
  const currentNote = ui.current.querySelector(".current-note");
  const trailLines = [...ui.trail.querySelectorAll("polyline")]; // ribbon + its shine

  const BEST_KEY = "wordgrid.best.v1";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const state = {
    size: 4, seconds: 90, running: false,   // seconds 0 = relaxed
    tiles: [], solutions: new Set(), found: new Map(), score: 0,
    path: [],          // tile indexes of the word being built
    typed: "",         // letters typed on the keyboard
    endsAt: 0, timerId: 0,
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
    try { return JSON.parse(localStorage.getItem(BEST_KEY)) || {}; } catch (e) { return {}; }
  }
  function saveBest(all) {
    try { localStorage.setItem(BEST_KEY, JSON.stringify(all)); } catch (e) { /* private mode */ }
  }
  function readMenuChoice() {
    state.size = Number(document.querySelector("input[name=size]:checked").value);
    const pace = document.querySelector("input[name=pace]:checked").value;
    state.seconds = pace === "relaxed" ? 0 : Number(pace);
  }
  function showMenuBest() {
    readMenuChoice();
    const best = loadBest()[modeKey()];
    ui.menuBest.textContent = best ? `Personal best: ${best} points` : "";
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
    if (p.length && !backedUp && state.running) Sound.tok(p.length);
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

  function note(kind, text, word) {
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
    }, 1400);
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
    celebrate(path, word.length);
    Sound.found(word.length, rare);
    const praise = PRAISE[Math.min(word.length, 8)] || "";
    note(rare ? "good rare" : "good", `${rare ? "rare " : praise}+${pts}`, word);
    if (rare) currentNote.insertAdjacentHTML("afterbegin", HOUSE_ICONS.svg("gem") + " ");
  }

  // praise for longer words
  const PRAISE = { 6: "Splendid! ", 7: "Marvellous! ", 8: "Magnificent! " };

  // found a word: the tiles hop one after another; long words get a sunbeam
  function celebrate(path, length) {
    if (reducedMotion.matches) return;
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
  ui.board.addEventListener("contextmenu", (e) => e.preventDefault());

  ui.clear.addEventListener("click", () => { state.path = []; state.typed = ""; drawPath(); });
  ui.enter.addEventListener("click", submit);

  // ---------- Keyboard ----------
  document.addEventListener("keydown", (e) => {
    if (!state.running || e.ctrlKey || e.metaKey || e.altKey) return;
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
    ui.timer.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
    ui.timer.classList.toggle("low", left <= 15);
    if (left > 0 && left <= 10 && left !== state.tickedAt) {
      state.tickedAt = left;                 // one clock tick per second, last 10 s
      Sound.tick(left);
    }
    if (left <= 0) endGame(true);
  }

  // ---------- Game flow ----------
  function startGame() {
    readMenuChoice();
    const { tiles, words } = Board.newBoard(state.size, Dictionary);
    Object.assign(state, {
      tiles, solutions: words, found: new Map(), score: 0, path: [], typed: "", running: true,
      tickedAt: 0,
    });
    ui.score.textContent = "0";
    ui.count.textContent = "0";
    ui.found.innerHTML = "";
    ui.current.className = "current";
    currentWord.textContent = "";
    currentNote.textContent = "";
    ui.finish.textContent = state.seconds ? "End game" : "Finish";
    show(ui.game);
    renderBoard();
    drawPath();
    clearInterval(state.timerId);
    if (state.seconds) {
      state.endsAt = performance.now() + state.seconds * 1000;
      tick();
      state.timerId = setInterval(tick, 250);
    } else {
      ui.timer.innerHTML = HOUSE_ICONS.svg("endless");
      ui.timer.classList.remove("low");
    }
  }

  function endGame(timeUp) {
    if (!state.running) return;
    state.running = false;
    clearInterval(state.timerId);
    drag.id = null;
    state.path = [];
    drawPath();

    const all = loadBest();
    const key = modeKey();
    const isBest = state.score > 0 && state.score > (all[key] || 0);
    if (isBest) { all[key] = state.score; saveBest(all); }

    ui.resultsTitle.textContent = timeUp === true ? "Time's up!" : "Nice game!";
    ui.resultsScore.textContent = `${state.score} points · ${state.found.size} words`;
    ui.resultsBest.className = "best" + (isBest ? " new" : "");
    ui.resultsBest.textContent = isBest ? "New personal best!" : `Personal best: ${all[key] || 0} points`;

    const byLength = (a, b) => b.length - a.length || a.localeCompare(b);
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

    const missed = [...state.solutions].filter((w) => !state.found.has(w)).sort(byLength);
    // highlight the longest missed words: the longest two lengths (5+ letters),
    // or just the longest length if that would be more than 10 words
    const longest = missed.length ? missed[0].length : 0;
    let cutoff = Math.max(longest - 1, 5);
    if (missed.filter((w) => w.length >= cutoff).length > 10) cutoff = Math.max(longest, 5);
    ui.resultsMissed.innerHTML = "";
    for (const w of missed) {
      const li = document.createElement("li");
      li.textContent = w;
      if (w.length >= cutoff) li.classList.add("longest");
      ui.resultsMissed.appendChild(li);
    }
    ui.missedCount.textContent =
      `(${missed.length}) · you got ${commonFound} of ${state.solutions.size}`;

    // the card's details and its rubber stamp
    $("slip-mode").textContent = `${state.size}×${state.size} · ` +
      (state.seconds ? `${Math.floor(state.seconds / 60)}:${String(state.seconds % 60).padStart(2, "0")}` : "relaxed");
    const stamp = $("slip-stamp");
    stamp.innerHTML = "";
    const small = document.createElement("small");
    small.textContent = isBest ? "New best!" : stampDate;
    stamp.append(small, `${state.score} pts`);
    show(ui.results);
    Sound.stamp();
    window.scrollTo(0, 0);
  }

  ui.finish.addEventListener("click", () => endGame(false));
  ui.play.addEventListener("click", startGame);
  ui.again.addEventListener("click", startGame);
  ui.toMenu.addEventListener("click", () => { showMenuBest(); show(ui.menu); });
  for (const input of document.querySelectorAll(".choice input")) {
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

  // ---------- Sound toggle (menu and game header), saved, on by default ----------
  const soundButtons = [...document.querySelectorAll(".sound-toggle")];
  function showSoundState() {
    for (const b of soundButtons) {
      b.setAttribute("aria-pressed", String(Sound.enabled));
      b.querySelector(".sound-icon").innerHTML = HOUSE_ICONS.svg(Sound.enabled ? "sound" : "sound-off");
      const label = b.querySelector(".sound-label");
      if (label) label.textContent = Sound.enabled ? "Sound on" : "Sound off";
      b.title = Sound.enabled ? "Turn sound off" : "Turn sound on";
    }
  }
  for (const b of soundButtons) {
    b.addEventListener("click", () => {
      Sound.setEnabled(!Sound.enabled);
      showSoundState();
      if (Sound.enabled) setTimeout(() => Sound.found(3, false), 30);  // a little "hello"
      b.blur();
    });
  }
  showSoundState();

  showMenuBest();
  Dictionary.load().then(() => {
    ui.play.disabled = false;
    ui.play.textContent = "Play";
  }).catch((err) => {
    console.error(err);
    ui.play.textContent = "Couldn't load the word list";
  });

  // for tests in the browser console
  window.__wordgrid = { state, submit, endGame };
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => Sound.tap());
