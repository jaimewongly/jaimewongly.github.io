/* Baba's Rail Yard: the grown-up reskin themes (2026-12-29). js/art.js reads this table (THEMES there; ?theme=A, B or C
 * shows one, DEFAULT_THEME picks what everybody sees). Each theme redraws the whole look and nothing else: the cars and
 * the engine keep their 40 x 26 and 50 x 27 footprints (narrower bodies, real buffers, couplings and axleboxes), the
 * track, buffers, number plates and turntable stay where they are, the win keeps its timing.
 *   A. Heritage line: lined Brunswick-green engine, crimson-lake, Prussian-blue and ochre vans with gold lining, a brick
 *      station with a slate roof, gas lamps, a signal box, a brick wall round the page.
 *   B. Mountain yard at golden hour: rivet-and-plank boxcars in weathered freight colours, a black and red mountain
 *      engine with a pilot, a timber trestle over a creek, a log depot, pines, the page a sunset range of peaks.
 *   C. Harbour freight: shipping containers on flat wagons, a teal diesel shunter, a quay of sandstone paving by the
 *      harbour water, a harbour office with a pantile roof, a dockside crane, the page the harbour and its lighthouse.
 * House style: flat fills, one outline #7a4e32, no gradients, never pure white, no faces on things. */
window.RAIL_THEMES = function (K) {
  "use strict";
  const { O, f1 } = K;
  const T = (x, y, inner, k) => `<g transform="translate(${f1(x)} ${f1(y)})${k && k !== 1 ? ` scale(${k})` : ""}">${inner}</g>`;
  const rect = (x, y, w, h, fill, sw = 0, rx = 0, extra = "") => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}"${rx ? ` rx="${rx}"` : ""} fill="${fill}"${sw ? ` stroke="${O}" stroke-width="${sw}"` : ""} ${extra}/>`;
  const circ = (x, y, r, fill, sw = 0, extra = "") => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${fill}"${sw ? ` stroke="${O}" stroke-width="${sw}"` : ""} ${extra}/>`;
  const path = (d, fill, sw = 0, extra = "") => `<path d="${d}" fill="${fill}"${sw ? ` stroke="${O}" stroke-width="${sw}" stroke-linejoin="round"` : ""} ${extra}/>`;
  const line = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const IRON = "#3d3a3e";

  /* ---------- shared scenery pieces (standing on their base point, rising up -y) ---------- */
  // a flat pine in three tiers: P = [shade, crown, light, trunk]
  function pine(x, y, k, P) {
    const tier = (y0, w, h) => `M${-w} ${y0} Q${-w / 2} ${y0 + 2.6} 0 ${y0} Q${w / 2} ${y0 + 2.6} ${w} ${y0} L1.6 ${y0 - h} H-1.6 Z`;
    const shade = (y0, w, h) => `M0.6 ${y0 + 0.8} Q${w / 2} ${y0 + 2.4} ${w} ${y0} L1.6 ${y0 - h} Z`;
    const lit = (y0, w, h) => `M-1.4 ${y0 - h + 1.5} L${-w * 0.55} ${y0 - h * 0.35} L${-w * 0.32} ${y0 - h * 0.3} Z`;
    let s = rect(-2.2, -8, 4.4, 8, P[3], 1.5, 1);
    [[-6, 13, 15], [-15, 10.5, 13], [-23, 7.5, 11]].forEach(([y0, w, h]) => { s += path(tier(y0, w, h), P[1], 1.7) + path(shade(y0, w, h), P[0]) + path(lit(y0, w, h), P[2]); });
    return T(x, y, s, k);
  }
  // a round broadleaf tree: P = [back, crown, light, trunk]
  const CROWN = "M-15 -21 C-19 -26 -17 -34 -10 -35 C-9 -43 3 -47 8 -40 C14 -42 20 -36 17 -29 C20 -23 15 -16 9 -18 C5 -14 -3 -14 -6 -17 C-11 -14 -17 -16 -15 -21 Z";
  const LIGHT = "M-12 -25 C-14 -29 -11 -33 -7 -32 C-6 -38 2 -40 5 -36 C1 -35 -2 -32 -3 -28 C-6 -29 -9 -28 -12 -25 Z";
  function broadleaf(x, y, k, P) {
    return T(x, y, path("M-3.2 0 C-2.8 -6 -2.6 -12 -3.8 -17 L-1 -15 L0 -19 L1.6 -15 L3.8 -18 C3 -12 2.8 -6 3.2 0 Z", P[3], 1.8) +
      path("M-13 -19 C-17 -23 -16 -30 -11 -31 C-11 -38 -1 -41 3 -36 C9 -39 16 -33 14 -27 C17 -22 13 -16 8 -17 Z", P[0]) + path(CROWN, P[1], 2) + path(LIGHT, P[2]) +
      line("M-7 -18.5 C-3 -20.5 2 -20.5 6 -19.5 M10 -23 C12.5 -24 14 -26 14.5 -28.5", P[0], 1.4), k);
  }
  // a gas lamp (or a quay lamp) on an iron post: glass = the lantern's lit colour
  function lamp(x, y, glass, k = 1, post = IRON) {
    return T(x, y, rect(-3, -3, 6, 3, post, 1.2, 1) + line("M0 -3 V-25", post, 2.2) + line("M-4.2 -21.5 H4.2", post, 1.4) +
      path("M-3.6 -25 H3.6 L4.6 -32 H-4.6 Z", glass, 1.3) + line("M0 -25 V-32", post, 0.9) + path("M-5.8 -32 L0 -36 L5.8 -32 Z", post, 1.3) + circ(0, -37, 1.2, post), k);
  }
  // a little scatter of flower dots (never a grid)
  function dots(r, n, box, cols, rad = 1.5) {
    let s = "";
    for (let i = 0; i < n; i++) {
      const x = box[0] + r() * (box[2] - box[0]), y = box[1] + r() * (box[3] - box[1]), c = cols[i % cols.length];
      s += `<g transform="translate(${f1(x)} ${f1(y)})">${circ(0, 0, rad, c)}${circ(rad * 1.5, rad * 0.8, rad * 0.75, c)}</g>`;
    }
    return s;
  }
  // a soft patchwork of ground tones (a fixed scatter of wobbly ovals)
  function patches(spots, fills) { return spots.map(([x, y, r], i) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f1(r * 0.55)}" fill="${fills[i % fills.length]}"/>`).join(""); }
  // where the scenery may go for a layout: the free right column under the U-turn, the bottom corner for the goods
  function spots(geo) {
    const L = geo.L, two = L.caps.length === 2, tt = L.tt >= 0;
    return { two, tt, H: geo.H, colY: two ? 250 : 262, goods: two ? [150, 314] : [232, 410] };
  }

  /* ---------- the vehicles, from above (front to -x, centred on 0,0) ---------- */
  // couplings and buffers at both ends of a 39-long vehicle
  const ends = (bx = 21, by = 6.4, br = 2.1, c = IRON) => rect(-24.5, -1.2, 5, 2.4, c, 0.9, 0.6) + rect(19.5, -1.2, 5, 2.4, c, 0.9, 0.6) +
    [[-bx, -by], [-bx, by], [bx, -by], [bx, by]].map(([x, y]) => circ(x, y, br, c, 1)).join("");
  const axleboxes = (c = IRON) => [-13, 13].map((x) => rect(x - 2.6, -12.2, 5.2, 2, c, 0.8, 0.5) + rect(x - 2.6, 10.2, 5.2, 2, c, 0.8, 0.5)).join("");

  // A: a heritage goods van: a curved roof in the livery, gold lining, roof ribs
  function vanA(k) {
    return ends() + axleboxes() + rect(-19.5, -10.5, 39, 21, k.d, 1.8, 2.5, 'class="cbody"') + rect(-17.6, -8.6, 35.2, 17.2, k.c, 0, 5) +
      line("M-11.5 -8.4 V8.4 M-5.8 -8.6 V8.6 M5.8 -8.6 V8.6 M11.5 -8.4 V8.4", k.d, 0.7) +
      rect(-15.4, -6.4, 30.8, 12.8, "none", 0, 3.4, `stroke="#e3c26e" stroke-width="0.95"`);
  }
  // B: a mountain boxcar: plain steel roof panels, a timber running board, rivets and a brake wheel
  function boxB(k) {
    let riv = "";
    for (let x = -15; x <= 15; x += 5) riv += circ(x, -7.4, 0.5, k.d) + circ(x, 7.4, 0.5, k.d);
    let walk = "";
    for (let x = -16; x <= 16; x += 3.2) walk += `M${f1(x)} -2 V2 `;
    return rect(-24.5, -1.2, 5, 2.4, "#3a3436", 0.9, 0.6) + rect(19.5, -1.2, 5, 2.4, "#3a3436", 0.9, 0.6) + rect(-19.5, -10.5, 39, 21, k.d, 1.8, 1.2, 'class="cbody"') + rect(-18, -9, 36, 18, k.c, 0, 0.8) +
      line("M-12 -9 V9 M-6 -9 V9 M6 -9 V9 M12 -9 V9", k.d, 0.5) + riv +
      rect(-18, -2.2, 36, 4.4, "#86603f", 0, 0, `stroke="${k.d}" stroke-width="0.6"`) + line(walk, "#6a4a30", 0.55) +
      "";
  }
  // C: a shipping container on a flat wagon: ribbed roof, corner castings, the wagon's deck showing at the ends
  function contC(k) {
    let ribs = "";
    for (let x = -14.6; x <= 14.7; x += 2.65) ribs += `M${f1(x)} -8.4 V8.4 `;
    return ends(21.6, 5.6, 2, "#45444a") + axleboxes("#45444a") + rect(-21.5, -8.6, 43, 17.2, "#55545a", 1.5, 1.2) + line("M-21 -4.2 H-18.6 M-21 4.2 H-18.6 M21 -4.2 H18.6 M21 4.2 H18.6", "#3a393e", 0.9) +
      rect(-18.6, -10.6, 37.2, 21.2, k.d, 1.8, 0.8, 'class="cbody"') + rect(-17.2, -9.2, 34.4, 18.4, k.c, 0, 0.4) + line(ribs, k.d, 0.75) +
      [[-17.2, -9.2], [14.8, -9.2], [-17.2, 6.8], [14.8, 6.8]].map(([x, y]) => rect(x, y, 2.4, 2.4, k.d)).join("");
  }

  // A: a lined Brunswick-green tank engine, black smokebox, copper-capped chimney, brass dome, open cab
  function engA() {
    const G = "#2f6448", GOLD = "#e3c26e";
    return rect(-27.5, -10.5, 4.6, 21, "#a8433a", 1.4, 1) + circ(-28.2, -6.5, 2.1, IRON, 1) + circ(-28.2, 6.5, 2.1, IRON, 1) +
      rect(22.5, -1.2, 3.6, 2.4, IRON, 0.9, 0.6) +
      rect(-24, -12.5, 47, 25, "#2b2d30", 2, 2.5, 'class="cbody"') + rect(-22.4, -11, 44, 22, "none", 0, 1.8, `stroke="#a8433a" stroke-width="0.9"`) +
      rect(-22, -8.6, 28, 17.2, G, 1.8, 8.6) + rect(-22, -8.6, 7.6, 17.2, "#26282b", 0, 3) + rect(-22, -8.6, 28, 17.2, "none", 1.8, 8.6) +
      rect(-12.6, -8.6, 1.6, 17.2, GOLD) + rect(-1.2, -8.6, 1.6, 17.2, GOLD) +
      circ(-17.4, 0, 5, "#b8703f", 1.5) + circ(-17.4, 0, 3.4, "#26282b") + circ(-17.4, 0, 1.8, "#141416") +
      circ(-6, 0, 3.7, "#d6ae5a", 1.4) + circ(-6.9, -0.9, 1.3, "#ecd28c") + circ(2.6, 0, 1.8, "#d6ae5a", 1) +
      rect(6, -12.5, 17, 25, G, 2, 2.5) + rect(7.8, -10.7, 13.4, 21.4, "none", 0, 1.6, `stroke="${GOLD}" stroke-width="0.9"`) + rect(9.2, -9.4, 10.6, 18.8, "#6a4a36", 0, 1.5);
  }
  // B: a mountain engine: a pilot at the front, a headlamp, a big stack, black boiler with brass bands, red cab
  function engB() {
    return path("M-24 -11 L-31 0 L-24 11 Z", "#8e3a2c", 1.5) + line("M-25.5 -6 L-29 0 L-25.5 6 M-24.4 -2.6 L-27 0 L-24.4 2.6", "#6a2a20", 0.8) +
      rect(22.5, -1.4, 3.8, 2.8, "#3a3436", 0.9, 0.6) +
      rect(-24, -12.5, 47, 25, "#35302f", 2, 2, 'class="cbody"') +
      rect(-22, -8.2, 29, 16.4, "#2c343c", 1.8, 8.2) + rect(-22, -8.2, 6.8, 16.4, "#232629", 0, 3) + rect(-22, -8.2, 29, 16.4, "none", 1.8, 8.2) +
      rect(-11.2, -8.2, 1.6, 16.4, "#d6ae5a") + rect(-1, -8.2, 1.6, 16.4, "#d6ae5a") +
      rect(-24.8, -3, 4.2, 6, "#d6ae5a", 1.2, 1) + circ(-17, 0, 5.8, "#232629", 1.6) + circ(-17, 0, 3.8, "#4a3a36") + circ(-17, 0, 2, "#141416") +
      circ(-7.4, 0, 3, "#d6ae5a", 1.2) + circ(0.8, 0, 3, "#d6ae5a", 1.2) + circ(-8.2, -0.8, 1, "#ecd28c") + circ(0, -0.8, 1, "#ecd28c") +
      rect(6, -12.5, 17, 25, "#9b3a2e", 2, 2) + rect(9, -9.6, 11, 19.2, "#6e4c34", 0, 1.5) + line("M9 -9.6 H20 M9 9.6 H20", "#7e2c25", 1);
  }
  // C: a teal diesel shunter: a long bonnet with louvres and an exhaust, a cream cab, ochre buffer beams
  function engC() {
    let lv = "";
    for (let x = -19; x <= -4; x += 2.5) lv += `M${f1(x)} -6 V6 `;
    return rect(-27.6, -10.5, 4.4, 21, "#d4a23a", 1.4, 1) + circ(-28.3, -6.5, 2, IRON, 1) + circ(-28.3, 6.5, 2, IRON, 1) +
      rect(22.4, -10.5, 4.4, 21, "#d4a23a", 1.4, 1) +
      rect(-24, -12.5, 47, 25, "#34383e", 2, 2.5, 'class="cbody"') +
      rect(-22.5, -9, 27, 18, "#2f5f58", 1.8, 3) + line(lv, "#244a45", 1) + circ(-14.5, 0, 2.7, "#26282b", 1.2) + circ(-2.4, 0, 3, "#264d48", 1) +
      line("M-22 -10.8 H5 M-22 10.8 H5", "#e4d2ad", 0.9) +
      rect(6, -12.5, 17, 25, "#e4d2ad", 2, 2.5) + rect(9, -9.6, 11, 19.2, "#6a5a4a", 0, 1.5);
  }

  /* ---------- the vehicles from the side (facing left, wheels on y = 0, Baba in the open cab) ---------- */
  const spokeWheel = (x, r, rim, hub, spoke) => {
    const y = -r;
    let sp = "";
    for (let a = 0; a < 6; a++) { const t = a * Math.PI / 3; sp += `M${f1(x)} ${f1(y)} L${f1(x + Math.cos(t) * r * 0.78)} ${f1(y + Math.sin(t) * r * 0.78)} `; }
    return circ(x, y, r, rim, 0.7) + circ(x, y, r * 0.8, hub) + line(sp, spoke, 0.6) + circ(x, y, r * 0.24, spoke, 0.4);
  };
  const discWheel = (x, r, rim, hub) => circ(x, -r, r, rim, 0.7) + circ(x, -r, r * 0.42, hub, 0.4);
  function sideA(pose) {
    const G = "#2f6448", GOLD = "#e3c26e";
    return rect(17.2, -26.4, 2.4, 17.6, G, 0.5) + rect(1.6, -26.4, 3, 17.6, G, 0.5) + circ(3.1, -21, 1.2, "#8fb3b8", 0.4) +
      K.bearIn(pose, 4.5, -25.4, 15.5) +
      rect(1.4, -13.2, 18.6, 6, G, 0.7, 1) + rect(2.6, -12.2, 16.2, 4, "none", 0, 0.6, `stroke="${GOLD}" stroke-width="0.5"`) +
      rect(-0.6, -29.8, 22.6, 3.6, "#2b2d30", 0.7, 1.4) +
      rect(-16, -18.4, 18, 10, G, 0.7) + rect(-11, -18.4, 1, 10, GOLD) + rect(-4.8, -18.4, 1, 10, GOLD) +
      path("M-10.6 -18.4 Q-10.6 -22.8 -7.4 -22.8 Q-4.2 -22.8 -4.2 -18.4 Z", "#d6ae5a", 0.7) +
      rect(-21.4, -19, 5.8, 11, "#26282b", 0.7, 1) + rect(-17.6, -26, 4, 7.4, "#26282b", 0.7) + rect(-18.6, -28.2, 6, 2.6, "#b8703f", 0.7, 0.8) +
      rect(-23, -8.8, 45, 3, "#2b2d30", 0.7, 0.6) + rect(-23, -6.2, 45, 1.2, "#a8433a") +
      rect(-25.2, -9.4, 2.4, 5, "#a8433a", 0.6) + circ(-25.6, -6.9, 1.3, IRON, 0.4) +
      spokeWheel(-16, 3.3, "#2b2d30", G, "#26282b") + spokeWheel(-3.5, 5.2, "#2b2d30", G, "#26282b") + spokeWheel(9.5, 5.2, "#2b2d30", G, "#26282b") +
      line("M-3.5 -4 H9.5", "#b9b6ba", 1);
  }
  function sideB(pose) {
    return rect(17.2, -26.4, 2.4, 17.6, "#9b3a2e", 0.5) + rect(1.6, -26.4, 2.4, 17.6, "#9b3a2e", 0.5) +
      K.bearIn(pose, 4.5, -25.4, 15.5) +
      rect(1.4, -13.2, 18.6, 6, "#9b3a2e", 0.7, 1) + rect(-1, -30, 23.4, 3.8, "#6e4c34", 0.7, 1.4) +
      rect(-15.6, -18.4, 17.6, 10, "#2c343c", 0.7) + rect(-10.6, -18.4, 1, 10, "#d6ae5a") + rect(-4, -18.4, 1, 10, "#d6ae5a") +
      path("M-10 -18.4 Q-10 -21.8 -7.8 -21.8 Q-5.6 -21.8 -5.6 -18.4 Z", "#d6ae5a", 0.6) + path("M-3.6 -18.4 Q-3.6 -21.8 -1.4 -21.8 Q0.8 -21.8 0.8 -18.4 Z", "#d6ae5a", 0.6) +
      rect(-21, -19, 5.6, 11, "#232629", 0.7, 1) + path("M-17.2 -19 L-17.4 -22.6 L-19.8 -28.4 H-11.4 L-13.8 -22.6 L-14 -19 Z", "#232629", 0.7) +
      rect(-22.2, -24.4, 4.4, 4, "#d6ae5a", 0.6, 0.6) + circ(-22.2, -22.4, 1.3, "#f6e4a8", 0.4) +
      rect(-21.5, -8.8, 43.5, 3, "#35302f", 0.7, 0.6) +
      path("M-21.2 -6 L-27 0 H-20 Z", "#8e3a2c", 0.6) + line("M-22.6 -4.4 L-23.4 -0.4 M-24.4 -2.6 L-25.2 -0.4", "#6a2a20", 0.5) +
      discWheel(-17, 2.7, "#2c2a2c", "#8e3a2c") + discWheel(-11, 2.7, "#2c2a2c", "#8e3a2c") +
      spokeWheel(-1.6, 5, "#2c2a2c", "#8e3a2c", "#3a3436") + spokeWheel(10, 5, "#2c2a2c", "#8e3a2c", "#3a3436") + line("M-1.6 -4.2 H10", "#b9b6ba", 1);
  }
  function sideC(pose) {
    let lv = "";
    for (let x = -18.5; x <= -3; x += 2.4) lv += `M${f1(x)} -17.4 V-11.8 `;
    return rect(17, -26.4, 2.4, 17.6, "#e4d2ad", 0.5) + rect(1.2, -26.4, 2.4, 17.6, "#e4d2ad", 0.5) +
      K.bearIn(pose, 4.5, -25.4, 15.5) +
      rect(1.2, -13.2, 18.6, 5, "#e4d2ad", 0.7, 1) + rect(-0.8, -29.8, 22.4, 3.6, "#2f5f58", 0.7, 1.4) +
      rect(-21, -20, 21.6, 11.6, "#2f5f58", 0.7, 1.6) + line(lv, "#244a45", 0.7) + rect(-15.4, -22.6, 3.2, 2.8, "#26282b", 0.5, 0.4) +
      line("M-20 -21 H0", "#e4d2ad", 0.6) +
      rect(-23, -8.6, 45, 3, "#34383e", 0.7, 0.6) + rect(-24.6, -9.2, 2.2, 4.6, "#d4a23a", 0.6) + rect(21.6, -9.2, 2.2, 4.6, "#d4a23a", 0.6) +
      rect(-19.6, -5.6, 15, 2.4, "#45444a", 0.5, 0.6) + rect(5, -5.6, 15, 2.4, "#45444a", 0.5, 0.6) +
      discWheel(-16, 3, "#2c2a2c", "#6a6a70") + discWheel(-8.2, 3, "#2c2a2c", "#6a6a70") + discWheel(8.6, 3, "#2c2a2c", "#6a6a70") + discWheel(16.4, 3, "#2c2a2c", "#6a6a70");
  }
  const sideRunning = (c) => rect(-20.5, -8.6, 41, 2.8, c, 0.7, 0.6) + rect(-23, -7.8, 2.6, 2, c, 0, 0.4) + rect(20.4, -7.8, 2.6, 2, c, 0, 0.4) +
    circ(-23.2, -6.8, 1.1, c, 0.3) + circ(23.2, -6.8, 1.1, c, 0.3);
  function sideVanA(k) {
    let pl = "";
    for (let x = -15.6; x <= 15.7; x += 3.4) pl += `M${f1(x)} -25 V-10 `;
    return sideRunning("#2b2d30") + rect(-19, -26, 38, 17.6, k.c, 0.7, 0.8) + line(pl, k.d, 0.5) +
      rect(-5.6, -25, 11.2, 15.4, k.c, 0, 0, `stroke="${k.d}" stroke-width="0.8"`) + line("M-5.6 -25 L5.6 -9.6", k.d, 0.7) +
      rect(-17, -24, 34, 13.6, "none", 0, 0.6, `stroke="#e3c26e" stroke-width="0.45"`) +
      path("M-20.2 -26 Q0 -31.8 20.2 -26 Z", "#8c8a8a", 0.7) +
      line("M-15 -8.6 L-11.5 -4 L-8 -8.6 M8 -8.6 L11.5 -4 L15 -8.6", IRON, 0.7) + spokeWheel(-11.5, 3.6, "#2b2d30", "#3d3a3e", "#26282b") + spokeWheel(11.5, 3.6, "#2b2d30", "#3d3a3e", "#26282b");
  }
  function sideBoxB(k) {
    let pl = "", riv = "";
    for (let x = -14.6; x <= 14.7; x += 4.87) pl += `M${f1(x)} -26 V-10 `;
    for (let x = -17; x <= 17.1; x += 2.6) riv += circ(x, -25.6, 0.35, k.d) + circ(x, -10.4, 0.35, k.d);
    return sideRunning("#3a3436") + rect(-19.5, -27, 39, 18.6, k.c, 0.7, 0.5) + line(pl, k.d, 0.55) + riv +
      rect(-5.2, -25.8, 10.4, 16, k.d, 0, 0.3) + rect(-4.2, -24.8, 8.4, 14, k.c, 0, 0.2) + line("M-7 -26.6 H7", "#3a3436", 0.7) +
      rect(-20, -28.8, 40, 1.8, "#86603f", 0.5, 0.4) + line("M16 -26 V-11 M18 -26 V-11 M16 -22 H18 M16 -18 H18 M16 -14 H18", "#3a3436", 0.4) +
      rect(-18.4, -5.4, 9, 1.8, "#3a3436", 0, 0.5) + rect(9.4, -5.4, 9, 1.8, "#3a3436", 0, 0.5) +
      discWheel(-16.6, 2.6, "#2c2a2c", "#6a6a70") + discWheel(-11.2, 2.6, "#2c2a2c", "#6a6a70") + discWheel(11.2, 2.6, "#2c2a2c", "#6a6a70") + discWheel(16.6, 2.6, "#2c2a2c", "#6a6a70");
  }
  function sideContC(k) {
    let rb = "";
    for (let x = -16; x <= 16.1; x += 2.4) rb += `M${f1(x)} -25.6 V-10.8 `;
    return sideRunning("#45444a") + rect(-18.6, -27, 37.2, 17.4, k.c, 0.7, 0.4) + line(rb, k.d, 0.45) +
      [[-18.6, -27], [16.4, -27], [-18.6, -11.8], [16.4, -11.8]].map(([x, y]) => rect(x, y, 2.2, 2.2, k.d)).join("") +
      line("M13.6 -25 V-11.4 M15.2 -25 V-11.4", k.d, 0.6) +
      rect(-18.4, -5.4, 9, 1.8, "#45444a", 0, 0.5) + rect(9.4, -5.4, 9, 1.8, "#45444a", 0, 0.5) +
      discWheel(-16.6, 2.6, "#2c2a2c", "#6a6a70") + discWheel(-11.2, 2.6, "#2c2a2c", "#6a6a70") + discWheel(11.2, 2.6, "#2c2a2c", "#6a6a70") + discWheel(16.6, 2.6, "#2c2a2c", "#6a6a70");
  }

  /* ---------- the win's countryside: one layout, each theme's own colours and set pieces ---------- */
  const CLOUD = "M-17 9C-26 9-26-3-16-3.5-16-13-3-15 1-8 6-14 18-11 16-2.5 25-2 25 9 17 9Z";
  function country(RY, P, hook) {
    let s = "";
    s += hook.sky ? hook.sky() : circ(318, 66, 26, P.sun, 2);
    s += `<g class="clouds">` + [[70, 54, 1.4], [196, 34, 1.1], [372, 110, 1.2]].map(([x, y, k]) => `<path transform="translate(${x} ${y}) scale(${k})" d="${CLOUD}" fill="${P.cloud}" stroke="${O}" stroke-width="${f1(1.6 / k)}"/>`).join("") + `</g>`;
    if (hook.back) s += hook.back();
    s += path("M-40 196 C20 150 90 160 140 178 C190 140 270 146 320 172 C360 150 410 160 440 170 L440 400 L-40 400 Z", P.far, 2);
    s += path("M-40 236 C40 210 120 222 200 230 C270 214 340 222 440 232 L440 400 L-40 400 Z", P.near, 2);
    if (hook.trees) s += hook.trees();
    s += path("M120 400 C128 330 104 300 130 268 L176 268 C196 300 170 330 186 400 Z", P.water, 2);
    s += line("M138 300 C146 296 152 304 160 300 M134 330 C144 326 150 334 162 330", P.ripple, 2.2);
    s += rect(-40, RY, 480, 12, P.bank, 2);
    s += `<path d="M-40 ${RY + 5} H440" stroke="${P.sleeper}" stroke-width="7" stroke-dasharray="3.4 5"/>`;
    s += `<path d="M-40 ${RY} H440" stroke="${P.rail}" stroke-width="2.6"/>`;
    s += hook.bridge ? hook.bridge(RY) : path(`M114 ${RY + 12} L192 ${RY + 12} L192 ${RY + 40} L180 ${RY + 40} C178 ${RY + 22} 128 ${RY + 22} 126 ${RY + 40} L114 ${RY + 40} Z`, P.stone, 2);
    s += rect(-40, RY - 5, 250, 7, P.platform, 1.8);
    s += T(16, RY - 56, hook.station());
    if (hook.front) s += hook.front(RY);
    return s;
  }
  const townSign = (bg, ink) => rect(9, 14, 40, 13, bg, 1.6, 2) + `<text x="29" y="24" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="9.2" fill="${ink}">Town</text>`;
  const flowers = (cols, stem, mid) => [[30, 318], [52, 330], [80, 312], [224, 332], [330, 316], [356, 334], [384, 310]].map(([x, y], i) => T(x, y, line("M0 0 V10", stem, 2) + [0, 72, 144, 216, 288].map((a) => circ(Math.cos(a * Math.PI / 180) * 3, Math.sin(a * Math.PI / 180) * 3, 2.4, cols[i % cols.length], 1)).join("") + circ(0, 0, 1.6, mid))).join("");

  /* =====================================================================================================
   * A. Heritage line
   * ===================================================================================================== */
  const A = (() => {
    const BRICK = "#a6513c", BRICK_D = "#8a4232", SLATE = "#5d6672", SLATE_D = "#4b535e", STONE = "#d6c29a", GREEN = "#2f5a45", GOLD = "#d9b45a", GLASS = "#6d8f94", CREAMY = "#efe3c6";
    const TREES = [["#5a8a46", "#72a256", "#92bf6e", "#8a5c3c"], ["#517c48", "#679558", "#88b274", "#8a5c3c"]];
    const PINES = ["#456c48", "#5a8656", "#78a46a", "#7a5236"];
    function bricks(x0, y0, w, h, seed, c = BRICK_D) {
      let s = "";
      const r = K.rng(seed);
      for (let y = y0 + 2.5, row = 0; y < y0 + h - 2; y += 5, row++) {
        for (let x = x0 + 2 + (row % 2) * 4; x < x0 + w - 6; x += 8) if (r() < 0.42) s += rect(x, y, 5, 1.8, c, 0, 0.4);
      }
      return s;
    }
    function station(x, y) {
      let s = rect(-4, 34, 96, 9, "#cdb894", 1.8, 1.5) + rect(4, 6, 80, 30, BRICK, 2) + bricks(4, 6, 80, 30, 11) +
        [8, 18, 28].map((yy) => rect(4, yy, 4, 4.5, CREAMY) + rect(80, yy, 4, 4.5, CREAMY)).join("");
      const win = (wx) => path(`M${wx} 30 V19 Q${wx} 13 ${wx + 6} 13 Q${wx + 12} 13 ${wx + 12} 19 V30 Z`, GLASS, 1.6) + line(`M${wx + 6} 14 V30 M${wx} 22 H${wx + 12}`, CREAMY, 1.2) + rect(wx - 1.5, 30, 15, 2.4, CREAMY, 1);
      s += win(12) + win(64);
      s += path("M37 36 V20 Q37 14 44 14 Q51 14 51 20 V36 Z", GREEN, 1.6) + line("M44 15 V36", "#24473a", 1) + circ(48.4, 26, 0.9, GOLD);
      s += path("M-2 8 L12 -14 L76 -14 L90 8 Z", SLATE, 2) + line("M3.5 0 H84.5 M8 -7 H80", SLATE_D, 1.1) + line("M12 -14 H76", "#7a8490", 2);
      s += rect(18, -25, 9, 13, BRICK, 1.6) + rect(19, -29, 3, 4.4, "#b8643e", 1) + rect(23, -28, 3, 3.4, "#b8643e", 1) +
        rect(62, -25, 9, 13, BRICK, 1.6) + rect(63, -28, 3, 3.4, "#b8643e", 1) + rect(67, -29, 3, 4.4, "#b8643e", 1);
      s += path("M32 8 L44 -6 L56 8 Z", BRICK, 1.8) + circ(44, 2, 4.4, CREAMY, 1.4) + circ(44, 2, 3.6, "none", 0, `stroke="${GOLD}" stroke-width="0.8"`) + line("M44 -0.2 V2 H46", O, 1);
      let fret = "M-2 8 H90 V10.4";
      for (let xx = 90; xx > -2; xx -= 4) fret += ` L${xx - 2} 12.6 L${xx - 4} 10.4`;
      s += path(fret + " Z", CREAMY, 1.2);
      return T(x, y, s);
    }
    function signalBox(x, y) {
      let s = rect(-18, -30, 36, 30, BRICK, 2) + bricks(-18, -30, 36, 30, 23) + rect(-5, -18, 10, 14, GLASS, 1.4, 1) + line("M0 -18 V-4", CREAMY, 1);
      s += rect(-21, -55, 42, 25, CREAMY, 2) + rect(-18.5, -52, 37, 13, GLASS, 1.4) + line("M-12.3 -52 V-39 M-6.2 -52 V-39 M0 -52 V-39 M6.2 -52 V-39 M12.3 -52 V-39", CREAMY, 1.2);
      s += rect(-21, -34, 42, 4, GREEN, 1.4);
      s += path("M-25 -55 L-12 -66 H12 L25 -55 Z", SLATE, 2) + line("M-19 -60 H19", SLATE_D, 1) + circ(0, -67, 1.6, GOLD, 1);
      s += line("M19 -31 L31 -1 M22.5 -31 L34.5 -1", "#5a4a44", 1.6) + line("M21 -26 H24.6 M23 -21 H26.6 M25 -16 H28.6 M27 -11 H30.6 M29 -6 H32.6", "#5a4a44", 1.2);
      return T(x, y, s);
    }
    function waterCrane(x, y) {
      return T(x, y, rect(-5, -4, 10, 4, IRON, 1.4, 1) + line("M0 -4 V-30", IRON, 3) + line("M0 -28 H16 V-22", IRON, 2.6) + circ(0, -31, 2.4, "#a8433a", 1.2) + path("M14 -22 Q16 -18 18 -22 Z", "#5a5658", 1));
    }
    function churn(x) { return T(x, 0, path("M-4 0 V-9 Q-4 -11 -2.4 -12 V-14 H2.4 V-12 Q4 -11 4 -9 V0 Z", "#c9c0ae", 1.4) + rect(-3, -16, 6, 2.2, "#a59c8a", 1.1, 0.8) + line("M-4 -5 H4", "#a59c8a", 1)); }
    function goods(x, y) {
      let s = "";
      s += rect(17, -14, 26, 14, "#8a5c3c", 1.5, 1.2) + line("M17 -7 H43 M30 -14 V0", "#6a4a30", 1) + rect(21, -21, 18, 7, "#7a5236", 1.4, 1);
      s += rect(60, -10, 15, 10, "#8a5c3c", 1.4, 2) + line("M60 -6 H75", "#6a4a30", 0.9) + path("M58 -9 C59 -16 76 -16 77 -9 Z", "#4f8a45", 1.3) +
        circ(62.5, -12.5, 1.6, "#b8473f") + circ(67, -14.5, 1.6, "#d9a74a") + circ(71.5, -12.5, 1.6, "#b8473f") + circ(66, -11, 1.4, "#ecdcbc");
      return T(x, y, s);
    }
    function bench(x, y) { return T(x, y, rect(-12, -8, 24, 3, "#8a5c3c", 1.3, 1) + rect(-12, -13, 24, 3, "#8a5c3c", 1.3, 1) + line("M-10 -5 V0 M10 -5 V0 M-10 -13 V-5 M10 -13 V-5", IRON, 1.6)); }
    // big = one large "Baba's Yard" station nameboard at the bottom right of the yard instead of the small sign (A3)
    function bigSign(x, y) {
      const fin = (fx) => line(`M${fx} 0 V-30`, IRON, 3) + circ(fx, -53.5, 3.4, GOLD, 1.3) + line(`M${fx} -50 V-56`, IRON, 2.2) + rect(fx - 3.5, -2, 7, 3, IRON, 1, 1);
      return T(x, y, fin(-46) + fin(46) + rect(-64, -50, 128, 30, GREEN, 2.2, 4) + rect(-60, -46.5, 120, 23, "none", 0, 2.5, `stroke="${GOLD}" stroke-width="2"`) +
        circ(-55, -35, 1.6, GOLD) + circ(55, -35, 1.6, GOLD) +
        `<text x="0" y="-29.6" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="15" letter-spacing="0.9" fill="${CREAMY}">BABA'S YARD</text>`, 1.1);
    }
    function scenery(geo, r, big) {
      const p = spots(geo);
      let s = rect(-40, -40, 480, 520, "#8fbf6e");
      s += patches([[30, 118, 26], [362, 210, 30], [330, 316, 34], [20, 236, 22], [210, 330, 24], [250, 120, 18], [120, 400, 30]], ["#84b363", "#9cc97d"]);
      s += path("M-20 40 C30 30 80 36 130 31 C190 26 250 34 300 28 C340 25 380 30 420 26 L420 -20 L-20 -20 Z", "#7fb35f", 0);
      s += path("M-20 40 C30 30 80 36 130 31 C190 26 250 34 300 28 C340 25 380 30 420 26", "none", 0, `stroke="${O}" stroke-width="1.6"`);
      s += broadleaf(110, 36, 0.72, TREES[0]) + broadleaf(250, 31, 0.72, TREES[1]);
      s += pine(150, 32, 0.8, PINES) + pine(374, 30, 0.8, PINES) + pine(300, 30, 0.7, PINES) + pine(204, 32, 0.75, PINES);
      s += rect(36, 71, 230, 13, STONE, 1.6) + rect(36, 71, 230, 3.2, CREAMY, 1.2) + line("M70 74.5 V84 M120 74.5 V84 M170 74.5 V84 M220 74.5 V84", "#c2ad84", 1);
      s += station(60, 90);
      s += rect(56, 135, 98, 8, "#4f8a45", 1.4, 4) + dots(K.rng(5), 9, [60, 136, 150, 141], ["#b8473f", "#d9a74a", "#ecdcbc"], 1.2);
      if (!big) s += T(208, 112, line("M-30 0 V-22 M30 0 V-22", IRON, 2.4) + rect(-36, -26, 72, 14, GREEN, 1.8, 2) + rect(-33.5, -23.6, 67, 9.2, "none", 0, 1.2, `stroke="${GOLD}" stroke-width="0.9"`) +
        `<text x="0" y="-15.6" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="8.6" letter-spacing="0.6" fill="${CREAMY}">BABA'S YARD</text>`);
      s += lamp(168, 146, "#f2d38a") + lamp(254, 146, "#f2d38a");
      s += signalBox(362, p.colY);
      if (!big) s += goods(p.goods[0] - 6, p.goods[1] + 2);
      else if (p.two) s += goods(p.goods[0] - 6, p.goods[1] + 2);
      else if (!p.tt) s += goods(52, p.goods[1] + 2);
      if (p.two) s += broadleaf(50, 318, 0.8, TREES[0]) + (big ? "" : pine(300, 326, 0.75, PINES));
      else s += (big ? pine(22, 430, 0.74, PINES) : pine(372, 428, 0.78, PINES)) + pine(26, 230, 0.66, PINES);
      s += dots(r, 10, [10, 180, 390, p.H - 14], ["#c9b26a", "#e9dcc0"], 1.1);
      // the platelayers' hut and a stack of old sleepers between the lower sidings; a hedge along the foot of the yard
      if (!p.two) {
        s += T(40, 306, rect(-14, -16, 28, 16, "#6e5440", 1.6) + line("M-14 -11 H14 M-14 -6 H14", "#5a4434", 0.9) + path("M-17 -15 L0 -25 L17 -15 Z", SLATE, 1.6) + rect(-4, -11, 8, 11, GREEN, 1.3, 1) + rect(6, -24, 3, 6, IRON, 1) + lamp(20, 0, "#f2d38a", 0.6));
        if (!p.tt) s += T(150, 304, rect(-16, -5, 32, 5, "#6e4c36", 1.3, 1) + rect(-14, -10, 28, 5, "#7a5638", 1.3, 1) + rect(-12, -15, 24, 5, "#6e4c36", 1.3, 1));
      }
      if (big) s += bigSign(326, p.H - 24);
      s += path(`M-20 ${p.H - 8} C40 ${p.H - 16} 110 ${p.H - 12} 170 ${p.H - 15} C240 ${p.H - 18} 320 ${p.H - 11} 420 ${p.H - 15} L420 ${p.H + 20} L-20 ${p.H + 20} Z`, "#7fb35f", 1.6);
      return s;
    }
    function tunnel() {
      let vous = "";
      for (let a = -80; a <= 80; a += 20) { const t = a * Math.PI / 180; vous += `M${f1(14 + Math.cos(t) * 18)} ${f1(58 + Math.sin(t) * 18)} L${f1(14 + Math.cos(t) * 27)} ${f1(58 + Math.sin(t) * 27)} `; }
      return path("M-30 12 C-4 4 30 8 44 24 C52 34 52 82 44 92 C30 108 -4 110 -30 102 Z", "#7aac5c", 2) +
        path("M-10 20 C4 16 22 20 30 28 C20 26 8 26 -2 30 Z M-24 90 C-8 96 12 96 26 90 C16 100 -6 102 -24 98 Z", "#6b9a4f") +
        path("M14 30 C30 30 40 40 40 58 C40 76 30 86 14 86 L14 76 C24 76 30 70 30 58 C30 46 24 40 14 40 Z", "#cbb690", 2) +
        line(vous, "#a8946e", 1.1) +
        path("M14 40 C24 40 30 46 30 58 C30 70 24 76 14 76 L-30 76 L-30 40 Z", "#3a3238") +
        path("M14 40 C24 40 30 46 30 58 C30 70 24 76 14 76", "none", 0, `stroke="${O}" stroke-width="1.6"`) +
        path("M-30 12 C-4 4 30 8 44 24", "none", 0, `stroke="${O}" stroke-width="2"`) +
        circ(40, 32, 3.2, "#4f8a45", 1) + circ(44, 38, 2.6, "#4f8a45", 1) + circ(36, 84, 3, "#4f8a45", 1);
    }
    function page(w, h) {
      const r = K.rng(777);
      // a weathered heritage wall: warm terracotta and rose-brown bricks, a few lighter and darker ones
      let s = rect(0, 0, w, h, "#b98a72");
      const cols = ["#b8684f", "#ad624c", "#c17359", "#a75e4a", "#bb7460", "#b06a52", "#c47e63", "#a2604e", "#b9705a", "#c98a6e", "#9a5646"];
      for (let y = 0, row = 0; y < h; y += 13, row++) for (let x = -(row % 2) * 14; x < w; x += 28) {
        const v = r();
        const c = v < 0.035 ? "#cc967b" : v < 0.055 ? "#94523f" : cols[Math.floor(r() * cols.length)];
        s += rect(x + 1, y + 1, 26, 11, c, 0, 1.5);
        if (r() < 0.08) s += rect(x + 4 + r() * 12, y + 3 + r() * 4, 6 + r() * 6, 2.2, "#d9a88c", 0, 1);
      }
      // a dressed-stone sill course low on the wall
      s += rect(-10, h * 0.835 - 9, w + 20, 14, "#cdb894", 2.4) + line(`M-10 ${f1(h * 0.835 - 2)} H${w + 10}`, "#b8a27a", 1.4);
      const board = (x, y, text, c) => T(x, y, rect(-54, -13, 108, 26, c, 2.2, 5) + rect(-50, -9.5, 100, 19, "none", 0, 3, `stroke="${CREAMY}" stroke-width="1.4"`) +
        `<text x="0" y="4.8" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="12" letter-spacing="0.8" fill="${CREAMY}">${text}</text>`);
      s += board(Math.max(w * 0.17, 62), h * 0.885, "PLATFORM 1", GREEN) + board(Math.min(w * 0.83, w - 62), h * 0.885, "GOODS YARD", GREEN);
      return s;
    }
    /* ---------- preview walls for the Heritage line (2026-12-29, ?theme=A1, A2, A3): same yard, a new wall ---------- */
    const wallBoards = (w, h, post) => {
      const board = (x, y, text) => T(x, y, (post ? line("M-38 13 V22 M38 13 V22", "#5a4434", 4) : "") + rect(-54, -13, 108, 26, GREEN, 2.2, 5) + rect(-50, -9.5, 100, 19, "none", 0, 3, `stroke="${CREAMY}" stroke-width="1.4"`) +
        `<text x="0" y="4.8" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="12" letter-spacing="0.8" fill="${CREAMY}">${text}</text>`);
      return board(Math.max(w * 0.17, 62), h * 0.885, "PLATFORM 1") + board(Math.min(w * 0.83, w - 62), h * 0.885, "GOODS YARD");
    };
    // A1. Calgary sandstone: honey, buff and ochre ashlar in courses of a few heights, a carved cornice with dentils, a string course
    function pageSandstone(w, h) {
      const r = K.rng(1912);
      const MORTAR = "#85704f";
      const cols = ["#cdbf9f", "#c6b896", "#d3c6a6", "#bfb08e", "#c9ba98", "#cdbf9f", "#d8b880", "#d2ae74", "#dcc08e", "#d6b47c", "#cfae7a"];
      let s = rect(0, 0, w, h, MORTAR);
      const sill = h * 0.835 - 9;
      for (let y = 22, row = 0; y < h; row++) {
        const ch = [26, 22, 30, 24][row % 4];
        let x = -r() * 40;
        while (x < w) {
          const bw = 44 + Math.floor(r() * 4) * 12, v = r();
          const c = v < 0.04 ? "#cfa868" : cols[Math.floor(r() * cols.length)];
          // a dressed stone: a smooth drafted margin round a rock-faced middle
          s += rect(x + 1.5, y + 1.5, bw - 3, ch - 3, "#d9cdb0", 0, 1.2) + rect(x + 4.5, y + 4.5, bw - 9, ch - 9, c, 0, 2);
          x += bw;
        }
        y += ch;
      }
      // a clean moulded cornice along the top
      s += rect(-10, 0, w + 20, 14, "#bfa070", 2) + rect(-10, 14, w + 20, 7, "#ddd0aa", 1.6);
      // a string course with a cable-carved edge low on the wall, then the platform boards and a carved datestone
      s += rect(-10, sill, w + 20, 14, "#ddd0aa", 2.4) + line(`M-10 ${f1(sill + 7)} H${w + 10}`, "#b8a478", 1.4);
      let rope = "";
      for (let x = -6; x < w + 10; x += 8) rope += `M${x} ${f1(sill + 12)} q4 -4 8 0 `;
      s += line(rope, "#a88a56", 1.2);
      const dx = w / 2, dy = h * 0.885;
      if (w >= 340) s += T(dx, dy, rect(-30, -14, 60, 28, "#ddd0aa", 2, 3) + rect(-26, -10, 52, 20, "none", 0, 2, `stroke="#a88a56" stroke-width="1.2"`) +
        `<text x="0" y="4.4" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="11.5" letter-spacing="1.2" fill="#6e5434">1912</text>`);
      return s + wallBoards(w, h);
    }
    // A2. Old red brick: weathered red-brown, rust and brown bricks, a few dark clinkers and sun-faded ones, lime-grey mortar
    function pageOldBrick(w, h) {
      const r = K.rng(1887);
      let s = rect(0, 0, w, h, "#b8a688");
      const cols = ["#9c5a3c", "#8a4f36", "#a86a48", "#965638", "#a26040"];
      for (let y = 0, row = 0; y < h; y += 13, row++) for (let x = -(row % 2) * 14; x < w; x += 28) {
        const v = r();
        const c = v < 0.02 ? "#74462f" : v < 0.08 ? "#b08458" : cols[Math.floor(r() * cols.length)];
        s += rect(x + 1.2, y + 1.2, 25.6, 10.6, c, 0, 1);
        if (v >= 0.15 && r() < 0.1) s += rect(x + 4 + r() * 10, y + 3 + r() * 4, 5 + r() * 6, 2, "#a86e4c", 0, 1);
      }
      // a plain brick band under the top and a dressed-stone sill low on the wall
      s += rect(-10, -2, w + 20, 22, "#8a4f36", 2) + rect(-10, 20, w + 20, 5, "#b8a688", 1.4);
      s += rect(-10, h * 0.835 - 9, w + 20, 14, "#d6c29a", 2.4) + line(`M-10 ${f1(h * 0.835 - 2)} H${w + 10}`, "#b8a27a", 1.4);
      return s + wallBoards(w, h);
    }
    // A3. The Rockies behind the yard: a clear sky, blue-grey peaks with snow (three sisters in the middle), pine slopes,
    // a glacier-blue lake under the yard and a meadow with the platform boards on posts
    function pageRockies(w, h, bare) {
      const r = K.rng(1883);
      const SKY = "#a9d3e6", SNOWY = "#f4efe4", SNOW_S = "#d9e3ea";
      let s = rect(0, 0, w, h, SKY);
      s += [[w * 0.5, 14], [w * 0.88, 222]].map(([x, y]) => T(x, y, path(CLOUD, "#f1ede2", 1.4), 1.2)).join("");
      // far range, pale blue-grey
      const peaks = (pts, base, fill, sw) => path(`M-20 ${base} ` + pts.map(([x, y]) => `L${f1(x * w)} ${y}`).join(" ") + ` L${w + 20} ${base} Z`, fill, sw);
      const caps = (pts, k) => pts.filter((p) => p[2]).map(([x, y]) => { const X = x * w; return path(`M${f1(X - 16 * k)} ${f1(y + 18 * k)} L${f1(X)} ${y} L${f1(X + 18 * k)} ${f1(y + 20 * k)} L${f1(X + 8 * k)} ${f1(y + 15 * k)} L${f1(X + 2 * k)} ${f1(y + 22 * k)} L${f1(X - 6 * k)} ${f1(y + 14 * k)} Z`, SNOWY, 1.2); }).join("");
      const far = [[-0.06, 60, 0], [0.04, 6, 1], [0.2, 80, 0], [0.3, 10, 1], [0.44, 70, 0], [0.7, 8, 1], [0.8, 74, 0], [0.96, 4, 1], [1.08, 60, 0]];
      s += peaks(far, 330, "#8fa6bc", 2);
      s += far.filter((p) => p[2]).map(([x, y]) => path(`M${f1(x * w)} ${y} L${f1(x * w + 44)} ${y + 90} L${f1(x * w + 8)} ${y + 96} Z`, "#7d95ac")).join("") + caps(far, 1.6);
      // the near range: three sisters, deeper blue-grey, a ridge line of shade
      const near = [[-0.02, 170, 0], [0.08, 122, 1], [0.2, 176, 0], [0.33, 84, 1], [0.42, 140, 0], [0.5, 70, 1], [0.58, 132, 0], [0.67, 78, 1], [0.78, 160, 0], [0.92, 112, 1], [1.04, 170, 0]];
      s += peaks(near, 330, "#6f879e", 2.2);
      s += near.filter((p) => p[2]).map(([x, y]) => path(`M${f1(x * w)} ${y} L${f1(x * w + 34)} ${y + 70} L${f1(x * w + 6)} ${y + 84} Z`, "#5f768c")).join("") + caps(near, 1.3);
      // pine slopes behind the board's top edge
      s += path(`M-20 300 C${f1(w * 0.2)} 230 ${f1(w * 0.45)} 262 ${f1(w * 0.62)} 240 C${f1(w * 0.8)} 222 ${f1(w * 0.92)} 250 ${w + 20} 236 L${w + 20} 330 L-20 330 Z`, "#5f8a5a", 2);
      for (let x = -8; x < w + 20; x += 16 + r() * 8) { const y = 252 + r() * 30 - (x > w * 0.5 && x < w * 0.75 ? 10 : 0); s += pine(x, y + 20, 0.9 + r() * 0.3, r() < 0.5 ? PINES : ["#3f6444", "#527d50", "#6c9762", "#6e4c34"]); }
      // under the yard: a pine shore, a glacier-blue lake, then the meadow with the boards on posts
      const ly = h * 0.835 - 12;
      s += rect(-10, 328, w + 20, ly - 326, "#5f8a5a");
      for (let x = -6; x < w + 16; x += 14 + r() * 6) s += pine(x, ly - 2, 0.8 + r() * 0.25, PINES);
      s += rect(-10, ly - 4, w + 20, 28, "#5fb0c4", 2) + line(`M${f1(w * 0.12)} ${f1(ly + 8)} h30 M${f1(w * 0.46)} ${f1(ly + 14)} h40 M${f1(w * 0.76)} ${f1(ly + 7)} h28`, "#bfe3ea", 1.6);
      s += path(`M-20 ${f1(ly + 22)} C${f1(w * 0.3)} ${f1(ly + 18)} ${f1(w * 0.7)} ${f1(ly + 26)} ${w + 20} ${f1(ly + 20)} L${w + 20} ${h + 10} L-20 ${h + 10} Z`, "#6f9e52", 2);
      // a few grass tufts in the meadow
      const tuft = (x, y) => T(x, y, path("M-5 0 L-3 -6 L-1 -1 L0 -8 L1.5 -1 L3.5 -6 L5 0 Z", "#5c8a44"));
      s += [[0.08, 0.968], [0.31, 0.985], [0.5, 0.925], [0.44, 0.93], [0.56, 0.935], [0.69, 0.99], [0.93, 0.972]].map(([x, y]) => tuft(x * w, y * h)).join("");
      if (!bare) return s + wallBoards(w, h, true);
      // with no boards on the page: a split-rail fence across the meadow and two little pines at its ends
      const fy = h * 0.9;
      let posts = "";
      for (let x = w * 0.14; x <= w * 0.86 + 1; x += (w * 0.72) / 6) posts += rect(x - 2.5, fy - 16, 5, 20, "#6e4c34", 1.3, 1);
      s += line(`M${f1(w * 0.12)} ${f1(fy - 11)} L${f1(w * 0.88)} ${f1(fy - 13)} M${f1(w * 0.12)} ${f1(fy - 3)} L${f1(w * 0.88)} ${f1(fy - 5)}`, "#7a5638", 3.2) + posts;
      s += pine(w * 0.06, fy + 4, 0.9, PINES) + pine(w * 0.94, fy + 2, 0.95, PINES);
      return s;
    }
    function countryArt(RY) {
      const P = { sun: "#f6dc94", cloud: "#f6e8d2", far: "#a3c67e", near: "#8db868", water: "#6f9fae", ripple: "#b9d6dc", bank: "#b9ab92", sleeper: "#6e4c36", rail: "#7f7c82", stone: "#cbb690", platform: STONE };
      return country(RY, P, {
        trees: () => [[34, 214, 0], [62, 220, 1], [236, 222, 0], [262, 218, 1], [150, 176, 0], [300, 166, 1]].map(([x, y, l], i) => (i % 2 ? pine(x, y, 0.95, PINES) : broadleaf(x, y, 0.95, TREES[l]))).join(""),
        station: () => rect(0, 6, 58, 46, BRICK, 2) + bricks(0, 6, 58, 46, 31) + path("M-6 9 L6 -11 L52 -11 L64 9 Z", SLATE, 2) + line("M0 1 H58 M3.5 -5 H54.5", SLATE_D, 1) +
          rect(40, -20, 7, 10, BRICK, 1.4) + rect(41, -23, 2.4, 3.2, "#b8643e", 0.8) + townSign(GREEN, CREAMY) +
          path("M9 52 V36 Q9 31 15.5 31 Q22 31 22 36 V52 Z", GREEN, 1.6) + path("M34 42 V36 Q34 31 41.5 31 Q49 31 49 36 V42 Z", GLASS, 1.5) + line("M41.5 31.5 V42", CREAMY, 1),
        front: () => `<path d="M222 300 H306 M222 308 H306" stroke="${GREEN}" stroke-width="1.8" stroke-linecap="round"/>` + [226, 240, 254, 268, 282, 296].map((x) => line(`M${x} 296 V314`, GREEN, 1.8) + circ(x, 295, 1.4, GOLD)).join("") +
          flowers(["#b8473f", "#d9a74a", "#ecdcbc"], "#4f8a45", "#d9a74a"),
      });
    }
    return {
      name: "A. Heritage line",
      cars: { red: { c: "#9b3a3f", d: "#742a30", l: "#b85a5c" }, blue: { c: "#3f6a9c", d: "#2d4f77", l: "#6f93bf" }, yellow: { c: "#d1a53e", d: "#a7812a", l: "#e5c477" },
        green: { c: "#2f6e5a", d: "#214f40", l: "#5f9684" }, orange: { c: "#cd6f35", d: "#9f5225", l: "#e29a68" }, purple: { c: "#74517f", d: "#553a60", l: "#9a7aa6" } },
      car: vanA, engine: engA, side: sideA, sideCar: sideVanA, scenery, tunnel, page, countryArt,
      track: { edge: O, bed: "#b9ab92", stones: "#978a74", stones2: "#d4c8b0", sleeper: "#6e4c36", dash: "3.4 4.6", rail: "#7f7c82", railTop: "#bdbabd" },
      bay: CREAMY, plaque: { bg: GREEN, edge: O, inner: GOLD, ink: CREAMY, rx: 2 },
      buffer: () => rect(-8, -12, 4, 24, IRON, 1.3) + rect(-5, -14.5, 6.4, 29, "#a8433a", 1.8, 1) + circ(2.8, -7, 2.4, IRON, 1.1) + circ(2.8, 7, 2.4, IRON, 1.1) + circ(-1.8, 0, 1.9, "#f2d38a", 1),
      pitDraw: (x, y, r) => {
        let joints = "";
        for (let a = 0; a < 360; a += 15) { const t = a * Math.PI / 180; joints += `M${f1(x + Math.cos(t) * (r - 1))} ${f1(y + Math.sin(t) * (r - 1))} L${f1(x + Math.cos(t) * (r + 2))} ${f1(y + Math.sin(t) * (r + 2))} `; }
        return circ(x, y, r + 2, BRICK, 2.2) + line(joints, BRICK_D, 1) + circ(x, y, r - 1, "#7a6e62", 1.4) + circ(x, y, r - 4, "none", 0, `stroke="#a9a6aa" stroke-width="2.4"`) + circ(x, y, 5, "#5a5658", 1.4);
      },
      bridge: { deck: "#5a4a44", planks: "#4a3c38", rail: "#bdbabd", end: "#a8433a" },
      button: { plate: "#d6ae5a", ring: "#ecd28c", ink: "#3f2a18" },
      signal: { post: IRON, arm: "#a8433a", armBand: CREAMY, lampOff: "#b8473f", finial: GOLD },
      puff: "#efe8dc",
      country: { sky: "#f0d29e", rail: "#7f7c82" },
      how: { grass: "#8fbf6e", pad: "#84b363", padEdge: "#76a457", label: "#3a4428", sign: GREEN, signLine: GOLD, lampOff: "#24473a" },
      css: { "--wall": "#b4684f", "--board-ledge": "#7e4232", "--sign": GREEN, "--sign-line": GOLD, "--sign-to": "#f1d27a", "--sign-par": "#e9dcc0", "--sign-lamp": "#24473a" },
      hf: { "--hf-title": GREEN, "--hf-shadow": "#e3c26e" },
      cover: "#b4684f",
      walls: { sandstone: pageSandstone, oldBrick: pageOldBrick, rockies: pageRockies }, bigScenery: (geo, r) => scenery(geo, r, true),
    };
  })();
  // preview-only variants of the Heritage line: everything from A, only the wall round the page changes
  const aWall = (name, page, wall, ledge) => Object.assign({}, A, { name, page, css: Object.assign({}, A.css, { "--wall": wall, "--board-ledge": ledge }), cover: wall });
  const A1 = aWall("A1. Heritage line, sandstone wall", A.walls.sandstone, "#d9ae6a", "#8a6438");
  const A2 = aWall("A2. Heritage line, old red brick", A.walls.oldBrick, "#9a3f2e", "#5e2a20");
  // A3 (the live look since 2026-12-30): one big Baba's Yard sign in the yard, no small boards on the page
  const A3 = Object.assign(aWall("A3. Heritage line, Rocky Mountains", (w, h) => A.walls.rockies(w, h, true), "#a9d3e6", "#3f6444"), { scenery: A.bigScenery });

  /* =====================================================================================================
   * B. Mountain yard at golden hour
   * ===================================================================================================== */
  const B = (() => {
    const GRASS = "#b2a86a", TIMBER = "#8a6444", TIMBER_D = "#6a4a32", RUST = "#9b4a32", ROCK = "#a39088", ROCK_D = "#8a776f", WATER = "#5f8f96", SNOW = "#f1e2c8";
    const PINES = ["#3c5444", "#4d6a52", "#6a8a62", "#6a4a32"], PINES2 = ["#46583e", "#5a7048", "#7b9260", "#6a4a32"];
    const shadow = (x, y, w) => `<ellipse cx="${f1(x + w * 0.7)}" cy="${f1(y - 1)}" rx="${f1(w)}" ry="${f1(w * 0.26)}" fill="#9c925a"/>`;
    const tree = (x, y, k, alt) => shadow(x, y, 14 * k) + pine(x, y, k, alt ? PINES2 : PINES);
    const rock = (x, y, k) => T(x, y, path("M-13 0 L-11 -6 L-5 -11 L3 -12 L9 -8 L13 -2 L13 0 Z", ROCK, 1.6) + path("M3 -12 L9 -8 L13 -2 L13 0 L5 0 L6 -6 Z", ROCK_D) + path("M-11 -6 L-5 -11 L-2 -8 L-7 -5 Z", "#bcaca2"), k);
    function depot(x, y) {
      let s = rect(-4, 34, 96, 9, "#a8988a", 1.8, 1.5) + rect(4, 6, 80, 30, "#9a6a42", 2) + line("M4 11 H84 M4 16 H84 M4 21 H84 M4 26 H84 M4 31 H84", "#7e5434", 1.2);
      [11, 16, 21, 26, 31].forEach((yy) => { s += circ(4, yy - 2.5, 2.3, "#c89a6a", 0.9) + circ(84, yy - 2.5, 2.3, "#c89a6a", 0.9); });
      const win = (wx) => rect(wx, 14, 15, 12, "#f2c46a", 1.6, 1) + line(`M${wx + 7.5} 14 V26 M${wx} 20 H${wx + 15}`, TIMBER_D, 1.3);
      s += win(12) + win(61) + rect(37, 14, 14, 22, TIMBER_D, 1.6, 1) + circ(48, 25, 0.9, "#d6ae5a");
      s += path("M-4 8 L10 -14 L78 -14 L92 8 Z", RUST, 2);
      let cor = "";
      for (let xx = 4; xx < 88; xx += 6) cor += `M${f1(10 + (xx - 4) * 68 / 84)} -13 L${xx} 7 `;
      s += line(cor, "#82402b", 0.9) + line("M10 -14 H78", "#b4593c", 2);
      s += rect(66, -27, 10, 15, "#a8988a", 1.6) + line("M66 -21 H76", "#8a776f", 0.9) + rect(28, 0, 32, 7, TIMBER_D, 1.4, 1) + line("M32 3.5 H56", "#c89a6a", 1.2);
      return T(x, y, s);
    }
    function waterTank(x, y) {
      return T(x, y, line("M-15 0 L-11 -24 M15 0 L11 -24 M-13 -11 L13 -11 M-12 -12 L12 -1 M12 -12 L-12 -1", "#6a4a32", 2.8) +
        rect(-17, -48, 34, 26, "#9a6a42", 2, 2) + line("M-11 -47 V-23 M-5.5 -47 V-23 M0 -47 V-23 M5.5 -47 V-23 M11 -47 V-23", "#7e5434", 0.9) + line("M-17 -41 H17 M-17 -30 H17", "#3a3436", 1.8) +
        path("M-20 -48 L0 -60 L20 -48 Z", RUST, 2) + line("M17 -32 H25 V-23", "#3a3436", 2.6) + path("M23 -23 Q25 -19 27 -23 Z", "#3a3436", 1));
    }
    function logs(x, y) {
      let s = "";
      [[0, 0], [11, 0], [22, 0], [33, 0], [5.5, -9.5], [16.5, -9.5], [27.5, -9.5], [11, -19], [22, -19]].forEach(([lx, ly]) => { s += circ(lx, ly - 5.4, 5.4, "#c89a6a", 1.4) + circ(lx, ly - 5.4, 3, "none", 0, `stroke="#a87a4a" stroke-width="0.9"`) + circ(lx, ly - 5.4, 0.9, "#a87a4a"); });
      s += rect(46, -14, 26, 14, TIMBER, 1.5, 1) + line("M46 -9.4 H72 M46 -4.8 H72", TIMBER_D, 1) + rect(52, -20, 14, 6, TIMBER, 1.3, 1);
      s += lamp(84, 0, "#f6d06a", 1, "#3a3436");
      return T(x, y, s);
    }
    function scenery(geo, r) {
      const p = spots(geo);
      let s = rect(-40, -40, 480, 520, GRASS);
      s += patches([[30, 118, 26], [362, 210, 30], [330, 316, 34], [20, 236, 22], [210, 330, 24], [120, 400, 30], [270, 120, 16]], ["#a59b60", "#bdb37a"]);
      s += path("M-20 40 L20 14 L44 26 L80 2 L112 22 L150 -2 L186 20 L222 6 L258 24 L300 0 L340 22 L372 8 L420 30 L420 -20 L-20 -20 Z", "#8d7088", 1.6);
      s += path("M80 2 L70 9 L78 8 L84 12 L92 8 Z M150 -2 L139 6 L148 5 L154 9 L162 5 Z M300 0 L290 8 L298 7 L304 10 L311 6 Z", SNOW);
      s += path("M-20 44 L30 30 L70 38 L120 26 L170 36 L230 28 L290 38 L350 28 L420 36 L420 46 L-20 46 Z", "#6e5a6a", 1.4);
      s += path("M196 40 C200 70 194 92 204 108 C214 124 246 128 252 112 C258 98 236 86 234 66 L232 40 Z", "#9c7a52", 1.8);
      s += path("M204 42 C207 70 202 92 210 105 C218 116 240 118 244 110 C248 100 228 88 226 66 L226 42 Z", WATER);
      s += line("M212 70 C215 68 218 72 221 70 M214 98 C218 96 222 100 226 98 M222 110 C226 108 230 112 234 110", "#8fbcc0", 1.4);
      s += rock(252, 106, 0.7);
      [[100, 44, 0], [128, 44, 1], [264, 44, 0], [280, 44, 1], [380, 46, 0], [168, 44, 1], [344, 44, 0]].forEach(([x, y, a]) => { s += pine(x, y, 0.62, a ? PINES2 : PINES); });
      s += line("M198 72 V96 M210 72 V102 M222 72 V104 M234 72 V100 M198 76 L210 96 M210 76 L198 96 M210 76 L222 98 M222 76 L210 98 M222 76 L234 98 M234 76 L222 98", "#5a3e28", 2);
      s += rect(192, 43, 52, 30, TIMBER, 1.8, 1) + line("M192 47 H244 M192 69 H244", TIMBER_D, 1.2);
      s += depot(60, 90);
      s += waterTank(362, p.colY);
      s += logs(p.goods[0] - 18, p.goods[1] + 2);
      s += rock(178, 142, 0.8);
      if (p.two) s += tree(40, 322, 0.9, 0) + tree(296, 330, 0.8, 1) + rock(250, 320, 0.8);
      else {
        s += tree(22, 430, 0.85, 0) + tree(374, 432, 0.9, 1) + tree(352, 400, 0.7, 0) + tree(28, 236, 0.75, 1);
        if (!p.tt) s += rock(176, 300, 0.9);
      }
      s += dots(r, 16, [10, 180, 390, p.H - 14], ["#e0b04a", "#efe2c8", "#c97a6a"], 1.2);
      // a section gang's handcar on a short spur of rails, and a ridge of pines along the foot of the yard
      if (!p.two && !p.tt) s += T(110, 300, rect(-30, -2, 60, 4, "#6f6a6e", 1) + rect(-16, -12, 32, 9, TIMBER, 1.5, 1) + discWheel(-10, 3.4, "#2c2a2c", "#8e3a2c").replace(/cy="-3.4"/g, 'cy="-1"') + discWheel(10, 3.4, "#2c2a2c", "#8e3a2c").replace(/cy="-3.4"/g, 'cy="-1"') + line("M0 -12 V-20 M-8 -20 H8", "#3a3436", 1.8));
      if (!p.two) {
        const cx = p.tt ? 34 : 92, cy = p.tt ? 412 : 404;
        s += T(cx, cy, path("M-20 -18 C-16 -25 -6 -28 2 -26 C10 -28 18 -23 20 -18 Z", "#3a3436", 1.6) + rect(-24, -19, 48, 19, "#a0784e", 1.8, 1) + line("M-24 -13 H24 M-24 -7 H24 M-12 -19 V0 M0 -19 V0 M12 -19 V0", TIMBER_D, 1.1) + rect(-26, -21, 52, 3, TIMBER_D, 1.2, 1) +
          circ(-8, -21, 1.4, "#55505a") + circ(4, -24, 1.2, "#55505a") + circ(12, -19, 1.3, "#55505a") + rect(-28, -2, 6, 2, TIMBER_D) + (p.tt ? "" : lamp(36, 0, "#f6d06a", 0.8, "#3a3436")));
      }
      s += path(`M-20 ${p.H - 6} L30 ${p.H - 14} L80 ${p.H - 9} L140 ${p.H - 16} L200 ${p.H - 10} L260 ${p.H - 15} L330 ${p.H - 8} L420 ${p.H - 14} L420 ${p.H + 20} L-20 ${p.H + 20} Z`, "#9a8a52", 1.6);
      [[60, 0], [150, 1], [300, 0]].forEach(([x, a]) => { s += pine(x, p.H - 4, 0.6, a ? PINES2 : PINES); });
      return s;
    }
    function tunnel() {
      return path("M-30 12 C-4 4 30 8 44 24 C52 34 52 82 44 92 C30 108 -4 110 -30 102 Z", ROCK, 2) +
        path("M-30 12 C-4 4 30 8 44 24 C36 30 24 22 10 26 C-4 30 -18 22 -30 28 Z M18 90 C30 92 40 90 46 88 C36 102 10 106 -6 104 C4 98 10 92 18 90 Z", ROCK_D) +
        pine(-8, 30, 0.6, PINES) + pine(10, 22, 0.5, PINES2) +
        path("M14 40 C24 40 30 46 30 58 C30 70 24 76 14 76 L-30 76 L-30 40 Z", "#2e2a2e") +
        rect(30, 34, 7, 48, TIMBER, 1.8, 1) + rect(-30, 32, 68, 7, TIMBER, 1.8, 1) + rect(-30, 77, 68, 6, TIMBER, 1.8, 1) +
        path("M-30 12 C-4 4 30 8 44 24", "none", 0, `stroke="${O}" stroke-width="2"`);
    }
    function page(w, h) {
      const r = K.rng(4242);
      let s = rect(0, 0, w, h, "#e9a85c");
      const ridge = (y0, amp, step, fill, snow, seed) => {
        const rr = K.rng(seed);
        let d = `M-20 ${h}`, tops = "", up = true;
        for (let x = -20; x <= w + step; x += step * (0.7 + rr() * 0.6), up = !up) {
          const y = y0 + (up ? -amp * (0.6 + rr() * 0.5) : amp * rr() * 0.3);
          d += ` L${f1(x)} ${f1(y)}`;
          if (snow && up) tops += `M${f1(x - step * 0.2)} ${f1(y + amp * 0.2)} L${f1(x)} ${f1(y)} L${f1(x + step * 0.22)} ${f1(y + amp * 0.24)} L${f1(x + step * 0.06)} ${f1(y + amp * 0.16)} Z `;
        }
        return path(d + ` L${w + 20} ${h} Z`, fill, 2.4) + (tops ? path(tops, snow) : "");
      };
      s += ridge(h * 0.42, 70, 90, "#b9787a", SNOW, 3) + ridge(h * 0.58, 56, 70, "#8e5e70", "#e8cdb8", 5) + ridge(h * 0.72, 40, 60, "#6c4a5f", null, 7);
      for (let row = 0; row < 3; row++) {
        const y = h * (0.8 + row * 0.08);
        for (let x = -10 + (row % 2) * 18; x < w + 30; x += 34 + r() * 10) s += pine(x, y + r() * 10, 1.5 + row * 0.25 + r() * 0.4, row % 2 ? ["#33443c", "#43584a", "#566e58", "#4a3628"] : ["#3a4a3e", "#4d604e", "#62785c", "#4a3628"]);
      }
      return s;
    }
    function countryArt(RY) {
      const P = { sun: "#f7d68e", cloud: "#f4d6a6", far: "#b2a86a", near: "#a2985c", water: "#5f8f96", ripple: "#9fc4c8", bank: "#a99782", sleeper: "#6a4a32", rail: "#6f6a6e", platform: "#b9a284" };
      return country(RY, P, {
        sky: () => circ(318, 120, 40, "#f3c879") + circ(318, 120, 28, "#f7d68e", 2),
        back: () => path("M-40 190 L10 120 L40 140 L90 92 L130 132 L170 104 L220 140 L270 96 L320 136 L360 110 L440 150 L440 260 L-40 260 Z", "#8e5e70", 2) +
          path("M90 92 L78 104 L88 102 L94 108 L102 102 Z M270 96 L258 108 L268 106 L274 112 L282 106 Z M10 120 L2 130 L10 129 L16 134 Z", SNOW),
        trees: () => [[34, 214], [62, 220], [236, 222], [262, 218], [150, 176], [300, 166], [330, 172], [90, 180]].map(([x, y], i) => pine(x, y, 1, i % 2 ? PINES2 : PINES)).join(""),
        bridge: (RY2) => rect(112, RY2 + 10, 82, 4, TIMBER, 1.6) + line(`M118 ${RY2 + 14} V${RY2 + 44} M136 ${RY2 + 14} V${RY2 + 46} M154 ${RY2 + 14} V${RY2 + 48} M172 ${RY2 + 14} V${RY2 + 46} M190 ${RY2 + 14} V${RY2 + 44} M118 ${RY2 + 16} L136 ${RY2 + 40} M136 ${RY2 + 16} L118 ${RY2 + 40} M136 ${RY2 + 16} L154 ${RY2 + 42} M154 ${RY2 + 16} L136 ${RY2 + 42} M154 ${RY2 + 16} L172 ${RY2 + 42} M172 ${RY2 + 16} L154 ${RY2 + 42} M172 ${RY2 + 16} L190 ${RY2 + 40} M190 ${RY2 + 16} L172 ${RY2 + 40}`, "#5a3e28", 2.2),
        station: () => rect(0, 6, 58, 46, "#9a6a42", 2) + line("M0 12 H58 M0 18 H58 M0 24 H58 M0 30 H58 M0 36 H58 M0 42 H58 M0 48 H58", "#7e5434", 1.1) + path("M-6 9 L6 -11 L52 -11 L64 9 Z", RUST, 2) +
          rect(44, -22, 8, 12, "#a8988a", 1.4) + townSign(TIMBER_D, SNOW) + rect(9, 31, 13, 21, TIMBER_D, 1.6) + rect(34, 31, 15, 11, "#f2c46a", 1.5) + line("M41.5 31 V42", TIMBER_D, 1),
        front: () => `<path d="M222 300 H306 M222 310 H306" stroke="${TIMBER}" stroke-width="2.6" stroke-linecap="round"/>` + [226, 254, 282, 304].map((x) => rect(x - 2, 292, 4, 23, TIMBER_D, 1.4, 1)).join("") +
          flowers(["#e0b04a", "#efe2c8", "#c97a6a"], "#6a7a3a", "#9b4a32"),
      });
    }
    return {
      name: "B. Mountain yard, golden hour",
      cars: { red: { c: "#a8363a", d: "#7e262a", l: "#c4646a" }, blue: { c: "#4a6b9c", d: "#36506f", l: "#7690b2" }, yellow: { c: "#e6b348", d: "#b08430", l: "#f0cc80" },
        green: { c: "#557a45", d: "#3e5c32", l: "#7f9e6a" }, orange: { c: "#de843b", d: "#ae6128", l: "#efaa70" }, purple: { c: "#8a4c7a", d: "#66385a", l: "#ad78a0" } },
      car: boxB, engine: engB, side: sideB, sideCar: sideBoxB, scenery, tunnel, page, countryArt,
      track: { edge: O, bed: "#a99782", stones: "#8c7a66", stones2: "#c6b49a", sleeper: "#664630", dash: "3.4 4.4", rail: "#6f6a6e", railTop: "#e8bf7c" },
      bay: "#f3e3bf", plaque: { bg: "#f3e3bf", edge: O, inner: "#c89a6a", ink: "#5a3a22", rx: 1.5 },
      buffer: () => rect(-9, -11, 3, 22, "#5e4029", 1) + rect(-6.4, -13, 8, 26, "#7a5638", 1.8, 1) + rect(-0.6, -13, 2.6, 26, "#e9d6a8", 1.2, 0.6) + line("M-6.4 -6 H-0.6 M-6.4 6 H-0.6", "#3a3436", 1.4) + circ(-3.4, 0, 2.2, "#d9533f", 1),
      pitDraw: (x, y, r) => {
        let pl = "";
        for (let a = 0; a < 360; a += 12) { const t = a * Math.PI / 180; pl += `M${f1(x + Math.cos(t) * (r - 1))} ${f1(y + Math.sin(t) * (r - 1))} L${f1(x + Math.cos(t) * (r + 2))} ${f1(y + Math.sin(t) * (r + 2))} `; }
        return circ(x, y, r + 2, TIMBER, 2.2) + line(pl, TIMBER_D, 0.9) + circ(x, y, r - 1, "#c2b088", 1.4) + circ(x, y, r - 4, "none", 0, `stroke="#6f6a6e" stroke-width="2.4"`) + circ(x, y, 5, "#3a3436", 1.4);
      },
      bridge: { deck: "#a88a62", planks: "#8a6c48", rail: "#4f4a4e", end: "#3a3436" },
      button: { plate: "#dba740", ring: "#ecc677", ink: "#3f2a18" },
      signal: { post: "#4a3a30", arm: "#a63d33", armBand: SNOW, lampOff: "#c8473a" },
      puff: "#efe6d6",
      country: { sky: "#eeb066", rail: "#6f6a6e" },
      how: { grass: GRASS, pad: "#a59b60", padEdge: "#958c56", label: "#4a3428", sign: "#5a4030", signLine: "#9a6a42", lampOff: "#3e2e24" },
      css: { "--wall": "#c97f45", "--board-ledge": "#6e4c34", "--sign": "#5a4030", "--sign-line": "#9a6a42", "--sign-to": "#f2c46a", "--sign-par": "#e8d3b0", "--sign-lamp": "#3e2e24" },
      hf: { "--hf-title": "#8a3e2a", "--hf-shadow": "#f2c46a" },
      cover: "#c97f45",
    };
  })();

  /* =====================================================================================================
   * C. Harbour freight
   * ===================================================================================================== */
  const C = (() => {
    const QUAY = "#d6ab78", QUAY_D = "#c99d6c", SEA = "#3f7f86", SEA_L = "#6fa5a8", RENDER = "#e9dbbd", TILE = "#b8603f", TILE_D = "#9e4e33", NAVY = "#2f4a6a", CRANE = "#36575e";
    function office(x, y) {
      let s = rect(-4, 34, 96, 9, "#b5a184", 1.8, 1.5) + rect(4, 6, 80, 30, RENDER, 2);
      const port = (cx) => circ(cx, 20, 6, "#d6ae5a", 1.5) + circ(cx, 20, 4.2, "#6d9aa0", 1) + line(`M${cx - 4.2} 20 H${cx + 4.2}`, "#d6ae5a", 0.8);
      s += port(20) + port(72) + rect(37, 14, 14, 22, NAVY, 1.6, 1) + line("M44 14 V36", "#22364e", 1) + circ(48.4, 26, 0.9, "#d6ae5a");
      s += path("M-2 8 L12 -14 L76 -14 L90 8 Z", TILE, 2);
      let sc = "";
      for (let yy = -8; yy <= 4; yy += 6) { const half = 32 + (yy + 14) * 0.64; for (let xx = 44 - half + 3; xx < 44 + half - 6; xx += 6) sc += `M${f1(xx)} ${yy} q3 3 6 0 `; }
      s += line(sc, TILE_D, 1) + line("M12 -14 H76", "#c97a58", 2);
      s += circ(59, 25, 4.6, "#c0573f", 1.3) + circ(59, 25, 2.2, RENDER, 1);
      s += line("M70 -14 V-38", "#5a4a44", 1.6) + path("M70 -38 L84 -34.5 L70 -31 Z", "#2f7f86", 1.2);
      return T(x, y, s);
    }
    function crane(x, y) {
      let lat = "";
      for (let k = 0; k < 5; k++) { const a = k / 5, b = (k + 1) / 5; lat += `M${f1(6 + a * 16)} ${f1(-58 - a * 50)} L${f1(14 + b * 14)} ${f1(-54 - b * 52)} `; }
      return T(x, y, path("M-18 0 L-8 -38 H8 L18 0 H12 L4 -30 H-4 L-12 0 Z", CRANE, 1.8) + line("M-14 -12 H14", CRANE, 2) +
        line("M6 -58 L22 -108 M14 -54 L28 -106 M22 -108 L28 -106", CRANE, 2.4) + line(lat, CRANE, 1.2) + line("M25 -107 V-84", "#3a3436", 1) + path("M22.4 -84 H27.6 L25 -79.6 Z", "#d4a23a", 1) +
        rect(-14, -56, 28, 19, "#e4d2ad", 1.8, 2) + rect(-10, -52, 12, 8, "#6d9aa0", 1.3, 1) + rect(-16, -59, 32, 4, CRANE, 1.4, 1));
    }
    function stack(x, y) {
      const box = (bx, by, w, c, d) => rect(bx, by, w, 15, c, 1.6, 1) + line(Array.from({ length: Math.floor(w / 3.4) - 1 }, (_, k) => `M${f1(bx + 3 + k * 3.4)} ${by + 2} V${by + 13}`).join(" "), d, 0.8);
      let s = box(0, -15, 40, "#8d9ca2", "#76868c") + box(42, -15, 40, "#a07a62", "#86644e") + box(18, -30, 40, "#9aa29a", "#808a82");
      s += circ(94, -5, 6, "#c2a26a", 1.4) + circ(94, -5, 3.6, "none", 0, `stroke="#a08450" stroke-width="1.2"`) + circ(94, -5, 1.4, "#a08450");
      s += rect(104, -8, 16, 8, "#5f7f86", 1.3, 1) + rect(106, -15, 12, 7, "#5f7f86", 1.3, 1) + line("M104 -4 H120", "#4d6a70", 0.8);
      return T(x, y, s);
    }
    const bollard = (x, y) => T(x, y, rect(-3.4, -6, 6.8, 6, IRON, 1.3, 1.5) + rect(-4.8, -8, 9.6, 2.6, IRON, 1.2, 1.2));
    function boat(x, y) {
      return T(x, y, path("M-30 0 C-30 -8 -22 -11 -8 -11 H24 L34 0 L24 11 H-8 C-22 11 -30 8 -30 0 Z", NAVY, 1.8) + path("M-26 0 C-26 -6 -20 -8 -8 -8 H22 L29 0 L22 8 H-8 C-20 8 -26 6 -26 0 Z", "#d9c49b") +
        rect(-14, -6, 16, 12, RENDER, 1.4, 1.5) + rect(-11, -4, 5, 3.4, "#6d9aa0", 0.8) + circ(12, 0, 1.6, "#5a4a44", 1));
    }
    function scenery(geo, r) {
      const p = spots(geo);
      let s = rect(-40, -40, 480, 520, QUAY);
      s += patches([[30, 118, 26], [362, 210, 30], [330, 316, 34], [20, 236, 22], [210, 330, 24], [120, 400, 30]], [QUAY_D, "#dfb886"]);
      // a few iron drain covers set in the paving
      [[120, 206], [100, 392]].forEach(([x, y]) => { if (!(p.two && y > 330)) s += circ(x, y, 5, "#8a7a68", 1.2) + line(`M${x - 3} ${y} H${x + 3} M${x} ${y - 3} V${y + 3}`, "#6e6052", 0.9); });
      s += rect(-40, -40, 480, 76, SEA);
      let rip = "";
      for (let i = 0; i < 16; i++) { const x = r() * 400, y = 4 + r() * 26; rip += `M${f1(x)} ${f1(y)} q3 -2.4 6 0 q3 2.4 6 0 `; }
      s += line(rip, SEA_L, 1.3) + boat(250, 17);
      s += rect(-40, 34, 480, 8, "#b5a184", 1.6) + line("M20 34 V42 M70 34 V42 M120 34 V42 M170 34 V42 M220 34 V42 M270 34 V42 M320 34 V42 M370 34 V42", "#9c8a6e", 1);
      s += bollard(150, 40) + bollard(340, 40) + bollard(388, 40);
      s += office(60, 90);
      s += crane(362, p.colY);
      s += stack(p.goods[0] - 30, p.goods[1] + 2);
      s += lamp(168, 146, "#f2d38a", 1, "#2f3a44") + lamp(254, 146, "#f2d38a", 1, "#2f3a44");
      s += T(212, 142, rect(-14, -12, 28, 12, "#c2a26a", 1.4, 1) + line("M-14 -6 H14 M-7 -12 V0 M7 -12 V0", "#a08450", 0.9));
      s += T(300, 134, rect(-9, -12, 18, 12, "#5f7f86", 1.3, 1) + rect(-6, -18, 12, 6, "#5f7f86", 1.3, 1) + line("M-9 -6 H9", "#4d6a70", 0.8));
      if (p.two) s += bollard(40, 320) + T(290, 330, rect(-14, -12, 28, 12, "#c2a26a", 1.4, 1));
      else s += bollard(388, 400) + T(30, 236, circ(0, -5, 6, "#c2a26a", 1.4) + circ(0, -5, 3.6, "none", 0, `stroke="#a08450" stroke-width="1.2"`));
      // a harbour kiosk and fish crates between the lower sidings; the water again along the foot, past a stone edge
      if (!p.two) {
        s += T(40, 306, rect(-13, -18, 26, 18, "#5f7f86", 1.6, 1) + rect(-9, -14, 10, 7, "#f2d38a", 1.2) + path("M-16 -18 H16 L13 -23 H-13 Z", TILE, 1.4) + rect(4, -12, 6, 12, NAVY, 1.1));
        if (!p.tt) s += T(150, 304, rect(-16, -8, 14, 8, "#5f7f86", 1.3, 1) + rect(0, -8, 14, 8, "#c2a26a", 1.3, 1) + rect(-8, -15, 14, 7, "#5f7f86", 1.3, 1) + line("M-16 -4 H14", "#4d6a70", 0.8)) + bollard(196, 300);
      }
      const yb = p.H - 14;
      s += rect(-40, yb, 480, 40, SEA) + rect(-40, yb - 6, 480, 7, "#b5a184", 1.6);
      s += line(`M30 ${yb + 9} q3 -2.4 6 0 q3 2.4 6 0 M160 ${yb + 10} q3 -2.4 6 0 q3 2.4 6 0 M300 ${yb + 8} q3 -2.4 6 0 q3 2.4 6 0`, SEA_L, 1.3);
      [70, 180, 330].forEach((x) => { s += bollard(x, yb - 2); });
      return s;
    }
    function tunnel() {
      let cor = "";
      for (let x = -26; x < 30; x += 4) cor += `M${x} 12 V104 `;
      return path("M-30 8 H38 L46 18 V98 L38 108 H-30 Z", "#7f8f8c", 2) + line(cor, "#6c7c7a", 1) +
        rect(28, 26, 20, 64, RENDER, 2, 1) + rect(-30, 38, 66, 40, "#5e4636") + rect(-30, 38, 66, 6, "#8a9a96") + line("M-30 40 H36 M-30 42 H36", "#6c7c7a", 0.8) +
        rect(31, 36, 6, 44, "#8a6a4a", 1.6, 1) + line("M-30 38 H36 V78 H-30", O, 1.6) + rect(30, 28, 16, 6, NAVY, 1.2, 1) +
        path("M-30 8 H38 L46 18", "none", 0, `stroke="${O}" stroke-width="2"`);
    }
    function page(w, h) {
      const r = K.rng(99);
      const sky = h * 0.33;
      let s = rect(0, 0, w, h, SEA) + rect(0, 0, w, sky, "#f0c08a");
      s += path(`M-20 ${sky + 6} C${w * 0.2} ${sky - 50} ${w * 0.5} ${sky - 36} ${w * 0.7} ${sky - 10} C${w * 0.8} ${sky + 2} ${w * 0.9} ${sky - 4} ${w + 20} ${sky} L${w + 20} ${sky + 14} L-20 ${sky + 14} Z`, "#a7a36a", 2.4);
      for (let i = 0; i < 12; i++) {
        const x = w * 0.04 + i * w * 0.05 + r() * 8, base = sky + 6 - Math.sin((i / 12) * Math.PI) * 30 + r() * 6;
        s += rect(x, base - 14, 16, 14, i % 3 ? RENDER : "#e2c79a", 1.6) + path(`M${f1(x - 2)} ${f1(base - 14)} L${f1(x + 8)} ${f1(base - 22)} L${f1(x + 18)} ${f1(base - 14)} Z`, TILE, 1.6) + rect(x + 5, base - 10, 5, 5, "#6d9aa0", 1);
      }
      const lx = w * 0.88, ly = sky + 10;
      s += `<g transform="translate(${f1(lx)} ${f1(ly)}) scale(0.7) translate(${f1(-lx)} ${f1(-ly)})">` + path(`M${lx - 9} ${ly} L${lx - 6} ${ly - 56} H${lx + 6} L${lx + 9} ${ly} Z`, RENDER, 2.2) + rect(lx - 7.4, ly - 38, 14.8, 8, "#c0573f") + rect(lx - 6.2, ly - 20, 12.4, 8, "#c0573f") +
        rect(lx - 8, ly - 66, 16, 10, "#f6d48e", 2) + path(`M${lx - 10} ${ly - 66} L${lx} ${ly - 76} L${lx + 10} ${ly - 66} Z`, "#c0573f", 2) + `</g>`;
      let rip = "";
      for (let i = 0; i < Math.ceil((w * h) / 6000); i++) { const x = r() * w, y = sky + 20 + r() * (h - sky - 20); rip += `M${f1(x)} ${f1(y)} q5 -4 10 0 q5 4 10 0 `; }
      s += line(rip, SEA_L, 2.2);
      s += T(w * 0.62, sky + 40, path("M-6 0 L-4 -12 H4 L6 0 Z", "#c0573f", 1.8) + rect(-5, -7, 10, 3, "#efe3c6") + line("M0 -12 V-17", "#5a4a44", 1.4) + circ(0, -18, 2, "#d8aa45", 1));
      [[0.16, 0.905, 1], [0.84, 0.865, 0.66]].forEach(([fx, fy, k], i) => {
        const x0 = fx * w, y0 = fy * h;
        s += `<g transform="translate(${f1(x0)} ${f1(y0)}) scale(${k})">`;
        const x = 0, y = 0;
        s += path(`M${x - 22} ${y} H${x + 22} L${x + 16} ${y + 9} H${x - 16} Z`, i % 2 ? NAVY : "#b8603f", 2) + line(`M${x} ${y} V${y - 44}`, "#5a4a44", 2) + path(`M${x + 2} ${y - 42} L${x + 2} ${y - 4} L${x + 22} ${y - 4} Z`, "#efe3c6", 2) + path(`M${x - 2} ${y - 36} L${x - 2} ${y - 4} L${x - 16} ${y - 4} Z`, "#e8d3a8", 2) + `</g>`;
      });
      return s;
    }
    function countryArt(RY) {
      const P = { sun: "#f6d48e", cloud: "#f6e6cc", far: "#b9b06e", near: "#a3a862", water: "#4f8f96", ripple: "#9fc8cc", bank: "#a39a8c", sleeper: "#5e5248", rail: "#77787e", stone: "#cdb48c", platform: "#c9b48c" };
      return country(RY, P, {
        back: () => rect(-40, 150, 480, 60, SEA, 2) + line("M20 170 q5 -3 10 0 q5 3 10 0 M180 160 q5 -3 10 0 q5 3 10 0 M300 180 q5 -3 10 0 q5 3 10 0", SEA_L, 1.6) +
          T(360, 160, path("M-6 0 L-4 -36 H4 L6 0 Z", RENDER, 1.8) + rect(-5, -24, 10, 5, "#c0573f") + rect(-5.6, -42, 11.2, 6, "#f6d48e", 1.6) + path("M-7 -42 L0 -49 L7 -42 Z", "#c0573f", 1.6)) +
          "",
        trees: () => [[34, 214, "#6f8a4c"], [62, 220, "#7d9a56"], [262, 218, "#6f8a4c"], [300, 166, "#7d9a56"]].map(([x, y, c]) => broadleaf(x, y, 0.9, ["#5f7a44", c, "#9cb070", "#8a5c3c"])).join(""),
        station: () => rect(0, 6, 58, 46, RENDER, 2) + path("M-6 9 L6 -11 L52 -11 L64 9 Z", TILE, 2) + line("M3 3 q3 3 6 0 q3 3 6 0 q3 3 6 0 q3 3 6 0 q3 3 6 0 q3 3 6 0 q3 3 6 0 q3 3 6 0 M8 -4 q3 3 6 0 q3 3 6 0 q3 3 6 0 q3 3 6 0 q3 3 6 0 q3 3 6 0 q3 3 6 0", TILE_D, 1) +
          townSign(NAVY, "#f1e6cc") + rect(9, 31, 13, 21, NAVY, 1.6) + circ(41.5, 38, 6, "#d6ae5a", 1.4) + circ(41.5, 38, 4.2, "#6d9aa0", 1),
        front: () => [226, 254, 282, 304].map((x) => rect(x - 2.4, 292, 4.8, 22, "#8a6a4a", 1.4, 1.6)).join("") + line("M226 298 Q240 304 254 298 Q268 304 282 298 Q293 304 304 298", "#c2a26a", 2) +
          flowers(["#c0573f", "#efe3c6", "#d8aa45"], "#6a8a4a", "#d8aa45"),
      });
    }
    return {
      name: "C. Harbour freight",
      cars: { red: { c: "#b9533d", d: "#8e3d2c", l: "#d07a64" }, blue: { c: "#3f74b4", d: "#2d5688", l: "#7099c8" }, yellow: { c: "#d8aa45", d: "#ad852e", l: "#ebc97c" },
        green: { c: "#4f8564", d: "#3a644a", l: "#7aa58a" }, orange: { c: "#e08a40", d: "#b0672c", l: "#f0ae74" }, purple: { c: "#8a4f7e", d: "#673a5e", l: "#ad7aa2" } },
      car: contC, engine: engC, side: sideC, sideCar: sideContC, scenery, tunnel, page, countryArt,
      track: { edge: O, bed: "#a39a8c", stones: "#8a8174", stones2: "#c2b8a8", sleeper: "#5e5248", dash: "3.6 4.6", rail: "#77787e", railTop: "#c4c2c0" },
      bay: "#f1e6cc", plaque: { bg: NAVY, edge: O, inner: "#d8aa45", ink: "#f1e6cc", rx: 2 },
      buffer: () => rect(-9, -11, 4, 22, IRON, 1.3) + rect(-6, -14.5, 6.6, 29, "#d4a23a", 1.8, 1) + rect(0.4, -9, 2.6, 4, IRON, 0.9) + rect(0.4, 5, 2.6, 4, IRON, 0.9) + circ(-2.7, 0, 1.9, "#d9533f", 1),
      pitDraw: (x, y, r) => circ(x, y, r + 2, "#b2a898", 2.2) + circ(x, y, r - 1, "#8e8679", 1.4) + circ(x, y, r - 4, "none", 0, `stroke="#77787e" stroke-width="2.4"`) + circ(x, y, 5, "#45444a", 1.4),
      bridge: { deck: "#6f6a66", planks: "#5f5a56", rail: "#b6b4b0", end: "#d4a23a" },
      button: { plate: "#d8aa45", ring: "#efcf80", ink: "#2f2a24" },
      signal: { post: IRON, arm: "#b9533d", armBand: "#efe8dc", lampOff: "#c8473a" },
      puff: "#e6e2da",
      country: { sky: "#f0c896", rail: "#77787e" },
      how: { grass: QUAY, pad: QUAY_D, padEdge: "#a88e66", label: "#4a3a2a", sign: NAVY, signLine: "#d8aa45", lampOff: "#22364e" },
      css: { "--wall": "#3f7a84", "--board-ledge": "#2f5a62", "--sign": NAVY, "--sign-line": "#d8aa45", "--sign-to": "#f1d08a", "--sign-par": "#d8e2e6", "--sign-lamp": "#22364e" },
      hf: { "--hf-title": "#b9533d", "--hf-shadow": "#f1d08a" },
      cover: "#3f7a84",
    };
  })();

  return { A, A1, A2, A3, B, C };
};
