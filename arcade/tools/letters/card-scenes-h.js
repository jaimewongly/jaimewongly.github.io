/* Holiday card fronts, set H (2026-12-30): the scenes for js/letters-holidays.js. Arcade Day, New Year's (2), Lunar New
 * Year (2), Valentine's (2), April Fools' (2), Earth Day, Harvest Thanks and eight for the Halloween season.
 * Same rules as sets A, B and C: svg() gives the inner markup of a 680 x 480 scene; the friend (centre x 340, feet
 * y 456, about 270 tall) and the greeting ribbon (x 170-510, y 14-84) are laid over live, so those zones stay calm.
 * Flat fills, one outline colour #7a4e32, no gradients, never pure white, no glows or halos, no stripe / gingham /
 * checker backgrounds, no barns, no cast animals as scenery, no bugs (snails are fine). No religious things at all
 * (no crosses, angels, temples or deities), and Halloween stays cute: smiling pumpkins, friendly sheet ghosts.
 * Uses the drawing kits of card-scenes-a.js and -b.js (window.CARD_KIT) and the shared props (house/js/props.js),
 * so load it after them. */
(function () {
  "use strict";
  const S = window.CARD_SCENES = window.CARD_SCENES || {};
  const A = window.CARD_KIT.a, B = window.CARD_KIT.b;
  const O = "#7a4e32", n1 = A.n1, P = A.P, F = A.F, L = A.L, G = A.G, Ci = A.Ci, El = A.El;
  const R = B.R, rnd = B.rnd;
  const LIT = "#fbd66a", CREAM = "#fdf3e2", SNOW = "#eef2f6", GHOST = "#f6efe2";
  const GREEN = ["#5f8f56", "#7aa866", "#94bf7c", "#b4d69c"], ORANGE = ["#c8693a", "#e0874a", "#eea062", "#f6c08a"];
  const HP = (name, x, y, size, v = 0) => (window.HOUSE_PROPS ? window.HOUSE_PROPS.svg(name, { x, y, size, variant: v }) : "");
  const sky = (c) => `<rect width="680" height="480" fill="${c}"/>`;
  const inZone = (x, y) => B.inBanner(x, y, 10) || (x > 222 && x < 458 && y > 176);
  // ---------- shared holiday pieces ----------
  // a night's stars, clear of the ribbon
  function starry(sd, n, y1, col = "#fbefcf", skip) {
    const r = rnd(sd), l = [];
    for (let i = 0; i < n; i++) { const x = r() * 680, y = 4 + r() * y1, z = r() < 0.22 ? 4 + r() * 3 : 1.2 + r() * 1.3; if (B.inBanner(x, y, 8) || (skip && skip(x, y))) continue; l.push([n1(x), n1(y), n1(z)]); }
    return B.stars(l, col);
  }
  // a firework: rays from the middle, a dot at each tip (bright flat strokes, like the snowflakes)
  function firework(x, y, r, col, sd, tip) {
    const rr = rnd(sd), n = 12 + (sd % 3) * 2, off = rr() * 6; let s = "";
    for (let i = 0; i < n; i++) {
      const a = off + i / n * Math.PI * 2, r0 = r * 0.3, r1 = r * (i % 2 ? 0.74 : 1);
      s += `<path d="M${n1(x + Math.cos(a) * r0)},${n1(y + Math.sin(a) * r0)} L${n1(x + Math.cos(a) * r1)},${n1(y + Math.sin(a) * r1)}" stroke="${col}" stroke-width="${n1(r * 0.06 + 1.6)}" stroke-linecap="round"/>`;
      s += Ci(x + Math.cos(a) * (r1 + r * 0.14), y + Math.sin(a) * (r1 + r * 0.14), r * 0.045 + 1.3, tip || col, 0);
    }
    return s + Ci(x, y, r * 0.09 + 1.6, tip || col, 1.4);
  }
  const trail = (x, y0, y1, col) => `<path d="M${x},${y0} Q${x - 6},${(y0 + y1) / 2} ${x + 3},${y1}" fill="none" stroke="${col}" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="2 7" opacity=".8"/>`;
  // a front-facing cottage: walls, a gable roof, a door and two windows (lit at night)
  function house(x, y, w, h, wall, roof, o = {}) {
    const x0 = x - w / 2, lit = o.lit || LIT, ww = w * 0.2; let s = "";
    if (o.chim) s += R(x + w * 0.16, y - h - w * 0.44, w * 0.13, w * 0.3, o.chimC || "#b9785a", 2.2);
    s += R(x0, y - h, w, h, wall, 2.4);
    s += P(`M${n1(x0 - 8)},${n1(y - h + 2)} L${n1(x)},${n1(y - h - w * 0.5)} L${n1(x0 + w + 8)},${n1(y - h + 2)}Z`, roof, 2.4);
    const dw = w * 0.24, dh = Math.min(h * 0.55, w * 0.42);
    s += P(`M${n1(x - dw / 2)},${y} V${n1(y - dh + dw / 2)} Q${n1(x - dw / 2)},${n1(y - dh)} ${n1(x)},${n1(y - dh)} Q${n1(x + dw / 2)},${n1(y - dh)} ${n1(x + dw / 2)},${n1(y - dh + dw / 2)} V${y}Z`, o.door || "#a8754e", 2.2);
    [x0 + w * 0.2, x0 + w * 0.8].forEach((wx) => { const wy = y - h * 0.62; s += R(wx - ww / 2, wy - ww / 2, ww, ww, lit, 2) + L(`M${n1(wx)},${n1(wy - ww / 2)} V${n1(wy + ww / 2)} M${n1(wx - ww / 2)},${n1(wy)} H${n1(wx + ww / 2)}`, O, 1.4); });
    if (o.attic) s += Ci(x, y - h - w * 0.2, w * 0.08, lit, 2);
    return s;
  }
  // a row of town houses, in turn colours
  function townRow(sd, y, list, night) {
    const r = rnd(sd); let s = "";
    const walls = night ? ["#8e9cc8", "#a88fb8", "#7fa8b0", "#c4a088"] : ["#f2c9a0", "#a9cfe0", "#f6dc8a", "#c9e0b0", "#f4b4a0"];
    const roofs = night ? ["#4f5a8e", "#5e4a7e", "#456a78", "#7e5a4a"] : ["#c9604a", "#5f8fb8", "#d08a4a", "#6f9a5a", "#b9785a"];
    list.forEach(([x, w, h], i) => { s += house(x, y, w, h, walls[i % walls.length], roofs[(i + 1) % roofs.length], { chim: r() > 0.5, attic: r() > 0.6, lit: night ? LIT : "#cfe6f2" }); });
    return s;
  }
  // a string of paper lanterns hanging from a curve a-b-c
  function lanternLine(a, b, c, n, r, cols) {
    let s = L(`M${a[0]},${a[1]} Q${b[0]},${b[1]} ${c[0]},${c[1]}`, O, 1.6);
    for (let i = 1; i < n; i++) { const p = B.qpt(a, b, c, i / n), col = cols[i % cols.length]; s += B.paperLantern(n1(p[0]), n1(p[1] + r * 1.25), r, col[0], col[1]); }
    return s;
  }
  // bunting: little flags along a curve a-b-c (a purposeful garland, never a background)
  function bunting(a, b, c, n, cols, sz = 13) {
    let s = L(`M${a[0]},${a[1]} Q${b[0]},${b[1]} ${c[0]},${c[1]}`, O, 1.8);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, p = B.qpt(a, b, c, t), q = B.qpt(a, b, c, t + 0.01), ang = Math.atan2(q[1] - p[1], q[0] - p[0]) * 57.3;
      s += G(p[0], p[1], P(`M${n1(-sz * 0.72)},0 H${n1(sz * 0.72)} L0,${n1(sz * 1.3)}Z`, cols[i % cols.length], 1.8), ang);
    }
    return s;
  }
  // confetti: little turned paper squares and dots
  function confetti(sd, n, cols, skip = inZone) {
    const r = rnd(sd); let s = "";
    for (let i = 0; i < n; i++) {
      const x = r() * 680, y = r() * 470, t = r(), a = r() * 180; if (skip(x, y)) continue;
      const c = cols[i % cols.length];
      s += t > 0.4 ? G(x, y, R(-4, -2.5, 8, 5, c, 1.1, 1), a) : Ci(x, y, 2.6, c, 1.1);
    }
    return s;
  }
  // a heart, centre x,y
  const heart = (x, y, r, f, rot = 0) => G(x, y, P(`M0,${n1(r * 0.9)} C${n1(-r * 1.3)},${n1(-r * 0.1)} ${n1(-r * 0.9)},${n1(-r * 1.1)} 0,${n1(-r * 0.45)} C${n1(r * 0.9)},${n1(-r * 1.1)} ${n1(r * 1.3)},${n1(-r * 0.1)} 0,${n1(r * 0.9)}Z`, f, 2), rot);
  // a table front on, its cloth plain with a scalloped hem; things stand on y
  function table(x, y, w, cloth = "#f3c38e", hem = "#e6a670") {
    const x0 = x - w / 2; let hm = `M${n1(x0 - 4)},${y - 4} H${n1(x0 + w + 4)} V${y + 24}`;
    const k = Math.round(w / 22);
    for (let i = 0; i < k; i++) { const xa = x0 + w + 4 - (w + 8) * i / k, xb = x0 + w + 4 - (w + 8) * (i + 1) / k; hm += ` Q${n1((xa + xb) / 2)},${y + 34} ${n1(xb)},${y + 24}`; }
    return R(x0 + 8, y + 18, 8, 44, "#a8754e", 2.2) + R(x0 + w - 16, y + 18, 8, 44, "#a8754e", 2.2) +
      P(hm + "Z", cloth, 2.4) + F(`M${n1(x0 - 2)},${y + 2} H${n1(x0 + w + 2)} V${y + 7} H${n1(x0 - 2)}Z`, hem) + R(x0 - 6, y - 8, w + 12, 7, "#c9915f", 2.2, 3);
  }
  // pumpkins: a jack-o'-lantern (a smiling carved face, lit or not) on A.pumpkin
  function jack(x, y, s, lit = true, f, dk, hi) {
    const e = lit ? LIT : "#c96a26";
    const face = P(`M-14,-23 Q-10,-33 -6,-23Z`, e, 1.6) + P(`M6,-23 Q10,-33 14,-23Z`, e, 1.6) + P(`M-2,-17 L0,-20.5 L2,-17Z`, e, 1.2) +
      P(`M-13,-13 Q0,-1 13,-13 Q0,-7 -13,-13Z`, e, 1.6);
    return G(x, y, A.pumpkin(0, 0, 1, f, dk, hi) + face, 0, s);
  }
  const BUTTER = ["#f6c66a", "#e2a848", "#fbdc98"];
  const pumpkin = (x, y, s, butter) => butter ? A.pumpkin(x, y, s, ...BUTTER) : A.pumpkin(x, y, s);
  // a friendly sheet ghost (ears: a kitten underneath it)
  function ghost(x, y, s, ears, rot = 0) {
    const top = ears ? `M-20,22 V-4 Q-20,-18 -13,-23 L-15,-36 L-5,-27 Q0,-28 5,-27 L15,-36 L13,-23 Q20,-18 20,-4 V22` : `M-20,22 V-4 Q-20,-27 0,-27 Q20,-27 20,-4 V22`;
    const d = top + ` Q16,16 12,22 Q8,28 4,22 Q0,16 -4,22 Q-8,28 -12,22 Q-16,16 -20,22Z`;
    return G(x, y, P(d, GHOST, 2.2) + F(`M10,-20 Q17,-12 16,-2 V16 Q13,14 12,18 V-4 Q12,-14 10,-20Z`, "#e6dccb") +
      Ci(-7, -7, 2.8, O, 0) + Ci(7, -7, 2.8, O, 0) + El(-12, -1, 3, 1.8, "#f2b7a8", 0) + El(12, -1, 3, 1.8, "#f2b7a8", 0) + El(0, 1, 2.4, 2.8, O, 0), rot, s);
  }
  // a small cute bat, far off
  const bat = (x, y, s, f = "#5d4d86") => G(x, y, P(`M0,-3 Q-6,-10 -12,-8 Q-18,-12 -26,-6 Q-22,-1 -22,4 Q-17,0 -12,4 Q-8,0 -4,4 Q-2,2 0,5 Q2,2 4,4 Q8,0 12,4 Q17,0 22,4 Q22,-1 26,-6 Q18,-12 12,-8 Q6,-10 0,-3Z`, f, 1.8) +
    P(`M-4,-6 L-6,-13 L-1,-8Z M4,-6 L6,-13 L1,-8Z`, f, 1.4) + Ci(0, -2, 6, f, 1.8) + Ci(-2.2, -2.8, 1.3, LIT, 0) + Ci(2.2, -2.8, 1.3, LIT, 0), 0, s);
  // a wrapped sweet
  const sweet = (x, y, s, f, rot = 0) => G(x, y, P(`M-7,0 L-13,-6 L-13,6Z M7,0 L13,-6 L13,6Z`, f, 1.4) + El(0, 0, 8, 6, f, 1.6) + L(`M-3,-5 Q-1,0 -3,5 M2,-5.5 Q4,0 2,5.5`, CREAM, 1.5), rot, s);
  // a pumpkin pail of sweets, foot at x,y
  function pail(x, y, s) {
    let g = L(`M-20,-30 Q0,-62 20,-30`, O, 5) + L(`M-20,-30 Q0,-62 20,-30`, "#a8754e", 2.4);
    g += sweet(-8, -32, 0.8, "#9b7fd0", -20) + sweet(8, -34, 0.8, "#7fc4a8", 25) + sweet(0, -38, 0.8, "#e5534b", 5);
    g += P(`M-22,-30 Q-26,0 0,0 Q26,0 22,-30Z`, "#f0a25c", 2.4) + F(`M12,-29 Q20,-14 12,-3 Q20,-6 21,-28Z`, "#de8a46");
    g += P(`M-11,-20 Q-8,-27 -5,-20Z M5,-20 Q8,-27 11,-20Z`, LIT, 1.4) + P(`M-10,-12 Q0,-4 10,-12 Q0,-8 -10,-12Z`, LIT, 1.4);
    return G(x, y, g, 0, s);
  }
  // a bare autumn tree with a few last leaves
  function oldTree(x, y, h, sd, leaves = ORANGE) {
    const r = rnd(sd); let s = P(`M${x - 9},${y} C${x - 6},${y - h * 0.4} ${x - 10},${y - h * 0.6} ${x - 4},${y - h} L${x + 2},${y - h} C${x + 4},${y - h * 0.6} ${x + 6},${y - h * 0.4} ${x + 10},${y}Z`, "#8a5e40", 2.4);
    const limb = (d) => L(d, O, 6) + L(d, "#8a5e40", 3);
    s += limb(`M${x - 2},${y - h * 0.55} Q${x - 26},${y - h * 0.7} ${x - 44},${y - h * 0.95}`) + limb(`M${x},${y - h * 0.7} Q${x + 24},${y - h * 0.82} ${x + 40},${y - h * 1.02}`) + limb(`M${x - 2},${y - h} Q${x - 6},${y - h * 1.12} ${x - 2},${y - h * 1.22}`);
    for (let i = 0; i < 9; i++) { const lx = x - 48 + r() * 96, ly = y - h * (0.85 + r() * 0.35), a = r() * 360; s += G(lx, ly, `<path d="${A.leafP(11, 5)}" fill="${leaves[i % 4]}" ${A.st(1.3)}/>`, a); }
    return s;
  }
  // a garden toadstool, foot at x,y
  const toadstool = (x, y, s, cap = "#e0604f") => G(x, y, P(`M-5,0 Q-6,-12 -4,-16 H4 Q6,-12 5,0Z`, "#f3e3c6", 1.8) + P(`M-16,-14 Q-15,-32 0,-33 Q15,-32 16,-14 Q0,-10 -16,-14Z`, cap, 2) +
    Ci(-7, -22, 2.6, CREAM, 0) + Ci(5, -26, 2.2, CREAM, 0) + Ci(9, -18, 1.8, CREAM, 0), 0, s);
  // ground: a gentle hill line from left to right, filled to the bottom
  const ground = (y, f, w = 2.5) => P(`M-6,${y} Q170,${y - 14} 340,${y - 4} Q510,${y + 6} 690,${y - 10} V490 H-6Z`, f, w);
  const band = (y, f) => F(`M-6,${y + 14} Q170,${y} 340,${y + 8} Q510,${y + 16} 690,${y} V${y + 22} Q510,${y + 34} 340,${y + 26} Q170,${y + 18} -6,${y + 34}Z`, f);
  const hill = (d, f) => P(d + " V490 H-6Z", f, 2.4);
  // the full moon
  const moon = (x, y, r, f = "#f8e3a0", dk = "#efd284") => Ci(x, y, r, f, 2.6) + Ci(x - r * 0.3, y + r * 0.2, r * 0.16, dk, 0) + Ci(x + r * 0.35, y - r * 0.25, r * 0.11, dk, 0) + Ci(x + r * 0.15, y + r * 0.45, r * 0.08, dk, 0);
  // a string of round bulbs (warm, flat; never glowing)
  const bulbs = (a, b, c, n) => B.bulbs(a, b, c, n, [LIT, "#f0a25c", "#e86f6a", "#9bd0b4"], 3.6);
  // a red envelope
  const redEnv = (x, y, a) => G(x, y, R(-9, -13, 18, 26, "#e5534b", 2, 2) + L(`M-9,-7 L0,-1 L9,-7`, "#c23f3a", 1.4) + Ci(0, 3, 3.6, "#f2c14e", 1.2), a);
  // ---------- richer buildings and ground (the Halloween glow-up, 2026-12-30: "the buildings especially are really
  // plain. And the grass"). Tiled roofs, shutters, curtains in lit windows, porches, chimneys, string lights; grass with
  // tufts, darker patches, fallen leaves, pebbles, little pumpkins and toadstools. Used by every holiday card from here on.
  const LEAF5 = ["#e0604f", "#f0a25c", "#f2c14e", "#c8693a", "#e86f6a"];
  // a gable roof from eave ex0..ex1 at ey up to the apex ax,ay, with scalloped tile rows and a fascia board
  function gable(ex0, ex1, ey, ax, ay, roof, tile, rows = 3, trim) {
    const lx = (y) => ex0 + (ax - ex0) * (ey - y) / (ey - ay), rx = (y) => ex1 + (ax - ex1) * (ey - y) / (ey - ay);
    let s = P(`M${n1(ex0)},${n1(ey)} L${n1(ax)},${n1(ay)} L${n1(ex1)},${n1(ey)}Z`, roof, 2.6);
    for (let i = 1; i <= rows; i++) {
      const yy = ay + (ey - ay) * (i / (rows + 0.6)), a = lx(yy) + 5, b = rx(yy) - 5; if (b - a < 18) continue;
      const k = Math.max(2, Math.round((b - a) / 15)), w = (b - a) / k; let d = `M${n1(a)},${n1(yy)}`;
      for (let j = 0; j < k; j++) d += ` q${n1(w / 2)},5.5 ${n1(w)},0`;
      s += L(d, tile, 1.8);
    }
    return s + R(ex0 + 6, ey - 2, ex1 - ex0 - 12, 7, trim || tile, 2, 2);
  }
  // a band roof (a shop's tiled cornice): a trapezoid x0..x1, y0 (top) to y1, tile rows across
  function bandRoof(x0, x1, y0, y1, roof, tile, rows = 2) {
    let s = P(`M${x0 - 10},${y1} H${x1 + 10} L${x1 - 4},${y0} H${x0 + 4}Z`, roof, 2.6);
    for (let i = 1; i <= rows; i++) { const yy = y0 + (y1 - y0) * i / (rows + 1), k = Math.round((x1 - x0) / 15), w = (x1 - x0) / k; let d = `M${x0},${n1(yy)}`; for (let j = 0; j < k; j++) d += ` q${n1(w / 2)},5.5 ${n1(w)},0`; s += L(d, tile, 1.8); }
    return s;
  }
  // a chimney with bricks and a cap, top-left at x,y, foot at y1 (hide its foot behind the roof)
  const chimney = (x, y, y1, c = "#c47a5a", dk = "#a8604a") => R(x, y, 22, y1 - y, c, 2.2) + L(`M${x},${y + 13} H${x + 22} M${x},${y + 25} H${x + 22} M${x + 11},${y + 1} V${y + 13} M${x + 6},${y + 13} V${y + 25} M${x + 16},${y + 25} V${y + 37}`, dk, 1.3) + R(x - 3, y - 6, 28, 8, dk, 2.2, 2);
  // a lit window: shutters (with a little cut-out), curtains tied back, the glazing bars, a sill and a window box
  function shutWin(cx, cy, w, h, o = {}) {
    const x0 = cx - w / 2, y0 = cy - h / 2, x1 = x0 + w, y1 = y0 + h, sh = o.shut || "#5f8f8a", shD = o.shutD || "#4c7672";
    let s = "";
    if (o.shut !== false) [x0 - w * 0.42 - 2, x1 + 2].forEach((sx) => { const sw = w * 0.42; s += R(sx, y0, sw, h, sh, 2) + L(`M${n1(sx + sw / 2)},${n1(y0 + 5)} V${n1(y1 - 5)}`, shD, 1.3) + (o.cut === "heart" ? heart(sx + sw / 2, y0 + h * 0.24, 2.6, shD) : B.crescent(n1(sx + sw / 2 - 1), n1(y0 + h * 0.2), 2.8).replace(/fill="[^"]+"/, `fill="${shD}"`).replace(/stroke-width="[^"]+"/, 'stroke-width="0"')); });
    s += R(x0, y0, w, h, o.lit || LIT, 2.4, 2);
    const cu = o.curt || "#e0874a";
    s += F(`M${n1(x0 + 1.5)},${n1(y0 + 1.5)} H${n1(x0 + w * 0.34)} Q${n1(x0 + w * 0.12)},${n1(y0 + h * 0.42)} ${n1(x0 + 1.5)},${n1(y0 + h * 0.66)}Z`, cu) +
      F(`M${n1(x1 - 1.5)},${n1(y0 + 1.5)} H${n1(x1 - w * 0.34)} Q${n1(x1 - w * 0.12)},${n1(y0 + h * 0.42)} ${n1(x1 - 1.5)},${n1(y0 + h * 0.66)}Z`, cu);
    s += L(`M${n1(cx)},${n1(y0)} V${n1(y1)} M${n1(x0)},${n1(cy)} H${n1(x1)}`, O, 1.6);
    s += R(x0 - 5, y1, w + 10, 6, o.sill || "#f6e6c8", 2, 2);
    if (o.box) {
      s += R(x0 - 2, y1 + 6, w + 4, 11, o.boxC || "#a8754e", 2, 2);
      const k = Math.max(2, Math.round(w / 14));
      for (let i = 0; i < k; i++) { const bx = x0 + 4 + (w - 8) * (i + 0.5) / k; s += o.box === "flowers" ? A.bloom(bx, y1 + 4, 4.4, ["#e86f6a", "#f2c14e", "#f4a7b9"][i % 3], "#f6d77a") : A.pumpkin(bx, y1 + 7.5, 0.13 + (i % 2) * 0.03, ...(i % 2 ? BUTTER : [])); }
    }
    return s;
  }
  // an arched front door: planks, a round lit window, a brass knob; o.wreath hangs a little ring of leaves on it
  function door(cx, y, w, h, col = "#8a5e40", dk = "#74482d", o = {}) {
    const x0 = cx - w / 2, x1 = cx + w / 2;
    let s = P(`M${n1(x0)},${y} V${n1(y - h + w / 2)} Q${n1(x0)},${n1(y - h)} ${n1(cx)},${n1(y - h)} Q${n1(x1)},${n1(y - h)} ${n1(x1)},${n1(y - h + w / 2)} V${y}Z`, col, 2.4);
    s += L(`M${n1(cx - w * 0.22)},${y - 3} V${n1(y - h + w * 0.7)} M${n1(cx + w * 0.22)},${y - 3} V${n1(y - h + w * 0.7)}`, dk, 1.4);
    s += o.wreath ? [0, 1, 2, 3, 4, 5, 6, 7].map((i) => G(cx + Math.cos(i * 0.785) * w * 0.2, y - h + w * 0.55 + Math.sin(i * 0.785) * w * 0.2, `<path d="${A.leafP(9, 4)}" fill="${LEAF5[i % 5]}" ${A.st(1.1)}/>`, i * 45 + 90)).join("")
      : Ci(cx, y - h + w * 0.5, w * 0.17, o.lit || LIT, 1.8) + L(`M${n1(cx - w * 0.17)},${n1(y - h + w * 0.5)} H${n1(cx + w * 0.17)}`, O, 1.2);
    return s + Ci(x1 - w * 0.2, y - h * 0.42, 2.6, "#f2c14e", 1.2);
  }
  // two stone steps in front of a door, centre cx, ground y
  const steps = (cx, y, w) => R(cx - w / 2 - 8, y - 9, w + 16, 9, "#c9bfae", 2.2, 2) + R(cx - w / 2 - 16, y - 1, w + 32, 9, "#b5aa98", 2.2, 2);
  // a cottage with character, foot centre x,y: o = { wall, wallD, roof, tile, trim, lean (a crooked apex), rh, chim, chimC,
  // wins: [[fx, fy, w, h]], shut, shutD, curt, cut, box, boxC, door, doorDk, doorX, dw, dh, porch, lights (bulbs), jacks,
  // attic, plinth, wreath }
  function cottage(x, y, w, h, o = {}) {
    const x0 = x - w / 2, x1 = x + w / 2, top = y - h, lean = o.lean || 0, rh = o.rh || w * 0.46, over = o.over || 14;
    const ax = x + lean, ay = top - rh;
    let s = "";
    if (o.chim !== false) { const cx = x + (o.chimX != null ? o.chimX : w * 0.26), ct = ay + rh * 0.12 + (cx - ax) * rh / (x1 + over - ax) * 0.6; s += chimney(cx - 11, ct, top, o.chimC); }
    s += R(x0, top, w, h, o.wall || "#e9c9a0", 2.6) + F(`M${n1(x1 - w * 0.12)},${n1(top + 1.3)} H${n1(x1 - 1.3)} V${n1(y - 1.3)} H${n1(x1 - w * 0.12)}Z`, o.wallD || "#d9b28a");
    s += F(`M${n1(x0 + 1.3)},${y - 13} H${n1(x1 - 1.3)} V${y - 1.3} H${n1(x0 + 1.3)}Z`, o.plinth || "#b5a28e") + L(`M${x0},${y - 13} H${x1}`, O, 1.6);
    for (let i = 0; i < Math.floor(w / 26); i++) s += L(`M${n1(x0 + 13 + i * 26)},${y - 13} v12`, "#9a8a78", 1.2);
    (o.wins || [[-0.28, 0.56], [0.28, 0.56]]).forEach(([fx, fy, ww, wh]) => { s += shutWin(x + fx * w, y - fy * h, ww || w * 0.19, wh || w * 0.23, o); });
    const dx = x + (o.doorX || 0) * w, dw = o.dw || w * 0.22, dh = o.dh || Math.min(h * 0.62, dw * 1.85);
    if (o.porch) {
      s += R(dx - dw / 2 - 16, y - dh - 12, 6, dh + 12, "#f6e6c8", 2) + R(dx + dw / 2 + 10, y - dh - 12, 6, dh + 12, "#f6e6c8", 2);
      s += P(`M${n1(dx - dw / 2 - 26)},${n1(y - dh - 10)} L${n1(dx)},${n1(y - dh - 36)} L${n1(dx + dw / 2 + 26)},${n1(y - dh - 10)}Z`, o.roof || "#9a6a8a", 2.4);
    }
    s += door(dx, y - 1, dw, dh, o.door, o.doorDk, o) + steps(dx, y + 8, dw);
    s += gable(x0 - over, x1 + over, top + 6, ax, ay, o.roof || "#9a6a8a", o.tile || "#7f557a", o.rows || 3, o.trim);
    if (o.attic !== false) { const ar = Math.min(w * 0.07, rh * 0.17); s += Ci(ax, ay + rh * 0.58, ar, o.lit || LIT, 2.2) + L(`M${n1(ax - ar)},${n1(ay + rh * 0.58)} H${n1(ax + ar)} M${n1(ax)},${n1(ay + rh * 0.58 - ar)} V${n1(ay + rh * 0.58 + ar)}`, O, 1.3); }
    if (o.lights) s += Ci(x0 - over + 8, top + 8, 2.4, O, 0) + Ci(x1 + over - 8, top + 8, 2.4, O, 0) + bulbs([x0 - over + 8, top + 8], [x, top + 30], [x1 + over - 8, top + 8], o.lights);
    if (o.jacks) s += jack(dx - dw / 2 - 26, y + 10, 0.4) + jack(dx + dw / 2 + 26, y + 12, 0.34, true, ...BUTTER);
    return s;
  }
  // a little far-off cottage, foot centre x,y: a lit window, a chimney
  const farHouse = (x, y, s, wall, roof, lit = LIT) => G(x, y, R(5, -32, 6, 10, "#8a5e40", 1.4) + R(-13, -19, 26, 19, wall, 1.8) + P(`M-16,-18 L0,-32 L16,-18Z`, roof, 1.8) + R(-9, -14, 7, 7, lit, 1.2) + R(3, -11, 6, 11, "#6f4a32", 1.2), 0, s);
  // grass with life: darker patches, tufts, fallen leaves, pebbles, little pumpkins and toadstools, drawn back to front.
  // o = { f, band, dk, tuft, tuftLit, patches, tufts, leaves, pebbles, pumps, shrooms, flowers, noFill, skip(x,y), y0 }
  function richGround(y, sd, o = {}) {
    const r = rnd(sd), skip = (x, yy) => inZone(x, yy) || (o.skip && o.skip(x, yy)), out = [];
    const spot = (n, fn, y0 = (o.y0 || y + 14), y1 = 476) => { for (let i = 0; i < n; i++) { const x = 10 + r() * 660, yy = y0 + r() * (y1 - y0); if (skip(x, yy)) continue; out.push([yy, fn(n1(x), n1(yy), i)]); } };
    let s = o.noFill ? "" : ground(y, o.f || "#5b9358") + band(y, o.band || "#6fa964");
    const dk = o.dk || "#4f8450";
    for (let i = 0; i < (o.patches != null ? o.patches : 7); i++) { const x = r() * 680, yy = y + 30 + r() * (446 - y); s += F(`M${n1(x - 40)},${n1(yy)} Q${n1(x - 8)},${n1(yy - 10)} ${n1(x + 40)},${n1(yy - 2)} Q${n1(x + 6)},${n1(yy + 7)} ${n1(x - 40)},${n1(yy)}Z`, dk); }
    spot(o.tufts != null ? o.tufts : 16, (x, yy, i) => A.tuft(x, yy, 0.5 + (i % 3) * 0.16, o.tuft || "#7cb562", o.tuftLit || "#a2cf82"));
    spot(o.pebbles != null ? o.pebbles : 4, (x, yy) => A.stone(x, yy, 8, 4, "#b8ae9e", "#d2c8b6"));
    spot(o.flowers || 0, (x, yy, i) => A.daisy(x, yy, 5, i % 2 ? "#f6d77a" : CREAM, "#e0874a"));
    spot(o.leaves != null ? o.leaves : 24, (x, yy, i) => G(x, yy, `<path d="${A.leafP(10, 4.6)}" fill="${(o.leafC || LEAF5)[i % 5]}" ${A.st(1.2)}/>`, i * 67));
    spot(o.pumps || 0, (x, yy, i) => pumpkin(x, yy, 0.3 + (i % 3) * 0.06, i % 3 === 0));
    spot(o.shrooms || 0, (x, yy, i) => toadstool(x, yy, 0.5 + (i % 2) * 0.15, ["#e0604f", "#f0a25c", "#9b7fd0"][i % 3]));
    return s + out.sort((a, b) => a[0] - b[0]).map((p) => p[1]).join("");
  }
  // a garland's anchor: a little brass hook (so nothing ever hangs from thin air)
  const hook = (x, y) => Ci(x, y, 3, "#c9a050", 1.4);

  // ================================================================ Arcade Day: the town's birthday party in the square (Baba)
  S["hol-arcadeday-baba"] = { svg: () => {
    let o = sky("#cde6f2");
    o += Ci(600, 128, 30, "#fbe08a", 2.6) + Ci(600, 128, 21, "#fcebb0", 0);
    o += A.cloud(96, 72, 0.7) + A.cloud(560, 210, 0.45);
    // the square's houses and the clock tower behind
    o += townRow(5, 300, [[46, 80, 74], [138, 86, 92], [234, 76, 70], [452, 78, 76], [546, 88, 96], [640, 76, 70]], false);
    o += R(312, 150, 56, 150, "#e9cfa4", 2.6) + F(`M352,152 H367 V298 H352Z`, "#d6b588") + P(`M304,152 L340,104 L376,152Z`, "#c9604a", 2.6) + Ci(340, 182, 17, CREAM, 2.4) + L(`M340,182 V171 M340,182 L348,186`, O, 2.2) + R(328, 232, 24, 30, "#cfe6f2", 2.2, 2) + L(`M340,232 V262 M328,247 H352`, O, 1.4) + P(`M328,300 V286 Q340,274 352,286 V300Z`, "#a8754e", 2.2);
    // the square
    o += ground(330, "#ecd9b2") + band(330, "#f2e3c4");
    for (let i = 0; i < 9; i++) o += A.stone(30 + i * 76 + (i % 2) * 20, 452 - (i % 3) * 30, 9, 5, "#e2cba4", "#efdcbc");
    // bunting from the houses to the tower
    const cols = ["#e0604f", "#f2c14e", "#7fb0d8", "#8fc47a", "#f0a25c"], rev = cols.slice().reverse();
    o += bunting([0, 118], [150, 170], [312, 160], 9, cols) + bunting([368, 160], [520, 170], [680, 112], 9, cols) + bunting([0, 222], [96, 254], [204, 224], 6, rev) + bunting([486, 220], [590, 254], [680, 222], 6, rev);
    // the cake table on the left: the big birthday cake
    o += table(112, 372, 170, "#9fcfe0", "#86bcd0");
    let g = El(0, 0, 58, 8, "#e9d6b8", 2.4) + R(-48, -44, 96, 44, "#f6c6b0", 2.4, 6) + P(`M-48,-38 Q-48,-44 -42,-44 H42 Q48,-44 48,-38 V-30 Q44,-24 40,-30 Q34,-20 28,-30 Q22,-24 16,-30 Q8,-18 2,-30 Q-4,-24 -10,-30 Q-18,-20 -24,-30 Q-30,-24 -36,-30 Q-42,-20 -48,-30Z`, CREAM, 2);
    g += R(-32, -80, 64, 36, "#f8d877", 2.4, 5) + P(`M-32,-74 Q-32,-80 -26,-80 H26 Q32,-80 32,-74 V-68 Q26,-62 20,-68 Q12,-58 6,-68 Q0,-62 -6,-68 Q-14,-58 -20,-68 Q-26,-62 -32,-68Z`, CREAM, 2);
    [-20, -8, 4, 16].forEach((cx, i) => { g += R(cx - 2.5, -100, 5, 20, ["#7fb0d8", "#e0604f", "#8fc47a", "#f0a25c"][i], 1.6, 1) + P(`M${cx},-101 Q${cx - 4},-107 ${cx},-113 Q${cx + 4},-107 ${cx},-101Z`, LIT, 1.4); });
    [[-36, -14, "#e0604f"], [-16, -10, "#7fb0d8"], [10, -14, "#8fc47a"], [30, -10, "#f2c14e"], [-20, -54, "#e0604f"], [14, -52, "#7fb0d8"]].forEach(([a, b, c]) => { g += R(a, b, 6, 3, c, 0, 1); });
    o += G(112, 368, g);
    o += HP("cake-slice", 44, 372, 46, 0) + HP("teacup", 180, 372, 34, 0);
    // the party table on the right: cupcakes and a cake stand, balloons tied on
    o += table(570, 372, 170, "#f3c38e", "#e6a670");
    o += HP("cupcake", 512, 372, 42, 0) + HP("cupcake", 548, 372, 42, 2) + HP("cake-stand", 600, 372, 60, 0) + HP("cupcake", 644, 372, 42, 1);
    o += HP("balloon", 478, 470, 92, 0) + HP("balloon", 664, 470, 100, 1) + HP("balloon", 22, 470, 96, 2);
    o += confetti(11, 70, ["#e0604f", "#f2c14e", "#7fb0d8", "#8fc47a", "#f0a25c"]);
    return o;
  } };

  // ================================================================ New Year's: fireworks over the square, by the blimp mast (Pepper)
  S["hol-newyear-pepper"] = { svg: () => {
    let o = sky("#33407a") + starry(3, 70, 260);
    o += firework(230, 150, 44, "#f2c14e", 1, "#fbe08a") + trail(230, 200, 300, "#f2c14e");
    o += firework(574, 128, 60, "#e8818a", 2, "#f6b8c4") + trail(574, 196, 330, "#e8818a");
    o += firework(486, 238, 40, "#7fd0b0", 4, "#b4e6d0") + firework(640, 270, 26, "#f2c14e", 7) + firework(40, 110, 28, "#9bc4f0", 8, "#cfe2f8");
    // the town below the hill, all its windows lit
    o += hill(`M-6,330 Q120,306 250,318 Q400,330 520,312 Q620,300 690,312`, "#4f5f94");
    o += townRow(9, 340, [[30, 56, 52], [96, 60, 66], [168, 52, 50], [512, 58, 60], [580, 62, 70], [650, 56, 52]], true);
    // the snowy hill where she stands
    o += ground(372, "#d7e0ef") + band(372, "#e6ecf5");
    // the blimp moored at its mast
    o += R(30, 236, 8, 140, "#8a7a9a", 2.2) + L(`M34,250 L20,372 M34,250 L50,372`, O, 1.6) + Ci(34, 234, 6, "#e0604f", 1.8) + L(`M38,232 L52,229`, O, 2);
    o += G(118, 226, P(`M58,-4 L82,-24 L84,-6 L80,10 L58,6Z`, "#c9504a", 2.4) + El(0, 0, 70, 27, "#e0604f", 2.6) + F(`M-60,8 Q0,24 62,8 Q40,22 0,24 Q-40,22 -60,8Z`, "#c9504a") +
      L(`M-68,-2 Q0,-8 68,-2`, CREAM, 3) + R(-22, 26, 44, 16, "#f6ead4", 2.2, 5) + R(-14, 30, 9, 8, LIT, 1.4, 2) + R(4, 30, 9, 8, LIT, 1.4, 2) + L(`M-16,24 L-12,27 M16,24 L12,27`, O, 1.6), -4);
    // fir trees with snow and a lamp
    o += B.pine(40, 420, 96, "#4f7a5a", SNOW) + B.pine(628, 426, 110, "#4f7a5a", SNOW) + B.pine(580, 400, 70, "#5f8a5a", SNOW);
    o += B.lamp(490, 452, 110, LIT, "#5a6a8a", true);
    // two mugs on a crate
    o += R(160, 418, 56, 34, "#c9a57a", 2.4, 3) + L(`M162,435 H214`, "#a8754e", 1.6) + HP("mug", 176, 420, 30, 0) + HP("mug", 200, 420, 30, 0);
    return o;
  } };

  // ================================================================ New Year's: the hilltop above town at midnight (Blueberry)
  S["hol-newyear-blueberry"] = { svg: () => {
    let o = sky("#3d3878") + starry(13, 80, 240);
    o += B.crescent(70, 60, 22);
    o += firework(560, 120, 54, "#f2c14e", 11, "#fbe08a") + firework(470, 210, 34, "#e8818a", 12) + firework(626, 230, 30, "#7fd0b0", 13) + firework(140, 190, 44, "#9bc4f0", 14, "#cfe2f8") + firework(36, 250, 22, "#f0a25c", 16);
    o += trail(560, 180, 300, "#f2c14e") + trail(140, 240, 300, "#9bc4f0");
    // the town far below in the valley
    o += hill(`M-6,300 Q140,280 300,292 Q460,304 690,284`, "#5a5a98");
    for (let i = 0; i < 16; i++) { const x = 20 + i * 42 + (i % 3) * 6, y = 304 - (i % 2) * 4; if (x > 250 && x < 430) continue; o += R(x - 9, y - 14, 18, 14, ["#8e9cc8", "#a88fb8", "#c4a088"][i % 3], 1.6, 1) + P(`M${x - 11},${y - 13} L${x},${y - 22} L${x + 11},${y - 13}Z`, "#4f4a86", 1.6) + R(x - 3, y - 10, 6, 5, LIT, 0); }
    // the snowy hilltop and the trail coming up it
    o += hill(`M-6,352 Q160,320 340,330 Q520,340 690,318`, "#d9e0f0") + P(`M240,480 Q300,410 344,334 Q392,410 470,480Z`, "#e9ddc8", 2);
    o += B.pine(54, 400, 118, "#4f7a5a", SNOW) + B.pine(130, 380, 80, "#5f8a5a", SNOW) + B.pine(600, 396, 124, "#4f7a5a", SNOW) + B.pine(530, 372, 70, "#5f8a5a", SNOW) + B.pine(660, 370, 72, "#5f8a5a", SNOW);
    // the trail sign
    o += R(470, 392, 8, 66, "#a8754e", 2.2) + G(474, 398, P(`M-34,-12 H28 L40,0 L28,12 H-34Z`, "#d9a96a", 2.2) + L(`M-24,-2 H20 M-24,4 H10`, "#a8754e", 2), -4);
    // the picnic blanket, flask and cocoa
    o += P(`M60,452 L94,420 L208,424 L196,460Z`, "#e0604f", 2.4) + L(`M78,438 L200,442 M70,446 L198,451`, "#f6b48e", 2);
    o += R(116, 402, 16, 34, "#5f8fb8", 2.2, 4) + R(114, 396, 20, 8, "#4a6f96", 2, 3) + HP("mug", 154, 438, 28, 0);
    return o;
  } };

  // ================================================================ Lunar New Year: the moon gate on the bamboo path, dumplings ready (Leelee)
  S["hol-lunar-leelee"] = { svg: () => {
    let o = sky("#f6d9b4");
    o += A.cloud(110, 66, 0.6, "#fdf0de", "#f2dcc2", "#fff6ea") + A.cloud(590, 120, 0.7, "#fdf0de", "#f2dcc2", "#fff6ea");
    // the garden seen through the gate: a green hill and bamboo
    o += hill(`M-6,250 Q140,230 300,240 Q460,250 690,232`, "#b8d6a0");
    const r = rnd(7);
    for (let i = 0; i < 12; i++) { if (i > 2 && i < 9) continue; const x = 200 + i * 26 + r() * 8, lean = (r() - 0.5) * 10, top = 140 + r() * 40; o += B.stalk(n1(x), 372, n1(x + lean), n1(top), 7, "#7fae5e", 6, "#a6cc7c"); }
    // the garden wall with its round moon gate (cream plaster, a tiled cap)
    o += `<path d="M-6,120 H686 V372 H-6Z M210,250 A130,130 0 1 0 470,250 A130,130 0 1 0 210,250Z" fill="#f6e8cf" fill-rule="evenodd" ${A.st(2.6)}/>`;
    o += `<circle cx="340" cy="250" r="136" fill="none" stroke="#e2cfac" stroke-width="6"/><circle cx="340" cy="250" r="140" fill="none" stroke="${O}" stroke-width="2.4"/>`;
    o += P(`M-6,104 H686 L676,126 H4Z`, "#5f8f8a", 2.6);
    for (let x = 6; x < 686; x += 28) o += L(`M${x},106 Q${x + 14},114 ${x + 28},106`, "#4a7a75", 1.6);
    // red lanterns along the wall top
    const LC = [["#e0604f", "#c94c40"], ["#e5534b", "#c23f3a"]];
    o += lanternLine([-6, 128], [110, 156], [210, 130], 4, 16, LC) + lanternLine([470, 130], [570, 156], [686, 128], 4, 16, LC);
    // the path through the gate
    o += P(`M-6,372 H686 V490 H-6Z`, "#cfd9b8", 2.4) + P(`M262,372 H420 Q470,430 520,490 H160 Q210,430 262,372Z`, "#e6d6b4", 2.2);
    for (let i = 0; i < 5; i++) o += El(340 + (i % 2 ? 26 : -22), 392 + i * 20, 20 + i * 4, 6 + i, "#d6c29c", 1.8);
    // the table of steamers and the tea on the left
    o += table(108, 388, 160, "#e5534b", "#c94c40");
    o += HP("steamer", 64, 388, 64) + HP("teapot", 122, 388, 40, 0) + HP("tea-bowl", 160, 388, 30, 0);
    // a plum branch with red blossoms on the right, and mandarins in a bowl
    const br = `M686,248 Q620,270 560,256 Q540,252 520,266`, tw = `M600,264 Q590,286 570,294`;
    o += L(br, O, 6) + L(br, "#8a5e40", 3) + L(tw, O, 4.6) + L(tw, "#8a5e40", 2.2);
    [[530, 262], [556, 250], [586, 266], [612, 260], [640, 252], [570, 292], [662, 256], [544, 276]].forEach(([x, y], i) => { o += A.bloom(x, y, 7, i % 2 ? "#e86f6a" : "#f08a7e", "#f6d77a"); });
    o += G(578, 436, B.apple(-18, -20, 11, "#f0a248", false) + B.apple(2, -24, 12, "#f4a848", true) + B.apple(22, -19, 11, "#f0a248", false) + P(`M-40,-14 Q-38,10 0,12 Q38,10 40,-14Z`, "#5f8fb8", 2.4) + R(-40, -17, 80, 5, "#4a6f96", 2, 2));
    o += redEnv(626, 452, -12) + redEnv(648, 446, 10);
    return o;
  } };

  // ================================================================ Lunar New Year: lanterns over the square, the lion-dance head ready (Lion)
  // the lion-dance head: a costume, sitting on its stand
  function lionHead(x, y, s) {
    let g = R(-58, 52, 116, 44, "#c98a5a", 2.4, 4) + L(`M-58,74 H58`, "#a8743f", 1.8);
    for (let i = 0; i < 7; i++) g += P(`M${-31.5 + i * 9},44 Q${-27 + i * 9},70 ${-22.5 + i * 9},44Z`, i % 2 ? "#f6c66a" : "#f0a248", 1.6);
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; g += Ci(Math.cos(a) * 54, Math.sin(a) * 46 - 4, 15, i % 2 ? "#f6c66a" : "#f0a248", 2.2); }
    g += El(0, -4, 52, 44, "#e5534b", 2.6) + P(`M-46,-24 Q0,-56 46,-24 Q0,-40 -46,-24Z`, "#f2c14e", 2.2) + Ci(0, -36, 8, "#cfe6f2", 2) + P(`M-4,-48 Q0,-62 4,-48Z`, "#8fc47a", 1.8);
    g += Ci(-20, -10, 15, CREAM, 2.2) + Ci(20, -10, 15, CREAM, 2.2) + Ci(-18, -8, 8, O, 0) + Ci(22, -8, 8, O, 0) + Ci(-15, -11, 2.6, CREAM, 0) + Ci(25, -11, 2.6, CREAM, 0);
    g += L(`M-34,-29 Q-20,-38 -6,-29 M6,-29 Q20,-38 34,-29`, O, 3);
    g += El(0, 12, 14, 10, "#f2c14e", 2.2) + P(`M-30,22 Q0,40 30,22 Q22,42 0,44 Q-22,42 -30,22Z`, "#f2b7a8", 2.2) + P(`M-24,30 Q0,48 24,30 Q12,52 0,52 Q-12,52 -24,30Z`, "#e5534b", 2);
    g += Ci(-38, 10, 6, "#8fc47a", 1.8) + Ci(38, 10, 6, "#8fc47a", 1.8);
    [[-28, -58, "#7fb0d8"], [0, -66, "#f6c66a"], [28, -58, "#8fc47a"]].forEach(([px, py, c]) => { g += Ci(px, py, 8, c, 2); });
    return G(x, y, g, 0, s);
  }
  S["hol-lunar-lion"] = { svg: () => {
    let o = sky("#2f4c78") + starry(21, 50, 200);
    o += moon(600, 70, 26);
    o += townRow(23, 316, [[40, 82, 96], [132, 84, 108], [548, 84, 104], [640, 82, 92]], true);
    o += R(190, 210, 300, 106, "#c9a88a", 2.4) + P(`M176,214 Q340,170 504,214 L494,226 Q340,186 186,226Z`, "#c94c40", 2.4) + R(226, 248, 40, 40, LIT, 2) + R(414, 248, 40, 40, LIT, 2) + R(306, 240, 68, 76, "#c94c40", 2.2, 3) + L(`M340,240 V316`, O, 1.6);
    [[318, 262], [330, 262], [350, 262], [362, 262], [318, 290], [330, 290], [350, 290], [362, 290]].forEach(([x, y]) => { o += Ci(x, y, 2.4, "#f2c14e", 1); });
    o += R(280, 236, 16, 70, "#e5534b", 2) + R(384, 236, 16, 70, "#e5534b", 2) + R(284, 244, 8, 54, "#f2c14e", 0) + R(388, 244, 8, 54, "#f2c14e", 0);
    // lantern strings criss-crossing the square
    const LC = [["#e0604f", "#c94c40"], ["#f0a248", "#d88a36"], ["#e5534b", "#c23f3a"]];
    o += R(337, 112, 6, 82, "#c94c40", 2) + Ci(340, 110, 6, "#f2c14e", 1.8) + lanternLine([-6, 110], [170, 170], [340, 118], 5, 14, LC) + lanternLine([340, 118], [510, 170], [686, 110], 5, 14, LC);
    o += lanternLine([-6, 190], [100, 232], [190, 218], 3, 12, LC) + lanternLine([490, 218], [580, 232], [686, 190], 3, 12, LC);
    // the square's paving
    o += P(`M-6,316 H686 V490 H-6Z`, "#e2c9a4", 2.4) + F(`M-6,330 H686 V340 H-6Z`, "#ecd8b8");
    for (let i = 0; i < 8; i++) o += A.stone(40 + i * 86 + (i % 2) * 24, 462 - (i % 3) * 26, 10, 5, "#d6bb94", "#e6d0ae");
    o += lionHead(590, 360, 0.92);
    // a little table: red envelopes and a bowl of mandarins, left
    o += table(104, 392, 150, "#f2c14e", "#e2b444");
    o += G(64, 392, B.apple(-14, -14, 10, "#f0a248", false) + B.apple(4, -18, 11, "#f4a848", true) + B.apple(18, -13, 10, "#f0a248", false) + P(`M-30,-10 Q-28,8 0,10 Q28,8 30,-10Z`, CREAM, 2.2) + R(-30, -13, 60, 5, "#e6d6b4", 1.8, 2));
    o += redEnv(120, 380, -8) + redEnv(142, 382, 6) + redEnv(162, 380, -4);
    return o;
  } };

  // ================================================================ Valentine's: tea for two outside the tea shop (Rosie)
  S["hol-valentine-rosie"] = { svg: () => {
    let o = sky("#f4e6e0");
    o += A.cloud(600, 70, 0.7, "#fdf0e6", "#f2dcd0", "#fff6ee") + A.cloud(90, 100, 0.5, "#fdf0e6", "#f2dcd0", "#fff6ee");
    // the tea shop front, left: a round window with a hearts display, the door, a scalloped awning
    o += R(-6, 120, 214, 236, "#f4c89a", 2.6) + R(-14, 104, 232, 20, "#5f8fb8", 2.6, 3);
    o += Ci(70, 200, 46, "#cfe6f2", 2.6) + heart(56, 192, 13, "#e86f6a") + heart(86, 210, 10, "#f2a65a", 10) + heart(80, 178, 8, "#f2c14e", -10) + L(`M24,200 H116 M70,154 V246`, O, 1.6);
    o += R(146, 220, 48, 136, "#a8754e", 2.4, 4) + R(154, 232, 32, 30, "#cfe6f2", 2, 3) + Ci(184, 296, 2.6, LIT, 1);
    o += P(`M-6,130 H210 L204,146 H-6Z`, "#e86f6a", 2.2);
    for (let i = 0; i < 9; i++) o += P(`M${-6 + i * 24},146 Q${6 + i * 24},160 ${18 + i * 24},146Z`, i % 2 ? "#f2c14e" : "#e86f6a", 1.8);
    // a heart-shaped topiary in a big pot on the right, heart balloons tied to it
    o += HP("balloon", 528, 356, 76, 0) + HP("balloon", 648, 358, 70, 1);
    o += R(586, 250, 10, 90, "#8a5e40", 2.2) + heart(591, 210, 56, "#7aa866") + heart(591, 210, 44, "#94bf7c") + heart(570, 196, 7, "#e86f6a") + heart(612, 192, 7, "#f2c14e") + heart(600, 226, 7, "#e0604f") + heart(578, 230, 6, "#f2a65a");
    o += A.pot(591, 352, 70, 34, "#e09a70", "#eab08a", "#cc845e");

    // a heart garland from the shop to the tree
    const bow = (x, y) => P(`M${x},${y} L${x - 9},${y - 6} L${x - 9},${y + 6}Z M${x},${y} L${x + 9},${y - 6} L${x + 9},${y + 6}Z`, "#e0604f", 1.6) + Ci(x, y, 3, "#c94c40", 1.4);
    o += L(`M208,170 Q400,236 584,262`, O, 1.6) + bow(208, 170) + bow(584, 262);
    for (let i = 1; i < 9; i++) { const p = B.qpt([208, 170], [400, 236], [584, 262], i / 9); if (p[0] > 226 && p[0] < 454 && p[1] + 12 > 176) { if (i % 2) continue; } o += heart(p[0], p[1] + 12, 9, ["#e86f6a", "#f2a65a", "#f2c14e", "#e0604f"][i % 4]); }
    // the terrace
    o += ground(356, "#e6d3b0") + band(358, "#efe0c4");
    // the table for two, with shortbread hearts, the teapot and cups (right)
    o += table(560, 392, 150, "#f8e6cf", "#ecd2b0");
    o += A.scatter(12, 17, 0, 680, 400, 470, (x, y, k) => A.daisy(x, y, 7, k % 2 ? "#fbe3d6" : CREAM, "#f2c14e"));
    o += HP("teapot", 548, 392, 52, 0) + HP("teacup", 596, 392, 34, 0) + HP("teacup", 624, 392, 34, 0) + G(500, 360, R(-12, -9, 24, 18, "#fbe3d6", 1.8, 2) + heart(0, 1, 5, "#e86f6a"), -8);
    o += G(508, 392, El(0, -2, 24, 5, CREAM, 2) + heart(-10, -10, 7, "#e6a870") + heart(6, -11, 7, "#e6a870", 8) + heart(-2, -18, 6, "#e6a870", -6));
    // pots of tulips at the front
    o += A.tulip(46, 440, 30, "#e86f6a", "#d0605a", 2) + A.tulip(62, 440, 36, "#f2c14e", "#e2b044", 3) + A.tulip(76, 440, 30, "#f6b48e", "#ea9a72", 4) + A.pot(60, 474, 58, 34);
    o += A.tulip(176, 448, 26, "#e0604f", "#c94c40", 5) + A.tulip(192, 448, 30, "#f8d877", "#ecc15a", 6) + A.pot(184, 476, 46, 28, "#7fb0d8", "#9cc4e2", "#6a9cc4");
    return o;
  } };

  // ================================================================ Valentine's: paper-heart boats on the lagoon (Capy)
  const heartBoat = (x, y, s, sail) => G(x, y, L(`M0,-4 V-40`, O, 3.6) + L(`M0,-4 V-40`, "#a8754e", 1.6) + heart(10, -26, 13, sail) + P(`M-30,-6 Q0,14 30,-6 Q16,0 0,0 Q-16,0 -30,-6Z`, "#8fc47a", 2.2) + L(`M-24,-4 Q0,6 24,-4`, "#6f9a52", 1.4), 0, s);
  S["hol-valentine-capy"] = { svg: () => {
    let o = sky("#f8dcc4");
    o += Ci(560, 150, 34, "#f8d070", 2.6) + Ci(560, 150, 25, "#fbdf94", 0);
    o += A.cloud(110, 80, 0.6, "#fdf0e2", "#f2dccc", "#fff6ec") + A.cloud(620, 72, 0.5, "#fdf0e2", "#f2dccc", "#fff6ec");
    o += hill(`M-6,236 Q140,224 300,232 Q460,238 690,224`, "#a8d0a0");
    const palm = (x, y, h, k) => { const d = `M${x},${y} Q${x + k * 16},${y - h * 0.5} ${x + k * 6},${y - h}`; let s = L(d, O, 9) + L(d, "#b88a5a", 5.6);
      [-150, -110, -60, -20, 20, 60].forEach((a, i) => { s += G(x + k * 6, y - h, `<path d="M0,0 Q22,-12 46,4 Q24,-2 0,0Z" fill="${i % 2 ? "#6f9a52" : "#7fae5e"}" ${A.st(2)}/>`, a); }); return s; };
    o += palm(40, 250, 120, 1) + palm(586, 248, 70, -1) + palm(646, 252, 110, -1);
    o += L(`M118,240 Q132,206 150,170`, O, 1.4) + R(115, 234, 6, 12, "#a8754e", 1.6, 1) + heart(150, 152, 22, "#e86f6a", 8) + [[146, 186], [140, 210], [136, 236]].map(([x, y], i) => G(x, y, P(`M-6,-4 L0,0 L-6,4Z M6,-4 L0,0 L6,4Z`, i % 2 ? "#f2c14e" : "#f6b48e", 1.4))).join("");
    // the lagoon
    o += P(`M-6,250 Q170,240 340,246 Q510,252 690,242 V400 H-6Z`, "#9fd3d8", 2.4);
    for (let i = 0; i < 9; i++) o += L(`M${30 + i * 74},${276 + (i % 3) * 30} q10,-5 20,0 t20,0`, "#c3e6e8", 2.2);

    // the heart boats, the yellow one furthest out
    o += heartBoat(470, 268, 0.75, "#f2c14e") + heartBoat(196, 302, 1.05, "#e86f6a") + heartBoat(560, 338, 1.25, "#f0a25c") + heartBoat(80, 362, 1.15, "#e0604f") + heartBoat(640, 384, 1, "#f6b48e");
    [[210, 352], [470, 372], [250, 280], [410, 300]].forEach(([x, y], i) => { o += P(`M${x - 16},${y} a16,7 0 1 0 32,0 a16,7 0 1 0 -32,0Z`, "#7fae5e", 2) + L(`M${x},${y} L${x + 12},${y - 4}`, O, 1.6) + (i % 2 ? A.bloom(x - 6, y - 4, 5, "#f8d0d9", "#f6d77a") : ""); });
    // the sandy shore where he stands
    o += P(`M-6,400 Q170,384 340,392 Q510,400 690,384 V490 H-6Z`, "#f2dcae", 2.4) + band(398, "#f6e6c2");
    // paper and scissors on a flat rock, and two waiting boats
    o += A.stone(120, 456, 52, 20, "#d9ccb8", "#ebe1cf") + G(96, 434, R(-14, -9, 28, 18, "#f6b48e", 1.8, 1), -6) + heart(134, 434, 8, "#e86f6a") + G(160, 436, L(`M-8,-6 L8,6 M-8,6 L8,-6`, O, 2) + Ci(-10, -7, 3.6, "#7fb0d8", 1.6) + Ci(-10, 7, 3.6, "#7fb0d8", 1.6));
    o += P(`M500,470 L520,430 L660,432 L672,474Z`, "#f6b48e", 2.4) + L(`M512,452 L666,454`, "#fbd0b8", 2.4) + G(560, 448, El(0, 0, 24, 6, CREAM, 2) + P(`M-16,-2 Q-16,-18 0,-18 Q16,-18 16,-2Z`, "#f6c6b0", 2) + heart(0, -12, 6, "#e86f6a")) + HP("teacup", 620, 450, 28, 0);
    o += A.tuft(214, 470, 1.1) + A.tuft(476, 476, 1) + A.tuft(30, 478, 0.9);
    return o;
  } };

  // ================================================================ April Fools': a Christmas card... in April (Jingles). The joke: it's sunny
  // spring, the "snow" is a cream sheet and paper, the snowman is a stack of cream pies wearing a clown nose and a jester
  // hat, and tulips poke up through holes in the sheet.
  function paperFlake(x, y, r, rot) {
    let s = ""; for (let i = 0; i < 6; i++) s += G(0, 0, P(`M-3,0 L0,${-r} L3,0Z`, "#eef4fa", 1.4) + Ci(0, -r * 0.55, 2.2, "#cfdff0", 0), i * 60);
    return G(x, y, s + Ci(0, 0, 4, "#eef4fa", 1.4), rot);
  }
  S["hol-fools-jingles"] = { svg: () => {
    let o = sky("#cde8f4");
    o += Ci(96, 112, 32, "#fbe08a", 2.6) + Ci(96, 112, 23, "#fcebb0", 0);
    o += A.cloud(600, 70, 0.6);
    // green spring trees with paper snow perched on top
    o += A.tree(70, 330, 110, [[0, -18, 62, 48], [-30, 10, 30, 24], [36, 8, 34, 26]], GREEN, "#9a6a48", 41);
    o += P(`M24,214 Q30,196 50,196 Q60,184 78,190 Q96,184 108,198 Q118,208 110,218 L104,212 L98,224 L90,214 L80,226 L70,214 L60,224 L50,214 L40,226 L32,214Z`, SNOW, 2);
    o += A.tree(614, 318, 100, [[0, -16, 58, 44]], GREEN, "#9a6a48", 43) + P(`M568,206 Q574,188 594,188 Q606,176 624,182 Q642,178 652,192 Q660,202 652,210 L646,204 L640,216 L632,206 L622,218 L612,206 L602,216 L592,206 L582,218 L574,206Z`, SNOW, 2);
    // a string of paper snowflakes from tree to tree
    o += L(`M120,170 Q330,240 560,180`, O, 1.4);
    for (let i = 1; i < 8; i++) { const p = B.qpt([120, 170], [330, 240], [560, 180], i / 8); if (p[0] > 214 && p[0] < 466) continue; o += L(`M${n1(p[0])},${n1(p[1])} V${n1(p[1] + 12)}`, O, 1.2) + paperFlake(p[0], p[1] + 24, 11, i * 17); }
    // the spring meadow, and the big cream sheet laid over it for snow
    o += ground(318, "#a9d08c");
    o += P(`M-6,350 Q100,330 220,338 Q340,346 460,334 Q580,322 690,336 V490 H-6Z`, SNOW, 2.6);
    for (let i = 0; i < 7; i++) o += L(`M${20 + i * 96},${352 + (i % 3) * 30} q14,10 30,4`, "#d6dfea", 2);
    // tulips poking up through holes in the sheet
    [[60, 400, "#f4a7b9"], [236, 446, "#f8d877"], [560, 430, "#f6b48e"], [640, 470, "#c9b3e6"], [470, 462, "#f8d877"]].forEach(([x, y, c], i) => { o += El(x, y, 12, 4, "#8fbf6a", 1.8) + A.tulip(x, y, 30, c, "#e8a07a", 60 + i); });
    // the pie snowman with a clown nose and a jester hat, left
    // the snowman: cut from cardboard and propped on a stick, with a clown nose and a jester hat
    const zig = (r, n) => { let d = ""; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, rr = i % 2 ? r * 0.9 : r; d += (i ? "L" : "M") + n1(Math.cos(a) * rr) + "," + n1(Math.sin(a) * rr); } return d + "Z"; };
    o += G(150, 432, L(`M30,0 L46,-50`, O, 4.6) + L(`M30,0 L46,-50`, "#c9a57a", 2.4) + G(0, -34, P(zig(36, 40), SNOW, 2.2)) + G(0, -92, P(zig(26, 32), SNOW, 2.2)) +
      L(`M-24,-50 L-50,-70 M24,-50 L50,-72`, O, 4) + L(`M-24,-50 L-50,-70 M24,-50 L50,-72`, "#a8754e", 2) + Ci(-9, -96, 3, O, 0) + Ci(9, -96, 3, O, 0) + Ci(0, -86, 6, "#e5534b", 1.8) + L(`M-8,-77 Q0,-72 8,-77`, O, 1.8) +
      Ci(0, -40, 3, O, 0) + Ci(0, -26, 3, O, 0) + P(`M-18,-112 L-22,-138 L-2,-116Z`, "#e0604f", 2) + P(`M18,-112 L24,-136 L2,-116Z`, "#7fb0d8", 2) + Ci(-22, -140, 4, LIT, 1.6) + Ci(24, -138, 4, LIT, 1.6));
    // the ladder and the bucket of paper snow, right
    const ld = `M520,456 L566,280 M556,456 L600,284`;
    o += L(ld, O, 6) + L(ld, "#c9a57a", 3);
    for (let i = 1; i < 6; i++) { const t = i / 6, d = `M${n1(520 + 46 * t)},${n1(456 - 176 * t)} H${n1(556 + 44 * t)}`; o += L(d, O, 5) + L(d, "#c9a57a", 2.4); }
    o += P(`M562,256 L600,256 L594,286 H568Z`, "#8fb0c8", 2.2) + El(581, 256, 19, 4, "#7a9cb8", 2) + R(566, 248, 28, 6, SNOW, 1.4, 3);
    // a wrapped present, to sell the joke
    o += B.gift(40, 420, 40, 34, "#e0604f", "#f2c14e");
    // paper snow coming down
    o += confetti(19, 40, ["#eef4fa", "#dfe9f4"], (x, y) => inZone(x, y) || y > 330);
    return o;
  } };

  // ================================================================ April Fools': the moon is made of cheese (Cheese): a wheel of a moon with a wedge cut out
  S["hol-fools-cheese"] = { svg: () => {
    let o = sky("#2f3f74") + starry(31, 70, 300, "#fbefcf", (x, y) => Math.hypot(x - 560, y - 150) < 96);
    o += G(560, 150, P(`M0,0 L74,-28 A80,80 0 1 1 30,-74Z`, "#f6cf5a", 2.8) +
      Ci(-30, -20, 12, "#e2b444", 1.8) + Ci(-10, 36, 9, "#e2b444", 1.8) + Ci(28, 18, 7, "#e2b444", 1.8) + Ci(-46, 22, 6, "#e2b444", 1.8) + Ci(-4, -48, 6, "#e2b444", 1.8) + Ci(48, 46, 8, "#e2b444", 1.8));
    // the missing wedge, floating off
    o += G(470, 250, P(`M0,0 L44,-16 L40,12Z`, "#f6cf5a", 2.2) + Ci(30, -2, 4, "#e2b444", 1.4), -18);
    // the observatory dome on the hill, left
    o += hill(`M-6,330 Q120,300 260,316 Q420,334 690,310`, "#4f6a8e");
    o += R(30, 220, 120, 96, "#d9cfc0", 2.6) + P(`M24,224 A66,66 0 0 1 156,224Z`, "#b8c4d4", 2.6) + P(`M78,170 L92,166 L104,222 H86Z`, "#5a6a8a", 2.2) + R(74, 262, 32, 54, "#a8754e", 2.2, 3) + R(40, 246, 22, 22, LIT, 2) + R(118, 246, 22, 22, LIT, 2);
    // the near hill where Cheese stands
    o += ground(372, "#7fae7c") + band(372, "#94c08e");
    // the telescope on its tripod, pointed at the moon
    const tp = `M520,456 L548,396 M584,456 L556,396 M552,456 V398`;
    o += L(tp, O, 5) + L(tp, "#a8754e", 2.6);
    o += G(552, 392, R(-44, -12, 88, 24, "#d9534a", 2.4, 8) + R(34, -16, 16, 32, "#c9a050", 2.2, 4) + R(-58, -8, 16, 16, "#c9a050", 2.2, 3) + R(-10, -14, 20, 28, "#5a6a8a", 2, 3), -62);
    // a plate with a cheese wedge, and a notebook of moon sketches, left front
    o += El(110, 452, 46, 10, CREAM, 2.4) + P(`M80,446 L140,432 L140,450 L80,456Z`, "#f6cf5a", 2.2) + Ci(112, 446, 3, "#e2b444", 0) + Ci(128, 442, 2.4, "#e2b444", 0);
    o += G(190, 456, R(-24, -18, 48, 34, "#f6ead4", 2.2, 3) + Ci(-8, -2, 9, "#f6cf5a", 1.6) + Ci(-10, -4, 2, "#e2b444", 0) + L(`M6,-8 H18 M6,-2 H18 M6,4 H16`, "#c9a57a", 1.6), -6);
    o += A.tuft(40, 470, 1.1) + A.tuft(640, 466, 1.1) + A.tuft(470, 474, 0.9);
    return o;
  } };

  // ================================================================ Earth Day: planting young oaks along the lane (Hazel)
  function sapling(x, y, h, sd) {
    return El(x, y, 26, 7, "#a8744f", 2.2) + L(`M${x + 12},${y} V${y - h * 0.8}`, O, 4.4) + L(`M${x + 12},${y} V${y - h * 0.8}`, "#c9a57a", 2.2) +
      A.stem(`M${x},${y - 2} Q${x - 2},${y - h * 0.5} ${x},${y - h}`, "#8a5e40", 3) + L(`M${x},${y - h * 0.55} L${x + 12},${y - h * 0.55}`, "#8fc47a", 2) + A.crown(x, y - h - 12, 20, 16, GREEN, sd, 1.3);
  }
  S["hol-earth-hazel"] = { svg: () => {
    let o = sky("#cfe8ee");
    o += Ci(560, 110, 30, "#fbe08a", 2.6) + Ci(560, 110, 21, "#fcebb0", 0);
    o += A.cloud(110, 70, 0.7) + A.cloud(640, 188, 0.45) + A.cloud(200, 160, 0.4);
    o += A.bird(150, 120, 1) + A.bird(170, 132, 0.8);
    o += hill(`M-6,262 Q120,240 260,252 Q420,264 690,238`, "#bcdca4");
    o += A.windmill(600, 258, 0.6, 26);
    o += A.farTree(470, 262, 12, "#9cc99a", "#7fae7c", 3) + A.farTree(510, 258, 10, "#9cc99a", "#7fae7c", 5) + A.farTree(60, 258, 12, "#9cc99a", "#7fae7c", 7);
    o += A.tree(84, 360, 140, [[0, -30, 76, 58], [-46, 6, 38, 30], [44, 2, 42, 32]], GREEN, "#9a6a48", 51);
    // the meadow and the lane
    o += ground(318, "#a9d08c") + P(`M250,318 Q300,316 340,316 Q380,316 430,318 Q480,410 540,490 H140 Q200,410 250,318Z`, "#ecd9b2", 2.4);
    // the young oaks along the lane, each staked
    o += sapling(232, 332, 40, 3) + sapling(470, 334, 44, 5) + sapling(190, 382, 52, 7) + sapling(520, 388, 56, 9) + sapling(118, 446, 64, 11) + sapling(600, 450, 66, 13);
    // the watering can, a spade in a heap of soil
    o += A.wateringCan(52, 476, 0.5);
    o += El(650, 474, 26, 7, "#a8744f", 2.2) + G(660, 466, R(-3, -64, 6, 52, "#a8754e", 2) + P(`M-12,-12 H12 L10,10 Q0,16 -10,10Z`, "#9aa4b0", 2.2) + R(-10, -74, 20, 8, "#a8754e", 2, 3), 14);
    o += A.pot(640, 400, 30, 22) + A.crown(640, 368, 12, 10, GREEN, 19, 1.4) + A.pot(30, 412, 30, 22) + A.crown(30, 380, 12, 10, GREEN, 21, 1.4);
    // acorns on the grass, and a snail admiring it all
    [[160, 420], [580, 420], [210, 448]].forEach(([x, y], i) => { o += G(x, y, P(`M-6,-1 C-6,7 -2,10 0,11 C2,10 6,7 6,-1Z`, "#d9a05b", 1.6) + P(`M-8,-1 C-8,-7 8,-7 8,-1Z`, "#9a6a3f", 1.6), i * 30 - 20); });
    o += A.snail(486, 458, 0.9, "#e8b48a", true);
    o += A.tuft(40, 470, 1) + A.tuft(650, 476, 1.1);
    return o;
  } };

  // ================================================================ Harvest Thanks: the long table in the orchard (Camel)
  function appleTree(x, y, h, sd) {
    let s = A.tree(x, y, h, [[0, -20, 64, 50], [-36, 8, 32, 26], [36, 6, 34, 26]], GREEN, "#9a6a48", sd);
    const r = rnd(sd); for (let i = 0; i < 10; i++) { const ax = x - 50 + r() * 100, ay = y - h - 40 + r() * 70; s += B.apple(n1(ax), n1(ay), 6, i % 3 ? "#e0604f" : "#f0a248", false); }
    return s;
  }
  const pie = (x, y, f, lattice) => G(x, y, El(0, -4, 26, 6, "#e9d6b8", 2) + P(`M-22,-6 Q0,-26 22,-6Z`, f, 2.2) + (lattice ? L(`M-12,-8 L-4,-18 M2,-8 L8,-19 M12,-9 L14,-16`, "#c98a40", 1.6) : L(`M-14,-12 H14 M-10,-18 H10`, "#f6e2c2", 2)));
  S["hol-harvest-camel"] = { svg: () => {
    let o = sky("#f8dcae");
    o += Ci(108, 140, 36, "#f6c46a", 2.6) + Ci(108, 140, 26, "#f8d48a", 0);
    o += A.cloud(600, 70, 0.6, "#fdf0de", "#f2dcc2", "#fff6ea") + A.cloud(540, 170, 0.4, "#fdf0de", "#f2dcc2", "#fff6ea");
    o += hill(`M-6,262 Q140,244 300,252 Q460,262 690,240`, "#d8c07a");
    for (let i = 0; i < 5; i++) o += A.farTree(200 + i * 70, 252 + (i % 2) * 4, 10, "#c9b060", "#a8944a", 30 + i);
    o += appleTree(70, 330, 120, 61) + appleTree(610, 326, 116, 63);
    o += bulbs([70, 196], [340, 262], [610, 196], 14);
    // the grass, and the long table behind the friend
    o += ground(332, "#b8cf7c") + band(332, "#c8da92");
    o += R(200, 348, 8, 44, "#a8754e", 2.2) + R(472, 348, 8, 44, "#a8754e", 2.2) + table(340, 330, 560, "#f6e2c2", "#ead0a6");
    o += HP("bread-basket", 150, 330, 60) + pie(214, 330, "#e6a85a", true) + pie(470, 330, "#c9604a", false);
    o += B.basket(524, 314, 50, 18, 5, 7) + pumpkin(96, 330, 0.7, true) + HP("pumpkin", 566, 330, 42, 0);
    o += G(600, 330, P(`M-14,0 Q-18,-20 -6,-30 Q4,-38 10,-30 Q18,-18 14,0Z`, "#f2c25a", 2.2) + L(`M-4,-30 Q-2,-36 2,-38`, "#7c9a4e", 2), 10);
    // the delivery: parcels with twine on the left; the scarecrow keeping watch on the right
    o += R(40, 400, 62, 48, "#c9a070", 2.4, 3) + L(`M71,400 V448 M40,424 H102`, "#8a5e40", 2) + R(54, 370, 40, 30, "#d9b07e", 2.4, 3) + L(`M74,370 V400 M54,385 H94`, "#8a5e40", 2) + R(110, 420, 44, 30, "#bf9466", 2.4, 3) + L(`M132,420 V450 M110,435 H154`, "#8a5e40", 2);
    o += HP("scarecrow", 600, 470, 120, 1);
    o += pumpkin(510, 472, 0.9) + pumpkin(180, 476, 0.7, true) + HP("leaf-pile", 470, 478, 60);
    o += A.scatter(18, 9, 0, 680, 380, 470, (x, y, k) => G(x, y, `<path d="${A.leafP(10, 4.6)}" fill="${ORANGE[k % 4]}" ${A.st(1.3)}/>`, k * 53));
    return o;
  } };

  // the Halloween night palette: deep plum sky, purple hills, rich green grass
  const NIGHT = "#463a84", HILL1 = "#5d4f9c", HILL2 = "#6a5aa8";
  const HW_HOUSES = [["#f3c89a", "#dcae80", "#8a4e7a", "#6e3c62"], ["#b8a4dc", "#9f8ac6", "#4f4a86", "#3d3970"], ["#f6dc8a", "#e2c46e", "#c8693a", "#a8542c"], ["#a9cfc0", "#8fb8a8", "#6a4a8a", "#553a72"]];
  const hwHouse = (x, y, w, h, k, o = {}) => { const c = HW_HOUSES[k % 4]; return cottage(x, y, w, h, Object.assign({ wall: c[0], wallD: c[1], roof: c[2], tile: c[3], trim: c[3], shut: ["#5f8f8a", "#e0874a", "#6a5aa8", "#c94c40"][k % 4], shutD: ["#4c7672", "#c8693a", "#53468a", "#a83c32"][k % 4], curt: ["#e0874a", "#9b7fd0", "#e86f6a", "#f0a25c"][k % 4], box: true }, o)); };
  // a cute crooked house for Halloween: a turret, tiled roofs, shutters and curtains, string lights, jacks on the steps,
  // a friendly ghost at the turret window
  function spookyHouse(x, y, s, o = {}) {
    const wall = o.wall || "#8a74c0", wallD = o.wallD || "#7663ae", roof = o.roof || "#4f4a86", tile = "#3d3970", trim = "#f0a25c";
    let g = chimney(-70, -150, -110, "#9a6a5a", "#7f5448");
    g += P(`M34,0 V-122 H76 V0Z`, wall, 2.6) + F(`M64,-120 H75 V-2 H64Z`, wallD);
    g += gable(26, 84, -120, 55, -186, roof, tile, 3, "#3d3970") + L(`M55,-186 V-200`, O, 2.4) + P(`M55,-200 L70,-195 L55,-190Z`, trim, 1.8);
    g += P(`M44,-70 V-92 Q55,-108 66,-92 V-70Z`, LIT, 2.2) + ghost(55, -78, 0.42) + R(40, -70, 30, 5, "#f6e6c8", 1.8, 2);
    g += P(`M-84,0 L-80,-98 L38,-102 L36,0Z`, wall, 2.6) + F(`M22,-100 H37 L35,-2 H22Z`, wallD);
    for (let i = 0; i < 4; i++) g += L(`M${-74 + i * 26},-30 h12 M${-62 + i * 26},-50 h12`, wallD, 1.4);
    g += gable(-98, 52, -94, -26, -156, roof, tile, 3, "#3d3970");
    g += Ci(-26, -118, 11, LIT, 2.2) + L(`M-26,-129 V-107 M-37,-118 H-15`, O, 1.4);
    g += shutWin(-58, -64, 22, 30, { shut: "#5f8fa0", shutD: "#4a7686", curt: "#f0a25c", box: true, boxC: "#6a4a3a" }) + shutWin(10, -66, 22, 30, { shut: "#5f8fa0", shutD: "#4a7686", curt: "#f0a25c", box: true, boxC: "#6a4a3a" });
    g += P(`M-42,-40 L-24,-58 L-6,-40Z`, roof, 2.2) + R(-40, -40, 4, 40, "#f6e6c8", 1.6) + R(-12, -40, 4, 40, "#f6e6c8", 1.6);
    g += P(`M-34,-1 V-26 Q-24,-40 -14,-26 V-1Z`, "#a8754e", 2.4) + Ci(-24, -24, 3.4, LIT, 1.2) + Ci(-17, -14, 1.8, "#f2c14e", 0);
    g += R(-46, -6, 44, 7, "#9a8ab0", 2, 2) + R(-52, 0, 56, 7, "#8a7aa0", 2, 2);
    g += hook(-94, -92) + hook(48, -98) + bulbs([-94, -92], [-24, -72], [48, -98], 11);
    if (o.jacks !== false) g += jack(-62, 8, 0.38) + jack(14, 9, 0.32, true, ...BUTTER) + jack(-4, 10, 0.24);
    return G(x, y, g, 0, s);
  }
  // ================================================================ Halloween 1: the kittens' costumes on the path to the old house (Luigi)
  S["hol-halloween-luigi"] = { svg: () => {
    let o = sky(NIGHT) + starry(41, 60, 240, "#fbefcf", (x, y) => Math.hypot(x - 104, y - 96) < 52);
    o += moon(104, 96, 40, "#fbe6a2", "#f2d38a");
    o += bat(560, 70, 0.9) + bat(616, 100, 0.7) + bat(196, 150, 0.5);
    o += hill(`M-6,262 Q120,242 250,252 Q420,266 690,240`, HILL1);
    [[150, 258, 0], [196, 258, 1], [460, 262, 2]].forEach(([x, y, k]) => { o += farHouse(x, y, 1, HW_HOUSES[k][0], HW_HOUSES[k][2]); });
    o += hill(`M-6,292 Q160,270 340,282 Q520,294 690,272`, HILL2);
    o += spookyHouse(568, 306, 0.95);
    o += oldTree(96, 318, 124, 3);
    // the path up to the house, and the grass
    o += ground(318, "#5b9358") + band(318, "#6fa964") + P(`M520,316 Q538,314 554,310 Q520,400 476,490 H250 Q400,400 520,316Z`, "#d9c2a0", 2.2);
    for (let i = 0; i < 5; i++) o += El(522 - i * 44, 330 + i * 32, 12 + i * 4, 4 + i, "#c4ab8c", 1.6);
    const onPath = (x, y) => { const t = (y - 312) / 178; return t > -0.05 && x > 520 - 270 * t - 14 && x < 556 - 80 * t + 14; };
    o += richGround(318, 141, { noFill: true, skip: onPath, pumps: 3, shrooms: 3, leaves: 28 });
    o += A.fence(588, 690, 384, 40, "#e6cfa6", "#cdb085", 22) + jack(610, 350, 0.3) + jack(654, 350, 0.3, true, ...BUTTER);
    o += B.lamp(486, 470, 132, LIT, "#5a4a7a", false);
    o += jack(560, 416, 0.6) + jack(200, 364, 0.5, true, ...BUTTER) + HP("leaf-pile", 150, 352, 70);
    // the four kittens in costume: two ghosts (ears!), a pumpkin, and a ball of yarn
    o += ghost(40, 448, 1, true) + ghost(94, 456, 0.9, true, 6);
    o += G(146, 460, A.pumpkin(0, 0, 0.8) + P(`M-14,-34 L-12,-46 L-4,-36Z M14,-34 L12,-46 L4,-36Z`, "#f0a25c", 1.8) + Ci(-6, -20, 2.4, O, 0) + Ci(6, -20, 2.4, O, 0) + El(0, -14, 2, 1.6, O, 0));
    o += G(192, 464, L(`M16,-6 Q30,-2 28,10`, O, 4.6) + L(`M16,-6 Q30,-2 28,10`, "#e86f6a", 2.4) + Ci(0, -18, 18, "#e86f6a", 2.2) + L(`M-14,-26 Q0,-36 14,-22 M-17,-14 Q0,-26 16,-8 M-10,-4 Q4,-14 14,-2`, "#c94c40", 1.6) + P(`M-12,-32 L-12,-42 L-4,-34Z M12,-32 L12,-42 L4,-34Z`, "#e86f6a", 1.8) + Ci(-6, -20, 2.2, O, 0) + Ci(6, -20, 2.2, O, 0));
    o += pail(530, 472, 0.9) + jack(640, 474, 0.8);
    return o;
  } };
  // ================================================================ Halloween 2: the bakery door, a small ghost knocking (Skunky)
  S["hol-halloween-skunky"] = { svg: () => {
    let o = sky("#e98f6a");
    o += P(`M-6,250 Q200,236 340,244 Q500,252 690,236 V300 H-6Z`, "#f0a878", 0);
    o += Ci(600, 92, 32, "#fbe2a0", 2.6) + Ci(592, 84, 6, "#f2d08a", 0) + Ci(612, 102, 4, "#f2d08a", 0);
    o += A.cloud(400, 130, 0.4, "#f6c0a0", "#eaa888", "#fbd2b8") + A.cloud(560, 190, 0.45, "#f6c0a0", "#eaa888", "#fbd2b8");
    o += bat(470, 120, 0.7) + bat(510, 150, 0.6) + bat(650, 150, 0.5);
    // the lane's cottages across the way, right
    o += hwHouse(530, 364, 92, 96, 1, { rh: 50, wins: [[-0.26, 0.6], [0.26, 0.6]], lights: 9, lean: -6 }) + hwHouse(636, 364, 84, 112, 3, { rh: 46, lean: 8, wins: [[0, 0.72]], chimX: -20 });
    // the bakery, left: a tiled roof, a chimney, the window of pumpkin cookies, a scalloped awning, a hanging sign
    o += chimney(40, 30, 96, "#c47a5a", "#a8604a") + A.cloud(66, 16, 0.3, "#f6e2d2", "#ead0bc", "#fbeee2");
    o += R(-6, 104, 224, 256, "#f6dcb6", 2.6) + F(`M192,106 H216 V358 H192Z`, "#ead0a2");
    o += gable(-22, 238, 110, 96, 36, "#c8693a", "#a8542c", 3, "#a8542c");
    o += Ci(96, 76, 12, LIT, 2.2) + L(`M84,76 H108 M96,64 V88`, O, 1.4);
    o += P(`M-6,140 H222 L214,164 H-6Z`, "#9b7fd0", 2.2);
    for (let i = 0; i < 6; i++) o += P(`M${-6 + i * 38},164 Q${13 + i * 38},180 ${32 + i * 38},164Z`, i % 2 ? "#f0a25c" : "#9b7fd0", 1.8);
    o += R(16, 196, 110, 92, "#fbe8c4", 2.6, 4);
    o += hook(2, 184) + hook(140, 184) + L(`M2,184 Q71,198 140,184`, O, 1.4) + [0.2, 0.4, 0.6, 0.8].map((t) => { const q = B.qpt([2, 184], [71, 198], [140, 184], t); return jack(q[0], q[1] + 12, 0.2, true, ...(t === 0.4 || t === 0.8 ? BUTTER : [])); }).join("");
    [[42, 224], [96, 224], [44, 266], [98, 266]].forEach(([x, y], i) => { o += Ci(x, y, 14, "#f0a25c", 1.8) + L(`M${x - 6},${y - 10} Q${x - 8},${y} ${x - 6},${y + 10} M${x + 6},${y - 10} Q${x + 8},${y} ${x + 6},${y + 10}`, "#de8a46", 1.2) + L(`M${x},${y - 14} V${y - 18}`, "#7c9a4e", 2) + (i % 2 ? Ci(x - 4, y - 2, 1.6, O, 0) + Ci(x + 4, y - 2, 1.6, O, 0) + L(`M${x - 4},${y + 4} Q${x},${y + 8} ${x + 4},${y + 4}`, O, 1.4) : Ci(x - 4, y - 2, 1.8, "#7a4e32", 0) + Ci(x + 4, y - 2, 1.8, "#7a4e32", 0)); });
    o += L(`M71,196 V288 M16,245 H126`, O, 1.8) + R(10, 288, 122, 7, "#f6e6c8", 2, 2) + R(14, 295, 114, 12, "#a8754e", 2, 2);
    for (let i = 0; i < 6; i++) o += A.pumpkin(24 + i * 19, 301, 0.13 + (i % 2) * 0.03, ...(i % 2 ? BUTTER : []));
    o += R(-6, 336, 224, 24, "#c9a088", 2.2) + L(`M20,336 v24 M60,348 v12 M100,336 v24 M140,348 v12 M180,336 v24 M-6,348 H218`, "#a8806a", 1.3);
    o += R(148, 210, 54, 140, "#8a5e40", 2.4, 4) + R(156, 222, 38, 30, "#fbe8c4", 2, 3) + jack(175, 252, 0.42) + Ci(192, 290, 3, LIT, 1.2) + steps(175, 360, 54);
    // the sign on its bracket: a cookie
    o += L(`M218,190 H252`, O, 4) + L(`M218,190 H252`, "#5a4a3a", 2) + L(`M226,190 V198 M246,190 V198`, O, 1.4) + Ci(236, 214, 17, "#f6dcb6", 2.2) + HP("cookie", 236, 222, 24, 0);
    // pennants from the bakery wall to the lamp post across the lane
    o += hook(218, 132) + B.lamp(668, 390, 214, LIT, "#5a4a7a", false) + hook(664, 192) + bunting([218, 132], [450, 196], [664, 192], 9, ["#f0a25c", "#9b7fd0", "#7fc4a8", "#e86f6a"]);
    // the lane
    o += richGround(360, 22, { f: "#d9c09a", band: "#e6d0ae", dk: "#ccb088", tufts: 6, tuft: "#9ab06a", tuftLit: "#b8c884", pebbles: 0, leaves: 26 });
    for (let i = 0; i < 7; i++) o += A.stone(470 + i * 32, 470 - (i % 3) * 20, 10, 5, "#c9b08a", "#dcc6a2");
    // the small ghost trick-or-treater at the door, pail in hand
    o += El(176, 428, 26, 5, O, 0).replace("/>", ' opacity=".18"/>') + ghost(170, 404, 0.95) + pail(204, 424, 0.55);
    // a cart of cookies on trays, right
    o += G(574, 410, L(`M70,-30 L96,-60`, O, 5) + L(`M70,-30 L96,-60`, "#a8754e", 2.4) + R(-70, -40, 140, 40, "#7fc4a8", 2.4, 6) + L(`M-40,-40 v40 M0,-40 v40 M40,-40 v40`, "#68ac94", 1.4) + R(-66, -46, 132, 8, "#a8754e", 2.2, 3) + Ci(-44, 8, 12, "#5a6a8a", 2.2) + Ci(44, 8, 12, "#5a6a8a", 2.2) + Ci(-44, 8, 4, LIT, 0) + Ci(44, 8, 4, LIT, 0));
    [-48, -16, 16, 48].forEach((dx, i) => { o += HP("cookie", 574 + dx, 366, 34, i % 3); });
    o += jack(470, 470, 0.8) + jack(650, 474, 0.7, true, ...BUTTER) + pumpkin(40, 470, 0.7, true) + jack(100, 474, 0.6);
    return o;
  } };
  // ================================================================ Halloween 3: the costume trunk in Tumble's room
  S["hol-halloween-tumble"] = { svg: () => {
    let o = sky("#f2dcc0");
    // the wall's lower panelling (framed panels, not stripes)
    o += R(-6, 268, 692, 72, "#e6c9a4", 2.2);
    for (let i = 0; i < 6; i++) o += R(10 + i * 114, 280, 96, 48, "#ecd4b2", 1.6, 3);
    o += R(-6, 262, 692, 8, "#d4b088", 2);
    // the window: the night outside, the town's rooftops and the moon, curtains tied back
    o += R(470, 90, 160, 150, "#4b3f8a", 2.8, 6) + moon(596, 132, 22, "#fbe6a2", "#f2d38a") + starry(51, 14, 230, "#fbefcf", (x, y) => x < 480 || x > 620 || y < 100 || y > 190 || Math.hypot(x - 596, y - 132) < 28);
    [[492, 238, 0], [522, 232, 2], [574, 238, 1], [610, 234, 3]].forEach(([x, y, k]) => { o += farHouse(x, y, 1.2, HW_HOUSES[k][0], HW_HOUSES[k][2]); });
    o += L(`M550,92 V238 M472,165 H628`, O, 7) + L(`M550,92 V238 M472,165 H628`, "#c9a57a", 4) + R(462, 236, 176, 12, "#c9a57a", 2.4, 3);
    o += L(`M452,82 H648`, O, 5) + L(`M452,82 H648`, "#a8754e", 2.6) + Ci(452, 82, 5, "#a8754e", 1.6) + Ci(648, 82, 5, "#a8754e", 1.6);
    o += P(`M458,84 H492 Q478,140 486,170 Q470,176 458,170Z`, "#9b7fd0", 2.2) + P(`M642,84 H608 Q622,140 614,170 Q630,176 642,170Z`, "#9b7fd0", 2.2) + L(`M462,166 Q474,160 486,166 M638,166 Q626,160 614,166`, "#f2c14e", 2.4);
    o += jack(520, 236, 0.55) + bat(512, 120, 0.5, "#3d3570");
    // a paper garland pinned across the wall, with little bulbs between the flags, and a picture
    o += bunting([20, 96], [200, 140], [440, 100], 9, ["#f0a25c", "#9b7fd0", "#7fc4a8", "#e86f6a"]) + Ci(20, 96, 4, "#e0604f", 1.6) + Ci(440, 100, 4, "#e0604f", 1.6);
    o += R(196, 150, 60, 48, "#e0874a", 2.4, 3) + R(203, 157, 46, 34, "#4b3f8a", 1.8) + Ci(226, 176, 9, "#f0a25c", 1.6) + L(`M226,167 v-3`, "#7c9a4e", 2);
    // a shelf with jars of sweets and a little lit lantern
    o += R(290, 150, 130, 8, "#a8754e", 2.2, 2) + L(`M302,158 l8,10 M408,158 l-8,10`, O, 2.2);
    [[312, "#9b7fd0"], [340, "#e86f6a"], [400, "#7fc4a8"]].forEach(([x, c]) => { o += R(x - 10, 122, 20, 28, "#e6eef2", 2, 4) + R(x - 11, 116, 22, 7, "#a8754e", 1.8, 2) + Ci(x - 3, 140, 3.4, c, 1) + Ci(x + 4, 134, 3.4, c, 1) + Ci(x + 2, 144, 3, LIT, 1); });
    o += HP("lantern", 370, 150, 30, 0);
    // the floor boards and a round rag rug
    o += P(`M-6,340 H686 V490 H-6Z`, "#c99a6e", 2.4);
    for (let i = 0; i < 4; i++) o += L(`M-6,${364 + i * 30} H686`, "#b5845a", 1.8);
    for (let i = 0; i < 8; i++) o += L(`M${40 + i * 90 + (i % 2) * 40},${340 + (i % 4) * 30} v24`, "#b5845a", 1.6);
    o += R(-6, 330, 692, 12, "#e2c49a", 2.2);
    o += El(340, 440, 250, 34, "#9b7fd0", 2.6) + El(340, 440, 220, 26, "#f0a25c", 0) + El(340, 440, 186, 19, "#7fc4a8", 0) + El(340, 440, 150, 12, "#f2c14e", 0);
    // the chest of drawers, left, its bottom drawer open and spilling sweets, a lamp on top
    o += R(20, 200, 150, 140, "#d08a5a", 2.6, 4) + R(30, 212, 130, 36, "#e09a6a", 2.2, 3) + R(30, 256, 130, 36, "#e09a6a", 2.2, 3) + R(22, 298, 146, 38, "#e8a676", 2.4, 3);
    o += Ci(95, 230, 4, "#a8754e", 1.6) + Ci(95, 274, 4, "#a8754e", 1.6) + Ci(95, 320, 4, "#a8754e", 1.6);
    o += R(62, 168, 6, 32, "#a8754e", 1.8) + P(`M44,170 L52,140 H78 L86,170Z`, LIT, 2.2) + El(65, 200, 16, 4, "#a8754e", 1.8);
    o += jack(140, 200, 0.5, false) + sweet(30, 194, 0.7, "#9b7fd0", -10) + sweet(102, 195, 0.8, "#7fc4a8", -30);
    // the open costume trunk, right: a pirate hat, a paper crown, the sock costume
    o += R(486, 296, 160, 76, "#c98a62", 2.6, 6) + R(494, 304, 144, 60, "#b9785a", 2, 4);
    o += G(530, 370, P(`M-36,0 Q-40,-26 -20,-30 Q0,-44 20,-30 Q40,-26 36,0 Q0,-12 -36,0Z`, "#4a4a5a", 2.2) + L(`M-30,-8 Q0,-20 30,-8`, "#f2c14e", 2.4) + Ci(0, -26, 4, "#f2c14e", 1.4), -8);
    o += G(596, 368, P(`M-26,0 L-26,-20 L-14,-10 L0,-26 L14,-10 L26,-20 L26,0Z`, "#f2c14e", 2.2) + Ci(0, -26, 3.4, "#e0604f", 1.4) + Ci(-26, -20, 3, "#7fb0d8", 1.2) + Ci(26, -20, 3, "#8fc47a", 1.2), 10);
    o += G(636, 372, P(`M-10,-50 H10 V-10 Q24,-6 24,6 Q24,16 8,16 H-8 Q-12,16 -12,10Z`, "#8fc47a", 2.2) + R(-10, -50, 20, 8, "#6fa86e", 1.8) + El(14, 6, 7, 6, "#6fa86e", 0) + Ci(-2, -30, 2.4, O, 0) + Ci(6, -30, 2.4, O, 0), 6);
    o += G(450, 250, L(`M0,-60 V-48`, O, 2) + Ci(0, -62, 3, "#a8754e", 1.4) + P(`M-6,-48 H6 L30,40 Q0,50 -30,40Z`, "#9b7fd0", 2.4) + P(`M-6,-48 L-16,-36 H16 L6,-48Z`, "#7e62b8", 2) + Ci(-8, 0, 3, "#f2c14e", 0) + Ci(10, 20, 3, "#f2c14e", 0) + Ci(4, -20, 2.4, "#f2c14e", 0));
    o += R(486, 372, 160, 80, "#b9785a", 2.6, 6) + L(`M486,400 H646`, "#9a6248", 2) + R(552, 394, 28, 18, "#f2c14e", 2, 3);
    // on the floor: smoothed-out wrappers, an eye patch, the sweets pail
    [[200, 410, "#9b7fd0", -8], [470, 466, "#7fc4a8", 12], [180, 456, "#e86f6a", 6]].forEach(([x, y, c, a]) => { o += G(x, y, R(-11, -7, 22, 14, c, 1.6, 1) + L(`M-6,-7 V7 M6,-7 V7`, CREAM, 1.2), a); });
    o += G(424, 470, L(`M-9,-2 Q-24,-10 -36,-4 M9,-2 Q24,-10 36,-4`, O, 1.6) + El(0, 0, 9, 7, "#4a4a5a", 1.8));
    o += pail(60, 470, 0.9) + jack(130, 470, 0.5, true, ...BUTTER);
    return o;
  } };
  // ================================================================ Halloween 4: the pumpkin patch at dusk, carved faces along the carrot rows (Daisy)
  S["hol-halloween-daisy"] = { svg: () => {
    let o = sky("#f0a07a");
    o += P(`M-6,200 Q200,186 340,194 Q500,202 690,186 V260 H-6Z`, "#f4b48a", 0);
    o += moon(560, 96, 34, "#fbe6a2", "#f2d38a");
    o += A.cloud(120, 80, 0.55, "#f8c0a0", "#eea888", "#fbd2b8") + A.cloud(420, 156, 0.35, "#f8c0a0", "#eea888", "#fbd2b8");
    o += bat(640, 150, 0.6) + bat(600, 180, 0.5);
    o += hill(`M-6,246 Q140,228 300,238 Q460,248 690,228`, "#8a6aa8");
    [[430, 246, 1], [470, 250, 3], [640, 240, 0]].forEach(([x, y, k]) => { o += farHouse(x, y, 1, HW_HOUSES[k][0], HW_HOUSES[k][2]); });
    o += hill(`M-6,286 Q140,268 300,276 Q460,286 690,266`, "#a07aa8");
    // the farmhouse, left: tiled roof, porch, string lights, jacks on the steps
    o += hwHouse(94, 330, 140, 90, 2, { rh: 52, lean: -8, porch: true, lights: 11, jacks: true, wins: [[-0.32, 0.56], [0.32, 0.56]], dw: 26, dh: 46 });
    // the patch, its rows and its fence
    o += ground(318, "#6f9a56") + band(318, "#82ac62");
    for (let i = 0; i < 4; i++) o += L(`M-6,${346 + i * 34} Q340,${336 + i * 34} 690,${348 + i * 34}`, "#5d8848", 3);
    o += richGround(318, 64, { noFill: true, patches: 0, tufts: 20, leaves: 30, pebbles: 3, shrooms: 3, y0: 336 });
    o += A.fence(196, 222, 352, 36) + A.fence(458, 520, 344, 36);
    const r = rnd(5);
    for (let i = 0; i < 16; i++) { const x = 20 + r() * 640, y = 350 + Math.floor(r() * 4) * 34, t = r(), b = r(); if (x > 210 && x < 470) continue; o += t > 0.5 ? A.leaf(n1(x), y, -20, 12, 3, "#7fb35c", "#5b8a48", 1.3) + A.leaf(n1(x), y, 20, 11, 3, "#6ea650", "#5b8a48", 1.3) : pumpkin(n1(x), y + 6, 0.35, b > 0.6); }
    // the giant pumpkin, right, taller than a bunny; a crate of little ones
    o += A.leaf(520, 404, -60, 30, 9, "#7fb35c", "#5b8a48", 2) + A.leaf(664, 404, 60, 30, 9, "#6ea650", "#5b8a48", 2) + pumpkin(590, 406, 2.4);
    o += R(470, 430, 70, 40, "#b9874f", 2.4, 3) + L(`M470,450 H540 M505,430 V470`, "#9a6a3f", 1.6) + pumpkin(488, 432, 0.36, true) + pumpkin(520, 432, 0.4);
    // the carved ones along the rows
    o += jack(60, 404, 0.7) + jack(150, 448, 0.8, true, ...BUTTER) + jack(130, 364, 0.5) + jack(640, 472, 0.7);
    // a molehill with a tiny jack on top
    o += P(`M84,474 Q106,446 128,474Z`, "#9a6a48", 2) + jack(106, 462, 0.3);
    o += HP("scarecrow", 196, 350, 100, 0);
    o += HP("wildflowers", 30, 476, 44, 0);
    return o;
  } };
  // ================================================================ Halloween 5: the lighthouse with a pumpkin lamp (Pip)
  S["hol-halloween-pip"] = { svg: () => {
    let o = sky("#3e3f86") + starry(61, 60, 240);
    o += moon(96, 90, 32, "#fbe6a2", "#f2d38a");
    // the harbour cottages on the far shore, left, all lit
    o += P(`M-6,246 Q90,236 210,248 L222,272 H-6Z`, "#5d4f9c", 2.4);
    o += hwHouse(40, 270, 58, 40, 0, { rh: 28, wins: [[0, 0.6, 14, 16]], shut: false, box: false, attic: false, dw: 12, dh: 20, chimX: 12 }) + hwHouse(110, 272, 64, 52, 2, { rh: 30, wins: [[-0.26, 0.62, 13, 15], [0.26, 0.62, 13, 15]], shut: false, box: false, attic: false, dw: 12, dh: 20, lights: 6 }) + hwHouse(176, 272, 52, 36, 1, { rh: 26, wins: [[0, 0.6, 13, 14]], shut: false, box: false, chim: false, attic: false, dw: 11, dh: 18 });
    // the sea
    o += P(`M-6,270 H686 V400 H-6Z`, "#4f7fa8", 2.4);
    for (let i = 0; i < 10; i++) o += L(`M${20 + i * 68},${290 + (i % 3) * 30} q10,-5 20,0 t20,0`, "#7fa8c8", 2);
    for (let i = 0; i < 4; i++) o += L(`M${30 + i * 50},${280 + (i % 2) * 6} h14`, LIT, 2.4);
    // the lighthouse on its rocks, right, its lamp a big smiling pumpkin
    o += A.stone(570, 300, 70, 26, "#8e98a8", "#a8b2c0") + A.stone(640, 304, 40, 18, "#8e98a8", "#a8b2c0") + A.stone(520, 296, 22, 10, "#8e98a8", "#a8b2c0");
    o += P(`M546,286 L558,140 H610 L622,286Z`, "#f6ead4", 2.6) + F(`M600,142 H609 L620,284 H608Z`, "#e6d8c0") + P(`M551,230 L555,196 H613 L617,230Z`, "#e0604f", 2.2) + P(`M557,170 L558,152 H610 L611,170Z`, "#e0604f", 2.2);
    o += R(576, 202, 14, 18, LIT, 1.8, 6);
    o += R(574, 246, 20, 40, "#a8754e", 2.2, 3) + Ci(584, 256, 4, LIT, 1.2) + R(546, 132, 76, 10, "#5a6a8a", 2.2, 2) + L(`M550,132 V122 M566,132 V122 M584,132 V122 M602,132 V122 M618,132 V122 M548,122 H620`, O, 1.6);
    o += R(556, 92, 56, 42, "#cfe6f2", 2.4, 3) + jack(584, 132, 0.7) + P(`M550,94 Q584,62 618,94Z`, "#e0604f", 2.4) + Ci(584, 68, 5, "#5a6a8a", 2);
    // boats coming in, each with a lantern
    const boat = (x, y, s, f) => G(x, y, L(`M0,0 V-50`, O, 4) + L(`M0,0 V-50`, "#a8754e", 2) + P(`M2,-48 L32,-6 H2Z`, CREAM, 2.2) + L(`M-24,-2 V-16`, O, 1.6) + B.paperLantern(-24, -10, 6, "#f0a25c", "#d88a36") + P(`M-40,0 L40,0 L30,18 H-30Z`, f, 2.4), 0, s);
    o += boat(120, 316, 0.7, "#7fb0d8") + boat(450, 330, 0.9, "#e0604f") + boat(170, 370, 0.6, "#8fc47a") + ghost(452, 268, 0.3) + bat(500, 70, 0.6) + bat(650, 110, 0.5);
    // the pier where Pip stands: boards, posts with a string of lanterns between them, a lamp
    o += P(`M-6,396 H686 V490 H-6Z`, "#c9a070", 2.4);
    for (let i = 0; i < 3; i++) o += L(`M-6,${420 + i * 24} H686`, "#a8804f", 2);
    for (let i = 0; i < 9; i++) o += L(`M${30 + i * 80 + (i % 2) * 30},${396 + (i % 3) * 24} v24`, "#a8804f", 1.8);
    for (let i = 0; i < 12; i++) o += Ci(20 + i * 58 + (i % 2) * 14, 410 + (i % 3) * 24, 1.6, "#9a7444", 0);
    o += R(-6, 386, 692, 12, "#b88f5f", 2.2) + R(30, 330, 14, 66, "#a8754e", 2.2) + R(190, 330, 14, 66, "#a8754e", 2.2) + R(636, 330, 14, 66, "#a8754e", 2.2);
    o += El(37, 330, 9, 4, "#8a5e40", 1.8) + El(197, 330, 9, 4, "#8a5e40", 1.8) + El(643, 330, 9, 4, "#8a5e40", 1.8);
    o += L(`M37,334 Q117,360 197,334`, O, 1.6);
    for (let i = 1; i < 5; i++) { const p = B.qpt([37, 334], [117, 360], [197, 334], i / 5); o += B.paperLantern(n1(p[0]), n1(p[1] + 10), 7, i % 2 ? "#f0a25c" : "#9b7fd0", i % 2 ? "#d88a36" : "#7e62b8"); }
    // a rope coil, a crate of pumpkins, a jack on the boards, a life ring
    o += El(110, 452, 28, 10, "#d9b98a", 2.2) + El(110, 448, 18, 6, "#c9a070", 1.8) + El(110, 446, 8, 3, "#b88f5f", 1.4);
    o += Ci(643, 360, 14, "#e0604f", 2.2) + Ci(643, 360, 7, "#b88f5f", 2) + L(`M630,354 l6,3 M650,366 l6,3 M636,371 l3,-6 M647,349 l3,-6`, CREAM, 3);
    o += pumpkin(548, 414, 0.5) + pumpkin(586, 414, 0.55, true) + R(530, 410, 74, 46, "#b9874f", 2.4, 3) + L(`M530,432 H604`, "#9a6a3f", 1.8) + jack(660, 474, 0.7) + jack(176, 474, 0.55, true, ...BUTTER);
    o += A.bird(470, 130, 1) + A.bird(494, 140, 0.8);
    return o;
  } };
  // ================================================================ Halloween 6: Snowball's pumpkin balloon at dusk, the old house on the hill
  function pumpkinBalloon(x, y, s) {
    let g = L(`M-22,58 L-14,88 M22,58 L14,88`, O, 1.8);
    g += P(`M0,-62 C46,-62 64,-20 52,14 C44,36 30,52 18,60 H-18 C-30,52 -44,36 -52,14 C-64,-20 -46,-62 0,-62Z`, "#f0a25c", 2.6);
    g += L(`M0,-62 C-24,-50 -28,20 -10,60 M0,-62 C24,-50 28,20 10,60 M0,-62 C-48,-44 -50,24 -30,52 M0,-62 C48,-44 50,24 30,52`, "#de8a46", 1.8);
    g += P(`M-30,-10 Q-22,-24 -14,-10Z M14,-10 Q22,-24 30,-10Z`, LIT, 1.8) + P(`M-26,8 Q0,30 26,8 Q0,18 -26,8Z`, LIT, 1.8);
    g += P(`M-6,-62 Q-4,-74 4,-76 L8,-70 Q2,-68 4,-62Z`, "#7c9a4e", 2) + P(`M-18,88 H18 L14,112 H-14Z`, "#c48e58", 2.2) + L(`M-16,98 H16`, "#a8743f", 1.4);
    return G(x, y, g, 0, s);
  }
  S["hol-halloween-snowpig"] = { svg: () => {
    let o = sky("#5f4ea0");
    o += moon(560, 92, 42, "#f8c070", "#eea85a");
    o += starry(71, 34, 200, "#fbefcf", (x, y) => Math.hypot(x - 560, y - 92) < 54);
    o += bat(470, 150, 0.7) + bat(640, 186, 0.55);
    // the hill with the old house, a sheet waving from the top window
    o += hill(`M-6,270 Q160,250 340,262 Q480,270 690,214`, "#5a4e9c");
    o += spookyHouse(590, 236, 0.7, { jacks: false });
    o += ghost(640, 168, 0.42, false, 14);
    // the town in the valley: little tiled cottages, every window lit, a jack by each door
    o += hill(`M-6,310 Q160,292 340,300 Q520,310 690,292`, "#4f62a0");
    for (let i = 0; i < 13; i++) { const x = 18 + i * 52 + (i % 2) * 8, y = 320 - (i % 3) * 6; if (x > 214 && x < 470) continue; const k = i % 4; o += farHouse(x, y, 1.35, HW_HOUSES[k][0], HW_HOUSES[k][2]) + Ci(x + 22, y - 3, 3.4, "#f0a25c", 1.2); }
    // the field, a fence along it; the pumpkin balloon tethered on the left
    o += richGround(352, 76, { f: "#5b9358", band: "#6fa964", pumps: 2, shrooms: 2 });
    o += A.fence(470, 690, 384, 38) + A.fence(-6, 70, 386, 38);
    o += pumpkinBalloon(110, 210, 1.05) + L(`M110,330 Q90,390 64,430`, O, 1.6) + R(56, 424, 16, 22, "#a8754e", 2, 2);
    // pumpkins in the grass, a lamp post, hay to sit on
    o += B.hayBale(520, 412, 96, 46) + jack(568, 412, 0.6) + jack(640, 472, 0.85) + pumpkin(476, 472, 0.7, true) + jack(176, 472, 0.7, true, ...BUTTER);
    o += B.lamp(214, 440, 100, LIT, "#5a4a7a", false);
    return o;
  } };
  // ================================================================ Halloween 7: the pumpkin by the tea shop door, turned back to the street (Lenteja)
  S["hol-halloween-lenteja"] = { svg: () => {
    let o = sky("#4f4290") + starry(81, 40, 220);
    o += B.crescent(600, 64, 26);
    // the tea shop: a tiled cornice, a chimney, the round lit window with a teapot, the door with steps, a hanging sign
    o += chimney(196, 60, 110);
    o += R(-6, 120, 250, 250, "#f3d2b0", 2.6) + F(`M220,122 H242 V368 H220Z`, "#e6bf98");
    o += bandRoof(-6, 244, 92, 124, "#5f8f8a", "#4a7a75", 2);
    o += Ci(70, 214, 46, LIT, 2.6) + HP("teapot", 70, 244, 46, 0) + L(`M24,214 H116`, O, 1.6) + R(20, 262, 100, 7, "#f6e6c8", 2, 2) + R(24, 269, 92, 12, "#5f8f8a", 2, 2);
    for (let i = 0; i < 6; i++) o += A.pumpkin(32 + i * 15, 275, 0.12 + (i % 2) * 0.03, ...(i % 2 ? BUTTER : []));
    o += R(-6, 346, 250, 24, "#c9a088", 2.2) + L(`M20,346 v24 M60,358 v12 M100,346 v24 M140,358 v12 M180,346 v24 M220,358 v12 M-6,358 H244`, "#a8806a", 1.3);
    o += R(160, 222, 58, 140, "#8a5e40", 2.4, 4) + R(168, 234, 42, 34, LIT, 2, 3) + L(`M189,234 V268`, O, 1.4) + Ci(206, 308, 3, LIT, 1.2) + steps(189, 370, 58);
    o += L(`M244,170 H276`, O, 4) + L(`M244,170 H276`, "#5a4a3a", 2) + L(`M250,170 V178 M270,170 V178`, O, 1.4) + R(244, 178, 32, 26, "#f6dcb6", 2, 3) + HP("teacup", 260, 200, 20, 0);
    o += hook(0, 140) + hook(244, 134) + bunting([0, 140], [120, 170], [244, 134], 7, ["#f0a25c", "#9b7fd0", "#7fc4a8"], 12);
    // the shop across the lane: tiled cornice, shuttered lit windows, an awning, pumpkins on the sills
    o += R(470, 150, 220, 220, "#b8a4dc", 2.6) + bandRoof(470, 690, 120, 152, "#c8693a", "#a8542c", 2);
    o += shutWin(528, 222, 50, 54, { shut: "#e0874a", shutD: "#c8693a", curt: "#9b7fd0", box: true, boxC: "#6a4a8a" }) + shutWin(636, 222, 50, 54, { shut: "#e0874a", shutD: "#c8693a", curt: "#9b7fd0", box: true, boxC: "#6a4a8a" });
    o += pumpkin(528, 250, 0.36) + pumpkin(636, 250, 0.36, true);
    o += R(470, 346, 220, 24, "#9f8ac6", 2.2) + L(`M490,346 v24 M530,358 v12 M570,346 v24 M610,358 v12 M650,346 v24 M470,358 H690`, "#8a74b0", 1.3);
    o += L(`M250,130 Q360,170 470,150`, O, 1.6) + hook(470, 150);
    for (let i = 1; i < 5; i++) { const p = B.qpt([250, 130], [360, 170], [470, 150], i / 5); o += L(`M${n1(p[0])},${n1(p[1])} v6`, O, 1.4) + jack(p[0], p[1] + 26, 0.32); }
    // the lane: cobbles and fallen leaves
    o += richGround(370, 81, { f: "#cdbba0", band: "#dbcab0", dk: "#c0ac8e", tufts: 6, tuft: "#9ab06a", tuftLit: "#b8c884", pebbles: 0, leaves: 30 });
    for (let i = 0; i < 9; i++) o += A.stone(30 + i * 74 + (i % 2) * 20, 462 - (i % 3) * 24, 10, 5, "#bfa98a", "#d6c4a6");
    // the big pumpkin by the door, facing the street the right way, and a small one by it
    o += A.pot(30, 400, 40, 30, "#5f8f8a", "#74a7a2", "#4a7a75") + A.crown(30, 362, 18, 16, GREEN, 5, 1.3) + pumpkin(126, 440, 0.7, true) + jack(196, 432, 1.25);
    // a bench: on it, a cat-ears headband, her costume
    o += R(520, 380, 130, 10, "#a8754e", 2.2, 3) + R(532, 388, 6, 24, "#a8754e", 2) + R(632, 388, 6, 24, "#a8754e", 2) + R(520, 410, 130, 12, "#a8754e", 2.2, 3) + R(532, 420, 8, 40, "#a8754e", 2) + R(630, 420, 8, 40, "#a8754e", 2);
    o += G(586, 408, L(`M-22,0 Q0,-26 22,0`, O, 5) + L(`M-22,0 Q0,-26 22,0`, "#4a4a5a", 2.6) + P(`M-18,-6 L-16,-24 L-6,-14Z M18,-6 L16,-24 L6,-14Z`, "#4a4a5a", 1.8) + P(`M-15,-9 L-14,-19 L-9,-13Z M15,-9 L14,-19 L9,-13Z`, "#f2b7a8", 0));
    o += jack(660, 474, 0.7, true, ...BUTTER) + pail(480, 476, 0.7) + A.scatter(8, 23, 260, 680, 430, 476, (x, y, k) => sweet(x, y, 0.7, ["#9b7fd0", "#7fc4a8", "#e5534b"][k % 3], k * 40), false);
    return o;
  } };
  // ================================================================ Halloween 8: the garden path of jack-o'-lanterns, a snail on the porch pumpkin (Mabel)
  S["hol-halloween-mabel"] = { svg: () => {
    let o = sky("#5a4a9a") + starry(91, 50, 230, "#fbefcf", (x, y) => Math.hypot(x - 100, y - 84) < 44);
    o += moon(100, 84, 32, "#fbe6a2", "#f2d38a");
    o += bat(570, 60, 0.7) + bat(380, 130, 0.45);
    o += hill(`M-6,280 Q160,262 340,272 Q520,282 690,260`, "#5a62a0");
    [[60, 282, 3], [150, 278, 1]].forEach(([x, y, k]) => { o += farHouse(x, y, 1.1, HW_HOUSES[k][0], HW_HOUSES[k][2]); });
    // the cottage, right: tiled roof, chimney, shutters, a porch with string lights; its pumpkin and the snail going round it
    o += cottage(588, 340, 200, 186, { wall: "#e9c9a0", wallD: "#d9b28a", roof: "#8a4e7a", tile: "#6e3c62", rh: 84, lean: -10, shut: "#5f8f8a", shutD: "#4c7672", curt: "#e0874a", box: true, wins: [[-0.27, 0.6, 46, 52], [0.3, 0.82, 26, 28]], doorX: 0.18, dw: 50, dh: 104, porch: true, chimX: 40 });
    o += R(470, 340, 220, 22, "#c9a070", 2.4, 2) + L(`M470,350 H690`, "#a8804f", 1.4) + jack(520, 342, 0.8) + A.snail(506, 316, 0.7, "#e8b48a", false);
    o += hook(470, 178) + hook(690, 172) + bunting([470, 178], [580, 206], [690, 172], 7, ["#f0a25c", "#9b7fd0", "#7fc4a8"], 11);
    // the garden: ferns and toadstools along a stepping-stone path lit by jack-o'-lanterns, a little fence
    o += richGround(362, 191, { f: "#5b9358", band: "#6fa964", shrooms: 3, leaves: 26, flowers: 4 });
    for (let i = 0; i < 4; i++) o += El(250 + i * 70, 474 - i * 30, 22 - i * 2, 7 - i, "#d2c8b6", 1.8);
    o += A.fence(-6, 200, 372, 36);
    o += jack(60, 394, 0.55) + jack(120, 420, 0.65, true, ...BUTTER) + jack(176, 456, 0.8) + jack(496, 432, 0.7) + jack(610, 470, 0.85, true, ...BUTTER);
    o += A.fern(30, 456, 60, [-40, -10, 24]) + A.fern(664, 424, 50, [-20, 14, 40]);
    o += toadstool(80, 474, 1.2) + toadstool(116, 478, 0.8, "#f0a25c") + toadstool(200, 400, 0.7) + toadstool(440, 474, 1, "#9b7fd0");
    o += ghost(160, 300, 0.5, false, -6);
    return o;
  } };
  // ================================================================ set H, round 2 (2026-12-30): four cards for every holiday
  const DAY_HOUSES = [["#f6d0a4", "#e6b888", "#c9604a", "#a84c3a"], ["#a9cfe0", "#8fb8cc", "#5f8fb8", "#4a7398"], ["#f6dc8a", "#e2c46e", "#d08a4a", "#b0703a"], ["#c9e0b0", "#b0c896", "#6f9a5a", "#587e46"], ["#f4b8a8", "#e0a090", "#8a5e8a", "#6e4870"]];
  const dayHouse = (x, y, w, h, k, o = {}) => { const c = DAY_HOUSES[k % 5]; return cottage(x, y, w, h, Object.assign({ wall: c[0], wallD: c[1], roof: c[2], tile: c[3], trim: c[3], shut: ["#7fb0d8", "#e0874a", "#8fc47a", "#e86f6a", "#f2c14e"][k % 5], shutD: ["#5f8fb8", "#c8693a", "#6fa45a", "#c94c40", "#d8a43a"][k % 5], curt: ["#f4a7b9", "#f2c14e", "#e0874a", "#9bc4e2", "#8fc47a"][k % 5], lit: "#d3e7ee", box: "flowers" }, o)); };
  const palmT = (x, y, h, k) => { const d = `M${x},${y} Q${x + k * 16},${y - h * 0.5} ${x + k * 6},${y - h}`; let s = L(d, O, 9) + L(d, "#b88a5a", 5.6);
    [-150, -110, -60, -20, 20, 60].forEach((a, i) => { s += G(x + k * 6, y - h, `<path d="M0,0 Q22,-12 46,4 Q24,-2 0,0Z" fill="${i % 2 ? "#6f9a52" : "#7fae5e"}" ${A.st(2)}/>`, a); }); return s; };
  const snowCap = (x0, x1, y) => P(`M${x0},${y} Q${(x0 + x1) / 2},${y - 9} ${x1},${y} Q${x1 - 8},${y + 7} ${x1 - 16},${y + 3} Q${(x0 + x1) / 2},${y + 8} ${x0 + 14},${y + 4} Q${x0 + 6},${y + 7} ${x0},${y}Z`, SNOW, 2);
  // a tall sundae of a birthday cake, foot centre x,y
  function bigCake(x, y, s) {
    let g = El(0, 0, 58, 8, "#e9d6b8", 2.4) + R(-48, -44, 96, 44, "#f6c6b0", 2.4, 6) + P(`M-48,-38 Q-48,-44 -42,-44 H42 Q48,-44 48,-38 V-30 Q44,-24 40,-30 Q34,-20 28,-30 Q22,-24 16,-30 Q8,-18 2,-30 Q-4,-24 -10,-30 Q-18,-20 -24,-30 Q-30,-24 -36,-30 Q-42,-20 -48,-30Z`, CREAM, 2);
    g += R(-32, -80, 64, 36, "#f8d877", 2.4, 5) + P(`M-32,-74 Q-32,-80 -26,-80 H26 Q32,-80 32,-74 V-68 Q26,-62 20,-68 Q12,-58 6,-68 Q0,-62 -6,-68 Q-14,-58 -20,-68 Q-26,-62 -32,-68Z`, CREAM, 2);
    [-20, -8, 4, 16].forEach((cx, i) => { g += R(cx - 2.5, -100, 5, 20, ["#7fb0d8", "#e0604f", "#8fc47a", "#f0a25c"][i], 1.6, 1) + P(`M${cx},-101 Q${cx - 4},-107 ${cx},-113 Q${cx + 4},-107 ${cx},-101Z`, LIT, 1.4); });
    [[-36, -14, "#e0604f"], [-16, -10, "#7fb0d8"], [10, -14, "#8fc47a"], [30, -10, "#f2c14e"], [-20, -54, "#e0604f"], [14, -52, "#7fb0d8"]].forEach(([a, b, c]) => { g += R(a, b, 6, 3, c, 0, 1); });
    return G(x, y, g, 0, s);
  }
  const PARTY = ["#e0604f", "#f2c14e", "#7fb0d8", "#8fc47a", "#f0a25c"];
  // ================================================================ Arcade Day: the birthday tea outside the tea shop (Rosie hosts)
  S["hol-arcadeday-rosie"] = { svg: () => {
    let o = sky("#cfe8f2") + Ci(610, 120, 28, "#fbe08a", 2.6) + Ci(610, 120, 19, "#fcebb0", 0) + A.cloud(560, 210, 0.45) + A.cloud(90, 40, 0.5);
    o += dayHouse(540, 318, 104, 92, 3, { rh: 52, lean: 6, lights: 0 }) + dayHouse(646, 318, 92, 110, 1, { rh: 46, wins: [[0, 0.72]], doorX: 0 });
    // the tea shop, left: tiled cornice, a round window full of teacups, the door, a hanging teacup sign
    o += chimney(130, 80, 116) + R(-6, 118, 222, 238, "#f4c89a", 2.6) + F(`M192,120 H214 V354 H192Z`, "#e6b888") + bandRoof(-6, 216, 96, 122, "#5f8fb8", "#4a7398", 1);
    o += Ci(70, 196, 46, "#d3e7ee", 2.6) + HP("teacup", 52, 206, 30, 0) + HP("teapot", 86, 210, 40, 0) + L(`M24,214 H116`, O, 1.6) + R(20, 246, 100, 7, "#f6e6c8", 2, 2) + R(24, 253, 92, 12, "#a8754e", 2, 2);
    for (let i = 0; i < 6; i++) o += A.bloom(32 + i * 15, 252, 5, ["#e86f6a", "#f2c14e", "#f4a7b9"][i % 3], "#f6d77a");
    o += R(-6, 332, 222, 24, "#c9a088", 2.2) + door(176, 354, 44, 104, "#5f8fb8", "#4a7398") + steps(176, 362, 44);
    o += L(`M216,150 H248`, O, 4) + L(`M216,150 H248`, "#5a4a3a", 2) + L(`M222,150 V158 M242,150 V158`, O, 1.4) + R(216, 158, 32, 26, "#f6dcb6", 2, 3) + HP("teacup", 232, 180, 20, 0);
    // bunting from the shop to the lamp post across the square
    o += B.lamp(486, 380, 214, "#fbe08a", "#5a6a8a", false) + hook(216, 134) + hook(482, 178) + bunting([216, 134], [350, 190], [482, 178], 8, PARTY) + bunting([490, 178], [590, 220], [686, 196], 6, PARTY);
    o += richGround(352, 7, { f: "#ecd9b2", band: "#f2e3c4", dk: "#e2cba4", tufts: 4, tuft: "#9ab06a", tuftLit: "#b8c884", leaves: 0, pebbles: 6, flowers: 6 });
    // the long tea table: teapots, the cake, cups
    o += table(574, 392, 200, "#f8e6cf", "#ecd2b0") + bigCake(560, 392, 0.62) + HP("teapot", 494, 392, 44, 0) + HP("teapot", 640, 392, 40, 0) + HP("teacup", 610, 392, 30, 0) + HP("teacup", 670, 392, 28, 0) + HP("cupcake", 520, 392, 30, 1);
    o += HP("balloon", 476, 470, 92, 0) + HP("balloon", 30, 470, 100, 2) + HP("balloon", 668, 470, 90, 1);
    o += A.tulip(110, 452, 30, "#e86f6a", "#d0605a", 2) + A.tulip(126, 452, 36, "#f2c14e", "#e2b044", 3) + A.pot(118, 478, 50, 30);
    o += confetti(31, 60, PARTY);
    return o;
  } };
  // ================================================================ Arcade Day: the party at the lagoon, the cake on a raft (Capy hosts)
  S["hol-arcadeday-capy"] = { svg: () => {
    let o = sky("#bfe4ee") + Ci(570, 110, 30, "#fbe08a", 2.6) + Ci(570, 110, 21, "#fcebb0", 0) + A.cloud(110, 70, 0.6) + A.cloud(640, 190, 0.4);
    o += hill(`M-6,236 Q140,222 300,230 Q460,238 690,222`, "#a8d0a0");
    o += dayHouse(470, 246, 50, 34, 2, { rh: 24, wins: [[0, 0.6, 12, 12]], shut: false, box: false, attic: false, dw: 10, dh: 16, chimX: 10 }) + dayHouse(530, 244, 46, 30, 4, { rh: 22, wins: [[0, 0.6, 11, 11]], shut: false, box: false, attic: false, chim: false, dw: 10, dh: 15 });
    o += palmT(44, 262, 140, 1) + palmT(650, 258, 130, -1);
    // lanterns strung palm to palm, over the water
    o += lanternLine([52, 140], [200, 200], [340, 168], 4, 11, [["#e0604f", "#c94c40"], ["#f2c14e", "#d8a43a"], ["#7fb0d8", "#5f8fb8"]]) + lanternLine([340, 168], [480, 200], [642, 140], 4, 11, [["#8fc47a", "#6fa45a"], ["#f0a25c", "#d88a36"], ["#e86f6a", "#c94c40"]]);
    o += R(336, 166, 8, 70, "#b88a5a", 2) + Ci(340, 164, 5, "#f2c14e", 1.6);
    // the lagoon, the cake raft drifting, floats and lily pads
    o += P(`M-6,250 Q170,240 340,246 Q510,252 690,242 V400 H-6Z`, "#9fd3d8", 2.4);
    for (let i = 0; i < 9; i++) o += L(`M${30 + i * 74},${276 + (i % 3) * 30} q10,-5 20,0 t20,0`, "#c3e6e8", 2.2);
    o += R(500, 316, 120, 18, "#c9a070", 2.4, 3) + L(`M530,316 v18 M560,316 v18 M590,316 v18`, "#a8804f", 1.6) + bigCake(560, 318, 0.55) + HP("cupcake", 516, 318, 24, 0) + HP("cupcake", 604, 318, 24, 2);
    [[120, 330, "#e86f6a"], [190, 290, "#f2c14e"], [650, 360, "#7fb0d8"]].forEach(([x, y, c]) => { o += El(x, y, 20, 8, c, 2.2) + El(x, y - 1, 9, 3, "#9fd3d8", 1.6); });
    [[80, 290], [440, 372], [480, 290]].forEach(([x, y]) => { o += P(`M${x - 16},${y} a16,7 0 1 0 32,0 a16,7 0 1 0 -32,0Z`, "#7fae5e", 2) + L(`M${x},${y} L${x + 12},${y - 4}`, O, 1.6) + A.bloom(x - 6, y - 4, 5, "#f8d0d9", "#f6d77a"); });
    // the shore: a picnic blanket of presents and a little table
    o += P(`M-6,400 Q170,384 340,392 Q510,400 690,384 V490 H-6Z`, "#f2dcae", 2.4) + band(398, "#f6e6c2");
    o += richGround(398, 9, { noFill: true, patches: 0, tufts: 5, leaves: 0, pebbles: 6, tuft: "#8fbf6a", tuftLit: "#b4d69c" });
    o += P(`M30,470 L60,430 L196,434 L186,474Z`, "#f6b48e", 2.4) + L(`M44,452 L190,455`, "#fbd0b8", 2.4) + B.gift(70, 410, 34, 28, "#e0604f", "#f2c14e") + B.gift(112, 418, 28, 22, "#7fb0d8", "#fdf3e2") + B.gift(146, 412, 30, 26, "#8fc47a", "#f0a25c");
    o += HP("balloon", 210, 470, 84, 1) + HP("balloon", 650, 474, 96, 0) + HP("balloon", 500, 476, 80, 2) + A.stone(580, 460, 30, 12, "#d9ccb8", "#ebe1cf") + HP("mug", 580, 452, 22, 0);
    o += confetti(37, 40, PARTY, (x, y) => inZone(x, y) || (y > 240 && y < 400));
    return o;
  } };
  // ================================================================ Arcade Day: the big top in the square (Jingles hosts)
  S["hol-arcadeday-jingles"] = { svg: () => {
    let o = sky("#d6eaf2") + Ci(96, 112, 28, "#fbe08a", 2.6) + Ci(96, 112, 19, "#fcebb0", 0) + A.cloud(600, 60, 0.55) + A.cloud(140, 210, 0.35);
    o += dayHouse(56, 318, 96, 100, 0, { rh: 46, lean: -6 }) + dayHouse(160, 318, 84, 84, 2, { rh: 42, wins: [[0, 0.66]], chimX: -18 });
    // the big top behind, right: panels in turn (a tent, not a background)
    let t = "";
    const top = [560, 150], xs = [450, 486, 522, 560, 598, 634, 670];
    for (let i = 0; i < 6; i++) t += P(`M${xs[i]},318 L${xs[i] + 6},238 Q${(xs[i] + xs[i + 1]) / 2 + 3},248 ${xs[i + 1] + 6},238 L${xs[i + 1]},318Z`, i % 2 ? "#fdf3e2" : "#e0604f", 2.2);
    t += P(`M446,244 L${top[0]},${top[1]} L680,244 Q650,256 622,244 Q590,256 560,244 Q530,256 498,244 Q472,256 446,244Z`, "#f2c14e", 2.4);
    t += P(`M542,318 V276 Q560,258 578,276 V318Z`, "#6a4a3a", 2.2) + L(`M${top[0]},${top[1]} V126`, O, 2.4) + P(`M560,126 L580,132 L560,138Z`, "#7fb0d8", 1.8);
    o += t;
    o += bunting([560, 132], [500, 150], [440, 196], 5, PARTY, 11) + bunting([560, 132], [640, 140], [686, 176], 4, PARTY, 11) + hook(440, 196) + R(436, 196, 7, 130, "#c9a070", 2);
    o += bunting([0, 150], [120, 210], [236, 250], 7, PARTY) + hook(236, 250) + R(232, 250, 7, 74, "#c9a070", 2);
    o += richGround(318, 17, { f: "#a9d08c", band: "#bcdca4", dk: "#94bf7c", tuft: "#7fae5e", tuftLit: "#a6cc7c", leaves: 0, flowers: 10, pebbles: 2 });
    // juggling cupcakes in the air by the tent, a cake on a drum
    o += G(580, 410, R(-40, -46, 80, 46, "#7fb0d8", 2.4, 4) + El(0, -46, 40, 9, "#f6e6c8", 2.4) + El(0, 0, 40, 9, "#5f8fb8", 2.4) + L(`M-38,-40 L-20,-6 L0,-40 L20,-6 L38,-40`, "#f2c14e", 2.2)) + bigCake(580, 360, 0.5);
    o += HP("cupcake", 120, 236, 26, 0) + HP("cupcake", 150, 210, 26, 1) + HP("cupcake", 184, 230, 26, 2) + L(`M118,240 Q150,190 186,234`, "#e0874a", 1.4, ".5");
    o += table(110, 400, 150, "#f3c38e", "#e6a670") + HP("cake-stand", 82, 400, 56, 0) + HP("cupcake", 136, 400, 32, 1) + HP("teacup", 168, 400, 26, 0);
    o += HP("balloon", 22, 472, 96, 1) + HP("balloon", 476, 474, 90, 0) + HP("balloon", 664, 472, 96, 2);
    o += confetti(43, 60, PARTY);
    return o;
  } };
  // ================================================================ New Year's: the sweet shop open till midnight, fireworks over the roofs (Pudding)
  S["hol-newyear-snowball"] = { svg: () => {
    let o = sky("#33407a") + starry(53, 60, 230);
    o += firework(560, 120, 56, "#f2c14e", 21, "#fbe08a") + firework(450, 200, 32, "#e8818a", 22) + firework(640, 230, 28, "#7fd0b0", 23) + trail(560, 176, 300, "#f2c14e");
    o += hwHouse(520, 330, 84, 76, 1, { rh: 40, wall: "#8e9cc8", roof: "#4f5a8e", tile: "#3d4878", trim: "#3d4878" }) + hwHouse(630, 330, 98, 96, 3, { rh: 44, wall: "#a88fb8", roof: "#5e4a7e", tile: "#4a3a66", trim: "#4a3a66", lean: 8 });
    o += snowCap(468, 572, 256) + snowCap(568, 692, 236);
    // the sweet shop, left: a tiled cornice with snow on it, a big lit window of sweets, the door with a wreath
    o += chimney(130, 80, 116, "#b9785a", "#9a6248") + R(-6, 118, 228, 238, "#cfe0ee", 2.6) + F(`M198,120 H220 V354 H198Z`, "#b8cce0") + bandRoof(-6, 222, 96, 122, "#6a5aa8", "#53468a", 1) + snowCap(-12, 230, 98);
    o += R(14, 160, 128, 110, LIT, 2.6, 4) + L(`M78,160 V270`, O, 1.6) + R(18, 214, 120, 6, "#c9a57a", 1.6);
    [[34, 212], [56, 212], [98, 212], [120, 212]].forEach(([x, y], i) => { o += HP(["chocolate", "cupcake", "cake-slice", "cookie"][i], x, y, 22, i % 2); });
    [[40, 264], [64, 264], [92, 264], [116, 264]].forEach(([x, y], i) => { o += R(x - 9, y - 22, 18, 22, "#e6eef2", 1.8, 3) + Ci(x - 2, y - 8, 3.4, PARTY[i], 1) + Ci(x + 3, y - 14, 3.4, PARTY[i + 1], 1); });
    o += R(8, 270, 140, 8, "#f6e6c8", 2, 2) + R(-6, 330, 228, 26, "#9aa8c4", 2.2) + R(146, 160, 18, 110, "#6a5aa8", 2) + L(`M155,166 V264`, "#53468a", 1.3) + B.crescent(154, 176, 3).replace(/fill="[^"]+"/, 'fill="#53468a"');
    o += P(`M-6,128 H226 L218,146 H-6Z`, "#e0604f", 2.2);
    for (let i = 0; i < 6; i++) o += P(`M${-6 + i * 38},146 Q${13 + i * 38},160 ${32 + i * 38},146Z`, i % 2 ? "#fdf3e2" : "#e0604f", 1.8);
    o += door(182, 354, 46, 110, "#e0604f", "#c94c40", { wreath: true }) + steps(182, 362, 46) + HP("lantern", 150, 352, 30, 0);
    o += hook(222, 132) + hook(470, 262) + bulbs([222, 132], [350, 220], [470, 262], 14);
    o += ground(356, "#dfe6f2") + band(356, "#ecf0f7");
    o += B.pine(40, 470, 90, "#4f7a5a", SNOW) + B.pine(650, 474, 96, "#4f7a5a", SNOW) + B.lamp(486, 452, 118, LIT, "#5a6a8a", true);
    // a cocoa stand outside: a table of mugs and a big jug
    o += table(150, 410, 140, "#e0604f", "#c94c40") + HP("mug", 100, 410, 28, 0) + HP("mug", 126, 410, 28, 1) + HP("mug", 152, 410, 28, 0) + R(176, 378, 26, 32, "#9bc4e2", 2.2, 4) + L(`M202,386 q10,4 0,14`, O, 2.4);
    o += A.scatter(10, 57, 0, 680, 380, 476, (x, y) => El(x, y, 10, 3, "#d0d8e8", 0));
    return o;
  } };
  // ================================================================ New Year's: every boat's horn at midnight, fireworks over the lighthouse (Pip)
  S["hol-newyear-pip"] = { svg: () => {
    let o = sky("#2f3b78") + starry(63, 70, 230);
    o += firework(560, 110, 54, "#e8818a", 31, "#f6b8c4") + firework(110, 120, 44, "#f2c14e", 32, "#fbe08a") + firework(470, 190, 30, "#7fd0b0", 33) + firework(640, 210, 26, "#9bc4f0", 34);
    // the lighthouse on the point, left, and the harbour cottages along the far quay
    o += P(`M-6,240 Q120,232 220,244 L230,270 H-6Z`, "#4f5f94", 2.4);
    o += P(`M64,248 L74,140 H112 L122,248Z`, "#f6ead4", 2.6) + P(`M68,204 L71,180 H115 L118,204Z`, "#7fb0d8", 2.2) + R(62, 132, 62, 10, "#5a6a8a", 2.2, 2) + R(70, 98, 46, 36, LIT, 2.4, 3) + P(`M64,100 Q93,72 122,100Z`, "#7fb0d8", 2.4) + R(86, 220, 14, 28, "#a8754e", 2, 2);
    o += hwHouse(160, 266, 50, 40, 0, { rh: 24, wins: [[0, 0.62, 12, 13]], shut: false, box: false, attic: false, dw: 10, dh: 18, chimX: 10, wall: "#8e9cc8", roof: "#4f5a8e", tile: "#3d4878" });
    o += P(`M470,252 Q580,238 690,246 V270 H460Z`, "#4f5f94", 2.4);
    [[500, 0], [552, 1], [604, 2], [656, 3]].forEach(([x, k]) => { o += hwHouse(x, 268, 46, 38 + (k % 2) * 10, k, { rh: 22, wins: [[0, 0.62, 11, 12]], shut: false, box: false, attic: false, dw: 10, dh: 16, chim: k % 2 === 0, chimX: 10 }); });
    // the harbour, boats with lanterns, horns going
    o += P(`M-6,270 H686 V396 H-6Z`, "#3f6a9a", 2.4);
    for (let i = 0; i < 10; i++) o += L(`M${20 + i * 68},${292 + (i % 3) * 30} q10,-5 20,0 t20,0`, "#6f98c0", 2);
    [[100, "#f2c14e"], [150, "#e8818a"], [560, "#7fd0b0"], [610, "#f2c14e"]].forEach(([x, c]) => { o += L(`M${x - 10},${282} h20`, c, 3); });
    const boat = (x, y, s, f) => G(x, y, L(`M0,0 V-50`, O, 4) + L(`M0,0 V-50`, "#a8754e", 2) + P(`M2,-48 L32,-6 H2Z`, CREAM, 2.2) + L(`M-24,-2 V-16`, O, 1.6) + B.paperLantern(-24, -10, 6, "#f2c14e", "#d8a43a") + P(`M-40,0 L40,0 L30,18 H-30Z`, f, 2.4) + L(`M18,-30 q10,-6 20,0 M20,-38 q12,-8 24,0`, "#fbefcf", 1.6, ".8"), 0, s);
    o += boat(120, 330, 0.9, "#e0604f") + boat(560, 320, 0.85, "#8fc47a") + boat(630, 370, 0.7, "#7fb0d8") + boat(176, 380, 0.6, "#f0a25c");
    // the pier: boards, posts and a string of bulbs between two of them, a party hat on a bollard
    o += P(`M-6,394 H686 V490 H-6Z`, "#c9a070", 2.4);
    for (let i = 0; i < 3; i++) o += L(`M-6,${418 + i * 24} H686`, "#a8804f", 2);
    for (let i = 0; i < 9; i++) o += L(`M${30 + i * 80 + (i % 2) * 30},${394 + (i % 3) * 24} v24`, "#a8804f", 1.8);
    o += R(-6, 384, 692, 12, "#b88f5f", 2.2) + R(480, 330, 14, 64, "#a8754e", 2.2) + R(640, 330, 14, 64, "#a8754e", 2.2) + El(487, 330, 9, 4, "#8a5e40", 1.8) + El(647, 330, 9, 4, "#8a5e40", 1.8);
    o += bulbs([487, 334], [567, 362], [647, 334], 9);
    o += G(70, 440, R(-14, -24, 28, 24, "#5a6a8a", 2.2, 4) + El(0, -24, 14, 4, "#6f7f9f", 2) + P(`M-10,-27 L0,-54 L10,-27Z`, "#e86f6a", 2) + Ci(0, -56, 4, LIT, 1.4) + Ci(-3, -38, 2, "#f2c14e", 0) + Ci(4, -32, 2, "#7fb0d8", 0));
    o += El(160, 456, 26, 9, "#d9b98a", 2.2) + El(160, 452, 16, 5, "#c9a070", 1.8) + HP("mug", 600, 452, 28, 0) + confetti(65, 30, PARTY, (x, y) => inZone(x, y) || y < 390);
    return o;
  } };
  // ================================================================ Lunar New Year: the bakery's red lanterns and trays of cookies and tarts (Skunky)
  S["hol-lunar-skunky"] = { svg: () => {
    let o = sky("#f8dcc0") + A.cloud(560, 60, 0.6, "#fdf0de", "#f2dcc2", "#fff6ea") + A.cloud(640, 170, 0.4, "#fdf0de", "#f2dcc2", "#fff6ea");
    const LC = [["#e0604f", "#c94c40"], ["#e5534b", "#c23f3a"]];
    o += dayHouse(546, 334, 100, 100, 0, { rh: 50, lean: 6, lit: LIT, curt: "#e0604f", box: true }) + dayHouse(650, 334, 84, 120, 2, { rh: 44, wins: [[0, 0.74]], lit: LIT, curt: "#e0604f" });
    // the bakery: a red tiled cornice, the window of cookies, red diamond papers on the door, lanterns on the eave
    o += chimney(130, 80, 116, "#c47a5a", "#a8604a") + A.cloud(140, 56, 0.28, "#fdf0de", "#f2dcc2", "#fff6ea") + R(-6, 118, 226, 238, "#f6dcb6", 2.6) + F(`M196,120 H218 V354 H196Z`, "#ead0a2") + bandRoof(-6, 220, 96, 122, "#c94c40", "#a83c32", 1);
    o += R(14, 150, 120, 100, "#fbe8c4", 2.6, 4) + R(18, 196, 112, 6, "#c9a57a", 1.6) + L(`M74,150 V250`, O, 1.6);
    [[34, 194], [56, 194], [96, 194], [118, 194]].forEach(([x, y], i) => { o += i % 2 ? G(x, y - 6, Ci(0, 0, 8, "#f6c66a", 1.6) + L(`M-4,-4 l8,8 M4,-4 l-8,8`, "#d8a43a", 1.2)) : HP("cookie", x, y, 22, 0); });
    [[34, 244], [56, 244], [96, 244], [118, 244]].forEach(([x, y], i) => { o += i % 2 ? HP("cookie", x, y, 22, 1) : G(x, y - 6, R(-8, -6, 16, 12, "#f2c14e", 1.6, 3) + Ci(0, 0, 3.4, "#e0874a", 0)); });
    o += R(8, 250, 132, 7, "#f6e6c8", 2, 2) + R(-6, 330, 226, 26, "#c9a088", 2.2) + L(`M20,330 v26 M60,342 v14 M100,330 v26 M140,342 v14 M-6,342 H220`, "#a8806a", 1.3);
    o += door(172, 354, 50, 116, "#c94c40", "#a83c32") + G(172, 280, R(-11, -11, 22, 22, "#e5534b", 1.6, 1), 45) + Ci(172, 280, 4, "#f2c14e", 1.2) + steps(172, 362, 50);
    o += lanternLine([-6, 124], [100, 150], [220, 124], 3, 14, LC) + lanternLine([220, 124], [360, 180], [488, 240], 4, 13, LC) + hook(488, 240);
    o += richGround(356, 45, { f: "#e2c9a4", band: "#ecd8b8", dk: "#d6bb94", tufts: 3, tuft: "#9ab06a", tuftLit: "#b8c884", leaves: 0, pebbles: 8 });
    // trays on a trestle: almond cookies and pineapple tarts wrapped in red paper, mandarins
    o += table(560, 408, 190, "#e5534b", "#c94c40");
    [480, 520, 560].forEach((x, i) => { o += HP("cookie", x, 408, 30, i % 2); });
    [600, 634].forEach((x) => { o += G(x, 400, R(-12, -10, 24, 18, "#e0604f", 1.8, 2) + L(`M-12,-1 H12 M0,-10 V8`, "#f2c14e", 1.6) + Ci(0, -10, 3, "#f2c14e", 1.2)); });
    o += G(660, 408, B.apple(-10, -10, 9, "#f0a248", false) + B.apple(6, -12, 10, "#f4a848", true) + P(`M-22,-6 Q-20,6 0,8 Q20,6 22,-6Z`, CREAM, 2));
    o += redEnv(60, 452, -10) + redEnv(86, 448, 8) + G(140, 456, B.apple(-10, -12, 10, "#f0a248", false) + B.apple(8, -14, 11, "#f4a848", true) + P(`M-26,-8 Q-24,8 0,10 Q24,8 26,-8Z`, "#5f8fb8", 2.2));
    return o;
  } };
  // ================================================================ Lunar New Year: delivering along the lantern lane (Camel)
  S["hol-lunar-camel"] = { svg: () => {
    let o = sky("#2f4c78") + starry(73, 50, 200) + moon(600, 70, 26);
    const LC = [["#e0604f", "#c94c40"], ["#f0a248", "#d88a36"], ["#e5534b", "#c23f3a"]];
    const lane = (x, k, w, h, o2) => hwHouse(x, 318, w, h, k, Object.assign({ lit: LIT, curt: "#e0604f", shut: "#c94c40", shutD: "#a83c32", wall: ["#e9cfa4", "#c9a88a", "#f2c9a0", "#d9b6a0"][k], roof: ["#456a78", "#5f8f8a", "#456a78", "#4a7a75"][k], tile: "#355a66", trim: "#c94c40" }, o2));
    o += lane(60, 0, 120, 120, { rh: 52, lean: -6, jacks: false }) + lane(178, 1, 96, 96, { rh: 44, wins: [[0, 0.68]] }) + lane(512, 2, 100, 110, { rh: 46 }) + lane(630, 3, 110, 128, { rh: 50, lean: 6 });
    o += lanternLine([120, 196], [220, 236], [330, 206], 3, 12, LC) + lanternLine([462, 206], [520, 230], [576, 186], 2, 12, LC) + hook(120, 196) + hook(576, 186);
    o += R(326, 204, 6, 112, "#8a5e40", 2) + R(460, 204, 6, 112, "#8a5e40", 2) + lanternLine([329, 206], [396, 236], [463, 206], 3, 12, LC);
    o += richGround(318, 83, { f: "#e2c9a4", band: "#ecd8b8", dk: "#d6bb94", tufts: 3, tuft: "#9ab06a", tuftLit: "#b8c884", leaves: 0, pebbles: 10 });
    // his cart: mandarin crates, the box of red envelopes, and the long paper dragon in three parts
    o += G(574, 420, R(-70, -40, 140, 40, "#c9a070", 2.4, 4) + L(`M-36,-40 v40 M0,-40 v40 M36,-40 v40`, "#a8804f", 1.4) + Ci(-44, 6, 14, "#8a5e40", 2.2) + Ci(44, 6, 14, "#8a5e40", 2.2) + Ci(-44, 6, 4, "#f2c14e", 0) + Ci(44, 6, 4, "#f2c14e", 0) + L(`M70,-20 L104,-34`, O, 5) + L(`M70,-20 L104,-34`, "#a8754e", 2.4));
    o += G(530, 380, B.apple(-14, -10, 10, "#f0a248", false) + B.apple(2, -14, 11, "#f4a848", true) + B.apple(16, -9, 10, "#f0a248", false)) + R(560, 352, 36, 28, "#e5534b", 2.2, 2) + L(`M560,362 H596`, "#f2c14e", 2) + redEnv(614, 370, 10);
    o += G(600, 344, P(`M-30,0 Q-20,-14 -6,-6 Q6,-16 18,-6 Q28,-14 34,-4 L30,6 Q20,-2 14,6 Q4,-2 -6,6 Q-18,-2 -30,6Z`, "#e0604f", 2) + Ci(36, -6, 8, "#f2c14e", 1.8) + Ci(38, -8, 1.8, O, 0), -6);
    o += redEnv(60, 452, -10) + redEnv(86, 446, 8) + G(150, 456, B.apple(-10, -12, 10, "#f0a248", false) + B.apple(8, -14, 11, "#f4a848", true) + P(`M-26,-8 Q-24,8 0,10 Q24,8 26,-8Z`, CREAM, 2.2));
    return o;
  } };
  // ================================================================ Valentine's: the heart of crocuses in the garden (Hazel)
  S["hol-valentine-hazel"] = { svg: () => {
    let o = sky("#f4e2e0") + A.cloud(580, 64, 0.7, "#fdf0e6", "#f2dcd0", "#fff6ee") + A.cloud(110, 110, 0.45, "#fdf0e6", "#f2dcd0", "#fff6ee");
    o += hill(`M-6,250 Q140,236 300,244 Q460,252 690,236`, "#c9dcae");
    o += A.tree(612, 330, 150, [[0, -24, 66, 50], [-40, 4, 34, 26], [40, 2, 36, 28]], ["#6a8a5a", "#7fa06a", "#94b87c", "#b4cc9c"], "#9a6a48", 71);
    o += R(520, 196, 6, 140, "#a8754e", 2) + R(504, 170, 38, 30, "#e86f6a", 2.2, 3) + P(`M498,172 L523,152 L548,172Z`, "#8a5e8a", 2.2) + Ci(523, 186, 6, "#7a4e32", 0) + R(508, 200, 30, 4, "#a8754e", 1.6) + heart(523, 162, 4, "#f2c14e");
    for (let i = 0; i < 6; i++) o += heart(560 + (i % 3) * 30, 230 + Math.floor(i / 3) * 40 + (i % 2) * 8, 6, ["#e86f6a", "#f4a7b9", "#f2c14e"][i % 3], i * 20 - 30);
    // her cottage, left: shutters with heart cut-outs, a heart wreath on the door, snow on the roof edge
    o += cottage(96, 330, 170, 130, { wall: "#f6dcc0", wallD: "#e6c4a4", roof: "#8a5e8a", tile: "#6e4870", trim: "#6e4870", rh: 70, lean: 8, shut: "#e86f6a", shutD: "#c94c40", cut: "heart", curt: "#f4a7b9", box: "flowers", wins: [[-0.3, 0.58, 30, 36], [0.3, 0.58, 30, 36]], dw: 36, dh: 74, porch: true, lit: LIT });
    o += heart(96, 238, 9, "#e0604f") + hook(28, 206) + hook(170, 206) + L(`M28,206 Q99,232 170,206`, O, 1.4);
    for (let i = 1; i < 6; i++) { const p = B.qpt([28, 206], [99, 232], [170, 206], i / 6); o += heart(p[0], p[1] + 9, 6, ["#e86f6a", "#f2c14e", "#f4a7b9"][i % 3]); }
    o += richGround(330, 93, { f: "#a9c88c", band: "#bcd8a0", dk: "#94b87c", tuft: "#7fae5e", tuftLit: "#a6cc7c", leaves: 0, flowers: 6, pebbles: 3 });
    o += A.fence(450, 690, 360, 40);
    // the heart of crocuses, right, and her trowel and a seed tin
    const hp = (t) => [16 * Math.pow(Math.sin(t), 3), -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))];
    o += El(574, 432, 100, 34, "#9a7a5a", 2.2) + El(574, 430, 92, 28, "#a8875e", 0);
    for (let i = 0; i < 26; i++) { const [hx, hy] = hp(i / 26 * Math.PI * 2), x = 574 + hx * 4.6, y = 428 + hy * 1.5; o += L(`M${n1(x)},${n1(y)} v-8`, "#6f9a52", 2) + P(`M${n1(x - 4)},${n1(y - 8)} Q${n1(x - 5)},${n1(y - 16)} ${n1(x)},${n1(y - 18)} Q${n1(x + 5)},${n1(y - 16)} ${n1(x + 4)},${n1(y - 8)}Z`, i % 3 ? "#9b7fd0" : "#f2c14e", 1.4); }
    o += G(470, 470, R(-4, -40, 8, 30, "#a8754e", 1.8) + P(`M-8,-12 H8 L6,6 Q0,12 -6,6Z`, "#9aa4b0", 2), -24) + G(660, 470, R(-14, -18, 28, 20, "#e86f6a", 2, 3) + heart(0, -8, 5, "#fdf3e2"));
    o += A.bench(150, 452, 0.8) + G(150, 420, heart(0, 0, 7, "#e86f6a")) + A.snail(196, 470, 0.8, "#f4a7b9", true) + A.tuft(40, 474, 1);
    [[40, 400], [200, 420], [470, 400]].forEach(([x, y]) => { for (let j = 0; j < 4; j++) { const cx = x + j * 9 - 14; o += L(`M${cx},${y} v-8`, "#6f9a52", 2) + P(`M${cx - 4},${y - 8} Q${cx - 5},${y - 16} ${cx},${y - 18} Q${cx + 5},${y - 16} ${cx + 4},${y - 8}Z`, j % 2 ? "#9b7fd0" : "#f2c14e", 1.4); } });
    return o;
  } };
  // ================================================================ Valentine's: valentines at the kitchen table (Luigi)
  S["hol-valentine-luigi"] = { svg: () => {
    let o = sky("#f6e4dc");
    o += R(-6, 280, 692, 60, "#ecc8c0", 2.2);
    for (let i = 0; i < 6; i++) o += R(10 + i * 114, 290, 96, 40, "#f2d6ce", 1.6, 3);
    o += R(-6, 274, 692, 8, "#d8a8a0", 2);
    // the window: snow on the roofs outside
    o += R(470, 96, 160, 140, "#bfd8ec", 2.8, 6) + B.flakes(81, 18, 100, 230);
    [[492, 232, 0], [530, 226, 1], [580, 232, 4], [614, 228, 2]].forEach(([x, y, k]) => { o += farHouse(x, y, 1.2, DAY_HOUSES[k][0], DAY_HOUSES[k][2], "#fbd66a"); });
    o += L(`M550,98 V234 M472,166 H628`, O, 7) + L(`M550,98 V234 M472,166 H628`, "#c9a57a", 4) + R(462, 232, 176, 12, "#c9a57a", 2.4, 3);
    o += L(`M452,88 H648`, O, 5) + L(`M452,88 H648`, "#a8754e", 2.6) + Ci(452, 88, 5, "#a8754e", 1.6) + Ci(648, 88, 5, "#a8754e", 1.6);
    o += P(`M458,90 H492 Q478,140 486,170 Q470,176 458,170Z`, "#e86f6a", 2.2) + P(`M642,90 H608 Q622,140 614,170 Q630,176 642,170Z`, "#e86f6a", 2.2);
    // a heart garland pinned at both ends, and the music box on a shelf
    o += hook(20, 110) + hook(430, 110) + Ci(20, 110, 1.4, O, 0) + Ci(430, 110, 1.4, O, 0) + L(`M20,110 Q225,170 430,110`, O, 1.4);
    for (let i = 1; i < 10; i++) { const p = B.qpt([20, 110], [225, 170], [430, 110], i / 10); o += heart(p[0], p[1] + 10, 8, ["#e86f6a", "#f2c14e", "#f4a7b9", "#e0604f"][i % 4]); }
    o += R(40, 200, 140, 8, "#a8754e", 2.2, 2) + L(`M52,208 l8,10 M168,208 l-8,10`, O, 2.2);
    o += G(90, 200, R(-26, -30, 52, 30, "#9b7fd0", 2.2, 3) + R(-28, -34, 56, 6, "#7e62b8", 2, 2) + heart(0, -16, 7, "#f2c14e") + L(`M30,-16 h8 M38,-20 v8`, O, 2)) + HP("posy", 150, 200, 34, 0);
    o += R(20, 226, 170, 112, "#8fb8cc", 2.6, 4) + R(30, 236, 150, 40, "#a9cfe0", 2, 2) + R(14, 220, 182, 8, "#5f8fb8", 2.2, 2) + R(30, 286, 70, 44, "#a9cfe0", 2, 2) + R(110, 286, 70, 44, "#a9cfe0", 2, 2) + Ci(92, 308, 3, "#f2c14e", 1.2) + Ci(118, 308, 3, "#f2c14e", 1.2);
    [52, 88, 124, 160].forEach((x, i) => { o += Ci(x, 254, 15, "#fdf3e2", 2) + heart(x, 254, 7, ["#e86f6a", "#f2c14e", "#f4a7b9", "#e0604f"][i]); });
    o += P(`M-6,340 H686 V490 H-6Z`, "#c99a6e", 2.4);
    for (let i = 0; i < 4; i++) o += L(`M-6,${364 + i * 30} H686`, "#b5845a", 1.8);
    o += R(-6, 330, 692, 12, "#e2c49a", 2.2);
    // the kitchen table: paper, scissors, glue, a stack of finished cards
    o += table(560, 380, 210, "#fbe3d6", "#f2c8b8");
    o += G(500, 372, R(-16, -12, 32, 22, "#f4a7b9", 1.8, 2) + heart(0, -1, 6, "#e0604f"), -8) + G(548, 370, R(-14, -11, 28, 20, "#fdf3e2", 1.8, 2) + heart(0, -1, 5, "#e86f6a"), 6) + G(600, 372, L(`M-8,-6 L8,6 M-8,6 L8,-6`, O, 2) + Ci(-10, -7, 3.6, "#7fb0d8", 1.6) + Ci(-10, 7, 3.6, "#7fb0d8", 1.6));
    o += R(626, 352, 16, 26, "#f6ead4", 1.8, 3) + R(628, 346, 12, 8, "#f2c14e", 1.6, 2) + [0, 1, 2, 3].map((i) => R(480 + i * 4, 344 - i * 6, 30, 18, ["#f4a7b9", "#fbe3d6", "#f2c14e", "#e86f6a"][i], 1.6, 2)).join("").replace(/^/, "");
    o += A.scatter(18, 83, 440, 680, 380, 470, (x, y, k) => k % 3 ? heart(x, y, 4, ["#e86f6a", "#f2c14e", "#f4a7b9"][k % 3], k * 30) : Ci(x, y, 2, "#f2c14e", 0), false);
    o += El(110, 440, 120, 22, "#f4a7b9", 2.4) + El(110, 440, 96, 16, "#e86f6a", 0) + El(110, 440, 70, 10, "#f6c0c8", 0) + G(60, 440, heart(0, 0, 10, "#fdf3e2"), -12);
    return o;
  } };
  // ================================================================ April Fools': "Lost: one sock" posters all over the noticeboard (Tumble)
  const sockPoster = (x, y, s, r) => G(x, y, R(-30, -40, 60, 80, "#fdf3e2", 2.2, 2) + Ci(0, -36, 3, "#e0604f", 1.2) +
    P(`M-6,-26 H10 V4 Q22,6 22,18 Q22,28 8,28 H-6 Q-12,28 -12,20Z`, "#f2c14e", 2) + R(-6, -26, 16, 6, "#e0604f", 1.6) + L(`M-6,-10 H10 M-6,2 H10`, "#e0604f", 2.4) + L(`M-20,34 H20`, "#c9a57a", 2), r, s);
  S["hol-fools-tumble"] = { svg: () => {
    let o = sky("#cde8f4") + Ci(600, 96, 30, "#fbe08a", 2.6) + Ci(600, 96, 21, "#fcebb0", 0) + A.cloud(100, 60, 0.6) + A.cloud(520, 190, 0.4);
    o += dayHouse(70, 318, 130, 120, 4, { rh: 56, lean: -8, wins: [[-0.27, 0.58, 26, 30], [0.27, 0.58, 26, 30]], porch: true }) + dayHouse(190, 318, 90, 96, 1, { rh: 42, wins: [[0, 0.7]] });
    o += dayHouse(530, 318, 96, 104, 3, { rh: 46 }) + dayHouse(640, 318, 100, 130, 0, { rh: 50, lean: 8 });
    // the noticeboard by the lane, covered in the same poster; more on the lamp post and the fence
    o += richGround(318, 101, { f: "#a9d08c", band: "#bcdca4", dk: "#94bf7c", tuft: "#7fae5e", tuftLit: "#a6cc7c", leaves: 0, flowers: 10 });
    o += A.fence(450, 690, 372, 42);
    o += R(486, 300, 10, 170, "#8a5e40", 2.2) + R(664, 300, 10, 170, "#8a5e40", 2.2) + R(478, 292, 204, 120, "#c98a62", 2.6, 4) + R(488, 302, 184, 100, "#e6c49a", 2, 2) + P(`M470,296 L580,262 L690,296Z`, "#c9604a", 2.4);
    o += sockPoster(520, 352, 0.62, -4) + sockPoster(562, 350, 0.62, 3) + sockPoster(604, 354, 0.62, -2) + sockPoster(646, 350, 0.62, 5);
    o += B.lamp(180, 470, 160, "#fbe08a", "#5a6a8a", false) + sockPoster(180, 380, 0.5, 4) + sockPoster(110, 384, 0.5, -6) + sockPoster(640, 434, 0.45, 8);
    // a puddle, tulips, and the missing sock's pair poking out of a basket
    o += El(560, 460, 50, 10, "#b8dcec", 2) + El(548, 458, 18, 3, "#d6ecf4", 0) + A.tulip(40, 452, 30, "#e86f6a", "#d0605a", 2) + A.tulip(56, 452, 36, "#f2c14e", "#e2b044", 3) + A.pot(48, 478, 46, 28);
    o += B.basket(76, 452, 52, 22, 0, 9) + G(110, 426, P(`M-4,-14 H8 V6 Q16,8 16,16 Q16,22 6,22 H-4 Q-8,22 -8,16Z`, "#f2c14e", 1.8) + R(-4, -14, 12, 5, "#e0604f", 1.4) + L(`M-4,-2 H8`, "#e0604f", 2), 30);
    return o;
  } };
  // ================================================================ April Fools': "Spotted at the pond", a long green neck in the mist (Pickle)
  S["hol-fools-gator"] = { svg: () => {
    let o = sky("#d6e6e4") + A.cloud(560, 70, 0.6, "#eef4f2", "#dce8e4", "#f6faf8") + A.cloud(120, 120, 0.5, "#eef4f2", "#dce8e4", "#f6faf8");
    o += hill(`M-6,240 Q140,226 300,234 Q460,242 690,226`, "#b8d0b0");
    o += A.farTree(80, 244, 14, "#9cbf98", "#80a87c", 3) + A.farTree(130, 240, 11, "#9cbf98", "#80a87c", 5) + A.farTree(600, 236, 13, "#9cbf98", "#80a87c", 7);
    o += dayHouse(640, 252, 60, 40, 3, { rh: 28, wins: [[0, 0.6, 13, 13]], shut: false, box: false, attic: false, dw: 12, dh: 18, chimX: 12 });
    // the pond, misty bands across it
    o += P(`M-6,256 Q170,246 340,252 Q510,258 690,248 V392 H-6Z`, "#8fc4c4", 2.4);
    for (let i = 0; i < 8; i++) o += L(`M${30 + i * 84},${280 + (i % 3) * 30} q10,-5 20,0 t20,0`, "#b4dcdc", 2.2);
    o += F(`M-6,282 Q120,272 260,280 Q420,288 690,274 V292 Q420,304 260,296 Q120,290 -6,298Z`, "#e6f0ee", 0.7);
    // the "creature": a garden hose for a neck, a sock for a head (with button eyes), ripples round it
    o += El(560, 330, 46, 9, "#a6d4d2", 2) + El(560, 330, 30, 5, "#8fc4c4", 1.6);
    o += L(`M548,330 Q534,270 566,236 Q596,206 580,170`, O, 15) + L(`M548,330 Q534,270 566,236 Q596,206 580,170`, "#6fa45a", 10) + L(`M546,312 l8,2 M544,290 l9,1 M552,262 l8,-2 M572,232 l7,3 M584,204 l7,2`, "#5a8a48", 2);
    o += G(586, 158, P(`M-14,10 Q-20,-10 -4,-16 L22,-18 Q38,-16 36,-4 Q34,8 18,8 L2,12Z`, "#9b7fd0", 2.2) + R(-16, 4, 20, 10, "#7e62b8", 1.8, 3) + Ci(10, -8, 4.4, "#f2c14e", 1.6) + L(`M8,-8 h4 M10,-10 v4`, O, 1) + Ci(26, -2, 2, O, 0), -12);
    o += El(470, 360, 22, 6, "#a6d4d2", 1.6) + El(640, 350, 20, 5, "#a6d4d2", 1.6);
    [[90, 300], [190, 350], [470, 300], [650, 372]].forEach(([x, y], i) => { o += P(`M${x - 16},${y} a16,7 0 1 0 32,0 a16,7 0 1 0 -32,0Z`, "#7fae5e", 2) + L(`M${x},${y} L${x + 12},${y - 4}`, O, 1.6) + (i % 2 ? A.bloom(x - 6, y - 4, 5, "#f8d0d9", "#f6d77a") : ""); });
    // the bank: reeds, a camera on its tripod pointed at it, and the hose reel left out behind a bush
    o += P(`M-6,392 Q170,378 340,386 Q510,394 690,380 V490 H-6Z`, "#a9c88c", 2.4) + band(392, "#bcd8a0");
    o += richGround(392, 111, { noFill: true, patches: 3, tufts: 10, leaves: 0, flowers: 6, pebbles: 4, dk: "#94b87c", tuft: "#7fae5e", tuftLit: "#a6cc7c" });
    for (let i = 0; i < 6; i++) { const x = 20 + i * 26 + (i % 2) * 8; o += L(`M${x},${396} Q${x - 4},${350} ${x + 2},${320 - (i % 3) * 14}`, "#6f9a52", 3.4) + El(x + 2, 330 - (i % 3) * 14, 4, 12, "#a8754e", 1.6); }
    const tp = `M100,470 L120,420 M144,470 L124,420 M122,470 V422`;
    o += L(tp, O, 5) + L(tp, "#a8754e", 2.6) + G(122, 410, R(-20, -14, 40, 26, "#5a6a8a", 2.2, 4) + Ci(14, -1, 9, "#9bc4e2", 2) + R(-14, -20, 12, 7, "#4a5a7a", 1.8, 2));
    o += L(`M590,440 Q570,410 556,384`, O, 7) + L(`M590,440 Q570,410 556,384`, "#6fa45a", 4) + G(600, 446, R(-4, -6, 8, 34, "#a8754e", 1.8) + Ci(0, 0, 24, "#6fa45a", 2.4) + Ci(0, 0, 16, "#5a8a48", 0) + Ci(0, 0, 7, "#e0604f", 2)) + A.tuft(560, 470, 1.4, "#6f9a52", "#94bf7c") + A.tuft(590, 476, 1.2, "#6f9a52", "#94bf7c");
    return o;
  } };
  // ================================================================ Earth Day: a new row in the patch, and a compost heap for the moles (Daisy)
  S["hol-earth-daisy"] = { svg: () => {
    let o = sky("#cfe8ee") + Ci(110, 96, 30, "#fbe08a", 2.6) + Ci(110, 96, 21, "#fcebb0", 0) + A.cloud(560, 70, 0.6) + A.cloud(640, 190, 0.4) + A.bird(560, 130, 1) + A.bird(580, 140, 0.8);
    o += hill(`M-6,256 Q120,236 260,248 Q420,260 690,234`, "#bcdca4") + A.windmill(80, 256, 0.5, 18);
    // her cottage, right, with a garden shed beside it
    o += cottage(600, 318, 150, 120, { wall: "#f6dcc0", wallD: "#e6c4a4", roof: "#e0874a", tile: "#c8693a", trim: "#c8693a", rh: 62, lean: -6, shut: "#8fc47a", shutD: "#6fa45a", curt: "#f4a7b9", box: "flowers", lit: "#d3e7ee", wins: [[-0.3, 0.58, 28, 32], [0.3, 0.58, 28, 32]], dw: 34, dh: 68, wreath: false });
    o += R(470, 252, 50, 66, "#a8754e", 2.4) + P(`M462,256 L495,232 L528,256Z`, "#6f9a5a", 2.2) + R(484, 274, 22, 44, "#8a5e40", 2) + L(`M476,262 v54 M514,262 v54`, "#8a5e40", 1.4);
    o += richGround(318, 121, { f: "#a9d08c", band: "#bcdca4", dk: "#94bf7c", tuft: "#7fae5e", tuftLit: "#a6cc7c", leaves: 0, flowers: 8 });
    // the beds: soil rows, sprouts, a carrot row, one tall sunflower for the moles
    for (let i = 0; i < 2; i++) { const y = 364 + i * 44; o += P(`M16,${y + 8} Q20,${y - 10} 60,${y - 12} Q110,${y - 18} 160,${y - 12} Q200,${y - 10} 204,${y + 8} Q110,${y + 16} 16,${y + 8}Z`, "#9a6a48", 2.2) + F(`M30,${y - 4} Q110,${y - 14} 190,${y - 4}`, "#b07a52") + P(`M476,${y + 10} Q480,${y - 8} 520,${y - 10} Q570,${y - 16} 620,${y - 10} Q660,${y - 8} 664,${y + 10} Q570,${y + 18} 476,${y + 10}Z`, "#9a6a48", 2.2); }
    for (let i = 0; i < 6; i++) { o += G(36 + i * 30, 358, B.leaf(0, -6, -40, "#8fc47a") + B.leaf(4, -8, 40, "#a6cc7c")) + G(500 + i * 28, 362, L(`M0,0 v-8`, "#6f9a52", 2) + B.leaf(-3, -10, -30, "#8fc47a") + B.leaf(3, -10, 30, "#8fc47a")); }
    for (let i = 0; i < 5; i++) o += G(44 + i * 34, 400, P(`M-4,0 L0,10 L4,0Z`, "#f0a25c", 1.4) + L(`M0,0 l-5,-10 M0,0 l0,-12 M0,0 l5,-10`, "#6f9a52", 2));
    o += A.sunflower(640, 440, 640, 336, 18, 4, 7);
    // the compost heap in its wooden pen, the watering can, seed packets
    o += G(130, 470, R(-50, -40, 100, 40, "#c9a070", 2.2) + L(`M-50,-26 H50 M-50,-12 H50`, "#a8804f", 1.6) + P(`M-44,-40 Q-20,-62 0,-52 Q20,-64 44,-40Z`, "#8a5e40", 2) + B.leaf(-14, -50, 20, "#e0874a") + B.leaf(10, -52, -30, "#8fc47a") + A.pumpkin(24, -42, 0.18));
    o += A.wateringCan(470, 476, 0.5) + G(560, 470, R(-10, -14, 20, 26, "#f6dcc0", 1.8, 2) + A.bloom(0, -4, 5, "#e86f6a", "#f6d77a"), -10) + G(586, 472, R(-10, -14, 20, 26, "#d3e7ee", 1.8, 2) + G(0, -2, P(`M-3,-6 L0,6 L3,-6Z`, "#f0a25c", 1.2)), 8);
    o += A.snail(660, 474, 0.8, "#e8b48a", true);
    return o;
  } };
  // ================================================================ Earth Day: a wildflower strip and a little log house for the beetles (Mabel)
  S["hol-earth-mabel"] = { svg: () => {
    let o = sky("#d6ecf0") + Ci(560, 100, 28, "#fbe08a", 2.6) + Ci(560, 100, 19, "#fcebb0", 0) + A.cloud(120, 70, 0.6) + A.cloud(640, 170, 0.4);
    o += hill(`M-6,250 Q140,232 300,242 Q460,252 690,232`, "#c4dca8");
    o += dayHouse(110, 318, 150, 104, 2, { rh: 56, lean: 8, wins: [[-0.3, 0.6, 26, 30], [0.3, 0.6, 26, 30]], porch: true }) + dayHouse(560, 276, 64, 46, 4, { rh: 30, wins: [[0, 0.62, 13, 14]], shut: false, box: false, attic: false, chim: false, dw: 12, dh: 18 });
    // the hedge along the back, the strip of wildflowers in front of it
    o += P(`M-6,320 Q20,292 60,300 Q90,280 130,296 Q170,284 210,300 L214,330 H-6Z`, "#6f9a52", 2.4) + P(`M466,300 Q500,284 540,296 Q580,280 620,298 Q660,286 690,300 V330 H462Z`, "#6f9a52", 2.4);
    [[30, 306], [100, 300], [170, 304], [510, 302], [600, 296], [660, 304]].forEach(([x, y]) => { o += A.bloom(x, y, 5, "#fdf3e2", "#f2c14e"); });
    o += richGround(320, 131, { f: "#a9d08c", band: "#bcdca4", dk: "#94bf7c", tuft: "#7fae5e", tuftLit: "#a6cc7c", leaves: 0, flowers: 6 });
    o += A.scatter(26, 133, 0, 680, 330, 380, (x, y, k) => [A.allium(x, y, 30, "#c9b3e6", "#ddd0f0", k), A.bloom(x, y - 18, 6, "#e86f6a", "#f6d77a") + L(`M${n1(x)},${n1(y)} v-14`, "#6f9a52", 2), A.daisy(x, y - 12, 6, CREAM, "#f2c14e") + L(`M${n1(x)},${n1(y)} v-8`, "#6f9a52", 2), A.bloom(x, y - 16, 5, "#7fb0d8", "#f6d77a") + L(`M${n1(x)},${n1(y)} v-12`, "#6f9a52", 2)][k % 4]);
    // the beetle house: a box of logs, pinecones and hollow stems under a little roof, two ladybirds moving in
    o += G(560, 452, R(-60, -70, 120, 70, "#a8754e", 2.4, 3) + P(`M-70,-66 L0,-104 L70,-66Z`, "#6f9a5a", 2.4) + L(`M-60,-46 H60 M-60,-24 H60`, "#8a5e40", 2));
    for (let i = 0; i < 6; i++) o += Ci(512 + i * 19, 438, 8, "#c9a070", 1.8) + Ci(512 + i * 19, 438, 3, "#8a5e40", 0);
    for (let i = 0; i < 5; i++) o += G(518 + i * 22, 416, El(0, 0, 8, 6, "#9a6a48", 1.6) + L(`M-5,-2 l10,0 M-5,2 l10,0`, "#7a5034", 1.2));
    for (let i = 0; i < 9; i++) o += Ci(508 + i * 13, 394, 4, "#d9c49a", 1.4) + Ci(508 + i * 13, 394, 1.4, "#8a5e40", 0);
    o += A.beetle(626, 396, 0.8, 30, "#e0604f", "#f2918a") + A.beetle(500, 470, 0.7, -20, "#e0604f", "#f2918a") + A.beetle(110, 448, 0.8, 10, "#5f8fc4", "#8fb5de");
    // her notebook, seed packet and trowel
    o += G(130, 464, R(-24, -18, 48, 34, "#f6ead4", 2.2, 3) + L(`M-14,-8 H14 M-14,-1 H14 M-14,6 H8`, "#c9a57a", 1.6) + A.beetle(10, -8, 0.4, 0, "#e0604f", "#f2918a"), -6) + G(56, 466, R(-11, -15, 22, 28, "#f4a7b9", 1.8, 2) + A.daisy(0, -3, 5, CREAM, "#f2c14e"), 8);
    return o;
  } };
  // ================================================================ Earth Day: the beach tidied, the bucket on his nose (Pip)
  S["hol-earth-pip"] = { svg: () => {
    let o = sky("#c4e4f2") + Ci(110, 96, 30, "#fbe08a", 2.6) + Ci(110, 96, 21, "#fcebb0", 0) + A.cloud(560, 60, 0.6) + A.cloud(640, 180, 0.4) + A.bird(520, 140, 1) + A.bird(542, 150, 0.8);
    // the harbour cottages along the quay, and the lighthouse
    o += P(`M440,238 Q560,228 690,236 V262 H430Z`, "#c9b8a0", 2.4);
    [[470, 1], [526, 0], [582, 2]].forEach(([x, k]) => { o += dayHouse(x, 262, 50, 40 + (k % 2) * 10, k, { rh: 24, wins: [[0, 0.62, 12, 13]], shut: false, box: false, attic: false, dw: 10, dh: 18, chim: k !== 1, chimX: 10 }); });
    o += P(`M626,262 L634,170 H664 L672,262Z`, "#f6ead4", 2.6) + P(`M629,232 L631,212 H667 L669,232Z`, "#e0604f", 2.2) + R(622, 162, 54, 10, "#5a6a8a", 2.2, 2) + R(630, 136, 38, 28, "#d3e7ee", 2.2, 3) + P(`M626,138 Q649,116 672,138Z`, "#e0604f", 2.2);
    // the sea and the clean wet sand
    o += P(`M-6,252 Q170,244 340,250 Q510,256 690,248 V330 H-6Z`, "#7fc4d8", 2.4);
    for (let i = 0; i < 8; i++) o += L(`M${30 + i * 84},${272 + (i % 3) * 18} q10,-5 20,0 t20,0`, "#b4e0ea", 2.2);
    o += P(`M-6,320 Q100,312 220,324 Q340,334 460,322 Q580,310 690,322 V490 H-6Z`, "#f2dcae", 2.4) + P(`M-6,320 Q100,312 220,324 Q340,334 460,322 Q580,310 690,322 V332 Q580,322 460,334 Q340,346 220,336 Q100,326 -6,334Z`, "#e6c890", 0);
    o += richGround(330, 141, { noFill: true, patches: 0, tufts: 4, leaves: 0, pebbles: 8, tuft: "#8fbf6a", tuftLit: "#b4d69c" });
    // the beach huts along the top of the sand, and a rowing boat pulled up
    [[36, 0], [96, 2], [156, 3]].forEach(([x, k]) => { o += dayHouse(x, 360, 50, 54, k, { rh: 26, wins: [[0, 0.74, 14, 12]], shut: false, box: false, attic: false, chim: false, dw: 18, dh: 30, over: 8 }); });
    o += G(560, 370, P(`M-56,-14 Q0,-4 56,-18 L44,6 Q0,14 -46,6Z`, "#7fb0d8", 2.4) + L(`M-50,-10 Q0,-2 52,-14`, CREAM, 2.4) + L(`M-30,-6 L-40,-24 M20,-8 L34,-26`, O, 3.4) + L(`M-30,-6 L-40,-24 M20,-8 L34,-26`, "#c9a57a", 1.6), -4);
    o += G(640, 420, P(`M-24,0 V-20 H-14 V-28 H-6 V-20 H6 V-28 H14 V-20 H24 V0Z`, "#e6c890", 2) + R(-6, -10, 12, 10, "#c9a870", 1.6, 4) + L(`M0,-28 V-44`, O, 1.6) + P(`M0,-44 L12,-40 L0,-36Z`, "#e0604f", 1.4));
    // the haul, sorted: a crate of bottle caps and string, and the boot (Baba's); shells kept in a row
    o += G(120, 440, R(-46, -36, 92, 36, "#c9a070", 2.4, 3) + L(`M-46,-18 H46`, "#a8804f", 1.6) + Ci(-30, -40, 5, "#e0604f", 1.4) + Ci(-16, -42, 5, "#7fb0d8", 1.4) + Ci(-2, -40, 5, "#f2c14e", 1.4) + L(`M10,-38 q8,-10 16,0 t14,0`, "#9a7a5a", 2));
    o += G(56, 466, P(`M-12,0 V-36 H6 V-14 Q22,-12 24,-2 V0Z`, "#4a4a5a", 2.2) + R(-14, -40, 22, 6, "#5a5a6a", 1.8, 2), -8);
    o += L(`M470,470 L520,350`, O, 4) + L(`M470,470 L520,350`, "#c9a57a", 2) + G(560, 468, P(`M-18,-30 H18 L14,0 H-14Z`, "#e0604f", 2.2) + El(0, -30, 18, 4, "#c94c40", 2) + L(`M-16,-30 Q0,-52 16,-30`, O, 1.8));
    [[480, 420], [520, 428], [600, 420], [640, 430], [160, 470]].forEach(([x, y], i) => { o += G(x, y, P(`M0,-10 L-10,4 Q0,10 10,4Z`, ["#f6b48e", "#f4a7b9", "#fdf3e2", "#f2c14e"][i % 4], 1.6) + L(`M0,-8 V6 M-4,-4 L-2,6 M4,-4 L2,6`, "#d89a7a", 1), i * 20 - 30); });
    o += A.stone(650, 470, 30, 12, "#d9ccb8", "#ebe1cf") + R(40, 330, 6, 60, "#a8754e", 2) + P(`M46,332 L80,342 L46,352Z`, "#8fc47a", 1.8) + R(620, 300, 6, 70, "#a8754e", 2) + P(`M626,302 L660,312 L626,322Z`, "#8fc47a", 1.8);
    return o;
  } };
  // ================================================================ Harvest Thanks: pumpkin soup in the biggest pot in town (Lion)
  S["hol-harvest-lion"] = { svg: () => {
    let o = sky("#f8d8a8") + Ci(110, 120, 34, "#f6c46a", 2.6) + Ci(110, 120, 24, "#f8d48a", 0) + A.cloud(600, 70, 0.6, "#fdf0de", "#f2dcc2", "#fff6ea");
    o += hill(`M-6,256 Q140,240 300,250 Q460,258 690,238`, "#d8c07a");
    // the kitchen, right: a tiled roof, a chimney, the half-door open, a string of bulbs to the oak
    o += cottage(600, 330, 160, 140, { wall: "#f6dcb6", wallD: "#ead0a2", roof: "#c8693a", tile: "#a8542c", trim: "#a8542c", rh: 66, lean: 6, shut: "#6f9a5a", shutD: "#587e46", curt: "#f2c14e", box: true, lit: LIT, wins: [[-0.3, 0.58, 30, 34], [0.32, 0.58, 28, 34]], dw: 36, dh: 78, porch: true, jacks: false });
    [[200, 252, 2], [470, 254, 0], [512, 250, 3]].forEach(([x, y, k]) => { o += farHouse(x, y, 1.1, DAY_HOUSES[k][0], DAY_HOUSES[k][2], "#d3e7ee"); });
    o += A.tree(84, 330, 130, [[0, -22, 60, 46], [-34, 6, 30, 24], [36, 4, 32, 24]], ["#c8693a", "#e0874a", "#eea062", "#f2c14e"], "#9a6a48", 91) + B.hayBale(150, 300, 70, 34) + hook(116, 210) + hook(520, 196) + bulbs([116, 210], [320, 268], [520, 196], 16);
    o += richGround(330, 151, { f: "#b8cf7c", band: "#c8da92", dk: "#a8c06a", tuft: "#94b060", tuftLit: "#b8c884", leaves: 26, pumps: 3 });
    // the great pot on its fire, the ladle, a stack of bowls; pumpkins and squash waiting
    o += G(150, 450, L(`M-40,0 L-28,-60 M40,0 L28,-60 M-34,-30 H34`, O, 5) + L(`M-40,0 L-28,-60 M40,0 L28,-60`, "#5a5a6a", 2.4) + P(`M-14,0 Q-10,-20 0,-28 Q10,-20 14,0Z`, "#f0a25c", 1.8) + P(`M-6,0 Q-4,-12 0,-16 Q4,-12 6,0Z`, LIT, 1.2) +
      P(`M-46,-60 Q-48,-20 0,-16 Q48,-20 46,-60Z`, "#5a5a6a", 2.6) + El(0, -60, 46, 10, "#f0a25c", 2.4) + El(-10, -62, 14, 3, "#f8c184", 0) + L(`M20,-62 L40,-100`, O, 4) + L(`M20,-62 L40,-100`, "#c9a050", 2) + L(`M-30,-70 q4,-12 0,-20 M-6,-74 q4,-12 0,-22 M18,-72 q4,-10 0,-18`, "#fdf3e2", 2.4, ".85"));
    o += table(560, 410, 160, "#f6e2c2", "#ead0a6") + [0, 1, 2, 3].map((i) => El(500 + i * 6, 404 - i * 7, 20, 5, ["#e0874a", "#7fb0d8", "#f2c14e", "#8fc47a"][i], 1.8)).join("") + HP("bread-basket", 580, 410, 50) + HP("pumpkin", 630, 410, 40, 0);
    o += pumpkin(40, 470, 0.8) + pumpkin(84, 476, 0.6, true) + G(620, 470, P(`M-14,0 Q-18,-20 -6,-30 Q4,-38 10,-30 Q18,-18 14,0Z`, "#f2c25a", 2.2) + L(`M-4,-30 Q-2,-36 2,-38`, "#7c9a4e", 2), 10) + pumpkin(500, 474, 0.6);
    return o;
  } };
  // ================================================================ Harvest Thanks: nine baskets of hazelnuts, and last year's two (Hazel)
  S["hol-harvest-hazel"] = { svg: () => {
    let o = sky("#f6dcb0") + A.cloud(560, 60, 0.6, "#fdf0de", "#f2dcc2", "#fff6ea") + A.cloud(120, 150, 0.4, "#fdf0de", "#f2dcc2", "#fff6ea") + A.bird(470, 120, 1) + A.bird(490, 130, 0.8);
    o += hill(`M-6,256 Q140,238 300,248 Q460,258 690,236`, "#d8b878");
    o += dayHouse(486, 300, 112, 74, 2, { rh: 46, lean: -6, wins: [[-0.28, 0.58, 20, 24], [0.3, 0.58, 20, 24]], box: true, chimX: -26 });
    // the orchard's hazel trees in autumn colour, a ladder against one
    const autumn = ["#c8693a", "#e0874a", "#eea062", "#f2c14e"];
    o += A.tree(80, 330, 150, [[0, -26, 70, 54], [-40, 6, 36, 28], [42, 4, 38, 30]], autumn, "#9a6a48", 81) + A.tree(610, 326, 140, [[0, -24, 66, 50], [-38, 6, 34, 26]], ["#d0743e", "#e8954f", "#f2b46a", "#f6cf7a"], "#9a6a48", 83);
    const ld = `M540,450 L582,250 M576,450 L616,254`;
    o += L(ld, O, 6) + L(ld, "#c9a57a", 3);
    for (let i = 1; i < 6; i++) { const t = i / 6, d = `M${n1(540 + 42 * t)},${n1(450 - 200 * t)} H${n1(576 + 40 * t)}`; o += L(d, O, 5) + L(d, "#c9a57a", 2.4); }
    o += richGround(330, 161, { f: "#c4c47a", band: "#d2d08c", dk: "#b0b066", tuft: "#94a85a", tuftLit: "#b8c47a", leaves: 34 });
    // the baskets of nuts in a row, the two from last year's hiding place with moss still on
    const nuts = (x, y, k) => { let s = ""; for (let i = 0; i < 7; i++) s += El(x - 14 + (i % 4) * 9 + (i > 3 ? 4 : 0), y - 18 - (i > 3 ? 7 : 0), 5, 4.4, "#b8804a", 1.4) + El(x - 15 + (i % 4) * 9 + (i > 3 ? 4 : 0), y - 21 - (i > 3 ? 7 : 0), 3, 1.4, "#d9a86a", 0); return s + P(`M${x - 22},${y - 18} Q${x - 22},${y} ${x},${y} Q${x + 22},${y} ${x + 22},${y - 18}Z`, k ? "#c9a070" : "#a8804f", 2.2) + L(`M${x - 20},${y - 10} H${x + 20}`, "#8a6a3a", 1.4); };
    [[40, 410], [92, 404], [150, 410], [480, 410], [640, 408], [40, 466]].forEach(([x, y], i) => { o += nuts(x, y, i % 2); });
    [[170, 470], [640, 470]].forEach(([x, y]) => { o += nuts(x, y, 1) + F(`M${x - 20},${y - 20} Q${x - 10},${y - 28} ${x},${y - 22} Q${x + 10},${y - 30} ${x + 20},${y - 20}Z`, "#7fae5e"); });
    o += A.barrow(140, 474, 1, [[-14, -30], [-4, -34], [6, -30], [-8, -24], [2, -26], [12, -24]].map(([x, y]) => El(x, y, 6, 5, "#b8804a", 1.4)).join("")) + G(500, 470, HP("leaf-pile", 0, 0, 60)) + G(580, 476, acornAt(0, 0, 1.4), 20);
    return o;
  } };
  const acornAt = (x, y, s) => G(x, y, P(`M-6,-1 C-6,7 -2,10 0,11 C2,10 6,7 6,-1Z`, "#d9a05b", 1.6) + P(`M-8,-1 C-8,-7 8,-7 8,-1Z`, "#9a6a3f", 1.6), 0, s);
  // ================================================================ Harvest Thanks: the 3:10 harvest special, unloaded by 4:45 (Baba)
  function engine(x, y, s, o = {}) {
    let g = R(-90, -60, 70, 60, o.cab || "#5f8fb8", 2.6, 3) + R(-82, -50, 26, 22, o.lit || "#d3e7ee", 2) + R(-50, -50, 22, 22, o.lit || "#d3e7ee", 2) + R(-96, -70, 82, 12, "#4a5a7a", 2.4, 3);
    g += R(-20, -46, 100, 46, o.body || "#e0604f", 2.6, 6) + R(56, -82, 16, 36, "#4a4a5a", 2.2, 2) + R(52, -88, 24, 8, "#4a4a5a", 2, 2) + Ci(30, -50, 10, "#f2c14e", 2) + R(80, -36, 16, 26, "#4a4a5a", 2.2, 2);
    g += Ci(96, -26, 9, o.lamp || LIT, 2.2) + (o.jack ? jack(96, -16, 0.32) : "");
    [-70, -36, 14, 52].forEach((wx) => { g += Ci(wx, 2, 14, "#4a4a5a", 2.4) + Ci(wx, 2, 5, "#c9a050", 1.4); });
    g += L(`M-70,2 H52`, "#c9a050", 3) + L(`M-6,-30 H70`, "#c94c40", 2);
    return G(x, y, g, 0, s);
  }
  const flatcar = (x, y, s, load) => G(x, y, load + R(-60, -16, 120, 16, "#8a5e40", 2.4, 3) + Ci(-36, 2, 11, "#4a4a5a", 2.2) + Ci(36, 2, 11, "#4a4a5a", 2.2) + Ci(-36, 2, 4, "#c9a050", 0) + Ci(36, 2, 4, "#c9a050", 0) + L(`M60,-8 h12`, O, 3), 0, s);
  S["hol-harvest-baba"] = { svg: () => {
    let o = sky("#f8dcae") + Ci(600, 96, 32, "#f6c46a", 2.6) + Ci(600, 96, 23, "#f8d48a", 0) + A.cloud(120, 70, 0.6, "#fdf0de", "#f2dcc2", "#fff6ea");
    o += hill(`M-6,240 Q140,224 300,232 Q460,240 690,222`, "#d8c07a");
    for (let i = 0; i < 6; i++) o += A.farTree(40 + i * 120 + (i % 2) * 30, 236 + (i % 2) * 4, 11, ["#d0743e", "#e0a050", "#c9b060"][i % 3], "#a8804a", 90 + i);
    // the station: a tiled canopy on posts, the clock, the house with its lit window
    o += cottage(90, 300, 150, 110, { wall: "#e9cfa4", wallD: "#d6b588", roof: "#5f8fb8", tile: "#4a7398", trim: "#4a7398", rh: 54, shut: "#e0604f", shutD: "#c94c40", curt: "#f2c14e", box: "flowers", lit: "#d3e7ee", wins: [[-0.3, 0.6, 26, 30], [0.3, 0.6, 26, 30]], dw: 32, dh: 64 });
    o += Ci(90, 190, 12, CREAM, 2.2) + L(`M90,190 V182 M90,190 L96,194`, O, 1.6);
    o += R(176, 220, 8, 82, "#8a5e40", 2) + R(450, 220, 8, 82, "#8a5e40", 2) + bandRoof(166, 470, 198, 222, "#5f8fb8", "#4a7398", 1) + hook(184, 226) + hook(450, 226) + bunting([184, 226], [317, 250], [450, 226], 9, ["#e0874a", "#f2c14e", "#8fc47a", "#c94c40"], 11);
    o += R(-6, 300, 692, 18, "#c9bfae", 2.2) + L(`M-6,309 H686`, "#b5aa98", 1.4);
    // the track and the train: the engine, cars of apples, pumpkins and squash, sheaves
    o += R(-6, 352, 692, 10, "#a8754e", 2) + L(`M-6,346 H686 M-6,364 H686`, "#7a7a88", 3);
    for (let i = 0; i < 18; i++) o += R(-4 + i * 40, 344, 12, 22, "#8a5e40", 1.4);
    o += engine(600, 340, 0.8) + flatcar(470, 340, 0.8, B.basket(-44, -40, 44, 20, 5, 3) + B.basket(4, -40, 44, 20, 5, 4)) + flatcar(140, 340, 0.8, pumpkin(-30, -16, 0.5) + pumpkin(10, -16, 0.55, true) + pumpkin(40, -16, 0.42));
    o += flatcar(16, 340, 0.8, G(-20, -16, P(`M-14,0 Q-18,-24 -6,-34 Q4,-42 10,-34 Q18,-22 14,0Z`, "#f2c25a", 2.2)) + G(20, -16, P(`M-14,0 Q-18,-24 -6,-34 Q4,-42 10,-34 Q18,-22 14,0Z`, "#e8a048", 2.2)));
    o += richGround(366, 171, { f: "#b8cf7c", band: "#c8da92", dk: "#a8c06a", tuft: "#94b060", tuftLit: "#b8c884", leaves: 22, y0: 384 });
    // the platform pie: a little table, a pie and the station teapot; crates unloaded
    o += table(110, 420, 140, "#f6e2c2", "#ead0a6") + pie(80, 420, "#e6a85a", true) + HP("teapot", 140, 420, 36, 0) + HP("teacup", 168, 420, 24, 0);
    o += R(500, 420, 60, 44, "#b9874f", 2.4, 3) + L(`M500,442 H560`, "#9a6a3f", 1.6) + B.apple(516, 418, 8, "#e0604f", false) + B.apple(536, 416, 8, "#f0a248", true) + R(570, 430, 50, 36, "#c9a070", 2.4, 3) + pumpkin(594, 432, 0.4) + G(650, 470, wheatSheaf());
    return o;
  } };
  function wheatSheaf() { let s = ""; for (let i = -3; i <= 3; i++) s += L(`M${i * 2},0 Q${i * 4},-24 ${i * 7},-46`, "#c99a3a", 2) + El(i * 7, -50, 3, 7, "#f0c95e", 1.2, i * 8); return s + R(-10, -22, 20, 6, "#a8754e", 1.6, 2); }
  // ================================================================ Halloween, round 2 (2026-12-30): twelve more, twenty in all, four Octobers
  const kittenPumpkin = (x, y, s) => G(x, y, A.pumpkin(0, 0, 0.8) + P(`M-14,-34 L-12,-46 L-4,-36Z M14,-34 L12,-46 L4,-36Z`, "#f0a25c", 1.8) + Ci(-6, -20, 2.4, O, 0) + Ci(6, -20, 2.4, O, 0) + El(0, -14, 2, 1.6, O, 0), 0, s);
  const nightSky = (sd, mx, my, mr) => sky(NIGHT) + starry(sd, 56, 230, "#fbefcf", (x, y) => Math.hypot(x - mx, y - my) < mr + 14) + moon(mx, my, mr, "#fbe6a2", "#f2d38a");
  // a lantern on a stick, for the lantern walk
  const stickLantern = (x, y, s, c) => G(x, y, L(`M0,0 V-40 Q0,-48 10,-50`, O, 3.6) + L(`M0,0 V-40 Q0,-48 10,-50`, "#a8754e", 1.8) + B.paperLantern(10, -38, 8, c[0], c[1]), 0, s);
  // ================================================================ Halloween: the costume parade down the high street (Jingles)
  S["hol-halloween-jingles"] = { svg: () => {
    let o = nightSky(101, 600, 70, 30) + bat(110, 60, 0.7) + bat(150, 84, 0.5);
    o += hwHouse(54, 320, 120, 150, 0, { rh: 60, lean: -8, lights: 10, jacks: true }) + hwHouse(170, 320, 96, 120, 2, { rh: 48, wins: [[0, 0.7, 24, 28]], doorX: 0 });
    o += hwHouse(516, 320, 96, 124, 1, { rh: 46, wins: [[0, 0.7, 24, 28]], lean: 6 }) + hwHouse(630, 320, 116, 158, 3, { rh: 58, lights: 10, jacks: true });
    o += hook(218, 210) + hook(468, 206) + bunting([218, 210], [340, 250], [468, 206], 8, ["#f0a25c", "#9b7fd0", "#7fc4a8", "#e86f6a"]);
    o += richGround(320, 201, { f: "#c9b8a0", band: "#d8c8b0", dk: "#bba88e", tufts: 4, tuft: "#8fae6a", tuftLit: "#b0c884", pebbles: 0, leaves: 30 });
    for (let i = 0; i < 9; i++) o += A.stone(30 + i * 76 + (i % 2) * 20, 456 - (i % 3) * 30, 10, 5, "#b5a28e", "#cbbaa4");
    // the parade, marching in from both sides: ghost kittens, a pumpkin kitten, a paper dragon-free drum and flags
    o += ghost(40, 440, 0.9, true) + kittenPumpkin(96, 452, 0.9) + ghost(150, 456, 0.85, true, -6);
    o += G(196, 464, El(0, -20, 24, 8, "#f6e6c8", 2.2) + R(-24, -20, 48, 24, "#e0604f", 2.4) + El(0, 4, 24, 8, "#c94c40", 2.2) + L(`M-22,-16 L-8,2 L8,-16 L22,2`, "#f2c14e", 2) + L(`M-30,-48 L-10,-26 M30,-50 L12,-26`, O, 3) + Ci(-30, -48, 4, "#f6e6c8", 1.4) + Ci(30, -50, 4, "#f6e6c8", 1.4));
    o += ghost(520, 446, 0.9, false, 6) + kittenPumpkin(580, 460, 0.95) + ghost(640, 452, 0.9, true);
    o += G(486, 470, L(`M0,0 V-90`, O, 3.6) + L(`M0,0 V-90`, "#a8754e", 1.8) + P(`M0,-90 L34,-82 L0,-72Z`, "#9b7fd0", 1.8)) + G(674, 470, L(`M0,0 V-96`, O, 3.6) + L(`M0,0 V-96`, "#a8754e", 1.8) + P(`M0,-96 L-32,-88 L0,-80Z`, "#f0a25c", 1.8));
    o += confetti(103, 30, ["#f0a25c", "#9b7fd0", "#7fc4a8"], (x, y) => inZone(x, y) || y < 200);
    return o;
  } };
  // ================================================================ Halloween: the sweet swap on the parlour porch (Pepper)
  S["hol-halloween-pepper"] = { svg: () => {
    let o = sky("#e98f6a") + P(`M-6,240 Q200,226 340,234 Q500,242 690,226 V300 H-6Z`, "#f0a878", 0) + Ci(110, 90, 30, "#fbe2a0", 2.6) + A.cloud(560, 70, 0.5, "#f6c0a0", "#eaa888", "#fbd2b8") + bat(470, 120, 0.6) + bat(620, 150, 0.5);
    o += hill(`M-6,268 Q140,252 300,260 Q460,268 690,250`, "#8a6aa8");
    [[40, 268, 1], [90, 266, 3]].forEach(([x, y, k]) => { o += farHouse(x, y, 1.1, HW_HOUSES[k][0], HW_HOUSES[k][2]); });
    // the parlour, right: a big porch with string lights, a round attic window, shutters
    o += cottage(584, 336, 200, 150, { wall: "#c9e0b0", wallD: "#b0c896", roof: "#c94c40", tile: "#a83c32", trim: "#a83c32", rh: 76, lean: 10, shut: "#9b7fd0", shutD: "#7e62b8", curt: "#f0a25c", box: true, lit: LIT, wins: [[-0.3, 0.6, 40, 44], [0.32, 0.6, 34, 44]], dw: 44, dh: 90, porch: true, lights: 13, jacks: true });
    o += richGround(336, 211, { f: "#6f9a56", band: "#82ac62", dk: "#5d8848", pumps: 3, shrooms: 2 });
    o += A.fence(-6, 200, 372, 36);
    // the swap table: sweets sorted in heaps, jars, a pail at each end, a sign drawn with a toffee and a peppermint
    o += table(110, 400, 180, "#9b7fd0", "#7e62b8");
    [[40, "#e5534b"], [74, "#f2c14e"], [108, "#7fc4a8"], [142, "#f0a25c"], [176, "#e86f6a"]].forEach(([x, c], i) => { for (let j = 0; j < 4; j++) o += sweet(x - 8 + (j % 2) * 14, 394 - Math.floor(j / 2) * 8, 0.55, c, j * 30 - 20); });
    o += R(186, 360, 18, 28, "#e6eef2", 1.8, 4) + Ci(192, 376, 3, "#e5534b", 1) + Ci(198, 370, 3, "#f2c14e", 1) + R(16, 364, 18, 28, "#e6eef2", 1.8, 4) + Ci(22, 380, 3, "#7fc4a8", 1) + Ci(28, 372, 3, "#9b7fd0", 1);
    o += pail(40, 474, 0.7) + pail(190, 470, 0.6) + jack(130, 474, 0.6, true, ...BUTTER) + jack(480, 470, 0.7) + A.scatter(8, 213, 440, 680, 430, 476, (x, y, k) => sweet(x, y, 0.6, ["#9b7fd0", "#7fc4a8", "#e5534b"][k % 3], k * 40), false);
    return o;
  } };
  // ================================================================ Halloween: the lantern walk along the bamboo path (Leelee)
  S["hol-halloween-leelee"] = { svg: () => {
    let o = nightSky(111, 560, 80, 34) + bat(470, 140, 0.5);
    o += hill(`M-6,250 Q140,232 300,242 Q460,252 690,232`, HILL1);
    // her teahouse cottage on the left, a green tiled roof with curled-up eaves
    o += cottage(96, 318, 150, 110, { wall: "#f6e8cf", wallD: "#e6d2b0", roof: "#5f8f8a", tile: "#4a7a75", trim: "#c94c40", rh: 46, shut: "#c94c40", shutD: "#a83c32", curt: "#f0a25c", box: true, lit: LIT, wins: [[-0.3, 0.6, 28, 32], [0.3, 0.6, 28, 32]], dw: 32, dh: 66, chimX: -40 });
    o += L(`M10,226 Q2,226 -2,216 M182,226 Q190,226 194,216`, O, 4) + L(`M10,226 Q2,226 -2,216 M182,226 Q190,226 194,216`, "#4a7a75", 2);
    const r = rnd(113);
    for (let i = 0; i < 14; i++) { const x = i < 7 ? 470 + i * 30 + r() * 8 : 196 + (i - 7) * 8, lean = (r() - 0.5) * 10; if (i >= 7) continue; const top = 110 + r() * 50; o += B.stalk(n1(x), 330, n1(x + lean), n1(top), 8, "#6f9e5a", 6, "#8fbf6a") + A.leaf(n1(x + lean), n1(top + 4), -50, 22, 5, "#7fae5e", "#5b8a48", 1.4) + A.leaf(n1(x + lean), n1(top + 12), 50, 20, 5, "#94bf7c", "#5b8a48", 1.4) + A.leaf(n1(x + lean), n1(top + 60), -60, 18, 4, "#7fae5e", "#5b8a48", 1.3) + A.tuft(n1(x), 334, 0.8); }
    // the path, posts with paper lanterns between them
    o += richGround(330, 115, { f: "#5b9358", band: "#6fa964", shrooms: 2, leaves: 22 });
    o += P(`M300,330 Q340,328 380,330 Q430,410 500,490 H180 Q250,410 300,330Z`, "#d9c2a0", 2.2);
    for (let i = 0; i < 5; i++) o += El(340 + (i % 2 ? 24 : -20), 350 + i * 28, 14 + i * 4, 4 + i, "#c4ab8c", 1.6);
    const LC = [["#e0604f", "#c94c40"], ["#f0a248", "#d88a36"], ["#9b7fd0", "#7e62b8"]];
    o += R(470, 230, 7, 110, "#8a5e40", 2) + R(626, 236, 7, 110, "#8a5e40", 2);
    o += lanternLine([474, 232], [552, 262], [630, 238], 4, 11, LC);
    // the walkers' lanterns, lined up and waiting; jacks along the edge
    [[520, 470, 0], [560, 474, 1], [600, 468, 2], [640, 472, 0]].forEach(([x, y, k]) => { o += stickLantern(x, y, 1, LC[k]); });
    o += jack(60, 404, 0.6) + jack(150, 448, 0.7, true, ...BUTTER) + jack(470, 410, 0.55) + jack(40, 470, 0.5);
    o += HP("steamer", 150, 400, 50) + HP("tea-bowl", 196, 398, 26, 0);
    return o;
  } };
  // ================================================================ Halloween: bobbing for apples at the lagoon (Capy)
  S["hol-halloween-capy"] = { svg: () => {
    let o = nightSky(121, 110, 84, 36) + bat(580, 70, 0.6);
    o += hill(`M-6,236 Q140,222 300,230 Q460,238 690,222`, HILL1);
    [[500, 236, 0], [546, 234, 2], [600, 236, 1]].forEach(([x, y, k]) => { o += farHouse(x, y, 1.2, HW_HOUSES[k][0], HW_HOUSES[k][2]); });
    o += palmT(40, 262, 140, 1) + palmT(652, 258, 132, -1);
    o += hook(52, 142) + hook(642, 142) + bulbs([52, 142], [200, 210], [342, 186], 10) + bulbs([342, 186], [480, 210], [642, 142], 10) + R(338, 184, 8, 60, "#b88a5a", 2);
    // the lagoon, apples bobbing in it, a jack on a lily pad
    o += P(`M-6,250 Q170,240 340,246 Q510,252 690,242 V396 H-6Z`, "#4f7fa8", 2.4);
    for (let i = 0; i < 9; i++) o += L(`M${30 + i * 74},${276 + (i % 3) * 30} q10,-5 20,0 t20,0`, "#7fa8c8", 2.2);
    [[120, 300], [180, 336], [520, 320], [600, 350], [470, 290]].forEach(([x, y], i) => { o += El(x, y + 4, 14, 4, "#7fa8c8", 1.4) + B.apple(x, y, 9, i % 2 ? "#e0604f" : "#8fc47a", i % 3 === 0); });
    o += P(`M70,360 a24,9 0 1 0 48,0 a24,9 0 1 0 -48,0Z`, "#7fae5e", 2) + jack(94, 362, 0.4);
    // the sandy shore: the big tub of water and apples, towels, a crab with a sweet
    o += P(`M-6,396 Q170,382 340,390 Q510,398 690,382 V490 H-6Z`, "#e6cc98", 2.4) + band(396, "#eed8aa");
    o += richGround(396, 123, { noFill: true, patches: 0, tufts: 4, leaves: 12, pebbles: 5, tuft: "#8fbf6a", tuftLit: "#b4d69c" });
    o += hwHouse(626, 400, 92, 74, 1, { rh: 40, lean: -6, lights: 7, wins: [[0, 0.62, 22, 24]], doorX: 0.28, dw: 20, dh: 40, chim: false }) + jack(560, 404, 0.34);
    o += G(540, 456, P(`M-60,-40 L-52,8 Q0,18 52,8 L60,-40Z`, "#a8754e", 2.6) + L(`M-58,-24 Q0,-14 58,-24 M-55,-6 Q0,4 55,-6`, "#8a5e40", 3) + El(0, -40, 60, 12, "#7fc4d8", 2.4) + B.apple(-26, -42, 9, "#e0604f", true) + B.apple(4, -40, 9, "#8fc47a", false) + B.apple(30, -44, 9, "#e0604f", false) + El(-8, -38, 12, 2, "#b4e0ea", 0));
    o += P(`M60,470 L84,432 L196,436 L190,474Z`, "#9b7fd0", 2.4) + L(`M70,452 L192,456`, "#b8a0e0", 2.4) + jack(130, 444, 0.5, true, ...BUTTER) + pail(466, 474, 0.6);
    o += G(650, 466, El(0, 0, 14, 9, "#e0604f", 2) + L(`M-12,-2 Q-22,-12 -16,-18 M12,-2 Q22,-12 16,-18`, O, 2) + Ci(-16, -18, 4, "#e0604f", 1.4) + Ci(16, -18, 4, "#e0604f", 1.4) + Ci(-4, -8, 2, O, 0) + Ci(4, -8, 2, O, 0) + sweet(22, -22, 0.5, "#7fc4a8", 20));
    return o;
  } };
  // ================================================================ Halloween: the sweet shop's haunted-house window, marshmallow ghosts (Pudding)
  S["hol-halloween-snowball"] = { svg: () => {
    let o = nightSky(131, 600, 74, 30) + bat(520, 120, 0.6);
    o += hwHouse(540, 336, 96, 120, 1, { rh: 48, lights: 8 }) + hwHouse(646, 336, 84, 150, 3, { rh: 42, wins: [[0, 0.72]], lean: 8 });
    // the shop front: plum-tiled cornice, a big window holding a little chocolate haunted house
    o += chimney(130, 80, 116, "#9a6a5a", "#7f5448") + R(-6, 118, 230, 238, "#f3d2b0", 2.6) + F(`M200,120 H222 V354 H200Z`, "#e6bf98") + bandRoof(-6, 224, 96, 122, "#6a4a8a", "#553a72", 1);
    o += R(12, 150, 140, 130, LIT, 2.6, 4);
    o += G(82, 270, R(-44, -60, 88, 60, "#8a5a3a", 2.2) + gable(-52, 52, -58, -2, -100, "#5a3a26", "#74482d", 2, "#74482d") + R(16, -108, 16, 30, "#8a5a3a", 2) + R(-34, -46, 18, 18, "#f6c66a", 1.8) + R(14, -46, 18, 18, "#f6c66a", 1.8) + P(`M-8,0 V-22 Q0,-32 8,-22 V0Z`, "#5a3a26", 1.8) +
      ghost(-26, -38, 0.3) + ghost(22, -38, 0.3) + L(`M-50,-60 L-2,-98 L50,-60`, CREAM, 4) + El(0, 2, 56, 6, "#c9a57a", 2) + G(24, -112, Ci(0, 0, 7, "#5a3a26", 1.6) + P(`M-6,-4 L-6,-12 L-1,-6Z M6,-4 L6,-12 L1,-6Z`, "#5a3a26", 1.4) + Ci(-2.4, -1, 1.4, LIT, 0) + Ci(2.4, -1, 1.4, LIT, 0) + L(`M6,4 q8,2 6,10`, "#5a3a26", 2.2)));
    o += ghost(34, 268, 0.36) + ghost(132, 268, 0.36, false, 8) + R(6, 280, 152, 8, "#f6e6c8", 2, 2) + R(10, 288, 144, 12, "#6a4a8a", 2, 2);
    for (let i = 0; i < 7; i++) o += A.pumpkin(20 + i * 20, 294, 0.13 + (i % 2) * 0.03, ...(i % 2 ? BUTTER : []));
    o += R(-6, 332, 230, 24, "#c9a088", 2.2) + L(`M20,332 v24 M60,344 v12 M100,332 v24 M140,344 v12 M180,332 v24 M-6,344 H224`, "#a8806a", 1.3);
    o += door(188, 354, 46, 110, "#6a4a8a", "#553a72", { wreath: true }) + steps(188, 362, 46);
    o += hook(224, 134) + hook(492, 214) + bunting([224, 134], [360, 200], [492, 214], 8, ["#f0a25c", "#9b7fd0", "#7fc4a8"]);
    o += richGround(356, 133, { f: "#cdbba0", band: "#dbcab0", dk: "#c0ac8e", tufts: 5, tuft: "#9ab06a", tuftLit: "#b8c884", pebbles: 0, leaves: 28 });
    // a tray of marshmallow ghosts and pumpkin fudge on a little stand outside
    o += table(110, 410, 150, "#f6e6c8", "#ead0a6") + [50, 80, 110].map((x) => ghost(x, 396, 0.32)).join("") + [146, 172].map((x) => R(x - 10, 390, 20, 14, "#f0a25c", 1.8, 2) + L(`M${x - 10},397 H${x + 10}`, "#de8a46", 1.4)).join("");
    o += jack(480, 470, 0.7) + jack(650, 472, 0.75, true, ...BUTTER) + pail(560, 474, 0.65) + jack(40, 474, 0.6, true, ...BUTTER);
    return o;
  } };
  // ================================================================ Halloween: the moonlit hayride up the trail (Blueberry)
  S["hol-halloween-blueberry"] = { svg: () => {
    let o = sky("#3f3a86") + starry(141, 60, 240, "#fbefcf", (x, y) => Math.hypot(x - 560, y - 110) < 70) + moon(560, 110, 58, "#f8c070", "#eea85a");
    o += hill(`M-6,240 Q140,214 300,232 Q460,250 690,218`, HILL1) + hill(`M-6,286 Q160,262 340,276 Q520,290 690,262`, HILL2);
    [[60, 284, 0], [110, 282, 2], [640, 266, 1]].forEach(([x, y, k]) => { o += farHouse(x, y, 1.2, HW_HOUSES[k][0], HW_HOUSES[k][2]); });
    o += richGround(318, 143, { f: "#5b9358", band: "#6fa964", pumps: 3, shrooms: 2, leaves: 22 });
    // the trail winding up the hill, fence posts with a lantern on each
    o += P(`M-6,400 Q120,380 240,372 Q340,366 440,368 Q560,372 690,340 V370 Q560,404 440,398 Q340,396 240,402 Q120,410 -6,432Z`, "#d9c2a0", 2.2);
    [[20, 380], [110, 362], [196, 354], [480, 352], [570, 340], [660, 322]].forEach(([x, y], i) => { o += R(x - 4, y - 46, 8, 46, "#8a5e40", 2) + L(`M${x},${y - 46} h12 v6`, O, 2) + B.paperLantern(x + 12, y - 30, 7, i % 2 ? "#f0a25c" : "#9b7fd0", i % 2 ? "#d88a36" : "#7e62b8"); });
    // the hay wagon waiting at the trail head: bales, pumpkins, a lantern on a pole, a blanket
    o += G(560, 452, R(-96, -40, 192, 30, "#c9a070", 2.6, 4) + L(`M-60,-40 v30 M-20,-40 v30 M20,-40 v30 M60,-40 v30`, "#a8804f", 1.6) + Ci(-62, 0, 20, "#8a5e40", 2.4) + Ci(62, 0, 20, "#8a5e40", 2.4) + Ci(-62, 0, 6, "#c9a050", 1.4) + Ci(62, 0, 6, "#c9a050", 1.4) + L(`M-62,-14 V14 M-76,0 H-48 M62,-14 V14 M48,0 H76`, "#6f4a32", 1.6) + L(`M-96,-24 L-140,-8`, O, 5) + L(`M-96,-24 L-140,-8`, "#a8754e", 2.4));
    o += B.hayBale(486, 372, 72, 40) + B.hayBale(560, 376, 72, 36) + B.hayBale(520, 342, 70, 34) + P(`M580,380 L640,376 L644,410 L586,412Z`, "#e0604f", 2.2) + jack(616, 380, 0.5) + pumpkin(500, 346, 0.4, true);
    o += G(648, 410, L(`M0,0 V-110 h14 v6`, O, 3.6) + L(`M0,0 V-110`, "#a8754e", 1.8) + B.paperLantern(14, -94, 8, "#f2c14e", "#d8a43a"));
    o += jack(60, 470, 0.7) + jack(150, 476, 0.55, true, ...BUTTER) + B.hayBale(70, 420, 70, 34);
    return o;
  } };
  // ================================================================ Halloween: the tea shop's teapots in knitted pumpkin cosies (Rosie)
  const cosyPot = (x, y, s, c) => G(x, y, P(`M18,-14 Q32,-20 30,-34 L24,-30 Q24,-20 16,-20Z`, CREAM, 1.8) + P(`M-24,-4 Q-30,-28 -14,-40 Q0,-48 14,-40 Q30,-28 24,-4 Q0,4 -24,-4Z`, c[0], 2.2) + L(`M-12,-40 Q-16,-20 -12,-2 M0,-44 V0 M12,-40 Q16,-20 12,-2`, c[1], 1.6) + P(`M-2,-44 Q-2,-52 4,-54 L6,-48Z`, "#7c9a4e", 1.6), 0, s);
  S["hol-halloween-rosie"] = { svg: () => {
    let o = sky("#f2dcc8");
    o += R(-6, 280, 692, 60, "#e6c4a4", 2.2);
    for (let i = 0; i < 6; i++) o += R(10 + i * 114, 290, 96, 40, "#ecd0b4", 1.6, 3);
    o += R(-6, 274, 692, 8, "#c9a07a", 2);
    // the shop window: dusk, the lane's lit cottages, a moon
    o += R(470, 96, 170, 150, "#5a4a9a", 2.8, 6) + moon(600, 136, 18, "#fbe6a2", "#f2d38a");
    [[492, 242, 0], [530, 236, 2], [576, 242, 1], [616, 238, 3]].forEach(([x, y, k]) => { o += farHouse(x, y, 1.25, HW_HOUSES[k][0], HW_HOUSES[k][2]) + Ci(x + 18, y - 3, 3, "#f0a25c", 1); });
    o += L(`M555,98 V244 M472,170 H638`, O, 7) + L(`M555,98 V244 M472,170 H638`, "#c9a57a", 4) + R(462, 242, 186, 12, "#c9a57a", 2.4, 3) + jack(500, 244, 0.42) + jack(612, 244, 0.38, true, ...BUTTER);
    // shelves of teapots wearing their pumpkin cosies, left
    o += R(14, 118, 190, 8, "#a8754e", 2.2, 2) + R(14, 196, 190, 8, "#a8754e", 2.2, 2) + L(`M24,126 l8,10 M194,126 l-8,10 M24,204 l8,10 M194,204 l-8,10`, O, 2.2);
    const CO = [["#f0a25c", "#de8a46"], ["#9b7fd0", "#7e62b8"], ["#7fc4a8", "#5fa88a"], ["#f2c14e", "#d8a43a"]];
    [[44, 118], [100, 118], [160, 118], [44, 196], [100, 196], [160, 196]].forEach(([x, y], i) => { o += cosyPot(x, y, 0.9, CO[i % 4]); });
    // the counter with its cake stand of ghost meringues
    o += P(`M-6,340 H686 V490 H-6Z`, "#c99a6e", 2.4);
    for (let i = 0; i < 4; i++) o += L(`M-6,${364 + i * 30} H686`, "#b5845a", 1.8);
    o += R(-6, 330, 692, 12, "#e2c49a", 2.2);
    o += R(470, 330, 210, 110, "#a8754e", 2.6, 4) + R(462, 322, 226, 14, "#c98a5a", 2.4, 3) + R(486, 352, 80, 70, "#9a6a48", 2, 3) + R(580, 352, 80, 70, "#9a6a48", 2, 3) + Ci(560, 388, 3, "#f2c14e", 1.2) + Ci(586, 388, 3, "#f2c14e", 1.2);
    o += HP("cake-stand", 520, 322, 70, 0) + ghost(508, 292, 0.32) + ghost(532, 292, 0.32, false, 8) + ghost(520, 276, 0.3) + cosyPot(600, 322, 0.9, CO[0]) + HP("teacup", 646, 322, 30, 0) + HP("teacup", 668, 322, 26, 0);
    o += El(110, 440, 120, 22, "#9b7fd0", 2.4) + El(110, 440, 96, 16, "#f0a25c", 0) + El(110, 440, 70, 10, "#7fc4a8", 0) + jack(60, 440, 0.5) + jack(160, 444, 0.4, true, ...BUTTER) + pail(640, 476, 0.6) + G(560, 470, El(0, 0, 30, 7, "#9b7fd0", 2.2) + P(`M-16,-2 L4,-52 L16,-2Z`, "#9b7fd0", 2.2) + R(-17, -10, 34, 7, "#f2c14e", 1.8, 2) + Ci(2, -26, 2.6, "#f2c14e", 0), -6) + G(470, 470, P(`M-26,-16 Q-24,6 0,8 Q24,6 26,-16Z`, "#7fc4a8", 2.2) + sweet(-10, -18, 0.55, "#e5534b", -20) + sweet(8, -20, 0.55, "#f2c14e", 30) + sweet(-2, -26, 0.55, "#9b7fd0", 5));
    return o;
  } };
  // ================================================================ Halloween: forty pumpkins, forty winners, in the square (Lion)
  const rosette = (x, y, c) => G(x, y, [0, 1, 2, 3, 4, 5, 6, 7].map((i) => G(0, 0, P(`M-3,-4 Q0,-12 3,-4Z`, c, 1), i * 45)).join("") + Ci(0, 0, 4.4, "#f2c14e", 1.2) + P(`M-3,3 L-6,14 L-1,11Z M3,3 L6,14 L1,11Z`, c, 1.1));
  S["hol-halloween-lion"] = { svg: () => {
    let o = sky("#e98f6a") + P(`M-6,226 Q200,212 340,220 Q500,228 690,212 V290 H-6Z`, "#f0a878", 0) + Ci(600, 84, 30, "#fbe2a0", 2.6) + A.cloud(110, 60, 0.5, "#f6c0a0", "#eaa888", "#fbd2b8") + bat(520, 130, 0.6);
    o += hwHouse(50, 300, 110, 130, 2, { rh: 54, lean: -6, lights: 9 }) + hwHouse(160, 300, 96, 104, 0, { rh: 46, wins: [[0, 0.7, 24, 28]] }) + hwHouse(530, 300, 96, 110, 3, { rh: 46 }) + hwHouse(640, 300, 106, 138, 1, { rh: 52, lean: 8, lights: 9 });
    o += richGround(300, 151, { f: "#d9c09a", band: "#e6d0ae", dk: "#ccb088", tufts: 4, tuft: "#9ab06a", tuftLit: "#b8c884", pebbles: 0, leaves: 30 });
    // two long trestle tables of carved pumpkins, every one with a rosette
    o += table(110, 384, 200, "#9b7fd0", "#7e62b8") + table(574, 384, 200, "#7fc4a8", "#5fa88a");
    const RC = ["#e0604f", "#7fb0d8", "#8fc47a", "#f2c14e"];
    [[30, 0.42], [70, 0.36], [110, 0.44], [150, 0.34], [190, 0.4]].forEach(([x, s], i) => { o += jack(x, 384, s, true, ...(i % 2 ? BUTTER : [])) + rosette(x + 14, 374, RC[i % 4]); });
    [[494, 0.4], [534, 0.36], [574, 0.44], [614, 0.34], [654, 0.4]].forEach(([x, s], i) => { o += jack(x, 384, s, true, ...(i % 2 ? [] : BUTTER)) + rosette(x + 14, 374, RC[(i + 1) % 4]); });
    // Lion's own, crowned, on a stand of its own (not in the contest), and the judge's notebook
    o += R(150, 432, 60, 40, "#c9a070", 2.4, 3) + jack(180, 432, 0.6) + P(`M164,410 L166,398 L173,404 L180,394 L187,404 L194,398 L196,410Z`, "#f2c14e", 1.8);
    o += jack(500, 474, 0.7) + jack(640, 470, 0.8, true, ...BUTTER) + jack(40, 474, 0.6) + HP("leaf-pile", 100, 476, 54);
    return o;
  } };
  // ================================================================ Halloween: lanterns all through the oak by her door (Hazel)
  S["hol-halloween-hazel"] = { svg: () => {
    let o = nightSky(161, 600, 76, 30) + bat(500, 60, 0.6);
    o += hill(`M-6,262 Q140,244 300,254 Q460,264 690,244`, HILL1);
    [[470, 262, 1], [520, 260, 3], [660, 256, 0]].forEach(([x, y, k]) => { o += farHouse(x, y, 1.1, HW_HOUSES[k][0], HW_HOUSES[k][2]); });
    // the great oak, left: her round door in the trunk, two little lit windows, a balcony, lanterns on every branch
    const limb = (d, w = 12) => L(d, O, w + 3) + L(d, "#8a5e40", w);
    o += limb(`M120,150 Q180,120 236,110`, 12) + limb(`M90,170 Q40,130 -6,120`, 12) + limb(`M110,110 Q120,70 160,40`, 9);
    o += P(`M40,340 Q60,300 66,220 Q60,150 90,100 L140,100 Q170,150 164,220 Q170,300 196,340Z`, "#9a6a48", 2.8) + L(`M80,300 Q76,250 84,200 M150,290 Q156,240 146,190`, "#7a5034", 2);
    o += A.crown(100, 80, 90, 50, ["#c8693a", "#e0874a", "#eea062", "#f2c14e"], 163, 1.2) + A.crown(220, 104, 40, 26, ["#c8693a", "#e0874a", "#eea062", "#f2c14e"], 165, 1.2);
    o += P(`M96,340 V290 Q115,266 134,290 V340Z`, "#5f8f8a", 2.4) + Ci(127, 314, 3, "#f2c14e", 1.2) + Ci(115, 286, 6, LIT, 1.6);
    o += Ci(86, 220, 12, LIT, 2.2) + L(`M74,220 H98 M86,208 V232`, O, 1.4) + Ci(150, 170, 10, LIT, 2.2) + L(`M140,170 H160 M150,160 V180`, O, 1.4);
    o += R(60, 236, 56, 8, "#c9a070", 2, 2) + L(`M64,236 v-14 M76,236 v-14 M88,236 v-14 M100,236 v-14 M112,236 v-14 M62,222 H114`, O, 1.6);
    [[30, 132], [200, 120], [236, 116], [152, 52], [60, 150]].forEach(([x, y], i) => { o += L(`M${x},${y} v10`, O, 1.4) + B.paperLantern(x, y + 22, 7, ["#f0a25c", "#9b7fd0", "#f2c14e", "#e86f6a", "#7fc4a8"][i], ["#d88a36", "#7e62b8", "#d8a43a", "#c94c40", "#5fa88a"][i]); });
    o += steps(115, 348, 38) + jack(72, 350, 0.4) + jack(160, 352, 0.36, true, ...BUTTER);
    o += richGround(340, 167, { f: "#5b9358", band: "#6fa964", shrooms: 5, leaves: 34, pumps: 2 });
    // the forgotten hollow: a basket of acorns left out for trick-or-treaters anyway, and a fence
    o += hwHouse(600, 372, 130, 100, 2, { rh: 50, lean: 8, lights: 9, jacks: true, wins: [[-0.3, 0.58, 24, 28], [0.3, 0.58, 24, 28]] }) + A.fence(470, 690, 396, 38) + G(560, 460, P(`M-30,-20 Q-30,0 0,0 Q30,0 30,-20Z`, "#c9a070", 2.2) + [-16, -6, 4, 14].map((x) => acornAt(x, -24, 1)).join("")) + jack(640, 474, 0.75) + jack(500, 476, 0.55, true, ...BUTTER);
    o += toadstool(30, 470, 1.1) + toadstool(200, 474, 0.9, "#9b7fd0");
    return o;
  } };
  // ================================================================ Halloween: the pumpkin boat race across the pond (Pickle)
  const pumpkinBoat = (x, y, s, flag, lit) => G(x, y, L(`M0,-30 V-72`, O, 3.4) + L(`M0,-30 V-72`, "#a8754e", 1.6) + P(`M0,-72 L26,-64 L0,-56Z`, flag, 1.8) + P(`M-40,-26 Q-46,6 0,8 Q46,6 40,-26 Q0,-16 -40,-26Z`, lit ? "#f6c66a" : "#f0a25c", 2.4) + L(`M-20,-20 Q-22,-6 -18,6 M0,-18 V8 M20,-20 Q22,-6 18,6`, lit ? "#e2a848" : "#de8a46", 1.6) + El(0, -24, 34, 6, "#c96a26", 1.8) + P(`M-14,-10 Q-10,-18 -6,-10Z M6,-10 Q10,-18 14,-10Z`, LIT, 1.3) + P(`M-12,-2 Q0,6 12,-2 Q0,2 -12,-2Z`, LIT, 1.3), 0, s);
  S["hol-halloween-gator"] = { svg: () => {
    let o = sky("#e9a27a") + P(`M-6,226 Q200,212 340,220 Q500,228 690,212 V290 H-6Z`, "#f0b48a", 0) + Ci(560, 90, 32, "#fbe2a0", 2.6) + A.cloud(120, 64, 0.55, "#f6c8a4", "#eab48e", "#fbd8b8") + bat(620, 150, 0.6);
    o += hill(`M-6,240 Q140,226 300,234 Q460,242 690,226`, "#8a6aa8");
    o += hwHouse(96, 262, 110, 70, 2, { rh: 42, lean: -6, lights: 8, wins: [[-0.28, 0.6, 18, 20], [0.28, 0.6, 18, 20]], dw: 18, dh: 30 }) + hwHouse(620, 258, 64, 46, 1, { rh: 30, wins: [[0, 0.62, 14, 15]], shut: false, box: false, attic: false, chim: false, dw: 12, dh: 20 });
    // the pond; the finish line strung between two posts, the three pumpkin boats racing
    o += P(`M-6,256 Q170,246 340,252 Q510,258 690,248 V392 H-6Z`, "#7fb0c8", 2.4);
    for (let i = 0; i < 8; i++) o += L(`M${30 + i * 84},${280 + (i % 3) * 30} q10,-5 20,0 t20,0`, "#a8cce0", 2.2);
    o += R(600, 236, 8, 120, "#8a5e40", 2) + R(664, 232, 8, 124, "#8a5e40", 2) + hook(604, 240) + hook(668, 236) + bunting([604, 240], [636, 256], [668, 236], 4, ["#e0604f", "#f2c14e", "#7fb0d8", "#8fc47a"], 9);
    o += pumpkinBoat(520, 316, 0.9, "#7fb0d8", false) + pumpkinBoat(150, 350, 1.05, "#8fc47a", true) + pumpkinBoat(80, 296, 0.7, "#e86f6a", false);
    o += L(`M488,320 q-14,-2 -26,4 M110,356 q-16,-2 -30,4`, "#a8cce0", 2.4) + Ci(470, 360, 6, "#e0604f", 1.6) + Ci(240, 300, 6, "#e0604f", 1.6) + Ci(420, 290, 6, "#e0604f", 1.6);
    [[300, 370], [620, 372]].forEach(([x, y]) => { o += P(`M${x - 16},${y} a16,7 0 1 0 32,0 a16,7 0 1 0 -32,0Z`, "#7fae5e", 2) + jack(x, y + 2, 0.3); });
    // the bank: reeds, his notebook of steering plans, a crate of spare pumpkins
    o += P(`M-6,392 Q170,378 340,386 Q510,394 690,380 V490 H-6Z`, "#6f9a56", 2.4) + band(392, "#82ac62");
    o += richGround(392, 171, { noFill: true, patches: 3, dk: "#5d8848", leaves: 22, shrooms: 2 });
    for (let i = 0; i < 6; i++) { const x = 500 + i * 26 + (i % 2) * 8; o += L(`M${x},${396} Q${x - 4},${350} ${x + 2},${322 - (i % 3) * 14}`, "#6f9a52", 3.4) + El(x + 2, 332 - (i % 3) * 14, 4, 12, "#a8754e", 1.6); }
    o += G(110, 462, R(-26, -20, 52, 36, "#f6ead4", 2.2, 3) + L(`M-16,-10 H16 M-16,-3 H16`, "#c9a57a", 1.6) + L(`M-14,6 Q0,-4 14,6`, "#7fb0d8", 2) + P(`M10,4 l6,2 -6,3Z`, "#7fb0d8", 1), -8);
    o += R(560, 430, 70, 40, "#b9874f", 2.4, 3) + L(`M560,450 H630`, "#9a6a3f", 1.6) + pumpkin(578, 432, 0.4) + pumpkin(612, 432, 0.36, true) + jack(40, 474, 0.6) + jack(200, 476, 0.55, true, ...BUTTER);
    return o;
  } };
  // ================================================================ Halloween: costumes delivered, the post office's pumpkins on every step (Camel)
  S["hol-halloween-camel"] = { svg: () => {
    let o = sky("#e9a27a") + Ci(110, 90, 30, "#fbe2a0", 2.6) + A.cloud(560, 60, 0.55, "#f6c8a4", "#eab48e", "#fbd8b8") + bat(480, 120, 0.6) + bat(520, 146, 0.5);
    o += hill(`M-6,256 Q140,240 300,250 Q460,260 690,240`, "#8a6aa8");
    // the post office, right: a tiled roof, the envelope sign, shutters, steps with a pumpkin on every one
    o += cottage(584, 336, 196, 150, { wall: "#f6dcb6", wallD: "#ead0a2", roof: "#5f8fb8", tile: "#4a7398", trim: "#4a7398", rh: 70, lean: -6, shut: "#e0604f", shutD: "#c94c40", curt: "#f2c14e", box: true, lit: LIT, wins: [[-0.3, 0.6, 38, 42], [0.3, 0.6, 38, 42]], dw: 46, dh: 92, lights: 12 });
    o += G(584, 214, R(-26, -16, 52, 32, "#fdf3e2", 2.2, 3) + L(`M-26,-14 L0,4 L26,-14`, O, 1.8) + Ci(0, 4, 5, "#e0604f", 1.4));
    o += richGround(336, 181, { f: "#6f9a56", band: "#82ac62", dk: "#5d8848", pumps: 2, leaves: 26, shrooms: 2 });
    o += A.fence(-6, 214, 372, 36) + jack(30, 340, 0.3) + jack(118, 340, 0.3, true, ...BUTTER) + jack(196, 340, 0.3) + B.lamp(226, 380, 120, LIT, "#5a4a7a", false) + bat(300, 170, 0.5);
    o += pumpkin(546, 352, 0.3) + pumpkin(622, 354, 0.3, true) + pumpkin(552, 342, 0.22, true) + pumpkin(616, 344, 0.22) + G(470, 392, R(-14, -40, 28, 40, "#e0604f", 2.2, 6) + R(-16, -44, 32, 8, "#c94c40", 2, 3) + R(-6, -30, 12, 4, O, 0));
    // the cart of costume parcels with orange ribbon: a cape spilling out, cardboard wings on top, a box of face paint
    o += G(120, 440, R(-90, -50, 180, 50, "#c9a070", 2.6, 4) + L(`M-46,-50 v50 M0,-50 v50 M46,-50 v50`, "#a8804f", 1.4) + Ci(-60, 6, 16, "#8a5e40", 2.4) + Ci(60, 6, 16, "#8a5e40", 2.4) + Ci(-60, 6, 5, "#c9a050", 0) + Ci(60, 6, 5, "#c9a050", 0));
    const parcel = (x, y, w, h, c) => R(x - w / 2, y - h, w, h, c, 2.2, 2) + L(`M${x},${y - h} V${y} M${x - w / 2},${y - h / 2} H${x + w / 2}`, "#f0a25c", 3) + P(`M${x},${y - h} q-8,-9 -11,-2 q2,5 11,2 q8,-9 11,-2 q-2,5 -11,2Z`, "#f0a25c", 1.4);
    o += parcel(60, 390, 50, 40, "#d9b07e") + parcel(116, 390, 46, 48, "#9b7fd0") + parcel(170, 390, 44, 34, "#7fc4a8") + parcel(90, 342, 40, 30, "#f6dcb6");
    o += P(`M150,388 Q186,384 196,396 L204,440 Q180,452 160,444 Q170,420 150,400Z`, "#e0604f", 2.2) + L(`M168,404 Q176,424 172,442`, "#c94c40", 1.6) + Ci(158, 392, 4, "#f2c14e", 1.4);
    o += G(40, 470, R(-18, -14, 36, 14, "#fdf3e2", 2, 2) + Ci(-10, -7, 3.4, "#e0604f", 0) + Ci(0, -7, 3.4, "#7fb0d8", 0) + Ci(10, -7, 3.4, "#f2c14e", 0)) + jack(480, 474, 0.7) + jack(660, 472, 0.6, true, ...BUTTER) + pail(220, 476, 0.55);
    return o;
  } };
  // ================================================================ Halloween: the 6:30 lantern special, a jack on the engine's lamp (Baba)
  const carriage = (x, y, s, c) => G(x, y, R(-62, -56, 124, 50, c[0], 2.6, 6) + R(-66, -62, 132, 10, c[1], 2.4, 4) + [-40, -8, 24].map((wx) => R(wx - 12, -48, 24, 22, LIT, 2, 2) + jack(wx, -26, 0.2)).join("") + L(`M-60,-18 H60`, c[1], 2) + Ci(-38, 0, 11, "#4a4a5a", 2.2) + Ci(38, 0, 11, "#4a4a5a", 2.2) + Ci(-38, 0, 4, "#c9a050", 0) + Ci(38, 0, 4, "#c9a050", 0), 0, s);
  S["hol-halloween-baba"] = { svg: () => {
    let o = nightSky(181, 110, 76, 32) + bat(470, 70, 0.6) + bat(520, 96, 0.45);
    o += hill(`M-6,250 Q140,232 300,242 Q460,252 690,232`, HILL1);
    [[470, 250, 1], [520, 248, 3], [640, 244, 0]].forEach(([x, y, k]) => { o += farHouse(x, y, 1.1, HW_HOUSES[k][0], HW_HOUSES[k][2]); });
    // the station: tiled roof, clock, canopy on posts, pennants between the posts
    o += cottage(560, 300, 160, 104, { wall: "#e9cfa4", wallD: "#d6b588", roof: "#6a4a8a", tile: "#553a72", trim: "#553a72", rh: 52, shut: "#e0874a", shutD: "#c8693a", curt: "#9b7fd0", box: true, lit: LIT, wins: [[-0.3, 0.6, 26, 30], [0.3, 0.6, 26, 30]], dw: 32, dh: 62, lights: 10 });
    o += Ci(560, 190, 12, CREAM, 2.2) + L(`M560,190 V182 M560,190 L566,194`, O, 1.6);
    o += R(-6, 300, 692, 18, "#b5a8b8", 2.2) + L(`M-6,309 H686`, "#a094a8", 1.4) + B.lamp(470, 300, 96, LIT, "#5a4a7a", false) + B.lamp(660, 300, 96, LIT, "#5a4a7a", false);
    // the track and the lantern train
    o += R(-6, 352, 692, 10, "#8a6a4e", 2) + L(`M-6,346 H686 M-6,364 H686`, "#7a7a88", 3);
    for (let i = 0; i < 18; i++) o += R(-4 + i * 40, 344, 12, 22, "#6f5040", 1.4);
    o += carriage(186, 340, 0.85, ["#9b7fd0", "#7e62b8"]) + carriage(298, 340, 0.85, ["#7fc4a8", "#5fa88a"]) + carriage(410, 340, 0.85, ["#f0a25c", "#de8a46"]) + L(`M238,330 H246 M350,330 H358 M462,330 H482`, O, 3) + engine(560, 340, 0.85, { body: "#e0874a", cab: "#6a4a8a", jack: true, lit: LIT });
    o += L(`M612,278 q-10,-14 0,-26 q10,-12 0,-26`, "#d8d0e8", 6, ".6") + L(`M612,278 q-10,-14 0,-26 q10,-12 0,-26`, "#ece6f4", 3, ".8");
    o += richGround(366, 183, { f: "#5b9358", band: "#6fa964", pumps: 2, shrooms: 2, leaves: 24, y0: 384 });
    // the platform tea: a cup of cocoa on a crate, a jack, a pail
    o += R(470, 428, 56, 40, "#b9874f", 2.4, 3) + L(`M470,448 H526`, "#9a6a3f", 1.6) + HP("mug", 498, 428, 28, 0) + jack(600, 470, 0.7) + jack(660, 474, 0.55, true, ...BUTTER) + jack(60, 470, 0.7, true, ...BUTTER) + pail(140, 474, 0.6);
    return o;
  } };
})();
