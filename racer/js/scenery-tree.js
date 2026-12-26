// Toot Toot Rally: the beauty layer for Treetop City (js/track-tree.js), a paper-lantern-lit town up in giant trees.
// Golden hour turning to dusk: a peach-and-gold sky going soft blue up high, a big low sun between the trunks. The far
// view is the depth ladder: soft lilac trunks far off, warm bark trunks nearer with treehouse rings and lantern strings,
// a bold leafy canopy hanging over the top of the view, golden sun rays slanting through it. Below the road there's no
// ground at all: past the plank edges you look DOWN at the misty forest floor, far below (its tiny treetops drifting).
// The paper lanterns are the Lantern Festival's own lantern (lantern-festival/js/art.js: the round paper body, two ribs,
// the caps and the tassel), drawn here in many colours: rose, gold, teal, lilac, peach, leaf green and coral.
// Art round 2 (Jaime: "make the lanterns pop", one lantern design everywhere): bolder colours, a lit inner glow and a soft
// halo on every lantern, including the far trunks' strings; a clearer dusk sky with less pink haze; bark on the far trunks.
// By the road: plank platforms with treehouses, the Town Hall, flower tubs, lantern posts and railings; walkways on rope
// rails with lanterns; the redwood's bark rushing past up the spiral ramp; the canopy pool and its waterfall; market
// stalls under lantern strings; birds' nests (eggs, no birds); the lift basket going up and down; the hollow trunk.
// THE GREAT CANOPY BRIDGE: two giant trunks with brass crowns and carved arches, the main ropes swooping between their
// tops (drawn live, far to near, like js/scenery-sky.js), hangers flicking past, a paper lantern hanging off the rope at
// every few hangers, all glowing. The swinging baskets are drawn live from the obstacles list.
// Moving all the time: fireflies drifting and twinkling (Jaime's floaty atmosphere), falling leaves, lanterns swaying,
// the waterfall, the lift, the mist below, the sun rays shimmering.
// Same house look as the other tracks: flat fills, the chunky brown outline, baked once.
window.TREETOP = (() => {
  "use strict";
  const A = window.ART, O = A.O, bake = A.bake, rr = A.rr, fs = A.fs, circ = A.circ, ell = A.ell;
  // (art round 3, clip audit) bake with a margin, pt on top and pl each side, so a puff, cherry or glow that bulges past
  // the old edge isn't cut flat; the art keeps its size and place (WORLD_W grows with pl, see bakeAll)
  const PADS = {};
  function padBake(key, pl, pt, w, h, fn, res) { if (key) PADS[key] = [pl, w]; return bake(w + 2 * pl, h + pt, (g) => { g.translate(pl, pt); fn(g, w, h); }, res); }
  const CREAM = "#fffaf3", GOLD = "#ffcf4d", GOLDD = "#e8a53a", BRASS = "#e7b04a", BARK = "#a46c45", BARKD = "#875536", BARKL = "#c08558",
    WOOD = "#d79a5e", WOODD = "#b77a46", WOODL = "#f0c48a", ROOF = ["#5fae7c", "#e07a5f", "#5fb6c0"], LEAF = "#5fae6a", LEAFD = "#4a9658", LEAFL = "#8fd47a",
    WIN = "#ffe39a", WATER = "#6fd3e6", WATERL = "#c4f1f7", MOSS = "#8fcf6a", EGG = "#a8e0ea";
  // the paper lanterns' colours: [body, rib]
  // (ART ROUND 2: bolder, so they pop against the dusk; each has a lit inner glow and a soft halo)
  const LCOL = [["#ff6f92", "#e04a72"], ["#ffc22e", "#e89a1c"], ["#2fd0bf", "#16a99a"], ["#a885f7", "#8460e6"], ["#ff9a5e", "#e8743c"], ["#7fd650", "#5cb436"], ["#ff5f4a", "#dc4030"]];
  const lerp = (a, b, p) => a + (b - a) * p;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  let seed = 9; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const shadow = (g, x, y, rx, ry) => { ell(g, x, y, rx, ry); g.fillStyle = "rgba(70,40,30,.16)"; g.fill(); };
  function words(g, text, cx, cy, maxW, size, col) {
    g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
    const w = g.measureText(text).width; if (w > maxW) { size *= maxW / w; g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; }
    g.fillStyle = col || O; g.fillText(text, cx, cy + size * 0.04);
  }
  function puffs(g, list, fill, lw, shade) {
    if (lw) { g.beginPath(); for (const [x, y, r] of list) { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); } g.strokeStyle = O; g.lineWidth = lw * 2; g.stroke(); }
    g.beginPath(); for (const [x, y, r] of list) { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); } g.fillStyle = fill; g.fill();
    if (shade) { g.save(); g.clip(); let my = 0, mn = 1e9; for (const [, y, r] of list) { my = Math.max(my, y + r); mn = Math.min(mn, y); } g.fillStyle = shade; g.fillRect(-9999, my - (my - mn) * 0.35, 99999, 9999); g.restore(); }
  }
  // the Lantern Festival's paper lantern (cell units: a 1 x 1 cell, centre at x, y, size s), no face
  function paperLantern(g, x, y, s, c, lw) {
    const [body, rib] = LCOL[c % LCOL.length], sw = lw || Math.max(1.2, s * 0.06), sm = sw * 0.75;
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = "round"; g.lineCap = "round";
    const L = (v) => v / s;
    g.beginPath(); g.moveTo(0, -0.5); g.lineTo(0, -0.36); g.strokeStyle = "#fbe7c0"; g.lineWidth = L(sm); g.stroke();
    g.beginPath(); g.moveTo(0, 0.33); g.lineTo(0, 0.46); g.strokeStyle = "#ffd36e"; g.lineWidth = L(sw * 1.3); g.stroke();
    for (const [x0, y0, w0] of [[-0.17, -0.37, 0.34], [-0.14, 0.24, 0.28]]) { rr(g, x0, y0, w0, 0.1, 0.03); g.fillStyle = "#c99560"; g.fill(); g.strokeStyle = O; g.lineWidth = L(sm); g.stroke(); }
    ell(g, 0, 0, 0.37, 0.3); g.fillStyle = body; g.fill();
    ell(g, 0, 0.03, 0.25, 0.2); g.fillStyle = "rgba(255,240,190,.42)"; g.fill();   // lit from inside
    ell(g, 0, 0.05, 0.13, 0.11); g.fillStyle = "rgba(255,250,215,.55)"; g.fill();
    ell(g, 0, 0, 0.37, 0.3); g.strokeStyle = O; g.lineWidth = L(sw); g.stroke();
    g.beginPath(); g.moveTo(-0.2, -0.25); g.quadraticCurveTo(-0.3, 0, -0.2, 0.25); g.moveTo(0.2, -0.25); g.quadraticCurveTo(0.3, 0, 0.2, 0.25); g.strokeStyle = rib; g.lineWidth = L(sm); g.stroke();
    ell(g, -0.13, -0.1, 0.07, 0.11, 0.3); g.fillStyle = "rgba(255,255,255,.45)"; g.fill();
    g.restore();
  }
  // a lantern's soft glow (the Lantern Festival's flat coral-to-gold rings), in its own colour
  function glowRings(g, x, y, r, c) {
    const col = LCOL[c % LCOL.length][0];
    g.globalAlpha = 0.2; circ(g, x, y, r); g.fillStyle = "#ffc68a"; g.fill();
    g.globalAlpha = 0.3; circ(g, x, y, r * 0.74); g.fillStyle = col; g.fill();
    g.globalAlpha = 0.36; circ(g, x, y, r * 0.52); g.fillStyle = "#ffe08a"; g.fill(); g.globalAlpha = 1;
  }
  const lanternBaked = (g, x, y, s, c) => { glowRings(g, x, y, s * 0.85, c); paperLantern(g, x, y, s, c); };
  // a run of bark (Mr. Picky: bark PLATES with furrows between, offset row by row, lit tops, knots and moss, so a trunk
  // reads as bark, not as vertical stripes)
  // bark (round 2 tail, Jaime: the old stacked rounded plates read as "ovals overlaid on the tree"): long vertical
  // ridges split by dark furrows that wander and fork, a few cross-checks, knots with growth rings, moss, the lit and
  // shaded sides
  function bark(g, x, y, w, h, seedK) {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.fillStyle = BARK; g.fillRect(x, y, w, h);
    let sd = 7 + (seedK | 0) * 13; const r = () => ((sd = (sd * 9301 + 49297) % 233280) / 233280);
    const n = Math.max(4, Math.round(w / 26)), step = w / n, cols = ["#b07548", "#9a6240", "#a8714a", "#b88050"];
    for (let k = 0; k < n; k++) {   // the ridges: soft lighter strips
      const x0 = x + k * step + step * 0.18, ww = step * (0.5 + r() * 0.3), ph = r() * 6;
      g.beginPath(); for (let yy = y; yy <= y + h + 40; yy += 40) g.lineTo(x0 + Math.sin(yy / 160 + ph) * step * 0.12, yy);
      for (let yy = y + h + 40; yy >= y; yy -= 40) g.lineTo(x0 + ww + Math.sin(yy / 150 + ph + 1) * step * 0.12, yy);
      g.closePath(); g.fillStyle = cols[k % 4]; g.fill();
      g.fillStyle = "rgba(255,225,180,.16)"; g.fillRect(x0 + ww * 0.15, y, Math.max(1.5, ww * 0.16), h);
    }
    g.strokeStyle = "rgba(70,38,22,.55)"; g.lineCap = "round";
    for (let k = 0; k <= n; k++) {   // the furrows, each with a fork or two
      const x0 = x + k * step + (r() - 0.5) * step * 0.2, ph = r() * 6; g.lineWidth = Math.max(1.5, step * (0.08 + r() * 0.06));
      g.beginPath(); for (let yy = y; yy <= y + h; yy += 30) g.lineTo(x0 + Math.sin(yy / 140 + ph) * step * 0.16, yy); g.stroke();
      for (let f = 0; f < h / 500; f++) { const fy = y + r() * h, fx = x0 + Math.sin(fy / 140 + ph) * step * 0.16, d = r() < 0.5 ? -1 : 1, fl = step * (1.2 + r() * 1.5);
        g.beginPath(); g.moveTo(fx, fy); g.quadraticCurveTo(fx + d * step * 0.3, fy + fl * 0.5, fx + d * step * 0.45, fy + fl); g.stroke(); }
    }
    g.lineWidth = Math.max(1, step * 0.05); g.strokeStyle = "rgba(70,38,22,.35)";
    for (let k = 0; k < (w * h) / 9000; k++) { const cx = x + r() * w, cy = y + r() * h, l = step * 0.25; g.beginPath(); g.moveTo(cx - l, cy); g.lineTo(cx + l, cy + l * 0.2); g.stroke(); }   // cross-checks
    for (let k = 0; k < Math.max(1, h / 420); k++) { const kx = x + w * (0.25 + r() * 0.5), ky = y + r() * h, kr = Math.max(6, step * 0.42);   // knots with growth rings
      g.beginPath(); g.ellipse(kx, ky, kr * 1.5, kr * 2.4, 0, 0, Math.PI * 2); g.fillStyle = "#b07a50"; g.fill();
      g.beginPath(); g.ellipse(kx, ky, kr, kr * 1.4, 0, 0, Math.PI * 2); g.fillStyle = BARKD; g.fill();
      g.beginPath(); g.ellipse(kx, ky, kr * 0.5, kr * 0.75, 0, 0, Math.PI * 2); g.fillStyle = "#5e3622"; g.fill();
      g.beginPath(); g.ellipse(kx, ky, kr * 1.5, kr * 2.4, 0, 0, Math.PI * 2); g.strokeStyle = "rgba(70,38,22,.5)"; g.lineWidth = Math.max(1.5, kr * 0.16); g.stroke(); }
    for (let k = 0; k < Math.max(1, h / 600); k++) { const mx = x + w * r(), my = y + r() * h, mr = Math.max(10, step * 0.7);   // moss in the furrows
      g.beginPath(); for (let j = 0; j < 4; j++) { const ax = mx + (j - 1.5) * mr * 0.4, ay = my + Math.sin(j * 2) * mr * 0.12; g.moveTo(ax + mr * 0.3, ay); g.arc(ax, ay, mr * 0.3, 0, Math.PI * 2); } g.fillStyle = MOSS; g.fill();
      g.beginPath(); g.arc(mx - mr * 0.3, my - mr * 0.12, mr * 0.13, 0, Math.PI * 2); g.fillStyle = "#b5e08a"; g.fill(); }
    g.fillStyle = "rgba(255,230,190,.14)"; g.fillRect(x, y, w * 0.22, h);
    g.fillStyle = "rgba(80,40,20,.18)"; g.fillRect(x + w * 0.74, y, w * 0.26, h);
    g.restore();
  }
  // (round 2 tail) a plank deck ring round a trunk, seen a little from above: the deck's top in planks (lines running
  // round it, joints between boards), its thick front rim with board ends, beams and brackets under it to the trunk,
  // and a railing of posts with a rope; lw is the outline width
  function deck(g, cx, y, rx, ry, lw, tw, posts) {
    const rim = ry * 0.55;
    g.lineCap = "round"; g.lineJoin = "round";
    for (const d of [-1, 1]) for (const q of [0.95, 0.55]) {   // the brackets: angled struts from the trunk out under the deck
      g.beginPath(); g.moveTo(cx + d * tw * 0.5, y + rim + ry * 3.2 * q); g.lineTo(cx + d * rx * q, y + rim * 0.8); g.strokeStyle = O; g.lineWidth = lw * 3.2; g.stroke(); g.strokeStyle = WOODD; g.lineWidth = lw * 1.6; g.stroke();
    }
    g.beginPath(); g.ellipse(cx, y + rim, rx, ry, 0, 0, Math.PI); g.lineTo(cx - rx, y); g.ellipse(cx, y, rx, ry, 0, Math.PI, 0, true); g.closePath(); g.fillStyle = WOODD; g.fill();   // the rim
    g.save(); g.clip(); g.strokeStyle = "rgba(90,50,26,.55)"; g.lineWidth = Math.max(1, lw * 0.5);
    for (let k = -7; k <= 7; k++) { const a = Math.PI / 2 + k * 0.2, bx = cx + Math.cos(a) * rx; g.beginPath(); g.moveTo(bx, y + Math.sin(a) * ry); g.lineTo(bx, y + rim + Math.sin(a) * ry); g.stroke(); }
    g.restore();
    g.beginPath(); g.ellipse(cx, y, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = WOOD; g.fill();   // the top, in planks
    g.save(); g.clip();
    g.strokeStyle = "rgba(122,70,36,.45)"; g.lineWidth = Math.max(1, lw * 0.45);
    for (const f of [0.82, 0.64, 0.46]) { g.beginPath(); g.ellipse(cx, y, rx * f, ry * f, 0, 0, Math.PI * 2); g.stroke(); }
    for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2 + (k % 2) * 0.1, f0 = [0.46, 0.64, 0.82][k % 3]; g.beginPath(); g.moveTo(cx + Math.cos(a) * rx * f0, y + Math.sin(a) * ry * f0); g.lineTo(cx + Math.cos(a) * rx * (f0 + 0.18), y + Math.sin(a) * ry * (f0 + 0.18)); g.stroke(); }
    g.fillStyle = "rgba(255,236,200,.3)"; g.beginPath(); g.ellipse(cx - rx * 0.2, y - ry * 0.35, rx * 0.6, ry * 0.3, 0, 0, Math.PI * 2); g.fill();
    g.restore();
    g.beginPath(); g.ellipse(cx, y + rim, rx, ry, 0, 0, Math.PI); g.lineTo(cx - rx, y); g.ellipse(cx, y, rx, ry, 0, Math.PI, 0, true); g.closePath(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    g.beginPath(); g.ellipse(cx, y, rx, ry, 0, Math.PI, 0); g.stroke();
    if (posts) deckRail(g, cx, y, rx, ry, lw, posts);
  }
  function deckRail(g, cx, y, rx, ry, lw, posts) {
    {   // the railing along the front edge: posts and a sagging rope
      const ph = ry * 2.2, pts = [];
      for (let k = 0; k <= posts; k++) { const a = Math.PI * (0.08 + 0.84 * k / posts), px = cx - Math.cos(a) * rx * 0.97, py = y + Math.sin(a) * ry * 0.97; pts.push([px, py - ph]);
        g.beginPath(); g.moveTo(px, py); g.lineTo(px, py - ph); g.strokeStyle = O; g.lineWidth = lw * 2.6; g.stroke(); g.strokeStyle = WOODD; g.lineWidth = lw * 1.3; g.stroke(); }
      g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let k = 1; k < pts.length; k++) g.quadraticCurveTo((pts[k - 1][0] + pts[k][0]) / 2, (pts[k - 1][1] + pts[k][1]) / 2 + ph * 0.3, pts[k][0], pts[k][1]);
      g.strokeStyle = O; g.lineWidth = lw * 1.9; g.stroke(); g.strokeStyle = "#e8c48a"; g.lineWidth = lw * 0.9; g.stroke();
      for (const [px, py] of pts) { g.beginPath(); g.arc(px, py, lw * 1.3, 0, Math.PI * 2); g.fillStyle = BRASS; g.fill(); }
    }
  }
  // (round 2 tail) a little treehouse cabin: plank walls (lap boards with nail dots), a framed window lit warm with a
  // sill, a plank door with a knob, a shingle roof in scalloped rows with moss along it, a chimney. x, y = the floor's
  // left end; w, h = the walls
  function cabin(g, x, y, w, h, wall, roof, lw, door) {
    g.lineJoin = "round";
    rr(g, x + w * 0.66, y - h - w * 0.42, w * 0.14, w * 0.3, lw * 0.8); fs(g, "#b7a48e", lw);   // the chimney
    g.fillStyle = wall; g.fillRect(x, y - h, w, h);
    g.save(); g.beginPath(); g.rect(x, y - h, w, h); g.clip();
    g.strokeStyle = "rgba(150,90,50,.4)"; g.lineWidth = Math.max(1, lw * 0.6);
    const bh = Math.max(3, h / 6); for (let yy = y - h + bh; yy < y; yy += bh) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); }
    g.fillStyle = "rgba(90,50,26,.35)"; for (let yy = y - h + bh * 0.5; yy < y; yy += bh) for (const fx of [0.06, 0.94]) { g.beginPath(); g.arc(x + w * fx, yy, Math.max(0.8, lw * 0.35), 0, Math.PI * 2); g.fill(); }
    g.fillStyle = "rgba(80,40,20,.14)"; g.fillRect(x + w * 0.8, y - h, w * 0.2, h);
    g.restore();
    g.strokeStyle = O; g.lineWidth = lw; g.strokeRect(x, y - h, w, h);
    const wx = x + w * 0.12, wy = y - h * 0.78, ws = w * 0.3;   // the window: frame, panes lit, a sill with flowers
    g.fillStyle = WOODD; g.fillRect(wx - lw, wy - lw, ws + lw * 2, ws + lw * 2); g.strokeRect(wx - lw, wy - lw, ws + lw * 2, ws + lw * 2);
    g.fillStyle = WIN; g.fillRect(wx, wy, ws, ws); g.fillStyle = "rgba(255,255,255,.5)"; g.fillRect(wx + ws * 0.1, wy + ws * 0.1, ws * 0.25, ws * 0.3);
    g.beginPath(); g.moveTo(wx + ws / 2, wy); g.lineTo(wx + ws / 2, wy + ws); g.moveTo(wx, wy + ws / 2); g.lineTo(wx + ws, wy + ws / 2); g.lineWidth = lw * 0.7; g.stroke();
    g.fillStyle = WOODL; g.fillRect(wx - lw * 2, wy + ws + lw, ws + lw * 4, lw * 2.2); g.lineWidth = lw * 0.7; g.strokeRect(wx - lw * 2, wy + ws + lw, ws + lw * 4, lw * 2.2);
    for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(wx + ws * (0.2 + k * 0.3), wy + ws + lw * 0.4, Math.max(1, lw * 1.1), 0, Math.PI * 2); g.fillStyle = ["#ff8fa3", "#ffd45e", "#c7a6f0"][k]; g.fill(); }
    if (door) { const dx = x + w * 0.58, dw = w * 0.26, dh = h * 0.7;   // the door
      g.beginPath(); g.moveTo(dx, y); g.lineTo(dx, y - dh + dw / 2); g.arc(dx + dw / 2, y - dh + dw / 2, dw / 2, Math.PI, 0); g.lineTo(dx + dw, y); g.closePath(); g.fillStyle = door; g.fill(); g.lineWidth = lw; g.stroke();
      g.beginPath(); g.moveTo(dx + dw / 2, y - dh + lw); g.lineTo(dx + dw / 2, y); g.strokeStyle = "rgba(0,0,0,.2)"; g.lineWidth = lw * 0.6; g.stroke();
      g.beginPath(); g.arc(dx + dw * 0.78, y - dh * 0.42, Math.max(1, lw * 0.7), 0, Math.PI * 2); g.fillStyle = GOLD; g.fill(); }
    // the roof: shingles in scalloped rows, moss along the eaves
    const ex = w * 0.14, rt = y - h - w * 0.55, rb = y - h + lw;
    const rp = () => { g.beginPath(); g.moveTo(x - ex, rb); g.lineTo(x + w / 2, rt); g.lineTo(x + w + ex, rb); g.closePath(); };
    rp(); g.fillStyle = roof; g.fill();
    g.save(); rp(); g.clip();
    const sr = Math.max(2, w * 0.07);
    for (let row = 0, yy = rt + sr; yy < rb + sr; row++, yy += sr * 1.3) { g.beginPath(); for (let xx = x - ex + (row % 2) * sr; xx < x + w + ex + sr; xx += sr * 2) { g.moveTo(xx + sr, yy); g.arc(xx, yy, sr, 0, Math.PI); } g.strokeStyle = "rgba(0,0,0,.2)"; g.lineWidth = Math.max(1, lw * 0.5); g.stroke(); }
    g.fillStyle = "rgba(255,255,255,.18)"; g.beginPath(); g.moveTo(x + w / 2, rt); g.lineTo(x - ex, rb); g.lineTo(x + w * 0.1, rb); g.closePath(); g.fill();
    g.restore();
    rp(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    g.beginPath(); for (let k = 0; k < 6; k++) { const mx = x - ex + (w + ex * 2) * (k + 0.5) / 6; g.moveTo(mx + sr * 0.8, rb); g.arc(mx, rb, sr * 0.8, Math.PI, 0); } g.fillStyle = MOSS; g.fill();
  }
  // (round 2 tail) a leafy crown in layered scalloped clumps: a dark back layer, the body, light clumps on top, leaf
  // ticks and light dots, the lower edge in shade (no flat single blobs); outline lw (0 = soft, no outline)
  function crown(g, list, lw, cols) {
    const [dk, md, lt] = cols || ["#3f8452", LEAF, "#7cc46e"];
    g.beginPath(); for (const [x, y, r] of list) for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2, cx = x + Math.cos(a) * r * 0.62 + r * 0.12, cy = y + Math.sin(a) * r * 0.55 + r * 0.14; g.moveTo(cx + r * 0.46, cy); g.arc(cx, cy, r * 0.46, 0, Math.PI * 2); }
    if (lw) { g.strokeStyle = O; g.lineWidth = lw * 2; g.stroke(); } g.fillStyle = dk; g.fill();
    const body = () => { g.beginPath(); for (const [x, y, r] of list) for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2, cx = x + Math.cos(a) * r * 0.55, cy = y + Math.sin(a) * r * 0.5; g.moveTo(cx + r * 0.45, cy); g.arc(cx, cy, r * 0.45, 0, Math.PI * 2); } };
    body(); if (lw) { g.strokeStyle = O; g.lineWidth = lw * 2; g.stroke(); } g.fillStyle = md; g.fill();
    g.save(); body(); g.clip();
    for (const [x, y, r] of list) {
      g.beginPath(); for (let k = -2; k <= 2; k++) { const a = Math.PI / 2 + k * 0.45, cx = x + Math.cos(a) * r * 0.85, cy = y + Math.sin(a) * r * 0.8; g.moveTo(cx + r * 0.32, cy); g.arc(cx, cy, r * 0.32, 0, Math.PI * 2); } g.fillStyle = dk; g.globalAlpha = 0.32; g.fill(); g.globalAlpha = 1;
      g.beginPath(); for (let k = -1; k <= 1; k++) { const a = -Math.PI / 2 - 0.4 + k * 0.55, cx = x + Math.cos(a) * r * 0.42, cy = y + Math.sin(a) * r * 0.4; g.moveTo(cx + r * 0.3, cy); g.arc(cx, cy, r * 0.3, 0, Math.PI * 2); } g.fillStyle = lt; g.fill();
      g.strokeStyle = "rgba(40,90,50,.45)"; g.lineWidth = Math.max(1, r * 0.035); g.beginPath();
      for (let k = 0; k < 6; k++) { const a = k * 1.05 + x * 0.01, cx = x + Math.cos(a) * r * 0.6, cy = y + Math.sin(a) * r * 0.5, l = r * 0.14; g.moveTo(cx - l, cy + l * 0.3); g.quadraticCurveTo(cx, cy - l * 0.5, cx + l, cy + l * 0.3); } g.stroke();
      g.beginPath(); for (let k = 0; k < 3; k++) { const a = -2.3 + k * 0.5, cx = x + Math.cos(a) * r * 0.55, cy = y + Math.sin(a) * r * 0.5; g.moveTo(cx + r * 0.06, cy); g.arc(cx, cy, r * 0.06, 0, Math.PI * 2); } g.fillStyle = LEAFL; g.fill();
    }
    g.restore();
  }
  // a scalloped, colour-blocked leaf cluster (Mr. Picky: depth and fluff instead of one flat green circle): a dark back
  // layer, the outlined body, scallops of lighter green along its lower edge, then leaf ticks and light dots
  function leafy(g, list, lw) {
    g.beginPath(); for (const [x, y, r] of list) { g.moveTo(x + r * 1.05 + r * 0.25, y - r * 0.2); g.arc(x + r * 0.25, y - r * 0.2, r * 1.05, 0, Math.PI * 2); } g.fillStyle = "#3f8452"; g.fill();
    puffs(g, list, LEAF, lw, null);
    g.save(); g.beginPath(); for (const [x, y, r] of list) { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); } g.clip();
    for (const [x, y, r] of list) {
      g.beginPath(); for (let k = -2; k <= 2; k++) { const a = Math.PI / 2 + k * 0.5, cx = x + Math.cos(a) * r * 0.78, cy = y + Math.sin(a) * r * 0.78; g.moveTo(cx + r * 0.36, cy); g.arc(cx, cy, r * 0.36, 0, Math.PI * 2); } g.fillStyle = LEAFD; g.fill();
      g.beginPath(); for (let k = -1; k <= 1; k++) { const a = -Math.PI / 2 - 0.5 + k * 0.6, cx = x + Math.cos(a) * r * 0.45, cy = y + Math.sin(a) * r * 0.45; g.moveTo(cx + r * 0.32, cy); g.arc(cx, cy, r * 0.32, 0, Math.PI * 2); } g.fillStyle = "#74c06c"; g.fill();
      g.strokeStyle = "rgba(40,90,50,.45)"; g.lineWidth = Math.max(1.5, r * 0.04); g.beginPath();
      for (let k = 0; k < 6; k++) { const a = k * 1.05 + x * 0.01, cx = x + Math.cos(a) * r * 0.6, cy = y + Math.sin(a) * r * 0.55, l = r * 0.16; g.moveTo(cx - l, cy + l * 0.3); g.quadraticCurveTo(cx, cy - l * 0.5, cx + l, cy + l * 0.3); } g.stroke();
      for (let k = 0; k < 3; k++) { const a = -2.2 + k * 0.5; circ(g, x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.07); g.fillStyle = LEAFL; g.fill(); }
    }
    g.restore();
  }

  // ---------- the bridges ----------
  // the great bridge tower: two giant trunks, carved arches between them with brass medallions and lanterns, brass crowns
  // on the trunk tops where the main ropes rest, a leafy crown above. 760 x 1500 for 4940 world: the rope saddles sit at
  // x 96 and 664, y 300, where the rope is 7800 up.
  function tower() {
    return bake(760, 1500, (g) => {
      for (const x of [96, 664]) {   // the leafy crowns, behind
        leafy(g, [[x, 120, 110], [x - 90, 190, 80], [x + 90, 190, 80], [x, 220, 90]], 3.5);
        for (const [dx, dy] of [[-40, 90], [50, 140], [-70, 200]]) { circ(g, x + dx, dy, 12); g.fillStyle = LEAFL; g.fill(); }
      }
      for (const [y0, y1] of [[470, 540], [860, 930]]) {
        g.beginPath(); g.moveTo(120, y0); g.lineTo(640, y0); g.lineTo(640, y1 + 24); g.quadraticCurveTo(380, y1 - 40, 120, y1 + 24); g.closePath(); fs(g, WOOD, 7);
        g.beginPath(); g.moveTo(150, y0 + 18); g.lineTo(610, y0 + 18); g.strokeStyle = WOODL; g.lineWidth = 6; g.stroke();
        rr(g, 112, y0 - 10, 536, 22, 9); fs(g, BRASS, 5);
        circ(g, 380, y0 + 34, 20); fs(g, GOLD, 4.5); circ(g, 380, y0 + 34, 9); fs(g, "#fff0b8", 3);
        for (const lx of [220, 540]) { g.beginPath(); g.moveTo(lx, y1 + 10); g.lineTo(lx, y1 + 40); g.strokeStyle = O; g.lineWidth = 3; g.stroke(); lanternBaked(g, lx, y1 + 70, 70, lx < 300 ? 0 : 2); }
      }
      for (const x of [96, 664]) {
        g.beginPath(); g.moveTo(x - 66, 1500); g.lineTo(x - 50, 300); g.lineTo(x + 50, 300); g.lineTo(x + 66, 1500); g.closePath(); g.fillStyle = BARK; g.fill();
        g.save(); g.clip(); bark(g, x - 70, 280, 140, 1240, x); g.restore();
        g.beginPath(); g.moveTo(x - 66, 1500); g.lineTo(x - 50, 300); g.lineTo(x + 50, 300); g.lineTo(x + 66, 1500); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
        for (const y of [700, 1100]) { rr(g, x - 64, y, 128, 24, 9); fs(g, BRASS, 5); }
        g.beginPath(); g.moveTo(x - 14, 1300); g.lineTo(x - 14, 1260); g.arc(x, 1260, 14, Math.PI, 0); g.lineTo(x + 14, 1300); g.closePath(); fs(g, WIN, 4.5);
        circ(g, x, 640, 16); fs(g, WIN, 4.5);
        rr(g, x - 60, 278, 120, 44, 12); fs(g, BRASS, 6);   // the brass crown the rope rests in
        g.beginPath(); g.moveTo(x - 60, 284); g.lineTo(x - 46, 246); g.lineTo(x - 22, 276); g.lineTo(x, 236); g.lineTo(x + 22, 276); g.lineTo(x + 46, 246); g.lineTo(x + 60, 284); g.closePath(); fs(g, GOLD, 5);
        for (const dx of [-46, 0, 46]) { circ(g, x + dx, dx ? 244 : 234, 7); fs(g, "#fff0b8", 3); }
      }
    }, 1.32);   // (Mr. Picky: 1003 x 1980, it was 2100 tall at 1.4)
  }
  // a rope bridge's tower: two log posts with little shingle caps and brass tips, a cross log
  // (640 x 560 for 4030 world: saddles at x 52 and 588, y 84, where the rope is 3000 up)
  function rtower() {
    return bake(640, 560, (g) => {
      rr(g, 30, 132, 580, 30, 13); fs(g, WOOD, 6);
      for (const x of [52, 588]) {
        rr(g, x - 22, 86, 44, 474, 11); fs(g, BARK, 6);
        rr(g, x - 13, 96, 10, 456, 5); g.fillStyle = "rgba(255,255,255,.18)"; g.fill();
        for (const y of [190, 330, 470]) { rr(g, x - 25, y, 50, 14, 6); fs(g, BRASS, 4); }
        g.beginPath(); g.moveTo(x - 38, 96); g.lineTo(x, 34); g.lineTo(x + 38, 96); g.closePath(); fs(g, ROOF[0], 5);
        circ(g, x, 32, 7); fs(g, GOLD, 3.5);
      }
      for (const lx of [200, 440]) { g.beginPath(); g.moveTo(lx, 160); g.lineTo(lx, 180); g.strokeStyle = O; g.lineWidth = 3; g.stroke(); lanternBaked(g, lx, 205, 52, lx < 300 ? 3 : 1); }
    });
  }
  function anchor() {   // the bollard the main rope is tied round at each end
    return bake(200, 190, (g) => {
      shadow(g, 100, 184, 80, 6);
      rr(g, 40, 50, 120, 136, 26); fs(g, BARK, 6);
      rr(g, 34, 86, 132, 22, 9); fs(g, BRASS, 5);
      ell(g, 100, 50, 60, 16); fs(g, BARKL, 5);
      for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(100, 120 + k * 16, 62, 8, 0, 0, Math.PI); g.strokeStyle = "#e8c48a"; g.lineWidth = 6; g.stroke(); }
    });
  }

  // ---------- the platforms ----------
  function thouse(v) {   // a treehouse: plank walls, round windows lit warm, a shingle roof, a flower box, a lantern
    const roof = ROOF[v], wall = ["#f0c48a", "#f6d3a0", "#e8b97c"][v];
    return bake(460, 460, (g) => {
      shadow(g, 230, 450, 200, 9);
      rr(g, 300, 60, 40, 100, 6); fs(g, "#b7a48e", 5);   // a little chimney
      rr(g, 70, 190, 320, 256, 18); fs(g, wall, 7);
      g.save(); rr(g, 70, 190, 320, 256, 18); g.clip(); g.strokeStyle = "rgba(150,90,50,.35)"; g.lineWidth = 4; for (let y = 230; y < 446; y += 40) { g.beginPath(); g.moveTo(70, y); g.lineTo(390, y); g.stroke(); } g.restore();
      g.beginPath(); g.moveTo(40, 214); g.quadraticCurveTo(230, 30, 420, 214); g.closePath(); fs(g, roof, 7);
      g.save(); g.beginPath(); g.moveTo(40, 214); g.quadraticCurveTo(230, 30, 420, 214); g.closePath(); g.clip();
      g.strokeStyle = "rgba(0,0,0,.18)"; g.lineWidth = 4;   // (round 2 tail) shingles in scalloped rows
      for (let row = 0, y = 92; y < 230; row++, y += 24) { g.beginPath(); for (let x = (row % 2) * 18; x < 470; x += 36) { g.moveTo(x + 18, y); g.arc(x, y, 18, 0, Math.PI); } g.stroke(); }
      g.restore();
      g.beginPath(); for (let k = 0; k < 9; k++) { const mx = 56 + k * 44; g.moveTo(mx + 16, 212); g.arc(mx, 212, 16, Math.PI, 0); } g.fillStyle = MOSS; g.fill();   // moss along the eave
      g.beginPath(); g.moveTo(100, 180); g.quadraticCurveTo(160, 100, 230, 84); g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 8; g.stroke();
      for (const x of [140, 320]) { circ(g, x, 290, 40); fs(g, WOODD, 6); circ(g, x, 290, 30); fs(g, WIN, 4); circ(g, x - 10, 280, 9); g.fillStyle = "rgba(255,255,255,.55)"; g.fill(); g.beginPath(); g.moveTo(x - 30, 290); g.lineTo(x + 30, 290); g.moveTo(x, 260); g.lineTo(x, 320); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); }
      g.fillStyle = "rgba(150,90,50,.4)"; for (let y = 210; y < 446; y += 40) for (const x of [84, 376]) { circ(g, x, y, 3.5); g.fill(); }   // nail heads
      g.fillStyle = "rgba(80,40,20,.12)"; g.fillRect(330, 192, 58, 252);   // the shaded end
      rr(g, 104, 330, 72, 22, 6); fs(g, WOODD, 4); for (let k = 0; k < 4; k++) { circ(g, 116 + k * 16, 326, 8); fs(g, LCOL[k][0], 3); }
      g.beginPath(); g.moveTo(200, 446); g.lineTo(200, 366); g.arc(230, 366, 30, Math.PI, 0); g.lineTo(260, 446); g.closePath(); fs(g, ["#e07a5f", "#5fb6c0", "#b9a0f0"][v], 5);
      circ(g, 250, 410, 5); fs(g, GOLD, 2.5);
      g.beginPath(); g.moveTo(380, 214); g.lineTo(380, 236); g.strokeStyle = O; g.lineWidth = 3; g.stroke(); lanternBaked(g, 380, 262, 54, v * 2 + 1);
    });
  }
  // the Town Hall, the city's showpiece: a grand treehouse hall round a giant trunk, crowned by a clock tower with a
  // brass bell, a gold dome and gold spiral curls; flags of every lantern colour. The clock's hands (the real time), the
  // bell, the flags on the roof and the lanterns under the eaves move per frame. 1000 x 1500, baked at 1.3.
  const HALL = { clock: [500, 520, 96], bell: [500, 290], flags: [[140, 760], [860, 760]], lants: [[190, 1010], [810, 1010], [400, 1010], [600, 1010]] };
  function hall() {
    return bake(1000, 1500, (g) => {
      shadow(g, 500, 1488, 480, 14);
      rr(g, 420, 600, 160, 900, 24); fs(g, BARK, 8); g.save(); rr(g, 420, 600, 160, 900, 24); g.clip(); bark(g, 420, 600, 160, 900, 3); g.restore();
      // the hall
      rr(g, 70, 900, 860, 590, 30); fs(g, "#f6d3a0", 9);
      for (let y = 960; y < 1480; y += 44) { g.beginPath(); g.moveTo(80, y); g.lineTo(920, y); g.strokeStyle = "rgba(170,110,60,.18)"; g.lineWidth = 4; g.stroke(); }
      for (const x of [170, 320, 680, 830]) { rr(g, x - 44, 1060, 88, 130, 44); fs(g, WIN, 7); g.beginPath(); g.moveTo(x, 1064); g.lineTo(x, 1186); g.moveTo(x - 42, 1124); g.lineTo(x + 42, 1124); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); }
      g.beginPath(); g.moveTo(420, 1488); g.lineTo(420, 1290); g.arc(500, 1290, 80, Math.PI, 0); g.lineTo(580, 1488); g.closePath(); fs(g, ROOF[2], 7);
      circ(g, 545, 1390, 9); fs(g, GOLD, 3);
      rr(g, 290, 1206, 420, 62, 18); fs(g, CREAM, 6); words(g, "Town Hall", 500, 1238, 380, 42, O);
      // a balcony along the front with gold posts
      rr(g, 60, 880, 880, 34, 12); fs(g, WOODD, 6);
      for (let x = 90; x < 930; x += 60) { rr(g, x - 6, 846, 12, 40, 4); fs(g, GOLD, 3); }
      rr(g, 60, 836, 880, 18, 8); fs(g, BRASS, 5);
      // the roof, with gold spiral curls at its ends
      g.beginPath(); g.moveTo(20, 860); g.quadraticCurveTo(500, 520, 980, 860); g.closePath(); fs(g, ROOF[1], 9);
      g.beginPath(); g.moveTo(100, 820); g.quadraticCurveTo(260, 680, 430, 640); g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 12; g.stroke();
      for (let k = 0; k < 9; k++) { const x = 80 + k * 105; g.beginPath(); g.moveTo(x, 868); g.lineTo(x + 32, 902); g.lineTo(x + 64, 868); g.closePath(); fs(g, LCOL[k % 7][0], 4); }
      for (const [x, d] of [[60, 1], [940, -1]]) {
        g.beginPath(); for (let a = 0; a < Math.PI * 4.2; a += 0.2) { const r = 6 + a * 7; g.lineTo(x + d * Math.cos(a) * r, 800 - Math.sin(a) * r); }
        g.strokeStyle = O; g.lineWidth = 11; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 6; g.stroke();
      }
      // the clock tower
      rr(g, 370, 360, 260, 400, 18); fs(g, WOODL, 8);
      rr(g, 360, 650, 280, 26, 10); fs(g, BRASS, 5); rr(g, 360, 350, 280, 26, 10); fs(g, BRASS, 5);
      circ(g, 500, 520, 112); fs(g, GOLD, 8); circ(g, 500, 520, 96); fs(g, CREAM, 6);
      for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, r0 = k % 3 ? 78 : 66; g.beginPath(); g.moveTo(500 + Math.cos(a) * r0, 520 + Math.sin(a) * r0); g.lineTo(500 + Math.cos(a) * 88, 520 + Math.sin(a) * 88); g.strokeStyle = O; g.lineWidth = k % 3 ? 4 : 7; g.stroke(); }
      for (const [x, d] of [[388, 1], [612, -1]]) {   // gold spirals either side of the clock
        g.beginPath(); for (let a = 0; a < Math.PI * 3.4; a += 0.2) { const r = 4 + a * 4.2; g.lineTo(x + d * Math.cos(a) * r, 700 - Math.sin(a) * r); }
        g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 4; g.stroke();
      }
      // the belfry (its bell swings per frame) and the gold dome
      rr(g, 400, 210, 200, 150, [80, 80, 0, 0]); fs(g, WOOD, 7);
      g.beginPath(); g.moveTo(430, 360); g.lineTo(430, 270); g.arc(500, 270, 70, Math.PI, 0); g.lineTo(570, 360); g.closePath(); fs(g, "#7a4e3a", 5);
      g.beginPath(); g.moveTo(370, 220); g.quadraticCurveTo(380, 90, 500, 60); g.quadraticCurveTo(620, 90, 630, 220); g.closePath(); fs(g, GOLD, 8);
      g.beginPath(); g.moveTo(410, 200); g.quadraticCurveTo(420, 110, 490, 82); g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 9; g.stroke();
      rr(g, 362, 206, 276, 24, 10); fs(g, BRASS, 5);
      g.beginPath(); g.moveTo(500, 62); g.lineTo(500, 30); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      A.star(g, 500, 24, 22, 10); fs(g, GOLD, 5);
    }, 1.3);
  }
  function trunk() {   // a giant trunk the platforms wrap round: bark, a round door, lit windows, a leafy crown up top
    return bake(420, 1700, (g) => {
      leafy(g, [[210, 110, 150], [80, 200, 100], [340, 200, 100], [210, 260, 110]], 4);
      for (const [x, y] of [[150, 90], [280, 150], [110, 220], [250, 240]]) { circ(g, x, y, 14); g.fillStyle = LEAFL; g.fill(); }
      g.beginPath(); g.moveTo(40, 1700); g.quadraticCurveTo(110, 1640, 120, 1400); g.lineTo(140, 300); g.lineTo(280, 300); g.lineTo(300, 1400); g.quadraticCurveTo(310, 1640, 380, 1700); g.closePath();
      g.fillStyle = BARK; g.fill(); g.save(); g.clip(); bark(g, 30, 280, 360, 1440, 7); g.restore();
      g.beginPath(); g.moveTo(40, 1700); g.quadraticCurveTo(110, 1640, 120, 1400); g.lineTo(140, 300); g.lineTo(280, 300); g.lineTo(300, 1400); g.quadraticCurveTo(310, 1640, 380, 1700); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      g.beginPath(); g.moveTo(170, 1700); g.lineTo(170, 1590); g.arc(210, 1590, 40, Math.PI, 0); g.lineTo(250, 1700); g.closePath(); fs(g, "#e07a5f", 6);
      circ(g, 238, 1640, 6); fs(g, GOLD, 3);
      for (const [x, y] of [[180, 1300], [240, 1000], [190, 700], [230, 460]]) { circ(g, x, y, 31); fs(g, WOODD, 5); circ(g, x, y, 22); fs(g, WIN, 3.5); g.beginPath(); g.moveTo(x - 22, y); g.lineTo(x + 22, y); g.moveTo(x, y - 22); g.lineTo(x, y + 22); g.strokeStyle = O; g.lineWidth = 3.5; g.stroke(); }
      g.beginPath(); g.moveTo(90, 1460); g.quadraticCurveTo(210, 1500, 330, 1460); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      for (let k = 0; k < 4; k++) lanternBaked(g, 120 + k * 60, 1494 + (k % 3 ? 10 : 0), 46, k + 2);
      ell(g, 140, 1200, 26, 14); g.fillStyle = MOSS; g.fill();
    }, 1.15);   // (1.15: keeps it under 2000 px tall)
  }
  function barkWall(v) {   // the redwood's trunk beside the spiral ramp (it's huge: you only see a slab of it)
    return bake(300, 1000, (g) => {
      rr(g, 0, 0, 300, 1000, 0); g.fillStyle = v ? "#9c6440" : BARK; g.fill();
      bark(g, 0, 0, 300, 1000, v * 5);
      g.beginPath(); g.moveTo(296, 0); g.lineTo(296, 1000); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      if (v) { circ(g, 150, 820, 34); fs(g, WIN, 6); g.beginPath(); g.moveTo(116, 820); g.lineTo(184, 820); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); }
      else { ell(g, 110, 900, 40, 16); g.fillStyle = MOSS; g.fill(); ell(g, 200, 600, 26, 12); g.fillStyle = MOSS; g.fill(); }
      // (Mr. Picky) an ivy vine wandering down the bark, and shelf fungi
      g.beginPath(); for (let y = 0; y <= 1000; y += 25) g.lineTo(150 + Math.sin(y / 120 + v * 2) * 90, y); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = "#6aa84f"; g.lineWidth = 5; g.stroke();
      for (let y = 30; y < 1000; y += 70) { const x = 150 + Math.sin(y / 120 + v * 2) * 90, d = (y / 70) % 2 ? 1 : -1; g.save(); g.translate(x, y); g.rotate(d * 0.7); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(d * 26, -20, d * 40, 0); g.quadraticCurveTo(d * 26, 18, 0, 0); g.closePath(); fs(g, y % 140 ? LEAFL : LEAF, 4); g.restore(); }
      for (const [x, y, r] of v ? [[60, 380, 40], [90, 420, 30]] : [[230, 300, 44], [250, 340, 30], [60, 700, 34]]) { g.beginPath(); g.ellipse(x, y, r, r * 0.4, 0, Math.PI, 0); g.closePath(); fs(g, "#f0c48a", 5); g.beginPath(); g.ellipse(x, y, r * 0.7, r * 0.2, 0, Math.PI, 0); g.strokeStyle = "#c99a62"; g.lineWidth = 3; g.stroke(); }
    }, 1.4);
  }
  function slamp() {   // a lantern on an iron bracket, fixed to the redwood
    return padBake("slamp", 60, 0, 200, 300, (g) => {
      g.beginPath(); g.moveTo(10, 40); g.lineTo(150, 40); g.lineTo(150, 70); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.strokeStyle = BRASS; g.lineWidth = 5; g.stroke();
      lanternBaked(g, 150, 120, 110, 1);
    });
  }
  function fence() {   // a run of railing round the platform's edge
    return bake(320, 150, (g) => {
      rr(g, 6, 40, 308, 18, 8); fs(g, WOODD, 5);
      rr(g, 6, 88, 308, 14, 7); fs(g, WOODD, 4);
      for (const x of [16, 160, 304]) { rr(g, x - 10, 26, 20, 124, 6); fs(g, BARK, 5); }
    });
  }
  function tub(v) {   // a barrel planter full of flowers (or a little fern)
    return bake(180, 170, (g) => {
      shadow(g, 90, 164, 70, 6);
      rr(g, 34, 80, 112, 86, 18); fs(g, WOOD, 5);
      for (const y of [98, 140]) { g.beginPath(); g.moveTo(36, y); g.lineTo(144, y); g.strokeStyle = BRASS; g.lineWidth = 5; g.stroke(); }
      if (v) puffs(g, [[60, 70, 30], [90, 52, 36], [124, 70, 30]], LEAF, 3, LEAFD);
      else { puffs(g, [[60, 74, 24], [90, 64, 28], [122, 74, 24]], LEAF, 3, null); for (const [x, y, c] of [[56, 58, 0], [92, 44, 1], [124, 60, 3], [76, 76, 4], [108, 74, 2]]) { circ(g, x, y, 11); fs(g, LCOL[c][0], 3); circ(g, x, y, 4); g.fillStyle = "#ffe39a"; g.fill(); } }
    });
  }
  function lpost(c) {   // a lantern post: a crook with a paper lantern hanging off it
    return padBake("lpost" + c, 30, 0, 200, 520, (g) => {
      shadow(g, 60, 512, 40, 5);
      rr(g, 50, 60, 20, 456, 7); fs(g, WOODD, 5);
      g.beginPath(); g.moveTo(60, 70); g.quadraticCurveTo(60, 30, 110, 30); g.lineTo(140, 30); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = WOODD; g.lineWidth = 6; g.stroke();
      g.beginPath(); g.moveTo(140, 30); g.lineTo(140, 60); g.strokeStyle = O; g.lineWidth = 3; g.stroke();
      lanternBaked(g, 140, 100, 100, c);
    });
  }
  function stall(v) {   // a market stall: a scalloped awning (no stripes), a counter of goods
    const aw = [LCOL[0][0], LCOL[2][0], LCOL[1][0]][v], aw2 = [LCOL[0][1], LCOL[2][1], LCOL[1][1]][v];
    return bake(440, 400, (g) => {
      shadow(g, 220, 392, 200, 8);
      for (const x of [50, 390]) { rr(g, x - 10, 90, 20, 300, 6); fs(g, WOODD, 5); }
      rr(g, 30, 250, 380, 140, 14); fs(g, WOOD, 6);
      rr(g, 30, 236, 380, 26, 10); fs(g, WOODL, 5);
      if (v === 0) for (let k = 0; k < 8; k++) { circ(g, 66 + k * 44, 222, 18); fs(g, "#ff6b6b", 4); circ(g, 60 + k * 44, 216, 5); g.fillStyle = "rgba(255,255,255,.6)"; g.fill(); }
      else if (v === 1) for (let k = 0; k < 6; k++) { rr(g, 52 + k * 58, 190, 40, 46, 8); fs(g, ["#ffc94d", "#ff8fa6", "#8fd46e"][k % 3], 4); rr(g, 50 + k * 58, 182, 44, 12, 4); fs(g, CREAM, 3); }
      else for (let k = 0; k < 4; k++) { ell(g, 84 + k * 90, 220, 38, 16); fs(g, "#e8a860", 4); ell(g, 84 + k * 90, 214, 30, 9); fs(g, "#ffe0a0", 3); }
      g.beginPath(); g.moveTo(20, 110); g.lineTo(420, 110); g.lineTo(420, 140);
      for (let k = 7; k >= 0; k--) g.quadraticCurveTo(20 + k * 50 + 25, 182, 20 + k * 50, 140);
      g.closePath(); fs(g, aw, 6);
      g.beginPath(); g.moveTo(20, 110); g.quadraticCurveTo(220, 40, 420, 110); g.closePath(); fs(g, aw2, 6);
      circ(g, 220, 58, 12); fs(g, GOLD, 4);
    });
  }
  function nest() {   // a bird's nest on a branch stub, three blue eggs
    return bake(260, 170, (g) => {
      g.beginPath(); g.moveTo(0, 130); g.quadraticCurveTo(120, 120, 200, 140); g.strokeStyle = O; g.lineWidth = 30; g.stroke(); g.strokeStyle = BARK; g.lineWidth = 22; g.stroke();
      for (const [x, y] of [[100, 92], [130, 86], [160, 94]]) { ell(g, x, y, 16, 20); fs(g, EGG, 4); }
      g.beginPath(); g.ellipse(130, 110, 90, 36, 0, 0, Math.PI); g.lineTo(40, 104); g.closePath(); fs(g, "#c9925a", 6);
      g.strokeStyle = "#a87240"; g.lineWidth = 4; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(50 + k * 10, 112 + k * 5); g.quadraticCurveTo(130, 150 - k * 4, 210 - k * 10, 112 + k * 5); g.stroke(); }
      ell(g, 130, 108, 90, 14); fs(g, "#d9a46a", 5);
    });
  }
  function bigNest() {   // the big nest on its own platform: a round woven nest with speckled eggs and a little sign
    return bake(560, 340, (g) => {
      shadow(g, 280, 330, 250, 10);
      for (const [x, y] of [[200, 160], [270, 140], [340, 160], [240, 190], [310, 190]]) { ell(g, x, y, 40, 50); fs(g, x % 20 ? "#f6eedd" : EGG, 6); circ(g, x - 10, y - 10, 5); g.fillStyle = "#c9a57a"; g.fill(); circ(g, x + 12, y + 8, 4); g.fill(); }
      g.beginPath(); g.ellipse(280, 210, 250, 110, 0, 0, Math.PI); g.lineTo(30, 200); g.closePath(); fs(g, "#c9925a", 8);
      g.strokeStyle = "#a87240"; g.lineWidth = 6; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(50 + k * 18, 230 + k * 12); g.quadraticCurveTo(280, 320 - k * 6, 510 - k * 18, 230 + k * 12); g.stroke(); }
      ell(g, 280, 206, 250, 30); fs(g, "#d9a46a", 7);
    });
  }
  function tpool() {   // the canopy pool: a round wooden tub of water with lily pads, sitting on the platform
    return bake(520, 260, (g) => {
      shadow(g, 260, 250, 240, 9);
      rr(g, 20, 110, 480, 140, 50); fs(g, WOOD, 7);
      for (const y of [150, 200]) { g.beginPath(); g.moveTo(26, y); g.lineTo(494, y); g.strokeStyle = BRASS; g.lineWidth = 6; g.stroke(); }
      ell(g, 260, 110, 240, 50); fs(g, WOODL, 7);
      ell(g, 260, 112, 210, 36); fs(g, WATER, 4);
      for (const [x, y] of [[180, 108], [320, 118]]) { ell(g, x, y, 28, 10); fs(g, LEAFL, 3); }
      ell(g, 240, 104, 70, 6); g.fillStyle = WATERL; g.fill();
    });
  }
  function falls(f) {   // the waterfall: from a pool trough up on a branch, down into the canopy pool below
    return bake(240, 1100, (g) => {
      g.beginPath(); g.moveTo(84, 120); g.quadraticCurveTo(70, 600, 76, 1080); g.lineTo(164, 1080); g.quadraticCurveTo(170, 600, 156, 120); g.closePath(); fs(g, WATER, 6);
      g.save(); g.clip();
      for (let k = 0; k < 18; k++) { const y = 110 + ((k * 61 + f * 22) % 980), x = 82 + (k * 17) % 70; rr(g, x, y, 9, 40 + (k % 3) * 14, 5); g.fillStyle = k % 2 ? CREAM : WATERL; g.fill(); }
      g.restore();
      rr(g, 10, 60, 220, 70, 30); fs(g, WOOD, 7);   // the trough up on its branch
      ell(g, 120, 66, 100, 18); fs(g, WATER, 4);
      for (const [x, y, r] of [[70, 1060, 40], [120, 1046, 52], [170, 1060, 40]]) { circ(g, x, y, r); g.fillStyle = "rgba(255,255,255,.8)"; g.fill(); }
    }, 1.4);
  }
  function liftFrame() {   // the lift: two tall rails up the trunk, a pulley wheel at the top
    return bake(300, 1400, (g) => {
      for (const x of [40, 260]) { rr(g, x - 12, 60, 24, 1340, 8); fs(g, WOODD, 5); }
      for (let y = 200; y < 1400; y += 220) { rr(g, 28, y, 244, 14, 6); fs(g, WOOD, 4); }
      circ(g, 150, 60, 50); fs(g, BRASS, 6); circ(g, 150, 60, 16); fs(g, GOLD, 4);
      rr(g, 20, 1340, 260, 60, 10); fs(g, WOOD, 6);
    }, 1.4);
  }
  function liftBasket() {   // the lift basket: wicker, a little roof, a lantern
    return bake(260, 300, (g) => {
      g.beginPath(); g.moveTo(130, 0); g.lineTo(130, 60); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      g.beginPath(); g.moveTo(20, 110); g.lineTo(130, 50); g.lineTo(240, 110); g.closePath(); fs(g, ROOF[2], 6);
      for (const x of [40, 220]) { rr(g, x - 8, 104, 16, 100, 5); fs(g, WOODD, 4); }
      rr(g, 20, 190, 220, 100, 20); fs(g, "#e8c08a", 6);
      g.strokeStyle = "#c9925a"; g.lineWidth = 5; for (const y of [220, 250]) { g.beginPath(); g.moveTo(24, y); g.lineTo(236, y); g.stroke(); }
      for (let x = 50; x < 230; x += 30) { g.beginPath(); g.moveTo(x, 194); g.lineTo(x, 286); g.stroke(); }
      lanternBaked(g, 130, 150, 60, 4);
    });
  }
  function basket(v) {   // a swinging basket of the market's goods (apples, berry pies, acorn rolls)
    return bake(240, 200, (g) => {
      if (v === 0) for (const [x, y] of [[70, 70], [110, 58], [150, 66], [184, 76], [92, 86], [134, 84]]) { circ(g, x, y, 22); fs(g, "#ff6b6b", 4); }
      else if (v === 1) for (const [x, y] of [[80, 70], [160, 70], [120, 56]]) { ell(g, x, y, 40, 18); fs(g, "#e8a860", 4); ell(g, x, y - 4, 32, 10); fs(g, "#c9506a", 3); }
      else for (const [x, y] of [[70, 70], [120, 60], [170, 70]]) { ell(g, x, y + 8, 24, 28); fs(g, "#d9a46a", 4); ell(g, x, y - 12, 26, 14); fs(g, "#8a5a3a", 4); }
      g.beginPath(); g.moveTo(14, 80); g.lineTo(226, 80); g.lineTo(200, 190); g.lineTo(40, 190); g.closePath(); fs(g, "#e8c08a", 7);
      g.save(); g.clip(); g.strokeStyle = "#c9925a"; g.lineWidth = 6; for (const y of [112, 146, 176]) { g.beginPath(); g.moveTo(0, y); g.lineTo(240, y); g.stroke(); } g.restore();
      rr(g, 8, 72, 224, 22, 10); fs(g, WOOD, 5);
      g.beginPath(); g.moveTo(30, 82); g.lineTo(120, 4); g.lineTo(210, 82); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
    });
  }
  function branch() {   // the branch over the swinging-basket lane, on two posts (900 x 700 for 5000 world)
    return bake(900, 700, (g) => {
      for (const x of [52, 848]) { rr(g, x - 20, 80, 40, 620, 10); fs(g, BARK, 6); rr(g, x - 26, 300, 52, 18, 6); fs(g, BRASS, 4); }
      g.beginPath(); g.moveTo(10, 100); g.quadraticCurveTo(450, 60, 890, 100); g.strokeStyle = O; g.lineWidth = 58; g.stroke(); g.strokeStyle = BARK; g.lineWidth = 46; g.stroke();
      g.beginPath(); g.moveTo(20, 90); g.quadraticCurveTo(450, 52, 880, 90); g.strokeStyle = BARKL; g.lineWidth = 10; g.stroke();
      for (const [x, y] of [[200, 56], [470, 44], [700, 56]]) leafy(g, [[x, y, 40], [x - 40, y + 10, 28], [x + 40, y + 10, 28]], 3);
      for (const x of [150, 330, 570, 750]) { g.beginPath(); g.moveTo(x, 110); g.lineTo(x, 140); g.strokeStyle = O; g.lineWidth = 3; g.stroke(); lanternBaked(g, x, 166, 50, (x / 90) | 0); }
    }, 1.4);
  }
  function door(out) {   // the hollow trunk's doorway (880 x 1000 for 5720 world: the opening is x 180 to 700)
    return bake(880, 1000, (g) => {
      const hole = () => { g.moveTo(180, 1000); g.lineTo(180, 760); g.arc(440, 760, 260, Math.PI, 0); g.lineTo(700, 1000); g.closePath(); };
      g.beginPath(); g.moveTo(0, 0); g.lineTo(880, 0); g.lineTo(880, 1000); g.lineTo(0, 1000); g.closePath(); hole();
      g.fillStyle = BARK; g.fill("evenodd");
      g.save(); g.beginPath(); g.rect(0, 0, 880, 1000); hole(); g.clip("evenodd"); bark(g, 0, 0, 880, 1000, out ? 9 : 2); g.restore();
      g.beginPath(); g.moveTo(180, 1000); g.lineTo(180, 760); g.arc(440, 760, 260, Math.PI, 0); g.lineTo(700, 1000); g.strokeStyle = O; g.lineWidth = 8; g.stroke();   // the rim only: no line across the floor
      g.beginPath(); g.arc(440, 760, 260, Math.PI, 0); g.arc(440, 760, 228, 0, Math.PI, true); g.closePath(); fs(g, WOODL, 5);
      rr(g, 300, 380, 280, 70, 20); fs(g, CREAM, 6); words(g, out ? "Mind the step!" : "Hollow Oak", 440, 415, 240, 38, O);
      for (const x of [120, 760]) lanternBaked(g, x, 520, 90, x < 400 ? 0 : 2);
      ell(g, 120, 900, 60, 20); g.fillStyle = MOSS; g.fill(); ell(g, 780, 940, 50, 16); g.fill();
    }, 1.4);
  }
  function ring() {   // inside the hollow trunk: a ring of bark with two lanterns
    return bake(880, 1000, (g) => {
      const hole = () => { g.moveTo(170, 1000); g.lineTo(170, 760); g.arc(440, 760, 270, Math.PI, 0); g.lineTo(710, 1000); g.closePath(); };
      g.beginPath(); g.rect(0, 0, 880, 1000); hole(); g.fillStyle = "#6f4630"; g.fill("evenodd");
      g.beginPath(); g.moveTo(170, 1000); g.lineTo(170, 760); g.arc(440, 760, 270, Math.PI, 0); g.lineTo(710, 1000); g.strokeStyle = "#5a3826"; g.lineWidth = 10; g.stroke();   // the rim only (a closed path drew a dark seam across the road)
      // (Mr. Picky) the inside of the trunk: growth rings round the opening, a few knots, shelf fungi, a little lit window
      g.save(); g.beginPath(); g.rect(0, 0, 880, 1000); hole(); g.clip("evenodd");
      for (let k = 1; k < 7; k++) { g.beginPath(); g.moveTo(170 - k * 26, 1000); g.lineTo(170 - k * 26, 760); g.arc(440, 760, 270 + k * 26, Math.PI, 0); g.lineTo(710 + k * 26, 1000); g.strokeStyle = k % 2 ? "rgba(140,90,55,.45)" : "rgba(60,35,20,.4)"; g.lineWidth = k % 2 ? 6 : 4; g.stroke(); }
      for (const [x, y] of [[60, 300], [820, 420], [760, 150]]) { ell(g, x, y, 22, 32); g.fillStyle = "#5a3826"; g.fill(); ell(g, x, y, 10, 16); g.strokeStyle = "rgba(160,110,70,.5)"; g.lineWidth = 3; g.stroke(); }
      g.restore();
      for (const [x, y, r] of [[60, 820, 40], [86, 852, 28], [820, 700, 36]]) { g.beginPath(); g.ellipse(x, y, r, r * 0.42, 0, Math.PI, 0); g.closePath(); fs(g, "#f0c48a", 5); }
      circ(g, 440, 330, 30); fs(g, WIN, 5); g.beginPath(); g.moveTo(410, 330); g.lineTo(470, 330); g.moveTo(440, 300); g.lineTo(440, 360); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      for (const x of [110, 770]) lanternBaked(g, x, 620, 80, x < 400 ? 5 : 3);
    }, 1.4);
  }
  function signBoard(top, bottom, w, h, icon) {
    return padBake(null, 0, 36, w, h, (g) => {
      shadow(g, w / 2, h - 8, w * 0.42, 7);
      rr(g, w * 0.18 - 8, h * 0.45, 16, h * 0.55, 5); fs(g, WOODD, 5); rr(g, w * 0.82 - 8, h * 0.45, 16, h * 0.55, 5); fs(g, WOODD, 5);
      rr(g, 16, 40, w - 32, h * 0.46, 18); fs(g, CREAM, 7);
      words(g, top, w / 2, 40 + h * 0.15, w - 70, h * 0.12); words(g, bottom, w / 2, 40 + h * 0.32, w - 90, h * 0.13, "#c9506a");
      if (icon) icon(g);
    });
  }

  // ---------- Mr. Picky pass (2026-12-25): a hero gate, a fuller midground, more moving bits; new keys start "tt" ----------
  // THE LANTERN GATE: two great trunks with flaring roots, a bark branch arching over the road between them, a little
  // clock-house riding the top of the arch (its clock keeps the real time), leafy crowns over the trunks, the Lantern
  // Market board hanging under it; paper lanterns hang off the branch and sway (live). 1500 x 1450 for 5200 world.
  const LG = { w: 1500, h: 1450, clock: [750, 196, 52], lants: [[330, 60], [470, 100], [1030, 100], [1170, 60]], board: [750, 372] };
  const lgY = (x) => 430 - 170 * (1 - Math.pow((x - 750) / 600, 2));
  function lanternGate() {
    return bake(LG.w, LG.h, (g) => {
      for (const x of [170, 1330]) shadow(g, x, 1440, 150, 12);
      // the branch arch (its underside a touch darker), then the trunks over its ends
      const arch = (o) => { g.beginPath(); for (let x = 130; x <= 1370; x += 20) g.lineTo(x, lgY(x) - o); for (let x = 1370; x >= 130; x -= 20) g.lineTo(x, lgY(x) + 90 - o * 0.3); g.closePath(); };
      arch(0); g.fillStyle = BARK; g.fill(); g.save(); arch(0); g.clip(); bark(g, 100, 200, 1300, 360, 4); g.fillStyle = "rgba(60,30,20,.18)"; g.fillRect(0, 0, 1500, 0); g.restore(); arch(0); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      for (const x of [170, 1330]) {
        const tr = () => { g.beginPath(); g.moveTo(x - 140, 1440); g.quadraticCurveTo(x - 86, 1400, x - 80, 1250); g.lineTo(x - 70, 380); g.lineTo(x + 70, 380); g.lineTo(x + 80, 1250); g.quadraticCurveTo(x + 86, 1400, x + 140, 1440); g.closePath(); };
        tr(); g.fillStyle = BARK; g.fill(); g.save(); tr(); g.clip(); bark(g, x - 200, 360, 400, 1100, x * 0.01); g.restore(); tr(); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
        for (const y of [700, 1000]) { rr(g, x - 78, y, 156, 26, 10); fs(g, BRASS, 5); }
        g.beginPath(); g.moveTo(x - 26, 1300); g.lineTo(x - 26, 1240); g.arc(x, 1240, 26, Math.PI, 0); g.lineTo(x + 26, 1300); g.closePath(); fs(g, ROOF[2], 5); circ(g, x + 14, 1272, 4); fs(g, GOLD, 2);
        circ(g, x, 860, 22); fs(g, WIN, 5);
        for (const [dx, r, c] of [[-110, 20, "#ff8fa6"], [-84, 14, "#ffe39a"], [104, 18, "#f6eedd"]]) { g.beginPath(); g.ellipse(x + dx, 1430, r, r * 0.6, 0, Math.PI, 0); g.closePath(); fs(g, c, 4); rr(g, x + dx - 4, 1430, 8, 12, 3); fs(g, CREAM, 3); }   // toadstools among the roots
      }
      for (const x of [170, 1330]) leafy(g, [[x, 310, 120], [x + (x < 750 ? 110 : -110), 360, 80], [x + (x < 750 ? -70 : 70), 380, 70]], 4);
      // the clock-house on the arch
      rr(g, 610, 120, 280, 200, 16); fs(g, "#f6d3a0", 7);
      g.save(); rr(g, 610, 120, 280, 200, 16); g.clip(); g.strokeStyle = "rgba(150,90,50,.3)"; g.lineWidth = 4; for (let y = 150; y < 320; y += 34) { g.beginPath(); g.moveTo(610, y); g.lineTo(890, y); g.stroke(); } g.restore();
      circ(g, 750, 196, 66); fs(g, GOLD, 7);
      g.beginPath(); g.moveTo(580, 134); g.quadraticCurveTo(750, 0, 920, 134); g.closePath(); fs(g, ROOF[1], 7);
      g.save(); g.beginPath(); g.moveTo(580, 134); g.quadraticCurveTo(750, 0, 920, 134); g.closePath(); g.clip(); for (let y = 50; y < 134; y += 22) for (let x = 560 + (y % 44 ? 20 : 0); x < 940; x += 40) { g.beginPath(); g.arc(x, y + 20, 20, 0, Math.PI); g.strokeStyle = "rgba(120,40,30,.3)"; g.lineWidth = 3; g.stroke(); } g.restore();
      for (const [x, d] of [[630, -1], [870, 1]]) { g.beginPath(); for (let a = 0; a < Math.PI * 3.2; a += 0.2) { const r = 3 + a * 4; g.lineTo(x + d * Math.cos(a) * r, 290 - Math.sin(a) * r); } g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 4; g.stroke(); }
      A.star(g, 750, 30, 18, 8); fs(g, GOLD, 4);
      // the board under the arch, on two ropes
      for (const x of [640, 860]) { g.beginPath(); g.moveTo(x, lgY(x) + 86); g.lineTo(x, 380); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = ROPEC; g.lineWidth = 5; g.stroke(); }
      rr(g, 580, 372, 340, 96, 22); fs(g, CREAM, 7); words(g, "Lantern Market", 750, 420, 300, 46, "#c9506a");
      for (const x of [604, 896]) { circ(g, x, 420, 10); fs(g, GOLD, 3); }
      // hanging points (little brass rings) where the live lanterns hang
      for (const [x] of LG.lants) { circ(g, x, lgY(x) + 88, 9); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); g.strokeStyle = BRASS; g.lineWidth = 3; g.stroke(); }
    }, 1);
  }
  // a far-off tree with a ring platform and its treehouse, a lantern string and a rope ladder; its foot melts into the
  // mist (the midground out over the drop). 560 x 1500 for 3200 world.
  function farTree(v) {
    return bake(560, 1500, (g) => {
      const tr = () => { g.beginPath(); g.moveTo(220, 1500); g.lineTo(226, 260); g.lineTo(334, 260); g.lineTo(340, 1500); g.closePath(); };
      tr(); g.fillStyle = BARK; g.fill(); g.save(); tr(); g.clip(); bark(g, 210, 240, 140, 1280, v * 3 + 1); g.restore(); tr(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      const py = 760 + v * 90;
      g.beginPath(); g.moveTo(80, py + 20); g.lineTo(230, py + 150); g.moveTo(480, py + 20); g.lineTo(330, py + 150); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = WOODD; g.lineWidth = 7; g.stroke();
      // (round 2 tail, Jaime: "a plain oval" platform and a plain box house): a plank deck ring with its rim, brackets and
      // a rope rail, and a proper little cabin on it
      deck(g, 280, py, 250, 30, 5, 110, 0);
      const hx = v ? 360 : 110;
      cabin(g, hx, py, 150, 140, ["#f6d3a0", "#f0c48a"][v], ROOF[v ? 2 : 0], 5, v ? "#5fb6c0" : "#e07a5f");
      g.beginPath(); g.moveTo(v ? 120 : 400, py - 20); g.quadraticCurveTo(280, py + 60, v ? 40 : 520, py - 30); g.strokeStyle = O; g.lineWidth = 3; g.stroke();
      for (let k = 0; k < 4; k++) { const q = (k + 0.5) / 4, x = lerp(v ? 120 : 400, v ? 40 : 520, q), y = lerp(py - 20, py - 30, q) + Math.sin(q * Math.PI) * 40 + 30; lanternBaked(g, x, y, 34, k + v * 3); }
      for (const x of [v ? 470 : 90]) { for (const dx of [-14, 14]) { g.beginPath(); g.moveTo(x + dx, py + 30); g.lineTo(x + dx, py + 330); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); g.strokeStyle = ROPEC; g.lineWidth = 3; g.stroke(); } for (let y = py + 60; y < py + 330; y += 40) { g.beginPath(); g.moveTo(x - 14, y); g.lineTo(x + 14, y); g.strokeStyle = WOODD; g.lineWidth = 6; g.stroke(); } }
      deckRail(g, 280, py, 250, 30, 5, 9);
      crown(g, [[280, 170, 130], [150, 262, 96], [410, 252, 100], [280, 300, 108], [210, 220, 80], [350, 214, 84]], 4);
      const fg = g.createLinearGradient(0, 1050, 0, 1500); fg.addColorStop(0, "rgba(214,228,200,0)"); fg.addColorStop(1, "rgba(214,228,200,1)");
      g.globalCompositeOperation = "source-atop"; g.fillStyle = fg; g.fillRect(0, 1050, 560, 450); g.globalCompositeOperation = "source-over";   // only over the trunk itself
    }, 1);
  }
  function pinPost() { return bake(80, 420, (g) => { shadow(g, 40, 414, 26, 4); rr(g, 30, 30, 20, 386, 6); fs(g, WOODD, 4); circ(g, 40, 30, 12); fs(g, BRASS, 3.5); }); }
  function pinWheel() {   // a paper pinwheel in four lantern colours (it spins, live)
    return bake(180, 180, (g) => {
      g.translate(90, 90);
      for (let k = 0; k < 4; k++) { g.save(); g.rotate(k * Math.PI / 2); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -80); g.quadraticCurveTo(44, -60, 50, -10); g.closePath(); fs(g, LCOL[[0, 1, 2, 3][k]][0], 4.5); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -80); g.lineTo(18, -40); g.closePath(); g.fillStyle = "rgba(255,255,255,.35)"; g.fill(); g.restore(); }
      circ(g, 0, 0, 12); fs(g, GOLD, 4);
    });
  }
  // little things on the platforms (0: crates, a barrel and a flower pot; 1: a bench with cushions and a potted fern;
  // 2: a letterbox, a birdhouse on a post and a watering can). 360 x 260 for 1100 world.
  function props(v) {
    return bake(360, 260, (g) => {
      shadow(g, 180, 252, 160, 7);
      if (v === 0) {
        for (const [x, y, s] of [[40, 150, 100], [140, 170, 80], [70, 60, 84]]) { rr(g, x, y, s, s * 0.9, 8); fs(g, WOODL, 5); g.save(); rr(g, x, y, s, s * 0.9, 8); g.clip(); g.strokeStyle = WOODD; g.lineWidth = 4; for (let k = 1; k < 3; k++) { g.beginPath(); g.moveTo(x, y + k * s * 0.3); g.lineTo(x + s, y + k * s * 0.3); g.stroke(); } g.restore(); g.beginPath(); g.moveTo(x + 8, y + 8); g.lineTo(x + s - 8, y + s * 0.9 - 8); g.strokeStyle = WOODD; g.lineWidth = 5; g.stroke(); }
        rr(g, 236, 150, 70, 100, 18); fs(g, WOOD, 5); for (const y of [172, 226]) { g.beginPath(); g.moveTo(238, y); g.lineTo(304, y); g.strokeStyle = BRASS; g.lineWidth = 5; g.stroke(); }
        circ(g, 120, 150, 20); fs(g, "#ff6b6b", 4); circ(g, 100, 160, 16); fs(g, "#ffc94d", 4);
        rr(g, 282, 200, 40, 50, 8); fs(g, "#e07a5f", 4); leafy(g, [[302, 186, 24]], 2.5);
      } else if (v === 1) {
        rr(g, 40, 150, 230, 20, 8); fs(g, WOOD, 5); rr(g, 40, 90, 230, 20, 8); fs(g, WOOD, 5); grain(g, 44, 150, 222, 20, 2); grain(g, 44, 90, 222, 20, 5);
        for (const x of [56, 250]) { rr(g, x - 8, 90, 16, 160, 5); fs(g, WOODD, 4); }
        for (const [x, c] of [[90, 0], [160, 2], [224, 3]]) { rr(g, x - 28, 124, 56, 30, 12); fs(g, LCOL[c][0], 4); }
        rr(g, 270, 196, 56, 56, 10); fs(g, "#5fb6c0", 4); leafy(g, [[298, 172, 30], [282, 190, 20], [314, 190, 20]], 2.5);
      } else {
        rr(g, 50, 110, 16, 140, 5); fs(g, WOODD, 4); rr(g, 20, 70, 76, 50, [24, 24, 6, 6]); fs(g, "#e07a5f", 5); rr(g, 88, 78, 8, 30, 3); fs(g, GOLD, 3);
        rr(g, 200, 90, 16, 160, 5); fs(g, WOODD, 4); rr(g, 168, 44, 80, 60, 8); fs(g, "#f6d3a0", 5); g.beginPath(); g.moveTo(156, 52); g.lineTo(208, 14); g.lineTo(260, 52); g.closePath(); fs(g, ROOF[0], 5); circ(g, 208, 64, 14); fs(g, "#7a4e3a", 4); rr(g, 202, 84, 12, 6, 2); fs(g, WOODD, 2.5);
        g.beginPath(); g.moveTo(270, 250); g.lineTo(276, 196); g.lineTo(330, 196); g.lineTo(336, 250); g.closePath(); fs(g, "#7fc0d8", 4); g.beginPath(); g.moveTo(330, 206); g.lineTo(346, 182); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = "#7fc0d8"; g.lineWidth = 4; g.stroke();
        for (let k = 0; k < 4; k++) { circ(g, 110 + k * 22, 240, 9); fs(g, LCOL[k][0], 3); }
      }
    }, 1.5);
  }
  function grain(g, x, y, w, h, k) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.strokeStyle = "rgba(122,78,50,.28)"; g.lineWidth = 2; for (let j = 1; j < 3; j++) { g.beginPath(); for (let p = 0; p <= 1.001; p += 0.1) g.lineTo(x + p * w, y + h * j / 3 + Math.sin(p * 7 + k + j) * h * 0.1); g.stroke(); } g.restore(); }

  // ---------- the far view: golden hour through giant trees, the misty forest floor far below ----------
  let sky = null, now = 0, TR = null, WW = {}, SPR = null;
  function bakeSky(W, H, horizon, DPR) {
    const SC = window.SCENE.parts, w = Math.max(1000, Math.round(W * 1.4));
    const grad = A.bake((W + 40) * DPR, (horizon + 40) * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, (horizon + 40) * DPR);
      gr.addColorStop(0, "#4f78dc"); gr.addColorStop(0.42, "#93ade8"); gr.addColorStop(0.72, "#ffc37e"); gr.addColorStop(1, "#ffd98a");   // (round 2: a clear dusk blue, less pink haze)
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, (horizon + 40) * DPR);
    }, 1);
    // the forest floor far below: soft rows of tiny treetops in the mist (it tiles sideways)
    const fh = H - horizon + 30;
    seed = 3;
    const floor = A.bake(w * DPR, fh * DPR, (c) => {
      c.scale(DPR, DPR);
      const gr = c.createLinearGradient(0, 0, 0, fh); gr.addColorStop(0, "#ffd7a6"); gr.addColorStop(0.1, "#c9e0bf"); gr.addColorStop(0.4, "#88c2aa"); gr.addColorStop(1, "#5e9c84");
      c.fillStyle = gr; c.fillRect(0, 0, w, fh);
      for (let row = 0; row < 7; row++) {
        const y = fh * (0.08 + row * 0.14), r = H * (0.012 + row * 0.008), a = 0.4 + row * 0.08;
        for (let x = -r; x < w + r; x += r * (1.3 + rnd() * 0.6)) {
          const yy = y + (rnd() - 0.5) * r;
          c.fillStyle = `rgba(${70 - row * 4},${132 - row * 4},${104 - row * 3},${a.toFixed(2)})`; c.beginPath(); c.arc(x, yy, r, 0, Math.PI * 2); c.arc(x + r * 0.7, yy + r * 0.3, r * 0.8, 0, Math.PI * 2); c.fill();
          c.fillStyle = `rgba(150,210,170,${(a * 0.6).toFixed(2)})`; c.beginPath(); c.arc(x - r * 0.25, yy - r * 0.3, r * 0.45, 0, Math.PI * 2); c.fill();
        }
        c.fillStyle = "rgba(240,246,236,.2)"; c.fillRect(0, y + r * 0.7, w, r * 1.1);   // a band of mist
      }
    }, 1);
    // far trunks: soft lilac columns with faint canopies (no outline: far is soft)
    const ftw = Math.round(W * 0.06), fth = horizon + Math.round(H * 0.22);
    const farT = [0, 1].map((v) => A.bake(ftw * 3 * DPR, fth * DPR, (c) => {
      c.scale(DPR, DPR); const cx = ftw * 1.5;
      c.fillStyle = v ? "#8f86c4" : "#8379bb"; c.fillRect(cx - ftw * 0.32, 0, ftw * 0.64, fth);
      c.fillStyle = "rgba(255,255,255,.14)"; c.fillRect(cx - ftw * 0.32, 0, ftw * 0.14, fth);
      c.fillStyle = "rgba(80,60,120,.16)"; c.fillRect(cx + ftw * 0.12, 0, ftw * 0.2, fth);   // the shaded side
      // (round 2 tail, Jaime: the far trunks wore "several oval-ish shapes overlaid": now soft bark furrows down them)
      c.strokeStyle = "rgba(90,70,130,.32)"; c.lineWidth = Math.max(1, ftw * 0.035); c.lineCap = "round";
      for (let k = 0; k < 4; k++) { const gx = cx - ftw * 0.22 + k * ftw * 0.14; c.beginPath(); for (let yy = 0; yy <= fth; yy += fth / 14) c.lineTo(gx + Math.sin(yy / fth * 11 + k * 1.7 + v) * ftw * 0.025, yy); c.stroke(); }
      for (let k = 0; k < 5; k++) { const kx = cx + ((k * 37) % 5 - 2) * ftw * 0.07, ky = fth * (0.2 + k * 0.13); c.beginPath(); c.moveTo(kx - ftw * 0.04, ky); c.quadraticCurveTo(kx, ky + ftw * 0.08, kx + ftw * 0.04, ky); c.stroke(); }   // little knot curves
      crown(c, [[cx, fth * 0.06, ftw * 1.2], [cx - ftw * 0.8, fth * 0.12, ftw * 0.8], [cx + ftw * 0.8, fth * 0.1, ftw * 0.9]], 0, ["#6b8f80", "#7a9e8a", "#94b6a0"]);
      c.strokeStyle = v ? "#8f86c4" : "#8379bb"; c.lineWidth = ftw * 0.12; c.lineCap = "round";
      c.beginPath(); c.moveTo(cx + ftw * 0.3, fth * 0.42); c.quadraticCurveTo(cx + ftw * 0.8, fth * 0.38, cx + ftw * 1.1, fth * 0.3); c.moveTo(cx - ftw * 0.3, fth * 0.6); c.quadraticCurveTo(cx - ftw * 0.8, fth * 0.56, cx - ftw * 1.05, fth * 0.5); c.stroke();
      crown(c, [[cx + ftw * 1.1, fth * 0.29, ftw * 0.35], [cx - ftw * 1.05, fth * 0.49, ftw * 0.3]], 0, ["#6b8f80", "#7a9e8a", "#94b6a0"]);
      const ry = fth * (0.5 + v * 0.12);   // a soft little deck (planked rim) and a cabin with a roof, far off and hazy
      c.fillStyle = "#a898c8"; c.beginPath(); c.ellipse(cx, ry + ftw * 0.05, ftw * 0.85, ftw * 0.12, 0, 0, Math.PI); c.lineTo(cx - ftw * 0.85, ry); c.ellipse(cx, ry, ftw * 0.85, ftw * 0.12, 0, Math.PI, 0, true); c.fill();
      c.fillStyle = "#b9a8d8"; c.beginPath(); c.ellipse(cx, ry, ftw * 0.85, ftw * 0.12, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = "rgba(90,70,130,.3)"; c.lineWidth = Math.max(0.8, ftw * 0.02); c.beginPath(); c.ellipse(cx, ry, ftw * 0.6, ftw * 0.08, 0, 0, Math.PI * 2); c.stroke();
      for (let k = 0; k < 7; k++) { const a = Math.PI * (0.1 + k * 0.13), px = cx - Math.cos(a) * ftw * 0.83, py = ry + Math.sin(a) * ftw * 0.11; c.beginPath(); c.moveTo(px, py); c.lineTo(px, py - ftw * 0.16); c.stroke(); }
      c.fillStyle = "#c9b8e4"; c.fillRect(cx - ftw * 0.75, ry - ftw * 0.42, ftw * 0.5, ftw * 0.42);
      c.strokeStyle = "rgba(90,70,130,.25)"; for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(cx - ftw * 0.75, ry - ftw * 0.105 * k); c.lineTo(cx - ftw * 0.25, ry - ftw * 0.105 * k); c.stroke(); }
      c.beginPath(); c.moveTo(cx - ftw * 0.82, ry - ftw * 0.4); c.lineTo(cx - ftw * 0.5, ry - ftw * 0.72); c.lineTo(cx - ftw * 0.18, ry - ftw * 0.4); c.closePath(); c.fillStyle = "#a99ccc"; c.fill();
      c.fillStyle = "rgba(255,255,255,.2)"; c.beginPath(); c.moveTo(cx - ftw * 0.5, ry - ftw * 0.72); c.lineTo(cx - ftw * 0.82, ry - ftw * 0.4); c.lineTo(cx - ftw * 0.7, ry - ftw * 0.4); c.closePath(); c.fill();
      c.fillStyle = "#ffe0a0"; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(cx + (k % 2 ? 4 : -4), fth * (0.3 + k * 0.17), Math.max(1.5, ftw * 0.07), 0, Math.PI * 2); c.fill(); }
      c.beginPath(); c.arc(cx - ftw * 0.5, ry - ftw * 0.2, Math.max(1.5, ftw * 0.08), 0, Math.PI * 2); c.fill();
      for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(cx + ftw * (0.1 + k * 0.22), ry + ftw * 0.1 + Math.sin(k) * ftw * 0.05, Math.max(1.2, ftw * 0.06), 0, Math.PI * 2); c.fillStyle = LCOL[(k + v) % 7][0]; c.fill(); }
      const fg = c.createLinearGradient(0, fth * 0.7, 0, fth); fg.addColorStop(0, "rgba(255,228,192,0)"); fg.addColorStop(1, "rgba(255,228,192,1)");
      c.fillStyle = fg; c.fillRect(0, fth * 0.7, ftw * 3, fth * 0.3);
    }, 1));
    // nearer trunks: warm bark, a ring platform with a treehouse and a lantern string, leafy tops; mist swallows the foot
    const mtw = Math.round(W * 0.085), mth = horizon + Math.round(H * 0.34);
    const midT = [0, 1, 2].map((v) => A.bake(mtw * 4 * DPR, mth * DPR, (c) => {
      c.scale(DPR, DPR); c.lineJoin = "round"; c.lineCap = "round"; const cx = mtw * 2, lw = Math.max(1.5, W / 520);
      c.fillStyle = "#b07a56"; c.fillRect(cx - mtw * 0.35, 0, mtw * 0.7, mth);
      c.fillStyle = "rgba(255,220,170,.22)"; c.fillRect(cx - mtw * 0.35, 0, mtw * 0.16, mth);
      c.fillStyle = "rgba(80,40,20,.16)"; c.fillRect(cx + mtw * 0.12, 0, mtw * 0.23, mth);   // the shaded side
      c.strokeStyle = "rgba(110,62,36,.5)"; c.lineWidth = lw * 0.9;   // bark grooves
      for (let k = 0; k < 5; k++) { const gx = cx - mtw * 0.26 + k * mtw * 0.13; c.beginPath(); for (let y = 0; y <= mth; y += mth / 12) c.lineTo(gx + Math.sin(y / mth * 9 + k * 2 + v) * mtw * 0.03, y); c.stroke(); }
      c.strokeStyle = "rgba(122,78,50,.55)"; c.lineWidth = lw; c.beginPath(); c.moveTo(cx - mtw * 0.35, 0); c.lineTo(cx - mtw * 0.35, mth); c.moveTo(cx + mtw * 0.35, 0); c.lineTo(cx + mtw * 0.35, mth); c.stroke();
      const py = horizon * (0.45 + v * 0.14);   // the ring platform
      c.strokeStyle = O; c.lineWidth = lw;
      // (round 2 tail, Jaime: plain oval, plain rectangle, plain circles): a plank deck ring with brackets and a rail, a
      // proper cabin, scalloped layered crowns
      deck(c, cx, py + mtw * 0.07, mtw * 1.05, mtw * 0.13, lw * 0.7, mtw * 0.7, 0);
      cabin(c, cx - mtw * 1.0, py + mtw * 0.07, mtw * 0.65, mtw * 0.52, ["#f6d3a0", "#f0c48a", "#e8b97c"][v], ROOF[v], lw * 0.7, ["#e07a5f", "#5fb6c0", "#b9a0f0"][v]);
      deckRail(c, cx, py + mtw * 0.07, mtw * 1.05, mtw * 0.13, lw * 0.6, 8);
      c.beginPath(); c.moveTo(cx + mtw * 0.35, py - mtw * 0.7); c.quadraticCurveTo(cx + mtw * 1.2, py - mtw * 0.3, cx + mtw * 1.9, py - mtw * 0.8); c.strokeStyle = "rgba(122,78,50,.6)"; c.stroke();
      for (let k = 0; k < 4; k++) { const t = (k + 0.5) / 4, x = cx + mtw * (0.35 + 1.55 * t), y = py - mtw * (0.7 - Math.sin(t * Math.PI) * 0.32) + mtw * 0.16, s = mtw * 0.26; glowRings(c, x, y, s * 0.95, k + v * 2); paperLantern(c, x, y, s, k + v * 2, lw * 0.7); }
      c.strokeStyle = O; c.lineWidth = lw;
      crown(c, [[cx, 0.02 * mth, 1.3 * mtw], [cx - mtw, 0.09 * mth, 0.85 * mtw], [cx + mtw, 0.08 * mth, 0.95 * mtw], [cx + 0.4 * mtw, 0.13 * mth, 0.8 * mtw]], lw * 0.5, ["#4f8f5c", "#6fae72", "#8cc884"]);
      const fg = c.createLinearGradient(0, horizon, 0, mth); fg.addColorStop(0, "rgba(255,228,192,0)"); fg.addColorStop(1, "rgba(184,214,196,1)");
      c.fillStyle = fg; c.fillRect(0, horizon, mtw * 4, mth - horizon);
    }, 1));
    // the canopy over the top of the view: bold leaf clusters, lanterns hanging on strings (it tiles sideways)
    const ch = Math.round(H * 0.2);
    seed = 17;
    const canopy = A.bake(w * DPR, ch * DPR, (c) => {
      c.scale(DPR, DPR); c.lineJoin = "round"; c.lineCap = "round"; const lw = Math.max(2, W / 380);
      const L = []; for (let x = -20; x < w + 40; x += H * (0.05 + rnd() * 0.04)) L.push([x, ch * (0.1 + rnd() * 0.45 * (0.5 + 0.5 * Math.sin(x / w * Math.PI * 6))), H * (0.04 + rnd() * 0.035)]);
      for (let k = 0; k < 9; k++) {   // lanterns dangling from the leaves
        const x = (k + 0.5) / 9 * w + (rnd() - 0.5) * 30, y = ch * (0.55 + rnd() * 0.3), s = H * 0.05;
        c.beginPath(); c.moveTo(x, 0); c.lineTo(x, y - s * 0.5); c.strokeStyle = O; c.lineWidth = lw * 0.7; c.stroke();
        glowRings(c, x, y, s * 0.9, k); paperLantern(c, x, y, s, k, lw * 0.8);
      }
      // (Mr. Picky) depth: a dark back layer peeking out lower, the outlined body, then colour-blocked scallops along each
      // cluster's lower edge, lighter scallops up top, leaf ticks and light dots
      c.beginPath(); for (const [x, y, r] of L) { const bx = x + r * 0.45, by = y + r * 0.25; c.moveTo(bx + r * 0.8, by); c.arc(bx, by, r * 0.8, 0, Math.PI * 2); }
      c.strokeStyle = O; c.lineWidth = lw * 2; c.stroke(); c.fillStyle = "#3b7f4d"; c.fill();
      c.beginPath(); c.rect(0, -10, w, 10); for (const [x, y, r] of L) { c.moveTo(x + r, y); c.arc(x, y, r, 0, Math.PI * 2); }
      c.stroke(); c.fillStyle = "#4f9a5e"; c.fill(); c.fillRect(0, -10, w, 12);
      c.save(); c.beginPath(); c.rect(0, -10, w, 10); for (const [x, y, r] of L) { c.moveTo(x + r, y); c.arc(x, y, r, 0, Math.PI * 2); } c.clip();
      for (const [x, y, r] of L) {
        c.beginPath(); for (let k = -2; k <= 2; k++) { const a = Math.PI / 2 + k * 0.5, sx = x + Math.cos(a) * r * 0.8, sy = y + Math.sin(a) * r * 0.8; c.moveTo(sx + r * 0.34, sy); c.arc(sx, sy, r * 0.34, 0, Math.PI * 2); } c.fillStyle = "#438b55"; c.fill();
        c.beginPath(); for (let k = -1; k <= 1; k++) { const a = -Math.PI / 2 - 0.5 + k * 0.6, sx = x + Math.cos(a) * r * 0.42, sy = y + Math.sin(a) * r * 0.42; c.moveTo(sx + r * 0.36, sy); c.arc(sx, sy, r * 0.36, 0, Math.PI * 2); } c.fillStyle = "#62b06a"; c.fill();
        c.strokeStyle = "rgba(40,90,50,.45)"; c.lineWidth = Math.max(1, lw * 0.5); c.beginPath();
        for (let k = 0; k < 5; k++) { const a = k * 1.25 + x * 0.013, sx = x + Math.cos(a) * r * 0.62, sy = y + Math.sin(a) * r * 0.55, l = r * 0.16; c.moveTo(sx - l, sy + l * 0.3); c.quadraticCurveTo(sx, sy - l * 0.5, sx + l, sy + l * 0.3); } c.stroke();
        c.beginPath(); c.arc(x - r * 0.35, y - r * 0.4, r * 0.14, 0, Math.PI * 2); c.arc(x + r * 0.1, y - r * 0.55, r * 0.09, 0, Math.PI * 2); c.fillStyle = "#8fd47a"; c.fill();
      }
      c.restore();
    }, 1);
    // golden sun rays slanting down through the canopy
    const rw = Math.round(W * 0.7), rh = horizon + Math.round(H * 0.2);
    const rays = A.bake(Math.round(rw * DPR / 2), Math.round(rh * DPR / 2), (c) => {
      c.scale(DPR / 2, DPR / 2);
      for (const [x0, wd] of [[0.15, 0.07], [0.42, 0.11], [0.7, 0.06], [0.9, 0.09]]) {
        c.beginPath(); c.moveTo(rw * x0, 0); c.lineTo(rw * (x0 + wd), 0); c.lineTo(rw * (x0 + wd - 0.3), rh); c.lineTo(rw * (x0 - 0.3 - wd * 0.6), rh); c.closePath();
        const gr = c.createLinearGradient(0, 0, 0, rh); gr.addColorStop(0, "rgba(255,236,170,.5)"); gr.addColorStop(1, "rgba(255,236,170,0)"); c.fillStyle = gr; c.fill();
      }
    }, 1);
    const hh = Math.round(H * 0.12), haze = A.bake((W + 40) * DPR, hh * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, hh * DPR);
      gr.addColorStop(0, "rgba(255,226,190,0)"); gr.addColorStop(0.4, "rgba(255,226,190,.3)"); gr.addColorStop(1, "rgba(255,226,190,0)");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, hh * DPR);
    }, 1);
    sky = { key: W + "x" + H + "x" + DPR, grad, floor, fh, farT, ftw, fth, midT, mtw, mth, canopy, ch, rays, rw, rh, haze, hh, w, sun: SC.sunArt(H * 0.5 * DPR / 200) };
  }
  const px = (v, DPR) => Math.round(v * DPR) / DPR;
  function drawSky(g, W, H, horizon, skyX, t, DPR) {
    now = performance.now() / 1000;
    if (!sky || sky.key !== W + "x" + H + "x" + DPR) bakeSky(W, H, horizon, DPR);
    g.drawImage(sky.grad, 0, 0, sky.grad.width, (horizon + 20) * DPR, -20, -20, W + 40, horizon + 20);
    const sr = H * 0.25, sunX = mod(W * 0.62 - skyX * 0.04, W * 1.8) - W * 0.4;
    g.drawImage(sky.sun, px(sunX - sr, DPR), px(horizon * 0.78 - sr, DPR), sky.sun.width / DPR, sky.sun.height / DPR);
    // the drop: the forest floor far below
    const fo = px(mod(-skyX * 0.1, sky.w), DPR);
    for (let k = -1; k <= 1; k++) { const ox = fo + k * sky.w; if (ox > W || ox + sky.w < 0) continue; g.drawImage(sky.floor, ox, horizon - 10, sky.w, sky.fh); }
    // far trunks, then nearer ones (wrapping round the view), the rays, the canopy over the top
    const wrapW = W * 1.6;
    for (let i = 0; i < 7; i++) {
      const x = mod(i * wrapW / 7 + 30 - skyX * 0.07, wrapW) - W * 0.3, im = sky.farT[i % 2], ww = sky.ftw * 3;
      if (x + ww < 0 || x - ww > W) continue;
      g.drawImage(im, px(x - ww / 2, DPR), px(horizon * (i % 3 ? 0 : 0.04), DPR), ww, sky.fth);
    }
    for (let i = 0; i < 4; i++) {
      const x = mod(i * wrapW / 4 + 120 - skyX * 0.2, wrapW) - W * 0.3, im = sky.midT[i % 3], ww = sky.mtw * 4;
      if (x + ww < 0 || x - ww > W) continue;
      g.drawImage(im, px(x - ww / 2, DPR), 0, ww, sky.mth);
    }
    g.globalAlpha = 0.4 + 0.2 * Math.sin(t * 0.6);
    g.drawImage(sky.rays, px(mod(W * 0.45 - skyX * 0.05, W * 1.6) - W * 0.45, DPR), 0, sky.rw, sky.rh); g.globalAlpha = 1;
    const co = px(mod(-skyX * 0.35, sky.w), DPR);
    for (let k = -1; k <= 1; k++) { const ox = co + k * sky.w; if (ox > W || ox + sky.w < 0) continue; g.drawImage(sky.canopy, ox, -2 + Math.sin(t * 0.5) * 1.5, sky.w, sky.ch); }
  }
  function drawHaze(g, W, H, horizon) { if (sky) g.drawImage(sky.haze, -20, horizon - H * 0.04, W + 40, sky.hh); }

  // ---------- the road ----------
  const ROAD = ["#d8925a", "#cd8750"], PLAT = ["#f6d9a4", "#efcd94"], WALK = ["#f6dcaa", "#efd09a"], BEAM = "#9a6440", VERGE = "#c98b55",
    KERB = ["#f0574a", "#fffaf3"], PAINT = "#fffaf3", HOLLOW = ["#7e5538", "#744d33"];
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
  // (Mr. Picky) plank texture: board seams running along (staggered so board ends don't line up), a nail pair at each
  // board end, and grain streaks close up. us: the seam positions (road half-widths); it's fixed to the road piece.
  const hsh = (i, k) => mod(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453, 1);
  function planks(g, i, x1, y1, w1, x2, y2, w2, us, col) {
    const dy = y1 - y2; if (dy < 0.6 || w1 < 18) return;
    g.strokeStyle = col || "rgba(110,60,30,.26)"; g.lineWidth = Math.max(0.6, w1 * 0.006); g.beginPath();
    us.forEach((u, k) => { g.moveTo(x1 + u * w1, y1); g.lineTo(x2 + u * w2, y2); });
    // board ends: a short seam across between two seams, now and then (never all at once)
    us.forEach((u, k) => { if (k === us.length - 1 || hsh(i, k) > 0.28) return; const v = us[k + 1], pc = 0.3 + hsh(i, k + 9) * 0.4, y = lerp(y1, y2, pc), w = lerp(w1, w2, pc), x = lerp(x1, x2, pc); g.moveTo(x + u * w, y); g.lineTo(x + v * w, y); });
    g.stroke();
    if (w1 > 90 && dy > 3) {   // nails and grain, close up
      g.fillStyle = "rgba(90,50,30,.4)"; g.beginPath();
      us.forEach((u, k) => { if (k === us.length - 1 || i % 2) return; const v = us[k + 1], m = (u + v) / 2, d = (v - u) * 0.28, y = y1 - dy * 0.15, r = Math.max(0.8, w1 * 0.005); for (const e of [m - d, m + d]) { const x = x1 + e * w1; g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); } });
      g.fill();
      g.strokeStyle = "rgba(255,230,190,.22)"; g.lineWidth = Math.max(0.6, w1 * 0.004); g.beginPath();
      for (let k = 0; k < 3; k++) { const u = us[0] + (us[us.length - 1] - us[0]) * hsh(i, k + 20), pc = hsh(i, k + 30) * 0.6, l = 0.12 + hsh(i, k + 40) * 0.2; g.moveTo(lerp(x1, x2, pc) + u * lerp(w1, w2, pc), lerp(y1, y2, pc)); g.lineTo(lerp(x1, x2, pc + l) + u * lerp(w1, w2, pc + l), lerp(y1, y2, pc + l)); }
      g.stroke();
    }
  }
  const ROAD_SEAMS = [-0.8, -0.5, -0.2, 0.1, 0.4, 0.75], WALK_L = [-1.36, -1.24, -1.12], WALK_R = [1.12, 1.24, 1.36];
  let padAt = new Map();
  function segment(g, s, p1, p2, W, START) {
    const x1 = p1.x, y1 = p1.y, w1 = p1.w, x2 = p2.x, y2 = p2.y - 0.8, w2 = p2.w, i = s.i, z = s.zone;
    const o = Math.max(0.6 / Math.max(1, w1), 0.014);
    if (z === "gap" && window.JUMPS) return;   // the gap: nothing but the mist far below
    if (z === "hollow") { g.fillStyle = HOLLOW[Math.floor(i / 2) % 2]; g.fillRect(0, y2, W, y1 - y2); }
    if (s.deck) {   // a walkway or a bridge: planks to the rope rails, a dark beam at the edge, nothing below
      const grand = z === "grand";
      pair(g, x1, y1, w1, x2, y2, w2, 1.36, 1.46, BEAM);
      pair(g, x1, y1, w1, x2, y2, w2, 1.46, 1.46 + o, O);
      pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.36, WALK[(i + 1) % 2]);
      if (grand) pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.05, BRASS);
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, ROAD[i % 2]);
      planks(g, i, x1, y1, w1, x2, y2, w2, ROAD_SEAMS); planks(g, i + 3, x1, y1, w1, x2, y2, w2, WALK_L, "rgba(150,95,50,.3)"); planks(g, i + 5, x1, y1, w1, x2, y2, w2, WALK_R, "rgba(150,95,50,.3)");
      if (i % 2 === 0) poly(g, x1 - w1 * 1.36, y1, x1 + w1 * 1.36, y1, x1 + w1 * 1.36, y1 - Math.max(0.6, (y1 - y2) * 0.12), x1 - w1 * 1.36, y1 - Math.max(0.6, (y1 - y2) * 0.12), "#c28a55");
      if (z === "ramp") {   // the kicker: bright arrows pointing up and over
        const k = i - TR.stretch.ramp;
        if (k % 4 < 2) { g.fillStyle = k % 8 < 4 ? GOLD : LCOL[0][0]; g.beginPath(); const P = (pc, u) => [lerp(x1, x2, pc) + u * lerp(w1, w2, pc), lerp(y1, y2, pc)];
          [[-0.5, 0], [0, 1], [0.5, 0], [0.3, 0], [0, 0.6], [-0.3, 0]].forEach(([u, v], n) => { const pt = P(v, u); n ? g.lineTo(pt[0], pt[1]) : g.moveTo(pt[0], pt[1]); }); g.closePath(); g.fill(); }
        return;
      }
      if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, "rgba(255,250,243,.85)");
      pads(g, s, x1, y1, w1, x2, y2, w2);
      return;
    }
    // a platform: planks out to its edge, a dark rim, then the drop
    const eL = s.edgeL, eR = s.edgeR, hol = z === "hollow";
    if (!hol) for (const [side, e] of [[-1, eL], [1, eR]]) {
      band(g, x1, y1, w1, x2, y2, w2, side, e + 0.14, e + 0.14 + o * 2, O);
      band(g, x1, y1, w1, x2, y2, w2, side, e, e + 0.14, BEAM);
      band(g, x1, y1, w1, x2, y2, w2, side, 1.18, e, PLAT[i % 2]);
    }
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.18, hol ? "#5a3826" : VERGE);
    pair(g, x1, y1, w1, x2, y2, w2, 1, 1.11, KERB[Math.floor(i / 2) % 2]);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.11 + o, O);
    const startLine = i === START || i === START + 1;
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, startLine ? PAINT : ROAD[i % 2]);
    if (startLine) { window.SCENE.checker(g, i - START, x1, y1, w1, x2, y2, w2); return; }
    planks(g, i, x1, y1, w1, x2, y2, w2, ROAD_SEAMS, hol ? "rgba(60,30,15,.3)" : null);
    if (!hol) for (const [side, e] of [[-1, eL], [1, eR]]) { const us = []; for (let u = 1.45; u < e - 0.1; u += 0.32) us.push(side * u); if (us.length > 1) planks(g, i + 7, x1, y1, w1, x2, y2, w2, side < 0 ? us.reverse() : us, "rgba(150,100,55,.3)"); }   // the platform's boards
    pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, PAINT);
    if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, PAINT);
    window.SCENE.marks(g, i, x1, y1, w1, x2, y2, w2);
  }
  // the boost pads on the bridge's far side: a lantern-coloured pad, chevrons lighting up one after another
  const PADC = [LCOL[0][0], LCOL[1][0], LCOL[2][0], LCOL[3][0]];
  function pads(g, s, x1, y1, w1, x2, y2, w2) {
    const list = padAt.get(s.i); if (!list) return;
    for (const { p, k } of list) {
      const P = (pc, off) => [lerp(x1, x2, pc) + (p.x + off) * lerp(w1, w2, pc), lerp(y1, y2, pc)];
      const q = (pa, pb, xa, xb, col) => { const a = P(pa, xa), b = P(pa, xb), c = P(pb, xb), d = P(pb, xa); poly(g, a[0], a[1], b[0], b[1], c[0], c[1], d[0], d[1], col); };
      const hw = 0.26, e = Math.max(0.012, 0.9 / Math.max(1, w1));
      q(0, 1, -hw - e, hw + e, O);
      q(k === 0 ? 0.06 : 0, k === p.len - 1 ? 0.94 : 1, -hw, hw, "#7a5a9a");
      const lit = Math.floor(now * 9) % p.len === k;
      g.fillStyle = lit ? "#fffbe6" : PADC[k % 4]; g.beginPath();
      const pts = [[-0.17, 0.12], [0, 0.55], [0.17, 0.12], [0.17, 0.42], [0, 0.88], [-0.17, 0.42]];
      pts.forEach(([u, v], n) => { const pt = P(v, u); n ? g.lineTo(pt[0], pt[1]) : g.moveTo(pt[0], pt[1]); }); g.closePath(); g.fill();
    }
  }

  // ---------- ropes, rails and lanterns (drawn from the sprite pass, far to near) ----------
  const ROPEC = "#e8c48a", HANGC = "#c99a62";
  let cT = -1; const prev = [], rprev = []; let VK = 0, DPRn = 1, LANT = null;
  function frameStart(g, t) {
    if (t === cT) return;
    cT = t; prev.length = 0; rprev.length = 0;
    const cw = g.canvas.width / DPRn, chh = g.canvas.height / DPRn, hz = Math.round(chh * 0.42);
    VK = (chh - hz) / (1300 * cw / 2);   // screen pixels up per world unit, per road half-width pixel
  }
  // a baked paper lantern with its glow, centred at x, y, s across (picked from mips)
  function lant(g, x, y, s, c) { if (s < 2) return; const m = LANT[c % LANT.length], im = A.pick(m, s * 2.7 * DPRn); g.drawImage(im, x - s * 1.35, y - s * 1.4, s * 2.7, s * 2.7); }
  function cable(g, sp, sx, sy, ww, clip, t, draw, SP) {
    const Wv = g.canvas.width / DPRn, LWX = Wv * 0.011;   // (art round 3: no gigantic cables right by the camera)
    const B = TR.bridges[sp.b], rw = ww * 1300 / WW[sp.kind], P = prev[sp.b];
    if (!sp.tower && !sp.anchor && rw < 4 && sp.n % 6 !== 1) return;
    if (sp.tower) draw(SP[sp.kind], sx, sy, ww, clip);
    const vk = VK * rw, wob = B.rope && !sp.tower && !sp.anchor ? Math.sin(t * 1.7 + sp.n * 0.3) * 60 : Math.sin(t * 0.8 + sp.n * 0.05) * 25;
    const off = B.cx * rw, yT = sy - (sp.h + (sp.tower || sp.anchor ? 0 : wob)) * vk, yR = sy - B.rail * vk, xl = sx - off, xr = sx + off;
    const clipIt = clip < sy - 1;
    if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, g.canvas.width / DPRn + 40, clip + 20); g.clip(); }
    g.lineCap = "round"; const fadeA = Math.max(0, Math.min(1, (Wv * 2.4 - rw) / (Wv * 1.1))); if (fadeA <= 0) { if (clipIt) g.restore(); return; } g.globalAlpha = fadeA;   // fades out over the last few road pieces
    if (!sp.tower && !sp.anchor && rw > 2.5) {
      g.beginPath(); g.moveTo(xl, sy); g.lineTo(xl, yT); g.moveTo(xr, sy); g.lineTo(xr, yT);
      g.strokeStyle = HANGC; g.lineWidth = Math.min(Math.max(0.7, rw * 0.02), LWX); g.stroke();
    }
    if (P) {
      const lw = Math.min(Wv * 0.0062, Math.max(1.1, (rw + P.rw) / 2 * (B.rope ? 0.04 : 0.06)));
      g.beginPath(); g.moveTo(P.xl, P.yT); g.lineTo(xl, yT); g.moveTo(P.xr, P.yT); g.lineTo(xr, yT);
      g.strokeStyle = O; g.lineWidth = Math.min(lw + Math.max(1, lw * 0.6), LWX); g.stroke();
      g.strokeStyle = ROPEC; g.lineWidth = Math.min(lw, LWX); g.stroke();
      if (!sp.tower && !P.tower) {
        g.beginPath(); g.moveTo(P.xl, P.yR); g.lineTo(xl, yR); g.moveTo(P.xr, P.yR); g.lineTo(xr, yR);
        g.strokeStyle = B.rope ? ROPEC : BRASS; g.lineWidth = Math.min(Math.max(0.8, rw * 0.028), LWX); g.stroke();
      }
    }
    if (sp.anchor) for (const x of [xl, xr]) draw(SP.anchor, x, sy, rw * 520 / 1300, clip);
    if (!sp.tower && !sp.anchor && sp.n % 6 === 3 && rw > 3) {   // a paper lantern hanging off the main rope
      const s = Math.max(3, rw * 0.17), sw = Math.sin(t * 1.6 + sp.n) * s * 0.12;
      for (const [x, k] of [[xl, 0], [xr, 3]]) {
        g.beginPath(); g.moveTo(x, yT); g.lineTo(x + sw, yT + s * 0.5); g.strokeStyle = O; g.lineWidth = Math.min(Math.max(0.8, s * 0.05), LWX); g.stroke();
        lant(g, x + sw, yT + s * 1.0, s, (sp.n >> 1) + k);
      }
    }
    g.globalAlpha = 1; if (clipIt) g.restore();
    prev[sp.b] = { xl, xr, yT, yR, rw, tower: !!sp.tower };
  }
  // the walkways' rope rails: posts, a rope between their tops, a lantern on every third post
  function rail(g, sp, sx, sy, ww, clip, t) {
    const Wv = g.canvas.width / DPRn, LWX = Wv * 0.011;   // (art round 3: no gigantic cables right by the camera)
    const rw = ww, P = rprev[sp.r], vk = VK * rw, xs = sp.side ? [sx + 1.42 * rw] : [sx - 1.42 * rw, sx + 1.42 * rw], top = sy - 420 * vk;
    const lw = Math.min(Wv * 0.0062, Math.max(0.8, rw * 0.035)), clipIt = clip < sy - 1;
    if (rw < 1.2) { rprev[sp.r] = { xs, top, rw }; return; }
    if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, g.canvas.width / DPRn + 40, clip + 20); g.clip(); }
    g.lineCap = "round"; const fadeA = Math.max(0, Math.min(1, (Wv * 2.4 - rw) / (Wv * 1.1))); if (fadeA <= 0) { if (clipIt) g.restore(); return; } g.globalAlpha = fadeA;   // fades out over the last few road pieces
    g.beginPath(); for (const x of xs) { g.moveTo(x, sy); g.lineTo(x, top); }
    g.strokeStyle = O; g.lineWidth = Math.min(lw * 2.2, LWX); g.stroke(); g.strokeStyle = BARK; g.lineWidth = Math.min(lw * 1.3, LWX); g.stroke();
    if (P && P.xs.length === xs.length) {
      g.beginPath(); xs.forEach((x, k) => { const mx = (P.xs[k] + x) / 2, my = Math.max(P.top, top) + Math.abs(top - P.top) * 0.2 + 30 * vk; g.moveTo(P.xs[k], P.top); g.quadraticCurveTo(mx, my, x, top); });
      g.strokeStyle = O; g.lineWidth = Math.min(lw * 1.5, LWX); g.stroke(); g.strokeStyle = ROPEC; g.lineWidth = Math.min(lw * 0.8, LWX); g.stroke();
    }
    if (sp.n % 3 === 0 && rw > 3) for (const x of xs) {
      const s = Math.max(3, rw * 0.17), swy = Math.sin(t * 2 + sp.n) * s * 0.1;
      lant(g, x + swy, top - s * 0.45, s, sp.n + (x > sx ? 2 : 0));
    }
    g.globalAlpha = 1; if (clipIt) g.restore();
    rprev[sp.r] = { xs, top, rw };
  }
  // a string of paper lanterns right across the road, from post to post, swaying a little
  function lstring(g, sp, sx, sy, ww, clip, t, draw, SP) {
    const Wv = g.canvas.width / DPRn, LWX = Wv * 0.011;   // (art round 3: no gigantic cables right by the camera)
    const rw = ww * 1300 / WW.lstring, vk = VK * rw, xs = [sx - 1.75 * rw, sx + 1.75 * rw], top = sy - 2500 * vk;
    if (top > clip) return;
    for (const x of xs) draw(SP.lpole, x, sy, rw * 300 / 1300, clip);
    const sag = 360 * vk, lw = Math.max(0.8, rw * 0.018), sw = Math.sin(t * 1.3 + sp.ph) * 40 * vk;
    g.beginPath(); g.moveTo(xs[0], top); g.quadraticCurveTo(sx + sw, top + sag * 2, xs[1], top);
    g.strokeStyle = O; g.lineWidth = Math.min(lw * 1.8, LWX); g.stroke(); g.strokeStyle = "#fbe7c0"; g.lineWidth = Math.min(lw * 0.8, LWX); g.stroke();
    const n = 9, s = Math.max(3, rw * 0.17), stepK = rw < 5 ? 2 : 1;   // far off, every other lantern is plenty
    if (rw < 2) return;
    for (let k = 1; k < n; k += stepK) {
      const u = k / n, x = (1 - u) * (1 - u) * xs[0] + 2 * u * (1 - u) * (sx + sw) + u * u * xs[1], y = top + 2 * u * (1 - u) * sag * 2;
      const dx = Math.sin(t * 2 + k + sp.ph) * s * 0.08;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx, y + s * 0.4); g.strokeStyle = O; g.lineWidth = Math.min(lw, LWX); g.stroke();
      lant(g, x + dx, y + s * 0.85, s, k + Math.round(sp.ph));
    }
  }

  // ---------- moving things by the road (returns true if it drew the sprite itself) ----------
  const KIT = () => window.SCENE.kit;
  function ahead(sp) {   // road pieces from you to sp.seg (negative once you're past)
    const R = window.__racer, me = R && R.player && R.player(); if (!me || !TR || sp.seg == null) return 999;
    const d = mod(sp.seg - TR.at(me.z).i, TR.N); return d > TR.N / 2 ? d - TR.N : d;
  }
  const nearFade = (sp, d0, d1) => clamp((ahead(sp) - d0) / (d1 - d0), 0, 1);
  // (fence sweep) roadside fences run ALONG the road's edge, post to post (js/scenery.js KIT.fence), not as pictures facing you
  const FENCES = { fence: { kinds: ["fence"], W: 900, h: 348, pw: 56, post: BARK, cap: null, every: 3, rails: [[284, 50, WOODD, 0], [155, 40, WOODD, 0]] } };
  // (r3-d3: the audit's "cards side by side": these rows of face-on pictures are laid along the road as one wall each)
  const PICWALLS = [{ kinds: ["bark0", "bark1"], W: 1400, gap: 5, inset: 600, crop: [0.02, 0.98] }];
  function special(g, sp, sx, sy, ww, clip, t, draw, SP, DPR) {
    if (window.SCENE.kit.picWalls(g, sp, sx, sy, ww, clip, SP, DPR, PICWALLS)) return true;   // the great trunk
    const k = sp.kind;
    if (FENCES[sp.kind]) return window.SCENE.kit.fence(g, sp, sx, sy, ww, clip, FENCES[sp.kind]);
    DPRn = DPR; frameStart(g, t);
    if (k === "hang" || k === "anchor" || k === "tower" || k === "rtower") { cable(g, sp, sx, sy, ww, clip, t, draw, SP); return true; }
    if (k === "rail") { rail(g, sp, sx, sy, ww, clip, t); return true; }
    if (k === "lstring") { lstring(g, sp, sx, sy, ww, clip, t, draw, SP); return true; }
    if (k === "falls") { draw(SP["falls_" + mod(Math.floor(t * 8 + sp.ph), 3)], sx, sy, ww, clip); return true; }
    if (k === "lpost") { draw(SP["lpost" + (Math.floor(sp.ph * 7) % 7)], sx, sy, ww, clip); return true; }
    if (sp.lift != null) { const up = sp.lift * VK * ww * 1300 / WW[k]; draw(SP[k], sx, sy - up, ww, clip); return true; }
    if (k === "hall") {   // the Town Hall: its clock keeps the real time, the bell swings, the flags fly, the lanterns sway
      draw(SP.hall, sx, sy, ww, clip);
      const u = ww / 1000, X = (bx) => sx + (bx - 500) * u, Y = (by) => sy - (1500 - by) * u;
      if (ww < 30 || Y(80) > clip) return true;
      const [cx, cy, cr] = HALL.clock, R = cr * u, lw = Math.max(0.8, 7 * u), d = new Date(), mi = d.getMinutes() + d.getSeconds() / 60, hr = (d.getHours() % 12) + mi / 60;
      if (Y(cy) < clip) {
        g.strokeStyle = O; g.lineCap = "round";
        for (const [a, l, w] of [[hr / 12, 0.5, 1.6], [mi / 60, 0.78, 1]]) { const an = a * Math.PI * 2 - Math.PI / 2; g.beginPath(); g.moveTo(X(cx), Y(cy)); g.lineTo(X(cx) + Math.cos(an) * R * l, Y(cy) + Math.sin(an) * R * l); g.lineWidth = lw * w; g.stroke(); }
        circ(g, X(cx), Y(cy), 12 * u); g.fillStyle = GOLD; g.fill(); g.lineWidth = lw * 0.5; g.stroke();
      }
      const ring = mod(t, 6) < 1.6 ? Math.sin(t * 7) * 0.4 * (1 - mod(t, 6) / 1.6) : 0;   // now and then it rings
      g.save(); g.translate(X(HALL.bell[0]), Y(HALL.bell[1] - 40)); g.rotate(ring);
      g.beginPath(); g.moveTo(-36 * u, 70 * u); g.quadraticCurveTo(-34 * u, 0, 0, -4 * u); g.quadraticCurveTo(34 * u, 0, 36 * u, 70 * u); g.closePath(); g.fillStyle = GOLD; g.fill(); g.strokeStyle = O; g.lineWidth = lw * 0.7; g.stroke();
      circ(g, 0, 76 * u, 9 * u); g.fillStyle = GOLDD; g.fill(); g.stroke(); g.restore();
      for (let j = 0; j < 2; j++) {   // flags on the roof ends
        const [fx, fy] = HALL.flags[j], top = Y(fy - 170), w1 = Math.sin(t * 6 + j) * 10 * u, c = LCOL[j ? 2 : 0][0];
        g.beginPath(); g.moveTo(X(fx), Y(fy)); g.lineTo(X(fx), top); g.strokeStyle = O; g.lineWidth = lw * 0.8; g.stroke();
        g.beginPath(); g.moveTo(X(fx), top); g.quadraticCurveTo(X(fx + 50), top + w1, X(fx + 110), top + 22 * u + w1 * 0.5); g.quadraticCurveTo(X(fx + 50), top + 50 * u + w1, X(fx), top + 56 * u); g.closePath();
        g.fillStyle = c; g.fill(); g.lineWidth = lw * 0.6; g.stroke();
      }
      for (let j = 0; j < HALL.lants.length; j++) {   // paper lanterns swaying under the eaves
        const [lx, ly] = HALL.lants[j], sw = Math.sin(t * 1.6 + j * 1.3) * 0.18, l = 60 * u;
        g.save(); g.translate(X(lx), Y(ly)); g.rotate(sw); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, l); g.strokeStyle = O; g.lineWidth = lw * 0.5; g.stroke();
        lant(g, 0, l + 30 * u, 60 * u, j + 1); g.restore();
      }
      return true;
    }
    // (Mr. Picky) the new pieces
    if (k === "ttgate") {   // the Lantern Gate: the clock keeps the time, the lanterns sway; eased in from the haze, out overhead
      const a = Math.min(KIT().fade(sp), nearFade(sp, 1, 5)); if (a <= 0) return true;
      const u = ww / LG.w, top = sy - LG.h * u, X = (px) => sx + (px - LG.w / 2) * u, Y = (py) => top + py * u;
      g.globalAlpha = a; draw(SP.ttgate, sx, sy, ww, clip);
      if (ww > 14 && top < clip) {
        const cl = KIT().clipTo(g, clip);
        KIT().clock(g, SP.ttclk, X(LG.clock[0]), Y(LG.clock[1]), LG.clock[2] * u);
        for (let j = 0; j < LG.lants.length; j++) {
          const [lx, l] = LG.lants[j], rot = Math.sin(t * 1.5 + j * 1.7) * 0.14, L = (l + 30) * u;
          g.save(); g.translate(X(lx), Y(lgY(lx) + 92)); g.rotate(rot); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, L); g.strokeStyle = O; g.lineWidth = Math.max(0.7, 4 * u); g.stroke();
          lant(g, 0, L + 52 * u, 100 * u, j * 2); g.restore();
        }
        if (cl) g.restore();
      }
      g.globalAlpha = 1; return true;
    }
    if (k === "ttfar0" || k === "ttfar1") { draw(SP[k], sx, sy + ww * 1500 / 560 * 0.12, ww, clip); return true; }   // its foot sinks into the mist
    if (k === "ttpin") {   // a pinwheel on a post, spinning
      const pw = ww * 0.25, ph = pw * 420 / 80; draw(SP.ttpinpost, sx, sy, pw, clip);
      const s = ww * 0.55, y = sy - ph + pw * 0.4; if (y - s / 2 > clip || s < 2) return true;
      const cl = KIT().clipTo(g, clip); g.save(); g.translate(sx, y); g.rotate(t * 3 + (sp.ph || 0)); g.drawImage(A.pick(SP.ttpinwheel, s * DPR), -s / 2, -s / 2, s, s); g.restore(); if (cl) g.restore();
      return true;
    }
    if (k === "thouse0" || k === "thouse1" || k === "thouse2") {   // chimney smoke curling up
      draw(SP[k], sx, sy, ww, clip);
      const u = ww / 460; if (ww > 16 && sy - 400 * u < clip) KIT().smoke(g, sx + (320 - 230) * u, sy - (460 - 58) * u, 30 * u, t, sp.x || 0);
      return true;
    }
    if (k === "trunk") { draw(SP.trunk, sx, sy + ww * 1700 / 420 * 0.2, ww, clip); return true; }   // it rises from far below the planks
    if (k === "lift") {   // the lift frame, the ropes and the basket riding up and down
      const rw = ww * 1300 / WW.lift; draw(SP.liftframe, sx, sy, ww, clip);
      const fh = ww * 1400 / 300, p = 0.5 - 0.5 * Math.cos(t * 0.45 + sp.ph), bw = ww * 0.78, bh = bw * 300 / 260, by = sy - fh * 0.06 - p * fh * 0.72;
      if (by - bh > clip) return true;
      g.beginPath(); g.moveTo(sx, sy - fh * (1 - 60 / 1400)); g.lineTo(sx, by - bh); g.strokeStyle = O; g.lineWidth = Math.max(1, rw * 0.02); g.stroke();
      draw(SP.liftbasket, sx, by, bw, clip);
      return true;
    }
    return false;
  }
  // the swinging baskets: a rope from the branch above, the basket at its end (it tips a little with the swing)
  function obstacle(g, o, ox, oy, sc, clip, DPR, SP) {
    if (o.kind !== "basket") return;
    const cw = g.canvas.width / DPR, chh = g.canvas.height / DPR, vpx = sc * 2 * (chh - Math.round(chh * 0.42)) / cw;
    const cx = ox - sc * o.x * 1300, pivY = oy - 3400 * vpx, L = 2850, th = Math.asin(clamp(o.x * 1300 / L, -1, 1));
    const by = pivY + L * Math.cos(th) * vpx, bw = 520 * sc, bh = bw * 200 / 240;
    if (bw < 1.5 || by - bh > clip) return;
    const clipIt = clip < oy + 2;
    if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, cw + 40, clip + 20); g.clip(); }
    g.lineCap = "round";
    g.beginPath(); g.moveTo(cx, pivY); g.lineTo(ox, by - bh * 0.98); g.strokeStyle = O; g.lineWidth = Math.max(1.2, sc * 34); g.stroke(); g.strokeStyle = ROPEC; g.lineWidth = Math.max(0.6, sc * 16); g.stroke();
    // its shadow on the planks
    g.fillStyle = "rgba(70,40,30,.16)"; g.beginPath(); g.ellipse(ox, oy, bw * 0.4, bw * 0.07, 0, 0, Math.PI * 2); g.fill();
    g.save(); g.translate(ox, by - bh); g.rotate(-th + Math.sin(o.wob * 12) * 0.12 * o.wob);
    const im = A.pick(SP["basket" + (o.b % 3)], bw * DPR); g.drawImage(im, -bw / 2, 0, bw, bh); g.restore();
    if (clipIt) g.restore();
  }

  // ---------- atmosphere over the view: fireflies, falling leaves, a dim hush in the hollow trunk ----------
  let fxSeed = 29; const rand = () => { fxSeed = (fxSeed * 16807) % 2147483647; return fxSeed / 2147483647; };
  const flies = [], leaves = [];
  let last = 0, dim = 0, FLY = null, LEAFS = null;
  function fx(g, o) {
    const tnow = performance.now(); let dt = last ? (tnow - last) / 1000 : 0; last = tnow; dt = Math.min(0.05, Math.max(0, dt));
    const W = o.W, H = o.H, R = window.__racer, me = R && R.player && R.player();
    const zone = me && TR ? TR.at(me.z + 600).zone : "";
    if (o.live) {
      dim = clamp(dim + (zone === "hollow" ? dt * 3 : -dt * 2.5), 0, 1);
      while (flies.length < 22) flies.push({ x: rand() * W, y: H * (0.08 + rand() * 0.8), vx: 0, vy: 0, ph: rand() * 6, s: H * (0.007 + rand() * 0.01), tw: 1.5 + rand() * 2.5 });
      for (const p of flies) {
        p.ph += dt; p.vx += (Math.sin(p.ph * 0.9 + p.tw) * 14 - p.vx) * dt; p.vy += (Math.cos(p.ph * 0.7) * 9 - p.vy) * dt;
        p.x += (p.vx - o.curve * o.speed * 80) * dt; p.y += (p.vy + o.speed * 6) * dt;
        if (p.x < -20) p.x = W + 10; else if (p.x > W + 20) p.x = -10;
        if (p.y < -10 || p.y > H * 0.92) { p.y = H * (0.1 + rand() * 0.6); p.x = rand() * W; }
      }
      while (leaves.length < 7) leaves.push({ x: rand() * W, y: -rand() * H, v: 30 + rand() * 40, ph: rand() * 6, s: H * (0.025 + rand() * 0.02), k: (rand() * 3) | 0 });
      for (const l of leaves) {
        l.ph += dt * 2; l.y += l.v * dt * (1 + o.speed * 0.8); l.x += (Math.sin(l.ph) * 30 - o.curve * o.speed * 140) * dt;
        if (l.y > H + 20 || l.x < -40 || l.x > W + 40) { l.y = -20; l.x = rand() * W; }
      }
    }
    if (dim > 0.01) { g.fillStyle = `rgba(50,30,25,${(0.38 * dim).toFixed(3)})`; g.fillRect(0, 0, W, H); }
    for (const l of leaves) { g.save(); g.translate(l.x, l.y); g.rotate(Math.sin(l.ph) * 0.9); g.drawImage(LEAFS[l.k], -l.s / 2, -l.s / 2, l.s, l.s); g.restore(); }
    for (const p of flies) {   // a soft gold glow that breathes, a bright core
      const a = 0.35 + 0.65 * Math.max(0, Math.sin(p.ph * p.tw)), s = p.s * (1 + dim * 0.4);
      g.globalAlpha = a; g.drawImage(FLY, p.x - s * 2, p.y - s * 2, s * 4, s * 4);
    }
    g.globalAlpha = 1;
  }

  // ---------- the menu card's little picture ----------
  function card(w, h, SP) {
    return A.bake(w, h, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, h * 0.5); gr.addColorStop(0, "#8f9fe0"); gr.addColorStop(0.6, "#ffbf90"); gr.addColorStop(1, "#ffdc96"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.lineJoin = "round"; g.lineCap = "round";
      circ(g, w * 0.7, h * 0.42, h * 0.12); g.fillStyle = "#ffd86a"; g.fill();
      const fg = g.createLinearGradient(0, h * 0.5, 0, h); fg.addColorStop(0, "#ffe4c0"); fg.addColorStop(1, "#9cc2b0"); g.fillStyle = fg; g.fillRect(0, h * 0.5, w, h * 0.5);
      for (const [x, tw] of [[0.1, 0.05], [0.88, 0.06]]) { g.fillStyle = "#ab9bc6"; g.fillRect(w * x - w * tw / 2, 0, w * tw, h * 0.8); }
      const tw = SP.tower[0], tww = w * 0.34, twh = tww * tw.height / tw.width; g.drawImage(tw, w * 0.5 - tww / 2, h * 0.62 - twh, tww, twh);
      g.fillStyle = WALK[0]; g.beginPath(); g.moveTo(w * 0.45, h * 0.52); g.lineTo(w * 0.55, h * 0.52); g.lineTo(w * 0.9, h); g.lineTo(w * 0.1, h); g.fill();
      g.fillStyle = ROAD[0]; g.beginPath(); g.moveTo(w * 0.47, h * 0.52); g.lineTo(w * 0.53, h * 0.52); g.lineTo(w * 0.78, h); g.lineTo(w * 0.22, h); g.fill();
      g.strokeStyle = ROPEC; g.lineWidth = 2.2;
      for (const s of [-1, 1]) {
        const tx = w * 0.5 + s * tww * (284 / 760), ty = h * 0.62 - twh * (1200 / 1500);
        g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(w * 0.5 + s * w * 0.36, h * 0.92, w * 0.5 + s * w * 0.62, h * 0.24); g.stroke();
      }
      g.beginPath(); g.moveTo(0, h * 0.14); g.quadraticCurveTo(w * 0.5, h * 0.36, w, h * 0.14); g.strokeStyle = O; g.lineWidth = 1.2; g.stroke();
      for (let k = 1; k < 8; k++) { const u = k / 8, x = u * w, y = h * 0.14 + 2 * u * (1 - u) * h * 0.22 * 2 * 0.5 + 4; glowRings(g, x, y, 9, k); paperLantern(g, x, y, 11, k, 1); }
      for (const [x, y] of [[0.2, 0.6], [0.8, 0.5], [0.35, 0.3], [0.65, 0.7]]) { circ(g, w * x, h * y, 2.4); g.fillStyle = "#fff3b0"; g.fill(); }
    }, 2);
  }

  function setTrack(T) {
    TR = T; dim = 0; flies.length = 0; leaves.length = 0;
    padAt = new Map();
    for (const p of T.pads || []) for (let k = 0; k < p.len; k++) { const i = (p.seg + k) % T.N; (padAt.get(i) || padAt.set(i, []).get(i)).push({ p, k }); }
  }
  function bakeAll(SP, WORLD_W) {
    const M = A.mips;
    SP.tower = M(tower()); SP.rtower = M(rtower()); SP.anchor = M(anchor());
    for (let v = 0; v < 3; v++) { SP["thouse" + v] = M(thouse(v)); SP["stall" + v] = M(stall(v)); SP["falls_" + v] = M(falls(v)); SP["basket" + v] = M(basket(v)); }
    for (let v = 0; v < 2; v++) { SP["bark" + v] = M(barkWall(v)); SP["tub" + v] = M(tub(v)); }
    for (let c = 0; c < 7; c++) SP["lpost" + c] = M(lpost(c));
    SP.hall = M(hall()); SP.trunk = M(trunk()); SP.slamp = M(slamp()); SP.fence = M(fence()); SP.nest = M(nest()); SP.bignest = M(bigNest());
    SP.tpool = M(tpool()); SP.liftframe = M(liftFrame()); SP.liftbasket = M(liftBasket()); SP.branch = M(branch());
    SP.door = M(door(false)); SP.ring = M(ring());
    SP.ttgate = M(lanternGate()); SP.ttclk = M(window.SCENE.kit.clockFace(60)); SP.ttfar0 = M(farTree(0)); SP.ttfar1 = M(farTree(1));
    SP.ttpinpost = M(pinPost()); SP.ttpinwheel = M(pinWheel()); for (let v = 0; v < 3; v++) SP["ttprops" + v] = M(props(v));
    SP.lpole = M(bake(60, 520, (g) => { rr(g, 20, 20, 20, 500, 7); fs(g, WOODD, 5); circ(g, 30, 18, 12); fs(g, BRASS, 4); }));
    SP.tsign = M(signBoard("Treetop", "City", 400, 300, (g) => { lanternBaked(g, 60, 40, 50, 0); lanternBaked(g, 340, 40, 50, 2); }));
    SP.bsign = M(signBoard("Swinging", "baskets!", 300, 300, (g) => { lanternBaked(g, 150, 22, 40, 1); }));
    SP.jsign = M(signBoard("Hop", "the gap!", 300, 300, null));
    SP.lsign = M(signBoard("Lift", "station", 300, 300, null));
    Object.assign(WORLD_W, { tower: 4940, rtower: 4030, anchor: 1300, hang: 1300, rail: 1300, lstring: 1300, thouse0: 1500, thouse1: 1500, thouse2: 1500,
      stall0: 1250, stall1: 1250, stall2: 1250, falls: 900, bark: 1400, bark0: 1400, bark1: 1400, tub0: 420, tub1: 420, lpost: 600, hall: 6000, trunk: 2600, slamp: 500,
      fence: 900, nest: 800, bignest: 1700, tpool: 1900, lift: 1300, branch: 5000, door: 5720, ring: 5720, ttgate: 5200, ttfar0: 3200, ttfar1: 3200, ttpin: 520, ttprops0: 1100, ttprops1: 1100, ttprops2: 1100, tsign: 1000, bsign: 700, jsign: 700, lsign: 700 });
    for (const k in PADS) if (PADS[k][0] && WORLD_W[k]) WORLD_W[k] *= (PADS[k][1] + 2 * PADS[k][0]) / PADS[k][1];   // padded sides: same size art
    WW = WORLD_W; SPR = SP;
    LANT = LCOL.map((_, c) => M(bake(96, 96, (g) => {   // the soft halo, the glow rings, the lantern
      const gr = g.createRadialGradient(48, 48, 6, 48, 48, 48); gr.addColorStop(0, "rgba(255,226,150,.55)"); gr.addColorStop(0.45, "rgba(255,200,140,.22)"); gr.addColorStop(1, "rgba(255,190,140,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 96, 96); glowRings(g, 48, 48, 30, c); paperLantern(g, 48, 50, 34, c, 2.2); })));
    FLY = A.bake(32, 32, (g) => {
      const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, "rgba(255,252,200,1)"); gr.addColorStop(0.25, "rgba(255,236,120,.9)"); gr.addColorStop(0.6, "rgba(255,210,90,.25)"); gr.addColorStop(1, "rgba(255,200,80,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
    }, 1);
    LEAFS = [LEAFL, "#ffc94d", "#ffb08a"].map((c) => A.bake(40, 40, (g) => {
      g.beginPath(); g.moveTo(6, 34); g.quadraticCurveTo(4, 8, 34, 6); g.quadraticCurveTo(34, 32, 6, 34); g.closePath(); fs(g, c, 3);
      g.beginPath(); g.moveTo(8, 32); g.lineTo(28, 12); g.strokeStyle = O; g.lineWidth = 1.8; g.stroke();
    }));
  }

  return { bake: bakeAll, setTrack, sky: drawSky, haze: drawHaze, segment, special, obstacle, fx, card };
})();
