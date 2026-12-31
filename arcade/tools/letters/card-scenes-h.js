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
  // a cute crooked house for Halloween: a turret, lit windows, a friendly ghost at the turret window
  function spookyHouse(x, y, s, o = {}) {
    const wall = o.wall || "#8a74c0", wallD = o.wallD || "#7663ae", roof = o.roof || "#4f4a86", trim = "#f0a25c";
    let g = "";
    g += P(`M34,0 V-122 H76 V0Z`, wall, 2.6) + F(`M64,-120 H75 V-2 H64Z`, wallD);
    g += P(`M26,-120 L55,-186 L84,-120Z`, roof, 2.6) + F(`M58,-178 L80,-122 H70Z`, "#433f74") + L(`M55,-186 V-200`, O, 2.4) + P(`M55,-200 L70,-195 L55,-190Z`, trim, 1.8);
    g += P(`M44,-70 V-92 Q55,-108 66,-92 V-70Z`, LIT, 2.2) + ghost(55, -78, 0.42);
    g += P(`M-84,0 L-80,-98 L38,-102 L36,0Z`, wall, 2.6) + F(`M22,-100 H37 L35,-2 H22Z`, wallD);
    g += P(`M-98,-94 L-26,-156 L52,-100Z`, roof, 2.6) + F(`M-26,-150 L44,-102 H30Z`, "#433f74");
    for (let i = 0; i < 3; i++) g += L(`M${-80 + i * 20},${-108 - i * 15} Q${-56 + i * 22},${-104 - i * 15} ${-30 + i * 24},${-110 - i * 15}`, "#433f74", 1.6);
    g += Ci(-26, -116, 11, LIT, 2.2) + L(`M-26,-127 V-105 M-37,-116 H-15`, O, 1.4);
    const win = (wx, wy, r) => G(wx, wy, R(-21, -16, 8, 32, "#5f8fa0", 2) + R(13, -16, 8, 32, "#5f8fa0", 2) + R(-12, -15, 24, 30, LIT, 2.2, 2) + L(`M0,-15 V15 M-12,0 H12`, O, 1.4), r);
    g += win(-58, -62, -3) + win(6, -64, 2);
    g += P(`M-36,0 V-38 Q-24,-54 -12,-38 V0Z`, "#a8754e", 2.4) + Ci(-17, -18, 2, LIT, 0) + R(-44, -4, 40, 6, "#9a8ab0", 2, 2);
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
    o += bunting([0, 118], [150, 170], [312, 160], 9, cols) + bunting([368, 160], [520, 170], [680, 112], 9, cols) + bunting([0, 222], [90, 250], [190, 214], 6, rev) + bunting([490, 214], [590, 250], [680, 222], 6, rev);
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
    for (let i = 0; i < 9; i++) g += P(`M${-40.5 + i * 9},40 Q${-36 + i * 9},62 ${-31.5 + i * 9},40Z`, i % 2 ? "#fdf3e2" : "#f6e2c2", 1.6);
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
    o += lanternLine([-6, 110], [170, 170], [340, 116], 5, 14, LC) + lanternLine([340, 116], [510, 170], [686, 110], 5, 14, LC);
    o += lanternLine([-6, 190], [100, 226], [200, 196], 3, 12, LC) + lanternLine([480, 196], [580, 226], [686, 190], 3, 12, LC);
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
    o += L(`M208,170 Q330,210 520,170`, O, 1.6);
    for (let i = 1; i < 9; i++) { const p = B.qpt([208, 170], [330, 210], [520, 170], i / 9); if (p[0] > 226 && p[0] < 454 && p[1] + 12 > 176) { if (i % 2) continue; } o += heart(p[0], p[1] + 12, 9, ["#e86f6a", "#f2a65a", "#f2c14e", "#e0604f"][i % 4]); }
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
    o += L(`M112,446 Q140,300 150,170`, O, 1.4) + R(108, 440, 6, 12, "#a8754e", 1.6, 1) + heart(150, 152, 22, "#e86f6a", 8) + [[146, 186], [140, 210], [136, 236]].map(([x, y], i) => G(x, y, P(`M-6,-4 L0,0 L-6,4Z M6,-4 L0,0 L6,4Z`, i % 2 ? "#f2c14e" : "#f6b48e", 1.4))).join("");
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

  // ================================================================ Halloween 1: the kittens' costumes on the path to the old house (Luigi)
  S["hol-halloween-luigi"] = { svg: () => {
    let o = sky("#4b4282") + starry(41, 50, 230);
    o += moon(100, 92, 36);
    o += bat(560, 70, 0.9) + bat(616, 100, 0.7);
    o += hill(`M-6,290 Q160,268 340,280 Q520,292 690,270`, "#5e5aa0");
    o += spookyHouse(560, 300, 0.95);
    o += oldTree(110, 316, 120, 3);
    // the path up to the house
    o += ground(318, "#6f8f6e") + P(`M518,316 Q536,314 552,310 Q520,400 476,490 H250 Q400,400 518,316Z`, "#c9b49a", 2.2);
    for (let i = 0; i < 5; i++) o += El(520 - i * 44, 330 + i * 32, 12 + i * 4, 4 + i, "#b5a088", 1.6);
    o += jack(580, 400, 0.6) + jack(626, 446, 0.8) + jack(204, 360, 0.5, true, ...BUTTER);
    // the four kittens in costume: two ghosts (ears!), a pumpkin, and a ball of yarn
    o += ghost(40, 448, 1, true) + ghost(94, 456, 0.9, true, 6);
    o += G(146, 460, A.pumpkin(0, 0, 0.8) + P(`M-14,-34 L-12,-46 L-4,-36Z M14,-34 L12,-46 L4,-36Z`, "#f0a25c", 1.8) + Ci(-6, -20, 2.4, O, 0) + Ci(6, -20, 2.4, O, 0) + El(0, -14, 2, 1.6, O, 0));
    o += G(192, 464, L(`M16,-6 Q30,-2 28,10`, O, 4.6) + L(`M16,-6 Q30,-2 28,10`, "#e86f6a", 2.4) + Ci(0, -18, 18, "#e86f6a", 2.2) + L(`M-14,-26 Q0,-36 14,-22 M-17,-14 Q0,-26 16,-8 M-10,-4 Q4,-14 14,-2`, "#c94c40", 1.6) + P(`M-12,-32 L-12,-42 L-4,-34Z M12,-32 L12,-42 L4,-34Z`, "#e86f6a", 1.8) + Ci(-6, -20, 2.2, O, 0) + Ci(6, -20, 2.2, O, 0));
    o += pail(520, 470, 0.9);
    return o;
  } };

  // ================================================================ Halloween 2: the bakery door, a small ghost knocking (Skunky)
  S["hol-halloween-skunky"] = { svg: () => {
    let o = sky("#e9a27a");
    o += Ci(600, 96, 30, "#f8d070", 2.6) + Ci(600, 96, 21, "#fbdf94", 0);
    o += A.cloud(120, 64, 0.55, "#f6c8a4", "#eab48e", "#fbd8b8") + A.cloud(560, 196, 0.5, "#f6c8a4", "#eab48e", "#fbd8b8") + A.cloud(420, 130, 0.35, "#f6c8a4", "#eab48e", "#fbd8b8");
    o += bat(500, 120, 0.7) + bat(540, 150, 0.6) + bat(640, 160, 0.5);
    o += bunting([470, 236], [580, 270], [686, 230], 6, ["#f0a25c", "#9b7fd0", "#7fc4a8"]);
    // the bakery, left: a window of pumpkin cookies, the door, a scalloped awning
    o += R(-6, 108, 224, 252, "#f6dcb6", 2.6) + R(-16, 90, 244, 22, "#c9604a", 2.6, 3);
    o += P(`M-6,140 H222 L214,164 H-6Z`, "#9b7fd0", 2.2);
    for (let i = 0; i < 6; i++) o += P(`M${-6 + i * 38},164 Q${13 + i * 38},180 ${32 + i * 38},164Z`, i % 2 ? "#f0a25c" : "#9b7fd0", 1.8);
    o += R(16, 196, 110, 92, "#fbe8c4", 2.6, 4);
    [[42, 224], [96, 224], [44, 266], [98, 266]].forEach(([x, y], i) => { o += Ci(x, y, 14, "#f0a25c", 1.8) + L(`M${x - 6},${y - 10} Q${x - 8},${y} ${x - 6},${y + 10} M${x + 6},${y - 10} Q${x + 8},${y} ${x + 6},${y + 10}`, "#de8a46", 1.2) + L(`M${x},${y - 14} V${y - 18}`, "#7c9a4e", 2) + (i % 2 ? Ci(x - 4, y - 2, 1.6, O, 0) + Ci(x + 4, y - 2, 1.6, O, 0) + L(`M${x - 4},${y + 4} Q${x},${y + 8} ${x + 4},${y + 4}`, O, 1.4) : ""); });
    o += L(`M71,196 V288 M16,245 H126`, O, 1.8);
    o += R(148, 220, 54, 140, "#8a5e40", 2.4, 4) + R(156, 232, 38, 30, "#fbe8c4", 2, 3) + jack(175, 262, 0.42) + Ci(192, 300, 3, LIT, 1.2);
    // the lane
    o += ground(360, "#d9c09a") + band(360, "#e6d0ae");
    for (let i = 0; i < 6; i++) o += A.stone(480 + i * 34, 470 - (i % 3) * 22, 10, 5, "#c9b08a", "#dcc6a2");
    // the small ghost trick-or-treater at the door, pail in hand
    o += El(176, 428, 26, 5, O, 0).replace("/>", ' opacity=".18"/>') + ghost(170, 404, 0.95) + pail(204, 424, 0.55);
    // a cart of cookies on trays, right
    o += G(574, 400, L(`M70,-30 L96,-60`, O, 5) + L(`M70,-30 L96,-60`, "#a8754e", 2.4) + R(-70, -40, 140, 40, "#7fc4a8", 2.4, 6) + R(-66, -46, 132, 8, "#a8754e", 2.2, 3) + Ci(-44, 8, 12, "#5a6a8a", 2.2) + Ci(44, 8, 12, "#5a6a8a", 2.2) + Ci(-44, 8, 4, LIT, 0) + Ci(44, 8, 4, LIT, 0));
    [-48, -16, 16, 48].forEach((dx, i) => { o += HP("cookie", 574 + dx, 356, 34, i % 3); });
    o += jack(470, 470, 0.8) + jack(650, 474, 0.7, true, ...BUTTER) + pumpkin(40, 470, 0.7, true) + jack(100, 474, 0.6);
    return o;
  } };

  // ================================================================ Halloween 3: the costume trunk in Tumble's room
  S["hol-halloween-tumble"] = { svg: () => {
    let o = sky("#f2dcc0");
    // the window, the night outside and the moon
    o += R(470, 90, 160, 150, "#5e4f8e", 2.8, 6) + moon(590, 140, 24) + starry(51, 14, 230, "#fbefcf", (x, y) => x < 480 || x > 620 || y < 100 || y > 228 || Math.hypot(x - 590, y - 140) < 30);
    o += L(`M550,92 V238 M472,165 H628`, O, 7) + L(`M550,92 V238 M472,165 H628`, "#c9a57a", 4) + R(462, 236, 176, 12, "#c9a57a", 2.4, 3);
    o += jack(520, 236, 0.55) + bat(510, 120, 0.5, "#4a3f78");
    // a paper garland across the wall, and a picture
    o += bunting([20, 96], [200, 140], [440, 100], 9, ["#f0a25c", "#9b7fd0", "#7fc4a8"]);
    o += R(196, 150, 60, 48, "#e0874a", 2.4, 3) + R(203, 157, 46, 34, "#cfe6f2", 1.8) + Ci(226, 176, 9, "#f0a25c", 1.6);
    // the floor boards
    o += P(`M-6,340 H686 V490 H-6Z`, "#c99a6e", 2.4);
    for (let i = 0; i < 4; i++) o += L(`M-6,${364 + i * 30} H686`, "#b5845a", 1.8);
    for (let i = 0; i < 8; i++) o += L(`M${40 + i * 90 + (i % 2) * 40},${340 + (i % 4) * 30} v24`, "#b5845a", 1.6);
    o += R(-6, 330, 692, 12, "#e2c49a", 2.2);
    // the chest of drawers, left, its bottom drawer open and spilling sweets
    o += R(20, 200, 150, 140, "#d08a5a", 2.6, 4) + R(30, 212, 130, 36, "#e09a6a", 2.2, 3) + R(30, 256, 130, 36, "#e09a6a", 2.2, 3) + R(22, 298, 146, 38, "#e8a676", 2.4, 3);
    o += Ci(95, 230, 4, "#a8754e", 1.6) + Ci(95, 274, 4, "#a8754e", 1.6) + Ci(95, 320, 4, "#a8754e", 1.6);
    o += jack(140, 200, 0.5, false) + sweet(44, 194, 0.8, "#9b7fd0", -10) + sweet(74, 192, 0.8, "#e5534b", 20) + sweet(100, 195, 0.8, "#7fc4a8", -30);
    // the open costume trunk, right: a pirate hat, a paper crown, the sock costume
    o += R(486, 296, 160, 76, "#c98a62", 2.6, 6) + R(494, 304, 144, 60, "#b9785a", 2, 4);
    o += G(530, 370, P(`M-36,0 Q-40,-26 -20,-30 Q0,-44 20,-30 Q40,-26 36,0 Q0,-12 -36,0Z`, "#4a4a5a", 2.2) + L(`M-30,-8 Q0,-20 30,-8`, "#f2c14e", 2.4) + Ci(0, -26, 4, "#f2c14e", 1.4), -8);
    o += G(596, 368, P(`M-26,0 L-26,-20 L-14,-10 L0,-26 L14,-10 L26,-20 L26,0Z`, "#f2c14e", 2.2) + Ci(0, -26, 3.4, "#e0604f", 1.4) + Ci(-26, -20, 3, "#7fb0d8", 1.2) + Ci(26, -20, 3, "#8fc47a", 1.2), 10);
    o += G(636, 372, P(`M-10,-50 H10 V-10 Q24,-6 24,6 Q24,16 8,16 H-8 Q-12,16 -12,10Z`, "#8fc47a", 2.2) + R(-10, -50, 20, 8, "#6fa86e", 1.8) + El(14, 6, 7, 6, "#6fa86e", 0) + Ci(-2, -30, 2.4, O, 0) + Ci(6, -30, 2.4, O, 0), 6);
    o += G(450, 250, L(`M0,-60 V-48`, O, 2) + Ci(0, -62, 3, "#a8754e", 1.4) + P(`M-6,-48 H6 L30,40 Q0,50 -30,40Z`, "#9b7fd0", 2.4) + P(`M-6,-48 L-16,-36 H16 L6,-48Z`, "#7e62b8", 2));
    o += R(486, 372, 160, 80, "#b9785a", 2.6, 6) + L(`M486,400 H646`, "#9a6248", 2) + R(552, 394, 28, 18, "#f2c14e", 2, 3);
    // on the floor: smoothed-out wrappers, an eye patch, the sweets pail
    [[200, 410, "#9b7fd0", -8], [470, 466, "#7fc4a8", 12], [180, 456, "#e86f6a", 6]].forEach(([x, y, c, a]) => { o += G(x, y, R(-11, -7, 22, 14, c, 1.6, 1) + L(`M-6,-7 V7 M6,-7 V7`, CREAM, 1.2), a); });
    o += G(424, 470, L(`M-9,-2 Q-24,-10 -36,-4 M9,-2 Q24,-10 36,-4`, O, 1.6) + El(0, 0, 9, 7, "#4a4a5a", 1.8));
    o += pail(60, 470, 0.9);
    return o;
  } };

  // ================================================================ Halloween 4: the pumpkin patch at dusk, carved faces along the carrot rows (Daisy)
  S["hol-halloween-daisy"] = { svg: () => {
    let o = sky("#f3b38a");
    o += moon(560, 96, 32, "#fbe2a6", "#f2d088");
    o += A.cloud(120, 80, 0.55, "#f8c8a4", "#eeb48e", "#fbd8b8") + A.cloud(420, 156, 0.35, "#f8c8a4", "#eeb48e", "#fbd8b8");
    o += bat(640, 150, 0.6) + bat(600, 180, 0.5);
    o += hill(`M-6,250 Q140,232 300,242 Q460,252 690,232`, "#8f7aa8") + hill(`M-6,286 Q140,268 300,276 Q460,286 690,266`, "#a88aa8");
    o += R(36, 254, 70, 46, "#a8754e", 2.4, 2) + P(`M28,258 L71,228 L114,258Z`, "#8a5e40", 2.4) + P(`M62,300 V280 Q71,270 80,280 V300Z`, "#6f4a32", 2) + R(42, 266, 14, 12, LIT, 1.6) + R(88, 266, 14, 12, LIT, 1.6);
    // the patch
    o += ground(318, "#8fb06a");
    for (let i = 0; i < 4; i++) o += L(`M-6,${340 + i * 34} Q340,${330 + i * 34} 690,${342 + i * 34}`, "#7a9a58", 3);
    const r = rnd(5);
    for (let i = 0; i < 16; i++) { const x = 20 + r() * 640, y = 344 + Math.floor(r() * 4) * 34, t = r(), b = r(); if (x > 210 && x < 470) continue; o += t > 0.5 ? A.leaf(n1(x), y, -20, 12, 3, "#7fb35c", "#5b8a48", 1.3) + A.leaf(n1(x), y, 20, 11, 3, "#6ea650", "#5b8a48", 1.3) : pumpkin(n1(x), y + 6, 0.35, b > 0.6); }
    // the giant pumpkin, right, taller than a bunny
    o += A.leaf(520, 402, -60, 30, 9, "#7fb35c", "#5b8a48", 2) + A.leaf(664, 404, 60, 30, 9, "#6ea650", "#5b8a48", 2) + pumpkin(590, 404, 2.4);
    // the carved ones along the rows
    o += jack(60, 400, 0.7) + jack(150, 444, 0.8, true, ...BUTTER) + jack(486, 456, 0.75) + jack(130, 360, 0.5);
    // a molehill with a tiny jack on top
    o += P(`M84,474 Q106,446 128,474Z`, "#9a6a48", 2) + jack(106, 462, 0.3);
    o += HP("scarecrow", 196, 344, 100, 0);
    o += HP("wildflowers", 30, 476, 44, 0);
    return o;
  } };

  // ================================================================ Halloween 5: the lighthouse with a pumpkin lamp (Pip)
  S["hol-halloween-pip"] = { svg: () => {
    let o = sky("#3e4f86") + starry(61, 60, 240);
    o += moon(96, 90, 30);
    // the sea
    o += P(`M-6,270 H686 V400 H-6Z`, "#4f7fa8", 2.4);
    for (let i = 0; i < 10; i++) o += L(`M${20 + i * 68},${290 + (i % 3) * 30} q10,-5 20,0 t20,0`, "#7fa8c8", 2);
    // the lighthouse on its rocks, right, its lamp a big smiling pumpkin
    o += A.stone(570, 300, 70, 26, "#8e98a8", "#a8b2c0") + A.stone(640, 304, 40, 18, "#8e98a8", "#a8b2c0");
    o += P(`M546,286 L558,140 H610 L622,286Z`, "#f6ead4", 2.6) + P(`M551,230 L555,196 H613 L617,230Z`, "#e0604f", 2.2) + P(`M557,170 L558,152 H610 L611,170Z`, "#e0604f", 2.2);
    o += R(574, 246, 20, 40, "#a8754e", 2.2, 3) + R(546, 132, 76, 10, "#5a6a8a", 2.2, 2);
    o += R(556, 92, 56, 42, "#cfe6f2", 2.4, 3) + jack(584, 132, 0.7) + P(`M550,94 Q584,62 618,94Z`, "#e0604f", 2.4) + Ci(584, 68, 5, "#5a6a8a", 2);
    // boats coming in, each with a lantern
    const boat = (x, y, s, f) => G(x, y, L(`M0,0 V-50`, O, 4) + L(`M0,0 V-50`, "#a8754e", 2) + P(`M2,-48 L32,-6 H2Z`, CREAM, 2.2) + L(`M-24,-2 V-16`, O, 1.6) + B.paperLantern(-24, -10, 6, "#f0a25c", "#d88a36") + P(`M-40,0 L40,0 L30,18 H-30Z`, f, 2.4), 0, s);
    o += boat(120, 300, 0.7, "#7fb0d8") + boat(450, 330, 0.9, "#e0604f") + boat(150, 360, 0.6, "#8fc47a") + ghost(452, 268, 0.3) + bat(500, 70, 0.6) + bat(650, 110, 0.5);
    // the pier where Pip stands
    o += P(`M-6,396 H686 V490 H-6Z`, "#c9a070", 2.4);
    for (let i = 0; i < 3; i++) o += L(`M-6,${420 + i * 24} H686`, "#a8804f", 2);
    for (let i = 0; i < 9; i++) o += L(`M${30 + i * 80 + (i % 2) * 30},${396 + (i % 3) * 24} v24`, "#a8804f", 1.8);
    o += R(-6, 386, 692, 12, "#b88f5f", 2.2) + R(30, 344, 14, 52, "#a8754e", 2.2) + R(636, 344, 14, 52, "#a8754e", 2.2);
    // a rope coil, a crate of pumpkins, a jack on the boards, gulls far off
    o += El(110, 452, 28, 10, "#d9b98a", 2.2) + El(110, 448, 18, 6, "#c9a070", 1.8) + El(110, 446, 8, 3, "#b88f5f", 1.4);
    o += pumpkin(548, 414, 0.5) + pumpkin(586, 414, 0.55, true) + R(530, 410, 74, 46, "#b9874f", 2.4, 3) + L(`M530,432 H604`, "#9a6a3f", 1.8) + jack(640, 472, 0.7);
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
    let o = sky("#6a58a6");
    o += moon(560, 92, 40, "#f6b46a", "#eea05a");
    o += starry(71, 30, 200, "#fbefcf", (x, y) => Math.hypot(x - 560, y - 92) < 50);
    o += bat(470, 150, 0.7) + bat(640, 186, 0.55);
    // the hill with the old house, a sheet waving from the top window
    o += hill(`M-6,270 Q160,250 340,262 Q480,270 690,214`, "#5e5aa0");
    o += spookyHouse(590, 236, 0.7);
    o += ghost(640, 168, 0.42, false, 14);
    // the town's pumpkin lanterns in the valley
    o += hill(`M-6,310 Q160,292 340,300 Q520,310 690,292`, "#4f6aa0");
    for (let i = 0; i < 14; i++) { const x = 16 + i * 48 + (i % 2) * 10, y = 316 - (i % 3) * 6; if (x > 220 && x < 460) continue; o += R(x - 10, y - 16, 20, 16, ["#9a8ac0", "#b8a0c0", "#8fa8c0"][i % 3], 1.6, 1) + P(`M${x - 12},${y - 15} L${x},${y - 24} L${x + 12},${y - 15}Z`, "#4f4a86", 1.6) + R(x - 3, y - 11, 6, 6, LIT, 0) + Ci(x + 14, y - 3, 3, "#f0a25c", 1); }
    // the field; the pumpkin balloon tethered on the left
    o += ground(352, "#7f9a6e") + band(352, "#8fab7c");
    o += pumpkinBalloon(110, 210, 1.05) + L(`M110,330 Q90,390 64,430`, O, 1.6) + R(56, 424, 16, 22, "#a8754e", 2, 2);
    // pumpkins in the grass, a lamp post, hay to sit on
    o += B.hayBale(520, 404, 96, 46) + jack(568, 404, 0.6) + jack(640, 472, 0.85) + pumpkin(476, 472, 0.7, true) + jack(176, 472, 0.7, true, ...BUTTER);
    o += B.lamp(214, 430, 96, LIT, "#5a6a8a", false);
    return o;
  } };

  // ================================================================ Halloween 7: the pumpkin by the tea shop door, turned back to the street (Lenteja)
  S["hol-halloween-lenteja"] = { svg: () => {
    let o = sky("#5b4f92") + starry(81, 40, 220);
    o += B.crescent(600, 70, 26);
    // the tea shop: warm walls, a round lit window with a teapot in it, the door; a paper garland
    o += R(-6, 120, 250, 250, "#f3d2b0", 2.6) + P(`M-16,124 H254 L240,96 H-2Z`, "#5f8f8a", 2.6);
    o += Ci(70, 214, 46, LIT, 2.6) + HP("teapot", 70, 244, 46, 0) + L(`M24,214 H116`, O, 1.6);
    o += R(160, 230, 58, 140, "#8a5e40", 2.4, 4) + R(168, 242, 42, 34, LIT, 2, 3) + Ci(206, 316, 3, LIT, 1.2);
    o += bunting([-6, 140], [120, 170], [250, 134], 7, ["#f0a25c", "#9b7fd0", "#7fc4a8"], 12);
    // the shop across the lane
    o += R(470, 150, 220, 220, "#b8c4e0", 2.6) + P(`M460,154 H696 L686,124 H470Z`, "#c9604a", 2.6) + R(500, 200, 56, 60, LIT, 2.2, 3) + R(600, 200, 56, 60, LIT, 2.2, 3) + L(`M528,200 V260 M500,230 H556 M628,200 V260 M600,230 H656`, O, 1.4);
    o += L(`M250,130 Q360,170 470,150`, O, 1.6);
    for (let i = 1; i < 5; i++) { const p = B.qpt([250, 130], [360, 170], [470, 150], i / 5); o += L(`M${n1(p[0])},${n1(p[1])} v6`, O, 1.4) + jack(p[0], p[1] + 26, 0.32); }
    o += ground(370, "#cdbba0") + band(370, "#dbcab0");
    // the big pumpkin by the door, facing the street the right way, and a small one by it
    o += pumpkin(126, 440, 0.7, true) + jack(186, 432, 1.25);
    // a bench: on it, a cat-ears headband, her costume
    o += R(520, 380, 130, 10, "#a8754e", 2.2, 3) + R(532, 388, 6, 24, "#a8754e", 2) + R(632, 388, 6, 24, "#a8754e", 2) + R(520, 410, 130, 12, "#a8754e", 2.2, 3) + R(532, 420, 8, 40, "#a8754e", 2) + R(630, 420, 8, 40, "#a8754e", 2);
    o += G(586, 408, L(`M-22,0 Q0,-26 22,0`, O, 5) + L(`M-22,0 Q0,-26 22,0`, "#4a4a5a", 2.6) + P(`M-18,-6 L-16,-24 L-6,-14Z M18,-6 L16,-24 L6,-14Z`, "#4a4a5a", 1.8) + P(`M-15,-9 L-14,-19 L-9,-13Z M15,-9 L14,-19 L9,-13Z`, "#f2b7a8", 0));
    o += jack(660, 474, 0.7, true, ...BUTTER) + pail(480, 476, 0.7) + pumpkin(528, 266, 0.4) + pumpkin(628, 266, 0.4, true) + A.scatter(10, 23, 260, 680, 430, 476, (x, y, k) => k % 2 ? sweet(x, y, 0.7, ["#9b7fd0", "#7fc4a8", "#e5534b"][k % 3], k * 40) : G(x, y, `<path d="${A.leafP(10, 4.6)}" fill="${ORANGE[k % 4]}" ${A.st(1.3)}/>`, k * 53), false);
    return o;
  } };

  // ================================================================ Halloween 8: the garden path of jack-o'-lanterns, a snail on the porch pumpkin (Mabel)
  S["hol-halloween-mabel"] = { svg: () => {
    let o = sky("#6a5aa0") + starry(91, 50, 230);
    o += moon(100, 84, 30);
    o += bat(570, 70, 0.7);
    o += hill(`M-6,280 Q160,262 340,272 Q520,282 690,260`, "#5a6aa0");
    // the cottage porch, right, with its pumpkin and the snail going round it
    o += R(480, 150, 210, 210, "#e9c9a0", 2.6) + P(`M470,154 L580,96 L696,154Z`, "#9a6a8a", 2.6) + R(500, 200, 50, 54, LIT, 2.2, 3) + L(`M525,200 V254 M500,227 H550`, O, 1.4) + R(600, 220, 54, 120, "#8a5e40", 2.4, 4);
    o += R(470, 340, 220, 22, "#c9a070", 2.4, 2) + jack(530, 342, 0.8) + A.snail(516, 316, 0.7, "#e8b48a", false);
    o += R(660, 196, 30, 50, LIT, 2.2, 3) + Ci(580, 128, 10, LIT, 2) + bunting([486, 170], [590, 196], [690, 168], 6, ["#f0a25c", "#9b7fd0", "#7fc4a8"], 11);
    // the garden: ferns and toadstools along a stepping-stone path lit by jack-o'-lanterns
    o += ground(362, "#6f9a6a") + band(362, "#7fab78");
    for (let i = 0; i < 4; i++) o += El(250 + i * 70, 474 - i * 30, 22 - i * 2, 7 - i, "#c9c0b0", 1.8);
    o += jack(60, 380, 0.55) + jack(120, 410, 0.65, true, ...BUTTER) + jack(176, 452, 0.8) + jack(496, 430, 0.7) + jack(610, 470, 0.85, true, ...BUTTER);
    o += A.fern(30, 450, 60, [-40, -10, 24]) + A.fern(664, 420, 50, [-20, 14, 40]);
    o += toadstool(80, 472, 1.2) + toadstool(116, 478, 0.8, "#f0a25c") + toadstool(200, 382, 0.7) + toadstool(440, 474, 1, "#9b7fd0");
    o += ghost(160, 300, 0.5, false, -6);
    return o;
  } };
})();
