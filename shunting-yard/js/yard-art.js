/* Baba's Rail Yard, the 2027 yard (Jaime, 2027-01-02: bigger trains, a fuller layout, loved ground). The sidings stand
 * upright; the main line runs along the bottom past the station, up the right side and over the top. Every car carries
 * its own load. This file replaces art.js's yard, cars, engine, station board, page and countryside; the small house
 * parts (marks, tickets, Baba's own drawing, the side-view engine) still come from art.js. Flat fills, house outline. */
(function () {
  "use strict";
  const ART = window.ART, OLD = Object.assign({}, ART), O = ART.O;
  const W = 400, H = 480, P = 80, CAR = 74, ENG = 92, GAP = 5, CAB_X = 27.5;
  const n = (v) => (+v).toFixed(1);
  let seed = 7; const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const T = (x, y, s, k = 1, a = 0) => `<g transform="translate(${n(x)} ${n(y)})${a ? ` rotate(${n(a)})` : ""}${k !== 1 ? ` scale(${k})` : ""}">${s}</g>`;
  const rc = (x, y, w, h, f, sw = 0, r = 0, e = "") => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${f}"${sw ? ` stroke="${O}" stroke-width="${sw}"` : ""} ${e}/>`;
  const ci = (x, y, r, f, sw = 0) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}"${sw ? ` stroke="${O}" stroke-width="${sw}"` : ""}/>`;
  const el = (x, y, a, b, f, sw = 0) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="${f}"${sw ? ` stroke="${O}" stroke-width="${sw}"` : ""}/>`;
  const pa = (d, f, sw = 0) => `<path d="${d}" fill="${f}"${sw ? ` stroke="${O}" stroke-width="${sw}" stroke-linejoin="round"` : ""}/>`;
  const ln = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

  /* ----- planting ----- */
  const tuft = (x, y, k = 1, c = "#6fa04c", l = "#98c86c") => T(x, y, pa("M-6 0 Q-7 -5 -9 -8 Q-4 -6 -3.4 -2 Q-3.6 -8 -2 -12 Q0 -7 0 -2 Q1.4 -8 4 -10 Q3.6 -5 3 -1.6 Q5 -5 8.6 -6 Q6.6 -2 5.6 0 Z", c) + ln("M-1.6 -2 L-2 -8 M2 -2 L3 -6.5", l, 1), k);
  const bloom = (x, y, c, m = "#ffe08a", r = 1.9) => { let s = ""; for (let p = 0; p < 5; p++) { const a = p * 1.2566 - 1.57; s += ci(x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r * 1.2, r, c); } return s + ci(x, y, r * 0.8, m); };
  const clump = (x, y, c, k = 1) => T(x, y, tuft(-6, 2, 0.8) + tuft(6, 3, 0.75) + tuft(0, 5, 0.8) + [[-7, -5], [0, -9], [7, -5], [-2, -2], [5, 1], [-8, 2]].map(([a, b]) => bloom(a, b, c)).join(""), k);
  const bush = (x, y, k = 1, f = "") => T(x, y, el(0, 1, 17, 4, "#5e8a45") + pa("M-15 0 C-20 -7 -13 -13 -9 -11 C-8 -19 5 -20 7 -13 C13 -15 19 -7 15 0 Z", "#6aa258", 1.9) + pa("M-11 -4 C-12 -9 -7 -11 -5 -8 C-3 -14 4 -14 5 -10 C1 -10 -1 -7 -2 -5 C-5 -7 -9 -6 -11 -4 Z", "#8cc070") + (f ? [[-9, -5], [-1, -12], [8, -8], [3, -4]].map(([a, b]) => bloom(a, b, f, "#fff1c4", 1.5)).join("") : ""), k);
  const stone = (x, y, k = 1) => T(x, y, pa("M-9 0 C-11 -5 -6 -9 -1 -8.5 C5 -9 10 -5 9 0 Z", "#cfc6b4", 1.7) + pa("M-6 -4 C-5 -7 0 -7.4 3 -6.4 C0 -5.6 -3 -5 -6 -4 Z", "#e9e2d2"), k);
  const pine = (x, y, k = 1, c = "#4f8560", l = "#6ca576") => T(x, y, el(0, 0, 13, 3.4, "rgba(70,70,40,.22)") + rc(-2.6, -8, 5.2, 8, "#8a5f3f", 1.5) +
    [[0, 15, 15], [-9, 12.4, 14], [-18, 9.4, 15]].map(([y0, w, h]) => pa(`M${-w} ${y0 - 6} Q${-w * 0.6} ${y0 - 3} ${-w * 0.45} ${y0 - 5.4} Q${-w * 0.2} ${y0 - 2.4} 0 ${y0 - 4.6} Q${w * 0.25} ${y0 - 2.4} ${w * 0.45} ${y0 - 5.4} Q${w * 0.7} ${y0 - 3} ${w} ${y0 - 6} Q${w * 0.35} ${y0 - 10} 0 ${y0 - 6 - h} Q${-w * 0.35} ${y0 - 10} ${-w} ${y0 - 6} Z`, c, 1.7) + pa(`M${-w * 0.62} ${y0 - 7.4} Q${-w * 0.24} ${y0 - 11} -0.6 ${y0 - 3 - h} L-1 ${y0 - 9} Q${-w * 0.3} ${y0 - 6.8} ${-w * 0.62} ${y0 - 7.4} Z`, l)).join(""), k);

  /* ----- the cars, seen from above, front to the left; 74 long, 41 wide ----- */
  const LIV = {
    red: { c: "#cf4b3f", d: "#a5352d", l: "#e5786a", in: "#7d2b25" }, blue: { c: "#3f7fc0", d: "#2e619a", l: "#7cb0e2", in: "#26496f" },
    yellow: { c: "#eeb63a", d: "#c98f22", l: "#fbd98a", in: "#8a6220" }, green: { c: "#3f9a66", d: "#2c764c", l: "#7cc597", in: "#225a3a" },
    orange: { c: "#ee8434", d: "#c5641f", l: "#f9b47c", in: "#8c471a" }, purple: { c: "#8457b5", d: "#653f92", l: "#b593dc", in: "#4a2d70" },
  };
  const duck = (x, y, k, f) => T(x, y, `<g transform="scale(${f ? -1 : 1} 1)">` + pa("M-9 2 C-10.5 -2 -9.5 -4 -7.5 -3 C-4 -1 -2 -1.4 0 -2.4 L7 -1 C10 3 7 8.4 0 8.4 C-6 8.4 -8.6 6 -9 2 Z", "#ffd63f", 1.3) + ci(3.4, -4.6, 5, "#ffd63f", 1.3) + pa("M-1 -0.8 Q3 1.6 7 -0.8 L6 3 H0 Z", "#ffd63f") + pa("M7.4 -5.4 Q12 -5.4 12 -3.6 Q10 -2 7.2 -2.6 Z", "#f2803a", 1.1) + ci(4.8, -6, 1.05, "#4a3226") + ln("M-5 3.4 Q-2 6 1.4 3.2", "#dda21c", 1.3) + el(1.4, -7.4, 1.6, 0.9, "#fff1a8") + `</g>`, k);
  const X3 = [-20.6, 0, 20.6];
  // every load sits right way up whichever way its car points: app.js sets --a (the car's turn, undone) on each car
  const U = (x, y, s, k = 1) => T(x, y, `<g style="transform:rotate(var(--a,0deg))">${s}</g>`, k);
  const LOAD = {   // Jaime's picks, 2027-01-02
    red: () => [["#e5483c", "#ffe9a8"], ["#fff1d6", "#e5483c"], ["#e5483c", "#ffe9a8"]].map(([c, r], i) => U(X3[i], 0.6, rc(-9.4, -8.4, 18.8, 19, c, 1.4, 2) + rc(-1.9, -8.4, 3.8, 19, r, 0.9) + rc(-9.4, -0.6, 18.8, 3.6, r, 0.9) + pa("M0 -8 C-7 -14.6 -10 -7.6 0 -8 C10 -7.6 7 -14.6 0 -8 Z", r, 1.2) + ci(0, -8.2, 1.8, r, 1), 0.92)).join(""),
    blue: () => [-21, 0, 21].map((x, q) => rc(x - 9.4, -13, 18.8, 26, "#e2c08a", 1.4, 2) + rc(x - 7.2, -10.8, 14.4, 21.6, "#e4f5fa", 0.8, 1.4) + [[-4, -8], [4, 7], [-4.4, 6], [4.6, -7.6]].map(([a, b]) => rc(x + a - 2, b - 2, 4, 4, "#c3e4ef", 0, 1)).join("") + [[-3.2, -1, 1], [3.4, 1, -1]].map(([a, b, f]) => T(x + a, b, pa("M0 -8 C4 -5 3.6 2 0.9 5 L3.4 9 Q0 7.6 -3.4 9 L-0.9 5 C-3.6 2 -4 -5 0 -8 Z", (q + (f > 0)) % 2 ? "#6f9fc4" : "#f08a72", 1.1) + ci(0, -4.6, 0.9, "#3a2c28") + ln("M-1.6 -0.6 Q0 0.8 1.6 -0.6 M-1.4 2 Q0 3.2 1.4 2", "#fff4e4", 0.8), 1, f > 0 ? 0 : 180)).join("")).join(""),
    yellow: () => X3.map((x, i) => i === 1 ? U(x, 0, pa("M-9.4 10 L-9.4 -1 L8.4 -11 Q11 -3 9.8 10 Z", "#ffd455", 1.4) + pa("M-9.4 -1 L8.4 -11 Q10.2 -6 10.3 -1 Z", "#ffe89a", 1.2) + ci(-3.8, 5, 2.3, "#e5a92c", 0.8) + ci(4, 3.2, 1.7, "#e5a92c", 0.8) + ci(5, 7.8, 1, "#e5a92c")) : U(x, 0, ci(0, 0, 11, "#ffc83d", 1.5) + ci(0, 0, 8.2, "#ffdd7c") + ci(-3, -2, 1.8, "#e5a92c") + ci(3.4, 1.8, 2.2, "#e5a92c") + ci(-1, 4.6, 1.3, "#e5a92c") + ln("M-6 -4 Q-3 -7.4 1 -7", "#fff4c8", 1.5))).join(""),
    green: () => X3.map((x) => U(x, 0.4, el(-5.6, 9, 4, 2.6, "#62ad52", 1.2) + el(5.6, 9, 4, 2.6, "#62ad52", 1.2) + el(0, 2, 10, 8.4, "#7cc665", 1.5) + el(0, 5.6, 6, 4.2, "#d5efae") + ci(-5, -6.6, 4, "#7cc665", 1.3) + ci(5, -6.6, 4, "#7cc665", 1.3) + ci(-5, -6.8, 2.5, "#fffaf0") + ci(5, -6.8, 2.5, "#fffaf0") + ci(-4.8, -6.6, 1.5, "#4a3226") + ci(5.2, -6.6, 1.5, "#4a3226") + ln("M-3.4 0.2 Q0 3 3.4 0.2", O, 1.3) + ci(-6.8, 0.4, 1.4, "#ffb0c0") + ci(6.8, 0.4, 1.4, "#ffb0c0"))).join(""),
    orange: () => [[-21.4, -4], [0, -5], [21.4, -4], [-10.8, 5], [10.8, 5]].map(([x, y], i) => U(x, y, i === 1 || i === 3 ? ci(0, 0, 8.4, "#f58b2e", 1.4) + ci(0, 0, 6.7, "#fff0cf") + Array.from({ length: 8 }, (_, a) => `<g transform="rotate(${a * 45})">${pa("M0 -0.8 L2.1 -5 Q0 -6.6 -2.1 -5 Z", "#ffa63f")}</g>`).join("") : ci(0, 0, 8.4, "#f9952f", 1.4) + ln("M-5 -3 Q-3.4 -5.8 -0.4 -6", "#ffd29a", 1.6) + ci(0.6, -1, 1.2, "#b56a1e") + pa("M1.4 -2 Q4 -7.6 8 -5.6 Q6.4 -1.6 1.4 -2 Z", "#6fa044", 1))).join(""),
    purple: () => X3.map((x) => U(x, 0.2, rc(-8.4, -6, 16.8, 17.6, "#8a4fc0", 1.4, 4) + rc(-6.6, -4.4, 3, 13.4, "#c6a2ea", 0, 1.5) + rc(-5.4, -0.4, 12, 8, "#fff6e0", 1, 1.4) + ci(-1, 3.8, 1.8, "#7a45ac") + ci(2.2, 3.8, 1.8, "#7a45ac") + ci(0.6, 1.8, 1.8, "#9a63d0") + pa("M-9.4 -5.4 L-7.6 -12 H7.6 L9.4 -5.4 Q0 -2.8 -9.4 -5.4 Z", "#fff1d6", 1.3) + ln("M-8.4 -7.6 H8.4", "#e5727f", 1.5), 0.92)).join(""),
  };
  const wheels = (L) => [-L * 0.29, L * 0.29].map((x) => [-21.4, 17.4].map((y) => rc(x - 8, y, 16, 4, "#4a4243", 1.3, 1.6)).join("")).join("");
  const carOf = (c) => { const k = LIV[c]; return rc(-41, -2.4, 82, 4.8, "#4a4243", 1.2, 1.6) + wheels(74) +
    rc(-36, -19.4, 72, 38.8, k.c, 2.2, 4, 'class="cbody"') + rc(-33.6, -17, 67.2, 4, k.l, 0, 2) + ln("M-35 15.6 H35", k.d, 2) + rc(-31.4, -14.6, 62.8, 29.2, k.in, 1.3, 2.4) +
    LOAD[c]() + [-34, 34].map((x) => [-16.8, 16.8].map((y) => ci(x, y, 1, k.d)).join("")).join(""); };
  
  const engine = () => {
    const G = "#2f7254", GD = "#235841", GL = "#5fa583", GO = "#e9bf58", RD = "#c9483c";
    return rc(40, -2.4, 11, 4.8, "#4a4243", 1.2, 1.6) + [-22, -4, 26].map((x) => [-23, 18.6].map((y) => rc(x - 8, y, 16, 4.4, "#4a4243", 1.3, 1.8)).join("")).join("") +
      pa("M-45 -18 L-56 -3 V3 L-45 18 Z", RD, 2) + ln("M-47 -11 L-53 -2 M-47 11 L-53 2 M-46.6 -4 L-54 0 L-46.6 4", "#f0a08c", 1.3) +
      rc(-46, -20.6, 91, 41.2, "#3b3a3e", 2.2, 4) + rc(-43.6, -18.4, 86, 36.8, "none", 0, 3, `stroke="${RD}" stroke-width="1.5"`) +
      rc(-44, -14, 54, 28, G, 2.2, 12) + pa("M-32 -11 H8 V-7 H-36 Q-36 -10.4 -32 -11 Z", GL) + pa("M-36 9 H8 V12.6 H-32 Q-35 12 -36 9 Z", GD) +
      pa("M-32 -14 Q-44 -14 -44 -2 V2 Q-44 14 -32 14 H-28 V-14 Z", "#45454b", 1.8) + [-28, -12, 3].map((x) => rc(x, -14, 3.4, 28, GO, 0.9)).join("") +
      ci(-35, 0, 7.6, "#c9793f", 1.9) + ci(-35, 0, 5, "#332f33", 1) + ln("M-40.4 -2.6 Q-39 -5.6 -36 -6", "#f4b98a", 1.5) + ci(-18, 0, 6.4, GO, 1.7) + ci(-20, -2, 2, "#fff0b8") + ci(-4.4, 0, 3.6, GO, 1.3) + ci(-5.2, -0.8, 1, "#fff0b8") +
      rc(-51.5, -5, 6.6, 10, GO, 1.6, 2.4) + ci(-49.6, 0, 2.3, "#fff6d2") +
      rc(10, -21.4, 35, 42.8, G, 2.2, 4) + rc(12.4, -19, 30.2, 38, "none", 0, 3, `stroke="${GO}" stroke-width="1.4"`) + rc(15, -16.4, 25, 32.8, "#8a5f3f", 1.4, 2.4) + ln("M21 -16 V16 M27.6 -16 V16 M34 -16 V16", "#744d31", 1);
  };

  /* ----- buildings ----- */
  const B1 = "#c4614a", B2 = "#a84d3a", CR = "#fff0d2", RF = "#56707c", RFL = "#7892a0", GL = "#ffe3a0";
  const bricks = (x, y, w, h) => { let s = ""; for (let b = y + 5, i = 0; b < y + h - 1; b += 6, i++) for (let a = x + 3 + (i % 2) * 7; a < x + w - 7; a += 14) if (R() < 0.62) s += ln(`M${n(a)} ${b} h5.5`, B2, 1.3); return s; };
  const win = (x, y, w = 15, h = 20) => pa(`M${x} ${y + h} V${y + 6} Q${x + w / 2} ${y - 4} ${x + w} ${y + 6} V${y + h} Z`, GL, 1.7) + ln(`M${x + w / 2} ${y + 1.6} V${y + h} M${x} ${y + h * 0.56} H${x + w}`, CR, 1.9) + ln(`M${x + w / 2} ${y + 1.6} V${y + h} M${x} ${y + h * 0.56} H${x + w}`, "#b98a55", 0.7) + rc(x - 2.4, y + h, w + 4.8, 4, CR, 1.4, 1) + [0, 1, 2].map((i) => bloom(x + 2 + i * (w - 4) / 2, y + h - 1, i % 2 ? "#fff" : "#f06a6a", "#ffe08a", 1.5)).join("");
  const shingles = (x0, x1, y0, y1, ins) => { let s = ""; for (let y = y0 + 6, i = 0; y < y1; y += 6, i++) { const f = (y - y0) / (y1 - y0), a = x0 + ins * (1 - f) + 2, b = x1 - ins * (1 - f) - 2; for (let x = a + (i % 2) * 4; x < b - 5; x += 8) s += `M${n(x)} ${y} q3.4 3 6.8 0 `; } return ln(s, "#3f5762", 1.1); };
  const station = (x, y) => T(x, y, el(64, 62, 74, 6, "rgba(70,70,40,.2)") + rc(8, -36, 13, 20, B2, 1.9, 1) + rc(5.6, -39, 17.8, 5, CR, 1.6, 1) + rc(104, -36, 13, 20, B2, 1.9, 1) + rc(101.6, -39, 17.8, 5, CR, 1.6, 1) +
    rc(4, 2, 120, 58, B1, 2.2, 1) + bricks(4, 6, 120, 50) + rc(4, 53, 120, 7, "#d8c6a6", 1.6) + [4, 117].map((a) => rc(a, 4, 7, 50, CR, 1.5)).join("") +
    win(17, 20) + win(37, 20) + win(77, 20) + win(97, 20) +
    pa("M-6 6 L12 -24 H116 L134 6 Z", RF, 2.2) + pa("M12 -24 H116 L118.4 -20 H9.6 Z", RFL) + shingles(-6, 134, -24, 4, 18) + rc(-7, 4, 142, 5, CR, 1.7, 1.5) + Array.from({ length: 17 }, (_, i) => pa(`M${-3 + i * 8} 9 h6 l-3 4.4 Z`, CR, 1)).join("") +
    pa("M44 6 L64 -37 L84 6 Z", CR, 2.2) + pa("M50 4.6 L64 -26 L78 4.6 Z", B1, 1.3) + ci(64, -8, 10.4, CR, 2) + ci(64, -8, 7.6, "#fffaf0", 1) + ln("M64 -8 V-13.4 M64 -8 L67.8 -5.8", O, 1.8) + ci(64, -38, 3, "#e9bf58", 1.4) +
    pa("M55 60 V26 Q64 15 73 26 V60 Z", "#2f6f53", 2) + ln("M64 21 V60 M58 32 H61 M67 32 H70", "#1f5039", 1.4) + pa("M57.4 27 Q64 19 70.6 27 Z", GL, 1) + ci(67, 43, 1.5, "#e9bf58"));
  const lamp = (x, y, k = 1) => T(x, y, el(0, 0, 7, 2, "rgba(70,70,40,.25)") + rc(-3.4, -4, 6.8, 4, "#3b4a4c", 1.3, 1) + rc(-1.4, -34, 2.8, 31, "#3b4a4c", 1.1) + ci(0, -23, 2.3, "#e9bf58", 1) + pa("M-5.4 -47 H5.4 L3.6 -34 H-3.6 Z", "#ffe9a8", 1.6) + pa("M-7 -47 L0 -53.4 L7 -47 Z", "#2f6f53", 1.5) + ci(0, -54.4, 1.7, "#e9bf58", 0.9) + [-8, 8].map((a) => el(a, -21, 4.4, 3.6, "#6aa258", 1) + bloom(a - 1.4, -22, "#f0728a", "#ffe08a", 1.2) + bloom(a + 2, -20, "#fff", "#ffe08a", 1.1)).join(""), k);
  const box = (x, y) => T(x, y, el(29, 62, 38, 5, "rgba(70,70,40,.2)") + rc(3, 24, 50, 37, B1, 2.1, 1) + bricks(3, 26, 50, 34) + rc(3, 55, 50, 6, "#d8c6a6", 1.4) + rc(21, 36, 15, 25, "#2f6f53", 1.7, 1) + ci(32.6, 49, 1.2, "#e9bf58") + rc(0, 0, 56, 25, CR, 2.1, 1.5) + [4, 17, 30, 43].map((a) => rc(a, 4, 9.6, 14, "#a9dbe2", 1.4) + ln(`M${a + 2.4} 13 l4.6 -6`, "#e6f8f8", 1.5)).join("") + rc(-3, 21, 62, 5, "#2f6f53", 1.6, 1) + pa("M-6 1 L8 -18 H48 L62 1 Z", RF, 2.1) + pa("M8 -18 H48 L50.6 -14.4 H5.4 Z", RFL) + shingles(-6, 62, -18, 0, 14) + rc(36, -25, 8, 13, B2, 1.6, 1) + ln("M62 61 L55 26 M69 61 L60 26 M60.4 32 h-4 M62.6 40 h-4.4 M64.6 48 h-4.6 M66.6 55 h-4.8", "#8a5f3f", 2));
  const tower = (x, y) => T(x, y, el(0, 0, 24, 5, "rgba(70,70,40,.22)") + ln("M-15 0 L-11 -28 M15 0 L11 -28 M0 0 V-28 M-13 -12 L12 -22 M13 -12 L-12 -22", O, 5) + ln("M-15 0 L-11 -28 M15 0 L11 -28 M0 0 V-28 M-13 -12 L12 -22 M13 -12 L-12 -22", "#a5744a", 2.6) + rc(-19, -60, 38, 33, "#c48a54", 2.1, 3) + ln("M-12 -58 V-29 M-5 -58 V-29 M2 -58 V-29 M9 -58 V-29", "#a06a3c", 1.3) + rc(-20, -54, 40, 3.6, "#5d6a70", 1.2) + rc(-20, -37, 40, 3.6, "#5d6a70", 1.2) + pa("M-23 -59 L0 -76 L23 -59 Z", "#b8402f", 2.1) + pa("M-14 -60.6 L-1 -71 L0 -60.6 Z", "#d8695a") + ci(0, -76.6, 2.6, "#e9bf58", 1.2) + ln("M19 -42 H29 V-33", O, 5) + ln("M19 -42 H29 V-33", "#5d6a70", 2.6));
  const crate = (x, y, w = 17) => T(x, y, rc(-w / 2, -w, w, w, "#d9a365", 1.7, 1.4) + ln(`M${-w / 2 + 2} ${-w * 0.66} H${w / 2 - 2} M${-w / 2 + 2} ${-w * 0.33} H${w / 2 - 2}`, "#b57c42", 1.3) + ln(`M${-w / 2 + 2.4} -2.4 L${w / 2 - 2.4} ${-w + 2.4}`, "#b57c42", 2));
  const churn = (x, y) => T(x, y, pa("M-5 0 V-10 Q-5 -13 -3 -14 V-17 H3 V-14 Q5 -13 5 -10 V0 Z", "#d5dee2", 1.6) + rc(-4, -19, 8, 3, "#aebcc4", 1.3, 1) + ln("M-2.4 -3 V-10", "#fff", 1.4) + ln("M-4.6 -5 H4.6", "#8fa1ac", 1.1));
  const coal = (x, y) => T(x, y, rc(-19, -10, 38, 10, "#a5744a", 1.8, 1) + pa("M-17 -9 L-12 -16 L-6 -15 L-2 -21 L5 -19 L8 -14 L13 -15 L17 -9 Z", "#4c4a50", 1.7) + ln("M-9 -12 l3 1 M0 -16 l3 1 M7 -12 l3 1", "#85838c", 1.6) + rc(-19, -10, 38, 10, "#b98250", 1.8, 1) + ln("M-17 -5 H17", "#94632f", 1.2));
  const sleepers = (x, y) => T(x, y, [[0, 0], [0, -5.4], [0, -10.8]].map(([a, b], i) => rc(-16 + i * 1.5, b - 5, 32 - i * 3, 5.2, i % 2 ? "#a87448" : "#94633b", 1.4, 1)).join(""));

  const look = ART.look, NAMES = window.Yard.CARS;
  for (const c of NAMES) Object.assign(ART.CAR_LOOK[c], { c: LIV[c].c, d: LIV[c].d, l: LIV[c].l });
  const car = (ci) => carOf(NAMES[ci]);
  // the colour-blind mark: a cream button over the load, so it reads on any cargo
  const carMark = (i, r = 9.5) => ART.marksOn() ? ci(0, 0, r + 3.5, "#fffaf0", 1.8) + ART.mark(look(i).mark, r, look(i).c, 1.5) : "";
  const babaHead = (w = 47) => T(0, -7, OLD.babaHead(w));

  /* ----- the routes: main line, over the top, down into a siding ----- */
  const TOP = 38, BOT = 440, MX = 362, r0 = 36, X0 = -760, HOME_X = 205, Q = Math.PI / 2;
  const TT = { x: 106, y: 168, r: 85 };
  const COLS = { 2: [290, 208], 3: [295, 229, 163], tt: [295, 227, TT.x] };
  function sampler(x, yEnd) {
    const a = MX - r0 - X0, b = r0 * Q, c = BOT - TOP - 2 * r0, d = MX - r0 - (x + r0), e = yEnd - (TOP + r0), len = a + b + c + b + d + b + e;
    return { len, at(s) {
      if (s <= a) return { x: X0 + s, y: BOT, a: 0 }; s -= a;
      if (s <= b) { const t = s / r0; return { x: MX - r0 + Math.sin(t) * r0, y: BOT - r0 + Math.cos(t) * r0, a: -t }; } s -= b;
      if (s <= c) return { x: MX, y: BOT - r0 - s, a: -Q }; s -= c;
      if (s <= b) { const t = s / r0; return { x: MX - r0 + Math.cos(t) * r0, y: TOP + r0 - Math.sin(t) * r0, a: -Q - t }; } s -= b;
      if (s <= d) return { x: MX - r0 - s, y: TOP, a: -2 * Q }; s -= d;
      if (s <= b) { const t = s / r0; return { x: x + r0 - Math.sin(t) * r0, y: TOP + r0 - Math.cos(t) * r0, a: -2 * Q - t }; } s -= b;
      return { x, y: TOP + r0 + s, a: -3 * Q };
    } };
  }
  function geometry(L) {
    const N = L.caps.length, xs = COLS[L.tt >= 0 ? "tt" : N];
    const sidings = L.caps.map((cap, i) => {
      const isTT = i === L.tt, x = xs[i], end = isTT ? TT.y + P : 82 + P * cap, route = sampler(x, end);
      return { i, cap, x, y: end, end, isTT, route, slot: (k) => route.len - 3 - CAR / 2 - P * k, pit: isTT ? TT : null };
    });
    // the engine always waits at the station platform, its train trailing round the bend
    return { L, sidings, H, home: HOME_X - X0, x0: -X0, btn: L.tt >= 0 ? { x: TT.x + 74, y: TT.y + 82 } : null };
  }
  const carOffset = (k) => ENG / 2 + GAP + CAR / 2 + P * k;
  const trainLen = (k) => (k ? carOffset(k - 1) + CAR / 2 + ENG / 2 : ENG);

  /* ----- the track ----- */
  const mainD = (x, y) => `M-60 ${BOT} H${MX - r0} A${r0} ${r0} 0 0 0 ${MX} ${BOT - r0} V${TOP + r0} A${r0} ${r0} 0 0 0 ${MX - r0} ${TOP} H${x + r0} A${r0} ${r0} 0 0 0 ${x} ${TOP + r0} V${y}`;
  const sidD = (x, y) => `M${x + r0} ${TOP} A${r0} ${r0} 0 0 0 ${x} ${TOP + r0} V${y}`;
  const tie = (x, y, a) => T(x, y, rc(-3.2, -18, 6.4, 36, "#9b7150", 1.1, 1.3) + ln("M-0.9 -14 V13", "#b98d66", 1), 1, a);
  const railsOf = (ds, id) => `<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="-60" y="-60" width="720" height="640"><rect x="-60" y="-60" width="720" height="640" fill="#fff"/>${ds.map((d) => `<path d="${d}" fill="none" stroke="#000" stroke-width="20.4"/>`).join("")}</mask></defs><g mask="url(#${id})">` +
    ds.map((d) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="27"/>`).join("") + ds.map((d) => `<path d="${d}" fill="none" stroke="#dfe3e4" stroke-width="24.4"/>`).join("") + `</g>`;
  const bedOf = (ds) => ds.map((d) => ln(d, "#a99a82", 51)).join("") + ds.map((d) => ln(d, "#d3c6ab", 47)).join("");
  let uid = 0;
  function track(geo) {
    seed = 77;
    const last = geo.sidings[geo.sidings.length - 1], ds = [mainD(last.x, last.isTT ? TT.y - TT.r + 2 : last.end + 2)].concat(geo.sidings.slice(0, -1).map((s) => sidD(s.x, s.end + 2)));
    let grit = "", ties = "";
    geo.sidings.forEach((s) => {
      const whole = s === last, sw = s.route.len - (s.end - TOP - r0) - r0 * Q, from = whole ? geo.x0 - 20 : sw, to = s.isTT ? s.route.len - 2 * TT.r + 8 : s.route.len;
      for (let q = from; q < to; q += 5) { const t = s.route.at(q), o = (R() - 0.5) * 42; grit += ci(t.x - Math.sin(t.a) * o, t.y + Math.cos(t.a) * o, 0.8 + R() * 0.9, R() < 0.5 ? "#b8a98e" : "#efe6d2"); }
      for (let q = from + (whole ? 5 : 40); q < to; q += 14) { const t = s.route.at(q); ties += tie(t.x, t.y, t.a * 57.2958); }
    });
    return bedOf(ds) + grit + ties + railsOf(ds, "yr" + (++uid));
  }
  const buffer = rc(-21, -2, 42, 10, "#b8402f", 2, 2.4) + [-13, 1, 15].map((a) => pa(`M${a - 4} -1 h6 l-5 8 h-6 Z`, "#fff3dc")).join("") + rc(-21, -2, 42, 10, "none", 2, 2.4) + ci(-10.5, -4, 3.6, "#55494a", 1.4) + ci(10.5, -4, 3.6, "#55494a", 1.4);
  const plaque = (x, y, t) => T(x, y, rc(-10.5, -10.5, 21, 21, "#2f6f53", 1.9, 5) + rc(-8, -8, 16, 16, "none", 0, 3, 'stroke="#f0cf7a" stroke-width="1"') + `<text y="5" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="14" fill="#fff4dc">${t}</text>`);
  function pit(x, y, r) {
    seed = 19; let s = ci(0, 3, r + 2, "#8d7c66") + ci(0, 0, r + 1.5, "#cdbfa6", 2.3);
    for (let a = 0; a < 360; a += 15) s += `<g transform="rotate(${a})">${ln(`M0 ${-r - 0.6} V${-r + 6.6}`, "#a8987e", 1.4)}</g>`;
    s += ci(0, 0, r - 7, "#927f69", 2) + ci(0, 0, r - 12, "#a5927a") + `<circle r="${r - 17}" fill="none" stroke="#7c6b58" stroke-width="2.4"/><circle r="${r - 17}" fill="none" stroke="#dfe3e4" stroke-width="1"/>`;
    for (let i = 0; i < 26; i++) { const a = R() * 6.28, q = 30 + R() * 38; s += ci(Math.cos(a) * q, Math.sin(a) * q, 1 + R(), i % 2 ? "#8b7862" : "#bfad94"); }
    return T(x, y, s);
  }
  function bridge() {   // upright, as it rests (the page turns it)
    const r = TT.r; let s = rc(-26, -r + 3, 52, r * 2 - 6, "#a87448", 2.2, 4);
    for (let y = -74; y < 80; y += 9) s += ln(`M-24 ${y} H24`, "#8a5b36", 1.2);
    return s + [-25, 21].map((x) => rc(x, -r + 5, 4, r * 2 - 10, "#d9534a", 1.2, 1.5)).join("") + [-12, 12].map((x) => ln(`M${x} ${-r + 4} V${r - 4}`, O, 4.2) + ln(`M${x} ${-r + 4} V${r - 4}`, "#dfe3e4", 2)).join("");
  }
  const turnButton = () => ci(0, 2.4, 20, "#a8741f") + ci(0, 0, 20, "#f6c64f", 2.2) + ln("M-9.6 -2.4 A10 10 0 0 1 8.4 -5.4 M9.6 2.4 A10 10 0 0 1 -8.4 5.4", O, 3.2) + pa("M11.6 -10.4 L10.6 -1 L3.6 -5.6 Z M-11.6 10.4 L-10.6 1 L-3.6 5.6 Z", O);
  const signal = (up) => `<g class="signal">` + T(331, 396, rc(-5, -4, 10, 4, "#8b8378", 1.3) + rc(-1.8, -46, 3.6, 43, "#fff3dc", 1.3) + `<g class="sig-arm" style="transform-box:view-box;transform-origin:331px 353.5px;transform:rotate(${up ? 40 : 0}deg)">` + rc(-20, -46, 21, 7, "#d9483c", 1.5, 1.2) + rc(-16, -46, 3.4, 7, "#fff3dc") + `</g><circle class="sig-lamp" cx="3.6" cy="-42" r="3.8" fill="${up ? "#7fd36b" : "#e98a5c"}" stroke="${O}" stroke-width="1.4"/>` + ci(0, -48, 2.4, "#e9bf58", 1.1)) + `</g>`;

  /* ----- the ground: tonal zones, then planting clear of the track, then the yard's little scenes ----- */
  const pond = (x, y, k = 1) => T(x, y, pa("M-58 4 C-62 -20 -30 -32 -4 -28 C22 -36 60 -22 57 4 C60 24 28 32 2 28 C-26 34 -56 24 -58 4 Z", "#c9b98f", 2) + pa("M-52 3 C-55 -16 -28 -26 -4 -22.6 C20 -30 53 -18 51 3 C53 19 26 26 2 22.6 C-24 28 -50 20 -52 3 Z", "#84cbe0", 1.6) + pa("M-46 2 C-46 -12 -26 -19 -6 -17 C-22 -12 -32 -4 -30 10 C-38 12 -45 9 -46 2 Z", "#a8dfee") + ln("M6 -12 q6 -4 12 0 M-10 12 q6 -4 12 0 M26 6 q5 -3 10 0", "#e6f8fc", 1.9) +
    [[-22, 12], [34, -8], [20, 14]].map(([a, b]) => pa(`M${a} ${b} m-7 0 a7 4.4 0 1 1 9 4 l-2 -4 Z`, "#6aa258", 1.2)).join("") + bloom(-21, 9, "#ffb6c8", "#ffe08a", 1.9) + bloom(35, -11, "#fff", "#ffe08a", 1.8) + duck(-4, -2, 0.9) + duck(13, 2, 0.6, 1) +
    [[-52, -14], [-47, -18], [-42, -20]].map(([a, b], i) => ln(`M${a} ${b + 8} V${b - 10 - i * 2}`, "#6b9c4c", 1.8) + rc(a - 1.9, b - 18 - i * 2, 3.8, 10, "#8a5b36", 1, 1.9)).join("") + stone(48, 20, 0.7) + stone(-40, 25, 0.8), k);
  const table = (x, y) => T(x, y, el(0, 1, 30, 5, "rgba(70,70,40,.2)") + ln("M-14 0 L-7 -18 M14 0 L7 -18", O, 5) + ln("M-14 0 L-7 -18 M14 0 L7 -18", "#a5744a", 2.6) + rc(-28, -9, 56, 4.6, "#d9a365", 1.6, 1.5) + rc(-22, -20, 44, 5, "#e0b583", 1.7, 1.5) + ci(-10, -24, 4, "#e5483c", 1.2) + rc(2, -28, 11, 8, "#fff4dc", 1.3, 1.5) + ln("M13 -26 q4 2 0 4", O, 1.4) + ln("M5 -31 q2 -2 0 -4 M9 -31 q2 -2 0 -4", "#fff", 1.2));
  const logs = (x, y) => T(x, y, el(0, 0, 26, 4, "rgba(70,70,40,.2)") + [[-14, -6], [0, -6], [14, -6], [-7, -17], [7, -17], [0, -28]].map(([a, b]) => ci(a, b, 6.8, "#c48a54", 1.7) + ci(a, b, 4.2, "#e2b47f") + ci(a, b, 1.7, "#b57c42")).join(""));
  const round = (x, y, k = 1, f = 0) => T(x, y, el(0, 0, 18, 4.4, "rgba(70,70,40,.22)") + rc(-3.4, -16, 6.8, 16, "#94683f", 1.7, 1) + pa("M-19 -24 C-27 -33 -17 -43 -10 -41 C-8 -54 11 -54 13 -43 C23 -42 27 -29 18 -23 C14 -13 -12 -12 -19 -24 Z", "#6aa258", 2.1) + pa("M-14 -28 C-18 -34 -11 -40 -6 -38 C-4 -46 7 -47 9 -41 C2 -42 -2 -37 -3 -33 C-8 -35 -13 -33 -14 -28 Z", "#8cc070") + (f ? [[-10, -26], [2, -21], [11, -29], [1, -35], [14, -38]].map(([a, b]) => ci(a, b, 2.9, "#e5483c", 1)).join("") : ""), k);
  function yardGround(geo) {
    const two = geo.sidings.length === 2, tt = !!geo.btn, lx = geo.sidings[geo.sidings.length - 1].x, free = geo.sidings.length === 3 && !tt;
    let g = rc(0, 0, W, H, "#a9cc78") + pa("M-10 210 C60 190 120 250 190 250 C240 262 230 350 180 380 C120 410 50 380 -10 400 Z", "#bcd989") + pa("M180 330 C230 300 320 330 350 350 C350 400 300 424 200 420 C176 400 172 350 180 330 Z", "#e6d3a0") + pa("M196 344 C250 326 300 340 330 358 C326 392 280 408 212 404 C190 390 186 356 196 344 Z", "#eedeb2") +
      pa("M-10 -10 H140 C120 30 70 40 50 90 C30 110 10 90 -10 110 Z", "#8fbd68") + pa("M250 90 C275 120 262 200 268 260 C268 300 256 310 250 290 C240 230 262 160 250 90 Z", "#8fbd68") + pa("M318 90 C345 130 322 180 336 240 C344 290 322 330 318 300 Z", "#bcd989") + pa("M386 -10 H410 V490 H386 C392 350 380 200 386 -10 Z", "#8fbd68") + pa("M-10 462 C100 456 300 474 410 462 V490 H-10 Z", "#8fbd68") + pa("M0 268 C40 256 70 262 90 270 C60 290 20 290 0 300 Z", "#98c470") +
      (tt ? "" : pa("M-10 96 C40 84 90 120 150 96 C172 150 150 250 120 262 C70 282 30 250 -10 262 Z", "#9fc96f") + pa("M-10 306 C40 292 110 300 150 290 C160 330 60 350 -10 336 Z", "#8fbd68"));
    // where each thing stands: [drawing, x0, y0, x1, y1] (its own patch of ground, kept free of tufts)
    const things = [];
    const put = (svg, x0, y0, x1, y1) => things.push([svg, x0, y0, x1, y1]);
    if (tt) { put(bush(70, 30, 0.8, "#fff") + T(34, 80, tower(0, 0), 0.92) + stone(66, 78, 0.7), 8, 4, 90, 88); put(bush(18, 282, 0.9, "#f0728a") + stone(44, 284, 0.8), 0, 262, 56, 290); put(coal(176, 322) + sleepers(174, 352), 152, 296, 200, 358); put(clump(195, 290, "#ffd451", 0.75), 186, 278, 204, 298); }
    else {
      const m = (lx - 26) / 2;   // the middle of the free ground left of the sidings
      put(T(36, 92, tower(0, 0), 1), 8, 10, 74, 98); put(pond(m + 4, two ? 196 : 200, two ? 1.22 : 0.98), m - 68, 152, m + 78, 244);
      if (two) { put(round(104, 128, 0.95, 1) + round(140, 138, 0.8), 80, 76, 162, 142); put(table(64, 296), 30, 262, 98, 300); put(logs(142, 300) + clump(112, 300, "#ffd451", 0.8), 100, 264, 172, 306); put(bush(183, 411, 0.6, "#fff6e0"), 168, 396, 198, 414); }
      else { put(round(100, 128, 0.86, 1), 78, 76, 124, 134); put(table(58, 288), 24, 256, 92, 294); put(bush(112, 290, 0.8, "#fff"), 96, 272, 130, 296); put(bush(183, 411, 0.6, "#fff6e0"), 168, 396, 198, 414); }
      put(bush(16, 262, 0.8, "#f0728a"), 0, 246, 32, 268);
    }
    const a = geo.sidings[0].x, b = geo.sidings[1].x, mid = (a + b) / 2, e1 = geo.sidings[1].end, rx = (a + MX) / 2;
    put(pine(mid, 118, 0.72) + clump(mid, 152, "#f7a04b", 0.85) + lamp(mid, 222, 0.92) + clump(mid, 254, "#f0728a", 0.8) + bush(mid, 292, 0.66, "#fff6e0"), mid - 15, 76, mid + 15, 300);
    if (free) { const c = (b + lx) / 2; put(clump(c, 122, "#ffd451", 0.85) + pine(c, 176, 0.72, "#5b9160", "#7bb47c") + bush(c, 208, 0.66, "#f0728a") + stone(c, 236, 0.8) + clump(c, 270, "#f7a04b", 0.8), c - 15, 90, c + 15, 280); }
    geo.sidings.forEach((s) => { if (!s.isTT && s.cap === 2) put(crate(s.x - 9, 316, 16) + crate(s.x + 9, 316, 17) + crate(s.x, 300, 14) + clump(s.x - 1, 324, "#ffd451", 0.7), s.x - 22, 270, s.x + 22, 332); });
    put(pine(rx + 2, 130, 0.72, "#5b9160", "#7bb47c") + stone(rx + 1, 158, 0.9) + clump(rx + 1, 186, "#ffd451", 0.85) + bush(rx + 1, 224, 0.66), rx - 15, 100, rx + 17, 232);
    put(clump(rx + 1, 326, "#f0728a", 0.8), rx - 12, 250, rx + 14, 334);
    put(T(free || two ? 210 : 196, 367, box(0, 0), 0.74) + crate(276, 409, 18) + crate(294, 409, 16) + crate(285, 392, 14) + churn(309, 410) + churn(319, 412) + bush(338, 412, 0.55), 190, 346, 352, 414);
    put(rc(-4, 410, 168, 15, "#e0cda8", 2, 2) + rc(-4, 410, 168, 4.6, "#f4e7c8") + ln("M-2 418.6 H162", "#fff8e4", 1.6) + Array.from({ length: 9 }, (_, i) => ln(`M${14 + i * 18} 411 V424`, "#c9b389", 1)).join("") + station(10, 348) + lamp(158, 411, 0.84) + clump(4, 408, "#f0728a", 0.8), 0, 304, 166, 428);
    const clear = (x, y) => {
      if (Math.abs(x - MX) < 29 || Math.abs(y - BOT) < 27 || (Math.abs(y - TOP) < 27 && x > lx - 24)) return false;
      if (tt && (x - TT.x) ** 2 + (y - TT.y) ** 2 < 95 ** 2) return false;
      if (geo.btn && Math.hypot(x - geo.btn.x, y - geo.btn.y) < 26) return false;
      for (const s of geo.sidings) if (!s.isTT && Math.abs(x - s.x) < 29 && y < s.end + 24) return false;
      return !things.some(([, x0, y0, x1, y1]) => x > x0 - 4 && x < x1 + 4 && y > y0 && y < y1 + 8);
    };
    seed = 4; let plants = "";
    for (let i = 0; i < 620; i++) { const x = R() * W, y = R() * H, t = R(), q = R(), q2 = R(); if (!clear(x, y)) continue; plants += t < 0.42 ? tuft(x, y, 0.5 + q * 0.35, q2 < 0.5 ? "#7bab55" : "#6b9c4c") : t < 0.6 ? bloom(x, y, ["#fff6e0", "#f7a04b", "#f0728a", "#ffd451"][Math.floor(q * 4)], "#fff0b0", 1.3) : t < 0.7 ? ci(x, y, 1.2 + q, "#d8cdb4") : ""; }
    return g + plants + track(geo) + (tt ? pit(TT.x, TT.y, TT.r) : "") + geo.sidings.map((s) => (s.isTT ? "" : T(s.x, s.end + 4, buffer))).join("") + things.map((t) => t[0]).join("");
  }
  // on top of the baked ground: the numbered plates and the faint bays that show how many cars fit
  function yardMarks(geo) {
    return geo.sidings.map((s) => {
      if (s.isTT) return plaque(34, 244, s.i + 1);
      let b = ""; for (let k = 0; k < s.cap; k++) b += `<rect class="bay" data-s="${s.i}" x="${s.x - 17}" y="${n(s.end - 3 - CAR / 2 - P * k - 34)}" width="34" height="68" rx="5" fill="rgba(255,250,235,.16)" stroke="#fff4d8" stroke-width="1.7" stroke-dasharray="5 4"/>`;
      return `<g class="bays" data-s="${s.i}" style="transform-box:fill-box">${b}</g>` + plaque(s.x, s.end + 11, s.i + 1);
    }).join("");
  }
  const puff = (r) => `<circle r="${n(r * 1.5)}" fill="#fffaf0" stroke="${O}" stroke-width="1.6"/>`;

  /* ----- the station board: the very same cars and engine ----- */
  const boardEngine = () => `<svg viewBox="-58 -34 110 58" aria-hidden="true">${engine()}${T(CAB_X, 0, babaHead())}</svg>`;
  const badge = (i) => `<svg viewBox="-38.5 -21.5 77 43" aria-hidden="true">${car(i)}${carMark(i, 11)}</svg>`;

  /* ----- the page: soft layered ranges, a pine wood, flowery meadow and a split-rail fence ----- */
  const ridge = (w, h, y, amp, st, f, lit, snow, sd) => { seed = sd; const pts = []; for (let x = -40; x < w + 60; x += st * (0.35 + R() * 0.4)) pts.push([x, y - (pts.length % 2 ? amp * (0.55 + R() * 0.45) : amp * R() * 0.3)]); let s = pa(`M-40 ${h} L` + pts.map((p) => p.map(n).join(" ")).join(" L") + ` L${w + 60} ${h} Z`, f); pts.forEach((p, i) => { if (!(i % 2) || !pts[i + 1]) return; const [x, t] = p, q = pts[i + 1], o = pts[i - 1], g = (a, b, f2) => [a[0] + (b[0] - a[0]) * f2, a[1] + (b[1] - a[1]) * f2]; s += pa(`M${n(x)} ${n(t)} L${q.map(n).join(" ")} L${n(x + (q[0] - x) * 0.3)} ${n(q[1] + 16)} L${n(x + (q[0] - x) * 0.34)} ${n(t + (q[1] - t) * 0.55)} L${n(x - 3)} ${n(t + (q[1] - t) * 0.34)} Z`, lit); if (snow) { const a = g(p, o, 0.36), b = g(p, q, 0.3); s += pa(`M${n(x)} ${n(t)} L${a.map(n).join(" ")} L${n(x - (x - a[0]) * 0.55)} ${n(a[1] - 5)} L${n(x - (x - a[0]) * 0.2)} ${n(a[1] + 5)} L${n(x + (b[0] - x) * 0.4)} ${n(b[1] - 4)} L${b.map(n).join(" ")} Z`, snow); } }); return s; };
  const cloud = (x, y, k) => T(x, y, pa("M-34 8 C-42 8 -42 -3 -32 -3 C-32 -13 -18 -16 -12 -9 C-6 -20 12 -19 14 -7 C24 -12 34 -5 31 2 C38 3 37 8 32 8 Z", "#fffdf6"), k);
  const backdrop = (w, h, top, foot) => rc(-60, -60, w + 120, h + 120, "#bfe0ea") + rc(-60, -60, w + 120, 130, "#aed6e6") + cloud(w * 0.2, top * 0.5, 0.9) + cloud(w * 0.86, top * 1.5, 0.8) + ridge(w, h, foot - 60, (foot - 60) * 0.6, 150, "#b9cdd9", "#a9c0cf", "#f7f5ee", 91) + ridge(w, h, foot - 15, (foot - 15) * 0.44, 120, "#94b3bf", "#82a3b1", "#eef2ee", 47) +
    pa(`M-60 ${foot} C${n(w * 0.25)} ${foot - 45} ${n(w * 0.5)} ${foot} ${n(w * 0.7)} ${foot - 28} S${w} ${foot - 14} ${w + 60} ${foot - 24} V${h + 60} H-60 Z`, "#8dbb7c") + pa(`M-60 ${foot + 35} C${n(w * 0.2)} ${foot + 12} ${n(w * 0.6)} ${foot + 40} ${w + 60} ${foot + 12} V${h + 60} H-60 Z`, "#9cc677");
  function fence(w, fy) {
    seed = 15; let s = "";
    for (const y of [fy - 21, fy - 7]) for (let x = -30; x < w + 20; x += 74) s += T(x, y + (R() - 0.5) * 3, rc(0, 0, 80, 7.4, "#c4905c", 1.9, 3) + ln("M6 2.6 H34 M44 4.8 H70", "#a06f40", 1.2));
    for (let x = 7; x < w + 10; x += 74) s += T(x, fy, rc(-5, -31, 10, 37, "#b57f4d", 2, 2.4) + ln("M-1.6 -26 V2 M2 -20 V-4", "#94632f", 1.2) + el(0, -30.6, 4.6, 1.8, "#e0b583") + tuft(-4, 8, 0.9) + tuft(5, 8, 0.8));
    return s;
  }
  function pageWall(w, h) {
    const low = h < 520, foot = low ? 150 : h < 620 ? 196 : 250, fy = h - (low ? 34 : 62);
    let s = backdrop(w, h, 68, foot);
    seed = 33; for (let x = -4; x < w + 14; x += 13 + R() * 15) s += pine(x, foot + 12 + R() * 20, 0.62 + R() * 0.5, R() < 0.5 ? "#4f8560" : "#5f966a", "#79ad7f");
    s += pa(`M-20 ${h * 0.5} C${w * 0.15} ${h * 0.42} ${w * 0.3} ${h * 0.56} ${w * 0.5} ${h * 0.5} C${w * 0.52} ${h * 0.66} ${w * 0.2} ${h * 0.62} -20 ${h * 0.72} Z`, "#aacf84");
    seed = 501; for (let i = 0; i < w * h / 5200; i++) { const x = R() * w, y = foot + 50 + R() * Math.max(10, fy - foot - 110), t = R(); s += t < 0.6 ? tuft(x, y, 0.7 + R() * 0.4) : t < 0.85 ? bloom(x, y, ["#fff6e0", "#f7a04b", "#f0728a", "#ffd451"][i % 4], "#fff0b0", 1.8) : t < 0.93 ? bush(x, y, 0.7, "#fff6e0") : stone(x, y, 0.8); }
    s += pa(`M-10 ${fy - 24} C${w * 0.3} ${fy - 40} ${w * 0.6} ${fy - 14} ${w + 10} ${fy - 30} V${h} H-10 Z`, "#8fbd68") + pa(`M-10 ${fy + 30} C${w * 0.4} ${fy + 14} ${w * 0.7} ${fy + 44} ${w + 10} ${fy + 24} V${h} H-10 Z`, "#82b15c") + fence(w, fy);
    seed = 77; for (let i = 0; i < w / 9; i++) { const x = R() * w, y = fy + 14 + R() * 50; s += R() < 0.6 ? tuft(x, y, 0.8) : bloom(x, y, ["#fff6e0", "#f7a04b", "#f0728a"][i % 3], "#ffe08a", 1.9); }
    return s;
  }

  /* ----- the win: the same country from the side, with the town station ----- */
  const RAIL = 334;
  function sideCar(i) {
    const c = LIV[NAMES[i]], wh = (x) => ci(x, -4.4, 4.4, "#4a4243", 1) + ci(x, -4.4, 1.9, "#d9c9a8", 0.6);
    return rc(-23, -8.6, 46, 2.2, "#4a4243", 0.7, 0.6) + T(0, -19.5, LOAD[NAMES[i]](), 0.55) + rc(-19.4, -20, 38.8, 12.4, c.c, 1, 1.4) + rc(-18.4, -19.2, 36.8, 2.2, c.l) + ln("M-18.6 -12 H18.6", c.d, 0.9) + [-12, -4, 4, 12].map((x) => ln(`M${x} -16.4 V-8.8`, c.d, 0.8)).join("") + rc(-20.4, -8.6, 40.8, 2.6, "#4a4243", 0.8, 0.8) + wh(-12) + wh(12) +
      (ART.marksOn() ? T(0, -13.6, ci(0, 0, 5.6, "#fffaf0", 0.9) + ART.mark(look(i).mark, 4.2, c.c, 0.8)) : "");
  }
  const SIDE_P = OLD.SIDE_P;
  const sideTrain = (cars, pose = "tada") => `<g class="side-engine">${ART.sideEngine(pose)}</g>` + cars.map((i, k) => `<g class="side-car" transform="translate(${n(45.1 + k * SIDE_P)} 0)">${sideCar(i)}</g>`).join("");
  const thumb = (cars) => { const w = 50 + cars.length * SIDE_P; return `<svg viewBox="-27 -36 ${n(w + 4)} 40" aria-hidden="true"><path d="M-27 0.4 H${n(w - 23)}" stroke="${O}" stroke-width="1.6"/>${sideTrain(cars)}</svg>`; };
  function countryside() {
    let s = backdrop(W, H, 60, RAIL - 74);
    seed = 21; for (let x = -20; x < W + 30; x += 20 + R() * 20) s += pine(x, RAIL - 46 + R() * 12, 0.8 + R() * 0.4, R() < 0.5 ? "#4f8560" : "#5f966a", "#79ad7f");
    s += round(352, RAIL - 16, 0.95, 1) + round(300, RAIL - 20, 0.8) + bush(262, RAIL - 12, 0.9, "#fff") + bush(386, RAIL - 12, 0.8, "#f0728a");
    s += T(6, RAIL - 72, station(0, 0), 0.94) + T(67, RAIL - 46, rc(-26, -8, 52, 15, "#2f6f53", 1.8, 4) + rc(-23.6, -5.8, 47.2, 10.6, "none", 0, 3, 'stroke="#f0cf7a" stroke-width="1"') + `<text y="3.9" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="10.5" fill="#fff4dc">TOWN</text>`) + lamp(150, RAIL - 14, 0.9) + lamp(-4, RAIL - 14, 0.9);
    s += rc(-40, RAIL - 15, 214, 17, "#e0cda8", 2, 2) + rc(-40, RAIL - 15, 214, 5, "#f4e7c8");
    s += rc(-60, RAIL + 2, W + 120, 13, "#d3c6ab", 1.8) + Array.from({ length: 50 }, (_, i) => rc(-54 + i * 11, RAIL + 1, 6, 6, "#9b7150", 1, 1)).join("") + rc(-60, RAIL - 1, W + 120, 3.4, "#dfe3e4", 1.2);
    s += pa(`M-60 ${RAIL + 15} H${W + 60} V${H + 60} H-60 Z`, "#a9cc78") + pa(`M-60 ${RAIL + 62} C80 ${RAIL + 40} 220 ${RAIL + 84} ${W + 60} ${RAIL + 52} V${H + 60} H-60 Z`, "#98c470") + ln(`M-60 ${RAIL + 15} H${W + 60}`, O, 1.8);
    s += fence(W, H - 62);
    seed = 63; for (let i = 0; i < 90; i++) { const x = R() * W, y = RAIL + 28 + R() * (H - RAIL - 30), t = R(), c = Math.floor(R() * 4); s += t < 0.6 ? tuft(x, y, 0.8 + t * 0.4) : bloom(x, y, ["#fff6e0", "#f7a04b", "#f0728a", "#ffd451"][c], "#ffe08a", 2.1); }
    return s + clump(40, H - 20, "#f0728a", 1.3) + clump(330, H - 26, "#ffd451", 1.3) + clump(196, H - 14, "#f7a04b", 1.2);
  }
  const sideFit = (k0) => { const k = Math.min(1.35, 318 / (47.6 + 44.5 * k0)); return { k, stopX: 74 + 25 * k, y: RAIL - 1, fromX: 480 + 25 * k }; };

  /* ----- the same pieces at the How to play pictures' size (a car 40 long) ----- */
  const k0 = 40 / CAR, sm = (s, a = 0) => `<g transform="scale(${k0.toFixed(4)})${a ? ` rotate(${a})` : ""}">${s}</g>`;
  const small = Object.assign({}, OLD, { car: (i) => sm(car(i)), engine: () => sm(engine()), babaHead: () => sm(babaHead()), carMark: (i) => (ART.marksOn() ? sm(carMark(i)) : ""), CAB_X: CAB_X * k0, carOffset: (k) => carOffset(k) * k0,
    bufferStop: () => sm(buffer, -90), plaque: (x, y, t) => T(x, y, plaque(0, 0, t), 0.82), pit: (x, y, r) => T(x, y, pit(0, 0, TT.r), r / TT.r), bridge: (len) => `<g transform="scale(${(len / (TT.r * 2 - 6)).toFixed(3)}) rotate(90)">${bridge()}</g>`, turnButton: () => `<g transform="scale(.85)">${turnButton()}</g>`, badge,
    trackLine: (x0, x1, y) => { const d = `M0 0 H${n((x1 - x0) / k0)}`; let t = ""; for (let q = 7; q < (x1 - x0) / k0; q += 14) t += tie(q, 0, 0); return `<g transform="translate(${x0} ${y}) scale(${k0.toFixed(4)})">` + `<path d="${d}" stroke="#a99a82" stroke-width="51"/><path d="${d}" stroke="#d3c6ab" stroke-width="47"/>` + t + [-11.9, 11.9].map((q) => ln(`M0 ${q} H${n((x1 - x0) / k0)}`, O, 4.2) + ln(`M0 ${q} H${n((x1 - x0) / k0)}`, "#dfe3e4", 2)).join("") + `</g>`; },
    meadow: (h) => { seed = 9; let s = rc(0, 0, 340, h, "#a9cc78") + pa(`M0 0 H150 C120 30 50 20 0 40 Z`, "#98c470") + pa(`M340 ${h} H150 C200 ${h - 24} 290 ${h - 12} 340 ${h - 34} Z`, "#bcd989"); for (let i = 0; i < h / 3; i++) s += R() < 0.6 ? tuft(R() * 340, 8 + R() * (h - 10), 0.55) : bloom(R() * 340, 6 + R() * (h - 10), ["#fff6e0", "#f7a04b", "#f0728a"][i % 3], "#fff0b0", 1.3); return s; },
  });

  // the ground never moves, so it is baked to one picture once (a phone then only redraws the trains); until it is
  // ready, or if the browser won't, the drawing itself is shown
  const baked = {};
  function bakeGround(key, svg, done) {
    if (baked[key]) { done(baked[key]); return; }
    const k = Math.min(3, Math.max(2, Math.ceil((window.devicePixelRatio || 1) * Math.min(innerWidth, 720) / W))), img = new Image();
    img.onload = () => { try { const c = document.createElement("canvas"); c.width = W * k; c.height = H * k; c.getContext("2d").drawImage(img, 0, 0, W * k, H * k); done(baked[key] = c.toDataURL("image/png")); } catch (e) { /* keep the drawing */ } };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * k}" height="${H * k}">${svg}</svg>`);
  }

  Object.assign(ART, { W, H, P, CAR, ENG, GAP, CAB_X, geometry, carOffset, trainLen, car, carMark, engine, babaHead, yardGround, yardMarks, bakeGround, pit, bridge, bufferStop: () => buffer, plaque, turnButton, signal, tunnel: () => "", puff, badge, boardEngine, pageWall, countryside, sideFit, sideCar, sideTrain, thumb, small });
})();
