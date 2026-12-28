/* Cozy Arcade Museum: the Aquarium (museum.html#aquarium), the dive (update 2, Jaime's approved mock-up of 2026-12-27).
 *
 * One tall tank you scroll down through, from the bright surface to the dark sea floor, like the Dinosaur Hall:
 *   1. The Sunlit Reef: light shafts, two coral outcrops, the coral garden on the reef flat (betta, goldfish,
 *      rainbowfish, clownfish in its anemone, the starfish on its rock; the Royal Fish's spot, once found);
 *   2. The Kelp Forest: golden kelp with floats, three seahorses holding on, the diver's helmet (pufferfish, koi,
 *      golden koi, sea turtle);
 *   3. The Deep: moon jellies, sea whips, a lanternfish with its lights, the sunken ship and the treasure chest
 *      (jellyfish, whale; the Whale Shark's spot, once found).
 * Every sea friend is the museum's own specimen drawing (MUSEUM_FISH), placed at its home. Not found yet: a pale
 * outline with a "?". The two secret friends (Royal Fish, Whale Shark) have no outline at all until found (Jaime).
 * The playthings ("fun things to touch") are drawn in their own little pictures over the scene so they can move
 * without the whole tank being painted again: the pearl clam, the crab, the seahorses, the helmet, the jellies, the
 * lanternfish, the ship's portholes and the chest. js/museum-aqua-life.js brings it all to life.
 * House style: flat fills, one warm-brown outline (#7a4e32), no gradients, blur or glow filters: a glow is a few flat
 * translucent rings. No stripes or gingham behind anything.
 *
 * room(o) -> { svg, over, H, W, sections }
 *   o: { list: MUSEUM_DATA.shown("fish") (in the cards' order), hold: [ids found but not shown yet (they swim in)] }
 *   svg      the scene (W x H units, W = 390), static
 *   over     the buttons and playthings laid over it, placed in %: a friend is .aq-fish[data-i] (its place in o.list)
 *   sections [{ id, name, y }] for the chips
 * Sets window.MUSEUM_AQUA. */
