// Wobble Rock (the repo and URL keep the old name, balance): drag wooden blocks onto a stone over the water. Matter.js does the physics; we draw everything.
(() => {
  "use strict";
  const { Engine, Bodies, Body, Composite, Query, Events } = Matter;
  const ART = window.ART, LV = window.LEVELS, HI = window.HOUSE_ICONS;
  const W = LV.W, H = LV.H, WATER = LV.WATER;
  const SETTLE_MS = 700, STEP = Math.PI / 4;                // still this long once all are placed = won; one turn press is 45 degrees
  const FLIP_MS = 1800;                                      // the gravity block flips gravity this long after it's placed
  let skew = 0;                                              // lets the tests run time faster
  const clock = () => performance.now() + skew;
  const gdir = () => (engine.gravity.y < 0 ? -1 : 1);
  const KEY = "balance:v1";
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = id => document.getElementById(id);
  document.title = `${ART.NAME} · ${ART.TAG}`;
  $("game-name").textContent = ART.NAME; $("game-tag").textContent = ART.TAG;

  // ---------- saved progress ----------
  const blank = () => ({ cur: { set: "base", i: 0 }, done: {}, splashes: {}, sound: true, seenHelp: false });
  let S;
  try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch { S = blank(); }
  for (const k of ["done", "splashes"]) if (!S[k] || typeof S[k] !== "object") S[k] = {};   // a damaged save: start those fresh
  // the main levels were redesigned (set 3: tall rocking towers): old ticks belong to different levels
  if (S.levelSet !== 4) { for (const k of Object.keys(S.done)) if (k[0] === "b") delete S.done[k]; S.levelSet = 4; S.cur = null; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private mode: play on without saving */ } };
  SND.set(S.sound);
  ["pointerdown", "keydown"].forEach(ev => document.addEventListener(ev, () => SND.unlock(), { once: true, capture: true }));
  const levelId = (set, i) => LV.base[i].id;   // (one sequence now: twists are levels too)
  // saved place: by level id from now on (older saves kept an index into the old lists)
  if (S.done["t-order"]) S.done.b10 = true;   // the old "One at a time" twist was Twin palms, one block at a time
  if (S.cur && !S.cur.id) S.cur = S.cur.set === "base" ? { id: "b" + S.cur.i } : null;
  // "Next level" goes to the first level not yet done after this one, wrapping round to earlier ones (always an open
  // one: every level before it is done); with every level done it is simply the next one (after the last, the list)
  function nextUnsolved(i) {
    const N = LV.base.length;
    for (let k = 1; k <= N; k++) { const j = (i + k) % N; if (!S.done[LV.base[j].id]) return j; }
    return i + 1;
  }
  const unlocked = i => i === 0 || S.done[levelId("base", i - 1)] || S.done[levelId("base", i)];

  // ---------- the world ----------
  const engine = Engine.create({ positionIterations: 10, velocityIterations: 8 });
  // No sleeping or damping of tiny motion: both were tried, and both froze a block that was only just
  // starting to tip, so towers that should fall "won". Endless jitter is handled by the win safeguards below.
  // Grip, for the tricky-stones levels only (level.grip). Matter moves a block by gravity before it sorts out
  // contacts, then pushes it back out along the contact's normal: on any face that is not level that leaves a tiny
  // slide downhill every step, so lopsided stones crept along forever and their towers never came to rest (or
  // slowly walked off the edge long after "Balanced!"). Grip takes that slide back: after each step, where two
  // touching blocks (or a block and a stone) have been in contact since the step before and their faces slipped
  // past each other by less than GRIP_SLIP, the slip is undone (split by weight). Nothing is frozen:
  // turning, rolling and tipping over a corner don't slip, and a real slide or fall is far faster than GRIP_SLIP.
  // Only on faces gentler than 35 degrees from level (the stones' friction holds to about 42): on anything steeper a stone slides.
  const GRIP_SLIP = 0.15, GRIP_STEEP = Math.sin(35 * Math.PI / 180), GRIP_ITER = 10, ROLL_W = 0.02, ROLL_KEEP = 0.9;   // (a few passes, as undoing one slip shifts the blocks it rests on)
  // The look-ahead's copy of the world starts with fresh contacts (none of the real world's built-up push), so its
  // first few steps settle the copy in: every contact grips, and harder (`fresh` steps, up to GRIP_FRESH a step).
  const GRIP_FRESH = 1;
  function addGrip(eng, on, fresh = 0) {
    const was = new Map();
    let steps = 0;
    Events.on(eng, "beforeUpdate", () => {
      was.clear();
      if (!on()) return;
      for (const bd of Composite.allBodies(eng.world)) if (!bd.isStatic) was.set(bd, { x: bd.position.x, y: bd.position.y, a: bd.angle });
    });
    Events.on(eng, "afterUpdate", () => {
      if (!was.size) return;
      const easing = ++steps <= fresh, lim = easing ? GRIP_FRESH : GRIP_SLIP;
      const now = eng.timing.timestamp, moved = (bd, p) => {   // how far the bit of block now at p moved this step
        const w = was.get(bd);
        if (!w) return { x: 0, y: 0 };
        const da = bd.angle - w.a, rx = p.x - bd.position.x, ry = p.y - bd.position.y, c = Math.cos(-da), s = Math.sin(-da);
        return { x: p.x - (w.x + rx * c - ry * s), y: p.y - (w.y + rx * s + ry * c) };
      };
      const speedAt = (bd, p) => {   // how fast the bit of block at p is going (per step)
        if (bd.isStatic) return { x: 0, y: 0 };
        const om = bd.angle - bd.anglePrev;
        return { x: bd.position.x - bd.positionPrev.x - om * (p.y - bd.position.y), y: bd.position.y - bd.positionPrev.y + om * (p.x - bd.position.x) };
      };
      for (let it = 0; it < GRIP_ITER; it++) for (const pr of eng.pairs.list) {
        if (!pr.isActive || pr.isSensor || !pr.contactCount || (pr.timeCreated >= now && !easing)) continue;
        const A = pr.collision.parentA, B = pr.collision.parentB, t = pr.collision.tangent;
        const mA = A.isStatic ? 0 : A.inverseMass, mB = B.isStatic ? 0 : B.inverseMass;
        // a steep face: a stone on it slides as it always did (a coconut rolls down one anyway, grip or not)
        if (!(mA + mB) || (Math.abs(t.y) > GRIP_STEEP && !A.circleRadius && !B.circleRadius)) continue;
        let slip = 0, vt = 0;   // how far the faces slid past each other this step, and how fast they slide now
        for (let k = 0; k < pr.contactCount; k++) {
          const v = pr.contacts[k].vertex, dA = moved(A, v), dB = moved(B, v), uA = speedAt(A, v), uB = speedAt(B, v);
          slip += t.x * (dA.x - dB.x) + t.y * (dA.y - dB.y);
          vt += t.x * (uA.x - uB.x) + t.y * (uA.y - uB.y);
        }
        slip /= pr.contactCount; vt /= pr.contactCount;
        if (Math.abs(slip) > lim || Math.abs(vt) > lim) continue;   // a real slide: leave it be
        const kA = mA / (mA + mB), kB = mB / (mA + mB);
        // undo the slide (speeds kept), then stop the sliding speed too (so a coconut jammed in a corner can't spin on the spot for ever)
        // (a coconut's share of the speed comes off its spin instead, so it ends up rolling, not spinning on the spot)
        const v0 = pr.contacts[0].vertex, arm = bd => (v0.x - bd.position.x) * t.y - (v0.y - bd.position.y) * t.x;
        const stopSlide = (bd, share) => {
          const r = bd.circleRadius ? arm(bd) : 0;
          if (Math.abs(r) > 1) bd.anglePrev += share / r; else { bd.positionPrev.x += t.x * share; bd.positionPrev.y += t.y * share; }
        };
        if (mA) { Body.translate(A, { x: -t.x * slip * kA, y: -t.y * slip * kA }); stopSlide(A, vt * kA); }
        if (mB) { Body.translate(B, { x: t.x * slip * kB, y: t.y * slip * kB }); stopSlide(B, -vt * kB); }
      }
      // and coconuts roll a little stiffly, like real ones (not perfect balls): slow rolling loses a tenth a step,
      // so a coconut in a cup stops rocking instead of rolling to and fro for ages; on a slope it still rolls off
      for (const bd of was.keys()) if (bd.circleRadius && Math.abs(bd.angularVelocity) < ROLL_W) Body.setAngularVelocity(bd, bd.angularVelocity * ROLL_KEEP);
    });
  }
  addGrip(engine, () => !!(level && level.grip));
  let waveT0 = 0, waveDx = 0, waveSaid = false;
  let level, setName, li, blocks = [], stones = [], held = null, selected = -1, tapped = -1, phase = "play", countStart = 0, splashes = 0, ripples = [], poofs = [], bits = [], partyAt = [];

  // A block: { k, spec, look, angle (tray turn), state: tray|held|world|gone, body, placedAt }
  function makeStone(p) {
    const body = p.pts ? Bodies.fromVertices(0, 0, [p.pts.map(([x, y]) => ({ x, y }))], { isStatic: true })
      : Bodies.rectangle(p.x, p.y, p.w, p.h, { isStatic: true });
    if (p.pts) { // fromVertices centres the shape on its middle: move it back where the level put it
      const minX = Math.min(...p.pts.map(q => q[0])), minY = Math.min(...p.pts.map(q => q[1]));
      Body.setPosition(body, { x: body.position.x + (minX - body.bounds.min.x), y: body.position.y + (minY - body.bounds.min.y) });
    }
    body.friction = 0.9; body.frictionStatic = 1.2;
    return body;
  }
  function makeBody(b, x, y, ang) {
    const s = ART.SHAPES[b.k];
    const opts = { friction: b.spec.ice ? 0.02 : 0.9, frictionStatic: b.spec.ice ? 0.04 : 1.2, restitution: 0.02, density: b.spec.heavy ? 0.0045 : 0.0015, slop: 0.03,
      frictionAir: s.half ? 0.005 : 0.01 };   // half circles keep rocking a little longer, so a tower wobbles before it settles
    const V = pts => pts.map(([px, py]) => ({ x: px, y: py }));
    let body;
    const parts = ART.partsOf(b.k);
    if (parts) body = Body.create(Object.assign({ parts: parts.map(pp => {
      // each convex part sits at its own centre, measured from the block's centre of mass
      // (its area centre, which is where Matter puts it; the corners' average is only right for rectangles)
      let A = 0, cx = 0, cy = 0;
      pp.forEach(([x0, y0], i) => { const [x1, y1] = pp[(i + 1) % pp.length], f = x0 * y1 - x1 * y0; A += f; cx += (x0 + x1) * f; cy += (y0 + y1) * f; });
      cx /= 3 * A; cy /= 3 * A;
      return Bodies.fromVertices(x + cx, y + cy, [V(pp)]);
    }) }, opts));
    else if (ART.ballsOf(b.k)) body = Body.create(Object.assign({ parts: ART.ballsOf(b.k).map(([bx, by, r]) => Bodies.circle(x + bx, y + by, r, {}, 24)) }, opts));
    else if (s.r) body = Bodies.circle(x, y, s.r, opts, 32);
    else body = Bodies.fromVertices(x, y, [V(ART.outline(b.k))], opts);
    Body.setPosition(body, { x, y });
    Body.setAngle(body, ang);
    return body;
  }

  function loadLevel(set, i) {
    setName = "base"; li = i;
    level = LV.base[i];
    ART.setChapter(i >= LV.base.findIndex(l => l.id === "b10") ? 2 : 1, sky);   // the tall towers (from Twin palms on) get a golden afternoon sky
    S.cur = { id: level.id }; delete S.owed; save();
    Composite.clear(engine.world, false);
    engine.gravity.y = level.gravity;
    stones = level.platform.map(makeStone); stones.forEach(st => { st.home = { x: st.position.x, y: st.position.y }; }); waveT0 = clock(); waveDx = 0; waveSaid = false;
    Composite.add(engine.world, stones);
    blocks = level.blocks.map((spec, j) => ({ k: spec.k, spec, look: ART.blockLook(spec, j), angle: (spec.turn || 0) * STEP, state: "tray", body: null, placedAt: 0, flipAt: 0 }));
    held = null; selected = 0; tapped = -1; phase = "play";
    celebAt = 0; snap = null; endSkip();
    cueOn = !S.tapTurned && (S.cueShown || 0) < 2;
    if (cueOn) { S.cueShown = (S.cueShown || 0) + 1; save(); } splashes = 0; ripples = []; poofs = []; bits = []; partyAt = [];
    hideRibbon(); stopCount();
    renderTray(); renderStatus();
    setHint(level.tip);
    showIntro();
  }
  // the first time a twist turns up: a small card saying what's new
  function showIntro() {
    const it = level.intro; S.seenIntro = S.seenIntro || {};
    if (!it || S.seenIntro[level.id]) return;
    S.seenIntro[level.id] = true; save();
    $("intro-title").textContent = it.title; $("intro-text").textContent = it.text;
    if (!$("intro").open) $("intro").showModal();
  }

  // ---------- fitting the world into the stage ----------
  const cv = $("world"), ctx = cv.getContext("2d");
  const sky = document.createElement("div"); sky.id = "sky"; sky.setAttribute("aria-hidden", "true");   // sun, clouds and birds, behind the canvas
  sky.innerHTML = ART.skyLayer(); cv.parentNode.insertBefore(sky, cv);
  let scale = 1, ox = 0, oy = 0, dpr = 1;
  function fit() {
    const r = cv.getBoundingClientRect();
    dpr = Math.min(2.5, window.devicePixelRatio || 1);
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    // show the play area from a little above the stones' tops down into the water
    // levels with a rock overhead show more sky
    const ceiling = level && level.platform.some(p => (p.pts ? Math.min(...p.pts.map(q => q[1])) : p.y - p.h / 2) < 300);
    const viewTop = ceiling ? -40 : 180, viewBot = 740;
    scale = Math.max(0.02, Math.min(r.width / (W + 20), r.height / (viewBot - viewTop)));   // never 0: a stage with no height (a tiny phone held sideways) froze the page
    ox = (r.width - W * scale) / 2;
    oy = (r.height - (viewBot - viewTop) * scale) / 2 - viewTop * scale;
    if (!ceiling) oy = Math.max(oy, r.height - (WATER + 90) * scale);   // keep the waterline low on tall screens
    sky.style.setProperty("--s", scale.toFixed(4)); sky.style.setProperty("--oy", oy.toFixed(1) + "px"); sky.style.setProperty("--w", r.width.toFixed(0) + "px");
  }
  window.addEventListener("resize", () => { fit(); if (level) renderTray(); });
  const toWorld = (cx, cy) => { const r = cv.getBoundingClientRect(); return { x: (cx - r.left - ox) / scale, y: (cy - r.top - oy) / scale }; };

  // (The "one at a time" twist, where tray blocks unlocked one by one and placed blocks stayed put, was taken out
  // 2026-12-31 (Jaime: "just kind of annoying"): every block in a level can be picked, moved and turned from the start.)
  // ---------- the tray ----------
  const propUp = () => blocks.some(b => b.state === "world" && b.spec.vanish);   // a dotted prop still standing: the settle waits for it
  function renderTray() {
    const t = $("tray");
    const waiting = blocks.map((b, j) => [b, j]).filter(([b]) => b.state === "tray" || b.state === "held");
    if (!waiting.length) { t.innerHTML = `<div class="empty">${propUp() ? "All placed. The dotted prop vanishes soon…" : "All placed. Letting it settle…"}</div>`; placeCue(); return; }
    // Jaime 12-31: the tray's size is decided ONCE per level (from every block, at any turn) and never changes as
    // pieces leave it or turn, so the board above never jumps between one and two rows
    const fresh = trayFit.level !== level || trayFit.w !== t.clientWidth;
    if (fresh) { trayFit = { level, w: t.clientWidth, h: 0 }; t.style.minHeight = ""; }
    t.classList.toggle("many", blocks.length > 5);
    // one shared scale for the whole level, so a bigger piece always looks bigger; if the pieces would not
    // fit, they all shrink together (the tray can still scroll sideways as a last resort)
    const dims = blocks.map(b => { let w = 0, h = 0; for (let a = 0; a < Math.PI; a += Math.PI / 12) { const e = ART.extent(b.k, a); w = Math.max(w, e.maxX - e.minX); h = Math.max(h, e.maxY - e.minY); } return [w, h]; });
    const many = t.classList.contains("many"), minW = many ? 40 : 44, gaps = 8 * (blocks.length - 1), avail = Math.max(220, t.clientWidth - 28);
    const across = px => gaps + dims.reduce((a, d) => a + Math.max(minW, d[0] * px + 14), 0);   // each button: the piece plus padding, never under minW
    const fitTo = (room, px) => {                                                              // shrink them all together until they fit
      for (let i = 0; i < 5 && across(px) > room; i++) {
        const fixed = gaps + dims.reduce((a, d) => a + (d[0] * px + 14 < minW ? minW : 14), 0), grow = dims.reduce((a, d) => a + (d[0] * px + 14 < minW ? 0 : d[0]), 0);
        if (!grow) break; px = (room - fixed) / grow;
      }
      return px;
    };
    const pad = matchMedia("(min-width: 700px) and (min-height: 1000px)").matches;   // a tall iPad: bigger pieces in a taller tray
    const FLOOR = 0.28, top = Math.min(pad ? 0.7 : 0.5, (many ? 40 : 48) * (pad ? 1.4 : 1) / Math.max(...dims.map(d => d[1])));
    if (fresh) {
      let px = fitTo(avail, top), wrap = false;
      if (px < FLOOR) { px = Math.max(FLOOR, Math.min(top, fitTo(2 * avail - 80, top))); wrap = true; }   // too small in one row: use two rows instead
      trayFit.px = px; trayFit.wrap = wrap;
    }
    const px = trayFit.px;
    t.classList.toggle("wrap", trayFit.wrap);
    t.innerHTML = waiting.map(([b, j]) => `<button class="tb${j === selected ? " sel" : ""}${b.state === "held" ? " out" : ""}" data-j="${j}" aria-label="${SAY[b.k] || b.k} block${b.spec.heavy ? ", heavy basalt" : ""}${b.spec.vanish ? ", vanishes" : ""}">${ART.blockSVG(b.k, b.angle, b.look, 56, px)}</button>`).join("");
    if (t.offsetHeight > trayFit.h) { trayFit.h = t.offsetHeight; t.style.minHeight = trayFit.h + "px"; }   // only ever grows within a level
    placeCue();
  }
  let trayFit = { level: null, h: 0 };
  // "Tap to turn": a small cue over a tray block, shown on the first two levels played until the player has
  // turned something with a tap; then it's remembered and never shown again
  let cueOn = false;
  const cue = document.createElement("div");
  cue.className = "turn-cue"; cue.hidden = true; cue.setAttribute("aria-hidden", "true");
  cue.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16"><path d="M5 13a7 7 0 1 0 2.2-5.1M4 4v4.5h4.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>Tap to turn`;
  document.body.appendChild(cue);
  function placeCue() {
    const tb = cueOn && phase === "play" && (document.querySelector("#tray .tb.sel:not(.out)") || document.querySelector("#tray .tb:not(.out)"));
    if (!tb) { cue.hidden = true; return; }
    cue.hidden = false;
    const r = tb.getBoundingClientRect(), w = cue.offsetWidth, h = cue.offsetHeight;
    cue.style.left = Math.max(6, Math.min(innerWidth - w - 6, r.left + r.width / 2 - w / 2)) + scrollX + "px";
    cue.style.top = r.top - h - 10 + scrollY + "px";
    cue.style.setProperty("--tail", Math.round(r.left + r.width / 2 - parseFloat(cue.style.left) + scrollX) + "px");
  }
  function tapTurned() { if (!S.tapTurned) { S.tapTurned = true; save(); } cueOn = false; cue.hidden = true; }
  function renderStatus() {
    $("level-num").textContent = `Level ${li + 1}`;
    $("level-name").textContent = level.name;
    $("splashes").textContent = splashes;
  }

  // ---------- holding and dropping ----------
  let drag = null;           // { j, id, dx, dy, startX, startY, moved, fromTray }
  const pointers = new Map(); let twist = null;
  function grabFromTray(j, e) {
    const b = blocks[j], again = tapped === j;   // a tap on the piece you last tapped turns it
    selected = j; tapped = j;
    drag = { j, id: e.pointerId, startX: e.clientX, startY: e.clientY, moved: false, fromTray: true, again, dx: 0, dy: 0, touch: e.pointerType === "touch" };
    renderTray();
  }
  function startHold(j, p) {
    const b = blocks[j];
    if (!b.body) b.body = makeBody(b, p.x, p.y, b.angle);
    if (b.state === "world") Composite.remove(engine.world, b.body);
    b.state = "held"; held = b; selected = j; b.flipAt = 0;
    Body.setVelocity(b.body, { x: 0, y: 0 }); Body.setAngularVelocity(b.body, 0);
    stopCount();
    SND.pick();
    renderTray();
  }
  function moveHeld(p) {
    if (!held) return;
    Body.setPosition(held.body, { x: Math.max(-20, Math.min(W + 20, p.x)), y: Math.max(-120, Math.min(WATER - 10, p.y)) });
  }
  // check each part of a block on its own: a concave block's outline (its convex hull) would cover its own notch or slot
  function overlaps(body) {
    const others = Composite.allBodies(engine.world).filter(o => o !== body);
    return (body.parts.length > 1 ? body.parts.slice(1) : [body]).some(p => Query.collides(p, others).length > 0);
  }
  function drop(backToTray) {
    const b = held; if (!b) return;
    held = null;
    if (backToTray) { b.state = "tray"; b.angle = b.body.angle; b.body = null; SND.turn(); SND.buzz("select"); renderTray(); checkAll(); return; }
    // never drop a block inside another: lift it (against gravity) until it's clear
    // try lifting it first (against gravity), then nudging it the other way (under a rock overhead)
    const up = -gdir(), x0 = b.body.position.x, y0 = b.body.position.y;
    search: for (let d = 0; d <= 400; d += 2) for (const sgn of [up, -up]) {
      Body.setPosition(b.body, { x: x0, y: y0 + sgn * d });
      if (!overlaps(b.body)) break search;
      if (d === 400) Body.setPosition(b.body, { x: x0, y: y0 });
    }
    Body.setVelocity(b.body, { x: 0, y: 0 }); Body.setAngularVelocity(b.body, 0);
    Composite.add(engine.world, b.body);
    b.state = "world"; b.placedAt = clock(); b.everPlaced = true;
    if (b.k === "grav") { b.flipAt = b.placedAt + FLIP_MS; setHint("The gravity block is about to flip everything. Hold on!", true); }
    SND.turn(); SND.buzz("select");   // a soft let-go; the thud comes when it lands
    selected = blocks.findIndex((x, j) => x.state === "tray");
    renderTray();
    checkAll();
  }
  // a tap on a placed block turns it where it is: it's lifted just clear of anything it would now overlap,
  // keeping its bottom where it was, and let go again
  function turnPlaced(j) {
    const b = blocks[j]; if (phase !== "play" || b.state !== "world") return;
    const down = gdir() > 0, edge = down ? b.body.bounds.max.y : b.body.bounds.min.y;
    startHold(j, b.body.position);
    Body.setAngle(b.body, b.body.angle + STEP);
    Body.translate(b.body, { x: 0, y: edge - (down ? b.body.bounds.max.y : b.body.bounds.min.y) });
    tapTurned();
    drop(false);
  }
  function turn(dir) {
    if (phase !== "play") return;
    if (held) { Body.setAngle(held.body, held.body.angle + dir * STEP); SND.turn(); SND.buzz("select"); return; }
    const b = blocks[selected];
    if (b && b.state === "tray") { b.angle += dir * STEP; SND.turn(); SND.buzz("select"); renderTray(); }
    else setHint("Pick a block in the tray first, or turn one while you hold it.", true);
  }

  $("tray").addEventListener("pointerdown", e => {
    const t = e.target.closest(".tb"); if (!t || phase !== "play") return;
    e.preventDefault();
    // a block we think is still held, but this is the same pointer pressing again or the only finger on the glass:
    // the phone never told us the last finger lifted, so let that block go first
    if ((drag || pointers.size) && ((drag && e.pointerId === drag.id) || (e.pointerType !== "mouse" && e.isPrimary))) dropStale();
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });   // so a second finger on the board can twist this block
    grabFromTray(+t.dataset.j, e);
  });
  cv.addEventListener("pointerdown", e => {
    e.preventDefault();
    // a block we think is still held, but this is the same pointer pressing again or the only finger on the glass:
    // the phone never told us the last finger lifted, so let that block go first
    if ((drag || pointers.size) && ((drag && e.pointerId === drag.id) || (e.pointerType !== "mouse" && e.isPrimary))) dropStale();
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (held && pointers.size === 2) {                 // a second finger: twist the held block
      const [a, c] = [...pointers.values()];
      twist = { base: held.body.angle, a0: Math.atan2(c.y - a.y, c.x - a.x) };
      return;
    }
    if (phase !== "play" || drag) return;
    const p = toWorld(e.clientX, e.clientY);
    const hit = Query.point(blocks.filter(b => b.state === "world").map(b => b.body), p)[0];
    if (!hit) return;
    const j = blocks.findIndex(b => b.body === hit);
    // wait to see whether it's a tap (turn it where it is) or a drag (pick it up)
    drag = { j, id: e.pointerId, startX: e.clientX, startY: e.clientY, moved: false, fromTray: false, dx: hit.position.x - p.x, dy: hit.position.y - p.y };
    try { cv.setPointerCapture(e.pointerId); } catch { /* fine */ }
  });
  window.addEventListener("pointermove", e => {
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (twist && held && pointers.size >= 2) {
      const [a, c] = [...pointers.values()];
      const turned = Math.round((Math.atan2(c.y - a.y, c.x - a.x) - twist.a0) / STEP) * STEP;   // snaps to 45 degree steps
      if (Math.abs(twist.base + turned - held.body.angle) > 0.01) { Body.setAngle(held.body, twist.base + turned); SND.turn(); }
    }
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved) {
      if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) < 8) return;
      drag.moved = true;
      const p = toWorld(e.clientX, e.clientY);
      if (drag.fromTray) {
        if (drag.touch) drag.dy = -70 / scale;   // on a phone the block rides a little above the finger, so it can be seen
        startHold(drag.j, { x: p.x, y: p.y + drag.dy });
      } else startHold(drag.j, p);
    }
    const p = toWorld(e.clientX, e.clientY);
    moveHeld({ x: p.x + drag.dx, y: p.y + drag.dy });
  });
  function endPointer(e) {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) twist = null;
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    if (!d.moved && e.type !== "pointercancel") {   // just a tap: turn the block 45 degrees
      if (d.fromTray) { blocks[d.j].angle += STEP; SND.turn(); SND.buzz("select"); tapTurned(); renderTray(); }
      else turnPlaced(d.j);
      return;
    }
    if (!d.moved) return;
    // let go over the tray (or below the scene): it goes back to the tray
    const r = cv.getBoundingClientRect();
    drop(e.clientY > r.bottom || e.type === "pointercancel");
  }
  window.addEventListener("pointerup", endPointer);
  window.addEventListener("pointercancel", endPointer);
  // a carried block goes back to the tray, the same as a cancelled touch
  function dropStale() {
    pointers.clear(); twist = null;
    if (drag) endPointer({ pointerId: drag.id, type: "pointercancel", clientY: 0 });
  }
  // safety net: some phones (in the app) now and then never say the finger lifted, and the block stayed "held" in the
  // air, with every later tap counting as a second finger. With no finger on the glass nothing is held, and nothing
  // stays held in the background.
  window.addEventListener("touchend", e => { if (e.touches.length === 0) setTimeout(dropStale, 0); });
  window.addEventListener("touchcancel", e => { if (e.touches.length === 0) dropStale(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) dropStale(); });
  window.addEventListener("pagehide", () => dropStale());
  window.addEventListener("blur", () => dropStale());
  cv.addEventListener("wheel", e => { e.preventDefault(); turn(e.deltaY > 0 ? 1 : -1); }, { passive: false });
  cv.addEventListener("contextmenu", e => e.preventDefault());
  // no pinch or double-tap zoom over the game (Safari sends its own gesture events for pinches)
  ["gesturestart", "gesturechange", "gestureend"].forEach(ev => document.addEventListener(ev, e => e.preventDefault(), { passive: false }));
  let lastTouchEnd = 0;
  document.addEventListener("touchend", e => {
    const now = Date.now();
    if (now - lastTouchEnd < 350 && !e.target.closest("button, a, input, dialog")) e.preventDefault();   // a quick second tap off the buttons (buttons use touch-action instead, so fast taps on the turn buttons still count)
    lastTouchEnd = now;
  }, { passive: false });
  $("rot-l").addEventListener("click", () => turn(-1));
  $("rot-r").addEventListener("click", () => turn(1));
  // the turn buttons work while a finger holds a block: don't let them steal that touch
  ["rot-l", "rot-r"].forEach(id => $(id).addEventListener("pointerdown", e => e.stopPropagation()));
  document.addEventListener("keydown", e => {
    if (e.target.closest && e.target.closest("dialog")) return;
    if (e.key === "q" || e.key === "Q") turn(-1);
    else if (e.key === "e" || e.key === "E") turn(1);
  });

  // ---------- landing sounds: a stony tock on stone, a woody knock on another block ----------
  const LAND_COOLDOWN = 160;                 // ms per block, so resting contacts and jitter don't rattle
  let quiet = false;                         // the fast test runs stay silent
  const lastThud = new Map();
  let lastBuzz = 0;                          // landing buzzes: at most one every 250 ms
  Events.on(engine, "collisionStart", e => {
    if (quiet) return;
    const now = clock();
    for (const pair of e.pairs) {
      const A = pair.bodyA.parent, B = pair.bodyB.parent;
      if (A.isStatic && B.isStatic) continue;
      // how hard they met: their closing speed along the contact (Matter.js speeds are per 1/60 second)
      const n = pair.collision.normal;
      const speed = Math.abs((A.velocity.x - B.velocity.x) * n.x + (A.velocity.y - B.velocity.y) * n.y);
      if (speed < 0.7) continue;
      const mover = A.isStatic ? B : A;
      if (now - (lastThud.get(mover.id) || 0) < LAND_COOLDOWN) continue;
      lastThud.set(mover.id, now);
      if (!A.isStatic && !B.isStatic) lastThud.set((mover === A ? B : A).id, now);
      const vol = Math.min(1, 0.12 + (speed - 0.7) / 12);
      // a real landing (not the little settling taps) gets a light buzz, at most one every quarter second
      if (vol >= 0.3 && now - lastBuzz > 250) { lastBuzz = now; SND.buzz("light"); }
      if (A.label === "Circle Body" || B.label === "Circle Body") SND.clonk(vol);   // a coconut: a hollow clonk
      else if (A.isStatic || B.isStatic) SND.tock(vol); else SND.knock(vol);
    }
  });

  // ---------- the count, splashes and the win ----------
  function checkAll() {
    if (phase !== "play") return;
    const ready = !held && blocks.every(b => (b.state === "world" || b.state === "gone") && !b.flipAt && !(b.state === "world" && b.spec.vanish));
    if (ready && !countStart) { countStart = clock(); stillSince = 0; setHint("Letting it settle…"); }
    if (!ready) stopCount();
  }
  // No countdown (Jaime: it made the game feel slow). Once every block is placed, the level is won
  // as soon as the whole stack has stayed still for a moment.
  // Safeguards so physics jitter can never stop a level finishing (Jaime): a gentler stillness check
  // that wins after LOOSE_MS, the visibly-still watch and the hard cap below.
  const LOOSE_MS = 1500;
  // Visibly still (Jaime 12-31: a stack with no movement you could see kept "Letting it settle…" for far too long,
  // because the speed checks above also count sub-pixel jitter and slow rocking, and the hold could be called off
  // again and again). So the stack's real places are watched too: if no block has moved more than STILL_PX or turned
  // more than STILL_TURN over the last STILL_WIN, it is settled and wins. If the look-ahead has just seen it fall
  // (an iffy stack, which should get its chance to topple), it has to stay that still for STILL_LONG instead.
  // And caps: CAP_MS after the count began, a tower that is standing and not moving fast wins, unless the look-ahead
  // says it will fall (those towers really do go): they get until CAP_LAST, then win too unless they are still
  // visibly sliding or tipping away (that ends in a splash, or comes to rest and is visibly still).
  const STILL_WIN = 1200, STILL_LONG = 3000, STILL_PX = 0.6, STILL_TURN = 0.005, CAP_MS = 6000, CAP_LAST = 10000;
  const SLIDE_PX = 3, SLIDE_TURN = 0.03;   // after CAP_LAST, a tower the look-ahead says will fall wins unless it is still on its way somewhere
  let seen = [];   // the last STILL_LONG of places: { t, p: [[x, y, angle] or null, for each block] }
  function watch(now) {
    seen.push({ t: now, p: blocks.map(b => b.state === "world" ? [b.body.position.x, b.body.position.y, b.body.angle] : null) });
    while (seen.length > 1 && now - seen[1].t >= STILL_LONG) seen.shift();
  }
  function stillFor(win, now) {   // has nothing visibly moved for `win` ms?
    if (now - seen[0].t < win - 40) return false;   // not watched for long enough yet
    const fr = seen.filter(f => now - f.t <= win);
    return blocks.every((b, j) => {
      if (b.state !== "world") return true;
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, a0 = Infinity, a1 = -Infinity;
      for (const f of fr) {
        const q = f.p[j]; if (!q) return false;   // it came into the world during the window
        x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); a0 = Math.min(a0, q[2]); a1 = Math.max(a1, q[2]);
      }
      return x1 - x0 < STILL_PX && y1 - y0 < STILL_PX && a1 - a0 < STILL_TURN;
    });
  }
  // When a check passes, the tower is held for HOLD_MS ("Holding…", a ring on the stone) before the win.
  // If a block crosses the base line, moves fast, or the tower creeps (its average place over the
  // first half-second differs from the last half-second), it was not really balanced: the hold is
  // called off and the checks start again. Averages, so shaking on the spot does not count as creeping.
  // This stops "Balanced!" followed by a slow topple.
  const HOLD_MS = 1500, WIN_MS = 500, DRIFT = 3, TURN = 0.035;
  let stillSince = 0, looseSince = 0, winWhy = "", holdSince = 0, holdA = [], holdB = [];   // winWhy: which check ended the level (for tools/check.js)
  let vetoes = 0;   // holds in a row the tower passed for real but the look-ahead turned down
  function sliding(now) {   // has any block got somewhere else over the last STILL_LONG? (rocking on the spot doesn't count)
    if (now - seen[0].t < STILL_LONG - 40) return true;
    const a = seen[0].p, z = seen[seen.length - 1].p;
    return blocks.some((b, j) => a[j] && z[j] && (Math.hypot(z[j][0] - a[j][0], z[j][1] - a[j][1]) > SLIDE_PX || Math.abs(z[j][2] - a[j][2]) > SLIDE_TURN));
  }
  function stopCount() { seen = []; countStart = 0; stillSince = 0; looseSince = 0; holdSince = 0; peek = null; peekAgain = 0; falls = false; vetoes = 0; }
  const calm = (lim, alim) => blocks.every(b => b.state !== "world" || (b.body.speed < lim && Math.abs(b.body.angularVelocity) < alim));
  const settled = () => calm(0.06, 0.003);
  const nearlyStill = () => calm(0.08, 0.004);
  function standingOf(sts, bodies, g) {
    if (!sts.length) return true;
    const sl = level.slack || 6;   // a seesaw tips a little: its ends may dip below the pivot's top
    if (g >= 0) { const base = Math.max(...sts.map(st => st.bounds.min.y)); return bodies.every(bd => bd.bounds.max.y <= base + sl); }
    const base = Math.min(...sts.map(st => st.bounds.max.y)); return bodies.every(bd => bd.bounds.min.y >= base - sl);
  }
  const standing = () => standingOf(stones, blocks.filter(b => b.state === "world").map(b => b.body), engine.gravity.y);

  // ---------- the look-ahead: a quick win for a tower that is clearly stable ----------
  // As soon as everything is at rest, a copy of the world (same stones, same pieces, same speeds) is run
  // ahead invisibly, 60 steps a frame so it never stalls a phone. If nothing in the copy moves or creeps in
  // the first 3 simulated seconds, and nothing falls in 10, the level is won straight away. If it would topple,
  // even slowly, play just goes on, and the hold won't call it a win either. Not used while a block is about
  // to vanish or flip gravity.
  const PEEK_STEPS = 180, PEEK_LONG = 600, PEEK_DRIFT = 1.5, PEEK_TURN = 0.02;
  let peek = null, peekAgain = 0, falls = false, fallsAt = 0;
  function startPeek() {
    if (level.wave || blocks.some(b => b.state === "world" && (b.flipAt || b.spec.vanish))) return;
    const sim = Engine.create({ positionIterations: 10, velocityIterations: 8 });
    sim.gravity.y = engine.gravity.y;
    addGrip(sim, () => !!level.grip, 2);
    const sts = level.platform.map(makeStone);
    const bodies = blocks.filter(b => b.state === "world").map(b => {
      const c = makeBody(b, b.body.position.x, b.body.position.y, b.body.angle);
      Body.setVelocity(c, b.body.velocity); Body.setAngularVelocity(c, b.body.angularVelocity);
      return c;
    });
    Composite.add(sim.world, sts.concat(bodies));
    peek = { sim, sts, bodies, from: bodies.map(c => ({ x: c.position.x, y: c.position.y, a: c.angle })), steps: 0, calm: null };
  }
  function advancePeek() {   // null while still running; then true (stable) or false
    for (let i = 0; i < 60 && peek.steps < PEEK_LONG; i++, peek.steps++) Engine.update(peek.sim, 1000 / 60);
    const { bodies, from, sts, sim } = peek;
    if (peek.calm === null && peek.steps >= PEEK_STEPS)   // after 3 s: is everything still where it was, and at rest?
      peek.calm = bodies.every((c, i) => !lost(c) && Math.hypot(c.position.x - from[i].x, c.position.y - from[i].y) < PEEK_DRIFT &&
        Math.abs(c.angle - from[i].a) < PEEK_TURN && c.speed < 0.06 && Math.abs(c.angularVelocity) < 0.003) && standingOf(sts, bodies, sim.gravity.y);
    if (peek.steps < PEEK_LONG) return null;
    const calm = peek.calm; peek = null;
    // also remember whether it would really fall (drop, tip off the base, or slide well away): the hold won't
    // call that a win, even when it looks still for now
    falls = bodies.some((c, i) => lost(c) || Math.hypot(c.position.x - from[i].x, c.position.y - from[i].y) > 8) || !standingOf(sts, bodies, sim.gravity.y);
    fallsAt = performance.now() + skew;
    return calm && !falls;
  }
  function lost(body) {
    const p = body.position;
    return p.y > WATER + 18 || p.y < -160 || p.x < -260 || p.x > W + 260;
  }
  // Big wave (a twist): every WAVE_GAP the stones in the sea are shoved sideways and back by a passing wave.
  const WAVE_GAP = 3600, WAVE_LEN = 1000, WAVE_A = 9;
  function waveStep(now) {
    const u = ((now - waveT0) % WAVE_GAP) / WAVE_LEN, prev = waveDx;
    waveDx = u < 1 ? WAVE_A * Math.sin(2 * Math.PI * u) * Math.sin(Math.PI * u) : 0;
    if (u < 1 && !waveSaid && blocks.some(b => b.state === "world")) { waveSaid = true; setHint("Here comes a wave!", true); }
    if (u >= 1) waveSaid = false;
    stones.forEach(st => { Body.setPosition(st, { x: st.home.x + waveDx, y: st.home.y }); Body.setVelocity(st, { x: waveDx - prev, y: 0 }); });
  }
  function step(now) {
    if (phase !== "play") return;
    if (level.wave) waveStep(now);
    for (const b of blocks) {
      if (b.state !== "world") continue;
      if (b.flipAt && now >= b.flipAt) {
        b.flipAt = 0;
        engine.gravity.y = -engine.gravity.y;
        SND.flip();
        setHint(gdir() < 0 ? "Gravity flipped! Everything falls upwards now." : "Gravity flipped back down!", true);
        checkAll();
      }
      if (b.spec.vanish && now - b.placedAt > b.spec.vanish) {
        Composite.remove(engine.world, b.body); b.state = "gone"; poofs.push({ x: b.body.position.x, y: b.body.position.y, t: now }); SND.poof(); checkAll();
        if (!propUp()) trayNote("All placed. Letting it settle…");
        continue;
      }
      if (lost(b.body)) { roundOver(b, now); return; }
    }
    if (countStart) {
      if (!settled()) stillSince = 0; else if (!stillSince) stillSince = now;
      if (!nearlyStill() || !standing()) looseSince = 0; else if (!looseSince) looseSince = now;
      watch(now);
      if (now - countStart < 300) return;
      if (level.wave && now - countStart < WAVE_GAP + 400) return;   // ride out a wave first
      const fallSeen = falls, el0 = now - countStart;
      if (standing() && stillFor(fallSeen ? STILL_LONG : STILL_WIN, now)) { winWhy = "visibly still"; win(); return; }
      if (el0 >= (fallSeen ? CAP_LAST : CAP_MS) && standing() && calm(0.5, 0.02) && (!fallSeen || !sliding(now))) { winWhy = "time limit"; win(); return; }
      if (peek) {
        const ok = advancePeek();
        if (ok && nearlyStill() && standing()) { winWhy = "look-ahead"; win(); return; }
        if (ok === false || ok) peekAgain = now + 1200;   // it would move: let play go on, and look again a little later
      } else if (now >= peekAgain && nearlyStill() && standing()) startPeek();
      if (holdSince) {
        const el = now - holdSince, off = () => { holdSince = 0; stillSince = 0; looseSince = 0; };   // (the indicator stays as it is: no flicker)
        if (!standing() || blocks.some(b => b.state === "world" && b.body.speed > 2)) { vetoes = 0; return off(); }
        blocks.forEach((b, i) => {
          if (b.state !== "world") return;
          const acc = el < WIN_MS ? holdA[i] : el >= HOLD_MS - WIN_MS ? holdB[i] : null;
          if (acc) { acc.x += b.body.position.x; acc.y += b.body.position.y; acc.a += b.body.angle; acc.n++; }
        });
        if (el < HOLD_MS) return;
        const crept = blocks.some((b, i) => {
          const A = holdA[i], Bm = holdB[i];
          if (b.state !== "world" || !A.n || !Bm.n) return false;
          return Math.hypot(A.x / A.n - Bm.x / Bm.n, A.y / A.n - Bm.y / Bm.n) > DRIFT || Math.abs(A.a / A.n - Bm.a / Bm.n) > TURN;
        });
        if (crept) { vetoes = 0; return off(); }
        // the look-ahead says it will fall: play on. But a tower that really stays put through three holds in a row
        // (about 5 s) is standing, whatever the look-ahead thinks, so the level can't get stuck
        if (falls && now - fallsAt < 3000 && ++vetoes < 3) return off();
        return win();
      }
      winWhy = stillSince && now - stillSince >= SETTLE_MS ? "still" : looseSince && now - looseSince >= LOOSE_MS ? "nearly still" : "";
      if (winWhy) {
        holdSince = now;
        holdA = blocks.map(() => ({ x: 0, y: 0, a: 0, n: 0 })); holdB = blocks.map(() => ({ x: 0, y: 0, a: 0, n: 0 }));
      }
    }
  }

  // A block in the water (or flown off) ends the round: a small card with Try again (Jaime's call).
  function roundOver(b, now) {
    cue.hidden = true;
    // the heads say a low, short "oof" each, a little apart and each at its own pitch, as they jump in surprise
    level.platform.filter(p => p.h && p.y + p.h / 2 >= WATER).flatMap(p => ART.headsOf(p)).forEach((h, i) =>
      SND.voice([0.95, 0.8, 1.08, 0.88, 1.02][i % 5], 0, 0.05 + i * 0.07, "giant-oof"));
    phase = "lost"; stopCount(); lostAt = now;
    const sky = b.body.position.y < WATER;
    if (!sky) ripples.push({ x: b.body.position.x, t: now });
    splashes++; S.splashes[levelId(setName, li)] = (S.splashes[levelId(setName, li)] || 0) + 1; save();
    SND.splash(); SND.buzz("light"); renderStatus();
    setHint(sky ? "Whoosh! A block flew away." : "Splash! A block fell in the water.", true);
    setTimeout(() => {
      if (phase !== "lost") return;
      $("r-title").textContent = sky ? "Whoosh!" : "Splash!";
      $("r-art").innerHTML = ART.mascot();
      $("r-sub").innerHTML = `Level ${li + 1} · ${level.name}<br>${sky ? "A block flew off the stack." : "A block fell in the water."}`;
      $("next-btn").textContent = "Try again"; $("back-btn").textContent = "Try again"; $("admire-btn").textContent = "Have a look";
      $("ribbon").classList.add("show", "oops"); cardAt = performance.now();
    }, reduced() ? 100 : 650);
  }
  function win() {
    cue.hidden = true;
    phase = "won"; stopCount();
    const id = levelId(setName, li), first = !S.done[id];
    S.done[id] = true; S.owed = id; save();   // solved but not moved on from: coming back opens the next one
    SND.win();
    setHint("It balanced! Party time!"); trayNote("It balanced! Party time!");
    celebrate(clock());   // (the same clock the drawing uses)
    $("mascot").classList.add("cheer");
    const wonLevel = level;
    const showCard = () => {
      endSkip();
      if (phase !== "won" || level !== wonLevel) return;   // Retry or another level during the party: no card on the new round
      $("r-title").textContent = "Balanced!"; $("admire-btn").textContent = "Admire it"; $("ribbon").classList.remove("oops");
      $("r-art").innerHTML = ART.mascot();
      $("r-sub").innerHTML = `Level ${li + 1} · ${level.name}${splashes ? ` · ${splashes} ${splashes === 1 ? "splash" : "splashes"}` : " · no splashes"}${first ? "<br>New level done!" : ""}`;
      const last = nextUnsolved(li) >= LV.base.length;
      if (LV.base.every(l => S.done[l.id])) $("r-sub").innerHTML += `<br><span class="all-done">You've finished them all!</span>`;
      $("next-btn").textContent = last ? "Pick a level" : "Next level";
      $("back-btn").textContent = $("next-btn").textContent;
      $("ribbon").classList.add("show"); cardAt = performance.now(); SND.buzz("success");   // the very end of the party
      setHint("Everything stayed dry. Lovely balancing!");
    };
    const cardT = setTimeout(showCard, reduced() ? 100 : CELEB_MS);
    if (!reduced()) armSkip(() => {   // a tap after the grace: the rain stops and the card comes straight away
      clearTimeout(cardT); partyAt = []; bits = []; celebAt = 0; showCard();
    }, () => phase === "won" && level === wonLevel);
  }
  // Tap to skip (wins.md): taps and keys do nothing for the first 1.2 s, then a "Tap to skip" chip shows and a tap,
  // Enter, Space or Escape jumps to the card. A tap on a button (Retry) still does its job instead; the tap that
  // skips never also presses a card button.
  let endSkip = () => {};
  function armSkip(skip, still) {
    endSkip();
    const GRACE = 1200, t0 = performance.now();
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; chip.hidden = true; $("stage").appendChild(chip);   // at the foot of the scene, clear of the tray and the hint
    const chipT = setTimeout(() => { chip.hidden = false; }, GRACE);
    const onTap = (e) => {
      if (!still()) { endSkip(); return; }
      if (e.type === "keydown" ? !["Enter", " ", "Escape"].includes(e.key) : e.target.closest(".hf, dialog, #retry-btn, #levels-btn, #level-pill")) return;   // Retry, Levels and the header still work
      if (performance.now() - t0 < GRACE) return;
      e.preventDefault(); e.stopPropagation();
      if (e.type === "pointerdown") swallowClick();
      skip();
    };
    document.addEventListener("pointerdown", onTap, true); document.addEventListener("keydown", onTap, true);
    endSkip = () => { clearTimeout(chipT); chip.remove(); document.removeEventListener("pointerdown", onTap, true); document.removeEventListener("keydown", onTap, true); endSkip = () => {}; };
  }
  function swallowClick() {   // the lift after a skip tap must not land on the card's buttons
    const eat = (e) => { e.preventDefault(); e.stopPropagation(); };
    document.addEventListener("click", eat, true); setTimeout(() => document.removeEventListener("click", eat, true), 500);
  }
  function shavings() {
    const box = document.createElement("div"); box.className = "shavings";
    const cols = ["#f2c88e", "#eab878", "#f6d7a4", "#ffb0c0", "#b9e4ef", "#cfe9d9"];
    for (let s = 0; s < 40; s++) {
      const i = document.createElement("i");
      i.style.left = Math.random() * 100 + "%"; i.style.background = cols[s % cols.length];
      i.style.animationDuration = 1.6 + Math.random() * 1.4 + "s"; i.style.animationDelay = Math.random() * 0.6 + "s";
      i.style.setProperty("--spin", (Math.random() * 720 - 360) + "deg");
      box.appendChild(i);
    }
    document.body.appendChild(box); setTimeout(() => box.remove(), 3800);
  }
  // the win pop-up sits centred over the board, wherever the board is on this screen
  function centreRibbon() {
    const r = $("stage").getBoundingClientRect(), rb = $("ribbon").style;
    rb.setProperty("--rx", (r.left + r.width / 2) + "px"); rb.setProperty("--ry", (r.top + r.height / 2) + "px");
  }
  window.addEventListener("resize", centreRibbon);
  new MutationObserver(centreRibbon).observe($("ribbon"), { attributes: true, attributeFilter: ["class"] });
  // names a screen reader says for the tray pieces
  const SAY = { bighalf: "big half circle", half: "half circle", small: "small square", long: "long plank", tall: "tall post",
    ell: "L-shaped", tee: "T-shaped", tri: "triangle", trap: "trapezium", lop: "lopsided", grav: "gravity", plus: "plus-shaped", rect: "brick",
    circle: "coconut", big: "big coconut", zee: "Z-shaped", arch: "arch", moon: "crescent", hub: "star", cluster: "coconut cluster", totem: "totem", saddle: "notched", slot: "slotted",
    boulder: "lumpy boulder", pebble: "flat pebble", crook: "long L-shaped", tbar: "lopsided T", beam: "long stone slab", taper: "tapered slab",
    chock: "wedge", sickle: "lopsided crescent", bean: "bean-shaped pebble" };
  function hideRibbon() { $("ribbon").classList.remove("show", "oops"); $("back-btn").classList.remove("show"); $("mascot").classList.remove("cheer"); }
  function next() {
    hideRibbon();
    const j = nextUnsolved(li);
    if (j < LV.base.length) loadLevel("base", j); else openLevels();
  }

  // ---------- drawing ----------
  function draw(now) {
    const r = cv.getBoundingClientRect();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, r.width, r.height);
    ctx.translate(ox, oy); ctx.scale(scale, scale);
    const x0 = -ox / scale, x1 = (r.width - ox) / scale;
    const t = reduced() ? 0 : now;
    ART.drawScene(ctx, x0, x1, H, WATER, t, false);
    // the stone heads react a little: the brow lifts while the tower moves, and the eyes soften once it's balanced
    if (phase === "play" && blocks.some(b => b.state === "world" && (b.body.speed > 0.25 || Math.abs(b.body.angularVelocity) > 0.01))) lastMove = now;
    const mood = phase === "won" ? "happy" : phase === "lost" ? "oops" : now - lastMove < 500 ? "worried" : "calm";
    const since = now - lostAt, jolt = phase === "lost" && !reduced() && since < 500 ? Math.sin(since * 0.09) * 4 * (1 - since / 500) : 0;   // a little start of surprise
    tumble(now);
    const hop = headHop(now);
    ctx.save(); ctx.translate(waveDx, 0);
    level.platform.forEach(p => ART.drawStone(ctx, p, 3, mood, WATER, jolt, hop));
    ctx.restore();
    for (const b of blocks) if (b.state === "world") {
      let alpha = 1;
      if (b.spec.vanish) { const left = b.spec.vanish - (now - b.placedAt); if (left < 800) alpha = 0.3 + 0.7 * Math.abs(Math.sin(left / 90)); }
      ART.drawBlock(ctx, b.k, b.body.position.x, b.body.position.y, b.body.angle, b.look, alpha);
      if (b.flipAt) {   // a ring that fills up until gravity flips
        const k = 1 - (b.flipAt - now) / FLIP_MS, p = b.body.position;
        ctx.strokeStyle = ART.O; ctx.lineWidth = 5; ctx.lineCap = "round";
        ctx.beginPath(); ctx.arc(p.x, p.y, 52, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, Math.min(1, k))); ctx.stroke();
      }
    }
    ART.drawScene(ctx, x0, x1, H, WATER, t, true);
    ctx.save(); ctx.translate(waveDx, 0); level.platform.forEach(p => ART.drawFoam(ctx, p, WATER, t)); ctx.restore();
    // ripples where a block splashed, little puffs where one vanished
    // settling: one steady little ring in the water below the heads, turning evenly from the moment the last
    // block is down until the win or a splash (it never resets or blinks while the tower decides)
    if (countStart && phase === "play" && level.platform.length) {
      const p = level.platform[0], rx = p.x, ry = WATER + 42, r = 22, a = reduced() ? 0 : (now - countStart) / 260;
      ctx.fillStyle = "#fffaf3"; ctx.strokeStyle = ART.O; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(rx, ry, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#7bbf8a"; ctx.lineWidth = 7; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(rx, ry, r - 8, a - Math.PI / 2, a + Math.PI * 0.6); ctx.stroke(); ctx.lineCap = "butt";
    }
    ripples = ripples.filter(rp => now - rp.t < 900);
    for (const rp of ripples) { const k = Math.max(0, (now - rp.t) / 900); ctx.strokeStyle = ART.O; ctx.globalAlpha = 1 - k; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(rp.x, WATER + 4, 20 + k * 60, 5 + k * 8, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; }
    poofs = poofs.filter(pf => now - pf.t < 600);
    for (const pf of poofs) { const k = (now - pf.t) / 600; ctx.fillStyle = "#fff"; ctx.globalAlpha = 1 - k; for (let a = 0; a < 6; a++) { ctx.beginPath(); ctx.arc(pf.x + Math.cos(a) * 30 * k, pf.y + Math.sin(a) * 30 * k, 10 * (1 - k) + 3, 0, Math.PI * 2); ctx.fill(); } ctx.globalAlpha = 1; }
    if (bits.length || partyAt.length) { stepBits(now); drawBits(ctx, now); }
    if (held) {
      // a soft guide straight down (or up) so it's easy to see where the block will land
      const g = gdir(), p = held.body.position;
      ctx.strokeStyle = ART.O; ctx.globalAlpha = 0.25; ctx.lineWidth = 2; ctx.setLineDash([6, 8]);
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, g > 0 ? WATER : -200); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
      ART.drawBlock(ctx, held.k, p.x, p.y, held.body.angle, held.look, overlaps(held.body) ? 0.6 : 0.92);
    }
  }

  let last = performance.now(), acc = 0, lastMove = 0, lostAt = 0;
  // The win: every head hops twice (squash, stretch, a little hop) with its own "hup" and "hoh", and the
  // first hop shakes the pieces off into the lagoon. "Admire it" puts the tower back. No motion with
  // reduced motion: then the tower just stays.
  let celebAt = 0, tumbled = false, snap = null, splashSounds = 0;
  const CELEB_MS = 2400;
  const headDelay = cx => 0.05 + Math.max(0, Math.min(1, cx / W)) * 0.3;   // left to right, a ripple of hops (s)
  const LEAP = !new URLSearchParams(location.search).has("hop");   // heads leap right out of the water on little feet (Jaime's idea); ?hop for the old squashy hop
  function hopAt(u) {   // u: seconds since this hop began
    if (LEAP) return leapAt(u);
    if (u < 0 || u > 0.45) return null;
    if (u < 0.08) { const q = u / 0.08; return { dy: 0, sx: 1 + 0.08 * q, sy: 1 - 0.12 * q }; }   // crouch
    if (u < 0.37) { const q = (u - 0.08) / 0.29; return { dy: -30 * 4 * q * (1 - q), sx: 0.95, sy: 1.08 }; }   // up and down, stretched
    const q = (u - 0.37) / 0.08; return { dy: 0, sx: 1.07 - 0.07 * q, sy: 0.9 + 0.1 * q };   // land with a squash
  }
  function leapAt(u) {   // a big leap clear of the water: feet show, they kick a little in the air
    if (u < 0 || u > 0.62) return null;
    if (u < 0.08) { const q = u / 0.08; return { dy: 0, sx: 1 + 0.08 * q, sy: 1 - 0.1 * q }; }
    if (u < 0.54) { const q = (u - 0.08) / 0.46, dy = -125 * 4 * q * (1 - q); return { dy, sx: 0.96, sy: 1.06, feet: dy < -8, kick: Math.sin(q * Math.PI * 3) * 0.25 }; }
    const q = (u - 0.54) / 0.08; return { dy: 0, sx: 1.08 - 0.08 * q, sy: 0.9 + 0.1 * q };
  }
  const HOP2 = 0.6;   // the second hop starts this much later
  function celebrate(now) {
    snap = blocks.map(b => b.state === "world" ? { x: b.body.position.x, y: b.body.position.y, a: b.body.angle } : null);
    tumbled = false; splashSounds = 0;
    const cxs = level.platform.filter(p => p.h && p.y + p.h / 2 >= WATER).flatMap(p => ART.headsOf(p).map(h => h.cx));
    cxs.forEach((cx, i) => {   // each head its own pitch, a little apart
      const p = [1, 1.22, 0.88, 1.12, 0.95][i % 5], d = headDelay(cx);
      SND.voice(p, 0, d + 0.06); SND.voice(p, 1, d + HOP2 + 0.3);
    });
    celebAt = reduced() ? 0 : now;
    if (celebAt) party(now, cxs);
  }
  function headHop(now) {
    if (!celebAt || phase !== "won") return null;
    const el = (now - celebAt) / 1000;
    if (el > 2) return null;
    return cx => { const d = headDelay(cx); return hopAt(el - d) || hopAt(el - d - HOP2); };
  }
  function tumble(now) {   // the first hop throws the pieces off, with a splash each as they land in the water
    if (!celebAt || phase !== "won") return;
    if (!tumbled && now - celebAt > 260) {
      tumbled = true;
      for (const b of blocks) if (b.state === "world") {
        const dx = b.body.position.x - 300, side = Math.abs(dx) > 8 ? Math.sign(dx) : Math.random() < 0.5 ? -1 : 1;
        Body.setVelocity(b.body, { x: side * (5 + Math.random() * 3), y: -gdir() * (3.5 + Math.random() * 2.5) });
        Body.setAngularVelocity(b.body, side * (0.08 + Math.random() * 0.1));
      }
    }
    if (tumbled && gdir() > 0) for (const b of blocks) if (b.state === "world" && !b.dunked && b.body.position.y > WATER) {
      b.dunked = true; splashAt(b.body.position.x, now, 18, 1.3);
      if (splashSounds++ < 3) SND.splash();
    }
  }
  // ---------- the island's party (Jaime: "make it overkill") ----------
  // Palm fronds and coconuts rain down from the sky; the coconuts bonk off the heads' tops (they're hopping, so
  // it's a bit of a juggle) and land in the lagoon with a splash. Every head lands its leaps with a spray, and
  // every piece thrown off the tower goes in with a big splash. All of it is just drawing: nothing here touches
  // the physics. None of it with reduced motion.
  let bitsAt = 0, bonks = 0, dunks = 0, bonkBuzzed = false, lastClonk = 0, lastDunk = 0;
  const rnd = (a, b) => a + Math.random() * (b - a);
  function party(now, cxs) {
    bits = []; partyAt = []; bonks = 0; dunks = 0; bonkBuzzed = false; bitsAt = now;
    if (gdir() < 0) return;   // upside-down gravity: no rain from the sky
    for (let i = 0; i < 36; i++) partyAt.push({ t: now + rnd(0, 2100), kind: "frond" });
    for (let i = 0; i < 16; i++) partyAt.push({ t: now + rnd(150, 1900), kind: "nut", aim: cxs.length && Math.random() < 0.7 ? cxs[i % cxs.length] : null });
    if (LEAP) cxs.forEach(cx => { const d = headDelay(cx) * 1000; for (const h of [0, HOP2 * 1000]) partyAt.push({ t: now + d + h + 540, kind: "land", x: cx }); });
  }
  function splashAt(x, now, n = 10, big = 1) {   // a fan of droplets thrown up from the water, and a ripple
    ripples.push({ x, t: now });
    if (reduced()) return;
    for (let i = 0; i < n; i++) bits.push({ kind: "drop", x: x + rnd(-10, 10), y: WATER - 2, vx: rnd(-3.4, 3.4) * big, vy: -rnd(4, 9) * big, r: rnd(3.5, 7) });
  }
  function headTops() {   // where each standing head's top is right now (they may be mid-leap)
    const hop = headHop(clock()), out = [];
    for (const p of level.platform) if (p.h && p.y + p.h / 2 >= WATER) for (const h of ART.headsOf(p)) {
      const m = hop && hop(h.cx), top = p.y - p.h / 2;
      out.push({ cx: h.cx, half: h.S * 0.42, y: m ? WATER + m.dy + (top - WATER) * m.sy : top });
    }
    return out;
  }
  function stepBits(now) {
    const f = Math.max(0, Math.min(3, (now - bitsAt) / (1000 / 60))); bitsAt = now;
    if (!f) return;
    const r = cv.getBoundingClientRect(), skyTop = -oy / scale - 60, x0 = -ox / scale, x1 = (r.width - ox) / scale;
    partyAt = partyAt.filter(e => {
      if (now < e.t) return true;
      if (e.kind === "frond") bits.push({ kind: "frond", x: rnd(x0 + 20, x1 - 20), y: skyTop - rnd(0, 40), vx: rnd(-0.6, 0.6), vy: rnd(1.6, 2.8), a: rnd(0, 6.3), va: rnd(-0.06, 0.06), ph: rnd(0, 6.3), len: rnd(42, 60), green: Math.random() < 0.5 });
      else if (e.kind === "nut") bits.push({ kind: "nut", x: e.aim != null ? e.aim + rnd(-18, 18) : rnd(x0 + 30, x1 - 30), y: skyTop - rnd(0, 60), vx: rnd(-0.4, 0.4), vy: rnd(1, 3), a: 0, va: rnd(-0.08, 0.08), hits: 0 });
      else if (e.kind === "land") { splashAt(e.x - 18, now, 7, 0.9); splashAt(e.x + 18, now, 7, 0.9); }
      return false;
    });
    const tops = bits.some(b => b.kind === "nut") ? headTops() : [];
    bits = bits.filter(b => {
      if (b.kind === "frond") {
        b.ph += 0.06 * f; b.x += (b.vx + Math.sin(b.ph) * 1.3) * f; b.y += b.vy * f; b.a += (b.va + Math.cos(b.ph) * 0.02) * f;
        return b.y < WATER + 6;
      }
      if (b.kind === "drop") { b.vy += 0.38 * f; b.x += b.vx * f; b.y += b.vy * f; return !(b.vy > 0 && b.y > WATER + 4); }
      // a coconut
      const py = b.y; b.vy = Math.min(16, b.vy + 0.42 * f); b.x += b.vx * f; b.y += b.vy * f; b.a += b.va * f;
      const R = 22;
      if (b.vy > 0 && b.hits < 3) for (const t of tops) if (Math.abs(b.x - t.cx) < t.half && py + R <= t.y + 6 && b.y + R >= t.y) {
        b.y = t.y - R; b.vy = -(b.vy * 0.62 + 2.5); b.vx = (b.x - t.cx) / t.half * 3.5 + rnd(-1.5, 1.5); b.va = b.vx * 0.04; b.hits++;
        // every bonk is heard: the first eight clearly, the rest quieter and never two within 90 ms
        if (bonks++ < 8) { SND.clonk(0.7); lastClonk = now; } else if (now - lastClonk >= 90) { SND.clonk(0.4); lastClonk = now; }
        // haptics on the bonk frame: the first coconut a medium thud, then light ones, sharing the landing buzzes'
        // quarter-second gap so the tumbling tower and the coconuts never pile up into a rattle
        if (now - lastBuzz >= (bonkBuzzed ? 250 : 45)) { SND.buzz(bonkBuzzed ? "light" : "medium"); bonkBuzzed = true; lastBuzz = now; }
        bits.push({ kind: "bonk", x: b.x, y: t.y - 4, t: now });
        break;
      }
      if (b.y > WATER + 4) { splashAt(b.x, now, 12, 1.1); if (dunks++ < 4) { SND.splash(); lastDunk = now; } else if (now - lastDunk >= 140) { SND.splash(0.4); lastDunk = now; } return false; }   // every coconut's splash is heard: the first four full, the rest soft
      return true;
    });
    bits = bits.filter(b => b.kind !== "bonk" || now - b.t < 320);
  }
  const COCO_LOOK = ART.blockLook({ k: "circle" });
  function frondPath(ctx, L) {   // the frond's silhouette: four broad pointed leaflets a side, notched only part way in
    const H = [10, 13, 12, 8], w = L * 0.24;
    ctx.beginPath(); ctx.moveTo(-L / 2, 0);
    for (const s of [-1, 1]) {
      for (let k = 0; k < 4; k++) {
        const i = s < 0 ? k : 3 - k, x = -L / 2 + L * 0.04 + w * i, h = s * H[i], n = h * 0.4;
        if (s < 0) { ctx.lineTo(x, i ? n : -1.5); ctx.quadraticCurveTo(x + w * 0.35, h * 1.1, x + w * 1.2, h * 1.05); ctx.quadraticCurveTo(x + w * 1.05, h * 0.75, x + w, i < 3 ? H[i + 1] * -0.4 : -1); }
        else { ctx.lineTo(x + w, i < 3 ? H[i + 1] * 0.4 : 1); ctx.quadraticCurveTo(x + w * 1.05, h * 0.75, x + w * 1.2, h * 1.05); ctx.quadraticCurveTo(x + w * 0.3, h * 1.05, x, i ? n : 1.5); }
      }
      if (s < 0) ctx.lineTo(L / 2 + 3, 0);
    }
    ctx.closePath();
  }
  function drawBits(ctx, now) {
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    for (const b of bits) {
      if (b.kind === "frond") {   // a palm frond: four broad leaflets either side, a thin green spine, one brown outline round it all
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a);
        const L = b.len;
        frondPath(ctx, L); ctx.fillStyle = b.green ? "#78c45e" : "#8fd06c"; ctx.fill();
        ctx.strokeStyle = "#5c9e47"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(-L / 2 - 6, 0); ctx.quadraticCurveTo(0, -1.5, L / 2, 0); ctx.stroke();
        frondPath(ctx, L); ctx.strokeStyle = ART.O; ctx.lineWidth = 2; ctx.stroke();
        ctx.restore();
      } else if (b.kind === "nut") { ctx.save(); ctx.translate(b.x, b.y); ctx.scale(0.69, 0.69); ART.drawBlock(ctx, "circle", 0, 0, b.a, COCO_LOOK, 1, 3 / 0.69 * 0.85); ctx.restore(); }   // a smaller coconut (r 22)
      else if (b.kind === "drop") {
        ctx.fillStyle = "#d4f1f4"; ctx.strokeStyle = ART.O; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (b.kind === "bonk") {   // little lines popping out where a coconut hits a head
        const k = (now - b.t) / 320; ctx.strokeStyle = ART.O; ctx.lineWidth = 2.6; ctx.globalAlpha = 1 - k; ctx.beginPath();
        for (const a of [-2.6, -2.0, -1.57, -1.1, -0.5]) { const r0 = 14 + k * 10, r1 = r0 + 9; ctx.moveTo(b.x + Math.cos(a) * r0, b.y + Math.sin(a) * r0); ctx.lineTo(b.x + Math.cos(a) * r1, b.y + Math.sin(a) * r1); }
        ctx.stroke(); ctx.globalAlpha = 1;
      }
    }
  }
  function admire() {   // put the tower back as it was when it balanced, and keep it there
    if (!snap) return;
    blocks.forEach((b, i) => { const s0 = snap[i]; if (!s0) return;
      Body.setStatic(b.body, true); Body.setPosition(b.body, { x: s0.x, y: s0.y }); Body.setAngle(b.body, s0.a); });
    celebAt = 0;
  }
  function frame(now) {
    acc += Math.min(100, now - last); last = now;
    while (acc >= 1000 / 60) { Engine.update(engine, 1000 / 60); acc -= 1000 / 60; }
    step(now + skew);
    draw(now + skew);
    requestAnimationFrame(frame);
  }

  // ---------- hint line ----------
  let tipTimer = 0;
  function trayNote(text) { const e = document.querySelector("#tray .empty"); if (e) e.textContent = text; }
  function setHint(t, kind) {
    const h = $("hint"); h.textContent = t; h.classList.toggle("kind", !!kind);
    clearTimeout(tipTimer);
    if (kind) tipTimer = setTimeout(() => { if (phase === "play" && !countStart) setHint(level.tip); }, 5000);
  }

  // ---------- level picker ----------
  let pickerSet = "base";
  function openLevels(set) {
    pickerSet = "base";
    renderLevels(); $("levels").showModal();
  }
  function renderLevels() {
    const doneCount = LV.base.filter((_, i) => S.done[levelId("base", i)]).length;
    $("lv-modes").innerHTML = [["base", HI.svg("levels") + "Levels", `${doneCount} of ${LV.base.length} done`]]
      .map(([m, t, d]) => `<button class="pm-card${m === pickerSet ? " on" : ""}" role="radio" aria-checked="${m === pickerSet}" data-m="${m}"><span class="nm">${t}</span><span class="ds">${d}</span></button>`).join("");
    const g = $("lv-grid");
    g.classList.toggle("list", pickerSet === "twists");
    if (pickerSet === "base") g.innerHTML = LV.base.map((l, i) => {
      const ok = unlocked(i), done = S.done[levelId("base", i)], cur = setName === "base" && li === i;
      return `<button class="lv${done ? " done" : ""}${cur ? " cur" : ""}" data-set="base" data-i="${i}" ${ok ? "" : "disabled"} aria-label="Level ${i + 1}, ${l.name}${l.intro ? ", something new" : ""}${done ? ", done" : ok ? "" : ", locked"}">${ok ? i + 1 : HI.svg("lock")}${done ? `<span class="tick">${HI.svg("check")}</span>` : ""}${l.intro && ok ? `<span class="new">${HI.svg("sparkle")}</span>` : ""}</button>`;
    }).join("");
    else g.innerHTML = LV.twists.map((l, i) => `<button class="lv tw${S.done[levelId("twists", i)] ? " done" : ""}" data-set="twists" data-i="${i}">${l.name}${S.done[levelId("twists", i)] ? ` ${HI.svg("check")}` : ""}<small>${l.twist}</small></button>`).join("");
  }
  $("lv-modes").addEventListener("click", e => { const t = e.target.closest("[data-m]"); if (t) { pickerSet = t.dataset.m; renderLevels(); } });
  $("lv-grid").addEventListener("click", e => { const t = e.target.closest("[data-i]"); if (!t || t.disabled) return; $("levels").close(); loadLevel(t.dataset.set, +t.dataset.i); fit(); });

  // ---------- buttons ----------
  $("retry-btn").addEventListener("click", () => { SND.buzz("light"); loadLevel(setName, li); fit(); });
  $("levels-btn").addEventListener("click", () => openLevels("base"));
  $("level-pill").addEventListener("click", () => openLevels());
  const onward = () => { if (phase === "lost") loadLevel(setName, li); else next(); fit(); };
  $("next-btn").addEventListener("click", onward);
  $("back-btn").addEventListener("click", onward);
  $("admire-btn").addEventListener("click", () => { if (phase === "won") admire(); $("ribbon").classList.remove("show"); $("back-btn").classList.add("show"); });
  // a tap around the card closes it, the same as Admire it (wins.md); a tap on the card or a button does what it did.
  // A tap in the card's first moment is ignored, so the tap that skipped the party never closes the card it brought.
  let cardAt = 0;
  document.addEventListener("click", (e) => {
    if (!$("ribbon").classList.contains("show") || performance.now() - cardAt < 400) return;
    if (e.target.closest("#ribbon, button, a, input, select, label, dialog")) return;
    $("admire-btn").click();
  });
  $("help-btn").addEventListener("click", () => { $("help").showModal(); $("help").scrollTop = 0; });
  $("help").addEventListener("click", () => $("help").close());   // a tap anywhere, on the sheet or around it, closes it
  $("settings-btn").addEventListener("click", () => { $("opt-sound").checked = S.sound; $("settings").showModal(); });
  $("opt-sound").addEventListener("change", e => { S.sound = e.target.checked; save(); SND.set(S.sound); if (S.sound) SND.knock(); });

  // ---------- go ----------
  $("mascot").innerHTML = ART.mascot();
  let ci = LV.base.findIndex(l => l.id === (S.cur || {}).id);
  // left after a win (often on the card): on to the next level, as the card's Next level would have; after the last, the list
  let toList = false;
  if (ci >= 0 && S.owed === LV.base[ci].id) { const j = nextUnsolved(ci); if (j < LV.base.length && unlocked(j)) ci = j; else toList = j >= LV.base.length; }
  // pick up where they were; if that's gone, the first level not yet done that's open
  const first = LV.base.findIndex((l, i) => !S.done[l.id] && unlocked(i));
  loadLevel("base", ci >= 0 && unlocked(ci) ? ci : Math.max(0, first));
  if (toList) openLevels();
  fit();
  if (document.fonts) document.fonts.ready.then(fit);
  window.addEventListener("load", fit);
  requestAnimationFrame(frame);
  if (!S.seenHelp) { S.seenHelp = true; save(); $("help").showModal(); $("help").scrollTop = 0; }
  // for testing: place block j at a spot, as if dragged there
  window.__balance = { blocks: () => blocks, engine, loadLevel, phase: () => phase, splashes: () => splashes, winWhy: () => winWhy,
    place(j, x, y, ang = 0) { blocks[j].angle = ang; startHold(j, { x, y }); moveHeld({ x, y }); drop(false); },
    // run the world `ms` forward as fast as it will go
    run(ms) { quiet = true; for (let t = 0; t < ms; t += 1000 / 60) { Engine.update(engine, 1000 / 60); skew += 1000 / 60; step(performance.now() + skew); } quiet = false; },
    gravity: () => engine.gravity.y,
    settleState: () => ({ countStart, stillSince, looseSince, holdSince, vetoes, falls, peek: !!peek, peekAgain, now: clock() }) };
  // for the test robot, on this computer only: start the island's party as if the level were balanced
  if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) window.__balance.win = () => { if (phase === "won") return false; win(); return true; };
})();
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => SND.tap());
