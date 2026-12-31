// The game (Rainbow loop): drawing the rainbow, swiping bands and rays, undo, hints, saving, the win. Endless only
// (house rule, 2026-12-27: games that make their own puzzles have no levels): a fresh puzzle every time, by difficulty.
(() => {
  "use strict";
  const E = window.CarouselEngine, TH = window.THEME;
  const $ = (id) => document.getElementById(id);
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const O = "#7a4e32";
  const NS = "http://www.w3.org/2000/svg";
  const KEY = "merry-rounds:v2";
  const G = 50;                          // one band's width in board units
  const DIFFS = {
    // Easy teaches a newcomer (it took over from the old levels' gentle start): the smallest rainbow, 3 bands of 4,
    // at 2 or 3 swipes, and the very first puzzle of all just 1 or 2
    easy: { name: "Easy", shape: "rb3x4", lo: 2, hi: 3, first: [1, 2] },
    medium: { name: "Medium", shape: "rb3x6", lo: 4, hi: 5 },
    hard: { name: "Hard", shape: "rb4x5", lo: 6, hi: 8 },
  };
  const NAME = (c) => TH.COLOURS[c].name;

  // the working name, used everywhere from one place
  document.title = `${TH.name} · ${TH.tag}`;
  $("game-name").textContent = TH.name;
  $("game-tag").textContent = TH.tag;
  $("ornament").innerHTML = TH.ornament();
  $("r-art").innerHTML = TH.ribbonArt();
  $("favicon").href = TH.favicon;

  // ---------- saved state ----------
  const blank = () => ({ diff: "easy", games: {}, endless: {}, opts: { sound: true }, seenHelp: false });
  const isObj = (o) => o && typeof o === "object" && !Array.isArray(o);
  let S;
  try { const o = JSON.parse(localStorage.getItem(KEY)); S = Object.assign(blank(), isObj(o) ? o : {}); } catch { S = blank(); }
  S.opts = Object.assign(blank().opts, isObj(S.opts) ? S.opts : {});
  if (!Object.hasOwn(DIFFS, S.diff)) S.diff = "easy";
  // a damaged save: start those parts fresh, and drop any saved puzzle that can't be drawn
  for (const k of ["games", "endless", "bestTimes"]) if (!isObj(S[k])) S[k] = {};
  // the house clock's bests (consistency pass 2026-12-30): seconds, one per difficulty
  for (const k of Object.keys(S.bestTimes)) if (!Object.hasOwn(DIFFS, k) || !(S.bestTimes[k] > 0)) delete S.bestTimes[k];
  for (const [k, g] of Object.entries(S.games)) if (!isObj(g) || !/^rb\dx\d$/.test(g.shape) || typeof g.start !== "string" || !Array.isArray(g.hist)) delete S.games[k];
  // Easy's mint band turned blue (2026-12-30): a board saved before then gets its mint horses repainted blue, so it
  // still matches its bands (the swipes saved with it are unchanged)
  for (const g of Object.values(S.games)) if (g.shape === "rb3x4" && g.start.includes("2")) g.start = g.start.replace(/2/g, "1");
  for (const [k, e] of Object.entries(S.endless)) if (!isObj(e) || !(e.solved >= 0)) delete S.endless[k];
  // endless only now (Jaime, 2026-12-27): an old save's level progress, level boards and level stars are let go
  // quietly; its endless boards and counts stay
  {
    let old = false;
    for (const k of ["mode", "level", "stars"]) if (k in S) { delete S[k]; old = true; }
    for (const k of Object.keys(S.games)) if (!k.startsWith("E-")) { delete S.games[k]; old = true; }
    if (old) { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private browsing */ } }
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private browsing: play on without saving */ } };
  SND.set(S.opts.sound);
  ["pointerdown", "keydown"].forEach((ev) => document.addEventListener(ev, () => SND.unlock(), { once: true, capture: true }));
  if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => SND.tap());

  // ======================================================================================
  // The board: rainbow bands under a striped awning, brass rims, whole horses on poles, a cloud at each foot.
  // Used by the game and by the How to play demo.
  // ======================================================================================
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function makeBoard(svg, shapeName, startState) {
    const sh = E.shape(shapeName), R = sh.R, C = sh.C;
    const innerMid = Math.max(C * 0.98 * G / Math.PI, 1.35 * G);   // the inside band's middle, roomy enough for its horses
    const R0 = innerMid + (R - 1) * G;                               // the outside band's middle
    const outer = R0 + G / 2, inner = innerMid - G / 2, AW = 24;
    const step = Math.PI / C;
    const ang = (t) => Math.PI + (t + 0.5) * step;                  // column t, left to right over the top
    const radOf = (u) => R0 - u * G;                                 // band u, outside in
    const top = outer + AW + 26, side = outer + AW + 8;
    const cloudLow = G * 0.3 + 0.44 * ((outer - inner) / 2 + 6) + 6;   // the clouds' bottom edge (see below)
    const vb = { x: -side, y: -top, w: 2 * side, h: top + cloudLow };
    svg.setAttribute("viewBox", `${vb.x.toFixed(1)} ${vb.y.toFixed(1)} ${vb.w.toFixed(1)} ${vb.h.toFixed(1)}`);
    svg.innerHTML = "";
    // (Jaime, 2026-12-23) the bands run a little way straight down past the arch's ends, into shorter clouds, so the
    // rainbow is still grounded but no cloud covers a horse
    const LEG = G * 0.6;
    const arc = (rad) => `M${-rad} ${LEG}V0A${rad} ${rad} 0 0 1 ${rad} 0V${LEG}`;
    const P = (rad, a) => `${(rad * Math.cos(a)).toFixed(1)} ${(rad * Math.sin(a)).toFixed(1)}`;

    // the tent floor under the carousel (sand, so nothing below the arch is plain white)
    el("path", { d: `M${vb.x - 4} ${(G * 0.32).toFixed(1)}H${(vb.x + vb.w + 4).toFixed(1)}V${(vb.y + vb.h + 8).toFixed(1)}H${vb.x - 4}Z`, fill: "#f1dcbd" }, svg);
    el("path", { d: `M${vb.x - 4} ${(G * 0.32).toFixed(1)}H${(vb.x + vb.w + 4).toFixed(1)}`, stroke: O, "stroke-width": 1.6, opacity: .25 }, svg);
    // bands
    const gBands = el("g", { class: "bands" }, svg);
    const bandEls = [];
    for (let r = 0; r < R; r++) bandEls.push(el("path", { d: arc(radOf(r)), fill: "none", stroke: TH.COLOURS[sh.bands[r]].deck, "stroke-width": G, class: "band" }, gBands));
    // soft highlight for the picked band and ray (under the horses)
    const gPick = el("g", { class: "pick" }, svg);
    const gRims = el("g", {}, svg);
    // brass rims between the bands
    for (let r = 0; r <= R; r++) {
      const rad = outer - r * G, edge = r === 0 || r === R;
      el("path", { d: arc(rad), fill: "none", stroke: O, "stroke-width": edge ? 5.4 : 3.6 }, gRims);
      el("path", { d: arc(rad), fill: "none", stroke: "#f2c25a", "stroke-width": edge ? 2.2 : 1.2 }, gRims);
    }
    // the striped awning arching over the top, scalloped underneath, with a little gold finial
    const A1 = outer + 9, A2 = outer + AW + 4, n = Math.max(12, C * 2 + 2);
    for (let k = 0; k < n; k++) {
      // deeper, clearer scallops and a bolder coral (Jaime, 2026-12-30)
      const a0 = Math.PI + k * Math.PI / n, a1 = Math.PI + (k + 1) * Math.PI / n, sr = (A1 * Math.sin(Math.PI / n / 2) * 2 * 0.62).toFixed(1);
      el("path", { d: `M${P(A1, a0)}L${P(A2, a0)}A${A2} ${A2} 0 0 1 ${P(A2, a1)}L${P(A1, a1)}A${sr} ${sr} 0 0 1 ${P(A1, a0)}Z`,
        fill: k % 2 ? "#fff6e8" : "#ff7a60", stroke: O, "stroke-width": 2.6, "stroke-linejoin": "round" }, gRims);
    }
    el("circle", { cx: 0, cy: -A2 - 7, r: 7, fill: "#ffd45e", stroke: O, "stroke-width": 2 }, gRims);

    // a finished band glows: a soft light sheen along its middle (the bulbs live on the awning only)
    const gGlow = el("g", { class: "glows" }, svg);
    const glowEls = [];
    for (let r = 0; r < R; r++) glowEls.push(el("path", { d: arc(radOf(r)), class: "glow", "stroke-width": G - 10 }, gGlow));
    function bulb(x, y, r, parent) {
      const g = el("g", { class: "bulb" }, parent);
      el("circle", { cx: x, cy: y, r: r * 2, class: "halo" }, g);
      el("circle", { cx: x, cy: y, r, class: "ring" }, g);
      el("circle", { cx: x, cy: y, r, class: "b", "stroke-width": 1.4 }, g);
      return g;
    }

    // horses
    const gHorses = el("g", { class: "horses" }, svg);
    const hs = (G * 1.0) / 62;
    let horseAt = [];
    function placeHorses(state) {
      gHorses.innerHTML = "";
      horseAt = [...state].map((ch) => {
        const g = el("g", { class: "horse" }, gHorses);
        const b = el("g", { class: "hb", transform: `scale(${hs.toFixed(4)})` }, g);
        b.innerHTML = TH.horse(+ch, { w: 2.3 });
        return { c: +ch, g, b };
      });
    }
    // a cloud at each foot of the rainbow: a horse sliding off one end goes behind it and comes out of the other
    const gClouds = el("g", { class: "clouds" }, svg);
    const footX = (outer + inner) / 2, cw = (outer - inner) / 2 + 6;
    // one smooth outline per foot (no stacked circles), drawn for the right foot and mirrored for the left. The
    // dips sit under the bottom horses and the bumps rise in the gaps between them, so every horse stays in view;
    // the outermost bump rises over the awning's foot, so the rainbow sits nestled in the cloud.
    {
      const th = step / 2, cs = Math.cos(th), sn = Math.sin(th), base = G * 0.3 + 0.38 * cw;
      const hx = (rad) => rad * cs, hy = (rad) => -rad * sn;          // a bottom horse's pole point
      const pts = [];                                                  // [x, y, peak y of the bump that ends here]
      const valley = () => G * 0.42;                                  // under every bottom horse, so none is covered
      pts.push([hx(inner) - G * 0.3, base]);
      for (let u = R - 1; u >= 0; u--) {                               // inside band out to the outside band
        const rad = radOf(u), edge = rad - G / 2;
        pts.push([hx(rad), valley(rad), null]);
      }
      pts.push([hx(outer + AW / 2 + 6), Math.min(base - G * 0.3, -G * 0.05), null]);
      pts.push([side + 2, base - G * 0.2, -G * 0.28]);
      let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {   // each bump a round cubic whose top reaches its peak
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
        const py = pts[i][2] != null ? pts[i][2] : Math.min(y0, y1) - G * 0.13;   // small bumps, just under the horses
        const c = (py - (y0 + y1) / 8) / 0.75, k = (x1 - x0) * 0.08;
        d += `C${(x0 - k).toFixed(1)} ${c.toFixed(1)} ${(x1 + k).toFixed(1)} ${c.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
      }
      d += `L${(side + 2).toFixed(1)} ${base.toFixed(1)}Z`;
      for (const sx of [-1, 1]) el("path", { d, fill: "#fffdf8", stroke: O, "stroke-width": 2.4, "stroke-linejoin": "round", transform: sx < 0 ? "scale(-1 1)" : "" }, gClouds);
    }
    // the awning's bulbs, the hint arrow and the win flash sit on top of everything
    const gTopBulbs = el("g", { class: "bulbs" }, svg), awnBulbs = [];
    // two rows: the scallop points underneath, and along the top edge between them (lit in turn, round the arch)
    for (let k = 1; k < 2 * n; k++) {
      const a = Math.PI + k * Math.PI / n / 2, rad = k % 2 ? A2 : A1;
      awnBulbs.push(bulb(rad * Math.cos(a), rad * Math.sin(a), 5, gTopBulbs));
    }
    const gHint = el("g", { class: "hint-arrow" }, svg);
    const flashEl = el("rect", { x: vb.x, y: vb.y, width: vb.w, height: vb.h, class: "flash" }, svg);
    const lightBulb = (g, on, pop, col) => {
      g.classList.toggle("on", !!on);
      if (col) g.style.setProperty("--bc", col); else g.style.removeProperty("--bc");
      if (on && pop) { g.classList.remove("pop"); void g.getBBox(); g.classList.add("pop"); }
    };

    let state = startState;
    placeHorses(state);
    // a move in progress: { kind: "band", r, f } slides band r by f spots (right is +); { kind: "ray", c, g } moves ray c out by g bands
    let live = null;
    const wrap = (t, k) => ((((t + 0.5) % k) + k) % k) - 0.5;
    const fade = (t, k) => Math.min(1, (Math.min(t + 0.5, k - 0.5 - t)) / 0.4);
    function render() {
      horseAt.forEach((h, id) => {
        const p = sh.spots[id];
        let t = p.c, u = p.r, bob = 0, op = 1, rock = 0;
        if (live && live.kind === "band" && live.r === p.r && live.f) {
          t = wrap(p.c + live.f, C); op = fade(t, C);
          const sn = Math.sin(Math.PI * live.f);
          bob = reduced() ? 0 : -G * 0.12 * sn * sn * (p.c % 2 ? 1 : -0.6);   // up and down on their poles, alternately
        }
        if (live && live.kind === "ray" && live.c === p.c && live.g) { u = wrap(p.r - live.g, R); op = fade(u, R); }
        if (live && live.kind === "spin") {   // the win: every band goes round like a carousel, horses bobbing
          const f = live.f[p.r]; t = wrap(p.c + f, C); op = fade(t, C);
          const w = live.ph * 2 * Math.PI + p.c * 1.7 + p.r;
          bob = reduced() ? 0 : -G * 0.16 * Math.abs(Math.sin(w));   // a gallop: bounding up the pole
          rock = reduced() ? 0 : 10 * Math.cos(w);                  // and rocking nose-up, nose-down
        }
        // each horse leans with the arch (its pole points at the centre), so only the one at the top stands straight;
        // the bob runs up and down its own pole
        const a = ang(t), rad = radOf(u), tilt = (a - 1.5 * Math.PI) * 180 / Math.PI + rock;
        h.g.setAttribute("transform", `translate(${(rad * Math.cos(a)).toFixed(2)} ${(rad * Math.sin(a)).toFixed(2)}) rotate(${tilt.toFixed(2)}) translate(0 ${bob.toFixed(2)})`);
        h.g.style.opacity = op < 1 ? Math.max(0, op).toFixed(2) : "";
      });
    }
    function setLive(m) { live = m; render(); }
    // move the horses for real: ring = index into sh.rings, dir as in the engine
    function commit(ring, dir) {
      const ids = sh.rings[ring].ids, k = ids.length, next = horseAt.slice();
      for (let i = 0; i < k; i++) next[ids[(i + dir + k) % k]] = horseAt[ids[i]];
      horseAt = next;
      state = E.spin(sh, state, ring, dir);
      live = null; render();
    }
    function reset(st) { state = st; live = null; placeHorses(st); render(); awnBulbs.forEach((g) => lightBulb(g, false)); }
    // which bands are finished (their floor brightens)
    function refresh() {
      const done = [];
      for (let r = 0; r < R; r++) {
        const ok = sh.rings[r].ids.every((id) => state[id] === sh.target[id]);
        bandEls[r].setAttribute("stroke", ok ? TH.COLOURS[sh.bands[r]].pole : TH.COLOURS[sh.bands[r]].deck);
        glowEls[r].classList.toggle("on", ok);
        done.push(ok);
      }
      return done;
    }
    // highlight a picked horse's band and ray
    function showPick(id) {
      gPick.innerHTML = "";
      if (id == null) return;
      const p = sh.spots[id], a = ang(p.c);
      el("path", { d: arc(radOf(p.r)), fill: "none", stroke: "#ffc94d", "stroke-width": G - 14, opacity: 0.3 }, gPick);
      el("path", { d: `M${P(inner + 6, a)}L${P(outer - 6, a)}`, stroke: "#ffc94d", "stroke-width": G * 0.6, "stroke-linecap": "round", opacity: 0.4 }, gPick);
    }
    // the hint arrow: along a band, or up/down a ray
    const tube = (d) => { el("path", { d, class: "arw-o" }, gHint); el("path", { d, class: "arw-i" }, gHint); };
    const head = (x, y, ux, uy) => el("path", { d: `M${(x + ux * 14).toFixed(1)} ${(y + uy * 14).toFixed(1)}L${(x - uy * 10).toFixed(1)} ${(y + ux * 10).toFixed(1)}L${(x + uy * 10).toFixed(1)} ${(y - ux * 10).toFixed(1)}Z`, class: "arw-h" }, gHint);
    function showArrow(ring, dir) {
      gHint.innerHTML = "";
      if (ring == null) return;
      const rg = sh.rings[ring];
      if (rg.kind === "band") {
        // just inside the band's outer rim, so it doesn't hide the horses' faces
        const rad = radOf(rg.r) - G * 0.36, a0 = Math.PI * (dir > 0 ? 1.3 : 1.7), a1 = Math.PI * (dir > 0 ? 1.7 : 1.3);
        tube(`M${P(rad, a0)}A${rad} ${rad} 0 0 ${dir > 0 ? 1 : 0} ${P(rad, a1)}`);
        const t = a1 + dir * Math.PI / 2; head(rad * Math.cos(a1), rad * Math.sin(a1), Math.cos(t), Math.sin(t));
      } else {
        // beside the ray, so the horses on it stay visible
        const a = ang(rg.c) + (rg.c < C / 2 ? 1 : -1) * step * 0.5, out = dir < 0;
        const r1 = out ? inner + 4 : outer - 4, r2 = out ? outer - 4 : inner + 4;
        tube(`M${P(r1, a)}L${P(r2, a)}`);
        head(r2 * Math.cos(a), r2 * Math.sin(a), Math.cos(a) * (out ? 1 : -1), Math.sin(a) * (out ? 1 : -1));
      }
    }
    // which band and ray a board point is on (null when off the rainbow)
    function locate(x, y) {
      const rad = Math.hypot(x, y);
      if (y > G * 0.3 || rad < inner - G * 0.3 || rad > outer + G * 0.35) return null;
      let a = Math.atan2(y, x); if (a < Math.PI / 2) a += 2 * Math.PI;   // 90°..450°, so the top half is π..2π
      const r = Math.max(0, Math.min(R - 1, Math.round((R0 - rad) / G)));
      const c = Math.max(0, Math.min(C - 1, Math.round((a - Math.PI) / step - 0.5)));
      return { r, c, rad, a };
    }
    render(); refresh();
    return {
      sh, R, C, step, vb,
      get state() { return state; },
      get horseAt() { return horseAt; },
      setLive, commit, reset, render, refresh, showPick, showArrow, locate,
      awnBulbs, allBulbs: () => awnBulbs, lightBulb,
      flash() { flashEl.classList.remove("go"); void flashEl.getBBox(); flashEl.classList.add("go"); },
      bandRing: (r) => r, rayRing: (c) => R + c,
    };
  }

  // ======================================================================================
  // The game
  // ======================================================================================
  let B = null;              // the board
  let G0 = null;             // the current puzzle: { shape, start, par, hist: [[ring, steps]...], spins, done }
  let busy = false;
  const queue = [];
  let picked = null;         // the spot of the horse picked by a tap (for the arrow buttons)
  const svg = $("svg");
  // the house clock (house-clock.js): TIME and this difficulty's BEST; it pauses by itself while the tab is hidden or a
  // sheet is open, and the seconds are kept with the board (games[..].t)
  const clock = HOUSE_CLOCK.make({ el: $("clock"), onTick: (s) => { if (G0 && !G0.done) { G0.t = s; if (s % 5 === 0) save(); } } });
  addEventListener("pagehide", () => { if (G0 && !G0.done && clock.running) { G0.t = clock.sec; save(); } });

  const gameKey = () => "E-" + S.diff;
  const solvedAll = () => Object.values(S.endless).reduce((a, e) => a + (e.solved || 0), 0);
  function puzzleFor() {
    const D = DIFFS[S.diff], [lo, hi] = D.first && !solvedAll() ? D.first : [D.lo, D.hi];
    for (let seed = (Math.random() * 2 ** 31) | 0; ; seed = (seed + 7919) >>> 0) { const p = E.generate(D.shape, lo, hi, seed); if (p) return p; }
  }
  let lastDone = [];
  function load(fresh) {
    let g = !fresh && S.games[gameKey()];
    if (!g) {
      const p = puzzleFor();
      g = { shape: p.shape, start: p.start, par: p.par, hist: [], spins: 0, done: false };
      S.games[gameKey()] = g; save();
    }
    G0 = g;
    G0.t = Math.max(0, +G0.t || 0);
    clock.best = S.bestTimes[S.diff] || null;
    if (G0.done) clock.reset(G0.t); else clock.start(G0.t);
    stopShow();
    B = makeBoard(svg, G0.shape, G0.start);
    for (const [r, st] of G0.hist) for (let i = 0; i < Math.abs(st); i++) B.commit(r, Math.sign(st));
    lastDone = B.refresh();
    if (G0.done) B.allBulbs().forEach((g) => B.lightBulb(g, true));
    hintShown = false;
    pick(null);
    fit();
    $("board").classList.toggle("won", !!G0.done);
    hideRibbon(); showNext(false);
    updateStatus();
    tip();
  }

  // ---------- status ----------
  function updateStatus() {
    HOUSE_STATUS.chip($("spins"), [["Swipes", G0.spins]]);
    HOUSE_STATUS.chip($("num"), [["Solved", S.endless[S.diff] ? S.endless[S.diff].solved : 0]]);
    $("undo-btn").disabled = !G0.hist.length || G0.done;
    $("restart-btn").disabled = !G0.hist.length;
    $("hint-btn").disabled = !!G0.done;
    document.querySelectorAll(".mv").forEach((b) => { b.disabled = picked == null || !!G0.done; });
    renderPickers();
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
  })("merry-rounds:tips", "#hint.tipline");
  // feedback lines always show; the TIPS lines (tip()) are tips, for the first 3 games only
  function say(t, isTip) {
    const h = $("hint"), off = !!isTip && !firstTips.on;
    h.innerHTML = t; h.classList.toggle("tipline", !!isTip); h.style.visibility = off ? "hidden" : ""; if (!off) h.style.opacity = "";
  }
  const TIPS = [
    "Make a rainbow: every band one colour. <b>Swipe a horse outwards</b> to move its whole ray out one band.",
    "<b>Swipe along a band</b> to slide its horses round. One leaving an end comes back in at the other.",
    "Line the wrong horses up on one ray, then move the ray. <b>Undo</b> is free, and <b>Hint</b> shows a next swipe.",
    "A band's floor brightens when all its horses are the right colour.",
    "There's no score: take as many swipes as you like.",
  ];
  function tip() {
    if (G0.done) { say("A rainbow of horses! Tap <b>New</b> for another."); return; }
    const i = !solvedAll() ? 0 : 1 + (G0.start.charCodeAt(1) % 4);   // a newcomer's first puzzle: how a ray moves
    say(TIPS[i], true);
  }

  // ---------- fitting the board to the screen ----------
  function fit() {
    if (!B) return;
    const wrapEl = $("board-wrap"), w = wrapEl.clientWidth - 32, h = wrapEl.clientHeight - 36;   // room for the ring's curb
    const W = Math.max(200, Math.min(w, h * B.vb.w / B.vb.h, 960));   // iPad: up to 960 wide
    svg.style.width = Math.floor(W) + "px";
    svg.style.height = Math.floor(W * B.vb.h / B.vb.w) + "px";
  }
  new ResizeObserver(fit).observe($("board-wrap"));

  // ---------- moving ----------
  const ease = (t) => { const c = 1.2; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };   // a gentle settle at the end
  const outEase = (t) => 1 - Math.pow(1 - t, 3);
  // animate a band slide or ray move from a to b (in spots or bands)
  function tween(kind, idx, a, b, ms, fn = ease) {
    return new Promise((res) => {
      if (reduced()) ms = Math.min(ms, 90);
      const t0 = performance.now();
      const frame = (now) => {
        const t = Math.min(1, (now - t0) / ms), v = a + (b - a) * fn(t);
        B.setLive(kind === "band" ? { kind, r: idx, f: v } : { kind, c: idx, g: v });
        if (t < 1) requestAnimationFrame(frame); else res();
      };
      requestAnimationFrame(frame);
    });
  }
  // the picture of one engine move. Bands: dir +1 = slide right. Rays: dir +1 = each horse one band in, so "out" = -1.
  const moveAnim = (ring, dir) => {
    const rg = B.sh.rings[ring];
    return rg.kind === "band" ? ["band", rg.r, dir] : ["ray", rg.c, -dir];
  };
  function request(ring, dir) {
    if (!G0 || G0.done) return;
    queue.push([ring, dir]);
    if (!busy) pump();
  }
  async function pump() {
    busy = true;
    while (queue.length && !G0.done) {
      const [ring, dir] = queue.shift();
      clearHint();
      const [kind, idx, sgn] = moveAnim(ring, dir);
      SND.spin(progress());
      await tween(kind, idx, 0, sgn, queue.length ? 170 : 330);
      B.commit(ring, dir);
      record(ring, dir);
      afterMove();
    }
    queue.length = 0;
    busy = false;
  }
  // one swipe is one undo step and counts as one move, however far it went (sliding a band two spots is one swipe)
  function record(ring, steps) {
    const k = B.sh.rings[ring].ids.length;
    steps = ((steps % k) + k) % k; if (steps > k / 2) steps -= k;
    if (!steps) return;
    G0.hist.push([ring, steps]);
    G0.spins += 1;
  }
  const progress = () => { const t = B.sh.spots.length, s = E.score(B.sh, B.state); return Math.max(0, Math.min(1, (s - t / 2) / (t / 2))); };
  function afterMove() {
    const done = B.refresh();
    if (done.some((d, i) => d && !lastDone[i]) && B.state !== B.sh.target) SND.chime();
    lastDone = done;
    if (B.state === B.sh.target) win();
    else if (picked != null) B.showPick(picked);
    save(); updateStatus();
  }

  // ---------- swiping: along a band, or in and out along a ray ----------
  let drag = null;
  function toBoard(e) {
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  }
  svg.addEventListener("pointerdown", (e) => {
    // a swipe we think is still going, but this is the same pointer pressing again or the only finger on the glass:
    // the phone never told us the last finger lifted, so finish that swipe first
    if (drag && (e.pointerId === drag.id || (e.pointerType !== "mouse" && e.isPrimary))) dropStale();
    if (!G0 || G0.done || busy || drag) return;
    const p = toBoard(e), at = B.locate(p.x, p.y);
    if (!at) return;
    drag = { id: e.pointerId, p0: p, x0: e.clientX, y0: e.clientY, at, kind: null, v: 0, lastStep: 0 };
    svg.setPointerCapture(e.pointerId);
  });
  svg.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const p = toBoard(e);
    if (!drag.kind) {
      if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 9) return;
      // round the band (across the ray) or along the ray (in and out)?
      const ux = Math.cos(drag.at.a), uy = Math.sin(drag.at.a), mx = p.x - drag.p0.x, my = p.y - drag.p0.y;
      const radial = mx * ux + my * uy, across = -mx * uy + my * ux;
      drag.kind = Math.abs(radial) > Math.abs(across) * 1.05 ? "ray" : "band";
      clearHint();
    }
    if (drag.kind === "band") {
      let a = Math.atan2(p.y, p.x); if (a < Math.PI / 2) a += 2 * Math.PI;
      drag.v = Math.max(-B.C, Math.min(B.C, (a - drag.at.a) / B.step));
      B.setLive({ kind: "band", r: drag.at.r, f: drag.v });
    } else {
      drag.v = Math.max(-B.R, Math.min(B.R, (Math.hypot(p.x, p.y) - drag.at.rad) / G));
      B.setLive({ kind: "ray", c: drag.at.c, g: drag.v });
    }
    const st = Math.round(drag.v);
    if (st !== drag.lastStep) { SND.spin(progress()); drag.lastStep = st; }
  });
  async function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    if (!d.kind) {   // a tap: pick this horse for the arrow buttons
      const id = d.at.r * B.C + d.at.c;
      pick(picked === id ? null : id);
      return;
    }
    const steps = Math.round(d.v);
    busy = true;
    await tween(d.kind, d.kind === "band" ? d.at.r : d.at.c, d.v, steps, 170, outEase);
    const ring = d.kind === "band" ? B.bandRing(d.at.r) : B.rayRing(d.at.c);
    const dir1 = d.kind === "band" ? 1 : -1;            // engine direction of one step of the swipe
    const k = B.sh.rings[ring].ids.length;
    let net = ((steps % k) + k) % k; if (net > k / 2) net -= k;
    if (!net) B.setLive(null);
    for (let i = 0; i < Math.abs(net); i++) B.commit(ring, Math.sign(net) * dir1);
    if (net) { clearHint(); record(ring, net * dir1); afterMove(); }
    busy = false;
    if (queue.length) pump();
  }
  svg.addEventListener("pointerup", endDrag);
  svg.addEventListener("pointercancel", endDrag);
  function dropStale() {
    if (!drag) return;
    if (!drag.kind) drag = null; else endDrag({ pointerId: drag.id });   // a swipe under way settles to the nearest step, as on a normal lift
  }
  // safety net: some phones (in the app) now and then never say the finger lifted, and the swipe stayed "held", so the
  // carousel stopped answering. With no finger on the glass nothing is held, and nothing stays held in the background.
  window.addEventListener("touchend", (e) => { if (e.touches.length === 0) setTimeout(dropStale, 0); });
  window.addEventListener("touchcancel", (e) => { if (e.touches.length === 0) dropStale(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) dropStale(); });
  window.addEventListener("pagehide", () => dropStale());
  window.addEventListener("blur", () => dropStale());

  // ---------- or tap a horse, then the arrow buttons (or the arrow keys) ----------
  function pick(id) {
    picked = id;
    if (B) B.showPick(id);
    document.querySelectorAll(".mv").forEach((b) => { b.disabled = id == null || !G0 || !!G0.done; });
    if (id != null && B && !hintShown) {
      const p = B.sh.spots[id];
      say(`Picked a horse on the <b>${NAME(B.sh.bands[p.r])}</b> band. Use the arrows to move its band or its ray.`);
    }
  }
  function arrowMove(kind, dir) {
    if (picked == null) { say("Tap a horse first, or just swipe the rainbow."); return; }
    const p = B.sh.spots[picked];
    if (kind === "band") request(B.bandRing(p.r), dir);
    else request(B.rayRing(p.c), -dir);               // dir +1 = out
    // the picked horse travels with the move, so keep it picked
    if (kind === "band") picked = p.r * B.C + (((p.c + dir) % B.C) + B.C) % B.C;
    else picked = ((((p.r - dir) % B.R) + B.R) % B.R) * B.C + p.c;
  }
  $("mv-left").addEventListener("click", () => arrowMove("band", -1));
  $("mv-right").addEventListener("click", () => arrowMove("band", 1));
  $("mv-out").addEventListener("click", () => arrowMove("ray", 1));
  $("mv-in").addEventListener("click", () => arrowMove("ray", -1));
  document.addEventListener("keydown", (e) => {
    if (document.querySelector("dialog[open]") || !B || G0.done) return;
    const k = { ArrowLeft: ["band", -1], ArrowRight: ["band", 1], ArrowUp: ["ray", 1], ArrowDown: ["ray", -1] }[e.key];
    if (k) { if (picked == null) pick(0); arrowMove(k[0], k[1]); e.preventDefault(); }
    else if (e.key === "z" || e.key === "Backspace") undo();
  });

  // ---------- undo, restart, hint ----------
  async function undo() {
    if (busy || !G0.hist.length || G0.done) return;
    const [ring, st] = G0.hist.pop();
    G0.spins -= 1;
    busy = true; clearHint(); SND.tick();
    const dir = -Math.sign(st);
    for (let i = 0; i < Math.abs(st); i++) {
      const [kind, idx, sgn] = moveAnim(ring, dir);
      await tween(kind, idx, 0, sgn, Math.abs(st) > 1 ? 140 : 240, outEase);
      B.commit(ring, dir);
    }
    lastDone = B.refresh(); save(); updateStatus();
    if (picked != null) B.showPick(picked);
    busy = false;
  }
  function restart() {
    if (busy || !G0.hist.length) return;
    if (G0.done) { G0.t = 0; clock.start(0); }   // a finished one played again: the clock starts afresh (otherwise it carries on)
    G0.hist = []; G0.spins = 0; G0.done = false;
    SND.tick();
    stopShow(); B.reset(G0.start); lastDone = B.refresh(); clearHint(); hideRibbon(); pick(null);
    $("board").classList.remove("won");
    save(); updateStatus(); tip();
  }
  $("undo-btn").addEventListener("click", undo);
  $("restart-btn").addEventListener("click", restart);

  // The hint is the first move of a shortest answer from here (two-way search, where a move is one band
  // slide or one ray step). If you've wandered too far for that, it looks a few moves ahead for the
  // quickest way back onto a known route (the way you came, then the puzzle's own shortest answer).
  function hintMove() {
    const sh = B.sh, here = B.state;
    const exact = E.solve(sh, here, 100000, 14);
    if (exact) return exact[0];
    if (!G0.sol) G0.sol = E.solve(sh, G0.start, 600000, G0.par) || [];
    const route = new Map();
    let s = G0.start;
    route.set(s, G0.sol.length);
    G0.sol.forEach((m, i) => { s = E.spin(sh, s, m[0], m[1]); const left = G0.sol.length - i - 1; if (!route.has(s) || route.get(s) > left) route.set(s, left); });
    const steps = [];
    for (const [r, st] of G0.hist) steps.push([r, st]);
    let b = G0.start; const boards = [b];
    for (const m of steps) { b = E.spin(sh, b, m[0], m[1]); boards.push(b); }
    for (let i = boards.length - 1; i >= 0; i--) {
      const cost = (boards.length - 1 - i) + G0.sol.length;
      if (!route.has(boards[i]) || route.get(boards[i]) > cost) route.set(boards[i], cost);
    }
    const moves = E.allMoves(sh);
    let best = null, bestCost = Infinity;
    const seen = new Map([[here, null]]);
    let front = [here];
    const maxD = moves.length > 12 ? 3 : 4;   // rainbows have many moves (a band can slide two spots in one swipe)
    for (let depth = 1; depth <= maxD && front.length; depth++) {
      const next = [];
      for (const st of front) for (const m of moves) {
        const t = E.spin(sh, st, m[0], m[1]);
        if (seen.has(t)) continue;
        seen.set(t, seen.get(st) || m);
        if (route.has(t) && depth + route.get(t) < bestCost) { bestCost = depth + route.get(t); best = seen.get(t); }
        next.push(t);
      }
      front = next;
    }
    if (!best && steps.length) { const m = steps[steps.length - 1]; best = [m[0], -m[1]]; }
    return best;
  }
  let hintShown = false;
  function clearHint() {
    if (!hintShown || !B) return;
    hintShown = false;
    B.showArrow(null);
    if (G0 && !G0.done) say("Keep going! <b>Hint</b> again any time.");
  }
  $("hint-btn").addEventListener("click", () => {
    if (!G0 || G0.done || busy) return;
    const m = hintMove();
    if (!m) return;
    hintShown = true;
    B.showArrow(m[0], m[1]);
    SND.hint();
    const rg = B.sh.rings[m[0]];
    // pick a horse on that band or ray, so the arrow buttons do the hint too
    if (rg.kind === "band") {
      pick(rg.r * B.C + (picked != null && B.sh.spots[picked].r === rg.r ? B.sh.spots[picked].c : Math.floor(B.C / 2)));
      say(`Try sliding the <b>${NAME(B.sh.bands[rg.r])}</b> band ${Math.abs(m[1]) > 1 ? "two spots" : "one spot"} to the <b>${m[1] > 0 ? "right" : "left"}</b>.`);
    } else {
      pick((picked != null && B.sh.spots[picked].c === rg.c ? B.sh.spots[picked].r : 0) * B.C + rg.c);
      say(`Follow the arrow: move <b>that ray</b> ${Math.abs(m[1]) > 1 ? "two bands" : "one band"} <b>${m[1] < 0 ? "out" : "in"}</b>.`);
    }
  });

  // ---------- the win ----------
  // no stars or fewest-swipes target (2026-12-30, Jaime: more fun to just play and experiment): a plain done check.
  // The save's endless.three count (old three-star wins) is kept as it was, unread.
  function win() {
    G0.done = true;
    const prevBest = S.bestTimes[S.diff] > 0 ? S.bestTimes[S.diff] : null;   // for the ribbon's New best time! line
    G0.t = clock.stop();
    if (G0.t > 0 && !(S.bestTimes[S.diff] <= G0.t)) S.bestTimes[S.diff] = G0.t;
    clock.best = S.bestTimes[S.diff] || null;
    pick(null);
    const e = S.endless[S.diff] || (S.endless[S.diff] = { solved: 0, three: 0 }); e.solved++;
    firstTips.done(G0.start);
    $("board").classList.add("won");
    say("A rainbow of horses! Tap <b>Next</b> for another.");
    show();
    $("r-sub").innerHTML = `${G0.spins} swipe${G0.spins === 1 ? "" : "s"}`;
    HOUSE_CLOCK.bestLine($("win-best-t"), G0.t, prevBest);
  }
  // ---------- the circus FX layer: spotlights, confetti cannons and star fireworks, drawn flat on a canvas ----------
  const FX = (() => {
    const cv = document.createElement("canvas");
    cv.className = "fx"; cv.setAttribute("aria-hidden", "true");
    document.body.appendChild(cv);
    const cx = cv.getContext("2d");
    const COLS = ["#ff9f8a", "#ffd45e", "#8fdc9a", "#8fc6f0", "#fffaf3", "#e8705a"];
    let W = 0, H = 0, raf = 0, last = 0, parts = [], beams = null, dim = 0, dimTo = 0;
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    function size() {
      const d = Math.min(2, window.devicePixelRatio || 1);
      W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
    }
    function star(x, y, r, rot) {
      cx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = rot + i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * 0.48 : r;
        cx.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a));
      }
      cx.closePath();
    }
    function tick(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      cx.clearRect(0, 0, W, H);
      dim += (dimTo - dim) * Math.min(1, dt * 6);
      if (dim > 0.01) { cx.fillStyle = `rgba(58,32,22,${dim.toFixed(3)})`; cx.fillRect(0, 0, W, H); }
      if (beams) {   // two spotlights from the top corners sweeping back and forth across the board
        const t = (now - beams.t0) / 1000, k = Math.min(1, t * 3) * beams.a;
        beams.a += (beams.to - beams.a) * Math.min(1, dt * 4);
        // two from each top corner: warm white, then (once the band strikes up) pink and blue as well
        const BEAMS = [[0, 0, "255,246,205"], [1, 2.4, "255,246,205"], [0, 4.1, "255,190,170"], [1, 1.2, "170,215,255"]];
        BEAMS.slice(0, beams.n).forEach(([side, ph, rgb], j) => {
          const ox = side ? W + 30 : -30, oy = -40;
          const sw = Math.sin(t * (2.1 + j * 0.35) + ph) * 0.5 + 0.5;
          const tx = beams.x0 + sw * (beams.x1 - beams.x0), ty = beams.y + (j > 1 ? beams.h * 0.25 : 0);
          const ang = Math.atan2(ty - oy, tx - ox), len = Math.hypot(tx - ox, ty - oy);
          for (const [half, al] of [[0.16, 0.3], [0.07, 0.35]]) {   // a wide soft beam and a bright core (flat, no blur)
            cx.fillStyle = `rgba(${rgb},${(al * k).toFixed(3)})`;
            cx.beginPath(); cx.moveTo(ox, oy);
            cx.lineTo(ox + len * Math.cos(ang - half), oy + len * Math.sin(ang - half));
            cx.lineTo(ox + len * Math.cos(ang + half), oy + len * Math.sin(ang + half)); cx.closePath(); cx.fill();
            cx.beginPath(); cx.ellipse(tx, ty, len * Math.tan(half), len * Math.tan(half) * 0.55, 0, 0, 2 * Math.PI); cx.fill();
          }
        });
      }
      parts = parts.filter((p) => (p.life -= dt) > 0);
      for (const p of parts) {
        p.vx *= 1 - p.drag * dt; p.vy = p.vy * (1 - p.drag * dt) + p.g * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.ph += dt * p.vf;
        cx.globalAlpha = Math.min(1, p.life / 0.4);
        if (p.kind === "glow") {   // a flat disc of light that swells and fades
          const f = 1 - p.life / p.max, r = p.r0 + f * p.r1;
          cx.globalAlpha = 0.5 * (1 - f); cx.fillStyle = p.col; cx.beginPath(); cx.arc(p.x, p.y, r, 0, 2 * Math.PI); cx.fill();
          cx.globalAlpha = 0.6 * (1 - f); cx.beginPath(); cx.arc(p.x, p.y, r * 0.5, 0, 2 * Math.PI); cx.fill();
        } else if (p.kind === "spark") {   // a twinkling four-point sparkle
          const r = p.r * (0.6 + 0.4 * Math.abs(Math.sin(p.ph)));
          cx.fillStyle = p.col; cx.beginPath();
          cx.moveTo(p.x, p.y - r); cx.quadraticCurveTo(p.x, p.y, p.x + r, p.y); cx.quadraticCurveTo(p.x, p.y, p.x, p.y + r);
          cx.quadraticCurveTo(p.x, p.y, p.x - r, p.y); cx.quadraticCurveTo(p.x, p.y, p.x, p.y - r); cx.fill();
        } else if (p.kind === "ring") {
          const r = p.r0 + (1 - p.life / p.max) * p.r1;
          cx.strokeStyle = p.col; cx.lineWidth = 3; cx.beginPath(); cx.arc(p.x, p.y, r, 0, 2 * Math.PI); cx.stroke();
        } else if (p.kind === "star") {
          star(p.x, p.y, p.r, p.rot); cx.fillStyle = p.col; cx.fill();
          cx.strokeStyle = O; cx.lineWidth = 1.3; cx.lineJoin = "round"; cx.stroke();
        } else if (p.kind === "ticket") {   // an admit-one stub: notched ends, a perforation line, a star
          cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(p.ph)));
          const w = 9, h = 5.5;
          cx.beginPath(); cx.moveTo(-w, -h); cx.lineTo(w, -h); cx.arc(w, 0, 2.2, -Math.PI / 2, Math.PI / 2, true);
          cx.lineTo(w, h); cx.lineTo(-w, h); cx.arc(-w, 0, 2.2, Math.PI / 2, -Math.PI / 2, true); cx.closePath();
          cx.fillStyle = p.col; cx.fill(); cx.strokeStyle = O; cx.lineWidth = 1.2; cx.lineJoin = "round"; cx.stroke();
          cx.setLineDash([1.6, 1.6]); cx.beginPath(); cx.moveTo(w - 5, -h + 1); cx.lineTo(w - 5, h - 1); cx.stroke(); cx.setLineDash([]);
          star(-2, 0, 2.6, 0); cx.fillStyle = "#fffaf3"; cx.fill();
          cx.restore();
        } else if (p.kind === "popcorn") {   // a puffy kernel: one smooth bumpy outline, a golden heart
          cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot);
          cx.beginPath(); cx.moveTo(-5, 3);
          cx.bezierCurveTo(-9, 2, -8, -4, -4, -4); cx.bezierCurveTo(-3, -8, 3, -8, 3.5, -4);
          cx.bezierCurveTo(8, -4.5, 8.5, 2, 5, 3.5); cx.bezierCurveTo(4, 7, -3.5, 7, -5, 3); cx.closePath();
          cx.fillStyle = "#fff8e6"; cx.fill(); cx.strokeStyle = O; cx.lineWidth = 1.2; cx.lineJoin = "round"; cx.stroke();
          cx.fillStyle = "#ffd45e"; cx.beginPath(); cx.arc(0.5, 2.6, 1.8, 0, 2 * Math.PI); cx.fill();
          cx.restore();
        } else if (p.kind === "streamer") {
          cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot);
          cx.strokeStyle = p.col; cx.lineWidth = 3.4; cx.lineCap = "round"; cx.beginPath();
          for (let i = 0; i <= 8; i++) cx.lineTo(Math.sin(p.ph + i * 0.9) * 5, i * 3.2);
          cx.stroke(); cx.restore();
        } else {
          cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.scale(1, Math.cos(p.ph));
          cx.fillStyle = p.col; cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); cx.restore();
        }
      }
      cx.globalAlpha = 1;
      if (parts.length || beams || dim > 0.01 || dimTo > 0) raf = requestAnimationFrame(tick); else { raf = 0; cx.clearRect(0, 0, W, H); }
    }
    function run() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
    const P = (o) => parts.push(Object.assign({ vx: 0, vy: 0, g: 0, drag: 0, rot: 0, vr: 0, ph: 0, vf: 0 }, o, { max: o.life }));
    return {
      // a cannon at a bottom corner of the board: confetti and streamers up and across
      cannon(x, y, dir, n = 110) {
        P({ kind: "glow", x, y, r0: 8, r1: 70, col: "#fff3b0", life: 0.5 });
        P({ kind: "ring", x, y, r0: 6, r1: 55, col: "#fffaf3", life: 0.35 });
        for (let i = 0; i < n; i++) {
          const a = -Math.PI / 2 + dir * (0.25 + Math.random() * 0.55), v = 520 + Math.random() * 520;
          const q = Math.random();   // mostly confetti, with streamers, ticket stubs and popcorn mixed in
          const kind = q < 0.2 ? "streamer" : q < 0.3 ? "ticket" : q < 0.42 ? "popcorn" : "bit";
          P({ kind, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 620, drag: 1.6,
            rot: Math.random() * 6, vr: (Math.random() - 0.5) * 9, vf: 6 + Math.random() * 10, w: 6 + Math.random() * 5, h: 4 + Math.random() * 3,
            col: kind === "ticket" ? pick(["#ff9f8a", "#ffd45e", "#8fc6f0", "#8fdc9a"]) : pick(COLS), life: 2.6 + Math.random() * 1.2 });
        }
        run();
      },
      // a firework of little stars
      burst(x, y, n = 26, col) {
        P({ kind: "glow", x, y, r0: 10, r1: 120, col: "#fff3b0", life: 0.7 });
        P({ kind: "ring", x, y, r0: 4, r1: 110, col: col || "#ffd45e", life: 0.45 });
        for (let i = 0; i < 10; i++) {
          const a = Math.random() * 2 * Math.PI, v = 60 + Math.random() * 160;
          P({ kind: "spark", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 120, drag: 2, r: 7 + Math.random() * 6, vf: 14, col: "#fffbe6", life: 0.9 + Math.random() * 0.6 });
        }
        for (let i = 0; i < n; i++) {
          const a = (i / n) * 2 * Math.PI + Math.random() * 0.2, v = 220 + Math.random() * 170;
          P({ kind: "star", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 260, drag: 1.8, r: 5 + Math.random() * 4,
            rot: Math.random() * 6, vr: (Math.random() - 0.5) * 6, col: col && Math.random() < 0.6 ? col : pick(COLS), life: 1.3 + Math.random() * 0.5 });
        }
        run();
      },
      spots(box) { beams = { t0: performance.now(), x0: box.left + box.width * 0.1, x1: box.right - box.width * 0.1, y: box.top + box.height * 0.42, h: box.height, a: 0, to: 1, n: 2 }; run(); },
      moreSpots() { if (beams) beams.n = 4; },
      // confetti raining down over the whole screen
      rain(n = 160) {
        for (let i = 0; i < n; i++) {
          const streamer = Math.random() < 0.2;
          P({ kind: streamer ? "streamer" : "bit", x: Math.random() * W, y: -20 - Math.random() * H * 0.5, vx: (Math.random() - 0.5) * 60, vy: 60 + Math.random() * 120,
            g: 90, drag: 0.6, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 6, vf: 5 + Math.random() * 8, w: 7 + Math.random() * 5, h: 4 + Math.random() * 3,
            col: pick(COLS), life: 3.2 + Math.random() * 1.2 });
        }
        run();
      },
      // a sparkle twinkling in place (the bulbs' extra shine)
      twinkle(x, y) { P({ kind: "spark", x, y, r: 9 + Math.random() * 5, vf: 16, col: "#fffbe6", life: 0.45 }); run(); },
      spotsOff() { if (beams) beams.to = 0; setTimeout(() => { beams = null; }, 600); },
      dim(v) { dimTo = v; run(); },
      stop() { parts = []; beams = null; dim = dimTo = 0; },
      size,
    };
  })();
  FX.size(); addEventListener("resize", FX.size);

  // The win show: the big top. The lights go down and a drumroll swells while two spotlights sweep the carousel and
  // the awning bulbs race round the arch; BANG, a crash and a brass fanfare, the lights come up, confetti cannons
  // fire from both sides. Then the whole carousel gallops a full lap to the waltz with the bulbs going wild in every
  // colour, and on the final chord everything lights gold, the board flashes, star fireworks burst over the big top
  // and the horses hop. A tap on the board skips to the card.
  let showTimers = [], showRaf = 0;
  const later = (ms, f) => showTimers.push(setTimeout(f, ms));
  // tap to skip (wins.md): nothing skips for the first 1.2 s, then a small "Tap to skip" chip shows
  const GRACE = 1200;
  let showT0 = 0, skipChip = null;
  function stopShow() {
    if (skipChip) { skipChip.remove(); skipChip = null; }
    showTimers.forEach(clearTimeout); showTimers = [];
    cancelAnimationFrame(showRaf); showRaf = 0;
    FX.stop();
    $("board").classList.remove("showing", "thump");
  }
  const BULB_COLS = ["#ff9f8a", "#ffd23f", "#8fdc9a", "#8fc6f0", "#fffaf3"];
  function show() {
    stopShow();
    const b = B, all = b.allBulbs(), awn = b.awnBulbs, board = $("board");
    if (reduced()) { all.forEach((g) => b.lightBulb(g, true)); SND.win(0.2); later(700, showRibbon); return; }
    board.classList.add("showing");
    showT0 = performance.now();
    skipChip = document.createElement("div"); skipChip.className = "skip-chip"; skipChip.textContent = "Tap to skip"; skipChip.hidden = true; document.body.appendChild(skipChip);
    later(GRACE, () => { if (skipChip) skipChip.hidden = false; });
    const box = () => board.getBoundingClientRect();
    // 1. lights down, drumroll, spotlights, the bulbs race round the arch (faster and faster)
    const ROLL = 1100;
    SND.fanfare(0, ROLL / 1000);
    FX.dim(0.34); FX.spots(box());
    awn.forEach((g, i) => { const k = i / awn.length; later(80 + ROLL * 0.9 * Math.sqrt(k), () => b.lightBulb(g, true, true)); });
    // 2. BANG: lights up, flash, cannons from both sides, a first firework
    later(ROLL, () => {
      FX.dim(0); b.flash();
      const r = box();
      FX.cannon(r.left + 6, r.bottom - 6, 1); FX.cannon(r.right - 6, r.bottom - 6, -1);
      FX.burst(r.left + r.width / 2, r.top + r.height * 0.12, 28, "#ffd45e");
      FX.burst(r.left + r.width * 0.2, r.top + r.height * 0.3, 18, "#ff9f8a"); FX.burst(r.left + r.width * 0.8, r.top + r.height * 0.3, 18, "#8fc6f0");
      all.forEach((g) => b.lightBulb(g, true, true));
    });
    // 3. the gallop: every band goes a full lap (alternate ways) to the brass-band waltz
    const T0 = ROLL + 450, BEAT = SND.BEAT * 1000, SPIN = 12 * BEAT;
    later(T0, () => {
      SND.waltz(0, SND.BEAT); FX.moreSpots();
      const t0 = performance.now(), dirs = Array.from({ length: b.R }, (_, r) => (r % 2 ? -1 : 1));
      const frame = (now) => {
        const t = Math.min(1, (now - t0) / SPIN), e = t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t);
        b.setLive({ kind: "spin", f: dirs.map((d) => d * b.C * e), ph: (now - t0) / (BEAT * 1.5) });
        if (t < 1) showRaf = requestAnimationFrame(frame); else b.setLive(null);
      };
      showRaf = requestAnimationFrame(frame);
    });
    // the bulbs go wild: every beat a new scatter of colours; the board thumps on each "oom"
    for (let k = 0; k < 12; k++) later(T0 + k * BEAT, () => {
      all.forEach((g) => b.lightBulb(g, Math.random() < 0.65, false, BULB_COLS[Math.floor(Math.random() * BULB_COLS.length)]));
      if (k % 3 === 0) { board.classList.remove("thump"); void board.offsetWidth; board.classList.add("thump"); }
      // a few bulbs throw off a sparkle each beat
      for (let j = 0; j < 4; j++) { const g = all[Math.floor(Math.random() * all.length)], q = g.getBoundingClientRect(); FX.twinkle(q.left + q.width / 2, q.top + q.height / 2); }
    });
    // a volley every bar
    for (const k of [3, 6, 9]) later(T0 + k * BEAT, () => { const r = box(); FX.cannon(r.left + 6, r.bottom - 6, 1, 60); FX.cannon(r.right - 6, r.bottom - 6, -1, 60); });
    // 4. the final chord: all gold, a flash, star fireworks over the big top, the horses hop
    later(T0 + SPIN, () => {
      all.forEach((g) => b.lightBulb(g, true, true));
      b.flash(); FX.spotsOff();
      const r = box();
      FX.rain(180); FX.cannon(r.left + 6, r.bottom - 6, 1, 90); FX.cannon(r.right - 6, r.bottom - 6, -1, 90);
      [[0.5, 0.05, "#ffd45e"], [0.2, 0.2, "#ff9f8a"], [0.8, 0.2, "#8fc6f0"], [0.35, -0.08, "#8fdc9a"], [0.65, -0.08, "#ffd45e"],
        [0.1, -0.15, "#8fdc9a"], [0.9, -0.15, "#ff9f8a"], [0.5, -0.25, "#8fc6f0"], [0.3, 0.3, "#ffd45e"], [0.7, 0.3, "#8fdc9a"]]
        .forEach(([fx, fy, c], i) => later(i * 140, () => FX.burst(r.left + r.width * fx, r.top + r.height * fy, 26, c)));
      b.horseAt.forEach((h, id) => { h.g.style.setProperty("--d", `${(id % b.C) * 0.07 + Math.floor(id / b.C) * 0.05}s`); h.g.classList.add("cheer"); });
    });
    later(T0 + SPIN + 1700, () => { b.horseAt.forEach((h) => h.g.classList.remove("cheer")); board.classList.remove("showing", "thump"); });
    later(T0 + SPIN + 1300, () => { if (skipChip) { skipChip.remove(); skipChip = null; } showRibbon(); });
  }
  // a tap during the show skips to the end (after the grace); so do Enter, Space and Escape
  function skipShow() {
    if (!$("board").classList.contains("showing") || !B || performance.now() - showT0 < GRACE) return false;
    stopShow(); B.setLive(null); B.allBulbs().forEach((g) => B.lightBulb(g, true)); showRibbon(); return true;
  }
  $("board").addEventListener("pointerdown", skipShow);
  document.addEventListener("keydown", (e) => { if (["Enter", " ", "Escape"].includes(e.key) && skipShow()) e.preventDefault(); });
  function showRibbon() {
    SND.buzz("success");   // the very end of the show
    const r = $("board").getBoundingClientRect(), rb = $("ribbon");
    rb.style.setProperty("--rx", `${r.left + r.width / 2}px`);
    rb.style.setProperty("--ry", `${Math.max(170, r.top + r.height / 2)}px`);
    rb.classList.add("show"); cardAt = performance.now();
  }
  function hideRibbon() { $("ribbon").classList.remove("show"); }
  $("admire-btn").addEventListener("click", () => { hideRibbon(); say("A rainbow of horses! Tap <b>New</b> for another."); showNext(true); });
  // a tap around the win card closes it, the same as Admire it (wins.md); a tap on the card or a button does what it did.
  // A tap in the card's first moment is ignored, so the tap that skipped the show never closes the card it brought.
  let cardAt = 0;
  document.addEventListener("click", (e) => {
    if (!$("ribbon").classList.contains("show") || performance.now() - cardAt < 400) return;
    if (e.target.closest("#ribbon, button, a, input, select, label, dialog")) return;
    $("admire-btn").click();
  });
  function showNext(on) { $("new-btn").classList.toggle("primary", on); }
  function next() {
    hideRibbon(); showNext(false);
    delete S.games[gameKey()];
    save();
    startFresh();
  }
  $("next-btn").addEventListener("click", next);
  // New (the left end of the difficulty row): asks first only when the board has swipes on it
  $("new-btn").addEventListener("click", () => {
    if (G0.done) { next(); return; }
    if (G0.hist.length) { $("ask").showModal(); $("ask-no").focus(); return; }
    delete S.games[gameKey()]; save(); startFresh();
  });
  $("ask-yes").addEventListener("click", () => { $("ask").close(); if (busy) return; firstTips.done(G0.start); delete S.games[gameKey()]; save(); startFresh(); });
  $("ask-no").addEventListener("click", () => $("ask").close());
  $("ask").addEventListener("click", (e) => { if (e.target === $("ask")) $("ask").close(); });   // a tap on the dimmed page keeps playing
  function startFresh() {
    if (S.diff === "hard") {
      $("board").classList.add("busy");
      setTimeout(() => { load(true); $("board").classList.remove("busy"); }, 40);
    } else load(true);
  }

  // ---------- the difficulty tabs (endless only, like Little Constellations) ----------
  function renderPickers() {
    $("diffs").innerHTML = Object.entries(DIFFS).map(([k, d]) => `<button class="tab${S.diff === k ? " active" : ""}" data-diff="${k}" aria-pressed="${S.diff === k}">${d.name}</button>`).join("");
  }
  $("diffs").addEventListener("click", (e) => {
    const b = e.target.closest(".tab"); if (!b || busy || S.diff === b.dataset.diff) return;
    S.diff = b.dataset.diff; save();
    if (S.games[gameKey()]) load(false); else startFresh();
  });

  // ---------- help: a little rainbow that solves itself in two swipes, over and over ----------
  let demo = null, demoTimer = 0;
  function demoBoard() {
    const sh = E.shape("rb3x4");
    // ray 2 moved in one band, then the outside band slid right: slide it back left, then move the ray out
    const muddled = E.spin(sh, E.spin(sh, sh.target, 3 + 1, 1), 0, 1);
    return { muddled, script: [[0, -1], [3 + 1, -1]] };
  }
  function startDemo() {
    const { muddled, script } = demoBoard();
    demo = makeBoard($("demo-svg"), "rb3x4", muddled);
    let i = 0;
    const go = () => {
      if (!demo) return;
      if (i === script.length) { demo.reset(muddled); demo.refresh(); demo.showArrow(null); i = 0; demoTimer = setTimeout(go, 900); return; }
      const [ring, dir] = script[i++], rg = demo.sh.rings[ring], d = demo;
      d.showArrow(ring, dir);
      demoTimer = setTimeout(() => {
        const t0 = performance.now(), ms = 700;
        const frame = (now) => {
          if (demo !== d) return;
          const t = Math.min(1, (now - t0) / ms), v = ease(t);
          d.setLive(rg.kind === "band" ? { kind: "band", r: rg.r, f: dir * v } : { kind: "ray", c: rg.c, g: -dir * v });
          if (t < 1) requestAnimationFrame(frame);
          else { d.commit(ring, dir); d.refresh(); d.showArrow(null); demoTimer = setTimeout(go, i === script.length ? 1900 : 700); }
        };
        requestAnimationFrame(frame);
      }, 650);
    };
    demoTimer = setTimeout(go, 600);
  }
  function stopDemo() { clearTimeout(demoTimer); demo = null; }
  function openHelp() {
    $("help").showModal(); $("help").scrollTop = 0;
    if (!reduced()) startDemo(); else { const { muddled } = demoBoard(); demo = makeBoard($("demo-svg"), "rb3x4", muddled); }
  }
  $("help-btn").addEventListener("click", openHelp);
  $("help").addEventListener("click", () => $("help").close());   // a tap anywhere, on the sheet or around it, closes it
  $("help").addEventListener("close", () => { stopDemo(); if (!S.seenHelp) { S.seenHelp = true; save(); } });
  $("settings-btn").addEventListener("click", () => { $("opt-sound").checked = S.opts.sound; $("settings").showModal(); });
  HOUSE_CLOCK.mountSwitch($("settings"), $("settings").querySelector("form"));   // "Show the clock", one switch for the whole arcade
  $("opt-sound").addEventListener("change", (e) => { S.opts.sound = e.target.checked; SND.set(S.opts.sound); save(); });

  // ---------- go ----------
  load(false);
  if (!S.seenHelp) setTimeout(openHelp, 300);
  window.__merry = { get B() { return B; }, get G() { return G0; }, hintMove, request, show };
})();
