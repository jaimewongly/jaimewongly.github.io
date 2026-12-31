/* Comfy Clues: the game. Layout and engine are Teacup Cryptics', adapted for straight clues.
   Puzzles come from js/puzzles.js (built and checked by tools/check.py). */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const SAVE_KEY = "plain-crossword-progress-v1";
  const SOUND_KEY = "plain-crossword-sound";
  const HELP_KEY = "plain-crossword-seen-help";
  const TIP_KEY = "plain-crossword-seen-explain-tip"; // the "try Explain" nudge shows once ever
  const PUZZLES = window.PUZZLES || [];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // side-by-side layout (board left, clues right): wide screens held sideways; the same test as the CSS
  const wide = () => innerWidth >= 900 && innerWidth > innerHeight;

  /* ---------------- storage ---------------- */
  const isObj = (o) => !!o && typeof o === "object" && !Array.isArray(o);
  // a damaged save is ignored (only well-formed puzzle states are kept), so it can never stop the game
  function loadAll() {
    let all; try { all = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { all = null; }
    if (!isObj(all)) return {};
    for (const k in all) if (!isObj(all[k]) || !isObj(all[k].L)) delete all[k];
    return all;
  }
  function saveAll(all) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(all)); } catch (e) { /* private mode */ } }
  let soundOn = localStorage.getItem(SOUND_KEY) !== "off";

  /* ---------------- sound (Four's Company conventions; hub notes volume-standard.md) ---------------- */
  let audio = null, out = null;
  function outChain(c, input) {
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4;
    comp.attack.value = 0.003; comp.release.value = 0.2;
    const lim = c.createDynamicsCompressor();
    lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20;
    lim.attack.value = 0.001; lim.release.value = 0.1;
    input.connect(comp).connect(lim).connect(c.destination);
  }
  const VOLUME = 0.188; // same master volume as Four's Company
  function ctx() {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (!out) { out = audio.createGain(); out.gain.value = VOLUME; outChain(audio, out); }
    return audio;
  }
  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its note starts (tones start at currentTime + start). Buzzes follow their own
  // switch, not the sound switch, so they are called outside the sound functions.
  function buzz(kind, at = 0) {
    if (!window.cozyHaptic) return;
    const ms = Math.round(at * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }
  function tone(freq, start, dur, type, vol) {
    if (!soundOn) return;
    try {
      const c = ctx(), t = c.currentTime + start, o = c.createOscillator(), g = c.createGain();
      o.type = type || "sine"; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.15, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.05);
    } catch (e) { /* no audio, no problem */ }
  }
  // Phones pause audio when you leave the page; the next real tap builds a fresh context (iOS-safe wake).
  let audioStale = false;
  document.addEventListener("visibilitychange", () => { audioStale = true; if (!document.hidden && soundOn && audio) $("wake").hidden = false; });
  window.addEventListener("pageshow", () => { audioStale = true; });
  const stuckAudio = (c) => !!c && (audioStale || c.__houseStuck || c.state !== "running") && performance.now() - (c.__born || 0) > 1000;
  function unlockBlip(c) {
    c.__born = performance.now(); audioStale = false;
    const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource();
    s.buffer = b; s.connect(c.destination); s.start(0);
  }
  function wakeAudio() {
    $("wake").hidden = true;
    if (!soundOn) return;
    try {
      if (audio && !stuckAudio(audio)) { audioStale = false; return; }
      if (audio) audio.close().catch(() => {});
      audio = new (window.AudioContext || window.webkitAudioContext)();
      out = audio.createGain(); out.gain.value = VOLUME; outChain(audio, out);
      unlockBlip(audio);
      if (audio.state !== "running") audio.resume().catch(() => {});
    } catch (e) { /* no audio */ }
  }
  ["touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, wakeAudio, { capture: true, passive: true }));
  /* PLACEHOLDER sounds: soft wooden-tile taps and a small chime. The chosen theme gets its own set from Sound Lab. */
  const sfx = {
    type: () => { const k = 0.98 + Math.random() * 0.04; tone(820 * k, 0, 0.05, "triangle", 0.151); },
    select: () => tone(560, 0, 0.06, "triangle", 0.105),
    word: () => [659, 784, 988].forEach((f, i) => tone(f, i * 0.07, 0.22, "triangle", 0.07)),
    wrong: () => { tone(330, 0, 0.12, "sine", 0.08); tone(262, 0.09, 0.16, "sine", 0.07); },
    hint: () => [880, 1175].forEach((f, i) => tone(f, i * 0.09, 0.18, "sine", 0.06)),
    reveal: () => tone(698, 0, 0.18, "sine", 0.07),
    good: () => [784, 1047].forEach((f, i) => tone(f, i * 0.08, 0.2, "triangle", 0.08)),
    // the win: "Typewriter Ding", Jaime's Sound Lab pick (js/winsound.js), played into the master so mute applies
    win: () => {
      if (!soundOn) return;
      try { hushWin(); winH = WinSound.play(ctx(), out, WIN_GAIN); } catch (e) { /* no audio, no problem */ }
    },
  };
  const WIN_GAIN = 0.443;
  let winH = null;
  // stops the win sound (a puzzle opens)
  function hushWin() { if (winH) { winH.stop(); winH = null; } }
  function drawSoundBtn() {
    $("soundIco").innerHTML = soundOn ? ICON.sound : ICON.mute;
    $("soundBtn").setAttribute("aria-checked", String(soundOn));
  }

  /* ---------------- toast ---------------- */
  let toastT = null;
  function toast(msg, ms, withHost, icon) {
    const t = $("toast");
    t.textContent = msg;
    if (icon && window.HOUSE_ICONS) t.insertAdjacentHTML("beforeend", " " + HOUSE_ICONS.svg(icon));   // a drawn house icon, never ✓ as text
    if (withHost) t.insertAdjacentHTML("afterbegin", `<span class="hint-host" aria-hidden="true">${window.ART.badge()}</span>`);
    t.classList.toggle("with-host", !!withHost); t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), ms || 1900);
  }

  /* ---------------- puzzle model ---------------- */
  const rot = (s) => s.replace(/[A-Z]/g, (ch) => String.fromCharCode(((ch.charCodeAt(0) - 65 + 13) % 26) + 65));
  function model(raw) {
    const grid = raw.grid.map(rot);
    const R = raw.rows, Cn = raw.cols;
    const entries = raw.clues.map((c) => ({
      ...c, key: c.n + c.d, cells: c.cells.map(([r, cc]) => r * Cn + cc),
      answer: c.cells.map(([r, cc]) => grid[r][cc]).join(""),
    }));
    const byCell = {};
    const nums = {};
    for (const e of entries) {
      e.cells.forEach((i, k) => { (byCell[i] = byCell[i] || {})[e.d] = e; if (k === 0) nums[i] = e.n; });
    }
    const whites = [];
    for (let r = 0; r < R; r++) for (let c = 0; c < Cn; c++) if (grid[r][c] !== "#") whites.push(r * Cn + c);
    const sol = {};
    whites.forEach((i) => { sol[i] = grid[Math.floor(i / Cn)][i % Cn]; });
    return { raw, R, C: Cn, entries, byCell, nums, whites, sol };
  }
  const MODELS = PUZZLES.map(model);

  /* ---------------- state ---------------- */
  let M = null;          // current puzzle model
  let S = null;          // its saved state
  let cur = 0, dir = "A";
  let timerStart = 0;
  const hintLevel = {};  // per clue, this visit: { def: true, type: true }
  const hinted = (e, k) => !!(hintLevel[e.key] && hintLevel[e.key][k]);

  function freshState() { return { L: {}, rv: [], w: [], t: 0, done: false, started: false }; }
  function getState(pid) { const all = loadAll(); return all[pid] || freshState(); }
  function persist() {
    if (!M) return;
    flushTime();
    const all = loadAll(); all[M.raw.id] = S; saveAll(all);
  }
  function flushTime() {
    if (timerStart && !S.done) { S.t += Math.round((Date.now() - timerStart) / 1000); timerStart = Date.now(); }
  }

  const entryOf = (i, d) => (M.byCell[i] || {})[d];
  const curEntry = () => entryOf(cur, dir) || entryOf(cur, dir === "A" ? "D" : "A");
  const isSolved = (e) => e.cells.every((i) => S.L[i] === M.sol[i]);
  const allSolved = () => M.whites.every((i) => S.L[i] === M.sol[i]);

  /* ---------------- screens ---------------- */
  function showPicker() {
    stopShow();
    if (M) persist();
    const cameBack = !!M;
    M = null; timerStart = 0;
    $("play").hidden = true; $("picker").hidden = false; $("backBtn").hidden = true; $("helpBtn").hidden = false; $("arcadeBtn").hidden = false;
    document.body.classList.remove("playing", "kb-scroll");
    drawPicker();
    window.scrollTo(0, 0);
    if (cameBack) showNextUp();
  }
  function drawPicker() {
    const all = loadAll();
    $("puzzleList").innerHTML = MODELS.map((m, idx) => {
      const st = all[m.raw.id];
      const filled = st ? m.whites.filter((i) => st.L[i]).length : 0;
      const pct = st && st.done ? 100 : Math.round((filled / m.whites.length) * 100);
      const state = st && st.done ? "Solved" : filled ? "Carry on" : "";
      const lvClass = "lv-" + m.raw.level.toLowerCase().replace(/[^a-z]/g, "");
      // the bookplate: a pale outline until the puzzle is solved, then in colour
      const pic = window.PLATES.svg(m.raw.id, !(st && st.done));
      return `<button class="pz-card${st && st.done ? " pz-done" : ""}" data-i="${idx}">
        ${pic ? `<span class="pz-pic" aria-hidden="true">${pic}</span>` : ""}
        <span class="pz-num">Puzzle ${idx + 1}${state ? `<em class="pz-state">${state}</em>` : ""}</span>
        <span class="pz-title">${m.raw.title}</span>
        <span class="pz-theme">${esc(m.raw.blurb || "")}</span>
        <span class="pz-meta"><span class="pz-level ${lvClass}">${m.raw.level}</span>${m.R}×${m.C} · ${m.entries.length} clues</span>
        <span class="pz-bar"><i style="width:${pct}%"></i></span>
      </button>`;
    }).join("");
    drawNextUp();
  }
  $("puzzleList").addEventListener("click", (ev) => {
    const b = ev.target.closest(".pz-card");
    if (b) { sfx.select(); openPuzzle(+b.dataset.i); }
  });

  /* ---------------- the "Next puzzle" pill (2026-12-30) ---------------- */
  // With 30 puzzles the list got long: the pill at its top opens the first unfinished puzzle in list order,
  // a half-done one first ("Continue"). It hides once every puzzle is solved. Coming back from a puzzle, the list
  // opens at that next one.
  function nextUp() {
    const all = loadAll();
    let fresh = -1;
    for (let i = 0; i < MODELS.length; i++) {
      const m = MODELS[i], st = all[m.raw.id];
      if (st && st.done) continue;
      if (st && m.whites.some((k) => st.L[k])) return { i, carry: true };
      if (fresh < 0) fresh = i;
    }
    return fresh < 0 ? null : { i: fresh, carry: false };
  }
  function drawNextUp() {
    const nu = nextUp(), b = $("nextUp");
    b.hidden = !nu;
    if (!nu) return;
    b.dataset.i = nu.i;
    b.setAttribute("aria-label", `${nu.carry ? "Continue" : "Next puzzle"}: puzzle ${nu.i + 1}`);
    b.innerHTML = `<span class="nu-label">${nu.carry ? "Continue" : "Next puzzle"}</span><span class="nu-num">${nu.i + 1}</span>`
      + (window.HOUSE_ICONS ? HOUSE_ICONS.svg("arrow") : "");
  }
  // bring the next puzzle's card into view (instantly when coming back; smoothly after a tap) and give it a soft glow
  function showNextUp(smooth) {
    const nu = nextUp(); if (!nu) return null;
    const card = $("puzzleList").querySelector(`.pz-card[data-i="${nu.i}"]`); if (!card) return null;
    const r = card.getBoundingClientRect(), headH = document.querySelector(".top").getBoundingClientRect().bottom;
    if (r.top < headH || r.bottom > innerHeight) card.scrollIntoView({ block: "center", behavior: smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "auto" });
    card.classList.remove("pz-glow"); void card.offsetWidth; card.classList.add("pz-glow");
    return card;
  }
  let nextUpBusy = false;
  $("nextUp").addEventListener("click", () => {
    if (nextUpBusy) return;
    const nu = nextUp(); if (!nu) return;
    sfx.select();
    const card = showNextUp(true);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    nextUpBusy = true;
    setTimeout(() => { nextUpBusy = false; if (card) card.classList.remove("pz-glow"); if (!$("picker").hidden) openPuzzle(nu.i); }, card && !calm ? 520 : 0);
  });

  function openPuzzle(idx) {
    stopShow(); hushWin();
    M = MODELS[idx];
    S = getState(M.raw.id);
    S.L = S.L || {}; S.rv = Array.isArray(S.rv) ? S.rv : []; S.w = Array.isArray(S.w) ? S.w : []; S.t = +S.t || 0;
    for (const k in hintLevel) delete hintLevel[k];
    $("picker").hidden = true; $("play").hidden = false; $("backBtn").hidden = false; $("helpBtn").hidden = true; $("arcadeBtn").hidden = true;
    document.body.classList.add("playing");
    // the last puzzle's square size would make a bigger grid spill off a phone for a moment, and layout() would then
    // measure a stretched screen and size the squares too big: start small, layout() sets the real size below
    document.documentElement.style.setProperty("--cell", "22px");
    buildGrid(); buildLists(); dressBook();
    // start at the first unsolved clue
    const first = M.entries.find((e) => !isSolved(e)) || M.entries[0];
    dir = first.d; cur = first.cells.find((i) => !S.L[i]) ?? first.cells[0];
    timerStart = S.done ? 0 : Date.now();
    document.body.classList.remove("kb-scroll");
    layout(); liveTicks = false; lastClue = null; render(); liveTicks = true;
    window.scrollTo(0, 0); fit();
    if (S.done) setHint(`Solved! Tap any clue and press <b class="ib">${ICON.why} Explain</b> to see why it works.`, true);
  }

  /* ---------------- the book page ---------------- */
  // the page's top margin: the ribbon (it sways once as the puzzle opens), the puzzle's bookplate and name, and Leelee
  function dressBook() {
    $("bookPlate").innerHTML = window.PLATES.svg(M.raw.id, false);
    $("bookTitle").textContent = M.raw.title;
    $("bookLee").innerHTML = window.ART.pageHost();
    const rb = $("bookRibbon");
    rb.innerHTML = window.ART.ribbon();
    replay(rb, "sway");
  }
  // plays a short css animation again from its start (nothing moves under reduced motion: the css switches it off)
  function replay(el, cls) { if (!el || reduced) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
  let liveTicks = false, lastClue = null;

  /* ---------------- grid ---------------- */
  function buildGrid() {
    const g = $("grid");
    g.classList.remove("won");
    g.style.gridTemplateColumns = `repeat(${M.C}, var(--cell))`;
    let html = "";
    for (let r = 0; r < M.R; r++) for (let c = 0; c < M.C; c++) {
      const i = r * M.C + c;
      if (M.sol[i] === undefined) { html += `<div class="cell block" aria-hidden="true"></div>`; continue; }
      html += `<div class="cell" data-i="${i}" role="gridcell" style="--d:${r + c}">${M.nums[i] ? `<span class="n">${M.nums[i]}</span>` : ""}<span class="l"></span></div>`;
    }
    g.innerHTML = html;
  }
  function buildLists() {
    const li = (e) => `<li data-k="${e.key}"><b>${e.n}</b><span>${esc(e.text)} (${e.enum})</span></li>`;
    $("acrossList").innerHTML = M.entries.filter((e) => e.d === "A").map(li).join("");
    $("downList").innerHTML = M.entries.filter((e) => e.d === "D").map(li).join("");
  }
  const esc = (s) => s.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));

  function render() {
    const e = curEntry();
    const cross = e ? entryOf(cur, e.d === "A" ? "D" : "A") : null;
    const inWord = new Set(e ? e.cells : []);
    const solvedCells = new Set();
    M.entries.forEach((x) => { if (isSolved(x)) x.cells.forEach((i) => solvedCells.add(i)); });
    const wrong = new Set(S.w), rv = new Set(S.rv);
    $("grid").querySelectorAll(".cell[data-i]").forEach((el) => {
      const i = +el.dataset.i;
      el.querySelector(".l").textContent = S.L[i] || "";
      el.classList.toggle("cur", i === cur);
      el.classList.toggle("in-word", inWord.has(i));
      el.classList.toggle("solved-word", solvedCells.has(i) && !S.done);
      el.classList.toggle("wrong", wrong.has(i));
      el.classList.toggle("revealed", rv.has(i));
      el.setAttribute("aria-label", `${S.L[i] || "blank"}`);
    });
    // clue bar
    if (e) {
      $("clueNum").textContent = `${e.n} ${e.d === "A" ? "Across" : "Down"}`;
      $("clueText").innerHTML = esc(e.text) + ` <span class="enum">(${e.enum})</span>`;
      // Leelee leans towards the clue bar when the clue changes
      if (lastClue !== null && lastClue !== e.key) replay($("bookLee"), "look");
      lastClue = e.key;
    }
    const pencil = liveTicks && !allSolved();   // the win ticks its clues in its own way
    // lists
    document.querySelectorAll(".list-col li").forEach((li) => {
      const x = M.entries.find((y) => y.key === li.dataset.k);
      li.classList.toggle("on", e && li.dataset.k === e.key);
      li.classList.toggle("cross", !!cross && li.dataset.k === cross.key);
      const was = li.classList.contains("done"), now = isSolved(x);
      li.classList.toggle("done", now);
      // a word just finished: its tick is pencilled in
      if (now && !was && pencil) replay(li, "ticked"); else if (!now || !pencil) li.classList.remove("ticked");
    });
    $("explainBtn").disabled = !(e && isSolved(e));
  }
  function scrollListToCurrent() {
    const e = curEntry();
    const li = e && document.querySelector(`.list-col li[data-k="${e.key}"]`);
    const box = $("lists");
    if (!li || !box) return;
    const lb = li.getBoundingClientRect(), bb = box.getBoundingClientRect();
    if (box.scrollHeight > box.clientHeight + 4 && (lb.top < bb.top || lb.bottom > bb.bottom)) {
      box.scrollTop += lb.top - bb.top - 40;
    }
  }

  /* ---------------- selecting ---------------- */
  function select(i, d) {
    cur = i;
    if (d) dir = d;
    if (!entryOf(cur, dir)) dir = dir === "A" ? "D" : "A";
    render(); scrollListToCurrent(); showClueHint();
  }
  $("grid").addEventListener("click", (ev) => {
    const el = ev.target.closest(".cell[data-i]");
    if (!el) return;
    const i = +el.dataset.i;
    if (i === cur && entryOf(i, "A") && entryOf(i, "D")) dir = dir === "A" ? "D" : "A";
    sfx.select(); buzz("select");
    select(i);
  });
  function goEntry(e, toEmpty) {
    const i = toEmpty ? (e.cells.find((x) => !S.L[x]) ?? e.cells[0]) : e.cells[0];
    select(i, e.d);
  }
  document.querySelectorAll(".list-col ol").forEach((ol) => ol.addEventListener("click", (ev) => {
    const li = ev.target.closest("li");
    if (!li) return;
    sfx.select(); buzz("select");
    goEntry(M.entries.find((x) => x.key === li.dataset.k), true);
  }));
  function stepClue(delta) {
    const e = curEntry();
    const order = [...M.entries.filter((x) => x.d === "A"), ...M.entries.filter((x) => x.d === "D")];
    const k = order.indexOf(e);
    goEntry(order[(k + delta + order.length) % order.length], true);
  }
  $("prevClue").addEventListener("click", () => { sfx.select(); buzz("select"); stepClue(-1); });
  $("nextClue").addEventListener("click", () => { sfx.select(); buzz("select"); stepClue(1); });
  $("clueNow").addEventListener("click", () => {
    if (entryOf(cur, "A") && entryOf(cur, "D")) { dir = dir === "A" ? "D" : "A"; sfx.select(); buzz("select"); select(cur); }
  });

  /* ---------------- typing ---------------- */
  function typeLetter(ch) {
    if (!M || S.done) return;
    const e = curEntry();
    if (!e) return;
    const rv = new Set(S.rv);
    const wasSolved = isSolved(e);
    const cross = entryOf(cur, e.d === "A" ? "D" : "A");
    const crossWas = cross && isSolved(cross);
    if (!rv.has(cur)) {
      S.L[cur] = ch;
      S.w = S.w.filter((x) => x !== cur);
      S.started = true;
    }
    const el = $("grid").querySelector(`.cell[data-i="${cur}"]`);
    if (el && !reduced) { el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }
    replay($("bookLee"), "scribble");   // Leelee scribbles along
    // move to the next square of this word
    const k = e.cells.indexOf(cur);
    if (k < e.cells.length - 1) cur = e.cells[k + 1];
    const nowSolved = isSolved(e) && !wasSolved;
    const crossNow = cross && !crossWas && isSolved(cross);
    if (allSolved()) { render(); return win(); }
    if (nowSolved || crossNow) {
      sfx.word(); buzz("light");
      const which = nowSolved ? e : cross;
      // finished this word correctly: hop to the next unsolved clue (same direction first, then wrap to the other)
      const next = nowSolved && nextUnsolved(e);
      if (next) goEntry(next, true);
      solvedNote(`<b>${which.n} ${which.d === "A" ? "Across" : "Down"}</b> solved!`);
    } else { sfx.type(); buzz("select"); }
    render(); persist();
  }
  function nextUnsolved(e) {
    const other = e.d === "A" ? "D" : "A";
    const same = M.entries.filter((x) => x.d === e.d), opp = M.entries.filter((x) => x.d === other);
    const k = same.indexOf(e);
    const order = [...same.slice(k + 1), ...opp, ...same.slice(0, k)];
    return order.find((x) => !isSolved(x));
  }
  function backspace() {
    if (!M || S.done) return;
    const e = curEntry();
    const rv = new Set(S.rv);
    if (S.L[cur] && !rv.has(cur)) { delete S.L[cur]; }
    else if (e) {
      const k = e.cells.indexOf(cur);
      if (k > 0) { cur = e.cells[k - 1]; if (!rv.has(cur)) delete S.L[cur]; }
    }
    S.w = S.w.filter((x) => x !== cur);
    sfx.select(); buzz("select"); render(); persist();
  }
  function move(dr, dc) {
    let r = Math.floor(cur / M.C), c = cur % M.C;
    for (let n = 0; n < Math.max(M.R, M.C); n++) {
      r += dr; c += dc;
      if (r < 0 || c < 0 || r >= M.R || c >= M.C) return;
      const i = r * M.C + c;
      if (M.sol[i] !== undefined) { select(i, dr ? "D" : "A"); return; }
    }
  }
  document.addEventListener("keydown", (ev) => {
    if (!M || $("play").hidden || ev.metaKey || ev.ctrlKey || ev.altKey) return;
    if (!document.querySelectorAll(".sheet-back:not([hidden])").length) {
      const k = ev.key;
      if (/^[a-zA-Z]$/.test(k)) { typeLetter(k.toUpperCase()); ev.preventDefault(); }
      else if (k === "Backspace" || k === "Delete") { backspace(); ev.preventDefault(); }
      else if (k === "ArrowLeft") { move(0, -1); ev.preventDefault(); }
      else if (k === "ArrowRight") { move(0, 1); ev.preventDefault(); }
      else if (k === "ArrowUp") { move(-1, 0); ev.preventDefault(); }
      else if (k === "ArrowDown") { move(1, 0); ev.preventDefault(); }
      else if (k === "Tab" || k === "Enter") { stepClue(ev.shiftKey ? -1 : 1); ev.preventDefault(); }
      else if (k === " ") { if (entryOf(cur, "A") && entryOf(cur, "D")) { dir = dir === "A" ? "D" : "A"; select(cur); } ev.preventDefault(); }
    }
  });

  /* on-screen keys for touch screens */
  const touchy = matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;
  if (touchy) document.body.classList.add("has-kb");
  function buildKeyboard() {
    const rows = ["QWERTYUIOP", "ASDFGHJKL", "^ZXCVBNM<"];
    $("keyboard").innerHTML = rows.map((row) => `<div class="kb-row">${[...row].map((k) => {
      if (k === "^") return `<button class="key wide" data-k="dir" aria-label="Switch across and down">${ICON.swap}</button>`;
      if (k === "<") return `<button class="key wide" data-k="back" aria-label="Delete">${ICON.del}</button>`;
      return `<button class="key" data-k="${k}">${k}</button>`;
    }).join("")}</div>`).join("");
    // pointerdown keeps typing snappy on phones; the click that follows is ignored
    $("keyboard").addEventListener("pointerdown", (ev) => {
      const b = ev.target.closest(".key");
      if (!b) return;
      ev.preventDefault();
      b.classList.add("down"); setTimeout(() => b.classList.remove("down"), 120);
      const k = b.dataset.k;
      if (k === "back") backspace();
      else if (k === "dir") { if (entryOf(cur, "A") && entryOf(cur, "D")) { dir = dir === "A" ? "D" : "A"; sfx.select(); buzz("select"); select(cur); } }
      else typeLetter(k);
    });
  }

  /* ---------------- check / reveal / hint / explain ---------------- */
  function closeMenus() {
    ["checkMenu", "revealMenu", "hintMenu"].forEach((id) => { $(id).hidden = true; });
    ["checkBtn", "revealBtn", "hintBtn"].forEach((id) => $(id).setAttribute("aria-expanded", "false"));
  }
  function toggleMenu(btn, menu) {
    const open = $(menu).hidden;
    closeMenus();
    $(menu).hidden = !open; $(btn).setAttribute("aria-expanded", String(open));
  }
  $("checkBtn").addEventListener("click", (ev) => { ev.stopPropagation(); toggleMenu("checkBtn", "checkMenu"); });
  $("revealBtn").addEventListener("click", (ev) => { ev.stopPropagation(); toggleMenu("revealBtn", "revealMenu"); });
  document.addEventListener("click", (ev) => { if (!ev.target.closest(".menu-wrap")) closeMenus(); });
  const scope = (what) => what === "letter" ? [cur] : what === "word" ? (curEntry() || { cells: [] }).cells : M.whites;
  $("checkMenu").addEventListener("click", (ev) => {
    const b = ev.target.closest("button"); if (!b || S.done) return;
    closeMenus();
    const cells = scope(b.dataset.check);
    const filled = cells.filter((i) => S.L[i]);
    const bad = filled.filter((i) => S.L[i] !== M.sol[i]);
    S.w = [...new Set([...S.w, ...bad])];
    if (!filled.length) toast("Nothing to check yet. Type a letter first!");
    else if (bad.length) { sfx.wrong(); buzz("select"); toast(bad.length === 1 ? "One letter needs another look." : `${bad.length} letters need another look.`); }
    else { sfx.good(); buzz("light"); toast(filled.length === cells.length ? "All correct" : "All good so far", 0, false, "check"); }
    render(); persist();
  });
  function doReveal(what) {
    if (S.done) return;
    const cells = scope(what);
    const rv = new Set(S.rv);
    cells.forEach((i) => { if (S.L[i] !== M.sol[i]) { S.L[i] = M.sol[i]; rv.add(i); } });
    S.rv = [...rv]; S.w = S.w.filter((i) => !cells.includes(i)); S.started = true;
    sfx.reveal(); buzz("select");
    if (allSolved()) { render(); return win(); }
    const e = curEntry();
    if (e && isSolved(e)) solvedNote("Revealed.");
    render(); persist();
  }
  $("revealMenu").addEventListener("click", (ev) => {
    const b = ev.target.closest("button"); if (!b || S.done) return;
    closeMenus();
    doReveal(b.dataset.reveal);
  });
  // after a solve or reveal: the first time ever, nudge towards Explain; after that, just a quiet note
  function solvedNote(msg) {
    if (!localStorage.getItem(TIP_KEY)) {
      localStorage.setItem(TIP_KEY, "1");
      setHint(`${msg} Tap <b class="ib">${ICON.why} Explain</b> to see why it works.`);
    } else setHint(msg, true);
  }

  const KIND = {
    definition: ["Straight", "It's a <b>straight definition</b>: the clue simply describes the answer, maybe with a little smile."],
    blank: ["Fill in the blank", "It's a <b>fill in the blank</b>: say the phrase out loud and let the missing word pop out."],
    playful: ["Playful", "It's a <b>playful</b> one: the “?” means a wink. Don't take it too literally; look for a second meaning."],
  };
  function nudgeText(e) { return `<b>A nudge:</b> ${esc(e.nudge)}`; }
  function typeText(e) { return KIND[e.kind][1]; }
  function hintText(e) {
    const parts = [];
    if (hinted(e, "type")) parts.push(typeText(e));
    if (hinted(e, "nudge")) parts.push(nudgeText(e));
    return parts.length ? hostSays(parts.join(" ")) : "";
  }
  // a hint comes with the little thinking host beside it
  const hostSays = (html) => `<span class="hint-host" aria-hidden="true">${window.ART.badge()}</span>` + html;
  $("hintBtn").addEventListener("click", (ev) => {
    ev.stopPropagation();
    const e = curEntry();
    $("hintMenu").querySelectorAll("button").forEach((b) => b.classList.toggle("used", !!e && b.dataset.hint !== "letter" && hinted(e, b.dataset.hint)));
    toggleMenu("hintBtn", "hintMenu");
  });
  function wrongFirst() {
    const bad = (cells) => cells.filter((i) => S.L[i] && S.L[i] !== M.sol[i]);
    const e = curEntry();
    const found = [...bad([cur]), ...bad(e ? e.cells : []), ...bad(M.whites)];
    return found.length ? found[0] : -1;
  }
  $("hintMenu").addEventListener("click", (ev) => {
    const b = ev.target.closest("button"); const e = curEntry();
    if (!b || !e || S.done) return;
    closeMenus();
    const k = b.dataset.hint;
    // a wrong letter first: point at one (her square, then her word, then anywhere) before any new help.
    // Asking to reveal the wrong square itself goes straight through: that puts it right.
    const w = wrongFirst();
    if (w !== -1 && !(k === "letter" && w === cur)) {
      if (!S.w.includes(w)) S.w.push(w);
      if (w !== cur) select(w); else render();
      sfx.hint(); buzz("select");
      setHint(hostSays("<b>This letter isn't quite right.</b> Try another one here."));
      persist();
      return;
    }
    if (k === "letter") {
      if (S.L[cur] === M.sol[cur]) { setHint("That square is already right! Pick an empty or wrong square."); return; }
      return doReveal("letter");
    }
    if (isSolved(e)) { setHint(`Already solved! <b class="ib">${ICON.why} Explain</b> shows why it works.`); return; }
    hintLevel[e.key] = Object.assign(hintLevel[e.key] || {}, { [k]: true });
    sfx.hint(); buzz("select");
    render(); setHint(hostSays(k === "nudge" ? nudgeText(e) : typeText(e)));
  });
  function setHint(html, quiet) {
    $("hintLine").innerHTML = html;
    // phones hide the hint line to make room for the keys, so the hint pops up as a toast instead
    if (!quiet && document.body.classList.contains("has-kb") && !wide() && !document.querySelector(".sheet-back:not([hidden])")) toastHTML(html);
  }
  function toastHTML(html) { const d = document.createElement("div"); d.innerHTML = html; const r = d.querySelector(".hint-host"); if (r) r.remove(); toast(d.textContent, 3200, !!r); }
  const TIPS = [
    "Every answer is an everyday word: no names, places or trivia.",
    "A “?” at the end means a wink: look for a second meaning.",
    "A ___ means fill in the blank: say the phrase out loud.",
    "Tap the same square twice to switch between Across and Down.",
    "Hint can give a gentle nudge, say what kind of clue it is, or reveal one square.",
    "Each puzzle has a little theme. It might help you guess!",
  ];
  function showClueHint() {
    const e = curEntry();
    if (!e) return;
    if (hintLevel[e.key]) $("hintLine").innerHTML = hintText(e);
    else if (isSolved(e)) $("hintLine").innerHTML = `Solved! <b class="ib">${ICON.why} Explain</b> tells you why.`;
    else $("hintLine").textContent = TIPS[(e.n + (e.d === "D" ? 2 : 0)) % TIPS.length];
  }

  function openExplain(e) {
    if (!e || !isSolved(e)) return;
    $("exHost").innerHTML = window.ART.host("idle");
    $("exKicker").textContent = `${e.n} ${e.d === "A" ? "Across" : "Down"}`;
    $("exTitle").textContent = e.answer;
    $("exClue").innerHTML = esc(e.text) + ` (${e.enum})`;
    $("exType").innerHTML = `<span class="kind-pill kind-${e.kind}">${KIND[e.kind][0]}</span>`;
    $("exWhy").innerHTML = esc(e.why).replace(/\*([^*]+)\*/g, "<b>$1</b>");
    openSheet("explainBack");
  }
  $("explainBtn").addEventListener("click", () => openExplain(curEntry()));
  ["explainX", "explainOk"].forEach((id) => $(id).addEventListener("click", () => closeSheet("explainBack")));

  /* ---------------- sheets ---------------- */
  let lastFocus = null;
  function openSheet(id) {
    lastFocus = document.activeElement;
    $("toast").classList.remove("show"); // a leftover toast would sit on top of the sheet
    $(id).hidden = false;
    const b = $(id).querySelector(".btn-main") || $(id).querySelector("button");
    if (b) setTimeout(() => b.focus({ preventScroll: true }), 30);
  }
  function closeSheet(id) { $(id).hidden = true; if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); }
  document.querySelectorAll(".sheet-back").forEach((bk) => bk.addEventListener("click", (ev) => {
    if (bk.id === "helpBack") closeHelp(); // How to play closes on a tap anywhere, the card included
    else if (ev.target === bk && bk.id !== "winBack") closeSheet(bk.id);
  }));
  document.addEventListener("keydown", (ev) => {
    if (ev.key !== "Escape") return;
    const open = [...document.querySelectorAll(".sheet-back:not([hidden])")].pop();
    if (open && open.id === "helpBack") closeHelp(); else if (open) closeSheet(open.id);
  });

  // how to play: a little HONEY fills in, letter by letter
  let demoTimer = null;
  function runDemo() {
    const box = $("demoTiles"), word = "HONEY";
    box.innerHTML = [...word].map((ch, i) => `<b style="left:${i * 44}px" class="empty">${ch}</b>`).join("");
    box.style.width = word.length * 44 - 4 + "px";
    box.classList.remove("done");
    const tiles = [...box.children];
    clearInterval(demoTimer);
    if (reduced) { tiles.forEach((t) => t.classList.remove("empty")); box.classList.add("done"); return; }
    let k = 0;
    demoTimer = setInterval(() => {
      if (k < tiles.length) tiles[k++].classList.remove("empty");
      else if (k === tiles.length) { box.classList.add("done"); k++; }
      else if (k > tiles.length + 2) { tiles.forEach((t) => t.classList.add("empty")); box.classList.remove("done"); k = 0; }
      else k++;
    }, 500);
  }
  function openHelp() { runDemo(); openSheet("helpBack"); $("helpBack").querySelector(".sheet").scrollTop = 0; }
  function closeHelp() { clearInterval(demoTimer); closeSheet("helpBack"); localStorage.setItem(HELP_KEY, "1"); }
  $("helpBtn").addEventListener("click", openHelp);

  function openRules() { openSheet("rulesBack"); }
  $("rulesBtn").addEventListener("click", openRules);
  ["rulesX", "rulesOk"].forEach((id) => $(id).addEventListener("click", () => closeSheet("rulesBack")));

  /* ---------------- win ---------------- */
  // the win card sits in the middle of the board, kept on screen
  function cardOverBoard(card, board) {
    if (!card || !board) return;
    card.style.translate = "";
    if (!card.offsetWidth) return;
    const p = card.offsetParent, o = p ? p.getBoundingClientRect() : { left: 0, top: 0 };
    const b = board.getBoundingClientRect(), w = card.offsetWidth, h = card.offsetHeight;
    if (!b.height || h > innerHeight - 16) return;
    const x = Math.max(8, Math.min(innerWidth - w - 8, b.left + b.width / 2 - w / 2));
    const y = Math.max(8, Math.min(innerHeight - h - 8, b.top + b.height / 2 - h / 2));
    card.style.translate = `${Math.round(x - o.left - card.offsetLeft)}px ${Math.round(y - o.top - card.offsetTop)}px`;
  }
  const winOverBoard = () => cardOverBoard($("winBack").querySelector(".sheet"), $("grid"));
  addEventListener("resize", winOverBoard);

  function win() {
    flushTime();
    S.done = true; S.w = []; timerStart = 0;
    persist();
    $("grid").classList.add("won");
    render();
    // the win sound waits a moment for the typewriter page to roll up (it plays once, also on a skip)
    let rang = false;
    // haptics: medium on the solve (40 ms after the last letter's tick), a light tap as the keys start
    // typing, a light one as the carriage zips back (0.6 s into the win sound), heavy on the DING (0.88 s),
    // success once the card has settled
    buzz("medium", 0.04);
    const ring = () => { if (!rang) { rang = true; if (!reduced) { buzz("light", 0.01); buzz("light", 0.61); } buzz("heavy", 0.89); sfx.win(); } };
    if (reduced) ring();
    const idx = MODELS.indexOf(M);
    const m = Math.floor(S.t / 60), s = S.t % 60;
    const rv = S.rv.length;
    $("winHost").innerHTML = window.ART.winArt();
    $("winTitle").textContent = "All filled in!";
    $("winText").textContent = `You solved “${M.raw.title}” in ${m ? `${m} min ` : ""}${s} sec` + (rv ? `, with ${rv} revealed letter${rv === 1 ? "" : "s"}.` : ", all by yourself!");
    $("winNext").textContent = "Next puzzle";
    $("winAllDone").hidden = !MODELS.every((m) => puzzleDone(m));
    setHint(`Solved! Tap any clue and press <b class="ib">${ICON.why} Explain</b> to see why it works.`, true);
    $("toast").classList.remove("show");
    stopShow();
    let settled = false;
    const showCard = () => { stopShow(); openSheet("winBack"); winOverBoard(); if (!settled) { settled = true; buzz("success", 0.3); } };
    if (reduced) { winTimers.push(setTimeout(showCard, 100)); return; }
    // the finished answers shine softly word by word in clue order (Across, then Down): a light warm tint
    // eases along each word's squares (js/wordshine.js, shared with Teacup Cryptics) while its clue ticks
    // off in the list. The run is capped near 1.5 s; the card waits for the last word; a tap or key skips.
    const order = [...M.entries.filter((x) => x.d === "A"), ...M.entries.filter((x) => x.d === "D")];
    const cellsEl = {};
    $("grid").querySelectorAll(".cell[data-i]").forEach((el) => { cellsEl[el.dataset.i] = el; });
    $("lists").classList.add("ticking");
    const words = order.map((e) => ({ cells: e.cells.map((i) => cellsEl[i]), clue: document.querySelector(`.list-col li[data-k="${e.key}"]`) }));
    const sh = window.WordShine.run(words, {
      start: 400, cap: 1500,
      onBeat: (g, group) => { group.forEach((w) => { if (w.clue) w.clue.classList.add("lit"); }); tone(988 + g * 60, 0, 0.06, "triangle", 0.04); },
    });
    // the typewriter page (js/typewriter.js) types "ALL FILLED IN!" along the bottom of the screen in time
    // with the win sound's keys, zip and DING; the letter tiles float up on the DING as the page whips away
    const tw = window.Typewriter.run({ text: "ALL FILLED IN!" });
    winTimers.push(setTimeout(ring, tw.soundAt));
    let tiles = false;
    const float = () => { if (!tiles) { tiles = true; burst(); } };
    winTimers.push(setTimeout(float, tw.dingAt));
    winTimers.push(setTimeout(showCard, Math.max(sh.end + 150, tw.end)));
    armSkip(() => { ring(); float(); showCard(); });
  }
  // Ends the shine (every clue keeps its tick) and stops the skip listener.
  let winTimers = [], winSkipOff = null;
  function stopShow() {
    winTimers.forEach(clearTimeout); winTimers = [];
    if (winSkipOff) winSkipOff();
    window.WordShine.stop();
    window.Typewriter.stop();
    document.querySelectorAll(".list-col li.lit").forEach((el) => el.classList.remove("lit"));
    $("lists").classList.remove("ticking");
  }
  // Tap-to-skip: a tap or key anywhere during the show calls onSkip, and the click that follows the tap
  // is swallowed so it can't land on the card. Stops listening when the card shows or a puzzle opens.
  // Taps count only after a 1.2 s grace (the last letter's tap never skips it), with the house "Tap to skip" chip.
  function armSkip(onSkip) {
    const GRACE = 1200, t0 = performance.now();
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip";
    chip.hidden = true; document.body.appendChild(chip);
    const chipT = setTimeout(() => { chip.hidden = false; }, GRACE);
    const eat = (e) => { e.stopPropagation(); e.preventDefault(); };
    const go = (e) => {
      if (e.type === "keydown" && !["Enter", " ", "Escape"].includes(e.key)) return;
      if (performance.now() - t0 < GRACE) { if (e.type === "keydown") { e.preventDefault(); e.stopPropagation(); } return; }
      off(); e.preventDefault(); e.stopPropagation();
      if (e.type === "pointerdown") {
        addEventListener("click", eat, { capture: true, once: true });
        setTimeout(() => removeEventListener("click", eat, true), 600);
      }
      onSkip();
    };
    const off = () => { clearTimeout(chipT); chip.remove(); removeEventListener("pointerdown", go, true); removeEventListener("keydown", go, true); winSkipOff = null; };
    addEventListener("pointerdown", go, true); addEventListener("keydown", go, true);
    winSkipOff = off;
  }
  function burst() {
    if (reduced) return;
    const b = $("burst");
    const letters = M.whites.map((i) => M.sol[i]);
    // 28 opaque letter tiles rise from below and leave past the top, spread in even lanes across the screen
    const N = 28;
    b.innerHTML = Array.from({ length: N }, (_, k) => `<i style="left:${2 + ((k * 11) % N + Math.random()) * (92 / N)}%;animation-delay:${(k * 0.05).toFixed(2)}s;--r:${Math.round(Math.random() * 60 - 30)}deg">${window.ART.tile(letters[k % letters.length], 30)}</i>`).join("");
    setTimeout(() => { b.innerHTML = ""; }, 4200);
  }
  $("winAdmire").addEventListener("click", () => closeSheet("winBack"));
  $("winAll").addEventListener("click", () => { closeSheet("winBack"); showPicker(); });
  // "Next puzzle" goes to the first unsolved puzzle after this one, wrapping round to earlier ones;
  // with every puzzle solved it is simply the next one in order (so they can be played again)
  function puzzleDone(m) { const st = loadAll()[m.raw.id]; return !!(st && st.done); }
  function nextUnsolvedIdx(idx) {
    const N = MODELS.length;
    for (let k = 1; k <= N; k++) { const j = (idx + k) % N; if (!puzzleDone(MODELS[j])) return j; }
    return (idx + 1) % N;
  }
  $("winNext").addEventListener("click", () => {
    closeSheet("winBack");
    openPuzzle(nextUnsolvedIdx(MODELS.indexOf(M)));
  });

  /* ---------------- layout ---------------- */
  const sideways = () => innerHeight <= 500 && innerWidth > innerHeight && innerWidth < 900 && document.body.classList.contains("has-kb");
  // With the on-screen keys, the play area is one screen tall and nothing in it scrolls but the clue lists. Where even
  // the smallest squares can't fit (a phone turned sideways, or a big grid on a small phone), the keys used to cover the
  // bottom of the grid and the tools; there the page scrolls instead (body.kb-scroll), with the title scrolled away.
  function fit() {
    const b = document.body;
    if (!M || !b.classList.contains("has-kb") || wide()) { b.classList.remove("kb-scroll"); return; }
    const was = b.classList.contains("kb-scroll");
    b.classList.remove("kb-scroll");
    const need = sideways() || document.querySelector("#play .tools").getBoundingClientRect().bottom > $("keyboard").getBoundingClientRect().top + 1;
    b.classList.toggle("kb-scroll", need);
    if (need && !was) window.scrollTo(0, $("play").offsetTop);
  }
  function layout() {
    const head = document.querySelector(".top").offsetHeight;
    document.documentElement.style.setProperty("--head-h", head + "px");
    if (!M) return;
    const vw = innerWidth, vh = innerHeight;
    let w, h;
    const kbOn = document.body.classList.contains("has-kb");
    const kbH = !kbOn ? 0 : vw >= 700 && vh >= 700 ? ($("keyboard").offsetHeight || 175) : (vw <= 420 ? 160 : 175);
    let cap = 58;
    // the book around the grid (css .grid-box): its top margin and edges take a little room
    const tabS = vw >= 700 && vh >= 700, band = tabS ? 40 : 30, bookW = 20, bookV = band + 11 + (tabS ? 24 : 6);
    if (wide()) {
      // the keys (touch screens) sit under the clue lists on the right, so the board only leaves room for the bookshelf
      w = Math.min(560, vw - 400 - 24 - 48) - bookW;
      h = vh - head - 52 - 44 - 22 - 70 - 72 - bookV; // 72: room for the bookshelf
    } else if (sideways()) {
      // a phone turned sideways: the page scrolls (see fit()), and the board fits between the clue bar and the short keys
      // (here the page's margin sits at the left of the grid and Leelee beside the book, so the height is spared)
      w = Math.min(vw - 32, 640) - bookW - 44 - 44;
      h = vh - 52 - 128 - 16 - 12;
    } else {
      // phones, and tablets held upright (bigger squares on the big ones)
      const tab = vw >= 700 && vh >= 700;
      if (tab) cap = 72;
      w = Math.min(vw - 32, tab ? 760 : 640) - bookW;
      h = vh - head - 52 - 44 - kbH - 40 - (vw >= 600 ? 200 : 90) - bookV;
      if (!kbOn) h = Math.max(h, w);
    }
    const size = Math.max(22, Math.min(cap, Math.floor(Math.min(w / M.C, h / M.R))));
    document.documentElement.style.setProperty("--cell", size + "px");
  }
  addEventListener("resize", () => { layout(); fit(); });

  /* ---------------- start ---------------- */
  $("helloHost").innerHTML = window.ART.host("idle");
  $("plateOrn").innerHTML = window.ART.ornament();
  // the wall's diamonds, and the bookshelf: the menu's footer, and along the bottom of the play screen on wide
  // screens; both redrawn to fit when the window changes width
  const bgEl = document.querySelector(".bg"); let shelfW = 0, shelfT = 0;
  const drawShelf = () => {
    const w = Math.ceil(document.documentElement.clientWidth || window.innerWidth); if (w === shelfW) return; shelfW = w;
    // in play Leelee is on the book now, so the play shelf no longer seats her; the menu has her on its card
    bgEl.innerHTML = window.ART.wall(w, Math.max(1400, window.innerHeight, window.innerWidth)) + window.ART.shelf(w, {});
    $("shelfFoot").innerHTML = window.ART.shelf(w, {});
  };
  drawShelf(); window.addEventListener("resize", () => { clearTimeout(shelfT); shelfT = setTimeout(drawShelf, 120); });
  $("gameName").textContent = window.ART.NAME; $("gameTag").textContent = window.ART.TAG;
  window.fillIcons();
  $("setBtn").addEventListener("click", () => openSheet("setBack"));
  ["setX", "setOk"].forEach((id) => $(id).addEventListener("click", () => closeSheet("setBack")));
  $("setHelp").addEventListener("click", () => { closeSheet("setBack"); openHelp(); });
  $("setRules").addEventListener("click", () => { closeSheet("setBack"); openRules(); });
  $("logo").addEventListener("click", () => { if (M) showPicker(); });
  $("backBtn").addEventListener("click", showPicker);
  $("soundBtn").addEventListener("click", () => {
    soundOn = !soundOn;
    localStorage.setItem(SOUND_KEY, soundOn ? "on" : "off");
    drawSoundBtn();
    if (soundOn) { wakeAudio(); sfx.select(); }
  });
  addEventListener("pagehide", persist);
  document.addEventListener("visibilitychange", () => { if (document.hidden) persist(); else if (M && !S.done) timerStart = Date.now(); });
  drawSoundBtn();
  buildKeyboard();
  layout();
  showPicker();
  if (!localStorage.getItem(HELP_KEY)) openHelp();
  // for the smoke robot (tools/smoke/hooks.json): open the first puzzle if need be, fill in every answer, then the win
  window.__crossword = {
    solveIt() {
      if (!M || S.done) { openPuzzle(0); if (S.done) return 0; }
      if (!$("helpBack").hidden) closeHelp();
      M.whites.forEach((i) => { S.L[i] = M.sol[i]; });
      S.w = []; render(); win(); return 1;
    },
  };
  // Han's photo (2026-12-31): she plays these crosswords every day, so her photo (js/han-photo.js) hangs on a nail on
  // the wall just left of the puzzle book, level with its top. It hangs only where the wall has room for it.
  (function () {
    const book = $("book"); if (!window.HAN_PHOTO || !book) return;
    const el = document.createElement("div"); el.className = "han-photo"; el.setAttribute("aria-hidden", "true"); book.appendChild(el);
    let drawnW = 0, nudge = 0;
    const place = () => {
      // Jaime: "WAY too small!" A proper photo, about 56px on phones and 84px on iPads. Where the wall left of the book
      // is a little narrow for that (tall phones, where the book fills the width), the book steps up to 12px right
      // (never more than the wall on its right can spare) so the photo keeps its size without touching it.
      const r = book.getBoundingClientRect(), big = innerWidth >= 700, want = big ? 84 : 56;
      const left0 = r.left - nudge, right0 = innerWidth - r.right + nudge - 2;      // Lee leans 2px past the book's right
      const room0 = left0 - 10;                                                       // the cover sticks out 8px left of the page
      const n = Math.max(0, Math.min(12, want + 8 - room0, right0 - 24));
      if (n !== nudge) { nudge = n; book.style.translate = n ? n + "px 0" : ""; }
      const room = room0 + nudge;
      let w = Math.min(want, room - 8);
      if (!document.body.classList.contains("playing") || w < 26) { el.style.display = "none"; return; }
      el.style.display = "";
      if (Math.round(w) !== drawnW) { drawnW = Math.round(w); el.innerHTML = HAN_PHOTO.svg("nail", drawnW); }
      const gap = Math.max(4, Math.min(22, (room - drawnW) / 2));
      el.style.left = Math.round(-8 - gap - drawnW) + "px"; el.style.top = "4px";
    };
    const later = () => requestAnimationFrame(place);
    addEventListener("resize", later); if (window.ResizeObserver) new ResizeObserver(later).observe(book);
    if (window.MutationObserver) new MutationObserver(later).observe(document.body, { attributes: true, attributeFilter: ["class"] });
    place();
  })();
  if (window.HOUSE_ICONS) document.documentElement.style.setProperty("--tick", `url("${HOUSE_ICONS.url("check", 32)}")`);   // the used ticks in the Check / Reveal / Hint menus
})();
