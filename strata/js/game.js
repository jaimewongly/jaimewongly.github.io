/* Strata: the page. Draws the cliff (board.js decides), runs taps, falls, freed fossils flying to the fossil book, the
 * endless dig (rows rising from below, the eras changing with depth, the cave-in), the win show for a finished
 * skeleton, and the saves.
 * Saves: "strata.found" (the collection, creatures.js reads it) and "strata.v1" (settings, best scores, each
 * difficulty's dig in progress, the deepest era reached). Test hooks on window.__strata (demoWin, state, tap, era). */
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
  // v2 (2026-12-31): the endless dig is the only Strata. The old layer-by-layer digs are dropped (a fresh endless dig
  // starts instead); the test version's digs, bests and deepest era (kept in s.j while it was opt-in) become the main
  // ones, and an old layer dig's era also counts as reached. Fossils found ("strata.found") are never touched.
  const isObj = (o) => o && typeof o === "object" && !Array.isArray(o);
  const num = (n) => (typeof n === "number" && isFinite(n) ? n : 0);
  function load() {
    let s = null; try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { s = null; }
    s = isObj(s) ? s : {};
    let cur = isObj(s.cur) ? s.cur : {}, best = isObj(s.best) ? s.best : {}, deep = num(s.deep);
    if (s.v !== 2) {
      const j = isObj(s.j) ? s.j : {};
      // the old saves kept a layer number (the five eras had 2, 4, 2, 1 and 1 layers): which era it was in
      const layerEra = (L) => { let n = Math.max(0, Math.floor(num(L))) % F.ERAS.reduce((a, e) => a + e.layers, 0);
        for (let i = 0; i < F.ERAS.length; i++) { if (n < F.ERAS[i].layers) return i; n -= F.ERAS[i].layers; } return 0; };
      // an old layer dig's era counts as reached
      let old = 0;
      Object.values(cur).forEach((c) => { if (isObj(c) && typeof c.depth !== "number") old = Math.max(old, layerEra(c.layer)); });
      cur = isObj(j.cur) ? j.cur : {}; best = isObj(j.best) ? j.best : {}; deep = Math.max(num(j.deep), old);
      // a test-version dig carries on in the era it was in (its zone was the era it started at)
      Object.values(cur).forEach((c) => { if (!isObj(c) || typeof c.depth !== "number") return;
        const i = layerEra(c.layer); c.start = Math.min(i, Math.max(0, Math.floor(num(c.zone)))); c.zone = i; c.depth = Math.max(c.depth, i * 25); delete c.layer; });
    }
    deep = Math.max(0, Math.min(F.ERAS.length - 1, Math.floor(deep)));
    Object.keys(cur).forEach((k) => { const c = cur[k]; if (!isObj(c) || typeof c.depth !== "number" || !isObj(c.board)) delete cur[k]; });
    return { v: 2, diff: ["easy", "medium", "hard"].includes(s.diff) ? s.diff : "medium", bg: ["amber", "bone"].includes(s.bg) ? s.bg : "eras",
      sound: s.sound !== false, shake: s.shake !== false, best, cur, deep,
      taps: num(s.taps), helped: !!s.helped, freed: num(s.freed) };
  }
  let st = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* full or private: play on */ } };
  save();
  let found = F.readFound();
  try { if (localStorage.getItem("hoodoodigs.v1") != null) setTimeout(() => saveFound(), 0); } catch (e) { /* the retired Hoodoo Digs' finds are copied into strata.found once */ }
  function saveFound() { try { localStorage.setItem(F.KEY, JSON.stringify({ found })); } catch (e) { /* ignore */ } }

  // ---------- the endless dig (Jaime 2026-12-31: "so much better") ----------
  // A fresh row of rock rises from below every few taps and the dig ends when the rock reaches the top; the era changes
  // with depth (the whole cliff recolours in place, nothing is reset); bold rocks; a steep points curve; an outline and
  // points preview on the group you press; a Clean cliff jackpot. (body.juice in the CSS is the snappy timing.)
  B.opts.curve = "big"; S.setJuice(true); document.body.classList.add("juice");
  // animation beats (ms); a tap while rock is still settling is kept and played
  const T = { crumble: 120, fall: 170, add: 180, chain: 110, rise: 190 };
  // the tuning (a robot sim of 300 digs per difficulty, half biggest-group, half any-group taps: a dig lasts about 110
  // to 120 taps on Easy and Medium, about 100 on Hard, 3 or 4 minutes): a row rises every RISE taps, by rows risen so far
  // in this dig (1.5 = two rows every three taps); with no move left a row rises at once. A fossil drops in after
  // FOS_EVERY taps with none on the cliff; each new row holds a special SP_ROW of the time; a dig starts with START_ROWS
  // rows of rock. An era is ZONE_M metres (rows) deep: 25 (was 12, Jaime: the era changed "a little bit early"). The same
  // sim digs a median 56 m on Easy, 46 m on Medium, 50 m on Hard, so from the top most Medium digs see 2 or 3 eras
  // (Medium: 8% one, 52% two, 23% three, 17% four or five).
  const ZONE_M = 25, FOS_EVERY = 5, SP_ROW = 0.3, START_ROWS = 5, CLEAN_BONUS = 2000;
  const RISE = { easy: [[10, 3], [40, 2], [1e9, 1.5]], medium: [[15, 3], [1e9, 2]], hard: [[6, 3], [45, 2], [1e9, 1.5]] };
  const riseEvery = () => { for (const [upto, n] of RISE[st.diff] || RISE.medium) if (dig.rows < upto) return n; return 2; };

  // ---------- eras: era i starts i * ZONE_M metres down ----------
  const zoneAt = (d) => Math.max(0, Math.min(F.ERAS.length - 1, Math.floor(d / ZONE_M)));
  const eraNow = () => F.ERAS[dig ? dig.zone || 0 : 0] || F.ERAS[0];
  const placeName = (e) => { const b = S.BACKDROPS.find((x) => x.id === e.id); return b ? b.name.split(": ")[1] || "" : ""; };

  // the place behind the page: the era's own (the default, "eras"), or a fixed Amber or Bone wall from Settings
  const sceneId = () => (st.bg === "eras" ? eraNow().id : st.bg);
  // the board's rocks, the cliff's hollow and the page colour follow the era
  function useEra() { const id = eraNow().id; S.setEra(id); document.body.dataset.era = id; return id; }

  // ---------- the dig in progress ----------
  let board = null, dig = null, busy = false, cursor = null, run = 0;
  // settling: a tap's falls are playing; a new tap is kept in queued and the falls hurry to the end
  let settling = false, queued = null, hurryFn = null, hurrying = false;
  const canTap = () => !busy || settling;
  function hwait(ms) { if (hurrying) return Promise.resolve(); return new Promise((ok) => { const done = () => { clearTimeout(t); if (hurryFn === done) hurryFn = null; ok(); }; const t = setTimeout(done, reduced() ? Math.min(ms, 40) : ms); hurryFn = done; }); }
  function hurry() { hurrying = true; if (hurryFn) hurryFn(); }
  const bwait = hwait;
  const KINDS = { easy: 4, medium: 5, hard: 5 };
  function persist() { st.cur[st.diff] = dig; save(); }
  // a fresh endless dig, starting at era zone (default: the top, the Ice Age); start: the era it began in
  function startRun(zone) {
    const z = Math.max(0, Math.min(st.deep, zone != null ? zone : 0));
    dig = { score: 0, board: null, depth: z * ZONE_M, rows: 0, acc: 0, sinceF: 0, finds: 0, start: z, zone: z, armed: true, tall: false };
    board = B.make({ cols: COLS, rows: ROWS, kinds: KINDS[st.diff], diff: st.diff, fossils: [] });
    for (let r = 0; r < ROWS - START_ROWS; r++) for (let c = 0; c < COLS; c++) board.g[r][c] = null;
    const piece = F.pick(found, eraNow().id, Math.random, []); if (piece) B.drop(board, piece);
    dig.board = board; run = 0; showRun(); persist();
  }
  function restoreDig() {
    const c = st.cur[st.diff];
    if (c && c.board && Array.isArray(c.board.g) && c.board.g.length === ROWS && typeof c.depth === "number") {
      try {
        dig = Object.assign({ rows: 0, acc: 0, sinceF: 0, finds: 0, armed: true, tall: false }, c, { board: B.restore(c.board) });
        dig.zone = Math.max(0, Math.min(F.ERAS.length - 1, Math.floor(num(dig.zone)))); dig.start = Math.max(0, Math.min(dig.zone, Math.floor(num(dig.start))));
        dig.over = false; board = dig.board; run = 0; showRun(); return;
      } catch (e) { /* damaged: a fresh dig */ }
    }
    startRun();
  }
  // a dig counts as in progress once it has been played (the New dig picker asks before ending it)
  const inProgress = () => !!dig && !dig.over && (dig.score > 0 || dig.rows > 0);

  // ---------- layout ----------
  const boardEl = $("board");
  let cell = 40;
  function fit() {
    const W = Math.min(window.innerWidth, 760), H = window.innerHeight;
    const top = $("cliff").getBoundingClientRect().top + window.scrollY;
    const tl = $("tools"), trayH = tl ? tl.offsetHeight + 22 : 0;   // the New dig button at the bottom (and the row chip above it)
    const wide = W >= 700;
    const byW = wide ? (Math.min(W - 20, 560) - 22) / COLS : (W - 60) / COLS;   // phones: a little room for the cave walls either side
    const byH = (H - top - trayH - 26 - parseFloat(getComputedStyle(document.body).getPropertyValue("--sab") || 0)) / ROWS;
    cell = Math.max(30, Math.min(wide ? 62 : 52, Math.floor(Math.min(byW, byH))));
    document.documentElement.style.setProperty("--cell", cell + "px");
    boardEl.style.setProperty("--cols", COLS); boardEl.style.setProperty("--rows", ROWS);
    placeAll(false);
    const z = freeZone(); if ([sceneId(), window.innerWidth, window.innerHeight, z].join() !== sceneKey) drawScene();
  }
  let sceneKey = "";
  function freeZone() { const r = $("cliff").getBoundingClientRect(); return r.height ? [Math.round(r.bottom + 10), window.innerHeight] : null; }
  function drawScene(to) { if (rolling) return; const id = to || sceneId(), z = freeZone(); sceneKey = [id, window.innerWidth, window.innerHeight, z].join(); $("scene").innerHTML = S.backdrop(id, window.innerWidth, window.innerHeight, z); document.body.dataset.bg = st.bg === "eras" ? id : st.bg;
    const tc = document.querySelector('meta[name="theme-color"]'); if (tc) tc.content = (S.BACKDROPS.find((b) => b.id === id) || {}).theme || "#84b5cf"; }
  let rolling = false;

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
  function renderAll() { useEra(); boardEl.innerHTML = ""; els.clear(); boardEl.appendChild(bedEl); placeAll(false); boardEl.appendChild(cursorEl); updateEra(); updateTray();
    $("cliff").classList.toggle("tall", B.height(board) >= ROWS - 1); }
  // the bedrock line: dig the cliff down below it for the Clean cliff jackpot
  const bedEl = document.createElement("i"); bedEl.className = "bedrock";
  // a new era: every block stays just where it is and takes on the new era's rock of its own kind (kind k stays kind
  // k, so every group still matches), a wave of colour running down the cliff, top row first. Taps carry on throughout.
  function recolour() {
    useEra();
    const wave = reduced() ? 0 : 60;   // ms a row: about 0.5 s top to bottom
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const x = board.g[r][c]; if (!x || !B.isRock(x)) continue; const id = x.id;
      setTimeout(() => { const el = els.get(id), w = where(id); if (!el || !w) return; el.innerHTML = S.block(w[2]);
        if (!reduced()) { const sv = el.firstElementChild; if (sv && sv.animate) sv.animate([{ transform: "scale(1)", filter: "brightness(1.35)" }, { transform: "scale(1.1)", filter: "brightness(1.2)", offset: 0.35 }, { transform: "scale(1)", filter: "brightness(1)" }], { duration: 300, easing: "ease-out" }); } },
        r * wave + c * 8);
    }
  }
  // a new layer comes up into the cliff from below as you dig down, the bottom rows first
  function riseIn() {
    if (reduced()) return;
    boardEl.classList.add("rising");
    els.forEach((el, id) => { const w = where(id); if (!w) return; const [r, c] = w;
      el.style.transition = "none"; el.style.transform = `translate(${c * cell}px, ${(r + 2.2) * cell}px)`; el.style.opacity = "0"; void el.offsetWidth;
      el.style.transition = `transform .42s cubic-bezier(.3, 1.25, .6, 1) ${(ROWS - 1 - r) * 30 + c * 6}ms, opacity .2s linear ${(ROWS - 1 - r) * 30}ms`;
      el.style.transform = pos(r, c); el.style.opacity = ""; });
    setTimeout(() => { boardEl.classList.remove("rising"); els.forEach((el) => { el.style.transition = ""; }); }, 760);
  }
  // a fossil with little rock left under it gives a gentle bob
  function nearMarks() {
    for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) {
      const x = board.g[r][c]; if (!x || x.sp !== "fossil") continue;
      let under = 0; for (let rr = r + 1; rr < ROWS; rr++) if (board.g[rr][c]) under++;
      const el = els.get(x.id); if (el) { el.classList.toggle("near", under > 0 && under <= 2); el.classList.toggle("last", lastPiece(x.piece)); }
    }
  }

  // ---------- the era sign and score ----------
  // the depth gauge: how deep, how far to the next era, and a thin bar filling up to it
  function updateEra() {
    const i = dig.zone || 0, e = F.ERAS[i], nx = F.ERAS[i + 1];
    $("eraName").textContent = e.name;
    $("eraAgo").textContent = e.ago;
    const to = nx ? Math.max(1, (i + 1) * ZONE_M - dig.depth) : 0;
    $("eraLayer").textContent = `${dig.depth} m` + (nx ? ` · ${nx.name} in ${to} m` : " · the deepest rock");
    const fill = nx ? Math.max(0, Math.min(1, (dig.depth - i * ZONE_M) / ZONE_M)) : 1;
    $("gauge").style.setProperty("--fill", fill.toFixed(3));
    $("gauge").setAttribute("aria-label", nx ? `${to} metres to the ${nx.name}` : "The deepest rock");
    rowChip();
    if (!scoreAnim) $("score").textContent = dig.score.toLocaleString();
  }
  // the chip under the cliff counting down to the next row
  function rowChip() {
    const el = $("rowChip"); if (!el || !dig) return;
    const n = Math.max(1, Math.ceil((1 - dig.acc) * riseEvery() - 1e-6));
    el.hidden = false; $("rowN").textContent = n === 1 ? "next tap" : `in ${n} taps`;
  }

  // ---------- the fossil book ----------
  function setInfo(id) { const c = F.BY[id]; const got = c.pieces.filter((p) => found[p.id]).length; return { c, got, of: c.pieces.length, need: c.pieces.filter((p) => !found[p.id]) }; }
  // the book button on the bar counts the pieces found; the book lists every creature by era (Jaime, 2026-12-30: no
  // big finds tray on screen, it cluttered the dig; the book keeps track instead)
  function updateTray() {
    const live = F.live(), got = live.reduce((n, c) => n + c.pieces.filter((p) => found[p.id]).length, 0), of = live.reduce((n, c) => n + c.pieces.length, 0);
    $("bookN").textContent = got ? String(got) : ""; $("bookN").hidden = !got;
    $("bookBtn").setAttribute("aria-label", `The fossil book: ${got} of ${of} pieces found`);
  }
  // the other finds under the creatures: fossils and gems, Western finds, lost and found (not found yet: a soft outline)
  const FIND_GROUPS = [["fossil", "Fossils and gems", "Dug up in the Strata cliffs"], ["west", "Western finds", "Lost on the old trail"], ["lost", "Lost and found", "Dropped by friends"]];
  function otherFinds() {
    return FIND_GROUPS.map(([g, title, sub]) => { const ss = F.SPOTS.filter((s) => s.group === g); if (!ss.length) return "";
      return `<h3>${esc(title)} <small>${esc(sub)}</small></h3><div class="book-grid">${ss.map((s) => { const ok = !!found[s.id];
        return `<div class="bk it${ok ? " full" : " none"}" aria-label="${esc(ok ? s.name : "Not found yet")}"><span class="bk-art">${A.find(s.id, { ghost: !ok })}</span><b>${esc(ok ? s.name : "Not found yet")}</b></div>`; }).join("")}</div>`; }).join("");
  }
  function renderBook() {
    const live = F.live(), done = live.filter((c) => c.pieces.every((p) => found[p.id])).length;
    const got = live.reduce((n, c) => n + c.pieces.filter((p) => found[p.id]).length, 0), of = live.reduce((n, c) => n + c.pieces.length, 0);
    $("bookSum").textContent = `${got} of ${of} pieces found · ${done} of ${live.length} skeletons rebuilt · ${F.SPOTS.filter((s) => found[s.id]).length} of ${F.SPOTS.length} other finds`;
    $("bookList").innerHTML = F.ERAS.map((e) => { const cs = live.filter((c) => c.era === e.id); if (!cs.length) return "";
      return `<h3>${esc(e.name)} <small>${esc(e.ago)}</small></h3><div class="book-grid">${cs.map((c) => { const n = c.pieces.filter((p) => found[p.id]).length, full = n === c.pieces.length;
        return `<button class="bk${full ? " full" : ""}${n ? "" : " none"}" data-set="${c.id}" aria-label="${esc(c.name)}: ${n} of ${c.pieces.length} pieces${full ? ", rebuilt" : ""}"><span class="bk-art">${A.skeleton(c.id, c.pieces.filter((p) => found[p.id]).map((p) => p.id), { ground: full, fade: true })}</span><b>${esc(c.name)}</b><span class="dots">${c.pieces.map((p) => `<i class="${found[p.id] ? "on" : ""}"></i>`).join("")}</span></button>`; }).join("")}</div>`; }).join("") + otherFinds();
  }
  function openBook() { renderBook(); $("book").showModal(); $("book").scrollTop = 0; }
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
    return;   // Jaime 12-31: no over-the-board hints, they got in the way (the ? help explains the rules)
    if (st.taps >= 3 || busy) return;
    const g = bestGroup(); if (!g) return;
    const kinds = new Set(g.g.map(([r, c]) => board.g[r][c].k).filter((k) => k >= 0));
    $("hintTxt").textContent = kinds.size > 1 ? `Tap these ${g.g.length}: the crystal joins them all` : `Tap the ${g.g.length} ${S.rocks()[g.k].name} rocks to crumble them`;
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
    crystal: ["crystal", "Crystal", "Every group of rock touching it, any colour, crumbles together in one big crumble."],
    set: ["set", "Setting stone", "Crumble it before its count runs out, or it sets into ironstone."],
  };
  let tipEl = null, tipT = 0;
  function maybeTip() {
    return;   // Jaime 12-31: no special-rock tips over the board either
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
    groupPreview(null);
    if (!rc) return [];
    const g = B.groupAt(board, rc[0], rc[1]);
    g.forEach(([r, c]) => { const x = board.g[r][c], el = x && els.get(x.id); if (el) el.classList.add("hot"); });
    if (board.g[rc[0]][rc[1]] && board.g[rc[0]][rc[1]].sp === "thunder") for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const x = board.g[rc[0] + dr] && board.g[rc[0] + dr][rc[1] + dc]; if (x && x.sp !== "fossil") { const el = els.get(x.id); if (el) el.classList.add("hot"); } }
    groupPreview(rc, g);
    return g;
  }
  // an outline round the whole group you press (or hover), and a small preview of its points
  let outEl = null, prevEl = null;
  function groupPreview(rc, g) {
    if (outEl) { outEl.remove(); outEl = null; } if (prevEl) { prevEl.remove(); prevEl = null; }
    if (!rc) return;
    const x0 = board.g[rc[0]][rc[1]]; if (!x0) return;
    let cells = g;
    if (x0.sp === "thunder") { cells = [[rc[0], rc[1]]]; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const r = rc[0] + dr, c = rc[1] + dc, y = (dr || dc) && board.g[r] && board.g[r][c]; if (y && y.sp !== "fossil") cells.push([r, c]); } }
    if (!cells.length) return;
    const has = new Set(cells.map(([r, c]) => r * 64 + c)); let d = "";
    cells.forEach(([r, c]) => { const X = c * cell, Y = r * cell, E = cell;
      if (!has.has((r - 1) * 64 + c)) d += `M${X} ${Y}h${E}`; if (!has.has((r + 1) * 64 + c)) d += `M${X} ${Y + E}h${E}`;
      if (c === 0 || !has.has(r * 64 + c - 1)) d += `M${X} ${Y}v${E}`; if (c === COLS - 1 || !has.has(r * 64 + c + 1)) d += `M${X + E} ${Y}v${E}`; });
    const W = COLS * cell, H = ROWS * cell, wrap = document.createElement("div");
    wrap.innerHTML = `<svg class="gout" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><path d="${d}" fill="none" stroke="#7a4e32" stroke-width="7" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff1c8" stroke-width="3.4" stroke-linecap="round"/></svg>`;
    outEl = wrap.firstChild; fx.appendChild(outEl);
    const gold = cells.some(([r, c]) => board.g[r][c] && board.g[r][c].sp === "gold"), n = cells.length, pts = B.points(n) * (gold ? 3 : 1);
    const top = Math.min(...cells.map(([r]) => r)), tc = cells.filter(([r]) => r === top).map(([, c]) => c), mc = tc.reduce((a, b) => a + b, 0) / tc.length;
    prevEl = document.createElement("div"); prevEl.className = "gprev" + (top === 0 ? " in" : "");
    prevEl.innerHTML = `${n} blocks · <b>${pts.toLocaleString()}</b>`;
    prevEl.style.left = Math.max(62, Math.min(W - 46, cx(mc))) + "px"; prevEl.style.top = (8 + top * cell - 3) + "px";
    fx.appendChild(prevEl);
  }
  boardEl.addEventListener("pointerdown", (e) => {
    if (!canTap() || !e.isPrimary) return;
    const rc = cellAt(e); if (!rc) return;
    down = { rc, id: e.pointerId }; clearHint();
    lightGroup(rc);
  });
  boardEl.addEventListener("pointermove", (e) => {
    if (!canTap()) return;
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
    if (!canTap()) return;
    const mv = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (mv) { e.preventDefault(); cursor = cursor || [ROWS - 1, 0]; cursor = [Math.max(0, Math.min(ROWS - 1, cursor[0] + mv[0])), Math.max(0, Math.min(COLS - 1, cursor[1] + mv[1]))]; showCursor(); lightGroup(cursor); }
    else if ((e.key === "Enter" || e.key === " ") && cursor) { e.preventDefault(); play(cursor[0], cursor[1]); }
  });
  // the keyboard cursor shows only for keyboard play: a tap also focuses the cliff, and then it is just a stray white
  // outline on the bottom-left block (Jaime 2026-12-30)
  boardEl.addEventListener("focus", () => { if (!boardEl.matches(":focus-visible")) return; if (!cursor) cursor = [ROWS - 1, 0]; showCursor(); });
  boardEl.addEventListener("pointerdown", () => { cursorEl.hidden = true; });
  boardEl.addEventListener("blur", () => { cursorEl.hidden = true; });
  function showCursor() { cursorEl.hidden = false; cursorEl.style.transform = pos(cursor[0], cursor[1]); }

  // ---------- a move ----------
  function crumbs(cells, big) {
    if (reduced()) return;
    cells.slice(0, big ? 26 : 18).forEach((c, i) => {
      for (let k = 0; k < (big ? 3 : 2); k++) {
        const d = document.createElement("i"); d.className = "crumb"; d.style.background = c.k >= 0 ? S.rocks()[c.k].face : c.sp === "crystal" ? "#b6e6dd" : "#9d7a5a";
        d.style.left = (8 + c.c * cell + cell / 2 - 4) + "px"; d.style.top = (8 + c.r * cell + cell / 2 - 4) + "px"; fx.appendChild(d);
        const dx = (Math.random() - 0.5) * cell * 1.4, dy = cell * (0.6 + Math.random());
        d.animate([{ transform: "translate(0,0) rotate(0) scale(1)", opacity: 1 }, { transform: `translate(${dx * 0.8}px, ${dy * 0.8}px) rotate(${(Math.random() - 0.5) * 240}deg) scale(.7)`, opacity: 1, offset: 0.75 }, { transform: `translate(${dx}px, ${dy}px) rotate(${(Math.random() - 0.5) * 300}deg) scale(0)`, opacity: 1 }], { duration: 520 + i * 6, easing: "cubic-bezier(.3,.6,.6,1)" }).onfinish = () => d.remove();
      }
    });
  }
  function pointsPop(r, c, n, gold, best, runN) {
    const p = document.createElement("div"); p.className = "pts" + (gold ? " gold" : "") + (best ? " best" : "");
    p.innerHTML = (best ? `<i class="star">${GLINT}</i>` : "") + "+" + n.toLocaleString() + (runN ? ` <small>· run x${runN}</small>` : "");
    p.style.left = cx(c) + "px"; p.style.top = cy(r) + "px"; fx.appendChild(p);
    const s1 = n >= 3000 ? 1.5 : n >= 1000 ? 1.3 : n >= 300 ? 1.12 : 1;
    p.animate([{ transform: "translate(-50%,-50%) scale(.6)", opacity: 0 }, { transform: `translate(-50%,-120%) scale(${s1})`, opacity: 1, offset: 0.2 }, { transform: `translate(-50%,-190%) scale(${s1})`, opacity: 1, offset: 0.78 }, { transform: `translate(-50%,-200%) scale(${s1 * 1.12})`, opacity: 1, offset: 0.86 }, { transform: `translate(-50%,-200%) scale(0)`, opacity: 1 }], { duration: reduced() ? 300 : 900, easing: "ease-out" }).onfinish = () => p.remove();
  }
  // a freed fossil flies from the bottom of the cliff up to the book button, which gives a little pop
  // the piece pops out of its rock (a crack of matrix crumbs, rays behind it, a shimmer), hangs a moment, then flies
  // to the fossil book with a trail of glints
  async function flyToTray(id, piece) {
    const el = els.get(id); const from = el ? el.getBoundingClientRect() : boardEl.getBoundingClientRect();
    if (el) { el.remove(); els.delete(id); }
    if (reduced()) { SND.reveal(); return; }
    // the rock shell breaks
    const r0 = boardEl.getBoundingClientRect(), fr = (from.top - r0.top) / cell, fc = (from.left - r0.left) / cell;
    for (let k = 0; k < 10; k++) {
      const d = document.createElement("i"); d.className = "crumb"; d.style.background = k % 3 ? "#b98a5e" : "#f1dcb4";
      d.style.left = (8 + fc * cell + cell / 2 - 4) + "px"; d.style.top = (8 + fr * cell + cell / 2 - 4) + "px"; fx.appendChild(d);
      const a = (k / 10) * Math.PI * 2, dx = Math.cos(a) * cell * 0.9, dy = Math.sin(a) * cell * 0.7 + cell * 0.4;
      d.animate([{ transform: "translate(0,0)", opacity: 1 }, { transform: `translate(${dx}px, ${dy}px) rotate(${(Math.random() - 0.5) * 300}deg)`, opacity: 0 }], { duration: 560, easing: "cubic-bezier(.2,.7,.5,1)" }).onfinish = () => d.remove();
    }
    const fl = document.createElement("div"); fl.className = "flyer"; fl.innerHTML = `<i class="rays">${RAYS}</i><span class="fly-art">${A.find(piece)}</span>`; document.body.appendChild(fl);
    const to = $("bookBtn").getBoundingClientRect();
    const x0 = from.left + from.width / 2 - 23, y0 = from.top + from.height / 2 - 23, x1 = to.left + to.width / 2 - 23, y1 = to.top + to.height / 2 - 23;
    const yUp = y0 - Math.max(40, cell * 1.3);
    SND.reveal();
    await fl.animate([{ transform: `translate(${x0}px, ${y0}px) scale(.6)` }, { transform: `translate(${x0}px, ${yUp}px) scale(1.75)`, offset: 0.55 }, { transform: `translate(${x0}px, ${yUp + 4}px) scale(1.6)` }],
      { duration: 420, easing: "cubic-bezier(.3,1.5,.5,1)", fill: "forwards" }).finished.catch(() => {});
    for (let i = 0; i < 3; i++) glint(x0 + 23 + (Math.random() - 0.5) * 70, yUp + 23 + (Math.random() - 0.5) * 60, 22, 700, document.body);
    await wait(300);
    fl.classList.add("go");
    const mx = (x0 + x1) / 2 - 40, my = (yUp + y1) / 2;
    const trail = setInterval(() => { const b = fl.getBoundingClientRect(); glint(b.left + b.width / 2, b.top + b.height / 2, 18, 600, document.body); }, 70);
    await fl.animate([{ transform: `translate(${x0}px, ${yUp + 4}px) scale(1.6)` }, { transform: `translate(${mx}px, ${my}px) scale(1.2)`, offset: 0.45 }, { transform: `translate(${x1}px, ${y1}px) scale(.45)`, opacity: 0.7 }],
      { duration: 720, easing: "cubic-bezier(.45,.05,.4,1)", fill: "forwards" }).finished.catch(() => {});
    clearInterval(trail);
    fl.remove();
  }
  // flat rays behind a piece as it pops out of the rock
  const RAYS = `<svg viewBox="-50 -50 100 100">${Array.from({ length: 10 }, (_, i) => `<path d="M0 0L-4.5 -44L4.5 -44Z" transform="rotate(${i * 36})" fill="${i % 2 ? "#ffe2a0" : "#fff1c8"}" stroke="#7a4e32" stroke-width="1.4" stroke-linejoin="round"/>`).join("")}<circle r="20" fill="#fff1c8"/></svg>`;

  // ---------- the hook: dig runs, chain reactions, words, glints, the shake ----------
  // A dig run: big crumbles (5+ blocks, or a chain reaction) one tap after another. Each tap in a run earns a quarter
  // more per step, the crumble climbs in pitch and the cliff's rim warms up like lantern light. A small tap ends it,
  // and every layer starts fresh (it is never counted across days).
  const RUN_AT = 5;
  // a little miner's pickaxe (Jaime 2026-12-30: a pickaxe, not a flame, on the dig-run chip)
  const PICK = `<svg viewBox="0 0 20 24"><path d="M4.5 22.5L13 6.5" stroke="#7a4e32" stroke-width="5.2" stroke-linecap="round"/><path d="M4.5 22.5L13 6.5" stroke="#c98f5a" stroke-width="2.4" stroke-linecap="round"/>` +
    `<path d="M1.8 10.2C5.6 3.2 13.6 1 19.2 6.6L17.6 8.6C13.2 5.4 7.6 6.4 4.4 11.6Z" fill="#a9b4bc" stroke="#7a4e32" stroke-width="1.8" stroke-linejoin="round"/>` +
    `<path d="M6.4 7.4C9 5.4 12.4 4.6 15.4 5.6" fill="none" stroke="#dfe6ea" stroke-width="1.3" stroke-linecap="round"/><circle cx="12.4" cy="6.2" r="1.5" fill="#7a4e32"/></svg>`;
  $("runIc").innerHTML = PICK;
  function showRun(pop) {
    const el = $("run"); if (!el) return;
    el.hidden = run < 2; $("runN").textContent = "x" + run;
    el.style.setProperty("--fl", Math.min(1, (run - 2) / 5)); el.dataset.lv = run >= 9 ? 4 : run >= 7 ? 3 : run >= 5 ? 2 : 1;
    $("cliff").dataset.run = run >= 2 ? String(Math.min(5, run - 1)) : "";
    const sc = 1 + Math.min(6, Math.max(0, run - 2)) * 0.05; el.style.transform = `scale(${sc})`;
    if (pop && run >= 2 && !reduced()) el.animate([{ transform: "scale(.6)" }, { transform: `scale(${sc + 0.3})`, offset: 0.55 }, { transform: `scale(${sc})` }], { duration: 420, easing: "ease-out" });
  }
  const RUN_WORDS = { 3: "Rumbling!", 5: "Rockslide!", 7: "Landslide!", 9: "Earthquake!" };
  function word(t, big) {
    const w = $("word"); w.textContent = t; w.classList.toggle("big", !!big);
    w.classList.remove("show"); void w.offsetWidth; w.classList.add("show");
  }
  // the score counts up instead of jumping, with a little pop when it's a big haul
  let scoreAnim = 0;
  function countScore(a, b) {
    cancelAnimationFrame(scoreAnim); scoreAnim = 0; const el = $("score");
    if (reduced() || b - a < 10) { el.textContent = b.toLocaleString(); return; }
    const t0 = performance.now(), ms = Math.min(900, 300 + (b - a) / 4);
    const step = (t) => { const p = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(a + (b - a) * e).toLocaleString(); if (p < 1) scoreAnim = requestAnimationFrame(step); else { scoreAnim = 0; el.textContent = dig.score.toLocaleString(); } };
    scoreAnim = requestAnimationFrame(step);
    if (b - a >= 300) el.animate([{ transform: "scale(1)" }, { transform: "scale(1.25)", offset: 0.3 }, { transform: "scale(1)" }], { duration: 500, easing: "ease-out" });
  }
  function shake(power) {
    if (!st.shake || reduced()) return;
    const p = Math.min(5, power), cl = $("cliff");
    cl.animate([{ transform: "translate(0,0)" }, { transform: `translate(${-p}px, ${p * 0.4}px)` }, { transform: `translate(${p * 0.8}px, ${-p * 0.3}px)` }, { transform: `translate(${-p * 0.4}px, 0)` }, { transform: "translate(0,0)" }], { duration: 260, easing: "ease-out" });
  }
  // a little four-point glint, like light catching a facet
  const GLINT = `<svg viewBox="-8 -8 16 16"><path d="M0 -7Q1 -1 7 0Q1 1 0 7Q-1 1 -7 0Q-1 -1 0 -7Z" fill="#fffaf0" stroke="#7a4e32" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
  function glint(x, y, sz, ms, host, dx = 0, dy = 0) {
    const g = document.createElement("i"); g.className = "glint" + ((host || fx) === document.body ? " fixed" : ""); g.innerHTML = GLINT;
    g.style.width = g.style.height = sz + "px"; g.style.left = x - sz / 2 + "px"; g.style.top = y - sz / 2 + "px"; (host || fx).appendChild(g);
    g.animate([{ transform: "scale(0) rotate(0)", opacity: 0 }, { transform: `translate(${dx / 2}px, ${dy / 2}px) scale(1) rotate(45deg)`, opacity: 1, offset: 0.45 }, { transform: `translate(${dx}px, ${dy}px) scale(0) rotate(90deg)`, opacity: 0 }],
      { duration: ms || 900, easing: "ease-in-out" }).onfinish = () => g.remove();
  }
  const cx = (c) => 8 + c * cell + cell / 2, cy = (r) => 8 + r * cell + cell / 2;
  function burst(r, c, n, rad, ms) { if (reduced()) return; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + Math.random() * 0.4; glint(cx(c) + Math.cos(a) * rad * 0.4, cy(r) + Math.sin(a) * rad * 0.4, cell * 0.42, ms || 700, null, Math.cos(a) * rad, Math.sin(a) * rad); } }
  // a ring pushing out from a special that goes off in a chain reaction
  function ring(r, c, sp) {
    if (reduced()) return;
    const d = document.createElement("i"); d.className = "ring " + sp; d.style.left = cx(c) + "px"; d.style.top = cy(r) + "px"; d.style.width = d.style.height = cell * (sp === "fault" ? 2.4 : 3.2) + "px"; fx.appendChild(d);
    d.animate([{ transform: "translate(-50%,-50%) scale(.2)", opacity: 1 }, { transform: "translate(-50%,-50%) scale(1)", opacity: 1, offset: 0.9 }, { transform: "translate(-50%,-50%) scale(1.04)", opacity: 0 }], { duration: 460, easing: "ease-out" }).onfinish = () => d.remove();
  }
  // idle glints on the things worth having: gold seams, crystals, thunder stones and fossils (a last piece glints most)
  setInterval(() => {
    if (busy || reduced() || document.hidden || !board || document.querySelector("dialog[open]") || !$("win").hidden) return;
    const shiny = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const x = board.g[r][c]; if (!x) continue;
      if (x.sp === "gold" || x.sp === "crystal" || x.sp === "thunder") shiny.push([r, c, 1]);
      else if (x.sp === "fossil") shiny.push([r, c, lastPiece(x.piece) ? 3 : 1.5]); }
    const pickOne = () => { const t = shiny.reduce((n, s) => n + s[2], 0) * Math.random(); let a = 0; for (const s of shiny) { a += s[2]; if (a >= t) return s; } return shiny[0]; };
    for (let n = shiny.length > 2 && Math.random() < 0.4 ? 2 : 1; n > 0 && shiny.length; n--) { const [r, c] = pickOne(); glint(8 + c * cell + cell * (0.2 + Math.random() * 0.6), 8 + r * cell + cell * (0.15 + Math.random() * 0.4), cell * (0.36 + Math.random() * 0.12), 900); }
    // a warm run: the rock itself catches the light now and then
    if (run >= 3) { const r = Math.floor(Math.random() * ROWS), c = Math.floor(Math.random() * COLS); if (board.g[r][c]) glint(8 + c * cell + cell * 0.3, 8 + r * cell + cell * 0.25, cell * 0.34, 800); }
  }, 850);
  // is this piece the last one its creature still needs?
  function lastPiece(piece) { const p = F.PIECE[piece]; if (!p || found[piece]) return false; return F.BY[p.set].pieces.filter((q) => !found[q.id]).length === 1; }

  // the find card: the creature's skeleton so far, with how many pieces are left
  let findT = 0;
  function findCard(id, name, line, tease, artHtml) {
    $("findArt").innerHTML = artHtml != null ? artHtml : A.skeleton(id, setInfo(id).c.pieces.filter((p) => found[p.id]).map((p) => p.id), { fade: true });
    $("findName").textContent = name; $("findLine").textContent = line;
    const f = $("find"); f.hidden = false; f.classList.toggle("tease", !!tease);
    // below the New dig button when there is room for it, otherwise just inside the cliff top edge (never over the score)
    const cr = $("cliff").getBoundingClientRect(); f.classList.toggle("inside", window.innerHeight - cr.bottom < 136);
    if (!reduced()) f.animate([{ transform: "translate(-50%, 10px) scale(.85)", opacity: 0 }, { transform: "translate(-50%, 0) scale(1.04)", opacity: 1, offset: 0.6 }, { transform: "translate(-50%, 0) scale(1)", opacity: 1 }], { duration: 380, easing: "ease-out" });
    clearTimeout(findT); findT = setTimeout(() => { f.hidden = true; }, tease ? 3200 : 2600);
  }
  // a new layer: if it holds the last piece of a creature (or a creature's very first), say so once
  function layerTease() {
    const ps = B.fossilsLeft(board);
    const last = ps.find(lastPiece);
    if (last) { const c = F.BY[F.PIECE[last].set]; findCard(c.id, c.name, "Last piece is in the cliff!", true); SND.tease(0.1); return; }
    const first = ps.find((p) => F.PIECE[p] && !found[p] && F.BY[F.PIECE[p].set].pieces.every((q) => !found[q.id]));
    if (first) { const c = F.BY[F.PIECE[first].set]; findCard(c.id, "A new creature", "is buried in the cliff", false); }
  }

  let winQueue = [];
  async function play(r, c) {
    if (busy) { if (settling) { queued = [r, c]; hurry(); } return; }
    const x = board.g[r][c]; if (!x) return;
    lightGroup(null);
    const top = bestGroup(), topN = top ? top.g.length : 0;
    const res = B.tap(board, r, c);
    if (!res) { const el = els.get(x.id); if (el) { el.classList.remove("wiggle"); void el.offsetWidth; el.classList.add("wiggle"); } SND.nope(); return; }
    busy = true; dropTip(); clearHint();
    settling = true; hurrying = false; queued = null;
    st.taps++;
    // the dig run
    const w0 = res.steps[0].cells.length, bigTap = w0 >= RUN_AT || res.chain > 1;
    run = bigTap ? run + 1 : 0;
    const runBonus = run >= 2 ? Math.round(res.points * 0.25 * Math.min(run - 1, 6)) : 0;
    const was = dig.score;
    dig.score += res.points + runBonus;
    showRun(true); countScore(was, dig.score);
    // sounds for what happened (the crumble she loves, climbing in a run)
    const lift = run >= 2 ? Math.min(12, (run - 1) * 2) : 0;
    SND.crumble(w0, lift);
    if (run >= 2) SND.run(run);
    if (x.sp === "thunder") SND.thunder();
    if (res.specials.includes("gold")) SND.gold();
    if (res.specials.includes("fault") && res.chain === 1) SND.fault();
    if (res.specials.includes("crystal")) SND.crystal();
    if (res.specials.includes("fall")) SND.fall();
    const best = B.isRock(x) && w0 >= 6 && w0 >= topN;   // the biggest group on the cliff: a small flourish
    pointsPop(r, c, res.points + runBonus, res.specials.includes("gold"), best, runBonus ? run : 0);
    if (best) burst(r, c, 6, cell * 1.4);
    const crystalKinds = res.specials.includes("crystal") ? new Set(res.steps[0].cells.map((q) => q.k).filter((k) => k >= 0)).size : 0;
    if (RUN_WORDS[run]) word(RUN_WORDS[run], run >= 7); else if (crystalKinds >= 2) word("Crystal crumble!", crystalKinds >= 3); else if (w0 >= 16) word("Colossal!", true); else if (w0 >= 10 && res.chain === 1) word("Huge haul!", true);
    // a bigger flourish for the biggest groups
    if (B.isRock(x) && w0 >= 10) { ring(r, c, "big"); burst(r, c, w0 >= 16 ? 14 : 10, cell * (w0 >= 16 ? 2.4 : 1.8)); if (w0 >= 16) shake(5); }
    if (crystalKinds >= 2) { const cr = res.steps[0].cells.find((q) => q.sp === "crystal"); if (cr) { ring(cr.r, cr.c, "crystal"); burst(cr.r, cr.c, 6, cell * 1.6); } }
    if (w0 >= 10 || x.sp === "thunder") shake(w0 >= 14 ? 4 : 3);
    for (const step of res.steps) {
      if (step.kind === "crumble") {
        if (step.wave > 0) {
          // the next wave of a chain reaction: a beat, a ring from each special that went off, a rumble a step higher
          await bwait(T.chain);
          // one ring per wave, from the middle of the specials that went off
          if (step.from && step.from.length) { const fr = step.from, mr = fr.reduce((n, q) => n + q.r, 0) / fr.length, mc = fr.reduce((n, q) => n + q.c, 0) / fr.length; ring(mr, mc, fr.some((q) => q.sp === "thunder") ? "thunder" : "fault"); }
          SND.chain(step.wave); SND.crumble(step.cells.length, Math.min(12, lift + step.wave * 2));
          if (step.from && step.from.some((q) => q.sp === "fault")) SND.fault();
          word(step.wave === 1 ? "Chain reaction!" : `Chain x${step.wave + 1}!`, step.wave >= 2);
          shake(2 + step.wave);
        }
        crumbs(step.cells, step.wave > 0 || w0 >= 10);
        step.cells.forEach((q) => { const el = els.get(q.id); if (el) { el.classList.add("gone"); el.style.transform = pos(q.r, q.c) + " scale(.3)"; } });
        await bwait(T.crumble);
        step.cells.forEach((q) => { const el = els.get(q.id); if (el) { el.remove(); els.delete(q.id); } });
      } else if (step.kind === "tick") { step.ids.forEach(redrawCell); }
      else if (step.kind === "set") { step.cells.forEach((q) => redrawCell(q.id)); SND.setStone(); }
      else if (step.kind === "fall" || step.kind === "shift") {
        step.moves.forEach((m) => { const el = els.get(m.id); if (el) { el.classList.add("drop"); el.style.transform = pos(m.r, m.c); } });
        await bwait(T.fall);
        step.moves.forEach((m) => { const el = els.get(m.id); if (el) el.classList.remove("drop"); });
      } else if (step.kind === "free") {
        if (res.freed.length >= 2 && step === res.steps.find((s) => s.kind === "free")) { word(res.freed.length === 2 ? "Double find!" : "Triple find!", true); shake(3); }
        await Promise.all(step.cells.map((q, i) => wait(i * 260).then(() => freePiece(q))));
      } else if (step.kind === "add") {
        step.cells.forEach((q) => { const el = makeEl(q.cell); el.style.transition = "none"; el.style.transform = pos(-2, q.c); void el.offsetWidth; el.style.transition = ""; el.classList.add("drop"); el.style.transform = pos(q.r, q.c); });
        await bwait(T.add);
      }
    }
    placeAll(true);
    updateEra(); persist();
    settling = false; hurrying = false;
    if (winQueue.length) { busy = false; await showWin(winQueue.shift()); busy = true; queued = null; }
    await afterTap();
    if (dig.over) return;
    busy = false;
    const q = queued; queued = null;
    if (q) play(q[0], q[1]);
  }
  let freeN = 0;
  async function freePiece(q) {
    // one of the other finds (ammonite, amber, gems...): a geode opens to a colour here, which is its own collection spot
    const item = F.ITEM[q.piece], spot = item ? F.spotOf(q.piece, found) : q.piece;
    const isNew = !found[spot];
    await flyToTray(q.id, spot);
    SND.pop();
    const p = F.PIECE[spot];
    if (item) {
      const sp = F.SPOT[spot];
      if (isNew) { found[spot] = { at: today(), n: Date.now() + (freeN++) }; saveFound(); findCard(spot, sp.name, sp.line, false, A.find(spot)); }
      else { dig.score += 250; findCard(spot, "A spare find", "+250 for the museum", false, A.find(spot)); }
    } else if (isNew) {
      found[q.piece] = { at: today(), n: Date.now() + (freeN++) }; saveFound();
      const s = setInfo(p.set);
      if (s.got === s.of) winQueue.push(p.set);
      else if (s.of - s.got === 1) { findCard(p.set, s.c.name, "1 piece left!", true); SND.tease(0.25); }
      else findCard(p.set, s.c.name, `${s.got} of ${s.of} pieces`, false);
    } else { dig.score += 250; findCard(p.set, "A spare piece", "+250 for the museum", false); }   // everything found already
    dig.finds = (dig.finds || 0) + 1;
    st.freed++; save();
    updateTray();
    const bk = $("bookBtn"); bk.classList.remove("fresh"); void bk.offsetWidth; bk.classList.add("fresh");
  }

  // ---------- the moments in between ----------
  // A tap skips a moment (after a short beat, so the tap that started it doesn't): waits end at once.
  let skipNow = null, skipAt = 0;
  function swait(ms) { return new Promise((ok) => { const done = () => { clearTimeout(t); if (skipNow === done) skipNow = null; ok(); }; const t = setTimeout(done, reduced() ? Math.min(ms, 40) : ms); skipNow = done; }); }
  document.addEventListener("pointerdown", () => { if (skipNow && performance.now() - skipAt > 250) skipNow(); }, true);
  // down to a new era, behind the cliff: the whole place scrolls up past a band of the rock between and the next era's
  // place rises from below, like a lift going down. The cliff stays on screen and in play the whole time.
  let rollAnim = null;
  function descend(toId) {
    if (rollAnim) { rollAnim.finish(); rollAnim = null; }
    if (reduced() || st.bg !== "eras") { drawScene(); return; }
    const W = window.innerWidth, H = window.innerHeight, sc = $("scene"), from = sceneKey.split(",")[0];
    rolling = true;
    const G = Math.round(H * 0.24), z = freeZone();
    const was = sc.innerHTML, next = S.backdrop(toId, W, H, z), band = S.shaft(W, G, from, toId, false);
    const roll = document.createElement("div"); roll.className = "roll"; roll.style.height = (H * 2 + G) + "px";
    roll.innerHTML = was + band + next;
    sc.innerHTML = ""; sc.appendChild(roll);
    const d = H + G, a = roll.animate([{ transform: "translateY(0)" }, { transform: `translateY(${-d}px)` }], { duration: 1050, easing: "cubic-bezier(.55, 0, .3, 1)", fill: "forwards" });
    rollAnim = a;
    SND.descend && SND.descend(false);
    a.finished.catch(() => {}).then(() => { if (rollAnim === a) rollAnim = null; rolling = false; drawScene(); });
  }

  // ---------- the endless dig ----------
  // after each tap: the Clean cliff jackpot, a fossil dropping in now and then, and the rising rows
  async function afterTap() {
    settling = true;
    const h = B.height(board);
    if (h <= 2 && dig.armed) { dig.armed = false; settling = false; await cleanCliff(); settling = true; }
    else if (h > 4) dig.armed = true;
    dig.sinceF = (dig.sinceF || 0) + 1;
    if (dig.sinceF >= FOS_EVERY && !B.fossilsLeft(board).length) {
      const piece = F.pick(found, eraNow().id, Math.random, []), d = piece && B.drop(board, piece);
      if (d) { dig.sinceF = 0; dropIn(d); layerTease(); await hwait(T.add); }
    }
    dig.acc += 1 / riseEvery();
    let go = dig.acc >= 1 - 1e-6; if (go) dig.acc = Math.max(0, dig.acc - 1);
    for (let i = 0; i < 12 && (go || !B.hasMove(board)); i++) { go = false; if (!(await riseRow())) { settling = false; return; } }
    settling = false; hurrying = false;
    placeAll(true); updateEra(); persist();
    $("cliff").classList.toggle("tall", B.height(board) >= ROWS - 1);
  }
  function dropIn(d) {
    const el = makeEl(d.cell); el.style.transition = "none"; el.style.transform = pos(-2, d.c); void el.offsetWidth; el.style.transition = "";
    el.classList.add("drop"); el.style.transform = pos(d.r, d.c); setTimeout(() => el.classList.remove("drop"), 400);
  }
  // a fresh row of rock rises at the bottom and pushes the cliff up; false: the cliff caved in
  async function riseRow() {
    const res = B.rise(board, Math.random, { special: SP_ROW });
    if (res.over) { await caveIn(); return false; }
    dig.rows++; dig.depth++;
    res.moves.forEach((m) => { const el = els.get(m.id); if (el) { el.classList.add("lift"); el.style.transform = pos(m.r, m.c); } });
    res.add.forEach((q) => { const el = makeEl(q.cell); el.style.transition = "none"; el.style.transform = pos(ROWS, q.c); void el.offsetWidth; el.style.transition = ""; el.classList.add("lift"); el.style.transform = pos(q.r, q.c); });
    SND.drop && SND.drop();
    await hwait(T.rise);
    els.forEach((el) => el.classList.remove("lift"));
    const tall = B.height(board) >= ROWS - 1; $("cliff").classList.toggle("tall", tall);
    if (tall && !dig.tall) word("Near the top!");
    dig.tall = tall;
    const zi = zoneAt(dig.depth);
    if (zi > (dig.zone || 0)) newStratum(zi);
    updateEra();
    return true;
  }
  // deep enough for the next era: nothing is reset. The cliff recolours in place (kind k becomes the new era's kind k),
  // the place behind scrolls down to the new one, and a small card over the era sign says where you are, never in the
  // way of a tap (Jaime 2026-12-31: a fresh board "just when you're getting close" was disorienting)
  let eraT = 0;
  function newStratum(zi) {
    const e = F.ERAS[zi], fresh = zi > st.deep;
    dig.zone = zi; if (fresh) st.deep = zi; persist();
    recolour(); updateEra(); SND.layer();
    if (st.bg === "eras") descend(e.id); else drawScene();
    const ec = $("eraCard"), cr = $("era").getBoundingClientRect();
    $("ecTitle").textContent = `Down to the ${e.name}`; $("ecLine").textContent = fresh ? "A new place to start a dig" : e.ago;
    ec.style.top = Math.round(cr.top - 2) + "px"; ec.hidden = false;
    if (!reduced()) ec.animate([{ transform: "translate(-50%, -8px) scale(.85)", opacity: 0 }, { transform: "translate(-50%, 0) scale(1.04)", opacity: 1, offset: 0.6 }, { transform: "translate(-50%, 0) scale(1)", opacity: 1 }], { duration: 380, easing: "ease-out" });
    clearTimeout(eraT); eraT = setTimeout(() => { ec.hidden = true; }, 2200);
  }
  // the Clean cliff jackpot: the whole cliff dug down to the bedrock line. One build: glints run round the rim, the
  // card pops and the bonus counts up, a hold, then on (a tap skips)
  async function cleanCliff() {
    const cl = $("cliff"), lc = $("layerCard"), was = dig.score;
    skipAt = performance.now();
    cl.classList.add("clean"); SND.perfect(0.1);
    if (!reduced()) { const b = cl.getBoundingClientRect(), P = 16, len = 2 * (b.width + b.height);
      for (let i = 0; i < P; i++) setTimeout(() => { let d = (i / P) * len, x, y;
        if (d < b.width) { x = b.left + d; y = b.top; } else if ((d -= b.width) < b.height) { x = b.right; y = b.top + d; } else if ((d -= b.height) < b.width) { x = b.right - d; y = b.bottom; } else { x = b.left; y = b.bottom - (d - b.width); }
        glint(x, y, 26, 800, document.body); }, i * 40); }
    await swait(700);
    $("lcTitle").textContent = "Clean cliff!"; $("lcLine").textContent = "Down to the bedrock line"; $("lcBonus").textContent = "Jackpot +0";
    lc.hidden = false; lc.classList.add("perfect"); SND.layer();
    dig.score += CLEAN_BONUS; countScore(was, dig.score); persist();
    const t0 = performance.now(), ms = reduced() ? 1 : 900;
    const step = (t) => { if (lc.hidden) return; const q = Math.min(1, (t - t0) / ms); $("lcBonus").textContent = `Jackpot +${Math.round(CLEAN_BONUS * (1 - Math.pow(1 - q, 3))).toLocaleString()}`; if (q < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
    if (!reduced()) { const r = lc.getBoundingClientRect(); for (let i = 0; i < 10; i++) setTimeout(() => glint(r.left + Math.random() * r.width, r.top + Math.random() * r.height, 26, 900, document.body), 200 + i * 90); }
    await swait(2000);
    skipNow = null; lc.hidden = true; lc.classList.remove("perfect"); cl.classList.remove("clean");
  }
  // the rock reached the top: the cliff caves in, and a calm card with the dig's depth, finds and score
  async function caveIn() {
    busy = true; settling = false; queued = null; dig.over = true;
    const best = st.best[st.diff] || 0, isBest = dig.score > best; if (isBest) st.best[st.diff] = dig.score;
    delete st.cur[st.diff]; save();
    shake(5); SND.crumble(18, 0); $("rowChip").hidden = true; $("run").hidden = true;
    const all = [...els.values()]; all.forEach((el, i) => setTimeout(() => el.classList.add("gone"), reduced() ? 0 : i * 10));
    await wait(reduced() ? 40 : 800);
    const e = eraNow(), n = dig.finds || 0;
    $("endDepth").textContent = dig.depth > (dig.start || 0) * ZONE_M ? `You dug down to ${dig.depth} m, in the ${e.name}.` : `The rock reached the top at ${dig.depth} m, in the ${e.name}.`;
    $("endFinds").textContent = n ? `${n} fossil piece${n === 1 ? "" : "s"} found` : "No fossils freed this time";
    $("endScore").textContent = `Score ${dig.score.toLocaleString()}` + (isBest && best ? " · a new best!" : best ? ` · best ${best.toLocaleString()}` : "");
    if (window.HOUSE_BOARD) HOUSE_BOARD.button($("endScore"), st.diff);   // the app's Leaderboard button (house/js/leaderboard.js)
    const one = st.deep < 1;
    $("zoneWrap").hidden = one; $("againBtn").hidden = !one; $("zoneNote").hidden = !one;
    if (!one) $("zones").innerHTML = zoneButtons();
    $("end").hidden = false;
    (one ? $("againBtn") : $("zones").querySelector("button")).focus();
  }
  // every era reached so far, the top (the Ice Age) first, each a button that starts a dig there
  const zoneButtons = () => F.ERAS.slice(0, st.deep + 1).map((e, i) => `<button class="zone" type="button" data-z="${i}"><b>${esc(e.name)}</b><small>${esc(placeName(e))} · ${i ? `from ${i * ZONE_M} m` : "the top"}</small></button>`).join("");
  function begin(z) {
    $("end").hidden = true; if ($("newDig").open) $("newDig").close();
    startRun(z); drawScene(); renderAll(); fit(); riseIn(); busy = false; setTimeout(layerTease, 500);
  }
  $("zones").addEventListener("click", (e) => { const b = e.target.closest("[data-z]"); if (b) { SND.pick(); begin(+b.dataset.z); } });
  $("againBtn").addEventListener("click", () => begin(0));
  // New dig (the button under the cliff): pick an era to start at; a dig in progress asks first
  let newPick = 0;
  function openNewDig() {
    if (busy) return;
    $("ndZones").innerHTML = zoneButtons(); $("ndAsk").hidden = true; $("ndPick").hidden = false; $("ndCancel").hidden = false;
    $("ndNote").textContent = st.deep < 1 ? "Dig deeper to start later digs further down." : "";
    $("newDig").showModal(); SND.tap && SND.tap();
  }
  $("newBtn").addEventListener("click", openNewDig);
  $("ndZones").addEventListener("click", (e) => {
    const b = e.target.closest("[data-z]"); if (!b) return; newPick = +b.dataset.z; SND.pick();
    if (!inProgress()) { begin(newPick); return; }
    $("ndAskLine").textContent = `End this dig (${dig.depth} m, ${dig.score.toLocaleString()} points) and start a new one at the ${F.ERAS[newPick].name}?`;
    $("ndYes").textContent = `Start at the ${F.ERAS[newPick].name}`;
    $("ndPick").hidden = true; $("ndCancel").hidden = true; $("ndAsk").hidden = false; $("ndYes").focus();
  });
  $("ndYes").addEventListener("click", () => {
    if (dig && dig.score > (st.best[st.diff] || 0)) st.best[st.diff] = dig.score;
    begin(newPick);
  });
  $("ndNo").addEventListener("click", () => $("newDig").close());

  // ---------- the win: a finished skeleton ----------
  let cardAt = 0, winSet = null;
  function showWin(id) {
    return new Promise((resolve) => {
      busy = true; winSet = id;
      const host = $("winHost"); host.hidden = false;
      const show = window.STRATA_WIN.play(host, { set: id, backdrop: sceneId(), reduced: reduced() });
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
  $("setBtn").addEventListener("click", () => { $("optSound").checked = st.sound; $("optShake").checked = st.shake; paintMarks(); $("settings").showModal(); });
  // colour-blind marks: the one arcade-wide switch (cozy.colour-marks), off by default
  function paintMarks() { $("marksBtn").setAttribute("aria-checked", String(S.marks())); }
  $("marksBtn").addEventListener("click", () => { S.setMarks(!S.marks()); paintMarks(); if (!busy) renderAll(); SND.pick(); });
  $("optShake").addEventListener("change", () => { st.shake = $("optShake").checked; save(); if (st.shake) shake(3); });
  $("optSound").addEventListener("change", () => { st.sound = $("optSound").checked; SND.set(st.sound); save(); });
  $("bookBtn").addEventListener("click", () => { SND.tap && SND.tap(); openBook(); });
  $("bookList").addEventListener("click", (e) => { const b = e.target.closest("[data-set]"); if (b) openInfo(b.dataset.set); });
  $("help").addEventListener("close", () => { if (!st.helped) { st.helped = true; save(); } });

  // How to play: a small picture of a group crumbling, and every special with its picture
  $("how").innerHTML = `<svg viewBox="0 0 220 58">${[0, 1, 2, 3, 4].map((i) => `<g transform="translate(${i * 44} 4) scale(1.25)">${S.block({ k: [3, 3, 0, 3, 2][i], sp: "" }).replace(/<\/?svg[^>]*>/g, "")}</g>`).join("")}</svg>`;
  $("specials").innerHTML = ["gold", "fault", "fall", "thunder", "crystal", "set"].map((k) => `<li><i>${S.special(k)}</i><span><b>${TIPS[k][1]}.</b> ${TIPS[k][2]}</span></li>`).join("") +
    `<li><i>${S.special("iron")}</i><span><b>Ironstone.</b> Too hard to crumble. Only a Thunder stone breaks it.</span></li>`;
  $("orn").innerHTML = `<span class="orn-spin">${S.ornament()}</span>`;
  $("hallIc").innerHTML = S.museumIcon(); $("bookIc").innerHTML = S.bookIcon();
  try { $("favicon").href = "data:image/svg+xml," + encodeURIComponent(S.favicon()); } catch (e) { /* keep the blank icon */ }
  if (window.HOUSE_KIT && HOUSE_KIT.tapSound) HOUSE_KIT.tapSound(() => SND.tap());

  // ---------- start ----------
  SND.set(st.sound);
  drawScene(); paintSeg(); restoreDig(); renderAll();
  requestAnimationFrame(() => { fit(); showHint(); setTimeout(maybeTip, 400); setTimeout(() => { if (!$("help").open && !tipEl) layerTease(); }, 700); });
  let rz = 0;
  window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { drawScene(); fit(); }, 120); });
  window.addEventListener("house:insets", () => fit());
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  if (!st.helped) setTimeout(openHelp, 300);

  // ---------- test hooks (the smoke robot; also work on the live site) ----------
  window.__strata = {
    demoWin(id) { const pick = id || (F.live()[0] || {}).id; if ($("help").open) $("help").close(); return showWin(pick).then(() => 1), 1; },
    state: () => ({ diff: st.diff, era: eraNow().id, zone: dig.zone, deep: st.deep, score: dig.score, left: B.left(board), moves: B.hasMove(board), fossils: B.fossilsLeft(board), found: Object.keys(found).length, depth: dig.depth, rows: dig.rows, height: B.height(board), over: !!dig.over }),
    // show a group's outline and preview, the Clean cliff moment, the cave-in card (for reviews)
    preview(r, c) { if (r == null) { lightGroup(null); return 0; } lightGroup([r, c]); return B.groupAt(board, r, c).length; },
    clean() { if (busy) return 0; busy = true; return cleanCliff().then(() => { busy = false; return 1; }); },
    cave() { if (busy) return 0; return caveIn().then(() => 1); },
    // n rows rise from below (the era changes if they reach it); depth(m): set how deep the dig is (for reviews)
    async rise(n) { if (busy) return 0; busy = true; for (let i = 0; i < (n || 1); i++) if (!(await riseRow())) return 0; placeAll(true); updateEra(); persist(); busy = false; return B.height(board); },
    depth(m) { dig.depth = m; updateEra(); persist(); return m; },
    newDig() { openNewDig(); return 1; },
    tap: (r, c) => play(r, c),
    async taps(n) { for (let i = 0; i < n; i++) { while (busy) await wait(50); const g = bestGroup(); if (!g) break; await play(g.r, g.c); } while (busy) await wait(50); return 1; },
    bg(id) { st.bg = id === "cave" ? "eras" : id; save(); paintSeg(); drawScene(); return 1; },
    // a fresh dig at the top of an era (an era id or number; it counts as reached), for reviews and tests
    era(id) { const i = typeof id === "number" ? id : Math.max(0, F.ERAS.findIndex((e) => e.id === id)); st.deep = Math.max(st.deep, i); startRun(i); renderAll(); fit(); drawScene(); return F.ERAS[i].id; },
    marks(on) { S.setMarks(on); paintMarks(); renderAll(); return 1; },
    skipping: () => !!skipNow,
    group: (r, c) => B.groupAt(board, r, c).length,
    board: () => board,
    redraw() { renderAll(); fit(); nearMarks(); return 1; },
    found: () => found,
    setFound(f) { found = f; saveFound(); updateTray(); return 1; },
    run: () => run,
    fresh() { startRun(0); drawScene(); renderAll(); persist(); clearHint(); return 1; },   // a new dig at the top of the cliff (the cover picture)
    tease() { layerTease(); return 1; },
    freeFind(id) { return freePiece({ id: -1, piece: id }).then(() => 1); },   // test hook: free one of the other finds as if dug out
  };
})();
