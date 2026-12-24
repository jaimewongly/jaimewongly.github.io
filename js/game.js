/* Cross sums: modes, saving, the board, entering numbers and notes, the combination helper,
   hints, Check and the win. The puzzle maths is in engine.js; names and drawings in art.js. */
(function () {
  "use strict";
  const K = window.Kakuro, A = window.ART;
  const $ = (id) => document.getElementById(id);
  const store = {
    get(k, d) {
      let v;
      try { const raw = localStorage.getItem("kakuro." + k); v = raw ? JSON.parse(raw) : d; } catch (e) { return d; }
      // a damaged save comes back as the default, so it can't stop the menu or a game
      if (d && typeof d === "object" && (!v || typeof v !== "object" || Array.isArray(v) !== Array.isArray(d))) return d;
      return v;
    },
    set(k, v) { try { localStorage.setItem("kakuro." + k, JSON.stringify(v)); } catch (e) { /* full or blocked */ } },
    del(k) { try { localStorage.removeItem("kakuro." + k); } catch (e) { /* ignore */ } },
  };
  const DIFFS = [["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"]];
  const DNAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const SIZES = [6, 8, 10, 12];
  const DAILY = { n: 10, diff: "medium" };
  const LEVELS = window.LEVELS;

  function fmt(s) {
    const m = Math.floor(s / 60), r = s % 60;
    if (m >= 60) return Math.floor(m / 60) + ":" + String(m % 60).padStart(2, "0") + ":" + String(r).padStart(2, "0");
    return m + ":" + String(r).padStart(2, "0");
  }
  const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const dayBefore = (s) => { const d = new Date(s + "T12:00:00"); d.setDate(d.getDate() - 1); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const seedOf = (s) => { let h = 2166136261; for (const ch of "cross-sums " + s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const goodP = (p) => p && typeof p.text === "string" && p.text.length === p.n * p.n;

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
          w = new Worker("js/worker.js?v=20261221a");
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
  function makeHere({ n, diff, seed, daily }) {
    let g = null, s = seed >>> 0;
    for (let t = 0; !g && t < 60; t++, s = (s + 7919) >>> 0) { K.DBG.deadline = daily ? 0 : Date.now() + 15000; g = K.generate(n, diff, s); }
    return g;
  }

  // Endless: one ready puzzle is kept for each size and difficulty you use
  let eSize = store.get("eSize", 8), eDiff = store.get("eDiff", "medium");
  if (!SIZES.includes(eSize)) eSize = 8;
  if (!DNAME[eDiff]) eDiff = "medium";
  const eKey = (n, d) => n + "-" + d;
  const endlessAll = () => { const e = store.get("endless", {}); return e && typeof e === "object" ? e : {}; };
  const E = (k) => endlessAll()[k] || {};
  const setE = (k, v) => { const all = endlessAll(); all[k] = v; store.set("endless", all); };
  const stashAll = () => store.get("stash", {}) || {};
  const stash = (k) => { const l = stashAll()[k]; return Array.isArray(l) ? l.filter(goodP) : []; };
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
      if (waitingFor === k && goodP(p)) { waitingFor = null; if (!$("menu").classList.contains("hidden")) openEndless(k, true); }
      else if (waitingFor === k) { waitingFor = null; fillStash(k); }
      if (!$("menu").classList.contains("hidden")) renderMenu();
    });
  }
  function openEndless(k, fresh) {
    const e = E(k);
    if (fresh || !goodP(e.cur)) {
      const s = stash(k);
      if (!s.length) { waitingFor = k; fillStash(k); renderMenu(); return; }
      e.cur = s.shift(); setStash(k, s);
      store.del("save-endless-" + k);
      setE(k, e);
    }
    const [n, d] = k.split("-");
    start({ kind: "endless", key: "endless-" + k, ek: k, n: +n, diff: d, text: e.cur.text });
    fillStash(k);
  }

  // Daily: made from the date, so it's the same for everyone
  let dailyWait = false;
  function openDaily() {
    const day = today();
    const dc = store.get("dailyPuzzle", null);
    if (dc && dc.day === day && goodP(dc.p)) { start({ kind: "daily", key: "daily-" + day, day, n: dc.p.n, diff: DAILY.diff, text: dc.p.text }); return; }
    if (dailyWait) return;
    dailyWait = true; renderMenu();
    ask({ n: DAILY.n, diff: DAILY.diff, seed: seedOf(day), daily: true }).then((p) => {
      dailyWait = false;
      if (goodP(p)) { store.set("dailyPuzzle", { day, p }); if (!$("menu").classList.contains("hidden")) openDaily(); }
      else renderMenu();
    });
  }

  // ---------- menu ----------
  const levelsDone = () => store.get("done", {});
  function renderMenu() {
    const mode = store.get("mode", "levels");
    document.querySelectorAll("#modes .pm-card").forEach((b) => { const on = b.dataset.m === mode; b.classList.toggle("on", on); b.setAttribute("aria-checked", on); });
    const done = levelsDone();
    const nDone = Object.keys(done).length;
    $("stLevels").textContent = `${nDone} of ${LEVELS.length} solved`;
    const eAll = Object.values(endlessAll()).reduce((a, e) => a + ((e && e.n) || 0), 0);
    $("stEndless").textContent = eAll ? `${eAll} solved` : "Never runs out";
    const dd = store.get("daily", {});
    $("stDaily").textContent = dd.last === today() ? "Solved today" : "Today's is ready";

    $("levelsPanel").hidden = mode !== "levels";
    $("endlessPanel").hidden = mode !== "endless";
    $("dailyPanel").hidden = mode !== "daily";
    if (mode === "levels") {
      $("panelTitle").innerHTML = `<i class="ds-food">${A.food(A.modeFood.levels, false)}</i> Levels`;
      $("panelCnt").textContent = `${nDone} of ${LEVELS.length} solved`;
      const box = $("levelGroups");
      box.innerHTML = "";
      DIFFS.forEach(([d, name]) => {
        const idx = LEVELS.map((L, i) => (L.d === d ? i : -1)).filter((i) => i >= 0);
        if (!idx.length) return;
        const sz = [...new Set(idx.map((i) => LEVELS[i].n))];
        const h = document.createElement("h3");
        h.className = "lvgroup";
        h.innerHTML = `${name} <small>${sz[0]} × ${sz[0]}${sz.length > 1 ? ` to ${sz[sz.length - 1]} × ${sz[sz.length - 1]}` : ""}</small>`;
        box.appendChild(h);
        const grid = document.createElement("div");
        grid.className = "picker";
        idx.forEach((i) => {
          const L = LEVELS[i], b = document.createElement("button");
          const t = done[i], sv = store.get("save-level-" + i, null);
          b.className = "pk" + (t ? " done" : sv ? " started" : "");
          b.setAttribute("aria-label", `Level ${i + 1}, ${L.n} by ${L.n}, ${DNAME[L.d]}` + (t ? ", solved" : ""));
          b.innerHTML = `<span class="num">${i + 1}</span><span class="sz">${L.n} × ${L.n}</span>${t ? `<span class="tm">${fmt(t)}</span>` : sv ? `<span class="tm">started</span>` : ""}`;
          b.onclick = () => startLevel(i);
          grid.appendChild(b);
        });
        box.appendChild(grid);
      });
    } else if (mode === "endless") {
      const k = eKey(eSize, eDiff), e = E(k), wait = waitingFor === k;
      $("panelTitle").innerHTML = `<i class="ds-food">${A.food(A.modeFood.endless, false)}</i> Endless`;
      $("panelCnt").textContent = `${eSize} × ${eSize} · ${DNAME[eDiff]}`;
      seg($("sizes"), SIZES.map((n) => [n, `${n} × ${n}`]), eSize, (v) => { eSize = +v; store.set("eSize", eSize); renderMenu(); });
      seg($("diffs"), DIFFS, eDiff, (v) => { eDiff = v; store.set("eDiff", eDiff); renderMenu(); });
      $("eSolved").textContent = e.n || 0;
      $("eBest").textContent = e.best ? fmt(e.best) : "–";
      $("endlessBtn").classList.toggle("waiting", wait);
      $("endlessTitle").textContent = wait ? A.making : "Play a new puzzle";
      $("endlessSub").textContent = wait ? (eSize >= 10 && eDiff === "hard" ? "Big hard ones can take a few seconds" : "Just a moment") : "";
      $("carryBtn").hidden = wait || !(goodP(e.cur) && store.get("save-endless-" + k, null));
      fillStash(k);
    } else {
      $("panelTitle").innerHTML = `<i class="ds-food">${A.food(A.modeFood.daily, false)}</i> Daily`;
      $("panelCnt").textContent = "";
      $("dayDate").textContent = new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });
      $("dBest").textContent = dd.best ? fmt(dd.best) : "–";
      const solved = dd.last === today(), started = store.get("save-daily-" + today(), null);
      $("dailyBtn").classList.toggle("waiting", dailyWait);
      $("dailyTitle").textContent = dailyWait ? A.making : solved ? "Play today's puzzle again" : started ? "Carry on with today's puzzle" : "Play today's puzzle";
      $("dailySub").textContent = dailyWait ? "Just a moment" : solved ? `Solved in ${fmt(dd.todayTime || 0)}. A new one comes tomorrow.` : "";
    }
    const snd = HOUSE_ICONS.svg(Sound.on ? "sound" : "sound-off");
    $("soundBtnMenu").innerHTML = snd; $("soundBtn").innerHTML = snd;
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
  let flags = new Set(), flagTimer = 0, hinted = -1, hints = 0;
  const cellEls = [];
  let clueOf = {};   // clue square -> { a: run, d: run }

  function startLevel(i) { const L = LEVELS[i]; start({ kind: "level", key: "level-" + i, idx: i, n: L.n, diff: L.d, text: L.s }); }

  function start(c) {
    cur = c; N = c.n;
    P = K.parse(N, c.text);
    const saved = store.get("save-" + c.key, null);
    const ok = saved && saved.id === c.text && Array.isArray(saved.v) && saved.v.length === N * N && Array.isArray(saved.nt) && saved.nt.length === N * N;
    vals = ok ? Int8Array.from(saved.v) : new Int8Array(N * N);
    notes = ok ? Uint16Array.from(saved.nt) : new Uint16Array(N * N);
    seconds = ok && Number.isFinite(saved.t) ? saved.t : 0;
    hints = ok ? saved.h || 0 : 0;
    undo = []; won = false; flags.clear(); hinted = -1;
    sel = ok && saved.s >= 0 && !P.black[saved.s] ? saved.s : P.white[0];
    dir = "a";
    $("playTitle").textContent = c.kind === "level" ? `Level ${c.idx + 1}` : c.kind === "daily" ? "Daily puzzle" : `Endless ${(E(c.ek).n || 0) + 1}`;
    $("meta").textContent = `${N} × ${N} · ${DNAME[c.diff]}`;
    $("menu").classList.add("hidden");
    $("play").classList.remove("hidden");
    $("winOverlay").classList.add("hidden");
    buildBoard($("board"), P, false);
    setTip(c.kind === "level" && c.idx === 0 && !ok ? "Tap a clue to see which numbers can make it." : "Tap a square, then a number. Tap a clue to see its number sets.");
    render();
    startTimer();
    window.scrollTo(0, 0);
  }

  function save() {
    if (!cur || won) return;
    store.set("save-" + cur.key, { id: cur.text, v: Array.from(vals), nt: Array.from(notes), t: seconds, s: sel, h: hints });
  }
  function startTimer() {
    clearInterval(timerId);
    $("timer").textContent = fmt(seconds);
    timerId = setInterval(() => {
      if (document.hidden || won || !$("howOverlay").classList.contains("hidden")) return;
      seconds++;
      $("timer").textContent = fmt(seconds);
      if (seconds % 5 === 0) save();
    }, 1000);
  }
  function toMenu() {
    save();
    clearInterval(timerId);
    $("play").classList.add("hidden");
    $("winOverlay").classList.add("hidden");
    $("menu").classList.remove("hidden");
    renderMenu();
  }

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
  function pushUndo() { undo.push({ v: vals.slice(), nt: notes.slice(), s: sel }); if (undo.length > 500) undo.shift(); }
  const runDone = (k) => { const run = P.runs[k]; let s = 0, m = 0; for (const c of run.cells) { if (!vals[c] || m >> vals[c] & 1) return false; m |= 1 << vals[c]; s += vals[c]; } return s === run.sum; };
  function enter(d, asNote) {
    if (won || sel < 0) return;
    const i = sel;
    hinted = -1;
    if (asNote) {
      if (vals[i]) return;
      pushUndo();
      notes[i] ^= 1 << d;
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
    if (won || sel < 0 || (!vals[sel] && !notes[sel])) return;
    pushUndo();
    if (vals[sel]) vals[sel] = 0; else notes[sel] = 0;
    Sound.play("erase"); Sound.buzz("select"); render(); save();
  }
  function doUndo() {
    if (won || !undo.length) return;
    const u = undo.pop();
    vals = u.v; notes = u.nt; sel = u.s;
    Sound.play("erase"); Sound.buzz("light"); render(); save();
  }
  function restart() {
    if (won || !confirm("Start this puzzle over? Your numbers and notes will be cleared.")) return;
    pushUndo();
    vals.fill(0); notes.fill(0); flags.clear();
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
    setTip(h.text);
    Sound.play("cage");
    popClue(h.runs[0]); popClue(h.runs[1]);
    render(); save(); checkWin();
  }

  // ---------- the combination helper ----------
  function renderHelper() {
    const box = $("helper");
    if (won) { box.innerHTML = `<div class="helper-head">${A.winTitle}</div><button class="primary next-inline" id="nextInline">${$("nextBtn").textContent}</button>`; $("nextInline").onclick = () => $("nextBtn").click(); return; }
    if (sel < 0) { box.innerHTML = `<div class="helper-head">Tap a clue or a square to see its number sets</div>`; return; }
    const ka = P.ra[sel], kd = P.rd[sel], k = dir === "a" ? ka : kd, run = P.runs[k];
    const placed = run.cells.map((c) => vals[c]).filter(Boolean);
    const pm = placed.reduce((m, v) => m | (1 << v), 0);
    const dup = new Set(placed).size !== placed.length;
    const all = K.COMBOS[run.cells.length][run.sum];
    const ok = (cb) => !dup && (cb & pm) === pm;
    const live = all.filter(ok);
    const sorted = live.concat(all.filter((cb) => !ok(cb)));
    const join = run.cells.length > 4 ? "" : " + ";
    const max = run.cells.length > 5 ? 10 : 14;
    // in a set that still fits, the numbers already in the run are marked as placed
    const digitsHtml = (cb) => K.digitsOf(cb).map((d) => ok(cb) && pm & (1 << d) ? `<i class="got" title="already placed">${d}</i>` : d).join(join);
    let chips = sorted.slice(0, max).map((cb) => `<span class="combo${ok(cb) ? "" : " no"}">${digitsHtml(cb)}</span>`).join("");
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
      const ns = el.lastChild;
      ns.style.display = vals[i] ? "none" : "";
      for (let d = 1; d <= 9; d++) ns.children[d - 1].textContent = notes[i] >> d & 1 ? d : "";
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
    renderHelper();
  }

  // ---------- winning ----------
  function checkWin() {
    if (won || P.white.some((i) => vals[i] !== P.sol[i])) return;
    won = true;
    clearInterval(timerId);
    store.del("save-" + cur.key);
    let extra = "";
    if (cur.kind === "level") {
      const done = levelsDone();
      if (!done[cur.idx] || seconds < done[cur.idx]) done[cur.idx] = seconds;
      store.set("done", done);
    } else if (cur.kind === "endless") {
      const e = E(cur.ek);
      const best = !e.best || seconds < e.best;
      if (best) e.best = seconds;
      e.n = (e.n || 0) + 1; e.cur = null;
      setE(cur.ek, e);
      extra = best && e.n > 1 ? " Your best time yet!" : "";
    } else {
      const dd = store.get("daily", {});
      if (dd.last !== cur.day) {
        dd.streak = dd.last === dayBefore(cur.day) ? (dd.streak || 0) + 1 : 1;
        dd.last = cur.day; dd.todayTime = seconds;
        if (!dd.best || seconds < dd.best) dd.best = seconds;
        store.set("daily", dd);
      }
    }
    sel = -1; hinted = -1; flags.clear();
    render();
    $("board").classList.add("won");
    Sound.play("stitch");
    setTip("");
    const nextLabel = cur.kind === "level" ? (cur.idx + 1 < LEVELS.length ? "Next level" : "Back to the menu") : cur.kind === "endless" ? "Next puzzle" : "Back to the menu";
    $("nextBtn").textContent = nextLabel;
    $("winText").textContent = A.winText(fmt(seconds)) + (hints ? ` ${hints} hint${hints === 1 ? "" : "s"} used.` : "") + extra;
    renderHelper();
    setTimeout(() => { if (won) { Sound.play("win"); rain(); } }, 900);
    setTimeout(() => { if (won && !$("play").classList.contains("hidden")) { $("winOverlay").classList.remove("hidden"); $("nextBtn").focus(); Sound.buzz("success"); } }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 1700 : 2600);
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
      if (t < 3.3) requestAnimationFrame(step);
      else { box.classList.add("done"); setTimeout(() => { box.innerHTML = ""; box.classList.remove("done"); }, 350); }
    })(start);
  }
  function next() {
    $("winOverlay").classList.add("hidden");
    if (cur.kind === "level" && cur.idx + 1 < LEVELS.length) startLevel(cur.idx + 1);
    else if (cur.kind === "endless") { const k = cur.ek; toMenu(); openEndless(k, true); }
    else toMenu();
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
    if (!$("howOverlay").classList.contains("hidden")) { if (e.key === "Escape") closeHow(); return; }   // also on the menu, where How to play opens too
    if ($("play").classList.contains("hidden")) return;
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
  function closeHow() { $("howOverlay").classList.add("hidden"); store.set("seenHow", true); }

  // ---------- setting up ----------
  function toggleSound() { Sound.toggle(); const s = HOUSE_ICONS.svg(Sound.on ? "sound" : "sound-off"); $("soundBtn").innerHTML = s; $("soundBtnMenu").innerHTML = s; }
  function init() {
    document.title = A.name;
    document.querySelectorAll("[data-name]").forEach((e) => (e.textContent = A.name));
    document.querySelectorAll("[data-tag]").forEach((e) => (e.textContent = A.tag));
    document.querySelectorAll("[data-orn]").forEach((e) => (e.innerHTML = A.ornament()));
    document.querySelectorAll(".pm-card[data-m]").forEach((c) => { const i = c.querySelector(".nm i"); if (i && A.modeFood) { i.removeAttribute("data-hi"); i.className = "ds-food"; i.innerHTML = A.food(A.modeFood[c.dataset.m], false); } });
    $("winTitle").textContent = A.winTitle;
    $("winArt").innerHTML = A.winArt();
    if ($("howHost")) $("howHost").innerHTML = A.howArt();
    $("favicon").href = A.favicon;
    const pad = $("pad");
    for (let d = 1; d <= 9; d++) {
      const b = document.createElement("button");
      b.textContent = d; b.dataset.d = d;
      b.setAttribute("aria-label", "Number " + d);
      b.addEventListener("click", () => enter(d, pencil));
      pad.appendChild(b);
    }
    $("board").addEventListener("pointerdown", onBoard);
    $("pencilBtn").onclick = () => setPencil(!pencil);
    $("eraseBtn").onclick = erase;
    $("undoBtn").onclick = doUndo;
    $("hintBtn").onclick = hint;
    $("checkBtn").onclick = check;
    $("restartBtn").onclick = restart;
    $("backBtn").onclick = toMenu;
    $("winMenuBtn").onclick = toMenu;
    $("admireBtn").onclick = () => $("winOverlay").classList.add("hidden");
    $("nextBtn").onclick = next;
    $("endlessBtn").onclick = () => { if (waitingFor !== eKey(eSize, eDiff)) openEndless(eKey(eSize, eDiff), true); };
    $("carryBtn").onclick = () => openEndless(eKey(eSize, eDiff), false);
    $("dailyBtn").onclick = openDaily;
    document.querySelectorAll("#modes .pm-card").forEach((b) => b.onclick = () => { store.set("mode", b.dataset.m); renderMenu(); });
    $("howBtn").onclick = openHow;
    $("helpBtn2").onclick = openHow;
    $("howClose").onclick = closeHow;
    $("howOverlay").addEventListener("click", closeHow);   // a tap anywhere, on the card or around it, closes How to play
    $("soundBtn").onclick = toggleSound;
    $("soundBtnMenu").onclick = toggleSound;
    addEventListener("pagehide", save);
    document.addEventListener("visibilitychange", () => { if (document.hidden) save(); });
    renderMenu();
    if (!store.get("seenHow", false)) openHow();
  }
  init();
  if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => Sound.play("tap"));
})();
