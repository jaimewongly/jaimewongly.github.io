/* Cozy Arcade Museum: the aquarium's specimens.
 * The thirteen sea friends of Two by Two, redrawn for the museum as side-on specimens (Jaime, 2026-12-24: "beautiful
 * specimen redraws", then "the beetles are just a cut above": so, like the beetles, a bold outline, ribbed fins with
 * scalloped edges, tidy rows of scales, strong flat markings and the cast's own eyes). The game's fish are untouched.
 * House style: flat fills, one warm-brown outline (#7a4e32), pink cheeks (#ffb0c0); no gradients, gloss or glow.
 * Every drawing sits in a 120 x 90 box (shown with a small margin: viewBox -4 -3 128 96), nose to the left.
 * Ids are unique per call.
 * Exposes window.MUSEUM_FISH = { draw(id, opts), inner(id), ids, kit }. */
(function () {
  "use strict";
  const INK = "#7a4e32", CH = "#ffb0c0", CREAM = "#fffdf8", SW = 3;
  let uid = 0;
  const n = (v) => +(+v).toFixed(1);
  const P = (d, fill, w = SW) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const D = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
  const Ln = (d, col = INK, w = 1.6) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const C = (x, y, r, fill) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${fill}"/>`;
  // the cast's eye: a tall dark oval with one small light
  const eye = (x, y, k = 1) => `<ellipse cx="${x}" cy="${y}" rx="${n(2.5 * k)}" ry="${n(3.7 * k)}" fill="${INK}"/>${C(x + .9 * k, y - 1.5 * k, n(.9 * k), CREAM)}`;
  const cheek = (x, y, rx = 3.8) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${n(rx * .6)}" fill="${CH}"/>`;
  const smile = (x, y, w = 5) => Ln(`M${x - w / 2},${y} Q${x},${n(y + w * .62)} ${x + w / 2},${y}`, INK, 2);
  const clip = (d, inner) => { const id = "mfc" + (++uid); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
  const spark = (x, y, r, fill = CREAM) => { const k = r * .26; return D(`M${x},${y - r} Q${x + k},${y - k} ${x + r},${y} Q${x + k},${y + k} ${x},${y + r} Q${x - k},${y + k} ${x - r},${y} Q${x - k},${y - k} ${x},${y - r}Z`, fill); };
  // tidy rows of scales (little arcs, every other row shifted), to be clipped inside a body
  const scales = (x0, x1, y0, y1, col, r = 3.6) => {
    let d = "", row = 0;
    for (let y = y0; y <= y1; y += r * 1.45, row++) for (let x = x0 + (row % 2 ? r : 0); x <= x1; x += r * 2) d += `M${n(x - r)},${n(y)} a${r},${r} 0 0 0 ${r * 2},0 `;
    return Ln(d, col, 1.4);
  };
  // a body: filled, something clipped inside it, then its outline again on top
  const body = (d, fill, inside = "") => `${P(d, fill)}${inside ? clip(d, inside) : ""}<path d="${d}" fill="none" stroke="${INK}" stroke-width="${SW}" stroke-linejoin="round"/>`;
  // a ribbed fin: from the base b1..b2 out to the tips, the edge dipping a little between each pair of ribs.
  // o.tail: it is the tail (the aquarium wags it gently).
  // o.band: a second colour for the half nearest the body. o.edge: a dark margin just inside the rim. o.k: stretch.
  function fan(b1, b2, tips, fill, rib, o = {}) {
    const bx = (b1[0] + b2[0]) / 2, by = (b1[1] + b2[1]) / 2, k = o.k || 1, dip = o.dip == null ? .15 : o.dip;
    const T = tips.map((t) => [bx + (t[0] - bx) * k, by + (t[1] - by) * k]);
    const edge = (s) => {
      const pt = (t) => [n(bx + (t[0] - bx) * s), n(by + (t[1] - by) * s)];
      let d = `L${pt(T[0])}`;
      for (let i = 1; i < T.length; i++) { const a = pt(T[i - 1]), b = pt(T[i]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; d += ` Q${n(m[0] + (bx - m[0]) * dip)},${n(m[1] + (by - m[1]) * dip)} ${b}`; }
      return d;
    };
    const full = `M${b1} ${edge(1)} L${b2}Z`;
    let ribs = "";
    T.forEach((t, i) => { const u = T.length > 1 ? i / (T.length - 1) : .5, sx = b1[0] + (b2[0] - b1[0]) * u, sy = b1[1] + (b2[1] - b1[1]) * u; ribs += `M${n(sx)},${n(sy)} L${n(sx + (t[0] - sx) * .84)},${n(sy + (t[1] - sy) * .84)} `; });
    const out = `${P(full, fill)}${o.band ? D(`M${b1} ${edge(.58)} L${b2}Z`, o.band) : ""}${o.edge ? Ln(`M${edge(.86).slice(1)}`, o.edge, 2.6) : ""}${Ln(ribs, rib, 1.5)}<path d="${full}" fill="none" stroke="${INK}" stroke-width="${SW}" stroke-linejoin="round"/>`;
    return o.tail ? `<g class="mf-tail" style="transform-origin:${n(bx)}px ${n(by)}px">${out}</g>` : out;
  }
  // the side fin: a soft leaf shape with two ribs, its root at x,y
  const pec = (x, y, fill, rib, k = 1) => `<g transform="translate(${x} ${y}) scale(${n(k)})">${P("M0,0 C9,-6 17,1 14,9 C10,15 1,12 0,0Z", fill, 2.6 / k)}${Ln("M3,2.500 L11,8 M2,5.500 L8,10.500", rib, 1.4 / k)}</g>`.replace(/(\d\.\d)00/g, "$1");
  const gill = (x, y0, y1, col) => Ln(`M${x},${y0} C${x + 5},${n(y0 + (y1 - y0) * .3)} ${x + 5},${n(y0 + (y1 - y0) * .7)} ${x - 1},${y1}`, col, 1.8);

  const ART = {
    starfish() {
      const cx = 60, cy = 47, pt = (ang, rad) => `${n(cx + Math.cos(ang) * rad)},${n(cy + Math.sin(ang) * rad)}`;
      const star = (R, r, w) => { let d = ""; for (let i = 0; i < 5; i++) { const a = (-90 + i * 72) * Math.PI / 180; if (!i) d += `M${pt(a - Math.PI / 5, r)}`; d += ` C${pt(a - w, R)} ${pt(a + w, R)} ${pt(a + Math.PI / 5, r)}`; } return d + "Z"; };
      let dots = "", ridge = "";
      for (let i = 0; i < 5; i++) {
        const a = (-90 + i * 72) * Math.PI / 180;
        ridge += `M${pt(a, 11)} L${pt(a, 31)} `;
        [[15, 2.1], [21.5, 1.8], [27.5, 1.5], [32.5, 1.1]].forEach(([r, s]) => { dots += C(cx + Math.cos(a) * r, cy + Math.sin(a) * r, s, "#fff3e0"); });
        [-1, 1].forEach((sd) => [[18, .34], [25, .2]].forEach(([r, off]) => { dots += C(cx + Math.cos(a + sd * off) * r, cy + Math.sin(a + sd * off) * r, 1.1, "#e9825a"); }));
      }
      return `${P(star(47, 18, .28), "#f39a6b")}${D(star(35, 14, .2), "#f8b088")}${Ln(ridge, "#f39a6b", 4.5)}${dots}
        ${eye(54.5, 45.5, .95)}${eye(65.5, 45.5, .95)}${cheek(49.5, 51.5, 3.2)}${cheek(70.5, 51.5, 3.2)}${smile(60, 50.5, 5)}`;
    },

    clownfish() {
      const B = "M14,46 C16,29 38,20 62,21 C80,22 92,32 98,41 L98,51 C92,60 80,70 62,71 C38,72 16,63 14,46Z", OR = "#f58634", LT = "#f9a45a", DK = "#4a342b";
      const band = (d) => `<path d="${d}" fill="${CREAM}" stroke="${DK}" stroke-width="2.6" stroke-linejoin="round"/>`;
      return `${fan([96, 40], [96, 52], [[107, 30], [114, 37], [116, 46], [114, 55], [107, 62]], OR, "#d96a1e", { edge: DK, dip: -.3, tail: 1 })}
        ${fan([36, 27], [59, 22], [[37, 14], [45, 8], [54, 9], [60, 15]], OR, "#d96a1e", { edge: DK, dip: -.3 })}${fan([62, 22], [85, 30], [[65, 12], [74, 10], [82, 15], [87, 23]], OR, "#d96a1e", { edge: DK, dip: -.3 })}
        ${fan([40, 69], [53, 71], [[37, 79], [44, 84], [52, 81]], OR, "#d96a1e", { edge: DK, dip: -.3 })}${fan([62, 71], [81, 67], [[64, 80], [72, 83], [80, 78]], OR, "#d96a1e", { edge: DK, dip: -.3 })}
        ${body(B, OR, `${D("M0,56 C30,70 70,70 104,54 L104,90 L0,90Z", LT)}${band("M31,6 C40,30 40,62 31,86 L43,86 C51,62 51,30 43,6Z")}${band("M60,6 C67,30 67,62 60,86 L72,86 C78,62 78,30 72,6Z")}${band("M87,18 C91,36 91,56 87,74 L95,74 C98,56 98,36 95,18Z")}`)}
        ${pec(49, 47, LT, "#d96a1e")}
        ${eye(24, 41.5)}${cheek(25, 50)}${smile(18, 50.5, 4.6)}`;
    },

    goldfish() {
      const B = "M17,47 C18,30 36,21 56,22 C72,23 84,33 88,42 L88,52 C84,60 72,70 56,71 C36,72 18,63 17,47Z", G = "#f7982f", F = "#fbb858", F2 = "#fdd58e", RIB = "#e07f1c";
      return `${fan([86, 42], [88, 48], [[97, 27], [107, 15], [117, 12], [115, 25], [109, 38]], F, RIB, { band: F2, tail: 1 })}${fan([88, 46], [86, 52], [[109, 55], [116, 66], [118, 80], [107, 75], [97, 65]], F, RIB, { band: F2, tail: 1 })}
        ${fan([37, 26], [70, 28], [[38, 12], [49, 5], [61, 6], [72, 12], [79, 21]], F, RIB, { band: F2 })}
        ${fan([41, 69], [54, 71], [[37, 80], [45, 86], [55, 82]], F, RIB)}${fan([62, 70], [77, 66], [[63, 82], [72, 85], [81, 77]], F, RIB)}
        ${body(B, G, `${D("M0,57 C30,71 62,72 92,56 L92,90 L0,90Z", "#ffd591")}${scales(40, 86, 31, 60, RIB, 3.8)}${D("M10,20 H36 C40,34 40,58 34,74 H10Z", G)}`)}
        ${gill(35, 31, 63, RIB)}${pec(45, 48, F2, RIB)}
        ${eye(26, 42.5)}${cheek(27, 51.5)}${smile(20, 51.5, 4.6)}`;
    },

    pufferfish() {
      const B = "M20,48 C20,28 38,15 59,15 C80,15 96,30 96,48 C96,66 80,79 59,79 C38,79 20,68 20,48Z", Y = "#f1cd72", BR = "#c9913e";
      let spikes = "";
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2 + .17; if (Math.cos(a) < -.84) continue;   // none on the face
        const rx = 37, ry = 31.5, x = 58.5 + Math.cos(a) * rx, y = 47 + Math.sin(a) * ry, x2 = 58.5 + Math.cos(a) * (rx + 7.5), y2 = 47 + Math.sin(a) * (ry + 7.5), px = -Math.sin(a) * 3.4, py = Math.cos(a) * 3.4;
        spikes += P(`M${n(x + px)},${n(y + py)} L${n(x2)},${n(y2)} L${n(x - px)},${n(y - py)}Z`, CREAM, 2.2);
      }
      let spots = "";
      [[50, 24, 3.6], [64, 22, 3], [77, 27, 3.4], [58, 33, 2.6], [87, 38, 2.8], [71, 36, 2.4], [43, 33, 2.4], [82, 47, 2.2], [48, 42, 2], [64, 44, 2]].forEach(([x, y, r]) => { spots += C(x, y, r, BR); });
      return `${fan([94, 42], [94, 54], [[105, 36], [112, 41], [113, 48], [112, 55], [105, 60]], "#f6dc9a", BR, { dip: -.2, tail: 1 })}
        ${spikes}
        ${body(B, Y, `${D("M0,10 H110 V30 C80,40 40,40 0,30Z", "#e9bf5c")}${D("M0,55 C30,62 80,64 110,52 L110,95 L0,95Z", "#fff6df")}${spots}${Ln("M32,62 C46,68 72,69 88,62 M38,68.5 C50,73 68,73.5 82,68.5", "#ecdcb6", 1.6)}`)}
        ${pec(58, 50, "#f6dc9a", BR)}
        ${eye(35, 42, 1.1)}${cheek(37, 52, 4.2)}
        <ellipse cx="24.500" cy="50.500" rx="3.6" ry="2.800" fill="#f39a8b" stroke="${INK}" stroke-width="2"/>`.replace(/(\d\.\d)00/g, "$1");
    },

    betta() {
      const B = "M17,44 C19,35 33,29 47,30 C59,31 67,37 71,42 L71,50 C67,55 59,60 47,61 C33,62 19,55 17,44Z", BL = "#4a80c4", R1 = "#e3574a", R2 = "#f38d78", RIB = "#bd3f38";
      return `${fan([69, 41], [69, 51], [[83, 20], [97, 11], [109, 13], [116, 25], [118, 40], [117, 54], [112, 68], [100, 77], [85, 71]], R1, RIB, { band: R2, tail: 1 })}
        ${fan([31, 32], [63, 34], [[33, 14], [43, 6], [55, 5], [66, 9], [71, 20]], R1, RIB, { band: R2 })}
        ${fan([36, 60], [66, 56], [[29, 74], [35, 86], [45, 84], [53, 89], [62, 81], [69, 68]], R1, RIB, { band: R2 })}
        ${P("M27,57 C20,66 19,77 23,84 C28,76 32,67 35,60Z", R2, 2.4)}
        ${body(B, BL, `${D("M0,50 C28,59 58,59 78,47 L78,75 L0,75Z", "#7db0e6")}${scales(38, 70, 35, 52, "#2f5e9e", 3.2)}${D("M5,25 H31 C35,36 35,52 30,64 H5Z", BL)}${D("M5,50 C16,56 26,57 31,56 L30,64 H5Z", "#7db0e6")}`)}
        ${gill(31, 34, 57, "#2f5e9e")}${pec(39, 45, R2, RIB, .8)}
        ${eye(25, 41.5, .95)}${cheek(26, 48.5, 3.2)}${smile(20, 48, 4)}`;
    },

    turtle() {
      const SH = "M33,50 C35,23 60,12 79,19 C95,25 103,38 103,52 C90,59 50,59 33,50Z", G1 = "#6fb680", G2 = "#8fcf8a", G3 = "#4f9a66", SK = "#bfe3a2", SPOT = "#86bd72";
      const scute = (pts, fill) => `<path d="M${pts.map((p) => p.join(",")).join(" L")}Z" fill="${fill}" stroke="${G3}" stroke-width="2" stroke-linejoin="round"/>`;
      const flipper = (d, dots) => `${P(d, SK)}${dots.map(([x, y]) => C(x, y, 1.5, SPOT)).join("")}`;
      return `${flipper("M95,50 C104,49 113,53 116,60 C109,63 100,61 93,56Z", [[104, 56], [110, 58]])}
        ${flipper("M77,54 C83,63 92,71 101,73 C103,66 97,58 88,52Z", [[90, 63], [96, 68]])}
        ${P("M36,46 C28,37 13,35 7,44 C5,53 13,59 24,59 C31,59 37,55 39,52Z", SK)}${C(17, 39.5, 1.5, SPOT)}${C(24, 38.5, 1.4, SPOT)}${C(30, 41.5, 1.3, SPOT)}
        ${body(SH, G1, `${scute([[55, 20], [77, 20], [84, 33], [76, 46], [56, 46], [48, 33]], G2)}${scute([[48, 33], [56, 46], [50, 60], [30, 60], [30, 40]], G1)}${scute([[84, 33], [76, 46], [84, 60], [108, 60], [108, 40]], G1)}${scute([[56, 46], [76, 46], [84, 60], [50, 60]], G2)}
          ${scute([[55, 20], [48, 33], [30, 40], [30, 10], [55, 8]], G1)}${scute([[77, 20], [84, 33], [108, 40], [108, 10], [77, 8]], G1)}${scute([[55, 20], [77, 20], [77, 6], [55, 6]], G2)}
          ${Ln("M60,27 H72 M58,39 H74 M62,53 H72", "#a9dba0", 1.6)}`)}
        ${P("M31,50 C50,61 91,61 105,51 C105,57 101,61 95,62 C75,65 50,65 38,59 C34,57 31,54 31,50Z", "#fff1c9")}${Ln("M46,61 V57 M58,63 V59 M70,63.5 V59.5 M82,63 V59 M94,61 V57", "#e2c98c", 1.6)}
        ${flipper("M45,57 C41,67 30,78 17,82 C13,73 21,62 34,54Z", [[26, 71], [32, 65], [22, 76], [36, 60]])}
        ${eye(15.5, 46, .95)}${cheek(17.5, 53.5, 3.2)}${smile(10.5, 52.5, 4)}`;
    },

    jellyfish() {
      const BELL = "M27,40 C27,15 45,5 60,5 C75,5 93,15 93,40 C89,45 85,45 82,41 C79,46 73,46 71,41 C68,46 62,46.5 60,41.5 C58,46.5 52,46 49,41 C47,46 41,46 38,41 C35,45 31,45 27,40Z", PE = "#ffc59c", LT = "#ffe1c8", CO = "#f39a8b";
      const tent = (x, k, len) => `M${x},42 c${-5 * k},8 ${5 * k},14 0,22 c${-5 * k},7 ${4 * k},12 0,${len}`;
      const outer = [[35, 1, 16], [85, -1, 16]], inner = [[46, -1, 20], [60, 1, 24], [74, -1, 20]];
      return `${outer.map(([x, k, l]) => Ln(tent(x, k, l), INK, 5.4) + Ln(tent(x, k, l), CO, 2.4)).join("")}
        ${inner.map(([x, k, l]) => Ln(tent(x, k, l), INK, 7.4) + Ln(tent(x, k, l), "#fff1dc", 4.4) + Ln(tent(x, k, l), "#ffd9c0", 1.2)).join("")}
        ${body(BELL, PE, `${D("M20,31 C40,39 80,39 100,31 L100,55 L20,55Z", LT)}${D("M34,6 C44,-2 76,-2 86,6 C76,12 44,12 34,6Z", LT)}
          ${[[46, 18, 3.2], [60, 14, 2.6], [74, 18, 3.2], [53, 24.5, 1.8], [67, 24.5, 1.8]].map(([x, y, r]) => C(x, y, r, "#fff3e6")).join("")}`)}
        ${eye(52.5, 30.5, .95)}${eye(67.5, 30.5, .95)}${cheek(47, 36, 3.4)}${cheek(73, 36, 3.4)}${smile(60, 34.5, 5)}`;
    },

    whale() {
      const B = "M9,46 C9,28 29,17 54,19 C74,21 87,33 95,41 C99,44 101,45 103,45 L101,54 C93,56 85,62 70,66 C46,72 9,68 9,46Z", BL = "#6a9fd6", DK = "#4f84bd";
      return `<g class="mf-tail" style="transform-origin:99px 50px">${P("M99,50 C100,41 104,32 113,27 C118,32 116,39 111,43 C116,45 120,50 118,57 C109,59 102,55 99,50Z", BL)}${Ln("M103,48 C106,42 109,37 112,33 M104,51 C109,51 113,52 116,54", DK, 1.5)}</g>
        ${Ln("M40,11 c-4,-7 -11,-7 -13,-1 M44,11 c4,-7 11,-7 13,-1", INK, 5)}${Ln("M40,11 c-4,-7 -11,-7 -13,-1 M44,11 c4,-7 11,-7 13,-1", CREAM, 2.2)}${Ln("M42,18.5 V12", INK, 2.4)}
        ${body(B, BL, `${D("M0,10 H110 V24 C80,30 40,28 0,36Z", DK)}${D("M0,52 C20,48 50,56 78,52 C90,50 96,52 106,50 L106,85 L0,85Z", "#fff6e6")}
          ${Ln("M13,57.5 C30,55.5 46,59.5 68,57.5 M16,62 C32,61 46,64 62,62.5 M22,66.5 C34,66 44,68 54,67.5", "#e2d0b0", 1.6)}
          ${C(60, 30, 1.6, "#bcd8f2")}${C(66, 34, 1.2, "#bcd8f2")}${C(72, 30, 1.4, "#bcd8f2")}${C(48, 27, 1.2, "#bcd8f2")}`)}
        ${P("M50,56 C52,67 60,74 70,75 C71,66 65,59 57,54Z", DK, 2.6)}${Ln("M55,59 C58,64 62,68 66,70", "#3f6ea0", 1.4)}
        ${eye(26, 43.5, 1.05)}${cheek(28, 51.5, 4.2)}${Ln("M11,52 C15,55.5 21,55.5 24,53", INK, 2)}`;
    },

    koi() { return koi({ base: CREAM, fin: "#fff6e6", band: CREAM, rib: "#dcc6a2", scale: "#e6d6ba",
      patches: [["M28,10 C44,14 52,30 44,42 C36,46 25,40 23,29Z", "#ee6434"], ["M55,30 C66,22 80,30 80,43 C73,52 60,52 53,43Z", "#ee6434"], ["M82,33 C89,31 98,38 98,45 L89,52 C82,49 80,40 82,33Z", "#4a3a35"], ["M47,53 C54,51 61,57 59,66 L45,68Z", "#4a3a35"], ["M12,39 C17,33 26,35 26,42 C24,47 17,47 12,44Z", "#ee6434"]] }); },
    goldenkoi() { return koi({ base: "#f2bf48", fin: "#f6cf74", band: "#fbe3a0", rib: "#d2962a", scale: "#d2962a", belly: "#fbe3a0", k: 1.32, sparks: true }); },

    rainbowfish() {
      const B = "M13,46 C15,26 38,16 62,18 C80,19 92,30 96,40 L96,52 C92,62 80,73 62,74 C38,76 15,66 13,46Z";
      const cols = ["#f06a58", "#f69a44", "#f5cc54", "#86cc84", "#5cb2e6", "#4a80c4"];
      const bands = cols.map((c, i) => `<path d="M0,${14 + i * 10.4} C40,${10 + i * 10.4} 80,${10 + i * 10.4} 120,${16 + i * 10.4} V${27 + i * 10.4} C80,${21 + i * 10.4} 40,${21 + i * 10.4} 0,${25 + i * 10.4}Z" fill="${c}"/>`).join("");
      return `${fan([94, 40], [94, 52], [[105, 28], [116, 19], [115, 33], [108, 46], [115, 59], [116, 73], [105, 64]], "#f5cc54", "#dca232", { band: "#fbe08c", tail: 1 })}
        ${fan([33, 27], [58, 20], [[35, 13], [45, 6], [56, 7]], "#f69a44", "#d97a22", { band: "#f9b871" })}${fan([61, 20], [84, 28], [[64, 9], [75, 8], [84, 15], [88, 22]], "#f69a44", "#d97a22", { band: "#f9b871" })}
        ${fan([41, 72], [55, 74], [[38, 82], [46, 87], [56, 84]], "#5cb2e6", "#3d8fc4", { band: "#8fcdf0" })}${fan([63, 74], [82, 68], [[65, 84], [74, 87], [83, 80]], "#5cb2e6", "#3d8fc4", { band: "#8fcdf0" })}
        ${body(B, "#f5cc54", `${bands}${scales(38, 94, 26, 68, CREAM, 3.8)}${D("M5,10 H33 C38,30 38,62 32,82 H5Z", "#f5cc54")}${D("M5,10 H33 C35,18 36,26 36.500,33 C26,31 14,36 5,44Z", "#f69a44")}${D("M5,54 C14,58 26,60 36,58 C35,66 34,74 32,82 H5Z", "#86cc84")}`.replace(/(\d\.\d)00/g, "$1"))}
        ${gill(33, 28, 66, "#dca232")}${pec(44, 49, "#fbe08c", "#dca232")}
        ${spark(72, 33, 5)}${spark(85, 53, 3.4)}${spark(58, 62, 2.6)}
        ${eye(24, 42)}${cheek(25, 50.5)}${smile(18.5, 50.5, 4.6)}`;
    },

    whaleshark() {
      const B = "M5,46 C5,36 13,29 28,29 C52,27 78,34 100,44 L100,50 C80,58 50,64 26,62 C12,62 5,56 5,46Z", SL = "#6489b4", DK = "#52759e";
      let spots = "";
      for (let r = 0; r < 4; r++) for (let i = 0; i < 10; i++) { const x = 27 + i * 7.6 + (r % 2 ? 3.8 : 0), y = 33.5 + r * 4.6 + i * .95; spots += C(x, y, r % 2 ? 1.5 : 1.15, CREAM); }
      return `<g class="mf-tail" style="transform-origin:98px 47px">${P("M98,44 C102,33 106,21 115,12 C117,25 113,38 108,46 C112,52 115,63 113,74 C104,67 100,57 98,50Z", SL)}${Ln("M102,43 C106,35 110,27 113,20 M102,50 C106,56 109,62 111,68", DK, 1.5)}</g>
        ${P("M51,32 C53,17 63,9 73,8 C71,17 75,28 79,36Z", SL)}${Ln("M58,31 C60,23 64,16 69,12", DK, 1.5)}${P("M84,40 C86,34 90,31 95,31 C93,35 95,40 97,43Z", SL, 2.4)}
        ${body(B, SL, `${D("M0,54 C20,52 60,56 104,48 L104,85 L0,85Z", "#fff6e6")}${spots}${Ln("M26,31 C50,30 76,36 98,45", "#8eaed2", 1.6)}`)}
        ${P("M39,56 C41,69 51,77 62,77 C60,67 54,58 47,54Z", DK, 2.6)}${Ln("M44,58 C47,65 52,70 57,73", "#41628a", 1.4)}
        ${Ln("M29,39 v9 M33,39.500 v8.500 M37,40.500 v7.500", DK, 1.7)}
        ${eye(18.5, 42, .95)}${cheek(20.5, 49.5, 3.6)}${Ln("M7,50 C11,54.5 18,54.5 22,52", INK, 2)}`.replace(/(\d\.\d)00/g, "$1");
    },

    royalfish() {
      const B = "M21,50 C23,34 38,24 54,24 C70,24 82,36 86,46 L86,56 C82,64 70,76 54,76 C38,76 23,66 21,50Z", RB = "#3d6cc6", GO = "#f2bf48", G2 = "#fbe08c", GD = "#cf962a";
      return `${fan([84, 46], [84, 56], [[96, 34], [108, 26], [117, 27], [112, 39], [107, 51], [112, 63], [117, 77], [107, 75], [96, 67]], GO, GD, { band: G2, tail: 1 })}
        ${fan([37, 31], [73, 33], [[39, 15], [50, 8], [63, 9], [76, 14], [88, 15], [98, 11]], GO, GD, { band: G2 })}
        ${fan([40, 72], [72, 69], [[41, 83], [53, 89], [66, 86], [80, 87], [93, 91]], GO, GD, { band: G2 })}
        <g transform="translate(15 3.5) rotate(-11 33 27)">${P("M21,27 L19,12 L27,18 L33,7 L39,18 L47,12 L45,27Z", GO, 2.6)}${Ln("M23,23.500 H43", GD, 1.6)}${C(33, 19, 2.2, "#e8604e")}${C(26, 20, 1.3, CREAM)}${C(40, 20, 1.3, CREAM)}${C(19, 11.5, 1.8, G2)}${C(33, 6.5, 1.8, G2)}${C(47, 11.5, 1.8, G2)}</g>
        ${body(B, RB, `${D("M10,59 C30,71 60,73 92,58 L92,95 L10,95Z", "#6c95e0")}${scales(48, 84, 36, 68, "#2c53a2", 3.6)}${D("M39,8 C48,30 48,62 39,92 L47,92 C56,62 56,30 47,8Z", GO)}${D("M62,8 C69,30 69,62 62,92 L68,92 C75,62 75,30 68,8Z", GO)}${D("M10,15 H36 C40,32 40,64 34,86 H10Z", RB)}`)}
        ${pec(50, 54, G2, GD)}
        ${spark(76, 44, 3.6)}${spark(58, 68, 2.6)}
        ${eye(31, 45)}${cheek(32, 53.5)}${smile(25.5, 53.5, 4.6)}`.replace(/(\d\.\d)00/g, "$1");
    },
  };

  // the two koi share a body: a long, graceful fish with whiskers; the golden one trails longer fins
  function koi(o) {
    const B = "M9,46 C11,33 30,25 54,26 C74,27 90,35 98,42 L98,50 C90,57 74,65 54,66 C30,67 11,59 9,46Z", k = o.k || 1, f = { band: o.band, k };
    const inside = `${o.belly ? D("M0,54 C30,64 70,64 104,50 L104,85 L0,85Z", o.belly) : ""}${(o.patches || []).map(([d, c]) => D(d, c)).join("")}${scales(34, 94, 30, 62, o.scale, 3.8)}${o.patches ? "" : D("M0,20 H30 C34,32 34,56 29,70 H0Z", o.base)}`;
    return `${fan([96, 42], [96, 50], [[106, 31], [115, 22], [114, 35], [108, 46], [114, 57], [115, 70], [106, 61]], o.fin, o.rib, { ...f, tail: 1 })}
      ${fan([40, 29], [74, 31], [[43, 17], [54, 11], [66, 13], [77, 22]], o.fin, o.rib, f)}
      ${fan([62, 64], [73, 62], [[62, 74], [70, 77], [77, 71]], o.fin, o.rib, f)}${fan([80, 59], [89, 55], [[82, 67], [89, 69], [93, 62]], o.fin, o.rib, f)}
      ${body(B, o.base, inside)}
      ${gill(30, 31, 61, o.rib)}${pec(42, 49, o.fin, o.rib, 1.05 * k)}
      ${Ln("M11,50 c-4,2 -6,6 -5,10 M14.5,52.500 c-2,3 -2,7 0,10", INK, 1.8)}
      ${o.sparks ? spark(70, 38, 4.6) + spark(86, 49, 3) + spark(44, 40, 2.6) : ""}
      ${eye(21, 42)}${cheek(23, 50)}${smile(15.5, 49, 4.6)}`.replace(/(\d\.\d)00/g, "$1");
  }

  const ids = Object.keys(ART);
  // draw(id, { cls, flip, attrs }): one <svg> of the specimen. flip turns it to face right.
  function draw(id, o = {}) {
    const f = ART[id]; if (!f) return "";
    const inner = f();
    return `<svg viewBox="-4 -3 128 96"${o.cls ? ` class="${o.cls}"` : ""}${o.attrs ? " " + o.attrs : ""} aria-hidden="true">${o.flip ? `<g transform="translate(120 0) scale(-1 1)">${inner}</g>` : inner}</svg>`;
  }
  // the bare drawing, for placing inside another svg
  const inner = (id) => (ART[id] ? ART[id]() : "");
  // the drawing kit, so a scenery fish elsewhere (the aquarium's lanternfish) is drawn in exactly the same hand:
  // the same eye, cheeks, smile, ribbed fins and outline
  const kit = { INK, CREAM, SW, P, D, Ln, C, eye, cheek, smile, clip, body, fan, pec, gill, scales };
  window.MUSEUM_FISH = { draw, inner, ids, kit };
})();
