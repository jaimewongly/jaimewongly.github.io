/* Cross sums (endless only): saving, the board, entering numbers and notes, the combination helper,
   hints, Check and the win. The puzzle maths is in engine.js; names and drawings in art.js. */
(function () {
  "use strict";
  const K = window.Kakuro, A = window.ART;
  const $ = (id) => document.getElementById(id);
  const store = {
    get(k, d) {
      let v;
      try { const raw = localStorage.getItem("kakuro." + k); v = raw ? JSON.parse(raw) : d; } catch (e) { return d; }
      // a damaged save comes back as the default, so it can't stop a game
      if (d && typeof d === "object" && (!v || typeof v !== "object" || Array.isArray(v) !== Array.isArray(d))) return d;
      return v;
    },
    set(k, v) { try { localStorage.setItem("kakuro." + k, JSON.stringify(v)); } catch (e) { /* full or blocked */ } },
    del(k) { try { localStorage.removeItem("kakuro." + k); } catch (e) { /* ignore */ } },
  };
  const DIFFS = [["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"]];
  const DNAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const SIZES = [6, 8, 10, 12];

  function fmt(s) {
    const m = Math.floor(s / 60), r = s % 60;
    if (m >= 60) return Math.floor(m / 60) + ":" + String(m % 60).padStart(2, "0") + ":" + String(r).padStart(2, "0");
    return m + ":" + String(r).padStart(2, "0");
  }
  const goodP = (p) => p && typeof p.text === "string" && p.text.length === p.n * p.n;
  // 2026-12-31: Hard puzzles made before the no-guessing maker could need a guess. A kept one that logic alone
  // can't finish is let go, unless she has started it (her save stays exactly as it was).
  const logicMemo = {};
  const logicOK = (p) => {
    if (p.gen === 2 || p.diff !== "hard") return true;
    if (!(p.text in logicMemo)) { try { logicMemo[p.text] = K.solve(K.parse(p.n, p.text), 3).status === "solved"; } catch (e) { logicMemo[p.text] = true; } }
    return logicMemo[p.text];
  };

  // ---------- making puzzles in the background ----------
  const pool = [], queue = [];
  // stale(): true once nobody wants this puzzle any more (a size you clicked past), so it's skipped
  function ask(msg, stale) { return new Promise((res) => { queue.push({ msg, res, stale }); pump(); }); }
  function pump() {
    while (queue.length) {
      let w = pool.find((x) => !x.busy);
      if (!w) {
        if (pool.length >= 2) return;
        try {
          w = new Worker("js/worker.js?v=20270101blockhintc");
          w.onmessage = (e) => { const j = w.job; w.busy = false; w.job = null; j.res(e.data.puzzle); pump(); };
          w.onerror = () => { const j = w.job; w.busy = false; w.job = null; if (j) setTimeout(() => j.res(makeHere(j.msg)), 0); };
          pool.push(w);
        } catch (e) {   // no workers (opened from a file): make it here
          const j = queue.shift();
          setTimeout(() => j.res(makeHere(j.msg)), 30);
          continue;
        }
      }
      const job = queue.shift();
      if (job.stale && job.stale()) { job.res(null); continue; }
      w.busy = true; w.job = job;
      w.postMessage(job.msg);
    }
  }
  function makeHere({ n, diff, seed }) {
    let g = null, s = seed >>> 0;
    const t0 = Date.now();   // the same time limits as worker.js
    for (let t = 0; !g && t < 60; t++, s = (s + 7919) >>> 0) { K.DBG.deadline = Date.now() + 6000; g = K.generate(n, diff, s, Date.now() - t0 > 12000); }
    return g;
  }

  // Endless (the only way to play since 2026-12-27): one ready puzzle is kept for each size and difficulty you use
  let eSize = store.get("eSize", 8), eDiff = store.get("eDiff", "medium");
  if (!SIZES.includes(eSize)) eSize = 8;
  if (!DNAME[eDiff]) eDiff = "medium";
  const eKey = (n, d) => n + "-" + d;
  const endlessAll = () => { const e = store.get("endless", {}); return e && typeof e === "object" ? e : {}; };
  const E = (k) => endlessAll()[k] || {};
  const setE = (k, v) => { const all = endlessAll(); all[k] = v; store.set("endless", all); };
  // endless only now (Jaime, 2026-12-27: no levels or daily in games that make their own puzzles): an old save's
  // levels, daily and mode are let go quietly. Endless puzzles, counts and best times stay, and "wins" keeps
  // every puzzle ever solved (levels and endless) for the arcade card.
  {
    let keys = [];
    try { keys = Object.keys(localStorage).filter((k) => /^kakuro\.(mode|done|daily|dailyPuzzle|save-level-.*|save-daily-.*)$/.test(k)); } catch (e) { /* blocked */ }
    const w = store.get("wins", null);
    if (typeof w !== "number" || !(w >= 0)) {
      const done = store.get("done", {});
      store.set("wins", Object.keys(done).length + Object.values(endlessAll()).reduce((a, e) => a + ((e && Number(e.n) > 0 && Number(e.n)) || 0), 0));
    }
    keys.forEach((k) => store.del(k.slice(7)));
  }
  const stashAll = () => store.get("stash", {}) || {};
  const stash = (k) => { const l = stashAll()[k]; return Array.isArray(l) ? l.filter((p) => goodP(p) && logicOK(p)) : []; };
  const setStash = (k, list) => { const s = stashAll(); s[k] = list; store.set("stash", s); };
  const making = {};
  let waitingFor = null;
  function fillStash(k) {
    if (making[k] || stash(k).length >= 1) return;
    const [n, d] = k.split("-");
    making[k] = true;
    ask({ n: +n, diff: d, seed: (Math.random() * 4294967296) >>> 0 }, () => k !== eKey(eSize, eDiff) && k !== waitingFor && !(cur && cur.ek === k)).then((p) => {
      making[k] = false;
      if (goodP(p)) setStash(k, stash(k).concat([p]));
      if (waitingFor === k && goodP(p)) { waitingFor = null; if (k === eKey(eSize, eDiff)) openEndless(k, true); }
      else if (waitingFor === k) fillStash(k);   // that try failed: keep waiting, and try again
    });
  }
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
  })("kakuro.tips", null);
  // (only the opening line of the tip is a how-to tip; the feedback in that line always shows)

  function openEndless(k, fresh) {
    const e = E(k);
    if (fresh && cur && cur.ek === k && !won && vals && vals.some((v) => v)) firstTips.done(cur.text);   // New leaves this one unfinished
    if (k !== waitingFor) waitingFor = null;
    const untouched = () => { const sv = store.get("save-endless-" + k, null); return !(sv && Array.isArray(sv.v) && sv.v.some((v) => v)); };
    if (fresh || !goodP(e.cur) || (!logicOK(e.cur) && untouched())) {
      const s = stash(k);
      if (!s.length) { waitingFor = k; showWaiting(); fillStash(k); return; }
      e.cur = s.shift(); setStash(k, s);
      store.del("save-endless-" + k);
      setE(k, e);
    }
    const [n, d] = k.split("-");
    start({ kind: "endless", key: "endless-" + k, ek: k, n: +n, diff: d, text: e.cur.text });
    fillStash(k);
  }

  // ---------- the top: the size and the difficulty, always there while she plays (like Little Constellations) ----------
  // (2026-12-30: there is no menu screen any more.) A tap keeps the puzzle she is on, just as it is, and opens the
  // other kind's own puzzle where she left it, or a fresh one; nothing is lost, so nothing needs asking.
  function syncTabs() {
    seg($("sizes"), SIZES.map((n) => [n, `${n} × ${n}`]), eSize, (v) => switchTo(+v, eDiff));
    seg($("diffs"), DIFFS, eDiff, (v) => switchTo(eSize, v));
  }
  function switchTo(n, d) {
    if (n === eSize && d === eDiff) return;
    stopSkip(); save();
    eSize = n; eDiff = d; store.set("eSize", eSize); store.set("eDiff", eDiff);
    closeNew();
    openEndless(eKey(eSize, eDiff), false);
  }
  const isWaiting = () => waitingFor !== null && waitingFor === eKey(eSize, eDiff);
  // while a fresh puzzle is being made, the board makes way for a little note (the top stays, so she can switch)
  function showWaiting() {
    stopSkip(); clock.reset(0);
    cur = null; won = false;
    syncTabs();
    $("winOverlay").classList.add("hidden");
    $("play").classList.add("waiting");
    $("loading").textContent = eSize >= 10 && eDiff === "hard" ? A.making + " Big hard ones can take a few seconds." : A.making;
    $("loading").hidden = false;
    clock.best = null;
    setTip("");
    $("helper").innerHTML = "";
  }
  // under the clock: this kind's best time so far
  function showBest() {
    const b = cur && E(cur.ek).best;
    clock.best = b || null;
  }
  // New: a fresh puzzle of this kind, straight away (house rule 2026-12-30: no "are you sure?")
  function askNew() {
    if (isWaiting()) return;
    newNow();
  }
  function closeNew() { $("newOverlay").classList.add("hidden"); }
  function newNow() {
    closeNew();
    if (cur) store.del("save-" + cur.key);
    openEndless(eKey(eSize, eDiff), true);
  }
  function seg(box, items, cur, pick) {
    box.innerHTML = "";
    items.forEach(([v, label]) => {
      const b = document.createElement("button");
      b.textContent = label;
      b.className = String(v) === String(cur) ? "on" : "";
      b.setAttribute("aria-pressed", String(v) === String(cur));
      b.onclick = () => pick(v);
      box.appendChild(b);
    });
  }

  // ---------- state ----------
  let cur = null, P = null, N = 0;
  let vals, notes, undo = [], sel = -1, dir = "a", pencil = false, seconds = 0, timerId = 0, won = false;
  let flags = new Set(), flagTimer = 0, hinted = -1, hints = 0, blockHint = null;   // blockHint: the hint that shows a block sum (box + working) while it stands
  // Auto notes (on by default, Jaime 2026-12-29): every empty square shows the digits its two sums still allow.
  // xout = the auto notes the player crossed out by hand. A crossed-out digit stays hidden until the square's auto
  // notes lose it and gain it back (say a number in its run is erased), then it shows again.
  let autoOn = true;   // (2027-01-02) always on: Jaime retired the Auto notes switch; they're simply how the game works
  let xout = new Uint16Array(0), cand = new Uint16Array(0), lastCand = new Uint16Array(0);
  function syncCands(fresh) {
    cand = K.autoNotes(P, vals);
    if (fresh && lastCand.length === cand.length) for (const i of P.white) xout[i] &= ~(cand[i] & ~lastCand[i]);
    lastCand = cand;
  }
  const cellEls = [];
  let clueOf = {};   // clue square -> { a: run, d: run }

  function start(c) {
    cur = c; N = c.n;
    P = K.parse(N, c.text);
    const saved = store.get("save-" + c.key, null);
    const ok = saved && saved.id === c.text && Array.isArray(saved.v) && saved.v.length === N * N && Array.isArray(saved.nt) && saved.nt.length === N * N;
    vals = ok ? Int8Array.from(saved.v) : new Int8Array(N * N);
    notes = ok ? Uint16Array.from(saved.nt) : new Uint16Array(N * N);
    xout = ok && Array.isArray(saved.xo) && saved.xo.length === N * N ? Uint16Array.from(saved.xo) : new Uint16Array(N * N);
    syncCands(false);
    seconds = ok && Number.isFinite(saved.t) ? saved.t : 0;
    hints = ok ? saved.h || 0 : 0;
    undo = []; won = false; flags.clear(); hinted = -1;
    sel = ok && saved.s >= 0 && !P.black[saved.s] ? saved.s : P.white[0];
    dir = "a";
    eSize = N; eDiff = c.diff;
    syncTabs(); showBest();
    $("play").classList.remove("waiting"); $("loading").hidden = true;
    $("winOverlay").classList.add("hidden");
    buildBoard($("board"), P, false);
    setTip("");   // (2027-01-02) no opening tip: players read the help first (Jaime)
    render();
    startTimer();
    window.scrollTo(0, 0);
  }

  function save() {
    if (!cur || won) return;
    store.set("save-" + cur.key, { id: cur.text, v: Array.from(vals), nt: Array.from(notes), xo: Array.from(xout), t: seconds, s: sel, h: hints });
  }
  // the house clock (house-clock.js): it pauses by itself while the tab is hidden or a sheet is open, and the
  // arcade's "Show the clock" switch can hide it
  const clock = HOUSE_CLOCK.make({ el: $("clock"), onTick: (s) => { if (won || !cur) return; seconds = s; if (s % 5 === 0) save(); } });
  function startTimer() { clock.reset(seconds); clock.start(); }
  // ---------- board ----------
  // Also draws the little example in How to play (still = true: no taps).
  function buildBoard(box, Pz, still) {
    const n = Pz.n;
    box.innerHTML = "";
    box.style.setProperty("--n", n);
    const clues = {};
    Pz.runs.forEach((r, k) => { (clues[r.clue] = clues[r.clue] || {})[r.dir] = k; });
    if (!still) { clueOf = clues; cellEls.length = 0; }
    for (let i = 0; i < n * n; i++) {
      const el = document.createElement("div");
      const r = Math.floor(i / n), c = i % n;
      el.style.setProperty("--d", ((r + c) * 0.045).toFixed(3) + "s");
      if (Pz.black[i]) {
        const cl = clues[i];
        if (cl) {
          el.className = "cell clue";
          el.innerHTML = `<svg class="diag" viewBox="0 0 10 10" preserveAspectRatio="none" aria-hidden="true"><path class="slat" d="M0 3.4H10M0 6.6H10"/><path d="M0 0L10 10"/></svg>` +
            (cl.a != null ? `<span class="ca" data-r="${cl.a}">${Pz.runs[cl.a].sum}</span>` : "") +
            (cl.d != null ? `<span class="cd" data-r="${cl.d}">${Pz.runs[cl.d].sum}</span>` : "");
          el.setAttribute("aria-label", [cl.a != null ? `${Pz.runs[cl.a].sum} across` : "", cl.d != null ? `${Pz.runs[cl.d].sum} down` : ""].filter(Boolean).join(", "));
        } else { el.className = "cell blank"; el.innerHTML = `<i class="food">${A.blankFood(i)}</i>`; }
      } else {
        el.className = "cell w";
        el.innerHTML = `<span class="v">${still && Pz.sol ? Pz.sol[i] : ""}</span>` + (still ? "" : `<div class="notes">${"<span></span>".repeat(9)}</div>`);
      }
      if (!still) el.dataset.i = i;
      box.appendChild(el);
      if (!still) cellEls.push(el);
    }
    box.classList.remove("won");
  }

  function runsOf(i) { return { a: P.ra[i], d: P.rd[i] }; }
  const focusRun = () => (sel >= 0 ? (dir === "a" ? P.ra[sel] : P.rd[sel]) : -1);

  function onBoard(e) {
    const t = e.target.closest(".cell");
    if (!t || t.dataset.i == null || won) return;
    e.preventDefault();
    const i = +t.dataset.i;
    if (!P.black[i]) {
      if (i === sel) dir = dir === "a" ? "d" : "a";   // a second tap switches across / down
      sel = i;
    } else {
      const cl = clueOf[i];
      if (!cl) return;
      // tap a clue: its run (across first; a second tap on a two-clue square switches)
      let d = cl.a != null ? "a" : "d";
      if (cl.a != null && cl.d != null && focusRun() === cl.a) d = "d";
      const run = P.runs[d === "a" ? cl.a : cl.d];
      dir = d;
      sel = run.cells.find((c) => !vals[c]) ?? run.cells[0];
      Sound.play("tap"); Sound.buzz("select");
    }
    hinted = -1;
    render();
  }

  // ---------- entering ----------
  function pushUndo() { undo.push({ v: vals.slice(), nt: notes.slice(), xo: xout.slice(), s: sel }); if (undo.length > 500) undo.shift(); }
  const runDone = (k) => { const run = P.runs[k]; let s = 0, m = 0; for (const c of run.cells) { if (!vals[c] || m >> vals[c] & 1) return false; m |= 1 << vals[c]; s += vals[c]; } return s === run.sum; };
  function enter(d, asNote) {
    if (won || sel < 0) return;
    const i = sel;
    hinted = -1;
    if (asNote) {
      if (vals[i]) return;
      if (autoOn) {
        // with auto notes on, a note crosses that digit out of this square's auto notes (again brings it back)
        if (!(cand[i] >> d & 1)) { setTip(`${d} can't go here: its two sums already rule it out.`); Sound.play("tap"); return; }
        pushUndo();
        xout[i] ^= 1 << d;
      } else {
        pushUndo();
        notes[i] ^= 1 << d;
      }
      Sound.play("note");
    } else if (vals[i] === d) {
      pushUndo(); vals[i] = 0; Sound.play("erase"); Sound.buzz("select");
    } else {
      pushUndo();
      const { a, d: dn } = runsOf(i);
      const was = [runDone(a), runDone(dn)];
      vals[i] = d;
      flags.delete(i);
      for (const k of [a, dn]) for (const c of P.runs[k].cells) notes[c] &= ~(1 << d);
      if (clashes().has(i)) Sound.play("bad");
      else if ((!was[0] && runDone(a)) || (!was[1] && runDone(dn))) { Sound.play("cage"); popClue(a); popClue(dn); }
      else Sound.play("place");
    }
    render(); save(); checkWin();
  }
  function popClue(k) {
    if (!runDone(k)) return;
    const el = document.querySelector(`#board [data-r="${k}"]`);
    if (el) { el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }
  }
  function erase() {
    if (won || sel < 0 || (!vals[sel] && !(autoOn ? xout[sel] : notes[sel]))) return;
    pushUndo();
    if (vals[sel]) vals[sel] = 0; else if (autoOn) xout[sel] = 0; else notes[sel] = 0;
    Sound.play("erase"); Sound.buzz("select"); render(); save();
  }
  function doUndo() {
    if (won || !undo.length) return;
    const u = undo.pop();
    vals = u.v; notes = u.nt; xout = u.xo; sel = u.s;
    syncCands(false);
    Sound.play("erase"); Sound.buzz("light"); render(); save();
  }
  // Start over acts straight away (house rule 2026-12-30); Undo brings the board back
  function restart() {
    if (won) return;
    restartNow();
  }
  function restartNow() {
    if (won) return;
    pushUndo();
    vals.fill(0); notes.fill(0); xout.fill(0); flags.clear();
    Sound.buzz("light");
    render(); save();
    setTip("A fresh start. Undo brings your numbers back.");
  }
  function setPencil(on) {
    pencil = on;
    $("pencilBtn").setAttribute("aria-pressed", on);
    $("pencilState").textContent = on ? "on" : "off";
    $("play").classList.toggle("pencil-on", on);
  }
  function setAuto(on) {
    autoOn = on;
    store.set("autoNotes", on);
    $("autoBtn").setAttribute("aria-pressed", on);
    $("autoState").textContent = on ? "on" : "off";
    // with auto notes on, Notes mode crosses digits out; its pressed colour shows when it's on
    $("pencilName").textContent = on ? "Cross out" : "Notes";
    $("pencilState").hidden = on;
    $("play").classList.toggle("auto-on", on);
    if (P && cur) { render(); setTip(on ? "Auto notes on: every empty square shows the numbers its sums allow." : "Auto notes off: your own notes are back."); }
  }

  // numbers used twice in one run
  function clashes() {
    const bad = new Set();
    for (const run of P.runs) {
      const seen = {};
      for (const c of run.cells) {
        if (!vals[c]) continue;
        if (seen[vals[c]] != null) { bad.add(c); bad.add(seen[vals[c]]); }
        seen[vals[c]] = c;
      }
    }
    return bad;
  }

  // ---------- Check and Hint ----------
  function setTip(t) { $("tip").textContent = t; }
  function check() {
    if (won) return;
    const wrong = P.white.filter((i) => vals[i] && vals[i] !== P.sol[i]);
    const filled = P.white.filter((i) => vals[i]).length;
    flags = new Set(wrong);
    clearTimeout(flagTimer);
    if (wrong.length) {
      flagTimer = setTimeout(() => { flags.clear(); render(); }, 4500);
      setTip(`${wrong.length} square${wrong.length === 1 ? " needs" : "s need"} another look. ${wrong.length === 1 ? "It's" : "They're"} circled for a moment.`);
      Sound.play("bad");
    } else {
      setTip(filled ? "Everything you've filled in so far is right." : "Nothing to check yet. Pop in a number first.");
      if (filled) Sound.play("cage");
    }
    render();
  }
  function hint() {
    if (won) return;
    const wrong = P.white.filter((i) => vals[i] && vals[i] !== P.sol[i]);
    if (wrong.length) {
      sel = wrong[0];
      flags = new Set([sel]);
      clearTimeout(flagTimer); flagTimer = setTimeout(() => { flags.clear(); render(); }, 4500);
      setTip("This square doesn't match the answer yet. Try a different number here first.");
      Sound.play("bad");
      render();
      return;
    }
    const h = K.hint(P, vals);
    if (!h) return;
    pushUndo();
    vals[h.cell] = h.digit;
    for (const k of h.runs) for (const c of P.runs[k].cells) notes[c] &= ~(1 << h.digit);
    sel = h.cell; hinted = h.cell; hints++;
    dir = h.focus != null && h.focus === P.rd[h.cell] ? "d" : "a";
    blockHint = h.block ? h : null;
    setTip(h.text);
    Sound.play("cage");
    popClue(h.runs[0]); popClue(h.runs[1]);
    render(); save(); checkWin();
  }

  // ---------- the combination helper ----------
  function renderHelper() {
    const box = $("helper");
    if (won) { box.innerHTML = `<div class="helper-head">${A.winTitle}</div><button class="primary next-inline" id="nextInline">${$("nextBtn").textContent}</button>`; $("nextInline").onclick = () => $("nextBtn").click(); return; }
    if (blockHint && blockHint.detail) { box.innerHTML = `<p class="bhtext"><b>Block sum.</b> ${blockHint.detail}</p>`; return; }
    if (sel < 0) { box.innerHTML = `<div class="helper-head">Tap a clue or a square to see its number sets</div>`; return; }
    const ka = P.ra[sel], kd = P.rd[sel], k = dir === "a" ? ka : kd, run = P.runs[k];
    const placed = run.cells.map((c) => vals[c]).filter(Boolean);
    const pm = placed.reduce((m, v) => m | (1 << v), 0);
    const dup = new Set(placed).size !== placed.length;
    const all = K.COMBOS[run.cells.length][run.sum];
    const ok = (cb) => !dup && (cb & pm) === pm;
    const live = all.filter(ok);
    const sorted = live.concat(all.filter((cb) => !ok(cb)));
    // one format for every length (2026-12-29): the numbers with small plus signs, "2+6+7", tight enough for long sets
    const join = `<span class="pl">+</span>`;
    const max = run.cells.length > 4 ? 8 : 14;
    // in a set that still fits, the numbers already in the run are marked as placed
    const digitsHtml = (cb) => K.digitsOf(cb).map((d) => ok(cb) && pm & (1 << d) ? `<i class="got" title="already placed">${d}</i>` : d).join(join);
    let chips = sorted.slice(0, max).map((cb) => `<span class="combo${ok(cb) ? "" : " no"}${run.cells.length > 4 ? " long" : ""}${run.cells.length > 6 ? " xl" : ""}">${digitsHtml(cb)}</span>`).join("");
    if (sorted.length > max) chips += `<span class="combo more">+${sorted.length - max} more</span>`;
    let must = "";
    if (live.length > 1) {
      const m = live.reduce((a, cb) => a & cb, K.ALL) & ~pm;
      if (m) must = `<div class="must">Every way left uses ${K.digitsOf(m).join(", ")}</div>`;
    } else if (live.length === 1 && placed.length < run.cells.length) must = `<div class="must">Only one way left</div>`;
    else if (!live.length) must = `<div class="must warn">No set fits the numbers in this run yet</div>`;
    const tab = (kk, d) => `<button class="rtab${kk === k ? " on" : ""}" data-dir="${d}" aria-pressed="${kk === k}">${P.runs[kk].sum} ${d === "a" ? "across" : "down"}</button>`;
    box.innerHTML = `<div class="helper-head">${tab(ka, "a")}${tab(kd, "d")}<span class="ways">${run.cells.length} squares · ${live.length} way${live.length === 1 ? "" : "s"}</span></div><div class="combos">${chips}</div>${must}`;
    box.querySelectorAll(".rtab").forEach((b) => b.onclick = () => { dir = b.dataset.dir; render(); });
  }

  // ---------- drawing ----------
  function render() {
    syncCands(true);
    const bad = clashes();
    const fk = focusRun(), ok2 = sel >= 0 ? (dir === "a" ? P.rd[sel] : P.ra[sel]) : -1;
    const fset = new Set(fk >= 0 ? P.runs[fk].cells : []), cset = new Set(ok2 >= 0 ? P.runs[ok2].cells : []);
    const sv = sel >= 0 ? vals[sel] : 0;
    for (const i of P.white) {
      const el = cellEls[i];
      el.classList.toggle("sel", i === sel);
      el.classList.toggle("inrun", i !== sel && fset.has(i));
      el.classList.toggle("cross", i !== sel && cset.has(i) && !fset.has(i));
      el.classList.toggle("same", !!sv && i !== sel && vals[i] === sv);
      el.classList.toggle("bad", bad.has(i));
      el.classList.toggle("flag", flags.has(i));
      el.classList.toggle("hinted", i === hinted);
      el.firstChild.textContent = vals[i] || "";
      const ns = el.lastChild, nm = autoOn ? cand[i] & ~xout[i] : notes[i];
      ns.style.display = vals[i] ? "none" : "";
      ns.classList.toggle("auto", autoOn);
      ns.classList.toggle("many", autoOn && K.POP[nm] >= 7);
      ns.classList.toggle("few", autoOn && K.POP[nm] <= 3);
      for (let d = 1; d <= 9; d++) ns.children[d - 1].textContent = nm >> d & 1 ? d : "";
    }
    P.runs.forEach((run, k) => {
      const el = document.querySelector(`#board [data-r="${k}"]`);
      if (!el) return;
      let s = 0, full = true;
      for (const c of run.cells) { if (vals[c]) s += vals[c]; else full = false; }
      el.classList.toggle("ok", full && runDone(k));
      el.classList.toggle("over", s > run.sum || (full && !runDone(k)));
      el.classList.toggle("focus", k === fk);
    });
    drawBlock();
    renderHelper();
  }
  // the block-sum hint's outline and tint; it goes as soon as the player does anything else (hinted resets)
  function drawBlock() {
    if (blockHint && !(hinted === blockHint.cell && vals[hinted])) blockHint = null;
    const bh = blockHint && blockHint.block, wrap = $("wrap");
    let box = $("bhBox");
    for (const i of P.white) cellEls[i].classList.remove("bh", "bhm");
    if (!bh) { if (box) box.hidden = true; return; }
    const mixed = bh.sign.some((x) => x !== bh.sign[0]);
    bh.shade.forEach((c, j) => cellEls[c].classList.add(mixed && bh.sign[j] < 0 ? "bhm" : "bh"));
    if (!box) { box = document.createElement("div"); box.id = "bhBox"; box.setAttribute("aria-hidden", "true"); wrap.appendChild(box); }
    const n = P.n, w = wrap.getBoundingClientRect(), a = cellEls[bh.r1 * n + bh.c1].getBoundingClientRect(), b = cellEls[bh.r2 * n + bh.c2].getBoundingClientRect();
    box.style.left = a.left - w.left + 1 + "px"; box.style.top = a.top - w.top + 1 + "px";
    box.style.width = b.right - a.left - 2 + "px"; box.style.height = b.bottom - a.top - 2 + "px";
    box.hidden = false;
  }
  window.addEventListener("resize", () => { if (blockHint && P) drawBlock(); });

  // ---------- winning ----------
  function checkWin() {
    if (won || P.white.some((i) => vals[i] !== P.sol[i])) return;
    won = true;
    firstTips.done(cur.text);
    seconds = clock.stop();
    store.del("save-" + cur.key);
    const e = E(cur.ek);
    const prevBest = e.best || null, best = !e.best || seconds < e.best;   // prevBest: the card's line
    if (best) e.best = seconds;
    if (best) clock.won(seconds); clock.best = e.best;   // the chip's BEST after a win (a new one also goes to the friends' letters)
    e.n = (e.n || 0) + 1; e.cur = null;
    setE(cur.ek, e);
    store.set("wins", (Number(store.get("wins", 0)) || 0) + 1);   // every puzzle ever solved (read by the Arcade page)
    sel = -1; hinted = -1; flags.clear();
    render();
    $("board").classList.add("won");
    Sound.play("stitch");
    setTip("");
    $("winText").textContent = A.winText(fmt(seconds));
    HOUSE_CLOCK.bestLine($("winBestT"), seconds, prevBest);   // the house "New best time!" line, only on a real new best
    renderHelper();
    startSkip();
    winT.push(setTimeout(() => { if (won) { Sound.play("win"); rain(); } }, 900));
    winT.push(setTimeout(showWinCard, matchMedia("(prefers-reduced-motion: reduce)").matches ? 1700 : 2600));
  }
  let cardAt = 0;
  function showWinCard() {
    stopSkip();
    if (won && !$("play").classList.contains("hidden")) { $("winOverlay").classList.remove("hidden"); cardAt = performance.now(); $("nextBtn").focus(); Sound.buzz("success"); }
  }
  // The win show skips with a tap (or Enter, Space, Escape) once the 1.2 s grace is over, so the number that
  // finished the puzzle never skips it; a "Tap to skip" chip shows then. The skip jumps to the card.
  const GRACE = 1200;
  let winT = [], skipOn = false, skipT0 = 0, chip = null, chipT = 0, rainStop = false;
  function startSkip() {
    skipOn = true; skipT0 = performance.now(); rainStop = false;
    if (!chip) { chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; document.body.appendChild(chip); }
    chip.hidden = true; clearTimeout(chipT); chipT = setTimeout(() => { if (skipOn) chip.hidden = false; }, GRACE);
    document.addEventListener("pointerdown", onSkip, true); document.addEventListener("keydown", onSkip, true);
  }
  function stopSkip() {
    winT.forEach(clearTimeout); winT = [];
    clearTimeout(chipT); if (chip) chip.hidden = true;
    if (!skipOn) return;
    skipOn = false;
    document.removeEventListener("pointerdown", onSkip, true); document.removeEventListener("keydown", onSkip, true);
  }
  function onSkip(e) {
    if (e.type === "keydown" && !["Enter", " ", "Escape"].includes(e.key)) return;
    if (e.type === "keydown") e.preventDefault();
    if (performance.now() - skipT0 < GRACE) return;
    e.preventDefault(); e.stopPropagation();
    // the click that follows this tap must not press a button under the card
    if (e.type === "pointerdown") document.addEventListener("click", (c) => { c.preventDefault(); c.stopPropagation(); }, { capture: true, once: true });
    skipWin();
  }
  function skipWin() {
    rainStop = true;
    const box = $("confetti"); box.innerHTML = ""; box.classList.remove("done");
    Sound.stopWin();
    showWinCard();
  }
  // the win rain, extra big: steamers pop up along the bottom and fire dim sum up in bursts,
  // while more dim sum tumble down from the top (about 3.3 s; skipped for reduced motion)
  function rain() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = $("confetti"); box.innerHTML = "";
    const W = innerWidth, H = innerHeight, small = W < 820;
    const xs = small ? [0.12, 0.5, 0.88] : [0.08, 0.29, 0.5, 0.71, 0.92];
    const ss = small ? 62 : 84, fs = small ? 36 : 48;
    xs.forEach((f, k) => {
      const e = document.createElement("i");
      e.className = "pot"; e.innerHTML = A.steamer();
      e.style.cssText = `left:${f * W - ss / 2}px;width:${ss}px;height:${ss}px;animation-delay:${k * 0.06}s,${0.45 + k * 0.06}s`;
      box.appendChild(e);
    });
    const g = H * 2.1, bits = [];
    const add = (b) => {
      const e = document.createElement("i"), z = 0.75 + Math.random() * 0.6;
      e.className = "bite"; e.innerHTML = A.food(A.kinds[bits.length % A.kinds.length]);
      e.style.width = e.style.height = fs * z + "px";
      box.appendChild(e); b.e = e; b.h = fs * z / 2; bits.push(b);
    };
    // fired up out of the steamers, three bursts each
    const up = small ? 42 : 72, BURST0 = 0.12, BURST = 0.42;   // the first burst, and the gap to the next
    for (let k = 0; k < up; k++) {
      const from = xs[k % xs.length] * W, burst = Math.floor(k / xs.length) % 3, peak = H * (0.4 + Math.random() * 0.55);
      add({ x: from, y: H - ss * 0.7, vx: (Math.random() - 0.5) * W * 0.7 + (W / 2 - from) * 0.2,
        vy: -Math.sqrt(2 * g * peak), r: Math.random() * 40 - 20, vr: (Math.random() - 0.5) * 600, t0: BURST0 + burst * BURST + Math.random() * 0.25 });
    }
    // the steamers fire three times: the gong and the first bell already buzz on the first two (0 and 0.5 s), this is the third
    Sound.buzz("light", BURST0 + 2 * BURST);
    // and a shower from the top
    const down = small ? 24 : 44;
    for (let k = 0; k < down; k++)
      add({ x: Math.random() * W, y: -fs * 1.5, vx: (Math.random() - 0.5) * 90, vy: H * (0.1 + Math.random() * 0.25),
        r: Math.random() * 360, vr: (Math.random() - 0.5) * 360, t0: 0.35 + Math.random() * 1.3 });
    const start = performance.now();
    (function step(now) {
      const t = (now - start) / 1000;
      for (const b of bits) {
        const u = t - b.t0;
        if (u < 0) { b.e.style.opacity = 0; continue; }
        b.e.style.opacity = 1;
        b.e.style.transform = `translate(${b.x - b.h + b.vx * u}px,${b.y - b.h + b.vy * u + 0.5 * g * u * u}px) rotate(${b.r + b.vr * u}deg)`;
      }
      if (rainStop) return;   // skipped: skipWin has cleared it
      if (t < 3.3) requestAnimationFrame(step);
      else { box.classList.add("done"); setTimeout(() => { box.innerHTML = ""; box.classList.remove("done"); }, 350); }
    })(start);
  }
  function next() {
    stopSkip();
    $("winOverlay").classList.add("hidden");
    openEndless(cur.ek, true);
  }

  // ---------- keys ----------
  function move(dr, dc) {
    if (sel < 0) { sel = P.white[0]; render(); return; }
    let r = Math.floor(sel / N), c = sel % N;
    for (;;) {
      r += dr; c += dc;
      if (r < 0 || c < 0 || r >= N || c >= N) return;
      if (!P.black[r * N + c]) break;
    }
    sel = r * N + c; dir = dr ? "d" : "a"; hinted = -1;
    render();
  }
  document.addEventListener("keydown", (e) => {
    if (!$("howOverlay").classList.contains("hidden")) { if (e.key === "Escape") closeHow(); return; }
    if (!$("newOverlay").classList.contains("hidden")) { if (e.key === "Escape") closeNew(); return; }
    if (!cur) return;   // a fresh puzzle is still being made
    if (!$("winOverlay").classList.contains("hidden")) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); doUndo(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const m = /^Digit([1-9])$/.exec(e.code) || /^Numpad([1-9])$/.exec(e.code);
    if (m) { e.preventDefault(); enter(+m[1], pencil !== e.shiftKey); return; }
    const mv = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (mv) { e.preventDefault(); move(mv[0], mv[1]); }
    else if (["Backspace", "Delete", "0"].includes(e.key)) { e.preventDefault(); erase(); }
    else if (["n", "N", " "].includes(e.key)) { e.preventDefault(); setPencil(!pencil); }
    else if (e.key === "Tab" && sel >= 0) { e.preventDefault(); dir = dir === "a" ? "d" : "a"; render(); }
  });

  // ---------- how to play ----------
  function openHow() {
    const pic = $("howPic");
    if (!pic.firstChild) {
      const mini = document.createElement("div");
      mini.className = "board mini";
      pic.appendChild(mini);
      buildBoard(mini, K.parse(4, "######13#241#79#"), true);
    }
    $("howOverlay").classList.remove("hidden");
    $("howOverlay").querySelector(".card").scrollTop = 0;
  }
  HOUSE_CLOCK.mountSwitch($("howClose").parentNode, $("howClose"));   // "Show the clock", one switch for the whole arcade
  function closeHow() { $("howOverlay").classList.add("hidden"); store.set("seenHow", true); }

  // ---------- setting up ----------
  function toggleSound() { Sound.toggle(); $("soundBtn").innerHTML = HOUSE_ICONS.svg(Sound.on ? "sound" : "sound-off"); }
  function init() {
    document.title = A.name;
    document.querySelectorAll("[data-name]").forEach((e) => (e.textContent = A.name));
    document.querySelectorAll("[data-tag]").forEach((e) => (e.textContent = A.tag));
    document.querySelectorAll("[data-orn]").forEach((e) => (e.innerHTML = A.ornament()));
    $("winTitle").textContent = A.winTitle;
    $("winArt").innerHTML = A.winArt();
    if ($("howHost")) $("howHost").innerHTML = A.howArt();
    $("favicon").href = A.favicon;
    const pad = $("pad");
    for (let d = 1; d <= 9; d++) {
      const b = document.createElement("button");
      b.textContent = d; b.dataset.d = d;
      b.setAttribute("aria-label", "Number " + d);
      // a tap enters (or notes, in Notes mode); holding a number notes it either way: with auto notes on, that
      // crosses it out of the square's notes, or brings it back
      let holdT = 0, held = false;
      const unhold = () => clearTimeout(holdT);
      b.addEventListener("pointerdown", () => { held = false; unhold(); holdT = setTimeout(() => { held = true; enter(d, true); Sound.buzz("select"); }, 450); });
      ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => b.addEventListener(ev, unhold));
      b.addEventListener("click", () => { if (held) { held = false; return; } enter(d, pencil); });
      pad.appendChild(b);
    }
    pad.addEventListener("contextmenu", (e) => e.preventDefault());
    $("autoBtn").onclick = () => setAuto(!autoOn);
    setAuto(autoOn);
    $("board").addEventListener("pointerdown", onBoard);
    $("pencilBtn").onclick = () => setPencil(!pencil);
    $("eraseBtn").onclick = erase;
    $("undoBtn").onclick = doUndo;
    $("hintBtn").onclick = hint;
    $("checkBtn").onclick = check;
    $("restartBtn").onclick = restart;
    $("newBtn").onclick = askNew;
    $("newNo").onclick = closeNew;
    $("newYes").onclick = newNow;
    $("newOverlay").addEventListener("click", (e) => { if (e.target.id === "newOverlay") closeNew(); });
    $("admireBtn").onclick = () => $("winOverlay").classList.add("hidden");
    // a tap around the card (on the dimmed backdrop) closes it, the same as Admire it (wins.md); a tap on the card does
    // nothing, and a tap in the card's first moment is ignored, so the tap that skipped the show never closes it
    $("winOverlay").addEventListener("click", (e) => { if (e.target.id === "winOverlay" && performance.now() - cardAt >= 400) $("admireBtn").click(); });
    $("nextBtn").onclick = next;
    $("howBtn").onclick = openHow;
    $("howClose").onclick = closeHow;
    $("howOverlay").addEventListener("click", closeHow);   // a tap anywhere, on the card or around it, closes How to play
    $("soundBtn").onclick = toggleSound;
    addEventListener("pagehide", save);
    document.addEventListener("visibilitychange", () => { if (document.hidden) save(); });
    $("soundBtn").innerHTML = HOUSE_ICONS.svg(Sound.on ? "sound" : "sound-off");
    openEndless(eKey(eSize, eDiff), false);   // straight into her last kind of puzzle, resumed if she had one going
    if (!store.get("seenHow", false)) openHow();
  }
  init();
  // the smoke robot's win hook (tools/smoke/hooks.json): fills in the open puzzle's answer, which wins it
  window.__kakuro = { solveIt() { if (!P || !cur || won) return 0; for (const i of P.white) vals[i] = P.sol[i]; render(); checkWin(); return 1; },
    // for checks: select a run with this many squares (the longest if none), so the number-set panel shows it
    autoNotes() { return P ? Array.from(K.autoNotes(P, vals)) : null; },
    shown(i) { return cellEls[i] ? Array.from(cellEls[i].lastChild.children).map((s) => s.textContent).join("") : ""; },
    setAuto(on) { setAuto(!!on); return autoOn; },
    // enter one digit in the open puzzle, as a player would (asNote = a note)
    put(i, d, asNote) { if (!P || won) return 0; sel = i; enter(d, !!asNote); return 1; },
    info() { return P ? { n: N, white: P.white.slice(), sol: Array.from(P.sol), won } : null; },
    pickRun(len) { if (!P) return 0; let k = P.runs.findIndex((r) => r.cells.length === len); if (k < 0) return 0; const r = P.runs[k], c = r.cells[0]; sel = c; dir = P.ra[c] === k ? "a" : "d"; render(); return P.runs[k].sum; } };
  if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => Sound.play("tap"));
})();
