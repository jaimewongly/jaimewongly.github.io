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
  // ---------- prop-audit redraw helpers (bake time only) ----------
  const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mixc = (a, b, t) => { const p = hx(a), q = hx(b); return "#" + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
  const hs = (a, b) => mod(Math.sin(a * 12.9898 + b * 78.233) * 43758.5453, 1);
  const P2C = {}; const P2 = (d) => P2C[d] || (P2C[d] = new Path2D(d));
  // a pointed leaf from its base (x, y), l long, w half-wide, pointing at angle a (0 = straight up), added to the path
  function leafP(g, x, y, l, w, a) {
    const c = Math.cos(a), s = Math.sin(a), T = (px, py) => [x + px * c - py * s, y + px * s + py * c];
    const p1 = T(w, -l * 0.3), p2 = T(w * 0.9, -l * 0.78), p3 = T(0, -l), p4 = T(-w * 0.9, -l * 0.78), p5 = T(-w, -l * 0.3);
    g.moveTo(x, y); g.bezierCurveTo(p1[0], p1[1], p2[0], p2[1], p3[0], p3[1]); g.bezierCurveTo(p4[0], p4[1], p5[0], p5[1], x, y); g.closePath();
  }
  // a spray of pointed leaves: list of [x, y, l, w, a, fill]; ONE outer outline (stroked under), a darker midrib on each
  function leafSpray(g, list, lw, rib) {
    g.beginPath(); for (const [x, y, l, w, a] of list) leafP(g, x, y, l, w, a); g.strokeStyle = O; g.lineWidth = lw * 2; g.lineJoin = "round"; g.stroke();
    for (const [x, y, l, w, a, f] of list) { g.beginPath(); leafP(g, x, y, l, w, a); g.fillStyle = f; g.fill(); }
    g.beginPath(); for (const [x, y, l, , a] of list) { g.moveTo(x, y); g.lineTo(x + Math.sin(a) * l * 0.8, y - Math.cos(a) * l * 0.8); }
    if (rib === false) return;
    g.strokeStyle = rib || "#3f7a48"; g.lineWidth = Math.max(1, lw * 0.6); g.lineCap = "round"; g.stroke();
  }
  // a leafy clump outline: pointed leaf tips round its edge (no round blobs), added to the path
  function jag(g, x, y, r, n, ph, sq) {
    const k = sq || 1, P = (a, rr2) => [x + Math.cos(a) * rr2, y + Math.sin(a) * rr2 * k], st = Math.PI * 2 / n;
    let a = ph || 0; const v0 = P(a, r * 0.8); g.moveTo(v0[0], v0[1]);
    for (let j = 0; j < n; j++, a += st) {
      const c1 = P(a + st * 0.18, r * 0.98), t = P(a + st * 0.5, r * 1.04), c2 = P(a + st * 0.82, r * 0.98), v = P(a + st, r * 0.8);
      g.quadraticCurveTo(c1[0], c1[1], t[0], t[1]); g.quadraticCurveTo(c2[0], c2[1], v[0], v[1]);
    }
    g.closePath();
  }
  // a canopy crown from leafy clumps: a dark back layer, the body (one outer outline), light clumps upper-left, leaf
  // marks in the dark tone (lw 0 = soft, no outline)
  function leafCrown(g, list, lw, cols) {
    const [dk, md, lt] = cols;
    g.beginPath(); for (const [x, y, r] of list) jag(g, x + r * 0.12, y + r * 0.16, r, 9, x * 0.03); if (lw) { g.strokeStyle = O; g.lineWidth = lw * 2; g.lineJoin = "round"; g.stroke(); } g.fillStyle = dk; g.fill();
    g.beginPath(); for (const [x, y, r] of list) jag(g, x, y, r * 0.9, 10, x * 0.05 + 0.4); if (lw) { g.strokeStyle = O; g.lineWidth = lw * 2; g.stroke(); } g.fillStyle = md; g.fill();
    g.beginPath(); for (const [x, y, r] of list) jag(g, x - r * 0.24, y - r * 0.28, r * 0.46, 7, y * 0.05); g.fillStyle = lt; g.fill();
    g.beginPath(); for (const [x, y, r] of list) for (let k = 0; k < 4; k++) { const a = k * 1.6 + x * 0.02, d = r * (0.3 + 0.12 * k); leafP(g, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, r * 0.22, r * 0.07, a + 0.6); }
    g.fillStyle = dk; g.fill();
  }
  // the house paper lantern (house/js/props.js "lantern" v0, in this track's lantern colours): a loop and cord, brass
  // caps, a ribbed paper body (lit upper-left, shaded right), cross bands and a gold tassel. Cell units like before: a
  // 1 x 1 cell, centre at x, y, size s; lw = the outline width in pixels. No face, no halo.
  const LAN = {
    body: "M-15,-21.4 C-15,-29 -8.6,-33.2 0,-33.2 C8.6,-33.2 15,-29 15,-21.4 C15,-13.8 8.6,-9.4 0,-9.4 C-8.6,-9.4 -15,-13.8 -15,-21.4 Z",
    shade: "M4,-33 C11,-31.6 15,-27 15,-21.4 C15,-15.8 11,-11 4,-9.8 C8.4,-13 9.6,-17 9.6,-21.4 C9.6,-25.8 8.4,-29.8 4,-33 Z",
    light: "M-4,-32.8 C-11,-31.2 -13.6,-26 -13.4,-21.4 C-13.4,-18 -12.4,-15 -10.6,-13 C-11.2,-16 -11.2,-19 -10.8,-22 C-10.2,-27 -7.8,-30.6 -4,-32.8 Z",
    ribs: "M-6.4,-32.6 C-11.6,-27 -11.6,-15.8 -6.4,-10 M6.4,-32.6 C11.6,-27 11.6,-15.8 6.4,-10 M0,-33 V-9.6",
    bands: "M-14.2,-25.4 C-6,-23.8 6,-23.8 14.2,-25.4 M-14.2,-17.4 C-6,-19 6,-19 14.2,-17.4",
    tassel: "M-1.8,-6.2 H1.8 L3.2,-.4 C1.2,.4 -1.2,.4 -3.2,-.4 Z", tlines: "M-1,-4.6 L-1.6,-1 M1,-4.6 L1.6,-1 M0,-4.6 V-.6",
  };
  const LTONE = LCOL.map(([b, r]) => ({ b, sh: r, li: mixc(b, CREAM, 0.38), rib: mixc(r, "#5a2a20", 0.3), band: mixc(b, CREAM, 0.55) }));
  function paperLantern(g, x, y, s, c, lw) {
    const T = LTONE[c % LTONE.length], k = 40 / s, ow = lw ? lw * k : Math.max(1.6, 1.2 * k), iw = (w) => w * ow / 1.6;
    g.save(); g.translate(x, y); g.scale(1 / k, 1 / k); g.translate(0, 19); g.lineJoin = "round"; g.lineCap = "round";
    g.strokeStyle = O; g.lineWidth = ow * 0.8; ell(g, 0, -37.6, 2.1, 2.1); g.stroke(); g.beginPath(); g.moveTo(0, -35.5); g.lineTo(0, -33.4); g.stroke();
    g.fillStyle = T.b; g.fill(P2(LAN.body)); g.fillStyle = T.sh; g.fill(P2(LAN.shade)); g.fillStyle = T.li; g.fill(P2(LAN.light));
    g.strokeStyle = T.rib; g.lineWidth = iw(1.1); g.stroke(P2(LAN.ribs));
    g.strokeStyle = T.band; g.lineWidth = iw(0.9); g.stroke(P2(LAN.bands));
    g.strokeStyle = O; g.lineWidth = ow; g.stroke(P2(LAN.body));
    rr(g, -6.4, -35, 12.8, 3.4, 1); g.fillStyle = BRASS; g.fill(); g.lineWidth = ow * 0.75; g.stroke();
    g.beginPath(); g.moveTo(-5, -34.2); g.lineTo(2, -34.2); g.strokeStyle = "#f6d488"; g.lineWidth = iw(0.9); g.stroke();
    rr(g, -5.4, -10.8, 10.8, 3.2, 1); g.fillStyle = BRASS; g.fill(); g.strokeStyle = O; g.lineWidth = ow * 0.75; g.stroke();
    g.beginPath(); g.moveTo(0, -7.6); g.lineTo(0, -6); g.stroke();
    g.fillStyle = GOLD; g.fill(P2(LAN.tassel)); g.lineWidth = ow * 0.7; g.stroke(P2(LAN.tassel));
    g.strokeStyle = GOLDD; g.lineWidth = iw(0.8); g.stroke(P2(LAN.tlines));
    g.restore();
  }
  // a lantern's soft glow (the Lantern Festival's flat coral-to-gold rings), in its own colour
  function glowRings(g, x, y, r, c) {
    const col = LCOL[c % LCOL.length][0];
    g.globalAlpha = 0.2; circ(g, x, y, r); g.fillStyle = "#ffc68a"; g.fill();
    g.globalAlpha = 0.3; circ(g, x, y, r * 0.74); g.fillStyle = col; g.fill();
    g.globalAlpha = 0.36; circ(g, x, y, r * 0.52); g.fillStyle = "#ffe08a"; g.fill(); g.globalAlpha = 1;
  }
  // (prop audit: no glow halos round the lanterns; the house paper lantern pops on its own colours)
  const lanternBaked = (g, x, y, s, c) => paperLantern(g, x, y, s, c);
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
      g.lineJoin = "round"; g.lineCap = "round";
      // (prop audit) the cross log: a real log with bark tone, a lit top, end grain showing past the posts
      rr(g, 22, 130, 596, 34, 15); fs(g, BARK, 6);
      g.beginPath(); g.moveTo(40, 140); g.lineTo(600, 140); g.strokeStyle = BARKL; g.lineWidth = 6; g.stroke();
      g.strokeStyle = BARKD; g.lineWidth = 3; for (let x = 110; x < 540; x += 74) { g.beginPath(); g.moveTo(x, 152); g.quadraticCurveTo(x + 18, 156, x + 34, 151); g.stroke(); }
      for (const x of [26, 614]) { ell(g, x, 147, 9, 15); fs(g, "#e8c08a", 4); ell(g, x, 147, 4, 7); g.strokeStyle = "#c9925a"; g.lineWidth = 2.5; g.stroke(); }
      for (const x of [52, 588]) {
        // the log post: bark tones, a lit left side, bark rings and a knot
        rr(g, x - 24, 86, 48, 474, 12); fs(g, BARK, 6);
        g.fillStyle = BARKL; g.fillRect(x - 17, 98, 9, 452);
        g.fillStyle = BARKD; g.fillRect(x + 9, 98, 9, 452);
        g.strokeStyle = BARKD; g.lineWidth = 4;
        for (let y = 210; y < 548; y += 64) { g.beginPath(); g.moveTo(x - 20, y); g.quadraticCurveTo(x, y + 7, x + 20, y); g.stroke(); }
        ell(g, x + 2, 300, 7, 11); g.fillStyle = BARKD; g.fill(); ell(g, x + 2, 300, 3, 5); g.fillStyle = "#5e3622"; g.fill();
        // the lashing where the cross log meets the post: rope wraps crossing over
        for (const [a, b] of [[124, 170], [170, 124]]) { g.beginPath(); g.moveTo(x - 27, a); g.lineTo(x + 27, b); g.strokeStyle = O; g.lineWidth = 11; g.stroke(); g.strokeStyle = ROPEC; g.lineWidth = 6; g.stroke(); }
        for (const y of [120, 132, 162, 174]) { g.beginPath(); g.moveTo(x - 27, y); g.lineTo(x + 27, y); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = ROPEC; g.lineWidth = 4.5; g.stroke(); }
        // a brass band low down, and the roof: a shingle cap with eaves, moss, a finial
        rr(g, x - 27, 470, 54, 16, 6); fs(g, BRASS, 4); g.beginPath(); g.moveTo(x - 20, 475); g.lineTo(x + 6, 475); g.strokeStyle = "#f6d488"; g.lineWidth = 3; g.stroke();
        const rp = () => { g.beginPath(); g.moveTo(x - 46, 102); g.quadraticCurveTo(x - 20, 76, x, 30); g.quadraticCurveTo(x + 20, 76, x + 46, 102); g.quadraticCurveTo(x, 94, x - 46, 102); g.closePath(); };
        rp(); g.fillStyle = ROOF[0]; g.fill();
        g.save(); rp(); g.clip();
        g.fillStyle = "#4e9468"; g.fillRect(x + 4, 20, 50, 90);
        g.strokeStyle = "#3f7f56"; g.lineWidth = 3; for (let row = 0, y = 52; y < 104; row++, y += 14) { g.beginPath(); for (let xx = x - 50 + (row % 2) * 7; xx < x + 50; xx += 14) { g.moveTo(xx + 7, y); g.arc(xx, y, 7, 0, Math.PI); } g.stroke(); }
        g.restore();
        rp(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
        g.beginPath(); for (let k = 0; k < 4; k++) { const mx = x - 33 + k * 22; g.moveTo(mx + 8, 100); g.arc(mx, 100, 8, Math.PI, 0); } g.fillStyle = MOSS; g.fill();
        g.beginPath(); g.moveTo(x, 34); g.lineTo(x, 20); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
        circ(g, x, 17, 8); fs(g, GOLD, 3.5); circ(g, x - 2.5, 14.5, 2.5); g.fillStyle = "#fff0b8"; g.fill();
      }
      for (const lx of [200, 440]) { g.beginPath(); g.moveTo(lx, 162); g.lineTo(lx, 180); g.strokeStyle = O; g.lineWidth = 3.5; g.stroke(); lanternBaked(g, lx, 208, 56, lx < 300 ? 3 : 1); }
    });
  }
  function anchor() {   // the bollard the main rope is tied round at each end
    // (prop audit: it read as a honey pot) a stout tree-stump bollard: bark with furrows, flared roots, a cut top showing
    // its rings, three coils of rope round it, a knot and a frayed end hanging
    return bake(200, 190, (g) => {
      g.lineJoin = "round"; g.lineCap = "round";
      shadow(g, 100, 184, 86, 6);
      const st = () => { g.beginPath(); g.moveTo(46, 44); g.lineTo(44, 156); g.quadraticCurveTo(40, 176, 18, 186); g.lineTo(182, 186); g.quadraticCurveTo(160, 176, 156, 156); g.lineTo(154, 44); g.closePath(); };
      st(); g.fillStyle = BARK; g.fill();
      g.save(); st(); g.clip();
      g.fillStyle = BARKL; g.fillRect(50, 40, 18, 150); g.fillStyle = BARKD; g.fillRect(128, 40, 30, 150);
      g.strokeStyle = BARKD; g.lineWidth = 4;
      for (const [x, ph] of [[64, 0], [86, 2], [108, 4], [132, 1]]) { g.beginPath(); for (let y = 44; y <= 190; y += 12) g.lineTo(x + Math.sin(y / 22 + ph) * 3, y); g.stroke(); }
      g.beginPath(); g.moveTo(54, 176); g.quadraticCurveTo(40, 182, 28, 186); g.moveTo(146, 176); g.quadraticCurveTo(160, 182, 172, 186); g.moveTo(100, 172); g.lineTo(100, 188); g.stroke();
      g.restore();
      st(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      // the cut top: pale wood with growth rings and a crack
      ell(g, 100, 44, 56, 16); fs(g, "#ecc58e", 5);
      ell(g, 100, 44, 56, 16); g.save(); g.clip(); ell(g, 118, 50, 40, 12); g.fillStyle = "#dcae74"; g.fill(); g.restore();
      g.strokeStyle = "#c48e58"; g.lineWidth = 3; for (const f of [0.75, 0.5, 0.26]) { ell(g, 102, 45, 56 * f, 16 * f); g.stroke(); }
      g.beginPath(); g.moveTo(102, 45); g.lineTo(130, 40); g.lineTo(146, 42); g.strokeStyle = "#a8743f"; g.lineWidth = 3; g.stroke();
      ell(g, 100, 44, 56, 16); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      // three coils of rope, each a front half with twist marks
      for (let k = 0; k < 3; k++) {
        const y = 88 + k * 20;
        g.beginPath(); g.ellipse(100, y, 60, 9, 0, 0, Math.PI); g.strokeStyle = O; g.lineWidth = 15; g.stroke(); g.strokeStyle = ROPEC; g.lineWidth = 9; g.stroke();
        g.strokeStyle = "#c99a62"; g.lineWidth = 2.5; for (let a = 0.25; a < Math.PI - 0.2; a += 0.32) { const px = 100 + Math.cos(a) * 60, py = y + Math.sin(a) * 9; g.beginPath(); g.moveTo(px - 3, py - 4); g.lineTo(px + 3, py + 4); g.stroke(); }
      }
      // the knot on the right, and the frayed end hanging down
      g.beginPath(); g.moveTo(150, 112); g.quadraticCurveTo(170, 130, 164, 160); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = ROPEC; g.lineWidth = 8; g.stroke();
      for (const d of [-5, 0, 5]) { g.beginPath(); g.moveTo(164, 158); g.lineTo(164 + d * 1.6, 172); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); g.strokeStyle = "#f0d6a4"; g.lineWidth = 2.5; g.stroke(); }
      circ(g, 152, 110, 13); fs(g, ROPEC, 5); g.beginPath(); g.moveTo(144, 106); g.quadraticCurveTo(152, 116, 160, 106); g.strokeStyle = "#c99a62"; g.lineWidth = 3; g.stroke();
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
  // (prop audit) a scroll curl: a spiral from radius r at angle a0 winding inward, centre cx, cy (dir -1 mirrors it)
  function curlPath(g, cx, cy, r, a0, turns, dir) {
    const n = Math.round(turns * 24);
    for (let j = 0; j <= n; j++) { const q = j / n, a = a0 + q * turns * Math.PI * 2, rad = r * (1 - q * 0.78); const px = cx + dir * Math.cos(a) * rad, py = cy + Math.sin(a) * rad; j ? g.lineTo(px, py) : g.moveTo(px, py); }
  }
  const IRON = "#6a5a50", IRONL = "#8c7a6c";
  const ink2 = (g, w, inner, lw) => { g.strokeStyle = O; g.lineWidth = w; g.stroke(); g.strokeStyle = inner; g.lineWidth = lw; g.stroke(); };
  function slamp() {   // a lantern on an iron bracket, fixed to the redwood
    // (prop audit: it was mostly a huge glow disc) the house paper lantern on a wrought-iron curl bracket, no halo
    return padBake("slamp", 60, 0, 200, 300, (g) => {
      g.lineJoin = "round"; g.lineCap = "round";
      g.beginPath(); g.moveTo(16, 104); g.quadraticCurveTo(26, 50, 100, 40); ink2(g, 11, IRON, 5.5);   // the brace
      g.beginPath(); curlPath(g, 54, 72, 18, -Math.PI * 0.75, 1.15, 1); ink2(g, 9, IRON, 4.5);
      g.beginPath(); g.moveTo(14, 40); g.lineTo(150, 40); ink2(g, 13, IRON, 7);   // the arm
      g.beginPath(); g.moveTo(16, 37); g.lineTo(146, 37); g.strokeStyle = IRONL; g.lineWidth = 2.5; g.stroke();
      g.beginPath(); g.moveTo(150, 40); g.quadraticCurveTo(170, 40, 172, 26); curlPath(g, 164, 24, 8, 0, 0.9, -1); ink2(g, 9, IRON, 4.5);   // the tip curl
      rr(g, -4, 16, 26, 100, 8); fs(g, IRON, 5); g.fillStyle = IRONL; g.fillRect(1, 22, 5, 88);   // the wall plate and its rivets
      for (const y of [30, 102]) { circ(g, 9, y, 5); fs(g, BRASS, 2.5); }
      leafSpray(g, [[34, 34, 26, 8, -0.5, LEAF], [44, 34, 22, 7, 0.45, LEAFL], [40, 46, 20, 6.5, 2.4, LEAFD]], 2.5);   // a leaf sprig
      g.beginPath(); g.moveTo(150, 40); g.lineTo(150, 58); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      lanternBaked(g, 150, 126, 130, 1);
    });
  }
  function fence() {   // a run of railing round the platform's edge
    return bake(320, 150, (g) => {
      rr(g, 6, 40, 308, 18, 8); fs(g, WOODD, 5);
      rr(g, 6, 88, 308, 14, 7); fs(g, WOODD, 4);
      for (const x of [16, 160, 304]) { rr(g, x - 10, 26, 20, 124, 6); fs(g, BARK, 5); }
    });
  }
  // a fern frond (house/js/props.js fernFrond): an arching rib from x, y at screen angle a, paired leaflets tapering to
  // the tip; leaflets go into out[] as leafSpray() specs, the rib into ribs[]
  function frond(x, y, len, a, cols, out, ribs) {
    const c = Math.cos(a), s = Math.sin(a), arch = c >= 0 ? 1 : -1, R = (px, py) => [x + px * c - py * arch * s, y + px * s + py * arch * c];
    const P1 = [len * 0.5, -len * 0.16], P2 = [len, len * 0.14];
    const bz = (t) => [2 * (1 - t) * t * P1[0] + t * t * P2[0], 2 * (1 - t) * t * P1[1] + t * t * P2[1]];
    const tn = (t) => { const dx = 2 * (1 - t) * P1[0] + 2 * t * (P2[0] - P1[0]), dy = 2 * (1 - t) * P1[1] + 2 * t * (P2[1] - P1[1]); return a + Math.atan2(dy * arch, dx); };
    const n = Math.max(8, Math.round(len / 5.5));
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 1), p = R(...bz(t)), th = tn(t), l = len * 0.2 * (1 - t * 0.75) + 4, w = l * 0.3;
      out.push([p[0], p[1], l, w, th + Math.PI / 2 + 1.05, cols[0]], [p[0], p[1], l, w, th + Math.PI / 2 - 1.05, cols[i % 2 ? 1 : 2]]);
    }
    const e = R(...bz(1)); out.push([e[0], e[1], 7, 2.4, tn(1) + Math.PI / 2, cols[1]]);
    ribs.push([x, y, R(...P1), R(...bz(0.97))]);
  }
  function fernLayer(g, list, lw, ribCol) {
    const out = [], ribs = []; for (const f of list) frond(...f, out, ribs);
    leafSpray(g, out, lw, false);
    g.beginPath(); for (const [x, y, p1, e] of ribs) { g.moveTo(x, y); g.quadraticCurveTo(p1[0], p1[1], e[0], e[1]); } g.strokeStyle = ribCol; g.lineWidth = Math.max(1.5, lw * 0.8); g.lineCap = "round"; g.stroke();
  }
  // a five-petal flower (house wildflowers): outlined petals, a darker vein in each, a gold centre
  function flower(g, x, y, r, col, lw) {
    g.beginPath(); for (let k = 0; k < 5; k++) { const a = k * Math.PI * 0.4 - Math.PI / 2; g.moveTo(x, y); g.ellipse(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.5, r * 0.36, a, 0, Math.PI * 2); }
    g.strokeStyle = O; g.lineWidth = lw * 2; g.lineJoin = "round"; g.stroke(); g.fillStyle = col; g.fill();
    g.beginPath(); for (let k = 0; k < 5; k++) { const a = k * Math.PI * 0.4 - Math.PI / 2; g.moveTo(x + Math.cos(a) * r * 0.4, y + Math.sin(a) * r * 0.4); g.lineTo(x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78); }
    g.strokeStyle = mixc(col === "#fff3d6" ? "#e8c890" : col, "#7a3040", 0.25); g.lineWidth = Math.max(1.5, lw * 0.6); g.stroke();
    circ(g, x, y, r * 0.3); fs(g, GOLD, lw * 0.8); circ(g, x + r * 0.06, y + r * 0.06, r * 0.12); g.fillStyle = GOLDD; g.fill();
  }
  // a barrel planter: staves with joins, two dark iron hoops, a rim with soil (top y 86, foot y 164, centre x 90)
  function barrelTub(g) {
    const bp = () => { g.beginPath(); g.moveTo(36, 86); g.quadraticCurveTo(22, 126, 40, 164); g.lineTo(140, 164); g.quadraticCurveTo(158, 126, 144, 86); g.closePath(); };
    bp(); g.fillStyle = WOOD; g.fill();
    g.save(); bp(); g.clip();
    g.fillStyle = WOODL; g.beginPath(); g.moveTo(40, 86); g.quadraticCurveTo(30, 126, 44, 166); g.lineTo(58, 166); g.quadraticCurveTo(46, 126, 54, 86); g.fill();
    g.fillStyle = WOODD; g.beginPath(); g.moveTo(122, 86); g.quadraticCurveTo(134, 126, 120, 166); g.lineTo(160, 166); g.lineTo(160, 86); g.fill();
    g.strokeStyle = "#a8743f"; g.lineWidth = 3; for (const u of [-0.58, -0.2, 0.2, 0.58]) { g.beginPath(); g.moveTo(90 + u * 54, 88); g.quadraticCurveTo(90 + u * 64, 126, 90 + u * 50, 164); g.stroke(); }
    for (const y of [102, 146]) { g.beginPath(); g.moveTo(10, y - 3); g.quadraticCurveTo(90, y + 8, 170, y - 3); ink2(g, 13, "#7d5236", 8); g.beginPath(); g.moveTo(10, y - 6); g.quadraticCurveTo(90, y + 5, 170, y - 6); g.strokeStyle = "#a07050"; g.lineWidth = 2.5; g.stroke(); }
    g.restore();
    bp(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
    ell(g, 90, 86, 55, 11); fs(g, WOODD, 5); ell(g, 90, 88, 46, 7); g.fillStyle = "#5e3a26"; g.fill();
  }
  function tub(v) {   // a barrel planter full of flowers (or a little fern)
    // (prop audit) real barrel staves and hoops; tub 0 has five-petal flowers on pointed leaves, tub 1 a fern of fronds
    return bake(180, 170, (g) => {
      g.lineJoin = "round"; g.lineCap = "round";
      shadow(g, 90, 164, 72, 6);
      if (v) {
        barrelTub(g);
        fernLayer(g, [[86, 86, 64, -2.75, ["#3f8452", "#4a9658", "#3f8452"]], [88, 84, 62, -2.05, ["#3f8452", "#4a9658", "#3f8452"]], [92, 84, 62, -1.1, ["#3f8452", "#4a9658", "#3f8452"]], [94, 86, 64, -0.4, ["#3f8452", "#4a9658", "#3f8452"]]], 2.2, "#2f6a3e");
        fernLayer(g, [[88, 86, 62, -2.4, [LEAF, "#7cc46e", LEAFL]], [90, 86, 64, -1.6, [LEAF, "#7cc46e", LEAFL]], [92, 86, 62, -0.75, [LEAF, "#7cc46e", LEAFL]]], 2.2, "#3f7a48");
        fernLayer(g, [[84, 90, 56, -3.1, [LEAF, "#7cc46e", LEAFL]], [96, 90, 56, -0.04, [LEAF, "#7cc46e", LEAFL]]], 2.2, "#3f7a48");
      } else {
        barrelTub(g);
        leafSpray(g, [[90, 88, 50, 12, -1.25, LEAFD], [90, 88, 50, 12, 1.25, LEAFD], [88, 88, 46, 12, -0.7, LEAF], [92, 88, 46, 12, 0.7, LEAF], [90, 88, 40, 11, -0.15, "#7cc46e"]], 2.5);
        g.beginPath(); for (const [x, y] of [[52, 54], [88, 36], [126, 52], [70, 70], [110, 70]]) { g.moveTo(90, 86); g.quadraticCurveTo((x + 90) / 2, y + 22, x, y); } ink2(g, 6, "#4a9658", 3);
        for (const [x, y, c] of [[52, 54, 0], [88, 36, 1], [126, 52, 3], [70, 70, -1], [110, 70, 2]]) flower(g, x, y, 17, c < 0 ? "#fff3d6" : LCOL[c][0], 2.5);
        leafSpray(g, [[40, 86, 24, 8, -1.0, LEAF], [140, 86, 24, 8, 1.0, LEAF]], 2.5);
      }
    });
  }
  function lpost(c) {   // a lantern post: a crook with a paper lantern hanging off it
    // (prop audit: thin pole, the lantern sat in a halo) a stout post on a foot, brass bands and knob, a crook with a
    // scroll curl and a leaf sprig, the house paper lantern hanging off it, no halo
    return padBake("lpost" + c, 30, 0, 200, 520, (g) => {
      g.lineJoin = "round"; g.lineCap = "round";
      shadow(g, 60, 512, 46, 6);
      rr(g, 46, 66, 28, 432, 9); fs(g, WOODD, 5);
      g.fillStyle = "#cf9662"; g.fillRect(51, 74, 6, 418); g.fillStyle = "#9a6238"; g.fillRect(64, 74, 6, 418);
      g.strokeStyle = "#9a6238"; g.lineWidth = 3; for (const y of [210, 300, 380]) { g.beginPath(); g.moveTo(52, y); g.quadraticCurveTo(58, y + 8, 56, y + 20); g.stroke(); }
      rr(g, 36, 488, 48, 28, 8); fs(g, WOOD, 5); g.beginPath(); g.moveTo(42, 494); g.lineTo(64, 494); g.strokeStyle = WOODL; g.lineWidth = 3; g.stroke();
      for (const y of [140, 446]) { rr(g, 41, y, 38, 14, 5); fs(g, BRASS, 4); g.beginPath(); g.moveTo(45, y + 5); g.lineTo(62, y + 5); g.strokeStyle = "#f6d488"; g.lineWidth = 2.5; g.stroke(); }
      g.beginPath(); curlPath(g, 98, 62, 26, -Math.PI / 2, 1.1, -1); ink2(g, 10, WOODD, 5);   // the scroll in the crook
      g.beginPath(); g.moveTo(60, 96); g.quadraticCurveTo(62, 36, 108, 34); g.lineTo(146, 34); ink2(g, 14, WOODD, 7.5);   // the crook
      g.beginPath(); g.moveTo(66, 70); g.quadraticCurveTo(70, 40, 106, 30); g.strokeStyle = "#cf9662"; g.lineWidth = 2.5; g.stroke();
      g.beginPath(); g.moveTo(146, 34); g.quadraticCurveTo(162, 34, 164, 22); curlPath(g, 157, 20, 7, 0, 0.9, -1); ink2(g, 9, WOODD, 4.5);   // the tip curl
      circ(g, 60, 60, 12); fs(g, BRASS, 4); circ(g, 56, 56, 4); g.fillStyle = "#f6d488"; g.fill();
      leafSpray(g, [[84, 30, 24, 7.5, -0.35, LEAF], [90, 32, 20, 6.5, 0.55, LEAFL], [80, 34, 18, 6, -1.3, LEAFD]], 2.5);
      g.beginPath(); g.moveTo(146, 34); g.lineTo(146, 52); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      lanternBaked(g, 146, 112, 116, c);
    });
  }
  // ---- the market's goods (prop audit: apples, pies, rolls and acorns instead of coloured balls and ovals) ----
  function apple(g, x, y, r, lw, k) {   // centre x, y; k varies the leaf side
    const ap = () => { g.beginPath(); g.moveTo(x, y - r * 0.72); g.bezierCurveTo(x + r * 0.5, y - r * 1.12, x + r * 1.08, y - r * 0.8, x + r, y - r * 0.05);
      g.bezierCurveTo(x + r * 0.95, y + r * 0.7, x + r * 0.45, y + r, x, y + r * 0.88); g.bezierCurveTo(x - r * 0.45, y + r, x - r * 0.95, y + r * 0.7, x - r, y - r * 0.05);
      g.bezierCurveTo(x - r * 1.08, y - r * 0.8, x - r * 0.5, y - r * 1.12, x, y - r * 0.72); g.closePath(); };
    ap(); g.fillStyle = "#ff6b6b"; g.fill(); g.save(); ap(); g.clip(); ell(g, x + r * 0.62, y + r * 0.25, r * 0.6, r * 1.05); g.fillStyle = "#e04d55"; g.fill(); g.restore();
    ap(); g.strokeStyle = O; g.lineWidth = lw; g.lineJoin = "round"; g.stroke();
    ell(g, x - r * 0.45, y - r * 0.25, r * 0.17, r * 0.3, 0.35); g.fillStyle = "#ffa494"; g.fill();
    g.beginPath(); g.moveTo(x, y - r * 0.62); g.quadraticCurveTo(x + r * 0.05, y - r * 0.95, x + r * 0.2, y - r * 1.15); ink2(g, lw * 2, "#8a5a3a", lw);
    if (k % 3 !== 2) leafSpray(g, [[x + r * 0.12, y - r * 0.9, r * 0.75, r * 0.26, k % 2 ? 1.1 : -1.1, LEAF]], lw * 0.5);
  }
  function pie(g, cx, cy, rx, ry, lw, fill) {   // a lattice-top pie in its dish, seen a little from above
    ell(g, cx, cy + ry * 0.45, rx * 1.02, ry * 1.02); fs(g, "#c98d4e", lw);   // the side
    g.beginPath(); for (let k = 0; k < 22; k++) { const a0 = k / 22 * Math.PI * 2, a1 = (k + 1) / 22 * Math.PI * 2, am = (a0 + a1) / 2;
      if (!k) g.moveTo(cx + Math.cos(a0) * rx * 0.94, cy + Math.sin(a0) * ry * 0.94);
      g.quadraticCurveTo(cx + Math.cos(am) * rx * 1.08, cy + Math.sin(am) * ry * 1.1, cx + Math.cos(a1) * rx * 0.94, cy + Math.sin(a1) * ry * 0.94); }
    g.closePath(); fs(g, "#ecc184", lw);   // the fluted crust edge
    ell(g, cx, cy, rx * 0.8, ry * 0.76); fs(g, fill, lw * 0.6);
    g.save(); ell(g, cx, cy, rx * 0.8, ry * 0.76); g.clip();
    const sw = rx * 0.13;
    for (const [d, col] of [[1, "#e8b06a"], [-1, "#f4cf92"]]) for (let k = -3; k <= 3; k++) {
      const x0 = cx + k * rx * 0.3; g.beginPath(); g.moveTo(x0 - d * rx * 0.25 - sw / 2, cy - ry); g.lineTo(x0 - d * rx * 0.25 + sw / 2, cy - ry); g.lineTo(x0 + d * rx * 0.25 + sw / 2, cy + ry); g.lineTo(x0 + d * rx * 0.25 - sw / 2, cy + ry); g.closePath();
      g.fillStyle = col; g.fill(); g.strokeStyle = "#b8803e"; g.lineWidth = Math.max(1.2, lw * 0.4); g.stroke(); }
    g.restore();
    ell(g, cx, cy, rx * 0.8, ry * 0.76); g.strokeStyle = O; g.lineWidth = lw * 0.6; g.stroke();
    g.beginPath(); for (let k = 0; k < 11; k++) { const a = k / 11 * Math.PI * 2; g.moveTo(cx + Math.cos(a) * rx * 0.86, cy + Math.sin(a) * ry * 0.84); g.lineTo(cx + Math.cos(a) * rx * 0.98, cy + Math.sin(a) * ry * 0.98); }
    g.strokeStyle = "#c98d4e"; g.lineWidth = Math.max(1.2, lw * 0.45); g.stroke();
  }
  function berry(g, x, y, r, lw) { circ(g, x, y, r); fs(g, "#8a5ab8", lw); circ(g, x - r * 0.3, y - r * 0.3, r * 0.28); g.fillStyle = "#b08ad8"; g.fill(); circ(g, x + r * 0.2, y + r * 0.25, r * 0.16); g.fillStyle = "#5e3a86"; g.fill(); }
  function roll(g, x, y, r, lw) {   // a bread roll, foot at y: a lit crust top, a shaded side, three scores
    const rp = () => { g.beginPath(); g.moveTo(x - r, y); g.bezierCurveTo(x - r * 1.05, y - r * 1.15, x + r * 1.05, y - r * 1.15, x + r, y); g.quadraticCurveTo(x, y + r * 0.22, x - r, y); g.closePath(); };
    rp(); g.fillStyle = "#d9a46a"; g.fill(); g.save(); rp(); g.clip(); ell(g, x - r * 0.25, y - r * 0.65, r * 0.7, r * 0.32, -0.15); g.fillStyle = "#ecc184"; g.fill(); ell(g, x + r * 0.9, y - r * 0.1, r * 0.4, r * 0.8); g.fillStyle = "#b98048"; g.fill(); g.restore();
    rp(); g.strokeStyle = O; g.lineWidth = lw; g.lineJoin = "round"; g.stroke();
    g.lineCap = "round"; for (const d of [-0.45, 0, 0.45]) { g.beginPath(); g.moveTo(x + (d - 0.14) * r, y - r * 0.5); g.lineTo(x + (d + 0.14) * r, y - r * 0.85); g.strokeStyle = "#a8743f"; g.lineWidth = lw * 0.8; g.stroke();
      g.beginPath(); g.moveTo(x + (d - 0.06) * r, y - r * 0.5); g.lineTo(x + (d + 0.2) * r, y - r * 0.8); g.strokeStyle = "#f4d6a0"; g.lineWidth = Math.max(1.2, lw * 0.35); g.stroke(); }
  }
  function acorn(g, x, y, r, lw, rot) {   // an acorn, centre x, y: a glossy-free nut, a cross-hatched cap, a little stem
    g.save(); g.translate(x, y); g.rotate(rot);
    g.beginPath(); g.moveTo(-r * 0.66, -r * 0.1); g.bezierCurveTo(-r * 0.7, r * 0.7, -r * 0.2, r * 1.05, 0, r * 1.12); g.bezierCurveTo(r * 0.2, r * 1.05, r * 0.7, r * 0.7, r * 0.66, -r * 0.1); g.closePath();
    g.fillStyle = "#d18e4c"; g.fill(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    ell(g, -r * 0.3, r * 0.3, r * 0.12, r * 0.3); g.fillStyle = "#e8ad6c"; g.fill();
    g.beginPath(); g.moveTo(-r * 0.8, -r * 0.05); g.bezierCurveTo(-r * 0.85, -r * 0.7, r * 0.85, -r * 0.7, r * 0.8, -r * 0.05); g.quadraticCurveTo(0, r * 0.18, -r * 0.8, -r * 0.05); g.closePath();
    g.fillStyle = "#8a5a3a"; g.fill(); g.save(); g.clip(); g.strokeStyle = "#6a4430"; g.lineWidth = Math.max(1.2, lw * 0.5); for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(k * r * 0.3 - r * 0.4, -r * 0.6); g.lineTo(k * r * 0.3 + r * 0.4, r * 0.2); g.moveTo(k * r * 0.3 + r * 0.4, -r * 0.6); g.lineTo(k * r * 0.3 - r * 0.4, r * 0.2); g.stroke(); } g.restore();
    g.beginPath(); g.moveTo(-r * 0.8, -r * 0.05); g.bezierCurveTo(-r * 0.85, -r * 0.7, r * 0.85, -r * 0.7, r * 0.8, -r * 0.05); g.quadraticCurveTo(0, r * 0.18, -r * 0.8, -r * 0.05); g.closePath(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    g.beginPath(); g.moveTo(0, -r * 0.52); g.quadraticCurveTo(r * 0.05, -r * 0.8, r * 0.22, -r * 0.9); ink2(g, lw * 2, "#6a4430", lw);
    g.restore();
  }
  function jar(g, x, y, w, h, fill, cloth, lw) {   // a jam jar, foot at y: glass, jam, a cloth cap tied with string
    rr(g, x - w / 2, y - h, w, h, w * 0.2); fs(g, fill, lw);
    g.fillStyle = mixc(fill, CREAM, 0.35); g.fillRect(x - w * 0.32, y - h * 0.8, w * 0.12, h * 0.55);
    g.fillStyle = mixc(fill, "#5a2a30", 0.25); g.fillRect(x + w * 0.18, y - h * 0.85, w * 0.14, h * 0.75);
    rr(g, x - w / 2, y - h, w, h, w * 0.2); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    g.beginPath(); g.moveTo(x - w * 0.62, y - h - 2); g.quadraticCurveTo(x, y - h - w * 0.55, x + w * 0.62, y - h - 2); g.lineTo(x + w * 0.52, y - h + w * 0.22); g.quadraticCurveTo(x, y - h + w * 0.34, x - w * 0.52, y - h + w * 0.22); g.closePath(); fs(g, cloth, lw * 0.8);
    g.beginPath(); g.moveTo(x - w * 0.5, y - h + w * 0.08); g.quadraticCurveTo(x, y - h + w * 0.2, x + w * 0.5, y - h + w * 0.08); g.strokeStyle = "#c99a62"; g.lineWidth = lw * 0.7; g.stroke();
  }
  function stall(v) {   // a market stall: a scalloped awning (no stripes), a counter of goods
    const aw = [LCOL[0][0], LCOL[2][0], LCOL[1][0]][v], aw2 = [LCOL[0][1], LCOL[2][1], LCOL[1][1]][v];
    return bake(440, 400, (g) => {
      g.lineJoin = "round"; g.lineCap = "round";
      shadow(g, 220, 392, 200, 8);
      for (const x of [50, 390]) { rr(g, x - 10, 90, 20, 300, 6); fs(g, WOODD, 5); }
      rr(g, 30, 250, 380, 140, 14); fs(g, WOOD, 6);
      rr(g, 30, 236, 380, 26, 10); fs(g, WOODL, 5);
      if (v !== 1) {   // (prop audit) a cloth hung on the counter front, a sewn hem
        const cl = mixc(aw, CREAM, 0.72);
        g.beginPath(); g.moveTo(44, 262); g.lineTo(396, 262); g.lineTo(396, 318); for (let k = 7; k >= 0; k--) g.quadraticCurveTo(44 + k * 44 + 22, 340, 44 + k * 44, 318); g.closePath(); fs(g, cl, 5);
        g.beginPath(); g.moveTo(396, 262); g.lineTo(396, 318); g.quadraticCurveTo(374, 340, 352, 318); g.lineTo(352, 262); g.closePath(); g.fillStyle = mixc(aw, CREAM, 0.5); g.fill();
        g.setLineDash([8, 8]); g.beginPath(); g.moveTo(52, 272); g.lineTo(388, 272); g.strokeStyle = mixc(aw, O, 0.2); g.lineWidth = 3; g.stroke(); g.setLineDash([]);
        g.beginPath(); g.moveTo(44, 262); g.lineTo(396, 262); g.lineTo(396, 318); for (let k = 7; k >= 0; k--) g.quadraticCurveTo(44 + k * 44 + 22, 340, 44 + k * 44, 318); g.closePath(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      }
      if (v === 0) {   // apples heaped in a crate, a little flag with an apple on it
        for (const [x, y, k] of [[100, 204, 0], [140, 200, 1], [180, 203, 2], [220, 199, 0], [260, 203, 1], [300, 200, 2], [338, 204, 0]]) apple(g, x, y, 17, 3.5, k);
        for (const [x, y, k] of [[82, 216, 2], [120, 216, 0], [160, 217, 1], [200, 216, 2], [240, 217, 0], [280, 216, 1], [320, 217, 2], [356, 216, 1]]) apple(g, x, y, 17, 3.5, k);
        rr(g, 62, 214, 316, 26, 5); fs(g, WOODL, 4.5); g.beginPath(); g.moveTo(66, 227); g.lineTo(374, 227); g.strokeStyle = WOODD; g.lineWidth = 3; g.stroke();
        for (const x of [70, 370]) { g.beginPath(); g.moveTo(x, 216); g.lineTo(x, 238); g.strokeStyle = WOODD; g.lineWidth = 6; g.stroke(); }
        g.beginPath(); g.moveTo(392, 238); g.lineTo(392, 192); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); g.strokeStyle = WOODD; g.lineWidth = 3; g.stroke();
        g.beginPath(); g.moveTo(392, 194); g.lineTo(428, 202); g.lineTo(392, 214); g.closePath(); fs(g, CREAM, 3.5);
        circ(g, 404, 204, 5.5); g.fillStyle = "#ff6b6b"; g.fill(); g.beginPath(); g.moveTo(404, 199); g.lineTo(406, 195); g.strokeStyle = LEAFD; g.lineWidth = 2.5; g.stroke();
      } else if (v === 1) for (let k = 0; k < 6; k++) { rr(g, 52 + k * 58, 190, 40, 46, 8); fs(g, ["#ffc94d", "#ff8fa6", "#8fd46e"][k % 3], 4); rr(g, 50 + k * 58, 182, 44, 12, 4); fs(g, CREAM, 3); }
      else {   // lattice pies, jam jars, a cake stand with an acorn loaf and two acorns
        pie(g, 82, 222, 46, 15, 4, "#c9506a"); pie(g, 358, 222, 46, 15, 4, "#8a5ab8");
        berry(g, 74, 216, 6, 2.5); berry(g, 86, 214, 5, 2.5); berry(g, 362, 214, 6, 2.5);
        jar(g, 152, 238, 30, 38, "#e05a70", CREAM, 3.5); jar(g, 288, 238, 30, 34, "#9a6ad0", "#fbe2a0", 3.5);
        rr(g, 213, 212, 14, 22, 3); fs(g, BRASS, 3.5); ell(g, 220, 236, 24, 5); fs(g, BRASS, 3.5);
        ell(g, 220, 211, 44, 8); fs(g, GOLD, 3.5); roll(g, 220, 209, 25, 3.5);
        acorn(g, 186, 222, 9, 2.5, -0.4); acorn(g, 254, 222, 9, 2.5, 0.4);
      }
      g.beginPath(); g.moveTo(20, 110); g.lineTo(420, 110); g.lineTo(420, 140);
      for (let k = 7; k >= 0; k--) g.quadraticCurveTo(20 + k * 50 + 25, 182, 20 + k * 50, 140);
      g.closePath(); fs(g, aw, 6);
      g.beginPath(); g.moveTo(20, 110); g.quadraticCurveTo(220, 40, 420, 110); g.closePath(); fs(g, aw2, 6);
      circ(g, 220, 58, 12); fs(g, GOLD, 4);
    });
  }
  // (prop audit) a woven nest: a back rim, the dark hollow, eggs (speckled), then the bowl and front rim of criss-
  // crossing twigs in three browns, sticks poking out; cx, cy = the rim's centre
  function wovenNest(g, cx, cy, rx, ry, depth, lw, eggs, extras) {
    const TW = ["#a87240", "#dcae74", "#8a5a3a"];
    ell(g, cx, cy, rx, ry); fs(g, "#c9925a", lw);
    ell(g, cx, cy + ry * 0.12, rx * 0.8, ry * 0.62); g.fillStyle = "#6e4630"; g.fill();
    ell(g, cx, cy + ry * 0.3, rx * 0.7, ry * 0.38); g.fillStyle = "#5a3826"; g.fill();
    const rimTicks = (back) => { g.save(); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.ellipse(cx, cy + ry * 0.12, rx * 0.8, ry * 0.62, 0, 0, Math.PI * 2); g.clip("evenodd"); g.lineCap = "round";
      for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2 + 0.17; if ((Math.sin(a) < 0) !== back) continue; const x = cx + Math.cos(a) * rx * 0.9, y = cy + Math.sin(a) * ry * 0.85; g.beginPath(); g.moveTo(x - rx * 0.09, y - ry * 0.1); g.lineTo(x + rx * 0.09, y + ry * 0.1); g.strokeStyle = TW[k % 3]; g.lineWidth = Math.max(2, lw * 0.75); g.stroke(); }
      g.restore(); };
    const sticks = (back) => { for (const [a, l] of [[3.35, 0.2], [-0.3, 0.24], [0.35, 0.16], [2.75, 0.18]]) { if ((Math.sin(a) < 0) !== back) continue;
      const x = cx + Math.cos(a) * rx * 0.96, y = cy + Math.sin(a) * ry * 0.9 + (Math.sin(a) > 0 ? depth * 0.1 : 0), sl = l * Math.min(rx, 110), ex = x + Math.cos(a) * sl, ey = y + Math.sin(a) * sl * 0.5 - sl * 0.3;
      g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); ink2(g, lw * 2.2, TW[0], lw * 1.1); } };
    rimTicks(true); sticks(true);
    for (const [x, y, er, blue] of eggs) {
      ell(g, x, y, er * 0.8, er); fs(g, blue ? EGG : "#f6eedd", lw * 0.8);
      ell(g, x + er * 0.3, y + er * 0.1, er * 0.38, er * 0.75); g.fillStyle = blue ? "#8ccbd8" : "#e6d6b8"; g.fill();
      g.fillStyle = blue ? "#5fa8b8" : "#b89870"; for (const [dx, dy, s] of [[-0.35, -0.35, 0.11], [0.2, -0.5, 0.08], [-0.1, 0.1, 0.09], [0.35, 0.3, 0.07], [-0.4, 0.4, 0.07]]) { circ(g, x + dx * er, y + dy * er, Math.max(1.5, er * s)); g.fill(); }
      ell(g, x, y, er * 0.8, er); g.strokeStyle = O; g.lineWidth = lw * 0.8; g.stroke();
    }
    const body = () => { g.beginPath(); g.moveTo(cx + rx, cy); g.ellipse(cx, cy, rx, depth, 0, 0, Math.PI); g.ellipse(cx, cy + ry * 0.12, rx * 0.8, ry * 0.62, 0, Math.PI, 0, true); g.closePath(); };
    body(); g.fillStyle = "#c9925a"; g.fill();
    g.save(); body(); g.clip();
    g.fillStyle = "#b07a48"; g.fillRect(cx + rx * 0.35, cy - ry, rx, depth + ry * 2);
    g.lineCap = "round";
    for (let k = 0; k < 34; k++) {   // criss-crossing twigs
      const x0 = cx - rx * 1.1 + hs(k, 1) * rx * 2.2, d = k % 2 ? 1 : -1, y0 = cy - ry * 0.4 + hs(k, 2) * depth * 0.5;
      g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + d * rx * 0.25, y0 + depth * 0.4, x0 + d * rx * 0.5, y0 + depth * 0.9);
      g.strokeStyle = TW[k % 3]; g.lineWidth = Math.max(2, lw * (0.7 + hs(k, 3) * 0.5)); g.stroke();
    }
    for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(cx, cy + depth * (0.25 + k * 0.17), rx * (0.98 - k * 0.1), depth * 0.3, 0, 0.15, Math.PI - 0.15); g.strokeStyle = TW[(k + 1) % 3]; g.lineWidth = Math.max(2, lw * 0.8); g.stroke(); }
    g.restore();
    rimTicks(false);
    body(); g.strokeStyle = O; g.lineWidth = lw; g.lineJoin = "round"; g.stroke();
    sticks(false);   // sticks poking out of the rim
    if (extras) extras();
  }
  function nest() {   // a bird's nest on a branch stub, three blue eggs
    return bake(260, 170, (g) => {
      g.lineJoin = "round"; g.lineCap = "round";
      g.beginPath(); g.moveTo(0, 130); g.quadraticCurveTo(120, 120, 200, 140); g.strokeStyle = O; g.lineWidth = 30; g.stroke(); g.strokeStyle = BARK; g.lineWidth = 22; g.stroke();
      g.beginPath(); g.moveTo(4, 126); g.quadraticCurveTo(120, 116, 196, 134); g.strokeStyle = BARKL; g.lineWidth = 5; g.stroke();
      wovenNest(g, 130, 100, 86, 18, 46, 4.5, [[104, 88, 19, 1], [132, 84, 20, 1], [158, 90, 18, 1]],
        () => leafSpray(g, [[52, 102, 30, 9, -1.1, LEAF], [208, 100, 28, 9, 1.2, LEAFL]], 2.5));
    });
  }
  function bigNest() {   // the big nest on its own platform: a round woven nest with speckled eggs and a little sign
    return bake(560, 340, (g) => {
      g.lineJoin = "round"; g.lineCap = "round";
      shadow(g, 280, 330, 250, 10);
      wovenNest(g, 280, 190, 244, 46, 134, 7, [[200, 168, 46, 1], [272, 152, 50, 0], [344, 168, 46, 1], [236, 190, 40, 0], [312, 190, 42, 1]], () => {
        leafSpray(g, [[66, 198, 48, 16, -1.2, LEAF], [74, 206, 44, 14, -0.55, LEAFL], [494, 196, 56, 17, 1.2, LEAF]], 3.5);
        // a feather tucked in the rim: a vane either side of a cream quill
        g.save(); g.translate(452, 176); g.rotate(0.55);
        g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-26, -20, -22, -70, 0, -96); g.bezierCurveTo(22, -70, 24, -20, 0, 0); g.closePath(); fs(g, "#8fb8d8", 4);
        g.beginPath(); g.moveTo(0, -96); g.bezierCurveTo(22, -70, 24, -20, 0, 0); g.closePath(); g.fillStyle = "#6f9cc4"; g.fill();
        g.strokeStyle = "#5a86b0"; g.lineWidth = 2.5; for (const y of [-30, -52, -74]) { g.beginPath(); g.moveTo(0, y); g.lineTo(-14, y + 10); g.stroke(); }
        g.beginPath(); g.moveTo(0, 14); g.lineTo(0, -92); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); g.strokeStyle = "#f4e6cf"; g.lineWidth = 3; g.stroke();
        g.restore();
      });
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
    // (prop audit) real goods (apples with stems and leaves, a lattice berry pie, scored rolls with acorns), a woven
    // over-under basket, a rope-twist rim and a rope handle up to a brass ring
    return bake(240, 200, (g) => {
      g.lineJoin = "round"; g.lineCap = "round";
      if (v === 0) for (const [x, y, k] of [[62, 72, 0], [102, 60, 1], [142, 62, 2], [180, 72, 0], [82, 86, 2], [122, 82, 0], [162, 86, 1]]) apple(g, x, y, 22, 4, k);
      else if (v === 1) { pie(g, 120, 50, 90, 26, 5, "#c9506a"); berry(g, 104, 42, 9, 3); berry(g, 124, 38, 8, 3); leafSpray(g, [[138, 46, 26, 8, 1.2, LEAF], [136, 46, 22, 7, 0.4, LEAFL]], 2.5); }
      else { roll(g, 66, 80, 34, 4); roll(g, 174, 80, 34, 4); roll(g, 120, 70, 36, 4); acorn(g, 88, 44, 14, 3, -0.35); acorn(g, 154, 40, 14, 3, 0.3); }
      const bp = () => { g.beginPath(); g.moveTo(14, 80); g.lineTo(226, 80); g.lineTo(200, 190); g.lineTo(40, 190); g.closePath(); };
      bp(); g.fillStyle = "#e8c08a"; g.fill();
      g.save(); bp(); g.clip();
      g.fillStyle = "#d4a872"; g.beginPath(); g.moveTo(196, 80); g.lineTo(230, 80); g.lineTo(204, 194); g.lineTo(176, 194); g.closePath(); g.fill();
      for (let r = 0, y = 94; y < 194; r++, y += 22) {   // the weave: rows of stakes, each row offset half a stake
        g.beginPath(); g.moveTo(0, y + 11); g.lineTo(240, y + 11); g.strokeStyle = "#c9925a"; g.lineWidth = 3; g.stroke();
        for (let x = (r % 2) * 13; x < 240; x += 26) {
          g.beginPath(); g.moveTo(x + 4, y + 3); g.quadraticCurveTo(x + 13, y - 3, x + 22, y + 3); g.strokeStyle = "#f6dcae"; g.lineWidth = 3.5; g.stroke();
          g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x, y + 8); g.strokeStyle = "#b8804a"; g.lineWidth = 3; g.stroke();
        }
      }
      g.restore();
      bp(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      rr(g, 8, 72, 224, 22, 11); fs(g, "#c9925a", 5);   // the rim, twisted like rope
      g.strokeStyle = "#a87240"; g.lineWidth = 3; for (let x = 20; x < 226; x += 12) { g.beginPath(); g.moveTo(x, 90); g.lineTo(x + 8, 76); g.stroke(); }
      g.beginPath(); g.moveTo(20, 77); g.lineTo(130, 77); g.strokeStyle = "#e0b47c"; g.lineWidth = 2.5; g.stroke();
      g.beginPath(); g.moveTo(26, 80); g.quadraticCurveTo(120, -58, 214, 80); ink2(g, 10, ROPEC, 5);   // the rope handle
      circ(g, 120, 13, 6); g.strokeStyle = O; g.lineWidth = 6.5; g.stroke(); g.strokeStyle = BRASS; g.lineWidth = 3.5; g.stroke();
    });
  }
  function branch() {   // the branch over the swinging-basket lane, on two posts (900 x 700 for 5000 world)
    // (prop audit) leaf sprays of pointed leaves (sideways, up and hanging) and a curling vine along the branch
    return bake(900, 700, (g) => {
      g.lineJoin = "round"; g.lineCap = "round";
      const by = (x) => { const t = (x - 10) / 880; return 100 - 80 * t * (1 - t); };
      for (const x of [52, 848]) { rr(g, x - 20, 80, 40, 620, 10); fs(g, BARK, 6); rr(g, x - 26, 300, 52, 18, 6); fs(g, BRASS, 4); }
      g.beginPath(); g.moveTo(10, 100); g.quadraticCurveTo(450, 60, 890, 100); g.strokeStyle = O; g.lineWidth = 58; g.stroke(); g.strokeStyle = BARK; g.lineWidth = 46; g.stroke();
      g.beginPath(); g.moveTo(20, 90); g.quadraticCurveTo(450, 52, 880, 90); g.strokeStyle = BARKL; g.lineWidth = 10; g.stroke();
      g.beginPath(); g.moveTo(30, 108); g.quadraticCurveTo(450, 70, 870, 108); g.strokeStyle = BARKD; g.lineWidth = 7; g.stroke();
      // the vine wandering along it, small leaves, a tendril curl hanging off
      g.beginPath(); for (let x = 40; x <= 860; x += 10) g.lineTo(x, by(x) + Math.sin(x / 38) * 16); ink2(g, 9, "#5d9a50", 4.5);
      const vl = []; for (let x = 70; x < 850; x += 56) { const y = by(x) + Math.sin(x / 38) * 16, d = (x / 56) % 2 < 1 ? 1 : -1; vl.push([x, y, 26, 9, d > 0 ? 0.7 : -2.4, d > 0 ? LEAFL : LEAF]); }
      leafSpray(g, vl, 2.5);
      for (const x of [262, 640]) { const y = by(x) + Math.sin(x / 38) * 16; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 8, y + 30, x + 2, y + 44); curlPath(g, x - 8, y + 46, 10, 0, 1.1, 1); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); g.strokeStyle = "#5d9a50"; g.lineWidth = 3.5; g.stroke(); }
      // leaf sprays
      for (const x of [200, 470, 700]) {
        const y = by(x) - 6, L = [];
        for (const [a, l, f] of [[-2.6, 54, LEAFD], [2.55, 50, LEAFD], [3.05, 44, LEAF], [-1.6, 58, LEAFD], [1.6, 60, LEAFD], [-1.05, 50, LEAF], [1.05, 52, LEAF], [-0.45, 44, "#7cc46e"], [0.4, 46, "#7cc46e"], [0, 40, LEAFL]])
          L.push([x + Math.sin(a) * 8, y, l, l * 0.3, a, f]);
        leafSpray(g, L, 3);
      }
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
      // (prop audit: a big flat dark area) growth rings in a lighter brown, wandering a little, the fresh-cut edge lit
      g.beginPath(); g.moveTo(170 - 14, 1000); g.lineTo(170 - 14, 760); g.arc(440, 760, 284, Math.PI, 0); g.lineTo(724, 1000); g.strokeStyle = "#9a6846"; g.lineWidth = 26; g.stroke();
      for (let k = 1; k < 14; k++) {
        const R = 270 + k * 34 + (k % 3) * 4; g.beginPath(); g.moveTo(440 - R, 1000);
        for (let a = Math.PI; a <= Math.PI * 2 + 0.001; a += 0.08) g.lineTo(440 + Math.cos(a) * (R + Math.sin(a * 7 + k) * 5), 760 + Math.sin(a) * (R + Math.sin(a * 7 + k) * 5));
        g.lineTo(440 + R, 1000); g.strokeStyle = k % 2 ? "#8a5a3c" : "#5e3a26"; g.lineWidth = k % 2 ? 7 : 4; g.stroke();
      }
      g.strokeStyle = "#7d5036"; g.lineWidth = 4; for (const a of [3.5, 4.1, 5.3, 5.9]) { g.beginPath(); g.moveTo(440 + Math.cos(a) * 300, 760 + Math.sin(a) * 300); g.lineTo(440 + Math.cos(a) * 420, 760 + Math.sin(a) * 420); g.stroke(); }   // radial checks
      for (const [x, y, s] of [[60, 300, 1], [820, 420, 0.9], [760, 150, 0.8], [130, 560, 0.7]]) {   // knot holes
        ell(g, x, y, 26 * s, 36 * s); fs(g, "#8a5a3c", 4); ell(g, x, y + 3 * s, 15 * s, 22 * s); fs(g, "#3e2618", 3.5); ell(g, x - 4 * s, y - 6 * s, 5 * s, 8 * s); g.fillStyle = "#5e3a26"; g.fill(); }
      g.restore();
      for (const [x, y, r] of [[60, 820, 40], [86, 852, 28], [820, 700, 36]]) { g.beginPath(); g.ellipse(x, y, r, r * 0.42, 0, Math.PI, 0); g.closePath(); fs(g, "#f0c48a", 5); g.beginPath(); g.ellipse(x, y - r * 0.08, r * 0.7, r * 0.2, 0, Math.PI, 0); g.strokeStyle = "#c99a62"; g.lineWidth = 3; g.stroke(); }
      // moss tufts and toadstools at the foot of the walls, either side of the way through
      g.lineJoin = "round"; g.lineCap = "round";
      for (const [x0, x1] of [[6, 156], [724, 874]]) { const L = []; for (let x = x0, k = 0; x < x1; x += 13, k++) L.push([x, 1000, 22 + (k % 3) * 9, 6, (k % 2 ? 0.35 : -0.35) + Math.sin(k) * 0.2, k % 3 ? MOSS : LEAF]); leafSpray(g, L, 2.5, false); }
      for (const [x, s, c] of [[110, 1, "#e07a5f"], [70, 0.7, "#f0a060"], [800, 0.85, "#e07a5f"]]) {
        rr(g, x - 9 * s, 1000 - 44 * s, 18 * s, 44 * s, 6 * s); fs(g, CREAM, 4);
        g.beginPath(); g.ellipse(x, 1000 - 40 * s, 36 * s, 30 * s, 0, Math.PI, 0); g.quadraticCurveTo(x, 1000 - 30 * s, x - 36 * s, 1000 - 40 * s); g.closePath(); fs(g, c, 4.5);
        g.beginPath(); g.ellipse(x + 10 * s, 1000 - 46 * s, 20 * s, 16 * s, 0, Math.PI * 1.5, 0); g.lineTo(x + 30 * s, 1000 - 40 * s); g.closePath(); g.fillStyle = mixc(c, "#7a3020", 0.25); g.fill();
        for (const [dx, dy, r] of [[-14, -54, 6], [6, -62, 5], [18, -48, 4]]) { circ(g, x + dx * s, 1000 + dy * s, r * s); g.fillStyle = CREAM; g.fill(); }
      }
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
      // (prop audit: rows of circles) layered canopy strips seen from above: each row a flat band, then leafy treetops
      // with pointed-leaf edges in three flat greens (paler with distance), a few treehouse roofs poking up
      const FL = [["#b4d2bc", "#c6dfca", "#d8ead6"], ["#9cc6ac", "#b0d3bb", "#c8e2cc"], ["#86b99c", "#9cc8ac", "#b8dcc0"], ["#72aa8c", "#88bb9c", "#a8d2b2"],
        ["#5f9c7e", "#78b090", "#98c8a4"], ["#4f8e70", "#68a684", "#8cc09a"], ["#447f64", "#5c9a78", "#80b890"]];
      c.fillStyle = "#ffd7a6"; c.fillRect(0, 0, w, fh); c.fillStyle = "#e8e4c4"; c.fillRect(0, fh * 0.03, w, fh); c.fillStyle = FL[0][1]; c.fillRect(0, fh * 0.07, w, fh);
      for (let row = 0; row < 7; row++) {
        const y = fh * (0.08 + row * 0.14), r = H * (0.012 + row * 0.008), [dk, md, lt] = FL[row];
        c.fillStyle = dk; c.fillRect(0, y + r * 0.2, w, fh);
        const T = [];
        for (let x = -r; x < w + r; x += r * (1.3 + rnd() * 0.6)) T.push([x, y + (rnd() - 0.5) * r]);
        const rs = (x) => r * (0.88 + hs(x, row + 3) * 0.24), nn = (x) => 8 + ((hs(x, row + 4) * 4) | 0);
        c.beginPath(); for (const [x, yy] of T) jag(c, x + r * 0.35, yy + r * 0.25, rs(x) * 1.05, nn(x), x, 0.8); c.fillStyle = dk; c.fill();
        c.beginPath(); for (const [x, yy] of T) jag(c, x, yy, rs(x), nn(x) + 1, x * 1.3, 0.8); c.fillStyle = md; c.fill();
        for (const [x, yy] of T) {   // the sunlit side: a light leafy cap, its lower part covered again so only a lit crescent shows
          c.save(); c.beginPath(); jag(c, x, yy, rs(x), nn(x) + 1, x * 1.3, 0.8); c.clip();
          c.beginPath(); jag(c, x - r * 0.22, yy - r * 0.26, rs(x) * 0.8, nn(x), x * 0.7, 0.8); c.fillStyle = lt; c.fill();
          c.beginPath(); jag(c, x + r * 0.1, yy + r * 0.08, rs(x) * 0.78, nn(x), x * 0.9, 0.8); c.fillStyle = md; c.fill();
          c.restore();
        }
        if (row >= 2) for (const [x, yy] of T) if (hs(x, row) < 0.045) {   // a treehouse roof poking up out of the leaves
          const rw = r * 0.9, ry = yy - r * 0.35, rc = [["#d98a74", "#c47462"], ["#7ab890", "#62a07a"], ["#80bcc4", "#68a6ae"]][(hs(row, x) * 3) | 0];
          c.fillStyle = "#e8d2b0"; c.fillRect(x - rw * 0.55, ry - rw * 0.1, rw * 1.1, rw * 0.5);
          c.beginPath(); c.moveTo(x - rw * 0.8, ry); c.lineTo(x, ry - rw * 0.75); c.lineTo(x + rw * 0.8, ry); c.closePath(); c.fillStyle = rc[0]; c.fill();
          c.beginPath(); c.moveTo(x, ry - rw * 0.75); c.lineTo(x + rw * 0.8, ry); c.lineTo(x + rw * 0.1, ry); c.closePath(); c.fillStyle = rc[1]; c.fill();
          c.fillStyle = "#ffe39a"; c.fillRect(x - rw * 0.3, ry + rw * 0.05, rw * 0.22, rw * 0.22);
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
      leafCrown(c, [[cx, fth * 0.06, ftw * 1.2], [cx - ftw * 0.8, fth * 0.12, ftw * 0.8], [cx + ftw * 0.8, fth * 0.1, ftw * 0.9]], 0, ["#6b8f80", "#7a9e8a", "#94b6a0"]);
      c.strokeStyle = v ? "#8f86c4" : "#8379bb"; c.lineWidth = ftw * 0.12; c.lineCap = "round";
      c.beginPath(); c.moveTo(cx + ftw * 0.3, fth * 0.42); c.quadraticCurveTo(cx + ftw * 0.8, fth * 0.38, cx + ftw * 1.1, fth * 0.3); c.moveTo(cx - ftw * 0.3, fth * 0.6); c.quadraticCurveTo(cx - ftw * 0.8, fth * 0.56, cx - ftw * 1.05, fth * 0.5); c.stroke();
      leafCrown(c, [[cx + ftw * 1.1, fth * 0.29, ftw * 0.35], [cx - ftw * 1.05, fth * 0.49, ftw * 0.3]], 0, ["#6b8f80", "#7a9e8a", "#94b6a0"]);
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
      for (let k = 0; k < 4; k++) { const t = (k + 0.5) / 4, x = cx + mtw * (0.35 + 1.55 * t), y = py - mtw * (0.7 - Math.sin(t * Math.PI) * 0.32) + mtw * 0.16, s = mtw * 0.26; paperLantern(c, x, y, s, k + v * 2, lw * 0.7); }
      c.strokeStyle = O; c.lineWidth = lw;
      leafCrown(c, [[cx, 0.02 * mth, 1.3 * mtw], [cx - mtw, 0.09 * mth, 0.85 * mtw], [cx + mtw, 0.08 * mth, 0.95 * mtw], [cx + 0.4 * mtw, 0.13 * mth, 0.8 * mtw]], lw * 0.5, ["#4f8f5c", "#6fae72", "#8cc884"]);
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
        paperLantern(c, x, y, s, k, lw * 0.8);
      }
      // (Mr. Picky) depth: a dark back layer peeking out lower, the outlined body, then colour-blocked scallops along each
      // cluster's lower edge, lighter scallops up top, leaf ticks and light dots
      // (prop audit: blobs) a leafy hem: clumps with pointed-leaf edges, a dark back layer peeking out lower, the outlined
      // body, light clumps up top, leaf marks, and single leaves hanging off the edge
      c.beginPath(); for (const [x, y, r] of L) jag(c, x + r * 0.45, y + r * 0.25, r * 0.85, 9, x * 0.02); c.strokeStyle = O; c.lineWidth = lw * 2; c.stroke(); c.fillStyle = "#3b7f4d"; c.fill();
      const hang = []; for (const [x, y, r] of L) if (hs(x, 5) < 0.6) hang.push([x + r * 0.3, y + r * 0.7, r * 0.55, r * 0.18, Math.PI + (hs(x, 6) - 0.5) * 0.9, hs(x, 7) < 0.5 ? "#4f9a5e" : "#62b06a"]);
      leafSpray(c, hang, lw * 0.6, "#3b7f4d");
      c.beginPath(); c.rect(0, -10, w, 10); for (const [x, y, r] of L) jag(c, x, y, r, 11, x * 0.03 + 0.5);
      c.strokeStyle = O; c.lineWidth = lw * 2; c.stroke(); c.fillStyle = "#4f9a5e"; c.fill(); c.fillRect(0, -10, w, 12);
      c.save(); c.beginPath(); c.rect(0, -10, w, 10); for (const [x, y, r] of L) jag(c, x, y, r, 11, x * 0.03 + 0.5); c.clip();
      c.beginPath(); for (const [x, y, r] of L) for (let k = -1; k <= 1; k++) jag(c, x + k * r * 0.5, y + r * 0.72, r * 0.36, 7, x + k); c.fillStyle = "#438b55"; c.fill();
      c.beginPath(); for (const [x, y, r] of L) jag(c, x - r * 0.3, y - r * 0.35, r * 0.45, 8, y); c.fillStyle = "#62b06a"; c.fill();
      c.beginPath(); for (const [x, y, r] of L) for (let k = 0; k < 4; k++) { const a = k * 1.5 + x * 0.013, d = r * (0.3 + 0.12 * k); leafP(c, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, r * 0.24, r * 0.075, a + 0.6); } c.fillStyle = "#3f8452"; c.fill();
      c.beginPath(); for (const [x, y, r] of L) for (let k = 0; k < 2; k++) leafP(c, x - r * (0.4 - k * 0.3), y - r * (0.42 + k * 0.1), r * 0.2, r * 0.07, -0.7 + k); c.fillStyle = "#8fd47a"; c.fill();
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
    LANT = LCOL.map((_, c) => M(bake(96, 96, (g) => paperLantern(g, 48, 50, 34, c, 2.2))));   // (prop audit) the house paper lantern, no halo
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
