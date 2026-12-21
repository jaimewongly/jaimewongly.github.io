// Cookie Box: friends bring order cards, you arrange the cookies so every clue is true.
// Modes: Orders (a new friend every time), Daily, and Free boxes (any box that fits counts).
(() => {
  "use strict";
  const E = window.CookieEngine, ART = window.ART, HI = window.HOUSE_ICONS, FR = window.FRIENDS;
  const $ = (id) => document.getElementById(id);
  const KEY = "cookiebox:v1";
  const DIFFS = ["easy", "medium", "hard"], DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const SIZES = ["small", "long", "big"], SIZE_NAME = { small: "2 × 3", long: "2 × 4", big: "3 × 3" };
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.title = `${ART.NAME} · ${ART.TAG}`;
  $("game-name").textContent = ART.NAME;
  $("game-tag").textContent = ART.TAG;
  $("orn").innerHTML = ART.ORN();

  // ---------- saved state ----------
  const blank = () => ({ mode: "orders", diff: "easy", size: "small", order: { easy: 1, medium: 1, hard: 1 }, served: { easy: 0, medium: 0, hard: 0 }, freeServed: 0,
    games: {}, dailyDone: {}, opts: { sound: true, mistakes: true }, doily: "lace", seenHelp: false });
  let S;
  try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch { S = blank(); }
  if (!["orders", "daily", "free"].includes(S.mode)) S.mode = "orders";
  let frozen = false;   // set by the test hook while it resets
  const save = () => { if (frozen) return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private mode: play on without saving */ } };
  SND.set(S.opts.sound);
  ART.setDoily(S.doily);
  ["pointerdown", "keydown"].forEach((ev) => document.addEventListener(ev, () => SND.unlock(), { once: true, capture: true }));

  const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const gameKey = () => (S.mode === "free" ? `free-${S.size}` : S.mode === "daily" ? `daily-${today()}-${S.diff}` : `orders-${S.diff}`);

  // ---------- the current game ----------
  // puzzle modes: puz (from the engine), pos[cookie] = spot or -1 (on the shelf)
  // free boxes: fp (the order), box[spot] = "finish-shape" or null
  let G = null, puz = null, pos = [], fp = null, box = [], hist = [], hints = 0, done = false, friend = 0, celebrating = false;
  let statuses = [], sel = null;

  function friendFor(seedKey) {
    if (S.mode === "orders") return (S.order[S.diff] - 1 + DIFFS.indexOf(S.diff) * 4) % FR.length;
    if (S.mode === "free") return (S.freeServed + 7) % FR.length;
    return E.hash(seedKey) % FR.length;
  }

  function loadGame(fresh) {
    hideRibbon(); celebrating = false; sel = null;
    const k = gameKey(), saved = S.games[k];
    if (S.mode === "free") {
      if (!fresh && saved && saved.fp && !saved.done) { fp = saved.fp; box = saved.box.slice(); hist = saved.hist || []; hints = 0; done = false; friend = saved.friend; }
      else { const seed = (Math.random() * 4294967296) >>> 0; fp = E.makeFree(S.size, seed); box = new Array(fp.r * fp.c).fill(null); hist = []; done = false; friend = friendFor(); }
      puz = null; G = E.geo(fp.r, fp.c);
    } else {
      const daily = S.mode === "daily";
      if (!fresh && saved && saved.puz && (!saved.done || daily)) { puz = saved.puz; pos = saved.pos.slice(); hist = saved.hist || []; hints = saved.hints || 0; done = !!saved.done; friend = saved.friend; }
      else {
        const seedKey = daily ? `daily-${today()}-${S.diff}` : `order-${S.diff}-${S.order[S.diff]}`;
        puz = E.generate(S.diff, E.hash(seedKey));
        pos = puz.cookies.map((_, i) => (puz.givens[i] !== undefined ? puz.givens[i] : -1));
        hist = []; hints = 0; done = false; friend = friendFor(seedKey);
      }
      fp = null; G = E.geo(puz.r, puz.c);
    }
    persist();
    buildBox(); buildShelf(); renderAll(true);
    showFriend(true);
    renderChrome();
    document.documentElement.style.setProperty("--cell", "100px");
    fitBox();
    if (done) { $("box").classList.add("closed"); setHint("Today's box is packed and tied. Come back tomorrow for a new one, or try Orders or Free boxes.", true); showAdmire(); }
    else setHint(S.mode === "free" ? "Any box that fits the order counts, so make it pretty! Close the lid when you're happy." : "Drag a cookie from the shelf into the box, or tap a cookie and then tap a spot.");
  }

  function persist() {
    const k = gameKey();
    if (S.mode === "free") S.games[k] = { fp, box, hist: hist.slice(-100), friend, done };
    else S.games[k] = { puz, pos, hist: hist.slice(-100), hints, friend, done };
    for (const key of Object.keys(S.games)) if (key.startsWith("daily-") && !key.startsWith(`daily-${today()}`)) delete S.games[key];
    save();
  }
  addEventListener("pagehide", persist);
  document.addEventListener("visibilitychange", () => { if (document.hidden) persist(); });

  // ---------- the friend at the counter ----------
  function showFriend(arrive) {
    const F = FR[friend], img = $("friend-img"), box = $("friend");
    const wide = matchMedia("(min-width: 900px)").matches, sc = wide ? 1.4 : 1.25;
    const w = F.w * sc, h = F.h * sc, chin = F.hb * h;
    img.src = `img/friends/${F.id}.png`; img.width = Math.round(w); img.height = Math.round(h);
    box.style.width = Math.round(w) + "px"; box.style.height = Math.round(chin + 4) + "px";
    $("counter").style.setProperty("--bx", Math.round(Math.max(w, 70) + 18) + "px");
    box.className = "friend" + (arrive && !reduced() ? " arrive" : "");
    if (arrive) setTimeout(() => { if (!celebrating) box.className = "friend bob"; }, 600);
    say(greeting());
  }
  const greeting = () => {
    const F = FR[friend], n = G.n;
    if (S.mode === "free") return `<b>${F.name}</b> wants a box of ${n}! Make it pretty.`;
    const lines = ["Here's my order card.", "I wrote it all down for you.", "Could you pack them just so?", "Every clue matters, thank you!"];
    return `<b>${F.name}</b> wants a box of ${n}! ${lines[(friend + n) % lines.length]}`;
  };
  function say(html) { const b = $("bubble"); b.innerHTML = html; b.classList.remove("pop"); void b.offsetWidth; if (!reduced()) b.classList.add("pop"); }

  // ---------- mode picker and options ----------
  const MODES = [
    { id: "orders", name: "Orders", ds: "Friends' orders", icon: () => ART.BOXICON },
    { id: "daily", name: "Daily", ds: "Today's box", icon: () => HI.svg("daily") },
    { id: "free", name: "Free boxes", ds: "Your own way", icon: () => ART.HEART },
  ];
  function renderChrome() {
    $("modes").innerHTML = MODES.map((m) => `<button class="pm-card${S.mode === m.id ? " on" : ""}" role="radio" aria-checked="${S.mode === m.id}" data-mode="${m.id}"><span class="nm">${m.icon()}${m.name}</span><span class="ds">${m.ds}</span></button>`).join("");
    const free = S.mode === "free";
    $("opt-lbl").textContent = free ? "Box" : "Difficulty";
    $("opts").innerHTML = (free ? SIZES : DIFFS).map((v) => `<button class="tab${(free ? S.size : S.diff) === v ? " active" : ""}" data-opt="${v}" aria-pressed="${(free ? S.size : S.diff) === v}">${free ? SIZE_NAME[v] : DIFF_NAME[v]}</button>`).join("");
    $("card-meta").textContent = free ? `Free box · ${SIZE_NAME[S.size]}` : S.mode === "daily" ? `Daily · ${DIFF_NAME[S.diff]}` : `${DIFF_NAME[S.diff]} · Order ${S.order[S.diff]}`;
    $("restart-btn").textContent = free ? "Clear" : "Restart";
    $("new-btn").textContent = free ? "New order" : "New";
    $("new-btn").hidden = S.mode === "daily";
    $("next-btn").textContent = $("back-btn").textContent = S.mode === "daily" ? "Play Orders" : "Next order";
  }
  $("modes").addEventListener("click", (e) => {
    const b = e.target.closest("[data-mode]"); if (!b || b.dataset.mode === S.mode) return;
    persist(); S.mode = b.dataset.mode; save(); loadGame(false);
  });
  $("opts").addEventListener("click", (e) => {
    const b = e.target.closest("[data-opt]"); if (!b) return;
    persist();
    if (S.mode === "free") { if (S.size === b.dataset.opt) return; S.size = b.dataset.opt; } else { if (S.diff === b.dataset.opt) return; S.diff = b.dataset.opt; }
    save(); loadGame(false);
  });

  // ---------- the box ----------
  let cellEls = [];
  function buildBox() {
    const b = $("box");
    b.className = "box";
    b.innerHTML = `<div class="grid" id="grid"></div>`;
    const grid = b.querySelector(".grid");
    grid.style.gridTemplateColumns = `repeat(${G.c}, var(--cell))`;
    cellEls = [];
    for (let i = 0; i < G.n; i++) {
      const el = document.createElement("button");
      el.className = "cell"; el.dataset.i = i; el.setAttribute("role", "gridcell");
      grid.appendChild(el); cellEls.push(el);
    }
    // the doily button: just for looks, it never touches the puzzle
    const db = document.createElement("button");
    db.className = "doily-btn"; db.id = "doily-btn"; db.innerHTML = ART.DOILY_ICON;
    db.setAttribute("aria-label", `Doilies: ${ART.DOILIES[ART.doilyStyle].name}. Tap for the next design`);
    b.appendChild(db);
  }
  // the shell is drawn to the box's measured size
  function drawShell() {
    const b = $("box"), w = b.offsetWidth, h = b.offsetHeight, top = parseFloat(getComputedStyle(b).getPropertyValue("--top")) || 38;
    b.querySelectorAll("svg.shell, svg.lid-shut, svg.bow").forEach((s) => s.remove());
    b.insertAdjacentHTML("afterbegin", ART.boxShell(w, h, top));
    b.insertAdjacentHTML("beforeend", ART.lidClosed(w, h - top + 6) + ART.BOW);
  }
  // pick the spot size so the whole game fits on the screen, between 54 and 84 px
  function fitBox() {
    const wide = matchMedia("(min-width: 900px)").matches;
    const tab = !wide && innerWidth >= 600;
    const maxW = Math.min(innerWidth - 20, wide ? 470 : tab ? 560 : 460) - 36;
    let cell = Math.floor((maxW - (G.c - 1) * 7) / G.c);
    cell = Math.max(54, Math.min(wide || tab ? 100 : 84, cell));
    document.documentElement.style.setProperty("--cell", cell + "px");
    // shrink until the page fits the screen height
    {
      for (let guard = 0; guard < 12; guard++) {
        const over = document.documentElement.scrollHeight - innerHeight;
        if (over <= 0 || cell <= 50) break;
        cell = Math.max(50, cell - Math.ceil(over / G.r) - 1);
        document.documentElement.style.setProperty("--cell", cell + "px");
      }
    }
    drawShell();
  }
  let fitT = 0;
  addEventListener("resize", () => { clearTimeout(fitT); fitT = setTimeout(() => { if (G) { document.documentElement.style.setProperty("--cell", "100px"); buildShelfSize(); fitBox(); showFriend(false); } }, 120); });

  // ---------- the shelf ----------
  // puzzle: one slot per loose cookie, always in the same place (an empty crumb spot once it's in the box)
  // free: all sixteen Cookie Rush cookies, as many of each as you like
  let slotKeys = [];
  function buildShelf() {
    const items = $("shelf-items");
    if (fp) slotKeys = E.DESIGNS.map((d) => d.f + "-" + d.s);
    else slotKeys = puz.cookies.map((_, k) => k).filter((k) => puz.givens[k] === undefined);
    items.innerHTML = slotKeys.map((k, j) => `<button class="slot" data-j="${j}"></button>`).join("");
    buildShelfSize();
  }
  function buildShelfSize() {
    const n = slotKeys.length, W = Math.min(innerWidth - 20, matchMedia("(min-width: 900px)").matches ? 470 : innerWidth >= 600 ? 560 : 460) - 20;
    const perRow = fp ? 8 : n;
    $("shelf").classList.toggle("free", !!fp);
    const slot = Math.max(fp ? 34 : 38, Math.min(innerWidth < 520 ? 50 : 62, Math.floor((W - 16 - (perRow - 1) * (fp ? 4 : 6)) / perRow)));
    $("shelf").style.setProperty("--slot", slot + "px");
  }
  const designOf = (key) => { const [f, s] = key.split("-"); return { s, f }; };

  // ---------- drawing ----------
  function renderAll(first) {
    // the box
    for (let i = 0; i < G.n; i++) {
      const el = cellEls[i];
      let html = ART.DOILY, label;
      if (fp) {
        const d = box[i];
        if (d) html += ART.cookie(designOf(d));
        label = `Spot ${i + 1}: ${d ? cookieName(designOf(d)) : "empty"}`;
      } else {
        const k = pos.indexOf(i);
        if (k >= 0) html += ART.cookie(puz.cookies[k]);
        const given = k >= 0 && puz.givens[k] !== undefined;
        if (given) html += `<svg class="pin" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7" fill="#ffadc9" stroke="#7a4e32" stroke-width="2"/><circle cx="8" cy="8" r="2" fill="#fff"/></svg>`;
        el.classList.toggle("given", given);
        label = `${cap(G.cellName(i))}: ${k >= 0 ? cookieName(puz.cookies[k]) + (given ? ", already in the box" : "") : "empty"}`;
      }
      if (el.dataset.html !== html) { el.innerHTML = html; el.dataset.html = html; }
      el.setAttribute("aria-label", label);
    }
    // the shelf
    $("shelf-items").querySelectorAll(".slot").forEach((el, j) => {
      let html = "", empty = false, label;
      if (fp) { html = ART.cookie(designOf(slotKeys[j])); label = cookieName(designOf(slotKeys[j])); }
      else { const k = slotKeys[j]; empty = pos[k] >= 0; if (!empty) html = ART.cookie(puz.cookies[k]); label = empty ? "empty, in the box" : cookieName(puz.cookies[k]); }
      if (el.dataset.html !== html) { el.innerHTML = html; el.dataset.html = html; }
      el.classList.toggle("empty", empty);
      el.setAttribute("aria-label", label);
    });
    renderClues(first);
    renderSel();
    const full = fp ? box.every(Boolean) : pos.every((p) => p >= 0);
    $("undo-btn").disabled = !hist.length || done;
    $("hint-btn").disabled = done;
    $("restart-btn").disabled = done || (fp ? box.every((d) => !d) : pos.every((p, k) => p < 0 || puz.givens[k] !== undefined));
    $("close-btn").hidden = !fp || !full || !statuses.every((s) => s.st === "ok") || done;
  }
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const cookieName = (k) => `${E.FIN_ADJ[k.f]} ${E.SHAPE_WORD[k.s][0]}`;

  // clue pictures: the cookies it names, a little sign between them
  function clueArt(cl) {
    const I = (k) => ART.cookie(puz.names[k].icon);
    const Gi = (g) => ART.cookie(g.icon);
    switch (cl.t) {
      case "at": return I(cl.a) + ART.mini(G.r, G.c, E.regCells(G, cl.reg));
      case "notat": return I(cl.a) + ART.mini(G.r, G.c, E.regCells(G, cl.reg), true);
      case "left": return I(cl.a) + ART.op.left + I(cl.b);
      case "above": return I(cl.a) + ART.op.above + I(cl.b);
      case "next": return I(cl.a) + ART.op.next + I(cl.b);
      case "notnext": return I(cl.a) + ART.op.not + I(cl.b);
      case "justleft": return I(cl.a) + ART.op.touch + I(cl.b);
      case "samerow": case "samecol": return I(cl.a) + ART.op.same + I(cl.b);
      case "between": return I(cl.b) + I(cl.a) + I(cl.c);
      case "apart": return Gi(cl.A) + ART.op.not + Gi(cl.B);
      case "allin": return Gi(cl.A) + ART.mini(G.r, G.c, E.regCells(G, cl.reg));
      case "grouprow": return Gi(cl.A) + ART.op.same + Gi(cl.A);
      case "eachrow": return Gi(cl.A) + ART.mini(G.r, G.c, [...Array(G.r).keys()].map((r) => r * G.c));
    }
    return "";
  }
  function freeArt(rule) {
    const icon = rule.by ? ART.cookie(rule.by === "s" ? { s: rule.v } : { f: rule.v }) : "";
    switch (rule.t) {
      case "has": case "exact": return icon;
      case "none": return icon + ART.op.not;
      case "spot": return icon + ART.mini(G.r, G.c, rule.cells);
      case "nosame": return ART.cookie({ s: "heart", f: "pinkLace" }) + ART.op.not + ART.cookie({ s: "heart", f: "pinkLace" });
      case "mirror": return ART.mini(G.r, G.c, [...Array(G.n).keys()].filter((i) => G.col(i) === 0 || G.col(i) === G.c - 1));
      case "allshapes": return ART.cookie({ s: "heart" }) + ART.cookie({ s: "teddy" });
    }
    return icon;
  }
  let builtFor = null;
  function renderClues(first) {
    const list = $("clues");
    const items = fp ? fp.rules : puz.clues;
    const texts = fp ? fp.rules.map((r) => r.text) : puz.text;
    if (builtFor !== (fp || puz)) {
      builtFor = fp || puz;
      list.innerHTML = items.map((x, i) => `<li class="clue" data-c="${i}"><span class="ic" aria-hidden="true">${fp ? freeArt(x) : clueArt(x)}</span><span class="tx">${texts[i]}</span><span class="stx"></span></li>`).join("");
      statuses = [];
    }
    const before = statuses.map((s) => s.st);
    const boxD = fp ? box.map((d) => d && designOf(d)) : null;
    statuses = items.map((x) => (fp ? E.freeTest(G, x, boxD) : E.test(G, x, pos)));
    const bad = new Set();
    list.querySelectorAll(".clue").forEach((li, i) => {
      let st = statuses[i].st;
      if (st === "bad" && !S.opts.mistakes) st = "open";
      if (li.dataset.st !== st) { li.dataset.st = st; li.className = "clue " + st; li.querySelector(".stx").innerHTML = ART.status[st]; li.querySelector(".stx").setAttribute("aria-label", st === "ok" ? "true" : st === "bad" ? "not true yet" : "not decided yet"); }
      if (st === "bad") (statuses[i].cells || []).forEach((c) => bad.add(c));
    });
    cellEls.forEach((el, i) => el.classList.toggle("err", bad.has(i)));
    if (!first && before.length === statuses.length) {
      const nowOk = statuses.some((s, i) => s.st === "ok" && before[i] !== "ok");
      const nowBad = statuses.findIndex((s, i) => s.st === "bad" && before[i] !== "bad");
      if (nowBad >= 0 && S.opts.mistakes) { SND.boop(); setHint(`Hmm, not quite: "${texts[nowBad]}"`, true); }
      else if (nowOk) SND.tick();
    }
  }

  function setHint(text, kind) { const h = $("hint"); h.textContent = text; h.classList.toggle("kind", !!kind); }

  // ---------- moving cookies ----------
  // a "source" is { from: "shelf", j } or { from: "cell", i }
  const isGiven = (i) => !fp && pos.indexOf(i) >= 0 && puz.givens[pos.indexOf(i)] !== undefined;
  const hasCookie = (src) => src.from === "shelf" ? (fp ? true : pos[slotKeys[src.j]] < 0) : (fp ? !!box[src.i] : pos.indexOf(src.i) >= 0) && !isGiven(src.i);
  const snap = () => (fp ? box.slice() : pos.slice());
  function commit() { hist.push(lastSnap); if (hist.length > 200) hist.shift(); persist(); renderAll(); checkWin(); }
  let lastSnap = null;

  function placeInto(src, i) {
    if (done || celebrating) return;
    if (isGiven(i)) { nudge(i); setHint("That cookie was already in the box when the order came in, so it stays put.", true); return; }
    lastSnap = snap();
    if (fp) {
      if (src.from === "shelf") box[i] = slotKeys[src.j];
      else { if (src.i === i) return; const t = box[i]; box[i] = box[src.i]; box[src.i] = t; }
    } else {
      const occ = pos.indexOf(i);
      if (src.from === "shelf") { const k = slotKeys[src.j]; if (occ >= 0) pos[occ] = -1; pos[k] = i; }
      else { if (src.i === i) return; const k = pos.indexOf(src.i); if (occ >= 0) pos[occ] = src.i; pos[k] = i; }
    }
    const swapped = src.from === "cell" && (fp ? box[src.i] : pos.indexOf(src.i) >= 0);
    swapped ? SND.swap() : SND.place();
    flash(cellEls[i], "placed");
    if (swapped) flash(cellEls[src.i], "placed");
    commit();
  }
  function takeOut(i) {
    if (done || celebrating || isGiven(i)) return;
    lastSnap = snap();
    if (fp) { if (!box[i]) return; box[i] = null; }
    else { const k = pos.indexOf(i); if (k < 0) return; pos[k] = -1; const j = slotKeys.indexOf(k); if (j >= 0) flash($("shelf-items").children[j], "back"); }
    SND.back();
    commit();
  }
  const flash = (el, cls, ms = 400) => { if (!el || reduced()) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); };
  const nudge = (i) => { flash(cellEls[i], "nudge"); SND.boop(); };

  // tap a cookie to pick it up, then tap a spot; tap the shelf to put a picked box cookie back
  function renderSel() {
    cellEls.forEach((el, i) => el.classList.toggle("sel", !!sel && sel.from === "cell" && sel.i === i));
    $("shelf-items").querySelectorAll(".slot").forEach((el, j) => el.classList.toggle("sel", !!sel && sel.from === "shelf" && sel.j === j));
    // light up the clues about the picked cookie
    $("clues").querySelectorAll(".clue").forEach((li, c) => {
      let on = false;
      if (sel && !fp) { const k = sel.from === "shelf" ? slotKeys[sel.j] : pos.indexOf(sel.i); on = k >= 0 && E.cookieList(puz.clues[c]).includes(k); }
      li.classList.toggle("lit", on);
    });
  }
  function tap(src) {
    if (done || celebrating) return;
    if (src.from === "cell") {
      if (sel) { const s = sel; sel = null; if (s.from === "cell" && s.i === src.i) { renderSel(); return; } placeInto(s, src.i); renderSel(); return; }
      if (isGiven(src.i)) { nudge(src.i); setHint("That cookie was already in the box when the order came in, so it stays put.", true); return; }
      if (!hasCookie(src)) { setHint("Pick a cookie from the shelf first, then tap this spot.", false); return; }
      sel = src; SND.lift(); renderSel(); return;
    }
    // shelf
    if (sel && sel.from === "cell") { const i = sel.i; sel = null; takeOut(i); renderSel(); return; }
    if (!hasCookie(src)) return;
    sel = sel && sel.from === "shelf" && sel.j === src.j ? null : src;
    if (sel) SND.lift();
    renderSel();
  }

  // ---------- dragging (mouse, finger or pen) ----------
  let drag = null, suppressClick = false;
  const ghost = $("ghost");
  function srcOf(el) {
    const c = el.closest(".cell"); if (c) return { from: "cell", i: +c.dataset.i, el: c };
    const s = el.closest(".slot"); if (s) return { from: "shelf", j: +s.dataset.j, el: s };
    return null;
  }
  document.addEventListener("pointerdown", (e) => {
    suppressClick = false;
    if (e.button > 0 || done || celebrating) return;
    const src = srcOf(e.target); if (!src || !hasCookie(src)) return;
    drag = { src, x: e.clientX, y: e.clientY, on: false, id: e.pointerId };
  });
  document.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.on) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return;
      drag.on = true; sel = null; renderSel();
      const key = drag.src.from === "shelf" ? (fp ? designOf(slotKeys[drag.src.j]) : puz.cookies[slotKeys[drag.src.j]]) : (fp ? designOf(box[drag.src.i]) : puz.cookies[pos.indexOf(drag.src.i)]);
      ghost.innerHTML = ART.cookie(key); ghost.classList.add("on");
      if (!fp || drag.src.from === "cell") drag.src.el.classList.add("lift");
      SND.lift();
    }
    e.preventDefault();
    ghost.style.left = e.clientX + "px"; ghost.style.top = e.clientY + "px";
    const over = document.elementFromPoint(e.clientX, e.clientY);
    const c = over && over.closest(".cell");
    cellEls.forEach((el) => el.classList.toggle("hover", el === c));
    $("shelf").classList.toggle("hover", drag.src.from === "cell" && !!(over && over.closest("#shelf")));
  }, { passive: false });
  function endDrag(e, cancel) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const d = drag; drag = null;
    ghost.classList.remove("on");
    d.src.el.classList.remove("lift");
    cellEls.forEach((el) => el.classList.remove("hover"));
    $("shelf").classList.remove("hover");
    if (!d.on) return;
    suppressClick = true;   // the click that follows a drag isn't a tap (cleared by the next press)
    if (cancel) return;
    const over = document.elementFromPoint(e.clientX, e.clientY);
    const c = over && over.closest(".cell");
    if (c) placeInto(d.src, +c.dataset.i);
    else if (d.src.from === "cell") takeOut(d.src.i);   // dropped anywhere else: back to the shelf
  }
  document.addEventListener("pointerup", (e) => endDrag(e, false));
  document.addEventListener("pointercancel", (e) => endDrag(e, true));
  document.addEventListener("click", (e) => {
    if (suppressClick) { e.preventDefault(); return; }
    const src = srcOf(e.target);
    if (src) { tap(src); return; }
    if (e.target.closest("#shelf") && sel && sel.from === "cell") { const i = sel.i; sel = null; takeOut(i); renderSel(); }
  });
  document.addEventListener("keydown", (e) => {
    suppressClick = false;
    if (e.key === "Escape" && sel) { sel = null; renderSel(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); undo(); }
    if ((e.key === "Delete" || e.key === "Backspace") && document.activeElement && document.activeElement.classList.contains("cell")) takeOut(+document.activeElement.dataset.i);
  });

  // ---------- buttons ----------
  function undo() {
    if (!hist.length || done || celebrating) return;
    const prev = hist.pop();
    if (fp) box = prev; else pos = prev;
    sel = null; SND.back(); persist(); renderAll();
  }
  $("undo-btn").addEventListener("click", undo);
  $("restart-btn").addEventListener("click", () => {
    if (done || celebrating) return;
    hist.push(snap());
    if (fp) box = box.map(() => null); else pos = pos.map((p, k) => (puz.givens[k] !== undefined ? puz.givens[k] : -1));
    sel = null; SND.back(); persist(); renderAll();
    setHint(fp ? "A fresh empty box. Undo brings your cookies back." : "Everything's back on the shelf. Undo brings it all back.", false);
  });
  $("new-btn").addEventListener("click", () => {
    if (celebrating) return;
    if (S.mode === "orders") S.order[S.diff]++;
    delete S.games[gameKey()];
    save(); loadGame(true);
  });
  $("hint-btn").addEventListener("click", () => {
    if (done || celebrating) return;
    SND.hint();
    const F = FR[friend];
    if (fp) {
      const i = statuses.findIndex((s) => s.st !== "ok");
      if (i < 0) { setHint(box.every(Boolean) ? "Everything on the list is there. Close the box when you're happy with it!" : "Fill the empty spots with anything you like.", true); return; }
      const li = $("clues").children[i]; li.classList.add("lit"); setTimeout(() => li.classList.remove("lit"), 1600);
      setHint(`${F.name} points at the list: "${fp.rules[i].text}"`, true);
      return;
    }
    hints++;
    // first, a cookie in the wrong spot; otherwise set one out
    const wrong = pos.findIndex((p, k) => p >= 0 && p !== puz.sol[k]);
    if (wrong >= 0) {
      const el = cellEls[pos[wrong]]; flash(el, "hint", 3100);
      setHint(`${F.name} thinks the ${cookieName(puz.cookies[wrong])} belongs somewhere else.`, true);
      persist(); return;
    }
    const k = pos.findIndex((p) => p < 0);
    if (k < 0) return;
    lastSnap = snap(); pos[k] = puz.sol[k];
    flash(cellEls[pos[k]], "placed"); flash(cellEls[pos[k]], "hint", 3100);
    setHint(`${F.name} points: the ${cookieName(puz.cookies[k])} goes ${G.cellName(pos[k])}.`, true);
    SND.place(); commit();
  });
  $("box").addEventListener("click", (e) => {
    if (!e.target.closest("#doily-btn")) return;
    e.stopPropagation();
    const order = ART.DOILY_ORDER, next = order[(order.indexOf(ART.doilyStyle) + 1) % order.length];
    S.doily = next; ART.setDoily(next); save();
    SND.lift();
    $("doily-btn").setAttribute("aria-label", `Doilies: ${ART.DOILIES[next].name}. Tap for the next design`);
    renderAll(true);
    setHint(`Doilies: ${ART.DOILIES[next].name}.`, false);
  });
  $("close-btn").addEventListener("click", () => { if (fp && !done) win(); });
  $("close-ic").innerHTML = ART.BOXICON;

  // ---------- the win ----------
  function checkWin() {
    if (fp || done) return;
    if (!pos.every((p) => p >= 0)) return;
    if (!puz.clues.every((cl) => E.holds(G, cl, pos))) {
      const F = FR[friend];
      if (S.opts.mistakes) setHint(`The box is full, but ${F.name}'s card isn't all ticked yet. Swap some cookies around.`, true);
      else setHint(`The box is full, but something on ${F.name}'s card isn't true yet.`, true);
      return;
    }
    win();
  }
  function win() {
    done = true; celebrating = true; sel = null; renderSel();
    if (fp) S.freeServed++;
    else if (S.mode === "daily") S.dailyDone[`${today()}-${S.diff}`] = true;
    else S.served[S.diff]++;
    persist(); renderAll();
    const F = FR[friend];
    SND.win(); setTimeout(() => SND.lid(), 80); setTimeout(() => SND.bow(), 760);
    $("box").classList.add("closed");
    setTimeout(() => {
      $("friend").className = "friend" + (reduced() ? "" : " wiggle");
      const thanks = ["Thank you! It's perfect!", "Oh, it's just right. Thank you!", "Look at that bow! Thank you so much!", "My favourite box ever!"];
      say(`<b>${F.name}</b>: ${thanks[(friend + G.n) % thanks.length]}`);
    }, reduced() ? 0 : 650);
    setHint("");
    setTimeout(() => showRibbon(F), reduced() ? 200 : 1500);
  }
  function showRibbon(F) {
    celebrating = false;
    $("r-art").innerHTML = `<img src="img/friends/${F.id}.png" alt="">`;
    $("r-title").textContent = fp ? "Box packed!" : S.mode === "daily" ? "Today's box is packed!" : "Order packed!";
    const n = fp ? S.freeServed : S.mode === "daily" ? 0 : S.served[S.diff];
    $("r-sub").textContent = fp ? `${F.name} loves it. ${n} free ${n === 1 ? "box" : "boxes"} packed.`
      : S.mode === "daily" ? `${F.name} loves it. A new daily box comes tomorrow.`
      : `${F.name} loves it. ${n} ${DIFF_NAME[S.diff].toLowerCase()} ${n === 1 ? "order" : "orders"} packed${hints ? `, with ${hints} ${hints === 1 ? "hint" : "hints"}` : ""}.`;
    const r = $("box").getBoundingClientRect();
    $("ribbon").style.setProperty("--rx", Math.round(r.left + r.width / 2) + "px");
    $("ribbon").style.setProperty("--ry", Math.round(Math.min(innerHeight - 90, Math.max(90, r.top + r.height / 2))) + "px");
    $("ribbon").classList.add("show");
    $("next-btn").focus({ preventScroll: true });
    $("friend").className = "friend bob";
  }
  function hideRibbon() { $("ribbon").classList.remove("show"); $("back-btn").classList.remove("show"); }
  function showAdmire() { $("back-btn").classList.add("show"); }
  // Admire it: the lid opens again so you can look at your box
  $("admire-btn").addEventListener("click", () => { $("ribbon").classList.remove("show"); $("box").classList.remove("closed"); showAdmire(); setHint("Take a look! Every clue is ticked.", false); });
  function next() {
    hideRibbon();
    if (S.mode === "daily") { S.mode = "orders"; save(); loadGame(false); return; }
    if (S.mode === "orders") S.order[S.diff]++;
    delete S.games[gameKey()]; save(); loadGame(true);
  }
  $("next-btn").addEventListener("click", next);
  $("back-btn").addEventListener("click", next);

  // ---------- dialogs ----------
  function fillHelp() {
    const ck = (s, f) => ART.cookie({ s, f });
    $("demo").innerHTML = `<div class="dbox">${ART.DOILY}${ART.DOILY}${ART.DOILY}</div><div class="dshelf"></div><div class="dck">${ck("heart", "sprinkle")}</div>`;
    $("rule-1").innerHTML = ck("teddy", "chocStripe") + ART.op.left + ck("flower", "pinkLace");
    $("rule-2").innerHTML = ART.status.ok + ART.status.bad;
    $("rule-3").innerHTML = ART.BOXICON.replace("<svg ", '<svg style="width:36px;height:36px" ');
  }
  $("help-btn").addEventListener("click", () => { fillHelp(); $("help").showModal(); });
  $("help").addEventListener("close", () => { if (!S.seenHelp) { S.seenHelp = true; save(); } });
  $("settings-btn").addEventListener("click", () => { $("opt-mistakes").checked = S.opts.mistakes; $("opt-sound").checked = S.opts.sound; $("settings").showModal(); });
  $("opt-sound").addEventListener("change", (e) => { S.opts.sound = e.target.checked; SND.set(S.opts.sound); save(); });
  $("opt-mistakes").addEventListener("change", (e) => { S.opts.mistakes = e.target.checked; save(); builtFor = null; renderAll(true); });

  // ---------- start ----------
  // a solved daily from an earlier day is cleared by persist(); start where they left off
  if (S.mode === "daily" && S.games[gameKey()] === undefined && S.dailyDone[`${today()}-${S.diff}`]) S.mode = "orders";
  loadGame(false);
  const startHelp = () => { if (!S.seenHelp) { fillHelp(); $("help").showModal(); } };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fitBox(); startHelp(); }); else startHelp();
  // test hook for the automated checks (tools/): read-only peek at the game
  window.__cookieBox = { get puz() { return puz; }, get pos() { return pos; }, get fp() { return fp; }, get box() { return box; }, placeInto, takeOut, get statuses() { return statuses; }, get done() { return done; },
    reset(state) { frozen = true; localStorage.setItem(KEY, JSON.stringify(state || {})); location.reload(); } };
})();
