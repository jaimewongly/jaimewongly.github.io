// Toot Toot Rally: the beauty layer for Aloha Volcano Island (js/track-volcano.js), a tropical island at golden hour.
// The colours: a turquoise sea and a peach-and-gold sunset sky, black lava rock and black sand, lush jungle greens,
// hibiscus red and plumeria cream, and the volcano's glowing orange.
// The far view: a gold-and-peach sky, purple islands out on the sea's horizon, scalloped jungle hills, a near line of
// palms, and THE VOLCANO standing over it all (smoke curling from its summit, its crater glowing, lava trickling down
// its flank and the spiral road wrapping round it with its torches), growing as you come; it sinks away as you climb.
// By the road: the grass-hut village on the beach (THE TIKI CLOCK TOWER and the surf shack with its clock, both telling
// the real time), tiki torches flickering, tiki statues, outrigger canoes on the sand and out on the water, lei garlands
// over the road, palms swaying, hibiscus and plumeria; the black-sand beach with SEA TURTLES (the museum aquarium's own
// turtle, via js/tieins.js) on the sand and paddling in the shallows, waves breaking on the reef; the lighthouse on the
// lava point, its beam sweeping; the jungle and its WATERFALL into a pool (a rainbow in the spray); THE TIKI GATE at the
// volcano's foot; the spiral road round the flank (black lava rock with glowing seams, steam vents, a bamboo rail);
// THE VOLCANO TUNNEL (rings of rock drawn far to near, lava falls glowing down the cave walls, embers drifting up, the
// music muffled), THE CALDERA (its rim all round, lava pouring off it into the lava lake, bubbles popping) and the
// SUSPENSION BRIDGE over the lava (carved tiki towers with torch bowls, rope cables, drawn live far to near); the far
// tunnel and a burst of daylight; the lava fields (glowing rocks, a little cinder cone pouring lava, steam vents, lava
// bubbles at the road's edge) and the palm grove (palm arches over the road, rolling coconuts).
// In the air: plumeria blossoms drifting on the breeze outside; embers and a warm glow round the volcano.
// Same house look as the other tracks: flat fills, the chunky brown outline, big pieces baked once (the biggest at 1x,
// none over 2000 px), baked only while this world is raced. Big pieces near the camera fade out rather than pop.
window.VOLCANO = (() => {
  "use strict";
  const A = window.ART, O = A.O, bake = A.bake, rr = A.rr, fs = A.fs, circ = A.circ, ell = A.ell;
  const CREAM = "#fffaf3", SAND = "#f6d79a", SANDD = "#e8c27e", BSAND = "#4b4250", BSANDL = "#5d5262",
    ROCK = "#4a4252", ROCKD = "#3a3340", ROCKL = "#6a6072", ROCKE = "#857a8c", LAVA = "#ff7a1f", LAVAD = "#e8541a", LAVAL = "#ffd25a",
    LAVAC = "#5a2a28", THATCH = "#e6b45e", THATCHD = "#c98f3e", THATCHL = "#f5d08a", BAMB = "#e8c86a", BAMBD = "#c9a448",
    WOOD = "#b5774a", WOODD = "#8f5a36", WOODL = "#d39a66", TIKI = "#a8683e", TIKID = "#86502e", TIKIL = "#c98a5a",
    TEAL = "#3fc0b4", TEALD = "#2a9e94", CORAL = "#ff6a5a", HIB = "#ff4d6a", HIBD = "#d93355", HIBP = "#ff8fb4",
    PLUM = "#fff3dc", PLUMP = "#ffc2d6", YEL = "#ffd45e", GOLD = "#ffcf4d", SEA = "#2cc0c8", SEAD = "#1fa6bd", SEAL = "#79e4d8",
    FOAM = "#f2fffb", G1 = "#2f9a5a", G2 = "#45b86a", G3 = "#7ad67e", G4 = "#b4ec8a", WHITE = "#fffdf8", RED = "#ef5a4c";
  const lerp = (a, b, p) => a + (b - a) * p;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  let seed = 13; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const shadow = (g, x, y, rx, ry) => { ell(g, x, y, rx, ry); g.fillStyle = "rgba(60,40,50,.16)"; g.fill(); };
  const rgb = (c) => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
  // (round 2, clip audit) a bake with room round it: p spare px each side and on top, so fronds, crowns and corner
  // flowers are never cut off; the picture's foot stays put (WORLD_W below grows by the same ratio, PADW)
  const padBake = (w, h, p, fn, res) => bake(w + 2 * p, h + p, (g) => { g.translate(p, p); fn(g); }, res);
  const mix = (a, b, p) => [lerp(a[0], b[0], p), lerp(a[1], b[1], p), lerp(a[2], b[2], p)];
  function words(g, text, cx, cy, maxW, size, col) {
    g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
    const w = g.measureText(text).width; if (w > maxW) { size *= maxW / w; g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; }
    g.fillStyle = col || O; g.fillText(text, cx, cy + size * 0.04);
  }
  // a scalloped circle (a ring of little bumps), so a crown reads as a clump of leaves, not a flat disc
  function scallop(g, x, y, r, n, ph) {
    n = Math.max(6, n | 0); const rb = r * Math.sin(Math.PI / n) * 1.3, rc = r - rb * 0.6;
    g.beginPath();
    for (let k = 0; k < n; k++) { const a = (ph || 0) + k / n * Math.PI * 2; g.arc(x + Math.cos(a) * rc, y + Math.sin(a) * rc, rb, a - Math.PI / 2 - 0.25, a + Math.PI / 2 + 0.25); }
    g.closePath();
  }
  // a crown of leaf clumps, colour-blocked for depth: dark underside, mid body, light top, all scalloped; bright bumps
  function crown(g, blobs, pal, lw) {
    const bump = (r) => Math.max(7, Math.round(r / 11));
    const list = blobs.slice().sort((a, b) => a[1] - b[1]);
    if (lw) for (const [x, y, r] of list) { scallop(g, x, y, r, bump(r), x * 0.013); g.strokeStyle = O; g.lineWidth = lw; g.stroke(); }
    for (const [x, y, r] of list) {
      scallop(g, x, y, r, bump(r), x * 0.013); g.fillStyle = pal[0]; g.fill();
      scallop(g, x - r * 0.05, y - r * 0.13, r * 0.84, bump(r * 0.84), x * 0.017 + 0.6); g.fillStyle = pal[1]; g.fill();
      scallop(g, x - r * 0.16, y - r * 0.36, r * 0.52, bump(r * 0.52), x * 0.021 + 1.3); g.fillStyle = pal[2]; g.fill();
      if (r > 26) { g.strokeStyle = pal[0]; g.lineWidth = Math.max(1.2, r * 0.035); for (const [dx, dy] of [[0.32, 0.18], [-0.38, 0.3], [0.05, 0.46]]) { const cx = x + dx * r, cy = y + dy * r, q = r * 0.13; g.beginPath(); g.arc(cx, cy - q * 0.5, q, 0.25 * Math.PI, 0.75 * Math.PI); g.stroke(); } }
      if (pal[3]) for (const [dx, dy, q] of [[-0.3, -0.52, 0.1], [-0.05, -0.6, 0.07]]) { circ(g, x + dx * r, y + dy * r, r * q); g.fillStyle = pal[3]; g.fill(); }
    }
  }
  const GREENS = [G1, G2, G3, G4];
  // a hibiscus flower: five round petals, a darker heart, a long stamen with gold tips
  function hibiscus(g, x, y, r, col, dk, lw, rot) {
    g.save(); g.translate(x, y); g.rotate(rot || 0);
    for (let k = 0; k < 5; k++) { const a = k * Math.PI * 0.4 - Math.PI / 2; ell(g, Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.55, r * 0.46, a); g.fillStyle = col; g.fill(); g.strokeStyle = O; g.lineWidth = lw; g.stroke(); }
    circ(g, 0, 0, r * 0.32); g.fillStyle = dk; g.fill();
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(r * 0.3, -r * 0.5, r * 0.55, -r * 0.95); g.strokeStyle = O; g.lineWidth = lw * 1.4; g.stroke(); g.strokeStyle = YEL; g.lineWidth = lw * 0.6; g.stroke();
    for (const [dx, dy] of [[0.5, -1.0], [0.62, -0.9], [0.44, -0.86]]) { circ(g, dx * r, dy * r, Math.max(1.2, r * 0.07)); g.fillStyle = YEL; g.fill(); }
    g.restore();
  }
  // a plumeria flower: five overlapping pinwheel petals, cream or pink, a gold heart
  function plumeria(g, x, y, r, col, lw, rot) {
    g.save(); g.translate(x, y); g.rotate(rot || 0);
    for (let k = 0; k < 5; k++) { g.save(); g.rotate(k * Math.PI * 0.4); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(r * 0.2, -r * 0.4, r * 0.9, -r * 0.6, r * 0.8, -r * 0.05); g.quadraticCurveTo(r * 0.5, r * 0.15, 0, 0); g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = O; g.lineWidth = lw; g.stroke(); g.restore(); }
    circ(g, 0, 0, r * 0.22); g.fillStyle = YEL; g.fill();
    g.restore();
  }
  // (prop audit) a small private random stream for the redrawn foliage, so the world's own rnd() sequence never moves
  const mkr = (s) => { let q = (s | 0) % 233280 || 7; return () => ((q = (q * 9301 + 49297) % 233280) / 233280); };
  const LEAFV = "#23784a";   // leaf veins: a darker green, never the outline colour
  // a pointed leaf from (x0, y0) to its tip (x1, y1): a curved spine (bend), a gently serrated edge, a lit half on the
  // upper-left side, a darker midrib, the one outline
  function pleaf(g, x0, y0, x1, y1, wid, bend, c1, c2, lw, ser) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, n = 14;
    const S = [], A1 = [], B1 = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, b = bend * L * Math.sin(Math.PI * t), px = x0 + dx * t + nx * b, py = y0 + dy * t + ny * b;
      const w = wid * Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.06)), 0.8) * (1 - 0.25 * t) * (ser && k % 2 && k < n ? 0.86 : 1);
      S.push([px, py]); A1.push([px + nx * w, py + ny * w]); B1.push([px - nx * w, py - ny * w]);
    }
    const lit = nx + ny < 0 ? A1 : B1;
    g.beginPath(); g.moveTo(x0, y0); for (const p of A1) g.lineTo(p[0], p[1]); for (let k = n; k >= 0; k--) g.lineTo(B1[k][0], B1[k][1]); g.closePath();
    g.fillStyle = c1; g.fill();
    g.beginPath(); g.moveTo(x0, y0); for (const p of lit) g.lineTo(p[0], p[1]); for (let k = n; k >= 0; k--) g.lineTo(S[k][0], S[k][1]); g.closePath(); g.fillStyle = c2; g.fill();
    g.beginPath(); g.moveTo(x0, y0); for (const p of A1) g.lineTo(p[0], p[1]); for (let k = n; k >= 0; k--) g.lineTo(B1[k][0], B1[k][1]); g.closePath();
    g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    g.beginPath(); g.moveTo(S[0][0], S[0][1]); for (let k = 1; k < n - 2; k++) g.lineTo(S[k][0], S[k][1]); g.strokeStyle = LEAFV; g.lineWidth = Math.max(1.5, lw * 0.5); g.stroke();
  }
  // a clump of pointed leaves fanning out from a lobed dark heart (no circle blobs): the leaves droop at the sides,
  // the top ones lit, the low ones in shade; spread is how far round from straight up the leaves reach (radians)
  function leafClump(g, cx, cy, r, pal, lw, sd, spread, nLeaves) {
    const R = mkr(sd), n = nLeaves || Math.max(9, Math.round(r / 11)), sp = spread || Math.PI * 0.8;
    g.beginPath();
    for (let k = 0; k < n * 2; k++) { const a = -Math.PI / 2 - sp + k / (n * 2 - 1) * sp * 2, q = r * (k % 2 ? 0.46 : 0.62); g.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q * 0.9); }
    g.lineTo(cx, cy + r * 0.3); g.closePath(); g.fillStyle = pal[0]; g.fill(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    const leaves = [];
    for (let k = 0; k < n; k++) {
      const a = -Math.PI / 2 - sp + (k + 0.5) / n * sp * 2 + (R() - 0.5) * 0.25, ca = Math.cos(a), sa = Math.sin(a), len = r * (0.86 + R() * 0.2);
      const x0 = cx + ca * r * 0.18, y0 = cy + sa * r * 0.16, x1 = cx + ca * len, y1 = cy + sa * len * 0.9 + r * 0.2 * Math.abs(ca);
      leaves.push([x0, y0, x1, y1, len, ca, sa]);
    }
    leaves.sort((p, q) => q[3] - p[3]);
    for (const [x0, y0, x1, y1, len, ca, sa] of leaves) {
      const tone = sa < -0.55 ? 2 : sa < 0 ? 1 : 0;
      pleaf(g, x0, y0, x1, y1, len * 0.27, 0.1 * (ca >= 0 ? 1 : -1), pal[tone], pal[tone + 1], lw, true);
    }
  }
  // a tree crown far off: a broad dome whose edge is a ring of pointed leaf tips, a lit left half
  function treeTuft(g, x, y, s, c1, c2, lw) {
    const P = []; for (let k = 0; k <= 10; k++) { const a = Math.PI + k / 10 * Math.PI, q = k % 2 ? 0.8 : 1.04; P.push([Math.cos(a) * 0.55 * q, -0.12 + Math.sin(a) * 0.62 * q * (k === 5 ? 1.12 : 1)]); }
    const path = () => { g.beginPath(); P.forEach(([u, v], k) => (k ? g.lineTo(x + u * s, y + v * s) : g.moveTo(x + u * s, y + v * s))); g.lineTo(x + 0.52 * s, y); g.quadraticCurveTo(x, y + s * 0.12, x - 0.52 * s, y); g.closePath(); };
    path(); g.fillStyle = c1; g.fill();
    g.save(); path(); g.clip(); g.beginPath(); g.moveTo(x, y - s * 1.4); g.lineTo(x - s * 0.04, y + s * 0.2); g.lineTo(x - s, y + s * 0.2); g.lineTo(x - s, y - s * 1.4); g.closePath(); g.fillStyle = c2; g.fill(); g.restore();
    if (lw) { path(); g.strokeStyle = O; g.lineWidth = lw; g.stroke(); }
  }
  // a short palm (for cliff tops and far edges): a ringed curved trunk and a crown of serrated fronds
  function smallPalm(g, bx, by, hgt, lean, wd, lw) {
    const tx = bx + lean, ty = by - hgt;
    g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + lean * 0.1, by - hgt * 0.55, tx, ty); g.strokeStyle = O; g.lineWidth = wd + lw * 2; g.stroke(); g.strokeStyle = "#b8874f"; g.lineWidth = wd; g.stroke();
    for (let k = 1; k < 8; k++) { const u = k / 8, px = lerp(lerp(bx, bx + lean * 0.1, u), lerp(bx + lean * 0.1, tx, u), u), py = lerp(lerp(by, by - hgt * 0.55, u), lerp(by - hgt * 0.55, ty, u), u); g.beginPath(); g.moveTo(px - wd * 0.45, py); g.quadraticCurveTo(px, py + wd * 0.25, px + wd * 0.45, py); g.strokeStyle = "#8f6236"; g.lineWidth = Math.max(2, wd * 0.16); g.stroke(); }
    const fl = hgt * 0.62;
    for (const [a, c1, c2] of [[-2.9, G1, G2], [-0.25, G1, G2], [-2.3, G2, G3], [-0.85, G2, G3], [-1.6, G2, G4]]) {
      const ex = tx + Math.cos(a) * fl, ey = ty + Math.sin(a) * fl * 0.7 + fl * 0.35;
      leaf(g, tx, ty, tx + Math.cos(a) * fl * 0.55, ty + Math.sin(a) * fl * 0.6 - fl * 0.1, ex, ey, wd * 1.1, c1, c2, lw, 9);
    }
    for (const [x, y] of [[-0.3, 0.3], [0.3, 0.34]]) { circ(g, tx + x * wd, ty + y * wd, wd * 0.42); fs(g, "#8a5a32", lw * 0.8); }
  }
  // a palm or fern leaf along a curved spine: serrated leaflets, a dark and a light half, a midrib
  function leaf(g, x0, y0, cx, cy, x1, y1, wid, c1, c2, lw, teeth) {
    const n = teeth || 12, P = (u) => [lerp(lerp(x0, cx, u), lerp(cx, x1, u), u), lerp(lerp(y0, cy, u), lerp(cy, y1, u), u)];
    const L = [], R = [];
    for (let k = 0; k <= n * 2; k++) {
      const u = k / (n * 2), p = P(u), q = P(Math.min(1, u + 0.01)), dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1;
      const w = wid * Math.pow(Math.sin(Math.PI * Math.min(0.98, u * 0.95 + 0.04)), 0.7) * (k % 2 ? 0.62 : 1);
      L.push([p[0] - dy / d * w, p[1] + dx / d * w]); R.push([p[0] + dy / d * w, p[1] - dx / d * w]);
    }
    const sp = []; for (let k = 0; k <= 24; k++) sp.push(P(k / 24));
    g.beginPath(); g.moveTo(x0, y0); for (const p of L) g.lineTo(p[0], p[1]); for (let k = R.length - 1; k >= 0; k--) g.lineTo(R[k][0], R[k][1]); g.closePath();
    g.fillStyle = c1; g.fill(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    g.beginPath(); g.moveTo(x0, y0); for (const p of L) g.lineTo(p[0], p[1]); for (let k = sp.length - 1; k >= 0; k--) g.lineTo(sp[k][0], sp[k][1]); g.closePath(); g.fillStyle = c2; g.fill();
    g.beginPath(); g.moveTo(x0, y0); for (const p of sp) g.lineTo(p[0], p[1]); g.strokeStyle = O; g.lineWidth = lw * 0.6; g.stroke();
  }
  // black lava rock texture inside a clip: strata ledges, pores, a lighter top edge, little cracks
  function rockTex(g, x, y, w, h, sd, glow) {
    seed = sd || 5;
    // (round 2, Jaime: the rock's tops were hollow, the outline traced the sky) fill the whole shape first, a lit cap on top
    g.fillStyle = ROCK; g.fillRect(x - 12, y - 12, w + 24, h + 24); g.fillStyle = "rgba(255,255,255,.07)"; g.fillRect(x - 12, y - 12, w + 24, h * 0.22 + 12);
    for (let yy = y + h * 0.22, k = 0; yy < y + h; yy += h * (0.18 + rnd() * 0.08), k++) {
      g.beginPath(); g.moveTo(x - 10, yy); for (let xx = x; xx <= x + w + 10; xx += w / 8) g.lineTo(xx, yy + (rnd() - 0.5) * h * 0.06);
      g.lineTo(x + w + 10, y + h + 10); g.lineTo(x - 10, y + h + 10); g.closePath(); g.fillStyle = k % 2 ? ROCKD : ROCK; g.fill();
      g.beginPath(); g.moveTo(x - 10, yy); for (let xx = x; xx <= x + w + 10; xx += w / 8) g.lineTo(xx, yy + (rnd() - 0.5) * h * 0.06); g.strokeStyle = ROCKL; g.lineWidth = Math.max(2, h * 0.016); g.stroke();
    }
    for (let k = 0; k < Math.round(w * h / 2600); k++) { circ(g, x + rnd() * w, y + rnd() * h, 2 + rnd() * Math.max(2, w * 0.012)); g.fillStyle = "rgba(25,18,30,.45)"; g.fill(); }
    if (glow) for (let k = 0; k < glow; k++) {   // glowing seams: a zigzag crack of lava light
      let px = x + w * (0.15 + rnd() * 0.7), py = y + h * (0.2 + rnd() * 0.3); const pts = [[px, py]];
      for (let j = 0; j < 5; j++) { px += (rnd() - 0.5) * w * 0.18; py += h * (0.08 + rnd() * 0.07); pts.push([px, py]); }
      const line = (col, lwd) => { g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.strokeStyle = col; g.lineWidth = lwd; g.stroke(); };
      line("rgba(255,120,40,.35)", Math.max(6, w * 0.03)); line(LAVA, Math.max(3, w * 0.014)); line(LAVAL, Math.max(1.4, w * 0.006));
    }
  }
  // (Jaime round 2: she loves the tunnel faces' red-veined glowing rock: more of it) n glowing lava fissures through a
  // region: tapered jagged cracks (dark lip, lava, a bright core, a soft glow round them), each with a branch
  function veins(g, x, y, w, h, n, wmax, glowA) {
    for (let k = 0; k < n; k++) {
      const pts = []; let px = x + w * (0.12 + (k + rnd()) / n * 0.76), py = y + h * (0.06 + rnd() * 0.2); const m = 6, dir = rnd() < 0.5 ? -1 : 1;
      for (let j = 0; j <= m; j++) { pts.push([px, py]); px += (rnd() - 0.5) * w * 0.16 + dir * w * 0.02; py += h * (0.6 + rnd() * 0.25) / m; }
      fissure(g, pts, wmax * (0.75 + rnd() * 0.5), glowA);
      const b = pts[2 + ((rnd() * 2) | 0)], s2 = rnd() < 0.5 ? -1 : 1;
      fissure(g, [[b[0], b[1]], [b[0] + s2 * w * 0.08, b[1] + h * 0.07], [b[0] + s2 * w * 0.15, b[1] + h * 0.17]], wmax * 0.5, glowA * 0.7);
    }
  }
  function lumpPath(g, cx, base, w, h, sd, n) {   // a lumpy rock outline sitting on a base line
    seed = sd; const k = n || 9; g.beginPath(); g.moveTo(cx - w / 2, base);
    for (let j = 0; j <= k; j++) { const a = Math.PI + j / k * Math.PI, r = 0.82 + rnd() * 0.26; g.lineTo(cx + Math.cos(a) * w / 2 * r, base + Math.sin(a) * h * r); }
    g.lineTo(cx + w / 2, base); g.closePath();
  }

  // ---------- palms ----------
  // 420 x 760 (at 1.5): a curved ringed trunk, a cluster of coconuts, seven serrated fronds; swayed live from the foot
  function palmArt(v) {
    return padBake(420, 760, 50, (g) => {
      shadow(g, 200, 750, 110, 9);
      const lean = [70, -60, 30][v], topY = [180, 200, 150][v], bx = 200, tx = 210 + lean;
      const P = (u) => [lerp(lerp(bx, bx + lean * 0.1, u), lerp(bx + lean * 0.1, tx, u), u), lerp(lerp(750, 470, u), lerp(470, topY, u), u)];
      for (let k = 22; k >= 0; k--) {   // the trunk: overlapping rings, alternating tans, a dark lower lip on each
        const u = k / 22, p = P(u), w = 30 - u * 12;
        rr(g, p[0] - w, p[1] - 16, w * 2, 30, 12); g.fillStyle = k % 2 ? "#c99a62" : "#b8874f"; g.fill(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
        g.beginPath(); g.moveTo(p[0] - w * 0.8, p[1] + 8); g.quadraticCurveTo(p[0], p[1] + 14, p[0] + w * 0.8, p[1] + 8); g.strokeStyle = "#8f6236"; g.lineWidth = 4; g.stroke();
        rr(g, p[0] - w * 0.6, p[1] - 12, w * 0.5, 8, 4); g.fillStyle = "rgba(255,240,210,.35)"; g.fill();
      }
      const [cx, cy] = P(1);
      const fr = [[-175, 60, -40], [-150, -40, -90], [-70, -130, -150], [40, -140, -110], [140, -60, -80], [180, 40, -20], [0, -150, -60]];
      fr.slice(0, 3).forEach(([dx, dy, mid]) => leaf(g, cx, cy, cx + dx * 0.5, cy + mid, cx + dx, cy + dy + 60, 26, G2, G3, 5, 10));
      for (const [x, y] of [[-14, 16], [14, 20], [0, 30]]) { circ(g, cx + x, cy + y, 17); fs(g, "#8a5a32", 5); circ(g, cx + x - 5, cy + y - 5, 4); g.fillStyle = "rgba(255,230,190,.5)"; g.fill(); }
      fr.slice(3).forEach(([dx, dy, mid]) => leaf(g, cx, cy, cx + dx * 0.5, cy + mid, cx + dx, cy + dy + 60, 26, G1, G2, 5, 10));
      leaf(g, cx, cy, cx - 30, cy - 120, cx - 20, cy - 150, 20, G2, G4, 5, 8);
    }, 1.5);
  }
  // a palm arch over the road (1800 x 1300, at 1; 3.5 world a px): two palms leaning in from either side, their fronds
  // crossing overhead, coconuts, and a flower garland hung between them
  function palmArch() {
    return bake(1800, 1300, (g) => {
      for (const s of [-1, 1]) {
        const bx = 900 + s * 850, tx = 900 + s * 230, P = (u) => [lerp(lerp(bx, bx - s * 40, u), lerp(bx - s * 40, tx, u), u), lerp(lerp(1290, 700, u), lerp(700, 260, u), u)];
        // (prop audit) thick banded trunks: overlapping rings, a lit left edge and a shaded right, a dark lip under each
        ell(g, bx, 1290, 110, 11); g.fillStyle = "rgba(60,40,50,.16)"; g.fill();
        for (let k = 30; k >= 0; k--) {
          const u = k / 30, p = P(u), w = 42 - u * 14;
          rr(g, p[0] - w, p[1] - 20, w * 2, 38, 14); g.fillStyle = k % 2 ? "#c99a62" : "#b8874f"; g.fill(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
          rr(g, p[0] + w * 0.35, p[1] - 15, w * 0.55, 28, 10); g.fillStyle = "#a0723f"; g.fill();
          rr(g, p[0] - w * 0.75, p[1] - 14, w * 0.3, 10, 5); g.fillStyle = "#dcb27c"; g.fill();
          g.beginPath(); g.moveTo(p[0] - w * 0.8, p[1] + 10); g.quadraticCurveTo(p[0], p[1] + 17, p[0] + w * 0.8, p[1] + 10); g.strokeStyle = "#8f6236"; g.lineWidth = 5; g.stroke();
        }
        const [cx, cy] = P(1);
        // a fuller crown: nine fronds, back ones in shade, coconuts in the middle
        const FR = [[-s * 330, 90, -80, G1, G2], [s * 300, 130, -60, G1, G2], [-s * 420, 60, -110, G1, G2], [s * 420, 80, -100, G1, G2], [-s * 60, -180, -170, G2, G3], [s * 160, -120, -150, G2, G4], [-s * 380, -40, -150, G2, G3], [s * 380, 10, -110, G2, G3], [-s * 220, -150, -170, G2, G4]];
        FR.slice(0, 4).forEach(([dx, dy, mid, c1, c2]) => leaf(g, cx, cy, cx + dx * 0.5, cy + mid, cx + dx, cy + dy, 40, c1, c2, 6, 12));
        for (const [x, y] of [[-20, 24], [20, 28], [0, 44]]) { circ(g, cx + x, cy + y, 26); fs(g, "#8a5a32", 6); circ(g, cx + x - 8, cy + y - 8, 6); g.fillStyle = "#a8743e"; g.fill(); }
        FR.slice(4).forEach(([dx, dy, mid, c1, c2]) => leaf(g, cx, cy, cx + dx * 0.5, cy + mid, cx + dx, cy + dy, 40, c1, c2, 6, 12));
      }
      // the garland between the trunks, sagging: a thick green cord, big flowers all along it
      const yAt = (x) => 520 + Math.sin((x - 180) / 1440 * Math.PI) * 120;
      g.beginPath(); for (let x = 180; x <= 1620; x += 20) g.lineTo(x, yAt(x)); g.strokeStyle = O; g.lineWidth = 20; g.lineCap = "round"; g.stroke(); g.strokeStyle = G2; g.lineWidth = 11; g.stroke(); g.lineCap = "butt";
      for (let k = 0; k < 20; k++) { const x = 210 + k * 72, y = yAt(x); if (k % 2) hibiscus(g, x, y + 8, 36, k % 4 === 1 ? HIB : HIBP, k % 4 === 1 ? HIBD : "#e86a98", 5, k); else plumeria(g, x, y + 6, 34, k % 4 ? PLUM : PLUMP, 5, k * 0.7); }
    }, 1);
  }

  // ---------- the village ----------
  // a grass hut (620 x 600, at 1.5): a deep thatched roof in rows of fringe, low woven walls on a plank deck, a doorway
  // with a lei hanging, a window with a flower box
  function thatchRoof(g, x0, x1, top, eave, peakX, c1, c2, c3, lw) {
    const path = () => { g.beginPath(); g.moveTo(x0, eave); g.quadraticCurveTo(x0 + 30, top + (eave - top) * 0.3, peakX, top); g.quadraticCurveTo(x1 - 30, top + (eave - top) * 0.3, x1, eave); g.closePath(); };
    path(); g.fillStyle = c1; g.fill();
    g.save(); path(); g.clip();
    const rows = 4;
    for (let r = rows - 1; r >= 0; r--) {   // fringe rows, lowest first so the higher rows lie over them
      const y = top + (eave - top) * (r + 1) / rows, cols = r % 2 ? c2 : c1;
      g.beginPath(); g.moveTo(x0 - 20, y - (eave - top) / rows);
      for (let x = x0 - 20; x <= x1 + 20; x += 28) g.quadraticCurveTo(x + 14, y + 16 + ((x / 28) % 3) * 6, x + 28, y - 4);
      g.lineTo(x1 + 20, top - 20); g.lineTo(x0 - 20, top - 20); g.closePath(); g.fillStyle = cols; g.fill();
      g.strokeStyle = c3; g.lineWidth = 3; for (let x = x0; x < x1; x += 18) { g.beginPath(); g.moveTo(x, y - (eave - top) / rows * 0.8); g.lineTo(x + 3, y + 6); g.stroke(); }
    }
    g.restore();
    path(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    g.beginPath(); g.moveTo(x0, eave); for (let x = x0; x < x1; x += 30) g.quadraticCurveTo(x + 15, eave + 22 + ((x / 30) % 2) * 10, x + 30, eave); g.strokeStyle = O; g.lineWidth = lw * 0.8; g.stroke();
  }
  function weave(g, x, y, w, h, c1, c2) {   // a woven mat wall: little diamonds in two tones
    g.fillStyle = c1; g.fillRect(x, y, w, h);
    for (let yy = y, r = 0; yy < y + h; yy += 18, r++) for (let xx = x + (r % 2) * 18; xx < x + w; xx += 36) { g.beginPath(); g.moveTo(xx, yy + 9); g.lineTo(xx + 18, yy); g.lineTo(xx + 36, yy + 9); g.lineTo(xx + 18, yy + 18); g.closePath(); g.fillStyle = c2; g.fill(); }
  }
  function hutArt(v) {
    return bake(620, 600, (g) => {
      shadow(g, 310, 588, 280, 12);
      rr(g, 50, 520, 520, 50, 10); fs(g, WOOD, 6);   // the deck
      for (let x = 90; x < 560; x += 60) { g.beginPath(); g.moveTo(x, 524); g.lineTo(x, 566); g.strokeStyle = WOODD; g.lineWidth = 4; g.stroke(); }
      for (const x of [80, 540]) { rr(g, x - 12, 560, 24, 30, 6); fs(g, WOODD, 5); }
      rr(g, 90, 360, 440, 165, 6); g.save(); rr(g, 90, 360, 440, 165, 6); g.clip(); weave(g, 90, 360, 440, 165, "#e9cf96", "#d8b574"); g.fillStyle = "rgba(90,50,30,.12)"; g.fillRect(400, 360, 140, 170); g.restore(); rr(g, 90, 360, 440, 165, 6); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      for (const x of [96, 524]) { rr(g, x - 12, 340, 24, 190, 8); fs(g, BAMB, 5); for (let y = 380; y < 520; y += 50) { g.beginPath(); g.moveTo(x - 12, y); g.lineTo(x + 12, y); g.strokeStyle = BAMBD; g.lineWidth = 4; g.stroke(); } }
      // the doorway, a curtain and a lei
      g.beginPath(); g.moveTo(250, 522); g.lineTo(250, 420); g.arc(310, 420, 60, Math.PI, 0); g.lineTo(370, 522); g.closePath(); fs(g, "#5a3a40", 6);
      g.beginPath(); g.moveTo(256, 400); g.quadraticCurveTo(290, 460, 268, 520); g.lineTo(256, 520); g.closePath(); g.fillStyle = [TEAL, CORAL][v]; g.fill();
      g.beginPath(); g.moveTo(364, 400); g.quadraticCurveTo(330, 460, 352, 520); g.lineTo(364, 520); g.closePath(); g.fill();
      for (let k = 0; k < 9; k++) { const a = Math.PI * 0.15 + k / 8 * Math.PI * 0.7; plumeria(g, 310 + Math.cos(a) * 64, 380 + Math.sin(a) * 40, 13, k % 3 ? PLUM : PLUMP, 3, k); }
      // a window with shutters and a flower box
      const wx = v ? 160 : 460; rr(g, wx - 40, 400, 80, 66, 8); fs(g, "#ffe9a8", 5); g.beginPath(); g.moveTo(wx, 400); g.lineTo(wx, 466); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      rr(g, wx - 50, 466, 100, 24, 6); fs(g, WOODL, 5); for (let k = 0; k < 4; k++) hibiscus(g, wx - 36 + k * 24, 462, 13, k % 2 ? HIB : YEL, k % 2 ? HIBD : "#f0a020", 2.6, k);
      thatchRoof(g, 30, 590, 70, 375, 310, THATCH, THATCHD, "rgba(150,100,40,.5)", 7);
      rr(g, 280, 56, 60, 30, 12); fs(g, THATCHD, 5);   // the ridge cap
      for (let k = 0; k < 7; k++) plumeria(g, 150 + k * 54, 364 + (k % 2) * 6, 15, k % 2 ? PLUMP : PLUM, 3, k);   // a garland along the eave
    }, 1.5);
  }
  // THE TIKI CLOCK TOWER (600 x 1800, at 1): a lava-stone base, a tall carved totem of three tiki faces painted teal and
  // coral, wings either side, a gold sun frame round the clock (its hands live), a thatched roof with a gold finial, and
  // two torch bowls on the arms (flames live at TC.flames)
  const TC = { w: 600, h: 1800, clock: [300, 470, 118], flames: [[86, 600], [514, 600]] };
  // (prop audit: no teeth, no angry faces) a calm, friendly carved tiki: a painted band at the brow with carved
  // chevrons, gently arched brows, leaf-shaped eyes (v1 closes them, content), a rounded nose, carved cheek spirals on
  // painted cheeks, a closed carved mouth (v0 a soft smile, v1 a little "o", v2 a smile line), a flower by one ear
  function tikiFace(g, cx, top, w, h, v, lw) {
    const X = (f) => cx + f * w, Y = (f) => top + f * h, DEEP = "#5a301c", rad = Math.min(30, w * 0.16);
    const body = () => rr(g, cx - w / 2, top, w, h, rad);
    body(); g.fillStyle = [TIKI, TIKIL, TIKI][v]; g.fill();
    g.save(); body(); g.clip();
    g.strokeStyle = TIKID; g.lineWidth = Math.max(1.5, lw * 0.4); for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(cx - w / 2 + 12 + k * w / 6, top); g.quadraticCurveTo(cx - w / 2 + 30 + k * w / 6, top + h / 2, cx - w / 2 + 10 + k * w / 6, top + h); g.stroke(); }   // wood grain
    g.fillStyle = "rgba(60,26,12,.18)"; g.fillRect(cx + w * 0.26, top, w, h);
    // the painted brow band, carved chevrons along it
    const bc = [TEAL, CORAL, GOLD][v], bd = [TEALD, "#d9493c", "#e0a830"][v];
    g.fillStyle = bc; g.fillRect(cx - w, Y(0.05), w * 2, h * 0.13);
    g.beginPath(); for (let k = 0; k <= 8; k++) g.lineTo(X(-0.5 + k * 0.125), Y(k % 2 ? 0.085 : 0.145)); g.strokeStyle = bd; g.lineWidth = lw * 0.8; g.stroke();
    g.fillStyle = TIKID; g.fillRect(cx - w, Y(0.18), w * 2, Math.max(2, lw * 0.5)); g.fillRect(cx - w, Y(0.05) - Math.max(2, lw * 0.5), w * 2, Math.max(2, lw * 0.5));
    // a carved chevron band across the chin
    g.beginPath(); for (let k = 0; k <= 8; k++) g.lineTo(X(-0.5 + k * 0.125), Y(k % 2 ? 0.88 : 0.93)); g.strokeStyle = TIKID; g.lineWidth = lw * 0.7; g.stroke();
    g.restore(); body(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    // brows: soft carved arches, high in the middle (a friendly look)
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(X(s * 0.07), Y(0.3)); g.quadraticCurveTo(X(s * 0.22), Y(0.21), X(s * 0.37), Y(0.29)); g.strokeStyle = TIKID; g.lineWidth = lw * 0.8; g.lineCap = "round"; g.stroke(); }
    // the eyes: leaf-shaped; v1 has them closed in happy carved arcs
    for (const s of [-1, 1]) {
      const ex = X(s * 0.22), ey = Y(0.38), ew = w * 0.13, eh = h * 0.06;
      if (v === 1) { g.beginPath(); g.moveTo(ex - ew, ey + eh * 0.4); g.quadraticCurveTo(ex, ey - eh * 1.4, ex + ew, ey + eh * 0.4); g.strokeStyle = DEEP; g.lineWidth = lw * 1.1; g.lineCap = "round"; g.stroke(); continue; }
      const almond = (k) => { g.beginPath(); g.moveTo(ex - ew * k, ey); g.quadraticCurveTo(ex, ey - eh * 2 * k, ex + ew * k, ey); g.quadraticCurveTo(ex, ey + eh * 2 * k, ex - ew * k, ey); g.closePath(); };
      almond(1.25); g.fillStyle = TIKID; g.fill();
      almond(1); fs(g, CREAM, lw * 0.6);
      ell(g, ex, ey, w * 0.04, eh * 0.85); g.fillStyle = DEEP; g.fill();
      circ(g, ex + w * 0.015, ey - eh * 0.35, Math.max(1.2, w * 0.014)); g.fillStyle = CREAM; g.fill();
    }
    // the nose: rounded, two small nostrils
    g.beginPath(); g.moveTo(X(-0.04), Y(0.42)); g.lineTo(X(0.04), Y(0.42)); g.quadraticCurveTo(X(0.08), Y(0.5), X(0.13), Y(0.54)); g.quadraticCurveTo(X(0.15), Y(0.6), X(0.06), Y(0.6)); g.lineTo(X(-0.06), Y(0.6)); g.quadraticCurveTo(X(-0.15), Y(0.6), X(-0.13), Y(0.54)); g.quadraticCurveTo(X(-0.08), Y(0.5), X(-0.04), Y(0.42)); g.closePath();
    fs(g, [TIKIL, "#dba070", TIKIL][v], lw * 0.7);
    for (const s of [-1, 1]) { ell(g, X(s * 0.06), Y(0.575), w * 0.025, h * 0.012); g.fillStyle = TIKID; g.fill(); }
    // painted cheeks with carved spirals
    for (const s of [-1, 1]) {
      ell(g, X(s * 0.34), Y(0.58), w * 0.09, h * 0.05); g.fillStyle = "#e9927e"; g.fill();
      g.beginPath(); for (let k = 0; k <= 20; k++) { const q = k / 20, a = q * Math.PI * 3 * s, r = w * 0.06 * (1 - q * 0.75); g.lineTo(X(s * 0.34) + Math.cos(a) * r, Y(0.58) + Math.sin(a) * r); } g.strokeStyle = TIKID; g.lineWidth = lw * 0.55; g.stroke();
    }
    // the mouth: closed and carved, never teeth
    g.lineCap = "round";
    if (v === 0) {   // a soft smile: a thin crescent
      g.beginPath(); g.moveTo(X(-0.22), Y(0.68)); g.quadraticCurveTo(cx, Y(0.76), X(0.22), Y(0.68)); g.quadraticCurveTo(cx, Y(0.84), X(-0.22), Y(0.68)); g.closePath(); fs(g, DEEP, lw * 0.7);
    } else if (v === 1) {   // a little "o"
      ell(g, cx, Y(0.74), w * 0.1, h * 0.065); fs(g, "#dba070", lw * 0.7); ell(g, cx, Y(0.745), w * 0.055, h * 0.035); g.fillStyle = DEEP; g.fill();
    } else {   // a carved smile line, the corners tucked up
      g.beginPath(); g.moveTo(X(-0.24), Y(0.7)); g.quadraticCurveTo(cx, Y(0.8), X(0.24), Y(0.7)); g.strokeStyle = DEEP; g.lineWidth = lw * 1.1; g.stroke();
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(X(s * 0.21), Y(0.66)); g.lineTo(X(s * 0.27), Y(0.73)); g.strokeStyle = TIKID; g.lineWidth = lw * 0.7; g.stroke(); }
    }
    g.lineCap = "butt";
    // a flower tucked by one ear
    const fx = X(v === 1 ? -0.42 : 0.42), fy = Y(0.24), fr = w * 0.14;
    if (v === 1) plumeria(g, fx, fy, fr, PLUM, lw * 0.5, 0.4); else hibiscus(g, fx, fy, fr, v ? HIBP : HIB, v ? "#e86a98" : HIBD, lw * 0.5, v ? -0.5 : 0.5);
  }
  function clockTower() {
    return bake(TC.w, TC.h, (g) => {
      shadow(g, 300, 1790, 260, 12);
      // the lava-stone base
      g.save(); g.beginPath(); g.moveTo(90, 1790); g.lineTo(120, 1600); g.lineTo(480, 1600); g.lineTo(510, 1790); g.closePath(); g.clip(); rockTex(g, 80, 1590, 440, 210, 21, 0); g.restore();
      g.beginPath(); g.moveTo(90, 1790); g.lineTo(120, 1600); g.lineTo(480, 1600); g.lineTo(510, 1790); g.closePath(); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      for (let k = 0; k < 6; k++) plumeria(g, 140 + k * 64, 1606, 18, k % 2 ? PLUMP : PLUM, 3, k);
      // the totem: three faces, wings
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(300 + s * 130, 1180); g.quadraticCurveTo(300 + s * 250, 1120, 300 + s * 230, 1000); g.quadraticCurveTo(300 + s * 190, 1080, 300 + s * 130, 1080); g.closePath(); fs(g, s < 0 ? TEAL : CORAL, 7); }
      tikiFace(g, 300, 1250, 280, 350, 0, 8); tikiFace(g, 300, 930, 290, 330, 1, 8); tikiFace(g, 300, 640, 270, 300, 2, 8);
      // the arms with torch bowls
      for (const [x, y] of TC.flames) { rr(g, Math.min(x, 300) - (x < 300 ? 0 : 0), 640, Math.abs(300 - x), 28, 10); fs(g, TIKID, 6); g.beginPath(); g.moveTo(x - 40, y); g.lineTo(x + 40, y); g.lineTo(x + 24, y + 44); g.lineTo(x - 24, y + 44); g.closePath(); fs(g, BAMBD, 6); rr(g, x - 10, y + 44, 20, 26, 6); fs(g, TIKID, 5); }
      // the gold sun frame round the clock, the dial (hands live)
      const [cx, cy, r] = TC.clock;
      for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; g.beginPath(); g.moveTo(cx + Math.cos(a - 0.12) * r * 1.1, cy + Math.sin(a - 0.12) * r * 1.1); g.lineTo(cx + Math.cos(a) * r * 1.42, cy + Math.sin(a) * r * 1.42); g.lineTo(cx + Math.cos(a + 0.12) * r * 1.1, cy + Math.sin(a + 0.12) * r * 1.1); g.closePath(); fs(g, k % 2 ? GOLD : "#ffb83a", 5); }
      circ(g, cx, cy, r + 20); fs(g, GOLD, 8); circ(g, cx, cy, r + 6); fs(g, TIKID, 5);
      // the thatched roof over it all, a gold finial and a little flag
      thatchRoof(g, 110, 490, 150, 330, 300, THATCH, THATCHD, "rgba(150,100,40,.5)", 8);
      rr(g, 292, 70, 16, 90, 6); fs(g, GOLD, 4); circ(g, 300, 66, 20); fs(g, GOLD, 5);
      g.beginPath(); g.moveTo(308, 80); g.quadraticCurveTo(360, 70, 390, 96); g.quadraticCurveTo(350, 108, 308, 110); g.closePath(); fs(g, HIB, 4);
      // a sign under the clock
      rr(g, 160, 1650, 280, 80, 18); fs(g, CREAM, 6); words(g, "Aloha Village", 300, 1690, 250, 38, O);
    }, 1);
  }
  // the surf shack (760 x 620, at 1.3): bamboo posts, a thatch roof, a counter with a surfboard sign, boards leaning up,
  // and a round clock over the sign (hands live at SHK.clock)
  const SHK = { w: 760, h: 620, clock: [380, 196, 44] };
  function surfboard(g, x, y, w, h, col, deco, lw, rot) {
    g.save(); g.translate(x, y); g.rotate(rot || 0);
    g.beginPath(); g.moveTo(0, -h / 2); g.bezierCurveTo(w * 0.6, -h * 0.4, w * 0.6, h * 0.4, 0, h / 2); g.bezierCurveTo(-w * 0.6, h * 0.4, -w * 0.6, -h * 0.4, 0, -h / 2); g.closePath(); fs(g, col, lw);
    g.beginPath(); g.moveTo(0, -h * 0.46); g.lineTo(0, h * 0.46); g.strokeStyle = CREAM; g.lineWidth = Math.max(3, w * 0.12); g.stroke();
    if (deco) hibiscus(g, 0, -h * 0.12, w * 0.28, deco, HIBD, lw * 0.6, 0.3);
    g.restore();
  }
  function shack() {
    return bake(SHK.w, SHK.h, (g) => {
      shadow(g, 380, 610, 330, 12);
      for (const [x, c, d, r] of [[70, TEAL, YEL, -0.08], [130, CORAL, PLUM, -0.04], [640, YEL, HIB, 0.05], [700, "#8fc6f0", HIBP, 0.09]]) surfboard(g, x, 420, 64, 360, c, d, 5, r);
      for (const x of [170, 590]) { rr(g, x - 14, 200, 28, 400, 10); fs(g, BAMB, 5); for (let y = 250; y < 600; y += 70) { g.beginPath(); g.moveTo(x - 14, y); g.lineTo(x + 14, y); g.strokeStyle = BAMBD; g.lineWidth = 4; g.stroke(); } }
      rr(g, 180, 300, 400, 160, 8); g.save(); rr(g, 180, 300, 400, 160, 8); g.clip(); weave(g, 180, 300, 400, 160, "#e9cf96", "#d8b574"); g.restore(); rr(g, 180, 300, 400, 160, 8); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      rr(g, 160, 440, 440, 40, 10); fs(g, WOOD, 6); rr(g, 180, 480, 400, 120, 8); fs(g, WOODL, 6);
      for (let x = 220; x < 580; x += 60) { g.beginPath(); g.moveTo(x, 484); g.lineTo(x, 596); g.strokeStyle = WOODD; g.lineWidth = 4; g.stroke(); }
      for (const [x, c] of [[250, "#ffe08a"], [320, "#ff9a8a"], [440, "#9ae6d0"], [510, "#ffc0d6"]]) { rr(g, x - 20, 400, 40, 44, 10); fs(g, c, 4); }   // shave-ice cups on the counter
      thatchRoof(g, 120, 640, 70, 270, 380, THATCH, THATCHD, "rgba(150,100,40,.5)", 7);
      // the sign: a surfboard laid across
      g.save(); g.translate(380, 300); g.beginPath(); g.ellipse(0, 0, 200, 42, 0, 0, Math.PI * 2); fs(g, CREAM, 6); g.restore(); words(g, "Surf Shack", 380, 300, 320, 44, TEALD);
      circ(g, SHK.clock[0], SHK.clock[1], SHK.clock[2] + 12); fs(g, GOLD, 6);
    }, 1.3);
  }
  function canoe() {   // an outrigger canoe (700 x 260, at 1): a long hull, booms and a float, a paddle
    return bake(700, 260, (g) => {
      shadow(g, 350, 240, 320, 12);
      for (const x of [240, 460]) { g.beginPath(); g.moveTo(x, 170); g.quadraticCurveTo(x + 10, 80, x + 20, 60); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 8; g.stroke(); }
      g.beginPath(); g.moveTo(150, 70); g.quadraticCurveTo(350, 40, 560, 70); g.quadraticCurveTo(350, 96, 150, 70); g.closePath(); fs(g, WOODL, 6);   // the float
      g.beginPath(); g.moveTo(20, 150); g.quadraticCurveTo(350, 130, 680, 150); g.quadraticCurveTo(620, 230, 350, 232); g.quadraticCurveTo(80, 230, 20, 150); g.closePath(); fs(g, "#c2563e", 7);
      g.save(); g.beginPath(); g.moveTo(20, 150); g.quadraticCurveTo(350, 130, 680, 150); g.quadraticCurveTo(620, 230, 350, 232); g.quadraticCurveTo(80, 230, 20, 150); g.closePath(); g.clip();
      g.fillStyle = "#e9c47e"; g.fillRect(0, 130, 700, 30); g.fillStyle = "#9e4230"; g.fillRect(0, 200, 700, 40);
      for (let x = 80; x < 640; x += 80) { g.beginPath(); g.moveTo(x, 172); g.lineTo(x + 40, 192); g.lineTo(x + 80, 172); g.strokeStyle = YEL; g.lineWidth = 5; g.stroke(); }
      g.restore();
      g.beginPath(); g.moveTo(140, 110); g.lineTo(520, 200); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 6; g.stroke();
      ell(g, 540, 205, 30, 14, 0.25); fs(g, WOOD, 5);
    }, 1);
  }
  function tikiStatue(v) {   // a small carved tiki statue by the road (240 x 520, at 1.5)
    return bake(240, 520, (g) => {
      shadow(g, 120, 512, 90, 7);
      rr(g, 60, 440, 120, 74, 14); fs(g, ROCK, 6);
      if (v) { tikiFace(g, 120, 160, 190, 290, 1, 6); for (let k = 0; k < 7; k++) { const a = Math.PI * 1.05 + k / 6 * Math.PI * 0.9; (k % 2 ? hibiscus : plumeria)(g, 120 + Math.cos(a) * 100, 230 + Math.sin(a) * 90, 22, k % 2 ? HIB : PLUM, k % 2 ? HIBD : 3.5, k % 2 ? 3.5 : k, k); } }
      else { tikiFace(g, 120, 60, 170, 380, 0, 6); rr(g, 50, 30, 140, 50, 20); fs(g, TEAL, 6); }
      rr(g, 80, 440, 80, 20, 8); fs(g, TIKID, 5);
    }, 1.5);
  }
  const TORCH = { w: 90, h: 560, flame: [45, 72] };
  function torch() {   // a bamboo tiki torch (90 x 560, at 1.5); the flame and its glow are drawn live at TORCH.flame
    return bake(TORCH.w, TORCH.h, (g) => {
      // (prop audit) a thick bamboo pole in two tones with raised node rings, a woven fibre binding, a coconut-shell cup
      shadow(g, 45, 554, 34, 5);
      const pole = () => rr(g, 26, 120, 38, 436, 12);
      pole(); g.fillStyle = BAMB; g.fill();
      g.save(); pole(); g.clip(); g.fillStyle = BAMBD; g.fillRect(52, 100, 20, 470); g.fillStyle = "#f4dc8e"; g.fillRect(31, 100, 6, 470); g.restore();
      pole(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      for (let y = 214; y < 540; y += 82) { rr(g, 22, y - 6, 46, 13, 6); fs(g, BAMBD, 4); g.fillStyle = "#f4dc8e"; g.fillRect(28, y - 3, 10, 4); }
      // the binding: woven fibre, a criss-cross in a darker tone, two tied ends hanging
      rr(g, 20, 116, 50, 44, 10); fs(g, THATCH, 5);
      g.save(); rr(g, 20, 116, 50, 44, 10); g.clip(); g.strokeStyle = THATCHD; g.lineWidth = 4;
      for (let k = -2; k < 5; k++) { g.beginPath(); g.moveTo(20 + k * 14, 116); g.lineTo(48 + k * 14, 160); g.moveTo(48 + k * 14, 116); g.lineTo(20 + k * 14, 160); g.stroke(); } g.restore();
      for (const [x, d] of [[30, -1], [40, 1]]) { g.beginPath(); g.moveTo(x, 158); g.quadraticCurveTo(x + d * 6, 176, x + d * 2, 192); g.strokeStyle = O; g.lineWidth = 9; g.lineCap = "round"; g.stroke(); g.strokeStyle = THATCH; g.lineWidth = 4.5; g.stroke(); }
      // the coconut-shell cup, its fibres hatched, a lip round the rim (the flame is drawn live over it)
      const cup = () => { g.beginPath(); g.moveTo(8, 80); g.quadraticCurveTo(10, 126, 45, 128); g.quadraticCurveTo(80, 126, 82, 80); g.closePath(); };
      cup(); g.fillStyle = "#8a5a32"; g.fill();
      g.save(); cup(); g.clip(); g.fillStyle = "#6f4426"; g.fillRect(52, 70, 40, 70); g.strokeStyle = "#5e3820"; g.lineWidth = 3.5;
      for (const [x, y] of [[18, 92], [30, 104], [44, 96], [58, 108], [68, 92], [36, 116], [54, 120]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 9, y + 4); g.stroke(); } g.restore();
      cup(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      rr(g, 4, 70, 82, 16, 8); fs(g, "#a8703e", 5); g.fillStyle = "#c08a55"; g.fillRect(12, 74, 30, 4);
    }, 1.5);
  }
  // lei garlands over the road (1200 x 560, at 1, three frames): bamboo posts topped with flowers, a green rope sagging
  // between them strung with plumeria and hibiscus, and leis hanging in loops that sway
  function lei(f) {
    return bake(1200, 560, (g) => {
      // (prop audit) thicker posts and cord, bigger plumeria
      for (const x of [40, 1160]) {
        ell(g, x, 554, 30, 5); g.fillStyle = "rgba(60,40,30,.14)"; g.fill();
        rr(g, x - 18, 40, 36, 516, 12); g.fillStyle = BAMB; g.fill(); g.save(); rr(g, x - 18, 40, 36, 516, 12); g.clip(); g.fillStyle = BAMBD; g.fillRect(x + 6, 30, 16, 540); g.restore(); rr(g, x - 18, 40, 36, 516, 12); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
        for (let y = 110; y < 550; y += 80) { rr(g, x - 21, y - 5, 42, 11, 5); fs(g, BAMBD, 3.5); }
        hibiscus(g, x, 46, 28, HIB, HIBD, 4.5, 0.4);
      }
      const sag = [70, 78, 74][f], yAt = (x) => 64 + Math.sin((x - 40) / 1120 * Math.PI) * sag;
      g.beginPath(); for (let x = 40; x <= 1160; x += 20) g.lineTo(x, yAt(x)); g.strokeStyle = O; g.lineWidth = 17; g.lineCap = "round"; g.stroke(); g.strokeStyle = G2; g.lineWidth = 9; g.stroke(); g.lineCap = "butt";
      for (let i = 0; i < 8; i++) {   // hanging lei loops
        const x = 110 + i * 140, y = yAt(x), sw = [0, 10, -8][(f + i) % 3], len = 74 + (i % 3) * 14;
        for (let k = 0; k <= 7; k++) { const u = k / 7, a = Math.PI * u, px = x - 32 + u * 64 + sw * Math.sin(a), py = y + Math.sin(a) * len; plumeria(g, px, py, 17, [PLUM, PLUMP, "#ffe08a"][(i + k) % 3], 3.2, k); }
      }
      for (let i = 0; i < 16; i++) { const x = 75 + i * 70, y = yAt(x); if (i % 2) hibiscus(g, x, y, 24, i % 4 === 1 ? HIB : YEL, i % 4 === 1 ? HIBD : "#f0a020", 3.5, i); else plumeria(g, x, y, 23, PLUM, 3.5, i); }
    }, 1);
  }
  function signBoard(a, b, w, h, deco) {   // a wooden plank sign on bamboo posts, a thatch topper, flowers at the corners
    return padBake(w, h, 24, (g) => {
      shadow(g, w / 2, h - 6, w * 0.42, 6);
      for (const x of [w * 0.22, w * 0.78]) { rr(g, x - 9, h * 0.36, 18, h * 0.64 - 4, 8); fs(g, BAMB, 4); }
      rr(g, 12, 30, w - 24, h * 0.5, 18); fs(g, WOODL, 7);
      g.save(); rr(g, 12, 30, w - 24, h * 0.5, 18); g.clip(); g.strokeStyle = "rgba(140,90,50,.35)"; g.lineWidth = 3; for (let y = 50; y < 30 + h * 0.5; y += 22) { g.beginPath(); g.moveTo(12, y); g.quadraticCurveTo(w / 2, y + 6, w - 12, y - 2); g.stroke(); } g.restore();
      g.beginPath(); g.moveTo(4, 36); for (let x = 4; x < w - 4; x += 26) g.quadraticCurveTo(x + 13, 56 + ((x / 26) % 2) * 8, x + 26, 36); g.lineTo(w - 10, 12); g.lineTo(10, 12); g.closePath(); fs(g, THATCH, 5);
      words(g, a, w / 2, 30 + h * 0.2, w - 70, h * 0.13, O);
      if (b) words(g, b, w / 2, 30 + h * 0.37, w - 80, h * 0.09, WOODD);
      hibiscus(g, 26, 34 + h * 0.48, 20, HIB, HIBD, 3.5, 0.3); plumeria(g, w - 28, 34 + h * 0.48, 18, PLUM, 3.5, 0.5);
      if (deco) deco(g);
    });
  }

  // ---------- the beach ----------
  function rockArt(v) {   // a black lava boulder (420 x 300, at 1.5): lumpy, layered, pores; a fern tuft on one
    return bake(420, 300, (g) => {
      shadow(g, 210, 290, 190, 10);
      lumpPath(g, 210, 286, 380, 250 - v * 40, 7 + v * 5, 10); g.save(); g.clip(); rockTex(g, 10, 30, 400, 270, 9 + v, 0); g.fillStyle = "rgba(255,255,255,.08)"; g.fillRect(0, 0, 160, 300); g.restore();
      lumpPath(g, 210, 286, 380, 250 - v * 40, 7 + v * 5, 10); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      if (v) for (const [x, y, a] of [[150, 110, -2.4], [170, 108, -1.6], [190, 112, -0.9]]) leaf(g, 170, 120, 170 + Math.cos(a) * 50, 120 + Math.sin(a) * 70, 170 + Math.cos(a) * 110, 120 + Math.sin(a) * 60 + 10, 12, G2, G3, 3.5, 7);
      else hibiscus(g, 270, 90, 24, HIBP, "#e86a98", 3.5, 0.2);
    }, 1.5);
  }
  // a wave breaking on the reef (640 x 300, at 1; three frames): a turquoise swell, its lip curling over, foam and spray
  function waveArt(f) {
    return bake(640, 300, (g) => {
      const curl = [0, 1, 2][f], lipX = 230 + curl * 60, lipY = 90 + curl * 26;
      g.beginPath(); g.moveTo(0, 290); g.quadraticCurveTo(120, 240, lipX - 60, lipY + 10); g.quadraticCurveTo(lipX, lipY - 30, lipX + 70, lipY + 10); g.quadraticCurveTo(lipX + 30, lipY + 40, lipX + 10, lipY + 70);
      g.quadraticCurveTo(lipX + 150, 200, 640, 290); g.closePath(); fs(g, SEA, 6);
      g.save(); g.clip(); g.fillStyle = SEAD; g.fillRect(0, 230, 640, 80); g.fillStyle = SEAL; g.beginPath(); g.moveTo(40, 280); g.quadraticCurveTo(140, 220, lipX - 40, lipY + 40); g.lineTo(lipX - 20, lipY + 70); g.quadraticCurveTo(150, 250, 60, 290); g.closePath(); g.fill(); g.restore();
      // the foam on the crest and the spray
      for (let k = 0; k < 7; k++) { circ(g, lipX - 40 + k * 26, lipY + 4 - Math.sin(k * 0.8) * 16, 22 - k * 1.5); fs(g, FOAM, 4); }
      for (let k = 0; k < 9; k++) { circ(g, lipX + 80 + k * 40, 250 + Math.sin(k + f) * 16, 18); fs(g, FOAM, 4); }
      for (const [dx, dy, r] of [[-20, -50, 9], [30, -66, 7], [70, -40, 6], [0, -86, 5]]) { circ(g, lipX + dx, lipY + dy - curl * 6, r); fs(g, FOAM, 3); }
    }, 1);
  }
  // the lighthouse on the lava point (520 x 1600, at 1): a rock outcrop with surf round it, a white tower with three red
  // bands, a gallery, the lamp room (its beam sweeps live from LH.lamp), a red cap
  const LH = { w: 520, h: 1600, lamp: [260, 300] };
  function lighthouse() {
    return bake(LH.w, LH.h, (g) => {
      lumpPath(g, 260, 1590, 510, 330, 41, 12); g.save(); g.clip(); rockTex(g, 0, 1260, 520, 340, 42, 0); g.restore(); lumpPath(g, 260, 1590, 510, 330, 41, 12); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      for (let k = 0; k < 10; k++) { circ(g, 20 + k * 54, 1580 - (k % 3) * 8, 26); fs(g, FOAM, 5); }
      const body = () => { g.beginPath(); g.moveTo(150, 1340); g.lineTo(190, 420); g.lineTo(330, 420); g.lineTo(370, 1340); g.closePath(); };
      body(); g.fillStyle = WHITE; g.fill();
      g.save(); body(); g.clip();
      for (const y of [560, 820, 1080]) { g.fillStyle = RED; g.fillRect(0, y, 520, 120); }
      g.fillStyle = "rgba(90,60,60,.12)"; g.fillRect(290, 400, 200, 1000);
      g.restore(); body(); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
      g.beginPath(); g.moveTo(230, 1340); g.lineTo(230, 1250); g.arc(260, 1250, 30, Math.PI, 0); g.lineTo(290, 1340); g.closePath(); fs(g, TEALD, 6);
      for (const y of [700, 960]) { rr(g, 240, y, 40, 56, 16); fs(g, "#ffe9a0", 5); }
      rr(g, 140, 400, 240, 34, 10); fs(g, "#5a5060", 7);   // the gallery and its rail
      for (let x = 156; x < 380; x += 26) { g.beginPath(); g.moveTo(x, 400); g.lineTo(x, 360); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); }
      g.beginPath(); g.moveTo(140, 360); g.lineTo(380, 360); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      rr(g, 196, 240, 128, 124, 14); fs(g, "#ffe680", 7);
      for (const x of [228, 260, 292]) { g.beginPath(); g.moveTo(x, 244); g.lineTo(x, 360); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); }
      g.beginPath(); g.moveTo(176, 246); g.quadraticCurveTo(260, 120, 344, 246); g.closePath(); fs(g, RED, 8);
      circ(g, 260, 140, 18); fs(g, GOLD, 5);
    }, 1);
  }

  // ---------- the jungle ----------
  function fern() {
    return bake(300, 260, (g) => {
      shadow(g, 150, 252, 120, 7);
      for (const [a, len, c] of [[-2.9, 140, G1], [-0.25, 140, G1], [-2.4, 150, G2], [-0.75, 150, G2], [-1.9, 160, G2], [-1.25, 160, G3], [-1.57, 170, G3]]) {
        const ex = 150 + Math.cos(a) * len, ey = 250 + Math.sin(a) * len * 1.1;
        leaf(g, 150, 250, 150 + Math.cos(a) * len * 0.5, 250 + Math.sin(a) * len * 1.0 - 30, ex, ey + 30, 18, c, c === G3 ? G4 : G3, 4, 9);
      }
    }, 1.5);
  }
  function monstera() {   // two big monstera leaves with their splits and holes, a hibiscus between
    return padBake(340, 320, 30, (g) => {
      // (prop audit) real monstera leaves: heart-shaped, deep side splits running in toward the midrib, a few oval holes
      // (true holes, cut with evenodd), a lit half and a shaded half either side of the midrib, curved stems from a clump
      shadow(g, 170, 312, 140, 8);
      const LEAVES = [[172, 196, 74, 0.08, G1, G2], [118, 222, 78, -0.82, G1, G2], [232, 208, 82, 0.78, G2, G3]];
      for (const [x, y, , rot] of LEAVES) {   // the stems first, curving up from the clump
        const ex = x, ey = y;
        g.beginPath(); g.moveTo(170 + (x - 170) * 0.15, 306); g.quadraticCurveTo(170 + (x - 170) * 0.2, ey + 30, ex, ey); g.strokeStyle = O; g.lineWidth = 13; g.lineCap = "round"; g.stroke(); g.strokeStyle = G2; g.lineWidth = 7; g.stroke();
      }
      g.lineCap = "butt";
      for (const [x, y, r, rot, cD, cL] of LEAVES) {
        g.save(); g.translate(x, y); g.rotate(rot);
        const cy = -r * 0.62;   // the leaf's middle; its notch sits at the stem (0, 0)
        const rad = (f) => r * (0.95 + 0.2 * Math.exp(-Math.pow(f / 0.3, 2))) * (1 - 0.5 * Math.exp(-Math.pow((Math.PI - Math.abs(f)) / 0.28, 2)));
        const pt = (f, k) => [Math.sin(f) * rad(f) * k * 0.86, cy - Math.cos(f) * rad(f) * k];
        const SPL = [0.8, 1.42, 2.06];
        // build the outline with notches: walk round the edge; at each split dip in toward the midrib and back out
        const outline = () => {
          g.beginPath();
          const walk = [];
          for (let k = 0; k <= 60; k++) walk.push(k / 60 * Math.PI);
          let first = true;
          const put = (p) => { if (first) { g.moveTo(p[0], p[1]); first = false; } else g.lineTo(p[0], p[1]); };
          for (const s of [1, -1]) {
            const seq = s > 0 ? walk : walk.slice().reverse();
            for (let k = 0; k < seq.length; k++) {
              const fa = seq[k], f = fa * s;
              put(pt(f, 1));
              const nx = seq[k + 1]; if (nx == null) continue;
              for (const q of SPL) if ((fa - q) * (nx - q) < 0) {   // a split between this step and the next
                const g0 = 0.13, gi = 0.05, depth = 0.4 + 0.05 * Math.sin(q * 3), dirIn = s > 0 ? 1 : -1;
                put(pt((q - dirIn * g0) * s, 1)); put(pt((q - dirIn * gi) * s, depth)); put(pt((q + dirIn * gi) * s, depth)); put(pt((q + dirIn * g0) * s, 1));
              }
            }
          }
          g.closePath();
          for (const [f, k, hr] of [[1.12, 0.3, 0.075], [-1.74, 0.28, 0.07], [-1.12, 0.3, 0.06]]) { const [hx, hy] = pt(f, k); g.moveTo(hx + hr * r, hy); g.ellipse(hx, hy, hr * r, hr * r * 1.45, f > 0 ? 0.6 : -0.6, 0, Math.PI * 2); }
        };
        outline(); g.fillStyle = cD; g.fill("evenodd");
        g.save(); outline(); g.clip("evenodd"); g.fillStyle = cL; g.fillRect(-r * 2, -r * 3, r * 2, r * 4);
        g.strokeStyle = LEAFV; g.lineWidth = 3.5; for (const q of [0.4, 1.1, 1.74, 2.5]) for (const s of [-1, 1]) { const a = pt(q * s, 0.12), b = pt(q * s, 0.8); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
        g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(r * 0.04, cy, 0, cy - r * 0.9); g.strokeStyle = LEAFV; g.lineWidth = 6; g.stroke();
        g.restore();
        outline(); g.strokeStyle = O; g.lineWidth = 5; g.lineJoin = "round"; g.stroke();
        g.restore();
      }
      hibiscus(g, 172, 262, 30, HIB, HIBD, 4, 0.2);
    }, 1.5);
  }
  function hibisBush() {   // a hibiscus bush: a scalloped green crown dotted with flowers
    return padBake(360, 300, 30, (g) => {
      // (prop audit) clumps of pointed hibiscus leaves on two or three woody stems (no circle blobs), flowers on top
      shadow(g, 180, 292, 160, 8);
      for (const [x0, x1, y1] of [[160, 110, 210], [180, 180, 150], [200, 250, 205]]) { g.beginPath(); g.moveTo(x0, 296); g.quadraticCurveTo(x0, 250, x1, y1); g.strokeStyle = O; g.lineWidth = 16; g.lineCap = "round"; g.stroke(); g.strokeStyle = "#9a6a48"; g.lineWidth = 9; g.stroke(); }
      g.lineCap = "butt";
      leafClump(g, 110, 206, 92, [G1, G2, G3, G4], 5, 11, Math.PI * 0.72);
      leafClump(g, 252, 200, 96, [G1, G2, G3, G4], 5, 12, Math.PI * 0.72);
      leafClump(g, 180, 138, 92, [G1, G2, G3, G4], 5, 13, Math.PI * 0.7);
      for (const [x, y, r, c, d] of [[86, 170, 28, HIB, HIBD], [182, 96, 30, HIBP, "#e86a98"], [274, 158, 28, HIB, HIBD], [204, 208, 26, YEL, "#f0a020"], [128, 236, 22, HIBP, "#e86a98"]]) hibiscus(g, x, y, r, c, d, 4, x * 0.01);
    }, 1.5);
  }
  // Mr. Picky round 1: tropical grass tufts (long arching blades in three greens, a few seed heads) and low flower
  // patches (a leafy mound full of hibiscus and plumeria), scattered through the village and the grove
  function grassTuft(v) {
    return bake(340, 220, (g) => {
      shadow(g, 170, 212, 130, 6);
      seed = 61 + v;
      const blades = []; for (let k = 0; k < 15; k++) { const u = k / 14 - 0.5; blades.push([170 + u * 150 + (rnd() - 0.5) * 16, u * 1.0 + (rnd() - 0.5) * 0.3, 110 + rnd() * 80 - Math.abs(u) * 60, k % 3]); }
      blades.sort((a, b) => a[2] - b[2]);
      for (const [x, lean, h, c] of blades) {
        const tx = x + lean * h * 0.45, ty = 212 - h, cx = x + lean * h * 0.15, cy = 212 - h * 0.7;
        g.beginPath(); g.moveTo(x - 9, 212); g.quadraticCurveTo(cx - 6, cy, tx, ty); g.quadraticCurveTo(cx + 6, cy, x + 9, 212); g.closePath();
        g.fillStyle = [G1, G2, G3][c]; g.fill(); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
        g.beginPath(); g.moveTo(x, 210); g.quadraticCurveTo(cx, cy, tx, ty); g.strokeStyle = c === 2 ? G4 : "rgba(255,255,255,.25)"; g.lineWidth = 2.5; g.stroke();
      }
      if (v) for (const [x, y] of [[120, 40], [225, 30]]) { g.beginPath(); g.moveTo(x + 8, 200); g.quadraticCurveTo(x, 120, x, y + 30); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); g.strokeStyle = "#d9c27a"; g.lineWidth = 2.5; g.stroke(); ell(g, x, y + 16, 9, 22); fs(g, "#e8cf86", 3.5); }
    }, 1.5);
  }
  function flowerPatch() {
    return bake(420, 220, (g) => {
      // (prop audit) a low mound of pointed-leaf clumps (no circle blobs), short leaves at its foot
      shadow(g, 210, 212, 190, 7);
      for (const [x, y, r, sd] of [[92, 172, 58, 21], [302, 166, 60, 22], [196, 150, 66, 23], [364, 186, 40, 24], [44, 190, 36, 25], [146, 192, 42, 26], [252, 194, 44, 27]]) leafClump(g, x, y, r, [G1, G2, G3, G4], 4, sd, Math.PI * 0.62);
      for (let x = 30; x <= 390; x += 30) pleaf(g, x, 214, x + (x < 210 ? -16 : 16), 186, 9, 0, G1, G2, 3.5, false);
      for (const [x, y, r, c, d] of [[80, 150, 20, HIB, HIBD], [180, 118, 22, YEL, "#f0a020"], [290, 140, 20, HIBP, "#e86a98"], [360, 170, 16, HIB, HIBD], [230, 172, 16, HIB, HIBD]]) hibiscus(g, x, y, r, c, d, 3.5, x * 0.02);
      for (const [x, y] of [[130, 168], [250, 128], [330, 190], [60, 190], [200, 192]]) plumeria(g, x, y, 14, x % 3 ? PLUM : PLUMP, 3, x * 0.03);
    }, 1.5);
  }
  function plumTree() {   // a plumeria tree (520 x 680, at 1.5): twisty grey branches, leaf rosettes, flower clusters
    return padBake(520, 680, 34, (g) => {
      shadow(g, 260, 670, 140, 9);
      const br = (x0, y0, x1, y1, w) => { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + (y1 - y0) * 0.15, (y0 + y1) / 2, x1, y1); g.strokeStyle = O; g.lineWidth = w + 10; g.stroke(); g.strokeStyle = "#a99a90"; g.lineWidth = w; g.stroke(); };
      br(260, 670, 250, 440, 38); br(250, 450, 130, 260, 24); br(250, 450, 390, 250, 24); br(250, 440, 260, 200, 22); br(135, 270, 70, 170, 14); br(385, 260, 450, 160, 14);
      const tips = [[70, 170], [130, 250], [260, 190], [390, 240], [450, 160], [200, 210], [330, 200]];
      for (const [x, y] of tips) {
        for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.55; leaf(g, x, y, x + Math.cos(a) * 40, y + Math.sin(a) * 50, x + Math.cos(a) * 90, y + Math.sin(a) * 80, 16, k % 2 ? G1 : G2, G3, 3.5, 3); }
        for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; plumeria(g, x + Math.cos(a) * 22, y - 10 + Math.sin(a) * 16, 17, (x + k) % 3 ? PLUM : PLUMP, 3, a); }
      }
    }, 1.5);
  }
  function jungleTree(v) {   // a tall jungle tree (600 x 900, at 1.2): buttress roots, a grooved trunk, a scalloped crown, vines
    return padBake(600, 900, 50, (g) => {
      shadow(g, 300, 890, 200, 12);
      const tr = () => { g.beginPath(); g.moveTo(200, 890); g.quadraticCurveTo(260, 800, 262, 560); g.lineTo(262, 360); g.lineTo(338, 360); g.lineTo(338, 560); g.quadraticCurveTo(340, 800, 400, 890); g.closePath(); };
      tr(); g.fillStyle = "#9a6a48"; g.fill(); g.save(); tr(); g.clip(); g.strokeStyle = "#7a4e34"; g.lineWidth = 6; for (let x = 200; x < 410; x += 22) { g.beginPath(); g.moveTo(x, 900); g.quadraticCurveTo(x + 14, 600, x - 4, 350); g.stroke(); } g.fillStyle = "rgba(60,30,20,.18)"; g.fillRect(312, 340, 100, 560); g.restore(); tr(); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      // (prop audit) the crown is clumps of drooping pointed leaves, back clumps in shade, front and top ones lit; boughs
      // run out to them; vines hang from the lower clumps; yellow flowers dotted in
      for (const [x1, y1] of v ? [[150, 300], [450, 290], [300, 200]] : [[180, 260], [420, 250], [300, 160]]) { g.beginPath(); g.moveTo(300, 420); g.quadraticCurveTo((300 + x1) / 2, 360, x1, y1); g.strokeStyle = O; g.lineWidth = 30; g.lineCap = "round"; g.stroke(); g.strokeStyle = "#9a6a48"; g.lineWidth = 20; g.stroke(); }
      g.lineCap = "butt";
      const SH = [G1, G1, G2, G3], MD = [G1, G2, G3, G4];
      const cl = v ? [[150, 300, 140, SH, 31], [450, 290, 140, SH, 32], [300, 190, 166, MD, 33], [236, 362, 108, MD, 34], [384, 360, 108, MD, 35]] : [[180, 260, 148, SH, 41], [420, 250, 148, SH, 42], [300, 150, 156, MD, 43], [300, 346, 116, MD, 44]];
      for (const [x, y, r, pal, sd] of cl) leafClump(g, x, y, r, pal, 7, sd + v, Math.PI * 0.8, Math.round(r / 11));
      for (const x of v ? [170, 440] : [210, 390]) { g.beginPath(); g.moveTo(x, 360); g.quadraticCurveTo(x + 20, 480, x - 6, 620); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.strokeStyle = "#5fae5a"; g.lineWidth = 5; g.stroke(); for (let y = 400; y < 620; y += 46) pleaf(g, x + 6, y, x + 30, y + 8, 7, 0.1, G2, G3, 3, false); }
      for (const [x, y] of v ? [[220, 200], [400, 250], [300, 120], [150, 290]] : [[240, 180], [360, 140], [420, 280], [190, 300]]) hibiscus(g, x, y, 20, YEL, "#f0a020", 3.5, x);
    }, 1.2);
  }
  // THE WATERFALL into the jungle pool (1600 x 1300, at 1): mossy black-rock cliffs topped with jungle, the water falling
  // from a notch, a turquoise pool with foam, a rainbow in the spray, ferns and hibiscus round the pool
  // (live: light streaks running down, mist puffs at the foot)
  const WF = { w: 1600, h: 1300, x0: 680, x1: 920, top: 300, foot: 1080 };
  function waterfall() {
    return bake(WF.w, WF.h, (g) => {
      for (const [x, y, w, h, sd] of [[60, 380, 640, 860, 3], [900, 330, 640, 900, 4], [240, 240, 470, 300, 5], [890, 220, 420, 260, 6]]) {
        rr(g, x, y, w, h, 40); g.save(); rr(g, x, y, w, h, 40); g.clip(); rockTex(g, x, y, w, h, sd, 0);
        for (let k = 0; k < 6; k++) { ell(g, x + 60 + k * w / 6, y + 40 + (k % 2) * h * 0.4, 50, 22); g.fillStyle = "#4f9a5a"; g.fill(); }   // moss
        g.restore(); rr(g, x, y, w, h, 40); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
      }
      // (prop audit) the cliff tops: palms and fern fans, no circle blobs
      for (const [x, y, hgt, lean] of [[200, 392, 250, -40], [440, 252, 230, 30], [1080, 232, 240, -30], [1330, 342, 250, 40], [1500, 342, 180, -20]]) smallPalm(g, x, y, hgt, lean, 26, 7);
      for (const [x, y, s] of [[110, 392, 0.9], [330, 252, 0.9], [590, 254, 1], [990, 232, 1], [1220, 232, 0.9], [1430, 342, 1]]) {
        for (const [a, c1, c2] of [[-2.85, G1, G2], [-0.3, G1, G2], [-2.35, G2, G3], [-0.8, G2, G3], [-1.9, G2, G4], [-1.25, G3, G4], [-1.57, G3, G4]]) {
          const len = 150 * s; leaf(g, x, y + 6, x + Math.cos(a) * len * 0.5, y + Math.sin(a) * len - 20 * s, x + Math.cos(a) * len, y + Math.sin(a) * len * 0.75 + 30 * s, 24 * s, c1, c2, 6, 9);
        }
      }
      // the water: a wide sheet from the notch, widening as it falls
      const sheet = () => { g.beginPath(); g.moveTo(WF.x0, WF.top); g.quadraticCurveTo(WF.x0 - 20, 700, WF.x0 - 60, WF.foot); g.lineTo(WF.x1 + 60, WF.foot); g.quadraticCurveTo(WF.x1 + 20, 700, WF.x1, WF.top); g.closePath(); };
      sheet(); fs(g, "#8fe3f0", 9);
      g.save(); sheet(); g.clip(); for (let k = 0; k < 7; k++) { const x = WF.x0 + 20 + k * 34; g.beginPath(); g.moveTo(x, WF.top); g.quadraticCurveTo(x - 10 - k * 3, 700, x - 40 + k * 12, WF.foot); g.strokeStyle = k % 2 ? "#c9f4fa" : "#5fd0e4"; g.lineWidth = k % 2 ? 12 : 18; g.stroke(); } g.restore();
      g.beginPath(); g.moveTo(WF.x0 - 14, WF.top); g.quadraticCurveTo(800, WF.top - 40, WF.x1 + 14, WF.top); g.lineTo(WF.x1 + 14, WF.top + 30); g.quadraticCurveTo(800, WF.top + 10, WF.x0 - 14, WF.top + 30); g.closePath(); fs(g, "#c9f4fa", 6);
      // the pool, its foam ring
      ell(g, 800, 1170, 640, 110); fs(g, SEA, 9); ell(g, 800, 1150, 520, 64); g.fillStyle = SEAL; g.fill();
      for (let k = 0; k < 11; k++) { circ(g, 560 + k * 48, 1090 + (k % 2) * 14, 30 + (k % 3) * 6); fs(g, FOAM, 5); }
      // the rainbow in the spray
      g.save(); g.globalAlpha = 0.55; ["#ff6f7a", "#ffb04a", "#ffe66a", "#7fe08a", "#6fb8ff", "#b48cff"].forEach((c, k) => { g.beginPath(); g.arc(800, 1150, 420 - k * 18, Math.PI * 1.1, Math.PI * 1.9); g.strokeStyle = c; g.lineWidth = 18; g.stroke(); }); g.restore();
      // ferns and flowers round the pool
      for (const [x, y, c] of [[200, 1230, G1], [1400, 1230, G1], [330, 1270, G2], [1270, 1270, G2]]) for (let k = 0; k < 5; k++) { const a = -Math.PI * (0.15 + k * 0.17); leaf(g, x, y, x + Math.cos(a) * 80, y + Math.sin(a) * 110, x + Math.cos(a) * 180, y + Math.sin(a) * 120 + 30, 26, c, G3, 6, 9); }
      for (const [x, y] of [[260, 1170], [1340, 1160], [420, 1230], [1180, 1240]]) hibiscus(g, x, y, 34, x % 3 ? HIB : HIBP, HIBD, 5, x);
    }, 1);
  }

  // ---------- THE TIKI GATE at the volcano's foot (1800 x 1500, at 1; 3.5 world a px) ----------
  // two great carved tiki totems either side of the road, a carved crossbeam with "Aloha!", a thatch roof along it,
  // garlands hanging, torch bowls on top of the totems (flames live at TG.flames)
  const TG = { w: 1960, h: 1500, ox: 80, flames: [[200, 210], [1760, 210]] };   // (round 2: 80 px spare each side, the totems' curls were cut off)
  function tikiGate() {
    return bake(TG.w, TG.h, (g) => {
      g.translate(TG.ox, 0);
      for (const s of [-1, 1]) {
        const cx = 900 + s * 780;
        ell(g, cx, 1490, 170, 12); g.fillStyle = "rgba(60,40,30,.18)"; g.fill();
        g.save(); lumpPath(g, cx, 1495, 330, 150, 60 + s, 8); g.clip(); rockTex(g, cx - 170, 1340, 340, 160, 61 + s, 0); g.restore(); lumpPath(g, cx, 1495, 330, 150, 60 + s, 8); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
        tikiFace(g, cx, 1000, 250, 380, s < 0 ? 0 : 1, 8); tikiFace(g, cx, 640, 250, 360, 2, 8); tikiFace(g, cx, 300, 240, 340, s < 0 ? 1 : 0, 8);
        for (const t of [-1, 1]) { g.beginPath(); g.moveTo(cx + t * 120, 1100); g.quadraticCurveTo(cx + t * 185, 1040, cx + t * 178, 920); g.quadraticCurveTo(cx + t * 150, 1000, cx + t * 120, 1000); g.closePath(); fs(g, t < 0 ? TEAL : CORAL, 7); }
        const fx = TG.flames[s < 0 ? 0 : 1][0] - TG.ox, fy = TG.flames[s < 0 ? 0 : 1][1];
        g.beginPath(); g.moveTo(fx - 70, fy + 10); g.lineTo(fx + 70, fy + 10); g.lineTo(fx + 44, fy + 90); g.lineTo(fx - 44, fy + 90); g.closePath(); fs(g, BAMBD, 7);
        g.strokeStyle = THATCH; g.lineWidth = 5; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(fx - 60 + k * 9, fy + 28 + k * 22); g.lineTo(fx + 60 - k * 9, fy + 28 + k * 22); g.stroke(); }
      }
      // the crossbeam: carved, with a thatched roof along it and the Aloha sign
      thatchRoof(g, 60, 1740, 330, 470, 900, THATCH, THATCHD, "rgba(150,100,40,.5)", 8);
      rr(g, 120, 460, 1560, 110, 20); fs(g, TIKI, 8);
      g.save(); rr(g, 120, 460, 1560, 110, 20); g.clip(); for (let x = 140; x < 1680; x += 60) { g.beginPath(); g.moveTo(x, 470); g.lineTo(x + 30, 515); g.lineTo(x, 560); g.strokeStyle = TIKID; g.lineWidth = 6; g.stroke(); } g.restore();
      rr(g, 600, 430, 600, 170, 40); fs(g, CREAM, 8); words(g, "Aloha!", 900, 500, 520, 110, CORAL); words(g, "Volcano this way", 900, 572, 480, 36, TEALD);
      for (let k = 0; k < 10; k++) (k % 2 ? hibiscus : plumeria)(g, 640 + k * 58, 600, 24, k % 2 ? HIB : PLUM, k % 2 ? HIBD : 4, k % 2 ? 4 : k, k);
      // garlands hanging off the beam, either side of the sign
      for (const [x0, x1] of [[200, 560], [1240, 1600]]) {
        const yAt = (x) => 580 + Math.sin((x - x0) / (x1 - x0) * Math.PI) * 90;
        g.beginPath(); for (let x = x0; x <= x1; x += 16) g.lineTo(x, yAt(x)); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = G2; g.lineWidth = 4; g.stroke();
        for (let x = x0 + 20, k = 0; x < x1; x += 46, k++) (k % 2 ? hibiscus : plumeria)(g, x, yAt(x), 20, k % 2 ? HIBP : PLUM, k % 2 ? "#e86a98" : 3.5, k % 2 ? 3.5 : k, k);
      }
    }, 1);
  }

  // ---------- the volcano's flank (the spiral) ----------
  function flankPanel(v) {   // 640 x 620 (at 1.2) for 2300 world: the flank's black rock in a heap of rounded boulders
    // (strata, pores, a glowing seam), ferns and a hibiscus tucked between them; they overlap so the flank reads as one
    return bake(640, 620, (g) => {
      const blobs = v ? [[150, 600, 300, 430, 3], [430, 600, 330, 520, 4], [300, 600, 260, 300, 5]] : [[180, 600, 340, 520, 6], [470, 600, 280, 400, 7], [330, 600, 240, 260, 8]];
      for (const [cx, base, w, h, sd] of blobs) {
        lumpPath(g, cx, base, w, h, 140 + sd + v * 9, 10); g.save(); g.clip(); rockTex(g, cx - w / 2 - 10, base - h - 10, w + 20, h + 20, 150 + sd, 0);
        g.fillStyle = "rgba(255,255,255,.07)"; g.fillRect(cx - w / 2, base - h, w * 0.35, h); g.fillStyle = "rgba(20,10,20,.16)"; g.fillRect(cx + w * 0.2, base - h, w * 0.4, h);
        seed = 300 + sd + v * 7; veins(g, cx - w / 2, base - h, w, h, sd % 3 === 2 ? 1 : 2, 9, 0.75); g.restore();
        lumpPath(g, cx, base, w, h, 140 + sd + v * 9, 10); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      }
      for (const [x, y] of v ? [[300, 330], [560, 470], [80, 520]] : [[330, 370], [90, 450], [590, 540]]) for (let k = 0; k < 4; k++) { const a = -Math.PI * (0.2 + k * 0.2); leaf(g, x, y, x + Math.cos(a) * 30, y + Math.sin(a) * 50, x + Math.cos(a) * 80, y + Math.sin(a) * 50 + 14, 12, G2, G3, 3.5, 6); }
      hibiscus(g, v ? 290 : 340, v ? 320 : 360, 22, v ? HIB : YEL, v ? HIBD : "#f0a020", 3.5, v);
      for (let x = 40; x <= 600; x += 50) { ell(g, x, 606, 32, 14); g.fillStyle = "#3f8a52"; g.fill(); }   // moss along the road edge
    }, 1.2);
  }
  function bambooRail() {   // the spiral's outside rail: two bamboo poles lashed to posts, low, so the view stays open
    return bake(360, 220, (g) => {
      for (const y of [92, 146]) { rr(g, 8, y - 10, 344, 20, 10); fs(g, BAMB, 5); for (let x = 80; x < 352; x += 90) { g.beginPath(); g.moveTo(x, y - 10); g.lineTo(x, y + 10); g.strokeStyle = BAMBD; g.lineWidth = 4; g.stroke(); } }
      for (const x of [24, 336]) { rr(g, x - 13, 64, 26, 152, 10); fs(g, BAMBD, 5); for (const y of [92, 146]) { g.beginPath(); g.moveTo(x - 14, y - 12); g.lineTo(x + 14, y + 12); g.moveTo(x + 14, y - 12); g.lineTo(x - 14, y + 12); g.strokeStyle = "#8f5a36"; g.lineWidth = 4; g.stroke(); } }
    });
  }
  function lavaRock(v) {   // a lava-field rock (460 x 340, at 1.5) with glowing cracks; the glow pulses live (LR.glow)
    return bake(460, 340, (g) => {
      shadow(g, 230, 330, 210, 10);
      lumpPath(g, 230, 328, 420, 290 - v * 50, 81 + v * 3, 11); g.save(); g.clip(); rockTex(g, 10, 30, 440, 310, 82 + v, 1); seed = 90 + v; veins(g, 30, 60 + v * 50, 400, 270 - v * 50, 2, 10, 0.85); g.restore();
      lumpPath(g, 230, 328, 420, 290 - v * 50, 81 + v * 3, 11); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
    }, 1.5);
  }
  function vent() {   // a steam vent: a cracked mound with a glowing slit (steam drawn live from its top)
    return bake(300, 170, (g) => {
      // (prop audit) two tones of rock (a lit left, a shaded right), cracks glowing orange down its sides, a sulphur-yellow
      // crust round the mouth, a few pebbles at its foot
      shadow(g, 150, 162, 136, 7);
      lumpPath(g, 150, 160, 270, 110, 91, 8); g.save(); g.clip(); rockTex(g, 10, 40, 280, 130, 92, 0);
      g.fillStyle = "rgba(255,255,255,.08)"; g.fillRect(0, 0, 110, 170); g.fillStyle = "rgba(20,10,20,.2)"; g.fillRect(190, 0, 120, 170);
      for (const pts of [[[128, 74], [116, 96], [122, 116], [104, 140], [98, 162]], [[176, 76], [190, 100], [184, 122], [206, 146]], [[150, 80], [154, 104]]]) {
        const line = (col, w) => { g.beginPath(); pts.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round"; g.stroke(); };
        line(LAVAC, 10); line(LAVA, 6); line(LAVAL, 2.5);
      }
      g.restore(); lumpPath(g, 150, 160, 270, 110, 91, 8); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      ell(g, 150, 66, 64, 20); fs(g, "#e6cf52", 5);   // the sulphur crust
      for (const [x, y] of [[100, 66], [118, 76], [184, 76], [200, 64], [132, 54], [170, 53]]) { circ(g, x, y, 4); g.fillStyle = "#c9ad34"; g.fill(); }
      ell(g, 150, 66, 44, 12); fs(g, "#2a2028", 5); ell(g, 150, 68, 28, 5); g.fillStyle = LAVA; g.fill(); ell(g, 146, 68, 12, 2.5); g.fillStyle = LAVAL; g.fill();
      for (const [x, y, r] of [[34, 160, 9], [52, 164, 6], [258, 160, 10], [276, 164, 6]]) { g.beginPath(); g.ellipse(x, y - r * 0.4, r * 1.2, r, 0, Math.PI, 0); g.closePath(); fs(g, ROCKL, 3.5); }
    }, 1.5);
  }

  // ---------- the bridge ----------
  // a bridge tower (760 x 1250, at 1, for 4940 world): two carved lava-stone pillars (tiki faces), wooden crossbeams with
  // the bridge's name, torch bowls on top (flames live at VT.flames); the rope cables rest on saddles at x 104 and 656, y 296
  const VT = { flames: [[104, 236], [656, 236]] };
  function vtower() {
    return bake(760, 1250, (g) => {
      for (const [y0, h] of [[430, 90], [780, 70]]) {
        rr(g, 104, y0, 552, h, 16); fs(g, WOOD, 7); g.fillStyle = WOODL; g.fillRect(118, y0 + 8, 524, 12);
        for (let x = 140; x < 640; x += 64) { g.beginPath(); g.moveTo(x, y0 + 30); g.lineTo(x + 32, y0 + h - 10); g.lineTo(x + 64, y0 + 30); g.strokeStyle = WOODD; g.lineWidth = 5; g.stroke(); }
      }
      rr(g, 220, 420, 320, 110, 30); fs(g, CREAM, 7); words(g, "Lava Bridge", 380, 476, 280, 52, CORAL);
      for (const x of [104, 656]) {
        // (prop audit) thicker posts, the calm faces
        rr(g, x - 68, 280, 136, 970, 30); g.save(); rr(g, x - 68, 280, 136, 970, 30); g.clip(); rockTex(g, x - 76, 270, 152, 990, 100 + x, 1); g.fillStyle = "rgba(20,10,20,.18)"; g.fillRect(x + 30, 270, 60, 990); g.restore(); rr(g, x - 68, 280, 136, 970, 30); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
        tikiFace(g, x, 580, 118, 180, x < 300 ? 0 : 1, 5); tikiFace(g, x, 880, 118, 180, 2, 5);
        rr(g, x - 78, 280, 156, 36, 12); fs(g, GOLD, 6); g.fillStyle = "#ffe08a"; g.fillRect(x - 66, 286, 60, 6);
        g.beginPath(); g.moveTo(x - 66, 244); g.lineTo(x + 66, 244); g.lineTo(x + 44, 290); g.lineTo(x - 44, 290); g.closePath(); fs(g, BAMBD, 6);
      }
    }, 1);
  }
  function vanchor() {   // a lava-stone bollard with the rope tied round it
    return bake(200, 190, (g) => {
      // (prop audit) a squared basalt bollard: a lit face and a shaded side, a carved cap, the rope wrapped round three
      // times and knotted, a frayed end hanging; a fern and a plumeria at its foot
      shadow(g, 100, 184, 84, 6);
      rr(g, 62, 54, 76, 132, 10); g.fillStyle = ROCK; g.fill();
      g.save(); rr(g, 62, 54, 76, 132, 10); g.clip(); g.fillStyle = ROCKL; g.fillRect(62, 50, 16, 140); g.fillStyle = ROCKD; g.fillRect(114, 50, 30, 140);
      for (const [x, y] of [[90, 150], [104, 166], [82, 172]]) { circ(g, x, y, 3); g.fillStyle = "rgba(25,18,30,.5)"; g.fill(); } g.restore();
      rr(g, 62, 54, 76, 132, 10); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      // the cap: a wider block, a lit top, a carved groove
      const capP = () => { g.beginPath(); g.moveTo(50, 62); g.lineTo(50, 42); g.quadraticCurveTo(100, 6, 150, 42); g.lineTo(150, 62); g.closePath(); };
      capP(); g.fillStyle = ROCKL; g.fill();
      g.save(); capP(); g.clip(); g.fillStyle = "#7a6f82"; g.fillRect(118, 0, 40, 70); g.fillStyle = ROCKE; g.beginPath(); g.moveTo(60, 40); g.quadraticCurveTo(84, 22, 104, 22); g.lineTo(104, 30); g.quadraticCurveTo(86, 30, 64, 44); g.closePath(); g.fill();
      g.fillStyle = ROCKD; g.fillRect(44, 48, 112, 5); g.restore();
      capP(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      // the rope: three wraps, a twist on each, then a knot at the front with two ends
      for (let k = 2; k >= 0; k--) {
        const y = 80 + k * 20;
        g.beginPath(); g.ellipse(100, y, 50, 9, 0, 0, Math.PI); g.strokeStyle = O; g.lineWidth = 15; g.lineCap = "round"; g.stroke(); g.strokeStyle = ROPE; g.lineWidth = 9; g.stroke();
        g.strokeStyle = "#b88a4e"; g.lineWidth = 3; for (let j = 0; j < 6; j++) { const a = Math.PI * (0.12 + j * 0.15), px = 100 + Math.cos(a) * 50, py = y + Math.sin(a) * 9; g.beginPath(); g.moveTo(px - 3, py - 4); g.lineTo(px + 3, py + 4); g.stroke(); }
      }
      circ(g, 104, 112, 12); fs(g, ROPE, 5); g.strokeStyle = "#b88a4e"; g.lineWidth = 3; g.beginPath(); g.arc(104, 112, 6, 0.5, 2.6); g.stroke();
      for (const [ex, ey, d] of [[98, 150, -1], [116, 146, 1]]) {
        g.beginPath(); g.moveTo(104 + d * 4, 120); g.quadraticCurveTo(104 + d * 12, 134, ex, ey); g.strokeStyle = O; g.lineWidth = 13; g.stroke(); g.strokeStyle = ROPE; g.lineWidth = 7; g.stroke();
        for (const s of [-1, 0, 1]) { g.beginPath(); g.moveTo(ex + s * 3, ey); g.lineTo(ex + s * 6, ey + 10); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); }
      }
      g.lineCap = "butt";
      // a little fern at the foot, a plumeria
      for (const a of [-2.7, -2.2, -1.75]) leaf(g, 58, 186, 58 + Math.cos(a) * 22, 186 + Math.sin(a) * 34, 58 + Math.cos(a) * 52, 186 + Math.sin(a) * 34 + 10, 9, G2, G3, 3, 6);
      plumeria(g, 148, 174, 15, PLUM, 3, 0.4);
    });
  }
  // a lava fall off the caldera's wall (1200 x 1300, at 1): jagged basalt blocks, the lava pouring from a notch into a
  // glowing pool (live: bright lumps running down, a pulsing glow, sparks at its foot; LF.x0..x1 the falling sheet)
  const LF = { w: 1200, h: 1300, x0: 500, x1: 700, top: 200, foot: 1262 };
  function lavaFall() {
    return bake(LF.w, LF.h, (g) => {
      // (Mr. Picky round 1) columnar basalt, not boxes: tall six-sided columns with lit, mid and shaded faces, hex caps,
      // joint cracks across them, lava glowing in the seams between; a lower row of stubby columns in front
      seed = 123;
      const seams = [];
      const mass = (x0, x1, lo, hi, notch, front) => {
        for (let x = x0; x < x1 - 40;) {
          const w = Math.min(x1 - x, (front ? 100 : 74) + rnd() * 50), mid = x + w / 2, near = Math.abs(mid - notch) < 130;
          const top = front ? lo + rnd() * (hi - lo) : near ? 120 + rnd() * 60 : lo + rnd() * (hi - lo), ch = w * 0.32;
          const face = (a0, a1, col) => { g.beginPath(); g.moveTo(x + w * a0, top + ch * (a0 < 0.3 ? 0.5 + a0 : 1)); g.lineTo(x + w * a1, top + ch * (a1 > 0.7 ? 1.5 - a1 : 1)); g.lineTo(x + w * a1, LF.h + 10); g.lineTo(x + w * a0, LF.h + 10); g.closePath(); g.fillStyle = col; g.fill(); };
          face(0, 0.25, ROCKL); face(0.25, 0.75, ROCK); face(0.75, 1, ROCKD);
          g.save(); g.beginPath(); g.rect(x, top, w, LF.h); g.clip();
          for (let y = top + ch + 90 + rnd() * 120; y < LF.h; y += 130 + rnd() * 120) { const t0 = (rnd() - 0.5) * 18; g.beginPath(); g.moveTo(x, y + t0); g.lineTo(x + w, y - t0); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); g.beginPath(); g.moveTo(x + 4, y + t0 + 6); g.lineTo(x + w - 4, y - t0 + 6); g.strokeStyle = "rgba(160,145,170,.45)"; g.lineWidth = 3; g.stroke(); }
          for (let k = 0; k < 6; k++) { circ(g, x + rnd() * w, top + ch + rnd() * (LF.h - top), 2 + rnd() * 4); g.fillStyle = "rgba(25,18,30,.45)"; g.fill(); }
          g.restore();
          const cap = [[x, top + ch * 0.5], [x + w * 0.25, top], [x + w * 0.75, top], [x + w, top + ch * 0.5], [x + w * 0.75, top + ch], [x + w * 0.25, top + ch]];
          g.beginPath(); cap.forEach(([px, py], n) => (n ? g.lineTo(px, py) : g.moveTo(px, py))); g.closePath(); g.fillStyle = ROCKE; g.fill(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
          g.beginPath(); g.moveTo(x + w * 0.25, top + ch); g.lineTo(x + w * 0.25, top + ch + 40); g.moveTo(x + w * 0.75, top + ch); g.lineTo(x + w * 0.75, top + ch + 40); g.strokeStyle = "rgba(30,20,35,.5)"; g.lineWidth = 3; g.stroke();
          g.beginPath(); g.moveTo(x, top + ch * 0.5); g.lineTo(x, LF.h + 10); g.moveTo(x + w, top + ch * 0.5); g.lineTo(x + w, LF.h + 10); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
          if (rnd() < 0.45) { const y0 = top + ch + 30 + rnd() * 120; seams.push([x + w, y0, Math.min(160 + rnd() * 300, (front ? 1150 : 800) - y0)]); }
          x += w;
        }
      };
      mass(30, 520, 170, 380, 520, false); mass(680, 1170, 150, 360, 680, false);
      mass(40, 470, 840, 980, -999, true); mass(730, 1160, 820, 960, -999, true);
      for (const [x, y, len] of seams) { g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3, y + len); g.strokeStyle = "rgba(255,120,40,.35)"; g.lineWidth = 16; g.stroke(); g.strokeStyle = LAVA; g.lineWidth = 6; g.stroke(); g.strokeStyle = LAVAL; g.lineWidth = 2; g.stroke(); }
      const sheet = () => { g.beginPath(); g.moveTo(LF.x0, LF.top); g.quadraticCurveTo(LF.x0 - 20, 700, LF.x0 - 50, LF.foot); g.lineTo(LF.x1 + 50, LF.foot); g.quadraticCurveTo(LF.x1 + 20, 700, LF.x1, LF.top); g.closePath(); };
      sheet(); fs(g, LAVA, 9);
      g.save(); sheet(); g.clip(); for (let k = 0; k < 6; k++) { const x = LF.x0 + 18 + k * 34; g.beginPath(); g.moveTo(x, LF.top); g.quadraticCurveTo(x - 10, 700, x - 30 + k * 10, LF.foot); g.strokeStyle = k % 2 ? LAVAL : LAVAD; g.lineWidth = k % 2 ? 12 : 18; g.stroke(); } g.restore();
      // (Jaime round 2: the old pool here, an outlined disc, read as floating over the lava lake) the fall pours straight
      // into the lake: the lake laps along the foot of the columns, a low glowing splash, ripples spreading, a few drops
      rr(g, 40, LF.h - 34, LF.w - 80, 40, 16); g.fillStyle = LAVA; g.fill();
      g.beginPath(); g.moveTo(56, LF.h - 34); for (let x = 80; x <= LF.w - 80; x += 40) g.lineTo(x, LF.h - 34 - (x / 40 % 2 ? 6 : 0)); g.strokeStyle = LAVAL; g.lineWidth = 5; g.stroke();
      ell(g, 600, LF.h - 26, 300, 30); g.fillStyle = LAVAL; g.fill(); ell(g, 600, LF.h - 30, 170, 16); g.fillStyle = "#fff0b0"; g.fill();
      for (const [rx, ry] of [[400, 40], [520, 52]]) { g.beginPath(); g.ellipse(600, LF.h - 18, rx, ry, 0, Math.PI * 1.04, Math.PI * 1.96); g.strokeStyle = "rgba(255,226,120,.8)"; g.lineWidth = 6; g.stroke(); }
      for (let k = 0; k < 9; k++) { circ(g, 470 + k * 32 + (k % 2) * 9, LF.h - 70 - (k % 3) * 30 - (k % 2) * 18, 7 + (k % 3) * 3); g.fillStyle = k % 2 ? LAVAL : LAVA; g.fill(); }
    }, 1);
  }
  function lavaCone() {   // a little cinder cone on the lava field, lava pouring down its front into a pool (900 x 700, at 1)
    return bake(900, 700, (g) => {
      shadow(g, 450, 690, 420, 14);
      const cone = () => { g.beginPath(); g.moveTo(40, 680); g.quadraticCurveTo(250, 420, 360, 160); g.lineTo(540, 160); g.quadraticCurveTo(650, 420, 860, 680); g.closePath(); };
      cone(); g.save(); g.clip(); rockTex(g, 30, 140, 840, 560, 131, 2); g.fillStyle = "rgba(255,255,255,.06)"; g.fillRect(0, 0, 360, 700); g.restore(); cone(); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
      ell(g, 450, 160, 92, 22); fs(g, "#2a2028", 6); ell(g, 450, 164, 70, 12); g.fillStyle = LAVA; g.fill();
      g.beginPath(); g.moveTo(410, 168); g.quadraticCurveTo(380, 400, 330, 640); g.lineTo(520, 640); g.quadraticCurveTo(480, 400, 490, 168); g.closePath(); fs(g, LAVA, 7);
      g.save(); g.clip(); g.beginPath(); g.moveTo(450, 168); g.quadraticCurveTo(430, 400, 420, 640); g.strokeStyle = LAVAL; g.lineWidth = 22; g.stroke(); g.restore();
      ell(g, 430, 650, 210, 40); fs(g, LAVA, 7); ell(g, 430, 646, 150, 20); g.fillStyle = LAVAL; g.fill();
    }, 1);
  }

  // ---------- the volcano far off (1400 x 1000, at 1) ----------
  // a broad cone in layered rock, jungle skirts round its foot, lava trickles glowing down the flank, the spiral road
  // wrapping round it with torch dots, the crater glowing (VF.crater: the crater; VF.trickles: their paths, live)
  // (Mr. Picky round 1: bigger and more majestic, Jaime's hero) 1600 x 1150: a tall stratovolcano with a smaller shoulder
  // cone beside it, ridges and gullies fanning down from the jagged crater rim, jungle climbing the gullies, a ring of
  // cloud round its middle, the spiral road with its torches, two lava rivers glowing down the flank
  const VF = { w: 1600, h: 1150, crater: [800, 170, 160], trickles: [[[740, 186], [700, 400], [650, 610]], [[870, 186], [920, 360], [985, 520]]] };
  function volcanoFar() {
    return bake(VF.w, VF.h, (g) => {
      const W = VF.w, H = VF.h;
      // the shoulder cone (further back, a touch lighter)
      const sh = () => { g.beginPath(); g.moveTo(1000, H); g.quadraticCurveTo(1150, 760, 1250, 600); g.lineTo(1330, 590); g.quadraticCurveTo(1450, 820, 1560, H); g.closePath(); };
      sh(); g.fillStyle = "#6a5f76"; g.fill(); g.save(); sh(); g.clip(); for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(1290, 600); g.lineTo(1080 + k * 90, H); g.strokeStyle = k % 2 ? "rgba(255,210,170,.2)" : "rgba(40,30,50,.2)"; g.lineWidth = 16; g.stroke(); } g.restore();
      sh(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      const rim = [[650, 172], [690, 150], [720, 168], [760, 140], [800, 162], [845, 138], [880, 166], [915, 148], [950, 172]];
      const cone = () => { g.beginPath(); g.moveTo(30, H); g.quadraticCurveTo(340, 980, 545, 600); g.quadraticCurveTo(630, 360, 650, 172); rim.forEach(([x, y]) => g.lineTo(x, y)); g.quadraticCurveTo(970, 360, 1055, 600); g.quadraticCurveTo(1260, 980, 1570, H); g.closePath(); };
      cone(); g.fillStyle = "#564c60"; g.fill();
      g.save(); cone(); g.clip();
      for (let k = 0; k < 11; k++) { const y = 230 + k * 85; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= W; x += 70) g.lineTo(x, y + Math.sin(x * 0.02 + k) * 12); g.lineTo(W, y + 50); g.lineTo(0, y + 50); g.closePath(); g.fillStyle = k % 2 ? "rgba(40,30,50,.12)" : "rgba(255,240,230,.07)"; g.fill(); }
      seed = 41;
      for (let k = 0; k < 15; k++) {   // ridges and gullies fanning down from the rim: a lit side, a shaded side
        const q = k / 14, tx = lerp(670, 930, q), bx = lerp(-60, 1660, q) + (rnd() - 0.5) * 60, mx = lerp(tx, bx, 0.45) + (rnd() - 0.5) * 30;
        g.beginPath(); g.moveTo(tx, 180); g.quadraticCurveTo(mx, 600, bx, H); g.lineTo(bx + 46, H); g.quadraticCurveTo(mx + 18, 600, tx + 6, 180); g.closePath(); g.fillStyle = "rgba(255,220,190,.16)"; g.fill();
        g.beginPath(); g.moveTo(tx + 6, 180); g.quadraticCurveTo(mx + 18, 600, bx + 46, H); g.strokeStyle = "rgba(30,20,40,.38)"; g.lineWidth = 5; g.stroke();
      }
      g.fillStyle = "rgba(255,190,140,.16)"; g.fillRect(0, 0, 640, H);   // the sunset side
      g.fillStyle = "rgba(30,20,40,.2)"; g.fillRect(960, 0, 700, H);
      // the spiral road wrapping round the cone, with torch dots
      for (let k = 0; k < 5; k++) {
        const yL = 1020 - k * 165, yR = yL - 110, xL = 200 + k * 92, xR = 1400 - k * 92;
        g.beginPath(); g.moveTo(xL, yL); g.quadraticCurveTo(800, yL + 70, xR, yR); g.strokeStyle = "rgba(40,28,40,.5)"; g.lineWidth = 22 - k * 2.6; g.stroke(); g.strokeStyle = "#ddcfbf"; g.lineWidth = 14 - k * 2; g.stroke();
        for (let j = 1; j < 9; j++) { const u = j / 9, px = lerp(lerp(xL, 800, u), lerp(800, xR, u), u), py = lerp(lerp(yL, yL + 70, u), lerp(yL + 70, yR, u), u) - 11; circ(g, px, py, 5.5 - k * 0.5); g.fillStyle = "#ffd25a"; g.fill(); }
      }
      ell(g, 860, 300, 40, 28); g.fillStyle = "#ff9a3c"; g.fill(); ell(g, 860, 304, 22, 14); g.fillStyle = LAVAL; g.fill();   // the tunnel mouth glowing near the top
      // jungle climbing the gullies, a scalloped skirt round the foot
      seed = 43; const greens = [];
      for (let k = 0; k < 26; k++) { const x = 170 + rnd() * 1260, d = Math.abs(x - 800) / 800, y = H - 40 - (1 - d) * (180 + rnd() * 160) - rnd() * 60; greens.push([x, y, 50 + rnd() * 50]); }
      // (prop audit) the gully jungle: little pointed tree crowns in two greens, no circle blobs
      greens.sort((a, b) => a[1] - b[1]);
      for (const [x, y, r] of greens) { treeTuft(g, x - r * 0.4, y + r * 0.5, r * 0.8, G1, G2, 4); treeTuft(g, x + r * 0.42, y + r * 0.55, r * 0.7, G1, G2, 4); treeTuft(g, x, y + r * 0.62, r, G2, G3, 4); }
      g.restore();
      cone(); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
      // the jungle fringe round its foot: a back row of tall pointed crowns, palms poking up, a lighter front row
      const MR = mkr(57);
      for (let x = 130; x <= 1470; x += 62) { const d = Math.abs(x - 800) / 800; treeTuft(g, x, H + 30, 150 + MR() * 70 - d * 60, G1, G2, 6); }
      for (const [x, hgt, ln] of [[250, 200, -20], [520, 230, 25], [1060, 220, -25], [1350, 200, 20]]) smallPalm(g, x, H - 60, hgt, ln, 16, 5);
      for (let x = 100; x <= 1500; x += 54) treeTuft(g, x, H + 40, 100 + MR() * 46 - Math.abs(x - 800) / 800 * 30, G2, G3, 6);
      // the crater rim and its glow, lava rivers down the flank
      ell(g, 800, 170, 160, 32); fs(g, "#3a3140", 7); ell(g, 800, 174, 126, 19); g.fillStyle = LAVA; g.fill(); ell(g, 790, 172, 74, 9); g.fillStyle = LAVAL; g.fill();
      for (const tr of VF.trickles) { g.beginPath(); tr.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokeStyle = "rgba(255,120,40,.35)"; g.lineWidth = 34; g.stroke(); g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = LAVAD; g.lineWidth = 14; g.stroke(); g.strokeStyle = LAVAL; g.lineWidth = 5; g.stroke(); }
      // a ring of cloud round its middle
      for (const [x, y, r] of [[420, 640, 70], [520, 610, 90], [640, 630, 70], [1080, 600, 80], [1180, 625, 64], [980, 640, 56]]) { ell(g, x, y, r * 1.5, r * 0.62); g.fillStyle = "rgba(255,250,244,.82)"; g.fill(); g.strokeStyle = "rgba(160,130,150,.4)"; g.lineWidth = 3; g.stroke(); ell(g, x - r * 0.3, y - r * 0.2, r * 0.8, r * 0.3); g.fillStyle = "rgba(255,255,255,.7)"; g.fill(); }
    }, 1);
  }

  // ---------- the turtles (the museum aquarium's sea turtle, via js/tieins.js; a stand-in if it can't be read) ----------
  const TT = { w: 384, h: 288 };
  let seaOK = false, seaWait = null;
  function fillMips(m, img) {
    const c = m[0], g = c.getContext("2d"); g.clearRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
    for (let k = 1; k < m.length; k++) { const n = m[k], q = n.getContext("2d"); q.imageSmoothingQuality = "high"; q.clearRect(0, 0, n.width, n.height); q.drawImage(m[k - 1], 0, 0, n.width, n.height); }
  }
  function standInTurtle(flip) {   // a plump side-on turtle: a green shell with plates, a cream belly, flippers, a smiley face
    return A.bake(TT.w, TT.h, (g) => {
      g.scale(TT.w / 128, TT.h / 96); g.translate(4, 3); if (flip) { g.translate(120, 0); g.scale(-1, 1); }
      g.lineJoin = "round";
      ell(g, 100, 58, 12, 6, 0.3); fs(g, "#bfe3a2", 2.5); ell(g, 42, 70, 16, 7, 0.6); fs(g, "#bfe3a2", 2.5);
      g.beginPath(); g.moveTo(33, 50); g.bezierCurveTo(35, 23, 60, 12, 79, 19); g.bezierCurveTo(95, 25, 103, 38, 103, 52); g.bezierCurveTo(90, 59, 50, 59, 33, 50); g.closePath(); fs(g, "#6fb680", 3);
      for (const [x, y] of [[55, 30], [72, 28], [86, 40], [64, 44], [46, 44]]) { ell(g, x, y, 8, 6); g.fillStyle = "#8fcf8a"; g.fill(); }
      ell(g, 20, 48, 15, 12); fs(g, "#bfe3a2", 3);
      ell(g, 15, 45, 2.5, 3.7); g.fillStyle = O; g.fill(); ell(g, 18, 53, 3.2, 1.9); g.fillStyle = "#ffb0c0"; g.fill();
    }, 1);
  }
  function bakeTurtles(SP) {
    const C = window.TIEINS && TIEINS.SEA, imgs = C && C.imgs;
    seaOK = !!imgs; seaWait = null;
    for (const k of ["turtleL", "turtleR"]) { const m = A.mips(A.bake(TT.w, TT.h, () => {}, 1)); SP["v" + k] = m; if (imgs) fillMips(m, imgs[k]); }
    if (!imgs) { SP.vturtleL = A.mips(standInTurtle(false)); SP.vturtleR = A.mips(standInTurtle(true)); }
    if (imgs || !C) return;
    const mine = [SP.vturtleL, SP.vturtleR];
    seaWait = (list) => {   // they came after the bake: draw the real turtle into this world's canvases
      seaWait = null;
      if (!SPR || SPR.vturtleL !== mine[0]) return;
      fillMips(mine[0], list.turtleL); fillMips(mine[1], list.turtleR);
      if (window.SCENE && SCENE.vividAll && !/[?&]soft\b/.test(location.search)) SCENE.vividAll({ a: mine[0], b: mine[1] });
      seaOK = true;
    };
    C.ready = (list) => { if (seaWait) seaWait(list); };
  }

  // ---------- the far view ----------
  let sky = null, cal = null, now = 0, TR = null, WW = {}, SPR = null, DPRn = 1, alt = 0, mode = "out";
  function bakeSky(W, H, horizon, DPR) {
    const SC = window.SCENE.parts, w = Math.max(1000, Math.round(W * 1.3)), h = Math.round(H * 0.3);
    const grad = A.bake((W + 40) * DPR, (horizon + 40) * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, (horizon + 40) * DPR);
      gr.addColorStop(0, "#5fb4ec"); gr.addColorStop(0.42, "#a6d6f0"); gr.addColorStop(0.72, "#ffcfb0"); gr.addColorStop(0.9, "#ffd89a"); gr.addColorStop(1, "#ffe7a8");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, (horizon + 40) * DPR);
    }, 1);
    const layer = (top, fill, line, extra, lw) => A.bake(w * DPR, h * DPR, (c) => {
      c.scale(DPR, DPR); c.lineJoin = "round"; c.lineCap = "round";
      c.beginPath(); c.moveTo(0, h + 2); for (let x = 0; x <= w; x += 4) c.lineTo(x, top(x)); c.lineTo(w, h + 2); c.closePath(); c.fillStyle = fill; c.fill();
      if (extra) { c.save(); c.clip(); extra(c); c.restore(); }
      c.beginPath(); for (let x = -4; x <= w + 4; x += 4) c.lineTo(x, top(x)); c.strokeStyle = line; c.lineWidth = lw || 2; c.stroke();
    }, 1);
    const TAU = Math.PI * 2;
    // far: the sea's horizon with purple islands on it, a shine on the water
    const isl = (x) => { let m = h * 0.72; for (const [cx, r, hh] of [[0.12, 0.08, 0.2], [0.33, 0.05, 0.12], [0.58, 0.1, 0.26], [0.86, 0.06, 0.16]]) { const d = (x / w - cx) / r; if (Math.abs(d) < 1) m = Math.min(m, h * 0.72 - Math.pow(1 - d * d, 0.8) * h * hh); } return m; };
    const far = layer(isl, "#b49ad6", "rgba(110,80,140,.45)", (c) => {
      // (prop audit) a second, shaded tone low on each island
      c.beginPath(); c.moveTo(0, h * 0.72); for (let x = 0; x <= w; x += 4) c.lineTo(x, isl(x) + (h * 0.72 - isl(x)) * 0.45); c.lineTo(w, h * 0.72); c.closePath(); c.fillStyle = "#9c82c4"; c.fill();
      c.fillStyle = "#9fdde6"; c.fillRect(0, h * 0.72, w, h);
      c.fillStyle = "rgba(255,240,200,.7)"; for (let k = 0; k < 40; k++) { const x = (k * 97) % w, y = h * (0.75 + ((k * 37) % 20) / 100); c.fillRect(x, y, 10 + (k % 4) * 8, 1.6); }
    });
    // (prop audit) tiny palm silhouettes on the two big islands
    let farMin = h;
    { const fc = far.getContext("2d"); fc.setTransform(DPR, 0, 0, DPR, 0, 0); fc.lineCap = "round"; fc.lineJoin = "round";
      for (const [u, k] of [[0.1, 1], [0.135, 0.8], [0.56, 1], [0.6, 1.1], [0.625, 0.8]]) {
        const x = w * u, y = isl(x) + 1, s = h * 0.06 * k, tx = x + s * 0.2, ty = y - s * 1.3; farMin = Math.min(farMin, ty - s * 0.4);
        fc.beginPath(); fc.moveTo(x, y); fc.quadraticCurveTo(x, y - s * 0.7, tx, ty); fc.strokeStyle = "#7d65a6"; fc.lineWidth = Math.max(1.6, s * 0.12); fc.stroke();
        for (let j = 0; j < 5; j++) { const a = Math.PI * (1.05 + j * 0.225); fc.beginPath(); fc.moveTo(tx, ty); fc.quadraticCurveTo(tx + Math.cos(a) * s * 0.4, ty + Math.sin(a) * s * 0.35 - s * 0.1, tx + Math.cos(a) * s * 0.7, ty + Math.sin(a) * s * 0.2 + s * 0.2); fc.lineWidth = Math.max(1.6, s * 0.14); fc.stroke(); }
      } }
    seed = 3;
    // mid: scalloped jungle hills, colour-blocked
    const humps = []; for (let x = -40; x < w + 80; x += 60 + rnd() * 60) humps.push([x, 44 + rnd() * 50, 0.2 + rnd() * 0.2]);
    const midTop = (x) => { let m = h * 0.84; for (const [hx, r, hh] of humps) { const d = (x - hx) / r; if (Math.abs(d) < 1) m = Math.min(m, h * 0.84 - Math.sqrt(1 - d * d) * h * hh); } return m; };
    let midMin = h;   // (round 2) the crowns' real top, so the crop below never slices them flat
    // (prop audit: no circle blobs) a layered jungle canopy: pointed tree crowns, a palm between some of them, banana
    // leaves at their feet, in three greens over a darker base band
    const mid = A.bake(w * DPR, h * DPR, (c) => {
      c.scale(DPR, DPR); c.lineJoin = "round"; c.lineCap = "round";
      const MR = mkr(9), lw = 1.6, crownAt = (x, y, s, c1, c2) => {   // a broad pointed crown: a jagged top of leaf tips
        const P = []; for (let k = 0; k <= 10; k++) { const a = Math.PI + k / 10 * Math.PI, q = k % 2 ? 0.8 : 1.04; P.push([x + Math.cos(a) * s * q, y + Math.sin(a) * s * q * (k === 5 ? 1.18 : 1)]); }
        const path = () => { c.beginPath(); c.moveTo(x - s, y + s * 0.5); P.forEach(([px, py]) => c.lineTo(px, py)); c.lineTo(x + s, y + s * 0.5); c.closePath(); };
        path(); c.fillStyle = c1; c.fill();
        c.save(); path(); c.clip(); c.beginPath(); c.moveTo(x - s * 1.2, y - s * 1.4); c.lineTo(x + s * 0.1, y - s * 1.4); c.lineTo(x - s * 0.3, y + s); c.lineTo(x - s * 1.2, y + s); c.closePath(); c.fillStyle = c2; c.fill(); c.restore();
        path(); c.strokeStyle = "rgba(122,78,50,.5)"; c.lineWidth = lw; c.stroke();
        midMin = Math.min(midMin, y - s * 1.24);
      };
      humps.forEach(([hx, r, hh], k) => {
        const cy = h * 0.84 - h * hh * 0.45, s = Math.min(Math.max(r * 0.85, h * hh * 0.95), (cy - 4) / 1.24);
        if (k % 2 === 0) {   // a palm rising behind every other crown
          const px = hx + r * 0.7, py = h * 0.84, tx = px + r * 0.1, ty = Math.max(r * 0.5, cy - s * 1.45);
          c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px, (py + ty) / 2, tx, ty); c.strokeStyle = "rgba(122,78,50,.6)"; c.lineWidth = 4.4; c.stroke(); c.strokeStyle = "#a88a5e"; c.lineWidth = 2.4; c.stroke();
          for (let j = 0; j < 5; j++) { const a = Math.PI * (1.0 + j * 0.25), fl = r * 0.45; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx + Math.cos(a) * fl * 0.6, ty + Math.sin(a) * fl * 0.5 - fl * 0.15, tx + Math.cos(a) * fl, ty + Math.sin(a) * fl * 0.3 + fl * 0.3); c.strokeStyle = "rgba(122,78,50,.6)"; c.lineWidth = 6; c.stroke(); c.strokeStyle = j % 2 ? "#3f9a62" : "#58b670"; c.lineWidth = 3.6; c.stroke(); }
          midMin = Math.min(midMin, ty - r * 0.2);
        }
        crownAt(hx, cy, s, "#3f9a62", "#58b670");
        crownAt(hx - s * 0.12, cy + s * 0.3, s * 0.62, "#58b670", "#86d488");
        MR();
      });
      c.fillStyle = "#357f52"; c.fillRect(0, h * 0.84, w, h);
      for (let x = 10; x < w; x += 26 + MR() * 30) {   // banana leaves along the base band
        const ln = h * (0.07 + MR() * 0.05), a = -Math.PI / 2 + (MR() - 0.5) * 1.2, y = h * 0.86;
        c.beginPath(); c.ellipse(x + Math.cos(a) * ln * 0.5, y + Math.sin(a) * ln * 0.5, ln * 0.5, ln * 0.18, a, 0, Math.PI * 2); c.fillStyle = MR() < 0.5 ? "#4aa866" : "#5cba70"; c.fill(); c.strokeStyle = "rgba(122,78,50,.5)"; c.lineWidth = lw; c.stroke();
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * ln * 0.95, y + Math.sin(a) * ln * 0.95); c.strokeStyle = "#357f52"; c.lineWidth = 1.6; c.stroke();
      }
    }, 1);
    // near: a line of bright palms and a few huts on the shore
    const nearTop = (x) => h * 0.92 + Math.sin(x / w * TAU * 5 + 2) * h * 0.02;
    const near = layer(nearTop, "#6fcf5f", O, null);
    const nc = near.getContext("2d"); nc.setTransform(DPR, 0, 0, DPR, 0, 0); nc.lineJoin = "round"; nc.lineCap = "round";
    let nearMin = h;
    for (let x = 30; x < w - 30; x += 50 + rnd() * 80) {
      const y = nearTop(x) + 2, s = h * (0.1 + rnd() * 0.06), lean = (rnd() - 0.5) * s * 0.6;
      nearMin = Math.min(nearMin, y - s * 1.7);
      if (rnd() < 0.8) {   // a little palm
        nc.beginPath(); nc.moveTo(x, y); nc.quadraticCurveTo(x + lean * 0.3, y - s * 0.6, x + lean, y - s * 1.3); nc.strokeStyle = O; nc.lineWidth = 3.4; nc.stroke(); nc.strokeStyle = "#c99a62"; nc.lineWidth = 1.8; nc.stroke();
        for (let k = 0; k < 5; k++) { const a = Math.PI + k / 4 * Math.PI; nc.beginPath(); nc.moveTo(x + lean, y - s * 1.3); nc.quadraticCurveTo(x + lean + Math.cos(a) * s * 0.4, y - s * 1.3 + Math.sin(a) * s * 0.3 - s * 0.1, x + lean + Math.cos(a) * s * 0.7, y - s * 1.3 + Math.sin(a) * s * 0.2 + s * 0.15); nc.strokeStyle = O; nc.lineWidth = 3.4; nc.stroke(); nc.strokeStyle = k % 2 ? "#45b86a" : "#7ad67e"; nc.lineWidth = 2; nc.stroke(); }
      } else {   // a little hut
        nc.beginPath(); nc.moveTo(x - s * 0.5, y); nc.lineTo(x - s * 0.5, y - s * 0.4); nc.lineTo(x, y - s * 0.95); nc.lineTo(x + s * 0.5, y - s * 0.4); nc.lineTo(x + s * 0.5, y); nc.closePath(); nc.fillStyle = THATCH; nc.fill(); nc.strokeStyle = O; nc.lineWidth = 1.6; nc.stroke();
        nc.fillStyle = "#5a3a40"; nc.fillRect(x - s * 0.1, y - s * 0.3, s * 0.2, s * 0.3);
      }
    }
    const hh = Math.round(H * 0.12), haze = A.bake((W + 40) * DPR, hh * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, hh * DPR);
      gr.addColorStop(0, "rgba(255,236,214,0)"); gr.addColorStop(0.4, "rgba(255,236,214,.3)"); gr.addColorStop(1, "rgba(255,236,214,0)");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, hh * DPR);
    }, 1);
    const span = (f, k) => { let v = k > 0 ? -1e9 : 1e9; for (let x = 0; x <= w; x += 3) v = k > 0 ? Math.max(v, f(x)) : Math.min(v, f(x)); return v; };
    const crop = (c, y0, y1) => {
      y0 = Math.max(0, Math.floor(y0 - 3)); y1 = Math.min(h, Math.ceil(y1 + 3));
      const out = A.mk(c.width, (y1 - y0) * DPR); out.getContext("2d").drawImage(c, 0, -y0 * DPR); return { img: out, y: y0, h: y1 - y0 };
    };
    const layers = [crop(far, Math.min(farMin, span(isl, -1)), h), crop(mid, Math.min(midMin, span(midTop, -1)) - 2, h), crop(near, Math.min(nearMin, span(nearTop, -1)), h)];
    sky = { key: W + "x" + H + "x" + DPR, grad, layers, w, h, haze, hh, sun: SC.sunArt(H * 0.36 * DPR / 200),
      clouds: [0, 1, 2, 3].map((k) => { const cw = W * [0.1, 0.13, 0.16, 0.22][k]; return { img: SC.cloudArt(k % 2, cw * DPR / 240), w: cw }; }) };
    bakeCaldera(W, H, horizon, DPR);
  }
  // the caldera from inside: a smoky dusk sky overhead, the rim of jagged black rock all round, the lava lake below
  // (the lava falls pouring off the rim are drawn live at cal.falls)
  function bakeCaldera(W, H, horizon, DPR) {
    const w = Math.max(1000, Math.round(W * 1.4)), h = Math.round(horizon * 0.62);
    const grad = A.bake((W + 40) * DPR, (horizon + 40) * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, (horizon + 40) * DPR);
      gr.addColorStop(0, "#4a3a6a"); gr.addColorStop(0.45, "#a4506a"); gr.addColorStop(0.8, "#ff8a4a"); gr.addColorStop(1, "#ffb25a");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, (horizon + 40) * DPR);
    }, 1);
    seed = 51;
    const pts = []; for (let x = 0; x <= w; x += 24 + rnd() * 30) pts.push([x, h * (0.08 + rnd() * 0.3)]); pts.push([w, pts[0][1]]);
    const topAt = (x) => { for (let k = 1; k < pts.length; k++) if (pts[k][0] >= x) { const [x0, y0] = pts[k - 1], [x1, y1] = pts[k]; return lerp(y0, y1, (x - x0) / Math.max(1, x1 - x0)); } return pts[0][1]; };
    const rim = A.bake(w * DPR, h * DPR, (c) => {
      c.scale(DPR, DPR); c.lineJoin = "round";
      c.beginPath(); c.moveTo(0, h + 2); for (const [x, y] of pts) c.lineTo(x, y); c.lineTo(w, h + 2); c.closePath(); c.fillStyle = "#3a3140"; c.fill();
      c.save(); c.clip();
      for (let k = 0; k < 7; k++) { const y = h * (0.25 + k * 0.11); c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= w; x += 40) c.lineTo(x, y + Math.sin(x * 0.03 + k * 2) * h * 0.02); c.lineTo(w, y + h * 0.05); c.lineTo(0, y + h * 0.05); c.closePath(); c.fillStyle = k % 2 ? "#2e2734" : "#4a4052"; c.fill(); }
      for (let k = 0; k < 9; k++) veins(c, w * k / 9, h * 0.22, w / 9, h * 0.7, 1, Math.max(2.5, h * 0.018), 0.7);   // (round 2) real glowing fissures
      const gr = c.createLinearGradient(0, h * 0.6, 0, h); gr.addColorStop(0, "rgba(255,120,40,0)"); gr.addColorStop(1, "rgba(255,130,50,.55)"); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.restore();
      c.beginPath(); for (const [x, y] of pts) c.lineTo(x, y); c.strokeStyle = O; c.lineWidth = 2.4; c.stroke();
    }, 1);
    const falls = []; seed = 77; for (let k = 0; k < 5; k++) { const x = w * (0.08 + k * 0.2 + rnd() * 0.06); falls.push({ x, top: topAt(x) + 2, wd: 6 + rnd() * 6 }); }
    cal = { grad, rim, w, h, falls };
  }
  const px = (v, DPR) => Math.round(v * DPR) / DPR;
  function drawSky(g, W, H, horizon, skyX, t, DPR) {
    now = performance.now() / 1000; DPRn = DPR;
    if (!sky || sky.key !== W + "x" + H + "x" + DPR) bakeSky(W, H, horizon, DPR);
    const R = window.__racer, me = R && R.player && R.player();
    let ci = 0;
    if (me && TR) { const s = TR.at(me.z); alt += (s.alt - alt) * 0.05; ci = TR.at(me.z - 840).i; }
    const st = TR ? TR.stretch : null;
    // where the camera is: inside the volcano (the tunnel in, the caldera, the bridge) or out on the island
    const inside = st && ci >= st.tunnel && ci < st.tunnel2;
    mode = inside ? "cal" : "out";
    if (inTun && !exitSeen) { g.fillStyle = "#1e1418"; g.fillRect(-20, -20, W + 40, H + 40); return; }   // deep in a tunnel: rock all round
    if (inside) { drawCaldera(g, W, H, horizon, skyX, t, DPR); return; }
    g.drawImage(sky.grad, 0, 0, sky.grad.width, (horizon + 20) * DPR, -20, -20, W + 40, horizon + 20);
    const sr = H * 0.18, sunX = mod(W * 0.22 - skyX * 0.05, W * 1.6) - W * 0.3;
    g.drawImage(sky.sun, px(sunX - sr, DPR), px(horizon * 0.42 - sr + alt * horizon * 0.2, DPR), sky.sun.width / DPR, sky.sun.height / DPR);
    for (let i = 0; i < 4; i++) {
      const cl = sky.clouds[i % 4], cw = cl.w, x = mod(i * W * 0.47 + 50 - skyX * (i < 2 ? 0.05 : 0.1) + t * (3 + i), W + cw * 2) - cw;
      g.globalAlpha = 0.9; g.drawImage(cl.img, px(x, DPR), px(horizon * (0.05 + (i % 3) * 0.11) + alt * horizon * 0.3, DPR), cl.img.width / DPR, cl.img.height / DPR);
    }
    g.globalAlpha = 1;
    KIT().birds(g, W, H, horizon + alt * horizon * 0.4, t, skyX, 2, "rgba(110,80,100,.6)");
    const sink = alt * sky.h * 0.9, hy = horizon - sky.h + 2;
    [0.06, 0.18, 0.4].forEach((sp, li) => {
      const L = sky.layers[li], off = px(mod(-skyX * sp, sky.w), DPR), dy = sink * (0.4 + li * 0.45);
      for (let k = -1; k <= 1; k++) { const ox = off + k * sky.w; if (ox > W || ox + sky.w < 0) continue; g.drawImage(L.img, ox, hy + L.y + dy, sky.w, L.h); }
      if (li >= 0 && li < 2) farVolcano(g, W, H, horizon, t, skyX, li);
    });
    g.fillStyle = alt > 0.3 ? "#2cb8c4" : "#6fcf5f"; g.fillRect(-20, horizon, W + 40, H - horizon + 20);
  }
  function drawCaldera(g, W, H, horizon, skyX, t, DPR) {
    g.drawImage(cal.grad, 0, 0, cal.grad.width, (horizon + 20) * DPR, -20, -20, W + 40, horizon + 20);
    // smoke drifting across the open sky overhead
    for (let i = 0; i < 4; i++) {
      const cl = sky.clouds[2 + (i % 2)], x = mod(i * W * 0.37 - skyX * 0.1 + t * (6 + i * 2), W + cl.w * 2) - cl.w;
      g.globalAlpha = 0.35; g.drawImage(cl.img, px(x, DPR), px(horizon * (0.04 + (i % 3) * 0.12), DPR), cl.img.width / DPR, cl.img.height / DPR);
    }
    g.globalAlpha = 1;
    const off = mod(-skyX * 0.45, cal.w), y0 = horizon - cal.h + 3;
    for (let k = -1; k <= 1; k++) {
      const ox = off + k * cal.w; if (ox > W || ox + cal.w < 0) continue;
      g.drawImage(cal.rim, px(ox, DPR), y0, cal.w, cal.h);
      for (const f of cal.falls) {   // lava pouring off the rim into the lake: a glowing ribbon, bright lumps running down
        const x = ox + f.x; if (x < -30 || x > W + 30) continue;
        const top = y0 + f.top, len = horizon - top;
        g.fillStyle = "rgba(255,140,60,.35)"; g.fillRect(x - f.wd * 1.6, top, f.wd * 3.2, len);
        g.fillStyle = LAVA; g.fillRect(x - f.wd / 2, top, f.wd, len);
        g.fillStyle = LAVAL; for (let j = 0; j < 3; j++) { const q = mod(t * 0.5 + j / 3 + f.x, 1); g.fillRect(x - f.wd * 0.25, top + q * len * 0.95, f.wd * 0.5, len * 0.08); }
      }
    }
    g.fillStyle = LAVAD; g.fillRect(-20, horizon, W + 40, H - horizon + 20);
  }
  function drawHaze(g, W, H, horizon) {
    if (!sky) return;
    if (mode === "cal") { g.globalAlpha = 0.5; g.drawImage(sky.haze, -20, horizon - H * 0.05, W + 40, sky.hh); g.globalAlpha = 1; return; }
    g.drawImage(sky.haze, -20, horizon - H * 0.035, W + 40, sky.hh);
  }
  const KIT = () => window.SCENE.kit;
  // the volcano far off: on the horizon from the start of the lap, growing as you come, huge over the tiki gate; it
  // fades as you start up it (you're on it), stays away while you're inside and on the far side, and comes back over
  // the palm grove. Its parallax is a far thing's (it keeps steady), its smoke curls up live, its crater pulses.
  const FV = { x: null, h: 0, t: 0 };
  function farVolcano(g, W, H, horizon, t, skyX, layer) {
    const R = window.__racer, me = R && R.player && R.player();
    if (!me || !TR || !SPR || !SPR.vfar) return;
    const st = TR.stretch, N = TR.N, i = TR.at(me.z).i, dA = mod(st.spiral - i, N);
    if (layer !== 1) return;   // it stands over the jungle hills (its own jungle skirts meet them), behind the shore palms
    let a;
    if (i >= st.spiral && i < st.grove) a = 0;
    else if (i >= st.grove && i < st.home + 60) a = clamp((i - st.grove) / 80, 0, 1);
    else a = clamp((dA - 8) / 40, 0, 1);
    if (a <= 0.01) { FV.x = null; return; }
    const th = horizon * (0.9 + 0.5 * Math.pow(clamp(1 - dA / 700, 0, 1), 2.2)), tx = mod(W * 0.62 - skyX * 0.05, W * 1.6) - W * 0.3;
    const dt = clamp(t - FV.t, 0, 0.2); FV.t = t;
    if (FV.x == null || Math.abs(tx - FV.x) > W * 0.9 || dt === 0) { FV.x = tx; FV.h = th; }
    else { const k = Math.min(1, dt * 4); FV.x += (tx - FV.x) * k; FV.h += (th - FV.h) * k; }
    const hgt = FV.h, wid = hgt * VF.w / VF.h, base = horizon + hgt * 0.04 + alt * sky.h * 0.6, x0 = FV.x - wid / 2, y0 = base - hgt, u = wid / VF.w;
    if (x0 > W || x0 + wid < 0) return;
    g.globalAlpha = a;
    // the smoke from the summit, curling up and drifting
    const [cx, cy, cr] = VF.crater;
    for (let k = 0; k < 6; k++) { const q = mod(t * 0.06 + k / 6, 1), r = (44 + q * 130) * u, sx = x0 + cx * u + q * 240 * u + Math.sin(q * 4 + k) * 30 * u, sy = y0 + cy * u - q * 360 * u;
      g.globalAlpha = a * 0.75 * (1 - q); g.drawImage(SPR.vpuff, sx - r, sy - r * 0.87, r * 2, r * 1.75); }
    g.globalAlpha = a;
    g.drawImage(A.pick(SPR.vfar, wid * 1.5), px(x0, 1), px(y0, 1), wid, hgt);
    const glow = 0.5 + 0.5 * Math.sin(t * 2.1);   // the crater pulses; bright lumps run down the trickles
    g.globalAlpha = a * (0.35 + 0.35 * glow); g.drawImage(SPR.vglow, x0 + (cx - cr * 1.4) * u, y0 + (cy - cr * 0.9) * u, cr * 2.8 * u, cr * 1.8 * u);
    g.globalAlpha = a; g.fillStyle = LAVAL;
    for (const tr of VF.trickles) { const q = mod(t * 0.25 + tr[0][0] * 0.01, 1), seg2 = q < 0.5 ? 0 : 1, f = (q - seg2 * 0.5) * 2, p0 = tr[seg2], p1 = tr[seg2 + 1]; circ(g, x0 + lerp(p0[0], p1[0], f) * u, y0 + lerp(p0[1], p1[1], f) * u, Math.max(1, 7 * u)); g.fill(); }
    g.globalAlpha = 1;
  }

  // ---------- the road ----------
  const GRASS = ["#6fcf5f", "#66c556"], JUNG = ["#4fb85a", "#48ae53"], SANDG = [SAND, "#efcd8c"], BSG = [BSAND, "#433a48"], ROCKG = ["#463e4c", "#3f3745"],
    ROAD = ["#d6c9bd", "#cdbfb2"], KERB = ["#ff6a5a", "#fffaf3"], PAINT = "#fffaf3", PLANK = ["#d9a56a", "#cf9a5e"], BEAM = "#8f5a36",
    LAVAF = [LAVA, "#ff6a1a"], SEAF = [SEA, "#28b8c2"], SHAL = ["#79e4d8", "#70dcd2"];
  function poly(g, x1, y1, x2, y2, x3, y3, x4, y4, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.lineTo(x4, y4); g.closePath(); g.fill(); }
  function pair(g, x1, y1, w1, x2, y2, w2, a, b, col) {
    g.fillStyle = col; g.beginPath();
    g.moveTo(x1 - w1 * b, y1); g.lineTo(x1 - w1 * a, y1); g.lineTo(x2 - w2 * a, y2); g.lineTo(x2 - w2 * b, y2); g.closePath();
    g.moveTo(x1 + w1 * b, y1); g.lineTo(x1 + w1 * a, y1); g.lineTo(x2 + w2 * a, y2); g.lineTo(x2 + w2 * b, y2); g.closePath();
    g.fill();
  }
  function band(g, x1, y1, w1, x2, y2, w2, side, a, b, col) {
    g.fillStyle = col; g.beginPath();
    g.moveTo(x1 + side * w1 * a, y1); g.lineTo(x1 + side * w1 * b, y1); g.lineTo(x2 + side * w2 * b, y2); g.lineTo(x2 + side * w2 * a, y2); g.closePath(); g.fill();
  }
  const flow = (i, C, sp) => C[mod(Math.floor(i / 3 - now * (sp || 4)), 2)];
  // the sea: wet sand, a foam line lapping in and out, turquoise shallows, the deeper blue, the reef's surf further out
  function seaBand(g, x1, y1, w1, x2, y2, w2, W, side, r, i) {
    const far = Math.min(r[1], (side < 0 ? x1 + 20 : W - x1 + 20) / Math.max(1, w1) + 2);
    if (far <= r[0]) return;
    const lap = 0.1 + 0.08 * Math.sin(i * 0.31 + now * 2.1);
    band(g, x1, y1, w1, x2, y2, w2, side, r[0] - 0.22, r[0] + 0.02, "rgba(60,40,60,.18)");
    band(g, x1, y1, w1, x2, y2, w2, side, r[0], Math.min(far, r[0] + 1.6), SHAL[Math.floor(i / 4 + now * 1.4) % 2]);
    if (far > r[0] + 1.6) band(g, x1, y1, w1, x2, y2, w2, side, r[0] + 1.6, far, SEAF[Math.floor(i / 5 + now * 1.2) % 2]);
    band(g, x1, y1, w1, x2, y2, w2, side, r[0] - lap * 0.6, r[0] + lap, FOAM);
    const rf = r[0] + 4.3, sw = 0.12 + 0.1 * Math.max(0, Math.sin(i * 0.12 - now * 1.6));   // the reef's surf, rolling in
    if (far > rf) band(g, x1, y1, w1, x2, y2, w2, side, rf, rf + sw, "rgba(242,255,251,.85)");
    if (i % 6 === 0 && far > r[0] + 2.4) band(g, x1, y1, w1, x2, y2, w2, side, r[0] + 2 + (i % 5) * 0.7, r[0] + 2.3 + (i % 5) * 0.7, "rgba(255,255,255,.4)");
  }
  let padAt = new Map();
  // Mr. Picky round 1: the ground's texture (the village grass read as one flat bright green). Rows three pieces deep
  // of colour-blocked patches (lighter and darker grass, a few sandy bare spots), flower patches dotted with hibiscus
  // red, plumeria cream and gold, a sandy footpath wandering in front of the huts; ripples and shells on the black sand;
  // cinders on the lava rock. Patches stay inside their own piece, so nothing pokes over the road further on.
  const hsh = (n) => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
  function quad(g, x1, y1, w1, x2, y2, w2, pa, pb, ua, ub, col) {
    const ya = lerp(y1, y2, pa), yb = lerp(y1, y2, pb), xa = lerp(x1, x2, pa), xb = lerp(x1, x2, pb), wa = lerp(w1, w2, pa), wb = lerp(w1, w2, pb);
    poly(g, xa + ua * wa, ya, xa + ub * wa, ya, xb + ub * wb, yb, xb + ua * wb, yb, col);
  }
  const GTEX = {
    grass: { u0: 1.2, tones: ["#8fe47a", "#52b246", "#9dea88", "#48a83f", "#7ad868", "#e9d49a", "#5fbf4e"], sparse: 0.3, flowers: true, path: "#f2d9a2" },
    jungle: { u0: 1.2, tones: ["#66cf6c", "#3e9f4a", "#74d878", "#368f43"], sparse: 0.32, flowers: true },
    bsand: { u0: 1.2, tones: ["#62576b", "#3a3242", "#6c6074", "#4d4455"], sparse: 0.36, shells: true },
    rock: { u0: 1.2, tones: ["#564c5e", "#352e3c", "#5f5367", "#40384a"], sparse: 0.34 },
  };
  const FLW = ["#ff4d6a", "#fff3dc", "#ffd45e", "#ff8fb4"];
  function groundTex(g, s, x1, y1, w1, x2, y2, w2, W, P, seaL) {
    const dy = y1 - y2; if (dy < 1.1) return;
    const i = s.i, row = Math.floor(i / 3), ri = i % 3;
    const uL = Math.min((x1 + 20) / Math.max(1, w1), seaL ? seaL[0] - 0.05 : 14), uR = (W - x1 + 20) / Math.max(1, w1);
    for (const sd of [-1, 1]) {
      const uMax = Math.min(sd < 0 ? uL : uR, 12);
      let u = P.u0 + hsh(row * 3.7 + sd) * 0.4, k = 0;
      while (u < uMax && k < 14) {
        const h = hsh(row * 13.1 + k * 7.7 + sd * 3.3), wid = (0.5 + h * 1.1) * (1 + u * 0.16), a = u, b = Math.min(u + wid, uMax);
        u += wid; k++;
        if (hsh(row * 5.3 + k * 2.1 + sd) < P.sparse) continue;
        const ua = sd < 0 ? -b : a, ub = sd < 0 ? -a : b, sh = (q) => 0.25 + 0.75 * Math.sin(Math.PI * q);   // patches round off at their ends
        const qa = ri / 3, qb = (ri + 1) / 3, inA = (b - a) * (1 - sh(qa)) * 0.5, inB = (b - a) * (1 - sh(qb)) * 0.5;
        const col = P.tones[(h * 97 | 0) % P.tones.length];
        poly(g, x1 + (ua + inA) * w1, y1, x1 + (ub - inA) * w1, y1, x2 + (ub - inB) * w2, y2, x2 + (ua + inB) * w2, y2, col);
        if (P.flowers && h > 0.72 && dy > 2) for (let j = 0; j < 6; j++) {   // a flower patch: little blooms dotted over it
          const q = hsh(row * 7 + k * 3 + j * 1.3 + ri), c = lerp(ua, ub, 0.12 + q * 0.76), r = 0.04 + q * 0.03;
          quad(g, x1, y1, w1, x2, y2, w2, 0.2, 0.75, c - r, c + r, FLW[(j + k + row) % 4]);
        }
        if (P.shells && h > 0.75 && dy > 2) { const c = lerp(ua, ub, 0.3 + (h - 0.75) * 2); quad(g, x1, y1, w1, x2, y2, w2, 0.3, 0.7, c - 0.025, c + 0.025, h > 0.9 ? "#ffd8e0" : "#fff3dc"); }
      }
      if (P.shells && dy > 1.6 && ri === 1) { const c = sd * (P.u0 + 0.3 + hsh(row * 1.7) * 1.2); quad(g, x1, y1, w1, x2, y2, w2, 0, 0.35, c - 0.5, c + 0.5, "rgba(255,255,255,.08)"); }   // ripples in the sand
    }
    if (P.path && s.path) {   // the sandy footpath in front of the huts, wandering a little, a darker edge each side
      const c = s.path + Math.sin(i * 0.05) * 0.35, c2 = s.path + Math.sin((i + 1) * 0.05) * 0.35, hw = 0.32;
      poly(g, x1 + (c - hw - 0.06) * w1, y1, x1 + (c + hw + 0.06) * w1, y1, x2 + (c2 + hw + 0.06) * w2, y2, x2 + (c2 - hw - 0.06) * w2, y2, "#d8bf86");
      poly(g, x1 + (c - hw) * w1, y1, x1 + (c + hw) * w1, y1, x2 + (c2 + hw) * w2, y2, x2 + (c2 - hw) * w2, y2, P.path);
      if (dy > 2 && i % 4 === 0) quad(g, x1, y1, w1, x2, y2, w2, 0.3, 0.7, c + 0.1, c + 0.16, "#c9a36a");   // a pebble in it
    }
  }
  function segment(g, s, p1, p2, W, START) {
    const x1 = p1.x, y1 = p1.y, w1 = p1.w, x2 = p2.x, y2 = p2.y - 0.8, w2 = p2.w, i = s.i, z = s.zone, k5 = Math.floor(i / 5) % 2;
    const o = Math.max(0.6 / Math.max(1, w1), 0.014);
    if (s.tun) { tunSegment(g, s, p1, x1, y1, w1, x2, y2, w2, W); return; }
    if (s.deck) {   // the bridge: the lava lake flowing right across underneath, a dark crust drifting on it, wooden planks
      g.fillStyle = flow(i, LAVAF, 3); g.fillRect(0, y2, W, y1 - y2);
      const c = mod(i + Math.floor(now * 4), 5);
      if (c === 0) pair(g, x1, y1, w1, x2, y2, w2, 1.6 + mod(i * 0.41, 2), 2.4 + mod(i * 0.41, 2), LAVAC);
      if (c === 2) pair(g, x1, y1, w1, x2, y2, w2, 3 + mod(i * 0.29, 3), 3.6 + mod(i * 0.29, 3), LAVAL);
      pair(g, x1, y1, w1, x2, y2, w2, 1.2, 1.28, BEAM);
      pair(g, x1, y1, w1, x2, y2, w2, 1.28, 1.28 + o, O);
      pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.2, PLANK[(i + 1) % 2]);
      pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.05, CORAL);
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, PLANK[i % 2]);
      if (i % 2 === 0) poly(g, x1 - w1, y1, x1 + w1, y1, x1 + w1, y1 - Math.max(0.6, (y1 - y2) * 0.12), x1 - w1, y1 - Math.max(0.6, (y1 - y2) * 0.12), "#a86e44");
      if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, "rgba(255,250,243,.85)");
      pads(g, s, x1, y1, w1, x2, y2, w2);
      return;
    }
    if (z === "spiral") {   // round the flank: the sea far below on the right, the black rock on the left
      g.fillStyle = s.alt > 0.55 ? (k5 ? "#3ab8c8" : "#36b2c2") : (k5 ? "#46c4cc" : "#40bec6"); g.fillRect(0, y2, W, y1 - y2);
      band(g, x1, y1, w1, x2, y2, w2, -1, 1.12, 3.2, ROCKG[k5]);
      band(g, x1, y1, w1, x2, y2, w2, 1, 1.12, 1.36, "#5a5062");
      band(g, x1, y1, w1, x2, y2, w2, 1, 1.36, 1.36 + o, O);
    } else if (z === "ledge") {   // the caldera's rock ledges, the lava lake beyond them
      g.fillStyle = flow(i, LAVAF, 3); g.fillRect(0, y2, W, y1 - y2);
      pair(g, x1, y1, w1, x2, y2, w2, 1.1, 2.5, ROCKG[k5]);
      pair(g, x1, y1, w1, x2, y2, w2, 2.5, 2.5 + o * 2, O);
      pair(g, x1, y1, w1, x2, y2, w2, 2.5 + o * 2, 2.7, "rgba(255,210,90,.8)");
    } else {
      const G = z === "beach" ? BSG : z === "point" || z === "descent" ? ROCKG : z === "jungle" || z === "foot" ? JUNG : GRASS;
      g.fillStyle = G[k5]; g.fillRect(0, y2, W, y1 - y2);
      groundTex(g, s, x1, y1, w1, x2, y2, w2, W, z === "beach" ? GTEX.bsand : z === "point" || z === "descent" ? GTEX.rock : z === "jungle" || z === "foot" ? GTEX.jungle : GTEX.grass, s.seaL);
      if (s.seaL) {
        if (z !== "beach" && z !== "point") band(g, x1, y1, w1, x2, y2, w2, -1, 1.5, s.seaL[0], SANDG[Math.floor(i / 6) % 2]);   // golden sand down to the sea
        else if (i % 5 === 0) band(g, x1, y1, w1, x2, y2, w2, -1, 1.3 + (i % 3) * 0.3, 1.36 + (i % 3) * 0.3, "rgba(255,255,255,.35)");   // a glint on the black sand
        seaBand(g, x1, y1, w1, x2, y2, w2, W, -1, s.seaL, i);
      }
      if (z === "descent" && i % 4 < 2) {   // glowing lava seams across the field
        const pulse = 0.55 + 0.45 * Math.sin(now * 2 + i * 0.7), u = 1.6 + mod(i * 0.83, 3.4);
        for (const sd of [-1, 1]) band(g, x1, y1, w1, x2, y2, w2, sd, u + (sd > 0 ? 0.6 : 0), u + 0.12 + (sd > 0 ? 0.6 : 0), `rgba(255,${120 + (pulse * 80) | 0},40,${(0.6 + pulse * 0.4).toFixed(2)})`);
      }
    }
    const verge = z === "beach" ? "#5d5262" : z === "point" || z === "descent" || z === "spiral" || z === "ledge" ? "#5a5062" : z === "jungle" || z === "foot" ? "#3fa24e" : "#5cbc4e";
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.18, verge);
    pair(g, x1, y1, w1, x2, y2, w2, 1, 1.11, KERB[Math.floor(i / 2) % 2]);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.11 + o, O);
    const startLine = i === START || i === START + 1;
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, startLine ? PAINT : ROAD[Math.floor(i / 3) % 2]);
    if (startLine) { window.SCENE.checker(g, i - START, x1, y1, w1, x2, y2, w2); return; }
    const cob = z === "village" && ((i >= 30 && i < 150) || i >= 1955);
    if (cob) cobbles(g, s, x1, y1, w1, x2, y2, w2);
    if (s.torchLit) pair(g, x1, y1, w1, x2, y2, w2, 0.55, 1.0, "rgba(255,190,110,.16)");
    if (cob) { pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, "rgba(255,250,243,.75)"); lavaPatches(g, s, x1, y1, w1, x2, y2, w2); window.SCENE.marks(g, i, x1, y1, w1, x2, y2, w2); pads(g, s, x1, y1, w1, x2, y2, w2); return; }
    pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, PAINT);
    if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, PAINT);
    lavaPatches(g, s, x1, y1, w1, x2, y2, w2);
    window.SCENE.marks(g, i, x1, y1, w1, x2, y2, w2);
    pads(g, s, x1, y1, w1, x2, y2, w2);
  }
  // (round 2, Jaime's fancy roads) the tiki village's road is mossy cobbles: rows of rounded lava-stone setts, each its
  // own warm grey with a lit top, staggered row to row, green moss creeping in the joints, a flower fallen here and there
  const COB = ["#a59a98", "#b3a9a4", "#968b8c", "#bdb3ab", "#a89c94"], MOSSC = ["#6fa85a", "#86bf68", "#5e9650"];
  function cobbles(g, s, x1, y1, w1, x2, y2, w2) {
    const dy = y1 - y2, i = s.i;
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, (i % 2) ? "#6f6a5c" : "#6a6658");   // the joints, mossy dark
    if (dy < 1.1) { poly(g, x1 - w1 * 0.96, y1, x1 + w1 * 0.96, y1, x2 + w2 * 0.96, y2, x2 - w2 * 0.96, y2, COB[i % 2]); return; }
    const pa = Math.min(0.32, 1.1 / dy), ju = Math.max(0.02, 0.8 / Math.max(1, w1)), n = 8, sw = 2 / n, off = (i % 2) * sw * 0.5;
    for (let k = -1; k < n; k++) {
      const h = hsh(i * 7.3 + k * 1.9), a = Math.max(-1, -1 + k * sw + off + ju), b = Math.min(1, -1 + (k + 1) * sw + off - ju);
      if (b <= a) continue;
      quad(g, x1, y1, w1, x2, y2, w2, pa, 1, a, b, COB[(h * 41 | 0) % COB.length]);
      if (dy > 2.2) { const m = (b - a) * 0.16; quad(g, x1, y1, w1, x2, y2, w2, pa + (1 - pa) * 0.15, 0.62, a + m, b - m, "rgba(255,250,240,.2)"); quad(g, x1, y1, w1, x2, y2, w2, pa, pa + (1 - pa) * 0.2, a, b, "rgba(60,50,40,.14)"); }
      if (h > 0.55 && dy > 1.5) quad(g, x1, y1, w1, x2, y2, w2, 0, pa, a - ju, a + (b - a) * (0.3 + h * 0.5), MOSSC[k & 1 ? 0 : 1]);   // moss in the joint
      if (h < 0.22 && dy > 1.5) quad(g, x1, y1, w1, x2, y2, w2, pa, 1, b, b + ju * 2, MOSSC[2]);
      if (h > 0.97 && dy > 4) { const c = (a + b) / 2; quad(g, x1, y1, w1, x2, y2, w2, 0.35, 0.65, c - 0.04, c + 0.04, k % 2 ? "#ff4d6a" : "#fff3dc"); }   // a fallen flower
    }
  }
  // a lava bubble's patch on the road: a glowing orange pool with a dark crust rim, at one edge
  function lavaPatches(g, s, x1, y1, w1, x2, y2, w2) {
    const L = TR && TR.obstacles && TR.obstacles.list; if (!L) return;
    const z0 = s.i * TR.SEG, z1 = z0 + TR.SEG;
    for (const o of L) {
      if (o.kind !== "lava" || !o.on) continue;
      const zs = o.z - o.len / 2;
      let a = (z0 - zs) / o.len, b = (z1 - zs) / o.len;
      if (b <= 0 || a >= 1) { const LEN = TR.LEN; a = (z0 + LEN - zs) / o.len; b = (z1 + LEN - zs) / o.len; if (b <= 0 || a >= 1) { a = (z0 - LEN - zs) / o.len; b = (z1 - LEN - zs) / o.len; if (b <= 0 || a >= 1) continue; } }
      const sh = (u) => Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.35);
      const ua = clamp(a, 0, 1), ub = clamp(b, 0, 1), pa = (ua - a) / (b - a), pb = (ub - a) / (b - a);
      const ya = lerp(y1, y2, pa), yb = lerp(y1, y2, pb), xa = lerp(x1, x2, pa), xb = lerp(x1, x2, pb), wa = lerp(w1, w2, pa), wb = lerp(w1, w2, pb);
      const ha = o.w * 0.5 * sh(ua), hb = o.w * 0.5 * sh(ub), pul = 0.5 + 0.5 * Math.sin(now * 3 + o.ph);
      poly(g, xa + (o.x - ha - 0.05) * wa, ya, xa + (o.x + ha + 0.05) * wa, ya, xb + (o.x + hb + 0.05) * wb, yb, xb + (o.x - hb - 0.05) * wb, yb, "rgba(255,120,40,.35)");
      poly(g, xa + (o.x - ha - 0.02) * wa, ya, xa + (o.x + ha + 0.02) * wa, ya, xb + (o.x + hb + 0.02) * wb, yb, xb + (o.x - hb - 0.02) * wb, yb, LAVAC);
      poly(g, xa + (o.x - ha * 0.86) * wa, ya, xa + (o.x + ha * 0.86) * wa, ya, xb + (o.x + hb * 0.86) * wb, yb, xb + (o.x - hb * 0.86) * wb, yb, LAVA);
      poly(g, xa + (o.x - ha * 0.45) * wa, ya, xa + (o.x + ha * 0.45) * wa, ya, xb + (o.x + hb * 0.45) * wb, yb, xb + (o.x - hb * 0.45) * wb, yb, pul > 0.5 ? LAVAL : "#ffb040");
    }
  }
  const PADC = [GOLD, CORAL, TEAL, "#ffffff"];
  function pads(g, s, x1, y1, w1, x2, y2, w2) {
    const list = padAt.get(s.i); if (!list) return;
    for (const { p, k } of list) {
      const P = (pc, off) => [lerp(x1, x2, pc) + (p.x + off) * lerp(w1, w2, pc), lerp(y1, y2, pc)];
      const q = (pa, pb, xa, xb, col) => { const a = P(pa, xa), b = P(pa, xb), c = P(pb, xb), d = P(pb, xa); poly(g, a[0], a[1], b[0], b[1], c[0], c[1], d[0], d[1], col); };
      const hw = 0.26, e = Math.max(0.012, 0.9 / Math.max(1, w1));
      q(0, 1, -hw - e, hw + e, O);
      q(k === 0 ? 0.06 : 0, k === p.len - 1 ? 0.94 : 1, -hw, hw, "#1f9aa8");
      const lit = Math.floor(now * 9) % p.len === k;
      g.fillStyle = lit ? "#fffbe6" : PADC[k % 4]; g.beginPath();
      [[-0.17, 0.12], [0, 0.55], [0.17, 0.12], [0.17, 0.42], [0, 0.88], [-0.17, 0.42]].forEach(([u, v], n) => { const pt = P(v, u); n ? g.lineTo(pt[0], pt[1]) : g.moveTo(pt[0], pt[1]); }); g.closePath(); g.fill();
    }
  }

  // ---------- the volcano tunnels (rings drawn from the sprite pass, far to near; js/scenery-mountain.js's way) ----------
  const T_WALL = [62, 46, 54], T_LIT = [210, 96, 48], T_FAR = [30, 20, 26], T_CAL = [255, 150, 80], T_DAY = [255, 236, 200];
  // (bgfix: the old 6-piece light pools and bright/dark ring bands strobed at speed, as in the mountain tunnel: now a
  // fall every 24 pieces and a soft, low-contrast swell of light along the floor, so nothing flashes)
  const NL = 24, POOL = Array.from({ length: NL }, (_, p) => 0.44 + 0.16 * (0.5 + 0.5 * Math.cos(p / NL * Math.PI * 2)));
  const tunRoad = [], tunFloor = [], tunKerb = [];
  for (let p = 0; p < NL; p++) {
    tunRoad.push([]); tunFloor.push([]); tunKerb.push([]);
    for (let d = 0; d < 8; d++) {
      const f = d / 7 * 0.85, lit = POOL[p];
      tunRoad[p].push(rgb(mix(mix([96, 80, 84], [230, 150, 100], lit), T_FAR, f)));
      tunFloor[p].push(rgb(mix(mix([58, 44, 50], [170, 80, 44], lit), T_FAR, f)));
      tunKerb[p].push(rgb(mix(mix([150, 120, 120], [255, 190, 120], lit), T_FAR, f)));
    }
  }
  const CAMD = 1 / Math.tan(50 * Math.PI / 180);
  const distStep = (scale) => clamp(Math.floor((CAMD / Math.max(1e-6, scale) - 1500) / 4200), 0, 7);
  function tunSegment(g, s, p1, x1, y1, w1, x2, y2, w2, W) {
    const p = s.lamp || 0, d = distStep(p1.scale);
    g.fillStyle = tunFloor[p][d]; g.fillRect(0, y2, W, y1 - y2);
    pair(g, x1, y1, w1, x2, y2, w2, 1, 1.16, tunKerb[p][d]);
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, tunRoad[p][d]);
    pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, tunKerb[p][d]);
    if (Math.floor(s.i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, tunKerb[p][d]);
    if (p === 0) pair(g, x1, y1, w1, x2, y2, w2, 1.16, 1.5, rgb(mix([255, 120, 40], T_FAR, d / 7 * 0.8)));   // the lava pools at the foot of each fall
  }
  const TW = 2.8, SH = 2200, CROWN = 3900, NA = 11;
  const bufA = new Float32Array((NA + 3) * 2), bufB = new Float32Array((NA + 3) * 2);
  let farBuf = bufA, nearBuf = bufB, have = false, exitSeen = true, ringT = -1, exitArch = null, GLOW = null, BLOOM = null, BLOOMC = null, VIGN = null, PLAQUE1 = null, PLAQUE2 = null;
  function arch(buf, cx, sy, w1, vk, jit) {   // the cave's outline from the left foot, up and over, to the right foot (a little rough)
    const hw = TW * w1, sh = SH * vk, cr = (CROWN - SH) * vk;
    let n = 0; buf[n++] = cx - hw; buf[n++] = sy; buf[n++] = cx - hw * (1 + jit * 0.03); buf[n++] = sy - sh;
    for (let k = 1; k < NA; k++) { const a = Math.PI + Math.PI * k / NA, j = 1 + Math.sin(k * 2.3 + jit * 5.1) * 0.05; buf[n++] = cx + Math.cos(a) * hw * j; buf[n++] = sy - sh + Math.sin(a) * cr * j; }
    buf[n++] = cx + hw * (1 + jit * 0.03); buf[n++] = sy - sh; buf[n++] = cx + hw; buf[n++] = sy;
    return { hw, sh, cr };
  }
  const PTS = NA + 3;
  function archPath(g, buf, rev, sub) {
    if (!rev) { g.moveTo(buf[0], buf[1]); for (let k = 1; k < PTS; k++) g.lineTo(buf[k * 2], buf[k * 2 + 1]); }
    else { const L = PTS - 1; if (sub) g.moveTo(buf[L * 2], buf[L * 2 + 1]); for (let k = L; k >= 0; k--) g.lineTo(buf[k * 2], buf[k * 2 + 1]); }
  }
  function ringColour(sp, scale) {
    const lit = sp.lamp ? 0.66 : 0.46 + 0.14 * (0.5 + 0.5 * Math.cos((sp.ph || 0) / NL * Math.PI * 2));   // a soft swell, no bands
    const f = clamp((CAMD / Math.max(1e-6, scale) - 1500) / 34000, 0, 1) * 0.85;
    let c = mix(mix(T_WALL, T_LIT, lit * 0.6), T_FAR, f);
    if (sp.toExit < 14) c = mix(c, sp.which === 1 ? T_CAL : T_DAY, (1 - sp.toExit / 14) * 0.7);
    return rgb(c);
  }
  function ring(g, sp, sx, sy, ww, clip, t, DPR, portal) {
    if (t !== ringT) { ringT = t; have = false; exitSeen = !!exitArch; exitArch = null; }
    if (!sp.lamp && !sp.exit && !portal && ww < 40) return;
    const cw = g.canvas.width / DPR, chh = g.canvas.height / DPR, hz = Math.round(chh * 0.42);
    const w1 = ww, vk = w1 / (1300 * cw / 2) * (chh - hz), jit = ((sp.toExit * 7.3) % 1);
    const sz = arch(nearBuf, sx, sy, w1, vk, portal ? 0 : jit);
    const scale = w1 / (1300 * cw / 2);
    if (sp.exit) exitArch = { x: sx, y: sy - sz.sh * 0.7, r: sz.hw * 1.3, which: sp.which };
    const clipIt = clip < sy - 1;
    if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, cw + 40, clip + 20); g.clip(); }
    if (sp.exit && !portal) {   // the far end's opening: the caldera's glow from outside it, the daylight from inside the caldera
      const other = sp.which === 1 ? mode !== "cal" : mode === "cal" && !inTun;
      if (other) { g.beginPath(); archPath(g, nearBuf, false); g.closePath(); g.fillStyle = sp.which === 1 ? "#ff9a4a" : "#ffe7b8"; g.fill(); }
    }
    if (have && sy - sz.sh - sz.cr < chh + 50) {
      g.beginPath(); archPath(g, nearBuf, false); archPath(g, farBuf, true); g.closePath();
      g.fillStyle = ringColour(sp, scale); g.fill();
      if (sp.lamp && w1 > 1.2) {   // a rocky rib, and lava falls glowing down both walls into pools
        g.beginPath(); archPath(g, nearBuf, false); g.strokeStyle = "rgba(50,28,30,.45)"; g.lineWidth = Math.max(1, w1 * 0.04); g.stroke();   // a soft rib
        const fw = Math.max(0.8, sz.hw * 0.032);
        const pick = Math.round(sp.toExit / 3) % 3;   // one wall or the other, now and then both
        for (const sd of [-1, 1]) {   // a stream of lava trickling down the wall from a crack, into a pool on the floor
          if ((pick === 0 && sd > 0) || (pick === 1 && sd < 0)) continue;
          const ids = sd < 0 ? [3, 2, 1, 1, 0] : [NA - 1, NA, NA + 1, NA + 1, NA + 2], P = ids.map((n) => [sx + (nearBuf[n * 2] - sx) * 0.965, nearBuf[n * 2 + 1]]);
          if (Math.max(P[0][0], P[4][0]) + fw * 6 < 0 || Math.min(P[0][0], P[4][0]) - fw * 6 > cw) continue;
          const gs = sz.hw * 0.42; g.globalAlpha = 0.55; g.drawImage(GLOW, P[3][0] - gs, P[3][1] - gs * 0.6, gs * 2, gs * 2); g.globalAlpha = 1;
          const wig = Math.sin(t * 3 + sp.toExit) * fw * 0.3;
          const line = (col, lw) => { g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (let n = 1; n < 5; n++) g.lineTo(P[n][0] + (n % 2 ? wig : -wig), P[n][1]); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); };
          g.lineCap = "round"; g.lineJoin = "round";
          if (fw > 1.5) line(LAVAC, fw * 2.9);
          line(LAVA, fw * 2); line(LAVAL, Math.max(0.6, fw * 0.7));
          ell(g, P[4][0], sy, fw * 4, Math.max(1, fw * 1.1)); g.fillStyle = LAVA; g.fill();   // its pool at the foot
          if (fw > 1.2) for (let j = 0; j < 3; j++) {   // bright lumps running down it
            const q = mod(t * 0.55 + j / 3 + sp.toExit * 0.13, 1) * 4, n = Math.floor(q), f = q - n, bx = lerp(P[n][0], P[n + 1][0], f), by = lerp(P[n][1], P[n + 1][1], f);
            circ(g, bx, by, fw * 0.85); g.fillStyle = "#fff0b0"; g.fill();
          }
        }
      }
    }
    if (portal) drawPortal(g, sx, sy, sz, w1, cw, sp.which);
    if (clipIt) g.restore();
    const tmp = farBuf; farBuf = nearBuf; nearBuf = tmp; have = true;
  }
  // (Mr. Picky round 1) the tunnel mouth's rock face, baked: craggy blocks of black lava rock with lit lips, pores and
  // strata, and real glowing fissures (tapered, bold, branching) instead of thin squiggles. 1400 x 700 spans the face's
  // box: x from -4.4 to 4.4 arch half-widths, y from 1.7 arch heights up down to the ground (PF.cracks: u, v0, v1).
  const PF = { w: 1400, h: 700, cracks: [[0.17, 0.47, 0.82], [0.32, 0.18, 0.4], [0.665, 0.12, 0.36], [0.8, 0.38, 0.8], [0.06, 0.62, 0.95], [0.93, 0.6, 0.95]] };
  function fissure(g, pts, wmax, glowA) {
    const L = [], R = [];
    for (let k = 0; k < pts.length; k++) {
      const q = k / (pts.length - 1), w = wmax * Math.pow(Math.sin(Math.PI * Math.min(0.97, Math.max(0.03, q))), 0.8);
      const [ax, ay] = pts[Math.max(0, k - 1)], [bx, by] = pts[Math.min(pts.length - 1, k + 1)], d = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / d, ny = (bx - ax) / d;
      L.push([pts[k][0] + nx * w, pts[k][1] + ny * w]); R.push([pts[k][0] - nx * w, pts[k][1] - ny * w]);
    }
    const shape = (f) => { g.beginPath(); L.forEach(([x, y], k) => { const [px, py] = pts[k]; const X = px + (x - px) * f, Y = py + (y - py) * f; k ? g.lineTo(X, Y) : g.moveTo(X, Y); }); for (let k = R.length - 1; k >= 0; k--) { const [px, py] = pts[k], [x, y] = R[k]; g.lineTo(px + (x - px) * f, py + (y - py) * f); } g.closePath(); };
    g.globalAlpha = glowA; shape(3.2); g.fillStyle = "rgba(255,110,40,.5)"; g.fill(); g.globalAlpha = 1;
    shape(1.35); g.fillStyle = "#2a1a1e"; g.fill();
    shape(1); g.fillStyle = LAVAD; g.fill(); shape(0.62); g.fillStyle = LAVA; g.fill(); shape(0.26); g.fillStyle = LAVAL; g.fill();
  }
  function portalFace() {
    return bake(PF.w, PF.h, (g) => {
      g.fillStyle = ROCK; g.fillRect(0, 0, PF.w, PF.h);
      seed = 171;
      for (let y = -20, row = 0; y < PF.h; row++) {   // craggy blocks, row by row
        const bh = 70 + rnd() * 60;
        for (let x = -40 - (row % 2) * 70; x < PF.w;) {
          const bw = 110 + rnd() * 170, pts = [];
          for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, r = 0.86 + rnd() * 0.2; pts.push([x + bw / 2 + Math.cos(a) * bw * 0.5 * r, y + bh / 2 + Math.sin(a) * bh * 0.55 * r]); }
          const tone = [ROCK, ROCKL, ROCKD, "#544a5c"][(rnd() * 4) | 0];
          const blk = () => { g.beginPath(); pts.forEach(([px, py], n) => (n ? g.lineTo(px, py) : g.moveTo(px, py))); g.closePath(); };
          blk(); g.fillStyle = tone; g.fill();
          g.save(); blk(); g.clip(); g.fillStyle = "rgba(255,255,255,.1)"; g.fillRect(x, y, bw, bh * 0.28); g.fillStyle = "rgba(20,10,25,.22)"; g.fillRect(x + bw * 0.62, y, bw, bh);
          for (let k = 0; k < 4; k++) { circ(g, x + rnd() * bw, y + rnd() * bh, 2 + rnd() * 5); g.fillStyle = "rgba(25,18,30,.5)"; g.fill(); }
          g.restore();
          blk(); g.strokeStyle = "rgba(24,14,26,.75)"; g.lineWidth = 5; g.stroke();
          x += bw * 0.92;
        }
        y += bh * 0.86;
      }
      for (const [u, v0, v1] of PF.cracks) {   // the fissures, each with a little branch off its middle
        const pts = []; let x = u * PF.w, y = v0 * PF.h; const n = 7;
        for (let k = 0; k <= n; k++) { pts.push([x, y]); x += (rnd() - 0.5) * 38 + (u < 0.5 ? 4 : -4); y += (v1 - v0) * PF.h / n; }
        fissure(g, pts, 14 + rnd() * 6, 0.8);
        const m = pts[3], b = [[m[0], m[1]], [m[0] + 40 * (u < 0.5 ? 1 : -1), m[1] + 34], [m[0] + 70 * (u < 0.5 ? 1 : -1), m[1] + 80]]; fissure(g, b, 7, 0.6);
      }
    }, 1);
  }
  // a tunnel mouth: a craggy black-rock face with glowing seams, ferns and flowers on the outer one, a carved tiki face
  // over the arch, a name plaque and two torches (their flames live)
  function drawPortal(g, sx, sy, sz, w1, cw, which) {
    const hw = sz.hw, top = sz.sh + sz.cr, L = Math.max(1, w1 * 0.06);
    const z = CAMD / Math.max(1e-6, w1 / (1300 * cw / 2)), pa = clamp((40000 - z) / 9000, 0, 1);
    if (which === 1 && SPR && SPR.vfar && pa > 0.01) {   // the volcano's summit cone towering over the mouth
      const pw = hw * 7.2, ph = pw * VF.h / VF.w;
      g.save(); g.beginPath(); g.rect(-20, -20, cw + 40, sy + 22); archPath(g, nearBuf, true, true); g.closePath(); g.clip("evenodd");
      g.globalAlpha = pa; g.drawImage(A.pick(SPR.vfar, pw * DPRn), sx - pw * 0.5, sy - ph * 0.92, pw, ph); g.globalAlpha = 1; g.restore();
    }
    g.beginPath();
    g.moveTo(sx - hw * 4.4, sy + 2); g.lineTo(sx - hw * 3.6, sy - top * 0.8); g.lineTo(sx - hw * 2.8, sy - top * 1.1); g.lineTo(sx - hw * 2.0, sy - top * 1.05);
    g.lineTo(sx - hw * 1.1, sy - top * 1.6); g.lineTo(sx, sy - top * 1.45); g.lineTo(sx + hw * 1.1, sy - top * 1.7); g.lineTo(sx + hw * 2.2, sy - top * 1.2);
    g.lineTo(sx + hw * 3.2, sy - top * 1.25); g.lineTo(sx + hw * 4.4, sy + 2); g.closePath();
    archPath(g, nearBuf, true, true); g.closePath();
    g.fillStyle = which === 1 ? "#4a4252" : "#3a3140"; g.fill("evenodd");
    // the face's texture: the baked craggy rock and its glowing fissures, clipped to the face, pulsing glow over the cracks
    const fx0 = sx - hw * 4.4, fy0 = sy - top * 1.7, fw = hw * 8.8, fh = top * 1.7;
    if (SPR && SPR.vo_pface && hw > 2) {
      g.save(); g.clip("evenodd");
      g.drawImage(A.pick(SPR.vo_pface, fw * DPRn), fx0, fy0, fw, fh);
      if (which === 2) { g.fillStyle = "rgba(20,12,20,.25)"; g.fillRect(fx0, fy0, fw, fh); }
      const pul = 0.5 + 0.5 * Math.sin(now * 2.4);
      for (const [u, v0, v1] of PF.cracks) { const r = hw * 0.55; g.globalAlpha = 0.25 + 0.3 * pul; g.drawImage(GLOW, fx0 + u * fw - r, fy0 + (v0 + v1) / 2 * fh - r * 1.4, r * 2, r * 2.8); }
      g.globalAlpha = 1; g.restore();
    }
    g.beginPath();
    g.moveTo(sx - hw * 4.4, sy + 2); g.lineTo(sx - hw * 3.6, sy - top * 0.8); g.lineTo(sx - hw * 2.8, sy - top * 1.1); g.lineTo(sx - hw * 2.0, sy - top * 1.05);
    g.lineTo(sx - hw * 1.1, sy - top * 1.6); g.lineTo(sx, sy - top * 1.45); g.lineTo(sx + hw * 1.1, sy - top * 1.7); g.lineTo(sx + hw * 2.2, sy - top * 1.2);
    g.lineTo(sx + hw * 3.2, sy - top * 1.25); g.lineTo(sx + hw * 4.4, sy + 2); g.closePath();
    archPath(g, nearBuf, true, true); g.closePath(); g.strokeStyle = O; g.lineWidth = L; g.stroke();
    // the rough stone arch round the mouth
    const outer = new Float32Array(nearBuf.length);
    arch(outer, sx, sy, w1 * 1.12, sz.cr / (CROWN - SH) * 1.06, 0);
    g.beginPath(); archPath(g, outer, false); archPath(g, nearBuf, true); g.closePath(); g.fillStyle = which === 1 ? "#6a6072" : "#5a5062"; g.fill(); g.strokeStyle = O; g.lineWidth = L; g.stroke();
    for (let k = 1; k < NA; k++) { g.beginPath(); g.moveTo(nearBuf[(k + 1) * 2], nearBuf[(k + 1) * 2 + 1]); g.lineTo(outer[(k + 1) * 2], outer[(k + 1) * 2 + 1]); g.lineWidth = L * 0.6; g.stroke(); }
    // ferns and hibiscus on the outer face
    if (which === 1 && SPR && SPR.vfern && hw > 6) for (const [dx, dy, s] of [[-3.0, 0.75, 0.7], [-2.2, 0.98, 0.55], [2.0, 1.08, 0.6], [3.0, 1.15, 0.7], [-3.8, 0.12, 0.9], [3.8, 0.1, 0.9]]) {
      const pw = hw * 0.55 * s, ph = pw * SPR.vfern[0].height / SPR.vfern[0].width; g.drawImage(A.pick(SPR.vfern, pw * DPRn), sx + dx * hw - pw / 2, sy - top * dy - ph, pw, ph);
    }
    // the plaque and the carved tiki face over it
    const pw = hw * 1.0, ph = pw * 0.26, plq = which === 1 ? PLAQUE1 : PLAQUE2;
    if (pw > 8) g.drawImage(A.pick(plq, pw * DPRn), sx - pw / 2, sy - top * 1.1 - ph, pw, ph);
    const R = hw * 0.34, cy = sy - top * 1.1 - ph - R * 1.15;
    if (R > 3 && SPR && SPR.tikihead) { const tw = R * 2.2, th = tw * SPR.tikihead[0].height / SPR.tikihead[0].width; g.drawImage(A.pick(SPR.tikihead, tw * DPRn), sx - tw / 2, cy - th * 0.5, tw, th); }
    // two torches either side of the mouth
    if (hw > 4) for (const sd of [-1, 1]) {
      const bx = sx + sd * hw * 1.3, th = top * 0.62, tw = th * TORCH.w / TORCH.h;
      if (SPR && SPR.torch) g.drawImage(A.pick(SPR.torch, tw * DPRn), bx - tw / 2, sy - th, tw, th);
      flame(g, bx, sy - th + th * (TORCH.flame[1] / TORCH.h), tw * 0.6, now, sd * 3);
    }
  }

  // ---------- the bridge cables (drawn from the sprite pass, far to near) ----------
  const ROPE = "#e0b878", HANG = "#c99a5a";
  let cT = -1; const prev = [];
  function cable(g, sp, sx, sy, ww, clip, t, draw, SP) {
    if (t !== cT) { cT = t; prev.length = 0; }
    const B = TR.bridges[sp.b], rw = ww * 1300 / WW[sp.kind], vk = ww / WW[sp.kind], P = prev[sp.b];
    if (!sp.tower && !sp.anchor && rw < 4 && sp.n % 6 !== 1) return;
    if (sp.tower) {
      const a = nearFade(sp, 3, 9);
      if (a > 0) {
        g.globalAlpha = a; draw(SP.vtower, sx, sy, ww, clip);
        const u = ww / 760, top = sy - ww * 1250 / 760, cl = KIT().clipTo(g, clip);
        for (const [fx, fy] of VT.flames) flame(g, sx + (fx - 380) * u, top + fy * u, 60 * u, t, fx);
        if (cl) g.restore();
        g.globalAlpha = 1;
      }
    }
    const wob = !sp.tower && !sp.anchor ? Math.sin(t * 1.4 + sp.n * 0.25) * 50 : 0;
    const off = B.cx * rw, yT = sy - (sp.h + wob) * vk, yR = sy - B.rail * vk, xl = sx - off, xr = sx + off;
    const clipIt = clip < sy - 1;
    if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, g.canvas.width / DPRn + 40, clip + 20); g.clip(); }
    g.lineCap = "round";
    if (!sp.tower && !sp.anchor && rw > 2.5) { g.beginPath(); g.moveTo(xl, sy); g.lineTo(xl, yT); g.moveTo(xr, sy); g.lineTo(xr, yT); g.strokeStyle = HANG; g.lineWidth = Math.max(0.7, rw * 0.022); g.stroke(); }
    if (P) {
      const lw = Math.max(1.2, (rw + P.rw) / 2 * 0.07);
      g.beginPath(); g.moveTo(P.xl, P.yT); g.lineTo(xl, yT); g.moveTo(P.xr, P.yT); g.lineTo(xr, yT);
      g.strokeStyle = O; g.lineWidth = lw + Math.max(1, lw * 0.6); g.stroke(); g.strokeStyle = ROPE; g.lineWidth = lw; g.stroke();
      if (!sp.tower && !P.tower) {   // the hand rail: a bamboo pole
        g.beginPath(); g.moveTo(P.xl, P.yR); g.lineTo(xl, yR); g.moveTo(P.xr, P.yR); g.lineTo(xr, yR);
        g.strokeStyle = O; g.lineWidth = Math.max(1.2, rw * 0.05); g.stroke(); g.strokeStyle = BAMB; g.lineWidth = Math.max(0.8, rw * 0.032); g.stroke();
      }
    }
    if (!sp.tower && !sp.anchor && rw > 2) for (const x of [xl, xr]) { g.beginPath(); g.moveTo(x, sy); g.lineTo(x, yR); g.strokeStyle = BAMBD; g.lineWidth = Math.max(0.8, rw * 0.03); g.stroke(); }
    if (sp.anchor) for (const x of [xl, xr]) draw(SP.vanchor, x, sy, rw * 520 / 1300, clip);
    if (!sp.tower && !sp.anchor && sp.n % 8 === 3 && rw > 3) {   // a flower lei hanging off the cable here and there, swaying
      const s = Math.max(3, rw * 0.1), sw = Math.sin(t * 1.6 + sp.n) * s * 0.2;
      for (const x of [xl, xr]) { g.beginPath(); g.moveTo(x, yT); g.lineTo(x + sw, yT + s * 0.8); g.strokeStyle = G2; g.lineWidth = Math.max(0.8, s * 0.08); g.stroke(); g.drawImage(A.pick(SPR.vflower, s * DPRn), x + sw - s / 2, yT + s * 0.6, s, s); }
    }
    if (clipIt) g.restore();
    prev[sp.b] = { xl, xr, yT, yR, rw, tower: !!sp.tower };
  }

  // ---------- moving things by the road (returns true if it drew the sprite itself) ----------
  function ahead(sp) {
    const R = window.__racer, me = R && R.player && R.player(); if (!me || !TR || sp.seg == null) return 999;
    const d = mod(sp.seg - TR.at(me.z).i, TR.N); return d > TR.N / 2 ? d - TR.N : d;
  }
  const nearFade = (sp, d0, d1) => clamp((ahead(sp) - d0) / (d1 - d0), 0, 1);
  // a flame: a teardrop of gold with an orange heart, flickering, a soft glow round it
  function flame(g, x, y, s, t, ph) {
    if (s < 1) return;
    const f = 1 + Math.sin(t * 13 + ph) * 0.12 + Math.sin(t * 21 + ph * 2) * 0.08, sw = Math.sin(t * 7 + ph) * s * 0.14;
    if (GLOW) { const gr = s * 2.4; g.globalAlpha = (g.globalAlpha || 1) * (0.55 + 0.1 * Math.sin(t * 9 + ph)); g.drawImage(GLOW, x - gr, y - s * 1.1 - gr, gr * 2, gr * 2); g.globalAlpha = 1; }
    const tear = (k, col) => { g.beginPath(); g.moveTo(x - s * 0.45 * k, y); g.quadraticCurveTo(x - s * 0.6 * k, y - s * 0.6 * k, x + sw, y - s * 1.8 * f * k); g.quadraticCurveTo(x + s * 0.6 * k, y - s * 0.6 * k, x + s * 0.45 * k, y); g.closePath(); g.fillStyle = col; g.fill(); };
    tear(1, "#ffb43c"); if (s > 4) { g.lineWidth = Math.max(1, s * 0.1); g.strokeStyle = O; g.stroke(); } tear(0.6, "#ff7a3c"); tear(0.3, "#ffe9a0");
  }
  function sway(g, m, sx, sy, w, clip, k) {
    const h = w * m[0].height / m[0].width;
    if (sy - h > clip || w < 1.5 || sx + w < 0 || sx - w > g.canvas.width / DPRn) return;
    const clipIt = clip < sy; if (clipIt) { g.save(); g.beginPath(); g.rect(sx - w * 2, sy - h * 2, w * 4, clip - sy + h * 2); g.clip(); }
    g.save(); g.translate(sx, sy); g.transform(1, 0, k, 1, 0, 0); g.drawImage(A.pick(m, w * DPRn), -w / 2, -h, w, h); g.restore();
    if (clipIt) g.restore();
  }
  function puffAt(g, x, y, r, a) { g.globalAlpha = a; g.drawImage(SPR.vpuff, x - r, y - r * 0.87, r * 2, r * 1.75); g.globalAlpha = 1; }
  function steam(g, x, y, s, t, ph, n) { for (let j = 0; j < (n || 3); j++) { const q = mod(t * 0.4 + j / (n || 3) + ph, 1); puffAt(g, x + Math.sin(q * 5 + j + ph) * s * 0.4, y - q * s * 3.4, s * (0.35 + q * 0.75), 0.8 * (1 - q)); } }
  // (fence sweep) roadside fences run ALONG the road's edge, post to post (js/scenery.js KIT.fence), not as pictures facing you
  const FENCES = { vbrail: { kinds: ["vbrail"], W: 900, h: 380, pw: 65, post: BAMBD, cap: null, every: 3, rails: [[310, 50, BAMB, 0], [175, 50, BAMB, 0]] } };
  function special(g, sp, sx, sy, ww, clip, t, draw, SP, DPR) {
    const k = sp.kind;
    if (FENCES[sp.kind]) return window.SCENE.kit.fence(g, sp, sx, sy, ww, clip, FENCES[sp.kind]);
    DPRn = DPR;
    if (k === "vtun") { ring(g, sp, sx, sy, ww, clip, t, DPR, false); return true; }
    if (k === "vportal") { ring(g, sp, sx, sy, ww, clip, t, DPR, true); return true; }
    if (k === "vhang" || k === "vanchor" || k === "vtower") { cable(g, sp, sx, sy, ww, clip, t, draw, SP); return true; }
    if (k === "palm0" || k === "palm1" || k === "palm2") { sway(g, SP[k], sx, sy, ww, clip, Math.sin(t * 1.1 + sp.ph) * 0.05 + Math.sin(t * 2.3 + sp.ph) * 0.015); return true; }
    if (k === "hibis" || k === "vfern" || k === "monst" || k === "plum") { sway(g, SP[k], sx, sy, ww, clip, Math.sin(t * 1.5 + (sp.ph || 0)) * (k === "plum" ? 0.025 : 0.05)); return true; }
    if (k === "vjtree0" || k === "vjtree1") { sway(g, SP[k], sx, sy, ww, clip, Math.sin(t * 0.9 + (sp.ph || 0)) * 0.018); return true; }
    if (k === "torch") {   // a tiki torch: the flame flickering, its warm glow
      draw(SP.torch, sx, sy, ww, clip);
      const h = ww * TORCH.h / TORCH.w, u = ww / TORCH.w, fy = sy - h + TORCH.flame[1] * u;
      if (fy < clip && ww > 1.5) flame(g, sx, fy, ww * 0.42, t, sp.ph || 0);
      return true;
    }
    if (k === "vturtle") {   // a sea turtle: on the sand, plodding along; in the shallows, paddling with its back out of the water
      const m = SP[(sp.dir || 1) > 0 ? "vturtleR" : "vturtleL"], h = ww * TT.h / TT.w; if (!m || sy - h > clip || ww < 1.5) return true;
      const swim = sp.mode === "swim", q = t * (swim ? 0.9 : 1.6) + sp.ph, step = Math.sin(q * 2.4);
      const dx = (swim ? Math.sin(q * 0.25) * 0.9 : mod(q * 0.04, 1) * 1.2 - 0.6) * ww * (sp.dir || 1), bob = swim ? Math.sin(q * 1.3) * h * 0.06 : Math.abs(step) * h * 0.03;
      const x = sx + dx, rot = swim ? Math.sin(q * 1.3) * 0.06 : step * 0.03;
      const clipY = swim ? Math.min(clip, sy - h * 0.25) : clip;   // swimming: the water hides its lower half
      if (ww < 12) { draw(m, x, sy - bob, ww, clipY); return true; }
      g.save(); g.beginPath(); g.rect(x - ww * 2, sy - h * 3, ww * 4, clipY - (sy - h * 3)); g.clip();
      g.translate(x, sy - bob); g.rotate(rot); g.drawImage(A.pick(m, ww * DPR), -ww / 2, -h, ww, h); g.restore();
      if (swim && sy - h * 0.25 < clip) {   // ripples round it
        const rp = mod(t * 0.8 + sp.ph, 1); g.strokeStyle = `rgba(242,255,251,${(0.9 * (1 - rp)).toFixed(2)})`; g.lineWidth = Math.max(1, ww * 0.02);
        g.beginPath(); g.ellipse(x, sy - h * 0.25, ww * (0.4 + rp * 0.3), h * (0.05 + rp * 0.04), 0, 0, Math.PI * 2); g.stroke();
      }
      return true;
    }
    if (k === "vboat" || k === "outrig") {   // a canoe bobbing on the water
      const m = SP.canoe, w = ww, h = w * 260 / 700, b = Math.sin(t * 1.6 + (sp.ph || 0)) * h * 0.08, r = Math.sin(t * 1.1 + (sp.ph || 0)) * 0.05;
      if (sy - h > clip || w < 1.5) return true;
      const clipY = Math.min(clip, sy - h * 0.12);
      g.save(); g.beginPath(); g.rect(sx - w, sy - h * 3, w * 2, clipY - (sy - h * 3)); g.clip(); g.translate(sx, sy + b); g.rotate(r); g.drawImage(A.pick(m, w * DPR), -w / 2, -h, w, h); g.restore();
      if (w > 10 && sy - h * 0.12 < clip) { g.strokeStyle = "rgba(242,255,251,.8)"; g.lineWidth = Math.max(1, w * 0.012); g.beginPath(); g.ellipse(sx, sy - h * 0.12, w * 0.5, h * 0.06, 0, 0, Math.PI * 2); g.stroke(); }
      return true;
    }
    if (k === "wave") {   // a wave breaking on the reef: curling, its spray flying
      const f = mod(Math.floor(t * 3 + (sp.ph || 0) * 3), 3); draw(SP["wave" + f], sx, sy, ww, clip);
      const h = ww * 300 / 640, u = ww / 640;
      if (ww > 20 && sy - h < clip) for (let j = 0; j < 3; j++) { const q = mod(t * 0.9 + j / 3 + sp.ph, 1); puffAt(g, sx + (-60 + j * 70) * u, sy - h * 0.6 - q * 90 * u, (30 + q * 40) * u, 0.85 * (1 - q)); }
      return true;
    }
    if (k === "lbub") {   // a bubble in the lava lake: swelling, glowing, popping into a ring of drops
      const q = mod(t * 0.45 + sp.ph, 1), r = ww * 0.18 * Math.min(1, q / 0.75);
      if (ww < 2 || sy - r * 2 > clip) return true;
      g.save(); if (clip < sy) { g.beginPath(); g.rect(sx - ww, sy - ww * 2, ww * 2, clip - sy + ww * 2); g.clip(); }
      if (q < 0.78) { g.beginPath(); g.arc(sx, sy, r, Math.PI, 0); g.closePath(); g.fillStyle = LAVA; g.fill(); g.lineWidth = Math.max(0.8, r * 0.12); g.strokeStyle = LAVAC; g.stroke(); g.beginPath(); g.arc(sx - r * 0.3, sy - r * 0.45, r * 0.2, 0, Math.PI * 2); g.fillStyle = LAVAL; g.fill(); }
      else { const p = (q - 0.78) / 0.22; g.fillStyle = LAVAL; g.globalAlpha = 1 - p; for (let j = 0; j < 6; j++) { const a = Math.PI + j / 5 * Math.PI; g.beginPath(); g.arc(sx + Math.cos(a) * ww * 0.2 * (0.5 + p), sy + Math.sin(a) * ww * 0.2 * (0.4 + p) - Math.sin(p * Math.PI) * ww * 0.1, Math.max(0.8, ww * 0.03), 0, Math.PI * 2); g.fill(); } }
      g.restore();
      return true;
    }
    if (k === "vent") {   // a steam vent: a slit glowing, steam curling up
      draw(SP.vent, sx, sy, ww, clip);
      const h = ww * 170 / 300, u = ww / 300;
      if (ww > 6 && sy - h < clip) steam(g, sx, sy - h + 60 * u, (sp.small ? 50 : 70) * u, t, sp.ph || 0, 3);
      return true;
    }
    if (k === "lrock0" || k === "lrock1") {   // a lava-field rock: its seams glow brighter and dimmer
      draw(SP[k], sx, sy, ww, clip);
      const h = ww * 340 / 460; if (ww < 16 || sy - h > clip) return true;
      const pul = 0.5 + 0.5 * Math.sin(t * 1.8 + (sp.ph || 0)), gs = ww * 0.35;
      g.globalAlpha = 0.25 + 0.35 * pul; g.drawImage(GLOW, sx - gs, sy - h * 0.55 - gs, gs * 2, gs * 2); g.globalAlpha = 1;
      return true;
    }
    if (k === "puffc") {   // a cloud drifting by at your height, up the spiral
      if (!sky) return true;
      const cl = sky.clouds[3], cw = ww, dx = Math.sin(t * 0.2 + sp.ph) * ww * 0.08, ch = cw * cl.img.height / cl.img.width;
      if (sy - ch * 2 > clip) return true;
      g.globalAlpha = 0.9; g.drawImage(cl.img, sx - cw / 2 + dx, sy - ch * 2.2, cw, ch); g.globalAlpha = 1;
      return true;
    }
    if (k === "lei") {   // lei garlands over the road: swaying, easing out as you pass under
      const a = nearFade(sp, 1, 8); if (a <= 0) return true;
      g.globalAlpha = a; draw(SP["lei_" + mod(Math.floor(t * 5 + sp.ph), 3)], sx, sy, ww, clip); g.globalAlpha = 1;
      return true;
    }
    if (k === "parch") {   // a palm arch over the road, easing out as you pass under it
      const a = Math.min(KIT().fade(sp), nearFade(sp, 2, 7)); if (a <= 0) return true;
      g.globalAlpha = a; sway(g, SP.parch, sx, sy, ww, clip, Math.sin(t * 0.9 + (sp.ph || 0)) * 0.01); g.globalAlpha = 1;
      return true;
    }
    if (k === "tgate") {   // THE TIKI GATE: the torches on top flickering; it eases out as you drive under its beam
      const a = Math.min(KIT().fade(sp), nearFade(sp, 2, 6)); if (a <= 0) return true;
      const h = ww * TG.h / TG.w, top = sy - h, u = ww / TG.w;
      g.globalAlpha = a; draw(SP.tgate, sx, sy, ww, clip);
      const cl = KIT().clipTo(g, clip);
      for (const [fx, fy] of TG.flames) { g.globalAlpha = a; flame(g, sx + (fx - TG.w / 2) * u, top + fy * u + 12 * u, 64 * u, t, fx); }
      if (cl) g.restore();
      g.globalAlpha = 1;
      return true;
    }
    if (k === "tclock") {   // THE TIKI CLOCK TOWER: the real time on its clock, the torch bowls flickering, the sun frame twinkling
      const a = KIT().fade(sp); if (a <= 0) return true;
      const h = ww * TC.h / TC.w, top = sy - h, u = ww / TC.w;
      g.globalAlpha = a; draw(SP.tclock, sx, sy, ww, clip);
      const cl = KIT().clipTo(g, clip);
      KIT().clock(g, SP.vclk, sx + (TC.clock[0] - TC.w / 2) * u, top + TC.clock[1] * u, TC.clock[2] * u);
      for (const [fx, fy] of TC.flames) flame(g, sx + (fx - TC.w / 2) * u, top + fy * u + 6 * u, 50 * u, t, fx);
      const q = Math.sin(t * 1.7); if (q > 0.5 && SP.vtw) { const r = (40 + 70 * (q - 0.5)) * u; g.drawImage(SP.vtw, sx + 60 * u - r, top + (TC.clock[1] - 150) * u - r, r * 2, r * 2); }
      if (cl) g.restore();
      g.globalAlpha = 1;
      return true;
    }
    if (k === "shack") {   // the surf shack: its clock tells the time too
      const a = KIT().fade(sp); if (a <= 0) return true;
      const h = ww * SHK.h / SHK.w, top = sy - h, u = ww / SHK.w;
      g.globalAlpha = a; draw(SP.shack, sx, sy, ww, clip);
      const cl = KIT().clipTo(g, clip);
      KIT().clock(g, SP.vclk, sx + (SHK.clock[0] - SHK.w / 2) * u, top + SHK.clock[1] * u, SHK.clock[2] * u);
      if (cl) g.restore();
      g.globalAlpha = 1;
      return true;
    }
    if (k === "lhouse") {   // the lighthouse: its beam sweeping round over the sea
      const a = KIT().fade(sp); if (a <= 0) return true;
      const h = ww * LH.h / LH.w, top = sy - h, u = ww / LH.w, lx = sx + (LH.lamp[0] - LH.w / 2) * u, ly = top + LH.lamp[1] * u;
      g.globalAlpha = a; draw(SP.lhouse, sx, sy, ww, clip);
      const cl = KIT().clipTo(g, clip);
      const ang = t * 1.3, c = Math.cos(ang), len = ww * 3.2 * (0.35 + 0.65 * Math.abs(c)), dir = c >= 0 ? 1 : -1, spread = ww * 0.16;
      g.globalAlpha = a * (0.22 + 0.25 * Math.abs(Math.sin(ang))); g.fillStyle = "#fff4c0";
      g.beginPath(); g.moveTo(lx, ly - 10 * u); g.lineTo(lx + dir * len, ly - spread - 30 * u); g.lineTo(lx + dir * len, ly + spread); g.lineTo(lx, ly + 10 * u); g.closePath(); g.fill();
      g.globalAlpha = a * 0.8; const gs = ww * 0.3; g.drawImage(BLOOM, lx - gs, ly - gs, gs * 2, gs * 2);
      if (cl) g.restore();
      g.globalAlpha = 1;
      return true;
    }
    if (k === "wfall") {   // the waterfall: light running down it, mist puffs at its foot
      const a = KIT().fade(sp); if (a <= 0) return true;
      const h = ww * WF.h / WF.w, top = sy - h, u = ww / WF.w, x0 = sx - ww / 2;
      g.globalAlpha = a; draw(SP.wfall, sx, sy, ww, clip);
      const cl = KIT().clipTo(g, clip), fl = (WF.foot - WF.top) * u;
      for (let j = 0; j < 8; j++) { const q = mod(t * 1.1 + j / 8, 1), lx = x0 + (WF.x0 + 20 + (j * 31) % (WF.x1 - WF.x0 - 40)) * u, ly = top + WF.top * u + q * fl * 0.9; g.fillStyle = j % 2 ? "rgba(255,255,255,.75)" : "rgba(200,245,252,.85)"; rr(g, lx, ly, 22 * u, fl * 0.14, 11 * u); g.fill(); }
      for (let j = 0; j < 7; j++) { const q = mod(t * 0.6 + j / 7, 1); puffAt(g, x0 + (620 + j * 60 + Math.sin(j * 2.3) * 40) * u, top + (WF.foot - 10 - q * 200) * u, (50 + q * 90) * u, a * 0.9 * (1 - q)); }
      if (cl) g.restore();
      g.globalAlpha = 1;
      return true;
    }
    if (k === "lfall" || k === "lflow") {   // a lava fall or a cinder cone's stream: bright lumps running down, a pulsing glow, sparks
      const a = KIT().fade(sp); if (a <= 0) return true;
      const fall = k === "lfall", D = fall ? LF : { w: 900, h: 700, x0: 410, x1: 490, top: 168, foot: 640 };
      const h = ww * D.h / D.w, top = sy - h, u = ww / D.w, x0 = sx - ww / 2;
      g.globalAlpha = a; draw(SP[k], sx, sy, ww, clip);
      const cl = KIT().clipTo(g, clip), fl = (D.foot - D.top) * u;
      const gs = ww * 0.4; g.globalAlpha = a * (0.35 + 0.2 * Math.sin(t * 2.2 + sp.ph)); g.drawImage(GLOW, x0 + (D.x0 + D.x1) / 2 * u - gs, top + D.foot * u - gs * 0.8, gs * 2, gs * 1.6); g.globalAlpha = a;
      for (let j = 0; j < 6; j++) { const q = mod(t * 0.6 + j / 6 + sp.ph, 1), lx = x0 + (D.x0 + 10 + (j * 29) % Math.max(20, D.x1 - D.x0 - 20)) * u + (fall ? 0 : -q * 60 * u), ly = top + D.top * u + q * fl * 0.92; g.fillStyle = j % 2 ? LAVAL : "#fff0b0"; rr(g, lx, ly, 18 * u, fl * 0.1, 9 * u); g.fill(); }
      for (let j = 0; j < 5; j++) { const q = mod(t * 0.9 + j / 5 + sp.ph, 1), sxp = x0 + ((D.x0 + D.x1) / 2 + Math.sin(j * 2.7) * 120 * q) * u, syp = top + (D.foot - q * 260) * u; g.globalAlpha = a * (1 - q); g.fillStyle = j % 2 ? LAVAL : LAVA; g.fillRect(sxp - 5 * u, syp - 5 * u, 10 * u, 10 * u); }
      if (cl) g.restore();
      g.globalAlpha = 1;
      return true;
    }
    return false;
  }
  // a coconut rolling across the road, and a lava bubble swelling and popping at the road's edge
  function obstacle(g, o, ox, oy, sc, clip, DPR, SP) {
    if (o.kind === "lava") {
      if (!o.on) return;
      const rb = 1300 * o.w * sc, q = mod(now * 0.55 + o.ph, 1), r = rb * 0.22 * Math.min(1, q / 0.7);
      if (rb < 2 || oy - rb > clip) return;
      const clipIt = clip < oy + 2; if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, g.canvas.width / DPR + 40, clip + 20); g.clip(); }
      const gs = rb * 0.6; g.globalAlpha = 0.45 + 0.2 * Math.sin(now * 3 + o.ph); g.drawImage(GLOW, ox - gs, oy - gs * 0.7, gs * 2, gs * 1.2); g.globalAlpha = 1;
      if (q < 0.72) {   // the dome swelling
        g.beginPath(); g.ellipse(ox, oy, r, r * 0.75, 0, Math.PI, 0); g.closePath(); g.fillStyle = LAVA; g.fill(); g.lineWidth = Math.max(1, r * 0.1); g.strokeStyle = LAVAC; g.stroke();
        g.beginPath(); g.ellipse(ox - r * 0.3, oy - r * 0.42, r * 0.22, r * 0.14, -0.4, 0, Math.PI * 2); g.fillStyle = "#fff0b0"; g.fill();
      } else {   // pop: drops of lava fly up and fall back
        const p = (q - 0.72) / 0.28; g.fillStyle = LAVAL;
        for (let j = 0; j < 8; j++) { const a = Math.PI + (j + 0.5) / 8 * Math.PI; g.globalAlpha = 1 - p * 0.8; g.beginPath(); g.arc(ox + Math.cos(a) * rb * 0.3 * (0.4 + p), oy + Math.sin(a) * rb * 0.25 * (0.3 + p) - Math.sin(p * Math.PI) * rb * 0.12, Math.max(1, rb * 0.03), 0, Math.PI * 2); g.fill(); }
        g.globalAlpha = 1;
      }
      if (o.splash > 0) { const rs = 280 * sc, p = 1 - o.splash; g.globalAlpha = o.splash; g.fillStyle = LAVAL; for (let j = 0; j < 6; j++) { const a = Math.PI + j / 5 * Math.PI; g.beginPath(); g.arc(ox + (o.sx - o.x) * sc * 1300 + Math.cos(a) * rs * (0.4 + p), oy + Math.sin(a) * rs * (0.5 + p) * 0.8 - Math.sin(p * Math.PI) * rs * 0.5, rs * 0.08, 0, Math.PI * 2); g.fill(); } g.globalAlpha = 1; }
      if (clipIt) g.restore();
      return;
    }
    if (o.kind !== "coconut") return;
    const r = 1300 * 0.28 * sc, hy = o.bounce * r * 0.4;
    if (r < 0.8 || oy - r * 2 - hy > clip + 2) return;
    const clipIt = clip < oy + 2;
    if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, g.canvas.width / DPR + 40, clip + 20); g.clip(); }
    g.fillStyle = "rgba(60,40,40,.24)"; g.beginPath(); g.ellipse(ox, oy, r * (0.9 - o.bounce * 0.15), r * 0.18, 0, 0, Math.PI * 2); g.fill();
    const d = r * 2, im = A.pick(SP.vcoco, d * DPR);
    g.save(); g.translate(ox, oy - hy - r); g.rotate(o.rot); g.drawImage(im, -r, -r, d, d); g.restore();
    g.fillStyle = "rgba(255,240,220,.5)"; g.beginPath(); g.ellipse(ox - r * 0.38, oy - hy - r * 1.42, r * 0.18, r * 0.1, -0.6, 0, Math.PI * 2); g.fill();
    if (clipIt) g.restore();
  }
  function coconut() {   // a coconut: round and brown, fibre hatching, three small pores in a tight triangle at its top
    return bake(200, 200, (g) => {
      circ(g, 100, 100, 90); g.fillStyle = "#8a5a32"; g.fill();
      g.save(); circ(g, 100, 100, 90); g.clip(); ell(g, 140, 140, 100, 90); g.fillStyle = "#74482a"; g.fill();
      g.strokeStyle = "#5e3820"; g.lineWidth = 4; g.lineCap = "round";
      for (let k = 0; k < 30; k++) { const a = k * 2.399, rr2 = 26 + (k * 37 % 58), x = 100 + Math.cos(a) * rr2, y = 106 + Math.sin(a) * rr2 * 0.9, d = Math.atan2(y - 20, x - 100); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(d) * 14, y + Math.sin(d) * 14); g.stroke(); }
      g.lineCap = "butt"; g.restore();
      for (const [x, y] of [[93, 26], [107, 26], [100, 37]]) { circ(g, x, y, 4.5); g.fillStyle = "#4a2c1a"; g.fill(); }
      circ(g, 100, 100, 90); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
    });
  }

  // ---------- atmosphere over the view ----------
  let fxSeed = 19; const rand = () => { fxSeed = (fxSeed * 16807) % 2147483647; return fxSeed / 2147483647; };
  const petals = [], embers = [], gust = [];
  let last = 0, PETALS = null, EMBER = null, inTun = false, dark = 0, warm = 0, flash = 0, muffled = false, wasTun = 0, toOut = 999;
  // how deep in a tunnel the camera is (0 outside, 1 deep in), by distance, smoothstepped like the pirate cave's: in over
  // the first 40 road pieces, out over the last 72 before the far mouth, so the light changes gently both ways
  function tunDepth(ci) {
    const st = TR.stretch;
    for (const [a, b] of [[st.tunnel, st.ledge], [st.tunnel2, st.descent]]) {
      const din = ci - a, dout = b - ci;
      if (din > 0 && dout > 0) { toOut = dout; const p = clamp(Math.min(din / 40, dout / 72), 0, 1); return p * p * (3 - 2 * p); }
    }
    toOut = 999; return 0;
  }
  function setMuffle(on) { if (on === muffled) return; muffled = on; try { if (window.MUSIC && MUSIC.muffle) MUSIC.muffle(on); } catch (e) { /* no matter */ } }
  function fx(g, o) {
    const tnow = performance.now(); let dt = last ? (tnow - last) / 1000 : 0; last = tnow; dt = Math.min(0.05, Math.max(0, dt));
    const W = o.W, H = o.H;
    const R = window.__racer, me = R && R.player && R.player();
    let lampQ = 0, hot = false;
    if (me && TR) {
      const camZ = me.z - 840, cs = TR.at(camZ), ps = TR.at(me.z), st = TR.stretch;
      inTun = !!cs.tun;
      if (inTun) lampQ = mod(camZ / TR.SEG - (cs.tun === 1 ? st.tunnel : st.tunnel2), TR.LAMP) / TR.LAMP;
      hot = inTun || cs.zone === "ledge" || cs.zone === "bridge" || (cs.zone === "spiral" && cs.alt > 0.8);   // (Jaime round 2: the lava fields read murky; no ember cloud out in the open air)
      if (o.live) {
        dark += (tunDepth(mod(camZ / TR.SEG, TR.N)) - dark) * Math.min(1, dt * 10); if (dark < 0.002) dark = 0;
        warm = clamp(warm + ((mode === "cal" || inTun) ? dt * 1.5 : -dt * 3), 0, 1);
        if (wasTun === 2 && !ps.tun && ps.zone === "descent") {   // popped out into the fresh air: a burst of light and blossoms
          flash = 0;   // (bgfix: no white flash on the way out; the darkness has already eased off)
          for (let i = 0; i < 14; i++) gust.push({ x: W * (0.1 + rand() * 0.8), y: H * (0.1 + rand() * 0.6), vx: -60 + rand() * 120 - o.curve * 60, vy: -(20 + rand() * 60), t: 0, life: 1.2 + rand() * 1.2, s: H * (0.02 + rand() * 0.02), c: (rand() * 3) | 0, rot: rand() * 6 });
        }
        wasTun = ps.tun || 0;
      }
    }
    setMuffle(!!(o.live && inTun));
    if (o.live) {
      if (flash > 0) flash = Math.max(0, flash - dt / 0.55);   // (a quick bright pop, not a lingering fog)
      const wantP = hot || inTun ? 0 : 12;   // plumeria blossoms on the breeze outside
      while (petals.length < wantP) petals.push({ x: rand() * W, y: -rand() * H, vy: 18 + rand() * 18, ph: rand() * 6, s: H * (0.014 + rand() * 0.01), c: (rand() * 3) | 0, rot: rand() * 6, vr: (rand() - 0.5) * 2 });
      if (petals.length > wantP) petals.length = wantP;
      for (const p of petals) { p.ph += dt * 1.3; p.rot += p.vr * dt; p.x += (Math.sin(p.ph) * 22 - o.curve * o.speed * 110) * dt; p.y += p.vy * dt * (1 + o.speed * 0.6); if (p.y > H + 10 || p.x < -20 || p.x > W + 20) { p.y = -10; p.x = rand() * W * 1.2 - W * 0.1; } }
      const wantE = hot ? 26 : 0;   // embers drifting up round the volcano
      while (embers.length < wantE) embers.push({ x: rand() * W, y: H * (0.4 + rand() * 0.7), vy: -(26 + rand() * 40), ph: rand() * 6, s: H * (0.006 + rand() * 0.007), life: rand() });
      if (embers.length > wantE) embers.length = wantE;
      for (const e of embers) { e.ph += dt * 2; e.life += dt * 0.35; e.x += (Math.sin(e.ph) * 14 - o.curve * o.speed * 90) * dt; e.y += e.vy * dt; if (e.y < -10 || e.life > 1 || e.x < -20 || e.x > W + 20) { e.y = H * (0.6 + rand() * 0.5); e.x = rand() * W; e.life = 0; } }
      for (let i = gust.length - 1; i >= 0; i--) { const p = gust[i]; p.t += dt; if (p.t > p.life) { gust.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 30 * dt; p.rot += dt * 2; }
    }
    for (const p of petals) { if (p.y < 0) continue; g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.globalAlpha = 0.92; g.drawImage(PETALS[p.c], -p.s, -p.s, p.s * 2, p.s * 2); g.restore(); }
    for (const e of embers) { const a = Math.sin(e.life * Math.PI) * (0.6 + 0.4 * Math.sin(e.ph * 3)); if (a <= 0.02) continue; g.globalAlpha = a; g.drawImage(EMBER, e.x - e.s * 2, e.y - e.s * 2, e.s * 4, e.s * 4); }
    g.globalAlpha = 1;
    if (warm > 0.01) { g.fillStyle = `rgba(255,120,50,${(0.08 * warm).toFixed(3)})`; g.fillRect(0, 0, W, H); }
    if (dark > 0.01) {   // in a tunnel: a darker edge, the lava light flaring as each fall goes by, the exit glowing
      if (inTun && exitArch && ringT >= 0) {   // the exit's glow: soft round the far opening, easing away as the opening grows (no flat orange or beige wash at the end)
        const r = exitArch.r * 2.4, big = clamp((W * 0.95 - r) / (W * 0.6), 0, 1); g.globalAlpha = 0.55 * clamp((200 - toOut) / 80, 0, 1) * big * big;
        if (g.globalAlpha > 0.01) g.drawImage(exitArch.which === 1 ? BLOOMC : BLOOM, exitArch.x - r, exitArch.y - r, r * 2, r * 2); g.globalAlpha = 1; }
      // (bgfix: no more whole-screen flare at each lava fall, which strobed at speed: a steady, gentle warm tint)
      g.globalAlpha = dark * 0.85; g.drawImage(VIGN, -2, -2, W + 4, H + 4); g.globalAlpha = 1;
      if (dark > 0.05) { g.fillStyle = `rgba(255,140,60,${(0.045 * dark).toFixed(3)})`; g.fillRect(0, 0, W, H); }
    }
    if (flash > 0) { g.fillStyle = `rgba(255,250,236,${(0.5 * flash * flash).toFixed(3)})`; g.fillRect(0, 0, W, H); }
    for (const p of gust) { const q = p.t / p.life, s = p.s * Math.sin(q * Math.PI) * 1.4; if (s < 0.5) continue; g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.globalAlpha = 0.95; g.drawImage(PETALS[p.c], -s / 2, -s / 2, s, s); g.restore(); }
    g.globalAlpha = 1;
  }

  // ---------- the menu card's little picture ----------
  function card(w, h, SP) {
    return A.bake(w, h, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, h * 0.55); gr.addColorStop(0, "#5fb4ec"); gr.addColorStop(0.6, "#ffcfb0"); gr.addColorStop(1, "#ffe7a8"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = "#9fdde6"; g.fillRect(0, h * 0.5, w, h * 0.06);
      const m = SP.vfar[0], mh = h * 0.5, mw = mh * m.width / m.height; g.drawImage(m, w * 0.5 - mw / 2, h * 0.56 - mh, mw, mh);
      g.fillStyle = "#ff9a4a"; g.beginPath(); g.ellipse(w * 0.5, h * 0.56 - mh * 0.85, mw * 0.08, mh * 0.03, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = SEA; g.beginPath(); g.moveTo(0, h * 0.56); g.lineTo(w * 0.36, h * 0.56); g.lineTo(w * 0.08, h); g.lineTo(0, h); g.fill();
      g.fillStyle = GRASS[0]; g.beginPath(); g.moveTo(w * 0.36, h * 0.56); g.lineTo(w, h * 0.56); g.lineTo(w, h); g.lineTo(w * 0.08, h); g.fill();
      g.fillStyle = KERB[0]; g.beginPath(); g.moveTo(w * 0.45, h * 0.56); g.lineTo(w * 0.56, h * 0.56); g.lineTo(w * 0.92, h); g.lineTo(w * 0.16, h); g.fill();
      g.fillStyle = ROAD[0]; g.beginPath(); g.moveTo(w * 0.465, h * 0.56); g.lineTo(w * 0.545, h * 0.56); g.lineTo(w * 0.87, h); g.lineTo(w * 0.21, h); g.fill();
      const p = SP.palm0[0], pw = w * 0.2; g.drawImage(p, w * 0.8, h * 0.98 - pw * p.height / p.width, pw, pw * p.height / p.width);
      const t = SP.vturtleR[0], tw = w * 0.16; g.drawImage(t, w * 0.02, h * 0.95 - tw * t.height / t.width, tw, tw * t.height / t.width);
    }, 2);
  }

  function setTrack(T) {
    TR = T; petals.length = 0; embers.length = 0; gust.length = 0; FV.x = null; alt = 0; dark = 0; warm = 0; flash = 0; inTun = false; wasTun = 0; setMuffle(false);
    padAt = new Map();
    for (const p of T.pads || []) for (let k = 0; k < p.len; k++) { const i = (p.seg + k) % T.N; (padAt.get(i) || padAt.set(i, []).get(i)).push({ p, k }); }
    // the tiki torches' firelight on the road
    const S = T.stretch;
    if (S) for (const s of T.segs) s.torchLit = (s.i >= S.home && s.i < S.court + 40) || s.i < S.village || (s.i >= S.foot && s.i < S.spiral);
  }
  function bakeAll(SP, WORLD_W) {
    const M = A.mips, K = KIT();
    for (let v = 0; v < 3; v++) { SP["palm" + v] = M(palmArt(v)); SP["wave" + v] = M(waveArt(v)); SP["lei_" + v] = M(lei(v)); }
    for (let v = 0; v < 2; v++) { SP["vhut" + v] = M(hutArt(v)); SP["tiki" + v] = M(tikiStatue(v)); SP["rock" + v] = M(rockArt(v)); SP["lrock" + v] = M(lavaRock(v)); SP["vjtree" + v] = M(jungleTree(v)); SP["vwall" + v] = M(flankPanel(v)); }
    SP.tclock = M(clockTower()); SP.vclk = M(K.clockFace(120)); SP.shack = M(shack()); SP.canoe = M(canoe()); SP.torch = M(torch());
    SP.lhouse = M(lighthouse()); SP.vfern = M(fern()); SP.monst = M(monstera()); SP.hibis = M(hibisBush()); SP.plum = M(plumTree());
    SP.wfall = M(waterfall()); SP.tgate = M(tikiGate()); SP.parch = M(palmArch()); SP.vbrail = M(bambooRail()); SP.vent = M(vent());
    SP.vtower = M(vtower()); SP.vanchor = M(vanchor()); SP.lfall = M(lavaFall()); SP.lflow = M(lavaCone()); SP.vfar = M(volcanoFar());
    SP.vcoco = M(coconut()); SP.tikihead = M(A.bake(240, 300, (g) => tikiFace(g, 120, 10, 196, 280, 0, 6), 1));
    SP.vo_pface = M(portalFace()); SP.vo_tuft0 = M(grassTuft(0)); SP.vo_tuft1 = M(grassTuft(1)); SP.vo_fpatch = M(flowerPatch());
    SP.vflower = M(A.bake(60, 60, (g) => hibiscus(g, 30, 32, 24, HIB, HIBD, 3, 0.3)));
    bakeTurtles(SP);
    SP.alsign = M(signBoard("Aloha Volcano Island", "aloha, racers!", 460, 320, null));
    SP.tusign = M(signBoard("Turtle Beach", "watch for sea turtles!", 420, 320, null));
    SP.wfsign = M(signBoard("Rainbow Falls", "just ahead", 380, 300, null));
    SP.vssign = M(signBoard("Spiral Road", "up the volcano!", 380, 300, null));
    SP.hsign = M(signBoard("Halfway up!", "keep climbing", 340, 290, null));
    SP.vtsign = M(signBoard("Into the volcano!", "hold on tight", 400, 300, null));
    SP.vbsign = M(signBoard("Lava Bridge", "don't look down!", 380, 300, null));
    SP.vlsign = M(signBoard("Lava fields", "bubbles at the edge!", 400, 300, null));
    SP.vcsign = M(signBoard("Coconuts", "rolling ahead!", 340, 290, (g) => { circ(g, 170, 20, 18); fs(g, "#8a5a32", 4); }));
    SP.vpuff = A.puff();
    SP.vtw = A.bake(40, 40, (g) => { window.SCENE.parts.twinkle(g, 20, 20, 17); fs(g, "#fffbe6", 3); });
    const radial = (size, stops) => A.bake(size, size, (g) => { const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); stops.forEach(([p, c]) => gr.addColorStop(p, c)); g.fillStyle = gr; g.fillRect(0, 0, size, size); }, 1);
    GLOW = radial(128, [[0, "rgba(255,190,110,.95)"], [0.35, "rgba(255,150,70,.4)"], [1, "rgba(255,130,60,0)"]]);
    BLOOM = radial(128, [[0, "rgba(255,255,248,.95)"], [0.4, "rgba(255,252,236,.4)"], [1, "rgba(255,250,230,0)"]]);
    BLOOMC = radial(128, [[0, "rgba(255,220,150,.95)"], [0.4, "rgba(255,150,70,.45)"], [1, "rgba(255,120,50,0)"]]);
    // (prop audit) the crater's glow: flat concentric ovals with hard edges sitting on the lava pool, no blur (pulsing, live)
    SP.vglow = A.bake(128, 128, (g) => { ell(g, 64, 64, 48, 18); g.fillStyle = "#ffb45e"; g.fill(); ell(g, 64, 64, 34, 12); g.fillStyle = "#ffd27a"; g.fill(); ell(g, 64, 64, 18, 6); g.fillStyle = "#fff0c8"; g.fill(); }, 1);
    VIGN = A.bake(320, 160, (g) => { const gr = g.createRadialGradient(160, 92, 30, 160, 80, 190); gr.addColorStop(0, "rgba(40,16,16,0)"); gr.addColorStop(0.55, "rgba(40,16,16,.2)"); gr.addColorStop(1, "rgba(40,16,16,.62)"); g.fillStyle = gr; g.fillRect(0, 0, 320, 160); }, 1);
    PLAQUE1 = M(A.bake(360, 94, (g) => { rr(g, 6, 6, 348, 82, 16); fs(g, WOODL, 7); words(g, "VOLCANO TUNNEL", 180, 48, 310, 40); }));
    PLAQUE2 = M(A.bake(360, 94, (g) => { rr(g, 6, 6, 348, 82, 16); fs(g, WOODL, 7); words(g, "THIS WAY OUT", 180, 48, 310, 40); }));
    EMBER = A.bake(24, 24, (g) => { const gr = g.createRadialGradient(12, 12, 0, 12, 12, 12); gr.addColorStop(0, "rgba(255,240,170,1)"); gr.addColorStop(0.35, "rgba(255,150,60,.9)"); gr.addColorStop(1, "rgba(255,100,40,0)"); g.fillStyle = gr; g.fillRect(0, 0, 24, 24); }, 1);
    PETALS = [PLUM, PLUMP, "#ffe08a"].map((c) => A.bake(40, 40, (g) => plumeria(g, 20, 20, 17, c, 2.4, 0.3), 1));
    Object.assign(WORLD_W, { palm0: 1500, palm1: 1500, palm2: 1500, vhut0: 2100, vhut1: 2100, tclock: 2300, shack: 2300, canoe: 1600, vboat: 1300, outrig: 1700,
      tiki0: 520, tiki1: 560, torch: 300, lei: 3300, rock0: 900, rock1: 900, vturtle: 950, wave: 2400, lhouse: 2800,
      vfern: 620, monst: 700, hibis: 700, plum: 1500, vjtree0: 2200, vjtree1: 2300, wfall: 11000, tgate: 6300, vwall0: 2300, vwall1: 2300, vbrail: 900,
      vent: 700, lrock0: 1000, lrock1: 1000, puffc: 3600, vtun: 1300, vportal: 1300, vtower: 4940, vanchor: 1300, vhang: 1300,
      lfall: 9000, lbub: 900, vo_tuft0: 560, vo_tuft1: 560, vo_fpatch: 820, lflow: 5000, parch: 6300,
      alsign: 1150, tusign: 1050, wfsign: 950, vssign: 950, hsign: 850, vtsign: 1000, vbsign: 950, vlsign: 1000, vcsign: 850 });
    // (round 2) the padded bakes are wider by (w + 2p) / w: their world widths grow to match, so nothing changes size
    WORLD_W.tgate = Math.round(WORLD_W.tgate * TG.w / 1800);
    const PADW = { palm0: 520 / 420, palm1: 520 / 420, palm2: 520 / 420, monst: 400 / 340, hibis: 420 / 360, plum: 588 / 520, vjtree0: 700 / 600, vjtree1: 700 / 600,
      alsign: 508 / 460, tusign: 468 / 420, wfsign: 428 / 380, vssign: 428 / 380, hsign: 388 / 340, vtsign: 448 / 400, vbsign: 428 / 380, vlsign: 448 / 400, vcsign: 388 / 340 };
    for (const k in PADW) WORLD_W[k] = Math.round(WORLD_W[k] * PADW[k]);
    WW = WORLD_W; SPR = SP;
  }

  return { bake: bakeAll, setTrack, sky: drawSky, haze: drawHaze, segment, special, obstacle, fx, card };
})();
