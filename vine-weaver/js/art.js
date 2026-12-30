/* Vine Weaver: the drawings. A garden brick wall with ivy and a potting bench, a wooden trellis of pegs on a plaster
 * panel, the vine (a tapered stem with heart leaves), knots, the bud, and the pieces of the win show.
 * Everything is flat SVG in the house plant style (house/js/plant-kit.js): one outline #7a4e32, no gradients.
 * window.VW_ART = { geo, wall, back, pegs, front, bud, vine, glows, hintMark, trail, winPieces, bloom, plantSvg, icon } */
(function () {
  "use strict";
  const INK = "#7a4e32";
  let K = null;
  const kit = () => K || (K = window.PLANT_KIT.hand({}));
  const n = (v) => +(+v).toFixed(1);
  const G = () => window.PLANT_KIT.G;

  // ---------------------------------------------------------------- board geometry
  const S = 64, PADX = 46, PADT = 44, PADB = 92;
  function geo(P) {
    const X = (c) => PADX + c * S, Y = (r) => PADT + r * S;
    const W = PADX * 2 + (P.C - 1) * S, H = PADT + (P.R - 1) * S + PADB;
    const at = (i) => [X(i % P.C), Y((i / P.C) | 0)];
    const sc = P.start % P.C, right = sc === P.C - 1;
    const potX = X(sc) + (right ? -8 : 8), potY = Y(P.R - 1) + 38;
    return { S, X, Y, W, H, at, potX, potY, right };
  }

  // a polyline through P with rounded corners (radius r), as dense points (from the mock-up)
  function rounded(P, r) {
    const out = [P[0]];
    for (let i = 1; i < P.length - 1; i++) {
      const a = P[i - 1], b = P[i], c = P[i + 1];
      const d1 = Math.hypot(b[0] - a[0], b[1] - a[1]), d2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
      const u1 = [(b[0] - a[0]) / d1, (b[1] - a[1]) / d1], u2 = [(c[0] - b[0]) / d2, (c[1] - b[1]) / d2];
      if (Math.abs(u1[0] * u2[1] - u1[1] * u2[0]) < 1e-3) { out.push(b); continue; }
      const rr = Math.min(r, d1 / 2, d2 / 2);
      const p0 = [b[0] - u1[0] * rr, b[1] - u1[1] * rr], p2 = [b[0] + u2[0] * rr, b[1] + u2[1] * rr];
      out.push(p0);
      for (let k = 1; k < 6; k++) { const t = k / 6, s = 1 - t; out.push([s * s * p0[0] + 2 * s * t * b[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * b[1] + t * t * p2[1]]); }
      out.push(p2);
    }
    out.push(P[P.length - 1]);
    return out;
  }

  // a heart-shaped leaf at p, pointing ang degrees, L long (the vine's own leaf)
  function heartLeaf(p, ang, L, g) {
    const k = kit(), a = ang * Math.PI / 180, e = [p[0] + Math.cos(a) * L, p[1] + Math.sin(a) * L];
    const m = [p[0] + Math.cos(a) * L * .5 + Math.sin(a) * L * .06, p[1] + Math.sin(a) * L * .5 - Math.cos(a) * L * .06];
    return k.leaf([p, m, e], L * .42, g[0], { shape: "heart", light: g[1], vein: g[2], veins: 3, tex: false });
  }
  const leafCol = (i) => { const g = G(); return [g.leaf, g.deep, g.lime, g.leaf][((i % 4) + 4) % 4]; };

  // ---------------------------------------------------------------- the wall behind everything
  // warm garden brick, ivy along the top corners, a potting bench at the foot with two plants on it
  function wall(w, h, plants) {
    const k = kit();
    let s = `<rect width="${w}" height="${h}" fill="#9c4f39"/>`;
    const bh = 17, bw = 38, cols = ["#b8664b", "#ad5d44", "#bf7152", "#b2614a"];
    for (let r = 0, y = 0; y < h; r++, y += bh) for (let x = -(r % 2) * bw / 2; x < w; x += bw) {
      const c = cols[Math.abs(Math.round(x * 3 + r * 7)) % 4];
      s += `<rect x="${n(x + 1.5)}" y="${y + 1.5}" width="${bw - 3}" height="${bh - 3}" rx="2.5" fill="${c}"/>`;
    }
    // a few worn bricks with a darker chip, for calm texture
    for (let i = 0; i < Math.round(w * h / 9000); i++) {
      const r = (i * 37) % Math.ceil(h / bh), x = ((i * 151) % Math.ceil(w / bw)) * bw - (r % 2) * bw / 2;
      s += `<path d="M${n(x + 6)},${r * bh + 6} q4,-2 8,1" fill="none" stroke="#9a4d38" stroke-width="1.6" stroke-linecap="round"/>`;
    }
    const ivy = (pts, n0, flip) => {
      let o = k.stem(pts, 3.4, 2.2, "#5a7d3e"); const A = k.along(pts);
      for (let i = 1; i <= n0; i++) { const a = A.at(i / (n0 + 1)), side = i % 2 ? 1 : -1; o += heartLeaf(a.p, a.ang + side * 70 + (flip ? 10 : -10), 17 + (i % 3) * 3, i % 3 ? G().leaf : G().deep); }
      return o;
    };
    s += ivy([[-6, 116], [30, 108], [56, 128], [70, 168], [64, 210]], 7);
    s += ivy([[w + 6, 120], [w - 28, 104], [w - 56, 126], [w - 64, 170], [w - 54, 214], [w - 62, 250]], 8, 1);
    if (w > 700) s += ivy([[w * .3, -6], [w * .28, 30], [w * .31, 62], [w * .27, 90]], 5) + ivy([[w * .72, -6], [w * .74, 34], [w * .7, 70]], 4, 1);
    // the potting bench
    const by = h - 76;
    s += `<rect x="0" y="${by}" width="${w}" height="16" fill="#9b6a43"/><path d="M0,${by} H${w} M0,${by + 16} H${w}" stroke="${INK}" stroke-width="2.5"/>
          <path d="M8,${by + 8} H${w - 8}" stroke="#ad7b50" stroke-width="2" stroke-dasharray="40 26"/>
          <rect x="0" y="${by + 16}" width="${w}" height="80" fill="#7b4a33" opacity=".35"/>
          <rect x="22" y="${by + 16}" width="14" height="86" fill="#8a5c3a" stroke="${INK}" stroke-width="2.5"/><rect x="${w - 36}" y="${by + 16}" width="14" height="86" fill="#8a5c3a" stroke="${INK}" stroke-width="2.5"/>`;
    const spread = Math.min(w / 2 - 50, 330);
    (plants || []).slice(0, 2).forEach((id, i) => {
      const x = w / 2 + (i ? spread : -spread) + (i ? 2 : 0), ht = w > 700 ? 120 : 90;
      s += plantG(id, x, by + 2, ht);
    });
    return s;
  }

  // ---------------------------------------------------------------- plants (the Conservatory collection)
  // a plant from PLANTS (house/js/plants.js) or, while the collection files are still on their way, the plant study
  function plantBox(id) {
    const p = window.PLANTS && window.PLANTS.get(id);
    if (p && p.box) return p.box;
    if (window.PLANT_STUDY && window.PLANT_STUDY.list.some((q) => q.id === id)) return window.PLANT_STUDY.box(id);
    return null;
  }
  function plantInner(id, mini) {
    try {
      const p = window.PLANTS && window.PLANTS.get(id);
      if (p && p.box) return window.PLANTS.draw(id, { mini: !!mini });
      if (window.PLANT_STUDY && window.PLANT_STUDY.list.some((q) => q.id === id)) return window.PLANT_STUDY.inner(id, !!mini);
    } catch (e) { /* a plant that can't draw shows nothing */ }
    return "";
  }
  // a plant standing on y, centred on x, ht tall (inside another SVG)
  function plantG(id, x, y, ht) {
    const b = plantBox(id); if (!b) return "";
    const kk = ht / b[1];
    return `<g transform="translate(${n(x - b[0] * kk / 2)},${n(y - b[1] * kk)}) scale(${kk.toFixed(4)})">${plantInner(id, false)}</g>`;
  }
  // a whole <svg> of a plant fitting w x h
  function plantSvg(id, w, h, mini) {
    const b = plantBox(id); if (!b) return "";
    return `<svg viewBox="0 0 ${b[0]} ${b[1]}" width="${w}" height="${h}" preserveAspectRatio="xMidYMax meet" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${plantInner(id, mini)}</svg>`;
  }

  // ---------------------------------------------------------------- the trellis
  function slat(x1, y1, x2, y2) {
    return `<path d="M${x1},${y1} L${x2},${y2}" stroke="${INK}" stroke-width="7.4" stroke-linecap="round"/><path d="M${x1},${y1} L${x2},${y2}" stroke="#e2c394" stroke-width="3.6" stroke-linecap="round"/>`;
  }
  // the frame, the plaster panel, the cedar slats (gaps left out) and the pot's soil
  function back(P, g) {
    const k = kit(), { W, H, X, Y } = g, nC = P.C * P.R;
    let s = `<rect x="4" y="4" width="${W - 8}" height="${H - 8}" rx="18" fill="#8a5a3a" stroke="${INK}" stroke-width="3"/>
      <rect x="14" y="14" width="${W - 28}" height="${H - 28}" rx="11" fill="#f1dfbd" stroke="${INK}" stroke-width="2.5"/>`;
    s += k.clip(`M14,14 H${W - 14} V${H - 14} H14Z`, k.speckle(16, W - 16, 16, H - 16, 13, "#e4cca2", 1.3, .8));
    [[12, 12], [W - 12, 12], [12, H - 12], [W - 12, H - 12]].forEach(([x, y]) => { s += k.Co(x, y, 4, "#c9a26a", 1.8); });
    const gap = new Set((P.gaps || []).map(([a, b]) => a * nC + b));
    for (let r = 0; r < P.R; r++) for (let c = 0; c < P.C; c++) {
      const i = r * P.C + c;
      if (c < P.C - 1 && !gap.has(i * nC + i + 1)) s += slat(X(c), Y(r), X(c + 1), Y(r));
      if (r < P.R - 1 && !gap.has(i * nC + i + P.C)) s += slat(X(c), Y(r), X(c), Y(r + 1));
    }
    // a gap: the slat is sawn off short at both pegs, each stub ending in a dark nail head, and the plaster between
    // is clear (no fleck), so the missing slat reads at a glance
    (P.gaps || []).forEach(([a, b]) => {
      const pa = g.at(a), pb = g.at(b), dx = Math.sign(pb[0] - pa[0]), dy = Math.sign(pb[1] - pa[1]);
      const mx = (pa[0] + pb[0]) / 2, my = (pa[1] + pb[1]) / 2;
      s += `<rect x="${mx - (dx ? 18 : 9)}" y="${my - (dy ? 18 : 9)}" width="${dx ? 36 : 18}" height="${dy ? 36 : 18}" fill="#f1dfbd"/>`;
      [[pa, 1], [pb, -1]].forEach(([p, sg]) => {
        const ex = p[0] + dx * sg * 17, ey = p[1] + dy * sg * 17;
        s += `<path d="M${p[0]},${p[1]} L${ex},${ey}" stroke="${INK}" stroke-width="7.4" stroke-linecap="butt"/><path d="M${p[0]},${p[1]} L${ex - dx * sg * 1.2},${ey - dy * sg * 1.2}" stroke="#e2c394" stroke-width="3.6" stroke-linecap="butt"/>`
          + `<circle cx="${ex + dx * sg * 4}" cy="${ey + dy * sg * 4}" r="2.6" fill="${INK}"/>`;
      });
    });
    const pot = k.pot(g.potX, g.potY, 62, 40, "terracotta");
    g.pot = pot;
    s += pot.soil;
    return s;
  }
  // the pegs: a wooden knob each; knots get a twine tie with two loose ends
  function peg(x, y) {
    const k = kit();
    return `<circle cx="${x}" cy="${y + 2}" r="10" fill="#5a3a26" opacity=".18"/>` + k.Co(x, y, 9.5, "#8b5a3c", 2.4) + `<circle cx="${n(x - 2.4)}" cy="${n(y - 2.6)}" r="4.2" fill="#a8714b"/>`;
  }
  // a knot: twine wound twice round the peg and tied off in a little bow at its lower right
  function knot(x, y) {
    const tw = (d, w) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 2.6}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#e2bd73" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const bx = x + 9.5, by = y + 9.5;
    const ring = `M${x},${y} m-13,0 a13,13 0 1,0 26,0 a13,13 0 1,0 -26,0`;
    return `<path d="${ring}" fill="none" stroke="${INK}" stroke-width="5.8"/><path d="${ring}" fill="none" stroke="#c99a52" stroke-width="3.2"/>`
      + `<path d="M${x - 10.4},${y - 4} A11 11 0 0 1 ${x + 4},${y - 10.4}" fill="none" stroke="#b8903f" stroke-width="1.2"/>`
      + tw(`M${bx},${by} q9,-6 9,2.5 q-1.5,6 -9,-2.5 M${bx},${by} q-6,9 2.5,9 q6,-1.5 -2.5,-9 M${bx},${by} l5,11 M${bx},${by} l11,5`, 2.5)
      + `<circle cx="${bx}" cy="${by}" r="2.6" fill="${INK}"/>`;
  }
  function pegs(P, g) {
    let s = "";
    for (let i = 0; i < P.C * P.R; i++) { if (i === P.end) continue; const [x, y] = g.at(i); s += peg(x, y); }
    (P.knots || []).forEach((i) => { const [x, y] = g.at(i); s += knot(x, y); });
    return s;
  }
  const front = (P, g) => g.pot ? g.pot.front : "";

  // ---------------------------------------------------------------- the bud and the bloom
  // the bud peg: a closed coral bud on its own little stalk, and the bloom it will open into, ghosted behind it
  function bud(P, g) {
    const k = kit(), [x, y0] = g.at(P.end), y = y0 - 2;
    let s = `<circle cx="${x}" cy="${y0 + 2}" r="10" fill="#5a3a26" opacity=".18"/>` + k.Co(x, y0 + 8, 6, "#8b5a3c", 2.2);
    s += `<circle cx="${x}" cy="${y}" r="27" fill="#fbe7bd"/>`;
    s += [0, 1, 2, 3, 4].map((i) => k.petal([x, y], -90 + i * 72, 27, 13, "#f6cfae", { shape: "round", ow: 1.6, edge: false })).join("").replace(/<path /g, '<path stroke-dasharray="5 4" ');
    let rays = ""; for (let i = 0; i < 5; i++) { const a = (-90 + i * 72) * Math.PI / 180; rays += `M${x},${y} L${n(x + Math.cos(a) * 24)},${n(y + Math.sin(a) * 24)} `; }
    s += `<path d="${rays}" stroke="#f8dcbc" stroke-width="3" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="7" fill="#f4e4c4"/>`;
    s += k.stem([[x, y + 14], [x + 1, y + 2]], 4.6, 3.6, "#5f8a45");
    s += k.petal([x + 1, y + 6], -90, 27, 8.5, "#e0684a", { shape: "lance", band: "#f0946a" });
    s += k.petal([x + 1, y + 8], -124, 11, 4.6, "#5f8a45", { shape: "lance" }) + k.petal([x + 1, y + 8], -56, 11, 4.6, "#5f8a45", { shape: "lance" });
    s += `<path d="M${x - 2},${y - 16} q5,5 1,12" fill="none" stroke="#b04a34" stroke-width="1.5" stroke-linecap="round"/>`;
    return s;
  }
  // an open morning glory: five broad petals joined into a round face, a pale star, a cream throat
  const BLOOMS = [["#e0684a", "#f0946a", "#f7c8a0"], ["#6f9bd1", "#98bbe3", "#dbe8f4"], ["#e8964e", "#f3b877", "#f8dcb2"], ["#6f9bd1", "#98bbe3", "#dbe8f4"]];
  function bloom(x, y, R, ci) {
    const k = kit(), [c0, c1, c2] = BLOOMS[(((ci | 0) % BLOOMS.length) + BLOOMS.length) % BLOOMS.length];
    let s = "";
    for (let i = 0; i < 5; i++) s += k.petal([x, y], -90 + i * 72, R, R * .62, c0, { shape: "round", band: c1, bandK: .7, bandW: .62, edge: false, ow: R > 14 ? 2 : 1.6 });
    let rays = ""; for (let i = 0; i < 5; i++) { const a = (-54 + i * 72) * Math.PI / 180; rays += `M${x},${y} L${n(x + Math.cos(a) * R * .82)},${n(y + Math.sin(a) * R * .82)} `; }
    s += `<path d="${rays}" stroke="${c2}" stroke-width="${n(Math.max(1.4, R * .1))}" stroke-linecap="round"/>`;
    s += `<circle cx="${x}" cy="${y}" r="${n(R * .3)}" fill="#f6e3c8" stroke="${INK}" stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="${n(R * .12)}" fill="#e8c04a"/>`;
    return s;
  }

  // ---------------------------------------------------------------- the vine
  // pts: the soil, the stalk under the first peg, then every peg on the path
  function vinePts(P, g, path) {
    const [sx, sy] = g.at(P.start);
    return [[g.potX + (g.right ? 4 : -4), g.potY + 2], [sx, sy + 24]].concat(path.map((i) => g.at(i)));
  }
  // the leaves of segment i (from point i to i + 1 of the vine points), the same every time it's drawn
  function segLeaves(a, b, i) {
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, sd = i % 2 ? 1 : -1;
    const off = [[.35, 50], [.6, 66], [.45, 40]][i % 3], mm = [a[0] + (b[0] - a[0]) * off[0], a[1] + (b[1] - a[1]) * off[0]];
    let s = heartLeaf(mm, ang + sd * off[1], 16 + (i * 5 % 7), leafCol(i));
    if (i % 4 === 2) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; s += `<path d="M${n(m[0])},${n(m[1])} q${-sd * 10},-8 ${-sd * 4},-16 q${sd * 6},-6 ${sd * 2},-10" fill="none" stroke="#5f8a45" stroke-width="2" stroke-linecap="round"/>`; }
    return s;
  }
  // the whole vine as it stands: stem, a coil round every peg, leaves, the growing tip
  function vine(P, g, path, o = {}) {
    const k = kit(), pts = vinePts(P, g, path);
    let s = k.stem(rounded(pts, 18), 14, 11, "#5f8a45", { band: "#7ea95a" });
    path.forEach((c) => { const [x, y] = g.at(c); const d = `M${x - 9},${y + 5} q9,-13 18,-10`;
      s += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="6.4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#4d7a3a" stroke-width="3.6" stroke-linecap="round"/>`; });
    for (let i = 0; i < pts.length - 1; i++) { if (i === 0) continue; s += segLeaves(pts[i], pts[i + 1], i); }
    if (!o.done) {
      // the growing tip: a fresh curl and a small new leaf, pointing on the way the vine was going
      const h = pts[pts.length - 1], p = pts[pts.length - 2], ang = Math.atan2(h[1] - p[1], h[0] - p[0]);
      const fx = Math.cos(ang), fy = Math.sin(ang), side = path.length % 2 ? 1 : -1, nx = -fy * side, ny = fx * side;
      const t0 = [h[0] + fx * 6 + nx * 3, h[1] + fy * 6 + ny * 3];
      s += heartLeaf(t0, ang * 180 / Math.PI - side * 40, 15, G().lime);
      s += `<path d="M${n(t0[0])},${n(t0[1])} q${n(fx * 10 + nx * 4)},${n(fy * 10 + ny * 4)} ${n(fx * 13 + nx * 10)},${n(fy * 13 + ny * 10)} q${n(nx * 5 - fx * 3)},${n(ny * 5 - fy * 3)} ${n(-fx * 5 + nx * 2)},${n(-fy * 5 + ny * 2)}" fill="none" stroke="#6f9a4a" stroke-width="2.6" stroke-linecap="round"/>`;
    }
    return s;
  }
  // the soft halo on the pegs the vine can reach next
  function glows(g, cells) {
    return cells.map((i) => { const [x, y] = g.at(i); return `<circle cx="${x}" cy="${y}" r="18" fill="#fde49a" stroke="#e0b24e" stroke-width="2.4"/>`; }).join("");
  }
  // the hint: a dashed green ring and a little arrow from the tip
  function hintMark(g, from, to) {
    const [x, y] = g.at(to), [fx, fy] = g.at(from), dx = Math.sign(x - fx), dy = Math.sign(y - fy);
    const ax = fx + dx * 22, ay = fy + dy * 22, bx = x - dx * 22, by = y - dy * 22;
    const head = `M${bx - dx * 8 - dy * 6},${by - dy * 8 - dx * 6} L${bx},${by} L${bx - dx * 8 + dy * 6},${by - dy * 8 + dx * 6}`;
    return `<g class="hint-mark"><circle cx="${x}" cy="${y}" r="20" fill="none" stroke="#4f8a3d" stroke-width="3.6" stroke-dasharray="6 5"/>
      <path d="M${ax},${ay} L${bx},${by}" stroke="#4f8a3d" stroke-width="3.4" stroke-dasharray="2 7" stroke-linecap="round"/>
      <path d="${head}" fill="none" stroke="#4f8a3d" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  }
  // while dragging: a thin dotted tendril from the tip to the finger
  function trail(a, b) {
    return `<path d="M${n(a[0])},${n(a[1])} L${n(b[0])},${n(b[1])}" stroke="#5f8a45" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round" opacity=".85"/>`;
  }

  // ---------------------------------------------------------------- the win show's pieces
  // Built once when the show starts (a fixed pool). Each piece is a <g> that keeps its place (translate) with an
  // inner <g class="wp"> that the CSS animates (grow, sway); a delay per piece sets the order.
  // step: seconds between pegs (the same total at every size). Returns { svg, pieces }.
  function winPieces(P, g, path, step, burstAt) {
    const pts = vinePts(P, g, path), out = [];
    const piece = (x, y, inner, delay, cls) => out.push(`<g transform="translate(${n(x)},${n(y)})"><g class="wp ${cls || ""}" style="animation-delay:${delay.toFixed(2)}s">${inner}</g></g>`);
    // extra leaves along every segment, and blooms on every third peg (never the bud)
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], t = (i - 1) * step, ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, sd = i % 2 ? -1 : 1;
      const m = [a[0] + (b[0] - a[0]) * .7, a[1] + (b[1] - a[1]) * .7];
      piece(m[0], m[1], heartLeaf([0, 0], ang + sd * 58, 17, leafCol(i + 1)), t + step * .5, "leaf");
      const m2 = [a[0] + (b[0] - a[0]) * .2, a[1] + (b[1] - a[1]) * .2];
      piece(m2[0], m2[1], heartLeaf([0, 0], ang - sd * 64, 14, leafCol(i + 2)), t + step * .2, "leaf");
    }
    let bi = 0;
    for (let j = 1; j < path.length - 1; j++) {
      if ((j + (P.seed || 0)) % 3) continue;
      const [x, y] = g.at(path[j]), off = j % 2 ? [-12, -14] : [13, -12];
      piece(x + off[0], y + off[1], bloom(0, 0, 13, bi++), (j + 0.6) * step, "flower");
    }
    // the bud bursts open
    const [ex, ey] = g.at(P.end);
    piece(ex, ey - 2, bloom(0, 0, 30, 0), burstAt, "burst");
    // a ring of petals blown out of the burst, then drifting down
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * 360, k = kit();
      out.push(`<g transform="translate(${ex},${ey - 2})"><g class="wp puff" style="--a:${a}deg;animation-delay:${(burstAt + .1 + (i % 3) * .05).toFixed(2)}s">${k.petal([0, 0], -90, 12, 6, i % 2 ? "#f0946a" : "#f6c9a8", { shape: "round", ow: 1.4, edge: false })}</g></g>`);
    }
    // blossoms drift down across the trellis
    for (let i = 0; i < 14; i++) {
      const x = 24 + ((i * 53) % (g.W - 48)), k = kit();
      out.push(`<g transform="translate(${n(x)},${-14})"><g class="wp fall" style="--fall:${g.H + 30}px;--sway:${i % 2 ? 18 : -18}px;animation-delay:${(burstAt + .5 + i * .14).toFixed(2)}s">${k.petal([0, 0], -90 + i * 40, 11, 6.5, ["#f0946a", "#98bbe3", "#f3b877"][i % 3], { shape: "round", ow: 1.4, edge: false })}</g></g>`);
    }
    return out.join("");
  }

  // ---------------------------------------------------------------- small pictures
  function icon(kind) {
    const k = kit(), sv = (inner) => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">${inner}</svg>`;
    if (kind === "knot") return sv(`<circle cx="12" cy="12" r="6.5" fill="#8b5a3c" stroke="${INK}" stroke-width="2"/><circle cx="12" cy="12" r="9.5" fill="none" stroke="${INK}" stroke-width="4"/><circle cx="12" cy="12" r="9.5" fill="none" stroke="#e2bd73" stroke-width="2"/><path d="M18,18 q4,-3 4,1 q-1,3 -4,-1 M18,18 q-3,4 1,4 q3,-1 -1,-4" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M18,18 q4,-3 4,1 q-1,3 -4,-1 M18,18 q-3,4 1,4 q3,-1 -1,-4" fill="none" stroke="#e2bd73" stroke-width="1.3" stroke-linecap="round"/>`);
    if (kind === "bud") return sv(k.petal([12, 21.5], -90, 18, 6.2, "#e0684a", { shape: "lance", band: "#f0946a" }));
    if (kind === "gap") return sv(`<path d="M1,12 H8 M16,12 H23" stroke="${INK}" stroke-width="5.4" stroke-linecap="butt"/><path d="M1,12 H7.4 M16.6,12 H23" stroke="#e2c394" stroke-width="2.4"/><circle cx="10" cy="12" r="1.6" fill="${INK}"/><circle cx="14" cy="12" r="1.6" fill="${INK}"/>`);
    if (kind === "next") return sv(`<circle cx="12" cy="12" r="10" fill="#fde49a" stroke="#e0b24e" stroke-width="1.6"/><circle cx="12" cy="12" r="6" fill="#8b5a3c" stroke="${INK}" stroke-width="2"/>`);
    if (kind === "leaf") return `<svg viewBox="0 0 34 34" width="34" height="34" aria-hidden="true">${heartLeaf([6, 28], -50, 26, G().leaf)}</svg>`;
    if (kind === "plant") return `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">${heartLeaf([12, 21], -120, 15, G().leaf)}${heartLeaf([12, 21], -60, 14, G().lime)}</svg>`;
    return "";
  }

  window.VW_ART = { geo, rounded, heartLeaf, wall, back, pegs, front, bud, bloom, vine, vinePts, glows, hintMark, trail, winPieces, plantSvg, plantG, plantBox, icon };
})();
