// Toot Toot Rally: the beauty layer for the Giant Library (js/track-library.js), a cozy library at night where you are
// tiny. Its colours: deep night blues (the walls, the windows, the velvet) and warm amber lamplight, walnut and honey
// woods, cream pages, bottle-green leather, burgundy carpet and gold everywhere (tooled spines, brass, gilt edges).
// The far view: the library's far wall, tall arched windows full of stars (the moon in one), bookcases between them
// with their lamps lit, the gallery rail, and nearer bookcases and reading tables in the lamplight.
// THE HERO PIECES: THE GRANDFATHER CLOCK you drive right through (a walnut moon-dial clock in the Spot of Tea style: the
// real time on its dial, its pendulum swinging over your head), THE GIANT OPEN BOOK you drive across (its pages
// fluttering up into arches over the road, its pop-ups springing up as you come: the pop-up castle you drive through,
// pop-up trees and a cottage, and THE BOOK DRAGON, a real one, perched proud on the page), THE TUNNEL through a great
// stack of books, THE MARBLE ATRIUM round the grandfather clock (a mosaic floor with a compass star), THE BOOK
// ARCHES over the aisle and THE SPIRAL STAIRCASE round its column of books.
// Points of interest: the reading nook (the wingback chair, the tea table set with Spot of Tea's own china, the green
// banker's lamp glowing), the inkwell and its quill, the spinning globes, candles, the hourglass, firefly jars, the
// bookworm (a caterpillar in glasses), the rolling ladder, the great window and its moon, the telescope, paper planes.
// Moving all the time: the pendulum swings and the clock ticks, pages flutter, pop-ups spring up, candles and lamps
// flicker and glow, fireflies blink in their jars and drift through the air, globes spin, sand runs in the hourglass,
// steam curls off the tea, paper planes glide, the ladder rolls, the bookworm peeks, stars twinkle in the windows.
// Same house look as the other tracks: flat fills, the chunky brown outline, big pieces baked once (none over 2000 px).
// Big near pieces fade out smoothly rather than popping.
window.LIBRARY = (() => {
  "use strict";
  const A = window.ART, O = A.O, bake = A.bake, rr = A.rr, fs = A.fs, circ = A.circ, ell = A.ell;
  const CREAM = "#fffaf0", PAGE = "#fbf1d8", PAGED = "#efdcb4", PAGEE = "#e6cf9f", GOLD = "#f2c14e", GOLDL = "#ffd86a", GOLDD = "#c98f2e",
    WAL = "#9c673a", WALD = "#7f5230", WALK = "#5e3a22", WALL2 = "#c98f58", HONEY = "#e0a868", OAK = "#d9a066",
    NAVY = "#2f4479", NAVYD = "#22325e", NIGHT = "#1c2750", INDIGO = "#3b4c8c", BURG = "#ae4650", BURGD = "#8f3540",
    GREEN = "#3f7758", GREEND = "#2f5a45", GREENL = "#5f9a6e", TEAL = "#3f8f8a", PLUM = "#7a5a9a", TERRA = "#c9764f",
    MUST = "#e0b040", ROSE = "#e98a9a", AMBER = "#ffbf5e", AMBERL = "#ffe3a0", GLASS = "#d9ecf2", LEAF = "#5fb85a", LEAFD = "#3f9a4e";
  // the book cloths: rich spine colours [fill, darker]
  const CLOTH = [[BURG, BURGD], [NAVY, NAVYD], [GREEN, GREEND], [MUST, "#b98528"], [TEAL, "#2f706c"], [PLUM, "#5e4580"], [TERRA, "#a65a3a"],
    ["#5a78b8", "#435f99"], ["#d9846a", "#b8664e"], ["#8a6a4a", "#6b5036"], ["#efdcae", "#d6bd85"], ["#c8505c", "#a63e4a"]];
  const TITLES = ["Fairy Tales", "Atlas", "Poems", "The Moon", "Beetles", "Stars", "Maps", "Recipes", "Dragons", "Clocks", "Owls", "Tea", "Gardens",
    "Castles", "Fireflies", "Riddles", "Oceans", "Night", "Wonders", "Lullabies", "Comets", "Tales", "Puzzles", "Lamps"];
  const lerp = (a, b, p) => a + (b - a) * p;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  let seed = 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const shadow = (g, x, y, rx, ry) => { ell(g, x, y, rx, ry); g.fillStyle = "rgba(40,24,40,.22)"; g.fill(); };
  const FONT = "Fredoka, Nunito, system-ui, sans-serif";
  function words(g, text, cx, cy, maxW, size, col, wt) {
    g.font = `${wt || 600} ${size}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
    const w = g.measureText(text).width; if (w > maxW) { size *= maxW / w; g.font = `${wt || 600} ${size}px ${FONT}`; }
    g.fillStyle = col || O; g.fillText(text, cx, cy + size * 0.04);
  }
  // ---------- little drawing helpers ----------
  // wood grain (call inside a clip): soft wavy lines and a knot or two
  function grain(g, x, y, w, h, col, n, sd) {
    seed = sd || 3; g.strokeStyle = col || "rgba(90,50,25,.22)"; g.lineWidth = Math.max(1.5, h / n * 0.08);
    for (let r = 0; r < n; r++) {
      const yy = y + (r + 0.5) * h / n, a = rnd() * 6;
      g.beginPath(); g.moveTo(x, yy); for (let k = 1; k <= 12; k++) g.lineTo(x + w * k / 12, yy + Math.sin(k * 0.9 + a) * h / n * 0.18); g.stroke();
    }
    for (let k = 0; k < 2; k++) { ell(g, x + w * (0.2 + rnd() * 0.6), y + h * (0.2 + rnd() * 0.6), h / n * 0.5, h / n * 0.25); g.stroke(); }
  }
  // ONE BOOK SPINE standing up (x, base) w wide, h tall: a cloth or leather spine rounded by a dark edge and a light
  // edge, raised bands across it, gold tooling (double rules, a fleuron), a title panel with gold lettering running up
  // it, a little cloth texture; o: { lean, title, plain, label }
  function spine(g, x, base, w, h, ci, sd, o) {
    o = o || {}; seed = sd || 1;
    const [c, cd] = CLOTH[mod(ci, CLOTH.length)], light = ci % CLOTH.length === 10 || ci % CLOTH.length === 3;
    const gl = light ? WALD : GOLD, lw = Math.max(2.5, w * 0.06);
    g.save(); g.translate(x + w / 2, base); if (o.lean) g.rotate(o.lean);
    const X = -w / 2, Y = -h;
    rr(g, X, Y, w, h, Math.min(8, w * 0.16)); g.fillStyle = c; g.fill();
    g.save(); rr(g, X, Y, w, h, Math.min(8, w * 0.16)); g.clip();
    g.fillStyle = cd; g.fillRect(X + w * 0.72, Y, w * 0.3, h);                    // the round of the spine, in shadow
    g.fillStyle = "rgba(255,255,255,.16)"; g.fillRect(X + w * 0.1, Y, w * 0.13, h); // and its light edge
    for (let k = 0; k < Math.round(h / 22); k++) { g.fillStyle = k % 2 ? "rgba(255,255,255,.07)" : "rgba(40,20,20,.08)"; g.fillRect(X + rnd() * w, Y + rnd() * h, w * 0.08, w * 0.04); }   // cloth grain
    // raised bands (hubs) across the spine
    const nb = o.plain ? 2 : 4, bands = [];
    for (let k = 0; k < nb; k++) bands.push(Y + h * (nb === 2 ? [0.08, 0.92][k] : [0.07, 0.2, 0.8, 0.93][k]));
    for (const by of bands) {
      g.fillStyle = cd; g.fillRect(X, by - w * 0.07, w, w * 0.14);
      g.fillStyle = "rgba(255,255,255,.22)"; g.fillRect(X, by - w * 0.07, w, w * 0.035);
      g.strokeStyle = gl; g.lineWidth = Math.max(1.5, w * 0.03); g.beginPath(); g.moveTo(X, by - w * 0.11); g.lineTo(X + w, by - w * 0.11); g.moveTo(X, by + w * 0.11); g.lineTo(X + w, by + w * 0.11); g.stroke();
    }
    g.restore();
    // the title panel: a dark label (or a cream one) with gold lettering running up the spine
    if (!o.plain && h > w * 2.2) {
      const py = Y + h * 0.27, ph = h * 0.46, lab = o.label;
      rr(g, X + w * 0.14, py, w * 0.72, ph, w * 0.1); g.fillStyle = lab ? CREAM : "rgba(30,20,30,.28)"; g.fill();
      g.strokeStyle = gl; g.lineWidth = Math.max(1.5, w * 0.035); g.stroke();
      const t = o.title || TITLES[(sd * 7) % TITLES.length];
      g.save(); g.translate(X + w * 0.5, py + ph / 2); g.rotate(-Math.PI / 2);
      words(g, t, 0, 0, ph * 0.86, w * 0.42, lab ? BURGD : (light ? WALD : GOLDL));
      g.restore();
      // a little fleuron under the panel
      const fy = Y + h * 0.86; g.beginPath(); g.moveTo(0, fy - w * 0.12); g.lineTo(w * 0.12, fy); g.lineTo(0, fy + w * 0.12); g.lineTo(-w * 0.12, fy); g.closePath(); g.fillStyle = gl; g.fill();
    }
    rr(g, X, Y, w, h, Math.min(8, w * 0.16)); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    g.restore();
  }
  // ONE BOOK LYING FLAT (x, base) w long, h thick: its spine facing you (cloth, gold rules, a title), its cream page
  // edges peeking at one end
  function flatBook(g, x, base, w, h, ci, sd, o) {
    o = o || {}; seed = sd || 1;
    const [c, cd] = CLOTH[mod(ci, CLOTH.length)], light = mod(ci, CLOTH.length) === 10 || mod(ci, CLOTH.length) === 3, gl = light ? WALD : GOLD, lw = Math.max(2.5, h * 0.07);
    const X = x - w / 2, Y = base - h, pe = o.pages == null ? (sd % 2 ? 1 : -1) : o.pages;
    // the page block showing at one end
    if (pe) { rr(g, pe > 0 ? X + w - h * 0.5 : X - h * 0.1, Y + h * 0.12, h * 0.6, h * 0.76, h * 0.1); g.fillStyle = PAGE; g.fill(); g.strokeStyle = O; g.lineWidth = lw * 0.8; g.stroke();
      g.strokeStyle = "rgba(160,120,70,.45)"; g.lineWidth = 1.5; for (let k = 1; k < 4; k++) { const yy = Y + h * (0.12 + 0.76 * k / 4); g.beginPath(); g.moveTo(pe > 0 ? X + w - h * 0.4 : X, yy); g.lineTo(pe > 0 ? X + w + h * 0.05 : X + h * 0.45, yy); g.stroke(); } }
    rr(g, X, Y, w, h, Math.min(10, h * 0.25)); g.fillStyle = c; g.fill();
    g.save(); rr(g, X, Y, w, h, Math.min(10, h * 0.25)); g.clip();
    g.fillStyle = cd; g.fillRect(X, Y + h * 0.7, w, h * 0.3);
    g.fillStyle = "rgba(255,255,255,.16)"; g.fillRect(X, Y + h * 0.1, w, h * 0.12);
    for (const bx of [X + h * 0.3, X + w - h * 0.3]) { g.fillStyle = cd; g.fillRect(bx - h * 0.08, Y, h * 0.16, h); g.strokeStyle = gl; g.lineWidth = Math.max(1.5, h * 0.035); g.beginPath(); g.moveTo(bx - h * 0.14, Y); g.lineTo(bx - h * 0.14, Y + h); g.moveTo(bx + h * 0.14, Y); g.lineTo(bx + h * 0.14, Y + h); g.stroke(); }
    g.restore();
    if (!o.plain && w > h * 3) { const t = o.title || TITLES[(sd * 5 + 3) % TITLES.length]; rr(g, X + w * 0.25, Y + h * 0.2, w * 0.5, h * 0.6, h * 0.12); g.fillStyle = "rgba(30,20,30,.25)"; g.fill(); words(g, t, x, Y + h * 0.5, w * 0.44, h * 0.42, light ? WALD : GOLDL); }
    rr(g, X, Y, w, h, Math.min(10, h * 0.25)); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
  }
  // a brass bookend with a little beetle on it
  function bookend(g, x, base, s, col) {
    rr(g, x - s * 0.5, base - s * 0.12, s, s * 0.12, s * 0.04); fs(g, GOLDD, Math.max(2, s * 0.04));
    g.beginPath(); g.moveTo(x - s * 0.4, base - s * 0.12); g.lineTo(x - s * 0.4, base - s * 0.9); g.quadraticCurveTo(x - s * 0.4, base - s, x - s * 0.3, base - s); g.lineTo(x + s * 0.1, base - s); g.quadraticCurveTo(x + s * 0.2, base - s, x + s * 0.2, base - s * 0.9); g.lineTo(x + s * 0.2, base - s * 0.12); g.closePath(); fs(g, col || GOLD, Math.max(2, s * 0.04));
    // a little brass beetle on its front (a nod to Spot of Tea's beetle bookends)
    const bx = x - s * 0.1, by = base - s * 0.56, lw = Math.max(1.2, s * 0.022);
    for (const d of [-1, 1]) { g.beginPath(); g.moveTo(bx + d * s * 0.03, by - s * 0.2); g.quadraticCurveTo(bx + d * s * 0.06, by - s * 0.3, bx + d * s * 0.11, by - s * 0.31); g.strokeStyle = O; g.lineWidth = lw; g.stroke(); }
    circ(g, bx, by - s * 0.18, s * 0.06); fs(g, GOLDD, lw);
    ell(g, bx, by, s * 0.12, s * 0.15); fs(g, GOLDL, lw);
    g.beginPath(); g.moveTo(bx, by - s * 0.14); g.lineTo(bx, by + s * 0.14); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    ell(g, bx - s * 0.05, by - s * 0.06, s * 0.025, s * 0.045, -0.3); g.fillStyle = "rgba(255,255,255,.7)"; g.fill();
  }
  // a firefly jar (x, base, s tall): sea-glass in flat tones (its far side in shade, a lit band on the left), a few
  // fireflies resting inside (flat cream-yellow lights, more blink live), a paper label, a cloth lid tied with string
  const JARFLY = [[-0.2, 0.78], [0.14, 0.86], [0.24, 0.66], [-0.04, 0.6], [-0.22, 0.52]];
  function jarArt(g, x, base, s, lid) {
    const w = s * 0.62, lw = Math.max(2, s * 0.03), X = x - w / 2, H = s * 0.86, Y = base - H, R = w * 0.22;
    rr(g, X, Y, w, H, R); g.fillStyle = "#d3e6e6"; g.fill();
    g.save(); rr(g, X, Y, w, H, R); g.clip();
    g.fillStyle = "#b9d3d6"; g.beginPath(); g.moveTo(x + w * 0.2, Y); g.quadraticCurveTo(x + w * 0.34, base - H * 0.5, x + w * 0.2, base); g.lineTo(x + w, base); g.lineTo(x + w, Y); g.closePath(); g.fill();
    g.fillStyle = "#e8f2ee"; g.beginPath(); g.moveTo(X + w * 0.12, Y + H * 0.14); g.quadraticCurveTo(X + w * 0.05, base - H * 0.5, X + w * 0.13, base - H * 0.14); g.lineTo(X + w * 0.27, base - H * 0.14); g.quadraticCurveTo(X + w * 0.19, base - H * 0.5, X + w * 0.26, Y + H * 0.14); g.closePath(); g.fill();
    g.fillStyle = "#a9c6ca"; g.fillRect(X, base - H * 0.07, w, H * 0.07);
    // the fireflies: a pale flat disc round each, the light, a little dark head
    for (const [a, b] of JARFLY) { const fx = x + a * w, fy = base - b * H, r = s * 0.034;
      circ(g, fx, fy, r * 1.9); g.fillStyle = "#f1f0cc"; g.fill(); circ(g, fx, fy, r); g.fillStyle = "#ffdf6e"; g.fill(); circ(g, fx - r * 0.55, fy - r * 0.75, r * 0.5); g.fillStyle = "#6a4a30"; g.fill(); }
    // the paper label: cream, a gold rule, a little ink star
    rr(g, x - w * 0.27, base - H * 0.4, w * 0.54, H * 0.24, w * 0.05); fs(g, "#f4e6cf", lw * 0.8);
    rr(g, x - w * 0.21, base - H * 0.365, w * 0.42, H * 0.17, w * 0.03); g.strokeStyle = GOLDD; g.lineWidth = Math.max(1.5, s * 0.012); g.stroke();
    A.star(g, x, base - H * 0.28, w * 0.075, w * 0.032); g.fillStyle = lid || BURG; g.fill();
    g.restore();
    rr(g, X, Y, w, H, R); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    // the neck, the cloth lid
    rr(g, x - w * 0.42, base - s * 0.98, w * 0.84, s * 0.14, w * 0.1); fs(g, "#c4d6d8", Math.max(2, s * 0.025));
    g.beginPath(); g.moveTo(x - w * 0.6, base - s * 0.9); g.quadraticCurveTo(x, base - s * 1.18, x + w * 0.6, base - s * 0.9); g.quadraticCurveTo(x + w * 0.4, base - s * 0.8, x + w * 0.3, base - s * 0.86);
    g.lineTo(x - w * 0.3, base - s * 0.86); g.quadraticCurveTo(x - w * 0.4, base - s * 0.8, x - w * 0.6, base - s * 0.9); g.closePath(); fs(g, lid || BURG, Math.max(2, s * 0.025));
    g.beginPath(); g.moveTo(x - w * 0.36, base - s * 0.95); g.quadraticCurveTo(x - w * 0.1, base - s * 1.06, x + w * 0.2, base - s * 1.02); g.strokeStyle = "rgba(255,250,240,.3)"; g.lineWidth = Math.max(2, s * 0.03); g.stroke();
    // the string round the neck and its bow
    const sy = base - s * 0.875, sl = Math.max(2.5, s * 0.03);
    g.beginPath(); g.moveTo(x - w * 0.47, sy); g.lineTo(x + w * 0.47, sy); g.strokeStyle = O; g.lineWidth = sl + lw; g.stroke(); g.strokeStyle = "#e7c48a"; g.lineWidth = sl; g.stroke();
    const bx = x + w * 0.16;
    for (const d of [-1, 1]) {
      g.beginPath(); g.moveTo(bx, sy); g.quadraticCurveTo(bx + d * w * 0.2, sy - s * 0.09, bx + d * w * 0.17, sy); g.quadraticCurveTo(bx + d * w * 0.12, sy + s * 0.03, bx, sy); g.closePath(); fs(g, "#e7c48a", lw * 0.7);
      g.beginPath(); g.moveTo(bx, sy); g.quadraticCurveTo(bx + d * w * 0.06, sy + s * 0.06, bx + d * w * 0.1, sy + s * 0.11); g.strokeStyle = O; g.lineWidth = sl + lw * 0.8; g.stroke(); g.strokeStyle = "#e7c48a"; g.lineWidth = sl; g.stroke();
    }
    circ(g, bx, sy, sl * 0.9); fs(g, "#d4ad6e", lw * 0.6);
  }
  // ---------- the house china (house/js/props.js teacup and teapot, variant 0: rose sprays, a gold rim) ----------
  // drawn here in canvas from the very same paths, in props.js's 40-unit box (base point 0,0): the caller scales
  const hp = (g, d, fill, lw) => { const p = new Path2D(d); if (fill) { g.fillStyle = fill; g.fill(p); } if (lw) { g.strokeStyle = O; g.lineWidth = lw; g.stroke(p); } };
  const hk = (g, d, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.stroke(new Path2D(d)); };
  const CH = { b: "#f5ecd6", s: "#e2d3b4", l: "#fffaf0", trim: "#c9a050" };
  function hRose(g, x, y, r) {   // a little cabbage rose: a scalloped madder bloom, a darker swirl, two pointed leaves
    for (const [dx, rot] of [[r * 0.2, 200], [-r * 0.2, -20]]) {
      g.save(); g.translate(x + dx, y + r * 0.55); g.rotate(rot * Math.PI / 180);
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(r * 0.5, -r * 0.55, r * 1.4, -r * 0.5, r * 1.9, 0); g.bezierCurveTo(r * 1.4, r * 0.45, r * 0.5, r * 0.45, 0, 0); g.closePath(); g.fillStyle = "#6e9a52"; g.fill(); g.restore();
    }
    g.beginPath();
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 - Math.PI / 2, a2 = (i + 1) / 6 * Math.PI * 2 - Math.PI / 2, am = (a + a2) / 2;
      if (!i) g.moveTo(x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86); g.quadraticCurveTo(x + Math.cos(am) * r * 1.22, y + Math.sin(am) * r * 1.22, x + Math.cos(a2) * r * 0.86, y + Math.sin(a2) * r * 0.86); }
    g.closePath(); fs(g, "#c98478", 0.7);
    g.beginPath(); g.moveTo(x - r * 0.1, y + r * 0.05); g.bezierCurveTo(x - r * 0.55, y - r * 0.45, x + r * 0.5, y - r * 0.6, x + r * 0.45, y + r * 0.05); g.bezierCurveTo(x + r * 0.4, y + r * 0.55, x - r * 0.55, y + r * 0.6, x - r * 0.62, y - r * 0.05);
    g.strokeStyle = "#9a5a50"; g.lineWidth = Math.max(0.6, r * 0.2); g.stroke();
  }
  function houseCup(g) {
    const c = CH, body = "M-15,-27 C-15,-17 -10,-9.6 -5,-8.6 H1 C6,-9.6 11,-17 11,-27 Z", handle = "M10.4,-23.6 C19.4,-25.4 19.6,-12.6 7.6,-13.6";
    ell(g, 0, -3.2, 19, 3.6); fs(g, c.s, 1.4); ell(g, 0, -4, 19, 3.9); fs(g, c.b, 1.4);
    hk(g, "M-16.6,-4.6 C-10,-1.6 10,-1.6 16.6,-4.6", c.trim, 1);
    ell(g, -1, -4.8, 9.5, 2); g.fillStyle = c.s; g.fill();
    hp(g, "M-6.4,-9 L-7.2,-5.4 H3.2 L2.4,-9 Z", c.s, 1.2);
    hk(g, handle, O, 4.8); hk(g, handle, c.b, 2);
    hp(g, body, c.b);
    hp(g, "M11,-27 C11,-17 6,-9.6 1,-8.6 H-.6 C3.6,-10.4 7.4,-17 7.6,-25.6 Z", c.s);
    hRose(g, -2.6, -17.4, 3.4); hRose(g, 6.2, -19.4, 1.9);
    hk(g, "M-14.6,-24.6 C-8,-22.2 4,-22.2 10.6,-24.6", c.trim, 1.2);
    hk(g, "M-12.6,-22.4 C-12.2,-18 -10.4,-14.2 -7.8,-11.8", c.l, 1.5);
    hp(g, body, null, 1.6);
    ell(g, -2, -27, 13, 3.2); fs(g, c.l, 1.4);
    ell(g, -2, -26.5, 10.8, 2.3); g.fillStyle = "#a8642e"; g.fill(); hk(g, "M-8.6,-27.2 C-6,-28 -3,-28.1 -.6,-27.8", "#c98a52", 1);
  }
  function housePot(g) {
    const c = CH, body = "M-11,-24 C-16.4,-21 -16.4,-8.4 -10.4,-4.4 H12.4 C18.4,-8.4 18.4,-21 13,-24 Z", handle = "M14.2,-21.4 C21.4,-22.4 21.2,-9.2 12.8,-9.8";
    hk(g, handle, O, 5); hk(g, handle, c.b, 2.2);
    hp(g, "M-13,-6.2 C-17.8,-7.6 -18,-13 -18.4,-18.4 C-18.6,-21.4 -19.4,-23.8 -20.2,-25.8 L-16.8,-26.8 C-16.4,-24.4 -15.8,-22.2 -15.2,-20.4 C-14.4,-18 -13.6,-17.2 -12.6,-17 Z", c.b, 1.4);
    hk(g, "M-16.4,-12 C-16.2,-15 -16.4,-18 -17.2,-21.4", c.l, 1.1);
    ell(g, -18.5, -26.3, 1.8, 0.9, -16 * Math.PI / 180); fs(g, c.s, 1);
    hp(g, "M-7.2,-4.8 L-8.2,0 H10.2 L9.2,-4.8 Z", c.s, 1.3);
    hp(g, body, c.b);
    hp(g, "M13,-24 C18.4,-21 18.4,-8.4 12.4,-4.4 H9.4 C14.2,-8.6 14.6,-19.6 10.6,-23.4 Z", c.s);
    hRose(g, 0.4, -14, 4); hRose(g, 9.4, -16.4, 2.1); hRose(g, -8.6, -16, 2.1);
    hk(g, "M-14.6,-20.6 C-7,-18.4 9,-18.4 16.6,-20.6", c.trim, 1.2); hk(g, "M-11.2,-6 C-4,-4.8 6,-4.8 13.2,-6", c.trim, 1.1);
    hk(g, "M-13,-19.6 C-14,-15 -13.2,-10.4 -11,-7.6", c.l, 1.6);
    hp(g, body, null, 1.6);
    ell(g, 1, -24, 12, 2.6); fs(g, c.s, 1.4);
    hp(g, "M-7.4,-24.4 C-7.4,-30.6 9.4,-30.6 9.4,-24.4 Z", c.b, 1.4);
    hk(g, "M-5.6,-26.4 C-4.4,-28.4 -2,-29.2 .4,-29.4", c.l, 1.2); hk(g, "M-7,-25.2 C-2,-24 4,-24 9,-25.2", c.trim, 1);
    hp(g, "M-.8,-29.4 C-2.4,-31.6 -1.4,-34.2 1,-34.2 C3.4,-34.2 4.4,-31.6 2.8,-29.4 Z", c.trim, 1.2);
  }
  // the tea table's teapot (520 x 440): the house teapot, no face (Spot of Tea's kettle has one, so it isn't borrowed)
  function teapotArt() {
    return bake(520, 440, (g) => {
      shadow(g, 262, 432, 150, 7);
      g.save(); g.translate(256, 432); g.scale(11.6, 11.6); housePot(g); g.restore();
    }, 1.0);
  }
  // a candle flame (live): flickering, with a warm glow
  function flame(g, x, y, s, t, ph) {
    const f = 1 + Math.sin(t * 13 + ph) * 0.08 + Math.sin(t * 21 + ph * 2) * 0.05, lean = Math.sin(t * 3.1 + ph) * s * 0.08;
    glowAt(g, x, y - s * 0.4, s * 3.2, t, ph);
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - s * 0.32, y - s * 0.4 * f, x + lean, y - s * f); g.quadraticCurveTo(x + s * 0.32, y - s * 0.4 * f, x, y); g.closePath();
    g.fillStyle = "#ffcf5a"; g.fill(); g.strokeStyle = "rgba(122,78,50,.7)"; g.lineWidth = Math.max(1, s * 0.06); g.stroke();
    g.beginPath(); g.moveTo(x, y - s * 0.05); g.quadraticCurveTo(x - s * 0.14, y - s * 0.3, x + lean * 0.6, y - s * 0.6 * f); g.quadraticCurveTo(x + s * 0.14, y - s * 0.3, x, y - s * 0.05); g.fillStyle = "#fff6d0"; g.fill();
  }
  // a little card sign on a brass stand: a cream card in a burgundy book-cloth border with brass corner bolts, a gold
  // rule, a burgundy headline and a little line under; a brass medallion hangs under it with the sign's picture
  function signCard(a, b, w, h, deco) {
    return bake(w, h, (g) => {
      const pw = 16; for (const x of [w * 0.3, w * 0.7]) { rr(g, x - pw / 2, h * 0.5, pw, h * 0.5 - 6, 6); fs(g, GOLD, 4); g.fillStyle = GOLDL; g.fillRect(x - pw / 2 + 3, h * 0.6, 4, h * 0.34); }
      rr(g, w * 0.2, h - 18, w * 0.6, 14, 6); fs(g, GOLDD, 4);
      rr(g, 8, 8, w - 16, h * 0.6, 22); fs(g, BURG, 6);
      g.strokeStyle = BURGD; g.lineWidth = 3; for (let x = 30; x < w - 20; x += 14) { g.beginPath(); g.moveTo(x, 12); g.lineTo(x - 6, 20); g.moveTo(x, h * 0.6 + 4); g.lineTo(x - 6, h * 0.6 - 4); g.stroke(); }
      rr(g, 24, 24, w - 48, h * 0.6 - 32, 14); fs(g, CREAM, 5);
      rr(g, 34, 34, w - 68, h * 0.6 - 52, 10); g.strokeStyle = GOLD; g.lineWidth = 4; g.stroke();
      for (const [x, y] of [[16, 16], [w - 16, 16], [16, h * 0.6], [w - 16, h * 0.6]]) { circ(g, x, y, 9); fs(g, GOLDL, 3); g.beginPath(); g.moveTo(x - 5, y + 3); g.lineTo(x + 5, y - 3); g.strokeStyle = GOLDD; g.lineWidth = 3; g.stroke(); }
      words(g, a, w / 2, h * 0.24, w - 90, h * 0.14, BURGD);
      words(g, b, w / 2, h * 0.43, w - 100, h * 0.095, NAVY, 500);
      if (deco) deco(g, w, h);
    }, 1.2);
  }
  // the medallion under a sign: two brass links, a brass disc, a cream face with a little picture
  function medal(g, x, y, ic) {
    for (const d of [-1, 1]) { g.beginPath(); g.moveTo(x + d * 22, y - 54); g.lineTo(x + d * 18, y - 36); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 4; g.stroke(); }
    circ(g, x, y, 40); fs(g, GOLD, 5); circ(g, x, y, 31); fs(g, CREAM, 3);
    g.save(); g.translate(x, y); const lw = 3;
    if (ic === "book") { rr(g, -20, -16, 40, 30, 4); fs(g, BURG, lw); g.fillStyle = PAGE; g.fillRect(-16, 10, 34, 5); rr(g, -8, -9, 16, 10, 2); fs(g, GOLDL, 2); }
    if (ic === "clock") { circ(g, 0, 0, 20); fs(g, "#fbf1d8", lw); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -13); g.moveTo(0, 0); g.lineTo(9, 4); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); circ(g, 0, 0, 3); g.fillStyle = BURG; g.fill(); }
    if (ic === "domino") { rr(g, -12, -22, 24, 44, 5); fs(g, NAVY, lw); g.fillStyle = GOLD; g.fillRect(-9, -1.5, 18, 3); for (const [px, py] of [[-5, -15], [5, -7], [0, 11], [-5, 16], [5, 6]]) { circ(g, px, py, 2.6); g.fillStyle = CREAM; g.fill(); } }
    if (ic === "eraser") { g.rotate(-0.3); rr(g, -22, -11, 44, 22, 6); fs(g, "#ff9fb2", lw); g.fillStyle = "#5a78b8"; g.fillRect(-6, -11, 16, 22); rr(g, -22, -11, 44, 22, 6); g.strokeStyle = O; g.lineWidth = lw; g.stroke(); }
    if (ic === "pencil") { g.rotate(-0.75); rr(g, -18, -6, 30, 12, 2); fs(g, "#ffd45e", lw); g.beginPath(); g.moveTo(12, -6); g.lineTo(24, 0); g.lineTo(12, 6); g.closePath(); fs(g, "#f3d9b0", lw); circ(g, 21, 0, 2.4); g.fillStyle = O; g.fill(); rr(g, -24, -6, 7, 12, 2); fs(g, "#ff9fb2", lw); }
    if (ic === "ruler") { g.rotate(-0.6); rr(g, -24, -7, 48, 14, 2); fs(g, "#ffe08a", lw); g.beginPath(); for (let k = -18; k <= 18; k += 6) { g.moveTo(k, -7); g.lineTo(k, k % 12 ? -2 : 1); } g.strokeStyle = O; g.lineWidth = 2; g.stroke(); }
    if (ic === "stairs") { g.beginPath(); g.moveTo(-20, 18); for (let k = 0; k < 4; k++) { g.lineTo(-20 + k * 10, 18 - (k + 1) * 9); g.lineTo(-10 + k * 10, 18 - (k + 1) * 9); } g.lineTo(20, 18); g.closePath(); fs(g, WAL, lw); }
    if (ic === "cup") { g.translate(0, 14); g.scale(1.05, 1.05); houseCup(g); }
    if (ic === "moon") { g.beginPath(); g.arc(0, 0, 19, 0, Math.PI * 2); g.moveTo(16, -6); g.arc(8, -6, 16, 0, Math.PI * 2, true); g.fillStyle = "#e8b84a"; g.fill("evenodd"); A.star(g, 12, 10, 6, 2.6); g.fillStyle = NAVY; g.fill(); }
    g.restore();
  }
  // ---------- THE TOWERING BOOKSHELVES ----------
  // a panel of bookcase (600 x 1160, for 2700 world: about 5200 tall), four designs that line up side by side: a carved
  // cornice (dentils, gold rosettes), four shelves of books of every height and colour (some leaning, gaps, brass
  // bookends, a flat stack, a jar or a fern now and then), a carved plinth with a gold rosette
  const SH = { w: 600, h: 1160, rows: [330, 560, 790, 1020] };
  function shelfPanel(v) {
    return bake(SH.w, SH.h, (g) => {
      const W = SH.w;
      // the case: dark back, the uprights at its ends
      rr(g, 0, 70, W, SH.h - 70, 6); g.fillStyle = "#4a2e20"; g.fill();
      g.fillStyle = "rgba(255,190,110,.08)"; g.fillRect(0, 70, W, SH.h - 70);
      for (let r = 0; r < 4; r++) {   // a row of books on each shelf
        const base = SH.rows[r], top = (r ? SH.rows[r - 1] : 112) + 26, room = base - top - 12;
        seed = v * 31 + r * 7 + 3; let x = 34;
        g.fillStyle = "rgba(20,10,10,.25)"; g.fillRect(28, top, W - 56, room + 12);
        while (x < W - 60) {
          const q = rnd();
          if (q < 0.06 && x < W - 130) {   // a gap, with a book leaning across it
            const w = 34 + rnd() * 14, h = room * (0.72 + rnd() * 0.18);
            spine(g, x + 6, base, w, h, (v * 5 + r * 3 + (x | 0)) % 12, (v * 13 + r * 5 + x) | 0, { lean: 0.32 });
            x += w + 34; continue;
          }
          if (q < 0.11 && x < W - 150) {   // a little flat stack of books
            let bb = base; for (let k = 0; k < 3; k++) { const hh = 22 + rnd() * 12, ww = 96 - k * 8; flatBook(g, x + 52, bb, ww, hh, (k * 4 + r + v) % 12, (x + k * 9) | 0, { plain: true }); bb -= hh; }
            x += 112; continue;
          }
          if (q < 0.15 && x < W - 110) { bookend(g, x + 30, base, Math.min(room * 0.6, 90), r % 2 ? GOLD : "#d9a85a"); x += 56; continue; }
          if (q < 0.18 && x < W - 110 && r > 0) {   // a firefly jar or a little fern in a pot
            if (rnd() < 0.5) jarArt(g, x + 34, base, room * 0.62, [BURG, NAVY, GREEN][(r + v) % 3]);
            else { rr(g, x + 10, base - 52, 50, 52, 10); fs(g, TERRA, 4); for (const a of [-2.4, -1.9, -1.4, -0.9, -0.5]) { g.beginPath(); g.ellipse(x + 35 + Math.cos(a) * 30, base - 60 + Math.sin(a) * 30, 30, 9, a, 0, Math.PI * 2); fs(g, LEAF, 3); } }
            x += 72; continue;
          }
          const w = 28 + rnd() * 30, h = room * (0.62 + rnd() * 0.36);
          spine(g, x, base, w, h, Math.floor(rnd() * 12), (v * 97 + r * 41 + x) | 0, { label: rnd() < 0.15, plain: w < 32 });
          x += w + 1.5;
        }
        // the shelf board: a front lip, lighter edge
        rr(g, 0, base, W, 26, 4); fs(g, WAL, 6); g.fillStyle = WALL2; g.fillRect(4, base + 3, W - 8, 6);
      }
      // the uprights
      for (const x of [0, W - 30]) { rr(g, x, 70, 30, SH.h - 70, 6); fs(g, WALD, 6); g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(x + 6, 76, 6, SH.h - 82); }
      // the cornice: a moulding, a row of dentils, a frieze with gold rosettes, a crown
      rr(g, 0, 22, W, 34, 10); fs(g, WAL, 7);
      rr(g, 0, 56, W, 58, 4); fs(g, WALD, 7);
      for (let x = 12; x < W - 12; x += 30) { rr(g, x, 60, 16, 16, 3); g.fillStyle = WALL2; g.fill(); }
      for (let k = 0; k < 4; k++) { const x = 75 + k * 150; circ(g, x, 94, 13); fs(g, GOLD, 4); circ(g, x, 94, 5); g.fillStyle = GOLDD; g.fill(); }
      g.beginPath(); g.moveTo(80, 94); g.lineTo(520, 94); g.strokeStyle = "rgba(242,193,78,.6)"; g.lineWidth = 3; g.setLineDash([10, 14]); g.stroke(); g.setLineDash([]);
      // the plinth: a carved panel, a gold rosette, the skirting
      rr(g, 0, SH.rows[3] + 26, W, SH.h - SH.rows[3] - 26, 4); fs(g, WALD, 7);
      rr(g, 40, SH.rows[3] + 46, W - 80, SH.h - SH.rows[3] - 80, 10); fs(g, WAL, 5);
      circ(g, W / 2, SH.rows[3] + 26 + (SH.h - SH.rows[3] - 26) / 2, 16); fs(g, GOLD, 4);
      rr(g, 0, SH.h - 22, W, 22, 4); fs(g, WALK, 5);
    }, 1.0);
  }
  // the rolling library ladder (500 x 1400, for 2600 world): two oak stiles, rungs, its hook on a brass rail, wheels
  function ladder() {
    return bake(500, 1400, (g) => {
      rr(g, 10, 40, 480, 24, 12); fs(g, GOLD, 6); for (const x of [40, 460]) { circ(g, x, 52, 16); fs(g, GOLDL, 5); }
      const L = (y) => 130 + (y - 90) * 0.06, R = (y) => 370 + (y - 90) * 0.06;
      for (let y = 220; y < 1300; y += 120) { rr(g, L(y), y, R(y) - L(y), 24, 8); fs(g, HONEY, 5); g.fillStyle = "rgba(122,78,50,.25)"; g.fillRect(L(y) + 6, y + 15, R(y) - L(y) - 12, 6); }
      for (const f of [L, R]) {
        g.beginPath(); g.moveTo(f(90) - 20, 90); g.lineTo(f(1340) - 20, 1340); g.lineTo(f(1340) + 20, 1340); g.lineTo(f(90) + 20, 90); g.closePath(); fs(g, OAK, 7);
        g.beginPath(); g.moveTo(f(100) - 6, 100); g.lineTo(f(1330) - 6, 1330); g.strokeStyle = "rgba(255,255,255,.3)"; g.lineWidth = 6; g.stroke();
        g.beginPath(); g.moveTo(f(90), 92); g.quadraticCurveTo(f(90), 50, f(90) + 24, 52); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = GOLDD; g.lineWidth = 8; g.stroke();
        circ(g, f(1340), 1360, 30); fs(g, "#4a3a3a", 6); circ(g, f(1340), 1360, 10); fs(g, GOLD, 4);
      }
    }, 0.8);
  }
  // A BOOK ARCH over the aisle (1700 x 760, for 7550 world; Mr. Picky pass: a low basket-handle arch so it stays in view): two pillars of books lying flat, an arch of books standing
  // round it on end like the stones of a bridge, a golden keystone book, a candle and a fern on top
  // (redrawn in the Mr. Picky pass: lower, so its crown reads as you come and drive under it, and plainly made of books:
  // each one its own thickness and height, a dark gap and a page edge between neighbours, gold bands and titles on the
  // fat ones, a jagged top line like a real row of books rather than a smooth fan; the pillars are stacks of books lying
  // flat with their titles, a gold-tooled board across the top of each)
  const BA = { w: 1700, h: 760, cx: 850, cy: 520, rx: 452, ry: 278, thick: 188, cand: [150, 500], fern: [1550, 500] };
  function bookArch(v) {
    return bake(BA.w, BA.h, (g) => {
      seed = 11 + v;
      const tops = [];
      for (const px of [250, 1450]) {   // the pillars: books lying flat, a little uneven
        let b = BA.h - 4, k = 0;
        while (b > BA.cy + 40) { const hh = 48 + rnd() * 26, ww = 290 + rnd() * 30 - (k % 2) * 20; flatBook(g, px + (k % 2 ? 8 : -8) + (rnd() - 0.5) * 10, b, ww, hh, (k * 5 + (px > 800 ? 3 : 0) + v) % 12, k * 17 + px + v, { pages: px < 800 ? 1 : -1 }); b -= hh; k++; }
        rr(g, px - 170, b - 30, 340, 34, 8); fs(g, WALD, 6); g.strokeStyle = GOLD; g.lineWidth = 4; g.beginPath(); g.moveTo(px - 156, b - 14); g.lineTo(px + 156, b - 14); g.stroke();
        tops.push(b - 30);
      }
      BA.cand = [150, tops[0]]; BA.fern = [1550, tops[1]];
      // the arch: a low basket-handle arch of books standing on end round it, spines facing you, every one different
      const E = (t) => [BA.cx + Math.cos(t) * BA.rx, BA.cy - Math.sin(t) * BA.ry];
      const nrm = (t) => Math.atan2(Math.sin(t) / BA.ry, Math.cos(t) / BA.rx);   // the outward normal's angle (maths way up)
      const books = []; let t0 = Math.PI, k = 0;
      while (t0 > 0.001) {   // walk the inner edge, a book at a time (each 40-84 px thick along it)
        const wpx = 40 + rnd() * 44; let t1 = t0, len = 0;
        while (t1 > 0 && len < wpx) { const p0 = E(t1); t1 -= 0.004; const p1 = E(t1); len += Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); }
        t1 = Math.max(0, t1);
        books.push({ t: (t0 + t1) / 2, w: len, ci: (k * 7 + v * 3 + ((rnd() * 4) | 0)) % 12, tall: BA.thick + (rnd() - 0.4) * 56, k });
        t0 = t1; k++;
      }
      const mid = books.reduce((m, b, n) => (Math.abs(b.t - Math.PI / 2) < Math.abs(books[m].t - Math.PI / 2) ? n : m), 0);
      // the dark behind them (the gaps between the books show it)
      g.beginPath(); g.ellipse(BA.cx, BA.cy, BA.rx + BA.thick - 30, BA.ry + BA.thick - 30, 0, Math.PI, 0); g.ellipse(BA.cx, BA.cy, BA.rx + 6, BA.ry + 6, 0, 0, Math.PI, true); g.closePath(); g.fillStyle = "#3a2420"; g.fill();
      books.forEach((b, n) => {
        if (n === mid) return;
        const [bx, by] = E(b.t), w = b.w - 4;
        spine(g, bx - w / 2, by, w, b.tall, b.ci, b.k * 29 + v * 5 + 3, { lean: Math.PI / 2 - nrm(b.t), plain: w < 54, label: n % 5 === 2 });
      });
      // the keystone: a fat golden book, taller than the rest, with its title
      const kb = books[mid], kw = 128, [kbx, kby] = E(kb.t);
      spine(g, kbx - kw / 2, kby, kw, BA.thick + 40, 3, 77, { title: v ? "Fairy Tales" : "Wonders", lean: Math.PI / 2 - nrm(kb.t) });
      // a candle in a brass holder on the left pillar (its flame live), a little fern on the right one
      const [cx0, cy0] = BA.cand; rr(g, cx0 - 26, cy0 - 110, 52, 110, 8); fs(g, CREAM, 5); ell(g, cx0, cy0 - 4, 60, 14); fs(g, GOLD, 5);
      g.beginPath(); g.moveTo(cx0, cy0 - 110); g.lineTo(cx0, cy0 - 126); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      const [fx, fy] = BA.fern; rr(g, fx - 44, fy - 64, 88, 64, 14); fs(g, TERRA, 5); for (const a of [-2.6, -2.0, -1.5, -1.0, -0.5]) { g.beginPath(); g.ellipse(fx + Math.cos(a) * 50, fy - 76 + Math.sin(a) * 46, 48, 14, a, 0, Math.PI * 2); fs(g, LEAF, 4); }
      // the gold chain down from the keystone for the firefly lantern
      g.beginPath(); g.moveTo(BA.cx, BA.cy - BA.ry + 8); g.lineTo(BA.cx, BA.cy - BA.ry + 60); g.strokeStyle = GOLDD; g.lineWidth = 6; g.setLineDash([10, 6]); g.stroke(); g.setLineDash([]);
    }, 0.72);
  }
  // THE BOOKWORM: a book standing up with a round hole in its spine (the caterpillar peeks out live)
  function wormBook() {   // the bookworm's book (360 x 560): a solid green cloth cover, the spine and page edges, a title
    // plate with a little apple, the round hole the worm bit through (scalloped bite marks) and crumbs at its foot
    return bake(360, 560, (g) => {
      shadow(g, 180, 552, 150, 9);
      rr(g, 262, 30, 52, 516, 10); fs(g, PAGE, 6); g.strokeStyle = "#d8c49a"; g.lineWidth = 4; for (let y = 60; y < 530; y += 26) { g.beginPath(); g.moveTo(270, y); g.lineTo(306, y); g.stroke(); }
      rr(g, 44, 20, 238, 530, 18); fs(g, GREEN, 7);
      g.fillStyle = GREEND; g.fillRect(48, 24, 40, 522); g.fillStyle = GREENL; g.fillRect(96, 30, 12, 510);
      g.beginPath(); g.moveTo(88, 24); g.lineTo(88, 546); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      rr(g, 44, 20, 238, 530, 18); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      rr(g, 108, 44, 158, 494, 10); g.strokeStyle = GOLD; g.lineWidth = 5; g.stroke();
      // the title plate
      rr(g, 116, 318, 142, 120, 14); fs(g, CREAM, 6); rr(g, 126, 328, 122, 100, 10); g.strokeStyle = GOLDD; g.lineWidth = 4; g.stroke();
      words(g, "Apples", 187, 404, 104, 30, GREEND, 700);
      circ(g, 187, 362, 18); fs(g, "#d9574a", 4); g.beginPath(); g.moveTo(187, 345); g.lineTo(190, 334); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); leafAt(g, 190, 338, 18, -0.3, "#6e9a52", "#4f7a45");
      // the bitten hole
      g.beginPath(); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, a2 = (k + 1) / 12 * Math.PI * 2, am = (a + a2) / 2; const p = (q, f) => [180 + Math.cos(q) * 52 * f, 200 + Math.sin(q) * 52 * f]; const p0 = p(a, 1), pm = p(am, 0.86), p1 = p(a2, 1); if (!k) g.moveTo(p0[0], p0[1]); g.quadraticCurveTo(pm[0], pm[1], p1[0], p1[1]); } g.closePath(); fs(g, PAGED, 6);
      circ(g, 180, 200, 44); fs(g, "#3a2420", 5);
      // crumbs at its foot
      for (const [x, y, r] of [[150, 540, 7], [170, 544, 5], [212, 541, 8], [236, 545, 5], [128, 545, 4]]) { circ(g, x, y, r); fs(g, PAGED, 3); }
    }, 1.1);
  }
  function wormArt() {   // a little green caterpillar in round glasses and a tiny cap (no other bugs: caterpillars are friends)
    return bake(200, 260, (g) => {
      for (let k = 3; k >= 0; k--) { circ(g, 100 + Math.sin(k * 0.9) * 10, 230 - k * 40, 36 - k * 2); fs(g, k % 2 ? "#8fd06a" : "#a6dc7a", 6); }
      const hx = 100, hy = 70; circ(g, hx, hy, 46); fs(g, "#b6e48a", 6);
      for (const d of [-1, 1]) { circ(g, hx + d * 20, hy - 4, 16); g.fillStyle = "rgba(255,255,255,.7)"; g.fill(); g.strokeStyle = GOLDD; g.lineWidth = 5; g.stroke(); circ(g, hx + d * 20, hy - 2, 6); g.fillStyle = O; g.fill(); }
      g.beginPath(); g.moveTo(hx - 4, hy - 4); g.lineTo(hx + 4, hy - 4); g.strokeStyle = GOLDD; g.lineWidth = 4; g.stroke();
      g.beginPath(); g.arc(hx, hy + 18, 10, 0.2, Math.PI - 0.2); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      ell(g, hx - 30, hy + 16, 8, 5); g.fillStyle = "#ffb0c0"; g.fill(); ell(g, hx + 30, hy + 16, 8, 5); g.fill();
      g.beginPath(); g.moveTo(hx - 40, hy - 30); g.quadraticCurveTo(hx, hy - 70, hx + 40, hy - 30); g.closePath(); fs(g, BURG, 5); circ(g, hx, hy - 52, 7); fs(g, GOLD, 3);
      for (const d of [-1, 1]) { g.beginPath(); g.moveTo(hx + d * 14, hy - 40); g.quadraticCurveTo(hx + d * 26, hy - 66, hx + d * 34, hy - 62); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); circ(g, hx + d * 34, hy - 62, 6); fs(g, GOLDL, 3); }
    }, 1.4);
  }

  // ---------- THE READING ROOM AND THE NOOK ----------
  // a long reading table (1000 x 560, for 4200 world): a walnut top with a carved apron, turned legs, two green
  // banker's lamps (their glow live), open books, a book stack, an inkpot
  const TB = { w: 1000, h: 560, lamps: [[230, 196], [760, 196]] };
  function bankerLamp(g, x, base, s) {   // a small banker's lamp standing at (x, base), s = its width
    ell(g, x, base - s * 0.05, s * 0.36, s * 0.08); fs(g, GOLD, Math.max(2, s * 0.025));
    rr(g, x - s * 0.04, base - s * 0.6, s * 0.08, s * 0.56, s * 0.03); fs(g, GOLD, Math.max(2, s * 0.02));
    g.beginPath(); g.moveTo(x - s * 0.5, base - s * 0.58); g.quadraticCurveTo(x - s * 0.46, base - s * 0.86, x, base - s * 0.88); g.quadraticCurveTo(x + s * 0.46, base - s * 0.86, x + s * 0.5, base - s * 0.58); g.closePath(); fs(g, GREEN, Math.max(2, s * 0.03));
    g.beginPath(); g.moveTo(x - s * 0.36, base - s * 0.76); g.quadraticCurveTo(x, base - s * 0.86, x + s * 0.36, base - s * 0.76); g.strokeStyle = GREENL; g.lineWidth = Math.max(2, s * 0.04); g.stroke();
    rr(g, x - s * 0.52, base - s * 0.62, s * 1.04, s * 0.06, s * 0.03); fs(g, GOLD, Math.max(2, s * 0.02));
    g.beginPath(); g.moveTo(x + s * 0.3, base - s * 0.56); g.lineTo(x + s * 0.3, base - s * 0.4); g.strokeStyle = GOLDD; g.lineWidth = Math.max(1.5, s * 0.015); g.stroke(); circ(g, x + s * 0.3, base - s * 0.38, s * 0.025); fs(g, GOLD, Math.max(1, s * 0.012));
  }
  function readingTable() {
    return bake(TB.w, TB.h, (g) => {
      shadow(g, 500, 552, 470, 10);
      for (const x of [90, 910]) { g.beginPath(); g.moveTo(x - 26, 300); g.lineTo(x + 26, 300); g.lineTo(x + 18, 360); g.quadraticCurveTo(x + 34, 400, x + 16, 440); g.lineTo(x + 22, 548); g.lineTo(x - 22, 548); g.lineTo(x - 16, 440); g.quadraticCurveTo(x - 34, 400, x - 18, 360); g.closePath(); fs(g, WALD, 6); ell(g, x, 400, 30, 12); g.fillStyle = "rgba(255,255,255,.2)"; g.fill(); }
      rr(g, 40, 282, 920, 60, 10); fs(g, WAL, 7);
      g.save(); rr(g, 40, 282, 920, 60, 10); g.clip(); for (let x = 70; x < 960; x += 90) { rr(g, x, 296, 60, 32, 8); g.strokeStyle = "rgba(60,30,15,.45)"; g.lineWidth = 4; g.stroke(); } g.restore();
      rr(g, 16, 250, 968, 36, 12); fs(g, WALL2, 7); g.fillStyle = "rgba(255,255,255,.25)"; g.fillRect(30, 256, 940, 7);
      // on top: the lamps, an open book with a ribbon, a stack, an inkpot
      for (const [x] of TB.lamps) bankerLamp(g, x, 252, 210);
      g.beginPath(); g.moveTo(400, 250); g.quadraticCurveTo(450, 214, 500, 236); g.quadraticCurveTo(550, 214, 600, 250); g.closePath(); fs(g, PAGE, 5);
      g.beginPath(); g.moveTo(500, 236); g.lineTo(500, 250); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); g.beginPath(); g.moveTo(500, 246); g.quadraticCurveTo(504, 270, 494, 290); g.strokeStyle = BURG; g.lineWidth = 7; g.stroke();
      for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(420, 240 - k * 5 + 8); g.lineTo(480, 234 - k * 5 + 8); g.moveTo(520, 234 - k * 5 + 8); g.lineTo(580, 240 - k * 5 + 8); g.strokeStyle = "rgba(122,78,50,.35)"; g.lineWidth = 3; g.stroke(); }
      let b = 252; for (let k = 0; k < 3; k++) { const hh = 26; flatBook(g, 900 - k * 6, b, 130 - k * 12, hh, [0, 7, 3][k], 40 + k, { plain: true }); b -= hh; }
      rr(g, 640, 216, 46, 36, 10); fs(g, NAVY, 5); rr(g, 650, 204, 26, 14, 4); fs(g, GOLD, 4);
      g.beginPath(); g.moveTo(668, 210); g.quadraticCurveTo(690, 160, 718, 130); g.quadraticCurveTo(700, 170, 672, 212); g.closePath(); fs(g, CREAM, 4);
    }, 1);
  }
  // a floor lamp (320 x 900, for 1400 world): a weighted round base, a thick turned brass pole (knops and collars), an
  // amber shade with a painted band of little leaves and a bobbled fringe, a finial on top (its glow live)
  function floorLamp() {
    return bake(320, 900, (g) => {
      shadow(g, 160, 892, 120, 8);
      ell(g, 160, 878, 104, 22); fs(g, GOLDD, 7); ell(g, 160, 866, 96, 20); fs(g, GOLD, 6); ell(g, 160, 860, 60, 11); fs(g, GOLDL, 4);
      g.beginPath(); g.moveTo(136, 858); g.quadraticCurveTo(160, 800, 184, 858); g.closePath(); fs(g, GOLD, 5);
      rr(g, 146, 236, 28, 600, 10); fs(g, GOLD, 6); g.fillStyle = GOLDL; g.fillRect(151, 244, 7, 584); g.fillStyle = GOLDD; g.fillRect(164, 244, 6, 584);
      for (const [y, rx, ry] of [[300, 24, 12], [470, 30, 20], [640, 26, 14], [790, 30, 18]]) { ell(g, 160, y, rx, ry); fs(g, GOLD, 5); ell(g, 154, y - ry * 0.3, rx * 0.5, ry * 0.35); g.fillStyle = GOLDL; g.fill(); }
      const shade = () => { g.beginPath(); g.moveTo(58, 222); g.quadraticCurveTo(160, 236, 262, 222); g.lineTo(214, 62); g.quadraticCurveTo(160, 54, 106, 62); g.closePath(); };
      shade(); g.fillStyle = AMBER; g.fill();
      g.save(); shade(); g.clip();
      g.fillStyle = "#ffd18a"; g.beginPath(); g.moveTo(106, 50); g.lineTo(140, 50); g.lineTo(120, 240); g.lineTo(60, 240); g.closePath(); g.fill();
      g.fillStyle = "#e9a24a"; g.beginPath(); g.moveTo(196, 50); g.lineTo(230, 50); g.lineTo(270, 240); g.lineTo(220, 240); g.closePath(); g.fill();
      g.fillStyle = BURG; g.beginPath(); g.moveTo(60, 168); g.quadraticCurveTo(160, 180, 260, 168); g.lineTo(264, 198); g.quadraticCurveTo(160, 210, 56, 198); g.closePath(); g.fill();
      for (let k = 0; k < 8; k++) { const x = 76 + k * 24, y = 184 + Math.sin(k / 7 * Math.PI) * 6; g.beginPath(); g.ellipse(x, y, 9, 4, k % 2 ? 0.6 : -0.6, 0, Math.PI * 2); g.fillStyle = k % 2 ? GOLDL : "#9fd473"; g.fill(); }
      g.restore();
      shade(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      rr(g, 100, 52, 120, 16, 8); fs(g, GOLD, 5);
      // the bobbled fringe
      for (let k = 0; k < 14; k++) { const x = 66 + k * 14.2, y = 224 + Math.sin((x - 58) / 204 * Math.PI) * 9; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 22); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); g.strokeStyle = GOLDD; g.lineWidth = 3.5; g.stroke(); circ(g, x, y + 26, 6); fs(g, GOLDL, 3); }
      g.beginPath(); g.moveTo(58, 222); g.quadraticCurveTo(160, 236, 262, 222); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 6; g.stroke();
      rr(g, 154, 24, 12, 30, 5); fs(g, GOLDD, 4); circ(g, 160, 22, 13); fs(g, GOLD, 4);
    }, 1.2);
  }
  // a firefly jar on two little books (220 x 360, for 560 world): three lid colours
  function jar(v) {
    return bake(220, 360, (g) => {
      shadow(g, 110, 354, 90, 6);
      flatBook(g, 110, 352, 190, 34, [2, 0, 1][v], 3 + v, { plain: true }); flatBook(g, 104, 318, 160, 28, [3, 4, 10][v], 9 + v, { plain: true });
      jarArt(g, 110, 290, 250, [BURG, NAVY, GREEN][v]);
    }, 1.6);
  }
  // THE BANKER'S LAMP (700 x 900, for 3000 world): a green glass shade with a gold rim and its pull chain on a brass
  // stand, on two big books, on a round walnut side table with turned legs (the lamp's glow and its pool of light live)
  const BK = { w: 700, h: 900, shade: [350, 260] };
  function banker() {
    return bake(BK.w, BK.h, (g) => {
      shadow(g, 350, 890, 280, 12);
      for (const [x0, x1] of [[200, 160], [500, 540], [350, 350]]) { g.beginPath(); g.moveTo(350 + (x0 - 350) * 0.2 - 12, 640); g.lineTo(x1 - 14, 886); g.lineTo(x1 + 14, 886); g.lineTo(350 + (x0 - 350) * 0.2 + 12, 640); g.closePath(); fs(g, WALD, 6); }
      rr(g, 320, 560, 60, 110, 20); fs(g, WAL, 6); ell(g, 350, 620, 44, 18); fs(g, WALL2, 5);
      ell(g, 350, 556, 290, 44); fs(g, WAL, 7); ell(g, 350, 546, 290, 40); fs(g, WALL2, 7); g.beginPath(); g.ellipse(350, 546, 240, 26, 0, Math.PI * 1.1, Math.PI * 1.9); g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 6; g.stroke();
      flatBook(g, 340, 548, 360, 50, 0, 61, { title: "Night Stories" }); flatBook(g, 356, 498, 300, 44, 1, 62, { title: "Lamplight" });
      // the lamp
      ell(g, 350, 446, 120, 26); fs(g, GOLDD, 7); ell(g, 350, 436, 100, 20); fs(g, GOLD, 6);
      rr(g, 338, 300, 24, 140, 10); fs(g, GOLD, 5); ell(g, 350, 360, 26, 12); fs(g, GOLDL, 4);
      g.beginPath(); g.moveTo(350, 312); g.quadraticCurveTo(300, 300, 290, 262); g.strokeStyle = O; g.lineWidth = 18; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 10; g.stroke();
      g.beginPath(); g.moveTo(130, 290); g.quadraticCurveTo(140, 140, 350, 128); g.quadraticCurveTo(560, 140, 570, 290); g.closePath(); fs(g, GREEN, 9);
      g.save(); g.beginPath(); g.moveTo(130, 290); g.quadraticCurveTo(140, 140, 350, 128); g.quadraticCurveTo(560, 140, 570, 290); g.closePath(); g.clip();
      g.fillStyle = GREENL; g.beginPath(); g.ellipse(300, 170, 150, 30, -0.08, 0, Math.PI * 2); g.fill();
      g.fillStyle = GREEND; g.fillRect(470, 120, 120, 180);
      g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.ellipse(240, 200, 70, 14, -0.3, 0, Math.PI * 2); g.fill();
      g.restore();
      rr(g, 120, 280, 460, 22, 11); fs(g, GOLD, 7);
      circ(g, 350, 124, 14); fs(g, GOLD, 5);
      g.beginPath(); g.moveTo(470, 300); g.lineTo(470, 380); g.strokeStyle = GOLDD; g.lineWidth = 5; g.setLineDash([8, 5]); g.stroke(); g.setLineDash([]); circ(g, 470, 388, 10); fs(g, GOLDL, 4);
    }, 1.0);
  }
  // THE WINGBACK CHAIR (900 x 900, for 3600 world): navy velvet with buttoned tufting, rolled arms, a burgundy cushion
  // with gold tassels, a mustard knitted blanket over one arm (cable-knit bumps), an open book left on the seat
  function chair() {
    return bake(900, 900, (g) => {
      shadow(g, 450, 890, 400, 12);
      for (const x of [170, 730]) { g.beginPath(); g.moveTo(x - 24, 790); g.lineTo(x + 24, 790); g.lineTo(x + 14, 886); g.lineTo(x - 14, 886); g.closePath(); fs(g, WALD, 6); }
      // the back and its wings
      const back = () => { g.beginPath(); g.moveTo(170, 560); g.lineTo(150, 200); g.quadraticCurveTo(150, 70, 290, 60); g.quadraticCurveTo(450, 20, 610, 60); g.quadraticCurveTo(750, 70, 750, 200); g.lineTo(730, 560); g.closePath(); };
      back(); g.fillStyle = INDIGO; g.fill();
      g.save(); back(); g.clip();
      for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) { const x = 230 + c * 88 + (r % 2) * 44, y = 130 + r * 86; g.beginPath(); g.moveTo(x, y - 40); g.lineTo(x + 44, y); g.lineTo(x, y + 40); g.lineTo(x - 44, y); g.closePath(); g.strokeStyle = "rgba(20,30,70,.35)"; g.lineWidth = 4; g.stroke(); circ(g, x, y, 7); g.fillStyle = GOLD; g.fill(); }
      g.fillStyle = "rgba(255,255,255,.1)"; g.fillRect(150, 40, 90, 520); g.fillStyle = "rgba(10,20,50,.22)"; g.fillRect(660, 40, 100, 520);
      g.restore(); back(); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
      for (const d of [-1, 1]) { g.beginPath(); g.moveTo(450 + d * 300, 200); g.quadraticCurveTo(450 + d * 380, 210, 450 + d * 380, 320); g.lineTo(450 + d * 340, 560); g.lineTo(450 + d * 280, 560); g.closePath(); fs(g, NAVY, 8); }
      // the seat and the rolled arms
      rr(g, 160, 520, 580, 120, 40); fs(g, INDIGO, 8); g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(200, 530, 500, 18);
      rr(g, 140, 620, 620, 170, 30); fs(g, NAVY, 8);
      for (const d of [-1, 1]) { rr(g, 450 + d * 330 - 70, 430, 140, 360, 60); fs(g, INDIGO, 8); circ(g, 450 + d * 330, 470, 56); fs(g, NAVY, 7); circ(g, 450 + d * 330, 470, 24); g.strokeStyle = "rgba(20,30,70,.4)"; g.lineWidth = 5; g.stroke(); }
      rr(g, 160, 776, 580, 30, 12); fs(g, GOLD, 6);
      // the cushion, its tassels
      g.beginPath(); g.moveTo(330, 540); g.quadraticCurveTo(450, 470, 570, 540); g.quadraticCurveTo(590, 420, 570, 300); g.quadraticCurveTo(450, 340, 330, 300); g.quadraticCurveTo(310, 420, 330, 540); g.closePath(); fs(g, BURG, 7);
      for (const [x, y] of [[330, 300], [570, 300], [330, 540], [570, 540]]) { circ(g, x, y, 12); fs(g, GOLD, 4); g.beginPath(); g.moveTo(x, y + 10); g.lineTo(x + (x < 450 ? -14 : 14), y + 40); g.strokeStyle = GOLDD; g.lineWidth = 8; g.stroke(); }
      circ(g, 450, 420, 16); fs(g, GOLD, 4);
      // the blanket over the right arm: mustard cable knit (rows of bumps)
      g.beginPath(); g.moveTo(690, 390); g.quadraticCurveTo(790, 370, 830, 420); g.lineTo(820, 760); g.quadraticCurveTo(780, 790, 720, 770); g.lineTo(700, 520); g.closePath(); fs(g, MUST, 7);
      g.save(); g.clip(); for (let y = 400; y < 790; y += 34) for (let x = 690; x < 840; x += 34) { circ(g, x + (y / 34 % 2) * 17, y, 12); g.strokeStyle = "rgba(150,100,20,.45)"; g.lineWidth = 4; g.stroke(); } g.restore();
      for (let x = 724; x < 820; x += 18) { g.beginPath(); g.moveTo(x, 770); g.lineTo(x - 2, 800); g.strokeStyle = MUST; g.lineWidth = 7; g.stroke(); }
      // an open book left on the seat
      g.beginPath(); g.moveTo(250, 640); g.quadraticCurveTo(300, 600, 350, 622); g.quadraticCurveTo(400, 600, 450, 640); g.closePath(); fs(g, PAGE, 5); g.beginPath(); g.moveTo(350, 622); g.lineTo(350, 640); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
    }, 0.9);
  }
  // THE TEA TABLE (900 x 640, for 3000 world): a round walnut table, its cream cloth with a scalloped lace edge, a plate
  // of cookies (choc chip, jam thumbprints), a little cake stand of macarons; Spot of Tea's own china sits on it live
  const TT = { w: 900, h: 640, top: 300, items: [["kettle", 250, 300, 230], ["dragon", 660, 300, 220], ["cup", 410, 300, 120], ["cup", 520, 300, 120]] };
  function cookie(g, x, y, r, kind) {
    circ(g, x, y, r); fs(g, kind === 1 ? "#e9b77a" : "#dba467", Math.max(2, r * 0.12));
    if (kind === 1) { circ(g, x, y, r * 0.38); fs(g, "#d8434f", Math.max(1.5, r * 0.08)); circ(g, x - r * 0.12, y - r * 0.12, r * 0.1); g.fillStyle = "rgba(255,255,255,.6)"; g.fill(); }
    else for (const [dx, dy] of [[-0.4, -0.2], [0.3, -0.35], [0.1, 0.3], [-0.2, 0.45], [0.5, 0.15]]) { circ(g, x + dx * r, y + dy * r, r * 0.13); g.fillStyle = "#5e3a22"; g.fill(); }
  }
  function teaTable() {
    return bake(TT.w, TT.h, (g) => {
      shadow(g, 450, 632, 330, 10);
      g.beginPath(); g.moveTo(420, 400); g.lineTo(480, 400); g.lineTo(470, 520); g.quadraticCurveTo(520, 560, 500, 590); g.lineTo(400, 590); g.quadraticCurveTo(380, 560, 430, 520); g.closePath(); fs(g, WALD, 6);
      for (const d of [-1, 1]) { g.beginPath(); g.moveTo(450, 590); g.quadraticCurveTo(450 + d * 120, 600, 450 + d * 180, 628); g.strokeStyle = O; g.lineWidth = 26; g.stroke(); g.strokeStyle = WAL; g.lineWidth = 16; g.stroke(); }
      // the cloth: draped, with a scalloped lace hem (little holes along it)
      g.beginPath(); g.moveTo(90, TT.top); g.lineTo(810, TT.top); g.lineTo(840, 440);
      for (let k = 0; k < 14; k++) { const x0 = 840 - k * 54.3; g.quadraticCurveTo(x0 - 27, 470, x0 - 54.3, 440); }
      g.closePath(); fs(g, CREAM, 7);
      for (let k = 0; k < 14; k++) { circ(g, 840 - k * 54.3 - 27, 446, 7); g.fillStyle = "rgba(122,78,50,.35)"; g.fill(); }
      g.beginPath(); g.moveTo(110, TT.top + 40); g.quadraticCurveTo(450, TT.top + 64, 790, TT.top + 40); g.strokeStyle = "rgba(200,160,120,.4)"; g.lineWidth = 5; g.stroke();
      ell(g, 450, TT.top, 380, 40); fs(g, CREAM, 7);
      // a plate of cookies
      ell(g, 330, TT.top - 2, 90, 20); fs(g, "#fffdf8", 5); ell(g, 330, TT.top - 6, 66, 12); g.strokeStyle = GOLD; g.lineWidth = 4; g.stroke();
      cookie(g, 298, TT.top - 18, 26, 0); cookie(g, 356, TT.top - 18, 26, 1); cookie(g, 326, TT.top - 40, 26, 0);
      // a little stand of macarons
      rr(g, 585, TT.top - 70, 14, 70, 6); fs(g, GOLD, 4); ell(g, 592, TT.top - 4, 44, 9); fs(g, GOLD, 4); ell(g, 592, TT.top - 70, 70, 12); fs(g, "#fffdf8", 5);
      for (const [x, c] of [[556, ROSE], [592, "#a6dc7a"], [628, "#ffd86a"]]) { rr(g, x - 17, TT.top - 104, 34, 30, 14); fs(g, c, 4); g.fillStyle = CREAM; g.fillRect(x - 15, TT.top - 92, 30, 6); }
      circ(g, 592, TT.top - 124, 16); fs(g, "#c7a6f0", 4);
    }, 1.1);
  }
  // a tufted footstool (400 x 260, for 1300 world)
  function footstool() {
    return bake(400, 260, (g) => {
      shadow(g, 200, 252, 170, 8);
      for (const x of [70, 330]) { circ(g, x, 222, 26); fs(g, WAL, 5); }
      rr(g, 30, 60, 340, 160, 50); fs(g, BURG, 7);
      g.save(); rr(g, 30, 60, 340, 160, 50); g.clip(); for (const [x, y] of [[110, 110], [200, 110], [290, 110], [155, 160], [245, 160]]) { circ(g, x, y, 8); g.fillStyle = GOLD; g.fill(); g.beginPath(); g.moveTo(x - 40, y - 26); g.lineTo(x, y); g.lineTo(x + 40, y - 26); g.strokeStyle = "rgba(80,20,30,.35)"; g.lineWidth = 4; g.stroke(); }
      g.fillStyle = "rgba(255,255,255,.14)"; g.fillRect(30, 70, 340, 20); g.restore();
      rr(g, 24, 196, 352, 22, 10); fs(g, GOLD, 5);
    }, 1.5);
  }
  // ---------- the reading room's floor (Mr. Picky pass: a fuller midground) ----------
  // a pile of books left on the floor (600 x 560, for 1100 world): four or five lying flat, a little askew, and on top
  // v 0 a teacup on its saucer, v 1 a pair of round spectacles folded on an open book, v 2 a book left open face down
  function floorPile(v) {
    return bake(600, 560, (g) => {
      shadow(g, 300, 552, 270, 10);
      seed = 300 + v * 17; let b = 550, k = 0;
      const n = 4 + (v % 2);
      while (k < n) { const hh = 44 + rnd() * 26, ww = 470 - k * 34 - rnd() * 40, ox = (rnd() - 0.5) * 50; flatBook(g, 300 + ox, b, ww, hh, (k * 5 + v * 4 + 2) % 12, k * 19 + v * 11 + 5); b -= hh; k++; }
      if (v === 0) {   // a teacup on its saucer, a curl of tea showing
        ell(g, 300, b - 6, 110, 18); fs(g, CREAM, 5); ell(g, 300, b - 10, 70, 9); g.strokeStyle = GOLD; g.lineWidth = 4; g.stroke();
        g.beginPath(); g.arc(388, b - 66, 30, -1.2, 1.3); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 8; g.stroke();
        g.beginPath(); g.moveTo(216, b - 110); g.lineTo(384, b - 110); g.lineTo(372, b - 50); g.quadraticCurveTo(300, b + 6, 228, b - 50); g.closePath(); fs(g, CREAM, 6);
        ell(g, 300, b - 110, 84, 12); g.fillStyle = "#a8643a"; g.fill(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
        g.beginPath(); g.moveTo(222, b - 96); g.lineTo(378, b - 96); g.strokeStyle = GOLD; g.lineWidth = 5; g.stroke();
        circ(g, 300, b - 66, 16); fs(g, ROSE, 4); circ(g, 300, b - 66, 6); g.fillStyle = BURG; g.fill();
      } else if (v === 1) {   // an open book, a pair of round spectacles folded on it
        g.beginPath(); g.moveTo(170, b); g.quadraticCurveTo(230, b - 40, 300, b - 18); g.quadraticCurveTo(370, b - 40, 430, b); g.closePath(); fs(g, PAGE, 5);
        g.beginPath(); g.moveTo(300, b - 18); g.lineTo(300, b); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
        for (let q = 0; q < 3; q++) { g.beginPath(); g.moveTo(196, b - 10 - q * 7); g.lineTo(280, b - 20 - q * 7); g.moveTo(320, b - 20 - q * 7); g.lineTo(404, b - 10 - q * 7); g.strokeStyle = "rgba(122,78,50,.35)"; g.lineWidth = 3; g.stroke(); }
        for (const x of [260, 340]) { ell(g, x, b - 40, 34, 26); g.fillStyle = "rgba(200,230,245,.6)"; g.fill(); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 5; g.stroke(); ell(g, x - 10, b - 48, 8, 5, -0.5); g.fillStyle = "rgba(255,255,255,.8)"; g.fill(); }
        g.beginPath(); g.moveTo(286, b - 46); g.quadraticCurveTo(300, b - 58, 314, b - 46); g.strokeStyle = GOLDD; g.lineWidth = 6; g.stroke();
        g.beginPath(); g.moveTo(226, b - 38); g.lineTo(186, b - 30); g.moveTo(374, b - 38); g.lineTo(414, b - 30); g.strokeStyle = GOLDD; g.lineWidth = 6; g.stroke();
      } else {   // a book left open face down, a ribbon hanging out of it
        g.beginPath(); g.moveTo(170, b); g.lineTo(300, b - 120); g.lineTo(430, b); g.closePath(); fs(g, BURG, 6);
        g.beginPath(); g.moveTo(186, b - 4); g.lineTo(300, b - 108); g.lineTo(414, b - 4); g.strokeStyle = PAGE; g.lineWidth = 8; g.stroke();
        g.beginPath(); g.moveTo(300, b - 120); g.lineTo(300, b - 132); g.strokeStyle = O; g.lineWidth = 14; g.stroke();
        for (const x of [236, 364]) { g.beginPath(); g.moveTo(x, b - 56 + (x > 300 ? -2 : 2)); g.lineTo(x + (x > 300 ? 30 : -30), b - 30); g.strokeStyle = GOLD; g.lineWidth = 5; g.stroke(); }
        words(g, "Tales", 238, b - 38, 70, 22, GOLDL);
        g.beginPath(); g.moveTo(330, b - 2); g.quadraticCurveTo(350, b + 10, 340, b + 4); g.strokeStyle = TEAL; g.lineWidth = 9; g.stroke();
      }
    }, 1.1);
  }
  // a big round floor cushion (760 x 440, for 1700 world): tufted velvet with gold buttons, piping and corner tassels, an
  // open book left on it and a little mug of cocoa
  function cushion(v) {
    return bake(760, 440, (g) => {
      shadow(g, 380, 430, 340, 12);
      const [c, cd] = v ? [MUST, "#b98528"] : [BURG, BURGD];
      const body = () => { g.beginPath(); g.moveTo(60, 300); g.quadraticCurveTo(40, 180, 160, 160); g.quadraticCurveTo(380, 120, 600, 160); g.quadraticCurveTo(720, 180, 700, 300); g.quadraticCurveTo(720, 400, 600, 410); g.quadraticCurveTo(380, 440, 160, 410); g.quadraticCurveTo(40, 400, 60, 300); g.closePath(); };
      body(); g.fillStyle = c; g.fill();
      g.save(); body(); g.clip();
      g.fillStyle = cd; g.fillRect(40, 330, 700, 120);
      g.fillStyle = "rgba(255,255,255,.14)"; g.beginPath(); g.ellipse(330, 200, 240, 36, -0.04, 0, Math.PI * 2); g.fill();
      for (const [x, y] of [[220, 250], [380, 236], [540, 250], [300, 320], [460, 320]]) { for (const a of [0.5, 2.6, 3.7, 5.8]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 60, y + Math.sin(a) * 26); g.strokeStyle = "rgba(60,20,20,.25)"; g.lineWidth = 5; g.stroke(); } circ(g, x, y, 10); fs(g, GOLD, 3); }
      g.restore();
      body(); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      g.beginPath(); g.moveTo(64, 304); g.quadraticCurveTo(380, 352, 696, 304); g.strokeStyle = GOLD; g.lineWidth = 6; g.stroke();
      for (const x of [74, 686]) { circ(g, x, 304, 14); fs(g, GOLD, 4); g.beginPath(); g.moveTo(x, 316); g.lineTo(x + (x < 380 ? -10 : 10), 372); g.strokeStyle = GOLDD; g.lineWidth = 10; g.stroke(); }
      // the open book on it
      g.beginPath(); g.moveTo(210, 196); g.quadraticCurveTo(280, 150, 360, 178); g.quadraticCurveTo(440, 150, 510, 196); g.lineTo(500, 214); g.quadraticCurveTo(430, 180, 360, 200); g.quadraticCurveTo(290, 180, 220, 214); g.closePath(); fs(g, PAGE, 5);
      g.beginPath(); g.moveTo(360, 178); g.lineTo(360, 200); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      for (let q = 0; q < 3; q++) { g.beginPath(); g.moveTo(240, 194 - q * 9); g.quadraticCurveTo(290, 176 - q * 9, 344, 186 - q * 9); g.moveTo(376, 186 - q * 9); g.quadraticCurveTo(430, 176 - q * 9, 486, 194 - q * 9); g.strokeStyle = "rgba(122,78,50,.35)"; g.lineWidth = 3; g.stroke(); }
      g.beginPath(); g.moveTo(360, 200); g.quadraticCurveTo(366, 232, 356, 252); g.strokeStyle = TEAL; g.lineWidth = 7; g.stroke();
      // a little mug of cocoa
      rr(g, 560, 120, 70, 76, 14); fs(g, TEAL, 5); g.beginPath(); g.arc(634, 156, 18, -1.3, 1.3); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = TEAL; g.lineWidth = 6; g.stroke();
      ell(g, 595, 122, 32, 7); g.fillStyle = "#8a5236"; g.fill(); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      circ(g, 582, 118, 9); g.fillStyle = CREAM; g.fill(); circ(g, 602, 120, 8); g.fill();
    }, 1.1);
  }
  // pencils lying on the floor (720 x 280, for 1500 world): three hexagonal pencils, sharpened, a little curl of shavings
  function pencils() {
    return bake(720, 280, (g) => {
      shadow(g, 360, 262, 320, 10);
      const pencil = (x0, y0, x1, y1, c, cd, w) => {
        const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0);
        g.save(); g.translate(x0, y0); g.rotate(a);
        rr(g, 0, -w / 2, L * 0.07, w, 6); fs(g, "#ff9fb2", 4);
        rr(g, L * 0.06, -w / 2, L * 0.07, w, 2); fs(g, GOLD, 4); g.beginPath(); for (const f of [0.08, 0.1, 0.12]) { g.moveTo(L * f, -w / 2); g.lineTo(L * f, w / 2); } g.strokeStyle = GOLDD; g.lineWidth = 3; g.stroke();
        rr(g, L * 0.13, -w / 2, L * 0.68, w, 0); g.fillStyle = c; g.fill(); g.fillStyle = cd; g.fillRect(L * 0.13, w * 0.12, L * 0.68, w * 0.38); g.fillStyle = "rgba(255,255,255,.25)"; g.fillRect(L * 0.13, -w * 0.4, L * 0.68, w * 0.14);
        g.strokeStyle = O; g.lineWidth = 4; g.strokeRect(L * 0.13, -w / 2, L * 0.68, w);
        g.beginPath(); g.moveTo(L * 0.81, -w / 2); g.lineTo(L * 0.97, -w * 0.08); g.lineTo(L * 0.97, w * 0.08); g.lineTo(L * 0.81, w / 2); g.closePath(); fs(g, "#f3d9a8", 4);
        g.beginPath(); g.moveTo(L * 0.93, -w * 0.18); g.lineTo(L, 0); g.lineTo(L * 0.93, w * 0.18); g.closePath(); fs(g, "#4a3a3a", 3);
        words(g, "HB", L * 0.45, 0, L * 0.1, w * 0.5, GOLDL);
        g.restore();
      };
      pencil(70, 190, 520, 150, "#ffd45e", "#f0b83a", 40);
      pencil(200, 240, 680, 228, BURG, BURGD, 40);
      pencil(110, 110, 560, 80, "#5a78b8", "#435f99", 38);
      for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(600 + k * 26, 196 - k * 8, 22, 10, 0.3, 0, Math.PI * 1.6); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = "#f3d9a8"; g.lineWidth = 4; g.stroke(); }
    }, 1.2);
  }
  // a globe's stand (500 x 800, for 1600 world on the desk, 2600 on the floor): a tripod of turned legs, a ring, a brass
  // meridian half-ring (the globe itself spins live in it)
  const GLB = { w: 500, h: 800, cx: 250, cy: 300, r: 190 };
  function globeStand() {   // the globe baked in too (it reads even standing still; the spinning one is drawn over it)
    const map = globeMap();
    return bake(GLB.w, GLB.h, (g) => {
      shadow(g, 250, 792, 200, 9);
      for (const [x0, x1] of [[200, 70], [300, 430], [250, 250]]) { g.beginPath(); g.moveTo(x0 - 14, 560); g.quadraticCurveTo((x0 + x1) / 2 - 32, 680, x1 - 16, 784); g.lineTo(x1 + 16, 784); g.quadraticCurveTo((x0 + x1) / 2 + 32, 680, x0 + 14, 560); g.closePath(); fs(g, WAL, 6);
        g.beginPath(); g.moveTo(x0 - 4, 580); g.quadraticCurveTo((x0 + x1) / 2 - 20, 680, x1 - 6, 770); g.strokeStyle = WALL2; g.lineWidth = 6; g.stroke(); ell(g, x1, 784, 20, 7); fs(g, GOLD, 4); }
      ell(g, 250, 650, 150, 26); g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = WALL2; g.lineWidth = 12; g.stroke();
      rr(g, 226, 490, 48, 90, 14); fs(g, WALD, 6); g.fillStyle = WAL; g.fillRect(234, 498, 10, 74); ell(g, 250, 500, 62, 18); fs(g, GOLD, 5); ell(g, 250, 580, 40, 10); fs(g, GOLD, 4);
      const r = GLB.r, cx = GLB.cx, cy = GLB.cy;
      g.save(); g.translate(cx, cy); g.rotate(0.41);
      circ(g, 0, 0, r); g.save(); g.clip();
      const k = 2 * r / 200; g.drawImage(map, -r - 120 * k, -r, 800 * k, 2 * r);
      g.fillStyle = "rgba(20,30,70,.28)"; g.beginPath(); g.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); g.ellipse(0, 0, r * 0.46, r, 0, Math.PI / 2, -Math.PI / 2); g.fill();
      g.restore(); circ(g, 0, 0, r); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
      g.restore();
      // the brass meridian, thick, with its degree marks, and the knobs at its poles
      g.beginPath(); g.arc(cx, cy, r + 26, Math.PI * 0.62, Math.PI * 1.62); g.strokeStyle = O; g.lineWidth = 34; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 22; g.stroke();
      g.beginPath(); g.arc(cx, cy, r + 20, Math.PI * 0.75, Math.PI * 1.25); g.strokeStyle = GOLDL; g.lineWidth = 6; g.stroke();
      for (let k = 0; k < 9; k++) { const a = Math.PI * (0.66 + k * 0.11); circ(g, cx + Math.cos(a) * (r + 26), cy + Math.sin(a) * (r + 26), 5); g.fillStyle = GOLDD; g.fill(); }
      for (const d of [-1, 1]) { circ(g, cx, cy + d * (r + 26), 20); fs(g, GOLD, 6); circ(g, cx - 5, cy + d * (r + 26) - 5, 7); g.fillStyle = GOLDL; g.fill(); }
    }, 1.0);
  }
  function globeMap() {   // the globe's map as a strip that wraps (two copies wide): flat seas with wave ticks, green and
    // tan lands with ragged coasts, little mountains and trees, a dotted gold route, a compass rose, the latitude lines
    return bake(800, 200, (g) => {
      g.fillStyle = "#3f8fb0"; g.fillRect(0, 0, 800, 200);
      g.strokeStyle = "#5aa3c0"; g.lineWidth = 3; for (const y of [50, 100, 150]) { g.beginPath(); g.moveTo(0, y); g.lineTo(800, y); g.stroke(); }
      const lands = [[60, 70, 62, 46, 0], [150, 128, 44, 40, 1], [262, 62, 82, 40, 0], [300, 140, 38, 34, 1], [370, 96, 24, 22, 0]];
      for (let c = 0; c < 2; c++) {
        const o = c * 400;
        for (const [x, y] of [[20, 150], [200, 30], [340, 30], [110, 180]]) { g.beginPath(); g.moveTo(o + x, y); g.quadraticCurveTo(o + x + 6, y - 5, o + x + 12, y); g.quadraticCurveTo(o + x + 18, y + 5, o + x + 24, y); g.strokeStyle = "#7cbcd4"; g.lineWidth = 3; g.stroke(); }
        for (const [x, y, rx, ry, t] of lands) {
          g.beginPath(); for (let k = 0; k <= 28; k++) { const a = k / 28 * Math.PI * 2, q = 1 + Math.sin(a * 3 + x) * 0.18 + Math.sin(a * 7 + y) * 0.08 + (k % 2 ? 0.05 : -0.04); g.lineTo(o + x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q); }
          g.closePath(); g.fillStyle = t ? "#e6cf98" : "#9fd473"; g.fill(); g.strokeStyle = O; g.lineWidth = 3; g.stroke();
          g.beginPath(); g.ellipse(o + x + rx * 0.2, y + ry * 0.2, rx * 0.45, ry * 0.4, 0.3, 0, Math.PI * 2); g.fillStyle = t ? "#d4b87a" : "#7cbc5c"; g.fill();
        }
        // little mountains and trees
        for (const [x, y] of [[50, 66], [272, 58], [300, 138]]) { g.beginPath(); g.moveTo(o + x - 14, y + 8); g.lineTo(o + x, y - 12); g.lineTo(o + x + 14, y + 8); g.closePath(); g.fillStyle = "#a8875c"; g.fill(); g.strokeStyle = O; g.lineWidth = 2.5; g.stroke(); g.beginPath(); g.moveTo(o + x - 5, y - 5); g.lineTo(o + x, y - 12); g.lineTo(o + x + 5, y - 5); g.closePath(); g.fillStyle = "#f4e6cf"; g.fill(); }
        for (const [x, y] of [[80, 80], [240, 70], [154, 126], [374, 98]]) { g.beginPath(); g.moveTo(o + x, y - 12); g.lineTo(o + x + 8, y + 4); g.lineTo(o + x - 8, y + 4); g.closePath(); g.fillStyle = "#4f7a45"; g.fill(); g.fillStyle = WALD; g.fillRect(o + x - 1.5, y + 4, 3, 5); }
        // a dotted route from land to land, and a compass rose out at sea
        g.setLineDash([6, 7]); g.beginPath(); g.moveTo(o + 92, 86); g.quadraticCurveTo(o + 120, 120, o + 140, 118); g.quadraticCurveTo(o + 200, 100, o + 236, 72); g.strokeStyle = GOLDL; g.lineWidth = 4; g.stroke(); g.setLineDash([]);
        const rx = o + 215, ry = 150; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 - Math.PI / 2, q = k % 2 ? 6 : 18; g.lineTo(rx + Math.cos(a) * q, ry + Math.sin(a) * q); } g.closePath(); g.fillStyle = "#f4e6cf"; g.fill(); g.strokeStyle = O; g.lineWidth = 2.5; g.stroke(); circ(g, rx, ry, 4); g.fillStyle = BURG; g.fill();
      }
    }, 1);
  }
  // ---------- THE SPIRAL STAIRCASE ----------
  // a turned baluster and its bit of handrail (260 x 620, for 900 world)
  function baluster() {
    return bake(260, 620, (g) => {
      g.beginPath(); g.moveTo(-10, 90); g.quadraticCurveTo(130, 60, 270, 30); g.lineTo(270, 74); g.quadraticCurveTo(130, 104, -10, 134); g.closePath(); fs(g, WAL, 7);
      g.beginPath(); g.moveTo(0, 96); g.quadraticCurveTo(130, 68, 260, 40); g.strokeStyle = "rgba(255,255,255,.3)"; g.lineWidth = 7; g.stroke();
      const x = 130;
      g.beginPath(); g.moveTo(x - 20, 100); g.lineTo(x + 20, 100); g.lineTo(x + 16, 150); g.quadraticCurveTo(x + 44, 200, x + 22, 250); g.lineTo(x + 14, 380); g.quadraticCurveTo(x + 50, 460, x + 24, 540); g.lineTo(x + 34, 600); g.lineTo(x - 34, 600); g.lineTo(x - 24, 540);
      g.quadraticCurveTo(x - 50, 460, x - 14, 380); g.lineTo(x - 22, 250); g.quadraticCurveTo(x - 44, 200, x - 16, 150); g.closePath(); fs(g, OAK, 7);
      for (const y of [200, 460]) { ell(g, x, y, 30, 9); g.fillStyle = "rgba(255,255,255,.25)"; g.fill(); }
      for (const y of [250, 380, 540]) { rr(g, x - 30, y - 7, 60, 14, 6); fs(g, GOLD, 4); }
    }, 1.1);
  }
  // a brass wall sconce with a candle (200 x 320, for 520 world): a shaped wall plate with a rosette, a curled arm, a drip
  // tray and its cup, a cream candle with wax run down it (its flame live at SCN.wick, flat two-tone)
  const SCN = { w: 200, h: 320, wick: [100, 92] };
  function sconce() {
    return bake(SCN.w, SCN.h, (g) => {
      const plate = () => { g.beginPath(); g.moveTo(100, 150); g.quadraticCurveTo(134, 158, 134, 200); g.quadraticCurveTo(134, 250, 116, 284); g.quadraticCurveTo(108, 304, 100, 316); g.quadraticCurveTo(92, 304, 84, 284); g.quadraticCurveTo(66, 250, 66, 200); g.quadraticCurveTo(66, 158, 100, 150); g.closePath(); };
      plate(); fs(g, GOLDD, 5);
      g.save(); plate(); g.clip(); g.fillStyle = GOLD; g.beginPath(); g.moveTo(100, 156); g.quadraticCurveTo(76, 164, 76, 200); g.quadraticCurveTo(76, 248, 98, 300); g.lineTo(100, 156); g.fill(); g.restore();
      circ(g, 100, 262, 12); fs(g, GOLDL, 4); circ(g, 100, 262, 4); g.fillStyle = GOLDD; g.fill();
      // the curled arm: out of the plate, swinging out to the right and up under the tray, a curl at its foot
      g.beginPath(); g.moveTo(100, 250); g.bezierCurveTo(150, 250, 166, 222, 140, 206); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 8; g.stroke();
      g.beginPath(); g.moveTo(100, 250); g.bezierCurveTo(56, 252, 40, 226, 62, 208); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 8; g.stroke();
      for (const [x, y] of [[140, 206], [62, 208]]) { circ(g, x, y, 8); fs(g, GOLDL, 4); }
      // the cup and the drip tray
      g.beginPath(); g.moveTo(80, 214); g.lineTo(120, 214); g.lineTo(112, 236); g.lineTo(88, 236); g.closePath(); fs(g, GOLD, 5);
      ell(g, 100, 204, 52, 13); fs(g, GOLD, 5); ell(g, 100, 201, 38, 7); g.fillStyle = GOLDD; g.fill();
      // the candle: cream wax, its far side in shade, the melted pool on top and the runs of wax down it
      rr(g, 80, 98, 40, 106, 8); g.fillStyle = "#f4e6cf"; g.fill();
      g.fillStyle = "#e2cfa8"; g.fillRect(106, 104, 13, 98);
      g.beginPath(); g.moveTo(80, 104); g.lineTo(120, 104); g.lineTo(120, 118); g.quadraticCurveTo(116, 128, 112, 118); g.lineTo(112, 112); g.lineTo(92, 112); g.lineTo(92, 140); g.quadraticCurveTo(86, 150, 82, 140); g.lineTo(80, 118); g.closePath(); g.fillStyle = "#fbf1df"; g.fill();
      rr(g, 80, 98, 40, 106, 8); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      g.beginPath(); g.moveTo(92, 200); g.quadraticCurveTo(88, 210, 96, 214); g.quadraticCurveTo(104, 212, 100, 200); g.fillStyle = "#f4e6cf"; g.fill(); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      g.beginPath(); g.moveTo(100, 98); g.lineTo(100, SCN.wick[1]); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
    }, 1.6);
  }
  // THE SPIRAL STAIRCASE seen ahead (1100 x 1900, for 7600 world): a round column of books with the stair winding up it
  // (its carpet runner, the banister and its balusters), sconces glowing on it, the gallery's rail at the top
  const STR = { w: 1100, h: 1900, lamps: [[300, 1500], [800, 1130], [300, 770], [800, 420]] };
  function staircase() {
    return bake(STR.w, STR.h, (g) => {
      const L = 230, R = 870;
      // the column: rows of books on curved shelves
      g.save(); rr(g, L, 180, R - L, STR.h - 180, 20); g.clip();
      g.fillStyle = "#4a2e20"; g.fillRect(L, 180, R - L, STR.h - 180);
      for (let r = 0; r < 9; r++) {
        const base = 380 + r * 190; seed = 50 + r; let x = L + 6;
        while (x < R - 30) { const w = 26 + rnd() * 22, h = 120 + rnd() * 50; spine(g, x, base, w, h, Math.floor(rnd() * 12), r * 97 + (x | 0), { plain: true }); x += w + 1; }
        rr(g, L, base, R - L, 20, 4); fs(g, WAL, 5);
      }
      g.fillStyle = "rgba(30,15,15,.35)"; g.fillRect(R - 160, 180, 160, STR.h); g.fillStyle = "rgba(255,220,160,.12)"; g.fillRect(L, 180, 120, STR.h);
      g.restore();
      rr(g, L, 180, R - L, STR.h - 180, 20); g.strokeStyle = O; g.lineWidth = 10; g.stroke();
      // the stair winding up round it: the front runs (the back runs hidden), steps, the runner, the banister
      for (let k = 0; k < 4; k++) {
        const y0 = 1820 - k * 370;
        g.beginPath(); g.moveTo(60, y0); g.lineTo(1040, y0 - 230); g.lineTo(1040, y0 - 170); g.lineTo(60, y0 + 60); g.closePath(); fs(g, WAL, 7);
        g.beginPath(); g.moveTo(60, y0 + 6); g.lineTo(1040, y0 - 224); g.lineTo(1040, y0 - 196); g.lineTo(60, y0 + 34); g.closePath(); g.fillStyle = BURG; g.fill();
        for (let x = 110; x < 1040; x += 70) { const y = y0 - (x - 60) / 980 * 230; g.beginPath(); g.moveTo(x, y + 4); g.lineTo(x, y + 30); g.strokeStyle = GOLD; g.lineWidth = 5; g.stroke(); }
        for (let x = 90; x < 1040; x += 60) { const y = y0 - (x - 60) / 980 * 230; rr(g, x - 6, y - 90, 12, 90, 5); g.fillStyle = OAK; g.fill(); g.strokeStyle = O; g.lineWidth = 3; g.stroke(); }
        g.beginPath(); g.moveTo(60, y0 - 92); g.lineTo(1040, y0 - 322); g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = WAL; g.lineWidth = 13; g.stroke();
      }
      // the gallery rail at the top, a newel post with a gold ball
      rr(g, 30, 150, 1040, 40, 12); fs(g, WAL, 8);
      for (let x = 60; x < 1060; x += 56) { rr(g, x - 8, 70, 16, 82, 6); fs(g, OAK, 4); }
      rr(g, 20, 50, 1060, 28, 12); fs(g, WALL2, 7);
      for (const x of [40, 1060]) { rr(g, x - 22, 40, 44, 150, 8); fs(g, WALD, 6); circ(g, x, 34, 20); fs(g, GOLD, 5); }
    }, 0.8);
  }

  // ---------- THE DESK ----------
  // a stack of books lying flat (600 x 760, for 2400 world): three designs, each with something on top
  function bookStack(v) {
    return bake(600, 760, (g) => {
      shadow(g, 300, 752, 270, 10);
      seed = 70 + v * 13; let b = 750, k = 0;
      const n = 7 + v;
      while (k < n && b > 300) { const hh = 52 + rnd() * 40, ww = 400 + rnd() * 120 - k * 12, ox = (rnd() - 0.5) * 60; flatBook(g, 300 + ox, b, ww, hh, (k * 5 + v * 3 + 1) % 12, k * 13 + v * 7 + 1); if (rnd() < 0.3) { g.beginPath(); g.moveTo(300 + ox + ww * 0.2, b - hh * 0.3); g.quadraticCurveTo(300 + ox + ww * 0.22, b + 30, 300 + ox + ww * 0.18, b + 50); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = [BURG, GOLD, TEAL][k % 3]; g.lineWidth = 7; g.stroke(); } b -= hh; k++; }
      if (v === 0) { rr(g, 270, b - 120, 60, 120, 8); fs(g, CREAM, 5); ell(g, 300, b - 4, 60, 14); fs(g, GOLD, 5); g.beginPath(); g.moveTo(300, b - 120); g.lineTo(300, b - 140); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); }
      else if (v === 1) { jarArt(g, 300, b, 150, NAVY); }
      else { rr(g, 250, b - 80, 100, 80, 16); fs(g, TERRA, 5); for (const a of [-2.6, -2.1, -1.6, -1.1, -0.6]) { g.beginPath(); g.ellipse(300 + Math.cos(a) * 56, b - 96 + Math.sin(a) * 56, 54, 16, a, 0, Math.PI * 2); fs(g, LEAF, 4); } }
    }, 1.0);
  }
  // THE INKWELL (900 x 1500, for 5600 world): a squat cut-glass pot of deep blue ink with a brass collar, its hinged lid
  // thrown back, a little drip down its side, a gold label; THE QUILL stands in it (baked apart, swaying live)
  const INK = { w: 900, h: 1500, quill: [481, 1048] };
  function inkwell() {
    return bake(INK.w, INK.h, (g) => {
      // the blotter it stands on: a green leather card, its cream blotting paper (an ink blot or two), brass corners
      g.beginPath(); g.moveTo(96, 1420); g.lineTo(804, 1420); g.lineTo(852, 1494); g.lineTo(48, 1494); g.closePath(); fs(g, GREEN, 9);
      g.beginPath(); g.moveTo(132, 1428); g.lineTo(768, 1428); g.lineTo(806, 1484); g.lineTo(94, 1484); g.closePath(); g.fillStyle = "#f4e6cf"; g.fill();
      for (const [x, y, r] of [[160, 1468, 14], [190, 1458, 7], [760, 1450, 10]]) { ell(g, x, y, r * 1.6, r * 0.7); g.fillStyle = "#3a56a0"; g.fill(); }
      for (const d of [-1, 1]) { g.beginPath(); g.moveTo(450 + d * 402, 1494); g.lineTo(450 + d * 354, 1420); g.lineTo(450 + d * 308, 1420); g.lineTo(450 + d * 350, 1494); g.closePath(); fs(g, GOLD, 6); }
      ell(g, 450, 1474, 360, 22); g.fillStyle = "rgba(40,24,40,.22)"; g.fill();
      g.save(); g.translate(450, 1470); g.scale(1.03, 1.03); g.translate(-450, -1470);
      const pot = () => { g.beginPath(); g.moveTo(170, 1470); g.lineTo(130, 1220); g.quadraticCurveTo(140, 1120, 300, 1090); g.lineTo(600, 1090); g.quadraticCurveTo(760, 1120, 770, 1220); g.lineTo(730, 1470); g.closePath(); };
      pot(); g.fillStyle = "#2a3f7a"; g.fill();
      g.save(); pot(); g.clip();
      for (const [x, c] of [[130, "#3a56a0"], [300, "#2f4a8c"], [450, "#2a3f7a"], [600, "#22346a"], [700, "#1c2c5c"]]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - 60, 1080); g.lineTo(x + 80, 1080); g.lineTo(x + 70, 1480); g.lineTo(x - 50, 1480); g.closePath(); g.fill(); }
      g.strokeStyle = "#4a66b0"; g.lineWidth = 6; for (const x of [240, 380, 520, 660]) { g.beginPath(); g.moveTo(x, 1100); g.lineTo(x - 10, 1470); g.stroke(); }
      g.fillStyle = "#4a66b0"; g.beginPath(); g.moveTo(150, 1230); g.quadraticCurveTo(170, 1140, 250, 1112); g.lineTo(262, 1130); g.quadraticCurveTo(196, 1160, 182, 1240); g.closePath(); g.fill();
      g.restore(); pot(); g.strokeStyle = O; g.lineWidth = 12; g.stroke();
      // the label
      rr(g, 330, 1250, 240, 110, 20); fs(g, CREAM, 7); rr(g, 344, 1264, 212, 82, 14); g.strokeStyle = GOLD; g.lineWidth = 5; g.stroke(); words(g, "Ink", 450, 1306, 160, 64, NAVY);
      // the drip
      g.beginPath(); g.moveTo(640, 1092); g.quadraticCurveTo(660, 1140, 652, 1190); g.quadraticCurveTo(646, 1220, 662, 1226); g.quadraticCurveTo(680, 1200, 668, 1150); g.quadraticCurveTo(664, 1120, 676, 1092); g.closePath(); fs(g, "#1c2c5c", 5);
      // the brass collar and the open lid
      rr(g, 260, 1020, 380, 84, 24); fs(g, GOLD, 9); g.fillStyle = GOLDL; g.fillRect(280, 1030, 340, 12);
      for (let x = 290; x < 620; x += 40) { circ(g, x, 1078, 6); g.fillStyle = GOLDD; g.fill(); }
      ell(g, 450, 1020, 170, 30); fs(g, "#1c2c5c", 8);
      g.save(); g.translate(640, 1000); g.rotate(-0.7); ell(g, 120, 0, 150, 34); fs(g, GOLD, 8); ell(g, 120, -12, 110, 20); fs(g, GOLDL, 5); circ(g, 120, -36, 22); fs(g, GOLDD, 5); g.restore();
      circ(g, 650, 1010, 18); fs(g, GOLDD, 5);
      g.restore();
      // the drip has run down onto the blotter
      ell(g, 702, 1452, 30, 10); fs(g, "#1c2c5c", 5);
    }, 0.95);
  }
  // the quill (300 x 1100): a broad feather, its near half lit cream and its far half a deeper tone, a navy bar near the
  // tip, barbs combed along it, two notches where the vane has split, the shaft, a gold nib with its slit
  const QL = { w: 300, h: 1100, base: [150, 1080] };
  function quillArt() {
    return bake(QL.w, QL.h, (g) => {
      const vane = () => { g.beginPath(); g.moveTo(152, 900); g.bezierCurveTo(30, 760, 20, 300, 166, 26);
        g.bezierCurveTo(206, 120, 250, 220, 262, 360); g.lineTo(220, 392); g.lineTo(266, 410); g.bezierCurveTo(272, 560, 236, 700, 222, 760); g.lineTo(186, 772); g.lineTo(214, 800); g.bezierCurveTo(196, 850, 176, 880, 152, 900); g.closePath(); };
      vane(); g.fillStyle = "#f4e6cf"; g.fill();
      g.save(); vane(); g.clip();
      g.fillStyle = "#ddc9a4"; g.beginPath(); g.moveTo(166, 0); g.bezierCurveTo(150, 300, 160, 700, 152, 920); g.lineTo(300, 920); g.lineTo(300, 0); g.closePath(); g.fill();
      g.fillStyle = NAVY; g.beginPath(); g.moveTo(0, 150); g.quadraticCurveTo(150, 120, 300, 170); g.lineTo(300, 230); g.quadraticCurveTo(150, 186, 0, 214); g.closePath(); g.fill();
      g.fillStyle = "#5a78b8"; g.beginPath(); g.moveTo(0, 214); g.quadraticCurveTo(150, 186, 300, 230); g.lineTo(300, 246); g.quadraticCurveTo(150, 204, 0, 230); g.closePath(); g.fill();
      for (let y = 70; y < 900; y += 30) { const cx = 158 + Math.sin(y / 900 * Math.PI) * 6; g.beginPath(); g.moveTo(cx, y); g.lineTo(cx - 120, y + 46); g.strokeStyle = y > 140 && y < 250 ? "#2a3d6e" : "#d4bd92"; g.lineWidth = 5; g.stroke();
        g.beginPath(); g.moveTo(cx, y); g.lineTo(cx + 120, y + 40); g.strokeStyle = y > 140 && y < 250 ? "#2a3d6e" : "#c4ad82"; g.stroke(); }
      g.restore(); vane(); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      // the shaft and the gold nib
      g.beginPath(); g.moveTo(166, 40); g.bezierCurveTo(150, 300, 160, 700, 150, 1040); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = "#f4e6cf"; g.lineWidth = 8; g.stroke();
      g.beginPath(); g.moveTo(132, 1020); g.lineTo(168, 1020); g.lineTo(150, 1096); g.closePath(); fs(g, GOLD, 5);
      g.beginPath(); g.moveTo(150, 1040); g.lineTo(150, 1084); g.strokeStyle = GOLDD; g.lineWidth = 4; g.stroke(); circ(g, 150, 1040, 4); g.fillStyle = O; g.fill();
      rr(g, 134, 1008, 32, 16, 6); fs(g, GOLDD, 4);
    }, 1.0);
  }
  // a brass chamberstick with a tall cream candle (260 x 700, for 1100 world): cream wax with its far side in shade, a
  // melted pool and runs of wax, a deep drip pan with a finger loop, the socket (its flame live at CND.wick)
  const CND = { w: 260, h: 700, wick: [130, 96] };
  function candle() {
    return bake(CND.w, CND.h, (g) => {
      shadow(g, 130, 694, 112, 7);
      // the finger loop, then the pan: its rim, its well
      g.beginPath(); g.arc(214, 648, 26, -1.4, 2.4); g.strokeStyle = O; g.lineWidth = 20; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 10; g.stroke();
      ell(g, 130, 672, 112, 22); fs(g, GOLDD, 6); ell(g, 130, 660, 108, 22); fs(g, GOLD, 6); ell(g, 130, 656, 84, 14); g.fillStyle = GOLDD; g.fill();
      g.beginPath(); g.moveTo(52, 664); g.quadraticCurveTo(90, 676, 128, 676); g.strokeStyle = GOLDL; g.lineWidth = 5; g.stroke();
      rr(g, 96, 592, 68, 62, 12); fs(g, GOLD, 5); g.fillStyle = GOLDL; g.fillRect(104, 600, 12, 46); ell(g, 130, 594, 40, 9); fs(g, GOLDL, 4);
      // the candle
      const W0 = 94, W1 = 166;
      rr(g, W0, 112, W1 - W0, 486, 14); g.fillStyle = "#f4e6cf"; g.fill();
      g.fillStyle = "#e2cfa8"; g.fillRect(144, 120, 21, 474);
      // the melted top and the runs of wax down the side (one lit drip, longer ones down the shaded side)
      g.beginPath(); g.moveTo(W0, 112); g.lineTo(W1, 112); g.lineTo(W1, 196); g.quadraticCurveTo(W1 - 10, 214, W1 - 18, 196); g.lineTo(W1 - 18, 140); g.lineTo(130, 140); g.lineTo(130, 264);
      g.quadraticCurveTo(122, 282, 114, 264); g.lineTo(114, 140); g.lineTo(104, 140); g.lineTo(104, 176); g.quadraticCurveTo(99, 188, W0, 176); g.closePath(); g.fillStyle = "#fbf1df"; g.fill();
      rr(g, W0, 112, W1 - W0, 486, 14); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      ell(g, 130, 116, 34, 8); g.fillStyle = "#efe0c2"; g.fill();
      g.beginPath(); g.moveTo(130, 112); g.lineTo(130, CND.wick[1]); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      // a run of wax pooled on the pan
      ell(g, 168, 652, 22, 6); g.fillStyle = "#f4e6cf"; g.fill(); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
    }, 1.1);
  }
  // a pencil pot (360 x 520, for 1000 world): a navy mug with gold stars, pencils, a paintbrush and a little ruler in it
  function pencilPot() {
    return bake(360, 520, (g) => {
      shadow(g, 180, 512, 150, 8);
      const pen = (x0, y0, x1, y1, c) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.strokeStyle = O; g.lineWidth = 34; g.stroke(); g.strokeStyle = c; g.lineWidth = 24; g.stroke();
        const a = Math.atan2(y1 - y0, x1 - x0), tx = x1 + Math.cos(a) * 40, ty = y1 + Math.sin(a) * 40; g.beginPath(); g.moveTo(x1 + Math.sin(a) * 15, y1 - Math.cos(a) * 15); g.lineTo(tx, ty); g.lineTo(x1 - Math.sin(a) * 15, y1 + Math.cos(a) * 15); g.closePath(); fs(g, "#f3d9b0", 4); circ(g, tx, ty, 6); g.fillStyle = "#4a3a3a"; g.fill(); };
      pen(130, 330, 95, 100, "#ffd45e"); pen(200, 330, 226, 80, BURG); pen(170, 330, 162, 120, "#5a78b8");
      g.beginPath(); g.moveTo(240, 330); g.lineTo(296, 130); g.strokeStyle = O; g.lineWidth = 18; g.stroke(); g.strokeStyle = WALL2; g.lineWidth = 10; g.stroke(); g.beginPath(); g.ellipse(301, 112, 14, 30, 0.27, 0, Math.PI * 2); fs(g, "#4a3a3a", 4);
      g.save(); g.translate(110, 330); g.rotate(-0.25); rr(g, -20, -230, 40, 240, 4); fs(g, "#ffe08a", 4); for (let y = -220; y < 0; y += 20) { g.beginPath(); g.moveTo(-20, y); g.lineTo(y % 60 ? -10 : 0, y); g.strokeStyle = O; g.lineWidth = 3; g.stroke(); } g.restore();
      rr(g, 70, 300, 220, 210, 26); fs(g, NAVY, 7);
      g.beginPath(); g.arc(296, 400, 46, -1.3, 1.3); g.strokeStyle = O; g.lineWidth = 24; g.stroke(); g.strokeStyle = NAVY; g.lineWidth = 14; g.stroke();
      for (const [x, y, r] of [[120, 360, 16], [200, 420, 12], [150, 460, 9], [240, 350, 10]]) { A.star(g, x, y, r, r * 0.45); g.fillStyle = GOLD; g.fill(); }
      ell(g, 180, 304, 110, 14); g.fillStyle = "#1c2750"; g.fill();
    }, 1.1);
  }
  // an hourglass (300 x 480, for 900 world): turned walnut ends and posts, two glass bulbs (the sand runs live)
  const HG = { w: 300, h: 480, mid: [150, 240], top: 70, bot: 410, bw: 92 };
  const bulbPath = (g) => { g.beginPath(); g.moveTo(150 - HG.bw, HG.top); g.bezierCurveTo(150 - HG.bw, 180, 160 - 14, 220, 150 - 10, 240); g.bezierCurveTo(160 - 14, 260, 150 - HG.bw, 300, 150 - HG.bw, HG.bot); g.lineTo(150 + HG.bw, HG.bot); g.bezierCurveTo(150 + HG.bw, 300, 140 + 14, 260, 150 + 10, 240); g.bezierCurveTo(140 + 14, 220, 150 + HG.bw, 180, 150 + HG.bw, HG.top); g.closePath(); };
  function hourGlass(sand) {
    return bake(HG.w, HG.h, (g) => {
      shadow(g, 150, 472, 130, 7);
      bulbPath(g); g.fillStyle = "#dbe9ea"; g.fill();
      if (sand) { g.save(); bulbPath(g); g.clip(); g.fillStyle = "#f0c27a"; g.fillRect(0, 168, 300, 72);
        g.beginPath(); g.moveTo(50, 412); g.quadraticCurveTo(150, 280, 250, 412); g.closePath(); g.fill();
        g.fillStyle = "#d9a55c"; g.beginPath(); g.moveTo(150, 330); g.quadraticCurveTo(200, 360, 250, 412); g.lineTo(150, 412); g.closePath(); g.fill(); g.fillRect(170, 168, 130, 72);
        g.fillRect(148, 236, 4, 110); g.restore(); }
      // turned walnut posts: a bead, a swell, a bead
      for (const x of [40, 260]) {
        g.beginPath(); g.moveTo(x - 9, 72); g.lineTo(x + 9, 72); g.quadraticCurveTo(x + 22, 160, x + 9, 240); g.quadraticCurveTo(x + 22, 320, x + 9, 408); g.lineTo(x - 9, 408); g.quadraticCurveTo(x - 22, 320, x - 9, 240); g.quadraticCurveTo(x - 22, 160, x - 9, 72); g.closePath(); fs(g, WAL, 5);
        g.fillStyle = WALL2; g.fillRect(x - 6, 100, 5, 110); g.fillRect(x - 6, 270, 5, 110);
        for (const y of [96, 240, 384]) { ell(g, x, y, 15, 8); fs(g, WALL2, 4); }
      }
      rr(g, 20, 30, 260, 44, 14); fs(g, WALD, 6); rr(g, 20, 408, 260, 44, 14); fs(g, WALD, 6);
      g.fillStyle = WAL; g.fillRect(30, 38, 240, 10); g.fillRect(30, 416, 240, 10);
      for (const y of [60, 438]) { g.beginPath(); g.moveTo(40, y); g.lineTo(260, y); g.strokeStyle = GOLD; g.lineWidth = 5; g.stroke(); }
      if (sand) { bulbPath(g); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); }
    }, 1.1);
  }
  function hourGlassOver() { return bake(HG.w, HG.h, (g) => { bulbPath(g); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); g.beginPath(); g.moveTo(92, 90); g.quadraticCurveTo(84, 160, 116, 210); g.strokeStyle = "#f2f8f6"; g.lineWidth = 8; g.stroke(); }, 1.1); }
  // a reading glass resting on an open book (400 x 560, for 1300 world): the book open on the floor (a burgundy cover,
  // printed pages), the glass propped tilted on it, a fat turned wooden handle with a brass ferrule, a brass rim, and one
  // big letter of the page showing through the lens (a flat lighter crescent on the glass, no gloss)
  function magnifier() {
    return bake(400, 560, (g) => {
      shadow(g, 200, 552, 175, 8);
      // the open book: its cover, the two page blocks, the gutter, lines of print
      g.beginPath(); g.moveTo(14, 520); g.quadraticCurveTo(200, 500, 386, 520); g.lineTo(386, 546); g.quadraticCurveTo(200, 528, 14, 546); g.closePath(); fs(g, BURG, 6);
      for (const d of [-1, 1]) {
        const X = (x) => 200 + d * x;
        g.beginPath(); g.moveTo(X(0), 520); g.quadraticCurveTo(X(80), 476, X(178), 494); g.lineTo(X(180), 526); g.quadraticCurveTo(X(90), 506, X(0), 534); g.closePath(); fs(g, d < 0 ? PAGE : PAGED, 5);
        g.strokeStyle = "#cdb48a"; g.lineWidth = 5; for (const q of [0.3, 0.55, 0.8]) { g.beginPath(); g.moveTo(X(30), 512 - q * 14); g.quadraticCurveTo(X(90), 490 - q * 4, X(160), 500 - q * 2); g.stroke(); }
      }
      g.beginPath(); g.moveTo(200, 520); g.lineTo(200, 534); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      // the handle: up to the right, the glass leaning on its rim on the page
      g.save(); g.translate(252, 262); g.rotate(-0.72);
      rr(g, 30, -26, 100, 52, 26); fs(g, WAL, 7); g.fillStyle = WALL2; g.fillRect(44, -18, 76, 10); g.fillStyle = WALD; g.fillRect(44, 10, 78, 8);
      for (const x of [74, 102]) { g.beginPath(); g.moveTo(x, -25); g.lineTo(x, 25); g.strokeStyle = WALK; g.lineWidth = 6; g.stroke(); }
      circ(g, 136, 0, 13); fs(g, GOLD, 5);
      rr(g, 2, -22, 36, 44, 8); fs(g, GOLD, 6); g.fillStyle = GOLDL; g.fillRect(8, -16, 24, 7);
      g.restore();
      // the lens: the glass, the page showing through it (lines and one big letter), a flat lighter crescent
      const cx = 160, cy = 348, r = 130;
      circ(g, cx, cy, r); g.fillStyle = "#e6eee6"; g.fill();
      g.save(); circ(g, cx, cy, r); g.clip();
      g.strokeStyle = "#c2c7b4"; g.lineWidth = 12; for (const y of [262, 440]) { g.beginPath(); g.moveTo(cx - r, y); g.lineTo(cx + r, y); g.stroke(); }
      words(g, "A", cx + 6, cy + 10, 190, 180, BURG, 700);
      g.beginPath(); g.arc(cx, cy, r - 14, Math.PI * 0.95, Math.PI * 1.55); g.arc(cx + 26, cy + 26, r - 4, Math.PI * 1.5, Math.PI * 1.0, true); g.closePath(); g.fillStyle = "#f6f8f0"; g.fill();
      g.fillStyle = "rgba(90,120,130,.16)"; g.beginPath(); g.arc(cx, cy, r, -0.3, Math.PI * 0.75); g.arc(cx - 22, cy - 22, r, Math.PI * 0.75, -0.3, true); g.fill();
      g.restore();
      circ(g, cx, cy, r); g.strokeStyle = O; g.lineWidth = 34; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 22; g.stroke();
      g.beginPath(); g.arc(cx, cy, r, Math.PI * 0.9, Math.PI * 1.6); g.strokeStyle = GOLDL; g.lineWidth = 7; g.stroke();
      g.beginPath(); g.arc(cx, cy, r, Math.PI * 1.9, Math.PI * 2.6); g.strokeStyle = GOLDD; g.lineWidth = 7; g.stroke();
    }, 1.0);
  }

  // ---------- THE TUNNEL THROUGH THE STACK OF BOOKS ----------
  // its mouth (1600 x 1500, for 9600 world): a great pile of books, the tunnel through the bottom under one huge book
  // laid across as a lintel, books propped at its corners; a candle and a jar on top
  const MO = { w: 1600, h: 1500, x0: 470, x1: 1130, top: 760, lamps: [[470, 840], [1130, 840]] };
  function mouth() {
    return bake(MO.w, MO.h, (g) => {
      seed = 131;
      for (const [a, b] of [[20, MO.x0], [MO.x1, MO.w - 20]]) {   // the two piles either side of the opening
        let y = MO.h - 4, k = 0;
        while (y > MO.top + 60) { const hh = 60 + rnd() * 40, c = (a + b) / 2 + (rnd() - 0.5) * 40, w = b - a - 20 - rnd() * 40; flatBook(g, c, y, w, hh, (k * 7 + (a > 800 ? 5 : 0)) % 12, k * 31 + a, { pages: a < 800 ? -1 : 1 }); y -= hh; k++; }
      }
      // the lintel: one enormous book across the top of the tunnel
      flatBook(g, 800, MO.top + 70, MO.x1 - MO.x0 + 360, 120, 1, 5, { title: "The Great Big Book of Everything" });
      // books leaning in at its corners
      for (const d of [-1, 1]) spine(g, (d < 0 ? MO.x0 : MO.x1) - 36, MO.top + 70 + 300, 72, 300, d < 0 ? 4 : 8, 120 + d, { lean: d * 0.18, plain: true });
      // the pile above, narrowing as it goes up
      let y = MO.top - 50, k = 0;
      while (y > 330) { const hh = 70 + rnd() * 40, w = 1400 - k * 120 - rnd() * 60, c = 800 + (rnd() - 0.5) * 80; flatBook(g, c, y, w, hh, (k * 5 + 2) % 12, k * 17 + 9); y -= hh; k++; }
      jarArt(g, 650, y, 140, GREEN); MO.jar = [650, y - 60]; MO.cand = [927, y - 172];
      rr(g, 900, y - 150, 54, 150, 8); fs(g, CREAM, 5); ell(g, 927, y - 4, 66, 14); fs(g, GOLD, 5);
      g.beginPath(); g.moveTo(927, y - 150); g.lineTo(927, y - 172); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      // a little sign hung on the lintel
      rr(g, 650, MO.top + 150, 300, 70, 16); fs(g, CREAM, 5); words(g, "Book Tunnel", 800, MO.top + 186, 260, 38, BURGD);
    }, 0.78);
  }
  // a frame of books inside the tunnel (1600 x 1300, for 9000 world): two stacks and a lintel book; v 1 has a little
  // firefly lantern hanging from the lintel (its glow live)
  const RIB = { w: 1600, h: 1300, x0: 470, x1: 1130, top: 520 };
  function tunnelRib(v) {   // Mr. Picky round 2 (the tunnel read dark and plain): lighter, the books' gilt titles showing,
    // a firefly jar under every other lintel, satin bookmarks hanging from the ones between
    return bake(RIB.w, RIB.h, (g) => {
      seed = 151 + v * 7;
      for (const [a, b] of [[0, RIB.x0], [RIB.x1, RIB.w]]) { let y = RIB.h - 2, k = 0; while (y > RIB.top) { const hh = 64 + rnd() * 34; flatBook(g, (a + b) / 2 + (rnd() - 0.5) * 30, y, b - a - 10, hh, (k * 3 + v * 5 + (a ? 4 : 0)) % 12, k * 19 + a + v, { pages: a ? 1 : -1, plain: k % 3 === 1 }); y -= hh; k++; } }
      let y = RIB.top + 40, k = 0; while (y > 40) { const hh = 90 + rnd() * 40; flatBook(g, 800 + (rnd() - 0.5) * 40, y, 1600, hh, (k * 5 + 1 + v) % 12, k * 23 + v * 3 + 7, { plain: k > 1 }); y -= hh; k++; }
      if (v) { g.beginPath(); g.moveTo(800, RIB.top + 40); g.lineTo(800, RIB.top + 110); g.strokeStyle = GOLDD; g.lineWidth = 6; g.setLineDash([10, 6]); g.stroke(); g.setLineDash([]); jarArt(g, 800, RIB.top + 260, 150, BURG); }
      else for (const [x, col, L] of [[600, BURG, 230], [1000, NAVY, 190]]) {   // satin bookmarks hanging from the lintel, a gold tassel on each
        const y0 = RIB.top + 30; g.beginPath(); g.moveTo(x - 22, y0); g.lineTo(x - 22, y0 + L); g.lineTo(x, y0 + L - 26); g.lineTo(x + 22, y0 + L); g.lineTo(x + 22, y0); g.closePath(); fs(g, col, 5);
        g.fillStyle = "rgba(255,255,255,.22)"; g.fillRect(x - 16, y0 + 4, 8, L - 30);
        circ(g, x, y0 + L - 14, 11); fs(g, GOLD, 4); for (let j = -2; j <= 2; j++) { g.beginPath(); g.moveTo(x + j * 4, y0 + L - 4); g.lineTo(x + j * 6, y0 + L + 34); g.strokeStyle = GOLDD; g.lineWidth = 4; g.stroke(); }
      }
    }, 0.62);
  }

  // ---------- THE GIANT OPEN BOOK ----------
  // paper colours for the pop-ups, each cut piece with a crisp white paper edge inside its brown line
  const PAP = { sky: "#8fc8ef", blue: "#5a78b8", pink: "#ff9fb2", rose: "#e86a7c", yel: "#ffd86a", grn: "#7cc66a", grnd: "#4f9e57", lilac: "#b69ae6", cream: "#fff4df", brn: "#b9794a", red: "#e9574a", stone: "#e9dcc6", stoned: "#cdbb9c" };
  function paper(g, path, fill, lw) { path(); g.fillStyle = fill; g.fill(); g.save(); path(); g.clip(); path(); g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = lw * 2.6; g.stroke(); g.restore(); path(); g.strokeStyle = O; g.lineWidth = lw; g.stroke(); }
  function tab(g, x, y, w, lw) { g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w * 0.4, y - w * 0.18); g.lineTo(x + w * 0.4, y - w * 0.18); g.lineTo(x + w / 2, y); g.closePath(); g.fillStyle = PAP.cream; g.fill(); g.strokeStyle = O; g.lineWidth = lw; g.stroke(); g.beginPath(); g.moveTo(x - w * 0.4, y - w * 0.18); g.lineTo(x + w * 0.4, y - w * 0.18); g.setLineDash([lw * 2, lw * 1.5]); g.stroke(); g.setLineDash([]); }
  // a pop-up tree (400 x 600, for 1500 world): v 0 a round apple tree, 1 a pine, 2 a blossom tree. Mr. Picky round 2
  // (Jaime: the pink tree read unclear): each now reads clearly as a TREE (a trunk forking into branches, a full scalloped
  // crown) and clearly as a PAPER POP-UP: every cut piece has its card edge and casts a little shadow on the piece
  // behind, the whole tree is folded down its middle (the right half in shade, the crease lit), it stands on a folded
  // V strut glued to the page with a dashed fold line
  function popTree(v) {
    return bake(400, 600, (g) => {
      const cut = (path, fill, lw) => {   // a cut card piece: its shadow on the piece behind, the card, its white edge
        g.save(); g.translate(7, 6); path(); g.fillStyle = "rgba(90,55,35,.28)"; g.fill(); g.restore();
        paper(g, path, fill, lw);
      };
      // the folded V strut behind (two flaps, one lit, one in shade) and the glued tab on the page
      paper(g, () => { g.beginPath(); g.moveTo(200, 590); g.lineTo(120, 560); g.lineTo(200, 380); g.closePath(); }, "#f3e2bc", 4);
      paper(g, () => { g.beginPath(); g.moveTo(200, 590); g.lineTo(290, 566); g.lineTo(200, 380); g.closePath(); }, "#dcc49a", 4);
      tab(g, 200, 594, 230, 5);
      // the trunk forking into branches
      cut(() => { g.beginPath(); g.moveTo(176, 590); g.quadraticCurveTo(184, 470, 180, 400); g.quadraticCurveTo(140, 360, 104, 330); g.lineTo(120, 316); g.quadraticCurveTo(160, 340, 190, 368);
        g.lineTo(196, 300); g.lineTo(212, 300); g.lineTo(214, 360); g.quadraticCurveTo(250, 330, 286, 312); g.lineTo(296, 328); g.quadraticCurveTo(256, 360, 222, 404); g.quadraticCurveTo(218, 480, 226, 590); g.closePath(); }, PAP.brn, 5);
      g.strokeStyle = "rgba(90,50,30,.35)"; g.lineWidth = 3; for (const y of [440, 480, 520, 560]) { g.beginPath(); g.moveTo(186, y); g.quadraticCurveTo(200, y - 8, 214, y); g.stroke(); }   // bark rings
      // a crown cut with pointed leaf-tips (the apple tree), and its card's score lines (paper folds)
      const crownPt = (cx, cy, rx, ry, n) => () => { g.beginPath(); for (let k = 0; k < n; k++) { const a0 = k / n * Math.PI * 2, a1 = (k + 1) / n * Math.PI * 2, am = (a0 + a1) / 2; const P = (a, f) => [cx + Math.cos(a) * rx * f, cy + Math.sin(a) * ry * f];
        const p0 = P(a0, 1), c1 = P(a0 + (am - a0) * 0.3, 1.1), pm = P(am, 1.16), c2 = P(a1 - (a1 - am) * 0.3, 1.1), p1 = P(a1, 1); if (!k) g.moveTo(p0[0], p0[1]); g.quadraticCurveTo(c1[0], c1[1], pm[0], pm[1]); g.quadraticCurveTo(c2[0], c2[1], p1[0], p1[1]); } g.closePath(); };
      const score = (cx, cy, rx, ry) => { g.save(); g.setLineDash([10, 9]); g.strokeStyle = "rgba(40,80,40,.4)"; g.lineWidth = 4; g.beginPath(); g.ellipse(cx, cy + ry * 0.2, rx * 0.72, ry * 0.62, 0, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); g.restore(); };
      const crown = (cx, cy, rx, ry, n) => () => { g.beginPath(); for (let k = 0; k < n; k++) { const a0 = k / n * Math.PI * 2, a1 = (k + 1) / n * Math.PI * 2, am = (a0 + a1) / 2; const P = (a, f) => [cx + Math.cos(a) * rx * f, cy + Math.sin(a) * ry * f]; const p0 = P(a0, 1), pm = P(am, 1.22), p1 = P(a1, 1); if (!k) g.moveTo(p0[0], p0[1]); g.quadraticCurveTo(pm[0], pm[1], p1[0], p1[1]); } g.closePath(); };
      if (v === 1) {   // the pine: three tiers, the widest at the bottom, each tier's jagged hem
        for (let k = 0; k < 3; k++) { const y = 470 - k * 120, w = 175 - k * 42; cut(() => { g.beginPath(); g.moveTo(200 - w, y); g.lineTo(200, y - 200); g.lineTo(200 + w, y); for (let j = 6; j >= 0; j--) g.lineTo(200 - w + (2 * w) * j / 6 + (j % 2 ? 0 : 0), y + (j % 2 ? 22 : 0)); g.closePath(); }, [PAP.grnd, PAP.grn, "#94d87a"][k], 6); }
        circ(g, 200, 72, 16); fs(g, PAP.yel, 4);
      } else {
        const c1 = v ? PAP.pink : PAP.grn, c2 = v ? PAP.rose : PAP.grnd, c3 = v ? "#ffc4d0" : "#a6dc8e";
        const lay = v ? crown : crownPt;
        cut(lay(200, 250, v ? 170 : 150, 140, 11), c2, 6);   // the back layer
        if (!v) score(200, 250, 150, 140);
        cut(lay(200, 200, 135, 110, 9), c1, 6);    // the middle
        if (!v) score(200, 200, 135, 110);
        cut(lay(196, 150, 86, 70, 7), c3, 5);      // the top tuft
        if (v === 0) for (const [x, y] of [[120, 280], [276, 262], [210, 310], [156, 196], [252, 176], [322, 316]]) cherryAt(g, x, y, 13);
        else for (const [x, y, r] of [[120, 260, 20], [272, 236, 20], [204, 300, 18], [164, 176, 17], [246, 150, 16], [318, 300, 16], [90, 330, 14], [200, 220, 15]]) {   // five-petal blossoms
          for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 - Math.PI / 2; circ(g, x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.5); fs(g, CREAM, 3); }
          circ(g, x, y, r * 0.3); fs(g, PAP.yel, 2.5);
        }
      }
      // the fold down the middle: the right half turned from the light, the crease catching it
      g.globalCompositeOperation = "source-atop";
      g.fillStyle = "rgba(70,35,30,.16)"; g.fillRect(200, 0, 200, 600);
      g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(196, 0, 5, 600);
      g.globalCompositeOperation = "source-over";
    }, 1.1);
  }
  // THE POP-UP CASTLE (1700 x 1300, for 7200 world): a paper gatehouse right over the road: two round towers with cone
  // roofs and pennants, a wall with crenellations, a gate arch you drive through, little windows; paper towers behind
  const PC = { w: 1700, h: 1300, x0: 400, x1: 1300, spring: 760 };
  function popCastle() {
    return bake(PC.w, PC.h, (g) => {
      // Mr. Picky round 3 (Jaime: the towers were basically textureless): still card, but printed with real detail:
      // stone courses (staggered, a few stones tinted, curving round the round towers), arched windows with sills and
      // shutters, arrow slits, a corbelled band under each roof, cone roofs printed with rows of scalloped shingles and
      // a ridge cap, each card piece casting a little shadow on the one behind, each tower folded down its middle
      const cut = (path, fill, lw) => { g.save(); g.translate(9, 8); path(); g.fillStyle = "rgba(90,55,35,.26)"; g.fill(); g.restore(); paper(g, path, fill, lw); };
      const stones = (path, x0, x1, y0, y1, rh, bw, round, ink) => {   // printed stone courses inside a piece
        g.save(); path(); g.clip(); const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;
        for (let r = 0, y = y0; y < y1; r++, y += rh) {
          const bend = (x) => round ? Math.sqrt(Math.max(0, 1 - ((x - cx) / hw) ** 2)) * rh * 0.35 : 0;
          for (let x = x0 - (r % 2) * bw / 2, n = 0; x < x1; x += bw, n++) {   // a few stones a shade lighter or darker
            const t = (r * 7 + n * 3) % 9; if (t > 1) continue;
            g.beginPath(); g.moveTo(x + 4, y + bend(x) + 4); g.lineTo(x + bw - 4, y + bend(x + bw) + 4); g.lineTo(x + bw - 4, y + rh + bend(x + bw) - 4); g.lineTo(x + 4, y + rh + bend(x) - 4); g.closePath(); g.fillStyle = t ? "rgba(255,255,255,.28)" : "rgba(150,120,90,.18)"; g.fill();
          }
          g.beginPath(); for (let x = x0; x <= x1; x += 10) g.lineTo(x, y + bend(x)); g.strokeStyle = ink; g.lineWidth = 3.5; g.stroke();
          for (let x = x0 - (r % 2) * bw / 2 + bw; x < x1; x += bw) { g.beginPath(); g.moveTo(x, y + bend(x)); g.lineTo(x, y + rh + bend(x)); g.stroke(); }
        }
        g.restore();
      };
      const roof = (x, base, top, hw, col, dark) => {   // a cone roof printed with rows of scalloped shingles and a ridge cap
        const path = () => { g.beginPath(); g.moveTo(x - hw, base); g.quadraticCurveTo(x - hw * 0.35, base - (base - top) * 0.55, x, top); g.quadraticCurveTo(x + hw * 0.35, base - (base - top) * 0.55, x + hw, base); g.quadraticCurveTo(x, base + 30, x - hw, base); g.closePath(); };
        cut(path, col, 7);
        g.save(); path(); g.clip();
        for (let r = 0, y = base + 10; y > top + 20; r++, y -= 34) {
          const w = hw * Math.sqrt((y - top) / (base - top)) * 1.05, n = Math.max(3, Math.round(w / 20));
          g.beginPath(); for (let k = 0; k <= n; k++) { const sx = x - w + (2 * w) * k / n + (r % 2 ? w / n : 0); g.moveTo(sx + w / n, y); g.arc(sx, y, w / n, 0, Math.PI); }
          g.strokeStyle = dark; g.lineWidth = 3.5; g.stroke();
        }
        g.fillStyle = "rgba(40,20,40,.16)"; g.fillRect(x, top, hw + 20, base - top + 40);   // the shaded half
        g.restore();
        g.beginPath(); g.moveTo(x - hw, base); g.quadraticCurveTo(x, base + 30, x + hw, base); g.strokeStyle = GOLD; g.lineWidth = 8; g.stroke();
      };
      const arched = (x, y, w, h, shut) => {   // an arched window: dark frame, lit glass with panes, a stone sill, shutters
        if (shut) for (const d of [-1, 1]) { rr(g, x + d * (w / 2 + 14) - 12, y + h * 0.25, 24, h * 0.75, 4); fs(g, shut, 4); }
        g.beginPath(); g.moveTo(x - w / 2, y + h); g.lineTo(x - w / 2, y + w / 2); g.arc(x, y + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w / 2, y + h); g.closePath(); fs(g, "#5a4a6a", 6);
        g.beginPath(); g.moveTo(x - w / 2 + 8, y + h); g.lineTo(x - w / 2 + 8, y + w / 2); g.arc(x, y + w / 2, w / 2 - 8, Math.PI, 0); g.lineTo(x + w / 2 - 8, y + h); g.closePath(); g.fillStyle = PAP.yel; g.fill();
        g.strokeStyle = "rgba(122,78,50,.7)"; g.lineWidth = 3.5; g.beginPath(); g.moveTo(x, y + 8); g.lineTo(x, y + h); g.moveTo(x - w / 2 + 8, y + h * 0.6); g.lineTo(x + w / 2 - 8, y + h * 0.6); g.stroke();
        rr(g, x - w / 2 - 12, y + h - 4, w + 24, 16, 4); fs(g, PAP.stoned, 4);
      };
      const slit = (x, y, h) => { rr(g, x - 7, y, 14, h, 6); g.fillStyle = "#4a3a5a"; g.fill(); g.fillRect(x - 16, y + h * 0.42, 32, 9); };
      const fold = (x, top, bot, w) => { g.save(); g.fillStyle = "rgba(70,40,30,.14)"; g.fillRect(x, top, w, bot - top); g.fillStyle = "rgba(255,255,255,.4)"; g.fillRect(x - 3, top, 5, bot - top); g.restore(); };
      const pennant = (x, top, col) => { rr(g, x - 4, top - 80, 8, 90, 4); g.fillStyle = O; g.fill(); g.beginPath(); g.moveTo(x + 4, top - 78); g.lineTo(x + 100, top - 56); g.lineTo(x + 60, top - 44); g.lineTo(x + 100, top - 30); g.lineTo(x + 4, top - 24); g.closePath(); fs(g, col, 4); };
      // the back layer: two far towers and a keep (lighter card)
      for (const [x, w, top] of [[420, 180, 300], [1280, 180, 300], [850, 300, 180]]) {
        const body = () => { rr(g, x - w / 2, top + 120, w, 900 - top, 6); };
        cut(body, PAP.stoned, 6);
        stones(body, x - w / 2, x + w / 2, top + 140, 1000, 46, 60, true, "rgba(140,110,85,.4)");
        g.save(); body(); g.clip(); fold(x, top + 120, 1100, w / 2); g.restore();
        rr(g, x - w / 2 - 6, top + 120, w + 12, 26, 6); fs(g, PAP.stone, 5);   // the corbel band
        for (let k = 0; k < Math.floor(w / 30); k++) { g.beginPath(); g.arc(x - w / 2 + 15 + k * 30, top + 146, 11, 0, Math.PI); g.strokeStyle = "rgba(140,110,85,.6)"; g.lineWidth = 3; g.stroke(); }
        roof(x, top + 124, top - 20, w / 2 + 22, PAP.lilac, "rgba(90,60,140,.35)");
        pennant(x, top - 10, PAP.yel);
        arched(x, top + 190, w > 200 ? 70 : 50, w > 200 ? 100 : 76, null);
        if (w > 200) { slit(x - 90, top + 230, 60); slit(x + 90, top + 230, 60); }
      }
      // the gate wall with its crenellations (each merlon lit on top, shaded on its side) and the arch (cut out)
      const wall = () => { g.beginPath(); g.moveTo(200, PC.h - 10); g.lineTo(200, 560); for (let k = 0; k < 10; k++) { const x = 200 + k * 130; g.lineTo(x, 520); g.lineTo(x + 65, 520); g.lineTo(x + 65, 560); g.lineTo(x + 130, 560); } g.lineTo(1500, PC.h - 10); g.closePath(); };
      cut(wall, PAP.stone, 7);
      stones(wall, 200, 1500, 580, PC.h, 60, 100, false, "rgba(160,130,100,.45)");
      g.save(); wall(); g.clip();
      for (let k = 0; k < 10; k++) { const x = 200 + k * 130; g.fillStyle = "rgba(255,255,255,.45)"; g.fillRect(x, 520, 65, 8); g.fillStyle = "rgba(120,90,70,.22)"; g.fillRect(x + 50, 520, 15, 40); }
      g.fillStyle = "rgba(120,90,70,.2)"; g.fillRect(200, 560, 1300, 14);   // the walk's shadow under the battlements
      g.restore();
      // the round towers either side
      for (const x of [230, 1470]) {
        const body = () => { rr(g, x - 140, 420, 280, PC.h - 430, 10); };
        cut(body, PAP.stone, 7);
        stones(body, x - 140, x + 140, 470, PC.h, 54, 70, true, "rgba(150,120,95,.45)");
        g.save(); body(); g.clip(); fold(x, 420, PC.h, 140); g.restore();
        rr(g, x - 152, 430, 304, 34, 8); fs(g, PAP.stone, 6);   // the corbel band, its little arches
        for (let k = 0; k < 9; k++) { g.beginPath(); g.arc(x - 136 + k * 34, 464, 13, 0, Math.PI); g.strokeStyle = "rgba(150,120,95,.7)"; g.lineWidth = 3.5; g.stroke(); }
        roof(x, 436, 120, 172, x < 800 ? PAP.blue : PAP.rose, x < 800 ? "rgba(40,50,110,.4)" : "rgba(150,50,70,.35)");
        arched(x, 540, 64, 110, x < 800 ? PAP.red : PAP.sky);
        slit(x, 780, 80); arched(x, 960, 64, 100, null);
        pennant(x, 120, x < 800 ? PAP.red : PAP.sky);
      }
      // the gate's carved arch (gold paper), a little banner over it
      g.beginPath(); g.moveTo(PC.x0 - 40, PC.h); g.lineTo(PC.x0 - 40, PC.spring); g.ellipse(850, PC.spring, (PC.x1 - PC.x0) / 2 + 40, 250, 0, Math.PI, 0); g.lineTo(PC.x1 + 40, PC.h); g.closePath(); fs(g, PAP.yel, 7);
      paper(g, () => { g.beginPath(); g.moveTo(640, 440); g.lineTo(1060, 440); g.lineTo(1030, 480); g.lineTo(1060, 520); g.lineTo(640, 520); g.lineTo(670, 480); g.closePath(); }, PAP.red, 6);
      words(g, "Once Upon a Time", 850, 480, 340, 34, CREAM);
      g.globalCompositeOperation = "destination-out"; g.fillStyle = "#000";
      g.beginPath(); g.moveTo(PC.x0, PC.h + 1); g.lineTo(PC.x0, PC.spring); g.ellipse(850, PC.spring, (PC.x1 - PC.x0) / 2, 210, 0, Math.PI, 0); g.lineTo(PC.x1, PC.h + 1); g.closePath(); g.fill();
      g.globalCompositeOperation = "source-over";
      for (const x of [230, 1470]) tab(g, x, PC.h - 4, 260, 6);
    }, 0.78);
  }
  // THE BOOK DRAGON (Mr. Picky round 2, Jaime: "a straight up real dragon in the book world", serious and majestic): a
  // real dragon (not paper) perched proud on the open page, three-quarter view looking out over the road. Deep bottle-green
  // scales in rows, a gold plated chest and belly, heavy brow and a steady gold eye, swept-back ivory horns, a frilled
  // jaw, a row of gold spines down his neck and back, big burgundy bat wings with finger bones and scalloped membranes
  // (two frames: raised high and half-lowered, beating slowly), a clawed grip on the page, a long tail curled round his
  // feet to a spade tip. Smoke curls from his nostrils and his throat glows warm now and then (live). 900 x 840, for
  // 2700 world; DG.nose / DG.throat are where the live smoke and glow go.
  const DG = { w: 900, h: 840, nose: [150, 250], throat: [360, 430] };
  const DRG = { body: "#3f8a64", dark: "#2f6a4e", deep: "#24543e", light: "#5fae7c", belly: "#f2c14e", bellyD: "#d9a03a", horn: "#f3e6c4", hornD: "#d8c49a",
    wing: "#9a3f56", wingD: "#7a2e44", wingL: "#c25a6e", bone: "#5a2a34", claw: "#e8d6b0" };
  function realDragon(f) {
    return bake(DG.w, DG.h, (g) => {
      const C = DRG, L = f ? 70 : 0, lw = 7;
      const shape = (pts, fill, w) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let k = 1; k < pts.length; k++) { const p = pts[k]; if (p.length === 4) g.quadraticCurveTo(p[0], p[1], p[2], p[3]); else g.lineTo(p[0], p[1]); } g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = O; g.lineWidth = w || lw; g.stroke(); };
      const scales = (path, x0, y0, x1, y1, r, col) => {   // rows of scallop scales inside a shape
        g.save(); path(); g.clip(); g.strokeStyle = col; g.lineWidth = 3.2;
        for (let y = y0, row = 0; y < y1; y += r * 0.9, row++) for (let x = x0 + (row % 2) * r; x < x1; x += r * 2) { g.beginPath(); g.arc(x, y, r, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
        g.restore();
      };
      // a wing: shoulder s, wrist w, finger tips t[]; membrane scalloped between the tips, back down to the body at e
      const wing = (sx, sy, wx, wy, tips, ex, ey, fill, light) => {
        const mem = () => { g.beginPath(); g.moveTo(sx, sy); g.lineTo(wx, wy); g.lineTo(tips[0][0], tips[0][1]);
          for (let k = 1; k < tips.length; k++) { const [ax, ay] = tips[k - 1], [bx, by] = tips[k], mx = (ax + bx) / 2, my = (ay + by) / 2, dx = mx - wx, dy = my - wy; g.quadraticCurveTo(mx - dx * 0.22, my - dy * 0.22, bx, by); }
          const [lx, ly] = tips[tips.length - 1]; g.quadraticCurveTo((lx + ex) / 2 - (((lx + ex) / 2) - wx) * 0.2, (ly + ey) / 2 - (((ly + ey) / 2) - wy) * 0.2, ex, ey); g.closePath(); };
        mem(); g.fillStyle = fill; g.fill();
        g.save(); mem(); g.clip();   // lighter panels near the bones, darker towards the scallops
        for (const [tx, ty] of tips) { g.beginPath(); g.moveTo(wx, wy); g.lineTo(tx, ty); g.lineTo(lerp(tx, wx, 0.3) + (ty - wy) * 0.08, lerp(ty, wy, 0.3) - (tx - wx) * 0.08); g.closePath(); g.fillStyle = light; g.fill(); }
        g.strokeStyle = "rgba(60,20,30,.25)"; g.lineWidth = 3;
        for (let k = 0; k + 1 < tips.length; k++) for (const q of [0.45, 0.7]) { const [ax, ay] = tips[k], [bx, by] = tips[k + 1]; g.beginPath(); g.moveTo(lerp(wx, ax, q), lerp(wy, ay, q)); g.quadraticCurveTo(lerp(wx, (ax + bx) / 2, q * 0.9), lerp(wy, (ay + by) / 2, q * 0.9), lerp(wx, bx, q), lerp(wy, by, q)); g.stroke(); }
        g.restore();
        mem(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
        g.lineCap = "round";
        for (const [a0, a1, b0, b1, w] of [[sx, sy, wx, wy, 26]].concat(tips.map(([tx, ty], k) => [wx, wy, tx, ty, 15 - k * 2]))) {
          g.beginPath(); g.moveTo(a0, a1); g.lineTo(b0, b1); g.strokeStyle = O; g.lineWidth = w + 8; g.stroke(); g.strokeStyle = C.bone; g.lineWidth = w; g.stroke();
        }
        circ(g, wx, wy, 18); fs(g, C.bone, 6);
        ell(g, wx + 2, wy - 26, 13, 17); fs(g, C.claw, 5);   // the thumb: a round knuckle nub (no claw)
      };
      // the far wing (behind everything, up to the right)
      wing(560, 400, 690, 190 + L, [[860, 40 + L * 1.3], [886, 200 + L * 1.1], [858, 340 + L * 0.7], [770, 440 + L * 0.3]], 640, 470, C.wingD, C.wing);
      // the tail, curled round in front of his feet to a spade tip
      g.lineCap = "round";
      const tail = () => { g.beginPath(); g.moveTo(690, 700); g.bezierCurveTo(820, 760, 760, 822, 600, 818); g.bezierCurveTo(440, 814, 300, 820, 210, 790); };
      tail(); g.strokeStyle = O; g.lineWidth = 60; g.stroke(); tail(); g.strokeStyle = C.body; g.lineWidth = 46; g.stroke();
      g.beginPath(); g.moveTo(690, 690); g.bezierCurveTo(800, 745, 760, 806, 600, 806); g.strokeStyle = C.light; g.lineWidth = 9; g.stroke();
      for (let k = 0; k < 7; k++) { const x = 640 - k * 62, y = 800 - Math.sin(k * 0.6) * 4; g.beginPath(); g.moveTo(x - 16, y - 18); g.lineTo(x - 2, y - 46); g.lineTo(x + 12, y - 18); g.closePath(); fs(g, C.belly, 5); }
      shape([[210, 790], [150, 740], [120, 800], [70, 760], [96, 826], [180, 822]], C.dark, 6);   // the spade
      // the body: chest, back, haunch
      const body = () => { g.beginPath(); g.moveTo(360, 430); g.quadraticCurveTo(300, 560, 360, 700); g.quadraticCurveTo(400, 780, 520, 785); g.lineTo(700, 780); g.quadraticCurveTo(780, 740, 760, 620); g.quadraticCurveTo(730, 480, 560, 390); g.quadraticCurveTo(480, 360, 440, 380); g.closePath(); };
      body(); g.fillStyle = C.body; g.fill();
      scales(body, 360, 400, 780, 790, 20, C.dark);
      g.save(); body(); g.clip(); g.beginPath(); g.ellipse(640, 470, 160, 70, 0.45, 0, Math.PI * 2); g.fillStyle = "rgba(255,255,255,.12)"; g.fill(); g.restore();
      body(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
      // the haunch and the back foot
      const thigh = () => { g.beginPath(); g.ellipse(640, 660, 125, 118, -0.3, 0, Math.PI * 2); };
      thigh(); g.fillStyle = C.body; g.fill(); scales(thigh, 520, 545, 770, 780, 18, C.dark);
      g.save(); thigh(); g.clip(); g.beginPath(); g.arc(600, 600, 90, Math.PI * 1.05, Math.PI * 1.7); g.strokeStyle = C.light; g.lineWidth = 14; g.stroke(); g.restore();
      thigh(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
      shape([[560, 760], [540, 800], [700, 806], [712, 770], [660, 748]], C.dark, 6);
      for (const x of [556, 606, 656]) { ell(g, x - 6, 810, 21, 15); fs(g, C.dark, 5); ell(g, x - 10, 805, 9, 5); g.fillStyle = C.body; g.fill(); }   // round toes (soft pads, no claws)
      // the gold chest plates, a row of curved scutes down the front
      const chest = () => { g.beginPath(); g.moveTo(378, 420); g.quadraticCurveTo(318, 560, 372, 700); g.quadraticCurveTo(404, 770, 470, 782); g.quadraticCurveTo(430, 640, 450, 450); g.closePath(); };
      chest(); g.fillStyle = C.belly; g.fill();
      g.save(); chest(); g.clip(); g.strokeStyle = C.bellyD; g.lineWidth = 5;
      for (let y = 450; y < 790; y += 34) { g.beginPath(); g.moveTo(300, y - 10); g.quadraticCurveTo(400, y + 16, 480, y - 4); g.stroke(); }
      g.fillStyle = "rgba(255,255,255,.28)"; g.fillRect(330, 400, 26, 400); g.restore();
      chest(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      // the front legs: strong and muscled (a shoulder, an elbow, a wrist), planted, the claws gripping the page
      for (const [dx, col] of [[-30, C.dark], [56, C.body]]) {
        const leg = () => { g.beginPath(); g.moveTo(470 + dx, 560); g.quadraticCurveTo(548 + dx, 610, 512 + dx, 690); g.quadraticCurveTo(494 + dx, 726, 506 + dx, 772); g.lineTo(546 + dx, 786); g.quadraticCurveTo(556 + dx, 808, 530 + dx, 810); g.lineTo(404 + dx, 810); g.quadraticCurveTo(388 + dx, 790, 414 + dx, 778); g.quadraticCurveTo(430 + dx, 730, 420 + dx, 680); g.quadraticCurveTo(402 + dx, 630, 420 + dx, 590); g.closePath(); };
        leg(); g.fillStyle = col; g.fill(); scales(leg, 380 + dx, 560, 560 + dx, 770, 15, dx < 0 ? C.deep : C.dark);
        g.save(); leg(); g.clip(); g.beginPath(); g.moveTo(486 + dx, 540); g.quadraticCurveTo(520 + dx, 600, 500 + dx, 660); g.strokeStyle = "rgba(255,255,255,.2)"; g.lineWidth = 12; g.stroke();
        g.beginPath(); g.moveTo(410 + dx, 784); g.lineTo(552 + dx, 784); g.strokeStyle = "rgba(0,0,0,.14)"; g.lineWidth = 10; g.stroke(); g.restore();
        leg(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
        g.beginPath(); g.moveTo(436 + dx, 690); g.quadraticCurveTo(470 + dx, 700, 500 + dx, 690); g.strokeStyle = "rgba(0,0,0,.25)"; g.lineWidth = 4; g.stroke();   // the elbow crease
        for (const k of [416, 460, 504]) { ell(g, k + dx - 4, 814, 20, 14); fs(g, col, 5); ell(g, k + dx - 8, 809, 8, 4.5); g.fillStyle = dx < 0 ? C.body : C.light; g.fill(); }   // round toes (soft pads, no claws)
      }
      // the near wing: up and back behind the neck
      wing(480, 400, 430, 130 + L, [[270, 14 + L * 1.3], [150, 100 + L * 1.1], [96, 210 + L * 0.8], [150, 330 + L * 0.4]], 400, 440, C.wing, C.wingL);
      // the neck, rising in a proud curve, gold spines down its back
      const neck = () => { g.beginPath(); g.moveTo(352, 470); g.quadraticCurveTo(330, 360, 250, 300); g.lineTo(312, 214); g.quadraticCurveTo(430, 280, 470, 410); g.closePath(); };
      for (const [x, y, a] of [[300, 212, -1.9], [344, 236, -1.6], [384, 266, -1.3], [418, 304, -1.1], [446, 344, -0.9], [490, 372, -0.8], [540, 388, -0.6], [600, 412, -0.5], [660, 450, -0.35], [712, 500, -0.2]]) {
        g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2); g.beginPath(); g.moveTo(-17, 6); g.lineTo(0, -40); g.lineTo(17, 6); g.closePath(); fs(g, C.belly, 5); g.restore();
      }
      neck(); g.fillStyle = C.body; g.fill(); scales(neck, 240, 210, 480, 470, 16, C.dark);
      g.save(); neck(); g.clip(); g.beginPath(); g.moveTo(352, 476); g.quadraticCurveTo(320, 370, 250, 304); g.lineTo(276, 290); g.quadraticCurveTo(350, 350, 382, 470); g.closePath(); g.fillStyle = C.belly; g.fill();
      g.strokeStyle = C.bellyD; g.lineWidth = 4; for (let k = 0; k < 6; k++) { const q = k / 6; g.beginPath(); g.moveTo(lerp(250, 352, q) - 4, lerp(300, 470, q) + 8); g.lineTo(lerp(276, 382, q) + 6, lerp(290, 470, q) - 6); g.stroke(); }
      g.restore();
      neck(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
      // the horns, swept back, ridged
      for (const [bx, by, tx, ty, w, col] of [[300, 196, 400, 92, 26, C.hornD], [326, 210, 446, 128, 30, C.horn]]) {
        g.beginPath(); g.moveTo(bx - w / 2, by); g.quadraticCurveTo(bx + (tx - bx) * 0.3, by - 70, tx, ty); g.quadraticCurveTo(bx + (tx - bx) * 0.55, by - 30, bx + w, by + 8); g.closePath(); fs(g, col, 6);
        g.strokeStyle = "rgba(150,120,80,.45)"; g.lineWidth = 3; for (const q of [0.25, 0.45, 0.65]) { g.beginPath(); g.moveTo(lerp(bx - w / 2, tx, q) - 2, lerp(by, ty, q) + 6); g.lineTo(lerp(bx + w, tx, q) + 2, lerp(by + 8, ty, q) - 4); g.stroke(); }
      }
      // the jaw frill: spiky fins behind the cheek
      shape([[300, 290], [356, 250], [348, 280], [392, 268], [366, 302], [400, 312], [340, 322]], C.deep, 5);
      // the head: a long strong snout, a heavy brow
      const head = () => { g.beginPath(); g.moveTo(330, 210); g.quadraticCurveTo(290, 180, 240, 196); g.quadraticCurveTo(190, 214, 150, 232); g.quadraticCurveTo(118, 246, 124, 268); g.quadraticCurveTo(130, 290, 160, 294); g.quadraticCurveTo(220, 312, 284, 312); g.quadraticCurveTo(334, 306, 346, 268); g.quadraticCurveTo(350, 230, 330, 210); g.closePath(); };
      head(); g.fillStyle = C.body; g.fill();
      g.save(); head(); g.clip();
      g.fillStyle = C.belly; g.beginPath(); g.moveTo(130, 282); g.quadraticCurveTo(220, 320, 330, 300); g.lineTo(340, 330); g.lineTo(120, 330); g.closePath(); g.fill();   // the gold under-jaw
      g.strokeStyle = C.dark; g.lineWidth = 3; for (const [x, y] of [[290, 240], [312, 262], [270, 262], [300, 284]]) { g.beginPath(); g.arc(x, y, 12, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
      g.beginPath(); g.moveTo(150, 230); g.quadraticCurveTo(220, 206, 300, 206); g.strokeStyle = C.light; g.lineWidth = 9; g.stroke();
      g.restore();
      head(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
      g.lineCap = "round";   // the mouth: closed, a calm smile line that turns up at the corner (no teeth)
      g.beginPath(); g.moveTo(134, 278); g.quadraticCurveTo(200, 296, 256, 288); g.quadraticCurveTo(270, 285, 276, 274); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      g.beginPath(); g.moveTo(268, 290); g.quadraticCurveTo(278, 286, 282, 278); g.strokeStyle = C.dark; g.lineWidth = 4; g.stroke();   // the cheek crease
      ell(g, 150, 250, 10, 7); g.fillStyle = C.deep; g.fill();   // the nostril
      // the eye: almond, a gold iris, a slit pupil, under a heavy frowning brow ridge
      g.beginPath(); g.moveTo(222, 238); g.quadraticCurveTo(250, 220, 282, 232); g.quadraticCurveTo(254, 252, 222, 238); g.closePath(); fs(g, "#ffd86a", 4.5);
      ell(g, 254, 236, 4.5, 10); g.fillStyle = O; g.fill(); circ(g, 262, 231, 3); g.fillStyle = CREAM; g.fill();
      shape([[206, 232], [240, 206], [298, 214], [292, 226], [246, 222]], C.deep, 5);
      for (const [x, y] of [[176, 226], [196, 218]]) { g.beginPath(); g.moveTo(x - 9, y + 4); g.lineTo(x, y - 14); g.lineTo(x + 9, y + 2); g.closePath(); fs(g, C.belly, 3.5); }   // nose horns
      for (const [x, y] of [[214, 310], [250, 314], [286, 312]]) { g.beginPath(); g.moveTo(x - 9, y - 4); g.lineTo(x - 2, y + 22); g.lineTo(x + 9, y - 2); g.closePath(); fs(g, C.dark, 3.5); }   // chin spikes
      // the page under him: a soft shadow
      g.globalCompositeOperation = "destination-over"; ell(g, 480, 818, 400, 18); g.fillStyle = "rgba(90,60,30,.22)"; g.fill(); g.globalCompositeOperation = "source-over";
    }, 1.0);
  }
  // a pop-up cottage (600 x 560, for 2000 world): a paper cottage, a round window, a door, a chimney (smoke live)
  const PH = { w: 600, h: 560, chim: [430, 120] };
  function popHouse() {   // the cottage: a scalloped paper-shingle roof, a chimney with a paper wisp, an attic window,
    // two windows with flower boxes, a door with its knob and a step, the folded tab glued to the page (its smoke live)
    return bake(PH.w, PH.h, (g) => {
      tab(g, 300, 552, 400, 5);
      g.beginPath(); g.moveTo(110, 548); g.lineTo(490, 548); g.strokeStyle = "rgba(122,78,50,.22)"; g.lineWidth = 8; g.stroke();
      paper(g, () => { rr(g, PH.chim[0] - 30, PH.chim[1], 60, 140, 6); }, PAP.rose, 5);
      paper(g, () => { rr(g, PH.chim[0] - 38, PH.chim[1] - 10, 76, 24, 6); }, "#c95a6a", 5);
      paper(g, () => { g.beginPath(); g.moveTo(PH.chim[0] + 6, PH.chim[1] - 14); g.bezierCurveTo(PH.chim[0] - 30, PH.chim[1] - 40, PH.chim[0] + 40, PH.chim[1] - 64, PH.chim[0] + 10, PH.chim[1] - 96); g.bezierCurveTo(PH.chim[0] + 60, PH.chim[1] - 70, PH.chim[0] + 10, PH.chim[1] - 40, PH.chim[0] + 26, PH.chim[1] - 14); g.closePath(); }, PAP.cream, 4);
      paper(g, () => { rr(g, 120, 280, 360, 268, 8); }, PAP.cream, 6);
      g.fillStyle = "#f1e2c4"; g.fillRect(400, 286, 76, 258);
      paper(g, () => { g.beginPath(); g.moveTo(80, 300); g.lineTo(300, 120); g.lineTo(520, 300); g.closePath(); }, PAP.red, 7);
      // the shingles: rows of paper scallops
      g.save(); g.beginPath(); g.moveTo(80, 300); g.lineTo(300, 120); g.lineTo(520, 300); g.closePath(); g.clip();
      g.strokeStyle = "#c2443a"; g.lineWidth = 5;
      for (let r = 0; r < 4; r++) { const y = 176 + r * 34; g.beginPath(); for (let x = 70 + (r % 2) * 20; x < 540; x += 40) { g.moveTo(x, y); g.arc(x + 20, y, 20, Math.PI, 0, true); } g.stroke(); }
      g.restore();
      paper(g, () => { g.beginPath(); g.moveTo(80, 300); g.lineTo(300, 120); g.lineTo(520, 300); g.closePath(); }, "rgba(0,0,0,0)", 7);
      circ(g, 300, 236, 26); fs(g, PAP.yel, 5); g.beginPath(); g.moveTo(274, 236); g.lineTo(326, 236); g.moveTo(300, 210); g.lineTo(300, 262); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      // the door, its knob and the step
      paper(g, () => { g.beginPath(); g.moveTo(262, 530); g.lineTo(262, 430); g.arc(300, 430, 38, Math.PI, 0); g.lineTo(338, 530); g.closePath(); }, PAP.blue, 5);
      g.strokeStyle = "#47629e"; g.lineWidth = 4; g.beginPath(); g.moveTo(300, 396); g.lineTo(300, 528); g.stroke();
      circ(g, 322, 480, 7); fs(g, GOLD, 3);
      paper(g, () => { rr(g, 246, 528, 108, 20, 5); }, PAP.stone, 5);
      // the windows and their flower boxes
      for (const x of [184, 416]) {
        paper(g, () => { rr(g, x - 42, 340, 84, 76, 10); }, PAP.yel, 5);
        g.beginPath(); g.moveTo(x - 42, 378); g.lineTo(x + 42, 378); g.moveTo(x, 340); g.lineTo(x, 416); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
        for (let k = 0; k < 5; k++) { const fx = x - 36 + k * 18, fy = 418 + (k % 2) * 4; leafAt(g, fx, fy + 6, 16, -2.2 + k * 0.3, PAP.grn, PAP.grnd); }
        for (let k = 0; k < 4; k++) { const fx = x - 30 + k * 20, fy = 414 - (k % 2) * 6; circ(g, fx, fy, 8); fs(g, [PAP.pink, PAP.yel, PAP.lilac, PAP.pink][k], 3); circ(g, fx, fy, 2.6); g.fillStyle = GOLDD; g.fill(); }
        paper(g, () => { rr(g, x - 48, 420, 96, 24, 5); }, PAP.brn, 5);
      }
    }, 1.25);
  }
  // a page fluttering up off the book's edge (360 x 480, for 1100 world): three frames of it rocking (the same page each
  // time, leaning one way then the other). A torn, stitched binding edge at its foot, a drop cap, lines of print, a tiny
  // ink moon and star, its page number; its top corner curled over (the back of the page showing) and the fold in shade
  function flutter(f) {
    return bake(360, 480, (g) => {
      const kx = [0, -0.11, 0.1][f], lw = 6;
      g.save(); g.translate(0, 470); g.transform(1, 0, kx, 1, 0, 0); g.translate(0, -470);
      const page = () => { g.beginPath(); g.moveTo(74, 466); g.quadraticCurveTo(62, 300, 78, 82); g.quadraticCurveTo(80, 64, 98, 64); g.lineTo(214, 60); g.quadraticCurveTo(252, 96, 290, 132); g.quadraticCurveTo(300, 300, 288, 466); g.closePath(); };
      page(); g.fillStyle = PAGE; g.fill();
      g.save(); page(); g.clip();
      // the bend: the right side of the page turned a little from the light
      g.fillStyle = PAGED; g.beginPath(); g.moveTo(246, 60); g.quadraticCurveTo(232, 280, 250, 480); g.lineTo(320, 480); g.lineTo(320, 60); g.closePath(); g.fill();
      // the drop cap and the lines of print
      rr(g, 98, 96, 64, 64, 10); fs(g, BURG, 4); words(g, "O", 130, 129, 48, 48, GOLDL, 700);
      g.strokeStyle = "#cdb48a"; g.lineWidth = 7;
      for (const [y, x0, x1] of [[106, 176, 222], [126, 176, 240], [148, 176, 232], [176, 98, 262], [198, 98, 250], [220, 98, 266], [242, 98, 210],
        [330, 98, 262], [352, 98, 256], [374, 98, 240]]) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); }
      // a tiny ink drawing: a crescent moon, a star and a little hill
      g.beginPath(); g.moveTo(104, 312); g.quadraticCurveTo(160, 268, 216, 300); g.quadraticCurveTo(246, 290, 262, 312); g.closePath(); g.fillStyle = "#b9c8a6"; g.fill();
      g.beginPath(); g.arc(150, 266, 17, 0, Math.PI * 2); g.moveTo(172, 261); g.arc(158, 261, 14, 0, Math.PI * 2, true); g.fillStyle = NAVY; g.fill("evenodd");
      A.star(g, 214, 272, 11, 5); g.fillStyle = GOLDD; g.fill();
      // the page number
      words(g, "12", 182, 418, 40, 26, "#a8875c", 700);
      g.restore();
      page(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
      // the curled corner: the back of the page turned over, the shadow it casts
      g.beginPath(); g.moveTo(214, 60); g.quadraticCurveTo(206, 112, 222, 136); g.quadraticCurveTo(258, 140, 290, 132); g.lineTo(214, 60); g.closePath(); g.fillStyle = "rgba(122,78,50,.18)"; g.fill();
      g.beginPath(); g.moveTo(214, 60); g.quadraticCurveTo(214, 108, 228, 124); g.quadraticCurveTo(262, 128, 290, 132); g.quadraticCurveTo(250, 104, 214, 60); g.closePath(); fs(g, PAGEE, 5);
      g.beginPath(); g.moveTo(222, 82); g.quadraticCurveTo(226, 108, 238, 116); g.strokeStyle = "#fbf1d8"; g.lineWidth = 4; g.stroke();
      // the binding edge: a torn strip with its stitches
      g.beginPath(); g.moveTo(70, 466); g.lineTo(70, 444); for (let k = 0; k <= 12; k++) g.lineTo(70 + k * 18.3, 444 + (k % 2 ? 6 : -2)); g.lineTo(292, 466); g.closePath(); fs(g, PAGEE, 5);
      for (let x = 92; x < 280; x += 36) { g.beginPath(); g.moveTo(x, 452); g.lineTo(x + 14, 456); g.strokeStyle = BURGD; g.lineWidth = 5; g.stroke(); }
      g.restore();
    }, 1.0);
  }
  // A PAGE ARCH (1700 x 1300, for 8000 world): two great pages curling up off the book either side and meeting over the
  // road, words printed on them, a gold ribbon where they meet; three frames of their flutter
  const PA = { w: 1700, h: 1300 };
  function pageArch(f) {
    return bake(PA.w, PA.h, (g) => {
      const tw = [0, 26, -18][f], th = [0, -24, 16][f];
      for (const d of [-1, 1]) {
        const X = (x) => 850 + d * (850 - x);
        const page = () => { g.beginPath(); g.moveTo(X(40), PA.h - 4); g.bezierCurveTo(X(60), 600, X(300), 120 + th, X(820 + tw), 60 + th); g.lineTo(X(890 + tw), 110 + th); g.bezierCurveTo(X(560), 260, X(440), 700, X(470), PA.h - 4); g.closePath(); };
        page(); g.fillStyle = d < 0 ? PAGE : "#f8ebcd"; g.fill();
        g.save(); page(); g.clip();
        g.strokeStyle = "rgba(122,78,50,.28)"; g.lineWidth = 9;
        for (let y = 150; y < PA.h - 150; y += 52) for (let x = 40 + (y % 4) * 12; x < 900; x += 80 + (y * 7 + x) % 40) { if (y > 560 && y < 820) continue; g.beginPath(); g.moveTo(X(x), y); g.lineTo(X(x + 44), y); g.stroke(); }
        if (d < 0) { rr(g, 120, 380, 150, 150, 14); g.fillStyle = BURG; g.fill(); words(g, "O", 195, 456, 120, 120, GOLDL); }
        // ink doodles in the margin band: a crescent moon, stars, a little tree on a hill, a curl of wave
        const ink = "#5a6a9a";
        g.beginPath(); g.arc(X(150), 680, 40, 0, Math.PI * 2); g.moveTo(X(150) + d * 18 + 34, 668); g.arc(X(150) + d * 18, 668, 34, 0, Math.PI * 2, true); g.fillStyle = ink; g.fill("evenodd");
        for (const [x, y, r] of [[250, 620, 22], [300, 740, 15], [90, 780, 13]]) { A.star(g, X(x), y, r, r * 0.45); g.fillStyle = GOLDD; g.fill(); }
        g.beginPath(); g.moveTo(X(40), 1010); g.quadraticCurveTo(X(140), 930, X(250), 1000); g.strokeStyle = ink; g.lineWidth = 10; g.stroke();
        g.beginPath(); g.moveTo(X(150), 960); g.lineTo(X(150), 880); g.stroke(); g.beginPath(); g.moveTo(X(150), 840); g.lineTo(X(150) + 34, 900); g.lineTo(X(150) - 34, 900); g.closePath(); g.fillStyle = "#6e9a52"; g.fill();
        g.beginPath(); for (let k = 0; k < 4; k++) { g.moveTo(X(60 + k * 70), 1080); g.quadraticCurveTo(X(95 + k * 70), 1050, X(130 + k * 70), 1080); } g.strokeStyle = ink; g.lineWidth = 9; g.stroke();
        g.fillStyle = "rgba(190,150,100,.22)"; g.fillRect(X(d < 0 ? 0 : 1700), 0, 1, 1);
        g.restore(); page(); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
        g.beginPath(); g.moveTo(X(90), PA.h - 4); g.bezierCurveTo(X(110), 640, X(330), 170 + th, X(820 + tw), 100 + th); g.strokeStyle = "rgba(190,150,100,.5)"; g.lineWidth = 7; g.stroke();
        // the scroll's rolled foot: the paper rolled round a wooden rod, its spiral end, the rod's turned cap
        const ry = PA.h - 78, x0 = Math.min(X(56), X(470)), x1 = Math.max(X(56), X(470));
        rr(g, x0, ry, x1 - x0, 72, 36); fs(g, PAGED, 9); g.fillStyle = PAGE; g.fillRect(x0 + 30, ry + 10, x1 - x0 - 60, 16);
        g.beginPath(); g.moveTo(x0 + 36, ry + 56); g.lineTo(x1 - 36, ry + 56); g.strokeStyle = PAGEE; g.lineWidth = 9; g.stroke();
        const ex = X(70); ell(g, ex, ry + 36, 30, 36); fs(g, PAGE, 8); g.beginPath(); for (let k = 0; k < 26; k++) { const a = k * 0.5, q = 4 + k * 1.0; g.lineTo(ex + Math.cos(a) * q * 0.8, ry + 36 + Math.sin(a) * q); } g.strokeStyle = PAGEE; g.lineWidth = 7; g.stroke();
        const kx = X(34); rr(g, kx - 20, ry + 10, 40, 52, 14); fs(g, WAL, 8); ell(g, kx, ry + 36, 12, 30); g.fillStyle = WALL2; g.fill();
      }
      // the wax seal where the pages meet, and its two ribbon tails
      for (const d of [-1, 1]) { g.beginPath(); g.moveTo(850, 170 + th); g.lineTo(850 + d * 70, 330 + th); g.lineTo(850 + d * 40, 316 + th); g.lineTo(850 + d * 30, 350 + th); g.lineTo(850 + d * 4, 190 + th); g.closePath(); fs(g, NAVY, 8); }
      g.beginPath(); for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, q = k % 2 ? 60 : 70; g.lineTo(850 + Math.cos(a) * q, 150 + th + Math.sin(a) * q); } g.closePath(); fs(g, BURG, 9);
      circ(g, 850, 150 + th, 40); g.fillStyle = BURGD; g.fill(); A.star(g, 850, 150 + th, 28, 12); g.fillStyle = "#c96470"; g.fill();
    }, 0.5);
  }
  // a satin ribbon bookmark (300 x 600, for 1000 world) rising out of the giant book's gutter and curling in the air:
  // a flat ribbon with a fold where it twists (its back in the darker tone), a forked V-cut end; the page edges at its foot
  function ribbon() {
    return bake(300, 600, (g) => {
      const RB = BURG, RD = BURGD, RL = "#c96470";
      // the lower run: up from the gutter, leaning right
      g.beginPath(); g.moveTo(128, 566); g.bezierCurveTo(120, 480, 196, 420, 190, 330); g.lineTo(240, 322); g.bezierCurveTo(248, 430, 172, 480, 178, 566); g.closePath(); fs(g, RB, 6);
      g.beginPath(); g.moveTo(150, 560); g.bezierCurveTo(146, 486, 214, 432, 214, 340); g.strokeStyle = RL; g.lineWidth = 8; g.stroke();
      // the twist: the back of the ribbon showing
      g.beginPath(); g.moveTo(190, 330); g.bezierCurveTo(184, 290, 120, 280, 92, 244); g.lineTo(140, 224); g.bezierCurveTo(170, 262, 236, 270, 240, 322); g.closePath(); fs(g, RD, 6);
      // the upper run and its forked end
      g.beginPath(); g.moveTo(92, 244); g.bezierCurveTo(70, 200, 96, 130, 128, 70); g.lineTo(146, 108); g.lineTo(176, 58); g.bezierCurveTo(152, 120, 124, 190, 140, 224); g.closePath(); fs(g, RB, 6);
      g.beginPath(); g.moveTo(106, 230); g.bezierCurveTo(92, 190, 108, 140, 132, 92); g.strokeStyle = RL; g.lineWidth = 8; g.stroke();
      // the gutter: the pages it comes out of, either side
      for (const d of [-1, 1]) { g.beginPath(); g.moveTo(152, 600); g.quadraticCurveTo(152 + d * 60, 552, 152 + d * 138, 566); g.lineTo(152 + d * 138, 600); g.closePath(); fs(g, d < 0 ? PAGE : PAGED, 5);
        g.strokeStyle = "#cdb48a"; g.lineWidth = 4; g.beginPath(); g.moveTo(152 + d * 40, 588); g.quadraticCurveTo(152 + d * 80, 572, 152 + d * 128, 580); g.stroke(); }
    }, 1.3);
  }

  // ---------- THE WINDOW SILL ----------
  // a bay of the great window (600 x 1300, for 2600 world): wall pilasters, a tall arched window of leaded panes full
  // of night sky and stars (v 1: the moon; v 2: the town's rooftops and a shooting star), the sill; stars twinkle live
  const PN = { w: 600, h: 1300, x0: 24, x1: 576, top: 60, bot: 1236 };
  const PN_TW = [];
  function pane(v) {
    const tw = []; PN_TW[v] = tw;
    return bake(PN.w, PN.h, (g) => {
      // the wall: deep blue paper with little gold stars, a dado rail, the pilasters
      g.fillStyle = NAVYD; g.fillRect(0, 40, PN.w, PN.h - 40);
      seed = 200 + v; for (let k = 0; k < 26; k++) { const x = rnd() * PN.w, y = 60 + rnd() * (PN.h - 100); if (x > PN.x0 - 20 && x < PN.x1 + 20 && y > PN.top - 40) continue; A.star(g, x, y, 7, 3); g.fillStyle = "rgba(242,193,78,.6)"; g.fill(); }
      rr(g, 0, 30, PN.w, 30, 8); fs(g, WALD, 6);
      // the window
      const win = () => { g.beginPath(); g.moveTo(PN.x0, PN.bot); g.lineTo(PN.x0, PN.top + 276); g.arc(300, PN.top + 276, 276, Math.PI, 0); g.lineTo(PN.x1, PN.bot); g.closePath(); };
      win(); g.fillStyle = "#141d3d"; g.fill();
      g.save(); win(); g.clip();
      g.fillStyle = "#1c2850"; g.fillRect(0, PN.top + 420, PN.w, PN.h); g.fillStyle = "#25336a"; g.fillRect(0, PN.top + 720, PN.w, PN.h); g.fillStyle = "#33447c"; g.fillRect(0, PN.top + 980, PN.w, PN.h);
      seed = 210 + v * 3;
      for (let k = 0; k < 60; k++) { const x = PN.x0 + rnd() * 552, y = PN.top + rnd() * 1100; circ(g, x, y, 1.6 + rnd() * 2.2); g.fillStyle = rnd() < 0.3 ? "#ffe9a8" : "#fffaf3"; g.fill(); if (k % 7 === 0) tw.push([x, y]); }
      if (v === 1) {   // the moon: full and round, flat, its far side a shade deeper, craters with lit rims, pale rings round it
        for (const [r, c] of [[178, "#2b3a70"], [150, "#34477e"]]) { circ(g, 300, 720, r); g.strokeStyle = c; g.lineWidth = 14; g.stroke(); }
        circ(g, 300, 720, 118); g.fillStyle = "#fff1c4"; g.fill();
        g.beginPath(); g.arc(300, 720, 118, -1.1, 2.0); g.arc(276, 698, 112, 2.0, -1.1, true); g.fillStyle = "#f0dca0"; g.fill();
        for (const [x, y, r] of [[262, 690, 24], [334, 752, 19], [320, 668, 12], [276, 770, 14], [352, 708, 9]]) { circ(g, x, y, r); g.fillStyle = "#e4cc8a"; g.fill(); g.beginPath(); g.arc(x, y, r, 0.2, 1.9); g.strokeStyle = "#fff6d8"; g.lineWidth = 4; g.stroke(); }
        circ(g, 300, 720, 118); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      }
      if (v === 2) {   // far rooftops and a shooting star
        g.beginPath(); g.moveTo(PN.x0, PN.bot); for (const [x, y] of [[80, 960], [140, 960], [140, 900], [200, 900], [200, 940], [260, 940], [290, 880], [320, 940], [380, 940], [380, 900], [440, 900], [440, 970], [520, 970]]) g.lineTo(x, y); g.lineTo(PN.x1, PN.bot); g.closePath(); g.fillStyle = "#1c2750"; g.fill();
        for (const [x, y] of [[160, 920], [410, 920], [220, 958]]) { rr(g, x, y, 16, 18, 3); g.fillStyle = AMBER; g.fill(); }
        g.beginPath(); g.moveTo(400, 260); g.lineTo(220, 360); g.strokeStyle = "#c9c2a8"; g.lineWidth = 7; g.stroke(); A.star(g, 400, 260, 20, 8); g.fillStyle = "#fff6c9"; g.fill();
      }
      // the leading: a gold lattice of panes
      g.strokeStyle = "rgba(201,143,46,.95)"; g.lineWidth = 7;
      for (const x of [162, 300, 438]) { g.beginPath(); g.moveTo(x, PN.top - 120); g.lineTo(x, PN.bot); g.stroke(); }
      for (let y = PN.top + 276; y < PN.bot; y += 150) { g.beginPath(); g.moveTo(PN.x0, y); g.lineTo(PN.x1, y); g.stroke(); }
      g.beginPath(); g.arc(300, PN.top + 276, 138, Math.PI, 0); g.stroke();
      g.restore();
      win(); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = WALL2; g.lineWidth = 8; g.stroke();
            // the sill and the apron under it
      rr(g, -6, PN.bot - 10, PN.w + 12, 40, 10); fs(g, "#efe3cc", 7);
      rr(g, 0, PN.bot + 30, PN.w, PN.h - PN.bot - 30, 0); fs(g, WAL, 0);
      rr(g, 80, PN.bot + 50, PN.w - 160, PN.h - PN.bot - 80, 8); g.strokeStyle = WALL2; g.lineWidth = 4; g.stroke();
    }, 0.85);
  }
  // a velvet curtain with a gold tassel tie-back and a pelmet (500 x 1500, for 2800 world)
  function curtain() {
    return bake(500, 1500, (g) => {
      const c = () => { g.beginPath(); g.moveTo(40, 120); g.lineTo(460, 120); g.quadraticCurveTo(380, 600, 300, 760); g.quadraticCurveTo(420, 1100, 470, 1490); g.lineTo(40, 1490); g.closePath(); };
      c(); g.fillStyle = INDIGO; g.fill();
      g.save(); c(); g.clip(); for (const x of [110, 200, 290, 380]) { g.beginPath(); g.moveTo(x, 120); g.quadraticCurveTo(x - 60 + (x - 40) * 0.1, 760, x, 1490); g.strokeStyle = "rgba(15,25,60,.35)"; g.lineWidth = 26; g.stroke(); g.strokeStyle = "rgba(255,255,255,.08)"; g.lineWidth = 10; g.beginPath(); g.moveTo(x + 24, 120); g.quadraticCurveTo(x - 36, 760, x + 24, 1490); g.stroke(); } g.restore();
      c(); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
      rr(g, 20, 40, 460, 100, 20); fs(g, BURG, 8); for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(60 + k * 76, 140, 38, 0, Math.PI); g.fillStyle = BURG; g.fill(); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); circ(g, 60 + k * 76, 186, 10); fs(g, GOLD, 4); }
      g.beginPath(); g.moveTo(20, 84); g.lineTo(480, 84); g.strokeStyle = GOLD; g.lineWidth = 8; g.stroke();
      g.beginPath(); g.moveTo(250, 740); g.quadraticCurveTo(320, 790, 400, 760); g.strokeStyle = O; g.lineWidth = 20; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 11; g.stroke();
      circ(g, 400, 770, 26); fs(g, GOLD, 6); g.beginPath(); g.moveTo(380, 790); g.lineTo(370, 900); g.lineTo(430, 900); g.lineTo(420, 790); g.closePath(); fs(g, GOLDL, 6);
      for (let x = 378; x <= 422; x += 11) { g.beginPath(); g.moveTo(x, 860); g.lineTo(x, 900); g.strokeStyle = GOLDD; g.lineWidth = 4; g.stroke(); }
    }, 0.8);
  }
  // potted plants for the sill (400 x 600, for 1400 world): v 0 a trailing vine, v 1 a little orange tree (props.js
  // orange: a dimpled peel, a stem star and a leaf), its crown built of pointed leaves on lobed clumps; both in a
  // terracotta pot (props.js fern-pot) with a rolled rim, a painted band of cream flowers, on a saucer
  function leafAt(g, x, y, l, a, c, cd) {   // one pointed leaf with its midrib
    g.save(); g.translate(x, y); g.rotate(a);
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.45, -l * 0.34, l, 0); g.quadraticCurveTo(l * 0.45, l * 0.34, 0, 0); g.closePath(); fs(g, c, Math.max(2, l * 0.07));
    g.beginPath(); g.moveTo(l * 0.1, 0); g.lineTo(l * 0.8, 0); g.strokeStyle = cd; g.lineWidth = Math.max(1.5, l * 0.05); g.stroke(); g.restore();
  }
  function orangeAt(g, x, y, r) {
    circ(g, x, y, r); g.fillStyle = "#e0893a"; g.fill();
    g.beginPath(); g.arc(x, y, r, -0.7, 2.4); g.arc(x - r * 0.28, y - r * 0.24, r * 0.92, 2.4, -0.7, true); g.fillStyle = "#c26f2b"; g.fill();
    g.beginPath(); g.ellipse(x - r * 0.38, y - r * 0.3, r * 0.34, r * 0.22, -0.7, 0, Math.PI * 2); g.fillStyle = "#eeab5e"; g.fill();
    for (const [dx, dy] of [[-0.3, 0.3], [0.2, 0.1], [0.4, 0.45], [-0.05, 0.55]]) { circ(g, x + dx * r, y + dy * r, r * 0.06); g.fillStyle = "#b8662a"; g.fill(); }
    circ(g, x, y, r); g.strokeStyle = O; g.lineWidth = Math.max(2, r * 0.13); g.stroke();
    A.star(g, x + r * 0.1, y - r * 0.86, r * 0.22, r * 0.1); g.fillStyle = "#5d8a50"; g.fill();
    leafAt(g, x + r * 0.12, y - r * 0.9, r * 0.9, -0.5, "#6e9a52", "#4f7a45");
  }
  function cherryAt(g, x, y, r) {   // a pair of cherries on stems joined at the top, with a leaf (props.js cherry)
    const lw = Math.max(2, r * 0.16);
    g.beginPath(); g.moveTo(x - r * 0.95, y - r * 0.3); g.quadraticCurveTo(x - r * 0.7, y - r * 1.6, x + r * 0.1, y - r * 2.2); g.moveTo(x + r * 0.95, y - r * 0.2); g.quadraticCurveTo(x + r * 0.6, y - r * 1.4, x + r * 0.1, y - r * 2.2); g.strokeStyle = O; g.lineWidth = lw * 2.4; g.stroke(); g.strokeStyle = "#7a8a3a"; g.lineWidth = lw; g.stroke();
    leafAt(g, x + r * 0.1, y - r * 2.2, r * 1.5, -0.4, "#6e9a52", "#4f7a45");
    for (const d of [-1, 1]) { const cx = x + d * r * 0.95, cy = y + (d > 0 ? r * 0.1 : 0);
      circ(g, cx, cy, r); g.fillStyle = "#c8313c"; g.fill(); g.beginPath(); g.arc(cx, cy, r, -0.6, 2.4); g.arc(cx - r * 0.25, cy - r * 0.2, r * 0.9, 2.4, -0.6, true); g.fillStyle = "#9e2230"; g.fill();
      g.beginPath(); g.ellipse(cx - r * 0.38, cy - r * 0.36, r * 0.26, r * 0.15, -0.7, 0, Math.PI * 2); g.fillStyle = "#e06470"; g.fill(); circ(g, cx, cy, r); g.strokeStyle = O; g.lineWidth = lw; g.stroke(); }
  }
  function sillPot(g) {
    ell(g, 200, 588, 128, 12); fs(g, "#a95f3c", 6); ell(g, 200, 582, 116, 9); g.fillStyle = "#c9774f"; g.fill();
    const pot = () => { g.beginPath(); g.moveTo(118, 430); g.lineTo(282, 430); g.lineTo(262, 578); g.quadraticCurveTo(200, 586, 138, 578); g.closePath(); };
    pot(); g.fillStyle = "#c9774f"; g.fill();
    g.save(); pot(); g.clip(); g.fillStyle = "#a95f3c"; g.beginPath(); g.moveTo(236, 430); g.lineTo(290, 430); g.lineTo(270, 590); g.lineTo(222, 590); g.closePath(); g.fill();
    g.fillStyle = "#dd9670"; g.fillRect(134, 440, 16, 130);
    for (let k = 0; k < 5; k++) { const x = 146 + k * 27, y = 504; for (let q = 0; q < 5; q++) { const a = q / 5 * Math.PI * 2 - Math.PI / 2; circ(g, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 4.6); g.fillStyle = "#f4e6cf"; g.fill(); } circ(g, x, y, 3.4); g.fillStyle = "#e8a33a"; g.fill(); }
    g.restore(); pot(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
    rr(g, 104, 402, 192, 40, 12); fs(g, "#c9774f", 6); g.fillStyle = "#dd9670"; g.fillRect(114, 408, 172, 9); g.fillStyle = "#a95f3c"; g.fillRect(114, 428, 172, 8);
    rr(g, 104, 402, 192, 40, 12); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
  }
  function plant(v) {
    return bake(400, 600, (g) => {
      shadow(g, 200, 594, 150, 6);
      if (v === 0) { for (let k = 0; k < 9; k++) { const a = -Math.PI * (0.1 + k * 0.1); g.beginPath(); g.moveTo(200, 400); g.quadraticCurveTo(200 + Math.cos(a) * 120, 400 + Math.sin(a) * 260, 200 + Math.cos(a) * 190, 420 + Math.sin(a) * 200); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = k % 2 ? LEAF : LEAFD; g.lineWidth = 5; g.stroke();
          for (let q = 1; q < 6; q++) { const t = q / 6, px = 200 + Math.cos(a) * 190 * t, py = 400 + Math.sin(a) * 230 * t; ell(g, px, py, 24 * (1 - t * 0.5), 9, a + 1); fs(g, k % 2 ? LEAF : "#86cf6e", 3); } } }
      else {
        g.beginPath(); g.moveTo(190, 420); g.quadraticCurveTo(186, 330, 196, 250); g.lineTo(208, 250); g.quadraticCurveTo(204, 330, 212, 420); g.closePath(); fs(g, WAL, 5);
        g.beginPath(); g.moveTo(200, 300); g.quadraticCurveTo(160, 280, 140, 250); g.moveTo(203, 290); g.quadraticCurveTo(240, 270, 262, 240); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = WAL; g.lineWidth = 6; g.stroke();
        // three lobed clumps of deep leaf behind, then pointed leaves all over them, then the oranges
        for (const [cx, cy, r] of [[200, 170, 96], [124, 236, 70], [276, 228, 72]]) { g.beginPath(); for (let k = 0; k <= 10; k++) { const a = k / 10 * Math.PI * 2, a2 = (k + 0.5) / 10 * Math.PI * 2; const p = [cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.86]; if (!k) g.moveTo(p[0], p[1]); else g.quadraticCurveTo(cx + Math.cos(a2 - Math.PI / 10) * r * 1.2, cy + Math.sin(a2 - Math.PI / 10) * r * 1.03, p[0], p[1]); } g.closePath(); fs(g, "#4f7a45", 6); }
        seed = 31;
        for (let k = 0; k < 34; k++) { const q = rnd(), cl = [[200, 170, 90], [124, 236, 62], [276, 228, 64]][k % 3], a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * cl[2] * 0.85;
          leafAt(g, cl[0] + Math.cos(a) * d, cl[1] + Math.sin(a) * d * 0.86, 34 + q * 14, a + 0.4, q < 0.5 ? "#6e9a52" : "#97b872", "#4f7a45"); }
        for (const [x, y, r] of [[156, 176, 24], [246, 150, 24], [214, 236, 22], [112, 262, 21], [292, 246, 22], [190, 112, 19]]) orangeAt(g, x, y, r);
      }
      sillPot(g);
    }, 1.0);
  }
  // a brass telescope on a wooden tripod, looking out at the stars (500 x 700, for 1700 world)
  function telescope() {
    return bake(500, 700, (g) => {
      shadow(g, 250, 692, 190, 8);
      for (const [x1] of [[90], [410], [250]]) { g.beginPath(); g.moveTo(250, 380); g.lineTo(x1, 690); g.strokeStyle = O; g.lineWidth = 24; g.stroke(); g.strokeStyle = WAL; g.lineWidth = 14; g.stroke(); }
      circ(g, 250, 380, 26); fs(g, GOLDD, 5);
      g.save(); g.translate(250, 360); g.rotate(-0.6);
      rr(g, -190, -34, 230, 68, 20); fs(g, GOLD, 7); rr(g, 30, -44, 180, 88, 22); fs(g, GOLDL, 7); rr(g, 200, -54, 40, 108, 14); fs(g, GOLDD, 7);
      rr(g, -230, -20, 50, 40, 10); fs(g, NAVY, 5); for (const x of [-120, 60, 140]) { g.beginPath(); g.moveTo(x, -40); g.lineTo(x, 40); g.strokeStyle = GOLDD; g.lineWidth = 6; g.stroke(); }
      g.restore();
    }, 1.0);
  }
  // a paper plane (300 x 160, for 900 world)
  function plane() {
    return bake(300, 160, (g) => {
      g.beginPath(); g.moveTo(290, 70); g.lineTo(10, 20); g.lineTo(110, 80); g.closePath(); fs(g, CREAM, 5);
      g.beginPath(); g.moveTo(290, 70); g.lineTo(110, 80); g.lineTo(60, 150); g.closePath(); fs(g, "#efe3cc", 5);
      g.beginPath(); g.moveTo(290, 70); g.lineTo(130, 96); g.lineTo(110, 80); g.closePath(); fs(g, "#d9c8a8", 4);
      A.star(g, 130, 52, 14, 6); g.fillStyle = GOLD; g.fill();
    }, 1.6);
  }

  // ---------- THE GRANDFATHER CLOCK ----------
  // (1000 x 1500, at 0.95, for 6000 world; redrawn squat in the Mr. Picky pass so its dial and crown stay in view as you
  // come and drive through, instead of only its legs): a walnut moon-dial clock in the style of Spot of Tea's own: bracket
  // feet, a wide plinth with the arch you drive through (a gold frame and keystone, carved pilasters with rosettes, a
  // "Tick Tock" plaque), the trunk with its glass door (the brass weights on their chains; the pendulum swings live), the
  // hood with its turned columns and a square brass dial plate (the real time, live, with a ring of tiny moon phases),
  // the painted night lunette over it (a gold moon and stars), the scroll top and its gold finials
  const CK = { w: 1000, h: 1500, arch: { hw: 340, spring: 1190, rise: 170 }, pivot: [500, 560], rod: 190, door: [320, 535, 680, 850], dial: [500, 356, 128] };
  function clock() {
    return bake(CK.w, CK.h, (g) => {
      const C = 500, R = (x, y, w, h, f, r, lw) => { rr(g, x, y, w, h, r == null ? 10 : r); fs(g, f, lw == null ? 8 : lw); };
      // the feet and the base moulding
      for (const x of [40, 860]) { g.beginPath(); g.moveTo(x, 1436); g.lineTo(x + 100, 1436); g.lineTo(x + 100, 1496); g.quadraticCurveTo(x + 50, 1460, x, 1496); g.closePath(); fs(g, WALD, 7); }
      R(16, 1396, 968, 48, WALL2, 12);
      g.fillStyle = "rgba(255,255,255,.22)"; g.fillRect(30, 1404, 940, 8);
      // the plinth, its grain, the carved pilasters either side of the arch
      R(36, 896, 928, 510, WAL, 10, 10);
      g.save(); rr(g, 36, 896, 928, 510, 10); g.clip(); grain(g, 36, 906, 928, 490, "rgba(60,30,15,.2)", 8, 4); g.restore();
      for (const x of [56, 874]) {
        R(x, 930, 70, 450, WALD, 12, 6);
        g.save(); rr(g, x, 930, 70, 450, 12); g.clip(); for (let k = 0; k < 3; k++) { g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(x + 12 + k * 18, 930, 6, 450); } g.restore();
        circ(g, x + 35, 980, 24); fs(g, GOLD, 5); circ(g, x + 35, 980, 9); fs(g, GOLDD, 3);
        for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; ell(g, x + 35 + Math.cos(a) * 15, 980 + Math.sin(a) * 15, 6, 4, a); g.fillStyle = GOLDL; g.fill(); }
        R(x - 8, 1350, 86, 36, WALL2, 8, 5);
      }
      // the arch's gold frame (a bead moulding round it) and its keystone
      const A2 = CK.arch;
      g.beginPath(); g.moveTo(C - A2.hw - 32, 1400); g.lineTo(C - A2.hw - 32, A2.spring); g.ellipse(C, A2.spring, A2.hw + 32, A2.rise + 32, 0, Math.PI, 0); g.lineTo(C + A2.hw + 32, 1400); g.closePath(); fs(g, GOLD, 9);
      for (let k = 0; k <= 14; k++) { const a = Math.PI + k * Math.PI / 14; circ(g, C + Math.cos(a) * (A2.hw + 16), A2.spring + Math.sin(a) * (A2.rise + 16), 6); g.fillStyle = GOLDD; g.fill(); }
      for (const d of [-1, 1]) for (let y = A2.spring + 30; y < 1390; y += 40) { circ(g, C + d * (A2.hw + 16), y, 6); g.fillStyle = GOLDD; g.fill(); }
      g.beginPath(); g.moveTo(C - 44, A2.spring - A2.rise - 56); g.lineTo(C + 44, A2.spring - A2.rise - 56); g.lineTo(C + 28, A2.spring - A2.rise + 8); g.lineTo(C - 28, A2.spring - A2.rise + 8); g.closePath(); fs(g, GOLDL, 7);
      circ(g, C, A2.spring - A2.rise - 26, 10); g.fillStyle = GOLDD; g.fill();
      // the plaque over the arch, with a little carved swag either side
      R(C - 130, 908, 260, 44, CREAM, 14, 5); words(g, "Tick Tock", C, 930, 210, 30, BURGD);
      for (const d of [-1, 1]) { g.beginPath(); g.moveTo(C + d * 140, 920); g.quadraticCurveTo(C + d * 220, 960, C + d * 300, 918); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = HONEY; g.lineWidth = 6; g.stroke(); circ(g, C + d * 300, 918, 10); fs(g, GOLD, 4); }
      // the waist moulding, the trunk
      R(60, 852, 880, 52, WALL2, 12);
      g.fillStyle = "rgba(255,255,255,.22)"; g.fillRect(74, 860, 852, 8);
      R(176, 520, 648, 344, WAL, 10, 10);
      g.save(); rr(g, 176, 520, 648, 344, 10); g.clip(); grain(g, 176, 528, 648, 330, "rgba(60,30,15,.2)", 6, 9); g.fillStyle = "rgba(40,20,10,.18)"; g.fillRect(724, 520, 100, 344); g.restore();
      for (const x of [214, 786]) { circ(g, x, 690, 22); fs(g, GOLD, 5); circ(g, x, 690, 8); fs(g, GOLDD, 3); }
      // the glass door: dark inside, the weights on their chains, a gold bead frame
      const [dx0, dy0, dx1, dy1] = CK.door, dr = (dx1 - dx0) / 2, door = () => { g.beginPath(); g.moveTo(dx0, dy1); g.lineTo(dx0, dy0 + dr); g.arc((dx0 + dx1) / 2, dy0 + dr, dr, Math.PI, 0); g.lineTo(dx1, dy1); g.closePath(); };
      door(); g.fillStyle = "#3a2418"; g.fill();
      for (const [x, y] of [[400, 760], [600, 800]]) { g.beginPath(); g.moveTo(x, 560); g.lineTo(x, y - 70); g.strokeStyle = GOLDD; g.lineWidth = 5; g.setLineDash([10, 7]); g.stroke(); g.setLineDash([]); R(x - 24, y - 70, 48, 110, GOLD, 16, 6); g.fillStyle = "rgba(255,255,255,.3)"; g.fillRect(x - 14, y - 62, 7, 92); }
      door(); g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 11; g.stroke();
      // the hood: turned columns, the dial plate with its corner spandrels
      R(110, 520, 780, 36, WALL2, 12);
      R(140, 150, 720, 380, WAL, 12, 10);
      g.save(); rr(g, 140, 150, 720, 380, 12); g.clip(); grain(g, 140, 156, 720, 370, "rgba(60,30,15,.18)", 5, 13); g.restore();
      for (const x of [178, 822]) {
        R(x - 22, 176, 44, 340, OAK, 10, 6);
        for (const y of [250, 346, 440]) { ell(g, x, y, 28, 10); fs(g, HONEY, 4); }
        circ(g, x, 180, 24); fs(g, GOLD, 5); circ(g, x, 512, 24); fs(g, GOLD, 5);
      }
      const [cx, cy, cr] = CK.dial;
      R(cx - cr - 46, cy - cr - 46, (cr + 46) * 2, (cr + 46) * 2, GOLD, 16, 8);
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {   // the spandrels: a little gold scroll in each corner
        const x = cx + a * (cr + 22), y = cy + b * (cr + 22);
        g.beginPath(); g.moveTo(x, y - b * 18); g.quadraticCurveTo(x - a * 18, y, x, y + b * 4); g.quadraticCurveTo(x + a * 6, y - b * 6, x + a * 18, y); g.strokeStyle = GOLDD; g.lineWidth = 5; g.stroke();
        circ(g, x, y, 6); g.fillStyle = GOLDD; g.fill();
      }
      // a ring of tiny moon phases round the dial
      for (let k = 0; k < 8; k++) { const a = -Math.PI / 2 + k * Math.PI / 4, x = cx + Math.cos(a) * (cr + 30), y = cy + Math.sin(a) * (cr + 30); if (Math.abs(Math.cos(a)) > 0.95 || Math.abs(Math.sin(a)) > 0.95) continue; circ(g, x, y, 9); g.fillStyle = "#fff1c4"; g.fill(); circ(g, x + 5, y - 2, 7); g.fillStyle = GOLD; g.fill(); }
      // the scroll top: a broken pediment, the painted night lunette between its scrolls, the gold finials
      R(100, 118, 800, 44, WALD, 12, 8);
      g.beginPath(); g.arc(C, 132, 116, Math.PI, 0); g.closePath(); fs(g, NAVY, 8);
      g.save(); g.beginPath(); g.arc(C, 132, 112, Math.PI, 0); g.closePath(); g.clip();
      circ(g, C + 36, 76, 34); g.fillStyle = "#fff1c4"; g.fill(); circ(g, C + 52, 68, 30); g.fillStyle = NAVY; g.fill();
      for (const [x, y, r] of [[C - 70, 92, 12], [C - 26, 52, 9], [C + 84, 112, 8], [C - 60, 124, 6]]) { A.star(g, x, y, r, r * 0.45); g.fillStyle = GOLDL; g.fill(); }
      g.restore();
      g.beginPath(); g.arc(C, 132, 116, Math.PI, 0); g.strokeStyle = GOLD; g.lineWidth = 6; g.stroke();
      for (const d of [-1, 1]) { g.beginPath(); g.moveTo(C + d * 380, 120); g.bezierCurveTo(C + d * 380, 40, C + d * 220, 70, C + d * 150, 60); g.strokeStyle = O; g.lineWidth = 40; g.stroke(); g.strokeStyle = WAL; g.lineWidth = 26; g.stroke(); circ(g, C + d * 150, 60, 22); fs(g, GOLD, 6); }
      A.star(g, C, 30, 24, 11); fs(g, GOLDL, 5);
      for (const [x, y, r] of [[124, 90, 24], [876, 90, 24]]) { rr(g, x - 10, y + r - 4, 20, 26, 6); fs(g, GOLDD, 5); circ(g, x, y, r); fs(g, GOLD, 7); circ(g, x - r * 0.3, y - r * 0.3, r * 0.25); g.fillStyle = "rgba(255,255,255,.6)"; g.fill(); }
      // cut the arch out of the plinth
      g.globalCompositeOperation = "destination-out"; g.fillStyle = "#000";
      g.beginPath(); g.moveTo(C - A2.hw, CK.h + 1); g.lineTo(C - A2.hw, A2.spring); g.ellipse(C, A2.spring, A2.hw, A2.rise, 0, Math.PI, 0); g.lineTo(C + A2.hw, CK.h + 1); g.closePath(); g.fill();
      g.globalCompositeOperation = "source-over";
    }, 0.95);
  }

  // ---------- the obstacles' pictures ----------
  function pencilEnd(c) {   // a pencil seen end-on as it rolls (its cut end): a painted hexagon rim in two facet tones,
    // the pale wood inside with its growth rings, the dark graphite lead in the middle
    return bake(200, 200, (g) => {
      const col = [["#ffd45e", "#f0b83a", "#d99a2a"], [BURG, BURGD, "#6e2632"], ["#5a78b8", "#435f99", "#33497a"], [GREENL, GREEN, "#2f5a3e"]][c];
      const hex = (r) => { g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6; g.lineTo(100 + Math.cos(a) * r, 100 + Math.sin(a) * r); } g.closePath(); };
      hex(92); g.fillStyle = col[0]; g.fill();
      for (let k = 0; k < 6; k++) { if (k === 3 || k === 4) continue; const a0 = k * Math.PI / 3 + Math.PI / 6, a1 = a0 + Math.PI / 3;   // the facets: lit upper-left, darker lower-right
        g.beginPath(); g.moveTo(100, 100); g.lineTo(100 + Math.cos(a0) * 92, 100 + Math.sin(a0) * 92); g.lineTo(100 + Math.cos(a1) * 92, 100 + Math.sin(a1) * 92); g.closePath(); g.fillStyle = col[1]; g.fill(); }
      g.strokeStyle = col[2]; g.lineWidth = 4; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6; g.beginPath(); g.moveTo(100 + Math.cos(a) * 66, 100 + Math.sin(a) * 66); g.lineTo(100 + Math.cos(a) * 90, 100 + Math.sin(a) * 90); g.stroke(); }   // the facet edges
      hex(92); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      // the wood: a pale hexagon a little inside the paint, a darker ring, a lit upper-left
      hex(66); g.fillStyle = "#f0dcb8"; g.fill(); g.strokeStyle = col[2]; g.lineWidth = 5; g.stroke();
      g.save(); hex(64); g.clip(); g.beginPath(); g.moveTo(180, 20); g.lineTo(20, 180); g.lineTo(200, 200); g.closePath(); g.fillStyle = "#dcbc8c"; g.fill(); g.restore();   // the wood's shaded lower-right half
      hex(42); g.strokeStyle = "#c9a06a"; g.lineWidth = 4; g.stroke();   // a growth ring, following the hexagon
      // the graphite lead: small and dark, a flat lighter top-left
      circ(g, 100, 100, 17); fs(g, "#3e3e48", 5); g.beginPath(); g.arc(100, 100, 12.5, Math.PI * 0.75, Math.PI * 1.75); g.closePath(); g.fillStyle = "#62626e"; g.fill();
    });
  }
  // a standing domino (200 x 380): ivory, navy or burgundy, its side thickness showing on the right, a raised rim round
  // a lighter face, a brass divider with a pin, its drilled pips (ivory 3|5 in ink, navy 6|2 in cream, burgundy 4|1 in gold)
  const PIPS = { 1: [[0.5, 0.5]], 2: [[0.25, 0.25], [0.75, 0.75]], 3: [[0.25, 0.25], [0.5, 0.5], [0.75, 0.75]], 4: [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]],
    5: [[0.25, 0.25], [0.75, 0.25], [0.5, 0.5], [0.25, 0.75], [0.75, 0.75]], 6: [[0.25, 0.2], [0.75, 0.2], [0.25, 0.5], [0.75, 0.5], [0.25, 0.8], [0.75, 0.8]] };
  function dominoArt(c) {
    return bake(200, 380, (g) => {
      const [side, rim, face, pip, pipd] = [[PAGEE, "#efe2c4", "#fbf3e0", "#4a3428", "#2e2018"], [NAVYD, "#2a3d6e", INDIGO, "#f4e6cf", "#cdbb98"], [BURGD, "#9c3c47", "#bd5560", GOLDL, GOLDD]][c];
      const pair = [[3, 5], [6, 2], [4, 1]][c];
      rr(g, 30, 12, 158, 362, 26); fs(g, side, 8);
      for (let y = 60; y < 340; y += 56) { g.beginPath(); g.moveTo(178, y); g.lineTo(178, y + 26); g.strokeStyle = "rgba(40,20,20,.16)"; g.lineWidth = 5; g.stroke(); }
      rr(g, 12, 10, 160, 362, 26); fs(g, rim, 8);
      rr(g, 26, 24, 132, 334, 18); g.fillStyle = face; g.fill();
      g.beginPath(); g.moveTo(26, 340); g.lineTo(26, 44); g.quadraticCurveTo(26, 24, 46, 24); g.lineTo(140, 24); g.lineTo(140, 36); g.lineTo(52, 36); g.quadraticCurveTo(38, 36, 38, 50); g.lineTo(38, 340); g.closePath(); g.fillStyle = "rgba(255,250,240,.22)"; g.fill();
      rr(g, 22, 182, 140, 16, 8); fs(g, GOLD, 4); g.fillStyle = GOLDL; g.fillRect(30, 185, 124, 4); circ(g, 92, 190, 12); fs(g, GOLDL, 4); circ(g, 92, 190, 4); g.fillStyle = GOLDD; g.fill();
      pair.forEach((n, half) => { for (const [a, b] of PIPS[n]) { const x = 36 + 112 * a, y = 34 + 162 * half + 140 * b;
        circ(g, x, y, 15); g.fillStyle = pip; g.fill(); g.beginPath(); g.arc(x, y, 15, Math.PI * 0.95, Math.PI * 1.75); g.arc(x + 2, y + 3, 12, Math.PI * 1.75, Math.PI * 0.95, true); g.closePath(); g.fillStyle = pipd; g.fill(); } });
    }, 1.4);
  }
  function eraserArt() {   // a big pink eraser with a blue paper sleeve round its middle
    return bake(420, 260, (g) => {
      rr(g, 20, 40, 380, 200, 40); fs(g, "#ff9fb2", 8);
      g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(50, 56, 320, 18);
      g.beginPath(); g.moveTo(130, 34); g.lineTo(330, 34); g.lineTo(330, 246); g.lineTo(130, 246); g.closePath(); fs(g, "#5a78b8", 7);
      g.beginPath(); g.moveTo(130, 70); g.lineTo(330, 70); g.moveTo(130, 210); g.lineTo(330, 210); g.strokeStyle = GOLD; g.lineWidth = 6; g.stroke();
      words(g, "Oops!", 230, 142, 170, 56, CREAM);
    }, 1.4);
  }
  function cupArt() {   // the giant teacup on the floor: the house teacup (props.js), on its saucer
    return bake(300, 240, (g) => {
      shadow(g, 146, 234, 128, 6);
      g.save(); g.translate(142, 228); g.scale(6.5, 6.5); houseCup(g); g.restore();
    }, 1.4);
  }

  // ---------- the far view: the library at night ----------
  let sky = null, now = 0, TR = null, WW = {}, SPR = null, DPRn = 1, alt = 0, inTunnel = false;
  const FLOORFAR = "#5e3a2a";
  function bakeSky(W, H, horizon, DPR) {
    const w = Math.max(1000, Math.round(W * 1.3)), h = Math.round(H * 0.36);
    const grad = A.bake((W + 40) * DPR, (horizon + 40) * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, (horizon + 40) * DPR);
      gr.addColorStop(0, "#111833"); gr.addColorStop(0.4, "#1e2852"); gr.addColorStop(0.78, "#34366a"); gr.addColorStop(1, "#6a4c62");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, (horizon + 40) * DPR);
    }, 1);
    const lamps = [[], [], []], stars = [];
    const layer = (top, fill, line, extra, res) => A.bake(w * DPR, h * DPR, (c) => {
      c.scale(DPR, DPR); c.lineJoin = "round"; c.lineCap = "round";
      c.beginPath(); c.moveTo(0, h + 2); for (let x = 0; x <= w; x += 4) c.lineTo(x, top(x)); c.lineTo(w, h + 2); c.closePath(); c.fillStyle = fill; c.fill();
      if (extra) { c.save(); c.clip(); extra(c); c.restore(); }
      c.beginPath(); for (let x = -4; x <= w + 4; x += 4) c.lineTo(x, top(x)); c.strokeStyle = line; c.lineWidth = 2; c.stroke();
    }, res || 1);
    // a little lamp on a bookcase top (standing at base y): a brass foot and stem, a pale-yellow outlined shade, its bulb
    const deskLamp = (c, x, y) => {
      c.fillStyle = "#c98f2e"; c.beginPath(); c.ellipse(x, y - 1.5, 6, 2.2, 0, 0, Math.PI * 2); c.fill(); c.fillRect(x - 1.2, y - 9, 2.4, 8);
      c.beginPath(); c.moveTo(x - 5, y - 18); c.lineTo(x + 5, y - 18); c.lineTo(x + 9, y - 9); c.lineTo(x - 9, y - 9); c.closePath(); c.fillStyle = "#ffe9a0"; c.fill(); c.strokeStyle = "#7a4e32"; c.lineWidth = 1.6; c.stroke();
      c.fillStyle = "#f2c14e"; c.fillRect(x - 8.2, y - 11.4, 16.4, 2.2); c.fillStyle = "#ffd86a"; c.beginPath(); c.arc(x, y - 8.6, 2, 0, Math.PI); c.fill();
    };
    // a wall sconce under a cornice (hung from y): a brass bracket, a pale-yellow outlined tulip shade
    const sconce = (c, x, y) => {
      c.fillStyle = "#c98f2e"; c.fillRect(x - 1.5, y, 3, 6); c.beginPath(); c.arc(x, y + 6, 3, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.moveTo(x - 6, y + 8); c.lineTo(x + 6, y + 8); c.lineTo(x + 9, y + 18); c.quadraticCurveTo(x, y + 21, x - 9, y + 18); c.closePath(); c.fillStyle = "#ffe9a0"; c.fill(); c.strokeStyle = "#7a4e32"; c.lineWidth = 1.6; c.stroke();
      c.fillStyle = "#f2c14e"; c.fillRect(x - 6.5, y + 9, 13, 2);
    };
    const glowDot = (c, x, y, r, col) => { c.fillStyle = col; c.globalAlpha = 0.45; c.beginPath(); c.arc(x, y, r * 0.62, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(x, y, r * 0.36, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1; };   // flat pale discs, no halo
    // far: the far wall, deep blue, its tall arched windows full of stars (the moon in one), bookcases between them
    // with their lamps lit, a carved cornice along the top
    const nWin = 5, bay = w / nWin;
    const farTop = () => h * 0.14;
    const far = layer(farTop, "#27305e", "rgba(242,193,78,.55)", (c) => {
      c.fillStyle = "#1f2750"; c.fillRect(0, h * 0.14, w, h * 0.05);
      for (let x = 6; x < w; x += 18) { c.fillStyle = "rgba(242,193,78,.35)"; c.fillRect(x, h * 0.2, 8, 4); }
      seed = 61;
      for (let k = 0; k < nWin; k++) {
        const cx = bay * (k + 0.5), ww2 = bay * 0.34, y0 = h * 0.3, y1 = h * 0.84;
        // the window
        c.beginPath(); c.moveTo(cx - ww2 / 2, y1); c.lineTo(cx - ww2 / 2, y0 + ww2 / 2); c.arc(cx, y0 + ww2 / 2, ww2 / 2, Math.PI, 0); c.lineTo(cx + ww2 / 2, y1); c.closePath();
        c.fillStyle = "#0c1230"; c.fill();
        c.save(); c.clip(); c.fillStyle = "#16204a"; c.fillRect(cx - ww2, y0 + (y1 - y0) * 0.45, ww2 * 2, y1); c.fillStyle = "#22306a"; c.fillRect(cx - ww2, y0 + (y1 - y0) * 0.75, ww2 * 2, y1);
        for (let j = 0; j < 16; j++) { const sx = cx - ww2 / 2 + rnd() * ww2, sy = y0 + rnd() * (y1 - y0) * 0.85; c.fillStyle = rnd() < 0.3 ? "#ffe9a8" : "#fffaf3"; c.fillRect(sx, sy, 1.6, 1.6); if (j % 4 === 0) stars.push([sx, sy]); }
        if (k === 2) { c.strokeStyle = "#2b3a70"; c.lineWidth = ww2 * 0.05; c.beginPath(); c.arc(cx, y0 + ww2 * 0.7, ww2 * 0.29, 0, Math.PI * 2); c.stroke(); c.fillStyle = "#fff1c4"; c.beginPath(); c.arc(cx, y0 + ww2 * 0.7, ww2 * 0.2, 0, Math.PI * 2); c.fill(); c.fillStyle = "rgba(220,190,120,.5)"; c.beginPath(); c.arc(cx - ww2 * 0.05, y0 + ww2 * 0.66, ww2 * 0.05, 0, Math.PI * 2); c.fill(); }
        c.strokeStyle = "rgba(201,143,46,.8)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(cx, y0); c.lineTo(cx, y1); for (let y = y0 + ww2 / 2; y < y1; y += (y1 - y0) / 5) { c.moveTo(cx - ww2 / 2, y); c.lineTo(cx + ww2 / 2, y); } c.stroke();
        c.restore();
        c.beginPath(); c.moveTo(cx - ww2 / 2, y1); c.lineTo(cx - ww2 / 2, y0 + ww2 / 2); c.arc(cx, y0 + ww2 / 2, ww2 / 2, Math.PI, 0); c.lineTo(cx + ww2 / 2, y1); c.strokeStyle = "#8a6a4a"; c.lineWidth = 3; c.stroke();
        // the bookcase between this window and the next: shelves of tiny books, a lamp on top
        const bx = bay * (k + 1) - bay * 0.26, bw = bay * 0.52, by = h * 0.36;
        c.fillStyle = "#3a2630"; c.fillRect(bx, by, bw, h - by);
        for (let r = 0; r < 6; r++) {
          const base = by + 10 + r * (h - by) / 6 + (h - by) / 6 - 4; let x = bx + 3;
          while (x < bx + bw - 6) { const bwid = 3 + rnd() * 4, bh = (h - by) / 6 * (0.55 + rnd() * 0.35); c.fillStyle = ["#6a3a44", "#2f3f6a", "#3a5a48", "#8a6a3a", "#5a4a6a"][(rnd() * 5) | 0]; c.fillRect(x, base - bh, bwid, bh); x += bwid + 0.8; }
          c.fillStyle = "#4a3030"; c.fillRect(bx, base, bw, 3);
        }
        c.strokeStyle = "rgba(122,78,50,.8)"; c.lineWidth = 2; c.strokeRect(bx, by, bw, h - by);
        lamps[0].push([bx + bw / 2, by - 6]); deskLamp(c, bx + bw / 2, by);
      }
    });
    // mid: the gallery's bookcases, cornices at different heights, ladders, a lamp here and there
    seed = 71;
    const cases = []; for (let x = 0; x < w;) { const cw = 120 + rnd() * 120; cases.push([x, cw, h * (0.44 + rnd() * 0.12)]); x += cw; }
    const caseAt = (x) => { for (const q of cases) if (x >= q[0] && x < q[0] + q[1]) return q; return cases[cases.length - 1]; };
    const midTop = (x) => caseAt(Math.min(w - 1, Math.max(0, x)))[2];
    const mid = layer(midTop, "#4a2e26", "rgba(242,193,78,.5)", (c) => {
      for (const [x0, cw, top] of cases) {
        c.fillStyle = "#3e2620"; c.fillRect(x0, top, 6, h); c.fillRect(x0 + cw - 6, top, 6, h);
        c.fillStyle = "#5e3a2a"; c.fillRect(x0, top, cw, 9);
        const rows = 4, rh = (h - top - 9) / rows;
        for (let r = 0; r < rows; r++) {
          const base = top + 9 + (r + 1) * rh - 3; let x = x0 + 8;
          while (x < x0 + cw - 10) { const bw = 4 + rnd() * 6, bh = rh * (0.6 + rnd() * 0.32); const [cc] = CLOTH[(rnd() * 12) | 0]; c.fillStyle = cc; c.globalAlpha = 0.62; c.fillRect(x, base - bh, bw, bh); c.globalAlpha = 1; if (bw > 7) { c.fillStyle = "rgba(242,193,78,.5)"; c.fillRect(x + 1, base - bh * 0.7, bw - 2, 1.4); } x += bw + 1; }
          c.fillStyle = "#3a2420"; c.fillRect(x0, base, cw, 4);
        }
        if (rnd() < 0.4) { lamps[1].push([x0 + cw / 2, top - 8]); sconce(c, x0 + cw / 2, top + 9); }
        if (rnd() < 0.25) { const lx = x0 + cw * (0.25 + rnd() * 0.5); c.strokeStyle = "#a8743e"; c.lineWidth = 3; c.beginPath(); c.moveTo(lx - 10, top + 12); c.lineTo(lx - 18, h); c.moveTo(lx + 10, top + 12); c.lineTo(lx + 2, h); c.stroke(); c.lineWidth = 2; for (let y = top + 24; y < h; y += 12) { c.beginPath(); c.moveTo(lx - 10 - (y - top) * 0.06, y); c.lineTo(lx + 10 - (y - top) * 0.06, y); c.stroke(); } }
      }
    });
    // the lamps on the gallery's cornices (drawn on the layer's own top, so they stay planted when it sinks)
    // near: the reading room's far end, tables with green lamps, armchair backs, a globe, in the lamplight
    seed = 83;
    const items = []; for (let x = 20; x < w;) { const kind = (rnd() * 3) | 0, iw = kind === 0 ? 150 : kind === 1 ? 70 : 60; items.push([x, iw, kind]); x += iw + 40 + rnd() * 80; }
    const nearBase = h * 0.86;
    const nearTop = (x) => {
      let y = nearBase;
      for (const [x0, iw, kind] of items) {
        if (x < x0 - 30 || x > x0 + iw + 30) continue;
        if (kind === 0 && x >= x0 && x <= x0 + iw) y = Math.min(y, h * 0.78);                     // a table
        if (kind === 1) { const d = (x - x0 - iw / 2) / (iw / 2); if (Math.abs(d) < 1) y = Math.min(y, h * 0.7 + d * d * h * 0.06); }   // an armchair's back
        if (kind === 2) { const d = (x - x0 - iw / 2) / (iw / 2); if (Math.abs(d) < 1) y = Math.min(y, h * 0.66 + (1 - Math.sqrt(1 - d * d)) * h * 0.1); }   // a globe
      }
      return y;
    };
    const near = layer(nearTop, "#6a4030", "rgba(255,210,140,.55)", (c) => {
      for (const [x0, iw, kind] of items) {
        if (kind === 0) { lamps[2].push([x0 + iw * 0.3, h * 0.76]); c.fillStyle = GREEN; c.beginPath(); c.ellipse(x0 + iw * 0.3, h * 0.78, 14, 7, 0, Math.PI, 0); c.fill(); glowDot(c, x0 + iw * 0.3, h * 0.8, 46, "rgba(255,214,140,.55)"); c.fillStyle = "#5a3424"; c.fillRect(x0 + 6, h * 0.8, 8, h); c.fillRect(x0 + iw - 14, h * 0.8, 8, h); c.fillStyle = "#8a5638"; c.fillRect(x0 - 4, h * 0.78, iw + 8, 4); c.fillStyle = "#4a2a1c"; c.fillRect(x0, h * 0.8, iw, 3); c.fillStyle = PAGE; c.fillRect(x0 + iw * 0.55, h * 0.775, iw * 0.2, 3); }
        if (kind === 1) { c.fillStyle = "#3b4c8c"; c.fillRect(x0, h * 0.6, iw, h); c.fillStyle = "#2f3d74"; c.fillRect(x0 + iw * 0.62, h * 0.6, iw, h);
          c.fillStyle = "#4e62a6"; c.fillRect(x0 + iw * 0.12, h * 0.6, iw * 0.14, h); c.fillStyle = "#2a3566"; c.fillRect(x0 - 2, h * 0.8, 12, h); c.fillRect(x0 + iw - 10, h * 0.8, 12, h);
          c.fillStyle = GOLD; for (const q of [0.3, 0.5, 0.7]) { c.beginPath(); c.arc(x0 + iw * q, h * 0.77, 2.2, 0, Math.PI * 2); c.fill(); } }
        if (kind === 2) { c.fillStyle = "#3f8fb0"; c.fillRect(x0, h * 0.6, iw, h * 0.2); c.fillStyle = "#9fd473"; c.beginPath(); c.ellipse(x0 + iw * 0.4, h * 0.7, iw * 0.2, h * 0.04, 0.4, 0, Math.PI * 2); c.fill(); c.fillStyle = "#e6cf98"; c.beginPath(); c.ellipse(x0 + iw * 0.68, h * 0.74, iw * 0.12, h * 0.03, -0.3, 0, Math.PI * 2); c.fill();
          c.fillStyle = "#2e5f80"; c.fillRect(x0 + iw * 0.72, h * 0.6, iw, h * 0.2); c.fillStyle = GOLD; c.fillRect(x0 + iw * 0.47, h * 0.8, iw * 0.06, h); }
      }
      c.fillStyle = "#5a3424"; c.fillRect(0, nearBase, w, h);
    }, 1.5);
    const hh = Math.round(H * 0.1), haze = A.bake((W + 40) * DPR, hh * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, hh * DPR);
      gr.addColorStop(0, "rgba(255,200,130,0)"); gr.addColorStop(0.45, "rgba(255,200,130,.22)"); gr.addColorStop(1, "rgba(255,200,130,0)");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, hh * DPR);
    }, 1);
    const span = (f) => { let v = 1e9; for (let x = 0; x <= w; x += 3) v = Math.min(v, f(x)); return v; };
    const crop = (c, y0, y1, k) => {
      y0 = Math.max(0, Math.floor(y0 - 3)); y1 = Math.min(h, Math.ceil(y1 + 3));
      const out = A.mk(c.width, (y1 - y0) * DPR * (k || 1)); out.getContext("2d").drawImage(c, 0, -y0 * DPR * (k || 1)); return { img: out, y: y0, h: y1 - y0 };
    };
    const layers = [crop(far, span(farTop), h), crop(mid, span(midTop), h), crop(near, span(nearTop), h, 1.5)];
    sky = { key: W + "x" + H + "x" + DPR, grad, layers, w, h, haze, hh, lamps, stars };
  }
  const px = (v, DPR) => Math.round(v * DPR) / DPR;
  function drawSky(g, W, H, horizon, skyX, t, DPR) {
    now = performance.now() / 1000; DPRn = DPR;
    if (!sky || sky.key !== W + "x" + H + "x" + DPR) bakeSky(W, H, horizon, DPR);
    const R = window.__racer, me = R && R.player && R.player();
    if (me && TR) { const s = TR.at(me.z); alt += (s.alt - alt) * 0.05; inTunnel = s.zone === "tunnel" && TR.at(me.z + 2600).zone === "tunnel" && TR.at(me.z - 1200).zone === "tunnel"; }
    if (inTunnel) {   // deep in the book tunnel: books all round, the lamplight of the far end glowing warm down it
      g.fillStyle = "#4a2e36"; g.fillRect(-20, -20, W + 40, H + 40);
      const R = W * 0.3, rg = g.createRadialGradient(W / 2, horizon, 0, W / 2, horizon, R); rg.addColorStop(0, "#c98a5a"); rg.addColorStop(0.35, "#7a4a40"); rg.addColorStop(1, "#4a2e36");
      g.fillStyle = rg; g.fillRect(W / 2 - R, horizon - R, R * 2, R * 2); return;
    }
    g.drawImage(sky.grad, 0, 0, sky.grad.width, (horizon + 20) * DPR, -20, -20, W + 40, horizon + 20);
    const sink = alt * sky.h * 0.55, hy = horizon - sky.h + 2;
    [0.05, 0.14, 0.28].forEach((sp, li) => {
      const L = sky.layers[li], off = px(mod(-skyX * sp, sky.w), DPR), dy = sink * (0.35 + li * 0.4);
      for (let k = -1; k <= 1; k++) {
        const ox = off + k * sky.w; if (ox > W || ox + sky.w < 0) continue;
        g.drawImage(L.img, ox, hy + L.y + dy, sky.w, L.h);
        for (const [x, y] of sky.lamps[li]) { const X = ox + x; if (X < -40 || X > W + 40) continue; glowAt(g, X, hy + y + dy, H * (0.03 + li * 0.012), t, x * 0.01); }
        if (li === 0) for (let j = 0; j < sky.stars.length; j++) {
          const [x, y] = sky.stars[j], X = ox + x, q = Math.sin(t * 2.2 + j * 2.7); if (q < 0.6 || X < -10 || X > W + 10) continue;
          const r = H * 0.006 * (q - 0.6) / 0.4 + 1; g.drawImage(TWK, X - r, hy + y + dy - r, r * 2, r * 2);
        }
      }
    });
    pendants(g, W, H, horizon, t, skyX);
    g.fillStyle = FLOORFAR; g.fillRect(-20, horizon + sink * 1.2 - 1, W + 40, H - horizon + 20);
  }
  // brass lanterns hanging on long chains from the ceiling, swaying a touch, glowing
  function pendants(g, W, H, horizon, t, skyX) {
    for (let i = 0; i < 4; i++) {
      const x0 = mod(i * W * 0.37 + W * 0.12 - skyX * 0.1, W * 1.48) - W * 0.24, len = horizon * (0.12 + (i % 2) * 0.1 + (i === 3 ? 0.05 : 0)), s = H * (0.026 + (i % 2) * 0.006);
      const a = Math.sin(t * 0.8 + i * 1.9) * 0.05, x = x0 + Math.sin(a) * len, y = Math.cos(a) * len;
      g.strokeStyle = "rgba(201,143,46,.75)"; g.lineWidth = Math.max(1, s * 0.08); g.beginPath(); g.moveTo(x0, -4); g.lineTo(x, y); g.stroke();
      glowAt(g, x, y + s * 0.9, s * 3.2, t, i);
      g.fillStyle = GOLDD; g.beginPath(); g.moveTo(x - s * 0.5, y + s * 0.4); g.lineTo(x + s * 0.5, y + s * 0.4); g.lineTo(x + s * 0.3, y); g.lineTo(x - s * 0.3, y); g.closePath(); g.fill();
      g.fillStyle = AMBERL; g.beginPath(); g.moveTo(x - s * 0.42, y + s * 0.4); g.lineTo(x + s * 0.42, y + s * 0.4); g.lineTo(x + s * 0.34, y + s * 1.3); g.lineTo(x - s * 0.34, y + s * 1.3); g.closePath(); g.fill();
      g.strokeStyle = O; g.lineWidth = Math.max(1, s * 0.07); g.stroke();
      g.fillStyle = GOLD; g.fillRect(x - s * 0.48, y + s * 1.28, s * 0.96, s * 0.16);
    }
  }
  function drawHaze(g, W, H, horizon) { if (sky && !inTunnel) g.drawImage(sky.haze, -20, horizon - H * 0.035, W + 40, sky.hh); }
  const KIT = () => window.SCENE.kit;

  // ---------- the road ----------
  const PARQ = ["#8a5a36", "#82542f"], PARQA = ["#7a4c2e", "#734828"], DESK = ["#7a4a2c", "#734528"], STEP = ["#9c673a", "#8f5e35"],
    VOID = ["#3a2630", "#35222c"], PAGEG = ["#fbf1d8", "#f7ecd0"], SILL = ["#efe3cc", "#e9dcc2"], TUNF = ["#6a4440", "#634040"],
    CARPET = ["#b04c56", "#a8464f"], RUNNER = ["#34508a", "#304a80"], LEATHER = ["#3f7758", "#3a7052"], TROAD = ["#3f6a52", "#3a644d"],
    PARCH = ["#f3e2bc", "#eedab0"], VELVET = ["#2f4479", "#2b3f70"], RULER = ["#ffd86a", "#f9d060"], PAINT = "#fffaf3", MARB = ["#f3ead8", "#ead9cf"];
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
  let padAt = new Map();
  function segment(g, s, p1, p2, W, START) {
    const x1 = p1.x, y1 = p1.y, w1 = p1.w, x2 = p2.x, y2 = p2.y - 0.8, w2 = p2.w, i = s.i, z = s.zone, k5 = Math.floor(i / 5) % 2, k3 = Math.floor(i / 3) % 2;
    const o = Math.max(0.6 / Math.max(1, w1), 0.014), dh = y1 - y2;
    const road = (col) => poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, col);
    const far = (side) => (side < 0 ? (x1 + 20) / Math.max(1, w1) : (W - x1 + 20) / Math.max(1, w1)) + 2;
    const voidSide = (side, e, lip) => {   // past the edge: the library floor far below
      const f = far(side); if (e >= f) return;
      band(g, x1, y1, w1, x2, y2, w2, side, e, Math.max(e + 0.1, f + 4), VOID[k5]);
      if (i % 9 === 0 && Math.sin(now * 1.7 + i) > 0.2) band(g, x1, y1, w1, x2, y2, w2, side, e + 1.4 + (i % 4) * 0.8, e + 1.48 + (i % 4) * 0.8, "rgba(255,214,120,.35)");   // fireflies far below
      if (lip) band(g, x1, y1, w1, x2, y2, w2, side, e - 0.08, e, lip);
      band(g, x1, y1, w1, x2, y2, w2, side, e, e + o * 1.6, O);
    };
    if (z === "tunnel") {   // the book tunnel: a dim floor of book cloth, the road a dark leather, page-cream dashes
      g.fillStyle = TUNF[k5]; g.fillRect(0, y2, W, dh);
      pair(g, x1, y1, w1, x2, y2, w2, 1, 1.1, ["#6a4a3a", "#e6cf9f"][Math.floor(i / 2) % 2]);
      road(TROAD[k3]);
      if (dh > 0.7) { pair(g, x1, y1, w1, x2, y2, w2, 0.8, 0.83, GOLD); for (const sd of [-1, 1]) lozenge(g, x1, y1, w1, x2, y2, w2, sd * 0.9, 0.04, GOLD); }   // a gold-tooled border
      if (k3 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, "rgba(251,241,216,.55)");
      const jt = TR ? mod(i - TR.stretch.tunnel - 1, 4) : 9;
      if (jt < 3) poly(g, x1 - w1 * 1.5, y1, x1 + w1 * 1.5, y1, x2 + w2 * 1.5, y2, x2 - w2 * 1.5, y2, `rgba(255,205,130,${(0.11 * Math.sin((jt + 0.5) / 3 * Math.PI)).toFixed(3)})`);   // the soft pool of light under each firefly jar
      pads(g, s, x1, y1, w1, x2, y2, w2);
      return;
    }
    if (z === "spiral") {   // the stair: a burgundy runner up the steps, brass stair rods, the drop past the banister
      g.fillStyle = STEP[i % 2]; g.fillRect(0, y2, W, dh);
      if (dh > 0.7) poly(g, 0, y1, W, y1, W, y1 - Math.max(0.6, dh * 0.22), 0, y1 - Math.max(0.6, dh * 0.22), "rgba(60,30,20,.3)");   // each step's riser
      voidSide(1, s.edgeR, WAL);
      band(g, x1, y1, w1, x2, y2, w2, -1, 1.0, 1.4, "#5e3a22");
      pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.08, GOLD);
      pair(g, x1, y1, w1, x2, y2, w2, 1.08, 1.08 + o, O);
      road(CARPET[k3]);
      if (dh > 0.7) runner(g, i, x1, y1, w1, x2, y2, w2, dh, 0); else pair(g, x1, y1, w1, x2, y2, w2, 0.86, 0.9, GOLDL);
      if (i % 2 === 0) poly(g, x1 - w1 * 1.04, y1, x1 + w1 * 1.04, y1, x1 + w1 * 1.04, y1 - Math.max(0.8, dh * 0.16), x1 - w1 * 1.04, y1 - Math.max(0.8, dh * 0.16), GOLD);
      pads(g, s, x1, y1, w1, x2, y2, w2);
      return;
    }
    if (z === "ruler") {   // the wooden ruler: its honey-yellow face with the grain running down it, the steel edge with
      // its screws, the centimetre ticks (long ones every ten, their numbers printed by them), the inch ticks on the other
      // side, a little printed maker's star; the floor far below either side
      g.fillStyle = VOID[k5]; g.fillRect(0, y2, W, dh);
      voidSide(-1, s.edgeL); voidSide(1, s.edgeR);
      pair(g, x1, y1, w1, x2, y2, w2, 1.18, 1.3, "#c9ced6");
      if (dh > 0.8) { pair(g, x1, y1, w1, x2, y2, w2, 1.2, 1.23, "#eef1f5"); pair(g, x1, y1, w1, x2, y2, w2, 1.27, 1.3, "#9aa2ae"); }
      if (i % 12 === 0 && dh > 1.5) for (const sd of [-1, 1]) lozenge(g, x1, y1, w1, x2, y2, w2, sd * 1.24, 0.035, "#8a929e");   // the edge's screws
      pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.18, RULER[0]);
      road(RULER[k3]);
      if (dh > 0.7) {
        const j = i - (TR ? TR.stretch.ruler : 0);
        for (let n = 0; n < 6; n++) {   // the wood's grain: soft wavy lines down the face, a darker one now and then
          const u = (q) => -0.98 + n * 0.4 + Math.sin(q * 0.11 + n * 1.7) * 0.07 + Math.sin(q * 0.031 + n) * 0.05;
          const ua = u(i), ub = u(i + 1), th = n % 3 === 1 ? 0.035 : 0.018;
          quadU(g, x1, y1, w1, x2, y2, w2, ua, ua + th, ub, ub + th, n % 3 === 1 ? "rgba(176,116,34,.32)" : "rgba(190,132,40,.24)");
        }
        if (mod(i * 7, 23) === 3) lozenge(g, x1, y1, w1, x2, y2, w2, -0.2 + mod(i * 0.37, 0.5), 0.05, "rgba(176,116,34,.3)");   // a knot
        const tY = Math.max(0.6, dh * 0.16);
        const tickL = j % 10 === 0 ? 0.42 : j % 5 === 0 ? 0.27 : 0.15, tickR = j % 4 === 0 ? 0.36 : j % 2 === 0 ? 0.2 : 0;
        poly(g, x1 - w1 * 1.18, y1, x1 - w1 * (1.18 - tickL), y1, x1 - w1 * (1.18 - tickL), y1 - tY, x1 - w1 * 1.18, y1 - tY, "rgba(90,60,30,.85)");
        if (tickR) poly(g, x1 + w1 * 1.18, y1, x1 + w1 * (1.18 - tickR), y1, x1 + w1 * (1.18 - tickR), y1 - tY, x1 + w1 * 1.18, y1 - tY, "rgba(90,60,30,.85)");
        if (dh > 2.4) { const hY = Math.max(0.5, dh * 0.1), ym = (y1 + y2) / 2, xm = (x1 + x2) / 2, wm = (w1 + w2) / 2; poly(g, xm - wm * 1.18, ym, xm - wm * 1.1, ym, xm - wm * 1.1, ym - hY, xm - wm * 1.18, ym - hY, "rgba(90,60,30,.6)"); }   // the half ticks
        if (j % 10 === 1 && j > 1) flatText(g, String(Math.round(j / 10)), x1, y1, w1, x2, y2, w2, -0.62, 0.17, "rgba(90,60,30,.85)");
        if (j % 10 === 6) flatText(g, String(Math.round((j + 4) / 10 * 0.4)), x1, y1, w1, x2, y2, w2, 0.7, 0.13, "rgba(90,60,30,.7)");
        if (j === 60 || j === 61) { quadU(g, x1, y1, w1, x2, y2, w2, -0.22, 0.22, -0.22, 0.22, "rgba(201,143,46,.35)"); if (j === 61) flatText(g, "TOOT TOOT", x1, y1, w1, x2, y2, w2, 0, 0.07, "rgba(122,78,50,.8)"); }
      }
      pads(g, s, x1, y1, w1, x2, y2, w2);
      return;
    }
    if (z === "book") {   // the open book: cream pages to its gilt edges, rows of printed words, the gutter's shadow
      g.fillStyle = PAGEG[k5]; g.fillRect(0, y2, W, dh);
      if (i % 2 === 0 && Math.floor(i / 14) % 3 !== 2) for (let n = 0; n < 6; n++) {   // a line of print each side
        const sd = n % 2 ? 1 : -1, a = 1.25 + Math.floor(n / 2) * 0.68 + mod(i * 0.37 + n * 0.21, 0.24);
        if (a + 0.4 < Math.min(sd < 0 ? s.edgeL : s.edgeR, 3.2)) band(g, x1, y1, w1, x2, y2, w2, sd, a, a + 0.32 + mod(i * 0.13 + n, 0.2), "rgba(122,78,50,.28)");
      }
      voidSide(-1, s.edgeL, GOLD); voidSide(1, s.edgeR, GOLD);
      pair(g, x1, y1, w1, x2, y2, w2, 1, 1.1, [BURG, GOLD][Math.floor(i / 2) % 2]);
      pair(g, x1, y1, w1, x2, y2, w2, 1.1, 1.1 + o, O);
      road(PARCH[k3]);
      if (k3 === 0) pair(g, x1, y1, w1, x2, y2, w2, 0.88, 0.92, "rgba(122,78,50,.55)");
      const gd = Math.abs(i - (TR ? TR.stretch.book + 60 : -99));
      if (gd < 9) poly(g, 0, y1, W, y1, W, y2, 0, y2, `rgba(120,80,40,${((1 - gd / 9) * 0.32).toFixed(3)})`);
      if (gd === 0) poly(g, 0, y1, W, y1, W, y1 - Math.max(0.8, dh * 0.3), 0, y1 - Math.max(0.8, dh * 0.3), "rgba(122,78,50,.6)");
      pads(g, s, x1, y1, w1, x2, y2, w2);
      return;
    }
    if (z === "clock") {   // THE MARBLE ATRIUM round the grandfather clock (round 2, the fancy floor stretch): the floor laid
      // in big cream and rose marble flags with gold grout and soft grey veins; the road a mosaic: a burgundy border with
      // a chain of teal and gold tesserae, a chequer of rose and cream marble down the middle, and under the clock a
      // great compass-star medallion in teal, gold and cream
      const j = TR ? i - TR.stretch.clock : 0, row = Math.floor(j / 3), q = (ua, ub, ua2, ub2, col) => quadU(g, x1, y1, w1, x2, y2, w2, ua, ub, ua2, ub2, col);
      g.fillStyle = MARB[row % 2]; g.fillRect(0, y2, W, dh);
      if (dh > 0.6) {
        for (let n = 0; n < 7; n++) { const u0 = 1.16 + n * 0.8; if ((n + row) % 2) pair(g, x1, y1, w1, x2, y2, w2, u0, u0 + 0.8, MARB[(row + 1) % 2]); pair(g, x1, y1, w1, x2, y2, w2, u0 - 0.012, u0 + 0.012, "rgba(201,143,46,.55)"); }
        if (j % 3 === 0) poly(g, 0, y1, W, y1, W, y1 - Math.max(0.6, dh * 0.12), 0, y1 - Math.max(0.6, dh * 0.12), "rgba(201,143,46,.5)");   // the cross joints
        if (dh > 1.5 && mod(i * 7, 11) < 3) for (const sd of [-1, 1]) { const u = 1.5 + mod(i * 0.53, 3.5); band(g, x1, y1, w1, x2, y2, w2, sd, u, u + 0.03, "rgba(150,130,125,.3)"); }   // veins
        rugs(g, i, x1, y1, w1, x2, y2, w2, dh);
      }
      pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.1, [BURG, GOLD][Math.floor(i / 2) % 2]);
      pair(g, x1, y1, w1, x2, y2, w2, 1.1, 1.1 + o, O);
      road(MARB[0]);
      if (dh > 0.7) {
        pair(g, x1, y1, w1, x2, y2, w2, 0.8, 1.0, BURG);
        pair(g, x1, y1, w1, x2, y2, w2, 0.8, 0.82, GOLD); pair(g, x1, y1, w1, x2, y2, w2, 0.98, 1.0, GOLD);
        for (const sd of [-1, 1]) lozenge(g, x1, y1, w1, x2, y2, w2, sd * 0.9, 0.055, i % 2 ? TEAL : GOLDL);   // the chain of tesserae
        for (let c = 0; c < 4; c++) if ((c + row) % 2) q(-0.8 + c * 0.4, -0.4 + c * 0.4, -0.8 + c * 0.4, -0.4 + c * 0.4, "#f0cfc4");   // the chequer
        for (let c = 1; c < 4; c++) q(-0.8 + c * 0.4 - 0.008, -0.8 + c * 0.4 + 0.008, -0.8 + c * 0.4 - 0.008, -0.8 + c * 0.4 + 0.008, "rgba(201,143,46,.6)");
        if (j % 3 === 0) poly(g, x1 - w1 * 0.8, y1, x1 + w1 * 0.8, y1, x1 + w1 * 0.8, y1 - Math.max(0.6, dh * 0.1), x1 - w1 * 0.8, y1 - Math.max(0.6, dh * 0.1), "rgba(201,143,46,.6)");
        if (mod(i * 5, 13) < 2) q(-0.6 + mod(i * 0.31, 1), -0.58 + mod(i * 0.31, 1), -0.5 + mod(i * 0.31, 1), -0.48 + mod(i * 0.31, 1), "rgba(150,130,125,.28)");   // a vein
        const m = j - 18;   // the compass star, 16 pieces long, centred under the clock
        if (m >= 0 && m < 16) {
          medallion(g, m, x1, y1, w1, x2, y2, w2, 99, 16, 0.74, [O, TEAL, GOLD]);
          medallion(g, m, x1, y1, w1, x2, y2, w2, 99, 16, 0.42, [GOLDD, CREAM, "rgba(63,143,138,.6)"]);
          if (m >= 6 && m < 10) { const hw = 0.78 - Math.abs(m - 7.5) * 0.18; q(-hw, hw, -hw, hw, "rgba(63,143,138,.9)"); q(-hw * 0.55, hw * 0.55, -hw * 0.55, hw * 0.55, GOLD); }   // the east-west arms
          if (m === 7 || m === 8) q(-0.12, 0.12, -0.12, 0.12, BURG);
        }
      }
      pads(g, s, x1, y1, w1, x2, y2, w2);
      return;
    }
    // the floor, the desk and the sill
    const ground = z === "desk" ? DESK : z === "sill" ? SILL : z === "aisle" ? PARQA : PARQ;
    g.fillStyle = ground[k5]; g.fillRect(0, y2, W, dh);
    if (z !== "sill" && z !== "desk" && dh > 0.8) {   // the parquet: its boards, their staggered ends, a little grain
      for (let n = 0; n < 6; n++) {
        const u0 = 1.3 + n * 0.85;
        if (i % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, u0, u0 + 0.025, "rgba(50,25,15,.22)");
        if ((i + n * 5) % 11 === 0) { const tY = Math.max(0.5, dh * 0.12); for (const sd of [-1, 1]) poly(g, x1 + sd * w1 * u0, y1, x1 + sd * w1 * (u0 + 0.85), y1, x1 + sd * w1 * (u0 + 0.85), y1 - tY, x1 + sd * w1 * u0, y1 - tY, "rgba(50,25,15,.24)"); }
        if (dh > 2 && (i * 3 + n * 7) % 9 === 0) pair(g, x1, y1, w1, x2, y2, w2, u0 + 0.2 + mod(i * 0.13, 0.4), u0 + 0.24 + mod(i * 0.13, 0.4), "rgba(255,220,170,.08)");
      }
      rugs(g, i, x1, y1, w1, x2, y2, w2, dh);
    }
    if (z === "desk" && i % 4 === 0) for (let n = 0; n < 3; n++) pair(g, x1, y1, w1, x2, y2, w2, 1.4 + n * 1.3 + mod(i * 0.21, 0.5), 1.4 + n * 1.3 + mod(i * 0.21, 0.5) + 0.5, "rgba(50,25,15,.16)");   // the walnut's grain
    if (z === "sill" && dh > 0.6) {   // the painted window sill (Mr. Picky pass): long boards with soft seams, the old paint's
      // brush grain, a rounded nosing lit along its edge, little chips showing the wood underneath, a lace mat now and then
      for (let n = 0; n < 4; n++) { const u0 = 1.45 + n * 1.1; pair(g, x1, y1, w1, x2, y2, w2, u0, u0 + 0.03, "rgba(150,120,80,.28)"); }
      if (i % 3 === 0) for (let n = 0; n < 4; n++) { const u = 1.7 + n * 1.1 + mod(i * 0.17, 0.6); pair(g, x1, y1, w1, x2, y2, w2, u, u + 0.32, "rgba(255,255,255,.22)"); }
      if (i % 3 === 1) for (let n = 0; n < 3; n++) { const u = 2.1 + n * 1.2 + mod(i * 0.29, 0.5); pair(g, x1, y1, w1, x2, y2, w2, u, u + 0.22, "rgba(170,140,100,.13)"); }
      if (dh > 1.5 && i % 9 === 4) for (const sd of [-1, 1]) { const u = 2 + mod(i * 0.41, 2.5); band(g, x1, y1, w1, x2, y2, w2, sd, u, u + 0.07, "#b98a5a"); }
      pair(g, x1, y1, w1, x2, y2, w2, 1.18, 1.24, "rgba(255,255,255,.55)");
      const jL = TR ? i - TR.stretch.sill : 0, ph = mod(jL, 40);
      if (ph < 9) for (const sd of [-1, 1]) {   // a lace mat: a scalloped white oval with a pattern of little holes
        const p = (ph + 0.5) / 9, wv = Math.sin(p * Math.PI), u0 = 2.6 - wv * 0.9, u1 = 2.6 + wv * 0.9, side = jL % 80 < 40 ? sd : -sd;
        if (side < 0 && jL % 120 > 80) continue;
        band(g, x1, y1, w1, x2, y2, w2, side, u0, u1, "rgba(255,255,255,.92)");
        if (dh > 1.2 && wv > 0.3) for (let n = 0; n < 5; n++) band(g, x1, y1, w1, x2, y2, w2, side, u0 + (u1 - u0) * (n + 0.35) / 5, u0 + (u1 - u0) * (n + 0.65) / 5, ph % 2 ? "rgba(228,212,190,.9)" : "rgba(240,230,214,.9)");
      }
    }
    if (z === "sill") voidSide(1, s.edgeR, "#d9cbb0");
    const startLine = i === START || i === START + 1;
    if (z === "desk") {   // the desk's green leather writing surface: a gold-tooled border (rules and a chain of little
      // diamonds), a tooled medallion now and then down the middle, the leather's soft mottling
      pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.12, [WALL2, GOLD][Math.floor(i / 2) % 2]);
      pair(g, x1, y1, w1, x2, y2, w2, 1.12, 1.12 + o, O);
      road(LEATHER[k3]);
      if (dh > 0.7) {
        pair(g, x1, y1, w1, x2, y2, w2, 0.78, 0.97, GREEND);
        pair(g, x1, y1, w1, x2, y2, w2, 0.78, 0.795, GOLD); pair(g, x1, y1, w1, x2, y2, w2, 0.955, 0.97, GOLD);
        for (const sd of [-1, 1]) { lozenge(g, x1, y1, w1, x2, y2, w2, sd * 0.875, 0.06, GOLD); if (dh > 2) lozenge(g, x1, y1, w1, x2, y2, w2, sd * 0.875, 0.032, GREEND); }
        if (mod(i * 5, 17) < 3) pair(g, x1, y1, w1, x2, y2, w2, 0.2 + mod(i * 0.29, 0.4), 0.3 + mod(i * 0.29, 0.4), "rgba(30,70,50,.18)");   // mottling
        medallion(g, i, x1, y1, w1, x2, y2, w2, 16, 8, 0.36, ["rgba(242,193,78,.8)", "#55906c", "rgba(255,216,106,.4)"]);
      }
      if (k3 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.02, 2 / 3 + 0.02, "rgba(255,216,106,.6)");
      pads(g, s, x1, y1, w1, x2, y2, w2);
      return;
    }
    // a carpet runner: burgundy in the rooms, navy down the aisle and along the sill, a gold fringe for its kerbs, a woven
    // border (gold rules, a chain of diamonds), diamond medallions down the middle
    pair(g, x1, y1, w1, x2, y2, w2, 1.1, 1.16, "rgba(40,20,15,.28)");
    pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.1, [GOLD, CREAM][Math.floor(i / 2) % 2]);
    if (dh > 1.6 && i % 2 === 0) for (let u = 1.015; u < 1.09; u += 0.03) pair(g, x1, y1, w1, x2, y2, w2, u, u + 0.008, "rgba(122,78,50,.25)");   // the fringe's threads
    pair(g, x1, y1, w1, x2, y2, w2, 1.1, 1.1 + o, O);
    road(startLine ? PAINT : (z === "aisle" ? RUNNER : z === "sill" ? VELVET : CARPET)[k3]);
    if (startLine) { window.SCENE.checker(g, i - START, x1, y1, w1, x2, y2, w2); return; }
    if (dh > 0.7) runner(g, i, x1, y1, w1, x2, y2, w2, dh, z === "aisle" || z === "sill" ? 1 : 0);
    else pair(g, x1, y1, w1, x2, y2, w2, 0.84, 0.88, GOLD);
    if (k3 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.02, 2 / 3 + 0.02, "rgba(255,250,240,.35)");
    window.SCENE.marks(g, i, x1, y1, w1, x2, y2, w2);
    pads(g, s, x1, y1, w1, x2, y2, w2);
  }
  // ---------- the road's patterns ----------
  // a strip of road from ua..ub at its near edge to ua2..ub2 at its far edge (in road half-widths)
  function quadU(g, x1, y1, w1, x2, y2, w2, ua, ub, ua2, ub2, col) { poly(g, x1 + ua * w1, y1, x1 + ub * w1, y1, x2 + ub2 * w2, y2, x2 + ua2 * w2, y2, col); }
  // a little diamond lying flat on the road, one road piece long, centred at u, hw wide each way
  function lozenge(g, x1, y1, w1, x2, y2, w2, u, hw, col) {
    const xm = (x1 + x2) / 2, ym = (y1 + y2) / 2, wm = (w1 + w2) / 2;
    g.fillStyle = col; g.beginPath(); g.moveTo(x1 + u * w1, y1); g.lineTo(xm + (u + hw) * wm, ym); g.lineTo(x2 + u * w2, y2); g.lineTo(xm + (u - hw) * wm, ym); g.closePath(); g.fill();
  }
  // a big diamond medallion down the middle of the road, L pieces long, every `every` pieces; cols: outline, fill, centre
  function medallion(g, i, x1, y1, w1, x2, y2, w2, every, L, H, cols) {
    const k = mod(i, every); if (k >= L) return;
    const hw = (q) => H * (1 - Math.abs(2 * q / L - 1));
    const a = hw(k), b = hw(k + 1), e = 0.045;
    quadU(g, x1, y1, w1, x2, y2, w2, -a, a, -b, b, cols[0]);
    if (a > e || b > e) quadU(g, x1, y1, w1, x2, y2, w2, -Math.max(0, a - e), Math.max(0, a - e), -Math.max(0, b - e), Math.max(0, b - e), cols[1]);
    const c = (q) => Math.max(0, hw(q) * 0.42 - 0.02);
    if (c(k) > 0 || c(k + 1) > 0) quadU(g, x1, y1, w1, x2, y2, w2, -c(k), c(k), -c(k + 1), c(k + 1), cols[2]);
  }
  // the carpet runner's weave: v 0 burgundy (rooms, the stair), v 1 navy (the aisle, the sill)
  // (Mr. Picky round 2: the medallions read as dark diamonds under the kart, so now they're woven a shade LIGHTER than the
  // field, with a soft cream heart, and a little smaller)
  const RUNC = [{ bord: "#8a3440", field: "#9e3f4a", loz: [GOLD, CREAM], med: ["rgba(242,193,78,.8)", "#b85a62", "rgba(255,236,200,.5)"], dots: "rgba(242,193,78,.5)" },
    { bord: "#22325e", field: "#2a3d70", loz: [GOLD, "#e98a9a"], med: ["rgba(242,193,78,.8)", "#435a98", "rgba(233,138,154,.55)"], dots: "rgba(233,138,154,.5)" }];
  function runner(g, i, x1, y1, w1, x2, y2, w2, dh, v) {
    const C = RUNC[v];
    pair(g, x1, y1, w1, x2, y2, w2, 0.76, 0.97, C.bord);
    pair(g, x1, y1, w1, x2, y2, w2, 0.76, 0.785, GOLD); pair(g, x1, y1, w1, x2, y2, w2, 0.945, 0.97, GOLD);
    for (const sd of [-1, 1]) lozenge(g, x1, y1, w1, x2, y2, w2, sd * 0.865, 0.06, C.loz[i % 2]);
    if (dh > 2.2 && i % 2 === 0) for (const sd of [-1, 1]) lozenge(g, x1, y1, w1, x2, y2, w2, sd * 0.865, 0.025, C.bord);
    medallion(g, i, x1, y1, w1, x2, y2, w2, 14, 8, 0.36, C.med);
    if (mod(i, 14) >= 9 && mod(i, 14) <= 12) for (const sd of [-1, 1]) lozenge(g, x1, y1, w1, x2, y2, w2, sd * 0.42, 0.04, C.dots);   // little diamonds between the medallions
    if (dh > 3) poly(g, x1 - w1 * 0.76, y1, x1 + w1 * 0.76, y1, x1 + w1 * 0.76, y1 - Math.max(0.5, dh * 0.07), x1 - w1 * 0.76, y1 - Math.max(0.5, dh * 0.07), "rgba(0,0,0,.05)");   // the weave's rows
  }
  // printed words lying flat on the road (the ruler's numbers): u where, size a letter's width in road half-widths
  function flatText(g, txt, x1, y1, w1, x2, y2, w2, u, size, col) {
    const dh = y1 - y2; if (dh < 2.2) return;
    const wm = (w1 + w2) / 2;
    g.save(); g.translate((x1 + x2) / 2 + u * wm, (y1 + y2) / 2); g.scale(size * wm / 58, dh * 0.9 / 74);
    g.font = `700 100px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = col; g.fillText(txt, 0, 4); g.restore();
  }
  // rugs on the reading room's floor beside the road (under the tables, the chair, the lamps): an oriental rug with a
  // border, a field, a chain of diamonds round it, a medallion in the middle and a fringe at each end
  const RUGC = [[NAVY, BURG, GOLD, CREAM], [BURG, NAVYD, MUST, CREAM], [TEAL, "#2f706c", CREAM, GOLD], [PLUM, BURGD, GOLDL, CREAM]];
  let rugAt = new Map();
  function rugs(g, i, x1, y1, w1, x2, y2, w2, dh) {
    const list = rugAt.get(i); if (!list) return;
    for (const r of list) {
      const k = i - r.a, L = r.len, sd = r.side, u0 = r.u0, u1 = r.u1, [fld, bord, acc, fr] = RUGC[r.c];
      const band = (a, b, col) => quadU(g, x1, y1, w1, x2, y2, w2, sd * a, sd * b, sd * a, sd * b, col);
      if (k === 0 || k === L - 1) {   // the fringe
        band(u0, u1, fr);
        if (dh > 1.2) for (let u = u0 + 0.04; u < u1; u += 0.08) band(u, u + 0.02, "rgba(122,78,50,.3)");
        continue;
      }
      band(u0, u1, bord);
      if (k === 1 || k === L - 2) { band(u0 + 0.05, u1 - 0.05, acc); continue; }
      band(u0 + 0.12, u1 - 0.12, fld);
      band(u0 + 0.06, u0 + 0.08, acc); band(u1 - 0.08, u1 - 0.06, acc);
      if (dh > 0.8) { lozenge(g, x1, y1, w1, x2, y2, w2, sd * (u0 + 0.095), 0.03, acc); lozenge(g, x1, y1, w1, x2, y2, w2, sd * (u1 - 0.095), 0.03, acc); }
      // the medallion in the middle of the rug
      const m = (u0 + u1) / 2, hL = (L - 4) / 2, hw = (q) => Math.max(0, (u1 - u0) * 0.34 * (1 - Math.abs((q - 2) / hL - 1)));
      const a = hw(k), b = hw(k + 1);
      if (a > 0.01 || b > 0.01) {
        quadU(g, x1, y1, w1, x2, y2, w2, sd * (m - a), sd * (m + a), sd * (m - b), sd * (m + b), acc);
        const c = (q) => Math.max(0, hw(q) - 0.06), ca = c(k), cb = c(k + 1);
        if (ca > 0 || cb > 0) quadU(g, x1, y1, w1, x2, y2, w2, sd * (m - ca), sd * (m + ca), sd * (m - cb), sd * (m + cb), bord);
        const d = (q) => Math.max(0, hw(q) * 0.4 - 0.03), da = d(k), db = d(k + 1);
        if (da > 0 || db > 0) quadU(g, x1, y1, w1, x2, y2, w2, sd * (m - da), sd * (m + da), sd * (m - db), sd * (m + db), fr);
      }
    }
  }
  // the boost pads: a navy pad, gold chevrons lighting up one after another
  function pads(g, s, x1, y1, w1, x2, y2, w2) {
    const list = padAt.get(s.i); if (!list) return;
    for (const { p, k } of list) {
      const P = (pc, off) => [lerp(x1, x2, pc) + (p.x + off) * lerp(w1, w2, pc), lerp(y1, y2, pc)];
      const q = (pa, pb, xa, xb, col) => { const a = P(pa, xa), b = P(pa, xb), c = P(pb, xb), d = P(pb, xa); poly(g, a[0], a[1], b[0], b[1], c[0], c[1], d[0], d[1], col); };
      const hw = 0.26, e = Math.max(0.012, 0.9 / Math.max(1, w1));
      q(0, 1, -hw - e, hw + e, O);
      q(k === 0 ? 0.06 : 0, k === p.len - 1 ? 0.94 : 1, -hw, hw, NAVY);
      const lit = Math.floor(now * 9) % p.len === k;
      g.fillStyle = lit ? "#fffbe6" : GOLDL; g.beginPath();
      [[-0.17, 0.12], [0, 0.55], [0.17, 0.12], [0.17, 0.42], [0, 0.88], [-0.17, 0.42]].forEach(([u, v], n) => { const pt = P(v, u); n ? g.lineTo(pt[0], pt[1]) : g.moveTo(pt[0], pt[1]); }); g.closePath(); g.fill();
    }
  }

  // ---------- moving things by the road (returns true if it drew the sprite itself) ----------
  function ahead(sp) {
    const R = window.__racer, me = R && R.player && R.player(); if (!me || !TR || sp.seg == null) return 999;
    const d = mod(sp.seg - TR.at(me.z).i, TR.N); return d > TR.N / 2 ? d - TR.N : d;
  }
  const nearFade = (sp, d0, d1) => clamp((ahead(sp) - d0) / (d1 - d0), 0, 1);
  function glowAt(g, x, y, r, t, ph) {   // a soft warm glow (a lamp lit): pulses a touch
    if (r < 2) return; const a = g.globalAlpha, p = 0.78 + 0.22 * Math.sin(t * 3.3 + ph * 1.7);
    g.globalAlpha = a * 0.6 * p; g.drawImage(GLOW, x - r, y - r, r * 2, r * 2); g.globalAlpha = a;
  }
  // fireflies in a jar (or a lantern): little lights wandering about inside and blinking
  function flies(g, cx, cy, rx, ry, s, t, ph, n) {
    const a = g.globalAlpha;
    for (let j = 0; j < n; j++) {
      const q = Math.sin(t * (1.6 + j * 0.3) + j * 2.1 + ph); if (q < -0.2) continue;
      const x = cx + Math.sin(t * (0.7 + j * 0.23) + j * 1.7 + ph) * rx, y = cy + Math.cos(t * (0.9 + j * 0.19) + j * 2.3 + ph) * ry, r = s * (0.6 + 0.4 * q);
      g.globalAlpha = a * (0.55 + 0.45 * q); g.drawImage(FLY, x - r, y - r, r * 2, r * 2);
    }
    g.globalAlpha = a;
  }
  // where on a sprite's canvas a point is on screen
  const geo = (sx, sy, ww, cw, ch) => { const u = ww / cw, top = sy - ch * u; return { u, top, X: (x) => sx + (x - cw / 2) * u, Y: (y) => top + y * u }; };
  // a pop-up springing up out of the page as you come (a bouncy spring, then still)
  function popScale(sp) { const d = ahead(sp); if (d > 900 || d < 40) return 1; if (d > 76) return 0; const p = (76 - d) / 36; return 1 - Math.exp(-5 * p) * Math.cos(10 * p); }
  function popDraw(g, m, sx, sy, ww, clip, sp, draw) {
    const s = Math.max(0.05, popScale(sp));
    if (s > 0.995 && s < 1.005) { draw(m, sx, sy, ww, clip); return; }
    g.save(); g.translate(sx, sy); g.scale(1 + (1 - Math.min(1, s)) * 0.06, s); draw(m, 0, 0, ww, clip == null ? null : (clip - sy) / s); g.restore();
  }
  // (fence sweep) roadside fences run ALONG the road's edge, post to post (js/scenery.js KIT.fence), not as pictures facing you
  const FENCES = { librail: { kinds: ["librail"], W: 900, h: 1800, pw: 120, post: OAK, cap: "flat", capC: WAL, every: 3, rails: [[1800, 150, WAL, 0]] } };
  function special(g, sp, sx, sy, ww, clip, t, draw, SP, DPR) {
    const k = sp.kind, ph = sp.ph || 0;
    if (FENCES[sp.kind]) return window.SCENE.kit.fence(g, sp, sx, sy, ww, clip, FENCES[sp.kind]);
    DPRn = DPR;
    if (k === "libjar") {
      const v = sp.v || 0, m = SP["libjar" + v]; draw(m, sx, sy, ww, clip);
      const G = geo(sx, sy, ww, 220, 360); if (G.Y(100) > clip || ww < 6) return true;
      const cl = KIT().clipTo(g, clip);
      glowAt(g, G.X(110), G.Y(190), 150 * G.u, t, ph);
      flies(g, G.X(110), G.Y(190), 46 * G.u, 60 * G.u, 16 * G.u, t, ph, 5);
      if (cl) g.restore();
      return true;
    }
    if (k === "libtable") {
      draw(SP.libtable, sx, sy, ww, clip);
      const G = geo(sx, sy, ww, TB.w, TB.h); if (G.Y(100) < clip) for (const [x] of TB.lamps) glowAt(g, G.X(x), G.Y(150), 150 * G.u, t, x + ph);
      return true;
    }
    if (k === "libflamp") { draw(SP.libflamp, sx, sy, ww, clip); const G = geo(sx, sy, ww, 320, 900); if (G.Y(140) < clip) glowAt(g, G.X(160), G.Y(150), 220 * G.u, t, ph); return true; }
    if (k === "libglobe" || k === "libbglobe") {   // the globe spinning slowly in its brass meridian
      draw(SP.libgstand, sx, sy, ww, clip);
      const G = geo(sx, sy, ww, GLB.w, GLB.h), r = GLB.r * G.u, cx = G.X(GLB.cx), cy = G.Y(GLB.cy);
      if (cy - r > clip || r < 2) return true;
      const cl = KIT().clipTo(g, clip);
      g.save(); g.translate(cx, cy); g.rotate(0.41);
      g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.save(); g.clip();
      const mk2 = 2 * r / 200, cw = 400 * mk2, off = mod(t * 0.16 + ph, 1) * cw, mp = A.pick(SP.libgmap, 800 * mk2 * DPR);
      g.drawImage(mp, -r - off, -r, 800 * mk2, 2 * r);
      g.drawImage(SHADE, -r, -r, 2 * r, 2 * r);
      g.restore();
      g.strokeStyle = O; g.lineWidth = Math.max(1, r * 0.045); g.stroke();
      g.restore();
      if (cl) g.restore();
      return true;
    }
    if (k === "libbanker") {   // the banker's lamp: its glow and the pool of warm light on the table
      draw(SP.libbanker, sx, sy, ww, clip);
      const G = geo(sx, sy, ww, BK.w, BK.h); if (G.Y(120) > clip) return true;
      const cl = KIT().clipTo(g, clip);
      g.fillStyle = "rgba(255,226,150,.22)"; g.beginPath(); g.ellipse(G.X(350), G.Y(500), 250 * G.u, 46 * G.u, 0, 0, Math.PI * 2); g.fill();
      glowAt(g, G.X(350), G.Y(300), 300 * G.u, t, ph);
      if (cl) g.restore();
      return true;
    }
    if (k === "libtea") {   // the tea table: Spot of Tea's own china on it, steam curling off the cups and the kettle
      draw(SP.libtea, sx, sy, ww, clip);
      const G = geo(sx, sy, ww, TT.w, TT.h); if (G.Y(100) > clip || ww < 10) return true;
      const cl = KIT().clipTo(g, clip);
      TT.items.forEach(([name, x, y, size], n) => {
        const m = SP["libt" + name] || (name === "cup" ? SP.libcupf : null); if (!m) return;
        const w = size * G.u, h = w * m[0].height / m[0].width;
        g.drawImage(A.pick(m, w * DPR), G.X(x) - w / 2, G.Y(y) - h, w, h);
        if (name === "cup" || name === "kettle") KIT().smoke(g, G.X(x + (name === "kettle" ? -88 : 0)), G.Y(y) - h * (name === "kettle" ? 0.74 : 0.9), w * (name === "kettle" ? 0.09 : 0.16), t * 1.4, n * 0.37);
      });
      if (cl) g.restore();
      return true;
    }
    if (k === "libcup") {
      const m = SP.libcupf; draw(m, sx, sy, ww, clip);
      const h = ww * m[0].height / m[0].width; if (sy - h < clip) KIT().smoke(g, sx, sy - h * 0.9, ww * 0.16, t * 1.4, ph);
      return true;
    }
    if (k === "libarch") {   // a book arch over the aisle: its candle flickering, a firefly lantern under the keystone
      const a = Math.min(KIT().fade(sp), nearFade(sp, 1, 5)); if (a <= 0) return true;
      const G = geo(sx, sy, ww, BA.w, BA.h);
      g.globalAlpha = a; draw(SP.libarch, sx, sy, ww, clip);
      if (G.top < clip) {
        const cl = KIT().clipTo(g, clip);
        flame(g, G.X(BA.cand[0]), G.Y(BA.cand[1] - 126), 44 * G.u, t, ph);
        const jx = G.X(BA.cx), jy = G.Y(BA.cy - BA.ry + 120);
        g.drawImage(A.pick(SP.libjar1, 120 * G.u * DPR), jx - 60 * G.u, jy - 98 * G.u, 120 * G.u, 196 * G.u);
        glowAt(g, jx, jy, 110 * G.u, t, ph); flies(g, jx, jy, 22 * G.u, 30 * G.u, 10 * G.u, t, ph, 4);
        if (cl) g.restore();
      }
      g.globalAlpha = 1;
      return true;
    }
    if (k === "libladder") {   // the rolling ladder gliding to and fro along its rail
      const dx = Math.sin(t * 0.33 + ph) * ww * 0.18;
      draw(SP.libladder, sx + dx, sy, ww, clip);
      return true;
    }
    if (k === "libworm") {   // the bookworm: a little caterpillar in glasses peeking out of its book, looking about
      draw(SP.libworm, sx, sy, ww, clip);
      const G = geo(sx, sy, ww, 360, 560), hr = 46 * G.u, hx = G.X(180), hy = G.Y(200);
      if (hy - hr * 3 > clip || hr < 2) return true;
      const q = mod(t * 0.22 + ph * 0.3, 1), up = q < 0.1 ? q / 0.1 : q < 0.7 ? 1 : q < 0.8 ? 1 - (q - 0.7) / 0.1 : 0;
      if (up <= 0) return true;
      const cl = KIT().clipTo(g, clip);
      g.save(); g.beginPath(); g.arc(hx, hy, hr * 0.96, 0, Math.PI); g.lineTo(hx - hr * 0.96, hy - hr * 6); g.lineTo(hx + hr * 0.96, hy - hr * 6); g.closePath(); g.clip();
      const wwm = hr * 2.4, wh = wwm * 260 / 200, look = Math.sin(t * 1.3 + ph) * 0.18 * up;
      g.translate(hx, hy + hr * 0.5 - up * hr * 1.9); g.rotate(look);
      g.drawImage(A.pick(SP.libwormc, wwm * DPR), -wwm / 2, -wh * 0.27, wwm, wh);
      g.restore();
      if (cl) g.restore();
      return true;
    }
    if (k === "libstair") {
      const a = KIT().fade(sp); if (a <= 0) return true;
      const G = geo(sx, sy, ww, STR.w, STR.h);
      g.globalAlpha = a; draw(SP.libstair, sx, sy, ww, clip);
      if (G.top < clip) for (const [x, y] of STR.lamps) glowAt(g, G.X(x), G.Y(y), 120 * G.u, t, x);
      g.globalAlpha = 1;
      return true;
    }
    if (k === "libsconce") { draw(SP.libsconce, sx, sy, ww, clip); const G = geo(sx, sy, ww, SCN.w, SCN.h); if (G.top < clip) { const cl = KIT().clipTo(g, clip); flame(g, G.X(SCN.wick[0]), G.Y(SCN.wick[1]), 30 * G.u, t, ph); if (cl) g.restore(); } return true; }
    if (k === "libcandle") { draw(SP.libcandle, sx, sy, ww, clip); const G = geo(sx, sy, ww, CND.w, CND.h); if (G.top < clip) { const cl = KIT().clipTo(g, clip); flame(g, G.X(CND.wick[0]), G.Y(CND.wick[1]), 44 * G.u, t, ph); if (cl) g.restore(); } return true; }
    if (k === "libink") {   // the inkwell: its quill swaying gently in it
      const a = KIT().fade(sp); if (a <= 0) return true;
      const G = geo(sx, sy, ww, INK.w, INK.h), qw = QL.w * G.u * 0.95, qh = qw * QL.h / QL.w;
      g.globalAlpha = a;
      if (G.Y(60) < clip) {
        const cl = KIT().clipTo(g, clip);
        g.save(); g.translate(G.X(INK.quill[0]), G.Y(INK.quill[1])); g.rotate(-0.22 + Math.sin(t * 0.9 + ph) * 0.06);
        g.drawImage(A.pick(SP.libquill, qw * DPR), -qw / 2, -qh * 0.98, qw, qh); g.restore();
        if (cl) g.restore();
      }
      draw(SP.libink, sx, sy, ww, clip);
      g.globalAlpha = 1;
      return true;
    }
    if (k === "libhour") {   // the hourglass: its sand running down, and over it flips
      const G = geo(sx, sy, ww, HG.w, HG.h);
      if (G.top > clip || ww < 10) { draw(SP.libhour, sx, sy, ww, clip); return true; }
      const cyc = 18, q = mod(t + ph * 5, cyc) / cyc, rot = q > 0.94 ? (q - 0.94) / 0.06 * Math.PI : 0, f = Math.min(1, q / 0.94);
      const cl = KIT().clipTo(g, clip);
      g.save(); g.translate(G.X(0), G.Y(0)); g.scale(G.u, G.u);
      if (rot) { g.translate(150, 240); g.rotate(rot); g.translate(-150, -240); }
      g.drawImage(A.pick(SP.libhourg, ww * DPR), 0, 0, HG.w, HG.h);
      g.save(); bulbPath(g); g.clip(); g.fillStyle = "#f0c27a";
      if (f < 1) g.fillRect(0, 96 + 140 * f, 300, 240 - 96 - 140 * f);
      g.beginPath(); g.moveTo(50, 412); g.quadraticCurveTo(150, 410 - 260 * f, 250, 412); g.closePath(); g.fill();
      g.fillStyle = "#d9a55c"; if (f < 1) g.fillRect(170, 96 + 140 * f, 130, 240 - 96 - 140 * f);
      if (f < 1 && !rot) { g.fillRect(148, 236, 4, 410 - 130 * f - 236); }
      g.restore();
      g.drawImage(A.pick(SP.libhourov, ww * DPR), 0, 0, HG.w, HG.h);
      g.restore();
      if (cl) g.restore();
      return true;
    }
    if (k === "libmouth") {   // the tunnel's mouth: its candle and its firefly jar, easing out as you go in
      const a = Math.min(KIT().fade(sp), nearFade(sp, 0, 3)); if (a <= 0) return true;
      const G = geo(sx, sy, ww, MO.w, MO.h);
      g.globalAlpha = a; draw(SP.libmouth, sx, sy, ww, clip);
      if (G.top < clip && MO.cand) {
        const cl = KIT().clipTo(g, clip);
        flame(g, G.X(MO.cand[0]), G.Y(MO.cand[1]), 46 * G.u, t, ph);
        glowAt(g, G.X(MO.jar[0]), G.Y(MO.jar[1]), 90 * G.u, t, 1); flies(g, G.X(MO.jar[0]), G.Y(MO.jar[1]), 22 * G.u, 30 * G.u, 10 * G.u, t, 1, 4);
        if (cl) g.restore();
      }
      g.globalAlpha = 1;
      return true;
    }
    if (k === "librib") {
      const a = nearFade(sp, 0, 3); if (a <= 0) return true;
      const v = sp.v || 0; g.globalAlpha = a; draw(SP["librib" + v], sx, sy, ww, clip);
      if (v) { const G = geo(sx, sy, ww, RIB.w, RIB.h); if (G.top < clip) { const cl = KIT().clipTo(g, clip); const jx = G.X(800), jy = G.Y(RIB.top + 170); glowAt(g, jx, jy, 160 * G.u, t, ph); flies(g, jx, jy, 30 * G.u, 40 * G.u, 13 * G.u, t, ph, 5); if (cl) g.restore(); } }
      g.globalAlpha = 1;
      return true;
    }
    if (k === "libflut") { const f = [0, 1, 0, 2][mod(Math.floor(t * 4 + ph), 4)]; draw(SP["libflut" + f], sx, sy, ww, clip); return true; }
    if (k === "libparch") {   // the pages arching over the road, fluttering
      const a = Math.min(KIT().fade(sp), nearFade(sp, 1, 5)); if (a <= 0) return true;
      const f = [0, 1, 0, 2][mod(Math.floor(t * 2.5 + ph), 4)];
      g.globalAlpha = a; draw(SP["libparch" + f], sx, sy, ww, clip); g.globalAlpha = 1;
      return true;
    }
    if (k === "libptree0" || k === "libptree1" || k === "libptree2" || k === "libphouse") {
      popDraw(g, SP[k], sx, sy, ww, clip, sp, draw);
      if (k === "libphouse" && popScale(sp) > 0.98) { const G = geo(sx, sy, ww, PH.w, PH.h); if (G.top < clip) KIT().smoke(g, G.X(PH.chim[0]), G.Y(PH.chim[1]), ww * 0.05, t, ph); }
      return true;
    }
    if (k === "libpdragon") {   // the book dragon: his wings beating slowly, breathing, smoke curling from his nostrils,
      // his throat glowing warm now and then (a real dragon: he doesn't pop up, he's there all along)
      const f = mod(Math.floor(t * 1.6 + ph), 2), b = Math.sin(t * 1.3 + ph) * ww * 0.006;
      draw(SP["libpdragon" + f], sx, sy - b, ww, clip == null ? null : clip - b);
      const G = geo(sx, sy - b, ww, DG.w, DG.h); if (G.top > clip || ww < 12) return true;
      const cl = KIT().clipTo(g, clip), glo = Math.max(0, Math.sin(t * 0.7 + ph));
      if (glo > 0.05) { g.globalAlpha = glo * 0.5; const rg = g.createRadialGradient(G.X(DG.throat[0]), G.Y(DG.throat[1]), 0, G.X(DG.throat[0]), G.Y(DG.throat[1]), 90 * G.u); rg.addColorStop(0, "rgba(255,190,90,.9)"); rg.addColorStop(1, "rgba(255,150,60,0)"); g.fillStyle = rg; g.fillRect(G.X(DG.throat[0]) - 90 * G.u, G.Y(DG.throat[1]) - 90 * G.u, 180 * G.u, 180 * G.u); g.globalAlpha = 1; }
      KIT().smoke(g, G.X(DG.nose[0]), G.Y(DG.nose[1]), 22 * G.u, t * 1.2, ph);
      if (cl) g.restore();
      return true;
    }
    if (k === "libpcastle") {
      const a = Math.min(KIT().fade(sp), nearFade(sp, 1, 5)); if (a <= 0) return true;
      g.globalAlpha = a; popDraw(g, SP.libpcastle, sx, sy, ww, clip, sp, draw); g.globalAlpha = 1;
      return true;
    }
    if (k === "libribbon" || k === "libplant0" || k === "libplant1") { KIT().sway(g, SP[k], sx, sy, ww, clip, t, ph, k === "libribbon" ? 0.06 : 0.035, draw); return true; }
    if (k === "libpane0" || k === "libpane1" || k === "libpane2") {   // the great window: its stars twinkling
      draw(SP[k], sx, sy, ww, clip);
      const G = geo(sx, sy, ww, PN.w, PN.h), tw = PN_TW[+k[7]]; if (G.top > clip || ww < 20 || !tw) return true;
      const cl = KIT().clipTo(g, clip);
      for (let j = 0; j < tw.length; j++) { const q = Math.sin(t * 2.4 + j * 2.9 + sp.seg); if (q < 0.5) continue; const r = 14 * G.u * (q - 0.5) / 0.5 + 0.8; g.drawImage(TWK, G.X(tw[j][0]) - r, G.Y(tw[j][1]) - r, r * 2, r * 2); }
      if (cl) g.restore();
      return true;
    }
    if (k === "libplane") {   // a paper plane gliding, banking as it turns
      const lift = (sp.high ? 3200 : 1500) * ww / 900, q = t * 0.45 + ph, dx = Math.sin(q) * ww * 2.2, bob = Math.sin(t * 1.1 + ph) * ww * 0.3, dir = Math.cos(q) >= 0 ? 1 : -1;
      const y = sy - lift + bob; if (y - ww > clip || ww < 2) return true;
      g.save(); g.translate(sx + dx, y); g.scale(dir, 1); g.rotate(Math.cos(q) * dir * 0.18 + 0.08);
      g.drawImage(A.pick(SP.libplane, ww * DPR), -ww / 2, -ww * 0.27, ww, ww * 160 / 300); g.restore();
      return true;
    }
    if (k === "libclock") {   // the grandfather clock: the real time on its dial, its pendulum swinging over your head
      const a = Math.min(KIT().fade(sp), nearFade(sp, 1, 4)); if (a <= 0) return true;
      const G = geo(sx, sy, ww, CK.w, CK.h);
      g.globalAlpha = a; draw(SP.libclock, sx, sy, ww, clip);
      if (G.top < clip) {
        const cl = KIT().clipTo(g, clip), [dx0, dy0, dx1, dy1] = CK.door, ins = 12, cxd = (dx0 + dx1) / 2, rd = (dx1 - dx0) / 2 - ins;
        g.save(); g.beginPath(); g.moveTo(G.X(dx0 + ins), G.Y(dy1 - ins)); g.lineTo(G.X(dx0 + ins), G.Y(dy0 + rd + ins)); g.arc(G.X(cxd), G.Y(dy0 + rd + ins), rd * G.u, Math.PI, 0); g.lineTo(G.X(dx1 - ins), G.Y(dy1 - ins)); g.closePath(); g.clip();
        const sw = Math.sin(t * Math.PI) * 0.16, u = G.u, L = CK.rod * u;
        g.translate(G.X(CK.pivot[0]), G.Y(CK.pivot[1])); g.rotate(sw);
        rr(g, -7 * u, 0, 14 * u, L, 6 * u); g.fillStyle = GOLDD; g.fill();
        circ(g, 0, L, 64 * u); g.fillStyle = GOLD; g.fill(); g.strokeStyle = O; g.lineWidth = Math.max(1, 8 * u); g.stroke();
        circ(g, 0, L, 40 * u); g.fillStyle = GOLDL; g.fill(); circ(g, -18 * u, L - 20 * u, 12 * u); g.fillStyle = "rgba(255,255,255,.7)"; g.fill();
        g.restore();
        KIT().clock(g, SP.libclk, G.X(CK.dial[0]), G.Y(CK.dial[1]), CK.dial[2] * G.u * 0.9);
        if (cl) g.restore();
      }
      g.globalAlpha = 1;
      return true;
    }
    return false;
  }

  // ---------- the obstacles: pencils rolling across the desk, toppling dominoes, the sliding eraser ----------
  function obstacle(g, o, ox, oy, sc, clip, DPR, SP) {
    const cw = g.canvas.width / DPR, clipIt = clip < oy + 2;
    if (o.kind === "pencil") {
      const r = 1300 * 0.22 * sc, hy = o.bounce * r * 0.3;
      if (r < 0.8 || oy - r * 2 - hy > clip + 2) return;
      if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, cw + 40, clip + 20); g.clip(); }
      g.fillStyle = "rgba(40,24,20,.26)"; g.beginPath(); g.ellipse(ox, oy, r * 0.95, r * 0.2, 0, 0, Math.PI * 2); g.fill();
      const d = r * 2; g.save(); g.translate(ox, oy - hy - r); g.rotate(o.rot); g.drawImage(A.pick(SP["libpencil" + o.c], d * DPR), -r, -r, d, d); g.restore();
      if (clipIt) g.restore();
      return;
    }
    if (o.kind === "domino") {   // standing tall, or tipping over away from you onto its face-up back (its pips baked in)
      const w = 360 * sc, h = w * 1.9, f = clamp(o.fall, 0, 1), sy = Math.max(0.1, Math.cos(f * Math.PI / 2));
      if (w < 1 || oy - h * sy > clip + 2) return;
      if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, cw + 40, clip + 20); g.clip(); }
      g.fillStyle = "rgba(40,24,20,.24)"; g.beginPath(); g.ellipse(ox, oy, w * 0.5, w * 0.12, 0, 0, Math.PI * 2); g.fill();
      g.save(); g.translate(ox, oy); g.scale(1, sy);
      g.drawImage(A.pick(SP["libdom" + o.c], w * DPR), -w / 2, -h, w, h);
      g.restore();
      if (clipIt) g.restore();
      return;
    }
    if (o.kind === "eraser") {   // the eraser sliding to and fro, squashing a little as it turns at each end
      const w = 700 * sc * (1 + o.squash * 0.08), h = 700 * sc * 260 / 420 * (1 - o.squash * 0.1);
      if (w < 1 || oy - h > clip + 2) return;
      if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, cw + 40, clip + 20); g.clip(); }
      g.fillStyle = "rgba(40,24,20,.24)"; g.beginPath(); g.ellipse(ox, oy, w * 0.5, w * 0.1, 0, 0, Math.PI * 2); g.fill();
      g.drawImage(A.pick(SP.liberaser, w * DPR), ox - w / 2, oy - h * 0.95, w, h);
      if (clipIt) g.restore();
    }
  }

  // ---------- atmosphere: fireflies drifting through the air, the tunnel's dim warm dark ----------
  let fxSeed = 5; const rand = () => { fxSeed = (fxSeed * 16807) % 2147483647; return fxSeed / 2147483647; };
  const motes = [];
  let last = 0, dark = 0, muffled = false;
  function setMuffle(on) { if (on === muffled) return; muffled = on; try { if (window.MUSIC && MUSIC.muffle) MUSIC.muffle(on); } catch (e) { /* no matter */ } }
  function fx(g, o) {
    const tnow = performance.now(); let dt = last ? (tnow - last) / 1000 : 0; last = tnow; dt = Math.min(0.05, Math.max(0, dt));
    const W = o.W, H = o.H;
    const R = window.__racer, me = R && R.player && R.player(), ps = me && TR ? TR.at(me.z) : null;
    const tun = !!(ps && ps.zone === "tunnel");
    setMuffle(!!(o.live && tun));
    if (o.live) {
      // (bgfix: how deep in the book tunnel, by distance, smoothstepped like the pirate cave's: in over 40 pieces, out
      // over the last 72, so coming out into the lamplight is a gentle brightening)
      let deep = 0;
      if (ps && TR.stretch) { const ci = mod(me.z / TR.SEG, TR.N), q = clamp(Math.min((ci - TR.stretch.tunnel) / 40, (TR.stretch.book - ci) / 72), 0, 1); deep = q * q * (3 - 2 * q); }
      dark += (deep - dark) * Math.min(1, dt * 10); if (dark < 0.002) dark = 0;
      const want = 14;
      while (motes.length < want) motes.push({ x: rand() * W, y: H * (0.1 + rand() * 0.8), vx: (rand() - 0.5) * 20, vy: -(3 + rand() * 8), ph: rand() * 6, s: H * (0.007 + rand() * 0.007) });
      for (const p of motes) { p.ph += dt; p.y += (p.vy + Math.sin(p.ph * 1.3) * 8) * dt; p.x += (p.vx + Math.sin(p.ph) * 12 - o.curve * o.speed * 90) * dt; if (p.y < H * 0.05 || p.x < -20 || p.x > W + 20) { p.y = H * (0.5 + rand() * 0.45); p.x = rand() * W; } }
    }
    if (dark > 0.01) { g.globalAlpha = dark * 0.55; g.drawImage(VIGN, -2, -2, W + 4, H + 4); g.globalAlpha = 1; }
    for (const p of motes) {   // drifting fireflies, blinking soft gold
      const q = Math.sin(p.ph * 2.1); if (q < -0.1) continue;
      g.globalAlpha = (0.35 + 0.55 * q) * (0.75 + dark * 0.25); g.drawImage(FLY, p.x - p.s * 2, p.y - p.s * 2, p.s * 4, p.s * 4);
    }
    g.globalAlpha = 1;
  }

  // ---------- the menu card's little picture ----------
  function card(w, h, SP) {
    return A.bake(w, h, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, h * 0.55); gr.addColorStop(0, "#111833"); gr.addColorStop(1, "#4a3c64"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 4; k++) { const x = w * (0.08 + k * 0.26); g.fillStyle = "#3a2630"; g.fillRect(x, h * 0.18, w * 0.14, h * 0.4); for (let r = 0; r < 4; r++) for (let b = 0; b < 6; b++) { g.fillStyle = CLOTH[(k * 7 + r * 3 + b) % 12][0]; g.fillRect(x + 2 + b * w * 0.021, h * (0.21 + r * 0.09), w * 0.016, h * 0.07); } }
      g.fillStyle = "#6a4030"; g.fillRect(0, h * 0.5, w, h * 0.5);
      g.fillStyle = PAGE; g.beginPath(); g.moveTo(w * 0.3, h * 0.52); g.lineTo(w * 0.7, h * 0.52); g.lineTo(w * 1.05, h); g.lineTo(-w * 0.05, h); g.fill();
      g.fillStyle = BURG; g.beginPath(); g.moveTo(w * 0.455, h * 0.52); g.lineTo(w * 0.545, h * 0.52); g.lineTo(w * 0.86, h); g.lineTo(w * 0.14, h); g.fill();
      g.fillStyle = PARCH[0]; g.beginPath(); g.moveTo(w * 0.465, h * 0.52); g.lineTo(w * 0.535, h * 0.52); g.lineTo(w * 0.82, h); g.lineTo(w * 0.18, h); g.fill();
      const c = SP.libclock[0], ch = h * 0.7, cww = ch * c.width / c.height; g.drawImage(c, w * 0.5 - cww / 2, h * 0.6 - ch, cww, ch);
      const b = SP.libbanker[0], bw = w * 0.24; g.drawImage(b, w * 0.76, h * 0.96 - bw * b.height / b.width, bw, bw * b.height / b.width);
      const t = SP.libptree0[0], tw = w * 0.16; g.drawImage(t, w * 0.04, h * 0.92 - tw * t.height / t.width, tw, tw * t.height / t.width);
    }, 2);
  }

  function setTrack(T) {
    TR = T; alt = 0; motes.length = 0; dark = 0; inTunnel = false;
    padAt = new Map();
    for (const p of T.pads || []) for (let k = 0; k < p.len; k++) { const i = (p.seg + k) % T.N; (padAt.get(i) || padAt.set(i, []).get(i)).push({ p, k }); }
    // the rugs: one after another down the reading room's floor on your right, narrow runners in front of the shelves
    rugAt = new Map(); let rc = 0;
    const floor = (i) => { const z = T.segs[mod(i, T.N)].zone; return z === "room" || z === "nook" || z === "clock"; };
    const addRug = (a, len, side, u0, u1) => { const r = { a, len, side, u0, u1, c: rc++ % RUGC.length }; for (let k = 0; k < len; k++) { const i = mod(a + k, T.N); (rugAt.get(i) || rugAt.set(i, []).get(i)).push(r); } };
    for (const [side, len, gap, u0, u1, off] of [[1, 26, 7, 1.26, 3.6, 0], [-1, 34, 12, 1.22, 1.64, 9]]) {
      for (let i = off; i < T.N;) {
        let ok = true; for (let k = -2; k < len + 2; k++) if (!floor(i + k) || Math.abs(i + k - T.START) < 3) { ok = false; break; }
        if (ok) { addRug(i, len, side, u0, u1); i += len + gap; } else i++;
      }
    }
  }
  // Spot of Tea's own china (js/tieins.js reads it): baked into this world's canvases while it's the world being raced
  function teaChina(SP, imgs) {
    for (const name of ["dragon", "cup"]) { const im = imgs[name]; if (!im || !im.width) continue; SP["libt" + name] = A.mips(A.toCanvas(im, 260, 260 * im.height / im.width)); }
  }
  let GLOW = null, TWK = null, FLY = null, SHADE = null, VIGN = null;
  function bakeAll(SP, WORLD_W) {
    const M = A.mips;
    for (let v = 0; v < 4; v++) { SP["libshelf" + v] = M(shelfPanel(v)); SP["libpencil" + v] = M(pencilEnd(v)); }
    for (let v = 0; v < 3; v++) { SP["libcol" + v] = SP["libshelf" + ((v + 1) % 4)]; SP["libjar" + v] = M(jar(v)); SP["libstack" + v] = M(bookStack(v)); SP["libptree" + v] = M(popTree(v)); SP["libdom" + v] = M(dominoArt(v)); SP["libpane" + v] = M(pane(v)); }
    for (let f = 0; f < 3; f++) { SP["libflut" + f] = M(flutter(f)); SP["libparch" + f] = M(pageArch(f)); }
    for (let v = 0; v < 2; v++) { SP["librib" + v] = M(tunnelRib(v)); SP["libpdragon" + v] = M(realDragon(v)); SP["libplant" + v] = M(plant(v)); }
    SP.libjar = SP.libjar0; SP.libpdragon = SP.libpdragon0; SP.libparch = SP.libparch0; SP.libflut = SP.libflut0; SP.librib = SP.librib0;
    SP.libladder = M(ladder()); SP.libarch = M(bookArch(0)); SP.libworm = M(wormBook()); SP.libwormc = M(wormArt());
    for (let v = 0; v < 3; v++) SP["libpile" + v] = M(floorPile(v));
    for (let v = 0; v < 2; v++) SP["libcush" + v] = M(cushion(v));
    SP.libpens = M(pencils());
    SP.libtable = M(readingTable()); SP.libflamp = M(floorLamp()); SP.libbanker = M(banker()); SP.libchair = M(chair()); SP.libtea = M(teaTable()); SP.libfoot = M(footstool());
    SP.libgstand = M(globeStand()); SP.libgmap = M(globeMap()); SP.libglobe = SP.libgstand; SP.libbglobe = SP.libgstand;
    SP.librail = M(baluster()); SP.libsconce = M(sconce()); SP.libstair = M(staircase());
    SP.libink = M(inkwell()); SP.libquill = M(quillArt()); SP.libcandle = M(candle()); SP.libpot = M(pencilPot()); SP.libhour = M(hourGlass(true)); SP.libhourg = M(hourGlass(false)); SP.libhourov = M(hourGlassOver()); SP.libmag = M(magnifier()); SP.libcupf = M(cupArt()); SP.libtkettle = M(teapotArt()); SP.libcup = SP.libcupf;
    SP.libmouth = M(mouth());
    SP.libpcastle = M(popCastle()); SP.libphouse = M(popHouse()); SP.libribbon = M(ribbon());
    SP.libcurtain = M(curtain()); SP.libscope = M(telescope()); SP.libplane = M(plane());
    SP.libclock = M(clock()); SP.libclk = M(window.SCENE.kit.clockFace(120, GOLD)); SP.liberaser = M(eraserArt());
    const sign = (a, b, ic) => M(signCard(a, b, 420, 320, (g, w, h) => medal(g, w / 2, h * 0.6 + 52, ic)));
    SP.libnsign = sign("The Reading Nook", "tea is served", "cup"); SP.libdsign = sign("Dominoes!", "find the gap", "domino");
    SP.libssign = sign("Spiral Stairs", "up and round", "stairs"); SP.libpsign = sign("Rolling pencils!", "steer round them", "pencil");
    SP.libesign = sign("Sliding eraser!", "watch it go", "eraser"); SP.libbsign = sign("Book Tunnel", "then the big book", "book");
    SP.libwsign = sign("The Window Sill", "look at the moon", "moon"); SP.librsign = sign("Down the Ruler", "hold on tight", "ruler");
    SP.libcsign = sign("The Clock", "drive right through", "clock");
    Object.assign(WORLD_W, { libshelf0: 2700, libshelf1: 2700, libshelf2: 2700, libshelf3: 2700, libcol0: 2400, libcol1: 2400, libcol2: 2400,
      libpile0: 1150, libpile1: 1150, libpile2: 1150, libcush0: 1700, libcush1: 1700, libpens: 1500, libtable: 4200, libflamp: 1400, libjar: 560, libglobe: 1600, libbglobe: 2600, libbanker: 3000, libchair: 3600, libtea: 3000, libfoot: 1300,
      libstack0: 2400, libstack1: 2400, libstack2: 2400, libarch: 7550, libladder: 1700, libworm: 1100, libstair: 7600, librail: 900, libsconce: 520,
      libink: 5600, libcandle: 1100, libpot: 1000, libhour: 900, libmag: 1300, libcup: 700, libmouth: 9600, librib: 9400, libflut: 1100,
      libptree0: 1500, libptree1: 1500, libptree2: 1500, libpcastle: 8400, libpdragon: 2700, libphouse: 2000, libribbon: 1000, libparch: 9600,
      libpane0: 2100, libpane1: 2100, libpane2: 2100, libcurtain: 1300, libplant0: 1400, libplant1: 1400, libscope: 1700, libplane: 900, libclock: 6000,
      libnsign: 1100, libdsign: 1100, libssign: 1100, libpsign: 1100, libesign: 1100, libbsign: 1100, libwsign: 1100, librsign: 1100, libcsign: 1100 });
    WW = WORLD_W; SPR = SP;
    GLOW = A.bake(64, 64, (g) => { g.fillStyle = "rgba(255,220,150,.26)"; circ(g, 32, 32, 26); g.fill(); circ(g, 32, 32, 15); g.fill(); }, 1);   // flat pale discs (no soft halo)
    FLY = A.bake(32, 32, (g) => { circ(g, 16, 16, 13); g.fillStyle = "rgba(255,240,170,.4)"; g.fill(); circ(g, 16, 16, 7); g.fillStyle = "#ffdf6e"; g.fill(); circ(g, 16, 16, 3.5); g.fillStyle = "#fff6c8"; g.fill(); }, 1);
    TWK = A.bake(40, 40, (g) => { window.SCENE.parts.twinkle(g, 20, 20, 17); fs(g, "#fffbe6", 3); });
    SHADE = A.bake(200, 200, (g) => { g.beginPath(); g.arc(100, 100, 100, 0, Math.PI * 2); g.clip(); g.fillStyle = "rgba(20,30,70,.32)"; g.beginPath(); g.arc(100, 100, 100, -Math.PI / 2, Math.PI / 2); g.ellipse(100, 100, 46, 100, 0, Math.PI / 2, -Math.PI / 2); g.fill(); ell(g, 62, 58, 30, 18); g.fillStyle = "rgba(255,255,255,.35)"; g.fill(); }, 1);
    VIGN = A.bake(160, 100, (g) => { const gr = g.createRadialGradient(80, 46, 20, 80, 50, 96); gr.addColorStop(0, "rgba(40,20,30,0)"); gr.addColorStop(0.55, "rgba(40,20,30,.25)"); gr.addColorStop(1, "rgba(30,14,22,.85)"); g.fillStyle = gr; g.fillRect(0, 0, 160, 100); }, 1);
    const TE = window.TIEINS && window.TIEINS.TEA;
    if (TE) { if (TE.imgs) teaChina(SP, TE.imgs); else TE.ready = (imgs) => { if (SPR === SP) teaChina(SP, imgs); }; }
  }

  return { bake: bakeAll, setTrack, sky: drawSky, haze: drawHaze, segment, special, obstacle, fx, card };
})();
