/* Tide Peekers (Mole Pop until 2027-01-02): nine tide pools at low tide. Creatures peek out; tap them before they duck. Leave
   the clam to mind its pearl. Creatures in tide-art.js, the beach in pool.js, sounds in sound.js. Everything the feel depends on is in TUNE. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const A = window.TP_ART, SND = window.SND;
  const reduced = () => !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, rnd = (a, b) => a + Math.random() * (b - a);
  const ramp = (pts, q) => { for (let i = 1; i < pts.length; i++) if (q <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], (q - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])); return pts[pts.length - 1][1]; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  // ---------------- the feel: every number lives here ----------------
  // Tuned for a fingertip, which is much quicker than a mallet: short windows, creatures that duck early, a clam to leave alone,
  // and a speed ramp over the round: gentle for the first 15 s, then climbing to full chaos by about 37 s (Jaime: the chaos should come sooner) (Jaime found the first
  // tuning too easy: 3005 on her first go, none got away). p below is how far through the round we are (0 to 1).
  // A ramp written as [[p, value], ...] runs straight between its points.
  const TUNE = {
    round: 50,                 // seconds a round lasts
    gap: [[0, 0.85], [0.3, 0.62], [0.75, 0.28], [1, 0.26]],   // seconds between pop-ups (each one varies by a quarter); first half as before
    up: [[0, 0.95], [0.3, 0.78], [0.75, 0.52], [1, 0.5]],    // seconds a creature stays fully up; first half as before, a little shorter late
    maxUp: [[0, 2], [0.12, 3], [0.3, 4], [0.5, 5]],   // how many can be up at once, from p onwards
    rise: 0.12, fall: 0.15,    // seconds to come up and to duck
    hitFrom: 0.28,             // a tap counts once a critter is this far up (and all the way down again)
    quick: { from: 0.1, chance: [0.15, 0.38], k: 0.5 },   // some duck early: this share of their window
    gold: { from: 0.1, chance: 0.06, up: [0.66, 0.48], pts: 50 },
    hermit: { from: 0.18, chance: 0.13, k: 1.5, pts: 25, more: 0.45 },   // two taps: it tucks into its shell, then the pop (more: extra time after the first)
    clam: { from: 0.08, chance: [[0, 0.1], [0.3, 0.14], [0.75, 0.22], [1, 0.23]], up: [1.3, 0.95], thanks: 5, cost: 25,
      two: 0.4,                // from here on two clams may be up at once
      swap: { from: 0.3, chance: [0.1, 0.25], after: 0.06 } },   // late on, a clam sometimes comes up right where a creature just ducked
    hurry: 10, hurryK: 0.78,   // the last 10 seconds come faster
    combo: [6, 15],            // pops in a row for x2 and for x3
    pts: 10,
  };
  const GRACE = 1.2;           // seconds before a tap may skip a show
  const DOWN = 118;            // hole units a critter sinks to hide

  // ---------------- saves ----------------
  const KEY = "molepop.v1";
  let SAVE = {};
  try { const s = JSON.parse(localStorage.getItem(KEY) || "{}"); if (s && typeof s === "object" && !Array.isArray(s)) SAVE = s; } catch (e) { SAVE = {}; }
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(SAVE)); } catch (e) { /* private mode: play on */ } };
  if (typeof SAVE.sound !== "boolean") SAVE.sound = true;
  if (typeof SAVE.music !== "boolean") SAVE.music = true;
  if (!(Number.isFinite(SAVE.best) && SAVE.best > 0 && SAVE.best < 1e6)) delete SAVE.best;
  const okCur = (c) => c && typeof c === "object" && Number.isFinite(c.left) && c.left > 0.5 && c.left <= TUNE.round && Number.isInteger(c.score) && c.score >= 0 && c.score < 1e6
    && Number.isInteger(c.popped) && c.popped >= 0 && Number.isInteger(c.gold) && c.gold >= 0 && Number.isInteger(c.bestX) && c.bestX >= 1 && c.bestX <= 3;
  if (!okCur(SAVE.cur)) delete SAVE.cur;
  SND.set(SAVE.sound); SND.music.set(SAVE.music);
  window.HOUSE_KIT && HOUSE_KIT.tapSound(() => SND.tap());

  // ---------------- the holes ----------------
  const stage = $("stage"), field = $("field"), fxl = $("fx");
  const holes = [];
  for (let i = 0; i < 9; i++) {
    const d = document.createElement("div"); d.className = "mp-cell"; d.innerHTML = A.pool(i);
    field.appendChild(d);
    const svg = d.firstElementChild;
    holes.push({ i, el: d, crit: svg.querySelector("[data-crit]"), ripple: svg.querySelector("[data-ripple]"), calm: svg.querySelector("[data-calm]"),
      kind: null, id: "", face: "", st: "down", t: 0, upFor: 0, hits: 0, k: 0, sq: 0, wob: 0, x: 0, y: 0, s: 1, drawn: "" });
  }
  function dress(h, kind, face) {
    const id = kind ? (A.ID[kind] || h.id) : "";
    if (h.drawn === id + face) return;   // the drawing only changes when the critter or its face does: nothing re-pops
    h.drawn = id + face; h.face = face; h.tr = "";
    h.crit.innerHTML = id ? `<g>${A.critter(id, face)}</g>` : ""; h.mv = h.crit.firstChild;
    h.ripple.innerHTML = id ? A.ripple(id) : ""; h.calm.style.display = id ? "none" : "";   // the water itself stays put
  }
  function place(h) {
    const dy = DOWN * (1 - h.k), sq = h.sq, wob = h.wob;
    const sx = 1 + 0.1 * sq, sy = 1 - 0.14 * sq, wx = wob ? Math.sin(wob * 40) * 3 * Math.min(1, wob * 4) : 0;
    const tr = `translate(${wx.toFixed(2)} ${dy.toFixed(2)}) translate(60 122) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(-60 -122)`;
    if (h.tr === tr) return; h.tr = tr;
    if (h.mv) h.mv.setAttribute("transform", tr);
    h.ripple.style.visibility = h.k > 0.12 ? "" : "hidden";
  }

  // ---------------- layout ----------------
  let W = 360, H = 520, sand = 150, S = 1;
  function layout() {
    const r = stage.getBoundingClientRect();
    W = Math.max(200, Math.round(r.width)); H = Math.max(220, Math.round(r.height));
    // One size for every pool (S = px per pool unit), as wide as the beach allows. The back row's pools sit 75 units below the
    // water's edge (heads may reach over the sea), the rows are 108 to 150 units apart, and the front rim stops 10 px above
    // the bottom edge. Sky and sea take what is left (a fifth to a third of the stage).
    S = Math.min(W / 380, 2.3);
    const need = (h, gap) => 10 + 75 * h + 2 * gap * h + 34 * h;
    sand = Math.round(clamp(H - need(S, 120), H * (W > H * 1.4 ? 0.27 : 0.2), H * 0.34));   // a wide, short stage keeps enough sky for the lighthouse
    if (H - sand < need(S, 108)) S = (H - sand - 10) / (75 + 216 + 34);
    const sp = clamp((H - sand - 10 - 109 * S) / 2, 108 * S, 150 * S), gx = clamp((W - 360 * S) / 4, 5 * S, 56 * S);
    const top = sand + 75 * S + Math.max(0, (H - sand - 10 - 109 * S - 2 * sp) / 2);
    const left = (W - 360 * S - 2 * gx) / 2;
    holes.forEach((h, i) => {
      const c = i % 3, row = Math.floor(i / 3);
      h.x = left + c * (120 * S + gx) + 60 * S; h.y = top + row * sp; h.s = S;   // (x, y): the water's middle, in stage px
      Object.assign(h.el.style, { left: (h.x - 60 * S).toFixed(1) + "px", top: (h.y - 140 * S).toFixed(1) + "px", width: (120 * S).toFixed(1) + "px", height: (170 * S).toFixed(1) + "px", zIndex: 2 + row });
    });
    $("scene").innerHTML = A.scene(W, H, sand, reduced(), holes.map((h) => [h.x, h.y, h.s]));
    boat = $("scene").querySelector(".tp-boat");
    cv.width = Math.round(W * DPR()); cv.height = Math.round(H * DPR());
  }
  const DPR = () => Math.min(3, window.devicePixelRatio || 1);
  const cv = $("show"), ctx = cv.getContext("2d");
  let boat = null, boatT = 0;
  new ResizeObserver(() => layout()).observe(stage);

  // ---------------- the round ----------------
  // phase: menu | ready | play | show | end
  let phase = "menu", G = null, clock = 0, readyT = 0, nextPop = 0, idleNext = 1.2, lastHoles = [], show = null, lastTick = -1, hintT = 0;
  const p = () => (G ? clamp(1 - G.left / TUNE.round, 0, 1) : 0);
  const mult = () => (!G ? 1 : G.run >= TUNE.combo[1] ? 3 : G.run >= TUNE.combo[0] ? 2 : 1);
  function hint(text, hold = 2.6) { $("hint").textContent = text; hintT = hold; }
  const HINTS = { start: "Tap the creatures, but leave the pearl be!", idle: "Tap as many creatures as you can!" };

  function hud() {
    const n = Math.ceil((G ? G.left : TUNE.round) - 1e-6);
    $("clock").textContent = Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");
    $("clockPill").classList.toggle("hurry", !!G && G.left <= TUNE.hurry && phase === "play");
    $("score").textContent = String(G ? G.score : 0);
    const m = mult(), chip = $("combo");
    if (m > 1) chip.textContent = "Combo x" + m; chip.classList.toggle("on", m > 1);
  }
  function menu() {
    phase = "menu"; G = null; show = null; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    $("endCard").hidden = true; $("startCard").hidden = false; $("skip").classList.remove("on"); SND.music.rest(false);
    $("contBtn").hidden = !SAVE.cur;
    $("bestLine").hidden = !SAVE.best; $("bestLine").textContent = SAVE.best ? `Your best: ${SAVE.best}` : "";
    for (const h of holes) if (h.st !== "down") { h.st = "fall"; h.t = 0; }
    hint(HINTS.idle, 0); hud();
  }
  function start(cur) {
    G = cur ? { ...cur, run: 0 } : { left: TUNE.round, score: 0, popped: 0, gold: 0, bestX: 1, run: 0, daisyLeft: 0 };
    G.daisyLeft = G.daisyLeft | 0;
    $("startCard").hidden = true; $("endCard").hidden = true; show = null;
    for (const h of holes) { h.swapAt = 0; if (h.st !== "down") { h.st = "fall"; h.t = 0; } }
    phase = "ready"; readyT = 0; nextPop = 0; lastHoles = []; lastTick = -1;
    $("sign").textContent = "Ready?"; $("sign").className = "sign on";
    SND.ready(false); hint(HINTS.start, 0); hud(); keep();
  }
  function keep() { if (!G || phase === "show" || phase === "end") return; SAVE.cur = { left: Math.round(G.left * 10) / 10, score: G.score, popped: G.popped, gold: G.gold, bestX: G.bestX, daisyLeft: G.daisyLeft }; if (!okCur(SAVE.cur)) delete SAVE.cur; persist(); }
  // a pause (Settings, How to play, leaving the app) comes back through "Ready? Splash!", so no creature is lost while away
  function pauseBack() { if (phase === "play") { phase = "ready"; readyT = 0; $("sign").textContent = "Ready?"; $("sign").className = "sign on"; SND.ready(false); } }

  function maxUp() { let m = 2; for (const [from, n] of TUNE.maxUp) if (p() >= from) m = n; return m; }
  function popOne() {
    const busy = holes.filter((h) => h.st !== "down").length;
    if (busy >= maxUp()) return false;
    const free = holes.filter((h) => h.st === "down" && !lastHoles.includes(h.i));
    if (!free.length) return false;
    const h = pick(free), q = p(), T = TUNE;
    lastHoles.push(h.i); if (lastHoles.length > 2) lastHoles.shift();
    const clamRoom = holes.filter((x) => x.kind === "clam" && x.st !== "down").length < (q >= T.clam.two ? 2 : 1);
    let kind = "peek", r = Math.random();
    if (q >= T.gold.from && r < T.gold.chance) kind = "gold";
    else if (q >= T.clam.from && clamRoom && (r -= T.gold.chance) < ramp(T.clam.chance, q)) kind = "clam";
    else if (q >= T.hermit.from && Math.random() < T.hermit.chance) kind = "hermit";
    let up = ramp(T.up, q) * rnd(0.85, 1.15);
    if (kind === "gold") up = lerp(T.gold.up[0], T.gold.up[1], q);
    else if (kind === "clam") up = lerp(T.clam.up[0], T.clam.up[1], q);
    else if (kind === "hermit") up *= T.hermit.k;
    else if (q >= T.quick.from && Math.random() < lerp(T.quick.chance[0], T.quick.chance[1], q)) up *= T.quick.k;
    rise(h, kind, up);
    if (kind === "gold") SND.goldUp();
    return true;
  }
  // who is in the pool: one of the nine, never one that is already up somewhere, nor the last this pool had
  function who(h) { const up = holes.filter((x) => x !== h && x.st !== "down").map((x) => x.id), free = A.PEEKERS.filter((id) => id !== h.id && !up.includes(id)); return pick(free.length ? free : A.PEEKERS); }
  function rise(h, kind, up, id) { h.kind = kind; h.id = A.ID[kind] || id || who(h); h.st = "rise"; h.t = 0; h.upFor = up; h.hits = 0; h.sq = 0; h.wob = 0; h.scored = false; dress(h, kind, "up"); }

  // ---------------- taps ----------------
  function reach(h) {   // the box a tap may land in, in stage px: the critter as it is now, plus a forgiving margin
    const s = h.s, tall = 100;
    return { x0: h.x - 62 * s, x1: h.x + 62 * s, y0: h.y - (tall * h.k + 14) * s, y1: h.y + 26 * s, cy: h.y - 46 * s * h.k };
  }
  function tapAt(x, y) {
    if (phase !== "play") return;
    let best = null, bd = 1e9;
    for (const h of holes) {
      if (!(h.st === "rise" || h.st === "up" || h.st === "fall") || h.k < TUNE.hitFrom) continue;
      const b = reach(h); if (x < b.x0 || x > b.x1 || y < b.y0 || y > b.y1) continue;
      const d = Math.hypot(x - h.x, y - b.cy); if (d < bd) { bd = d; best = h; }
    }
    if (best) return hit(best);
    // nothing up there: a little splash if the tap was on a pool
    for (const h of holes) if (Math.abs(x - h.x) < 58 * h.s && Math.abs(y - h.y) < 30 * h.s) { SND.dirt(); puff(h); return; }
  }
  function hit(h) {
    if (h.kind === "clam") {
      dress(h, "clam", "shut"); h.wob = 0.35; h.st = "fall"; h.t = -0.3; h.scored = true;   // it snaps shut, wobbles, then sinks
      SND.daisy();
      const lost = mult() > 1, cost = Math.min(G.score, TUNE.clam.cost); G.run = 0; G.score -= cost; hud();
      hint(pick(lost ? ["Oops, that's the clam! The combo starts again.", "Snap! Leave the clam to mind its pearl."] : ["Oops, that's the clam! It's minding its pearl.", "Snap! Tap the creatures, not the pearl."]));
      floater(h, cost ? "Snap! -" + cost : "Snap!", "clam");
      return;
    }
    if (h.kind === "hermit" && h.hits === 0) {   // the hermit crab tucks into its shell first
      h.hits = 1; SND.pot(); dress(h, "hermit", "hide"); puff(h);
      if (h.st === "up") h.t = Math.min(h.t, Math.max(0, h.upFor - TUNE.hermit.more)); else if (h.st === "fall") { h.st = "up"; h.t = Math.max(0, h.upFor - TUNE.hermit.more); }
      h.sq = 0.6;
      if (!SAVE.sawHermit) { SAVE.sawHermit = true; persist(); hint("It tucked into its shell! Tap again to get it."); }
      return;
    }
    const before = mult();
    G.run++; G.popped++;
    const m = mult(), base = h.kind === "gold" ? TUNE.gold.pts : h.kind === "hermit" ? TUNE.hermit.pts : TUNE.pts, pts = base * m;
    G.score += pts; if (m > G.bestX) G.bestX = m;
    if (h.kind === "gold") { G.gold++; SND.gold(); } else SND.bonk(Math.min(7, G.run - 1));
    if (m > before) { SND.combo(m); const c = $("combo"); c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump"); hint(m === 3 ? "Combo x3! Every tap is worth triple." : "Combo x2! Keep tapping, don't let one get away."); }
    else if (h.kind === "gold" && !SAVE.sawGaribaldi) { SAVE.sawGaribaldi = true; persist(); hint("A gold garibaldi! Worth 50 points."); }
    h.st = "bonk"; h.t = 0; h.scored = true; h.sq = 1;
    dress(h, h.kind, "bonk"); burst(h, h.kind === "gold");
    floater(h, "+" + pts, h.kind === "gold" ? "gold" : m > 1 ? "combo" : "");
    hud();
  }
  stage.addEventListener("pointerdown", (e) => {
    if (e.target.closest && e.target.closest("button, a, .card")) return;
    const r = stage.getBoundingClientRect();
    if (phase === "play") { e.preventDefault(); tapAt(e.clientX - r.left, e.clientY - r.top); }
  });

  // ---------------- little effects (each made once and removed when done: nothing replays) ----------------
  function fxNode(cls, html, x, y, life) {
    const d = document.createElement("div"); d.className = "mp-fx " + cls; d.innerHTML = html;
    d.style.left = x.toFixed(1) + "px"; d.style.top = y.toFixed(1) + "px"; d.style.setProperty("--s", S.toFixed(3));
    fxl.appendChild(d); setTimeout(() => d.remove(), life);
    return d;
  }
  function floater(h, text, kind) { fxNode("float " + kind, "", h.x, h.y - 100 * h.s, 900).textContent = text; }
  function burst(h, gold) {
    fxNode("burst", `<svg viewBox="-60 -60 120 120">${A.BURST}</svg>`, h.x, h.y - 52 * h.s, 420);
    fxNode("stars", `<svg viewBox="-50 -30 100 50">${A.STARS(gold)}</svg>`, h.x, h.y - 96 * h.s, 650);
  }
  function puff(h) { fxNode("puff", A.SPLASH, h.x, h.y - 6 * h.s, 520); }

  // ---------------- the loop ----------------
  const paused = () => document.hidden || !!document.querySelector("dialog[open]");
  function stepHoles(dt) {
    const T = TUNE;
    for (const h of holes) {
      if (h.st === "down") continue;
      h.t += dt; if (h.wob > 0) h.wob = Math.max(0, h.wob - dt);
      if (h.st === "rise") {
        const k = clamp(h.t / T.rise, 0, 1);
        h.k = reduced() ? k : 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);   // a little pop past the top, then settles
        if (k >= 1) { h.st = "up"; h.t = 0; h.k = 1; }
      } else if (h.st === "up") {
        h.k = 1;
        if (h.show) { if (!reduced()) h.k = 1 - 0.07 * Math.max(0, Math.sin((clock - h.show) * Math.PI * 2 / 0.96)); continue; }   // bobbing to the show's beat
        if (h.t >= h.upFor) { h.st = "fall"; h.t = 0; }
      } else if (h.st === "bonk") {
        h.sq = Math.max(0, 1 - h.t / 0.16);
        if (h.t >= 0.17) { h.st = "fall"; h.t = 0; }
      } else if (h.st === "fall") {
        if (h.t < 0) continue;   // the clam's wobble before it goes
        const k = clamp(h.t / T.fall, 0, 1); h.k = Math.min(h.k, 1 - k * k);
        if (k >= 1) { done(h); continue; }
      }
      if (h.sq > 0 && h.st !== "bonk") h.sq = Math.max(0, h.sq - dt * 5);
    }
  }
  function done(h) {
    h.st = "down"; h.k = 0; h.show = 0;
    if (G && phase === "play" && !h.scored) {
      if (h.kind === "clam") {   // left alone: a few points for letting it be
        G.score += TUNE.clam.thanks; G.daisyLeft++; SND.thanks(); floater(h, "+" + TUNE.clam.thanks, "thanks"); hud();
        if (G.daisyLeft === 1 && !SAVE.sawPearl) { SAVE.sawPearl = true; persist(); hint("The clam kept its pearl safe: +5!"); }
      } else if (G.run > 0) {     // one got away: the combo starts again, softly
        const had = mult() > 1; G.run = 0; hud();
        if (had) hint(pick(["One got away! The combo starts again.", "Oops, that one ducked. Combo back to x1."]));
      }
    }
    const was = h.kind;
    h.kind = null; dress(h, null, "");
    const sw = TUNE.clam.swap, q = p();
    if (G && phase === "play" && was && was !== "clam" && q >= sw.from && Math.random() < lerp(sw.chance[0], sw.chance[1], (q - sw.from) / (1 - sw.from))
      && holes.filter((x) => x.kind === "clam" && x.st !== "down").length < (q >= TUNE.clam.two ? 2 : 1)) h.swapAt = clock + sw.after;
  }
  function update(dt) {
    if (paused()) return;
    clock += dt;
    if (hintT > 0) { hintT -= dt; if (hintT <= 0 && phase === "play") $("hint").textContent = HINTS.start; }
    if (boat && !reduced()) { boatT += dt; boat.setAttribute("transform", `translate(${(Math.sin(boatT * 0.21) * 9 * S).toFixed(1)} ${(Math.sin(boatT * 1.5) * 1.6).toFixed(2)})`); }   // the little boat rides the swell
    if (phase === "menu" && !reduced()) {   // a little life behind the start card: a creature peeks now and then
      idleNext -= dt;
      if (idleNext <= 0) { idleNext = rnd(1.6, 3.2); const free = holes.filter((h) => h.st === "down"); if (free.length) rise(pick(free), Math.random() < 0.1 ? "gold" : "peek", rnd(0.9, 1.5)); }
    }
    if (phase === "ready") {
      readyT += dt;
      if (readyT >= 0.7 && $("sign").textContent !== "Splash!") { $("sign").textContent = "Splash!"; SND.ready(true); }
      if (readyT >= 1.25) { phase = "play"; $("sign").className = "sign"; nextPop = clock + 0.15; SND.music.start(); }
    }
    if (phase === "play") {
      G.left = Math.max(0, G.left - dt);
      const sec = Math.ceil(G.left);
      if (sec !== lastTick) { lastTick = sec; if (sec <= 5 && sec > 0) SND.tick(); if (sec === TUNE.hurry) hint("Ten seconds left! Here comes the tide!"); keep(); hud(); }
      for (const h of holes) if (h.swapAt && clock >= h.swapAt) { h.swapAt = 0; if (h.st === "down" && holes.filter((x) => x.st !== "down").length < maxUp()) rise(h, "clam", lerp(TUNE.clam.up[0], TUNE.clam.up[1], p())); }
      if (clock >= nextPop) {
        if (popOne()) nextPop = clock + ramp(TUNE.gap, p()) * rnd(0.75, 1.25) * (G.left <= TUNE.hurry ? TUNE.hurryK : 1);
        else nextPop = clock + 0.08;
      }
      if (G.left <= 0) return timeUp();
    }
    stepHoles(dt);
    if (show) stepShow(dt);
    for (const h of holes) place(h);
  }

  // ---------------- the end show ----------------
  // Every round ends with a show: the creatures duck, a beach sign comes up from behind the sand, creatures peek out of
  // every pool in a ripple, each singing a note, shells and little stars fly, and the score counts up. A new best is longer and bigger:
  // the gold garibaldi in the middle pool and five bursts (no whirling: Jaime dislikes spins). Taps skip it after 1.2 s.
  const SHOWS = {
    best: { word: "NEW BEST!", dur: 8.0, bursts: [0.7, 1.9, 3.1, 4.3, 5.5], beats: [[0.02, "medium"], [1.94, "light"], [3.86, "medium"], [5.78, "light"]], tune: "show" },
    done: { word: "TIME'S UP!", dur: 5.2, bursts: [0.9, 2.4], beats: [[0.02, "medium"], [1.6, "light"]], tune: "done" },
  };
  const RIPPLE = [4, 1, 5, 7, 3, 0, 2, 8, 6];   // from the middle pool outwards
  const RIPPLE_WHO = ["shrimp", "star", "urchin", "sculpin", "octopus", "crab", "sunstar", "brittle", "anemone"];
  function timeUp() {
    phase = "show"; SND.bell(); SND.music.rest(true);
    G.left = 0; hud();
    delete SAVE.cur;
    G.oldBest = SAVE.best | 0; G.newBest = G.score > 0 && G.score > G.oldBest;
    if (G.newBest) SAVE.best = G.score;
    SAVE.games = (SAVE.games | 0) + 1; persist();
    const kind = G.newBest ? "best" : "done", still = reduced();
    let d = SHOWS[kind]; if (still) d = Object.assign({}, d, { dur: 2.6, bursts: [], beats: d.beats.slice(0, 1) });
    show = { kind, d, t: 0, at: performance.now(), bits: [], fired: 0, beat: 0, waved: 0, still, lastCount: -1, tuned: false };
    for (const h of holes) if (h.st !== "down") { h.st = "fall"; h.t = 0; h.scored = true; }
    $("sign").className = "sign"; hint(G.newBest ? "A new best! Look at them all!" : "Time's up! What a busy tide pool.", 0);
  }
  function stepShow(dt) {
    const s = show, d = s.d; s.t += dt;
    if (!s.tuned && s.t >= 0.35) { s.tuned = true; if (d.tune === "show") SND.show(); else SND.done(); }
    while (s.beat < d.beats.length && s.t >= d.beats[s.beat][0] + 0.35) { SND.buzz(d.beats[s.beat][1]); s.beat++; }
    // the ripple: one creature per pool, from the middle out (a gold one in the middle for a new best)
    while (!s.still && s.waved < 9 && s.t >= 0.5 + s.waved * 0.13) {
      const h = holes[RIPPLE[s.waved]];
      if (h.st === "down") { rise(h, s.waved === 0 && s.kind === "best" ? "gold" : "peek", 99, RIPPLE_WHO[s.waved]); h.show = clock + s.waved * 0.08; SND.sing(s.waved); }
      s.waved++;
    }
    while (s.fired < d.bursts.length && s.t >= d.bursts[s.fired]) { s.fired++; confetti(); SND.cannon(); }
    for (const b of s.bits) { b.vy += H * 1.25 * dt; b.vx *= 1 - 0.9 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; }
    s.bits = s.bits.filter((b) => b.y < H + 30);
    if (s.t > GRACE) $("skip").classList.add("on");
    drawShow();
    if (s.t >= d.dur) endShow();
  }
  const INKS = ["#ff8a7a", "#ffb0c0", "#ffd45e", "#8fdbe6", "#fffaf3"];
  function confetti() {
    for (const side of [-1, 1]) for (let i = 0; i < 18; i++) {
      const a = -Math.PI / 2 + side * (0.2 + Math.random() * 0.55), v = H * (0.8 + Math.random() * 0.55);
      show.bits.push({ x: W / 2 - side * W * 0.47, y: H, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6, vr: (Math.random() - 0.5) * 3, c: INKS[i % 5], k: i % 3, s: (5 + Math.random() * 4) * Math.max(1, S) });
    }
  }
  function starPath(c, r) { for (let i = 0; i < 5; i++) { const a = (k) => (i + k) * Math.PI * 2 / 5, x = (k, q) => Math.cos(a(k)) * r * q, y = (k, q) => Math.sin(a(k)) * r * q; if (!i) c.moveTo(x(-0.5, 0.55), y(-0.5, 0.55)); c.bezierCurveTo(x(-0.16, 1.25), y(-0.16, 1.25), x(0.16, 1.25), y(0.16, 1.25), x(0.5, 0.55), y(0.5, 0.55)); } c.closePath(); }
  function shellPath(c, r) { c.moveTo(-r * 0.4, r * 0.7); c.lineTo(-r, -r * 0.15); c.bezierCurveTo(-r, -r * 1.2, r, -r * 1.2, r, -r * 0.15); c.lineTo(r * 0.4, r * 0.7); c.closePath(); }
  function drawShow() {
    const s = show, d = s.d, t = s.t, k = DPR(), out = clamp((d.dur - t) / 0.35, 0, 1);
    ctx.setTransform(k, 0, 0, k, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    // the beach sign comes up from behind the sand, with a little bounce; the score counts up on it
    const up = s.still ? 1 : clamp((t - 0.1) / 0.45, 0, 1), e = up >= 1 ? 1 : 1 + 2.4 * Math.pow(up - 1, 3) + 1.4 * Math.pow(up - 1, 2);
    const bw = Math.min(W * 0.86, 400), bh = Math.min(bw * 0.52, W > H * 1.4 ? sand * 0.78 : Math.max(sand * 0.9, H * 0.3)), drop = (1 - e) * bh * 1.25 + (1 - out) * bh * 1.4;
    const rest = Math.max(8, sand - bh - Math.min(10, sand * 0.05)), x0 = W / 2 - bw / 2, y0 = rest + drop;   // (on a short stage it hangs over the back row)
    const F = (w, px) => `${w} ${px.toFixed(1)}px Fredoka, "Trebuchet MS", sans-serif`;
    const foot = Math.max(sand + 2, rest + bh + 2);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, foot); ctx.clip();   // it rises from behind the sand line
    ctx.lineWidth = 3; ctx.strokeStyle = A.O;
    for (const sx of [-0.3, 0.3]) { ctx.fillStyle = "#c99560"; ctx.beginPath(); ctx.rect(W / 2 + sx * bw - 6, y0 + bh - 4, 12, sand - (y0 + bh) + 10); ctx.fill(); ctx.stroke(); }
    rr(x0, y0, bw, bh, 18, s.kind === "best" ? "#ffd45e" : "#8ed3e6", 3);
    rr(x0 + 8, y0 + 8, bw - 16, bh - 16, 12, "#fffaf3", 2.4);
    const word = d.word; let px = bh * 0.3;
    ctx.font = F(600, px);
    px *= Math.min(1, (bw - 48) / (ctx.measureText(word).width * 1.08)); ctx.font = F(600, px);
    const ws = [...word].map((ch) => ctx.measureText(ch).width + px * 0.04), tot = ws.reduce((a, b) => a + b, 0);
    let x = W / 2 - tot / 2; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    [...word].forEach((ch, i) => {
      const hop = s.still ? 0 : Math.max(0, Math.sin(t * 5 - i * 0.6)) * px * 0.13;
      ctx.fillStyle = i % 2 ? "#2b8580" : "#e8705a"; ctx.fillText(ch, x + ws[i] / 2, y0 + bh * 0.36 - hop); x += ws[i];
    });
    const kc = s.still ? 1 : clamp((t - 1.0) / (s.kind === "best" ? 2.2 : 1.3), 0, 1), ec = 1 - Math.pow(1 - kc, 2);
    ctx.fillStyle = "#f0e2cc"; ctx.fillRect(x0 + bw * 0.2, y0 + bh * 0.56, bw * 0.6, 2.5);
    ctx.fillStyle = "#7a4e32"; ctx.font = F(600, bh * 0.22); ctx.fillText(`${Math.round(G.score * ec)} points`, W / 2, y0 + bh * 0.74);
    ctx.restore();
    const step = Math.floor(ec * 14); if (kc > 0 && kc < 1 && step !== s.lastCount) { s.lastCount = step; SND.count(step % 8); }
    // little stars, drops and shells
    for (const b of s.bits) {
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r); ctx.fillStyle = b.c; ctx.strokeStyle = A.O; ctx.lineWidth = 1.4;
      ctx.beginPath();
      if (b.k === 0) starPath(ctx, b.s); else if (b.k === 1) ctx.ellipse(0, 0, b.s * 0.6, b.s * 0.6, 0, 0, 7); else shellPath(ctx, b.s * 0.8);
      ctx.fill(); ctx.stroke(); ctx.restore();
    }
  }
  function rr(x, y, w, h, r, fill, lw) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = A.O; ctx.stroke(); }
  function endShow() {
    if (!show) return;
    show = null; $("skip").classList.remove("on");
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    for (const h of holes) if (h.st !== "down") { h.st = "fall"; h.t = 0; h.show = 0; }
    phase = "end";
    $("endTitle").textContent = G.newBest ? "New best!" : "Time's up!";
    $("endScore").textContent = `You scored ${G.score}`;
    $("endSub").textContent = G.newBest ? (G.oldBest ? `You beat your old best of ${G.oldBest}. Hooray!` : "Your very first best. Hooray!")
      : (SAVE.best ? `Your best is ${SAVE.best}. Another go?` : "Another go?");
    const bits = [`${G.popped} peeker${G.popped === 1 ? "" : "s"} tapped`];
    if (G.gold) bits.push(`${G.gold} gold`);
    if (G.bestX > 1) bits.push(`combo x${G.bestX}`);
    $("endStats").textContent = bits.map((b) => b.replace(/ /g, "\u00a0")).join(" · ");   // each bit stays on one line
    if (window.HOUSE_BOARD) HOUSE_BOARD.button($("endSub"), "best");   // the app's Leaderboard button (house/js/leaderboard.js)
    const c = $("endCard"); c.hidden = false; c.classList.remove("pop"); void c.offsetWidth; c.classList.add("pop");
    SND.card(); hint(HINTS.idle, 0);
  }
  function skip(e) {
    if (!show) return false;
    if (performance.now() - show.at >= GRACE * 1000) endShow();
    if (e) e.preventDefault();
    return true;
  }
  document.addEventListener("pointerdown", (e) => {
    SND.music.start();
    if (show && !(e.target.closest && e.target.closest("button, a, dialog"))) skip(e);
  }, true);
  document.addEventListener("keydown", (e) => {
    if (show && ["Enter", " ", "Escape"].includes(e.key)) { skip(e); return; }
    // keyboard play: the number keys 1 to 9 are the holes, as on a phone's keypad (1 2 3 on the top row)
    if (phase === "play" && /^[1-9]$/.test(e.key) && !e.repeat) { const h = holes[+e.key - 1]; tapAt(h.x, h.y - 40 * h.s); }
  });

  // ---------------- buttons and sheets ----------------
  $("playBtn").addEventListener("click", () => start(null));
  $("contBtn").addEventListener("click", () => { if (SAVE.cur) start(SAVE.cur); });
  $("againBtn").addEventListener("click", () => start(null));
  $("homeBtn").addEventListener("click", menu);
  $("helpBtn").addEventListener("click", () => { $("help").showModal(); $("help").scrollTop = 0; });
  $("setBtn").addEventListener("click", () => {
    $("optSound").checked = SND.on; $("optMusic").checked = SND.music.on;
    $("menuBtn").hidden = !(phase === "play" || phase === "ready");
    $("settings").showModal();
  });
  $("optSound").addEventListener("change", (e) => { SND.set(e.target.checked); SAVE.sound = e.target.checked; persist(); if (e.target.checked) SND.tap(); });
  $("optMusic").addEventListener("change", (e) => { SAVE.music = e.target.checked; SND.music.set(SAVE.music); persist(); });
  $("menuBtn").addEventListener("click", () => { $("settings").close(); keep(); menu(); });
  // How to play closes on a tap anywhere; Settings on a tap outside it
  $("help").addEventListener("click", () => $("help").close());
  $("settings").addEventListener("click", (e) => { if (e.target === $("settings")) $("settings").close(); });
  document.querySelectorAll("dialog.sheet").forEach((dlg) => dlg.addEventListener("close", pauseBack));
  document.addEventListener("visibilitychange", () => { if (document.hidden) { keep(); } else pauseBack(); });
  window.addEventListener("pagehide", keep);
  $("howCards").querySelectorAll("[data-how]").forEach((f) => { f.innerHTML = A.howto(+f.dataset.how); });
  $("orn").innerHTML = A.ORN;

  let last = 0, manual = false;
  function loop(ts) {
    requestAnimationFrame(loop);
    if (manual) return;
    const dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
    update(dt);
  }

  // for the tuning runs and the capture script
  window.__mp = {
    TUNE, get phase() { return phase; }, get G() { return G; }, get save() { return SAVE; }, get show() { return show; },
    holes: () => holes.map((h) => ({ i: h.i, kind: h.kind, st: h.st, k: +h.k.toFixed(3), x: h.x, y: h.y, s: h.s })),
    tap: (x, y) => tapAt(x, y), manual(on) { manual = !!on; }, tick(dt) { update(dt); },
  };
  // for the test robot, on this computer only: start a round and end it at once with a score, so the end show plays
  if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) window.__mp.finish = (score = 640) => {
    document.querySelectorAll("dialog[open]").forEach((d) => d.close());
    if (phase !== "play") { start(null); phase = "play"; $("sign").className = "sign"; }
    G.score = score; G.popped = 38; G.gold = 2; G.bestX = 3; timeUp(); return true;
  };
  // for the cover capture, on this computer only: hold the beach still with chosen creatures up ([pool, kind or creature, face, how far up])
  if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) window.__mp.pose = (list, run = 0) => {
    manual = true; document.querySelectorAll("dialog[open]").forEach((d) => d.close());
    $("startCard").hidden = true; $("endCard").hidden = true;
    if (!G) G = { left: 31, score: 0, popped: 0, gold: 0, bestX: 1, run: 0, daisyLeft: 0 };
    G.run = run; phase = "play"; hud();
    for (const h of holes) { h.st = "down"; h.k = 0; h.kind = null; dress(h, null, ""); }
    for (const [i, kind, face, k] of list) { const h = holes[i]; h.kind = A.ID[kind] ? kind : "peek"; h.id = A.ID[kind] || kind; h.st = "up"; h.k = k == null ? 1 : k; h.upFor = 99; h.sq = face === "bonk" ? 0.6 : 0; dress(h, h.kind, face || "up"); }
    for (const h of holes) place(h);
    return holes.map((h) => [h.x, h.y, h.s]);
  };

  layout(); menu();
  if (!SAVE.seenTide) { SAVE.seenHelp = SAVE.seenTide = true; persist(); $("help").showModal(); $("help").scrollTop = 0; }
  requestAnimationFrame(loop);
})();
