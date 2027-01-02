/* Trench Lights: the game. Glowing lanterns hang from the rock ceiling of a deep sea trench. Aim one from the brass
 * launcher, bank it off the trench walls, match three to pop them, and lanterns left hanging drop into the deep.
 * Every few shots the rows push down; keep them above the line of lights. Layouts are generated: clear one and the
 * next drifts in, the score carries on (endless, one best score per difficulty). Clearing a layout plays the long
 * show: a fish of the trench glides in and eats the last lanterns one by one, glowing brighter with each.
 * Saves in trench-lights.save (v1): { best: { easy, medium, hard }, run, help }. Sound in trench-lights.sound. */
(function () {
  "use strict";
  const G = TL_GRID, ART = TL_ART, $ = (id) => document.getElementById(id);
  const GRACE = 1200;   // ms: taps are ignored this long, so the shot that cleared never skips the show
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const q = new URLSearchParams(location.search);
  const R = G.R, W = G.W;
  const B = { W, LINE: G.cy(G.LIMIT - 1) + R + 4 };
  B.LY = B.LINE + 62; B.FLOOR = B.LY + 44;
  const LX = W / 2, NX = W / 2 - 98, NY = B.LY + 8;   // the launcher, and the shell with the next lantern
  const TOP = -64, BOTTOM = B.FLOOR + 36;
  const SPEED = 1100;   // board units a second
  const PACE = Math.max(1, Math.min(20, +(q.get("pace") || 1)));   // test switch: run the clock faster (robot play-throughs)
  const POP_FOR_BURST = 7, DROP_FOR_RAINBOW = 8;   // how big a moment earns a special (one shot can earn both)
  const KINDS = ["angler", "coelacanth", "oarfish"];
  const DIFF = {
    easy: { name: "Easy", cols: 4, depth: 5, push: 9, minPush: 7, guide: "full", line: "Four colours and the full aim guide" },
    medium: { name: "Medium", cols: 5, depth: 6, push: 8, minPush: 6, guide: "short", line: "Five colours and a short aim guide" },
    hard: { name: "Hard", cols: 6, depth: 6, push: 7, minPush: 5, guide: "none", line: "Six colours and no aim guide" },
  };
  const DIFFS = Object.keys(DIFF);

  // ---------- the save ----------
  const KEY = "trench-lights.save";
  let save = { v: 1, best: {}, run: null, help: 0, said: {} };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && s.v === 1) save = Object.assign(save, s); } catch (e) { /* a fresh start */ }
  if (!save.best || typeof save.best !== "object") save.best = {};
  if (!save.said || typeof save.said !== "object") save.said = {};
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* private mode */ } };

  // ---------- the state of the dive ----------
  const S = {
    diff: "easy", g: { rows: [], par: 0 }, dice: G.rng(1), seed: 1, score: 0, round: 1, left: 8, cur: 0, next: 1, pend: [],
    phase: "menu", aim: -Math.PI / 2, aiming: false, fly: null, fx: [], falls: [], floats: [], push: null, arrive: null,
    fishBg: null, fishGap: 3, fishI: 0, shock: [], show: null, over: null, t: 0, guide: null, guideKey: "",
  };
  const D = () => DIFF[S.diff];
  const pushEvery = () => Math.max(D().minPush, D().push - Math.floor((S.round - 1) / 2));
  function newLayout() {
    const d = D(), r = S.round;
    const rocks = 0;   // no stones (Jaime, 2026-12-30: "there's enough challenge without them")
    const depth = d.depth + (r >= 4 ? 1 : 0);
    S.g = G.layout(S.dice, { cols: d.cols, depth, rocks, shape: q.get("shape") || undefined });
  }
  function pick() {
    const have = G.colours(S.g);
    return have.length ? have[Math.floor(S.dice() * have.length)] : Math.floor(S.dice() * D().cols);
  }
  // a colour has left the board: the loaded lantern and the next one change to colours still on it, so you never hold
  // one that can't match. The change is shown (a quick pop from the old colour to the new) and the launcher waits
  // for it, so the colour you see is always the colour you shoot (Jaime, 2026-12-30: a quick shot came out orange
  // and matched pink). anim false: no show (a new layout, the test boards).
  const RECOL = reduce ? 0.14 : 0.26;
  function refreshColours(anim = true) {
    const have = G.colours(S.g); if (!have.length) return;
    const was = { cur: S.cur, next: S.next };
    if (S.cur < G.ROCK && !have.includes(S.cur)) S.cur = pick();
    if (S.next < G.ROCK && !have.includes(S.next)) S.next = pick();
    if (!anim) { S.recol = null; return; }
    if (S.cur !== was.cur || S.next !== was.next)
      S.recol = { t0: S.t, cur: S.cur !== was.cur ? was.cur : null, next: S.next !== was.next ? was.next : null };
  }
  const recolouring = () => !!S.recol && S.t - S.recol.t0 < RECOL;
  // what the launcher (or the shell) shows right now: the old colour shrinking away, then the new one popping in
  function shown(which) {
    const k = S[which], rc = S.recol;
    if (!rc || rc[which] == null || !recolouring()) return { k, s: 1 };
    const u = (S.t - rc.t0) / RECOL;
    if (reduce) return { k, s: 1 };
    return u < 0.45 ? { k: rc[which], s: 1 - 0.75 * (u / 0.45) } : { k, s: 0.25 + 0.75 * ease((u - 0.45) / 0.55) * (1 + 0.12 * Math.sin(Math.PI * (u - 0.45) / 0.55)) };
  }
  function keep() {
    if (S.phase === "over" || S.phase === "menu") { save.run = null; store(); return; }
    save.run = { diff: S.diff, rows: S.g.rows, par: S.g.par, score: S.score, round: S.round, left: S.left, cur: S.cur, next: S.next, pend: S.pend, dice: S.dice.state(), fishI: S.fishI };
    store();
  }
  function startRun(diff, seed) {
    if (save.run && S.phase !== "over") bank();   // a dive given up still counts for the best
    S.diff = diff; S.seed = seed != null ? seed : (Math.random() * 2 ** 31) | 0; S.dice = G.rng(S.seed);
    S.score = 0; S.round = 1; S.pend = []; S.fx = []; S.shock = []; S.falls = []; S.floats = []; S.fly = null; S.over = null; S.show = null; S.push = null; S.recol = null;
    newLayout(); S.left = pushEvery(); S.cur = pick(); S.next = pick();
    S.phase = "aim"; S.arrive = { t0: S.t, dur: reduce ? 0.01 : 0.9 }; S.guideKey = "";
    document.body.classList.remove("showing"); $("againBtn").hidden = true;
    save.diff = diff; diffUI(); keep(); hud();
  }
  function resume() {
    const r = save.run; if (!r || !DIFF[r.diff] || !Array.isArray(r.rows)) return false;
    S.diff = r.diff; S.g = { rows: r.rows.map((x) => (Array.isArray(x) ? x.slice(0, G.COLS).concat(new Array(Math.max(0, G.COLS - x.length)).fill(null)) : new Array(G.COLS).fill(null))), par: r.par & 1 };
    S.score = r.score | 0; S.round = Math.max(1, r.round | 0); S.left = Math.max(1, r.left | 0); S.cur = r.cur | 0; S.next = r.next | 0; S.pend = Array.isArray(r.pend) ? r.pend.slice(0, 2) : [];
    S.dice = G.rng(r.dice | 0); S.fishI = r.fishI | 0;
    if (!G.count(S.g)) { newLayout(); }
    refreshColours(false);
    S.phase = "aim"; S.arrive = { t0: S.t, dur: reduce ? 0.01 : 0.9 }; S.guideKey = "";
    hud(); return true;
  }
  // the dive's score goes into the best for its difficulty
  function bank() {
    const b = save.best[S.diff] | 0, isNew = S.score > b;
    if (isNew) { save.best[S.diff] = S.score; if (window.HOUSE_BESTS) HOUSE_BESTS.record('trench-lights', 'best:' + S.diff, 'score', S.score, D().name); }
    store(); return isNew;
  }

  // ---------- the screen ----------
  const cv = $("cv"), c = cv.getContext("2d");
  let k = 1, dpr = 1, view = { x0: 0, y0: TOP, x1: W, y1: BOTTOM }, bg = null, PW = 0, PH = 0;
  function fit() {
    const r = $("stage").getBoundingClientRect();
    PW = Math.max(1, r.width); PH = Math.max(1, r.height); dpr = Math.min(3, window.devicePixelRatio || 1);
    cv.width = Math.round(PW * dpr); cv.height = Math.round(PH * dpr);
    // the board (from just above the ceiling's edge to the floor) plus 46px for the score pills over the rock
    const land = PW > PH * 1.3 && (PH < 520 || PW >= 1000), HUDPX = land ? 0 : PW >= 700 && PH >= 900 ? 66 : 46, needW = W + 24, needH = BOTTOM + 12;
    k = Math.min(PW / needW, (PH - HUDPX) / needH, 2.1);
    const extra = Math.max(0, PH / k - needH - HUDPX / k);
    view = { x0: W / 2 - PW / k / 2, x1: W / 2 + PW / k / 2, y0: -12 - HUDPX / k - extra * 0.42 };
    view.y1 = view.y0 + PH / k;
    $("say").style.top = (land ? 8 : HUDPX - 4) + "px";   // words sit under the score pills, so the drop below stays in view
    bake();
  }
  function bake() {
    bg = document.createElement("canvas"); bg.width = cv.width; bg.height = cv.height;
    const b = bg.getContext("2d"); world(b); ART.scene(b, view, B);
  }
  function world(cc) { cc.setTransform(k * dpr, 0, 0, k * dpr, -view.x0 * k * dpr, -view.y0 * k * dpr); }
  const toWorld = (e) => { const r = cv.getBoundingClientRect(); return [view.x0 + (e.clientX - r.left) / k, view.y0 + (e.clientY - r.top) / k]; };

  // ---------- the HUD and words ----------
  const fmt = (n) => n.toLocaleString("en-US");
  function hud() {
    $("score").innerHTML = `<small>Score</small>${fmt(S.score - (S.show ? S.show.owed : 0))}`;
    $("where").textContent = "Layout " + S.round;
    const n = pushEvery(), left = Math.min(S.left, n);
    $("push").innerHTML = `Push in ${left}<span class="pips">${Array.from({ length: n }, (_, i) => `<i class="${i < left ? "" : "off"}"></i>`).join("")}</span>`;
    $("push").setAttribute("aria-label", `The rows push down in ${left} shot${left === 1 ? "" : "s"}`);
    $("push").classList.toggle("soon", left <= 1);
  }
  let sayT = 0;
  function say(big, small = "", sec = 1.6) {
    $("say").innerHTML = big ? `${big}${small ? `<small>${small}</small>` : ""}` : "";
    clearTimeout(sayT); if (big) sayT = setTimeout(() => { $("say").innerHTML = ""; }, sec * 1000);
  }

  // ---------- aiming and firing ----------
  const clampAim = (a) => Math.max(-Math.PI + 0.13, Math.min(-0.13, a));
  function aimAt(x, y) { S.aim = clampAim(Math.atan2(Math.min(y - B.LY, -14), x - LX)); }
  const blocked = () => $("help").open || !$("end").hidden;
  const canAim = () => S.phase === "aim" && !S.fly && !S.push && !blocked();
  function fire() {
    if (!canAim() || recolouring()) return;
    const tr = G.trace(S.g, LX, B.LY, S.aim);
    let cell = tr.cell;
    if (!cell) { const p = tr.path[tr.path.length - 1]; cell = G.snap(S.g, p[0], p[1], null) || [0, 0]; }
    const pts = tr.path, seg = [0];
    for (let i = 1; i < pts.length; i++) seg.push(seg[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    // the last bit: from where it touched to its cell, so it settles in place
    const end = [G.cx(S.g, cell[0], cell[1]), G.cy(cell[0])];
    pts.push(end); seg.push(seg[seg.length - 1] + Math.hypot(end[0] - pts[pts.length - 2][0], end[1] - pts[pts.length - 2][1]));
    S.fly = { pts, seg, d: 0, k: S.cur, shown: S.drawn ? S.drawn.cur : S.cur, cell, bounces: tr.bounces.map((b) => b[1]), bi: 0 };
    S.cur = S.next; S.next = S.pend.length ? S.pend.shift() : pick();
    S.phase = "fly"; S.guideKey = "";
    SND.shoot();
  }
  function swap() {
    if (!canAim() || recolouring()) return;
    [S.cur, S.next] = [S.next, S.cur]; S.swapT = S.t; SND.swap(); keep();
  }

  // ---------- a lantern lands ----------
  function resolve(r, cc, kind) {
    const g = S.g, pos = (rr, c2) => [G.cx(g, rr, c2), G.cy(rr)];
    const lx = G.cx(g, r, cc), ly = G.cy(r);
    const res = G.land(g, r, cc, kind);
    S.landed = res;   // for the test switch: what the shot matched as
    SND.land();
    const pops = res.popped.map(([rr, c2, v]) => { const [x, y] = rr === r && c2 === cc ? [lx, ly] : pos(rr, c2); return { x, y, k: v === G.BURST ? G.BURST : v }; });
    const drops = res.dropped.map(([rr, c2, v]) => { const [x, y] = pos(rr, c2); return { x, y, k: v }; });
    let pts = 0;
    if (pops.length) pts += (kind === G.BURST ? 20 : 10) * pops.length;   // a burst's pops count double
    if (drops.length) pts += 20 * drops.length + 10 * (drops.length * (drops.length - 1)) / 2;
    S.score += pts;
    const cleared = G.colours(g).length === 0;
    if (kind === G.BURST) { SND.boom(); if (!reduce) S.shock.push({ x: lx, y: ly, t0: S.t }); }
    else if (kind === G.RAINBOW && pops.length) SND.shimmer();
    if (cleared) { startClear(pops, drops, pts); return; }
    pops.forEach((p, i) => popFx(p, i));
    drops.forEach((p, i) => fallFx(p, i));
    if (pops.length) { const n = Math.min(10, pops.length); for (let i = 0; i < n; i++) setTimeout(() => SND.pop(pops.length, i), i * 45); }
    if (drops.length) setTimeout(() => SND.drop(drops.length), 120);
    if (pts) floatText(kind === G.BURST ? [{ x: lx, y: ly }] : pops.concat(drops), (kind === G.BURST ? "Burst! +" : "+") + fmt(pts), drops.length >= 5 || kind === G.BURST);
    // specials for big moments: a burst for POP_FOR_BURST popped at once, a rainbow for DROP_FOR_RAINBOW dropped at
    // once. A shot that does both earns both: the rainbow comes next, the burst after it.
    const plain = kind < G.ROCK;   // a special's own pops and drops never earn another special
    const gotR = plain && drops.length >= DROP_FOR_RAINBOW, gotB = plain && pops.length >= POP_FOR_BURST;
    if (gotR) earn(G.RAINBOW);
    if (gotB) earn(G.BURST);
    const firstR = gotR && !save.said[G.RAINBOW], firstB = gotB && !save.said[G.BURST];
    if (gotR) save.said[G.RAINBOW] = 1;
    if (gotB) save.said[G.BURST] = 1;
    const into = `${drops.length} lanterns into the deep`;
    if (gotR && gotB) { SND.big(); say("Big drop!", `${into}: a rainbow lantern is next, then a burst`, 2.6); }
    else if (gotR) { SND.big(); say("Big drop!", `${into}: ${firstR ? "a rainbow lantern is next, it matches any colour" : "a rainbow lantern is next"}`, firstR ? 2.8 : 2); }
    else if (gotB) { if (drops.length >= 5) SND.big(); say("A burst lantern!", drops.length >= 5 ? `${into}, and a burst is next` : firstB ? "It pops everything near where it lands" : "", firstB ? 2.6 : 1.6); }
    else if (drops.length >= 5) { SND.big(); say("Big drop!", into, 1.6); }
    refreshColours();
    // the push, every few shots
    S.left--;
    if (r >= G.LIMIT && !pops.length) { lose(); return; }
    if (S.left <= 0) { S.left = 0; setTimeout(doPush, pops.length || drops.length ? 380 : 120); S.phase = "settle"; }
    else S.phase = "aim";
    hud(); keep();
  }
  function earn(k2) {   // a special goes into the shell as the next lantern
    if (S.next >= G.BURST) S.pend.push(k2); else S.next = k2;
    S.pend = S.pend.slice(0, 2);
    SND.special();
    return k2;
  }
  function doPush() {
    if (S.phase === "over" || S.phase === "show" || S.phase === "menu") return;
    G.push(S.g, S.dice, D().cols, { rock: 0, palette: G.colours(S.g) });   // only colours still on the board (Jaime)
    S.push = { t0: S.t, dur: reduce ? 0.01 : 0.42 }; S.left = pushEvery(); SND.push();
    refreshColours();
    if (G.lowest(S.g) >= G.LIMIT) { setTimeout(lose, 450); S.phase = "settle"; hud(); return; }
    S.phase = "aim"; S.guideKey = ""; hud(); keep();
  }

  // ---------- effects ----------
  function popFx(p, i) { S.fx.push({ x: p.x, y: p.y, k: p.k, t0: S.t + i * 0.035, sp: Array.from({ length: 6 }, (_, j) => (j / 6) * Math.PI * 2 + i) }); }
  function fallFx(p, i) {
    S.falls.push({ x: p.x, y: p.y, k: p.k, vx: (ART.wob(i, p.x) - 0.5) * 70, vy: -30 - ART.wob(i, p.y) * 40, rot: 0, vr: (ART.wob(i, 7) - 0.5) * 3, t0: S.t + Math.min(i * 0.02, 0.3) });
  }
  function floatText(list, text, big) {
    if (!list.length) return;
    const x = list.reduce((a, p) => a + p.x, 0) / list.length, y = list.reduce((a, p) => a + p.y, 0) / list.length;
    S.floats.push({ x: Math.max(40, Math.min(W - 40, x)), y, text, big, t0: S.t });
  }

  // ---------- the clear show: a fish of the trench eats the last lanterns ----------
  const MOUTH = { angler: [24, 8], coelacanth: [21, 4], oarfish: [10, 4] };
  const SIZE = { angler: 1.55, coelacanth: 1.45, oarfish: 1.25 };
  // where each fish's light comes from (back: how far behind its mouth, in drawing units) and its colours
  const GLOW = { angler: { back: 0, ring: "255,214,110", spark: "255,230,150" }, coelacanth: { back: 72, ring: "200,225,255", spark: "225,240,255" }, oarfish: { back: 70, ring: "255,150,130", spark: "255,190,170" } };
  const NAMES = { angler: "anglerfish", coelacanth: "coelacanth", oarfish: "oarfish" };
  function startClear(pops, drops, pts) {
    const bonus = 300 + 100 * S.round;
    S.score += bonus;
    // stones left in the grid crumble away into the deep
    const left = []; G.each(S.g, (r, cc, v) => left.push({ x: G.cx(S.g, r, cc), y: G.cy(r), k: v }));
    S.g.rows = []; left.forEach((p, i) => fallFx(p, i));
    let tg = pops.concat(drops).filter((p) => p.k < G.ROCK || p.k === G.BURST);
    if (tg.length > 14) { const keepIt = []; for (let i = 0; i < 14; i++) keepIt.push(tg[Math.floor((i * tg.length) / 14)]); tg.filter((p) => !keepIt.includes(p)).forEach((p, i) => popFx(p, i)); tg = keepIt; }
    // a short clear: lanterns drift up from the coral to join the last few, so the fish always has a supper
    for (let i = 0; tg.length < 7; i++) tg.push({ x: 40 + ART.wob(i + S.round, 41) * (W - 80), y: 150 + ART.wob(i, 42 + S.round) * 160, k: Math.floor(ART.wob(i, 43) * D().cols), rise: true });
    tg.forEach((p) => { if (p.k === G.BURST) p.k = 1; });
    const kind = KINDS[S.fishI % 3], dir = S.round % 2 ? 1 : -1;
    S.fishI++;
    const n = tg.length, LEAD = 0.7, T_IN = 1.4, T_OUT = 1.8;
    const s = SIZE[kind], [mx, my] = MOUTH[kind];
    const ext = kind === "oarfish" ? 360 : 110;
    // how far past the edge its MOUTH must swim so the whole body (tail and all) is out of sight before the show ends
    // (Jaime 2026-12-30: the coelacanth only hid its head and stopped)
    const OUT = { angler: 215, coelacanth: 265, oarfish: 420 };
    const enter = [dir > 0 ? view.x0 - ext * 0.4 : view.x1 + ext * 0.4, 300], exit = [dir > 0 ? view.x1 + OUT[kind] : view.x0 - OUT[kind], 330];
    // after the last lantern it comes to the middle of the trench to glow (the finale rings), then swims off
    const hold = [W / 2 - dir * 20, 250];
    // one smooth sweep across the lanterns, the way it swims: three gentle stops (the middles of the first, middle
    // and last thirds), a curve through them, and each lantern drifting into its mouth as it passes. No zigzags.
    tg.sort((a2, b2) => (a2.x - b2.x) * dir);
    const third = (i) => { const part = tg.slice(Math.floor((i * n) / 3), Math.max(Math.floor((i * n) / 3) + 1, Math.floor(((i + 1) * n) / 3)));
      return [part.reduce((a2, p) => a2 + p.x, 0) / part.length, Math.max(G.cy(0) + ({ angler: 100, coelacanth: 92, oarfish: 104 })[kind], part.reduce((a2, p) => a2 + p.y, 0) / part.length - 4)]; };   // kept low enough that the fish never pokes into the ceiling
    const stops = [third(0), third(1), third(2)];
    for (let i = 1; i < 3; i++) if ((stops[i][0] - stops[i - 1][0]) * dir < 24) stops[i][0] = stops[i - 1][0] + 24 * dir;
    const wps = [enter].concat(stops).concat([hold, exit]);
    const sweep = Math.max(2.8, Math.min(5.2, 1.6 + n * 0.36)), t0s = LEAD + T_IN;
    const times = [LEAD, t0s, t0s + sweep / 2, t0s + sweep];
    const holdT = t0s + sweep + 1.1; times.push(holdT, holdT + 1.0 + T_OUT);
    // when each is eaten: where it sits along the sweep, kept in order and a little apart
    const xs = tg.map((p) => p.x * dir), x0 = Math.min(...xs), x1 = Math.max(...xs);
    let prev = t0s - 0.3;
    tg.forEach((p, i) => { const u = x1 > x0 ? (p.x * dir - x0) / (x1 - x0) : i / Math.max(1, n - 1);
      p.at = Math.max(prev + 0.2, t0s - 0.15 + u * (sweep + 0.1)); prev = p.at; p.x0 = p.x; p.y0 = p.y; });
    const len = times[times.length - 1] + 0.3;
    S.show = { kind, dir, s, mx, my, tg, wps, times, len, holdT, rot: 0, t0: S.t, eaten: 0, bonus, owed: bonus, per: Math.floor(bonus / n), pops: [], red: reduce, bub: Array.from({ length: 28 }, () => ({ on: false })), bubAt: 0 };
    S.phase = "show"; S.fly = null; S.fishBg = null;
    document.body.classList.add("showing");
    say("Layout clear!", `Supper time for the ${NAMES[kind]}`, 2.4);
    hud();
    const ctx = SND.ctx();
    let h = null;
    if (ctx && SND.on && !reduce) h = WinFX.play(ctx, SND.out(), (v) => TL_WINSOUND(v, { gulps: tg.map((p) => p.at), off: times[times.length - 2] + 0.4, end: len - 0.9 }), 1);
    if (!reduce) tg.forEach((p, i) => setTimeout(() => { if (S.show && S.show.tg === tg) SND.buzz(i % 3 === 0 ? "light" : "select"); }, p.at * 1000));
    else SND.settle();
    SND.buzz("medium");
    if (reduce) S.show.len = 2.4;
    runSkippable(S.show.len, () => { if (h) h.stop(); endClear(); });
    S.show.stop = () => { if (h) h.stop(); };
    keep();
  }
  function endClear() {
    if (!S.show) return;
    S.show = null;
    document.body.classList.remove("showing");
    S.round++;
    newLayout(); S.left = pushEvery(); S.pend = S.pend.slice(0, 2);
    if (S.cur < G.ROCK) S.cur = pick();
    if (S.next < G.ROCK) S.next = pick();
    S.recol = null;
    S.fx = []; S.floats = [];
    S.arrive = { t0: S.t, dur: reduce ? 0.01 : 0.9 };
    S.phase = "aim"; S.guideKey = "";
    say("Layout " + S.round, "Your score carries on", 1.8);
    SND.buzz("success");
    hud(); keep();
  }
  // a show with the house skip: nothing for GRACE ms, then "Tap to skip" and a tap (or Enter, Space, Escape) skips it
  let skipper = null;
  function runSkippable(len, done) {
    const t0 = performance.now();
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; chip.hidden = true; document.body.appendChild(chip);
    const chipT = setTimeout(() => { chip.hidden = false; }, GRACE);
    let over = false;
    const end = () => {
      if (over) return; over = true;
      clearTimeout(chipT); clearTimeout(lenT); chip.remove();
      $("stage").removeEventListener("pointerdown", onTap); document.removeEventListener("keydown", onTap);
      skipper = null; done();
    };
    const onTap = (e) => {
      if (e.type === "keydown" && !["Enter", " ", "Escape"].includes(e.key)) return;
      if (e.type === "keydown") e.preventDefault();
      if (performance.now() - t0 < GRACE) return;
      end();
    };
    const lenT = setTimeout(end, len * 1000);
    $("stage").addEventListener("pointerdown", onTap); document.addEventListener("keydown", onTap);
    skipper = end;
  }
  // where the fish's mouth is at show time t: a smooth curve through the lanterns (Catmull-Rom)
  function fishAt(sh, t) {
    const T = sh.times, P = sh.wps;
    if (t <= T[0]) return { x: P[0][0], y: P[0][1], vx: sh.dir, vy: 0 };
    let i = 0; while (i < T.length - 2 && t > T[i + 1]) i++;
    const u = Math.min(1, (t - T[i]) / (T[i + 1] - T[i]));
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    const cr = (a, b, c2, d2, u2) => 0.5 * (2 * b + (-a + c2) * u2 + (2 * a - 5 * b + 4 * c2 - d2) * u2 * u2 + (-a + 3 * b - 3 * c2 + d2) * u2 * u2 * u2);
    const dcr = (a, b, c2, d2, u2) => 0.5 * ((-a + c2) + 2 * (2 * a - 5 * b + 4 * c2 - d2) * u2 + 3 * (-a + 3 * b - 3 * c2 + d2) * u2 * u2);
    return { x: cr(p0[0], p1[0], p2[0], p3[0], u), y: cr(p0[1], p1[1], p2[1], p3[1], u), vx: dcr(p0[0], p1[0], p2[0], p3[0], u), vy: dcr(p0[1], p1[1], p2[1], p3[1], u) };
  }
  function drawShow(sh) {
    const t = S.t - sh.t0;
    if (sh.red) {   // the calm version: the fish fades in, the lanterns fade into its light, it fades away
      const a = Math.min(1, t / 0.5) * Math.min(1, Math.max(0, (sh.len - t) / 0.5));
      const eaten = Math.min(sh.tg.length, Math.floor(Math.max(0, t - 0.4) / (1.4 / sh.tg.length)));
      sh.tg.forEach((p, i) => { if (i >= eaten) { ART.drawHalo(c, p.k, p.x, p.y, R); ART.drawCell(c, p.k, p.x, p.y, R, k * dpr); } });
      c.save(); c.globalAlpha = a; ART.fish(c, sh.kind, W / 2, 230, sh.s, 0, sh.dir, (eaten / sh.tg.length) * 4, 0); c.restore();
      return;
    }
    // the lanterns wait, bobbing, then slip into the fish's mouth as it reaches them
    c.save(); c.beginPath(); c.rect(view.x0, G.cy(0) - R - 4, view.x1 - view.x0, view.y1 - G.cy(0) + R + 4); c.clip();
    const f = fishAt(sh, t);
    let gulp = 0, eaten = 0;
    sh.tg.forEach((p, i) => {
      const dt = p.at - t;
      if (dt <= 0) { eaten++; gulp = Math.max(gulp, Math.max(0, 1 - (-dt) / 0.28));
        if (!p.done) { p.done = true; SND.gulp(i); const add = i === sh.tg.length - 1 ? sh.owed : Math.min(sh.owed, sh.per); sh.owed -= add;
          sh.pops.push({ x: Math.max(36, Math.min(W - 36, p.x0 + ((i % 3) - 1) * 16)), y: Math.max(G.cy(0) + 8, p.y0 - 34 - (i % 2) * 14), text: "+" + fmt(add), big: i === sh.tg.length - 1, t0: t }); hud(); }
        return; }
      const rise = p.rise ? Math.min(1, t / 1.2) : 1;
      const bob = Math.sin(t * 2 + i) * 3;
      let x = p.x0, y = p.y0 + bob + (p.rise ? (1 - rise) * 260 : -Math.min(1, t / 0.7) * 8);
      let sc = 1;
      if (dt < 0.5) { const u = ease(1 - dt / 0.5); x += (f.x - x) * u; y += (f.y - y) * u; sc = 1 - u * 0.85; gulp = Math.max(gulp, u * 0.8); }
      c.save(); c.globalAlpha = p.rise ? rise : 1;
      ART.drawHalo(c, p.k, x, y, R * sc); ART.drawCell(c, p.k, x, y, R * sc, k * dpr);
      c.restore();
    });
    sh.eaten = eaten;
    const glow = (eaten / sh.tg.length) * 4;
    // a trail of little bubbles behind the fish (a fixed pool of slots)
    if (t - sh.bubAt > 0.11 && t > sh.times[0]) {
      sh.bubAt = t; const b = sh.bub.find((x) => !x.on) || sh.bub[0];
      Object.assign(b, { on: true, x: f.x - sh.dir * (sh.mx + 30) * sh.s + Math.sin(t * 7) * 4, y: f.y + 4, t0: t, r: 2 + ART.wob(t * 10, 81) * 3 });
    }
    sh.bub.forEach((b) => { if (!b.on) return; const u = (t - b.t0) / 1.6; if (u >= 1) { b.on = false; return; }
      c.strokeStyle = `rgba(200,225,255,${0.7 * (1 - u)})`; c.lineWidth = 1.6; c.beginPath(); c.arc(b.x + Math.sin(u * 6 + b.r) * 4, b.y - u * 50, b.r * (1 + u * 0.5), 0, Math.PI * 2); c.stroke(); });
    // its light: little sparks shed behind it, more of them the more it has eaten
    // (each fish glows in its own light, from its own body: the anglerfish's gold lure at its head, the coelacanth's pale
    // spots along its middle, the oarfish's coral crest; Jaime 2026-12-30: the gold glow by the coelacanth's mouth looked
    // unrelated to him)
    const gl = GLOW[sh.kind], gb = gl.back * sh.s, gx = f.x - sh.dir * gb * Math.cos(sh.rot), gy = f.y - sh.dir * gb * Math.sin(sh.rot);
    for (let i = 0; i < Math.round(glow * 3); i++) { const u = ((t * 0.7 + i * 0.137) % 1), sx = gx - sh.dir * (40 + u * 120) * sh.s * 0.8, sy = gy + Math.sin(i * 2.3 + t * 2) * 18 * sh.s - u * 20;
      c.fillStyle = `rgba(${gl.spark},${0.8 * (1 - u)})`; c.beginPath(); c.arc(sx, sy, 2.2 * (1 - u * 0.5), 0, Math.PI * 2); c.fill(); }
    // the finish: three rings of light from the full fish, then it swims away
    const last = sh.holdT - 0.9;
    for (let j = 0; j < 3; j++) { const u = (t - last - 0.9 - j * 0.3) / 0.8; if (u < 0 || u > 1) continue;
      c.fillStyle = `rgba(${gl.ring},${0.14 * (1 - u)})`; c.beginPath(); c.arc(gx, gy, 20 + u * 90, 0, Math.PI * 2); c.fill();
      c.strokeStyle = `rgba(${gl.ring},${0.9 * (1 - u)})`; c.lineWidth = 6 * (1 - u * 0.5); c.beginPath(); c.arc(gx, gy, 20 + u * 90, 0, Math.PI * 2); c.stroke(); }
    // it leans into the way it's swimming, eased, and always faces its swim direction (no flips)
    const want = Math.max(-0.42, Math.min(0.42, Math.atan2(f.vy, Math.max(1e-3, f.vx * sh.dir)) * sh.dir));
    sh.rot += (want - sh.rot) * 0.12; const rot = sh.rot;
    c.save(); c.translate(f.x, f.y); c.rotate(rot);
    ART.fish(c, sh.kind, -sh.mx * sh.s * sh.dir, -sh.my * sh.s, sh.s, S.t, sh.dir, glow, gulp);
    c.restore();
    c.restore();
    // the points for each lantern eaten, on top of everything: a short rise from where the lantern hung, gone in under a second
    sh.pops = sh.pops.filter((e) => t - e.t0 < 0.9);
    sh.pops.forEach((e) => { const u = (t - e.t0) / 0.9, sz = e.big ? 24 : 18;
      c.save(); c.globalAlpha = Math.min(1, (1 - u) * 4); c.font = `600 ${sz}px Fredoka, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle";
      c.lineWidth = 4.5; c.strokeStyle = ART.O; c.lineJoin = "round"; c.strokeText(e.text, e.x, e.y - u * 22); c.fillStyle = e.big ? "#ffd66b" : "#fffaf3"; c.fillText(e.text, e.x, e.y - u * 22); c.restore(); });
  }

  // ---------- the end of a dive ----------
  function lose() {
    if (S.phase === "over") return;
    S.phase = "over"; S.over = { t0: S.t }; S.fly = null; say("");
    const isNew = bank(); save.run = null; store();
    SND.settle();
    setTimeout(() => endCard(isNew), reduce ? 400 : 1700);
  }
  function endCard(isNew) {
    const d = D(), n = S.round - 1;
    $("eInfo").textContent = `${d.name}: ${n ? `${n} layout${n === 1 ? "" : "s"} cleared, ` : ""}${fmt(S.score)} points.`;
    $("eBest").textContent = isNew && S.score > 0 ? `A new best on ${d.name}!` : `Best on ${d.name}: ${fmt(save.best[S.diff] | 0)}`;
    if (window.HOUSE_BOARD) HOUSE_BOARD.button($("eBest"), S.diff);   // the app's Leaderboard button (house/js/leaderboard.js)
    $("ePic").src = endPic();
    $("end").hidden = false; cardAt = performance.now();
    $("againBtn").hidden = true;
  }
  let cardAt = 0;
  function endPic() {
    return ART.pictureURL(null, 132, 96, (cc) => {
      cc.fillStyle = "#1e3a67"; cc.beginPath(); cc.roundRect(2, 2, 128, 92, 16); cc.fill(); cc.strokeStyle = ART.O; cc.lineWidth = 2.5; cc.stroke();
      [[40, 46, 1], [66, 36, 3], [92, 50, 0]].forEach(([x, y, k2], i) => { cc.save(); cc.translate(x, y + i); ART.halo(cc, ART.COL[k2].halo, 15); ART.lantern(cc, k2, 15); cc.restore(); });
      cc.strokeStyle = "rgba(122,78,50,0.9)"; cc.lineWidth = 1.2; cc.beginPath(); cc.moveTo(10, 76); cc.lineTo(122, 76); cc.stroke();
      for (let x = 18; x < 120; x += 14) { cc.beginPath(); cc.ellipse(x, 78, 2.2, 2.8, 0, 0, Math.PI * 2); cc.fillStyle = "#ffb04a"; cc.fill(); cc.strokeStyle = ART.O; cc.lineWidth = 1; cc.stroke(); }
    });
  }

  // ---------- drawing ----------
  const ease = (u) => 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 3);
  function boardOffset() {
    let y = 0;
    if (S.push) { const u = (S.t - S.push.t0) / S.push.dur; if (u >= 1) S.push = null; else y -= G.RH * (1 - ease(u)); }
    if (S.arrive) { const u = (S.t - S.arrive.t0) / S.arrive.dur; if (u >= 1) S.arrive = null; else y -= (G.cy(G.lowest(S.g)) + 80) * (1 - ease(u)); }
    return y;
  }
  function guidePts() {
    const mode = D().guide; if (mode === "none" || S.phase !== "aim" || S.push || S.arrive) return null;
    const key = S.aim.toFixed(4) + "|" + mode + "|" + G.count(S.g) + "|" + S.g.par + "|" + S.g.rows.length;
    if (key === S.guideKey) return S.guide;
    S.guideKey = key;
    const tr = G.trace(S.g, LX, B.LY, S.aim, mode === "full" ? 1 : 0);
    const pts = tr.path, out = []; let acc = 0, total = 0;
    const max = mode === "full" ? 1e9 : 150;
    for (let i = 1; i < pts.length && total < max; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], d = Math.hypot(bx - ax, by - ay);
      let s = acc ? 14 - acc : 14;
      while (s <= d && total + s < max) { out.push([ax + ((bx - ax) * s) / d, ay + ((by - ay) * s) / d, total + s]); s += 14; }
      acc = (acc + d) % 14; total += d;
    }
    S.guide = { dots: out.filter((p) => p[2] > 30), cell: mode === "full" && !tr.cut ? tr.cell : null, max };
    return S.guide;
  }
  function frame(now) {
    const t = now / 1000, dt = Math.min(0.05, t - (S.tl || t)) * PACE; S.tl = t; S.t += dt;
    step(dt);
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0);
    world(c);
    ART.snow(c, view, S.t, Math.round((view.x1 - view.x0) / 9), reduce);
    ART.ventRings(c, B, S.t, reduce);
    bgFish();
    const low = G.lowest(S.g);
    ART.line(c, B, low >= G.LIMIT - 2 && S.phase !== "show");
    // the lanterns: all their light first, then the lanterns on top
    const oy = boardOffset(), g = S.g, dim = S.over ? Math.min(1, (S.t - S.over.t0) / 1.4) : 0;
    c.save(); c.translate(0, oy);
    for (let pass = 0; pass < 2; pass++) {
      G.each(g, (r, cc, v) => {
        const x = G.cx(g, r, cc), y = G.cy(r);
        const a = dim ? 1 - 0.6 * Math.min(1, Math.max(0, dim * 1.6 - (G.LIMIT - r) / G.LIMIT)) : 1;
        if (pass === 0) ART.drawHalo(c, v, x, y, R, (reduce ? 1 : 0.85 + 0.15 * Math.sin(S.t * 1.3 + r * 1.7 + cc)) * a * a, false);
        else { if (a < 1) c.globalAlpha = a; ART.drawCell(c, v, x, y, R, k * dpr); c.globalAlpha = 1; }
      });
    }
    c.restore();
    // the aim guide
    const gd = guidePts();
    if (gd) {
      gd.dots.forEach(([x, y, d]) => { const a = gd.max < 1e8 ? Math.max(0, 1 - d / gd.max) : 1; c.fillStyle = `rgba(255,250,240,${0.75 * a})`; c.beginPath(); c.arc(x, y, 3, 0, Math.PI * 2); c.fill(); });
      if (gd.cell) { const x = G.cx(g, gd.cell[0], gd.cell[1]), y = G.cy(gd.cell[0]); c.beginPath(); c.arc(x, y, R * 0.86, 0, Math.PI * 2); c.setLineDash([5, 5]); c.strokeStyle = "rgba(255,250,240,0.75)"; c.lineWidth = 2.2; c.stroke(); c.setLineDash([]); }
    }
    // the flying lantern
    if (S.fly) { const p = flyPos(S.fly); ART.drawHalo(c, S.fly.k, p[0], p[1], R); ART.drawCell(c, S.fly.k, p[0], p[1], R, k * dpr, { t: S.t }); }
    drawFx();
    // the launcher, its lantern, and the shell with the next one
    const lit = S.phase !== "over";
    ART.launcher(c, LX, B.LY, S.aim);
    if (lit && !S.show) {
      const sw = S.swapT != null ? ease((S.t - S.swapT) / 0.22) : 1;
      const cu = shown("cur"), rr = R * (0.7 + 0.3 * sw) * cu.s;
      if (!S.fly || S.fly.d > 40) { ART.drawHalo(c, cu.k, LX, B.LY, rr); ART.drawCell(c, cu.k, LX, B.LY, rr, k * dpr, { t: S.t }); }
      S.drawn = { cur: cu.k, next: shown("next").k };
    }
    ART.cradle(c, NX, NY + 8, false);
    if (lit && !S.show) { const nx = shown("next"); ART.drawHalo(c, nx.k, NX, NY, R * 0.72 * nx.s); ART.drawCell(c, nx.k, NX, NY, R * 0.72 * nx.s, k * dpr, { t: S.t }); }
    ART.swapArrows(c, NX + 30, NY - 18, 0.8);
    if (S.show) drawShow(S.show);
    requestAnimationFrame(frame);
  }
  function flyPos(f) {
    let i = 1; while (i < f.seg.length - 1 && f.seg[i] < f.d) i++;
    const a = f.pts[i - 1], b = f.pts[i], u = Math.min(1, Math.max(0, (f.d - f.seg[i - 1]) / Math.max(1e-6, f.seg[i] - f.seg[i - 1])));
    return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  }
  function step(dt) {
    if (S.fly) {
      const f = S.fly; f.d += SPEED * dt;
      const p = flyPos(f);
      while (f.bi < f.bounces.length && p[1] <= f.bounces[f.bi]) { f.bi++; SND.bank(); }
      if (f.d >= f.seg[f.seg.length - 1]) { S.fly = null; resolve(f.cell[0], f.cell[1], f.k); }
    }
    S.fx = S.fx.filter((e) => S.t - e.t0 < 0.7);
    S.falls.forEach((e) => { if (S.t < e.t0) return; e.vy += 420 * dt; e.vy *= 1 - 0.6 * dt; e.vx *= 1 - 0.8 * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.rot += e.vr * dt; });
    S.falls = S.falls.filter((e) => S.t - e.t0 < 2.1 && e.y < view.y1 + 40);
    S.floats = S.floats.filter((e) => S.t - e.t0 < 1.3);
    S.shock = (S.shock || []).filter((e) => S.t - e.t0 < 0.9);
  }
  function drawFx() {
    // a burst: a flat gold ring rushing out, with eight rays like the star on the lantern
    (S.shock || []).forEach((e) => { const u = Math.max(0, (S.t - e.t0) / 0.9), rr = R * (1 + u * 4.2), a = 1 - u;
      c.strokeStyle = `rgba(255,200,80,${0.85 * a})`; c.lineWidth = 5 * (1 - u * 0.6); c.beginPath(); c.arc(e.x, e.y, rr, 0, Math.PI * 2); c.stroke();
      c.fillStyle = `rgba(255,210,100,${0.18 * a})`; c.beginPath(); c.arc(e.x, e.y, rr * 0.92, 0, Math.PI * 2); c.fill();
      for (let j = 0; j < 8; j++) { const an = (j / 8) * Math.PI * 2 + 0.2, d0 = rr * 0.55, d1 = rr * 1.12;
        c.strokeStyle = `rgba(255,236,170,${a})`; c.lineWidth = 3; c.lineCap = "round"; c.beginPath(); c.moveTo(e.x + Math.cos(an) * d0, e.y + Math.sin(an) * d0); c.lineTo(e.x + Math.cos(an) * d1, e.y + Math.sin(an) * d1); c.stroke(); } });
    S.fx.forEach((e) => {
      const u = (S.t - e.t0) / 0.6; if (u < 0) { ART.drawCell(c, e.k, e.x, e.y, R, k * dpr); return; }
      const rgb = ART.haloOf(e.k) || "220,220,230";
      if (u < 0.45) { const v = u / 0.45; c.save(); c.globalAlpha = 1 - v; ART.drawCell(c, e.k, e.x, e.y, R * (1 + v * 0.35), k * dpr); c.restore(); }
      c.fillStyle = `rgba(${rgb},${0.35 * (1 - u)})`; c.beginPath(); c.arc(e.x, e.y, R * (0.6 + u * 1.5), 0, Math.PI * 2); c.fill();
      c.strokeStyle = `rgba(${rgb},${0.8 * (1 - u)})`; c.lineWidth = 2.5; c.beginPath(); c.arc(e.x, e.y, R * (0.8 + u * 1.3), 0, Math.PI * 2); c.stroke();
      e.sp.forEach((a) => { const d = R * (0.6 + u * 1.9); c.fillStyle = `rgba(255,250,235,${1 - u})`; c.beginPath(); c.arc(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, 2.6 * (1 - u * 0.6), 0, Math.PI * 2); c.fill(); });
    });
    S.falls.forEach((e) => {
      const age = S.t - e.t0, a = age < 0 ? 1 : Math.max(0, Math.min(1, (2.0 - age) / 0.9));
      c.save(); c.globalAlpha = a; ART.drawHalo(c, e.k, e.x, e.y, R, 0.9, false); ART.drawCell(c, e.k, e.x, e.y, R, k * dpr, { rot: e.rot }); c.restore();
    });
    S.floats.forEach((e) => {
      const u = (S.t - e.t0) / 1.3, sz = e.big ? 26 : 19;
      c.save(); c.globalAlpha = Math.min(1, (1 - u) * 2); c.font = `600 ${sz}px Fredoka, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle";
      c.lineWidth = 4.5; c.strokeStyle = ART.O; c.lineJoin = "round"; c.strokeText(e.text, e.x, e.y - u * 40); c.fillStyle = e.big ? "#ffd66b" : "#fffaf3"; c.fillText(e.text, e.x, e.y - u * 40);
      c.restore();
    });
  }
  // the fish keep to the open water under the lowest lanterns (one row clear), never among them
  function fishBand() { const y0 = G.cy(G.lowest(S.g) + 2) + 10, y1 = B.LINE - 46; return y1 - y0 >= 20 ? [y0, y1] : null; }
  // the fish of the trench drift slowly past behind the lanterns, one at a time
  function bgFish() {
    if (S.show) return;
    const v = view;
    if (!S.fishBg) {
      S.fishGap -= 1 / 60;
      if (S.fishGap > 0 && !reduce) return;
      const kind = KINDS[(S.fishI + (S.bgN = (S.bgN || 0) + 1)) % 3], dir = ART.wob(S.bgN, 51) < 0.5 ? 1 : -1;
      const s = { angler: 0.78, coelacanth: 0.82, oarfish: 0.7 }[kind], ext = kind === "oarfish" ? 300 * s + 30 : 60;
      const band = fishBand(); if (!band) { S.fishGap = 2; return; }
      const y = band[0] + ART.wob(S.bgN, 52) * (band[1] - band[0]);
      S.fishBg = { kind, dir, s, y, x: reduce ? W * 0.3 : (dir > 0 ? v.x0 - 50 : v.x1 + ext), ext, sp: { angler: 11, coelacanth: 14, oarfish: 17 }[kind] };
    }
    const f = S.fishBg;
    if (!reduce) f.x += f.dir * f.sp / 60;
    const band = fishBand(); if (band) f.y += (Math.max(band[0], Math.min(band[1], f.y)) - f.y) * 0.02;   // drift down out of the way as rows push
    const want = S.phase === "over" || !band ? 0 : aiming || S.fly ? 0.3 : 0.42;   // a touch fainter while a shot is lined up or flying
    f.a = (f.a == null ? 0 : f.a); f.a += Math.max(S.phase === "over" || !band ? -1 / 30 : -1 / 120, Math.min(1 / 120, want - f.a));   // a slow, soft change (Jaime, 12-30: no odd fading on each shot)   // a soft shape far behind the play; gone when a dive ends
    if (f.a <= 0) return;
    c.save(); c.globalAlpha = f.a;
    ART.fish(c, f.kind, f.x, f.y + Math.sin(S.t * 0.6) * 6, f.s, reduce ? 0 : S.t, f.dir, 0.6, 0);
    c.restore();
    if (!reduce && ((f.dir > 0 && f.x > v.x1 + f.ext) || (f.dir < 0 && f.x < v.x0 - f.ext - 60))) { S.fishBg = null; S.fishGap = 4 + ART.wob(S.bgN, 53) * 5; }
  }

  // ---------- input ----------
  let aiming = false;
  const hold = HOUSE_KIT.hold({ end: () => { aiming = false; } });
  cv.addEventListener("pointerdown", (e) => {
    if (blocked() || S.show || S.phase === "over") return;
    const [x, y] = toWorld(e);
    if (Math.hypot(x - NX, y - NY) < 34 || Math.hypot(x - (NX + 30), y - (NY - 18)) < 18) { swap(); return; }
    if (!canAim()) return;
    if (!hold.start(e)) return;
    aiming = true; aimAt(x, y);
    try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  });
  cv.addEventListener("pointermove", (e) => {
    if (blocked()) return;
    const [x, y] = toWorld(e);
    if (aiming || (e.pointerType === "mouse" && canAim() && y < B.LY + 20)) aimAt(x, y);
  });
  cv.addEventListener("pointerup", (e) => {
    if (!aiming) return;
    aiming = false; hold.clear();
    const [, y] = toWorld(e);
    if (y > B.LY + 40) return;   // let go down on the sea floor: put it back, no shot
    fire();
  });
  cv.addEventListener("pointercancel", () => { hold.cancel(); aiming = false; });
  document.addEventListener("keydown", (e) => {
    if (blocked() || S.show) return;
    if (e.key === "ArrowLeft") { S.aim = clampAim(S.aim - 0.035); e.preventDefault(); }
    else if (e.key === "ArrowRight") { S.aim = clampAim(S.aim + 0.035); e.preventDefault(); }
    else if (e.key === " " || e.key === "Enter" || e.key === "ArrowUp") { if (document.activeElement && document.activeElement.tagName === "BUTTON") return; fire(); e.preventDefault(); }
    else if (e.key === "ArrowDown" || e.key === "s") { swap(); e.preventDefault(); }
  });

  // ---------- the menu, the end card, How to play ----------
  // the difficulty pill at the top, like every other game: a tap starts a fresh dive on that difficulty
  // (the dive given up still counts for its best, in startRun)
  function diffUI() { document.querySelectorAll("#diffSeg button").forEach((b) => b.setAttribute("aria-checked", b.dataset.d === S.diff ? "true" : "false")); }
  $("diffSeg").addEventListener("click", (e) => { const b = e.target.closest("button[data-d]"); if (!b || (S.show && skipper)) return;
    if (b.dataset.d === S.diff && S.phase !== "over") return; SND.tap(); $("end").hidden = true; startRun(b.dataset.d); });
  $("againBtn").addEventListener("click", () => { SND.tap(); $("end").hidden = true; startRun(S.diff); });
  $("eAgain").addEventListener("click", () => { $("end").hidden = true; startRun(S.diff); });
  // a tap around the end card puts it away, so the last board can be looked at (Dive again stays in the corner)
  $("end").addEventListener("click", (e) => { if (e.target.id === "end" && performance.now() - cardAt > 400) { $("end").hidden = true; $("againBtn").hidden = false; } });

  let hp = 0, hpRaf = 0;
  function helpPage(i) {
    $("marks-btn").setAttribute("aria-checked", ART.cb.marks ? "true" : "false");
    hp = Math.max(0, Math.min(2, i));
    document.querySelectorAll(".hp").forEach((s) => { s.hidden = +s.dataset.p !== hp; });
    document.querySelectorAll("#hpDots i").forEach((d, j) => d.classList.toggle("on", j === hp));
    $("hpBack").disabled = hp === 0; $("hpNext").textContent = hp === 2 ? "Let's dive" : "Next";
  }
  function openHelp() {
    helpPage(0); $("help").showModal(); $("help").scrollTop = 0;
    cancelAnimationFrame(hpRaf);
    const t0 = performance.now();
    const tick = (now) => { if (!$("help").open) return; drawHelp(hp, reduce ? 99 : (now - t0) / 1000); hpRaf = requestAnimationFrame(tick); };
    hpRaf = requestAnimationFrame(tick);
  }
  $("helpBtn").addEventListener("click", openHelp);
  $("help").addEventListener("click", () => $("help").close());   // a tap anywhere closes it
  $("hpBack").addEventListener("click", (e) => { e.stopPropagation(); SND.tap(); helpPage(hp - 1); });
  // the hidden colour-blind option: a little mark on every lantern
  const cbSync = () => $("marks-btn").setAttribute("aria-checked", ART.cb.marks ? "true" : "false");
  cbSync();
  $("marks-btn").addEventListener("click", (e) => { e.stopPropagation(); SND.tap(); ART.setMarks(!ART.cb.marks); cbSync(); S.guideKey = ""; });
  $("hpNext").addEventListener("click", (e) => { e.stopPropagation(); SND.tap(); if (hp === 2) $("help").close(); else helpPage(hp + 1); });
  $("help").addEventListener("close", () => { cancelAnimationFrame(hpRaf); });

  // the How to play pictures, drawn with the game's own art
  function drawHelp(i, t) {
    const cvs = document.querySelector(`.hp-pic[data-pic="${i}"]`); if (!cvs) return;
    const cc = cvs.getContext("2d"); cc.setTransform(2, 0, 0, 2, 0, 0);
    cc.fillStyle = "#1e3a67"; cc.fillRect(0, 0, 300, 150);
    cc.fillStyle = "#1a3460"; cc.fillRect(0, 100, 300, 50);
    const wallL = () => { cc.fillStyle = "#3a4b73"; cc.fillRect(0, 0, 14, 150); cc.fillRect(286, 0, 14, 150); cc.fillRect(0, 0, 300, 8);
      cc.strokeStyle = ART.O; cc.lineWidth = 2; cc.beginPath(); cc.moveTo(14, 150); cc.lineTo(14, 8); cc.lineTo(286, 8); cc.lineTo(286, 150); cc.stroke(); };
    const L = (k2, x, y, r = 11, a = 1) => { cc.save(); cc.globalAlpha = a; cc.translate(x, y); if (ART.haloOf(k2)) ART.halo(cc, ART.haloOf(k2), r); ART.cell(cc, k2, r, t); cc.restore(); };
    wallL();
    if (i === 0) {
      const row = [0, 0, 3, 3, 1, 2, 2, 1, 3, 0, 1, 2]; row.forEach((k2, j) => L(k2, 25 + j * 22.5, 19));
      [3, 1, 2].forEach((k2, j) => L(k2, 170 + j * 22.5, 39));
      // the shot: up to the right wall, a bank, and in beside the gold one
      const P = [[150, 128], [275, 64], [226, 40]];
      const len1 = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]), len2 = Math.hypot(P[2][0] - P[1][0], P[2][1] - P[1][1]);
      for (let d = 12; d < len1 + len2 - 8; d += 9) { const [x, y] = d < len1 ? [P[0][0] + (P[1][0] - P[0][0]) * d / len1, P[0][1] + (P[1][1] - P[0][1]) * d / len1] : [P[1][0] + (P[2][0] - P[1][0]) * (d - len1) / len2, P[1][1] + (P[2][1] - P[1][1]) * (d - len1) / len2];
        cc.fillStyle = "rgba(255,250,240,0.8)"; cc.beginPath(); cc.arc(x, y, 1.7, 0, Math.PI * 2); cc.fill(); }
      const u = (t % 2.4) / 1.6, d = Math.min(1, u) * (len1 + len2);
      const [sx, sy] = d < len1 ? [P[0][0] + (P[1][0] - P[0][0]) * d / len1, P[0][1] + (P[1][1] - P[0][1]) * d / len1] : [P[1][0] + (P[2][0] - P[1][0]) * (d - len1) / len2, P[1][1] + (P[2][1] - P[1][1]) * (d - len1) / len2];
      cc.save(); cc.translate(150, 128); cc.scale(0.5, 0.5); ART.launcher(cc, 0, 0, Math.atan2(P[1][1] - P[0][1], P[1][0] - P[0][0])); cc.restore();
      L(1, sx, sy);
      cc.save(); cc.translate(100, 133); cc.scale(0.5, 0.5); ART.cradle(cc, 0, 8); cc.restore(); L(2, 100, 132, 8); ART.swapArrows(cc, 116, 122, 0.5);
    } else if (i === 1) {
      const top = [2, 3, 0, 0, 3, 2, 2, 3, 0, 3, 2, 0]; top.forEach((k2, j) => { if (j < 4 || j > 6) L(k2, 25 + j * 22.5, 19); });
      // three gold ones popping
      const u = (t % 2.6) / 2.6;
      // three gold ones side by side, lit up as a match, then they pop in a puff of sparks
      [[115, 40], [137.5, 40], [126, 19.5]].forEach(([x, y], j) => {
        if (u < 0.5) { cc.strokeStyle = `rgba(255,236,160,${0.5 + 0.5 * Math.sin(t * 6)})`; cc.lineWidth = 2; cc.beginPath(); cc.arc(x, y, 14, 0, Math.PI * 2); cc.stroke(); L(1, x, y); }
        else if (u < 0.68) { const v = (u - 0.5) / 0.18; for (let q = 0; q < 6; q++) { const an = q * 1.047 + j, d = 6 + v * 12; cc.fillStyle = `rgba(255,236,160,${1 - v})`; cc.beginPath(); cc.arc(x + Math.cos(an) * d, y + Math.sin(an) * d, 2.2, 0, Math.PI * 2); cc.fill(); } } });
      // and the ones that hung from them dropping
      const fall = u < 0.55 ? 0 : (u - 0.55) * 220;
      [[104, 59, 3], [126, 59, 0], [115, 79, 2], [137, 79, 3]].forEach(([x, y, k2], j) => L(k2, x + (j - 1.5) * fall * 0.08, y + fall * (0.8 + j * 0.1), 11, Math.max(0, 1 - fall / 90)));
      L(0, 60, 40); L(2, 230, 40); L(3, 207, 40);
    } else {
      L(ART.BURST, 54, 56, 17); L(ART.RAINBOW, 108, 56, 17);
      cc.fillStyle = "rgba(255,250,240,0.85)"; cc.font = "600 11px Fredoka, sans-serif"; cc.textAlign = "center";
      cc.fillText("burst", 54, 92); cc.fillText("rainbow", 108, 92);
      // the push: rows nudged down towards the line of lights
      const p = reduce ? 1 : Math.min(1, (t % 2.4) / 0.8), y0 = 12 + p * 16;
      [0, 1, 2, 3].forEach((k2, j) => L((k2 + j) % 4, 168 + j * 22.5, y0 + 10));
      [3, 2, 1].forEach((k2, j) => L(k2, 179 + j * 22.5, y0 + 30));
      cc.strokeStyle = ART.O; cc.fillStyle = "#ffc93d"; cc.lineWidth = 2;
      cc.beginPath(); cc.moveTo(266, 62); cc.lineTo(266, 82); cc.lineTo(260, 82); cc.lineTo(269, 94); cc.lineTo(278, 82); cc.lineTo(272, 82); cc.lineTo(272, 62); cc.closePath(); cc.fill(); cc.stroke();
      cc.strokeStyle = "rgba(122,78,50,0.9)"; cc.lineWidth = 1.2; cc.beginPath(); cc.moveTo(158, 110); cc.lineTo(284, 110); cc.stroke();
      for (let x = 166; x < 284; x += 16) { cc.beginPath(); cc.ellipse(x, 112, 2.4, 3, 0, 0, Math.PI * 2); cc.fillStyle = "#ffb04a"; cc.fill(); cc.strokeStyle = ART.O; cc.lineWidth = 1; cc.stroke(); }
    }
  }

  // ---------- sound button and the header ornament ----------
  function soundUI() { const b = $("soundBtn"); b.setAttribute("aria-pressed", SND.on ? "true" : "false"); b.setAttribute("aria-label", SND.on ? "Sound on" : "Sound off"); }
  $("soundBtn").addEventListener("click", () => { SND.set(!SND.on); soundUI(); if (SND.on) SND.tap(); });
  soundUI();
  $("orn").innerHTML = `<svg viewBox="-20 -20 40 40"><g class="bob"><circle r="17" fill="#ffc93d" opacity=".22"/><path d="M-13 3 C-13 -15 13 -15 13 3 Q9.8 8 6.5 3 Q3.2 8 0 3 Q-3.2 8 -6.5 3 Q-9.8 8 -13 3 Z" fill="#ffc93d" stroke="#7a4e32" stroke-width="2.2" stroke-linejoin="round"/><path d="M-7 -4 C-7 -11 7 -11 7 -4" fill="none" stroke="#ffe9a3" stroke-width="2.4" stroke-linecap="round"/></g></svg>`;
  if (window.HOUSE_KIT && HOUSE_KIT.tapSound) HOUSE_KIT.tapSound(() => SND.tap());

  // ---------- start ----------
  window.addEventListener("resize", fit);
  fit();
  const first = !save.help && !q.has("nohelp");
  const qd = q.get("diff");
  if (qd && DIFF[qd]) startRun(qd, q.has("seed") ? +q.get("seed") : undefined);
  else if (!resume()) startRun(DIFF[save.diff] ? save.diff : "easy");
  diffUI();
  if (first) { save.help = 1; store(); openHelp(); }
  requestAnimationFrame(frame);
  document.addEventListener("visibilitychange", () => { if (document.hidden) keep(); });

  // ---------- test switches (the smoke robot and picture tools; they work on the live site too) ----------
  function demoBoard(spec, par = 0) {   // spec: rows of characters: . empty, 0-5 colours, # stone
    S.g = { rows: spec.map((s) => { const r = new Array(G.COLS).fill(null); [...s].forEach((ch, i) => { if (ch === "#") r[i] = G.ROCK; else if (ch !== "." && ch !== " ") r[i] = +ch; }); return r; }), par };
    S.arrive = null; S.push = null; S.guideKey = ""; refreshColours(false); hud();
  }
  window.__tl = {
    S, G,
    // a mid-dive moment with a fish drifting past and the aim guide showing
    demoMid(diff = "easy", seed = 7) {
      startRun(diff, seed); S.arrive = null;
      for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (ART.wob(i, 61) - 0.5) * 1.6; S.aim = a; const tr = G.trace(S.g, LX, B.LY, a); if (tr.cell) { S.fly = null; S.phase = "aim"; resolve(tr.cell[0], tr.cell[1], S.cur); S.cur = S.next; S.next = pick(); } }
      S.fx = []; S.falls = []; S.floats = []; S.push = null; if (S.phase === "settle") { doPush(); S.push = null; } say("");
      S.phase = "aim"; S.aim = -1.2; S.guideKey = ""; S.recol = null;
      const band = fishBand() || [B.LINE - 60, B.LINE - 60];
      S.fishBg = { kind: q.get("fish") || "coelacanth", dir: 1, s: 0.82, y: (band[0] + band[1]) / 2, x: W * 0.42, ext: 60, sp: 0, a: 0.42 };
      return true;
    },
    // a big drop: a gold cluster holds up a long hanging garden; the shot pops the gold and the rest tumbles
    demoDrop() {
      startRun("easy", 3); S.arrive = null;
      demoBoard(["023302330", "....11..", "...2302..", "..3023..", "..20330..", "...32..."]);
      S.cur = 1; S.next = 2; S.fishBg = null;
      resolve(1, 6, 1); S.recol = null;
      return true;
    },
    demoWin() {
      startRun("easy", 5); S.arrive = null;
      demoBoard(["...11....", "...20....", "...302...", "...2.3..."]);
      S.cur = 1; resolve(0, 5, 1);
      return true;
    },
    demoEnd() {
      startRun("medium", 9); S.arrive = null; S.score = 4520; S.round = 3;
      for (let i = 0; i < 6; i++) G.push(S.g, S.dice, 5);
      hud(); lose(); return true;
    },
    aim(a) { S.aim = clampAim(a); S.guideKey = ""; },
    fire, swap,
    // the quick-shot check (Jaime, 2026-12-30): a shot clears the last of one colour, a second shot is tried the moment
    // it lands, then again once the launcher has shown its new colour. Throws if the colour drawn in the launcher at
    // the moment of firing is not the colour the shot flies as and matches as. Resolves "ok".
    async testRecolour() {
      startRun("easy", 11); S.arrive = null; S.fishBg = null; $("help").open && $("help").close();
      demoBoard(["111111111", "11111100", "111.....", "11......"]);
      S.cur = 0; S.next = 0; S.pend = []; S.left = 99; S.recol = null;
      const fail = (m) => { throw new Error("Trench Lights recolour test: " + m); };
      const frame1 = () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
      const until = async (f, ms = 4000) => { const t0 = performance.now(); while (!f()) { if (performance.now() - t0 > ms) fail("timed out"); await frame1(); } };
      // an aim whose shot lands by the two dark lanterns and pops all three
      let aim = null;
      for (let a = -Math.PI + 0.14; a < -0.14 && aim == null; a += 0.004) {
        const tr = G.trace(S.g, LX, B.LY, a); if (!tr.cell) continue;
        const g2 = G.copy(S.g); G.land(g2, tr.cell[0], tr.cell[1], 0);
        if (!G.colours(g2).includes(0) && G.count(g2) > 0) aim = a;
      }
      if (aim == null) fail("no aim clears the colour");
      await frame1();
      S.aim = aim; fire(); if (!S.fly || S.fly.k !== 0) fail("the first shot did not fly as colour 0");
      await until(() => !S.fly);
      if (G.colours(S.g).includes(0)) fail("colour 0 is still on the board");
      if (S.cur === 0 || S.next === 0) fail("the launcher still holds a colour that left the board");
      S.aim = -Math.PI / 2; fire();   // the instant it lands: must wait for the change to show
      if (S.fly) fail("a shot went out before the new colour was shown");
      await until(() => !recolouring());
      await frame1();
      const saw = S.drawn && S.drawn.cur;
      if (saw !== S.cur) fail(`the launcher draws ${saw} but holds ${S.cur}`);
      fire(); if (!S.fly) fail("the shot after the change did not go");
      if (S.fly.k !== saw || S.fly.shown !== saw) fail(`drawn ${saw}, flew as ${S.fly.k}`);
      await until(() => !S.fly);
      const became = S.landed && S.landed.became;
      if (became !== saw) fail(`drawn ${saw}, matched as ${became}`);
      return "ok";
    },
    skip() { if (skipper) skipper(); },
  };
  if (q.get("demo") === "mid") window.__tl.demoMid(q.get("diff") || "easy", +(q.get("seed") || 7));
  else if (q.get("demo") === "drop") window.__tl.demoDrop();
  else if (q.get("demo") === "win") window.__tl.demoWin();
  else if (q.get("demo") === "end") window.__tl.demoEnd();
})();
