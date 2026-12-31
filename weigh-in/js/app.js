/* Best in Show: the shelf of balance scales (all of them at once, in a grid sized to the room), the judge's card and its
 * number pad, saving, hints, the fair switch (beetles or gourds) and the win show, which each theme draws itself
 * (themes/*.js). */
(function () {
  "use strict";
  const STORE = "weigh-in-v1";
  const DEFAULT_THEME = "beetles";   // Baba's vote (2026-12-31); Jaime may flip it: change this one word
  const $ = (id) => document.getElementById(id);
  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const THEMES = window.WEIGH_THEMES;
  const Q = new URLSearchParams(location.search);
  const DEMO = Q.get("demo");   // test pages never save
  // every scale on one page, laid out in a grid by fit() (Jaime, 2026-12-31): the pager stays only as a spare
  const PER_PAGE = 99;

  /* ---------- saved data ---------- */
  function loadStore() { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } }
  const store = Object.assign({ theme: DEFAULT_THEME, diff: "easy", sound: true, games: {}, stats: {}, bestTimes: {} }, loadStore());
  function saveStore() { if (DEMO) return; try { localStorage.setItem(STORE, JSON.stringify(store)); } catch (e) { /* full or blocked */ } }
  // a damaged save never stops the game: unknown settings go back to the defaults, broken boards are dropped
  {
    const obj = (v) => v && typeof v === "object" && !Array.isArray(v);
    if (!THEMES[store.theme]) store.theme = DEFAULT_THEME;
    if (!DIFF_NAME[store.diff]) store.diff = "easy";
    ["games", "stats", "bestTimes"].forEach((k) => { if (!obj(store[k])) store[k] = {}; });
    store.sound = store.sound !== false;
    const okVals = (a, p) => Array.isArray(a) && a.length === p.n && a.every((v) => Number.isInteger(v) && v >= 0 && v <= p.hi);
    for (const k in store.games) {
      const g = store.games[k];
      if (!obj(g) || !THEMES[g.theme] || !WEIGH.valid(g.puzzle) || k !== `${g.theme}-${g.puzzle.diff}` || !Array.isArray(g.ids) || g.ids.length !== g.puzzle.n) { delete store.games[k]; continue; }
      if (!okVals(g.vals, g.puzzle)) g.vals = new Array(g.puzzle.n).fill(0);
      g.undo = Array.isArray(g.undo) ? g.undo.filter((u) => okVals(u, g.puzzle)).slice(-200) : [];
      g.hints = g.hints | 0; g.t = Math.max(0, +g.t || 0);
      g.sel = Number.isInteger(g.sel) && g.sel >= -1 && g.sel < g.puzzle.n ? g.sel : 0;
      g.solved = g.solved === true && solvedBy(g.puzzle, g.vals);
    }
    for (const k in store.bestTimes) if (!(store.bestTimes[k] > 0)) delete store.bestTimes[k];
    for (const k in store.stats) { const s = store.stats[k]; if (!obj(s)) { delete store.stats[k]; continue; } s.solved = s.solved | 0; }
  }
  function solvedBy(p, vals) { return vals.every((v, i) => v === p.w[i]); }
  const keyOf = () => `${store.theme}-${store.diff}`;
  const newSeed = () => (Math.random() * 2 ** 32) >>> 0;
  const theme = () => THEMES[store.theme];

  /* ---------- game state ---------- */
  let game = null;   // { key, theme, puzzle, ids, vals, undo, sel, hints, solved, t }
  let items = [], show = null, page = 0, lastAgree = [];
  function persist() { if (game) { if (!game.solved && clock.running) game.t = clock.sec; store.games[game.key] = game; saveStore(); } }
  const clock = HOUSE_CLOCK.make({ el: $("clock"), onTick: (sec) => { if (game && !game.solved) { game.t = sec; if (sec % 5 === 0) persist(); } } });
  // pick n different things from the theme's list (a rare one only now and then)
  function pickIds(list, n, R) {
    const common = list.filter((x) => !x.rare), rare = list.filter((x) => x.rare);
    const pool = common.slice();
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const out = pool.slice(0, n).map((x) => x.id);
    if (rare.length && R() < 0.14) out[Math.floor(R() * n)] = rare[Math.floor(R() * rare.length)].id;
    return out;
  }
  function freshGame(p, ids) { return { key: `${store.theme}-${p.diff}`, theme: store.theme, puzzle: p, ids, vals: new Array(p.n).fill(0), undo: [], sel: 0, hints: 0, solved: false, t: 0 }; }
  function themeList() { return Promise.resolve(theme().load()); }
  async function newGame(seed) {
    stopShow(); Sfx.stopWin(); clock.reset(0);
    const s = seed == null ? newSeed() : seed;
    let p;
    try { p = WEIGH.make(store.diff, s); } catch (e) { p = WEIGH.make("easy", s); }
    const list = await themeList();
    startGame(freshGame(p, pickIds(list, p.n, WEIGH.rng(s ^ 0x5bd1e995))), true);
  }
  async function startGame(g, fresh) {
    const list = await themeList();
    const byId = {}; list.forEach((x) => { byId[x.id] = x; });
    if (!g.ids.every((id) => byId[id])) g.ids = pickIds(list, g.puzzle.n, WEIGH.rng(g.puzzle.seed));
    game = g; items = g.ids.map((id) => byId[id]);
    stopShow(); Sfx.stopWin();
    $("finish-modal").hidden = true; $("after").hidden = true; $("stage").setAttribute("hidden", ""); $("shelf").classList.remove("showing");
    page = 0;
    buildShelf(fresh);
    buildCard(); buildPad();
    clock.best = store.bestTimes[game.key] || null;
    if (game.solved) clock.reset(game.t || 0); else clock.start(game.t || 0);
    lastAgree = agreeList();
    if (game.solved) finishedLook();
    else if (!game.vals.some((v) => v)) tip(`Tap a ${theme().one} on the card, then a number.`, 5000);
    else tip("");
    updateStatus(); persist(); fit();
    if (fresh && !game.solved) Sfx.tip(0.1);
  }
  function openCurrent() {
    syncPickers(); applyTheme();
    const saved = store.games[keyOf()];
    if (saved && saved.puzzle) startGame(saved, false); else newGame();
  }

  /* ---------- the shelf: every scale at once ---------- */
  let lay = { cols: 1, narrow: false };   // fit() picks: how many to a row, and the narrow grid scale or the wide one
  const viewOf = () => (lay.narrow ? ART.NARROW : ART.VIEW);
  const SVGNS = "http://www.w3.org/2000/svg";
  function agreeOf(sc) { const v = game.vals; return [...sc.l, ...sc.r].every((i) => v[i] > 0) && WEIGH.holds(sc, v); }
  function agreeList() { return game.puzzle.scales.map(agreeOf); }
  function pageCount() { return Math.ceil(game.puzzle.scales.length / PER_PAGE); }
  function buildShelf(settle) {
    const pages = $("pages"), sc = game.puzzle.scales;
    pages.innerHTML = "";
    for (let pg = 0; pg < pageCount(); pg++) {
      const d = document.createElement("div"); d.className = "page"; d.dataset.p = pg;
      for (let k = pg * PER_PAGE; k < Math.min(sc.length, (pg + 1) * PER_PAGE); k++) {
        const s = document.createElementNS(SVGNS, "svg");
        s.setAttribute("viewBox", `0 0 ${viewOf().w} ${viewOf().h}`); s.setAttribute("class", "scale"); s.dataset.k = k;
        s.style.setProperty("--pivot", ART.pivot(lay.narrow) + "px");
        s.setAttribute("role", "img");
        d.appendChild(s);
      }
      pages.appendChild(d);
    }
    drawScales();
    if (settle && !reduceMotion()) pages.querySelectorAll(".scale").forEach((s) => {
      const k = +s.dataset.k; s.style.setProperty("--from", `${sc[k].tip * ART.TILT}deg`); s.classList.remove("settle"); void s.getBoundingClientRect(); s.classList.add("settle");
    });
    pages.scrollLeft = 0;
    const tabs = $("tabs"); tabs.innerHTML = "";
    for (let pg = 0; pg < pageCount(); pg++) {
      const t = document.createElement("button"); t.setAttribute("role", "tab"); t.className = "dot";
      t.setAttribute("aria-label", `Page ${pg + 1} of the scales`);
      t.onclick = () => goPage(pg, true);
      tabs.appendChild(t);
    }
    $("shelf-nav").hidden = pageCount() < 2;
    syncTabs();
  }
  function label(sc) {
    const nm = (list) => list.map((i) => items[i].name).join(" and ");
    return `${nm(sc.l)} ${sc.tip > 0 ? "outweigh" : sc.tip < 0 ? "weigh less than" : "balance"} ${nm(sc.r)}`;
  }
  function drawScales() {
    const sc = game.puzzle.scales, ag = agreeList(), sel = game.solved ? -1 : game.sel;
    $("pages").querySelectorAll(".scale").forEach((s) => {
      const k = +s.dataset.k;
      // only a scale whose drawing changed is redrawn, so a tap elsewhere never restarts its tip or wobble
      const html = ART.scale(sc[k], k + 1, items, game.vals, { sel, agree: ag[k], narrow: lay.narrow });
      if (s._html !== html) { s.innerHTML = html; s._html = html; }
      s.setAttribute("aria-label", `Scale ${k + 1}: ${label(sc[k])}`);
    });
  }
  function goPage(pg, sound) {
    const pages = $("pages"); pg = Math.max(0, Math.min(pageCount() - 1, pg));
    pages.scrollTo({ left: pg * pages.clientWidth, behavior: reduceMotion() ? "auto" : "smooth" });
    if (pg !== page && sound) Sfx.page();
    page = pg; syncTabs();
  }
  function syncTabs() {
    $("tabs").querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-selected", String(i === page)));
    if (!game) return;
    const m = game.puzzle.scales.length, a = page * PER_PAGE + 1, b = Math.min(m, a + 1);
    $("shelf-label").textContent = a === b ? `Scale ${a} of ${m}` : `Scales ${a} & ${b} of ${m}`;
    $("prev-btn").disabled = page === 0; $("next-sc-btn").disabled = page >= pageCount() - 1;
  }
  $("prev-btn").onclick = () => goPage(page - 1, true);
  $("next-sc-btn").onclick = () => goPage(page + 1, true);
  // the settle and wobble play once: the class goes when it ends, so a later redraw can't replay it
  $("pages").addEventListener("animationend", (ev) => {
    const s = ev.target.closest && ev.target.closest(".scale");
    if (s && ev.target.classList.contains("sc-move")) s.classList.remove("settle", "wobble");
  });
  $("pages").addEventListener("scroll", () => {
    const pages = $("pages"), pg = Math.round(pages.scrollLeft / Math.max(1, pages.clientWidth));
    if (pg !== page) { page = pg; syncTabs(); Sfx.page(); }
  }, { passive: true });
  // a tap on a thing on a scale picks it on the card; a tap on the rest of the scale gives it a little wobble
  $("pages").addEventListener("click", (ev) => {
    if (!game || show) return;
    const it = ev.target.closest(".sc-item"), s = ev.target.closest(".scale");
    if (it && !game.solved) { pick(+it.dataset.i); return; }
    if (s) wobble(s);
  });
  function wobble(s) {
    if (reduceMotion()) return;
    const k = +s.dataset.k, sc = game.puzzle.scales[k];
    s.style.setProperty("--wob", `${sc.tip === 0 ? 3 : -sc.tip * 2.5}deg`);
    s.classList.remove("wobble"); void s.getBoundingClientRect(); s.classList.add("wobble");
    Sfx.tip();
  }
  function scaleEl(k) { return $("pages").querySelector(`.scale[data-k="${k}"]`); }
  function flashScales(ks) {
    if (!ks.length) return;
    goPage(Math.floor(ks[0] / PER_PAGE), false);
    ks.forEach((k) => { const s = scaleEl(k); if (s) { s.classList.remove("flash"); void s.getBoundingClientRect(); s.classList.add("flash"); setTimeout(() => s.classList.remove("flash"), 2200); } });
  }

  /* ---------- the card and the pad ---------- */
  function buildCard() {
    const t = theme(), p = game.puzzle;
    $("card-title").textContent = t.cardTitle;
    const box = $("items"); box.innerHTML = "";
    items.forEach((it, i) => {
      const b = document.createElement("button"); b.className = "wi"; b.dataset.i = i;
      b.innerHTML = `<img src="${it.src}" alt=""><span class="slot"></span>`;
      // a tap on a written number rubs it out (one Undo) and picks that spot; a tap on the picture picks it
      b.onclick = (ev) => {
        if (show || game.solved) return;
        if (ev.target.closest(".slot") && game.vals[i]) { game.undo.push(game.vals.slice()); game.vals[i] = 0; game.sel = i; afterMove("clear"); return; }
        pick(i);
      };
      box.appendChild(b);
    });
    syncCard();
    void p;
  }
  function subLine() {
    const p = game.puzzle;
    if (!game.solved && game.sel >= 0) return `${items[game.sel].name}: tap its weight`;
    return `each weighs 1 to ${p.hi}, no two the same`;
  }
  function syncCard() {
    $("items").querySelectorAll(".wi").forEach((b, i) => {
      const v = game.vals[i];
      b.classList.toggle("has", v > 0); b.classList.toggle("sel", !game.solved && i === game.sel); b.classList.toggle("done", game.solved);
      b.querySelector(".slot").textContent = v ? v : "";
      b.setAttribute("aria-label", `${items[i].name}: ${v ? "weighs " + v : "no weight yet"}`);
    });
    $("card-sub").textContent = subLine();
  }
  function buildPad() {
    const pad = $("pad"); pad.innerHTML = "";
    for (let n = 1; n <= game.puzzle.hi; n++) {
      const b = document.createElement("button"); b.textContent = n; b.dataset.n = n; b.setAttribute("aria-label", `Weighs ${n}`);
      b.onclick = () => setVal(n);
      pad.appendChild(b);
    }
    syncPad();
  }
  function syncPad() {
    const used = new Set(game.vals.filter((v) => v));
    $("pad").querySelectorAll("button").forEach((b) => { b.classList.toggle("used", used.has(+b.dataset.n) && game.vals[game.sel] !== +b.dataset.n); b.disabled = game.solved || !!show; });
  }
  function pick(i) {
    if (game.sel === i) return;
    game.sel = i; Sfx.pick(); syncCard(); syncPad(); drawScales(); persist();
    // show the page with the first scale that has it on, if it isn't on this one
    const sc = game.puzzle.scales, onPage = sc.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE).some((s) => s.l.includes(i) || s.r.includes(i));
    if (!onPage) { const k = sc.findIndex((s) => s.l.includes(i) || s.r.includes(i)); if (k >= 0) goPage(Math.floor(k / PER_PAGE), true); }
  }
  function nextEmpty(from) { const n = game.puzzle.n; for (let d = 1; d <= n; d++) { const j = (from + d) % n; if (!game.vals[j]) return j; } return from; }
  function setVal(n) {
    if (!game || game.solved || show) return;
    const i = game.sel < 0 ? nextEmpty(-1) : game.sel;
    game.undo.push(game.vals.slice()); if (game.undo.length > 200) game.undo.shift();
    if (game.vals[i] === n) { game.vals[i] = 0; afterMove("clear"); return; }
    const j = game.vals.indexOf(n); if (j >= 0) game.vals[j] = 0;   // a used number moves here
    game.vals[i] = n;
    game.sel = nextEmpty(i);
    afterMove("set", n);
  }
  function clearSel() {
    if (!game || game.solved || show || game.sel < 0 || !game.vals[game.sel]) return;
    game.undo.push(game.vals.slice()); game.vals[game.sel] = 0; afterMove("clear");
  }
  /* ---------- drag a weight ---------- */
  // Press a number on the pad or a weight on the card and drag it: it lifts and follows the finger, and the spot under
  // it glows. On an empty spot it moves there, on another weight the two swap, back on the pad it comes off the card;
  // anywhere else it glides home. A press that moves less than 6 px stays a tap, as before. Each drop is one Undo.
  let drag = null, gliding = false;
  const DRAG_PX = 6, GLIDE_MS = 200;
  const slotOf = (i) => $("items").querySelector(`.wi[data-i="${i}"] .slot`);
  const padBtn = (n) => $("pad").querySelector(`button[data-n="${n}"]`);
  function dragDown(ev) {
    if (!game || game.solved || show || gliding || drag || ev.button > 0) return;
    let from = null;
    const b = ev.target.closest(".pad button"), w = ev.target.closest(".wi");
    if (b && !b.disabled) from = { pad: true, n: +b.dataset.n, el: b };
    else if (w && game.vals[+w.dataset.i]) from = { i: +w.dataset.i, n: game.vals[+w.dataset.i], el: w.querySelector(".slot") };
    if (!from) return;
    drag = { from, id: ev.pointerId, x0: ev.clientX, y0: ev.clientY, on: false, ghost: null, over: null };
  }
  function dragStart() {
    const f = drag.from, r = f.el.getBoundingClientRect(), g = document.createElement("div");
    g.className = "drag-ghost"; g.textContent = f.n;
    Object.assign(g.style, { width: r.width + "px", height: r.height + "px", left: r.left + "px", top: r.top + "px" });
    document.body.appendChild(g); requestAnimationFrame(() => g.classList.add("up"));
    drag.on = true; drag.ghost = g; drag.home = r; drag.dx = drag.x0 - r.left; drag.dy = drag.y0 - r.top;
    if (!f.pad) f.el.parentElement.classList.add("lifted");
    else f.el.classList.add("lifted");
    document.body.classList.add("dragging");
    Sfx.pick();
  }
  // what a drop here would do: { i, kind: "move" | "swap" | "place" } on the card, { off: true } on the pad
  function dropAt(x, y) {
    const el = document.elementFromPoint(x, y), f = drag.from;
    if (!el) return null;
    const w = el.closest(".wi");
    if (w && $("items").contains(w)) {
      const i = +w.dataset.i;
      if (f.pad) return game.vals[i] === f.n ? null : { i, kind: "place" };
      if (i === f.i) return null;
      return { i, kind: game.vals[i] ? "swap" : "move" };
    }
    if (!f.pad && el.closest("#pad")) return { off: true };
    return null;
  }
  function setOver(t) {
    const key = t ? (t.off ? "off" : t.i) : null;
    if (drag.over === key) return;
    drag.over = key;
    document.querySelectorAll(".drop-ok").forEach((e) => e.classList.remove("drop-ok"));
    if (!t) return;
    if (t.off) { const b = padBtn(drag.from.n); if (b) b.classList.add("drop-ok"); }
    else $("items").querySelector(`.wi[data-i="${t.i}"]`).classList.add("drop-ok");
  }
  function dragMove(ev) {
    if (!drag || ev.pointerId !== drag.id) return;
    if (!drag.on) {
      if (Math.hypot(ev.clientX - drag.x0, ev.clientY - drag.y0) < DRAG_PX) return;
      dragStart();
    }
    ev.preventDefault();
    drag.ghost.style.translate = `${ev.clientX - drag.dx - drag.home.left}px ${ev.clientY - drag.dy - drag.home.top}px`;
    setOver(dropAt(ev.clientX, ev.clientY));
  }
  // slide a ghost to a spot on screen, then take it away
  function glide(g, rect, done) {
    const ox = parseFloat(g.style.left), oy = parseFloat(g.style.top);
    if (reduceMotion()) { g.remove(); done(); return; }
    g.classList.add("gliding");
    requestAnimationFrame(() => { g.style.translate = `${rect.left - ox}px ${rect.top - oy}px`; });
    setTimeout(() => { g.remove(); done(); }, GLIDE_MS + 30);
  }
  function dragEnd(ev) {
    if (!drag || ev.pointerId !== drag.id) return;
    const d = drag;
    if (!d.on) { drag = null; return; }   // a tap: the button's own click does the rest
    eatDragClick();
    const t = ev.type === "pointerup" ? dropAt(ev.clientX, ev.clientY) : null, f = d.from;
    setOver(null); drag = null;
    document.body.classList.remove("dragging");
    const unlift = () => document.querySelectorAll(".lifted").forEach((e) => e.classList.remove("lifted"));
    gliding = true;
    const finish = (fn) => () => { unlift(); gliding = false; if (fn && game && !game.solved && !show) fn(); };
    if (!t) { glide(d.ghost, d.home, finish(null)); Sfx.tap(); return; }
    if (t.off) {
      const b = padBtn(f.n);
      glide(d.ghost, b ? b.getBoundingClientRect() : d.home, finish(() => { game.undo.push(game.vals.slice()); game.vals[f.i] = 0; afterMove("clear"); }));
      return;
    }
    const dest = slotOf(t.i).getBoundingClientRect();
    if (t.kind === "swap") {
      // the other weight lifts out and glides to where this one came from
      const o = slotOf(t.i), g2 = document.createElement("div");
      g2.className = "drag-ghost"; g2.textContent = game.vals[t.i];
      Object.assign(g2.style, { width: dest.width + "px", height: dest.height + "px", left: dest.left + "px", top: dest.top + "px" });
      document.body.appendChild(g2); o.parentElement.classList.add("lifted");
      glide(g2, d.home, () => {});
    }
    glide(d.ghost, dest, finish(() => {
      game.undo.push(game.vals.slice()); if (game.undo.length > 200) game.undo.shift();
      const v = game.vals;
      if (t.kind === "place") { const j = v.indexOf(f.n); if (j >= 0) v[j] = 0; v[t.i] = f.n; if (game.sel === t.i) game.sel = nextEmpty(t.i); }
      else { const was = v[t.i]; v[t.i] = v[f.i]; v[f.i] = t.kind === "swap" ? was : 0; }
      afterMove("set", f.n);
    }));
  }
  // a mouse fires a click after the drop; a finger doesn't, so the eater also goes at the next press
  function eatDragClick() {
    const off = () => { document.removeEventListener("click", eat, true); document.removeEventListener("pointerdown", off, true); };
    const eat = (ev) => { ev.preventDefault(); ev.stopPropagation(); off(); };
    document.addEventListener("click", eat, true); document.addEventListener("pointerdown", off, true);
    setTimeout(off, 400);
  }
  ["items", "pad"].forEach((id) => $(id).addEventListener("pointerdown", dragDown));
  addEventListener("pointermove", dragMove, { passive: false });
  addEventListener("pointerup", dragEnd);
  addEventListener("pointercancel", dragEnd);
  /* ---------- hold a picture to see it bigger (2026-12-31) ---------- */
  // Press and hold a picture on the card or on a scale (about 350 ms, finger still) and a big copy of it pops up in a
  // bubble above it, with its name; it goes away when the finger lifts, and that lift does nothing else. A quick tap,
  // a drag (moving 6 px ends the look and the drag goes on as before) and a scroll all work exactly as they did.
  const PEEK_MS = 350;
  let peek = null;   // { id, x0, y0, i, from, timer, el }
  function peekDown(ev) {
    if (!game || show || ev.button > 0) return;
    peekEnd();
    const w = ev.target.closest(".wi"), s = w ? null : ev.target.closest(".sc-item");
    if (!w && !s) return;
    const i = +(w || s).dataset.i;
    if (!items[i] || !items[i].src) return;
    peek = { id: ev.pointerId, x0: ev.clientX, y0: ev.clientY, i, from: w ? w.querySelector("img") || w : s, el: null };
    peek.timer = setTimeout(peekShow, PEEK_MS);
  }
  function peekShow() {
    if (!peek) return;
    if (show || gliding || (drag && drag.on)) { peekEnd(); return; }
    const it = items[peek.i], r = peek.from.getBoundingClientRect(), el = document.createElement("div");
    el.className = "peek"; el.setAttribute("aria-hidden", "true");
    el.innerHTML = `<img src="${it.src}" alt=""><span></span>`;
    el.querySelector("span").textContent = it.name;
    document.body.appendChild(el);
    const bw = el.offsetWidth, bh = el.offsetHeight, m = 8, cx = r.left + r.width / 2;
    const x = Math.max(m, Math.min(innerWidth - bw - m, cx - bw / 2));
    let y = r.top - bh - 12;
    const below = y < m;
    if (below) y = Math.min(innerHeight - bh - m, r.bottom + 12);
    Object.assign(el.style, { left: x + "px", top: y + "px" });
    el.style.setProperty("--tail", Math.max(22, Math.min(bw - 22, cx - x)) + "px");
    el.classList.toggle("below", below);
    peek.el = el;
  }
  function peekEnd(ev) {
    if (!peek || (ev && ev.pointerId !== peek.id)) return;
    clearTimeout(peek.timer);
    if (peek.el) {
      peek.el.remove();
      if (ev && ev.type === "pointerup" && !(drag && drag.on)) eatDragClick();   // the lift after a look picks nothing
    }
    peek = null;
  }
  function peekMove(ev) {
    if (peek && ev.pointerId === peek.id && Math.hypot(ev.clientX - peek.x0, ev.clientY - peek.y0) >= DRAG_PX) peekEnd();
  }
  ["items", "pages"].forEach((id) => {
    $(id).addEventListener("pointerdown", peekDown);
    $(id).addEventListener("contextmenu", (ev) => { if (ev.target.closest(".wi, .sc-item")) ev.preventDefault(); });   // no long-press menu over a picture
  });
  addEventListener("pointermove", peekMove, { passive: true });
  addEventListener("pointerup", peekEnd);
  addEventListener("pointercancel", peekEnd);
  addEventListener("blur", () => peekEnd());
  function afterMove(kind, n) {
    if (kind === "set") Sfx.set(n); else if (kind === "clear") Sfx.clear();
    const ag = agreeList();
    let k = 0;
    ag.forEach((a, s) => { if (a && !lastAgree[s]) { Sfx.agree(ag.filter(Boolean).length - 1 + k, 0.1 + 0.12 * k); k++; const el = scaleEl(s); if (el) requestAnimationFrame(() => { const t = el.querySelector(".sc-tick"); if (t) t.classList.add("pop"); }); } });
    lastAgree = ag;
    drawScales(); syncCard(); syncPad(); tip("");
    if (solvedBy(game.puzzle, game.vals)) { record(); win(); }
    else if (game.vals.every((v) => v)) {
      const bad = ag.findIndex((a) => !a);
      tip(bad >= 0 ? `Everyone has a weight, but scale ${bad + 1} doesn't agree yet.` : "Everyone has a weight, but something doesn't fit yet.", 3200);
      if (bad >= 0) flashScales([bad]);
    }
    updateStatus(); persist();
  }
  function undo() {
    if (!game || game.solved || show || !game.undo.length) return;
    game.vals = game.undo.pop();
    lastAgree = agreeList(); drawScales(); syncCard(); syncPad(); Sfx.undo(); updateStatus(); persist();
  }
  function restart() {
    if (!game || game.solved || show || !game.vals.some((v) => v)) return;
    // straight away, no question: Undo brings the whole card back
    game.undo.push(game.vals.slice()); game.vals = game.vals.map(() => 0); game.sel = 0;
    lastAgree = agreeList(); drawScales(); syncCard(); syncPad(); Sfx.clear(); updateStatus(); persist();
  }
  // a hint: a weight that doesn't fit comes off first; otherwise the next one in the order a person would find them
  // is written in, and the scales that show it light up
  function hint() {
    if (!game || game.solved || show) return;
    const p = game.puzzle, order = p.order.concat([...Array(p.n).keys()].filter((i) => !p.order.includes(i)));
    const wrong = order.find((i) => game.vals[i] && game.vals[i] !== p.w[i]);
    game.hints++;
    game.undo.push(game.vals.slice());
    if (wrong != null) {
      game.vals[wrong] = 0; game.sel = wrong;
      Sfx.oops();
      const b = $("items").querySelector(`.wi[data-i="${wrong}"]`); if (b) { b.classList.remove("oops"); void b.offsetWidth; b.classList.add("oops"); }
      lastAgree = agreeList(); drawScales(); syncCard(); syncPad(); updateStatus(); persist();
      tip(`That isn't the ${items[wrong].name.toLowerCase()}'s weight, so it's off the card.`, 3400);
      return;
    }
    const i = order.find((x) => !game.vals[x]);
    if (i == null) { game.undo.pop(); return; }
    const j = game.vals.indexOf(p.w[i]); if (j >= 0) game.vals[j] = 0;
    game.vals[i] = p.w[i]; game.sel = nextEmpty(i);
    Sfx.hint();
    const why = (p.why[i] || []).slice().sort((a, b) => a - b), nm = items[i].name;
    const words = why.length === 0 ? `The ${nm.toLowerCase()} takes the weight that's left: ${p.w[i]}.` :
      `${why.length === 1 ? "Scale" : "Scales"} ${why.map((k) => k + 1).join(why.length === 2 ? " and " : ", ")} ${why.length === 1 ? "shows" : "show"} the ${nm.toLowerCase()} weighs ${p.w[i]}.`;
    flashScales(why);
    afterMove("hint");
    if (!game.solved) tip(words, 4200);
  }

  /* ---------- status ---------- */
  function updateStatus() {
    const n = game.puzzle.n, f = game.vals.filter((v) => v).length;
    HOUSE_STATUS.chip($("prog"), [["Weighed", `${game.solved ? n : f} of ${n}`]]);
    syncButtons();
  }
  function syncButtons() {
    const g = game, off = !g || g.solved || !!show;
    $("undo-btn").disabled = off || !g.undo.length;
    $("restart-btn").disabled = off || !g.vals.some((v) => v);
    $("hint-btn").disabled = off;
    if (g) syncPad();
  }
  let tipTimer = 0;
  function tip(text, ms = 0) {
    const t = $("hint-toast");
    clearTimeout(tipTimer);
    if (!text) { t.hidden = true; return; }
    t.textContent = text; t.hidden = false;
    if (ms) tipTimer = setTimeout(() => { t.hidden = true; }, ms);
  }
  // fit every scale on the shelf at once, so the header, the card, the pad and the tools all stay in view. It tries one,
  // two and three to a row (two or three on a wide screen) and keeps whichever draws the things on the scales biggest:
  // one to a row uses the wide scale, a grid the narrow one. A taller screen gets bigger scales.
  const GAP = 0;   // the cells touch: the theme's dotted line between them is the gap
  function fit() {
    const shelf = $("shelf"), pages = $("pages");
    if (!shelf || !game) return;
    const side = matchMedia("(orientation: landscape) and (max-height: 520px), (min-width: 1000px) and (min-aspect-ratio: 5/4)").matches;
    const top = shelf.getBoundingClientRect().top + scrollY;
    const below = side ? 0 : [".weigh-card", ".pad", ".tools"].reduce((n, s) => { const e = document.querySelector(s); const r = e ? e.getBoundingClientRect().height : 0; return n + (r > 0 ? r + 7 : 0); }, 0) + 4;
    const pad = parseFloat(getComputedStyle($("app")).paddingBottom) || 12;
    const head = ($("shelf-nav").hidden ? 0 : $("shelf-nav").getBoundingClientRect().height + 4) + 14;
    const avail = innerHeight - (side ? Math.max(8, top) : top) - below - pad - head - 20;
    const n = game.puzzle.scales.length, w = pages.clientWidth || 340, VH = ART.VIEW.h;
    const wide = w >= 560 && n >= 3;
    // u: screen px per drawing unit, for a layout of c to a row with r rows in a height of hAll
    const unit = (c, r, hAll) => { const vw = (c === 1 ? ART.VIEW : ART.NARROW).w; return Math.min((w - (c - 1) * GAP) / c / vw, (hAll - (r - 1) * GAP) / r / VH); };
    let best = null;
    for (let c = wide ? 2 : 1; c <= Math.min(3, n); c++) {
      const r = Math.ceil(n / c), u = unit(c, r, avail);
      if (!best || u > best.u + 0.005) best = { c, r, u };
    }
    const narrow = best.c > 1;
    if (narrow !== lay.narrow || best.c !== lay.cols) {
      lay = { cols: best.c, narrow };
      pages.querySelectorAll(".scale").forEach((s) => { s.setAttribute("viewBox", `0 0 ${viewOf().w} ${viewOf().h}`); s.style.setProperty("--pivot", ART.pivot(narrow) + "px"); });
      drawScales();
    }
    const { c, r } = best, cellW = Math.floor(((w - (c - 1) * GAP) / c) * 10) / 10;   // rounded down, so a row never wraps
    const uMax = unit(c, r, 1e6);
    let u = Math.max(0.3, best.u);
    pages.querySelectorAll(".scale").forEach((s, i) => { s.classList.toggle("sc-t", i >= c); s.classList.toggle("sc-l", i % c > 0); });
    const set = () => {
      const h = u * VH;
      shelf.style.setProperty("--sc-h", h.toFixed(1) + "px"); shelf.style.setProperty("--sc-w", String(c === 1 ? Math.min(cellW, Math.floor(u * ART.VIEW.w * 10) / 10) : cellW) + "px");
      shelf.style.setProperty("--sc-gap", GAP + "px");
      pages.style.height = (r * h + (r - 1) * GAP).toFixed(0) + "px";
    };
    set();
    // then measure: if the page still runs past the screen (fonts, insets, the fringe), take the rest off the scales;
    // if it leaves room, give it back
    for (let i = 0; i < 4; i++) {
      const over = (side ? shelf.getBoundingClientRect().bottom + 16 + pad : document.documentElement.scrollHeight) - innerHeight;
      if (over <= 0 && (over > -6 || u >= uMax)) break;
      u = Math.max(0.3, Math.min(uMax, u - (over / r + 1) / VH)); set();
    }
    pages.scrollLeft = page * pages.clientWidth;
  }
  addEventListener("resize", () => { fit(); drawWall(); });
  addEventListener("house:insets", fit);

  /* ---------- the win show ---------- */
  // One build to one finale, drawn by the theme: the line-up from lightest to heaviest, then the champion's moment
  // (the beetles' winner's block and rosette, the gourds' giant and its prize ribbon). Tap to skip after 1.2 s.
  function record() {
    game.solved = true;
    const s = store.stats[game.key] || (store.stats[game.key] = { solved: 0 });
    s.solved++;
    game.t = clock.stop();
    const was = store.bestTimes[game.key];
    game.prevBest = was || null;
    if (game.t > 0 && !(was <= game.t)) store.bestTimes[game.key] = game.t;
    clock.best = store.bestTimes[game.key] || null;
    persist(); updateStatus();
  }
  function stopShow() {
    if (!show) return;
    show.timers.forEach(clearTimeout);
    document.removeEventListener("pointerdown", show.skip, true);
    document.removeEventListener("keydown", show.skip, true);
    if (show.chip) show.chip.remove();
    show = null;
    syncButtons();
  }
  function swallowNextClick() {
    const eat = (ev) => { ev.preventDefault(); ev.stopPropagation(); document.removeEventListener("click", eat, true); };
    document.addEventListener("click", eat, true);
    setTimeout(() => document.removeEventListener("click", eat, true), 600);
  }
  function lineup() { return items.map((it, i) => ({ src: it.src, name: it.name, w: game.puzzle.w[i] })).sort((a, b) => a.w - b.w); }
  // the show takes over the table: the scales and pager stay in place (invisible) so the table keeps its size
  function stageOn() { $("shelf").classList.add("showing"); $("stage").removeAttribute("hidden"); }   // an <svg> has no .hidden property: use the attribute
  let cardAt = 0;
  function finishCard() {
    const t = theme(), list = lineup(), champ = list[list.length - 1];
    $("finish-title").textContent = t.winTitle;
    $("finish-line").textContent = `The ${champ.name.toLowerCase()} weighs ${champ.w}, the heaviest of ${list.length}.`;
    HOUSE_CLOCK.bestLine($("finish-best"), game.t | 0, game.prevBest || null);
    $("finish-pic").innerHTML = `<svg viewBox="0 0 150 120" aria-hidden="true">` + (t.cardPic ? t.cardPic(champ) :
      `<ellipse cx="66" cy="110" rx="46" ry="7" fill="#e6dccb"/><image href="${champ.src}" x="16" y="8" width="100" height="100"/>${t.prize(122, 34, 1)}`) + `</svg>`;
    $("next-btn").textContent = t.nextWord; $("next2-btn").textContent = t.nextWord;
    $("finish-modal").hidden = false; $("after").hidden = true; cardAt = performance.now();
    $("next-btn").focus({ preventScroll: true });
  }
  function finishedLook() {
    stopShow();
    stageOn();
    const res = theme().win($("stage-g"), lineup(), () => {}, false);
    res.finish();
    $("after").hidden = false; $("next2-btn").textContent = theme().nextWord;
    syncCard(); syncPad(); updateStatus();
  }
  function win() {
    stopShow(); Sfx.stopWin(); tip("");
    syncCard();
    const toCard = (chime) => { stopShow(); if (game && game.solved) { if (show) return; stageOn(); finishCard(); if (chime) Sfx.chime(); } };
    const motion = !reduceMotion();
    const timers = [], at = (s, fn) => timers.push(setTimeout(fn, s * 1000));
    show = { timers, skip: null, chip: null };
    stageOn();
    const plan = theme().win($("stage-g"), lineup(), at, motion);
    show.plan = plan;
    Sfx.win(plan);
    const GRACE = 1200;   // ms: taps and keys are ignored this long, then the "Tap to skip" chip shows
    const t0 = performance.now();
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; chip.hidden = true;
    document.body.appendChild(chip);
    at(GRACE / 1000, () => { chip.hidden = false; });
    at(plan.end, () => { const pl = show && show.plan; stopShow(); if (pl) pl.finish(); toCard(true); });
    const finish = () => { const pl = show && show.plan; Sfx.stopWin(); stopShow(); if (pl) pl.finish(); toCard(true); };
    const skip = (ev) => {
      if (ev.type === "keydown" && !["Enter", " ", "Escape"].includes(ev.key)) return;
      if (performance.now() - t0 < GRACE) { if (ev.type === "pointerdown") { ev.preventDefault(); swallowNextClick(); } return; }
      ev.preventDefault(); ev.stopPropagation();
      if (ev.type === "pointerdown" || ev.key === " " || ev.key === "Enter") swallowNextClick();
      finish();
    };
    Object.assign(show, { skip, finish, chip });
    syncButtons();
    document.addEventListener("pointerdown", skip, true);
    document.addEventListener("keydown", skip, true);
    if (!motion) { timers.forEach(clearTimeout); timers.length = 0; at(0.7, finish); }
  }
  // Admire it (and a tap around the card): the card goes, the finished show stays, with a way back to the card
  function closeCard() { $("finish-modal").hidden = true; $("after").hidden = false; }
  $("admire-btn").onclick = closeCard;
  $("finish-modal").addEventListener("click", (e) => { if (e.target.id === "finish-modal" && performance.now() - cardAt > 400) closeCard(); });
  $("card-btn").onclick = () => { if (game && game.solved) finishCard(); };

  /* ---------- how to play ---------- */
  function howPicture() {
    const t = theme();
    return Promise.resolve(t.load()).then((list) => {
      const two = [list[3] || list[0], list[8] || list[1], list[5] || list[2]];
      const sc = { l: [0, 1], r: [2], tip: 0 };
      return `<div class="felt"><svg viewBox="0 0 360 160" aria-hidden="true">${ART.scale(sc, 1, two, [2, 3, 5], { agree: true })}</svg></div>`;
    });
  }
  function fillHow() {
    const t = theme();
    $("how-intro").textContent = t.help.intro;
    $("how-looks").innerHTML = `<b>${t.help.looks.split(":")[0]}:</b>${t.help.looks.slice(t.help.looks.indexOf(":") + 1)}`;
    howPicture().then((s) => { $("how-pic").innerHTML = s; }).catch(() => {});
  }
  function openHow() { if (show) show.finish(); fillHow(); $("how-modal").hidden = false; $("how-modal").querySelector(".card").scrollTop = 0; $("how-close").focus({ preventScroll: true }); }
  function closeHow() { $("how-modal").hidden = true; }
  $("how-btn").onclick = openHow;
  $("how-modal").addEventListener("click", () => { $("how-modal").hidden = true; });   // a tap anywhere closes it
  HOUSE_CLOCK.mountSwitch($("how-sws"));   // "Show the clock", one switch for the whole arcade

  /* ---------- buttons ---------- */
  $("undo-btn").onclick = undo;
  $("restart-btn").onclick = restart;
  $("hint-btn").onclick = hint;
  function syncSound() {
    Sfx.setEnabled(store.sound);
    const b = $("sound-btn");
    b.setAttribute("aria-pressed", String(store.sound)); b.setAttribute("aria-label", store.sound ? "Sound on" : "Sound off"); b.title = store.sound ? "Sound on" : "Sound off";
  }
  $("sound-btn").onclick = () => { store.sound = !store.sound; saveStore(); syncSound(); if (store.sound) Sfx.tap(); };
  syncSound();
  // New and Next act straight away (house rule 2026-12-30)
  const fresh = () => { delete store.games[keyOf()]; newGame(); };
  $("new-btn").onclick = fresh;
  $("next-btn").onclick = fresh;
  $("next2-btn").onclick = fresh;
  const modalOpen = () => [...document.querySelectorAll(".modal")].some((m) => !m.hidden);
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") {
      if (!$("how-modal").hidden) closeHow();
      else if (!$("finish-modal").hidden) closeCard();
      return;
    }
    if (modalOpen() || !game || show) return;
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z") { ev.preventDefault(); undo(); return; }
    if (/^[1-6]$/.test(ev.key) && +ev.key <= game.puzzle.hi) { setVal(+ev.key); return; }
    if (ev.key === "Backspace" || ev.key === "Delete" || ev.key === "0") { clearSel(); return; }
    if (ev.key === "ArrowRight" || ev.key === "ArrowLeft") { const n = game.puzzle.n; pick((Math.max(0, game.sel) + (ev.key === "ArrowRight" ? 1 : n - 1)) % n); }
  });
  function syncPickers() {
    document.querySelectorAll("#diff-seg button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.diff === store.diff)));
    document.querySelectorAll("#theme-seg button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.theme === store.theme)));
  }
  function switchTo(change) { persist(); stopShow(); Sfx.stopWin(); Object.assign(store, change); saveStore(); openCurrent(); }
  document.querySelectorAll("#diff-seg button").forEach((b) => { b.onclick = () => { if (b.dataset.diff !== store.diff) switchTo({ diff: b.dataset.diff }); }; });
  document.querySelectorAll("#theme-seg button").forEach((b) => { b.onclick = () => { if (b.dataset.theme !== store.theme) switchTo({ theme: b.dataset.theme }); }; });
  window.addEventListener("pagehide", () => persist());

  /* ---------- the theme: colours, title, wall ---------- */
  function applyTheme() {
    const t = theme(), root = document.documentElement;
    for (const k in t.colours) root.style.setProperty("--t-" + k, t.colours[k]);
    document.body.dataset.theme = t.id;
    let st = $("theme-css");
    if (!st) { st = document.createElement("style"); st.id = "theme-css"; document.head.appendChild(st); }
    st.textContent = t.css || "";
    $("game-name").textContent = t.name; $("game-tag").textContent = t.tag; $("orn").innerHTML = t.orn;
    document.title = t.name === "Best in Show" ? t.name : `${t.name} · Best in Show`;
    const mc = document.querySelector('meta[name="theme-color"]'); if (mc) mc.content = t.colours.wall;
    drawWall();
  }
  for (const id in THEMES) { const img = $("ti-" + id); if (img) img.src = THEMES[id].icon; }
  function drawWall() {
    const w = innerWidth, h = innerHeight, svg = $("page-wall");
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.innerHTML = theme().wall(w, h, WEIGH.rng(5151));
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

  /* ---------- start ---------- */
  if (DEMO) {
    store.seenHow = true; store.games = {};
    if (THEMES[Q.get("theme")]) store.theme = Q.get("theme");
    if (DIFF_NAME[Q.get("diff")]) store.diff = Q.get("diff");
    syncPickers(); applyTheme();
    const seed = +(Q.get("seed") || 4242);
    const p = WEIGH.make(store.diff, seed);
    themeList().then((list) => {
      const g = freshGame(p, pickIds(list, p.n, WEIGH.rng(seed ^ 0x5bd1e995)));
      if (DEMO === "mid" || DEMO === "near") {
        const left = DEMO === "near" ? 1 : Math.ceil(p.n / 2);
        p.order.slice(0, p.n - left).forEach((i) => { g.vals[i] = p.w[i]; });
        g.sel = p.order[p.n - left];
      }
      startGame(g, true);
    });
  } else {
    openCurrent();
    if (!store.seenHow) { openHow(); store.seenHow = true; saveStore(); }
  }

  // test hooks (the smoke robot, the checker and the console)
  window.__weigh = {
    get game() { return game; }, get items() { return items; }, store, setVal, pick, undo, hint, restart, goPage, fit,
    // fill in everything but the last weight at once, then the last one for real, so the show plays as in a game
    demoWin() {
      if (!game || game.solved) return 0;
      const p = game.puzzle, last = p.order[p.order.length - 1];
      game.vals = p.w.map((w, i) => (i === last ? 0 : w));
      game.sel = last; lastAgree = agreeList(); drawScales(); syncCard();
      setVal(p.w[last]);
      return 1;
    },
  };
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => Sfx.tap());
