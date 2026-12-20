(() => {
  "use strict";

  // a x b cells: the long side runs across on wide screens and down on phones.
  const DIFFS = {
    easy:   { name: "Window Box", a: 8,  b: 8, moles: 10 },
    medium: { name: "Backyard",   a: 12, b: 8, moles: 17 },
    hard:   { name: "Allotment",  a: 18, b: 8, moles: 30 },
  };
  const ORDER = ["easy", "medium", "hard"];
  const KEY = "carrot-patch-v1";
  const LONG_PRESS = 380;
  const params = new URLSearchParams(location.search);
  const DEMO = params.has("demo");

  const $ = (id) => document.getElementById(id);
  const boardEl = $("board"), wrap = $("wrap"), bunnyEl = $("bunny");

  // ---------- saved stuff ----------
  function load() {
    const base = { best: {}, diff: "easy", muted: false };
    try { return Object.assign(base, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { return base; }
  }
  const save = load();
  if (!DIFFS[save.diff]) save.diff = "easy";
  function persist() { if (!DEMO) try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* private mode */ } }

  // ---------- random ----------
  let rand = Math.random;
  function seeded(s) {
    return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  // ---------- sound ----------
  let ac = null, out = null;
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
  const VOLUME = 0.5566;
  function tone(f, dur = 0.08, type = "sine", vol = 0.07, slide = 0, delay = 0) {
    if (save.muted) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (!out) { out = ac.createGain(); out.gain.value = VOLUME; outChain(ac, out); }
      const t0 = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t0);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
      g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g).connect(out); o.start(t0); o.stop(t0 + dur + 0.02);
    } catch (e) { /* no audio */ }
  }
  // Phones pause audio when you leave the page, and iPhones sometimes leave it "running" but silent.
  // Audio may only (re)start inside a real tap or key press (touchend, click, keydown; pointerdown
  // and swipes don't count), so once the page has been hidden or reshown, the next real tap builds a
  // fresh audio context (with its master volume and the rest) and plays a silent blip to unlock it.
  // A context made in the last second is only resumed, so touchend + click don't build two.
  let audioStale = false;
  document.addEventListener("visibilitychange", () => { audioStale = true; });
  window.addEventListener("pageshow", () => { audioStale = true; });
  const stuckAudio = (c) => !!c && (audioStale || c.state !== "running") && performance.now() - (c.__born || 0) > 1000;
  function unlockBlip(c) {
    c.__born = performance.now(); audioStale = false;
    const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource();
    s.buffer = b; s.connect(c.destination); s.start(0);
  }
  function wakeAudio() {
    if (save.muted) return;
    try {
      if (ac && !stuckAudio(ac)) { audioStale = false; return; }
      if (ac) { ac.close().catch(() => {}); }
      ac = new (window.AudioContext || window.webkitAudioContext)();
      out = ac.createGain(); out.gain.value = VOLUME; outChain(ac, out);
      unlockBlip(ac);
      if (ac.state !== "running") ac.resume().catch(() => {});
    } catch (e) { /* no audio */ }
  }
  ["touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, wakeAudio, { capture: true, passive: true }));
  const sfx = {
    dig: (n) => tone(420 + Math.min(n, 30) * 6, 0.08, "triangle", 0.07, 260),
    sign: () => { tone(760, 0.05, "sine", 0.06); tone(1020, 0.06, "sine", 0.05, 0, 0.05); },
    unsign: () => tone(600, 0.06, "sine", 0.05, 420),
    win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, "triangle", 0.07, 0, i * 0.11)),
    lose: () => { tone(330, 0.25, "triangle", 0.08, 150); tone(200, 0.3, "sine", 0.06, 120, 0.18); },
  };

  // ---------- state ----------
  let st = null, timerId = 0;
  const CLOCK = `<svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="16" r="10" fill="#fff6e8" stroke="#c99560" stroke-width="2.4"/><path d="M15 10v6l4 2.5" stroke="#8a5a33" stroke-width="2.2" fill="none" stroke-linecap="round"/><rect x="12" y="3" width="6" height="3.4" rx="1.5" fill="#c99560"/></svg>`;

  function neighbours(i) {
    const { cols, rows } = st, r = (i / cols) | 0, c = i % cols, out = [];
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const rr = r + dr, cc = c + dc;
      if (rr >= 0 && rr < rows && cc >= 0 && cc < cols) out.push(rr * cols + cc);
    }
    return out;
  }

  function isPortrait() { return window.innerWidth < 640 || window.innerWidth < window.innerHeight; }

  function newGame(diff) {
    diff = diff || save.diff;
    save.diff = diff; persist();
    const d = DIFFS[diff], tall = isPortrait();
    const cols = tall ? d.b : d.a, rows = tall ? d.a : d.b, n = cols * rows;
    st = { diff, cols, rows, n, total: d.moles, mole: new Uint8Array(n), adj: new Uint8Array(n),
      open: new Uint8Array(n), flag: new Uint8Array(n), placed: false, over: false, won: false, last: {}, opened: 0, flags: 0, start: 0, end: 0 };
    clearInterval(timerId);
    build();
    layout();
    hideRibbon();
    bunnyEl.classList.remove("sad", "hop");
    document.getElementById("app").classList.remove("won");
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.dataset.diff === diff));
    $("best").parentElement.classList.remove("new-best");
    updateStatus();
  }

  function build() {
    const frag = document.createDocumentFragment();
    st.cells = [];
    boardEl.style.gridTemplateColumns = `repeat(${st.cols}, var(--cell))`;
    for (let i = 0; i < st.n; i++) {
      const r = (i / st.cols) | 0, c = i % st.cols;
      const b = document.createElement("button");
      const h = ((i * 2654435761) >>> 0) % 7;
      b.className = "cell v" + (h % 4) + ((r + c) % 2 ? " alt" : "");
      b.dataset.i = i;
      b.setAttribute("aria-label", `Row ${r + 1}, column ${c + 1}: grass`);
      const t = document.createElement("span");
      t.className = "t";
      b.appendChild(t);
      frag.appendChild(b);
      st.cells.push(b);
    }
    boardEl.replaceChildren(frag);
  }

  function layout() {
    if (!st) return;
    const W = wrap.clientWidth - 8, H = wrap.clientHeight - 18;
    let s = Math.floor(Math.min(W / st.cols, H / st.rows));
    s = Math.max(44, Math.min(58, s));
    boardEl.style.setProperty("--cell", s + "px");
  }

  function placeMoles(safe) {
    const banned = new Set(neighbours(safe).concat(safe));
    const pool = [];
    for (let i = 0; i < st.n; i++) if (!banned.has(i)) pool.push(i);
    for (let k = pool.length - 1; k > 0; k--) { const j = Math.floor(rand() * (k + 1)); [pool[k], pool[j]] = [pool[j], pool[k]]; }
    pool.slice(0, st.total).forEach((i) => { st.mole[i] = 1; });
    for (let i = 0; i < st.n; i++) st.adj[i] = neighbours(i).reduce((a, j) => a + st.mole[j], 0);
    st.placed = true;
    st.start = performance.now();
    timerId = setInterval(updateTime, 100);
  }

  // ---------- actions ----------
  function dig(i) {
    if (st.over || st.open[i] || st.flag[i]) return;
    if (!st.placed) placeMoles(i);
    if (st.mole[i]) return lose(i);
    const queue = [[i, 0]];
    st.open[i] = 1;
    let count = 0;
    while (queue.length) {
      const [j, depth] = queue.shift();
      st.opened++; count++;
      paint(j, Math.min(depth * 28, 420));
      if (st.adj[j] === 0) for (const k of neighbours(j)) {
        if (!st.open[k] && !st.flag[k] && !st.mole[k]) { st.open[k] = 1; queue.push([k, depth + 1]); }
      }
    }
    sfx.dig(count);
    if (st.opened === st.n - st.total) win();
  }

  function chord(i) {
    if (st.over || !st.open[i] || !st.adj[i]) return;
    const nb = neighbours(i);
    const signed = nb.filter((j) => st.flag[j]).length;
    if (signed !== st.adj[i]) { nudge(i); return; }
    for (const j of nb) if (!st.open[j] && !st.flag[j]) { dig(j); if (st.over) return; }
  }

  function toggleSign(i) {
    if (st.over || st.open[i]) return;
    st.flag[i] ^= 1;
    st.flags += st.flag[i] ? 1 : -1;
    st.flag[i] ? sfx.sign() : sfx.unsign();
    if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) { /* ignore */ }
    paint(i);
    updateStatus();
  }

  // ---------- sleepy mole reactions (win board only) ----------
  const REACTS = ["stretch", "snore", "wiggle"];
  function bubble(b, text, cls) {
    const s = document.createElement("span");
    s.className = "bubble " + cls;
    s.textContent = text;
    b.appendChild(s);
    s.addEventListener("animationend", () => s.remove());
  }
  function react(i) {
    const b = st.cells[i], t = b.firstChild;
    let kind = Math.random() < 0.12 ? "peek" : REACTS[Math.floor(Math.random() * REACTS.length)];
    if (kind === st.last[i]) kind = kind === "peek" ? "wiggle" : REACTS[(REACTS.indexOf(kind) + 1) % REACTS.length];
    st.last[i] = kind;
    t.classList.remove("r-stretch", "r-snore", "r-wiggle", "r-peek");
    b.querySelectorAll(".bubble").forEach((s) => s.remove());
    void t.offsetWidth;
    t.classList.add("r-" + kind);
    if (kind === "stretch") { bubble(b, "yaaawn", "yawn"); tone(520, 0.45, "sine", 0.04, 300); }
    if (kind === "snore") { bubble(b, "z", "z1"); bubble(b, "z", "z2"); bubble(b, "Z", "z3");
      tone(150, 0.32, "triangle", 0.05, 115); tone(150, 0.32, "triangle", 0.04, 115, 0.55); }
    if (kind === "wiggle") { bubble(b, "\u2665", "heart"); tone(950, 0.05, "sine", 0.04); tone(1150, 0.06, "sine", 0.04, 0, 0.07); }
    if (kind === "peek") { bubble(b, "hi!", "hi"); tone(420, 0.14, "sine", 0.05, 880); tone(700, 0.12, "sine", 0.04, 330, 0.9); }
  }

  function act(i, wantSign) {
    if (st.over) { if (st.won && st.mole[i]) react(i); return; }
    if (st.open[i]) return chord(i);
    if (wantSign) return toggleSign(i);
    dig(i);
  }

  function nudge(i) {
    const c = st.cells[i];
    c.classList.remove("pop"); void c.offsetWidth; c.style.setProperty("--d", "0ms"); c.classList.add("pop");
  }

  // ---------- drawing ----------
  function paint(i, delay = -1) {
    const b = st.cells[i], t = b.firstChild, r = (i / st.cols) | 0, c = i % st.cols;
    const where = `Row ${r + 1}, column ${c + 1}: `;
    b.classList.toggle("flag", !!st.flag[i] && !st.open[i]);
    if (st.open[i]) {
      const n = st.adj[i];
      b.classList.add("open");
      b.classList.remove("flag");
      if (n) { t.className = "t n" + n; t.textContent = n; }
      else { t.className = "t"; t.innerHTML = ((i * 2654435761) >>> 0) % 5 === 0 ? ART.sprout : ""; }
      b.setAttribute("aria-label", where + (n ? `${n} mole${n > 1 ? "s" : ""} nearby` : "carrot, no moles nearby"));
      if (delay >= 0) { b.style.setProperty("--d", delay + "ms"); b.classList.add("pop"); }
    } else if (st.flag[i]) {
      t.innerHTML = ART.sign;
      b.setAttribute("aria-label", where + "shh sign");
    } else {
      t.innerHTML = "";
      b.setAttribute("aria-label", where + "grass");
    }
  }

  function fmt(ms) {
    const s = ms / 1000;
    if (s < 60) return s.toFixed(1);
    const m = Math.floor(s / 60), ss = Math.floor(s % 60);
    return `${m}:${String(ss).padStart(2, "0")}`;
  }
  function elapsed() { return !st.placed ? 0 : (st.end || performance.now()) - st.start; }
  function updateTime() { $("time").textContent = fmt(elapsed()); }
  function updateStatus() {
    $("moles-left").textContent = st.total - st.flags;
    const best = save.best[st.diff];
    $("best").textContent = best ? fmt(best) : "--";
    updateTime();
  }

  // ---------- endings ----------
  function stopClock() { clearInterval(timerId); st.end = performance.now(); updateTime(); }

  function lose(i) {
    st.over = true;
    stopClock();
    for (let j = 0; j < st.n; j++) {
      const b = st.cells[j], t = b.firstChild;
      if (st.mole[j] && !st.flag[j]) {
        b.classList.add(j === i ? "boom" : "mole");
        t.innerHTML = ART.mole(j === i);
      } else if (st.flag[j] && !st.mole[j]) b.classList.add("wrong");
    }
    boardEl.classList.remove("shake"); void boardEl.offsetWidth; boardEl.classList.add("shake");
    bunnyEl.classList.add("sad");
    sfx.lose();
    showRibbon("lose", "Oops! You woke a mole.", "It's a bit grumpy, but it'll nap again soon. Try another patch?", ART.mole(true));
  }

  function win() {
    st.over = true;
    st.won = true;
    document.getElementById("app").classList.add("won");
    stopClock();
    const time = st.end - st.start;
    for (let j = 0; j < st.n; j++) if (st.mole[j]) {
      if (!st.flag[j]) { st.flag[j] = 1; st.flags++; }
      st.cells[j].classList.remove("flag");
      st.cells[j].classList.add("mole");
      st.cells[j].firstChild.innerHTML = ART.mole(false);
    }
    const prev = save.best[st.diff];
    const isBest = !prev || time < prev;
    if (isBest) { save.best[st.diff] = Math.round(time); persist(); $("best").parentElement.classList.add("new-best"); }
    updateStatus();
    bunnyEl.classList.remove("hop"); void bunnyEl.offsetWidth; bunnyEl.classList.add("hop");
    sfx.win();
    confetti();
    const carrots = st.n - st.total;
    showRibbon("win", isBest ? "New best time!" : "Harvest complete!",
      `${carrots} carrots in ${fmt(time)}s, and every mole still snoozing.` + (!isBest ? ` Best: ${fmt(prev)}s.` : ""), ART.carrot());
  }

  function showRibbon(kind, title, msg, art) {
    const r = $("ribbon");
    r.className = "ribbon show " + kind;
    $("r-title").textContent = title;
    $("r-msg").textContent = msg;
    $("r-art").innerHTML = art;
    $("again").textContent = kind === "win" ? "Play again" : "Try again";
    const idx = ORDER.indexOf(st.diff);
    $("next").style.display = kind === "win" && idx < ORDER.length - 1 ? "" : "none";
  }
  function hideRibbon() { $("ribbon").className = "ribbon"; }

  function confetti() {
    const box = $("confetti");
    for (let k = 0; k < 18; k++) {
      const d = document.createElement("div");
      d.innerHTML = ART.carrot();
      d.style.left = Math.random() * 100 + "vw";
      d.style.animationDuration = 1.8 + Math.random() * 1.6 + "s";
      d.style.animationDelay = Math.random() * 0.6 + "s";
      d.style.setProperty("--r", (Math.random() * 720 - 360).toFixed(0) + "deg");
      box.appendChild(d);
      setTimeout(() => d.remove(), 4200);
    }
  }

  // ---------- input ----------
  let signMode = false;
  function setMode(sign) {
    signMode = sign;
    $("mode-dig").classList.toggle("active", !sign);
    $("mode-flag").classList.toggle("active", sign);
    $("mode-dig").setAttribute("aria-pressed", String(!sign));
    $("mode-flag").setAttribute("aria-pressed", String(sign));
  }

  let press = null; // { i, x, y, timer, fired, type }
  function cellFrom(e) { const b = e.target.closest(".cell"); return b ? +b.dataset.i : -1; }
  function endPress() {
    if (!press) return;
    clearTimeout(press.timer);
    st.cells[press.i] && st.cells[press.i].classList.remove("pressing");
    press = null;
  }

  boardEl.addEventListener("pointerdown", (e) => {
    const i = cellFrom(e);
    if (i < 0 || !st) return;
    endPress();
    if (e.pointerType === "mouse" && e.button !== 0) return; // right-click handled by contextmenu
    press = { i, x: e.clientX, y: e.clientY, fired: false, type: e.pointerType };
    st.cells[i].classList.add("pressing");
    if (!st.open[i] && !st.over) {
      press.timer = setTimeout(() => {
        if (!press) return;
        press.fired = true;
        st.cells[press.i].classList.remove("pressing");
        toggleSign(press.i);
      }, LONG_PRESS);
    }
  });
  boardEl.addEventListener("pointermove", (e) => {
    if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 10) endPress();
  });
  boardEl.addEventListener("pointerup", (e) => {
    if (!press) return;
    const p = press;
    endPress();
    if (p.fired) return;
    if (cellFrom(e) !== p.i) return;
    act(p.i, signMode);
  });
  boardEl.addEventListener("pointercancel", endPress);
  boardEl.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") endPress(); });
  let lastMouseContext = 0;
  boardEl.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    const i = cellFrom(e);
    if (i < 0) return;
    // Touch long-press also fires contextmenu; the long-press timer already handled that.
    if (press && press.type !== "mouse") return;
    if (e.pointerType && e.pointerType !== "mouse") return;
    if (performance.now() - lastMouseContext < 50) return;
    lastMouseContext = performance.now();
    if (st.over) { act(i); return; }
    if (st.open[i]) chord(i); else toggleSign(i);
  });
  // Keyboard: Enter/Space digs (click with detail 0), F or S plants a sign.
  boardEl.addEventListener("click", (e) => {
    if (e.detail !== 0) return;
    const i = cellFrom(e);
    if (i >= 0) act(i, signMode);
  });
  boardEl.addEventListener("keydown", (e) => {
    const i = cellFrom(e);
    if (i < 0) return;
    const k = e.key.toLowerCase();
    if (k === "f" || k === "s") { e.preventDefault(); if (st.open[i]) chord(i); else toggleSign(i); return; }
    const moves = { arrowup: -st.cols, arrowdown: st.cols, arrowleft: -1, arrowright: 1 };
    if (k in moves) {
      e.preventDefault();
      const j = i + moves[k];
      if (j < 0 || j >= st.n) return;
      if ((k === "arrowleft" || k === "arrowright") && ((j / st.cols) | 0) !== ((i / st.cols) | 0)) return;
      st.cells[j].focus();
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.target.closest && e.target.closest("dialog")) return;
    if (e.key === "Tab" && e.shiftKey) return;
    if (e.key.toLowerCase() === "n" && !e.ctrlKey && !e.metaKey && !e.altKey) newGame();
  });

  // ---------- buttons ----------
  document.querySelectorAll(".tab").forEach((t) => t.addEventListener("click", () => newGame(t.dataset.diff)));
  $("restart").addEventListener("click", () => newGame());
  $("again").addEventListener("click", () => newGame());
  $("next").addEventListener("click", () => newGame(ORDER[Math.min(ORDER.indexOf(st.diff) + 1, ORDER.length - 1)]));
  $("mode-dig").addEventListener("click", () => setMode(false));
  $("mode-flag").addEventListener("click", () => setMode(true));
  $("help").addEventListener("click", () => $("how").showModal());
  const soundBtn = $("sound");
  function drawSound() { soundBtn.innerHTML = ART.sound(!save.muted); }
  soundBtn.addEventListener("click", () => { save.muted = !save.muted; persist(); drawSound(); if (!save.muted) sfx.sign(); });
  bunnyEl.addEventListener("click", () => { bunnyEl.classList.remove("hop"); void bunnyEl.offsetWidth; bunnyEl.classList.add("hop"); tone(880, 0.08, "sine", 0.05, 1200); });
  bunnyEl.addEventListener("animationend", (e) => { if (e.animationName === "hop") bunnyEl.classList.remove("hop"); });

  let resizeT = 0;
  window.addEventListener("resize", () => { clearTimeout(resizeT); resizeT = setTimeout(layout, 80); });

  // ---------- start ----------
  bunnyEl.innerHTML = ART.bunny;
  $("mole-ico").innerHTML = ART.mole(false);
  $("clock-ico").innerHTML = CLOCK;
  $("dig-ico").innerHTML = ART.carrot();
  $("sign-ico").innerHTML = ART.sign;
  $("hint").textContent = matchMedia("(hover: hover)").matches
    ? "Click to dig. Right-click to plant a \u201cshh\u201d sign on a sleeping mole."
    : "Tap to dig. Long-press to plant a \u201cshh\u201d sign on a sleeping mole.";
  drawSound();

  if (DEMO) {
    // Screenshot mode: a game in progress with a few signs, no spoilers.
    rand = seeded(+params.get("demo") || 11);
    newGame(params.get("d") || "medium");
    dig(Math.floor(st.rows / 2) * st.cols + Math.floor(st.cols / 2));
    let signs = 0;
    for (let j = 0; j < st.n && signs < 3; j++) {
      if (st.mole[j] && neighbours(j).some((k) => st.open[k] && st.adj[k])) { toggleSign(j); signs++; }
    }
    st.start = performance.now() - 37400;
    updateTime();
  } else {
    newGame();
    if (!localStorage.getItem(KEY + "-seen")) {
      try { localStorage.setItem(KEY + "-seen", "1"); } catch (e) { /* ignore */ }
      $("how").showModal();
    }
  }
  window.CP_debug = { get state() { return st; }, dig, toggleSign, newGame };
})();
