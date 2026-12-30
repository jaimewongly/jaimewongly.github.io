/* Cozy Arcade Museum: the Aquarium's life (the dive, update 2). js/museum-aqua.js draws it; js/museum.js opens it with
 * MUSEUM_AQUA_LIFE.start(scene, ctx) and talks to it through what start returns (the same handles the old tank had).
 *
 *  - New friends swim in. Sea friends found in Two by Two since the last visit wait as a pale outline at home, then
 *    swim in one after another, zone by zone (the tank scrolls to each): in from the side behind them along a gentle
 *    S, nose first, bubbles trailing, never backwards. The starfish floats down onto its rock, the jellyfish rises up
 *    from below. Each arrival: a soft bloop, a light buzz, a sparkle, and the zone's plate counts it. A zone made
 *    complete gets its stars and a chime. A tap anywhere skips to the end. With reduced motion each friend just
 *    fades in at home. Which friends the tank has shown is kept in cozy.museum.aqua { shown: [ids] }, so each swims in
 *    once. No Two by Two save: no show (the welcome points to the game).
 *  - At home the friends bob a little and wave their tails (only those on screen, to stay light on old phones); now
 *    and then one takes a short swim out and back. A fish always faces the way it swims: to go the other way it dips
 *    its nose and swings round (a turn, never a flat flip), and it never moves tail first.
 *  - Tap the water: a pinch of flakes drifts down and the nearest friends swim over for a nibble, then home.
 *    Press and hold the water: the near friends gather round the finger and follow it; let go and they scatter home.
 *  - The playthings: the crab ducks into its shell, the pearl clam opens, the seahorses curl their tails, the helmet
 *    burps bubbles, the jellies pulse, the lanternfish flashes its lights, the ship's portholes light up one by one,
 *    the chest pops open. Each has its own soft sound and a light buzz (every sound has its buzz, and every buzz its
 *    sound), at the house tap loudness (about -32; the zone chime within +11 dB). The buzz follows its own switch,
 *    so it comes first.
 *  - The chips under the top bar jump to each zone; "Scroll down for more" bobs until the first scroll, ever.
 *  - The deep wing (the Trench Lights friends, under the deep's shelf) works the same way: new finds there swim (or
 *    drift, or walk along the floor) in once; a tap on the dark water there also makes the near friends' little
 *    lights twinkle; the trench's warm vents shimmer and puff. Floor dwellers stay put when the others come to eat.
 * Sets window.MUSEUM_AQUA_LIFE. */
(function () {
"use strict";
const MA = () => window.MUSEUM_AQUA;
const DEG = 180 / Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (t) => t * t * (3 - 2 * t);
const buzz = (k) => { try { if (window.cozyHaptic) window.cozyHaptic(k); } catch (x) { /* fine */ } };

// ---------------- the sounds ----------------
// Each goes through the house chain (master gain, gentle compressor, safety limiter), on the museum's own audio
// context (shared with its music). LEVEL: each sound's own gain, measured (an offline render of each, loudest 100 ms,
// K-weighted, as the Sound Lab's volume check) so every tap sound is -32 and the zone chime -23 (9 dB over).
const LEVEL = { bloop: .0298, drop: .0236, nib: .0428, crab: .0413, clam: .0172, curl: .0223, helmet: .027, jelly: .0201, glow: .0094, port: .0103, chest: .0109, arrive: .0183, win: .0182, gather: .0318, swish: .0222 };
const chains = new WeakMap();
function chainOf(ac) {
  let g = chains.get(ac); if (g) return g;
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
  const lim = ac.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.1;
  g = ac.createGain(); g.gain.value = 1; g.connect(comp).connect(lim).connect(ac.destination); chains.set(ac, g); return g;
}
// one soft voice: a wave gliding f0 -> f1, a quick swell and a smooth fade
function tone(ac, out, t, type, f0, f1, dur, vol, glide) {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = type;
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + (glide || dur * .7));
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.02, dur * .2)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .05);
}
const SOUNDS = {
  bloop: (ac, o, t) => tone(ac, o, t, "sine", 300, 880, .16, 1, .11),
  drop: (ac, o, t) => { tone(ac, o, t, "sine", 760, 420, .14, 1); tone(ac, o, t + .07, "sine", 900, 520, .12, .7); },
  nib: (ac, o, t) => tone(ac, o, t, "sine", 1150, 1650, .07, 1),
  crab: (ac, o, t) => { tone(ac, o, t, "triangle", 950, 720, .05, 1); tone(ac, o, t + .09, "triangle", 1050, 780, .05, .9); },
  clam: (ac, o, t) => { tone(ac, o, t, "triangle", 240, 170, .12, 1); tone(ac, o, t + .13, "sine", 1568, 1564, .6, .5); },
  curl: (ac, o, t) => tone(ac, o, t, "sine", 980, 520, .24, 1, .2),
  helmet: (ac, o, t) => [0, .11, .22].forEach((d, i) => tone(ac, o, t + d, "sine", 260 + i * 70, 760 + i * 160, .14, 1 - i * .15, .1)),
  jelly: (ac, o, t) => tone(ac, o, t, "sine", 250, 520, .32, 1, .26),
  glow: (ac, o, t) => [1760, 2093, 2637, 3136].forEach((f, i) => tone(ac, o, t + i * .06, "sine", f, f, .3, 1 - i * .12)),
  port: (ac, o, t) => [1047, 1319, 1568, 2093].forEach((f, i) => tone(ac, o, t + i * .14, "sine", f, f * .998, .34, 1)),
  chest: (ac, o, t) => { tone(ac, o, t, "triangle", 170, 260, .26, 1); tone(ac, o, t + .24, "sine", 2093, 2090, .3, .8); tone(ac, o, t + .31, "sine", 2637, 2634, .3, .6); },
  arrive: (ac, o, t) => { tone(ac, o, t, "sine", 320, 900, .15, 1, .1); tone(ac, o, t + .1, "sine", 1319, 1316, .5, .55); },
  win: (ac, o, t) => [1047, 1319, 1568, 2093].forEach((f, i) => tone(ac, o, t + i * .11, "sine", f, f * .998, .9, 1)),
  gather: (ac, o, t) => tone(ac, o, t, "sine", 520, 760, .14, 1),
  swish: (ac, o, t) => tone(ac, o, t, "sine", 640, 260, .26, 1, .22),
};
// play one sound into a context (the page, or an offline one for measuring)
function render(ac, kind, t) { const f = SOUNDS[kind]; if (!f) return; const g = ac.createGain(); g.gain.value = LEVEL[kind] || .3; g.connect(chainOf(ac)); f(ac, g, t); }
const last = {};
// a sound and its buzz, together. going: part of a show a tap already started (it may play once the tap's moment has
// passed, as long as the sound is awake)
function fx(kind, going, haptic = "light") {
  const now = Date.now(); if ((last[kind] || 0) > now - 110) return; last[kind] = now;   // never a pile-up of the same one
  buzz(haptic);
  const M = window.MUSEUM_MUSIC; if (M && !M.isOn()) return;
  try {
    let ac = M && M.ctx ? M.ctx() : null; if (!ac) return;
    if (navigator.userActivation && !navigator.userActivation.isActive && !(going && ac.state === "running")) return;   // sound only ever follows a real tap
    if (ac.state === "suspended") ac.resume();
    render(ac, kind, ac.currentTime + .01);
  } catch (e) { /* no sound, no matter */ }
}

