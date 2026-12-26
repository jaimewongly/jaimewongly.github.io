(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const PUZ = window.PUZZLES;
  const EMPTY = 0, SEA = 1, DOT = 2;
  const SAVE_KEY = "little-lagoons-v1";

  // ---------- saving ----------
  let save = { solved: {}, prog: {}, checks: true };
  try { Object.assign(save, JSON.parse(localStorage.getItem(SAVE_KEY)) || {}); } catch (e) { /* fresh start */ }
  for (const k of ["solved", "prog"]) if (!save[k] || typeof save[k] !== "object") save[k] = {};   // a damaged save never stops the game
  // Endless: per difficulty { n: lagoons found, best: seconds, cur: the puzzle being played }; stash: puzzles made ahead
  if (!save.endless || typeof save.endless !== "object") save.endless = {};
  if (!save.stash || typeof save.stash !== "object") save.stash = {};
  const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* private mode */ } };

  // ---------- puzzle helpers ----------
  const byDiff = { Easy: [], Medium: [], Hard: [] };
  PUZ.forEach((p, id) => {
    p.id = id;
    p.num = byDiff[p.difficulty].push(p);
    prep(p);
  });
  function prep(p) {
    p.clueAt = [];
    p.sol = [];
    for (let r = 0; r < p.h; r++) for (let c = 0; c < p.w; c++) {
      const ch = p.clues[r][c];
      p.clueAt.push(ch === "." ? 0 : parseInt(ch, 36));
      p.sol.push(p.solution[r][c] === "~" ? SEA : DOT);
    }
    return p;
  }
  // where a puzzle's progress is saved: curated ones by number, Endless ones by difficulty
  const sid = (p) => (p.endless ? "endless-" + p.difficulty : p.id);
  const goodPuzzle = (p, d) => p && p.difficulty === d && Array.isArray(p.clues) && Array.isArray(p.solution) &&
    p.clues.length === p.h && p.solution.length === p.h && p.clues.every((r) => typeof r === "string" && r.length === p.w);
  const neighbours = (p, i) => {
    const r = Math.floor(i / p.w), c = i % p.w, out = [];
    if (r > 0) out.push(i - p.w);
    if (r < p.h - 1) out.push(i + p.w);
    if (c > 0) out.push(i - 1);
    if (c < p.w - 1) out.push(i + 1);
    return out;
  };
  const fmtTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  function rand(seed) { // small repeatable random numbers, so decorations stay put
    let x = seed * 9301 + 49297;
    return () => ((x = (x * 9301 + 49297) % 233280) / 233280);
  }

  // ---------- home screen ----------
  let diff = "Easy";
  $("#home-mascot").innerHTML = ART.crab("happy");
  // Capy the capybara hosts: he peeks up beside the tips, and waves on the win card
  $("#host-capy").innerHTML = MASCOTS.build(MASCOTS.A.capy, "idle", { vb: "14 22 172 162" });
  $("#win-mascot").innerHTML = MASCOTS.build(MASCOTS.A.capy, "tada", { vb: "-10 0 220 250", mood: "happy" });

  function renderHome() {
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.dataset.diff === diff));
    const endless = save.mode === "endless";
    document.querySelectorAll("#modes .pm-card").forEach((b) => { const on = b.dataset.m === save.mode; b.classList.toggle("on", on); b.setAttribute("aria-checked", on); });
    const eAll = Object.values(save.endless).reduce((a, e) => a + ((e && e.n) || 0), 0);
    $("#st-levels").textContent = `${Object.keys(save.solved).length} found`;
    $("#st-endless").textContent = eAll ? `${eAll} found` : "Never runs out";
    $("#panel-title").innerHTML = (endless ? HOUSE_ICONS.svg("endless") + " Endless · " : "Levels · ") + diff;
    const inDiff = byDiff[diff].filter((p) => save.solved[p.id] != null).length;
    $("#panel-cnt").textContent = endless ? "never runs out" : `${inDiff} of ${byDiff[diff].length} found`;
    $("#levels").hidden = endless; $("#endless-panel").hidden = !endless;
    $(".panel").classList.toggle("short", endless);   // Endless needs no scrolling room
    const box = $("#levels");
    box.innerHTML = "";
    byDiff[diff].forEach((p) => {
      const b = document.createElement("button");
      b.className = "level";
      const solved = save.solved[p.id] != null;
      if (!solved && save.prog[p.id]) b.classList.add("inprog");
      const mini = document.createElement("div");
      mini.className = "mini";
      mini.style.gridTemplateColumns = `repeat(${p.w}, 1fr)`;
      for (let i = 0; i < p.w * p.h; i++) {
        const cell = document.createElement("i");
        if (solved) cell.className = p.sol[i] === SEA ? "s" : "l";
        else if (p.clueAt[i]) cell.className = "l";
        mini.appendChild(cell);
      }
      b.innerHTML = `<span class="num">${p.num}</span>`;
      b.appendChild(mini);
      b.insertAdjacentHTML("beforeend", `<span class="size">${p.w} × ${p.h}${solved ? " · " + fmtTime(save.solved[p.id]) : ""}</span>`);
      if (solved) b.insertAdjacentHTML("beforeend", `<span class="badge">${ART.shell}</span>`);
      b.addEventListener("click", () => openPuzzle(p.id));
      box.appendChild(b);
    });
    renderEndless();
    const done = Object.keys(save.solved).length;
    $("#progress-note").textContent = done ? `${done} of ${PUZ.length} lagoons found` : `${PUZ.length} puzzles to explore`;
  }
  document.querySelectorAll(".tab").forEach((t) => t.addEventListener("click", () => { diff = t.dataset.diff; renderHome(); }));
  if (save.mode !== "endless") save.mode = "levels";
  document.querySelectorAll("#modes .pm-card").forEach((b) => b.addEventListener("click", () => { save.mode = b.dataset.m; persist(); renderHome(); }));

  // ---------- Endless: a fresh lagoon every time ----------
  // A Web Worker runs the same maker and checks as tools/generate.py and keeps a few puzzles ready.
  const WANT = { Easy: 1, Medium: 1, Hard: 2 };
  // Workers per difficulty, so a slow Hard never holds up an Easy. While Jaime is waiting for one,
  // three race (how long a Hard takes varies a lot from seed to seed) and the first one wins.
  const pool = { Easy: [], Medium: [], Hard: [] }, busy = { Easy: 0, Medium: 0, Hard: 0 };
  let waitingFor = null;
  const E = (d) => (save.endless[d] = save.endless[d] && typeof save.endless[d] === "object" ? save.endless[d] : {});
  const stash = (d) => (save.stash[d] = (Array.isArray(save.stash[d]) ? save.stash[d] : []).filter((p) => goodPuzzle(p, d)));
  function fill() {
    for (const d of ["Easy", "Medium", "Hard"]) {
      const racing = waitingFor === d ? 3 : 1;
      while (busy[d] < racing && stash(d).length + busy[d] < WANT[d] + (racing - 1)) {
        let w = pool[d].find((x) => !x.busy);
        if (!w) {
          try { w = new Worker("js/worker.js?v=20261221"); w.onmessage = (e) => { w.busy = false; made(e.data); }; }
          catch (e) { w = null; }
          if (w) pool[d].push(w);
        }
        busy[d]++;
        const seed = (Math.random() * 4294967296) >>> 0;
        if (w) { w.busy = true; w.postMessage({ diff: d, seed }); }
        else { setTimeout(() => made({ diff: d, puzzle: LagoonGen.generate(d, seed) }), 0); break; }  // no workers: make it here
      }
    }
  }
  function made({ diff: d, puzzle }) {
    busy[d] = Math.max(0, busy[d] - 1);
    if (puzzle) { stash(d).push(puzzle); persist(); }
    if (waitingFor === d && puzzle) {
      waitingFor = null;
      if ($("#home").classList.contains("active") && diff === d) openEndless(d, true);
      else renderEndless();
    }
    fill();
  }
  function renderEndless() {
    const e = E(diff), btn = $("#endless-btn");
    const wait = waitingFor === diff;
    btn.classList.toggle("waiting", wait);
    $("#endless-title").textContent = wait ? "Charting a new lagoon…" : "Play a new lagoon";
    $("#endless-sub").textContent = wait ? (diff === "Hard" ? "Hard ones can take up to a minute the first time" : "Just a moment") : "";
    $("#carry-btn").hidden = wait || !(goodPuzzle(e.cur, diff) && save.prog["endless-" + diff]);
    $("#e-found").textContent = e.n || 0; $("#e-best").textContent = e.best ? fmtTime(e.best) : "–";
  }
  function openEndless(d, fresh) {
    const e = E(d);
    if (fresh || !goodPuzzle(e.cur, d)) {
      const s = stash(d);
      if (!s.length) { waitingFor = d; renderEndless(); fill(); return; }
      e.cur = s.shift();
      delete save.prog["endless-" + d];
      persist();
      fill();
    }
    const p = prep(Object.assign({}, e.cur));
    p.endless = true; p.id = 1000 + (e.n || 0); p.num = (e.n || 0) + 1;
    openPuzzle(p);
  }
  $("#endless-btn").addEventListener("click", () => { if (waitingFor !== diff) openEndless(diff, true); });
  $("#carry-btn").addEventListener("click", () => openEndless(diff, false));
  setTimeout(fill, 2500);   // make a few ahead once the page has settled

  function show(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("active", s.id === id));
    window.scrollTo(0, 0);   // a phone held sideways scrolls the page: each screen opens at its top
  }

  // ---------- playing ----------
  let P = null, grid = [], cells = [], undo = [], redo = [], won = false, seconds = 0, hints = 0, timerId = null;
  const board = $("#board");

  function openPuzzle(id) {
    P = typeof id === "object" ? id : PUZ[id];
    diff = P.difficulty;
    const prog = save.prog[sid(P)];
    grid = P.clueAt.map((v) => (v ? DOT : EMPTY));
    if (prog && prog.g && prog.g.length === grid.length) grid = prog.g.split("").map(Number);
    P.clueAt.forEach((v, i) => { if (v) grid[i] = DOT; });
    seconds = prog ? prog.t || 0 : 0;
    hints = prog ? prog.h || 0 : 0;
    undo = []; redo = []; won = false;
    stopShow(); stopWin();
    $("#play-name").textContent = P.endless ? `Endless ${P.difficulty}` : `${P.difficulty} ${P.num}`;
    $("#play-sub").innerHTML = `${P.w} × ${P.h}` + (P.endless ? ` · ${HOUSE_ICONS.svg("endless")} ${P.num}` : "");
    buildBoard();
    show("play");
    sizeBoard();
    refresh();
    startTimer();
  }

  function buildBoard() {
    board.innerHTML = "";
    board.className = "";
    board.style.gridTemplateColumns = `repeat(${P.w}, var(--cell))`;
    cells = [];
    for (let i = 0; i < P.w * P.h; i++) {
      const d = document.createElement("div");
      d.className = "cell";
      d.dataset.i = i;
      if (P.clueAt[i]) {
        d.classList.add("clue");
        d.innerHTML = `<span>${P.clueAt[i]}</span>`;
      }
      board.appendChild(d);
      cells.push(d);
    }
    rimKey = "";
  }

  // Capy's tips on a fresh board: the rules, as How to play gives them
  const TIPS = [
    "Every island holds exactly one number.", "Each number says how many squares its island has.",
    "Islands never touch side by side, but corners are fine.", "All the sea joins up into one sea.",
    "No pools: the sea never makes a solid 2 × 2 block.",
  ];

  function sizeBoard() {
    if (!P) return;
    const wrap = $("#board-wrap");
    const gap = 3, pad = 16 + 26;   // (+26: room for the sandy shore drawn round the board, so it never runs off the screen)
    const cw = (wrap.clientWidth - pad - gap * (P.w - 1)) / P.w;
    const ch = (wrap.clientHeight - pad - gap * (P.h - 1)) / P.h;
    const max = parseFloat(getComputedStyle(wrap).getPropertyValue("--cell-max")) || 84;   // bigger on tablets (css)
    const size = Math.max(22, Math.min(max, Math.floor(Math.min(cw, ch))));
    // a solved board has no gaps, so its squares grow to keep the same outer size (as reveal() does)
    board.style.setProperty("--cell", (won ? Math.round(size + gap * (P.w - 1) / P.w) : size) + "px");
    drawRim();
  }
  window.addEventListener("resize", sizeBoard);
  // the lagoon's shore round the board (art.js): redrawn whenever the board's size changes, never touched by taps
  let rimKey = "";
  function drawRim() {
    if (!P || !window.ART || !ART.rim) return;
    const W = board.offsetWidth, H = board.offsetHeight, key = `${sid(P)}|${W}|${H}`;
    let el = board.querySelector(".rim");
    if (el && key === rimKey) return;
    if (!el) { el = document.createElement("div"); el.className = "rim"; board.appendChild(el); }
    rimKey = key;
    const M = 14;
    el.innerHTML = ART.rim(W, H, rand((P.w * 31 + P.h * 7 + (P.num || 0) * 13) | 0), M);
  }
  if (window.ResizeObserver) new ResizeObserver(() => drawRim()).observe(board);

  function startTimer() {
    clearInterval(timerId);
    $("#timer").textContent = fmtTime(seconds);
    timerId = setInterval(() => {
      if (won || document.hidden || !$("#play").classList.contains("active")) return;
      seconds++;
      $("#timer").textContent = fmtTime(seconds);
      if (seconds % 5 === 0) saveProgress();
    }, 1000);
  }

  function saveProgress() {
    if (!P || won) return;
    if (grid.every((v, i) => v === (P.clueAt[i] ? DOT : EMPTY))) delete save.prog[sid(P)];
    else save.prog[sid(P)] = { g: grid.join(""), t: seconds, h: hints };
    persist();
  }

  // ---------- rule checking ----------
  function analyse() {
    const n = grid.length, bad = new Set(), done = new Set();
    const msgs = [];
    // 2x2 pools
    for (let r = 0; r < P.h - 1; r++) for (let c = 0; c < P.w - 1; c++) {
      const i = r * P.w + c, blk = [i, i + 1, i + P.w, i + P.w + 1];
      if (blk.every((j) => grid[j] === SEA)) { blk.forEach((j) => bad.add(j)); msgs.push("There's a 2 × 2 pool of sea. Pools aren't allowed!"); }
    }
    // islands made of numbers and dots
    const seen = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      if (seen[i] || grid[i] !== DOT) continue;
      const comp = [], stack = [i];
      let open = false;
      seen[i] = 1;
      while (stack.length) {
        const j = stack.pop();
        comp.push(j);
        for (const k of neighbours(P, j)) {
          if (grid[k] === EMPTY) open = true;
          if (!seen[k] && grid[k] === DOT) { seen[k] = 1; stack.push(k); }
        }
      }
      const clues = comp.filter((j) => P.clueAt[j]);
      let wrong = false;
      if (clues.length > 1) { wrong = true; msgs.push("Two numbers are joined in one island. Each island gets one number."); }
      else if (clues.length === 1) {
        const want = P.clueAt[clues[0]];
        if (comp.length > want) { wrong = true; msgs.push(`An island is bigger than its ${want}.`); }
        else if (!open && comp.length < want) { wrong = true; msgs.push(`An island is walled in by sea before it reaches ${want}.`); }
        else if (comp.length === want) done.add(clues[0]);
      } else if (!open) { wrong = true; msgs.push("Some island dots are cut off from every number."); }
      if (wrong) comp.forEach((j) => bad.add(j));
    }
    // the sea must stay in one piece
    const seaComps = [];
    const seen2 = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      if (seen2[i] || grid[i] !== SEA) continue;
      const comp = [], stack = [i];
      let open = false;
      seen2[i] = 1;
      while (stack.length) {
        const j = stack.pop();
        comp.push(j);
        for (const k of neighbours(P, j)) {
          if (grid[k] === EMPTY) open = true;
          if (!seen2[k] && grid[k] === SEA) { seen2[k] = 1; stack.push(k); }
        }
      }
      seaComps.push({ comp, open });
    }
    if (seaComps.length > 1) {
      seaComps.forEach(({ comp, open }) => {
        if (!open) { comp.forEach((j) => bad.add(j)); msgs.push("Some sea is trapped. All the sea has to join up."); }
      });
    }
    return { bad, done, msgs };
  }

  function isSolved() {
    return grid.every((v, i) => (v === SEA) === (P.sol[i] === SEA));
  }

  function refresh() {
    const a = analyse();
    const checks = save.checks !== false;
    cells.forEach((d, i) => {
      d.classList.toggle("sea", grid[i] === SEA);
      d.classList.toggle("dot", grid[i] === DOT && !P.clueAt[i]);
      // once solved, every island is complete, even ones left without dots
      d.classList.toggle("bad", !won && checks && a.bad.has(i));
      d.classList.toggle("done", won ? P.clueAt[i] > 0 : a.done.has(i) && !(checks && a.bad.has(i)));
    });
    $("#undo-btn").disabled = !undo.length || won;
    $("#redo-btn").disabled = !redo.length || won;
    $("#hint-btn").disabled = won;
    $("#reset-btn").disabled = won;
    $("#check-btn").disabled = won;
    $("#check-btn").setAttribute("aria-pressed", checks ? "true" : "false");
    const st = $("#status");
    if (won) return;
    st.className = "status";
    if (checks && a.msgs.length) { st.textContent = a.msgs[0]; st.classList.add("bad"); }
    else if (grid.some((v) => v === SEA)) {
      const left = grid.filter((v, i) => v === EMPTY).length;
      st.textContent = left ? `${left} square${left === 1 ? "" : "s"} still blank.` : "Hmm, every square is filled but something's not quite right.";
    } else st.textContent = Object.keys(save.solved).length ? TIPS[(P.num || 0) % TIPS.length] : "Tap a square to make it sea. Tap again for an island dot.";
    if (isSolved()) win();
  }

  // ---------- input: tap, drag, right-click, long-press ----------
  let stroke = null, pressTimer = null;
  function cellFromPoint(x, y) {
    const el = document.elementFromPoint(x, y);
    const c = el && el.closest && el.closest(".cell");
    return c && c.parentNode === board ? +c.dataset.i : -1;
  }
  function paint(i) {
    if (i < 0 || P.clueAt[i] || !stroke || stroke.cells.has(i)) return;
    stroke.cells.add(i);
    if (grid[i] === stroke.target) return;
    stroke.changes.push([i, grid[i], stroke.target]);
    grid[i] = stroke.target;
    buzz("select");   // one tick per square that changes, tapped or dragged over
    refresh();
  }
  board.addEventListener("pointerdown", (e) => {
    if (won || !P) return;
    const i = cellFromPoint(e.clientX, e.clientY);
    if (i < 0 || P.clueAt[i]) return;
    e.preventDefault();
    try { board.setPointerCapture(e.pointerId); } catch (err) { /* fine without it */ }
    const target = e.button === 2 ? (grid[i] === DOT ? EMPTY : DOT) : (grid[i] + 1) % 3;
    stroke = { target, cells: new Set(), changes: [], start: i, before: grid[i] };
    sound(target);
    paint(i);
    clearTimeout(pressTimer);
    if (e.pointerType !== "mouse") {
      pressTimer = setTimeout(() => {
        if (!stroke || stroke.cells.size !== 1) return;
        // long press: drop a dot instead
        stroke.target = DOT;
        stroke.changes = stroke.before === DOT ? [] : [[i, stroke.before, DOT]];
        grid[i] = DOT;
        if (navigator.vibrate) navigator.vibrate(15);
        refresh();
      }, 450);
    }
  });
  board.addEventListener("pointermove", (e) => {
    if (!stroke) return;
    const i = cellFromPoint(e.clientX, e.clientY);
    if (i !== stroke.start && i >= 0) clearTimeout(pressTimer);
    paint(i);
  });
  const endStroke = () => {
    clearTimeout(pressTimer);
    if (!stroke) return;
    if (stroke.changes.length) { undo.push(stroke.changes); redo = []; }
    stroke = null;
    saveProgress();
    refresh();
  };
  board.addEventListener("pointerup", endStroke);
  board.addEventListener("pointercancel", endStroke);
  board.addEventListener("contextmenu", (e) => e.preventDefault());

  function applyChanges(list, back) {
    const ch = back ? [...list].reverse() : list;
    ch.forEach(([i, from, to]) => { grid[i] = back ? from : to; });
  }
  function doUndo() { if (!undo.length || won) return; buzz("light"); const c = undo.pop(); applyChanges(c, true); redo.push(c); saveProgress(); refresh(); }
  function doRedo() { if (!redo.length || won) return; buzz("light"); const c = redo.pop(); applyChanges(c, false); undo.push(c); saveProgress(); refresh(); }
  $("#undo-btn").addEventListener("click", doUndo);
  $("#redo-btn").addEventListener("click", doRedo);
  document.addEventListener("keydown", (e) => {
    if (!$("#play").classList.contains("active")) return;
    if (!$("#settings").hidden || !$("#how").hidden) return;   // Escape closes the sheet, not the puzzle
    const k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && k === "z" && !e.shiftKey) { e.preventDefault(); doUndo(); }
    else if ((e.ctrlKey || e.metaKey) && (k === "y" || (k === "z" && e.shiftKey))) { e.preventDefault(); doRedo(); }
    else if (k === "escape") goHome();
  });

  $("#reset-btn").addEventListener("click", () => {
    if (won) return;
    const changes = [];
    grid.forEach((v, i) => { if (!P.clueAt[i] && v !== EMPTY) changes.push([i, v, EMPTY]); });
    if (!changes.length) return;
    buzz("light");
    applyChanges(changes, false);
    undo.push(changes); redo = [];
    saveProgress(); refresh();
    $("#status").textContent = "Fresh start! (Undo brings it back.)";
  });

  $("#check-btn").addEventListener("click", () => {
    save.checks = save.checks === false;
    persist();
    if (!P) return;   // switched in Settings from the menu: no board to redraw yet
    refresh();
    if (!won) $("#status").textContent = save.checks ? "Rule checks on: broken rules glow red." : "Rule checks off. You're on your own!";
  });

  $("#hint-btn").addEventListener("click", () => {
    if (won) return;
    // first point out a square that's wrong, otherwise fill in a blank one
    const wrong = [];
    grid.forEach((v, i) => {
      if (P.clueAt[i]) return;
      if ((v === SEA && P.sol[i] !== SEA) || (v === DOT && P.sol[i] === SEA)) wrong.push(i);
    });
    let i, msg;
    if (wrong.length) {
      i = wrong[Math.floor(Math.random() * wrong.length)];
      msg = grid[i] === SEA ? "This square shouldn't be sea." : "This square should be sea, not island.";
    } else {
      const blanks = [];
      grid.forEach((v, j) => { if (v === EMPTY) blanks.push(j); });
      if (!blanks.length) return;
      // prefer blanks next to something already known
      const near = blanks.filter((j) => neighbours(P, j).some((k) => grid[k] !== EMPTY));
      const pool = near.length ? near : blanks;
      i = pool[Math.floor(Math.random() * pool.length)];
      const to = P.sol[i];
      undo.push([[i, EMPTY, to]]); redo = [];
      grid[i] = to;
      msg = to === SEA ? "Here's one: this square is sea." : "Here's one: this square is island.";
    }
    hints++;
    saveProgress();
    refresh();
    cells[i].classList.remove("hint");
    void cells[i].offsetWidth;
    cells[i].classList.add("hint");
    if (won) return;   // that hint finished the puzzle: keep the "Solved" line
    $("#status").className = "status";
    $("#status").textContent = msg;
  });

  function goHome() {
    stopWin();
    saveProgress();
    $("#win").hidden = true;
    clearInterval(timerId);
    renderHome();
    show("home");
  }
  $("#back-btn").addEventListener("click", goHome);

  // ---------- winning ----------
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
  const winOverBoard = () => cardOverBoard($("#win .win-card"), $("#board"));
  addEventListener("resize", winOverBoard);

  function win() {
    won = true;
    clearInterval(timerId);
    let firstBest = false;
    if (P.endless) {
      const e = E(P.difficulty);
      firstBest = e.best == null || seconds < e.best;
      e.n = (e.n || 0) + 1; e.best = e.best == null ? seconds : Math.min(e.best, seconds); e.cur = null;
    } else {
      const best = save.solved[P.id];
      save.solved[P.id] = best == null ? seconds : Math.min(best, seconds);
    }
    delete save.prog[sid(P)];
    persist();
    sound("win");
    // reduced motion: the board is already in its still, decorated state, so the card comes at once and no flowers
    const calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    reveal();
    const st = $("#status");
    st.className = "status good";
    st.innerHTML = `Solved in ${fmtTime(seconds)}! <button class="pill" id="st-next" style="font-size:15px;padding:6px 16px;margin-left:6px">Next</button>`;
    $("#st-next").addEventListener("click", nextPuzzle);
    refreshButtons();
    const lines = [
      "Every island found its shape!", "The sea is all joined up. Lovely!",
      "Capy approves. Time for a soak.", "What a cozy little lagoon.", "Sunny skies and tidy islands!",
    ];
    $("#win-title").textContent = ["Lagoon found!", "Island time!", "You did it!"][P.id % 3];
    $("#win-text").textContent = `${lines[P.id % lines.length]} Solved in ${fmtTime(seconds)}${hints ? ` with ${hints} hint${hints > 1 ? "s" : ""}` : ""}.` +
      (P.endless ? ` Endless ${P.difficulty} lagoon ${P.num}${firstBest ? ", your best yet!" : "."}` : "");
    $("#win-next").textContent = P.endless ? "Next lagoon" : P.id < PUZ.length - 1 ? "Next puzzle" : "All puzzles";
    if (calm) { showCard(); return; }
    // the islands rise, the decorations pop up and flowers float up off the lagoon; the card follows.
    // A tap or key during the show skips straight to the card.
    floatFlowers();
    startShow();
    showT.push(setTimeout(showCard, 2400));
  }
  function showCard() {
    stopShow();
    if (!won) return;
    $("#win").hidden = false; winOverBoard();
    buzz("success");   // the very end of the win show
    if (!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) yuzuDrop();
  }
  // Capy's yuzu drops onto his head as the card shows: it falls from the top of the screen with speed lines,
  // lands with a squash (yuzu and Capy both squish), a little burst of lines and stars, one small hop, and settles.
  let yzGen = 0;
  function yuzuDrop() {
    const my = ++yzGen, O = "#7a4e32", win = $("#win"), host = $("#win-mascot"), A = MASCOTS.A.capy;
    host.innerHTML = MASCOTS.build(Object.assign({}, A, { hat: `<g class="yz"><g class="yz-lines"></g><g>${A.hat}</g></g>` }), "tada",
      { vb: "-10 0 220 250", mood: "happy", hatExtra: '<g class="yz-fx"></g>' });
    const svg = host.querySelector("svg"), yz = svg.querySelector(".yz"), lines = svg.querySelector(".yz-lines"), fx = svg.querySelector(".yz-fx");
    const box = svg.getBoundingClientRect();
    if (!box.height) return;
    yz.style.visibility = "hidden";
    const unit = box.height / 250, LAND = 50, BOT = LAND + 14 * 1.05;
    const startAt = performance.now() + 520, D = (box.top + LAND * unit + 40) / unit;
    const FALL = 560, SQ = 110, HOP = 300, END = FALL + SQ + HOP + 600;
    const burst = () => {
      let h = "";
      [-150, -115, -65, -30, 15, 165].forEach((a) => { h += `<path class="b" data-a="${a}" d="M0 0" stroke="${O}" stroke-width="5.5" stroke-linecap="round"/>`; });
      const star = (z) => `<path d="M0 ${-z}Q${z * .2} ${-z * .2} ${z} 0Q${z * .2} ${z * .2} 0 ${z}Q${-z * .2} ${z * .2} ${-z} 0Q${-z * .2} ${-z * .2} 0 ${-z}Z" fill="#ffd45c" stroke="${O}" stroke-width="2"/>`;
      [[-58, -16, 12], [62, -24, 13], [4, -54, 10]].forEach(([x, y, z]) => { h += `<g class="st" data-x="${x}" data-y="${y}">${star(z)}</g>`; });
      fx.innerHTML = `<g transform="translate(110 ${BOT - 10})">${h}</g>`;
    };
    const finish = () => { yz.removeAttribute("transform"); yz.style.visibility = ""; lines.innerHTML = ""; fx.innerHTML = ""; host.style.transform = ""; };
    let burstAt = 0, hopBuzzed = false;
    const step = (now) => {
      if (my !== yzGen || !host.isConnected) return;
      if (win.hidden) { finish(); return; }
      const t = now - startAt;
      if (t < 0) { requestAnimationFrame(step); return; }
      yz.style.visibility = "visible";
      let dy = 0, sx = 1, sy = 1, L = 0;
      if (t < FALL) { const u = t / FALL; dy = -D * (1 - u * u); L = 40 + 110 * u; sx = sy = u < 0.8 ? 2.2 : 2.2 - 1.2 * (u - 0.8) / 0.2; }
      else if (t < FALL + SQ) { const k = Math.sin((t - FALL) / SQ * Math.PI); sx = 1 + 0.32 * k; sy = 1 - 0.3 * k; }
      else if (t < FALL + SQ + HOP) { const k = Math.sin((t - FALL - SQ) / HOP * Math.PI); dy = -14 * k; sx = 1 - 0.06 * k; sy = 1 + 0.08 * k; }
      else if (t < FALL + SQ + HOP + 120) { const k = Math.sin((t - FALL - SQ - HOP) / 120 * Math.PI); sx = 1 + 0.1 * k; sy = 1 - 0.1 * k; }
      yz.setAttribute("transform", `translate(0 ${dy.toFixed(1)}) translate(110 ${BOT}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(-110 ${-BOT})`);
      lines.innerHTML = t < FALL ? [-8, 0, 8].map((x, i) => { const top = LAND - 30 - L * (i === 1 ? 1 : 0.7), bot = LAND - 30 - (i === 1 ? 0 : 6);
        return `<path d="M${110 + x * 1.6} ${bot} V${top}" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`; }).join("") : "";
      const c = t - FALL;
      if (c > 0 && c < 260) { const k = Math.sin(Math.min(1, c / 260) * Math.PI) * (c < 130 ? 1 : 0.7);
        host.style.transformOrigin = "50% 100%"; host.style.transform = `scale(${(1 + 0.07 * k).toFixed(3)}, ${(1 - 0.09 * k).toFixed(3)})`; }
      else host.style.transform = "";
      if (t >= FALL && !burstAt) { burstAt = now; burst(); buzz("heavy"); sound("bonk"); }   // the yuzu hits Capy's head: a big thud
      if (t >= FALL + SQ + HOP && !hopBuzzed) { hopBuzzed = true; buzz("light"); sound("pat"); }   // its little hop lands again
      if (burstAt) {
        const b = (now - burstAt) / 420;
        if (b >= 1) fx.innerHTML = "";
        else {
          const e = 1 - Math.pow(1 - b, 2), op = (b < 0.6 ? 1 : (1 - b) / 0.4).toFixed(2);
          fx.querySelectorAll(".b").forEach((p) => { const a = p.dataset.a * Math.PI / 180, r0 = 26 + 24 * e, r1 = r0 + 20 * (1 - b * 0.6);
            p.setAttribute("d", `M${(Math.cos(a) * r0).toFixed(1)} ${(Math.sin(a) * r0).toFixed(1)}L${(Math.cos(a) * r1).toFixed(1)} ${(Math.sin(a) * r1).toFixed(1)}`); p.setAttribute("opacity", op); });
          fx.querySelectorAll(".st").forEach((g) => { g.setAttribute("transform", `translate(${(g.dataset.x * (0.6 + 0.5 * e)).toFixed(1)} ${(g.dataset.y * (0.6 + 0.5 * e)).toFixed(1)}) scale(${(Math.min(1, b * 4) * (1 - 0.3 * b)).toFixed(2)})`); g.setAttribute("opacity", op); });
        }
      }
      if (t < END) requestAnimationFrame(step); else finish();
    };
    requestAnimationFrame(step);
  }
  let showT = [], showOn = false, ateTap = false;
  function startShow() {
    showOn = true; ateTap = false;
    ["pointerdown", "keydown", "click"].forEach((t) => document.addEventListener(t, skipShow, true));
  }
  function stopShow() {
    showT.forEach(clearTimeout); showT = [];
    if (!showOn) return;
    showOn = false;
    ["pointerdown", "keydown"].forEach((t) => document.removeEventListener(t, skipShow, true));
    // the click that follows a skipping tap is still on its way: the listener for it goes once it has been eaten
    if (!ateTap) document.removeEventListener("click", skipShow, true);
  }
  function skipShow(e) {
    if (e.type === "click") {
      if (ateTap) { e.preventDefault(); e.stopPropagation(); ateTap = false; }
      if (!showOn) document.removeEventListener("click", skipShow, true);
      return;
    }
    if (!showOn) return;
    e.preventDefault(); e.stopPropagation();
    ateTap = e.type === "pointerdown";
    board.classList.add("settled");
    document.querySelectorAll(".win-flower").forEach((b) => b.remove());
    showCard();
  }
  function refreshButtons() {
    ["#undo-btn", "#redo-btn", "#hint-btn", "#reset-btn", "#check-btn"].forEach((s) => { $(s).disabled = true; });
  }

  function reveal() {
    const R = rand(P.id + 1);
    board.classList.add("won");
    board.classList.remove("settled");
    board.style.gap = "0px";
    const size = parseFloat(board.style.getPropertyValue("--cell"));
    // let the board grow a little so it keeps the same outer size without gaps
    board.style.setProperty("--cell", Math.round(size + 3 * (P.w - 1) / P.w) + "px");
    const rad = "calc(var(--cell) * .42)";
    const isLand = (i) => i >= 0 && P.sol[i] !== SEA;
    const landAt = (r, c) => r >= 0 && c >= 0 && r < P.h && c < P.w && isLand(r * P.w + c);
    cells.forEach((d, i) => {
      d.classList.remove("bad", "hint", "dot");
      d.classList.toggle("done", P.clueAt[i] > 0);
      const r = Math.floor(i / P.w), c = i % P.w;
      if (P.sol[i] === SEA) {
        d.classList.add("sea");
        d.style.borderRadius = "0";
        d.style.animationDelay = `${((r + c) * 0.12).toFixed(2)}s`;
        return;
      }
      d.classList.remove("sea");
      d.classList.add("land");
      d.style.animationDelay = `${(0.05 * (r + c)).toFixed(2)}s`;
      const up = landAt(r - 1, c), dn = landAt(r + 1, c), lf = landAt(r, c - 1), rt = landAt(r, c + 1);
      d.style.borderRadius = [!up && !lf, !up && !rt, !dn && !rt, !dn && !lf].map((x) => (x ? rad : "0")).join(" ");
      // the house outline round each island: a line on every side that meets the sea, and a small square where two of
      // those lines meet at an inside corner (the island turns, so neither neighbour's line reaches into this square)
      d.style.borderWidth = [up, rt, dn, lf].map((x) => (x ? "0" : "var(--isle-line)")).join(" ");
      [[up && lf && !landAt(r - 1, c - 1), "top:0;left:0"], [up && rt && !landAt(r - 1, c + 1), "top:0;right:0"],
       [dn && rt && !landAt(r + 1, c + 1), "bottom:0;right:0"], [dn && lf && !landAt(r + 1, c - 1), "bottom:0;left:0"]].forEach(([on, at]) => {
        if (on) d.insertAdjacentHTML("beforeend", `<i class="isle-nub" style="${at}"></i>`);
      });
    });
    // the solved water (Jaime's pick): calm colour bands with wavy edges across the board, and a paler shallows round each
    // island with its inside corners rounded. Flat and still. Drawn in cell units, so it follows the board's size.
    {
      const W = P.w, H = P.h, f2 = (v) => +v.toFixed(3);
      const cols = ["#3fa9bd", "#35a0b5", "#3fa9bd", "#45aec1", "#3fa9bd"], bandH = H / (cols.length + 0.5), amp = H * 0.013;
      let s = "";
      cols.forEach((col, k) => {
        const y = (k + 0.5) * bandH, len = W * (k % 2 ? 0.19 : 0.23);
        let d = `M-1 ${H + 1}L-1 ${f2(y)}`;
        for (let x = -1, q = 1; x <= W + 1; x += len / 2, q = -q) d += `Q${f2(x + len / 4)} ${f2(y + amp * q)} ${f2(x + len / 2)} ${f2(y)}`;
        s += `<path d="${d}L${W + 2} ${H + 1}Z" fill="${col}"/>`;
      });
      const g = 0.19, rr = 0.22, RAD = 0.42;
      let sh = "";
      for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
        if (!landAt(r, c)) continue;
        const up = landAt(r - 1, c), dn = landAt(r + 1, c), lf = landAt(r, c - 1), rt = landAt(r, c + 1);
        const [a, b, e, o] = [!up && !lf, !up && !rt, !dn && !rt, !dn && !lf].map((x) => (x ? RAD : 0));
        sh += `<path d="M${c + a} ${r}H${c + 1 - b}A${b} ${b} 0 0 1 ${c + 1} ${r + b}V${r + 1 - e}A${e} ${e} 0 0 1 ${c + 1 - e} ${r + 1}H${c + o}A${o} ${o} 0 0 1 ${c} ${r + 1 - o}V${r + a}A${a} ${a} 0 0 1 ${c + a} ${r}Z"/>`;
        // a fillet where the island turns an inside corner (sea on the diagonal, land on both sides of it)
        [[-1, -1], [-1, 1], [1, 1], [1, -1]].forEach(([dr, dc]) => {
          if (!landAt(r + dr, c) || !landAt(r, c + dc) || landAt(r + dr, c + dc)) return;
          const cx = dc > 0 ? c + 1 : c, cy = dr > 0 ? r + 1 : r;
          sh += `<path stroke="none" d="M${f2(cx + dc * g)} ${f2(cy + dr * (g + rr))}A${rr} ${rr} 0 0 ${dr * dc > 0 ? 1 : 0} ${f2(cx + dc * (g + rr))} ${f2(cy + dr * g)}L${f2(cx + dc * g)} ${f2(cy + dr * g)}Z"/>`;
        });
      }
      s += `<g fill="#62c0ce" stroke="#62c0ce" stroke-width="${g * 2}" stroke-linejoin="round">${sh}</g>`;
      const old = board.querySelector(".water");
      if (old) old.remove();
      board.insertAdjacentHTML("beforeend", `<div class="water" aria-hidden="true"><svg viewBox="0 0 ${W} ${H}" style="width:calc(var(--cell) * ${W});height:calc(var(--cell) * ${H})">${s}</svg></div>`);
    }
    // decorate every island
    let starCount = 0; const blanks = [], swaps = [];
    const seen = new Uint8Array(grid.length);
    const flowers = ["#ff8fab", "#b48cf2", "#ffffff", "#ff7a6b"];
    P.sol.forEach((v, i) => {
      if (v === SEA || seen[i]) return;
      const comp = [], stack = [i];
      seen[i] = 1;
      while (stack.length) {
        const j = stack.pop();
        comp.push(j);
        neighbours(P, j).forEach((k) => { if (!seen[k] && P.sol[k] !== SEA) { seen[k] = 1; stack.push(k); } });
      }
      const spots = comp.filter((j) => !P.clueAt[j]);
      const picks = [];
      if (comp.length >= 3) picks.push(ART.palm);
      if (comp.length >= 5 && R() < 0.6) picks.push(ART.hut);
      while (picks.length < spots.length) {
        const x = R();
        picks.push(x < 0.3 ? ART.flower(flowers[Math.floor(R() * flowers.length)]) : x < 0.5 ? ART.shell : x < 0.65 ? ART.stars[Math.floor(R() * ART.stars.length)] : x < 0.75 ? ART.palm : "");
      }
      spots.sort(() => R() - 0.5).forEach((j, n) => {
        addDeco(j, picks[n], n);
        if (ART.stars.includes(picks[n])) starCount++;
        else if (picks[n] !== ART.palm && picks[n] !== ART.hut) (picks[n] ? swaps : blanks).push(j);
      });
      if (!spots.length) addDeco(comp[0], ART.flower(flowers[Math.floor(R() * flowers.length)]), 0);
    });
    // every solved lagoon has at least one sea star: if chance gave none, one goes on an empty patch of sand, or failing
    // that takes the place of one flower or shell (so the islands stay as sparse as before)
    if (!starCount) {
      const pool = blanks.length ? blanks : swaps;
      if (pool.length) {
        const j = pool[Math.floor(R() * pool.length)], was = cells[j].querySelector(".deco");
        if (was) was.remove();
        addDeco(j, ART.stars[Math.floor(R() * ART.stars.length)], 2);
      }
    }
    // a turtle or two out for a swim
    const seas = [];
    P.sol.forEach((v, i) => { if (v === SEA) seas.push(i); });
    const turtles = Math.min(seas.length, 1 + Math.floor(P.w / 5));
    // each turtle is turned its own way, up to 60 degrees either side so the face never ends up upside down (turned, not moving)
    for (let t = 0; t < turtles; t++) addDeco(seas[Math.floor(R() * seas.length)], ART.turtle.replace("<svg ", `<svg style="transform:rotate(${Math.floor(R() * 121) - 60}deg)" `), t + 3);
  }
  function addDeco(i, svg, n) {
    if (!svg || cells[i].querySelector(".deco")) return;
    const d = document.createElement("div");
    d.className = "deco";
    d.style.animationDelay = `${0.6 + n * 0.12}s`;
    d.innerHTML = svg;
    cells[i].appendChild(d);
  }

  // the win: flat hibiscus and plumeria (Capy's lei colours) float up off the lagoon and blow away on a breeze,
  // up past the top of the screen
  const LEI = [["#ffa3bd", "#ef7396"], ["#ff8466", "#e0563c"], ["#ffc94a", "#f2a92c"], ["#ee4e5c", "#c23442"]];
  const PETAL_O = "#7a4e32";
  const hibiscus = ([c, d]) => `<svg viewBox="-20 -20 40 40" xmlns="http://www.w3.org/2000/svg">` +
    [0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a})" d="M0,0 C-7,-3 -10,-10 -7,-14 C-5,-16.5 -2,-15 0,-14 C2,-15 5,-16.5 7,-14 C10,-10 7,-3 0,0 Z" fill="${c}" stroke="${PETAL_O}" stroke-width="2" stroke-linejoin="round"/>`).join("") +
    `<circle r="4.6" fill="${d}"/><path d="M0,0 L7,-9" stroke="${PETAL_O}" stroke-width="3.6" stroke-linecap="round"/><path d="M0,0 L7,-9" stroke="#fff1c9" stroke-width="1.6" stroke-linecap="round"/>` +
    `<circle cx="8" cy="-10.5" r="2" fill="#ffd45c" stroke="${PETAL_O}" stroke-width="1.2"/></svg>`;
  const plumeria = ([c]) => `<svg viewBox="-20 -20 40 40" xmlns="http://www.w3.org/2000/svg">` +
    [0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a})" d="M0,0 C-3,-6 -2,-15 5,-16 C10,-16 10,-10 7,-6 C5,-3 2,-1 0,0 Z" fill="${c}" stroke="${PETAL_O}" stroke-width="2" stroke-linejoin="round"/>`).join("") +
    `<circle r="4" fill="#ffc94a" stroke="${PETAL_O}" stroke-width="2"/></svg>`;
  function floatFlowers() {
    const r = board.getBoundingClientRect();
    const n = r.width < 420 ? 34 : 46;
    // a breeze blows them all one way (left or right this time), each one swaying as it climbs past the top
    const wind = Math.random() < 0.5 ? -1 : 1;
    for (let k = 0; k < n; k++) {
      const f = document.createElement("div");
      f.className = "win-flower";
      const s = 26 + Math.random() * 18, col = LEI[k % LEI.length];
      f.innerHTML = k % 2 ? plumeria(k % 4 === 1 ? ["#fff3dc"] : col) : hibiscus(col);
      f.style.width = f.style.height = s + "px";
      f.style.left = (r.left + 6 + ((k + Math.random()) / n) * (r.width - 12) - s / 2).toFixed(1) + "px";
      const top = r.bottom - s * 0.8 - Math.random() * r.height * 0.45;
      f.style.top = top.toFixed(1) + "px";
      document.body.appendChild(f);
      // it climbs a little faster as it goes, drifts with the breeze and sways side to side
      const rise = -(top + s * 1.6 + 30), dx = wind * (50 + Math.random() * 90), sw = 12 + Math.random() * 14;
      const spin = wind * (90 + Math.random() * 180), ph = Math.random() * Math.PI * 2, kf = [];
      for (let j = 0; j <= 16; j++) {
        const t = j / 16, y = rise * (0.6 * t + 0.4 * t * t), x = dx * Math.pow(t, 1.3) + sw * Math.sin(t * Math.PI * 3 + ph);
        kf.push({ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(spin * t).toFixed(0)}deg) scale(${t < 0.1 ? (0.4 + 6 * t).toFixed(2) : 1})`, opacity: t < 0.1 ? +(t * 10).toFixed(2) : 1 });
      }
      f.animate(kf, { duration: 2400 + Math.random() * 900, delay: Math.random() * 1100, easing: "linear", fill: "both" }).onfinish = () => f.remove();
    }
  }

  function nextPuzzle() {
    stopWin();
    $("#win").hidden = true;
    if (P.endless) { openEndless(P.difficulty, true); if (waitingFor) goHome(); }
    else if (P.id < PUZ.length - 1) openPuzzle(P.id + 1);
    else goHome();
  }
  $("#win-next").addEventListener("click", nextPuzzle);
  $("#win-look").addEventListener("click", () => { $("#win").hidden = true; });

  // ---------- sounds (made on the fly, no files) ----------
  let actx = null, out = null;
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
  const VOLUME = 0.16;
  // ---- The Sound Lab voice: a tiny copy of sound-lab js/synth.js (tone, noise, bell), so the
  // sounds Jaime picked in the Sound Lab play here just as she heard them there. Everything goes
  // into the game's own master volume (so volume, mute and the limiter still apply). The lab's small
  // soft "room" (a made-up 1.4 s echo) and a 1 s noise buffer are made once per audio context and
  // kept in a WeakMap, so the fresh context built after a phone wakes up gets its own.
  const LAB = (function () {
    const rooms = new WeakMap();
    function room(c, dest) {
      let r = rooms.get(c);
      if (!r || r.dest !== dest) {
        const len = Math.floor(c.sampleRate * 1.4), ir = c.createBuffer(2, len, c.sampleRate);
        for (let ch = 0; ch < 2; ch++) {
          const d = ir.getChannelData(ch);
          for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
        }
        const verb = c.createConvolver(), soft = c.createBiquadFilter(), input = c.createGain();
        verb.buffer = ir; soft.type = "lowpass"; soft.frequency.value = 5000;
        input.connect(soft).connect(verb).connect(dest);
        const noise = c.createBuffer(1, c.sampleRate, c.sampleRate), nd = noise.getChannelData(0);
        for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
        r = { dest, input, noise };
        rooms.set(c, r);
      }
      return r;
    }
    // soft exponential envelope on a gain node
    function env(g, t, attack, dur, vol) {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + 0.01));
    }
    // optional low-pass / high-pass between a source and its gain
    function filters(c, node, o) {
      let last = node;
      if (o.lp) { const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = o.lp; f.Q.value = o.lpq || 0.5; last.connect(f); last = f; }
      if (o.hp) { const f = c.createBiquadFilter(); f.type = "highpass"; f.frequency.value = o.hp; f.Q.value = 0.5; last.connect(f); last = f; }
      return last;
    }
    // play(c, dest, fn, level, at): fn draws the sound with a voice v (v.tone / v.noise / v.bell, times
    // in seconds from the start); level turns the whole sound up or down to match the game's loudness
    function play(c, dest, fn, level, at) {
      const R = room(c, dest), t0 = c.currentTime + (at || 0);
      const dry = c.createGain(), wet = c.createGain();
      dry.gain.value = wet.gain.value = level;
      dry.connect(dest); wet.connect(R.input);
      const out = (g, w) => { g.connect(dry); if (w) { const s = c.createGain(); s.gain.value = w; g.connect(s).connect(wet); } };
      const v = {
        tone(o) {
          const t = t0 + (o.at || 0), dur = o.dur || 0.2, osc = c.createOscillator(), g = c.createGain();
          osc.type = o.type || "sine";
          osc.frequency.setValueAtTime(o.f, t);
          if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur * 0.8));
          if (o.detune) osc.detune.value = o.detune;
          if (o.vib) { // a little wobble: [rate Hz, depth Hz]
            const lfo = c.createOscillator(), lg = c.createGain();
            lfo.frequency.value = o.vib[0]; lg.gain.value = o.vib[1];
            lfo.connect(lg).connect(osc.frequency);
            lfo.start(t); lfo.stop(t + dur + 0.05);
          }
          env(g, t, o.attack || 0.006, dur, o.vol || 0.1);
          filters(c, osc, o).connect(g);
          out(g, o.wet);
          osc.start(t); osc.stop(t + dur + 0.05);
        },
        // a burst of filtered noise (swishes, pats, clicks)
        noise(o) {
          const t = t0 + (o.at || 0), dur = o.dur || 0.1;
          const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
          src.buffer = R.noise;
          src.playbackRate.value = o.rate || 1;
          f.type = o.filter || "bandpass";
          f.frequency.setValueAtTime(o.f || 1000, t);
          if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur));
          f.Q.value = o.q || 1;
          env(g, t, o.attack || 0.004, dur, o.vol || 0.1);
          src.connect(f).connect(g);
          out(g, o.wet);
          src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
        },
        // a few sine partials, each with its own fade: bells, glockenspiel, kalimba, marimba
        bell(o) {
          for (const [ratio, amp, decay] of o.parts) {
            if (o.f * ratio > 16000) continue; // too high to hear, skip it
            v.tone({ at: o.at, f: o.f * ratio, dur: decay * (o.len || 1), vol: (o.vol || 0.1) * amp, attack: o.attack || 0.003, wet: o.wet, lp: o.lp });
          }
        },
      };
      fn(v);
    }
    // note names (Hz), as in the lab
    const N = {};
    ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"].forEach((n, i) => {
      for (let oct = 2; oct <= 8; oct++) N[n + oct] = 440 * Math.pow(2, (i - 9) / 12 + (oct - 4));
    });
    // the lab's instrument recipes: [frequency ratio, loudness, seconds to fade]
    const INST = {
      kalimba: [[1, 1, 0.7], [5.95, 0.22, 0.07], [3.01, 0.06, 0.12]],
    };
    return { play, N, INST };
  })();

  const LAB_LEVEL = { sea: 1.161, dot: 1.047, clear: 0.7413, tap: 1.16, bonk: 1.0 };
  const WIN_GAIN = 0.851;
  let winH = null;   // the playing win sound: a new puzzle or going home fades it out
  function stopWin() { if (winH) { winH.stop(); winH = null; } }
  // the player's own sound switch and volume (Settings), on top of the house loudness standard
  const gainNow = () => VOLUME * (save.vol == null ? 1 : save.vol);
  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its note starts. Buzzes follow their own switch, not the sound switch.
  function buzz(kind, at = 0) {            // at = seconds from now, same as the note's start offset
    if (!window.cozyHaptic) return;
    const ms = Math.round(at * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }
  function sound(kind) {
    // "Ukulele Luau": the solve, the F and G7 strums, the tremolo, the last big chord
    if (kind === "win") [["medium", 0.05], ["light", 0.46], ["light", 0.91], ["medium", 1.41], ["medium", 2.01]].forEach(([k, at]) => buzz(k, at));
    if (save.sound === false) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (!out) { out = actx.createGain(); out.gain.value = gainNow(); outChain(actx, out); }
      if (audioStale || actx.state !== "running") hintTap();
      // sea: a round little "plip" of water; dot: a soft pat on warm sand (Jaime's Sound Lab picks:
      // Water Drop, Sand Pat). LAB_LEVEL matches each to the loudness of the beep it replaced
      // (loudest 100 ms, ear-weighted, measured through this game's output chain).
      if (kind === SEA) LAB.play(actx, out, (v) => v.tone({ f: 650, to: 1500, glide: 0.05, dur: 0.1, vol: 0.13, attack: 0.002, wet: 0.3 }), LAB_LEVEL.sea);
      else if (kind === DOT) LAB.play(actx, out, (v) => {
        v.noise({ f: 3200, dur: 0.05, vol: 0.1, q: 0.7, attack: 0.002 });
        v.tone({ f: 900, to: 700, dur: 0.05, vol: 0.04, attack: 0.002 });
      }, LAB_LEVEL.dot);
      // clear: a little puff of air (house sound: Puff)
      else if (kind === EMPTY) LAB.play(actx, out, (v) => v.noise({ filter: "lowpass", f: 2400, to: 900, dur: 0.1, vol: 0.12, attack: 0.02 }), LAB_LEVEL.clear);
      // a button with no sound of its own: the house Soft Tick, a tiny wooden tick
      else if (kind === "tap") LAB.play(actx, out, (v) => v.tone({ f: 1200, dur: 0.035, vol: 0.08, type: "triangle", lp: 3200, attack: 0.002 }), LAB_LEVEL.tap);
      // the yuzu landing on Capy's head on the win card: a soft, round bonk with a little squish of peel, and a
      // lighter pat as its small hop lands again
      else if (kind === "bonk") LAB.play(actx, out, (v) => {
        v.tone({ f: 420, to: 210, glide: 0.07, dur: 0.18, vol: 0.14, attack: 0.003, wet: 0.2 });
        v.tone({ f: 840, to: 620, glide: 0.04, dur: 0.06, vol: 0.03, type: "triangle", lp: 2400, attack: 0.002 });
        v.noise({ filter: "lowpass", f: 700, dur: 0.06, vol: 0.07, attack: 0.002 });
      }, LAB_LEVEL.bonk);
      else if (kind === "pat") LAB.play(actx, out, (v) => {
        v.tone({ f: 330, to: 240, glide: 0.04, dur: 0.09, vol: 0.07, attack: 0.003, wet: 0.15 });
        v.noise({ filter: "lowpass", f: 900, dur: 0.04, vol: 0.04, attack: 0.002 });
      }, LAB_LEVEL.bonk);
      // the win: "Ukulele Luau", Jaime's Sound Lab pick (js/winsound.js through js/winfx.js), into the same
      // master volume; WIN_GAIN matches its peak to the old six-beep win
      else if (kind === "win" && window.WinSound) { stopWin(); winH = WinSound.play(actx, out, WIN_GAIN); }
    } catch (e) { /* no audio, no problem */ }
  }
  // the house soft tap for buttons that make no sound of their own (house-kit.js)
  if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => sound("tap"));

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
    if (save.sound === false) return;
    try {
      if (actx && !stuckAudio(actx)) { audioStale = false; return; }
      if (actx) { actx.close().catch(() => {}); }
      actx = new (window.AudioContext || window.webkitAudioContext)();
      out = actx.createGain(); out.gain.value = gainNow(); outChain(actx, out);
      unlockBlip(actx);
      if (actx.state !== "running") actx.resume().catch(() => {});
    } catch (e) { /* no audio */ }
  }
  // a swipe or drag ends in pointerup: try then too (some phones still say no, hence the hint below)
  ["touchend", "pointerup", "click", "keydown"].forEach((ev) => document.addEventListener(ev, wakeAudio, { capture: true, passive: true }));
  // Phones won't restart sound from a swipe, only from a tap. If a sound finds the audio still
  // asleep on a touch screen, say once (per return to the page) how to wake it.
  let hinted = false;
  document.addEventListener("visibilitychange", () => { if (!document.hidden) hinted = false; });
  function hintTap() {
    if (hinted || !window.matchMedia || !matchMedia("(pointer: coarse)").matches) return;
    hinted = true;
    let el = document.getElementById("wake-hint");
    if (!el) {
      el = document.createElement("div");
      el.id = "wake-hint"; el.setAttribute("role", "status");
      el.style.cssText = "position:fixed;left:50%;bottom:max(28px, calc(env(safe-area-inset-bottom) + 10px));transform:translateX(-50%);z-index:9999;padding:10px 18px;" +
        "border-radius:999px;background:#fff4e3;color:#7a4e32;border:3px solid #7a4e32;box-shadow:0 4px 0 #7a4e32;" +
        "font:600 15px/1.2 Fredoka,system-ui,sans-serif;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .25s";
      document.body.appendChild(el);
    }
    el.textContent = "Tap anywhere to bring the sound back";
    requestAnimationFrame(() => { el.style.opacity = "1"; });
    clearTimeout(el._t); el._t = setTimeout(() => { el.style.opacity = "0"; }, 2600);
  }

  // ---------- how to play ----------
  function demo() {
    const sol = ["3##~", "~~~~", "~#~2", "~2~#"], clues = ["3...", "....", "...2", ".2.."];
    const g = document.createElement("div");
    g.className = "grid";
    g.style.gridTemplateColumns = "repeat(4, 30px)";
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      const d = document.createElement("div");
      d.className = "cell";
      const ch = clues[r][c];
      if (ch !== ".") { d.classList.add("clue", "done"); d.innerHTML = `<span>${ch}</span>`; }
      else d.classList.add(sol[r][c] === "~" ? "sea" : "dot");
      g.appendChild(d);
    }
    $("#how-demo").appendChild(g);
  }
  demo();
  const howOpen = () => { $("#settings").hidden = true; $("#how").hidden = false; $("#how .how-card").scrollTop = 0; };
  ["#hf-help", "#play-help", "#set-how"].forEach((s) => $(s).addEventListener("click", howOpen));

  // ---------- settings: sound on/off, volume, rule checks ----------
  function openSettings() {
    $("#opt-sound").checked = save.sound !== false;
    $("#opt-vol").value = Math.round((save.vol == null ? 1 : save.vol) * 100);
    $("#opt-vol").disabled = save.sound === false;
    $("#opt-checks").checked = save.checks !== false;
    $("#settings").hidden = false;
    $("#set-done").focus();
  }
  const closeSettings = () => { $("#settings").hidden = true; };
  ["#hf-set", "#play-set"].forEach((s) => $(s).addEventListener("click", openSettings));
  $("#set-done").addEventListener("click", closeSettings);
  $("#settings").addEventListener("click", (e) => { if (e.target.id === "settings") closeSettings(); });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!$("#settings").hidden) closeSettings(); else if (!$("#how").hidden) $("#how").hidden = true;
  });
  $("#opt-sound").addEventListener("change", (e) => {
    save.sound = e.target.checked; persist();
    $("#opt-vol").disabled = !save.sound;
    if (!save.sound) { if (actx) actx.suspend().catch(() => {}); }
    else { if (actx) actx.resume().catch(() => {}); wakeAudio(); sound("sea"); }
  });
  $("#opt-vol").addEventListener("input", (e) => { save.vol = e.target.value / 100; if (out) out.gain.value = gainNow(); });
  $("#opt-vol").addEventListener("change", () => { persist(); sound("sea"); });
  $("#opt-checks").addEventListener("change", (e) => {
    if ((save.checks !== false) !== e.target.checked) $("#check-btn").click();
  });
  // How to play closes on a tap anywhere: its Let's go! button, the card or around it
  $("#how").addEventListener("click", () => { $("#how").hidden = true; save.seenHow = true; persist(); });
  $("#win").addEventListener("click", (e) => { if (e.target.id === "win") $("#win").hidden = true; });
  document.addEventListener("visibilitychange", saveProgress);

  // for the test robot, on this computer only: fill in the answer so the win show plays
  if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) window.__lagoons = { solveIt() { if (!P || won) return false; grid.forEach((v, i) => { if (P.sol[i] === SEA) grid[i] = SEA; else if (v === SEA) grid[i] = EMPTY; }); refresh(); return won; } };

  renderHome();
  if (!save.seenHow) howOpen();
})();
