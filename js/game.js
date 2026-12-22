// The game: drawing the carousels, spinning by drag or button, undo, hints, levels, Endless, saving, the win.
(() => {
  "use strict";
  const E = window.CarouselEngine, TH = window.THEME, LEVELS = window.LEVELS;
  const $ = (id) => document.getElementById(id);
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const U = 100;                         // a carousel's radius in board units
  const O = "#7a4e32";
  const NS = "http://www.w3.org/2000/svg";
  const KEY = "carousel:v1";
  const DIFFS = {
    easy: { name: "Easy", shape: "duo8", lo: 3, hi: 5 },
    medium: { name: "Medium", shape: "trio6", lo: 5, hi: 7 },
    hard: { name: "Hard", shape: "trio12", lo: 10, hi: 13 },
  };
  const RING_NAME = (r) => TH.COLOURS[r].name;

  // the working name, used everywhere from one place
  document.title = `${TH.name} · ${TH.tag}`;
  $("game-name").textContent = TH.name;
  $("game-tag").textContent = TH.tag;
  $("ornament").innerHTML = TH.ornament();
  $("r-art").innerHTML = TH.ribbonArt();
  $("favicon").href = TH.favicon;

  // ---------- saved state ----------
  const blank = () => ({ mode: "levels", diff: "easy", level: 0, games: {}, stars: {}, endless: {}, opts: { sound: true }, seenHelp: false });
  let S;
  try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch { S = blank(); }
  S.opts = Object.assign(blank().opts, S.opts || {});
  if (!["levels", "endless"].includes(S.mode)) S.mode = "levels";
  if (!DIFFS[S.diff]) S.diff = "easy";
  if (!(S.level >= 0 && S.level < LEVELS.length)) S.level = 0;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private browsing: play on without saving */ } };
  SND.set(S.opts.sound);
  ["pointerdown", "keydown"].forEach((ev) => document.addEventListener(ev, () => SND.unlock(), { once: true, capture: true }));
  if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => SND.tap());

  // ======================================================================================
  // The board: decks, rim lights, ribbon poles, horses. Used by the game and by the How to play demo.
  // ======================================================================================
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function makeBoard(svg, shapeName, startState) {
    const sh = E.shape(shapeName);
    const hr = Math.min(0.27, sh.minGap * 0.46) * U;           // a spot's radius
    const step = 360 / sh.n;
    const rings = sh.rings.map((r, i) => ({ i, cx: r.cx * U, cy: r.cy * U, ids: r.ids, off: r.off, rot: 0 }));
    const P = sh.spots.map((p) => ({ x: p.x * U, y: p.y * U }));
    const inner = U - hr * 1.18, outer = U + hr * 1.18;

    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    rings.forEach((r) => { x0 = Math.min(x0, r.cx - outer); x1 = Math.max(x1, r.cx + outer); y0 = Math.min(y0, r.cy - outer); y1 = Math.max(y1, r.cy + outer); });
    const pad = 18;   // room for the hint arrow round the outside
    const vb = { x: x0 - pad, y: y0 - pad, w: x1 - x0 + 2 * pad, h: y1 - y0 + 2 * pad };
    svg.setAttribute("viewBox", `${vb.x.toFixed(1)} ${vb.y.toFixed(1)} ${vb.w.toFixed(1)} ${vb.h.toFixed(1)}`);
    svg.innerHTML = "";

    const circ = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
    // carousel floors: all the fills first, then all the outlines, so every edge shows where they overlap
    const gDeck = el("g", { class: "decks" }, svg);
    rings.forEach((r) => {
      r.deck = el("path", { d: circ(r.cx, r.cy, outer) + circ(r.cx, r.cy, inner), "fill-rule": "evenodd", fill: TH.COLOURS[r.i].deck, class: "deck" }, gDeck);
    });
    rings.forEach((r) => el("path", { d: circ(r.cx, r.cy, outer) + circ(r.cx, r.cy, inner), fill: "none", stroke: O, "stroke-width": 2.2, class: "deck-edge" }, gDeck));
    // centre posts, small enough to keep clear of the other carousels' horses
    rings.forEach((r) => {
      let near = Infinity;
      P.forEach((p, id) => { if (!r.ids.includes(id)) near = Math.min(near, Math.hypot(p.x - r.cx, p.y - r.cy)); });
      const pr = Math.max(5, Math.min(U * 0.16, near - hr * 1.18 - 6));
      r.post = el("g", { class: "post" }, gDeck);
      el("circle", { cx: r.cx, cy: r.cy, r: pr, fill: TH.COLOURS[r.i].body, stroke: O, "stroke-width": 2 }, r.post);
      el("circle", { cx: r.cx, cy: r.cy, r: pr * 0.42, fill: "#fff3d6", stroke: O, "stroke-width": 1.6 }, r.post);
    });
    // rim lights, between the horses; they turn with the carousel and light up when it is sorted
    const gLights = el("g", { class: "lights" }, svg);
    rings.forEach((r) => {
      r.lightG = el("g", {}, gLights);
      r.bulbs = [];
      for (let k = 0; k < sh.n; k++) {
        const a = (r.off + (k + 0.5) * step) * Math.PI / 180;
        r.bulbs.push(el("circle", { cx: r.cx + outer * Math.cos(a), cy: r.cy + outer * Math.sin(a), r: 3.4, class: "bulb", stroke: O, "stroke-width": 1.4, style: `animation-delay:${(k % 4) * 0.25}s` }, r.lightG));
      }
    });
    // ribbon poles: each spot's ring shows the colour of the horse that belongs there
    const gPoles = el("g", { class: "poles" }, svg);
    const poles = P.map((p, id) => {
      const c = +sh.target[id];
      return el("circle", { cx: p.x, cy: p.y, r: hr, fill: TH.COLOURS[c].pole, stroke: O, "stroke-width": 1.8, class: "pole" }, gPoles);
    });
    // the hint arrow lives under the horses
    const gHint = el("g", { class: "hint-arc" }, svg);
    // horses
    const gHorses = el("g", { class: "horses" }, svg);
    const s = (hr * 0.9) / 21;
    let horseAt = [];
    function placeHorses(state) {
      gHorses.innerHTML = "";
      horseAt = [...state].map((ch, id) => {
        const g = el("g", { class: "horse" }, gHorses);
        const b = el("g", { class: "hb" }, g);
        b.innerHTML = TH.horse(+ch, { w: 1.6 / s * 0.9 });
        return { c: +ch, g, b, k: id };
      });
    }
    // tags: the little shape for the colour that belongs on each spot, pinned on top so the horse never hides it
    const gTags = el("g", { class: "tags" }, svg);
    P.forEach((p, id) => {
      const c = +sh.target[id], a = Math.PI / 4, d = hr * 0.84, tr = hr * 0.34;
      const x = p.x + d * Math.cos(a), y = p.y + d * Math.sin(a);
      const t = el("g", { class: "tag" }, gTags);
      el("circle", { cx: x, cy: y, r: tr, fill: TH.COLOURS[c].pole, stroke: O, "stroke-width": 1.4 }, t);
      t.insertAdjacentHTML("beforeend", TH.mark(c, x, y, tr / 7.2));
    });

    let state = startState;
    placeHorses(state);

    // where a spot is when ring r has turned by rot degrees
    function rotPt(r, p, rot) {
      const a = rot * Math.PI / 180, dx = p.x - r.cx, dy = p.y - r.cy;
      return { x: r.cx + dx * Math.cos(a) - dy * Math.sin(a), y: r.cy + dx * Math.sin(a) + dy * Math.cos(a) };
    }
    let active = -1;   // the ring that is turning right now
    const bobAmp = hr * 0.32;
    function render() {
      horseAt.forEach((h, id) => {
        let p = P[id], bob = 0;
        if (active >= 0) {
          const r = rings[active], k = r.ids.indexOf(id);
          if (k >= 0 && r.rot) {
            p = rotPt(r, p, r.rot);
            const sn = Math.sin(Math.PI * r.rot / step);
            bob = reduced() ? 0 : -bobAmp * sn * sn * (k % 2 ? 1 : -0.55);
          }
        }
        h.g.setAttribute("transform", `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)})`);
        h.b.setAttribute("transform", `translate(0 ${bob.toFixed(2)}) scale(${s.toFixed(4)})`);
      });
      rings.forEach((r) => r.lightG.setAttribute("transform", r.rot ? `rotate(${r.rot.toFixed(2)} ${r.cx} ${r.cy})` : ""));
    }
    function setRot(ri, rot) {
      if (active >= 0 && active !== ri) rings[active].rot = 0;
      active = ri; rings[ri].rot = rot; render();
    }
    // move the horses for real: dir +1 = one spot clockwise
    function commit(ri, dir) {
      const ids = rings[ri].ids, n = ids.length, next = horseAt.slice();
      for (let k = 0; k < n; k++) next[ids[(k + dir + n) % n]] = horseAt[ids[k]];
      horseAt = next;
      state = E.spin(sh, state, ri, dir);
      rings[ri].rot = 0; active = -1;
      render();
    }
    function reset(st) { state = st; rings.forEach((r) => { r.rot = 0; }); active = -1; placeHorses(st); render(); }
    // which spots hold the right horse, and which carousels are fully sorted
    function refresh() {
      horseAt.forEach((h, id) => h.g.classList.toggle("ok", h.c === +sh.target[id]));
      rings.forEach((r) => {
        const done = r.ids.every((id) => state[id] === sh.target[id]);
        r.lightG.classList.toggle("lit", done);
        r.done = done;
      });
    }
    // a hint: an arrow arc along the ring, in the direction to turn
    function showArc(ri, dir) {
      gHint.innerHTML = "";
      if (ri < 0) return;
      const r = rings[ri], sweep = Math.PI * 0.62;
      // put the arc on the carousel's outer side (away from the middle of the whole board)
      let mx = 0, my = 0; rings.forEach((q) => { mx += q.cx; my += q.cy; }); mx /= rings.length; my /= rings.length;
      const out = rings.length > 1 ? Math.atan2(r.cy - my, r.cx - mx) : -Math.PI / 2;
      const b0 = out - dir * sweep / 2, b1 = out + dir * sweep / 2, R2 = outer + 7;
      const pt = (a) => [r.cx + R2 * Math.cos(a), r.cy + R2 * Math.sin(a)];
      const [sx, sy] = pt(b0), [ex, ey] = pt(b1);
      const d = `M${sx.toFixed(1)} ${sy.toFixed(1)}A${R2} ${R2} 0 0 ${dir > 0 ? 1 : 0} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
      el("path", { d, class: "arc-o" }, gHint);
      el("path", { d, class: "arc-i" }, gHint);
      // arrow head at the end, pointing along the turn
      const ta = b1 + dir * Math.PI / 2, hx = Math.cos(ta), hy = Math.sin(ta), nx = Math.cos(b1), ny = Math.sin(b1), L = 11, W = 8;
      el("path", { d: `M${(ex + hx * L).toFixed(1)} ${(ey + hy * L).toFixed(1)}L${(ex + nx * W).toFixed(1)} ${(ey + ny * W).toFixed(1)}L${(ex - nx * W).toFixed(1)} ${(ey - ny * W).toFixed(1)}Z`, class: "arc-head" }, gHint);
    }
    render(); refresh();
    return {
      sh, hr, step, rings, vb, P,
      get state() { return state; },
      get horseAt() { return horseAt; },
      setRot, commit, reset, render, refresh, showArc,
    };
  }

  // ======================================================================================
  // The game
  // ======================================================================================
  let B = null;              // the board
  let G = null;              // the current puzzle: { shape, start, par, sol, hist: [[ring, steps]...], spins, done }
  let busy = false;          // an animation is running
  const queue = [];          // spins waiting their turn (fast taps)
  const svg = $("svg");

  const gameKey = () => (S.mode === "levels" ? "L" + S.level : "E-" + S.diff);
  function puzzleFor() {
    if (S.mode === "levels") { const L = LEVELS[S.level]; return { shape: L.shape, start: L.start, par: L.par }; }
    const D = DIFFS[S.diff];
    for (let seed = (Math.random() * 2 ** 31) | 0; ; seed = (seed + 7919) >>> 0) { const p = E.generate(D.shape, D.lo, D.hi, seed); if (p) return p; }
  }
  function load(fresh) {
    let g = !fresh && S.games[gameKey()];
    if (!g || !E.SHAPES[g.shape]) {
      const p = puzzleFor();
      g = { shape: p.shape, start: p.start, par: p.par, hist: [], spins: 0, done: false };
      S.games[gameKey()] = g; save();
    }
    G = g;
    B = makeBoard(svg, G.shape, G.start);
    // replay the saved spins
    for (const [r, st] of G.hist) for (let i = 0; i < Math.abs(st); i++) B.commit(r, Math.sign(st));
    B.refresh();
    B.showArc(-1);
    buildSpinRow();
    fit();
    $("board").classList.toggle("won", !!G.done);
    hideRibbon();
    updateStatus();
    tip();
  }
  const spotsHome = () => E.score(B.sh, B.state);

  // ---------- status ----------
  function updateStatus() {
    $("spins").textContent = G.spins;
    $("par").textContent = G.par;
    $("num-lbl").textContent = S.mode === "levels" ? "level" : DIFFS[S.diff].name.toLowerCase();
    $("num").textContent = S.mode === "levels" ? S.level + 1 : (S.endless[S.diff] ? S.endless[S.diff].solved : 0) + 1;
    $("undo-btn").disabled = !G.hist.length || G.done;
    $("restart-btn").disabled = !G.hist.length;
    $("hint-btn").disabled = !!G.done;
    $("spins-pill").classList.toggle("over", G.spins > G.par && !G.done);
    renderModes();
  }
  function say(t) { $("hint").innerHTML = t; }
  const TIPS = [
    "Every horse wants the pole wearing its own colour. <b>Drag a carousel round</b>, or use the arrows under it.",
    "<b>Gold horses</b> belong where two carousels meet. Whichever carousel spins carries them along.",
    "Fixing one carousel can muddle its neighbour. <b>Undo</b> is free, and <b>Hint</b> shows the next spin.",
    "A carousel's lights come on when every horse on it is home.",
    "Try to finish in the fewest spins for three stars.",
  ];
  function tip() {
    if (G.done) { say("All sorted! Tap <b>Next</b> for another."); return; }
    const i = S.mode === "levels" ? Math.min(S.level, TIPS.length - 1) : 2 + ((G.start.charCodeAt(3) + G.start.length) % 3);
    say(TIPS[i]);
  }

  // ---------- fitting the board to the screen ----------
  function fit() {
    if (!B) return;
    const wrap = $("board-wrap"), w = wrap.clientWidth - 8, h = wrap.clientHeight - 8;
    const k = Math.max(120, Math.min(w / B.vb.w, h / B.vb.h) * B.vb.w);
    svg.style.width = Math.floor(k) + "px";
    svg.style.height = Math.floor(k * B.vb.h / B.vb.w) + "px";
  }
  new ResizeObserver(fit).observe($("board-wrap"));

  // ---------- spin buttons: one pair per carousel, left to right in board order ----------
  const ARROW = (dir) => `<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="${dir < 0 ? "translate(24 0) scale(-1 1)" : ""}">` +
    `<path d="M5.2 14.4A7 7 0 1 1 12 19" fill="none" stroke="${O}" stroke-width="5.4" stroke-linecap="round"/>` +
    `<path d="M5.2 14.4A7 7 0 1 1 12 19" fill="none" stroke="#fffaf3" stroke-width="2.4" stroke-linecap="round"/>` +
    `<path d="M14.6 15.4l-3.4 3.8 3.8 3.2" fill="none" stroke="${O}" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M14.6 15.4l-3.4 3.8 3.8 3.2" fill="none" stroke="#fffaf3" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;
  function buildSpinRow() {
    const row = $("spinrow");
    row.innerHTML = "";
    const order = B.rings.map((r) => r).sort((a, b) => a.cx - b.cx || a.cy - b.cy);
    for (const r of order) {
      const C = TH.COLOURS[r.i];
      const pair = document.createElement("div");
      pair.className = "spinpair";
      pair.style.setProperty("--c", C.body); pair.style.setProperty("--cd", C.mane); pair.style.setProperty("--cl", C.deck);
      pair.innerHTML =
        `<button class="spin" data-r="${r.i}" data-d="-1" aria-label="Spin the ${C.name} carousel anticlockwise">${ARROW(-1)}</button>` +
        `<span class="sw" aria-hidden="true"><svg viewBox="-8 -8 16 16">${TH.mark(r.i, 0, 0, 1.05, C.body)}</svg></span>` +
        `<button class="spin" data-r="${r.i}" data-d="1" aria-label="Spin the ${C.name} carousel clockwise">${ARROW(1)}</button>`;
      row.appendChild(pair);
    }
  }
  $("spinrow").addEventListener("click", (e) => {
    const b = e.target.closest(".spin");
    if (!b) return;
    request(+b.dataset.r, +b.dataset.d);
  });

  // ---------- spinning ----------
  const ease = (t) => { const c = 1.25; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };   // a gentle settle at the end
  function tween(ri, from, to, ms, fn = ease) {
    return new Promise((res) => {
      if (reduced()) ms = Math.min(ms, 90);
      const t0 = performance.now();
      const frame = (now) => {
        const t = Math.min(1, (now - t0) / ms);
        B.setRot(ri, from + (to - from) * fn(t));
        if (t < 1) requestAnimationFrame(frame); else res();
      };
      requestAnimationFrame(frame);
    });
  }
  function request(ri, dir) {
    if (!G || G.done) return;
    queue.push([ri, dir]);
    if (!busy) pump();
  }
  async function pump() {
    busy = true;
    while (queue.length && !G.done) {
      const [ri, dir] = queue.shift();
      clearHint();
      const fast = queue.length > 0;
      soundStep(1);
      await tween(ri, 0, dir * B.step, fast ? 180 : 360);
      B.commit(ri, dir);
      record(ri, dir);
      afterSpin();
    }
    busy = false;
  }
  function record(ri, steps) {
    const n = B.sh.n;
    steps = ((steps % n) + n) % n; if (steps > n / 2) steps -= n;
    if (!steps) return;
    // one drag is one undo step, however far it went; each button tap is its own
    G.hist.push([ri, steps]);
    G.spins += Math.abs(steps);
  }
  function soundStep(count) {
    const total = B.sh.spots.length, now = spotsHome();
    for (let i = 0; i < count; i++) SND.spin(Math.max(0, Math.min(1, (now - 2) / (total - 2))), i * 0.07);
  }
  function afterSpin() {
    const wasDone = B.rings.map((r) => !!r.done);
    B.refresh();
    if (B.rings.some((r, i) => r.done && !wasDone[i]) && B.state !== B.sh.target) SND.chime();
    if (B.state === B.sh.target) win();
    save(); updateStatus();
    if (!G.done && G.hist.length === 1) tip();
  }

  // ---------- dragging a carousel round ----------
  let drag = null;
  function toBoard(e) {
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  }
  svg.addEventListener("pointerdown", (e) => {
    if (!G || G.done || busy || drag) return;
    const p = toBoard(e);
    const near = B.rings.map((r) => ({ r, d: Math.abs(Math.hypot(p.x - r.cx, p.y - r.cy) - U) }))
      .filter((o) => o.d < B.hr * 1.9).sort((a, b) => a.d - b.d);
    if (!near.length) return;
    // close to two tracks (a shared spot): wait for the finger to move, then pick the carousel it follows
    const pick = near.length > 1 && near[1].d - near[0].d < B.hr * 0.9 ? null : near[0].r;
    drag = { id: e.pointerId, p0: p, x0: e.clientX, y0: e.clientY, cands: near.map((o) => o.r), ring: pick, a0: 0, rot: 0, moved: false, lastStep: 0 };
    if (pick) drag.a0 = Math.atan2(p.y - pick.cy, p.x - pick.cx);
    svg.setPointerCapture(e.pointerId);
    clearHint();
  });
  svg.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dist = Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0);
    if (!drag.moved && dist < 7) return;
    const p = toBoard(e);
    if (!drag.ring) {
      // the carousel whose track runs along the finger's path
      const mx = p.x - drag.p0.x, my = p.y - drag.p0.y, ml = Math.hypot(mx, my) || 1;
      let best = null, bv = -1;
      for (const r of drag.cands) {
        const rx = drag.p0.x - r.cx, ry = drag.p0.y - r.cy, rl = Math.hypot(rx, ry) || 1;
        const v = Math.abs((-ry * mx + rx * my) / (rl * ml));
        if (v > bv) { bv = v; best = r; }
      }
      drag.ring = best; drag.a0 = Math.atan2(drag.p0.y - best.cy, drag.p0.x - best.cx);
    }
    drag.moved = true;
    const r = drag.ring;
    let a = Math.atan2(p.y - r.cy, p.x - r.cx) - drag.a0;
    let deg = a * 180 / Math.PI;
    // unwrap so a long drag can go all the way round
    while (deg - drag.rot > 180) deg -= 360;
    while (deg - drag.rot < -180) deg += 360;
    drag.rot = deg;
    B.setRot(r.i, deg);
    const st = Math.round(deg / B.step);
    if (st !== drag.lastStep) { soundStep(1); drag.lastStep = st; }
  });
  async function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    if (!d.moved || !d.ring) {
      if (!d.moved) say("Drag a carousel round with your finger, or tap the arrows under the board.");
      return;
    }
    const steps = Math.round(d.rot / B.step);
    busy = true;
    await tween(d.ring.i, d.rot, steps * B.step, 200, (t) => 1 - Math.pow(1 - t, 3));
    const n = B.sh.n;
    let net = ((steps % n) + n) % n; if (net > n / 2) net -= n;
    if (!net) B.setRot(d.ring.i, 0);   // back where it started (or a full turn round)
    for (let i = 0; i < Math.abs(net); i++) B.commit(d.ring.i, Math.sign(net));
    if (net) { record(d.ring.i, net); afterSpin(); }
    busy = false;
    if (queue.length) pump();
  }
  svg.addEventListener("pointerup", endDrag);
  svg.addEventListener("pointercancel", endDrag);

  // ---------- keyboard: 1 2 3 pick a carousel, arrows spin it, Z or Backspace undo ----------
  let keyRing = 0;
  document.addEventListener("keydown", (e) => {
    if (document.querySelector("dialog[open]") || !B) return;
    if (/^[1-3]$/.test(e.key) && +e.key <= B.rings.length) { keyRing = +e.key - 1; say(`The <b>${RING_NAME(keyRing)}</b> carousel is picked: the arrow keys spin it.`); }
    else if (e.key === "ArrowRight" || e.key === "ArrowDown") { request(keyRing, 1); e.preventDefault(); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { request(keyRing, -1); e.preventDefault(); }
    else if (e.key === "z" || e.key === "Backspace") undo();
  });

  // ---------- undo, restart, hint ----------
  async function undo() {
    if (busy || !G.hist.length || G.done) return;
    const [ri, st] = G.hist.pop();
    G.spins -= Math.abs(st);
    busy = true; clearHint(); SND.tick();
    const dir = -Math.sign(st);
    for (let i = 0; i < Math.abs(st); i++) {
      await tween(ri, 0, dir * B.step, Math.abs(st) > 1 ? 150 : 260, (t) => 1 - Math.pow(1 - t, 3));
      B.commit(ri, dir);
    }
    B.refresh(); save(); updateStatus();
    busy = false;
  }
  function restart() {
    if (busy || !G.hist.length) return;
    G.hist = []; G.spins = 0; G.done = false;
    SND.tick();
    B.reset(G.start); B.refresh(); clearHint(); hideRibbon();
    $("board").classList.remove("won");
    save(); updateStatus(); tip();
  }
  $("undo-btn").addEventListener("click", undo);
  $("restart-btn").addEventListener("click", restart);

  // The hint is the first spin of a shortest answer from here. A two-way search finds it fast; if you've
  // wandered too far for that, it searches a few spins ahead for the quickest way back onto a known route
  // (the way you came, then the puzzle's own shortest answer).
  function hintMove() {
    const sh = B.sh, here = B.state;
    const exact = E.solve(sh, here, 160000, 18);
    if (exact) return exact[0];
    if (!G.sol) G.sol = E.solve(sh, G.start, 600000) || [];
    const route = new Map();
    let s = G.start;
    route.set(s, G.sol.length);
    G.sol.forEach((m, i) => { s = E.spin(sh, s, m[0], m[1]); if (!route.has(s) || route.get(s) > G.sol.length - i - 1) route.set(s, G.sol.length - i - 1); });
    // the way back: every board along the player's own spins, newest first
    const steps = [];
    for (const [r, st] of G.hist) for (let i = 0; i < Math.abs(st); i++) steps.push([r, Math.sign(st)]);
    let b = G.start; const boards = [b];
    for (const m of steps) { b = E.spin(sh, b, m[0], m[1]); boards.push(b); }
    // walk back from here: board boards[i] is (len - i) spins back, then the route from the start
    for (let i = boards.length - 1; i >= 0; i--) {
      const cost = (boards.length - 1 - i) + G.sol.length;
      if (!route.has(boards[i]) || route.get(boards[i]) > cost) route.set(boards[i], cost);
    }
    // look a few spins ahead for the cheapest way onto the route
    const moves = E.allMoves(sh);
    let best = null, bestCost = Infinity;
    const seen = new Map([[here, null]]);
    let front = [here];
    for (let depth = 1; depth <= 5 && front.length; depth++) {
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
    // walking straight back is always possible
    if (!best && steps.length) { const m = steps[steps.length - 1]; best = [m[0], -m[1]]; }
    return best;
  }
  let hintShown = null;
  function clearHint() {
    if (!hintShown) return;
    hintShown = null;
    B.showArc(-1);
    document.querySelectorAll(".spin.hinted").forEach((b) => b.classList.remove("hinted"));
    if (!G.done) say("Keep going! <b>Hint</b> again any time.");
  }
  $("hint-btn").addEventListener("click", () => {
    if (!G || G.done || busy) return;
    const m = hintMove();
    if (!m) return;
    clearHint();
    hintShown = m;
    B.showArc(m[0], m[1]);
    const btn = document.querySelector(`.spin[data-r="${m[0]}"][data-d="${m[1]}"]`);
    if (btn) btn.classList.add("hinted");
    SND.hint();
    say(`Try spinning the <b>${RING_NAME(m[0])}</b> carousel one spot <b>${m[1] > 0 ? "clockwise" : "anticlockwise"}</b>.`);
  });

  // ---------- the win ----------
  function stars() {
    if (G.spins <= G.par) return 3;
    if (G.spins <= G.par + Math.max(2, Math.ceil(G.par / 2))) return 2;
    return 1;
  }
  function win() {
    G.done = true;
    const st = stars();
    if (S.mode === "levels") S.stars[S.level] = Math.max(S.stars[S.level] || 0, st);
    else { const e = S.endless[S.diff] || (S.endless[S.diff] = { solved: 0, three: 0 }); e.solved++; if (st === 3) e.three++; }
    $("board").classList.add("won");
    say("All sorted! Tap <b>Next</b> for another.");
    SND.win(0.25);
    // every horse hops, one after another round the board
    B.horseAt.forEach((h, id) => { h.g.style.setProperty("--d", `${(id % 12) * 0.06}s`); h.g.classList.add("cheer"); });
    setTimeout(() => B.horseAt.forEach((h) => h.g.classList.remove("cheer")), 1800);
    const starRow = [1, 2, 3].map((i) => `<i data-hi="${i <= st ? "star" : "star-empty"}"></i>`).join("");
    $("r-stars").innerHTML = starRow;
    $("r-sub").innerHTML = `${G.spins} spin${G.spins === 1 ? "" : "s"}` + (G.spins <= G.par ? " · the fewest possible!" : ` · it can be done in ${G.par}`);
    $("next-btn").textContent = S.mode === "levels" && S.level === LEVELS.length - 1 ? "Play Endless" : "Next puzzle";
    setTimeout(showRibbon, reduced() ? 200 : 900);
  }
  function showRibbon() {
    const r = $("board").getBoundingClientRect(), rb = $("ribbon");
    rb.style.setProperty("--rx", `${r.left + r.width / 2}px`);
    rb.style.setProperty("--ry", `${Math.max(150, r.top + r.height / 2)}px`);
    rb.classList.add("show");
  }
  function hideRibbon() { $("ribbon").classList.remove("show"); }
  $("admire-btn").addEventListener("click", () => { hideRibbon(); say("All sorted! Tap <b>Next</b> for another."); showNext(true); });
  function showNext(on) { $("new-btn").classList.toggle("primary", on); }
  function next() {
    hideRibbon(); showNext(false);
    if (S.mode === "levels") {
      delete S.games[gameKey()];
      if (S.level < LEVELS.length - 1) S.level++;
      else { S.mode = "endless"; }
    } else delete S.games[gameKey()];
    save();
    startFresh();
  }
  $("next-btn").addEventListener("click", next);
  $("new-btn").addEventListener("click", () => {
    if (S.mode === "levels") { if (G.done) next(); else openLevels(); return; }
    if (G.done) { next(); return; }
    delete S.games[gameKey()]; save(); startFresh();
  });
  function startFresh() {
    if (S.mode === "endless" && DIFFS[S.diff].shape === "trio12") {
      $("board").classList.add("busy");
      setTimeout(() => { load(true); $("board").classList.remove("busy"); }, 40);
    } else load(true);
  }

  // ---------- modes: Levels and Endless (house picker: equal cards, then that mode's options) ----------
  function renderModes() {
    const sol = Object.keys(S.stars).length;
    const e = S.endless[S.diff];
    const cards = [
      { id: "levels", icon: "levels", nm: "Levels", ds: `${sol} of ${LEVELS.length} done` },
      { id: "endless", icon: "endless", nm: "Endless", ds: e && e.solved ? `${e.solved} solved` : "a new one every time" },
    ];
    $("modes").innerHTML = cards.map((c) => `<button class="pm-card${S.mode === c.id ? " on" : ""}" role="radio" aria-checked="${S.mode === c.id}" data-mode="${c.id}"><span class="nm"><i data-hi="${c.icon}"></i> ${c.nm}</span><span class="ds">${c.ds}</span></button>`).join("");
    $("diff-row").hidden = S.mode !== "endless";
    $("level-row").hidden = S.mode !== "levels";
    $("diffs").innerHTML = Object.entries(DIFFS).map(([k, d]) => `<button class="tab${S.diff === k ? " active" : ""}" data-diff="${k}">${d.name}</button>`).join("");
    $("level-btn").innerHTML = `Level ${S.level + 1} <span class="of">of ${LEVELS.length}</span> ${starStr(S.stars[S.level] || 0)}`;
    $("new-btn").innerHTML = S.mode === "levels" ? (G && G.done ? "Next level" : "Levels") : "New puzzle";
  }
  const starStr = (n) => `<span class="mini-stars">${[1, 2, 3].map((i) => `<i data-hi="${i <= n ? "star" : "star-empty"}"></i>`).join("")}</span>`;
  $("modes").addEventListener("click", (e) => {
    const b = e.target.closest(".pm-card"); if (!b || busy) return;
    if (S.mode === b.dataset.mode) return;
    S.mode = b.dataset.mode; save();
    if (S.games[gameKey()]) load(false); else startFresh();
  });
  $("diffs").addEventListener("click", (e) => {
    const b = e.target.closest(".tab"); if (!b || busy) return;
    if (S.diff === b.dataset.diff) return;
    S.diff = b.dataset.diff; save();
    if (S.games[gameKey()]) load(false); else startFresh();
  });
  $("level-btn").addEventListener("click", openLevels);
  function openLevels() {
    const shapes = { duo8: "Two little carousels", trio6: "Three little carousels", duo12: "Two big carousels", trio12: "Three big carousels" };
    let html = "", last = "";
    LEVELS.forEach((L, i) => {
      if (L.shape !== last) { html += `${last ? "</div>" : ""}<h3>${shapes[L.shape]}</h3><div class="lv-grid">`; last = L.shape; }
      const st = S.stars[i] || 0;
      html += `<button class="lv${i === S.level ? " cur" : ""}${st ? " done" : ""}" data-lv="${i}"><b>${i + 1}</b>${starStr(st)}</button>`;
    });
    $("lv-list").innerHTML = html + "</div>";
    $("levels").showModal();
  }
  $("lv-list").addEventListener("click", (e) => {
    const b = e.target.closest(".lv"); if (!b) return;
    $("levels").close();
    S.level = +b.dataset.lv; S.mode = "levels"; save();
    load(false);
  });

  // ---------- help and settings ----------
  let demo = null, demoTimer = 0;
  function startDemo() {
    // a tiny two-carousel puzzle that sorts itself in two spins, over and over: the lights come on when it's done
    const sh = E.shape("duo8");
    const muddled = E.spin(sh, E.spin(sh, sh.target, 0, 1), 1, -1);
    const script = [[1, 1], [0, -1]];
    demo = makeBoard($("demo-svg"), "duo8", muddled);
    let i = 0;
    const go = () => {
      if (!demo) return;
      if (i === script.length) { demo.reset(muddled); demo.refresh(); i = 0; demoTimer = setTimeout(go, 1100); return; }
      const [r, d] = script[i++];
      const t0 = performance.now(), ms = 650;
      const frame = (now) => {
        if (!demo) return;
        const t = Math.min(1, (now - t0) / ms);
        demo.setRot(r, d * demo.step * ease(t));
        if (t < 1) requestAnimationFrame(frame); else { demo.commit(r, d); demo.refresh(); }
      };
      requestAnimationFrame(frame);
      demoTimer = setTimeout(go, i === script.length ? 2200 : 1300);
    };
    demoTimer = setTimeout(go, 900);
  }
  function stopDemo() { clearTimeout(demoTimer); demo = null; }
  function openHelp() { $("help").showModal(); if (!reduced()) startDemo(); else { const sh = E.shape("duo8"); demo = makeBoard($("demo-svg"), "duo8", E.spin(sh, sh.target, 0, 1)); } }
  $("help-btn").addEventListener("click", openHelp);
  $("help").addEventListener("close", () => { stopDemo(); if (!S.seenHelp) { S.seenHelp = true; save(); } });
  $("settings-btn").addEventListener("click", () => { $("opt-sound").checked = S.opts.sound; $("settings").showModal(); });
  $("opt-sound").addEventListener("change", (e) => { S.opts.sound = e.target.checked; SND.set(S.opts.sound); save(); });

  // ---------- go ----------
  load(false);
  if (!S.seenHelp) setTimeout(openHelp, 300);
  window.__carousel = { get B() { return B; }, get G() { return G; }, hintMove, request };
})();