// ---------------- the tank ----------------
let live = null;
function stop() {
  if (!live) return; const L = live; live = null;
  cancelAnimationFrame(L.raf); L.timers.forEach(clearTimeout); clearInterval(L.idle);
  removeEventListener("scroll", L.onScroll); removeEventListener("resize", L.onResize);
  if (L.io) L.io.disconnect();
  if (L.skip) { removeEventListener("pointerdown", L.skip, true); removeEventListener("keydown", L.skip, true); }
  const k = document.getElementById("aq-skip"); if (k) k.remove();
  const ch = document.getElementById("mu-chips"); if (ch) { ch.hidden = true; ch.innerHTML = ""; ch.setAttribute("aria-label", L.chipsLabel || ""); }
  const m = document.getElementById("mu-more"); if (m) m.hidden = true;
}

function start(sc, ctx) {
  stop();
  const A = MA(); if (!A) return null;
  const { list, calm, tried, isTried, store } = ctx, still = calm();
  const W = A.W, $ = (id) => document.getElementById(id);
  const save = () => { const v = store("cozy.museum.aqua"); return v && Array.isArray(v.shown) ? v : { shown: [] }; };
  const markShown = (ids) => { const v = save(); ids.forEach((id) => { if (v.shown.indexOf(id) < 0) v.shown.push(id); }); store("cozy.museum.aqua", v); };
  const got = list.filter((it) => it.found).length;
  let hasSave = false, hasDeep = false; try { hasSave = localStorage.getItem("fins-frosting-v1") != null; hasDeep = localStorage.getItem("trench-lights.found") != null; } catch (e) { hasSave = false; }
  const seen = new Set(save().shown);
  let queue = got ? list.filter((it) => it.found && A.HOME[it.id] && !seen.has(it.id) && (it.deep ? hasDeep : hasSave)).map((it) => it.id) : [];
  const r = A.room({ list, hold: queue });
  sc.style.removeProperty("--ar");
  const wl = A.WELCOME, pc = (v, of) => (100 * v / of).toFixed(2) + "%";
  sc.innerHTML = r.svg + r.over + `<div class="aq-fx" aria-hidden="true"></div>` + (got ? "" : `<div class="mu-welcome aq-welcome" style="left:${pc(wl.x, r.W)};top:${pc(wl.y, r.H)};width:${pc(wl.w, r.W)}">
    <b>No sea friends yet</b><span>Make tiles in Two by Two and your sea friends move in right here.</span><a href="../double-bubble/">Play Two by Two${ctx.ICON.next}</a></div>`);
  sc.setAttribute("aria-label", `The Aquarium. ${got} of ${list.length} sea friends on show.`);
  const deepGame = !(window.ARCADE_HIDDEN || []).includes("trench-lights") && list.some((it) => it.deep);
  const more = `<br><a class="mu-dig" href="../double-bubble/">Find more in Two by Two${ctx.ICON.next}</a>${deepGame ? `<br><a class="mu-dig" href="../trench-lights/">Find deep-sea friends in Trench Lights${ctx.ICON.next}</a>` : ""}`;
  const deepHint = deepGame ? " Tap the deep water to make the lights twinkle, and try the warm vents." : "";
  $("mu-hint").innerHTML = (still ? "Tap a sea friend for its plaque, and try the crab, the clam, the jellies and the chest." : "Tap a sea friend for its plaque. Tap the water to feed them, hold it and they gather round, and try the crab, the clam, the jellies and the chest.") + deepHint + " " + more;
  if (ctx.fillGems) ctx.fillGems();
  const fxl = sc.querySelector(".aq-fx");
  const L = live = { raf: 0, timers: [], idle: 0, io: null, skip: null, show: false, onScroll: null, onResize: null, chipsLabel: "" };
  const later = (ms, fn) => { const t = setTimeout(() => { if (live === L) fn(); }, ms); L.timers.push(t); return t; };
  let K = sc.clientWidth / W || 1;

  // ---- the chips and the scroll pill (as the Dinosaur Hall's) ----
  const chips = $("mu-chips"), pill = $("mu-more");
  L.chipsLabel = chips.getAttribute("aria-label") || ""; chips.setAttribute("aria-label", "The Aquarium's zones");
  chips.innerHTML = r.sections.map((q, i) => `<button type="button" class="mu-chip${i ? "" : " on"}" data-aqsec="${i}">${q.name}</button>`).join(""); chips.hidden = false;
  pill.hidden = isTried("aquarium", "scroll") || queue.length > 0;
  const onScroll = () => {
    chips.style.top = document.querySelector(".mu-top").offsetHeight + "px";
    if (scrollY > 30 && !isTried("aquarium", "scroll")) { tried("aquarium", "scroll"); pill.hidden = true; }
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 120) pill.hidden = true;
    const b = sc.getBoundingClientRect(), k = b.width / W, line = chips.getBoundingClientRect().bottom + 40;
    let on = 0; r.sections.forEach((q, i) => { if (b.top + q.y * k <= line) on = i; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) on = r.sections.length - 1;
    chips.querySelectorAll(".mu-chip").forEach((el, i) => { el.classList.toggle("on", i === on); if (i === on) el.setAttribute("aria-current", "true"); else el.removeAttribute("aria-current"); });
    if (on !== L.chipOn) { L.chipOn = on; const c = chips.children[on]; if (c && chips.scrollWidth > chips.clientWidth + 2) chips.scrollTo({ left: Math.max(0, c.offsetLeft - (chips.clientWidth - c.offsetWidth) / 2), behavior: still ? "auto" : "smooth" }); }
  };
  L.onScroll = onScroll; L.onResize = () => { K = sc.clientWidth / W || K; onScroll(); actors.forEach(draw); };
  addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", L.onResize);
  onScroll();
  const jump = (i) => { const q = r.sections[i]; if (!q) return; const b = sc.getBoundingClientRect(), k = b.width / W, bar = chips.getBoundingClientRect().bottom;
    window.scrollTo({ top: Math.max(0, !i ? 0 : b.top + scrollY + q.y * k - bar + 2), behavior: still ? "auto" : "smooth" }); };

  // ---- the friends ----
  const actors = [], byId = {};
  sc.querySelectorAll(".aq-fish:not(.locked)").forEach((el) => {
    const id = el.dataset.id, h = A.HOME[id]; if (!h) return;
    const [, hx, hy, w, fr, how] = h, face = fr ? 1 : -1;
    const a = { id, el, mv: el.querySelector(".aq-mv"), art: el.querySelector(".aq-art"), hx, hy, w, home: face, face, x: hx, y: hy, vx: 0, vy: 0, rot: 0, turn: null, mode: "home", how, swims: how === "swim", deep: !!(A.DEEP_HOME && A.DEEP_HOME[id]) };
    actors.push(a); byId[id] = a;
  });
  function setFace(a, f) { if (a.face === f) return; a.face = f; a.art.classList.toggle("aq-r", f > 0); }
  function draw(a) { a.el.style.transform = a.x === a.hx && a.y === a.hy ? "" : `translate(${((a.x - a.hx) * K).toFixed(1)}px,${((a.y - a.hy) * K).toFixed(1)}px)`; a.mv.style.transform = Math.abs(a.rot) < .2 ? "" : `rotate(${a.rot.toFixed(1)}deg)`; }
  // a turn: the nose dips and swings round under the fish, then comes back up facing the other way (no flat flip)
  const TURN = .44, DIP = 74;
  function turning(a, dt) {
    const T = a.turn; T.t += dt; const p = Math.min(1, T.t / TURN);
    if (p < .5) a.rot = T.r0 + (T.f0 * DIP - T.r0) * ease(p / .5);
    else { if (a.face === T.f0) setFace(a, -T.f0); a.rot = a.face * DIP * (1 - ease((p - .5) / .5)); }
    if (p >= 1) { a.turn = null; a.rot = 0; }
  }
  const startTurn = (a) => { if (!a.turn) a.turn = { t: 0, f0: a.face, r0: a.rot }; };
  // swim towards (tx, ty): it eases up to speed, pitches its nose the way it goes, turns round first if the point is
  // behind it, and its sideways speed never points tail first. Returns how far is left.
  function steer(a, tx, ty, speed, dt) {
    const dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy);
    if (!a.turn && Math.abs(dx) > 9 && Math.sign(dx) !== a.face) startTurn(a);
    let wx = 0, wy = 0; if (d > .3) { const sp = Math.min(speed, d * 2.4); wx = dx / d * sp; wy = dy / d * sp; }
    if (a.turn) { wx = 0; wy *= .25; } else if (wx * a.face < 0) wx = 0;
    const k = Math.min(1, dt * 5); a.vx += (wx - a.vx) * k; a.vy += (wy - a.vy) * k;
    if (a.vx * a.face < 0) a.vx = 0;
    a.x += a.vx * dt; a.y += a.vy * dt;
    if (a.turn) turning(a, dt);
    else { const pitch = clamp(Math.atan2(a.vy, Math.abs(a.vx) + 16) * DEG, -26, 26); a.rot += (a.face * pitch - a.rot) * Math.min(1, dt * 6); }
    return d;
  }
  // at home: settle, then face the home way
  function settle(a, dt) {
    const d = steer(a, a.hx, a.hy, 60, dt);
    if (d < 1.2 && Math.hypot(a.vx, a.vy) < 6 && !a.turn) {
      if (a.face !== a.home) { startTurn(a); a.turn.home = true; return false; }
      a.x = a.hx; a.y = a.hy; a.vx = a.vy = 0; a.rot = 0; a.mode = "home"; a.el.classList.remove("aq-go"); return true;
    }
    return false;
  }

  // ---- the flakes and bubbles (little elements in the effects layer, moved in the same loop) ----
  const bits = [];
  const bit = (cls, x, y, vx, vy, life, wait = 0) => { const el = document.createElement("i"); el.className = cls; el.style.opacity = "0"; fxl.appendChild(el); const b = { el, x, y, vx, vy, life, age: -wait, food: cls.indexOf("mu-flake") === 0, ph: Math.random() * 6 }; bits.push(b); return b; };
  const food = () => bits.filter((b) => b.food && !b.gone && b.age >= 0);
  const puff = (x, y, n, up) => { if (still) return; for (let j = 0; j < n; j++) bit("mu-pbub", x + (j % 2 ? 3 : -3) + (j - n / 2) * 1.5, y, (j - n / 2) * 2.2, -(up || 26) - (j % 3) * 5, 2.4, j * .09); };

  // ---- the loop: runs only while something moves ----
  let lastT = 0;
  const busy = () => L.show || bits.length || actors.some((a) => a.mode !== "home");
  function frame(now) {
    if (live !== L) return;
    const dt = Math.min(.1, (now - lastT) / 1000 || 0); lastT = now;
    if (!ctx.isCard() && !document.hidden) step(dt);
    if (busy()) L.raf = requestAnimationFrame(frame); else L.raf = 0;
  }
  const wake = () => { if (!L.raf && live === L) { lastT = performance.now(); L.raf = requestAnimationFrame(frame); } };
  let grab = null;
  function step(dt) {
    const flakes = food();
    actors.forEach((a) => {
      if (a.mode === "home") return;
      if (a.mode === "arrive") { arriving(a, dt); }
      else if (a.mode === "feed") {
        a.dt += dt; if (a.nap > 0) { a.nap -= dt; if (a.nap <= 0 && a.eat >= 2) a.mode = "back"; }
        else {
          let best = null, bd = 1e9; flakes.forEach((b) => { if (b.by && b.by !== a && b.by.mode === "feed") return; const dd = Math.hypot(b.x - a.x, b.y - a.y); if (dd < bd) { bd = dd; best = b; } });
          if (!best || a.dt > 9 || a.eat >= 2) a.mode = "back";
          else { best.by = a; const side = Math.abs(best.x - a.x) > 6 ? Math.sign(best.x - a.x) : a.face;   // its mouth to the flake
            const far = steer(a, best.x - side * a.w * .4, best.y, a.w > 120 ? 40 : 62, dt);
            if (far < 5 && !a.turn) { a.eat++; a.nap = .7; best.gone = true; best.life = Math.min(best.life, best.age + .15); a.el.classList.remove("aq-nib"); void a.el.offsetWidth; a.el.classList.add("aq-nib"); fx("nib", true); } }
        }
        if (a.nap > 0) { a.vx *= .9; a.vy *= .9; }
      } else if (a.mode === "gather") {
        if (!grab) { a.mode = "back"; return; }
        const left = steer(a, clamp(grab.x + a.gx, 20 + a.w * .4, W - 20 - a.w * .4), grab.y + a.gy, 90, dt);
        if (!a.turn && left < 8 && Math.abs(grab.x - a.x) > 14 && Math.sign(grab.x - a.x) !== a.face) startTurn(a);   // in its place: it looks at the finger
      } else if (a.mode === "dart") {
        a.dt += dt; if (a.dt > 1.2) a.mode = "back"; else steer(a, a.ax, a.ay, 120, dt);
      } else if (a.mode === "patrol") {
        a.dt += dt; const far = steer(a, a.px, a.py, 34, dt); if (far < 3 || a.dt > 6) a.mode = "back";
      } else if (a.mode === "back") settle(a, dt);
      draw(a);
    });
    for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.age += dt; if (b.age < 0) continue;
      b.x += (b.vx + (b.food ? 5 * Math.sin(b.age * 2.2 + b.ph) : 0)) * dt; b.y += b.vy * dt;
      if (b.age >= b.life) { b.el.remove(); bits.splice(i, 1); continue; }
      b.el.style.transform = `translate(${(b.x * K).toFixed(1)}px,${(b.y * K).toFixed(1)}px)`; b.el.style.opacity = Math.max(0, Math.min(1, (b.life - b.age) / .5, b.age / .2 + .2)).toFixed(2); }
  }

  // ---- the swim-in ----
  // a friend's way in: a curve from off the side behind it to home, its sideways direction never changing (so it can
  // never go backwards), slowing gently to a stop; the starfish floats down, the jellyfish rises
  function arriveFrom(a, k) {
    a.mode = "arrive"; a.t = 0; a.el.classList.add("aq-go");
    if (a.how === "sink") { a.p = { y0: a.hy - 240 }; a.dur = 2.8; }
    else if (a.how === "drift") { a.p = { y0: a.hy + 230 }; a.dur = 3; }
    else if (a.how === "walk" || a.how === "sit") { a.p = { x0: a.how === "sit" ? a.hx : a.hx - a.home * 150 }; a.dur = a.how === "sit" ? 1.6 : 3.2; }
    else { const dir = a.home, sx = dir > 0 ? -a.w * .8 : W + a.w * .8, sy = a.hy + (k % 2 ? 54 : -48), D = Math.abs(a.hx - sx);
      a.p = { P: [[sx, sy], [sx + dir * D * .42, sy], [a.hx - dir * D * .38, a.hy + (sy - a.hy) * -.18], [a.hx, a.hy]] }; a.dur = clamp(D / 120, 1.7, 3.2); }
    a.bub = 0; arriving(a, 0); draw(a);
  }
  function arriving(a, dt) {
    a.t += dt; const u0 = Math.min(1, a.t / a.dur), u = 1 - (1 - u0) * (1 - u0);
    if (a.how === "sink") { a.x = a.hx + 10 * Math.sin(u0 * 7) * (1 - u0); a.y = a.p.y0 + (a.hy - a.p.y0) * u; a.rot = 16 * Math.sin(u0 * 9) * (1 - u0); }
    else if (a.how === "drift") { a.x = a.hx + 6 * Math.sin(u0 * 5); a.y = a.p.y0 + (a.hy - a.p.y0) * u; a.rot = 0; }
    else if (a.how === "walk") { a.x = a.p.x0 + (a.hx - a.p.x0) * u; a.y = a.hy - Math.abs(Math.sin(u0 * 14)) * 2.4 * (1 - u0); a.rot = 0; }
    else if (a.how === "sit") { a.x = a.hx; a.y = a.hy + 26 * (1 - u); a.rot = 0; a.el.style.opacity = Math.min(1, u0 * 2).toFixed(2); if (u0 >= 1) a.el.style.opacity = ""; }
    else { const P = a.p.P, v = 1 - u;
      a.x = v * v * v * P[0][0] + 3 * v * v * u * P[1][0] + 3 * v * u * u * P[2][0] + u * u * u * P[3][0];
      a.y = v * v * v * P[0][1] + 3 * v * v * u * P[1][1] + 3 * v * u * u * P[2][1] + u * u * u * P[3][1];
      const tx = 3 * v * v * (P[1][0] - P[0][0]) + 6 * v * u * (P[2][0] - P[1][0]) + 3 * u * u * (P[3][0] - P[2][0]);
      const ty = 3 * v * v * (P[1][1] - P[0][1]) + 6 * v * u * (P[2][1] - P[1][1]) + 3 * u * u * (P[3][1] - P[2][1]);
      a.rot = a.home * clamp(Math.atan2(ty, Math.abs(tx) + 1) * DEG, -28, 28) * Math.min(1, (1 - u0) * 4);
      a.bub += dt; if (a.bub > .2 && u0 < .9) { a.bub = 0; bit("mu-pbub", a.x - a.home * a.w * .48, a.y + (Math.random() - .5) * 6, -a.home * 4, -22, 1.6); } }
    if (u0 >= 1) { a.x = a.hx; a.y = a.hy; a.rot = 0; a.mode = "home"; a.el.classList.remove("aq-go"); if (a.done) a.done(); }
  }
  const SPARK = "M0,-5 Q.6,-.6 5,0 Q.6,.6 0,5 Q-.6,.6 -5,0 Q-.6,-.6 0,-5 Z";
  function sparkle(x, y, big) {
    const el = document.createElement("i"); el.className = "aq-spark" + (big ? " big" : ""); el.setAttribute("aria-hidden", "true");
    el.style.left = (100 * x / W).toFixed(2) + "%"; el.style.top = (100 * y / A.H).toFixed(2) + "%";
    el.innerHTML = `<svg viewBox="-6 -6 12 12"><path d="${SPARK}" fill="#fffdf6" stroke="#b08a3c" stroke-width=".6"/></svg>`; sc.appendChild(el); later(1500, () => el.remove());
  }
  const ZN = A.ZONES || [{ id: "reef", label: "THE SUNLIT REEF", y: 52 }, { id: "kelp", label: "THE KELP FOREST", y: 902 }, { id: "deep", label: "THE DEEP", y: 1544 }];
  const zoneName = {}, zoneY = {}; ZN.forEach((z) => { zoneName[z.id] = z.label; zoneY[z.id] = z.y; });
  const ZIDS = ZN.map((z) => z.id);
  const onShow = new Set(list.filter((it) => it.found && queue.indexOf(it.id) < 0).map((it) => it.id));
  const zoneTotal = (z) => list.filter((it) => A.ZONE_OF(it.id) === z).length;
  const zoneGot = (z) => list.filter((it) => A.ZONE_OF(it.id) === z && onShow.has(it.id)).length;
  function plateCount(z) { sc.querySelectorAll("svg.mu-bg text").forEach((t) => { if (zoneName[z] && t.textContent.indexOf(zoneName[z] + " · ") === 0) t.textContent = `${zoneName[z]} · ${zoneGot(z)} of ${zoneTotal(z)}`; }); }
  function redrawBack() { const svg = sc.querySelector("svg.mu-bg"); if (!svg) return; const t = document.createElement("div"); t.innerHTML = A.room({ list, hold: [] }).svg; svg.replaceWith(t.firstElementChild); }
  function landed(id) {
    const a = byId[id]; onShow.add(id); markShown([id]); queue = queue.filter((q) => q !== id);
    const g = sc.querySelector(`.aq-ghost[data-for="${id}"]`); if (g) { g.classList.add("bye"); later(500, () => g.remove()); }
    if (a) { sparkle(a.hx + a.home * a.w * .2, a.hy - a.w * .3); fx("arrive", true); }
    plateCount(A.ZONE_OF(id));
  }
  function finishShow(quick) {
    if (!L.show) return; L.show = false;
    removeEventListener("pointerdown", L.skip, true); removeEventListener("keydown", L.skip, true); L.skip = null;
    const k = $("aq-skip"); if (k) k.remove();
    if (quick) { L.timers.forEach(clearTimeout); L.timers = []; markShown(queue); queue.forEach((id) => onShow.add(id)); queue = [];
      actors.forEach((a) => { a.el.classList.remove("aq-wait", "aq-go", "aq-in"); if (a.mode === "arrive") { a.mode = "home"; a.x = a.hx; a.y = a.hy; a.rot = 0; draw(a); } });
      sc.querySelectorAll(".aq-ghost").forEach((g) => g.remove()); bits.forEach((b) => b.el.remove()); bits.length = 0; }
    redrawBack();
  }
  function runShow() {
    L.show = true; L.swallow = 0;
    const done0 = new Set(ZIDS.filter((z) => zoneGot(z) === zoneTotal(z)));
    L.skip = (e) => { if (e.type === "keydown" && e.key !== "Escape" && e.key !== " " && e.key !== "Enter") return; e.preventDefault(); e.stopPropagation(); L.swallow = Date.now() + 700; finishShow(true); };
    addEventListener("pointerdown", L.skip, true); addEventListener("keydown", L.skip, true);
    const k = document.createElement("div"); k.id = "aq-skip"; k.className = "mu-skip aq-skip"; k.textContent = queue.length > 1 ? "New sea friends! Tap to skip" : "A new sea friend! Tap to skip"; document.body.appendChild(k);
    const zones = ZIDS.filter((z) => queue.some((id) => A.ZONE_OF(id) === z));
    let zi = 0;
    const nextZone = () => {
      if (zi >= zones.length) {
        const made = ZIDS.filter((z) => !done0.has(z) && zoneTotal(z) > 0 && zoneGot(z) === zoneTotal(z));
        if (made.length) { redrawBack(); made.forEach((z) => { const y = zoneY[z]; [100, 290].forEach((x) => sparkle(x, y + 8, 1)); }); fx("win", true, "success"); }
        later(made.length ? 1200 : 300, () => finishShow(false)); return;
      }
      const z = zones[zi++], mine = queue.filter((id) => A.ZONE_OF(id) === z);
      // bring this zone's homes into view (under the chips)
      const ys = mine.map((id) => A.HOME[id][2]), y0 = Math.min(...ys) - 70, y1 = Math.max(...ys) + 70;
      const b = sc.getBoundingClientRect(), k2 = b.width / W, bar = chips.getBoundingClientRect().bottom, room = innerHeight - bar;
      const top = b.top + scrollY + ((y0 + y1) / 2) * k2 - bar - room / 2;
      const moved = Math.abs(top - scrollY) > 40; if (moved) window.scrollTo({ top: Math.max(0, top), behavior: still ? "auto" : "smooth" });
      let at = moved && !still ? 800 : 300, n = 0;
      mine.forEach((id) => {
        const a = byId[id]; if (!a) return; const kk = n++;
        later(at, () => {
          a.el.classList.remove("aq-wait");
          if (still) { a.el.classList.add("aq-in"); later(400, () => landed(id)); return; }
          a.done = () => { a.done = null; landed(id); }; arriveFrom(a, kk); wake();
        });
        at += still ? 520 : 700;
      });
      const longest = still ? 400 : Math.max(0, ...mine.map((id) => byId[id] ? 3200 : 0));
      later(at + longest - (still ? 0 : 500), nextZone);
    };
    later(still ? 200 : 500, nextZone);
  }

  // ---- idle: now and then one friend on screen takes a short swim out and back ----
  if (!still) L.idle = setInterval(() => {
    if (L.show || grab || ctx.isCard() || document.hidden || live !== L) return;
    const free = actors.filter((a) => a.mode === "home" && a.swims && a.el.classList.contains("aq-vis")); if (!free.length) return;
    const a = free[Math.floor(Math.random() * free.length)], dist = 34 + Math.random() * 36;
    let px = a.hx + a.home * dist; if (px < 24 + a.w * .4 || px > W - 24 - a.w * .4) px = a.hx - a.home * dist;   // no room ahead: it goes the other way, turning first
    a.mode = "patrol"; a.dt = 0; a.px = clamp(px, 24 + a.w * .4, W - 24 - a.w * .4); a.py = a.hy + (Math.random() - .5) * 30; a.el.classList.add("aq-go"); wake();
  }, 4200);

  // ---- only what is on screen waves and bobs ----
  if ("IntersectionObserver" in window) { L.io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("aq-vis", e.isIntersecting)), { rootMargin: "60px 0px" });
    sc.querySelectorAll(".aq-fish, .aq-toy, .aq-bub").forEach((el) => L.io.observe(el)); }
  else sc.querySelectorAll(".aq-fish, .aq-toy, .aq-bub").forEach((el) => el.classList.add("aq-vis"));

  // ---- the playthings ----
  const rest = {};
  const ready = (k, ms) => { const now = Date.now(); if ((rest[k] || 0) > now) return false; rest[k] = now + ms; return true; };
  const on = (el, cls, ms) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); later(ms, () => el.classList.remove(cls)); };
  function toy(el) {
    const name = el.dataset.aq, key = name + (el.dataset.n || ""); tried("aquarium", name);
    const rests = { crab: 2000, clam: 3800, seahorse: 1700, helmet: 1800, jelly: 1500, lantern: 2600, ship: 3400, chest: 4400, vent: 2200 };
    if (!ready(key, rests[name] || 1500)) return;
    const snd = { crab: "crab", clam: "clam", seahorse: "curl", helmet: "helmet", jelly: "jelly", lantern: "glow", ship: "port", chest: "chest", vent: "helmet" }[name];
    fx(snd);
    on(el, "aq-on", rests[name] - 200);
    const Y = A.Y || ((v) => v);   // old scene units to new (the aquarium grew: museum-aqua.js SPLICES)
    if (name === "helmet") { puff(250, Y(1438), 7, 46); wake(); }
    if (name === "chest") { puff(96, Y(2166), 6, 30); wake(); }
    if (name === "vent") { const v = (A.VENTS || [])[+el.dataset.n || 0]; if (v) { puff(v[0], v[1] - 104 * v[2], 7, 40); wake(); } }
  }
  // flakes at the tap; the nearest few friends swim over for them
  // in the deep wing, a tap on the water sends a soft ring of light out from the finger (Jaime, 12-30: make it a clear,
  // pretty moment): each friend's little lights brighten as the ring reaches it, with a tiny flat sparkle on each light,
  // and the nearest few friends glow for a moment. Gentle, no flashing; with reduced motion it is a soft fade, no movement.
  const ring = (cls, x, y, w, ms, wait = 0) => later(wait, () => { const el = document.createElement("i"); el.className = cls; el.setAttribute("aria-hidden", "true");
    el.style.left = (100 * x / W).toFixed(2) + "%"; el.style.top = (100 * y / A.H).toFixed(2) + "%"; el.style.width = (100 * w / W).toFixed(2) + "%"; sc.appendChild(el); later(ms, () => el.remove()); });
  function lightSpark(x, y, c) {
    const el = document.createElement("i"); el.className = "aq-spark aq-lspark"; el.setAttribute("aria-hidden", "true");
    el.style.left = (100 * x / W).toFixed(2) + "%"; el.style.top = (100 * y / A.H).toFixed(2) + "%";
    el.innerHTML = `<svg viewBox="-6 -6 12 12"><path d="${SPARK}" fill="${c}"/></svg>`; sc.appendChild(el); later(1500, () => el.remove());
  }
  function twinkle(x, y) {
    if (!ready("twinkle", 700)) return true;
    ring("aq-ripple", x, y, 380, 1900); ring("aq-ripple aq-r2", x, y, 300, 1900, 220);
    if (!still) { sparkle(x, y, true);
      // little living lights wink on round the ring as it passes
      for (let i = 0; i < 9; i++) { const ang = i * 2.39 + Math.random() * .5, rr = 40 + (i % 3) * 45 + Math.random() * 20; later(Math.round(rr * 4.6), () => lightSpark(clamp(x + Math.cos(ang) * rr, 12, W - 12), y + Math.sin(ang) * rr * .9, ["#bff7ee", "#ffe3a8", "#ffd6ec"][i % 3])); } }
    const box = sc.getBoundingClientRect(), kx = box.width / W, near = [];
    let sparks = 0;
    actors.forEach((a) => { if (!a.deep) return; const d = Math.hypot(a.x - x, (a.y - y) * 1.2); if (d > 230) return; near.push([d, a]);
      const wait = still ? 0 : Math.round(d * 4.6), lit = a.el.querySelectorAll(".dk-lit");
      if (!lit.length) return;
      later(wait, () => { on(a.el, "aq-blink", 1700);
        if (still) return;
        Array.prototype.slice.call(lit, 0, 5).forEach((g, i) => { if (sparks > 26) return; sparks++; const r = g.getBoundingClientRect(); if (!r.width) return;
          const sx = (r.left + r.width / 2 - box.left) / kx, sy = (r.top + r.height / 2 - box.top) / kx;
          later(i * 70, () => lightSpark(sx, sy, ["#e9fdff", "#fff3c4", "#ffe3f2"][i % 3])); }); }); });
    near.sort((p, q) => p[0] - q[0]).slice(0, 3).forEach(([d, a]) => later(still ? 0 : Math.round(d * 4.6), () => { on(a.el, "aq-glow", 1500); ring("aq-aura", a.x, a.y, Math.min(a.w * 1.05, 96), 1300); }));
    if (near.length) { fx("glow", false, "light"); tried("aquarium", "blink"); }
    return true;
  }
  function feed(x, y) {
    if (A.D0 && y > A.D0 + 40) { twinkle(x, y); return; }   // down in the deep a tap is the lights' moment (no flakes)
    if (still || L.show || x < 10 || x > W - 10 || y < 16 || y > (A.SILL || 2232) - 6 || food().length > 14) return;
    bit("mu-shaker", clamp(x, 30, W - 30), y - 34, 0, 0, 1.5);
    for (let j = 0; j < 5; j++) bit("mu-flake f" + (j % 3), clamp(x + (j - 2) * 13 + (Math.random() - .5) * 8, 14, W - 14), y - 20 + Math.random() * 6, 0, 12 + Math.random() * 5, 9, .3 + j * .09);
    actors.filter((a) => a.swims && (a.mode === "home" || a.mode === "patrol" || a.mode === "back")).map((a) => [Math.hypot(a.x - x, (a.y - y) * 1.3), a]).filter(([d]) => d < 330).sort((p, q) => p[0] - q[0]).slice(0, 3)
      .forEach(([, a], k) => later(900 + k * 450, () => { if (a.mode !== "home" && a.mode !== "patrol" && a.mode !== "back") return; a.mode = "feed"; a.dt = 0; a.eat = 0; a.nap = 0; a.el.classList.add("aq-go"); wake(); }));
    tried("aquarium", "feed"); fx("drop"); wake();
  }
  // press and hold the water: the near friends gather round the finger; let go and they scatter home
  function hold(x, y) {
    if (L.show || x < 8 || x > W - 8) return !!grab;
    if (still) return false;
    if (!grab) { grab = { x, y, n: 0 }; tried("aquarium", "hold"); fx("gather");
      actors.filter((a) => a.swims && a.mode !== "arrive" && Math.hypot(a.x - x, a.y - y) < 230).forEach((a) => { const n = grab.n++, ang = n * 2.4, rr = 30 + 14 * Math.sqrt(n) + a.w * .22;
        a.mode = "gather"; a.gx = Math.cos(ang) * rr; a.gy = Math.sin(ang) * rr * .7; a.el.classList.add("aq-go"); }); wake(); }
    else { grab.x = x; grab.y = y; }
    return true;
  }
  function drop() {
    if (!grab) return; const g = grab; grab = null; let any = false;
    actors.forEach((a, k) => { if (a.mode !== "gather") return; any = true; let dx = a.x - g.x, dy = a.y - g.y; const d = Math.hypot(dx, dy); if (d < 4) { dx = Math.cos(k * 2.4); dy = Math.sin(k * 2.4); } else { dx /= d; dy /= d; }
      a.mode = "dart"; a.dt = 0; a.ax = clamp(a.x + dx * 110, 24, W - 24); a.ay = a.y + dy * 60; });
    if (any) fx("swish"); wake();
  }

  // ---- off we go ----
  if (queue.length) {
    queue.forEach((id) => { const a = byId[id]; if (a) a.el.classList.add("aq-wait"); });
    runShow(); wake();
  }
  return {
    stop,
    // a tap museum.js hands over first; true when it was the aquarium's
    click(el, e) {
      if (live !== L) return false;
      if (Date.now() < (L.swallow || 0)) { L.swallow = 0; return true; }   // the tap that skipped the show
      const c = el.closest("[data-aqsec]"); if (c) { buzz("select"); jump(+c.dataset.aqsec); return true; }
      if (el.closest("#mu-more")) { buzz("select"); jump(1); return true; }
      if (!el.closest("#mu-scene") || el.closest("[data-i]") || el.closest(".mu-welcome") || el.closest(".mu-tip")) return false;
      const t = el.closest("[data-aq]"); if (t) { toy(t); return true; }
      const b = sc.getBoundingClientRect(), k = W / b.width; feed((e.clientX - b.left) * k, (e.clientY - b.top) * k); return true;
    },
    hold, drop,
    // the pufferfish puffs up before its card opens
    puff(i) { const el = sc.querySelector(`.aq-fish[data-i="${i}"]`); if (!el || el.dataset.id !== "pufferfish" || el.classList.contains("locked") || still) return false; el.classList.add("puff"); fx("bloop"); return true; },
  };
}
window.MUSEUM_AQUA_LIFE = { start, stop, SOUNDS, LEVEL, render };
})();
