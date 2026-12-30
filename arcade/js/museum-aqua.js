/* Cozy Arcade Museum: the Aquarium (museum.html#aquarium), the dive (update 2, Jaime's approved mock-up of 2026-12-27).
 *
 * One tall tank you scroll down through, from the bright surface to the dark sea floor, like the Dinosaur Hall:
 *   1. The Sunlit Reef: light shafts, two coral outcrops, the coral garden on the reef flat (betta, goldfish,
 *      rainbowfish, clownfish in its anemone, the starfish on its rock; the Royal Fish's spot, once found);
 *   2. The Kelp Forest: golden kelp with floats, three seahorses holding on, the diver's helmet (pufferfish, koi,
 *      golden koi, sea turtle);
 *   3. The Deep: moon jellies, sea whips, a lanternfish with its lights, the sunken ship and the treasure chest
 *      (jellyfish, whale; the Whale Shark's spot, once found).
 *   Under the deep's sandy shelf the dive goes on (2026-12-29, Jaime: "the same aquarium, just more room for fish"):
 *   the deep-sea friends found in Trench Lights (../trench-lights/js/creatures.js, MUSEUM_DEEP), each where it
 *   really lives, the water darker at every step:
 *   4. The Twilight Zone: the shelf's rocky underside, deep-sea corals on the walls, far shoals;
 *   5. The Midnight Zone: far living lights in the dark;
 *   6. The Trench: the deep floor, warm vents (a plaything: they shimmer and bubble), glass sponges and sea lilies.
 *   A deep friend not found yet is a soft silhouette in its spot. Only the ones already drawn have a spot.
 *   The Trench Lights sea friends of the sunlit water (2026-12-30, the expansion to 100) live in a stretch spliced into
 *   the dive under the reef flat (see SPLICES): 1b. the reef slope (bright turquoise water, coral walls, a sand
 *   channel) and 2a. the upper kelp forest (golden-green kelp on rocky ledges) above the old one, so the Sunlit Reef
 *   and the Kelp Forest each simply grow taller. (The Open Ocean is in the old scene, under the deep's shelf.)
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
// The Open Ocean (2026-12-30) opens right under the deep's shelf, so the deep wing below it is drawn OO lower; the
// twilight zone also gets EM more water at its foot (the giant squid, the Greenland shark), so midnight and the trench are
// drawn OO + EM lower. DEEP_HOME_ALL and deepWing() keep their own (older) numbers: DY moves each zone into place.
const OO = 680, EM = 240, DY = { open: 0, twilight: OO, midnight: OO + EM, trench: OO + EM };
const W = 390, D0 = 2232, SILL = 5440 + OO + EM, H0 = SILL + 48;   // D0: the deep's shelf, where the dive goes on down (old scene units: see SPLICES)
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
// ---------- colour and shape helpers ----------
const hx = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => "#" + hx(a).map((v, i) => Math.round(v + (hx(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");
// the smooth outline as a polyline (the same curve smooth() draws), for finding a surface and testing inside
function sample(pts, closed = true) {
  const n = pts.length, at = (i) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))], out = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) { const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    for (let k = 0; k < 14; k++) { const t = k / 14, u = 1 - t; out.push([u * u * u * p1[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p2[0], u * u * u * p1[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p2[1]]); } }
  return out;
}
// the tops of a shape at x (where you would land coming down from above), nearest to "near"
function surfAt(poly, x, near) {
  const ys = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length];
    if ((a[0] <= x && x < b[0]) || (b[0] <= x && x < a[0])) ys.push(a[1] + (x - a[0]) / (b[0] - a[0]) * (b[1] - a[1])); }
  ys.sort((p, q) => p - q); let best = null;
  for (let i = 0; i < ys.length; i += 2) if (best == null || Math.abs(ys[i] - near) < Math.abs(best - near)) best = ys[i];
  return best;
}
function inside(poly, x, y) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j];
  if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
const deep2 = (poly, x, y, m) => inside(poly, x, y) && inside(poly, x - m, y) && inside(poly, x + m, y) && inside(poly, x, y - m) && inside(poly, x, y + m);
const WARN = [];
// the little things that live on the rock (drawn once in the scene's <defs>, then used: barnacles, tiny anemones)
function defs() {
  const barn = `<path d="M-4.2,0 L-2.6,-4.6 L2.6,-4.6 L4.2,0 Z" fill="#efe6d6" ${S(1.2)}/><ellipse cx="0" cy="-4.6" rx="2.4" ry="1" fill="#8c7a68"/><path d="M-1.6,-.8 L-1,-3.6 M1.6,-.8 L1,-3.6" stroke="#cdbfa8" stroke-width=".9" stroke-linecap="round"/>`;
  const polyp = (c, c2) => `${L("M0,-3 L-4.6,-8.4 M0,-3 L-1.6,-9.6 M0,-3 L1.6,-9.6 M0,-3 L4.6,-8.4", INK, 3)}${L("M0,-3 L-4.6,-8.4 M0,-3 L-1.6,-9.6 M0,-3 L1.6,-9.6 M0,-3 L4.6,-8.4", c, 1.5)}${P("M-3.4,0 C-3.6,-3.6 3.6,-3.6 3.4,0 Z", c2, 1.1)}`;
  // the open water's far pieces: a far fish (heads left), a living light in its flat rings (coloured by its use), and
  // a tile of rippled-light rings for the caustic net under the surface
  const farFish = `<path d="M0,0 C2,-4.2 9,-4.4 12,-.6 L16.5,-4 L16,0 L16.5,4 L12,.6 C9,4.4 2,4.2 0,0 Z"/>`;
  const bio = `<circle r="7.5" fill="currentColor" opacity=".12"/><circle r="4.6" fill="currentColor" opacity=".24"/><circle r="2" fill="currentColor"/>`;
  let ring = ""; [[18, 16, 13, 0], [62, 30, 16, 1.3], [108, 14, 12, 2.1], [34, 58, 15, 3.4], [90, 64, 13, .7], [126, 48, 9, 4.4]].forEach(([cx, cy, r, a0]) => {
    ring += smooth([0, 1, 2, 3, 4, 5].map((k) => { const a = a0 + k * 1.047, rr = r * (k % 2 ? .78 : 1.05); return [cx + Math.cos(a) * rr * 1.25, cy + Math.sin(a) * rr * .62]; })) + " "; });
  const caus = `<pattern id="aqCaus" width="140" height="80" patternUnits="userSpaceOnUse"><path d="${ring}" fill="none" stroke="#f6fdff" stroke-width="2.2" stroke-linejoin="round"/></pattern>`;
  return `<g id="aqFarFish">${farFish}</g><g id="aqBio">${bio}</g>${caus}<g id="aqBarn">${barn}</g><g id="aqPolA">${polyp("#ffb3c4", "#e98aa0")}</g><g id="aqPolB">${polyp("#ffd08a", "#f0a85a")}</g><g id="aqPolC">${polyp("#a6e6cf", "#6fbea4")}</g>`;
}
const use = (id, x, y, k = 1, rot = 0) => `<use href="#${id}" transform="translate(${r1(x)} ${r1(y)})${rot ? ` rotate(${rot})` : ""} scale(${k})"/>`;
// a rock: knobbly, a shade side, a lit rim along the top, flat facets and cracks, pits, barnacles and tiny anemones
// (o.plain: no critters, for the far side walls; o.dense: how busy). Returns { s, poly } (poly: to seat things on it).
function rock(pts, c, c2, crust, o = {}) {
  const id = uid("rk"), d = smooth(pts), poly = sample(pts);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), mx = (x0 + x1) / 2;
  const lit = mix(c, "#ffffff", .2), dk = mix(c2, "#5a4038", .18), pit = mix(c2, "#4a3a3a", .3);
  let cr = ""; (crust || []).forEach(([a, b, r, col]) => { cr += `<ellipse cx="${r1(a)}" cy="${r1(b)}" rx="${r}" ry="${r1(r * .55)}" fill="${col}"/>`; });
  // texture, inside the rock only
  let fac = "", ck = "", pits = "", crit = "", spk = "";
  const area = (x1 - x0) * (y1 - y0), dens = o.dense == null ? 1 : o.dense;
  const pick = (m) => { for (let t = 0; t < 30; t++) { const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0); if (deep2(poly, x, y, m)) return [x, y]; } return null; };
  for (let i = 0, n = Math.round(area / 1500 * dens); i < n; i++) { const p = pick(10); if (!p) continue; const r = 7 + rnd() * 11, a0 = rnd() * 6.3; let q = "";
    for (let k = 0; k < 5; k++) { const a = a0 + k * 1.26 + rnd() * .4, rr = r * (.6 + rnd() * .5); q += `${k ? "L" : "M"}${r1(p[0] + Math.cos(a) * rr * 1.3)},${r1(p[1] + Math.sin(a) * rr * .8)} `; }
    fac += F(q + "Z", rnd() < .55 ? c2 : lit, rnd() < .5 ? .55 : .8); }
  for (let i = 0, n = Math.round(area / 7000 * dens) + 1; i < n; i++) { const p = pick(14); if (!p) continue; let x = p[0], y = p[1], q = `M${r1(x)},${r1(y)}`;
    for (let k = 0; k < 3; k++) { x += (rnd() - .5) * 16; y += 5 + rnd() * 9; q += ` L${r1(x)},${r1(y)}`; if (rnd() < .4) q += ` M${r1(x)},${r1(y)} l${r1((rnd() - .5) * 14)},${r1(3 + rnd() * 6)} M${r1(x)},${r1(y)}`; }
    ck += q + " "; }
  for (let i = 0, n = Math.round(area / 3000 * dens); i < n; i++) { const p = pick(6); if (!p) continue; const r = 1.6 + rnd() * 2.2;
    pits += `<ellipse cx="${r1(p[0])}" cy="${r1(p[1])}" rx="${r1(r)}" ry="${r1(r * .62)}" fill="${pit}"/>` + Cc(p[0] - r * .3, p[1] - r * .4, r1(r * .32), lit); }
  for (let i = 0, n = Math.round(area / 650 * dens); i < n; i++) { const p = pick(3); if (p) spk += `M${r1(p[0])},${r1(p[1])}h.1 `; }
  if (!o.plain) {
    for (let i = 0, n = Math.round(area / 10000 * dens); i < n; i++) { const p = pick(12); if (!p) continue; const k = .75 + rnd() * .4;
      crit += use("aqBarn", p[0], p[1], r1(k)) + use("aqBarn", p[0] + 6 * k, p[1] + 1.5, r1(k * .75)) + (rnd() < .5 ? use("aqBarn", p[0] - 4 * k, p[1] + 4, r1(k * .6)) : ""); }
    for (let i = 0, n = Math.round(area / 16000 * dens); i < n; i++) { const p = pick(10); if (p) crit += use(["aqPolA", "aqPolB", "aqPolC"][i % 3], p[0], p[1], r1(.9 + rnd() * .5)); }
  }
  const s = `<clipPath id="${id}"><path d="${d}"/></clipPath>${F(d, c)}<g clip-path="url(#${id})">${F(`M${r1(mx + (x1 - x0) * .18)},${y0 - 4} C${r1(mx + (x1 - x0) * .1)},${r1(y0 + (y1 - y0) * .4)} ${r1(mx + (x1 - x0) * .2)},${r1(y0 + (y1 - y0) * .7)} ${r1(mx + (x1 - x0) * .06)},${y1 + 4} H${x1 + 4} V${y0 - 4} Z`, c2)}
    ${fac}${cr}<path d="${spk}" stroke="${dk}" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>${pits}${L(ck, dk, 1.5, .75)}
    <path d="${d}" fill="none" stroke="${lit}" stroke-width="7" transform="translate(3 4.5)"/><path d="${d}" fill="none" stroke="${dk}" stroke-width="6" opacity=".45" transform="translate(-3 -4)"/>${crit}</g><path id="${id}o" d="${d}" fill="none" ${S(2.4)}/>`;
  return { s, poly, c, c2, lit, id: id + "o" };
}
// sit a piece on a surface: x along it, near y; hw is half the piece's foot. The piece is turned a little to follow the
// slope, and a small mound of the rock fills the gap under its foot, so nothing hangs in the air or past an edge.
// draw(x, y, rot) returns the piece drawn at its foot. o.sink: how far the foot sits into the surface; o.upright: no turn
function seat(R, x, near, hw, draw, o = {}) {
  const yc = surfAt(R.poly, x, near), yl = surfAt(R.poly, x - hw, near), yr = surfAt(R.poly, x + hw, near);
  if (yc == null || yl == null || yr == null || Math.abs(yl - yc) > hw * .9 + 3 || Math.abs(yr - yc) > hw * .9 + 3) { WARN.push(["seat", x, near, yl, yc, yr]); }
  const a = o.upright ? 0 : Math.max(-18, Math.min(18, Math.atan2((yr || yc) - (yl || yc), 2 * hw) * 180 / Math.PI));
  const sink = o.sink == null ? 2 : o.sink, y = yc + sink, t = Math.tan(a * Math.PI / 180);
  // the mound: from the surface on the left, up to the foot line, along it, down to the surface on the right
  let top = [], bot = [];
  for (let k = -1.15; k <= 1.151; k += .23) { const xx = x + hw * k, sy = surfAt(R.poly, xx, yc); if (sy == null) continue; const fy = y + (xx - x) * t - sink + .5;
    bot.push([xx, sy + 1.2]); top.push([xx, Math.abs(k) > 1 ? sy : Math.min(sy, fy)]); }
  let m = "";
  if (top.length > 2 && top.some((p, i) => p[1] < bot[i][1] - 2.4)) {
    m = `<path d="M${top.map((p) => `${r1(p[0])},${r1(p[1])}`).join(" L")} L${bot.slice().reverse().map((p) => `${r1(p[0])},${r1(p[1])}`).join(" L")} Z" fill="${R.lit}"/>`
      + L(`M${top.map((p) => `${r1(p[0])},${r1(p[1])}`).join(" L")}`, INK, 2);
  }
  const bl = [x - hw * Math.cos(a * Math.PI / 180), y - hw * Math.sin(a * Math.PI / 180)], br = [x + hw * Math.cos(a * Math.PI / 180), y + hw * Math.sin(a * Math.PI / 180)];
  return `<g class="aq-seat" data-sup="${R.id || ""}" data-b="${r1(bl[0])},${r1(bl[1])},${r1(br[0])},${r1(br[1])}">${m}${G(`rotate(${r1(a)} ${r1(x)} ${r1(y)})`, draw(r1(x), r1(y)))}</g>`;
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
// the lanternfish (Jaime: "it must read as a glowing fish at a glance"; round 2: "he looks weird next to his
// neighbours"). Drawn with the specimens' own kit (museum-fish.js), so he is one of the set: the cast's eye, a pink cheek
// and a smile, ribbed fins with scalloped edges, the same outline. A little deep-sea fish, nose to the left, a big head,
// dusky blue above and silver below, and rows of glowing light organs (photophores) along his belly and side, each a
// bright dot in two flat translucent rings, plus a light by his eye. No lure: that is the anglerfish, a different fish.
// In the specimens' 120 x 90 box; the toy scales it into the scene.
const LANTERN_LIGHTS = [[32, 59.5, 1], [43, 62, 1], [54, 62.2, 1], [65, 59.8, 1], [76, 55.6, .95], [86, 51, .85],
  [50, 52, .85], [62, 51.4, .85], [74, 48.6, .8], [16, 52, .9]];
function lanternfish() {
  const K = window.MUSEUM_FISH && window.MUSEUM_FISH.kit; if (!K) return "";
  const B = "M11,46 C11,32 24,25 42,26 C62,27 80,35 92,42 L92,51 C80,57 62,65 42,66 C24,67 11,60 11,46Z", BL = "#7ea3dc", DK = "#5679b6", SV = "#e2ebf6", FIN = "#8fb0dc", RIB = "#4a6aa4";
  const light = ([a, b, k]) => `<circle class="aq-lr" cx="${a}" cy="${b}" r="${r1(5 * k)}" fill="#8ff3ff" opacity=".32"/><circle cx="${a}" cy="${b}" r="${r1(3.5 * k)}" fill="#bdfaff" opacity=".6"/>${Cc(a, b, r1(2.2 * k), "#f6ffff")}`;
  return `<g class="aq-halo">${halo(52, 47, 26, "#8fe9f6", 2, .09)}</g>
    ${K.fan([90, 42], [90, 51], [[100, 30], [110, 21], [116, 26], [109, 40], [106, 46.5], [109, 53], [116, 67], [110, 72], [100, 63]], FIN, RIB, { band: "#b6cdec", tail: 1 })}
    ${K.fan([38, 27], [60, 28], [[40, 15], [47, 10], [55, 11], [61, 17]], FIN, RIB, { band: "#b6cdec" })}
    ${K.P("M72,34 C73,28 78,26 81,28 C80,31 79,34 79,37Z", FIN, 2.6)}
    ${K.fan([62, 63], [80, 57], [[63, 72], [71, 75], [79, 71], [85, 64]], FIN, RIB)}
    ${K.body(B, BL, `${K.D("M0,8 H110 V36 C80,30 40,28 0,36Z", DK)}${K.D("M0,52 C30,60 70,60 100,48 L100,90 L0,90Z", SV)}${K.scales(40, 90, 36, 50, "#3f5f98", 3.4)}${K.D("M5,16 H32 C36,30 36,58 31,72 H5Z", BL)}${K.D("M5,16 H32 C34,24 35,30 35.5,36 C26,34 14,36 5,40Z", DK)}${K.D("M5,52 C14,57 24,60 32,60 L31,72 H5Z", SV)}`)}
    ${K.gill(32, 32, 62, "#3f5f98")}${K.pec(42, 47, "#c4d8f2", RIB, .9)}
    ${K.eye(23, 41.5, 1.15)}${K.cheek(25, 50.5, 3.4)}${K.smile(17.5, 50.5, 4.4)}
    ${LANTERN_LIGHTS.map(light).join("")}`;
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

// ======================= the ground (outlines in scene units, shared by the scene and the playthings) =======================
// the reef's right outcrop: a top shelf, a little middle shelf, the lower shelf (the Starfish's rock)
const REEF_R = [[398, 256], [372, 260], [342, 266], [308, 276], [276, 288], [250, 298], [232, 312], [236, 336], [262, 350], [296, 364], [322, 382], [334, 408], [330, 430], [314, 442], [296, 448], [280, 454], [274, 466], [284, 480], [306, 490], [328, 500], [338, 524], [332, 544], [310, 554], [284, 560], [256, 566], [234, 574], [222, 590], [226, 612], [244, 634], [268, 650], [298, 664], [316, 700], [324, 760], [398, 760]];
// the left ledge: a long top shelf, then a lower shelf below it
const REEF_L = [[-8, 398], [30, 396], [70, 400], [120, 408], [160, 414], [184, 420], [196, 436], [192, 468], [156, 488], [110, 502], [80, 518], [66, 546], [64, 574], [84, 584], [112, 590], [134, 600], [140, 616], [124, 632], [94, 642], [70, 656], [64, 700], [80, 738], [94, 760], [-8, 760]];
// the reef flat: its rock edge, the sand on top, a little rock at the back on the left
const REEF_EDGE = [[-8, 800], [60, 812], [120, 806], [180, 816], [240, 808], [300, 818], [360, 806], [398, 812], [398, 872], [370, 884], [330, 878], [300, 892], [250, 884], [210, 896], [160, 886], [120, 894], [70, 882], [30, 890], [-8, 880]];
const REEF_SAND = [[-8, 746], [40, 726], [90, 729], [130, 736], [180, 742], [240, 732], [290, 734], [330, 737], [370, 729], [398, 732], [398, 836], [330, 842], [260, 834], [200, 840], [130, 846], [60, 836], [-8, 840]];
const REEF_BACK = [[-8, 750], [-6, 712], [10, 698], [44, 688], [80, 698], [96, 724], [100, 752]];
const KELP_FLOOR = [[-8, 1466], [60, 1474], [130, 1470], [200, 1478], [270, 1470], [340, 1476], [398, 1468], [398, 1516], [360, 1526], [320, 1518], [270, 1532], [220, 1522], [170, 1534], [120, 1522], [70, 1530], [30, 1520], [-8, 1526]];
const DEEP_BACK = [[-8, 2162], [60, 2140], [120, 2150], [200, 2148], [280, 2146], [340, 2140], [398, 2150], [398, 2244], [-8, 2244]];
const DEEP_FRONT = [[-8, 2178], [80, 2160], [150, 2172], [230, 2168], [300, 2164], [350, 2158], [398, 2166], [398, 2244], [-8, 2244]];
const POLY_L = sample(REEF_L), CRAB_X = 56, CRAB_Y = r1(surfAt(POLY_L, CRAB_X, 400));

// drifting specks, as a pattern tile (cheap: one rectangle paints a whole zone)
function speck(id, w, h, n, c, r0, r2) { let t = ""; for (let i = 0; i < n; i++) t += Cc(rnd() * w, rnd() * h, r0 + rnd() * (r2 - r0), c); return `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${t}</pattern>`; }
// the far reef: a flat silhouette, mounds crowned with fans, branching coral and puffs (no outline)
function farReef(top, base, c, v, sc = 1) {
  const pts = [[-8, base]]; for (let x = -8, i = 0; x <= 400; x += 34, i++) pts.push([x, top + 24 + ((i * 7 + v * 3) % 5) * 9]); pts.push([400, base]);
  let s = F(smooth(pts), c);
  for (let x = 6 + v * 17, i = 0; x < 392; x += 30 + ((i * 13) % 4) * 6, i++) {
    const y = top + 30 + ((i * 7 + v * 3) % 5) * 9, k = (.55 + ((i * 5 + v) % 4) * .12) * sc, t = (i + v) % 4;
    if (t === 0) s += F(`M${x},${y} C${x - 22 * k},${y - 8 * k} ${x - 26 * k},${y - 42 * k} ${x},${y - 46 * k} C${x + 26 * k},${y - 42 * k} ${x + 22 * k},${y - 8 * k} ${x},${y} Z`, c);
    else if (t === 1) s += L(`M${x},${y} C${x - 2},${y - 14 * k} ${x - 10 * k},${y - 22 * k} ${x - 16 * k},${y - 34 * k} M${x},${y} C${x + 2},${y - 18 * k} ${x + 2},${y - 30 * k} ${x},${y - 44 * k} M${x},${y} C${x + 6 * k},${y - 10 * k} ${x + 14 * k},${y - 16 * k} ${x + 22 * k},${y - 26 * k}`, c, 7 * k);
    else if (t === 2) s += [[-9, -12, 9], [0, -22, 10], [10, -12, 9], [0, -6, 9]].map(([a, b, r]) => Cc(x + a * k, y + b * k, r * k, c)).join("");
    else s += F(`M${x - 22 * k},${y} C${x - 22 * k},${y - 24 * k} ${x + 22 * k},${y - 24 * k} ${x + 22 * k},${y} Z`, c);
  }
  return s;
}
// a sandy floor: flat patches, rows of ripples, pebbles, broken shells and (o.grass) tufts of sea grass. Returns { s, poly }
function sand(pts, c, c2, o = {}) {
  const id = uid("sd"), d = smooth(pts), poly = sample(pts);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.max(0, Math.min(...xs)), x1 = Math.min(W, Math.max(...xs)), y0 = Math.min(...ys), y1 = Math.min(o.yMax || 2232, Math.max(...ys));
  const ok = (x, y, m) => deep2(poly, x, y, m);
  let pat = "", rip = "", peb = "", bits = "", grass = "";
  for (let i = 0; i < (x1 - x0) * (y1 - y0) / 1800; i++) { const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0); if (!ok(x, y, 6)) continue;
    pat += `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(12 + rnd() * 18)}" ry="${r1(3 + rnd() * 3)}" fill="${i % 3 ? c2 : mix(c, "#ffffff", .25)}" opacity="${i % 3 ? .45 : .6}"/>`; }
  for (let y = y0 + 8; y < y1; y += 9) for (let x = x0 + rnd() * 26; x < x1; x += 22 + rnd() * 22) { if (!ok(x + 6, y, 4)) continue; rip += `M${r1(x)},${r1(y)} q${r1(5 + rnd() * 2)},-3.4 ${r1(11 + rnd() * 4)},0 `; }
  const pc = o.dark ? ["#a9b4c4", "#6d7b90", "#c4ccd8", "#8792a6"] : ["#d9c3a0", "#bfa88a", "#efe2c8", "#c9b08e", "#e8b9a8"];
  for (let i = 0; i < (x1 - x0) * (y1 - y0) / (o.dark ? 900 : 520); i++) { const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0); if (!ok(x, y, 5)) continue; const r = 1.4 + rnd() * 2.6, col = pc[i % pc.length];
    peb += `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(r)}" ry="${r1(r * .66)}" fill="${col}"${r > 2.6 ? ` ${S(1.1)}` : ""}/>`; }
  if (o.shells) for (let i = 0; i < (x1 - x0) / (o.dark ? 80 : 46); i++) { const x = x0 + 14 + rnd() * (x1 - x0 - 28), y = y0 + 8 + rnd() * (y1 - y0 - 12); if (!ok(x, y, 7)) continue;
    bits += i % 2 ? scallop(x, y, .32 + rnd() * .12, o.dark ? "#d3d8e2" : "#fff3e6", o.dark ? "#9aa2b2" : "#e0c6a8", r1((rnd() - .5) * 60)) : cone(x, y, .34 + rnd() * .1, o.dark ? "#cfc4b4" : "#f6d6c0", o.dark ? "#a8957e" : "#d99a7a", r1((rnd() - .5) * 50)); }
  if (o.grass) for (let i = 0; i < 7; i++) { const x = x0 + 20 + rnd() * (x1 - x0 - 40), y = y0 + 30 + rnd() * (y1 - y0 - 40); if (!ok(x, y, 8)) continue;
    grass += limb(`M${r1(x)},${r1(y)} c-2,-5 -4,-8 -6,-11 M${r1(x)},${r1(y)} c0,-6 1,-10 1,-14 M${r1(x)},${r1(y)} c2,-4 4,-7 7,-9`, "#9fcf86", 1.6); }
  const s = `<clipPath id="${id}"><path d="${d}"/></clipPath>${F(d, c)}<g clip-path="url(#${id})">${pat}${L(rip, c2, 1.7, .9)}${peb}${bits}${grass}</g><path id="${id}o" d="${d}" fill="none" ${S(2.4)}/>`;
  return { s, poly, lit: c, id: id + "o" };
}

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
const SEC = [{ id: "reef", name: "Sunlit Reef", y: 0 }, { id: "kelp", name: "Kelp Forest", y: 890 }, { id: "deep", name: "The Deep", y: 1530 },
  { id: "open", name: "Open Ocean", y: 2290 },
  { id: "twilight", name: "Twilight", y: 2290 + OO }, { id: "midnight", name: "Midnight", y: 3556 + OO + EM }, { id: "trench", name: "Trench", y: 4762 + OO + EM }];
const HOME = {
  betta: ["reef", 96, 112, 74, 1, "swim"], goldfish: ["reef", 300, 206, 66, 0, "swim"], rainbowfish: ["reef", 112, 296, 70, 1, "swim"], clownfish: ["reef", 126, 382, 54, 1, "swim"],
  starfish: ["reef", 292, 547, 46, 0, "sink"], royalfish: ["reef", 160, 560, 86, 1, "swim"],
  pufferfish: ["kelp", 262, 996, 62, 0, "swim"], koi: ["kelp", 156, 1096, 98, 1, "swim"], goldenkoi: ["kelp", 252, 1226, 98, 0, "swim"], turtle: ["kelp", 150, 1352, 100, 1, "swim"],
  jellyfish: ["deep", 292, 1640, 68, 0, "drift"], whale: ["deep", 168, 1800, 156, 1, "swim"], whaleshark: ["deep", 222, 1932, 170, 0, "swim"],
};
// the deep-sea friends of Trench Lights, each at home in the zone where it really lives: [zone, cx, cy, width, faces
// right, how it arrives]. Width: the creature's size class (MUSEUM_DEEP.SIZES), a little adjusted to fit; its height
// follows its own drawing's shape. "walk": along the floor from the side. Only drawn ones are put in (see deepHomes).
const DEEP_HOME_ALL = {
  // the twilight zone (2300 - 3540)
  lanternfish: ["twilight", 92, 2392, 80, 1, "swim"], seaangel: ["twilight", 204, 2372, 42, 0, "drift"], hatchetfish: ["twilight", 306, 2392, 56, 0, "swim"],
  oarfish: ["twilight", 204, 2492, 262, 0, "swim"],
  barreleye: ["twilight", 300, 2602, 84, 0, "swim"], bristlemouth: ["twilight", 198, 2604, 52, 0, "swim"], fireflysquid: ["twilight", 86, 2598, 52, 1, "drift"],
  coelacanth: ["twilight", 282, 2728, 150, 0, "swim"], combjelly: ["twilight", 96, 2716, 62, 1, "drift"],
  spookfish: ["twilight", 78, 2846, 60, 1, "swim"], opah: ["twilight", 270, 2852, 120, 0, "swim"],
  megamouth: ["twilight", 160, 2974, 176, 1, "swim"], cockatoosquid: ["twilight", 330, 2964, 54, 0, "drift"],
  lumpsucker: ["twilight", 58, 3092, 44, 1, "swim"], wolfeel: ["twilight", 238, 3094, 200, 0, "swim"],
  sunfish: ["twilight", 116, 3226, 120, 1, "swim"], telescopefish: ["twilight", 304, 3214, 60, 0, "swim"],
  lanternshark: ["twilight", 100, 3364, 90, 1, "swim"], glassoctopus: ["twilight", 290, 3356, 88, 0, "drift"],
  nautilus: ["twilight", 196, 3470, 84, 0, "drift"],
  // group 5 (creatures-5.js): the extra deep ones; the giant squid and the Greenland shark in the twilight's extra room (EM)
  flashlightfish: ["twilight", 166, 2672, 60, 1, "swim"], strawberrysquid: ["twilight", 160, 2848, 62, 1, "drift"], cookiecutter: ["twilight", 286, 3286, 72, 0, "swim"],
  giantsquid: ["twilight", 196, 3604, 292, 0, "swim"], greenlandshark: ["twilight", 200, 3730, 150, 1, "swim"],
  // the midnight zone (3600 - 4740)
  anglerfish: ["midnight", 150, 3712, 112, 1, "swim"], atolla: ["midnight", 300, 3680, 84, 0, "drift"],
  frilledshark: ["midnight", 214, 3806, 230, 0, "swim"],
  vampiresquid: ["midnight", 108, 3936, 106, 0, "drift"], fangtooth: ["midnight", 298, 3926, 64, 0, "swim"],
  gulper: ["midnight", 180, 4048, 210, 1, "swim"],
  viperfish: ["midnight", 96, 4160, 92, 1, "swim"], crownjelly: ["midnight", 316, 4150, 76, 0, "drift"],
  loosejaw: ["midnight", 70, 4276, 76, 1, "swim"], goblinshark: ["midnight", 250, 4272, 150, 0, "swim"],
  footballfish: ["midnight", 92, 4396, 86, 1, "swim"], pigletsquid: ["midnight", 300, 4384, 58, 0, "drift"],
  dragonfish: ["midnight", 226, 4498, 190, 0, "swim"],
  sixgill: ["midnight", 140, 4614, 176, 1, "swim"], bigfinsquid: ["midnight", 330, 4680, 92, 0, "drift"],
  siphonophore: ["midnight", 150, 4712, 200, 0, "drift"],
  // the trench (4800 - 5440): swimmers above, then the floor
  dumbo: ["trench", 104, 4898, 104, 1, "drift"], ratfish: ["trench", 270, 4918, 104, 0, "swim"],
  grenadier: ["trench", 120, 5040, 100, 1, "swim"], snailfish: ["trench", 296, 5058, 88, 0, "swim"],
  blobfish: ["trench", 196, 5166, 84, 0, "swim"], cuskeel: ["trench", 286, 5262, 120, 0, "swim"],
  seapig: ["trench", 58, 5362, 62, 1, "walk"], batfish: ["trench", 128, 5378, 64, 1, "walk"], tubeworm: ["trench", 208, 5320, 70, 0, "sit"],
  yeticrab: ["trench", 286, 5374, 62, 0, "walk"], tripodfish: ["trench", 330, 5330, 80, 0, "sit"],
  // group 5: the sea toad and the flytrap anemone each on a ledge off the trench wall (drawn in deepWing)
  seatoad: ["trench", 350, 4970, 62, 0, "walk"], hagfish: ["trench", 200, 4986, 120, 1, "swim"], lizardfish: ["trench", 96, 5112, 120, 1, "swim"],
  chickenmonster: ["trench", 304, 5162, 84, 0, "swim"], flytrap: ["trench", 60, 5268, 54, 1, "sit"],
};
// only the creatures that are drawn have a spot (the rest are on their way: their spot simply stays open water)
// the Open Ocean's friends (creatures-5.js), in the scene's own numbers (no DY)
const OPEN_HOME = {
  velella: ["open", 74, 2388, 62, 1, "drift"], manowar: ["open", 200, 2420, 80, 0, "drift"], glaucus: ["open", 318, 2400, 70, 0, "drift"],
  sailfish: ["open", 196, 2540, 214, 0, "swim"],
  flyingfish: ["open", 88, 2660, 78, 1, "swim"], flowerhat: ["open", 302, 2668, 82, 0, "drift"],
  mahimahi: ["open", 236, 2790, 136, 0, "swim"],
  bluefintuna: ["open", 140, 2900, 140, 1, "swim"],
};
const DEEP_HOME = {};
const deepHomes = () => { const DP = window.MUSEUM_DEEP; Object.keys(DEEP_HOME_ALL).forEach((id) => { if (DP && DP.has(id)) { const h = DEEP_HOME_ALL[id].slice(); h[2] += DY[h[0]] || 0; DEEP_HOME[id] = h; HOME[id] = h; } });
  Object.keys(OPEN_HOME).forEach((id) => { if (DP && DP.has(id)) { DEEP_HOME[id] = OPEN_HOME[id]; HOME[id] = OPEN_HOME[id]; } }); };
deepHomes();
// every zone, top to bottom: its plate's line and where the plate sits
const ZONES = [{ id: "reef", label: "THE SUNLIT REEF", y: 52 }, { id: "kelp", label: "THE KELP FOREST", y: 902 }, { id: "deep", label: "THE DEEP", y: 1544 },
  { id: "open", label: "THE OPEN OCEAN", y: 2312 },
  { id: "twilight", label: "THE TWILIGHT ZONE", y: 2312 + OO }, { id: "midnight", label: "THE MIDNIGHT ZONE", y: 3570 + OO + EM }, { id: "trench", label: "THE TRENCH", y: 4776 + OO + EM }];

// ======================= the splices: new stretches of water slotted into the dive =======================
// The old scene is drawn once, in its own (old) units, and shown in slices; each splice opens it at `at` and slots its
// own drawing (h tall) into the gap, so everything below moves down by h. Y(y) turns an old y into the new one.
// A splice draws in its own units (0 at its top). 1. "reefkelp": the reef slope and the upper kelp forest, for the
// Trench Lights friends of the sunlit water. (The Open Ocean is drawn in the old scene itself, under the deep's shelf.)
const SPLICES = [{ id: "reefkelp", at: 900, h: 1540, draw: (o) => reefKelp(o) }];
const spTop = (sp) => sp.at + SPLICES.filter((q, i) => q.at < sp.at || (q.at === sp.at && i < SPLICES.indexOf(sp))).reduce((a, q) => a + q.h, 0);
const Y = (y) => y + SPLICES.filter((q) => q.at <= y).reduce((a, q) => a + q.h, 0);
const H = H0 + SPLICES.reduce((a, q) => a + q.h, 0);
// where the friends of each splice live, in its own units: [zone, cx, cy, width, faces right, how it arrives]
const SPLICE_HOME = {
  // the reef slope (0 - 900): the Sunlit Reef goes on down the reef wall to a sand channel
  reefkelp: {
    parrotfish: ["reef", 104, 92, 96, 1, "swim"], manta: ["reef", 276, 128, 150, 0, "swim"],
    moorishidol: ["reef", 92, 222, 86, 1, "swim"], bluetang: ["reef", 186, 250, 84, 1, "swim"],
    spanishdancer: ["reef", 262, 300, 78, 0, "drift"], seahorse: ["reef", 52, 352, 54, 1, "drift"],
    hawksbill: ["reef", 236, 410, 134, 0, "swim"],
    lionfish: ["reef", 104, 520, 92, 1, "swim"], mandarinfish: ["reef", 300, 532, 66, 0, "swim"],
    eagleray: ["reef", 214, 640, 150, 0, "swim"],
    cuttlefish: ["reef", 110, 742, 96, 1, "swim"], boxfish: ["reef", 210, 724, 58, 0, "swim"], seadragon: ["reef", 300, 730, 104, 0, "drift"],
    bobtail: ["reef", 62, 836, 52, 1, "drift"], frogfish: ["reef", 190, 838, 62, 0, "sit"], gardeneel: ["reef", 330, 826, 54, 0, "sit"],
    // the upper kelp forest (930 - 1540): golden-green kelp rising from rocky ledges
    garibaldi: ["kelp", 104, 1012, 70, 1, "swim"], kelpfish: ["kelp", 284, 1000, 112, 0, "swim"],
    batray: ["kelp", 210, 1122, 132, 0, "swim"],
    sheephead: ["kelp", 112, 1240, 104, 1, "swim"], pacificoctopus: ["kelp", 284, 1262, 128, 0, "drift"],
    seahare: ["kelp", 66, 1396, 60, 1, "walk"], urchin: ["kelp", 140, 1416, 50, 1, "sit"], decoratorcrab: ["kelp", 318, 1412, 58, 0, "walk"],
  },
};
// the final tables (new units): every friend's home, and which of them are Trench Lights friends (MUSEUM_DEEP)
const HOMEF = {}, DEEPF = {};
Object.keys(HOME).forEach((id) => { const h = HOME[id]; HOMEF[id] = [h[0], h[1], Y(h[2]), h[3], h[4], h[5]]; if (DEEP_HOME[id]) DEEPF[id] = HOMEF[id]; });
SPLICES.forEach((sp) => { const T = SPLICE_HOME[sp.id] || {}, t0 = spTop(sp), DP = window.MUSEUM_DEEP;
  Object.keys(T).forEach((id) => { if (DP && DP.has(id)) { const h = T[id]; HOMEF[id] = DEEPF[id] = [h[0], h[1], t0 + h[2], h[3], h[4], h[5]]; } }); });
// the plates and the chips, in new units (the kelp's plate moved up to the top of its upper forest)
const KELP_TOP = spTop(SPLICES[0]) + 930;
const ZONESF = ZONES.map((z) => Object.assign({}, z, { y: z.id === "kelp" ? KELP_TOP + 12 : Y(z.y) }));
const SECF = SEC.map((q) => Object.assign({}, q, { y: q.id === "kelp" ? KELP_TOP : Y(q.y) }));
const SECRET = ["royalfish", "whaleshark"];
const ZONE_OF = (id) => (HOMEF[id] ? HOMEF[id][0] : null);
const pct = (v, of) => (100 * v / of).toFixed(3) + "%";
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// a friend's drawing (faces right: mirrored by the stylesheet, so a turn can swap it without redrawing)
// the deep-sea friends' soft silhouettes, a little lighter than their water
const DEEP_GHOST = { reef: "#e9f6fa", kelp: "#e4f2f4", open: "#5f8cb8", twilight: "#4f78a3", midnight: "#3b5f8c", trench: "#4a6488" };
function fishSvg(id, ghost, deep) {
  const DP = window.MUSEUM_DEEP;
  if (DEEPF[id] && DP) { const [w, h] = DP.box(id), m = DP.MARGIN, lit = deep === "reef" || deep === "kelp";
    return `<svg viewBox="${-m} ${-m} ${w + 2 * m} ${h + 2 * m}" aria-hidden="true" focusable="false">${ghost ? `<g opacity="${lit ? .58 : .72}">${DP.inner(id, { ghost: DEEP_GHOST[deep] || "#4f78a3" })}</g>` : DP.inner(id)}</svg>`; }
  deep = deep === "deep";
  const MF = window.MUSEUM_FISH; let inner = MF ? MF.inner(id) : "";
  if (ghost) inner = `<g opacity="${deep ? .7 : .55}">${ghostOf(inner, deep)}</g>`;
  return `<svg viewBox="-4 -3 128 96" aria-hidden="true" focusable="false">${inner}</svg>`;
}
// the box a friend's button covers at home (scene units)
const boxOf = (id, T = HOMEF) => { const [, cx, cy, w] = T[id], DP = window.MUSEUM_DEEP;
  let h = w * 96 / 128; if ((DEEPF[id] || DEEP_HOME[id]) && DP) { const [bw, bh] = DP.box(id), m = DP.MARGIN; h = w * (bh + 2 * m) / (bw + 2 * m); }
  return [cx - w / 2, cy - h / 2, w, h]; };
const place = (x, y, w, h) => `left:${pct(x, W)};top:${pct(y, H)};width:${pct(w, W)};height:${pct(h, H)}`;   // new units

// the playthings: [name, label, scene box x0, y0, x1, y1, drawing (scene units)]
function toys() {
  const out = [];
  const add = (name, label, x0, y0, x1, y1, inner, extra) => out.push({ name, label, box: [x0, y0, x1, y1], inner, extra: extra || "" });
  // the hermit crab on the left ledge (it gives the room's one-time tip, too)
  { const sy = CRAB_Y; add("crab", "The hermit crab", CRAB_X - 26, r1(sy - 34), CRAB_X + 28, r1(sy + 6), G(`translate(${CRAB_X} ${r1(sy - 5)}) scale(1.3)`, crab())); }
  // the pearl clam on the reef flat
  add("clam", "The pearl clam", 160, 752, 212, 796, G("translate(186 788) scale(1.1)", pearlClam()));
  // three seahorses holding on to the kelp
  const onStalk = (n, x0, yb, ph, amp, yc, k, c, c2, flip, col) => { const sx = kelpX(x0, yb, yc, ph, amp), ox = flip ? sx + 17 * k : sx - 17 * k, oy = yc - 58 * k;
    const seg = `M${r1(sx)},${r1(yc - 2 * k)} L${r1(kelpX(x0, yb, yc + 5 * k, ph, amp))},${r1(yc + 5 * k)}`;
    const bx0 = flip ? ox - 36 * k : ox - 4 * k, bx1 = flip ? ox + 4 * k : ox + 36 * k;
    add("seahorse", "A seahorse", r1(bx0), r1(oy - 6 * k), r1(bx1), r1(yc + 10 * k), `<g class="aq-sh" style="transform-origin:${r1(sx)}px ${r1(yc)}px">${G(`translate(${r1(ox)} ${r1(oy)}) scale(${flip ? -k : k} ${k})`, seahorse(1, c, c2))}</g>${L(seg, INK, 8.4)}${L(seg, col, 4.2)}`, `data-n="${n}"`); };
  onStalk(0, 62, 1480, 2.2, 7, 1072, 1.05, "#f6c35a", "#e4a63a", 0, "#a38532");
  onStalk(1, 342, 1470, 1.2, 9, 1222, 1, "#f39a8b", "#de7a6c", 1, "#a38532");
  onStalk(2, 24, 1470, .4, 9, 1318, .85, "#b9a3dc", "#9a82c4", 1, "#a38532");
  // the diver's helmet among the holdfasts
  add("helmet", "The diver's helmet", 226, 1430, 276, 1482, G("translate(250 1478)", helmet()));
  // the moon jellies (scenery: no face, a different colour from the Jellyfish you collect)
  [[70, 1620, .95, -6], [352, 1770, .8, 8], [54, 1950, .7, 4], [200, 1676, .55, -10]].forEach(([x, y, k, rot], n) => {
    add("jelly", "A moon jelly", r1(x - 44 * k), r1(y - 54 * k), r1(x + 44 * k), r1(y + 38 * k), G(`translate(${x} ${y}) rotate(${rot}) scale(${k})`, `<g class="aq-jb">${moonJelly()}</g>`), `data-n="${n}"`); });
  // the lanternfish
  add("lantern", "The lanternfish", 262, 1980, 366, 2058, G("translate(266 1982) scale(.84)", lanternfish()));
  // the ship's portholes: the tap area is the hull
  add("ship", "The sunken ship's portholes", 74, 2104, 356, 2170, shipLights());
  // the treasure chest
  add("chest", "The treasure chest", 58, 2130, 140, 2200, G("translate(96 2194) scale(1.05)", chest()));
  // the trench's warm vents: a tap and they shimmer and puff
  VENTS.forEach(([x, y, k], i) => add("vent", "A warm vent", r1(x - 26 * k), r1(y - 112 * k), r1(x + 26 * k), r1(y + 2), G(`translate(${x} ${y}) scale(${k})`, vent()), `data-n="${i}"`));
  return out;
}
// the one-time tip comes from the crab: the bubble hangs below it (its top, in scene units), clear of the clownfish
const TIP = [CRAB_X + 22, r1(CRAB_Y + 10)];
// the playthings for the hints: [name, x, y of its sparkle, wiggles of its own]
const TOYS = [["feed", 196, 150, 0], ["hold", 196, 240, 0], ["crab", CRAB_X + 18, r1(CRAB_Y - 26), 1], ["clam", 200, 752, 1], ["seahorse", 76, 1010, 1], ["helmet", 268, 1432, 1], ["jelly", 92, 1576, 1], ["lantern", 350, 1990, 1], ["ship", 250, 2116, 1], ["chest", 118, 2150, 1], ["vent", 250, 5300 + OO + EM, 1]];

// ======================= under the shelf: the deep wing (the Trench Lights friends) =======================
// the trench's warm vents: [x of the foot, y of the foot, scale]
const VENTS = [[250, 5394 + OO + EM, 1], [168, 5400 + OO + EM, .66]];
// a warm vent: a knobbly chimney of dark rock with a glowing mouth; the water above it shimmers (a tap: it puffs)
function vent() {
  const t = "M-24,0 C-22,-14 -16,-22 -15,-36 C-14,-50 -18,-58 -12,-70 C-9,-80 -10,-90 -6,-98 L7,-98 C10,-88 9,-78 13,-68 C18,-56 14,-48 16,-34 C18,-20 22,-12 25,0 Z";
  const knobs = [[-14, -40, 5], [12, -54, 4.4], [-10, -74, 3.6], [14, -26, 5.4], [-18, -16, 4.6]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r1(r * .7)}" fill="#6c7184" ${S(1.6)}/>`).join("");
  const shim = "M-4,-104 c-5,-8 5,-14 0,-22 c-5,-8 5,-14 0,-22 M4,-104 c5,-8 -5,-14 0,-22 c5,-8 -5,-14 0,-22";
  return `${halo(0, -99, 9, "#ffb46a", 2, .2)}<g class="aq-vsh">${L(shim, "#cfe2f2", 2, .5)}</g>
    ${P(t, "#585c6e", 2.4)}${F("M2,-96 C6,-80 4,-60 10,-44 C14,-30 14,-14 20,0 L25,0 C22,-12 18,-20 16,-34 C14,-48 18,-56 13,-68 C9,-78 10,-88 7,-98 Z", "#4a4d5e")}${knobs}
    ${L("M-8,-60 l6,4 M4,-36 l-6,5 M-12,-24 l5,3", "#8b8fa0", 1.6)}
    <ellipse cx="0.5" cy="-98" rx="7.5" ry="3" fill="#ffb46a" ${S(1.8)}/><ellipse cx="0.5" cy="-98.5" rx="4" ry="1.4" fill="#ffe2a8"/>
    <g class="aq-vb" fill="none" stroke="${CREAM}" stroke-width="1.6"><circle cx="-2" cy="-110" r="2.6"/><circle cx="3" cy="-122" r="2"/><circle cx="-1" cy="-134" r="1.6"/></g>
    ${F("M-30,1 C-20,-4 20,-4 32,1 C20,4 -20,4 -30,1 Z", "#e9e2c8", .9)}`;
}
// a sea lily (a stalked crinoid): a thin jointed stalk and a crown of feathery arms
function seaLily(x, y, h, c, c2) {
  // the crown opens upward like a feathery cup: each arm rises and its tip curls back in (not drooping, like a palm)
  const top = y - h; let arms = "";
  [[-16, -30], [-10, -36], [-3, -40], [3, -40], [10, -36], [16, -30]].forEach(([dx, dy]) => { const s2 = dx > 0 ? 1 : -1;
    const d = `M${x},${top} C${x + dx * .6},${top + dy * .3} ${x + dx * 1.15},${top + dy * .7} ${x + dx * .9},${top + dy} c${-s2 * 1.5},-3 ${-s2 * 5},-3 ${-s2 * 5.5},1`; arms += limb(d, c, 2);
    for (let u = .25; u < .95; u += .17) arms += L(`M${r1(x + dx * u * 1.05)},${r1(top + dy * u)} l${s2 * 3.2},-1.6 M${r1(x + dx * u * 1.05)},${r1(top + dy * u)} l${-s2 * 2.6},-2.2`, c2, 1.1); });
  let joints = ""; for (let yy = y - 8; yy > top + 4; yy -= 8) joints += L(`M${x - 2},${yy} h4`, c2, 1.2);
  return limb(`M${x},${y} C${x - 2},${y - h * .4} ${x + 2},${y - h * .7} ${x},${top}`, c, 2.4) + joints + arms + Cc(x, top, 3.4, c2, 1.4);
}
// a glass sponge: a pale vase on the floor, a lattice on its side
function glassSponge(x, y, k, c, c2) {
  const d = "M-8,0 C-10,-10 -14,-26 -12,-40 C-11,-46 11,-46 12,-40 C14,-26 10,-10 8,0 Z";
  return G(`translate(${x} ${y}) scale(${k})`, `${P(d, c, 2 / k)}${L("M-9,-12 H9 M-11,-24 H11 M-11,-34 H11 M-4,-2 L-8,-40 M4,-2 L8,-40 M0,-1 V-42", c2, 1.3)}<ellipse cx="0" cy="-41" rx="11" ry="3.4" fill="${c2}" ${S(1.6 / k)}/>`);
}
// a bamboo coral growing sideways off a wall: a pale jointed fan (rot turns it out from the wall)
const bamboo = (x, y, k, rot, c, j) => G(`translate(${x} ${y}) rotate(${rot}) scale(${k})`, ["M0,0 C2,-18 -6,-30 -10,-44", "M0,0 C4,-16 8,-30 6,-48", "M0,0 C6,-10 14,-20 20,-34", "M-2,-22 C-10,-26 -16,-30 -22,-38", "M4,-26 C10,-32 16,-36 18,-46"]
  .map((d) => limb(d, c, 2.6) + L(d, j, 2.4, .9).replace('stroke-linecap="round"', 'stroke-linecap="butt" stroke-dasharray="1.6 7"')).join(""));
// the Open Ocean (2026-12-30): the big blue under the shelf's lip, above the twilight zone. Open water (no walls): far
// shoals and a bait ball as flat sheets, drifting clumps of golden sargassum weed with their little floats, plankton.
// Its own random number run, so nothing else in the dive moves. Scene numbers 2300 .. 2290 + OO.
function openOcean(plateOf) {
  let q = 9091; const r = () => { q = (q * 16807) % 2147483647; return (q - 1) / 2147483646; };
  const y0 = 2300, y1 = 2290 + OO; let s = "";
  s += `<rect x="0" y="${y0}" width="${W}" height="${y1 - y0}" fill="url(#aqPk2)" opacity=".4"/><rect x="0" y="${y0}" width="${W}" height="${y1 - y0}" fill="url(#aqPk1)" opacity=".25"/>`;
  // far shoals (one little fish shape, used), all heading left: a big round bait ball and a looser school
  const shoal = (cx, cy, rx, ry, n, k) => { let t = ""; for (let i = 0; i < n; i++) { const a = r() * 6.283, d = Math.sqrt(r());
    t += `<use href="#aqFarFish" transform="translate(${r1(cx + Math.cos(a) * rx * d)} ${r1(cy + Math.sin(a) * ry * d)}) scale(${r1(k * (.85 + r() * .3) * 100) / 100})"/>`; } return t; };
  // sunlight still reaches the big blue: soft slanting shafts, and a shimmer of light rings
  s += F("M60,2300 H96 L40,2780 H-6 Z", "#e2f2ff", .1) + F("M190,2300 H210 L176,2700 H150 Z", "#e2f2ff", .08) + F("M300,2300 H344 L320,2860 H262 Z", "#e2f2ff", .09) + F("M372,2300 H390 V2560 Z", "#e2f2ff", .07);
  let rip = ""; for (let i = 0; i < 18; i++) { const x = 14 + r() * 362, y = 2358 + r() * 90, w = 8 + r() * 12; rip += `M${r1(x)},${r1(y)} q${r1(w / 4)},-2.6 ${r1(w / 2)},0 t${r1(w / 2)},0 `; }
  s += L(rip, "#eaf6ff", 1.5, .35);
  // a big round bait ball of little silver fish, and a looser school
  s += `<g fill="#24507d" opacity=".42">${shoal(92, 2782, 44, 30, 40, .55)}</g><g fill="#24507d" opacity=".6">${shoal(80, 2776, 32, 22, 30, .5)}</g><g fill="#cfe2f2" opacity=".35">${shoal(86, 2778, 30, 20, 14, .42)}</g>`;
  s += `<g fill="#3f72a3" opacity=".3">${shoal(330, 2880, 38, 16, 12, .7)}${shoal(250, 2346, 24, 10, 7, .6)}</g>`;
  // far big fish cruising in the blue, very faint
  s += `<g fill="#376897" opacity=".2">${[[344, 2470, 2.6], [40, 2560, 2.2], [340, 2730, 2]].map(([x, y, k]) => `<use href="#aqFarFish" transform="translate(${x} ${y}) scale(${k})"/>`).join("")}</g>`;
  // sargassum: golden weed with little round floats, drifting
  const sarg = (x, y, k, rot) => { let t = ""; const br = ["M0,0 C-6,-8 -14,-10 -20,-18", "M0,0 C6,-10 8,-20 4,-30", "M0,0 C10,-4 18,-10 24,-18", "M0,0 C-2,10 -10,16 -16,22", "M0,0 C8,8 12,16 20,20"];
    br.forEach((d) => { t += limb(d, "#a8913c", 1.8); });
    [[-20, -18, -30], [4, -30, 10], [24, -18, 40], [-16, 22, -60], [20, 20, 50], [-10, -10, 20], [6, -16, -20], [12, -8, 60], [-6, 12, 30], [10, 12, -40], [-16, -6, 70], [0, -22, -50], [18, -24, 20], [-22, 12, 10], [22, 6, -20], [-2, 20, 80]].forEach(([lx, ly, a], i) => {
      t += `<ellipse cx="${lx}" cy="${ly}" rx="6.4" ry="3" transform="rotate(${a} ${lx} ${ly})" fill="${i % 2 ? "#c2a64a" : "#a9a447"}" ${S(1.4)}/>`; });
    [[-14, -14], [-4, -24], [16, -14], [-12, 18], [14, 16], [2, -8], [-2, 8]].forEach(([bx, by]) => { t += Cc(bx, by, 2.4, "#e0bd62", 1.3); });
    return G(`translate(${x} ${y}) rotate(${rot}) scale(${k})`, t); };
  s += sarg(34, 2474, .9, 10) + sarg(364, 2486, .8, -16) + sarg(348, 2946, .7, 30) + sarg(130, 2322, .62, -8) + sarg(272, 2330, .58, 24) + sarg(372, 2340, .5, 40);
  return { s, plates: plateOf("open", 2312, 168, "THE OPEN OCEAN", "THE BIG BLUE, 0 TO 200 METRES DOWN") };
}
function deepWing(o) {
  let s = "", plates = "";
  const { zoneCount, sideWall, sheet, school } = o;
  // (its numbers are the deep wing's own: clearOf is only asked about the midnight zone, which is drawn OO + EM lower)
  const clearOf = (x, y, m) => { y += DY.midnight; return !Object.keys(DEEP_HOME).some((id) => { const [bx, by, bw, bh] = boxOf(id, HOME); return x > bx - m && x < bx + bw + m && y > by - m && y < by + bh + m; }); };
  const DW = 5440;   // the deep wing's own sill
  let lip = "";
  const depth = (y, t) => { const w = Math.round(t.length * 6.1 + 18); return `<rect x="${195 - w / 2}" y="${y - 10}" width="${w}" height="14" rx="7" fill="#0f1f3f" opacity=".42"/><text x="195" y="${y}" font-family='${FONT}' font-size="9.5" font-weight="800" fill="#fff1d6" text-anchor="middle">${t}</text>`; };
  const plateOf = (z, y, w, label, note) => { const [g, of] = zoneCount(z); return plate(195, y, w, of ? `${label} · ${g} of ${of}` : label, 10, of > 0 && g === of) + depth(y + 31, note); };
  const zonePlate = (z, y, w, label, note) => { plates += plateOf(z, y, w, label, note); };
  // ---- the shelf's rocky underside, a lip of rock under the deep's sand (the old sill's place) ----
  const LIP = [[-8, 2228], [398, 2228], [398, 2292], [360, 2282], [330, 2300], [292, 2288], [252, 2304], [214, 2292], [176, 2306], [136, 2290], [98, 2302], [60, 2286], [24, 2298], [-8, 2290]];
  // ---- 4. the twilight zone ----
  s += F(`M0,2240 H${W} V${DW + EM} H0 Z`, "url(#aqSn1)", .45);   // marine snow drifting down all the way
  s += sheet(.22, "#3c628c", F(smooth([[-8, 3540], [-8, 2600], [26, 2640], [44, 2760], [30, 2900], [56, 3040], [40, 3200], [64, 3360], [46, 3540]]), "#3c628c")
    + F(smooth([[398, 3540], [398, 2700], [362, 2740], [350, 2880], [368, 3010], [344, 3150], [360, 3300], [340, 3540]]), "#3c628c"));
  s += school(250, 2690, 40, 16, 12, .9, "#3f678f", .5) + school(150, 3160, 34, 14, 9, .8, "#3f678f", .42);
  s += sideWall(2290, 3540 + EM, "#5e6a82", "#4d586e", { dense: 1, plain: 1 });
  [[16, 2440, .9, 74, "#e9b7c2", "#c98c9c"], [18, 2950, .8, 68, "#ecd18a", "#c9a24e"], [374, 2560, .85, -72, "#ecd18a", "#c9a24e"], [372, 3300, .9, -70, "#e9b7c2", "#c98c9c"], [14, 3450, .7, 80, "#bfe0d6", "#86b8a8"]]
    .forEach(([x, y, k, r, c, j]) => { s += bamboo(x, y, k, r, c, j); });
  s += seaFan(374, 2860, .55, "#d6b0e2", "#a77cbc", -78) + seaFan(16, 3200, .5, "#f2a99a", "#cf7e6c", 78);
  const LR = rock(LIP, "#5e6a82", "#4d586e", [[60, 2262, 9, "#d9c9b0"], [300, 2266, 8, "#d9c9b0"]], { plain: 1 });
  lip += LR.s;   // the lip stays where it is: the Open Ocean opens under it
  // soft corals hanging down from the lip
  [[54, 2288, .55], [176, 2300, .5], [300, 2290, .6]].forEach(([x, y, k]) => { lip += G(`translate(${x} ${y}) scale(1 -1)`, bamboo(0, 0, k, 0, "#efe4d2", "#c9b9a0")); });
  zonePlate("twilight", 2312, 176, "THE TWILIGHT ZONE", "200 TO 1,000 METRES DOWN");
  const twS = s, twP = plates; s = ""; plates = "";   // the twilight zone is drawn OO lower; midnight and the trench OO + EM
  // ---- 5. the midnight zone ----
  s += sideWall(3540, 4770, "#4a5670", "#3d475e", { dense: .9, plain: 1 });
  s += sheet(.16, "#2f4d75", F(smooth([[-8, 4760], [-8, 3700], [30, 3760], [24, 3940], [50, 4100], [30, 4300], [56, 4500], [36, 4760]]), "#2f4d75")
    + F(smooth([[398, 4760], [398, 3640], [366, 3700], [376, 3880], [350, 4060], [372, 4240], [348, 4460], [366, 4760]]), "#2f4d75"));
  // far living lights in the dark, each a dot in flat rings
  const lights = ["#8ff3ff", "#bfe0ff", "#ffc6e8", "#c8f7a6"]; let bio = "";
  for (let i = 0, m = 0; i < 160 && m < 46; i++) { const x = 30 + rnd() * 330, y = 3620 + rnd() * 1120; if (!clearOf(x, y, 10)) continue; m++;
    bio += `<g style="color:${lights[m % 4]}" opacity="${r1(.45 + rnd() * .45)}">${use("aqBio", x, y, r1(.4 + rnd() * .5))}</g>`; }
  s += bio;
  // two far jellies drifting, as flat shapes
  s += sheet(.22, "#4a6c96", [[60, 3880, .8], [340, 4380, .7]].map(([x, y, k]) => G(`translate(${x} ${y}) scale(${k})`, F("M-20,0 C-20,-18 20,-18 20,0 C14,3 -14,3 -20,0 Z", "#4a6c96") + L("M-10,2 c-3,10 3,16 0,26 M0,2 c-3,12 3,18 0,30 M10,2 c3,10 -3,16 0,26", "#4a6c96", 2.4))).join(""));
  // two rocky ledges jutting from the walls, with little sea pens standing on them
  const pen = (x, y, h, c) => L(`M${x},${y} V${y - h}`, INK, 3.6) + L(`M${x},${y} V${y - h}`, c, 1.8) + F(`M${x},${y - h - 4} C${x - 6},${y - h + 2} ${x - 6},${y - h * .45} ${x},${y - h * .4} C${x + 6},${y - h * .45} ${x + 6},${y - h + 2} ${x},${y - h - 4} Z`, c) + L(`M${x},${y - h - 4} C${x - 6},${y - h + 2} ${x - 6},${y - h * .45} ${x},${y - h * .4} C${x + 6},${y - h * .45} ${x + 6},${y - h + 2} ${x},${y - h - 4} Z`, INK, 1.6);
  const ledge = (d) => F(d, "#4b556c") + L(d, INK, 2.2);
  s += ledge("M-8,3994 C30,3980 90,3982 150,3992 C168,3996 172,4004 158,4010 C110,4020 50,4024 -8,4022 Z") + pen(28, 3990, 30, "#f0a07c") + pen(54, 3987, 20, "#f6c58a") + pen(132, 3992, 24, "#c9a0e6");
  s += ledge("M398,4566 C350,4552 290,4554 248,4566 C236,4572 240,4580 254,4584 C300,4592 352,4592 398,4590 Z") + pen(272, 4564, 22, "#c9a0e6") + pen(340, 4558, 32, "#f0a07c") + pen(366, 4559, 20, "#f6c58a");
  // ---- the midnight zone's features (Jaime, 12-30: "pretty featureless down there"): still dark and calm, but with far
  // drifting jellies, marine snow, little sparkles of living light, rocky outcrops off the walls and a garden of glass
  // sponges and sea lilies on them. All drawn once, with its own random seed (so nothing else in the dive moves). ----
  const keepSeed = seed; seed = 3301;
  // every deep friend's spot, drawn yet or not, so the scenery never sits under a future friend
  const freeOf = (x, y, m) => !Object.keys(DEEP_HOME_ALL).some((id) => { const h = DEEP_HOME_ALL[id]; if (h[0] !== "midnight") return false; const w = h[3], hh = w * .62; return Math.abs(x - h[1]) < w / 2 + m && Math.abs(y - h[2]) < hh / 2 + m; });
  // marine snow: a second, brighter drift of specks over the midnight water
  s += F(`M0,3560 H${W} V4770 H0 Z`, "url(#aqSn2)", .55);
  // far jellies drifting in the dark, flat soft shapes of several kinds (a bell with frills, a tall bell, a long chain)
  const farJ = (x, y, k, kind) => G(`translate(${x} ${y}) scale(${k})`, kind === 0
    ? F("M-20,0 C-20,-18 20,-18 20,0 C14,3 -14,3 -20,0 Z", "#4a6c96") + L("M-10,2 c-3,10 3,16 0,26 M0,2 c-3,12 3,18 0,30 M10,2 c3,10 -3,16 0,26", "#4a6c96", 2.4)
    : kind === 1 ? F("M-11,4 C-14,-14 -8,-30 0,-30 C8,-30 14,-14 11,4 C6,7 -6,7 -11,4 Z", "#4a6c96") + L("M-6,6 c-2,12 2,22 -1,34 M0,6 v40 M6,6 c2,12 -2,22 1,34", "#4a6c96", 1.8)
    : [0, 1, 2, 3, 4, 5].map((i) => `<ellipse cx="${r1(Math.sin(i * .9) * 4)}" cy="${i * 9}" rx="${5 - i * .4}" ry="4" fill="#4a6c96"/>`).join("") + L("M0,0 C6,20 -6,36 2,58", "#4a6c96", 1.4));
  s += sheet(.3, "#4a6c96", [[46, 3640, .55, 1], [212, 3900, .5, 0], [356, 4000, .6, 2], [30, 4210, .5, 1], [190, 4380, .45, 0], [356, 4470, .55, 1], [280, 4700, .5, 2]].map(([x, y, k, t]) => farJ(x, y, k, t)).join(""));
  // little sparkles of living light (four-point stars in a soft flat ring), in the gaps between the friends
  const spk = (x, y, r, c) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * 2.2)}" fill="${c}" opacity=".14"/>` + F(`M${r1(x)},${r1(y - r)} Q${r1(x + r * .22)},${r1(y - r * .22)} ${r1(x + r)},${r1(y)} Q${r1(x + r * .22)},${r1(y + r * .22)} ${r1(x)},${r1(y + r)} Q${r1(x - r * .22)},${r1(y + r * .22)} ${r1(x - r)},${r1(y)} Q${r1(x - r * .22)},${r1(y - r * .22)} ${r1(x)},${r1(y - r)} Z`, c, .85);
  const sparkC = ["#9ff3e6", "#ffd6ec", "#c9f0ff", "#d8f7a6", "#ffe8a8"];
  for (let i = 0, m = 0; i < 300 && m < 12; i++) { const x = 34 + rnd() * 322, y = 3620 + rnd() * 1120; if (!freeOf(x, y, 6)) continue; s += `<g class="aq-spk">${spk(x, y, 2.6 + rnd() * 2.4, sparkC[m % 5])}</g>`; m++; }
  // rocky outcrops jutting from the walls, with a glass-sponge garden and sea lilies on the bigger two
  const outcrop = (d, top) => F(d, "#4b556c") + F(top, "#5b6680") + L(d, INK, 2.2);
  s += outcrop("M398,3742 C376,3738 352,3746 344,3758 C338,3768 350,3776 366,3778 C380,3780 392,3784 398,3786 Z", "M398,3742 C376,3738 352,3746 344,3758 C360,3752 382,3750 398,3752 Z") + glassSponge(372, 3746, .5, "#dde7e4", "#b3c4bf") + pen(356, 3752, 18, "#f0a07c");
  s += outcrop("M398,4078 C372,4072 340,4076 328,4086 C320,4094 332,4102 350,4104 C372,4106 388,4110 398,4112 Z", "M398,4078 C372,4072 340,4076 328,4086 C350,4082 378,4082 398,4086 Z")
    + glassSponge(364, 4080, .72, "#dde7e4", "#b3c4bf") + seaLily(342, 4082, 34, "#d6c2e8", "#a98cc4") + glassSponge(386, 4082, .46, "#e6ecdc", "#bcc4ae");
  s += outcrop("M-8,4494 C24,4486 70,4486 104,4494 C116,4498 116,4508 104,4512 C70,4520 24,4522 -8,4520 Z", "M-8,4494 C24,4486 70,4486 104,4494 C80,4496 30,4498 -8,4502 Z")
    + seaLily(24, 4494, 42, "#e8c8a0", "#c9a070") + glassSponge(60, 4494, .8, "#dde7e4", "#b3c4bf") + glassSponge(86, 4496, .5, "#e6ecdc", "#bcc4ae") + seaLily(100, 4498, 26, "#f0b8b0", "#cf8a80");
  s += outcrop("M-8,3700 C10,3696 26,3702 30,3712 C32,3722 20,3728 -8,3730 Z", "M-8,3700 C10,3696 26,3702 30,3712 C18,3708 4,3708 -8,3710 Z") + pen(12, 3700, 18, "#c9a0e6");
  seed = keepSeed;
  zonePlate("midnight", 3570, 182, "THE MIDNIGHT ZONE", "1,000 TO 4,000 METRES DOWN");
  // ---- 6. the trench ----
  s += sideWall(4770, DW, "#555a6c", "#464a5a", { dense: 1, plain: 1 });
  s += sheet(.2, "#2c466a", F(smooth([[-8, 5420], [-8, 5180], [40, 5150], [90, 5200], [140, 5170], [200, 5210], [260, 5160], [320, 5200], [370, 5150], [398, 5170], [398, 5420]]), "#2c466a"));
  const FB = sand([[-8, 5356], [60, 5348], [140, 5360], [220, 5350], [300, 5356], [360, 5346], [398, 5352], [398, DW + 4], [-8, DW + 4]], "#6a7186", "#5a6176", { dark: 1, yMax: DW });
  s += FB.s;
  // white and yellow mats round the vents, then the floor's sea lilies and glass sponges
  s += F("M196,5396 C210,5388 300,5388 312,5398 C296,5404 214,5404 196,5396 Z", "#efe6c4", .8) + F("M140,5402 C150,5396 192,5396 200,5402 C190,5406 150,5406 140,5402 Z", "#f3ecc8", .7);
  s += seaLily(26, 5372, 52, "#e8c8a0", "#c9a070") + seaLily(378, 5368, 44, "#d6c2e8", "#a98cc4");
  s += glassSponge(98, 5372, .9, "#e9efe9", "#bccbc4") + glassSponge(322, 5376, .7, "#eef0e4", "#c4c8b4");
  s += [[40, 5418], [150, 5426], [262, 5414], [352, 5424]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="${8 + i % 2 * 4}" ry="4" fill="#7b8296" ${S(1.6)}/>`).join("");
  // two ledges off the trench walls: the sea toad's (right) and the flytrap anemone's (left)
  s += outcrop("M398,4994 C370,4988 332,4990 314,4998 C306,5004 314,5012 330,5014 C356,5016 384,5018 398,5020 Z", "M398,4994 C370,4988 332,4990 314,4998 C334,4996 372,4996 398,5000 Z");
  s += outcrop("M-8,5298 C22,5292 70,5292 100,5300 C110,5304 108,5312 96,5316 C68,5322 24,5324 -8,5322 Z", "M-8,5298 C22,5292 70,5292 100,5300 C76,5300 30,5302 -8,5306 Z") + glassSponge(92, 5302, .42, "#e6ecdc", "#bcc4ae");
  zonePlate("trench", 4776, 128, "THE TRENCH", "THE DEEP SEA FLOOR AND ITS WARM VENTS");
  // ---- 3b. the Open Ocean, under the shelf's lip (the scene's own numbers) ----
  const oc = openOcean(plateOf);
  return { s: oc.s + lip + G(`translate(0 ${OO})`, twS) + G(`translate(0 ${OO + EM})`, s), plates: oc.plates + G(`translate(0 ${OO})`, twP) + G(`translate(0 ${OO + EM})`, plates) };
}

// ======================= splice 1: the reef slope and the upper kelp forest (the Trench Lights friends of the sunlit water) =======================
// Drawn in its own units: 0 at its top (the old reef flat's rocky edge, old y 900) to 1540 (the old kelp forest's top).
// 0 - 900: the Sunlit Reef goes on down: bright turquoise water, a coral wall down the left, a coral pinnacle on the
// right, light shafts, far reef skylines, and a sand channel at the bottom with sea grass and a rock. 880 - 930: the
// reef's lower edge. 930 - 1540: the upper kelp forest: golden-green kelp rising from rocky ledges either side, its
// light shafts running on into the old forest's below, and the kelp's plate at its top.
function reefKelp(o) {
  const { zoneCount, sheet, school } = o, SEA = "#2f74a4", HH = o.h;
  let s = "";
  // the water, in flat steps (wavy seams); the last step is the old kelp forest's own water colour (#86c3df)
  const bands = [[-4, "#92dde3"], [260, "#84d5de"], [560, "#76cbd8"], [930, "#8ccdd2"], [1200, "#88c8d8"], [1420, "#86c3df"]];
  bands.forEach(([y, c], i) => { if (!i) { s += `<rect x="0" y="0" width="${W}" height="${HH}" fill="${c}"/>`; return; }
    let d = `M0,${y}`; for (let x = 0; x < W; x += 195) d += ` Q${x + 97.5},${y + ((x / 195 + i) % 2 ? 8 : -8)} ${x + 195},${y}`; s += F(`${d} V${HH} H0 Z`, c); });
  // the friends' boxes (this splice's own units), so nothing small and bright lands on a friend
  const T = SPLICE_HOME.reefkelp, DP = window.MUSEUM_DEEP, mine = Object.keys(T).filter((id) => DP && DP.has(id));
  const clearOf = (x, y, m) => !mine.some((id) => { const [, cx, cy, w] = T[id], [bw, bh] = DP.box(id), h = w * (bh + 8) / (bw + 8); return Math.abs(x - cx) < w / 2 + m && Math.abs(y - cy) < h / 2 + m; });

  // ===== far away (no outlines): reef skylines stepping down, far schools; far kelp in the forest =====
  s += sheet(.14, SEA, farReef(150, 900, SEA, 2, 1.25)) + sheet(.19, SEA, farReef(340, 900, SEA, 0, 1.15)) + sheet(.24, SEA, farReef(560, 900, SEA, 3, 1.05));
  s += sheet(.2, SEA, F(smooth([[398, 120], [372, 140], [356, 200], [366, 280], [350, 360], [398, 380]]), SEA));
  s += school(200, 190, 36, 16, 11, .95, SEA, .24) + school(170, 470, 30, 14, 9, .85, SEA, .3);
  const farKelp = (list, yb, op) => list.map(([x, yt, ph]) => kelp(x, yb, yt, { back: 1, c: SEA, ph, amp: 6, len: 26, wd: 6, step: 36, w: 3.4 })).join("");
  // (everything far stands behind the two ledges, so nothing ends in a straight line where the old forest picks up)
  s += sheet(.12, SEA, farKelp([[30, 980, 1.2], [96, 1010, 3.1], [146, 960, .4], [272, 970, 4.6], [318, 1020, 1.6], [362, 980, 2.9]], 1440));
  s += sheet(.17, SEA, F(smooth([[-8, 1450], [-8, 1060], [26, 1090], [44, 1180], [34, 1280], [60, 1380], [40, 1440]]), SEA) + F(smooth([[398, 1450], [398, 1080], [368, 1110], [352, 1200], [364, 1300], [336, 1400], [356, 1446]]), SEA));
  [[120, 1440, 990, .8], [132, 1440, 1130, 4.1], [266, 1440, 1060, 2.3], [300, 1440, 1090, 5.4]].forEach(([x, yb, yt, ph]) => { s += kelp(x, yb, yt, { back: 1, c: "#6aa8b8", amp: 7, ph, len: 30, wd: 7, step: 42, w: 4.4 }); });

  // ===== light: shafts from above on the reef slope; in the kelp, softer shafts that run on into the old forest's =====
  s += F("M70,-4 H118 L60,640 H6 Z", "#effaff", .3) + F("M214,-4 H236 L210,700 H172 Z", "#effaff", .26) + F("M300,-4 H352 L340,560 H262 Z", "#effaff", .28) + F("M150,-4 H160 L136,460 H118 Z", "#effaff", .22);
  // (each ends exactly where the old forest's own shaft picks up, at the bottom of this splice)
  s += F(`M184,930 H214 L178.7,${HH} H144 Z`, "#e6f6ff", .22) + F(`M250,930 H282 L296.9,${HH} H261.8 Z`, "#e6f6ff", .2) + F(`M206,930 H222 L220.9,${HH} H203.9 Z`, "#e6f6ff", .16) + F(`M318,930 H338 L354.3,${HH} H333.1 Z`, "#e6f6ff", .14);
  // plankton in the light (the old scene's patterns)
  s += `<rect x="0" y="0" width="${W}" height="${HH}" fill="url(#aqPk1)" opacity=".6"/><rect x="0" y="0" width="${W}" height="${HH}" fill="url(#aqPk2)" opacity=".45"/>`;
  s += bubbles(176, 260, [[0, 0, 2.6], [5, 12, 1.8], [1, 24, 1.3]]) + bubbles(344, 760, [[0, 0, 2.4], [-4, 14, 1.7]]) + bubbles(206, 1300, [[0, 0, 2.2], [3, 12, 1.5]]);

  // ===== the reef slope =====
  // a lower slab of the reef flat's edge, in front of the old one, so the seam never shows
  s += rock([[-8, -30], [50, -24], [110, -32], [170, -22], [230, -30], [290, -22], [350, -30], [398, -24], [398, 18], [360, 28], [320, 20], [280, 30], [240, 22], [200, 32], [160, 22], [120, 30], [80, 20], [40, 28], [-8, 20]],
    "#c3a088", "#ad8a72", [[60, 2, 8, "#f3b8c4"], [214, -4, 7, "#e9c7a0"], [330, 4, 8, "#f3b8c4"]], { dense: .9 }).s;
  // the coral wall down the left side, with ledges stepping out
  const WALL = [[-8, 6], [40, 6], [58, 40], [46, 90], [62, 150], [92, 176], [70, 196], [48, 240], [58, 300], [44, 340], [70, 400], [110, 430], [84, 452], [52, 470], [40, 540], [58, 610], [46, 660], [66, 700], [52, 760], [-8, 780]];
  const RW = rock(WALL, "#d6b49a", "#c19e84", [[22, 60, 9, "#f3b8c4"], [30, 210, 8, "#e9c7a0"], [16, 380, 10, "#f3b8c4"], [24, 560, 9, "#e9c7a0"], [20, 700, 8, "#f3b8c4"]], { dense: 1.1 });
  s += RW.s;
  s += seat(RW, 78, 170, 9, (x, y) => staghorn(x, y, .7, "#7fc2e0", "#c3e6f4", "#e6f6fb"));
  s += seat(RW, 104, 428, 9, (x, y) => brain(x, y, .42, "#a8d68a", "#8cbf6c", "#6f9f52"));
  s += seat(RW, 70, 424, 7, (x, y) => softTree(x, y, .5, "#f48aa0", "#d0607a", "#e3d0c0"));
  // the seahorse's sea whip, rising from the ledge for its tail to hold
  { const d = "M92,428 C90,410 80,398 66,394 C58,392 52,388 50,380"; s += limb(d, "#f0a07c", 3.2); for (let t = .15; t < .95; t += .2) { const x = 92 - 42 * t, y = 428 - 48 * t + Math.sin(t * 3) * 3; s += Cc(x, y, 1.6, "#c97850"); } s += Cc(50, 380, 2.4, "#ffd2b8", 1.2); }
  s += seat(RW, 54, 702, 8, (x, y) => fingers(x, y, .5, "#c9a7ea", "#ab86d6", "#f3ecff"));
  // the coral pinnacle on the right
  const PIN = [[398, 300], [370, 306], [352, 330], [360, 360], [344, 400], [356, 450], [340, 500], [358, 560], [348, 610], [398, 640]];
  const RP = rock(PIN, "#d9b9a0", "#c4a088", [[372, 340, 9, "#f3b8c4"], [366, 470, 8, "#e9c7a0"], [376, 590, 9, "#f3b8c4"]]);
  s += RP.s;
  s += seat(RP, 372, 302, 9, (x, y) => brain(x, y, .5, "#e6d27c", "#d1b85a", "#b89a3e"));
  s += seat(RP, 384, 306, 6, (x, y) => tubes(x, y, .4, "#f9a45a", "#e0853a", "#ffe08a"));
  s += bubbles(300, 330, [[0, 0, 3], [-5, 16, 2.2]]);
  // the sand channel at the bottom of the slope: sea grass, a rock for the frogfish, shells, a little coral garden
  const SAND = [[-8, 790], [40, 774], [100, 780], [160, 772], [220, 778], [280, 770], [340, 776], [398, 770], [398, 900], [-8, 900]];
  const SD = sand(SAND, "#f1d89c", "#e2c282", { shells: 1, grass: 1 });
  s += SD.s;
  const FR = rock([[150, 862], [156, 838], [178, 828], [204, 830], [226, 842], [232, 866]], "#d3b49c", "#bd9a82", [[180, 836, 7, "#f3b8c4"]]);
  s += FR.s;
  s += seat(SD, 116, 792, 8, (x, y) => tubes(x, y, .55, "#f39a8b", "#d97a6c", "#ffd9cc"), { sink: 6, upright: 1 });
  s += seat(SD, 258, 790, 9, (x, y) => fingers(x, y, .5, "#f7d27c", "#e2b452", "#fff3d0"), { sink: 6, upright: 1 });
  s += seat(SD, 380, 784, 10, (x, y) => softTree(x, y, .66, "#c9a7ea", "#ab86d6", "#e3d0c0"), { sink: 6, upright: 1 });
  s += star(262, 862, .8, "#f6795c", "#ffd0bc", 18) + scallop(110, 876, .8, CREAM, "#d9c7a6", -8) + cone(60, 868, .8, "#f6d6a8", "#c98a5a", 6);
  // the reef's lower edge, dropping off into the kelp
  s += rock([[-8, 880], [60, 890], [120, 884], [180, 894], [240, 886], [300, 896], [360, 884], [398, 890], [398, 944], [370, 954], [330, 948], [296, 960], [250, 950], [210, 962], [160, 952], [120, 960], [70, 948], [30, 956], [-8, 950]],
    "#c9a58c", "#b38f76", [[80, 920, 9, "#f3b8c4"], [236, 926, 8, "#e9c7a0"], [344, 918, 9, "#f3b8c4"]], { dense: .8 }).s;

  // ===== the upper kelp forest =====
  const [kg, kof] = zoneCount("kelp");
  // the side walls, running on into the old forest's below
  const wall = (x0, sgn) => rock([[x0, 950], [x0 + sgn * 22, 980], [x0 + sgn * 16, 1120], [x0 + sgn * 26, 1240], [x0 + sgn * 18, 1380], [x0 + sgn * 22, 1500], [x0 + sgn * 20, 1560], [x0 + sgn * 15, 1590], [x0, 1600]], "#c9a58c", "#b38f76", null, { dense: 1.2 }).s;
  s += wall(-8, 1) + wall(398, -1);
  // the rocky ledges the kelp grows from, either side, with the open water between them going on down
  const LL = rock([[-8, 1470], [-8, 1424], [20, 1414], [60, 1410], [110, 1416], [150, 1422], [172, 1440], [160, 1462], [110, 1470], [60, 1476]], "#9ea7b4", "#86909e", [[40, 1430, 8, "#b8d6a8"], [120, 1434, 7, "#a9c79a"]]);
  const LR = rock([[398, 1474], [398, 1420], [370, 1412], [330, 1412], [290, 1420], [260, 1432], [250, 1450], [270, 1466], [320, 1474]], "#9ea7b4", "#86909e", [[350, 1428, 8, "#b8d6a8"], [282, 1440, 7, "#a9c79a"]]);
  // the golden-green kelp rising from the ledges (drawn first, so the ledges cover their holdfasts)
  const GK = { c: "#b4ad4a", c2: "#8f8a32", hi: "#d4d07c", wd: 16, len: 52, step: 30 }, GK2 = { c: "#c3a54a", c2: "#a38532", hi: "#dcc274", wd: 16, len: 52, step: 30 };
  // two more golden stalks behind, from the ledges at the back, so it reads as a forest
  s += kelp(104, 1426, 1040, { ph: 5.2, amp: 6, c: "#a9a446", c2: "#8a8530", hi: "#cfca78", wd: 14, len: 44, step: 34 }) + kelp(312, 1426, 1060, { ph: 3.9, amp: 6, c: "#a9a446", c2: "#8a8530", hi: "#cfca78", wd: 14, len: 44, step: 34 });
  s += kelp(30, 1430, 960, Object.assign({ ph: .8 }, GK)) + kelp(150, 1436, 1080, Object.assign({ ph: 2.6, amp: 7 }, GK2)) + kelp(66, 1424, 1000, Object.assign({ ph: 4.1, amp: 7 }, GK));
  s += kelp(366, 1428, 970, Object.assign({ ph: 1.9 }, GK)) + kelp(276, 1440, 1100, Object.assign({ ph: 3.3, amp: 7 }, GK2)) + kelp(330, 1424, 1020, Object.assign({ ph: .2, amp: 8 }, GK2));
  s += LL.s + LR.s;
  [[100, 1414], [300, 1414]].forEach(([x, y]) => { s += limb(`M${x},${y} c-2,-8 -6,-12 -10,-16`, "#7fb88a", 2.2) + limb(`M${x},${y} c0,-10 2,-16 2,-22`, "#8fc896", 2.2) + limb(`M${x},${y} c2,-6 6,-10 10,-12`, "#7fb88a", 2.2); });
  s += seat(LR, 360, 1414, 8, (x, y) => star(x, y - 8, .7, "#f6a35a", "#ffd9b0", -20));
  // drifting bits of kelp, gold and green, kept off the friends
  let bits = ""; for (let i = 0, m = 0; i < 60 && m < 18; i++) { const x = 30 + rnd() * 330, y = 980 + rnd() * 420, a = r1(rnd() * 180), c = i % 2 ? "#a9c47a" : "#c9b25e"; if (!clearOf(x, y, 4)) continue; m++;
    bits += `<path d="M-8,0 C-4,-3.4 4,-3.4 8,0 C4,2.1 -4,2.1 -8,0 Z" transform="translate(${r1(x)} ${r1(y)}) rotate(${a})" fill="${c}" opacity=".75"/>`; }
  s += bits;
  // the window frame down both sides
  s += `<rect x="0" y="-2" width="7" height="${HH + 4}" fill="#5f6f9e"/><rect x="383" y="-2" width="7" height="${HH + 4}" fill="#5f6f9e"/><path d="M7,-2 V${HH + 2} M383,-2 V${HH + 2}" ${S(2.2)}/>`;
  const plates = plate(195, 942, 156, `THE KELP FOREST · ${kg} of ${kof}`, 10, kof > 0 && kg === kof);
  return { s: s + plates };
}

// ======================= the room =======================
function room(o) {
  const list = o.list || [], hold = new Set(o.hold || []);
  const byId = {}; list.forEach((it, i) => { byId[it.id] = { it, i }; });
  const got = (id) => !!(byId[id] && byId[id].it.found);
  const onShow = (id) => got(id) && !hold.has(id);
  const zoneCount = (z) => { const ids = Object.keys(HOMEF).filter((id) => HOMEF[id][0] === z && byId[id]); return [ids.filter(onShow).length, ids.length]; };
  seed = 11; UID = 0; WARN.length = 0;
  let s = `<defs>${defs()}${speck("aqPk1", 97, 131, 9, CREAM, .7, 1.5)}${speck("aqPk2", 151, 113, 7, "#e3f6ff", .9, 1.9)}${speck("aqSn1", 89, 107, 9, "#dfeaf6", .7, 1.6)}${speck("aqSn2", 137, 149, 8, "#c9dcef", 1, 2)}</defs>`;
  // ---------- the water, deeper and darker in flat steps (wavy seams, no gradient) ----------
  const bands = [[0, "#aee0f2"], [520, "#9dd5ec"], [860, "#86c3df"], [1160, "#71afd2"], [1460, "#5690c0"], [1700, "#41729f"], [1940, "#30587f"],
    [2240, "#386ba2"], [2240 + OO * .55, "#326196"],
    [2240 + OO, "#2a4d75"], [2800 + OO, "#24456b"], [3300 + OO, "#1f3c60"], [3560 + OO + EM, "#1a3355"], [4100 + OO + EM, "#162c4b"], [4760 + OO + EM, "#132743"]];
  bands.forEach(([y, c], i) => { if (!i) { s += `<rect x="0" y="0" width="${W}" height="${H0}" fill="${c}"/>`; return; }
    let d = `M0,${y}`; for (let x = 0; x < W; x += 195) d += ` Q${x + 97.5},${y + ((x / 195 + i) % 2 ? 9 : -9)} ${x + 195},${y}`; s += F(`${d} V${H0} H0 Z`, c); });

  // ---------- far away (no outlines) ----------
  // Round 3 (Jaime: "the open water is still quite plain"): the far scenery comes in stepped layers. Each layer is one
  // flat translucent sheet of the deep-water colour (a group opacity, so its pieces never double up where they touch):
  // the further a layer is, the fainter it is, so it sits closer to the water colour. The fish stay in front, in their
  // full colours and the house outline, so the water is always lower in contrast than they are.
  // (Its own little random number run, so the rocks' and sand's textures further down stay exactly as they were.)
  let wq = 4242; const wr = () => { wq = (wq * 16807) % 2147483647; return (wq - 1) / 2147483646; };
  const sheet = (op, c, inner) => `<g opacity="${op}" fill="${c}">${inner}</g>`;
  const SEA = "#2f74a4", ABYSS = "#10294a";
  // a far school: little fish silhouettes (one shape, used), all heading left, in a loose shoal
  const school = (cx, cy, rx, ry, n, k, c, op) => { let t = ""; for (let i = 0, m = 0; i < n * 4 && m < n; i++) { const a = wr() * 6.283, r = Math.sqrt(wr());
    const x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r; m++; t += `<use href="#aqFarFish" transform="translate(${r1(x)} ${r1(y)}) scale(${r1(k * (.85 + wr() * .3) * 100) / 100})"/>`; }
    return `<g fill="${c}" opacity="${op}">${t}</g>`; };
  const JELLIES = [[70, 1620, .95], [352, 1770, .8], [54, 1950, .7], [200, 1676, .55]];
  // the fish boxes, so nothing small and bright lands right on a friend
  const clearOf = (x, y, m) => !Object.keys(HOME).some((id) => { const [bx, by, bw, bh] = boxOf(id, HOME); return x > bx - m && x < bx + bw + m && y > by - m && y < by + bh + m; });

  // ===== the sunlit reef: four reef skylines stepping down into the blue, then the near outcrops at the sides =====
  s += sheet(.15, SEA, farReef(206, 800, SEA, 3, 1.3));
  s += sheet(.2, SEA, farReef(330, 800, SEA, 2, 1.2));
  s += sheet(.25, SEA, farReef(456, 800, SEA, 4, 1.1));
  // far outcrops in the haze behind the reef's open water, either side
  s += sheet(.2, SEA, F(smooth([[-8, 520], [-8, 170], [14, 150], [40, 176], [56, 240], [48, 300], [70, 360], [62, 420], [80, 470], [70, 520]]), SEA)
    + F(smooth([[398, 180], [370, 150], [350, 170], [356, 210], [340, 250], [398, 260]]), SEA));
  // the far reef behind the reef flat, two nearer layers
  s += sheet(.28, SEA, farReef(580, 800, SEA, 0, 1.05)) + sheet(.32, SEA, farReef(650, 800, SEA, 1, 1));
  // two far schools, still, all heading the same way (left)
  s += school(170, 192, 40, 18, 13, 1, SEA, .22) + school(236, 494, 30, 16, 9, .85, SEA, .36);

  // ===== the kelp forest: three layers of far kelp with their leaves, far rocks between them =====
  const farKelp = (list, yb, o) => list.map(([x, yt, ph]) => kelp(x, yb, yt, Object.assign({ back: 1, c: SEA, ph }, o))).join("");
  s += sheet(.12, SEA, F(smooth([[-8, 1490], [-8, 1396], [40, 1380], [96, 1392], [150, 1374], [210, 1388], [262, 1370], [320, 1386], [370, 1372], [398, 1382], [398, 1490]]), SEA)
    + farKelp([[14, 1000, 2.6], [70, 960, .9], [124, 1030, 3.6], [168, 940, 1.9], [222, 990, 5.2], [262, 950, 4.4], [306, 1020, .2], [350, 970, 2.9], [384, 1010, 1.4]], 1400, { amp: 6, len: 24, wd: 6, step: 34, w: 3.2 }));
  s += sheet(.17, SEA, F("M-8,1490 L-8,1430 C20,1404 60,1400 84,1424 C104,1408 132,1412 146,1436 L150,1490 Z M226,1490 C232,1428 262,1404 296,1418 C318,1398 356,1400 372,1424 C384,1414 398,1416 398,1420 L398,1490 Z", SEA)
    + farKelp([[40, 930, 1.1], [98, 1000, 3.3], [188, 960, .5], [244, 1060, 2.4], [292, 940, 4.8], [330, 1010, 1.7]], 1440, { amp: 7, len: 30, wd: 7, step: 40, w: 4 }));
  // far rocky slopes down the kelp forest's sides
  s += sheet(.2, SEA, F(smooth([[-8, 1480], [-8, 1060], [30, 1090], [48, 1170], [40, 1240], [70, 1320], [64, 1400], [96, 1480]]), SEA)
    + F(smooth([[398, 1480], [398, 1100], [366, 1130], [350, 1200], [360, 1270], [330, 1350], [340, 1420], [300, 1480]]), SEA));
  // the nearer back stalks
  [[104, 1480, 950, 0], [140, 1480, 1120, 5.1], [196, 1480, 980, 1.6], [234, 1480, 1010, 3], [276, 1480, 1100, 2.2], [318, 1480, 960, 4.2]].forEach(([x, yb, yt, ph]) => { s += kelp(x, yb, yt, { back: 1, c: "#5f9fbf", amp: 8, ph, len: 32, wd: 7.4, step: 44, w: 4.4 }); });
  // far blue mounds behind the kelp's floor
  s += F("M0,1440 C30,1390 70,1400 80,1440 C100,1420 140,1430 150,1470 L150,1500 L0,1500 Z", "#62a0c9");
  s += F("M250,1480 C262,1424 300,1414 322,1440 C340,1418 380,1424 390,1450 L390,1500 L250,1500 Z", "#62a0c9");
  // a far school slipping between the stalks
  s += school(310, 1112, 28, 14, 8, .85, SEA, .3);

  // ===== the deep: far rock ranges with arches, stepping darker downwards, sea-pens on the ridges =====
  // a range: a bumpy skyline down to the floor, with arch windows cut through it (even-odd)
  const range = (sky, holes) => `<path fill-rule="evenodd" d="${smooth(sky)} ${holes.map(([a, c, t, bt]) => `M${a},${bt} C${r1(a + (c - a) * .08)},${t} ${r1(c - (c - a) * .2)},${r1(t - 6)} ${c},${bt} Z`).join(" ")}"/>`;
  const farPen = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M-1.2,0 C-1.6,-6 -1.6,-10 -2.4,-13 L-7,-21 L-3,-21 L-8.6,-29 L-3.6,-29 L-8.4,-37 L-3.4,-37 L-6,-44 L0,-50 L6,-44 L3.4,-37 L8.4,-37 L3.6,-29 L8.6,-29 L3,-21 L7,-21 L2.4,-13 C1.6,-10 1.6,-6 1.2,0 Z"/>`;
  const PENS1 = [[34, 1676, .8], [150, 1694, .7], [214, 1690, .9], [360, 1668, .75]], PENS2 = [[62, 1846, 1], [120, 1868, .8], [318, 1846, 1.05], [372, 1838, .8]];
  s += sheet(.2, ABYSS, range([[-8, 2170], [-8, 1660], [24, 1646], [60, 1650], [104, 1634], [140, 1662], [170, 1694], [210, 1682], [244, 1676], [286, 1652], [330, 1660], [370, 1648], [398, 1654], [398, 2170]],
    [[62, 146, 1694, 1766], [246, 318, 1704, 1770]]) + PENS1.map(([x, y, k]) => farPen(x, y, k)).join(""));
  s += sheet(.26, ABYSS, range([[-8, 2170], [-8, 1830], [30, 1818], [70, 1840], [104, 1856], [140, 1876], [180, 1866], [220, 1880], [262, 1862], [300, 1840], [340, 1826], [376, 1830], [398, 1822], [398, 2170]],
    [[6, 74, 1874, 1926], [172, 270, 1920, 1990], [322, 384, 1862, 1906]]) + PENS2.map(([x, y, k]) => farPen(x, y, k)).join(""));
  // each far sea-pen has a little living light at its tip (flat rings)
  PENS1.concat(PENS2).forEach(([x, y, k], i) => { s += `<use href="#aqBio" color="${["#9ff3e6", "#ffd6ec", "#c9f0ff"][i % 3]}" transform="translate(${x} ${r1(y - 44 * k)}) scale(.8)"/>`; });
  // the deep's far ridges and spires, two layers
  s += F(smooth([[-8, 2170], [-8, 1990], [20, 1960], [40, 2010], [66, 1990], [96, 2040], [130, 2030], [170, 2070], [220, 2060], [270, 2080], [320, 2050], [350, 1990], [372, 1960], [398, 1980], [398, 2170]]), mix("#30587f", "#4d7aa6", .35));
  s += F(smooth([[-8, 2170], [-8, 2080], [30, 2060], [70, 2090], [110, 2080], [150, 2110], [200, 2100], [250, 2116], [300, 2096], [340, 2070], [370, 2084], [398, 2060], [398, 2170]]), mix("#30587f", "#4d7aa6", .18));
  // the deep's far cliffs, dropping away down both sides behind the walls
  s += F(smooth([[-8, 1520], [60, 1540], [110, 1580], [90, 1620], [130, 1660], [-8, 1680]]), mix("#5690c0", "#24466b", .45)) + F(smooth([[398, 1520], [330, 1546], [290, 1590], [320, 1630], [270, 1670], [398, 1690]]), mix("#5690c0", "#24466b", .45));
  [[160, 1600], [172, 1594], [168, 1610], [184, 1604], [180, 1618], [196, 1610], [230, 1596], [242, 1604]].forEach(([x, y]) => { s += halo(x, y, 2, "#c9f6ff", 2, .2) + Cc(x, y, 1.3, "#e6fbff"); });
  s += F(smooth([[-8, 1560], [30, 1580], [44, 1640], [36, 1700], [58, 1760], [50, 1830], [64, 1890], [40, 1920], [-8, 1930]]), mix("#41729f", "#30587f", .55));
  s += F(smooth([[398, 1600], [360, 1630], [350, 1700], [366, 1760], [344, 1820], [352, 1880], [372, 1916], [398, 1924]]), mix("#41729f", "#30587f", .55));
  s += F(smooth([[-8, 1700], [20, 1730], [26, 1800], [16, 1860], [-8, 1880]]), mix("#41729f", "#30587f", .85));
  s += F(smooth([[398, 1760], [372, 1790], [368, 1850], [380, 1900], [398, 1910]]), mix("#41729f", "#30587f", .85));

  // ---------- light: shafts from the surface (flat, translucent), ripples of light under the surface ----------
  s += F("M60,40 H122 L30,760 H-60 Z", "#effaff", .36) + F("M196,40 H216 L178,820 H140 Z", "#effaff", .3) + F("M292,40 H360 L350,700 H238 Z", "#effaff", .34);
  s += F("M136,40 H146 L118,600 H100 Z", "#effaff", .28) + F("M238,40 H270 L262,640 H206 Z", "#effaff", .22) + F("M362,40 H382 L398,520 L398,560 H370 Z", "#effaff", .3);
  // in the kelp: softer, broken by the canopy
  s += F("M150,860 H184 L120,1340 H78 Z", "#e6f6ff", .22) + F("M262,860 H296 L306,1290 H260 Z", "#e6f6ff", .2) + F("M206,860 H222 L214,1160 H190 Z", "#e6f6ff", .16) + F("M330,860 H350 L378,1120 H350 Z", "#e6f6ff", .14);
  // a faint last shaft reaching into the top of the deep
  s += F("M176,1520 H200 L214,1700 H178 Z", "#cfe8ff", .08);
  let caus = ""; for (let i = 0; i < 26; i++) { const x = 10 + rnd() * 360, y = 54 + rnd() * 120, w = 8 + rnd() * 14; caus += `M${r1(x)},${r1(y)} q${r1(w / 4)},-3 ${r1(w / 2)},0 t${r1(w / 2)},0 `; }
  s += L(caus, "#f4fcff", 1.8, .6);
  // the caustic net: rings of rippled light just under the surface, fainter as they go down (a pattern: two rectangles)
  // (kept clear of the betta's corner, so it never swims on a busy net)
  s += `<g fill="url(#aqCaus)" opacity=".26"><rect x="0" y="40" width="${W}" height="20"/><rect x="190" y="60" width="200" height="120"/><rect x="0" y="60" width="20" height="120"/><rect x="0" y="180" width="${W}" height="30"/></g><rect x="0" y="210" width="${W}" height="170" fill="url(#aqCaus)" opacity=".12" transform="translate(37 0)"/>`;
  // drifting bubbles in the open water
  s += bubbles(160, 236, [[0, 0, 2.6], [5, 12, 1.8], [1, 24, 1.3]]) + bubbles(350, 140, [[0, 0, 2.4], [-4, 14, 1.7]]) + bubbles(44, 230, [[0, 0, 2.2], [4, 11, 1.5]])
    + bubbles(258, 420, [[0, 0, 2.4], [-3, 12, 1.6], [2, 22, 1.2]]) + bubbles(120, 1000, [[0, 0, 2.4], [4, 12, 1.7]]) + bubbles(206, 1300, [[0, 0, 2.2], [-3, 11, 1.5]]);

  let bits = ""; for (let i = 0; i < 16; i++) { const x = 30 + rnd() * 330, y = 960 + rnd() * 460, a = r1(rnd() * 180); bits += `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="6" ry="2.3" transform="rotate(${a} ${r1(x)} ${r1(y)})" fill="#b8a85a" opacity=".7"/>`; }
  // more drifting bits of kelp: little torn blades, gold and green
  for (let i = 0; i < 16; i++) { const x = 30 + wr() * 330, y = 940 + wr() * 480, a = r1(wr() * 180), c = i % 2 ? "#9cc47e" : "#c9b25e"; if (!clearOf(x, y, 4)) continue;
    bits += `<path d="M-8,0 C-4,-3.4 4,-3.4 8,0 C4,2.1 -4,2.1 -8,0 Z" transform="translate(${r1(x)} ${r1(y)}) rotate(${a})" fill="${c}" opacity=".75"/>`; }
  s += bits;
  // ---------- drifting specks: plankton in the light, marine snow in the deep ----------
  s += `<rect x="0" y="44" width="${W}" height="1440" fill="url(#aqPk1)" opacity=".6"/><rect x="0" y="44" width="${W}" height="1440" fill="url(#aqPk2)" opacity=".45"/>`;
  s += `<rect x="0" y="1480" width="${W}" height="700" fill="url(#aqSn1)" opacity=".7"/><rect x="0" y="1480" width="${W}" height="700" fill="url(#aqSn2)" opacity=".5"/>`;
  let snow = ""; for (let i = 0; i < 70; i++) { const y = 1480 + rnd() * 760, x = 12 + rnd() * 366; snow += Cc(x, y, .9 + rnd() * .9, "#dfeaf6"); }
  s += `<g opacity=".6">${snow}</g>`;
  // faint lights far off in the dark: little living sparks, each in its flat rings
  [[40, 1600, "#9ff3e6"], [130, 1740, "#ffd6ec"], [356, 1700, "#9fe3ff"], [250, 1790, "#c9f0ff"], [30, 1880, "#ffe9b0"], [370, 1990, "#9ff3e6"], [150, 2040, "#ffd6ec"], [96, 1650, "#c9f0ff"], [318, 1590, "#ffe9b0"], [210, 2070, "#9fe3ff"], [60, 2100, "#9ff3e6"]].forEach(([x, y, c], i) => {
    s += halo(x, y, 2.6 + (i % 3), c, 3, .1) + Cc(x, y, 1.3 + (i % 2) * .5, c); });
  // and a scatter more, small, kept off the friends
  for (let i = 0, m = 0; i < 80 && m < 22; i++) { const x = 16 + wr() * 358, y = 1570 + wr() * 540, c = ["#9ff3e6", "#ffd6ec", "#c9f0ff", "#ffe9b0"][i % 4]; if (!clearOf(x, y, 8) || JELLIES.some(([jx, jy, jk]) => Math.hypot(x - jx, y - jy + 10 * jk) < 46 * jk)) continue; m++;
    s += `<use href="#aqBio" color="${c}" transform="translate(${r1(x)} ${r1(y)}) scale(${r1((.45 + wr() * .45) * 100) / 100})"/>`; }

  // ---------- 0. the top of the tank: the wood rail, the air gap, the surface ----------
  s += `<rect x="0" y="0" width="${W}" height="22" fill="#e9f6fb"/>`;
  let surf = "M0,40"; for (let x = 0; x < W; x += 24) surf += " q12,-8 24,0"; s += F(`${surf} V0 H0 Z`, "#d6f0f9") + L(surf, CREAM, 2.2, .9);
  s += `<rect x="0" y="0" width="${W}" height="9" fill="${WOOD}"/><path d="M0,4.5 H${W}" stroke="${BRASS}" stroke-width="1.8"/><path d="M0,9 H${W}" ${S(2)}/>`;
  const [rg, rof] = zoneCount("reef"); let plates = plate(195, 52, 168, `THE SUNLIT REEF · ${rg} of ${rof}`, 10, rg === rof);

  // ---------- 1. the sunlit reef ----------
  // every coral, urchin, anemone and shell sits on a ledge top (seat: a foot that follows the edge, nothing hanging)
  const RR = rock(REEF_R, "#d9b9a0", "#c4a088", [[262, 326, 9, "#f3b8c4"], [356, 296, 8, "#f3b8c4"], [366, 430, 8, "#f3b8c4"], [372, 520, 7, "#e9c7a0"], [356, 600, 8, "#f3b8c4"], [350, 700, 9, "#f3b8c4"]]);
  s += RR.s;
  // the right outcrop: the top shelf
  s += seat(RR, 254, 300, 9, (x, y) => staghorn(x, y, .9, "#f39a8b", "#ffc8bc", "#ffe1d8"));
  s += seat(RR, 286, 290, 8, (x, y) => softTree(x, y, .78, "#ffcf6e", "#f4b146", "#c9a17a"));
  s += seat(RR, 352, 266, 6, (x, y) => seaFan(x, y, .7, "#f6a35a", "#d87a2c"));
  s += seat(RR, 316, 278, 7, (x, y) => tableCoral(x, y, .86, "#b9a3dc", "#d7c8ef", "#9a82c4"));
  s += seat(RR, 364, 262, 9, (x, y) => urchin(x, y, .66, "#5a3f78", "#8a6aa8"));
  // the middle shelf
  s += seat(RR, 300, 452, 15, (x, y) => tubes(x, y, .6, "#f9a45a", "#e0853a", "#ffe08a"));
  s += seat(RR, 324, 444, 7, (x, y) => star(x, y - 8, .62, "#f6795c", "#ffd0bc", 14));
  // the lower shelf (the Starfish's rock): tubes and finger coral either side of her
  s += seat(RR, 250, 570, 13, (x, y) => tubes(x, y, .52, "#f9a45a", "#e0853a", "#ffe08a"));
  s += seat(RR, 320, 552, 10, (x, y) => fingers(x, y, .46, "#c9a7ea", "#ab86d6", "#f3ecff"));
  s += bubbles(212, 250, [[0, 0, 3.4], [6, 18, 2.4], [2, 34, 1.8]]);
  // the left ledge: the clownfish's anemone, the hermit crab's spot, a fan, a little brain coral, finger coral
  const RL = rock(REEF_L, "#d3b49c", "#bd9a82", [[54, 432, 10, "#f3b8c4"], [150, 448, 8, "#e9c7a0"], [20, 470, 8, "#f3b8c4"], [36, 520, 9, "#e9c7a0"], [20, 620, 10, "#f3b8c4"], [40, 700, 8, "#e9c7a0"]]);
  s += RL.s;
  s += seat(RL, 20, 398, 6, (x, y) => seaFan(x, y, .95, "#c48ad6", "#9a5fb2"));
  s += seat(RL, 130, 410, 26, (x, y) => anemone(x, y, 1.1, "#c98ad8", "#a96cbd", "#ffe3f2", "#8a5aa6"));
  s += seat(RL, 168, 416, 13, (x, y) => fingers(x, y, .6, "#9fd6b0", "#7cbf92", "#e9fff0"));
  // the left ledge's lower shelf
  s += seat(RL, 74, 580, 9, (x, y) => urchin(x, y, .7, "#5a3f78", "#8a6aa8"));
  s += seat(RL, 96, 586, 6, (x, y) => softTree(x, y, .5, "#f48aa0", "#d0607a", "#e3d0c0"));
  s += seat(RL, 118, 592, 15, (x, y) => brain(x, y, .44, "#e6d27c", "#d1b85a", "#b89a3e"));
  s += bubbles(214, 530, [[0, 0, 3], [-5, 16, 2.2]]);
  // the reef flat: the coral garden, full width (the showpiece), then the reef's edge dropping off into the kelp
  s += rock(REEF_EDGE, "#c9a58c", "#b38f76", [[80, 850, 9, "#f3b8c4"], [230, 860, 8, "#e9c7a0"], [340, 852, 9, "#f3b8c4"]], { dense: .8 }).s;
  const SD = sand(REEF_SAND, "#f1d89c", "#e2c282", { shells: 1, grass: 1 });
  s += SD.s;
  const RB = rock(REEF_BACK, "#d3b49c", "#bd9a82", [[40, 712, 8, "#f3b8c4"]]);
  s += RB.s;
  s += seat(RB, 46, 694, 9, (x, y) => staghorn(x, y, .88, "#7fc2e0", "#c3e6f4", "#e6f6fb"));
  // along the back of the sand (the foot a little into the sand, so it stands on the floor)
  s += seat(SD, 118, 732, 6, (x, y) => seaFan(x, y, 1.15, "#f48aa0", "#d0607a"), { sink: 5, upright: 1 });
  s += seat(SD, 170, 740, 10, (x, y) => softTree(x, y, 1, "#c9a7ea", "#ab86d6", "#e3d0c0"), { sink: 5, upright: 1 });
  s += seat(SD, 232, 734, 31, (x, y) => brain(x, y, .94, "#a8d68a", "#8cbf6c", "#6f9f52"), { sink: 6, upright: 1 });
  s += seat(SD, 300, 734, 8, (x, y) => tableCoral(x, y, .85, "#f6c86a", "#fde3a4", "#d9a43c"), { sink: 6, upright: 1 });
  s += seat(SD, 344, 734, 22, (x, y) => tubes(x, y, .88, "#f39a8b", "#d97a6c", "#ffd9cc"), { sink: 7, upright: 1 });
  s += seat(SD, 372, 730, 12, (x, y) => fingers(x, y, .55, "#f7d27c", "#e2b452", "#fff3d0"), { sink: 6, upright: 1 });
  // on the sand itself (the floor, seen from the front)
  s += giantClam(268, 782, 1.05);
  s += anemone(70, 776, .8, "#ffb07a", "#ee8f5a", "#fff0d8", "#e8826f");
  s += star(140, 788, 1.05, "#c06ad0", "#f0c8f6", -12) + star(354, 796, .8, "#f6795c", "#ffd0bc", 20);
  s += scallop(234, 816, .9, CREAM, "#d9c7a6", 8) + cone(112, 820, .9, "#f6d6a8", "#c98a5a", -6) + cone(326, 790, .8, "#ffe1e6", "#e8a0b0", 10);

  // ---------- 2. the kelp forest ----------
  // (the kelp's plate is drawn at the top of its upper forest, in the reefkelp splice)
  const sideWall = (y0, y1, c, c2, o) => rock([[-8, y0], [14, y0 + 20], [10, (y0 + y1) / 2 - 40], [18, (y0 + y1) / 2], [12, (y0 + y1) / 2 + 60], [20, y1 - 10], [-8, y1]], c, c2, null, o).s + rock([[398, y0], [376, y0 + 30], [382, (y0 + y1) / 2 - 20], [372, (y0 + y1) / 2 + 40], [380, y1 - 30], [370, y1], [398, y1]], c, c2, null, o).s;
  s += sideWall(870, 1476, "#c9a58c", "#b38f76", { dense: 1.2 });
  s += kelp(226, 1470, 1290, { ph: 2.8, c: "#8fae8a", c2: "#6f9270", hi: "#b4cfae", amp: 6, len: 26, wd: 6 }) + kelp(300, 1470, 1290, { ph: 1.1, c: "#8fae8a", c2: "#6f9270", hi: "#b4cfae", amp: 6, len: 26, wd: 6 });
  [[120, 1468], [214, 1474], [318, 1470]].forEach(([x, y]) => { s += limb(`M${x},${y} c-2,-8 -6,-12 -10,-16`, "#7fb88a", 2.2) + limb(`M${x},${y} c0,-10 2,-16 2,-22`, "#8fc896", 2.2) + limb(`M${x},${y} c2,-6 6,-10 10,-12`, "#7fb88a", 2.2); });
  s += kelp(24, 1470, 930, { ph: .4 }) + kelp(62, 1480, 1010, { ph: 2.2, c: "#b49a3e", c2: "#937a28", hi: "#d2b968", amp: 7 });
  s += kelp(342, 1470, 940, { ph: 1.2 }) + kelp(374, 1480, 1060, { ph: 3.4, c: "#b49a3e", c2: "#937a28", hi: "#d2b968", amp: 7 });
  // the rocky floor of the forest
  const KF = rock(KELP_FLOOR, "#8e97a6", "#78818f", [[90, 1500, 9, "#b8d6a8"], [250, 1506, 8, "#a9c79a"], [360, 1498, 8, "#b8d6a8"]]);
  s += KF.s;
  s += rock([[-8, 1484], [-4, 1436], [30, 1420], [66, 1430], [92, 1452], [110, 1484]], "#9ea7b4", "#86909e", [[40, 1446, 8, "#b8d6a8"]]).s;
  s += rock([[286, 1484], [300, 1440], [336, 1424], [370, 1428], [398, 1446], [398, 1484]], "#9ea7b4", "#86909e", [[340, 1446, 8, "#b8d6a8"]]).s;
  const KS = rock([[150, 1486], [160, 1462], [190, 1452], [214, 1460], [226, 1486]], "#aab2be", "#8f98a6", null, { plain: 1 });
  s += KS.s;
  s += seat(KF, 128, 1470, 9, (x, y) => urchin(x, y, .8, "#4c3a6a", "#7a5f98"), { sink: 4 }) + seat(KS, 186, 1454, 8, (x, y) => star(x, y - 9, .8, "#f6a35a", "#ffd9b0", 30));

  // ---------- 3. the deep ----------
  const [dg, dof] = zoneCount("deep"); plates += plate(195, 1544, 132, `THE DEEP · ${dg} of ${dof}`, 10, dg === dof);
  s += sideWall(1510, 2170, "#7f8898", "#6c7585", { dense: 1.1 });
  // pale sea whips on the dark floor, each tipped with a little light
  const whip = (x, y, h, lean) => { const d = `M${x},${y} C${x + lean * .3},${y - h * .4} ${x + lean * .7},${y - h * .7} ${x + lean},${y - h}`, br = `M${r1(x + lean * .35)},${r1(y - h * .45)} q-12,-10 -16,-30 M${r1(x + lean * .6)},${r1(y - h * .7)} q14,-8 18,-26`;
    let nodes = ""; for (let t = .12; t < 1; t += .14) nodes += Cc(x + lean * t * t * .9 + lean * t * .1, y - h * t, 2, "#3a2a3a");
    return halo(x + lean, y - h, 6, "#ffe9f2", 2, .14) + limb(d, "#f3ece0", 3.4) + limb(br, "#f3ece0", 2.4) + nodes + Cc(x + lean, y - h, 2.4, "#ffd2e2", 1.2); };
  const seaPen = (x, y, k, c, c2) => G(`translate(${x} ${y}) scale(${k})`, `${halo(0, -26, 10, "#d6fff4", 2, .14)}${limb("M0,0 V-14", "#e8d8c0", 2.6)}${P("M0,-12 C-12,-16 -14,-34 -6,-44 C-4,-48 4,-48 6,-44 C14,-34 12,-16 0,-12 Z", c, 1.8 / k)}${L("M0,-14 V-44 M0,-18 L-8,-22 M0,-24 L-9,-29 M0,-30 L-8,-35 M0,-36 L-6,-40 M0,-18 L8,-22 M0,-24 L9,-29 M0,-30 L8,-35 M0,-36 L6,-40", c2, 1.4)}`);
  const DB = sand(DEEP_BACK, "#8f9fb3", "#7f8fa4", { dark: 1 });
  s += whip(34, 2174, 150, 18) + whip(378, 2170, 110, -6);
  s += DB.s;
  s += seat(DB, 140, 2150, 4, (x, y) => whip(x, y, 90, -10), { sink: 8, upright: 1 });
  s += ship();
  const DF = sand(DEEP_FRONT, "#7e8ea3", "#6f7f94", { dark: 1, shells: 1 });
  s += DF.s;
  s += seaPen(20, 2192, .8, "#f6a5c0", "#d77898") + seaPen(372, 2194, .9, "#a6e3cf", "#6fbea4") + seaPen(166, 2198, .65, "#ffd27a", "#d9a43c");
  s += G("translate(236 2206)", crab());
  s += scallop(190, 2202, .8, "#c7cbd6", "#9aa2b2", -6) + cone(340, 2202, .8, "#d6c8b6", "#a8957e", 4);

  // ---------- 4-6. under the shelf: the twilight zone, the midnight zone and the trench ----------
  const dw = deepWing({ zoneCount, sideWall, sheet, school });
  s += dw.s; plates += dw.plates;

  // ---------- the bottom: the tank's sill; the window frame down both sides ----------
  s += `<rect x="0" y="${SILL}" width="${W}" height="${H0 - SILL}" fill="${WOOD}"/><path d="M0,${SILL} H${W}" ${S(2.6)}/><path d="M0,${SILL + 8} H${W}" stroke="${BRASS}" stroke-width="1.8"/>`
    + L(`M0,${SILL + 24} C60,${SILL + 21} 120,${SILL + 27} 190,${SILL + 23} S320,${SILL + 20} 390,${SILL + 24} M96,${SILL + 12} V${H0} M248,${SILL + 12} V${H0} M20,${SILL + 36} q30,-3 60,0 M150,${SILL + 32} q40,-3 80,0 M280,${SILL + 38} q36,-3 72,0`, "#6e4630", 1.6, .8);
  s += `<rect x="0" y="9" width="7" height="${SILL - 9}" fill="#5f6f9e"/><rect x="383" y="9" width="7" height="${SILL - 9}" fill="#5f6f9e"/><path d="M7,9 V${SILL} M383,9 V${SILL}" ${S(2.2)}/>`;
  // the betta's bubble raft, once it is home
  if (onShow("betta")) s += `<g fill="#eaf7fc" stroke="${CREAM}" stroke-width="1.6"><circle cx="78" cy="44" r="4.4"/><circle cx="86" cy="42" r="5"/><circle cx="95" cy="44" r="4.2"/><circle cx="103" cy="43" r="3.4"/><circle cx="82" cy="49" r="3"/><circle cx="91" cy="49.5" r="3.6"/><circle cx="99" cy="49" r="2.8"/><circle cx="71" cy="45" r="2.6"/></g>`;

  // ---------- over it: the playthings, then the sea friends ----------
  let over = toys().map((t) => { const [x0, y0, x1, y1] = t.box;
    return `<button type="button" class="aq-toy" data-aq="${t.name}" ${t.extra} aria-label="${esc(t.label)}" style="${place(x0, Y(y0), x1 - x0, y1 - y0)}"><svg viewBox="${x0} ${y0} ${r1(x1 - x0)} ${r1(y1 - y0)}" aria-hidden="true" focusable="false">${t.inner}</svg></button>`; }).join("");
  // a few streams of bubbles rising (the stylesheet moves them; each is its own little layer)
  over += [[214, 250, 0], [214, 530, 3], [250, 1420, 1.5], [52, 1250, 5], [330, 1660, 2.5]].map(([x, y, d]) => `<i class="aq-bub" aria-hidden="true" style="left:${pct(x - 6, W)};top:${pct(Y(y) - 60, H)};width:${pct(12, W)};height:${pct(70, H)};animation-delay:${-d}s"><svg viewBox="-6 -60 12 70"><g fill="none" stroke="${CREAM}" stroke-width="1.6"><circle cx="0" cy="0" r="3"/><circle cx="2" cy="-22" r="2.4"/><circle cx="-1" cy="-42" r="1.8"/></g></svg></i>`).join("");
  Object.keys(HOMEF).forEach((id) => {
    const b = byId[id]; if (!b) return;   // a secret friend not found yet: its spot stays empty
    const [zone, , , , fr] = HOMEF[id], deep = zone, [x, y, w, h] = boxOf(id), it = b.it, wait = hold.has(id);
    // waiting to swim in: its outline waits at home (a secret one's spot stays empty), and the friend comes in later
    if (wait && SECRET.indexOf(id) < 0) over += `<span class="aq-ghost" data-for="${id}" aria-hidden="true" style="${place(x, y, w, h)}"><span class="aq-art${fr ? " aq-r" : ""}">${fishSvg(id, true, deep)}</span></span>`;
    over += `<button type="button" class="aq-fish${it.found ? "" : " locked"}${wait ? " aq-wait" : ""}" data-i="${b.i}" data-id="${id}" data-face="${fr ? 1 : -1}" aria-label="${esc(it.found ? it.name : "Not found yet")}" style="${place(x, y, w, h)}">`
      + `<span class="aq-mv"><span class="aq-bob"><span class="aq-art${fr ? " aq-r" : ""}">${fishSvg(id, !it.found, deep)}</span></span></span>${it.found ? "" : `<span class="mu-q" aria-hidden="true">?</span>`}</button>`;
  });
  // ---------- the old scene in slices, each moved down past the splices above it, and each splice's own drawing ----------
  const cuts = SPLICES.map((q) => q.at).sort((a, b) => a - b);
  let out = `<clipPath id="aqSl0"><rect x="-20" y="-20" width="${W + 40}" height="${cuts[0] + 20}"/></clipPath><g clip-path="url(#aqSl0)"><g id="aqOld">${s}${plates}</g></g>`;
  cuts.forEach((at, i) => { const next = i + 1 < cuts.length ? cuts[i + 1] : H0 + 20, dy = Y(at) - at;
    out += `<clipPath id="aqSl${i + 1}"><rect x="-20" y="${at + dy}" width="${W + 40}" height="${next - at}"/></clipPath><g clip-path="url(#aqSl${i + 1})"><use href="#aqOld" transform="translate(0 ${dy})"/></g>`; });
  SPLICES.forEach((sp) => { const t0 = spTop(sp), r = sp.draw({ t0, h: sp.h, zoneCount, sheet, school, byId, onShow });
    out += `<g transform="translate(0 ${t0})">${r.s}</g>${r.plates || ""}`; });
  return { svg: `<svg class="mu-bg" viewBox="0 0 ${W} ${H}" font-family='${FONT}' aria-hidden="true">${out}</svg>`, over, H, W, sections: SECF };
}
// where the welcome sits when nothing is found yet (scene units: open water at the top of the reef)
const WELCOME = { x: 140, y: 86, w: 236 };
// everything handed out is in new units (old ones through Y): the homes, the plates and chips, the playthings, the vents
const TOYSF = TOYS.map(([n, x, y, k]) => [n, x, Y(y), k]), VENTSF = VENTS.map(([x, y, k]) => [x, Y(y), k]), TIPF = [TIP[0], Y(TIP[1])];
window.MUSEUM_AQUA = { room, W, H, D0: Y(D0), SILL: Y(SILL), SEC: SECF, HOME: HOMEF, DEEP_HOME: DEEPF, ZONES: ZONESF, SECRET, ZONE_OF, TOYS: TOYSF, TIP: TIPF, WELCOME, LANTERN_LIGHTS, VENTS: VENTSF, boxOf, Y, SPLICES, _warn: WARN };
})();