(function () {
"use strict";
const W = 390, H = 2280;
const INK = "#7a4e32", CREAM = "#fffdf8", WOOD = "#8a5c40", BRASS = "#e8c069", GOLD = "#e0b04a";
const FONT = 'ui-rounded, "SF Pro Rounded", "Nunito", "Varela Round", "Segoe UI", system-ui, sans-serif';
const r1 = (n) => Math.round(n * 10) / 10;
const S = (w = 2.5) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
let UID = 0; const uid = (p) => "aq" + p + (++UID);
const P = (d, fill, w = 2.2, extra = "") => `<path d="${d}" fill="${fill}" ${S(w)}${extra}/>`;
const F = (d, fill, op) => `<path d="${d}" fill="${fill}"${op != null ? ` opacity="${op}"` : ""}/>`;
const L = (d, c = INK, w = 1.6, op) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${op != null ? ` opacity="${op}"` : ""}/>`;
const Cc = (x, y, r, fill, w) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}"${w ? " " + S(w) : ""}/>`;
const G = (tf, s, cls) => `<g${cls ? ` class="${cls}"` : ""} transform="${tf}">${s}</g>`;
const T = (x, y, t, size) => `<text x="${x}" y="${y}" font-family='${FONT}' font-size="${size}" font-weight="900" fill="${INK}" text-anchor="middle">${t}</text>`;
// a thick stroked limb: the outline, then the colour on top
const limb = (d, c, w, hi) => L(d, INK, w + 4.4) + L(d, c, w) + (hi ? L(d, hi, Math.max(1.2, w * .28)) : "");
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const eye = (x, y, k = 1) => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(2.5 * k)}" ry="${r1(3.7 * k)}" fill="${INK}"/>${Cc(x + .9 * k, y - 1.5 * k, .9 * k, CREAM)}`;
// a flat "glow": translucent rings, no blur
const halo = (x, y, r, c, n = 3, op = .16) => { let s = ""; for (let i = n; i >= 1; i--) s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * (1 + i * .55))}" fill="${c}" opacity="${r1(op * (1.15 - i * .25) * 100) / 100}"/>`; return s; };
// a smooth closed path through points (Catmull-Rom)
function smooth(pts, closed = true) {
  const n = pts.length, at = (i) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M${r1(pts[0][0])},${r1(pts[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) { const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    d += ` C${r1(p1[0] + (p2[0] - p0[0]) / 6)},${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)},${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${r1(p2[0])},${r1(p2[1])}`; }
  return d + (closed ? " Z" : "");
}
const plate = (cx, y, w, t, fs, done) => `<rect x="${cx - w / 2}" y="${y + 1.5}" width="${w}" height="${fs + 7}" rx="3.5" fill="${INK}"/><rect x="${cx - w / 2}" y="${y}" width="${w}" height="${fs + 7}" rx="3.5" fill="${BRASS}" ${S(1.5)}/>${T(cx, y + fs + 2.6, t, fs)}`
  + (done ? [cx - w / 2 - 11, cx + w / 2 + 11].map((x) => `<path transform="translate(${r1(x)} ${r1(y + (fs + 7) / 2)})" d="M0,-6 L1.8,-2 L6,-1.7 L2.8,1.1 L3.8,5.4 L0,3.2 L-3.8,5.4 L-2.8,1.1 L-6,-1.7 L-1.8,-2 Z" fill="#ffd24a" ${S(1.3)}/>`).join("") : "");

// ======================= coral and reef critters (scenery) =======================
// branching (staghorn) coral: a tree of rounded limbs, a light highlight, pale tips
function staghorn(x, y, k, c, hi, tip) {
  const br = [["M0,0 C-2,-14 -10,-22 -18,-34", 6], ["M-9,-20 C-16,-24 -24,-24 -30,-30", 4.6], ["M0,0 C2,-18 2,-30 -2,-46", 6.4], ["M1,-28 C8,-34 10,-42 10,-50", 4.8], ["M0,0 C6,-10 16,-16 24,-26", 6], ["M16,-17 C24,-18 30,-14 34,-18", 4.4], ["M-1,-36 C-8,-42 -10,-50 -12,-56", 4]];
  const tips = [[-18, -34], [-30, -30], [-2, -46], [10, -50], [24, -26], [34, -18], [-12, -56]];
  let s = ""; br.forEach(([d, w]) => { s += L(d, INK, w + 4.4); }); br.forEach(([d, w]) => { s += L(d, c, w); }); br.forEach(([d, w]) => { s += L(d, hi, w * .3, .9); });
  tips.forEach(([a, b]) => { s += Cc(a, b, 2.2, tip); });
  return G(`translate(${x} ${y}) scale(${k})`, s);
}
// brain coral: a dome with meandering grooves and a shade band low on the right
function brain(x, y, k, c, c2, groove) {
  const id = uid("br"), d = "M-34,0 C-36,-30 -14,-40 0,-40 C14,-40 36,-30 34,0 Z";
  const gr = "M-26,-6 c0,-10 8,-12 9,-4 c1,-12 11,-12 11,-2 c0,-10 10,-12 11,-2 c1,-8 10,-8 10,2 M-22,-18 c4,-8 10,-8 12,-2 c2,-8 12,-10 14,-2 c2,-6 10,-6 12,2 M-12,-30 c4,-5 10,-5 12,0 c3,-4 9,-4 11,1";
  return G(`translate(${x} ${y}) scale(${k})`, `<clipPath id="${id}"><path d="${d}"/></clipPath>${F(d, c)}<g clip-path="url(#${id})">${F("M8,-44 C30,-30 34,-12 40,4 L-40,4 C-10,0 10,-6 18,-24 Z", c2)}</g>${L(gr, groove, 2.4)}${P(d, "none", 2.4 / k)}`);
}
// a sea fan: a flat lacy fan on a short trunk, veins and cross-ties
function seaFan(x, y, k, c, vein, rot = 0) {
  const d = "M0,-4 C-10,-8 -40,-14 -46,-36 C-50,-56 -26,-68 0,-68 C26,-68 50,-56 46,-36 C40,-14 10,-8 0,-4 Z";
  const v = "M0,-4 V-64 M0,-10 C-14,-16 -30,-26 -38,-44 M-20,-20 C-30,-30 -32,-46 -26,-60 M0,-10 C14,-16 30,-26 38,-44 M20,-20 C30,-30 32,-46 26,-60 M0,-30 C-6,-42 -10,-52 -12,-64 M0,-30 C6,-42 10,-52 12,-64";
  const ties = "M-32,-40 L-24,-46 M-36,-30 L-28,-26 M24,-46 L32,-40 M28,-28 L36,-32 M-10,-54 L-2,-56 M4,-50 L12,-54 M-8,-20 L6,-22 M-22,-54 L-16,-58 M18,-58 L24,-54";
  return G(`translate(${x} ${y}) rotate(${rot}) scale(${k})`, `${P("M-4,4 L-2.4,-8 L2.4,-8 L4,4 Z", vein, 1.8 / k)}${P(d, c, 2.4 / k)}${L(v, vein, 2.2)}${L(ties, vein, 1.4)}`);
}
// table coral: a wide scalloped plate on a stalk; light top, dots of shade underneath
function tableCoral(x, y, k, c, top, under) {
  const plateD = "M-50,-30 C-52,-36 -40,-40 -30,-40 C-10,-44 10,-44 30,-40 C42,-40 54,-36 50,-30 C46,-26 40,-28 36,-25 C30,-22 24,-26 18,-23 C12,-20 6,-24 0,-22 C-6,-20 -12,-24 -18,-22 C-24,-20 -30,-25 -36,-24 C-42,-23 -48,-26 -50,-30 Z";
  let dots = ""; for (let i = 0; i < 9; i++) dots += Cc(-36 + i * 9, -35 + (i % 2) * 2.4, 1.3, under);
  return G(`translate(${x} ${y}) scale(${k})`, `${P("M-7,0 C-6,-10 -5,-18 -6,-24 L6,-24 C5,-18 6,-10 7,0 Z", c, 2.4 / k)}${L("M-2,-4 V-20", top, 2)}
    ${P(plateD, c, 2.4 / k)}${F("M-46,-33 C-40,-39 -20,-41 0,-41 C20,-41 40,-39 46,-33 C30,-35 -30,-35 -46,-33 Z", top)}${dots}`);
}
// a soft "tree" coral: puffy clusters on a pale trunk
function softTree(x, y, k, c, c2, trunk) {
  const puffs = [[-14, -30, 9], [0, -40, 10], [14, -30, 9], [-6, -22, 8], [8, -20, 8], [-20, -18, 6.5], [20, -16, 6.5]];
  let s = limb("M0,0 C0,-8 -2,-14 -8,-20 M0,-4 C2,-12 6,-16 10,-20 M0,-6 C0,-18 0,-26 0,-34", trunk, 4.6);
  puffs.forEach(([a, b, r]) => { s += `<ellipse cx="${a}" cy="${b}" rx="${r}" ry="${r1(r * .86)}" fill="${c}" ${S(2 / k)}/>`; });
  puffs.forEach(([a, b, r]) => { s += `<ellipse cx="${r1(a + r * .25)}" cy="${r1(b + r * .3)}" rx="${r1(r * .6)}" ry="${r1(r * .42)}" fill="${c2}"/>`; });
  puffs.forEach(([a, b, r]) => { s += Cc(a - r * .35, b - r * .3, 1.2, CREAM); });
  return G(`translate(${x} ${y}) scale(${k})`, s);
}
// finger (leather) coral: soft upright lobes with polyp dots
function fingers(x, y, k, c, c2, dot) {
  const lobes = [[-14, -26, -12], [-4, -36, -4], [7, -32, 6], [16, -22, 14]];
  let s = "";
  lobes.forEach(([a, b, rot]) => { s += G(`rotate(${rot} ${a} 0)`, P(`M${a - 6},2 C${a - 7},${b + 8} ${a - 6},${b} ${a},${b} C${a + 6},${b} ${a + 7},${b + 8} ${a + 6},2 Z`, c, 2.2 / k) + F(`M${a + 1},${b + 4} C${a + 5},${b + 6} ${a + 5},${b + 18} ${a + 5},0 L${a + 1},0 Z`, c2)); });
  lobes.forEach(([a, b, rot]) => { for (let i = 0; i < 3; i++) s += G(`rotate(${rot} ${a} 0)`, Cc(a - 1.5 + (i % 2) * 3, b + 7 + i * 7, 1.2, dot)); });
  return G(`translate(${x} ${y}) scale(${k})`, s + P("M-22,2 C-14,-4 14,-4 22,2 Z", c2, 2 / k));
}
// tube corals: a cluster of tubes with open mouths
function tubes(x, y, k, c, c2, mouth) {
  const t = [[-12, 26, 7], [-2, 36, 7.4], [9, 30, 7], [18, 20, 6], [-20, 16, 6]];
  let s = "";
  t.sort((a, b) => b[1] - a[1]).forEach(([a, h, r]) => {
    s += P(`M${a - r},0 V${-h} H${a + r} V0 Z`, c, 2.2 / k) + F(`M${a + r * .3},${-h + 2} H${a + r - 1} V-1 H${a + r * .3} Z`, c2);
    s += `<ellipse cx="${a}" cy="${-h}" rx="${r}" ry="${r1(r * .42)}" fill="${mouth}" ${S(2 / k)}/><ellipse cx="${a}" cy="${r1(-h + .6)}" rx="${r1(r * .5)}" ry="${r1(r * .2)}" fill="${c2}"/>`;
  });
  return G(`translate(${x} ${y}) scale(${k})`, s);
}
// sea anemone: a squat column and two rows of tentacles with pale tips
function anemone(x, y, k, c, c2, tip, col) {
  let back = "", front = "";
  for (let i = 0; i < 6; i++) { const a = -20 + i * 8, d = `M${a},-12 q${r1(a * .2)},-10 ${r1(a * .5)},-20`; back += limb(d, c2, 3.6) + Cc(a + a * .5, -32, 2.4, tip, 1.4); }
  for (let i = 0; i < 11; i++) { const a = -25 + i * 5, d = `M${a},-10 q${r1(a * .35)},-10 ${r1(a * .8)},-18`; front += limb(d, c, 3.8) + Cc(a + a * .8, -28, 2.6, tip, 1.4); }
  return G(`translate(${x} ${y}) scale(${k})`, `${back}${front}${P("M-24,0 C-26,-10 -16,-13 0,-13 C16,-13 26,-10 24,0 Z", col, 2.4 / k)}${F("M6,-12 C16,-12 24,-9 23,-1 L8,-1 Z", c2)}${L("M-16,-4 V-9 M-6,-3 V-10 M6,-3 V-10", c2, 1.6)}`);
}
// a sea urchin: a dark round body, a ring of short spines, light spots
function urchin(x, y, k, c, c2) {
  let sp = "";
  for (let i = 0; i < 15; i++) { const a = Math.PI + (i / 14) * Math.PI; sp += `M${r1(Math.cos(a) * 9)},${r1(Math.sin(a) * 8 - 2)} L${r1(Math.cos(a) * 19)},${r1(Math.sin(a) * 17 - 2)} `; }
  return G(`translate(${x} ${y}) scale(${k})`, `${L(sp, INK, 4.2)}${L(sp, c2, 1.8)}${P("M-12,0 C-12,-14 12,-14 12,0 Z", c, 2.2 / k)}${F("M2,-11 C8,-10 11,-6 11,-1 L4,-1 Z", c2)}${Cc(-4, -8, 1.6, "#c9a6d6")}${Cc(0, -10, 1.2, "#c9a6d6")}`);
}
// a plain starfish (scenery: no face; the collected Starfish has one)
function star(x, y, k, c, c2, rot = 0) {
  const pt = (a, r) => `${r1(Math.cos(a) * r)},${r1(Math.sin(a) * r)}`; let d = "";
  for (let i = 0; i < 5; i++) { const a = (-90 + i * 72) * Math.PI / 180; if (!i) d += `M${pt(a - Math.PI / 5, 5.6)}`; d += ` C${pt(a - .26, 15)} ${pt(a + .26, 15)} ${pt(a + Math.PI / 5, 5.6)}`; }
  let dots = ""; for (let i = 0; i < 5; i++) { const a = (-90 + i * 72) * Math.PI / 180; dots += Cc(Math.cos(a) * 6.5, Math.sin(a) * 6.5, 1, c2) + Cc(Math.cos(a) * 10, Math.sin(a) * 10, .9, c2); }
  return G(`translate(${x} ${y}) rotate(${rot}) scale(${k})`, P(d + "Z", c, 1.8 / k) + dots + Cc(0, 0, 1.4, c2));
}
const scallop = (x, y, k, c, rib, rot = 0) => G(`translate(${x} ${y}) rotate(${rot}) scale(${k})`, `${P("M-4,0 L-6,3 L6,3 L4,0 Z", c, 1.6 / k)}${P("M0,0 C-10,-1 -14,-8 -12,-14 C-8,-18 8,-18 12,-14 C14,-8 10,-1 0,0 Z", c, 1.8 / k)}${L("M0,-1 V-16 M-3,-1 L-7,-15 M3,-1 L7,-15 M-5,-2 L-11,-11 M5,-2 L11,-11", rib, 1.3)}`);
const cone = (x, y, k, c, band, rot = 0) => G(`translate(${x} ${y}) rotate(${rot}) scale(${k})`, `${P("M-12,0 C-12,-6 -4,-9 4,-8 L14,-3 C14,0 10,2 4,2 C-2,3 -12,3 -12,0 Z", c, 1.8 / k)}${L("M-6,-6 C-4,-2 -4,0 -6,2 M0,-8 C2,-4 2,-1 0,2 M6,-6 C7,-3 7,-1 6,1", band, 1.4)}`);
// a giant clam: a wavy ridged shell, open, a spotted blue mantle between the lips
function giantClam(x, y, k) {
  const shell = "M-30,0 C-34,-6 -32,-14 -26,-18 L-20,-14 L-16,-22 L-10,-16 L-4,-24 L2,-16 L8,-24 L14,-16 L20,-22 L24,-14 L30,-18 C34,-12 34,-6 30,0 Z";
  return G(`translate(${x} ${y}) scale(${k})`, `${P(shell, "#eee3c8", 2.4 / k)}
    ${P("M-24,-15 C-24,-30 24,-30 26,-15 C20,-12 14,-16 8,-13 C2,-11 -4,-15 -10,-12 C-16,-10 -20,-14 -24,-15 Z", "#4fa6c8", 2 / k)}${F("M-18,-20 C-10,-28 12,-28 20,-20 C10,-23 -10,-23 -18,-20 Z", "#7cc6dc")}${[[-14, -19], [-5, -21], [4, -21], [13, -19]].map(([a, b]) => Cc(a, b, 1.5, "#d6f6f4")).join("")}${L("M-8,-14 q4,-3 8,0", INK, 1.6)}${F("M-28,-4 L28,-4 L30,0 L-30,0 Z", "#d9c9a6")}${L("M-20,-12 V-2 M-10,-14 V-2 M2,-14 V-2 M14,-14 V-2 M24,-12 V-2", "#d2c19c", 1.6)}`);
}
// a rock: knobbly, a shade side and pale crust patches
function rock(pts, c, c2, crust) {
  const id = uid("rk"), d = smooth(pts);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), mx = (x0 + x1) / 2;
  let cr = ""; (crust || []).forEach(([a, b, r, col]) => { cr += `<ellipse cx="${r1(a)}" cy="${r1(b)}" rx="${r}" ry="${r1(r * .55)}" fill="${col}"/>`; });
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>${F(d, c)}<g clip-path="url(#${id})">${F(`M${r1(mx + (x1 - x0) * .18)},${y0 - 4} C${r1(mx + (x1 - x0) * .1)},${r1(y0 + (y1 - y0) * .4)} ${r1(mx + (x1 - x0) * .2)},${r1(y0 + (y1 - y0) * .7)} ${r1(mx + (x1 - x0) * .06)},${y1 + 4} H${x1 + 4} V${y0 - 4} Z`, c2)}${cr}</g>${P(d, "none", 2.4)}`;
}
// bubbles: hollow cream rings
const bubbles = (x, y, list) => `<g fill="none" stroke="${CREAM}" stroke-width="1.8" opacity=".9">${list.map(([dx, dy, r]) => `<circle cx="${x + dx}" cy="${y - dy}" r="${r}"/>`).join("")}</g>`;

// ======================= kelp =======================
// a kelp stalk: a wavy stipe with blades alternating, each with a round float at its base
const kelpX = (x, yb, y, ph, amp) => x + Math.sin((yb - y) / 70 + ph) * amp;
function kelp(x, yb, yt, o = {}) {
  const c = o.c || "#c3a54a", c2 = o.c2 || "#a38532", hi = o.hi || "#dcc274", amp = o.amp || 9, ph = o.ph || 0, back = o.back;
  const pts = []; for (let y = yb; y >= yt; y -= 18) pts.push([kelpX(x, yb, y, ph, amp), y]);
  const st = smooth(pts, false);
  let bl = "";
  const step = o.step || 40;
  for (let y = yb - 30, i = 0; y > yt + 10; y -= step, i++) {
    const sx = kelpX(x, yb, y, ph, amp), side = i % 2 ? 1 : -1, len = (o.len || 34) * (1 - .25 * ((yb - y) / (yb - yt))), wd = o.wd || 8;
    const tx = sx + side * len * .78, ty = y - len * .62;
    const d = `M${r1(sx)},${r1(y)} C${r1(sx + side * wd)},${r1(y - wd * 1.4)} ${r1(tx - side * wd * .2)},${r1(ty + wd * 1.6)} ${r1(tx)},${r1(ty)} C${r1(tx - side * wd * 1.4)},${r1(ty + wd * .4)} ${r1(sx - side * 2)},${r1(y - wd * .4)} ${r1(sx)},${r1(y)} Z`;
    if (back) bl += F(d, c); else bl += P(d, c, 2) + L(`M${r1(sx + side * 3)},${r1(y - 3)} Q${r1(sx + side * len * .4)},${r1(y - len * .2)} ${r1(tx - side * 4)},${r1(ty + 3)}`, c2, 1.4);
    if (!back) bl += Cc(sx + side * 2.4, y - 1.5, 3.4, hi, 1.6);
  }
  if (back) return L(st, c, o.w || 5) + bl;
  return L(st, INK, 8.4) + L(st, c2, 4.2) + L(st, hi, 1.2, .8) + bl;
}

// ======================= the playthings (each drawn in scene units; the overlay's viewBox picks it out) =======================
// a seahorse facing right: coronet, tube snout, dorsal fin, belly rings. Its tail curls round a kelp stalk (the stalk
// piece in front of the tail is drawn last, so the tail wraps it). Two tails: at rest, and curled up tight (a tap).
function seahorse(k, c, c2) {
  const body = "M9,4 C9,0 13,-2 16,0 L17,-3 L19,0 C21,1 22,3 22,5 L31,7 C33,7.5 33,10.5 31,11 L22,12 C20,13 19,15 20,17 C26,20 28,28 25,34 C23,38 19,40 16,42 C13,44 12,48 13,51 L8,51 C7,46 8,42 10,38 C7,34 6,28 7,22 C7,17 6,12 8,8 Z";
  const tail = "M10.5,50 C10,57 12,62 17,62 C21,62 22,57 19,55 C16,53 14,56 16,58";
  const tail2 = "M10.5,50 C9,57 11,62.5 16.5,62.8 C21.5,63 23.5,58 20.5,55.4 C17.8,53.2 14.4,55.2 15.3,58 C16,60 18.8,59.9 19,57.8 C19.1,56.6 17.8,56.2 17.2,57";
  const fin = "M7,24 C1,22 -2,28 0,33 C3,32 6,30 8,30 Z";
  const rings = "M19,22 Q21,23 23,22 M20,26.5 Q22.5,27.5 25,26.5 M20,31 Q22.5,32 24.5,31 M19,35 Q21,36 22.5,35";
  const id = uid("sh");
  return `<g class="aq-tail0">${limb(tail, c, 4)}</g><g class="aq-tail1">${limb(tail2, c, 4)}</g><g class="aq-shb">${P(fin, c2, 1.8)}${L("M1.5,26 L6,27 M1,30 L6,29.4", c, 1.1)}
    <clipPath id="${id}"><path d="${body}"/></clipPath>${F(body, c)}<g clip-path="url(#${id})">${F("M14,16 C20,18 26,24 26,32 C26,38 20,42 16,44 L14,44 Z", c2)}</g>${L(rings, INK, 1.1, .5)}
    ${P(body, "none", 2)}${eye(17, 6, .62)}${Cc(14.5, 1.5, 1.1, c2)}</g>`;
}
// a moon jelly: a pale see-through bell with four petal rings, four frilly arms, a fringe; flat glow rings
function moonJelly() {
  const bell = "M-20,0 C-20,-16 -10,-24 0,-24 C10,-24 20,-16 20,0 C16,3 12,1 10,0 C7,3 3,3 0,1 C-3,3 -7,3 -10,0 C-12,1 -16,3 -20,0 Z";
  const arms = ["M-7,1 c-3,8 3,12 -1,20 c-2,4 1,8 -1,12", "M-2,2 c-2,8 3,14 0,22 c-1,4 1,7 0,10", "M3,2 c2,8 -3,14 0,22 c1,4 -1,7 0,10", "M7,1 c3,8 -3,12 1,20 c2,4 -1,8 1,12"];
  let fr = ""; for (let i = 0; i < 9; i++) { const a = -18 + i * 4.5; fr += `M${r1(a)},1 q${i % 2 ? 1.6 : -1.6},7 0,${12 + (i % 3) * 3} `; }
  return `${halo(0, -10, 20, "#d8ecff", 2, .13)}${L(fr, "#e7f2ff", 1.1, .75)}${arms.map((d) => L(d, INK, 4.6, .55) + L(d, "#f2e6ff", 2.6)).join("")}
    ${P(bell, "#cfe0f7", 2)}${F("M-16,-6 C-12,-18 12,-18 16,-6 C10,-10 -10,-10 -16,-6 Z", "#e6f0ff")}
    ${[[-10, -8, 2.2, 3.2], [0, -9.5, 3.6, 3.4], [10, -8, 2.2, 3.2]].map(([a, b, rx, ry]) => `<ellipse cx="${a}" cy="${b}" rx="${rx}" ry="${ry}" fill="none" stroke="#c9a7e8" stroke-width="2"/>`).join("")}${L("M-13,-14 C-10,-19 -5,-21 -1,-21", CREAM, 2, .9)}`;
}
// the lanternfish (Jaime: "it must read as a glowing fish at a glance"): a small dark blue fish with a big eye and
// rows of bright light organs along its belly and side, each in two flat glow rings, a light at its nose by the eye and
// one on the tail. Faces left. The whole fish sits in three faint rings of its own light.
const LANTERN_LIGHTS = [[14, 27.4], [20.4, 29.6], [26.8, 30.8], [33.2, 31], [39.6, 30.2], [46, 28.4], [23, 23.6], [31, 24.4], [39, 23.8]];
function lanternfish() {
  const B = "M6,21 C6,12 16,7 30,8 C42,9 50,14 54,18 L54,25 C50,29 42,33 30,33 C16,34 6,30 6,21 Z";
  const id = uid("lf");
  const tail = "M53,18 C57,14 61,10 66,8 C66,14 64,18 61,21.5 C64,25 66,29 66,35 C61,33 57,29 53,25 Z";
  const light = (a, b, k) => `<circle class="aq-lr" cx="${a}" cy="${b}" r="${r1(4.2 * k)}" fill="#8ff3ff" opacity=".32"/><circle cx="${a}" cy="${b}" r="${r1(2.8 * k)}" fill="#c6fbff" opacity=".6"/>${Cc(a, b, 1.55 * k, "#f8ffff")}`;
  const lights = LANTERN_LIGHTS.map(([a, b], i) => light(a, b, i < 6 ? 1 : .8)).join("");
  return `<g class="aq-halo">${halo(32, 21, 18, "#8fe9f6", 3, .12)}</g>
    ${P(tail, "#2f4c80", 2)}${L("M56,19 L63,12 M56,24 L63,31", "#243c66", 1.2)}
    ${P("M24,9 C26,3 32,1 38,2 C37,5 37,8 38,10 Z", "#2f4c80", 1.8)}${P("M44,12 C45,9 48,8 50,9 C49,11 49,13 50,14 Z", "#2f4c80", 1.6)}
    <clipPath id="${id}"><path d="${B}"/></clipPath>${F(B, "#3f62a0")}<g clip-path="url(#${id})">${F("M0,22 C16,24 34,24 60,20 L60,40 L0,40 Z", "#7a93bd")}${F("M0,0 H60 V14 C40,11 20,12 0,15 Z", "#2c4a82")}${lights}</g>${P(B, "none", 2)}
    ${P("M28,19 C32,17 37,19 37,22 C33,23.6 30,23 28,19 Z", "#6d8cc0", 1.5)}${light(58.5, 21.5, .9)}
    ${Cc(15, 16.8, 5.4, "#e9f2fb", 1.6)}<ellipse cx="14.4" cy="17" rx="3" ry="3.9" fill="${INK}"/>${Cc(15.4, 15.4, 1.1, CREAM)}${light(7.6, 18, .75)}${L("M6.5,22.5 C8.5,24 10.5,24 12,23", INK, 1.4)}`;
}
// the pearl clam, shut: a pink ribbed shell on the sand. A tap opens the lid on its hinge (the left end) and shows the
// pearl inside, with a flat glint ring.
function pearlClam() {
  const lid = "M-18,-4 C-20,-18 -8,-26 2,-25 C13,-24 21,-15 18,-6 C10,-3 -8,-2 -18,-4 Z", base = "M-18,-4 C-16,5 16,5 18,-6 C10,-3 -8,-2 -18,-4 Z";
  const ribs = "M0,-4 L-5,-23 M0,-4 L5,-24 M0,-4 L12,-19 M0,-4 L-12,-19 M0,-4 L16,-11 M0,-4 L-16,-10";
  return `${P(base, "#e7a9b6", 2)}${F("M-14,-3.6 C-6,-2.4 8,-2.8 15,-5.2 C11,-1 -9,0 -14,-3.6 Z", "#fbe1e6")}
    <g class="aq-pearl">${halo(1, -8, 5, "#fffbea", 2, .26)}${Cc(1, -8, 5, "#fffaf0", 1.8)}${L("M-1.6,-10.2 q1.4,-1.6 3,-1.2", "#ffffff", 1.4)}${Cc(2.8, -6.4, 1, "#efe3cf")}</g>
    <g class="aq-lid">${P(lid, "#e7a9b6", 2)}${L(ribs, "#c97f92", 1.4)}${F("M-12,-19 C-6,-24 4,-24 10,-21 C4,-22 -4,-22 -12,-19 Z", "#f4c6cf")}</g>
    ${L("M-10,1 L-8,-2 M0,2.6 V-2 M10,1 L8,-2", "#c97f92", 1.3)}`;
}
// the treasure chest: the lid shut (a tap pops it open: gold, Sparkle Swap's gems, pearls, and its glow)
function chest() {
  return `<g class="aq-open">${halo(0, -20, 22, "#ffe08a", 3, .14)}
    <path d="M-23,-20 L-21,-50 C-10,-56 10,-56 21,-50 L23,-20 Z" fill="#a06d4b" ${S(2.4)}/><path d="M-18,-22 L-17,-45 C-8,-49 8,-49 17,-45 L18,-22 Z" fill="#6e452f"/><path d="M-21.5,-44 C-10,-50 10,-50 21.5,-44" fill="none" stroke="${GOLD}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M-20,-20 C-14,-30 14,-30 20,-20 Z" fill="${GOLD}" ${S(2)}/><circle cx="-12" cy="-23" r="3.4" fill="#ffe08a" ${S(1.5)}/><circle cx="13" cy="-22" r="3.4" fill="#ffe08a" ${S(1.5)}/>
    <g id="muChestGems"><circle cx="-3" cy="-27" r="4" fill="#f39a8b" ${S(1.5)}/><circle cx="6" cy="-26" r="4" fill="#bfe7e4" ${S(1.5)}/></g></g>
    <g class="aq-shut"><path d="M-25,-19 C-25,-37 25,-37 25,-19 Z" fill="#a06d4b" ${S(2.4)}/><path d="M-12,-32 V-19 M12,-32 V-19" stroke="#8a5c40" stroke-width="2"/><path d="M-22,-24 C-18,-33 18,-33 22,-24" fill="none" stroke="${GOLD}" stroke-width="2.4" stroke-linecap="round"/></g>
    <path d="M-24,-20 H24 V0 H-24 Z" fill="#a06d4b" ${S(2.4)}/><path d="M-24,-12 H24" stroke="${GOLD}" stroke-width="3"/><path d="M-12,-20 V0 M12,-20 V0" stroke="#8a5c40" stroke-width="2"/><rect x="-4.5" y="-15" width="9" height="9" rx="2" fill="${GOLD}" ${S(1.8)}/>
    <circle cx="-31" cy="-1" r="3.4" fill="#ffe08a" ${S(1.5)}/><circle cx="31" cy="0" r="3" fill="#ffe08a" ${S(1.5)}/>
    ${L("M18,-1 C24,3 30,4 40,2", INK, 4)}${[22, 26, 30, 34, 38].map((a, i) => Cc(a, [1, 2.6, 3.4, 3.4, 2.2][i], 1.9, "#fffaf0", 1.2)).join("")}`;
}
// the hermit crab: legs and claw out of a cream spiral shell (a tap: it ducks inside)
const crab = () => `<g class="aq-crabb"><path d="M-9,-2 l-5,4 M-5,-1 l-3,6 M9,-2 l5,4" ${S(2)}/><path d="M-12,-6 c-5,-2 -8,2 -5,5" fill="none" ${S(2)}/>
  <path d="M-13,-3 C-13,-10 -2,-10 -1,-4 Z" fill="#f39a6b" ${S(2)}/><path d="M-10,-9 v-4 M-6,-9 v-4" ${S(1.6)}/><circle cx="-10" cy="-13.5" r="1.5" fill="${INK}"/><circle cx="-6" cy="-13.5" r="1.5" fill="${INK}"/></g>
  <path d="M-4,0 C-6,-14 6,-20 13,-12 C18,-6 14,0 8,0 Z" fill="#fff1dc" ${S(2)}/><path d="M2,-2 C0,-9 6,-13 10,-9 C12,-6 10,-3 7,-4" fill="none" stroke="#e3b06a" stroke-width="1.8" stroke-linecap="round"/>`;
// the old diver's helmet, a little weed growing on it (a tap: it burps a stream of bubbles)
const helmet = () => `<path d="M-22,0 C-24,-8 22,-8 22,0 Z" fill="#d9a441" ${S(2.4)}/><path d="M-18,-6 C-20,-34 -8,-42 0,-42 C8,-42 20,-34 18,-6 Z" fill="${GOLD}" ${S(2.4)}/>
  <circle cx="0" cy="-22" r="10.5" fill="#d9a441" ${S(2.2)}/><circle cx="0" cy="-22" r="6.8" fill="#5f8fb0" ${S(1.8)}/><circle class="aq-hlit" cx="0" cy="-22" r="5.6" fill="#bfe7f4"/><path d="M-4,-25 q3,-3 6,-1" fill="none" stroke="${CREAM}" stroke-width="1.6" stroke-linecap="round"/>
  <circle cx="-15" cy="-18" r="4" fill="#d9a441" ${S(1.8)}/><circle cx="15" cy="-18" r="4" fill="#d9a441" ${S(1.8)}/><circle cx="0" cy="-41" r="3.6" fill="#d9a441" ${S(1.8)}/>
  ${P("M8,-38 C10,-46 18,-46 18,-40 C24,-40 24,-32 18,-32 C14,-30 8,-32 8,-38 Z", "#9ccf7c", 2)}`;

// ======================= the sunken ship =======================
// drawn level, then tilted: the bow to the left, half sunk in the sand. Its portholes are a plaything of their own
// (SHIP_PORTS: they light up one after another).
const SHIP = [220, 2150, -7];
const SHIP_PORTS = [[-60, -22], [-14, -23], [32, -25], [78, -26]];
function ship() {
  const [x, y, rot] = SHIP;
  const hull = "M-150,-40 C-140,-38 -120,-36 -96,-36 L130,-44 C134,-36 136,-18 130,4 L-120,6 C-136,-6 -146,-22 -150,-40 Z";
  const deck = "M-150,-40 L-96,-36 L130,-44 L134,-52 L-92,-44 L-146,-48 Z";
  const id = uid("hl");
  let planks = ""; for (let i = 1; i < 5; i++) planks += L(`M${-146 + i * 4},${-40 + i * 9} C-80,${-34 + i * 9} 40,${-38 + i * 9} ${132 - i * .5},${-44 + i * 10}`, "#5a3a26", 1.5, .7);
  const ports = SHIP_PORTS.map(([a, b]) => `${Cc(a, b, 7.4, "#c9a14a", 2)}${Cc(a, b, 4.6, "#1d3554", 1.6)}`).join("");
  const hole = "M88,-10 L96,-22 L104,-14 L112,-24 L118,-6 L108,0 L98,-4 Z";
  const mast = "M-4,-46 L2,-150 L9,-149 L4,-46 Z";
  const sail = "M6,-140 C30,-132 44,-118 46,-104 L36,-100 L40,-92 L24,-96 L26,-88 L10,-92 Z";
  const bar = (a, b, r) => `<ellipse cx="${a}" cy="${b}" rx="${r}" ry="${r1(r * .7)}" fill="#e9dcc4" ${S(1.4)}/>${Cc(a, b - r * .2, r * .3, "#b9a88c")}`;
  const weed = (a, b, h) => limb(`M${a},${b} c-4,-${h * .3} 4,-${h * .6} 0,-${h}`, "#5f9f86", 3);
  return G(`translate(${x} ${y}) rotate(${rot})`, `
    ${P(mast, "#7a5238", 2.2)}${L("M1,-60 V-140", "#9a6e50", 1.4)}${limb("M-26,-140 L34,-146", "#7a5238", 3)}${P(sail, "#e9dcc0", 2)}${F("M30,-120 C40,-112 44,-106 46,-104 L36,-100 C36,-108 34,-114 30,-120 Z", "#d6c4a2")}${L("M12,-130 C20,-124 26,-116 28,-106", "#cdbb98", 1.4)}
    ${L("M4,-140 L-80,-46 M6,-140 L110,-50", "#c9b48c", 1.4, .9)}
    ${P(deck, "#8a5c40", 2.2)}
    <clipPath id="${id}"><path d="${hull}"/></clipPath>${F(hull, "#7a5238")}<g clip-path="url(#${id})">${F("M-160,-10 C-60,-6 60,-10 140,-16 L140,10 L-160,10 Z", "#64432e")}${planks}${F("M-160,-42 L140,-50 L140,-38 L-160,-32 Z", "#9a6e50")}</g>
    ${P(hull, "none", 2.4)}${P(hole, "#1d3554", 2)}${ports}
    ${P("M-150,-40 C-156,-44 -162,-48 -170,-50 L-168,-46 C-160,-44 -154,-40 -150,-36 Z", "#7a5238", 2)}
    ${bar(-120, -16, 4)}${bar(-112, -10, 3)}${bar(120, -30, 3.6)}${bar(60, -10, 3)}
    ${weed(-100, -38, 22)}${weed(-30, -40, 16)}${weed(110, -48, 26)}`);
}
// the ship's portholes lit (the plaything's own picture: four warm lights, each with its flat glow)
const shipLights = () => G(`translate(${SHIP[0]} ${SHIP[1]}) rotate(${SHIP[2]})`, SHIP_PORTS.map(([a, b], i) => `<g class="aq-port" data-n="${i}">${halo(a, b, 5, "#ffe9a0", 3, .2)}${Cc(a, b, 4.6, "#ffe9a0", 1.6)}${L(`M${a - 2},${b - 2} q1.4,-1.4 3,-1`, CREAM, 1.3)}</g>`).join(""));

// ======================= the sea friends =======================
const GHOST = { fill: "#eaf6fb", rib: "#cfe6ef" }, GHOST_D = { fill: "#6d8fb6", rib: "#8eaed0", line: "#dbe8f5" };
function ghostOf(s, deep) {
  const g = deep ? GHOST_D : GHOST;
  // in the deep the outline goes pale too (the house brown would vanish on the dark water)
  return s.replace(/fill="(#[0-9a-fA-F]{3,6})"/g, () => `fill="${g.fill}"`).replace(/stroke="(#[0-9a-fA-F]{3,6})"/g, (m, c) => (c.toLowerCase() === INK ? (deep ? `stroke="${g.line}"` : m) : `stroke="${g.rib}"`));
}
// where each sea friend lives: [zone, cx, cy, width, faces right (1) or left (0), how it arrives]
// arrive: "swim" from the side it faces away from (so it never swims backwards), "sink" (the starfish floats down),
// "drift" (the jellyfish rises from below)
const SEC = [{ id: "reef", name: "Sunlit Reef", y: 0 }, { id: "kelp", name: "Kelp Forest", y: 890 }, { id: "deep", name: "The Deep", y: 1530 }];
const HOME = {
  betta: ["reef", 96, 112, 74, 1, "swim"], goldfish: ["reef", 300, 206, 66, 0, "swim"], rainbowfish: ["reef", 112, 296, 70, 1, "swim"], clownfish: ["reef", 126, 382, 54, 1, "swim"],
  starfish: ["reef", 300, 616, 46, 0, "sink"], royalfish: ["reef", 160, 560, 86, 1, "swim"],
  pufferfish: ["kelp", 262, 996, 62, 0, "swim"], koi: ["kelp", 156, 1096, 98, 1, "swim"], goldenkoi: ["kelp", 252, 1226, 98, 0, "swim"], turtle: ["kelp", 150, 1352, 100, 1, "swim"],
  jellyfish: ["deep", 292, 1640, 68, 0, "drift"], whale: ["deep", 168, 1800, 156, 1, "swim"], whaleshark: ["deep", 222, 1932, 170, 0, "swim"],
};
const SECRET = ["royalfish", "whaleshark"];
const ZONE_OF = (id) => (HOME[id] ? HOME[id][0] : null);
const pct = (v, of) => (100 * v / of).toFixed(3) + "%";
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// a friend's drawing (faces right: mirrored by the stylesheet, so a turn can swap it without redrawing)
function fishSvg(id, ghost, deep) {
  const MF = window.MUSEUM_FISH; let inner = MF ? MF.inner(id) : "";
  if (ghost) inner = `<g opacity="${deep ? .7 : .55}">${ghostOf(inner, deep)}</g>`;
  return `<svg viewBox="-4 -3 128 96" aria-hidden="true" focusable="false">${inner}</svg>`;
}
// the box a friend's button covers at home (scene units)
const boxOf = (id) => { const [, cx, cy, w] = HOME[id], h = w * 96 / 128; return [cx - w / 2, cy - h / 2, w, h]; };
const place = (x, y, w, h) => `left:${pct(x, W)};top:${pct(y, H)};width:${pct(w, W)};height:${pct(h, H)}`;

// the playthings: [name, label, scene box x0, y0, x1, y1, drawing (scene units)]
function toys() {
  const out = [];
  const add = (name, label, x0, y0, x1, y1, inner, extra) => out.push({ name, label, box: [x0, y0, x1, y1], inner, extra: extra || "" });
  // the hermit crab on the left ledge (it gives the room's one-time tip, too)
  add("crab", "The hermit crab", 62, 412, 116, 448, G("translate(90 444) scale(1.3)", crab()));
  // the pearl clam on the reef flat
  add("clam", "The pearl clam", 160, 752, 212, 796, G("translate(186 788) scale(1.1)", pearlClam()));
  // three seahorses holding on to the kelp
  const onStalk = (n, x0, yb, ph, amp, yc, k, c, c2, flip, col) => { const sx = kelpX(x0, yb, yc, ph, amp), ox = flip ? sx + 17 * k : sx - 17 * k, oy = yc - 58 * k;
    const seg = `M${r1(sx)},${r1(yc - 2 * k)} L${r1(kelpX(x0, yb, yc + 5 * k, ph, amp))},${r1(yc + 5 * k)}`;
    const bx0 = flip ? ox - 36 * k : ox - 4 * k, bx1 = flip ? ox + 4 * k : ox + 36 * k;
    add("seahorse", "A seahorse", r1(bx0), r1(oy - 6 * k), r1(bx1), r1(yc + 10 * k), `<g class="aq-sh" style="transform-origin:${r1(sx)}px ${r1(yc)}px">${G(`translate(${r1(ox)} ${r1(oy)}) scale(${flip ? -k : k} ${k})`, seahorse(1, c, c2))}</g>${L(seg, INK, 8.4)}${L(seg, col, 4.2)}`, `data-n="${n}"`); };
  onStalk(0, 62, 1480, 2.2, 7, 1072, 1.05, "#f6c35a", "#e4a63a", 0, "#a38532");
  onStalk(1, 342, 1470, 1.2, 9, 1222, 1, "#f39a8b", "#de7a6c", 1, "#a38532");
  onStalk(2, 24, 1470, .4, 9, 1318, .85, "#b9a3dc", "#9a82c4", 0, "#a38532");
  // the diver's helmet among the holdfasts
  add("helmet", "The diver's helmet", 226, 1430, 276, 1482, G("translate(250 1478)", helmet()));
  // the moon jellies (scenery: no face, a different colour from the Jellyfish you collect)
  [[70, 1620, .95, -6], [352, 1770, .8, 8], [54, 1950, .7, 4], [200, 1676, .55, -10]].forEach(([x, y, k, rot], n) => {
    add("jelly", "A moon jelly", r1(x - 44 * k), r1(y - 54 * k), r1(x + 44 * k), r1(y + 38 * k), G(`translate(${x} ${y}) rotate(${rot}) scale(${k})`, `<g class="aq-jb">${moonJelly()}</g>`), `data-n="${n}"`); });
  // the lanternfish
  add("lantern", "The lanternfish", 270, 1990, 362, 2048, G("translate(270 1998) scale(1.32)", lanternfish()));
  // the ship's portholes: the tap area is the hull
  add("ship", "The sunken ship's portholes", 74, 2104, 356, 2170, shipLights());
  // the treasure chest
  add("chest", "The treasure chest", 58, 2130, 140, 2200, G("translate(96 2194) scale(1.05)", chest()));
  return out;
}
// the one-time tip comes from the crab: the bubble hangs below it (its top, in scene units), clear of the clownfish
const TIP = [112, 454];
// the playthings for the hints: [name, x, y of its sparkle, wiggles of its own]
const TOYS = [["feed", 196, 150, 0], ["hold", 196, 240, 0], ["crab", 108, 416, 1], ["clam", 200, 752, 1], ["seahorse", 76, 1010, 1], ["helmet", 268, 1432, 1], ["jelly", 92, 1576, 1], ["lantern", 350, 1990, 1], ["ship", 250, 2116, 1], ["chest", 118, 2150, 1]];

// ======================= the room =======================
function room(o) {
  const list = o.list || [], hold = new Set(o.hold || []);
  const byId = {}; list.forEach((it, i) => { byId[it.id] = { it, i }; });
  const got = (id) => !!(byId[id] && byId[id].it.found);
  const onShow = (id) => got(id) && !hold.has(id);
  const zoneCount = (z) => { const ids = Object.keys(HOME).filter((id) => HOME[id][0] === z && byId[id]); return [ids.filter(onShow).length, ids.length]; };
  seed = 11; UID = 0;
  let s = "";
  // ---------- the water, deeper and darker in flat steps (wavy seams, no gradient) ----------
  const bands = [[0, "#aee0f2"], [520, "#9dd5ec"], [860, "#86c3df"], [1160, "#71afd2"], [1460, "#5690c0"], [1700, "#41729f"], [1940, "#30587f"]];
  bands.forEach(([y, c], i) => { if (!i) { s += `<rect x="0" y="0" width="${W}" height="${H}" fill="${c}"/>`; return; }
    let d = `M0,${y}`; for (let x = 0; x < W; x += 195) d += ` Q${x + 97.5},${y + ((x / 195 + i) % 2 ? 9 : -9)} ${x + 195},${y}`; s += F(`${d} V${H} H0 Z`, c); });
  // light shafts from the surface (flat, translucent), fading out by the kelp
  s += F("M60,40 H112 L40,760 H-40 Z", "#effaff", .3) + F("M188,40 H220 L170,820 H118 Z", "#effaff", .22) + F("M296,40 H350 L330,700 H250 Z", "#effaff", .28);
  // marine snow in the deep
  let snow = ""; for (let i = 0; i < 70; i++) { const y = 1480 + rnd() * 760, x = 12 + rnd() * 366; snow += Cc(x, y, .9 + rnd() * .9, "#dfeaf6"); }
  s += `<g opacity=".45">${snow}</g>`;
  // far blue silhouettes behind the kelp (no outline)
  s += F("M0,1440 C30,1390 70,1400 80,1440 C100,1420 140,1430 150,1470 L150,1500 L0,1500 Z", "#62a0c9");
  s += F("M250,1480 C262,1424 300,1414 322,1440 C340,1418 380,1424 390,1450 L390,1500 L250,1500 Z", "#62a0c9");

  // ---------- 0. the top of the tank: the wood rail, the air gap, the surface ----------
  s += `<rect x="0" y="0" width="${W}" height="22" fill="#e9f6fb"/>`;
  let surf = "M0,40"; for (let x = 0; x < W; x += 24) surf += " q12,-8 24,0"; s += F(`${surf} V0 H0 Z`, "#d6f0f9") + L(surf, CREAM, 2.2, .9);
  s += `<rect x="0" y="0" width="${W}" height="9" fill="${WOOD}"/><path d="M0,4.5 H${W}" stroke="${BRASS}" stroke-width="1.8"/><path d="M0,9 H${W}" ${S(2)}/>`;
  const [rg, rof] = zoneCount("reef"); let plates = plate(195, 52, 168, `THE SUNLIT REEF · ${rg} of ${rof}`, 10, rg === rof);

  // ---------- 1. the sunlit reef ----------
  // right outcrop: a rock crowned with a table coral and staghorn
  s += rock([[398, 262], [360, 264], [330, 276], [296, 292], [262, 306], [232, 326], [234, 356], [266, 372], [306, 384], [336, 410], [346, 460], [340, 520], [318, 556], [276, 576], [244, 590], [222, 610], [220, 646], [244, 666], [284, 680], [318, 704], [326, 760], [398, 760]], "#d9b9a0", "#c4a088",
    [[262, 330, 9, "#f3b8c4"], [350, 300, 8, "#f3b8c4"], [300, 352, 7, "#e9c7a0"], [360, 430, 8, "#f3b8c4"], [372, 520, 7, "#e9c7a0"], [256, 630, 9, "#f3b8c4"], [290, 650, 8, "#e9c7a0"], [370, 600, 8, "#f3b8c4"], [350, 700, 9, "#f3b8c4"]]);
  s += tubes(354, 486, .6, "#f9a45a", "#e0853a", "#ffe08a") + fingers(350, 536, .55, "#c9a7ea", "#ab86d6", "#f3ecff") + star(374, 508, .7, "#c06ad0", "#f0c8f6", 40);
  s += seaFan(366, 268, .9, "#f6a35a", "#d87a2c", 6);
  s += staghorn(262, 312, .95, "#f39a8b", "#ffc8bc", "#ffe1d8");
  s += tableCoral(316, 288, .95, "#b9a3dc", "#d7c8ef", "#9a82c4");
  s += softTree(286, 300, .8, "#ffcf6e", "#f4b146", "#c9a17a");
  s += urchin(382, 266, .8, "#5a3f78", "#8a6aa8");
  s += star(240, 340, .9, "#f6795c", "#ffd0bc", 14);
  s += bubbles(212, 250, [[0, 0, 3.4], [6, 18, 2.4], [2, 34, 1.8]]);
  // left ledge: the brain coral, the anemone (the clownfish's home), finger coral, fans
  s += rock([[-8, 400], [30, 398], [70, 402], [120, 410], [168, 420], [196, 442], [190, 478], [150, 496], [100, 512], [70, 540], [56, 590], [54, 650], [66, 700], [84, 740], [96, 760], [-8, 760]], "#d3b49c", "#bd9a82",
    [[54, 432, 10, "#f3b8c4"], [150, 448, 8, "#e9c7a0"], [20, 470, 8, "#f3b8c4"], [36, 520, 9, "#e9c7a0"], [20, 620, 10, "#f3b8c4"], [40, 700, 8, "#e9c7a0"]]);
  s += brain(30, 580, .6, "#f6b3a6", "#e8968a", "#d0786c") + softTree(34, 664, .72, "#f48aa0", "#d0607a", "#e3d0c0") + fingers(68, 750, .55, "#9fd6b0", "#7cbf92", "#e9fff0");
  s += brain(374, 452, .5, "#e6d27c", "#d1b85a", "#b89a3e") + softTree(364, 586, .7, "#c9a7ea", "#ab86d6", "#e3d0c0") + seaFan(374, 660, .75, "#f48aa0", "#d0607a", 4) + staghorn(352, 740, .7, "#f6c86a", "#fde3a4", "#fff3d0");
  s += seaFan(40, 596, .75, "#7fc2e0", "#4f9cc4", 18) + urchin(66, 520, .7, "#5a3f78", "#8a6aa8");
  s += seaFan(26, 404, 1.05, "#c48ad6", "#9a5fb2", -6);
  s += brain(48, 412, .7, "#e6d27c", "#d1b85a", "#b89a3e");
  s += anemone(130, 420, 1.15, "#c98ad8", "#a96cbd", "#ffe3f2", "#8a5aa6");
  s += fingers(176, 428, .74, "#9fd6b0", "#7cbf92", "#e9fff0");
  s += tubes(258, 584, .8, "#f9a45a", "#e0853a", "#ffe08a");
  s += urchin(304, 562, .8, "#5a3f78", "#8a6aa8");
  s += bubbles(214, 530, [[0, 0, 3], [-5, 16, 2.2]]);
  // the reef flat: the coral garden, full width (the showpiece), then the reef's edge dropping off into the kelp
  s += rock([[-8, 800], [60, 812], [120, 806], [180, 816], [240, 808], [300, 818], [360, 806], [398, 812], [398, 872], [370, 884], [330, 878], [300, 892], [250, 884], [210, 896], [160, 886], [120, 894], [70, 882], [30, 890], [-8, 880]], "#c9a58c", "#b38f76", [[80, 850, 9, "#f3b8c4"], [230, 860, 8, "#e9c7a0"], [340, 852, 9, "#f3b8c4"]]);
  s += F("M0,742 C40,722 90,728 130,736 C180,746 240,730 290,734 C330,738 370,728 390,732 V836 C330,842 260,834 200,840 C130,846 60,836 0,840 Z", "#f1d89c");
  s += L("M0,840 C60,836 130,846 200,840 C260,834 330,842 390,836", INK, 2.2);
  s += rock([[-8, 744], [10, 700], [44, 690], [80, 700], [96, 744]], "#d3b49c", "#bd9a82", [[40, 712, 8, "#f3b8c4"]]);
  s += L("M0,742 C40,722 90,728 130,736 C180,746 240,730 290,734 C330,738 370,728 390,732", INK, 2.4);
  s += staghorn(46, 700, .9, "#7fc2e0", "#c3e6f4", "#e6f6fb");
  s += seaFan(118, 740, 1.2, "#f48aa0", "#d0607a", -8);
  s += softTree(170, 742, 1.05, "#c9a7ea", "#ab86d6", "#e3d0c0");
  s += brain(232, 744, 1, "#a8d68a", "#8cbf6c", "#6f9f52");
  s += tableCoral(304, 742, .88, "#f6c86a", "#fde3a4", "#d9a43c");
  s += tubes(352, 740, 1, "#f39a8b", "#d97a6c", "#ffd9cc");
  s += fingers(378, 742, .7, "#f7d27c", "#e2b452", "#fff3d0");
  s += giantClam(268, 780, 1.05);
  s += anemone(70, 774, .8, "#ffb07a", "#ee8f5a", "#fff0d8", "#e8826f");
  s += star(140, 796, 1.05, "#c06ad0", "#f0c8f6", -12) + star(354, 802, .8, "#f6795c", "#ffd0bc", 20);
  s += scallop(234, 816, .9, CREAM, "#d9c7a6", 8) + cone(112, 820, .9, "#f6d6a8", "#c98a5a", -6) + cone(326, 790, .8, "#ffe1e6", "#e8a0b0", 10);
  s += L("M14,814 q8,-4 16,0 M240,826 q8,-4 16,0 M100,836 q8,-4 16,0 M290,822 q8,-4 16,0", "#d9bd7c", 2.4);

  // ---------- 2. the kelp forest ----------
  const [kg, kof] = zoneCount("kelp"); plates += plate(195, 902, 156, `THE KELP FOREST · ${kg} of ${kof}`, 10, kg === kof);
  const sideWall = (y0, y1, c, c2) => rock([[-8, y0], [14, y0 + 20], [10, (y0 + y1) / 2 - 40], [18, (y0 + y1) / 2], [12, (y0 + y1) / 2 + 60], [20, y1 - 10], [-8, y1]], c, c2) + rock([[398, y0], [376, y0 + 30], [382, (y0 + y1) / 2 - 20], [372, (y0 + y1) / 2 + 40], [380, y1 - 30], [370, y1], [398, y1]], c, c2);
  s += sideWall(870, 1476, "#c9a58c", "#b38f76");
  // back kelp (flat silhouettes), then the front stalks with floats
  [[104, 1480, 950, 0], [196, 1480, 980, 1.6], [234, 1480, 1010, 3], [318, 1480, 960, 4.2]].forEach(([x, yb, yt, ph]) => { s += kelp(x, yb, yt, { back: 1, c: "#5f9fbf", amp: 8, ph, len: 26, wd: 6, step: 44, w: 4 }); });
  s += kelp(226, 1470, 1290, { ph: 2.8, c: "#8fae8a", c2: "#6f9270", hi: "#b4cfae", amp: 6, len: 26, wd: 6 }) + kelp(300, 1470, 1290, { ph: 1.1, c: "#8fae8a", c2: "#6f9270", hi: "#b4cfae", amp: 6, len: 26, wd: 6 });
  [[120, 1468], [214, 1474], [318, 1470]].forEach(([x, y]) => { s += limb(`M${x},${y} c-2,-8 -6,-12 -10,-16`, "#7fb88a", 2.2) + limb(`M${x},${y} c0,-10 2,-16 2,-22`, "#8fc896", 2.2) + limb(`M${x},${y} c2,-6 6,-10 10,-12`, "#7fb88a", 2.2); });
  s += kelp(24, 1470, 930, { ph: .4 }) + kelp(62, 1480, 1010, { ph: 2.2, c: "#b49a3e", c2: "#937a28", hi: "#d2b968", amp: 7 });
  s += kelp(342, 1470, 940, { ph: 1.2 }) + kelp(374, 1480, 1060, { ph: 3.4, c: "#b49a3e", c2: "#937a28", hi: "#d2b968", amp: 7 });
  // the rocky floor of the forest
  s += rock([[-8, 1466], [60, 1474], [130, 1470], [200, 1478], [270, 1470], [340, 1476], [398, 1468], [398, 1516], [360, 1526], [320, 1518], [270, 1532], [220, 1522], [170, 1534], [120, 1522], [70, 1530], [30, 1520], [-8, 1526]], "#8e97a6", "#78818f", [[90, 1500, 9, "#b8d6a8"], [250, 1506, 8, "#a9c79a"], [360, 1498, 8, "#b8d6a8"]]);
  s += rock([[-8, 1484], [-4, 1436], [30, 1420], [66, 1430], [92, 1452], [110, 1484]], "#9ea7b4", "#86909e", [[40, 1446, 8, "#b8d6a8"]]);
  s += rock([[286, 1484], [300, 1440], [336, 1424], [370, 1428], [398, 1446], [398, 1484]], "#9ea7b4", "#86909e", [[340, 1446, 8, "#b8d6a8"]]);
  s += rock([[150, 1486], [160, 1462], [190, 1452], [214, 1460], [226, 1486]], "#aab2be", "#8f98a6");
  s += urchin(130, 1478, .8, "#4c3a6a", "#7a5f98") + star(176, 1466, .8, "#f6a35a", "#ffd9b0", 30);

  // ---------- 3. the deep ----------
  const [dg, dof] = zoneCount("deep"); plates += plate(195, 1544, 132, `THE DEEP · ${dg} of ${dof}`, 10, dg === dof);
  s += sideWall(1510, 2170, "#7f8898", "#6c7585");
  // pale sea whips on the dark floor, each tipped with a little light
  const whip = (x, y, h, lean) => { const d = `M${x},${y} C${x + lean * .3},${y - h * .4} ${x + lean * .7},${y - h * .7} ${x + lean},${y - h}`, br = `M${r1(x + lean * .35)},${r1(y - h * .45)} q-12,-10 -16,-30 M${r1(x + lean * .6)},${r1(y - h * .7)} q14,-8 18,-26`;
    let nodes = ""; for (let t = .12; t < 1; t += .14) nodes += Cc(x + lean * t * t * .9 + lean * t * .1, y - h * t, 2, "#3a2a3a");
    return halo(x + lean, y - h, 6, "#ffe9f2", 2, .14) + limb(d, "#f3ece0", 3.4) + limb(br, "#f3ece0", 2.4) + nodes + Cc(x + lean, y - h, 2.4, "#ffd2e2", 1.2); };
  const seaPen = (x, y, k, c, c2) => G(`translate(${x} ${y}) scale(${k})`, `${halo(0, -26, 10, "#d6fff4", 2, .14)}${limb("M0,0 V-14", "#e8d8c0", 2.6)}${P("M0,-12 C-12,-16 -14,-34 -6,-44 C-4,-48 4,-48 6,-44 C14,-34 12,-16 0,-12 Z", c, 1.8 / k)}${L("M0,-14 V-44 M0,-18 L-8,-22 M0,-24 L-9,-29 M0,-30 L-8,-35 M0,-36 L-6,-40 M0,-18 L8,-22 M0,-24 L9,-29 M0,-30 L8,-35 M0,-36 L6,-40", c2, 1.4)}`);
  s += whip(34, 2176, 150, 18) + whip(378, 2172, 110, -6) + whip(140, 2160, 90, -10);
  s += F("M0,2160 C60,2140 120,2150 200,2148 C280,2146 340,2140 390,2150 V2240 H0 Z", "#8f9fb3");
  s += L("M0,2160 C60,2140 120,2150 200,2148 C280,2146 340,2140 390,2150", INK, 2.4);
  s += ship();
  s += F("M0,2176 C80,2160 150,2172 230,2168 C300,2164 350,2158 390,2166 V2240 H0 Z", "#7e8ea3");
  s += L("M0,2176 C80,2160 150,2172 230,2168 C300,2164 350,2158 390,2166", INK, 2.2);
  s += seaPen(20, 2190, .8, "#f6a5c0", "#d77898") + seaPen(372, 2192, .9, "#a6e3cf", "#6fbea4") + seaPen(166, 2196, .65, "#ffd27a", "#d9a43c");
  s += G("translate(236 2206)", crab());
  s += scallop(190, 2200, .8, "#c7cbd6", "#9aa2b2", -6) + cone(340, 2200, .8, "#d6c8b6", "#a8957e", 4);
  s += L("M150,2214 q8,-4 16,0 M270,2218 q8,-4 16,0 M20,2218 q8,-4 16,0", "#6f7f94", 2.2);

  // ---------- the bottom: the tank's sill; the window frame down both sides ----------
  s += `<rect x="0" y="2232" width="${W}" height="${H - 2232}" fill="${WOOD}"/><path d="M0,2232 H${W}" ${S(2.6)}/><path d="M0,2240 H${W}" stroke="${BRASS}" stroke-width="1.8"/>`;
  s += `<rect x="0" y="9" width="7" height="2223" fill="#5f6f9e"/><rect x="383" y="9" width="7" height="2223" fill="#5f6f9e"/><path d="M7,9 V2232 M383,9 V2232" ${S(2.2)}/>`;
  // the betta's bubble raft, once it is home
  if (onShow("betta")) s += `<g fill="#eaf7fc" stroke="${CREAM}" stroke-width="1.6"><circle cx="78" cy="44" r="4.4"/><circle cx="86" cy="42" r="5"/><circle cx="95" cy="44" r="4.2"/><circle cx="103" cy="43" r="3.4"/><circle cx="82" cy="49" r="3"/><circle cx="91" cy="49.5" r="3.6"/><circle cx="99" cy="49" r="2.8"/><circle cx="71" cy="45" r="2.6"/></g>`;

  // ---------- over it: the playthings, then the sea friends ----------
  let over = toys().map((t) => { const [x0, y0, x1, y1] = t.box;
    return `<button type="button" class="aq-toy" data-aq="${t.name}" ${t.extra} aria-label="${esc(t.label)}" style="${place(x0, y0, x1 - x0, y1 - y0)}"><svg viewBox="${x0} ${y0} ${r1(x1 - x0)} ${r1(y1 - y0)}" aria-hidden="true" focusable="false">${t.inner}</svg></button>`; }).join("");
  // a few streams of bubbles rising (the stylesheet moves them; each is its own little layer)
  over += [[214, 250, 0], [214, 530, 3], [250, 1420, 1.5], [52, 1250, 5], [330, 1660, 2.5]].map(([x, y, d]) => `<i class="aq-bub" aria-hidden="true" style="left:${pct(x - 6, W)};top:${pct(y - 60, H)};width:${pct(12, W)};height:${pct(70, H)};animation-delay:${-d}s"><svg viewBox="-6 -60 12 70"><g fill="none" stroke="${CREAM}" stroke-width="1.6"><circle cx="0" cy="0" r="3"/><circle cx="2" cy="-22" r="2.4"/><circle cx="-1" cy="-42" r="1.8"/></g></svg></i>`).join("");
  Object.keys(HOME).forEach((id) => {
    const b = byId[id]; if (!b) return;   // a secret friend not found yet: its spot stays empty
    const [zone, , , , fr] = HOME[id], deep = zone === "deep", [x, y, w, h] = boxOf(id), it = b.it, wait = hold.has(id);
    // waiting to swim in: its outline waits at home (a secret one's spot stays empty), and the friend comes in later
    if (wait && SECRET.indexOf(id) < 0) over += `<span class="aq-ghost" data-for="${id}" aria-hidden="true" style="${place(x, y, w, h)}"><span class="aq-art${fr ? " aq-r" : ""}">${fishSvg(id, true, deep)}</span></span>`;
    over += `<button type="button" class="aq-fish${it.found ? "" : " locked"}${wait ? " aq-wait" : ""}" data-i="${b.i}" data-id="${id}" data-face="${fr ? 1 : -1}" aria-label="${esc(it.found ? it.name : "Not found yet")}" style="${place(x, y, w, h)}">`
      + `<span class="aq-mv"><span class="aq-bob"><span class="aq-art${fr ? " aq-r" : ""}">${fishSvg(id, !it.found, deep)}</span></span></span>${it.found ? "" : `<span class="mu-q" aria-hidden="true">?</span>`}</button>`;
  });
  return { svg: `<svg class="mu-bg" viewBox="0 0 ${W} ${H}" font-family='${FONT}' aria-hidden="true">${s}${plates}</svg>`, over, H, W, sections: SEC };
}
// where the welcome sits when nothing is found yet (scene units: open water at the top of the reef)
const WELCOME = { x: 140, y: 86, w: 236 };
window.MUSEUM_AQUA = { room, W, H, SEC, HOME, SECRET, ZONE_OF, TOYS, TIP, WELCOME, LANTERN_LIGHTS, boxOf };
})();
