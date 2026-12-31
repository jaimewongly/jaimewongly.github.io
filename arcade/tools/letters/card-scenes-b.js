// Seasonal card fronts, set B: autumn-tumble, xmas-pudding, xmas-jingles, winter-baba, winter-leelee.
// Each svg() gives the inner markup of a 680x480 scene. The friend (centre x 340, feet y 456, ~270 tall) and the
// greeting banner (x 170-510, y 14-84) are laid over live, so those zones stay calm. House style: flat fills, one
// outline colour #7a4e32, no pure white, no stripe backgrounds. Helpers are deterministic, so a scene bakes the same.
(function () {
  "use strict";
  const S = window.CARD_SCENES = window.CARD_SCENES || {};
  const O = "#7a4e32";
  const n1 = (v) => Math.round(v * 10) / 10;
  const sk = (w) => (w ? ` stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"` : "");
  const P = (d, f, w = 2.5, x = "") => `<path d="${d}" fill="${f}"${sk(w)}${x}/>`;
  const L = (d, w = 2.5, x = "") => `<path d="${d}" fill="none"${sk(w)}${x}/>`;
  const C = (cx, cy, r, f, w = 2.5, x = "") => `<circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(r)}" fill="${f}"${sk(w)}${x}/>`;
  const E = (cx, cy, rx, ry, f, w = 2.5, x = "") => `<ellipse cx="${n1(cx)}" cy="${n1(cy)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="${f}"${sk(w)}${x}/>`;
  const R = (x, y, w, h, f, sw = 2.5, rx = 0, ex = "") => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}"${rx ? ` rx="${rx}"` : ""} fill="${f}"${sk(sw)}${ex}/>`;
  const op = (a) => ` opacity="${a}"`;
  function rnd(seed) {
    return function () {
      seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const inBanner = (x, y, pad = 6) => x > 170 - pad && x < 510 + pad && y > 10 - pad && y < 86 + pad;
  // union of circles: an outlined pass under a fill pass, so inner overlaps show no lines
  function blob(cs, fill, w = 2.6) {
    return cs.map((c) => C(c[0], c[1], c[2], fill, w * 2)).join("") + cs.map((c) => C(c[0], c[1], c[2], fill, 0)).join("");
  }
  function sparkle(x, y, s, f = "#fbefcf", w = 1.3) {
    const a = s * 0.22;
    return P(`M${x},${y - s} Q${x + a},${y - a} ${x + s},${y} Q${x + a},${y + a} ${x},${y + s} Q${x - a},${y + a} ${x - s},${y} Q${x - a},${y - a} ${x},${y - s}Z`, f, w);
  }
  function stars(list, f) { return list.map((p) => p[2] > 2.6 ? sparkle(p[0], p[1], p[2], f) : C(p[0], p[1], p[2], f, 0)).join(""); }
  function flakes(seed, n, top = 0, bot = 480, skip) {
    const r = rnd(seed); let s = "";
    for (let i = 0; i < n; i++) {
      const x = r() * 680, y = top + r() * (bot - top), z = 1.6 + r() * 2.6;
      if (inBanner(x, y) || (skip && skip(x, y))) continue;
      s += C(x, y, z, "#f7f7f2", z > 2.6 ? 1.1 : 0.9);
    }
    return s;
  }
  function qpt(a, b, c, t) { const u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; }
  // string of little bulbs along a quadratic curve
  function bulbs(a, b, c, n, cols, r = 3.4, wire = "#6b5a4a") {
    let s = L(`M${a[0]},${a[1]} Q${b[0]},${b[1]} ${c[0]},${c[1]}`, 1.4, ` stroke="${wire}"`);
    s = s.replace(`stroke="${O}" stroke-width="1.4"`, `stroke="${O}" stroke-width="1.4"`);
    for (let i = 1; i < n; i++) { const p = qpt(a, b, c, i / n); s += C(p[0], p[1] + r * 0.6, r, cols[i % cols.length], 1.2); }
    return s;
  }
  // a snowy pine: tiers drawn bottom-up, each with a scalloped snow cap
  function pine(x, y, h, col = "#5f8a5a", snow = "#f7f7f2", w = 2.4, trunk = true) {
    let s = trunk ? R(x - h * 0.045, y - h * 0.16, h * 0.09, h * 0.16, "#8a5a3a", w) : "";
    const T = [[0.48, 0.92, 0.4], [0.24, 0.68, 0.31], [0, 0.42, 0.22]];
    for (const t of T) {
      const yA = y - h + t[0] * h, yB = y - h + t[1] * h - (trunk ? h * 0.1 : 0), hw = t[2] * h, dp = hw * 0.12;
      s += P(`M${n1(x)},${n1(yA)} L${n1(x + hw)},${n1(yB)} Q${n1(x + hw / 2)},${n1(yB + dp)} ${n1(x)},${n1(yB)} Q${n1(x - hw / 2)},${n1(yB + dp)} ${n1(x - hw)},${n1(yB)}Z`, col, w);
      if (snow) {
        const f = 0.5, yl = yA + (yB - yA) * f, xr = x + hw * f, xl = x - hw * f, bw = (xr - xl) / 3, bd = hw * 0.16;
        let d = `M${n1(x)},${n1(yA - 1)} L${n1(xr)},${n1(yl)}`;
        for (let k = 0; k < 3; k++) d += ` Q${n1(xr - bw * (k + 0.5))},${n1(yl + bd * (k === 1 ? 1.3 : 1))} ${n1(xr - bw * (k + 1))},${n1(yl)}`;
        s += P(d + "Z", snow, w * 0.8);
      }
    }
    return s;
  }
  // snow lying on a sloped/flat edge from (x1,y1) to (x2,y2): thickness th, scalloped lower edge
  function snowEdge(x1, y1, x2, y2, th, n = 4, fill = "#f7f7f2", w = 2.2) {
    const dx = x2 - x1, dy = y2 - y1;
    let d = `M${n1(x1 - 3)},${n1(y1 + th * 0.5)} Q${n1(x1 - 3)},${n1(y1 - th * 0.8)} ${n1(x1 + dx * 0.08)},${n1(y1 + dy * 0.08 - th * 0.8)}`;
    d += ` Q${n1(x1 + dx * 0.5)},${n1(y1 + dy * 0.5 - th * 1.25)} ${n1(x2 - dx * 0.08)},${n1(y2 - dy * 0.08 - th * 0.8)} Q${n1(x2 + 3)},${n1(y2 - th * 0.8)} ${n1(x2 + 3)},${n1(y2 + th * 0.5)}`;
    for (let k = 0; k < n; k++) {
      const t1 = 1 - (k + 1) / n, tm = 1 - (k + 0.5) / n, ym = y1 + dy * tm + th * (0.9 + (k % 2) * 0.45);
      d += ` Q${n1(x1 + dx * tm)},${n1(ym)} ${n1(x1 + dx * t1 + (k === n - 1 ? -3 : 0))},${n1(y1 + dy * t1 + th * 0.35)}`;
    }
    return P(d + "Z", fill, w) + `<path d="M${n1(x1 + dx * 0.15)},${n1(y1 + dy * 0.15 + th * 0.25)} Q${n1(x1 + dx * 0.5)},${n1(y1 + dy * 0.5 + th * 0.55)} ${n1(x2 - dx * 0.2)},${n1(y2 - dy * 0.2 + th * 0.25)}" fill="none" stroke="#dde6ee" stroke-width="${n1(Math.max(2, th * 0.3))}" stroke-linecap="round"/>`;
  }
  function lamp(x, y, h, lit = "#ffe08a", metal = "#5a6a8a", snow = true) {
    let s = P(`M${x - 9},${y} L${x - 6},${y - 14} H${x + 6} L${x + 9},${y}Z`, metal, 2.2) + R(x - 3, y - h + 22, 6, h - 36, metal, 2.2);
    s += P(`M${x - 8},${y - h + 22} L${x - 10},${y - h + 2} H${x + 10} L${x + 8},${y - h + 22}Z`, lit, 2.2);
    s += L(`M${x},${y - h + 3} V${y - h + 21}`, 1.4) + R(x - 11, y - h + 20, 22, 5, metal, 2.2, 2);
    s += P(`M${x - 13},${y - h + 2} L${x},${y - h - 8} L${x + 13},${y - h + 2}Z`, metal, 2.2);
    if (snow) s += P(`M${x - 13},${y - h + 1} Q${x - 9},${y - h - 9} ${x},${y - h - 11} Q${x + 10},${y - h - 9} ${x + 14},${y - h + 1} Q${x + 7},${y - h + 4} ${x},${y - h + 1} Q${x - 7},${y - h + 4} ${x - 13},${y - h + 1}Z`, "#f7f7f2", 2);
    return s;
  }
  function paperLantern(x, y, r, col = "#e0604f", rib = "#c94c40", cap = "#5a3a26") {
    let s = L(`M${x},${y - r * 1.25} V${y - r * 0.95}`, 1.4);
    s += E(x, y, r * 0.95, r, col, 2.2);
    s += `<path d="M${n1(x - r * 0.45)},${n1(y - r * 0.88)} Q${n1(x - r * 0.62)},${y} ${n1(x - r * 0.45)},${n1(y + r * 0.88)} M${n1(x + r * 0.45)},${n1(y - r * 0.88)} Q${n1(x + r * 0.62)},${y} ${n1(x + r * 0.45)},${n1(y + r * 0.88)} M${x},${n1(y - r)} V${n1(y + r)}" fill="none" stroke="${rib}" stroke-width="1.4"/>`;
    s += E(x - r * 0.35, y - r * 0.3, r * 0.18, r * 0.34, "#f39a86", 0);
    s += R(x - r * 0.45, y - r * 1.08, r * 0.9, r * 0.22, cap, 1.8, 1) + R(x - r * 0.45, y + r * 0.86, r * 0.9, r * 0.22, cap, 1.8, 1);
    s += L(`M${x},${n1(y + r * 1.08)} V${n1(y + r * 1.5)}`, 1.6, "") ;
    return s;
  }
  function apple(x, y, r, col = "#d9534a", leaf = true) {
    let s = C(x, y, r, col, 2) + E(x - r * 0.38, y - r * 0.32, r * 0.22, r * 0.3, "#f4a38f", 0);
    s += L(`M${x},${n1(y - r * 0.8)} q1,-${n1(r * 0.45)} ${n1(r * 0.3)},-${n1(r * 0.6)}`, 1.6);
    if (leaf) s += P(`M${n1(x + r * 0.15)},${n1(y - r * 0.95)} q${n1(r * 0.5)},-${n1(r * 0.5)} ${n1(r * 0.95)},-${n1(r * 0.15)} q-${n1(r * 0.45)},${n1(r * 0.45)} -${n1(r * 0.95)},${n1(r * 0.15)}Z`, "#8fb45a", 1.4);
    return s;
  }
  function basket(x, y, w, h, apples, seed) {
    const r = rnd(seed); let s = "";
    const cols = ["#d9534a", "#e46c55", "#c8463f", "#a8c060", "#e8a04a"];
    for (let i = 0; i < apples; i++) {
      const ax = x - w * 0.38 + (w * 0.76) * (i + 0.5) / apples + (r() - 0.5) * 4, ay = y - 6 - r() * 6 - (i % 2 ? 6 : 0);
      s += apple(ax, ay, w * 0.13 + r() * 2, cols[Math.floor(r() * 4.6) % 5], r() > 0.55);
    }
    s += P(`M${x - w / 2},${y} L${x - w * 0.4},${y + h} Q${x},${y + h + 6} ${x + w * 0.4},${y + h} L${x + w / 2},${y}Z`, "#c48e58", 2.5);
    for (let k = 1; k < 4; k++) { const yy = y + h * k / 4; s += `<path d="M${n1(x - w * (0.5 - 0.1 * k / 4))},${n1(yy)} Q${x},${n1(yy + 3)} ${n1(x + w * (0.5 - 0.1 * k / 4))},${n1(yy)}" fill="none" stroke="#a8743f" stroke-width="1.6"/>`; }
    for (let k = -2; k <= 2; k++) s += `<path d="M${n1(x + k * w * 0.18)},${y + 2} L${n1(x + k * w * 0.15)},${n1(y + h)}" fill="none" stroke="#a8743f" stroke-width="1.3"/>`;
    s += R(x - w / 2 - 3, y - 3, w + 6, 7, "#d8a46a", 2.2, 3);
    return s;
  }
  function tuft(x, y, s = 1, col = "#8fa86e") { return `<path d="M${x - 6 * s},${y} q2,-${8 * s} ${3 * s},-${11 * s} q1,${6 * s} ${3 * s},${8 * s} q1,-${8 * s} ${4 * s},-${12 * s} q0,${8 * s} ${2 * s},${11 * s} q2,-${5 * s} ${5 * s},-${7 * s} q-1,${5 * s} 0,${8 * s}Z" fill="${col}"/>`; }
  function hayBale(x, y, w, h) {
    let s = R(x, y, w, h, "#ecc76c", 2.8, 7);
    const r = rnd(Math.round(x * 7 + y));
    for (let i = 0; i < Math.round(w * h / 260); i++) { const px = x + 6 + r() * (w - 12), py = y + 6 + r() * (h - 12); s += `<path d="M${n1(px)},${n1(py)} l${n1(4 + r() * 5)},${n1((r() - 0.5) * 3)}" stroke="#cfa448" stroke-width="1.5" stroke-linecap="round"/>`; }
    s += R(x + w * 0.27, y, 5, h, "#b88a48", 0) + R(x + w * 0.7, y, 5, h, "#b88a48", 0);
    s += `<path d="M${x + 4},${y + 3} H${x + w - 6}" stroke="#f6dd98" stroke-width="3" stroke-linecap="round"/>`;
    s += R(x, y, w, h, "none", 2.8, 7);
    return s;
  }
  function firefly(x, y) { return C(x, y, 2.8, "#ffe08a", 1.1) + `<path d="M${n1(x - 2.4)},${n1(y - 2.4)} l-3,-3 M${n1(x + 2.4)},${n1(y - 2.4)} l3,-3" stroke="${O}" stroke-width="1" stroke-linecap="round"/>`; }
  function leaf(x, y, a, col) { return `<path transform="translate(${n1(x)} ${n1(y)}) rotate(${Math.round(a)})" d="M-5,0 Q0,-5 5,0 Q0,5 -5,0Z" fill="${col}" stroke="${O}" stroke-width="1.1"/>`; }
  function gift(x, y, w, h, col, rib) {
    return R(x, y, w, h, col, 2.2, 2) + R(x + w / 2 - 3, y, 6, h, rib, 0) + R(x, y + h * 0.35, w, 5, rib, 0) + R(x, y, w, h, "none", 2.2, 2) +
      P(`M${x + w / 2},${y} q-9,-10 -12,-2 q2,5 12,2 q9,-10 12,-2 q-2,5 -12,2Z`, rib, 1.6);
  }
  function crescent(x, y, r) { return P(`M${x},${y - r} a${r},${r} 0 1 0 ${n1(r * 0.95)},${n1(r * 1.5)} a${n1(r * 0.78)},${n1(r * 0.78)} 0 1 1 -${n1(r * 0.95)},-${n1(r * 1.5)}Z`, "#fbeecb", 2.4); }
  function wreath(x, y, r) {
    let s = C(x, y, r, "none", r * 0.55 + 4) + `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#5f8a50" stroke-width="${n1(r * 0.55)}"/>`;
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; s += C(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.17, "#7fa860", 0); }
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + 0.4; s += C(x + Math.cos(a) * r * 1.05, y + Math.sin(a) * r * 1.05, 2.4, "#d9534a", 1); }
    s += P(`M${x},${y + r} l-9,-6 l0,12Z M${x},${y + r} l9,-6 l0,12Z`, "#e0604f", 1.6) + C(x, y + r, 2.6, "#c94c40", 1.4);
    return s;
  }

  // ---------------------------------------------------------------- 1. Autumn: harvest moon over the orchard
  S["autumn-tumble"] = { svg: () => {
    let s = R(0, 0, 680, 480, "#66739f", 0);
    s += P("M0,120 Q340,108 680,124 V480 H0Z", "#7f86b2", 0) + P("M0,182 Q330,170 680,186 V480 H0Z", "#a098bc", 0) + P("M0,226 Q340,216 680,228 V480 H0Z", "#d4a8b2", 0) + P("M0,252 Q340,244 680,254 V480 H0Z", "#efc09e", 0);
    s += stars([[40, 30, 4.5], [140, 52, 2], [120, 22, 2.2], [540, 34, 4], [640, 22, 2.2], [470, 118, 2], [215, 108, 3.6], [300, 132, 2], [400, 112, 2.2], [668, 70, 2], [520, 168, 2]], "#fbefcf");
    // harvest moon, upper right
    s += C(590, 112, 60, "#fbefd2", 3) + E(568, 96, 12, 9, "#f2e0b8", 0) + E(612, 128, 16, 11, "#f2e0b8", 0) + E(600, 82, 7, 5, "#f2e0b8", 0) + E(566, 136, 6, 5, "#f2e0b8", 0);
    s += P("M548,72 Q560,62 574,58", "none", 0) + `<path d="M553,80 Q561,66 578,60" fill="none" stroke="#fffaf2" stroke-width="4" stroke-linecap="round" opacity=".8"/>`;
    s += P("M486,150 Q520,138 566,142 Q600,132 642,140 Q676,138 690,146 Q660,156 614,152 Q580,160 540,156 Q508,160 486,150Z", "#a9a6cc", 2) + P("M520,176 Q552,168 590,172 Q622,166 664,172 Q640,182 600,180 Q560,186 520,176Z", "#b9a9c8", 2);
    s += P("M60,170 Q92,160 130,164 Q160,158 196,166 Q168,174 130,172 Q96,178 60,170Z", "#a9a6cc", 1.8);
    // far hills with far orchard rows
    s += P("M0,262 Q80,236 170,248 Q250,226 350,244 Q450,230 540,240 Q620,228 680,242 V480 H0Z", "#8c8db5", 2.5);
    const r = rnd(3);
    let tl = "M-4,300 V252";
    for (let x = -4; x < 684;) { const w = 14 + r() * 22, y = 252 - Math.sin(x / 70) * 6, hh = 8 + r() * 12; tl += ` C${n1(x)},${n1(y - hh)} ${n1(x + w)},${n1(y - hh)} ${n1(x + w)},${n1(y + 1)}`; x += w; }
    s += P(tl + " V300Z", "#7b7ca8", 1.8);
    // mid hill: orchard rows, fence, little cider cottage
    s += P("M0,298 Q120,272 260,290 Q400,270 520,284 Q610,276 680,286 V480 H0Z", "#97a877", 2.5);
    s += R(468, 250, 66, 44, "#e6c9a0", 2.5) + P("M462,252 L501,226 L540,252Z", "#b9705a", 2.5) + R(512, 226, 9, 18, "#a07058", 2) + R(478, 262, 14, 13, "#ffd98a", 2) + R(504, 266, 16, 28, "#9a6a4a", 2) + R(494, 236, 12, 10, "#ffd98a", 1.8);
    s += `<path d="M516,222 q-6,-10 2,-18 q8,-8 0,-18" fill="none" stroke="#d6cbe0" stroke-width="3" stroke-linecap="round" opacity=".8"/>`;
    for (let i = 0; i < 12; i++) {
      const x = 24 + i * 56 + (i % 2) * 10, y = 300 - Math.sin(x / 90) * 5 - (x > 460 && x < 545 ? -6 : 0);
      if (x > 455 && x < 548) continue;
      s += R(x - 2, y - 4, 4, 12, "#8a6448", 1.4) + blob([[x - 7, y - 12, 9], [x + 6, y - 13, 9], [x, y - 20, 9]], "#768f5a", 1.4);
      for (let k = 0; k < 4; k++) s += C(x - 8 + r() * 16, y - 22 + r() * 14, 1.9, "#d9604f", 0);
    }
    // near meadow + path to the front
    s += P("M0,352 Q170,334 340,344 Q510,332 680,348 V480 H0Z", "#aebc84", 2.5);
    s += P("M318,345 Q340,342 362,345 Q384,420 526,480 H156 Q296,420 318,345Z", "#e9cd9b", 2.5) + P("M334,360 Q330,400 300,470 L262,480 H232 Q300,420 334,360Z", "#f3dcb0", 0);
    s += [[260, 455], [410, 470], [372, 410], [312, 396]].map((p) => E(p[0], p[1], 6, 3, "#d6b483", 0)).join("");
    // low split-rail fences along the meadow
    for (const f of [[18, 160, 342], [520, 668, 342]]) {
      s += L(`M${f[0]},${f[2] - 8} L${f[1]},${f[2] - 12} M${f[0]},${f[2] + 2} L${f[1]},${f[2] - 2}`, 3.5) + `<path d="M${f[0]},${f[2] - 8} L${f[1]},${f[2] - 12} M${f[0]},${f[2] + 2} L${f[1]},${f[2] - 2}" stroke="#c9945e" stroke-width="2" stroke-linecap="round"/>`;
      for (let x = f[0]; x <= f[1]; x += 37) s += R(x - 3, f[2] - 20, 6, 30, "#b8814c", 2);
    }
    s += [[200, 356], [470, 352], [110, 372], [570, 368], [30, 362], [650, 360]].map((p) => tuft(p[0], p[1], 1.1, "#8fa86e")).join("");
    // lantern string from tree to tree
    const la = [176, 118], lb = [348, 196], lc = [580, 226];
    s += L(`M${la[0]},${la[1]} Q${lb[0]},${lb[1]} ${lc[0]},${lc[1]}`, 1.6);
    for (const t of [0.12, 0.27, 0.68, 0.83]) { const p = qpt(la, lb, lc, t); s += paperLantern(p[0], p[1] + 15, 10, t > 0.6 ? "#f0a24f" : "#e86a50", t > 0.6 ? "#d98a3e" : "#cc5544"); }
    // right apple tree (under the moon) with a ladder
    s += P("M612,420 Q620,360 614,300 L632,300 Q634,360 648,420Z", "#9a6a46", 2.6) + P("M616,322 Q596,300 580,296 M630,318 Q650,296 664,290", "none", 4);
    s += blob([[600, 250, 46], [648, 226, 46], [566, 288, 34], [664, 290, 40], [622, 296, 40], [690, 250, 40]], "#6f8f57");
    s += [[592, 236, 20], [640, 214, 18], [662, 276, 16], [574, 280, 12]].map((c) => E(c[0], c[1], c[2], c[2] * 0.7, "#84a463", 0)).join("");
    for (const a of [[580, 250], [606, 270], [632, 240], [656, 252], [596, 300], [644, 300], [666, 212], [560, 296], [620, 216], [676, 284]]) s += apple(a[0], a[1], 6.5, "#d9534a", false);
    s += P("M546,440 L590,262 L600,264 L558,442Z", "#d8a46a", 2.2) + P("M570,446 L612,268 L622,270 L582,448Z", "#d8a46a", 2.2);
    for (let k = 0; k < 6; k++) { const t = 0.1 + k * 0.16; s += L(`M${n1(552 + (594 - 552) * t)},${n1(441 - 178 * t)} L${n1(576 + (616 - 576) * t)},${n1(447 - 178 * t)}`, 2.4); }
    // left big apple tree
    s += P("M50,480 Q72,400 70,300 Q68,262 62,236 H106 Q100,270 98,310 Q96,400 116,480Z", "#9a6a46", 2.8);
    s += `<path d="M80,330 q6,30 2,60 M70,420 q10,20 6,40" fill="none" stroke="#7f5638" stroke-width="2" stroke-linecap="round"/>`;
    s += blob([[40, 150, 66], [118, 128, 56], [160, 186, 46], [62, 228, 54], [128, 232, 46], [6, 92, 56], [84, 76, 50], [-10, 200, 50], [150, 100, 26], [96, 180, 34]], "#6a8c52");
    s += [[30, 130, 28], [104, 110, 24], [150, 176, 18], [54, 214, 22], [80, 62, 20], [124, 220, 16]].map((c) => E(c[0], c[1], c[2], c[2] * 0.7, "#7f9f5e", 0)).join("");
    s += [[20, 160, 10], [96, 160, 12], [60, 100, 9], [140, 140, 8]].map((c) => E(c[0], c[1], c[2], c[2] * 0.7, "#5c7d48", 0)).join("");
    for (const a of [[24, 120], [62, 150], [100, 120], [140, 160], [44, 200], [90, 196], [130, 214], [168, 190], [16, 174], [74, 86], [118, 90], [36, 76], [150, 118], [100, 236], [64, 250]]) s += apple(a[0], a[1], 7.5, "#d9534a", false);
    // fireflies and tumbling leaves
    s += [[210, 150], [196, 230], [480, 210], [540, 320], [150, 300], [452, 160], [30, 300]].map((p) => firefly(p[0], p[1])).join("");
    const lr = rnd(9), lcol = ["#e8904a", "#d9604f", "#e8b84a", "#c9744a"];
    for (let i = 0; i < 12; i++) { const x = 160 + lr() * 380, y = 96 + lr() * 280; if (x > 236 && x < 444 && y > 180) continue; s += leaf(x, y, lr() * 360, lcol[i % 4]); }
    // left foreground: hay bales, baskets, a snail
    s += hayBale(8, 376, 118, 64) + hayBale(26, 324, 86, 54) + hayBale(-30, 426, 96, 60) + hayBale(66, 430, 120, 56);
    s += basket(66, 314, 50, 30, 4, 21);
    s += basket(170, 446, 56, 32, 4, 22);
    s += P("M100,322 q-4,-12 8,-14 q12,0 10,12 q-1,6 -8,6Z", "#e0b07a", 1.8) + `<path d="M108,312 q5,0 4,5 q-1,3 -4,2" fill="none" stroke="${O}" stroke-width="1.4" stroke-linecap="round"/>` + P("M96,322 h26 q6,0 8,-6 l2,-4 q1,4 -2,10 h-34Z", "#c9b79a", 1.6);
    // right foreground: basket, pumpkins, fallen apples
    s += P("M520,470 q-14,-2 -14,-18 q0,-16 22,-16 q22,0 22,16 q0,16 -14,18Z", "#e89a4a", 2.4) + `<path d="M520,438 q-6,16 0,32 M536,438 q6,16 0,32" fill="none" stroke="#d07e34" stroke-width="1.8"/>` + R(525, 428, 6, 10, "#7f8f4a", 1.8, 2);
    s += P("M478,474 q-10,0 -10,-12 q0,-12 16,-12 q16,0 16,12 q0,12 -10,12Z", "#f0b25a", 2.2) + R(481, 444, 5, 8, "#7f8f4a", 1.6, 2);
    s += basket(612, 430, 76, 40, 6, 23);
    s += apple(566, 470, 8, "#d9534a") + apple(660, 476, 7, "#e46c55", false) + apple(458, 452, 6, "#c8463f", false) + apple(214, 474, 7, "#a8c060");
    s += tuft(592, 476, 1.3, "#8fa86e") + tuft(446, 474, 1.1, "#8fa86e") + tuft(150, 478, 1.2, "#8fa86e");
    return s;
  } };

  // ---------------------------------------------------------------- 2. Christmas: Pudding's sweet shop in the square
  S["xmas-pudding"] = { svg: () => {
    let s = R(0, 0, 680, 480, "#bcd3e6", 0) + P("M0,128 Q340,116 680,130 V480 H0Z", "#e6d9dc", 0) + P("M0,190 Q340,180 680,192 V480 H0Z", "#f8dcb4", 0);
    s += C(424, 204, 28, "#ffe3a0", 2.6);
    s += P("M18,60 Q40,44 70,50 Q90,36 120,46 Q146,44 154,60 Q120,66 86,62 Q50,70 18,60Z", "#f6e6e4", 2) + P("M530,104 Q556,90 586,96 Q610,84 640,94 Q668,94 676,108 Q640,114 604,110 Q564,116 530,104Z", "#f4dcd6", 2) + P("M600,40 Q620,30 646,34 Q666,30 684,40 Q660,48 630,46 Q612,50 600,40Z", "#f6e6e4", 1.8);
    // far roofs
    // clock tower behind the square
    s += R(300, 118, 80, 140, "#d9c8ae", 2.6) + P("M292,122 L340,82 L388,122Z", "#8f6d8a", 2.6) + snowEdge(292, 122, 340, 84, 8, 3) + snowEdge(340, 84, 388, 122, 8, 3);
    s += C(340, 150, 20, "#fffaf2", 2.6) + L("M340,150 V136 M340,150 L350,156", 2.4) + C(340, 150, 2, O, 0);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; s += C(340 + Math.cos(a) * 16, 150 + Math.sin(a) * 16, 1.2, O, 0); }
    s += R(326, 186, 28, 32, "#ffd98a", 2.2, 12) + L("M340,186 V218", 1.6);
    // row of houses
    const hs = [[150, 64, 190, "#c98478", "#8f5a50"], [212, 60, 200, "#e3c49a", "#a8734a"], [270, 64, 184, "#9fb4a0", "#6f7e6a"], [332, 66, 210, "#c9a4b8", "#8a6478"], [396, 62, 192, "#e8d2a8", "#a88050"], [456, 64, 202, "#a8bcd4", "#6f7f98"]];
    for (const h of hs) {
      const [x, w, top, col, roof] = h, base = 330;
      s += R(x, top + 26, w, base - top - 26, col, 2.4) + P(`M${x - 5},${top + 28} L${x + w / 2},${top} L${x + w + 5},${top + 28}Z`, roof, 2.4);
      s += R(x + w * 0.62, top + 2, 10, 20, "#a07058", 2) + snowEdge(x - 5, top + 28, x + w / 2, top + 1, 8, 2) + snowEdge(x + w / 2, top + 1, x + w + 5, top + 28, 8, 2);
      s += R(x + w * 0.62 - 1, top - 2, 12, 5, "#f7f7f2", 1.8, 2);
      for (const wy of [top + 44, top + 84]) for (const wx of [x + 10, x + w - 26]) s += R(wx, wy, 16, 20, (wx + wy) % 3 ? "#ffd98a" : "#f2c070", 2) + L(`M${wx + 8},${wy} V${wy + 20}`, 1.4) + R(wx - 2, wy + 19, 20, 4, "#f7f7f2", 1.6, 2);
    }
    s += bulbs([150, 262], [290, 286], [520, 262], 18, ["#ffd24d", "#ff9fb0", "#9fd7ff", "#b8e08a"], 3.2);
    // snowy plaza
    s += P("M0,322 Q340,310 680,324 V480 H0Z", "#eef3f6", 2.5);
    s += [[120, 352, 90, 9], [520, 344, 110, 8], [340, 400, 140, 10], [600, 420, 70, 7], [80, 440, 70, 8]].map((e) => E(e[0], e[1], e[2], e[3], "#d8e2ec", 0)).join("");
    s += [[300, 352], [356, 368], [328, 392], [388, 412], [270, 430], [410, 446], [318, 458]].map((p) => E(p[0], p[1], 9, 4, "#ccd6e0", 0)).join("");
    // sweet shop (left)
    s += R(-6, 156, 220, 280, "#bfe0cf", 2.8) + P("M-14,160 L102,92 L222,160Z", "#d98a8a", 2.8) + snowEdge(-14, 160, 102, 94, 14, 4) + snowEdge(102, 94, 222, 160, 14, 4);
    s += R(150, 96, 22, 40, "#c98478", 2.4) + R(147, 90, 28, 8, "#f7f7f2", 2, 3);
    s += `<path d="M160,86 q-8,-12 2,-22 q8,-8 -2,-20" fill="none" stroke="#b4b4c8" stroke-width="3.5" stroke-linecap="round"/>`;
    s += R(26, 172, 56, 50, "#ffd98a", 2.4, 3) + L("M54,172 V222 M26,196 H82", 1.8) + P("M28,174 Q40,196 30,220 H28Z M80,174 Q68,196 78,220 H80Z", "#f29aa8", 1.4) + R(22, 220, 64, 6, "#f7f7f2", 2, 3);
    s += R(110, 176, 72, 26, "#fff1d6", 2.4, 6) + P("M136,182 a7,7 0 1 1 0.1,0Z", "#ff9fb0", 1.6) + L("M136,196 V204", 1.8) + C(160, 189, 6, "#9fd7ff", 1.6) + P("M168,186 l6,3 l-6,3Z", "#ffd24d", 1.2);
    s += P("M2,242 H210 V256 Q199,268 188,256 Q177,268 166,256 Q155,268 144,256 Q133,268 122,256 Q111,268 100,256 Q89,268 78,256 Q67,268 56,256 Q45,268 34,256 Q23,268 12,256 Q7,262 2,256Z", "#f29aa8", 2.4);
    s += `<path d="M4,247 H208" stroke="#fbd0d6" stroke-width="3" stroke-linecap="round"/>`;
    s += R(10, 274, 104, 108, "#ffd98a", 2.8, 4);
    s += R(14, 300, 96, 4, "#e8b860", 0) + R(14, 340, 96, 4, "#e8b860", 0);
    for (const j of [[26, 300, "#ff9fb0"], [52, 300, "#9fd7ff"], [80, 300, "#b8e08a"]]) s += R(j[0] - 9, j[1] - 22, 18, 22, "#fdf3e4", 1.8, 4) + R(j[0] - 6, j[1] - 26, 12, 5, "#c98478", 1.4, 1) + C(j[0] - 3, j[1] - 9, 3.6, j[2], 0) + C(j[0] + 3, j[1] - 5, 3.6, j[2], 0) + C(j[0] + 1, j[1] - 14, 3.2, "#ffd24d", 0);
    s += R(24, 326, 32, 14, "#fbe3cc", 1.8, 3) + R(24, 320, 32, 7, "#f6f0e6", 1.6, 3) + C(40, 316, 3, "#e0604f", 1.2) + L("M60,340 L72,316 L84,340", 1.8) + C(72, 312, 6, "#e88a9a", 1.6) + C(92, 326, 7, "#ffb0c0", 1.6) + L("M92,333 V340", 1.6);
    s += R(16, 344, 40, 30, "#f0c890", 1.6, 3) + C(76, 360, 10, "#c98478", 1.8) + C(98, 362, 8, "#e8b84a", 1.8);
    s += L("M62,274 V382 M10,328 H114", 2.2) + R(4, 380, 116, 8, "#f7f7f2", 2.2, 3);
    s += R(128, 268, 70, 156, "#b85a4a", 2.8, 4) + R(138, 282, 50, 40, "#ffd98a", 2.2, 3) + L("M163,282 V322", 1.6) + R(138, 334, 50, 74, "#a04e40", 2, 3) + C(182, 372, 3.4, "#d4a843", 1.4);
    s += wreath(163, 300, 17) + R(124, 422, 78, 10, "#d9c8ae", 2.4, 2) + R(-6, 430, 220, 6, "#9fc0b0", 0);
    s += R(0, 160, 6, 260, "none", 0);
    // lamp posts
    s += lamp(214, 448, 200) + lamp(470, 336, 96);
    // Christmas tree (right) with gifts
    const tx = 548, tb = 418;
    s += R(tx - 34, tb - 6, 68, 30, "#c98478", 2.6, 4) + R(tx - 38, tb - 10, 76, 9, "#e8a090", 2.4, 3);
    const tiers = [[tb - 6, 92, tb - 120], [tb - 94, 76, tb - 196], [tb - 170, 58, tb - 262], [tb - 238, 40, tb - 318]];
    for (const t of tiers) s += P(`M${tx},${t[2]} L${tx + t[1]},${t[0]} Q${tx + t[1] / 2},${t[0] + 10} ${tx},${t[0] - 2} Q${tx - t[1] / 2},${t[0] + 10} ${tx - t[1]},${t[0]}Z`, "#4f7a45", 2.6) + `<path d="M${tx},${t[2] + 10} L${tx - t[1] * 0.7},${t[0] - 4} Q${tx - t[1] * 0.4},${t[0] + 3} ${tx - t[1] * 0.1},${t[0] - 2}Z" fill="#5f8c52"/>`;
    for (const t of tiers) { const y0 = t[0] - (t[0] - t[2]) * 0.42; s += L(`M${n1(tx - t[1] * 0.62)},${n1(y0 + 6)} Q${tx},${n1(y0 + 30)} ${n1(tx + t[1] * 0.66)},${n1(y0)}`, 4.5) + `<path d="M${n1(tx - t[1] * 0.62)},${n1(y0 + 6)} Q${tx},${n1(y0 + 30)} ${n1(tx + t[1] * 0.66)},${n1(y0)}" fill="none" stroke="#f6e2a8" stroke-width="2" stroke-linecap="round"/>`; }
    const br = rnd(5), bc = ["#e0604f", "#ffd24d", "#9fd7ff", "#ff9fb0", "#f5ecd6"];
    for (let i = 0; i < 24; i++) { const t = tiers[i % 4], y = t[2] + 24 + br() * (t[0] - t[2] - 30), hw = (y - t[2]) / (t[0] - t[2]) * t[1] * 0.85, x = tx + (br() * 2 - 1) * hw; s += C(x, y, i % 3 ? 3 : 5.5, bc[i % 5], i % 3 ? 1.1 : 1.8) + (i % 3 ? "" : E(x - 1.6, y - 1.8, 1.4, 1.8, "#fffaf2", 0, op(0.75))); }
    s += P(`M${tx},${tb - 346} l7,14 l15,2 l-11,10 l3,15 l-14,-7 l-14,7 l3,-15 l-11,-10 l15,-2Z`, "#ffd24d", 2.4);
    s += gift(466, 404, 32, 28, "#e0604f", "#f6e2a8") + gift(494, 414, 26, 20, "#9fd7ff", "#e0604f") + gift(584, 412, 30, 22, "#f6e2a8", "#5f8a50");
    // snowman (right corner)
    s += `<g transform="translate(628 466) scale(0.84) translate(-650 -482)">`;
    s += E(650, 448, 36, 31, "#f7f7f2", 2.8) + E(638, 452, 16, 12, "#e2e9ef", 0) + E(650, 392, 28, 26, "#f7f7f2", 2.8) + E(650, 344, 22, 20, "#f7f7f2", 2.8);
    s += P("M628,362 Q650,372 672,360 L676,372 Q650,384 626,374Z", "#e0604f", 2.2) + P("M662,370 l8,30 l-12,2 l-2,-30Z", "#e0604f", 2) + C(642, 340, 2.6, O, 0) + C(658, 340, 2.6, O, 0) + P("M650,346 l14,4 l-14,3Z", "#f0a24f", 1.4);
    s += R(630, 316, 40, 8, "#5a6a8a", 2.2, 2) + R(636, 292, 28, 26, "#5a6a8a", 2.2, 2) + R(636, 309, 28, 5, "#e0604f", 0) + C(650, 396, 2.6, O, 0) + C(650, 412, 2.6, O, 0);
    s += L("M624,396 L598,374 M606,380 l-4,-10 M676,396 L690,384", 2.6); s += "</g>";
    s += flakes(41, 60, 0, 480);
    return s;
  } };

  // ---------------------------------------------------------------- 3. Christmas: Jingles' fairground in the snow
  S["xmas-jingles"] = { svg: () => {
    let s = R(0, 0, 680, 480, "#3e4878", 0) + P("M0,110 Q340,100 680,112 V480 H0Z", "#4e5888", 0) + P("M0,190 Q340,178 680,192 V480 H0Z", "#6b6a9c", 0) + P("M0,246 Q340,236 680,248 V480 H0Z", "#9a86ac", 0);
    s += stars([[28, 120, 2], [140, 30, 3.8], [110, 96, 2], [540, 22, 4.4], [620, 70, 2], [660, 24, 2.2], [530, 118, 2.4], [200, 130, 2], [480, 140, 2], [606, 140, 3.4], [40, 186, 2], [650, 180, 2], [166, 64, 2], [520, 76, 2.2]], "#f6e8c6");
    s += crescent(62, 58, 24);
    // far snowy hills and pines
    s += P("M0,272 Q100,244 210,262 Q330,240 450,258 Q570,240 680,256 V480 H0Z", "#8f8fb8", 2.4);
    for (let i = 0; i < 16; i++) { const x = 10 + i * 44 + (i % 3) * 6; s += pine(x, 270 + (i % 2) * 4 - Math.sin(x / 80) * 5, 34 + (i % 3) * 8, "#6f7aa0", "#e6ecf2", 1.6, false); }
    // ferris wheel (right, behind)
    const fx = 590, fy = 196, fr = 92;
    s += P(`M${fx - 30},340 L${fx},${fy} L${fx + 30},340Z`, "none", 3) + L(`M${fx - 30},340 L${fx},${fy} L${fx + 30},340 M${fx - 18},285 H${fx + 18}`, 5) + `<path d="M${fx - 30},340 L${fx},${fy} L${fx + 30},340 M${fx - 18},285 H${fx + 18}" fill="none" stroke="#c9b6d6" stroke-width="2.4" stroke-linecap="round"/>`;
    s += C(fx, fy, fr, "none", 5) + `<circle cx="${fx}" cy="${fy}" r="${fr}" fill="none" stroke="#e6d6ec" stroke-width="2.4"/>` + C(fx, fy, fr - 10, "none", 1.6);
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; s += `<path d="M${fx},${fy} L${n1(fx + Math.cos(a) * fr)},${n1(fy + Math.sin(a) * fr)}" stroke="${O}" stroke-width="1.6"/>`; }
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; s += C(fx + Math.cos(a) * fr, fy + Math.sin(a) * fr, 3, i % 2 ? "#ffd24d" : "#ff9fb0", 1.1); }
    const gc = ["#e0604f", "#9fd7ff", "#ffd24d", "#b8e08a"];
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + 0.39, gx = fx + Math.cos(a) * fr, gy = fy + Math.sin(a) * fr; if (gy < 104) continue; s += L(`M${n1(gx)},${n1(gy)} V${n1(gy + 8)}`, 1.6) + P(`M${n1(gx - 11)},${n1(gy + 8)} H${n1(gx + 11)} V${n1(gy + 18)} Q${n1(gx)},${n1(gy + 26)} ${n1(gx - 11)},${n1(gy + 18)}Z`, gc[i % 4], 2) + R(gx - 12, gy + 5, 24, 5, "#f7f7f2", 1.4, 2); }
    s += C(fx, fy, 9, "#d4a843", 2.2);
    // snowy ground
    s += P("M0,340 Q340,326 680,342 V480 H0Z", "#eef3f6", 2.5);
    s += [[100, 380, 110, 10], [560, 372, 110, 9], [340, 430, 150, 11], [70, 456, 70, 8], [620, 452, 70, 8]].map((e) => E(e[0], e[1], e[2], e[3], "#d8e2ec", 0)).join("");
    // the big top
    const tx = 340, pk = 104, ey = 214, tl = 168, trr = 512, wb = 350;
    const cols = ["#e0675c", "#f5ecd6"];
    const nP = 8;
    for (let i = 0; i < nP; i++) { const x0 = tl + (trr - tl) * i / nP; s += R(x0, ey, (trr - tl) / nP, wb - ey, cols[i % 2], 0); }
    s += P(`M${tl},${ey} L${tl},${wb} H${trr} L${trr},${ey}Z`, "none", 2.8);
    for (let i = 1; i < nP; i++) { const x = tl + (trr - tl) * i / nP; s += L(`M${n1(x)},${ey} V${wb}`, 1.6); }
    s += P(`M${tx - 30},${wb} Q${tx - 26},${ey + 40} ${tx},${ey + 22} Q${tx + 26},${ey + 40} ${tx + 30},${wb}Z`, "#ffd98a", 2.4) + P(`M${tx - 30},${wb} Q${tx - 26},${ey + 40} ${tx},${ey + 22} L${tx - 8},${wb}Z M${tx + 30},${wb} Q${tx + 26},${ey + 40} ${tx},${ey + 22} L${tx + 8},${wb}Z`, "#b84a46", 2.2);
    const nR = 10;
    for (let i = 0; i < nR; i++) { const x0 = tl - 16 + (trr - tl + 32) * i / nR, x1 = tl - 16 + (trr - tl + 32) * (i + 1) / nR; s += P(`M${tx},${pk} L${n1(x0)},${ey} Q${n1((x0 + x1) / 2)},${ey + 16} ${n1(x1)},${ey}Z`, cols[i % 2], 2.6); }
    // snow on the roof
    let sd = `M${tx},${pk - 3} L${tx + 104},${pk + 62}`;
    for (let k = 0; k < 7; k++) { const x2 = tx + 104 - (208 * (k + 1)) / 7, xm = tx + 104 - (208 * (k + 0.5)) / 7; sd += ` Q${n1(xm)},${pk + 62 + 14 + (k % 2) * 8} ${n1(x2)},${pk + 62}`; }
    s += P(sd + "Z", "#f7f7f2", 2.4) + P(`M${tx - 30},${pk + 26} Q${tx - 50},${pk + 50} ${tx - 74},${pk + 52}`, "none", 0) + `<path d="M${tx + 36},${pk + 28} Q${tx + 58},${pk + 46} ${tx + 82},${pk + 54}" fill="none" stroke="#dde6ee" stroke-width="5" stroke-linecap="round"/>`;
    s += R(tx - 3, pk - 20, 6, 22, "#d4a843", 2) + P(`M${tx + 3},${pk - 20} l22,6 l-22,6Z`, "#9fd7ff", 1.8) + C(tx, pk - 22, 4, "#ffd24d", 1.6);
    s += bulbs([tx - 124, 184], [tx, 206], [tx + 124, 184], 12, ["#ffd24d", "#9fd7ff", "#ff9fb0"], 3);
    s += bulbs([tl - 16, ey + 2], [tx, ey + 26], [trr + 16, ey + 2], 16, ["#ffd24d", "#ff9fb0", "#9fd7ff", "#b8e08a"], 3.4);
    s += snowEdge(tl - 4, wb - 2, trr + 4, wb - 2, 6, 8);
    // carousel (left)
    const cx = 108, ct = 132, cv = 206, cw = 104, cb = 368;
    s += E(cx, cb, cw + 8, 16, "#c98478", 2.8) + E(cx, cb - 4, cw + 6, 13, "#e8a090", 2.4) + R(cx - 6, cv, 12, cb - cv - 8, "#d4a843", 2.4);
    const seats = [[cx - 70, 300, "#9fd7ff"], [cx + 66, 290, "#ffd24d"], [cx - 4, 316, "#e0604f"]];
    for (const p of [[cx - 86], [cx + 86], [cx - 44], [cx + 40]]) s += R(p[0] - 2.5, cv + 10, 5, cb - cv - 22, "#e6c46a", 1.8);
    s += R(cx - 26, cv + 4, 52, 44, "#f5ecd6", 2.4, 3) + E(cx - 12, cv + 26, 7, 11, "#9fd7ff", 1.8) + E(cx + 12, cv + 26, 7, 11, "#9fd7ff", 1.8) + R(cx - 26, cv + 40, 52, 8, "#e8a090", 2.2, 2) + R(cx - 6, cv + 48, 12, cb - cv - 56, "#d4a843", 2.4);
    for (const q of seats) s += R(q[0] - 2.5, cv + 10, 5, cb - cv - 22, "#e6c46a", 1.8) + P(`M${q[0] - 24},${q[1] - 16} Q${q[0] - 26},${q[1] + 14} ${q[0]},${q[1] + 14} H${q[0] + 22} Q${q[0] + 32},${q[1] + 12} ${q[0] + 30},${q[1] - 2} Q${q[0] + 22},${q[1] + 2} ${q[0] + 14},${q[1] - 2} H${q[0] - 12} Q${q[0] - 14},${q[1] - 14} ${q[0] - 24},${q[1] - 16}Z`, q[2], 2.4) + L(`M${q[0] - 24},${q[1] + 18} H${q[0] + 30} q6,0 6,-6`, 2.2);
    let vd = `M${cx - cw},${cv}`;
    for (let k = 0; k < 8; k++) { const x0 = cx - cw + (2 * cw) * k / 8, x1 = cx - cw + (2 * cw) * (k + 1) / 8; vd += ` Q${n1((x0 + x1) / 2)},${cv + 22} ${n1(x1)},${cv}`; }
    s += R(cx - cw, cv - 10, cw * 2, 12, "#f5ecd6", 2.4) + P(vd + "Z", "#f29aa8", 2.4);
    for (let k = 0; k <= 8; k++) s += C(cx - cw + (2 * cw) * k / 8, cv - 4, 3, k % 2 ? "#ffd24d" : "#9fd7ff", 1.1);
    s += P(`M${cx},${ct} L${cx + cw + 8},${cv - 10} H${cx - cw - 8}Z`, "#e0675c", 2.6) + P(`M${cx},${ct} L${cx + 36},${cv - 10} H${cx - 36}Z`, "#f5ecd6", 2.2);
    let cs2 = `M${cx},${ct - 2} L${cx + 66},${ct + 44}`;
    for (let k = 0; k < 5; k++) { const x2 = cx + 66 - (132 * (k + 1)) / 5, xm = cx + 66 - (132 * (k + 0.5)) / 5; cs2 += ` Q${n1(xm)},${ct + 56 + (k % 2) * 7} ${n1(x2)},${ct + 44}`; }
    s += P(cs2 + "Z", "#f7f7f2", 2.2) + R(cx - 2.5, ct - 22, 5, 22, "#d4a843", 2) + C(cx, ct - 24, 6, "#ffd24d", 2) + snowEdge(cx - cw - 6, cv - 12, cx + cw + 6, cv - 12, 5, 7);
    // garland between carousel and tent
    s += L(`M${cx + cw},${cv - 4} Q${(cx + cw + tl) / 2 + 2},${cv + 30} ${tl - 8},${ey + 6}`, 7) + `<path d="M${cx + cw},${cv - 4} Q${(cx + cw + tl) / 2 + 2},${cv + 30} ${tl - 8},${ey + 6}" fill="none" stroke="#5f8a50" stroke-width="4" stroke-linecap="round"/>`;
    // right foreground: cocoa cart + snowy pine
    s += pine(660, 360, 150, "#4f7a55", "#f7f7f2", 2.6);
    const kx = 530, ky = 340;
    s += R(kx, ky, 104, 74, "#f6d6a8", 2.8, 6) + R(kx + 10, ky + 14, 84, 26, "#ffd98a", 2.2, 4) + R(kx - 6, ky + 66, 116, 10, "#c98478", 2.4, 3);
    for (const c of [[kx + 24, "#e0604f"], [kx + 46, "#9fd7ff"], [kx + 68, "#f29aa8"]]) s += P(`M${c[0] - 7},${ky + 22} H${c[0] + 7} L${c[0] + 5},${ky + 38} H${c[0] - 5}Z`, c[1], 1.6) + `<path d="M${c[0] - 2},${ky + 20} q-3,-6 1,-10" fill="none" stroke="#f6f0e6" stroke-width="2" stroke-linecap="round"/>`;
    s += R(kx + 10, ky + 48, 84, 12, "#e8a090", 0) + C(kx + 52, ky + 54, 5, "#fffaf2", 1.6);
    s += R(kx + 4, ky - 64, 5, 66, "#d4a843", 2) + R(kx + 95, ky - 64, 5, 66, "#d4a843", 2);
    s += P(`M${kx - 12},${ky - 58} Q${kx + 52},${ky - 92} ${kx + 116},${ky - 58} V${ky - 48} Q${kx + 106},${ky - 36} ${kx + 96},${ky - 48} Q${kx + 86},${ky - 36} ${kx + 76},${ky - 48} Q${kx + 66},${ky - 36} ${kx + 56},${ky - 48} Q${kx + 46},${ky - 36} ${kx + 36},${ky - 48} Q${kx + 26},${ky - 36} ${kx + 16},${ky - 48} Q${kx + 6},${ky - 36} ${kx - 4},${ky - 48} Q${kx - 8},${ky - 42} ${kx - 12},${ky - 48}Z`, "#9fc8e0", 2.6) + P(`M${kx - 12},${ky - 58} Q${kx + 52},${ky - 104} ${kx + 116},${ky - 58} Q${kx + 52},${ky - 86} ${kx - 12},${ky - 58}Z`, "#f7f7f2", 2.2);
    s += C(kx + 18, ky + 84, 14, "#a8743f", 2.6) + C(kx + 18, ky + 84, 4, "#d4a843", 1.6) + C(kx + 88, ky + 84, 14, "#a8743f", 2.6) + C(kx + 88, ky + 84, 4, "#d4a843", 1.6);
    s += pine(482, 456, 66, "#5f8a5a", "#f7f7f2", 2.2);
    // left foreground: gifts in the snow, lamp
    s += lamp(214, 452, 190, "#ffe08a", "#6a5a7a");
    s += gift(22, 418, 40, 34, "#9fd7ff", "#e0604f") + gift(58, 428, 34, 26, "#ffd24d", "#5f8a50") + gift(34, 394, 30, 24, "#f29aa8", "#fffaf2");
    s += pine(140, 470, 74, "#5f8a5a", "#f7f7f2", 2.2);
    s += snowEdge(10, 456, 110, 456, 6, 5);
    s += flakes(77, 110, 0, 480);
    return s;
  } };

  // ---------------------------------------------------------------- 4. Winter: Baba's snowy railway station
  S["winter-baba"] = { svg: () => {
    let s = R(0, 0, 680, 480, "#c8dfec", 0) + P("M0,206 Q340,196 680,208 V480 H0Z", "#f6dccb", 0);
    s += C(96, 96, 32, "#ffe8b8", 2.6);
    s += P("M20,128 Q60,116 104,122 Q140,112 180,122 Q150,132 104,130 Q60,138 20,128Z", "#f4f0ea", 2);
    s += L("M560,110 q5,-5 10,0 q5,-5 10,0 M598,96 q4,-4 8,0 q4,-4 8,0 M534,128 q4,-4 8,0 q4,-4 8,0", 1.6);
    // far snowy mountains
    s += P("M0,240 L70,176 L120,214 L196,150 L270,214 L330,184 L400,232 L470,168 L540,218 L610,172 L680,222 V480 H0Z", "#aebfd4", 2.4);
    s += P("M54,191 L70,176 L94,196 L84,192 L76,200 L66,192Z M176,168 L196,150 L224,174 L210,170 L200,180 L188,170Z M454,184 L470,168 L494,186 L482,184 L474,192 L464,184Z M592,188 L610,172 L634,190 L620,186 L612,194 L602,186Z", "#eef3f6", 1.8);
    // snowfield and far pines
    s += P("M0,262 Q340,246 680,262 V480 H0Z", "#eef3f6", 2.4);
    for (let i = 0; i < 18; i++) { const x = 6 + i * 40 + (i % 3) * 5; if (x > 430) continue; s += pine(x, 276 - (i % 2) * 6, 40 + (i % 3) * 10, "#8fa6b8", "#f4f6f8", 1.6, false); }
    // track
    s += R(0, 312, 680, 18, "#c9c2ba", 0) + P("M0,312 H680", "none", 0);
    for (let x = 4; x < 680; x += 20) s += R(x, 316, 10, 12, "#a88262", 1.4, 1);
    s += L("M0,318 H680 M0,326 H680", 2.4);
    // signal box (left, beyond the track)
    const bx = 170;
    s += R(bx, 224, 66, 90, "#e3c49a", 2.6) + R(bx, 224, 66, 38, "#c9705a", 0) + R(bx, 224, 66, 90, "none", 2.6) + R(bx + 6, 230, 54, 26, "#ffd98a", 2.2, 2) + L(`M${bx + 24},230 V256 M${bx + 42},230 V256`, 1.6);
    s += P(`M${bx - 10},226 L${bx + 33},196 L${bx + 76},226Z`, "#7d97b5", 2.6) + snowEdge(bx - 10, 226, bx + 33, 198, 9, 3) + snowEdge(bx + 33, 198, bx + 76, 226, 9, 3) + R(bx, 260, 66, 6, "#f7f7f2", 2, 2) + R(bx + 10, 276, 18, 36, "#9a6a4a", 2) + R(bx + 38, 278, 18, 16, "#ffd98a", 2);
    s += R(bx + 46, 186, 8, 18, "#a07058", 2) + R(bx + 44, 182, 12, 5, "#f7f7f2", 1.6, 2) + `<path d="M${bx + 50},178 q-6,-10 2,-18 q8,-8 0,-16" fill="none" stroke="#f4f0ea" stroke-width="3.5" stroke-linecap="round"/>`;
    // semaphore signal by the engine
    s += R(426, 150, 7, 168, "#5a6a8a", 2.2) + R(420, 312, 19, 8, "#5a6a8a", 2, 2) + P("M433,166 L470,156 L472,168 L434,176Z", "#e0604f", 2.2) + R(450, 160, 6, 10, "#f7f7f2", 0) + C(422, 170, 6, "#b8e08a", 2) + C(429, 146, 5, "#d4a843", 2) + L("M429,206 h-10 M429,240 h-10 M429,274 h-10", 2.2);
    // little steam train (right, facing left)
    const pu = [[520, 170, 19], [548, 142, 23], [584, 118, 26], [626, 102, 28], [668, 94, 28]];
    s += blob(pu, "#f5ecd6", 2.4) + pu.map((p) => E(p[0] + 6, p[1] + 8, p[2] * 0.5, p[2] * 0.35, "#e2dbd2", 0)).join("");
    s += R(660, 226, 34, 78, "#4f6688", 2.6, 3) + P("M660,228 Q676,210 694,214 V228Z", "#f7f7f2", 2.2);
    s += R(460, 294, 212, 11, "#5a4a46", 2.4, 2);
    s += R(480, 240, 118, 56, "#5d7aa0", 2.8, 26) + R(484, 282, 110, 8, "#4f6688", 0) + R(480, 240, 118, 56, "none", 2.8, 26);
    for (const b of [514, 552]) s += R(b, 241, 7, 54, "#d4a843", 2);
    s += P("M494,244 L498,204 H524 L528,244Z", "#4f6688", 2.6) + R(490, 198, 42, 10, "#4f6688", 2.4, 3) + P("M489,198 Q494,186 511,186 Q528,186 533,198 Q511,202 489,198Z", "#f7f7f2", 2);
    s += P("M560,242 Q560,222 574,222 Q588,222 588,242Z", "#d4a843", 2.4) + P("M560,232 Q562,218 574,218 Q586,218 588,232 Q574,236 560,232Z", "#f7f7f2", 1.8);
    s += R(468, 246, 22, 48, "#4f6688", 2.4, 7) + C(478, 258, 8, "#ffe08a", 2.2);
    s += R(594, 190, 70, 112, "#c96a5a", 2.8, 4) + R(606, 206, 32, 32, "#ffd98a", 2.4, 4) + L("M622,206 V238", 1.6) + R(600, 248, 60, 6, "#b05a4a", 0) + R(594, 190, 70, 112, "none", 2.8, 4);
    s += P("M584,192 Q626,176 674,184 V198 H584Z", "#7d5a4a", 2.6) + P("M582,190 Q596,174 630,172 Q666,170 676,182 Q630,186 582,190Z", "#f7f7f2", 2.2);
    s += P("M454,306 L474,282 V308Z", "#d4a843", 2.2) + R(452, 284, 14, 10, "#e0604f", 2, 2);
    s += C(492, 306, 12, "#5a4a46", 2.4) + C(492, 306, 4, "#d4a843", 1.4);
    for (const wx of [540, 592, 644]) s += C(wx, 298, 21, "#e0604f", 2.6) + C(wx, 298, 14, "none", 1.6) + C(wx, 298, 5, "#d4a843", 1.8) + L(`M${wx},284 V312 M${wx - 14},298 H${wx + 14}`, 1.4);
    s += R(532, 292, 120, 6, "#b8b2aa", 2.2, 3) + C(540, 295, 3, "#d4a843", 1.2) + C(592, 295, 3, "#d4a843", 1.2) + C(644, 295, 3, "#d4a843", 1.2);
    // platform
    s += P("M0,334 H680 V480 H0Z", "#e6d6bc", 2.6) + R(0, 334, 680, 9, "#f0e2a8", 2.4);
    s += [[90, 380, 80, 10], [520, 372, 120, 10], [340, 420, 130, 12], [600, 452, 70, 8], [200, 466, 90, 8]].map((e) => E(e[0], e[1], e[2], e[3], "#f7f7f2", 0)).join("");
    s += [[40, 360], [140, 394], [460, 352], [560, 410], [250, 380], [420, 470], [640, 380]].map((p, i) => `<path d="M${p[0]},${p[1]} h${30 + (i % 3) * 8}" stroke="#d4c0a0" stroke-width="2" stroke-linecap="round"/>`).join("");
    // station building, canopy, sign and clock (left foreground)
    s += R(154, 210, 7, 238, "#7d5a4a", 2.2) + R(150, 440, 15, 8, "#7d5a4a", 2, 2);
    s += R(-10, 120, 104, 330, "#f2dfc0", 2.8) + R(-10, 300, 104, 150, "#d9b48c", 0) + R(-10, 120, 104, 330, "none", 2.8);
    s += R(10, 140, 60, 50, "#ffd98a", 2.4, 25) + L("M40,140 V190 M10,168 H70", 1.6) + R(6, 188, 68, 5, "#f7f7f2", 2, 2);
    s += R(16, 320, 56, 110, "#7d97b5", 2.6, 4) + R(24, 332, 40, 34, "#ffd98a", 2) + C(62, 384, 3, "#d4a843", 1.2);
    s += P("M-10,196 H180 L172,214 H-10Z", "#c96a5a", 2.6) + snowEdge(-10, 196, 180, 196, 10, 7);
    let vd = "M-10,214 H172";
    for (let k = 0; k < 8; k++) { const x0 = 172 - k * 22.75, x1 = 172 - (k + 1) * 22.75; vd += ` Q${n1((x0 + x1) / 2)},228 ${n1(x1)},214`; }
    s += P(vd + "Z", "#f5ecd6", 2.2);
    s += L("M112,226 V240 M142,226 V240", 1.8) + R(100, 238, 54, 26, "#4f6688", 2.4, 5) + R(106, 243, 42, 16, "#f5ecd6", 0, 3) + C(127, 251, 4, "#d4a843", 0);
    s += C(44, 268, 15, "#fffaf2", 2.6) + L("M44,268 V258 M44,268 L51,272", 1.9) + R(40, 249, 8, 5, "#7d5a4a", 1.6, 2);
    s += lamp(214, 450, 150, "#ffe08a", "#4f6688");
    // bench with snow + trunks
    s += R(110, 388, 6, 34, "#7d5a4a", 2) + R(194, 388, 6, 34, "#7d5a4a", 2) + R(104, 380, 102, 10, "#c48e58", 2.4, 2) + R(104, 358, 102, 9, "#c48e58", 2.4, 2) + R(104, 368, 102, 8, "#c48e58", 2.4, 2) + snowEdge(104, 358, 206, 358, 5, 5) + snowEdge(104, 380, 206, 380, 4, 5);
    s += R(16, 436, 62, 34, "#c96a5a", 2.6, 4) + R(16, 446, 62, 5, "#a04e40", 0) + R(40, 430, 14, 8, "#d4a843", 1.8, 2) + R(26, 408, 46, 30, "#9fb4a0", 2.6, 4) + R(44, 404, 10, 6, "#d4a843", 1.6, 2) + snowEdge(26, 408, 72, 408, 4, 3) + R(16, 436, 62, 34, "none", 2.6, 4);
    // right foreground: snowy pine, milk churns
    // luggage trolley with parcels
    s += L("M560,424 L586,388", 4) + R(580, 382, 16, 7, "#7d5a4a", 2, 3) + R(466, 418, 100, 11, "#c48e58", 2.4, 3) + C(482, 436, 9, "#5a4a46", 2.2) + C(482, 436, 3, "#d4a843", 0) + C(548, 436, 9, "#5a4a46", 2.2) + C(548, 436, 3, "#d4a843", 0);
    s += R(474, 384, 38, 34, "#e3c49a", 2.4, 3) + L("M493,384 V418 M474,400 H512", 1.6) + R(514, 394, 44, 24, "#c9705a", 2.4, 3) + R(532, 394, 8, 24, "#e8a090", 0) + R(514, 394, 44, 24, "none", 2.4, 3);
    s += R(482, 360, 26, 24, "#9fb4a0", 2.2, 5) + R(482, 366, 26, 4, "#c9d6c4", 0) + R(482, 360, 26, 24, "none", 2.2, 5) + snowEdge(482, 360, 508, 360, 4, 3) + snowEdge(514, 394, 558, 394, 4, 3);
    s += pine(628, 480, 150, "#4f7a55", "#f7f7f2", 2.6);
    s += R(586, 414, 26, 44, "#c9d2dc", 2.4, 6) + R(591, 406, 16, 10, "#c9d2dc", 2.2, 3) + R(586, 428, 26, 5, "#a8b4c0", 0) + R(614, 422, 24, 38, "#c9d2dc", 2.4, 6) + R(618, 414, 16, 10, "#c9d2dc", 2.2, 3) + R(614, 434, 24, 5, "#a8b4c0", 0);
    s += P("M589,408 Q599,400 609,408Z", "#f7f7f2", 1.6) + P("M616,416 Q626,408 636,416Z", "#f7f7f2", 1.6);
    s += flakes(19, 70, 0, 480);
    return s;
  } };

  // ---------------------------------------------------------------- 5. Winter: Leelee's quiet bamboo grove
  // a leaning bamboo stalk from (xb,yb) up to (xt,yt), with node rings and a light edge
  function stalk(xb, yb, xt, yt, w, col, node, hi, sw = 2.2) {
    const h = w / 2;
    let t = P(`M${n1(xb - h)},${yb} L${n1(xt - h)},${yt} L${n1(xt + h)},${yt} L${n1(xb + h)},${yb}Z`, col, sw);
    if (hi) t += P(`M${n1(xb - h + w * 0.2)},${yb} L${n1(xt - h + w * 0.2)},${yt} L${n1(xt - h + w * 0.42)},${yt} L${n1(xb - h + w * 0.42)},${yb}Z`, hi, 0);
    const len = yb - yt, step = 40 + w * 1.4;
    for (let d = step * 0.6 + (xb % 17); d < len - 8; d += step) {
      const f = d / len, x = xb + (xt - xb) * f, y = yb - d;
      t += `<path d="M${n1(x - h - 1.5)},${n1(y)} H${n1(x + h + 1.5)}" stroke="${O}" stroke-width="${n1(sw)}" stroke-linecap="round"/><path d="M${n1(x - h + 1)},${n1(y + 2.6)} H${n1(x + h - 1)}" stroke="${node}" stroke-width="2"/>`;
    }
    return t;
  }
  // a drooping spray of slender leaves from a twig, with a pillow of snow on top
  function spray(x, y, dir, sc, col, seed, snow = true, sw = 1.7) {
    const r = rnd(seed), tx = x + dir * 14 * sc, ty = y - 6 * sc;
    let t = L(`M${n1(x)},${n1(y)} Q${n1(x + dir * 8 * sc)},${n1(y - 2 * sc)} ${n1(tx)},${n1(ty)}`, sw);
    const nL = 4 + Math.floor(r() * 2);
    for (let k = 0; k < nL; k++) {
      const a = (12 + k * 17 + r() * 8) * Math.PI / 180, len = (26 + r() * 12) * sc, wd = (4 + r() * 1.5) * sc;
      const ex = tx + dir * Math.cos(a) * len, ey = ty + Math.sin(a) * len, mx = (tx + ex) / 2, my = (ty + ey) / 2, nx = -Math.sin(a) * wd * dir, ny = Math.cos(a) * wd;
      t += P(`M${n1(tx)},${n1(ty)} Q${n1(mx - nx)},${n1(my - ny)} ${n1(ex)},${n1(ey)} Q${n1(mx + nx)},${n1(my + ny)} ${n1(tx)},${n1(ty)}Z`, col, sw);
    }
    if (snow && r() > 0.35) { const q = sc * (0.5 + r() * 0.25), dx = dir * (4 + r() * 6) * sc; t += `<g transform="translate(${n1(dx)} ${n1(4 * sc)})">` + P(`M${n1(tx - dir * 6 * q)},${n1(ty + 2 * q)} Q${n1(tx - dir * 4 * q)},${n1(ty - 8 * q)} ${n1(tx + dir * 8 * q)},${n1(ty - 6 * q)} Q${n1(tx + dir * 24 * q)},${n1(ty - 4 * q)} ${n1(tx + dir * 26 * q)},${n1(ty + 6 * q)} Q${n1(tx + dir * 14 * q)},${n1(ty + 4 * q)} ${n1(tx - dir * 6 * q)},${n1(ty + 2 * q)}Z`, "#f7f7f2", sw) + "</g>"; }
    return t;
  }
  function stoneLantern(x, y, k) {
    let t = E(x, y, 40 * k, 8 * k, "#d8e2ec", 0) + R(x - 30 * k, y - 12 * k, 60 * k, 12 * k, "#b8bcc4", 2.4, 3) + R(x - 9 * k, y - 66 * k, 18 * k, 54 * k, "#c9ccd2", 2.4) + R(x - 26 * k, y - 78 * k, 52 * k, 12 * k, "#b8bcc4", 2.4, 3);
    t += R(x - 20 * k, y - 114 * k, 40 * k, 36 * k, "#c9ccd2", 2.4) + R(x - 11 * k, y - 106 * k, 22 * k, 22 * k, "#ffd98a", 2.2, 2) + L(`M${x},${n1(y - 106 * k)} V${n1(y - 84 * k)}`, 1.6);
    t += P(`M${n1(x - 42 * k)},${n1(y - 112 * k)} Q${n1(x - 20 * k)},${n1(y - 122 * k)} ${x},${n1(y - 140 * k)} Q${n1(x + 20 * k)},${n1(y - 122 * k)} ${n1(x + 42 * k)},${n1(y - 112 * k)} Q${x},${n1(y - 117 * k)} ${n1(x - 42 * k)},${n1(y - 112 * k)}Z`, "#a8acb4", 2.4);
    t += P(`M${n1(x - 40 * k)},${n1(y - 116 * k)} Q${n1(x - 32 * k)},${n1(y - 134 * k)} ${x},${n1(y - 150 * k)} Q${n1(x + 32 * k)},${n1(y - 134 * k)} ${n1(x + 40 * k)},${n1(y - 116 * k)} Q${n1(x + 27 * k)},${n1(y - 108 * k)} ${n1(x + 13 * k)},${n1(y - 117 * k)} Q${x},${n1(y - 110 * k)} ${n1(x - 14 * k)},${n1(y - 117 * k)} Q${n1(x - 27 * k)},${n1(y - 108 * k)} ${n1(x - 40 * k)},${n1(y - 116 * k)}Z`, "#f7f7f2", 2.2);
    t += C(x, y - 154 * k, 6 * k, "#f7f7f2", 2) + R(x - 26 * k, y - 80 * k, 52 * k, 5 * k, "#f7f7f2", 1.8, 2);
    return t;
  }
  S["winter-leelee"] = { svg: () => {
    let s = R(0, 0, 680, 480, "#cfdde6", 0) + P("M0,118 Q340,108 680,120 V480 H0Z", "#dce6eb", 0) + P("M0,206 Q340,198 680,208 V480 H0Z", "#efe3e3", 0);
    // far hills and a little shrine roof in the mist
    s += P("M0,250 Q120,214 240,236 Q340,214 450,232 Q560,210 680,236 V480 H0Z", "#c9d6de", 2);
    s += R(468, 236, 50, 34, "#d8d0cc", 1.8) + P("M452,240 Q470,236 478,222 H508 Q516,236 534,240 Q493,234 452,240Z", "#b6b9c6", 1.8) + P("M456,239 Q472,234 480,222 H506 Q514,234 530,239 Q514,232 493,232 Q472,232 456,239Z", "#f4f6f8", 1.4) + R(486, 250, 14, 20, "#f2d49a", 1.6);
    // far pale grove: clumps with misty gaps
    const fr = rnd(31);
    for (const c of [[24, 3], [96, 2], [176, 3], [262, 1], [436, 1], [512, 3], [590, 2], [656, 3]]) for (let k = 0; k < c[1]; k++) {
      const x = c[0] + k * (8 + fr() * 8), lean = (fr() - 0.5) * 22, top = (x > 150 && x < 530 ? 108 : 34) + fr() * 50;
      s += stalk(x, 296, x + lean, top, 4 + fr() * 3, "#c2d1d6", "#d6e2e4", null, 1.2);
      if (fr() > 0.3) { const y = top + 30 + fr() * 60; if (!inBanner(x + lean, y, 40)) s += spray(x + lean * 0.6, y, fr() > 0.5 ? 1 : -1, 0.55, "#b4c6c4", 300 + Math.round(x), true, 1.1); }
    }
    s += P("M0,264 Q90,254 170,260 Q260,250 340,258 Q430,248 510,256 Q600,248 680,260 V300 H0Z", "#edecef", 0);
    // mid grove
    s += P("M0,296 Q170,282 340,290 Q510,280 680,292 V480 H0Z", "#e6edf1", 2.2);
    const mr = rnd(47);
    for (const c of [[30, 3, 6], [150, 2, -8], [214, 1, 10], [478, 1, -10], [528, 3, 8], [632, 2, -6]]) for (let k = 0; k < c[1]; k++) {
      const x = c[0] + k * (10 + mr() * 10), lean = c[2] + (mr() - 0.5) * 10, w = 6 + mr() * 6, top = (x > 150 && x < 530 ? 98 : 10) + mr() * 30;
      s += stalk(x, 318, x + lean, top, w, "#a2bea0", "#bcd4b8", "#b6cfb2", 1.8);
      for (const f of [0.35, 0.6, 0.82]) { if (mr() < 0.35) continue; const y = 318 - (318 - top) * f, xx = x + lean * f; if (inBanner(xx, y, 40)) continue; s += spray(xx, y, mr() > 0.5 ? 1 : -1, 0.8 + mr() * 0.2, "#93b48e", 500 + Math.round(xx + y), true, 1.5); }
    }
    // snowy ground
    s += P("M0,322 Q340,306 680,324 V480 H0Z", "#eef3f6", 2.5);
    s += [[100, 360, 100, 9], [560, 410, 110, 9], [190, 452, 80, 8], [620, 462, 70, 8]].map((e) => E(e[0], e[1], e[2], e[3], "#d8e2ec", 0)).join("");
    // frozen pond with a bamboo water spout
    s += E(492, 364, 132, 24, "#f7f7f2", 2.4) + E(492, 366, 118, 17, "#bfe0ee", 2.4) + `<path d="M418,362 Q462,357 506,360 M470,372 Q516,368 560,370 M532,360 l18,-2" fill="none" stroke="#e6f4f8" stroke-width="3" stroke-linecap="round"/>`;
    s += [[378, 358, 10, 6], [602, 352, 13, 8], [618, 368, 9, 6], [588, 372, 7, 4]].map((e) => E(e[0], e[1], e[2], e[3], "#b8bcc4", 2) + E(e[0] - 1, e[1] - e[3] + 1, e[2] * 0.8, e[3] * 0.5, "#f7f7f2", 0)).join("");
    // stepping stones to the front
    s += [[338, 334, 14, 4], [324, 352, 18, 5], [350, 374, 22, 6], [322, 400, 26, 7], [356, 430, 30, 8], [328, 464, 36, 9]].map((e) => E(e[0], e[1], e[2], e[3], "#c9cfd6", 2) + E(e[0], e[1] - e[3] * 0.3, e[2] * 0.75, e[3] * 0.45, "#f7f7f2", 0)).join("");
    // rope of red paper lanterns between the near stalks
    const ra = [138, 120], rb = [340, 182], rc = [582, 132];
    s += L(`M${ra[0]},${ra[1]} Q${rb[0]},${rb[1]} ${rc[0]},${rc[1]}`, 1.8);
    for (const t of [0.13, 0.28, 0.72, 0.87]) { const p = qpt(ra, rb, rc, t); s += paperLantern(p[0], p[1] + 17, 12); }
    // near bamboo: a cluster at each side, leaning a little
    const near = [[12, 6, 26], [46, -8, 12], [122, 16, 18], [604, -20, 15], [656, -4, 27]];
    for (const b of near) s += stalk(b[0], 490, b[0] + b[1], -12, b[2], "#7fa860", "#9cc07a", "#98bf76", 2.6);
    const nr = rnd(77);
    for (const b of near) for (const f of [0.2, 0.42, 0.66, 0.84]) { const y = 490 - 500 * f + nr() * 20, x = b[0] + b[1] * f, dir = b[0] < 340 ? 1 : -1; if (b[0] > 500 && y > 300 || b[0] < 100 && y > 330) continue; s += spray(x + dir * b[2] * 0.45, y, dir, 1.25, "#6e9a52", 900 + Math.round(y), true, 2); }
    // stone lanterns and a snowy bench
    s += stoneLantern(186, 454, 1) + stoneLantern(546, 452, 0.72);
    s += R(30, 408, 6, 28, "#8a5a3a", 2) + R(134, 408, 6, 28, "#8a5a3a", 2) + R(20, 398, 128, 12, "#b8814c", 2.4, 3) + R(26, 408, 116, 4, "#9a6a46", 0) + snowEdge(20, 398, 148, 398, 6, 5);
    // snowy rocks
    for (const r of [[132, 466, 16, 9], [104, 474, 10, 6], [212, 470, 12, 6], [580, 470, 14, 8], [470, 400, 12, 6]]) s += E(r[0], r[1], r[2], r[3], "#b8bcc4", 2.2) + P(`M${r[0] - r[2] * 0.9},${n1(r[1] - r[3] * 0.2)} Q${r[0] - r[2] * 0.5},${n1(r[1] - r[3] * 1.4)} ${r[0]},${n1(r[1] - r[3] * 1.2)} Q${r[0] + r[2] * 0.6},${n1(r[1] - r[3] * 1.4)} ${r[0] + r[2] * 0.9},${n1(r[1] - r[3] * 0.2)} Q${r[0]},${n1(r[1] - r[3] * 0.5)} ${r[0] - r[2] * 0.9},${n1(r[1] - r[3] * 0.2)}Z`, "#f7f7f2", 1.8);
    // camellia bush, bottom left
    s += blob([[10, 462, 30], [50, 452, 30], [84, 470, 24], [-6, 486, 26], [40, 486, 24]], "#4f7a55");
    s += [[30, 448, 12], [64, 462, 10], [6, 470, 9]].map((c) => E(c[0], c[1], c[2], c[2] * 0.6, "#5f8c5f", 0)).join("");
    s += P("M-10,446 Q8,428 30,436 Q48,424 70,432 Q84,436 80,446 Q60,440 46,446 Q26,440 10,450 Q0,446 -10,446Z", "#f7f7f2", 2);
    for (const f of [[22, 462], [58, 450], [80, 472], [40, 478], [2, 474]]) { for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; s += C(f[0] + Math.cos(a) * 4.6, f[1] + Math.sin(a) * 4.6, 4.2, "#e0604f", 1.4); } s += C(f[0], f[1], 3.4, "#ffd24d", 1.2); }
    // red-berry bush by the pond (right of the friend)
    s += blob([[486, 462, 16], [508, 452, 18], [528, 464, 15]], "#6f8f57", 2.4) + P("M470,456 Q486,438 504,440 Q520,432 540,446 Q526,446 508,450 Q490,448 470,456Z", "#f7f7f2", 1.8);
    for (const b of [[482, 462], [488, 468], [500, 458], [514, 466], [520, 458], [530, 470], [506, 472]]) s += C(b[0], b[1], 2.8, "#d9534a", 1.1);
    s += `<g transform="translate(-6 -10)">`;
    // snow-capped stone basin with a bamboo ladle, bottom right
    s += E(640, 472, 40, 10, "#d8e2ec", 0) + P("M606,446 Q606,476 640,478 Q674,476 674,446Z", "#b8bcc4", 2.6) + E(640, 446, 34, 10, "#c9ccd2", 2.6) + E(640, 447, 24, 6, "#9fc8dc", 2);
    s += P("M608,444 Q612,432 630,436 Q640,430 656,434 Q672,434 674,444 Q664,440 652,442 Q640,438 628,442 Q616,440 608,444Z", "#f7f7f2", 2) + L("M618,442 L668,428", 3.6) + `<path d="M618,442 L668,428" stroke="#c9b06a" stroke-width="1.6" stroke-linecap="round"/>` + R(612, 438, 10, 9, "#c9b06a", 1.8, 2);
        s += "</g>";
    s += flakes(53, 90, 0, 480);
    return s;
  } };
  // the drawing kit, for the later scene sets (card-scenes-c.js)
  (window.CARD_KIT = window.CARD_KIT || {}).b = { O, n1, sk, P, L, C, E, R, op, rnd, inBanner, blob, sparkle, stars, flakes, qpt, bulbs, pine, snowEdge, lamp, paperLantern,
    apple, basket, tuft, hayBale, firefly, leaf, gift, crescent, wreath, stalk, spray, stoneLantern };
})();
