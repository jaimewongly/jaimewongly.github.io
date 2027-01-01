// Stampede: galloping horses come from every side. Tap a horse to make it stop or go.
// One spook ends the round; the score is how many horses got through safely.
// The ranch grows as you play: new trails open, and the herd gets faster and busier.
(() => {
  "use strict";
  const T = window.THEME;
  const $ = (id) => document.getElementById(id);
  const KEY = "crossroads:v1";
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- name, ornament, tab icon ----------
  document.title = `${T.NAME} · ${T.TAGLINE}`;
  $("game-name").textContent = T.NAME;
  $("game-tag").textContent = T.TAGLINE;
  $("orn").innerHTML = T.ornament();
  document.querySelectorAll("[data-name]").forEach((el) => { el.textContent = T.NAME; });
  const ico = document.createElement("link"); ico.rel = "icon"; ico.href = T.favicon(); document.head.appendChild(ico);

  // ---------- saved state ----------
  const blank = () => ({ layout: "one", bests: {}, rounds: 0, opts: { sound: true }, seenHelp: false });
  let S;
  try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { S = blank(); }
  S.opts = Object.assign({ sound: true }, S.opts);
  S.bests = Object.assign({ one: 0, town: S.best || 0 }, S.bests); delete S.best;   // the old single best was the town's
  if (S.layout !== "one" && S.layout !== "town") S.layout = "one";
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private browsing */ } };
  SND.set(S.opts.sound);
  ["pointerdown", "keydown"].forEach((ev) => document.addEventListener(ev, () => SND.unlock(), { once: true, capture: true }));

  // ---------- tuning: two layouts, and how each one gets busier ----------
  // A road has 1 or 2 lanes each way. Lanes are 34 wide; a road is 34 x lanes either side of its centre line.
  // Stages open a road's lanes as the score climbs (lane 0 is the one nearest the centre line).
  const LAYOUTS = {
    one: {
      name: "One crossing", desc: "One crossroads that gets wilder and wilder",
      roads: [{ axis: "v", at: 0.5, lanes: 2 }, { axis: "h", at: 0.5, lanes: 2 }],
      stages: [{ score: 0, road: 0, lane: 0 }, { score: 0, road: 1, lane: 0 }, { score: 8, road: 1, lane: 1 }, { score: 20, road: 0, lane: 1 }],
      speedUp: (score) => 1 + Math.min(1.5, score * 0.013),
      // the same top speed as ever, reached about twice as slowly (it used to hit the wall at ~90 s for everyone)
      // busy from the start (Jaime, 2026-12-26: one or two cars at a time was no fun): it opens at 1.15 s, not 1.9 s, same top
      spawnGap: (score, lanes) => Math.max(0.3, 1.15 * Math.pow(0.994, score)) / (1 + 0.25 * (lanes - 2)),
    },
    town: {
      name: "Busy ranch", desc: "New trails and crossings open as you go",
      roads: [{ axis: "v", at: 0.5, lanes: 1 }, { axis: "h", at: 0.52, lanes: 1 }, { axis: "h", at: 0.2, lanes: 1 },
        { axis: "v", at: 0.8, lanes: 1 }, { axis: "h", at: 0.82, lanes: 1 }, { axis: "v", at: 0.2, lanes: 1 }],
      stages: [0, 0, 10, 24, 42, 64].map((score, road) => ({ score, road, lane: 0 })),
      speedUp: (score) => 1 + Math.min(1.1, score * 0.009),
      spawnGap: (score, lanes) => Math.max(0.5, 1.5 * Math.pow(0.995, score)) / (1 + 0.14 * (lanes - 2)),   // busy from the start too, gentler ramp, same top
    },
  };
  // Drivers are cautious: they cruise slowly and wait at each crossing until you rush them through
  // with a swipe. Left waiting too long, they lose patience and set off by themselves, looking or not.
  const BASE_SPEED = 52;      // a calm cruise
  const RUSH = 9;             // a rushed vehicle goes this many times faster, all the way out of town (6.5 felt slow: Jaime, 2026-12-25)
  const patience = (score) => 6 - Math.min(2.4, score * 0.02);   // never less than 3.6 s
  // The relief valve: a lane with two drivers already waiting gets no new arrivals, and every driver
  // waiting anywhere stretches the gap before the next arrival a little, so a jam can drain instead of
  // feeding itself.
  const QUEUE_FULL = 2, BACK_OFF = 0.15;
  // a round opens with a little rush hour: the first few vehicles roll in quickly from different sides
  const OPENING = 4, OPENING_GAP = 0.55, WARM_UP = 2.4;
  let L = LAYOUTS[S.layout];
  const hw = (r) => 34 * r.lanes;                       // half a road's width
  const FOOTPATH = 8;
  const stopLine = (r) => hw(r) + 14;                    // cautious drivers wait behind the zebra

  // ---------- canvas and the town ----------
  const canvas = $("town"), ctx = canvas.getContext("2d"), wrap = $("town-wrap");
  let W = 600, H = 600, view = { s: 1, ox: 0, oy: 0 }, dpr = 1, ground = null, gates = null;
  function sizeTown(newWorld) {
    const cw = wrap.clientWidth, ch = wrap.clientHeight;
    dpr = Math.min(2.5, window.devicePixelRatio || 1);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    canvas.style.width = cw + "px"; canvas.style.height = ch + "px";
    if (newWorld) {
      const s = Math.max(0.7, Math.min(1.35, Math.min(cw, ch) / 440));
      W = cw / s; H = ch / s;
    }
    const s = Math.min(cw / W, ch / H);
    view = { s, ox: (cw - W * s) / 2, oy: (ch - H * s) / 2 };
    ground = null; gates = null;
  }

  // ---------- the round ----------
  let opening = 0;
  let state = "ready", score = 0, stage = 0, cars = [], nextId = 1, spawnIn = 1, clock = 0, crash = null, paused = false;
  let laneAge = [];  // seconds since each road's lanes opened (-1: not yet)
  function setLayout() {
    L = LAYOUTS[S.layout];
    laneAge = L.roads.map((r) => new Array(r.lanes).fill(-1));
    stage = 0;
    while (stage < L.stages.length && L.stages[stage].score <= 0) { const g = L.stages[stage++]; laneAge[g.road][g.lane] = 99; }
    ground = null;
  }
  function newRound() {
    sizeTown(true);
    setLayout();
    stopShow(); SND.stopNewBest(); NEWBEST.stop();
    score = 0; cars = []; spawnIn = 0.15; clock = 0; crash = null; opening = OPENING;
    state = "play";
    hideCard(); $("look-btn").hidden = true; $("pause-btn").hidden = false;
    paused = false; $("pause-btn").textContent = "Pause";
    hud();
    roundNo++;
    setHint(firstTips.on ? "Swipe a waiting horse the way it’s running to rush it across." : "", true);
    // the town is already going when the round starts: the opening traffic has had WARM_UP seconds to roll in,
    // so the first vehicles reach their lines within a couple of seconds (nobody is at a line yet, so nothing can bump)
    for (let i = 0; i < WARM_UP * 60 && state === "play"; i++) step(1 / 60);
  }

  const roadPos = (r) => r.at * (r.axis === "v" ? W : H);
  const roadOpen = (i) => laneAge[i] && laneAge[i][0] >= 0;
  const openRoads = () => L.roads.filter((r, i) => roadOpen(i));
  const openLanes = () => laneAge.reduce((a, l) => a + l.filter((x) => x >= 0).length, 0);
  // lane k's centre for traffic going dir (drive on the right)
  function laneOf(r, dir, k) { const c = roadPos(r), off = 17 + 34 * k; return r.axis === "v" ? c - dir * off : c + dir * off; }

  function pickKind() {
    const kinds = Object.entries(T.KINDS).filter(([k]) => k !== "monster" || score >= 4);
    const total = kinds.reduce((a, [, k]) => a + k.weight, 0);
    let r = Math.random() * total;
    for (const [name, k] of kinds) { r -= k.weight; if (r <= 0) return name; }
    return "car";
  }
  function spawn() {
    const entries = [];
    const queued = (r, dir, k) => { const lane = laneOf(r, dir, k);
      return cars.filter((c) => c.axis === r.axis && c.dir === dir && Math.abs(c.lane - lane) < 1 && (c.atLine || c.stopped || c.speed < 8)).length; };
    L.roads.forEach((r, i) => laneAge[i].forEach((age, k) => {
      if (age > 1.4) [1, -1].forEach((dir) => { if (queued(r, dir, k) < QUEUE_FULL) entries.push([r, dir, k]); });
    }));
    for (let tries = 0; tries < 8 && entries.length; tries++) {
      const [r, dir, lk] = entries.splice(Math.floor(Math.random() * entries.length), 1)[0];
      const kind = pickKind(), k = T.KINDS[kind], len = r.axis === "v" ? H : W;
      const start = dir > 0 ? -k.L / 2 - 4 : len + k.L / 2 + 4;
      const lane = laneOf(r, dir, lk);
      // keep a gap behind the last vehicle that came in on this lane
      const clear = cars.every((c) => c.axis !== r.axis || c.dir !== dir || Math.abs(c.lane - lane) > 1 ||
        (c.pos - start) * dir > (c.L + k.L) / 2 + 26 + (r.axis === "v" ? 38 : 0));
      if (!clear) continue;
      const v = {
        id: nextId++, kind, axis: r.axis, dir, lane, pos: start, L: T.lengthOn(kind, r.axis), W: k.W,
        top: k.speed * BASE_SPEED * L.speedUp(score) * (0.9 + Math.random() * 0.2),
        speed: 0, stopped: false, waited: 0, mood: "happy", ...T.dress(kind),
        heavy: !!k.heavy, rush: false, go: null, lineWait: 0, atLine: false,
      };
      v.speed = v.top;
      cars.push(v);
      return true;
    }
    return false;
  }

  // the next road to cross on a vehicle's way that its back hasn't cleared yet (null: none left)
  function nextCrossing(v) {
    let best = null, bd = Infinity;
    const tail = v.pos - v.dir * v.L / 2;
    L.roads.forEach((r, i) => {
      if (!roadOpen(i) || r.axis === v.axis) return;
      const c = roadPos(r);
      if ((c + v.dir * hw(r) - tail) * v.dir <= 0) return;   // already through this one
      const d = (c - v.pos) * v.dir;
      if (d < bd) { bd = d; best = r; }
    });
    return best;
  }
  // a swipe: rush this vehicle all the way out of town (it still never bumps the one ahead)
  function rushIt(v) {
    if (v.rush && !v.stopped) return;
    v.stopped = false; v.waited = 0; v.lineWait = 0;
    v.rush = true;
    SND.beep(v.kind); SND.buzz("select");
  }

  // the gap a vehicle keeps behind the one ahead in its lane
  function queueRoom(v, ahead) {
    if (v.axis === "h") return 8;
    return 12;                             // front and back views stand inside their own footprint
  }

  // where a vehicle is on the ground, and its footprint
  function place(v) { if (v.axis === "h") { v.x = v.pos; v.y = v.lane; } else { v.x = v.lane; v.y = v.pos; } }
  function foot(v, shrink = 0) {
    const hw = (v.axis === "h" ? v.L : v.W) / 2 - shrink, hh = (v.axis === "h" ? v.W : v.L) / 2 - shrink;
    return [v.x - hw, v.y - hh, v.x + hw, v.y + hh];
  }
  const overlap = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

  function step(dt) {
    clock += dt;
    laneAge = laneAge.map((l) => l.map((a) => (a >= 0 ? a + dt : a)));
    // new lanes or a new road open
    if (stage < L.stages.length && score >= L.stages[stage].score) {
      const g = L.stages[stage++], fresh = g.lane === 0;
      laneAge[g.road][g.lane] = 0;
      gates = null; SND.road(); SND.buzz("light"); toast(fresh ? "A new trail is open!" : "A new lane is open!");
      setHint(fresh ? "New trail! Keep an eye on every crossing." : "The grass is cleared: a new lane is open at the same crossing.");
      hud();
    }
    spawnIn -= dt;
    if (spawnIn <= 0) {
      const came = spawn();
      const waiting = cars.filter((c) => c.atLine || c.stopped).length;
      if (came && opening > 0) { opening--; spawnIn = OPENING_GAP * (0.8 + Math.random() * 0.4); }
      else spawnIn = (1 + BACK_OFF * waiting) * L.spawnGap(score, openLanes()) * (0.75 + Math.random() * 0.5);
    }
    const wait = patience(score);
    // front vehicles first in every lane, so the ones behind always know where the one ahead ends up
    cars.sort((a, b) => b.pos * b.dir - a.pos * a.dir);
    for (const v of cars) {
      const front = v.pos + v.dir * v.L / 2;
      const c = nextCrossing(v);
      if (v.go !== null && v.go !== c) v.go = null;
      let want = v.stopped ? 0 : v.rush ? v.top * RUSH : v.top;
      v.atLine = false;
      // cautious: ease to a stop at the next crossing's line and wait there
      if (!v.stopped && !v.rush && c !== null && v.go !== c) {
        const dist = (roadPos(c) - v.dir * stopLine(c) - front) * v.dir;
        if (dist < -3) v.go = c;                               // already past the line (e.g. let go mid-crossing)
        else {
          want = Math.min(want, Math.sqrt(2 * 150 * Math.max(0, dist - 0.5)));
          if (dist < 4 && v.speed < 6) {
            v.atLine = true; v.lineWait += dt;
            if (v.lineWait > wait) { v.go = c; v.lineWait = 0; SND.horn(v.kind); }
          }
        }
      }
      if (!v.atLine) v.lineWait = 0;
      // never bump the vehicle in front in the same lane: match its speed early enough to stop in time
      let ahead = null, gap = Infinity;
      for (const o of cars) {
        if (o === v || o.axis !== v.axis || o.dir !== v.dir || Math.abs(o.lane - v.lane) > 1) continue;
        const d = (o.pos - v.pos) * v.dir - (o.L + v.L) / 2;
        if (d > -4 && d < gap) { gap = d; ahead = o; }
      }
      const acc = v.rush ? (v.heavy ? 700 : 1800) : v.heavy ? 100 : 220, brake = v.heavy ? 260 : 520;
      if (ahead) {
        // the fastest speed from which it can still stop 8 behind the one ahead (with room to spare)
        // in an up-and-down lane the lower vehicle's body is drawn rising over the one above it, so keep that much more room
        const room = queueRoom(v, ahead);
        if (gap < room) want = Math.min(want, ahead.speed * 0.9);
        // (assuming the one ahead might brake as hard as anyone can, at 520)
        else want = Math.min(want, Math.sqrt(ahead.speed * ahead.speed * (brake / 520) + 2 * brake * 0.6 * (gap - room)));
      }
      v.speed = v.speed < want ? Math.min(want, v.speed + acc * dt) : Math.max(want, v.speed - brake * dt);
      v.pos += v.speed * v.dir * dt;
      // the hard rule: never closer than 3 to the one ahead, whatever happens
      if (ahead) {
        const g = (ahead.pos - v.pos) * v.dir - (ahead.L + v.L) / 2;
        const hard = queueRoom(v, ahead) - 5;
        if (g < hard) { v.pos = ahead.pos - v.dir * ((ahead.L + v.L) / 2 + hard); v.speed = Math.min(v.speed, ahead.speed); }
      }
      v.braking = v.speed < v.top * 0.6;
      if (v.stopped) {
        v.waited += dt;
        v.mood = v.waited > wait - 1.8 ? "worried" : "happy";
        if (v.waited > wait) { v.stopped = false; v.waited = 0; v.mood = "happy"; v.go = c; SND.horn(v.kind); }
      } else v.mood = v.atLine && v.lineWait > wait - 1.8 ? "worried" : "happy";
      place(v);
    }
    // through safely
    const before = cars.length;
    cars = cars.filter((v) => {
      const len = v.axis === "h" ? W : H;
      const gone = v.dir > 0 ? v.pos - v.L / 2 > len + 2 : v.pos + v.L / 2 < -2;
      return !gone;
    });
    const got = before - cars.length;
    if (got) { score += got; SND.through(); SND.buzz("light"); hud(true); }
    // bumps: only vehicles crossing each other's paths can meet
    for (let i = 0; i < cars.length; i++) for (let j = i + 1; j < cars.length; j++) {
      const a = cars[i], b = cars[j];
      if (a.axis === b.axis) continue;
      if (overlap(foot(a, 3), foot(b, 3))) { bump(a, b); return; }
    }
  }

  function bump(a, b) {
    state = "over";
    a.mood = b.mood = "dizzy"; a.speed = b.speed = 0;
    crash = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, t: 0 };
    SND.crash(); SND.buzz("light"); SND.hum(0, 0);
    const prev = S.bests[S.layout], isBest = score > prev, first = !S.rounds;
    if (isBest) { S.bests[S.layout] = score; if (window.HOUSE_BESTS) HOUSE_BESTS.record('crossroads', 'best:' + S.layout, 'score', score, L.name); }
    S.rounds++;
    if (reduced()) setHint("");   // its card comes before the tip's fade would end
    firstTips.done(roundNo);   // every round ends in a bump: one game
    save(); hud();
    $("pause-btn").hidden = true;
    if (isBest && score > 0 && !first) newBestShow(prev);
    else setTimeout(() => showOver(isBest && score > 0, first), reduced() ? 300 : 1100);
  }

  // ---------- a new best: the bump, then the herd plays a fanfare ("Horn Orchestra", SND.newBest) ----------
  // and a hot-air balloon tows a NEW BEST banner over the ranch while the herd gallops past (js/newbest.js).
  // The "New best!" card waits for the fanfare to land; the balloon and the herd carry on above and below it.
  let show = null;
  function newBestShow(prev) {
    const done = () => { stopShow(); showOver(true, false, prev); };
    if (reduced()) { setTimeout(() => { SND.newBest(); NEWBEST.start(score); done(); }, 300); return; }   // a still banner, no motion
    // tap to skip after a 1.2 s grace (a swipe that was already on its way mustn't skip it), with the house chip
    const GRACE = 1200, t0 = performance.now();
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; chip.hidden = true; document.body.appendChild(chip);
    show = { timers: [], skip: null, chip };
    const at = (ms, f) => show.timers.push(setTimeout(f, ms));
    at(GRACE, () => { chip.hidden = false; });
    const START = 450;                                       // let the spook land first
    at(START, () => { SND.newBest(); NEWBEST.start(score); });
    at(START + 1500, done);                                  // the card about 2 s after the bonk, once the banner is in
    // tap or key anywhere: the card at once, and the click that follows can't land on it
    show.skip = (e) => {
      if (e.type === "keydown" && !["Enter", " ", "Escape"].includes(e.key)) return;
      if (performance.now() - t0 < GRACE) return;
      e.preventDefault();
      done();
      const eat = (e) => { e.stopPropagation(); e.preventDefault(); };
      document.addEventListener("click", eat, { capture: true, once: true });
      setTimeout(() => document.removeEventListener("click", eat, true), 400);
    };
    ["pointerdown", "keydown"].forEach((ev) => document.addEventListener(ev, show.skip, true));
  }
  function stopShow() {
    if (!show) return;
    show.timers.forEach(clearTimeout); show.chip.remove();
    ["pointerdown", "keydown"].forEach((ev) => document.removeEventListener(ev, show.skip, true));
    show = null;
  }

  // ---------- drawing ----------
  const roadsAt = (roads, x, y, pad) => roads.some((r) => Math.abs((r.axis === "v" ? x : y) - roadPos(r)) < hw(r) + FOOTPATH + pad);
  function drawGround() {
    const g = document.createElement("canvas");
    g.width = canvas.width; g.height = canvas.height;
    const c = g.getContext("2d");
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = T.PAL.grass; c.fillRect(0, 0, g.width, g.height);
    c.translate(view.ox, view.oy); c.scale(view.s, view.s);
    // the ranch is planned around every trail this layout will ever open, so nothing moves when a lane opens
    // (the lanes not open yet are simply grass, and the trail is drawn in over it when they do)
    T.scenery(c, W, H, (x, y, pad) => roadsAt(L.roads, x, y, pad));
    ground = g;
    drawGates();
  }
  function drawGates() {
    // the ranch gates stand in a layer of their own, so the clouds drift behind them
    const g2 = document.createElement("canvas"); g2.width = canvas.width; g2.height = canvas.height;
    const c2 = g2.getContext("2d"); c2.setTransform(dpr, 0, 0, dpr, 0, 0); c2.translate(view.ox, view.oy); c2.scale(view.s, view.s);
    L.roads.forEach((r, i) => { if (r.axis === "v" && roadOpen(i)) T.gate(c2, roadPos(r), hw(r) + FOOTPATH + 10); });
    gates = g2;
  }
  // A trail is drawn in from its start (the top or the left) over the grass when a lane opens: a short, gentle reveal.
  const REVEAL = 1.4;
  const ease = (t) => t * t * (3 - 2 * t);
  const frontOf = (age, len) => ease(Math.min(1, age / REVEAL)) * (len + 40) - 20;
  function lanesAt(i, u, len) {      // how many of road i's lanes are drawn in at u along it
    let n = 0;
    for (const a of laneAge[i]) { if (a < 0) break; if (a >= REVEAL || u <= frontOf(a, len)) n++; else break; }
    return n;
  }
  function segments(i, len) {        // [u0, u1, n]: stretches of road i that show the same number of lanes
    const cuts = [-20, len + 20];
    laneAge[i].forEach((a) => { if (a >= 0 && a < REVEAL) cuts.push(Math.min(len + 20, Math.max(-20, frontOf(a, len)))); });
    cuts.sort((p, q) => p - q);
    const out = [];
    for (let j = 0; j + 1 < cuts.length; j++) { const u0 = cuts[j], u1 = cuts[j + 1]; if (u1 - u0 < 0.01) continue; const n = lanesAt(i, (u0 + u1) / 2, len); if (n) out.push([u0, u1, n]); }
    return out;
  }
  function drawRoads(c) {
    // footpaths first, so a crossing road covers the path running across it
    L.roads.forEach((r, i) => {
      if (!roadOpen(i)) return;
      const hz = r.axis === "h", p = roadPos(r), len = hz ? W : H;
      for (const [u0, u1, n] of segments(i, len)) {
        const R = 34 * n + FOOTPATH;
        c.fillStyle = T.PAL.walk;
        if (hz) c.fillRect(u0, p - R, u1 - u0, R * 2); else c.fillRect(p - R, u0, R * 2, u1 - u0);
        c.strokeStyle = "#7a4e32"; c.lineWidth = 1.6; c.globalAlpha = 0.35; c.beginPath();
        if (hz) { c.moveTo(u0, p - R); c.lineTo(u1, p - R); c.moveTo(u0, p + R); c.lineTo(u1, p + R); }
        else { c.moveTo(p - R, u0); c.lineTo(p - R, u1); c.moveTo(p + R, u0); c.lineTo(p + R, u1); }
        c.stroke();
        // paving joints across the footpath: soft lines every few slabs, under the road
        c.globalAlpha = 0.22; c.lineWidth = 1.4; c.beginPath();
        for (let u = Math.ceil((u0 - 10) / 22) * 22 + 10; u < u1; u += 22) { if (u < 0 || u > len) continue; if (hz) { c.moveTo(u, p - R + 2); c.lineTo(u, p + R - 2); } else { c.moveTo(p - R + 2, u); c.lineTo(p + R - 2, u); } }
        c.stroke(); c.globalAlpha = 1;
      }
    });
    L.roads.forEach((r, i) => {
      if (!roadOpen(i)) return;
      const p = roadPos(r), hz = r.axis === "h", len = hz ? W : H;
      const seg = segments(i, len);
      for (const [u0, u1, n] of seg) {
        const R = 34 * n;
        c.fillStyle = T.PAL.road;
        if (hz) c.fillRect(u0, p - R, u1 - u0, R * 2); else c.fillRect(p - R, u0, R * 2, u1 - u0);
        const ln = (off) => { if (hz) { c.moveTo(u0, p + off); c.lineTo(u1, p + off); } else { c.moveTo(p + off, u0); c.lineTo(p + off, u1); } };
        c.strokeStyle = "#7a4e32"; c.lineWidth = 2.4; c.setLineDash([]);
        c.beginPath(); ln(-R); ln(R); c.stroke();
        c.lineCap = "round"; c.strokeStyle = T.PAL.centre; c.lineWidth = 3; c.setLineDash([14, 12]); c.lineDashOffset = -((u0 % 26) + 26) % 26; c.beginPath(); ln(0); c.stroke();
        // lanes going the same way are split by short thin dashes
        if (n > 1) { c.strokeStyle = T.PAL.dash; c.lineWidth = 2; c.setLineDash([6, 14]); c.lineDashOffset = -((u0 % 20) + 20) % 20; c.beginPath(); for (let k = 1; k < n; k++) { ln(-34 * k); ln(34 * k); } c.stroke(); }
        c.setLineDash([]); c.lineDashOffset = 0;
      }
      // the leading edge of a lane being drawn in: a band of fresh, pale trail just behind the front that settles as it passes
      laneAge[i].forEach((a, k) => {
        if (a < 0 || a >= REVEAL) return;
        const f = frontOf(a, len), o0 = 34 * k, o1 = 34 * (k + 1);
        c.save(); c.globalAlpha = 0.9 * (1 - a / REVEAL); c.fillStyle = T.PAL.roadFresh;
        for (const sg of k === 0 ? [0] : [-1, 1]) { const a0 = k === 0 ? -34 : sg * o0, a1 = k === 0 ? 34 : sg * o1, lo = Math.min(a0, a1), w = Math.abs(a1 - a0);
          if (hz) c.fillRect(f - 16, p + lo, 16, w); else c.fillRect(p + lo, f - 16, w, 16); }
        c.restore();
      });
    });
    // crossings: a clear square with zebra stripes on every side
    L.roads.forEach((v, vi) => { if (v.axis !== "v" || !roadOpen(vi)) return;
      L.roads.forEach((h, hi) => { if (h.axis !== "h" || !roadOpen(hi)) return;
        const x = roadPos(v), y = roadPos(h), nV = lanesAt(vi, y, H), nH = lanesAt(hi, x, W);
        if (!nV || !nH) return;
        const RX = 34 * nV, RY = 34 * nH;
        // one clean surface: cover both roads' edge lines where they run through the crossing
        c.fillStyle = T.PAL.road;
        c.fillRect(x - RX - 1.6, y - RY + 1.2, RX * 2 + 3.2, RY * 2 - 2.4);
        c.fillRect(x - RX + 1.2, y - RY - 1.6, RX * 2 - 2.4, RY * 2 + 3.2);
        c.fillStyle = T.PAL.zebra;
        for (let k = -RX + 6; k < RX - 4; k += 10) { c.fillRect(x + k, y - RY - 12, 5, 9); c.fillRect(x + k, y + RY + 3, 5, 9); }
        for (let k = -RY + 6; k < RY - 4; k += 10) { c.fillRect(x - RX - 12, y + k, 9, 5); c.fillRect(x + RX + 3, y + k, 9, 5); }
      });
    });
  }
  function draw(t) {
    if (!ground) drawGround();
    if (!gates) drawGates();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(ground, 0, 0);
    ctx.setTransform(dpr * view.s, 0, 0, dpr * view.s, dpr * view.ox, dpr * view.oy);
    T.clouds(ctx, W, t);                                     // the sky strip: clouds drift (the trails start under the gate)
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(gates, 0, 0);
    ctx.setTransform(dpr * view.s, 0, 0, dpr * view.s, dpr * view.ox, dpr * view.oy);
    ctx.save(); ctx.beginPath(); ctx.rect(0, T.BAND, W, H - T.BAND); ctx.clip();
    drawRoads(ctx);
    const order = cars.slice().sort((a, b) => foot(a)[3] - foot(b)[3]);
    for (const v of order) T.vehicle(ctx, v, t);
    for (const v of order) {
      // art round 4: the bubble floats clear of the horse, up and to the side (over the rump, never over the head)
      const kd = T.KINDS[v.kind], hl = (v.L || kd.L) / 2, hwid = kd.W / 2;
      const bx = v.axis === "h" ? v.x - v.dir * hl * 0.28 : v.x + hwid + 12, top = v.axis === "h" ? v.y - hwid - 22 : v.y - hl * 0.1 - 16;
      const bxc = Math.max(14, Math.min(W - 14, bx));
      if (v.stopped) T.bubble(ctx, bxc, top, v.mood === "worried" ? "waiting" : "stopped", t);
      else if (v.atLine) T.bubble(ctx, bxc, top, v.mood === "worried" ? "waiting" : "queue", t);
    }
    if (crash) { crash.t += 1 / 60; T.bonk(ctx, crash.x, crash.y, crash.t); }
    ctx.restore();
    NEWBEST.draw(ctx, W, H, T);                              // the balloon banner and the galloping herd, over everything (sky included)
  }

  // ---------- the loop ----------
  let last = performance.now(), humT = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    // rushed vehicles are fast, so a slow frame is split into small steps (nothing can skip through another)
    if (state === "play" && !paused && !document.hidden) {
      const n = Math.ceil(dt / 0.0175);
      for (let i = 0; i < n && state === "play"; i++) step(dt / n);
    }
    // the engine hum follows the traffic: louder with more moving, higher when it's going fast
    humT -= dt;
    if (humT <= 0) {
      humT = 0.2;
      if (state === "play" && !paused && !document.hidden) {
        const moving = cars.filter((v) => v.speed > 5);
        const avg = moving.reduce((a, v) => a + v.speed, 0) / (moving.length || 1);
        SND.hum(Math.min(1, moving.length / 8), Math.min(1, avg / 220));
      } else SND.hum(0, 0);
    }
    draw(now / 1000);
    requestAnimationFrame(frame);
  }

  // ---------- tapping vehicles ----------
  function hit(px, py) {
    const x = (px - view.ox) / view.s, y = (py - view.oy) / view.s;
    const pad = 16 / Math.min(1, view.s);
    let best = null, bd = Infinity;
    for (const v of cars) {
      const top = Math.min(T.topOf(v), v.axis === "h" ? v.y - v.W / 2 : v.y - v.L / 2) - 4;
      const box = v.axis === "h"
        ? [v.x - v.L / 2, top, v.x + v.L / 2, v.y + v.W / 2]
        : [v.x - v.W / 2, top, v.x + v.W / 2, v.y + v.L / 2];
      if (x < box[0] - pad || x > box[2] + pad || y < box[1] - pad || y > box[3] + pad) continue;
      const cx = (box[0] + box[2]) / 2, cy = (box[1] + box[3]) / 2;
      const d = Math.hypot(Math.max(0, Math.abs(x - cx) - (box[2] - box[0]) / 2), Math.max(0, Math.abs(y - cy) - (box[3] - box[1]) / 2)) + Math.hypot(x - cx, y - cy) * 0.01;
      if (d < bd) { bd = d; best = v; }
    }
    return best;
  }
  // a swipe along a vehicle's way rushes it (one stroke can usher several); a tap stops it or lets it go
  let stroke = null;
  const local = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const along = (v, dx, dy) => {
    const len = Math.hypot(dx, dy) || 1;
    return ((v.axis === "h" ? dx : dy) * v.dir) / len;
  };
  canvas.addEventListener("pointerdown", (e) => {
    if (state !== "play" || paused) return;
    e.preventDefault();
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* not a live pointer: carry on without capture */ }
    const [x, y] = local(e);
    stroke = { id: e.pointerId, x0: x, y0: y, lx: x, ly: y, first: hit(x, y), done: new Set(), swiped: false, wrongWay: false, lane: null };
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!stroke || e.pointerId !== stroke.id || state !== "play") return;
    const [x, y] = local(e);
    const dx = x - stroke.lx, dy = y - stroke.ly;
    if (Math.hypot(dx, dy) < 18) return;
    // the vehicles under this bit of the swipe (and the one it started on)
    const under = new Set();
    if (stroke.first) under.add(stroke.first);
    for (let k = 0; k <= 3; k++) { const v = hit(stroke.lx + dx * k / 3, stroke.ly + dy * k / 3); if (v) under.add(v); }
    for (const v of under) {
      if (stroke.done.has(v)) continue;
      // one swipe stays in one lane: it can rush a queue, never the vehicle in the lane beside it
      const lc = v.axis === "h" ? v.y : v.x;
      if (stroke.lane && (stroke.lane.axis !== v.axis || Math.abs(stroke.lane.c - lc) > 8)) continue;
      if (along(v, dx, dy) > 0.5) { stroke.done.add(v); stroke.lane = { axis: v.axis, c: lc }; rushIt(v); }
      else if (along(v, dx, dy) < -0.5) stroke.wrongWay = true;
    }
    stroke.first = null; stroke.swiped = true; stroke.lx = x; stroke.ly = y;
  });
  const endStroke = (e) => {
    if (!stroke || e.pointerId !== stroke.id) return;
    const st = stroke; stroke = null;
    if (state !== "play" || paused) return;
    const [x, y] = local(e);
    if (!st.swiped && Math.hypot(x - st.x0, y - st.y0) < 14) {
      const v = st.first || hit(x, y);
      if (!v) return;
      v.stopped = !v.stopped; v.waited = 0; v.rush = false;
      SND.buzz("select");
      if (v.stopped) SND.squeak(); else { SND.go(v.heavy || v.kind === "bus"); v.go = nextCrossing(v); }
      tipped.stop = true;
    } else if (st.done.size) {
      if (!tipped.rush) { tipped.rush = true; setHint("Rushed! Time your swipes so nothing meets in a crossing."); }
    } else if (st.wrongWay) setHint("Swipe the way the horse is running to rush it across.");
  };
  const tipped = { rush: false, stop: false };
  canvas.addEventListener("pointerup", endStroke);
  canvas.addEventListener("pointercancel", (e) => { if (stroke && e.pointerId === stroke.id) stroke = null; });
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());

  // ---------- screens and buttons ----------
  function hud(pulse) {
    $("score").textContent = score;
    $("best").textContent = S.bests[S.layout];
    $("level").textContent = Math.max(1, stage - 1);
    if (pulse && !reduced()) { const p = $("score-pill"); p.classList.remove("pulse"); void p.offsetWidth; p.classList.add("pulse"); }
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
  })("crossroads:tips", "#hint.tipline");
  // isTip: the how-to lines (first 3 rounds only, see firstTips); every other line is feedback
  function setHint(s, isTip) { const h = $("hint"); h.textContent = s; h.classList.toggle("tipline", !!isTip); h.style.visibility = h.style.opacity = ""; }
  let roundNo = 0;
  let toastT = 0;
  function toast(s) { const el = $("toast"); el.textContent = s; el.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("on"), 2200); }
  function showCard(which) {
    ["start-card", "over-card"].forEach((id) => { $(id).hidden = id !== which; });
    $("card-wrap").hidden = false;
    // a card too tall for a short screen opens on its buttons (the rest is a scroll up away)
    const low = () => { const w = $("card-wrap"); w.scrollTop = w.scrollHeight; };
    low();
    setTimeout(() => { const b = $(which).querySelector(".btn.primary"); if (b) b.focus({ preventScroll: true }); low(); }, 50);
  }
  function hideCard() { $("card-wrap").hidden = true; $("card-wrap").classList.remove("clear"); }
  // the layout picker (the shared mode-card pattern): picking a card only picks, Play starts
  function renderModes() {
    const html = `<p class="pm-label">Where do you want to play?</p><div class="pm-modes" role="radiogroup" aria-label="Pick a layout">` +
      Object.entries(LAYOUTS).map(([k, l]) => `<button class="pm-card${k === S.layout ? " on" : ""}" role="radio" aria-checked="${k === S.layout}" data-layout="${k}">` +
        `<span class="nm">${l.name}</span><span class="ds">${l.desc}</span><span class="st">${S.bests[k] ? "Best " + S.bests[k] : "Not played yet"}</span></button>`).join("") + `</div>`;
    document.querySelectorAll(".modes-slot").forEach((el) => { el.innerHTML = html; });
  }
  function pick(k) {
    if (state === "play" || !LAYOUTS[k] || k === S.layout) return;
    S.layout = k; save();
    if (state === "over") { state = "ready"; cars = []; crash = null; NEWBEST.stop(); }
    sizeTown(true); setLayout(); hud(); renderModes();
  }
  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("[data-layout]"); if (b) pick(b.dataset.layout); });
  function showOver(isBest, first, prev) {
    const big = prev !== undefined;                          // after the new-best fanfare
    $("over-title").textContent = big ? "New best!" : "Spooked!";
    $("over-card").classList.toggle("new-best", big);
    $("card-wrap").classList.toggle("clear", big);          // no wash over the ranch: the balloon keeps its colours
    $("over-score").textContent = score;
    $("over-sub").innerHTML = score === 1 ? "horse got across safely" : "horses got across safely";
    $("over-best").innerHTML = big ? `You beat your old best of ${prev}` : isBest ? `<span class="nb">${first ? "Your first round!" : "New best score!"}</span>` : `Best ${S.bests[S.layout]}`;
    renderModes();
    if (isBest && !big) SND.win(0.2);   // after the show Horn Orchestra was the fanfare
    if (big) SND.buzz("success", reduced() ? 0.05 : 0);     // the new-best show lands on its card (reduced motion: the card comes with the first horn, so just after its buzz)
    showCard("over-card");
    setHint(big ? "A new best! Everyone is fine, just a little flustered." : "Whoa! The horses spooked. Nobody is hurt, just a little flustered.");
  }
  function setPause(on) {
    if (state !== "play") return;
    paused = on;
    $("pause-btn").textContent = on ? "Carry on" : "Pause";
    $("town-wrap").classList.toggle("paused", on);
    setHint(on ? "Paused. Tap Carry on when you're ready." : "");
  }

  $("play-btn").addEventListener("click", newRound);
  $("again-btn").addEventListener("click", newRound);
  $("look-btn").addEventListener("click", newRound);
  $("view-btn").addEventListener("click", () => { hideCard(); $("look-btn").hidden = false; setHint("Have a look. Tap Play again when you're ready."); });
  $("pause-btn").addEventListener("click", () => setPause(!paused));
  document.addEventListener("keydown", (e) => {
    if (e.key === " " && state === "play" && !e.target.closest("dialog") && e.target.tagName !== "BUTTON") { e.preventDefault(); setPause(!paused); }
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden && state === "play") setPause(true); });

  const mini = (id, kind, axis, dir, colour, w, h, mood, rushing) => {
    const c = $(id); if (!c) return;
    const r = Math.min(2, devicePixelRatio || 1);
    c.width = w * r; c.height = h * r;
    const x = c.getContext("2d"); x.scale(r, r);
    const k = T.KINDS[kind];
    const v = { id: 1, kind, axis, dir, colour, mood: mood || "happy", speed: rushing ? 200 : 0, rush: !!rushing };
    if (axis === "h") { v.x = rushing ? w / 2 + 12 : w / 2; v.y = h - k.W / 2 - 2; } else { v.x = w / 2; v.y = h - T.lengthOn(kind, "v") / 2 - 2; }
    x.translate(0, 0); T.vehicle(x, v, 0);
    return x;
  };
  function drawHelp() {
    const x1 = mini("rule-1", "car", "v", 1, T.PAL.cars[1], 48, 92);
    if (x1) T.bubble(x1, 24, 14, "queue", 0);
    const x2 = mini("rule-2", "car", "h", 1, T.PAL.cars[3], 74, 58, "happy", true);
    const x3 = mini("rule-3", "car", "v", 1, T.PAL.cars[0], 48, 92);
    if (x3) T.bubble(x3, 24, 14, "stopped", 0);
    mini("rule-4", "bus", "h", 1, T.PAL.bus, 74, 66);
  }
  $("help-btn").addEventListener("click", () => { setPause(true); drawHelp(); $("help").showModal(); $("help").scrollTop = 0; });
  $("settings-btn").addEventListener("click", () => { setPause(true); $("opt-sound").checked = S.opts.sound; $("settings").showModal(); });
  $("opt-sound").addEventListener("change", (e) => { S.opts.sound = e.target.checked; save(); SND.set(S.opts.sound); if (S.opts.sound) SND.beep("car"); });
  $("help").addEventListener("click", () => $("help").close());   // a tap anywhere, on the card or around it, closes it
  $("help").addEventListener("close", () => { if (state !== "play") return; setHint("Paused. Tap Carry on when you're ready."); });

  addEventListener("resize", () => sizeTown(state === "ready"));

  // a test hook for checking the game by script: only with ?test in the address
  if (/[?&]test\b/.test(location.search)) window.CROSSROADS_TEST = {
    step, draw, hit, newRound, rushIt, nextCrossing, pick,
    setScore: (n) => { score = n; }, ages: () => laneAge.map((l) => l.slice()),
    info: () => ({ state, score, stage, lanes: openLanes(), layout: S.layout, cars: cars.length, best: S.bests[S.layout], view, W, H }),
    cars: () => cars,
  };

  // ---------- go ----------
  sizeTown(true);
  hud();
  setLayout();
  renderModes();
  showCard("start-card");
  setHint(firstTips.on ? "Swipe a horse to rush it across. Tap to stop one." : "", true);
  requestAnimationFrame(frame);
  if (!S.seenHelp) { S.seenHelp = true; save(); drawHelp(); $("help").showModal(); $("help").scrollTop = 0; }
  // for the smoke robot: a round that ends on a new best of 5, so the balloon's new-best show plays
  window.__cross = { demoBest() { if (show) return 0; newRound(); S.bests[S.layout] = 1; S.rounds = Math.max(1, S.rounds); score = 5; const a = { x: W / 2, y: H / 2 }, b = { x: W / 2, y: H / 2 }; bump(a, b); return 1; } };
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => SND.tap());
