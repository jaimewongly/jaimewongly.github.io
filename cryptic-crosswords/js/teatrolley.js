/* TeaTrolley: the Teacup Cryptics win show (mock, 2026-12-23).
 * A wobbly tea trolley rolls in along the bottom with Rosie, her big teacup and the shelf cookies on board.
 * Her stand cranks her up high, she tips and pours a far-too-tall stream, the cup fills right up and stops
 * a hair short of the brim. One last drop, a wobble of suspense, a satisfied steam curl. Her stand drops her
 * back onto the trolley with a bump that flings a few cookies up, and she rolls off.
 * Rosie is ART.owl() and the cup is ART.cupInner() (js/art.js), the cookies are COOKIES (js/cookies-art.js):
 * nothing here redraws them. Flat fills, #7a4e32 outlines, no gradients, glow or blur.
 *   TeaTrolley.run({ onLand })   starts the show (does nothing under prefers-reduced-motion); onLand is called
 *                        on the frame Rosie bumps back down onto the trolley (the game's haptic thud)
 *   TeaTrolley.CARD_AT   ms after run() when the win card should open
 *   TeaTrolley.BEATS     ms after run() for the sounds: pour (tea reaches the cup), pourLen, drip (the last drop lands), phew,
 *                        and land (Rosie bumps back down onto the trolley)
 *   TeaTrolley.stop()    removes it at once (tap-to-skip, a new puzzle)
 */
