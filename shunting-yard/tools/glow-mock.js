/* Mock-up only (not loaded by the game): the bigger, upright Rail Yard. Evaluate it on the game page, then glowMock(). */
window.glowMock = function () {
  const O = "#7a4e32", W = 400, H = 480, P = 80, n = (v) => (+v).toFixed(1);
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
  const CAR = {
    red: { c: "#cf4b3f", d: "#a5352d", l: "#e5786a", in: "#7d2b25" }, blue: { c: "#3f7fc0", d: "#2e619a", l: "#7cb0e2", in: "#26496f" },
    yellow: { c: "#eeb63a", d: "#c98f22", l: "#fbd98a", in: "#8a6220" }, green: { c: "#3f9a66", d: "#2c764c", l: "#7cc597", in: "#225a3a" },
    orange: { c: "#ee8434", d: "#c5641f", l: "#f9b47c", in: "#8c471a" }, purple: { c: "#8457b5", d: "#653f92", l: "#b593dc", in: "#4a2d70" },
  };
  const LOAD = {
    red: () => { let s = ""; [-20.5, 0, 20.5].forEach((x) => { s += rc(x - 9, -13, 18, 26, "#e2b878", 1.4, 2) + rc(x - 7, -11, 14, 22, "#a8743f", 0, 1); [[-3.6, -7.4], [3.6, -7], [0, -1.4], [-3.8, 4.4], [3.8, 4], [0, 8.4]].forEach(([a, b]) => { s += ci(x + a, b, 3.9, "#e5483c", 1) + ci(x + a - 1.2, b - 1.3, 1.1, "#ffb3a2") + ln(`M${x + a} ${b - 1} l1.2 -2.4`, "#5d7f35", 1.1); }); }); return s; },
    blue: () => [-21, 0, 21].map((x, q) => rc(x - 9.4, -13, 18.8, 26, "#e2c08a", 1.4, 2) + rc(x - 7.2, -10.8, 14.4, 21.6, "#e4f5fa", 0.8, 1.4) + [[-4, -8], [4, 7], [-4.4, 6], [4.6, -7.6]].map(([a, b]) => rc(x + a - 2, b - 2, 4, 4, "#c3e4ef", 0, 1)).join("") + [[-3.2, -1, 1], [3.4, 1, -1]].map(([a, b, f]) => T(x + a, b, pa("M0 -8 C4 -5 3.6 2 0.9 5 L3.4 9 Q0 7.6 -3.4 9 L-0.9 5 C-3.6 2 -4 -5 0 -8 Z", (q + (f > 0)) % 2 ? "#6f9fc4" : "#f08a72", 1.1) + ci(0, -4.6, 0.9, "#3a2c28") + ln("M-1.6 -0.6 Q0 0.8 1.6 -0.6 M-1.4 2 Q0 3.2 1.4 2", "#fff4e4", 0.8), 1, f > 0 ? 0 : 180)).join("")).join(""),
    yellow: () => [[-20.6, -6.6], [0, -6.6], [20.6, -6.6], [-20.6, 6.6], [0, 6.6], [20.6, 6.6]].map(([x, y]) => rc(x - 9.4, y - 6, 18.8, 12, "#f4d27a", 1.4, 2.6) + ln(`M${x - 7} ${y - 2.6} h5 M${x - 1} ${y + 2.8} h6 M${x + 1} ${y - 3} h5 M${x - 7} ${y + 1.4} h3.4`, "#d6a545", 1.1) + ln(`M${x - 4} ${y - 5.4} V${y + 5.4} M${x + 4} ${y - 5.4} V${y + 5.4}`, "#b5563c", 1.2)).join(""),
    green: () => [[-22, -5], [-8, -6], [6.5, -5], [21, -6], [-15, 7], [0, 6.6], [15, 7]].map(([x, y], i) => `<g transform="translate(${x} ${y}) rotate(${i * 37 % 60 - 30})">` + el(0, 0, 9, 7.2, "#7fbf5d", 1.4) + ln("M-7 -2.6 Q0 -5.4 7 -2.6 M-8.4 0.4 H8.4 M-7 3.2 Q0 5.8 7 3.2", "#3f8a47", 1.5) + el(-2.6, -3.8, 2.2, 0.9, "#c4e6a0") + `</g>`).join(""),
    orange: () => [[-21, -3, 10.4], [1, 3.4, 10.4], [22.4, -2.6, 10], [-10, 9.4, 5], [-9.4, -9.4, 5], [12, -9.8, 4.6], [13.4, 11, 4], [-28, 10.6, 4]].map(([x, y, r], i) => { const N = 8, a0 = i * 0.5, pt = (t, q) => `${n(x + Math.cos(t) * q)} ${n(y + Math.sin(t) * q)}`; let d = `M${pt(a0, r * 0.84)}`, g = ""; for (let a = 0; a < N; a++) { const t = a0 + a * 6.2832 / N, u = t + 6.2832 / N; d += `Q${pt((t + u) / 2, r * 1.24)} ${pt(u, r * 0.84)}`; g += `M${pt(t, r * 0.8)} L${pt(t, r * 0.34)}`; }
      return pa(d + "Z", i % 2 ? "#f9a648" : "#f38a2c", 1.3) + ln(g, "#c9651a", r * 0.11) + el(x - r * 0.34, y - r * 0.5, r * 0.2, r * 0.11, "#ffd29a") + ci(x, y, r * 0.3, "#6fa044", r > 6 ? 1.1 : 0.8) + ln(`M${n(x)} ${n(y)} q${n(r * 0.1)} ${n(-r * 0.26)} ${n(r * 0.34)} ${n(-r * 0.3)}`, "#4b7a30", r * 0.16); }).join(""),
    purple: () => { let s = ""; [[-19, 0], [0.5, -1], [20, 0]].forEach(([x, y]) => { s += rc(x - 8.8, y - 12.6, 17.6, 25.2, "#d9ac6c", 1.4, 3) + pa(`M${x - 8} ${y - 9} Q${x - 4} ${y - 14} ${x} ${y - 10} Q${x + 5} ${y - 13} ${x + 8} ${y - 8} L${x + 4} ${y - 5} L${x - 5} ${y - 5} Z`, "#6fab55", 1); [[-4.4, -4], [1, -5], [5.4, -2.6], [-2, 0.4], [3.4, 1.6], [-4.8, 4.4], [0.6, 5.6], [5, 6.4], [-1.6, 9.4]].forEach(([a, b]) => { s += ci(x + a, y + b, 3.1, "#7c4bb0", 0.9) + ci(x + a - 0.9, y + b - 1, 0.9, "#cdb0ee"); }); }); return s; },
  };
  const wheels = (L) => [-L * 0.29, L * 0.29].map((x) => [-21.4, 17.4].map((y) => rc(x - 8, y, 16, 4, "#4a4243", 1.3, 1.6)).join("")).join("");
  const car = (c) => { const k = CAR[c]; return rc(-41, -2.4, 82, 4.8, "#4a4243", 1.2, 1.6) + wheels(74) +
    rc(-36, -19.4, 72, 38.8, k.c, 2.2, 4, 'class="cbody"') + rc(-33.6, -17, 67.2, 4, k.l, 0, 2) + ln("M-35 15.6 H35", k.d, 2) + rc(-31.4, -14.6, 62.8, 29.2, k.in, 1.3, 2.4) +
    LOAD[c]() + [-34, 34].map((x) => [-16.8, 16.8].map((y) => ci(x, y, 1, k.d)).join("")).join(""); };
  const baba = (w) => ART.babaHead(w);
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

  /* ----- the routes ----- */
  const TT = { x: 106, y: 168, r: 85 }, X = [295, 227], TOP = 38, BOT = 440, MX = 362, r0 = 36;
  const main = `M-60 ${BOT} H${MX - r0} A${r0} ${r0} 0 0 0 ${MX} ${BOT - r0} V${TOP + r0} A${r0} ${r0} 0 0 0 ${MX - r0} ${TOP} H${TT.x + r0} A${r0} ${r0} 0 0 0 ${TT.x} ${TOP + r0} V${TT.y - TT.r + 2}`;
  const sid = X.map((x) => `M${x + r0} ${TOP} A${r0} ${r0} 0 0 0 ${x} ${TOP + r0} V322`);
  const all = [main, ...sid];
  const P0 = document.createElementNS("http://www.w3.org/2000/svg", "path"); P0.setAttribute("d", main);
  const at = (p, s) => { const a = p.getPointAtLength(s - 0.5), b = p.getPointAtLength(s + 0.5); return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, a: Math.atan2(b.y - a.y, b.x - a.x) * 57.2958 }; };
  const ties = (d, i) => { const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", d); let s = ""; for (let q = i ? 40 : 5; q < p.getTotalLength(); q += 14) { const t = at(p, q); s += T(t.x, t.y, rc(-3.2, -18, 6.4, 36, "#9b7150", 1.1, 1.3) + ln("M-0.9 -14 V13", "#b98d66", 1), 1, t.a); } return s; };
  const bed = all.map((d) => ln(d, "#a99a82", 51)).join("") + all.map((d) => ln(d, "#d3c6ab", 47)).join("");
  const rails = all.map((d) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="27"/>`).join("") + all.map((d) => `<path d="${d}" fill="none" stroke="#dfe3e4" stroke-width="24.4"/>`).join("");
  const railMask = `<mask id="rmask" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/>${all.map((d) => `<path d="${d}" fill="none" stroke="#000" stroke-width="20.4"/>`).join("")}</mask>`;
  let grit = ""; all.forEach((d, i) => { const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", d); const L = p.getTotalLength(); for (let q = 0; q < L; q += 5) { const t = at(p, q), o = (R() - 0.5) * 42, A = t.a / 57.2958; grit += ci(t.x - Math.sin(A) * o, t.y + Math.cos(A) * o, 0.8 + R() * 0.9, R() < 0.5 ? "#b8a98e" : "#efe6d2"); } });
  const buffer = (x) => T(x, 326, rc(-21, -2, 42, 10, "#b8402f", 2, 2.4) + [-13, 1, 15].map((a) => pa(`M${a - 4} -1 h6 l-5 8 h-6 Z`, "#fff3dc")).join("") + rc(-21, -2, 42, 10, "none", 2, 2.4) + ci(-10.5, -4, 3.6, "#55494a", 1.4) + ci(10.5, -4, 3.6, "#55494a", 1.4)) ;
  const plate = (x, y, t) => T(x, y, rc(-10.5, -10.5, 21, 21, "#2f6f53", 1.9, 5) + rc(-8, -8, 16, 16, "none", 0, 3, 'stroke="#f0cf7a" stroke-width="1"') + `<text y="5" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="14" fill="#fff4dc">${t}</text>`);
  const pit = T(TT.x, TT.y, ci(0, 3, TT.r + 2, "#8d7c66") + ci(0, 0, TT.r + 1.5, "#cdbfa6", 2.3) + (() => { let s = ""; for (let a = 0; a < 360; a += 15) s += `<g transform="rotate(${a})">${ln(`M0 ${-TT.r - 0.6} V${-TT.r + 6.6}`, "#a8987e", 1.4)}</g>`; return s; })() + ci(0, 0, TT.r - 7, "#927f69", 2) + ci(0, 0, TT.r - 12, "#a5927a") + `<circle r="${TT.r - 17}" fill="none" stroke="#7c6b58" stroke-width="2.4"/><circle r="${TT.r - 17}" fill="none" stroke="#dfe3e4" stroke-width="1"/>` + (() => { let s = ""; for (let i = 0; i < 26; i++) { const a = R() * 6.28, q = 30 + R() * 38; s += ci(Math.cos(a) * q, Math.sin(a) * q, 1 + R(), i % 2 ? "#8b7862" : "#bfad94"); } return s; })() +
    rc(-26, -TT.r + 3, 52, TT.r * 2 - 6, "#a87448", 2.2, 4) + (() => { let s = ""; for (let y = -74; y < 80; y += 9) s += ln(`M-24 ${y} H24`, "#8a5b36", 1.2); return s; })() + [-25, 21].map((x) => rc(x, -TT.r + 5, 4, TT.r * 2 - 10, "#d9534a", 1.2, 1.5)).join("") +
    [-12, 12].map((x) => ln(`M${x} ${-TT.r + 4} V${TT.r - 4}`, O, 4.2) + ln(`M${x} ${-TT.r + 4} V${TT.r - 4}`, "#dfe3e4", 2)).join(""));
  const turnBtn = T(TT.x + 74, TT.y + 82, ci(0, 2.4, 20, "#a8741f") + ci(0, 0, 20, "#f6c64f", 2.2) + ln("M-9.6 -2.4 A10 10 0 0 1 8.4 -5.4 M9.6 2.4 A10 10 0 0 1 -8.4 5.4", O, 3.2) + pa("M11.6 -10.4 L10.6 -1 L3.6 -5.6 Z M-11.6 10.4 L-10.6 1 L-3.6 5.6 Z", O));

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
  const signal = (x, y) => T(x, y, rc(-5, -4, 10, 4, "#8b8378", 1.3) + rc(-1.8, -46, 3.6, 43, "#fff3dc", 1.3) + rc(-20, -46, 21, 7, "#d9483c", 1.5, 1.2) + rc(-16, -46, 3.4, 7, "#fff3dc") + ci(3.6, -42, 3.8, "#6cc07b", 1.4) + ci(0, -48, 2.4, "#e9bf58", 1.1));

  /* ----- the ground: tonal zones, then planting clear of the track ----- */
  const zone = (d, c) => pa(d, c);
  let ground = rc(0, 0, W, H, "#a9cc78") + zone("M-10 210 C60 190 120 250 190 250 C240 262 230 350 180 380 C120 410 50 380 -10 400 Z", "#bcd989") + zone("M180 330 C230 300 320 330 350 350 C350 400 300 424 200 420 Z", "#e6d3a0") + zone("M196 344 C250 326 300 340 330 358 C326 392 280 408 212 404 Z", "#eedeb2") +
    zone("M-10 -10 H140 C120 30 70 40 50 90 C30 110 10 90 -10 110 Z", "#8fbd68") + zone("M250 90 C275 120 262 200 268 260 C268 300 256 310 250 290 C240 230 262 160 250 90 Z", "#8fbd68") + zone("M318 90 C345 130 322 180 336 240 C344 290 322 330 318 300 Z", "#bcd989") + zone("M386 -10 H410 V490 H386 C392 350 380 200 386 -10 Z", "#8fbd68") + zone("M-10 462 C100 456 300 474 410 462 V490 H-10 Z", "#8fbd68") + zone("M0 268 C40 256 70 262 90 270 C60 290 20 290 0 300 Z", "#98c470");
  let plants = "";
  const clear = (x, y) => { if ((x - TT.x) ** 2 + (y - TT.y) ** 2 < 95 ** 2) return false; if (Math.abs(x - MX) < 29 || Math.abs(y - BOT) < 27 || Math.abs(y - TOP) < 27 && x > 84) return false; for (const q of X) if (Math.abs(x - q) < 29 && y < 342) return false; if (x < 152 && y > 268 && y < 410) return false; if (x > 190 && x < 322 && y > 344 && y < 412) return false; return true; };
  for (let i = 0; i < 620; i++) { const x = R() * W, y = R() * H; if (!clear(x, y)) continue; const t = R(); plants += t < 0.42 ? tuft(x, y, 0.5 + R() * 0.35, R() < 0.5 ? "#7bab55" : "#6b9c4c") : t < 0.6 ? bloom(x, y, ["#fff6e0", "#f7a04b", "#f0728a", "#ffd451"][Math.floor(R() * 4)], "#fff0b0", 1.3) : t < 0.7 ? ci(x, y, 1.2 + R(), "#d8cdb4") : ""; }
  const scene =
    bush(70, 30, 0.8, "#fff") + T(34, 80, tower(0, 0), 0.92) + stone(66, 78, 0.7) + pine(262, 118, 0.72) + clump(263, 152, "#f7a04b", 0.9) + lamp(263, 222, 0.92) + clump(264, 254, "#f0728a", 0.85) + bush(263, 296, 0.72, "#fff6e0") +
    pine(333, 130, 0.72, "#5b9160", "#7bb47c") + stone(332, 158, 0.9) + clump(332, 186, "#ffd451", 0.9) + bush(332, 224, 0.72) + signal(334, 290) + clump(332, 318, "#f0728a", 0.85) + clump(195, 286, "#ffd451", 0.8) + bush(18, 282, 0.9, "#f0728a") + stone(44, 284, 0.8) +
    T(196, 367, box(0, 0), 0.74) + crate(262, 409, 18) + crate(280, 409, 16) + crate(271, 392, 14) + churn(296, 410) + churn(306, 412) + bush(326, 410, 0.7) + coal(176, 322) + sleepers(174, 352) + lamp(178, 411, 0.84);
  const platform = rc(-4, 410, 168, 15, "#e0cda8", 2, 2) + rc(-4, 410, 168, 4.6, "#f4e7c8") + ln("M-2 418.6 H162", "#fff8e4", 1.6) + Array.from({ length: 9 }, (_, i) => ln(`M${14 + i * 18} 411 V424`, "#c9b389", 1)).join("") ;
  const stationSide = station(10, 348) + clump(4, 408, "#f0728a", 0.8);

  /* ----- a middle-of-the-game moment on the hardest yard: three on the train, one and two in the sidings ----- */
  const put = (t, s, flip) => `<g transform="translate(${n(t.x + 2.4)} ${n(t.y + 3.4)}) rotate(${n(t.a)})"><rect x="-38" y="-21" width="76" height="42" rx="6" fill="rgba(70,50,30,.28)"/></g>` + T(t.x, t.y, s, 1, t.a);
  const inSiding = (x, k) => ({ x, y: 322 - 44 - P * k, a: 90 }), onTT = (k) => ({ x: TT.x, y: TT.y + 40 - P * k, a: 90 });
  const ME = window.MOCK || { train: ["green", "purple", "red"], s1: [], s2: ["orange"], tt: ["yellow", "blue"], order: ["green", "purple", "red", "yellow", "blue", "orange"] };
  const sE = 60 + 205, E = at(P0, sE);
  let veh = put(E, engine()) + T(E.x + Math.cos(E.a / 57.3) * 27.5, E.y + Math.sin(E.a / 57.3) * 27.5 - 7, baba(47));
  ME.train.forEach((c, k) => { veh += put(at(P0, sE + 46 + 5 + P / 2 + P * k + 1), car(c)); });
  ME.s1.forEach((c, k) => { veh += put(inSiding(X[0], k), car(c)); }); ME.s2.forEach((c, k) => { veh += put(inSiding(X[1], k), car(c)); }); ME.tt.forEach((c, k) => { veh += put(onTT(k), car(c)); });
  const smoke = T(E.x - 36, E.y - 24, pa("M-8 2 C-12 -8 0 -13 6 -9 C8 -18 22 -17 22 -8 C30 -6 26 4 18 1 C12 6 4 4 2 2 C-2 5 -7 5 -8 2 Z", "#fffaf0", 1.6) + ci(33, -15, 4, "#fffaf0", 1.5));
  const bd = document.getElementById("board"); bd.setAttribute("viewBox", `0 0 ${W} ${H}`);
  bd.innerHTML = `<defs>${railMask}</defs>` + ground + plants + bed + grit + all.map(ties).join("") + `<g mask="url(#rmask)">${rails}</g>` + pit + X.map(buffer).join("") + plate(X[0], 333, 1) + plate(X[1], 333, 2) + platform + scene + stationSide + plate(34, 244, 3) + veh + smoke + turnBtn;

  /* ----- the station board: the very same cars, much bigger, under a little roof ----- */
  const od = ME.order, done = ME.train.filter((c, i) => c === od[i]).length, step = 51, x0 = 74;
  let os = ""; od.forEach((c, k) => { const x = x0 + 22 + k * step; os += (k < done ? rc(x - 25, 2, 50, 47, "#f6c64f", 2, 8) : "") + T(x, 19, car(c), 0.62) + ci(x, 40, 7.4, k < done ? "#fff8e4" : "#f2e2bd", 1.5) + `<text x="${x}" y="44" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="11" fill="${O}">${k + 1}</text>`; });
  os = ln(`M4 30 H${x0 + step * 6}`, "#1f4f3a", 0) + T(35, 24, engine() + T(27.5, -7, baba(47)), 0.62) + os;
  document.getElementById("order").innerHTML = `<svg viewBox="0 0 378 51" width="100%" style="display:block">${os}</svg>`;

  /* ----- the page: soft layered ranges, a pine wood and a real split-rail fence ----- */
  const w = innerWidth, h = innerHeight;
  const ridge = (y, amp, st, f, lit, snow, sd) => { seed = sd; const pts = []; for (let x = -40; x < w + 60; x += st * (0.35 + R() * 0.4)) pts.push([x, y - (pts.length % 2 ? amp * (0.55 + R() * 0.45) : amp * R() * 0.3)]); let s = pa(`M-40 ${h} L` + pts.map((p) => p.map(n).join(" ")).join(" L") + ` L${w + 60} ${h} Z`, f); pts.forEach((p, i) => { if (!(i % 2) || !pts[i + 1]) return; const [x, t] = p, q = pts[i + 1], o = pts[i - 1], g = (a, b, f2) => [a[0] + (b[0] - a[0]) * f2, a[1] + (b[1] - a[1]) * f2]; s += pa(`M${n(x)} ${n(t)} L${q.map(n).join(" ")} L${n(x + (q[0] - x) * 0.3)} ${n(q[1] + 16)} L${n(x + (q[0] - x) * 0.34)} ${n(t + (q[1] - t) * 0.55)} L${n(x - 3)} ${n(t + (q[1] - t) * 0.34)} Z`, lit); if (snow) { const a = g(p, o, 0.36), b = g(p, q, 0.3); s += pa(`M${n(x)} ${n(t)} L${a.map(n).join(" ")} L${n(x - (x - a[0]) * 0.55)} ${n(a[1] - 5)} L${n(x - (x - a[0]) * 0.2)} ${n(a[1] + 5)} L${n(x + (b[0] - x) * 0.4)} ${n(b[1] - 4)} L${b.map(n).join(" ")} Z`, snow); } }); return s; };
  const cloud = (x, y, k) => T(x, y, pa("M-34 8 C-42 8 -42 -3 -32 -3 C-32 -13 -18 -16 -12 -9 C-6 -20 12 -19 14 -7 C24 -12 34 -5 31 2 C38 3 37 8 32 8 Z", "#fffdf6"), k);
  let pg = rc(0, 0, w, h, "#bfe0ea") + rc(0, 0, w, 70, "#aed6e6") + cloud(w * 0.2, 34, 0.9) + cloud(w * 0.92, 92, 0.8) + ridge(190, 120, 150, "#b9cdd9", "#a9c0cf", "#f7f5ee", 91) + ridge(235, 105, 120, "#94b3bf", "#82a3b1", "#eef2ee", 47) + pa(`M-20 250 C${w * 0.25} 205 ${w * 0.5} 250 ${w * 0.7} 222 S${w} 236 ${w + 20} 226 V${h} H-20 Z`, "#8dbb7c") + pa(`M-20 285 C${w * 0.2} 262 ${w * 0.6} 290 ${w + 20} 262 V${h} H-20 Z`, "#9cc677");
  seed = 33; for (let x = -4; x < w + 14; x += 13 + R() * 15) pg += pine(x, 262 + R() * 20, 0.62 + R() * 0.5, R() < 0.5 ? "#4f8560" : "#5f966a", "#79ad7f");
  pg += zone(`M-20 ${h * 0.5} C${w * 0.15} ${h * 0.42} ${w * 0.3} ${h * 0.56} ${w * 0.5} ${h * 0.5} C${w * 0.52} ${h * 0.66} ${w * 0.2} ${h * 0.62} -20 ${h * 0.72} Z`, "#aacf84") + zone(`M${w * 0.1} ${h * 0.84} C${w * 0.2} ${h * 0.7} ${w * 0.42} ${h * 0.74} ${w * 0.56} ${h * 0.82} V${h} H${w * 0.1} Z`, "#8fbd68");
  seed = 501; for (let i = 0; i < w * h / 5200; i++) { const x = R() * w, y = 300 + R() * (h - 380), t = R(); pg += t < 0.6 ? tuft(x, y, 0.7 + R() * 0.4) : t < 0.85 ? bloom(x, y, ["#fff6e0", "#f7a04b", "#f0728a", "#ffd451"][i % 4], "#fff0b0", 1.8) : t < 0.93 ? bush(x, y, 0.7, "#fff6e0") : stone(x, y, 0.8); }
  const fy = h - 62; pg += zone(`M-10 ${fy - 24} C${w * 0.3} ${fy - 40} ${w * 0.6} ${fy - 14} ${w + 10} ${fy - 30} V${h} H-10 Z`, "#8fbd68") + zone(`M-10 ${fy + 30} C${w * 0.4} ${fy + 14} ${w * 0.7} ${fy + 44} ${w + 10} ${fy + 24} V${h} H-10 Z`, "#82b15c");
  const rail = (y) => { let s = ""; for (let x = -30; x < w + 20; x += 74) s += T(x, y + (R() - 0.5) * 3, rc(0, 0, 80, 7.4, "#c4905c", 1.9, 3) + ln("M6 2.6 H34 M44 4.8 H70", "#a06f40", 1.2)); return s; };
  pg += rail(fy - 21) + rail(fy - 7); for (let x = 7; x < w + 10; x += 74) pg += T(x, fy, rc(-5, -31, 10, 37, "#b57f4d", 2, 2.4) + ln("M-1.6 -26 V2 M2 -20 V-4", "#94632f", 1.2) + el(0, -30.6, 4.6, 1.8, "#e0b583") + tuft(-4, 8, 0.9) + tuft(5, 8, 0.8));
  seed = 77; for (let i = 0; i < w / 9; i++) { const x = R() * w, y = fy + 14 + R() * 50; pg += R() < 0.6 ? tuft(x, y, 0.8) : bloom(x, y, ["#fff6e0", "#f7a04b", "#f0728a"][i % 3], "#ffe08a", 1.9); }
  const sv = document.getElementById("page-wall"); sv.setAttribute("viewBox", `0 0 ${w} ${h}`); sv.innerHTML = pg;

  const mv = document.querySelector("#moves"); if (mv) mv.innerHTML = mv.innerHTML.replace(/>0</, ">6<");
  const st = document.createElement("style"); st.textContent = `.sign{background:#2f6f53!important;border-radius:12px!important;padding:5px 5px 5px!important;box-shadow:inset 0 0 0 2px #e9bf58,0 4px 0 #8a5f3f!important}.sign-head{display:none!important}.order{min-height:0!important;margin:0!important;display:block!important}#board{border:2.5px solid ${O};box-sizing:border-box;box-shadow:0 4px 0 #6b8f4c!important}#board-wrap{width:${window.MOCKW || "min(100%,390px)"}!important;max-width:none!important}#app,#play-screen,.app{max-width:none}`; document.head.appendChild(st);
  return [bd.getBoundingClientRect().width, bd.getBoundingClientRect().height, document.documentElement.scrollHeight];
};
