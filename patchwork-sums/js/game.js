// Game logic and drawing. Names, words and emoji come from js/theme.js.
(function () {
  "use strict";

  const T = window.THEME;
  const LEVELS = T.levels.filter((L) => (window.PUZZLES[L.key] || []).length);
  const $ = (id) => document.getElementById(id);
  const store = {
    // the "bento." prefix is only a storage key; keep it even if the game is renamed
    get(k, d) { try { const v = localStorage.getItem("bento." + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("bento." + k, JSON.stringify(v)); } catch (e) { /* full or blocked */ } },
    del(k) { try { localStorage.removeItem("bento." + k); } catch (e) { /* ignore */ } },
  };

  // ---------- geometry ----------
  const rowOf = (i) => Math.floor(i / 9);
  const colOf = (i) => i % 9;
  const boxOf = (i) => Math.floor(rowOf(i) / 3) * 3 + Math.floor(colOf(i) / 3);
  const PEERS = [];
  for (let i = 0; i < 81; i++) {
    const p = [];
    for (let j = 0; j < 81; j++) {
      if (j !== i && (rowOf(j) === rowOf(i) || colOf(j) === colOf(i) || boxOf(j) === boxOf(i))) p.push(j);
    }
    PEERS.push(p);
  }

  // ---------- state ----------
  let level = store.get("level", "easy");
  if (!LEVELS.some((x) => x.key === level)) level = "easy";   // a damaged save never stops the game
  let cur = null; // { level, idx, cages: [{sum, cells}], cageOf: [], solution: [] }
  let vals = new Array(81).fill(0);
  let notes = new Array(81).fill(0);
  let undo = [];
  let sel = 40;
  let pencil = false;
  let seconds = 0;
  let timerId = null;
  let won = false;
  let flags = new Set(), flagTimer = 0;   // squares Check or Hint has circled for a moment
  let hinted = -1, hints = 0, tip = "";    // the square a hint just filled, hints used on this puzzle, the bear's message

  const cellEls = [];

  // ---------- menu ----------
  function progress() { const d = store.get("done", {}); return d && typeof d === "object" && !Array.isArray(d) ? d : {}; }
  function key(lv, idx) { return lv + "-" + idx; }
  // where the current puzzle saves: curated ones by number, Endless ones by level
  const sk = () => (cur.endless ? "endless-" + cur.level : key(cur.level, cur.idx));

  // ---------- Endless: a fresh puzzle every time ----------
  // Web Workers run the same maker and checks as tools/gen_puzzles.py (logic-only solve graded by the
  // techniques it needs, plus an independent answer count). A few are kept ready and saved, for the
  // level picked on the menu and for any level played in Endless before.
  const WANT = { easy: 1, medium: 1, hard: 1, expert: 2, master: 1 };
  const goodP = (p) => p && Array.isArray(p.cages) && typeof p.solution === "string" && p.solution.length === 81 && /^[1-9]+$/.test(p.solution);
  const endlessAll = () => { const e = store.get("endless", {}); return e && typeof e === "object" ? e : {}; };
  const E = (lv) => { const e = endlessAll()[lv]; return e && typeof e === "object" ? e : {}; };
  const setE = (lv, v) => { const all = endlessAll(); all[lv] = v; store.set("endless", all); };
  const stashAll = () => { const s = store.get("stash", {}); return s && typeof s === "object" ? s : {}; };
  const stash = (lv) => (Array.isArray(stashAll()[lv]) ? stashAll()[lv] : []).filter(goodP);
  const setStash = (lv, list) => { const s = stashAll(); s[lv] = list; store.set("stash", s); };
  const pool = {}, busy = {};
  let waitingFor = null;
  function wanted(lv) { return lv === level || lv === waitingFor || !!endlessAll()[lv]; }
  function fill() {
    for (const L of LEVELS) {
      const lv = L.key;
      if (!wanted(lv)) continue;
      const racing = waitingFor === lv ? 3 : 1;
      pool[lv] = pool[lv] || []; busy[lv] = busy[lv] || 0;
      while (busy[lv] < racing && stash(lv).length + busy[lv] < WANT[lv] + (racing - 1)) {
        let w = pool[lv].find((x) => !x.busy);
        if (!w) {
          try { w = new Worker("js/worker.js?v=20261221"); w.onmessage = (e) => { if (!e.data.extra) w.busy = false; made(e.data); }; }
          catch (e) { w = null; }
          if (w) pool[lv].push(w);
        }
        busy[lv]++;
        const seed = (Math.random() * 4294967296) >>> 0;
        if (w) { w.busy = true; w.postMessage({ level: lv, seed }); }
        else { setTimeout(() => made({ level: lv, p: KillerGen.generate(lv, seed), extra: false }), 0); break; }  // no workers
      }
    }
  }
  function made({ level: lv, p, extra }) {
    if (!extra) busy[lv] = Math.max(0, (busy[lv] || 0) - 1);
    if (goodP(p) && WANT[lv] && (!extra || stash(lv).length < WANT[lv])) setStash(lv, stash(lv).concat([p]));
    if (waitingFor === lv && goodP(p)) {
      waitingFor = null;
      if (!$("menu").classList.contains("hidden") && level === lv) openEndless(lv, true);
      else renderEndless();
    } else if (!$("menu").classList.contains("hidden")) renderEndless();
    if (!extra) fill();
  }
  function renderEndless() {
    const e = E(level), wait = waitingFor === level, L = LEVELS.find((x) => x.key === level);
    const btn = $("endlessBtn");
    btn.classList.toggle("waiting", wait);
    const started = goodP(e.cur) && store.get("save-endless-" + level, null);
    $("endlessTitle").textContent = wait ? T.making : `Play a new ${L ? L.name : ""} ${T.puzzleWord}`;
    $("endlessSub").textContent = wait ? (level === "expert" || level === "master" ? "The trickiest ones can take a minute or two the first time" : "Just a moment") : "";
    $("carryBtn").hidden = wait || !started;
    $("eSolved").textContent = e.n || 0; $("eBest").textContent = e.best ? fmt(e.best) : "–";
    fill();
  }
  function openEndless(lv, fresh) {
    const e = E(lv);
    if (fresh || !goodP(e.cur)) {
      const s = stash(lv);
      if (!s.length) { waitingFor = lv; renderEndless(); return; }
      e.cur = s.shift(); setStash(lv, s);
      store.del("save-endless-" + lv);
      setE(lv, e);
      fill();
    }
    startPuzzle(lv, -1, e.cur);
  }

  function fmt(s) {
    const m = Math.floor(s / 60), r = s % 60;
    if (m >= 60) return Math.floor(m / 60) + ":" + String(m % 60).padStart(2, "0") + ":" + String(r).padStart(2, "0");
    return m + ":" + String(r).padStart(2, "0");
  }

  function renderMenu() {
    const done = progress();
    const endless = store.get("mode", "levels") === "endless";
    document.querySelectorAll("#modes .pm-card").forEach((b) => { const on = (b.dataset.m === "endless") === endless; b.classList.toggle("on", on); b.setAttribute("aria-checked", on); });
    const eAll = Object.values(endlessAll()).reduce((a, e) => a + ((e && e.n) || 0), 0);
    $("stLevels").textContent = `${Object.keys(done).length} ${T.progressWord}`;
    $("stEndless").textContent = eAll ? `${eAll} ${T.progressWord}` : "Never runs out";
    const lv = $("levels");
    lv.innerHTML = "";
    LEVELS.forEach((L) => {
      const list = window.PUZZLES[L.key] || [];
      const n = list.filter((_, i) => done[key(L.key, i)]).length;
      const noGivens = list.every((p) => p.cages.every((c) => c.length > 2));
      const b = document.createElement("button");
      b.className = "level" + (L.key === level ? " on" : "");
      const en = E(L.key).n || 0;
      b.innerHTML = `<span class="em">${T.icon(L.em)}</span><span class="nm">${L.name}</span><span class="df">${L.diff}</span><span class="pr">${endless ? `${HOUSE_ICONS.svg("endless")} ${en} ${T.progressWord}` : `${n} / ${list.length} ${T.progressWord}`}</span>${noGivens ? `<span class="ng">${T.noGivens}</span>` : ""}`;
      b.setAttribute("aria-pressed", L.key === level);
      b.onclick = () => { level = L.key; store.set("level", level); renderMenu(); };
      lv.appendChild(b);
    });
    const pk = $("picker");
    pk.innerHTML = "";
    (window.PUZZLES[level] || []).forEach((_, i) => {
      const b = document.createElement("button");
      const d = done[key(level, i)];
      const sv = store.get("save-" + key(level, i), null);
      const saved = sv && sv.id === window.PUZZLES[level][i].solution.slice(0, 27);
      b.className = "pk" + (d ? " done" : saved ? " started" : "");
      b.setAttribute("aria-label", `Puzzle ${i + 1}` + (d ? ", solved" : ""));
      b.innerHTML = `<div class="inner"><span></span><span></span><span></span></div><div class="num">${i + 1}${d ? `<small>${fmt(d)}</small>` : saved ? "<small>in progress</small>" : ""}</div>`;
      b.onclick = () => startPuzzle(level, i);
      pk.appendChild(b);
    });
    $("soundBtnMenu").innerHTML = HOUSE_ICONS.svg(Sound.on ? "sound" : "sound-off");
    document.querySelectorAll(".scene-menu").forEach((el) => { el.innerHTML = T.scene(level); });   // the chosen blend's tin on the counter
    const L = LEVELS.find((x) => x.key === level), list = window.PUZZLES[level] || [];
    $("panelTitle").innerHTML = `${endless ? HOUSE_ICONS.svg("endless") + " Endless" : "Levels"} · ${L ? L.name : ""}`;
    $("panelCnt").textContent = endless ? "never runs out" : `${list.filter((_, i) => done[key(level, i)]).length} of ${list.length} ${T.progressWord}`;
    pk.hidden = endless; $("endlessPanel").hidden = !endless;
    renderEndless();
  }

  // ---------- board building ----------
  // Every cage is a patch in one of FOUR tints. Two cages that share a side never get the same tint (a map can
  // always be coloured with four); where there is a choice, cages that only touch at a corner differ too, and the
  // four tints are used about equally. The tints mean nothing in the puzzle.
  function colourCages(cages, cageOf) {
    const n = cages.length, side = cages.map(() => new Set()), corner = cages.map(() => new Set());
    cages.forEach((cg, k) => cg.cells.forEach((c) => {
      const r = rowOf(c), q = colOf(c);
      for (const [dr, dq] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const rr = r + dr, qq = q + dq;
        if (rr < 0 || rr > 8 || qq < 0 || qq > 8) continue;
        const o = cageOf[rr * 9 + qq];
        if (o !== k) (dr && dq ? corner : side)[k].add(o);
      }
    }));
    const colour = new Array(n).fill(-1), used = [0, 0, 0, 0];
    const free = (k) => [0, 1, 2, 3].filter((c) => ![...side[k]].some((o) => colour[o] === c));
    let steps = 0;
    const go = (left) => {
      if (!left) return true;
      if (++steps > 20000) return false;
      // the cage with the fewest tints still open goes next (then the one with the most neighbours)
      let k = -1, opts = null;
      for (let j = 0; j < n; j++) {
        if (colour[j] >= 0) continue;
        const f = free(j);
        if (k < 0 || f.length < opts.length || (f.length === opts.length && side[j].size > side[k].size)) { k = j; opts = f; }
      }
      const clash = (c) => [...corner[k]].filter((o) => colour[o] === c).length;
      opts.sort((x, y) => clash(x) - clash(y) || used[x] - used[y] || x - y);
      for (const c of opts) {
        colour[k] = c; used[c]++;
        if (go(left - 1)) return true;
        colour[k] = -1; used[c]--;
      }
      return false;
    };
    if (!go(n)) {   // never expected: fall back to a plain pass, still never the same tint across a side where it can be helped
      colour.fill(-1);
      for (let k = 0; k < n; k++) { const f = free(k); colour[k] = f.length ? f[0] : k % 4; }
    }
    return colour;
  }
  // a deeper shade of a tint, for the row, column and box highlight: the same hue, a little darker and richer
  function deeper(hex, dl, ds) {
    const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), mx = Math.max(...v), mn = Math.min(...v), d = mx - mn;
    let h = 0; const l = (mx + mn) / 2, sat = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
    if (d) h = mx === v[0] ? ((v[1] - v[2]) / d + 6) % 6 : mx === v[1] ? (v[2] - v[0]) / d + 2 : (v[0] - v[1]) / d + 4;
    // a nearly white patch has no hue of its own: it deepens to warm cream
    return d < 0.06 ? `hsl(40 ${Math.round(55 + ds * 100)}% ${Math.round((l - dl) * 100)}%)`
      : `hsl(${Math.round(h * 60)} ${Math.round(Math.min(1, sat + ds) * 100)}% ${Math.round((l - dl) * 100)}%)`;
  }

  // The board's own lines are all solid: a thin line between squares and the heavier 3x3 box lines on top.
  // The cages are patches: each square carries its cage's tint, and the cage's outline is a line of stitches a little
  // way INSIDE its own squares (cell = 100 units), so two neighbouring cages show two stitched lines and no stitch
  // ever sits on a grid line.
  function gridLines() {
    let thin = "";
    for (const k of [100, 200, 400, 500, 700, 800]) thin += `M${k} 0V900M0 ${k}H900`;
    const box = [300, 600].map((k) => `M${k} 0V900M0 ${k}H900`).join("");
    return `<path class="ln-thin" d="${thin}"/><path class="ln-box" d="${box}"/>`;
  }
  const INSET = 9;          // how far inside its squares a cage's outline runs (about 3.5px on a phone)
  const NIB = 1.2;          // a side reaches this much past each corner, so the two sides meet with no notch
  const SUM_W = [62, 42, 62], SUM_H = 46;   // room kept clear for the corner sum's tab (1 or 2 digits): the stitching starts after it
  const DASH = 0.082, GAP = 0.1113;        // a stitch and a gap, as parts of a square's side (the round ends add a little to each stitch)
  // a cage's outline as straight runs [x0, y0, x1, y1], each one side of the cage from corner to corner
  function cageRuns(cells, sum) {
    const inCage = new Set(cells), d = INSET, first = Math.min(...cells);
    const has = (r, c) => r >= 0 && r < 9 && c >= 0 && c < 9 && inCage.has(r * 9 + c);
    const lines = {};   // "h" + y or "v" + x  ->  the pieces lying on that line
    // one end of a side, at one square: where it stops depends on how the outline turns there.
    // (sr, sc) steps to the next square along the side, (br, bc) to the square across the side.
    const end = (r, c, sr, sc, br, bc, at, dir) => {
      if (!has(r + sr, c + sc)) return at - dir * (d - NIB);          // an outside corner: turn just inside this square
      if (has(r + sr + br, c + sc + bc)) return at + dir * (d + NIB); // an inside corner: run on into the next square
      return at;                                                     // straight on
    };
    const put = (key, a, b) => (lines[key] = lines[key] || []).push([a, b]);
    for (const i of cells) {
      const r = rowOf(i), c = colOf(i), x0 = c * 100, y0 = r * 100, x1 = x0 + 100, y1 = y0 + 100;
      const tag = i === first;   // the sum sits in this square's top left corner
      if (!has(r - 1, c)) put("h" + (y0 + d), tag ? x0 + (SUM_W[String(sum).length] || SUM_W[0]) : end(r, c, 0, -1, -1, 0, x0, -1), end(r, c, 0, 1, -1, 0, x1, 1));
      if (!has(r + 1, c)) put("h" + (y1 - d), end(r, c, 0, -1, 1, 0, x0, -1), end(r, c, 0, 1, 1, 0, x1, 1));
      if (!has(r, c - 1)) put("v" + (x0 + d), tag ? y0 + SUM_H : end(r, c, -1, 0, 0, -1, y0, -1), end(r, c, 1, 0, 0, -1, y1, 1));
      if (!has(r, c + 1)) put("v" + (x1 - d), end(r, c, -1, 0, 0, 1, y0, -1), end(r, c, 1, 0, 0, 1, y1, 1));
    }
    const runs = [];
    for (const key in lines) {
      const at = +key.slice(1), ps = lines[key].sort((p, q) => p[0] - q[0]);
      let [a, b] = ps[0];
      const out = () => runs.push(key[0] === "h" ? [a, at, b, at] : [at, a, at, b]);
      for (const [p, q] of ps.slice(1)) { if (p <= b + 0.01) b = Math.max(b, q); else { out(); a = p; b = q; } }
      out();
    }
    return runs;
  }
  const runD = (u) => `M${u[0]} ${u[1]}L${u[2]} ${u[3]}`;
  // the stitched outline: every run gets whole stitches, starting and ending on one, so corners look closed
  function cageDashes(runs) {
    return runs.map((u) => {
      const len = (Math.abs(u[2] - u[0]) + Math.abs(u[3] - u[1])) / 100;
      const n = Math.max(1, Math.round((len + GAP) / (DASH + GAP)));
      const k = (len / (n * DASH + (n - 1) * GAP)) * 1.004;   // a hair long, so no stray speck shows after the last dash
      const css = n === 1 ? "none" : `calc(var(--cell) * ${(DASH * k).toFixed(4)}) calc(var(--cell) * ${(GAP * k).toFixed(4)})`;
      return `<path class="ln-cage" style="stroke-dasharray:${css}" d="${runD(u)}"/>`;
    }).join("");
  }

  function buildBoard() {
    endWinShow();
    document.querySelectorAll(".burst").forEach((l) => l.remove());
    const cellsBox = $("cells");
    cellsBox.innerHTML = "";
    cellEls.length = 0;
    const tint = colourCages(cur.cages, cur.cageOf);
    // the blend's four patch tints, and the deeper shade of each for the row/column and the box highlight
    const board = $("board"), pal = (T.patches && T.patches[cur.level]) || T.patches.easy;
    pal.forEach((c, j) => {
      board.style.setProperty("--t" + j, c);
      board.style.setProperty("--t" + j + "d", deeper(c, 0.06, 0.1));
      board.style.setProperty("--t" + j + "b", deeper(c, 0.028, 0.05));
    });
    for (let i = 0; i < 81; i++) {
      const el = document.createElement("div");
      el.className = "cell t" + tint[cur.cageOf[i]];
      el.dataset.i = i;
      el.style.setProperty("--d", ((rowOf(i) + colOf(i)) * 0.07).toFixed(2) + "s");   // the finish hops across the board
      el.innerHTML = `<span class="v"></span><div class="notes">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(() => "<span></span>").join("")}</div>`;
      el.addEventListener("pointerdown", (e) => { e.preventDefault(); select(i); });
      cellsBox.appendChild(el);
      cellEls.push(el);
    }
    cur.cages.forEach((cg, k) => {
      const first = Math.min(...cg.cells);
      const s = document.createElement("span");
      s.className = "sum";
      s.textContent = cg.sum;
      s.id = "sum" + k;
      cellEls[first].appendChild(s);
      cellEls[first].classList.add("has-sum"); // its notes sit below the tag
    });
    const svg = $("cageSvg");
    // the selected cage's solid outline follows the very same inset runs as its dashes, drawn above everything
    const runs = cur.cages.map((cg) => cageRuns(cg.cells, cg.sum));
    svg.innerHTML = gridLines() + runs.map(cageDashes).join("") + runs.map((rs, k) => `<path class="ln-act" id="cp${k}" d="${rs.map(runD).join("")}"/>`).join("");
    $("board").classList.remove("stitched", "skipped");
    document.querySelectorAll(".scene-play").forEach((el) => { el.innerHTML = T.scene(cur.level); });   // this blend's tin on the counter
  }

  // ---------- starting / saving ----------
  // idx: the puzzle's number in the curated list, or -1 with `endless` = the Endless puzzle to play
  function startPuzzle(lv, idx, endless = null) {
    const raw = endless || window.PUZZLES[lv][idx];
    const cages = raw.cages.map((c) => ({ sum: c[0], cells: c.slice(1) }));
    const cageOf = new Array(81);
    cages.forEach((cg, k) => cg.cells.forEach((c) => (cageOf[c] = k)));
    cur = { level: lv, idx, cages, cageOf, solution: raw.solution.split("").map(Number), endless: !!endless };
    let saved = store.get("save-" + sk(), null);
    if (saved && saved.id !== raw.solution.slice(0, 27)) saved = null; // puzzle changed since
    if (saved && !(Array.isArray(saved.v) && saved.v.length === 81 && Array.isArray(saved.n) && saved.n.length === 81)) saved = null; // damaged
    if (saved && !Number.isFinite(saved.t)) saved.t = 0;
    vals = saved ? saved.v.slice() : new Array(81).fill(0);
    notes = saved ? saved.n.slice() : new Array(81).fill(0);
    seconds = saved ? saved.t : 0;
    undo = [];
    won = false;
    hints = saved ? saved.h || 0 : 0;
    clearTimeout(flagTimer); flags.clear(); hinted = -1; tip = "";
    Sound.stopWin();
    sel = saved && saved.s != null ? saved.s : 40;
    const L = LEVELS.find((x) => x.key === lv);
    $("playTitle").innerHTML = endless ? `${T.icon(L.em)} ${L.name} ${HOUSE_ICONS.svg("endless")} ${(E(lv).n || 0) + 1}` : `${T.icon(L.em)} ${L.name} #${idx + 1}`;
    // the win card shows the theme mascot (set in applyTheme)
    $("menu").classList.add("hidden");
    $("play").classList.remove("hidden");
    buildBoard();
    render();
    startTimer();
    if (!endless) store.set("last", [lv, idx]);
    history.replaceState(null, "", "#" + (endless ? "endless-" + lv : key(lv, idx + 1)));
  }

  function save() {
    if (!cur || won) return;
    store.set("save-" + sk(), { v: vals, n: notes, t: seconds, s: sel, h: hints, id: cur.solution.join("").slice(0, 27) });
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
    endWinShow();
    save();
    clearInterval(timerId);
    $("play").classList.add("hidden");
    $("winOverlay").classList.add("hidden");
    $("menu").classList.remove("hidden");
    history.replaceState(null, "", location.pathname);
    renderMenu();
  }

  // ---------- actions ----------
  function pushUndo() {
    undo.push({ v: vals.slice(), n: notes.slice(), s: sel });
    if (undo.length > 500) undo.shift();
  }

  // any move puts the bear's Check or Hint message away
  const quiet = () => { tip = ""; hinted = -1; };
  function select(i) {
    quiet();
    sel = i;
    render();
  }

  // the bear lifts her cup for a sip when a cage adds up (only a picture: the sound and buzz are the cage's own)
  function sip() { const b = $("buddy"); b.classList.remove("sip"); void b.offsetWidth; b.classList.add("sip"); }
  function cageDone(k) {
    const cg = cur.cages[k];
    if (!cg.cells.every((c) => vals[c])) return false;
    const s = cg.cells.reduce((a, c) => a + vals[c], 0);
    return s === cg.sum && new Set(cg.cells.map((c) => vals[c])).size === cg.cells.length;
  }

  function enter(d, asNote) {
    if (won || sel == null) return;
    const i = sel;
    quiet(); flags.delete(i);
    if (asNote) {
      if (vals[i]) return;
      pushUndo();
      notes[i] ^= 1 << d;
      Sound.play("note"); Sound.buzz("select");
    } else {
      if (vals[i] === d) { // tapping the same number again clears it
        pushUndo();
        vals[i] = 0;
        Sound.play("erase"); Sound.buzz("select");
      } else {
        pushUndo();
        const k = cur.cageOf[i];
        const wasDone = cageDone(k);
        vals[i] = d;
        // tidy: remove this number from notes in the row, column, box and cage
        for (const p of PEERS[i]) notes[p] &= ~(1 << d);
        for (const p of cur.cages[k].cells) notes[p] &= ~(1 << d);
        const clash = conflicts().has(i);
        if (clash) { Sound.play("bad"); Sound.buzz("select"); }   // no buzz for the clash itself
        else if (!wasDone && cageDone(k)) {
          Sound.play("cage"); Sound.buzz("light");   // a cage adds up
          const s = $("sum" + k);
          s.classList.remove("pop"); void s.offsetWidth; s.classList.add("pop");
          sip();
        } else { Sound.play("place"); Sound.buzz("select"); }
      }
    }
    render();
    save();
    checkWin();
  }

  function erase() {
    if (won || sel == null) return;
    if (!vals[sel] && !notes[sel]) return;
    quiet(); flags.delete(sel);
    pushUndo();
    if (vals[sel]) vals[sel] = 0; else notes[sel] = 0;
    Sound.play("erase"); Sound.buzz("select");
    render();
    save();
  }

  function doUndo() {
    if (won || !undo.length) return;
    const u = undo.pop();
    quiet(); flags.clear();
    vals = u.v; notes = u.n; sel = u.s;
    Sound.play("erase"); Sound.buzz("light");
    render();
    save();
  }

  function restart() {
    if (won) return;   // a solved puzzle stays solved (undo and erase skip it too)
    if (!confirm("Start this puzzle over? Your numbers and notes will be cleared.")) return;
    pushUndo();
    quiet(); flags.clear();
    vals.fill(0); notes.fill(0);
    seconds = 0;
    Sound.buzz("light");
    render(); save();
  }

  function setPencil(on) {
    pencil = on;
    $("pencilBtn").setAttribute("aria-pressed", on);
    $("pencilState").textContent = on ? "on" : "off";
    $("play").classList.toggle("pencil-on", on);
  }

  // ---------- checking ----------
  function conflicts() {
    const bad = new Set();
    for (let i = 0; i < 81; i++) {
      if (!vals[i]) continue;
      for (const p of PEERS[i]) if (vals[p] === vals[i]) { bad.add(i); bad.add(p); }
    }
    cur.cages.forEach((cg) => {
      const seen = {};
      for (const c of cg.cells) {
        if (!vals[c]) continue;
        if (seen[vals[c]] != null) { bad.add(c); bad.add(seen[vals[c]]); }
        seen[vals[c]] = c;
      }
    });
    return bad;
  }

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
  const winOverBoard = () => cardOverBoard($("winOverlay").querySelector(".card"), $("board"));
  addEventListener("resize", winOverBoard);
  addEventListener("resize", () => { if (cur && !$("play").classList.contains("hidden")) renderHelper(); });   // the helper folds its sets to fit the screen

  function checkWin() {
    if (vals.some((v, i) => v !== cur.solution[i])) return;
    won = true;
    clearInterval(timerId);
    clearTimeout(flagTimer); flags.clear(); tip = "";
    let firstBest = false;
    if (cur.endless) {
      const e = E(cur.level);
      firstBest = !e.best || seconds < e.best;
      if (firstBest) e.best = seconds;
      e.n = (e.n || 0) + 1; e.cur = null;
      setE(cur.level, e);
    } else {
      const done = progress();
      const k = key(cur.level, cur.idx);
      if (!done[k] || seconds < done[k]) done[k] = seconds;
      store.set("done", done);
    }
    store.del("save-" + sk());
    sel = null;
    render();
    // the finish: the numbers hop in a sweep across the board, then the cuckoo clock chimes, and stars and confetti
    // burst out of the board and rain down past the bottom of the screen (a tap or key skips straight to the card)
    const board = $("board");
    board.classList.add("stitched");
    Sound.play("stitch");
    Sound.buzz("medium", 0.06); Sound.buzz("light", 0.7);   // the solve, and the last stitch of the run
    // reduced motion: the card opens at once (no falling icons, no stars); the sounds still play
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let chimed = false;
    const chime = () => { if (!chimed) { chimed = true; Sound.play("win"); } };
    const list = window.PUZZLES[cur.level];
    const more = cur.endless || cur.idx + 1 < list.length;
    $("winText").textContent = T.winText(fmt(seconds)) + (cur.endless ? ` Endless puzzle ${E(cur.level).n}${firstBest ? ", your best yet!" : "."}` : more ? "" : T.lastInLevel);
    $("nextBtn").textContent = more ? "Next puzzle" : T.pickLevel;
    renderHelper();
    const openCard = () => {
      endWinShow();
      if (!won) return;
      // How to play opened during the show: the card waits until it is closed
      if (!$("howOverlay").classList.contains("hidden")) { winLater(300, openCard); return; }
      $("winOverlay").classList.remove("hidden"); winOverBoard(); $("nextBtn").focus();
      Sound.buzz("success");   // the very end
    };
    if (calm) { setTimeout(chime, 1500); openCard(); return; }   // the warm chime keeps its moment
    // the cuckoo clock (js/cuckoo.js) drops in at the top of the board and rocks to the chime; on the hour bell
    // the bird springs out and the stars and confetti burst with it; the card opens once the clock has hopped
    // away, and the rain falls on behind it
    const clock = window.Cuckoo.run({ board, chimeAt: 1500 });
    winLater(1500, chime);
    winLater(clock.hourAt, () => burst(clock.door()));
    // haptics along the clock's own moments (the chime's beats and the heavy hour bell are in Sound.play("win")):
    // it lands on the board, the bird bows "cuck" and "oo", the doors snap shut
    winLater(clock.landAt, () => { Sound.buzz("medium"); Sound.play("land"); });   // and a soft wooden thump to hear
    [clock.cuckAt, clock.ooAt, clock.shutAt].forEach((at) => winLater(at, () => { Sound.buzz("light"); if (at === clock.shutAt) Sound.play("shut"); }));   // the doors click as they shut
    winLater(clock.end, openCard);
    winSkip = () => {
      chime();
      board.classList.add("skipped");   // the finish jumps to its end
      document.querySelectorAll(".burst").forEach((l) => l.remove());
      openCard();
    };
    setTimeout(() => { if (winSkip) { addEventListener("pointerdown", skipWin, true); addEventListener("keydown", skipWin, true); } }, 0);
  }

  // the win show's timers and tap-to-skip
  let winTimers = [], winSkip = null;
  const winLater = (ms, f) => winTimers.push(setTimeout(f, ms));
  function skipWin(e) {
    if (!winSkip) return;
    e.preventDefault(); e.stopPropagation();
    const go = winSkip;
    // the click that follows this tap must not land on the card
    const eat = (ev) => { ev.preventDefault(); ev.stopPropagation(); };
    addEventListener("click", eat, true);
    setTimeout(() => removeEventListener("click", eat, true), 450);
    go();
  }
  function endWinShow() {
    winTimers.forEach(clearTimeout); winTimers = []; winSkip = null;
    window.Cuckoo.stop();
    removeEventListener("pointerdown", skipWin, true); removeEventListener("keydown", skipWin, true);
  }

  // the win burst: stars and confetti pop out of the board together, then rain down past the bottom
  const STAR4 = "M12 0C13 8 16 11 24 12C16 13 13 16 12 24C11 16 8 13 0 12C8 11 11 8 12 0Z";
  const STAR5 = (() => {
    let d = "";
    for (let k = 0; k < 10; k++) {
      const r = k % 2 ? 4.8 : 11.5, a = -Math.PI / 2 + (k * Math.PI) / 5;
      d += (k ? "L" : "M") + (12 + r * Math.cos(a)).toFixed(2) + " " + (12.5 + r * Math.sin(a)).toFixed(2);
    }
    return d + "Z";
  })();
  const STAR_COLOURS = ["#ffc94d", "#f5b82e", "#ffd97a", "#ff8fb1", "#b89cff", "#6fd3a5", "#7cc0ff", "#ffc94d"];
  const starSvg = (k) => `<svg viewBox="-2 -2 28 28"><path d="${k % 3 ? STAR4 : STAR5}" fill="${STAR_COLOURS[k % STAR_COLOURS.length]}" ` +
    `stroke="#7a4e32" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
  // one bit's flight: a quick pop outwards, then air drag slows it and it drifts down at a gentle
  // falling speed, swaying a little, until it is below the bottom of the screen
  function fly(el, x0, y0, size, delay) {
    const W = innerWidth, H = innerHeight;
    const ang = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.5;
    const sp = 0.35 + Math.random() * 0.9;
    const vx = Math.cos(ang) * sp * Math.min(W, 900) * 1.3, vy = Math.sin(ang) * sp * H * (Math.sin(ang) < 0 ? 1.1 : 0.4);
    const fall = H * (0.28 + Math.random() * 0.12), tau = 0.42;
    const sway = 6 + Math.random() * 12, ph = Math.random() * 6.3, spin = (Math.random() - 0.5) * 540;
    const frames = [];
    let t = 0;
    for (;;) {
      const e = 1 - Math.exp(-t / tau);
      const x = x0 + vx * tau * e + Math.sin(t * 3 + ph) * sway * Math.min(1, t);
      const y = y0 + fall * t + (vy - fall) * tau * e;
      const sc = Math.min(1, 0.3 + t * 5);
      frames.push({ transform: `translate(${(x - size / 2).toFixed(1)}px,${(y - size / 2).toFixed(1)}px) rotate(${(spin * t).toFixed(0)}deg) scale(${sc.toFixed(2)})`, offset: t });
      if (y > H + size || t > 9) break;
      t += 0.1;
    }
    frames.forEach((f) => (f.offset /= t));
    el.style.width = el.style.height = size + "px";
    el.animate(frames, { duration: t * 1000, delay: delay * 1000, fill: "both", easing: "linear" });
    return t + delay;
  }
  function burst(door) {
    const box = $("board").getBoundingClientRect();
    const phone = innerWidth < 820;
    const layer = document.createElement("div");
    layer.className = "burst";
    layer.setAttribute("aria-hidden", "true");
    // the bits come out of the nine 3x3 boxes of the board
    const origins = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) origins.push([box.left + box.width * (c + 0.5) / 3, box.top + box.height * (r + 0.5) / 3]);
    // ...and, with the cuckoo clock, the top middle lot is thrown out of the bird's door as it opens
    if (door) origins[1] = door;
    const stars = phone ? 40 : 64, n = stars + (phone ? 32 : 52);
    let end = 0;
    for (let k = 0; k < n; k++) {
      const el = document.createElement("i");
      const star = k < stars;
      const [ox, oy] = origins[k % 9];
      const tight = door && k % 9 === 1 ? 0.2 : 1;
      const jx = (Math.random() - 0.5) * box.width / 4 * tight, jy = (Math.random() - 0.5) * box.height / 4 * tight;
      let size;
      if (star) { el.innerHTML = starSvg(k); size = Math.min(48, (box.width / 9) * (0.55 + Math.random() * 0.45)); }
      else { el.innerHTML = HOUSE_ICONS.svg(T.confetti[k % T.confetti.length]); size = phone ? 30 : 36; }
      layer.appendChild(el);
      end = Math.max(end, fly(el, ox + jx, oy + jy, size, Math.random() * 0.2));
    }
    document.body.appendChild(layer);
    setTimeout(() => layer.remove(), end * 1000 + 200);
  }

  // ---------- combination helper ----------
  function combos(n, sum) {
    const out = [];
    (function rec(start, left, s, acc) {
      if (left === 0) { if (s === sum) out.push(acc.slice()); return; }
      for (let d = start; d <= 9; d++) {
        if (s + d > sum) break;
        acc.push(d); rec(d + 1, left - 1, s + d, acc); acc.pop();
      }
    })(1, n, 0, []);
    return out;
  }

  // What a cage can still be. A way is "left" only if its numbers can really go in the cage's empty squares: each
  // number needs a square whose row, column and 3x3 box don't already show it (numbers on the board count,
  // pencil notes don't). opts[k] = the numbers that can still go in empty[k], as bits.
  function cageWays(cg) {
    const placed = cg.cells.map((c) => vals[c]).filter(Boolean);
    const all = combos(cg.cells.length, cg.sum);
    const empty = cg.cells.filter((c) => !vals[c]);
    const seen = empty.map((c) => PEERS[c].reduce((m, p) => m | (vals[p] ? 1 << vals[p] : 0), 0));
    // can the numbers in rest fill the empty squares from k on (skipping the one held for a trial)?
    const fits = (rest, k, hold) => k === empty.length || (k === hold ? fits(rest, k + 1, hold)
      : rest.some((d, j) => !(seen[k] & (1 << d)) && fits(rest.filter((_, x) => x !== j), k + 1, hold)));
    const clean = new Set(placed).size === placed.length;
    const restOf = (cb) => cb.filter((d) => !placed.includes(d));
    const memo = new Map();
    const ok = (cb) => {
      if (!memo.has(cb)) memo.set(cb, clean && placed.every((v) => cb.includes(v)) && fits(restOf(cb), 0, -1));
      return memo.get(cb);
    };
    const live = all.filter(ok);
    const opts = empty.map((_, k) => {
      let m = 0;
      for (const cb of live) { const rest = restOf(cb); rest.forEach((d, j) => { if (!(m & (1 << d)) && !(seen[k] & (1 << d)) && fits(rest.filter((_, x) => x !== j), 0, k)) m |= 1 << d; }); }
      return m;
    });
    return { placed, all, ok, live, empty, seen, opts, restOf };
  }

  // ---------- Check and Hint (the same two helpers as Number Nook's sum puzzle) ----------
  const flagFor = (cells) => {
    flags = new Set(cells);
    clearTimeout(flagTimer);
    if (cells.length) flagTimer = setTimeout(() => { flags.clear(); if (cur && !won) render(); }, 4500);
  };
  const wrongOnes = () => vals.map((v, i) => (v && v !== cur.solution[i] ? i : -1)).filter((i) => i >= 0);
  function check() {
    if (won || !cur) return;
    const wrong = wrongOnes(), filled = vals.filter(Boolean).length;
    hinted = -1;
    flagFor(wrong);
    if (wrong.length) {
      tip = `${wrong.length} square${wrong.length === 1 ? " needs" : "s need"} another look. ${wrong.length === 1 ? "It's" : "They're"} circled for a moment.`;
      Sound.play("bad"); Sound.buzz("light");
    } else {
      tip = filled ? "Everything you've filled in so far is right." : "Nothing to check yet. Pop in a number first.";
      if (filled) { Sound.play("cage"); Sound.buzz("light"); }
    }
    render();
  }
  function hint() {
    if (won || !cur) return;
    const wrong = wrongOnes();
    if (wrong.length) {   // first things first: one square that is off
      sel = wrong[0]; hinted = -1;
      flagFor([sel]);
      tip = "This square doesn't match the answer yet. Try a different number here first.";
      Sound.play("bad"); Sound.buzz("light");
      render();
      return;
    }
    const h = findHint();
    if (!h) return;
    pushUndo();
    const k = cur.cageOf[h.cell];
    vals[h.cell] = h.digit;
    for (const p of PEERS[h.cell]) notes[p] &= ~(1 << h.digit);
    for (const p of cur.cages[k].cells) notes[p] &= ~(1 << h.digit);
    flagFor([]);
    sel = h.cell; hinted = h.cell; hints++; tip = h.text;   // hints are counted in the save; nothing is ever taken off for them
    Sound.play("cage"); Sound.buzz("light");
    if (cageDone(k)) { const s = $("sum" + k); s.classList.remove("pop"); void s.offsetWidth; s.classList.add("pop"); sip(); }
    render(); save(); checkWin();
  }

  // One square the numbers on the board settle, easiest reason first, said in plain words.
  // Only called when every number on the board is right. Returns { cell, digit, text }.
  const listAnd = (xs) => (xs.length < 2 ? xs.join("") : xs.slice(0, -1).join(", ") + " and " + xs[xs.length - 1]);
  const one = (m) => m && !(m & (m - 1));
  const low = (m) => 31 - Math.clz32(m);
  const HOUSE_WORDS = [["row", rowOf], ["column", colOf], ["3x3 box", boxOf]];
  function findHint() {
    const empties = vals.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
    if (!empties.length) return null;
    // 1. a cage with one square left: take the others away from its sum
    for (const cg of cur.cages) {
      const open = cg.cells.filter((c) => !vals[c]);
      if (open.length !== 1) continue;
      const have = cg.cells.filter((c) => vals[c]).map((c) => vals[c]), got = have.reduce((a, b) => a + b, 0), d = cg.sum - got;
      const text = !have.length ? `This cage is one square on its own, so it is simply its sum: ${d}.`
        : `This cage adds to ${cg.sum} and already has ${have.length > 1 ? have.join(" + ") + " = " : ""}${got}, so its last square is ${cg.sum} − ${got} = ${d}.`;
      return { cell: open[0], digit: d, text };
    }
    // 2. a row, column or box with one square left
    for (const [word, of] of HOUSE_WORDS) for (const i of empties) {
      const mates = PEERS[i].filter((p) => of(p) === of(i));
      if (mates.every((p) => vals[p])) return { cell: i, digit: cur.solution[i], text: `This ${word} has every number but ${cur.solution[i]}, so it goes here.` };
    }
    // what each empty square can still be, from its cage's ways left and its row, column and box
    const cand = new Array(81).fill(0), info = cur.cages.map((cg) => cageWays(cg));
    info.forEach((w) => w.empty.forEach((c, k) => { cand[c] = w.opts[k]; }));
    const where = (c, d) => { for (const [word, of] of HOUSE_WORDS) if (PEERS[c].some((p) => vals[p] === d && of(p) === of(c))) return word; return ""; };
    const sized = (cg) => `This cage of ${cg.cells.length} adding to ${cg.sum}`;
    const multi = [];
    // 3. a cage with one way left, where the other numbers can't go in this square
    for (let q = 0; q < info.length; q++) {
      const w = info[q], cg = cur.cages[q];
      for (let k = 0; k < w.empty.length; k++) {
        if (!one(w.opts[k])) continue;
        const c = w.empty[k], d = low(w.opts[k]);
        if (w.live.length !== 1) { multi.push({ cell: c, digit: d, w, cg }); continue; }
        const others = w.restOf(w.live[0]).filter((x) => x !== d);
        const why = others.map((x) => [x, where(c, x)]);
        let text;
        if (why.every((y) => y[1])) {
          // group the numbers by where they already are: "1 is already in this row"
          const by = {};
          why.forEach(([x, word]) => (by[word] = by[word] || []).push(x));
          const parts = Object.keys(by).map((word) => `${listAnd(by[word])} ${by[word].length > 1 ? "are" : "is"} already in this ${word}`);
          text = `${sized(cg)} can only be ${w.live[0].join("+")}, and ${listAnd(parts)}, so this square is ${d}.`;
        } else if (w.empty.every((_, x) => x === k || w.seen[x] & (1 << d))) {
          text = `${sized(cg)} can only be ${w.live[0].join("+")}. Its other empty ${w.empty.length > 2 ? "squares have" : "square has"} ${d} in ${w.empty.length > 2 ? "their rows, columns or boxes" : "its row, column or box"} already, so ${d} goes here.`;
        } else text = `${sized(cg)} can only be ${w.live[0].join("+")}. Trying those numbers in its empty squares, with what is already in their rows, columns and boxes, only ${d} fits here.`;
        return { cell: c, digit: d, text };
      }
    }
    // 4. a number with one place left in a row, column or box
    for (const [word, of] of HOUSE_WORDS) for (let h = 0; h < 9; h++) {
      const cells = [...Array(81).keys()].filter((i) => of(i) === h);
      for (let d = 1; d <= 9; d++) {
        if (cells.some((i) => vals[i] === d)) continue;
        const spots = cells.filter((i) => !vals[i] && cand[i] & (1 << d));
        if (spots.length === 1) return { cell: spots[0], digit: d, text: `In this ${word}, ${d} has only one place left to go: this square. The other empty squares there can't take ${d}.` };
      }
    }
    // 5. a cage with a few ways left, where only one number fits this square
    if (multi.length) {
      multi.sort((a, b) => a.w.live.length - b.w.live.length);
      const { cell, digit, w, cg } = multi[0];
      const ways = w.live.length <= 4 ? listAnd(w.live.map((cb) => cb.join("+"))) : `${w.live.length} sets of numbers`;
      return { cell, digit, text: `${sized(cg)} can still be ${ways}. With the numbers already in this row, column and box, only ${digit} fits this square.` };
    }
    // 6. follow the puzzle maker's own logic a little further, gentlest step first
    const near = (i) => PEERS[i].filter((p) => vals[p]).length;
    const WHY = [
      "",
      "Crossing off what is already in this row, column and box, and what the cages here can add up to, leaves only {d} for this square.",
      "This one takes a few steps of crossing off around its cage, row, column and box. Only {d} is left for this square.",
      "A tricky one: every row, column and box adds up to 45. Following that across a few of them leaves only {d} here.",
    ];
    try {
      const S = new KillerGen.LogicSolver(cur.cages.map((cg) => ({ sum: cg.sum, cells: cg.cells })));
      for (let i = 0; i < 81; i++) if (vals[i]) S.cand[i] = 1 << vals[i];
      let tier = 1;
      for (let step = 0; step < 600; step++) {
        const got = empties.filter((i) => one(S.cand[i]) && low(S.cand[i]) === cur.solution[i]);
        if (got.length) {
          got.sort((a, b) => near(b) - near(a));
          return { cell: got[0], digit: cur.solution[got[0]], text: WHY[tier].replace("{d}", cur.solution[got[0]]) };
        }
        if (S.t1Pass()) continue;
        if (S.t2Step()) { tier = Math.max(tier, 2); continue; }
        if (S.t3Step()) { tier = 3; continue; }
        break;
      }
    } catch (e) { /* fall through to the plain answer below */ }
    const i = empties.slice().sort((a, b) => near(b) - near(a))[0];
    return { cell: i, digit: cur.solution[i], text: `This one needs a long chain of logic, so here is a square to keep you going: it's ${cur.solution[i]}.` };
  }

  function renderHelper() {
    const head = $("helperHead"), box = $("combos");
    head.classList.toggle("tip", !!tip && !won);
    if (tip && !won) { head.textContent = tip; box.innerHTML = ""; return; }   // the bear's Check or Hint message
    if (sel == null) {
      head.textContent = won ? T.allDone : "Tap a square to see its cage's sums";
      box.innerHTML = won ? `<button class="primary next-inline" id="nextInline">${$("nextBtn").textContent}</button>` : "";
      if (won) $("nextInline").onclick = () => $("nextBtn").click();
      return;
    }
    const cg = cur.cages[cur.cageOf[sel]];
    const { placed, all, ok, live } = cageWays(cg);
    // "only one way left" is said in the head line itself, so the bubble never grows a line for it
    const waysText = !live.length ? "no ways fit just now" : live.length === 1 ? (placed.length < cg.cells.length ? "only 1 way left" : "1 way left") : `${live.length} ways left`;
    head.innerHTML = `Cage of <b>${cg.cells.length}</b> adding to <b>${cg.sum}</b> <span class="hint">· ${waysText}</span>`;
    const max = 14;
    const sorted = live.concat(all.filter((c) => !ok(c)));
    // in a set that still fits, the numbers already in the cage are marked as placed (as in Dim Sum Sums)
    const digitsHtml = (cb) => cb.map((d) => ok(cb) && placed.includes(d) ? `<i class="got" title="already placed">${d}</i>` : d).join(cg.cells.length > 4 ? "" : "+");
    let tail = "";
    if (live.length > 1) {
      const must = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => live.every((cb) => cb.includes(d)) && !placed.includes(d));
      if (must.length) tail = `<div class="must">Every way left uses: <b>${must.join(", ")}</b></div>`;
    }
    // nothing fits: a number somewhere nearby must be off. Said softly, with no buzz.
    if (!live.length) tail = `<div class="must">Hmm, nothing fits here yet. A number nearby may need another look.</div>`;
    const draw = (n) => {
      let html = sorted.slice(0, n).map((cb) => `<span class="combo${ok(cb) ? "" : " no"}">${digitsHtml(cb)}</span>`).join("");
      if (sorted.length > n && (n || live.length)) html += `<span class="combo more">+${sorted.length - n} more</span>`;
      box.innerHTML = html + tail;
    };
    let n = Math.min(max, sorted.length);
    draw(n);
    // on a phone the number pad must stay on screen: fold sets into "+N more", the struck-through ones first
    // (they come last), until the bubble is short enough. Bigger screens have the room and never fold.
    if (innerWidth <= 480) {
      const pad = $("pad"), off = () => pad.getBoundingClientRect().bottom + scrollY > innerHeight + 0.5;
      // at least one set that fits always shows; when nothing fits, the bear's words alone will do
      while (n > (live.length ? 1 : 0) && pad.offsetHeight && off()) draw(--n);
    }
  }

  // ---------- drawing ----------
  function render() {
    const bad = conflicts();
    const sv = sel != null ? vals[sel] : 0;
    const selCage = sel != null ? cur.cageOf[sel] : -1;
    for (let i = 0; i < 81; i++) {
      const el = cellEls[i];
      const line = sel != null && i !== sel && (rowOf(i) === rowOf(sel) || colOf(i) === colOf(sel));
      const inBox = sel != null && i !== sel && !line && boxOf(i) === boxOf(sel);
      el.classList.toggle("sel", i === sel);
      el.classList.toggle("peer", line || inBox);
      el.classList.toggle("line", line); // same row or column
      el.classList.toggle("inbox", inBox); // same 3x3 box only
      el.classList.toggle("same", !!sv && i !== sel && vals[i] === sv);
      el.classList.toggle("bad", bad.has(i));
      el.classList.toggle("flag", flags.has(i));
      el.classList.toggle("hinted", i === hinted);
      el.querySelector(".v").textContent = vals[i] || "";
      const ns = el.querySelector(".notes");
      ns.style.display = vals[i] ? "none" : "";
      const spans = ns.children;
      for (let d = 1; d <= 9; d++) {
        const on = notes[i] >> d & 1;
        spans[d - 1].textContent = on ? d : "";
        spans[d - 1].className = on && sv === d ? "hit" : "";
      }
    }
    cur.cages.forEach((cg, k) => {
      const filled = cg.cells.filter((c) => vals[c]);
      const s = filled.reduce((a, c) => a + vals[c], 0);
      const el = $("sum" + k);
      el.classList.toggle("over", s > cg.sum || (filled.length === cg.cells.length && s !== cg.sum));
      el.classList.toggle("ok", filled.length === cg.cells.length && s === cg.sum && !cg.cells.some((c) => bad.has(c)));
      $("cp" + k).classList.toggle("active", k === selCage);
    });
    // the cookie on the counter loses a bite for every three 3x3 boxes that are full (full, not right: it tells nothing)
    const fullBox = new Array(9).fill(0);
    vals.forEach((v, i) => { if (v) fullBox[boxOf(i)]++; });
    document.querySelectorAll(".scene-play").forEach((el) => { el.dataset.bites = Math.floor(fullBox.filter((c) => c === 9).length / 3); });
    // number pad counts
    const count = new Array(10).fill(0);
    vals.forEach((v) => count[v]++);
    document.querySelectorAll("#pad button").forEach((b) => {
      const d = +b.dataset.d;
      b.classList.toggle("full", count[d] >= 9);
      b.querySelector(".left").textContent = 9 - count[d] > 0 ? 9 - count[d] + " left" : "";
    });
    renderHelper();
  }

  // ---------- inputs ----------
  function buildPad() {
    const pad = $("pad");
    for (let d = 1; d <= 9; d++) {
      const b = document.createElement("button");
      b.dataset.d = d;
      b.innerHTML = `${d}<span class="left"></span>`;
      b.addEventListener("click", () => enter(d, pencil));
      pad.appendChild(b);
    }
  }

  document.addEventListener("keydown", (e) => {
    // Escape closes How to play on the menu too
    if (!$("howOverlay").classList.contains("hidden")) { if (e.key === "Escape") { $("howOverlay").classList.add("hidden"); store.set("seenHow", true); } return; }
    if ($("play").classList.contains("hidden")) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); doUndo(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const m = /^Digit([1-9])$/.exec(e.code) || /^Numpad([1-9])$/.exec(e.code);
    if (m) { e.preventDefault(); enter(+m[1], pencil !== e.shiftKey); return; }
    if (sel == null) sel = 40;
    const r = rowOf(sel), c = colOf(sel);
    const moves = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    if (moves[e.key]) {
      e.preventDefault();
      const [dr, dc] = moves[e.key];
      select(((r + dr + 9) % 9) * 9 + ((c + dc + 9) % 9));
    } else if (["Backspace", "Delete", "0"].includes(e.key)) { e.preventDefault(); erase(); }
    else if (["n", "N", "p", "P", " "].includes(e.key)) { e.preventDefault(); setPencil(!pencil); }
  });

  function toggleSound() {
    const on = Sound.toggle();
    $("soundBtn").innerHTML = HOUSE_ICONS.svg(on ? "sound" : "sound-off");
    $("soundBtnMenu").innerHTML = HOUSE_ICONS.svg(on ? "sound" : "sound-off");
  }

  function applyTheme() {
    $("gameName").textContent = T.title;
    document.querySelector(".mascot").innerHTML = T.ornament;   // the little teacup on the title plate's corner
    document.querySelector("#winOverlay h2").textContent = T.winHeading;
    $("winEmoji").innerHTML = T.mascot("w");
    $("buddy").innerHTML = T.mascot("h");                        // the helper: Jingles, beside her speech bubble
    document.querySelectorAll(".scene").forEach((el) => { el.innerHTML = T.scene(level); });
    $("howClose").textContent = T.howClose;
    const icon = document.querySelector("link[rel=icon]");
    if (icon) icon.href = "data:image/svg+xml," + encodeURIComponent(T.favicon);
  }

  function init() {
    applyTheme();
    buildPad();
    $("pencilBtn").onclick = () => setPencil(!pencil);
    $("eraseBtn").onclick = erase;
    $("undoBtn").onclick = doUndo;
    $("restartBtn").onclick = restart;
    $("backBtn").onclick = toMenu;
    $("winMenuBtn").onclick = toMenu;
    $("admireBtn").onclick = () => $("winOverlay").classList.add("hidden");
    $("nextBtn").onclick = () => {
      $("winOverlay").classList.add("hidden");
      const list = window.PUZZLES[cur.level];
      if (cur.endless) { openEndless(cur.level, true); if (waitingFor) toMenu(); }
      else if (cur.idx + 1 < list.length) startPuzzle(cur.level, cur.idx + 1); else toMenu();
    };
    $("endlessBtn").onclick = () => { if (waitingFor !== level) openEndless(level, true); };
    $("carryBtn").onclick = () => openEndless(level, false);
    document.querySelectorAll("#modes .pm-card").forEach((b) => b.onclick = () => { store.set("mode", b.dataset.m); renderMenu(); });
    const openHow = () => { $("howOverlay").classList.remove("hidden"); $("howOverlay").querySelector(".card").scrollTop = 0; };
    $("howBtn").onclick = openHow;
    $("helpBtn2").onclick = openHow;
    $("hintBtn").onclick = hint;
    $("checkBtn").onclick = check;
    // How to play closes on a tap anywhere: the card itself, its button, or the dimmed page around it (Escape too)
    $("howOverlay").addEventListener("click", () => { $("howOverlay").classList.add("hidden"); store.set("seenHow", true); });
    $("soundBtn").onclick = toggleSound;
    $("soundBtnMenu").onclick = toggleSound;

    // row & column highlight (on by default)
    const showRowCol = () => {
      const on = store.get("rowcol", true);
      document.body.classList.toggle("no-rowcol", !on);
      $("rowColBtn").textContent = "Highlight row & column: " + (on ? "on" : "off");
    };
    $("rowColBtn").onclick = () => { store.set("rowcol", !store.get("rowcol", true)); showRowCol(); };
    showRowCol();
    $("soundBtn").innerHTML = HOUSE_ICONS.svg(Sound.on ? "sound" : "sound-off");
    $("soundBtnMenu").innerHTML = HOUSE_ICONS.svg(Sound.on ? "sound" : "sound-off");
    window.addEventListener("pagehide", save);
    document.addEventListener("visibilitychange", () => { if (document.hidden) save(); });

    // a link like #easy-3 opens that puzzle directly
    const m = /^#([a-z]+)-(\d+)$/.exec(location.hash);
    const me = /^#endless-([a-z]+)$/.exec(location.hash);
    if (m && window.PUZZLES[m[1]] && window.PUZZLES[m[1]][+m[2] - 1]) { level = m[1]; startPuzzle(m[1], +m[2] - 1); }
    else if (me && LEVELS.some((x) => x.key === me[1]) && goodP(E(me[1]).cur)) { level = me[1]; openEndless(me[1], false); }
    else renderMenu();
    setTimeout(fill, 2500);   // make the next puzzles once the page has settled
    if (!store.get("seenHow", false)) openHow();
  }

  // for the test robot, on this computer only: fill in the answer so the win show plays
  if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) window.__patch = { solveIt() { if (!cur) return false; cur.solution.forEach((d, i) => { vals[i] = d; }); checkWin(); return true; } };

  init();
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => Sound.play("tap"));
