/* Orbit Cipher: the board, the levers, saving, hints and the win show (the painted dome slides open on the real sky). */
(function () {
  "use strict";
  const SVGNS = "http://www.w3.org/2000/svg";
  const STORE = "orbit-cipher-v1";
  const $ = (id) => document.getElementById(id);
  const board = $("board");
  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const { C, DOME, ROMAN, PL } = ART;
  const Q = new URLSearchParams(location.search);
  const DEMO = Q.get("demo");   // test pages never save
  const MOCK = +Q.get("mock") || 0;   // the ring-count mock-up: ?demo=mid&mock=5 (never saved)
  if (MOCK) { for (const d in Orrery.DIFFS) Orrery.DIFFS[d].rings.mock = MOCK; Orrery.SIZES.push("mock"); }

  /* ---------- saved data ---------- */
  function loadStore() { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } }
  const store = Object.assign({ size: "small", diff: "easy", sound: true, games: {}, next: {}, stats: {} }, loadStore());
  function saveStore() { if (DEMO) return; try { localStorage.setItem(STORE, JSON.stringify(store)); } catch (e) { /* full or blocked */ } }
  // a damaged save never stops the game: unknown settings go back to the defaults, broken orreries are dropped
  {
    const obj = (v) => v && typeof v === "object" && !Array.isArray(v);
    if (!["small", "large"].includes(store.size)) store.size = "small";
    if (!DIFF_NAME[store.diff]) store.diff = "easy";
    ["games", "next", "stats"].forEach((k) => { if (!obj(store[k])) store[k] = {}; });
    store.sound = store.sound !== false;
    store.notes = store.notes === true;   // the Tricks page's "Show gaps" switch: off unless it was turned on
    for (const k in store.next) if (!Orrery.valid(store.next[k])) delete store.next[k];
    for (const k in store.games) {
      const g = store.games[k], p = g && g.puzzle;
      const R = p && Array.isArray(p.n) ? p.n.length : 0;
      if (!obj(g) || !Orrery.valid(p) || !Array.isArray(g.pos) || g.pos.length !== R || !g.pos.every((x, i) => Number.isInteger(x) && x >= 0 && x < p.n[i])) { delete store.games[k]; continue; }
      if (!Array.isArray(g.presses) || !g.presses.every((i) => Number.isInteger(i) && i >= 0 && i < p.levers.length)) g.presses = [];
      g.hints = g.hints | 0; g.solved = g.solved === true && Orrery.solved(g.pos, p.goal);
      // the presses must lead from the start to where the planets are; if not, the planets go back to the start
      let cur = p.start.slice(); g.presses.forEach((i) => { cur = Orrery.press(cur, p.levers[i], p.n); });
      if (!cur.every((x, i) => x === g.pos[i])) { g.pos = p.start.slice(); g.presses = []; g.solved = false; }
    }
    // the star chart: which constellations have been found (ids from ART.CONSTS), in the order found
    store.chart = Array.isArray(store.chart) ? [...new Set(store.chart.filter((c) => ART.CONSTS.some((k) => k.id === c)))] : [];
    for (const k in store.stats) { const s = store.stats[k]; if (!obj(s)) { delete store.stats[k]; continue; } s.solved = s.solved | 0; s.perfect = s.perfect | 0; }
  }
  const keyOf = () => `${MOCK ? "mock" : store.size}-${store.diff}`;
  const sizeOf = () => (MOCK ? "mock" : store.size);

  /* ---------- game state ---------- */
  let game = null;   // { key, puzzle, pos, presses, hints, solved }
  let dist = null, disp = [], geo = null, layers = {}, show = null, opened = false;
  function persist() { if (game) { store.games[game.key] = game; saveStore(); } }

  // the next orrery for this size and difficulty is made ahead and kept in the save, so New puzzle is instant
  function makeAhead() {
    const k = keyOf();
    if (DEMO || store.next[k]) return;
    setTimeout(() => {
      if (store.next[k]) return;
      try { store.next[k] = Orrery.generate(sizeOf(), store.diff, (Math.random() * 2 ** 32) >>> 0); saveStore(); } catch (e) { /* made when needed instead */ }
    }, 400);
  }
  function freshGame(p) { return { key: keyOf(), puzzle: p, pos: p.start.slice(), presses: [], hints: 0, solved: false }; }
  function newGame(seed) {
    const k = keyOf(), wasOpen = opened;
    stopShow(); Sfx.stopWin();
    let p = seed == null ? store.next[k] : null;
    delete store.next[k];
    if (!p || !Orrery.valid(p)) p = Orrery.generate(sizeOf(), store.diff, seed != null ? seed >>> 0 : (Math.random() * 2 ** 32) >>> 0);
    startGame(freshGame(p), wasOpen && !reduceMotion());
  }
  function startGame(g, closing) {
    game = g;
    stopShow(); Sfx.stopWin();
    $("win-modal").hidden = true;
    dist = Orrery.distances(game.puzzle);
    disp = game.pos.map((k, i) => ART.angleOf(k, game.puzzle.n[i]));
    buildBoard();
    buildLevers();
    opened = false;
    if (game.solved) finishedLook();
    else {
      tip(game.presses.length ? "" : "Pull a lever to turn its rings. Put every planet in its silhouette.");
      if (closing) closeDome();
    }
    updateStatus();
    persist();
    makeAhead();
  }
  function openCurrent() {
    syncPickers();
    const saved = store.games[keyOf()];
    if (saved && saved.puzzle) startGame(saved); else newGame();
  }

  /* ---------- drawing ---------- */
  const el = (tag, attrs, parent) => { const n = document.createElementNS(SVGNS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; };
  const posXY = (i, deg) => ART.at(geo.radii[i], deg);
  function buildBoard() {
    const p = game.puzzle;
    geo = ART.geometry(p.n.length);
    board.innerHTML = `<defs><clipPath id="oc-dome"><circle cx="${C}" cy="${C}" r="${DOME}"/></clipPath>` +
      `<clipPath id="oc-half-l"><rect x="${C - DOME - 4}" y="${C - DOME - 4}" width="${DOME + 4}" height="${2 * DOME + 8}"/></clipPath>` +
      `<clipPath id="oc-half-r"><rect x="${C}" y="${C - DOME - 4}" width="${DOME + 4}" height="${2 * DOME + 8}"/></clipPath></defs>`;
    layers = {};
    layers.sky = el("g", { class: "sky", "clip-path": "url(#oc-dome)" }, board);
    layers.dome = el("g", { class: "dome-wrap", "clip-path": "url(#oc-dome)" }, board);
    layers.rim = el("g", { class: "rim" }, board);
    layers.fx = el("g", { class: "fx" }, board);
    layers.sky.innerHTML = ART.nightSky();
    layers.stars = el("g", { class: "stars" }, layers.sky);
    layers.real = el("g", { class: "real" }, layers.sky);
    layers.rim.innerHTML = ART.rim();
    drawDome();
  }
  // the painted ceiling: the fresco, the silhouettes, the planets (a fresh group, so the win can slide it away)
  function drawDome() {
    const p = game.puzzle;
    layers.dome.innerHTML = "";
    const d = el("g", { class: "dome" }, layers.dome);
    layers.domeG = d;
    d.innerHTML = ART.fresco(p);
    layers.hi = el("g", { class: "hi-layer" }, d);
    layers.sil = el("g", { class: "sils" }, d);
    layers.planets = el("g", { class: "planets" }, d);
    layers.notes = el("g", { class: "notes" }, d);
    p.goal.forEach((k, i) => {
      const [x, y] = posXY(i, ART.angleOf(k, p.n[i]));
      el("g", { class: "sil", "data-r": i }, layers.sil).innerHTML = ART.silhouette(p.planets[i], x, y, geo.pr, false);
    });
    p.planets.forEach((kind, i) => {
      const outer = el("g", { class: "pl-at", "data-r": i }, layers.planets);
      const inner = el("g", { class: "planet" }, outer);
      inner.innerHTML = ART.planet(kind, 0, 0, geo.pr, 2);
    });
    placePlanets();
    homeWas = [];
    markHomes(false);
  }
  function placePlanets() {
    layers.planets.querySelectorAll(".pl-at").forEach((g) => {
      const i = +g.dataset.r, [x, y] = posXY(i, disp[i]);
      g.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
    });
    placeNotes();
  }
  // a planet sitting in its silhouette: the silhouette's dots turn into a solid gold edge
  let homeWas = [];
  function markHomes(sounds) {
    const p = game.puzzle, now = game.pos.map((k, i) => k === p.goal[i]);
    now.forEach((h, i) => {
      if (h === homeWas[i]) return;
      const s = layers.sil.querySelector(`.sil[data-r="${i}"]`);
      const [x, y] = posXY(i, ART.angleOf(p.goal[i], p.n[i]));
      if (s) s.innerHTML = ART.silhouette(p.planets[i], x, y, geo.pr, h);
      if (h && sounds) {
        pop(i); Sfx.home(i);
        // a gold ring spreads out from the silhouette as the planet settles
        const b = el("circle", { class: "home-burst", cx: x.toFixed(1), cy: y.toFixed(1), r: (geo.pr + 3).toFixed(1) }, layers.hi.parentNode);
        setTimeout(() => b.remove(), 700);
      }
    });
    homeWas = now;
  }
  function pop(i, cls = "home-pop") {
    const pl = layers.planets.querySelector(`.pl-at[data-r="${i}"] .planet`);
    if (!pl) return;
    pl.classList.remove("home-pop", "lock"); void pl.getBoundingClientRect(); pl.classList.add(cls);
  }

  // the helper's key lever: a small brass key on the lever's corner (nothing pinned yet: try a count on this one)
  const KEY_ICON = `<svg viewBox="-13 -8 26 16"><circle cx="-6" cy="0" r="5.6" fill="#f2cf72" stroke="#7a4e32" stroke-width="2"/><circle cx="-6" cy="0" r="1.9" fill="#6b4630"/>` +
    `<path d="M-0.5 -1.8H11V1.8H9V5H6V1.8H-0.5Z" fill="#f2cf72" stroke="#7a4e32" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
  /* ---------- the levers ---------- */
  function buildLevers() {
    const p = game.puzzle, box = $("console");
    box.innerHTML = p.levers.map((L, i) => {
      const what = L.map((t) => `${PL[p.planets[t.r]].name}${t.s === 2 ? " two notches" : t.s < 0 ? " backwards" : ""}`).join(", ");
      return `<button class="lever" data-i="${i}" aria-label="Lever ${ROMAN[i]}: turns the ${what}">${ART.lever(i, L, p.planets)}<span class="lv-count" aria-hidden="true"></span><span class="lv-key" aria-hidden="true" hidden>${KEY_ICON}</span><span class="lv-ptr" aria-hidden="true"><svg viewBox="0 0 20 16"><path d="M3 2h14L10 14Z" fill="#f2cf72" stroke="#7a4e32" stroke-width="2" stroke-linejoin="round"/></svg></span></button>`;
    }).join("");
    box.classList.toggle("done", !!game.solved);
    fitBoard();
  }
  // a tap pulls once; press and hold keeps pulling (every pull still counts), so a lever that needs eight pulls
  // isn't eight taps
  let hold = null;
  const endHold = () => { if (hold) { clearTimeout(hold.t); clearInterval(hold.iv); } };
  $("console").addEventListener("pointerdown", (ev) => {
    const b = ev.target.closest(".lever"); if (!b || b.disabled) return;
    endHold();
    const i = +b.dataset.i, h = hold = { i, n: 0, t: 0, iv: 0 };
    h.t = setTimeout(() => { h.iv = setInterval(() => { if (!game || game.solved || show) return endHold(); h.n++; pull(i); }, 320); }, 420);
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach((t) => $("console").addEventListener(t, endHold));
  $("console").addEventListener("click", (ev) => {
    const b = ev.target.closest(".lever"); if (!b) return;
    if (hold && hold.i === +b.dataset.i && hold.n) { hold = null; return; }   // the hold already pulled
    hold = null;
    pull(+b.dataset.i);
  });
  function leverEl(i) { return $("console").querySelector(`.lever[data-i="${i}"]`); }
  function point(list) {
    $("console").querySelectorAll(".lever").forEach((b) => b.classList.remove("point"));
    if (!list.length) return;
    void $("console").offsetWidth;
    list.forEach((i) => { const b = leverEl(i); if (b) b.classList.add("point"); });
  }

  /* ---------- turning ---------- */
  let anim = null;
  // glide each changed ring from its shown angle to its new one, with a click per notch passed
  function glide(changes, dur) {
    snap();
    if (!changes.length) return;
    if (reduceMotion()) dur = 80;
    const t0 = performance.now(), from = changes.map((c) => disp[c.r]);
    const ticks = [];
    changes.forEach((c) => { const n = Math.max(1, Math.round(Math.abs(c.to - disp[c.r]) / (360 / game.puzzle.n[c.r]))); for (let k = 0; k < n; k++) ticks.push({ r: c.r, at: ((k + 0.7) / n) * dur / 1000 }); });
    ticks.forEach((t) => Sfx.tick(t.r, t.at));
    const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
    const step = (now) => {
      const x = Math.min(1, (now - t0) / dur), e = ease(x);
      changes.forEach((c, k) => { disp[c.r] = from[k] + (c.to - from[k]) * e; });
      placePlanets();
      if (x < 1) anim.raf = requestAnimationFrame(step); else done();
    };
    const done = () => { if (!anim) return; changes.forEach((c) => { disp[c.r] = c.to; }); placePlanets(); const f = anim.after; anim = null; if (f) f(); };
    anim = { raf: requestAnimationFrame(step), done, after: null };
  }
  function snap() { if (anim) { cancelAnimationFrame(anim.raf); anim.done(); } }
  function moveRings(lever, times, dur) {
    return lever.map((t) => ({ r: t.r, to: disp[t.r] + (t.s * times * 360) / game.puzzle.n[t.r] }));
  }
  function pull(i) {
    if (!game || game.solved || show) return;
    const p = game.puzzle, L = p.levers[i];
    snap();
    point([]);
    game.pos = Orrery.press(game.pos, L, p.n);
    game.presses.push(i);
    const b = leverEl(i);
    if (b) { b.classList.add("pull"); setTimeout(() => b.classList.remove("pull"), 170); }
    Sfx.pull();
    const span = Math.max(...L.map((t) => Math.abs(t.s)));
    glide(moveRings(L, 1), 330 + 120 * (span - 1));
    anim && (anim.after = afterMove);
    if (!anim) afterMove();
    tip("");
    updateStatus();
    persist();
  }
  function afterMove() {
    markHomes(true);
    if (Orrery.solved(game.pos, game.puzzle.goal) && !game.solved) { record(); setTimeout(win, 380); }
  }
  function undo() {
    if (!game || game.solved || show || !game.presses.length) return;
    const p = game.puzzle, i = game.presses.pop(), L = p.levers[i];
    snap(); point([]);
    game.pos = Orrery.press(game.pos, L, p.n, -1);
    Sfx.undo();
    glide(moveRings(L, -1), 300);
    if (anim) anim.after = () => markHomes(true); else markHomes(true);
    tip(""); updateStatus(); persist();
  }
  function restart() {
    if (!game || game.solved || show || !game.presses.length) return;
    const p = game.puzzle;
    snap(); point([]);
    // each ring goes back the way it came (the presses undone, so no ring spins the long way round)
    const back = p.n.map(() => 0);
    game.presses.forEach((i) => p.levers[i].forEach((t) => { back[t.r] -= t.s; }));
    game.pos = p.start.slice(); game.presses = [];
    Sfx.undo();
    glide(back.map((b, r) => ({ r, to: disp[r] + (b * 360) / p.n[r] })).filter((c) => c.to !== disp[c.r]), 520);
    if (anim) anim.after = () => markHomes(true); else markHomes(true);
    tip("Back to the start.", 2500); updateStatus(); persist();
  }
  function hint() {
    if (!game || game.solved || show) return;
    snap();
    const best = Orrery.bestLevers(game.puzzle, game.pos, dist);
    if (!best.length) return;
    game.hints++;
    point([best[0]]);
    Sfx.hint();
    const left = dist.get(Orrery.encode(game.pos, game.puzzle.n));
    tip(`Hint: pull lever ${ROMAN[best[0]]}. ${left === 1 ? "That's the last press!" : `${left} presses to go from here.`}`, 5000);
    persist();
  }

  /* ---------- tapping a planet: which levers turn its ring ---------- */
  function svgPoint(ev) {
    const m = board.getScreenCTM(); if (!m) return null;
    const pt = board.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
    return pt.matrixTransform(m.inverse());
  }
  board.addEventListener("pointerdown", (ev) => {
    if (!game || show || game.solved) return;
    const q = svgPoint(ev); if (!q) return;
    // the nearest planet or silhouette, within a generous reach
    let best = -1, bd = Infinity;
    game.puzzle.n.forEach((n, i) => {
      [disp[i], ART.angleOf(game.puzzle.goal[i], n)].forEach((a) => { const [x, y] = posXY(i, a), d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; best = i; } });
    });
    if (best < 0 || bd > Math.max(geo.pr * 1.9, 24)) return;
    peek(best);
  });
  function peek(r) {
    const p = game.puzzle, ls = p.levers.map((L, i) => (L.some((t) => t.r === r) ? i : -1)).filter((i) => i >= 0);
    Sfx.peek();
    point(ls);
    // the ring's track glows, and gold pips mark the notches between the planet and its silhouette (counted onwards)
    const n = p.n[r], away = (((p.goal[r] - game.pos[r]) % n) + n) % n;
    let pips = "";
    for (let k = 1; k < away; k++) { const [x, y] = posXY(r, ART.angleOf((game.pos[r] + k) % n, n)); pips += `<circle class="pip" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.2" style="animation-delay:${(k * 0.06).toFixed(2)}s"/>`; }
    layers.hi.innerHTML = `<circle class="ring-hi" cx="${C}" cy="${C}" r="${geo.radii[r].toFixed(1)}"/>` + pips;
    clearTimeout(peek.t); peek.t = setTimeout(() => { if (layers.hi) layers.hi.innerHTML = ""; }, 3600);
    const names = ls.map((i) => ROMAN[i]);
    const list = names.length === 1 ? `Lever ${names[0]} turns` : `Levers ${names.slice(0, -1).join(", ")} and ${names[names.length - 1]} turn`;
    const far = away === 0 ? "It's home." : `It's ${away} notch${away === 1 ? "" : "es"} from home, going onwards.`;
    const pinned = store.notes ? pinTip(r) : "", alike = store.notes && !pinned && away ? alikeTip(r) : "";
    // a pinned planet (or the key lever): the frame goes on the one lever that matters
    if (pinned) { const at = notePin.key !== undefined ? notePin.key : notePin.lever; if (at !== undefined) point([at]); tip(pinned, 7000); }
    else if (alike) tip(`${list} the ${PL[p.planets[r]].name}. ${alike}`, 7000);
    else tip(`${list} the ${PL[p.planets[r]].name}. ${far}`, 4500);
  }

  /* ---------- show my working: the gaps on the planets, and pinned planets (the Tricks page's switch) ---------- */
  // A planet's gap is how many notches onwards it still has to go. A planet is pinned when only one lever still turns
  // it: its gap then says exactly how many more pulls that lever needs. Two planets with the same notches are pinned as
  // a pair when only one lever turns them by different amounts (every other lever keeps the difference of their gaps).
  // A lever whose pin needs no more pulls is set, and is left out when looking for the next pin. When nothing is
  // pinned, a lever already pulled counts as chosen (its pulls so far are taken as its count) and the search goes on;
  // with no pulled lever left either, the helper names a key lever: give it a count to try and the rest get pinned.
  const stepOf = (L, r) => { const t = L.find((t) => t.r === r); return t ? t.s : 0; };
  const gapOf = (r) => Orrery.mod(game.puzzle.goal[r] - game.pos[r], game.puzzle.n[r]);
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  // pulls k with k * d = want (mod n); only asked when d and n share no factor, so k is the one answer below n
  const pullsFor = (want, d, n) => { for (let k = 0; k < n; k++) if (Orrery.mod(k * d - want, n) === 0) return k; return 0; };
  // the next pin among the levers not yet set (rings and lever; k, the pulls it needs, from the gaps)
  function onePin(set) {
    const p = game.puzzle, R = p.n.length, live = p.levers.map((L, i) => i).filter((i) => !set.includes(i));
    for (let i = 0; i < R; i++) {
      const ls = live.filter((l) => stepOf(p.levers[l], i));
      if (ls.length !== 1) continue;
      const d = stepOf(p.levers[ls[0]], i);
      if (gcd(d, p.n[i]) === 1) return { rings: [i], lever: ls[0], k: pullsFor(gapOf(i), d, p.n[i]) };
    }
    for (let i = 0; i < R; i++) for (let j = i + 1; j < R; j++) {
      if (p.n[i] !== p.n[j]) continue;
      const ls = live.filter((l) => stepOf(p.levers[l], i) !== stepOf(p.levers[l], j));
      if (ls.length !== 1) continue;
      const d = stepOf(p.levers[ls[0]], i) - stepOf(p.levers[ls[0]], j);
      if (gcd(d, p.n[i]) === 1) return { rings: [i, j], lever: ls[0], k: pullsFor(gapOf(i) - gapOf(j), d, p.n[i]) };
    }
    return null;
  }
  // how many levers end up set if these are set (pins only, whatever their counts): picks the best key lever
  function reach(set) { set = set.slice(); for (let pin; (pin = onePin(set));) set.push(pin.lever); return set.length; }
  // the helper's reading of the board: { pin } (a planet or pair to show), { key } (nothing pinned: try a count on this
  // lever) or { stuck } (every lever set and the planets still not home), each with set (levers done) and chosen
  function findPin() {
    const p = game.puzzle, set = [], chosen = [];
    if (Orrery.solved(game.pos, p.goal)) return null;
    for (let guard = 0; guard <= 2 * p.levers.length; guard++) {
      const pin = onePin(set);
      if (pin) { if (pin.k) return Object.assign(pin, { set, chosen }); set.push(pin.lever); continue; }
      const live = p.levers.map((L, i) => i).filter((i) => !set.includes(i));
      if (!live.length) return { stuck: true, set, chosen };
      const pulled = live.find((i) => game.presses.includes(i));
      if (pulled !== undefined) { chosen.push(pulled); set.push(pulled); continue; }
      // the key: the lever that pins the most of the rest, preferring one a shortest way home uses (so a count of one
      // pull or more is right for it; order never matters, so any lever on a shortest way can start it)
      const onWay = Orrery.bestLevers(p, game.pos, dist);
      let key = live[0], best = -1;
      live.forEach((i) => { const r = reach(set.concat(i)) * 2 + (onWay.includes(i) ? 1 : 0); if (r > best) { best = r; key = i; } });
      return { key, set, chosen };
    }
    return null;
  }
  // a gap badge: a cream pill with the number (gold with a blue pin head when pinned); a red pill beside it gives the way
  // back when a backwards lever turns this ring and going back is shorter
  function noteBadge(gap, back, pinned) {
    const w = 25, h = 23, txt = (x, t, fill) => `<text x="${x}" y="6" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="16.5" fill="${fill}">${t}</text>`;
    let s = `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="${pinned ? "#e8b443" : "#fff4e0"}" stroke="#7a4e32" stroke-width="2.2"/>` + txt(0, gap, "#4a2f1c");
    if (back) s += `<rect x="${w / 2 - 3}" y="${-h / 2 + 2}" width="29" height="${h - 4}" rx="${(h - 4) / 2}" fill="#c4473d" stroke="#7a4e32" stroke-width="2"/>` + `<g transform="translate(${w / 2 + 11.5} 0) scale(0.85)">${txt(0, "\u2212" + back, "#fff4e0")}</g>`;
    // the pin: a royal-blue push-pin head stuck in the badge's top corner (blue, so it never reads as a red planet or pill)
    // (drawn on both top corners; placeNotes shows the one on the far side from the planet)
    const head = (x, k, side) => `<g class="pinhead pin-${side}"><path d="M${x - 7 * k} ${-h / 2 + 4}L${x - k} ${-h / 2 - 3}" stroke="#7a4e32" stroke-width="2.4" stroke-linecap="round"/>` +
      `<circle cx="${x + 0.5 * k}" cy="${-h / 2 - 5}" r="7.4" fill="#2a3679" stroke="#7a4e32" stroke-width="2"/><circle cx="${x - 1.8 * k}" cy="${-h / 2 - 7.4}" r="2.1" fill="#8f9ad8"/></g>`;
    if (pinned) s += head(w / 2, 1, "r") + head(-w / 2, -1, "l");
    return s;
  }
  let notePin = null;
  function drawNotes() {
    if (!layers.notes) return;
    notePin = null;
    if (!store.notes || !game || game.solved) { layers.notes.innerHTML = ""; return; }
    const p = game.puzzle;
    notePin = findPin();
    layers.notes.innerHTML = p.n.map((n, i) => {
      const gap = gapOf(i); if (!gap) return "";
      const backs = p.levers.some((L) => stepOf(L, i) < 0) && n - gap < gap ? n - gap : 0;
      return `<g class="note" data-r="${i}">${noteBadge(gap, backs, !!(notePin && notePin.rings && notePin.rings.includes(i)))}</g>`;
    }).join("");
    placeNotes();
  }
  // each badge rides on its planet's track just ahead of it, the way it still has to go (just behind it when the
  // silhouette is one short notch ahead, so the badge never covers it)
  function placeNotes() {
    if (!layers.notes || !layers.notes.firstChild) return;
    layers.notes.querySelectorAll(".note").forEach((g) => {
      const i = +g.dataset.r, rad = geo.radii[i], n = game.puzzle.n[i], off = geo.pr + 16;
      const tight = gapOf(i) === 1 && (2 * Math.PI * rad) / n - geo.pr < off + 13;
      const ahead = (tight ? -1 : 1) * (off / rad) * (180 / Math.PI);
      const [x, y] = posXY(i, disp[i] + ahead);
      g.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
      const [px] = posXY(i, disp[i]), right = px > x;   // the planet is to the badge's right: the pin goes on the left
      g.querySelectorAll(".pinhead").forEach((e) => { e.style.display = e.classList.contains(right ? "pin-l" : "pin-r") ? "" : "none"; });
    });
  }
  const leverList = (ls) => `Lever${ls.length > 1 ? "s" : ""} ${ls.map((i) => ROMAN[i]).join(" and ")}`;
  function pinTip(r) {
    const pin = notePin, p = game.puzzle;
    if (!pin) return "";
    if (pin.stuck) { const k = ROMAN[pin.chosen[pin.chosen.length - 1]]; return `That try came out wrong: every lever is used, but not every planet is home. Undo, and try 1 more or 1 fewer pull on the key, lever ${k}.`; }
    if (pin.key !== undefined) return `Nothing is pinned yet. Lever ${ROMAN[pin.key]} is the key: pull it a few times to try a count, and the other levers get pinned.`;
    if (!pin.rings.includes(r)) return "";
    const L = ROMAN[pin.lever], name = (i) => PL[p.planets[i]].name, pulls = `${pin.k} more pull${pin.k === 1 ? "" : "s"}`;
    const done = pin.set.filter((i) => !pin.chosen.includes(i)), tries = pin.chosen.map((i) => `lever ${ROMAN[i]} is your try (${game.presses.filter((x) => x === i).length} pulls)`);
    const parts = (done.length ? [`${leverList(done).toLowerCase()} ${done.length > 1 ? "are" : "is"} done`] : []).concat(tries);
    const set = parts.length ? `${parts.join(" and ").replace(/^./, (c) => c.toUpperCase())}, so o` : "O";
    if (pin.rings.length === 1) return `Pinned! ${set}nly lever ${L} still turns the ${name(r)}: it needs ${pulls}.`;
    const [a, b] = pin.rings;
    return `Pinned pair! ${set}nly lever ${L} changes the difference between the ${name(a)} (${gapOf(a)}) and the ${name(b)} (${gapOf(b)}): it needs ${pulls}.`;
  }

  // with the gaps showing and no pin: a lever that turns this planet and another one (same notches) the same, which
  // keeps the difference of their two gaps (trick 4 on the Tricks page)
  function alikeTip(r) {
    const p = game.puzzle;
    for (let l = 0; l < p.levers.length; l++) {
      const d = stepOf(p.levers[l], r); if (!d) continue;
      const j = p.n.findIndex((n, k) => k !== r && n === p.n[r] && stepOf(p.levers[l], k) === d && gapOf(k));
      if (j < 0) continue;
      const others = p.levers.map((L, i) => i).filter((i) => stepOf(p.levers[i], r) !== stepOf(p.levers[i], j));
      return `Lever ${ROMAN[l]} turns it and the ${PL[p.planets[j]].name} alike, so only ${leverList(others).toLowerCase()} can change the difference of their gaps (${gapOf(r)} and ${gapOf(j)}).`;
    }
    return "";
  }

  /* ---------- status ---------- */
  function updateStatus() {
    const p = game.puzzle, s = store.stats[game.key];
    drawNotes();
    $("presses").textContent = game.presses.length;
    // how many times each lever has been pulled, on a little tag by its handle (the plan made visible)
    $("console").querySelectorAll(".lever").forEach((b) => {
      const k = game.presses.filter((i) => i === +b.dataset.i).length, t = b.querySelector(".lv-count");
      if (t) { t.textContent = k ? `\u00d7${k}` : ""; t.hidden = !k; t.classList.toggle("set", !!(notePin && notePin.set && notePin.set.includes(+b.dataset.i))); }
      const key = b.querySelector(".lv-key");
      if (key) key.hidden = !(notePin && notePin.key === +b.dataset.i);
    });
    $("fewest").textContent = `Fewest ${p.best}`;
    $("chart-btn").innerHTML = `<svg viewBox="-8 -8 16 16" aria-hidden="true">${ART.star4(0, 0, 6.6, ART.COL.star, `stroke="#7a4e32" stroke-width="1.6" stroke-linejoin="round"`)}</svg><span class="ct-word">Star chart </span><b>${store.chart.length}</b>/${ART.CONSTS.length}`;
    $("undo-btn").disabled = game.solved || !game.presses.length;
    $("restart-btn").disabled = game.solved || !game.presses.length;
    $("hint-btn").disabled = game.solved;
  }
  let tipTimer = 0;
  function tip(text, ms = 0) {
    const t = $("hint-toast");
    clearTimeout(tipTimer);
    if (!text) { t.hidden = true; return; }
    t.textContent = text; t.hidden = false;
    t.classList.remove("show"); void t.offsetWidth; t.classList.add("show");
    if (ms) tipTimer = setTimeout(() => { t.hidden = true; }, ms);
  }

  // fit the dome so the header, tip line, levers and buttons all stay in view
  function fitBoard() {
    const wrap = $("board-wrap"), top = wrap.getBoundingClientRect().top + scrollY;
    const side = matchMedia("(orientation: landscape) and (max-height: 520px), (min-width: 1000px) and (min-aspect-ratio: 5/4)").matches;
    // a small phone held sideways keeps a tip row across the foot of the screen (style.css), so the dome leaves room for it
    const tipRow = side && matchMedia("(orientation: landscape) and (max-height: 520px) and (max-width: 799px)").matches;
    const below = side ? 0 : [".hint-slot", "#console", ".tools"].reduce((n, s) => { const e = document.querySelector(s); const r = e ? e.getBoundingClientRect().height : 0; return n + (r > 0 ? r + 8 : 0); }, 0);
    const pad = parseFloat(getComputedStyle($("app")).paddingBottom) || 12;
    const slot = tipRow ? document.querySelector(".hint-slot").getBoundingClientRect().height + 6 : 0;
    const h = Math.max(180, innerHeight - top - below - slot - pad - 6);
    wrap.style.setProperty("--fit-w", Math.floor(h) + "px");
    $("play-screen").style.setProperty("--fit-w", Math.floor(h) + "px");   // the sideways tip floats at the dome's foot (style.css)
  }
  addEventListener("resize", () => { fitBoard(); drawWall(); });

  /* ---------- the win show ---------- */
  // Each planet locks home with a click, the painted tracks brighten, a seam opens down the middle of the ceiling and
  // the two halves slide apart onto the real night sky: the stars come out, a constellation draws itself, a shooting
  // star crosses, and the real planets rise in a line. 1.2 s of grace, then a tap skips to the end.
  let pending = null, cardAt = 0;
  function record() {
    game.solved = true;
    const s = store.stats[game.key] || (store.stats[game.key] = { solved: 0, perfect: 0 });
    const n = game.presses.length, perfect = n <= game.puzzle.best;
    s.solved++; if (perfect) s.perfect++;
    store.made = (store.made | 0) + 1;
    // a new constellation for the star chart, until every one is found; then the sky picks one it has shown before
    const left = ART.CONSTS.filter((c) => !store.chart.includes(c.id));
    const c = left.length ? left[0] : ART.CONSTS[(store.made | 0) % ART.CONSTS.length];
    const fresh = left.length > 0;
    if (fresh) store.chart.push(c.id);
    game.sky = c.id;
    persist();
    pending = { n, perfect, sky: c, fresh };
    $("console").classList.add("done");
    updateStatus();
  }
  function stopShow() {
    if (!show) return;
    show.timers.forEach(clearTimeout);
    show.rafs.forEach(cancelAnimationFrame);
    document.removeEventListener("pointerdown", show.skip, true);
    document.removeEventListener("keydown", show.skip, true);
    if (show.chip) show.chip.remove();
    show = null;
  }
  function swallowNextClick() {
    const eat = (ev) => { ev.preventDefault(); ev.stopPropagation(); document.removeEventListener("click", eat, true); };
    document.addEventListener("click", eat, true);
    setTimeout(() => document.removeEventListener("click", eat, true), 600);
  }
  function tween(dur, fn, rafs) {
    return new Promise((ok) => {
      const t0 = performance.now();
      const f = (now) => { const x = Math.min(1, (now - t0) / dur); fn(x); if (x < 1) rafs.push(requestAnimationFrame(f)); else ok(); };
      rafs.push(requestAnimationFrame(f));
    });
  }
  const easeIO = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  // the two halves of the painted dome, cut down the middle (copies of the ceiling, each clipped to its half)
  function splitDome() {
    const d = layers.domeG; if (!d) return null;
    const make = (side) => {
      const outer = el("g", { class: "half half-" + side }, layers.dome);
      const clip = el("g", { "clip-path": `url(#oc-half-${side})` }, outer);
      const copy = d.cloneNode(true);
      copy.querySelectorAll(".lock, .home-pop, .pin").forEach((e) => e.classList.remove("lock", "home-pop", "pin"));
      clip.appendChild(copy);
      // a brass rim down the shutter's edge where it meets its partner: a gold band, a light inner line and rivets
      const E = 7.5, x0 = side === "l" ? C - E : C, inner = side === "l" ? C - E + 2.4 : C + E - 2.4, riv = side === "l" ? C - 3.6 : C + 3.6;
      el("rect", { x: x0, y: C - DOME - 2, width: E, height: 2 * DOME + 4, fill: "#e3ab3c", stroke: "#7a4e32", "stroke-width": 2 }, clip);
      el("path", { d: `M${inner} ${C - DOME}L${inner} ${C + DOME}`, stroke: "#f8dc8a", "stroke-width": 1.8 }, clip);
      for (let y = C - DOME + 30; y < C + DOME - 14; y += 48) el("circle", { cx: riv, cy: y, r: 1.9, fill: "#f8dc8a", stroke: "#7a4e32", "stroke-width": 1.1 }, clip);
      return outer;
    };
    const L = make("l"), R = make("r");
    d.remove(); layers.domeG = null;
    return { L, R };
  }
  function setOpen(h, x) {
    const dx = (DOME + 8) * x;
    h.L.setAttribute("transform", `translate(${(-dx).toFixed(1)} 0)`);
    h.R.setAttribute("transform", `translate(${dx.toFixed(1)} 0)`);
  }
  // the real sky's pieces, added as the show reaches them
  function addStars(list, animate) {
    list.forEach((s) => {
      const g = el("g", { class: "sky-star" + (animate ? " in" : "") }, layers.stars);
      g.innerHTML = s.big ? ART.star4(s.x, s.y, s.r, ART.COL.star, `stroke="#7a4e32" stroke-width="1.4" stroke-linejoin="round"`) : `<circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="${s.r.toFixed(2)}" fill="${ART.COL.star}"/>`;
      if (s.big && s.i % 3 === 0) g.firstElementChild.classList.add("twinkle");
    });
  }
  function constellation(animate) {
    const pts = (ART.CONSTS.find((c) => c.id === (game && game.sky)) || ART.CONSTS[0]).pts, d = "M" + pts.map(([x, y]) => `${x} ${y}`).join("L");
    const g = el("g", { class: "constellation" }, layers.stars);
    const len = pts.slice(1).reduce((n, [x, y], i) => n + Math.hypot(x - pts[i][0], y - pts[i][1]), 0);
    const path = el("path", { d, fill: "none", stroke: "#f2dfa8", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-dasharray": `${len.toFixed(1)}`, "stroke-dashoffset": animate ? len.toFixed(1) : 0 }, g);
    if (animate) { path.style.transition = "stroke-dashoffset 1.6s ease-in-out"; requestAnimationFrame(() => requestAnimationFrame(() => { path.setAttribute("stroke-dashoffset", "0"); path.style.strokeDashoffset = "0"; })); }
    pts.forEach(([x, y]) => { el("g", { class: "sky-star" + (animate ? " in" : "") }, g).innerHTML = ART.star4(x, y, 5.5, ART.COL.star, `stroke="#7a4e32" stroke-width="1.4" stroke-linejoin="round"`); });
  }
  function moon() {}   // (the crescent moon is one of the planets now; no second moon in the sky)
  // the real planets in a line across the lower sky, smaller than their paintings
  function realPlanets(animate, stepS) {
    const p = game.puzzle, R = p.n.length, r = R <= 2 ? 22 : R === 3 ? 20 : 18;
    p.planets.forEach((kind, i) => {
      const t = R === 1 ? 0.5 : i / (R - 1), span = R <= 2 ? 120 : 200, x = C - span / 2 + t * span, y = C + 28;
      const g = el("g", { class: "real-planet" + (animate ? " in" : "") }, layers.real);
      if (animate) g.style.animationDelay = `${(i * stepS).toFixed(2)}s`;
      g.innerHTML = ART.planet(kind, x, y, r, 1.8);
    });
  }
  function shootingStar(rafs) {
    const g = el("g", { class: "shoot" }, layers.stars);
    g.innerHTML = `<path d="M0 0L-46 -16" stroke="#f2dfa8" stroke-width="3" stroke-linecap="round"/>` + ART.star4(0, 0, 6, ART.COL.star, `stroke="#7a4e32" stroke-width="1.3"`);
    return tween(1300, (x) => {
      const e = x * x * (3 - 2 * x), X = 70 + e * 230, Y = 70 + e * 70;
      g.setAttribute("transform", `translate(${X.toFixed(1)} ${Y.toFixed(1)})`);
      g.setAttribute("opacity", (x < 0.15 ? x / 0.15 : x > 0.75 ? Math.max(0, (1 - x) / 0.25) : 1).toFixed(2));
    }, rafs).then(() => g.remove());
  }
  // the finished picture: the dome open on the real sky, stars, the constellation, the moon and the planets in a line
  function fillSky() {
    layers.stars.innerHTML = ""; layers.real.innerHTML = "";
    addStars(ART.skyStars(), false);
    constellation(false); moon(false); realPlanets(false, 0);
  }
  function finishedLook() {
    layers.dome.innerHTML = ""; layers.domeG = null;
    fillSky();
    opened = true;
    $("console").classList.add("done");
    updateStatus();
  }
  // a new puzzle after an open dome: the new painted ceiling slides shut over the sky
  function closeDome() {
    fillSky();
    drawDome(); drawNotes();   // the gaps ride in on the shutters, and are there the moment the new puzzle shows
    const h = splitDome(); if (!h) return;
    setOpen(h, 1);
    Sfx.close();
    const rafs = [];
    tween(800, (x) => setOpen(h, 1 - easeIO(x)), rafs).then(() => { if (!game || show) return; layers.stars.innerHTML = ""; layers.real.innerHTML = ""; drawDome(); drawNotes(); });
  }

  function win() {
    if (!game || !pending) return;
    const { n, perfect, sky, fresh } = pending; pending = null;
    stopShow(); Sfx.stopWin(); point([]); tip("");
    fillWinCard(n, perfect, sky, fresh);
    const toCard = () => { stopShow(); if (game && game.solved) { if (!opened) finishedLook(); showWinCard(); Sfx.chime(); Sfx.buzz("success"); } };
    if (reduceMotion()) { finishedLook(); setTimeout(toCard, 900); return; }

    const p = game.puzzle, R = p.n.length;
    // the same length at every size: more rings lock a little faster
    const lockStep = Math.min(0.45, 1.5 / R), locks = [...Array(R).keys()].map((i) => 0.25 + i * lockStep);
    const lockEnd = locks[R - 1] + 0.3, tracks = 1.95 + 0.25, seam = tracks + 0.6, split = seam + 0.5, splitEnd = split + 2.6;
    const plan = { locks, lockEnd, tracks, seam, split, splitEnd, stars: split + 0.7, shoot: splitEnd + 0.5, planets: splitEnd + 1.1, end: splitEnd + 2.9 };
    Sfx.win(plan);
    const timers = [], rafs = [], at = (s, fn) => timers.push(setTimeout(fn, s * 1000));
    locks.forEach((t, i) => at(t, () => {
      pop(i, "lock");
      const [x, y] = posXY(i, ART.angleOf(p.goal[i], p.n[i]));
      // a little brass pin above the planet: it's locked in
      const g = el("g", { class: "pin" }, layers.sil);
      g.innerHTML = ART.star8(x, y - geo.pr - 6, 5.5, "#f8dc8a").replace("/>", ` stroke="#7a4e32" stroke-width="1.3" stroke-linejoin="round"/>`);
    }));
    at(tracks, () => {
      // the painted tracks brighten, outermost first
      board.querySelectorAll(".dome .track-band").forEach((t, i) => setTimeout(() => t.setAttribute("stroke", "#f6dc93"), i * 120));
    });
    at(seam, () => {
      // a seam opens from the top of the ceiling to the bottom: a fine brown line with a brass lip on each side
      const host = layers.domeG || layers.dome, dash = { "stroke-dasharray": 2 * DOME, "stroke-dashoffset": 2 * DOME };
      const lines = [[C - 2.6, "#f8dc8a", 2], [C + 2.6, "#f8dc8a", 2], [C, "#4a2f1c", 2.4]].map(([x, c, w]) => el("path", { d: `M${x} ${C - DOME}L${x} ${C + DOME}`, stroke: c, "stroke-width": w, ...dash }, host));
      tween(450, (x) => lines.forEach((l) => l.setAttribute("stroke-dashoffset", (2 * DOME * (1 - x)).toFixed(1))), rafs);
    });
    let halves = null;
    at(split, () => {
      halves = splitDome(); if (!halves) return;
      tween((splitEnd - split) * 1000, (x) => setOpen(halves, easeIO(x)), rafs);
    });
    const stars = ART.skyStars();
    stars.forEach((s, k) => at(plan.stars + (k / stars.length) * 2.6, () => addStars([s], true)));
    at(splitEnd - 0.4, () => constellation(true));
    at(splitEnd - 0.1, () => moon(true));
    at(plan.shoot, () => shootingStar(rafs));
    at(plan.planets, () => realPlanets(true, 0.22));
    const GRACE = 1200;   // ms: taps and keys are ignored this long, then the "Tap to skip" chip shows
    const t0 = performance.now();
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; chip.hidden = true;
    document.body.appendChild(chip);
    at(GRACE / 1000, () => { chip.hidden = false; });
    at(plan.end + 0.8, toCard);
    const finish = () => { Sfx.stopWin(); finishedLook(); toCard(); };
    const skip = (ev) => {
      if (ev.type === "keydown" && !["Enter", " ", "Escape"].includes(ev.key)) return;
      if (performance.now() - t0 < GRACE) {   // the last press never skips the show, and it never reaches a button either
        if (ev.type === "pointerdown") { ev.preventDefault(); swallowNextClick(); }
        return;
      }
      ev.preventDefault(); ev.stopPropagation();
      if (ev.type === "pointerdown" || ev.key === " " || ev.key === "Enter") swallowNextClick();
      finish();
    };
    show = { timers, rafs, skip, finish, chip };
    document.addEventListener("pointerdown", skip, true);
    document.addEventListener("keydown", skip, true);
  }
  function fillWinCard(n, perfect, c, fresh) {
    const p = game.puzzle, hints = game.hints | 0;
    $("win-thumb").innerHTML = ART.thumb(p);
    $("win-info").textContent = `Solved in ${n} ${n === 1 ? "press" : "presses"}` + (hints ? ` · ${hints} ${hints === 1 ? "hint" : "hints"}` : "");
    $("win-best").textContent = perfect ? "Perfect: that's the fewest it can take!" : `The fewest it can take is ${p.best}.`;
    const all = ART.CONSTS.length;
    $("win-sky").innerHTML = "";
    if (c) $("win-sky").append(skyLine(c, fresh ? `New in your star chart: ${c.name.replace(" ", "\u00a0")} (${store.chart.length} of ${all})` : `Tonight's sky: ${c.name}. Your star chart is full!`));
  }
  // a little drawing of a constellation with its name, for the win card and the star chart
  function skyLine(c, text) {
    const p = document.createElement("p"); p.className = "win-sky";
    const pts = c.pts, xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
    const x0 = Math.min(...xs) - 8, y0 = Math.min(...ys) - 8, w = Math.max(...xs) - x0 + 8, h = Math.max(...ys) - y0 + 8;
    p.innerHTML = `<svg viewBox="${x0} ${y0} ${w} ${h}" aria-hidden="true"><rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="10" fill="${ART.COL.sky}"/>` +
      `<path d="M${pts.map((q) => q.join(" ")).join("L")}" fill="none" stroke="#f2dfa8" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>` +
      pts.map(([x, y]) => ART.star4(x, y, 7, ART.COL.star, `stroke="#7a4e32" stroke-width="1.6"`)).join("") + `</svg><span></span>`;
    p.querySelector("span").textContent = text;
    return p;
  }
  // the win card sits over the middle of the board
  function cardOverBoard() {
    const card = $("win-modal").querySelector(".win-card");
    card.style.translate = "";
    if (!card.offsetWidth) return;
    const o = card.offsetParent ? card.offsetParent.getBoundingClientRect() : { left: 0, top: 0 };
    const b = board.getBoundingClientRect(), w = card.offsetWidth, h = card.offsetHeight;
    if (!b.height || h > innerHeight - 16) return;
    const x = Math.max(8, Math.min(innerWidth - w - 8, b.left + b.width / 2 - w / 2));
    const y = Math.max(8, Math.min(innerHeight - h - 8, b.top + b.height / 2 - h / 2));
    card.style.translate = `${Math.round(x - o.left - card.offsetLeft)}px ${Math.round(y - o.top - card.offsetTop)}px`;
  }
  addEventListener("resize", cardOverBoard);
  function showWinCard() { $("win-modal").hidden = false; cardAt = performance.now(); cardOverBoard(); $("win-new-btn").focus({ preventScroll: true }); }
  function closeWinCard() { $("win-modal").hidden = true; }

  /* ---------- how to play ---------- */
  function howPicture() {
    // a worked example: a two-ring ceiling with both planets one notch short of home, and lever 1, which turns both
    // rings one notch onwards. The lever pulls, both rings turn, both planets land in their silhouettes; then it loops.
    // (Reduced motion shows the solved picture.)
    const p = { n: [6, 6], goal: [1, 4], start: [0, 3], planets: ["striped", "moon"], levers: [[{ r: 0, s: 1 }, { r: 1, s: 1 }]] };
    const g = ART.geometry(2), pr = g.pr * 1.25, still = reduceMotion(), D = "4.8s";
    const anim = (attr, values, times, extra = "") => still ? "" : `<animate attributeName="${attr}" values="${values}" keyTimes="${times}" dur="${D}" repeatCount="indefinite" ${extra}/>`;
    const spin = still ? "" : `<animateTransform attributeName="transform" type="rotate" values="0 200 200;0 200 200;60 200 200;60 200 200" keyTimes="0;0.27;0.43;1" calcMode="spline" keySplines="0 0 1 1;0.45 0 0.25 1;0 0 1 1" dur="${D}" repeatCount="indefinite"/>`;
    let s = `<g transform="translate(-200 -200)">${ART.fresco(p)}`;
    p.goal.forEach((k, i) => {
      const [x, y] = ART.at(g.radii[i], ART.angleOf(k, 6));
      s += still ? ART.silhouette(p.planets[i], x, y, pr, true)
        : `<g>${anim("opacity", "1;1;0;0;1", "0;0.43;0.44;0.93;1")}${ART.silhouette(p.planets[i], x, y, pr, false)}</g>` +
          `<g opacity="0">${anim("opacity", "0;0;1;1;0", "0;0.43;0.44;0.93;1")}${ART.silhouette(p.planets[i], x, y, pr, true)}</g>`;
    });
    // the planets ride their rings: drawn at the start notch, the ring group turns one notch (60 degrees) onwards
    p.start.forEach((k, i) => {
      const [x, y] = ART.at(g.radii[i], ART.angleOf(still ? p.goal[i] : k, 6));
      s += `<g>${anim("opacity", "0;1;1;0", "0;0.05;0.93;1")}<g>${spin}${ART.planet(p.planets[i], x, y, pr)}</g></g>`;
    });
    // a little gold ring pops round each planet as it lands
    if (!still) p.goal.forEach((k, i) => {
      const [x, y] = ART.at(g.radii[i], ART.angleOf(k, 6));
      s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${pr}" fill="none" stroke="#f8dc8a" stroke-width="4" opacity="0">` +
        anim("r", `${pr};${pr};${pr};${(pr * 2).toFixed(1)};${(pr * 2).toFixed(1)}`, "0;0.43;0.44;0.56;1") +
        anim("opacity", "0;0;1;0;0", "0;0.43;0.44;0.56;1") + `</circle>`;
    });
    s += ART.rim() + `</g>`;
    let lv = ART.lever(0, p.levers[0], p.planets).replace(`<svg viewBox="0 0 96 92" aria-hidden="true">`, "").replace("</svg>", "");
    lv = lv.replace(`<g class="lv-arm">`, `<g class="lv-arm" transform="rotate(-16 48 40)">` + (still ? "" :
      `<animateTransform attributeName="transform" type="rotate" values="-16 48 40;-16 48 40;26 48 40;26 48 40;-16 48 40;-16 48 40" keyTimes="0;0.18;0.25;0.33;0.41;1" dur="${D}" repeatCount="indefinite"/>`));
    return `<svg viewBox="-206 -206 600 412" aria-hidden="true">${s}<g transform="translate(222 -84) scale(1.75)">${lv}</g></svg>`;
  }
  $("how-pic").innerHTML = howPicture();
  const mark = (s) => `<svg viewBox="-12 -8 24 16" aria-hidden="true">${ART.turnMark(0, 0, s)}</svg>`;
  $("mk1").innerHTML = mark(1); $("mk2").innerHTML = mark(2); $("mkr").innerHTML = mark(-1);
  // a planet beside its dotted silhouette, for step 1
  $("mks").innerHTML = `<svg viewBox="-12 -13 60 26" aria-hidden="true">${ART.planet("striped", 0, 0, 10.5, 1.8)}<path d="M14.5 0h6.5M17.5 -3.6L21 0L17.5 3.6" fill="none" stroke="#7a4e32" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<circle cx="35" cy="0" r="13.4" fill="#1f2a66" stroke="#7a4e32" stroke-width="1.6"/>${ART.silhouette("striped", 35, 0, 9.6, false)}</svg>`;
  // the Tricks page's picture: a two-ring ceiling with the gaps showing. Lever 1 turns both rings, lever 2 only the
  // outer one, so the inner moon is pinned: lever 1 needs one pull, and the ringed planet's 4 leaves 3 for lever 2.
  function trickPicture() {
    const p = { n: [6, 6], goal: [3, 1], start: [5, 0], planets: ["ringed", "moon"], levers: [[{ r: 0, s: 1 }, { r: 1, s: 1 }], [{ r: 0, s: 1 }]] };
    const g = ART.geometry(2), pr = g.pr * 1.25;
    let s = `<g transform="translate(-200 -200)">${ART.fresco(p)}`;
    p.goal.forEach((k, i) => { const [x, y] = ART.at(g.radii[i], ART.angleOf(k, 6)); s += ART.silhouette(p.planets[i], x, y, pr, false); });
    p.start.forEach((k, i) => {
      const deg = ART.angleOf(k, 6), [x, y] = ART.at(g.radii[i], deg), gap = Orrery.mod(p.goal[i] - k, 6);
      const [bx, by] = ART.at(g.radii[i], deg + ((pr + 22) / g.radii[i]) * (180 / Math.PI));
      s += ART.planet(p.planets[i], x, y, pr) + `<g transform="translate(${bx.toFixed(1)} ${by.toFixed(1)}) scale(1.45)">${noteBadge(gap, 0, i === 1)}</g>`;
    });
    s += ART.rim() + `</g>`;
    const lv = (i) => ART.lever(i, p.levers[i], p.planets).replace(`<svg viewBox="0 0 96 92" aria-hidden="true">`, "").replace("</svg>", "");
    return `<svg viewBox="-206 -206 600 412" aria-hidden="true">${s}<g transform="translate(228 -196) scale(1.6)">${lv(0)}</g><g transform="translate(228 46) scale(1.6)">${lv(1)}</g></svg>`;
  }
  $("trick-pic").innerHTML = trickPicture();
  const badgeMark = (gap, pinned) => `<svg viewBox="-15 -21 30 34" aria-hidden="true">${noteBadge(gap, 0, pinned)}</svg>`;
  $("mkg").innerHTML = badgeMark(3, false); $("mkp").innerHTML = badgeMark(2, true); $("mkk").innerHTML = KEY_ICON;
  function howPage(n) { $("how-p1").hidden = n !== 1; $("how-p2").hidden = n !== 2; $("how-modal").querySelector(".card").scrollTop = 0; }
  function syncNotes() { const b = $("notes-btn"); b.setAttribute("aria-checked", String(store.notes)); b.setAttribute("aria-label", "Show gaps on the planets"); }
  syncNotes();
  // the page buttons and the switch keep the card open (a tap anywhere else closes it)
  $("how-to-tricks").onclick = (ev) => { ev.stopPropagation(); Sfx.tap(); howPage(2); };
  $("how-to-basics").onclick = (ev) => { ev.stopPropagation(); Sfx.tap(); howPage(1); };
  $("notes-btn").onclick = (ev) => { ev.stopPropagation(); store.notes = !store.notes; saveStore(); syncNotes(); Sfx.tap(); if (game) drawNotes(); };
  function openHow() { if (show) show.finish(); howPage(1); $("how-modal").hidden = false; $("how-modal").querySelector(".card").scrollTop = 0; const ex = $("how-pic").firstElementChild; if (ex && ex.setCurrentTime) ex.setCurrentTime(0); $("how-close").focus({ preventScroll: true }); }   // the worked example starts from the top
  function closeHow() { $("how-modal").hidden = true; }
  $("how-btn").onclick = openHow;
  $("how-modal").addEventListener("click", () => { $("how-modal").hidden = true; });   // a tap anywhere closes it

  /* ---------- buttons ---------- */
  function ask(text, yes) {
    $("confirm-text").textContent = text;
    $("confirm-modal").hidden = false;
    $("confirm-yes").onclick = () => { $("confirm-modal").hidden = true; yes(); };
    $("confirm-no").onclick = () => { $("confirm-modal").hidden = true; };
    $("confirm-no").focus();
  }
  $("confirm-modal").addEventListener("click", (ev) => { if (ev.target === $("confirm-modal")) $("confirm-modal").hidden = true; });
  const inProgress = () => game && !game.solved && game.presses.length > 0;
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
  $("new-btn").onclick = () => {
    if (inProgress()) ask("Start a new puzzle? This one will be lost.", () => { delete store.games[keyOf()]; newGame(); });
    else { delete store.games[keyOf()]; newGame(); }
  };
  $("win-new-btn").onclick = () => { closeWinCard(); delete store.games[keyOf()]; newGame(); };
  $("admire-btn").onclick = () => { closeWinCard(); tip("The dome is open. Tap New puzzle for another.", 4000); };
  // a tap anywhere around the win card closes it, the same as Admire it (wins.md); a tap on the card does nothing
  $("win-modal").addEventListener("click", (ev) => {
    if (ev.target !== $("win-modal") || performance.now() - cardAt < 400) return;
    $("admire-btn").click();
  });
  /* ---------- the star chart: every constellation, found ones drawn, the rest as faint dotted outlines ---------- */
  const R1 = (n) => Math.round(n * 10) / 10;
  function chartSvg(c, found, draw) {
    const pts = c.pts, xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const d = "M" + pts.map((q) => q.join(" ")).join("L");
    const len = pts.slice(1).reduce((n, [x, y], i) => n + Math.hypot(x - pts[i][0], y - pts[i][1]), 0).toFixed(1);
    const line = found ? `<path d="${d}" fill="none" stroke="#f2dfa8" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"${draw ? ` class="chart-draw" style="stroke-dasharray:${len};stroke-dashoffset:${len}"` : ""}/>` +
      pts.map(([x, y]) => ART.star4(x, y, 6, ART.COL.star, `stroke="#7a4e32" stroke-width="1.5"`)).join("")
      : `<path d="${d}" fill="none" stroke="#5d6596" stroke-width="2" stroke-dasharray="3 5" stroke-linecap="round"/>` + pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#5d6596"/>`).join("");
    // fitted to the drawing with room all round, so no star touches the tile's edge (always the tile's 160:104 shape)
    const w = Math.max(160, Math.max(...xs) - Math.min(...xs) + 44, (Math.max(...ys) - Math.min(...ys) + 40) * 160 / 104), h = w * 104 / 160;
    return `<svg viewBox="${R1(cx - w / 2)} ${R1(cy - h / 2)} ${R1(w)} ${R1(h)}" aria-hidden="true"><rect x="${R1(cx - w / 2)}" y="${R1(cy - h / 2)}" width="${R1(w)}" height="${R1(h)}" fill="${ART.COL.night}"/>${line}</svg>`;
  }
  function openChart() {
    const all = ART.CONSTS, found = all.filter((c) => store.chart.includes(c.id));
    let perfect = 0, solved = 0; for (const k in store.stats) { perfect += store.stats[k].perfect | 0; solved += store.stats[k].solved | 0; }
    $("chart-sub").textContent = `${found.length} of ${all.length} found` + (solved ? ` · ${solved} solved, ${perfect} perfect` : "");
    $("chart-grid").innerHTML = all.map((c) => { const f = store.chart.includes(c.id);
      return `<button class="chart-cell${f ? " found" : ""}" data-id="${c.id}" ${f ? "" : "disabled"} aria-label="${f ? c.name : "Not found yet"}">${chartSvg(c, f)}<span>${f ? c.name : "?"}</span></button>`; }).join("");
    $("chart-modal").hidden = false; Sfx.tap();
  }
  $("chart-btn").onclick = openChart;
  $("chart-modal").addEventListener("click", (ev) => {
    const b = ev.target.closest(".chart-cell.found");
    if (!b) { $("chart-modal").hidden = true; return; }
    const c = ART.CONSTS.find((k) => k.id === b.dataset.id);
    b.querySelector("svg").outerHTML = chartSvg(c, true, true);
    const p = b.querySelector(".chart-draw"); void p.getBoundingClientRect(); p.style.transition = "stroke-dashoffset 1.4s ease-in-out"; p.style.strokeDashoffset = "0";
    Sfx.chime();
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") {
      if (!$("chart-modal").hidden) $("chart-modal").hidden = true;
      else if (!$("confirm-modal").hidden) $("confirm-no").click();
      else if (!$("win-modal").hidden) $("admire-btn").click();
      else if (!$("how-modal").hidden) closeHow();
      return;
    }
    if (modalOpen()) return;
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z") { ev.preventDefault(); undo(); return; }
    const k = +ev.key; if (k >= 1 && game && k <= game.puzzle.levers.length && !ev.ctrlKey && !ev.metaKey) pull(k - 1);
  });
  const modalOpen = () => [...document.querySelectorAll(".modal")].some((m) => !m.hidden);
  function syncPickers() {
    const R = (sz) => Orrery.ringCount(sz, store.diff);
    document.querySelectorAll("#size-seg button").forEach((b) => { b.setAttribute("aria-checked", String(b.dataset.size === store.size)); b.textContent = `${R(b.dataset.size)} rings`; });
    document.querySelectorAll("#diff-seg button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.diff === store.diff)));
  }
  function switchTo(change) { snap(); persist(); stopShow(); Sfx.stopWin(); Object.assign(store, change); saveStore(); openCurrent(); }
  document.querySelectorAll("#size-seg button").forEach((b) => { b.onclick = () => { if (b.dataset.size !== store.size || !game) switchTo({ size: b.dataset.size }); }; });
  document.querySelectorAll("#diff-seg button").forEach((b) => { b.onclick = () => { if (b.dataset.diff !== store.diff || !game) switchTo({ diff: b.dataset.diff }); }; });
  window.addEventListener("pagehide", () => { snap(); persist(); });

  /* ---------- the wall: the inside of the observatory dome, dusk blue with small painted gold stars ---------- */
  function drawWall() {
    const w = innerWidth, h = innerHeight, svg = $("page-wall"), r = Orrery.rng(4242);
    let s = `<rect width="${w}" height="${h}" fill="#2f2a4f"/>`;
    // big soft plaster patches, then a loose scatter of gold stars and dots (never a grid)
    for (let i = 0; i < Math.ceil((w * h) / 90000) + 3; i++) {
      const x = r() * w, y = r() * h, rr = 60 + r() * 90;
      s += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${rr.toFixed(0)}" ry="${(rr * 0.7).toFixed(0)}" fill="${i % 2 ? "#332d56" : "#2b2649"}"/>`;
    }
    const n = Math.ceil((w * h) / 5200);
    for (let i = 0; i < n; i++) {
      const x = r() * w, y = r() * h, t = r();
      s += t < 0.22 ? ART.star4(x, y, 3.5 + t * 10, "#c9a55a") : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.9 + t * 1.1).toFixed(2)}" fill="#a88f5a"/>`;
    }
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.innerHTML = s;
  }
  drawWall();
  $("orn").innerHTML = ART.ornament();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitBoard);

  /* ---------- start ---------- */
  if (DEMO) {
    store.seenHow = true; store.games = {}; store.next = {};
    if (["small", "large"].includes(Q.get("size"))) store.size = Q.get("size");
    if (DIFF_NAME[Q.get("diff")]) store.diff = Q.get("diff");
    syncPickers();
    const p = Orrery.generate(sizeOf(), store.diff, +(Q.get("seed") || 4242));
    const g = freshGame(p);
    if (DEMO === "mid" || DEMO === "win" || DEMO === "solved") {
      // a few presses along a shortest way home, two presses from the end
      const way = Orrery.solution(p, p.start), go = Math.max(0, way.length - (DEMO === "mid" ? 2 : 0));
      way.slice(0, go).forEach((i) => { g.pos = Orrery.press(g.pos, p.levers[i], p.n); g.presses.push(i); });
      if (DEMO !== "mid") { g.pos = p.start.slice(); g.presses = []; }
    }
    startGame(g);
    if (DEMO === "solved" || DEMO === "win") setTimeout(() => window.__orbit.solveIt(DEMO === "solved"), 0);
  } else {
    openCurrent();
    if (!store.seenHow) { openHow(); store.seenHow = true; saveStore(); }
  }

  // test hooks (the smoke robot, the checker and the console)
  window.__orbit = {
    get game() { return game; }, get dist() { return dist; }, store, pull, undo, hint, restart, peek, findPin: () => (game ? findPin() : null), setDist(p) { if (this._p !== p) { this._p = p; dist = Orrery.distances(p); } },   // the helper simulation only
    // play a shortest way home, one press at a time (or all at once with instant)
    solveIt(instant) {
      if (!game || game.solved) return 0;
      const way = Orrery.solution(game.puzzle, game.pos, dist);
      if (!way) return 0;
      if (instant) {
        way.forEach((i) => { game.pos = Orrery.press(game.pos, game.puzzle.levers[i], game.puzzle.n); game.presses.push(i); });
        disp = game.pos.map((k, i) => ART.angleOf(k, game.puzzle.n[i])); placePlanets(); markHomes(false);
        record(); win(); if (show) show.finish();
        return 1;
      }
      way.forEach((i, k) => setTimeout(() => pull(i), k * 420));
      return 1;
    },
    demoWin() {
      if (!game || game.solved) return 0;
      // all but the last press at once, then the last one for real, so the show plays as it does in a game
      const way = Orrery.solution(game.puzzle, game.pos, dist);
      way.slice(0, -1).forEach((i) => { game.pos = Orrery.press(game.pos, game.puzzle.levers[i], game.puzzle.n); game.presses.push(i); });
      disp = game.pos.map((k, i) => ART.angleOf(k, game.puzzle.n[i])); placePlanets(); markHomes(false);
      pull(way[way.length - 1]);
      return 1;
    },
  };
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => Sfx.tap());
