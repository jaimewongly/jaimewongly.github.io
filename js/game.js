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
  let cur = null; // { level, idx, cages: [{sum, cells}], cageOf: [], solution: [] }
  let vals = new Array(81).fill(0);
  let notes = new Array(81).fill(0);
  let undo = [];
  let sel = 40;
  let pencil = false;
  let seconds = 0;
  let timerId = null;
  let won = false;

  const cellEls = [];

  // ---------- menu ----------
  function progress() { return store.get("done", {}); }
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
    $("endlessTitle").textContent = wait ? "Stitching a new quilt…" : `Play a new ${L ? L.name : ""} quilt`;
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
      b.innerHTML = `<span class="em">${HOUSE_ICONS.svg(L.em)}</span><span class="nm">${L.name}</span><span class="df">${L.diff}</span><span class="pr">${endless ? `${HOUSE_ICONS.svg("endless")} ${en} ${T.progressWord}` : `${n} / ${list.length} ${T.progressWord}`}</span>${noGivens ? `<span class="ng">${T.noGivens}</span>` : ""}`;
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
    const L = LEVELS.find((x) => x.key === level), list = window.PUZZLES[level] || [];
    $("panelTitle").innerHTML = `${endless ? HOUSE_ICONS.svg("endless") + " Endless" : "Levels"} · ${L ? L.name : ""}`;
    $("panelCnt").textContent = endless ? "never runs out" : `${list.filter((_, i) => done[key(level, i)]).length} of ${list.length} ${T.progressWord}`;
    pk.hidden = endless; $("endlessPanel").hidden = !endless;
    renderEndless();
  }

  // ---------- board building ----------
  function colourCages(cages, cageOf) {
    // greedy colouring so touching cages get different pastel tints
    const colour = new Array(cages.length).fill(-1);
    const order = cages.map((_, k) => k).sort((a, b) => cages[b].cells.length - cages[a].cells.length);
    for (const k of order) {
      const used = new Set();
      for (const c of cages[k].cells) {
        const r = rowOf(c), q = colOf(c);
        for (const [dr, dq] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
          const rr = r + dr, qq = q + dq;
          if (rr < 0 || rr > 8 || qq < 0 || qq > 8) continue;
          const o = cageOf[rr * 9 + qq];
          if (o !== k && colour[o] >= 0) used.add(colour[o]);
        }
      }
      let c = 0;
      while (used.has(c)) c++;
      colour[k] = c % 5;
    }
    return colour;
  }

  function cagePath(cells, inset) {
    // dotted outline drawn just inside the cage's edge (cell = 100 units)
    const inCage = new Set(cells);
    const has = (r, c) => r >= 0 && r < 9 && c >= 0 && c < 9 && inCage.has(r * 9 + c);
    const d = inset;
    let p = "";
    for (const i of cells) {
      const r = rowOf(i), c = colOf(i);
      const x0 = c * 100, y0 = r * 100, x1 = x0 + 100, y1 = y0 + 100;
      // end of a side: inset if the side next to it is a border, flush if it continues,
      // pushed outward on an inside corner
      const endX = (side, dir) => {
        // horizontal edge at row offset `side` (-1 top, +1 bottom), going dir (-1 left, +1 right)
        if (!has(r, c + dir)) return dir < 0 ? x0 + d : x1 - d;
        if (has(r + side, c + dir)) return dir < 0 ? x0 - d : x1 + d;
        return dir < 0 ? x0 : x1;
      };
      const endY = (side, dir) => {
        if (!has(r + dir, c)) return dir < 0 ? y0 + d : y1 - d;
        if (has(r + dir, c + side)) return dir < 0 ? y0 - d : y1 + d;
        return dir < 0 ? y0 : y1;
      };
      if (!has(r - 1, c)) p += `M${endX(-1, -1)} ${y0 + d}H${endX(-1, 1)}`;
      if (!has(r + 1, c)) p += `M${endX(1, -1)} ${y1 - d}H${endX(1, 1)}`;
      if (!has(r, c - 1)) p += `M${x0 + d} ${endY(-1, -1)}V${endY(-1, 1)}`;
      if (!has(r, c + 1)) p += `M${x1 - d} ${endY(1, -1)}V${endY(1, 1)}`;
    }
    return p;
  }

  // the same border as one closed loop per piece, going round clockwise, for the thread chase at the finish
  function cageLoops(cells, inset) {
    const inCage = new Set(cells);
    const has = (r, c) => r >= 0 && r < 9 && c >= 0 && c < 9 && inCage.has(r * 9 + c);
    const edges = [];   // [x0, y0, x1, y1], inside on the right
    for (const i of cells) {
      const r = rowOf(i), c = colOf(i), x = c * 100, y = r * 100;
      if (!has(r - 1, c)) edges.push([x, y, x + 100, y]);
      if (!has(r, c + 1)) edges.push([x + 100, y, x + 100, y + 100]);
      if (!has(r + 1, c)) edges.push([x + 100, y + 100, x, y + 100]);
      if (!has(r, c - 1)) edges.push([x, y + 100, x, y]);
    }
    const from = new Map();
    edges.forEach((e, k) => { const at = e[0] + "," + e[1]; if (!from.has(at)) from.set(at, []); from.get(at).push(k); });
    const used = new Array(edges.length).fill(false), loops = [];
    for (let k0 = 0; k0 < edges.length; k0++) {
      if (used[k0]) continue;
      const loop = [];
      for (let k = k0; k != null && !used[k];) {
        used[k] = true; loop.push(edges[k]);
        k = (from.get(edges[k][2] + "," + edges[k][3]) || []).find((j) => !used[j]);
      }
      // keep only the corners, each pulled in towards the inside of the piece
      const dir = (e) => [Math.sign(e[2] - e[0]), Math.sign(e[3] - e[1])];
      const pts = [];
      loop.forEach((e, k) => {
        const a = dir(loop[(k + loop.length - 1) % loop.length]), b = dir(e);
        if (a[0] === b[0] && a[1] === b[1]) return;
        pts.push(`${e[0] + inset * (-a[1] - b[1])} ${e[1] + inset * (a[0] + b[0])}`);
      });
      if (pts.length > 2) loops.push("M" + pts.join("L") + "Z");
    }
    return loops.join("");
  }

  function buildBoard() {
    endWinShow();
    const cellsBox = $("cells");
    cellsBox.innerHTML = "";
    cellEls.length = 0;
    const tint = colourCages(cur.cages, cur.cageOf);
    for (let i = 0; i < 81; i++) {
      const el = document.createElement("div");
      el.className = "cell t" + tint[cur.cageOf[i]];
      el.dataset.i = i;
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
    svg.innerHTML = cur.cages.map((cg, k) => {
      const first = Math.min(...cg.cells);
      const delay = (colOf(first) + rowOf(first)) * 0.07; // finish animation sweeps across
      return `<path id="cp${k}" style="--d:${delay.toFixed(2)}s" d="${cagePath(cg.cells, 8)}"/>`;
    }).join("");
    // bright thread that chases round every piece once the quilt is stitched (a brown edge, a gold thread)
    $("chaseSvg").innerHTML = cur.cages.map((cg) => {
      const first = Math.min(...cg.cells), d = cageLoops(cg.cells, 8);
      return `<g style="--c:${((colOf(first) + rowOf(first)) * 0.022).toFixed(3)}s"><path class="ch-o" d="${d}"/><path class="ch-i" d="${d}"/></g>`;
    }).join("");
    const board = $("board");
    board.classList.remove("stitched", "chasing", "skipped");
    if (window.ART) window.ART.paint(board, cur.cages, cur.cageOf);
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
    vals = saved ? saved.v.slice() : new Array(81).fill(0);
    notes = saved ? saved.n.slice() : new Array(81).fill(0);
    seconds = saved ? saved.t : 0;
    undo = [];
    won = false;
    Sound.stopWin();
    sel = saved && saved.s != null ? saved.s : 40;
    const L = LEVELS.find((x) => x.key === lv);
    $("playTitle").innerHTML = endless ? `${HOUSE_ICONS.svg(L.em)} ${L.name} ${HOUSE_ICONS.svg("endless")} ${(E(lv).n || 0) + 1}` : `${HOUSE_ICONS.svg(L.em)} ${L.name} #${idx + 1}`;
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
    store.set("save-" + sk(), { v: vals, n: notes, t: seconds, s: sel, id: cur.solution.join("").slice(0, 27) });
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

  function select(i) {
    sel = i;
    render();
  }

  function cageDone(k) {
    const cg = cur.cages[k];
    if (!cg.cells.every((c) => vals[c])) return false;
    const s = cg.cells.reduce((a, c) => a + vals[c], 0);
    return s === cg.sum && new Set(cg.cells.map((c) => vals[c])).size === cg.cells.length;
  }

  function enter(d, asNote) {
    if (won || sel == null) return;
    const i = sel;
    if (asNote) {
      if (vals[i]) return;
      pushUndo();
      notes[i] ^= 1 << d;
      Sound.play("note");
    } else {
      if (vals[i] === d) { // tapping the same number again clears it
        pushUndo();
        vals[i] = 0;
        Sound.play("erase");
      } else {
        pushUndo();
        const k = cur.cageOf[i];
        const wasDone = cageDone(k);
        vals[i] = d;
        // tidy: remove this number from notes in the row, column, box and cage
        for (const p of PEERS[i]) notes[p] &= ~(1 << d);
        for (const p of cur.cages[k].cells) notes[p] &= ~(1 << d);
        const clash = conflicts().has(i);
        if (clash) Sound.play("bad");
        else if (!wasDone && cageDone(k)) {
          Sound.play("cage");
          const s = $("sum" + k);
          s.classList.remove("pop"); void s.offsetWidth; s.classList.add("pop");
        } else Sound.play("place");
      }
    }
    render();
    save();
    checkWin();
  }

  function erase() {
    if (won || sel == null) return;
    if (!vals[sel] && !notes[sel]) return;
    pushUndo();
    if (vals[sel]) vals[sel] = 0; else notes[sel] = 0;
    Sound.play("erase");
    render();
    save();
  }

  function doUndo() {
    if (won || !undo.length) return;
    const u = undo.pop();
    vals = u.v; notes = u.n; sel = u.s;
    Sound.play("erase");
    render();
    save();
  }

  function restart() {
    if (!confirm("Start this puzzle over? Your numbers and notes will be cleared.")) return;
    pushUndo();
    vals.fill(0); notes.fill(0);
    seconds = 0;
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

  function checkWin() {
    if (vals.some((v, i) => v !== cur.solution[i])) return;
    won = true;
    clearInterval(timerId);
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
    // the finish: the quilt stitches itself together, stars sparkle, then a bright thread chases round
    // every piece; the card opens once the chase has run (a tap or key skips straight to the card)
    const board = $("board");
    board.classList.add("stitched");
    Sound.play("stitch");
    // reduced motion: the card opens at once (no falling icons, no stars, no chase); the sounds still play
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
      if (!calm) celebrate();
      $("winOverlay").classList.remove("hidden"); winOverBoard(); $("nextBtn").focus();
    };
    if (calm) { setTimeout(chime, 1500); openCard(); return; }   // the warm chime keeps its moment
    winLater(1500, () => { chime(); sprinkleStars(); }); // stars sparkle with the warm chime
    winLater(CHASE_AT, () => board.classList.add("chasing"));
    winLater(CHASE_AT + CHASE_RUN, openCard);
    winSkip = () => {
      chime();
      board.classList.remove("chasing");
      board.classList.add("skipped");   // the stitching jumps to its finished look
      document.querySelectorAll(".stars").forEach((l) => l.remove());
      openCard();
    };
    setTimeout(() => { if (winSkip) { addEventListener("pointerdown", skipWin, true); addEventListener("keydown", skipWin, true); } }, 0);
  }

  // the win show's timers and tap-to-skip
  const CHASE_AT = 1650, CHASE_RUN = 1450;   // the chase ripples over ~0.35 s, each piece runs 1.1 s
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
    removeEventListener("pointerdown", skipWin, true); removeEventListener("keydown", skipWin, true);
  }

  // little 4- and 5-point stars that pop out across the board as the quilt appears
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
  function sprinkleStars() {
    const box = $("board").getBoundingClientRect();
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const n = calm ? 10 : window.innerWidth < 820 ? 24 : 40;
    const layer = document.createElement("div");
    layer.className = "stars" + (calm ? " calm" : "");
    Object.assign(layer.style, { left: box.left + "px", top: box.top + "px", width: box.width + "px", height: box.height + "px" });
    let html = "";
    for (let k = 0; k < n; k++) {
      const size = (box.width / 9) * (0.38 + Math.random() * 0.4);
      const col = STAR_COLOURS[k % STAR_COLOURS.length];
      const ang = Math.random() * Math.PI * 2, dist = box.width * (0.05 + Math.random() * 0.12);
      html += `<svg viewBox="0 0 24 24" style="left:${(4 + Math.random() * 92).toFixed(1)}%;top:${(4 + Math.random() * 92).toFixed(1)}%;` +
        `width:${size.toFixed(1)}px;height:${size.toFixed(1)}px;--dx:${(Math.cos(ang) * dist).toFixed(1)}px;` +
        `--dy:${(Math.abs(Math.sin(ang)) * dist * 0.6 + box.width * 0.06).toFixed(1)}px;--rot:${(Math.random() * 120 - 60).toFixed(0)}deg;` +
        `--dur:${(1.5 + Math.random()).toFixed(2)}s;--delay:${(Math.random() * 0.6).toFixed(2)}s">` +
        `<path d="${k % 3 ? STAR4 : STAR5}" fill="${col}" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
    }
    layer.innerHTML = html;
    document.body.appendChild(layer);
    setTimeout(() => layer.remove(), 3400);
  }

  function celebrate() {
    const box = $("confetti");
    const bits = T.confetti;
    const count = window.innerWidth < 820 ? 22 : 40;
    for (let n = 0; n < count; n++) {
      const e = document.createElement("i");
      e.innerHTML = HOUSE_ICONS.svg(bits[n % bits.length]);
      e.style.left = Math.random() * 100 + "vw";
      e.style.animationDuration = 2.2 + Math.random() * 2 + "s";
      e.style.animationDelay = Math.random() * 0.8 + "s";
      box.appendChild(e);
      setTimeout(() => e.remove(), 5200);
    }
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

  function renderHelper() {
    const head = $("helperHead"), box = $("combos");
    if (sel == null) {
      head.textContent = won ? T.allDone : "Tap a square to see its cage's sums";
      box.innerHTML = won ? `<button class="primary next-inline" id="nextInline">${$("nextBtn").textContent}</button>` : "";
      if (won) $("nextInline").onclick = () => $("nextBtn").click();
      return;
    }
    const cg = cur.cages[cur.cageOf[sel]];
    const placed = cg.cells.map((c) => vals[c]).filter(Boolean);
    const all = combos(cg.cells.length, cg.sum);
    const ok = (cb) => placed.every((v) => cb.includes(v)) && new Set(placed).size === placed.length;
    const live = all.filter(ok);
    head.innerHTML = `Cage of <b>${cg.cells.length}</b> adding to <b>${cg.sum}</b> <span class="hint">· ${live.length} way${live.length === 1 ? "" : "s"} left</span>`;
    const max = 14;
    const sorted = live.concat(all.filter((c) => !ok(c)));
    let html = sorted.slice(0, max).map((cb) => `<span class="combo${ok(cb) ? "" : " no"}">${cb.join(cg.cells.length > 4 ? "" : "+")}</span>`).join("");
    if (sorted.length > max) html += `<span class="combo more">+${sorted.length - max} more</span>`;
    if (live.length > 1) {
      const must = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => live.every((cb) => cb.includes(d)) && !placed.includes(d));
      if (must.length) html += `<div class="must">Every way left uses: <b>${must.join(", ")}</b></div>`;
    }
    box.innerHTML = html;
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
    if ($("play").classList.contains("hidden")) return;
    if (!$("howOverlay").classList.contains("hidden")) { if (e.key === "Escape") $("howOverlay").classList.add("hidden"); return; }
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
    document.querySelector(".mascot").innerHTML = T.mascot;   // the little spool on the title plate's corner
    document.querySelector("#winOverlay h2").textContent = T.winHeading;
    $("winEmoji").innerHTML = T.mascot;
    $("howClose").textContent = T.howClose;
    const icon = document.querySelector("link[rel=icon]");
    if (icon) icon.href = `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>${T.favicon}</text></svg>`;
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
    const openHow = () => $("howOverlay").classList.remove("hidden");
    $("howBtn").onclick = openHow;
    $("helpBtn2").onclick = openHow;
    $("howClose").onclick = () => { $("howOverlay").classList.add("hidden"); store.set("seenHow", true); };
    $("howOverlay").addEventListener("click", (e) => { if (e.target.id === "howOverlay") $("howOverlay").classList.add("hidden"); });
    $("soundBtn").onclick = toggleSound;
    $("soundBtnMenu").onclick = toggleSound;
    // board look: plain pastel (default), faded fabric or bright fabric; the quilt shows in full when you finish
    const LOOKS = ["plain", "faded", "bright"], LOOK_NAMES = { plain: "plain", faded: "faded fabric", bright: "bright fabric" };
    const showLook = () => {
      let look = store.get("board", "plain");
      if (!LOOKS.includes(look)) look = "plain";
      LOOKS.forEach((l) => document.body.classList.toggle("board-" + l, l === look));
      $("boardBtn").textContent = "Board: " + LOOK_NAMES[look];
    };
    $("boardBtn").onclick = () => {
      const look = store.get("board", "plain");
      store.set("board", LOOKS[(LOOKS.indexOf(look) + 1) % LOOKS.length]);
      showLook();
    };
    showLook();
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

  init();
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => Sound.play("tap"));
