/* Cozy Arcade Museum: the scenery kit of the 2026-12-27 glow-up (from the glow-up mock-ups, Mr. Picky reviewed):
 * the badlands (knobbly hoodoos with a scree foot, banded cliffs, sage, clouds), the entrance's five arch windows,
 * the statues (hand-carved WOOD until a collection is complete, then bright brass GOLD), the floors, ropes, banners and
 * the Dinosaur Hall's teal walls. Kept apart from the rooms' layouts (museum-art.js, museum-dino.js) so a later look
 * can be swapped in here without touching them.
 * Needs MUSEUM_FISH (museum-fish.js) and, for the fossils, FOSSIL_ART (../strata/js/dino-art.js) when called.
 * Sets window.MUSEUM_GLOW. */
(function () {
"use strict";
const INK = "#7a4e32", SOFT = "#9a6e50", CREAM = "#fffdf8", PAPER = "#fbf1dd", YEL = "#ffe08a";
const WOOD = "#8a5c40", WOOD2 = "#a06d4b", BRASS = "#e8c069", BRASS2 = "#cf9f45", GOLD = "#e0b04a";
const MARBLE = "#fbf6ee", WALL = "#f6e8cd", STONE = "#fdf3df";
const FONT = 'ui-rounded, "SF Pro Rounded", "Nunito", "Varela Round", "Segoe UI", system-ui, sans-serif';
const BEETLE = "../beetle-match/img/beetles/";
const S = (w = 2.5) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const T = (x, y, t, size, o = {}) => `<text x="${x}" y="${y}" font-family='${FONT}' font-size="${size}" font-weight="${o.w || 900}" fill="${o.fill || INK}" text-anchor="${o.a || "middle"}"${o.ls ? ` letter-spacing="${o.ls}"` : ""}>${t}</text>`;
const archD = (x0, x1, top, bot) => { const r = (x1 - x0) / 2; return `M${x0},${bot} V${top + r} A${r},${r} 0 0 1 ${x1},${top + r} V${bot} Z`; };
const MF = () => window.MUSEUM_FISH, FA = () => window.FOSSIL_ART;
const G = (tf, s) => `<g transform="${tf}">${s}</g>`;
const L2 = (d, c = INK, w = 1.6, op) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${op ? ` opacity="${op}"` : ""}/>`;
const P = (d, fill, w = 2.2) => `<path d="${d}" fill="${fill}" ${S(w)}/>`;
const F = (d, fill, op) => `<path d="${d}" fill="${fill}"${op ? ` opacity="${op}"` : ""}/>`;
const r1 = (n) => Math.round(n * 10) / 10;
let UID = 0; const uid = (p) => p + (++UID);
// a smooth closed path through points (Catmull-Rom), for knobbly rocks and leaf clumps
function smooth(pts, closed = true) {
  const n = pts.length, at = (i) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M${r1(pts[0][0])},${r1(pts[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) { const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    d += ` C${r1(p1[0] + (p2[0] - p0[0]) / 6)},${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)},${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${r1(p2[0])},${r1(p2[1])}`; }
  return d + (closed ? " Z" : "");
}
const cloud = (x, y, k = 1, kind = 0) => { const id = uid("cd"), d = kind === 1 ? "M-14,6 C-14,1 -6,0 -2,1 C2,-4 12,-4 16,0 C24,-2 34,0 36,4 C38,6 36,7 34,7 H-12 C-14,7 -14,7 -14,6 Z" : kind === 2 ? "M-2,6 C-6,6 -6,0 0,0 C1,-6 9,-7 12,-2 C16,-3 19,1 17,6 Z" : "M-4,8 C-12,8 -12,-2 -3,-2 C-2,-10 10,-13 15,-6 C19,-13 32,-12 33,-2 C41,-3 43,8 35,8 Z";
  return G(`translate(${x} ${y}) scale(${k})`, `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="#fffaf0"/><g clip-path="url(#${id})"><rect x="-20" y="${kind === 1 ? 4.6 : 5}" width="70" height="6" fill="#e3eef0"/></g>`); };
// sage brush: a grey-green clump with a shade side and a few twigs
const sage = (x, y, k = 1) => G(`translate(${x} ${y}) scale(${k})`, `${L2("M0,0 L-7,-8 M0,0 L-2,-11 M0,0 L4,-10 M0,0 L9,-6 M-4,-4 L-10,-6 M2,-5 L7,-12", "#8a6e55", 1.5)}
  ${[[-9, -8, 3.4], [-4, -12, 3.2], [3, -12, 3.6], [9, -8, 3.2], [-11, -5, 2.6], [7, -13, 2.4], [0, -8, 3]].map(([a, b, r], i) => `<ellipse cx="${a}" cy="${b}" rx="${r}" ry="${r1(r * .8)}" fill="${i % 3 === 1 ? "#7d8f6e" : "#97a98a"}" stroke="${INK}" stroke-width="1.2"/>`).join("")}
  <path d="M-12,0 H12" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`);
const pebble = (x, y, rx = 3, c = "#d6b48e") => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${r1(rx * .62)}" fill="${c}" stroke="${INK}" stroke-width="1.2"/><path d="M${r1(x - rx * .5)},${r1(y - rx * .2)} q${r1(rx * .4)},-${r1(rx * .3)} ${r1(rx * .8)},0" fill="none" stroke="#efd8b8" stroke-width="1" stroke-linecap="round"/>`;

// ---------- a knobbly hoodoo: a banded rock column, bumpy sides, a flat angular caprock wider than the column ----------
function hoodoo3(x, base, h, w, o = {}) {
  const id = uid("hd"), top = base - h;
  const Lp = [[-1.2, 0], [-.92, -.14], [-1.0, -.3], [-.64, -.46], [-.8, -.63], [-.56, -.8], [-.52, -1]];
  const Rp = [[.52, -1], [.68, -.86], [.6, -.7], [.94, -.52], [.72, -.34], [.98, -.18], [1.2, 0]];
  const pts = [...Lp, ...Rp].map(([a, b]) => [x + a * w, base + b * h]);
  const d = smooth(pts.concat([[x, base + 1]]));
  let bands = "";
  const cols = o.cols || ["#f3d7b0", "#d98e63", "#f7e3c4", "#c9805c", "#e9c39a"];
  for (let i = 0; i < 6; i++) bands += `<rect x="${x - w - 2}" y="${r1(base - h * (.1 + i * .155))}" width="${w * 2 + 4}" height="${r1(h * (i % 2 ? .045 : .07))}" fill="${cols[i % cols.length]}"/>`;
  // light knobs on the left (the light comes from the left), shade on the right
  const lit = [[-.8, -.3], [-.62, -.56], [-.52, -.82]].map(([a, b]) => `<ellipse cx="${r1(x + a * w + w * .16)}" cy="${r1(base + b * h)}" rx="${r1(w * .12)}" ry="${r1(h * .05)}" fill="#f8e2c2"/>`).join("");
  const shade = `<path d="M${r1(x + w * .35)},${top} C${r1(x + w * .45)},${r1(base - h * .6)} ${r1(x + w * .4)},${r1(base - h * .3)} ${r1(x + w * .55)},${base} H${x + w + 4} V${top} Z" fill="#b5704e" opacity=".22"/>`;
  const capL = x - w * .98, capR = x + w * .92, ct = top - h * .02;
  const cap = `<path d="M${r1(capL)},${r1(ct + 2)} L${r1(capL + w * .18)},${r1(ct - 6)} L${r1(capR - w * .35)},${r1(ct - 8)} L${r1(capR)},${r1(ct - 3)} L${r1(capR - w * .06)},${r1(ct + 3)} L${r1(x + w * .1)},${r1(ct + 5)} Z" fill="#8f6a52" ${S(2)}/>
    <path d="M${r1(capL + w * .18)},${r1(ct - 6)} L${r1(capR - w * .35)},${r1(ct - 8)} L${r1(capR)},${r1(ct - 3)} L${r1(capL + w * .1)},${r1(ct - 1)} Z" fill="#a98a72"/>
    <path d="M${r1(capL)},${r1(ct + 2)} L${r1(capL + w * .1)},${r1(ct - 1)} L${r1(capR)},${r1(ct - 3)}" fill="none" ${S(1.4)}/>`;
  const scree = `<path d="M${r1(x - w * 2.4)},${base + 2} C${r1(x - w * 1.4)},${r1(base - h * .1)} ${r1(x + w * 1.4)},${r1(base - h * .1)} ${r1(x + w * 2.4)},${base + 2} Z" fill="#e2b88a" ${S(1.6)}/>`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>${scree}<path d="${d}" fill="#e7b987"/><g clip-path="url(#${id})">${bands}${lit}${shade}</g><path d="${d}" fill="none" ${S(2)}/>${cap}`;
}
// banded badlands cliffs: a stepped mesa outline, sediment bands, coal seam, erosion gullies
function cliffs(x0, x1, base, tops, o = {}) {
  const id = uid("cl");
  // skyline: each flat top gets soft scallops and, on longer tops, a V gully notch
  let d = `M${x0},${base}`, notches = [];
  tops.forEach(([x, y], i) => { d += ` L${x},${y}`; const nx = tops[i + 1]; if (!nx || Math.abs(nx[1] - y) > 1) return;
    const len = nx[0] - x; if (len < 30) return; const n = Math.max(2, Math.round(len / 22));
    for (let k = 1; k < n; k++) { const px = x + len * k / n; if (k === Math.floor(n / 2) && len > 50) { d += ` L${r1(px - 4)},${y + 1} L${r1(px)},${y + 7} L${r1(px + 4)},${y + 1}`; notches.push([px, y + 7]); } else d += ` Q${r1(px - len / n / 2)},${r1(y - 2.6)} ${r1(px)},${y}`; } });
  d += ` L${x1},${base} Z`;
  const ymin = Math.min(...tops.map((t) => t[1]));
  const bandC = o.cols || ["#f0d3aa", "#e2b88a", "#c98a68", "#f6e2c4", "#d9a67c", "#b9a39a"];
  const bh = o.bh || 12;
  let bands = ""; for (let y = ymin + bh * .6, i = 0; y < base; y += bh * (i % 2 ? 1.6 : 1), i++) { const th = i % 2 ? bh * .35 : bh * .6; let top = `M${x0},${r1(y)}`, bot = "";
    for (let x = x0; x <= x1 + 8; x += 8) top += ` L${x},${r1(y + 1.6 * Math.sin(x / 19 + i * 1.7))}`;
    for (let x = Math.ceil((x1 + 8) / 8) * 8; x >= x0; x -= 8) bot += ` L${x},${r1(y + th + 1.6 * Math.sin(x / 19 + i * 1.7))}`;
    bands += `<path d="${top}${bot} Z" fill="${bandC[i % bandC.length]}"/>`; }
  const gul = notches.map(([x, y]) => `<path d="M${r1(x - 4)},${y - 6} L${r1(x)},${y} L${r1(x + 4)},${y - 6} L${r1(x + 6)},${Math.min(base, y + 30)} L${r1(x - 6)},${Math.min(base, y + 30)} Z" fill="#b5704e" opacity=".22"/>${L2(`M${r1(x)},${y} L${r1(x - 1)},${Math.min(base, y + 26)}`, "#b8775a", 1.2, .6)}`).join("");
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="#e8bd90"/><g clip-path="url(#${id})">${bands}${gul}</g><path d="${d.replace(/ Z$/, "")}" fill="none" ${S(2)}/>`;
}
// the whole badlands view, in absolute units: sky, sun, shaped clouds, far cliffs, a grey bentonite mound, hoodoos,
// the ground with cracks, pebbles and sage brush
function badlands2(x, y, w, h, o = {}) {
  const b = y + h, gy = o.ground || b - h * .22;
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#cfe3e6"/><rect x="${x}" y="${r1(y + h * .42)}" width="${w}" height="${r1(h * .3)}" fill="#dcebe8"/>`;
  if (o.sun !== false) s += `<circle cx="${r1(x + w * (o.sunX || .78))}" cy="${r1(y + h * (o.sunY || .2))}" r="${r1(Math.min(w, h) * .075)}" fill="#ffe08a"/>`;
  (o.clouds || [[.12, .16, 1], [.5, .3, .8]]).forEach(([a, c, k, kd]) => { s += cloud(r1(x + w * a), r1(y + h * c), k, kd || 0); });
  // far cliffs, then a nearer lower ridge
  s += cliffs(x - 4, x + w + 4, gy + 4, o.far || [[x - 4, y + h * .5], [x + w * .1, y + h * .5], [x + w * .14, y + h * .44], [x + w * .34, y + h * .44], [x + w * .38, y + h * .5], [x + w * .55, y + h * .52], [x + w * .6, y + h * .42], [x + w * .82, y + h * .42], [x + w * .86, y + h * .48], [x + w + 4, y + h * .48]].map(([a, c]) => [r1(a), r1(c)]), { bh: o.bh || 12 });
  // a soft grey-lavender bentonite mound with its popcorn cracks
  if (o.mound !== false) { const mx = x + w * (o.moundX || .62), mw = w * (o.moundW || .3), md = smooth([[mx - mw, gy + 2], [mx - mw * .6, gy - h * .1], [mx - mw * .1, gy - h * .15], [mx + mw * .5, gy - h * .1], [mx + mw, gy + 2]], false);
    s += `<path d="${md} Z" fill="#cdbfb6" ${S(2)}/><path d="M${r1(mx - mw * .5)},${r1(gy - h * .05)} q6,-3 12,0 M${r1(mx + mw * .1)},${r1(gy - h * .09)} q6,-3 12,0 M${r1(mx - mw * .1)},${r1(gy - h * .02)} q5,-2 10,0" fill="none" stroke="#b3a59c" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M${r1(mx - mw * .9)},${gy} C${r1(mx - mw * .5)},${r1(gy - h * .05)} ${r1(mx + mw * .3)},${r1(gy - h * .04)} ${r1(mx + mw * .95)},${gy} Z" fill="#e2b88a"/>`; }
  // the ground: two flat tones, cracks, pebbles, sage
  s += `<path d="M${x - 4},${gy} C${x + w * .3},${gy - 4} ${x + w * .6},${gy + 3} ${x + w + 4},${gy - 2} V${b + 4} H${x - 4} Z" fill="#efd3ad" ${S(2)}/>
    <path d="M${x - 4},${r1(gy + (b - gy) * .55)} C${x + w * .35},${r1(gy + (b - gy) * .45)} ${x + w * .65},${r1(gy + (b - gy) * .62)} ${x + w + 4},${r1(gy + (b - gy) * .5)} V${b + 4} H${x - 4} Z" fill="#e6c49a"/>`;
  (o.hoodoos || []).forEach(([a, hh, ww]) => { s += hoodoo3(r1(x + w * a), gy + 3, hh, ww); });
  (o.cracks || [[.1, .3], [.45, .7], [.72, .35], [.9, .75]]).forEach(([a, c]) => { const cx = x + w * a, cy = gy + (b - gy) * c; s += L2(`M${r1(cx - 9)},${r1(cy)} l5,-2 l4,3 l6,-1 M${r1(cx)},${r1(cy + 1)} l1,4`, "#c99f74", 1.3); });
  (o.pebbles || [[.06, .5, 3], [.3, .82, 2.4], [.55, .4, 2.6], [.8, .86, 3], [.95, .45, 2.2]]).forEach(([a, c, r]) => { s += pebble(r1(x + w * a), r1(gy + (b - gy) * c), r); });
  (o.sage || [[.2, .45, .9], [.9, .38, .75]]).forEach(([a, c, k]) => { s += sage(r1(x + w * a), r1(gy + (b - gy) * c), k); });
  return s;
}

// ---------- statues: a marble pedestal with walnut cap and foot, a brass progress plate; the figure is the real drawing
// turned to carved WOOD (set not finished) or GOLD (set complete) ----------
// per-figure carving: grain that follows the form, plus hard chisel facets (light left, shade right)
// the gold statues' white shine (a stroke and a dot, in the figure's own space) and where their sparkles twinkle
// the gold statues' shine: one smooth white lens on the open, lit (upper-left) part of each figure (the fish's body,
// the cupcake's middle swirl, the beetle's left wing case, the skull's crown), kept 2 units inside the outline and clear
// of every carved line; the cupcake adds one dot of light on its cherry. [start, bend, end, thickness] in figure units.
const SHINE = { plant: [[-4.6, -36.5], [-5.6, -40.6], [-2.4, -43], 1.1], fish: [[-12.8, -24.6], [-10.6, -28.2], [-4.4, -28.1], 1.8], cupcake: [[-13.6, -19.8], [-13, -22.4], [-10.6, -22.6], 1.3, [-.4, -40, .9]],
  beetle: [[-5.8, -10], [-6.2, -15.4], [-4.6, -17.2], 1.2], skull: [[6, -22.6], [10.5, -25], [15.2, -22.8], 1.5],
  pastry: [[-4.6, -37.6], [-4.4, -39.4], [-2.4, -40.4], 1] };
function shineLens(k) {
  if (!SHINE[k]) return "";
  const [[x0, y0], [cx, cy], [x1, y1], t, dot] = SHINE[k], L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L * t, ny = (x1 - x0) / L * t;
  return `<path d="M${x0},${y0} Q${r1(cx - nx)},${r1(cy - ny)} ${x1},${y1} Q${r1(cx + nx)},${r1(cy + ny)} ${x0},${y0} Z" fill="#ffffff"/>${dot ? `<circle cx="${dot[0]}" cy="${dot[1]}" r="${dot[2]}" fill="#ffffff"/>` : ""}`;
}
// where the sparkles twinkle: always in the open air around a figure, never on its outline or face
const SPARK = { pastry: [[-26, -40, .75], [22, -46, .7], [27, -14, .6]], plant: [[-24, -42, .75], [22, -44, .7], [26, -12, .6]], fish: [[-19, -36, .8], [26, -38, .7], [-25, -12, .7]], cupcake: [[-24, -40, .8], [16, -40, .7], [24, -10, .7]],
  beetle: [[-20, -36, .7], [21, -37, .7], [24, -8, .6]], skull: [[-22, -32, .7], [24, -34, .75], [31, -14, .6]] };
// every statue's face, drawn once over the finished figure in ONE ink per material (Jaime: the faces were all different
// shades, and the gold beetle had a second face): the gold fish's dark brass on gold, one dark walnut on wood. The
// beetle's sits exactly over his sticker's own small face; the fish's and cupcake's carvings have no face of their own;
// the skull has none (a socket, no eyeball).
const FACE_INK = { gold: "#6e4a24", wood: "#56331d" };
const FACE = {
  pastry: (c) => `<circle cx="-2.4" cy="-32.4" r="1.05" fill="${c}"/><circle cx="2.4" cy="-32.4" r="1.05" fill="${c}"/><path d="M-1.3,-30.4 Q0,-29.3 1.3,-30.4" fill="none" stroke="${c}" stroke-width="1" stroke-linecap="round"/>`,
  fish: (c) => `<circle cx="-9" cy="-22.5" r="1.7" fill="${c}"/><path d="M-12.4,-17.4 Q-10.6,-15.7 -8.8,-17.2" fill="none" stroke="${c}" stroke-width="1.25" stroke-linecap="round"/>`,
  cupcake: (c) => `<circle cx="-3.6" cy="-10.6" r="1.3" fill="${c}"/><circle cx="3.6" cy="-10.6" r="1.3" fill="${c}"/><path d="M-1.6,-8.2 Q0,-6.8 1.6,-8.2" fill="none" stroke="${c}" stroke-width="1.15" stroke-linecap="round"/>`,
  beetle: (c) => `<ellipse cx="-1.39" cy="-24.97" rx=".72" ry="1" fill="${c}"/><ellipse cx="1.39" cy="-24.97" rx=".72" ry="1" fill="${c}"/><path d="M-.62,-24.12 Q0,-23.35 .62,-24.12" fill="none" stroke="${c}" stroke-width=".55" stroke-linecap="round"/>`,
};
const SPARK_D = "M0,-4 Q.5,-.5 4,0 Q.5,.5 0,4 Q-.5,.5 -4,0 Q-.5,-.5 0,-4 Z";
const CARVE = {
  pastry: { grain: [], lit: "M-22,-10 C-22,-18 -16,-26 -8,-30 L-6,-20 L-14,-12 Z", dark: "M8,-12 L22,-12 L20,-6 L8,-6 Z" },
  plant: { grain: ["M0,-18 L0,-42", "M-4,-18 C-10,-22 -16,-26 -22,-28", "M4,-18 C10,-21 16,-24 22,-26"],
    lit: "M-24,-30 C-20,-36 -12,-38 -6,-36 L-8,-24 L-16,-20 Z", dark: "M6,-22 C12,-20 18,-22 24,-28 L22,-18 L8,-14 Z" },
  fish: { grain: ["M-18,-18 C-10,-28 6,-28 12,-18", "M-20,-12 C-10,-22 6,-22 14,-12", "M-20,-6 C-10,-14 6,-14 14,-6", "M14,-20 C20,-24 24,-26 26,-30", "M14,-10 C20,-8 24,-4 26,0"],
    lit: "M-22,-14 C-20,-24 -10,-30 -2,-30 L-8,-20 Z", dark: "M8,-6 C12,-12 14,-18 12,-24 L18,-12 L10,-2 Z" },
  cupcake: { grain: ["M-14,-26 C-6,-31 6,-31 14,-26", "M-17,-20 C-6,-25 6,-25 17,-20", "M-10,-33 C-4,-37 4,-37 10,-33", "M-12,-12 L-9,0", "M-5,-12 L-4,0", "M3,-12 L3,0", "M10,-12 L8,0"],
    lit: "M-18,-20 C-17,-28 -10,-34 -4,-36 L-8,-24 L-14,-16 Z", dark: "M10,-14 L18,-18 L14,-4 L8,-2 Z" },
  beetle: { grain: ["M-2,-26 C-6,-18 -6,-10 -3,-3", "M-8,-24 C-12,-16 -12,-9 -8,-4", "M2,-26 C6,-18 6,-10 3,-3", "M8,-24 C12,-16 12,-9 8,-4"],
    lit: "M-12,-24 C-14,-16 -12,-8 -8,-4 L-4,-10 L-6,-22 Z", dark: "M6,-22 C10,-16 12,-10 9,-4 L13,-8 L14,-18 Z" },
  skull: { grain: ["M-14,-26 C-6,-31 10,-31 20,-26", "M-18,-20 C-8,-26 10,-26 22,-20", "M-22,-12 C-14,-16 -4,-17 6,-16", "M-10,-6 C0,-4 10,-4 18,-6"],
    lit: "M-22,-20 C-18,-28 -8,-31 0,-31 L-6,-24 L-16,-16 Z", dark: "M16,-24 C22,-20 24,-14 22,-8 L14,-12 Z" },
};
// the wood cupcake is its own carving (the sticker's small details tangled with the grain, Jaime 2026-12-27): a fluted
// wrapper with carved ridges, a three-tier swirl of frosting with a carved groove on each tier, a cherry, and a face
// carved into the wrapper. Feet at 0,0, about 42 tall; flat walnut tones, the house outline, light from the left.
function woodCupcake(gold) {   // gold: the same carving in paler tones, for the brass filter
  const [L1, M, D, DK] = gold ? ["#fff4d8", "#efd49e", "#a8743c", "#6e4428"] : ["#e2b27a", "#c48e58", "#a06a3c", "#6e4428"];
  const tier = (x0, x1, y0, y1, col) => `<path d="M${x0},${y1} C${x0 - 2},${y1 - (y1 - y0) * .9} ${x0 + 3},${y0} ${(x0 + x1) / 2},${y0} C${x1 - 3},${y0} ${x1 + 2},${y1 - (y1 - y0) * .9} ${x1},${y1} C${x1 - 6},${y1 + 2.4} ${x0 + 6},${y1 + 2.4} ${x0},${y1} Z" fill="${col}" ${S(1.8)}/>`;
  const groove = (x0, x1, y) => `<path d="M${x0},${y} C${x0 + (x1 - x0) * .3},${y + 2.6} ${x0 + (x1 - x0) * .7},${y + 2.6} ${x1},${y - .6}" fill="none" stroke="${D}" stroke-width="1.4" stroke-linecap="round"/>`;
  const wrap = "M-13,-17 L13,-17 L10,0 L-10,0 Z";
  let flutes = ""; [-8, -4, 0, 4, 8].forEach((fx) => { flutes += `<path d="M${fx},-16 L${r1(fx * .78)},-1" stroke="${D}" stroke-width="1.5" stroke-linecap="round"/><path d="M${fx + 1.3},-16 L${r1(fx * .78 + 1.1)},-1" stroke="${L1}" stroke-width="1" stroke-linecap="round"/>`; });
  return `<g transform="translate(0 -1)">
    <path d="${wrap}" fill="${M}"/><path d="M5,-17 L13,-17 L10,0 L4,0 Z" fill="${D}" opacity=".55"/>${flutes}<path d="${wrap}" fill="none" ${S(1.8)}/>
    ${tier(-16, 16, -25, -16, M)}${groove(-12, 11, -19.5)}<path d="M-13,-19 C-12,-22 -9,-24 -6,-24.4" fill="none" stroke="${L1}" stroke-width="1.6" stroke-linecap="round"/>
    ${tier(-11.5, 11.5, -31.5, -24, M)}${groove(-8, 8, -27)}<path d="M-9,-26 C-8,-29 -6,-30.4 -3,-30.8" fill="none" stroke="${L1}" stroke-width="1.5" stroke-linecap="round"/>
    ${tier(-6.5, 6.5, -37, -30.5, M)}<path d="M-4.6,-32 C-4,-34.4 -2.4,-35.6 -.6,-35.8" fill="none" stroke="${L1}" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M1.5,-40.5 C2,-44 4,-46 6.5,-46.5" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M1.5,-40.5 C2,-44 4,-46 6.5,-46.5" fill="none" stroke="${D}" stroke-width="1.4" stroke-linecap="round"/>
    <circle cx="1" cy="-38.6" r="3.8" fill="${D}" ${S(1.7)}/><path d="M-.8,-40 a1.6,1.6 0 0 1 1.6,-1" fill="none" stroke="${L1}" stroke-width="1.1" stroke-linecap="round"/>
  </g>`;
}
// the wood fish, carved clean (Picky: the sticker's frilly fins went jagged in the grain): a round body leaping off a
// carved wave, a three-lobed tail, one dorsal fin, scale grooves, and a carved eye and smile. Feet at 0,0.
function woodFish(gold) {   // gold: paler tones, so the brass filter reads as bright as the other gold statues
  const [L1, M, D, DK] = gold ? ["#fff4d8", "#efd49e", "#a8743c", "#6e4428"] : ["#e2b27a", "#c48e58", "#a06a3c", "#6e4428"];
  return `<g>
    <path d="M-9,0 C-9,-5 -4,-8 0,-8 C4,-8 9,-5 9,0 Z" fill="${D}" ${S(1.8)}/><path d="M-5,-3 C-3,-5 1,-5.4 3,-4.4" fill="none" stroke="${L1}" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M10,-22 C16,-30 22,-32 25,-30 C22,-26 21,-24 22,-22 C21,-20 22,-17 25,-13 C22,-11 16,-13 10,-19 Z" fill="${D}" ${S(1.8)}/>
    <path d="M14,-22 C17,-25 19,-27 21,-28 M14,-19 C17,-17 19,-15 21,-14" fill="none" stroke="${DK}" stroke-width="1.1" stroke-linecap="round" opacity=".6"/>
    <path d="M-8,-30 C-6,-38 2,-40 7,-35 C4,-33 1,-31 -1,-30 Z" fill="${D}" ${S(1.8)}/>
    <ellipse cx="-2" cy="-20.5" rx="14.5" ry="11.5" fill="${M}" ${S(1.9)}/>
    <path d="M-1,-30 C-9,-29 -14,-25 -15,-20" fill="none" stroke="${L1}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M2,-27 Q6,-23.5 2,-20 M6,-26 Q10,-22.5 6,-19 M2,-19 Q6,-15.5 2,-12 M6,-18 Q10,-14.5 6,-11" fill="none" stroke="${D}" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M-4,-14 C-2,-10 2,-9 4,-11 C1,-12 -1,-13 -2,-15 Z" fill="${D}" ${S(1.4)}/>
    <path d="M-1,-10 C-1,-9 0,-8.4 0,-8" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
  </g>`;
}
// the wood plant (the Conservatory, 2026-12-30): a fluted pot with a rolled rim, and three monstera leaves carved clean
// (a tall heart in the middle with two cuts a side, two arching out), each with a carved midrib. Feet at 0,0, no face.
function woodPlant(gold) {
  const [L1, M, D, DK] = gold ? ["#fff4d8", "#efd49e", "#a8743c", "#6e4428"] : ["#e2b27a", "#c48e58", "#a06a3c", "#6e4428"];
  // a leaf pointing up from its base, len long, w half wide, with a cut either side (cut: how deep, 0..1)
  const leaf = (tf, len, w, cut) => { const c = (sd, v) => `L${r1(sd * w * (1 - cut))},${r1(-len * v)} L${r1(sd * w * .98)},${r1(-len * (v + .1))}`;
    const d = `M0,0 C${r1(-w * .9)},${r1(-len * .08)} ${r1(-w * 1.05)},${r1(-len * .3)} ${r1(-w)},${r1(-len * .42)} ${c(-1, .46)} C${r1(-w * .9)},${r1(-len * .72)} ${r1(-w * .5)},${r1(-len * .92)} 0,${r1(-len)} C${r1(w * .5)},${r1(-len * .92)} ${r1(w * .9)},${r1(-len * .72)} ${r1(w * .98)},${r1(-len * .56)} L${r1(w * (1 - cut))},${r1(-len * .46)} L${r1(w)},${r1(-len * .42)} C${r1(w * 1.05)},${r1(-len * .3)} ${r1(w * .9)},${r1(-len * .08)} 0,0 Z`;
    return `<g transform="${tf}"><path d="${d}" fill="${M}"/><path d="M0,0 C${r1(w * .9)},${r1(-len * .08)} ${r1(w * 1.05)},${r1(-len * .3)} ${r1(w)},${r1(-len * .42)} L${r1(w * (1 - cut))},${r1(-len * .46)} L${r1(w * .98)},${r1(-len * .56)} C${r1(w * .9)},${r1(-len * .72)} ${r1(w * .5)},${r1(-len * .92)} 0,${r1(-len)} Z" fill="${D}" opacity=".45"/>
      <path d="M0,-1 L0,${r1(-len * .9)}" stroke="${D}" stroke-width="1.5" stroke-linecap="round"/><path d="M-1.2,-2 L-1.2,${r1(-len * .86)}" stroke="${L1}" stroke-width=".9" stroke-linecap="round"/>
      <path d="M0,${r1(-len * .3)} L${r1(-w * .62)},${r1(-len * .38)} M0,${r1(-len * .3)} L${r1(w * .62)},${r1(-len * .38)} M0,${r1(-len * .62)} L${r1(-w * .55)},${r1(-len * .7)} M0,${r1(-len * .62)} L${r1(w * .55)},${r1(-len * .7)}" stroke="${D}" stroke-width="1.1" stroke-linecap="round"/>
      <path d="${d}" fill="none" ${S(1.8)}/></g>`; };
  const pot = "M-11,-15 L11,-15 L8,0 L-8,0 Z";
  let flutes = ""; [-6, -2, 2, 6].forEach((fx) => { flutes += `<path d="M${fx},-14 L${r1(fx * .76)},-1" stroke="${D}" stroke-width="1.3" stroke-linecap="round"/>`; });
  return `<g transform="translate(0 -1)">
    <path d="M-1.6,-16 C-3,-20 -5,-22 -7,-23 M1.6,-16 C3,-19 5,-21 7,-22" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><path d="M-1.6,-16 C-3,-20 -5,-22 -7,-23 M1.6,-16 C3,-19 5,-21 7,-22" fill="none" stroke="${D}" stroke-width="1.6" stroke-linecap="round"/>
    ${leaf("translate(-4 -17) rotate(-58)", 18, 6.6, .5)}${leaf("translate(5 -15) rotate(62)", 14, 5.4, .45)}${leaf("translate(1 -17) rotate(10)", 29, 10.5, .58)}
    <path d="${pot}" fill="${M}"/><path d="M4,-15 L11,-15 L8,0 L3,0 Z" fill="${D}" opacity=".55"/>${flutes}<path d="${pot}" fill="none" ${S(1.8)}/>
    <rect x="-13" y="-18.5" width="26" height="5" rx="2" fill="${M}" ${S(1.7)}/><path d="M-10.5,-16.8 H2" stroke="${L1}" stroke-width="1.3" stroke-linecap="round"/>
  </g>`;
}
// the café's statue (2027-01-02): all the café's pastries, the cupcakes, Pudding & Co.'s cakes and Tartlet's tarts.
// Carved clean like the cupcake before it, feet at 0,0, about 48 tall, flat walnut tones, the house outline.
// A two-tier cake stand: a cupcake (with the old statue's carved face) on top, a cake slice and a tart on the lower
// plate (picked of two options, 2027-01-02: the hub's NOTES/statue-pastries-options.png). Gold shine: see SHINE.pastry (Jaime: gold statues are the exception).
function woodPastry(gold) {
  const [L1, M, D, DK] = gold ? ["#fff4d8", "#efd49e", "#a8743c", "#6e4428"] : ["#e2b27a", "#c48e58", "#a06a3c", "#6e4428"];
  const tier = (x0, x1, y0, y1, col) => `<path d="M${x0},${y1} C${x0 - 1.6},${r1(y1 - (y1 - y0) * .9)} ${x0 + 2.4},${y0} ${(x0 + x1) / 2},${y0} C${x1 - 2.4},${y0} ${x1 + 1.6},${r1(y1 - (y1 - y0) * .9)} ${x1},${y1} C${x1 - 4},${y1 + 2} ${x0 + 4},${y1 + 2} ${x0},${y1} Z" fill="${col}" ${S(1.7)}/>`;
  // a cupcake: wrapper from y0 (bottom) up h, half-width w at the top
  const cup = (cx, y0, w, s) => { const wt = w, wb = w * .78, yt = y0 - 9 * s; let fl = "";
    [-.6, -.2, .2, .6].forEach((f) => { fl += `<path d="M${r1(cx + f * wt)},${r1(yt + 1)} L${r1(cx + f * wb)},${r1(y0 - 1)}" stroke="${D}" stroke-width="1.3" stroke-linecap="round"/>`; });
    const wrap = `M${r1(cx - wt)},${r1(yt)} L${r1(cx + wt)},${r1(yt)} L${r1(cx + wb)},${y0} L${r1(cx - wb)},${y0} Z`;
    return `<path d="${wrap}" fill="${M}"/><path d="M${r1(cx + wt * .35)},${r1(yt)} L${r1(cx + wt)},${r1(yt)} L${r1(cx + wb)},${y0} L${r1(cx + wb * .3)},${y0} Z" fill="${D}" opacity=".5"/>${fl}<path d="${wrap}" fill="none" ${S(1.7)}/>
      ${tier(r1(cx - wt - 2.4 * s), r1(cx + wt + 2.4 * s), r1(yt - 7 * s), r1(yt + .5), M)}<path d="M${r1(cx - wt - .6 * s)},${r1(yt - 2.2 * s)} C${r1(cx - wt + 1)},${r1(yt - 4.6 * s)} ${r1(cx - wt * .4)},${r1(yt - 6 * s)} ${r1(cx - wt * .05)},${r1(yt - 6.3 * s)}" fill="none" stroke="${L1}" stroke-width="1.4" stroke-linecap="round"/>
      ${tier(r1(cx - wt * .62), r1(cx + wt * .62), r1(yt - 12 * s), r1(yt - 6.3 * s), M)}
      <circle cx="${r1(cx + .6)}" cy="${r1(yt - 14 * s)}" r="${r1(2.6 * s)}" fill="${D}" ${S(1.5)}/><path d="M${r1(cx + .9)},${r1(yt - 16.4 * s)} C${r1(cx + 1.3)},${r1(yt - 19 * s)} ${r1(cx + 2.8)},${r1(yt - 20 * s)} ${r1(cx + 4.4)},${r1(yt - 20.3 * s)}" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`; };
  // a cake slice, side on: its point to the right at tip, three sponge layers and a cream top with a berry
  const slice = (x0, x1, y0, h, back) => { const yt = y0 - h, yp = y0 - h * .78;
    const body = back ? `M${x1},${y0} V${yt} L${x0},${r1(yp)} V${y0} Z` : `M${x0},${y0} V${yt} L${x1},${r1(yp)} V${y0} Z`;
    const shade = back ? `M${x1},${y0} V${yt} L${r1(x1 - 3)},${r1(yt + .5)} V${y0} Z` : `M${r1(x1 - 3)},${y0} V${r1(yp + .6)} L${x1},${r1(yp)} V${y0} Z`;
    const mid = (f) => `M${x0},${r1(y0 - h * f * (back ? .78 : 1))} L${x1},${r1(y0 - h * f * (back ? 1 : .78))}`;
    const bx = back ? r1(x1 - 3.2) : r1(x0 + 3.2);
    return `<path d="${body}" fill="${M}"/><path d="${shade}" fill="${D}" opacity=".5"/><path d="${mid(.36)} ${mid(.68)}" fill="none" stroke="${D}" stroke-width="1.5" stroke-linecap="round"/>
      <path d="${mid(.38)}" fill="none" stroke="${L1}" stroke-width=".8" stroke-linecap="round" transform="translate(0 1.2)"/><path d="${body}" fill="none" ${S(1.7)}/>
      <circle cx="${bx}" cy="${r1(yt - 1.8)}" r="2.3" fill="${D}" ${S(1.4)}/>`; };
  // a tart, side on: a fluted shell and a mound of fruit
  const tart = (x0, x1, y0, h) => { const yt = y0 - h; let fl = "";
    for (let f = .2; f < .9; f += .2) fl += `<path d="M${r1(x0 + (x1 - x0) * f)},${r1(yt + 1)} V${r1(y0 - 1)}" stroke="${D}" stroke-width="1.2" stroke-linecap="round"/>`;
    const shell = `M${x0},${yt} H${x1} L${r1(x1 - 1.6)},${y0} H${r1(x0 + 1.6)} Z`, w = (x1 - x0) / 6;
    const fruit = [1, 3, 5].map((i, j) => `<circle cx="${r1(x0 + w * i)}" cy="${r1(yt - 1.6 - (j === 1 ? .8 : 0))}" r="${r1(w * 1.05)}" fill="${j === 1 ? D : M}" ${S(1.4)}/>`).join("");
    return `${fruit}<path d="${shell}" fill="${M}"/><path d="M${r1(x1 - (x1 - x0) * .3)},${yt} H${x1} L${r1(x1 - 1.6)},${y0} H${r1(x1 - (x1 - x0) * .3)} Z" fill="${D}" opacity=".5"/>${fl}<path d="${shell}" fill="none" ${S(1.7)}/>
      <path d="M${r1(x0 + 1)},${r1(yt + 1.2)} H${r1(x0 + (x1 - x0) * .55)}" stroke="${L1}" stroke-width="1" stroke-linecap="round"/>`; };
  return `<g transform="translate(0 -1)">
    <path d="M-9,0 C-9,-3.4 9,-3.4 9,0 Z" fill="${D}" ${S(1.6)}/>
    <rect x="-1.9" y="-27" width="3.8" height="25" fill="${M}" ${S(1.5)}/>
    <rect x="-23" y="-10.4" width="46" height="3.2" rx="1.6" fill="${M}" ${S(1.7)}/><path d="M-20,-9.1 H8" stroke="${L1}" stroke-width="1" stroke-linecap="round"/>
    ${slice(-21, -6, -10.4, 13)}${tart(6, 21, -10.4, 5.4)}
    <rect x="-12" y="-27.6" width="24" height="3" rx="1.5" fill="${M}" ${S(1.6)}/>
    ${cup(0, -27.6, 6.4, .86)}
  </g>`;
}
function statue(x, y, figKey, fig, done, name, got, of, k = 1) {
  // the fish and the cupcake are carvings of their own (drawn in wood tones; gold: the same drawing, paler, cast in brass)
  const id = uid("mk"), mine = figKey === "cupcake" || figKey === "fish" || figKey === "plant" || figKey === "pastry", own = mine && !done;
  if (mine) fig = (figKey === "fish" ? woodFish : figKey === "plant" ? woodPlant : figKey === "pastry" ? woodPastry : woodCupcake)(done);
  const cv = CARVE[figKey];
  // the carving's own little base, so it sits ON the plinth
  const base = done ? `<path d="M-17,0 C-17,-6 17,-6 17,0 V3 H-17 Z" fill="#c9a050" ${S(1.8)}/>`
    : `<path d="M-17,0 C-17,-6 17,-6 17,0 V3 H-17 Z" fill="#c48e58" ${S(1.8)}/><path d="M-17,0 C-10,2 10,2 17,0 V3 H-17 Z" fill="#a8743f"/><path d="M-17,0 C-17,-6 17,-6 17,0 V3 H-17 Z" fill="none" ${S(1.8)}/>`;
  // gold: the same carved lines as the wood (in a darker brass), the brass facets, and crisp white shine
  const carve = own ? "" : done ? `<mask id="${id}" maskUnits="userSpaceOnUse" x="-40" y="-60" width="80" height="70"><g filter="url(#muLight)">${fig}</g></mask><g mask="url(#${id})"><path d="${cv.lit}" fill="#f6e3a0" opacity="${mine ? .55 : 1}"/><path d="${cv.dark}" fill="#a8823a" opacity=".5"/></g>${shineLens(figKey)}
      ${SPARK[figKey].map(([sx, sy, r], i) => `<path class="mu-spark" style="animation-delay:${(-i * .9 - figKey.length * .37).toFixed(2)}s" transform="translate(${sx} ${sy}) scale(${(r * 1.7).toFixed(2)})" d="${SPARK_D}" fill="#ffffff" stroke="#9a7430" stroke-width=".45" stroke-linejoin="round"/>`).join("")}` : `<mask id="${id}" maskUnits="userSpaceOnUse" x="-40" y="-60" width="80" height="70"><g filter="url(#muLight)">${fig}</g></mask>
    <g mask="url(#${id})"><path d="${cv.lit}" fill="#e6bf86" opacity=".75"/><path d="${cv.dark}" fill="#74482d" opacity=".35"/>
</g>`;   // no grain lines: they crossed the carved details, so wood and gold now carry the same lines (Jaime)
  const star = `<path transform="translate(21 -44) scale(.8)" d="M0,-7 L2,-2.3 L7,-2 L3.2,1.3 L4.4,6.3 L0,3.7 L-4.4,6.3 L-3.2,1.3 L-7,-2 L-2,-2.3 Z" fill="${GOLD}" ${S(1.6)}/>`;
  return G(`translate(${x} ${y}) scale(${k})`, `
    <ellipse cx="0" cy="1.5" rx="31" ry="4" fill="#5a3e2a" opacity=".12"/>
    <rect x="-29" y="-10" width="58" height="10" rx="2.5" fill="${WOOD}" ${S(2.2)}/>
    <rect x="-24" y="-48" width="48" height="38" fill="#efe4cc" ${S(2.2)}/><rect x="13" y="-46.8" width="9.8" height="35.6" fill="#dccfae"/>
    <path d="M-18,-46 q5,8 2,15" fill="none" stroke="#dccfae" stroke-width="1.6" stroke-linecap="round"/><rect x="-24" y="-48" width="48" height="38" fill="none" ${S(2.2)}/>
    <rect x="-28" y="-56" width="56" height="9" rx="2.5" fill="${WOOD}" ${S(2.2)}/><path d="M-26,-53 H26" stroke="${WOOD2}" stroke-width="1.6"/>
    <rect x="-21" y="-43" width="42" height="27" rx="3.5" fill="${INK}"/><rect x="-21" y="-44.5" width="42" height="27" rx="3.5" fill="${BRASS}" ${S(1.6)}/>
    <rect x="-18.6" y="-42" width="37.2" height="22" rx="2" fill="none" stroke="${BRASS2}" stroke-width="1"/>
    ${T(0, -33.4, name, name.length > 7 ? 8.4 : 9)}${T(0, -22, got == null ? String(of) : `${got} / ${of}`, 10)}
    <g transform="translate(0 -56)">${base}<ellipse cx="0" cy="-4.4" rx="14" ry="2.2" fill="#5a3e2a" opacity=".2"/><g transform="translate(0 ${({ fish: -4, cupcake: -4, plant: -4, pastry: -4, beetle: 0, skull: 1 })[figKey]})">${own ? fig : `<g filter="url(#${done ? "muGold" : "muWoodKeep"})">${fig}</g>`}${carve}${FACE[figKey] ? FACE[figKey](FACE_INK[done ? "gold" : "wood"]) : ""}</g></g>${done ? star : ""}`);
}
const FIG = {
  pastry: () => woodPastry(false),
  plant: () => woodPlant(false),
  fish: () => `<svg x="-24" y="-34" width="48" height="36" viewBox="-4 -3 128 96">${MF().inner("goldfish")}</svg>`,
  beetle: () => `<image href="${BEETLE}golden.svg" x="-19" y="-38" width="38" height="38"/>`,
  cupcake: () => { let u = ""; try { u = window.FF_STICKERS.cupcake[4](); } catch (e) {} return `<image href="${u}" x="-21" y="-42" width="42" height="42"/>`; },
  // (the eye socket only: a skull has no eyeball, so the socket's darker inner oval goes)
  skull: () => FA().find("trex-skull").replace(/<ellipse[^>]*fill="#94664a"\/>/g, "").replace("<svg ", `<svg x="-26" y="-31" width="52" height="30" `),
};

// ---------- the five arch windows, each in its own units: 0..w across, 0..h down (h = the floor) ----------
const WIN = {
  aquarium(w, h) {
    const tx0 = 10, tx1 = w - 10, ty0 = 70, ty1 = h - 50;
    const fish = (id, x, y, s, flip) => `<svg x="${x}" y="${y}" width="${s}" height="${s * .75}" viewBox="-4 -3 128 96">${flip ? `<g transform="translate(120 0) scale(-1 1)">${MF().inner(id)}</g>` : MF().inner(id)}</svg>`;
    const id = uid("tk");
    return `<rect width="${w}" height="${h}" fill="#4f6688"/>
      <rect x="0" y="${h - 58}" width="${w}" height="58" fill="#435a7c"/>
      <path d="M3,${h - 58} V24 M${w - 3},${h - 58} V24" stroke="#5c739a" stroke-width="1.6"/>
      <rect x="0" y="${h - 60}" width="${w}" height="4" fill="${WOOD}" ${S(1.4)}/>
      ${G(`translate(${w / 2} 44)`, `<path d="M-12,8 C-12,-6 12,-6 12,8 Z" fill="#3f5578" ${S(1.6)}/><circle cy="2" r="5.4" fill="${BRASS}" ${S(1.6)}/><circle cy="2" r="3.2" fill="#8cc9de" stroke="${INK}" stroke-width="1"/><path d="M-1.6,0.6 l1.6,-1.6" stroke="#fffaf0" stroke-width="1" stroke-linecap="round"/>`)}
      <path d="M${tx0 - 1},${ty0 + 20} H2 M${tx1 + 1},${ty0 + 20} H${w - 2}" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><path d="M${tx0 - 1},${ty0 + 20} H2 M${tx1 + 1},${ty0 + 20} H${w - 2}" stroke="${BRASS}" stroke-width="2" stroke-linecap="round"/>
      ${[0, 1].map((i) => `<rect x="${r1(4 + i * (w / 2))}" y="${h - 52}" width="${r1(w / 2 - 8)}" height="44" rx="3" fill="none" stroke="#5c739a" stroke-width="1.6"/>`).join("")}
      <clipPath id="${id}"><rect x="${tx0}" y="${ty0}" width="${tx1 - tx0}" height="${ty1 - ty0}" rx="5"/></clipPath>
      <g clip-path="url(#${id})">
        <rect x="0" y="${ty0}" width="${w}" height="${ty1 - ty0}" fill="#8cc9de"/><rect x="0" y="${ty0}" width="${w}" height="16" fill="#b2e0ee"/>
        <rect x="0" y="${r1(ty0 + (ty1 - ty0) * .58)}" width="${w}" height="${r1((ty1 - ty0) * .42)}" fill="#7ab9d1"/>
        <path d="M${r1(w * .3)},${ty0 + 14} L${r1(w * .45)},${ty0 + 14} L${r1(w * .3)},${ty1} L${r1(w * .08)},${ty1} Z M${r1(w * .62)},${ty0 + 14} L${r1(w * .7)},${ty0 + 14} L${r1(w * .62)},${ty1} L${r1(w * .48)},${ty1} Z" fill="#d6f0f7" opacity=".32"/>
        <path d="M0,${ty0 + 16} q${w / 8},-3 ${w / 4},0 t${w / 4},0 t${w / 4},0 t${w / 4},0" fill="none" stroke="#e8f6fa" stroke-width="1.6"/>
        ${L2(`M${r1(w * .22)},${ty1} C${r1(w * .14)},${ty1 - 26} ${r1(w * .3)},${ty1 - 40} ${r1(w * .2)},${ty1 - 66}`, "#4f7a45", 5.4)}${L2(`M${r1(w * .22)},${ty1} C${r1(w * .14)},${ty1 - 26} ${r1(w * .3)},${ty1 - 40} ${r1(w * .2)},${ty1 - 66}`, "#6e9a52", 3)}
        ${L2(`M${r1(w * .82)},${ty1} C${r1(w * .9)},${ty1 - 22} ${r1(w * .76)},${ty1 - 34} ${r1(w * .86)},${ty1 - 54}`, "#4f7a45", 5.4)}${L2(`M${r1(w * .82)},${ty1} C${r1(w * .9)},${ty1 - 22} ${r1(w * .76)},${ty1 - 34} ${r1(w * .86)},${ty1 - 54}`, "#97b872", 3)}
        <g filter="url(#muSil)">${fish("clownfish", 13, ty0 + 20, 24)}${fish("pufferfish", w - 38, ty0 + 50, 26, 1)}${fish("betta", 13, ty0 + 74, 22)}</g>
        <path d="M0,${ty1 - 14} C${r1(w * .2)},${ty1 - 20} ${r1(w * .45)},${ty1 - 12} ${r1(w * .7)},${ty1 - 18} C${r1(w * .85)},${ty1 - 21} ${w},${ty1 - 16} ${w},${ty1 - 16} V${ty1} H0 Z" fill="#f1d89c" ${S(1.8)}/>
        <path d="M${r1(w * .15)},${ty1 - 6} l2,-1 M${r1(w * .55)},${ty1 - 5} l2,1 M${r1(w * .38)},${ty1 - 10} l2,0" stroke="#d6b06a" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M2,${ty1 - 12} C2,${ty1 - 30} 12,${ty1 - 34} 20,${ty1 - 26} C26,${ty1 - 22} 24,${ty1 - 14} 22,${ty1 - 12} Z" fill="#8d98a2" ${S(1.8)}/><path d="M6,${ty1 - 20} C8,${ty1 - 28} 14,${ty1 - 29} 17,${ty1 - 25}" fill="none" stroke="#b3bcc4" stroke-width="2" stroke-linecap="round"/>
        ${L2(`M${r1(w * .62)},${ty1 - 14} V${ty1 - 30} M${r1(w * .62)},${ty1 - 22} L${r1(w * .54)},${ty1 - 34} M${r1(w * .62)},${ty1 - 26} L${r1(w * .7)},${ty1 - 38}`, INK, 6)}${L2(`M${r1(w * .62)},${ty1 - 14} V${ty1 - 30} M${r1(w * .62)},${ty1 - 22} L${r1(w * .54)},${ty1 - 34} M${r1(w * .62)},${ty1 - 26} L${r1(w * .7)},${ty1 - 38}`, "#c98478", 3)}
        ${G(`translate(${r1(w * .8)} ${ty1 - 12})`, `<rect x="-8" y="-9" width="16" height="10" rx="1.5" fill="${WOOD2}" ${S(1.6)}/><path d="M-8,-9 C-8,-15 8,-15 8,-9 Z" fill="${WOOD}" ${S(1.6)}/><path d="M-8,-8 H8" stroke="${BRASS}" stroke-width="1.6"/><rect x="-1.6" y="-10" width="3.2" height="4" fill="${BRASS}" stroke="${INK}" stroke-width="1"/><circle cx="5" cy="-13" r="1.6" fill="#ffe08a" stroke="${INK}" stroke-width=".9"/>`)}
        <g fill="none" stroke="#fffaf0" stroke-width="1.4"><circle cx="${r1(w * .45)}" cy="${ty0 + 40}" r="2.6"/><circle cx="${r1(w * .5)}" cy="${ty0 + 30}" r="1.8"/><circle cx="${r1(w * .42)}" cy="${ty0 + 22}" r="1.3"/><circle cx="${r1(w * .7)}" cy="${ty0 + 88}" r="2.2"/></g>
      </g>
      <path d="M${tx1 - 14},${ty1 - 40} l8,-8 M${tx1 - 12},${ty1 - 30} l6,-6" stroke="#e8f2ee" stroke-width="2.2" stroke-linecap="round"/>
      <rect x="${tx0}" y="${ty0}" width="${tx1 - tx0}" height="${ty1 - ty0}" rx="5" fill="none" ${S(2.4)}/>
      <rect x="${tx0 - 3}" y="${ty0 - 8}" width="${tx1 - tx0 + 6}" height="9" rx="2.5" fill="${WOOD}" ${S(2)}/>
      ${[.2, .5, .8].map((a) => `<circle cx="${r1(tx0 + (tx1 - tx0) * a)}" cy="${ty0 - 3.5}" r="1.5" fill="${BRASS}"/>`).join("")}
      <rect x="${tx0 - 3}" y="${ty1}" width="${tx1 - tx0 + 6}" height="${h - 14 - ty1}" rx="2.5" fill="${WOOD}" ${S(2)}/>
      <rect x="${tx0 + 3}" y="${ty1 + 6}" width="${tx1 - tx0 - 6}" height="${h - 26 - ty1}" rx="2" fill="${WOOD2}" ${S(1.6)}/>
      <rect x="${r1(w / 2 - 12)}" y="${ty1 + 11}" width="24" height="8" rx="2" fill="${BRASS}" ${S(1.3)}/>
      <rect x="0" y="${h - 14}" width="${w}" height="14" fill="#3d4f73"/><path d="M0,${h - 14} H${w}" ${S(2)}/>`;
  },
  cafe(w, h) {
    const cy = h - 72;   // the counter top
    const cake = (i) => { try { return window.FF_STICKERS.cupcake[i]() || ""; } catch (e) { return ""; } };
    return `<rect width="${w}" height="${h}" fill="#f2d9b6"/>
      
      <rect x="5" y="56" width="26" height="40" rx="3" fill="#c48e58" ${S(2)}/><rect x="9" y="60" width="18" height="32" rx="2" fill="#cfe3e6" ${S(1.6)}/>
      <rect x="9" y="80" width="18" height="12" fill="#8fb8d8"/><path d="M9,80 H27" stroke="#7d97b5" stroke-width="1.3"/>
      <path d="M14,79 h8 l-2,3 h-5 Z" fill="#b8643e" stroke="${INK}" stroke-width="1"/><path d="M18,79 V71 L22,78 Z" fill="${CREAM}" stroke="${INK}" stroke-width="1"/>
      <path d="M18,60 V92 M9,76 H27" stroke="#c48e58" stroke-width="2"/><rect x="9" y="60" width="18" height="32" rx="2" fill="none" ${S(1.6)}/>
      <rect x="3" y="95" width="30" height="5" rx="1.5" fill="#d8a874" ${S(1.6)}/>
      <path d="M12,95 h8 l-1,-6 h-6 Z" fill="#db9070" ${S(1.4)}/><path d="M16,89 c-4,-5 -6,-3 -7,-6 M16,89 c3,-6 6,-5 8,-7 M16,89 V83" fill="none" stroke="#6e9a52" stroke-width="2" stroke-linecap="round"/>
      <rect x="35" y="60" width="${w - 40}" height="34" rx="3" fill="${WOOD2}" ${S(1.8)}/><rect x="38" y="63" width="${w - 46}" height="28" rx="2" fill="#4f4038"/>
      ${L2(`M41,70 H${w - 12} M41,77 H${w - 16} M41,84 H${w - 13}`, "#f5ecd6", 1.4)}${L2(`M${w - 11},70 h0 M${w - 14},77 h0`, "#f39a8b", 2)}
      <path d="M${r1(w * .55)},0 V104" ${S(1.8)}/>
      <path d="M${r1(w * .55 - 8)},116 L${r1(w * .55 + 8)},116 L${r1(w * .55 + 20)},${cy} L${r1(w * .55 - 20)},${cy} Z" fill="#fff3d6" opacity=".5"/>
      <path d="M${r1(w * .55 - 10)},116 C${r1(w * .55 - 10)},102 ${r1(w * .55 + 10)},102 ${r1(w * .55 + 10)},116 Z" fill="#f39a8b" ${S(2)}/><circle cx="${r1(w * .55)}" cy="117" r="3" fill="#ffe08a" ${S(1.4)}/>
      <rect x="3" y="132" width="${w - 6}" height="4" rx="1.5" fill="${WOOD2}" ${S(1.6)}/>
      <path d="M7,132 h8 v-6 c0,-3 -2,-4 -4,-4 s-4,1 -4,4 Z" fill="#e8f2ee" ${S(1.4)}/><rect x="8" y="126" width="6" height="5" fill="#f5ecd6"/>
      <path d="M${w - 20},132 h9 v-5 c0,-3 -2,-4 -4.5,-4 s-4.5,1 -4.5,4 Z" fill="#bfe7e4" ${S(1.4)}/><path d="M${w - 11},127 c3,0 3,4 0,4" fill="none" stroke="${INK}" stroke-width="1.3"/>
      <rect x="${r1(w * .5 - 7)}" y="122" width="5" height="10" rx="1" fill="#b85a4a" ${S(1.2)}/><rect x="${r1(w * .5 - 2)}" y="124" width="5" height="8" rx="1" fill="#7d97b5" ${S(1.2)}/><rect x="${r1(w * .5 + 3)}" y="121" width="4" height="11" rx="1" fill="#d4a843" ${S(1.2)}/>
      <rect x="0" y="${cy + 6}" width="${w}" height="${h - cy - 20}" fill="${WOOD}" ${S(2)}/><path d="M0,${cy + 13} H${w}" stroke="${BRASS}" stroke-width="2"/>
      <rect x="5" y="${cy + 20}" width="${r1(w / 2 - 8)}" height="${h - cy - 40}" rx="3" fill="${WOOD2}" ${S(1.6)}/><rect x="${r1(w / 2 + 3)}" y="${cy + 20}" width="${r1(w / 2 - 8)}" height="${h - cy - 40}" rx="3" fill="${WOOD2}" ${S(1.6)}/>
      <rect x="-2" y="${cy}" width="${w + 4}" height="8" rx="2.5" fill="${MARBLE}" ${S(2)}/>
      <g transform="translate(${r1(w * .4)} ${cy})"><path d="M-3,0 V-6 H3 V0 Z" fill="${CREAM}" ${S(1.6)}/><ellipse cx="0" cy="-6" rx="18" ry="3.6" fill="${CREAM}" ${S(1.8)}/>
        <g filter="url(#muSil)">${cake(1) ? `<image href="${cake(1)}" x="-15" y="-26" width="15" height="15"/><image href="${cake(4)}" x="0" y="-26" width="15" height="15"/>` : ""}</g>
        <path d="M-16,-8 C-16,-34 16,-34 16,-8" fill="#eef8f8" fill-opacity=".4" ${S(1.8)}/><path d="M-10,-16 q1,-7 6,-10" stroke="${CREAM}" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="0" cy="-29" r="2.4" fill="${GOLD}" ${S(1.4)}/></g>
      <g transform="translate(${w - 10} ${cy})"><rect x="-8" y="-20" width="14" height="20" rx="2" fill="#b87048" ${S(1.6)}/><rect x="-6" y="-17" width="10" height="5" rx="1" fill="#f5ecd6" stroke="${INK}" stroke-width="1"/><path d="M-1,-10 v4" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="-1" cy="-21" rx="5" ry="2" fill="${BRASS}" ${S(1.3)}/></g>
      <rect x="0" y="${h - 14}" width="${w}" height="14" fill="#d8a874"/>${L2(`M${r1(w * .3)},${h - 14} V${h} M${r1(w * .72)},${h - 14} V${h} M0,${h - 7} H${w}`, "#b8874f", 1.2)}<path d="M0,${h - 14} H${w}" ${S(2)}/>`;
  },
  lounge(w, h) {
    const st = h - 40, c = w / 2;
    let panels = ""; [[6, 72], [w / 2 + 2, 72]].forEach(([x, y]) => { panels += `<rect x="${r1(x)}" y="${y}" width="${r1(w / 2 - 8)}" height="${st - y - 46}" rx="3" fill="#6b4636" ${S(1.4)}/><rect x="${r1(x)}" y="${st - 40}" width="${r1(w / 2 - 8)}" height="34" rx="3" fill="#6b4636" ${S(1.4)}/>`; });
    const note = (x, y, k) => G(`translate(${x} ${y}) scale(${k})`, `<path d="M0,0 V-10 L6,-12 V-2" fill="none" stroke="#f6cf8a" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="-1.8" cy="0" rx="2.6" ry="2" fill="#f6cf8a"/><ellipse cx="4.2" cy="-2" rx="2.6" ry="2" fill="#f6cf8a"/>`);
    const drape = `<path d="M-4,40 H14 C12,90 6,150 10,${st} H-4 Z" fill="#26305c" ${S(2)}/>${L2(`M4,56 C2,100 3,140 4,${st - 4}`, "#1c2448", 1.6)}
      <path d="M-4,128 C2,134 8,134 12,128" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M-4,128 C2,134 8,134 12,128" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="12" cy="129" r="2.6" fill="${GOLD}" ${S(1.2)}/><path d="M10,132 h4 l1.5,9 h-7 Z" fill="${GOLD}" ${S(1.2)}/>`;
    let val = `M-4,0 H${w + 4} V46`; const n = 4, sw = (w + 8) / n; for (let i = 0; i < n; i++) val += ` q${r1(-sw / 2)},10 ${r1(-sw)},0`;
    const bassK = `<g transform="translate(13 ${st - 6})"><path d="M0,-50 V-60" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><path d="M-1,-60 h3 v-4 h-3 Z" fill="${WOOD}" ${S(1)}/>
      <path d="M0,0 C-10,0 -11,-10 -6,-14 C-9,-18 -9,-24 -4,-27 C-3,-30 3,-30 4,-27 C9,-24 9,-18 6,-14 C11,-10 10,0 0,0 Z" fill="#c48e58" ${S(1.8)}/>
      <path d="M0,-27 V-52" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/><path d="M0,-27 V-52" stroke="#4a342b" stroke-width="2" stroke-linecap="round"/><path d="M-3,-18 q1,2 0,4 M3,-18 q-1,2 0,4" fill="none" stroke="${INK}" stroke-width="1.2"/><path d="M-2,-6 h4" stroke="${INK}" stroke-width="1.6"/></g>`;
    const mic = `<g transform="translate(${c} ${st - 6})"><path d="M-6,0 L0,-4 L6,0" fill="none" ${S(1.6)}/><path d="M0,-4 V-46" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M0,-4 V-46" stroke="${BRASS}" stroke-width="1.4"/><rect x="-3" y="-56" width="6" height="10" rx="3" fill="#5e5c58" ${S(1.4)}/></g>`;
    const sax = `<g transform="translate(${w - 13} ${st - 6})"><path d="M-6,0 L0,-8 L6,0" fill="none" ${S(1.6)}/><path d="M1,-40 C2,-30 3,-20 3,-12 C3,-6 -4,-6 -5,-11 L-7,-14" fill="none" stroke="${INK}" stroke-width="6.2" stroke-linecap="round"/><path d="M1,-40 C2,-30 3,-20 3,-12 C3,-6 -4,-6 -5,-11 L-7,-14" fill="none" stroke="${GOLD}" stroke-width="3.6" stroke-linecap="round"/><path d="M-9,-18 L-5,-11 L-10,-13 Z" fill="${GOLD}" ${S(1.2)}/><path d="M1,-40 l-4,-5" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/><circle cx="2.4" cy="-30" r=".9" fill="${INK}"/><circle cx="2.8" cy="-24" r=".9" fill="${INK}"/><circle cx="3" cy="-18" r=".9" fill="${INK}"/></g>`;
    let tiles = ""; for (let x = -6; x < w + 6; x += 14) tiles += `<path d="M${x},${h - 8} l7,-6 l7,6 l-7,6 Z" fill="${Math.round(x / 14) % 2 ? "#ecd9b6" : "#f5e8cf"}" stroke="#dcc6a0" stroke-width=".8"/>`;
    return `<rect width="${w}" height="${h}" fill="#5b3b30"/>${panels}
      <path d="M0,${st - 48} H${w}" stroke="#4a2f26" stroke-width="5"/><path d="M0,${st - 48} H${w}" stroke="${BRASS}" stroke-width="1.6"/>
      <path d="M${c - 6},50 L${c + 6},50 L${c + 26},${st} L${c - 26},${st} Z" fill="#fff1c9" opacity=".2"/>
      ${G(`translate(${c} 92)`, `<rect x="-13" y="-17" width="26" height="34" rx="2" fill="${GOLD}" ${S(1.6)}/><rect x="-9.5" y="-13.5" width="19" height="27" fill="#b85a4a" stroke="${INK}" stroke-width="1.1"/><path d="M1,-10 C2,-4 3,1 3,4 C3,8 -3,8 -4,4 L-5,2" fill="none" stroke="#5b3b30" stroke-width="4" stroke-linecap="round"/><path d="M1,-10 C2,-4 3,1 3,4 C3,8 -3,8 -4,4 L-5,2" fill="none" stroke="#e8c060" stroke-width="2.2" stroke-linecap="round"/><path d="M-7,0 L-3,4 L-8,3 Z" fill="#e8c060" stroke="#5b3b30" stroke-width=".9"/><path d="M1,-10 l-3,-3" stroke="#5b3b30" stroke-width="1.4" stroke-linecap="round"/><path d="M-6,9 H6" stroke="#f5ecd6" stroke-width="1.6" stroke-linecap="round"/>`)}
      <rect x="-2" y="${st - 6}" width="${w + 4}" height="6" fill="#d8a874" ${S(1.6)}/>
      ${bassK}${mic}${sax}
      ${drape}${G(`translate(${w} 0) scale(-1 1)`, drape)}
      <path d="${val} Z" fill="#26305c" ${S(2)}/><path d="M-4,40 H${w + 4}" stroke="${GOLD}" stroke-width="2.2"/>
      <rect x="-2" y="${st}" width="${w + 4}" height="${h - st - 14}" fill="${WOOD}" ${S(2)}/><path d="M0,${st + 6} H${w}" stroke="${GOLD}" stroke-width="2"/>
      ${[.25, .75].map((a) => `<path d="M${r1(w * a - 6)},${st + 3} C${r1(w * a - 6)},${st - 3} ${r1(w * a + 6)},${st - 3} ${r1(w * a + 6)},${st + 3} Z" fill="#ffe08a" ${S(1.2)}/>`).join("")}
      <rect x="0" y="${h - 14}" width="${w}" height="14" fill="#f5e8cf"/>${tiles}<path d="M0,${h - 14} H${w}" ${S(2)}/>`;
  },
  bugzoo(w, h) {
    const c = w / 2, gy = h - 16;
    const bug = (id, x, y, s, r) => `<image href="${BEETLE}${id}.svg" x="${x}" y="${y}" width="${s}" height="${s}" transform="rotate(${r} ${x + s / 2} ${y + s / 2})"/>`;
    const leaf = (x, y, a, k, col) => G(`translate(${x} ${y}) rotate(${a}) scale(${k})`, `<path d="M0,0 C6,-6 16,-6 22,0 C16,6 6,6 0,0 Z" fill="${col}" ${S(1.4)}/><path d="M2,0 H18" stroke="#4f7a45" stroke-width="1" stroke-linecap="round"/>`);
    const clump = (cx, cy, r, col, edge = true) => `<path d="${smooth([[cx - r, cy + r * .3], [cx - r * .8, cy - r * .5], [cx - r * .2, cy - r * .8], [cx + r * .5, cy - r * .7], [cx + r, cy - r * .1], [cx + r * .7, cy + r * .5], [cx, cy + r * .6]])}" fill="${col}"${edge ? ` ${S(1.8)}` : ""}/>`;
    return `<rect width="${w}" height="${h}" fill="#4f7a45"/>
      ${clump(10, 150, 30, "#5d8a50", false)}${clump(w - 8, 130, 28, "#5d8a50", false)}${clump(c, 176, 34, "#5d8a50", false)}
      <path d="M${c - 9},${gy} C${c - 6},${gy - 40} ${c - 8},${gy - 90} ${c - 7},118 L${c - 22},96 L${c - 18},92 L${c - 5},106 C${c - 4},90 ${c - 6},80 ${c - 5},70 H${c + 6} C${c + 5},84 ${c + 6},96 ${c + 7},106 L${c + 20},90 L${c + 24},95 L${c + 9},118 C${c + 8},${gy - 90} ${c + 7},${gy - 40} ${c + 12},${gy} Z" fill="#b07a52" ${S(2.2)}/>
      ${L2(`M${c - 3},${gy - 8} C${c - 2},${gy - 40} ${c - 4},${gy - 70} ${c - 3},${gy - 96} M${c + 4},${gy - 20} C${c + 3},${gy - 50} ${c + 5},${gy - 64} ${c + 4},${gy - 80}`, "#96633f", 1.6)}
      ${clump(c - 16, 72, 22, "#6e9a52")}${clump(c + 16, 66, 22, "#6e9a52")}${clump(c, 52, 22, "#97b872")}${clump(4, 92, 16, "#6e9a52")}${clump(w - 4, 86, 16, "#97b872")}
      ${clump(c - 20, 86, 12, "#5d8a50")}${clump(c + 22, 82, 11, "#97b872")}${clump(c + 4, 40, 12, "#b5cf8e")}
      ${L2(`M7,40 C9,70 5,100 9,140`, "#4f7a45", 2.2)}${[60, 82, 104, 126].map((y, i) => leaf(8, y, i % 2 ? 30 : 150, .5, "#97b872")).join("")}
      ${L2(`M${w - 8},40 C${w - 6},70 ${w - 11},96 ${w - 8},120`, "#4f7a45", 2.2)}${[62, 84, 106].map((y, i) => leaf(w - 9, y, i % 2 ? 150 : 30, .5, "#97b872")).join("")}
      <g filter="url(#muSil)">${bug("stag", c - 8, 140, 16, 0)}${bug("hercules", c - 7, 176, 14, 10)}${bug("ladybird", c + 6, 50, 10, 20)}${bug("jewel", c - 24, 66, 11, -30)}${bug("rhino", w - 16, 80, 11, 40)}</g>
      ${G(`translate(${w - 2} ${gy - 30}) scale(-1 1)`, `<path d="M0,0 C8,-20 30,-22 34,-6 C28,-12 18,-8 14,0 C20,-2 26,0 28,6 C18,4 8,6 0,0 Z" fill="#5d8a50" ${S(1.6)}/>`)}
      ${G(`translate(2 ${gy - 24})`, `<path d="M0,0 C6,-18 26,-22 32,-8 C24,-12 16,-6 12,0 Z" fill="#6e9a52" ${S(1.6)}/>`)}
      <rect x="0" y="${gy}" width="${w}" height="16" fill="#7d8f55"/><path d="M0,${gy} C${w * .3},${gy - 3} ${w * .6},${gy + 2} ${w},${gy - 1}" fill="none" ${S(2)}/>
      ${G(`translate(${w - 16} ${gy + 1})`, `<rect x="-14" y="-12" width="30" height="12" rx="6" fill="#8a5a3a" ${S(1.8)}/><ellipse cx="-14" cy="-6" rx="3.6" ry="6" fill="#d8a874" ${S(1.6)}/><ellipse cx="-14" cy="-6" rx="1.4" ry="2.4" fill="none" stroke="#a8743f" stroke-width="1"/><path d="M-10,-12 C-6,-17 4,-17 12,-12 Z" fill="#97b872" ${S(1.4)}/>`)}
      ${G(`translate(14 ${gy - 4})`, [0, 1, 2, 3, 4].map((i) => { const a = (i / 5) * Math.PI * 2 - Math.PI / 2, px = r1(Math.cos(a) * 6), py = r1(Math.sin(a) * 5); return `<ellipse cx="${px}" cy="${py}" rx="5" ry="3.8" fill="#e8748a" ${S(1.4)}/><circle cx="${px}" cy="${py}" r="1" fill="#fbd3dc"/>`; }).join("") + `<circle r="3" fill="#8a5a7a" ${S(1.2)}/>`)}`;
  },
  // the Dinosaur Hall: a badlands view and the Brachiosaurus (Hoodoo Digs' own drawing, as a plain shape) raising
  // its head high in the arch, on its plinth
  // the Conservatory (2026-12-30): through the arch, a white-iron glasshouse full of light: arched panes, sun pouring in,
  // a palm and a monstera in the real plant drawings (house/js/plants.js), a hanging fern, the lily pool at the bottom
  conservatory(w, h) {
    // a palm behind, its fronds fanning from the top left (flat, no outline: scenery behind the plants)
    const backPalm = (w) => { let d = ""; [[-160, 54], [-128, 60], [-96, 50], [-60, 44], [-30, 40]].forEach(([a, L]) => { const t = a * Math.PI / 180, x0 = 4, y0 = 96, x1 = x0 + Math.cos(t) * -L, y1 = y0 + Math.sin(t) * L * .9;
      d += `M${x0},${y0} Q${r1((x0 + x1) / 2)},${r1(Math.min(y0, y1) - 16)} ${r1(x1)},${r1(y1)} `; }); return `<path d="${d}" fill="none" stroke="#86b38a" stroke-width="7" stroke-linecap="round"/><path d="M4,96 V${h - 30}" stroke="#a88a66" stroke-width="5"/>`; };
    const PL = {}, gy = h - 30, c = w / 2; ((window.MUSEUM_PLANTS || {}).list || []).forEach((p) => { PL[p.id] = p; });
    // the baked room pictures (img/plants, arcade/tools/plants/bake_plants.py)
    const plant = (id, cx, foot, k) => { const p = PL[id]; if (!p || !p.box) return ""; const [vw, vh] = p.box;
      return `<image href="img/plants/${id}.webp?v=${p.h}" x="${r1(cx - vw * k / 2)}" y="${r1(foot - vh * k)}" width="${r1(vw * k)}" height="${r1(vh * k)}"/>`; };
    let panes = ""; for (let i = 0; i < 4; i++) { const x = 4 + i * (w - 8) / 4; panes += `<path d="M${r1(x)},${gy} V60" stroke="#f3ead6" stroke-width="2.4"/>`; }
    const rays = `<path d="M${r1(w * .18)},0 L${r1(w * .42)},0 L${r1(w * .9)},${gy} L${r1(w * .44)},${gy} Z M${r1(w * .62)},0 L${r1(w * .74)},0 L${r1(w + 10)},${r1(gy * .8)} L${r1(w * .9)},${gy} Z" fill="#fff6d6" opacity=".38"/>`;
    return `<rect width="${w}" height="${h}" fill="#d3e8e1"/>
      <rect y="0" width="${w}" height="70" fill="#e2f0eb"/>
      ${[[.25, 64, .12], [.7, 92, .1], [.45, 128, .12]].map(([a, y, k]) => `<path d="M${r1(w * a)},${y} m-${r1(w * k * 2)},0 h${r1(w * k * 4)}" stroke="#eef6f2" stroke-width="3" stroke-linecap="round"/>`).join("")}
      ${panes}${[60, 104, 148, 192].map((y) => `<path d="M0,${y} H${w}" stroke="#f3ead6" stroke-width="2"/>`).join("")}
      <path d="M0,58 Q${c},14 ${w},58" fill="none" stroke="#f3ead6" stroke-width="3.4"/><path d="M${c},20 V58" stroke="#f3ead6" stroke-width="2.4"/>
      ${rays}
      <path d="M-2,${gy - 40} C10,${gy - 60} 22,${gy - 58} 30,${gy - 40} Z M${w + 2},${gy - 46} C${w - 12},${gy - 66} ${w - 26},${gy - 60} ${w - 30},${gy - 44} Z" fill="#7fae7e"/>
      ${L2(`M${r1(c + 16)},0 V62`, INK, 1.4)}${G(`translate(${r1(c + 16)} 62)`, `<path d="M-9,0 H9 L6,8 H-6 Z" fill="#c9a26a" ${S(1.4)}/><path d="M-8,3 C-14,10 -16,22 -14,30 M-3,6 C-6,14 -6,22 -4,28 M4,6 C6,14 8,22 6,30 M8,3 C14,10 16,20 15,26" fill="none" stroke="#5b8e4c" stroke-width="2.6" stroke-linecap="round"/>`)}
      ${backPalm(w)}${plant("strelitzia", w * .25, gy + 6, .36)}${plant("monstera", w * .74, gy + 6, .36)}
      <rect x="0" y="${gy}" width="${w}" height="${h - gy}" fill="#6aa3ad"/>${L2(`M4,${gy + 8} q8,-3 16,0 M${r1(w * .55)},${gy + 14} q8,-3 16,0`, "#8fc2c4", 1.6)}
      <ellipse cx="${r1(w * .3)}" cy="${gy + 9}" rx="9" ry="2.6" fill="#5b8f45" ${S(1.2)}/><ellipse cx="${r1(w * .78)}" cy="${gy + 6}" rx="7" ry="2.2" fill="#5b8f45" ${S(1.2)}/>
      <path d="M0,${gy} H${w}" ${S(2)}/><rect x="0" y="${h - 14}" width="${w}" height="14" fill="#c9b79c"/><path d="M0,${h - 14} H${w}" ${S(2)}/>${L2(`M${r1(w * .33)},${h - 14} V${h} M${r1(w * .7)},${h - 14} V${h}`, "#a99677", 1.2)}`;
  },
  dino(w, h) {
    const gy = h - 46, A = FA(), k = .78;
    let sk = "";
    try { const ids = window.STRATA_FINDS && window.STRATA_FINDS.BY.brachio ? window.STRATA_FINDS.BY.brachio.pieces.map((p) => p.id) : []; sk = A && ids.length ? A.skeleton("brachio", ids, { ground: false }) : ""; } catch (e) { sk = ""; }
    sk = sk.replace(/^<svg /, `<svg x="${r1(w * .56 - 189 * k)}" y="${r1(h - 29 - 128 * k)}" width="${r1(240 * k)}" height="${r1(130 * k)}" `);
    return badlands2(0, 0, w, h - 14, { ground: gy, sunX: .78, sunY: .2, clouds: [[.18, .3, .55, 2]], far: [[-4, h * .66], [w * .3, h * .66], [w * .36, h * .6], [w * .7, h * .6], [w * .76, h * .64], [w + 4, h * .64]], bh: 7,
        mound: false, hoodoos: [[.84, 40, 6]], cracks: [], pebbles: [], sage: [[.2, .45, .5]] })
      + `<g opacity=".95">${sk}</g>
      <rect x="2" y="${h - 29}" width="${w - 4}" height="5" rx="2" fill="#d8a874" ${S(1.6)}/><rect x="4" y="${h - 25}" width="${w - 8}" height="11" rx="2" fill="${WOOD}" ${S(1.8)}/><rect x="${r1(w / 2 - 12)}" y="${h - 23}" width="24" height="6" rx="1.5" fill="${BRASS}" stroke="${INK}" stroke-width="1"/>
      ${parquet(0, h - 14, w, 14)}`;
  },
};
// the hall floor: big sandstone flags with small terracotta diamonds where the corners meet
function parquet(x0, y0, w, hh) {
  const id = uid("pq"); let t = `<rect x="${x0}" y="${y0}" width="${w}" height="${hh}" fill="#ead7b4"/>`, dots = "";
  for (let x = x0 - 13, c = 0; x < x0 + w + 26; x += 26, c++) for (let y = y0 + 4, r = 0; y < y0 + hh + 26; y += 26, r++) {
    t += `<rect x="${x}" y="${y - 26}" width="26" height="26" fill="${(r + c) % 2 ? "#e4cfa8" : "#eddcbb"}" stroke="#d2b88e" stroke-width="1"/>`;
    dots += `<path d="M${x},${y - 4} l4,4 l-4,4 l-4,-4 Z" fill="#c98a68" stroke="${INK}" stroke-width=".9"/>`; }
  return `<clipPath id="${id}"><rect x="${x0}" y="${y0}" width="${w}" height="${hh}"/></clipPath><g clip-path="url(#${id})">${t}${dots}</g><path d="M${x0},${y0} H${x0 + w}" ${S(2)}/>`;
}
// one arch: stone surround with keystone and imposts, the window, the brass name plate
// the Jazz Lounge's own small door (2026-12-30: the Conservatory took its arch): a navy door in a stone surround, a
// round window glowing warm with a gold note, a brass "JAZZ" plate over it. x0..x1 wide, its foot on bot.
function jazzDoor(x0, x1, top, bot) {
  const w = x1 - x0, cx = (x0 + x1) / 2, r = w / 2, id = uid("jd");
  const note = (x, y, k) => G(`translate(${x} ${y}) scale(${k})`, `<path d="M0,0 V-10 L6,-12 V-2" fill="none" stroke="${GOLD}" stroke-width="2" stroke-linecap="round"/><ellipse cx="-1.8" cy="0" rx="2.6" ry="2" fill="${GOLD}"/><ellipse cx="4.2" cy="-2" rx="2.6" ry="2" fill="${GOLD}"/>`);
  return `<path d="${archD(x0 - 4, x1 + 4, top - 4, bot)}" fill="${STONE}" ${S(2.2)}/>
    <clipPath id="${id}"><path d="${archD(x0, x1, top, bot)}"/></clipPath>
    <g clip-path="url(#${id})"><rect x="${x0}" y="${top}" width="${w}" height="${bot - top}" fill="#26305c"/>
      <rect x="${r1(x0 + 3)}" y="${r1(top + r + 26)}" width="${r1(w - 6)}" height="${r1(bot - top - r - 34)}" rx="2" fill="none" stroke="#3a4a86" stroke-width="1.6"/>
      <path d="M${x0},${top + r + 18} H${x1}" stroke="${GOLD}" stroke-width="1.4"/></g>
    <path d="${archD(x0, x1, top, bot)}" fill="none" ${S(2.4)}/>
    <circle cx="${cx}" cy="${r1(top + r + 4)}" r="${r1(r * .62)}" fill="#f6cf8a" ${S(1.8)}/>${note(r1(cx - 1.4), r1(top + r + 8.6), .62)}
    <circle cx="${r1(x1 - 5)}" cy="${r1(bot - (bot - top) * .36)}" r="1.9" fill="${GOLD}" ${S(1.1)}/>
    <rect x="${r1(cx - 19)}" y="${top - 27}" width="38" height="16" rx="3.5" fill="${INK}"/><rect x="${r1(cx - 19)}" y="${top - 28.5}" width="38" height="16" rx="3.5" fill="${BRASS}" ${S(1.6)}/>${T(cx, top - 16.6, "JAZZ", 9.4, { ls: ".6" })}
    ${note(r1(cx + 13), top - 28, .5)}
    <rect x="${r1(x0 - 3)}" y="${bot - 2}" width="${w + 6}" height="6" rx="1.5" fill="${MARBLE}" ${S(1.8)}/>`;
}
function archAt(x0, x1, top, bot, kind, name, fs = 10) {
  const w = x1 - x0, h = bot - top, id = uid("ar"), cx = (x0 + x1) / 2, r = w / 2;
  const sur = `<path d="${archD(x0 - 5, x1 + 5, top - 5, bot)}" fill="${STONE}" ${S(2.4)}/>
    <path d="M${cx - 6},${top - 6} L${cx + 6},${top - 6} L${cx + 4},${top + 4} L${cx - 4},${top + 4} Z" fill="${MARBLE}" ${S(1.8)}/>
    <rect x="${x0 - 6}" y="${top + r - 3}" width="7" height="6" rx="1.2" fill="${MARBLE}" ${S(1.6)}/><rect x="${x1 - 1}" y="${top + r - 3}" width="7" height="6" rx="1.2" fill="${MARBLE}" ${S(1.6)}/>`;
  const pw = Math.min(w + 8, name.length * fs * .62 + 14);
  return `${sur}<clipPath id="${id}"><path d="${archD(x0, x1, top, bot)}"/></clipPath>
    <g clip-path="url(#${id})"><g transform="translate(${x0} ${top})">${WIN[kind](w, h)}</g></g>
    <path d="${archD(x0, x1, top, bot)}" fill="none" ${S(2.6)}/>
    <rect x="${r1(x0 - 3)}" y="${bot - 2}" width="${w + 6}" height="6" rx="1.5" fill="${MARBLE}" ${S(1.8)}/>
    <rect x="${r1(cx - pw / 2)}" y="${top + 24}" width="${r1(pw)}" height="17" rx="4.5" fill="${INK}"/><rect x="${r1(cx - pw / 2)}" y="${top + 22}" width="${r1(pw)}" height="17" rx="4.5" fill="${BRASS}" ${S(1.8)}/>
    ${T(cx, top + 34.4, name, fs)}`;
}

// the honey marble floor with veins and brass dots (the lobby's own)
function marbleFloor(y0, y1) {
  const id = uid("mf"); let s = `<rect x="0" y="${y0}" width="390" height="${y1 - y0}" fill="#f5e8cf"/>`, dots = "";
  for (let x = -19.5; x < 420; x += 39) for (let r = 0; y0 + r * 18 - 9 < y1; r++) { const cx = x + (r % 2 ? 19.5 : 0), cy = y0 + 9 + r * 18, c = Math.round(x / 39);
    s += `<path d="M${cx},${cy - 9} l19.5,9 l-19.5,9 l-19.5,-9 Z" fill="${(r + c) % 2 ? "#ecd9b6" : "#f5e8cf"}" stroke="#dcc6a0" stroke-width="1"/>`;
    if ((r + c) % 3 === 0) s += `<path d="M${cx - 10},${cy - 2} q5,3 9,1 t9,3" fill="none" stroke="#e2cda6" stroke-width="1.2" stroke-linecap="round"/>`;
    if (r % 2 === 0) dots += `<circle cx="${cx + 19.5}" cy="${cy}" r="1.8" fill="${BRASS}"/>`; }
  return `<clipPath id="${id}"><rect x="0" y="${y0}" width="390" height="${y1 - y0}"/></clipPath><g clip-path="url(#${id})">${s}${dots}</g>`;
}
function ropeLine(pts, k) {   // pts: [x, y] or [x, y, k] (a post's own size, for a rope running back into the room)
  const kk = (q) => q[2] || k; let r = "", p = "";
  pts.forEach((q, i) => { if (!i) return; const a = pts[i - 1], y1 = a[1] - 34 * kk(a) * .92, y2 = q[1] - 34 * kk(q) * .92, mx = (a[0] + q[0]) / 2, my = (y1 + y2) / 2 + 12 * (kk(a) + kk(q)) / 2;
    const d = `M${a[0]},${r1(y1)} Q${r1(mx)},${r1(my)} ${q[0]},${r1(y2)}`;
    r += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${r1(3.2 * (kk(a) + kk(q)))}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#d9453c" stroke-width="${r1(1.8 * (kk(a) + kk(q)))}" stroke-linecap="round"/>`; });
  pts.forEach((q) => { const [x, y] = q; p += `<g transform="translate(${x} ${y}) scale(${kk(q)})"><ellipse cx="0" cy="1" rx="11" ry="3" fill="#000" opacity=".08"/><ellipse cx="0" cy="0" rx="10" ry="3.6" fill="${BRASS}" ${S(2)}/><path d="M-2.4,0 V-34 H2.4 V0 Z" fill="${BRASS}" ${S(2)}/><circle cx="0" cy="-38" r="4.6" fill="${BRASS}" ${S(2)}/><path d="M-1.6,-39.6 a2 2 0 0 1 2.4,-1.4" fill="none" stroke="#fff3c9" stroke-width="1.3" stroke-linecap="round"/></g>`; });
  return r + p;
}

// ======================= the Dinosaur Hall's first screen, with the new scenery =======================
const TEAL = "#7fa3a0", TEAL_D = "#6a8e8b", TEAL_L = "#94b6b2";
// dusty teal plaster with raised panel mouldings and a few flat trowel marks
function tealWall(x, y, w, h) {
  // plaster field with a soft stencil of small four-petal rosettes in offset rows
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${TEAL}"/>`;
  for (let r = 0, yy = y + 14; yy < y + h; yy += 28, r++) for (let xx = x + (r % 2 ? 14 : 0) + 6; xx < x + w; xx += 28)
    s += `<g transform="translate(${xx} ${yy})" fill="#8aaeab"><ellipse cx="0" cy="-2.4" rx="1.2" ry="2"/><ellipse cx="0" cy="2.4" rx="1.2" ry="2"/><ellipse cx="-2.4" cy="0" rx="2" ry="1.2"/><ellipse cx="2.4" cy="0" rx="2" ry="1.2"/></g>`;
  return s;
}
// a walnut dado rail with raised panels below it (base, light top-left edge, shade bottom-right)
function dado(y, y1, panelW = 70) {
  let s = `<rect x="0" y="${y}" width="390" height="${y1 - y}" fill="${TEAL_D}"/>`;
  for (let x = 8; x < 390; x += panelW + 8) { const pw = Math.min(panelW, 382 - x); if (pw < 20) break;
    s += `<rect x="${x}" y="${y + 9}" width="${pw}" height="${y1 - y - 9}" rx="3" fill="${TEAL}" ${S(1.6)}/><path d="M${x + 3},${y1} V${y + 12} H${x + pw - 3}" fill="none" stroke="${TEAL_L}" stroke-width="2.2" stroke-linecap="round"/><path d="M${x + pw - 3},${y + 13} V${y1}" stroke="#5f807d" stroke-width="2.2" stroke-linecap="round"/>`; }
  return s + `<rect x="-2" y="${y - 2}" width="394" height="7" rx="2" fill="${WOOD}" ${S(2)}/><path d="M0,${y} H390" stroke="${WOOD2}" stroke-width="1.6"/>`;
}
// a plinth with a bigger brass plate (readable on a phone)
function plinthL(x0, x1, y, name, got, of) {
  const cx = (x0 + x1) / 2, done = got === of, t = `${name} · ${got} of ${of}`, pw = t.length * 5.9 + 18;
  return `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="20" rx="3" fill="${WOOD}" ${S(2.5)}/><rect x="${x0 + 6}" y="${y + 20}" width="${x1 - x0 - 12}" height="8" fill="${WOOD2}" ${S(2.2)}/>
    <rect x="${r1(cx - pw / 2)}" y="${y + 2.5}" width="${r1(pw)}" height="15" rx="3.5" fill="${BRASS}" ${S(1.5)}/>${T(cx, y + 14.2, t, 10.5)}
    ${done ? `<path transform="translate(${r1(cx + pw / 2 + 12)} ${y + 10}) scale(1.2)" d="M0,-7 L2,-2.3 L7,-2 L3.2,1.3 L4.4,6.3 L0,3.7 L-4.4,6.3 L-3.2,1.3 L-7,-2 L-2,-2.3 Z" fill="#ffd24a" ${S(1.4)}/>` : ""}`;
}
function banner(x, y, w, h) {
  const amm = `<circle cx="${x + w / 2}" cy="${y + h * .42}" r="${w * .3}" fill="#f5ecd6" ${S(1.6)}/><path d="${(() => { let d = ""; for (let i = 0; i <= 60; i++) { const t = i / 60, a = t * 2.4 * Math.PI * 2, r = 1 + (w * .25) * t; d += (i ? "L" : "M") + r1(x + w / 2 + Math.cos(a) * r) + " " + r1(y + h * .42 + Math.sin(a) * r); } return d; })()}" fill="none" stroke="#c48e58" stroke-width="1.3"/>`;
  return `<path d="M${x - 3},${y} H${x + w + 3}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M${x - 3},${y} H${x + w + 3}" stroke="${BRASS}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M${x},${y + 1} H${x + w} V${y + h} L${x + w / 2},${y + h - 9} L${x},${y + h} Z" fill="#b8643e" ${S(2)}/>
    <path d="M${x + 3},${y + 5} H${x + w - 3} M${x + 3},${y + h - 12} L${x + w / 2},${y + h - 18} L${x + w - 3},${y + h - 12}" fill="none" stroke="${GOLD}" stroke-width="1.6"/>${amm}
    <circle cx="${x - 4}" cy="${y}" r="2.6" fill="${BRASS}" ${S(1.2)}/><circle cx="${x + w + 4}" cy="${y}" r="2.6" fill="${BRASS}" ${S(1.2)}/>`;
}
// the hall's wood band and a small brass plate
function wainscot(y0, y1) {
  let s = `<rect x="-2" y="${y0}" width="394" height="${y1 - y0}" fill="${WOOD2}" ${S(2.4)}/><path d="M0,${y0 + 4} H390" stroke="${BRASS}" stroke-width="2.4"/>`;
  if (y1 - y0 > 22) for (let x = 10; x < 390; x += 76) s += `<rect x="${x}" y="${y0 + 10}" width="62" height="${y1 - y0 - 16}" rx="3" fill="${WOOD}" ${S(1.8)}/>`;
  return s;
}
const plate = (cx, y, w, t, fs = 8) => `<rect x="${cx - w / 2}" y="${y + 1.5}" width="${w}" height="${fs + 7}" rx="3.5" fill="${INK}"/><rect x="${cx - w / 2}" y="${y}" width="${w}" height="${fs + 7}" rx="3.5" fill="${BRASS}" ${S(1.5)}/>${T(cx, y + fs + 2.6, t, fs)}`;
// the statues' filters (wood: small details such as faces closed over; gold: bright brass in four flat tones) and the
// carving masks' white-out. Put once in any picture that draws a statue.
const FILTERS = `<filter id="muLight" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="discrete" tableValues="0 0 1 1"/><feFuncG type="discrete" tableValues="0 0 1 1"/><feFuncB type="discrete" tableValues="0 0 1 1"/></feComponentTransfer></filter>
<filter id="muGold" color-interpolation-filters="sRGB" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix in="SourceGraphic" type="saturate" values="0" result="g0"/><feComponentTransfer in="g0" result="gold"><feFuncR type="discrete" tableValues=".5 .659 .788 .91 .965"/><feFuncG type="discrete" tableValues=".34 .51 .627 .753 .89"/><feFuncB type="discrete" tableValues=".15 .227 .314 .376 .627"/></feComponentTransfer><feMorphology in="SourceAlpha" operator="dilate" radius="1.5" result="fat"/><feFlood flood-color="#7a4e32"/><feComposite in2="fat" operator="in" result="edge"/><feMerge><feMergeNode in="edge"/><feMergeNode in="gold"/></feMerge></filter>
<filter id="muWood" color-interpolation-filters="sRGB" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceGraphic" operator="dilate" radius="1.6" result="d1"/><feMorphology in="d1" operator="erode" radius="1.6" result="c1"/><feComposite in="c1" in2="SourceAlpha" operator="in" result="c2"/><feColorMatrix in="c2" type="saturate" values="0" result="g0"/><feComponentTransfer in="g0" result="wood"><feFuncR type="discrete" tableValues=".455 .541 .769 .847"/><feFuncG type="discrete" tableValues=".282 .353 .557 .659"/><feFuncB type="discrete" tableValues=".176 .227 .345 .455"/></feComponentTransfer><feMorphology in="SourceAlpha" operator="dilate" radius="1.5" result="fat"/><feFlood flood-color="#7a4e32"/><feComposite in2="fat" operator="in" result="edge"/><feMerge><feMergeNode in="edge"/><feMergeNode in="wood"/></feMerge></filter><filter id="muWoodKeep" color-interpolation-filters="sRGB" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix in="SourceGraphic" type="saturate" values="0" result="g0"/><feComponentTransfer in="g0" result="wood"><feFuncR type="discrete" tableValues=".455 .541 .769 .847"/><feFuncG type="discrete" tableValues=".282 .353 .557 .659"/><feFuncB type="discrete" tableValues=".176 .227 .345 .455"/></feComponentTransfer><feMorphology in="SourceAlpha" operator="dilate" radius="1.5" result="fat"/><feFlood flood-color="#7a4e32"/><feComposite in2="fat" operator="in" result="edge"/><feMerge><feMergeNode in="edge"/><feMergeNode in="wood"/></feMerge></filter>`;

window.MUSEUM_GLOW = { INK, SOFT, CREAM, PAPER, YEL, WOOD, WOOD2, BRASS, BRASS2, GOLD, MARBLE, WALL, STONE, FONT, S, T, G, L2, r1, uid, archD, smooth,
  cloud, sage, pebble, hoodoo3, cliffs, badlands2, statue, FIG, WIN, parquet, archAt, jazzDoor, marbleFloor, ropeLine, tealWall, dado, plinthL, banner, wainscot, plate, FILTERS, TEAL, TEAL_D, TEAL_L };
})();
