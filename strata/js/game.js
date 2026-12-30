/* Strata: the page. Draws the cliff (board.js decides), runs taps, falls, freed fossils flying to the tray, layers and
 * eras, the win show for a finished skeleton, and the saves.
 * Saves: "strata.found" (the collection, creatures.js reads it) and "strata.v1" (settings, best scores, each
 * difficulty's dig in progress, which tips were seen). Test hooks on window.__strata (demoWin, state, tap, clearLayer). */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const F = window.STRATA_FINDS, A = window.STRATA_ART, S = window.STRATA_SCENE, B = window.STRATA_BOARD;
  const KEY = "strata.v1", COLS = 8, ROWS = 9, GRACE = 1200;
  const reduced = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = (ms) => new Promise((ok) => setTimeout(ok, reduced() ? Math.min(ms, 40) : ms));
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  // ---------- saves ----------
  const isObj = (o) => o && typeof o === "object" && !Array.isArray(o);
  function load() {
    let s = null; try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { s = null; }
    s = isObj(s) ? s : {};
    return { diff: ["easy", "medium", "hard"].includes(s.diff) ? s.diff : "medium", bg: ["cave", "amber", "bone"].includes(s.bg) ? s.bg : "cave",
      sound: s.sound !== false, best: isObj(s.best) ? s.best : {}, cur: isObj(s.cur) ? s.cur : {}, tips: Array.isArray(s.tips) ? s.tips : [],
      taps: typeof s.taps === "number" ? s.taps : 0, helped: !!s.helped, freed: typeof s.freed === "number" ? s.freed : 0 };
  }
  let st = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* full or private: play on */ } };
  let found = F.readFound();
  function saveFound() { try { localStorage.setItem(F.KEY, JSON.stringify({ found })); } catch (e) { /* ignore */ } }

  // ---------- eras: layer n of the dig -> its era ----------
  const PER = F.ERAS.reduce((n, e) => n + e.layers, 0);
  function eraAt(layer) {
    let n = layer % PER;
    for (let i = 0; i < F.ERAS.length; i++) { if (n < F.ERAS[i].layers) return { era: F.ERAS[i], i, of: F.ERAS[i].layers, n: n + 1, next: F.ERAS[i + 1] || null, cliff: Math.floor(layer / PER) + 1 }; n -= F.ERAS[i].layers; }
    return { era: F.ERAS[0], i: 0, of: 1, n: 1, next: F.ERAS[1], cliff: 1 };
  }

  // ---------- the dig in progress ----------
  let board = null, dig = null, busy = false, cursor = null;
  const KINDS = { easy: 4, medium: 5, hard: 5 };
  function newLayer(layer, carry) {
    const ea = eraAt(layer);
    const skip = [...(carry || [])];
    const piece = F.pick(found, ea.era.id, Math.random, skip);
    const fossils = piece && !skip.includes(piece) ? [piece] : [];
    board = B.make({ cols: COLS, rows: ROWS, kinds: KINDS[st.diff], diff: st.diff, fossils, carry: carry || [], layer });
    dig.layer = layer; dig.board = board;
    persist();
  }
  function startDig() { dig = { score: 0, layer: 0, board: null }; newLayer(0, []); }
  function persist() { st.cur[st.diff] = { score: dig.score, layer: dig.layer, board: dig.board }; save(); }
  function restoreDig() {
    const c = st.cur[st.diff];
    if (c && c.board && Array.isArray(c.board.g) && c.board.g.length === ROWS) {
      try { dig = { score: +c.score || 0, layer: +c.layer || 0, board: B.restore(c.board) }; board = dig.board; return; } catch (e) { /* damaged: a fresh dig */ }
    }
    startDig();
  }

  // ---------- layout ----------
  const boardEl = $("board");
  let cell = 40;
  function fit() {
    const W = Math.min(window.innerWidth, 760), H = window.innerHeight;
    const top = $("cliff").getBoundingClientRect().top + window.scrollY;
    const trayH = $("tray").offsetHeight || 150;
    const wide = W >= 700;
    const byW = wide ? (Math.min(W - 20, 560) - 22) / COLS : (W - 86) / COLS;   // phones: room for the cave walls either side
    const byH = (H - top - trayH - 26 - parseFloat(getComputedStyle(document.body).getPropertyValue("--sab") || 0)) / ROWS;
    cell = Math.max(30, Math.min(wide ? 62 : 48, Math.floor(Math.min(byW, byH))));
    document.documentElement.style.setProperty("--cell", cell + "px");
    boardEl.style.setProperty("--cols", COLS); boardEl.style.setProperty("--rows", ROWS);
    placeAll(false);
  }
  function drawScene() { $("scene").innerHTML = S.backdrop(st.bg, window.innerWidth, window.innerHeight); document.body.dataset.bg = st.bg;
    const tc = document.querySelector('meta[name="theme-color"]'); if (tc) tc.content = (S.BACKDROPS.find((b) => b.id === st.bg) || {}).theme || "#6e4b37"; }

  // ---------- drawing the board ----------
  const els = new Map();   // cell id -> element
  const pos = (r, c) => `translate(${c * cell}px, ${r * cell}px)`;
  function makeEl(x) { const el = document.createElement("div"); el.className = "blk"; el.dataset.id = x.id; el.innerHTML = S.block(x); boardEl.appendChild(el); els.set(x.id, el); return el; }
  function where(id) { for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const x = board.g[r][c]; if (x && x.id === id) return [r, c, x]; } return null; }
  function placeAll(anim) {
    if (!board) return;
    const live = new Set();
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const x = board.g[r][c]; if (!x) continue; live.add(x.id);
      let el = els.get(x.id); if (!el) el = makeEl(x);
      if (!anim) el.style.transition = "none";
      el.style.transform = pos(r, c);
      if (!anim) { void el.offsetWidth; el.style.transition = ""; }
    }
    [...els.keys()].forEach((id) => { if (!live.has(id)) { els.get(id).remove(); els.delete(id); } });
    nearMarks();
  }
  function redrawCell(id) { const w = where(id), el = els.get(id); if (w && el) el.innerHTML = S.block(w[2]); }
  function renderAll() { boardEl.innerHTML = ""; els.clear(); placeAll(false); boardEl.appendChild(cursorEl); updateEra(); updateTray(); }
  // a fossil with little rock left under it gives a gentle bob
  function nearMarks() {
    for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) {
      const x = board.g[r][c]; if (!x || x.sp !== "fossil") continue;
      let under = 0; for (let rr = r + 1; rr < ROWS; rr++) if (board.g[rr][c]) under++;
      const el = els.get(x.id); if (el) el.classList.toggle("near", under > 0 && under <= 2);
    }
  }

  // ---------- the era sign and score ----------
  function updateEra() {
    const ea = eraAt(dig.layer);
    $("eraName").textContent = ea.era.name;
    $("eraAgo").textContent = ea.era.ago;
    $("eraLayer").textContent = `Layer ${ea.n} of ${ea.of}` + (ea.next ? ` · next: ${ea.next.name}` : " · the bottom of the cliff") + (ea.cliff > 1 ? ` · cliff ${ea.cliff}` : "");
    $("score").textContent = dig.score.toLocaleString();
  }

  // ---------- Today's finds ----------
  let focusSet = null;
  function setInfo(id) { const c = F.BY[id]; const got = c.pieces.filter((p) => found[p.id]).length; return { c, got, of: c.pieces.length, need: c.pieces.filter((p) => !found[p.id]) }; }
  function chooseFocus() {
    if (focusSet && F.BY[focusSet] && A.has(focusSet)) return focusSet;
    const live = F.live();
    const started = live.map((c) => setInfo(c.id)).filter((s) => s.got > 0 && s.got < s.of).sort((a, b) => b.got / b.of - a.got / a.of);
    if (started.length) return started[0].c.id;
    const era = eraAt(dig.layer).era.id, open = live.filter((c) => c.era === era && setInfo(c.id).got < c.pieces.length);
    return (open[0] || live.find((c) => setInfo(c.id).got < c.pieces.length) || live[0]).id;
  }
  function updateTray() {
    const id = chooseFocus(), s = setInfo(id);
    $("cardArt").innerHTML = A.skeleton(id, s.c.pieces.filter((p) => found[p.id]).map((p) => p.id), { ground: false });
    $("cardName").textContent = s.c.name;
    const needs = s.need.map((p) => p.part === "body" ? "ribs" : p.part);
    $("cardLine").textContent = s.got === s.of ? "Complete! It's in the Dinosaur Hall." : s.got === 0 ? `0 of ${s.of} pieces · lived in the ${F.eraOf(s.c.era).name}` : `${s.got} of ${s.of} pieces · needs the ${needs.length > 2 ? needs.slice(0, 2).join(", ") + "..." : needs.join(" and ")}`;
    $("cardDots").innerHTML = s.c.pieces.map((p) => `<i class="${found[p.id] ? "on" : ""}"></i>`).join("");
    $("card").setAttribute("aria-label", `${s.c.name}: ${s.got} of ${s.of} pieces found. Tap for its card.`);
    const t = today(), mine = Object.keys(found).filter((pid) => found[pid].at === t).sort((a, b) => (found[b].n || 0) - (found[a].n || 0));
    const slots = []; const show = mine.length > 4 ? mine.slice(0, 3) : mine.slice(0, 4);
    show.forEach((pid) => { const p = F.PIECE[pid], c = F.BY[p.set], got = c.pieces.filter((q) => found[q.id]).length;
      slots.push(`<div class="slot" data-p="${pid}"><div class="s-art">${A.find(pid)}</div><span>${esc(shortName(c.name))} ${got}/${c.pieces.length}</span></div>`); });
    if (mine.length > 4) slots.push(`<div class="slot more"><span>+${mine.length - 3}</span><span>more</span></div>`);
    while (slots.length < 4) slots.push(`<div class="slot empty"></div>`);
    $("slots").innerHTML = slots.join("");
  }
  const shortName = (n) => { const w = n.split(" "); const s = w[w.length - 1]; return s.length > 7 ? s.slice(0, 6) + "." : s; };

  // a creature's card
  function openInfo(id) {
    const s = setInfo(id);
    $("infoTitle").textContent = s.c.name;
    $("infoEra").textContent = `${F.eraOf(s.c.era).name}, ${F.eraOf(s.c.era).ago}`;
    $("infoArt").innerHTML = A.skeleton(id, s.c.pieces.filter((p) => found[p.id]).map((p) => p.id));
    $("infoFact").textContent = s.c.line;
    $("infoPcs").innerHTML = s.c.pieces.map((p) => `<li class="${found[p.id] ? "on" : ""}">${esc(p.name.replace(s.c.name + " ", ""))}${found[p.id] ? "" : " (not found yet)"}</li>`).join("");
    $("info").showModal(); $("info").scrollTop = 0;
  }

  // ---------- the hints ----------
  const fx = $("fx");
  let handEl = null;
  const HAND = `<svg viewBox="-16 -18 34 38"><path d="M-3 -2V-14a3 3 0 0 1 6 0V-4l3 0.4a3 3 0 0 1 3 1l3 1a3 3 0 0 1 2 3l-1 9a5 5 0 0 1-5 4h-8a5 5 0 0 1-4-2l-6-7a2.6 2.6 0 0 1 4-3Z" fill="#fde3c4" stroke="#7a4e32" stroke-width="2" stroke-linejoin="round"/><path d="M3 -3v5M7.8 -2.4v4.4" stroke="#7a4e32" stroke-width="1.4" stroke-linecap="round"/></svg>`;
  function bestGroup() {
    let best = null;
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const x = board.g[r][c]; if (!x || !B.isRock(x)) continue; const g = B.groupAt(board, r, c); if (g.length && (!best || g.length > best.g.length)) best = { g, r, c, k: x.k }; }
    return best;
  }
  function showHint() {
    clearHint();
    if (st.taps >= 3 || busy) return;
    const g = bestGroup(); if (!g) return;
    const name = S.ROCKS[g.k].name;
    $("hintTxt").textContent = `Tap the ${g.g.length} ${name} rocks to crumble them`;
    $("hint").hidden = false;
    g.g.forEach(([r, c]) => { const el = els.get(board.g[r][c].id); if (el) el.classList.add("hot"); });
    const [hr, hc] = g.g[g.g.length - 1];
    handEl = document.createElement("div"); handEl.className = "hand"; handEl.innerHTML = HAND;
    handEl.style.left = (8 + hc * cell + cell * 0.45) + "px"; handEl.style.top = (8 + hr * cell + cell * 0.4) + "px";
    $("cliff").appendChild(handEl);
  }
  function clearHint() { $("hint").hidden = true; if (handEl) { handEl.remove(); handEl = null; } els.forEach((el) => el.classList.remove("hot")); }
  // a special's first appearance: a small tip over the board, once each
  const TIPS = {
    fossil: ["fossil", "A fossil", "Clear the rock under it so it drops to the bottom of the cliff. Then it's yours."],
    gold: ["gold", "Gold seam", "Crumble its group for 3 times the points."],
    fault: ["fault", "Fault line", "Crumble it and every block of its rock crumbles too."],
    fall: ["fall", "Rockfall", "Crumble it and a new row of rock tumbles in at the top."],
    thunder: ["thunder", "Thunder stone", "Tap it by itself: it breaks the 8 blocks round it, even ironstone."],
    crystal: ["crystal", "Crystal", "It joins a group of any rock it touches."],
    set: ["set", "Setting stone", "Crumble it before its count runs out, or it sets into ironstone."],
  };
  let tipEl = null, tipT = 0;
  function maybeTip() {
    if (tipEl || busy) return;
    const have = new Set(board.g.flat().filter(Boolean).map((x) => x.sp).filter(Boolean));
    const next = Object.keys(TIPS).find((k) => have.has(k) && !st.tips.includes(k));
    if (!next) return;
    st.tips.push(next); save();
    const [ic, head, line] = TIPS[next];
    let pic = "";
    if (ic === "fossil") { const fx0 = board.g.flat().find((x) => x && x.sp === "fossil"); pic = fx0 ? S.block(fx0) : ""; } else pic = S.special(ic);
    tipEl = document.createElement("div"); tipEl.className = "tip"; tipEl.style.bottom = "10px";
    tipEl.innerHTML = `<span class="tip-ic">${pic}</span><span><b>${head}.</b> ${line}</span>`;
    $("cliff").appendChild(tipEl);
    clearTimeout(tipT); tipT = setTimeout(dropTip, 6500);
  }
  function dropTip() { clearTimeout(tipT); if (tipEl) { tipEl.remove(); tipEl = null; } }

  // ---------- input ----------
  const cursorEl = $("cursor");
  let down = null;
  function cellAt(e) {
    const r0 = boardEl.getBoundingClientRect(), c = Math.floor((e.clientX - r0.left) / cell), r = Math.floor((e.clientY - r0.top) / cell);
    return r >= 0 && r < ROWS && c >= 0 && c < COLS ? [r, c] : null;
  }
  function lightGroup(rc) {
    els.forEach((el) => el.classList.remove("hot"));
    if (!rc) return [];
    const g = B.groupAt(board, rc[0], rc[1]);
    g.forEach(([r, c]) => { const x = board.g[r][c], el = x && els.get(x.id); if (el) el.classList.add("hot"); });
    if (board.g[rc[0]][rc[1]] && board.g[rc[0]][rc[1]].sp === "thunder") for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const x = board.g[rc[0] + dr] && board.g[rc[0] + dr][rc[1] + dc]; if (x && x.sp !== "fossil") { const el = els.get(x.id); if (el) el.classList.add("hot"); } }
    return g;
  }
  boardEl.addEventListener("pointerdown", (e) => {
    if (busy || !e.isPrimary) return;
    const rc = cellAt(e); if (!rc) return;
    down = { rc, id: e.pointerId }; clearHint();
    lightGroup(rc);
  });
  boardEl.addEventListener("pointermove", (e) => {
    if (busy) return;
    if (down && e.pointerId === down.id) { const rc = cellAt(e); if (!rc || rc[0] !== down.rc[0] || rc[1] !== down.rc[1]) { down = null; lightGroup(null); } return; }
    if (e.pointerType === "mouse") lightGroup(cellAt(e));
  });
  boardEl.addEventListener("pointerleave", () => { if (!down) lightGroup(null); });
  boardEl.addEventListener("pointercancel", () => { down = null; lightGroup(null); });
  window.addEventListener("blur", () => { down = null; lightGroup(null); });
  boardEl.addEventListener("pointerup", (e) => {
    if (!down || e.pointerId !== down.id) return;
    const rc = cellAt(e), d = down; down = null;
    if (!rc || rc[0] !== d.rc[0] || rc[1] !== d.rc[1]) { lightGroup(null); return; }
    play(rc[0], rc[1]);
  });
  boardEl.addEventListener("keydown", (e) => {
    if (busy) return;
    const mv = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (mv) { e.preventDefault(); cursor = cursor || [ROWS - 1, 0]; cursor = [Math.max(0, Math.min(ROWS - 1, cursor[0] + mv[0])), Math.max(0, Math.min(COLS - 1, cursor[1] + mv[1]))]; showCursor(); lightGroup(cursor); }
    else if ((e.key === "Enter" || e.key === " ") && cursor) { e.preventDefault(); play(cursor[0], cursor[1]); }
  });
  boardEl.addEventListener("focus", () => { if (!cursor) cursor = [ROWS - 1, 0]; showCursor(); });
  boardEl.addEventListener("blur", () => { cursorEl.hidden = true; });
  function showCursor() { cursorEl.hidden = false; cursorEl.style.transform = pos(cursor[0], cursor[1]); }

  // ---------- a move ----------
  const CRUMB = ["#eab676", "#a9a69e", "#f2e3c2", "#cf6e52", "#544840"];
  function crumbs(cells) {
    if (reduced()) return;
    cells.slice(0, 18).forEach((c, i) => {
      for (let k = 0; k < 2; k++) {
        const d = document.createElement("i"); d.className = "crumb"; d.style.background = c.k >= 0 ? CRUMB[c.k] : "#9d7a5a";
        d.style.left = (8 + c.c * cell + cell / 2 - 4) + "px"; d.style.top = (8 + c.r * cell + cell / 2 - 4) + "px"; fx.appendChild(d);
        const dx = (Math.random() - 0.5) * cell * 1.4, dy = cell * (0.6 + Math.random());
        d.animate([{ transform: "translate(0,0) rotate(0)", opacity: 1 }, { transform: `translate(${dx}px, ${dy}px) rotate(${(Math.random() - 0.5) * 300}deg)`, opacity: 0 }], { duration: 520 + i * 6, easing: "cubic-bezier(.3,.6,.6,1)" }).onfinish = () => d.remove();
      }
    });
  }
  function pointsPop(r, c, n, gold) {
    const p = document.createElement("div"); p.className = "pts" + (gold ? " gold" : ""); p.textContent = "+" + n + (gold ? " x3" : "");
    p.style.left = (8 + c * cell + cell / 2) + "px"; p.style.top = (8 + r * cell + cell / 2) + "px"; fx.appendChild(p);
    p.animate([{ transform: "translate(-50%,-50%) scale(.6)", opacity: 0 }, { transform: "translate(-50%,-120%) scale(1)", opacity: 1, offset: 0.25 }, { transform: "translate(-50%,-220%) scale(1)", opacity: 0 }], { duration: reduced() ? 300 : 1100, easing: "ease-out" }).onfinish = () => p.remove();
  }
  // a freed fossil flies from the bottom of the cliff into its slot in the tray
  async function flyToTray(id, piece) {
    const el = els.get(id); const from = el ? el.getBoundingClientRect() : boardEl.getBoundingClientRect();
    if (el) { el.remove(); els.delete(id); }
    const fl = document.createElement("div"); fl.className = "flyer"; fl.innerHTML = A.find(piece); document.body.appendChild(fl);
    const to = $("slots").getBoundingClientRect();
    const x0 = from.left + from.width / 2 - 23, y0 = from.top + from.height / 2 - 23, x1 = to.left + 26 - 23, y1 = to.top + 29 - 23;
    if (reduced()) { fl.remove(); return; }
    await fl.animate([{ transform: `translate(${x0}px, ${y0}px) scale(1)` }, { transform: `translate(${(x0 + x1) / 2 + 30}px, ${Math.min(y0, y1) - 50}px) scale(1.35)`, offset: 0.45 }, { transform: `translate(${x1}px, ${y1}px) scale(.9)` }],
      { duration: 900, easing: "cubic-bezier(.4,.1,.4,1)" }).finished.catch(() => {});
    fl.remove();
  }

  let winQueue = [];
  async function play(r, c) {
    if (busy) return;
    const x = board.g[r][c]; if (!x) return;
    lightGroup(null);
    const res = B.tap(board, r, c);
    if (!res) { const el = els.get(x.id); if (el) { el.classList.remove("wiggle"); void el.offsetWidth; el.classList.add("wiggle"); } SND.nope(); return; }
    busy = true; dropTip();
    st.taps++;
    dig.score += res.points;
    // sounds for what happened
    SND.crumble(res.size);
    if (res.specials.includes("thunder")) SND.thunder();
    if (res.specials.includes("gold")) SND.gold();
    if (res.specials.includes("fault")) SND.fault();
    if (res.specials.includes("crystal")) SND.crystal();
    if (res.specials.includes("fall")) SND.fall();
    pointsPop(r, c, res.points, res.specials.includes("gold"));
    for (const step of res.steps) {
      if (step.kind === "crumble") {
        crumbs(step.cells);
        step.cells.forEach((q) => { const el = els.get(q.id); if (el) { el.classList.add("gone"); el.style.transform = pos(q.r, q.c) + " scale(.3)"; } });
        await wait(230);
        step.cells.forEach((q) => { const el = els.get(q.id); if (el) { el.remove(); els.delete(q.id); } });
      } else if (step.kind === "tick") { step.ids.forEach(redrawCell); }
      else if (step.kind === "set") { step.cells.forEach((q) => redrawCell(q.id)); SND.set(); }
      else if (step.kind === "fall" || step.kind === "shift") {
        step.moves.forEach((m) => { const el = els.get(m.id); if (el) { el.classList.add("drop"); el.style.transform = pos(m.r, m.c); } });
        await wait(330);
        step.moves.forEach((m) => { const el = els.get(m.id); if (el) el.classList.remove("drop"); });
      } else if (step.kind === "free") {
        await Promise.all(step.cells.map((q, i) => wait(i * 140).then(() => freePiece(q))));
      } else if (step.kind === "add") {
        step.cells.forEach((q) => { const el = makeEl(q.cell); el.style.transition = "none"; el.style.transform = pos(-2, q.c); void el.offsetWidth; el.style.transition = ""; el.classList.add("drop"); el.style.transform = pos(q.r, q.c); });
        await wait(360);
      }
    }
    placeAll(true);
    updateEra(); persist();
    busy = false;
    if (winQueue.length) { const id = winQueue.shift(); await showWin(id); }
    if (!B.hasMove(board)) { await endLayer(); return; }
    maybeTip(); if (st.taps < 3) showHint();
  }
  let freeN = 0;
  async function freePiece(q) {
    const isNew = !found[q.piece];
    SND.pop();
    await flyToTray(q.id, q.piece);
    if (isNew) {
      found[q.piece] = { at: today(), n: Date.now() + (freeN++) }; saveFound();
      const p = F.PIECE[q.piece]; focusSet = p.set;
      if (F.BY[p.set].pieces.every((pp) => found[pp.id])) winQueue.push(p.set);
    } else dig.score += 250;   // everything found already: a spare piece is worth a bonus
    st.freed++; save();
    updateTray();
    const sl = $("slots").querySelector(`[data-p="${q.piece}"]`); if (sl) sl.classList.add("fresh");
  }

  // ---------- the end of a layer ----------
  async function endLayer() {
    busy = true; clearHint(); dropTip();
    const n = B.left(board), bonus = B.bonus(n);
    dig.score += bonus;
    const carry = B.fossilsLeft(board);
    const ea = eraAt(dig.layer), nx = eraAt(dig.layer + 1);
    const best = st.best[st.diff] || 0; if (dig.score > best) st.best[st.diff] = dig.score;
    $("lcTitle").textContent = nx.cliff > ea.cliff ? "A fresh cliff!" : nx.era.id !== ea.era.id ? `Down to the ${nx.era.name}` : "Digging deeper";
    $("lcLine").textContent = n === 0 ? "Every block cleared!" : `${n} block${n === 1 ? "" : "s"} left over`;
    $("lcBonus").textContent = (bonus ? `Bonus +${bonus}` : "") + (carry.length ? `${bonus ? " · " : ""}the fossil comes down with you` : "");
    $("layerCard").hidden = false; SND.layer();
    updateEra();
    // the rock that's left crumbles away as you dig down
    const rest = [...els.entries()].filter(([id]) => { const w = where(+id); return w && w[2].sp !== "fossil"; });
    rest.forEach(([, el], i) => { setTimeout(() => { el.classList.add("gone"); }, reduced() ? 0 : 200 + i * 25); });
    await wait(1900);
    $("layerCard").hidden = true;
    newLayer(dig.layer + 1, carry);
    renderAll();
    busy = false;
    maybeTip(); showHint();
  }

  // ---------- the win: a finished skeleton ----------
  let cardAt = 0, winSet = null;
  function showWin(id) {
    return new Promise((resolve) => {
      busy = true; winSet = id;
      const host = $("winHost"); host.hidden = false;
      const show = window.STRATA_WIN.play(host, { set: id, backdrop: st.bg, reduced: reduced() });
      const t0 = performance.now();
      const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; chip.hidden = true; document.body.appendChild(chip);
      const chipT = setTimeout(() => { chip.hidden = false; }, GRACE);
      const onTap = (e) => {
        if (e.type === "keydown" && !["Enter", " ", "Escape"].includes(e.key)) return;
        if (e.type === "keydown") e.preventDefault();
        if (performance.now() - t0 < GRACE) return;
        show.skip();
      };
      host.addEventListener("pointerdown", onTap); document.addEventListener("keydown", onTap);
      show.done.then(() => {
        clearTimeout(chipT); chip.remove(); host.removeEventListener("pointerdown", onTap); document.removeEventListener("keydown", onTap);
        const c = F.BY[id];
        $("winArt").innerHTML = A.skeleton(id, c.pieces.map((p) => p.id), { ground: false });
        $("winTitle").textContent = `${c.name} complete!`;
        $("winEra").textContent = `${F.eraOf(c.era).name}, ${F.eraOf(c.era).ago}`;
        $("winFact").textContent = c.line;
        const col = F.collection();
        $("winCount").textContent = `${col.sets.filter((s) => s.complete).length} of ${col.sets.length} skeletons rebuilt`;
        $("win").hidden = false; cardAt = performance.now();
        winDone = () => { $("win").hidden = true; $("backCard").hidden = true; host.hidden = true; host.innerHTML = ""; busy = false; winSet = null; updateTray(); resolve(); };
      });
    });
  }
  let winDone = null;
  function admire() { $("win").hidden = true; $("backCard").hidden = false; }
  $("admireBtn").addEventListener("click", admire);
  $("keepBtn").addEventListener("click", () => { if (winDone) winDone(); });
  $("backCard").addEventListener("click", () => { $("backCard").hidden = true; $("win").hidden = false; cardAt = performance.now(); });
  $("win").addEventListener("click", (e) => { if (e.target.id === "win" && performance.now() - cardAt > 400) admire(); });

  // ---------- menus ----------
  function setDiff(d) {
    if (busy || d === st.diff) return;
    persist(); st.diff = d; save(); SND.pick(); paintSeg(); restoreDig(); renderAll(); fit(); showHint(); maybeTip();
  }
  function paintSeg() { document.querySelectorAll("#diffSeg button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.diff === st.diff)));
    document.querySelectorAll("#bgSeg button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.bg === st.bg))); }
  document.querySelectorAll("#diffSeg button").forEach((b) => b.addEventListener("click", () => setDiff(b.dataset.diff)));
  document.querySelectorAll("#bgSeg button").forEach((b) => b.addEventListener("click", () => { st.bg = b.dataset.bg; save(); paintSeg(); drawScene(); SND.pick(); }));
  function openHelp() { $("help").showModal(); $("help").scrollTop = 0; }
  $("helpBtn").addEventListener("click", openHelp);
  $("help").addEventListener("click", () => $("help").close());
  $("info").addEventListener("click", () => $("info").close());
  $("setBtn").addEventListener("click", () => { $("optSound").checked = st.sound; $("settings").showModal(); });
  $("optSound").addEventListener("change", () => { st.sound = $("optSound").checked; SND.set(st.sound); save(); });
  $("newBtn").addEventListener("click", () => { if (busy) return; startDig(); renderAll(); fit(); $("settings").close(); showHint(); maybeTip(); });
  $("card").addEventListener("click", () => openInfo(chooseFocus()));
  $("help").addEventListener("close", () => { if (!st.helped) { st.helped = true; save(); } });

  // How to play: a small picture of a group crumbling, and every special with its picture
  $("how").innerHTML = `<svg viewBox="0 0 220 58">${[0, 1, 2, 3, 4].map((i) => `<g transform="translate(${i * 44} 4) scale(1.25)">${S.block({ k: [3, 3, 0, 3, 2][i], sp: "" }).replace(/<\/?svg[^>]*>/g, "")}</g>`).join("")}</svg>`;
  $("specials").innerHTML = ["gold", "fault", "fall", "thunder", "crystal", "set"].map((k) => `<li><i>${S.special(k)}</i><span><b>${TIPS[k][1]}.</b> ${TIPS[k][2]}</span></li>`).join("") +
    `<li><i>${S.special("iron")}</i><span><b>Ironstone.</b> Too hard to crumble. Only a Thunder stone breaks it.</span></li>`;
  $("orn").innerHTML = `<span class="orn-spin">${S.ornament()}</span>`;
  $("hallIc").innerHTML = S.museumIcon();
  try { $("favicon").href = "data:image/svg+xml," + encodeURIComponent(S.favicon()); } catch (e) { /* keep the blank icon */ }
  if (window.HOUSE_KIT && HOUSE_KIT.tapSound) HOUSE_KIT.tapSound(() => SND.tap());

  // ---------- start ----------
  SND.set(st.sound);
  drawScene(); paintSeg(); restoreDig(); renderAll();
  requestAnimationFrame(() => { fit(); showHint(); setTimeout(maybeTip, 400); });
  let rz = 0;
  window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { drawScene(); fit(); }, 120); });
  window.addEventListener("house:insets", () => fit());
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  if (!st.helped) setTimeout(openHelp, 300);

  // ---------- test hooks (the smoke robot; also work on the live site) ----------
  window.__strata = {
    demoWin(id) { const pick = id || (F.live()[0] || {}).id; if ($("help").open) $("help").close(); return showWin(pick).then(() => 1), 1; },
    state: () => ({ diff: st.diff, layer: dig.layer, score: dig.score, left: B.left(board), moves: B.hasMove(board), fossils: B.fossilsLeft(board), found: Object.keys(found).length }),
    tap: (r, c) => play(r, c),
    async taps(n) { for (let i = 0; i < n; i++) { while (busy) await wait(50); const g = bestGroup(); if (!g) break; await play(g.r, g.c); } while (busy) await wait(50); return 1; },
    bg(id) { st.bg = id; save(); paintSeg(); drawScene(); return 1; },
    group: (r, c) => B.groupAt(board, r, c).length,
    // play the biggest group until the layer ends (for tests)
    async clearLayer() { const L = dig.layer; for (let i = 0; i < 200 && dig.layer === L; i++) { while (busy) await wait(50); if (dig.layer !== L) break; const g = bestGroup(); let t = g ? [g.r, g.c] : null; if (!t) { for (let r = 0; r < ROWS && !t; r++) for (let c = 0; c < COLS && !t; c++) if (board.g[r][c] && board.g[r][c].sp === "thunder") t = [r, c]; } if (!t) { await wait(2400); break; } await play(t[0], t[1]); } while (busy) await wait(50); return dig.layer; },
    board: () => board,
  };
})();
