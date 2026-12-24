/* Let's Go Fishing! - the game.
 * A side view of a little boat on a lake, drawn as one SVG (#stage) that is rebuilt to fit the window.
 * Loop: hold to charge a cast -> the bobber flies out -> wait (nibbles) -> it dips: tap to hook ->
 * reel mini-game (keep the darting fish inside the green zone) -> catch card -> fish tank.
 */
(function () {
  "use strict";
  const A = LGF_ART, SC = LGF_SCENE, SND = LGF_SOUNDS, O = A.O, NS = "http://www.w3.org/2000/svg";
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------------- saved progress ----------------
  const KEY = "lets-go-fishing-v1";
  const fresh = () => ({ dog: null, sound: true, caught: {}, total: 0, helped: false, complete: false, time: 1, casts: 0, bones: 0, decor: {}, decorOff: {}, req: null, sinceReq: 0 });
  let save = (() => { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && typeof d.caught === "object") return Object.assign(fresh(), d); } catch (e) {} return fresh(); })();
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
  SND.on = save.sound;

  // ---------------- art ----------------
  const cache = {};
  const memo = (k, fn) => cache[k] || (cache[k] = fn());
  const fishUrl = (id) => memo("f" + id, () => A.fish[id]());
  const dogUrl = (id, p = "sit") => A.dogImage(id, p, "card");
  const boatDogUrl = (id, p = "sit") => A.dogImage(id, p, "boat");
  // load any dog picture files up front so poses swap without a flicker
  { const S = window.LGF_SPRITES; if (S && S.dogs) for (const id in S.dogs) for (const k in S.dogs[id]) { const im = new Image(); im.src = (S.base || "") + S.dir + S.dogs[id][k] + (S.v ? "?v=" + S.v : ""); } }
  const ASPECT = { pike: 1.4, sturgeon: 1.5, oarfish: 2.1 }; // the art box is this many times wider than tall
  const SP = Object.fromEntries(A.SPECIES.map((s) => [s.id, s]));
  const dogInfo = (id) => A.DOGS.find((d) => d.id === id) || A.DOGS[0];
  // the lake's clock moves on every few casts: dawn -> day -> dusk -> night -> dawn
  const TIMES = ["dawn", "day", "dusk", "night"], CASTS_PER_TIME = 3;
  const TIME_NAME = { dawn: "Dawn", day: "Daytime", dusk: "Dusk", night: "Night" };
  const TIME_TOAST = { dawn: "The sun peeks up. Trout love the dawn!", day: "A bright, sunny day on the lake.", dusk: "Dusk. Walleye and pike come out to hunt.", night: "Night falls... something stirs in the deep." };
  const BEST_TXT = { dawn: "Best at dawn", dusk: "Best at dusk", night: "Best at night" };
  const timeNow = () => TIMES[((save.time | 0) % 4 + 4) % 4];

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  // ---------------- the stage ----------------
  const stage = $("stage");
  let L = {}, N = {};

  function layout() {
    const W = window.innerWidth, H = window.innerHeight, land = W > H * 1.2;
    const short = H < 520;
    const s = clamp(Math.min(W / 400, H / (land && !short ? 600 : 720)), short ? 0.62 : 0.78, 1.55);
    const sy = Math.round(H * (short ? 0.47 : land ? 0.44 : 0.37));
    const bw = 200 * s, k = bw / 200, bx = Math.max(6, W * (land ? 0.05 : 0.025));
    const rim = sy - 14 * k, by = rim - 22 * k, ds = 112 * s, dx = bx + bw * 0.26, dy = rim - ds * 0.72;
    const px = dx + ds * 0.66, tipX = bx + bw + 24 * s, tipY = Math.max(66, sy - 150 * s);
    const pr = $("panel").getBoundingClientRect();
    let maxX = W - 34 * s;
    if (short) maxX = Math.min(maxX, W - Math.min(360, W * 0.46) - 36);
    const minX = Math.min(tipX + 34 * s, maxX - 40);
    const hookMax = short ? H - 40 : land ? pr.top - 90 : Math.max(sy + 60, H - 330);
    L = { W, H, s, sy, bw, k, bx, rim, by, ds, dx, dy, px, tipX, tipY, minX, maxX, hookMax, land: short };

    stage.setAttribute("viewBox", `0 0 ${W} ${H}`);
    stage.textContent = "";
    N.bg = el("image", { href: SC.build(W, H, sy, timeNow()), width: W, height: H }, stage);
    N.amb = el("g", {}, stage);
    N.flies = el("g", {}, stage);
    N.hooked = el("image", { opacity: 0 }, stage);
    N.under = el("path", { stroke: O, "stroke-opacity": 0.45, "stroke-width": 1.2, fill: "none" }, stage);
    N.dog = el("image", { width: ds, height: ds }, stage);
    N.rodO = el("path", { stroke: O, "stroke-width": 6 * Math.max(0.8, s * 0.9), "stroke-linecap": "round", fill: "none" }, stage);
    N.rodI = el("path", { stroke: "#d9a36b", "stroke-width": 2.6 * Math.max(0.8, s * 0.9), "stroke-linecap": "round", fill: "none" }, stage);
    N.line = el("path", { stroke: O, "stroke-opacity": 0.7, "stroke-width": 1.3, fill: "none" }, stage);
    N.ripples = el("g", {}, stage);
    N.aim = el("ellipse", { rx: 16 * s, ry: 5 * s, fill: "none", stroke: "#fff", "stroke-width": 2.4, "stroke-dasharray": "5 4", opacity: 0 }, stage);
    N.bobber = el("image", { href: memo("bobber", A.bobber), width: 18 * s, height: 24 * s }, stage);
    N.boat = el("image", { href: memo("boat", A.boat), x: bx, y: by, width: bw, height: 70 * k }, stage);
    N.bubble = el("g", { opacity: 0 }, stage);
    const r = 15 * Math.max(0.85, s);
    el("path", { d: `M${-r} 0 C${-r} ${-r * 1.1} ${r} ${-r * 1.1} ${r} 0 C${r} ${r * 0.8} ${r * 0.3} ${r * 0.9} 0 ${r * 1.5} C${-r * 0.1} ${r * 0.95} ${-r} ${r * 0.8} ${-r} 0 Z`, fill: "#fff", stroke: O, "stroke-width": 3, "stroke-linejoin": "round" }, N.bubble);
    N.bubbleT = el("text", { "text-anchor": "middle", y: r * 0.42, fill: O, "font-size": r * 1.25, "font-weight": 700, "font-family": "Fredoka, sans-serif" }, N.bubble);
    N.bubbleT.textContent = "!";
    N.bubbleImg = el("image", { x: -r * 0.82, y: -r * 0.78, width: r * 1.64, height: r * 1.64, opacity: 0 }, N.bubble);
    N.hearts = el("g", {}, stage);
    buildAmbient(); buildFlies();
    setDog(save.dog || "sheltie");
    if (state === "wait" || state === "bite" || state === "reel") { cast.x = L.minX + (L.maxX - L.minX) * cast.u; cast.hookY = hookY(cast.u); }
  }
  const hookY = (u) => clamp(L.sy + (52 + 120 * u) * L.s, L.sy + 40, L.hookMax);

  function setDog(id) {
    N.dog.setAttribute("href", boatDogUrl(id, pose));
    $("pet-icon").src = dogUrl(id, "happy");
  }

  // fireflies over the shore at dusk and at night
  let flies = [];
  function buildFlies() {
    flies = []; const t = timeNow();
    if (t !== "dusk" && t !== "night") return;
    for (let i = 0; i < (L.W > 700 ? 10 : 6); i++) flies.push({ node: el("circle", { r: 2.4 * Math.max(0.8, L.s), fill: "#fff3a6" }, N.flies), x: rand(0, L.W), y: rand(L.sy - 70 * L.s, L.sy - 8), ph: rand(0, 6), sp: rand(0.4, 0.9) });
  }
  function moveFlies(t) {
    for (const f of flies) {
      const x = f.x + (RM ? 0 : Math.sin(t * f.sp + f.ph) * 26), y = f.y + (RM ? 0 : Math.cos(t * f.sp * 1.3 + f.ph) * 9);
      f.node.setAttribute("cx", x); f.node.setAttribute("cy", y); f.node.setAttribute("opacity", RM ? 0.8 : 0.35 + 0.6 * Math.abs(Math.sin(t * 1.7 + f.ph)));
    }
  }
  function nextTime() {
    save.time = ((save.time | 0) + 1) % 4; save.casts = 0; store();
    N.bg.setAttribute("href", SC.build(L.W, L.H, L.sy, timeNow()));
    N.flies.textContent = ""; buildFlies(); ambOpacity();
    toast(TIME_TOAST[timeNow()]);
    if (state === "idle") idlePanel();
  }
  const ambOpacity = () => { for (const a of amb) a.base = timeNow() === "night" ? 0.2 : 0.27; };

  // ---------------- fish shadows in the lake ----------------
  // You can't tell the species from a shadow, but you can see its size: small ones stay near the boat,
  // big (rarer) ones keep to the far water. Cast next to one and that's the fish that comes to nibble.
  const SHADE_H = [24, 31, 40, 52], SHADE_AR = 100 / 44;
  const shadeUrl = () => memo("shade", A.shade);
  const shadeBox = (tier) => { const h = SHADE_H[tier] * L.s; return { w: h * SHADE_AR, h }; };
  const castX = (u) => L.minX + (L.maxX - L.minX) * u;
  // how likely each size is at distance u (0 near, 1 far); the Shih Tzu x Peke is a lucky charm
  function tierWeights(u) {
    const w = [0.74 - 0.6 * u, 0.3 - 0.06 * u, 0.05 + 0.27 * u, 0.008 + 0.1 * u * u];
    if (save.dog === "shihpeke") { w[2] *= 1.45; w[3] *= 1.6; }
    return w;
  }
  function drawTier(u) {
    const w = tierWeights(u); let r = Math.random() * w.reduce((a, b) => a + b, 0), t = 0;
    while (t < 3 && r > w[t]) { r -= w[t]; t++; }
    return t;
  }
  let amb = [];
  function newAmb(a) {
    const u = clamp(a.home + rand(-0.06, 0.06), 0, 1);
    a.tier = drawTier(u); const b = shadeBox(a.tier);
    Object.assign(a, { u, w: b.w, h: b.h, range: rand(40, 90) * L.s, sp: rand(0.18, 0.34), ph: rand(0, 6), dy: rand(-22, 18) * L.s, taken: false, fade: 0 });
    a.node.setAttribute("href", shadeUrl()); a.node.setAttribute("width", a.w); a.node.setAttribute("height", a.h);
  }
  function buildAmbient() {
    amb = [];
    const n = L.W > 900 ? 7 : 5;
    for (let i = 0; i < n; i++) { const a = { node: el("image", { opacity: 0 }, N.amb), home: (i + rand(0.15, 0.85)) / n }; newAmb(a); a.fade = 1; amb.push(a); }
    ambOpacity();
  }
  // each shadow wanders back and forth around its own patch of water, near the depth a hook reaches there
  function ambPos(a, t) {
    const x = castX(a.u) - a.w / 2 + (RM ? 0 : Math.sin(t * a.sp + a.ph) * a.range);
    const y = hookY(a.u) - a.h / 2 + a.dy + (RM ? 0 : Math.sin(t * 1.3 + a.ph) * 3);
    return { x, y, dir: RM || Math.cos(t * a.sp + a.ph) >= 0 ? 1 : -1 };
  }
  function moveAmbient(dt, t) {
    for (const a of amb) {
      if (a.taken) { a.node.setAttribute("opacity", 0); continue; }
      a.fade = Math.min(1, a.fade + dt / 1.6);
      const p = ambPos(a, t);
      a.node.setAttribute("opacity", a.base * a.fade); a.node.setAttribute("x", p.x); a.node.setAttribute("y", p.y);
      a.node.setAttribute("transform", p.dir < 0 ? `translate(${2 * p.x + a.w} 0) scale(-1 1)` : "");
    }
  }
  // the bobber lands: the nearest shadow (if one is close enough) is the fish that comes over
  function claimShadow(x) {
    let best = null, bd = 150 * L.s;
    for (const a of amb) { if (a.taken) continue; const p = ambPos(a, now), d = Math.abs(p.x + a.w / 2 - x); if (d < bd) { bd = d; best = a; } }
    if (best) best.taken = true;
    return best;
  }
  function releaseShadows() { for (const a of amb) if (a.taken) newAmb(a); }
  function fishBox(id, h) { return { w: h * (ASPECT[id] || 1), h }; }

  // ---------------- state ----------------
  let state = "idle", pose = "sit", poseUntil = 0, hop = 0, holding = false, now = 0;
  const cast = { u: 0, x: 0, hookY: 0, t: 0, fromX: 0, fromY: 0, power: 0, pT: 0 };
  const wait = { start: 0, bite: 0, ear: 0, earDone: false, nibbles: [], end: 0, fish: null };
  const reel = { z: 0.35, zw: 0.3, v: 0, p: 0.5, pt: 0.5, phase: "struggle", phaseT: 0, retT: 0, c: 0.35, speed: 1, clickT: 0, dir: 1 };
  let fleeing = null, leaping = null;

  function setPose(p, secs) { pose = p; poseUntil = secs ? now + secs : 0; N.dog.setAttribute("href", boatDogUrl(save.dog || "sheltie", p)); }
  function bubble(txt, on) { N.bubbleT.textContent = txt; N.bubbleImg.setAttribute("opacity", 0); N.bubble.setAttribute("opacity", on ? 1 : 0); }
  // a dog's request shows as a little fish in the speech bubble while you're between casts
  function reqBubble() {
    const on = state === "idle" && !!save.req;
    if (!on) { if (N.bubbleImg.getAttribute("opacity") !== "0") { N.bubbleImg.setAttribute("opacity", 0); N.bubble.setAttribute("opacity", 0); } return; }
    N.bubbleT.textContent = ""; N.bubbleImg.setAttribute("href", fishUrl(save.req.id)); N.bubbleImg.setAttribute("opacity", 1); N.bubble.setAttribute("opacity", 1);
  }
  const dogName = () => dogInfo(save.dog || "sheltie").name;
  // after a cast: maybe the clock moves on, maybe the dog asks for a fish
  function afterCast() {
    if (save.req && save.req.left <= 0) save.req = null;
    if (save.casts >= CASTS_PER_TIME) nextTime();
    if (!save.req && save.total >= 1 && save.sinceReq >= 2 && Math.random() < 0.4) {
      const t = timeNow(), pool = A.SPECIES.filter((x) => !x.junk && x.rarity <= 2 && (!x.only || x.only === t));
      const w = pool.map((x) => (save.caught[x.id] ? 1 : 2.2) * (x.best === t ? 1.6 : 1) * [1.4, 1, 0.55][x.rarity]);
      let q = Math.random() * w.reduce((a, b) => a + b, 0), pick = pool[0];
      for (let i = 0; i < pool.length; i++) if ((q -= w[i]) <= 0) { pick = pool[i]; break; }
      save.req = { id: pick.id, left: 7 }; save.sinceReq = 0;
      setTimeout(() => { if (state === "idle") { toast(`${dogName()} wants a ${SP[pick.id].name}!`); SND.play("yip", save.dog); hop = 0.7; idlePanel(); } }, 1400);
    }
    store();
  }

  // ---------------- the panel ----------------
  const act = $("act"), power = $("power"), reelEl = $("reel");
  const zoneEl = reelEl.querySelector(".zone"), rfish = reelEl.querySelector(".rfish"), catchFill = reelEl.querySelector(".catch .fill");
  function panel(title, hint, btn, mode) {
    $("p-title").textContent = title; $("p-hint").textContent = hint; act.textContent = btn;
    power.hidden = mode !== "power"; reelEl.hidden = mode !== "reel";
    act.classList.toggle("now", mode === "now");
  }
  function toIdle() {
    const after = state === "result" || state === "reel" || state === "bite" || state === "wait";
    state = "idle"; holding = false; bubble("!", false); N.aim.setAttribute("opacity", 0);
    if (after) releaseShadows();
    if (after) afterCast();
    idlePanel();
  }
  function idlePanel() {
    panel("Ready to fish!", save.req ? `${dogName()} wants a ${SP[save.req.id].name}!` : `${TIME_NAME[timeNow()]} · big shadows swim far out`, "Hold to cast", "");
  }

  // ---------------- casting ----------------
  function startCharge() {
    state = "charge"; cast.pT = 0; cast.power = 0;
    panel("Casting...", "Let go over a shadow!", "Let go to cast!", "power");
  }
  function doCast() {
    const u = cast.power;
    cast.u = 0.04 + 0.96 * u; cast.x = L.minX + (L.maxX - L.minX) * cast.u; cast.hookY = hookY(cast.u);
    cast.t = 0; state = "cast"; SND.play("whoosh"); N.aim.setAttribute("opacity", 0);
    panel("Whee!", "", "...", "");
  }
  function landed() {
    SND.play("plop"); ripple(cast.x, 3);
    state = "wait"; save.casts++; save.sinceReq++; if (save.req) save.req.left--; store();
    // the nearest shadow swims over; with none nearby, one comes in from deeper water
    const sh = claimShadow(cast.x), tier = sh ? sh.tier : drawTier(cast.u), sp = pickSpecies(tier);
    wait.start = now; wait.bite = now + rand(2.2, 5.4); wait.ear = wait.bite - 0.85; wait.earDone = save.dog !== "papillon";
    wait.nibbles = []; const nn = Math.floor(rand(1, 3.99));
    for (let i = 0; i < nn; i++) wait.nibbles.push(rand(wait.start + 0.7, wait.bite - 0.45));
    wait.nibbles.sort((a, b) => a - b);
    const b = shadeBox(tier), from = sh ? ambPos(sh, now) : null;
    wait.fish = { sp, tier, w: b.w, h: b.h, y: cast.hookY - b.h * 0.5, shade: true,
      x0: from ? from.x : Math.max(-b.w, cast.x - 230 * L.s - b.w), y0: from ? from.y : cast.hookY - b.h * 0.5 + 30 * L.s };
    N.hooked.setAttribute("href", shadeUrl()); N.hooked.setAttribute("width", b.w); N.hooked.setAttribute("height", b.h);
    panel("Waiting for a nibble...", "Tap when it dips under!", "Hook it!", "");
  }
  // which fish a shadow of this size turns out to be
  function pickSpecies(rar) {
    // some fish keep their own hours (the Oarfish only rises at night); a dog's request is a little luckier
    const t = timeNow(), pool = A.SPECIES.filter((s) => s.rarity === rar && (!s.only || s.only === t));
    const ww = pool.map((s) => (s.junk ? 0.55 : 1) * (s.best === t ? 2.4 : 1) * (save.req && save.req.id === s.id ? 1.8 : 1));
    let q = Math.random() * ww.reduce((a, b) => a + b, 0);
    for (let i = 0; i < pool.length; i++) { if ((q -= ww[i]) <= 0) return pool[i]; }
    return pool[0];
  }
  function bite() {
    state = "bite"; wait.end = now + (save.dog === "papillon" ? 1.35 : 1.15);
    SND.play("bite"); ripple(cast.x, 2); bubble("!", true);
    panel("A bite!", "Quick, tap!", "Now! Tap!", "now");
    if (navigator.vibrate) try { navigator.vibrate(30); } catch (e) {}
  }
  function scared(msg) {
    toast(msg); SND.play("lost"); setPose("sad", 1.8);
    fleeing = { x: wait.fish ? fishX() : 0, y: wait.fish ? fishY() : 0, vx: -260 * L.s, o: 0.45 };
    toIdle();
  }

  // ---------------- reeling ----------------
  function hookIt() {
    const sp = wait.fish.sp, f = wait.fish;
    // the shadow turns out to be...
    const b = fishBox(sp.id, (sp.junk ? 60 : 66 + sp.rarity * 5) * L.s);
    Object.assign(f, { w: b.w, h: b.h, y: cast.hookY - b.h * 0.5, shade: false });
    N.hooked.setAttribute("href", fishUrl(sp.id)); N.hooked.setAttribute("width", b.w); N.hooked.setAttribute("height", b.h);
    SND.play("hook"); bubble("!", false); hop = 1;
    state = "reel"; holding = false;
    const rar = sp.junk ? 0 : sp.rarity;
    reel.zw = 0.3 * (save.dog === "sheltie" ? 1.28 : 1) * (1 - 0.06 * rar);
    reel.z = 0.5 - reel.zw / 2; reel.v = 0; reel.p = 0.5; reel.pt = 0.5; reel.c = 0.35;
    reel.speed = sp.junk ? 0.3 : [0.55, 0.76, 0.95, 1.16][rar];
    reel.phase = "struggle"; reel.phaseT = rand(1, 3); reel.retT = 0; reel.dir = 1;
    rfish.src = fishUrl(sp.id); rfish.style.height = (ASPECT[sp.id] ? (sp.id === "oarfish" ? 28 : 36) : 52) + "px";
    panel("Reel it in!", "Hold to push right", "Hold to reel", "reel");
  }
  function stepReel(dt) {
    const R = reel;
    R.v += (holding ? 2.6 : -2.2) * dt; R.v = clamp(R.v, -1.3, 1.3); R.z += R.v * dt;
    if (R.z < 0) { R.z = 0; R.v = Math.max(0, -R.v * 0.25); }
    if (R.z > 1 - R.zw) { R.z = 1 - R.zw; R.v = Math.min(0, -R.v * 0.25); }
    // the original game's rhythm: the fish struggles for a few seconds, then rests
    R.phaseT -= dt;
    if (R.phaseT <= 0) { R.phase = R.phase === "struggle" ? "rest" : "struggle"; R.phaseT = R.phase === "struggle" ? rand(1, 3) : rand(1, 2); }
    if (R.phase === "struggle") {
      R.retT -= dt;
      if (R.retT <= 0) { R.retT = rand(0.35, 0.85) / R.speed; R.pt = clamp(R.p + rand(0.25, 0.6) * (Math.random() < 0.5 ? -1 : 1), 0.04, 0.96); }
      R.p += (R.pt - R.p) * Math.min(1, dt * 3.2 * R.speed);
    } else {
      R.pt += (0.5 - R.pt) * dt * 0.4;
      R.p += (R.pt - R.p) * Math.min(1, dt * 0.9) + Math.sin(now * 3) * 0.002;
    }
    const d = R.pt - R.p; if (Math.abs(d) > 0.01) R.dir = d > 0 ? 1 : -1;
    const inZone = R.p >= R.z && R.p <= R.z + R.zw, rar = wait.fish.sp.rarity;
    R.c += (inZone ? (wait.fish.sp.junk ? 0.4 : 0.28 * (1 - 0.05 * rar)) : -0.17 * (0.8 + 0.2 * R.speed)) * dt;
    if (holding) { R.clickT -= dt; if (R.clickT <= 0) { R.clickT = 0.075; SND.play("click"); } }
    zoneEl.style.left = R.z * 100 + "%"; zoneEl.style.width = R.zw * 100 + "%"; zoneEl.classList.toggle("on", inZone);
    rfish.style.left = R.p * 100 + "%"; rfish.style.transform = `translate(-50%, -50%) scaleX(${R.dir})`;
    catchFill.style.width = clamp(R.c, 0, 1) * 100 + "%";
    if (R.c >= 1) caught(); else if (R.c <= 0) escaped();
  }
  function escaped() {
    toast("Oh no, it got away!"); SND.play("lost"); setPose("sad", 1.8);
    fleeing = { x: fishX(), y: wait.fish.y, vx: (reel.dir || -1) * 300 * L.s, o: 1 };
    toIdle();
  }
  function caught() {
    const sp = wait.fish.sp;
    const cm = Math.round(sp.cm[0] + (sp.cm[1] - sp.cm[0]) * Math.pow(Math.random(), 1.6));
    const rec = save.caught[sp.id] || (save.caught[sp.id] = { n: 0, best: 0 });
    const isNew = rec.n === 0, isBest = cm > rec.best && !isNew;
    rec.n++; rec.best = Math.max(rec.best, cm); save.total++;
    const pleased = !!(save.req && save.req.id === sp.id);
    if (pleased) { save.bones = (save.bones | 0) + 1; save.req = null; hearts(); }
    const all = A.SPECIES.every((s) => save.caught[s.id]);
    const firstComplete = all && !save.complete; if (all) save.complete = true;
    store();
    SND.play("splash"); SND.play(sp.junk ? "junk" : "catch"); if (isNew && !sp.junk) SND.play("newfish");
    setTimeout(() => SND.play("yip", save.dog), 380);
    setPose(sp.junk ? "sit" : "happy", 3); hop = 1; ripple(cast.x, 3);
    leaping = { t: 0, x0: fishX(), y0: wait.fish.y };
    state = "result"; holding = false;
    panel("Caught!", "", "...", "");
    setTimeout(() => showCatch(sp, cm, isNew, isBest, rec, firstComplete, pleased), RM ? 150 : 650);
    updateDex();
  }
  const fishX = () => {
    const f = wait.fish; if (!f) return 0;
    if (state === "reel" || state === "result") return cast.x - f.w * 0.86 + (reel.p - 0.5) * 140 * L.s;
    return f.x0 + (cast.x - f.w * 0.86 - f.x0) * approach();
  };
  const approach = () => { const q = clamp((now - wait.start) / Math.max(0.1, wait.bite - wait.start - 0.6), 0, 1); return 1 - Math.pow(1 - q, 2.2); };
  const fishY = () => { const f = wait.fish; return state === "wait" || state === "bite" ? f.y0 + (f.y - f.y0) * approach() : f.y; };

  // ---------------- input ----------------
  const anyOverlay = () => [...document.querySelectorAll(".overlay")].some((o) => !o.hidden);
  function press() {
    SND.unlock();
    if (anyOverlay()) return;
    if (state === "idle") startCharge();
    else if (state === "wait") scared("Too soon! You scared it off.");
    else if (state === "bite") hookIt();
    else if (state === "reel") holding = true;
  }
  function release() {
    if (state === "charge") doCast();
    holding = false;
  }
  act.addEventListener("pointerdown", (e) => { e.preventDefault(); act.classList.add("down"); try { act.setPointerCapture(e.pointerId); } catch (_) {} press(); });
  const up = () => { act.classList.remove("down"); release(); };
  act.addEventListener("pointerup", up); act.addEventListener("pointercancel", up);
  act.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") e.preventDefault(); });
  act.addEventListener("click", (e) => e.preventDefault());
  stage.addEventListener("pointerdown", (e) => { if (e.target.closest && e.target.closest(".hud")) return; e.preventDefault(); try { stage.setPointerCapture(e.pointerId); } catch (_) {} press(); });
  stage.addEventListener("pointerup", release); stage.addEventListener("pointercancel", release);
  stage.addEventListener("contextmenu", (e) => e.preventDefault());
  act.addEventListener("contextmenu", (e) => e.preventDefault());
  let keyHeld = false;
  window.addEventListener("keydown", (e) => {
    if (anyOverlay()) { if (e.key === "Escape") closeOverlays(); return; }
    if (e.key === " " || e.key === "Enter" || e.key === "ArrowUp" || e.key === "ArrowRight") {
      e.preventDefault(); if (!e.repeat && !keyHeld) { keyHeld = true; act.classList.add("down"); press(); }
    } else if (e.key === "t" || e.key === "T") openTank();
    else if (e.key === "p" || e.key === "P") openPick();
    else if (e.key === "m" || e.key === "M") toggleSound();
    else if (e.key === "h" || e.key === "H" || e.key === "?") openHelp();
  });
  window.addEventListener("keyup", (e) => {
    if (e.key === " " || e.key === "Enter" || e.key === "ArrowUp" || e.key === "ArrowRight") { keyHeld = false; act.classList.remove("down"); release(); }
  });
  window.addEventListener("blur", () => { keyHeld = false; release(); });
  // safety net: some phones (in the app) now and then never say the finger lifted, and the button stayed "held" (charging
  // or reeling on its own) until the next touch. With no finger on the glass nothing is held, and nothing stays held in
  // the background. Letting go does what a normal lift does.
  const letGo = () => { if (!keyHeld) up(); };
  window.addEventListener("touchend", (e) => { if (e.touches.length === 0) setTimeout(letGo, 0); });
  window.addEventListener("touchcancel", (e) => { if (e.touches.length === 0) letGo(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) { keyHeld = false; up(); } });
  window.addEventListener("pagehide", () => { keyHeld = false; up(); });

  // ---------------- ripples & toast ----------------
  function ripple(x, n) {
    if (RM) n = 1;
    for (let i = 0; i < n; i++) {
      const e = el("ellipse", { cx: x, cy: L.sy + 2, rx: 4, ry: 1.5, fill: "none", stroke: "#fff", "stroke-width": 2.4, opacity: 0.9 }, N.ripples);
      e._t0 = now + i * 0.16;
    }
  }
  function stepRipples() {
    for (const e of [...N.ripples.children]) {
      const q = (now - e._t0) / 0.8; if (q < 0) continue;
      if (q >= 1) { e.remove(); continue; }
      e.setAttribute("rx", 4 + q * 34 * L.s); e.setAttribute("ry", 1.5 + q * 7 * L.s); e.setAttribute("opacity", 0.9 * (1 - q));
    }
  }
  function hearts() {
    const n = RM ? 2 : 6;
    for (let i = 0; i < n; i++) {
      const g = el("path", { d: "M0 3 C-3 0 -7 -1 -7 -4 C-7 -7 -3 -8 0 -5 C3 -8 7 -7 7 -4 C7 -1 3 0 0 3 Z", fill: "#ff9fb6", stroke: O, "stroke-width": 1.6, "stroke-linejoin": "round" }, N.hearts);
      g._t0 = now + i * 0.12; g._x = L.dx + L.ds * (0.3 + Math.random() * 0.4); g._v = rand(-18, 18);
    }
  }
  function stepHearts() {
    for (const g of [...N.hearts.children]) {
      const q = (now - g._t0) / 1.3; if (q < 0) { g.setAttribute("opacity", 0); continue; }
      if (q >= 1) { g.remove(); continue; }
      g.setAttribute("opacity", 1 - q * q);
      g.setAttribute("transform", `translate(${g._x + g._v * q * L.s} ${L.dy + L.ds * 0.15 - q * 70 * L.s}) scale(${L.s * (0.9 + 0.5 * q)})`);
    }
  }
  let toastT = 0;
  function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2200); }

  // ---------------- drawing each frame ----------------
  function draw(t) {
    // dog: pose timer and a happy hop
    if (poseUntil && now > poseUntil) setPose("sit");
    hop = Math.max(0, hop - 0.016 * 1.6);
    const hy = RM ? 0 : -Math.abs(Math.sin(hop * Math.PI * 2)) * 10 * L.s * hop;
    N.dog.setAttribute("x", L.dx); N.dog.setAttribute("y", L.dy + hy);
    N.bubble.setAttribute("transform", `translate(${L.dx + L.ds * 0.5} ${L.dy - 22 * L.s + hy})`);

    // rod bends toward the water while reeling
    const bend = state === "reel" ? (holding ? 1 : 0.65) : state === "bite" ? 0.4 : 0;
    const tx = L.tipX + bend * 14 * L.s, ty = L.tipY + bend * 34 * L.s;
    const bx0 = L.px - 6, by0 = L.rim + 4, cx = (bx0 + tx) / 2 + bend * 10 * L.s, cy = (by0 + ty) / 2 + bend * 18 * L.s;
    const rod = `M${bx0} ${by0} Q${cx} ${cy} ${tx} ${ty}`;
    N.rodO.setAttribute("d", rod); N.rodI.setAttribute("d", rod);

    // bobber position
    let bxp, byp, dip = 0;
    if (state === "idle" || state === "charge") {
      const sw = state === "charge" ? Math.sin(cast.pT * 9) * 3 : Math.sin(t * 1.6) * 2;
      bxp = tx + sw; byp = ty + 46 * L.s;
    } else if (state === "cast") {
      const q = clamp(cast.t / 0.7, 0, 1);
      bxp = tx + (cast.x - tx) * q; byp = ty + 30 * L.s + (L.sy - ty - 30 * L.s) * q - Math.sin(q * Math.PI) * 90 * L.s;
    } else {
      bxp = cast.x; byp = L.sy;
      dip = RM ? 0 : Math.sin(t * 2.2) * 1.2;
      if (state === "wait") for (const n of wait.nibbles) if (now > n && now < n + 0.22) dip = 4 * L.s;
      if (state === "bite") dip = 10 * L.s + Math.sin(t * 30) * 1.5;
      if (state === "reel") dip = 8 * L.s + Math.sin(t * 18) * 2;
      if (state === "result") dip = 0;
    }
    N.bobber.setAttribute("x", bxp - 9 * L.s); N.bobber.setAttribute("y", byp - 18 * L.s + dip);
    // fishing line: slack in a sag, taut when something's on
    const taut = state === "reel" || state === "bite";
    const lineEnd = `${bxp} ${byp - 17 * L.s + dip}`;
    N.line.setAttribute("d", state === "idle" || state === "charge" || state === "cast"
      ? `M${tx} ${ty} L${lineEnd}` : taut ? `M${tx} ${ty} Q${(tx + bxp) / 2} ${(ty + byp) / 2 + 12} ${lineEnd}` : `M${tx} ${ty} Q${tx + 12} ${L.sy - 8} ${lineEnd}`);

    // the fish on (or near) the hook, and the line down to it
    const f = wait.fish;
    if (f && (state === "wait" || state === "bite" || state === "reel")) {
      const fx = fishX(), fy = fishY(), wob = RM ? 0 : Math.sin(t * (state === "reel" ? 14 : 4)) * (state === "reel" ? 3 : 1.5);
      // a shadow while it nibbles (a touch darker than the others, so you can see which one came), the real fish once hooked
      N.hooked.setAttribute("opacity", f.shade ? (timeNow() === "night" ? 0.32 : 0.42) : 1); N.hooked.setAttribute("x", fx); N.hooked.setAttribute("y", fy + wob);
      const rot = state === "reel" ? (reel.dir < 0 ? -10 : 10) : 0;
      // swimming over from the right, it faces left until it turns to the bait
      const back = f.shade && f.x0 > cast.x - f.w * 0.86 && approach() < 0.8;
      N.hooked.setAttribute("transform", back ? `translate(${2 * fx + f.w} 0) scale(-1 1)` : `rotate(${rot} ${fx + f.w / 2} ${fy + f.h / 2})`);
      if (state === "reel") N.under.setAttribute("d", `M${bxp} ${byp + 4 + dip} L${fx + f.w * 0.86} ${fy + f.h * 0.5 + wob}`);
      else N.under.setAttribute("d", `M${bxp} ${byp + 4 + dip} L${cast.x} ${cast.hookY}`);
    } else if (leaping && f) {
      leaping.t += 0.016;
      const q = clamp(leaping.t / 0.55, 0, 1), x = leaping.x0 + (L.dx + L.ds * 0.6 - leaping.x0) * q, y = leaping.y0 + (L.dy - 20 * L.s - leaping.y0) * q - Math.sin(q * Math.PI) * 70 * L.s;
      N.hooked.setAttribute("opacity", q < 1 ? 1 : 0); N.hooked.setAttribute("x", x); N.hooked.setAttribute("y", y);
      N.hooked.setAttribute("transform", `rotate(${-30 + q * 60} ${x + f.w / 2} ${y + f.h / 2})`);
      N.under.setAttribute("d", "");
      if (q >= 1) leaping = null;
    } else if (fleeing && f) {
      fleeing.x += fleeing.vx * 0.016; fleeing.o -= 0.016 * 0.9;
      N.hooked.setAttribute("opacity", Math.max(0, fleeing.o)); N.hooked.setAttribute("x", fleeing.x); N.hooked.setAttribute("y", fleeing.y);
      N.hooked.setAttribute("transform", fleeing.vx < 0 ? `translate(${2 * fleeing.x + f.w} 0) scale(-1 1)` : "");
      N.under.setAttribute("d", "");
      if (fleeing.o <= 0) fleeing = null;
    } else { N.hooked.setAttribute("opacity", 0); N.under.setAttribute("d", ""); }
  }

  // ---------------- the loop ----------------
  let last = performance.now(), frozen = false;
  function frame(ms) {
    const dt = frozen ? 0 : Math.min(0.05, (ms - last) / 1000); last = ms; now += dt;
    if (state === "charge") {
      cast.pT += dt; cast.power = 0.5 - 0.5 * Math.cos(cast.pT * Math.PI * 2 / 1.5);
      power.querySelector(".fill").style.width = cast.power * 100 + "%";
      N.aim.setAttribute("cx", castX(0.04 + 0.96 * cast.power)); N.aim.setAttribute("cy", L.sy + 3); N.aim.setAttribute("opacity", 0.9);
    } else if (state === "cast") { cast.t += dt; if (cast.t >= 0.7) landed(); }
    else if (state === "wait") {
      for (const n of wait.nibbles) if (now >= n && now - dt < n) SND.play("nibble");
      if (!wait.earDone && now >= wait.ear) { wait.earDone = true; bubble("?", true); hop = 0.6; SND.play("ear"); setTimeout(() => { if (state === "wait") bubble("!", false); }, 600); }
      if (now >= wait.bite) bite();
    } else if (state === "bite") { if (now > wait.end) scared("It got away! Tap faster next time."); }
    else if (state === "reel") stepReel(dt);
    moveAmbient(dt, now); moveFlies(now); stepRipples(); stepHearts(); reqBubble(); draw(now);
    requestAnimationFrame(frame);
  }

  // ---------------- overlays ----------------
  function show(id) { document.querySelectorAll(".overlay").forEach((o) => (o.hidden = true)); tankRun = false; $(id).hidden = false; const b = $(id).querySelector(".act, .x"); if (b) b.focus({ preventScroll: true }); }
  function closeOverlays() { document.querySelectorAll(".overlay").forEach((o) => (o.hidden = true)); tankRun = false; if (state === "result") toIdle(); }
  document.querySelectorAll(".overlay").forEach((o) => {
    o.addEventListener("pointerdown", (e) => { if (e.target === o && o.id !== "ov-pick") { SND.play("tap"); closeOverlays(); } });
    o.querySelectorAll(".close").forEach((b) => b.addEventListener("click", () => { SND.play("tap"); closeOverlays(); maybeHelpAfter(); }));
  });

  // pet picker
  let picked = null;
  function openPick() {
    if (state !== "idle" && $("ov-catch").hidden) { toast("Finish this cast first!"); return; }
    picked = save.dog || "sheltie";
    const box = $("pets"); box.textContent = "";
    for (const d of A.DOGS) {
      const b = document.createElement("button"); b.className = "pet" + (d.id === picked ? " sel" : ""); b.dataset.id = d.id;
      b.setAttribute("aria-pressed", d.id === picked);
      b.innerHTML = `<img src="${dogUrl(d.id, d.id === picked ? "happy" : "sit")}" alt=""><b>${d.name}<small>${d.breed}</small></b><span class="perk">${d.perk}</span><div class="ptxt">${d.perkText}</div>`;
      b.addEventListener("click", () => { picked = d.id; SND.unlock(); SND.play("yip", d.id);
        box.querySelectorAll(".pet").forEach((p) => { const on = p.dataset.id === picked; p.classList.toggle("sel", on); p.setAttribute("aria-pressed", on); p.querySelector("img").src = dogUrl(p.dataset.id, on ? "happy" : "sit"); }); });
      box.appendChild(b);
    }
    show("ov-pick");
  }
  $("pick-go").addEventListener("click", () => {
    SND.unlock(); SND.play("tap");
    save.dog = picked || "sheltie"; store(); setDog(save.dog); setPose("happy", 1.5); hop = 1;
    closeOverlays(); maybeHelpAfter();
  });
  function maybeHelpAfter() { if (!save.helped && save.dog) { save.helped = true; store(); setTimeout(openHelp, 120); } }
  function openHelp() { show("ov-help"); }

  // catch card
  let lastCatch = null;
  function showCatch(sp, cm, isNew, isBest, rec, complete, pleased) {
    lastCatch = sp.id;
    $("cc-img").src = fishUrl(sp.id); $("cc-img").style.width = ASPECT[sp.id] ? "100%" : "62%";
    $("cc-name").textContent = sp.name;
    const r = A.RARITY[sp.rarity], chip = $("cc-rarity");
    chip.textContent = sp.junk ? "Junk!" : r.name; chip.style.background = sp.junk ? "#e8d6c4" : r.col;
    $("cc-size").textContent = cm + " cm";
    $("cc-note").textContent = sp.note;
    $("cc-best").textContent = isNew ? (sp.junk ? "Into the tank it goes, I guess." : "A new friend for your tank!") : isBest ? `A new record! Caught ${rec.n} times.` : `Your biggest: ${rec.best} cm · caught ${rec.n} times`;
    document.querySelector("#ov-catch .badge-new").hidden = !isNew;
    const pl = $("cc-pleased"); pl.hidden = !pleased;
    if (pleased) pl.innerHTML = `<img src="${memo("bone", A.bone)}" alt=""> ${dogName()} is so happy! +1 treat bone`;
    show("ov-catch");
    if (complete) setTimeout(() => { toast("You found all 12! Master angler!"); SND.play("complete"); }, 500);
  }
  $("cc-ok").addEventListener("click", () => { SND.play("tap"); closeOverlays(); });
  $("cc-tank").addEventListener("click", () => { SND.play("tap"); closeOverlays(); openTank(); });

  // fish tank + Fishdex
  let tankRun = false;
  function updateDex() {
    const n = A.SPECIES.filter((s) => save.caught[s.id]).length;
    $("dex-count").textContent = `${n}/${A.SPECIES.length}`;
    const b = $("btn-tank"); b.classList.remove("bump"); void b.offsetWidth; if (n) b.classList.add("bump");
  }
  function openTank() {
    if (state !== "idle" && $("ov-catch").hidden) { toast("Finish this cast first!"); return; }
    const svg = $("tank"), narrow = window.innerWidth < 560, W = narrow ? 420 : 640, H = narrow ? 320 : 360;
    svg.style.aspectRatio = `${W} / ${H}`;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.textContent = "";
    const bands = ["#bfe9f2", "#a9e0ec", "#93d3e4", "#7fc5da"];
    bands.forEach((c, j) => el("path", { d: SC.wave(-20, W + 20, j * H * 0.22, j ? 3 : 0, 70, H), fill: c }, svg));
    for (const [x, w] of [[0.14, 1], [0.39, 0.7], [0.73, 1.2], [0.87, 0.8]].map(([t, w]) => [t * W, w])) el("path", { d: `M${x} 0 L${x + 26 * w} 0 L${x + 70 * w} ${H} L${x + 30 * w} ${H} Z`, fill: "#fff", opacity: 0.12 }, svg);
    el("path", { d: SC.wave(-20, W + 20, H - 40, 5, 110, H), fill: "#f1dfb8" }, svg);
    const weed = (x, h, c) => el("path", { d: `M${x - 3} ${H - 30} C${x - 8} ${H - 30 - h * 0.4} ${x + 10} ${H - 30 - h * 0.7} ${x + 2} ${H - 30 - h} C${x + 12} ${H - 30 - h * 0.6} ${x + 4} ${H - 30 - h * 0.3} ${x + 4} ${H - 30} Z`, fill: c }, svg);
    weed(30, 110, "#8fc98f"); weed(48, 70, "#7fb98c"); weed(W - 44, 130, "#8fc98f"); weed(W - 28, 80, "#7fb98c"); weed(W * 0.52, 50, "#9fd39a");
    const rx = W * 0.3; el("path", { d: `M${rx} ${H - 30} C${rx} ${H - 52} ${rx + 36} ${H - 56} ${rx + 46} ${H - 36} C${rx + 52} ${H - 30} ${rx + 50} ${H - 28} ${rx + 48} ${H - 28} Z`, fill: "#d8c4a8" }, svg);
    // decorations on the sand, behind the fish
    const deco = [];
    for (const d of DECOR) if (save.decor[d.id] && !save.decorOff[d.id]) {
      const h = d.h * (narrow ? 0.9 : 1), x = d.x * W;
      el("image", { href: memo("dc" + d.id, A.DECOR[d.id]), x, y: H - 22 - h * 0.96, width: h, height: h }, svg);
      if (d.id === "helmet") deco.push({ x: x + h * 0.5, y: H - 22 - h * 0.7 });
    }
    const got = A.SPECIES.filter((s) => save.caught[s.id]);
    const swimmers = [];
    if (!got.length) {
      const t = el("text", { x: W / 2, y: H / 2 - 6, "text-anchor": "middle", fill: O, "font-size": 24, "font-weight": 600, "font-family": "Fredoka, sans-serif" }, svg);
      t.textContent = "Your tank is empty.";
      const t2 = el("text", { x: W / 2, y: H / 2 + 26, "text-anchor": "middle", fill: O, "font-size": 18, "font-family": "Fredoka, sans-serif" }, svg);
      t2.textContent = "Go catch something!";
    }
    got.forEach((s, i) => {
      const h = (s.id === "oarfish" ? 84 : s.junk ? 70 : 78 + s.rarity * 6) * (narrow ? 0.95 : 1), w = h * (ASPECT[s.id] || 1);
      const node = el("image", { href: fishUrl(s.id), width: w, height: h }, svg);
      const ttl = el("title", {}, node); ttl.textContent = s.name;
      const boot = !!s.junk;
      swimmers.push({ node, w, h, boot, x: boot ? W * 0.44 : rand(10, Math.max(12, W - w - 10)), y: boot ? H - h - 14 : 6 + ((swimmers.length * 0.618) % 1) * Math.max(10, H - h - 64), dir: Math.random() < 0.5 ? 1 : -1, sp: rand(18, 40), ph: rand(0, 6) });
    });
    // a few rising bubbles drawn as little rings
    const bub = [];
    for (let i = 0; i < 6; i++) bub.push({ node: el("ellipse", { rx: 4, ry: 4, fill: "none", stroke: "#fff", "stroke-width": 2, opacity: 0.7 }, svg), x: rand(20, W - 20), y: rand(0, H), sp: rand(18, 34) });
    // the diver's helmet bubbles away
    for (const h of deco) for (let i = 0; i < 4; i++) bub.push({ node: el("ellipse", { rx: 3, ry: 3, fill: "none", stroke: "#fff", "stroke-width": 2, opacity: 0.8 }, svg), x: h.x, y: h.y - i * 50, sp: 40, from: h });
    // Fishdex
    const dex = $("dex"); dex.textContent = "";
    for (const s of A.SPECIES) {
      const rec = save.caught[s.id], d = document.createElement("div");
      d.className = "dx" + (rec ? "" : " no");
      d.innerHTML = `<div class="pic"><img src="${fishUrl(s.id)}" alt=""${s.junk ? ' class="tall"' : ""}></div><b>${rec ? s.name : "???"}</b>` +
        `<span class="r" style="background:${s.junk ? "#e8d6c4" : A.RARITY[s.rarity].col}"></span>${s.junk ? "Junk" : A.RARITY[s.rarity].name}` +
        (rec ? `<br>${s.junk ? "" : "Best " + rec.best + " cm · "}×${rec.n}` : "") +
        (s.best ? `<i class="hr${s.best === timeNow() ? " now" : ""}">${s.only ? "Night only" : BEST_TXT[s.best]}</i>` : "");
      dex.appendChild(d);
    }
    $("dex-sub").textContent = `${got.length} of ${A.SPECIES.length} found · ${save.total} ${save.total === 1 ? "catch" : "catches"} in all`;
    decorShop(got.length);
    show("ov-tank");
    tankRun = true;
    let lt = performance.now(), tt = 0;
    (function swim(ms) {
      if (!tankRun) return;
      const dt = Math.min(0.05, (ms - lt) / 1000); lt = ms; tt += dt;
      for (const f of swimmers) {
        if (!f.boot) { f.x += f.dir * f.sp * dt; if (f.x < 6) { f.x = 6; f.dir = 1; } if (f.x > W - f.w - 6) { f.x = W - f.w - 6; f.dir = -1; } }
        const y = f.y + (RM || f.boot ? 0 : Math.sin(tt * 1.4 + f.ph) * 5);
        f.node.setAttribute("x", f.x); f.node.setAttribute("y", y);
        f.node.setAttribute("transform", f.dir < 0 && !f.boot ? `translate(${2 * f.x + f.w} 0) scale(-1 1)` : "");
      }
      if (!RM) for (const b of bub) { b.y -= b.sp * dt; if (b.y < -10) { if (b.from) { b.y = b.from.y; b.x = b.from.x; } else { b.y = H + 10; b.x = rand(20, W - 20); } } b.node.setAttribute("cx", b.x + Math.sin(tt * 2 + b.x) * 3); b.node.setAttribute("cy", b.y); }
      requestAnimationFrame(swim);
    })(lt);
  }

  // tank decorations: one unlocks by collecting, the rest cost treat bones (earned from the dog's requests)
  const DECOR = [
    { id: "coral", name: "Coral", kinds: 3, x: 0.0, h: 104 },
    { id: "chest", name: "Treasure chest", cost: 2, x: 0.21, h: 78 },
    { id: "castle", name: "Sandcastle", cost: 3, x: 0.6, h: 126 },
    { id: "helmet", name: "Diver's helmet", cost: 4, x: 0.84, h: 74 },
  ];
  function decorShop(kinds) {
    $("bones").innerHTML = `<img src="${memo("bone", A.bone)}" alt=""> ${save.bones | 0} treat bone${(save.bones | 0) === 1 ? "" : "s"}`;
    const box = $("decor"); box.textContent = "";
    for (const d of DECOR) {
      const own = !!save.decor[d.id], open = d.kinds ? kinds >= d.kinds : (save.bones | 0) >= d.cost;
      const b = document.createElement("button"); b.className = "dc" + (own ? " own" : open ? " can" : " lock");
      const tag = own ? (save.decorOff[d.id] ? "Put it back" : "In the tank " + HOUSE_ICONS.svg("check")) : d.kinds ? (open ? "Tap to add!" : `Catch ${d.kinds} kinds`) : open ? `Get it: ${d.cost} bones` : `${d.cost} bones`;
      b.innerHTML = `<img src="${memo("dc" + d.id, A.DECOR[d.id])}" alt=""><b>${d.name}</b><span>${tag}</span>`;
      b.addEventListener("click", () => {
        if (own) { save.decorOff[d.id] = !save.decorOff[d.id]; SND.play("tap"); }
        else if (open) { if (d.cost) save.bones -= d.cost; save.decor[d.id] = true; save.decorOff[d.id] = false; SND.play("newfish"); }
        else { SND.play("tap"); toast(d.kinds ? `Catch ${d.kinds} kinds of fish to unlock it.` : `Earn treat bones: catch the fish your dog asks for!`); return; }
        store(); openTank();
      });
      box.appendChild(b);
    }
  }

  // ---------------- top buttons ----------------
  const SPK = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9 L8 9 L13 5 L13 19 L8 15 L4 15 Z" fill="#ffd88a" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>`;
  function soundIcon() {
    $("btn-sound").innerHTML = SPK + (SND.on ? `<path d="M16 9 Q18.5 12 16 15 M18.5 6.5 Q23 12 18.5 17.5" fill="none" stroke="${O}" stroke-width="2" stroke-linecap="round"/></svg>` : `<path d="M16.5 9.5 L21 14.5 M21 9.5 L16.5 14.5" stroke="${O}" stroke-width="2" stroke-linecap="round"/></svg>`);
    $("btn-sound").setAttribute("aria-pressed", SND.on); $("btn-sound").setAttribute("aria-label", SND.on ? "Sound on" : "Sound off");
  }
  function toggleSound() { SND.on = !SND.on; save.sound = SND.on; store(); soundIcon(); SND.unlock(); SND.play("tap"); }
  $("btn-sound").addEventListener("click", toggleSound);
  $("btn-help").addEventListener("click", () => { SND.unlock(); SND.play("tap"); openHelp(); });
  $("btn-tank").addEventListener("click", () => { SND.unlock(); SND.play("tap"); openTank(); });
  $("btn-pet").addEventListener("click", () => { SND.unlock(); SND.play("tap"); openPick(); });
  $("tank-icon").src = fishUrl("bluegill");

  // ---------------- start ----------------
  let rz = 0;
  window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(layout, 120); });
  layout(); toIdle(); soundIcon(); updateDex(); $("btn-tank").classList.remove("bump");
  if (!save.dog) openPick();
  requestAnimationFrame((ms) => { last = ms; frame(ms); });
  // for testing in the console
  window.LGF = { get state() { return state; }, freeze(v) { frozen = !!v; }, save: () => save, reel, cast, wait, nextTime, hearts, store };
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => LGF_SOUNDS.play("tap"));
