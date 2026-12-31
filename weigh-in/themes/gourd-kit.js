/* Best in Show: the prize gourd library (30 real pumpkins, squashes and gourds), for themes/gourds.js.
 * Every gourd is drawn in a 100 x 100 box, standing on its base near y = 95, and built the same way:
 *   1. the stem, leaf or tendril goes UNDER the body, so it grows out of it
 *   2. the body: ONE closed smooth silhouette, filled in its shade colour
 *   3. tones (clipped to the body): the lit side, lobes, colour patches; these may meet the outline, they are colour
 *   4. marks (masked to the body pulled in by INSET): ribs, stripes, warts, speckles and the glaze highlight (one pale
 *      curved stroke and one dot). The mask keeps every line clear of the outline, so nothing runs into it
 *      (Jaime, 2026-12-31: "the stripes are going down and touching the outline")
 *   5. the one warm-brown outline over the top, then anything that sits in front (a leaf, a tendril)
 * Warts and spots are dropped where they would sit under the glaze, so a highlight never covers a spot.
 *   GOURD_KIT.LIST -> [{ id, name, rare, src, big }]   src: a data URI; big: the same drawing with a finer outline, for the giant
 *   GOURD_KIT.svg(id, sw) -> the <svg> document */
window.GOURD_KIT = (function () {
  "use strict";
  const OL = "#7a4e32", INSET = 4.6;
  const f = (n) => Math.round(n * 10) / 10;
  // a smooth closed path through points (Catmull-Rom as cubic Beziers); t < 1 is tighter
  function sm(pts, t = 1, closed = true) {
    const n = pts.length, g = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
    let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      d += `C${f(p1[0] + ((p2[0] - p0[0]) / 6) * t)} ${f(p1[1] + ((p2[1] - p0[1]) / 6) * t)} ${f(p2[0] - ((p3[0] - p1[0]) / 6) * t)} ${f(p2[1] - ((p3[1] - p1[1]) / 6) * t)} ${f(p2[0])} ${f(p2[1])}`;
    }
    return d + (closed ? "Z" : "");
  }
  const poly = (pts) => "M" + pts.map((p) => f(p[0]) + " " + f(p[1])).join("L") + "Z";
  // a body of revolution: prof = [[y, half width], ...] top to bottom; dip = how far the top middle sinks (a stalk well)
  function prof(rows, cx = 50, dip = 0) {
    const R = rows.map(([y, w]) => [cx + w, y]), L = rows.slice().reverse().map(([y, w]) => [cx - w, y]);
    const pts = [...R, ...L];
    pts.push([cx, rows[0][0] + (dip || -rows[0][1] * 0.55)]);   // the top: a stalk well, or a rounded cap
    return pts;
  }
  // a pumpkin: the union of n overlapping lobes (ellipses), traced as ONE outline from the middle
  function lobeSet(cx, cy, W, H, n, sag = 0.06) {
    const out = [], half = (n - 1) / 2;
    for (let i = 0; i < n; i++) { const t = half ? (i - half) / half : 0; out.push([cx + t * W * 0.62, cy + Math.abs(t) * H * sag, W * (0.42 - Math.abs(t) * 0.06), H * (1 - Math.abs(t) * 0.14), t]); }
    return out;
  }
  function rayEll(ox, oy, dx, dy, e) {
    const [cx, cy, a, b] = e, px = ox - cx, py = oy - cy;
    const A = (dx / a) ** 2 + (dy / b) ** 2, B = 2 * (px * dx / (a * a) + py * dy / (b * b)), C = (px / a) ** 2 + (py / b) ** 2 - 1;
    const D = B * B - 4 * A * C; return D < 0 ? 0 : (-B + Math.sqrt(D)) / (2 * A);
  }
  function lobedPts(lobes, ox, oy, N = 160, bump) {
    const pts = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a);
      let r = Math.max(...lobes.map((e) => rayEll(ox, oy, dx, dy, e)));
      if (bump) r *= bump(a);
      pts.push([ox + dx * r, oy + dy * r]);
    }
    return pts;
  }
  // a tube round a spine (a neck), with round ends: spine(t) -> [x, y], rad(t) -> radius
  function tube(spine, rad, n = 30) {
    const L = [], R = [], at = (t) => {
      const p = spine(t), q = spine(Math.min(1, t + 0.01)), q0 = spine(Math.max(0, t - 0.01));
      let dx = q[0] - q0[0], dy = q[1] - q0[1]; const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
      return { p, d: [dx, dy], n: [-dy, dx], r: rad(t) };
    };
    for (let i = 0; i <= n; i++) { const { p, n: nn, r } = at(i / n); L.push([p[0] + nn[0] * r, p[1] + nn[1] * r]); R.push([p[0] - nn[0] * r, p[1] - nn[1] * r]); }
    const cap = (t, sg) => { const { p, d, n: nn, r } = at(t), out = [];
      for (let j = 1; j < 6; j++) { const a = (Math.PI * j) / 6; out.push([p[0] + sg * r * (nn[0] * Math.cos(a) + d[0] * Math.sin(a)), p[1] + sg * r * (nn[1] * Math.cos(a) + d[1] * Math.sin(a))]); }
      return out; };
    return [...L, ...cap(1, 1), ...R.reverse(), ...cap(0, -1)];
  }
  const bez = (p0, p1, p2, p3) => (t) => { const u = 1 - t; return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]; };

  // ---------- small parts ----------
  const ln = (d, c, w = 1.8) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const shp = (d, c, w = 2.4) => `<path d="${d}" fill="${c}" stroke="${OL}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  // a stem rising from (x, y) (its foot hidden in the body): h tall, leaning lean, w wide at the foot
  function stem(x, y, h, lean, c = "#7d8a3a", w = 4.4, groove = "#5f6c2a") {
    const pts = [[x - w, y + 6], [x - w * 0.95, y - h * 0.35], [x - w * 0.6 + lean * 0.6, y - h * 0.8], [x - w * 0.4 + lean, y - h], [x + w * 0.7 + lean, y - h - 0.5], [x + w * 0.7 + lean * 0.6, y - h * 0.7], [x + w * 0.85, y - h * 0.3], [x + w, y + 6]];
    return shp(sm(pts, 0.7), c, 2.4) + ln(`M${f(x + 0.4)} ${f(y + 1)}Q${f(x + lean * 0.3)} ${f(y - h * 0.5)} ${f(x + lean * 0.75)} ${f(y - h * 0.9)}`, groove, 1.4) +
      `<ellipse cx="${f(x + lean + 0.2)}" cy="${f(y - h)}" rx="${f(w * 0.55)}" ry="1.4" fill="${groove}"/>`;
  }
  // a short corky nub
  const nub = (x, y, c = "#a08a5a", rot = 0, h = 9) => `<g transform="rotate(${rot} ${x} ${y})">${shp(`M${x - 3.6} ${y + 5}L${x - 3.2} ${y - h + 2}Q${x} ${y - h - 1} ${x + 3.2} ${y - h + 2}L${x + 3.6} ${y + 5}Z`, c, 2.2)}${ln(`M${x - 0.6} ${y + 1}V${y - h + 3}`, "#00000026", 1.2)}</g>`;
  const leaf = (x, y, rot, c = "#8fbf5a", vein = "#6f9a3e", s = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
    shp("M0 0C5 -8 15 -10 22 -4C24 -2 24 1 22 2C15 7 5 6 0 0Z", c, 2.2) + ln("M3 -0.4C9 -2.4 15 -2.8 20 -1.6", vein, 1.4) + `</g>`;
  const curl = (x, y, s = 1, c = "#6f8f3a") => ln(`M${x} ${y}c${4 * s} ${-6 * s} ${11 * s} ${-6 * s} ${12 * s} ${-1 * s}c${1 * s} ${4 * s} ${-4 * s} ${6 * s} ${-6 * s} ${3 * s}`, c, 2.2);
  // spots / warts / speckles: [x, y, r]; kept only where the glaze isn't
  function dots(list, c, ring, glz, rx = 1, ry = 1) {
    return list.filter(([x, y, r]) => !nearGlaze(glz, x, y, r)).map(([x, y, r]) => ring
      ? `<ellipse cx="${x}" cy="${y}" rx="${f(r * rx)}" ry="${f(r * ry)}" fill="${c}" stroke="${ring}" stroke-width="1.3"/>`
      : `<ellipse cx="${x}" cy="${y}" rx="${f(r * rx)}" ry="${f(r * ry)}" fill="${c}"/>`).join("");
  }
  // warts with a little lit dot each
  function warts(list, c, lit, glz, ring = OL) {
    return list.filter(([x, y, r]) => !nearGlaze(glz, x, y, r)).map(([x, y, r]) =>
      `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${ring}" stroke-width="1.4"/><circle cx="${f(x - r * 0.35)}" cy="${f(y - r * 0.35)}" r="${f(r * 0.32)}" fill="${lit}"/>`).join("");
  }
  function glazePts(g) { if (!g) return []; const [a, b, c] = g.s; const out = []; for (let i = 0; i <= 8; i++) { const t = i / 8, u = 1 - t; out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]); } if (g.d) out.push(g.d); return out; }
  function nearGlaze(g, x, y, r) { return glazePts(g).some(([gx, gy]) => Math.hypot(gx - x, gy - y) < r + 3.6); }
  const glazeSvg = (g) => g ? ln(`M${g.s[0][0]} ${g.s[0][1]}Q${g.s[1][0]} ${g.s[1][1]} ${g.s[2][0]} ${g.s[2][1]}`, g.c, g.w || 3.4) + (g.d ? `<circle cx="${g.d[0]}" cy="${g.d[1]}" r="${g.r || 2.1}" fill="${g.c}"/>` : "") : "";

  /* one gourd: { d (the body), base, shade, lit (shift of the lit body, default [-5, -4]), tones, marks, glaze, under, over } */
  function build(o, sw) {
    const lit = o.lit === false ? "" : `<path d="${o.d}" fill="${o.base}" transform="translate(${(o.lit || [-5, -4]).join(" ")})"/>`;
    return `<defs><clipPath id="c"><path d="${o.d}"/></clipPath><mask id="m" maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="120"><path d="${o.d}" fill="#fff" stroke="#000" stroke-width="${INSET * 2}" stroke-linejoin="round"/></mask></defs>` +
      (o.under || "") + `<path d="${o.d}" fill="${o.shade}"/><g clip-path="url(#c)">${lit}${o.tones || ""}</g>` +
      `<g mask="url(#m)">${o.marks || ""}${glazeSvg(o.glaze)}</g>` +
      `<path d="${o.d}" fill="none" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>` + (o.over || "");
  }
  // a lobed pumpkin: lobes as tones, each lobe's edge drawn as a rib (masked), outer lobes first
  function pumpkin(o) {
    const { W, H, n } = o, cy = 95 - H, lobes = lobeSet(50, cy, W, H, n, o.sag);
    const pts = lobedPts(lobes, 50, cy, 180, o.bump), d = poly(pts);
    const top = Math.min(...pts.map((p) => p[1]));
    const order = lobes.slice().sort((a, b) => Math.abs(b[4]) - Math.abs(a[4]));
    let tones = "", ribs = "";
    order.forEach((e) => {
      const t = e[4], c = t < -0.05 ? o.cols[1] : t > 0.05 ? o.cols[2] : o.cols[3] || o.cols[0];
      tones += `<ellipse cx="${f(e[0])}" cy="${f(e[1])}" rx="${f(e[2])}" ry="${f(e[3])}" fill="${c}"/>`;
      ribs += `<ellipse cx="${f(e[0])}" cy="${f(e[1])}" rx="${f(e[2])}" ry="${f(e[3])}" fill="${c}" stroke="${o.rib}" stroke-width="${o.ribW || 1.9}"/>`;
    });
    // the lit side: a soft lighter cap on the upper-left lobes
    const litD = o.cols[4] ? `<ellipse cx="${f(50 - W * 0.45)}" cy="${f(cy - H * 0.35)}" rx="${f(W * 0.32)}" ry="${f(H * 0.42)}" fill="${o.cols[4]}"/>` : "";
    return { d, top, cy, base: o.cols[0], shade: o.cols[2], lit: false, tones, marks: ribs + litD + (o.marks || ""), glaze: o.glaze, under: o.under, over: o.over };
  }

  /* ---------- the library ---------- */
  const G = {};
  const add = (id, name, fn, extra) => { G[id] = Object.assign({ id, name, fn }, extra || {}); };

  // ======== pumpkins ========
  add("pumpkin", "Orange pumpkin", () => {
    const glaze = { s: [[19, 58], [20, 48], [28, 44]], d: [17, 66], c: "#fbc98a" };
    const p = pumpkin({ W: 45, H: 31, n: 5, cols: ["#ec7f30", "#f39a48", "#d8661f", "#ef8a38"], rib: "#c4561c", glaze });
    p.under = stem(50, p.top + 6, 15, 5, "#7d8a3a");
    p.over = leaf(55, p.top + 3, -22) + curl(37, p.top + 2, 1);
    return p;
  });
  add("white", "Ghost pumpkin", () => {
    const glaze = { s: [[21, 64], [22, 54], [30, 50]], d: [19, 71], c: "#fffaf0" };
    const p = pumpkin({ W: 43, H: 27, n: 5, cols: ["#efe6cf", "#f6efdc", "#d9cba8", "#f1e9d4"], rib: "#bfae86", glaze });
    p.under = stem(50, p.top + 5, 14, -5, "#8f9a6a", 4.2, "#6f7a4a");
    return p;
  });
  add("golden", "Golden gourd", () => {
    const pts = prof([[30, 8], [34, 10], [42, 11.5], [52, 16], [62, 24], [74, 30], [86, 28], [94, 16]], 50, 2.4);
    const d = sm(pts, 1), glaze = { s: [[34, 76], [32, 64], [38, 56]], d: [44, 44], c: "#fff0b8" };
    const marks = ln("M42 56Q50 60 58 56", "#c98f2a", 1.6) + ln("M66 66Q72 76 68 86", "#d9a233", 2.4);
    const glint = (x, y, r) => shp(`M${x} ${y - r}Q${x + r * 0.22} ${y - r * 0.22} ${x + r} ${y}Q${x + r * 0.22} ${y + r * 0.22} ${x} ${y + r}Q${x - r * 0.22} ${y + r * 0.22} ${x - r} ${y}Q${x - r * 0.22} ${y - r * 0.22} ${x} ${y - r}Z`, "#fff0b8", 1.3);
    return { d, base: "#f2c14e", shade: "#dba236", tones: `<ellipse cx="38" cy="74" rx="14" ry="16" fill="#f6d06a"/>`, marks, glaze,
      under: stem(50, 34, 13, 4, "#7d8a3a", 3.4), over: curl(54, 22, 0.9) + glint(78, 42, 6) + glint(20, 84, 4.4) };
  }, { rare: true });
  add("jarrahdale", "Jarrahdale pumpkin", () => {
    const glaze = { s: [[17, 70], [18, 62], [25, 58]], d: [15, 77], c: "#d8e2de" };
    const p = pumpkin({ W: 46, H: 24, n: 7, cols: ["#a7b8b4", "#b9c8c3", "#8b9f9c", "#aabbb6"], rib: "#76898a", glaze, sag: 0.1 });
    p.under = stem(50, p.top + 6, 13, 6, "#b8a272", 5.2, "#8a7448");
    return p;
  });
  add("cinderella", "Cinderella pumpkin", () => {
    const glaze = { s: [[16, 72], [17, 64], [24, 60]], d: [14, 79], c: "#f39a7a" };
    const p = pumpkin({ W: 47, H: 23, n: 7, cols: ["#d6532d", "#e26a3e", "#b9401f", "#d95a33"], rib: "#9c3418", glaze, sag: 0.12 });
    p.under = stem(50, p.top + 6, 15, -7, "#5e7a34", 4.6, "#465e24");
    p.over = curl(56, p.top + 1, 1.1);
    return p;
  });
  add("knucklehead", "Knucklehead pumpkin", () => {
    const glaze = { s: [[22, 56], [23, 44], [31, 38]], d: [20, 64], c: "#fbc98a" };
    const p = pumpkin({ W: 38, H: 35, n: 5, cols: ["#e8822f", "#f09a48", "#cf6a22", "#eb8a38"], rib: "#bd571c", glaze,
      bump: (a) => 1 + 0.03 * Math.pow(Math.max(0, Math.sin(a * 9)), 4) });
    p.marks += warts([[38, 50, 3.4], [62, 46, 3], [70, 62, 3.6], [52, 66, 3.2], [32, 74, 3.4], [60, 82, 3.6], [44, 86, 2.8], [76, 78, 2.8], [50, 42, 2.4], [26, 62, 2.6], [64, 72, 2.4]], "#f6b25e", "#fcd496", glaze, "#b9601c");
    p.under = stem(50, p.top + 6, 16, 6, "#6f7a3a");
    return p;
  });
  add("jackbelittle", "Jack Be Little pumpkin", () => {
    const glaze = { s: [[15, 76], [16, 69], [22, 66]], d: [13, 82], c: "#fbc98a" };
    const p = pumpkin({ W: 44, H: 20, n: 7, cols: ["#ee8a2c", "#f6a24a", "#d26c1c", "#f09036"], rib: "#b85514", ribW: 2.2, glaze, sag: 0.14 });
    p.under = stem(50, p.top + 6, 24, 8, "#8a7a4a", 4, "#6a5a32");
    p.over = curl(57, p.top - 12, 1.2, "#7d8a3a");
    return p;
  });

  // ======== squash ========
  add("turban", "Turban squash", () => {
    const pts = [[50, 95], [34, 94], [21, 89], [12, 80], [10, 70], [16, 62], [24, 58], [29, 55], [30, 47], [36, 40], [50, 37], [64, 40], [70, 47], [71, 55], [76, 58], [84, 62], [90, 70], [88, 80], [79, 89], [66, 94]];
    const d = sm(pts, 1);
    // the cream cap: everything above a scalloped waist
    let waist = "M0 58H26"; for (let i = 0; i < 6; i++) { const x0 = 26 + i * 8; waist += `Q${x0 + 4} ${i % 2 ? 65 : 66} ${x0 + 8} 58`; } waist += "H100V0H0Z";
    let waistLine = "M10 58H26"; for (let i = 0; i < 6; i++) { const x0 = 26 + i * 8; waistLine += `Q${x0 + 4} ${i % 2 ? 65 : 66} ${x0 + 8} 58`; } waistLine += "H90";
    const glaze = { s: [[18, 80], [17, 72], [22, 66]], d: [26, 86], c: "#f08a68" };
    const tones = `<path d="${waist}" fill="#efe0b0"/><path d="M58 40Q68 44 71 56H100V0H58Z" fill="#e2cf98"/>`;
    const marks = [-14, -5, 4, 13].map((x, i) => ln(`M${50 + x * 0.35} 39Q${50 + x * 1.15} 46 ${50 + x * 1.35} 60`, i % 2 ? "#e8963a" : "#5e9a4a", 3.4)).join("") +
      [[-0.66], [-0.22], [0.22], [0.66]].map(([a]) => ln(`M${f(50 + a * 34)} 64Q${f(50 + a * 52)} 78 ${f(50 + a * 40)} 95`, "#b2361f", 1.8)).join("") + ln(waistLine, OL, 1.6);
    return { d, base: "#d9472f", shade: "#bf3b26", tones, marks, glaze, under: stem(50, 40, 12, 4, "#7d8a3a", 3.8) };
  });
  add("acorn", "Acorn squash", () => {
    const pts = prof([[31, 11], [33, 19], [38, 28], [46, 35], [58, 39], [70, 36], [81, 27], [89, 16], [94, 6]], 50, 4);
    const d = sm(pts, 0.9), glaze = { s: [[21, 66], [20, 54], [26, 46]], d: [25, 76], c: "#7aa66e" };
    const tones = `<path d="M60 96C74 92 84 82 88 66C80 78 70 86 60 96Z" fill="#e8a84a"/>`;
    const marks = [-0.7, -0.35, 0, 0.35, 0.7].map((a) => ln(`M${f(50 + a * 12)} 35Q${f(50 + a * 58)} 62 ${f(50 + a * 4)} 96`, "#27472a", 2.4)).join("");
    return { d, base: "#3f6b3a", shade: "#2f5530", tones, marks, glaze, under: nub(50, 35, "#a08a4a", 0, 12) };
  });
  add("delicata", "Delicata squash", () => {
    const pts = [[8, 76], [12, 65], [24, 59], [50, 57], [76, 59], [88, 65], [93, 76], [88, 86], [76, 92], [50, 93], [24, 92], [12, 86]];
    const d = sm(pts, 1), glaze = { s: [[26, 63], [40, 60.5], [54, 61]], d: [66, 62], c: "#fbf3d8", w: 3 };
    // dark green stripes in the grooves, fattest in the middle, with green speckles between
    const stripe = (y, bow, w) => `<path d="M4 ${y}Q50 ${y + bow - w} 96 ${y}Q50 ${y + bow + w} 4 ${y}Z" fill="#4f8a3e"/>`;
    const marks = stripe(68, -3, 2.6) + stripe(77, 0, 3.2) + stripe(86, 3, 2.6) +
      dots([[20, 72, 1.3], [34, 72.5, 1.4], [48, 73, 1.3], [62, 72.5, 1.4], [76, 72, 1.3], [26, 81.5, 1.3], [42, 82, 1.4], [58, 82, 1.3], [72, 81.5, 1.4]], "#6fa24e", null, glaze);
    return { d, base: "#efe0b0", shade: "#d9c48a", marks, glaze, under: nub(9, 76, "#a08a5a", -90, 9) };
  });
  add("butternut", "Butternut squash", () => {
    const pts = prof([[18, 8], [24, 9.5], [36, 10.5], [48, 12], [58, 19], [68, 25], [80, 27], [90, 21], [95, 9]], 50, 1.5);
    const d = sm(pts, 1), glaze = { s: [[44, 46], [43, 34], [46, 26]], d: [33, 70], c: "#fbe6c2" };
    const marks = ln("M38 88Q50 92 62 88", "#d9a868", 2) + `<ellipse cx="50" cy="89" rx="4" ry="2.6" fill="#c99358"/>` + ln("M56 30Q57 44 60 54", "#ddb07a", 1.8);
    return { d, base: "#eec58a", shade: "#d9a868", marks, glaze, under: nub(50, 19, "#9a7a4a", 0, 10) };
  });
  add("spaghetti", "Spaghetti squash", () => {
    const pts = [[7, 74], [12, 60], [28, 52], [50, 50], [72, 52], [88, 60], [93, 74], [88, 88], [72, 95], [50, 96], [28, 95], [12, 88]];
    const d = sm(pts, 1), glaze = { s: [[22, 62], [36, 56], [52, 56]], d: [64, 57], c: "#fbeaa4", w: 3.2 };
    const marks = [60, 68, 76, 84, 90].map((y, i) => ln(`M4 ${y}Q50 ${y + (y - 74) * 0.3 + 1} 96 ${y}`, "#dfb640", i === 2 ? 1.4 : 1.2)).join("");
    return { d, base: "#f2cf5a", shade: "#dcb23e", marks, glaze, under: nub(9, 74, "#9a8a4a", -90, 9) };
  });
  add("hubbard", "Blue hubbard", () => {
    const pts = prof([[22, 4], [30, 14], [40, 25], [52, 34], [66, 38], [80, 34], [90, 26], [95, 12]], 50, 0);
    const d = sm(pts.map(([x, y], i) => [x + Math.sin(i * 2.1) * 1.2, y]), 1);
    const glaze = { s: [[22, 66], [23, 54], [30, 44]], d: [21, 76], c: "#cad8da" };
    const marks = ln("M44 28Q30 50 36 92", "#6f8a94", 2.2) + ln("M56 28Q70 50 64 92", "#6f8a94", 2.2) +
      dots([[48, 56, 1.8], [58, 68, 1.6], [42, 76, 1.8], [60, 48, 1.4], [30, 72, 1.6], [72, 66, 1.8], [52, 86, 1.6], [72, 82, 1.4], [38, 58, 1.4]], "#c2d2d4", null, glaze);
    return { d, base: "#8fa8b0", shade: "#728c96", marks, glaze, under: nub(50, 24, "#9a8a5a", 0, 10) };
  });
  add("kabocha", "Kabocha squash", () => {
    const glaze = { s: [[17, 66], [18, 58], [25, 53]], d: [15, 74], c: "#8ab47a" };
    const p = pumpkin({ W: 43, H: 27, n: 5, cols: ["#4f7a44", "#5f8a52", "#3f6638", "#527d47"], rib: "#2f5228", glaze });
    p.marks += [[30, 62], [42, 56], [56, 70], [70, 60], [40, 80], [62, 84], [50, 52], [78, 74], [26, 78], [50, 90]].filter(([x, y]) => !nearGlaze(glaze, x, y, 3)).map(([x, y], i) =>
      ln(`M${x} ${y - 2.6}l${i % 2 ? 0.8 : -0.8} 5.2`, "#b9cc80", 2.2)).join("");
    p.under = stem(50, p.top + 6, 12, 4, "#a08a4a", 5, "#7a6a32");
    return p;
  });
  add("carnival", "Carnival squash", () => {
    const pts = prof([[32, 11], [34, 19], [39, 28], [47, 35], [58, 38], [70, 35], [81, 27], [89, 16], [94, 6]], 50, 4);
    const d = sm(pts, 0.9), glaze = { s: [[20, 66], [19, 55], [25, 47]], d: [24, 76], c: "#fbf3d8" };
    const tones = [[-0.55, "#5e8f45"], [0.12, "#e8963a"], [0.62, "#5e8f45"]].map(([a, c]) =>
      `<path d="M${f(50 + a * 14)} 34Q${f(50 + a * 62 - 7)} 62 ${f(50 + a * 6 - 3)} 96L${f(50 + a * 6 + 4)} 96Q${f(50 + a * 62 + 7)} 62 ${f(50 + a * 14 + 4)} 34Z" fill="${c}"/>`).join("");
    const marks = [-0.7, -0.35, 0, 0.35, 0.7].map((a) => ln(`M${f(50 + a * 12)} 36Q${f(50 + a * 58)} 62 ${f(50 + a * 4)} 96`, "#b89a62", 2)).join("") +
      dots([[34, 52, 1.6], [64, 76, 1.8], [42, 82, 1.6], [70, 56, 1.4]], "#5e8f45", null, glaze);
    return { d, base: "#efe0b0", shade: "#dcc890", tones, marks, glaze, under: nub(50, 36, "#a08a4a", 0, 12) };
  });
  add("red", "Red kuri squash", () => {
    const pts = prof([[24, 5], [32, 20], [44, 32], [58, 38], [72, 37], [84, 30], [92, 18], [95, 6]], 50, 0);
    const d = sm(pts, 1), glaze = { s: [[22, 64], [23, 52], [31, 42]], d: [22, 74], c: "#f39a7a" };
    const marks = [-0.6, -0.25, 0.25, 0.6].map((a) => ln(`M${f(50 + a * 10)} 28Q${f(50 + a * 62)} 60 ${f(50 + a * 22)} 96`, "#bf4a2a", 1.8)).join("");
    return { d, base: "#e0603a", shade: "#c44a2a", marks, glaze, under: stem(50, 27, 12, 5, "#7d8a3a", 3.6), over: leaf(53, 25, -28, "#8fbf5a", "#6f9a3e", 0.9) };
  });
  add("cheese", "Cheese pumpkin", () => {
    const glaze = { s: [[15, 74], [16, 66], [23, 62]], d: [13, 81], c: "#f8efd6" };
    const p = pumpkin({ W: 47, H: 22, n: 7, cols: ["#e6d2a6", "#efe0bc", "#cfb788", "#e8d6ac"], rib: "#b89c6a", glaze, sag: 0.1 });
    p.under = stem(50, p.top + 6, 11, 4, "#9a8a5a", 5.4, "#76683a");
    return p;
  });

  // ======== gourds ========
  add("crookneck", "Crookneck squash", () => {
    const sp = bez([46, 78], [48, 52], [40, 34], [62, 24]);
    const rad = (t) => (19 - 13.5 * Math.pow(t, 0.6)) * (1 + 0.02 * Math.sin(t * 30));
    const body = tube(sp, rad, 34).map(([x, y]) => [x, y]);
    // a fat bulb under the neck
    const d = sm(body.concat(), 1);
    const glaze = { s: [[36, 82], [33, 72], [36, 62]], d: [41, 56], c: "#fde58a" };
    const marks = warts([[52, 88, 2.4], [58, 76, 2.6], [46, 66, 2.2], [58, 62, 2], [50, 48, 1.8], [56, 40, 1.6], [44, 88, 2], [62, 84, 2.2], [46, 76, 1.8]], "#f8d860", "#fdeea0", glaze, "#cf961c");
    const tip = shp(sm([[63, 19], [70, 16], [73, 21], [66, 26]], 1), "#8a9a4a", 2);
    return { d, base: "#f6c932", shade: "#e2aa22", marks, glaze, over: tip };
  });
  add("swan", "Swan gourd", () => {
    const sp = bez([40, 76], [38, 36], [62, 10], [72, 38]);
    const rad = (t) => 4.2 + 18 * Math.exp(-t * 7.5) - t * 0.4;
    const d = sm(tube(sp, rad, 44), 1);
    const glaze = { s: [[26, 80], [24, 70], [30, 62]], d: [44, 46], c: "#b9e08e", r: 1.8 };
    const marks = dots([[34, 88, 2.2], [48, 74, 2.2], [56, 86, 2.2], [42, 84, 1.8], [52, 64, 1.8], [44, 56, 1.6], [50, 34, 1.6], [56, 22, 1.5], [66, 20, 1.5], [70, 30, 1.4], [46, 44, 1.6], [30, 74, 1.6]], "#e7ecb8", null, glaze, 1.3, 0.8);
    const tip = shp(sm([[71, 41], [75, 46], [71, 49], [68, 45]], 1), "#8a6a3a", 1.8);
    return { d, base: "#6fae4c", shade: "#5a963c", marks, glaze, over: tip };
  });
  add("bottle", "Bottle gourd", () => {
    const pts = prof([[13, 6], [20, 9], [30, 13], [40, 13.5], [48, 11.5], [56, 18], [66, 27], [78, 32], [88, 28], [95, 14]], 50, 1.4);
    const d = sm(pts, 1), glaze = { s: [[27, 82], [26, 70], [32, 62]], d: [43, 28], c: "#eaf2c4" };
    const marks = dots([[60, 72, 1.8], [44, 84, 1.8], [64, 86, 1.6], [56, 38, 1.4], [52, 26, 1.3], [38, 66, 1.4], [70, 70, 1.4]], "#a9bf66", null, glaze) + ln("M41 49Q50 52 59 49", "#adc06a", 1.6);
    return { d, base: "#c9d98a", shade: "#adc06a", marks, glaze, under: nub(50, 15, "#7a8a3a", 6, 10) };
  });
  add("apple", "Apple gourd", () => {
    const pts = [[50, 42], [60, 36], [74, 38], [86, 50], [88, 66], [82, 82], [68, 93], [50, 95], [32, 93], [18, 82], [12, 66], [14, 50], [26, 38], [40, 36]];
    const d = sm(pts, 1), glaze = { s: [[22, 72], [21, 60], [28, 50]], d: [21, 80], c: "#a7d48a" };
    const marks = ln("M50 44Q44 66 48 92", "#4b8238", 1.8) + dots([[34, 62, 1.6], [62, 58, 1.5], [70, 74, 1.6], [42, 82, 1.5], [58, 84, 1.4], [76, 60, 1.3], [30, 78, 1.4]], "#e4ecb8", null, glaze);
    const st = shp(sm([[48, 44], [46, 32], [44, 22], [48, 18], [51, 24], [52, 34], [53, 44]], 0.7), "#8a6a3a", 2.2);
    return { d, base: "#5f9a46", shade: "#4b8238", marks, glaze, under: st, over: leaf(50, 27, -18, "#8fbf5a", "#6f9a3e", 0.9) };
  });
  add("pear", "Pear gourd", () => {
    const pts = prof([[21, 7], [28, 9.5], [40, 12.5], [52, 18], [62, 25], [74, 29], [86, 26], [94, 13]], 50, 0);
    const d = sm(pts, 1), glaze = { s: [[29, 80], [27, 68], [33, 60]], d: [43, 36], c: "#fbf6e2" };
    const marks = [-0.68, -0.34, 0, 0.34, 0.68].map((a) => ln(`M${f(50 + a * 8)} 24Q${f(50 + a * 44)} 64 ${f(50 + a * 22)} 96`, "#4f8a3e", 3)).join("");
    return { d, base: "#f1ead0", shade: "#d9cfa8", marks, glaze, under: nub(50, 24, "#7a8a3a", -6, 10) };
  });
  add("spoon", "Spoon gourd", () => {
    const pts = prof([[12, 6], [22, 7], [34, 7.5], [46, 11], [56, 20], [68, 27], [80, 29], [90, 23], [95, 11]], 50, 1.2);
    const d = sm(pts, 1), glaze = { s: [[45, 44], [44, 32], [46, 22]], d: [33, 70], c: "#fbe89a", w: 2.8 };
    const tones = `<path d="M0 62C14 58 30 64 50 60C70 56 86 62 100 58V100H0Z" fill="#5e9440"/><path d="M60 62C70 60 80 62 100 58V100H64Z" fill="#4f8236"/>`;
    const marks = dots([[38, 80, 1.8], [56, 84, 1.8], [64, 72, 1.6], [46, 90, 1.5], [30, 74, 1.4]], "#e8e6b0", null, glaze);
    return { d, base: "#f2c94c", shade: "#dcae34", tones, marks, glaze, under: nub(50, 13, "#7a8a3a", 10, 10) };
  });
  add("lunar", "Mini Lunar gourd", () => {
    // a squat gourd ringed with soft points round its middle: the side points in the outline, the front ones as knobs
    const pts = [[50, 48], [62, 47], [72, 52], [78, 58], [88, 55], [93, 58], [86, 65], [84, 72], [92, 78], [88, 82], [78, 82], [70, 90], [60, 94], [50, 95], [40, 94], [30, 90], [22, 82], [12, 82], [8, 78], [16, 72], [14, 65], [7, 58], [12, 55], [22, 58], [28, 52], [38, 47]];
    const d = sm(pts, 0.7), glaze = { s: [[31, 62], [32, 56], [38, 53]], d: [26, 66], c: "#fbf6e2" };
    const tones = [-0.62, -0.2, 0.2, 0.62].map((a) => `<path d="M${f(50 + a * 40 - 6)} 100L${f(50 + a * 44 - 3)} 70Q${f(50 + a * 44)} 64 ${f(50 + a * 44 + 3)} 70L${f(50 + a * 40 + 6)} 100Z" fill="#5e9440"/>`).join("");
    const knob = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f(r * 0.8)}" fill="#efe6c4" stroke="${OL}" stroke-width="1.4"/><circle cx="${f(x - r * 0.3)}" cy="${f(y - r * 0.3)}" r="${f(r * 0.3)}" fill="#fbf6e2"/>`;
    const marks = [-0.5, 0, 0.5].map((a) => ln(`M${f(50 + a * 12)} 50Q${f(50 + a * 40)} 60 ${f(50 + a * 34)} 72`, "#8cb86a", 2.4)).join("") +
      dots([[38, 86, 1.4], [62, 86, 1.4], [50, 89, 1.3]], "#8cb86a", null, glaze);
    return { d, base: "#efe6c4", shade: "#d9cc9e", tones, marks, glaze, under: nub(50, 49, "#7a8a3a", 0, 9) };
  });
  add("spinning", "Tennessee spinning gourd", () => {
    const pts = prof([[30, 3.5], [38, 7], [48, 15], [60, 25], [72, 30], [82, 28], [90, 20], [95, 6]], 50, 0);
    const d = sm(pts, 1), glaze = { s: [[29, 76], [28, 66], [34, 58]], d: [27, 84], c: "#a7d48a" };
    const marks = [-0.62, -0.2, 0.2, 0.62].map((a) => ln(`M${f(50 + a * 6)} 32Q${f(50 + a * 44)} 66 ${f(50 + a * 18)} 96`, "#eef0c8", 3.2)).join("");
    return { d, base: "#5f9a46", shade: "#4b8238", marks, glaze, under: nub(50, 32, "#8a6a3a", 4, 9) };
  });
  add("wartyyellow", "Warty yellow gourd", () => {
    const pts = prof([[32, 13], [37, 22], [46, 29], [58, 33], [72, 32], [85, 26], [95, 12]], 50, 3.4);
    const d = sm(pts.map(([x, y], i) => [x + Math.sin(i * 1.7) * 1.4, y + Math.cos(i * 2.3) * 0.8]), 1);
    const glaze = { s: [[24, 70], [24, 58], [30, 50]], d: [22, 79], c: "#fde58a" };
    const marks = warts([[40, 46, 2.8], [58, 44, 2.6], [70, 56, 3], [50, 58, 3.2], [34, 64, 2.6], [62, 70, 3.2], [44, 76, 3], [74, 76, 2.6], [54, 86, 2.8], [36, 88, 2.4], [66, 88, 2.4], [28, 78, 2.2], [48, 38, 2]], "#f8dc72", "#fdeea8", glaze, "#c99420");
    return { d, base: "#f2c94c", shade: "#dcae34", marks, glaze, under: nub(50, 36, "#7a8a3a", 0, 10) };
  });
  add("bicolor", "Bicolor pear gourd", () => {
    const pts = prof([[20, 7], [27, 9.5], [38, 12.5], [50, 18], [60, 25], [72, 30], [84, 28], [93, 15]], 50, 0);
    const d = sm(pts, 1), glaze = { s: [[30, 54], [28, 44], [33, 36]], d: [28, 80], c: "#fbe89a" };
    const tones = `<path d="M0 60C18 56 34 64 50 59C66 54 82 62 100 57V100H0Z" fill="#5e9440"/><path d="M62 60C74 58 86 60 100 57V100H66Z" fill="#4f8236"/>`;
    const marks = [-0.66, -0.22, 0.22, 0.66].map((a) => ln(`M${f(50 + a * 8)} 22Q${f(50 + a * 46)} 62 ${f(50 + a * 22)} 96`, "#eef0c8", 2.4)).join("");
    return { d, base: "#f2c94c", shade: "#dcae34", tones, marks, glaze, under: nub(50, 22, "#7a8a3a", -8, 10) };
  });
  add("dumpling", "Sweet dumpling", () => {
    const glaze = { s: [[17, 70], [18, 62], [25, 58]], d: [15, 77], c: "#fffaf0" };
    const p = pumpkin({ W: 41, H: 24, n: 5, cols: ["#f3e6c4", "#f8eed6", "#e3d3a8", "#f3e6c4"], rib: "#4f9a4a", ribW: 3.2, glaze });
    p.marks += dots([[34, 74, 1.6], [62, 70, 1.6], [46, 86, 1.5], [70, 84, 1.4], [28, 86, 1.3]], "#e6a24a", null, glaze);
    p.under = stem(50, p.top + 6, 11, 5, "#7d8a3a", 3.8);
    p.over = curl(55, p.top + 2, 0.9);
    return p;
  });
  add("egg", "Egg gourd", () => {
    const pts = prof([[30, 4], [36, 16], [46, 24], [58, 28], [70, 29], [82, 26], [91, 18], [95, 6]], 50, 0);
    const d = sm(pts, 1), glaze = { s: [[32, 70], [31, 56], [37, 46]], d: [31, 80], c: "#fffaf0" };
    const marks = dots([[60, 52, 1.2], [66, 70, 1.3], [54, 84, 1.2], [44, 60, 1], [70, 84, 1]], "#c9bc9a", null, glaze);
    return { d, base: "#f1ead8", shade: "#dcd0b6", marks, glaze, under: nub(50, 31, "#8a8a5a", 0, 8) };
  });
  add("warty", "Goblin warty gourd", () => {
    const glaze = { s: [[22, 60], [23, 50], [30, 44]], d: [20, 68], c: "#a9cc7a" };
    const p = pumpkin({ W: 37, H: 32, n: 5, cols: ["#557f38", "#648f44", "#42692b", "#5a8540"], rib: "#36592a", glaze,
      bump: (a) => 1 + 0.04 * Math.pow(Math.max(0, Math.sin(a * 11)), 6) });
    p.marks += warts([[38, 50, 3.6], [62, 48, 3.4], [70, 64, 3.8], [50, 64, 3.4], [32, 74, 3.6], [58, 80, 4], [42, 88, 3], [74, 80, 3], [50, 44, 2.6], [26, 62, 2.8], [62, 90, 2.6]], "#9cbc52", "#c8de80", glaze, "#36592a");
    p.under = nub(50, p.top + 4, "#8a6a3a", 0, 11);
    return p;
  });

  const ORDER = ["pumpkin", "white", "golden", "jarrahdale", "cinderella", "knucklehead", "jackbelittle", "turban", "acorn", "delicata", "butternut", "spaghetti",
    "hubbard", "kabocha", "carnival", "red", "cheese", "crookneck", "swan", "bottle", "apple", "pear", "spoon", "lunar", "spinning", "wartyyellow", "bicolor", "dumpling", "egg", "warty"];
  const cache = {};
  function svg(id, sw = 3.2) {
    const k = id + "|" + sw;
    if (!cache[k]) cache[k] = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${build(G[id].fn(), sw)}</svg>`;
    return cache[k];
  }
  const uri = (s) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
  const LIST = ORDER.map((id) => ({ id, name: G[id].name, rare: !!G[id].rare, src: uri(svg(id)), big: uri(svg(id, 1.7)) }));
  return { LIST, svg, uri, build, sm, prof, stem, leaf, curl, pumpkin };
})();
