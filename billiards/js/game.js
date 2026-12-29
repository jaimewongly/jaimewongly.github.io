/* Pocket Parlour: a cozy billiards table in Pepper's parlour. Clear the table at your own pace, or try the trick shots.
   Physics in physics.js, drawings in art.js, sounds in sound.js, trick shots in levels.js. No fail, no timer: a cue ball
   that drops in just pops back on its spot. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const PHY = window.BL_PHY, A = window.BL_ART, SND = window.SND, LEVELS = window.BL_LEVELS, E8 = window.BL_EIGHT, T = PHY.T;
  const reduced = () => !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const GRACE = 1.2;
  const WINS = window.BL_WINS;   // seconds before a tap may skip a show

  // ---------------- saves ----------------
  const KEY = "billiards.v1";
  let SAVE = {};
  try { const s = JSON.parse(localStorage.getItem(KEY) || "{}"); if (s && typeof s === "object" && !Array.isArray(s)) SAVE = s; } catch (e) { SAVE = {}; }
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(SAVE)); } catch (e) { /* private mode: play on */ } };
  if (typeof SAVE.sound !== "boolean") SAVE.sound = true;
  if (typeof SAVE.music !== "boolean") SAVE.music = true;
  if (SAVE.rack !== 6 && SAVE.rack !== 15) SAVE.rack = 15;
  if (!SAVE.best || typeof SAVE.best !== "object") SAVE.best = {};
  for (const k of Object.keys(SAVE.best)) if (!(Number.isInteger(SAVE.best[k]) && SAVE.best[k] > 0 && SAVE.best[k] < 1e5)) delete SAVE.best[k];
  if (!SAVE.stars || typeof SAVE.stars !== "object") SAVE.stars = {};
  for (const k of Object.keys(SAVE.stars)) if (![1, 2, 3].includes(SAVE.stars[k])) delete SAVE.stars[k];
  if (!(Number.isInteger(SAVE.cleared) && SAVE.cleared >= 0)) SAVE.cleared = 0;
  // 8-ball: who you play most, and how the games went (wins and losses only, no runs or streaks)
  if (!SAVE.eight || typeof SAVE.eight !== "object") SAVE.eight = {};
  if (!E8.FRIENDS.some((f) => f.id === SAVE.eight.pal)) SAVE.eight.pal = E8.FRIENDS[0].id;
  if (SAVE.eight.brk !== "p" && SAVE.eight.brk !== "f") SAVE.eight.brk = "p";
  if (!SAVE.eight.rec || typeof SAVE.eight.rec !== "object") SAVE.eight.rec = {};
  for (const k of Object.keys(SAVE.eight.rec)) {
    const r = SAVE.eight.rec[k];
    if (!E8.FRIENDS.some((f) => f.id === k) || !r || !Number.isInteger(r.w) || !Number.isInteger(r.l) || r.w < 0 || r.l < 0) delete SAVE.eight.rec[k];
  }
  const okCur = (c) => c && typeof c === "object" && (c.mode === "clear" || c.mode === "trick" || c.mode === "eight") && Number.isInteger(c.shots) && c.shots >= 0 && c.shots < 1e5
    && Array.isArray(c.balls) && c.balls.length > 0 && c.balls.length <= 16
    && c.balls.every((b) => Array.isArray(b) && b.length === 3 && Number.isInteger(b[0]) && b[0] >= 0 && b[0] <= 15 && b.slice(1).every(Number.isFinite))
    && c.balls.some((b) => b[0] === 0) && (c.mode === "clear" ? (c.rack === 6 || c.rack === 15)
      : c.mode === "eight" ? (E8.FRIENDS.some((f) => f.id === c.pal) && E8.okState(c.E))
      : (Number.isInteger(c.lvl) && c.lvl >= 0 && c.lvl < LEVELS.length));
  if (!okCur(SAVE.cur)) delete SAVE.cur;
  SND.set(SAVE.sound); SND.music.set(SAVE.music);
  window.HOUSE_KIT && HOUSE_KIT.tapSound(() => SND.tap());

  // ---------------- Pepper, the host ----------------
  // Drawn by the Dress-Up Closet in her saved outfit; her usual look (img/pepper.svg) shows until it loads, or if it can't.
  let VISIT = null;
  function loadVisit() {
    return new Promise((res) => {
      if (window.COZY_VISIT) return res(window.COZY_VISIT);
      const s = document.createElement("script"); s.src = "../dress-up/js/visit.js";
      s.onload = () => (window.COZY_VISIT ? window.COZY_VISIT.ready.then(() => res(window.COZY_VISIT), () => res(null)) : res(null));
      s.onerror = () => res(null);
      document.head.appendChild(s);
    });
  }
  function bakedPepper() { $("pepBig").innerHTML = `<img src="${A.PEPPER_IMG}" alt="">`; }
  function livePepper() {
    if (!VISIT) return;
    try { const full = VISIT.drawFriend("pepper", { viewBox: "-20 -40 240 290" }); if (full) $("pepBig").innerHTML = full; } catch (e) { /* the baked look stays */ }
  }

  // a trick shot's little note, on a plaque at the top of the table; it tucks away once you start aiming
  let noteT = 0;
  function note(text, secs = 0) { const n = $("note"); n.textContent = text || ""; n.classList.toggle("on", !!text); noteFit(); clearTimeout(noteT); if (text && secs) noteT = setTimeout(() => note(""), secs * 1000); }
  // the note sits at the top of the table, unless that would cover balls (the cue ball above all) and the bottom is clearer
  function noteFit() {
    const n = $("note");
    if (!n.classList.contains("on") || !G) { n.classList.remove("low"); return; }
    const h = n.offsetHeight + 14, w = n.offsetWidth, x0 = (V.w - w) / 2 - 8, x1 = (V.w + w) / 2 + 8, R = T.r * V.s;
    const cost = (y0, y1) => G.balls.reduce((k, b) => {
      if (!b.on) return k; const [X, Y] = map(b.x, b.y);
      return X + R > x0 && X - R < x1 && Y + R > y0 && Y - R < y1 ? k + (b.n === 0 ? 5 : 1) : k;
    }, 0);
    const top = cost(0, h + 10), bot = cost(V.h - h - 10, V.h);
    n.classList.toggle("low", bot < top);
  }

  // the 8-ball friends' faces: the closet draws them in their saved outfits; baked looks until then
  const FACE = {};
  E8.FRIENDS.forEach((f) => { FACE[f.id] = `<img src="img/${f.id}-face.svg?v=bl5" alt="">`; });
  async function liveFaces() {
    if (!VISIT) return;
    for (const f of E8.FRIENDS) {
      try {
        let face = VISIT.drawFriend(f.id); if (!face) continue;
        let vb = null;
        try { vb = await VISIT.portrait(f.id, face); } catch (e) { vb = VISIT.faceBox ? VISIT.faceBox(f.id) : null; }
        if (vb) face = face.replace(/viewBox="[^"]*"/, `viewBox="${vb}"`);
        FACE[f.id] = face;
      } catch (e) { /* the baked face stays */ }
    }
    if (G && G.mode === "eight") hud();
    if (!$("palsCard").hidden) palsCard();
  }

  // ---------------- the canvas and the view ----------------
  const stage = $("stage"), cv = $("cv"), cx = cv.getContext("2d"), sh = $("show"), sx = sh.getContext("2d");
  const bg = document.createElement("canvas"), bx = bg.getContext("2d");
  const V = { w: 300, h: 500, dpr: 1, s: 0.5, ox: 0, oy: 0, portrait: true };
  const map = (x, y) => (V.portrait ? [V.ox + y * V.s, V.oy + (T.W - x) * V.s] : [V.ox + x * V.s, V.oy + y * V.s]);
  const unmap = (X, Y) => (V.portrait ? [T.W - (Y - V.oy) / V.s, (X - V.ox) / V.s] : [(X - V.ox) / V.s, (Y - V.oy) / V.s]);
  function tableTransform(c) {
    const d = V.dpr, s = V.s;
    if (V.portrait) c.setTransform(0, -s * d, s * d, 0, V.ox * d, (V.oy + T.W * s) * d);
    else c.setTransform(s * d, 0, 0, s * d, V.ox * d, V.oy * d);
  }
  function layout() {
    const r = stage.getBoundingClientRect();
    V.w = Math.max(200, Math.round(r.width - 6)); V.h = Math.max(200, Math.round(r.height - 6));
    V.dpr = Math.min(3, window.devicePixelRatio || 1);
    V.portrait = V.h > V.w * 1.02;
    const OW = T.W + 2 * A.RW, OH = T.H + 2 * A.RW, pad = 6;
    const across = V.portrait ? OH : OW, down = V.portrait ? OW : OH;
    V.s = Math.min((V.w - 2 * pad) / across, (V.h - 2 * pad) / down, 1.1);
    // a roomy screen (iPad, desktop) leaves a little parlour round the table
    if (Math.min(V.w, V.h) > 560) V.s *= 0.84;
    if (V.portrait) { V.ox = V.w / 2 - (T.H / 2) * V.s; V.oy = V.h / 2 - (T.W / 2) * V.s; }
    else { V.ox = V.w / 2 - (T.W / 2) * V.s; V.oy = V.h / 2 - (T.H / 2) * V.s; }
    for (const c of [cv, sh, bg]) { c.width = Math.round(V.w * V.dpr); c.height = Math.round(V.h * V.dpr); }
    cv.style.width = sh.style.width = V.w + "px"; cv.style.height = sh.style.height = V.h + "px";
    // the room and the table, drawn once per size
    bx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
    const RW = A.RW, tb = V.portrait
      ? { x: V.ox - RW * V.s, y: V.oy - RW * V.s, w: (T.H + 2 * RW) * V.s, h: (T.W + 2 * RW) * V.s }
      : { x: V.ox - RW * V.s, y: V.oy - RW * V.s, w: (T.W + 2 * RW) * V.s, h: (T.H + 2 * RW) * V.s };
    A.room(bx, V.w, V.h, tb, V.s, V.portrait);
    tableTransform(bx);
    A.table(bx, V.s, T);
    bx.setTransform(1, 0, 0, 1, 0, 0);
    draw();
  }

  // ---------------- the game ----------------
  let phase = "menu";   // menu | aim | roll | show | card
  let G = null;         // { mode, rack, lvl, balls, shots, start: {n: [x, y]}, shot: {...} }
  const cueBall = () => G && G.balls.find((b) => b.n === 0);
  const objLeft = () => (G ? G.balls.filter((b) => b.n > 0 && b.on && !b.sink).length : 0);
  const targetsLeft = () => (G ? G.balls.filter((b) => b.t && b.on && !b.sink).length : 0);

  function newClear(rack) {
    const balls = PHY.rack(rack);
    balls.unshift(PHY.ball(0, PHY.HEAD.x, PHY.HEAD.y));
    G = { mode: "clear", rack, balls, shots: 0, dry: 0 };
  }
  function newTrick(i) {
    const L = LEVELS[i];
    const balls = [PHY.ball(0, L.cue[0], L.cue[1])];
    const start = { 0: L.cue.slice() };
    for (const [n, x, y, t] of L.balls) { const b = PHY.ball(n, x, y); b.t = !!t; balls.push(b); start[n] = [x, y]; }
    G = { mode: "trick", lvl: i, balls, shots: 0, start, dry: 0 };
  }
  function newEight(pal, breaker) {
    G = { mode: "eight", pal, balls: E8.rack(), shots: 0, E: E8.newState(breaker) };
  }
  function restore(c) {
    if (c.mode === "eight") {
      newEight(c.pal, "p"); G.E = JSON.parse(JSON.stringify(c.E)); G.shots = c.shots;
      for (const b of G.balls) b.on = false;
    } else if (c.mode === "clear") G = { mode: "clear", rack: c.rack, balls: [], shots: c.shots, dry: 0 };
    else { newTrick(c.lvl); G.shots = c.shots; for (const b of G.balls) b.on = false; }
    for (const [n, x, y] of c.balls) {
      let b = G.balls.find((q) => q.n === n);
      if (!b) { b = PHY.ball(n, x, y); G.balls.push(b); }
      b.x = clamp(x, T.r, T.W - T.r); b.y = clamp(y, T.r, T.H - T.r); b.on = true;
    }
    if (G.mode === "trick" && !targetsLeft()) newTrick(c.lvl);
  }
  function keep() {
    if (!G || phase === "menu") return;
    if (phase === "card" || phase === "show") { delete SAVE.cur; persist(); return; }
    const balls = G.balls.filter((b) => b.on && !b.sink).map((b) => [b.n, Math.round(b.x * 10) / 10, Math.round(b.y * 10) / 10]);
    if (phase === "roll" || phase === "bot") return;   // mid-shot: the last still table is already kept
    SAVE.cur = G.mode === "clear" ? { mode: "clear", rack: G.rack, shots: G.shots, balls }
      : G.mode === "eight" ? { mode: "eight", pal: G.pal, shots: G.shots, balls, E: G.E }
      : { mode: "trick", lvl: G.lvl, shots: G.shots, balls };
    persist();
  }

  function hud() {
    const eight = !!(G && G.mode === "eight");
    $("shotsPill").hidden = $("leftPill").hidden = eight;
    $("youPill").hidden = $("palPill").hidden = !eight;
    if (eight) {
      // whose turn it is, and whose balls are whose: a ball of your kind and how many you have left
      const F = E8.friend(G.pal), S = G.E;
      const side = (who) => {
        const g = S.groups[who], left = E8.leftOf(S, who, G.balls);
        const icon = !g ? A.ICON_RACK : left === 0 ? A.ballSvg(8, 22) : A.ballSvg(g === "solids" ? 3 : 11, 22);
        const txt = !g ? "" : left === 0 ? "the 8" : `${left} ${g === "solids" ? "solid" : "stripe"}${left === 1 ? "" : "s"}`;
        return { icon, txt, label: !g ? "open table" : left === 0 ? "on the 8" : txt };
      };
      const a = side("p"), b = side("f"), mine = S.turn === "p" && phase !== "card" && phase !== "show";
      $("youIcon").innerHTML = a.icon; $("youTxt").textContent = a.txt ? `You · ${a.txt}` : "You";
      $("palFace").innerHTML = FACE[F.id]; $("palIcon").innerHTML = b.icon; $("palTxt").textContent = b.txt ? `${F.name} · ${b.txt}` : F.name;
      $("youPill").classList.toggle("turn", mine); $("palPill").classList.toggle("turn", !mine && phase !== "card" && phase !== "show");
      $("youPill").setAttribute("aria-label", `You, ${a.label}${mine ? ", your turn" : ""}`);
      $("palPill").setAttribute("aria-label", `${F.name}, ${b.label}${!mine ? `, ${F.name}'s turn` : ""}`);
      $("restartBtn").setAttribute("aria-label", "A new game"); $("restartBtn").title = "A new game";
      return;
    }
    $("shots").textContent = G ? `${G.shots} shot${G.shots === 1 ? "" : "s"}` : "0 shots";
    if (!G) { $("left").textContent = ""; return; }
    if (G.mode === "clear") $("left").textContent = `${objLeft()} to go`;
    else { const n = targetsLeft(); $("left").textContent = `${n} to pot`; }
    $("restartBtn").setAttribute("aria-label", G.mode === "clear" ? "A fresh rack" : "Set this shot up again");
    $("restartBtn").title = $("restartBtn").getAttribute("aria-label");
  }
  function hideCards() { ["startCard", "levelsCard", "palsCard", "endCard", "confirmCard"].forEach((id) => { $(id).hidden = true; }); $("admireBack").hidden = true; }
  function showCard(id) { hideCards(); const c = $(id); c.hidden = false; c.scrollTop = 0; if (!reduced()) { c.classList.remove("pop"); void c.offsetWidth; c.classList.add("pop"); } }

  function begin() {
    hideCards(); phase = "aim"; aim.set = false; bot = null; drag.id = null; hud(); draw(); G.pots = G.pots || [];
    note(G.mode === "trick" ? LEVELS[G.lvl].line : "");
    if (G.mode === "eight") {
      const F = E8.friend(G.pal);
      if (G.E.turn === "f") { botGo(0.9); note(G.shots ? `${F.name}'s turn.` : `${F.name}: "${F.hello}" ${F.name} breaks.`, 3.2); }
      else note(G.shots ? (G.E.bih ? "Ball in hand: drag the white ball anywhere, then shoot." : "Your turn.") : `${F.name}: "${F.hello}" You break!`, 3.6);
    }
    keep();
  }
  function startEight(pal) {
    SAVE.eight.pal = pal; const brk = SAVE.eight.brk; SAVE.eight.brk = brk === "p" ? "f" : "p"; persist();   // the break takes turns
    newEight(pal, brk); SND.rack(); begin();
  }
  function startClear(rack) { SAVE.rack = rack; persist(); newClear(rack); SND.rack(); begin(); }
  function startTrick(i) { newTrick(i); SND.rack(); begin(); }

  function menu() {
    endShow(true);
    phase = "menu"; G = null; bot = null; hud(); note("");
    $("rack6").setAttribute("aria-pressed", String(SAVE.rack === 6)); $("rack15").setAttribute("aria-pressed", String(SAVE.rack === 15));
    $("contBtn").hidden = !SAVE.cur;
    const b6 = SAVE.best.r6, b15 = SAVE.best.r15, bits = [];
    if (b15) bits.push(`Full rack best: ${b15} shots`); if (b6) bits.push(`Little rack best: ${b6} shots`);
    $("bestLine").hidden = !bits.length; $("bestLine").textContent = bits.join(" · ");
    showCard("startCard");
    // a fresh rack waits on the table behind the card
    newClear(SAVE.rack); G.preview = true; hud(); draw();
  }
  function levelsCard() {
    const box = $("levels"); box.innerHTML = "";
    LEVELS.forEach((L, i) => {
      const b = document.createElement("button"); b.className = "lv";
      const st = SAVE.stars[L.id] || 0;
      b.setAttribute("aria-label", `${i + 1}. ${L.name}${st ? `, ${st} star${st > 1 ? "s" : ""}` : ""}`);
      const targets = L.balls.filter((q) => q[3]).slice(0, 3);
      b.innerHTML = `<span class="lv-balls">${targets.map((q) => A.ballSvg(q[0], 18)).join("")}</span><b>${L.name}</b><span class="lv-stars">${[0, 1, 2].map((k) => A.star(k < st, 15)).join("")}</span>`;
      b.addEventListener("click", () => startTrick(i));
      box.appendChild(b);
    });
    showCard("levelsCard");
  }

  function palsCard() {
    const box = $("pals"); box.innerHTML = "";
    E8.FRIENDS.forEach((F) => {
      const r = SAVE.eight.rec[F.id], b = document.createElement("button");
      b.className = "pal"; b.setAttribute("aria-label", `Play 8-ball with ${F.name}, ${F.level}`);
      b.innerHTML = `<span class="pal-face">${FACE[F.id]}</span><span class="pal-txt"><b>${F.name}</b><span class="pal-lv">${F.level}</span><span class="pal-blurb">${F.blurb}</span>`
        + `<span class="pal-rec">${r && r.w + r.l ? `${r.w} won · ${r.l} lost` : "New friend"}</span></span>`;
      b.addEventListener("click", () => startEight(F.id));
      box.appendChild(b);
    });
    showCard("palsCard");
  }

  // ---------------- aiming: press anywhere, pull back, let go ----------------
  const aim = { on: false, id: null, x0: 0, y0: 0, x: 0, y: 0, dx: 1, dy: 0, p: 0, set: false };   // dx, dy: shot direction in table units
  const MIN_PULL = 14;
  const maxPull = () => clamp(Math.min(V.w, V.h) * 0.42, 110, 230);
  function pullInfo() {
    const px = aim.x - aim.x0, py = aim.y - aim.y0, len = Math.hypot(px, py);
    return { len, p: clamp((len - MIN_PULL) / (maxPull() - MIN_PULL), 0, 1), sx: -px / (len || 1), sy: -py / (len || 1) };
  }
  function updateAim() {
    const q = pullInfo(), c = cueBall();
    if (!c || q.len < MIN_PULL) { aim.p = 0; return; }
    // the screen direction, turned into table units
    const [X, Y] = map(c.x, c.y), [tx, ty] = unmap(X + q.sx * 100, Y + q.sy * 100);
    const dx = tx - c.x, dy = ty - c.y, l = Math.hypot(dx, dy) || 1;
    aim.dx = dx / l; aim.dy = dy / l; aim.p = q.p; aim.set = true;
  }
  const speedOf = (p) => 220 + Math.pow(p, 1.6) * 3800;

  const hold = window.HOUSE_KIT && HOUSE_KIT.hold ? HOUSE_KIT.hold({ end: (cancel) => endAim(cancel) }) : null;
  const drag = { id: null };
  const inHand = () => !!(G && G.mode === "eight" && G.E.bih && G.E.turn === "p");
  cv.addEventListener("pointerdown", (e) => {
    SND.music.start();
    if (phase !== "aim") return;
    // with the cue ball in hand, pressing on (or near) it picks it up
    if (inHand() && drag.id == null && !aim.on) {
      const c = cueBall(), [X, Y] = map(c.x, c.y);
      if (Math.hypot(e.offsetX - X, e.offsetY - Y) < Math.max(T.r * V.s * 2.4, 30)) {
        drag.id = e.pointerId; note("");
        try { cv.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
        e.preventDefault(); return;
      }
    }
    if (drag.id != null) return;
    if (hold && !hold.start(e)) { endAim(true); return; }   // a real second finger cancels
    note("");
    aim.on = true; aim.id = e.pointerId; aim.x0 = aim.x = e.offsetX; aim.y0 = aim.y = e.offsetY; aim.p = 0;
    try { cv.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
    e.preventDefault();
  });
  cv.addEventListener("pointermove", (e) => {
    if (drag.id != null && e.pointerId === drag.id) {
      const c = cueBall(), [x, y] = unmap(e.offsetX, e.offsetY), r = T.r;
      const nx = clamp(x, r, T.W - r), ny = clamp(y, r, T.H - r);
      if (G.balls.every((b) => b === c || !b.on || Math.hypot(b.x - nx, b.y - ny) >= 2 * r + 1)) { c.x = nx; c.y = ny; noteFit(); }
      return;
    }
    if (!aim.on || e.pointerId !== aim.id) return;
    aim.x = e.offsetX; aim.y = e.offsetY; updateAim();
  });
  const drop = (e) => { if (drag.id != null && e.pointerId === drag.id) { drag.id = null; SND.tap(); keep(); return true; } return false; };
  cv.addEventListener("pointerup", (e) => { if (drop(e)) return; if (aim.on && e.pointerId === aim.id) { hold && hold.clear(); endAim(false); } });
  cv.addEventListener("pointercancel", (e) => { if (drop(e)) return; if (aim.on && e.pointerId === aim.id) { hold && hold.cancel(); endAim(true); } });
  function endAim(cancel) {
    if (!aim.on) return;
    aim.on = false;
    const q = pullInfo();
    if (cancel || q.len < MIN_PULL || phase !== "aim") {
      aim.p = 0; return;
    }
    updateAim();
    shoot(aim.dx, aim.dy, aim.p);
  }

  function shoot(dx, dy, p) {
    const c = cueBall(); if (!c || (phase !== "aim" && phase !== "bot")) return;
    const v = speedOf(p);
    c.vx = dx * v; c.vy = dy * v;
    G.shots++; G.shot = { potted: [], cue: false, first: null, p, t: 0, clicks: 0, rails: 0 };
    if (G.mode === "eight") { G.shot.tg = E8.targets(G.E, G.E.turn, G.balls); G.shot.who = G.E.turn; G.E.bih = false; drag.id = null; }
    phase = "roll"; aim.p = 0;
    SND.cue(p); hud();
    note("");
  }

  // ---------------- the rolling ----------------
  const fx = [];   // little pocket rings: { x, y, t }
  function roll(dt) {
    const steps = Math.max(1, Math.ceil(dt * 60 * T.sub)), h = dt / steps, ev = [];
    for (let i = 0; i < steps; i++) PHY.step(G.balls, h, ev, G.shot);
    G.shot.t += dt;
    let pots = 0;
    for (const e of ev) {
      if (e.t === "ball") { if (e.v > 25) SND.click(e.v); G.shot.clicks++; }
      else if (e.t === "rail") { if (e.v > 40) SND.rail(e.v); }
      else if (e.t === "pot") {
        if (e.n === 0) { G.shot.cue = true; }
        else {
          G.shot.potted.push(e.n); SND.pot(G.shot.potted.length - 1); pots++;
          if (G.mode === "trick") { const b = G.balls.find((q) => q.n === e.n); if (b && b.t) (G.pots = G.pots || []).push({ n: e.n, pk: e.pk }); }
        }
        const p = PHY.POCKETS[e.pk]; fx.push({ x: p.x, y: p.y, t: 0, cue: e.n === 0 });
      }
    }
    if (pots) hud();
    // a very long, slow roll settles a little sooner
    if (G.shot.t > 14) for (const b of G.balls) { b.vx *= 0.9; b.vy *= 0.9; }
    if (!PHY.moving(G.balls)) settle();
  }
  function settle() {
    const S = G.shot; phase = "aim";
    if (G.mode === "eight") { settleEight(S); return; }
    // balls that must go back: the cue ball always; in trick shots, any ball without a gold ring
    const back = [];
    if (S.cue) back.push(0);
    if (G.mode === "trick") for (const n of S.potted) { const b = G.balls.find((q) => q.n === n); if (!b.t) back.push(n); }
    for (const n of back) {
      const b = G.balls.find((q) => q.n === n);
      const home = G.mode === "trick" ? G.start[n] : [PHY.HEAD.x, PHY.HEAD.y];
      b.on = true; b.sink = 0; b.vx = b.vy = 0;
      const sp = PHY.freeSpot(G.balls, home[0], home[1], b); b.x = sp.x; b.y = sp.y;
      b.pop = 0.0001;
    }
    if (back.length) SND.respot();
    hud();
    const good = G.mode === "clear" ? S.potted.length : S.potted.filter((n) => G.balls.find((q) => q.n === n).t).length;
    const done = G.mode === "clear" ? objLeft() === 0 : targetsLeft() === 0;
    if (done) { win(); return; }
    if (S.cue) SND.back();
    keep();
  }

  // ---------------- 8-ball: after each shot, and the friend's turn ----------------
  function settleEight(S) {
    const F = E8.friend(G.pal), who = S.who, you = who === "p";
    const out = E8.resolve(G.E, G.balls, { first: S.first, potted: S.potted, cue: S.cue, tg: S.tg });
    if (out.win) { win8(out.win); return; }
    if (out.eightBack || S.cue) SND.respot();
    hud();
    // a few kind words, only when something needs saying
    const msg = [];
    if (out.foul) {
      const why = out.foul === "scratch" ? (you ? "Your cue ball dropped in" : `${F.name}'s cue ball dropped in`)
        : out.foul === "miss" ? (you ? "That one didn't touch a ball" : `${F.name}'s shot didn't touch a ball`)
        : S.first === 8 ? (you ? "That touched the 8 first" : `${F.name} touched the 8 first`)
        : (you ? `That touched one of ${F.name}'s balls first` : `${F.name} touched one of yours first`);
      msg.push(you ? `${why}, so ${F.name} gets ball in hand.` : `${why}. Ball in hand for you: drag the white ball anywhere, then shoot.`);
    }
    if (out.eightBack) msg.push("The 8 went in early, so it pops back on its spot.");
    if (out.assigned) msg.push(G.E.groups.p === "solids" ? `You're solids, ${F.name} is stripes.` : `You're stripes, ${F.name} is solids.`);
    if (!msg.length) msg.push(G.E.turn !== who ? (G.E.turn === "p" ? "Your turn." : `${F.name}'s turn.`) : you ? "Go again!" : "");
    note(msg.join(" "), out.foul || out.eightBack ? 5.5 : out.assigned ? 3.5 : 1.8);
    keep();
    if (G.E.turn === "f") botGo(out.foul || out.assigned || out.eightBack ? 1.8 : 0.8);
  }
  // the friend takes a moment, places the cue ball if it's in hand, lines up (the cue draws back) and shoots
  let bot = null;
  function botGo(delay) {
    const F = E8.friend(G.pal);
    phase = "bot"; aim.on = false; aim.p = 0;
    bot = { t: -delay, stage: "think", think: F.think[0] + Math.random() * (F.think[1] - F.think[0]) };
    hud();
  }
  function runBot(dt) {
    if (!$("confirmCard").hidden || document.querySelector("dialog[open]")) return;   // a pause while you're busy
    const B = bot, F = E8.friend(G.pal), c = cueBall(); B.t += dt;
    if (B.stage === "think") {
      if (B.t < B.think) return;
      if (G.E.bih) { B.from = { x: c.x, y: c.y }; B.to = E8.place(G.E, "f", G.balls); B.stage = "place"; B.t = 0; return; }
      B.stage = "plan";
    }
    if (B.stage === "place") {
      const k = reduced() ? 1 : clamp(B.t / 0.6, 0, 1), e = 1 - Math.pow(1 - k, 3);
      c.x = lerp(B.from.x, B.to.x, e); c.y = lerp(B.from.y, B.to.y, e);
      if (k >= 1) { B.stage = "plan"; B.t = 0; SND.tap(); }
      return;
    }
    if (B.stage === "plan") {
      if (B.t < 0.35) return;
      const ch = E8.choose(G.E, "f", G.balls, F);
      B.p = ch.p; aim.dx = Math.cos(ch.ang * Math.PI / 180); aim.dy = Math.sin(ch.ang * Math.PI / 180);
      B.stage = "aim"; B.t = 0;
    }
    if (B.stage === "aim") {
      const k = clamp(B.t / 0.75, 0, 1);
      aim.p = B.p * (1 - Math.pow(1 - k, 2));
      if (B.t >= 1.0) { bot = null; shoot(aim.dx, aim.dy, B.p); }
    }
  }
  function win8(who) {
    const F = E8.friend(G.pal), rec = SAVE.eight.rec[F.id] || (SAVE.eight.rec[F.id] = { w: 0, l: 0 });
    if (who === "p") rec.w++; else rec.l++;
    G.won = who === "p"; bot = null;
    phase = "show"; aim.on = false; drag.id = null;
    delete SAVE.cur; persist(); note("");
    const now = performance.now(), rm = reduced();
    SND.music.rest(true);
    if (G.won) {
      // your win: the lights dim, the rack hops out of the pockets into a crown (the 8 on its top jewel), the cue ball
      // takes a lap of honour and a trophy rises with your names on it
      cheerImg(F.id);
      for (const b of G.balls) b.on = false;
      const parade = crownSpots().map((sp, i) => ({ n: sp[2], x0: PHY.POCKETS[i % 6].x, y0: PHY.POCKETS[i % 6].y, x: sp[0], y: sp[1], at: (rm ? 0.3 + i * 0.04 : 1.0 + i * 0.2) }));
      show = grand("eight", now, rm, parade, { title: "You won!", sub: `A lovely game with ${F.name}` }, ["8-ball", `with ${F.name}`], F.id, "Well played!");
      SND.dim(); if (!rm) setTimeout(() => show && show.kind === "eight" && SND.show(), 950); else SND.show();
    } else {
      // their win: a soft moment, then a friendly card and a rematch
      show = { kind: "soft", at: now, t: 0, rm, beat: 0, puffs: 0, conf: [], fleck: [], rings: [], twk: [], fired: new Set(), puffAt: [], fanAt: -1, frameAt: 1e9, twkFrom: 1e9,
        plaque: { title: "Good game!", sub: `${F.name} potted the 8`, at: 0.1 }, beats: [[0, "light"]], len: rm ? 1.8 : 2.6 };
      SND.sign();
    }
    hud(); keep();
  }

  // ---------------- drawing ----------------
  function drawBalls(c, list, fade = 1) {
    const R = T.r * V.s;
    if (fade <= 0) return;
    // dropping balls first (under the others), then the rest
    for (const b of list) {
      if (!b.on) continue;
      const [X, Y] = map(b.x, b.y);
      let s = 1, a = 1;
      if (b.sink) { s = 1 - 0.45 * b.sink; a = 1 - b.sink * 0.9; }
      if (b.pop) s = b.pop < 1 ? 0.4 + 0.6 * Math.sin(Math.min(1, b.pop) * Math.PI / 2) * (1 + 0.15 * Math.sin(b.pop * Math.PI)) : 1;
      A.ball(c, b.n, X + (b.ox || 0), Y + (b.oy || 0), R, { s, a: a * fade, ring: G && G.mode === "trick" && b.t && !b.sink, noShadow: !!b.sink });
    }
  }
  function drawGuide(c) {
    const cue = cueBall(); if (!cue) return;
    const dx = aim.dx, dy = aim.dy, R = T.r * V.s;
    const hit = PHY.cast(G.balls, cue, dx, dy);
    const dots = (x1, y1, x2, y2, col, gap = 15) => {
      const [X1, Y1] = map(x1, y1), [X2, Y2] = map(x2, y2), L = Math.hypot(X2 - X1, Y2 - Y1);
      c.fillStyle = col;
      for (let d = R + 4; d < L; d += gap) {
        const k = d / L; c.beginPath(); c.arc(lerp(X1, X2, k), lerp(Y1, Y2, k), Math.max(1.6, R * 0.17), 0, Math.PI * 2); c.fill();
      }
    };
    dots(cue.x, cue.y, hit.x, hit.y, "rgba(255,250,243,.85)");
    const [HX, HY] = map(hit.x, hit.y);
    if (hit.kind === "ball") {
      // the ghost cue ball, and where the ball it meets will roll
      c.strokeStyle = "rgba(255,250,243,.9)"; c.lineWidth = Math.max(1.5, R * 0.13);
      c.beginPath(); c.arc(HX, HY, R, 0, Math.PI * 2); c.stroke();
      const ox = hit.hit.x - hit.x, oy = hit.hit.y - hit.y, ol = Math.hypot(ox, oy) || 1, len = 70 + 150 * aim.p;
      const [BX, BY] = map(hit.hit.x, hit.hit.y), [EX, EY] = map(hit.hit.x + ox / ol * len, hit.hit.y + oy / ol * len);
      c.strokeStyle = "#ffe7a3"; c.lineWidth = Math.max(2, R * 0.2); c.lineCap = "round";
      const k0 = R * 1.25 / Math.hypot(EX - BX, EY - BY);
      c.beginPath(); c.moveTo(lerp(BX, EX, k0), lerp(BY, EY, k0)); c.lineTo(EX, EY); c.stroke();
    } else if (hit.kind === "rail") {
      // the first bounce off the cushion
      c.strokeStyle = "rgba(255,250,243,.9)"; c.lineWidth = Math.max(1.5, R * 0.13);
      c.beginPath(); c.arc(HX, HY, R, 0, Math.PI * 2); c.stroke();
      const rdx = hit.nx ? -dx : dx, rdy = hit.ny ? -dy : dy;
      const ghost = { x: hit.x, y: hit.y, n: 0, on: true };
      const nxt = PHY.cast(G.balls, ghost, rdx, rdy, 160 + 260 * aim.p);
      dots(hit.x, hit.y, nxt.x, nxt.y, "rgba(255,250,243,.55)", 17);
    } else if (hit.kind === "pocket") {
      c.strokeStyle = "rgba(255,250,243,.9)"; c.lineWidth = Math.max(1.5, R * 0.13);
      c.beginPath(); c.arc(HX, HY, R, 0, Math.PI * 2); c.stroke();
    }
  }
  function drawCue(c) {
    const cue = cueBall(); if (!cue) return;
    const [X, Y] = map(cue.x, cue.y), R = T.r * V.s;
    // the cue's direction on screen (pointing at the cue ball from behind)
    const [AX, AY] = map(cue.x + aim.dx * 100, cue.y + aim.dy * 100);
    let ux = AX - X, uy = AY - Y; const ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;
    const gap = R * 1.25 + aim.p * maxPull() * 0.55, len = Math.max(180, Math.min(V.w, V.h) * 0.75);
    const tx = X - ux * gap, ty = Y - uy * gap, ex = tx - ux * len, ey = ty - uy * len;
    const seg = (k1, k2, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(lerp(tx, ex, k1), lerp(ty, ey, k1)); c.lineTo(lerp(tx, ex, k2), lerp(ty, ey, k2)); c.stroke(); };
    const w = Math.max(5, R * 0.62);
    c.lineCap = "round";
    // a soft flat shadow, then the outline and the woods
    c.save(); c.translate(R * 0.25, R * 0.35); seg(0, 1, w + 2, "rgba(40,22,12,.2)"); c.restore();
    seg(0, 1, w + 3, A.O);
    seg(0.01, 0.62, w * 0.72, "#f1dcb2");           // the maple shaft
    seg(0.62, 0.99, w, "#8a5636");                   // the walnut butt
    seg(0.7, 0.74, w, "#a44e45");                    // a red band
    seg(0.86, 0.9, w, "#e2bb62");                    // a brass ring
    c.lineCap = "butt"; seg(0, 0.012, w * 0.72, "#6f9fd1");   // a blue chalked tip
  }
  // the cue ball in hand: a soft dashed ring, slowly turning, says "pick me up"
  function handRing(c) {
    const cue = cueBall(); if (!cue) return;
    const [X, Y] = map(cue.x, cue.y), R = T.r * V.s;
    c.save(); c.setLineDash([R * 0.5, R * 0.36]); c.lineDashOffset = reduced() ? 0 : -performance.now() / 60;
    c.lineWidth = Math.max(2, R * 0.18); c.strokeStyle = "rgba(255,250,243,.92)";
    c.beginPath(); c.arc(X, Y, R * 1.75, 0, Math.PI * 2); c.stroke(); c.restore();
  }
  function drawFx(c, dt) {
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i]; f.t += dt;
      if (f.t > 0.5) { fx.splice(i, 1); continue; }
      if (reduced()) continue;
      const [X, Y] = map(f.x, f.y), k = f.t / 0.5, R = T.r * V.s;
      c.strokeStyle = f.cue ? `rgba(255,250,243,${1 - k})` : `rgba(255,231,163,${1 - k})`; c.lineWidth = Math.max(2, R * 0.2);
      c.beginPath(); c.arc(X, Y, R * (1.2 + 1.4 * k), 0, Math.PI * 2); c.stroke();
    }
  }
  let lastDt = 0;
  function draw() {
    cx.setTransform(1, 0, 0, 1, 0, 0);
    cx.clearRect(0, 0, cv.width, cv.height);
    cx.drawImage(bg, 0, 0);
    cx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
    if (!G) return;
    if (phase === "aim" && aim.on && aim.p > 0) drawGuide(cx);
    const list = G.balls.slice().sort((a, b) => (b.sink ? 1 : 0) - (a.sink ? 1 : 0));
    // on a trick-shot win the table clears away, so the potted balls have the felt to themselves
    const fade = show && show.kind === "trick" ? clamp(1 - show.t / 0.4, 0, 1) : phase === "card" && G.mode === "trick" && G.trickRow ? 0 : 1;
    drawBalls(cx, list, fade);
    drawFx(cx, lastDt);
    if ((phase === "aim" && aim.on && aim.p > 0) || (phase === "bot" && bot && bot.stage === "aim")) drawCue(cx);
    if (phase === "aim" && inHand() && !aim.on) handRing(cx);
    if (show && show.kind === "eight") crownArt(cx, (show.t - (show.rm ? 0.2 : 0.8)) / 0.6);
    if (!show && G.fin && G.fin.kind === "eight" && phase === "card") crownArt(cx, 1);
    if (show && show.parade) drawParade(cx);
    if (show && show.kind !== "soft") drawLap(cx, show, show.t);
    if (!show && G.fin && phase === "card") drawLap(cx, G.fin, 1e3);
    if (show && show.kind === "trick") drawRow(cx);
    if (G.heart && phase === "card") heartBalls(cx);
    if (G.trickRow && phase === "card" && G.mode === "trick") G.trickRow.forEach((b) => A.ball(cx, b.n, b.X, b.Y, T.r * V.s * 1.6));
  }

  // ---------------- the wins ----------------
  let show = null;
  // the shape the parade balls make: a heart, upright on the screen whichever way the table lies
  function heartSpots(n) {
    // n spots spaced evenly along the heart's outline (leaving its inward dip at the top clear, so no two balls crowd),
    // the point at the bottom getting a ball of its own, and sized so the balls sit a little apart
    const E = 0.56, curve = [];
    for (let i = 0; i <= 600; i++) {
      const t = E + (i / 600) * (Math.PI * 2 - 2 * E);
      curve.push([16 * Math.pow(Math.sin(t), 3), 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)]);
    }
    const acc = [0];
    for (let i = 1; i < curve.length; i++) acc.push(acc[i - 1] + Math.hypot(curve[i][0] - curve[i - 1][0], curve[i][1] - curve[i - 1][1]));
    // (a lying-down table is only 500 high, so there the heart packs a little tighter and sits lower, clear of the plaque)
    const per = acc[acc.length - 1], k = ((n - 1) * T.r * 2 * (V.portrait ? 1.4 : 1.2)) / per, pts = [];
    for (let j = 0; j < n; j++) {
      const want = (j / (n - 1)) * per;
      let i = 0; while (i < acc.length - 1 && acc[i] < want) i++;
      pts.push(curve[i]);
    }
    // upright on the screen, whichever way the table lies (+hy is up)
    return pts.map(([hx, hy]) => (V.portrait ? [500 + (hy + 4) * k, 250 + hx * k] : [500 + hx * k, 250 - (hy + 1) * k]));
  }

  function win() {
    phase = "show"; aim.on = false;
    delete SAVE.cur; hud(); note("");
    const now = performance.now(), rm = reduced();
    SND.music.rest(true);
    if (G.mode === "clear") {
      const key = "r" + G.rack, prev = SAVE.best[key];
      G.newBest = !prev || G.shots < prev;
      if (G.newBest) SAVE.best[key] = G.shots;
      SAVE.cleared++; persist();
      const parade = heartSpots(15).map((sp, i) => {
        const pk = PHY.POCKETS[i % 6];
        return { n: i + 1, x0: pk.x, y0: pk.y, x: sp[0], y: sp[1], at: rm ? 0.3 + i * 0.04 : 1.0 + i * 0.2 };
      });
      show = grand("clear", now, rm, parade, { title: "Table cleared!", sub: `Every ball, in ${G.shots} shot${G.shots === 1 ? "" : "s"}` },
        [`${G.shots} shot${G.shots === 1 ? "" : "s"}`, G.rack === 15 ? "Full rack" : "Little rack"], "pepper", "");
      const cb = cueBall(); if (cb) cb.on = false;
      SND.dim(); if (!rm) setTimeout(() => show && show.kind === "clear" && SND.show(), 950); else SND.show();
    } else {
      const L = LEVELS[G.lvl], st = G.shots <= L.par ? 3 : G.shots <= L.par + 2 ? 2 : 1;
      G.stars = st; G.newBest = !SAVE.stars[L.id] || st > SAVE.stars[L.id];
      if (G.newBest) SAVE.stars[L.id] = st;
      persist();
      // the potted targets come back out of their pockets and line up to take a bow
      let pots = (G.pots || []).filter((q, i, a) => a.findIndex((z) => z.n === q.n) === i);
      if (!pots.length) pots = L.balls.filter((q) => q[3]).map((q) => ({ n: q[0], pk: 2 }));
      const R = T.r * V.s, n = pots.length, gap = Math.min(R * 4.2, (V.w * 0.86) / Math.max(1, n));
      const row = pots.map((q, i) => ({ n: q.n, pk: q.pk, X: V.w / 2 + (i - (n - 1) / 2) * gap, Y: V.h * 0.6, at: rm ? 0.3 : 0.9 + i * 0.26 }));
      const pk = [...new Set(pots.map((q) => q.pk))];
      cheerImg("pepper");
      show = { kind: "trick", at: now, t: 0, rm, beat: 0, conf: [], fleck: [], twk: [], puffs: 0, row, landed: 0, popped: 0, fired: new Set(),
        rings: rm ? [] : pk.flatMap((p) => [0, 1, 2].map((k) => ({ pk: p, at: 0.05 + k * 0.16 }))),
        plaque: { title: L.name, sub: st === 3 ? "Perfect shot!" : st === 2 ? "Lovely shot!" : "Nice shot!", at: 0.15 },
        starAt: rm ? [1.0, 1.15, 1.3] : [1.9, 2.35, 2.8], hopAt: rm ? [] : [3.9, 4.9],
        fr: { id: "pepper", at: rm ? 1.2 : 3.1, hops: rm ? [] : [3.8, 4.3, 6.9], bows: [], cue: true },
        lap: rm ? null : { at: 3.4, dur: 2.2, rest: 0.5 }, puffAt: rm ? [] : [4.6, 5.0], fanAt: rm ? -1 : 4.6,
        frameAt: rm ? 1.6 : 5.6, twkFrom: rm ? 99 : 6.0,
        beats: rm ? [[0, "medium"]] : [[0, "medium"], [3.1, "light"], [4.6, "medium"], [5.6, "light"]], len: rm ? 4.4 : 8.8 };
      G.trickRow = row;
      SND.done(); if (!rm) SND.sign();
    }
    keep();
  }
  // the cleared-table and 8-ball shows share one timeline
  function grand(kind, now, rm, parade, plaque, lines, who, says) {
    return { kind, at: now, t: 0, rm, beat: 0, parade, sung: 0, puffs: 0, conf: [], fleck: [], twk: [], fired: new Set(),
      rings: rm ? [] : [0, 1, 2, 3, 4, 5].map((pk, i) => ({ pk, at: 0.05 + i * 0.05 })),
      plaque: { ...plaque, at: 0.15 },
      lap: rm ? null : { at: 4.4, dur: 2.6, rest: 0.55 },
      fr: { id: who, at: rm ? 1.0 : 5.1, hops: rm || kind === "eight" ? [] : [5.9, 6.4, 9.6], bows: rm || kind !== "eight" ? [] : [6.0, 8.6], cue: true, says, saysAt: rm ? 1.4 : 6.1 },
      tr: { at: rm ? 1.2 : 6.0, lines, glint: rm ? -1 : 7.0 },
      puffAt: rm ? [] : [7.4, 7.8, 8.2], fanAt: rm ? -1 : 6.0, frameAt: rm ? 1.6 : 8.4, twkFrom: rm ? 99 : 8.8,
      beats: rm ? [[0, "medium"]] : [[0, "light"], [1.0, "medium"], [6.0, "medium"], [7.4, "light"], [8.4, "light"]], len: rm ? 5.0 : 11.6 };
  }
  const CHEER = {};
  const SHOW_FRIEND = false;   // the cheering friend over the win shows: off (Jaime, 2026-12-28)
  function cheerImg(id) { if (!CHEER[id]) { const im = new Image(); im.src = `img/${id}-cheer.svg?v=bl5`; CHEER[id] = im; } return CHEER[id]; }
  cheerImg("pepper");
  // where things stand on the screen for the shows: the lamp's pool over the felt, the friend bottom left, the trophy right
  function stageBits() {
    const [ax, ay] = map(0, 0), [bx, by] = map(T.W, T.H);
    const fx = Math.min(ax, bx), fy = Math.min(ay, by), fw = Math.abs(bx - ax), fh = Math.abs(by - ay);
    const land = V.w > V.h * 1.15;
    const fH = land ? Math.min(V.h * 0.56, V.w * 0.27) : Math.min(V.h * 0.36, V.w * 0.52);
    return { spot: { x: fx + fw / 2, y: fy + fh / 2, rx: fw * 0.64, ry: fh * 0.64 }, land, fH,
      fX: land ? fH * 0.46 + 6 : V.w * 0.23, fY: V.h - 2, tX: land ? V.w - fH * 0.4 - 6 : V.w * 0.78, tH: fH * 0.86, tY: V.h - 6 };
  }
  // the 8-ball crown, upright on the screen: a band of five, two sides rising to their points, two dips, the 8 on the
  // middle point, and three jewels set in the band. Units are ball spacings.
  const CROWN = [[0, 2.6, 8], [-2, 0, 1], [-1, 0, 2], [0, 0, 3], [1, 0, 4], [2, 0, 5], [-2.4, 1.05, 6], [-2.8, 2.15, 7], [2.4, 1.05, 9], [2.8, 2.15, 10],
    [-1.4, 1.3, 11], [1.4, 1.3, 12], [-0.72, 0.98, 13], [0.72, 0.98, 14], [0, 1.6, 15]];
  const upright = (hx, hy) => (V.portrait ? [500 + hy, 250 + hx] : [500 + hx, 250 - hy]);
  // a flat gold crown under the 8-ball balls: the band, three points with jewel caps, so the shape reads at a glance
  function crownArt(c, k) {
    if (k <= 0) return;
    const u = T.r * 2 * 1.4, P = (hx, hy) => map(...upright(hx * u, (hy - 1.3) * u)), R = T.r * V.s;
    const outline = [[-2.55, -0.55], [2.55, -0.55], [2.55, 0.55], [2.85, 2.2], [1.4, 1.05], [0, 2.65], [-1.4, 1.05], [-2.85, 2.2], [-2.55, 0.55]];
    c.save(); c.globalAlpha = clamp(k, 0, 1); c.lineJoin = "round";
    const path = (pts) => { c.beginPath(); pts.forEach(([hx, hy], i) => { const [X, Y] = P(hx, hy); i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.closePath(); };
    c.fillStyle = "rgba(60,30,14,.2)"; c.save(); c.translate(R * 0.15, R * 0.35); path(outline); c.fill(); c.restore();
    path(outline); c.fillStyle = "#e2bb62"; c.fill(); c.strokeStyle = A.O; c.lineWidth = Math.max(2.4, R * 0.22); c.stroke();
    // the band, a shade deeper, with a bright edge along its top
    path([[-2.55, -0.55], [2.55, -0.55], [2.55, 0.55], [-2.55, 0.55]]); c.fillStyle = "#c99a43"; c.fill(); c.stroke();
    const [a1, b1] = P(-2.45, 0.42), [a2, b2] = P(2.45, 0.42);
    c.strokeStyle = "#f1d58a"; c.lineWidth = Math.max(2, R * 0.16); c.beginPath(); c.moveTo(a1, b1); c.lineTo(a2, b2); c.stroke();
    // the inside of the crown, a velvet red between the points
    path([[-2.2, 0.7], [2.2, 0.7], [2.5, 1.75], [1.4, 1.2], [0, 2.2], [-1.4, 1.2], [-2.5, 1.75]]); c.fillStyle = "#a86466"; c.fill();
    c.restore();
  }
  function crownSpots() { const k = T.r * 2 * 1.4; return CROWN.map(([hx, hy, n]) => [...upright(hx * k, (hy - 1.3) * k), n]); }
  const once = (s, key, at, fn) => { if (s.t >= at && !s.fired.has(key)) { s.fired.add(key); fn(); } };
  // little brass diamonds that fly out and slow down (from a pocket's rings, or round a landing star)
  function flecks(n, X, Y, sp0) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.4, sp = sp0 * (0.7 + Math.random() * 0.6);
      show.fleck.push({ x: X, y: Y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, s: 3 + Math.random() * 2.5 });
    }
  }
  function updateShow(dt) {
    const s = show, rm = s.rm; s.t += dt;
    while (s.beat < s.beats.length && s.t >= s.beats[s.beat][0]) { SND.buzz(s.beats[s.beat][1]); s.beat++; }
    if (s.t > GRACE) $("skip").classList.add("on");
    for (const r of s.rings) if (!r.fl && s.t >= r.at) { r.fl = true; const [X, Y] = map(PHY.POCKETS[r.pk].x, PHY.POCKETS[r.pk].y); flecks(7, X, Y, 170); }
    const B = stageBits();
    if (s.parade) {
      while (s.sung < s.parade.length && s.t >= s.parade[s.sung].at) { if (!rm || s.sung % 5 === 0) SND.sing(s.sung); s.sung++; }
    } else if (s.kind === "trick") {
      while (s.popped < s.row.length && s.t >= s.row[s.popped].at) { SND.sing(s.popped + 2); s.popped++; }
      // the stars land one by one on their walnut board, each with a chime and a little sparkle
      while (s.landed < 3 && s.t >= s.starAt[s.landed] + (rm ? 0 : 0.28)) {
        const i = s.landed;
        if (i < G.stars) { SND.star(i); if (!rm) flecks(8, V.w / 2 + (i - 1) * starSize() * 1.2, starY(), 120); }
        s.landed++;
      }
      if (!rm) for (const h of s.hopAt) if (s.t >= h && s.t - dt < h) SND.respot();
    }
    // the lap of honour: a soft knock at each cushion corner
    if (s.lap) { const L = lapFn(); L.corners.forEach((e, i) => { const u = e < 0.5 ? Math.sqrt(e / 2) : 1 - Math.sqrt((1 - e) / 2); once(s, "lap" + i, s.lap.at + u * s.lap.dur, () => SND.rail(700)); }); }
    if (s.fr) {
      once(s, "fr", s.fr.at, () => { SND.sign(); if (!rm) WINS.burst(s.conf, 14, B.fX, B.fY - B.fH * 0.9, true); });
      s.fr.hops.forEach((h, i) => once(s, "hop" + i, h, () => SND.respot()));
      s.fr.bows.forEach((h, i) => once(s, "bow" + i, h + 0.3, () => SND.card()));
    }
    if (s.fanAt >= 0) once(s, "fan", s.fanAt, () => SND.fanfare());
    s.puffAt.forEach((at, i) => once(s, "puff" + i, at, () => { SND.puff(); WINS.burst(s.conf, 26, V.w * [0.18, 0.82, 0.5][i % 3], V.h * 0.96, true); }));
    once(s, "frame", s.frameAt, () => SND.frame());
    // twinkles on the balls, now and then, once the scene has settled
    if (s.t >= s.twkFrom && Math.random() < dt * 3) {
      const pts = s.parade ? s.parade.map((p) => map(p.x, p.y)) : s.row.map((b) => [b.X, b.Y]);
      const [X, Y] = pts[(Math.random() * pts.length) | 0], R = T.r * V.s * (s.row ? 1.6 : 1);
      s.twk.push({ x: X + (Math.random() - 0.5) * R, y: Y - R * (0.3 + Math.random() * 0.5), t: 0, r: R * 0.55 });
    }
    for (const w of s.twk) w.t += dt / 0.9;
    s.twk = s.twk.filter((w) => w.t < 1);
    s.conf = WINS.step(s.conf, dt, V.h);
    for (const f of s.fleck) { f.t += dt; f.vx *= 1 - 3.2 * dt; f.vy *= 1 - 3.2 * dt; f.x += f.vx * dt; f.y += f.vy * dt; }
    s.fleck = s.fleck.filter((f) => f.t < 0.9);
    if (s.t >= s.len) endShow();
  }
  let lapCache = null;
  function lapFn() { if (!lapCache || lapCache.r !== T.r) { lapCache = WINS.lapPath(T.r); lapCache.r = T.r; } return lapCache; }
  // where the cue ball rests after its lap: the heart's or crown's middle, or under the trick-shot row
  function lapRest(s) {
    if (s.kind === "trick") { const [x, y] = unmap(V.w / 2, s.row[0].Y + T.r * V.s * 3.6); return [clamp(x, 60, T.W - 60), clamp(y, 60, T.H - 60)]; }
    if (s.kind === "eight") return upright(0, -2.3 * T.r * 2 * 1.4);
    return [T.W / 2, T.H / 2];
  }
  // the cue ball during and after its lap (table units), or null before it starts
  function lapBall(s, t) {
    const rest = lapRest(s);
    if (!s.lap) return s.t >= (s.kind === "trick" ? 1.2 : 1.0) ? { p: rest, a: clamp((t - 1.0) / 0.4, 0, 1) } : null;
    const L = lapFn(), u = (t - s.lap.at) / s.lap.dur;
    if (u < 0) return null;
    if (u <= 1) { const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; return { p: L(e), a: 1, u: e }; }
    const k = clamp((t - s.lap.at - s.lap.dur) / s.lap.rest, 0, 1), e = 1 - Math.pow(1 - k, 2), [x0, y0] = L(1);
    return { p: [lerp(x0, rest[0], e), lerp(y0, rest[1], e)], a: 1 };
  }
  function drawLap(c, s, t) {
    const b = lapBall(s, t); if (!b) return;
    const R = T.r * V.s;
    // a short trail of chalk dots behind it on its lap
    if (b.u !== undefined && b.u < 1) {
      const L = lapFn();
      for (let i = 6; i >= 1; i--) { const [X, Y] = map(...L(Math.max(0, b.u - i * 0.012))); c.fillStyle = `rgba(255,250,243,${0.5 - i * 0.07})`; c.beginPath(); c.arc(X, Y, R * (0.5 - i * 0.05), 0, Math.PI * 2); c.fill(); }
    }
    const [X, Y] = map(...b.p);
    c.save(); c.globalAlpha = b.a; A.ball(c, 0, X, Y, R); c.restore();
  }
  function drawParade(c) {
    const s = show, R = T.r * V.s;
    for (const p of s.parade) {
      if (s.t < p.at) continue;
      const k = reduced() ? 1 : clamp((s.t - p.at) / 0.55, 0, 1), e = 1 - Math.pow(1 - k, 3);
      const x = lerp(p.x0, p.x, e), y = lerp(p.y0, p.y, e);
      let [X, Y] = map(x, y);
      Y -= reduced() ? 0 : Math.sin(k * Math.PI) * R * 2.2;   // a little hop out of the pocket
      if (!reduced() && k >= 1) Y -= Math.abs(Math.sin((s.t - p.at) * 3.2 + p.n * 0.5)) * R * 0.35;   // then a gentle bob in place
      A.ball(c, p.n, X, Y, R, { a: reduced() ? clamp((s.t - p.at) / 0.3, 0, 1) : 1, s: reduced() ? 1 : 0.6 + 0.4 * Math.min(1, k * 2) });
    }
  }
  // the trick-shot balls: out of the pocket, a roll across the felt to their places, then a hop or two to take a bow
  function drawRow(c) {
    const s = show, R = T.r * V.s, rm = reduced();
    s.row.forEach((b, i) => {
      if (s.t < b.at) return;
      const [PX, PY] = map(PHY.POCKETS[b.pk].x, PHY.POCKETS[b.pk].y);
      const k = rm ? 1 : clamp((s.t - b.at) / 0.8, 0, 1), e = 1 - Math.pow(1 - k, 3);
      let X = lerp(PX, b.X, e), Y = lerp(PY, b.Y, e), sc = rm ? 1 : 0.55 + 0.45 * clamp(k * 3, 0, 1);
      if (!rm) for (const h of s.hopAt) {
        const q = (s.t - h - i * 0.11) / 0.42;
        if (q > 0 && q < 1) { Y -= Math.sin(q * Math.PI) * R * 1.5; sc *= 1 + 0.06 * Math.sin(q * Math.PI); }
      }
      A.ball(c, b.n, X, Y, R * 1.6, { s: sc, a: rm ? clamp((s.t - b.at) / 0.3, 0, 1) : 1 });
    });
  }
  const starSize = () => Math.min(68, V.w * 0.17, V.h * 0.15);
  const starY = () => V.h * 0.4;
  // the trick-shot stars sit on a walnut board with a brass edge
  function starBoard(c, k) {
    if (k <= 0) return;
    const sz = starSize(), w = sz * 3.9, h = sz * 1.45, X = V.w / 2, Y = starY();
    c.save(); c.globalAlpha = clamp(k * 2, 0, 1);
    const e = show && !show.rm ? WINS.easeBack(k) : 1;
    c.translate(X, Y); c.scale(e, e);
    c.lineJoin = "round"; c.strokeStyle = A.O;
    c.fillStyle = "rgba(60,30,14,.2)"; A.rr(c, -w / 2 + 3, -h / 2 + 6, w, h, h * 0.3); c.fill();
    c.fillStyle = "#e2bb62"; A.rr(c, -w / 2, -h / 2, w, h, h * 0.3); c.fill(); c.lineWidth = 2.6; c.stroke();
    c.fillStyle = "#74482d"; A.rr(c, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, h * 0.24); c.fill(); c.lineWidth = 1.8; c.stroke();
    c.strokeStyle = "#8a5a3a"; c.lineWidth = 1.4;
    for (const f of [0.28, 0.6]) { c.beginPath(); c.moveTo(-w / 2 + 14, -h / 2 + h * f); c.bezierCurveTo(-w * 0.1, -h / 2 + h * f - 5, w * 0.1, -h / 2 + h * f + 5, w / 2 - 14, -h / 2 + h * f); c.stroke(); }
    c.fillStyle = "#a8823a"; for (const sx of [-1, 1]) for (const sy of [-1, 1]) { c.beginPath(); c.arc(sx * (w / 2 - 12), sy * (h / 2 - 12), 2.4, 0, Math.PI * 2); c.fill(); }
    c.restore();
  }
  // a house star: flat gold, the one outline, a deeper facet on one side and a small shine
  function niceStar(c, X, Y, r, on) {
    const pts = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.5 : r; pts.push([X + Math.cos(a) * rr, Y + Math.sin(a) * rr]); }
    const path = () => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
    c.save();
    c.lineJoin = "round";
    if (on) { c.fillStyle = "rgba(60,30,14,.18)"; c.translate(r * 0.06, r * 0.14); path(); c.fill(); c.translate(-r * 0.06, -r * 0.14); }
    path(); c.fillStyle = on ? "#f6cd57" : "#efe3cf"; c.fill();
    if (on) {
      c.save(); path(); c.clip();
      c.fillStyle = "#e3ad3c"; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + r * 1.2, Y - r * 0.15); c.lineTo(X + r * 1.2, Y + r * 1.2); c.lineTo(X - r * 0.35, Y + r * 1.2); c.closePath(); c.fill();
      c.restore();
      c.fillStyle = "#fff4cc"; c.beginPath(); c.ellipse(X - r * 0.2, Y - r * 0.3, r * 0.15, r * 0.085, -0.7, 0, Math.PI * 2); c.fill();
    }
    path(); c.lineWidth = Math.max(2, r * 0.13); c.strokeStyle = on ? A.O : "#cdb79a"; c.stroke();
    c.restore();
  }
  // the shot's name on a cream plaque with rose ribbon tails
  function plaque(c, P, t) {
    const rm = reduced(), k = rm ? clamp(t / 0.3, 0, 1) : clamp(t / 0.45, 0, 1);
    if (k <= 0) return;
    const big = V.w > 700 && V.h > 560 ? 1.25 : V.h < 420 ? 0.82 : 1;
    const fs = 27 * big, fs2 = 15 * big;
    c.save();
    c.font = `600 ${fs}px Fredoka, system-ui, sans-serif`; const w1 = c.measureText(P.title).width;
    c.font = `500 ${fs2}px Fredoka, system-ui, sans-serif`; const w2 = c.measureText(P.sub).width;
    const w = Math.min(V.w * 0.84, Math.max(w1, w2) + 64 * big), h = fs * 1.2 + fs2 * 1.3 + 24 * big;
    const X = V.w / 2, Y = Math.max(h / 2 + 10, V.h * 0.17);
    // a drop and a little settle (or a calm fade)
    const e = rm ? 1 : k < 1 ? 1 - Math.pow(1 - k, 3) * Math.cos(k * 7) * (1 - k) : 1;
    c.globalAlpha = rm ? k : clamp(k * 3, 0, 1);
    c.translate(X, Y - (rm ? 0 : (1 - Math.min(1, e)) * 46));
    // ribbon tails, each with its fold tucked behind the board
    c.lineJoin = "round"; c.lineWidth = 2.6; c.strokeStyle = A.O;
    for (const sd of [-1, 1]) {
      const x0 = sd * (w / 2 - 12), x1 = sd * (w / 2 + 26 * big), y0 = -h * 0.06, y1 = h * 0.5;
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y0 + 6); c.lineTo(x1 - sd * 10 * big, (y0 + y1) / 2 + 5); c.lineTo(x1, y1 + 8); c.lineTo(x0, y1); c.closePath();
      c.fillStyle = "#a86466"; c.fill(); c.stroke();
      c.fillStyle = "#7f4547"; c.beginPath(); c.moveTo(sd * (w / 2 - 2), y1 - 2); c.lineTo(sd * (w / 2 + 10 * big), y1 + 3); c.lineTo(sd * (w / 2 - 2), y1 + 8); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = "#c98478"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x0 + sd * 8, y0 + 6); c.lineTo(x1 - sd * 4, y0 + 10); c.stroke();
      c.strokeStyle = A.O; c.lineWidth = 2.6;
    }
    // the board: a brass frame round a walnut panel, rivets at the corners
    const rr = (x, y, ww, hh, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + ww, y, x + ww, y + hh, r); c.arcTo(x + ww, y + hh, x, y + hh, r); c.arcTo(x, y + hh, x, y, r); c.arcTo(x, y, x + ww, y, r); c.closePath(); };
    c.fillStyle = "rgba(60,30,14,.25)"; rr(-w / 2 + 2, -h / 2 + 6, w, h, 16); c.fill();
    c.fillStyle = "#e2bb62"; rr(-w / 2, -h / 2, w, h, 16); c.fill(); c.lineWidth = 3; c.stroke();
    c.strokeStyle = "#f1d58a"; c.lineWidth = 2; c.beginPath(); c.moveTo(-w / 2 + 14, -h / 2 + 3.5); c.lineTo(w / 2 - 14, -h / 2 + 3.5); c.stroke();
    c.fillStyle = "#74482d"; rr(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14, 11); c.fill(); c.strokeStyle = A.O; c.lineWidth = 2; c.stroke();
    c.strokeStyle = "#8a5a3a"; c.lineWidth = 1.4;
    for (const f of [0.3, 0.72]) { const yy = -h / 2 + h * f; c.beginPath(); c.moveTo(-w / 2 + 16, yy); c.bezierCurveTo(-w * 0.15, yy - 4, w * 0.15, yy + 4, w / 2 - 16, yy); c.stroke(); }
    c.fillStyle = "#a8823a"; for (const sx2 of [-1, 1]) for (const sy2 of [-1, 1]) { c.beginPath(); c.arc(sx2 * (w / 2 - 3.5), sy2 * (h / 2 - 3.5), 2.2, 0, Math.PI * 2); c.fill(); }
    // a brass medallion with a star, set on the top edge
    const mr = 13 * big;
    c.fillStyle = "#e2bb62"; c.strokeStyle = A.O; c.lineWidth = 2.4; c.beginPath(); c.arc(0, -h / 2, mr, 0, Math.PI * 2); c.fill(); c.stroke();
    c.strokeStyle = "#a8823a"; c.lineWidth = 1.4; c.beginPath(); c.arc(0, -h / 2, mr * 0.74, 0, Math.PI * 2); c.stroke();
    niceStar(c, 0, -h / 2 + 0.5, mr * 0.62, true);
    c.textAlign = "center"; c.textBaseline = "middle";
    const ty = -h / 2 + 11 * big + fs * 0.62;
    c.fillStyle = "#fff4dc"; c.font = `600 ${fs}px Fredoka, system-ui, sans-serif`; c.fillText(P.title, 0, ty, w - 40);
    c.fillStyle = "#f1d58a"; c.font = `500 ${fs2}px Fredoka, system-ui, sans-serif`; c.fillText(P.sub, 0, h / 2 - 10 * big - fs2 * 0.6, w - 40);
    // two little diamonds either side of the title
    const tw = Math.min(w - 40, w1) / 2 + 12 * big;
    c.fillStyle = "#e2bb62"; for (const sd of [-1, 1]) { const dx = sd * Math.min(tw, w / 2 - 14); c.beginPath(); c.moveTo(dx, ty - 5); c.lineTo(dx + 4, ty); c.lineTo(dx, ty + 5); c.lineTo(dx - 4, ty); c.closePath(); c.fill(); }
    c.restore();
  }
  // the parts of the show drawn over the table; fin = the finished scene (after the show, behind the card and for "Admire it")
  function drawScene(c, s, t, fin) {
    const B = stageBits(), rm = s.rm, R = T.r * V.s;
    // the lights go down and the lamp's pool sweeps in from the lamp's corner onto the felt
    const da = fin ? 1 : rm ? clamp(t / 0.6, 0, 1) : WINS.easeOut(t / 0.9);
    const sk = fin || rm ? 1 : WINS.easeOut((t - 0.15) / 1.35);
    const sp = { x: lerp(-V.w * 0.12, B.spot.x, sk), y: lerp(-V.h * 0.08, B.spot.y, sk), rx: lerp(B.spot.rx * 0.3, B.spot.rx, sk), ry: lerp(B.spot.rx * 0.3, B.spot.ry, sk) };
    WINS.dim(c, V.w, V.h, sp, da);
    if (s.kind === "trick") {
      const bk = fin ? 1 : (t - s.starAt[0] + 0.5) / 0.4;
      starBoard(c, bk);
      const sz = starSize();
      for (let i = 0; i < 3; i++) {
        const t0 = s.starAt[i], q = fin ? 9 : (t - t0) / (rm ? 0.3 : 0.28);
        if (q <= 0) continue;
        const X = V.w / 2 + (i - 1) * sz * 1.2, Y0 = starY(), on = i < G.stars;
        let Y = Y0, sc = 1, a = 1;
        if (rm) a = clamp(q, 0, 1);
        else if (q < 1) { Y = Y0 - (1 - q * q) * sz * 1.4; a = clamp(q * 3, 0, 1); }
        else { const b = (t - t0 - 0.28) / 0.3; if (b < 1) sc = 1 + 0.16 * Math.sin(b * Math.PI) * (on ? 1 : 0.4); }
        c.globalAlpha = a; niceStar(c, X, Y, (sz / 2) * sc * 0.9, on); c.globalAlpha = 1;
      }
    }
    // the confetti falls behind the trophy and the friend, so it never covers a face or the words
    for (const p of s.conf) WINS.bit(c, p);
    // the brass trophy rises on its plinth
    if (s.tr) {
      const k = fin ? 1 : (t - s.tr.at) / (rm ? 0.5 : 0.8);
      if (k > 0) {
        c.save();
        if (rm) c.globalAlpha = clamp(k, 0, 1);
        const y = rm || fin ? B.tY : B.tY + (1 - WINS.easeBack(k)) * B.tH * 1.15;
        WINS.trophy(c, B.tX, y, B.tH, s.tr.lines, fin || s.tr.glint < 0 ? -1 : (t - s.tr.glint) / 0.9);
        c.restore();
      }
    }
    // the friend no longer pops up over the show (Jaime, 2026-12-28: no cheering friends on win screens, grown-up
    // not kiddish). Their moments' sounds and confetti still play on the same beats (above); only the drawing is gone.
    if (s.fr && SHOW_FRIEND) {
      const k = fin ? 1 : (t - s.fr.at) / (rm ? 0.5 : 0.7);
      if (k > 0) {
        let hop = 0, dip = 0;
        if (!fin) {
          for (const h of s.fr.hops) { const q = (t - h) / 0.42; if (q > 0 && q < 1) hop += Math.sin(q * Math.PI) * B.fH * 0.1; }
          for (const h of s.fr.bows) { const q = (t - h) / 1.1; if (q > 0 && q < 1) dip = Math.sin(q * Math.PI); }
        }
        const lean = rm || fin ? 0 : Math.sin(t * 2.1) * 0.035 * clamp(k, 0, 1);
        c.save();
        if (rm) c.globalAlpha = clamp(k, 0, 1);
        const y = rm || fin ? B.fY : B.fY + (1 - WINS.easeBack(k)) * B.fH * 1.1;
        WINS.friend(c, CHEER[s.fr.id], B.fX, y, B.fH, { hop, lean, dip }, s.fr.cue);
        c.restore();
        if (s.fr.says && !fin) {
          const bk = (t - s.fr.saysAt) / 0.35, gone = s.fr.saysAt + 3.2;
          if (bk > 0 && t < gone + 0.3) {
            c.save(); c.globalAlpha = clamp((gone + 0.3 - t) / 0.3, 0, 1);
            WINS.bubble(c, B.fX + B.fH * 0.12, B.fY - B.fH * 0.98, s.fr.says, clamp(B.fH * 0.1, 16, 24), bk, V.w);
            c.restore();
          }
        }
      }
    }
    for (const w of s.twk) WINS.twinkle(c, w.x, w.y, w.r, w.t);
    // and the gold frame closes in round it all
    const fk = fin ? 1 : (t - s.frameAt) / (rm ? 0.6 : 0.8);
    if (rm && !fin) { c.save(); c.globalAlpha = clamp(fk, 0, 1); WINS.frame(c, V.w, V.h, fk > 0 ? 1 : 0); c.restore(); }
    else WINS.frame(c, V.w, V.h, fk);
  }
  function drawShowLayer() {
    sx.setTransform(1, 0, 0, 1, 0, 0); sx.clearRect(0, 0, sh.width, sh.height);
    const s = show || (G && G.fin && (phase === "card") ? G.fin : null);
    if (!s) return;
    sx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
    const R = T.r * V.s, fin = !show;
    if (s.kind !== "soft") drawScene(sx, s, s.t, fin);
    if (fin) return;
    // gold rings out of the pocket
    for (const r of s.rings) {
      const k = (s.t - r.at) / 0.9; if (k <= 0 || k >= 1) continue;
      const [X, Y] = map(PHY.POCKETS[r.pk].x, PHY.POCKETS[r.pk].y), e = 1 - Math.pow(1 - k, 2);
      sx.globalAlpha = 1 - k;
      sx.beginPath(); sx.arc(X, Y, R * (1.1 + 3.6 * e), 0, Math.PI * 2);
      sx.strokeStyle = A.O; sx.lineWidth = Math.max(3.5, R * 0.34); sx.stroke();
      sx.strokeStyle = "#f6cd57"; sx.lineWidth = Math.max(2, R * 0.2); sx.stroke();
    }
    sx.globalAlpha = 1;
    for (const f of s.fleck) {
      sx.save(); sx.translate(f.x, f.y); sx.rotate(Math.PI / 4); sx.globalAlpha = clamp(1.4 - f.t / 0.65, 0, 1);
      sx.fillStyle = "#f6cd57"; sx.strokeStyle = A.O; sx.lineWidth = 1.2;
      sx.fillRect(-f.s / 2, -f.s / 2, f.s, f.s); sx.strokeRect(-f.s / 2, -f.s / 2, f.s, f.s); sx.restore();
    }
    sx.globalAlpha = 1;
    if (s.plaque) plaque(sx, s.plaque, s.t - s.plaque.at);
  }
  function endShow(quiet) {
    if (!show) return;
    const fin = show; show = null;
    $("skip").classList.remove("on");
    drawShowLayer();
    if (quiet) return;
    // the finished scene stays behind the card, for "Admire it": the heart (or crown) of balls, the cue ball, the friend,
    // the trophy and the frame
    if (fin.kind !== "soft") {
      G.fin = fin; fin.conf = []; fin.twk = []; fin.fleck = [];
      if (fin.parade) G.heart = fin.parade.map((p) => [p.x, p.y, p.n]);
    }
    phase = "card"; SND.music.rest(false);
    endCard();
  }
  function endCard() {
    const pills = $("endPills"), btns = $("endBtns"); pills.innerHTML = ""; btns.innerHTML = "";
    const pill = (t, cls = "") => { const p = document.createElement("span"); p.className = "pill " + cls; p.textContent = t; pills.appendChild(p); };
    const btn = (t, cls, fn) => { const b = document.createElement("button"); b.className = "btn " + cls; b.textContent = t; b.addEventListener("click", fn); btns.appendChild(b); };
    $("endFace").hidden = true; $("admireBtn").hidden = false;
    if (G.mode === "eight") {
      const F = E8.friend(G.pal);
      $("endTitle").textContent = G.won ? "You won!" : "Good game!";
      $("endStars").hidden = true;
      $("endFace").hidden = false; $("endFace").innerHTML = FACE[F.id];
      $("endSub").textContent = `${F.name}: "${G.won ? F.lose : F.win}"${G.won ? "" : " Rematch?"}`;
      btn("Done", "", menu); btn("Rematch", "primary", () => startEight(F.id));
      $("admireBtn").hidden = !G.won;
    } else if (G.mode === "clear") {
      $("endTitle").textContent = "Table cleared!";
      $("endStars").hidden = true;
      pill(`${G.shots} shot${G.shots === 1 ? "" : "s"}`);
      const best = SAVE.best["r" + G.rack];
      if (G.newBest && SAVE.cleared > 1) pill("New best!", "best"); else if (best && !G.newBest) pill(`Best ${best}`);
      $("endSub").textContent = pick(["Pepper's putting the kettle on for a victory cuppa.", "Every ball potted. What a lovely game.", "That's the whole rack! Another?"]);
      btn("Done", "", menu); btn("Play again", "primary", () => startClear(G.rack));
    } else {
      const L = LEVELS[G.lvl];
      $("endTitle").textContent = L.name;
      $("endStars").hidden = false; $("endStars").innerHTML = [0, 1, 2].map((k) => A.star(k < G.stars, 40)).join("");
      pill(`${G.shots} shot${G.shots === 1 ? "" : "s"}`);
      $("endSub").textContent = G.stars === 3 ? "Spot on!" : `Three stars in ${L.par} shot${L.par === 1 ? "" : "s"}. Have another go any time.`;
      btn("Try again", "", () => startTrick(G.lvl));
      if (G.lvl < LEVELS.length - 1) btn("Next shot", "primary", () => startTrick(G.lvl + 1));
      else btn("All shots", "primary", levelsCard);
    }
    showCard("endCard"); cardAt = performance.now();
    SND.card(0.05);
    draw();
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

  // keyboard: arrows aim, Up and Down set the strength, Space shoots
  let keyAim = null;
  document.addEventListener("keydown", (e) => {
    if (show && ["Enter", " ", "Escape"].includes(e.key)) { skip(e); return; }
    if (phase !== "aim" || document.querySelector("dialog[open]") || !G) return;
    if (e.target && e.target.closest && e.target.closest("button, input")) return;
    const turn = e.shiftKey ? 5 : 1;
    if (!keyAim) keyAim = { a: Math.atan2(aim.dy, aim.dx), p: 0.45 };
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") keyAim.a += (e.key === "ArrowLeft" ? -1 : 1) * turn * Math.PI / 180 * (V.portrait ? -1 : 1);
    else if (e.key === "ArrowUp" || e.key === "ArrowDown") keyAim.p = clamp(keyAim.p + (e.key === "ArrowUp" ? 0.05 : -0.05), 0.05, 1);
    else if (e.key === " " || e.key === "Enter") { e.preventDefault(); const k = keyAim; keyAim = null; aim.on = false; shoot(Math.cos(k.a), Math.sin(k.a), k.p); return; }
    else return;
    e.preventDefault();
    aim.dx = Math.cos(keyAim.a); aim.dy = Math.sin(keyAim.a); aim.p = keyAim.p; aim.on = true; aim.id = "key"; aim.x0 = aim.x = aim.y0 = aim.y = 0;
  });

  // ---------------- the loop ----------------
  let last = 0, manual = false;
  function update(dt) {
    lastDt = dt;
    if (G) for (const b of G.balls) if (b.pop) { b.pop += dt / 0.3; if (b.pop >= 1) b.pop = 0; }
    if (phase === "roll") roll(dt);
    if (phase === "bot" && bot) runBot(dt);
    if (show) updateShow(dt);
    draw();
    drawShowLayer();
  }
  function loop(ts) {
    requestAnimationFrame(loop);
    if (manual) return;
    const dt = Math.min(1 / 30, (ts - last) / 1000 || 0); last = ts;
    if (document.hidden) return;
    update(dt);
  }
  // after a win, the heart of balls stays on the felt behind the card ("Admire it")
  function heartBalls(c) {
    const R = T.r * V.s;
    G.heart.forEach(([x, y, n], i) => { const [X, Y] = map(x, y); A.ball(c, n || i + 1, X, Y, R); });
  }

  // ---------------- buttons and sheets ----------------
  $("shotsIcon").innerHTML = A.ICON_CUE; $("leftIcon").innerHTML = A.ICON_RACK; $("restartBtn").innerHTML = A.ICON_RESTART;
  $("orn").innerHTML = A.ORN;
  $("howCards").querySelectorAll("[data-how]").forEach((f) => { f.innerHTML = A.howto(+f.dataset.how); });
  // the rack chips just pick (no new card): the rack behind the card changes to match
  function setRack(n) {
    SAVE.rack = n; persist();
    $("rack6").setAttribute("aria-pressed", String(n === 6)); $("rack15").setAttribute("aria-pressed", String(n === 15));
    newClear(n); G.preview = true; hud(); draw();
  }
  $("rack6").addEventListener("click", () => setRack(6));
  $("rack15").addEventListener("click", () => setRack(15));
  $("clearBtn").addEventListener("click", () => startClear(SAVE.rack));
  $("trickBtn").addEventListener("click", levelsCard);
  $("eightBtn").addEventListener("click", palsCard);
  $("palsBack").addEventListener("click", menu);
  $("levelsBack").addEventListener("click", menu);
  $("contBtn").addEventListener("click", () => { if (SAVE.cur) { restore(SAVE.cur); begin(); } });
  $("restartBtn").addEventListener("click", () => {
    if (!G || G.preview || phase === "menu") { menu(); return; }
    if (phase === "show") { endShow(true); }
    if (G.mode === "trick") { startTrick(G.lvl); return; }
    const eight = G.mode === "eight";
    if (G.shots === 0 || phase === "card") { if (eight) startEight(G.pal); else startClear(G.rack); return; }
    $("confirmTitle").textContent = eight ? "A new game?" : "A fresh rack?";
    $("confirmSub").textContent = eight ? "The balls go back in the triangle and this game starts over." : "The balls go back in the triangle and the shots start again.";
    $("yesBtn").textContent = eight ? "New game" : "Fresh rack";
    if (phase === "aim" || phase === "roll" || phase === "bot") showCard("confirmCard");
  });
  $("noBtn").addEventListener("click", () => { hideCards(); });
  $("yesBtn").addEventListener("click", () => { if (G.mode === "eight") startEight(G.pal); else startClear(G.rack); });
  $("admireBtn").addEventListener("click", () => { $("endCard").hidden = true; $("admireBack").hidden = false; });
  $("admireBack").addEventListener("click", () => { $("admireBack").hidden = true; showCard("endCard"); });
  // a tap around the end card closes it, the same as Admire it (wins.md); a tap on the card or a button does what it
  // did. A tap in the card's first moment is ignored, so the tap that skipped the show never closes the card it brought.
  let cardAt = 0;
  document.addEventListener("click", (e) => {
    if ($("endCard").hidden || $("admireBtn").hidden || performance.now() - cardAt < 400) return;
    if (e.target.closest("#endCard, button, a, input, select, label, dialog")) return;
    $("admireBtn").click();
  });
  $("helpBtn").addEventListener("click", () => { $("help").showModal(); $("help").scrollTop = 0; });
  $("setBtn").addEventListener("click", () => {
    $("optSound").checked = SND.on; $("optMusic").checked = SND.music.on;
    $("menuBtn").hidden = phase === "menu";
    $("settings").showModal();
  });
  $("optSound").addEventListener("change", (e) => { SND.set(e.target.checked); SAVE.sound = e.target.checked; persist(); if (e.target.checked) SND.tap(); });
  $("optMusic").addEventListener("change", (e) => { SAVE.music = e.target.checked; SND.music.set(SAVE.music); persist(); });
  $("menuBtn").addEventListener("click", () => { $("settings").close(); keep(); menu(); });
  $("help").addEventListener("click", () => $("help").close());
  $("settings").addEventListener("click", (e) => { if (e.target === $("settings")) $("settings").close(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) keep(); });
  window.addEventListener("pagehide", keep);
  let rt = 0;
  const refit = () => { clearTimeout(rt); rt = setTimeout(layout, 60); };
  window.addEventListener("resize", refit);
  if (window.ResizeObserver) new ResizeObserver(refit).observe(stage);

  // ---------------- for the test robot and the picture captures (this computer only) ----------------
  window.__bl = {
    T, LEVELS, get phase() { return phase; }, get G() { return G; }, get save() { return SAVE; }, get show() { return show; }, V, map, unmap,
    shoot: (deg, p) => { if (phase !== "aim") return false; shoot(Math.cos(deg * Math.PI / 180), Math.sin(deg * Math.PI / 180), p); return true; },
    manual(on) { manual = !!on; }, tick(dt) { update(dt); },
    settleNow() { let n = 0; while (phase === "roll" && n++ < 6000) update(1 / 60); return phase; },
  };
  if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) {
    // pose: a still table with chosen balls ([n, x, y]) and an aim to show
    window.__bl.pose = (list, aimAt) => {
      document.querySelectorAll("dialog[open]").forEach((d) => d.close());
      if (!G || G.preview) { newClear(15); }
      G.preview = false;
      G.balls = list.map(([n, x, y, t]) => { const b = PHY.ball(n, x, y); b.t = !!t; return b; });
      hideCards(); phase = "aim"; hud();
      if (aimAt) { aim.on = true; aim.id = "pose"; aim.dx = Math.cos(aimAt[0] * Math.PI / 180); aim.dy = Math.sin(aimAt[0] * Math.PI / 180); aim.p = aimAt[1]; }
      draw(); return true;
    };
    // win: clear the table at once, so the big show plays
    window.__bl.win = (mode = "clear") => {
      document.querySelectorAll("dialog[open]").forEach((d) => d.close());
      if (mode === "eight" || mode === "eightLose") { if (!(G && G.mode === "eight")) { newEight(SAVE.eight.pal, "p"); G.shots = 19; } hideCards(); phase = "aim"; win8(mode === "eight" ? "p" : "f"); return true; }
      if (mode === "clear") { newClear(15); G.shots = 23; } else { newTrick(0); G.shots = 1; }
      hideCards(); phase = "aim";
      for (const b of G.balls) if (b.n > 0) b.on = false;
      win(); return true;
    };
    window.__bl.note = note;
    window.__bl.startTrick = startTrick; window.__bl.startClear = startClear;
    // 8-ball: start a game (who breaks), or end one at once ("eight": you win, "eightLose": the friend wins)
    window.__bl.eight = (pal = "tumble", brk = "p") => { document.querySelectorAll("dialog[open]").forEach((d) => d.close()); newEight(pal, brk); begin(); return true; };
    Object.defineProperty(window.__bl, "bot", { get: () => bot });
    // aimAt: show the cue and the guide as if a finger were pulling back (for the picture captures)
    window.__bl.aimAt = (deg, p) => { aim.on = p > 0; aim.id = "pose"; aim.dx = Math.cos(deg * Math.PI / 180); aim.dy = Math.sin(deg * Math.PI / 180); aim.p = p; draw(); return true; };
  }

  // ---------------- off we go ----------------
  bakedPepper();
  layout(); menu();
  if (document.fonts && document.fonts.load) document.fonts.load("600 20px Fredoka").then(() => layout()).catch(() => {});
  loadVisit().then((v) => { VISIT = v; livePepper(); liveFaces(); });
  if (!SAVE.seenHelp) { SAVE.seenHelp = true; persist(); $("help").showModal(); }
  requestAnimationFrame(loop);
})();