(function () {
  "use strict";
  const O = "#7a4e32", TEA = "#c98a4b", WOOD = "#e6b877", SHELF = "#c6e8c8", BRASS = "#f3cf6e", PANEL = "#f8e6c3", CREAM = "#fff6ea", WALL = "#f0dcc4";
  const NS = "http://www.w3.org/2000/svg";
  const css = `
.tea-trolley { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 60; overflow: hidden; }
.tea-trolley .tt-cookie [stroke="${O}"] { stroke-width: 6.4; }
.tea-trolley .owl-steam { display: none; }
@media (prefers-reduced-motion: reduce) { .tea-trolley { display: none; } }`;
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  // the beats, in ms
  const T = {
    inEnd: 850,                    // rolled in and parked
    upA: 850, upB: 1400,           // the stand cranks up
    tipA: 1350, tipB: 1620,        // Rosie tips
    pourA: 1560,                   // tea leaves the spout
    cut: 3050,                     // she snaps upright: the stream's tail still has to land
    dripA: 3300, dripGo: 3800,     // one last drop swells, then lets go
    relief: 4500,                  // ta-da, the steam curl
    downA: 4750, downB: 5250,      // the stand comes back down
    outA: 5350, outB: 6200,        // rolls off to the right
    end: 6950,                     // the last flung cookie has fallen out of sight
  };
  const LAND = T.downB;            // she bumps down onto the trolley: a few cookies fly
  const BEATS = { pour: T.pourA + 280, pourLen: T.cut + 300 - (T.pourA + 280), drip: T.dripGo + 330, phew: T.relief, land: LAND };
  const CARD_AT = 5150;
  const FULL = 0.88;               // a hair short of the brim (1 would be level with it)

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const outCubic = (p) => 1 - Math.pow(1 - p, 3);
  const inOut = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
  const outBack = (p) => { const c = 1.9; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
  const rad = (d) => (d * Math.PI) / 180;
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  // an outlined flat piece: 2 px line
  const piece = (tag, attrs, fill, parent) => el(tag, Object.assign({ fill, stroke: O, "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round" }, attrs), parent);
  // a tube (legs, the push handle, the stream): a brown line with a thinner colour line on top
  const tube = (d, w, fill, parent) => {
    const g = el("g", { fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }, parent);
    return [el("path", { d, stroke: O, "stroke-width": w + 4 }, g), el("path", { d, stroke: fill, "stroke-width": w }, g)];
  };

  // scene space: x = 0 at the trolley's middle, y = 0 on the floor, up is negative
  const SHELF_Y = -132, CUP_X = -50, CUP_S = 2.5, POLE_X = 58, RS = 0.5, LEAN = -4.2;
  const CUP_Y = SHELF_Y - 14.5 * CUP_S;            // the cup's own origin (its saucer sits on the shelf)
  const RIM_Y = CUP_Y - 15 * CUP_S;                // the middle of the cup's opening
  let root = null, raf = 0;

  function build(W, H) {
    const svg = el("svg", { class: "tea-trolley", viewBox: `0 0 ${W} ${H}`, "aria-hidden": "true" });
    const k = Math.min(1.15, W / 390, H / 640);
    const lift = clamp(H / k - 430, 90, 410);      // how high the stand goes: a comically long way on a phone
    const G = el("g", {}, svg);
    const body = el("g", {}, G);                    // everything that rocks with the trolley

    // legs behind, then the shelves
    // a solid cart: a pale back panel between the shelves, so the page behind does not show through
    piece("rect", { x: -86, y: -128, width: 172, height: 70, rx: 4 }, PANEL, body);
    tube("M-84,-22 V-126 M84,-22 V-126", 6, WOOD, body);
    tube("M106,-126 C122,-126 132,-136 132,-152", 5, WOOD, body);
    piece("circle", { cx: 132, cy: -154, r: 6 }, BRASS, body);
    // the cookies ride on the lower shelf
    const kinds = Object.keys(window.COOKIES || {});
    const cookie = (i, parent) => { const c = el("g", { class: "tt-cookie" }, parent); if (kinds.length) c.innerHTML = window.COOKIES[kinds[i % kinds.length]]; return c; };
    const shelfCookies = [[-46, -8], [-6, 6], [34, -4]].map(([x, r], i) => ({ g: cookie(i, body), x, r }));
    piece("rect", { x: -94, y: -64, width: 188, height: 10, rx: 5 }, SHELF, body);
    // the stand: a brass pole that telescopes out of the top shelf, with Rosie's little tray on top
    const stand = el("g", {}, body);
    const pole = piece("rect", { x: -4, y: 0, width: 8, height: 1, rx: 3 }, BRASS, stand);
    const collars = [0, 1].map(() => piece("rect", { x: -6.5, y: 0, width: 13, height: 7, rx: 3 }, BRASS, stand));
    piece("rect", { x: -104, y: SHELF_Y, width: 216, height: 12, rx: 6 }, SHELF, body);
    piece("rect", { x: POLE_X - 9, y: SHELF_Y - 5, width: 18, height: 7, rx: 3 }, BRASS, body);
    // wheels: butter, with spokes that turn
    const wheels = [-84, 84].map((x) => {
      const w = el("g", {}, body);
      piece("circle", { r: 13 }, "#fff0b8", w);
      el("path", { d: "M-8,0 H8 M0,-8 V8", stroke: O, "stroke-width": 2, "stroke-linecap": "round" }, w);
      piece("circle", { r: 3.2 }, BRASS, w);
      return { g: w, x };
    });

    // the cup: Rosie's own cup art, big, turned so its handle faces away, with its opening on top to show the tea
    const cup = el("g", {}, body);
    const cupArt = el("g", { transform: `translate(${CUP_X} ${CUP_Y}) scale(${-CUP_S} ${CUP_S})` }, cup);
    cupArt.innerHTML = window.ART.cupInner(false);
    // at this size the cup's lines would be far too heavy: bring them back to the house weight
    // the opening covers the top of the cup, so its rose is 30% smaller and sits in the middle of the white below it
    const roseG = cupArt.querySelector('g[transform="translate(0 -7) scale(0.62)"]');
    if (roseG) roseG.setAttribute("transform", "translate(0 -4.4) scale(0.434)");
    cupArt.querySelectorAll(`[stroke="${O}"]`).forEach((n) => { const w = +n.getAttribute("stroke-width"); n.setAttribute("stroke-width", w > 5 ? 4.8 : 1.1); });
    const RX = 17 * CUP_S, RY = 6.2 * CUP_S;
    piece("ellipse", { cx: CUP_X, cy: RIM_Y, rx: RX, ry: RY }, WALL, cup);
    const clip = el("clipPath", { id: "ttRim" }, svg);
    el("ellipse", { cx: CUP_X, cy: RIM_Y, rx: RX - 1, ry: RY - 1 }, clip);
    const teaG = el("g", { "clip-path": "url(#ttRim)" }, cup);
    const tea = el("ellipse", { cx: CUP_X, cy: RIM_Y, rx: 1, ry: 1, fill: TEA, stroke: O, "stroke-width": 2 }, teaG);
    const ripple = el("ellipse", { cx: CUP_X, cy: RIM_Y, rx: 1, ry: 1, fill: "none", stroke: CREAM, "stroke-width": 2, opacity: 0 }, teaG);
    el("ellipse", { cx: CUP_X, cy: RIM_Y, rx: RX, ry: RY, fill: "none", stroke: O, "stroke-width": 2.8 }, cup);

    // the stream (behind Rosie's spout, in front of the cup), splashes, the last drop
    const stream = tube("M0,0", 8, TEA, body);
    const drops = [0, 1, 2].map(() => piece("circle", { r: 3.4, opacity: 0 }, TEA, body));
    // Rosie on her tray
    const rosieG = el("g", {}, body);
    const tray = piece("rect", { x: -34, y: 0, width: 68, height: 7, rx: 3.5 }, BRASS, rosieG);
    const rosie = el("g", {}, rosieG);
    const drip = piece("path", { d: "M0,-8 C4,-2 6,1 6,4 A6,6 0 1 1 -6,4 C-6,1 -4,-2 0,-8 Z", opacity: 0 }, TEA, body);
    // the satisfied steam curl, in the game's own steam colour
    const curl = el("path", { d: "M0,0 c-9,-10 9,-18 0,-30 c-8,-11 -1,-22 8,-20 c8,2 6,13 -2,12", fill: "none", stroke: "#d9b8a6", "stroke-width": 4, "stroke-linecap": "round", opacity: 0 }, body);
    const curlLen = 110;
    // the cookies her landing flings up: they stay where the trolley was parked, arc, and fall out of sight
    const flingG = el("g", { transform: `translate(${W / 2} ${H - 5}) scale(${k})` }, svg);
    // [sideways speed, upward speed, spin, size, ms late]: eleven of them, all on their own arc so they never clump
    const flung = [[-176, -600, -320, 30, 40], [-128, -790, 240, 36, 0], [-92, -520, -200, 28, 90], [-58, -700, 380, 34, 20], [-22, -850, -260, 32, 60], [14, -610, 300, 36, 0],
      [44, -770, -360, 30, 80], [80, -540, 220, 34, 30], [112, -820, -240, 28, 50], [150, -660, 340, 36, 10], [188, -560, -300, 32, 70]]
      .map(([vx, vy, spin, size, late], i) => ({ g: cookie(i + 1, flingG), vx, vy, spin, size, late, x0: POLE_X + (i - 5) * 7 }));
    flung.forEach((f) => f.g.setAttribute("opacity", 0));
    curl.setAttribute("stroke-dasharray", `${curlLen} ${curlLen}`);

    let pose = "";
    const setPose = (p) => {
      if (p === pose) return; pose = p;
      rosie.innerHTML = window.ART.owl(p);
      const s = rosie.firstElementChild;
      // viewBox -6 10 212 236: her feet (100, 240) stand on the tray's middle
      s.setAttribute("x", -106 * RS); s.setAttribute("y", -230 * RS); s.setAttribute("width", 212 * RS); s.setAttribute("height", 236 * RS);
      if (p === "think") { const q = s.querySelector('g[transform="translate(160 20)"]'); if (q) q.remove(); }  // worried, not puzzled
    };

    return { svg, W, H, k, lift, G, body, pole, collars, wheels, cup, tea, ripple, stream, drops, rosieG, rosie, tray, drip, curl, curlLen, setPose, RX, RY, shelfCookies, flung };
  }

  function frame(S, t) {
    const { W, H, k } = S;
    // --- the trolley: rolls in from the left, parks with a rock, rolls off to the right ---
    const span = W / 2 / k + 150;
    const pin = seg(t, 0, T.inEnd), pout = seg(t, T.outA, T.outB);
    const x = -span * (1 - outCubic(pin)) + span * pout * pout;
    let rock = 0, hop = 0;
    if (t < T.inEnd) { rock = Math.sin(t / 62) * 2.6 * (1 - pin * 0.5); hop = Math.abs(Math.sin(t / 95)) * -2.5 * (1 - pin); }
    else if (t < T.inEnd + 500) { const p = (t - T.inEnd) / 500; rock = Math.sin(p * Math.PI * 3) * 2.4 * (1 - p); }
    if (t > T.outA) { rock = Math.sin((t - T.outA) / 62) * 2.2 * Math.min(1, pout * 4); }
    // the suspense: the whole thing trembles, hardest as the last drop lands
    const land = T.dripGo + 330;
    if (t > T.cut && t < T.relief) {
      const base = t < land ? 0.25 : 1.5 * Math.max(0, 1 - (t - land) / 450);
      rock += Math.sin(t / 26) * base;
    }
    // her landing: the trolley dips, the shelf cookies jump
    const lp = t >= LAND ? (t - LAND) / 420 : -1;
    if (lp >= 0 && lp < 1) { hop += Math.sin(lp * Math.PI * 3) * 3.2 * (1 - lp); rock += Math.sin(lp * Math.PI * 4) * 1.3 * (1 - lp); }
    S.shelfCookies.forEach((c, i) => {
      const q = lp >= 0 ? clamp((t - LAND - i * 40) / 380) : 0;
      const j = q > 0 && q < 1 ? -Math.abs(Math.sin(q * Math.PI * 2)) * 8 * (1 - q) : 0;
      c.g.setAttribute("transform", `translate(${c.x} ${(-81 + j).toFixed(1)}) rotate(${(c.r + j * 1.5).toFixed(1)}) scale(${38 / 120})`);
    });
    S.flung.forEach((f) => {
      const q = (t - LAND - f.late) / 1000;
      if (q < 0) { f.g.setAttribute("opacity", 0); return; }
      const fx = f.x0 + f.vx * q, fy = SHELF_Y - 20 + f.vy * q + 0.5 * 1500 * q * q;
      f.g.setAttribute("transform", `translate(${fx.toFixed(1)} ${fy.toFixed(1)}) rotate(${(f.spin * q).toFixed(1)}) scale(${f.size / 120})`);
      f.g.setAttribute("opacity", fy < 40 ? 1 : 0);
    });
    S.G.setAttribute("transform", `translate(${(W / 2 + x * k).toFixed(2)} ${H - 5}) scale(${k})`);
    S.body.setAttribute("transform", `translate(0 ${hop.toFixed(2)}) rotate(${rock.toFixed(2)} 0 0)`);
    const turn = (x / 13) * (180 / Math.PI);
    S.wheels.forEach((w) => w.g.setAttribute("transform", `translate(${w.x} -14) rotate(${turn.toFixed(1)})`));

    // --- the stand ---
    const up = outBack(seg(t, T.upA, T.upB)) - Math.pow(seg(t, T.downA, T.downB), 2.4);   // she comes down faster and faster
    const L = Math.max(0, S.lift * up);
    const upness = clamp(L / S.lift);
    // it leans out over the cup and sways: a long thin pole
    const sway = Math.sin(t / 210) * 0.55 * upness + (t > T.upA && t < T.upB + 500 ? Math.sin((t - T.upA) / 70) * 1.6 * (1 - seg(t, T.upA, T.upB + 500)) : 0);
    const a = LEAN * upness + sway;
    const by = SHELF_Y - 2;
    const tx = POLE_X + Math.sin(rad(a)) * L, ty = by - 7 - Math.cos(rad(a)) * L;
    S.pole.setAttribute("height", (L + 8).toFixed(1));
    S.pole.setAttribute("transform", `translate(${POLE_X} ${by}) rotate(${(a + 180).toFixed(2)})`);
    S.collars.forEach((c, i) => {
      const d = L * (i + 1) / 3;
      c.setAttribute("transform", `translate(${POLE_X} ${by}) rotate(${a.toFixed(2)}) translate(0 ${(-d - 3.5).toFixed(1)})`);
      c.setAttribute("opacity", L > 30 ? 1 : 0);
    });

    // --- Rosie: tips to pour, snaps back, sags with worry, then ta-da ---
    let tilt = -40 * inOut(seg(t, T.tipA, T.tipB));
    if (t > T.cut) { const p = seg(t, T.cut, T.cut + 260); tilt = -40 * (1 - outBack(p)); }
    if (t > T.cut + 260 && t < T.relief) tilt = -7 * inOut(seg(t, T.cut + 260, T.dripA + 200));   // she leans to look
    if (t >= T.relief) tilt = -7 * (1 - outBack(seg(t, T.relief, T.relief + 260)));
    const hopR = t >= T.relief ? -Math.abs(Math.sin(seg(t, T.relief, T.relief + 520) * Math.PI * 2)) * 9 : 0;
    S.setPose(t >= T.relief ? "tada" : t >= T.cut + 120 ? "think" : "idle");
    const ra = a + tilt;
    S.rosieG.setAttribute("transform", `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) rotate(${a.toFixed(2)})`);
    S.rosie.setAttribute("transform", `translate(0 ${hopR.toFixed(1)}) rotate(${tilt.toFixed(2)})`);
    // her spout's tip, (11, 119) in her own drawing, in scene space
    const lx = (11 - 100) * RS, ly = (119 - 240) * RS, cr = Math.cos(rad(ra)), sr = Math.sin(rad(ra));
    const sx = tx + lx * cr - ly * sr, sy = ty + lx * sr + ly * cr;

    // --- the tea ---
    // level: fills fast, creeps as the tail lands, and the last drop takes it to a hair short
    let lv = 0.8 * seg(t, T.pourA + 250, T.cut + 200);
    lv += 0.04 * seg(t, T.cut + 200, T.cut + 420);
    if (t > land) { const p = (t - land) / 600; lv += (FULL - 0.84) + 0.05 * Math.cos(p * Math.PI * 5) * Math.max(0, 1 - p); }
    const showTea = t > T.pourA + 250;
    const rx = (S.RX - 1) * (0.5 + 0.5 * lv), ry = (S.RY - 1) * (0.5 + 0.5 * lv);
    const surfY = RIM_Y + (1 - lv) * (S.RY * 0.9);
    S.tea.setAttribute("rx", rx.toFixed(2)); S.tea.setAttribute("ry", ry.toFixed(2)); S.tea.setAttribute("cy", surfY.toFixed(2));
    S.tea.setAttribute("opacity", showTea ? 1 : 0);
    // the stream: a short pour arc from the spout, then straight down into the cup
    const ex = CUP_X + 6, ey = surfY + 2;
    const d = `M${sx.toFixed(1)},${sy.toFixed(1)} C${(sx - 7).toFixed(1)},${(sy + 1).toFixed(1)} ${ex},${(sy + 6).toFixed(1)} ${ex},${(sy + 34).toFixed(1)} L${ex},${ey.toFixed(1)}`;
    const len = Math.abs(ex - sx) + Math.abs(ey - sy);      // near enough for the dash
    const fall = (ms) => 0.5 * 0.0085 * ms * ms;            // px fallen after ms
    const head = t > T.pourA ? Math.min(len, fall(t - T.pourA)) : 0;
    const tail = t > T.cut ? Math.min(len, fall(t - T.cut)) : 0;
    const on = head - tail > 0.5;
    S.stream.forEach((p) => {
      p.setAttribute("d", d);
      p.setAttribute("stroke-dasharray", `0 ${tail.toFixed(1)} ${Math.max(0, head - tail).toFixed(1)} 2000`);
      p.setAttribute("opacity", on ? 1 : 0);
    });
    // splashes hop out of the cup while it pours
    S.drops.forEach((c, i) => {
      const per = 420, t0 = T.pourA + 330 + i * 140, q = t - t0;
      const pouring = q > 0 && t < T.cut + 250;
      const p = pouring ? (q % per) / per : -1;
      if (p < 0) { c.setAttribute("opacity", 0); return; }
      const dir = i === 1 ? 1 : -1, reach = 16 + i * 7;
      c.setAttribute("cx", (ex + dir * reach * p).toFixed(1));
      c.setAttribute("cy", (RIM_Y - 4 - Math.sin(p * Math.PI) * (20 + i * 6)).toFixed(1));
      c.setAttribute("opacity", p < 0.92 ? 1 : 0);
    });
    // the last drop: swells on the spout, hangs, falls the whole way
    if (t > T.dripA && t < land) {
      const grow = outCubic(seg(t, T.dripA, T.dripA + 300));
      const dy = t > T.dripGo ? ((t - T.dripGo) / 330) ** 2 * (RIM_Y - 2 - sy - 6) : Math.sin((t - T.dripA) / 60) * 0.8;
      S.drip.setAttribute("transform", `translate(${(sx + (t > T.dripGo ? (ex - sx) * seg(t, T.dripGo, T.dripGo + 120) : 0)).toFixed(1)} ${(sy + 6 + dy).toFixed(1)}) scale(${grow.toFixed(2)})`);
      S.drip.setAttribute("opacity", 1);
    } else S.drip.setAttribute("opacity", 0);
    // a ring on the tea where it lands
    if (t > land && t < land + 500) {
      const p = (t - land) / 500;
      S.ripple.setAttribute("cy", surfY.toFixed(1)); S.ripple.setAttribute("rx", (rx * (0.15 + 0.7 * p)).toFixed(1)); S.ripple.setAttribute("ry", (ry * (0.15 + 0.7 * p)).toFixed(1));
      S.ripple.setAttribute("opacity", (1 - p).toFixed(2));
    } else S.ripple.setAttribute("opacity", 0);
    // the cup itself shivers when the drop lands
    const cw = t > land && t < land + 500 ? Math.sin((t - land) / 38) * 2.2 * (1 - (t - land) / 500) : 0;
    S.cup.setAttribute("transform", `rotate(${cw.toFixed(2)} ${CUP_X} ${SHELF_Y})`);

    // --- the steam curl: draws itself upward out of the cup, then thins away ---
    if (t > T.relief + 80 && t < T.outA + 200) {
      const p = seg(t, T.relief + 80, T.relief + 780), f = seg(t, T.relief + 700, T.outA + 200);
      S.curl.setAttribute("transform", `translate(${CUP_X - 2} ${(RIM_Y - 12 - p * 10).toFixed(1)}) scale(1.5)`);
      S.curl.setAttribute("stroke-dashoffset", (S.curlLen * (1 - outCubic(p))).toFixed(1));
      S.curl.setAttribute("opacity", (0.95 * (1 - f)).toFixed(2));
    } else S.curl.setAttribute("opacity", 0);
  }

  function stop() {
    cancelAnimationFrame(raf); raf = 0;
    if (root) { root.remove(); root = null; }
  }
  function run(o) {
    stop();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !window.ART) return;
    const S = build(innerWidth, innerHeight);
    root = S.svg;
    document.body.appendChild(root);
    const t0 = performance.now();
    let landed = false;
    const tick = (now) => {
      const t = now - t0;
      if (t > T.end) { stop(); return; }
      if (!landed && t >= LAND) { landed = true; if (o && o.onLand) o.onLand(); }
      frame(S, t);
      raf = requestAnimationFrame(tick);
    };
    frame(S, 0);
    raf = requestAnimationFrame(tick);
  }
  window.TeaTrolley = { run, stop, CARD_AT, BEATS, _build: build, _frame: frame };
})();
