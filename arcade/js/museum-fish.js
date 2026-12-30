/* Cozy Arcade Museum: the aquarium's specimens.
 * The thirteen sea friends of Two by Two, redrawn for the museum as side-on specimens in the house sea style,
 * STORYBOOK NATURALIST (Jaime, 2026-12-30: "all the museum's original sea creatures will need a rework in the same
 * style"): the same hand as the deep-sea friends of Trench Lights. The kit is house/js/sea-kit.js (window.SEA_KIT),
 * read at draw time, so every page that draws these loads it first; the playbook is docs/playbooks/sea-creatures.md.
 * The game's own tiles (double-bubble/js/art2.js) are untouched.
 * Every drawing sits in a 120 x 90 box (shown with a small margin: viewBox -4 -3 128 96), nose to the left; a fish's
 * tail is wrapped in .mf-tail (the aquarium wags it). Ids are unique per call.
 * Exposes window.MUSEUM_FISH = { draw(id, opts), inner(id, opts), ids, kit }. */
(function () {
  "use strict";
  // ---------- the previous kit (kept for the aquarium's scenery lanternfish only) ----------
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


  // ======================= the specimens, in the house sea style (Storybook naturalist) =======================
  // Each art(K) gets K = SEA_KIT.hand({ mini, k: .85 }) (house/js/sea-kit.js) at draw time. 120 x 90, nose to the left.
  // Fish: woodblock scales behind the gill cover, banded fins with fine rays and smooth edges, the storybook eye, a soft
  // smile along the jaw and a faint blush. Soft friends (the starfish, the jellyfish, the turtle's skin, the whale) get
  // their own storybook textures instead of scales.
  const sparkle = (K, x, y, r, fill) => { const k = r * .26; return K.F(`M${x},${y - r} Q${x + k},${y - k} ${x + r},${y} Q${x + k},${y + k} ${x},${y + r} Q${x - k},${y + k} ${x - r},${y} Q${x - k},${y - k} ${x},${y - r}Z`, fill || "#fdf2d2"); };
  const ART = {
    // ---- the starfish: five plump arms, a lighter inner band, rows of cream bumps down each arm, a face in the middle ----
    starfish(K) {
      const cx = 60, cy = 47, pt = (ang, rad) => `${K.n(cx + Math.cos(ang) * rad)},${K.n(cy + Math.sin(ang) * rad)}`;
      const star = (R, r, w) => { let d = ""; for (let i = 0; i < 5; i++) { const a = (-90 + i * 72) * Math.PI / 180; if (!i) d += `M${pt(a - Math.PI / 5, r)}`; d += ` C${pt(a - w, R)} ${pt(a + w, R)} ${pt(a + Math.PI / 5, r)}`; } return d + "Z"; };
      const OR = "#f39a6b", DK = "#e07e52", LT = "#f8b38c", BUMP = "#fff1df";
      let ridge = "", bumps = "", dots = "";
      for (let i = 0; i < 5; i++) {
        const a = (-90 + i * 72) * Math.PI / 180;
        ridge += `M${pt(a, 13)} L${pt(a, 36)} `;
        (K.mini ? [[17, 2.4], [26, 1.9]] : [[16, 1.8], [23, 1.45], [30, 1.05]]).forEach(([r, s]) => { bumps += K.C(cx + Math.cos(a) * r, cy + Math.sin(a) * r, s, BUMP); });
        if (!K.mini) [-1, 1].forEach((sd) => [[18.5, .32], [25, .2], [31, .13]].forEach(([r, off]) => { dots += K.C(cx + Math.cos(a + sd * off) * r, cy + Math.sin(a + sd * off) * r, .95, DK, .8); }));
      }
      return `${K.body(star(47, 18, .28), OR, `${K.F(star(36, 14, .2), LT)}${K.L(ridge, OR, 5.2)}${dots}${bumps}${K.F("M48,44 C50,36 70,36 72,44 C70,54 50,54 48,44Z", LT)}`)}
        ${K.eye(54.5, 44.5, 2.5, "#f3d39c")}${K.eye(65.5, 44.5, 2.5, "#f3d39c")}${K.blush(50, 51.5, 3)}${K.blush(70, 51.5, 3)}${K.smile(60, 50, 4.6)}`;
    },

    // ---- the clownfish (the study's R2 clownfish): orange, three cream bands rimmed in dark brown, dark-edged fins ----
    clownfish(K) {
      const p = { md: "#f58634", bk: "#e06f22", bl: "#f9a75e", fin: "#f58634", fband: "#f9a45a", band: "#fbf0dc", edge: "#4e3024", sc: "#c45a16", hi: "#fbbf86", iris: "#fbe2b0" };
      const B = K.sm([[12, 47], [16, 37], [30, 27], [52, 22], [74, 24], [89, 32.5], [97.5, 40.5], [97.5, 52], [89, 59.5], [74, 68], [52, 71], [30, 66], [16, 57]]);
      const bnd = (d) => `${K.F(d, p.band)}${K.L(d, p.edge, 2.4 * K.m)}`;
      const ex = { edge: p.edge, band: p.fband };
      return `${K.fin([95.5, 40], [95.5, 52.5], [[104, 31], [112, 35], [116, 42], [116, 50], [112, 57], [104, 61]], p.fin, Object.assign({ tail: 1 }, ex))}
        ${K.fin([34, 26], [60, 22], [[35, 15], [41, 9], [49, 8], [57, 12], [61, 17]], p.fin, ex)}${K.fin([61, 22], [87, 31], [[64, 11], [73, 9], [82, 13], [88, 20], [90, 28]], p.fin, ex)}
        ${K.fin([40, 68.5], [54, 71], [[37, 77], [43, 83], [51, 82], [56, 76]], p.fin, ex)}${K.fin([64, 70], [82, 65], [[65, 78], [72, 82], [80, 79], [85, 71]], p.fin, ex)}
        ${K.body(B, p.md, `${K.F("M0,0 H110 V36 C80,28 40,26 0,34Z", p.bk)}${K.F("M0,58 C30,70 70,70 110,52 V90 H0Z", p.bl)}${K.clip("M38,0 H110 V90 H38Z", K.scales(40, 96, 20, 72, 3.4, p.sc, p.hi))}
          ${bnd("M30,6 C39,30 39,62 30,86 L42,86 C50,62 50,30 42,6Z")}${bnd("M59,6 C66,30 67,62 60,86 L72,86 C79,62 78,30 72,6Z")}${bnd("M87,18 C91,36 91,56 87,74 L95,74 C98,56 98,36 95,18Z")}`)}
        ${K.fin([47, 44], [47, 52], [[55, 41], [62, 44], [64, 50], [60, 56], [53, 57]], p.fin, { band: p.fband, open: 1 })}
        ${K.eye(23, 41.5, 3.5, p.iris)}${K.mouth("M14,50.5 Q18.5,54.6 23,51.2")}${K.blush(25, 50, 3.2)}`;
    },

    // ---- the goldfish: warm orange, big woodblock scales, a pale gold belly, and the flowing double fantail ----
    goldfish(K) {
      const p = { md: "#f7982f", bk: "#e8801c", bl: "#fcc66e", fin: "#f9a640", band: "#fdd58e", sc: "#cf6c14", hi: "#fbb860", iris: "#fbe2b0", ll: "#fde1a8", edge: "#fde7b0" };
      const B = K.sm([[16, 47], [20, 36], [32, 27], [50, 22], [66, 23], [79, 30], [88, 41], [88, 53], [79, 62], [66, 70], [50, 72], [32, 68], [20, 58]]);
      const fn = { band: p.band };
      return `${K.wag(`${K.fin([86, 40], [88, 47.5], [[93, 31], [102, 18], [113, 10], [118, 18], [114, 32], [101, 45]], p.fin, { band: p.band, edge: p.edge })}
        ${K.fin([88, 47.5], [86, 55], [[101, 50], [114, 62], [118, 76], [113, 84], [102, 76], [93, 64]], p.fin, { band: p.band, edge: p.edge })}`, 88, 47.5)}
        ${K.fin([36, 25.5], [70, 26], [[37, 14], [46, 7], [58, 5], [70, 9], [77, 18], [75, 25]], p.fin, fn)}
        ${K.fin([40, 69], [54, 71.5], [[38, 78], [44, 85], [53, 84], [58, 76]], p.fin, fn)}${K.fin([62, 70], [78, 65], [[63, 78], [71, 84], [80, 81], [84, 72]], p.fin, fn)}
        ${K.body(B, p.md, `${K.F("M0,0 H100 V36 C70,28 40,26 0,34Z", p.bk)}${K.F("M0,58 C30,72 62,72 96,56 V90 H0Z", p.bl)}${K.clip("M34,0 H100 V90 H34Z", K.scales(36, 90, 18, 74, 3.7, p.sc, p.hi))}
          ${K.lateral([[38, 42], [60, 41], [86, 45]], p.ll)}`)}
        ${K.outline("M33,28 C38,37 38,57 32,66", 1.9 * K.m)}
        ${K.fin([43, 47.5], [43, 53], [[49, 45.5], [54.5, 47], [56.5, 50.5], [54, 54.5], [48.5, 55.5]], p.fin, { band: p.band, open: 1 })}
        ${K.eye(25, 42, 3.6, p.iris)}${K.mouth("M16.5,50 Q20,53.6 24.5,51.4")}${K.blush(28, 51, 3.2)}`;
    },

    // ---- the pufferfish, all puffed up: a round sandy body, soft cream spines all round, brown spots, a pale belly ----
    pufferfish(K) {
      const p = { md: "#f1cd72", bk: "#e2b44f", bl: "#fcf0d2", sp: "#b88842", fin: "#f6dc9a", band: "#fbecc4", sc: "#d3a54a", hi: "#f8de98", iris: "#f4e7b8", fold: "#e9d6a6" };
      const cx = 58.5, cy = 47, rx = 37.5, ry = 32, ring = [];
      for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, f = Math.cos(a) < -.6 ? .96 : 1; ring.push([cx + Math.cos(a) * rx * f, cy + Math.sin(a) * ry]); }
      const B = K.sm(ring);
      let spikes = "";
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2 + .16; if (Math.cos(a) < -.8 || (Math.cos(a) > .9)) continue;   // none on the face or over the tail
        const x = cx + Math.cos(a) * (rx - 2), y = cy + Math.sin(a) * (ry - 2), L = K.mini ? 6.5 : 6, x2 = cx + Math.cos(a) * (rx + L), y2 = cy + Math.sin(a) * (ry + L), px = -Math.sin(a) * 3.9, py = Math.cos(a) * 3.9;
        spikes += K.P(`M${K.n(x + px)},${K.n(y + py)} Q${K.n((x + x2) / 2 + px * .35)},${K.n((y + y2) / 2 + py * .35)} ${K.n(x2)},${K.n(y2)} Q${K.n((x + x2) / 2 - px * .35)},${K.n((y + y2) / 2 - py * .35)} ${K.n(x - px)},${K.n(y - py)}Z`, K.CREAM, K.FW * .8);
      }
      const spots = (K.mini ? [[52, 24, 1.1, 0], [76, 28, 1, 40], [64, 38, .9, 20], [88, 42, .8, 0]] : [[50, 23, .85, 0], [64, 21, .75, 30], [78, 26, .85, 60], [57, 33, .6, 10], [88, 37, .7, -20], [71, 35, .6, 45], [44, 32, .55, 0], [83, 47, .55, 15], [49, 41, .5, 30], [63, 44, .5, 0]]).map(([x, y, s, r]) => K.F(K.blotD(x, y, s, r), p.sp, .9)).join("");
      return `${K.fin([94, 41.5], [94, 53.5], [[101, 36], [108, 37], [112.5, 43], [113, 51], [108.5, 57.5], [101, 59]], p.fin, { band: p.band, tail: 1 })}
        ${spikes}
        ${K.body(B, p.md, `${K.F("M0,0 H110 V28 C80,38 40,38 0,28Z", p.bk)}${K.F("M0,56 C30,63 80,65 110,53 V95 H0Z", p.bl)}${K.clip("M0,0 H120 V54 C80,64 50,62 36,58 C44,50 45,36 40,0Z", K.scales(38, 98, 12, 66, 2.8, p.sc, p.hi))}${spots}
          ${K.L("M32,63 C46,69 72,70 88,63 M38,69.5 C50,74 68,74.5 82,69.5", p.fold, 1.5 * K.m)}`)}
        ${K.fin([54, 47.5], [54, 53], [[60, 45.5], [65, 47], [67, 50.5], [64.5, 54.5], [59, 55.5]], p.fin, { band: p.band, open: 1 })}
        ${K.eye(35, 41, 4, p.iris)}${K.blush(39, 52, 3.8)}
        <ellipse cx="24" cy="50.5" rx="3.3" ry="2.6" fill="#f39a8b" stroke="${K.INK}" stroke-width="${K.n(1.6 * K.m)}"/>${K.L("M22.4,50.5 H25.6", K.INK, 1.2 * K.m, .7)}`;
    },

    // ---- the betta: a small blue body with fine scales, and grand flowing red fins rimmed in iridescent blue ----
    betta(K) {
      const p = { md: "#4a80c4", bk: "#3a6aae", bl: "#86b6e8", sc: "#3361a2", hi: "#6f9fd8", fin: "#e3574a", band: "#f38d78", rib: "#b8433a", edge: "#79aee6", iris: "#f4e2b0" };
      const B = K.sm([[16, 44], [20, 37], [32, 31], [47, 30], [60, 32], [69, 38], [72, 42], [72, 50], [69, 54], [60, 59], [47, 61], [32, 59], [20, 52]]);
      const ff = { band: p.band, edge: p.edge, rib: p.rib };
      return `${K.fin([70, 41], [70, 51], [[80, 24], [92, 12], [106, 10], [115, 20], [118, 36], [118, 54], [113, 70], [101, 80], [86, 76], [76, 62]], p.fin, Object.assign({ tail: 1 }, ff))}
        ${K.fin([32, 32], [64, 34], [[33, 20], [40, 9], [52, 5], [64, 8], [71, 17], [68, 30]], p.fin, ff)}
        ${K.fin([36, 59], [67, 55], [[30, 70], [35, 83], [46, 86], [57, 88], [66, 80], [70, 64]], p.fin, ff)}
        ${K.fin([28, 55], [36, 58.5], [[26, 64], [23, 74], [23.5, 84], [27, 85], [30.5, 76], [34, 66]], p.fin, { band: p.band, rib: p.rib })}
        ${K.body(B, p.md, `${K.F("M0,0 H80 V40 C60,34 40,33 0,38Z", p.bk)}${K.F("M0,50 C28,59 58,59 78,47 L78,75 L0,75Z", p.bl)}${K.clip("M30,0 H80 V90 H30Z", K.scales(31, 72, 27, 62, 2.8, p.sc, p.hi))}`)}
        ${K.outline("M29.5,34 C33.5,40 33.5,52 29.5,57.5", 1.6 * K.m)}
        ${K.fin([38, 44], [38, 49.5], [[45, 41.5], [51, 43], [53, 46.5], [50, 50.5], [44, 52]], p.band, { band: "#f9bcae", rib: p.rib, open: 1 })}
        ${K.eye(25, 41.5, 3.3, p.iris)}${K.mouth("M16.5,47.6 Q19.6,50.6 23.6,48.8")}${K.blush(27, 48.5, 2.8)}`;
    },

    // ---- the sea turtle: a green shell of scutes with growth rings, soft mottled skin, long flippers ----
    turtle(K) {
      const G1 = "#6fb680", G2 = "#8fcf8a", G3 = "#4f9a66", RING = "#aedfa2", SK = "#bfe3a2", SKD = "#9dcf86", SPOT = "#86bd72", PL = "#fff1c9", PLD = "#e2c98c";
      const SH = "M33,50 C35,23 60,12 79,19 C95,25 103,38 103,52 C90,59 50,59 33,50Z";
      const ringOf = (pts, k) => { const c = pts.reduce((s, q) => [s[0] + q[0] / pts.length, s[1] + q[1] / pts.length], [0, 0]); return `M${pts.map((q) => K.pt(K.lerp(c, q, k))).join(" L")}Z`; };
      const scute = (pts, fill) => `<path d="M${pts.map((q) => q.join(",")).join(" L")}Z" fill="${fill}" stroke="${G3}" stroke-width="${K.n(1.9 * K.m)}" stroke-linejoin="round"/>${K.mini ? "" : K.L(ringOf(pts, .55), RING, 1.2, .9)}`;
      const skin = (d, spots, band) => K.body(d, SK, `${band ? K.F(band, SKD) : ""}${spots.map(([x, y, r]) => K.C(x, y, r, SPOT)).join("")}`);
      return `${skin("M95,50 C104,49 113,53 116,60 C109,63 100,61 93,56Z", [[104, 56, 1.4], [110, 58, 1.2]])}
        ${skin("M77,54 C83,63 92,71 101,73 C103,66 97,58 88,52Z", [[90, 63, 1.4], [96, 68, 1.3]], "M70,40 C84,52 96,62 110,70 L110,80 C96,74 82,64 70,56Z")}
        ${skin("M38,46 C30,37 15,34 8,42 C4,49 9,58 22,59 C30,59 36,56 39,52Z", K.mini ? [] : [[17, 38.5, 1.5], [24, 37.8, 1.4], [30.5, 41, 1.3], [26, 44, 1.1], [33, 46, 1.1]], "M0,55 C14,58 26,58 40,52 V64 H0Z")}
        ${K.body(SH, G1, `${scute([[55, 20], [77, 20], [84, 33], [76, 46], [56, 46], [48, 33]], G2)}${scute([[48, 33], [56, 46], [50, 60], [30, 60], [30, 40]], G1)}${scute([[84, 33], [76, 46], [84, 60], [108, 60], [108, 40]], G1)}${scute([[56, 46], [76, 46], [84, 60], [50, 60]], G2)}
          ${scute([[55, 20], [48, 33], [30, 40], [30, 10], [55, 8]], G1)}${scute([[77, 20], [84, 33], [108, 40], [108, 10], [77, 8]], G1)}${scute([[55, 20], [77, 20], [77, 6], [55, 6]], G2)}
          ${K.L("M36,49 C52,55 86,56 101,50", G3, 1.4 * K.m, .6)}`)}
        ${K.P("M31,50 C50,61 91,61 105,51 C105,57 101,61 95,62 C75,65 50,65 38,59 C34,57 31,54 31,50Z", PL, K.OW * .85)}${K.L("M46,61 V57.5 M58,63 V59.5 M70,63.5 V60 M82,63 V59.5 M94,61 V57.5", PLD, 1.4 * K.m)}
        ${skin("M45,57 C41,67 30,78 17,82 C13,73 21,62 34,54Z", K.mini ? [[26, 71, 1.8]] : [[26, 71, 1.5], [32, 65, 1.4], [22, 76, 1.2], [37, 60, 1.2]], "M44,58 C40,68 30,78 17,82 L20,86 C34,80 44,70 48,60Z")}
        ${K.eye(15.5, 45.5, 3.1, "#e9d9a0")}${K.mouth("M7,51.6 Q11,54.6 17,53")}${K.blush(19.5, 53, 2.9)}`;
    },

    // ---- the jellyfish: a peach bell with a scalloped rim and soft radial canals, frilly oral arms joined to it, and
    // fine coral tentacles trailing ----
    jellyfish(K) {
      const BELL = "M27,40 C27,15 45,5 60,5 C75,5 93,15 93,40 C89,45 85,45 82,41 C79,46 73,46 71,41 C68,46 62,46.5 60,41.5 C58,46.5 52,46 49,41 C47,46 41,46 38,41 C35,45 31,45 27,40Z";
      const PE = "#ffc59c", LT = "#ffe1c8", CAN = "#f4a986", ARM = "#ffdcc2", ARMD = "#f6b896", CO = "#f39a8b", DOT = "#fff1e4";
      const tw = K.mini ? 3.2 : 2.6;
      const tent = (x, k, len) => K.taper([[x, 41], [x - 4 * k, 50], [x + 3 * k, 60], [x - 3 * k, 70], [x + k, 41 + len]], tw, tw * .55, CO, 1.3 * K.m);
      const arm = (x, k, len) => K.taperD([[x, 40], [x + 4 * k, 50], [x - 3 * k, 61], [x + 3 * k, 72], [x, 40 + len]], 7.2, 3.6);
      const arms = [[48, 1, 38], [60, 1, 46], [72, 1, 38]];
      const canals = [-.8, -.4, 0, .4, .8].map((t) => `M${K.n(60 + t * 10)},12 Q${K.n(60 + t * 22)},${K.n(24)} ${K.n(60 + t * 30)},40`);
      return `${[[34, 1, 40], [86, -1, 40]].map(([x, k, l]) => tent(x, k, l)).join("")}
        ${K.unite([...arms.map(([x, k, l]) => [arm(x, k, l), ARM, K.L(`M${x},44 Q${x + 3 * k},56 ${x - 2 * k},66`, ARMD, 1.4 * K.m, .8)]),
          [BELL, PE, `${K.F("M20,31 C40,39 80,39 100,31 L100,55 L20,55Z", LT)}${K.F("M36,8 C46,0 74,0 84,8 C76,14 44,14 36,8Z", LT)}${K.bands(canals, CAN, 1.6, .55)}${K.skin(32, 88, 12, 30, 4.2, DOT, .9)}`]])}
                ${K.eye(52.5, 29.5, 2.7, "#e9b27a")}${K.eye(67.5, 29.5, 2.7, "#e9b27a")}${K.blush(46.5, 35.5, 3.2)}${K.blush(73.5, 35.5, 3.2)}${K.smile(60, 34.5, 5)}`;
    },

    // ---- the whale: a big blue whale with a pale grooved throat, soft dappled skin, a spout, a banded flipper and flukes ----
    whale(K) {
      const BL = "#6a9fd6", DK = "#5288c2", BE = "#f6efe2", GR = "#dccbb0", DOT = "#8fbbe6", FB = "#8db8e6";
      const B = "M9,46 C9,28 29,17 54,19 C74,21 87,33 95,41 C99,44 101,45 103,45 L101,54 C93,56 85,62 70,66 C46,72 9,68 9,46Z";
      const FL = "M99,50 C100,41 104,32 113,27 C118,32 116,39 111,43 C116,45 120,50 118,57 C109,59 102,55 99,50Z";
      return `${K.wag(`${K.body(FL, BL, `${K.F("M100,50 C102,43 106,36 112,31 C114,35 112,39 108,44 C113,46 116,50 115,54 C108,55 103,53 100,50Z", FB)}${K.L("M103,48 C106,42 109,37 112,33 M104,51 C109,51 113,52 116,54", DK, 1.2 * K.m, .8)}`)}`, 99, 50)}
        ${K.body("M46,54 C48,70 58,80 73,82.5 C75,73 69,61 59,52Z", DK, `${K.F("M51,62 C54,71 61,77 70,79 C70,72 66,65 59,61Z", BL)}${K.L("M54,64 C57,70 62,74.5 68,77", "#3f6ea0", 1.2 * K.m, .7)}`)}
        ${K.L("M40,11 c-4,-7 -11,-7 -13,-1 M44,11 c4,-7 11,-7 13,-1", K.INK, 4.6 * K.m)}${K.L("M40,11 c-4,-7 -11,-7 -13,-1 M44,11 c4,-7 11,-7 13,-1", "#e8f4ff", 2.2 * K.m)}${K.L("M42,18.5 V12", K.INK, 2.2 * K.m)}
        ${K.body(B, BL, `${K.F("M0,10 H110 V25 C80,30 40,28 0,36Z", DK)}${K.F("M0,52 C20,48 50,56 78,52 C90,50 96,52 106,50 L106,85 L0,85Z", BE)}
          ${K.bands(["M13,57.5 C30,55.5 46,59.5 68,57.5", "M16,62 C32,61 46,64 62,62.5", "M22,66.5 C34,66 44,68 54,67.5"], GR, 1.5, .9)}
          ${K.skin(34, 92, 22, 44, 4.4, DOT, .9)}${K.mini ? "" : [[60, 30, 1.3], [68, 34, 1], [52, 27, 1]].map(([x, y, r]) => K.C(x, y, r, "#cfe3f6")).join("")}`)}
        ${K.eye(26, 43.5, 3.3, "#e8d9b0")}${K.mouth("M11,52 C15,55.5 21,55.6 25,53.2")}${K.blush(29, 51.5, 3.6)}`;
    },

    koi(K) { return koi(K, { base: "#fbf3e6", bk: "#f3e8d6", fin: "#fbf1e2", band: K.CREAM, rib: "#cdb490", pec: "#ecdcc2", pecBand: "#f6ecdc", sc: "#ddcab0", hi: K.CREAM, ll: "#d8c3a2",
      patches: [["M28,10 C44,14 52,30 44,42 C36,46 25,40 23,29Z", "#ee6434", "#c94a22", "#f48a5c"], ["M55,30 C66,22 80,30 80,43 C73,52 60,52 53,43Z", "#ee6434", "#c94a22", "#f48a5c"],
        ["M82,33 C89,31 98,38 98,45 L89,52 C82,49 80,40 82,33Z", "#4a3a35", "#5e4c44", "#8a766c"], ["M63,27 C71,25 78,30 77,37 C71,40 64,36 61,31Z", "#4a3a35", "#5e4c44", "#8a766c"], ["M12,39 C17,33 26,35 26,42 C24,47 17,47 12,44Z", "#ee6434", "#c94a22", "#f48a5c"]] }); },
    goldenkoi(K) { return koi(K, { base: "#f2bf48", bk: "#e5a935", belly: "#fbe3a0", fin: "#f6cf74", band: "#fbe3a0", rib: "#c98d24", sc: "#d2962a", hi: "#fde7a8", ll: "#fbe7a8", long: 1, sparks: 1 }); },

    // ---- the rainbowfish: six bands of colour, each with its own woodblock scales, and a few shining scales ----
    rainbowfish(K) {
      const B = K.sm([[12, 46], [16, 34], [30, 24], [52, 19], [72, 20], [86, 28], [96, 40], [96, 52], [86, 64], [72, 72], [52, 74], [30, 70], [16, 58]]);
      const cols = [["#f06a58", "#d24f40", "#f69488"], ["#f69a44", "#d97a26", "#f9b874"], ["#f5cc54", "#d6a832", "#f9df8c"], ["#86cc84", "#5fac62", "#aedcaa"], ["#5cb2e6", "#3d92c8", "#8fcdf0"], ["#4a80c4", "#3564a8", "#7aa4dc"]];
      const y0 = (i) => 19 + i * 9.4, bandD = (i) => i === 0 ? `M0,0 H120 V${y0(1) + 1} C80,${y0(1) - 5} 40,${y0(1) - 5} 0,${y0(1) - 1}Z` : `M0,${y0(i) - 1} C40,${y0(i) - 5} 80,${y0(i) - 5} 120,${y0(i) + 1} V${i === 5 ? 90 : y0(i + 1) + 1} C80,${y0(i + 1) - 5} 40,${y0(i + 1) - 5} 0,${y0(i + 1) - 1}Z`;
      const bands = cols.map(([c, d, h], i) => K.F(bandD(i), c) + K.clip(bandD(i), K.clip("M37,0 H120 V90 H37Z", K.scales(38, 96, y0(i) - 12, y0(i) + 14, 3.9, d, h)))).join("");
      return `${K.fin([94, 40], [94, 52], [[103, 30], [112, 19], [117, 26], [112, 39], [106, 46], [112, 53], [117, 66], [112, 73], [103, 62]], "#f5cc54", { band: "#fbe08c", rib: "#c4932a", tail: 1 })}
        ${K.fin([33, 26.5], [58, 20], [[34, 15], [41, 8], [50, 6], [58, 9], [61, 15]], "#f69a44", { band: "#f9b871" })}${K.fin([61, 20], [84, 27.5], [[64, 10], [73, 8], [82, 12], [87, 18], [89, 24]], "#f69a44", { band: "#f9b871" })}
        ${K.fin([41, 71], [55, 73.5], [[38, 80], [44, 86], [53, 85], [58, 78]], "#5cb2e6", { band: "#8fcdf0" })}${K.fin([63, 73], [82, 67], [[64, 81], [72, 86], [81, 83], [86, 74]], "#5cb2e6", { band: "#8fcdf0" })}
        ${K.body(B, "#f5cc54", `${bands}${K.F("M0,8 H34 C36,18 37,26 37.5,33 C26,31 14,36 0,44Z", "#f69a44")}${K.F("M0,54 C14,58 26,60 37,58 C36,66 35,74 33,84 H0Z", "#86cc84")}`)}
        ${K.outline("M33,26 C38.5,38 38.5,56 32.5,67", 1.6 * K.m)}
        ${K.fin([44, 46], [44, 53], [[52, 43], [59, 45], [61.5, 50], [58, 55.5], [51, 57]], "#fbe08c", { band: "#fdf0c4", rib: "#c4932a", open: 1 })}
        ${K.mini ? sparkle(K, 74, 34, 5) : sparkle(K, 72, 33, 4.6) + sparkle(K, 85, 53, 3.2) + sparkle(K, 60, 62, 2.6)}
        ${K.eye(24, 42, 3.6, "#fbe2b0")}${K.mouth("M14.5,50.5 Q18,53.8 22.5,51.6")}${K.blush(27, 50.5, 3.2)}`;
    },

    // ---- the whale shark: a broad flat head with the mouth right at the front, slate blue with rows of cream spots and
    // pale ridges along the flank, fine scales, soft fins and the tall crescent tail ----
    whaleshark(K) {
      const SL = "#6489b4", DK = "#52759e", BE = "#f6efe2", SP = "#f6f1e4", RG = "#8eaed2", sc = "#557aa3", hi = "#7fa0c6";
      const B = K.sm([[4.5, 46], [7, 38], [15, 31.5], [30, 29], [52, 28.5], [78, 34], [100, 43.5], [100, 50.5], [78, 57], [52, 63], [28, 62], [13, 59], [6.5, 53.5]]);
      let spots = "";
      for (let r = 0; r < 4; r++) for (let i = 0; i < 10; i++) { if (K.mini && (i + r) % 2) continue; const x = 30 + i * 7.4 + (r % 2 ? 3.7 : 0), y = 33.5 + r * 4.8 + i * .95; spots += K.C(x, y, (r % 2 ? 1.4 : 1.15) * (K.mini ? 1.3 : 1), SP); }
      const sf = { band: "#86a5ca", rib: "#5a7ca6" };
      return `${K.fin([98, 43.5], [98, 50.5], [[103, 34], [108, 22], [115, 11], [116.5, 22], [112, 36], [107, 46.5], [112, 56], [115.5, 66], [113, 73], [106, 63], [102, 55]], SL, Object.assign({ tail: 1 }, sf))}
        ${K.fin([51, 30.5], [76, 35], [[53, 22], [60, 13], [70, 8.5], [75, 13], [78, 27]], SL, sf)}${K.fin([84, 39], [95, 42.5], [[87, 34], [92, 31], [96, 33], [97, 40]], SL, sf)}
        ${K.body(B, SL, `${K.F("M0,0 H110 V36 C80,30 50,28 0,34Z", DK)}${K.F("M0,54 C20,52 60,56 104,48 L104,85 L0,85Z", BE)}${K.clip("M27,0 H110 V45 C70,50 40,50 27,50Z", K.scales(28, 100, 26, 52, 2.2, sc, hi))}${K.mini ? "" : K.L(Array.from({ length: 10 }, (_, i) => `M${K.n(33.7 + i * 7.4)},${K.n(31 + i * .95)} v${K.n(16)}`).join(" "), RG, 1, .5)}
          ${K.L("M27,33 C50,31 76,37 98,45.5 M30,51 C52,53 76,51 98,48.5", RG, 1.3 * K.m, .8)}${spots}${K.L("M28,39 v9.5 M32,38.8 v9.2 M36,39.6 v8.4", DK, 1.5 * K.m)}`)}
        ${K.fin([39, 56], [49, 56.5], [[38, 65], [44, 73], [53, 77], [59, 75], [55, 64]], SL, Object.assign({ open: 1 }, sf))}
        ${K.eye(18, 42, 2.7, "#dfe7c8")}${K.mouth("M5.5,50 C10,54 17,54.6 23,52.4")}${K.blush(22, 49, 3)}`;
    },

    // ---- the royal fish: royal blue with fine woodblock scales, two gold bands, flowing gold fins, and its crown ----
    royalfish(K) {
      const RB = "#3d6cc6", BK = "#2f58ac", BE = "#6c95e0", SC = "#2c53a2", HI = "#6a92dc", GO = "#f2bf48", G2 = "#fbe08c", GD = "#cf962a", GH = "#fde7a8";
      const B = K.sm([[21, 50], [25, 38], [37, 28], [54, 24], [70, 25], [81, 34], [86, 45], [86, 57], [81, 66], [70, 75], [54, 76], [37, 73], [25, 63]]);
      const gold = { band: G2, rib: GD };
      const gb = (d) => K.F(d, GO) + K.clip(d, K.scales(36, 86, 22, 80, 3.3, GD, GH));
      const crown = `<g transform="translate(4 4.5) rotate(-14 33 27)">${K.P("M21,27 L19,12 L27,18 L33,7 L39,18 L47,12 L45,27Z", GO, K.FW)}${K.L("M23,23.5 H43", GD, 1.4 * K.m)}
        ${K.Co(33, 19, 2.2, "#e8604e", 1.1 * K.m)}${K.C(26, 20.5, 1.2, K.CREAM)}${K.C(40, 20.5, 1.2, K.CREAM)}${K.Co(19, 11.5, 1.8, G2, 1.1 * K.m)}${K.Co(33, 6.5, 1.8, G2, 1.1 * K.m)}${K.Co(47, 11.5, 1.8, G2, 1.1 * K.m)}</g>`;
      return `${K.fin([84, 46], [84, 56], [[94, 36], [105, 26], [116, 26], [113, 39], [106, 51], [113, 63], [116, 77], [105, 76], [94, 66]], GO, Object.assign({ tail: 1 }, gold))}
        ${K.fin([37, 30], [73, 29.5], [[38, 18], [48, 10], [62, 8], [78, 10], [92, 11.5], [99, 12], [91, 20], [79, 27]], GO, gold)}
        ${K.fin([40, 72], [72, 71], [[41, 82], [53, 88], [67, 87], [81, 88], [95, 91], [96, 88], [86, 80], [76, 73]], GO, gold)}
        ${K.body(B, RB, `${K.F("M0,0 H95 V40 C70,32 40,30 0,38Z", BK)}${K.F("M10,59 C30,71 60,73 92,58 L92,95 L10,95Z", BE)}${K.clip("M43,0 H100 V95 H43Z", K.scales(44, 86, 22, 80, 3.3, SC, HI))}
          ${gb("M47,8 C56,30 56,62 47,92 L55,92 C64,62 64,30 55,8Z")}${gb("M68,10 C75,30 75,62 68,90 L74,90 C81,62 81,30 74,10Z")}`)}
        ${K.outline("M40,31 C45.5,41 45.5,60 40,70", 1.6 * K.m)}${crown}
        ${K.fin([50, 51], [50, 58], [[58, 48], [65, 50], [67.5, 55], [64, 60.5], [57, 62]], GO, { band: G2, rib: GD, open: 1 })}
        ${K.mini ? sparkle(K, 62, 42, 4) : sparkle(K, 63, 42, 3.4) + sparkle(K, 78, 64, 2.6)}
        ${K.eye(31, 45, 3.6, "#fbe2b0")}${K.mouth("M22,53 Q25.5,56.4 30,54.4")}${K.blush(35, 53.5, 3.2)}`;
    },
  };

  // the two koi share a body: a long graceful fish with barbels at its mouth; the golden one trails long butterfly fins
  function koi(K, o) {
    const sy = o.long ? .84 : 1, Y = (q) => [q[0], 46 + (q[1] - 46) * sy];
    const B = K.sm([[8, 46], [12, 37], [26, 29], [48, 26], [70, 27], [86, 33], [98, 42], [98, 50], [86, 57], [70, 64], [48, 66], [26, 63], [12, 55]].map(Y));
    const f = { band: o.band, rib: o.rib }, L = o.long;
    const patches = (o.patches || []).map(([d, c, dk, hi]) => K.F(d, c) + K.clip(d, K.clip("M30,0 H110 V90 H30Z", K.scales(32, 98, 22, 70, 3.6, dk, hi)))).join("");
    const inside = `${K.F("M0,0 H110 V34 C80,28 40,26 0,34Z", o.bk)}${o.belly ? K.F("M0,54 C30,64 70,64 104,50 L104,85 L0,85Z", o.belly) : ""}${K.clip("M30,0 H110 V90 H30Z", K.scales(32, 98, 22, 70, 3.6, o.sc, o.hi))}${patches}
      ${K.lateral([[34, 45], [62, 45], [94, 46]], o.ll)}`;
    return `${K.fin([96, 42], [96, 50], L ? [[104, 31], [113, 17], [120, 21], [116, 36], [107, 46], [116, 56], [120, 71], [113, 75], [104, 61]] : [[104, 33], [112, 24], [117, 28], [112, 40], [106, 46], [112, 52], [117, 64], [112, 68], [104, 59]], o.fin, Object.assign({ tail: 1 }, f))}
      ${K.fin([40, 28], [76, 30], L ? [[41, 15], [50, 6], [64, 4], [79, 9], [90, 20], [83, 28]] : [[41, 18], [51, 12], [64, 12], [76, 17], [82, 25], [80, 29]], o.fin, f)}
      ${K.fin([60, 64], [72, 62], L ? [[59, 76], [64, 84], [73, 84], [78, 72]] : [[60, 72], [65, 77], [73, 75], [76, 66]], o.fin, f)}${K.fin([78, 59], [88, 55], L ? [[79, 70], [86, 77], [94, 73], [93, 59]] : [[80, 66], [86, 69], [92, 65], [92, 58]], o.fin, f)}
      ${K.taper(L ? [[11, 49], [6.5, 52.5], [3.5, 59]] : [[11, 50], [7.5, 53], [5.5, 58]], (L ? 3.2 : 2.6) * (K.mini ? 1.3 : 1), 1.5, o.fin, 1.2 * K.m)}${K.taper(L ? [[14, 51], [12, 56.5], [13, 63]] : [[14, 52], [12.5, 56], [13, 61]], (L ? 3 : 2.4) * (K.mini ? 1.3 : 1), 1.4, o.fin, 1.2 * K.m)}
      ${K.body(B, o.base, inside)}
      ${K.outline("M29,31.5 C34,40 34,53 29,61", 1.6 * K.m)}
      ${K.fin([40, 47], [40, 53], L ? [[49, 46], [58, 50], [61, 56], [56, 62], [47, 60]] : [[48, 45], [55, 48], [57.5, 52.5], [53.5, 57.5], [46, 58]], o.pec || o.fin, { band: o.pecBand || o.band, rib: o.rib, open: 1 })}
      ${o.sparks ? (K.mini ? sparkle(K, 68, 40, 4.4) : sparkle(K, 70, 38, 4.2) + sparkle(K, 86, 49, 2.8) + sparkle(K, 46, 40, 2.4)) : ""}
      ${K.eye(20, 41, 3.4, "#f0dfb0")}${K.mouth("M9.5,48 Q13,51.2 17.6,49.6")}${K.blush(23, 49, 3)}`;
  }

  const ids = Object.keys(ART);
  // the house sea style's hand at plate size: read the kit at draw time (pages load house/js/sea-kit.js first)
  const hand = (mini) => { const SK = window.SEA_KIT; if (!SK || !SK.hand) return null;
    const K = SK.hand({ mini: !!mini, k: .85 });
    // smooth fin edges at plate size (the kit's tiny scallop reads as serrated at 120 x 90)
    return Object.assign({}, K, { fin: (b1, b2, ctrl, col, f) => K.fin(b1, b2, ctrl, col, Object.assign({ dip: 0 }, f)) }); };
  // the bare drawing, for placing inside another svg. o.mini: the bolder, simpler miniature (for very small spots)
  function inner(id, o = {}) { const f = ART[id], K = f && hand(o.mini); return f && K ? f(K) : ""; }
  // draw(id, { cls, flip, attrs, mini }): one <svg> of the specimen. flip turns it to face right.
  function draw(id, o = {}) {
    const s = inner(id, o); if (!s) return "";
    return `<svg viewBox="-4 -3 128 96"${o.cls ? ` class="${o.cls}"` : ""}${o.attrs ? " " + o.attrs : ""} aria-hidden="true">${o.flip ? `<g transform="translate(120 0) scale(-1 1)">${s}</g>` : s}</svg>`;
  }
  // the PREVIOUS drawing kit, kept only for the aquarium's scenery lanternfish (museum-aqua.js); new art uses SEA_KIT
  const kit = { INK, CREAM, SW, P, D, Ln, C, eye, cheek, smile, clip, body, fan, pec, gill, scales };
  window.MUSEUM_FISH = { draw, inner, ids, kit };
})();
