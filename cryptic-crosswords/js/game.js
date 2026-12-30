/* Teacup Cryptics: the game. Puzzles come from js/puzzles.js (built and checked by tools/check.py). */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const SAVE_KEY = "teacup-cryptics-progress-v1";
  const SOUND_KEY = "teacup-cryptics-sound";
  const HELP_KEY = "teacup-cryptics-seen-help";
  const TIP_KEY = "teacup-cryptics-seen-explain-tip"; // the "try Explain" nudge shows once ever
  const PUZZLES = window.PUZZLES || [];
  const HOUSE = window.HOUSE || { ind: {}, abbr: {} };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- storage ---------------- */
  function loadAll() { try { const v = JSON.parse(localStorage.getItem(SAVE_KEY)); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } }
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
  const VOLUME = 0.326; // same master volume as Four's Company
  function ctx() {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (!out) { out = audio.createGain(); out.gain.value = VOLUME; outChain(audio, out); }
    return audio;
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
  // the Sound Lab voice (as in Four's Company), for the marimba and celesta sounds
  const labRooms = new WeakMap();
  function labRoom(c, dest) {
    let R = labRooms.get(c);
    if (R) return R;
    const len = Math.floor(c.sampleRate * 1.4), ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    const verb = c.createConvolver(), lp = c.createBiquadFilter(), room = c.createGain();
    verb.buffer = ir; lp.type = "lowpass"; lp.frequency.value = 5000;
    room.connect(lp).connect(verb).connect(dest);
    const noise = c.createBuffer(1, c.sampleRate, c.sampleRate), nd = noise.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    R = { room, noise }; labRooms.set(c, R);
    return R;
  }
  function labEnv(g, t, attack, dur, vol) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + 0.01));
  }
  function labVoice(c, dest, t0, level) {
    const R = labRoom(c, dest), dry = c.createGain(), wet = c.createGain();
    dry.gain.value = wet.gain.value = level; dry.connect(dest); wet.connect(R.room);
    const send = (g, w) => { g.connect(dry); if (w) { const s = c.createGain(); s.gain.value = w; g.connect(s).connect(wet); } };
    const v = {
      tone(o) {
        const t = t0 + (o.at || 0), dur = o.dur || 0.2, osc = c.createOscillator(), g = c.createGain();
        osc.type = o.type || "sine"; osc.frequency.setValueAtTime(o.f, t);
        if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur * 0.8));
        labEnv(g, t, o.attack || 0.006, dur, o.vol || 0.1);
        let last = osc;
        if (o.lp) { const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = o.lp; f.Q.value = 0.5; last.connect(f); last = f; }
        last.connect(g); send(g, o.wet);
        osc.start(t); osc.stop(t + dur + 0.05);
      },
      noise(o) {
        const t = t0 + (o.at || 0), dur = o.dur || 0.1, src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
        src.buffer = R.noise; f.type = o.filter || "bandpass"; f.frequency.setValueAtTime(o.f || 1000, t);
        if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur));
        f.Q.value = o.q || 1;
        labEnv(g, t, o.attack || 0.004, dur, o.vol || 0.1);
        src.connect(f).connect(g); send(g, o.wet);
        src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
      },
      bell(o) {
        for (const [ratio, amp, decay] of o.parts || [[1, 1, 1]]) {
          v.tone({ at: o.at, f: o.f * ratio, dur: decay * (o.len || 1), vol: (o.vol || 0.1) * amp, attack: o.attack || 0.003, wet: o.wet, lp: o.lp });
        }
      },
    };
    return v;
  }
  function lab(level, fn) {
    if (!soundOn) return;
    try { const c = ctx(); fn(labVoice(c, out, c.currentTime, level)); } catch (e) { /* no audio */ }
  }
  /* Teacup Cryptics' own tea-party sounds (Jaime's picks in Sound Lab, 2026-12-21), copied from
     sound-lab/js/games/teacup-cryptics.js. Levels are Sound Lab's matched dB, turned into this game's
     scale with the same factor as the House "Soft Boop" it used before (0.785 here = +4.8 dB there). */
  const LAB = (db) => 0.4517 * Math.pow(10, db / 20);
  const CUP = [[1, 1, 0.22], [2.32, 0.45, 0.12], [4.25, 0.2, 0.06], [6.7, 0.08, 0.035]];
  const SAUCER = [[1, 1, 0.12], [2.61, 0.35, 0.07], [5.1, 0.12, 0.03]];
  const touch = (v, at, vol, f) => v.noise({ at, f: f || 6500, q: 1.5, dur: 0.012, vol, attack: 0.001 });
  const clink = (v, at, f, vol, wet, len) => { touch(v, at, vol * 0.5); v.bell({ at, f, vol, parts: CUP, attack: 0.0015, wet: wet == null ? 0.15 : wet, lp: 9000, len: len || 1 }); };
  // tea pouring: band-passed noise whose ring rises as the cup fills, with a few soft burbles
  const pour = (v, at, dur, vol, from, to) => {
    v.noise({ at, f: from || 650, to: to || 1500, glide: dur, q: 3.2, dur, vol, attack: 0.05, wet: 0.2 });
    v.noise({ at, filter: "lowpass", f: 900, dur: dur * 0.9, vol: vol * 0.45, attack: 0.04 });
    const n = Math.round(dur / 0.07);
    for (let i = 0; i < n; i++) {
      const f = 420 + (i / n) * 380 + ((i * 137) % 90);
      v.tone({ at: at + 0.03 + i * 0.07 + ((i * 53) % 20) / 1000, f, to: f * 1.35, glide: 0.035, dur: 0.05, vol: vol * 0.35, attack: 0.004, lp: 2400 });
    }
  };
  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its note starts: lab() notes start at currentTime, Kettle's Song at currentTime + 0.01.
  // Buzzes follow their own switch, not the sound switch, so they sit outside lab()/tone() (which stop when muted).
  function buzz(kind, at = 0) {
    if (!window.cozyHaptic) return;
    const ms = Math.round(at * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }
  const sfx = {
    // Porcelain Clink: two teacups touching (each letter typed); a tiny pitch nudge so fast typing isn't machine-like
    type: () => buzz("select") || lab(LAB(4.2), (v) => { const k = 0.985 + Math.random() * 0.03; clink(v, 0, 1680 * k, 0.035, 0.06, 0.4); clink(v, 0.014, 1745 * k, 0.025, 0.06, 0.4); }),
    select: () => tone(560, 0, 0.06, "triangle", 0.06),
    // Quick Pour: a word solved
    word: () => buzz("light") || lab(LAB(9.1), (v) => pour(v, 0, 0.26, 0.12, 750, 1500)),
    // Cup Down: a letter to look at again
    wrong: () => lab(LAB(9.7), (v) => { v.noise({ filter: "lowpass", f: 900, dur: 0.05, vol: 0.12, attack: 0.002 }); v.bell({ f: 620, vol: 0.06, parts: SAUCER, lp: 2000 }); }),
    // Spoon Stir: a hint from Rosie
    hint: () => lab(LAB(4.4), (v) => { v.noise({ f: 1200, to: 1900, glide: 0.35, q: 4, dur: 0.38, vol: 0.05, attack: 0.05 }); [0.08, 0.2, 0.32].forEach((at, i) => clink(v, at, 2150 + i * 60, 0.025, 0.2)); }),
    // Peek Pour: a letter or word revealed
    reveal: () => buzz("light") || lab(LAB(12.2), (v) => pour(v, 0, 0.16, 0.08, 900, 1500)),
    // picking a square or a clue (the plain select sound, plus a select buzz; menus and settings only get the sound)
    pick: () => { buzz("select"); sfx.select(); },
    good: () => buzz("light") || [784, 1047].forEach((f, i) => tone(f, i * 0.08, 0.2, "triangle", 0.08)),
    // Kettle's Song (js/winsound.js, Jaime's Sound Lab pick): the whole puzzle solved
    win: () => {
      // Kettle's Song: the solve (40 ms late, after the last letter's tap), the kettle's click, the cups, the last chord
      [["medium", 0.05], ["light", 0.96], ["light", 1.56], ["medium", 2.16]].forEach(([k, at]) => buzz(k, at));
      if (!soundOn || !window.WinSound) return;
      try { const c = ctx(); stopWinSound(); winSound = window.WinSound.play(c, out, WIN_GAIN); } catch (e) { /* no audio */ }
    },
  };
  // the tea trolley's sounds (win show): they play through their own little bus, so a skip or a new puzzle hushes them at once
  let showBus = null;
  function showSfx(level, fn) {
    if (!soundOn) return;
    try { const c = ctx(); labRoom(c, out); if (!showBus) { showBus = c.createGain(); showBus.connect(out); } fn(labVoice(c, showBus, c.currentTime, level)); } catch (e) { /* no audio */ }
  }
  function stopShowSfx() {
    const b = showBus; showBus = null;
    if (!b) return;
    try { b.gain.setTargetAtTime(0.0001, b.context.currentTime, 0.02); setTimeout(() => { try { b.disconnect(); } catch (e) { /* gone */ } }, 250); } catch (e) { /* no audio */ }
  }
  const trolleySfx = {
    // Long Pour: a soft trickle whose ring climbs as the cup fills
    pour: (sec) => showSfx(LAB(5), (v) => pour(v, 0, sec, 0.085, 600, 1750)),
    // Last Drop: one small plip
    drip: () => buzz("light") || showSfx(LAB(5), (v) => { v.tone({ f: 880, to: 1560, glide: 0.05, dur: 0.11, vol: 0.09, attack: 0.002, lp: 4000 }); touch(v, 0, 0.02, 4200); }),
    // Bump: Rosie's stand sets her back down on the trolley: a soft wooden bump, and the china gives a tiny rattle
    land: () => showSfx(LAB(2.7), (v) => {
      v.tone({ f: 230, to: 140, glide: 0.07, dur: 0.16, vol: 0.13, attack: 0.003 });
      v.noise({ filter: "lowpass", f: 800, dur: 0.06, vol: 0.09, attack: 0.002 });
      clink(v, 0.05, 1980, 0.018, 0.2, 0.6); clink(v, 0.12, 2350, 0.014, 0.2, 0.5);
    }),
    // Phew: two soft cup notes going up
    phew: () => showSfx(LAB(2), (v) => { clink(v, 0, 1320, 0.03, 0.2, 0.7); clink(v, 0.11, 1760, 0.028, 0.2, 0.9); }),
  };
  // the win sound's handle, so a new puzzle, the picker or turning sound off can stop it
  const WIN_GAIN = 0.33;
  let winSound = null;
  function stopWinSound() { if (winSound) { winSound.stop(); winSound = null; } }
  function drawSoundBtn() {
    $("soundIco").innerHTML = soundOn ? ICON.sound : ICON.mute;
    $("soundBtn").setAttribute("aria-checked", String(soundOn));
  }

  /* ---------------- toast ---------------- */
  let toastT = null;
  function toast(msg, ms, rosie) {
    const t = $("toast");
    t.textContent = msg;
    if (rosie) t.insertAdjacentHTML("afterbegin", `<span class="hint-rosie" aria-hidden="true">${window.ART.owl("think")}</span>`);
    t.classList.toggle("with-rosie", !!rosie); t.classList.add("show");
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
  // a damaged save never stops the game: a puzzle's saved state, made whole (null if there's nothing usable)
  function cleanState(st) {
    if (!st || typeof st !== "object") return null;
    if (!st.L || typeof st.L !== "object") st.L = {};
    if (!Array.isArray(st.rv)) st.rv = [];
    if (!Array.isArray(st.w)) st.w = [];
    if (!Number.isFinite(st.t)) st.t = 0;
    return st;
  }
  function getState(pid) { const all = loadAll(); return cleanState(all[pid]) || freshState(); }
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
    stopShow(); stopWinSound();
    if (M) persist();
    const cameBack = !!M;
    M = null; timerStart = 0;
    $("play").hidden = true; $("picker").hidden = false; $("backBtn").hidden = true; $("helpBtn").hidden = false; $("arcadeBtn").hidden = false;
    document.body.classList.remove("playing", "kb-scroll");
    drawPicker();
    window.scrollTo(0, 0);
    if (cameBack) showNextUp();
    if (window.TeaRoom) TeaRoom.draw();   // glow-up 7: the tea room behind the page
  }
  function drawPicker() {
    const all = loadAll();
    $("puzzleList").innerHTML = MODELS.map((m, idx) => {
      const st = cleanState(all[m.raw.id]);
      const filled = st ? m.whites.filter((i) => st.L[i]).length : 0;
      const pct = st && st.done ? 100 : Math.round((filled / m.whites.length) * 100);
      const state = st && st.done ? `Solved <span class="ib">${ICON.check}</span>` : filled ? "Carry on" : "";
      const lv = m.raw.level.toLowerCase().replace(/[^a-z]/g, "").replace("medium", "medium").replace("mediumplus", "mediumplus");
      const lvClass = m.raw.level.includes("+") ? "lv-mediumplus" : lv === "gentle" ? "lv-gentle" : "lv-medium";
      return `<button class="pz-card${st && st.done ? " pz-done" : ""}" data-i="${idx}">
        <span class="pz-num">Puzzle ${idx + 1}</span>
        <span class="pz-title">${m.raw.title}</span>
        <span class="pz-meta"><span class="pz-level ${lvClass}">${m.raw.level}</span>${m.R}×${m.C} · ${m.entries.length} clues</span>
        <span class="pz-bar"><i style="width:${pct}%"></i></span>
        ${state ? `<span class="pz-state">${state}</span>` : ""}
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
      const m = MODELS[i], st = cleanState(all[m.raw.id]);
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
    stopShow(); stopWinSound();
    M = MODELS[idx];
    S = getState(M.raw.id);
    S.L = S.L || {}; S.rv = S.rv || []; S.w = S.w || [];
    for (const k in hintLevel) delete hintLevel[k];
    $("picker").hidden = true; $("play").hidden = false; $("backBtn").hidden = false; $("helpBtn").hidden = false; $("arcadeBtn").hidden = false;
    document.body.classList.add("playing");
    buildGrid(); buildLists();
    // start at the first unsolved clue
    const first = M.entries.find((e) => !isSolved(e)) || M.entries[0];
    dir = first.d; cur = first.cells.find((i) => !S.L[i]) ?? first.cells[0];
    timerStart = S.done ? 0 : Date.now();
    document.body.classList.remove("kb-scroll");
    layout(); render();
    window.scrollTo(0, 0); fit();
    if (S.done) setHint(`Solved! Tap any clue and press <b class="ib">${ICON.pot} Explain</b> to see how it works.`, true);
  }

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
      $("clueText").innerHTML = clueHTML(e, hinted(e, "def")) + ` <span class="enum">(${e.enum})</span>`;
    }
    // lists
    document.querySelectorAll(".list-col li").forEach((li) => {
      const x = M.entries.find((y) => y.key === li.dataset.k);
      li.classList.toggle("on", e && li.dataset.k === e.key);
      li.classList.toggle("cross", !!cross && li.dataset.k === cross.key);
      li.classList.toggle("done", isSolved(x));
    });
    $("explainBtn").disabled = !(e && isSolved(e));
  }
  function clueHTML(e, showDef) {
    const t = esc(e.text);
    if (!showDef) return t;
    return underlineDefs(t, e);
  }
  function underlineDefs(t, e) {
    const defs = [e.def, e.def2].filter(Boolean);
    let out = t;
    for (const d of defs) {
      const low = out.toLowerCase(), dl = esc(d).toLowerCase();
      // the definition is at the very start or the very end (house rule), so try both ends
      if (low.startsWith(dl)) out = `<u>${out.slice(0, dl.length)}</u>${out.slice(dl.length)}`;
      else {
        const k = low.lastIndexOf(dl);
        if (k >= 0) out = `${out.slice(0, k)}<u>${out.slice(k, k + dl.length)}</u>${out.slice(k + dl.length)}`;
      }
    }
    return out;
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
    sfx.pick();
    select(i);
  });
  function goEntry(e, toEmpty) {
    const i = toEmpty ? (e.cells.find((x) => !S.L[x]) ?? e.cells[0]) : e.cells[0];
    select(i, e.d);
  }
  document.querySelectorAll(".list-col ol").forEach((ol) => ol.addEventListener("click", (ev) => {
    const li = ev.target.closest("li");
    if (!li) return;
    sfx.pick();
    goEntry(M.entries.find((x) => x.key === li.dataset.k), true);
  }));
  function stepClue(delta) {
    const e = curEntry();
    const order = [...M.entries.filter((x) => x.d === "A"), ...M.entries.filter((x) => x.d === "D")];
    const k = order.indexOf(e);
    goEntry(order[(k + delta + order.length) % order.length], true);
  }
  $("prevClue").addEventListener("click", () => { sfx.pick(); stepClue(-1); });
  $("nextClue").addEventListener("click", () => { sfx.pick(); stepClue(1); });
  $("clueNow").addEventListener("click", () => {
    if (entryOf(cur, "A") && entryOf(cur, "D")) { dir = dir === "A" ? "D" : "A"; sfx.pick(); select(cur); }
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
    // move to the next square of this word
    const k = e.cells.indexOf(cur);
    if (k < e.cells.length - 1) cur = e.cells[k + 1];
    const nowSolved = isSolved(e) && !wasSolved;
    const crossNow = cross && !crossWas && isSolved(cross);
    if (allSolved()) { render(); return win(); }
    if (nowSolved || crossNow) {
      sfx.word();
      const which = nowSolved ? e : cross;
      // finished this word correctly: hop to the next unsolved clue (same direction first, then wrap to the other)
      const next = nowSolved && nextUnsolved(e);
      if (next) goEntry(next, true);
      solvedNote(`<b>${which.n} ${which.d === "A" ? "Across" : "Down"}</b> solved!`);
    } else sfx.type();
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
    buzz("light"); sfx.select(); render(); persist();   // a letter cleared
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
      else if (k === "dir") { if (entryOf(cur, "A") && entryOf(cur, "D")) { dir = dir === "A" ? "D" : "A"; sfx.pick(); select(cur); } }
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
    else if (bad.length) { sfx.wrong(); toast(bad.length === 1 ? "One letter needs another look." : `${bad.length} letters need another look.`); }
    else { sfx.good(); toast(filled.length === cells.length ? "All correct!" : "All good so far!"); }
    render(); persist();
  });
  function doReveal(what) {
    if (S.done) return;
    const cells = scope(what);
    const rv = new Set(S.rv);
    cells.forEach((i) => { if (S.L[i] !== M.sol[i]) { S.L[i] = M.sol[i]; rv.add(i); } });
    S.rv = [...rv]; S.w = S.w.filter((i) => !cells.includes(i)); S.started = true;
    sfx.reveal();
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
      setHint(`${msg} Tap <b class="ib">${ICON.pot} Explain</b> to see how it works.`);
    } else setHint(msg, true);
  }

  const SIG_WORDS = {
    ana: "an anagram signal: rearrange the letters next to it",
    hid: "a hidden-word signal: the answer is sitting inside the words next to it",
    rev: "a reversal signal: read a piece backwards",
    ins: "a container signal: one piece goes inside another",
    out: "a container signal: one piece goes around another",
    dfirst: "a deletion signal: take away the first letter",
    dlast: "a deletion signal: take away the last letter",
    dmid: "a deletion signal: take away the middle letter",
    delw: "a deletion signal: take something out",
    first: "a letter-pick signal: take the first letter",
    firsts: "a letter-pick signal: take the first letters",
    last: "a letter-pick signal: take the last letter",
    mid: "a letter-pick signal: take the middle letter",
    snd: "a sounds-like signal",
  };
  function defText(e) { return `The definition is underlined: <b>“${esc(e.def)}”</b>${e.def2 ? ` and <b>“${esc(e.def2)}”</b>` : ""}.`; }
  function hintText(e) {
    const parts = [];
    if (hinted(e, "def")) parts.push(defText(e));
    if (hinted(e, "type")) parts.push(typeText(e));
    return parts.length ? rosieSays(parts.join(" ")) : "";
  }
  // a hint comes with a little thinking Rosie beside it
  const rosieSays = (html) => `<span class="hint-rosie" aria-hidden="true">${window.ART.owl("think")}</span>` + html;
  function typeText(e) {
    if (e.type === "Double definition") return `It's a <b>double definition</b>: two meanings side by side, with no signal word.`;
    const sig = (e.sig || []).map(([w, op]) => `<b>“${esc(w)}”</b> is ${SIG_WORDS[op] || "a signal word"}`);
    return `It's a <b>${e.type.toLowerCase()}</b>.` + (sig.length ? " " + sig.join("; ") + "." : " No signal word: just join the pieces.");
  }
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
      setHint(rosieSays("<b>This letter isn't quite right.</b> Try another one here."));
      persist();
      return;
    }
    if (k === "letter") {
      if (S.L[cur] === M.sol[cur]) { setHint("That square is already right! Pick an empty or wrong square."); return; }
      return doReveal("letter");
    }
    if (isSolved(e)) { setHint(`Already solved! <b class="ib">${ICON.pot} Explain</b> shows how it works.`); return; }
    hintLevel[e.key] = Object.assign(hintLevel[e.key] || {}, { [k]: true });
    sfx.hint();
    render(); setHint(rosieSays(k === "def" ? defText(e) : typeText(e)));
  });
  function setHint(html, quiet) {
    $("hintLine").innerHTML = html;
    // phones hide the hint line to make room for the keys, so the hint pops up as a toast instead
    if (!quiet && document.body.classList.contains("has-kb") && !ROW() && !document.querySelector(".sheet-back:not([hidden])")) toastHTML(html);
  }
  function toastHTML(html) { const d = document.createElement("div"); d.innerHTML = html; const r = d.querySelector(".hint-rosie"); if (r) r.remove(); toast(d.textContent, 3200, !!r); }
  const TIPS = [
    "The definition is always at the very start or the very end of the clue.",
    "Signal words belong to one clue type only: “mixed up” always means an anagram.",
    "Small words like “point” or “love” are often single letters: E, or O.",
    "Tap the same square twice to switch between Across and Down.",
    "Hint can show the definition, name the clue type, or reveal one square.",
  ];
  function showClueHint() {
    const e = curEntry();
    if (!e) return;
    if (hintLevel[e.key]) $("hintLine").innerHTML = hintText(e);
    else if (isSolved(e)) $("hintLine").innerHTML = `Solved <span class="ib">${ICON.check}</span>`;
    else $("hintLine").textContent = TIPS[(e.n + (e.d === "D" ? 2 : 0)) % TIPS.length];
  }

  // ⟦ ⟧ mark the letters a step points at (a hidden word, picked letters): shown with a soft highlight
  function hlMarks(html) { return html.replace(/⟦/g, '<mark class="hl">').replace(/⟧/g, "</mark>"); }
  function markClue(e) {
    let t = e.text;
    for (const [a, b] of [...(e.hl || [])].sort((x, y) => y[0] - x[0])) t = t.slice(0, a) + "⟦" + t.slice(a, b) + "⟧" + t.slice(b);
    return t;
  }
  function openExplain(e) {
    if (!e || !isSolved(e)) return;
    $("exOwl").innerHTML = window.ART.owl("think");
    $("exKicker").textContent = `${e.n} ${e.d === "A" ? "Across" : "Down"}`;
    $("exTitle").textContent = e.answer;
    $("exClue").innerHTML = hlMarks(underlineDefs(esc(markClue(e)), e)) + ` (${e.enum})`;
    $("exType").innerHTML = `<span>${esc(e.type)}</span>`;
    const steps = [`The definition is <u>${esc(e.def)}</u>${e.def2 ? ` and also <u>${esc(e.def2)}</u>` : ""}${e.type === "Double definition" ? "" : ", at the " + (e.text.toLowerCase().startsWith(e.def.toLowerCase()) ? "start" : "end") + " of the clue"}.`]
      .concat(e.steps.map((t) => hlMarks(esc(t))));
    const links = (e.links || []).filter((w) => !["a", "the", "an"].includes(w));
    if (links.length) steps.push(`${links.map((w) => `“${esc(w)}”`).join(", ")} ${links.length > 1 ? "are" : "is"} just a link, gluing the sentence together.`);
    $("exSteps").innerHTML = steps.map((s) => `<li>${s.replace(/“([^”]*)”/g, "“<b>$1</b>”")}</li>`).join("");
    $("exNote").hidden = !e.note;
    $("exNote").innerHTML = e.note ? `<span class="ib">${ICON.bulb}</span> ${esc(e.note)}` : "";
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
    if (ev.target === bk && bk.id !== "winBack") closeSheet(bk.id);
  }));
  document.addEventListener("keydown", (ev) => {
    if (ev.key !== "Escape") return;
    const open = [...document.querySelectorAll(".sheet-back:not([hidden])")].pop();
    if (open) closeSheet(open.id);
  });

  // how to play, with a little LISTEN → SILENT demo
  let demoTimer = null;
  function runDemo() {
    const box = $("demoTiles");
    const from = "LISTEN", to = [2, 1, 0, 5, 3, 4]; // where each letter of LISTEN sits in SILENT
    box.innerHTML = [...from].map((ch, i) => `<b style="left:${i * 44}px">${ch}</b>`).join("");
    box.classList.remove("done");
    const tiles = [...box.children];
    let mixed = false;
    clearInterval(demoTimer);
    const flip = () => {
      mixed = !mixed;
      tiles.forEach((t, i) => { t.style.left = `${(mixed ? to[i] : i) * 44}px`; });
      box.classList.toggle("done", mixed);
    };
    if (reduced) { flip(); return; }
    setTimeout(flip, 900);
    demoTimer = setInterval(flip, 2600);
  }
  function openHelp() { runDemo(); openSheet("helpBack"); $("helpBack").querySelector(".sheet").scrollTop = 0; }
  $("helpBtn").addEventListener("click", openHelp);
  // a tap anywhere, on the card or around it, closes How to play
  $("helpBack").addEventListener("click", () => { clearInterval(demoTimer); closeSheet("helpBack"); localStorage.setItem(HELP_KEY, "1"); });
  ["helpX", "helpOk"].forEach((id) => $(id).addEventListener("click", () => { clearInterval(demoTimer); closeSheet("helpBack"); localStorage.setItem(HELP_KEY, "1"); }));

  // house rules, built from STYLE.md's own lists (via tools/check.py)
  const RULES = [
    ["Anagram", "Rearrange the letters of the words next to the signal.", ["anagram"]],
    ["Hidden word", "The answer is sitting inside the clue, across two or more words.", ["hidden"]],
    ["Charade", "Small pieces joined end to end, like CAR + PET = CARPET.", []],
    ["Container", "One piece goes inside (or around) another.", ["container_in", "container_out"]],
    ["Reversal", "Read a piece backwards. Up, rising and lifted only in Down clues.", ["reversal", "reversal_down"]],
    ["Deletion", "Take a letter or a piece away.", ["delete_first", "delete_last", "delete_middle", "delete_named"]],
    ["Letter picks", "Take the first, last or middle letter of a word.", ["first_letter", "last_letter", "middle_letter"]],
    ["Homophone", "The answer sounds like another word.", ["homophone"]],
    ["Double definition", "Two different meanings side by side. No signal word.", []],
  ];
  function openRules() {
    const words = (keys) => keys.flatMap((k) => HOUSE.ind[k] || []);
    const why = HOUSE.why || {};
    const abbr = Object.entries(HOUSE.abbr).map(([w, l]) => `<span>${esc(w)} → <b>${l.join(", ")}</b>${why[w] ? `<small>${esc(why[w])}</small>` : ""}</span>`).join("");
    $("rulesBody").innerHTML = RULES.map(([name, what, keys]) => `<div class="rule-type"><h3>${name}</h3><p>${what}</p>${keys.length ? `<p class="rule-words">Signals: ${words(keys).map(esc).join(", ")}</p>` : ""}</div>`).join("")
      + `<div class="rule-type"><h3>Abbreviations</h3><p>These short swaps are the only ones used. Each one has a reason you can learn.</p><div class="abbr-grid">${abbr}</div></div>`
      + `<div class="rule-type"><h3>Always</h3><p>The definition is at the very start or the very end. Every other word is wordplay or a small link like “for” or “gives”. No obscure words.</p></div>`;
    openSheet("rulesBack");
  }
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
    sfx.win();
    $("grid").classList.add("won");
    render();
    const idx = MODELS.indexOf(M);
    const m = Math.floor(S.t / 60), s = S.t % 60;
    const rv = S.rv.length;
    $("winOwl").innerHTML = `<svg viewBox="-30 -36 60 60" aria-hidden="true">${window.ART.cupInner(true)}</svg>`;   // a steaming teacup: friends stay off the win cards
    $("winTitle").textContent = "Pot finished!";
    $("winText").textContent = `You solved “${M.raw.title}” in ${m ? `${m} min ` : ""}${s} sec` + (rv ? `, with ${rv} revealed letter${rv === 1 ? "" : "s"}.` : ", all by yourself!");
    $("winNext").textContent = "Next puzzle";
    $("winAllDone").hidden = !MODELS.every((m) => puzzleDone(m));
    setHint(`Solved! Tap any clue and press <b class="ib">${ICON.pot} Explain</b> to see how it works.`, true);
    $("toast").classList.remove("show");
    // the finished answers shine softly word by word in clue order (Across, then Down): a light warm tint
    // eases along each word's squares (js/wordshine.js, the same shine as Comfy Clues) while its clue ticks
    // off in the list, and the tea trolley rolls in. The card waits for the steam curl (about 5 s); a tap or key
    // during the show brings it at once. Reduced motion: no show, the card at once.
    stopShow();
    // the tea trolley (js/teatrolley.js) plays under it all; the card waits for the steam curl, and the trolley
    // rolls off behind it. A skip (or a new puzzle) clears the trolley at once.
    // the card's success buzz: at once, unless Rosie is about to bump down behind the card (the card comes 0.1 s
    // before her landing): then the thud comes first and the success a quarter of a second after it
    let trolleyT0 = 0;
    const showCard = (keepTrolley) => {
      stopShow(keepTrolley === true); openSheet("winBack"); winOverBoard();
      const toLand = keepTrolley === true && trolleyT0 ? window.TeaTrolley.BEATS.land - (performance.now() - trolleyT0) : -1;
      buzz("success", toLand > -250 && toLand < 400 ? (toLand + 250) / 1000 : 0);
    };
    if (reduced) { winTimers.push(setTimeout(showCard, 100)); return; }
    const order = [...M.entries.filter((x) => x.d === "A"), ...M.entries.filter((x) => x.d === "D")];
    const cellsEl = {};
    $("grid").querySelectorAll(".cell[data-i]").forEach((el) => { cellsEl[el.dataset.i] = el; });
    trolleyT0 = performance.now();
    window.TeaTrolley.run({ onLand: () => buzz("medium") || trolleySfx.land() });   // Rosie bumps back down onto the trolley and the cookies jump
    { const B = window.TeaTrolley.BEATS;
      winTimers.push(setTimeout(() => trolleySfx.pour(B.pourLen / 1000), B.pour), setTimeout(trolleySfx.drip, B.drip), setTimeout(trolleySfx.phew, B.phew)); }
    $("lists").classList.add("ticking");
    const words = order.map((e) => ({ cells: e.cells.map((i) => cellsEl[i]), clue: document.querySelector(`.list-col li[data-k="${e.key}"]`) }));
    const sh = window.WordShine.run(words, {
      start: 400, cap: 1500,
      onBeat: (g, group) => { group.forEach((w) => { if (w.clue) w.clue.classList.add("lit"); }); },
    });
    winTimers.push(setTimeout(() => showCard(true), Math.max(2000, sh.end, window.TeaTrolley.CARD_AT)));
    armSkip(showCard);
  }
  // Tap-to-skip: a tap or key anywhere during the show calls onSkip, and the click that follows the tap
  // is swallowed so it can't land on the card. Stops listening when the card shows or a puzzle opens.
  // stopShow ends the shine (every clue keeps its tick) and stops the skip listener.
  let winTimers = [], winSkipOff = null;
  function stopShow(keepTrolley) {
    winTimers.forEach(clearTimeout); winTimers = [];
    if (!keepTrolley) { window.TeaTrolley.stop(); stopShowSfx(); }
    if (winSkipOff) winSkipOff();
    window.WordShine.stop();
    document.querySelectorAll(".list-col li.lit").forEach((el) => el.classList.remove("lit"));
    $("lists").classList.remove("ticking");
  }
  // The house 1.2 s grace: taps and keys in the first 1.2 s are ignored (the letter that finished the puzzle
  // never skips the show), then the "Tap to skip" chip shows.
  function armSkip(onSkip) {
    const GRACE = 1200, t0 = performance.now();
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip";
    chip.hidden = true; document.body.appendChild(chip);
    const chipT = setTimeout(() => { chip.hidden = false; }, GRACE);
    const eat = (e) => { e.stopPropagation(); e.preventDefault(); };
    const go = (e) => {
      if (e.type === "keydown" && ["Shift", "Control", "Alt", "Meta"].includes(e.key)) return;
      if (performance.now() - t0 < GRACE) return;
      off(); e.preventDefault(); e.stopPropagation();
      if (e.type === "pointerdown") {
        addEventListener("click", eat, { capture: true, once: true });
        setTimeout(() => removeEventListener("click", eat, true), 600);
      }
      onSkip();
    };
    const off = () => { removeEventListener("pointerdown", go, true); removeEventListener("keydown", go, true); clearTimeout(chipT); chip.remove(); winSkipOff = null; };
    addEventListener("pointerdown", go, true); addEventListener("keydown", go, true);
    winSkipOff = off;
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
  // (the same fix as Comfy Clues) With the on-screen keys the play area is one screen tall. Where even the smallest
  // squares can't fit above the keys (a phone turned sideways), the keys used to cover the grid and the tools: there
  // the page scrolls instead (body.kb-scroll), with the title scrolled away.
  const ROW = () => matchMedia("(min-width: 900px) and (orientation: landscape)").matches;   // board left, lists right
  const PAD = () => innerWidth >= 700 && innerHeight >= 700;                                   // an iPad screen, either way up
  const sideways = () => innerHeight <= 500 && innerWidth > innerHeight && innerWidth < 900 && document.body.classList.contains("has-kb");
  function fit() {
    const b = document.body;
    if (!M || !b.classList.contains("has-kb") || ROW()) { b.classList.remove("kb-scroll"); return; }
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
    const kbOn = document.body.classList.contains("has-kb"), pad = PAD();
    const kbH = kbOn ? (pad ? ($("keyboard").offsetHeight || 200) : 175) : 0;   // iPad: the keys as they are drawn
    if (ROW()) {
      w = Math.min(pad ? 640 : 560, vw - (pad ? Math.min(460, vw * 0.38) : 400) - 24 - 48);
      h = pad && kbOn ? vh - head - 58 - 50 - 12 - 16 - 30 : vh - head - 52 - 44 - 22 - 70 - kbH;   // iPad: the keys sit beside the board, under the lists
    } else if (sideways()) {
      // a phone turned sideways: the page scrolls (see fit()), and the board fits between the clue bar and the short keys
      w = Math.min(vw - 32, 640);
      h = vh - 52 - 128 - 16;
    } else {
      w = Math.min(vw - 32, pad ? 760 : 640);
      const kb = kbOn ? (pad ? kbH : vw <= 420 ? 160 : 175) : 0;
      h = vh - head - 52 - 44 - kb - 40 - (vw >= 600 ? 200 : 120);
      if (!kb) h = Math.max(h, w);
    }
    const size = Math.max(18, Math.min(pad ? 72 : 58, Math.floor(Math.min(w / M.C, h / M.R))));   // 18: the tools still clear the keys on a small phone
    document.documentElement.style.setProperty("--cell", size + "px");
    if (window.TeaRoom) TeaRoom.draw();
  }
  addEventListener("resize", () => { layout(); fit(); });

  /* ---------------- start ---------------- */
  $("helloOwl").innerHTML = window.ART.owl("cup");
  // the header's one gentle ornament: a teacup with steam rising off it
  $("plateCup").innerHTML = `<svg viewBox="-30 -38 60 60" aria-hidden="true">
      <g class="steam"><path class="s1" d="M-9,-20 c-4,-5 4,-8 0,-12"/><path class="s2" d="M1,-20 c-4,-5 4,-8 0,-12"/><path class="s3" d="M11,-20 c-4,-5 4,-8 0,-12"/></g>
      ${window.ART.cupInner(false)}</svg>`;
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
    if (soundOn) { wakeAudio(); sfx.select(); } else { stopWinSound(); stopShowSfx(); }
  });
  addEventListener("pagehide", persist);
  document.addEventListener("visibilitychange", () => { if (document.hidden) persist(); else if (M && !S.done) timerStart = Date.now(); });
  drawSoundBtn();
  buildKeyboard();
  // for the test robot, on this computer only: fill in the answer so the win show plays
  if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) window.__cryptic = { solveIt() { if (!M || S.done) return false; Object.keys(M.sol).forEach((i) => { if (M.sol[i]) S.L[i] = M.sol[i]; }); S.started = true; if (allSolved()) { render(); win(); return true; } return false; } };

  layout();
  showPicker();
  if (!localStorage.getItem(HELP_KEY)) openHelp();
  if (window.HOUSE_ICONS) document.documentElement.style.setProperty("--tick", `url("${HOUSE_ICONS.url("check", 32)}")`);   // the done ticks in the lists and menus
  if (window.HOUSE_KIT && HOUSE_KIT.tapSound) HOUSE_KIT.tapSound(() => sfx.select());   // the soft tap on buttons that made no sound
})();
