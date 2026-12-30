// Paper Plane Post: the game. Pull back anywhere and let go to throw; the plane glides, rides the wind ribbons, flies
// through hoops and (with luck) into the friend's open window. A plane that lands stays put: throw again from there.
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const P = PPP_PHYS, ART = PPP_ART, LV = PPP_LEVELS;
  const KEY = "paperplane.save";
  const GRACE = 1200;                 // ms: taps are ignored this long, so the throw that delivered never skips the show
  const AIM = { MAX_PX: 150, DEAD_PX: 14 };
  const VIEW = { W: 560, H: 470 };    // at least this much of the world is always in view
  const PLANES = [["dart", "Dart"], ["glider", "Glider"], ["looper", "Looper"]];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- the save ----------
  let save = { v: 1, best: {}, cur: null, plane: null, shows: {}, help: 0 };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && s.v === 1) save = Object.assign(save, s); } catch (e) { /* a fresh start */ }
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* private mode */ } };

  const all = []; LV.forEach((n, ni) => n.deliveries.forEach((d, di) => all.push({ n, d, ni, di })));
  const byId = (id) => all.find((e) => e.d.id === id);
  const starsFor = (d, throws) => (throws == null ? 0 : throws <= d.par ? 3 : throws <= d.par + 1 ? 2 : 1);
  const hoodStars = (n) => n.deliveries.reduce((a, d) => a + starsFor(d, save.best[d.id]), 0);

  // ---------- state ----------
  const S = {
    e: null, L: null, phase: "aim", plane: "dart", throws: 0, spot: [0, 0], fl: null, trail: [], ghost: [],
    cam: { x: 0, y: -50, w: 560, h: 470 }, k: 1, intro: null, aim: null, fx: [], t: 0, win: { pop: 0, lit: 0, done: false },
    after: null, show: null, ribbonIn: -1, msgT: 0,
  };

  // ---------- canvas ----------
  const cv = $("cv"), cx = cv.getContext("2d");
  let W = 0, H = 0, dpr = 1, padB = 80, padT = 44;
  function fit() {
    const r = $("stage").getBoundingClientRect();
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    padB = (W < 520 ? 82 : 76); padT = 40;
    // the zoom: while aiming, the camera pulls back to show the plane and the window together when it can (a phone held
    // upright between 380 and 600 units across; wider screens always see at least VIEW.W)
    const tall = W / H < 0.8, kh = (H - padB * 0.45) / VIEW.H;
    S.kmax = Math.min(W / (tall ? 380 : VIEW.W), kh); S.kmin = Math.min(S.kmax, tall ? W / 600 : S.kmax);
    setZoom(S.kmax);
    if (S.L) placeCam(true);
  }
  addEventListener("resize", fit);

  // ---------- loading a delivery ----------
  function load(id, opt = {}) {
    if (cancelRun) cancelRun();   // leaving mid-celebration: drop it quietly
    document.body.classList.remove("showing");
    const e = byId(id) || all[0];
    S.e = e; S.L = P.build(e.d); S.L.look = e.n.look;
    S.throws = 0; S.spot = e.d.start.slice(); S.fl = null; S.trail = []; S.ghost = []; S.fx = []; S.after = null; S.show = null;
    S.win = { pop: 0, lit: 0, done: false };
    S.plane = opt.plane || e.d.fav;
    if (opt.resume && save.cur && save.cur.id === e.d.id) { S.throws = save.cur.throws || 0; if (save.cur.spot) S.spot = save.cur.spot.slice(); if (save.cur.plane) S.plane = save.cur.plane; }
    save.cur = { id: e.d.id, throws: S.throws, spot: S.spot, plane: S.plane }; store();
    S.phase = "aim"; $("loopChip").hidden = true;
    hideCards();
    planesUi(); hud();
    placeCam(true);
    if (!opt.noIntro && !reduce) startIntro(); else say("Pull back anywhere and let go", 2.6);
  }
  function saveCur() { save.cur = { id: S.e.d.id, throws: S.throws, spot: S.spot, plane: S.plane }; store(); }

  // ---------- the camera ----------
  function setZoom(k) { S.k = k; S.cam.w = W / k; S.cam.h = H / k; }
  function zoomFor(x) { const w = S.L.d.win, span = Math.abs(w.x + w.w / 2 - x) + 300; return Math.max(S.kmin, Math.min(S.kmax, W / span)); }
  function camFor(x, y, k = S.k) {
    const c = { w: W / k, h: H / k }, L = S.L, minX = -140, maxX = Math.max(minX, L.W + 70 - c.w);
    let cxp = x - c.w * 0.24;
    const w = L.d.win;
    if (w.x + w.w + 80 - cxp <= c.w && w.x + w.w + 80 > x) cxp = Math.max(cxp, Math.min(x - 60, w.x + w.w + 80 - c.w));   // keep the window in view too, when it fits
    cxp = Math.max(minX, Math.min(maxX, cxp));
    if (L.W + 210 < c.w) cxp = (L.W - c.w) / 2;
    const bottom = -padB / k - 18;
    let cyp = bottom; const top = Math.max(y, w.y + w.h) + 70;
    if (top > cyp + c.h - padT / k) cyp = Math.min(top - c.h + padT / k, y - (padB / k) - 40);
    return [cxp, Math.max(bottom, cyp)];
  }
  function placeCam(now) {
    S.kT = zoomFor(S.spot[0]);
    const [x, y] = camFor(S.spot[0], S.spot[1], S.kT);
    if (now) { setZoom(S.kT); S.cam.x = x; S.cam.y = y; }
    S.camT = [x, y];
  }
  function startIntro() {
    const w = S.L.d.win, c = S.cam;
    const from = [Math.max(-140, Math.min(S.L.W + 70 - c.w, w.x + w.w / 2 - c.w * 0.6)), S.cam.y];
    const to = camFor(S.spot[0], S.spot[1], S.kT);
    if (Math.abs(from[0] - to[0]) < 40) { say("Pull back anywhere and let go", 2.6); return; }
    S.intro = { t: 0, from, to };
    S.cam.x = from[0];
    S.phase = "intro";
    say(`${S.e.d.name}: a letter for ${friendName(S.e.d.friend)}`, 2.2);
  }
  const NAMES = { rosie: "Rosie", skunky: "Skunky", daisy: "Daisy", capy: "Capy", pepper: "Pepper", luigi: "Luigi", jingles: "Jingles", pip: "Pip", tumble: "Tumble",
    leelee: "Leelee", cheese: "Cheese", mabel: "Mabel", camel: "Camel", snowball: "Pudding", lenteja: "Lenteja", baba: "Baba", snowpig: "Snowball", hazel: "Hazel" };
  const friendName = (id) => NAMES[id] || id;

  // ---------- the HUD ----------
  const star = (on) => (window.HOUSE_ICONS ? HOUSE_ICONS.svg(on ? "star" : "star-empty") : "");
  function hud() {
    const e = S.e, d = e.d;
    $("where").textContent = `${e.n.name} ${e.di + 1} · ${d.name}`;
    $("throws").textContent = `Throws ${S.throws} · Par ${d.par}`;
    const b = save.best[d.id], st = starsFor(d, b);
    $("best").innerHTML = b == null ? "" : [0, 1, 2].map((i) => star(i < st)).join("");
    $("best").setAttribute("aria-label", b == null ? "" : `Best: ${b} throws, ${st} stars`);
    const busy = S.phase === "fly";
    $("restartBtn").disabled = busy; $("mapBtn").disabled = busy;
  }
  function planesUi() {
    const box = $("planes"), d = S.e.d;
    box.innerHTML = PLANES.map(([k, name]) => `<button class="pl" role="radio" data-k="${k}" aria-checked="${S.plane === k}">${ART.planeSvg(k, 46)}<span>${name}</span>` +
      (d.fav === k ? `<span class="tip" title="Suits this delivery">${HOUSE_ICONS.svg("sparkle")}</span>` : "") + `</button>`).join("");
    box.querySelectorAll(".pl").forEach((b) => b.addEventListener("click", () => {
      if (S.phase === "fly" || S.phase === "deliver") return;
      S.plane = b.dataset.k; save.plane = S.plane; saveCur(); SND.pick();
      box.querySelectorAll(".pl").forEach((x) => x.setAttribute("aria-checked", x === b));
      S.ghost = [];
    }));
    flyUi();
  }
  function flyUi() {
    const fly = S.phase === "fly";
    $("planes").querySelectorAll(".pl").forEach((b) => { b.disabled = fly; });
    hud();
  }
  let sayT = null;
  function say(msg, secs = 2.2) { $("say").textContent = msg; clearTimeout(sayT); if (secs) sayT = setTimeout(() => { $("say").textContent = ""; }, secs * 1000); }

  // ---------- aiming: pull back from anywhere, let go to throw ----------
  const maxPx = () => AIM.MAX_PX * Math.max(0.85, Math.min(1.25, Math.min(W, H) / 390));
  const blocked = () => $("help").open || !$("deliv").hidden || !$("win").hidden || !$("map").hidden;
  const hold = HOUSE_KIT.hold({ end: (cancelled) => { const a = S.aim; S.aim = null; if (!a) return; if (cancelled || a.power <= 0) { if (!cancelled) say("No throw. Pull back further", 1.6); return; } fling(a); } });
  function onDown(e) {
    if (blocked() || e.target.closest("button, a, dialog, .card")) return;
    if (S.phase === "intro") { endIntro(); return; }
    if (S.phase === "fly" && S.fl && S.fl.loops > 0 && P.startLoop(S.fl)) { SND.loop(); $("loopChip").hidden = true; e.preventDefault(); return; }
    if (S.phase !== "aim") return;
    if (!hold.start(e)) { S.aim = null; return; }   // a real second finger: let the aim go
    S.aim = { id: e.pointerId, sx: e.clientX, sy: e.clientY, power: 0, ang: 0, tick: 0 };
    e.preventDefault();
  }
  function onMove(e) {
    const a = S.aim; if (!a || e.pointerId !== a.id) return;
    const dx = a.sx - e.clientX, dy = e.clientY - a.sy, d = Math.hypot(dx, dy);   // dy flipped: the world's y is up
    if (d < AIM.DEAD_PX) { a.power = 0; a.tick = 0; return; }
    a.ang = Math.atan2(dy, dx);
    a.power = Math.min(1, (d - AIM.DEAD_PX) / (maxPx() - AIM.DEAD_PX));
    a.pv = preview(a);
    const tick = Math.min(4, Math.floor(a.power * 4 + 0.001));
    if (tick > a.tick) { SND.buzz("select"); SND.tick(tick); }
    a.tick = tick;
  }
  function onUp(e) {
    const a = S.aim; if (!a || e.pointerId !== a.id) return;
    hold.clear(); S.aim = null;
    if (a.power <= 0) { say("No throw. Pull back further", 1.6); return; }
    fling(a);
  }
  cv.addEventListener("pointerdown", onDown, { passive: false });
  $("stage").addEventListener("pointerdown", (e) => { if (e.target !== cv) onDown(e); }, { passive: false });
  addEventListener("pointermove", onMove);
  addEventListener("pointerup", onUp);
  addEventListener("pointercancel", (e) => { if (S.aim && e.pointerId === S.aim.id) { hold.cancel(); S.aim = null; } });
  addEventListener("keydown", (e) => {
    if (e.key === " " && S.phase === "fly" && S.fl && S.fl.loops > 0 && P.startLoop(S.fl)) { SND.loop(); $("loopChip").hidden = true; e.preventDefault(); }
  });

  // the first two deliveries of each neighbourhood show a faint dotted start of the path while aiming: just the first
  // stretch of the flight, and never past a wind ribbon, a hoop or anything it would hit (those stay a surprise)
  const PREVIEW = { T: 1.4, LEN: 190, FIRST: 2 };   // LEN: how far it shows past the aim arrow's head
  const arrowTip = (a) => 30 + 34 + a.power * 96 + 14;   // drawAim's arrow, head included
  function preview(a) {
    if (!S.e || S.e.di >= PREVIEW.FIRST || a.power <= 0) return null;
    const f = P.throwPlane(S.plane, S.spot[0], S.spot[1], a.ang, a.power), pts = [[f.x, f.y]], ev = [];
    let len = 0;
    for (let i = 0; i < PREVIEW.T / P.DT; i++) {
      const ox = f.x, oy = f.y;
      P.step(f, S.L, ev);
      if (f.mode !== "fly" || f.ribbon >= 0 || f.hoops.length) break;
      len += Math.hypot(f.x - ox, f.y - oy); if (len > arrowTip(a) + PREVIEW.LEN) break;
      if (i % 3 === 0) pts.push([f.x, f.y]);
    }
    return pts;
  }
  function drawPreview(path, a) {
    if (!path || path.length < 2) return;
    const tip = arrowTip(a) + 24;   // it carries on a little past the arrow's head (a gap keeps the two apart), fading out
    let acc = 0, run = 0;
    for (let i = 1; i < path.length; i++) {
      const [ax, ay] = path[i - 1], [bx, by] = path[i], d = Math.hypot(bx - ax, by - ay);
      run += d; acc += d; if (run < tip || acc < 16) continue; acc = 0;
      cx.fillStyle = `rgba(122,78,50,${(0.42 * (1 - (run - tip) / PREVIEW.LEN)).toFixed(3)})`;
      cx.beginPath(); cx.arc(bx, by, 2.2, 0, Math.PI * 2); cx.fill();
    }
  }
  function fling(a) {
    S.fl = P.throwPlane(S.plane, S.spot[0], S.spot[1], a.ang, a.power);
    S.acc = 0; S.prev = null; S.drawA = null;
    S.from = S.spot.slice(); S.throws++; S.phase = "fly"; S.trail = [[S.spot[0], S.spot[1]]]; S.ghost = []; S.ribbonIn = -1;
    saveCur(); SND.fling(a.power); say("");
    $("loopChip").hidden = !(S.fl.loops > 0);
    if (S.fl.loops > 0 && !save.loopTip) { save.loopTip = 1; store(); say("Tap anywhere while it flies to loop the loop!", 3.2); }   // the first Looper throw only
    flyUi();
  }

  // ---------- the flight ----------
  function afterFlight(kind) {
    const f = S.fl;
    S.ghost = S.trail.slice();
    if (kind === "rest") {
      S.spot = f.rest.slice(); S.phase = "aim"; S.fl = null; $("loopChip").hidden = true;
      saveCur(); placeCam(false); flyUi();
      say(f.surf && f.surf.slope ? "Caught in the gutter. Throw again from here" : f.surf && f.surf.ground ? "Landed. Throw again from here" : "It stayed put. Throw again from here", 2.4);
    } else {   // a splash or out of the neighbourhood: the letter comes back to where it was thrown from
      S.after = { t: 0, kind };
      $("loopChip").hidden = true;
    }
  }
  function backToSpot() {
    S.after = null; S.fl = null; S.phase = "aim"; placeCam(false); flyUi(); SND.back();
    say("The letter floated back. Try again", 2.2);
    S.fx.push({ k: "pop", x: S.spot[0], y: S.spot[1], t: 0 });
  }
  // fixed physics steps whatever the screen's frame rate: the time left over carries to the next frame, and the plane is
  // drawn between its last two steps (so 60, 90, 120 and 144 Hz screens all fly the same, smoothly)
  function stepFlight(dt) {
    const f = S.fl; if (!f) return;
    S.acc = Math.min(S.acc + dt, P.DT * 16);
    const ev = [];
    while (S.acc >= P.DT) {
      S.acc -= P.DT;
      S.prev = { x: f.x, y: f.y, nose: f.nose };
      P.step(f, S.L, ev);
      if (f.mode === "in" || f.mode === "rest" || f.mode === "out" || f.mode === "splash") break;
    }
    const last = S.trail[S.trail.length - 1];
    if (!last || Math.hypot(f.x - last[0], f.y - last[1]) > 9) S.trail.push([f.x, f.y]);
    if (f.ribbon !== S.ribbonIn) { if (f.ribbon >= 0) SND.wind(); S.ribbonIn = f.ribbon; }
    for (const e of ev) {
      if (e === "hoop") { SND.hoop(); burst(f.x, f.y, "#ffe08a", 10); }
      else if (e === "bonk") { SND.bonk(); burst(f.x, f.y, "#fffaf3", 6); }
      else if (e === "land" || e === "roof") SND.land();
      else if (e === "splash") { SND.splash(); S.fx.push({ k: "splash", x: f.x, y: 0, t: 0 }); }
      else if (e === "in") delivered();
      else if (e === "rest") afterFlight("rest");
      else if (e === "out") afterFlight("out");
      else if (e === "loop-end") burst(f.x, f.y, "#ffd6df", 6);
    }
    if (f.mode === "splash" && !S.after) afterFlight("splash");
    if (f.mode === "fly" && f.loops <= 0) $("loopChip").hidden = true;
  }
  function burst(x, y, col, n) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = 40 + Math.random() * 90; S.fx.push({ k: "bit", x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, col, t: 0, r: Math.random() * 6 }); } }

  // ---------- delivered! ----------
  let showStop = null;
  function delivered() {
    const d = S.e.d, first = save.best[d.id] == null;
    const prevBest = save.best[d.id];
    if (prevBest == null || S.throws < prevBest) save.best[d.id] = S.throws;
    save.cur = null; store();
    const w = S.L.d.win;
    S.camT = [Math.max(-140, Math.min(Math.max(-140, S.L.W + 70 - S.cam.w), w.x + w.w / 2 - S.cam.w * 0.55)), S.cam.y];
    S.phase = "deliver"; S.win.done = true; $("loopChip").hidden = true; flyUi();
    SND.delivered();
    const stars = starsFor(d, S.throws);
    const hoodDone = S.e.n.deliveries.every((x) => save.best[x.id] != null);
    const bigShow = hoodDone && !save.shows[S.e.n.id];
    S.dv = { t: 0, stars, first, prevBest, bigShow };
    runSkippable(2.6, () => {
      S.dv = null; S.win.pop = 0; S.win.lit = 1;
      if (bigShow) { save.shows[S.e.n.id] = 1; store(); startShow(); } else deliveryCard(stars, prevBest);
    });
  }
  // a show with the house skip: nothing for GRACE ms, then "Tap to skip" and a tap (or Enter, Space, Escape) skips it
  let skipper = null, cancelRun = null;
  function runSkippable(secs, done) {
    const t0 = performance.now();
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; chip.hidden = true; document.body.appendChild(chip);
    const chipT = setTimeout(() => { chip.hidden = false; }, GRACE);
    let over = false;
    const end = (skipped, cancel) => {
      if (over) return; over = true;
      clearTimeout(chipT); clearTimeout(tm); chip.remove();
      removeEventListener("pointerdown", onTap, true); removeEventListener("keydown", onTap, true);
      skipper = null; cancelRun = null; if ((skipped || cancel) && showStop) showStop();
      if (cancel) { showStop = null; return; }
      done(skipped);
    };
    cancelRun = () => end(false, true);
    const onTap = (e) => {
      if (e.type === "keydown" && !["Enter", " ", "Escape"].includes(e.key)) return;
      if (e.target && e.target.closest && e.target.closest(".hf")) return;   // the header still works
      if (e.type === "keydown") e.preventDefault();
      e.stopPropagation();
      if (performance.now() - t0 < GRACE) return;
      eatClick = performance.now();
      end(true);
    };
    addEventListener("pointerdown", onTap, true); addEventListener("keydown", onTap, true);
    const tm = setTimeout(() => end(false), secs * 1000);
    skipper = () => end(true);
  }
  let eatClick = 0, cardAt = 0;
  addEventListener("click", (e) => { if (performance.now() - eatClick < 450) { e.stopPropagation(); e.preventDefault(); } }, true);

  // the friend at the window with the letter in their paws, the stars above (the delivery card's picture)
  function friendCardSvg(id, stars) {
    const fsvg = (window.PPP_FRIENDS || {})[id];
    const env = envelopeSvg(stars).replace('<svg viewBox="0 0 150 104" aria-hidden="true">', "").replace(/<\/svg>$/, "");
    if (!fsvg) return envelopeSvg(stars);
    const href = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(fsvg);
    return `<svg viewBox="0 0 190 122" aria-hidden="true"><image href="${href}" x="4" y="20" width="82" height="99"/>` +
      `<g transform="translate(62 26) scale(0.84)">${env}</g></svg>`;
  }
  function envelopeSvg(stars) {
    const st = [0, 1, 2].map((i) => `<g transform="translate(${44 + i * 31} ${i === 1 ? 6 : 14}) scale(${i === 1 ? 1.25 : 1.05})">${HOUSE_ICONS.svg(i < stars ? "star" : "star-empty").replace("<svg", '<svg width="26" height="26" x="-13" y="-13"')}</g>`).join("");
    return `<svg viewBox="0 0 150 104" aria-hidden="true"><g transform="translate(25 34)"><rect x="0" y="0" width="100" height="64" rx="7" fill="#fffaf3" stroke="#7a4e32" stroke-width="3.2"/>` +
      `<path d="M3 4 L50 38 L97 4" fill="none" stroke="#7a4e32" stroke-width="3.2" stroke-linejoin="round"/><rect x="72" y="40" width="18" height="16" rx="2" fill="#ff8fa8" stroke="#7a4e32" stroke-width="2.4"/>` +
      `<circle cx="50" cy="38" r="6" fill="#e0574b" stroke="#7a4e32" stroke-width="2.4"/></g>${st}</svg>`;
  }
  function deliveryCard(stars, prevBest) {
    const d = S.e.d, last = S.e.di === S.e.n.deliveries.length - 1;
    $("dPic").innerHTML = friendCardSvg(d.friend, stars);
    $("dTitle").textContent = "Delivered!";
    $("dInfo").textContent = `${S.throws} ${S.throws === 1 ? "throw" : "throws"} · par ${d.par}` + (S.throws === 1 && d.par > 1 ? " · straight in!" : S.throws < d.par ? " · under par!" : "");
    const b = save.best[d.id];
    $("dBest").textContent = prevBest != null && S.throws < prevBest ? `A new best! (was ${prevBest})` : `Best: ${b} ${b === 1 ? "throw" : "throws"}`;
    $("dNext").textContent = last ? (nextHood() ? "Next neighbourhood" : "Neighbourhoods") : "Next delivery";
    $("deliv").hidden = false; cardAt = performance.now();
    S.phase = "card"; hud();
    for (let i = 0; i < stars; i++) setTimeout(() => SND.star(i), 250 + i * 260);
  }
  const nextHood = () => LV[S.e.ni + 1] || null;
  function goNext() {
    const e = S.e, nd = e.n.deliveries[e.di + 1];
    if (nd) return load(nd.id);
    const nh = nextHood();
    if (nh) return load(nh.deliveries[0].id);
    openMap();
  }
  function hideCards() { $("deliv").hidden = true; $("win").hidden = true; $("nextBtn").hidden = true; $("restartBtn").hidden = false; }
  // a tap around a card closes it, like Admire it: the finished scene stays in view, with Next in the toolbar
  function admire() { $("deliv").hidden = true; $("win").hidden = true; $("nextBtn").hidden = false; $("restartBtn").hidden = true; S.phase = "admire"; hud(); }
  $("deliv").addEventListener("click", (e) => { if (e.target.id === "deliv" && performance.now() - cardAt > 400) admire(); });
  $("win").addEventListener("click", (e) => { if (e.target.id === "win" && performance.now() - cardAt > 400) admire(); });
  $("dAgain").addEventListener("click", () => load(S.e.d.id, { noIntro: true, plane: S.plane }));
  $("dNext").addEventListener("click", goNext);
  $("admireBtn").addEventListener("click", admire);
  $("wNext").addEventListener("click", () => { const nh = nextHood(); if (nh) load(nh.deliveries[0].id); else openMap(); });
  $("nextBtn").addEventListener("click", () => { if (S.show && S.show.over) { S.show = null; const nh = nextHood(); if (nh) load(nh.deliveries[0].id); else openMap(); } else goNext(); });
  $("restartBtn").addEventListener("click", () => { if (S.phase === "fly") return; SND.soft(); load(S.e.d.id, { noIntro: true, plane: S.plane }); });

  // ---------- the neighbourhood show (show.js draws it) ----------
  function startShow() {
    S.phase = "show"; document.body.classList.add("showing");   // the street's HUD steps aside for the show
    S.show = PPP_SHOW.start(S.e.n, save, { reduce });
    let h = null;
    try { const c = SND.ctx(); if (c && SND.out()) h = WinFX.play(c, SND.out(), (v) => PPP_WINSOUND(v, S.show.plan), 0.9); } catch (e) { h = null; }
    S.show.haptics.forEach(([at, kind]) => SND.buzz(kind, at));
    showStop = () => { if (h) h.stop(); if (S.show) S.show.skip(); };
    runSkippable(S.show.len, () => { showStop = null; if (S.show) S.show.skip(); winCard(); });
  }
  function winCard() {
    const n = S.e.n, st = hoodStars(n), tot = n.deliveries.reduce((a, d) => a + (save.best[d.id] || 0), 0), par = n.deliveries.reduce((a, d) => a + d.par, 0);
    $("wPic").innerHTML = PPP_SHOW.stampSvg(n);
    $("wTitle").textContent = `${n.name}: all delivered!`;
    $("wInfo").textContent = `${st} of ${n.deliveries.length * 3} stars`;
    $("wBest").textContent = `Fewest throws: ${tot} (par ${par})`;
    $("wNext").textContent = nextHood() ? "Next neighbourhood" : "Neighbourhoods";
    $("win").hidden = false; cardAt = performance.now(); S.phase = "wincard";
    if (S.show) S.show.over = true;
  }

  // ---------- the map ----------
  function openMap() {
    const box = $("hoods");
    box.innerHTML = LV.map((n) => `<div class="hood" style="background:${ART.LOOKS[n.look].sky}"><span class="count">${star(true)}${hoodStars(n)}/${n.deliveries.length * 3}</span><b>${n.name}</b><small>${n.tag}</small>` +
      `<div class="envs">${n.deliveries.map((d, i) => { const st = starsFor(d, save.best[d.id]); return `<button class="env${S.e && S.e.d.id === d.id ? " here" : ""}" data-id="${d.id}" aria-label="${n.name} ${i + 1}: ${d.name}${save.best[d.id] != null ? `, ${st} stars` : ""}">${i + 1}<span class="st">${save.best[d.id] != null ? [0, 1, 2].map((j) => star(j < st)).join("") : ""}</span></button>`; }).join("")}</div>` +
      (save.shows[n.id] ? `<button class="btn" data-show="${n.id}" style="margin-top:8px;min-height:38px;font-size:14.5px">Watch the show</button>` : "") + `</div>`).join("");
    box.querySelectorAll(".env").forEach((b) => b.addEventListener("click", () => { $("map").hidden = true; load(b.dataset.id); }));
    box.querySelectorAll("[data-show]").forEach((b) => b.addEventListener("click", () => {
      $("map").hidden = true; const n = LV.find((x) => x.id === b.dataset.show); load(n.deliveries[n.deliveries.length - 1].id, { noIntro: true }); startShow();
    }));
    $("map").hidden = false;
  }
  $("mapBtn").addEventListener("click", () => { if (S.phase === "fly") return; openMap(); });
  $("mClose").addEventListener("click", () => { $("map").hidden = true; });
  $("map").addEventListener("click", (e) => { if (e.target.id === "map") $("map").hidden = true; });

  // ---------- How to play ----------
  function howto() {
    const fig = (svg, txt) => `<figure>${svg}<figcaption>${txt}</figcaption></figure>`;
    const sky = (inner) => `<svg viewBox="0 0 100 70" aria-hidden="true">${inner}</svg>`;
    const pl = (x, y, r, k) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(0.55)">${ART.planeSvg(k).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g>`;
    const s1 = sky(`<rect x="0" y="56" width="100" height="14" fill="#d9c4a3"/><path d="M0 56 H100" stroke="#7a4e32" stroke-width="2"/>${pl(30, 40, -14, "dart")}` +
      `<path d="M30 40 L68 52" stroke="#7a4e32" stroke-width="2" stroke-dasharray="3 3"/><circle class="hpull" cx="68" cy="52" r="6" fill="#ffd6df" stroke="#7a4e32" stroke-width="2"/>` +
      `<path d="M38 32 L56 24" stroke="#e8836b" stroke-width="3" stroke-linecap="round"/><path d="M50 21 L57 24 L52 30" fill="none" stroke="#e8836b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`);
    const s2 = sky(`<g fill="none" stroke="#fffaf3" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="7 7"><path d="M6 50 C30 40 50 30 92 26"/><path d="M6 58 C30 48 50 38 92 34"/></g>` +
      `<ellipse cx="62" cy="30" rx="5" ry="14" fill="none" stroke="#7a4e32" stroke-width="5"/><ellipse cx="62" cy="30" rx="5" ry="14" fill="none" stroke="#f6c65b" stroke-width="2.6"/>${pl(42, 38, -16, "glider")}`);
    const s3 = sky(`<rect x="58" y="14" width="42" height="56" fill="#cfe5c4" stroke="#7a4e32" stroke-width="2.4"/><rect x="62" y="28" width="22" height="22" fill="#f3cf86" stroke="#7a4e32" stroke-width="2.4"/>` +
      `<circle cx="73" cy="40" r="7" fill="#c9c3d3" stroke="#7a4e32" stroke-width="1.8"/><circle cx="70.5" cy="39" r="1.3" fill="#5a4636"/><circle cx="75.5" cy="39" r="1.3" fill="#5a4636"/>${pl(40, 34, 6, "looper")}`);
    $("howto").innerHTML = fig(s1, "Pull back anywhere, let go to throw") + fig(s2, "Ride the wind, fly through hoops") + fig(s3, "Into the open window!");
    $("planesHelp").innerHTML = [
      ["dart", "<b>Dart</b>: fast and straight. The wind hardly moves it."],
      ["glider", "<b>Glider</b>: floats a long way and rides the wind. Throw it gently."],
      ["looper", "<b>Looper</b>: tap while it flies to loop the loop, up and over."],
    ].map(([k, t]) => `<li>${ART.planeSvg(k, 44)}<span>${t}</span></li>`).join("");
  }
  function openHelp() { $("help").showModal(); $("help").scrollTop = 0; }
  $("helpBtn").addEventListener("click", openHelp);
  $("help").addEventListener("click", () => $("help").close());   // a tap anywhere closes it

  // ---------- sound button ----------
  function soundUi() { const b = $("soundBtn"); b.setAttribute("aria-pressed", SND.on); b.setAttribute("aria-label", SND.on ? "Sound on" : "Sound off"); }
  $("soundBtn").addEventListener("click", () => { SND.set(!SND.on); soundUi(); if (SND.on) SND.tap(); });
  HOUSE_KIT.tapSound && HOUSE_KIT.tapSound(() => SND.tap());

  // the title plate's little plane, gliding
  $("orn").innerHTML = `<svg viewBox="-28 -25 56 38"><g class="glide">${ART.planeSvg("dart").replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g></svg>`;

  // ---------- drawing ----------
  function worldT() { const k = S.k * dpr; cx.setTransform(k, 0, 0, -k, -S.cam.x * k, (S.cam.y + S.cam.h) * k); }
  function draw() {
    const L = S.L, t = S.t;
    if (S.phase === "show" || S.phase === "wincard" || (S.phase === "admire" && S.show)) { PPP_SHOW.draw(cx, W, H, dpr, S.show); return; }
    worldT();
    ART.back(cx, L, S.cam, t);
    // the wind under everything that is solid
    L.ribbons.forEach((R, i) => ART.ribbon(cx, R, t, S.fl && S.fl.ribbon === i));
    const w = L.d.win, ws = { t, pop: S.dv ? Math.min(1, S.dv.t / 0.7) : 0, lit: S.win.lit || (S.dv && S.dv.t > 0.25 ? 1 : 0), done: S.win.done };
    // the friend sits inside the window, so the window's back and the friend are drawn before the house is cut open
    (L.d.deco || []).forEach((o) => { if (o.k !== "far" && o.k !== "wheel") ART.deco(cx, o, L.look, t); });
    L.d.solids.forEach((s) => ART.solid(cx, s, L.look, w, t));
    ART.windowBack(cx, w, ws);
    ART.windowFriend(cx, w, L.d.friend, ws);
    ART.windowFront(cx, w, L.look, ws);
    if (S.dv) drawHandoff(w);
    ART.ground(cx, L, S.cam);
    L.hoops.forEach((o, i) => ART.hoop(cx, o, "back", S.fl && S.fl.hoops.includes(i), t));
    // the last flight, faint, and this one's trail
    dots(S.ghost, "rgba(122,78,50,0.22)", 5);
    if (S.fl) dots(S.trail, "rgba(255,250,243,0.85)", 4);
    drawPlane();
    L.hoops.forEach((o, i) => ART.hoop(cx, o, "front", S.fl && S.fl.hoops.includes(i), t));
    drawFx();
    if (S.aim && S.aim.power > 0) { drawPreview(S.aim.pv, S.aim); drawAim(); }
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    edgeMarker(w);
  }
  function dots(path, col, gap) {
    if (path.length < 2) return;
    cx.fillStyle = col;
    let acc = 0;
    for (let i = 1; i < path.length; i++) {
      const [ax, ay] = path[i - 1], [bx, by] = path[i], d = Math.hypot(bx - ax, by - ay);
      acc += d; if (acc < 14) continue; acc = 0;
      cx.beginPath(); cx.arc(bx, by, gap * 0.5, 0, Math.PI * 2); cx.fill();
    }
  }
  function drawPlane() {
    const f = S.fl;
    if (S.phase === "deliver" || S.phase === "card" || S.phase === "admire") return;
    let x, y, a, face, kind = S.plane, alpha = 1, flap = 0;
    if (f && f.mode !== "rest") {
      x = f.x; y = f.y; face = f.face; kind = f.kind;
      let nose = f.nose;
      if (S.prev && (f.mode === "fly" || f.mode === "loop")) {   // between the last two physics steps
        const k = Math.max(0, Math.min(1, S.acc / P.DT)), pv = S.prev;
        x = pv.x + (f.x - pv.x) * k; y = pv.y + (f.y - pv.y) * k; nose = pv.nose + P.wrap(f.nose - pv.nose) * k;
      }
      a = face > 0 ? nose : Math.PI - nose;   // the nose eases after the path (physics.js), so it never snaps round
      if (f.mode === "flutter") a = (face > 0 ? 0 : Math.PI) + Math.sin(f.t2 * 7) * 0.45 - 0.2 * face;
      if (f.mode === "slide") a = Math.atan2(f.surf.ty, f.surf.tx) + (f.surf.tx < 0 ? Math.PI : 0);
      if (f.mode === "loop") flap = 1;
      if (f.mode === "splash") { alpha = Math.max(0, 1 - f.t2 * 1.6); y = -4 - f.t2 * 18; }
      // a bonk, a landing or a flutter turns the plane quickly but smoothly too, never in one frame
      if (f.mode === "fly" || f.mode === "loop" || S.drawA == null || reduce) S.drawA = a;
      else { S.drawA += P.wrap(a - S.drawA) * Math.min(1, S.dtFrame * 16); a = S.drawA; }
      if (S.after) alpha = Math.max(0, 1 - S.after.t * 2);
    } else {
      x = S.spot[0]; y = S.spot[1] - 2;
      const tw = S.L.d.win; face = tw.x + tw.w / 2 >= x ? 1 : -1;
      a = face > 0 ? 0 : Math.PI;
      if (S.aim && S.aim.power > 0) { a = S.aim.ang; face = Math.cos(a) < -0.01 ? -1 : 1; }
    }
    cx.save(); cx.globalAlpha = alpha; cx.translate(x, y); cx.rotate(a);
    if (face < 0) cx.scale(1, -1);   // a plane flying left is drawn mirrored top to bottom (it rotated half a turn), so its top stays up
    ART.plane(cx, kind, 60, flap);
    cx.restore();
  }
  function drawAim() {
    const a = S.aim, [x, y] = S.spot, len = 34 + a.power * 96, ux = Math.cos(a.ang), uy = Math.sin(a.ang);
    const col = a.power < 0.4 ? "#ffd166" : a.power < 0.75 ? "#f2a24b" : "#e8836b";
    cx.save(); cx.lineCap = "round"; cx.lineJoin = "round";
    const sx = x + ux * 30, sy = y + uy * 30, ex = x + ux * (30 + len), ey = y + uy * (30 + len);
    cx.setLineDash([2, 12]); cx.lineWidth = 6; cx.strokeStyle = "#7a4e32"; cx.beginPath(); cx.moveTo(sx, sy); cx.lineTo(ex, ey); cx.stroke();
    cx.setLineDash([]);
    const hx = ex + ux * 14, hy = ey + uy * 14, nx = -uy * 11, ny = ux * 11;
    ART.poly(cx, [[hx, hy], [ex + nx, ey + ny], [ex - nx, ey - ny]], col, 3);
    // four power steps along the arrow
    for (let i = 1; i <= 4; i++) { const k = 30 + (34 + i * 24) * 0.98; if (a.power * 4 + 0.001 < i) continue; ART.circ(cx, x + ux * k, y + uy * k, 5, col, 2.2); }
    cx.restore();
  }
  function drawHandoff(w) {
    // the letter (the plane, unfolded) lands in the friend's paws and the lamp comes on; paper hearts float up
    const k = Math.min(1, S.dv.t / 0.6);
    const ex = w.x + w.w / 2 + 10, ey = w.y + 10 + Math.sin(k * Math.PI) * 14;
    if (w.side !== "T" || true) { ART.rr(cx, ex - 10, ey - 7, 20, 14, 2, "#fffaf3", 2.4); ART.line(cx, [[ex - 9, ey + 6], [ex, ey - 1], [ex + 9, ey + 6]], "#7a4e32", 1.8); ART.circ(cx, ex, ey - 1, 2.2, "#e0574b", 0); }
    for (let i = 0; i < 4; i++) {
      const tt = S.dv.t - 0.3 - i * 0.28; if (tt < 0) continue;
      const hx = w.x + w.w / 2 + Math.sin(tt * 3 + i * 2) * 14 + (i - 1.5) * 10, hy = w.y + w.h + 10 + tt * 70;
      cx.save(); cx.globalAlpha = Math.max(0, 1 - tt / 1.6); cx.translate(hx, hy); cx.scale(1, -1);
      const im = heartImg(); if (im.complete) cx.drawImage(im, -9, -9, 18, 18);
      cx.restore();
    }
  }
  let _heart = null;
  const heartImg = () => { if (!_heart) { _heart = new Image(); _heart.src = HOUSE_ICONS.url("heart", 64); } return _heart; };
  function drawFx() {
    for (const p of S.fx) {
      if (p.k === "bit") {
        cx.save(); cx.globalAlpha = Math.max(0, 1 - p.t / 0.7); cx.translate(p.x, p.y); cx.rotate(p.r + p.t * 6);
        ART.poly(cx, [[-5, -3], [5, -3], [0, 5]], p.col, 1.6); cx.restore();
      } else if (p.k === "splash") {
        cx.save(); cx.globalAlpha = Math.max(0, 1 - p.t / 1.1);
        for (let i = 0; i < 3; i++) { const r = 10 + p.t * 60 - i * 12; if (r <= 0) continue; cx.beginPath(); cx.ellipse(p.x, -6, r, r * 0.25, 0, 0, Math.PI * 2); cx.lineWidth = 2.6; cx.strokeStyle = "#fffaf3"; cx.stroke(); }
        for (let i = 0; i < 5; i++) { const a = 0.5 + i * 0.5, s = 120; const dx = Math.cos(a) * s * p.t * (i % 2 ? 1 : -1), dy = Math.sin(a) * s * p.t - 260 * p.t * p.t; if (dy < -8) continue; ART.circ(cx, p.x + dx, dy, 3.4, "#bfe4ef", 1.4); }
        cx.restore();
      } else if (p.k === "pop") {
        cx.save(); cx.globalAlpha = Math.max(0, 1 - p.t / 0.5); cx.beginPath(); cx.arc(p.x, p.y, 10 + p.t * 50, 0, Math.PI * 2); cx.lineWidth = 3; cx.strokeStyle = "#fffaf3"; cx.stroke(); cx.restore();
      }
    }
  }
  function edgeMarker(w) {
    if (S.phase !== "aim" && S.phase !== "fly") return;
    const wx = (w.x + w.w / 2 - S.cam.x) * S.k, wy = (S.cam.y + S.cam.h - (w.y + w.h / 2)) * S.k;
    const m = 30, inView = wx > 10 && wx < W - 10 && wy > padT && wy < H - padB;
    if (inView) return;
    const px = Math.max(m, Math.min(W - m, wx)), py = Math.max(padT + m, Math.min(H - padB - m, wy)), a = Math.atan2(wy - py, wx - px);
    cx.save(); cx.translate(px, py);
    cx.save(); cx.rotate(a); ART.poly(cx, [[30, 0], [16, -9], [16, 9]], "#e8836b", 2.6); cx.restore();
    ART.circ(cx, 0, 0, 17, "#fffaf3", 2.6);
    ART.rr(cx, -10, -7, 20, 14, 2, "#fffaf3", 2.2); ART.line(cx, [[-9, -6], [0, 1], [9, -6]], "#7a4e32", 1.8);
    cx.restore();
  }

  // ---------- the loop ----------
  let lastT = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now; S.dtFrame = dt;
    tick(dt); draw();
    requestAnimationFrame(frame);
  }
  function tick(dt) {
    S.t += dt;
    if (S.frozen) return;   // a posed picture (__ppp.pose) holds still
    if (S.phase === "intro" && S.intro) {
      const it = S.intro; it.t += dt;
      const k = Math.max(0, Math.min(1, (it.t - 0.7) / 1.5)), e = k * k * (3 - 2 * k);
      S.cam.x = it.from[0] + (it.to[0] - it.from[0]) * e; S.cam.y = it.from[1] + (it.to[1] - it.from[1]) * e;
      if (k >= 1) endIntro();
    } else if (S.phase === "fly" && S.fl) {
      stepFlight(dt);
      const f = S.fl;
      if (f && S.phase === "fly") {
        const lead = Math.max(-1, Math.min(1, f.vx / 300)) * S.cam.w * 0.12;
        const tx = Math.max(-140, Math.min(Math.max(-140, S.L.W + 70 - S.cam.w), f.x - S.cam.w * 0.42 + lead));
        const bottom = -padB / S.k - 18, ty = Math.max(bottom, f.y - S.cam.h * 0.62);
        const z = 1 - Math.exp(-dt * 3.2); S.cam.x += (tx - S.cam.x) * z; S.cam.y += (ty - S.cam.y) * z;
      }
    } else if (S.camT) {
      const z = 1 - Math.exp(-dt * 3);
      if (S.kT && Math.abs(S.kT - S.k) > 1e-4) setZoom(S.k + (S.kT - S.k) * z);
      S.cam.x += (S.camT[0] - S.cam.x) * z; S.cam.y += (S.camT[1] - S.cam.y) * z;
    }
    if (S.after) {
      S.after.t += dt; if (S.fl && S.fl.mode === "splash") S.fl.t2 += dt;
      if (S.after.t > 1.0) backToSpot();
    }
    if (S.dv) S.dv.t += dt;
    if (S.show) PPP_SHOW.tick(S.show, dt);
    for (const p of S.fx) { p.t += dt; if (p.k === "bit") { p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= 160 * dt; } }
    S.fx = S.fx.filter((p) => p.t < 1.2);
  }
  function endIntro() { S.intro = null; S.phase = "aim"; placeCam(false); say("Pull back anywhere and let go", 2.4); }

  // ---------- the test switch (the smoke robot and the cover use it; it works on the live site too) ----------
  window.__ppp = {
    S, save, load, byId,
    // throw the delivery's own good shot (found by tools/bench.js)
    demoThrow(id) { if (id) load(id, { noIntro: true }); else if (S.phase === "intro") endIntro(); const d = S.e.d, s = d.demo; if (!s) return false; S.plane = s[0]; planesUi(); fling({ ang: s[1] * Math.PI / 180, power: s[2] }); if (s[3] != null) setTimeout(() => { if (S.fl) P.startLoop(S.fl); }, s[3] * 1000); return true; },
    // the neighbourhood's big show, straight away
    demoWin(nid = "roofs") { const n = LV.find((x) => x.id === nid) || LV[0]; n.deliveries.forEach((d) => { if (save.best[d.id] == null) save.best[d.id] = d.par; }); load(n.deliveries[5].id, { noIntro: true }); startShow(); return true; },
    deliver() { if (S.phase === "intro") endIntro(); S.throws = Math.max(1, S.throws); delivered(); return true; },
    skip() { if (skipper) skipper(); },
    // a frozen mid-flight picture (the cover, the portfolio): the delivery's demo shot stopped at `at` seconds
    pose(id, at = 1.2) { load(id, { noIntro: true }); const d = S.e.d, s = d.demo; S.plane = s[0]; planesUi(); fling({ ang: s[1] * Math.PI / 180, power: s[2] }); const n = Math.round(at / P.DT); for (let i = 0; i < n && S.fl && S.fl.mode === "fly"; i++) { P.step(S.fl, S.L, []); if (i % 6 === 0) S.trail.push([S.fl.x, S.fl.y]); } S.camT = null; const f = S.fl; S.cam.x = Math.max(-140, Math.min(S.L.W + 70 - S.cam.w, f.x - S.cam.w * 0.42)); S.frozen = true; return true; },
  };

  // ---------- start ----------
  howto(); soundUi(); fit();
  const q = new URLSearchParams(location.search);
  const first = !save.help && !q.has("nohelp");
  const startId = q.get("d") || (save.cur && save.cur.id) || all.find((e) => save.best[e.d.id] == null)?.d.id || all[0].d.id;
  load(startId, { resume: true, noIntro: first || q.has("nohelp") });
  if (first) { save.help = 1; store(); openHelp(); }
  requestAnimationFrame(frame);
})();
