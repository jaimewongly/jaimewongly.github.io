// Crossroads: traffic comes from every side. Tap a vehicle to make it stop or go.
// One bump ends the round; the score is how many vehicles got through safely.
// The town grows as you play: new roads open, and the traffic gets faster and busier.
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
  const blank = () => ({ best: 0, rounds: 0, opts: { sound: true }, seenHelp: false });
  let S;
  try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { S = blank(); }
  S.opts = Object.assign({ sound: true }, S.opts);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private browsing */ } };
  SND.set(S.opts.sound);
  ["pointerdown", "keydown"].forEach((ev) => document.addEventListener(ev, () => SND.unlock(), { once: true, capture: true }));

  // ---------- tuning: how the town grows and the traffic speeds up ----------
  const LANE = 17;            // a lane's centre is this far from the road's centre line
  const ROAD = 34;            // half a road's width
  // roads open in this order (as a share of the town's width or height), at these scores
  const ROADS = [
    { axis: "v", at: 0.5, score: 0 }, { axis: "h", at: 0.52, score: 0 },
    { axis: "h", at: 0.2, score: 10 }, { axis: "v", at: 0.8, score: 24 },
    { axis: "h", at: 0.82, score: 42 }, { axis: "v", at: 0.2, score: 64 },
  ];
  // Drivers are cautious: they cruise slowly and wait at each crossing until you rush them through
  // with a swipe. Left waiting too long, they lose patience and set off by themselves, looking or not.
  const BASE_SPEED = 52;      // a calm cruise
  const RUSH = 4.2;           // a rushed vehicle goes this many times faster, all the way out of town
  const STOP_LINE = ROAD + 14; // cautious drivers wait this far before a crossing's centre (behind the zebra)
  const speedUp = (score) => 1 + Math.min(1.1, score * 0.009);
  const spawnGap = (score, open) => Math.max(0.5, 2.1 * Math.pow(0.988, score)) / (1 + 0.14 * (open - 2));
  const patience = (score) => 6 - Math.min(3.2, score * 0.03);

  // ---------- canvas and the town ----------
  const canvas = $("town"), ctx = canvas.getContext("2d"), wrap = $("town-wrap");
  let W = 600, H = 600, view = { s: 1, ox: 0, oy: 0 }, dpr = 1, ground = null;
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
    ground = null;
  }

  // ---------- the round ----------
  let state = "ready", score = 0, open = 2, cars = [], nextId = 1, spawnIn = 1, clock = 0, crash = null, paused = false;
  let roadAge = ROADS.map((r, i) => (i < 2 ? 99 : -1));  // seconds since each road opened (-1: not yet)
  function newRound() {
    sizeTown(true);
    score = 0; open = 2; cars = []; spawnIn = 0.6; clock = 0; crash = null;
    roadAge = ROADS.map((r, i) => (i < 2 ? 99 : -1));
    state = "play";
    hideCard(); $("look-btn").hidden = true; $("pause-btn").hidden = false;
    paused = false; $("pause-btn").textContent = "Pause";
    hud();
    setHint("Swipe a waiting vehicle the way it’s driving to rush it through.");
  }

  const roadPos = (r) => r.at * (r.axis === "v" ? W : H);
  const openRoads = () => ROADS.slice(0, open);
  function laneOf(r, dir) { const c = roadPos(r); return r.axis === "v" ? c - dir * LANE : c + dir * LANE; }

  function pickKind() {
    const kinds = Object.entries(T.KINDS).filter(([k]) => k !== "monster" || score >= 4);
    const total = kinds.reduce((a, [, k]) => a + k.weight, 0);
    let r = Math.random() * total;
    for (const [name, k] of kinds) { r -= k.weight; if (r <= 0) return name; }
    return "car";
  }
  function spawn() {
    const entries = [];
    openRoads().forEach((r, i) => { if (roadAge[i] > 1.4) entries.push([r, 1], [r, -1]); });
    for (let tries = 0; tries < 6 && entries.length; tries++) {
      const [r, dir] = entries.splice(Math.floor(Math.random() * entries.length), 1)[0];
      const kind = pickKind(), k = T.KINDS[kind], len = r.axis === "v" ? H : W;
      const start = dir > 0 ? -k.L / 2 - 4 : len + k.L / 2 + 4;
      const lane = laneOf(r, dir);
      // keep a gap behind the last vehicle that came in on this lane
      const clear = cars.every((c) => c.axis !== r.axis || c.dir !== dir || Math.abs(c.lane - lane) > 1 ||
        (c.pos - start) * dir > (c.L + k.L) / 2 + 26);
      if (!clear) continue;
      const v = {
        id: nextId++, kind, axis: r.axis, dir, lane, pos: start, L: k.L, W: k.W,
        top: k.speed * BASE_SPEED * speedUp(score) * (0.9 + Math.random() * 0.2),
        speed: 0, stopped: false, waited: 0, mood: "happy", colour: T.colourFor(kind, Math.random()),
        heavy: !!k.heavy, rush: false, rushC: null, go: null, lineWait: 0, atLine: false,
      };
      v.speed = v.top;
      cars.push(v);
      return true;
    }
    return false;
  }

  // the centre of the next crossing on a vehicle's way that its back hasn't cleared yet (null: none left)
  function nextCrossing(v) {
    let best = null, bd = Infinity;
    const tail = v.pos - v.dir * v.L / 2;
    ROADS.forEach((r, i) => {
      if (i >= open || r.axis === v.axis) return;
      const c = roadPos(r);
      if ((c + v.dir * ROAD - tail) * v.dir <= 0) return;   // already through this one
      const d = (c - v.pos) * v.dir;
      if (d < bd) { bd = d; best = c; }
    });
    return best;
  }
  // a swipe: rush this vehicle all the way out of town (it still never bumps the one ahead)
  function rushIt(v) {
    if (v.rush && !v.stopped) return;
    v.stopped = false; v.waited = 0; v.lineWait = 0;
    v.rush = true;
    SND.go();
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
    roadAge = roadAge.map((a) => (a >= 0 ? a + dt : a));
    // a new road opens
    if (open < ROADS.length && score >= ROADS[open].score) {
      roadAge[open] = 0; open++;
      ground = null; SND.road(); toast("A new road is open!");
      setHint("New road! Keep an eye on every crossing.");
    }
    spawnIn -= dt;
    if (spawnIn <= 0) { spawn(); spawnIn = spawnGap(score, open) * (0.75 + Math.random() * 0.5); }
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
        const dist = (c - v.dir * STOP_LINE - front) * v.dir;
        if (dist < -3) v.go = c;                               // already past the line (e.g. let go mid-crossing)
        else {
          want = Math.min(want, Math.sqrt(2 * 150 * Math.max(0, dist - 0.5)));
          if (dist < 4 && v.speed < 6) {
            v.atLine = true; v.lineWait += dt;
            if (v.lineWait > wait) { v.go = c; v.lineWait = 0; v.heavy ? SND.bigHonk() : SND.honk(); }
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
      const acc = v.rush ? (v.heavy ? 260 : 700) : v.heavy ? 100 : 220, brake = v.heavy ? 260 : 520;
      if (ahead) {
        // the fastest speed from which it can still stop 8 behind the one ahead (with room to spare)
        if (gap < 8) want = Math.min(want, ahead.speed * 0.9);
        // (assuming the one ahead might brake as hard as anyone can, at 520)
        else want = Math.min(want, Math.sqrt(ahead.speed * ahead.speed * (brake / 520) + 2 * brake * 0.6 * (gap - 8)));
      }
      v.speed = v.speed < want ? Math.min(want, v.speed + acc * dt) : Math.max(want, v.speed - brake * dt);
      v.pos += v.speed * v.dir * dt;
      // the hard rule: never closer than 3 to the one ahead, whatever happens
      if (ahead) {
        const g = (ahead.pos - v.pos) * v.dir - (ahead.L + v.L) / 2;
        if (g < 3) { v.pos = ahead.pos - v.dir * ((ahead.L + v.L) / 2 + 3); v.speed = Math.min(v.speed, ahead.speed); }
      }
      v.braking = v.speed < v.top * 0.6;
      if (v.stopped) {
        v.waited += dt;
        v.mood = v.waited > wait - 1.8 ? "worried" : "happy";
        if (v.waited > wait) { v.stopped = false; v.waited = 0; v.mood = "happy"; v.go = c; v.heavy ? SND.bigHonk() : SND.honk(); }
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
    if (got) { score += got; SND.through(); hud(true); }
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
    SND.bonk();
    if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(60);
    const isBest = score > S.best, first = !S.rounds;
    if (isBest) S.best = score;
    S.rounds++;
    save(); hud();
    $("pause-btn").hidden = true;
    setTimeout(() => showOver(isBest && score > 0, first), reduced() ? 300 : 1100);
  }

  // ---------- drawing ----------
  function isRoadAt(x, y, pad) {
    return openRoads().some((r) => Math.abs((r.axis === "v" ? x : y) - roadPos(r)) < ROAD + pad);
  }
  function drawGround() {
    const g = document.createElement("canvas");
    g.width = canvas.width; g.height = canvas.height;
    const c = g.getContext("2d");
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = T.PAL.grass; c.fillRect(0, 0, g.width, g.height);
    c.translate(view.ox, view.oy); c.scale(view.s, view.s);
    T.scenery(c, W, H, isRoadAt);
    ground = g;
  }
  function drawRoads(c) {
    const roads = openRoads();
    roads.forEach((r, i) => {
      const a = Math.min(1, roadAge[i] / 0.8);
      c.globalAlpha = a;
      const p = roadPos(r);
      c.fillStyle = T.PAL.road;
      if (r.axis === "h") c.fillRect(-20, p - ROAD, W + 40, ROAD * 2); else c.fillRect(p - ROAD, -20, ROAD * 2, H + 40);
      c.strokeStyle = "#7a4e32"; c.lineWidth = 2.4;
      c.beginPath();
      if (r.axis === "h") { c.moveTo(-20, p - ROAD); c.lineTo(W + 20, p - ROAD); c.moveTo(-20, p + ROAD); c.lineTo(W + 20, p + ROAD); }
      else { c.moveTo(p - ROAD, -20); c.lineTo(p - ROAD, H + 20); c.moveTo(p + ROAD, -20); c.lineTo(p + ROAD, H + 20); }
      c.stroke();
      c.strokeStyle = T.PAL.dash; c.lineWidth = 3; c.setLineDash([14, 12]); c.lineCap = "round";
      c.beginPath();
      if (r.axis === "h") { c.moveTo(0, p); c.lineTo(W, p); } else { c.moveTo(p, 0); c.lineTo(p, H); }
      c.stroke(); c.setLineDash([]);
      c.globalAlpha = 1;
    });
    // crossings: a clear square with zebra stripes on every side
    for (const v of roads) if (v.axis === "v") for (const h of roads) if (h.axis === "h") {
      const x = roadPos(v), y = roadPos(h);
      const a = Math.min(1, Math.min(roadAge[ROADS.indexOf(v)], roadAge[ROADS.indexOf(h)]) / 0.8);
      c.globalAlpha = a;
      c.fillStyle = T.PAL.road; c.fillRect(x - ROAD + 1.2, y - ROAD + 1.2, ROAD * 2 - 2.4, ROAD * 2 - 2.4);
      c.fillStyle = T.PAL.zebra;
      for (let k = -ROAD + 6; k < ROAD - 4; k += 10) {
        c.fillRect(x + k, y - ROAD - 12, 5, 9); c.fillRect(x + k, y + ROAD + 3, 5, 9);
        c.fillRect(x - ROAD - 12, y + k, 9, 5); c.fillRect(x + ROAD + 3, y + k, 9, 5);
      }
      c.globalAlpha = 1;
    }
  }
  function draw(t) {
    if (!ground) drawGround();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(ground, 0, 0);
    ctx.setTransform(dpr * view.s, 0, 0, dpr * view.s, dpr * view.ox, dpr * view.oy);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    drawRoads(ctx);
    const order = cars.slice().sort((a, b) => foot(a)[3] - foot(b)[3]);
    for (const v of order) T.vehicle(ctx, v, t);
    for (const v of order) {
      const k = T.KINDS[v.kind];
      const top = v.axis === "h" ? v.y + v.W / 2 - k.H - v.W * 0.55 - 14 : v.y - v.L / 2 - k.H - 14;
      if (v.stopped) T.bubble(ctx, v.x, top, v.mood === "worried" ? "waiting" : "stopped", t);
      else if (v.atLine) T.bubble(ctx, v.x, top, v.mood === "worried" ? "waiting" : "queue", t);
    }
    if (crash) { crash.t += 1 / 60; T.bonk(ctx, crash.x, crash.y, crash.t); }
    ctx.restore();
  }

  // ---------- the loop ----------
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (state === "play" && !paused && !document.hidden) step(dt);
    draw(now / 1000);
    requestAnimationFrame(frame);
  }

  // ---------- tapping vehicles ----------
  function hit(px, py) {
    const x = (px - view.ox) / view.s, y = (py - view.oy) / view.s;
    const pad = 16 / Math.min(1, view.s);
    let best = null, bd = Infinity;
    for (const v of cars) {
      const k = T.KINDS[v.kind];
      const box = v.axis === "h"
        ? [v.x - v.L / 2, v.y + v.W / 2 - k.H - v.W * 0.55 - 4, v.x + v.L / 2, v.y + v.W / 2]
        : [v.x - v.W / 2, v.y - v.L / 2 - k.H - 4, v.x + v.W / 2, v.y + v.L / 2];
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
    stroke = { id: e.pointerId, x0: x, y0: y, lx: x, ly: y, first: hit(x, y), done: new Set(), swiped: false, wrongWay: false };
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
      if (along(v, dx, dy) > 0.5) { stroke.done.add(v); rushIt(v); }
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
      if (v.stopped) SND.stop(); else { SND.go(); v.go = nextCrossing(v); }
      tipped.stop = true;
    } else if (st.done.size) {
      if (!tipped.rush) { tipped.rush = true; setHint("Rushed! Time your swipes so nothing meets in a crossing."); }
    } else if (st.wrongWay) setHint("Swipe the way the vehicle is driving to rush it through.");
  };
  const tipped = { rush: false, stop: false };
  canvas.addEventListener("pointerup", endStroke);
  canvas.addEventListener("pointercancel", (e) => { if (stroke && e.pointerId === stroke.id) stroke = null; });
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());

  // ---------- screens and buttons ----------
  function hud(pulse) {
    $("score").textContent = score;
    $("best").textContent = S.best;
    $("level").textContent = Math.max(1, open - 1);
    if (pulse && !reduced()) { const p = $("score-pill"); p.classList.remove("pulse"); void p.offsetWidth; p.classList.add("pulse"); }
  }
  function setHint(s) { $("hint").textContent = s; }
  let toastT = 0;
  function toast(s) { const el = $("toast"); el.textContent = s; el.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("on"), 2200); }
  function showCard(which) {
    ["start-card", "over-card"].forEach((id) => { $(id).hidden = id !== which; });
    $("card-wrap").hidden = false;
    setTimeout(() => { const b = $(which).querySelector(".btn.primary"); if (b) b.focus({ preventScroll: true }); }, 50);
  }
  function hideCard() { $("card-wrap").hidden = true; }
  function showOver(isBest, first) {
    $("over-score").textContent = score;
    $("over-sub").innerHTML = score === 1 ? "vehicle got through safely" : "vehicles got through safely";
    $("over-best").innerHTML = isBest ? `<span class="nb">${first ? "Your first round!" : "New best score!"}</span>` : `Best ${S.best}`;
    if (isBest) SND.win(0.2);
    showCard("over-card");
    setHint("Bonk! Nobody is hurt, just a little dizzy.");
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
    if (axis === "h") { v.x = rushing ? w / 2 + 12 : w / 2; v.y = h - k.W / 2 - 2; } else { v.x = w / 2; v.y = h - k.L / 2 - 2; }
    x.translate(0, 0); T.vehicle(x, v, 0);
    return x;
  };
  function drawHelp() {
    const x1 = mini("rule-1", "car", "v", 1, T.PAL.cars[1], 48, 92);
    if (x1) T.bubble(x1, 24, 14, "queue", 0);
    const x2 = mini("rule-2", "car", "h", 1, T.PAL.cars[3], 74, 58, "happy", true);
    const x3 = mini("rule-3", "car", "v", 1, T.PAL.cars[0], 48, 92);
    if (x3) T.bubble(x3, 24, 14, "stopped", 0);
    mini("rule-4", "monster", "h", 1, T.PAL.truck, 74, 66);
  }
  $("help-btn").addEventListener("click", () => { setPause(true); drawHelp(); $("help").showModal(); });
  $("settings-btn").addEventListener("click", () => { setPause(true); $("opt-sound").checked = S.opts.sound; $("settings").showModal(); });
  $("opt-sound").addEventListener("change", (e) => { S.opts.sound = e.target.checked; save(); SND.set(S.opts.sound); if (S.opts.sound) SND.go(); });
  $("help").addEventListener("close", () => { if (state === "ready") return; setHint("Paused. Tap Carry on when you're ready."); });

  addEventListener("resize", () => sizeTown(state === "ready"));

  // a test hook for checking the game by script: only with ?test in the address
  if (/[?&]test\b/.test(location.search)) window.CROSSROADS_TEST = {
    step, draw, hit, newRound, rushIt, nextCrossing,
    info: () => ({ state, score, open, cars: cars.length, best: S.best, view, W, H }),
    cars: () => cars,
  };

  // ---------- go ----------
  sizeTown(true);
  hud();
  $("start-best").textContent = S.best ? `Best score: ${S.best}` : "";
  showCard("start-card");
  setHint("Swipe to rush vehicles through. Tap to stop one.");
  requestAnimationFrame(frame);
  if (!S.seenHelp) { S.seenHelp = true; save(); drawHelp(); $("help").showModal(); }
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => SND.tap());
