// Toot Toot Rally: the beauty layer for Pirate Treasure Cove (js/track-pirate.js), a cheerful, cozy pirate cove.
// Its colours: a turquoise lagoon, warm sandstone sea cliffs in honey and peach layers, honey-brown ship's timber,
// cream sails, navy and coral flags and gold everywhere (doubloons, trims, lanterns). The far view: a bright sky, the far
// islands, the ring of sandstone sea cliffs round the lagoon and the reef with surf breaking on it.
// THE HERO PIECES: THE GREAT PIRATE SHIP ("The Golden Doubloon") you drive right through: up the gangplank, in through the
// carved stern (its gallery windows glowing, its lanterns swinging), across the deck under three masts of billowing sails
// with the jolly flags flying (a heart over crossed gold keys: friendly, no skulls), past the helm and the ship's bell, and
// off the bow in a jump. THE TREASURE CAVE: a sea cave lit by lanterns, its rock ringing the road, gold doubloons heaped up
// either side, glittering. The ROPE BRIDGES strung right over the road in the cliffside town, and the rope SUSPENSION
// BRIDGE out to the sea stack, where the road spirals down round the stack to the beach.
// Points of interest: THE CLOCK LIGHTHOUSE (the real time on its clock, its beam sweeping), the waterfall pouring off the
// cliffs across the lagoon (a rainbow in its spray), the shipwreck on the reef (its little flag still flying), the
// splash-cannon forts, the treasure map signboard, stilted houses with smoke curling from their chimneys.
// Moving all the time: the sea rolls and sparkles, foam laps, boats bob, sails billow, flags flap, the ship rocks,
// lanterns swing and glow, coins glint, gulls and tiny parrots fly over as specks, spray drifts in off the water.
// Same house look as the other tracks: flat fills, the chunky brown outline, big pieces baked once (the biggest at 1x,
// none over 2000 px). Big near pieces fade out smoothly rather than popping.
window.PIRATE = (() => {
  "use strict";
  const A = window.ART, O = A.O, bake = A.bake, rr = A.rr, fs = A.fs, circ = A.circ, ell = A.ell;
  const CREAM = "#fffaf0", SAIL = "#fff4df", SAILD = "#f1dfc0", GOLD = "#f2c14e", GOLDL = "#ffd86a", GOLDD = "#d99a2e",
    WOOD = "#c98f58", WOODL = "#e0b47a", WOODD = "#9c673a", WOODK = "#7f5230", HONEY = "#d9a066",
    NAVY = "#3f6a9a", NAVYD = "#2f5480", CORAL = "#f07a6a", RED = "#e9574a", TEAL = "#5cc0b5", TEALD = "#3fa69b",
    YEL = "#ffe08a", MINT = "#bfe7d8", SKYB = "#a8dcf0", ROSE = "#ff9fb2",
    SAND1 = "#f2c28a", SAND2 = "#e8a868", SAND3 = "#f8d9a6", SAND4 = "#d98f56", SANDK = "#c47a45",
    LEAF = "#5fb85a", LEAFL = "#86cf6e", LEAFD = "#3f9a4e", STONE = "#e9dcc6", STONED = "#d2c0a4";
  const lerp = (a, b, p) => a + (b - a) * p;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  let seed = 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const shadow = (g, x, y, rx, ry) => { ell(g, x, y, rx, ry); g.fillStyle = "rgba(90,60,40,.15)"; g.fill(); };
  function words(g, text, cx, cy, maxW, size, col, font) {
    g.font = `600 ${size}px ${font || "Fredoka, Nunito, system-ui, sans-serif"}`; g.textAlign = "center"; g.textBaseline = "middle";
    const w = g.measureText(text).width; if (w > maxW) { size *= maxW / w; g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; }
    g.fillStyle = col || O; g.fillText(text, cx, cy + size * 0.04);
  }
  // ---------- little drawing helpers ----------
  // timber planks running across (call inside a clip): staggered joints, a nail at each end, a soft grain line
  function planks(g, x, y, w, h, n, c1, c2, lw, sd) {
    seed = sd || 3; const ph = h / n;
    for (let r = 0; r < n; r++) {
      const py = y + r * ph; g.fillStyle = r % 2 ? c1 : c2; g.fillRect(x, py, w, ph);
      g.strokeStyle = "rgba(122,78,50,.22)"; g.lineWidth = lw * 0.5;
      g.beginPath(); g.moveTo(x, py + ph * (0.4 + rnd() * 0.3)); g.bezierCurveTo(x + w * 0.3, py + ph * 0.3, x + w * 0.6, py + ph * 0.7, x + w, py + ph * 0.5); g.stroke();
      let jx = x + (r % 3) * w * 0.17 + rnd() * w * 0.1;
      while (jx < x + w) {
        g.beginPath(); g.moveTo(jx, py); g.lineTo(jx, py + ph); g.strokeStyle = "rgba(122,78,50,.5)"; g.lineWidth = lw * 0.6; g.stroke();
        circ(g, jx - lw * 1.4, py + ph * 0.5, lw * 0.45); g.fillStyle = "rgba(122,78,50,.55)"; g.fill(); circ(g, jx + lw * 1.4, py + ph * 0.5, lw * 0.45); g.fill();
        jx += w * (0.32 + rnd() * 0.22);
      }
      g.beginPath(); g.moveTo(x, py); g.lineTo(x + w, py); g.strokeStyle = O; g.lineWidth = lw * 0.7; g.stroke();
    }
  }
  // sandstone strata (call inside a clip): wavy honey and peach layers with darker seams, little ledges with grass
  // tufts and sea pinks, a few pocks and cracks
  function strata(g, x, y, w, h, lay, sd, grass) {
    seed = sd || 5; const cols = [SAND1, SAND3, SAND2, SAND1, SAND4, SAND3];
    const n = lay || 7, lh = h / n;
    for (let r = 0; r < n; r++) {
      const y0 = y + r * lh, a1 = rnd() * 6, a2 = rnd() * 6;
      g.beginPath(); g.moveTo(x, y0 + lh * 1.2);
      for (let k = 0; k <= 24; k++) { const px = x + w * k / 24; g.lineTo(px, y0 + Math.sin(k * 0.7 + a1) * lh * 0.12 + Math.sin(k * 1.9 + a2) * lh * 0.05); }
      g.lineTo(x + w, y0 + lh * 1.3); g.lineTo(x + w, y + h + 4); g.lineTo(x, y + h + 4); g.closePath();
      g.fillStyle = cols[(r + (sd | 0)) % cols.length]; g.fill();
      g.beginPath(); for (let k = 0; k <= 24; k++) { const px = x + w * k / 24, py = y0 + Math.sin(k * 0.7 + a1) * lh * 0.12 + Math.sin(k * 1.9 + a2) * lh * 0.05; k ? g.lineTo(px, py) : g.moveTo(px, py); }
      g.strokeStyle = "rgba(150,85,45,.55)"; g.lineWidth = Math.max(2, lh * 0.05); g.stroke();
      // a ledge now and then: a lighter lip with a shadow under it, grass and flowers on top
      if (rnd() < 0.75) {
        const lx = x + rnd() * w * 0.8, lw2 = w * (0.12 + rnd() * 0.2), ly = y0 + Math.sin(lx * 0.01 + a1) * lh * 0.1;
        rr(g, lx, ly - lh * 0.06, lw2, lh * 0.14, lh * 0.07); g.fillStyle = "#fbe3bb"; g.fill(); g.strokeStyle = "rgba(122,78,50,.6)"; g.lineWidth = Math.max(2, lh * 0.04); g.stroke();
        g.fillStyle = "rgba(150,85,45,.25)"; g.fillRect(lx + lh * 0.04, ly + lh * 0.08, lw2 - lh * 0.08, lh * 0.08);
        if (grass !== false) for (let q = 0; q < 4; q++) {
          const gx = lx + lw2 * (0.15 + q * 0.22), gs = lh * 0.16;
          g.beginPath(); g.moveTo(gx - gs * 0.6, ly - lh * 0.04); g.quadraticCurveTo(gx - gs * 0.3, ly - gs * 1.3, gx, ly - lh * 0.04); g.quadraticCurveTo(gx + gs * 0.3, ly - gs * 1.5, gx + gs * 0.6, ly - lh * 0.04); g.closePath();
          g.fillStyle = q % 2 ? LEAF : LEAFL; g.fill(); g.strokeStyle = "rgba(122,78,50,.6)"; g.lineWidth = Math.max(1.5, lh * 0.025); g.stroke();
          if (q === 2) { circ(g, gx, ly - gs * 1.1, gs * 0.28); g.fillStyle = q % 4 ? ROSE : CREAM; g.fill(); }
        }
      }
      for (let q = 0; q < 3; q++) { ell(g, x + rnd() * w, y0 + lh * (0.35 + rnd() * 0.45), lh * (0.05 + rnd() * 0.06), lh * 0.035); g.fillStyle = "rgba(150,85,45,.3)"; g.fill(); }
    }
  }
  // level sandstone layers for walls built of side-by-side panels (the stack's rock, the cliffs by the docks): every
  // panel has its layers at the same heights, and the little waves repeat exactly across the panel, so neighbours line
  // up into one long cliff (no blocky seams). Ledges, grass and pocks vary per panel (sd).
  function levelBands(g, w, y0, y1, n, sd) {
    const cols = [SAND3, SAND1, SAND2, SAND1, SAND4, SAND3, SAND2], lh = (y1 - y0) / n, TAU = Math.PI * 2;
    const wave = (r, x) => Math.sin(x / w * TAU * 2 + r * 1.3) * lh * 0.07 + Math.sin(x / w * TAU * 5 + r) * lh * 0.03;
    for (let r = 0; r < n; r++) {
      const yt = y0 + r * lh;
      g.beginPath(); g.moveTo(-2, y1 + 4); for (let k = 0; k <= 30; k++) { const x = -2 + (w + 4) * k / 30; g.lineTo(x, yt + wave(r, x)); } g.lineTo(w + 2, y1 + 4); g.closePath(); g.fillStyle = cols[r % cols.length]; g.fill();
      if (r) { g.beginPath(); for (let k = 0; k <= 30; k++) { const x = -2 + (w + 4) * k / 30; k ? g.lineTo(x, yt + wave(r, x)) : g.moveTo(x, yt + wave(r, x)); } g.strokeStyle = "rgba(150,85,45,.5)"; g.lineWidth = Math.max(2, lh * 0.045); g.stroke(); }
    }
    seed = sd || 3;
    for (let r = 1; r < n; r++) {
      if (rnd() < 0.5) {   // a ledge with grass and a flower
        const lx = rnd() * w * 0.7, lw2 = w * (0.15 + rnd() * 0.15), ly = y0 + r * lh + wave(r, lx);
        rr(g, lx, ly - lh * 0.07, lw2, lh * 0.13, lh * 0.06); g.fillStyle = "#fbe3bb"; g.fill(); g.strokeStyle = "rgba(122,78,50,.55)"; g.lineWidth = Math.max(2, lh * 0.035); g.stroke();
        for (let q = 0; q < 3; q++) { const gx = lx + lw2 * (0.2 + q * 0.3), gs = lh * 0.15; g.beginPath(); g.moveTo(gx - gs * 0.6, ly - lh * 0.05); g.quadraticCurveTo(gx - gs * 0.2, ly - gs * 1.4, gx, ly - lh * 0.05); g.quadraticCurveTo(gx + gs * 0.3, ly - gs * 1.5, gx + gs * 0.6, ly - lh * 0.05); g.closePath(); g.fillStyle = q % 2 ? LEAF : LEAFL; g.fill(); g.strokeStyle = "rgba(122,78,50,.5)"; g.lineWidth = Math.max(1.5, lh * 0.02); g.stroke(); }
        if (rnd() < 0.6) { circ(g, lx + lw2 * 0.5, ly - lh * 0.16, lh * 0.045); g.fillStyle = rnd() < 0.5 ? ROSE : CREAM; g.fill(); }
      }
      for (let q = 0; q < 2; q++) { ell(g, rnd() * w, y0 + (r + 0.4 + rnd() * 0.4) * lh, lh * (0.05 + rnd() * 0.05), lh * 0.03); g.fillStyle = "rgba(150,85,45,.28)"; g.fill(); }
    }
  }
  // craggy rock over the layers: big blocky facets (a sunlit top-left face, a shaded lower-right face, a fine crack
  // outline), deep cracks running down, overhangs with their shadow, ferns and vines hanging off them, sea pinks
  function crags(g, w, y0, y1, sd, n) {
    seed = sd || 9;
    for (let k = 0; k < (n || 9); k++) {
      const cx = 40 + rnd() * (w - 80), cy = y0 + 60 + rnd() * (y1 - y0 - 120), r = 60 + rnd() * 90, pts = [];
      for (let j = 0; j < 6; j++) { const a = j / 6 * Math.PI * 2 + rnd() * 0.5, q = r * (0.7 + rnd() * 0.4); pts.push([cx + Math.cos(a) * q * 1.2, cy + Math.sin(a) * q * 0.8]); }
      const path = () => { g.beginPath(); pts.forEach(([x, y], j) => (j ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
      path(); g.fillStyle = k % 3 ? "rgba(255,236,205,.3)" : "rgba(196,110,60,.24)"; g.fill();
      g.save(); path(); g.clip();
      g.fillStyle = "rgba(170,90,45,.36)"; g.beginPath(); g.moveTo(cx - r * 2, cy + r * 0.2); g.lineTo(cx + r * 2, cy - r * 0.3); g.lineTo(cx + r * 2, cy + r * 2); g.lineTo(cx - r * 2, cy + r * 2); g.closePath(); g.fill();
      g.fillStyle = "rgba(255,246,225,.35)"; g.beginPath(); g.moveTo(cx - r * 2, cy - r * 0.5); g.lineTo(cx + r * 0.2, cy - r * 0.9); g.lineTo(cx - r * 0.4, cy - r * 2); g.lineTo(cx - r * 2, cy - r * 2); g.closePath(); g.fill();
      g.restore();
      path(); g.strokeStyle = "rgba(122,66,36,.7)"; g.lineWidth = 5; g.stroke();
    }
    g.lineCap = "round";
    for (let k = 0; k < 4; k++) {   // deep cracks
      let x = 30 + rnd() * (w - 60), y = y0 + 20 + rnd() * (y1 - y0) * 0.4; g.beginPath(); g.moveTo(x, y);
      for (let q = 0; q < 5; q++) { x += (rnd() - 0.5) * 50; y += 40 + rnd() * 60; g.lineTo(x, Math.min(y, y1)); }
      g.strokeStyle = "rgba(120,60,30,.55)"; g.lineWidth = 7; g.stroke(); g.strokeStyle = "rgba(255,230,190,.35)"; g.lineWidth = 2.5; g.stroke();
    }
    for (let k = 0; k < 3; k++) {   // an overhang: a lit lip, a deep shadow under it, ferns and a vine hanging off
      const lx = rnd() * (w - 200), lw2 = 140 + rnd() * 160, ly = y0 + 120 + rnd() * (y1 - y0 - 260);
      g.beginPath(); g.moveTo(lx, ly); g.quadraticCurveTo(lx + lw2 * 0.5, ly - 20, lx + lw2, ly + 4); g.lineTo(lx + lw2 - 10, ly + 40); g.quadraticCurveTo(lx + lw2 * 0.5, ly + 56, lx + 8, ly + 34); g.closePath(); g.fillStyle = "rgba(110,55,30,.35)"; g.fill();
      g.beginPath(); g.moveTo(lx - 6, ly + 2); g.quadraticCurveTo(lx + lw2 * 0.5, ly - 24, lx + lw2 + 6, ly + 4); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = "#fbe3bb"; g.lineWidth = 5; g.stroke();
      for (let q = 0; q < 4; q++) { const fx = lx + 20 + q * lw2 / 4, fy = ly - 8 - Math.sin(q / 3 * Math.PI) * 10; for (const a of [-2.4, -1.6, -0.8]) { g.beginPath(); g.ellipse(fx + Math.cos(a) * 16, fy + Math.sin(a) * 12, 16, 6, a, 0, Math.PI * 2); g.fillStyle = q % 2 ? LEAF : LEAFL; g.fill(); g.strokeStyle = "rgba(122,78,50,.6)"; g.lineWidth = 2; g.stroke(); } }
      const vx = lx + lw2 * (0.3 + rnd() * 0.4); g.beginPath(); g.moveTo(vx, ly + 30); for (let y = 0; y < 160; y += 20) g.lineTo(vx + Math.sin(y * 0.06 + k) * 10, ly + 30 + y); g.strokeStyle = LEAFD; g.lineWidth = 6; g.stroke();
      for (let y = 20; y < 160; y += 34) { ell(g, vx + Math.sin(y * 0.06 + k) * 10 + 9, ly + 30 + y, 11, 6, 0.5); g.fillStyle = LEAFL; g.fill(); }
      if (rnd() < 0.7) { circ(g, lx + lw2 * 0.7, ly - 14, 7); g.fillStyle = ROSE; g.fill(); circ(g, lx + lw2 * 0.78, ly - 8, 5.5); g.fillStyle = CREAM; g.fill(); }
    }
  }
  // craggy side edges for a panel (so panels overlapping one behind another read as rock buttresses jutting out, never
  // as a staircase of straight seams): the edge carved into knobbly bulges, outlined, a sunlit lip, a shaded band
  function cragEdges(g, w, h, top, sd) {
    const prof = (y, s2) => 14 + 26 * (0.5 + 0.5 * Math.sin(y * 0.013 + s2)) + 16 * Math.abs(Math.sin(y * 0.031 + s2 * 2)) + (Math.floor(y / 70 + s2) % 3 === 0 ? 14 : 0);
    const side = (d) => {
      const s2 = sd * 1.7 + (d > 0 ? 2.3 : 0), X = (y) => (d < 0 ? prof(y, s2) : w - prof(y, s2));
      g.save(); g.globalCompositeOperation = "destination-out"; g.beginPath(); g.moveTo(d < 0 ? -2 : w + 2, top - 80);
      for (let y = top - 80; y <= h + 2; y += 10) g.lineTo(X(y), y); g.lineTo(d < 0 ? -2 : w + 2, h + 2); g.closePath(); g.fill(); g.restore();
      g.beginPath(); for (let y = top - 40; y <= h; y += 10) { const x = X(y) + (d < 0 ? 22 : -22); y === top - 40 ? g.moveTo(x, y) : g.lineTo(x, y); }
      g.strokeStyle = d < 0 ? "rgba(255,244,220,.5)" : "rgba(150,80,40,.35)"; g.lineWidth = 26; g.stroke();
      g.beginPath(); for (let y = top - 60; y <= h; y += 10) { const x = X(y); y === top - 60 ? g.moveTo(x, y) : g.lineTo(x, y); } g.strokeStyle = O; g.lineWidth = 7; g.stroke();
    };
    side(-1); side(1);
  }
  // a craggy green top for a panel: the cap's bottom edge scalloped and dripping with grass, a few rocks poking up
  // through it; both ends at the same height so panels side by side join up
  function cragTop(g, w, top, sd) {
    seed = sd || 4;
    const yb = (x) => top + 30 + Math.sin(x / w * Math.PI * 4) * 8 + Math.sin(x / w * Math.PI * 10) * 4;
    g.beginPath(); g.moveTo(-20, top - 14); for (let x = -20; x <= w + 20; x += 20) g.lineTo(x, top - 14 + Math.sin(x / w * Math.PI * 6) * 6); for (let x = w + 20; x >= -20; x -= 10) g.lineTo(x, yb(x) + (Math.floor(x / 10) % 3 === 0 ? 10 : 0)); g.closePath(); fs(g, "#8fcc66", 6);
    g.beginPath(); for (let x = -10; x <= w + 10; x += 34) { g.moveTo(x + 18, top - 4); g.arc(x, top - 4, 18, 0, Math.PI * 2); } g.fillStyle = "#b5e08a"; g.fill();
    for (let k = 0; k < Math.round(w / 120); k++) { const x = 40 + k * 120 + rnd() * 50, gs = 22 + rnd() * 10; g.beginPath(); g.moveTo(x - gs, top - 8); g.quadraticCurveTo(x - gs * 0.3, top - gs * 1.7, x, top - 8); g.quadraticCurveTo(x + gs * 0.4, top - gs * 1.9, x + gs, top - 8); g.closePath(); fs(g, k % 2 ? LEAF : LEAFL, 4); if (k % 3 === 1) { circ(g, x, top - gs * 1.1, 7); g.fillStyle = ROSE; g.fill(); } }
  }
  // a rope swag from a to b (a twisted hemp rope: a fat brown outline, a tan core, little twist ticks)
  function rope(g, x1, y1, x2, y2, sag, lw) {
    const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 + sag;
    g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(cx, cy, x2, y2); g.strokeStyle = O; g.lineWidth = lw * 1.7; g.stroke();
    g.strokeStyle = "#e7c48a"; g.lineWidth = lw; g.stroke();
    g.setLineDash([lw * 0.5, lw * 1.2]); g.strokeStyle = "#b98a52"; g.lineWidth = lw * 0.7; g.stroke(); g.setLineDash([]);
  }
  // a cheerful lantern: a brass cap and ring, warm glass panes in a dark frame, a brass base
  function lantern(g, x, y, s, lw) {   // (x, y): the top of its ring
    circ(g, x, y + s * 0.08, s * 0.09); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    g.beginPath(); g.moveTo(x - s * 0.3, y + s * 0.42); g.lineTo(x, y + s * 0.16); g.lineTo(x + s * 0.3, y + s * 0.42); g.closePath(); fs(g, GOLD, lw);
    rr(g, x - s * 0.26, y + s * 0.42, s * 0.52, s * 0.62, s * 0.08); fs(g, "#fff1b0", lw);
    ell(g, x, y + s * 0.73, s * 0.12, s * 0.17); g.fillStyle = "#ffb84a"; g.fill();
    g.beginPath(); g.moveTo(x, y + s * 0.42); g.lineTo(x, y + s * 1.04); g.moveTo(x - s * 0.26, y + s * 0.73); g.lineTo(x + s * 0.26, y + s * 0.73); g.strokeStyle = O; g.lineWidth = lw * 0.7; g.stroke();
    rr(g, x - s * 0.32, y + s * 1.02, s * 0.64, s * 0.14, s * 0.06); fs(g, GOLD, lw);
    circ(g, x, y + s * 1.24, s * 0.07); fs(g, GOLDD, lw * 0.7);
  }
  // the jolly flag's cloth (frame f of 3): navy, a cream heart, two crossed gold keys under it, a coral hem
  function jollyCloth(g, x, y, w, h, f, lw) {
    const sag = [0.06, -0.04, 0.02][f], tip = [1, 0.96, 0.99][f];
    const path = () => { g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + w * 0.35, y - h * sag * 2, x + w * 0.7, y + h * sag * 2, x + w * tip, y + h * sag);
      g.lineTo(x + w * tip - w * 0.02, y + h + h * sag); g.bezierCurveTo(x + w * 0.7, y + h + h * sag * 2.4, x + w * 0.35, y + h - h * sag * 2, x, y + h); g.closePath(); };
    path(); g.fillStyle = NAVY; g.fill();
    g.save(); path(); g.clip();
    g.fillStyle = CORAL; g.fillRect(x, y + h * 0.86, w * 1.1, h * 0.3);
    const hx = x + w * 0.5 + w * sag * 0.5, hy = y + h * 0.42, hs = h * 0.26;
    // the keys: two gold keys crossed (bows at the top, bits at the bottom)
    for (const d of [-1, 1]) {
      g.save(); g.translate(hx, hy + hs * 0.55); g.rotate(d * 0.7);
      rr(g, -hs * 0.07, -hs * 0.9, hs * 0.14, hs * 1.8, hs * 0.06); fs(g, GOLDL, lw * 0.8);
      circ(g, 0, -hs * 0.95, hs * 0.2); fs(g, GOLDL, lw * 0.8); circ(g, 0, -hs * 0.95, hs * 0.08); g.fillStyle = NAVY; g.fill();
      rr(g, 0, hs * 0.55, hs * 0.26, hs * 0.12, hs * 0.04); fs(g, GOLDL, lw * 0.7); rr(g, 0, hs * 0.75, hs * 0.2, hs * 0.1, hs * 0.04); fs(g, GOLDL, lw * 0.7);
      g.restore();
    }
    g.beginPath(); g.moveTo(hx, hy + hs * 0.2); g.bezierCurveTo(hx - hs * 1.2, hy - hs * 0.5, hx - hs * 0.55, hy - hs * 1.3, hx, hy - hs * 0.55); g.bezierCurveTo(hx + hs * 0.55, hy - hs * 1.3, hx + hs * 1.2, hy - hs * 0.5, hx, hy + hs * 0.2); g.closePath();
    fs(g, CREAM, lw * 0.9); ell(g, hx - hs * 0.38, hy - hs * 0.62, hs * 0.14, hs * 0.08, -0.6); g.fillStyle = "#fff"; g.fill();
    g.restore();
    path(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
  }
  function jollyFlag(f, pole) {   // a flagpole (or just the cloth on a staff top) with the jolly flag, frame f
    return bake(260, 520, (g) => {
      if (pole !== false) { shadow(g, 30, 512, 26, 5); rr(g, 20, 40, 14, 472, 6); fs(g, WOODD, 4); }
      circ(g, 27, 32, 13); fs(g, GOLD, 4);
      jollyCloth(g, 34, 52, 210, 150, f, 5);
    }, 1.2);
  }
  // a heap of gold coins (a mound with coins lying every which way on it and some tumbling at the foot)
  function coin(g, x, y, r, lw, tilt) {
    ell(g, x, y + r * 0.18, r, r * (tilt || 0.55)); g.fillStyle = GOLDD; g.fill(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    ell(g, x, y, r, r * (tilt || 0.55)); g.fillStyle = GOLDL; g.fill(); g.stroke();
    ell(g, x, y, r * 0.62, r * (tilt || 0.55) * 0.62); g.strokeStyle = GOLDD; g.lineWidth = lw * 0.6; g.stroke();
  }
  function coinHeap(g, cx, base, w, h, lw, sd) {
    seed = sd || 9;
    g.beginPath(); g.moveTo(cx - w / 2, base); g.bezierCurveTo(cx - w * 0.38, base - h * 0.75, cx - w * 0.15, base - h, cx, base - h); g.bezierCurveTo(cx + w * 0.15, base - h, cx + w * 0.38, base - h * 0.75, cx + w / 2, base); g.closePath();
    fs(g, GOLD, lw);
    g.save(); g.clip(); ell(g, cx + w * 0.28, base - h * 0.15, w * 0.32, h * 0.7); g.fillStyle = GOLDD; g.fill(); g.restore();
    const n = Math.round(w / 9);
    for (let k = 0; k < n; k++) {
      const u = rnd(), v = rnd(), px = cx + (u - 0.5) * w * 0.9 * (1 - v * 0.75), py = base - v * h * 0.92 - h * 0.04;
      coin(g, px, py, w * (0.035 + rnd() * 0.02), lw * 0.55, 0.35 + rnd() * 0.3);
    }
    for (let k = 0; k < 5; k++) coin(g, cx + (rnd() - 0.5) * w * 0.98, base - h * 0.03, w * 0.04, lw * 0.6, 0.5);
  }
  function gem(g, x, y, r, col, lw) {
    g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r * 0.9, y - r * 0.2); g.lineTo(x + r * 0.5, y + r * 0.9); g.lineTo(x - r * 0.5, y + r * 0.9); g.lineTo(x - r * 0.9, y - r * 0.2); g.closePath(); fs(g, col, lw);
    g.beginPath(); g.moveTo(x - r * 0.9, y - r * 0.2); g.lineTo(x + r * 0.9, y - r * 0.2); g.moveTo(x, y - r); g.lineTo(x - r * 0.3, y - r * 0.2); g.lineTo(x, y + r * 0.9); g.lineTo(x + r * 0.3, y - r * 0.2); g.lineTo(x, y - r); g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = lw * 0.6; g.stroke();
  }
  // a carved gold scroll (for the ship's trims): a curl with a leaf
  function scroll(g, x, y, s, d, lw) {
    g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + d * s * 0.6, y - s * 0.5, x + d * s * 1.2, y + s * 0.1, x + d * s * 0.8, y + s * 0.4); g.bezierCurveTo(x + d * s * 0.5, y + s * 0.6, x + d * s * 0.3, y + s * 0.2, x + d * s * 0.55, y + s * 0.1);
    g.strokeStyle = O; g.lineWidth = lw * 2.2; g.stroke(); g.strokeStyle = GOLDL; g.lineWidth = lw; g.stroke();
  }
  // (prop audit) a few shared bits for the props below: the house's hanging brass candle lantern (house/js/props.js
  // "lantern" v2, redrawn in canvas: ring, finial, a pyramid roof, glazed panes, a candle, a base tray and a drop)
  const BRASS = ["#c9a050", "#a8823a", "#e0bd72"], GLASS = ["#b9d6d3", "#9cc0bc"], IRON = ["#6a6062", "#544b4d", "#82787a"];
  function brassLantern(g, x, y, s, lw) {   // (x, y): the top of its ring; s: its height (24.8 / 40 of s wide)
    const k = s / 40, f = lw / k / 1.6, P = (pts) => { g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); };
    const ink = (c, w) => { g.strokeStyle = c; g.lineWidth = w * f; g.stroke(); };
    g.save(); g.translate(x, y + 39.4 * k); g.scale(k, k);
    circ(g, 0, -37.2, 2.2); ink(O, 1.4); g.beginPath(); g.moveTo(0, -35); g.lineTo(0, -33.6); ink(O, 1.4);
    P([[-2, -33.8], [2, -33.8], [2.6, -31.6], [-2.6, -31.6]]); fs(g, BRASS[0], 1.1 * f);
    P([[-3, -31.8], [3, -31.8], [11.6, -25.2], [-11.6, -25.2]]); fs(g, BRASS[0], 1.4 * f);
    P([[1, -31.4], [3, -31.4], [11, -25.6], [6, -25.6]]); g.fillStyle = BRASS[1]; g.fill();
    g.beginPath(); g.moveTo(-2.6, -30.2); g.lineTo(-8, -26.2); ink(BRASS[2], 1.2);
    rr(g, -12.4, -25.6, 24.8, 2.8, 1); fs(g, BRASS[1], 1.3 * f);
    g.beginPath(); g.rect(-10, -22.8, 20, 15.4); fs(g, GLASS[0], 1.4 * f);
    g.fillStyle = GLASS[1]; g.fillRect(3.4, -22.8, 6.6, 15.4);
    rr(g, -2.6, -15.4, 5.2, 7.8, 0.6); fs(g, "#f5ecd6", 1 * f); g.fillStyle = "#d8cbb0"; g.fillRect(0.6, -15, 1.4, 7.2);
    g.beginPath(); g.moveTo(0, -21.6); g.bezierCurveTo(-2.2, -19.4, -2.2, -16.6, 0, -16.2); g.bezierCurveTo(2.2, -16.6, 2.2, -19.4, 0, -21.6); g.closePath(); fs(g, "#e8a33a", 0.8 * f);
    ell(g, 0, -17.6, 0.7, 1.2); g.fillStyle = "#fff3d6"; g.fill();
    g.beginPath(); g.moveTo(-10, -22.8); g.lineTo(-10, -7.4); g.moveTo(10, -22.8); g.lineTo(10, -7.4); g.moveTo(-3.6, -22.8); g.lineTo(-3.6, -16); g.moveTo(3.6, -22.8); g.lineTo(3.6, -16); ink(BRASS[1], 1.8);
    g.beginPath(); g.rect(-10, -22.8, 20, 15.4); ink(O, 1.4);
    P([[-12, -7.6], [12, -7.6], [10, -4.2], [-10, -4.2]]); fs(g, BRASS[0], 1.4 * f);
    P([[6, -7.2], [11.4, -7.2], [9.8, -4.6], [5, -4.6]]); g.fillStyle = BRASS[1]; g.fill();
    P([[-3, -4.2], [3, -4.2], [1.4, -1.4], [-1.4, -1.4]]); fs(g, BRASS[1], 1.1 * f);
    circ(g, 0, -0.4, 1.3); fs(g, BRASS[0], 0.9 * f);
    g.restore();
  }
  // a stencilled anchor (no outline: a darker paint tone on the wood)
  function anchorMark(g, x, y, s, col) {
    g.save(); g.translate(x, y); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = s * 0.13; g.lineCap = "round";
    circ(g, 0, -s * 0.78, s * 0.14); g.stroke();
    g.beginPath(); g.moveTo(0, -s * 0.62); g.lineTo(0, s * 0.62); g.moveTo(-s * 0.32, -s * 0.38); g.lineTo(s * 0.32, -s * 0.38); g.stroke();
    g.beginPath(); g.moveTo(-s * 0.62, s * 0.12); g.quadraticCurveTo(-s * 0.5, s * 0.66, 0, s * 0.66); g.quadraticCurveTo(s * 0.5, s * 0.66, s * 0.62, s * 0.12); g.stroke();
    for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * s * 0.62, s * 0.0); g.lineTo(d * s * 0.76, s * 0.22); g.lineTo(d * s * 0.5, s * 0.2); g.closePath(); g.fill(); }
    g.restore();
  }
  // an angular boulder in flat facets: a lit top-left plane, the front, a shaded right plane, cracks in a darker tone.
  // pts: its outline (clockwise from the bottom left); split: the crest point the planes meet at
  function facetRock(g, pts, crest, cols, lw) {
    const path = () => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
    const [cx, cy] = crest, xs = pts.map((p) => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), yb = Math.max(...pts.map((p) => p[1]));
    path(); g.fillStyle = cols[1]; g.fill();
    g.save(); path(); g.clip();
    g.beginPath(); g.moveTo(x0 - 10, cy - 400); g.lineTo(cx, cy); g.lineTo(x0 + (cx - x0) * 0.35, cy + (yb - cy) * 0.55); g.lineTo(x0 - 10, cy + (yb - cy) * 0.6); g.closePath(); g.fillStyle = cols[0]; g.fill();
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(x1 + 10, cy - 60); g.lineTo(x1 + 10, yb + 10); g.lineTo(cx + (x1 - cx) * 0.3, yb + 10); g.lineTo(cx + (x1 - cx) * 0.18, cy + (yb - cy) * 0.5); g.closePath(); g.fillStyle = cols[2]; g.fill();
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + (x1 - cx) * 0.18, cy + (yb - cy) * 0.5); g.lineTo(cx + (x1 - cx) * 0.3, yb + 10); g.moveTo(cx, cy); g.lineTo(x0 + (cx - x0) * 0.35, cy + (yb - cy) * 0.55);
    g.strokeStyle = cols[3]; g.lineWidth = lw * 0.7; g.stroke();
    g.restore();
    path(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
  }
  function crack(g, pts, col, w) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; g.stroke(); }
  // a strand of seaweed from its root (x, y) up h: a wavy stem with pointed leaves
  function seaweed(g, x, y, h, lean, lw, col) {
    g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + lean * 0.6 + h * 0.12, y - h * 0.35, x + lean * 0.4 - h * 0.12, y - h * 0.7, x + lean, y - h); g.strokeStyle = O; g.lineWidth = lw * 2.2; g.stroke(); g.strokeStyle = col || "#4fae6a"; g.lineWidth = lw * 1.1; g.stroke();
    for (let q = 1; q < 4; q++) { const p = q / 4, px = x + lean * p + Math.sin(p * 6) * h * 0.05, py = y - h * p, d = q % 2 ? 1 : -1, L = h * 0.2;
      g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + d * L * 0.5, py - L * 0.6, px + d * L, py - L * 0.3); g.quadraticCurveTo(px + d * L * 0.4, py - L * 0.05, px, py); g.closePath(); fs(g, col || "#4fae6a", lw * 0.8); }
  }
  // barnacles: little cream cones with a dark mouth
  function barnacles(g, list, lw) { for (const [x, y, r] of list) { g.beginPath(); g.moveTo(x - r, y); g.lineTo(x - r * 0.45, y - r * 0.9); g.lineTo(x + r * 0.45, y - r * 0.9); g.lineTo(x + r, y); g.closePath(); fs(g, "#efe4cc", lw); ell(g, x, y - r * 0.9, r * 0.38, r * 0.16); g.fillStyle = "#8a6a58"; g.fill(); } }

  // ---------- the docks ----------
  const LANT = { w: 220, h: 620, arm: [168, 150] };
  function lampPost() {   // a wooden dock post with a curly iron arm; its lantern swings live from LANT.arm
    return bake(LANT.w, LANT.h, (g) => {   // (prop audit) a squared timber post on a stone foot, iron bands, a rope
      // wrap, a brass cap, a curled wrought-iron arm with a hook at its end
      const [ax, ay] = LANT.arm, iron = (w) => { g.strokeStyle = O; g.lineWidth = w + 7; g.stroke(); g.strokeStyle = IRON[0]; g.lineWidth = w; g.stroke(); };
      shadow(g, 70, 612, 58, 7);
      rr(g, 30, 560, 80, 58, 10); fs(g, STONE, 6); g.fillStyle = STONED; g.fillRect(78, 566, 26, 48); rr(g, 30, 560, 80, 58, 10); fs(g, null, 6);
      g.beginPath(); g.moveTo(40, 588); g.lineTo(100, 588); g.strokeStyle = STONED; g.lineWidth = 5; g.stroke();
      rr(g, 46, 104, 48, 462, 8); g.fillStyle = WOOD; g.fill();
      g.save(); rr(g, 46, 104, 48, 462, 8); g.clip(); g.fillStyle = WOODL; g.fillRect(46, 100, 12, 470); g.fillStyle = WOODD; g.fillRect(78, 100, 20, 470);
      g.strokeStyle = WOODD; g.lineWidth = 4; for (const [x, y0, y1] of [[64, 240, 330], [70, 380, 430], [62, 520, 556]]) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x + 2, y1); g.stroke(); }
      g.restore(); rr(g, 46, 104, 48, 462, 8); fs(g, null, 6);
      for (const y of [176, 540]) { rr(g, 42, y, 56, 18, 5); fs(g, IRON[0], 5); g.fillStyle = IRON[2]; g.fillRect(46, y + 3, 10, 12); circ(g, 82, y + 9, 3.5); g.fillStyle = IRON[1]; g.fill(); }
      for (let q = 0; q < 3; q++) { const y = 448 + q * 20; g.beginPath(); g.moveTo(42, y); g.quadraticCurveTo(70, y + 12, 98, y); g.strokeStyle = O; g.lineWidth = 17; g.stroke(); g.strokeStyle = "#e7c48a"; g.lineWidth = 10; g.stroke(); g.setLineDash([5, 9]); g.strokeStyle = "#b98a52"; g.lineWidth = 6; g.stroke(); g.setLineDash([]); }
      // the arm: a straight iron bar out to the hook, a scroll brace under it curling back to the post
      g.beginPath(); g.moveTo(92, 136); g.lineTo(ax + 4, 136); iron(8);
      g.beginPath(); g.moveTo(94, 214); g.bezierCurveTo(118, 206, 132, 176, 130, 150); g.bezierCurveTo(128, 138, 112, 142, 116, 154); iron(6);
      g.beginPath(); g.moveTo(130, 150); g.bezierCurveTo(140, 140, 156, 142, 160, 138); iron(5);
      circ(g, ax + 10, 136, 7); fs(g, IRON[0], 5);
      g.beginPath(); g.moveTo(ax, 136); g.lineTo(ax, ay - 8); g.arc(ax + 5, ay - 8, 5, Math.PI, Math.PI * 0.2, true); iron(4);
      // the cap: a little brass roof and a gold ball
      g.beginPath(); g.moveTo(38, 108); g.lineTo(70, 76); g.lineTo(102, 108); g.closePath(); fs(g, BRASS[0], 6); g.beginPath(); g.moveTo(70, 80); g.lineTo(98, 106); g.lineTo(70, 106); g.closePath(); g.fillStyle = BRASS[1]; g.fill();
      g.beginPath(); g.moveTo(38, 108); g.lineTo(70, 76); g.lineTo(102, 108); g.closePath(); fs(g, null, 6);
      circ(g, 70, 64, 14); fs(g, GOLD, 5); circ(g, 66, 60, 4.5); g.fillStyle = GOLDL; g.fill();
    }, 1.4);
  }
  function lanternArt() { return bake(120, 170, (g) => lantern(g, 60, 6, 120, 5)); }
  function mooring() {   // a mooring post with a rope round it
    return bake(120, 260, (g) => {   // (prop audit) a weathered pile: a split, ringed top, grain cracks, a rope coil
      // wrapped round it, a rusty iron ring on a staple, barnacles and weed at its foot
      shadow(g, 60, 254, 46, 6);
      const body = () => { g.beginPath(); g.moveTo(28, 252); g.lineTo(28, 50); g.lineTo(40, 40); g.lineTo(54, 46); g.lineTo(66, 36); g.lineTo(80, 44); g.lineTo(92, 40); g.lineTo(92, 252); g.closePath(); };
      body(); g.fillStyle = WOOD; g.fill();
      g.save(); body(); g.clip(); g.fillStyle = WOODL; g.fillRect(28, 30, 12, 230); g.fillStyle = WOODD; g.fillRect(72, 30, 24, 230);
      g.strokeStyle = WOODD; g.lineWidth = 3.5; for (const [x, y0, y1] of [[48, 60, 104], [58, 150, 200], [46, 210, 240]]) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x + 3, y1); g.stroke(); }
      g.fillStyle = "#8a5a32"; g.fillRect(28, 226, 70, 30); g.restore();
      body(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      g.beginPath(); g.moveTo(31, 50); g.lineTo(40, 42); g.lineTo(54, 48); g.lineTo(66, 38); g.lineTo(80, 46); g.lineTo(89, 42); g.lineTo(89, 54); g.quadraticCurveTo(60, 64, 31, 54); g.closePath(); fs(g, WOODL, 4);
      ell(g, 60, 52, 14, 4); g.strokeStyle = WOODD; g.lineWidth = 3; g.stroke();
      for (let q = 0; q < 3; q++) { const y = 110 + q * 15; g.beginPath(); g.moveTo(24, y); g.quadraticCurveTo(60, y + 13, 96, y); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = q % 2 ? "#d9b070" : "#e7c48a"; g.lineWidth = 8; g.stroke(); g.setLineDash([4, 7]); g.strokeStyle = "#b98a52"; g.lineWidth = 4; g.stroke(); g.setLineDash([]); }
      g.beginPath(); g.moveTo(84, 154); g.quadraticCurveTo(104, 176, 98, 200); g.strokeStyle = O; g.lineWidth = 13; g.stroke(); g.strokeStyle = "#e7c48a"; g.lineWidth = 7; g.stroke();
      rr(g, 52, 174, 16, 10, 3); fs(g, IRON[1], 3.5);
      circ(g, 60, 198, 15); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.strokeStyle = "#b8664a"; g.lineWidth = 5; g.stroke();
      barnacles(g, [[38, 252, 7], [52, 252, 5], [84, 252, 6]], 2.5);
      g.beginPath(); g.moveTo(64, 252); g.quadraticCurveTo(70, 236, 66, 222); g.quadraticCurveTo(76, 236, 74, 252); g.closePath(); fs(g, "#4fae6a", 2.5);
    });
  }
  function barrel(g, x, base, w, h, lw, band, mark) {   // a barrel standing up: bulging staves, two hoops
    const path = () => { g.beginPath(); g.moveTo(x - w * 0.42, base); g.quadraticCurveTo(x - w * 0.56, base - h / 2, x - w * 0.42, base - h); g.lineTo(x + w * 0.42, base - h); g.quadraticCurveTo(x + w * 0.56, base - h / 2, x + w * 0.42, base); g.closePath(); };
    path(); g.fillStyle = WOOD; g.fill();
    g.save(); path(); g.clip();
    for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(x + k * w * 0.18, base); g.quadraticCurveTo(x + k * w * 0.23, base - h / 2, x + k * w * 0.18, base - h); g.strokeStyle = "rgba(122,78,50,.45)"; g.lineWidth = lw * 0.6; g.stroke(); }
    g.fillStyle = "rgba(122,78,50,.18)"; g.fillRect(x + w * 0.15, base - h, w * 0.5, h);
    for (const q of [0.22, 0.78]) { g.fillStyle = band || "#7c6a64"; g.fillRect(x - w, base - h * q - h * 0.05, w * 2, h * 0.1); }
    if (mark === "anchor") anchorMark(g, x - w * 0.06, base - h * 0.5, h * 0.17, "rgba(110,62,32,.55)");
    if (mark === "star") { A.star(g, x - w * 0.06, base - h * 0.5, h * 0.12, h * 0.05); g.fillStyle = "rgba(110,62,32,.5)"; g.fill(); }
    g.restore();
    path(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    ell(g, x, base - h, w * 0.42, h * 0.08); fs(g, WOODL, lw);
    if (mark) { ell(g, x + w * 0.04, base - h, w * 0.08, h * 0.03); fs(g, WOODD, lw * 0.6); }   // the bung in its lid
  }
  function barrels() {   // (prop audit) one barrel lying on its side with a keg stood on it, one upright; a stencilled
    // anchor and star, bungs, the lying barrel's round end towards you with its hoop and a bung
    return bake(400, 420, (g) => {
      g.translate(0, 40);
      shadow(g, 200, 372, 192, 12);
      // the lying barrel (drawn upright, turned onto its side), its end facing left
      g.save(); g.translate(236, 372 - 150 * 0.56); g.rotate(-Math.PI / 2); g.scale(-1, 1); barrel(g, 0, 0, 150, 200, 6, null, null); g.restore();
      const ex = 236 - 200, ey = 372 - 150 * 0.56;
      ell(g, ex + 4, ey, 22, 64); fs(g, WOOD, 6);
      g.save(); ell(g, ex + 4, ey, 22, 64); g.clip(); g.strokeStyle = WOODD; g.lineWidth = 4; for (const d of [-36, -12, 12, 36]) { g.beginPath(); g.moveTo(ex - 30, ey + d); g.lineTo(ex + 40, ey + d); g.stroke(); } g.restore();
      ell(g, ex + 4, ey, 22, 64); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      ell(g, ex + 4, ey, 16, 54); g.strokeStyle = "#7c6a64"; g.lineWidth = 6; g.stroke();
      circ(g, 150, ey - 6, 9); fs(g, WOODD, 4); circ(g, 150, ey - 6, 4); g.fillStyle = WOODK; g.fill();
      barrel(g, 300, 370, 150, 212, 6, GOLDD, "anchor");
      barrel(g, 128, ey - 150 * 0.5, 132, 150, 6, null, "star");
    }, 1.4);
  }
  function crates() {
    return bake(400, 330, (g) => {   // (prop audit) framed plank crates: seams, iron corner brackets with nails, a
      // brace, a stencilled anchor, a rope tied over the top one, a burlap sack and a few spilled coins in front
      shadow(g, 200, 322, 192, 10);
      const box = (x, y, w, h, c, cd, o) => {
        const f = 16;
        rr(g, x, y, w, h, 6); g.fillStyle = c; g.fill();
        g.save(); rr(g, x, y, w, h, 6); g.clip();
        g.fillStyle = cd; g.fillRect(x + w * 0.62, y, w, h);   // the shaded right of the boards
        for (let k = 1; k < 3; k++) { const py = y + f + (h - 2 * f) * k / 3; g.beginPath(); g.moveTo(x, py); g.lineTo(x + w, py); g.strokeStyle = WOODD; g.lineWidth = 5; g.stroke(); }
        if (o.anchor) anchorMark(g, x + w / 2, y + h / 2 + 4, h * 0.24, "rgba(110,62,32,.6)");
        if (o.brace) { g.beginPath(); g.moveTo(x + f, y + h - f - 6); g.lineTo(x + w - f, y + f + 6); g.strokeStyle = O; g.lineWidth = 26; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 18; g.stroke(); }
        // the frame boards round the edge
        g.beginPath(); g.rect(x, y, w, h); g.rect(x + f, y + f, w - 2 * f, h - 2 * f); g.fillStyle = WOOD; g.fill("evenodd");
        g.fillStyle = WOODD; g.fillRect(x + w - f, y, f, h); g.fillRect(x, y + h - f, w, f);
        g.restore();
        g.beginPath(); g.rect(x + f, y + f, w - 2 * f, h - 2 * f); g.strokeStyle = O; g.lineWidth = 4.5; g.stroke();
        rr(g, x, y, w, h, 6); fs(g, null, 6);
        for (const [cx, cy, sx, sy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) {   // iron corners
          g.beginPath(); g.moveTo(cx + sx * 3, cy + sy * 3); g.lineTo(cx + sx * 34, cy + sy * 3); g.lineTo(cx + sx * 34, cy + sy * 15); g.lineTo(cx + sx * 15, cy + sy * 15); g.lineTo(cx + sx * 15, cy + sy * 34); g.lineTo(cx + sx * 3, cy + sy * 34); g.closePath(); fs(g, IRON[0], 4);
          circ(g, cx + sx * 9, cy + sy * 9, 3.2); g.fillStyle = IRON[2]; g.fill(); circ(g, cx + sx * 26, cy + sy * 9, 2.6); g.fill(); circ(g, cx + sx * 9, cy + sy * 26, 2.6); g.fill();
        }
      };
      box(18, 168, 160, 152, WOODL, HONEY, { brace: true });
      box(190, 146, 176, 174, HONEY, WOOD, { anchor: true });
      box(108, 28, 146, 140, WOODL, HONEY, {});
      // the rope tied over the top crate, knotted on top with a loop and a tail
      const ropeLn = (x1, y1, x2, y2) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = "#e7c48a"; g.lineWidth = 8; g.stroke(); g.setLineDash([4, 7]); g.strokeStyle = "#b98a52"; g.lineWidth = 4; g.stroke(); g.setLineDash([]); };
      ropeLn(181, 30, 181, 166); ropeLn(110, 96, 252, 96);
      g.beginPath(); g.ellipse(170, 22, 14, 10, -0.5, 0, Math.PI * 2); g.strokeStyle = O; g.lineWidth = 13; g.stroke(); g.strokeStyle = "#e7c48a"; g.lineWidth = 7; g.stroke();
      g.beginPath(); g.moveTo(188, 30); g.quadraticCurveTo(210, 30, 214, 52); g.strokeStyle = O; g.lineWidth = 13; g.stroke(); g.strokeStyle = "#e7c48a"; g.lineWidth = 7; g.stroke();
      circ(g, 181, 32, 11); fs(g, "#d9b070", 5);
      // the burlap sack slumped against the crates, tied at the neck, its top flopping over
      const sack = () => { g.beginPath(); g.moveTo(132, 322); g.bezierCurveTo(118, 300, 124, 262, 150, 250); g.quadraticCurveTo(166, 244, 170, 236); g.lineTo(194, 238); g.quadraticCurveTo(198, 250, 214, 258); g.bezierCurveTo(240, 272, 244, 306, 232, 322); g.closePath(); };
      sack(); g.fillStyle = "#e2c48e"; g.fill(); g.save(); sack(); g.clip(); g.fillStyle = "#cfaa70"; g.fillRect(200, 230, 60, 100);
      g.strokeStyle = "#c29c62"; g.lineWidth = 3.5; for (const [x, y] of [[146, 284], [160, 304], [178, 270], [190, 296], [214, 286]]) { g.beginPath(); g.moveTo(x - 5, y); g.lineTo(x + 5, y); g.moveTo(x, y - 5); g.lineTo(x, y + 5); g.stroke(); }
      g.restore(); sack(); g.strokeStyle = O; g.lineWidth = 5.5; g.stroke();
      g.beginPath(); g.moveTo(168, 238); g.bezierCurveTo(150, 226, 140, 214, 146, 204); g.bezierCurveTo(160, 206, 176, 216, 184, 230); g.bezierCurveTo(194, 212, 210, 206, 222, 210); g.bezierCurveTo(218, 222, 206, 234, 196, 240); g.closePath(); fs(g, "#e2c48e", 5);
      g.beginPath(); g.moveTo(166, 240); g.quadraticCurveTo(182, 246, 198, 240); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.strokeStyle = "#b98a52"; g.lineWidth = 5; g.stroke();
      for (const [x, y] of [[250, 318], [276, 322], [262, 308]]) coin(g, x, y, 13, 3.5, 0.45);
    }, 1.4);
  }
  function coil() {   // a coil of rope lying flat
    return bake(300, 160, (g) => {
      shadow(g, 150, 140, 140, 14);
      for (let k = 0; k < 4; k++) {   // (prop audit) each turn with its twist, a darker inner ring
        const rx = 130 - k * 22, ry = 40 - k * 6, y = 110 - k * 14;
        ell(g, 150, y, rx, ry); g.fillStyle = k % 2 ? "#e7c48a" : "#d9b070"; g.fill(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
        g.beginPath(); g.ellipse(150, y, rx - 9, ry - 5, 0, 0.15, Math.PI - 0.15); g.setLineDash([5, 9]); g.strokeStyle = "#b98a52"; g.lineWidth = 4; g.stroke(); g.setLineDash([]);
      }
      ell(g, 150, 66, 30, 9); g.fillStyle = "#b98a52"; g.fill();
      // the loose end: out over the coil and down, whipped near the tip with twine, a frayed tuft
      g.beginPath(); g.moveTo(236, 108); g.quadraticCurveTo(274, 112, 272, 140); g.strokeStyle = O; g.lineWidth = 17; g.stroke(); g.strokeStyle = "#e7c48a"; g.lineWidth = 10; g.stroke();
      g.setLineDash([4, 8]); g.strokeStyle = "#b98a52"; g.lineWidth = 4; g.stroke(); g.setLineDash([]);
      for (const [y, x] of [[124, 268], [131, 271]]) { g.beginPath(); g.moveTo(x - 9, y); g.lineTo(x + 9, y + 1); g.strokeStyle = "#8a5a32"; g.lineWidth = 4.5; g.stroke(); }
      for (const d of [-5, 0, 5]) { g.beginPath(); g.moveTo(272, 140); g.lineTo(272 + d * 1.4, 152); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); g.strokeStyle = "#e7c48a"; g.lineWidth = 3.5; g.stroke(); }
    });
  }
  // (prop audit) a little rowing boat seen a touch from above: the inside showing (two thwart seats, a coiled rope),
  // the hull in lapstrake planks with a darker underside and a cream name stripe with a gold star, a thick gunwale,
  // two oars resting in brass oarlocks, their cream-tipped blades over the side. R: the rim's middle; K: the keel
  function dinghy(g, cx, R, rx, rry, K, hc, hd, hl) {
    const lw = 7;
    ell(g, cx, R, rx, rry); g.fillStyle = WOODD; g.fill();
    g.save(); ell(g, cx, R, rx, rry); g.clip();
    g.fillStyle = WOOD; g.fillRect(cx - rx, R - rry, rx * 2, rry * 0.9);
    for (const x of [cx - rx * 0.42, cx + rx * 0.3]) { rr(g, x - 22, R - rry - 4, 44, rry * 2 + 8, 4); fs(g, HONEY, 5); g.fillStyle = WOOD; g.fillRect(x + 6, R - rry, 14, rry * 2); rr(g, x - 22, R - rry - 4, 44, rry * 2 + 8, 4); fs(g, null, 5); }
    g.restore();
    for (let k = 0; k < 2; k++) { ell(g, cx - rx * 0.05, R + 6 - k * 7, 40 - k * 16, 13 - k * 5); fs(g, k ? "#e7c48a" : "#d9b070", 5); }
    g.beginPath(); g.ellipse(cx, R, rx, rry, 0, Math.PI, 0); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 8; g.stroke();
    const side = () => { g.beginPath(); g.moveTo(cx - rx, R); g.ellipse(cx, R, rx, rry, 0, Math.PI, 0, true); g.quadraticCurveTo(cx + rx - 12, K - 8, cx + rx * 0.6, K); g.lineTo(cx - rx * 0.6, K); g.quadraticCurveTo(cx - rx + 12, K - 8, cx - rx, R); g.closePath(); };
    side(); g.fillStyle = hc; g.fill();
    g.save(); side(); g.clip();
    const dep = K - R - rry, curve = (q) => { g.beginPath(); g.moveTo(cx - rx, R + q * dep * 0.6); g.quadraticCurveTo(cx, R + rry + dep * q * 1.04 + 10, cx + rx, R + q * dep * 0.6); };
    curve(0.66); g.lineTo(cx + rx, K + 20); g.lineTo(cx - rx, K + 20); g.closePath(); g.fillStyle = hd; g.fill();
    g.fillStyle = hl; g.fillRect(cx - rx, R, rx * 0.3, K - R);
    curve(0.2); g.strokeStyle = CREAM; g.lineWidth = 16; g.stroke();
    for (const q of [0.42, 0.66, 0.86]) { curve(q); g.strokeStyle = hd; g.lineWidth = 5; g.stroke(); }
    g.restore();
    side(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    A.star(g, cx, R + rry + dep * 0.2 + 9, 13, 6); fs(g, GOLDL, 3.5);
    g.beginPath(); g.ellipse(cx, R, rx, rry, 0, 0, Math.PI); g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 13; g.stroke();
    // the oars, each through an oarlock on the near gunwale, the blade over the side
    for (const d of [-1, 1]) {
      const hx = cx + d * rx * 0.1, hy = R - rry * 0.25, ox = cx + d * rx * 0.5, oy = R + rry * 0.9, bx = cx + d * rx * 0.84, by = R + rry + dep * 0.55, a = Math.atan2(by - oy, bx - ox);
      g.beginPath(); g.moveTo(hx, hy); g.lineTo(bx, by); g.strokeStyle = O; g.lineWidth = 17; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 9; g.stroke();
      g.save(); g.translate(bx, by); g.rotate(a); ell(g, 18, 0, 40, 15); fs(g, WOODL, 5); g.save(); ell(g, 18, 0, 40, 15); g.clip(); g.fillStyle = CREAM; g.fillRect(34, -20, 40, 40); g.fillStyle = WOOD; g.fillRect(-30, 3, 60, 14); g.restore(); ell(g, 18, 0, 40, 15); fs(g, null, 5); g.restore();
      g.beginPath(); g.moveTo(ox - 11, oy - 12); g.lineTo(ox - 9, oy + 2); g.lineTo(ox + 9, oy + 2); g.lineTo(ox + 11, oy - 12); g.strokeStyle = O; g.lineWidth = 11; g.stroke(); g.strokeStyle = BRASS[0]; g.lineWidth = 5; g.stroke();
      circ(g, hx, hy, 8); fs(g, WOOD, 4);
    }
  }
  // a boat bobbing in the harbour: 0 a rowing boat, 1 a little sloop with a jolly flag, 2 a fishing boat
  function boat(v) {
    return bake(500, 420, (g) => {
      const hull = [[TEAL, CREAM], [CORAL, YEL], [NAVY, CREAM]][v];
      if (v === 1) {   // mast, a cream sail with a gold heart, the flag on top
        rr(g, 240, 40, 14, 300, 6); fs(g, WOODD, 4);
        g.beginPath(); g.moveTo(262, 60); g.quadraticCurveTo(380, 160, 400, 300); g.lineTo(262, 300); g.closePath(); fs(g, SAIL, 6);
        g.beginPath(); g.moveTo(232, 90); g.quadraticCurveTo(150, 200, 120, 300); g.lineTo(232, 300); g.closePath(); fs(g, SAILD, 6);
        g.beginPath(); g.moveTo(320, 214); g.bezierCurveTo(296, 190, 284, 214, 320, 240); g.bezierCurveTo(356, 214, 344, 190, 320, 214); g.closePath(); fs(g, GOLDL, 4);
        jollyCloth(g, 254, 26, 90, 56, 0, 3.5);
      } else if (v === 2) {   // (second pass) a little cutter: a planked navy hull with brass portholes, a rail on posts,
        // a planked cabin with a door, a round window and a shingled roof, a coral pennant, a rope coil, a lamp
        const sv = seed;
        ell(g, 250, 402, 238, 13); g.fillStyle = CREAM; g.fill();
        const hp = () => { g.beginPath(); g.moveTo(20, 290); g.lineTo(480, 290); g.quadraticCurveTo(470, 380, 380, 395); g.lineTo(120, 395); g.quadraticCurveTo(40, 380, 20, 290); g.closePath(); };
        hp(); g.fillStyle = NAVY; g.fill(); g.save(); hp(); g.clip();
        planks(g, 0, 290, 500, 110, 4, NAVY, NAVYD, 6, 41);
        g.fillStyle = CREAM; g.fillRect(0, 312, 500, 16); g.fillStyle = "#2a4870"; g.fillRect(0, 372, 500, 30);
        g.restore(); hp(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
        for (const x of [110, 200, 290, 380]) { circ(g, x, 350, 15); fs(g, GOLD, 5); circ(g, x, 350, 8); fs(g, SKYB, 3); }
        // the cabin: honey planks, a door, a round window, a lifebuoy on its side
        g.save(); rr(g, 262, 196, 150, 96, 8); g.clip(); planks(g, 262, 196, 150, 96, 4, HONEY, WOOD, 5, 43); g.restore();
        rr(g, 262, 196, 150, 96, 8); fs(g, null, 6);
        rr(g, 282, 220, 40, 72, 8); fs(g, WOODD, 5); circ(g, 312, 258, 4); g.fillStyle = GOLDL; g.fill();
        circ(g, 370, 236, 20); fs(g, GOLD, 5); circ(g, 370, 236, 12); fs(g, SKYB, 3.5);
        // the shingled roof with a dark eave
        const roof = () => { g.beginPath(); g.moveTo(248, 202); g.lineTo(337, 150); g.lineTo(426, 202); g.closePath(); };
        roof(); g.fillStyle = RED; g.fill(); g.save(); roof(); g.clip(); g.strokeStyle = "#c4423a"; g.lineWidth = 5;
        for (const y of [168, 184]) { g.beginPath(); g.moveTo(240, y); g.lineTo(430, y); g.stroke(); }
        for (let x = 262; x < 420; x += 22) { g.beginPath(); g.moveTo(x, 184); g.lineTo(x, 200); g.stroke(); } g.restore();
        roof(); g.strokeStyle = O; g.lineWidth = 6; g.lineJoin = "round"; g.stroke();
        // the pennant on a pole from the roof's peak
        rr(g, 333, 70, 9, 84, 4); fs(g, WOODD, 4); circ(g, 337, 68, 8); fs(g, GOLD, 4);
        g.beginPath(); g.moveTo(342, 80); g.quadraticCurveTo(390, 88, 422, 100); g.quadraticCurveTo(390, 108, 342, 124); g.closePath(); fs(g, CORAL, 5);
        g.beginPath(); g.moveTo(350, 93); g.quadraticCurveTo(375, 98, 392, 102); g.strokeStyle = "#ffd0c6"; g.lineWidth = 5; g.stroke();
        // the rail along the open deck: posts and a timber top rail
        for (const x of [36, 86, 136, 186, 236]) { rr(g, x - 5, 244, 10, 42, 4); fs(g, WOODD, 4); }
        rr(g, 26, 238, 222, 14, 6); fs(g, WOOD, 5);
        // a rope coil lying on deck, the lamp post
        for (let k = 0; k < 3; k++) { ell(g, 196, 276 - k * 7, 40 - k * 9, 12 - k * 2); fs(g, "#d9b070", 5); }
        ell(g, 196, 262, 10, 3.5); g.fillStyle = "#9c673a"; g.fill();
        rr(g, 80, 150, 12, 136, 5); fs(g, WOODD, 4); lantern(g, 86, 120, 60, 3.5);
        rr(g, 14, 280, 472, 20, 8); fs(g, WOODL, 5);
        seed = sv;
        return;
      } else { ell(g, 250, 400, 236, 12); g.fillStyle = "rgba(255,250,243,.6)"; g.fill(); dinghy(g, 250, 290, 226, 34, 392, TEAL, TEALD, "#7fd3c8"); return; }
      g.beginPath(); g.moveTo(20, 290); g.lineTo(480, 290); g.quadraticCurveTo(470, 380, 380, 395); g.lineTo(120, 395); g.quadraticCurveTo(40, 380, 20, 290); g.closePath(); fs(g, hull[0], 7);
      g.beginPath(); g.moveTo(26, 318); g.lineTo(476, 318); g.strokeStyle = hull[1]; g.lineWidth = 12; g.stroke();
      rr(g, 14, 280, 472, 20, 8); fs(g, WOODL, 5);
      ell(g, 250, 398, 240, 12); g.fillStyle = "rgba(255,255,255,.55)"; g.fill();
    }, 1.2);
  }
  // a fishing net hung to dry on a timber frame: the mesh sagging in diamonds, glass floats in rope cages (teal, green,
  // amber), a cork float line along its top, a crab pot and a basket at its feet (600 x 560)
  function netRack() {
    return bake(600, 560, (g) => {
      const lw = 6;
      shadow(g, 300, 552, 270, 9);
      for (const x of [60, 540]) { rr(g, x - 14, 70, 28, 480, 8); fs(g, WOODD, lw); circ(g, x, 66, 14); fs(g, GOLD, 4); }
      rr(g, 30, 80, 540, 26, 10); fs(g, WOOD, lw);
      const top = (x) => 106 + Math.sin((x - 60) / 480 * Math.PI) * 26, bot = (x) => 420 + Math.sin((x - 60) / 480 * Math.PI) * 60;
      g.beginPath(); g.moveTo(66, top(66)); for (let x = 66; x <= 534; x += 12) g.lineTo(x, top(x)); for (let x = 534; x >= 66; x -= 12) g.lineTo(x, bot(x)); g.closePath(); g.fillStyle = "rgba(120,170,160,.18)"; g.fill();
      g.save(); g.clip(); g.strokeStyle = "#6e8f86"; g.lineWidth = 3;
      for (let k = -10; k < 20; k++) { g.beginPath(); g.moveTo(66 + k * 34, 90); g.lineTo(66 + k * 34 + 300, 520); g.stroke(); g.beginPath(); g.moveTo(66 + k * 34 + 300, 90); g.lineTo(66 + k * 34, 520); g.stroke(); }
      g.restore();
      g.beginPath(); for (let x = 66; x <= 534; x += 12) g.lineTo(x, bot(x)); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); g.strokeStyle = "#8fb0a6"; g.lineWidth = 3; g.stroke();
      for (let k = 0; k < 8; k++) { const x = 90 + k * 60; ell(g, x, top(x) + 4, 14, 9); fs(g, "#e7a35a", 3.5); }
      for (const [x, c] of [[150, "#5fcfc0"], [300, "#8fd46e"], [440, "#ffc94d"]]) { const y = bot(x) - 26; circ(g, x, y, 30); fs(g, c, 5); g.beginPath(); g.moveTo(x - 30, y); g.lineTo(x + 30, y); g.moveTo(x, y - 30); g.lineTo(x, y + 30); g.strokeStyle = "#b98a52"; g.lineWidth = 4; g.stroke(); ell(g, x - 10, y - 12, 9, 6, -0.5); g.fillStyle = "rgba(255,255,255,.75)"; g.fill(); }
      // a crab pot and a basket of shells at its feet
      g.beginPath(); g.moveTo(80, 552); g.lineTo(90, 470); g.quadraticCurveTo(150, 440, 210, 470); g.lineTo(220, 552); g.closePath(); fs(g, "#c9a06a", 5);
      g.save(); g.clip(); g.strokeStyle = "#9c673a"; g.lineWidth = 4; for (let x = 60; x < 240; x += 22) { g.beginPath(); g.moveTo(x, 440); g.lineTo(x, 560); g.stroke(); } for (let y = 480; y < 560; y += 22) { g.beginPath(); g.moveTo(60, y); g.lineTo(240, y); g.stroke(); } g.restore();
      g.beginPath(); g.moveTo(80, 552); g.lineTo(90, 470); g.quadraticCurveTo(150, 440, 210, 470); g.lineTo(220, 552); g.closePath(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      rr(g, 380, 490, 150, 62, 18); fs(g, "#d9a066", 5); for (const [x, c] of [[410, ROSE], [450, CREAM], [490, CORAL]]) { ell(g, x, 488, 16, 11); fs(g, c, 3.5); }
    }, 1.1);
  }
  function signBoard(a, b, w, h, deco) {   // a driftwood signboard on two posts, rope-tied, painted letters
    return bake(w, h, (g) => {
      shadow(g, w / 2, h - 6, w * 0.42, 6);
      for (const x of [w * 0.22, w * 0.78]) { rr(g, x - 10, h * 0.4, 20, h * 0.6 - 4, 8); fs(g, WOODD, 5); }
      g.save(); rr(g, 12, 18, w - 24, h * 0.54, 18); g.clip(); planks(g, 12, 18, w - 24, h * 0.54, 3, WOODL, "#e8c08a", 6, w); g.restore();
      rr(g, 12, 18, w - 24, h * 0.54, 18); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      for (const x of [w * 0.22, w * 0.78]) { g.beginPath(); g.moveTo(x - 16, 30); g.lineTo(x + 16, 46); g.moveTo(x - 16, 46); g.lineTo(x + 16, 30); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = "#e7c48a"; g.lineWidth = 4; g.stroke(); }
      words(g, a, w / 2, 18 + h * 0.24, w - 70, h * 0.15, NAVYD);
      if (b) words(g, b, w / 2, 18 + h * 0.42, w - 80, h * 0.1, RED);
      if (deco) deco(g);
    }, 1.4);
  }
  // THE TREASURE MAP signboard (700 x 560): an old parchment map on a timber frame: the cove's island, the dotted
  // path round it, the X, a compass rose, a little ship, sea waves; a gold coin pinned at each corner
  function treasureMap() {
    return bake(700, 560, (g) => {
      shadow(g, 350, 552, 300, 9);
      for (const x of [150, 550]) { rr(g, x - 14, 300, 28, 252, 10); fs(g, WOODD, 6); }
      rr(g, 30, 30, 640, 400, 24); fs(g, WOOD, 9);
      g.beginPath(); g.moveTo(66, 64); for (let x = 66; x <= 634; x += 38) g.lineTo(x, 64 + ((x / 38) % 2) * 8); g.lineTo(634, 396); for (let x = 634; x >= 66; x -= 38) g.lineTo(x, 396 - ((x / 38) % 2) * 8); g.closePath(); fs(g, "#fbe7bd", 6);
      g.save(); g.clip();
      g.fillStyle = "#bfe5e8"; g.fillRect(60, 60, 600, 360);
      for (let k = 0; k < 18; k++) { const x = 90 + (k * 97) % 520, y = 90 + (k * 61) % 280; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 9, y - 7, x + 18, y); g.quadraticCurveTo(x + 27, y + 7, x + 36, y); g.strokeStyle = "#7fbccc"; g.lineWidth = 4; g.stroke(); }
      // the island: sandy, green middle, a palm, the cave and the lighthouse
      g.beginPath(); g.moveTo(170, 300); g.bezierCurveTo(150, 170, 300, 110, 420, 140); g.bezierCurveTo(560, 160, 590, 300, 470, 340); g.bezierCurveTo(380, 370, 200, 380, 170, 300); g.closePath(); fs(g, "#f6d79a", 6);
      g.beginPath(); g.moveTo(230, 280); g.bezierCurveTo(220, 200, 320, 160, 410, 180); g.bezierCurveTo(500, 200, 510, 280, 440, 300); g.bezierCurveTo(360, 320, 250, 330, 230, 280); g.closePath(); g.fillStyle = "#a9d98a"; g.fill();
      g.setLineDash([12, 12]); g.beginPath(); g.moveTo(190, 320); g.bezierCurveTo(260, 380, 380, 250, 300, 220); g.bezierCurveTo(250, 200, 330, 150, 430, 230); g.strokeStyle = RED; g.lineWidth = 6; g.stroke(); g.setLineDash([]);
      g.beginPath(); g.moveTo(414, 214); g.lineTo(446, 246); g.moveTo(446, 214); g.lineTo(414, 246); g.strokeStyle = RED; g.lineWidth = 11; g.stroke();
      rr(g, 300, 150, 10, 40, 4); fs(g, WOODD, 3); for (const a of [-2.4, -1.6, -0.8, -0.2]) { g.beginPath(); g.ellipse(305 + Math.cos(a) * 18, 150 + Math.sin(a) * 10, 18, 7, a, 0, Math.PI * 2); g.fillStyle = LEAF; g.fill(); }
      rr(g, 510, 210, 18, 50, 4); fs(g, CREAM, 3); g.fillStyle = RED; g.fillRect(511, 226, 16, 8);
      // the compass rose
      g.save(); g.translate(130, 130);
      for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, -48); g.lineTo(10, 0); g.lineTo(-10, 0); g.closePath(); fs(g, k % 2 ? NAVY : GOLD, 3); }
      circ(g, 0, 0, 9); fs(g, CREAM, 3); g.restore();
      // a little ship
      g.beginPath(); g.moveTo(540, 110); g.lineTo(610, 110); g.lineTo(596, 128); g.lineTo(554, 128); g.closePath(); fs(g, WOOD, 3);
      g.beginPath(); g.moveTo(575, 108); g.lineTo(575, 70); g.lineTo(600, 102); g.closePath(); fs(g, CREAM, 3);
      g.restore();
      // (prop audit) the caption on a coral ribbon nailed across the posts under the map
      const rib = () => { g.beginPath(); g.moveTo(128, 450); g.lineTo(572, 450); g.lineTo(552, 478); g.lineTo(572, 506); g.lineTo(128, 506); g.lineTo(148, 478); g.closePath(); };
      rib(); g.fillStyle = CORAL; g.fill(); g.save(); rib(); g.clip(); g.fillStyle = "#d9604f"; g.fillRect(120, 494, 460, 14); g.restore(); rib(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      words(g, "Treasure this way!", 350, 476, 380, 36, CREAM);
      for (const [x, y] of [[66, 64], [634, 64], [66, 396], [634, 396]]) coin(g, x, y, 20, 4, 0.8);
    }, 1.1);
  }

  // ---------- the cliffside town ----------
  const HSE = [[TEAL, TEALD, CORAL], [CORAL, "#d9604f", NAVY], [YEL, "#e6c25a", TEAL]];
  // a stilted house (760 x 1100): timber walls in a sunny colour, a shingle roof, round porthole windows, a balcony
  // with flower boxes, a ladder down, criss-cross stilts, a little flag and a chimney (its smoke drawn live from HS.chim)
  const HS = { w: 760, h: 1100, chim: [540, 170] };
  function stiltHouse(v) {
    const [wall, wallD, roof] = HSE[v];
    return bake(HS.w, HS.h, (g) => {
      shadow(g, 380, 1090, 300, 12);
      // the stilts and their bracing
      for (const x of [150, 300, 460, 610]) { rr(g, x - 16, 640, 32, 450, 10); fs(g, WOODD, 6); }
      g.strokeStyle = O; g.lineWidth = 16; g.beginPath(); g.moveTo(150, 700); g.lineTo(460, 1000); g.moveTo(460, 700); g.lineTo(150, 1000); g.moveTo(300, 700); g.lineTo(610, 1000); g.moveTo(610, 700); g.lineTo(300, 1000); g.stroke();
      g.strokeStyle = WOOD; g.lineWidth = 8; g.stroke();
      // the platform
      g.save(); rr(g, 70, 600, 620, 60, 10); g.clip(); planks(g, 70, 600, 620, 60, 2, WOODL, HONEY, 5, v + 2); g.restore(); rr(g, 70, 600, 620, 60, 10); fs(g, null, 7);
      // the ladder down to the water
      for (const x of [600, 660]) { rr(g, x - 6, 660, 12, 430, 4); fs(g, WOOD, 4); }
      for (let y = 700; y < 1080; y += 50) { g.beginPath(); g.moveTo(600, y); g.lineTo(660, y); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); }
      // the walls: timber boards
      g.save(); rr(g, 130, 320, 500, 290, 12); g.clip(); planks(g, 130, 320, 500, 290, 7, wall, wallD, 6, v * 7 + 1); g.restore(); rr(g, 130, 320, 500, 290, 12); fs(g, null, 8);
      // corner posts, a door, porthole windows with gold rims, flower boxes
      for (const x of [130, 610]) { rr(g, x, 310, 24, 300, 6); fs(g, WOODD, 5); }
      g.beginPath(); g.moveTo(330, 600); g.lineTo(330, 470); g.arc(380, 470, 50, Math.PI, 0); g.lineTo(430, 600); g.closePath(); fs(g, WOODK, 7);
      circ(g, 410, 540, 8); fs(g, GOLD, 3);
      for (const x of [220, 540]) {
        circ(g, x, 440, 50); fs(g, "#ffe9a8", 7); circ(g, x, 440, 60); g.strokeStyle = GOLD; g.lineWidth = 10; g.stroke(); circ(g, x, 440, 65); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
        g.beginPath(); g.moveTo(x - 50, 440); g.lineTo(x + 50, 440); g.moveTo(x, 390); g.lineTo(x, 490); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
        rr(g, x - 66, 506, 132, 30, 8); fs(g, WOODD, 5);
        for (let k = 0; k < 4; k++) { circ(g, x - 45 + k * 30, 500, 15); fs(g, [ROSE, YEL, CORAL, CREAM][(k + v) % 4], 4); }
      }
      // the balcony rail along the front of the platform
      rr(g, 60, 556, 640, 16, 6); fs(g, WOOD, 5);
      for (let x = 80; x < 700; x += 46) { if (x > 310 && x < 450) continue; rr(g, x - 5, 566, 10, 36, 3); fs(g, WOOD, 3); }
      // the roof: shingles in rows, a gold ridge, a chimney
      rr(g, CHX(v) - 26, HS.chim[1], 52, 140, 8); fs(g, STONE, 6);
      rr(g, CHX(v) - 34, HS.chim[1] - 10, 68, 26, 8); fs(g, STONED, 5);
      const roofP = () => { g.beginPath(); g.moveTo(80, 340); g.lineTo(380, 110); g.lineTo(680, 340); g.closePath(); };
      roofP(); g.fillStyle = roof; g.fill();
      g.save(); roofP(); g.clip();
      for (let r = 0; r < 8; r++) { const y = 130 + r * 30; for (let x = (r % 2) * 30 - 30; x < 720; x += 60) { g.beginPath(); g.arc(x + 30, y + 30, 30, 0, Math.PI); g.strokeStyle = "rgba(255,255,255,.28)"; g.lineWidth = 5; g.stroke(); } }
      g.fillStyle = "rgba(90,50,40,.14)"; g.fillRect(380, 100, 320, 260);
      g.restore(); roofP(); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
      rr(g, 60, 330, 640, 22, 10); fs(g, GOLD, 6);
      circ(g, 380, 108, 16); fs(g, GOLD, 5);
      // an attic porthole
      circ(g, 380, 250, 34); fs(g, "#ffe9a8", 6); circ(g, 380, 250, 42); g.strokeStyle = GOLD; g.lineWidth = 8; g.stroke();
      // a lantern by the door
      lantern(g, 470, 450, 70, 4);
    }, 0.8);
  }
  const CHX = (v) => [540, 230, 520][v];
  // a rope bridge strung over the road between two stilted platforms (1800 x 900, at 1x): the plank deck sagging, rope
  // hand rails and hangers, coloured pennants, three lanterns hanging under it (their glow live at RB.lamps)
  const RB = { w: 1800, h: 900, lamps: [[640, 432], [900, 470], [1160, 432]] };
  function ropeBridge() {
    return bake(RB.w, RB.h, (g) => {
      // the stilt towers at each end, with their platforms
      for (const [x0, d] of [[230, 1], [1570, -1]]) {
        for (const x of [x0 - 110, x0 + 110]) { rr(g, x - 18, 230, 36, 670, 10); fs(g, WOODD, 6); }
        g.strokeStyle = O; g.lineWidth = 16; g.beginPath(); g.moveTo(x0 - 110, 360); g.lineTo(x0 + 110, 600); g.moveTo(x0 + 110, 360); g.lineTo(x0 - 110, 600); g.moveTo(x0 - 110, 620); g.lineTo(x0 + 110, 860); g.moveTo(x0 + 110, 620); g.lineTo(x0 - 110, 860); g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 8; g.stroke();
        g.save(); rr(g, x0 - 170, 260, 340, 56, 10); g.clip(); planks(g, x0 - 170, 260, 340, 56, 2, WOODL, HONEY, 5, x0); g.restore(); rr(g, x0 - 170, 260, 340, 56, 10); fs(g, null, 7);
        for (const x of [x0 - 150, x0 + 150]) { rr(g, x - 10, 130, 20, 140, 6); fs(g, WOOD, 5); circ(g, x, 126, 14); fs(g, GOLD, 5); }
        rr(g, x0 - 160, 170, 320, 14, 6); fs(g, WOOD, 4);
      }
      // the deck: short planks hung between two ropes, sagging
      const yAt = (x) => 300 + Math.sin((x - 380) / 1040 * Math.PI) * 90;
      for (let x = 390; x < 1410; x += 34) {
        const y = yAt(x + 15); g.save(); g.translate(x + 15, y); g.rotate(Math.cos((x - 380) / 1040 * Math.PI) * 0.17);
        rr(g, -16, -10, 32, 28, 5); fs(g, (x / 34) % 3 < 1 ? HONEY : WOODL, 4); g.restore();
      }
      rope(g, 380, 300, 1420, 300, 180, 9);
      rope(g, 380, 312, 1420, 312, 196, 7);
      // the hand ropes and hangers
      const hy = (x) => 180 + Math.sin((x - 380) / 1040 * Math.PI) * 60;
      for (let x = 430; x < 1380; x += 70) { g.beginPath(); g.moveTo(x, hy(x)); g.lineTo(x, yAt(x) - 6); g.strokeStyle = "#b98a52"; g.lineWidth = 4; g.stroke(); }
      rope(g, 380, 180, 1420, 180, 120, 8);
      // pennants along the hand rope
      const cols = [CORAL, YEL, TEAL, ROSE, SKYB, GOLDL];
      for (let k = 0; k < 13; k++) { const x = 440 + k * 72, y = hy(x) + 2; g.beginPath(); g.moveTo(x - 22, y); g.lineTo(x + 22, y); g.lineTo(x, y + 46); g.closePath(); fs(g, cols[k % 6], 4); }
      // the three lanterns hanging under the deck
      for (const [x, y] of RB.lamps) { g.beginPath(); g.moveTo(x, yAt(x) + 14); g.lineTo(x, y - 6); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); lantern(g, x, y - 8, 90, 4.5); }
    }, 0.75);
  }
  // a cliff face behind the town (1000 x 1000, at 1x): sandstone layers with ledges and grass, a green top with palms,
  // a little cave, a zig-zag stair path, vines
  function cliffWall(v) {
    return bake(1000, 1000, (g) => {
      const TOP = 130;
      g.fillStyle = SAND1; g.fillRect(0, TOP, 1000, 870);
      levelBands(g, 1000, TOP + 40, 1000, 7, 11 + v * 5);
      if (v) { g.beginPath(); g.moveTo(560, 700); g.lineTo(560, 640); g.arc(640, 640, 80, Math.PI, 0); g.lineTo(720, 700); g.closePath(); fs(g, "#8a5a3e", 6); lantern(g, 640, 560, 60, 4); }
      g.fillStyle = "rgba(150,85,45,.08)"; g.fillRect(0, TOP, 1000, 870);
      crags(g, 1000, TOP + 40, 1000, 21 + v * 7, 10);
      // the green top: craggy, tufts and a vine or two hanging down
      cragTop(g, 1000, TOP, 5 + v);
      cragEdges(g, 1000, 1000, TOP, 3 + v);
      for (let k = 0; k < 2; k++) { const x = 220 + k * 470 + v * 90; g.beginPath(); g.moveTo(x, TOP + 40); for (let y = 0; y < 240; y += 24) g.lineTo(x + Math.sin(y * 0.05 + k) * 14, TOP + 40 + y); g.strokeStyle = LEAFD; g.lineWidth = 8; g.stroke(); for (let y = 30; y < 240; y += 44) { ell(g, x + Math.sin(y * 0.05 + k) * 14 + 10, TOP + 40 + y, 14, 8, 0.5); g.fillStyle = LEAFL; g.fill(); } }
    }, 0.8);
  }

  // ---------- the cliff top, the beach ----------
  function palm(v) {   // a palm tree: a curving trunk with bark rings, a crown of colour-blocked fronds, coconuts
    return bake(760, 900, (g) => {
      g.translate(80, 0);
      shadow(g, 300, 890, 120, 12);
      const d = v ? -1 : 1, bx = 300, tx = 300 + d * 70;
      for (let k = 0; k < 16; k++) {
        const q = k / 16, x = lerp(bx, tx, q * q), y = 880 - q * 640, w = 46 - q * 14;
        rr(g, x - w / 2, y - 44, w, 46, 14); g.fillStyle = k % 2 ? "#c98f58" : "#b67c48"; g.fill();   // (prop audit) each ring: a lit left, a darker lower band
        g.save(); rr(g, x - w / 2, y - 44, w, 46, 14); g.clip(); g.fillStyle = "#dca46a"; g.fillRect(x - w / 2, y - 44, w * 0.26, 46); g.fillStyle = "#9a6638"; g.fillRect(x - w / 2, y - 12, w, 16); g.restore();
        rr(g, x - w / 2, y - 44, w, 46, 14); fs(g, null, 5);
      }
      const cx = tx, cy = 230;
      const fronds = [[-2.9, 280], [-2.4, 300], [-1.9, 250], [-1.3, 230], [-0.7, 290], [-0.25, 290], [0.25, 260], [-1.6, 180]];
      fronds.forEach(([a, L], k) => {
        const ex = cx + Math.cos(a) * L, ey = cy + Math.sin(a) * L * 0.7 + 90;
        const fp = () => { g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + Math.cos(a) * L * 0.5, cy + Math.sin(a) * L * 0.5 - 60, ex, ey);
          g.quadraticCurveTo(cx + Math.cos(a) * L * 0.45, cy + Math.sin(a) * L * 0.4 - 10, cx, cy + 14); g.closePath(); };
        fp(); g.fillStyle = [LEAF, LEAFL, LEAFD][k % 3]; g.fill(); g.save(); fp(); g.clip();
        // the midrib and leaflet veins in a darker green (no shine)
        const dk = ["#3f9a4e", "#5fb85a", "#2f7f40"][k % 3], mx = cx + Math.cos(a) * L * 0.5, my = cy + Math.sin(a) * L * 0.5 - 40;
        g.beginPath(); g.moveTo(cx, cy + 6); g.quadraticCurveTo(mx, my, ex, ey); g.strokeStyle = dk; g.lineWidth = 5; g.stroke();
        for (const q of [0.3, 0.5, 0.7]) { const px = (1 - q) * (1 - q) * cx + 2 * q * (1 - q) * mx + q * q * ex, py = (1 - q) * (1 - q) * (cy + 6) + 2 * q * (1 - q) * my + q * q * ey; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a + 1.1) * 40, py + Math.sin(a + 1.1) * 40 + 14); g.lineTo(px + Math.cos(a - 1.1) * 40, py + Math.sin(a - 1.1) * 40 + 14); g.strokeStyle = dk; g.lineWidth = 4; g.stroke(); }
        g.restore(); fp(); fs(g, null, 6);
      });
      // the coconut cluster: four nuts, each lit on its upper left, with a shaded lower right
      for (const [dx, dy, r] of [[-26, 248, 23], [14, 252, 23], [-6, 274, 22], [30, 276, 19]]) {
        circ(g, cx + dx, dy, r); fs(g, "#a8703f", 5);
        g.save(); circ(g, cx + dx, dy, r); g.clip(); g.fillStyle = "#c48a52"; g.beginPath(); g.arc(cx + dx - r * 0.35, dy - r * 0.35, r * 0.75, 0, Math.PI * 2); g.fill(); g.fillStyle = "#8a5a32"; g.beginPath(); g.arc(cx + dx + r * 0.5, dy + r * 0.5, r * 0.6, 0, Math.PI * 2); g.fill(); g.restore();
        circ(g, cx + dx, dy, r); fs(g, null, 5);
      }
    }, 0.8);
  }
  // (prop audit) a pointed leaf from its base (x, y) out at angle a: two curves to a tip, a darker midrib
  function leafAt(g, x, y, a, L, W, col, dark, lw) {
    const c = Math.cos(a), s2 = Math.sin(a), tx = x + c * L, ty = y + s2 * L, nx = -s2 * W, ny = c * W;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + c * L * 0.45 + nx, y + s2 * L * 0.45 + ny, tx, ty); g.quadraticCurveTo(x + c * L * 0.45 - nx, y + s2 * L * 0.45 - ny, x, y); g.closePath(); fs(g, col, lw);
    g.beginPath(); g.moveTo(x + c * L * 0.1, y + s2 * L * 0.1); g.quadraticCurveTo(x + c * L * 0.5 + nx * 0.15, y + s2 * L * 0.5 + ny * 0.15, x + c * L * 0.86, y + s2 * L * 0.86); g.strokeStyle = dark; g.lineWidth = lw * 0.75; g.stroke();
  }
  // a hibiscus: five broad petals with a darker heart, a long stamen with a gold tip
  function hibiscus(g, x, y, r, col, heart, rot, lw) {
    for (let p = 0; p < 5; p++) {
      const a = rot + p * Math.PI * 0.4, c = Math.cos(a), s2 = Math.sin(a), nx = -s2, ny = c;
      g.beginPath(); g.moveTo(x, y);
      g.bezierCurveTo(x + c * r * 0.5 + nx * r * 0.62, y + s2 * r * 0.5 + ny * r * 0.62, x + c * r * 1.08 + nx * r * 0.5, y + s2 * r * 1.08 + ny * r * 0.5, x + c * r, y + s2 * r);
      g.bezierCurveTo(x + c * r * 1.08 - nx * r * 0.5, y + s2 * r * 1.08 - ny * r * 0.5, x + c * r * 0.5 - nx * r * 0.62, y + s2 * r * 0.5 - ny * r * 0.62, x, y);
      g.closePath(); fs(g, col, lw);
    }
    circ(g, x, y, r * 0.34); g.fillStyle = heart; g.fill();
    for (let p = 0; p < 5; p++) { const a = rot + p * Math.PI * 0.4; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3); g.lineTo(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62); g.strokeStyle = heart; g.lineWidth = lw * 0.8; g.stroke(); }
    const sx = x + r * 0.62, sy = y - r * 0.72; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + r * 0.5, y - r * 0.2, sx, sy); g.strokeStyle = O; g.lineWidth = lw * 1.9; g.stroke(); g.strokeStyle = "#f6d46a"; g.lineWidth = lw * 0.9; g.stroke();
    for (const [dx, dy] of [[0, 0], [-6, 4], [5, 6]]) { circ(g, sx + dx * r / 40, sy + dy * r / 40, r * 0.1); fs(g, GOLDL, lw * 0.6); }
  }
  function flowers() {   // (prop audit) a tropical planter: a hibiscus in a half-barrel tub, fans of pointed leaves
    return bake(400, 220, (g) => {
      shadow(g, 200, 214, 130, 7);
      const lw = 4;
      seed = 41;
      const fan = [[-3.0, 120], [-2.75, 140], [-2.45, 150], [-2.15, 130], [-1.85, 150], [-1.57, 125], [-1.3, 150], [-1.0, 130], [-0.7, 150], [-0.4, 140], [-0.14, 120]];
      fan.forEach(([a, L], k) => leafAt(g, 200 + Math.cos(a) * 18, 152, a + (rnd() - 0.5) * 0.12, L, 22, k % 2 ? LEAF : LEAFD, k % 2 ? LEAFD : "#2f7f40", lw));
      [[-2.6, 96], [-1.9, 104], [-1.2, 100], [-0.5, 96]].forEach(([a, L], k) => leafAt(g, 200, 150, a, L, 18, LEAFL, LEAF, lw));
      hibiscus(g, 118, 92, 34, CORAL, "#c94f45", 0.3, lw);
      hibiscus(g, 214, 58, 38, ROSE, "#d9607a", -0.4, lw);
      hibiscus(g, 296, 98, 32, YEL, "#e0703e", 0.9, lw);
      hibiscus(g, 176, 122, 26, CORAL, "#c94f45", 1.4, lw);
      for (const [x, y, a] of [[66, 70, -2.4], [330, 52, -0.7]]) { g.save(); g.translate(x, y); g.rotate(a); ell(g, 0, 0, 16, 8); fs(g, ROSE, lw); g.restore(); }
      // the half-barrel tub
      const tub = () => { g.beginPath(); g.moveTo(118, 150); g.lineTo(282, 150); g.quadraticCurveTo(288, 186, 268, 216); g.lineTo(132, 216); g.quadraticCurveTo(112, 186, 118, 150); g.closePath(); };
      tub(); g.fillStyle = WOOD; g.fill();
      g.save(); tub(); g.clip(); g.fillStyle = WOODL; g.fillRect(110, 140, 34, 90); g.fillStyle = WOODD; g.fillRect(236, 140, 60, 90);
      for (const x of [160, 200, 240]) { g.beginPath(); g.moveTo(x, 150); g.lineTo(x + (x - 200) * 0.08, 216); g.strokeStyle = WOODD; g.lineWidth = 4; g.stroke(); }
      for (const y of [166, 200]) { g.fillStyle = IRON[0]; g.fillRect(100, y, 200, 10); }
      g.restore(); tub(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      rr(g, 110, 142, 180, 16, 7); fs(g, WOODL, 5); ell(g, 200, 147, 80, 4); g.fillStyle = "#6e4a38"; g.fill();
    });
  }
  function rocks(v) {   // (prop audit) faceted sandstone boulders: angular planes in three tones, cracks, barnacles and
    // weed at the foot, a little tide pool in front
    return bake(500, 330, (g) => {
      shadow(g, 250, 320, 232, 10);
      const cols = [SAND3, SAND1, SAND2, SANDK], M = (pts) => (v ? pts.map(([x, y]) => [500 - x, y]) : pts), C = (p) => (v ? [500 - p[0], p[1]] : p);
      facetRock(g, M([[300, 318], [292, 214], [330, 150], [400, 136], [452, 176], [474, 248], [466, 318]]), C([396, 150]), cols, 6);
      facetRock(g, M([[36, 318], [44, 210], [92, 112], [176, 66], [250, 86], [300, 150], [318, 236], [306, 318]]), C([170, 84]), cols, 7);
      crack(g, M([[214, 138], [226, 176], [214, 214]]), SANDK, 5); crack(g, M([[100, 200], [118, 236], [110, 270]]), SANDK, 4.5); crack(g, M([[420, 200], [432, 236]]), SANDK, 4.5);
      for (const [x, y, w] of M([[60, 168, 40], [262, 120, 30]])) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y - 6); g.strokeStyle = "#fbe3bb"; g.lineWidth = 5; g.stroke(); }
      // a tide pool in front, barnacles and weed at the foot
      const tp = C([240, 314]); ell(g, tp[0], tp[1], 70, 12); fs(g, "#7fd3e0", 5); ell(g, tp[0] - 12, tp[1] - 2, 34, 4); g.fillStyle = "#bfeaf0"; g.fill();
      barnacles(g, M([[70, 318, 10], [90, 318, 7], [330, 318, 9], [350, 318, 6], [440, 318, 8]]), 3);
      for (const [x, h, l] of M([[150, 70, -14], [166, 54, 10], [400, 60, 12]])) seaweed(g, x, 318, h, v ? -l : l, 4, "#4fae6a");
    }, 1.3);
  }
  function shells() {   // (prop audit) a little sand mound with a ribbed scallop, a spiral conch, a dotted starfish and a pebble
    return bake(260, 107, (g) => {
      const lw = 4;
      g.beginPath(); g.moveTo(8, 106); g.quadraticCurveTo(40, 66, 130, 64); g.quadraticCurveTo(220, 66, 252, 106); g.closePath(); fs(g, SAND3, lw);
      g.beginPath(); g.moveTo(150, 100); g.quadraticCurveTo(200, 88, 236, 100); g.strokeStyle = SAND1; g.lineWidth = 6; g.stroke();
      // the pebble
      ell(g, 210, 94, 16, 9); fs(g, "#c9b7a0", lw); ell(g, 214, 97, 10, 4); g.fillStyle = "#b3a089"; g.fill();
      // the starfish: five plump arms, a dotted back
      g.save(); g.translate(62, 78); g.rotate(-0.25);
      g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 11 : 30; const px = Math.cos(a) * r, py = Math.sin(a) * r * 0.78; k ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); fs(g, CORAL, lw);
      for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * Math.PI * 0.4; for (const q of [0.35, 0.62]) { circ(g, Math.cos(a) * 30 * q, Math.sin(a) * 30 * q * 0.78, 2.6); g.fillStyle = "#c94f45"; g.fill(); } }
      g.restore();
      // the scallop: a fan of ribs in two pinks, its little ears
      const sx = 134, sy = 86, R = 34, fanP = () => { g.beginPath(); g.moveTo(sx, sy + 8); for (let k = 0; k <= 10; k++) { const a = Math.PI * (1.08 + k * 0.084), bump = k % 2 ? 1 : 0.92; g.lineTo(sx + Math.cos(a) * R * bump, sy + 4 + Math.sin(a) * R * bump); } g.closePath(); };
      g.beginPath(); g.moveTo(sx - 12, sy + 10); g.lineTo(sx - 14, sy - 2); g.lineTo(sx + 14, sy - 2); g.lineTo(sx + 12, sy + 10); g.closePath(); fs(g, "#f7b8c4", lw);
      fanP(); g.fillStyle = ROSE; g.fill(); g.save(); fanP(); g.clip();
      for (let k = 0; k < 5; k++) { const a0 = Math.PI * (1.08 + (2 * k + 1) * 0.084); g.beginPath(); g.moveTo(sx, sy + 8); g.lineTo(sx + Math.cos(a0 - 0.08) * 40, sy + 4 + Math.sin(a0 - 0.08) * 40); g.lineTo(sx + Math.cos(a0 + 0.08) * 40, sy + 4 + Math.sin(a0 + 0.08) * 40); g.closePath(); g.fillStyle = "#e88a9e"; g.fill(); }
      g.restore(); fanP(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
      // the conch: a cream spiral with a peach mouth
      const cx = 186, cy = 72;
      g.beginPath(); g.moveTo(cx - 26, cy + 22); g.quadraticCurveTo(cx - 30, cy - 4, cx - 8, cy - 16); g.lineTo(cx + 20, cy - 26); g.lineTo(cx + 14, cy - 8); g.quadraticCurveTo(cx + 22, cy + 10, cx + 8, cy + 24); g.closePath(); fs(g, "#f4e6cf", lw);
      g.beginPath(); g.moveTo(cx - 18, cy + 20); g.quadraticCurveTo(cx - 6, cy + 2, cx + 6, cy + 22); g.closePath(); fs(g, "#f6b48e", lw * 0.8);
      g.beginPath(); g.moveTo(cx - 20, cy - 2); g.quadraticCurveTo(cx - 2, cy - 4, cx + 10, cy - 14); g.moveTo(cx - 12, cy - 12); g.quadraticCurveTo(cx + 2, cy - 12, cx + 16, cy - 20); g.strokeStyle = "#d8c2a2"; g.lineWidth = 3.5; g.stroke();
    });
  }
  function fence() {   // posts with a thick sagging rope (the cliff edge, the spiral's outside rail)
    return bake(600, 260, (g) => {
      for (const x of [40, 560]) { shadow(g, x, 250, 26, 5); rr(g, x - 13, 70, 26, 180, 8); fs(g, WOODD, 5); circ(g, x, 66, 15); fs(g, WOOD, 5); }
      rope(g, 40, 96, 560, 96, 70, 11); rope(g, 40, 170, 560, 170, 50, 9);
    }, 1.4);
  }
  function rowboat() {   // a rowing boat pulled up on the sand, oars in it
    return bake(500, 260, (g) => {   // (prop audit) the same little boat as the harbour's, coral, pulled up on a sand bank
      g.beginPath(); g.moveTo(8, 256); g.quadraticCurveTo(40, 222, 140, 226); g.lineTo(380, 224); g.quadraticCurveTo(470, 222, 492, 256); g.closePath(); fs(g, SAND3, 5);
      g.beginPath(); g.moveTo(300, 252); g.quadraticCurveTo(380, 236, 470, 248); g.strokeStyle = SAND1; g.lineWidth = 8; g.stroke();
      dinghy(g, 250, 102, 222, 28, 238, CORAL, "#d9604f", "#f79a8c");
      barnacles(g, [[60, 252, 8], [430, 252, 7]], 2.5);
    }, 1.3);
  }
  // THE WATERFALL across the lagoon (1700 x 1300, at 1x): a great sandstone cliff with a green top and palms, the water
  // pouring from a notch into a frothy pool; live: light streaks running down, mist puffs at its foot, a rainbow
  const FALLS = { w: 1700, h: 1300, x0: 720, x1: 980, top: 230, foot: 1180 };
  function falls() {
    return bake(FALLS.w, FALLS.h, (g) => {
      const top = (x) => 200 + Math.sin(x / 1700 * Math.PI * 3) * 60 + Math.sin(x * 0.02) * 12 + (x > 680 && x < 1020 ? 30 : 0);
      const path = () => { g.beginPath(); g.moveTo(0, 1300); g.lineTo(0, top(0) + 200); for (let x = 0; x <= 1700; x += 20) g.lineTo(x, top(x) + Math.max(0, Math.abs(x - 850) - 600) * 0.8); g.lineTo(1700, 1300); g.closePath(); };
      path(); g.fillStyle = SAND1; g.fill(); g.save(); path(); g.clip(); strata(g, 0, 160, 1700, 1140, 9, 21); crags(g, 1700, 260, 1300, 23, 14); g.restore();
      g.beginPath(); for (let x = 0; x <= 1700; x += 20) g.lineTo(x, top(x) + Math.max(0, Math.abs(x - 850) - 600) * 0.8); for (let x = 1700; x >= 0; x -= 20) g.lineTo(x, top(x) + Math.max(0, Math.abs(x - 850) - 600) * 0.8 + 50); g.closePath(); fs(g, "#9fd473", 7);
      path(); g.strokeStyle = O; g.lineWidth = 10; g.stroke();
      // the falling sheet
      g.beginPath(); g.moveTo(FALLS.x0, FALLS.top); g.lineTo(FALLS.x1, FALLS.top); g.quadraticCurveTo(FALLS.x1 + 30, 700, FALLS.x1 + 60, FALLS.foot); g.lineTo(FALLS.x0 - 60, FALLS.foot); g.quadraticCurveTo(FALLS.x0 - 30, 700, FALLS.x0, FALLS.top); g.closePath(); fs(g, "#8fe0ee", 9);
      g.save(); g.clip(); for (let k = 0; k < 8; k++) { const x = FALLS.x0 - 40 + k * 46; g.fillStyle = k % 2 ? "#c8f1f7" : "#6fd2e6"; g.fillRect(x, FALLS.top, 18, 1000); } g.restore();
      // the pool and its foam
      ell(g, 850, 1220, 360, 70); fs(g, "#59cde0", 8);
      for (const [x, r] of [[700, 70], [790, 90], [880, 96], [970, 80], [1040, 56]]) { circ(g, x, 1180, r); g.fillStyle = CREAM; g.fill(); }
      g.beginPath(); g.arc(790, 1180, 90, Math.PI, Math.PI * 1.9); g.strokeStyle = "rgba(122,78,50,.45)"; g.lineWidth = 5; g.stroke();
      // palms on top
      for (const x of [300, 1350, 1480]) { rr(g, x - 9, top(x) - 140, 18, 150, 6); fs(g, WOOD, 4); for (const a of [-2.6, -2, -1.2, -0.5]) { g.beginPath(); g.ellipse(x + Math.cos(a) * 50, top(x) - 140 + Math.sin(a) * 26 + 20, 56, 16, a, 0, Math.PI * 2); fs(g, LEAF, 4); } }
    }, 0.7);
  }
  // THE CLOCK LIGHTHOUSE (900 x 2000, at 1x) on a rocky headland: a stone tower with teal bands, a big CLOCK on its face
  // (hands live), a gallery with gold rails, the lamp room (its glow and beam live), a gold dome with the jolly flag,
  // the keeper's cottage with a chimney (smoke live)
  const LT = { w: 900, h: 2000, clock: [450, 1000, 118], lamp: [450, 470], flag: [450, 196], chim: [760, 1500] };
  function lighthouse() {
    return bake(LT.w, LT.h, (g) => {
      // the headland rocks
      g.beginPath(); g.moveTo(0, 2000); g.quadraticCurveTo(10, 1820, 140, 1780); g.quadraticCurveTo(300, 1700, 470, 1720); g.quadraticCurveTo(700, 1680, 860, 1760); g.quadraticCurveTo(900, 1800, 900, 2000); g.closePath(); g.fillStyle = SAND1; g.fill();
      g.save(); g.clip(); strata(g, 0, 1700, 900, 300, 3, 4); g.restore();
      g.beginPath(); g.moveTo(0, 2000); g.quadraticCurveTo(10, 1820, 140, 1780); g.quadraticCurveTo(300, 1700, 470, 1720); g.quadraticCurveTo(700, 1680, 860, 1760); g.quadraticCurveTo(900, 1800, 900, 2000); g.strokeStyle = O; g.lineWidth = 10; g.stroke();
      g.beginPath(); g.moveTo(120, 1790); g.quadraticCurveTo(300, 1710, 470, 1730); g.quadraticCurveTo(680, 1700, 820, 1760); g.lineTo(820, 1790); g.quadraticCurveTo(640, 1740, 470, 1764); g.quadraticCurveTo(300, 1760, 120, 1820); g.closePath(); fs(g, "#9fd473", 6);
      // the keeper's cottage
      g.save(); rr(g, 620, 1570, 230, 170, 10); g.clip(); planks(g, 620, 1570, 230, 170, 4, CREAM, "#f3e6cf", 5, 8); g.restore(); rr(g, 620, 1570, 230, 170, 10); fs(g, null, 7);
      rr(g, LT.chim[0] - 22, LT.chim[1], 44, 80, 6); fs(g, STONED, 6);
      g.beginPath(); g.moveTo(596, 1590); g.lineTo(735, 1470); g.lineTo(874, 1590); g.closePath(); fs(g, CORAL, 7);
      rr(g, 660, 1620, 56, 56, 8); fs(g, "#ffe9a8", 5); g.beginPath(); g.moveTo(688, 1620); g.lineTo(688, 1676); g.moveTo(660, 1648); g.lineTo(716, 1648); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      g.beginPath(); g.moveTo(760, 1740); g.lineTo(760, 1660); g.arc(790, 1660, 30, Math.PI, 0); g.lineTo(820, 1740); g.closePath(); fs(g, TEAL, 6);
      // the tower: stone courses, teal bands
      const tower = () => { g.beginPath(); g.moveTo(250, 1750); g.lineTo(320, 620); g.lineTo(580, 620); g.lineTo(650, 1750); g.closePath(); };
      tower(); g.save(); g.clip();
      g.fillStyle = STONE; g.fillRect(0, 600, 900, 1200);
      g.strokeStyle = STONED; g.lineWidth = 5;
      for (let r = 0; r < 24; r++) { const y = 640 + r * 48; g.beginPath(); g.moveTo(0, y); g.lineTo(900, y); g.stroke(); for (let x = (r % 2) * 40; x < 900; x += 80) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 48); g.stroke(); } }
      g.fillStyle = TEAL; for (const y of [760, 1300, 1600]) g.fillRect(0, y, 900, 60);
      g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(360, 600, 34, 1200);
      g.fillStyle = "rgba(122,78,50,.12)"; g.fillRect(540, 600, 120, 1200);
      g.restore(); tower(); g.strokeStyle = O; g.lineWidth = 11; g.stroke();
      // the clock: a gold surround with a little roof over it (the face and hands drawn live)
      circ(g, LT.clock[0], LT.clock[1], LT.clock[2] + 28); fs(g, GOLDL, 9);
      for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; circ(g, LT.clock[0] + Math.cos(a) * (LT.clock[2] + 14), LT.clock[1] + Math.sin(a) * (LT.clock[2] + 14), 6); g.fillStyle = GOLDD; g.fill(); }
      scroll(g, 330, 1160, 60, -1, 5); scroll(g, 570, 1160, 60, 1, 5);
      rr(g, 340, 1170, 220, 50, 16); fs(g, NAVY, 6); words(g, "Cove Time", 450, 1196, 190, 30, CREAM);
      // windows and the door, a gold anchor over it
      for (const y of [1420, 860]) { g.beginPath(); g.moveTo(420, y + 80); g.lineTo(420, y + 30); g.arc(450, y + 30, 30, Math.PI, 0); g.lineTo(480, y + 80); g.closePath(); fs(g, "#ffe9a8", 6); }
      g.beginPath(); g.moveTo(404, 1750); g.lineTo(404, 1660); g.arc(450, 1660, 46, Math.PI, 0); g.lineTo(496, 1750); g.closePath(); fs(g, NAVY, 8);
      g.strokeStyle = O; g.lineWidth = 14; g.beginPath(); g.moveTo(450, 1540); g.lineTo(450, 1600); g.moveTo(424, 1556); g.lineTo(476, 1556); g.moveTo(420, 1584); g.quadraticCurveTo(450, 1620, 480, 1584); g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 7; g.stroke();
      // the gallery, the lamp room and the dome
      rr(g, 260, 600, 380, 40, 12); fs(g, NAVY, 9);
      for (let x = 278; x <= 622; x += 38) { g.beginPath(); g.moveTo(x, 602); g.lineTo(x, 546); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); }
      rr(g, 266, 532, 368, 20, 8); fs(g, GOLD, 6);
      rr(g, 340, 390, 220, 150, 14); fs(g, "#fff3b0", 9);
      g.beginPath(); g.moveTo(413, 390); g.lineTo(413, 540); g.moveTo(487, 390); g.lineTo(487, 540); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      rr(g, 324, 372, 252, 28, 10); fs(g, GOLD, 7);
      g.beginPath(); g.moveTo(330, 380); g.quadraticCurveTo(450, 200, 570, 380); g.closePath(); fs(g, GOLDL, 10);
      for (const x of [380, 450, 520]) { g.beginPath(); g.moveTo(x, 376); g.quadraticCurveTo(x + (450 - x) * 0.4, 280, 450, 236); g.strokeStyle = GOLDD; g.lineWidth = 5; g.stroke(); }
      circ(g, 450, 232, 20); fs(g, GOLD, 7);
      g.beginPath(); g.moveTo(450, 214); g.lineTo(450, LT.flag[1] - 10); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
    }, 0.75);
  }
  // THE SEA STACK (1100 x 1900, at 1x), seen across the bridge: a tall pillar of sandstone layers, its spiral road ledge
  // winding round it (rope rails, lanterns), a lookout hut and a palm on top with a flag, surf round its foot
  const STK = { w: 1100, h: 1900, flag: [610, 120], lamps: [[380, 1460], [720, 1060], [360, 700], [700, 420]] };
  function seaStack() {
    return bake(STK.w, STK.h, (g) => {
      const edge = (y, d) => 550 + d * (300 + Math.sin(y * 0.012) * 26 + Math.sin(y * 0.031 + d) * 14 + (y > 1600 ? (y - 1600) * 0.4 : 0));
      const path = () => { g.beginPath(); g.moveTo(edge(1900, -1), 1900); for (let y = 1900; y >= 330; y -= 20) g.lineTo(edge(y, -1), y); g.quadraticCurveTo(550, 250, edge(330, 1), 330); for (let y = 330; y <= 1900; y += 20) g.lineTo(edge(y, 1), y); g.closePath(); };
      path(); g.fillStyle = SAND1; g.fill(); g.save(); path(); g.clip();
      strata(g, 0, 300, 1100, 1600, 14, 31);
      g.fillStyle = "rgba(150,85,45,.16)"; g.fillRect(700, 0, 400, 1900);
      // the spiral road ledge: diagonal bands winding round (the back runs hidden), rope rail posts and lanterns
      for (let k = 0; k < 4; k++) {
        const y0 = 1660 - k * 360;
        g.beginPath(); g.moveTo(0, y0); g.lineTo(1100, y0 - 200); g.lineTo(1100, y0 - 150); g.lineTo(0, y0 + 50); g.closePath(); g.fillStyle = "#d8cfc2"; g.fill(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
        g.beginPath(); g.moveTo(0, y0 + 50); g.lineTo(1100, y0 - 150); g.lineTo(1100, y0 - 130); g.lineTo(0, y0 + 70); g.closePath(); g.fillStyle = "rgba(150,85,45,.4)"; g.fill();
        for (let x = 60; x < 1100; x += 90) { const y = y0 - x / 1100 * 200; rr(g, x - 5, y - 46, 10, 46, 3); g.fillStyle = WOODD; g.fill(); }
        g.beginPath(); for (let x = 60; x < 1100; x += 90) { const y = y0 - x / 1100 * 200 - 40; g.lineTo(x, y); g.lineTo(x + 45, y + 10); } g.strokeStyle = "#e7c48a"; g.lineWidth = 6; g.stroke();
      }
      g.restore(); path(); g.strokeStyle = O; g.lineWidth = 10; g.stroke();
      for (const [x, y] of STK.lamps) lantern(g, x, y - 60, 60, 4);
      // the green top, the lookout hut, a palm
      g.beginPath(); g.ellipse(550, 330, 290, 60, 0, Math.PI, 0); g.lineTo(edge(330, 1), 360); g.lineTo(edge(330, -1), 360); g.closePath(); fs(g, "#9fd473", 7);
      g.save(); rr(g, 470, 200, 170, 130, 8); g.clip(); planks(g, 470, 200, 170, 130, 4, WOODL, HONEY, 5, 2); g.restore(); rr(g, 470, 200, 170, 130, 8); fs(g, null, 6);
      g.beginPath(); g.moveTo(450, 210); g.lineTo(555, 140); g.lineTo(660, 210); g.closePath(); fs(g, RED, 7);
      rr(g, 528, 250, 50, 50, 8); fs(g, "#ffe9a8", 5);
      rr(g, STK.flag[0] - 6, STK.flag[1], 12, 40, 4); fs(g, WOODD, 3);
      rr(g, 330, 140, 16, 190, 6); fs(g, WOOD, 4); for (const a of [-2.7, -2.1, -1.4, -0.7, -0.2]) { g.beginPath(); g.ellipse(338 + Math.cos(a) * 60, 140 + Math.sin(a) * 30 + 24, 66, 18, a, 0, Math.PI * 2); fs(g, LEAF, 5); }
    }, 0.72);
  }
  // a panel of the sea stack's rock (the wall beside you round the spiral): 600 x 900, for 2300 world
  function rockPanel(v) {
    return bake(600, 900, (g) => {
      const TOP = 110;
      g.fillStyle = SAND1; g.fillRect(0, TOP, 600, 790);
      levelBands(g, 600, TOP + 30, 900, 6, 41 + v * 7);
      if (v) {   // a niche with a lantern and a little stack of doubloons
        g.beginPath(); g.moveTo(220, 600); g.lineTo(220, 510); g.arc(300, 510, 80, Math.PI, 0); g.lineTo(380, 600); g.closePath(); fs(g, "#a8704a", 7);
        lantern(g, 300, 460, 80, 4.5); for (let k = 0; k < 4; k++) coin(g, 270 + (k % 2) * 44, 592 - k * 10, 22, 3, 0.45);
      }
      g.fillStyle = "rgba(150,85,45,.1)"; g.fillRect(0, TOP, 600, 790);
      crags(g, 600, TOP + 30, v ? 450 : 900, 51 + v * 13, 6);
      cragTop(g, 600, TOP, 9 + v);
      cragEdges(g, 600, 900, TOP, 5 + v);
    }, 0.8);
  }
  // THE SHIPWRECK on the reef (1300 x 900, at 1x): an old hull tipped on the rocks, a broken mast with a patched sail,
  // its little flag still flying (live), foam breaking on the reef (live)
  const WRK = { w: 1300, h: 900, flag: [720, 150] };
  function wreck() {
    return bake(WRK.w, WRK.h, (g) => {
      g.save(); g.translate(650, 720); g.rotate(-0.16);
      const hull = () => { g.beginPath(); g.moveTo(-540, -120); g.lineTo(480, -170); g.quadraticCurveTo(560, -40, 420, 100); g.lineTo(-400, 120); g.quadraticCurveTo(-560, 20, -540, -120); g.closePath(); };
      hull(); g.fillStyle = WOOD; g.fill(); g.save(); hull(); g.clip(); planks(g, -560, -180, 1140, 300, 6, WOOD, WOODD, 7, 13);
      g.beginPath(); g.moveTo(-140, -40); g.lineTo(-60, -120); g.lineTo(40, -30); g.lineTo(-20, 60); g.lineTo(-110, 40); g.closePath(); g.fillStyle = "#4f3a30"; g.fill();
      g.restore(); hull(); g.strokeStyle = O; g.lineWidth = 10; g.stroke();
      g.beginPath(); g.moveTo(-536, -100); g.lineTo(486, -150); g.strokeStyle = GOLD; g.lineWidth = 14; g.stroke();
      for (const x of [-360, -200, 200, 340]) { circ(g, x, -60, 26); fs(g, "#4f3a30", 6); }
      // the broken mast and its patched sail
      rr(g, 40, -640, 30, 500, 8); fs(g, WOODD, 6);
      g.beginPath(); g.moveTo(70, -600); g.quadraticCurveTo(250, -520, 230, -340); g.lineTo(150, -360); g.lineTo(180, -300); g.lineTo(70, -320); g.closePath(); fs(g, SAILD, 7);
      rr(g, 120, -520, 60, 50, 6); fs(g, ROSE, 4); rr(g, 150, -420, 44, 40, 6); fs(g, SKYB, 4);
      g.restore();
      // the reef rocks round its foot, with foam
      // (prop audit) a sand bar with angular reef rocks, weed and barnacles on it, surf foam along its foot
      g.beginPath(); g.moveTo(10, 900); g.quadraticCurveTo(80, 812, 300, 800); g.quadraticCurveTo(650, 776, 1000, 798); g.quadraticCurveTo(1230, 812, 1290, 900); g.closePath(); fs(g, SAND3, 8);
      g.beginPath(); g.moveTo(140, 846); g.quadraticCurveTo(400, 822, 640, 834); g.strokeStyle = "#fbe7c4"; g.lineWidth = 12; g.stroke();
      g.beginPath(); g.moveTo(700, 862); g.quadraticCurveTo(940, 846, 1160, 866); g.strokeStyle = SAND1; g.lineWidth = 12; g.stroke();
      const RC = [SAND1, SAND2, SAND4, SANDK];
      facetRock(g, [[90, 872], [110, 790], [170, 740], [250, 736], [320, 790], [336, 872]], [196, 742], RC, 8);
      facetRock(g, [[960, 878], [972, 800], [1040, 742], [1130, 752], [1190, 820], [1196, 878]], [1050, 748], RC, 8);
      facetRock(g, [[520, 880], [530, 836], [580, 806], [650, 812], [690, 850], [694, 880]], [588, 810], RC, 7);
      crack(g, [[250, 780], [262, 820], [252, 856]], SANDK, 7); crack(g, [[1100, 790], [1112, 836]], SANDK, 7);
      barnacles(g, [[130, 872, 16], [160, 872, 11], [300, 872, 14], [990, 878, 15], [1170, 878, 12], [540, 880, 10]], 5);
      for (const [x, h, l] of [[210, 120, -20], [236, 90, 16], [1080, 110, 18], [620, 80, -12], [400, 70, 10], [840, 74, -10]]) seaweed(g, x, x > 380 && x < 900 && x !== 620 ? 848 : 872, h, l, 8, "#4fae6a");
      for (let k = 0; k < 15; k++) { circ(g, 30 + k * 88, 888 + (k % 2) * 6, 36); g.fillStyle = CREAM; g.fill(); }
    }, 0.7);
  }
  // a splash-cannon fort (700 x 700): a round sandstone tower on the rocks, a big friendly cannon poking out over the
  // beach, a striped awning flag; live: a puff of spray from the muzzle (FT.muz) now and then
  const FT = { w: 700, h: 700, muz: [130, 300], flag: [470, 70] };
  function fort() {
    return bake(FT.w, FT.h, (g) => {
      shadow(g, 360, 690, 320, 12);
      g.beginPath(); g.moveTo(40, 700); g.quadraticCurveTo(60, 600, 160, 580); g.lineTo(560, 570); g.quadraticCurveTo(680, 600, 680, 700); g.closePath(); fs(g, SAND2, 8);
      const tw = () => { rr(g, 200, 240, 360, 360, 24); };
      tw(); g.fillStyle = STONE; g.fill(); g.save(); tw(); g.clip(); g.strokeStyle = STONED; g.lineWidth = 5;
      for (let r = 0; r < 8; r++) { const y = 260 + r * 48; g.beginPath(); g.moveTo(200, y); g.lineTo(560, y); g.stroke(); for (let x = 200 + (r % 2) * 40; x < 560; x += 80) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 48); g.stroke(); } }
      g.fillStyle = "rgba(122,78,50,.12)"; g.fillRect(460, 240, 100, 360); g.restore(); tw(); fs(g, null, 9);
      for (let x = 200; x < 560; x += 72) { rr(g, x, 200, 48, 52, 8); fs(g, STONE, 7); }
      rr(g, 180, 240, 400, 24, 8); fs(g, TEAL, 6);
      // the cannon on its wheeled carriage, pointing out over the beach
      g.save(); g.translate(300, 330); g.rotate(-0.35);
      rr(g, -200, -40, 240, 80, 36); fs(g, "#5a5a6a", 8); rr(g, -220, -50, 40, 100, 14); fs(g, "#6c6c7c", 7);
      for (const x of [-140, -60]) { g.fillStyle = GOLD; g.fillRect(x, -42, 14, 84); }
      g.restore();
      circ(g, 340, 400, 54); fs(g, WOOD, 7); circ(g, 340, 400, 16); fs(g, GOLD, 5);
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.beginPath(); g.moveTo(340, 400); g.lineTo(340 + Math.cos(a) * 50, 400 + Math.sin(a) * 50); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); }
      // the flag on its pole and a pile of water balls ready to go
      rr(g, FT.flag[0] - 7, FT.flag[1], 14, 170, 5); fs(g, WOODD, 4);
      for (const [x, y] of [[480, 560], [540, 560], [510, 516]]) { circ(g, x, y, 30); fs(g, "#8fe0f2", 5); ell(g, x - 10, y - 12, 9, 5, -0.6); g.fillStyle = "#fff"; g.fill(); }
      rr(g, 260, 470, 160, 50, 16); fs(g, NAVY, 5); words(g, "Splash!", 340, 496, 140, 30, CREAM);
    }, 1.2);
  }

  // ---------- the treasure cave ----------
  // the cave mouth (2000 x 1300, at 1x): a sandstone cliff with the cave's arch (cut out, for the road: CV.hw wide),
  // a gold "Treasure Cave" board over it, lanterns either side, vines and a green top
  const CV = { w: 2000, h: 1300, hw: 572, spring: 900, rise: 360 };
  function caveMouth() {
    return bake(CV.w, CV.h, (g) => {
      const top = (x) => 160 + Math.sin(x / 2000 * Math.PI * 2.5) * 70 + Math.sin(x * 0.013) * 20 + Math.abs(x - 1000) * 0.08;
      const path = () => { g.beginPath(); g.moveTo(0, 1300); for (let x = 0; x <= 2000; x += 20) g.lineTo(x, top(x)); g.lineTo(2000, 1300); g.closePath(); };
      path(); g.fillStyle = SAND1; g.fill(); g.save(); path(); g.clip(); strata(g, 0, 140, 2000, 1160, 9, 51); crags(g, 2000, 240, 1300, 57, 16); g.restore();
      g.beginPath(); for (let x = 0; x <= 2000; x += 20) g.lineTo(x, top(x)); for (let x = 2000; x >= 0; x -= 20) g.lineTo(x, top(x) + 40 + Math.sin(x * 0.05) * 10); g.closePath(); fs(g, "#9fd473", 7);
      path(); g.strokeStyle = O; g.lineWidth = 10; g.stroke();
      // the arch's dark rim and its stones
      const C = 1000;
      g.beginPath(); g.moveTo(C - CV.hw - 70, 1300); g.lineTo(C - CV.hw - 70, CV.spring); g.ellipse(C, CV.spring, CV.hw + 70, CV.rise + 70, 0, Math.PI, 0); g.lineTo(C + CV.hw + 70, 1300); g.closePath(); fs(g, "#a8704a", 9);
      for (let k = 0; k <= 10; k++) { const a = Math.PI + k * Math.PI / 10; g.beginPath(); g.moveTo(C + Math.cos(a) * CV.hw, CV.spring + Math.sin(a) * CV.rise); g.lineTo(C + Math.cos(a) * (CV.hw + 70), CV.spring + Math.sin(a) * (CV.rise + 70)); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); }
      // vines over the arch
      for (let k = 0; k < 6; k++) { const x = C - 420 + k * 170, y0 = CV.spring - Math.sqrt(Math.max(0, 1 - ((x - C) / (CV.hw + 70)) ** 2)) * (CV.rise + 70); g.beginPath(); g.moveTo(x, y0 - 30); g.quadraticCurveTo(x + 16, y0 + 40, x - 6, y0 + 90 + (k % 2) * 50); g.strokeStyle = LEAFD; g.lineWidth = 8; g.stroke(); for (let q = 0; q < 3; q++) { ell(g, x + 6, y0 + q * 36, 14, 8, 0.6); g.fillStyle = LEAFL; g.fill(); } }
      // the name board, gold coins on it
      rr(g, C - 300, CV.spring - CV.rise - 210, 600, 110, 30); fs(g, WOODK, 9);
      rr(g, C - 284, CV.spring - CV.rise - 196, 568, 82, 24); g.strokeStyle = GOLD; g.lineWidth = 6; g.stroke();
      words(g, "Treasure Cave", C, CV.spring - CV.rise - 154, 480, 60, GOLDL);
      for (const x of [C - 330, C + 330]) coin(g, x, CV.spring - CV.rise - 154, 36, 5, 0.9);
      // lanterns either side of the mouth
      for (const x of [C - CV.hw - 160, C + CV.hw + 160]) { rr(g, x - 8, CV.spring - 60, 16, 70, 4); fs(g, "#5a4a48", 4); lantern(g, x, CV.spring, 110, 5); }
      cragEdges(g, 2000, 1300, 230, 7);
      // cut the arch out
      g.globalCompositeOperation = "destination-out";
      g.beginPath(); g.moveTo(C - CV.hw, 1301); g.lineTo(C - CV.hw, CV.spring); g.ellipse(C, CV.spring, CV.hw, CV.rise, 0, Math.PI, 0); g.lineTo(C + CV.hw, 1301); g.closePath(); g.fill();
      g.globalCompositeOperation = "source-over";
    }, 0.7);
  }
  // a ring of the cave's rock (1800 x 1100, at 1x): the cave wall all round the road (Jaime, round 2: it read as an
  // engineered tunnel; now a craggy natural cave). Each of the three variants has its own ragged opening (lumpy,
  // never the same twice), chunky rock masses with sunlit and shaded facets and dark cracks, glittering gold ore veins,
  // crystal clusters, boulders at its foot and stalactites of every length hanging from the roof; v 1 has a lantern
  // hung at the crown (drawn live, swinging)
  const RIB = { w: 1800, h: 1100, hw: 572, spring: 700, rise: 360 };
  const ROCKC = ["#8a5f45", "#7d553e", "#94684b", "#74503b", "#86603f"], ROCKL = "#b07e58", ROCKD = "#5e3e2e", ROCKO = "#3e271d";
  function ribHole(v) {   // the opening's outline: an arch pushed outwards by lumps (never in past the road's clearance)
    const ph = [0.3, 1.9, 3.7][v], pts = [];
    const bump = (a) => Math.max(0, Math.sin(a * 3 + ph) * 60 + Math.sin(a * 7.3 + ph * 2) * 45 + Math.sin(a * 13 + ph * 3) * 22 + 40);
    for (let k = 0; k <= 48; k++) {   // the roof, from the left spring round to the right
      const a = Math.PI + k / 48 * Math.PI, r = bump(a);
      pts.push([900 + Math.cos(a) * (RIB.hw + r * 0.8), RIB.spring + Math.sin(a) * (RIB.rise + r)]);
    }
    const side = (d) => { const out = []; for (let y = RIB.spring + 40; y <= RIB.h + 40; y += 50) { const b = Math.max(-70, Math.sin(y * 0.013 + ph * d) * 70 + Math.sin(y * 0.031 + ph) * 30); out.push([900 + d * (RIB.hw + b), y]); } return out; };
    return side(-1).reverse().concat(pts, side(1));
  }
  function boulder(g, x, base, w, h) {   // a cave boulder: a lumpy dark rock, a lit top, a crack
    const path = () => { g.beginPath(); g.moveTo(x - w / 2, base); g.bezierCurveTo(x - w / 2, base - h * 0.8, x - w * 0.25, base - h, x + w * 0.05, base - h); g.bezierCurveTo(x + w * 0.4, base - h, x + w / 2, base - h * 0.5, x + w / 2, base); g.closePath(); };
    path(); g.fillStyle = ROCKC[Math.floor(Math.abs(x * 0.37)) % ROCKC.length]; g.fill();
    g.save(); path(); g.clip(); ell(g, x - w * 0.12, base - h * 0.85, w * 0.32, h * 0.22); g.fillStyle = "rgba(255,214,160,.2)"; g.fill(); ell(g, x + w * 0.32, base - h * 0.2, w * 0.3, h * 0.6); g.fillStyle = "rgba(40,20,12,.25)"; g.fill(); g.restore();
    path(); g.strokeStyle = ROCKO; g.lineWidth = 6; g.stroke();
  }
  function caveRib(v) {
    return bake(RIB.w, RIB.h, (g) => {
      const C = 900, hole = ribHole(v);
      g.fillStyle = ROCKD; g.fillRect(0, 0, RIB.w, RIB.h);
      seed = 61 + v * 17;
      // the rock masses, far from the opening first: lumpy facetted chunks
      const near = (x, y) => { let m = 1e9; for (const [hx, hy] of hole) m = Math.min(m, Math.hypot(x - hx, y - hy)); return m; };
      const chunks = [];
      for (let k = 0; k < 70; k++) { const x = rnd() * RIB.w, y = rnd() * RIB.h, d = near(x, y); if (d < 30 && rnd() < 0.7) continue; chunks.push([x, y, d, 90 + rnd() * 140]); }
      chunks.sort((a, b) => b[2] - a[2]);
      for (const [x, y, , r] of chunks) {
        const n = 6 + ((rnd() * 3) | 0), P = [], rot = rnd() * 6;
        for (let q = 0; q < n; q++) { const a = rot + q / n * Math.PI * 2, rr2 = r * (0.7 + rnd() * 0.4); P.push([x + Math.cos(a) * rr2, y + Math.sin(a) * rr2 * 0.8]); }
        const path = () => { g.beginPath(); P.forEach(([px, py], q) => (q ? g.lineTo(px, py) : g.moveTo(px, py))); g.closePath(); };
        path(); g.fillStyle = ROCKC[(rnd() * ROCKC.length) | 0]; g.fill();
        g.save(); path(); g.clip();
        g.beginPath(); g.moveTo(x - r, y - r); g.lineTo(x + r * 0.5, y - r); g.lineTo(x - r * 0.1, y + r * 0.1); g.lineTo(x - r, y + r * 0.2); g.closePath(); g.fillStyle = "rgba(255,214,160,.16)"; g.fill();   // the lit facet
        g.beginPath(); g.moveTo(x + r, y + r); g.lineTo(x - r * 0.4, y + r); g.lineTo(x + r * 0.15, y + r * 0.05); g.lineTo(x + r, y - r * 0.2); g.closePath(); g.fillStyle = "rgba(40,20,12,.22)"; g.fill();   // the shaded one
        g.beginPath(); g.moveTo(x - r * 0.1, y + r * 0.1); g.lineTo(x + r * 0.15, y + r * 0.05); g.strokeStyle = "rgba(40,20,12,.3)"; g.lineWidth = 4; g.stroke();
        g.restore();
        path(); g.strokeStyle = ROCKO; g.lineWidth = 6; g.stroke();
      }
      // deep cracks
      for (let k = 0; k < 8; k++) { let x = rnd() * RIB.w, y = rnd() * RIB.h * 0.8; g.beginPath(); g.moveTo(x, y); for (let q = 0; q < 5; q++) { x += (rnd() - 0.5) * 60; y += 30 + rnd() * 40; g.lineTo(x, y); } g.strokeStyle = ROCKO; g.lineWidth = 5; g.stroke(); }
      // glittering ore veins: wandering gold seams with nuggets and white glints along them
      for (let k = 0; k < 6; k++) {
        let x = rnd() * RIB.w, y = rnd() * RIB.h * 0.9; const pts = [[x, y]];
        for (let q = 0; q < 7; q++) { x += 30 + rnd() * 50; y += (rnd() - 0.5) * 80; pts.push([x, y]); }
        g.beginPath(); pts.forEach(([px, py], q) => (q ? g.lineTo(px, py) : g.moveTo(px, py))); g.strokeStyle = "#5a3a1e"; g.lineWidth = 13; g.lineJoin = "round"; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 7; g.stroke();
        for (const [px, py] of pts) { if (rnd() < 0.5) continue; circ(g, px, py, 7 + rnd() * 6); fs(g, GOLDL, 3); if (rnd() < 0.5) { circ(g, px - 2, py - 3, 2.5); g.fillStyle = "#fff"; g.fill(); } }
      }
      // the opening's lip: a lighter rim of rock round it, ragged
      g.beginPath(); hole.forEach(([px, py], q) => (q ? g.lineTo(px, py) : g.moveTo(px, py))); g.strokeStyle = ROCKO; g.lineWidth = 64; g.lineJoin = "round"; g.stroke(); g.strokeStyle = "#9a6c4c"; g.lineWidth = 46; g.stroke();
      for (let q = 0; q < hole.length; q += 2) { const [px, py] = hole[q]; circ(g, px + (rnd() - 0.5) * 20, py + (rnd() - 0.5) * 20, 18 + rnd() * 18); g.fillStyle = q % 4 ? "#a87756" : "#8a5f45"; g.fill(); }
      // crystal clusters growing out of the rock round the opening (teal, rose, gold), each with a bright face and a glint
      const cluster = (x, y, s2, col, dk) => { for (const [dx, ht, wd, a] of [[-0.5, 0.8, 0.32, -0.35], [0, 1.2, 0.4, 0], [0.5, 0.9, 0.32, 0.4], [0.24, 0.6, 0.26, 0.15]]) { g.save(); g.translate(x + dx * s2, y); g.rotate(a); g.beginPath(); g.moveTo(-wd * s2, 0); g.lineTo(-wd * s2, -ht * s2 * 0.7); g.lineTo(0, -ht * s2); g.lineTo(wd * s2, -ht * s2 * 0.7); g.lineTo(wd * s2, 0); g.closePath(); fs(g, col, 4); g.beginPath(); g.moveTo(0, -ht * s2); g.lineTo(wd * s2, -ht * s2 * 0.7); g.lineTo(wd * s2, 0); g.lineTo(0, 0); g.closePath(); g.fillStyle = dk; g.fill(); g.beginPath(); g.moveTo(-wd * s2 * 0.5, -ht * s2 * 0.2); g.lineTo(-wd * s2 * 0.5, -ht * s2 * 0.6); g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 4; g.stroke(); g.restore(); } };
      const CC = [[TEAL, "#3fa69b"], [ROSE, "#e07a90"], [GOLDL, "#e8b23a"], ["#9fd8ff", "#6fb8e6"]];
      for (let k = 0; k < 3; k++) { const q = hole[(4 + k * 13 + v * 5) % hole.length]; const c = CC[(k + v) % 4]; cluster(q[0] + (q[0] < C ? -60 : 60), q[1] + 10, 54 + rnd() * 30, c[0], c[1]); }
      // boulders heaped at its foot either side
      for (const d of [-1, 1]) for (let k = 0; k < 4; k++) { const x = C + d * (RIB.hw + 90 + k * 110 + rnd() * 40), y = RIB.h - 30 - rnd() * 50, r = 70 + rnd() * 60; boulder(g, x, y + r * 0.5, r * 2, r * 1.3); }
      // cut the opening out
      g.globalCompositeOperation = "destination-out";
      g.beginPath(); hole.forEach(([px, py], q) => (q ? g.lineTo(px, py) : g.moveTo(px, py))); g.lineTo(900 + RIB.hw + 200, RIB.h + 50); g.lineTo(900 - RIB.hw - 200, RIB.h + 50); g.closePath();
      g.fill();
      if (v === 1) { g.beginPath(); g.ellipse(C, RIB.spring - RIB.rise + 100, 50, 80, 0, 0, Math.PI * 2); g.fill(); }   // (the lantern hangs in the opening: it's drawn live)
      g.globalCompositeOperation = "source-over";
      // the opening's sides again over the cut (so the ragged foot rocks stand in front), then stalactites from the roof
      for (let q = 3; q < hole.length - 3; q += 1) {
        const [px, py] = hole[q], a = q / hole.length; if (py > RIB.spring - 40) continue;
        if (v === 1 && Math.abs(px - C) < 90) continue;
        if (rnd() < 0.45) continue;
        const L = 50 + rnd() * (Math.abs(px - C) < 320 ? 200 : 110), w2 = 22 + rnd() * 34;
        g.beginPath(); g.moveTo(px - w2, py - 30); g.quadraticCurveTo(px - w2 * 0.4, py + L * 0.5, px + (rnd() - 0.5) * 10, py + L); g.quadraticCurveTo(px + w2 * 0.4, py + L * 0.5, px + w2, py - 30); g.closePath(); fs(g, a < 0.5 ? "#9a6c4c" : "#8a5f45", 6);
        g.beginPath(); g.moveTo(px - w2 * 0.5, py - 10); g.quadraticCurveTo(px - w2 * 0.25, py + L * 0.4, px, py + L * 0.85); g.strokeStyle = "rgba(255,214,160,.35)"; g.lineWidth = 5; g.stroke();
        if (rnd() < 0.3) { circ(g, px, py + L + 10, 6); g.fillStyle = "rgba(190,230,255,.85)"; g.fill(); }   // a drip
      }
    }, 0.6);
  }
  // A HEAP OF TREASURE in the cave (Jaime, round 2: they were "a plain yellow half circle with a few coins on it, way too
  // plain"): real heaps of doubloons, every coin drawn (rims, faces, a few standing on edge), a bumpy outline of coins,
  // stacks of coins at the foot, coins spilled on the floor, and its own crown, goblets, pearl strings, a chest or a gold
  // urn. Four shapes and sizes (HOARD): v 0 a tall cone with a crown, v 1 a wide double heap with goblets, v 2 a heap
  // spilling out of a big chest, v 3 a low spread round a gold urn with pearls. Sparkle Swap's own gems sit in them (live,
  // at HOARD[v].gems, js/tieins.js; my own cut gems if those couldn't be read).
  const HOARD = [
    { w: 700, h: 470, peaks: [[350, 60, 330]], gems: [[250, 300, 52, 0], [430, 230, 48, 3], [330, 380, 44, 5], [520, 360, 40, 1]] },
    { w: 900, h: 420, peaks: [[300, 120, 260], [610, 90, 300]], gems: [[200, 300, 50, 2], [430, 260, 46, 4], [640, 220, 54, 0], [760, 340, 42, 6], [320, 370, 40, 1]] },
    { w: 640, h: 440, peaks: [[210, 150, 180]], gems: [[150, 280, 50, 3], [470, 190, 46, 5], [250, 380, 42, 2], [560, 200, 40, 0]] },
    { w: 820, h: 380, peaks: [[250, 190, 230], [560, 170, 260]], gems: [[180, 310, 48, 4], [600, 280, 50, 1], [700, 340, 40, 3]] },
  ];
  function coinPile(g, H, sd) {   // the heap itself: mounds of coins drawn back to front, the outline bumpy with coins
    seed = sd;
    const top = (x) => { let m = H.h; for (const [px, py, r] of H.peaks) { const d = Math.abs(x - px) / r; if (d < 1) m = Math.min(m, py + (H.h - 18 - py) * Math.pow(d, 1.6)); } return m; };
    const base = H.h - 16;
    g.beginPath(); g.moveTo(20, base); for (let x = 20; x <= H.w - 20; x += 10) g.lineTo(x, Math.min(base, top(x) + 12)); g.lineTo(H.w - 20, base); g.closePath(); fs(g, GOLDD, 6);
    // (prop audit) fewer, bigger coins in two flat tones (a gold face over its darker edge), rows back to front
    for (let y = 34; y < base + 6; y += 24) {
      for (let x = 34 + (y % 48 ? 18 : 0); x < H.w - 34; x += 38 + rnd() * 10) {
        const yy = y + (rnd() - 0.5) * 8; if (yy < top(x) - 6) continue;
        const r = 21 + rnd() * 6, t = 0.4 + rnd() * 0.22;
        if (rnd() < 0.07) {   // a coin standing on its edge
          ell(g, x, yy - r * 0.6, r * 0.34, r, 0); g.fillStyle = GOLDD; g.fill(); g.strokeStyle = O; g.lineWidth = 3.5; g.stroke(); ell(g, x - r * 0.08, yy - r * 0.6, r * 0.18, r * 0.8); g.fillStyle = GOLDL; g.fill();
        } else { ell(g, x, yy + r * 0.2, r, r * t); g.fillStyle = GOLDD; g.fill(); g.strokeStyle = O; g.lineWidth = 3.5; g.stroke(); ell(g, x, yy, r, r * t); g.fillStyle = GOLDL; g.fill(); g.stroke(); }
      }
    }
    return { top, base };
  }
  function coinStack(g, x, base, n, r) { for (let k = 0; k < n; k++) coin(g, x + Math.sin(k * 1.7) * 2, base - k * r * 0.34, r, 3.5, 0.5); }
  function goblet(g, x, y, s, gemc) {   // a gold goblet, (x, y) its foot
    g.beginPath(); g.moveTo(x - s * 0.5, y - s * 1.6); g.lineTo(x + s * 0.5, y - s * 1.6); g.quadraticCurveTo(x + s * 0.5, y - s * 0.9, x + s * 0.08, y - s * 0.8); g.lineTo(x + s * 0.08, y - s * 0.25); g.lineTo(x + s * 0.36, y); g.lineTo(x - s * 0.36, y); g.lineTo(x - s * 0.08, y - s * 0.25); g.lineTo(x - s * 0.08, y - s * 0.8); g.quadraticCurveTo(x - s * 0.5, y - s * 0.9, x - s * 0.5, y - s * 1.6); g.closePath(); fs(g, GOLDL, 5);
    g.beginPath(); g.moveTo(x + s * 0.2, y - s * 1.55); g.quadraticCurveTo(x + s * 0.36, y - s * 1.0, x + s * 0.08, y - s * 0.85); g.strokeStyle = GOLDD; g.lineWidth = 5; g.stroke();
    ell(g, x, y - s * 1.6, s * 0.5, s * 0.12); fs(g, GOLDD, 4);
    gem(g, x - s * 0.1, y - s * 1.22, s * 0.16, gemc, 3);
  }
  function crown(g, x, y, s) {   // a crown, (x, y) the middle of its band
    g.beginPath(); g.moveTo(x - s, y + s * 0.3); g.lineTo(x - s * 1.05, y - s * 0.7); g.lineTo(x - s * 0.5, y - s * 0.2); g.lineTo(x, y - s * 0.95); g.lineTo(x + s * 0.5, y - s * 0.2); g.lineTo(x + s * 1.05, y - s * 0.7); g.lineTo(x + s, y + s * 0.3); g.closePath(); fs(g, GOLDL, 6);
    rr(g, x - s * 1.02, y - s * 0.02, s * 2.04, s * 0.36, s * 0.1); fs(g, GOLD, 5);
    for (const [dx, c] of [[-0.55, RED], [0, TEAL], [0.55, ROSE]]) gem(g, x + dx * s, y + s * 0.15, s * 0.13, c, 3);
    for (const dx of [-1.05, 0, 1.05]) { circ(g, x + dx * s, y - (dx ? 0.72 : 0.97) * s, s * 0.09); fs(g, CREAM, 3); }
  }
  function pearls(g, pts, r) { for (let k = 0; k < pts.length - 1; k++) { const [ax, ay] = pts[k], [bx, by] = pts[k + 1], n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / (r * 2))); for (let q = 0; q < n; q++) { const p = q / n; circ(g, lerp(ax, bx, p), lerp(ay, by, p) + Math.sin(p * Math.PI) * r * 2, r); fs(g, "#f4e6cf", 2.5); circ(g, lerp(ax, bx, p) - r * 0.3, lerp(ay, by, p) + Math.sin(p * Math.PI) * r * 2 - r * 0.3, r * 0.32); g.fillStyle = CREAM; g.fill(); } } }
  function hoard(v) {
    const H = HOARD[v];
    return bake(H.w, H.h, (g) => {
      shadow(g, H.w / 2, H.h - 10, H.w * 0.48, 14);
      if (v === 2) {   // the big chest, its lid thrown back, brimming with gold (the heap spills out of it to the left)
        g.beginPath(); g.moveTo(330, 230); g.bezierCurveTo(330, 60, 620, 60, 620, 230); g.closePath(); fs(g, WOODD, 7);
        for (const x of [390, 560]) { g.fillStyle = GOLD; g.fillRect(x - 12, 100, 24, 128); }
        g.beginPath(); g.moveTo(330, 230); g.bezierCurveTo(330, 60, 620, 60, 620, 230); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
        seed = 33; for (let y = 150; y < 250; y += 14) for (let x = 340 + (y % 28 ? 10 : 0); x < 615; x += 22) { const yy = y + (rnd() - 0.5) * 6; if (yy < 230 - Math.sin((x - 330) / 290 * Math.PI) * 80) continue; coin(g, x, yy, 14, 3, 0.5); }
        rr(g, 320, 230, 310, 190, 16); g.fillStyle = WOOD; g.fill(); g.save(); rr(g, 320, 230, 310, 190, 16); g.clip(); planks(g, 320, 230, 310, 190, 4, WOOD, HONEY, 5, 6); g.restore(); rr(g, 320, 230, 310, 190, 16); fs(g, null, 7);
        for (const x of [380, 570]) { g.fillStyle = GOLD; g.fillRect(x - 14, 230, 28, 190); g.strokeStyle = O; g.lineWidth = 4; g.strokeRect(x - 14, 230, 28, 190); }
        rr(g, 445, 260, 60, 70, 14); fs(g, GOLDL, 6); circ(g, 475, 288, 9); g.fillStyle = O; g.fill(); g.fillRect(471, 290, 8, 22);
        for (let k = 0; k < 6; k++) coin(g, 330 + k * 14, 236 + k * 26, 14, 3, 0.45);   // coins tumbling over the rim
      }
      if (v === 3) {   // a tall gold urn standing in the heap
        const x = 410; g.beginPath(); g.moveTo(x - 60, 60); g.lineTo(x + 60, 60); g.quadraticCurveTo(x + 40, 100, x + 90, 170); g.quadraticCurveTo(x + 120, 260, x + 50, 300); g.lineTo(x - 50, 300); g.quadraticCurveTo(x - 120, 260, x - 90, 170); g.quadraticCurveTo(x - 40, 100, x - 60, 60); g.closePath(); fs(g, GOLD, 7);
        g.beginPath(); g.moveTo(x - 40, 120); g.quadraticCurveTo(x - 90, 200, x - 50, 280); g.strokeStyle = GOLDL; g.lineWidth = 12; g.stroke();
        ell(g, x, 60, 64, 16); fs(g, GOLDD, 5); for (const d of [-1, 1]) { g.beginPath(); g.moveTo(x + d * 70, 110); g.quadraticCurveTo(x + d * 130, 120, x + d * 96, 190); g.strokeStyle = O; g.lineWidth = 18; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 10; g.stroke(); }
        g.beginPath(); g.moveTo(x - 80, 200); g.quadraticCurveTo(x, 220, x + 80, 200); g.strokeStyle = GOLDD; g.lineWidth = 6; g.stroke();
      }
      const P = coinPile(g, H, 71 + v * 13);
      // the treasure on the heap
      if (v === 0) { crown(g, 350, 92, 62); pearls(g, [[180, 250], [280, 200], [400, 270], [520, 230]], 9); goblet(g, 560, 330, 46, TEAL); }
      if (v === 1) { goblet(g, 300, 150, 54, RED); goblet(g, 650, 130, 48, TEAL); pearls(g, [[120, 300], [260, 250], [420, 300]], 9); crown(g, 470, 230, 40); }
      if (v === 2) { pearls(g, [[380, 190], [470, 220], [600, 180]], 9); pearls(g, [[120, 330], [250, 290]], 8); goblet(g, 260, 260, 44, ROSE); }
      if (v === 3) { pearls(g, [[330, 140], [400, 190], [490, 150]], 9); goblet(g, 650, 260, 46, RED); crown(g, 200, 250, 44); }
      // stacks of coins at the foot, and coins spilled on the floor
      seed = 5 + v;
      for (let k = 0; k < (v === 1 ? 4 : 3); k++) { const x = 60 + rnd() * (H.w - 120); coinStack(g, x, P.base + 4, 3 + ((rnd() * 4) | 0), 18); }
      for (let k = 0; k < 6; k++) coin(g, 34 + rnd() * (H.w - 68), P.base + 2 + rnd() * 6, 15 + rnd() * 4, 3.5, 0.4);
    }, 1);
  }
  // my own cut gem, for a heap if Sparkle Swap's couldn't be read
  const GEMC = [RED, GOLDL, "#4cc386", "#4f9bf0", "#a06ce0", "#ff86c0", "#ff9b40"];
  function gemPic(c) { return bake(80, 80, (g) => gem(g, 40, 42, 32, c, 4)); }
  // an open treasure chest (420 x 330): a gold-banded lid thrown back, heaped gold, a gem or two (twinkles live)
  function chest() {
    return bake(420, 330, (g) => {
      shadow(g, 210, 322, 200, 12);
      g.beginPath(); g.moveTo(60, 150); g.bezierCurveTo(60, 40, 360, 40, 360, 150); g.closePath(); fs(g, WOODD, 7);
      for (const x of [120, 300]) { g.fillStyle = GOLD; g.fillRect(x - 12, 60, 24, 90); }
      g.beginPath(); g.moveTo(60, 150); g.bezierCurveTo(60, 40, 360, 40, 360, 150); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      coinHeap(g, 210, 190, 300, 90, 5, 17); gem(g, 160, 150, 16, RED, 3.5); gem(g, 270, 140, 14, TEAL, 3.5);
      rr(g, 50, 170, 320, 150, 14); g.fillStyle = WOOD; g.fill();
      g.save(); rr(g, 50, 170, 320, 150, 14); g.clip(); planks(g, 50, 170, 320, 150, 3, WOOD, HONEY, 5, 6); g.restore();
      rr(g, 50, 170, 320, 150, 14); fs(g, null, 7);
      for (const x of [110, 310]) { g.fillStyle = GOLD; g.fillRect(x - 14, 170, 28, 150); g.strokeStyle = O; g.lineWidth = 4; g.strokeRect(x - 14, 170, 28, 150); }
      rr(g, 180, 200, 60, 70, 14); fs(g, GOLDL, 6); circ(g, 210, 228, 9); g.fillStyle = O; g.fill(); g.fillRect(206, 230, 8, 22);
    });
  }
  // (prop audit) a wall lamp: a planked wooden backboard standing against the cave wall, a curled wrought-iron bracket
  // out from it, the house brass lantern hanging from its hook (its glow live at WL.glass)
  const WL = { hook: [124, 66], glass: [124, 126] };
  function wallLamp() {
    return bake(160, 240, (g) => {
      const iron = (w) => { g.strokeStyle = O; g.lineWidth = w + 6; g.stroke(); g.strokeStyle = IRON[0]; g.lineWidth = w; g.stroke(); };
      shadow(g, 52, 236, 40, 4);
      const board = () => { g.beginPath(); g.moveTo(22, 238); g.lineTo(22, 62); g.quadraticCurveTo(22, 40, 50, 34); g.quadraticCurveTo(78, 40, 78, 62); g.lineTo(78, 238); g.closePath(); };
      board(); g.fillStyle = WOOD; g.fill();
      g.save(); board(); g.clip(); g.fillStyle = WOODL; g.fillRect(22, 30, 10, 210); g.fillStyle = WOODD; g.fillRect(50, 30, 30, 210);
      g.beginPath(); g.moveTo(50, 34); g.lineTo(50, 240); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); g.restore();
      board(); fs(g, null, 5);
      for (const y of [74, 200]) { circ(g, 36, y, 4); g.fillStyle = IRON[1]; g.fill(); circ(g, 64, y, 4); g.fill(); }
      rr(g, 38, 52, 24, 32, 6); fs(g, IRON[0], 4);
      // the bracket: a bar out to the hook, a scroll under it
      g.beginPath(); g.moveTo(56, 62); g.lineTo(WL.hook[0] + 8, 62); iron(6);
      g.beginPath(); g.moveTo(54, 112); g.bezierCurveTo(78, 108, 96, 86, 96, 70); g.bezierCurveTo(96, 60, 84, 62, 86, 72); iron(5);
      g.beginPath(); g.moveTo(WL.hook[0] + 8, 62); g.arc(WL.hook[0] + 8, 54, 8, Math.PI / 2, -Math.PI * 0.4, true); iron(4.5);
      g.beginPath(); g.moveTo(WL.hook[0], 62); g.lineTo(WL.hook[0], WL.hook[1] + 6); iron(3.5);
      brassLantern(g, WL.hook[0], WL.hook[1] + 2, 96, 4.5);
    });
  }

  // ---------- the great pirate ship ----------
  // THE STERN (1500 x 2000, at 1x, for 6000 world): the great ship seen from behind, a galleon's carved stern castle you
  // drive in through (Jaime, round 2: "make it read clearly as a ship from behind"). Its outline tucks in to the deck
  // like a real transom and swells out at the QUARTER GALLERIES (round bay windows on each corner under little gold
  // domes); two tiers of tall arched STERN GALLERY WINDOWS glowing warm (their glow live at ST.wins), a balcony with gold
  // balusters, the NAME BOARD with gold scrolls, gold rope mouldings, a carved gold crest of a shell and a coral heart on
  // the taffrail, three great STERN LANTERNS (glow live at ST.lamps), the arched door cut out for the road (ST.hw wide),
  // two RUDDERS hung either side of it on gold pintles (they run on down to the water in the hull band, ST.hull,
  // drawn live under the deck line), the flag staff (its flag live at ST.flag); the masts and sails rising behind
  const ST = { w: 1500, h: 2000, hw: 330, spring: 1560, rise: 230, lamps: [[200, 540], [1300, 540], [750, 400]],
    wins: [[330, 960], [750, 930], [1170, 960], [140, 1150], [1360, 1150]], flag: [750, 230], pens: [[330, 70], [1180, 120], [760, 26]],
    hullH: 230, rud: [300, 1200] };
  // a tall arched gallery window lit warm from inside: a dark frame, glowing panes behind gold glazing bars, a glint
  function sternWin(g, x, y, w, h, lw) {
    const path = () => { g.beginPath(); g.moveTo(x - w / 2, y + h); g.lineTo(x - w / 2, y + w / 2); g.arc(x, y + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w / 2, y + h); g.closePath(); };
    path(); fs(g, "#ffc94f", lw * 1.3);
    g.save(); path(); g.clip();
    ell(g, x, y + h * 0.62, w * 0.42, h * 0.42); g.fillStyle = "#fff2b4"; g.fill();
    g.strokeStyle = GOLDD; g.lineWidth = lw * 0.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h);
    for (let k = 1; k < 4; k++) { g.moveTo(x - w / 2, y + w * 0.4 + k * (h - w * 0.4) / 4); g.lineTo(x + w / 2, y + w * 0.4 + k * (h - w * 0.4) / 4); }
    g.stroke(); g.restore();
    path(); g.strokeStyle = O; g.lineWidth = lw * 1.3; g.stroke();
    ell(g, x - w * 0.22, y + w * 0.5, w * 0.08, w * 0.16, 0.4); g.fillStyle = "rgba(255,255,255,.75)"; g.fill();
  }
  function stern() {
    return bake(ST.w, ST.h, (g) => {
      const C = 750;
      // the masts and sails behind (the farther ones a little smaller)
      for (const [x, top, sw, bot] of [[330, 80, 230, 760], [1180, 130, 220, 780], [760, 36, 300, 640]]) {
        rr(g, x - 14, top, 28, 900 - top, 8); fs(g, WOODD, 6);
        for (let r = 0; r < 3; r++) {
          const y0 = top + 70 + r * (bot - top) / 3.2, hgt = (bot - top) / 3.6, w = sw * (1 - r * 0.05) + r * 26;
          g.beginPath(); g.moveTo(x - w, y0); g.lineTo(x + w, y0); g.quadraticCurveTo(x + w + 30, y0 + hgt * 0.5, x + w, y0 + hgt); g.lineTo(x - w, y0 + hgt); g.quadraticCurveTo(x - w + 30, y0 + hgt * 0.5, x - w, y0); g.closePath(); fs(g, r === 1 ? SAIL : "#fff8ea", 8);
          g.beginPath(); g.moveTo(x - w * 0.8, y0 + hgt * 0.55); g.quadraticCurveTo(x, y0 + hgt * 0.7, x + w * 0.8, y0 + hgt * 0.55); g.strokeStyle = SAILD; g.lineWidth = 7; g.stroke();
          for (let q = 1; q < 4; q++) { g.beginPath(); g.moveTo(x - w + q * w / 2, y0 + 8); g.quadraticCurveTo(x - w + q * w / 2 + 10, y0 + hgt * 0.5, x - w + q * w / 2, y0 + hgt - 6); g.strokeStyle = "rgba(200,170,120,.45)"; g.lineWidth = 4; g.stroke(); }
          g.fillStyle = GOLDL; g.fillRect(x - w + 6, y0 + hgt - 16, w * 2 - 12, 12);
          rr(g, x - w - 14, y0 - 10, w * 2 + 28, 18, 8); fs(g, WOODD, 5);
          if (r === 1 && x === 760) { g.beginPath(); g.moveTo(x, y0 + hgt * 0.32); g.bezierCurveTo(x - 50, y0 - 10, x - 90, y0 + hgt * 0.5, x, y0 + hgt * 0.85); g.bezierCurveTo(x + 90, y0 + hgt * 0.5, x + 50, y0 - 10, x, y0 + hgt * 0.32); g.closePath(); fs(g, CORAL, 6); }
        }
        circ(g, x, top - 4, 14); fs(g, GOLD, 5);
      }
      // the crow's nest on the main mast
      rr(g, 690, 300, 140, 60, 12); fs(g, WOOD, 6); g.beginPath(); g.moveTo(690, 316); g.lineTo(830, 316); g.strokeStyle = GOLD; g.lineWidth = 6; g.stroke();
      // rigging: the backstays from the stern's corners up to the mast tops, ratlines between
      g.strokeStyle = "rgba(122,78,50,.8)"; g.lineWidth = 4;
      for (const [x, y] of [[330, 80], [1180, 130], [760, 36]]) { g.beginPath(); g.moveTo(130, 800); g.lineTo(x, y + 40); g.moveTo(1370, 800); g.lineTo(x, y + 40); g.stroke(); }
      // the stern castle: a transom that swells out to the quarter galleries and tucks in to the deck
      // the hull: a wide round-bottomed bowl swelling out past the stern castle and tucking in to the deck line (its
      // sides seen curving away behind), honey planks, a navy painted counter with gold stars, a gunport each side
      const bowl = () => { g.beginPath(); g.moveTo(24, 1440); g.quadraticCurveTo(750, 1396, 1476, 1440); g.bezierCurveTo(1492, 1640, 1400, 1880, 1270, 2000); g.lineTo(230, 2000); g.bezierCurveTo(100, 1880, 8, 1640, 24, 1440); g.closePath(); };
      bowl(); g.save(); bowl(); g.clip();
      planks(g, 0, 1400, 1500, 600, 6, HONEY, WOOD, 9, 69);
      g.fillStyle = NAVY; g.fillRect(0, 1700, 1500, 300);
      planks(g, 0, 1700, 1500, 300, 4, NAVY, NAVYD, 8, 73);
      for (let x = 120; x < 1400; x += 136) { if (Math.abs(x - C) < ST.hw + 90 || Math.abs(Math.abs(x - C) - 450) < 60) continue; g.save(); g.translate(x, 1850); g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 10 : 24, a = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); fs(g, GOLDL, 4); g.restore(); }
      for (const d of [-1, 1]) { ell(g, C + d * 760, 1720, 160, 420); g.fillStyle = "rgba(122,78,50,.2)"; g.fill(); }   // the sides curving away
      g.restore(); bowl(); g.strokeStyle = O; g.lineWidth = 14; g.stroke();
      for (const d of [-1, 1]) {   // a gunport each side: a red lid propped up over a friendly brass cannon
        const x = C + d * 590, y = 1520;
        rr(g, x - 62, y, 124, 96, 12); fs(g, "#4f3a30", 7);
        g.beginPath(); g.moveTo(x - 66, y); g.lineTo(x + 66, y); g.lineTo(x + 52, y - 46); g.lineTo(x - 52, y - 46); g.closePath(); fs(g, RED, 6);
        rr(g, x - 70, y - 6, 140, 108, 14); g.strokeStyle = GOLD; g.lineWidth = 6; g.stroke();
        circ(g, x, y + 50, 34); fs(g, "#d9a441", 6); circ(g, x, y + 50, 24); fs(g, GOLDL, 4); circ(g, x, y + 50, 13); fs(g, "#3d2e2a", 4);
      }
      // the stern castle on it: a tall transom, a touch narrower at the top
      const body = () => { g.beginPath(); g.moveTo(170, 1450); g.lineTo(150, 830); g.quadraticCurveTo(750, 650, 1350, 830); g.lineTo(1330, 1450); g.closePath(); };
      body(); g.save(); g.clip();
      planks(g, 0, 700, 1500, 760, 12, HONEY, WOOD, 9, 71);
      g.fillStyle = "rgba(122,78,50,.16)"; g.fillRect(1150, 600, 400, 860);
      g.restore(); body(); g.strokeStyle = O; g.lineWidth = 14; g.stroke();
      // gold rope mouldings across (the gallery's sill, under the name board, the wale along the hull, the counter)
      const twist = (draw, w) => { draw(); g.strokeStyle = O; g.lineWidth = w + 12; g.stroke(); draw(); g.strokeStyle = GOLD; g.lineWidth = w; g.stroke(); draw(); g.setLineDash([10, 14]); g.strokeStyle = GOLDD; g.lineWidth = w * 0.5; g.stroke(); g.setLineDash([]); };
      for (const y of [1310]) twist(() => { g.beginPath(); g.moveTo(160, y); g.quadraticCurveTo(750, y - 50, 1340, y); }, 20);
      twist(() => { g.beginPath(); g.moveTo(26, 1440); g.quadraticCurveTo(750, 1396, 1474, 1440); }, 26);
      twist(() => { g.beginPath(); g.moveTo(52, 1700); g.quadraticCurveTo(750, 1680, 1448, 1700); }, 18);
      // the upper stern gallery: seven tall arched windows glowing warm, carved gold pilasters between them
      for (let k = 0; k < 7; k++) {
        const x = 245 + k * 168, y = 880 - Math.sin(k / 6 * Math.PI) * 44;
        sternWin(g, x, y, 112, 190, 6);
        if (k < 6) { const px2 = x + 84, py = y + 30 - Math.sin((k + 0.5) / 6 * Math.PI) * 0; rr(g, px2 - 15, py, 30, 186, 10); fs(g, GOLD, 5); circ(g, px2, py - 6, 16); fs(g, GOLDL, 5); scroll(g, px2, py + 196, 26, k % 2 ? 1 : -1, 4); }
      }
      // the balcony across under them: a dark walk rail on gold balusters
      rr(g, 140, 1080, 1220, 30, 12); fs(g, WOODK, 6);
      for (let x = 166; x < 1340; x += 46) { rr(g, x - 9, 1110, 18, 56, 8); fs(g, GOLDL, 4); }
      rr(g, 140, 1160, 1220, 18, 8); fs(g, WOODK, 5);
      // the name board, gold scrolls either side, a round lit window beyond each scroll
      rr(g, C - 300, 1196, 600, 96, 34); fs(g, NAVY, 9); rr(g, C - 284, 1210, 568, 68, 28); g.strokeStyle = GOLD; g.lineWidth = 5; g.stroke();
      words(g, "The Golden Doubloon", C, 1244, 470, 50, GOLDL);
      for (const d of [-1, 1]) { scroll(g, C + d * 318, 1236, 80, d, 9);
        circ(g, C + d * 480, 1240, 44); fs(g, "#ffc94f", 9); circ(g, C + d * 480, 1240, 26); g.fillStyle = "#fff2b4"; g.fill(); circ(g, C + d * 480, 1240, 44); g.strokeStyle = GOLD; g.lineWidth = 7; g.stroke(); }
      // lower windows either side of the door
      for (const x of [300, 1200]) sternWin(g, x, 1326, 110, 100, 6);
      // THE QUARTER GALLERIES: a round bay on each corner, two windows on it, a gold dome on top, a carved drop below
      for (const d of [-1, 1]) {
        const ex = d < 0 ? 156 : 1344, ox = d < 0 ? 16 : 1484, mx = (ex + ox) / 2;
        const bay = () => { g.beginPath(); g.moveTo(ex, 930); g.bezierCurveTo(ox, 960, ox, 1330, ex, 1400); g.closePath(); };
        bay(); g.fillStyle = HONEY; g.fill(); g.save(); bay(); g.clip(); planks(g, Math.min(ex, ox) - 10, 930, 110, 520, 7, HONEY, WOOD, 7, 77 + d); g.restore(); bay(); fs(g, null, 10);
        for (const y of [990, 1210]) { rr(g, mx - 22 + d * 4, y, 44, 150, 18); fs(g, "#ffc94f", 6); rr(g, mx - 12 + d * 4, y + 20, 24, 110, 10); g.fillStyle = "#fff2b4"; g.fill(); }
        for (const y of [1170, 1370]) { g.beginPath(); g.moveTo(ex, y - 10); g.quadraticCurveTo(ox - d * 6, y, ex, y + 14); g.strokeStyle = GOLD; g.lineWidth = 12; g.stroke(); }
        g.beginPath(); g.moveTo(ex + d * 30, 940); g.bezierCurveTo(ex + d * 10, 820, ox, 860, ox - d * 2, 950); g.closePath(); fs(g, GOLD, 8);
        g.beginPath(); g.moveTo(ex + d * 14, 905); g.quadraticCurveTo(mx, 860, ox, 940); g.strokeStyle = GOLDD; g.lineWidth = 5; g.stroke();
        circ(g, mx - d * 6, 846, 16); fs(g, GOLDL, 5);
      }
      // the door's carved gold frame
      g.beginPath(); g.moveTo(C - ST.hw - 60, 2000); g.lineTo(C - ST.hw - 60, ST.spring); g.ellipse(C, ST.spring, ST.hw + 60, ST.rise + 60, 0, Math.PI, 0); g.lineTo(C + ST.hw + 60, 2000); g.closePath(); fs(g, GOLD, 10);
      for (let k = 0; k <= 8; k++) { const a = Math.PI + k * Math.PI / 8; circ(g, C + Math.cos(a) * (ST.hw + 30), ST.spring + Math.sin(a) * (ST.rise + 30), 10); g.fillStyle = GOLDD; g.fill(); }
      for (let y = ST.spring + 40; y < 1990; y += 70) { circ(g, C - ST.hw - 30, y, 9); g.fillStyle = GOLDD; g.fill(); circ(g, C + ST.hw + 30, y, 9); g.fill(); }
      // the keystone: a gold heart
      { const hx = C, hy = ST.spring - ST.rise - 40, hs = 50; g.beginPath(); g.moveTo(hx, hy + hs * 0.6); g.bezierCurveTo(hx - hs * 1.3, hy - hs * 0.2, hx - hs * 0.6, hy - hs * 1.1, hx, hy - hs * 0.35); g.bezierCurveTo(hx + hs * 0.6, hy - hs * 1.1, hx + hs * 1.3, hy - hs * 0.2, hx, hy + hs * 0.6); g.closePath(); fs(g, CORAL, 7); }
      // THE RUDDERS: one hung either side of the door on its stern post: the blade's edge, a darker side face, gold
      // pintle straps wrapping round onto the hull, a gold cap (they run on down to the water under the deck line)
      for (const x of ST.rud) rudder(g, x, 1730, 2000, x < C ? -1 : 1);
      // the taffrail along the top: a gold rail on carved posts, the crest rising from its middle
      g.beginPath(); g.moveTo(120, 830); g.quadraticCurveTo(750, 650, 1380, 830); g.strokeStyle = O; g.lineWidth = 40; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 28; g.stroke();
      for (let k = 0; k < 13; k++) { const x = 140 + k * 101.7, y = 822 - Math.sin(k / 12 * Math.PI) * 92; rr(g, x - 10, y - 64, 20, 64, 8); fs(g, WOOD, 5); }
      g.beginPath(); g.moveTo(130, 760); g.quadraticCurveTo(750, 580, 1370, 760); g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 12; g.stroke();
      rr(g, ST.flag[0] - 10, ST.flag[1], 20, 420, 8); fs(g, WOODD, 6);
      { // the crest: a great carved gold scallop shell with curling scroll wings and a coral heart in it
        const fx = C, fy = 640;
        for (const d of [-1, 1]) { g.beginPath(); g.moveTo(fx + d * 60, fy + 50); g.bezierCurveTo(fx + d * 190, fy + 40, fx + d * 250, fy - 30, fx + d * 200, fy - 80); g.bezierCurveTo(fx + d * 170, fy - 30, fx + d * 120, fy + 6, fx + d * 50, fy + 10); g.closePath(); fs(g, GOLDD, 8); scroll(g, fx + d * 205, fy - 72, 40, d, 6); }
        g.beginPath(); g.moveTo(fx, fy + 110); for (let k = 0; k <= 8; k++) { const a = Math.PI * (1 + k / 8), rx = 130, ry = 150; g.quadraticCurveTo(fx + Math.cos(a - Math.PI / 16) * rx * 1.12, fy + 40 + Math.sin(a - Math.PI / 16) * ry * 1.12, fx + Math.cos(a) * rx, fy + 40 + Math.sin(a) * ry); } g.closePath(); fs(g, GOLD, 9);
        g.strokeStyle = GOLDD; g.lineWidth = 6; for (let k = 1; k < 8; k++) { const a = Math.PI * (1 + k / 8); g.beginPath(); g.moveTo(fx, fy + 100); g.lineTo(fx + Math.cos(a) * 114, fy + 40 + Math.sin(a) * 132); g.stroke(); }
        const hy = fy + 20, hs = 46; g.beginPath(); g.moveTo(fx, hy + hs * 0.6); g.bezierCurveTo(fx - hs * 1.3, hy - hs * 0.2, fx - hs * 0.6, hy - hs * 1.1, fx, hy - hs * 0.35); g.bezierCurveTo(fx + hs * 0.6, hy - hs * 1.1, fx + hs * 1.3, hy - hs * 0.2, fx, hy + hs * 0.6); g.closePath(); fs(g, CORAL, 7);
        ell(g, fx - hs * 0.42, hy - hs * 0.42, hs * 0.18, hs * 0.1, -0.6); g.fillStyle = "#fff"; g.fill();
      }
      // the three great stern lanterns: on gold posts at the taffrail's corners and over the crest (the glow is live)
      for (const [x, y] of ST.lamps) {
        const s = x === C ? 150 : 180, foot = x === C ? 580 : 800;
        rr(g, x - 14, y + s * 1.2, 28, foot - y - s * 1.2, 8); fs(g, GOLD, 6);
        rr(g, x - 30, foot - 16, 60, 26, 10); fs(g, GOLDD, 6);
        lantern(g, x, y - 20, s, 7);
      }
      // cut the door out
      g.globalCompositeOperation = "destination-out";
      g.beginPath(); g.moveTo(C - ST.hw, 2001); g.lineTo(C - ST.hw, ST.spring); g.ellipse(C, ST.spring, ST.hw, ST.rise, 0, Math.PI, 0); g.lineTo(C + ST.hw, 2001); g.closePath(); g.fill();
      g.globalCompositeOperation = "source-over";
    }, 0.75);
  }
  // a rudder hung on its stern post from y0 to y1: seen from behind, its thick trailing edge, a shaded side face, gold
  // pintle straps wrapping round it onto the hull
  function rudder(g, x, y0, y1, d, yo) {
    const A0 = 1730, A1 = 2000 + ST.hullH, wd = (y) => 30 + (y + (yo || 0) - A0) / (A1 - A0) * 150;   // the blade broadens downwards
    g.beginPath(); g.moveTo(x + d * 26, y0); g.lineTo(x + d * (26 + wd(y0)), y0); g.quadraticCurveTo(x + d * (40 + wd((y0 + y1) / 2) * 1.1), (y0 + y1) / 2, x + d * (26 + wd(y1)), y1); g.lineTo(x + d * 26, y1); g.closePath(); fs(g, WOODD, 8);
    g.save(); g.clip(); g.strokeStyle = "rgba(60,35,20,.35)"; g.lineWidth = 5; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(x + d * 26, y0 + k * 40 - 40); g.lineTo(x + d * 300, y0 + k * 40 + 60); g.stroke(); } g.restore();
    rr(g, x - 26, y0, 52, y1 - y0, 10); fs(g, WOOD, 8);   // the stock / trailing edge, facing you
    g.fillStyle = "rgba(255,255,255,.2)"; g.fillRect(x - 16, y0 + 8, 9, y1 - y0 - 10);
    for (let y = y0 + 40 - mod(y0 + (yo || 0), 90); y < y1 - 14; y += 90) { if (y < y0 + 10) continue; const w = wd(y); g.beginPath(); g.moveTo(x - d * 70, y); g.lineTo(x + d * (26 + w * 0.8), y); g.strokeStyle = O; g.lineWidth = 30; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 18; g.stroke(); circ(g, x + d * (14 + w * 0.6), y, 6); g.fillStyle = GOLDD; g.fill(); circ(g, x - d * 50, y, 6); g.fill(); }
    if (!yo) { rr(g, x - 40, y0 - 24, 80, 32, 12); fs(g, GOLDL, 6); }
  }
  // the hull under the deck line (1500 x 230, the same scale as the stern, drawn live just below it): the stern's
  // navy lower counter tucking in towards the water, a gold wale, the rudders running down into the water with foam
  // round them; cut away in the middle where the gangplank comes up
  function sternHull() {
    return bake(ST.w, ST.hullH, (g) => {
      const C = 750, H = ST.hullH;
      // (second pass) the sides drop nearly straight to the water so each side of the gangway is a full hull end
      const hull = () => { g.beginPath(); g.moveTo(232, 0); g.bezierCurveTo(226, H * 0.45, 236, H * 0.75, 262, H - 30); g.lineTo(1238, H - 30); g.bezierCurveTo(1264, H * 0.75, 1274, H * 0.45, 1268, 0); g.closePath(); };
      // (prop audit) the planked navy counter with a gold wale and a row of gold studs, its darker underside towards the
      // water, barnacles at the water line, a flat cream foam band with teal ripples round the hull and the rudders
      hull(); g.save(); hull(); g.clip(); planks(g, 0, 0, 1500, H, 3, NAVY, NAVYD, 8, 81);
      g.fillStyle = "#28466b"; g.fillRect(0, H - 90, 1500, 90);
      g.fillStyle = GOLD; g.fillRect(0, 34, 1500, 22); g.fillStyle = GOLDD; g.fillRect(0, 50, 1500, 6);
      g.beginPath(); g.moveTo(0, 34); g.lineTo(1500, 34); g.moveTo(0, 56); g.lineTo(1500, 56); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      for (let x = 260; x < 1260; x += 70) { circ(g, x, 90, 7); g.fillStyle = GOLDD; g.fill(); }
      g.restore(); hull(); g.strokeStyle = O; g.lineWidth = 12; g.stroke();
      for (const x of ST.rud) rudder(g, x, -2, H - 26, x < C ? -1 : 1, 2000);
      barnacles(g, [[262, H - 36, 12], [290, H - 34, 8], [1238, H - 36, 12], [1210, H - 34, 8]], 4);
      // the water line
      for (let x = 240; x <= 1260; x += 60) { ell(g, x, H - 26, 46, 16); g.fillStyle = CREAM; g.fill(); }
      g.beginPath(); for (let x = 240; x <= 1260; x += 60) { g.moveTo(x - 30, H - 10); g.quadraticCurveTo(x, H - 18, x + 30, H - 10); } g.strokeStyle = "#7fd3e0"; g.lineWidth = 6; g.stroke();
      for (const x of ST.rud) { const fx = x + (x < C ? -60 : 60); ell(g, fx, H - 22, 140, 22); fs(g, CREAM, 5); ell(g, fx + 10, H - 16, 90, 9); g.fillStyle = "#e8f4f2"; g.fill(); }
      const cut = () => { g.beginPath(); g.moveTo(C - ST.hw - 4, -1); g.lineTo(C + ST.hw + 4, -1); g.lineTo(C + ST.hw + 120, H + 1); g.lineTo(C - ST.hw - 120, H + 1); g.closePath(); };
      g.globalCompositeOperation = "destination-out"; cut(); g.fill(); g.globalCompositeOperation = "source-over";
      // (second pass) each side of the gangway finished as a hull end: a dark timber stem post along the cut, gold bands
      // and a gold cap, foam where it meets the water
      for (const d of [-1, 1]) {
        const ex = (y) => C + d * (ST.hw + 4 + 116 * (y + 1) / (H + 2));   // the cut edge at height y
        const post = () => { g.beginPath(); g.moveTo(ex(0), 0); g.lineTo(ex(0) + d * 40, 0); g.lineTo(ex(H - 30) + d * 40, H - 30); g.lineTo(ex(H - 30), H - 30); g.closePath(); };
        post(); fs(g, WOODK, 10);
        g.save(); post(); g.clip(); g.fillStyle = WOODD; g.fillRect(ex(0) + d * 28 - 8, 0, 16, H);
        for (const y of [62, 150]) { g.beginPath(); g.moveTo(ex(y) - d * 6, y); g.lineTo(ex(y) + d * 50, y); g.strokeStyle = GOLD; g.lineWidth = 16; g.stroke(); }
        g.restore(); post(); g.strokeStyle = O; g.lineWidth = 10; g.stroke();
        rr(g, Math.min(ex(0), ex(0) + d * 40) - 10, -2, 60, 30, 10); fs(g, GOLD, 7);
        ell(g, ex(H - 30) + d * 30, H - 22, 56, 16); fs(g, CREAM, 5);
      }
    }, 0.75);
  }
  // A MAST GATE (1600 x 1800, at 1x, for 6000 world): two masts either side of the deck with their yards across, the
  // shrouds (rope ladders) down to the bulwarks, a crow's nest, gold balls on top (the sails hang from the yards: baked
  // apart, billowing live; the flags fly live from MG.tops)
  const MG = { w: 1600, h: 1800, masts: [263, 1337], tops: [[263, 110], [1337, 110]], yards: [300, 560, 860], sails: { x: 170, y: 300, w: 1260, h: 860 } };
  function mastGate() {   // (prop audit) thick masts, the shrouds as real rope ladders (thick ropes, clear ratlines),
    // a crow's nest on each mast, iron bands, gold trucks on top
    return bake(MG.w, MG.h, (g) => {
      const ropeLine = (x1, y1, x2, y2, w) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.strokeStyle = O; g.lineWidth = w + 8; g.stroke(); g.strokeStyle = "#d9b070"; g.lineWidth = w; g.stroke(); };
      for (const x of MG.masts) {
        // the shrouds: four ropes from the bulwark up to the mast top, rungs (ratlines) across them
        const d = x < 800 ? -1 : 1, bx = x + d * 170, X = (k, y) => lerp(bx - d * k * 46, x + d * 30, (1780 - y) / 1540);
        for (let y = 1700; y > 330; y -= 84) ropeLine(X(0, y), y, X(3, y), y, 11);   // (second pass) house-weight ropes
        for (let k = 0; k < 4; k++) ropeLine(bx - d * k * 46, 1780, x + d * 30, 240, 16);
        rr(g, x - 60, 120, 120, 1680, 24); g.fillStyle = WOOD; g.fill();   // (second pass) a thicker mast
        g.save(); rr(g, x - 60, 120, 120, 1680, 24); g.clip(); g.fillStyle = WOODL; g.fillRect(x - 60, 100, 28, 1720); g.fillStyle = WOODD; g.fillRect(x + 14, 100, 50, 1720); for (let y = 420; y < 1800; y += 240) { g.fillStyle = IRON[0]; g.fillRect(x - 64, y, 128, 28); g.fillStyle = IRON[1] || "#4f4a52"; g.fillRect(x - 64, y + 20, 128, 8); } g.restore();
        rr(g, x - 60, 120, 120, 1680, 24); fs(g, null, 11);
        circ(g, x, 108, 26); fs(g, GOLD, 7); circ(g, x - 8, 100, 7); g.fillStyle = GOLDL; g.fill();
        rr(g, x - 84, 1730, 168, 70, 16); fs(g, WOODK, 9);
        // the crow's nest: a barrel-sided basket on a platform, a gold rim
        const nx = x, ny = 150;
        g.beginPath(); g.moveTo(nx - 110, ny); g.lineTo(nx + 110, ny); g.lineTo(nx + 90, ny + 96); g.lineTo(nx - 90, ny + 96); g.closePath(); g.fillStyle = WOOD; g.fill();
        g.save(); g.clip(); planks(g, nx - 120, ny, 240, 96, 3, WOOD, HONEY, 6, x); g.fillStyle = WOODD; g.fillRect(nx + 40, ny, 80, 100); g.restore();
        g.beginPath(); g.moveTo(nx - 110, ny); g.lineTo(nx + 110, ny); g.lineTo(nx + 90, ny + 96); g.lineTo(nx - 90, ny + 96); g.closePath(); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
        rr(g, nx - 122, ny - 16, 244, 24, 9); fs(g, GOLD, 7);
        rr(g, nx - 100, ny + 92, 200, 22, 8); fs(g, WOODD, 7);
        for (const dx of [-60, 60]) { g.beginPath(); g.moveTo(nx + dx * 0.6, ny + 114); g.lineTo(nx + dx * 0.15, ny + 170); g.strokeStyle = O; g.lineWidth = 20; g.stroke(); g.strokeStyle = WOODD; g.lineWidth = 12; g.stroke(); }
      }
      // the yards across (the sails hang under them)
      for (const y of MG.yards) { rr(g, 116, y - 25, 1368, 48, 22); fs(g, WOODD, 10); g.fillStyle = WOOD; g.fillRect(132, y - 16, 1336, 12); for (const x of [140, 1460]) { circ(g, x, y, 22); fs(g, GOLD, 7); } for (const x of MG.masts) { rr(g, x - 70, y - 30, 140, 58, 14); fs(g, IRON[0], 8); } }
      // (second pass) a plank sign nailed to each mast, two crossed cutlasses painted on it
      const sv = seed;
      for (const x of MG.masts) {
        const sx2 = x + (x < 800 ? -20 : 20), sy2 = 1250;
        g.save(); rr(g, sx2 - 100, sy2 - 50, 200, 100, 14); g.clip(); planks(g, sx2 - 100, sy2 - 50, 200, 100, 2, HONEY, WOOD, 6, x); g.restore();
        rr(g, sx2 - 100, sy2 - 50, 200, 100, 14); fs(g, null, 9);
        for (const d of [-1, 1]) {
          g.save(); g.translate(sx2, sy2); g.rotate(d * 0.72);
          g.beginPath(); g.moveTo(-9, -6); g.lineTo(-9, -58); g.quadraticCurveTo(0, -78, 10, -58); g.lineTo(9, -6); g.closePath(); fs(g, "#dcd6cc", 6);
          rr(g, -24, -8, 48, 12, 6); fs(g, GOLD, 5); rr(g, -6, 4, 12, 26, 5); fs(g, WOODD, 5); circ(g, 0, 33, 7); fs(g, GOLD, 4);
          g.restore();
        }
        for (const [nx, ny] of [[-84, -34], [84, -34], [-84, 34], [84, 34]]) { circ(g, sx2 + nx, sy2 + ny, 6); g.fillStyle = IRON[1]; g.fill(); }
      }
      seed = sv;
      // (second pass) a coil of rope hung on a peg on each mast
      for (const x of MG.masts) { const cy = 1480; rr(g, x - 10, cy - 70, 20, 22, 6); fs(g, IRON[0], 5);
        for (const [rx, ry, c] of [[56, 76, "#d9b070"], [38, 56, "#e7c48a"]]) { g.beginPath(); g.ellipse(x, cy, rx, ry, 0, 0, Math.PI * 2); g.strokeStyle = O; g.lineWidth = 24; g.stroke(); g.strokeStyle = c; g.lineWidth = 14; g.stroke(); }
        g.beginPath(); g.moveTo(x + 20, cy + 70); g.quadraticCurveTo(x + 30, cy + 120, x + 10, cy + 160); g.strokeStyle = O; g.lineWidth = 20; g.stroke(); g.strokeStyle = "#d9b070"; g.lineWidth = 11; g.stroke(); }
      // a lantern hung from each lowest yard end
      for (const x of [200, 1400]) { g.beginPath(); g.moveTo(x, 876); g.lineTo(x, 930); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); lantern(g, x, 920, 140, 6); }
    }, 0.72);
  }
  function sails() {   // three sails, one under each yard, cream with gold edging; the big one has the heart
    const S = MG.sails;
    return bake(S.w, S.h, (g) => {
      const yd = MG.yards.map((y) => y - S.y), bot = [MG.yards[1] - S.y - 40, MG.yards[2] - S.y - 40, S.h - 6];
      yd.forEach((y0, r) => {
        const w = [520, 560, 600][r], cx = S.w / 2, y1 = bot[r], hgt = y1 - y0;
        const path = () => { g.beginPath(); g.moveTo(cx - w, y0); g.lineTo(cx + w, y0); g.quadraticCurveTo(cx + w + 44, y0 + hgt * 0.55, cx + w - 10, y1); g.quadraticCurveTo(cx, y1 + 50, cx - w + 10, y1); g.quadraticCurveTo(cx - w - 44, y0 + hgt * 0.55, cx - w, y0); g.closePath(); };
        path(); g.fillStyle = SAIL; g.fill();
        g.save(); path(); g.clip();
        // the billow: a soft shade on the leeward side, a bright belly where the wind fills it
        ell(g, cx + w * 0.55, y0 + hgt * 0.6, w * 0.65, hgt * 0.8); g.fillStyle = "rgba(200,160,110,.2)"; g.fill();
        // the cloths: seams down the sail, stitched, bowing with the billow
        for (let k = 1; k < 8; k++) { const x = cx - w + k * w * 0.25; g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + (k - 4) * 12, y0 + hgt * 0.6, x, y1 + 30); g.strokeStyle = SAILD; g.lineWidth = 5; g.stroke(); g.setLineDash([6, 10]); g.strokeStyle = "rgba(170,130,85,.55)"; g.lineWidth = 2.5; g.stroke(); g.setLineDash([]); }
        // the reef band with its little reef points (ties) dangling
        const ry = y0 + hgt * 0.2; g.beginPath(); g.moveTo(cx - w, ry); g.quadraticCurveTo(cx, ry + 16, cx + w, ry); g.strokeStyle = SAILD; g.lineWidth = 12; g.stroke();
        g.strokeStyle = "#c9a06a"; g.lineWidth = 4; for (let k = 0; k < 15; k++) { const x = cx - w + 40 + k * (w * 2 - 80) / 14, yy = ry + 8 * (1 - ((x - cx) / w) ** 2) + 4; g.beginPath(); g.moveTo(x, yy - 6); g.quadraticCurveTo(x + 4, yy + 10, x - 2, yy + 22); g.stroke(); }
        // patches: squares of a warmer cloth, stitched on
        seed = 91 + r * 7;
        for (let k = 0; k < 2 + (r === 1 ? 1 : 0); k++) {
          const pw = 60 + rnd() * 50, ph = 50 + rnd() * 40, px0 = cx - w * 0.75 + rnd() * w * 1.3, py0 = y0 + hgt * (0.35 + rnd() * 0.4);
          if (r === 2 && Math.abs(px0 + pw / 2 - cx) < hgt * 0.5) continue;
          g.save(); g.translate(px0 + pw / 2, py0 + ph / 2); g.rotate((rnd() - 0.5) * 0.2);
          rr(g, -pw / 2, -ph / 2, pw, ph, 6); g.fillStyle = k % 2 ? "#f6e2bd" : "#fbe9d0"; g.fill(); g.strokeStyle = SAILD; g.lineWidth = 4; g.stroke();
          g.setLineDash([5, 7]); rr(g, -pw / 2 + 7, -ph / 2 + 7, pw - 14, ph - 14, 4); g.strokeStyle = "rgba(160,110,70,.7)"; g.lineWidth = 2.5; g.stroke(); g.setLineDash([]);
          g.restore();
        }
        g.fillStyle = GOLDL; g.fillRect(cx - w - 60, y1 - 26, w * 2 + 120, 40);
        g.setLineDash([8, 10]); g.beginPath(); g.moveTo(cx - w - 60, y1 - 14); g.lineTo(cx + w + 60, y1 - 14); g.strokeStyle = GOLDD; g.lineWidth = 4; g.stroke(); g.setLineDash([]);
        g.restore();
        path(); g.strokeStyle = O; g.lineWidth = 11; g.stroke(); path(); g.strokeStyle = "#e7c48a"; g.lineWidth = 4; g.stroke();
        for (const d of [-1, 1]) { circ(g, cx + d * (w - 6), y1 - 4, 10); fs(g, GOLD, 4); }
        if (r === 2) {   // the heart emblem on the big course sail, with the gold keys
          const hx = cx, hy = y0 + hgt * 0.46, hs = hgt * 0.32;
          g.beginPath(); g.moveTo(hx, hy + hs * 0.6); g.bezierCurveTo(hx - hs * 1.3, hy - hs * 0.2, hx - hs * 0.6, hy - hs * 1.1, hx, hy - hs * 0.35); g.bezierCurveTo(hx + hs * 0.6, hy - hs * 1.1, hx + hs * 1.3, hy - hs * 0.2, hx, hy + hs * 0.6); g.closePath(); fs(g, CORAL, 8);
          g.beginPath(); g.moveTo(hx, hy + hs * 0.38); g.bezierCurveTo(hx - hs * 0.95, hy - hs * 0.15, hx - hs * 0.45, hy - hs * 0.8, hx, hy - hs * 0.2); g.bezierCurveTo(hx + hs * 0.45, hy - hs * 0.8, hx + hs * 0.95, hy - hs * 0.15, hx, hy + hs * 0.38); g.closePath(); g.strokeStyle = "#ffd0c6"; g.lineWidth = 7; g.stroke();   // (prop audit) a stitched inner line, no shine
          for (const d of [-1, 1]) { A.star(g, hx + d * hs * 1.55, hy - hs * 0.1, hs * 0.26, hs * 0.11); fs(g, GOLDL, 5); }
        }
      });
    }, 0.75);
  }
  // a stretch of the ship's side seen from the deck (520 x 420, for 1400 world): the gold-capped rail, the planked
  // bulwark, a gunport with a friendly cannon (v 1) or a coil of rope and a lantern (v 0)
  function bulwark(v) {
    // the cap rail (dark timber with a gold edge, gold knobs on the stanchions), a navy strake with a gold rope-twist
    // moulding and gold stars, honey planks below with carved gold scrollwork; v 1 a gunport (its red lid propped up, a
    // brass cannon with gold rings), v 0 a pin rail hung with rope coils and a lifebuoy
    return bake(520, 230, (g) => {
      g.save(); rr(g, 0, 40, 520, 190, 6); g.clip(); planks(g, 0, 96, 520, 134, 3, HONEY, WOOD, 6, 5 + v);
      g.fillStyle = NAVY; g.fillRect(0, 40, 520, 58); g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(0, 44, 520, 10);
      g.fillStyle = "rgba(122,78,50,.14)"; g.fillRect(0, 200, 520, 30); g.restore();
      for (const y of [98, 40]) { g.beginPath(); g.moveTo(0, y); g.lineTo(520, y); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 7; g.stroke(); g.setLineDash([5, 9]); g.strokeStyle = GOLDD; g.lineWidth = 4; g.stroke(); g.setLineDash([]); }
      for (const x of [130, 390]) { g.save(); g.translate(x, 69); g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 6 : 14, a = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); fs(g, GOLDL, 3); g.restore(); }
      g.beginPath(); g.moveTo(0, 228); g.lineTo(520, 228); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      rr(g, -10, 18, 540, 30, 14); fs(g, WOODK, 7); rr(g, -10, 12, 540, 14, 7); fs(g, GOLD, 5);
      for (const x of [40, 480]) { rr(g, x - 13, 40, 26, 190, 6); fs(g, WOODK, 5); circ(g, x, 30, 13); fs(g, GOLDL, 4); ell(g, x - 4, 26, 4, 3); g.fillStyle = "#fff"; g.fill(); scroll(g, x + (x < 260 ? 34 : -34), 196, 34, x < 260 ? 1 : -1, 5); }
      if (v) {   // the gunport
        rr(g, 180, 104, 160, 104, 12); fs(g, "#4f3a30", 7);
        g.beginPath(); g.moveTo(176, 104); g.lineTo(344, 104); g.lineTo(326, 58); g.lineTo(194, 58); g.closePath(); fs(g, RED, 6); g.beginPath(); g.moveTo(196, 70); g.lineTo(324, 70); g.strokeStyle = GOLD; g.lineWidth = 5; g.stroke();
        rr(g, 170, 98, 180, 116, 14); g.strokeStyle = GOLD; g.lineWidth = 6; g.stroke();
        circ(g, 260, 158, 40); fs(g, "#d9a441", 6); circ(g, 260, 158, 30); fs(g, GOLDL, 4); circ(g, 260, 158, 17); fs(g, "#3d2e2a", 4);
        ell(g, 246, 142, 8, 5, -0.6); g.fillStyle = "rgba(255,255,255,.75)"; g.fill();
      } else {   // the pin rail with coils, a lifebuoy
        rr(g, 120, 116, 280, 20, 6); fs(g, WOODK, 4);
        for (let k = 0; k < 6; k++) { const x = 140 + k * 48; rr(g, x - 5, 96, 10, 44, 4); fs(g, WOODL, 3); }
        for (const x of [164, 356]) { g.beginPath(); g.ellipse(x, 168, 30, 40, 0, 0, Math.PI * 2); g.strokeStyle = O; g.lineWidth = 15; g.stroke(); g.strokeStyle = "#e7c48a"; g.lineWidth = 9; g.stroke(); g.beginPath(); g.ellipse(x, 168, 18, 28, 0, 0, Math.PI * 2); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = "#d8b070"; g.lineWidth = 7; g.stroke(); }
        circ(g, 260, 166, 46); fs(g, CREAM, 7); circ(g, 260, 166, 21); fs(g, HONEY, 6);
        g.save(); circ(g, 260, 166, 46); g.clip(); g.fillStyle = CORAL; for (const a of [0.3, 1.87, 3.44, 5.01]) { g.beginPath(); g.moveTo(260, 166); g.arc(260, 166, 50, a, a + 0.6); g.closePath(); g.fill(); } g.restore();
        circ(g, 260, 166, 46); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); circ(g, 260, 166, 21); g.stroke();
      }
    }, 1.5);
  }
  function gangRail() {   // (prop audit) a turned deck baluster with a brass ball cap, the rail rope wrapped twice
    // round its neck, thick swags each way, a knotted tassel hanging from the wrap
    return bake(300, 400, (g) => {
      const lw = 5;
      shadow(g, 150, 396, 50, 4);
      rope(g, 2, 176, 136, 168, 34, 13); rope(g, 164, 168, 298, 176, 34, 13);
      const bal = () => { g.beginPath(); g.moveTo(132, 376); g.lineTo(132, 352); g.bezierCurveTo(114, 330, 114, 286, 136, 262); g.bezierCurveTo(144, 238, 138, 206, 140, 150); g.lineTo(160, 150); g.bezierCurveTo(162, 206, 156, 238, 164, 262); g.bezierCurveTo(186, 286, 186, 330, 168, 352); g.lineTo(168, 376); g.closePath(); };
      bal(); g.fillStyle = WOOD; g.fill(); g.save(); bal(); g.clip(); g.fillStyle = WOODL; g.fillRect(110, 140, 30, 240); g.fillStyle = WOODD; g.fillRect(158, 140, 32, 240); g.restore(); bal(); fs(g, null, lw);
      for (const y of [262, 352]) { rr(g, 126, y - 6, 48, 12, 5); fs(g, WOODD, 4); }
      rr(g, 114, 374, 72, 24, 6); fs(g, WOODD, lw); g.fillStyle = WOOD; g.fillRect(118, 377, 50, 6);
      rr(g, 128, 136, 44, 18, 6); fs(g, BRASS[0], 4.5);
      circ(g, 150, 116, 20); fs(g, BRASS[0], lw); g.beginPath(); g.arc(150, 116, 20, -0.4, 1.4); g.lineTo(150, 116); g.closePath(); g.fillStyle = BRASS[1]; g.fill(); circ(g, 150, 116, 20); fs(g, null, lw); circ(g, 143, 109, 5); g.fillStyle = BRASS[2]; g.fill();
      for (const y of [166, 182]) { g.beginPath(); g.moveTo(132, y - 4); g.quadraticCurveTo(150, y + 6, 168, y - 4); g.strokeStyle = O; g.lineWidth = 15; g.stroke(); g.strokeStyle = "#e7c48a"; g.lineWidth = 8; g.stroke(); g.setLineDash([4, 7]); g.strokeStyle = "#b98a52"; g.lineWidth = 4; g.stroke(); g.setLineDash([]); }
      g.beginPath(); g.moveTo(160, 186); g.quadraticCurveTo(168, 206, 162, 226); g.strokeStyle = O; g.lineWidth = 13; g.stroke(); g.strokeStyle = "#e7c48a"; g.lineWidth = 7; g.stroke();
      circ(g, 162, 230, 10); fs(g, "#d9b070", 4.5);
      for (const d of [-5, 0, 5]) { g.beginPath(); g.moveTo(162 + d * 0.6, 238); g.lineTo(162 + d * 1.4, 256); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); g.strokeStyle = "#e7c48a"; g.lineWidth = 3.5; g.stroke(); }
    });
  }
  const HELM = { w: 400, h: 520, hub: [200, 180], r: 150 };
  function helmStand() {   // (prop audit) the helm's carved pedestal: a stepped plinth, a tapered column lit on its
    // upper left with a raised panel, gold bands, a gold compass-star inlay, an axle box behind the hub (the wheel turns live on top)
    return bake(HELM.w, HELM.h, (g) => {
      const lw = 7;
      shadow(g, 200, 512, 140, 8);
      rr(g, 80, 470, 240, 42, 10); fs(g, WOODD, lw); g.fillStyle = WOOD; g.fillRect(86, 474, 228, 9); rr(g, 80, 470, 240, 42, 10); fs(g, null, lw);
      rr(g, 106, 446, 188, 30, 9); fs(g, WOOD, lw); g.fillStyle = WOODL; g.fillRect(112, 450, 90, 7);
      const col = () => { g.beginPath(); g.moveTo(126, 448); g.lineTo(150, 208); g.lineTo(250, 208); g.lineTo(274, 448); g.closePath(); };
      col(); g.fillStyle = WOOD; g.fill();
      g.save(); col(); g.clip(); g.fillStyle = WOODL; g.fillRect(110, 200, 52, 260); g.fillStyle = WOODD; g.fillRect(226, 200, 60, 260); g.restore(); col(); fs(g, null, lw);
      g.beginPath(); g.moveTo(152, 430); g.lineTo(168, 262); g.lineTo(232, 262); g.lineTo(248, 430); g.closePath(); fs(g, WOODD, 5);   // the raised panel
      g.beginPath(); g.moveTo(160, 422); g.lineTo(174, 270); g.lineTo(200, 270); g.lineTo(200, 422); g.closePath(); g.fillStyle = WOOD; g.fill();
      for (const [y, w] of [[226, 112], [430, 150]]) { rr(g, 200 - w / 2, y, w, 18, 7); fs(g, GOLD, 5); g.fillStyle = GOLDD; g.fillRect(200 + w / 2 - 24, y + 4, 16, 10); }
      // the compass star inlaid on the column's belly
      g.save(); g.translate(200, 344);
      g.beginPath(); for (let k = 0; k < 8; k++) { const a = -Math.PI / 2 + k * Math.PI / 4, r = k % 2 ? 12 : 30; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); fs(g, GOLDL, 4.5);
      g.beginPath(); g.moveTo(0, -30); g.lineTo(6, -6); g.lineTo(0, 0); g.closePath(); g.moveTo(30, 0); g.lineTo(6, 6); g.lineTo(0, 0); g.closePath(); g.moveTo(0, 30); g.lineTo(-6, 6); g.lineTo(0, 0); g.closePath(); g.moveTo(-30, 0); g.lineTo(-6, -6); g.lineTo(0, 0); g.closePath(); g.fillStyle = GOLDD; g.fill();
      circ(g, 0, 0, 6); fs(g, RED, 3.5); g.restore();
      // the capital and the axle box behind the hub
      rr(g, 132, 192, 136, 24, 9); fs(g, WOODD, lw); g.fillStyle = WOOD; g.fillRect(138, 196, 124, 7);
      rr(g, 158, 138, 84, 62, 14); fs(g, WOOD, lw); g.fillStyle = WOODD; g.fillRect(214, 144, 22, 50); rr(g, 158, 138, 84, 62, 14); fs(g, null, lw);
    }, 1.3);
  }
  function wheel() {   // the ship's wheel: a rim, eight spokes with handles, a gold hub
    return bake(360, 360, (g) => {
      const c = 180;
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.save(); g.translate(c, c); g.rotate(a); rr(g, -10, -176, 20, 176, 8); fs(g, WOODL, 5); rr(g, -16, -176, 32, 40, 12); fs(g, WOOD, 5); g.restore(); }
      circ(g, c, c, 120); g.strokeStyle = O; g.lineWidth = 34; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 22; g.stroke();
      circ(g, c, c, 120); g.strokeStyle = GOLD; g.lineWidth = 5; g.stroke();
      circ(g, c, c, 40); fs(g, GOLDL, 7); circ(g, c, c, 14); fs(g, GOLDD, 4);
    });
  }
  const BELL = { w: 300, h: 520, hang: [150, 110] };
  function bellFrame() {   // (prop audit) the ship's bell frame: a stepped base, two posts with gold bands, knee
    // braces, a crossbeam with carved scroll ends, a gold shackle the bell hangs from, a coil of line on a cleat
    return bake(BELL.w, BELL.h, (g) => {
      const lw = 6;
      shadow(g, 150, 512, 132, 8);
      rr(g, 10, 470, 280, 42, 10); fs(g, WOODD, lw); g.fillStyle = WOOD; g.fillRect(16, 474, 268, 9); rr(g, 10, 470, 280, 42, 10); fs(g, null, lw);
      rr(g, 30, 452, 240, 24, 8); fs(g, WOOD, lw); g.fillStyle = WOODL; g.fillRect(36, 456, 120, 6);
      for (const x of [46, 254]) {
        rr(g, x - 17, 92, 34, 364, 8); g.fillStyle = WOOD; g.fill(); g.save(); rr(g, x - 17, 92, 34, 364, 8); g.clip(); g.fillStyle = WOODL; g.fillRect(x - 17, 90, 9, 370); g.fillStyle = WOODD; g.fillRect(x + 4, 90, 14, 370); g.restore(); rr(g, x - 17, 92, 34, 364, 8); fs(g, null, lw);
        for (const y of [130, 420]) { rr(g, x - 21, y, 42, 14, 5); fs(g, GOLD, 4); }
        const d = x < 150 ? 1 : -1; g.beginPath(); g.moveTo(x + d * 14, 200); g.lineTo(x + d * 74, 108); g.strokeStyle = O; g.lineWidth = 24; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 15; g.stroke();
      }
      // a brass cleat on the right post with a coil of spare line hung on it
      rr(g, 236, 300, 36, 12, 5); fs(g, BRASS[0], 4);
      for (let k = 0; k < 2; k++) { g.beginPath(); g.ellipse(254, 336 + k * 6, 20 - k * 4, 30 - k * 4, 0, 0, Math.PI * 2); g.strokeStyle = O; g.lineWidth = 13; g.stroke(); g.strokeStyle = k ? "#d9b070" : "#e7c48a"; g.lineWidth = 7; g.stroke(); }
      // the crossbeam with its carved scroll ends
      rr(g, 34, 72, 232, 38, 10); fs(g, WOODD, lw); g.fillStyle = WOOD; g.fillRect(40, 77, 220, 10); rr(g, 34, 72, 232, 38, 10); fs(g, null, lw);
      for (const d of [-1, 1]) { const ex = 150 + d * 116; circ(g, ex, 91, 20); fs(g, WOODD, lw); g.beginPath(); g.arc(ex, 91, 11, 0, Math.PI * 1.5); g.strokeStyle = WOODL; g.lineWidth = 6; g.stroke(); circ(g, ex, 91, 4); g.fillStyle = WOODK; g.fill(); }
      circ(g, 150, 64, 12); fs(g, GOLD, 5);
      rr(g, 128, 98, 44, 12, 4); fs(g, GOLD, 4);
      g.beginPath(); g.moveTo(140, 104); g.lineTo(140, 116); g.arc(150, 116, 10, Math.PI, 0, true); g.lineTo(160, 104); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 4; g.stroke();
    }, 1.3);
  }

  // THE BOW (1800 x 1400, at 1x, for 4900 world): the two carved knightheads either side of the road where it runs off
  // the bow, a gold heart figure on each, the jib sails rising from them to the bowsprit's ropes, a banner strung across
  const FIG = { w: 1800, h: 1400, posts: [300, 1500] };
  function bowGate() {
    return bake(FIG.w, FIG.h, (g) => {
      // the jib sails: one each side, from the post tops up to a high point over the road
      for (const d of [-1, 1]) {
        const px = d < 0 ? FIG.posts[0] : FIG.posts[1];
        g.beginPath(); g.moveTo(px + d * 20, 560); g.lineTo(900 + d * 120, 70); g.quadraticCurveTo(900 + d * 330, 330, px + d * 260, 600); g.closePath(); fs(g, d < 0 ? SAIL : "#fff8ea", 9);
        g.beginPath(); g.moveTo(px + d * 60, 560); g.quadraticCurveTo(900 + d * 230, 330, 900 + d * 130, 120); g.strokeStyle = SAILD; g.lineWidth = 7; g.stroke();
      }
      g.strokeStyle = O; g.lineWidth = 9; g.beginPath(); g.moveTo(FIG.posts[0], 520); g.lineTo(900, 40); g.lineTo(FIG.posts[1], 520); g.stroke();
      g.strokeStyle = "#e7c48a"; g.lineWidth = 5; g.stroke();
      circ(g, 900, 40, 22); fs(g, GOLD, 6);
      // the banner across, with its gold coins
      g.beginPath(); g.moveTo(FIG.posts[0] + 60, 420); g.quadraticCurveTo(900, 520, FIG.posts[1] - 60, 420); g.lineTo(FIG.posts[1] - 60, 500); g.quadraticCurveTo(900, 600, FIG.posts[0] + 60, 500); g.closePath(); fs(g, NAVY, 8);
      g.save(); g.translate(900, 510); words(g, "Ahoy! Jump!", 0, 0, 640, 64, GOLDL); g.restore();
      for (const x of [FIG.posts[0] + 60, FIG.posts[1] - 60]) coin(g, x, 460, 34, 5, 0.9);
      // THE FIGUREHEAD on the stem, up high between the forestays: a great carved gold scallop shell, its curling
      // scroll wings, a coral heart jewel in its heart, gold rope swags hanging from it
      { const fx = 900, fy = 300;
        for (const d of [-1, 1]) { g.beginPath(); g.moveTo(fx + d * 70, fy + 40); g.bezierCurveTo(fx + d * 200, fy + 10, fx + d * 260, fy - 80, fx + d * 200, fy - 120); g.bezierCurveTo(fx + d * 170, fy - 60, fx + d * 130, fy - 10, fx + d * 60, fy + 6); g.closePath(); fs(g, GOLDD, 8); scroll(g, fx + d * 205, fy - 110, 40, d, 6);
          g.beginPath(); g.moveTo(fx + d * 70, fy + 40); g.bezierCurveTo(fx + d * 170, fy + 30, fx + d * 230, fy - 20, fx + d * 220, fy - 70); g.strokeStyle = GOLDL; g.lineWidth = 7; g.stroke();
          rope(g, fx + d * 110, fy + 50, FIG.posts[d < 0 ? 0 : 1] + d * -10, 520, 70, 9); }
        g.beginPath(); g.moveTo(fx, fy + 110); for (let k = 0; k <= 8; k++) { const a = Math.PI * (1 + k / 8), rx = 150, ry = 170; g.quadraticCurveTo(fx + Math.cos(a - Math.PI / 16) * rx * 1.12, fy + 40 + Math.sin(a - Math.PI / 16) * ry * 1.12, fx + Math.cos(a) * rx, fy + 40 + Math.sin(a) * ry); } g.closePath(); fs(g, GOLD, 9);
        g.strokeStyle = GOLDD; g.lineWidth = 6; for (let k = 1; k < 8; k++) { const a = Math.PI * (1 + k / 8); g.beginPath(); g.moveTo(fx, fy + 100); g.lineTo(fx + Math.cos(a) * 132, fy + 40 + Math.sin(a) * 150); g.stroke(); }
        g.beginPath(); g.ellipse(fx - 50, fy - 40, 26, 54, -0.5, 0, Math.PI * 2); g.fillStyle = "rgba(255,255,255,.4)"; g.fill();
        rr(g, fx - 70, fy + 90, 140, 50, 22); fs(g, GOLDD, 7);
        const hy = fy + 10, hs = 54; g.beginPath(); g.moveTo(fx, hy + hs * 0.6); g.bezierCurveTo(fx - hs * 1.3, hy - hs * 0.2, fx - hs * 0.6, hy - hs * 1.1, fx, hy - hs * 0.35); g.bezierCurveTo(fx + hs * 0.6, hy - hs * 1.1, fx + hs * 1.3, hy - hs * 0.2, fx, hy + hs * 0.6); g.closePath(); fs(g, CORAL, 7);
        ell(g, fx - hs * 0.42, hy - hs * 0.42, hs * 0.18, hs * 0.1, -0.6); g.fillStyle = "#fff"; g.fill();
        for (const d of [-1, 1]) gem(g, fx + d * 46, fy + 115, 12, d < 0 ? TEAL : "#9fd8ff", 3); }
      // the knightheads: chunky carved posts, gold bands, a gold heart figure on top of each
      for (const x of FIG.posts) {
        shadow(g, x, 1390, 110, 12);
        rr(g, x - 70, 560, 140, 830, 30); g.fillStyle = WOOD; g.fill();
        g.save(); rr(g, x - 70, 560, 140, 830, 30); g.clip(); g.fillStyle = WOODD; g.fillRect(x + 20, 540, 60, 870); for (const y of [700, 1000, 1260]) { g.fillStyle = GOLD; g.fillRect(x - 80, y, 160, 30); } g.restore();
        rr(g, x - 70, 560, 140, 830, 30); fs(g, null, 9);
        scroll(g, x - 60, 640, 70, -1, 7); scroll(g, x + 60, 640, 70, 1, 7);
        const hy = 500, hs = 90;
        g.beginPath(); g.moveTo(x, hy + hs * 0.6); g.bezierCurveTo(x - hs * 1.3, hy - hs * 0.2, x - hs * 0.6, hy - hs * 1.1, x, hy - hs * 0.35); g.bezierCurveTo(x + hs * 0.6, hy - hs * 1.1, x + hs * 1.3, hy - hs * 0.2, x, hy + hs * 0.6); g.closePath(); fs(g, GOLDL, 9);
        ell(g, x - hs * 0.42, hy - hs * 0.42, hs * 0.16, hs * 0.09, -0.6); g.fillStyle = "#fff"; g.fill();
        lantern(g, x + (x < 900 ? -110 : 110), 760, 120, 5);
      }
    }, 0.7);
  }
  function stair() {   // (prop audit) a little wooden stair up into the rock: lit treads over darker risers, side
    // stringers, a rope handrail on posts, the house brass lantern on a post at its foot
    return bake(300, 520, (g) => {
      const lw = 5, cx = 180, n = 6;
      shadow(g, 170, 512, 136, 7);
      const W = (k) => 170 - k * 12, Y = (k) => 466 - k * 66;
      for (let k = n - 1; k >= 0; k--) {
        const w = W(k), y = Y(k);
        rr(g, cx - w / 2, y, w, 46, 4); fs(g, k % 2 ? WOOD : HONEY, lw); g.fillStyle = WOODD; g.fillRect(cx + w / 2 - 34, y + 4, 30, 38);
        g.beginPath(); g.moveTo(cx - w / 2 + 10, y + 24); g.lineTo(cx + w / 2 - 44, y + 24); g.strokeStyle = WOODD; g.lineWidth = 3.5; g.stroke();
        rr(g, cx - w / 2 - 4, y - 20, w + 8, 22, 5); fs(g, WOODL, lw);
        for (const d of [-1, 1]) { circ(g, cx + d * (w / 2 - 10), y - 9, 3.2); g.fillStyle = WOODD; g.fill(); }
      }
      // the side stringers
      for (const d of [-1, 1]) { g.beginPath(); g.moveTo(cx + d * (W(0) / 2 + 12), 512); g.lineTo(cx + d * (W(n - 1) / 2 + 12), Y(n - 1) - 14); g.strokeStyle = O; g.lineWidth = 26; g.stroke(); g.strokeStyle = d < 0 ? WOOD : WOODD; g.lineWidth = 16; g.stroke(); }
      // the rope handrail on its posts (right side)
      const rp = [0, 3, 5].map((k) => [cx + W(k) / 2 + 12, Y(k) - 20]);
      for (const [x, y] of rp) { rr(g, x - 7, y - 64, 14, 70, 5); fs(g, WOODD, 4); circ(g, x, y - 66, 9); fs(g, GOLD, 4); }
      for (let q = 0; q < rp.length - 1; q++) rope(g, rp[q][0], rp[q][1] - 52, rp[q + 1][0], rp[q + 1][1] - 52, 16, 7);
      // the lantern post at the foot
      rr(g, 52, 250, 20, 262, 6); fs(g, WOODD, lw); g.fillStyle = WOOD; g.fillRect(55, 254, 6, 254);
      rr(g, 44, 486, 36, 26, 6); fs(g, STONE, lw);
      g.beginPath(); g.moveTo(62, 258); g.quadraticCurveTo(58, 226, 36, 226); g.lineTo(36, 236); g.strokeStyle = O; g.lineWidth = 11; g.stroke(); g.strokeStyle = IRON[0]; g.lineWidth = 5; g.stroke();
      circ(g, 62, 246, 9); fs(g, GOLD, 4);
      brassLantern(g, 36, 236, 80, 4);
    }, 1.3);
  }

  // ---------- the far view: a bright sky, the far islands, the ring of sandstone sea cliffs, the reef ----------
  let sky = null, now = 0, TR = null, WW = {}, SPR = null, DPRn = 1, alt = 0;
  const SEA = ["#3cc8d8", "#47d0de"], SEAD = ["#2fb6cf", "#38bfd6"];
  function bakeSky(W, H, horizon, DPR) {
    const SC = window.SCENE.parts, w = Math.max(1000, Math.round(W * 1.3)), h = Math.round(H * 0.28);
    const grad = A.bake((W + 40) * DPR, (horizon + 40) * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, (horizon + 40) * DPR);
      gr.addColorStop(0, "#47aef0"); gr.addColorStop(0.5, "#8fd0f6"); gr.addColorStop(0.84, "#d6f1f7"); gr.addColorStop(1, "#fdf0d4");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, (horizon + 40) * DPR);
    }, 1);
    const layer = (top, fill, line, extra, lw) => A.bake(w * DPR, h * DPR, (c) => {
      c.scale(DPR, DPR); c.lineJoin = "round"; c.lineCap = "round";
      c.beginPath(); c.moveTo(0, h + 2); for (let x = 0; x <= w; x += 4) c.lineTo(x, top(x)); c.lineTo(w, h + 2); c.closePath(); c.fillStyle = fill; c.fill();
      if (extra) { c.save(); c.clip(); extra(c); c.restore(); }
      c.beginPath(); for (let x = -4; x <= w + 4; x += 4) c.lineTo(x, top(x)); c.strokeStyle = line; c.lineWidth = lw || 2; c.stroke();
    }, 1);
    const TAU = Math.PI * 2;
    // far: pale islands on the horizon, a little sea in front
    const farTop = (x) => h * 0.62 - Math.max(0, Math.sin(x / w * TAU * 3 + 0.6)) * h * 0.18 - Math.max(0, Math.sin(x / w * TAU * 7 + 2)) * h * 0.06;
    const far = layer(farTop, "#bfe2d8", "rgba(110,120,120,.45)", (c) => {
      seed = 5;
      for (let x = 20; x < w; x += 60 + rnd() * 90) { const y = farTop(x); if (y > h * 0.58) continue; c.beginPath(); c.moveTo(x, y + 2); c.quadraticCurveTo(x + 2, y - h * 0.06, x + h * 0.02, y - h * 0.08); c.strokeStyle = "#8fbfae"; c.lineWidth = 2; c.stroke(); c.beginPath(); c.ellipse(x + h * 0.02, y - h * 0.085, h * 0.03, h * 0.012, 0.3, 0, TAU); c.fillStyle = "#8fbfae"; c.fill(); }
      c.fillStyle = "#7fd3e0"; c.fillRect(0, h * 0.64, w, h);
    });
    // mid: the ring of sandstone sea cliffs round the lagoon, layered, green on top, little caves
    seed = 9;
    const bumps = []; for (let x = -60; x < w + 80; x += 90 + rnd() * 110) bumps.push([x, 70 + rnd() * 90, 0.3 + rnd() * 0.25]);
    const midTop = (x) => { let m = h * 0.8; for (const [hx, r, hh] of bumps) { const d = (x - hx) / r; if (Math.abs(d) < 1) m = Math.min(m, h * 0.8 - (1 - d * d * d * d) * h * hh); } return m; };
    // (each crag is colour-blocked: a sunlit left face, a shaded right face, short ledges with grass on them, cracks,
    // a scalloped green cap with a palm or two, sea caves at the foot: craggy, never striped)
    const crag = (hx, r, hh) => (x) => { const d = (x - hx) / r; return Math.abs(d) < 1 ? h * 0.8 - (1 - d * d * d * d) * h * hh : h * 2; };
    const mid = layer(midTop, "#f2c99a", "rgba(140,80,45,.6)", (c) => {
      seed = 13;
      bumps.forEach(([hx, r, hh], n) => {
        const top = crag(hx, r, hh);
        c.save(); c.beginPath(); c.moveTo(hx - r, h); for (let x = hx - r; x <= hx + r; x += 3) c.lineTo(x, Math.min(h, top(x))); c.lineTo(hx + r, h); c.closePath(); c.clip();
        c.fillStyle = n % 2 ? "#f4cd9e" : "#efc390"; c.fillRect(hx - r, 0, r * 2, h);
        c.fillStyle = "rgba(196,112,62,.34)"; c.beginPath(); c.moveTo(hx + r * 0.12, 0); c.lineTo(hx + r * 0.3, h * 0.55); c.lineTo(hx + r * 0.2, h); c.lineTo(hx + r * 1.1, h); c.lineTo(hx + r * 1.1, 0); c.closePath(); c.fill();
        c.fillStyle = "rgba(255,240,215,.4)"; c.beginPath(); c.moveTo(hx - r * 0.8, 0); c.lineTo(hx - r * 0.35, 0); c.lineTo(hx - r * 0.5, h * 0.6); c.lineTo(hx - r * 0.95, h); c.lineTo(hx - r, h); c.closePath(); c.fill();
        for (let k = 0; k < 3; k++) {   // short ledges: a light lip, its shadow under, a tuft of green
          const lx = hx - r * 0.7 + rnd() * r * 1.1, lw2 = r * (0.18 + rnd() * 0.22), ly = Math.max(top(lx + lw2 / 2) + h * 0.05, h * (0.45 + k * 0.1 + rnd() * 0.05));
          c.fillStyle = "rgba(150,85,45,.3)"; c.fillRect(lx, ly + 1.2, lw2, 1.6);
          c.fillStyle = "#fbe3bb"; c.fillRect(lx, ly - 0.6, lw2, 1.6);
          c.fillStyle = "#93c973"; for (let q = 0; q < 3; q++) { c.beginPath(); c.arc(lx + lw2 * (0.2 + q * 0.3), ly - 0.8, 1.6, Math.PI, 0); c.fill(); }
        }
        c.strokeStyle = "rgba(150,85,45,.38)"; c.lineWidth = 1;
        for (let k = 0; k < 3; k++) { const cx = hx - r * 0.6 + rnd() * r * 1.2, cy = Math.max(top(cx) + 4, h * 0.42); c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + 1.5, cy + h * 0.08); c.lineTo(cx - 0.5, cy + h * 0.16); c.stroke(); }
        c.restore();
      });
      // the green caps: scalloped, with a darker under-edge, a palm here and there
      c.beginPath(); for (let x = 0; x <= w; x += 5) { const y = midTop(x) + 2.2; c.moveTo(x + 3.4, y); c.arc(x, y, 3.4, 0, Math.PI * 2); } c.fillStyle = "#7fbf64"; c.fill();
      c.beginPath(); for (let x = 0; x <= w; x += 5) { const y = midTop(x) + 1; c.moveTo(x + 3, y); c.arc(x, y, 3, 0, Math.PI * 2); } c.fillStyle = "#a6d684"; c.fill();
      for (let x = 30; x < w; x += 70 + rnd() * 120) {
        const y = midTop(x); if (y > h * 0.6) continue;
        c.beginPath(); c.moveTo(x, y + 1); c.quadraticCurveTo(x + 2, y - h * 0.07, x + 4, y - h * 0.11); c.strokeStyle = "#a0703f"; c.lineWidth = 1.6; c.stroke();
        for (const a of [-2.6, -1.9, -1.2, -0.5]) { c.beginPath(); c.ellipse(x + 4 + Math.cos(a) * 5, y - h * 0.11 + Math.sin(a) * 2.4 + 2, 6, 1.7, a + 0.3, 0, Math.PI * 2); c.fillStyle = "#5fb85a"; c.fill(); }
      }
      seed = 19; for (let k = 0; k < 10; k++) { const x = rnd() * w, y = h * (0.7 + rnd() * 0.08); c.beginPath(); c.ellipse(x, y, 6, 9, 0, Math.PI, 0); c.fillStyle = "rgba(110,60,35,.55)"; c.fill(); }
    });
    // near: the reef, low rocks with surf breaking white along the waterline
    const nearTop = (x) => h * 0.9 + Math.sin(x / w * TAU * 6 + 1) * h * 0.02 + Math.sin(x / w * TAU * 15) * h * 0.008;
    const near = layer(nearTop, SEA[0], "rgba(255,255,255,.9)", (c) => {
      seed = 17;
      for (let x = 10; x < w; x += 40 + rnd() * 80) { const y = nearTop(x) + 2, r = h * (0.02 + rnd() * 0.025); c.beginPath(); c.ellipse(x, y, r * 1.6, r, 0, Math.PI, 0); c.fillStyle = "#e8b27a"; c.fill(); c.strokeStyle = "rgba(122,78,50,.6)"; c.lineWidth = 1.4; c.stroke(); c.beginPath(); c.ellipse(x, y + 1, r * 2.1, r * 0.4, 0, 0, TAU); c.fillStyle = "rgba(255,255,255,.8)"; c.fill(); }
    }, 2);
    const hh = Math.round(H * 0.1), haze = A.bake((W + 40) * DPR, hh * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, hh * DPR);
      gr.addColorStop(0, "rgba(230,250,252,0)"); gr.addColorStop(0.4, "rgba(230,250,252,.45)"); gr.addColorStop(1, "rgba(230,250,252,0)");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, hh * DPR);
    }, 1);
    const span = (f, k) => { let v = k > 0 ? -1e9 : 1e9; for (let x = 0; x <= w; x += 3) v = k > 0 ? Math.max(v, f(x)) : Math.min(v, f(x)); return v; };
    const crop = (c, y0, y1) => {
      y0 = Math.max(0, Math.floor(y0 - 3)); y1 = Math.min(h, Math.ceil(y1 + 3));
      const out = A.mk(c.width, (y1 - y0) * DPR); out.getContext("2d").drawImage(c, 0, -y0 * DPR); return { img: out, y: y0, h: y1 - y0 };
    };
    const layers = [crop(far, span(farTop, -1) - h * 0.1, h), crop(mid, span(midTop, -1), h), crop(near, span(nearTop, -1), h)];
    const sail = A.bake(40, 40, (c) => {   // a tiny far ship, for the horizon
      c.beginPath(); c.moveTo(20, 7); c.lineTo(32, 28); c.lineTo(20, 28); c.closePath(); c.fillStyle = CREAM; c.fill(); c.strokeStyle = O; c.lineWidth = 2; c.stroke();
      c.beginPath(); c.moveTo(18, 9); c.lineTo(8, 28); c.lineTo(18, 28); c.closePath(); c.fillStyle = "#fff4df"; c.fill(); c.stroke();
      c.fillStyle = NAVY; c.fillRect(19, 4, 8, 5);
      c.beginPath(); c.moveTo(4, 30); c.lineTo(36, 30); c.lineTo(31, 37); c.lineTo(9, 37); c.closePath(); c.fillStyle = WOOD; c.fill(); c.stroke();
    }, DPR * h * 0.14 / 40);
    sky = { key: W + "x" + H + "x" + DPR, grad, layers, w, h, haze, hh, sail, sailW: h * 0.14,
      sun: SC.sunArt(H * 0.4 * DPR / 200), clouds: [0, 1, 2, 3].map((k) => { const cw = W * [0.1, 0.14, 0.17, 0.23][k]; return { img: SC.cloudArt(k % 2, cw * DPR / 240), w: cw }; }) };
  }
  const px = (v, DPR) => Math.round(v * DPR) / DPR;
  let inCave = false, skyDark = 0;
  // how deep in the treasure cave a spot is (0 out in the daylight, 1 deep inside), by distance, smoothstepped: it eases
  // in over the first CAVE_IN road pieces and back out over the last CAVE_OUT before the exit (Jaime, round 3: the
  // darkness used to lift all at once, "like a black screen is lifted"), so the light changes gently
  const CAVE_IN = 40, CAVE_OUT = 72;   // top speed is about 55 pieces a second: ~0.7 s in, ~1.3 s out
  function caveDepth(z) {
    if (!TR || !TR.stretch || TR.stretch.cove == null) return 0;
    const i = ((z % TR.LEN) + TR.LEN) % TR.LEN / TR.SEG, din = i - TR.stretch.cave, dout = TR.stretch.cove - i;
    if (din <= 0 || dout <= 0) return 0;
    const p = clamp(Math.min(din / CAVE_IN, dout / CAVE_OUT), 0, 1);
    return p * p * (3 - 2 * p);
  }
  function drawSky(g, W, H, horizon, skyX, t, DPR) {
    now = performance.now() / 1000; DPRn = DPR;
    if (!sky || sky.key !== W + "x" + H + "x" + DPR) bakeSky(W, H, horizon, DPR);
    const R = window.__racer, me = R && R.player && R.player();
    if (me && TR) { const s = TR.at(me.z); alt += (s.alt - alt) * 0.05; skyDark += (caveDepth(me.z) - skyDark) * 0.25; if (skyDark < 0.002) skyDark = 0; inCave = skyDark > 0.995; }
    if (inCave) { g.fillStyle = "#4a3026"; g.fillRect(-20, -20, W + 40, H + 40); return; }   // deep in the cave: rock all round
    g.drawImage(sky.grad, 0, 0, sky.grad.width, (horizon + 20) * DPR, -20, -20, W + 40, horizon + 20);
    const sr = H * 0.2, sunX = mod(W * 0.72 - skyX * 0.05, W * 1.6) - W * 0.3;
    g.drawImage(sky.sun, px(sunX - sr, DPR), px(horizon * 0.22 - sr, DPR), sky.sun.width / DPR, sky.sun.height / DPR);
    for (let i = 0; i < 6; i++) {
      const farC = i < 3, cl = sky.clouds[farC ? i % 2 : 2 + (i % 2)], cw = cl.w, sp = farC ? 0.05 : 0.12;
      const x = mod(i * W * 0.47 + 40 - skyX * sp + t * (farC ? 4 : 8), W + cw * 2) - cw;
      const y = horizon * (farC ? 0.12 + (i % 3) * 0.11 : 0.03 + (i % 2) * 0.18);
      g.globalAlpha = farC ? 0.9 : 1; g.drawImage(cl.img, px(x, DPR), px(y, DPR), cl.img.width / DPR, cl.img.height / DPR);
    }
    g.globalAlpha = 1;
    window.SCENE.kit.birds(g, W, H, horizon, t, skyX, 3);   // far-off gulls as specks
    parrots(g, W, H, horizon, t, skyX);
    // the far view sinks a little as you climb to the cliff top
    const sink = alt * sky.h * 0.5, hy = horizon - sky.h + 2;
    [0.06, 0.16, 0.3].forEach((sp, li) => {
      const L = sky.layers[li], off = px(mod(-skyX * sp, sky.w), DPR), dy = sink * (0.4 + li * 0.4);
      for (let k = -1; k <= 1; k++) { const ox = off + k * sky.w; if (ox > W || ox + sky.w < 0) continue; g.drawImage(L.img, ox, hy + L.y + dy, sky.w, L.h); }
      if (li === 0) for (let i = 0; i < 4; i++) {   // little ships sailing along the far horizon
        const sw = sky.sailW * (i % 2 ? 0.7 : 1), x = mod(i * W * 0.41 - skyX * 0.06 + now * (5 + i * 2) * (i % 2 ? -1 : 1), W + sw * 4) - sw * 2;
        g.drawImage(sky.sail, px(x, DPR), px(hy + sky.h * 0.66 - sw * 0.92 + dy + Math.sin(now * 1.4 + i) * 1.2, DPR), sw, sw);
      }
    });
    g.fillStyle = SEA[0]; g.fillRect(-20, horizon + sink * 1.2 - 1, W + 40, H - horizon + 20);
    if (skyDark > 0) { g.globalAlpha = skyDark; g.fillStyle = "#4a3026"; g.fillRect(-20, -20, W + 40, H + 40); g.globalAlpha = 1; }   // the cave's dark easing in and out
  }
  // two tiny parrots as specks, flapping across now and then (red and green)
  function parrots(g, W, H, horizon, t, skyX) {
    for (let k = 0; k < 2; k++) {
      const q = mod(t * 0.045 + k * 0.5, 1); if (q > 0.45) continue;
      const x = mod(-W * 0.1 + q / 0.45 * W * 1.2 - skyX * 0.08 + k * W * 0.3, W * 1.4) - W * 0.2, y = horizon * (0.3 + k * 0.12) + Math.sin(t * 2 + k) * H * 0.01, s = H * 0.011, fl = Math.sin(t * 16 + k) * s;
      g.fillStyle = k ? "#4fbf5a" : "#f0574a"; g.beginPath(); g.ellipse(x, y, s * 0.9, s * 0.45, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = g.fillStyle; g.lineWidth = Math.max(1, s * 0.4); g.lineCap = "round"; g.beginPath(); g.moveTo(x - s * 0.2, y); g.lineTo(x - s * 0.6, y - fl); g.moveTo(x + s * 0.2, y); g.lineTo(x + s * 0.5, y - fl * 0.9); g.stroke();
      g.fillStyle = "#ffd45e"; g.fillRect(x + s * 0.8, y - s * 0.15, s * 0.35, s * 0.25);
    }
  }
  function drawHaze(g, W, H, horizon) { if (sky && !inCave) { g.globalAlpha = 1 - skyDark; g.drawImage(sky.haze, -20, horizon - H * 0.035, W + 40, sky.hh); g.globalAlpha = 1; } }
  const KIT = () => window.SCENE.kit;

  // ---------- the road ----------
  const PAVE = ["#efd3a4", "#e9c995"], GRASS = ["#9fd473", "#94cb68"], SAND = ["#f7dca0", "#f1d28e"], CAVEF = ["#6e4a38", "#664433"],
    ROAD = ["#d9d1c4", "#d0c7b9"], CROAD = ["#a58a74", "#9c8069"], KERB = ["#e9574a", "#fffaf3"], PAINT = "#fffaf3",
    PLANK = ["#dcaa70", "#d19e64"], DECK = ["#e2b47c", "#d8a970"], BEAM = "#a9784e", ROCKB = ["#e8b27a", "#e2a86e"],
    MIST = ["#bfe6ee", "#b5e1ea"];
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
  // a twinkle that blinks on the water now and then
  function sparkle(g, s, x1, y1, w1, side, d, W) {
    const i = s.i; if (i % 5) return;
    const q = Math.sin(now * 3.1 + i * 1.7); if (q < 0.55 || w1 < 4) return;
    const x = x1 + side * w1 * (d + ((i * 37) % 23) / 6), r = w1 * 0.07 * (q - 0.55) / 0.45 + 1;
    if (x < -r || x > W + r) return;
    g.drawImage(TWK, x - r, y1 - r * 1.2, r * 2, r * 2);
  }
  // the sea one side: a plank dock (or sand) up to the water's edge, then rolling water with foam lapping and sparkles
  function water(g, s, x1, y1, w1, x2, y2, w2, side, sea, W, dock) {
    const i = s.i, far = side < 0 ? (x1 + 20) / Math.max(1, w1) + 2 : (W - x1 + 20) / Math.max(1, w1) + 2, wave = Math.floor(i / 4 + now * 2.2) % 2;
    if (dock) {   // the dock's planks to the water's edge, a beam along it
      band(g, x1, y1, w1, x2, y2, w2, side, 1.18, sea, PLANK[i % 2]);
      if (i % 2 === 0) band(g, x1, y1, w1, x2, y2, w2, side, 1.18, sea, "rgba(150,95,55,.18)");
      band(g, x1, y1, w1, x2, y2, w2, side, sea - 0.08, sea, BEAM);
    } else band(g, x1, y1, w1, x2, y2, w2, side, 1.18, sea + 0.05, SAND[Math.floor(i / 6) % 2]);
    if (sea < far) {
      band(g, x1, y1, w1, x2, y2, w2, side, sea, Math.max(sea + 0.1, far + 4), SEA[wave]);
      if (i % 7 === 0) band(g, x1, y1, w1, x2, y2, w2, side, sea + 1.2 + (i % 3) * 0.9, sea + 1.5 + (i % 3) * 0.9, "rgba(255,255,255,.4)");
      if (!dock) { const lap = 0.1 + 0.08 * Math.sin(i * 0.35 + now * 2.6); band(g, x1, y1, w1, x2, y2, w2, side, sea - lap * 0.6, sea + lap, CREAM); }
      else band(g, x1, y1, w1, x2, y2, w2, side, sea, sea + 0.12 + 0.05 * Math.sin(i * 0.5 + now * 3), "rgba(255,255,255,.75)");
      sparkle(g, s, x1, y1, w1, side, sea + 0.8, W);
    }
  }
  // ---------- the ground's texture, fixed to its road piece: cobbles, tufts and flowers, sand ripples and shells ----------
  const hsh = (i, k) => mod(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453, 1);
  function flat(g, x1, y1, w1, x2, y2, w2, u, pc, r, sq) {
    const w = lerp(w1, w2, pc), rx = r * w, ry = Math.min(rx * (sq || 0.6), r * (y1 - y2) / 0.154), x = lerp(x1, x2, pc) + u * w, y = lerp(y1, y2, pc);
    g.moveTo(x + rx, y); g.ellipse(x, y, rx, Math.max(0.4, ry), 0, 0, Math.PI * 2);
  }
  function groundBits(g, s, x1, y1, w1, x2, y2, w2, W, z) {
    const dy = y1 - y2, i = s.i; if (dy < 0.35 || w1 < 6) return;
    const dry = (u) => !(u > 0 ? (s.drop ? u > 1.6 : u > s.seaR - 0.1) : -u > s.seaL - 0.1);
    const pick = (n, k0, lo, span, rr0, rr1, chance) => { const out = []; for (let k = 0; k < n; k++) { if (hsh(i, k0 + k) > chance) continue; const sd = hsh(i, k0 + k + 40) < 0.5 ? -1 : 1, u = sd * (lo + Math.pow(hsh(i, k0 + k + 80), 1.4) * span); if (dry(u)) out.push([u, hsh(i, k0 + k + 120), rr0 + hsh(i, k0 + k + 160) * (rr1 - rr0)]); } return out; };
    const blob = (L, du, dpc, kr, col) => { if (!L.length) return; g.beginPath(); for (const [u, pc, r] of L) flat(g, x1, y1, w1, x2, y2, w2, u + du * r, pc + dpc, r * kr); g.fillStyle = col; g.fill(); };
    if (z === "cliff") {   // grass: two-tone clover patches, sandy bare patches, flowers, tufts
      const P = pick(3, 0, 1.3, 4.5, 0.16, 0.42, 0.5); blob(P, 0, 0, 1, "#8cc95f"); blob(P, -0.15, 0.1, 0.6, "#b7e48a");
      blob(pick(1, 10, 1.6, 3, 0.2, 0.34, 0.25), 0, 0, 1, "#e8d29a");
      if (w1 > 50) { const F = pick(4, 20, 1.3, 4, 0.03, 0.05, 0.7); blob(F.filter((_, k) => k % 2), 0, 0, 1, ROSE); blob(F.filter((_, k) => !(k % 2)), 0, 0, 1, YEL); }
    } else if (z === "beach") {   // sand: ripples (short curved lines, lighter above a soft shadow), shells, seaweed
      if (w1 > 14) { g.beginPath(); for (let k = 0; k < 4; k++) { const sd = (k + i) % 2 ? 1 : -1, u = sd * (1.3 + hsh(i, k + 30) * 4), pc = hsh(i, k + 31); if (!dry(u)) continue; const w = lerp(w1, w2, pc), x = lerp(x1, x2, pc) + u * w, y = lerp(y1, y2, pc), L = w * 0.14; g.moveTo(x - L, y); g.quadraticCurveTo(x, y - Math.max(0.6, dy * 0.5), x + L, y); } g.strokeStyle = "rgba(196,140,80,.35)"; g.lineWidth = Math.max(0.8, w1 * 0.008); g.stroke(); }
      blob(pick(2, 50, 1.4, 4, 0.12, 0.3, 0.45), 0, 0, 1, "#fbe7b8");
      if (w1 > 40) { const S2 = pick(3, 60, 1.25, 3.5, 0.025, 0.04, 0.6); blob(S2, 0, 0, 1, CREAM); blob(S2, 0.4, 0.1, 0.5, CORAL); blob(pick(1, 70, 1.3, 3, 0.05, 0.08, 0.35), 0, 0, 1, "#7fbf64"); }
    } else if (z !== "cave" && z !== "stack") {   // the quay and the town: cobbles in two stones, a lighter top on each
      const C = pick(4, 80, 1.24, 3.8, 0.07, 0.15, 0.6);
      blob(C, 0, -0.08, 1.1, "rgba(150,100,60,.22)"); blob(C, 0, 0, 1, "#f3dcb0"); blob(C, -0.2, 0.14, 0.55, "#fbecc9");
    }
  }
  // THE SANDY COBBLES (Jaime's round 2 wish: "feels so special and intentional"; round 3: sandy, no moss, for the
  // pirate world): the pirate town's street paved in warm sand-coloured setts, two rows to a road piece, staggered,
  // each its own shade (a few lighter and darker ones) with a sunlit top, pale sand in the joints; stone kerbs
  const COB = ["#e2bf88", "#d6ae74", "#ebcd9c", "#c99c64", "#dcb77e", "#f0d8ad", "#c4955c"], COBJ = "#f4e3bf";
  const quadP = (g, x1, y1, w1, x2, y2, w2, ua, ub, pa, pb) => { const xa = lerp(x1, x2, pa), xb = lerp(x1, x2, pb), wa = lerp(w1, w2, pa), wb = lerp(w1, w2, pb), ya = lerp(y1, y2, pa), yb = lerp(y1, y2, pb); g.moveTo(xa + ua * wa, ya); g.lineTo(xa + ub * wa, ya); g.lineTo(xb + ub * wb, yb); g.lineTo(xb + ua * wb, yb); g.closePath(); };
  function cobbles(g, s, x1, y1, w1, x2, y2, w2) {
    const dy = y1 - y2, i = s.i;
    if (dy < 1.2 || w1 < 24) {   // far off: the setts' average colour, a sandy joint now and then
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, COB[i % 2 ? 1 : 4]);
      if (i % 2 === 0) poly(g, x1 - w1, y1, x1 + w1, y1, x1 + w1, y1 - Math.max(0.5, dy * 0.25), x1 - w1, y1 - Math.max(0.5, dy * 0.25), COBJ);
      return;
    }
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, COBJ);
    const n = w1 > 160 ? 7 : 5, gap = Math.max(0.006, 0.7 / w1), gp = Math.min(0.06, 0.55 / dy);
    for (let r = 0; r < 2; r++) {
      const pa = r * 0.5 + gp, pb = r * 0.5 + 0.5 - gp, off = ((i * 2 + r) % 2) * 0.5;
      for (let k = -1; k < n; k++) {
        const ua = Math.max(-1, -1 + (k + off) * 2 / n) + gap, ub = Math.min(1, -1 + (k + off + 1) * 2 / n) - gap; if (ub <= ua + gap) continue;
        const hv = hsh(i * 2 + r, k + 7);
        g.beginPath(); quadP(g, x1, y1, w1, x2, y2, w2, ua, ub, pa, pb); g.fillStyle = COB[(hv * COB.length) | 0]; g.fill();
        if (dy > 3) { g.beginPath(); quadP(g, x1, y1, w1, x2, y2, w2, ua + (ub - ua) * 0.15, ub - (ub - ua) * 0.25, pa + (pb - pa) * 0.45, pb - (pb - pa) * 0.1); g.fillStyle = "rgba(255,248,230,.32)"; g.fill(); }
        if (dy > 3) { g.beginPath(); quadP(g, x1, y1, w1, x2, y2, w2, ua, ub, pa, pa + (pb - pa) * 0.16); g.fillStyle = "rgba(150,100,50,.18)"; g.fill(); }   // a soft shade along its near edge
      }
    }
  }
  // the ship's deck: long planks running fore and aft (seams, staggered butt ends with their trenails, a knot now and
  // then), a gold compass rose inlaid amidships (Jaime's note: the deck was plain timber)
  function deckBoards(g, s, x1, y1, w1, x2, y2, w2) {
    const dy = y1 - y2, i = s.i; if (dy < 0.7) return;
    for (let k = -4; k <= 4; k++) { const u = k * 0.2222; pair(g, x1, y1, w1, x2, y2, w2, Math.abs(u) - 0.006, Math.abs(u) + 0.006, k ? "rgba(122,78,50,.28)" : "rgba(122,78,50,.35)"); }
    if (dy > 1.5) for (let k = -4; k < 5; k++) {   // butt ends: each plank ends every 12 pieces, staggered
      if (mod(i + k * 5, 12)) continue;
      const ua = (k - 0.5) * 0.2222, ub = ua + 0.2222; if (ub < -1.42 || ua > 1.42) continue;
      g.fillStyle = "rgba(122,78,50,.4)"; g.beginPath(); quadP(g, x1, y1, w1, x2, y2, w2, ua, ub, 0, Math.min(0.2, 1.2 / dy)); g.fill();
      if (dy > 4) { g.beginPath(); for (const q of [0.3, 0.7]) flat(g, x1, y1, w1, x2, y2, w2, ua + (ub - ua) * q, 0.5, 0.012, 0.6); g.fillStyle = "rgba(122,78,50,.55)"; g.fill(); }
    }
    if (dy > 3 && hsh(i, 3) < 0.12) { g.beginPath(); flat(g, x1, y1, w1, x2, y2, w2, -0.9 + hsh(i, 4) * 1.8, 0.5, 0.03, 0.5); g.fillStyle = "rgba(122,78,50,.45)"; g.fill(); }
    if (TR && TR.stretch.ship) {   // the compass rose, amidships
      const c0 = TR.stretch.ship + 64, j = i - c0, L = 8; if (j < 0 || j >= L) return;
      const hw = (q) => 0.46 * Math.sqrt(Math.max(0, 1 - Math.pow(2 * q / L - 1, 2)));
      poly(g, x1 - (hw(j) + 0.04) * w1, y1, x1 + (hw(j) + 0.04) * w1, y1, x2 + (hw(j + 1) + 0.04) * w2, y2, x2 - (hw(j + 1) + 0.04) * w2, y2, GOLD);
      poly(g, x1 - hw(j) * w1, y1, x1 + hw(j) * w1, y1, x2 + hw(j + 1) * w2, y2, x2 - hw(j + 1) * w2, y2, NAVY);
      const pt = (q) => (q <= L / 2 ? q / (L / 2) : (L - q) / (L / 2));   // the star's long north-south point and its east-west arms
      const a = pt(j) * 0.12, b = pt(j + 1) * 0.12;
      poly(g, x1 - a * w1, y1, x1 + a * w1, y1, x2 + b * w2, y2, x2 - b * w2, y2, GOLDL);
      if (j === L / 2 || j === L / 2 - 1) { g.beginPath(); flat(g, x1, y1, w1, x2, y2, w2, 0, j === L / 2 ? 0 : 1, 0.08, 0.5); g.fillStyle = CORAL; g.fill(); }
    }
  }
  let padAt = new Map();
  function segment(g, s, p1, p2, W, START) {
    const x1 = p1.x, y1 = p1.y, w1 = p1.w, x2 = p2.x, y2 = p2.y - 0.8, w2 = p2.w, i = s.i, z = s.zone, k5 = Math.floor(i / 5) % 2;
    const o = Math.max(0.6 / Math.max(1, w1), 0.014);
    if (s.deck) {   // the rope bridge, the gangplank, the ship's deck: water under the planks
      const deep = z === "bridge";
      g.fillStyle = (deep ? SEAD : SEA)[Math.floor(i / 4 + now * 2) % 2]; g.fillRect(0, y2, W, y1 - y2);
      if (mod(i, 6) === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 + mod(i * 0.41, 3), 2.4 + mod(i * 0.41, 3), "rgba(255,255,255,.45)");
      if (z === "ship" || z === "bow") {   // the deck: wide planks right across to the bulwarks, a waterway along each side
        pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.42, DECK[(i + 1) % 2]);
        pair(g, x1, y1, w1, x2, y2, w2, 1.42, 1.42 + o * 2, O);
        poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, DECK[Math.floor(i / 3) % 2]);
        deckBoards(g, s, x1, y1, w1, x2, y2, w2);
        if (i % 4 === 0) poly(g, x1 - w1 * 1.42, y1, x1 + w1 * 1.42, y1, x1 + w1 * 1.42, y1 - Math.max(0.6, (y1 - y2) * 0.12), x1 - w1 * 1.42, y1 - Math.max(0.6, (y1 - y2) * 0.12), "rgba(122,78,50,.35)");
        if (z === "bow" && TR && i === TR.stretch.lip) poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, GOLD);
        pads(g, s, x1, y1, w1, x2, y2, w2);
        return;
      }
      pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.12, BEAM);
      pair(g, x1, y1, w1, x2, y2, w2, 1.12, 1.12 + o, O);
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, PLANK[i % 2]);
      if (i % 2 === 0) poly(g, x1 - w1, y1, x1 + w1, y1, x1 + w1, y1 - Math.max(0.6, (y1 - y2) * 0.12), x1 - w1, y1 - Math.max(0.6, (y1 - y2) * 0.12), "#b98455");
      if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, "rgba(255,250,243,.8)");
      pads(g, s, x1, y1, w1, x2, y2, w2);
      return;
    }
    if (z === "cave") {   // the cave floor: dark sand, gold glints, the road worn into it
      g.fillStyle = CAVEF[k5]; g.fillRect(0, y2, W, y1 - y2);
      if (i % 3 === 0 && y1 - y2 > 0.8) for (let k = 0; k < 3; k++) { const u = 1.3 + mod(i * 0.61 + k * 0.9, 1.0), sd = (i + k) % 2 ? 1 : -1; if (Math.sin(now * 3 + i + k * 2) > 0.3) { const r = Math.max(1, w1 * 0.03); g.fillStyle = GOLDL; g.fillRect(lerp(x1, x2, 0.5) + sd * u * lerp(w1, w2, 0.5) - r / 2, y1 - (y1 - y2) * 0.5 - r / 2, r, r); } }
      if (y1 - y2 > 0.5 && w1 > 8) {   // doubloons spilled over the floor beside the road, a few tipped up catching the light
        const hs = (k) => mod(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453, 1);
        g.beginPath();
        for (let k = 0; k < 5; k++) { const sd = hs(k) < 0.5 ? -1 : 1, u = sd * (1.16 + Math.pow(hs(k + 5), 1.6) * 1.6), pc = hs(k + 9), w = lerp(w1, w2, pc), x = lerp(x1, x2, pc) + u * w, y = lerp(y1, y2, pc), r = w * 0.05; if (x < -r || x > W + r) continue; g.moveTo(x + r, y); g.ellipse(x, y, r, Math.max(0.5, Math.min(r * 0.5, (y1 - y2) * 0.35)), 0, 0, Math.PI * 2); }
        g.fillStyle = GOLD; g.fill(); if (w1 > 60) { g.strokeStyle = "rgba(122,78,50,.7)"; g.lineWidth = Math.max(0.6, w1 * 0.004); g.stroke(); }
      }
      pair(g, x1, y1, w1, x2, y2, w2, 1, 1.11, ["#c9a37a", "#e8d2b0"][Math.floor(i / 2) % 2]);
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, CROAD[Math.floor(i / 3) % 2]);
      if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, "rgba(255,230,180,.6)");
      return;
    }
    if (z === "stack") {   // round the sea stack: the rock on your right, the sea far below on your left
      g.fillStyle = s.alt > 0.35 ? MIST[k5] : SEA[Math.floor(i / 4 + now * 2) % 2]; g.fillRect(0, y2, W, y1 - y2);
      if (s.alt > 0.35 && mod(i, 9) === 0) band(g, x1, y1, w1, x2, y2, w2, -1, 3 + mod(i * 0.7, 4), 3.8 + mod(i * 0.7, 4), "rgba(255,255,255,.55)");
      band(g, x1, y1, w1, x2, y2, w2, 1, 1.12, 3.2, ROCKB[k5]);
      band(g, x1, y1, w1, x2, y2, w2, -1, 1.12, 1.3, "#d8cfc2");
      band(g, x1, y1, w1, x2, y2, w2, -1, 1.3, 1.3 + o, O);
      pair(g, x1, y1, w1, x2, y2, w2, 1, 1.12, KERB[Math.floor(i / 2) % 2]);
      pair(g, x1, y1, w1, x2, y2, w2, 1.12, 1.12 + o, O);
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, ROAD[Math.floor(i / 3) % 2]);
      pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, PAINT);
      if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, PAINT);
      window.SCENE.marks(g, i, x1, y1, w1, x2, y2, w2);
      return;
    }
    const base = z === "cliff" ? GRASS : z === "beach" ? SAND : PAVE;
    g.fillStyle = base[k5]; g.fillRect(0, y2, W, y1 - y2);
    if (z === "town" || z === "docks") { if (i % 2 === 0 && y1 - y2 > 1) pair(g, x1, y1, w1, x2, y2, w2, 1.3, 9, "rgba(170,110,60,.08)"); }   // paving joints
    groundBits(g, s, x1, y1, w1, x2, y2, w2, W, z);
    if (s.drop) {   // the cliff edge on the right: the lagoon far below
      const far = (W - x1 + 20) / Math.max(1, w1) + 2;
      band(g, x1, y1, w1, x2, y2, w2, 1, 1.78, Math.max(2, far + 4), SEA[Math.floor(i / 5 + now * 1.4) % 2]);
      if (i % 6 === 0) band(g, x1, y1, w1, x2, y2, w2, 1, 2.6 + (i % 4) * 0.9, 3.0 + (i % 4) * 0.9, "rgba(255,255,255,.45)");
      band(g, x1, y1, w1, x2, y2, w2, 1, 1.66, 1.78, SAND2);
      band(g, x1, y1, w1, x2, y2, w2, 1, 1.78, 1.78 + Math.max(0.9 / Math.max(1, w1), 0.02), O);
      sparkle(g, s, x1, y1, w1, 1, 3, W);
    }
    const dockZ = z === "docks" || z === "cove" || z === "land" || z === "home" || z === "court";
    if (s.seaR < 50) water(g, s, x1, y1, w1, x2, y2, w2, 1, s.seaR, W, dockZ);
    if (s.seaL < 50) water(g, s, x1, y1, w1, x2, y2, w2, -1, s.seaL, W, dockZ);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.18, z === "cliff" ? "#86c45c" : z === "beach" ? "#efc77e" : "#d9b47e");
    if (s.cobble) {   // the mossy cobbled street: stone kerbs, setts, no paint
      pair(g, x1, y1, w1, x2, y2, w2, 1, 1.11, ["#c9b08a", "#e6d5b4"][Math.floor(i / 2) % 2]);
      pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.11 + o, O);
      if (y1 - y2 > 1.5 && i % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 1, 1.11, "rgba(122,78,50,.18)");
      cobbles(g, s, x1, y1, w1, x2, y2, w2);
      window.SCENE.marks(g, i, x1, y1, w1, x2, y2, w2);
      pads(g, s, x1, y1, w1, x2, y2, w2);
      return;
    }
    pair(g, x1, y1, w1, x2, y2, w2, 1, 1.11, KERB[Math.floor(i / 2) % 2]);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.11 + o, O);
    const startLine = i === START || i === START + 1;
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, startLine ? PAINT : ROAD[Math.floor(i / 3) % 2]);
    if (startLine) { window.SCENE.checker(g, i - START, x1, y1, w1, x2, y2, w2); return; }
    pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, PAINT);
    if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, PAINT);
    window.SCENE.marks(g, i, x1, y1, w1, x2, y2, w2);
    pads(g, s, x1, y1, w1, x2, y2, w2);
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

  // ---------- the rope bridge's cables (drawn from the sprite pass, far to near) ----------
  let cT = -1; const prev = [];
  function cable(g, sp, sx, sy, ww, clip, t, draw, SP) {
    if (t !== cT) { cT = t; prev.length = 0; }
    const B = TR.bridges[sp.b], rw = ww * 1300 / WW[sp.kind], vk = ww / WW[sp.kind], P = prev[sp.b];
    if (!sp.tower && !sp.anchor && rw < 4 && sp.n % 6 !== 1) return;
    if (sp.tower) { const a = KIT().fade(sp); if (a > 0) { g.globalAlpha = a; draw(SP.pxtower, sx, sy, ww, clip); glowAt(g, sx - 1.38 * rw, sy - 3300 * vk, 700 * vk, t, sp.n); glowAt(g, sx + 1.38 * rw, sy - 3300 * vk, 700 * vk, t, sp.n + 1); g.globalAlpha = 1; } }
    const wob = !sp.tower && !sp.anchor ? Math.sin(t * 1.3 + sp.n * 0.22) * 50 : 0;
    const off = B.cx * rw, yT = sy - (sp.h + wob) * vk, yR = sy - B.rail * vk, xl = sx - off, xr = sx + off;
    const clipIt = clip < sy - 1;
    if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, g.canvas.width / DPRn + 40, clip + 20); g.clip(); }
    g.lineCap = "round";
    if (!sp.tower && !sp.anchor && rw > 2.5) { g.beginPath(); g.moveTo(xl, yR); g.lineTo(xl, yT); g.moveTo(xr, yR); g.lineTo(xr, yT); g.strokeStyle = "#b98a52"; g.lineWidth = Math.max(0.7, rw * 0.02); g.stroke(); }
    if (P) {
      const lw = Math.max(1.2, (rw + P.rw) / 2 * 0.06);
      g.beginPath(); g.moveTo(P.xl, P.yT); g.lineTo(xl, yT); g.moveTo(P.xr, P.yT); g.lineTo(xr, yT);
      g.strokeStyle = O; g.lineWidth = lw + Math.max(1, lw * 0.6); g.stroke(); g.strokeStyle = "#e7c48a"; g.lineWidth = lw; g.stroke();
      if (!sp.tower && !P.tower) {   // the hand ropes, and a net of rope between them and the deck
        g.beginPath(); g.moveTo(P.xl, P.yR); g.lineTo(xl, yR); g.moveTo(P.xr, P.yR); g.lineTo(xr, yR);
        g.strokeStyle = O; g.lineWidth = Math.max(1.2, rw * 0.05); g.stroke(); g.strokeStyle = "#e7c48a"; g.lineWidth = Math.max(0.8, rw * 0.032); g.stroke();
        if (rw > 6) { g.beginPath(); g.moveTo(P.xl, P.yR); g.lineTo(xl, sy); g.moveTo(P.xl, sy - (sy - P.yR) * 0.05); g.lineTo(xl, yR); g.moveTo(P.xr, P.yR); g.lineTo(xr, sy); g.moveTo(P.xr, sy - (sy - P.yR) * 0.05); g.lineTo(xr, yR); g.strokeStyle = "rgba(185,138,82,.8)"; g.lineWidth = Math.max(0.6, rw * 0.012); g.stroke(); }
      }
    }
    if (!sp.tower && !sp.anchor && rw > 2) for (const x of [xl, xr]) { g.beginPath(); g.moveTo(x, sy); g.lineTo(x, yR); g.strokeStyle = WOODD; g.lineWidth = Math.max(0.8, rw * 0.035); g.stroke(); }
    if (sp.anchor) for (const x of [xl, xr]) draw(SP.pxbollard, x, sy, rw * 420 / 1300, clip);
    if (!sp.tower && !sp.anchor && sp.n % 10 === 5 && rw > 3) for (const x of [xl, xr]) {   // a lantern on the hand rope here and there
      const s = Math.max(3, rw * 0.16), sw = Math.sin(t * 1.6 + sp.n) * s * 0.1;
      g.drawImage(A.pick(SP.pxlant, s * DPRn), x + sw - s * 0.36, yR - s * 0.05, s * 0.72, s);
      glowAt(g, x + sw, yR + s * 0.55, s * 1.6, t, sp.n);
    }
    if (clipIt) g.restore();
    prev[sp.b] = { xl, xr, yT, yR, rw, tower: !!sp.tower };
  }
  // a rope bridge tower (760 x 1250, for 4940 world): two tall timber posts braced together, lanterns hung on them; the
  // main ropes rest on gold saddles at the top
  function bTower() {   // (prop audit) thick timber posts with climbing cleats, a planked lookout platform with a
    // rope rail, braces, brass lanterns on brackets (glowing live at the posts' middles), a pennant on each post top
    return bake(760, 1250, (g) => {
      const lw = 8;
      // the braces under the platform
      g.strokeStyle = O; g.lineWidth = 30; g.beginPath(); g.moveTo(104, 470); g.lineTo(656, 640); g.moveTo(656, 470); g.lineTo(104, 640); g.moveTo(104, 640); g.lineTo(656, 640); g.stroke();
      g.strokeStyle = WOOD; g.lineWidth = 19; g.stroke();
      for (const x of [104, 656]) {
        shadow(g, x, 1240, 86, 10);
        rr(g, x - 48, 260, 96, 990, 16); g.fillStyle = WOOD; g.fill(); g.save(); rr(g, x - 48, 260, 96, 990, 16); g.clip();
        g.fillStyle = WOODL; g.fillRect(x - 48, 250, 22, 1010); g.fillStyle = WOODD; g.fillRect(x + 12, 250, 40, 1010);
        for (let y = 520; y < 1250; y += 240) { g.fillStyle = IRON[0]; g.fillRect(x - 50, y, 100, 18); }
        g.restore(); rr(g, x - 48, 260, 96, 990, 16); fs(g, null, lw);
        for (let y = 800; y < 1220; y += 70) { rr(g, x - 40, y, 80, 18, 6); fs(g, WOODL, 5); }   // climbing cleats
        // the pennant on its staff, the gold saddle the main rope rests on
        rr(g, x - 7, 120, 14, 140, 5); fs(g, WOODD, 5);
        const d = x < 380 ? 1 : -1; g.beginPath(); g.moveTo(x + d * 6, 128); g.quadraticCurveTo(x + d * 70, 140, x + d * 130, 158); g.lineTo(x + d * 6, 196); g.closePath(); fs(g, x < 380 ? CORAL : TEAL, 6);
        circ(g, x, 116, 12); fs(g, GOLD, 5);
        ell(g, x, 290, 62, 24); fs(g, GOLD, lw); g.fillStyle = GOLDD; g.fillRect(x + 20, 284, 30, 14);
        circ(g, x, 252, 22); fs(g, GOLDL, 6);
        // a lantern on its bracket
        g.beginPath(); g.moveTo(x - 30, 640); g.lineTo(x, 640); g.lineTo(x, 676); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = IRON[0]; g.lineWidth = 8; g.stroke();
        brassLantern(g, x, 672, 110, 6);
      }
      // the lookout platform and its rope rail
      for (const x of [170, 290, 470, 590]) { rr(g, x - 9, 344, 18, 66, 5); fs(g, WOODD, 5); circ(g, x, 344, 10); fs(g, GOLD, 4); }
      rope(g, 100, 356, 380, 356, 22, 9); rope(g, 380, 356, 660, 356, 22, 9);
      g.save(); rr(g, 40, 404, 680, 46, 12); g.clip(); planks(g, 40, 404, 680, 46, 2, WOODL, HONEY, 6, 21); g.restore(); rr(g, 40, 404, 680, 46, 12); fs(g, null, lw);
      rr(g, 220, 480, 320, 84, 18); fs(g, NAVY, 7); g.fillStyle = NAVYD; g.fillRect(232, 544, 296, 12); rr(g, 220, 480, 320, 84, 18); fs(g, null, 7);
      for (const x of [270, 490]) { g.beginPath(); g.moveTo(x, 450); g.lineTo(x, 482); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = "#e7c48a"; g.lineWidth = 5; g.stroke(); }
      words(g, "To the Stack", 380, 518, 290, 44, CREAM);
    }, 0.8);
  }
  function bollard() {   // (prop audit) a cast-iron mushroom bollard on a riveted flange, the bridge's rope looped round its neck
    return bake(420, 300, (g) => {
      shadow(g, 210, 292, 156, 9);
      const lw = 7;
      rr(g, 86, 254, 248, 40, 12); fs(g, IRON[0], lw); g.fillStyle = IRON[1]; g.fillRect(250, 260, 76, 28); rr(g, 86, 254, 248, 40, 12); fs(g, null, lw);
      g.fillStyle = IRON[2]; g.fillRect(96, 260, 120, 7);
      for (const x of [112, 162, 258, 308]) { circ(g, x, 276, 6); fs(g, IRON[2], 3.5); }
      const col = () => { g.beginPath(); g.moveTo(132, 256); g.quadraticCurveTo(150, 190, 144, 120); g.lineTo(276, 120); g.quadraticCurveTo(270, 190, 288, 256); g.closePath(); };
      col(); g.fillStyle = IRON[0]; g.fill(); g.save(); col(); g.clip(); g.fillStyle = IRON[2]; g.fillRect(120, 110, 40, 150); g.fillStyle = IRON[1]; g.fillRect(232, 110, 70, 150); g.restore(); col(); fs(g, null, lw);
      // the mushroom cap
      g.beginPath(); g.moveTo(96, 124); g.quadraticCurveTo(96, 60, 210, 54); g.quadraticCurveTo(324, 60, 324, 124); g.quadraticCurveTo(210, 140, 96, 124); g.closePath(); fs(g, IRON[0], lw);
      g.beginPath(); g.moveTo(240, 60); g.quadraticCurveTo(318, 70, 320, 120); g.quadraticCurveTo(290, 128, 262, 130); g.quadraticCurveTo(262, 84, 240, 60); g.closePath(); g.fillStyle = IRON[1]; g.fill();
      g.beginPath(); g.moveTo(118, 104); g.quadraticCurveTo(130, 74, 180, 66); g.strokeStyle = IRON[2]; g.lineWidth = 9; g.stroke();
      g.beginPath(); g.moveTo(96, 124); g.quadraticCurveTo(96, 60, 210, 54); g.quadraticCurveTo(324, 60, 324, 124); g.quadraticCurveTo(210, 140, 96, 124); g.closePath(); fs(g, null, lw);
      circ(g, 210, 70, 9); fs(g, IRON[2], 4);
      // the rope: two turns round the neck, then off to the bridge
      const ropeS = (fn, w) => { fn(); g.strokeStyle = O; g.lineWidth = w + 9; g.stroke(); g.strokeStyle = "#e7c48a"; g.lineWidth = w; g.stroke(); g.setLineDash([6, 10]); g.strokeStyle = "#b98a52"; g.lineWidth = w * 0.45; g.stroke(); g.setLineDash([]); };
      ropeS(() => { g.beginPath(); g.ellipse(210, 150, 80, 20, 0, 0.05, Math.PI - 0.05); }, 14);
      ropeS(() => { g.beginPath(); g.ellipse(210, 176, 76, 20, 0, 0.05, Math.PI - 0.05); }, 14);
      ropeS(() => { g.beginPath(); g.moveTo(286, 168); g.bezierCurveTo(330, 174, 360, 190, 396, 168); }, 14);
    });
  }

  // ---------- moving things by the road (returns true if it drew the sprite itself) ----------
  function ahead(sp) {
    const R = window.__racer, me = R && R.player && R.player(); if (!me || !TR || sp.seg == null) return 999;
    const d = mod(sp.seg - TR.at(me.z).i, TR.N); return d > TR.N / 2 ? d - TR.N : d;
  }
  const nearFade = (sp, d0, d1) => clamp((ahead(sp) - d0) / (d1 - d0), 0, 1);
  // a soft warm glow (a lantern lit): pulses a touch
  function glowAt(g, x, y, r, t, ph) {
    if (r < 2) return; const a = g.globalAlpha, p = 0.75 + 0.25 * Math.sin(t * 3.3 + ph * 1.7);
    g.globalAlpha = a * 0.6 * p; g.drawImage(GLOW, x - r, y - r, r * 2, r * 2); g.globalAlpha = a;
  }
  function twinkles(g, x, y, w, h, t, ph, n) {   // a few gold twinkles over a heap of treasure
    for (let j = 0; j < n; j++) {
      const q = Math.sin(t * 2.1 + j * 2.3 + ph); if (q < 0.55) continue;
      const r = w * (0.03 + 0.06 * (q - 0.55)), ox = (((j * 0.37 + ph * 0.13) % 1) - 0.5) * w * 0.8, oy = -(((j * 0.61 + 0.2) % 1) * 0.7 + 0.15) * h;
      g.drawImage(TWK, x + ox - r, y + oy - r, r * 2, r * 2);
    }
  }
  function rocking(t, ph) { return Math.sin(t * 0.9 + (ph || 0)) * 0.012; }
  function swayDraw(g, m, sx, sy, ww, clip, k, draw) {   // drawn rotated a touch about its foot (the ship's roll)
    if (ww < 20) { draw(m, sx, sy, ww, clip); return; }
    g.save(); g.translate(sx, sy); g.rotate(k); draw(m, 0, 0, ww, clip == null ? null : clip - sy); g.restore();
  }
  // (fence sweep) roadside fences run ALONG the road's edge, post to post (js/scenery.js KIT.fence), not as pictures facing you
  const PXF = { kinds: ["pxfence", "pxrail"], W: 1300, h: 390, pw: 56, post: WOODD, cap: "round", capC: WOOD, every: 3, rails: [[334, 26, "#e7c48a", 70], [174, 22, "#e7c48a", 50]] };
  const FENCES = { pxfence: PXF, pxrail: PXF };
  // (r3-d3: the audit's "cards side by side": these rows of face-on pictures are laid along the road as one wall each)
  const PICWALLS = [{ kinds: ["pxrockp0", "pxrockp1"], W: 2300, gap: 5, inset: 900, crop: [0.03, 0.97] }, { kinds: ["pxbulk0", "pxbulk1"], W: 1400, gap: 5, inset: 560, crop: [0.03, 0.97] }, { kinds: ["pxcliffw"], W: 5200, gap: 8, inset: 2000, crop: [0.04, 0.96] }];
  function special(g, sp, sx, sy, ww, clip, t, draw, SP, DPR) {
    if (window.SCENE.kit.picWalls(g, sp, sx, sy, ww, clip, SP, DPR, PICWALLS)) return true;   // the harbour cliffs, the ship's bulwarks, the far cliff
    const k = sp.kind;
    if (FENCES[sp.kind]) return window.SCENE.kit.fence(g, sp, sx, sy, ww, clip, FENCES[sp.kind]);
    DPRn = DPR;
    if (k === "pxhang" || k === "pxanchor" || k === "pxtower") { cable(g, sp, sx, sy, ww, clip, t, draw, SP); return true; }
    if (sp.bob != null) {   // a boat bobbing and rocking
      const b = Math.sin(t * 1.7 + sp.bob) * ww * 0.025, r = Math.sin(t * 1.3 + sp.bob * 1.7) * 0.05;
      if (sy - ww * 1.2 > clip) return true;
      if (ww < 30) { draw(SP[k], sx, sy + b, ww, clip); return true; }
      g.save(); g.translate(sx, sy + b); g.rotate(r); draw(SP[k], 0, 0, ww, clip == null ? null : clip - sy - b); g.restore();
      return true;
    }
    if (k === "pxlamp") {   // a dock lantern swinging on its arm, glowing
      draw(SP.pxlpost, sx, sy, ww, clip);
      const u = ww / LANT.w, h = ww * LANT.h / LANT.w, top = sy - h, ax = sx + (LANT.arm[0] - LANT.w / 2) * u, ay = top + LANT.arm[1] * u;
      if (ay > clip || ww < 4) return true;
      const sw = Math.sin(t * 1.9 + (sp.ph || 0)) * 0.22, lw = 110 * u;
      const cl = KIT().clipTo(g, clip);
      g.save(); g.translate(ax, ay); g.rotate(sw); g.drawImage(A.pick(SP.pxlant, lw * DPR), -lw / 2, 0, lw, lw * 170 / 120); g.restore();
      glowAt(g, ax - Math.sin(sw) * lw * 0.85, ay + Math.cos(sw) * lw * 0.85, lw * 1.6, t, sp.ph || 0);
      if (cl) g.restore();
      return true;
    }
    if (k === "pxwlamp") { draw(SP.pxwlamp, sx, sy, ww, clip); const u = ww / 160; if (sy - 200 * u < clip) glowAt(g, sx + (WL.glass[0] - 80) * u, sy - (240 - WL.glass[1]) * u, 150 * u, t, sp.ph || 0); return true; }
    if (k === "pxhouse0" || k === "pxhouse1" || k === "pxhouse2") {   // a stilted house: smoke from its chimney
      const a = sp.seg != null ? KIT().fade(sp) : 1; if (a <= 0) return true;
      g.globalAlpha = a; draw(SP[k], sx, sy, ww, clip);
      const h = ww * HS.h / HS.w, u = ww / HS.w, v = +k[7];
      if (ww > 20 && sy - h < clip) { KIT().smoke(g, sx + (CHX(v) - HS.w / 2) * u, sy - h + HS.chim[1] * u, ww * 0.045, t, sp.ph || 0); glowAt(g, sx + (470 - HS.w / 2) * u, sy - h + 500 * u, 70 * u, t, sp.ph || 0); }
      g.globalAlpha = 1;
      return true;
    }
    if (k === "pxrbridge") {   // a rope bridge over the road: swaying a little, its lanterns glowing, easing out overhead
      const a = Math.min(KIT().fade(sp), nearFade(sp, 1, 6)); if (a <= 0) return true;
      const h = ww * RB.h / RB.w, u = ww / RB.w, top = sy - h, k2 = Math.sin(t * 1.2 + sp.ph) * 0.008;
      g.globalAlpha = a; g.save(); g.translate(sx, sy); g.transform(1, 0, k2, 1, 0, 0); draw(SP.pxrbridge, 0, 0, ww, clip == null ? null : clip - sy);
      if (top < clip) for (const [x, y] of RB.lamps) glowAt(g, (x - RB.w / 2) * u, (y - RB.h + 40) * u, 110 * u, t, x);
      g.restore(); g.globalAlpha = 1;
      return true;
    }
    if (k === "pxflag") { draw(SP["pxflag_" + mod(Math.floor(t * 6 + (sp.ph || 0)), 3)], sx, sy, ww, clip); return true; }
    if (k === "pxpalm0" || k === "pxpalm1") { KIT().sway(g, SP[k], sx, sy, ww, clip, t, sp.ph || 0, 0.05, draw); return true; }
    if (k === "pxfalls") {   // the waterfall: light running down it, spray puffs at its foot, a rainbow in the spray
      const a = KIT().fade(sp); if (a <= 0) return true;
      const h = ww * FALLS.h / FALLS.w, top = sy - h, u = ww / FALLS.w, x0 = sx - ww / 2;
      g.globalAlpha = a; draw(SP.pxfalls, sx, sy, ww, clip);
      const cl = KIT().clipTo(g, clip);
      const fl = (FALLS.foot - FALLS.top) * u;
      for (let j = 0; j < 8; j++) {
        const q = mod(t * 0.9 + j / 8, 1), lx = x0 + (FALLS.x0 + 10 + (j * 41) % (FALLS.x1 - FALLS.x0 - 20)) * u, ly = top + FALLS.top * u + q * fl * 0.9;
        g.fillStyle = j % 2 ? "rgba(255,255,255,.8)" : "rgba(210,245,250,.75)"; rr(g, lx, ly, 22 * u, fl * 0.15, 11 * u); g.fill();
      }
      g.globalAlpha = a * 0.35; g.lineWidth = 16 * u;
      ["#ff8a8a", "#ffd45e", "#8fe08a", "#8fc8ff"].forEach((c, n) => { g.beginPath(); g.arc(sx + 100 * u, top + (FALLS.foot + 40) * u, (300 - n * 16) * u, Math.PI * 1.1, Math.PI * 1.75); g.strokeStyle = c; g.stroke(); });
      g.globalAlpha = a;
      for (let j = 0; j < 7; j++) { const q = mod(t * 0.6 + j / 7, 1); puffAt(g, x0 + (620 + j * 70 + Math.sin(j * 2.3) * 40) * u, top + (FALLS.foot - 10 - q * 200) * u, (50 + q * 100) * u, 0.9 * (1 - q)); }
      if (cl) g.restore();
      g.globalAlpha = 1;
      return true;
    }
    if (k === "pxlight") {   // the clock lighthouse: the real time, the lamp glowing, its beam sweeping, the flag, the smoke
      const a = KIT().fade(sp); if (a <= 0) return true;
      const h = ww * LT.h / LT.w, top = sy - h, u = ww / LT.w, X = (x) => sx + (x - LT.w / 2) * u;
      g.globalAlpha = a; draw(SP.pxlight, sx, sy, ww, clip);
      const cl = KIT().clipTo(g, clip);
      KIT().clock(g, SP.pxclk, X(LT.clock[0]), top + LT.clock[1] * u, LT.clock[2] * u);
      if (ww > 20) KIT().smoke(g, X(LT.chim[0]), top + LT.chim[1] * u, 30 * u, t, 0.7);
      g.drawImage(A.pick(SP["pxjolly_" + mod(Math.floor(t * 6), 3)], 200 * u * DPR), X(LT.flag[0]) - 10 * u, top + (LT.flag[1] - 40) * u, 200 * u, 400 * u);
      const lx = X(LT.lamp[0]), ly = top + LT.lamp[1] * u, pu = 0.5 + 0.5 * Math.sin(t * 2.2), ang = t * 0.9, len = ww * 3.2, c = Math.cos(ang), sp2 = ww * (0.06 + 0.08 * Math.abs(Math.sin(ang)));
      g.fillStyle = "#fff6c9";
      g.globalAlpha = a * (0.2 + 0.25 * Math.abs(c)); g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + c * len, ly - sp2 * 1.6); g.lineTo(lx + c * len, ly + sp2 * 1.6); g.closePath(); g.fill();
      g.globalAlpha = a * (0.35 + 0.3 * pu); g.beginPath(); g.arc(lx, ly, ww * (0.1 + 0.03 * pu), 0, Math.PI * 2); g.fill();
      g.globalAlpha = a; g.beginPath(); g.arc(lx, ly, ww * 0.04, 0, Math.PI * 2); g.fill();
      if (cl) g.restore(); g.globalAlpha = 1;
      return true;
    }
    if (k === "pxstack") {   // the sea stack ahead: easing in, lanterns glowing on its ledges, its flag flying; easing out as you reach it
      const a = Math.min(KIT().fade(sp), nearFade(sp, 2, 14)); if (a <= 0) return true;
      const h = ww * STK.h / STK.w, top = sy - h, u = ww / STK.w, X = (x) => sx + (x - STK.w / 2) * u;
      g.globalAlpha = a; draw(SP.pxstack, sx, sy, ww, clip);
      const cl = KIT().clipTo(g, clip);
      for (const [x, y] of STK.lamps) glowAt(g, X(x), top + (y - 20) * u, 60 * u, t, x);
      g.drawImage(A.pick(SP["pxjolly_" + mod(Math.floor(t * 6 + 1), 3)], 120 * u * DPR), X(STK.flag[0]) - 6 * u, top + (STK.flag[1] - 40) * u, 120 * u, 240 * u);
      if (cl) g.restore(); g.globalAlpha = 1;
      return true;
    }
    if (k === "pxwreck") {   // the shipwreck: its little flag still flying, surf foam breaking on the reef
      const a = KIT().fade(sp); if (a <= 0) return true;
      const h = ww * WRK.h / WRK.w, top = sy - h, u = ww / WRK.w;
      g.globalAlpha = a; draw(SP.pxwreck, sx, sy, ww, clip);
      const cl = KIT().clipTo(g, clip);
      g.drawImage(A.pick(SP["pxjolly_" + mod(Math.floor(t * 5 + 2), 3)], 160 * u * DPR), sx + (WRK.flag[0] - WRK.w / 2) * u, top + WRK.flag[1] * u - 60 * u, 160 * u, 320 * u);
      for (let j = 0; j < 6; j++) { const q = mod(t * 0.5 + j / 6, 1); if (q > 0.6) continue; puffAt(g, sx + (-560 + j * 220) * u, top + (860 - q * 140) * u, (40 + q * 90) * u, (0.6 - q) * 1.4); }
      if (cl) g.restore(); g.globalAlpha = 1;
      return true;
    }
    if (k === "pxfort") {   // a splash-cannon fort: a puff of spray from the muzzle every few seconds
      const a = KIT().fade(sp); if (a <= 0) return true;
      const h = ww * FT.h / FT.w, top = sy - h, u = ww / FT.w;
      g.globalAlpha = a; draw(SP.pxfort, sx, sy, ww, clip);
      const cl = KIT().clipTo(g, clip);
      draw(SP["pxflag_" + mod(Math.floor(t * 6 + sp.ph), 3)], sx + (FT.flag[0] - FT.w / 2 + 50) * u, top + (FT.flag[1] + 200) * u, 230 * u, null);
      const q = mod(t * 0.4 + sp.ph, 1);
      if (q < 0.3) for (let j = 0; j < 4; j++) { const p = q / 0.3; puffAt(g, sx + (FT.muz[0] - FT.w / 2 - p * 140 - j * 30) * u, top + (FT.muz[1] - p * 60 + j * 14) * u, (30 + p * 70 + j * 10) * u, (1 - p) * 0.9); }
      if (cl) g.restore(); g.globalAlpha = 1;
      return true;
    }
    if (k === "pxmouth") {   // the cave mouth: its lanterns glowing; easing out as you drive in
      const a = Math.min(KIT().fade(sp), nearFade(sp, 1, 5)); if (a <= 0) return true;
      const h = ww * CV.h / CV.w, top = sy - h, u = ww / CV.w;
      g.globalAlpha = a; draw(SP.pxmouth, sx, sy, ww, clip);
      if (top < clip) for (const d of [-1, 1]) glowAt(g, sx + d * (CV.hw + 160) * u, top + (CV.spring + 70) * u, 180 * u, t, d);
      g.globalAlpha = 1;
      return true;
    }
    if (k === "pxrib") {   // a ring of the cave's rock: easing out as it reaches you; its lantern swinging and glowing
      const a = nearFade(sp, 0, 3); if (a <= 0) return true;
      if (ww < 3) return true;
      g.globalAlpha = a; draw(SP["pxrib" + (sp.v || 0)], sx, sy, ww, clip);
      if (sp.v === 1) { const h = ww * RIB.h / RIB.w, u = ww / RIB.w, top = sy - h, lx = sx, ly = top + (RIB.spring - RIB.rise + 20) * u, sw = Math.sin(t * 1.5 + sp.seg) * 0.15, lw2 = 100 * u;
        if (ly < clip) { g.save(); g.translate(lx, ly - 20 * u); g.rotate(sw); g.drawImage(A.pick(SP.pxlant, lw2 * DPR), -lw2 / 2, 0, lw2, lw2 * 170 / 120); g.restore(); glowAt(g, lx - sw * lw2, ly + 70 * u, 260 * u, t, sp.seg); } }
      g.globalAlpha = 1;
      return true;
    }
    if (k === "pxchest") {   // treasure: gold glinting
      draw(SP[k], sx, sy, ww, clip);
      const h = ww * 330 / 420;
      if (ww > 10 && sy - h < clip) twinkles(g, sx, sy, ww, h, t, sp.ph || 0, 5);
      return true;
    }
    if (k[2] === "h" && k.startsWith("pxhoard")) {   // a heap of treasure: Sparkle Swap's gems in it, gold glinting
      const H = HOARD[+k[7]], u = ww / H.w, h = H.h * u, top = sy - h;
      draw(SP[k], sx, sy, ww, clip);
      if (ww < 10 || top > clip) return true;
      const G = window.TIEINS && TIEINS.GEMS && TIEINS.GEMS.faces, cl = KIT().clipTo(g, clip);
      for (const [x, y, s2, c] of H.gems) {
        const s = s2 * u * 1.6, gx = sx + (x - H.w / 2) * u, gy = top + y * u;
        const im = G ? G[(c + Math.floor(sp.ph || 0)) % G.length] : SP.pxgems[c % SP.pxgems.length];
        g.drawImage(A.pick(im, s * DPR), gx - s / 2, gy - s / 2, s, s);
      }
      twinkles(g, sx, sy, ww, h, t, sp.ph || 0, 6);
      if (cl) g.restore();
      return true;
    }
    if (k === "pxstern") {   // THE STERN: its lanterns glowing, its flag flying, pennants on the masts; rocking a touch; easing out as you go in
      const a = Math.min(KIT().fade(sp), nearFade(sp, 1, 6)); if (a <= 0) return true;
      const h = ww * ST.h / ST.w, u = ww / ST.w, rk = rocking(t, 0);
      g.globalAlpha = a; g.save(); g.translate(sx, sy); g.rotate(rk);
      draw(SP.pxhull, 0, ST.hullH * u, ww, clip == null ? null : clip - sy);
      draw(SP.pxstern, 0, 0, ww, clip == null ? null : clip - sy);
      const X = (x) => (x - ST.w / 2) * u, Y = (y) => -h + y * u;
      for (const [x, y] of ST.lamps) glowAt(g, X(x), Y(y + 80), 220 * u, t, x);
      for (const [x, y] of ST.wins) glowAt(g, X(x), Y(y), 300 * u, t, x * 0.7);
      g.drawImage(A.pick(SP["pxjolly_" + mod(Math.floor(t * 6), 3)], 300 * u * DPR), X(ST.flag[0]) - 14 * u, Y(ST.flag[1] - 60), 300 * u, 600 * u);
      ST.pens.forEach(([x, y], n) => KIT().penAt(g, SP.pxpen, Math.floor(t * 5 + n), X(x), Y(y + 6), u * 1.3));
      g.restore(); g.globalAlpha = 1;
      return true;
    }
    if (k === "pxmast") {   // a mast gate: the sails billowing, the flags flying, the whole rig rocking with the ship
      const a = Math.min(KIT().fade(sp), nearFade(sp, 1, 5)); if (a <= 0) return true;
      const h = ww * MG.h / MG.w, u = ww / MG.w, rk = rocking(t, 0), S = MG.sails;
      g.globalAlpha = a; g.save(); g.translate(sx, sy); g.rotate(rk);
      const X = (x) => (x - MG.w / 2) * u, Y = (y) => -h + y * u;
      if (Y(S.y) < (clip == null ? 1e9 : clip - sy)) {
        const bl = Math.sin(t * 1.25 + sp.ph * 5), sw = S.w * u * (1 + 0.012 * bl), shh = S.h * u * (1 + 0.025 * bl);
        g.drawImage(A.pick(SP.pxsails, sw * DPR), X(S.x) - (sw - S.w * u) / 2, Y(S.y), sw, shh);
      }
      draw(SP.pxgate, 0, 0, ww, clip == null ? null : clip - sy);
      for (const x of [200, 1400]) glowAt(g, X(x), Y(990), 120 * u, t, x + sp.v);
      MG.tops.forEach(([x, y], n) => {
        if (sp.v === 1 && n === 1) g.drawImage(A.pick(SP["pxjolly_" + mod(Math.floor(t * 6 + n), 3)], 300 * u * DPR), X(x) - 14 * u, Y(y - 330), 300 * u, 600 * u);
        else KIT().penAt(g, SP.pxpen, Math.floor(t * 5 + n + sp.v), X(x), Y(y + 6), u * 1.6);
      });
      g.restore(); g.globalAlpha = 1;
      return true;
    }
    if (k === "pxfig") {   // the bow: its lanterns glowing, easing out as you sail under it
      const a = Math.min(KIT().fade(sp), nearFade(sp, 1, 5)); if (a <= 0) return true;
      const h = ww * FIG.h / FIG.w, u = ww / FIG.w;
      g.globalAlpha = a; swayDraw(g, SP.pxfig, sx, sy, ww, clip, rocking(t, 0), draw);
      if (sy - h < clip) for (const x of FIG.posts) glowAt(g, sx + (x + (x < 900 ? -110 : 110) - FIG.w / 2) * u, sy - h + 840 * u, 140 * u, t, x);
      g.globalAlpha = 1;
      return true;
    }
    if (k === "pxbulk0" || k === "pxbulk1") {   // the ship's side: rocking with it, the lantern glowing
      const rk = rocking(t, 0);
      swayDraw(g, SP[k], sx, sy, ww, clip, rk, draw);
      
      return true;
    }
    if (k === "pxhelm") {   // the helm: the wheel turning to and fro
      draw(SP.pxhstand, sx, sy, ww, clip);
      const u = ww / HELM.w, h = ww * HELM.h / HELM.w, top = sy - h, r = HELM.r * u * 1.2;
      if (top + (HELM.hub[1] - HELM.r) * u > clip) return true;
      const cl = KIT().clipTo(g, clip);
      g.save(); g.translate(sx, top + HELM.hub[1] * u); g.rotate(Math.sin(t * 0.7) * 1.2); g.drawImage(A.pick(SP.pxwheel, r * 2 * DPR), -r, -r, r * 2, r * 2); g.restore();
      if (cl) g.restore();
      return true;
    }
    if (k === "pxbell") {   // the ship's bell swinging
      draw(SP.pxbframe, sx, sy, ww, clip);
      const u = ww / BELL.w, h = ww * BELL.h / BELL.w, top = sy - h, bw = 150 * u;
      if (top > clip) return true;
      const cl = KIT().clipTo(g, clip);
      g.save(); g.translate(sx, top + BELL.hang[1] * u); g.rotate(Math.sin(t * 2.2) * 0.4); g.drawImage(A.pick(SP.pxbell, bw * 2), -bw / 2, 0, bw, bw * 130 / 120); g.restore();
      if (cl) g.restore();
      return true;
    }
    return false;
  }
  function puffAt(g, x, y, r, a) { if (r < 0.5) return; g.globalAlpha = a; g.drawImage(PUFF, x - r, y - r * 0.87, r * 2, r * 1.75); g.globalAlpha = 1; }

  // ---------- the obstacles: a barrel rolling across (its round end turning), a wobbly water ball ----------
  function obstacle(g, o, ox, oy, sc, clip, DPR, SP) {
    const cw = g.canvas.width / DPR, chh = g.canvas.height / DPR, vk = sc * (chh - Math.round(chh * 0.42)) / (cw / 2);
    const clipIt = clip < oy + 2;
    if (o.kind === "barrel") {
      const r = 1300 * 0.3 * sc, hy = o.bounce * r * 0.3;
      if (r < 0.8 || oy - r * 2 - hy > clip + 2) return;
      if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, cw + 40, clip + 20); g.clip(); }
      g.fillStyle = "rgba(90,50,30,.24)"; g.beginPath(); g.ellipse(ox, oy, r * 0.95, r * 0.2, 0, 0, Math.PI * 2); g.fill();
      const d = r * 2, im = A.pick(SP["pxbarrel" + o.c], d * DPR);
      g.save(); g.translate(ox, oy - hy - r); g.rotate(o.rot); g.drawImage(im, -r, -r, d, d); g.restore();
      if (clipIt) g.restore();
      return;
    }
    if (o.kind !== "wball") return;
    const R0 = 1300 * 0.3 * sc;
    if (R0 < 0.6) return;
    if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, cw + 40, clip + 20); g.clip(); }
    // the shadow on the road: grows as the ball comes down (so you see where it will land)
    const f = o.down ? 1 : clamp(1 - o.h / 22000, 0.15, 1);
    if (o.pop <= 0) { g.fillStyle = `rgba(30,70,110,${(0.12 + 0.18 * f).toFixed(3)})`; g.beginPath(); g.ellipse(ox, oy, R0 * (0.5 + 0.5 * f), R0 * 0.2 * (0.5 + 0.5 * f), 0, 0, Math.PI * 2); g.fill(); }
    if (o.pop > 0) {   // popped: a burst of spray and droplets
      const q = 1 - o.pop / 0.45;
      g.globalAlpha = 1 - q;
      for (let j = 0; j < 9; j++) { const a = j / 9 * Math.PI * 2, rr2 = R0 * (0.3 + q * 1.2); g.drawImage(DROP, ox + Math.cos(a) * rr2 - R0 * 0.18, oy - R0 + Math.sin(a) * rr2 * 0.7 - R0 * 0.18 - q * R0 * 0.4, R0 * 0.36, R0 * 0.36); }
      puffAt(g, ox, oy - R0 * 0.8, R0 * (0.8 + q), 0.8 * (1 - q));
      g.globalAlpha = 1;
      if (clipIt) g.restore();
      return;
    }
    const lift = o.h * vk, sq = o.squash, wob = 1 + Math.sin(o.life * 14 + o.ph) * 0.05;
    const rx = R0 * (1 + sq * 0.22) * wob, ry = R0 * (1 - sq * 0.25) / wob;
    if (oy - lift - ry * 2 <= clip + 2) {
      g.save(); g.translate(ox, oy - lift - ry);
      g.drawImage(A.pick(SP.pxwball, rx * 2 * DPR), -rx, -ry, rx * 2, ry * 2);
      g.restore();
    }
    if (o.splash > 0) {   // touch-down: a ring of splash
      const q = 1 - o.splash; g.globalAlpha = o.splash; g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = Math.max(1, R0 * 0.08);
      g.beginPath(); g.ellipse(ox, oy, R0 * (0.8 + q * 1.4), R0 * 0.25 * (0.8 + q * 1.4), 0, 0, Math.PI * 2); g.stroke(); g.globalAlpha = 1;
    }
    if (clipIt) g.restore();
  }
  function barrelEnd(c) {   // a barrel's round end: staves, a hoop, a little star branded on (it turns as it rolls)
    return bake(200, 200, (g) => {
      circ(g, 100, 100, 92); g.fillStyle = [WOOD, HONEY, WOODL][c]; g.fill();
      g.save(); circ(g, 100, 100, 92); g.clip();
      for (let x = 30; x < 200; x += 34) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 200); g.strokeStyle = "rgba(122,78,50,.45)"; g.lineWidth = 5; g.stroke(); }
      g.beginPath(); g.arc(100, 100, 92, -0.6, 2.2); g.arc(100, 100, 70, 2.2, -0.6, true); g.closePath(); g.fillStyle = [WOODD, WOOD, HONEY][c]; g.fill();   // (prop audit) a flat shaded rim, lower right
      g.restore();
      circ(g, 100, 100, 92); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      circ(g, 100, 100, 80); g.strokeStyle = O; g.lineWidth = 18; g.stroke(); g.strokeStyle = c === 1 ? GOLD : "#7c6a64"; g.lineWidth = 11; g.stroke();
      A.star(g, 100, 106, 28, 12); g.fillStyle = "rgba(110,62,32,.5)"; g.fill();
      circ(g, 62, 66, 12); fs(g, WOODD, 4); circ(g, 62, 66, 5); g.fillStyle = WOODK; g.fill();   // the bung
      for (const a of [0.4, 2.0, 3.6, 5.1]) { circ(g, 100 + Math.cos(a) * 80, 100 + Math.sin(a) * 80, 3.5); g.fillStyle = "#4f4446"; g.fill(); }   // hoop rivets
    });
  }
  function waterBall() {   // (prop audit) a big wobbly water ball, flat: two blues, a cream wave crest, a little fish inside
    return bake(200, 200, (g) => {
      circ(g, 100, 100, 92); g.fillStyle = "#7fd3ee"; g.fill();
      g.save(); circ(g, 100, 100, 92); g.clip();
      g.beginPath(); g.moveTo(0, 112); g.quadraticCurveTo(30, 94, 55, 108); g.quadraticCurveTo(80, 122, 105, 106); g.quadraticCurveTo(130, 90, 155, 106); g.quadraticCurveTo(180, 120, 200, 104); g.lineTo(200, 200); g.lineTo(0, 200); g.closePath(); g.fillStyle = "#4fb4dc"; g.fill();
      g.beginPath(); g.moveTo(0, 112); g.quadraticCurveTo(30, 94, 55, 108); g.quadraticCurveTo(80, 122, 105, 106); g.quadraticCurveTo(130, 90, 155, 106); g.quadraticCurveTo(180, 120, 200, 104); g.strokeStyle = CREAM; g.lineWidth = 9; g.stroke();
      ell(g, 136, 160, 70, 40); g.fillStyle = "#3f9fca"; g.fill();
      // the fish
      g.beginPath(); g.moveTo(70, 148); g.quadraticCurveTo(96, 126, 122, 146); g.quadraticCurveTo(96, 168, 70, 148); g.closePath(); g.moveTo(120, 146); g.lineTo(140, 132); g.lineTo(138, 160); g.closePath(); g.fillStyle = "#f2a14e"; g.fill();
      g.beginPath(); g.moveTo(70, 148); g.quadraticCurveTo(96, 126, 122, 146); g.quadraticCurveTo(96, 168, 70, 148); g.closePath(); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      g.beginPath(); g.moveTo(120, 146); g.lineTo(140, 132); g.lineTo(138, 160); g.closePath(); g.stroke();
      circ(g, 82, 145, 3.5); g.fillStyle = O; g.fill();
      for (const [x, y, r] of [[52, 70, 9], [70, 50, 6], [150, 62, 7]]) { circ(g, x, y, r); g.strokeStyle = CREAM; g.lineWidth = 4; g.stroke(); }
      g.restore();
      circ(g, 100, 100, 92); g.strokeStyle = "#2f74a0"; g.lineWidth = 8; g.stroke();
    });
  }

  // ---------- atmosphere over the view: sea spray, a dim warm cave with gold motes ----------
  let fxSeed = 5; const rand = () => { fxSeed = (fxSeed * 16807) % 2147483647; return fxSeed / 2147483647; };
  const spray = [], motes = [];
  let last = 0, sprayAcc = 0, dark = 0, muffled = false;
  function setMuffle(on) { if (on === muffled) return; muffled = on; try { if (window.MUSIC && MUSIC.muffle) MUSIC.muffle(on); } catch (e) { /* no matter */ } }
  function fx(g, o) {
    const tnow = performance.now(); let dt = last ? (tnow - last) / 1000 : 0; last = tnow; dt = Math.min(0.05, Math.max(0, dt));
    const W = o.W, H = o.H;
    const R = window.__racer, me = R && R.player && R.player(), ps = me && TR ? TR.at(me.z) : null;
    const cave = !!(ps && ps.zone === "cave");
    setMuffle(!!(o.live && cave));
    if (o.live) {
      dark += (caveDepth(me ? me.z : 0) - dark) * Math.min(1, dt * 10); if (dark < 0.002) dark = 0;   // eased by distance, as the sky is
      const side = o.seaL < 3 ? -1 : o.seaR < 3 ? 1 : 0;
      if (side && o.speed > 0.3 && !cave) {
        sprayAcc += dt * 8;
        while (sprayAcc > 1 && spray.length < 16) { sprayAcc -= 1; spray.push({ x: side < 0 ? -10 : W + 10, y: H * (0.55 + rand() * 0.4), vx: -side * (60 + rand() * 120), vy: -(20 + rand() * 50), t: 0, life: 0.9 + rand() * 0.8, r: H * (0.006 + rand() * 0.01) }); }
      } else sprayAcc = 0;
      for (let i = spray.length - 1; i >= 0; i--) { const p = spray[i]; p.t += dt; if (p.t > p.life) { spray.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 30 * dt; }
      const want = dark > 0.05 ? 26 : 0;
      while (motes.length < want) motes.push({ x: rand() * W, y: H * (0.2 + rand() * 0.75), vy: -(6 + rand() * 12), ph: rand() * 6, s: H * (0.006 + rand() * 0.008) });
      if (motes.length > want) motes.length = want;
      for (const p of motes) { p.ph += dt * 2; p.y += p.vy * dt; p.x += (Math.sin(p.ph) * 10 - o.curve * o.speed * 90) * dt; if (p.y < H * 0.1 || p.x < -10 || p.x > W + 10) { p.y = H * (0.6 + rand() * 0.4); p.x = rand() * W; } }
    }
    for (const p of spray) { const q = p.t / p.life; g.globalAlpha = (1 - q) * 0.8; const r = p.r * (1 + q); g.drawImage(DROP, p.x - r, p.y - r, r * 2, r * 2); }
    g.globalAlpha = 1;
    if (dark > 0.01) {   // in the cave: a warm dim vignette, gold motes drifting up in the lantern light
      g.globalAlpha = dark * 0.8; g.drawImage(VIGN, -2, -2, W + 4, H + 4); g.globalAlpha = 1;
      for (const p of motes) { const q = 0.5 + 0.5 * Math.sin(p.ph * 1.7); g.globalAlpha = dark * (0.4 + 0.6 * q); g.drawImage(TWK, p.x - p.s, p.y - p.s, p.s * 2, p.s * 2); }
      g.globalAlpha = 1;
    }
  }

  // ---------- the menu card's little picture ----------
  function card(w, h, SP) {
    return A.bake(w, h, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, h * 0.55); gr.addColorStop(0, "#47aef0"); gr.addColorStop(1, "#d6f1f7"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = "#f2c99a"; g.beginPath(); g.moveTo(0, h * 0.5); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * (0.36 + Math.abs(Math.sin(x / w * 7)) * 0.08)); g.lineTo(w, h * 0.52); g.lineTo(0, h * 0.52); g.fill();
      g.fillStyle = SEA[0]; g.fillRect(0, h * 0.5, w, h * 0.5);
      g.fillStyle = PLANK[0]; g.beginPath(); g.moveTo(w * 0.42, h * 0.5); g.lineTo(w * 0.6, h * 0.5); g.lineTo(w * 1.0, h); g.lineTo(w * 0.1, h); g.fill();
      g.fillStyle = KERB[0]; g.beginPath(); g.moveTo(w * 0.45, h * 0.5); g.lineTo(w * 0.57, h * 0.5); g.lineTo(w * 0.92, h); g.lineTo(w * 0.18, h); g.fill();
      g.fillStyle = ROAD[0]; g.beginPath(); g.moveTo(w * 0.465, h * 0.5); g.lineTo(w * 0.555, h * 0.5); g.lineTo(w * 0.87, h); g.lineTo(w * 0.23, h); g.fill();
      const m = SP.pxstern[0], mh = h * 0.62, mw = mh * m.width / m.height; g.drawImage(m, w * 0.51 - mw / 2, h * 0.56 - mh, mw, mh);
      const p = SP.pxpalm0[0], pw = w * 0.16; g.drawImage(p, w * 0.82, h * 0.85 - pw * p.height / p.width, pw, pw * p.height / p.width);
      const c = SP.pxchest[0], chw = w * 0.2; g.drawImage(c, w * 0.02, h * 0.97 - chw * c.height / c.width, chw, chw * c.height / c.width);
    }, 2);
  }

  function setTrack(T) {
    TR = T; alt = 0; spray.length = 0; motes.length = 0; dark = 0; inCave = false; skyDark = 0;
    padAt = new Map();
    for (const p of T.pads || []) for (let k = 0; k < p.len; k++) { const i = (p.seg + k) % T.N; (padAt.get(i) || padAt.set(i, []).get(i)).push({ p, k }); }
  }
  let GLOW = null, TWK = null, PUFF = null, DROP = null, VIGN = null;
  function bakeAll(SP, WORLD_W) {
    const M = A.mips, K = KIT();
    for (let v = 0; v < 4; v++) SP["pxhoard" + v] = M(hoard(v));
    SP.pxgems = GEMC.map((c) => M(gemPic(c)));
    for (let v = 0; v < 3; v++) { SP["pxrib" + v] = M(caveRib(v)); SP["pxhouse" + v] = M(stiltHouse(v)); SP["pxboat" + v] = M(boat(v)); SP["pxbarrel" + v] = M(barrelEnd(v)); }
    for (let f = 0; f < 3; f++) { SP["pxflag_" + f] = M(jollyFlag(f)); SP["pxjolly_" + f] = M(jollyFlag(f, false)); }
    SP.pxpen = [0, 1, 2].map((f) => M(K.pennant(CORAL, f)));
    for (let v = 0; v < 2; v++) { SP["pxpalm" + v] = M(palm(v)); SP["pxrock" + v] = M(rocks(v)); SP["pxcliffw" + v] = M(cliffWall(v)); SP["pxrockp" + v] = M(rockPanel(v)); SP["pxbulk" + v] = M(bulwark(v)); }
    SP.pxcliffw = SP.pxcliffw0;
    SP.pxlpost = M(lampPost()); SP.pxlant = M(lanternArt()); SP.pxpost = M(mooring()); SP.pxbarrels = M(barrels()); SP.pxcrates = M(crates()); SP.pxcoil = M(coil());
    SP.pxmap = M(treasureMap()); SP.pxrbridge = M(ropeBridge()); SP.pxflowers = M(flowers()); SP.pxshells = M(shells()); SP.pxfence = M(fence()); SP.pxrail = SP.pxfence; SP.pxrowboat = M(rowboat());
    SP.pxfalls = M(falls()); SP.pxlight = M(lighthouse()); SP.pxclk = M(K.clockFace(120, GOLD)); SP.pxstack = M(seaStack()); SP.pxwreck = M(wreck()); SP.pxfort = M(fort());
    SP.pxmouth = M(caveMouth()); SP.pxnet = M(netRack()); SP.pxchest = M(chest()); SP.pxwlamp = M(wallLamp());
    SP.pxstern = M(stern()); SP.pxhull = M(sternHull()); SP.pxgate = M(mastGate()); SP.pxsails = M(sails()); SP.pxgang = M(gangRail()); SP.pxhstand = M(helmStand()); SP.pxwheel = M(wheel()); SP.pxbframe = M(bellFrame()); SP.pxbell = M(K.bellArt());
    SP.pxfig = M(bowGate()); SP.pxstair = M(stair());
    SP.pxtower = M(bTower()); SP.pxbollard = M(bollard()); SP.pxwball = M(waterBall());
    SP.pxtsign = M(signBoard("Pirate Town", "up the hill!", 420, 320, null));
    SP.pxbsign = M(signBoard("Rolling barrels!", "steer round them", 420, 320, null));
    SP.pxfsign = M(signBoard("Lagoon Falls", "look right!", 380, 300, null));
    SP.pxssign = M(signBoard("Round the Stack", "down and down", 360, 300, null));
    SP.pxwsign = M(signBoard("Splash cannons!", "watch the shadows", 420, 320, null));
    SP.pxcsign = M(signBoard("Treasure Cave", "gold inside!", 380, 300, (g) => { for (const [x, y] of [[30, 30], [350, 30], [30, 176], [350, 176]]) coin(g, x, y, 15, 4, 0.8); }));   // (prop audit) the gold pins in the corners, clear of the words
    SP.pxjsign = M(signBoard("Jump off the bow!", "hold on tight", 380, 300, null));
    Object.assign(WORLD_W, { pxlamp: 620, pxpost: 330, pxboat0: 1500, pxboat1: 1700, pxboat2: 1600, pxbarrels: 900, pxcrates: 900, pxcoil: 700,
      pxhouse0: 2600, pxhouse1: 2600, pxhouse2: 2600, pxcliffw: 5200, pxrbridge: 7200, pxflag: 620, pxtsign: 1100, pxbsign: 1100, pxmap: 1500,
      pxfence: 1300, pxrail: 1300, pxpalm0: 2150, pxpalm1: 2150, pxflowers: 900, pxrock0: 1300, pxrock1: 1300, pxfalls: 14000, pxfsign: 950, pxlight: 4200,
      pxstack: 9000, pxrockp0: 2300, pxrockp1: 2300, pxssign: 900, pxwreck: 7000, pxfort: 2600, pxwsign: 1100, pxrowboat: 1300, pxshells: 520,
      pxmouth: 10000, pxnet: 1500, pxrib: 9000, pxhoard0: 2300, pxhoard1: 3000, pxhoard2: 2100, pxhoard3: 2700, pxchest: 950, pxwlamp: 420, pxcsign: 950,
      pxstern: 6000, pxgang: 640, pxbulk0: 1400, pxbulk1: 1400, pxmast: 6000, pxhelm: 900, pxbell: 700, pxjsign: 850,
      pxfig: 4900, pxstair: 900, pxtower: 4940, pxanchor: 1300, pxhang: 1300 });
    WW = WORLD_W; SPR = SP;
    GLOW = A.bake(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,226,140,.95)"); gr.addColorStop(0.4, "rgba(255,200,110,.45)"); gr.addColorStop(1, "rgba(255,190,100,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }, 1);
    TWK = A.bake(40, 40, (g) => { window.SCENE.parts.twinkle(g, 20, 20, 17); fs(g, "#fffbe6", 3); });
    PUFF = A.puff();
    DROP = A.bake(30, 30, (g) => { circ(g, 15, 15, 11); g.fillStyle = "rgba(255,255,255,.92)"; g.fill(); g.strokeStyle = "rgba(60,120,160,.45)"; g.lineWidth = 2; g.stroke(); });
    VIGN = A.bake(160, 100, (g) => { const gr = g.createRadialGradient(80, 46, 20, 80, 50, 96); gr.addColorStop(0, "rgba(60,30,20,0)"); gr.addColorStop(0.55, "rgba(60,30,20,.25)"); gr.addColorStop(1, "rgba(40,20,12,.85)"); g.fillStyle = gr; g.fillRect(0, 0, 160, 100); }, 1);
  }

  return { bake: bakeAll, setTrack, sky: drawSky, haze: drawHaze, segment, special, obstacle, fx, card };
})();
