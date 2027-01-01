/* Turtle Tilt art: a jungle pond garden (a reskin of the old Snail Mail). The board is a set of pale river-pebble stepping
 * stones in a shallow pool; the turtles are ornate wood turtles (Rhinoclemmys pulcherrima) seen from above, each with a
 * lotus on its back; each one's home is a sunken, tile-shaped pool with a rim in its lotus colour. The jungle round the board
 * is baked into pictures (tools/bake-jungle.html + bake-jungle.py); this file holds only the pieces the game draws live.
 * Flat fills, one #7a4e32 outline, round joins, never pure white. Every cell is 100 units; drawings are centred on (0, 0).
 * The turtles face the player (head at the bottom), so they never have to turn round to slide. */
window.ART = (function () {
  "use strict";
  const O = "#7a4e32", CREAM = "#fffaf3", U = 100, M = 30;
  const ol = (w = 3) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const f1 = (n) => Math.round(n * 10) / 10;
  const PT = (pts, close = true) => "M" + pts.map(([x, y]) => f1(x) + " " + f1(y)).join("L") + (close ? "Z" : "");
  // the turtles: one olive shell for all, told apart by the lotus on its back and the matching rim of its home pool;
  // a shape mark for the colour-blind switch.
  const TURTLES = [
    { name: "pink lotus", mark: "heart", petal: "#f4a9bd", dark: "#e58aa5", tip: "#dc6a8c", rim: "#eb8fa8", rimD: "#c96a87", centre: "#f2c94c" },
    { name: "cream lotus", mark: "star", petal: "#fdf4dc", dark: "#ead9ae", tip: "#f3dd9f", rim: "#f3e7c4", rimD: "#c9b47a", centre: "#e9ae2f" },
    { name: "yellow water lily", mark: "leaf", petal: "#f8de78", dark: "#e6b93c", tip: "#eeb92f", rim: "#f3d25a", rimD: "#cfa22a", centre: "#f0922f" },
    { name: "blue water lily", mark: "drop", petal: "#aeaaee", dark: "#8a86d6", tip: "#7470c8", rim: "#9592de", rimD: "#6c68b8", centre: "#f2d14a" },
  ];
  const SKIN = "#8ea05a", SKIN_D = "#74864a";
  // the colour-blind marks: one arcade-wide setting, off unless a player turned it on (How to play has the switch)
  const MARKS_KEY = "cozy.colour-marks";
  const marksOn = () => { try { return localStorage.getItem(MARKS_KEY) === "on"; } catch (e) { return false; } };
  function setMarks(on) { try { localStorage.setItem(MARKS_KEY, on ? "on" : "off"); } catch (e) { /* blocked */ } }
  const PAVE = "#d2c6ae", PAVE_GROUT = "#3f5a46";

  // the shape marks, about r across, centred on (x, y)
  function markPath(kind, x, y, r) {
    const s = r / 10, T = (d) => `<path transform="translate(${f1(x)} ${f1(y)}) scale(${f1(s * 100) / 100})" d="${d}"`;
    if (kind === "heart") return T("M0 9C-6 4.6-10 1-10-3.4A5.2 5.2 0 0 1 0-6.4 5.2 5.2 0 0 1 10-3.4C10 1 6 4.6 0 9Z");
    if (kind === "star") return T("M0-10L2.9-3.9 9.5-3.1 4.6 1.4 5.9 8.1 0 4.8-5.9 8.1-4.6 1.4-9.5-3.1-2.9-3.9Z");
    if (kind === "leaf") return T("M-7.5 7.5C-9.5-2.5-3.5-9 8.5-9.5 8.5 2.5 2 9-7.5 7.5Z");
    return T("M0-10C4 -4.5 7.5-0.5 7.5 3.2A7.5 7.5 0 0 1-7.5 3.2C-7.5-0.5-4-4.5 0-10Z");   // drop
  }
  const mark = (kind, x, y, r, fill, line = O, w = 1.8) => markPath(kind, x, y, r) + ` fill="${fill}" stroke="${line}" stroke-width="${f1(w * 10 / r)}" stroke-linejoin="round"/>` + (kind === "leaf" ? `<path transform="translate(${f1(x)} ${f1(y)}) scale(${f1(r / 10 * 100) / 100})" d="M-5.5 5.5L4.5-5" fill="none" stroke="${line}" stroke-width="${f1(w * 8 / r)}" stroke-linecap="round"/>` : "");

  /* ---------- the shell: real scutes ---------- */
  // Coordinates: x across, y toward the head (screen down). Outer ellipse = the rim of marginals, inner = the disc of
  // 5 vertebral scutes down the middle and 4 costal scutes each side.
  const RXo = 32, RYo = 35, RXi = 25, RYi = 28;
  const SHELL = (function () {
    const arc = (yA, yB, n) => { const tA = Math.acos(yA / RYi), tB = Math.acos(yB / RYi), o = []; for (let k = 0; k <= n; k++) { const t = tA + (tB - tA) * k / n; o.push([RXi * Math.sin(t), RYi * Math.cos(t)]); } return o; };
    const yb = [27.5, 16.5, 6, -4.5, -15.5, -27.5], wb = [4, 7.5, 9, 9, 7.5, 4];
    const wm = [0, 1, 2, 3, 4].map((k) => Math.max(wb[k], wb[k + 1]) + 2.4), ym = [0, 1, 2, 3, 4].map((k) => (yb[k] + yb[k + 1]) / 2);
    const vert = [0, 1, 2, 3, 4].map((k) => [[-wb[k], yb[k]], [wb[k], yb[k]], [wm[k], ym[k]], [wb[k + 1], yb[k + 1]], [-wb[k + 1], yb[k + 1]], [-wm[k], ym[k]]]);
    const P = [1, 2, 3].map((k) => [wm[k], ym[k]]), ye = [1, 2, 3].map((k) => ym[k] - 4);
    const right = [
      [[wb[0], yb[0]]].concat(arc(yb[0], ye[0], 5), [P[0], [wb[1], yb[1]], [wm[0], ym[0]]]),
      [P[0]].concat(arc(ye[0], ye[1], 4), [P[1], [wb[2], yb[2]]]),
      [P[1]].concat(arc(ye[1], ye[2], 4), [P[2], [wb[3], yb[3]]]),
      [P[2]].concat(arc(ye[2], yb[5], 5), [[wb[5], yb[5]], [wm[4], ym[4]], [wb[4], yb[4]]]),
    ];
    const mir = (pts) => pts.map(([x, y]) => [-x, y]);
    const cost = [];
    right.forEach((p) => { cost.push({ pts: p, side: 1 }); cost.push({ pts: mir(p).reverse(), side: -1 }); });
    const marg = [], N = 11;
    for (let j = 0; j < N; j++) {
      const t0 = Math.PI * j / N, t1 = Math.PI * (j + 1) / N, tm = (t0 + t1) / 2;
      const o = [t0, tm, t1].map((t) => [RXo * Math.sin(t), RYo * Math.cos(t)]), i = [t1, tm, t0].map((t) => [RXi * Math.sin(t), RYi * Math.cos(t)]);
      const r = o.concat(i);
      marg.push({ pts: r, side: 1 }); marg.push({ pts: mir(r), side: -1 });
    }
    return { vert, cost, marg };
  })();
  const cen = (pts) => [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length];
  const inset = (pts, k, c) => pts.map(([x, y]) => [c[0] + (x - c[0]) * k, c[1] + (y - c[1]) * k]);

  // the ornate wood turtle's eye spot in a scute: an outer soft orange-red ring, an inner ochre ring, a dark centre
  function scuteRings(pts) {
    const c = cen(pts);
    return `<path d="${PT(inset(pts, 0.68, c))}" fill="none" stroke="${RING1}" stroke-width="1.2" stroke-linejoin="round"/>` +
      `<path d="${PT(inset(pts, 0.42, c), true)}" fill="none" stroke="${RING2}" stroke-width="1.1" stroke-linejoin="round"/>` +
      "";
  }
  // the carapace, drawn from above: olive base, brighter gold and cream rings (Jaime's pick, shell option d)
  const SH = { shell: "#52692f", L: "#627a38", D: "#41562a", m: "#2c3c1c" };
  const RING1 = "#e2c25a", RING2 = "#f3ead0", STRIPE_R = RING1, STRIPE_Y = RING2;
  function carapace(S, i) {
    let s = `<ellipse rx="${RXo}" ry="${RYo}" fill="${SH.m}"/><ellipse rx="${RXi}" ry="${RYi}" fill="${SH.shell}"/>`;
    const seam = `stroke="${SH.m}" stroke-width="1.3" stroke-linejoin="round"`;
    SHELL.cost.forEach((p) => { s += `<path d="${PT(p.pts)}" fill="${p.side > 0 ? SH.D : SH.L}" ${seam}/>`; });
    SHELL.vert.forEach((p) => { s += `<path d="${PT(p)}" fill="${SH.shell}" ${seam}/>`; });
    SHELL.marg.forEach((p) => { s += `<path d="${PT(p.pts)}" fill="${p.side > 0 ? SH.D : SH.L}" stroke="${SH.m}" stroke-width="1.3" stroke-linejoin="round"/>`; });
    SHELL.cost.forEach((p) => { s += scuteRings(p.pts); });
    SHELL.vert.forEach((p) => { s += scuteRings(p); });
    SHELL.marg.forEach((p, mi) => {
      if (mi % 4 > 1) return;
      const o = p.pts, m = [(o[1][0] + o[4][0]) / 2, (o[1][1] + o[4][1]) / 2], k = 0.3;
      s += `<path d="M${f1(m[0] + (o[1][0] - o[4][0]) * k)} ${f1(m[1] + (o[1][1] - o[4][1]) * k)}L${f1(m[0] - (o[1][0] - o[4][0]) * k)} ${f1(m[1] - (o[1][1] - o[4][1]) * k)}" stroke="${RING2}" stroke-width="1.3" stroke-linecap="round" opacity="0.8"/>`;
    });
    return s + `<ellipse rx="${RXo}" ry="${RYo}" fill="none" ${ol(2.4)}/>`;
  }

  /* ---------- a turtle, seen from above with its face turned to the player ---------- */
  // look: "" usual, "happy" closed smiling eyes (home), "bump" squinting for a moment
  function turtle(i, look = "") {
    const S = TURTLES[i % TURTLES.length];
    let s = `<g transform="translate(0 -1) scale(0.95)">`;
    s += `<ellipse cx="2" cy="-6" rx="36" ry="39" fill="${O}" opacity="0.16"/>`;
    // tail and legs: scaly olive-green, a few orange spots
    s += `<path d="M-5 -38L0 -52L5 -38Z" fill="${SKIN}" ${ol(2.2)}/>`;
    [[1, 1], [-1, -1]].forEach(([sx, rot]) => {
      s += `<g transform="translate(${sx * 33} 9) rotate(${-32 * rot})"><ellipse rx="12" ry="6.6" fill="${SKIN}" ${ol(2.2)}/><path d="M${sx * 3} -4Q${sx * 8} 0 ${sx * 3} 4" fill="none" stroke="${SKIN_D}" stroke-width="1.6" stroke-linecap="round"/><circle cx="-3" cy="-1.5" r="1.4" fill="${RING1}"/><circle cx="2" cy="2" r="1.2" fill="${RING1}"/></g>`;
      s += `<g transform="translate(${sx * 27} -31) rotate(${28 * rot})"><ellipse rx="9.5" ry="6" fill="${SKIN}" ${ol(2.2)}/><circle cx="-2" cy="-1" r="1.3" fill="${RING1}"/><path d="M2 -3Q5 0 2 3" fill="none" stroke="${SKIN_D}" stroke-width="1.5" stroke-linecap="round"/></g>`;
    });
    // the head: olive-green with fine red-orange and yellow stripes, a storybook eye each side
    s += `<ellipse cx="0" cy="35" rx="14" ry="12.5" fill="${SKIN}" ${ol(2.4)}/>`;
    s += [-1, 1].map((q) => `<path d="M${q * 6.5} 27.5Q${q * 11.5} 29 ${q * 13} 34" fill="none" stroke="${STRIPE_R}" stroke-width="1.5" stroke-linecap="round"/><path d="M${q * 9.5} 30.5Q${q * 12.5} 33 ${q * 12.6} 37.5" fill="none" stroke="${STRIPE_Y}" stroke-width="1.4" stroke-linecap="round"/>`).join("");
    s += `<path d="M-4 44.5Q0 47 4 44.5" fill="none" stroke="${STRIPE_Y}" stroke-width="1.3" stroke-linecap="round" opacity="0"/>`;
    s += `<g transform="translate(0 -8)">${carapace(S, i)}</g>`;
    s += `<g transform="translate(0 -8)">${bloomTop(i, 21)}</g>`;   // its flower, big, seen from above, in its home flower's colours
    [-1, 1].forEach((q) => {
      const ex = q * 6.4, ey = 35;
      s += `<ellipse cx="${ex}" cy="${ey}" rx="4.7" ry="5.5" fill="#fffaf2" ${ol(1.9)}/>`;
      if (look === "happy") s += `<path d="M${ex - 3} ${ey + 1.4}Q${ex} ${ey - 3.2} ${ex + 3} ${ey + 1.4}" fill="none" stroke="#4a2f1c" stroke-width="2" stroke-linecap="round"/>`;
      else if (look === "bump") s += `<path d="M${ex - 2.8} ${ey}H${ex + 2.8}" stroke="#4a2f1c" stroke-width="2.1" stroke-linecap="round"/>`;
      else s += `<ellipse cx="${ex - 0.4}" cy="${ey + 0.8}" rx="2.6" ry="3.7" fill="#4a2f1c"/><circle cx="${ex + 0.5}" cy="${ey - 1.3}" r="1" fill="#fffaf2"/>`;
    });
    s += look === "happy" ? `<path d="M-3.6 42.2Q0 47.4 3.6 42.2Z" fill="#d9776f" stroke="#4a2f1c" stroke-width="1.5" stroke-linejoin="round"/>` : `<path d="M-3.2 42.4Q0 45.4 3.2 42.4" fill="none" stroke="#4a2f1c" stroke-width="1.7" stroke-linecap="round"/>`;
    s += `<ellipse cx="-11.2" cy="40.6" rx="2.4" ry="1.7" fill="#ffb0a0"/><ellipse cx="11.2" cy="40.6" rx="2.4" ry="1.7" fill="#ffb0a0"/>`;
    return s + `</g>`;
  }

  /* ---------- a turtle's home: a round glazed pool with a lily pad, and a lotus in the turtle's colour ---------- */
  function mat(i) {
    const S = TURTLES[i % TURTLES.length], id = "pm" + (i % 4);
    // a sunken pool cut into the board: the same rounded square as a stone, filling its tile, a flat inset border in the home colour,
    // clear turquoise water inside with a shadow along the top and left edges, and a little lily pad
    let s = `<rect x="-46.5" y="-46.5" width="93" height="93" rx="19" fill="#a8e6e2"/>`;
    s += `<rect x="-43" y="-43" width="86" height="86" rx="15" fill="${S.rim}"/><rect x="-43" y="-43" width="86" height="86" rx="15" fill="none" stroke="${S.rimD}" stroke-width="2.2"/>`;
    s += `<rect x="-36" y="-36" width="72" height="72" rx="10" fill="none" stroke="${S.rimD}" stroke-width="1.3" opacity="0.55"/>`;
    s += `<defs><clipPath id="${id}"><rect x="-31" y="-31" width="62" height="62" rx="8"/></clipPath></defs>`;
    s += `<rect x="-31" y="-31" width="62" height="62" rx="8" fill="#237f8a"/>`;
    s += `<g clip-path="url(#${id})"><rect x="-27" y="-27" width="62" height="62" rx="8" fill="#4db5b6"/><rect x="-22" y="-22" width="52" height="52" rx="6" fill="#5cc2c0" opacity="0.7"/></g>`;
    s += `<path d="M12 -14A14 14 0 0 1 22 -4M-12 18A14 14 0 0 0 -2 22" fill="none" stroke="#a8e6e2" stroke-width="2" stroke-linecap="round" opacity="0.8"/>`;
    s += `<g transform="translate(8 9) rotate(-40)"><path d="M0 0L8 -3.4A8.7 8.7 0 1 1 8 3.4Z" fill="#5aa968" ${ol(1.6)}/><path d="M0 0L-7 -2.5M0 0L-4.5 5.5M0 0L1 8" stroke="#3f8a52" stroke-width="1.1" stroke-linecap="round"/></g>`;
    return s;
  }

  // A simple lotus seen from above, always open: 7 broad petals in one ring and a clear centre. The same flower is on the
  // turtle's back (big); the pool's rim is its colour.
  function bloomTop(i, R) {
    const S = TURTLES[i % TURTLES.length], st = `stroke="${O}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"`;
    let s = "";
    for (let k = 0; k < 7; k++) s += `<g transform="rotate(${f1(k * 360 / 7)})"><path d="M0 ${f1(-R * 0.2)}C${f1(-R * 0.5)} ${f1(-R * 0.35)} ${f1(-R * 0.46)} ${f1(-R * 0.92)} 0 ${f1(-R)}C${f1(R * 0.46)} ${f1(-R * 0.92)} ${f1(R * 0.5)} ${f1(-R * 0.35)} 0 ${f1(-R * 0.2)}Z" fill="${S.petal}" ${st}/><path d="M0 ${f1(-R * 0.36)}V${f1(-R * 0.82)}" stroke="${S.tip}" stroke-width="2.2" stroke-linecap="round"/></g>`;
    s += `<circle r="${f1(R * 0.27)}" fill="${S.centre}" ${st}/>`;
    if (marksOn()) s += mark(S.mark, 0, 0, R * 0.36, CREAM, O, 1.2);
    return `<g>${s}</g>`;
  }
  // (kept under the old name for the game code) flag: 1 when its turtle is home, which adds a soft ripple ring round the pool; the flower is always open
  function mailbox(i, flag = 0, letter = false) {
    const ring = flag ? `<g transform="translate(30 30)"><rect x="-49" y="-49" width="98" height="98" rx="21" fill="none" stroke="#d8fbf5" stroke-width="3.4" opacity="0.9"/><rect x="-54" y="-54" width="108" height="108" rx="26" fill="none" stroke="#bff3ee" stroke-width="2" opacity="0.6"/></g>` : "";
    return `<g class="mbox" transform="translate(-30 -30)">${ring}</g>`;
  }
  const bloom = (i, open, gift, k = 1) => `<g transform="scale(${k})">${bloomTop(i, 15)}</g>`;

  /* ---------- plants and things the turtles bump into ---------- */
  // a palm frond: a curved stem with leaflets down both sides (flat two-tone greens)
  function frond(x, y, ang, len, nl, dark, light, sw = 2.6) {
    const a = ang * Math.PI / 180, sx = Math.sin(a), cx = Math.cos(a), sg = sx >= 0 ? 1 : -1;
    const p0 = [x, y], p1 = [x + sx * len * 0.6, y - cx * len * 0.85], p2 = [x + sx * len * 1.05 + sg * len * 0.25, y - cx * len * 0.55 + len * 0.35];
    const B = (t) => [(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]];
    const T = (t) => { const dx = 2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]), dy = 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]), l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
    let d = "";
    for (let k = 0; k < nl; k++) {
      const t = 0.18 + 0.8 * k / (nl - 1), [bx, by] = B(t), [tx, ty] = T(t), L = len * 0.3 * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, t * 1.05))) * (t > 0.92 ? 0.6 : 1);
      [1, -1].forEach((q) => {
        const nx = -ty * q, ny = tx * q, dx = tx * 0.45 + nx * 0.9, dy = ty * 0.45 + ny * 0.9, l = Math.hypot(dx, dy);
        d += `M${f1(bx)} ${f1(by)}L${f1(bx + dx / l * L)} ${f1(by + dy / l * L)}`;
      });
    }
    const stem = `M${f1(p0[0])} ${f1(p0[1])}Q${f1(p1[0])} ${f1(p1[1])} ${f1(p2[0])} ${f1(p2[1])}`;
    return `<path d="${d}" fill="none" stroke="${dark}" stroke-width="${sw + 2.2}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${light}" stroke-width="${sw}" stroke-linecap="round"/><path d="${stem}" fill="none" stroke="${dark}" stroke-width="2.4" stroke-linecap="round"/>`;
  }
  // a big tropical leaf: a lanceolate blade with a light half, midrib and side veins; base at (x, y), pointing up before rotation
  function tleaf(x, y, rot, len, w, light, dark, line = O, lw = 1.8) {
    const blade = `M0 0C${-w} ${-len * 0.3} ${-w * 0.8} ${-len * 0.78} 0 ${-len}C${w * 0.8} ${-len * 0.78} ${w} ${-len * 0.3} 0 0Z`;
    let v = ""; for (let k = 1; k < 4; k++) { const yy = -len * k * 0.2; v += `M0 ${f1(yy)}L${f1(-w * 0.6)} ${f1(yy - len * 0.1)}M0 ${f1(yy)}L${f1(w * 0.6)} ${f1(yy - len * 0.1)}`; }
    return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${rot})"><path d="${blade}" fill="${dark}" stroke="${line}" stroke-width="${lw}" stroke-linejoin="round"/><path d="M0 0C${-w} ${-len * 0.3} ${-w * 0.8} ${-len * 0.78} 0 ${-len}Z" fill="${light}"/><path d="M0 0V${f1(-len * 0.92)}${v}" fill="none" stroke="${line}" stroke-width="${f1(lw * 0.7)}" stroke-linecap="round" opacity="0.7"/><path d="${blade}" fill="none" stroke="${line}" stroke-width="${lw}" stroke-linejoin="round"/></g>`;
  }
  // a pothos heart leaf (green with a cream-yellow variegated patch), at (x, y)
  const pothosLeaf = (x, y, rot, k = 1) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${rot}) scale(${k})"><path d="M0 7C-10 0 -10 -9 -3.4 -8C-1.2 -7.8 0 -6 0 -4.6C0 -6 1.2 -7.8 3.4 -8C10 -9 10 0 0 7Z" fill="#4f9d5c" ${ol(1.6)}/><path d="M0 6.4C-6 2 -7.4 -3 -4 -5C-2 -1 -1.4 2 0 6.4Z" fill="#cfd56a"/><path d="M0 6V-4" stroke="${O}" stroke-width="1" stroke-linecap="round" opacity="0.6"/></g>`;

  /* top-down obstacles: every solid blocker is seen from above, like the turtles */
  const blobPath = (pts) => { const n = pts.length; let d = `M${f1((pts[n - 1][0] + pts[0][0]) / 2)} ${f1((pts[n - 1][1] + pts[0][1]) / 2)}`; for (let k = 0; k < n; k++) { const p = pts[k], q = pts[(k + 1) % n]; d += `Q${f1(p[0])} ${f1(p[1])} ${f1((p[0] + q[0]) / 2)} ${f1((p[1] + q[1]) / 2)}`; } return d + "Z"; };
  const ring = (cx, cy, rad, n, jit, seed, sq = 1) => { const q = rngOf(seed); return Array.from({ length: n }, (_, k) => { const a = (k / n) * Math.PI * 2 + 0.3, r = rad * (1 - jit + q() * jit * 2); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * sq]; }); };
  const shadowTop = (rx, ry) => `<ellipse cx="3" cy="9" rx="${rx}" ry="${ry}" fill="${O}" opacity="0.22"/>`;
  const mossPatch = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-14 2C-16 -8 -6 -12 0 -9C6 -13 15 -7 13 2C16 8 6 11 0 9C-6 12 -15 9 -14 2Z" fill="#6fae5a" ${ol(1.6 / k)}/><circle cx="-5" cy="-1" r="2.4" fill="#8dc872"/><circle cx="5" cy="3" r="2" fill="#8dc872"/><circle cx="1" cy="-4" r="1.6" fill="#4f8f45"/></g>`;
  // a round faceted boulder from above: a rounded polygon with a pale high plane, a shaded lower plane, a crack and moss
  function stone(v) {
    const n = 12, pts = ring(0, 2, 34, n, 0.07, 31 + v * 17), sc = (p, k, dx, dy) => [p[0] * k + dx, p[1] * k + dy];
    const light = PT([pts[7], pts[8], pts[9], pts[10], pts[11], pts[0], sc(pts[0], 0.6, -4, -4), sc(pts[9], 0.55, -4, -4), sc(pts[7], 0.6, -4, -4)]);
    const dark = PT([pts[2], pts[3], pts[4], pts[5], pts[6], sc(pts[6], 0.6, 4, 5), sc(pts[4], 0.5, 4, 5), sc(pts[2], 0.6, 4, 5)]);
    let s = `<g transform="translate(0 2)">${shadowTop(40, 32)}<path d="${PT(pts)}" fill="#a9b0b0" ${ol(3)}/>`;
    s += `<path d="${light}" fill="#c9cfcd"/><path d="${dark}" fill="#8d9797"/>`;
    s += `<path d="M${f1(pts[7][0] * 0.6 - 4)} ${f1(pts[7][1] * 0.6 - 4)}L${f1(pts[9][0] * 0.55 - 4)} ${f1(pts[9][1] * 0.55 - 4)}L${f1(pts[0][0] * 0.6 - 4)} ${f1(pts[0][1] * 0.6 - 4)}M${f1(pts[2][0] * 0.6 + 4)} ${f1(pts[2][1] * 0.6 + 5)}L${f1(pts[4][0] * 0.5 + 4)} ${f1(pts[4][1] * 0.5 + 5)}L${f1(pts[6][0] * 0.6 + 4)} ${f1(pts[6][1] * 0.6 + 5)}" fill="none" stroke="${O}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += `<path d="M2 -6L8 2L4 8L10 17" fill="none" stroke="${O}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += `<path d="${PT(pts)}" fill="none" ${ol(3)}/>`;
    s += v % 3 === 0 ? mossPatch(-14, -15, 1.05) + mossPatch(19, 17, 0.7) : mossPatch(-19, 12, 1.0) + mossPatch(14, -18, 0.8);
    return s + `<ellipse cx="${v % 3 ? 27 : -31}" cy="${v % 3 ? 26 : 24}" rx="4.6" ry="3.4" fill="#c9cfcd" ${ol(1.5)}/></g>`;
  }
  // a tree stump from above: bark rim, pale cut face with growth rings and a crack, moss on one edge
  function stump() {
    const bark = ring(0, 2, 34, 14, 0.06, 77), face = ring(0, 2, 26, 14, 0.05, 78);
    let s = `<g transform="translate(0 2)">${shadowTop(39, 31)}<path d="${blobPath(bark)}" fill="#a98662" ${ol(3.2)}/>`;
    s += bark.map(([x, y], k) => k % 2 ? "" : `<path d="M${f1(x * 0.9)} ${f1(y * 0.9 - 2)}L${f1(x * 1.04)} ${f1(y * 1.04 - 2)}" stroke="#7d5c3e" stroke-width="2" stroke-linecap="round"/>`).join("");
    s += `<path d="${blobPath(face)}" fill="#d6c094" ${ol(1.8)}/>`;
    [19, 12, 6].forEach((rr, k) => { s += `<path d="${blobPath(ring(0, 2, rr, 10, 0.07, 80 + k))}" fill="none" stroke="#b49a6c" stroke-width="1.6"/>`; });
    s += `<circle cx="0" cy="2" r="1.7" fill="#9c8256"/><path d="M0 2L13 -10L21 -13M0 2L-8 13L-14 17" fill="none" stroke="#9c8256" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += mossPatch(-21, 14, 0.95) + `<path d="M22 13L26 7M26 17L31 13" stroke="#4f8f45" stroke-width="2" stroke-linecap="round"/>`;
    return s + `</g>`;
  }
  // a fallen log from above: bark with grooves, a pale cut end, a branch stub, moss, and a bracket fungus or a fern sprout
  function log(v) {
    let s = `<g transform="translate(0 2)">${shadowTop(42, 22)}`;
    s += `<path d="M-40 -6C-42 -13 -34 -17 -26 -16H26C33 -16 37 -10 37 0C37 10 33 16 26 16H-26C-34 17 -43 12 -40 5Z" fill="#a4825c" ${ol(3.2)}/>`;
    s += `<path d="M-34 -9C-14 -12 14 -12 30 -9M-36 1C-14 -2 14 -2 33 1M-34 9C-14 6 14 6 30 9" fill="none" stroke="#7d5c3e" stroke-width="2.2" stroke-linecap="round"/><path d="M-30 -13H24" stroke="#bb9a74" stroke-width="2.4" stroke-linecap="round"/>`;
    s += `<ellipse cx="34" cy="0" rx="6.5" ry="14.5" fill="#d6c094" ${ol(2)}/><ellipse cx="34" cy="0" rx="3.6" ry="8.6" fill="none" stroke="#b49a6c" stroke-width="1.4"/><circle cx="34" cy="0" r="1.2" fill="#9c8256"/>`;
    s += `<circle cx="-12" cy="-13" r="3.6" fill="#d6c094" ${ol(1.5)}/><circle cx="-12" cy="-13" r="1.5" fill="none" stroke="#b49a6c" stroke-width="1"/>`;
    s += mossPatch(-22, 2, 0.9) + mossPatch(6, -2, 0.7);
    if (v % 2 === 0) s += `<g transform="translate(14 13)"><path d="M-9 0C-8 -8 8 -8 9 0Z" fill="#efe3c6" ${ol(1.5)}/><path d="M-5 -3C-2 -5 2 -5 5 -3" stroke="#cdbb92" stroke-width="1.2" fill="none"/></g><g transform="translate(-3 14) scale(0.75)"><path d="M-9 0C-8 -8 8 -8 9 0Z" fill="#efe3c6" ${ol(1.8)}/></g>`;
    else s += [-50, 0, 50].map((a) => `<g transform="translate(-4 -1) rotate(${a})"><path d="M0 0C-4 -5 -3 -13 0 -17C3 -13 4 -5 0 0Z" fill="#5aa86a" ${ol(1.3)}/><path d="M0 -2V-14" stroke="#2f6b4a" stroke-width="1" stroke-linecap="round"/></g>`).join("");
    return s + `</g>`;
  }
  // boulders ("o"), tree stumps ("p": the old flower-pot cells, so saved gardens keep working) and fallen logs ("l")
  function block(c, v) { return c === "o" ? stone(v) : c === "p" ? stump() : log(v); }

  /* ---------- the ground: wet stone paving ---------- */
  function rngOf(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const leaf = (x, y, rot, c, k = 1, line = O) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${rot | 0}) scale(${k})"><path d="M-9 0C-5 -6.5 5 -6.5 9 0 5 6.5 -5 6.5 -9 0Z" fill="${c}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/><path d="M-13 1L-9 0H7" fill="none" stroke="${line}" stroke-width="1.6" stroke-linecap="round"/></g>`;
  // sticky moss: a lumpy, living patch (no straight edge, no dashes, nothing like a round pool)
  function moss(x, y, seed = 1) {
    const r = rngOf(seed * 131 + 7);
    // a flat carpet of moss lying on the stone (ground you can step on): low, no mounds, no shadow, the stone's edge still showing
    let s = `<g transform="translate(${x} ${y})"><rect x="-36" y="-36" width="72" height="72" rx="15" fill="#86b25e"/>`;
    s += `<rect x="-36" y="-36" width="72" height="72" rx="15" fill="none" stroke="#5f9a4c" stroke-width="2.2"/>`;
    const cols = ["#6fa352", "#9cc56e", "#5c9448", "#b2d283", "#7fb05a"];
    for (let k = 0; k < 70; k++) {
      const a2 = r() * Math.PI * 2, d = Math.sqrt(r()) * 33, px = Math.max(-32, Math.min(32, Math.cos(a2) * d * 1.05)), py = Math.max(-32, Math.min(32, Math.sin(a2) * d * 1.05)), c = cols[k % 5], q = 1.5 + r() * 1.1;
      if (k % 3 === 0) s += `<g transform="translate(${f1(px)} ${f1(py)}) rotate(${(r() * 120) | 0})" fill="${c}"><circle cx="0" cy="-${f1(q)}" r="${f1(q)}"/><circle cx="${f1(q * 0.9)}" cy="${f1(q * 0.5)}" r="${f1(q)}"/><circle cx="${f1(-q * 0.9)}" cy="${f1(q * 0.5)}" r="${f1(q)}"/></g>`;
      else s += `<ellipse cx="${f1(px)}" cy="${f1(py)}" rx="${f1(q * 1.3)}" ry="${f1(q * 0.7)}" transform="rotate(${(r() * 180) | 0} ${f1(px)} ${f1(py)})" fill="${c}"/>`;
    }
    return s + `</g>`;
  }
  // stepping stones floating in a shallow pool: every cell is a flat, rounded stone slab (its size and corners vary a little, on
  // a fixed hash) with a soft light-blue water outline, and thin channels of calm turquoise water run between all the stones and
  // round the board's edge. The channels shimmer and trickle very gently (classes shim-h / shim-v in style.css). Quiet details on
  // the stones: pebbles, a hairline crack, little leaves and a touch of moss; soft leaf-shadow dapples over it all.
  const TONES = [["#ddd2bd", "#b7a98f"], ["#d2c6ae", "#ab9d83"], ["#c9bca4", "#a2947a"], ["#d0c3ab", "#a99b82"]];   // pale river pebble

  // calm, quiet stone detail on a fixed hash: speckle, a faint strata line or two, a soft worn edge, a wet darkening where the
  // stone meets the water, and now and then a tiny moss tuft or lichen spot at a corner
  function stoneTexture(x, y, sz, rx, tn, h) {
    const q = rngOf(h ^ 0x9e3779b9);
    let s = `<rect x="${f1(x + 2)}" y="${f1(y + 2)}" width="${f1(sz - 4)}" height="${f1(sz - 4)}" rx="${rx - 1}" fill="none" stroke="#6f8a86" stroke-width="4.5" opacity="0.2"/>`;
    s += `<path d="M${f1(x + rx + 2)} ${f1(y + 4.2)}H${f1(x + sz - rx - 2)}M${f1(x + 4.2)} ${f1(y + rx + 2)}V${f1(y + sz - rx - 8)}" fill="none" stroke="#f4eddc" stroke-width="2.2" stroke-linecap="round" opacity="0.75"/>`;
    for (let k = 0; k < 2; k++) {
      const yy = y + sz * (0.3 + 0.35 * k) + q() * 8, x0 = x + 9 + q() * 8, x1 = x + sz - 9 - q() * 8;
      s += `<path d="M${f1(x0)} ${f1(yy)}Q${f1((x0 + x1) / 2)} ${f1(yy + (q() - 0.5) * 9)} ${f1(x1)} ${f1(yy + (q() - 0.5) * 5)}" fill="none" stroke="${tn[1]}" stroke-width="1.5" stroke-linecap="round" opacity="0.5"/>`;
    }
    for (let k = 0; k < 16; k++) {
      const px = x + 9 + q() * (sz - 18), py = y + 9 + q() * (sz - 20);
      s += `<circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(0.8 + q() * 1.0)}" fill="${k % 3 ? tn[1] : "#f3ecda"}" opacity="${k % 3 ? 0.55 : 0.8}"/>`;
    }
    const c = (h >>> 19) % 5;
    if (c < 2) {
      const cx = x + (c ? sz - 10 : 10), cy = y + sz - 11;
      s += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="4.2" fill="#6fae5a"/><circle cx="${f1(cx + (c ? -5 : 5))}" cy="${f1(cy + 1)}" r="3" fill="#8dc872"/><circle cx="${f1(cx + (c ? 3 : -3))}" cy="${f1(cy - 4)}" r="2.4" fill="#4f8f45"/>`;
    } else if (c === 2) {
      const cx = x + sz - 13, cy = y + 13;
      s += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="4.4" fill="#cfd98a" opacity="0.9"/><circle cx="${f1(cx)}" cy="${f1(cy)}" r="2" fill="#a9b860"/>`;
    }
    return s;
  }
  function ground(p) {
    const W = p.w * U, H = p.h * U, r = rngOf((p.seed | 0) + 17);
    const hashOf = (a, b2, c) => (Math.imul(a * 131 + b2 * 31 + c * 7 + 1, 2654435761) + Math.imul(p.seed | 0, 40503)) >>> 0;
    const slab = (x, y, w, h, tn, rx) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${rx}" fill="${tn[1]}"/><rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h - 4)}" rx="${rx}" fill="${tn[0]}"/>`;
    let s = `<rect x="0" y="0" width="${W}" height="${H}" fill="#3fa8ae"/>`;
    // the calm lighter water down the middle of every channel
    let mid = "";
    for (let gx = 0; gx <= p.w; gx++) mid += `M${gx * U} 0V${H}`;
    for (let gy = 0; gy <= p.h; gy++) mid += `M0 ${gy * U}H${W}`;
    s += `<path d="${mid}" stroke="#5ec4c4" stroke-width="11" stroke-linecap="round"/>`;
    // the shimmer and trickle: short pale strokes in the channels, each drifting along its channel and fading (ambient motion)
    for (let gx = 0; gx <= p.w; gx++) for (let gy = 0; gy < p.h; gy++) { const hh = hashOf(gx, gy, 5); if (hh % 10 < 6) s += `<path class="shim shim-v" style="animation-delay:${f1(-((hh >>> 7) % 40) / 10)}s" d="M${gx * U} ${gy * U + 8 + ((hh >>> 6) % 50)}v14" stroke="#dcf7f3" stroke-width="2.4" stroke-linecap="round" fill="none"/>`; }
    for (let gy = 0; gy <= p.h; gy++) for (let gx = 0; gx < p.w; gx++) { const hh = hashOf(gx, gy, 6); if (hh % 10 < 6) s += `<path class="shim shim-h" style="animation-delay:${f1(-((hh >>> 7) % 40) / 10)}s" d="M${gx * U + 8 + ((hh >>> 6) % 50)} ${gy * U}h14" stroke="#dcf7f3" stroke-width="2.4" stroke-linecap="round" fill="none"/>`; }
    // the pool's own edge, just inside the coping
    s += `<rect x="2.5" y="2.5" width="${W - 5}" height="${H - 5}" fill="none" stroke="#2b8e98" stroke-width="5"/>`;
    for (let i = 0; i < p.w * p.h; i++) {
      const cx = i % p.w, cy = Math.floor(i / p.w), x = cx * U, y = cy * U, h = hashOf(cx, cy, 1);
      const idx = ((cx + cy) & 1 ? [0, 1] : [2, 3])[(h >>> 5) & 1], tone = TONES[idx], ins = 7 + ((h >>> 7) % 3), rx = 11 + ((h >>> 12) % 7), sz = 100 - 2 * ins;
      s += `<rect x="${f1(x + ins - 3.6)}" y="${f1(y + ins - 3.6)}" width="${f1(sz + 7.2)}" height="${f1(sz + 7.2)}" rx="${rx + 3}" fill="#a8e6e2"/>` + slab(x + ins, y + ins, sz, sz, tone, rx);
      s += stoneTexture(x + ins, y + ins, sz, rx, tone, h);
      if (p.cells[i] !== "." && p.cells[i] !== "~") continue;
      const detail = (kind, corner) => {
        const ox = x + (corner % 2 ? 72 : 28), oy = y + (corner < 2 ? 28 : 72);
        if (kind === 0) return [[0, 0, 5.2], [9, 3, 3.6], [-3, 8, 3], [6, -6, 2.4]].map(([a, b2, rr], k) => `<ellipse cx="${f1(ox + a)}" cy="${f1(oy + b2)}" rx="${rr}" ry="${f1(rr * 0.75)}" fill="${["#d8d0bb", "#c9bfa6", "#e6dfcd", "#b8ad93"][k]}"/>`).join("");
        if (kind === 1) return [[0, 0, 6], [6, 3, 4.4], [-5, 3, 4], [1, 6, 3]].map(([a, b2, rr], k) => `<circle cx="${f1(ox + a)}" cy="${f1(oy + b2)}" r="${rr}" fill="${k % 2 ? "#8fc35f" : "#4f9a4c"}"/>`).join("");
        if (kind === 2) return [[0, 0, 30], [10, 5, 150]].map(([a, b2, rot], k) => `<g transform="translate(${f1(ox + a)} ${f1(oy + b2)}) rotate(${rot})"><path d="M-7 0C-3.5 -5 3.5 -5 7 0 3.5 5 -3.5 5 -7 0Z" fill="${k ? "#b3d77a" : "#3f8a4a"}"/><path d="M-7 0H6" stroke="#2f6a3a" stroke-width="1" stroke-linecap="round"/></g>`).join("");
        if (kind === 3) return `<path d="M${f1(ox - 12)} ${f1(oy - 4)}L${f1(ox - 3)} ${f1(oy + 1)}L${f1(ox)} ${f1(oy - 4)}L${f1(ox + 10)} ${f1(oy + 3)}M${f1(ox - 3)} ${f1(oy + 1)}L${f1(ox - 5)} ${f1(oy + 10)}" fill="none" stroke="#7a6f58" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
        return "";
      };
      const c1 = (h >>> 3) & 3;
      s += detail((h >>> 9) % 6, c1) + (((h >>> 17) & 3) === 0 ? detail((h >>> 13) % 6, (c1 + 3) & 3) : "");
    }
    for (let k = 0; k < 6; k++) { const len = 50 + r() * 40; s += `<g transform="translate(${f1(r() * W)} ${f1(r() * H)}) rotate(${(r() * 360) | 0})"><path d="M0 0C-16 -20 -14 ${f1(-len * 0.7)} 0 ${f1(-len)}C14 ${f1(-len * 0.7)} 16 -20 0 0Z" fill="#0f2a22" opacity="0.13"/></g>`; }
    for (let k = 0; k < 5; k++) { const rx = 16 + r() * 18; s += `<ellipse cx="${f1(r() * W)}" cy="${f1(r() * H)}" rx="${f1(rx)}" ry="${f1(rx * 0.6)}" fill="#f6e39a" opacity="0.13"/>`; }
    for (let i = 0; i < p.w * p.h; i++) {
      const cx = (i % p.w) * U + 50, cy = Math.floor(i / p.w) * U + 50;
      if (p.cells[i] === "m") s += moss(cx, cy, i + 1 + (p.seed | 0) % 97);
    }
    return s;
  }
  // the pond's stone coping round the terrace: cream blocks with mortar, dark green iron posts with gold caps at the
  // corners, and pothos trailing over the outer edge (only ever on the coping, never into the terrace)
  function frame(p) {
    const W = p.w * U, H = p.h * U, r = rngOf(4242 + p.w * 31 + p.h);
    let s = `<path fill-rule="evenodd" d="M${-M + 14} ${-M}H${W + M - 14}Q${W + M} ${-M} ${W + M} ${-M + 14}V${H + M - 14}Q${W + M} ${H + M} ${W + M - 14} ${H + M}H${-M + 14}Q${-M} ${H + M} ${-M} ${H + M - 14}V${-M + 14}Q${-M} ${-M} ${-M + 14} ${-M}Z M0 0V${H}H${W}V0Z" fill="#efe2c6" ${ol(4)}/>`;
    s += `<rect x="${-M + 6}" y="${-M + 6}" width="${W + 2 * M - 12}" height="${H + 2 * M - 12}" rx="9" fill="none" stroke="#d8c196" stroke-width="2.4"/>`;
    s += `<rect x="-3" y="-3" width="${W + 6}" height="${H + 6}" rx="4" fill="none" stroke="#bb9a68" stroke-width="5"/><rect x="0" y="0" width="${W}" height="${H}" fill="none" stroke="${O}" stroke-width="3"/>`;
    // mortar between the blocks, staggered, and a few stone speckles
    let seams = "", speck = "";
    for (let x = 80, k = 0; x < W - 40; x += 130, k++) seams += `M${x + (k % 2) * 25} ${-M + 3}V-4M${x + 55 - (k % 2) * 25} ${H + 4}V${H + M - 3}`;
    for (let y = 90, k = 0; y < H - 40; y += 130, k++) seams += `M${-M + 3} ${y + (k % 2) * 20}H-4M${W + 4} ${y + 40 - (k % 2) * 20}H${W + M - 3}`;
    for (let x = 40; x < W - 20; x += 46 + r() * 30) speck += `M${f1(x)} ${f1(-M / 2 - 4 + r() * 8)}h2M${f1(x + 20)} ${f1(H + M / 2 - 4 + r() * 8)}h2`;
    for (let y = 40; y < H - 20; y += 46 + r() * 30) speck += `M${f1(-M / 2 - 4 + r() * 8)} ${f1(y)}h2M${f1(W + M / 2 - 4 + r() * 8)} ${f1(y + 18)}h2`;
    s += `<path d="${seams}" stroke="#b39466" stroke-width="2.4" stroke-linecap="round"/><path d="${speck}" stroke="#c9ad7c" stroke-width="3.2" stroke-linecap="round"/>`;
    // pothos: leaves along the coping, and a few vines hanging down over the bottom edge
    let vines = "";
    for (let x = 60 + r() * 40; x < W - 30; x += 110 + r() * 90) vines += pothosLeaf(x, -M / 2 - 3 + r() * 6, r() * 360, 1.05) + pothosLeaf(x + 16, -M / 2 + 2, r() * 360, 0.85);
    for (let y = 70 + r() * 40; y < H - 30; y += 150 + r() * 90) vines += pothosLeaf(-M / 2 + 1, y, r() * 360, 0.95) + pothosLeaf(W + M / 2 - 1, y + 50, r() * 360, 0.95);
    for (let x = 80 + r() * 40; x < W - 60; x += 220 + r() * 90) {
      const len = 26 + r() * 16;
      vines += `<path d="M${f1(x)} ${H + M - 6}Q${f1(x - 6)} ${f1(H + M + len * 0.5)} ${f1(x + 2)} ${f1(H + M + len)}" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round"/><path d="M${f1(x)} ${H + M - 6}Q${f1(x - 6)} ${f1(H + M + len * 0.5)} ${f1(x + 2)} ${f1(H + M + len)}" fill="none" stroke="#3f8a52" stroke-width="1.8" stroke-linecap="round"/>`;
      for (let k = 0; k < 4; k++) vines += pothosLeaf(x + (k % 2 ? 7 : -9) - k, H + M + 2 + k * (len / 4), k % 2 ? 40 : -40, 0.9);
    }
    s += vines;
    // an iron post with a gold cap at each corner
    const post = (x, y) => `<rect x="${x - 21}" y="${y - 21}" width="42" height="42" rx="7" fill="#2f6b4a" ${ol(3.4)}/><rect x="${x - 14}" y="${y - 14}" width="28" height="28" rx="5" fill="#3f8560" ${ol(2.2)}/><path d="M${x + 4} ${y - 13}V${y + 13}" stroke="#275a3e" stroke-width="5"/><circle cx="${x}" cy="${y}" r="8" fill="#f0c860" ${ol(2.2)}/><path d="M${x - 3.5} ${y - 1}Q${x} ${y - 5} ${x + 3} ${y - 2}" fill="none" stroke="#f9e2a0" stroke-width="1.8" stroke-linecap="round"/>`;
    s += post(-M / 2, -M / 2) + post(W + M / 2, -M / 2) + post(-M / 2, H + M / 2) + post(W + M / 2, H + M / 2);
    return s;
  }
  const geometry = (p) => ({ W: p.w * U, H: p.h * U, vb: `${-M} ${-M} ${p.w * U + 2 * M} ${p.h * U + 2 * M}`, at: (c) => [(c % p.w) * U + 50, Math.floor(c / p.w) * U + 50] });

  /* ---------- the win show's pieces ---------- */
  // the gift Camel throws into each home: a lotus blossom in the turtle's colour (was a letter)
  function envelope(i) { return `<g transform="scale(0.95)">${bloomTop(i, 14)}</g>`; }
  const sparkle = (x, y, r, c = "#fff0b8") => `<path transform="translate(${f1(x)} ${f1(y)})" d="M0 ${-r}Q${r * 0.18} ${-r * 0.18} ${r} 0Q${r * 0.18} ${r * 0.18} 0 ${r}Q${-r * 0.18} ${r * 0.18} ${-r} 0Q${-r * 0.18} ${-r * 0.18} 0 ${-r}Z" fill="${c}" stroke="${O}" stroke-width="${f1(Math.max(1.4, r * 0.16))}" stroke-linejoin="round"/>`;
  const heart = (x, y, r) => mark("heart", x, y, r, "#ff9db0", O, 1.8);
  const RAINBOW = ["#ee7a6e", "#f5a85a", "#f5d164", "#8fcf7c", "#7fb6e8", "#a99be0"];
  function rainbowBands(p) {
    const W = p.w * U, H = p.h * U, cx = W / 2, base = H + M / 2, RX = W * 0.46, RY = base - Math.max(100, Math.round((base - Math.min(RX * 1.35, base - 70)) / U) * U);
    return RAINBOW.map((c, k) => {
      const a = RX - k * 9, b = RY - k * 9, len = (Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b)))) / 2;
      return { c, d: `M${f1(cx - a)} ${f1(base)}A${f1(a)} ${f1(b)} 0 0 1 ${f1(cx + a)} ${f1(base)}`, len };
    });
  }
  // the sun breaking through the glass, in the top corner
  function sun(x, y) {
    let s = `<g transform="translate(${x} ${y})">`;
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; s += `<path d="M${f1(Math.cos(a) * 30)} ${f1(Math.sin(a) * 30)}L${f1(Math.cos(a) * 42)} ${f1(Math.sin(a) * 42)}" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M${f1(Math.cos(a) * 30)} ${f1(Math.sin(a) * 30)}L${f1(Math.cos(a) * 42)} ${f1(Math.sin(a) * 42)}" stroke="#f9cf4f" stroke-width="3.4" stroke-linecap="round"/>`; }
    s += `<circle r="24" fill="#f9cf4f" ${ol()}/><circle cx="-8" cy="-2" r="2.8" fill="#4a2f1c"/><circle cx="8" cy="-2" r="2.8" fill="#4a2f1c"/><path d="M-6 7Q0 12 6 7" fill="none" stroke="#4a2f1c" stroke-width="2.4" stroke-linecap="round"/>`;
    return s + `</g>`;
  }

  // the win card's picture: a turtle beside its lotus
  function thumb() {
    return `<svg viewBox="-70 -62 150 116" aria-hidden="true"><ellipse cx="4" cy="38" rx="68" ry="12" fill="${PAVE}" ${ol(2.6)}/>` +
      `<g transform="translate(22 0) scale(1.15)">${mat(0)}${bloomTop(0, 15)}</g><g transform="translate(-16 4)">${turtle(0, "happy")}</g>` +
      sparkle(-50, -42, 7) + sparkle(56, -48, 5) + `</svg>`;
  }
  // the title plate's ornament: a little turtle
  function ornament() { return `<svg viewBox="-46 -48 92 92" aria-hidden="true"><g class="orn-bob">${turtle(1)}</g></svg>`; }
  const ROT = { right: 0, down: 90, left: 180, up: 270 };
  function arrow(dir) {
    return `<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(${ROT[dir]} 12 12)"><path d="M4.6 12h10.6" stroke="${O}" stroke-width="5.2" stroke-linecap="round"/><path d="M4.6 12h10.6" stroke="${CREAM}" stroke-width="2.2" stroke-linecap="round"/><path d="M14 6.6l6.2 5.4-6.2 5.4Z" fill="${CREAM}" ${ol(1.8)}/></g></svg>`;
  }

  return { O, U, M, SNAILS: TURTLES, TURTLES, GRASS: PAVE, PAVE_GROUT, mark, marksOn, setMarks, snail: turtle, turtle, mat, mailbox, bloom, block, ground, frame, geometry, envelope, sparkle, heart, rainbowBands, sun, thumb, ornament, arrow, leaf, pothosLeaf, frond, tleaf, rngOf };
})();
