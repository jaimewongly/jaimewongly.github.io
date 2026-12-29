// Toot Toot Rally: the beauty layer for Pasta Picnic (js/track-pasta.js), a sunny food world where it rains meatballs.
// A bright blue noon sky with fat clouds; the far view is the depth ladder: soft pale cheese hills far off, bold golden
// cheese hills with holes nearer, then a toasted polenta rise with little fusilli trees. Far away, meatballs patter
// down out of the sky behind the hills all race long.
// By the road: checked picnic blankets with baskets, a giant pasta pot bubbling and steaming, breadstick lamps, picnic
// bunting over the road (fluttering), penne fences, basil bushes and bow-tie (farfalle) flowers swaying, fusilli trees
// in three pasta colours (their spirals slowly turning), tomato vines, cheese wheels and wedges lying in the parmesan meadow,
// Meatball Mountain with a parmesan snowcap, picnic umbrellas, meatballs bouncing by the road, the lasagna cliffs.
// THE CHEESE-WHEEL WATERMILL: a big cream mill house with a terracotta roof and a clock tower (its clock tells the real
// time), a chute pouring tomato sauce onto a giant wheel of cheese that turns in the sauce river, steam from the chimney.
// It's seen from far off (growing at the end of the road, from the lasagna cliffs on) and towers over you as you pass.
// THE SPAGHETTI SUSPENSION BRIDGE: breadstick towers with lasagna-sheet cross beams, spaghetti cables swooping between
// (drawn live, far to near, like js/scenery-tree.js), the sauce flowing underneath.
// Moving all the time: the wheel, the sauce river (and its bubbles), steam, the bunting, basil and flowers, the fusilli,
// the meatballs (on the road and far off) and a gentle parmesan sprinkle drifting down.
// Same house look as the other tracks: flat fills, the chunky brown outline, big pieces baked once.
window.PASTA = (() => {
  "use strict";
  const A = window.ART, O = A.O, bake = A.bake, rr = A.rr, fs = A.fs, circ = A.circ, ell = A.ell;
  // (art round 3, clip audit) bake with a margin, pt on top and pl each side, so a puff, cherry or glow that bulges past
  // the old edge isn't cut flat; the art keeps its size and place (WORLD_W grows with pl, see bakeAll)
  const PADS = {};
  function padBake(key, pl, pt, w, h, fn, res) { if (key) PADS[key] = [pl, w]; return bake(w + 2 * pl, h + pt, (g) => { g.translate(pl, pt); fn(g, w, h); }, res); }
  const CREAM = "#fffaf3", PASTA = "#ffd36b", PASTAD = "#efb44a", PASTAL = "#fff0b0", SPIN = "#9fd46a", SPIND = "#7cbf52",
    TOMP = "#ff9f6e", TOMPD = "#ec7f50", SAUCE = "#e8503c", SAUCED = "#c93e2e", SAUCEL = "#ff8a6a", CHEESE = "#ffd84d",
    CHEESED = "#f2b630", CHEESEH = "#eaa92a", MEAT = "#b5643c", MEATD = "#934a2b", MEATL = "#d58a5c", BASIL = "#3fae55",
    BASILD = "#2f9147", BASILL = "#7fd46a", STUCCO = "#fbe3c0", STUCCOD = "#efcf9f", ROOF = "#e0704f", ROOFD = "#c85a3e",
    BREAD = "#e7a85a", BREADD = "#c98640", BREADL = "#f7cf8e", WOOD = "#c99560", WOODD = "#a87444", GOLD = "#ffcf4d",
    TEAL = "#5fc6c0", CORAL = "#ff8577", BLUE = "#6fb8ea", WIN = "#ffe39a";
  const lerp = (a, b, p) => a + (b - a) * p;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  let seed = 11; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const shadow = (g, x, y, rx, ry) => { ell(g, x, y, rx, ry); g.fillStyle = "rgba(90,50,30,.16)"; g.fill(); };
  function words(g, text, cx, cy, maxW, size, col) {
    g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
    const w = g.measureText(text).width; if (w > maxW) { size *= maxW / w; g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; }
    g.fillStyle = col || O; g.fillText(text, cx, cy + size * 0.04);
  }
  // a meatball: round, a darker side, lighter bumps, herb flecks, a little parmesan on top
  function meatball(g, x, y, r, lw) {
    circ(g, x, y, r); g.fillStyle = MEAT; g.fill();
    g.save(); circ(g, x, y, r); g.clip();
    ell(g, x + r * 0.35, y + r * 0.4, r * 0.95, r * 0.8); g.fillStyle = MEATD; g.fill();
    for (const [dx, dy, q] of [[-0.42, -0.3, 0.2], [0.1, -0.5, 0.16], [-0.1, 0.1, 0.14], [0.4, -0.05, 0.13], [-0.5, 0.25, 0.12]]) { circ(g, x + dx * r, y + dy * r, q * r); g.fillStyle = MEATL; g.fill(); }
    for (const [dx, dy] of [[-0.2, -0.15], [0.3, 0.3], [-0.45, 0.45], [0.5, -0.35]]) { ell(g, x + dx * r, y + dy * r, r * 0.07, r * 0.04, 0.6); g.fillStyle = BASILD; g.fill(); }
    g.restore();
    circ(g, x, y, r); g.strokeStyle = O; g.lineWidth = lw || Math.max(2, r * 0.09); g.stroke();
    ell(g, x - r * 0.38, y - r * 0.42, r * 0.2, r * 0.12, -0.6); g.fillStyle = "rgba(255,255,255,.45)"; g.fill();
  }
  // a run of the checked picnic cloth (a small prop: the house allows checks on a blanket, never as a background)
  function checks(g, x, y, w, h, n, col) {
    g.save(); rr(g, x, y, w, h, Math.min(w, h) * 0.08); g.clip();
    g.fillStyle = CREAM; g.fillRect(x, y, w, h);
    const cw = w / n, ch = h / Math.max(1, Math.round(n * h / w));
    g.fillStyle = col; g.globalAlpha = 0.55;
    for (let k = 0; k < n; k += 2) g.fillRect(x + k * cw, y, cw, h);
    for (let r2 = 0; r2 * ch < h; r2 += 2) g.fillRect(x, y + r2 * ch, w, ch);
    g.globalAlpha = 1; g.restore();
    rr(g, x, y, w, h, Math.min(w, h) * 0.08); g.strokeStyle = O; g.lineWidth = Math.max(3, w * 0.012); g.stroke();
  }
  function leafShape(g, x, y, len, wid, ang, col, lw) {
    g.save(); g.translate(x, y); g.rotate(ang);
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * 0.45, -wid, len, 0); g.quadraticCurveTo(len * 0.45, wid, 0, 0); g.closePath();
    fs(g, col, lw); g.beginPath(); g.moveTo(len * 0.1, 0); g.lineTo(len * 0.8, 0); g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = Math.max(1.5, lw * 0.5); g.stroke();
    g.restore();
  }
  // a fusilli spiral: a fat corkscrew column (its edges wave in and out like a real fusilli, the twist's dark grooves run
  // on the slant, a light ridge on each turn), rounded at both ends; ph (0..1) is the twist's phase, so it turns
  function fusilliTwist(g, cx, top, bot, wid, col, dk, lt, ph) {
    const pitch = wid * 0.9, k = Math.PI * 2 / pitch, off = ph * pitch;
    const edge = (y, s) => cx + s * wid * (0.72 + 0.28 * Math.sin((y + off) * k + (s > 0 ? Math.PI : 0))) * Math.min(1, (y - top) / (wid * 0.5) + 0.25, (bot - y) / (wid * 0.4) + 0.3);
    const path = () => { g.beginPath(); g.moveTo(cx, top); for (let y = top; y <= bot; y += 4) g.lineTo(edge(y, 1), y); g.lineTo(cx, bot + 4); for (let y = bot; y >= top; y -= 4) g.lineTo(edge(y, -1), y); g.closePath(); };
    path(); g.fillStyle = col; g.fill();
    g.save(); path(); g.clip();
    for (let y = top - pitch * 2 - off; y < bot + pitch; y += pitch) {   // the grooves, on the slant
      g.beginPath(); g.moveTo(cx - wid * 1.1, y + pitch * 0.55); g.quadraticCurveTo(cx, y + pitch * 0.42, cx + wid * 1.1, y - pitch * 0.05); g.lineTo(cx + wid * 1.1, y + pitch * 0.2); g.quadraticCurveTo(cx, y + pitch * 0.68, cx - wid * 1.1, y + pitch * 0.8); g.closePath();
      g.fillStyle = dk; g.fill();
      g.beginPath(); g.moveTo(cx - wid * 0.8, y + pitch * 1.1); g.quadraticCurveTo(cx - wid * 0.2, y + pitch * 0.95, cx + wid * 0.3, y + pitch * 0.72); g.strokeStyle = lt; g.lineWidth = wid * 0.1; g.stroke();
    }
    g.fillStyle = "rgba(120,60,30,.12)"; g.fillRect(cx + wid * 0.35, top, wid, bot - top);
    g.restore();
    path(); g.strokeStyle = O; g.lineWidth = Math.max(4, wid * 0.07); g.stroke();
  }

  // ---------- the watermill: the showstopper ----------
  // the mill house (1400 x 1200, 1 px = about 7.1 world): cream walls, a terracotta roof, a clock tower, the sauce chute.
  // The wheel (WHEEL) is drawn live over it, turning; the clock's hands (CLOCK) tell the real time; steam from CHIM.
  const WHEEL = { x: 390, y: 790, r: 360 }, CLOCK = { x: 960, y: 270, r: 66 }, CHIM = { x: 1230, y: 392 }, CHUTE = { x: 300, y: 418 };
  function millHouse() {
    return bake(1400, 1200, (g) => {
      // the axle frame from the house to the wheel (behind the wheel)
      rr(g, 380, 770, 220, 44, 10); fs(g, WOODD, 7);
      rr(g, 560, 380, 30, 440, 8); fs(g, WOOD, 6);
      // the walls, a stone footing in the sauce
      rr(g, 560, 560, 780, 640, 22); fs(g, STUCCO, 9);
      g.save(); rr(g, 560, 560, 780, 640, 22); g.clip();
      g.fillStyle = STUCCOD; g.fillRect(1180, 560, 160, 640);
      g.fillStyle = "#e6c494"; for (const [x, y, w] of [[620, 1080, 120], [760, 1130, 160], [1000, 1090, 140], [1180, 1140, 120], [880, 1040, 90]]) { rr(g, x, y, w, 46, 18); g.fill(); }
      g.restore();
      rr(g, 560, 560, 780, 640, 22); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
      // arched windows with green shutters and a flower box each
      for (const x of [650, 1180]) for (const y of [650, 860]) {
        g.beginPath(); g.moveTo(x - 46, y + 120); g.lineTo(x - 46, y + 40); g.arc(x, y + 40, 46, Math.PI, 0); g.lineTo(x + 46, y + 120); g.closePath(); fs(g, WIN, 7);
        g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 120); g.moveTo(x - 46, y + 66); g.lineTo(x + 46, y + 66); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
        for (const s of [-1, 1]) { rr(g, x + s * 52 - (s < 0 ? 34 : 0), y + 14, 34, 106, 8); fs(g, BASIL, 5); }
        rr(g, x - 58, y + 118, 116, 28, 8); fs(g, WOOD, 5);
        for (let k = 0; k < 4; k++) { circ(g, x - 40 + k * 27, y + 112, 13); fs(g, [CORAL, GOLD, "#ff9fc4", CORAL][k], 4); }
      }
      // the big arched door and the sign over it
      g.beginPath(); g.moveTo(840, 1200); g.lineTo(840, 1000); g.arc(915, 1000, 75, Math.PI, 0); g.lineTo(990, 1200); g.closePath(); fs(g, ROOF, 8);
      g.beginPath(); g.moveTo(915, 930); g.lineTo(915, 1200); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      circ(g, 896, 1110, 8); fs(g, GOLD, 3); circ(g, 934, 1110, 8); fs(g, GOLD, 3);
      rr(g, 760, 830, 310, 70, 18); fs(g, CREAM, 6); words(g, "Cheese Mill", 915, 866, 280, 46, O);
      // the roof: terracotta tiles in rows, the eaves
      g.beginPath(); g.moveTo(520, 590); g.lineTo(700, 400); g.lineTo(1200, 400); g.lineTo(1380, 590); g.closePath(); fs(g, ROOF, 9);
      g.save(); g.beginPath(); g.moveTo(520, 590); g.lineTo(700, 400); g.lineTo(1200, 400); g.lineTo(1380, 590); g.closePath(); g.clip();
      g.strokeStyle = ROOFD; g.lineWidth = 6;
      for (let y = 440; y < 600; y += 40) { g.beginPath(); for (let x = 500; x < 1400; x += 40) g.arc(x + 20, y, 20, Math.PI, 0); g.stroke(); }
      g.restore();
      g.beginPath(); g.moveTo(520, 590); g.lineTo(700, 400); g.lineTo(1200, 400); g.lineTo(1380, 590); g.closePath(); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
      g.beginPath(); g.moveTo(640, 520); g.lineTo(730, 424); g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 12; g.stroke();
      // the chimney
      rr(g, CHIM.x - 40, CHIM.y, 80, 130, 10); fs(g, "#e8b98a", 7); rr(g, CHIM.x - 50, CHIM.y - 10, 100, 28, 10); fs(g, ROOFD, 6);
      // the clock tower: a little square tower on the roof, a round clock, a pointed roof with a gold ball
      rr(g, 860, 170, 200, 260, 14); fs(g, STUCCO, 8);
      g.fillStyle = STUCCOD; g.fillRect(1010, 176, 44, 250);
      rr(g, 860, 170, 200, 260, 14); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      for (const x of [900, 1020]) { g.beginPath(); g.moveTo(x - 18, 420); g.lineTo(x - 18, 380); g.arc(x, 380, 18, Math.PI, 0); g.lineTo(x + 18, 420); g.closePath(); fs(g, WIN, 5); }
      circ(g, CLOCK.x, CLOCK.y, CLOCK.r + 16); fs(g, GOLD, 8);
      circ(g, CLOCK.x, CLOCK.y, CLOCK.r); fs(g, CREAM, 6);
      for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, r0 = CLOCK.r * (k % 3 ? 0.78 : 0.68); g.beginPath(); g.moveTo(CLOCK.x + Math.cos(a) * r0, CLOCK.y + Math.sin(a) * r0); g.lineTo(CLOCK.x + Math.cos(a) * CLOCK.r * 0.9, CLOCK.y + Math.sin(a) * CLOCK.r * 0.9); g.strokeStyle = O; g.lineWidth = k % 3 ? 4 : 7; g.stroke(); }
      g.beginPath(); g.moveTo(838, 182); g.lineTo(960, 40); g.lineTo(1082, 182); g.closePath(); fs(g, ROOF, 8);
      g.beginPath(); g.moveTo(880, 160); g.lineTo(950, 80); g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 9; g.stroke();
      circ(g, 960, 34, 20); fs(g, GOLD, 6); circ(g, 954, 28, 6); g.fillStyle = "#fff6c4"; g.fill();
      // the chute: a wooden trough from the roof out over the wheel, a lip of sauce in it
      g.beginPath(); g.moveTo(600, 400); g.lineTo(CHUTE.x - 20, CHUTE.y - 14); g.lineTo(CHUTE.x - 20, CHUTE.y + 30); g.lineTo(600, 446); g.closePath(); fs(g, WOOD, 7);
      g.beginPath(); g.moveTo(596, 404); g.lineTo(CHUTE.x - 10, CHUTE.y - 8); g.strokeStyle = SAUCE; g.lineWidth = 10; g.stroke();
      for (const x of [380, 500]) { rr(g, x - 9, 440, 18, 260, 6); fs(g, WOODD, 5); }
      // basil in pots by the door, a little cheese wheel stack
      for (const x of [800, 1030]) { rr(g, x - 30, 1140, 60, 56, 10); fs(g, ROOF, 5); for (const [dx, a] of [[-14, -2.2], [0, -1.6], [14, -1]]) leafShape(g, x + dx, 1142, 46, 16, a, BASIL, 4); }
      for (const [x, y] of [[1140, 1170], [1200, 1170], [1170, 1126]]) { ell(g, x, y, 32, 26); fs(g, CHEESE, 5); ell(g, x, y - 8, 32, 12); fs(g, "#ffe680", 3); }
      // bunting along the eaves
      g.beginPath(); g.moveTo(560, 600); g.quadraticCurveTo(950, 680, 1340, 600); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      for (let k = 0; k < 12; k++) { const u = (k + 0.5) / 12, x = lerp(560, 1340, u), y = 600 + 2 * u * (1 - u) * 80; g.beginPath(); g.moveTo(x - 22, y); g.lineTo(x + 22, y + 2); g.lineTo(x, y + 44); g.closePath(); fs(g, [CORAL, GOLD, TEAL, SPIN][k % 4], 4); }
    }, 1);
  }
  // the wheel: a giant cheese wheel (its rind, holes, a cheese-wedge paddle round the rim), breadstick spokes, a hub
  function millWheel() {
    const R = WHEEL.r, S = R * 2 + 120, c = S / 2;
    return bake(S, S, (g) => {
      for (let k = 0; k < 12; k++) {   // the paddles: cheese wedges round the rim
        g.save(); g.translate(c, c); g.rotate(k * Math.PI / 6);
        g.beginPath(); g.moveTo(-40, -R + 20); g.lineTo(40, -R + 20); g.lineTo(26, -R - 52); g.lineTo(-26, -R - 52); g.closePath(); fs(g, CHEESED, 6);
        circ(g, 6, -R - 18, 9); g.fillStyle = CHEESEH; g.fill();
        g.restore();
      }
      circ(g, c, c, R); fs(g, CHEESED, 9);
      circ(g, c, c, R - 34); fs(g, CHEESE, 6);
      g.save(); circ(g, c, c, R - 34); g.clip();
      seed = 5;
      for (let k = 0; k < 26; k++) { const a = rnd() * 6.28, d = (0.2 + rnd() * 0.72) * (R - 50), r = 12 + rnd() * 26; ell(g, c + Math.cos(a) * d, c + Math.sin(a) * d, r, r * 0.86); g.fillStyle = CHEESEH; g.fill(); ell(g, c + Math.cos(a) * d - r * 0.2, c + Math.sin(a) * d - r * 0.25, r * 0.6, r * 0.4); g.fillStyle = "#f6c23e"; g.fill(); }
      g.restore();
      for (let k = 0; k < 6; k++) {   // breadstick spokes
        g.save(); g.translate(c, c); g.rotate(k * Math.PI / 3 + 0.26);
        rr(g, -16, -R + 40, 32, R - 40, 16); fs(g, BREAD, 6);
        for (let y = -R + 70; y < -60; y += 46) { ell(g, -4, y, 4, 7); g.fillStyle = BREADL; g.fill(); }
        g.restore();
      }
      circ(g, c, c, 66); fs(g, WOOD, 8); circ(g, c, c, 34); fs(g, GOLD, 6); circ(g, c - 10, c - 10, 9); g.fillStyle = "#fff6c4"; g.fill();
    }, 1);
  }
  // sauce pouring from the chute onto the wheel, and the churned sauce round the wheel's foot (3 frames each)
  function pour(f) {
    return bake(90, 420, (g) => {
      g.beginPath(); g.moveTo(20, 0); g.bezierCurveTo(18, 140, 40, 260, 34, 420); g.lineTo(68, 420); g.bezierCurveTo(70, 260, 66, 140, 70, 0); g.closePath(); fs(g, SAUCE, 5);
      for (let k = 0; k < 5; k++) { const y = mod(k * 90 + f * 30, 420); ell(g, 44, y, 7, 22); g.fillStyle = SAUCEL; g.fill(); }
    });
  }
  function churn(f) {
    return bake(900, 150, (g) => {
      g.beginPath(); g.moveTo(0, 150); g.quadraticCurveTo(10, 90, 60, 70);
      for (let x = 60; x < 840; x += 60) g.quadraticCurveTo(x + 30, 40 + ((x / 60 + f) % 3) * 12, x + 60, 70);
      g.quadraticCurveTo(890, 90, 900, 150); g.closePath(); fs(g, SAUCE, 7);
      for (let k = 0; k < 7; k++) { const x = 70 + k * 120 + f * 18; ell(g, x, 98 + (k % 2) * 14, 34, 9); g.fillStyle = SAUCEL; g.fill(); }
      for (let k = 0; k < 5; k++) { const x = 120 + k * 160 + f * 24; circ(g, x, 46 - (k % 2) * 10, 10); fs(g, SAUCEL, 3.5); }
    });
  }

  // ---------- the bridge ----------
  // a bridge tower: two giant breadsticks with lasagna-sheet cross beams, a cherry tomato and a basil sprig on top.
  // 760 x 1250 for 4940 world: the cable saddles sit at x 104 and 656, y 296 (the cable top, 6200 up)
  function ptower() {
    return bake(760, 1250, (g) => {
      for (const [y0, h] of [[420, 80], [760, 70]]) {   // the lasagna sheets: ruffled top and bottom edges, a sauce layer
        g.beginPath(); g.moveTo(110, y0);
        for (let x = 110; x < 650; x += 30) g.quadraticCurveTo(x + 15, y0 - 14, x + 30, y0);
        g.lineTo(650, y0 + h);
        for (let x = 650; x > 110; x -= 30) g.quadraticCurveTo(x - 15, y0 + h + 14, x - 30, y0 + h);
        g.closePath(); fs(g, PASTA, 6);
        g.fillStyle = SAUCE; g.fillRect(118, y0 + h * 0.42, 524, h * 0.2);
        g.fillStyle = PASTAL; g.fillRect(118, y0 + h * 0.16, 524, h * 0.1);
      }
      words(g, "Spaghetti Bridge", 380, 462, 460, 40, O);
      for (const x of [104, 656]) {
        rr(g, x - 40, 280, 80, 970, 40); fs(g, BREAD, 8);
        g.save(); rr(g, x - 40, 280, 80, 970, 40); g.clip();
        g.fillStyle = BREADD; g.fillRect(x + 14, 280, 30, 970);
        g.fillStyle = "rgba(255,255,255,.22)"; g.fillRect(x - 30, 280, 14, 970);
        for (let y = 330; y < 1230; y += 52) { ell(g, x - 8 + ((y / 52) % 2) * 16, y, 5, 9); g.fillStyle = BREADL; g.fill(); }
        g.restore();
        rr(g, x - 40, 280, 80, 970, 40); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
        rr(g, x - 48, 280, 96, 34, 12); fs(g, GOLD, 6);   // the saddle the spaghetti rests on
        circ(g, x, 236, 44); fs(g, "#ff5a48", 7); ell(g, x - 14, 222, 12, 8, -0.5); g.fillStyle = "rgba(255,255,255,.5)"; g.fill();
        for (const a of [-2.3, -1.6, -0.9]) leafShape(g, x, 196, 46, 15, a, BASIL, 4);
      }
    }, 1);
  }
  function panchor() {   // the post the spaghetti is tied round at each end: a big round of cheese on a stone
    // (prop audit: it read as a drum) a cheese wheel standing on its edge on a cut-stone plinth: the rind showing round
    // its right side, a light face with holes and a wedge cut out of it, the spaghetti cable wound round it and knotted
    // in front (the cable comes in at about y 136 here)
    return bake(200, 190, (g) => {
      shadow(g, 100, 185, 86, 6);
      // the plinth: two courses of cut stone, a lighter top
      rr(g, 30, 150, 140, 36, 8); fs(g, "#d9c3a8", 5);
      g.beginPath(); g.moveTo(34, 168); g.lineTo(166, 168); for (const [x, y0, y1] of [[76, 150, 168], [128, 150, 168], [54, 168, 186], [104, 168, 186], [148, 168, 186]]) { g.moveTo(x, y0 + 3); g.lineTo(x, y1 - 3); }
      g.strokeStyle = "#b89f84"; g.lineWidth = 3.5; g.stroke();
      rr(g, 24, 142, 152, 14, 6); fs(g, "#eadbc6", 5);
      // the wheel: rind behind (offset right), then the face
      const cx = 92, cy = 92, R = 52, T = 16;
      g.beginPath(); g.arc(cx + T, cy, R, -Math.PI / 2, Math.PI / 2); g.lineTo(cx, cy + R); g.arc(cx, cy, R, Math.PI / 2, -Math.PI / 2, true); g.closePath(); fs(g, CHEESED, 5);
      g.beginPath(); g.arc(cx + T * 0.5, cy, R, -1.2, 1.2); g.strokeStyle = CHEESEH; g.lineWidth = 4; g.stroke();
      circ(g, cx, cy, R); fs(g, "#ffe680", 5);
      g.save(); circ(g, cx, cy, R); g.clip();
      circ(g, cx + R * 0.22, cy + R * 0.22, R * 0.92); g.fillStyle = CHEESE; g.fill();   // the face's lower-right in the mid tone
      for (const [x, y, r] of [[-0.42, -0.2, 0.16], [-0.1, 0.42, 0.13], [0.3, 0.18, 0.1], [-0.5, 0.32, 0.08], [0.05, -0.05, 0.07]]) {
        circ(g, cx + x * R, cy + y * R, r * R); g.fillStyle = CHEESEH; g.fill();
        g.save(); circ(g, cx + x * R, cy + y * R, r * R); g.clip(); ell(g, cx + x * R + r * R * 0.2, cy + y * R + r * R * 0.95, r * R, r * R * 0.5); g.fillStyle = "#ffe680"; g.fill(); g.restore();
      }
      g.restore();
      // the wedge cut out of the top right: the two cut faces inside
      const a0 = -1.3, a1 = -0.5, P0x = cx + Math.cos(a0) * R, P0y = cy + Math.sin(a0) * R, P1x = cx + Math.cos(a1) * R, P1y = cy + Math.sin(a1) * R;
      g.save(); g.globalCompositeOperation = "destination-out";
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + (P0x - cx) * 1.6, cy + (P0y - cy) * 1.6); g.lineTo(cx + T + (P0x - cx) * 1.6, cy + (P0y - cy) * 1.6); g.lineTo(cx + T + (P1x - cx) * 1.6, cy + (P1y - cy) * 1.6); g.lineTo(cx + T, cy); g.closePath(); g.fill();
      g.restore();
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(P1x, P1y); g.lineTo(P1x + T, P1y); g.lineTo(cx + T, cy); g.closePath(); fs(g, CHEESED, 4.5);
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(P0x, P0y); g.lineTo(P0x + T, P0y); g.lineTo(cx + T, cy); g.closePath(); fs(g, CHEESE, 4.5);
      circ(g, cx + 9, cy - 24, 4.5); g.fillStyle = CHEESEH; g.fill();
      g.beginPath(); g.arc(cx, cy, R, a1, a0 + Math.PI * 2); g.lineTo(cx, cy); g.closePath(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      // the spaghetti cable: three strands wound round the lower wheel, then a knot with two loose ends
      for (const [y, w] of [[124, 0.84], [133, 0.72], [142, 0.5]]) {
        const half = Math.sqrt(Math.max(0, R * R - (y - cy) * (y - cy))) + 2;
        g.beginPath(); g.moveTo(cx - half, y - 3); g.quadraticCurveTo(cx + T * 0.5, y + 6, cx + T + half, y - 3);
        g.strokeStyle = O; g.lineWidth = 11 * w + 4; g.stroke(); g.strokeStyle = NOODLE; g.lineWidth = 11 * w; g.stroke();
      }
      g.beginPath(); g.moveTo(cx + 4, 132); g.bezierCurveTo(cx - 26, 108, cx - 34, 140, cx + 2, 136); g.moveTo(cx + 10, 132); g.bezierCurveTo(cx + 40, 106, cx + 48, 142, cx + 12, 136);
      g.moveTo(cx + 4, 138); g.quadraticCurveTo(cx - 6, 152, cx - 18, 160); g.moveTo(cx + 12, 138); g.quadraticCurveTo(cx + 26, 152, cx + 30, 162);
      g.strokeStyle = O; g.lineWidth = 11; g.stroke(); g.strokeStyle = NOODLE; g.lineWidth = 7; g.stroke();
      circ(g, cx + 8, 135, 8); fs(g, HANG, 4);
    });
  }

  // ---------- by the road ----------
  // a lasagna cliff: a great cut slab of lasagna standing in the field: its cut face showing the layers (pasta sheet,
  // meat sauce, ricotta, spinach), the face beside it in shade, melted cheese on top dripping over the edge, browned spots,
  // a basil sprig. (Mr. Picky round 1: the old wall of panels read as vertical stripes; these stand apart like Cake
  // Canyon's cakes, sky between them.) v 0 tall, v 1 low and broad; fl: the shaded face on the left (for the right side)
  const LAYERS = [[PASTA, 34, "p"], [SAUCE, 58, "s"], [PASTA, 30, "p"], ["#fff3df", 40, "r"], [SPIN, 26, "g"], [PASTA, 34, "p"], [SAUCE, 60, "s"], [PASTA, 34, "p"], ["#fff3df", 42, "r"], [PASTA, 32, "p"], [SAUCE, 70, "s"], [PASTA, 34, "p"], [SAUCED, 200, "s"]];
  const LAS = [{ x0: 40, x1: 470, top: 150, dx: 120, dy: 64 }, { x0: 30, x1: 520, top: 330, dx: 90, dy: 48 }];
  function lasagna(v, fl) {
    const L = LAS[v];
    return bake(640, 720, (g) => {
      if (fl) { g.translate(640, 0); g.scale(-1, 1); }
      const { x0, x1, top, dx, dy } = L, bot = 712;
      shadow(g, (x0 + x1 + dx) / 2, bot, (x1 - x0 + dx) * 0.55, 8);
      const front = () => { g.beginPath(); g.rect(x0, top, x1 - x0, bot - top); };
      const side = () => { g.beginPath(); g.moveTo(x1, top); g.lineTo(x1 + dx, top - dy); g.lineTo(x1 + dx, bot - dy * 0.35); g.lineTo(x1, bot); g.closePath(); };
      seed = 131 + v * 17 + (fl ? 5 : 0);
      // the layers on both faces (the side face's follow its slant, in shade)
      for (const face of [0, 1]) {
        g.save(); (face ? side : front)(); g.clip();
        let y = top + 18;
        for (const [col, h, kind] of LAYERS) {
          if (y > bot) break;
          const yy = (x, o) => y + o + Math.sin(x * 0.045 + y * 0.3 + v) * 5 - (face ? (x - x1) / dx * dy : 0);
          const xa = face ? x1 : x0, xb = face ? x1 + dx : x1;
          g.beginPath(); g.moveTo(xa, yy(xa, 0)); for (let x = xa; x <= xb; x += 12) g.lineTo(x, yy(x, 0)); for (let x = xb; x >= xa; x -= 12) g.lineTo(x, yy(x, h)); g.closePath(); g.fillStyle = col; g.fill();
          if (!face) {
            if (kind === "p") { g.beginPath(); for (let x = xa; x <= xb; x += 12) g.lineTo(x, yy(x, h * 0.45) + Math.sin(x * 0.35) * 2.5); g.strokeStyle = PASTAD; g.lineWidth = 3; g.stroke(); }
            if (kind === "s") for (let k = 0; k < (xb - xa) / 40; k++) { const x = xa + rnd() * (xb - xa), y2 = yy(x, 10 + rnd() * Math.max(4, Math.min(h, 60) - 20)); if (k % 3) { circ(g, x, y2, 7 + rnd() * 7); g.fillStyle = k % 2 ? MEATD : MEAT; g.fill(); } else { circ(g, x, y2, 6 + rnd() * 4); g.strokeStyle = SAUCEL; g.lineWidth = 3; g.stroke(); } }
            if (kind === "r") for (let k = 0; k < (xb - xa) / 34; k++) { const x = xa + rnd() * (xb - xa); ell(g, x, yy(x, 8 + rnd() * (h - 16)), 8 + rnd() * 6, 5 + rnd() * 3); g.fillStyle = k % 2 ? "#fffaf0" : "#f0dcbc"; g.fill(); }
            if (kind === "g") for (let k = 0; k < (xb - xa) / 50; k++) { const x = xa + rnd() * (xb - xa); ell(g, x, yy(x, h * 0.5), 18, 6, (rnd() - 0.5) * 0.5); g.fillStyle = SPIND; g.fill(); }
          }
          g.beginPath(); for (let x = xa; x <= xb; x += 12) g.lineTo(x, yy(x, 0)); g.strokeStyle = "rgba(122,78,50,.35)"; g.lineWidth = 2.5; g.stroke();
          y += h;
        }
        if (face) { g.fillStyle = "rgba(90,40,20,.24)"; g.fillRect(x1 - 4, 0, dx + 8, bot); }
        g.restore();
      }
      front(); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); side(); g.stroke();
      // the melted cheese on top, dripping over the front edge, browned spots
      g.beginPath(); g.moveTo(x0 - 8, top + 4); g.lineTo(x0 + dx - 6, top - dy - 2); g.lineTo(x1 + dx + 6, top - dy - 2); g.lineTo(x1 + dx + 4, top - dy + 26);
      g.quadraticCurveTo(x1 + dx * 0.5, top - dy * 0.5 + 60, x1 + 4, top + 34);
      for (let x = x1; x > x0; x -= 46) { const d = 18 + ((x * 7 + v * 13) % 64); g.quadraticCurveTo(x - 8, top + 30 + d, x - 23, top + 30); g.quadraticCurveTo(x - 36, top + 22, x - 46, top + 28); }
      g.lineTo(x0 - 8, top + 30); g.closePath(); fs(g, CHEESE, 7);
      for (let k = 0; k < 7; k++) { const q = (k + 0.5) / 7, x = lerp(x0 + 30, x1 + dx - 30, q), y = top - dy * q * 0.8 + ((k % 2) * 10); ell(g, x, y, 16 + (k % 3) * 5, 6); g.fillStyle = k % 2 ? "#e9a33a" : "#d98c2c"; g.fill(); }
      g.beginPath(); g.moveTo(x0 + 40, top - 6); g.lineTo(x0 + dx + 20, top - dy + 4); g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 8; g.stroke();
      const bx = v ? x0 + 140 : x1 - 80;
      for (const a of [-2.2, -1.5, -0.8]) leafShape(g, bx, top - dy * 0.4, 58, 19, a, BASIL, 5);
      if (v) meatball(g, x1 - 30, top - dy * 0.6, 34, 5);
    }, 1.2);
  }
  function blanket(v) {   // a checked picnic blanket with a basket, bread, cheese, a jar of sauce
    const col = [CORAL, TEAL, GOLD][v];
    return padBake("blanket" + v, 30, 0, 520, 260, (g) => {
      shadow(g, 260, 236, 240, 18);
      g.save(); g.translate(260, 200); g.transform(1, 0, -0.35, 0.42, 0, 0); checks(g, -230, -120, 460, 240, 8, col); g.restore();
      // the basket
      rr(g, 90, 110, 140, 90, 18); fs(g, "#e2b071", 6);
      g.save(); rr(g, 90, 110, 140, 90, 18); g.clip(); g.strokeStyle = "#c68e4e"; g.lineWidth = 5; for (let y = 124; y < 200; y += 18) { g.beginPath(); g.moveTo(90, y); g.lineTo(230, y); g.stroke(); } g.restore();
      g.beginPath(); g.moveTo(104, 116); g.quadraticCurveTo(160, 30, 216, 116); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = "#e2b071"; g.lineWidth = 7; g.stroke();
      checks(g, 100, 98, 120, 26, 6, col);
      // a baguette, a cheese wedge, a jar of sauce, a meatball on a plate
      g.save(); g.translate(300, 150); g.rotate(-0.25); rr(g, -80, -18, 160, 36, 18); fs(g, BREAD, 5); for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(k * 28 - 8, -12); g.lineTo(k * 28 + 8, 10); g.strokeStyle = BREADL; g.lineWidth = 5; g.stroke(); } g.restore();
      g.beginPath(); g.moveTo(380, 196); g.lineTo(470, 196); g.lineTo(470, 150); g.closePath(); fs(g, CHEESE, 5); circ(g, 448, 180, 7); g.fillStyle = CHEESEH; g.fill();
      rr(g, 400, 100, 44, 56, 10); fs(g, SAUCE, 5); rr(g, 396, 92, 52, 16, 6); fs(g, v === 1 ? CORAL : TEAL, 4);
      ell(g, 200, 222, 46, 12); fs(g, CREAM, 4); meatball(g, 200, 208, 18, 3.5);
    });
  }
  function pot() {   // a giant copper pasta pot on a little stove, spaghetti spilling over, a big wooden spoon
    return bake(560, 620, (g) => {
      shadow(g, 280, 612, 240, 12);
      rr(g, 120, 520, 320, 90, 14); fs(g, "#8d8fa0", 7);
      for (const x of [170, 250, 330, 410]) { ell(g, x - 10, 566, 18, 12); g.fillStyle = "#ffb24a"; g.fill(); }
      // the pot
      g.beginPath(); g.moveTo(80, 220); g.lineTo(480, 220); g.lineTo(456, 520); g.quadraticCurveTo(280, 560, 104, 520); g.closePath(); fs(g, "#e7956a", 9);
      g.save(); g.beginPath(); g.moveTo(80, 220); g.lineTo(480, 220); g.lineTo(456, 520); g.quadraticCurveTo(280, 560, 104, 520); g.closePath(); g.clip();
      g.fillStyle = "#cf7a52"; g.fillRect(360, 200, 140, 360); g.fillStyle = "rgba(255,255,255,.28)"; g.fillRect(120, 200, 40, 360);
      g.restore();
      for (const s of [-1, 1]) { rr(g, 280 + s * 236 - 30, 260, 60, 30, 14); fs(g, "#cf7a52", 6); }
      rr(g, 60, 196, 440, 44, 20); fs(g, "#f0a87a", 8);
      // the sauce and the spaghetti piled up and spilling over the rim
      ell(g, 280, 206, 200, 30); fs(g, SAUCE, 5);
      g.strokeStyle = PASTA; g.lineCap = "round";
      for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(110 + k * 52, 206); g.bezierCurveTo(130 + k * 50, 120 - (k % 3) * 20, 210 + k * 30, 140, 160 + k * 46, 200); g.lineWidth = 16; g.strokeStyle = O; g.stroke(); g.lineWidth = 9; g.strokeStyle = PASTA; g.stroke(); }
      for (const x of [110, 300, 430]) { g.beginPath(); g.moveTo(x, 214); g.bezierCurveTo(x - 20, 260, x + 16, 300, x - 4, 340); g.lineWidth = 16; g.strokeStyle = O; g.stroke(); g.lineWidth = 9; g.strokeStyle = PASTA; g.stroke(); }
      meatball(g, 230, 150, 34, 5); meatball(g, 320, 166, 28, 5);
      g.save(); g.translate(400, 120); g.rotate(0.5); rr(g, -14, -130, 28, 200, 12); fs(g, WOOD, 6); ell(g, 0, 90, 34, 46); fs(g, WOOD, 6); g.restore();
      words(g, "Pasta!", 280, 400, 240, 70, CREAM);
    });
  }
  function lamp() {   // a breadstick lamp post with a round cream lamp
    // (prop audit) a fat grissino post: a lump of dough at its foot, a twisted section, sesame seeds, a lighter sunlit
    // side; on top a brass candle lantern after house/js/props.js "lantern" (its pyramid roof, finial and ring, glazed
    // panes, a candle, a base tray), no glow
    return bake(120, 560, (g) => {
      shadow(g, 60, 554, 48, 5);
      const stick = () => rr(g, 41, 150, 38, 380, 19);
      stick(); g.fillStyle = BREAD; g.fill();
      g.save(); stick(); g.clip();
      g.fillStyle = BREADL; g.fillRect(41, 150, 12, 380);   // the sunlit left side
      g.fillStyle = BREADD; g.fillRect(68, 150, 12, 380);   // the shaded right
      for (let y = 250; y < 380; y += 22) { g.beginPath(); g.moveTo(40, y + 14); g.quadraticCurveTo(60, y + 2, 80, y - 10); g.lineTo(80, y - 2); g.quadraticCurveTo(60, y + 10, 40, y + 22); g.closePath(); g.fillStyle = BREADD; g.fill(); }   // the twist
      for (const [x, y] of [[52, 176], [64, 196], [56, 222], [68, 236], [50, 404], [62, 420], [54, 448], [66, 468], [52, 494], [64, 512], [58, 390], [60, 204]]) { ell(g, x, y, 3.2, 5.2, 0.4); g.fillStyle = "#fff3d6"; g.fill(); }
      g.restore();
      stick(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      // the dough foot
      g.beginPath(); g.moveTo(18, 552); g.quadraticCurveTo(22, 520, 44, 516); g.quadraticCurveTo(60, 508, 76, 516); g.quadraticCurveTo(98, 520, 102, 552); g.closePath(); fs(g, "#f7dcae", 5);
      g.beginPath(); g.moveTo(66, 524); g.quadraticCurveTo(88, 528, 92, 546); g.strokeStyle = "#e7bf84"; g.lineWidth = 5; g.stroke();
      // the lantern: base tray and drop, glass, candle, brass posts, roof, finial, ring
      g.beginPath(); g.moveTo(32, 128); g.lineTo(88, 128); g.lineTo(80, 146); g.lineTo(40, 146); g.closePath(); fs(g, "#c9a050", 5);
      g.beginPath(); g.moveTo(66, 130); g.lineTo(86, 130); g.lineTo(79, 144); g.lineTo(62, 144); g.closePath(); g.fillStyle = "#a8823a"; g.fill();
      rr(g, 36, 66, 48, 62, 3); fs(g, "#b9d6d3", 5);
      g.fillStyle = "#9cc0bc"; g.fillRect(66, 68, 16, 58);
      rr(g, 53, 98, 14, 28, 2); fs(g, "#f5ecd6", 3.5);
      g.beginPath(); g.moveTo(60, 76); g.bezierCurveTo(53, 84, 53, 92, 56, 95); g.quadraticCurveTo(60, 99, 64, 95); g.bezierCurveTo(67, 92, 67, 84, 60, 76); g.closePath(); fs(g, "#e8a33a", 3);
      ell(g, 60, 90, 3, 4.5); g.fillStyle = "#fff3d6"; g.fill();
      for (const x of [43, 77]) { g.beginPath(); g.moveTo(x, 68); g.lineTo(x, 126); g.strokeStyle = "#a8823a"; g.lineWidth = 5; g.stroke(); }
      rr(g, 28, 56, 64, 12, 4); fs(g, "#a8823a", 5);
      g.beginPath(); g.moveTo(32, 57); g.lineTo(52, 32); g.lineTo(68, 32); g.lineTo(88, 57); g.closePath(); fs(g, "#c9a050", 5);
      g.beginPath(); g.moveTo(62, 33); g.lineTo(68, 33); g.lineTo(86, 55); g.lineTo(72, 55); g.closePath(); g.fillStyle = "#a8823a"; g.fill();
      g.beginPath(); g.moveTo(51, 40); g.lineTo(40, 53); g.strokeStyle = "#e0bd72"; g.lineWidth = 3.5; g.stroke();
      rr(g, 52, 22, 16, 12, 3); fs(g, "#c9a050", 4);
      circ(g, 60, 13, 7); g.strokeStyle = O; g.lineWidth = 4.5; g.stroke();
    });
  }
  function bunting(f) {   // picnic bunting over the road: little checked pennants on a rope between breadstick posts
    return bake(1200, 560, (g) => {
      for (const x of [30, 1170]) { ell(g, x, 554, 26, 5); g.fillStyle = "rgba(90,60,40,.14)"; g.fill(); rr(g, x - 14, 40, 28, 518, 14); fs(g, BREAD, 6); circ(g, x, 34, 16); fs(g, "#ff5a48", 4.5); }
      const sag = [70, 78, 74][f];
      const yAt = (x) => 54 + Math.sin((x - 30) / 1140 * Math.PI) * sag;
      g.beginPath(); for (let x = 30; x <= 1170; x += 20) g.lineTo(x, yAt(x)); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      const cols = [CORAL, GOLD, TEAL, SPIN, "#ff9fc4"];
      for (let i = 0; i < 16; i++) {
        const x = 70 + i * 68, y = yAt(x), sw = [0, 8, -7][(f + i) % 3], tri = () => { g.beginPath(); g.moveTo(x - 25, y); g.lineTo(x + 25, yAt(x + 25)); g.lineTo(x + sw, y + 60); g.closePath(); };
        tri(); g.fillStyle = CREAM; g.fill();
        g.save(); tri(); g.clip(); g.fillStyle = cols[i % 5]; g.globalAlpha = 0.7;
        for (let k = -3; k < 4; k += 2) g.fillRect(x + k * 8, y - 4, 8, 70);
        for (let k = 0; k < 8; k += 2) g.fillRect(x - 30, y + k * 8, 60, 8);
        g.restore(); tri(); g.strokeStyle = O; g.lineWidth = 4.5; g.stroke();
      }
    }, 1);
  }
  function signBoard(a, b, w, h, deco) {
    return padBake(null, 0, 36, w, h, (g) => {
      shadow(g, w / 2, h - 6, w * 0.42, 6);
      for (const x of [w * 0.22, w * 0.78]) { rr(g, x - 9, h * 0.4, 18, h * 0.6 - 4, 8); fs(g, BREAD, 5); }
      rr(g, 12, 18, w - 24, h * 0.52, 22); fs(g, CREAM, 7);
      g.save(); rr(g, 12, 18, w - 24, h * 0.52, 22); g.clip(); g.fillStyle = CORAL; g.fillRect(12, 18, w, 16); g.restore();
      rr(g, 12, 18, w - 24, h * 0.52, 22); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      words(g, a, w / 2, 18 + h * 0.2, w - 70, h * 0.14, O);
      if (b) words(g, b, w / 2, 18 + h * 0.38, w - 80, h * 0.11, SAUCED);
      if (deco) deco(g);
    });
  }
  function cwheel() {   // a giant cheese wheel lying in the meadow, one slice cut out to show the holes
    return bake(520, 320, (g) => {
      shadow(g, 260, 300, 240, 16);
      g.beginPath(); g.ellipse(260, 210, 230, 90, 0, 0, Math.PI); g.lineTo(30, 130); g.ellipse(260, 130, 230, 90, 0, Math.PI, 0, true); g.closePath(); fs(g, CHEESED, 8);
      ell(g, 260, 130, 230, 90); fs(g, CHEESE, 8);
      g.beginPath(); g.moveTo(260, 130); g.lineTo(440, 74); g.ellipse(260, 130, 230, 90, -0.33, -0.33, 0.25); g.closePath(); fs(g, "#ffe680", 6);
      g.beginPath(); g.moveTo(260, 130); g.lineTo(486, 152); g.lineTo(486, 230); g.lineTo(260, 210); g.closePath(); fs(g, "#ffe680", 6);
      for (const [x, y, r] of [[330, 180, 16], [420, 200, 12], [300, 160, 9], [380, 170, 8]]) { ell(g, x, y, r, r * 0.8); g.fillStyle = CHEESEH; g.fill(); }
      for (const [x, y, r] of [[160, 110, 18], [230, 160, 14], [120, 150, 10]]) { ell(g, x, y, r, r * 0.55); g.fillStyle = "#f6c23e"; g.fill(); }
    });
  }
  // a cheese wedge sitting flat (prop audit: a solid 3D wedge, not a flat trapezoid): the top cut face in the lightest
  // tone, the side cut face in front in the mid tone with holes (each with a light lower lip), the rind at the thick end
  // in the darkest, two holes bitten into the top edge, a crumb and a basil sprig by it. v 0 point left; v 1 lower and
  // longer, point right
  const WEDGE = [{ t: [24, 108], a: [200, 136], b: [232, 72], H: 48, crumb: [236, 180], sprig: [10, 184, -0.5] },
    { t: [238, 128], a: [68, 146], b: [34, 96], H: 38, crumb: [24, 180], sprig: [250, 184, -2.6] }];
  function wedge(v) {
    const W = WEDGE[v], [tx, ty] = W.t, [ax, ay] = W.a, [bx, by] = W.b, H = W.H;
    return bake(260, 200, (g) => {
      shadow(g, 130, 189, 118, 9);
      const rindBulge = v ? -14 : 14;
      const rind = () => { g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo((ax + bx) / 2 + rindBulge, (ay + by) / 2, bx, by); g.lineTo(bx, by + H); g.quadraticCurveTo((ax + bx) / 2 + rindBulge, (ay + by) / 2 + H, ax, ay + H); g.closePath(); };
      const front = () => { g.beginPath(); g.moveTo(tx, ty); g.lineTo(ax, ay); g.lineTo(ax, ay + H); g.lineTo(tx, ty + H); g.closePath(); };
      const top = () => { g.beginPath(); g.moveTo(tx, ty); g.lineTo(ax, ay); g.quadraticCurveTo((ax + bx) / 2 + rindBulge, (ay + by) / 2, bx, by); g.closePath(); };
      const hole = (x, y, r, sq) => {
        ell(g, x, y, r, r * sq); g.fillStyle = CHEESEH; g.fill();
        g.save(); ell(g, x, y, r, r * sq); g.clip(); ell(g, x + r * 0.15, y + r * sq * 0.95, r * 0.95, r * sq * 0.55); g.fillStyle = "#ffe680"; g.fill(); g.restore();
      };
      // the rind: dark, a waxy band along it
      rind(); fs(g, CHEESED, 6);
      g.save(); rind(); g.clip(); g.beginPath(); g.moveTo(ax, ay + H * 0.3); g.quadraticCurveTo((ax + bx) / 2 + rindBulge, (ay + by) / 2 + H * 0.3, bx, by + H * 0.3); g.strokeStyle = CHEESEH; g.lineWidth = 6; g.stroke(); g.restore();
      rind(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      // the front cut face with its holes
      front(); g.fillStyle = CHEESE; g.fill();
      g.save(); front(); g.clip();
      const F = (p, q) => [lerp(tx, ax, p), lerp(ty, ay, p) + H * q];
      for (const [p, q, r] of [[0.32, 0.55, 11], [0.58, 0.42, 14], [0.8, 0.68, 10], [0.14, 0.7, 7], [0.46, 0.86, 7]]) { const [x, y] = F(p, q); hole(x, y, r, 0.8); }
      g.restore();
      front(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      // the top face, the lightest; squashed holes on it, two bites out of its front edge
      top(); g.fillStyle = "#fff0a0"; g.fill();
      g.save(); top(); g.clip();
      for (const [p, s, r] of [[0.55, 0.45, 12], [0.8, 0.3, 8], [0.75, 0.7, 7]]) hole(lerp(tx, lerp(ax, bx, s), p), lerp(ty, lerp(ay, by, s), p), r, 0.45);
      g.restore();
      top(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      for (const p of [0.36, 0.7]) {
        const x = lerp(tx, ax, p), y = lerp(ty, ay, p);
        g.save(); front(); g.clip(); ell(g, x, y, 10, 8); g.fillStyle = CHEESEH; g.fill(); g.restore();
        g.save(); top(); g.clip(); ell(g, x, y, 10, 5); g.fillStyle = CHEESEH; g.fill(); g.restore();
        g.beginPath(); g.ellipse(x, y, 10, 8, 0, 0.1, Math.PI - 0.1); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      }
      // a crumb of cheese and a basil sprig on the ground
      const [cx, cy] = W.crumb; g.beginPath(); g.moveTo(cx - 12, cy + 6); g.lineTo(cx + 12, cy + 6); g.lineTo(cx + 4, cy - 8); g.closePath(); fs(g, "#fff0a0", 4);
      g.beginPath(); g.moveTo(cx - 12, cy + 6); g.lineTo(cx + 12, cy + 6); g.lineTo(cx + 12, cy + 12); g.lineTo(cx - 12, cy + 12); g.closePath(); fs(g, CHEESE, 4);
      const [sx, sy, sa] = W.sprig; leafShape(g, sx, sy, 34, 12, sa, BASIL, 4); leafShape(g, sx + (v ? -4 : 4), sy, 26, 10, sa + (v ? 0.7 : -0.7), BASILL, 4);
    });
  }
  function mount() {   // Meatball Mountain: a great heap of meatballs, sauce running down, a parmesan snowcap, a basil flag
    return padBake("mmount", 50, 0, 1400, 900, (g) => {
      // (prop audit: it read as a volcano of beads) fewer, bigger meatballs on a dark meaty mound (so the gaps between
      // them are a mid-tone shadow, never sky), a ladle of sauce on top with a clear swirl and fat drips, parmesan
      // shavings, a basil sprig and a little flag on a breadstick
      seed = 21;   // the old layout's rnd() calls, kept so the bakes after this one draw the same
      for (let row = 0; row < 9; row++) { const half = 640 - row * 66; for (let x = 700 - half; x <= 700 + half; x += 118) { rnd(); rnd(); rnd(); } }
      let ls = 57; const lr = () => ((ls = (ls * 9301 + 49297) % 233280) / 233280);
      g.beginPath(); g.moveTo(40, 900); g.bezierCurveTo(120, 640, 420, 300, 600, 200); g.quadraticCurveTo(700, 150, 800, 200); g.bezierCurveTo(980, 300, 1280, 640, 1360, 900); g.closePath(); fs(g, "#7d3f24", 6);
      const balls = [], rows = [[830, 600, 112], [700, 500, 108], [574, 390, 104], [452, 290, 100], [336, 196, 96], [226, 100, 92]];
      rows.forEach(([y, half, r], row) => { const n = Math.max(1, Math.round(half * 2 / (r * 1.62))); for (let k = 0; k <= n; k++) { const x = 700 - half + (half * 2) * (n ? k / n : 0.5); balls.push([x + (lr() - 0.5) * 26, y + (lr() - 0.5) * 22, r * (0.9 + lr() * 0.18)]); } });
      balls.push([700, 150, 86]);
      balls.sort((a, b) => a[1] - b[1]);
      for (const [x, y, r] of balls) meatball(g, x, y, r, 7);
      // the sauce: a cap over the top, fat drips running down between the balls, then the swirl
      const SAUCEM = "#f0673f";
      const cap = () => {
        g.beginPath(); g.moveTo(500, 270);
        for (const [x, len] of [[540, 70], [600, 150], [662, 60], [720, 190], [790, 90], [850, 130], [900, 50]]) { g.lineTo(x - 24, 280); g.bezierCurveTo(x - 26, 280 + len * 0.7, x - 20, 280 + len, x, 280 + len); g.bezierCurveTo(x + 20, 280 + len, x + 26, 280 + len * 0.7, x + 24, 280); }
        g.lineTo(920, 270); g.bezierCurveTo(900, 150, 800, 84, 700, 84); g.bezierCurveTo(600, 84, 500, 150, 500, 270); g.closePath();
      };
      cap(); g.fillStyle = SAUCE; g.fill();
      g.save(); cap(); g.clip();
      g.beginPath(); g.moveTo(720, 92); g.bezierCurveTo(840, 110, 890, 200, 880, 300); g.lineTo(960, 500); g.lineTo(960, 60); g.closePath(); g.fillStyle = SAUCED; g.fill();   // the cap's shaded right
      g.restore();
      cap(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      // the swirl: a big lighter spiral ribbon on the cap
      g.save(); cap(); g.clip();
      g.beginPath(); for (let a = 0; a < Math.PI * 2 * 2.1; a += 0.08) { const r = 8 + a * 8.4; g.lineTo(700 + Math.cos(a) * r * 1.5, 190 + Math.sin(a) * r * 0.62); }
      g.strokeStyle = SAUCEM; g.lineWidth = 24; g.stroke(); g.strokeStyle = SAUCEL; g.lineWidth = 9; g.stroke();
      g.restore();
      // parmesan shavings sprinkled on the sauce
      for (const [x, y, a] of [[586, 220, 0.4], [640, 150, -0.3], [780, 140, 0.9], [830, 220, -0.6], [700, 252, 0.2], [560, 262, 1.2], [870, 256, 0.5]]) { g.save(); g.translate(x, y); g.rotate(a); rr(g, -18, -7, 36, 14, 6); fs(g, "#fff6dc", 4); g.restore(); }
      // the flag on a breadstick, a basil sprig at its foot
      rr(g, 693, 10, 16, 150, 8); fs(g, BREAD, 5);
      g.beginPath(); g.moveTo(709, 22); g.quadraticCurveTo(780, 14, 846, 42); g.quadraticCurveTo(780, 70, 709, 76); g.closePath(); fs(g, CORAL, 6);
      g.beginPath(); g.moveTo(722, 48); g.quadraticCurveTo(774, 42, 816, 44); g.strokeStyle = "#e0655a"; g.lineWidth = 6; g.stroke();
      for (const [a, len, col] of [[-2.5, 96, BASIL], [-0.5, 90, BASILL], [-1.6, 70, BASIL]]) leafShape(g, 700, 152, len, len * 0.36, a, col, 6);
    }, 1);
  }
  function mball() { return bake(200, 200, (g) => meatball(g, 100, 100, 90, 7)); }
  function mpile() {   // a little heap of meatballs in a puddle of sauce
    return bake(300, 200, (g) => {
      ell(g, 150, 178, 140, 22); fs(g, SAUCE, 6);
      for (const [x, y, r] of [[90, 140, 44], [200, 144, 42], [146, 96, 44]]) meatball(g, x, y, r, 5.5);
    });
  }
  function umbrella() {   // a picnic umbrella over a little blanket
    return bake(440, 520, (g) => {
      shadow(g, 220, 500, 200, 14);
      g.save(); g.translate(220, 470); g.transform(1, 0, -0.3, 0.4, 0, 0); checks(g, -170, -90, 340, 180, 6, CORAL); g.restore();
      rr(g, 212, 120, 16, 360, 8); fs(g, WOOD, 5);
      const cols = [CORAL, CREAM];
      for (let k = 0; k < 6; k++) {
        const a0 = Math.PI + k * Math.PI / 6, a1 = a0 + Math.PI / 6;
        g.beginPath(); g.moveTo(220, 60); g.lineTo(220 + Math.cos(a0) * 200, 160 + Math.sin(a0) * 40); g.quadraticCurveTo(220 + Math.cos((a0 + a1) / 2) * 190, 196, 220 + Math.cos(a1) * 200, 160 + Math.sin(a1) * 40); g.closePath(); fs(g, cols[k % 2], 6);
      }
      circ(g, 220, 56, 12); fs(g, GOLD, 4);
      meatball(g, 330, 440, 26, 4);
    });
  }
  // a fusilli tree in one of three pasta colours (plain, spinach, tomato); f is the twist's frame (it slowly turns)
  const FUS = [[PASTA, PASTAD, PASTAL], [SPIN, SPIND, "#d8f2a8"], [TOMP, TOMPD, "#ffd2b8"]];
  function fusilli(v, f) {
    const [col, dk, lt] = FUS[v], h = [620, 560, 600][v];
    return bake(300, h, (g) => {
      shadow(g, 150, h - 8, 90, 10);
      rr(g, 136, h * 0.7, 28, h * 0.3 - 8, 12); fs(g, BREAD, 6);
      for (const a of [-2.7, -0.45]) leafShape(g, 150, h - 14, 44, 15, a, BASIL, 4);
      fusilliTwist(g, 150, 24, h * 0.76, [118, 126, 110][v], col, dk, lt, f / 3);
    });
  }
  function basil() {   // a basil bush: big glossy leaves
    return bake(300, 230, (g) => {
      shadow(g, 150, 222, 120, 9);
      seed = 41;
      for (let k = 0; k < 13; k++) { const a = -Math.PI * (0.12 + 0.76 * (k / 12)), len = 90 + rnd() * 40; leafShape(g, 150 + Math.cos(a) * 20, 214, len, len * 0.36, a + (rnd() - 0.5) * 0.3, k % 3 ? BASIL : BASILL, 5); }
      for (let k = 0; k < 5; k++) { const a = -Math.PI * (0.3 + 0.4 * (k / 4)); leafShape(g, 150, 200, 70, 26, a, BASILD, 4.5); }
    });
  }
  function bows(v) {   // bow-tie (farfalle) flowers on stems: pinched in the middle, ruffled ends
    const cols = [[PASTA, PASTAD], [SPIN, SPIND], ["#ffa6c0", "#f080a2"]];
    return padBake("bows" + v, 40, 12, 320, 250, (g) => {
      shadow(g, 160, 242, 130, 8);
      seed = 61 + v * 7;
      const heads = [];
      for (let k = 0; k < 5; k++) heads.push([50 + k * 55 + (rnd() - 0.5) * 20, 60 + rnd() * 70, cols[(k + v) % 3]]);
      for (const [x, y] of heads) { g.beginPath(); g.moveTo(x, y + 20); g.quadraticCurveTo(x + 8, 180, 160 + (x - 160) * 0.4, 240); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = BASIL; g.lineWidth = 4.5; g.stroke(); }
      for (const [x] of heads) leafShape(g, 160 + (x - 160) * 0.5, 210, 46, 16, x < 160 ? -2.6 : -0.5, BASIL, 4);
      for (const [x, y, [c, d]] of heads) {
        for (const s of [-1, 1]) {
          g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + s * 18, y - 30, x + s * 40, y - 24); g.lineTo(x + s * 44, y + 24); g.quadraticCurveTo(x + s * 18, y + 30, x, y); g.closePath(); fs(g, c, 4.5);
          g.beginPath(); g.moveTo(x + s * 40, y - 22); g.lineTo(x + s * 44, y + 22); g.strokeStyle = d; g.lineWidth = 5; g.stroke();
        }
        circ(g, x, y, 9); fs(g, d, 4);
      }
    });
  }
  function tomato() {   // a tomato vine on a stake
    return bake(200, 400, (g) => {
      shadow(g, 100, 392, 70, 7);
      rr(g, 92, 30, 16, 362, 6); fs(g, WOOD, 5);
      g.beginPath(); g.moveTo(100, 390); g.bezierCurveTo(60, 300, 140, 220, 90, 140); g.bezierCurveTo(70, 100, 120, 70, 100, 40); g.strokeStyle = O; g.lineWidth = 11; g.stroke(); g.strokeStyle = BASILD; g.lineWidth = 6; g.stroke();
      for (const [x, y, a] of [[80, 320, -2.6], [120, 260, -0.5], [76, 190, -2.4], [118, 120, -0.6], [96, 70, -1.8]]) leafShape(g, x, y, 50, 18, a, BASIL, 4);
      for (const [x, y, r] of [[60, 250, 26], [140, 190, 24], [64, 120, 22], [138, 300, 22]]) { circ(g, x, y, r); fs(g, "#ff5a48", 5); ell(g, x - r * 0.35, y - r * 0.35, r * 0.25, r * 0.16, -0.6); g.fillStyle = "rgba(255,255,255,.5)"; g.fill(); g.beginPath(); g.moveTo(x - 8, y - r + 2); g.lineTo(x, y - r - 6); g.lineTo(x + 8, y - r + 2); g.strokeStyle = BASILD; g.lineWidth = 4; g.stroke(); }
    });
  }
  function penne() {   // a penne fence: upright penne posts (cut on the slant), penne rails
    return bake(320, 150, (g) => {
      const tube = (x, y, w, h, vert) => {
        g.beginPath();
        if (vert) { g.moveTo(x, y + 10); g.lineTo(x + w, y); g.lineTo(x + w, y + h); g.lineTo(x, y + h); }
        else { g.moveTo(x + 10, y); g.lineTo(x + w, y); g.lineTo(x + w - 10, y + h); g.lineTo(x, y + h); }
        g.closePath(); fs(g, PASTA, 5);
        g.save(); g.clip(); g.strokeStyle = PASTAD; g.lineWidth = 3;
        if (vert) for (let k = x + 6; k < x + w; k += 8) { g.beginPath(); g.moveTo(k, y); g.lineTo(k, y + h); g.stroke(); }
        else for (let k = y + 5; k < y + h; k += 7) { g.beginPath(); g.moveTo(x, k); g.lineTo(x + w, k); g.stroke(); }
        g.restore();
      };
      tube(8, 46, 304, 22, false); tube(8, 92, 304, 20, false);
      for (const x of [10, 150, 290]) tube(x - 10, 24, 22, 124, true);
    });
  }
  function bubble(f) {   // a sauce bubble rising and popping (4 frames)
    return bake(140, 90, (g) => {
      if (f < 3) { const r = [14, 24, 32][f]; ell(g, 70, 80 - r * 0.7, r, r * 0.8); fs(g, SAUCEL, 4); ell(g, 64 - r * 0.3, 76 - r, r * 0.25, r * 0.15, -0.5); g.fillStyle = "rgba(255,255,255,.6)"; g.fill(); }
      else { g.beginPath(); g.ellipse(70, 78, 50, 10, 0, 0, Math.PI * 2); g.strokeStyle = SAUCEL; g.lineWidth = 5; g.stroke(); for (const [x, y] of [[26, 52], [110, 48], [70, 36]]) { circ(g, x, y, 6); fs(g, SAUCEL, 3); } }
    });
  }

  // ---------- Mr. Picky round 1 (picky-f): a fuller picnic midground and two drying-rack arches ----------
  // a tagliatelle ribbon hanging off a pole: a wavy flat noodle, its edges rippled, a ridge down the middle
  function ribbon(g, x, y0, len, wid, col, dk, sw, ph) {
    const pts = [];
    for (let k = 0; k <= 12; k++) { const q = k / 12; pts.push([x + Math.sin(q * 5 + ph) * wid * 0.35 + sw * q * q, y0 + q * len]); }
    g.beginPath(); pts.forEach(([px, py], n) => (n ? g.lineTo(px - wid / 2, py) : g.moveTo(px - wid / 2, py)));
    for (let k = pts.length - 1; k >= 0; k--) g.lineTo(pts[k][0] + wid / 2, pts[k][1]);
    g.closePath(); fs(g, col, Math.max(3, wid * 0.16));
    g.beginPath(); pts.forEach(([px, py], n) => (n ? g.lineTo(px, py) : g.moveTo(px, py + 6))); g.strokeStyle = dk; g.lineWidth = Math.max(2, wid * 0.12); g.stroke();
  }
  // a ribbon draped over a pole: a U of noodle hanging between two points
  function drape(g, xa, xb, y, sag, wid, col, dk) {
    const path = () => { g.beginPath(); g.moveTo(xa, y); g.bezierCurveTo(xa - 6, y + sag * 1.3, xb + 6, y + sag * 1.3, xb, y); };
    path(); g.strokeStyle = O; g.lineWidth = wid + 8; g.stroke();
    path(); g.strokeStyle = col; g.lineWidth = wid; g.stroke();
    path(); g.strokeStyle = dk; g.lineWidth = Math.max(2, wid * 0.14); g.stroke();
  }
  const NOOD = [[PASTA, PASTAD], [SPIN, SPIND], [TOMP, TOMPD], [PASTAL, PASTA]];
  // THE PASTA DRYING RACK over the road (1400 x 1000, at 1; 2 frames, the ribbons swinging): two wooden A-frame ladders,
  // a rolling-pin cross pole on top with fresh tagliatelle draped along it in three colours, longer ribbons hanging off
  // the ladders' rungs, a "Fresh Pasta" board hanging in the middle, a basil sprig and a cherry tomato on each post
  function rack(f) {
    return bake(1400, 1000, (g) => {
      const sw = f ? 10 : -10;
      for (const x of [90, 1310]) {   // the A-frames: two splayed legs each, rungs between, ribbons on the rungs
        ell(g, x, 990, 120, 9); g.fillStyle = "rgba(90,50,30,.16)"; g.fill();
        for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + s * 72, 990); g.lineTo(x + s * 14, 140); g.strokeStyle = O; g.lineWidth = 34; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 22; g.stroke(); g.strokeStyle = "rgba(255,255,255,.25)"; g.lineWidth = 5; g.beginPath(); g.moveTo(x + s * 72 - 5, 980); g.lineTo(x + s * 14 - 5, 150); g.stroke(); }
        for (const y of [380, 600, 820]) {
          const hw = 14 + (y - 140) / 850 * 58;
          g.beginPath(); g.moveTo(x - hw, y); g.lineTo(x + hw, y); g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = WOODD; g.lineWidth = 12; g.stroke();
          if (y < 800) for (let k = 0; k < 3; k++) { const [c, d] = NOOD[(k + y / 220 + (x > 700 ? 1 : 0)) % 4 | 0]; ribbon(g, x - hw * 0.7 + k * hw * 0.7, y + 4, 130 + k * 26, 22, c, d, sw * 0.6, k + y); }
        }
        for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(x - 20 + k * 2, 170 + k * 4); g.lineTo(x + 26 - k * 2, 176 + k * 4); g.strokeStyle = "rgba(120,70,40,.25)"; g.lineWidth = 2; g.stroke(); }
        circ(g, x, 112, 34); fs(g, "#ff5a48", 6); ell(g, x - 11, 101, 10, 6, -0.5); g.fillStyle = "rgba(255,255,255,.5)"; g.fill();
        for (const a of [-2.3, -1.6, -0.9]) leafShape(g, x, 82, 40, 13, a, BASIL, 4);
      }
      // the rolling-pin cross pole, its handles past the posts
      rr(g, 40, 132, 1320, 40, 20); fs(g, BREADL, 7);
      for (const x of [40, 1290]) { rr(g, x, 138, 70, 28, 14); fs(g, WOOD, 6); }
      g.beginPath(); g.moveTo(120, 142); g.lineTo(1280, 142); g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 6; g.stroke();
      // the tagliatelle draped along the pole: U-loops in three colours, a few long tails
      seed = 71 + f;
      for (let k = 0; k < 15; k++) {
        const xa = 150 + k * 74, [c, d] = NOOD[k % 4], sag = 70 + ((k * 37) % 5) * 22;
        drape(g, xa, xa + 62, 168, sag, 18, c, d);
      }
      for (const [x, len, v] of [[200, 330, 0], [330, 250, 2], [1070, 260, 1], [1200, 340, 3]]) { const [c, d] = NOOD[v]; ribbon(g, x, 166, len, 24, c, d, sw, x); }
      // the board hanging in the middle on two noodles
      for (const x of [600, 800]) { g.beginPath(); g.moveTo(x, 170); g.lineTo(x + sw * 0.4, 290); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.strokeStyle = PASTA; g.lineWidth = 5; g.stroke(); }
      g.save(); g.translate(700 + sw * 0.4, 288); g.rotate(sw * 0.002);
      rr(g, -170, 0, 340, 96, 22); fs(g, CREAM, 7);
      g.save(); rr(g, -170, 0, 340, 96, 22); g.clip(); g.fillStyle = CORAL; g.fillRect(-170, 0, 340, 16); g.restore();
      rr(g, -170, 0, 340, 96, 22); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      words(g, "Fresh Pasta", 0, 56, 290, 46, O);
      g.restore();
    }, 1);
  }
  // A GIANT FORK planted handle-down in a mound of parmesan, a great twirl of spaghetti round its tines, strands dangling,
  // sauce dripping, a meatball on top (360 x 1000, at 1.5)
  function fork() {
    return bake(360, 1000, (g) => {
      shadow(g, 180, 990, 150, 10);
      // the handle (silver, a gold band), going down into the mound
      rr(g, 160, 380, 40, 600, 18); fs(g, "#cfd3dc", 6);
      g.fillStyle = "#a9afbd"; g.fillRect(184, 386, 12, 590); g.fillStyle = "rgba(255,255,255,.7)"; g.fillRect(168, 400, 6, 560);
      rr(g, 150, 540, 60, 30, 10); fs(g, GOLD, 5);
      // the neck and the tines (mostly hidden in the twirl)
      g.beginPath(); g.moveTo(150, 390); g.quadraticCurveTo(110, 330, 106, 250); g.lineTo(254, 250); g.quadraticCurveTo(250, 330, 210, 390); g.closePath(); fs(g, "#cfd3dc", 6);
      for (const x of [112, 162, 212, 246]) { rr(g, x - 6, 70, 22, 190, 11); fs(g, "#dfe3ea", 5); }
      // the twirl: loops of spaghetti wound round, back strands darker, front strands light
      for (let k = 0; k < 16; k++) {
        const y = 110 + k * 13, rx = 118 - Math.abs(k - 8) * 3, back = k % 2;
        g.beginPath(); g.ellipse(180, y, rx, 26, (k % 3 - 1) * 0.06, back ? Math.PI : 0, back ? Math.PI * 2 : Math.PI);
        g.strokeStyle = O; g.lineWidth = 15; g.stroke(); g.strokeStyle = back ? PASTAD : PASTA; g.lineWidth = 9; g.stroke();
      }
      for (const [x, len] of [[80, 220], [250, 280], [150, 170], [290, 150]]) { g.beginPath(); g.moveTo(x, 280); g.bezierCurveTo(x - 20, 280 + len * 0.4, x + 30, 280 + len * 0.7, x + 4, 280 + len); g.strokeStyle = O; g.lineWidth = 15; g.stroke(); g.strokeStyle = PASTA; g.lineWidth = 9; g.stroke(); }
      // sauce over the top, dripping, a meatball and a basil leaf
      g.beginPath(); g.moveTo(70, 120); g.quadraticCurveTo(180, 40, 292, 118);
      for (const [x, d] of [[270, 50], [220, 90], [170, 40], [120, 70], [86, 30]]) { g.lineTo(x + 14, 122); g.quadraticCurveTo(x, 122 + d * 1.4, x - 14, 124); }
      g.closePath(); fs(g, SAUCE, 6);
      meatball(g, 182, 66, 48, 5);
      leafShape(g, 206, 44, 60, 19, -0.25, BASIL, 4.5);
      // the mound of grated parmesan round its foot
      g.beginPath(); g.moveTo(40, 992); g.quadraticCurveTo(80, 900, 180, 890); g.quadraticCurveTo(280, 900, 320, 992); g.closePath(); fs(g, CREAM, 6);
      seed = 93; for (let k = 0; k < 26; k++) { const x = 70 + rnd() * 220, y = 910 + rnd() * 70; g.save(); g.translate(x, y); g.rotate(rnd() * 3); rr(g, -9, -2.5, 18, 5, 2.5); g.fillStyle = k % 3 ? "#f2dfa8" : "#fff6dc"; g.fill(); g.restore(); }
    }, 1.5);
  }
  // a spaghetti bale lying in the field like a hay bale: the drum wound with noodles, a spiral on its end, a basil-ribbon
  // tie, a meatball resting on top (380 x 270, at 1.5)
  function bale() {
    // (prop audit: it read as a hay bale) a giant tagliatelle nest standing on its edge: fat ribbons coiled round in two
    // yellows (dark gaps between), ribbon loops sticking out of the rim, the nest's depth
    // showing on the right, a coral ribbon tie with a bow, a dusting of flour, a meatball resting at its foot
    return bake(380, 270, (g) => {
      shadow(g, 190, 259, 172, 10);
      const cx = 176, cy = 146, R = 108, D = 22;
      const rim = (ox, r) => { g.beginPath(); for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.06) { const q = r + Math.sin(a * 7 + 1) * 4 + Math.sin(a * 3) * 3; g.lineTo(cx + ox + Math.cos(a) * q, cy + Math.sin(a) * q * 0.98); } g.closePath(); };
      // loose loops behind the rim, then the nest's depth, then the face
      for (const [a, len] of [[-2.4, 30], [-0.6, 26], [2.6, 24]]) {
        const x = cx + Math.cos(a) * R * 0.92, y = cy + Math.sin(a) * R * 0.92, nx = Math.cos(a), ny = Math.sin(a);
        g.beginPath(); g.moveTo(x - ny * 16, y + nx * 16); g.bezierCurveTo(x - ny * 22 + nx * len * 1.6, y + nx * 22 + ny * len * 1.6, x + ny * 22 + nx * len * 1.6, y - nx * 22 + ny * len * 1.6, x + ny * 16, y - nx * 16);
        g.strokeStyle = O; g.lineWidth = 17; g.stroke(); g.strokeStyle = PASTA; g.lineWidth = 11; g.stroke();
      }
      rim(D, R); fs(g, PASTAD, 7);
      g.save(); rim(D, R); g.clip(); for (let k = 0; k < 9; k++) { g.beginPath(); g.ellipse(cx + D, cy, R - 6, R * 0.98 - 6, 0, -1.4 + k * 0.33, -1.2 + k * 0.33); g.strokeStyle = "#e09f3c"; g.lineWidth = 6; g.stroke(); } g.restore();
      rim(0, R); g.fillStyle = "#d9962f"; g.fill();   // the gaps between the ribbons
      g.save(); rim(0, R); g.clip();
      // the coil: a wide flat ribbon spiralling out, rippling like tagliatelle, a light edge on each turn
      const coil = () => { g.beginPath(); for (let a = 0; a < Math.PI * 2 * 4.4; a += 0.06) { const r = 16 + a * 3.4 + Math.sin(a * 9) * 1.2; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.98); } };
      coil(); g.strokeStyle = PASTA; g.lineWidth = 17; g.stroke();
      g.save(); g.translate(-3, -3); coil(); g.strokeStyle = PASTAL; g.lineWidth = 5; g.setLineDash([70, 40]); g.stroke(); g.setLineDash([]); g.restore();
      circ(g, cx, cy, 13); g.fillStyle = "#c98a2c"; g.fill();   // the middle of the nest
      g.restore();
      rim(0, R); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      // the ribbon tie round the nest, knotted on top, its two ends fluttering
      g.beginPath(); g.moveTo(cx + 52, cy - 94); g.bezierCurveTo(cx + 84, cy - 40, cx + 84, cy + 40, cx + 52, cy + 96); g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = CORAL; g.lineWidth = 15; g.stroke();
      g.strokeStyle = "#e0655a"; g.lineWidth = 4; g.beginPath(); g.moveTo(cx + 62, cy - 76); g.bezierCurveTo(cx + 86, cy - 30, cx + 86, cy + 30, cx + 62, cy + 80); g.stroke();
      const bx = cx + 52, by = cy - 98;
      for (const [ex, ey] of [[-34, -16], [30, -26]]) { g.beginPath(); g.moveTo(bx - 5, by); g.quadraticCurveTo(bx + ex * 0.5, by + ey - 8, bx + ex, by + ey); g.lineTo(bx + ex + (ex < 0 ? 6 : -2), by + ey + 12); g.quadraticCurveTo(bx + ex * 0.4, by + ey * 0.3 + 6, bx + 5, by + 4); g.closePath(); fs(g, CORAL, 4.5); }
      rr(g, bx - 10, by - 8, 20, 16, 6); fs(g, "#e0655a", 4.5);
      // flour dusting on the top turns and a little heap of it at the foot
      for (const [x, y] of [[112, 74], [124, 66], [134, 76], [150, 56], [162, 62], [104, 92], [96, 104], [176, 52], [206, 58], [214, 66], [118, 84], [142, 64]]) { circ(g, x, y, 3.6); g.fillStyle = "#fffaf3"; g.fill(); }
      g.beginPath(); g.moveTo(26, 256); g.quadraticCurveTo(50, 230, 82, 240); g.quadraticCurveTo(96, 248, 98, 256); g.closePath(); fs(g, "#fffaf3", 4.5);
      meatball(g, 318, 226, 32, 4.5);
    }, 1.5);
  }
  // a box grater by a heap of fresh-grated parmesan, a wedge of parmesan leaning on it (300 x 320, at 1.5)
  function grater() {
    return bake(300, 320, (g) => {
      shadow(g, 150, 310, 136, 9);
      g.beginPath(); g.moveTo(60, 300); g.lineTo(84, 60); g.lineTo(176, 60); g.lineTo(200, 300); g.closePath(); fs(g, "#d4d8e0", 7);
      g.beginPath(); g.moveTo(176, 60); g.lineTo(206, 76); g.lineTo(226, 290); g.lineTo(200, 300); g.closePath(); fs(g, "#aab0bd", 6);
      g.save(); g.beginPath(); g.moveTo(60, 300); g.lineTo(84, 60); g.lineTo(176, 60); g.lineTo(200, 300); g.closePath(); g.clip();
      for (let y = 90; y < 290; y += 22) for (let x = 82; x < 196; x += 20) { ell(g, x + ((y / 22) % 2) * 10, y, 5, 3.4); g.fillStyle = "#7d8494"; g.fill(); ell(g, x + ((y / 22) % 2) * 10, y - 3, 5, 1.6); g.fillStyle = "#f4f6fa"; g.fill(); }
      g.fillStyle = "rgba(255,255,255,.4)"; g.fillRect(88, 60, 10, 240);
      g.restore();
      rr(g, 96, 30, 70, 22, 11); fs(g, CORAL, 5); for (const x of [104, 158]) { rr(g, x - 5, 46, 10, 20, 4); fs(g, "#aab0bd", 3); }
      // the heap of gratings and a few loose shreds, the wedge
      g.beginPath(); g.moveTo(150, 306); g.quadraticCurveTo(200, 220, 250, 214); g.quadraticCurveTo(290, 230, 296, 306); g.closePath(); fs(g, "#fff3cf", 5);
      seed = 17; for (let k = 0; k < 30; k++) { const x = 170 + rnd() * 120, y = 236 + rnd() * 66; g.save(); g.translate(x, y); g.rotate(rnd() * 3); rr(g, -8, -2, 16, 4, 2); g.fillStyle = k % 2 ? "#f2dfa8" : "#ffe9a8"; g.fill(); g.restore(); }
      g.beginPath(); g.moveTo(20, 302); g.lineTo(70, 302); g.lineTo(70, 250); g.closePath(); fs(g, "#fff0c2", 5);
      g.beginPath(); g.moveTo(20, 302); g.lineTo(70, 250); g.lineTo(76, 256); g.lineTo(28, 306); g.closePath(); fs(g, "#e8c27a", 4);
    }, 1.5);
  }
  // garlic: three plump bulbs and a few loose cloves, papery lilac streaks (300 x 220, at 1.5)
  function garlic() {
    return bake(300, 220, (g) => {
      shadow(g, 150, 212, 130, 8);
      const bulb = (x, y, r) => {
        for (const [dx, w] of [[-0.5, 0.55], [0.5, 0.55], [0, 0.62]]) { ell(g, x + dx * r * 0.7, y, r * w, r * 0.9); fs(g, "#fffaf0", 5); g.beginPath(); g.moveTo(x + dx * r * 0.7, y - r * 0.8); g.quadraticCurveTo(x + dx * r * 0.9, y, x + dx * r * 0.7, y + r * 0.85); g.strokeStyle = "#d8c3e6"; g.lineWidth = 3; g.stroke(); }
        g.beginPath(); g.moveTo(x - r * 0.18, y - r * 0.85); g.quadraticCurveTo(x, y - r * 1.5, x + r * 0.1, y - r * 1.6); g.quadraticCurveTo(x + r * 0.06, y - r * 1.2, x + r * 0.18, y - r * 0.85); g.closePath(); fs(g, "#f4ead6", 4);
        for (const dx of [-0.3, 0, 0.3]) { g.beginPath(); g.moveTo(x + dx * r, y + r * 0.88); g.lineTo(x + dx * r * 1.3, y + r * 1.02); g.strokeStyle = "#c9a876"; g.lineWidth = 3; g.stroke(); }
      };
      bulb(90, 140, 56); bulb(210, 146, 52); bulb(150, 110, 60);
      for (const [x, y, a] of [[40, 196, 0.5], [260, 200, -0.4]]) { g.save(); g.translate(x, y); g.rotate(a); ell(g, 0, 0, 22, 12); fs(g, "#fffaf0", 4); g.restore(); }
    }, 1.5);
  }
  // a wooden crate of ripe tomatoes, a leafy vine trailing out of it (320 x 250, at 1.5)
  function crate() {
    return bake(340, 250, (g) => {
      shadow(g, 160, 242, 150, 9);
      for (const [x, y, r] of [[80, 92, 34], [140, 80, 36], [204, 86, 34], [256, 98, 30], [112, 104, 30], [176, 106, 32], [230, 112, 28]]) {
        circ(g, x, y, r); fs(g, "#ff5a48", 5); ell(g, x - r * 0.35, y - r * 0.35, r * 0.25, r * 0.15, -0.6); g.fillStyle = "rgba(255,255,255,.5)"; g.fill();
        for (const a of [-2.2, -1.57, -0.9]) { g.beginPath(); g.moveTo(x, y - r + 2); g.lineTo(x + Math.cos(a) * 12, y - r + 2 + Math.sin(a) * 6); g.strokeStyle = BASILD; g.lineWidth = 4; g.stroke(); }
      }
      rr(g, 40, 110, 250, 130, 10); fs(g, WOOD, 7);
      g.save(); rr(g, 40, 110, 250, 130, 10); g.clip();
      for (const y of [150, 194]) { g.fillStyle = WOODD; g.fillRect(40, y, 250, 6); }
      g.strokeStyle = "rgba(110,60,30,.35)"; g.lineWidth = 2.5; for (let y = 122; y < 236; y += 11) { g.beginPath(); g.moveTo(44, y); g.bezierCurveTo(120, y + 4, 200, y - 4, 286, y + 2); g.stroke(); }
      g.restore();
      for (const x of [52, 278]) { rr(g, x - 12, 110, 24, 130, 6); fs(g, WOODD, 5); for (const y of [124, 226]) { circ(g, x, y, 3.5); g.fillStyle = O; g.fill(); } }
      rr(g, 110, 160, 110, 40, 8); fs(g, CREAM, 4); words(g, "Pomodoro", 165, 181, 96, 22, SAUCED);
      g.beginPath(); g.moveTo(286, 150); g.bezierCurveTo(310, 180, 290, 214, 310, 236); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = BASILD; g.lineWidth = 4; g.stroke();
      leafShape(g, 300, 196, 26, 10, 0.6, BASIL, 3); leafShape(g, 296, 172, 24, 9, -0.6, BASIL, 3);
    }, 1.5);
  }
  // bits of picnic lying on the ground by the road (300 x 130, at 1.5): penne, a bow tie, basil leaves, a cherry tomato,
  // curls of parmesan, a splash of sauce with a crumb of meatball; three mixes, scattered thick so the verge is never bare
  function bits(v) {
    return bake(300, 130, (g) => {
      seed = 211 + v * 13;
      // (prop audit) v 2 was a flat red puddle that read as a splat: now a meatball that rolled off a plate, a dollop of
      // sauce on it with a swirl, parmesan shavings and a basil leaf by it, no puddle
      if (v === 2) {
        ell(g, 150, 122, 70, 8); g.fillStyle = "rgba(90,50,30,.16)"; g.fill();
        ell(g, 150, 114, 56, 12); fs(g, CREAM, 4); ell(g, 150, 111, 38, 6); g.fillStyle = "#efe2cc"; g.fill();   // a little picnic plate
        meatball(g, 150, 90, 28, 4);
        g.save(); g.translate(150, 66); g.scale(0.78, 0.7); g.translate(-150, -66);
        g.beginPath(); g.moveTo(124, 80); g.bezierCurveTo(126, 60, 174, 58, 176, 80); g.quadraticCurveTo(178, 88, 170, 88); g.bezierCurveTo(168, 100, 160, 102, 158, 90); g.quadraticCurveTo(144, 94, 140, 88); g.bezierCurveTo(138, 96, 128, 96, 128, 88); g.quadraticCurveTo(122, 86, 124, 80); g.closePath(); fs(g, "#f0673f", 5);
        g.beginPath(); g.moveTo(160, 84); g.bezierCurveTo(176, 76, 166, 64, 150, 66); g.bezierCurveTo(136, 68, 138, 80, 150, 78); g.strokeStyle = SAUCEL; g.lineWidth = 6; g.stroke();
        for (const [x, y, a] of [[148, 64, 0.3], [164, 72, -0.6]]) { g.save(); g.translate(x, y); g.rotate(a); rr(g, -7, -2.5, 14, 5, 2.5); fs(g, "#fff6dc", 2.5); g.restore(); }
        g.restore();
      }
      // (the old scattered crumbs: their rnd() calls stay so nothing after them moves; only v 1 still draws them)
      for (let k = 0; k < 9; k++) { const x = 20 + rnd() * 260, y = 84 + rnd() * 36, a = rnd() * 3; if (v !== 1) continue; g.save(); g.translate(x, y); g.rotate(a); rr(g, -9, -2.5, 18, 5, 2.5); g.fillStyle = k % 2 ? "#fff6dc" : "#f2dfa8"; g.fill(); g.restore(); }
      if (v === 2) {
        for (const [x, y, a, c] of [[60, 112, 0.5, "#fff6dc"], [84, 120, -0.3, "#f2dfa8"], [226, 116, 1.1, "#fff6dc"], [246, 108, -0.8, "#f2dfa8"], [210, 122, 0.2, "#fff6dc"]]) { g.save(); g.translate(x, y); g.rotate(a); rr(g, -11, -4, 22, 8, 4); fs(g, c, 3); g.restore(); }
        leafShape(g, 104, 112, 30, 11, -2.9, BASIL, 3.5);
      }
      // v 0: three bold penne (cut on the slant, ridges, the dark open end) and two farfalle
      const penne1 = (x, y, a, col, dk) => {
        g.save(); g.translate(x, y); g.rotate(a);
        g.beginPath(); g.moveTo(-34, -11); g.lineTo(24, -11); g.lineTo(36, 11); g.lineTo(-22, 11); g.closePath(); fs(g, col, 4);
        g.save(); g.beginPath(); g.moveTo(-34, -11); g.lineTo(24, -11); g.lineTo(36, 11); g.lineTo(-22, 11); g.closePath(); g.clip();
        g.fillStyle = PASTAL; g.fillRect(-40, -11, 80, 6);
        for (let q = -26; q < 30; q += 10) { g.beginPath(); g.moveTo(q, -10); g.lineTo(q + 10, 10); g.strokeStyle = dk; g.lineWidth = 3.5; g.stroke(); }
        g.restore();
        g.beginPath(); g.moveTo(-34, -11); g.lineTo(24, -11); g.lineTo(36, 11); g.lineTo(-22, 11); g.closePath(); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
        g.save(); g.translate(30, 0); g.rotate(-1.1); ell(g, 0, 0, 12, 5); fs(g, dk, 3.5); g.restore();
        g.restore();
      };
      const bow = (x, y, a, col, dk) => {
        g.save(); g.translate(x, y); g.rotate(a);
        for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(0, -4); g.quadraticCurveTo(sd * 12, -16, sd * 26, -14); g.lineTo(sd * 24, -9); g.lineTo(sd * 28, -4); g.lineTo(sd * 24, 1); g.lineTo(sd * 28, 6); g.lineTo(sd * 24, 10); g.lineTo(sd * 26, 14); g.quadraticCurveTo(sd * 12, 16, 0, 4); g.closePath(); fs(g, col, 3.5); }
        rr(g, -6, -8, 12, 16, 4); fs(g, dk, 3);
        g.restore();
      };
      if (v === 0) {
        penne1(76, 104, 0.25, PASTA, PASTAD); penne1(206, 110, -0.2, PASTA, PASTAD); penne1(148, 92, 1.1, "#ffc95a", PASTAD);
        bow(254, 98, 0.4, SPIN, SPIND); bow(46, 110, -0.3, PASTA, PASTAD);
      }
      if (v === 1) {
        for (const [x, y, a] of [[60, 108, -0.3], [230, 110, 2.6], [110, 118, 0.2]]) leafShape(g, x, y, 46, 16, a, BASIL, 3.5);
        g.save(); g.translate(170, 100); g.rotate(-0.2); for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(sd * 14, -16, sd * 32, -12); g.lineTo(sd * 34, 14); g.quadraticCurveTo(sd * 14, 16, 0, 0); g.closePath(); fs(g, SPIN, 3.5); } circ(g, 0, 0, 7); fs(g, SPIND, 3); g.restore();
        circ(g, 250, 92, 16); fs(g, "#ff5a48", 3.5); ell(g, 244, 86, 5, 3, -0.6); g.fillStyle = "rgba(255,255,255,.55)"; g.fill();
      }
      if (v === 2) for (const [x, y, a] of [[60, 120, -0.5], [260, 86, 2.3]]) leafShape(g, x, y, 36, 13, a, BASILL, 3);
    }, 1.5);
  }
  // a tall olive-oil bottle with a cork and a label, a jar of olives, a ravioli plate (300 x 380, at 1.5)
  function oil() {
    return bake(300, 380, (g) => {
      shadow(g, 150, 372, 130, 8);
      g.beginPath(); g.moveTo(80, 370); g.lineTo(70, 180); g.quadraticCurveTo(70, 130, 100, 110); g.lineTo(100, 54); g.lineTo(130, 54); g.lineTo(130, 110); g.quadraticCurveTo(160, 130, 160, 180); g.lineTo(150, 370); g.closePath(); fs(g, "#b8c94a", 7);
      g.save(); g.beginPath(); g.moveTo(80, 370); g.lineTo(70, 180); g.quadraticCurveTo(70, 130, 100, 110); g.lineTo(100, 54); g.lineTo(130, 54); g.lineTo(130, 110); g.quadraticCurveTo(160, 130, 160, 180); g.lineTo(150, 370); g.closePath(); g.clip();
      g.fillStyle = "#e8d35a"; g.fillRect(60, 200, 110, 180); g.fillStyle = "rgba(255,255,255,.4)"; g.fillRect(84, 120, 12, 240);
      g.restore();
      rr(g, 96, 30, 38, 30, 8); fs(g, WOOD, 5);
      rr(g, 76, 230, 78, 74, 10); fs(g, CREAM, 4); circ(g, 115, 256, 13); fs(g, "#9bbf4a", 3); words(g, "Olio", 115, 286, 60, 20, O);
      rr(g, 180, 270, 82, 98, 16); fs(g, "rgba(200,235,240,.85)", 6);
      for (const [x, y] of [[200, 300], [230, 296], [214, 324], [244, 330], [204, 350], [234, 352]]) { ell(g, x, y, 12, 9); fs(g, "#6f8f3a", 3); }
      rr(g, 176, 254, 90, 22, 8); fs(g, CORAL, 4);
      ell(g, 64, 360, 50, 12); fs(g, CREAM, 4);
      for (const [x, y] of [[44, 348], [78, 346], [60, 338]]) { rr(g, x - 16, y - 12, 32, 24, 6); fs(g, PASTAL, 3); g.beginPath(); rr(g, x - 10, y - 7, 20, 14, 4); g.strokeStyle = PASTAD; g.lineWidth = 2; g.stroke(); }
    }, 1.5);
  }

  // ---------- the far view: a bright sky, cheese hills, meatballs pattering down far off ----------
  let sky = null, now = 0, TR = null, WW = {}, SPR = null, DPRn = 1;
  function bakeSky(W, H, horizon, DPR) {
    const SC = window.SCENE.parts, w = Math.max(1000, Math.round(W * 1.3)), h = Math.round(H * 0.28);
    const grad = A.bake((W + 40) * DPR, (horizon + 40) * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, (horizon + 40) * DPR);
      gr.addColorStop(0, "#4fb0f0"); gr.addColorStop(0.55, "#9ad8f6"); gr.addColorStop(0.85, "#fff0c4"); gr.addColorStop(1, "#ffe3a0");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, (horizon + 40) * DPR);
    }, 1);
    const layer = (top, fill, line, extra, lw) => A.bake(w * DPR, h * DPR, (c) => {
      c.scale(DPR, DPR); c.lineJoin = "round"; c.lineCap = "round";
      c.beginPath(); c.moveTo(0, h + 2); for (let x = 0; x <= w; x += 4) c.lineTo(x, top(x)); c.lineTo(w, h + 2); c.closePath(); c.fillStyle = fill; c.fill();
      if (extra) { c.save(); c.clip(); extra(c); c.restore(); }
      c.beginPath(); for (let x = -4; x <= w + 4; x += 4) c.lineTo(x, top(x)); c.strokeStyle = line; c.lineWidth = lw || 2; c.stroke();
    }, 1);
    const TAU = Math.PI * 2;
    const farTop = (x) => h * 0.5 - (Math.sin(x / w * TAU * 3 + 0.4) * 0.5 + 0.5) * h * 0.2 - (Math.sin(x / w * TAU * 7) * 0.5 + 0.5) * h * 0.06;
    // (prop audit) the far pale hills get a second tone: distant wheat fields in soft bands following the slopes, a few
    // field patches in a third, and the house brown outline at reduced strength (no rnd(): the seed below stays put)
    const far = layer(farTop, "#f6e3b4", "rgba(122,78,50,.42)", (c) => {
      c.beginPath(); c.moveTo(0, h + 2); for (let x = 0; x <= w; x += 4) c.lineTo(x, farTop(x) + h * (0.05 + 0.02 * Math.sin(x / w * TAU * 9))); c.lineTo(w, h + 2); c.closePath(); c.fillStyle = "#eed39a"; c.fill();
      for (let k = 0; k < 26; k++) {
        const x = ((k * 0.618034) % 1) * w, y = farTop(x) + h * (0.085 + 0.03 * ((k * 0.38) % 1)), fw = h * (0.08 + 0.05 * ((k * 0.71) % 1));
        c.beginPath(); c.ellipse(x, y, fw, fw * 0.22, 0, 0, TAU); c.fillStyle = k % 3 ? "#e6c47e" : "#f8ebc6"; c.fill();
      }
    }, 2.2);
    seed = 3;
    const midTop = (x) => h * 0.7 - Math.pow(Math.sin(x / w * TAU * 4 + 1) * 0.5 + 0.5, 1.6) * h * 0.3;
    const mid = layer(midTop, "#ffd456", "rgba(122,78,50,.7)", (c) => {   // the cheese hills: holes, a sunlit rim
      for (let k = 0; k < 40; k++) { const x = rnd() * w, y = midTop(x) + h * (0.05 + rnd() * 0.25), r = h * (0.012 + rnd() * 0.025); c.beginPath(); c.ellipse(x, y, r, r * 0.75, 0, 0, TAU); c.fillStyle = "#eeae34"; c.fill(); }
      c.beginPath(); for (let x = 0; x <= w; x += 4) c.lineTo(x, midTop(x) + h * 0.02); for (let x = w; x >= 0; x -= 4) c.lineTo(x, midTop(x) + h * 0.05); c.closePath(); c.fillStyle = "rgba(255,246,190,.7)"; c.fill();
    });
    const nearTop = (x) => h * 0.86 + Math.sin(x / w * TAU * 5 + 2) * h * 0.04 + Math.sin(x / w * TAU * 13) * h * 0.012;
    const near = layer(nearTop, "#eeb560", O, null);   // a toasted polenta rise (warmer than the meadow, so its edge reads)
    const nc = near.getContext("2d"); nc.setTransform(DPR, 0, 0, DPR, 0, 0); nc.lineJoin = "round"; nc.lineCap = "round";
    let nearMin = h;
    for (let x = 30; x < w - 30; x += 60 + rnd() * 90) {   // little fusilli trees and basil along the near rise
      const y = nearTop(x) + 2, s = h * (0.07 + rnd() * 0.05);
      nearMin = Math.min(nearMin, y - s * 2.1);
      if (rnd() < 0.6) {
        nc.fillStyle = [PASTA, SPIN, TOMP][(rnd() * 3) | 0];
        nc.beginPath(); nc.moveTo(x - s * 0.32, y - s * 0.4); nc.lineTo(x - s * 0.36, y - s * 1.7); nc.arc(x, y - s * 1.7, s * 0.36, Math.PI, 0); nc.lineTo(x + s * 0.32, y - s * 0.4); nc.closePath(); nc.fill(); nc.strokeStyle = O; nc.lineWidth = 1.6; nc.stroke();
        for (let k = 0; k < 4; k++) { nc.beginPath(); nc.moveTo(x - s * 0.34, y - s * (0.5 + k * 0.36)); nc.lineTo(x + s * 0.34, y - s * (0.72 + k * 0.36)); nc.strokeStyle = "rgba(122,78,50,.55)"; nc.lineWidth = 1.4; nc.stroke(); }
        nc.beginPath(); nc.moveTo(x, y - s * 0.3); nc.lineTo(x, y); nc.strokeStyle = O; nc.lineWidth = 2; nc.stroke();
      } else {
        nc.beginPath(); nc.arc(x, y, s * 0.55, Math.PI, 0); nc.closePath(); nc.fillStyle = BASIL; nc.fill(); nc.strokeStyle = O; nc.lineWidth = 1.6; nc.stroke();
      }
    }
    const hh = Math.round(H * 0.12), haze = A.bake((W + 40) * DPR, hh * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, hh * DPR);
      gr.addColorStop(0, "rgba(255,240,200,0)"); gr.addColorStop(0.4, "rgba(255,240,200,.5)"); gr.addColorStop(1, "rgba(255,240,200,0)");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, hh * DPR);
    }, 1);
    const span = (f, k) => { let v = k > 0 ? -1e9 : 1e9; for (let x = 0; x <= w; x += 3) v = k > 0 ? Math.max(v, f(x)) : Math.min(v, f(x)); return v; };
    const crop = (c, y0, y1) => {
      y0 = Math.max(0, Math.floor(y0 - 3)); y1 = Math.min(h, Math.ceil(y1 + 3));
      const out = A.mk(c.width, (y1 - y0) * DPR); out.getContext("2d").drawImage(c, 0, -y0 * DPR); return { img: out, y: y0, h: y1 - y0 };
    };
    const layers = [crop(far, span(farTop, -1), span(midTop, 1)), crop(mid, span(midTop, -1), span(nearTop, 1)), crop(near, Math.min(nearMin, span(nearTop, -1)), h)];
    const mb = H * 0.03, ball = A.bake(Math.ceil(mb * DPR * 2), Math.ceil(mb * DPR * 2), (c) => { c.scale(DPR, DPR); meatball(c, mb, mb, mb * 0.9, Math.max(1, mb * 0.12)); }, 1);
    sky = { key: W + "x" + H + "x" + DPR, grad, layers, w, h, haze, hh, ball, mb,
      sun: SC.sunArt(H * 0.44 * DPR / 200), clouds: [0, 1, 2, 3].map((k) => { const cw = W * [0.1, 0.13, 0.17, 0.22][k]; return { img: SC.cloudArt(k % 2, cw * DPR / 240), w: cw }; }) };
  }
  const px = (v, DPR) => Math.round(v * DPR) / DPR;
  function drawSky(g, W, H, horizon, skyX, t, DPR) {
    now = performance.now() / 1000; DPRn = DPR;
    if (!sky || sky.key !== W + "x" + H + "x" + DPR) bakeSky(W, H, horizon, DPR);
    g.drawImage(sky.grad, 0, 0, sky.grad.width, (horizon + 20) * DPR, -20, -20, W + 40, horizon + 20);
    const sr = H * 0.22, sunX = mod(W * 0.8 - skyX * 0.05, W * 1.6) - W * 0.3;
    g.drawImage(sky.sun, px(sunX - sr, DPR), px(horizon * 0.3 - sr, DPR), sky.sun.width / DPR, sky.sun.height / DPR);
    for (let i = 0; i < 5; i++) {
      const farC = i < 3, cl = sky.clouds[farC ? i % 2 : 2 + (i % 2)], cw = cl.w, sp = farC ? 0.05 : 0.12;
      const x = mod(i * W * 0.53 + 60 - skyX * sp + t * (farC ? 3 : 6), W + cw * 2) - cw;
      g.globalAlpha = farC ? 0.9 : 1; g.drawImage(cl.img, px(x, DPR), px(horizon * (farC ? 0.08 + (i % 3) * 0.1 : 0.04 + (i % 2) * 0.15), DPR), cl.img.width / DPR, cl.img.height / DPR);
    }
    g.globalAlpha = 1;
    const hy = horizon - sky.h + 2;
    [0.08, 0.2, 0.4].forEach((sp, li) => {
      const L = sky.layers[li], off = px(mod(-skyX * sp, sky.w), DPR);
      for (let k = -1; k <= 1; k++) { const ox = off + k * sky.w; if (ox > W || ox + sky.w < 0) continue; g.drawImage(L.img, ox, hy + L.y, sky.w, L.h); }
      if (li === 0) {   // the meatballs raining down far off, behind the cheese hills
        for (let j = 0; j < 9; j++) {
          const q = mod(t * 0.32 + j * 0.37, 1), x = mod(j * W * 0.29 + 40 - skyX * 0.12, W * 1.5) - W * 0.25, y = horizon * 0.05 + q * (hy + sky.h * 0.5 - horizon * 0.05);
          const s = sky.mb * (0.6 + (j % 3) * 0.22);
          g.globalAlpha = Math.min(1, (1 - q) * 4) * 0.9; g.drawImage(sky.ball, x - s, y - s, s * 2, s * 2);
        }
        g.globalAlpha = 1;
      }
      if (li === 1) farMill(g, W, H, t);
    });
    g.fillStyle = GRASS[0]; g.fillRect(-20, horizon, W + 40, H - horizon + 20);
  }
  function drawHaze(g, W, H, horizon) { if (sky) g.drawImage(sky.haze, -20, horizon - H * 0.035, W + 40, sky.hh); }
  // the mill seen from far off: before it comes into the drawn road (210 pieces), it stands at the far end of the road,
  // small, and grows as you come; from there the real one (a roadside sprite) takes over
  const FM = { x: null, y: 0, w: 0, t: 0 };
  function farMill(g, W, H, t) {
    const R = window.__racer, me = R && R.player && R.player();
    if (!me || !TR || !SPR || !SPR.mill) return;
    const i = TR.at(me.z).i, N = TR.N, dA = mod(TR.mill - i, N);
    if (dA < 200 || dA > 720) { FM.x = null; return; }
    const s = TR.segs[(i + 205) % N], sc = s.p1.screen.scale;
    if (!(s.p1.camera.z > 1) || !sc) return;
    const half = W / 2, w0 = WW.mill * sc * half * (0.5 + 0.5 * clamp((720 - dA) / 515, 0, 1));
    const tx = s.p1.screen.x + sc * 5.2 * 1300 * half, ty = s.p1.screen.y;
    const dt = clamp(t - FM.t, 0, 0.2); FM.t = t;
    if (FM.x == null || dt === 0) { FM.x = tx; FM.y = ty; FM.w = w0; } else { const k = Math.min(1, dt * 6); FM.x += (tx - FM.x) * k; FM.y += (ty - FM.y) * k; FM.w += (w0 - FM.w) * k; }
    g.globalAlpha = clamp((dA - 200) / 12, 0, 1) * clamp((720 - dA) / 40, 0, 1);
    drawMill(g, FM.x, FM.y, FM.w, 1e9, t, (m, x, y, w) => { const hgt = w * m[0].height / m[0].width; g.drawImage(A.pick(m, w * DPRn), x - w / 2, y - hgt, w, hgt); });
    g.globalAlpha = 1;
  }

  // ---------- the road ----------
  // the ground is food too (Jaime: green grass looked odd in a food world): a creamy parmesan-and-polenta meadow with
  // crumbs, little pesto patches, breadstick verges; the cheese hills keep their brighter lemon yellow
  const GRASS = ["#f8d27c", "#f2ca70"], CRUMB = ["#dfa64e", "#fff1c6", "#ffe39a"], PESTO = "#98c95c", CHEESEG = ["#ffe56a", "#fbdc5a"], ROAD = ["#ddd0c3", "#d4c6b8"], KERB = ["#f0574a", "#fffaf3"],
    VERGE = "#e7a85a", PAINT = "#fffaf3", PLANK = ["#e2b077", "#d6a46a"], BEAM = "#a9784e", RIV = ["#e8503c", "#dd4733"], BANK = "#c99a62";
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
  // the sauce: flowing bands (they slide along with time), a sandy bank at its edge
  const flow = (i) => RIV[mod(Math.floor(i / 3 - now * 4), 2)];
  function river(g, x1, y1, w1, x2, y2, w2, side, r, i) {
    const o = Math.max(0.6 / Math.max(1, w1), 0.014);
    band(g, x1, y1, w1, x2, y2, w2, side, r[0] - 0.14, r[0], BANK);
    band(g, x1, y1, w1, x2, y2, w2, side, r[0], r[0] + o * 2, O);
    band(g, x1, y1, w1, x2, y2, w2, side, r[0] + o * 2, r[1], flow(i));
    if (mod(i, 7) === 0) band(g, x1, y1, w1, x2, y2, w2, side, r[0] + 0.5 + mod(i * 0.37, 1.5), r[0] + 0.9 + mod(i * 0.37, 1.5), "rgba(255,160,130,.55)");
  }
  // parmesan crumbs and the odd pesto patch on the meadow (cheap: a few tiny flat rects a piece, none far off)
  const hsh = (n) => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
  function crumbs(g, x1, y1, w1, x2, y2, w2, i, W) {
    const pb = Math.floor(i / 9), u = hsh(pb * 5.3);
    if (u < 0.2 && mod(i, 9) > 0 && mod(i, 9) < 7) { const side = hsh(pb * 2.1) < 0.5 ? -1 : 1, o0 = 1.5 + hsh(pb * 9.7) * 2.6; band(g, x1, y1, w1, x2, y2, w2, side, o0, o0 + 0.6, PESTO); }
    const dy = y1 - y2; if (dy < 0.7) return;
    for (let k = 0; k < 6; k++) {
      const a = hsh(i * 5 + k), side = a < 0.5 ? -1 : 1, q = hsh(i * 7 + k + 1), off = 1.24 + q * q * 4.5, x = x1 + side * w1 * off;
      if (x < -4 || x > W + 4) continue;
      const rw = Math.max(1.2, w1 * (0.025 + a * 0.03)), rh = Math.max(1, Math.min(dy * 0.85, rw * 0.4));
      g.fillStyle = CRUMB[k % 3]; g.fillRect(x - rw / 2, y2 + dy * 0.1, rw, rh);
    }
  }
  // Mr. Picky round 1 (picky-f): the picnic ground's texture (it read as one flat yellow). Rows three pieces deep of
  // colour-blocked patches (toasted polenta, pale parmesan, golden semolina), and on them tomato-sauce splashes, flecks
  // of basil and parsley, curls of grated parmesan; the cheese hills get cheese tones and their holes. Patches stay
  // inside their own piece (as js/scenery-volcano.js), stop short of the sauce river, and are skipped far off.
  // (the patches are gathered by colour and filled once per colour per piece: far cheaper than a fill each)
  const BATCH = new Map();
  const BKEYS = [], BLISTS = [];   // (the same batches in the same order, walked without making entry pairs each frame: the heat pass)
  function qpoly(x1, y1, x2, y2, x3, y3, x4, y4, col) { let L = BATCH.get(col); if (!L) { BATCH.set(col, (L = [])); BKEYS.push(col); BLISTS.push(L); } L.push(x1, y1, x2, y2, x3, y3, x4, y4); }
  function flush(g) { for (let b = 0; b < BKEYS.length; b++) { const col = BKEYS[b], L = BLISTS[b]; if (!L.length) continue; g.fillStyle = col; g.beginPath(); for (let k = 0; k < L.length; k += 8) { g.moveTo(L[k], L[k + 1]); g.lineTo(L[k + 2], L[k + 3]); g.lineTo(L[k + 4], L[k + 5]); g.lineTo(L[k + 6], L[k + 7]); g.closePath(); } g.fill(); L.length = 0; } }
  function quad(g, x1, y1, w1, x2, y2, w2, pa, pb, ua, ub, col) {
    const ya = lerp(y1, y2, pa), yb = lerp(y1, y2, pb), xa = lerp(x1, x2, pa), xb = lerp(x1, x2, pb), wa = lerp(w1, w2, pa), wb = lerp(w1, w2, pb);
    qpoly(xa + ua * wa, ya, xa + ub * wa, ya, xb + ub * wb, yb, xb + ua * wb, yb, col);
  }
  const GTEX = {
    meadow: { u0: 1.22, tones: ["#ffeab4", "#dc9f45", "#fff6dc", "#d4943e", "#ffe2a0", "#fff1cc", "#e3a850"], sparse: 0.36 },
    cheese: { u0: 1.22, tones: ["#fff6b4", "#ebb52c", "#fffad2", "#e2a826", "#fff09a"], sparse: 0.36, holes: true },
  };
  const FLECK = ["#3fae55", "#2f9147", "#fff6dc", "#7fd46a", "#d99a48"];
  function groundTex(g, s, x1, y1, w1, x2, y2, w2, W, P) {
    const dy = y1 - y2; if (dy < 0.9) return;
    const i = s.i, row = Math.floor(i / 3), ri = i % 3;
    const uL = (x1 + 20) / Math.max(1, w1), uR = (W - x1 + 20) / Math.max(1, w1);
    for (const sd of [-1, 1]) {
      const rv = sd > 0 ? s.rivR : s.rivL, uMax = Math.min(sd < 0 ? uL : uR, 8, rv ? rv[0] - 0.2 : 99);
      let u = P.u0 + hsh(row * 3.7 + sd) * 0.4, k = 0;
      while (u < uMax && k < 9) {
        const h = hsh(row * 13.1 + k * 7.7 + sd * 3.3), wid = (0.5 + h * 1.1) * (1 + u * 0.16), a = u, b = Math.min(u + wid, uMax);
        u += wid; k++;
        if (hsh(row * 5.3 + k * 2.1 + sd) < P.sparse) continue;
        const ua = sd < 0 ? -b : a, ub = sd < 0 ? -a : b, sh = (q) => 0.25 + 0.75 * Math.sin(Math.PI * q);   // patches round off at their ends
        const qa = ri / 3, qb = (ri + 1) / 3, inA = (b - a) * (1 - sh(qa)) * 0.5, inB = (b - a) * (1 - sh(qb)) * 0.5;
        qpoly(x1 + (ua + inA) * w1, y1, x1 + (ub - inA) * w1, y1, x2 + (ub - inB) * w2, y2, x2 + (ua + inB) * w2, y2, P.tones[(h * 97 | 0) % P.tones.length]);
        if (dy < 1.3) continue;
        const c = (ua + ub) / 2, hw = (ub - ua) / 2;
        if (P.holes) {   // a cheese hole: a darker oval, its lower lip lit
          if (h > 0.6 && ri === 1) { const hr = Math.min(0.5, hw * 0.4); quad(g, x1, y1, w1, x2, y2, w2, 0.05, 0.95, c - hr, c + hr, CHEESEH); quad(g, x1, y1, w1, x2, y2, w2, 0.05, 0.3, c - hr * 0.75, c + hr * 0.75, "#fff0a0"); }
          continue;
        }
        if (h > 0.8 && ri === 1) {   // a splash of tomato sauce: a blot, drops round it, a shine
          const hr = Math.min(0.42, hw * 0.45);
          quad(g, x1, y1, w1, x2, y2, w2, 0, 1, c - hr, c + hr, SAUCE);
          quad(g, x1, y1, w1, x2, y2, w2, 0.3, 0.7, c - hr * 1.6, c - hr * 1.3, SAUCE);
          quad(g, x1, y1, w1, x2, y2, w2, 0.2, 0.5, c + hr * 1.25, c + hr * 1.5, SAUCE);
          quad(g, x1, y1, w1, x2, y2, w2, 0.55, 0.85, c - hr * 0.55, c - hr * 0.1, SAUCEL);
        } else if (h > 0.3) for (let j = 0; j < 2; j++) {   // herb flecks and curls of grated parmesan
          const q = hsh(row * 7 + k * 3 + j * 1.3 + ri), cc = lerp(ua, ub, 0.12 + q * 0.76), r2 = 0.03 + q * 0.03, pa = 0.1 + hsh(q * 91 + j) * 0.45;
          quad(g, x1, y1, w1, x2, y2, w2, pa, pa + 0.4, cc - r2, cc + r2, FLECK[(j * 2 + k + row) % 5]);
        }
      }
    }
    flush(g);
  }
  let padAt = new Map();
  function segment(g, s, p1, p2, W, START) {
    const x1 = p1.x, y1 = p1.y, w1 = p1.w, x2 = p2.x, y2 = p2.y - 0.8, w2 = p2.w, i = s.i, z = s.zone;
    const o = Math.max(0.6 / Math.max(1, w1), 0.014);
    if (s.deck) {   // the bridge: the sauce river right across underneath, planks, a gold rail line, a dark beam at the edge
      g.fillStyle = flow(i); g.fillRect(0, y2, W, y1 - y2);
      if (mod(i, 5) === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 + mod(i * 0.41, 3), 2.5 + mod(i * 0.41, 3), "rgba(255,160,130,.55)");
      pair(g, x1, y1, w1, x2, y2, w2, 1.2, 1.28, BEAM);
      pair(g, x1, y1, w1, x2, y2, w2, 1.28, 1.28 + o, O);
      pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.2, PLANK[(i + 1) % 2]);
      pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.05, GOLD);
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, PLANK[i % 2]);
      if (i % 2 === 0) poly(g, x1 - w1, y1, x1 + w1, y1, x1 + w1, y1 - Math.max(0.6, (y1 - y2) * 0.12), x1 - w1, y1 - Math.max(0.6, (y1 - y2) * 0.12), "#c48f58");
      if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, "rgba(255,250,243,.85)");
      pads(g, s, x1, y1, w1, x2, y2, w2);
      return;
    }
    g.fillStyle = (z === "cheese" ? CHEESEG : GRASS)[Math.floor(i / 5) % 2]; g.fillRect(0, y2, W, y1 - y2);
    groundTex(g, s, x1, y1, w1, x2, y2, w2, W, z === "cheese" ? GTEX.cheese : GTEX.meadow);
    if (z !== "cheese") crumbs(g, x1, y1, w1, x2, y2, w2, i, W);
    if (s.rivR) river(g, x1, y1, w1, x2, y2, w2, 1, s.rivR, i);
    if (s.rivL) river(g, x1, y1, w1, x2, y2, w2, -1, s.rivL, i);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.18, z === "cheese" ? "#e8c050" : VERGE);
    pair(g, x1, y1, w1, x2, y2, w2, 1, 1.11, KERB[Math.floor(i / 2) % 2]);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.11 + o, O);
    const startLine = i === START || i === START + 1;
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, startLine ? PAINT : ROAD[Math.floor(i / 3) % 2]);
    if (startLine) { window.SCENE.checker(g, i - START, x1, y1, w1, x2, y2, w2); return; }
    pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, PAINT);
    if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, PAINT);
    window.SCENE.marks(g, i, x1, y1, w1, x2, y2, w2);
  }
  // the boost pads down the bridge's far side: a tomato-red pad, cream chevrons lighting up one after another
  const PADC = [GOLD, CORAL, SPIN, "#ff9fc4"];
  function pads(g, s, x1, y1, w1, x2, y2, w2) {
    const list = padAt.get(s.i); if (!list) return;
    for (const { p, k } of list) {
      const P = (pc, off) => [lerp(x1, x2, pc) + (p.x + off) * lerp(w1, w2, pc), lerp(y1, y2, pc)];
      const q = (pa, pb, xa, xb, col) => { const a = P(pa, xa), b = P(pa, xb), c = P(pb, xb), d = P(pb, xa); poly(g, a[0], a[1], b[0], b[1], c[0], c[1], d[0], d[1], col); };
      const hw = 0.26, e = Math.max(0.012, 0.9 / Math.max(1, w1));
      q(0, 1, -hw - e, hw + e, O);
      q(k === 0 ? 0.06 : 0, k === p.len - 1 ? 0.94 : 1, -hw, hw, SAUCED);
      const lit = Math.floor(now * 9) % p.len === k;
      g.fillStyle = lit ? "#fffbe6" : PADC[k % 4]; g.beginPath();
      [[-0.17, 0.12], [0, 0.55], [0.17, 0.12], [0.17, 0.42], [0, 0.88], [-0.17, 0.42]].forEach(([u, v], n) => { const pt = P(v, u); n ? g.lineTo(pt[0], pt[1]) : g.moveTo(pt[0], pt[1]); }); g.closePath(); g.fill();
    }
  }

  // ---------- the cables (drawn from the sprite pass, far to near) ----------
  // heights are in the sprites' own scale (px per world unit = ww / world width), so the cables meet the towers' saddles
  const NOODLE = "#ffe39a", HANG = "#f2c66a";
  let cT = -1; const prev = [];
  function cable(g, sp, sx, sy, ww, clip, t, draw, SP) {
    const Wv = g.canvas.width / DPRn, LWX = Wv * 0.011;   // (art round 3: no gigantic cables right by the camera)
    if (t !== cT) { cT = t; prev.length = 0; }
    const B = TR.bridges[sp.b], rw = ww * 1300 / WW[sp.kind], vk = ww / WW[sp.kind], P = prev[sp.b];
    if (!sp.tower && !sp.anchor && rw < 4 && sp.n % 6 !== 1) return;
    if (sp.tower) draw(SP.ptower, sx, sy, ww, clip);
    const wob = !sp.tower && !sp.anchor ? Math.sin(t * 1.4 + sp.n * 0.25) * 40 : 0;
    const off = B.cx * rw, yT = sy - (sp.h + wob) * vk, yR = sy - B.rail * vk, xl = sx - off, xr = sx + off;
    const clipIt = clip < sy - 1;
    if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, g.canvas.width / DPRn + 40, clip + 20); g.clip(); }
    g.lineCap = "round"; const fadeA = Math.max(0, Math.min(1, (Wv * 2.4 - rw) / (Wv * 1.1))); if (fadeA <= 0) { if (clipIt) g.restore(); return; } g.globalAlpha = fadeA;   // fades out over the last few road pieces
    if (!sp.tower && !sp.anchor && rw > 2.5) {   // the hangers: thin strands of spaghetti
      g.beginPath(); g.moveTo(xl, sy); g.lineTo(xl, yT); g.moveTo(xr, sy); g.lineTo(xr, yT);
      g.strokeStyle = HANG; g.lineWidth = Math.min(Math.max(0.7, rw * 0.022), LWX); g.stroke();
    }
    if (P) {   // the main cables: fat spaghetti with a brown outline
      const lw = Math.min(Wv * 0.0062, Math.max(1.2, (rw + P.rw) / 2 * 0.07));
      g.beginPath(); g.moveTo(P.xl, P.yT); g.lineTo(xl, yT); g.moveTo(P.xr, P.yT); g.lineTo(xr, yT);
      g.strokeStyle = O; g.lineWidth = Math.min(lw + Math.max(1, lw * 0.6), LWX); g.stroke();
      g.strokeStyle = NOODLE; g.lineWidth = Math.min(lw, LWX); g.stroke();
      if (!sp.tower && !P.tower) {   // the hand rail: a breadstick
        g.beginPath(); g.moveTo(P.xl, P.yR); g.lineTo(xl, yR); g.moveTo(P.xr, P.yR); g.lineTo(xr, yR);
        g.strokeStyle = O; g.lineWidth = Math.min(Math.max(1.2, rw * 0.05), LWX); g.stroke(); g.strokeStyle = BREAD; g.lineWidth = Math.min(Math.max(0.8, rw * 0.032), LWX); g.stroke();
      }
    }
    if (!sp.tower && !sp.anchor && rw > 2) for (const x of [xl, xr]) { g.beginPath(); g.moveTo(x, sy); g.lineTo(x, yR); g.strokeStyle = BREADD; g.lineWidth = Math.min(Math.max(0.8, rw * 0.03), LWX); g.stroke(); }
    if (sp.anchor) for (const x of [xl, xr]) draw(SP.panchor, x, sy, rw * 520 / 1300, clip);
    if (!sp.tower && !sp.anchor && sp.n % 8 === 3 && rw > 3) {   // a meatball hanging off the cable here and there, swaying
      const s = Math.max(3, rw * 0.12), sw = Math.sin(t * 1.6 + sp.n) * s * 0.15;
      for (const x of [xl, xr]) {
        g.beginPath(); g.moveTo(x, yT); g.lineTo(x + sw, yT + s * 0.6); g.strokeStyle = HANG; g.lineWidth = Math.min(Math.max(0.8, s * 0.06), LWX); g.stroke();
        g.drawImage(A.pick(SPR.mball, s * DPRn), x + sw - s / 2, yT + s * 0.5, s, s);
      }
    }
    g.globalAlpha = 1; if (clipIt) g.restore();
    prev[sp.b] = { xl, xr, yT, yR, rw, tower: !!sp.tower };
  }

  // ---------- moving things by the road (returns true if it drew the sprite itself) ----------
  // draw a sprite leaning (sway), with the hill-crest clip
  function sway(g, m, sx, sy, w, clip, k) {
    const h = w * m[0].height / m[0].width;
    if (sy - h > clip || w < 1.5 || sx + w < 0 || sx - w > g.canvas.width / DPRn) return;
    const clipIt = clip < sy; if (clipIt) { g.save(); g.beginPath(); g.rect(sx - w * 2, sy - h * 2, w * 4, clip - sy + h * 2); g.clip(); }
    g.save(); g.translate(sx, sy); g.transform(1, 0, k, 1, 0, 0); g.drawImage(A.pick(m, w * DPRn), -w / 2, -h, w, h); g.restore();
    if (clipIt) g.restore();
  }
  function puffAt(g, x, y, r, a) { g.globalAlpha = a; g.drawImage(SPR.ppuff, x - r, y - r * 0.87, r * 2, r * 1.75); g.globalAlpha = 1; }
  // the mill at (sx, sy) (its base line), ww wide: the house, then the wheel turning, sauce pouring, the churn, the
  // clock's hands telling the time, steam from the chimney
  function drawMill(g, sx, sy, ww, clip, t, draw) {
    const m = SPR.mill, hgt = ww * m[0].height / m[0].width, u = ww / 1400, x0 = sx - ww / 2, y0 = sy - hgt;
    if (y0 > clip || ww < 3) return;
    const clipIt = clip < sy; if (clipIt) { g.save(); g.beginPath(); g.rect(x0 - ww, y0 - hgt, ww * 3, clip - y0 + hgt); g.clip(); }
    for (let k = 0; k < 4; k++) {   // steam from the chimney, rising and swelling
      const q = mod(t * 0.35 + k * 0.25, 1);
      puffAt(g, x0 + (CHIM.x + q * 120) * u, y0 + (CHIM.y - 30 - q * 340) * u, (40 + q * 90) * u, 0.85 * (1 - q));
    }
    draw(m, sx, sy, ww, clip);
    // the clock: the real time
    const d = new Date(), mi = d.getMinutes() + d.getSeconds() / 60, hr = (d.getHours() % 12) + mi / 60;
    const cx = x0 + CLOCK.x * u, cy = y0 + CLOCK.y * u, cr = CLOCK.r * u;
    if (cr > 2) {
      g.lineCap = "round"; g.strokeStyle = O;
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(hr / 12 * Math.PI * 2) * cr * 0.5, cy - Math.cos(hr / 12 * Math.PI * 2) * cr * 0.5); g.lineWidth = Math.max(1.2, cr * 0.13); g.stroke();
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(mi / 60 * Math.PI * 2) * cr * 0.78, cy - Math.cos(mi / 60 * Math.PI * 2) * cr * 0.78); g.lineWidth = Math.max(1, cr * 0.08); g.stroke();
      circ(g, cx, cy, cr * 0.1); g.fillStyle = GOLD; g.fill();
    }
    // the sauce pouring onto the wheel, the wheel turning, the churn round its foot
    const pw = 90 * u, ph = 420 * u, pf = SPR["pour" + mod(Math.floor(t * 8), 3)];
    g.drawImage(A.pick(pf, pw * DPRn), x0 + (CHUTE.x - 45) * u, y0 + (CHUTE.y + 10) * u, pw, ph);
    const ws = (WHEEL.r * 2 + 120) * u;
    g.save(); g.translate(x0 + WHEEL.x * u, y0 + WHEEL.y * u); g.rotate(-t * 0.55); g.drawImage(A.pick(SPR.mwheel, ws * DPRn), -ws / 2, -ws / 2, ws, ws); g.restore();
    for (let k = 0; k < 3; k++) {   // sauce drips flung off the paddles
      const q = mod(t * 1.1 + k / 3, 1), a = Math.PI * 1.05 + q * 0.7, r = (WHEEL.r + 40) * u;
      circ(g, x0 + WHEEL.x * u + Math.cos(a) * r - q * 40 * u, y0 + WHEEL.y * u + Math.sin(a) * r * 0.4 + q * q * 260 * u, 12 * u * (1 - q * 0.4)); g.fillStyle = SAUCE; g.fill();
    }
    const cf = SPR["churn" + mod(Math.floor(t * 6), 3)], cw = 900 * u;
    g.drawImage(A.pick(cf, cw * DPRn), x0 + (WHEEL.x - 450) * u, sy - 150 * u + Math.sin(t * 3) * 4 * u, cw, 150 * u);
    if (clipIt) g.restore();
  }
  // how far ahead of you a sprite's road piece is (negative: just behind); big pieces ease out over a few road pieces
  function ahead(sp) {
    const R = window.__racer, me = R && R.player && R.player(); if (!me || !TR || sp.seg == null) return 999;
    const d = mod(sp.seg - TR.at(me.z).i, TR.N); return d > TR.N / 2 ? d - TR.N : d;
  }
  const nearFade = (sp, d0, d1) => clamp((ahead(sp) - d0) / (d1 - d0), 0, 1);
  const KIT = () => window.SCENE.kit;
  function special(g, sp, sx, sy, ww, clip, t, draw, SP, DPR) {
    const k = sp.kind;
    DPRn = DPR;
    if (k.startsWith("pp_bits")) { if (ww > 7) draw(SP[k], sx, sy, ww, clip); return true; }   // far off they'd be specks: skip them
    if (k === "pp_rack") {   // the drying rack over the road: its ribbons swinging, easing in from the haze and out as you pass under
      const a = Math.min(KIT().fade(sp), nearFade(sp, 1, 7)); if (a <= 0) return true;
      g.globalAlpha = a; draw(SP["pp_rack" + [0, 1, 2, 1][mod(Math.floor(t * 3.2 + (sp.ph || 0)), 4)]], sx, sy, ww, clip); g.globalAlpha = 1;
      return true;
    }
    if (k === "pp_fork") { const a = KIT().fade(sp); if (a <= 0) return true; g.globalAlpha = a; sway(g, SP.pp_fork, sx, sy, ww, clip, Math.sin(t * 0.8 + (sp.ph || 0)) * 0.012); g.globalAlpha = 1; return true; }
    if (k === "phang" || k === "panchor" || k === "ptower") { cable(g, sp, sx, sy, ww, clip, t, draw, SP); return true; }
    if (k === "mill") { drawMill(g, sx, sy, ww, clip, t, draw); return true; }
    if (k === "pbunt") { draw(SP["pbunt_" + mod(Math.floor(t * 6 + sp.ph), 3)], sx, sy, ww, clip); return true; }
    if (k === "basil") { sway(g, SP.basil, sx, sy, ww, clip, Math.sin(t * 1.8 + sp.ph) * 0.12); return true; }
    if (k === "bows0" || k === "bows1" || k === "bows2") { sway(g, SP[k], sx, sy, ww, clip, Math.sin(t * 2.2 + sp.ph) * 0.16); return true; }
    if (k === "tomato") { sway(g, SP.tomato, sx, sy, ww, clip, Math.sin(t * 1.3 + sp.ph) * 0.05); return true; }
    if (k === "fusilli0" || k === "fusilli1" || k === "fusilli2") {   // (audit: no stamped rows) each tree its own size, young ones to old giants
      const z = 0.7 + mod(sp.ph * 1.618, 1) * 0.62; draw(SP[k + "_" + mod(Math.floor(t * 4 + sp.ph), 3)], sx, sy, ww * z, clip); return true; }
    if (k === "bubble") { const f = mod(Math.floor(t * 3 + sp.ph * 2), 6); if (f < 4) draw(SP["bub" + f], sx, sy, ww, clip); return true; }
    if (k === "mbounce") {   // a meatball bouncing on the spot by the road (squash on the ground, round in the air)
      const q = mod(t * 1.3 + sp.ph, 1), up = Math.sin(q * Math.PI), sq = q < 0.08 || q > 0.92 ? 0.82 : 1, b = ww * 0.9;
      g.fillStyle = "rgba(90,50,30,.16)"; if (sy < clip + 2) { g.beginPath(); g.ellipse(sx, sy, b * 0.42 * (1 - up * 0.3), b * 0.07, 0, 0, Math.PI * 2); g.fill(); }
      const bw = b * (2 - sq), bh = b * sq, y = sy - up * b * 1.6;
      if (y - bh < clip && bw > 1.5) { const clipIt = clip < y; if (clipIt) { g.save(); g.beginPath(); g.rect(sx - bw, y - bh * 3, bw * 2, clip - y + bh * 3); g.clip(); } g.drawImage(A.pick(SP.mball, bw * DPR), sx - bw / 2, y - bh, bw, bh); if (clipIt) g.restore(); }
      return true;
    }
    if (k === "pot") {   // the pot bubbling away, steam puffing up out of it
      draw(SP.pot, sx, sy, ww, clip);
      const h = ww * 620 / 560, u = ww / 560;
      if (sy - h > clip) return true;
      for (let j = 0; j < 4; j++) { const q = mod(t * 0.45 + j * 0.25 + sp.ph, 1); puffAt(g, sx + (Math.sin(q * 6 + j) * 40 - 20) * u, sy - h + (120 - q * 380) * u, (50 + q * 80) * u, 0.85 * (1 - q)); }
      return true;
    }
    return false;
  }
  // a meatball on the road (js/track-pasta.js): its shadow grows as it falls; a squash when it lands, a splat of sauce
  function obstacle(g, o, ox, oy, sc, clip, DPR, SP) {
    if (o.kind !== "meatball") return;
    const r = 260 * o.size * sc, hy = o.h * sc;
    if (r < 0.8) return;
    if (oy - r * 2 - hy > clip + 2) return;
    const near = clamp(1 - o.h / 4800, 0, 1), clipIt = clip < oy + 2;
    if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, g.canvas.width / DPR + 40, clip + 20); g.clip(); }
    g.fillStyle = `rgba(90,40,20,${(0.12 + 0.18 * near).toFixed(3)})`; g.beginPath(); g.ellipse(ox, oy, r * (0.45 + 0.5 * near), r * (0.09 + 0.08 * near), 0, 0, Math.PI * 2); g.fill();
    if (o.splat > 0) {   // a ring of sauce drops where it hit
      const q = 1 - o.splat;
      g.globalAlpha = o.splat;
      for (let j = 0; j < 6; j++) { const a = j / 6 * Math.PI * 2; circ(g, ox + Math.cos(a) * r * (0.6 + q * 1.2), oy - r * 0.2 + Math.sin(a) * r * 0.2 * (1 + q) - Math.sin(q * Math.PI) * r * 0.6, r * 0.12); g.fillStyle = SAUCE; g.fill(); }
      g.globalAlpha = 1;
    }
    const sq = o.squash, d = r * 2, bh = d * (1 - sq * 0.2);   // squashed flat on the road, then rolling round
    g.save(); g.translate(ox, oy - hy - bh / 2); g.scale(1 + sq * 0.2, 1 - sq * 0.2); g.rotate(o.rot); g.drawImage(A.pick(SP.mball, d * DPR), -d / 2, -d / 2, d, d); g.restore();
    if (clipIt) g.restore();
  }

  // ---------- atmosphere over the view: a gentle parmesan sprinkle drifting down ----------
  let fxSeed = 17; const rand = () => { fxSeed = (fxSeed * 16807) % 2147483647; return fxSeed / 2147483647; };
  const flakes = [];
  let last = 0, FLAKE = null;
  function fx(g, o) {
    const tnow = performance.now(); let dt = last ? (tnow - last) / 1000 : 0; last = tnow; dt = Math.min(0.05, Math.max(0, dt));
    const W = o.W, H = o.H;
    if (o.live) {
      while (flakes.length < 26) flakes.push({ x: rand() * W, y: -rand() * H, v: 18 + rand() * 26, ph: rand() * 6, s: H * (0.006 + rand() * 0.008) });
      for (const p of flakes) {
        p.ph += dt * 1.5; p.y += p.v * dt * (1 + o.speed * 0.6); p.x += (Math.sin(p.ph) * 16 - o.curve * o.speed * 120) * dt;
        if (p.y > H + 10 || p.x < -20 || p.x > W + 20) { p.y = -10; p.x = rand() * W; }
      }
    }
    for (const p of flakes) { g.globalAlpha = 0.85; g.drawImage(FLAKE, p.x - p.s, p.y - p.s, p.s * 2, p.s * 2); }
    g.globalAlpha = 1;
  }

  // ---------- the menu card's little picture ----------
  function card(w, h, SP) {
    return A.bake(w, h, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, h * 0.5); gr.addColorStop(0, "#4fb0f0"); gr.addColorStop(0.8, "#fff0c4"); gr.addColorStop(1, "#ffe3a0"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.lineJoin = "round"; g.lineCap = "round";
      g.fillStyle = "#ffd456"; g.beginPath(); g.moveTo(0, h * 0.52); g.quadraticCurveTo(w * 0.2, h * 0.3, w * 0.42, h * 0.46); g.quadraticCurveTo(w * 0.6, h * 0.28, w, h * 0.42); g.lineTo(w, h * 0.55); g.lineTo(0, h * 0.55); g.fill();
      for (const [x, y, r] of [[0.15, 0.45, 3], [0.3, 0.44, 2.2], [0.75, 0.38, 3], [0.88, 0.45, 2]]) { g.beginPath(); g.ellipse(w * x, h * y, r, r * 0.75, 0, 0, Math.PI * 2); g.fillStyle = "#eeae34"; g.fill(); }
      g.fillStyle = GRASS[0]; g.fillRect(0, h * 0.52, w, h * 0.48);
      g.fillStyle = RIV[0]; g.beginPath(); g.moveTo(w * 0.62, h * 0.52); g.lineTo(w, h * 0.52); g.lineTo(w, h); g.lineTo(w * 0.86, h); g.fill();
      const m = SP.mill[0], mw = w * 0.42, mh = mw * m.height / m.width; g.drawImage(m, w * 0.6, h * 0.66 - mh, mw, mh);
      const wh = SP.mwheel[0], u = mw / 1400, ws = (WHEEL.r * 2 + 120) * u; g.drawImage(wh, w * 0.6 + WHEEL.x * u - ws / 2, h * 0.66 - mh + WHEEL.y * u - ws / 2, ws, ws);
      g.fillStyle = KERB[0]; g.beginPath(); g.moveTo(w * 0.42, h * 0.52); g.lineTo(w * 0.52, h * 0.52); g.lineTo(w * 0.8, h); g.lineTo(w * 0.0, h); g.fill();
      g.fillStyle = ROAD[0]; g.beginPath(); g.moveTo(w * 0.435, h * 0.52); g.lineTo(w * 0.505, h * 0.52); g.lineTo(w * 0.75, h); g.lineTo(w * 0.05, h); g.fill();
      const f = SP.fusilli0_0[0], fw = w * 0.1; g.drawImage(f, w * 0.02, h * 0.62 - fw * f.height / f.width, fw, fw * f.height / f.width);
      const f2 = SP.fusilli2_0[0]; g.drawImage(f2, w * 0.13, h * 0.58 - fw * 0.8 * f2.height / f2.width, fw * 0.8, fw * 0.8 * f2.height / f2.width);
      for (const [x, y, r] of [[0.3, 0.18, 7], [0.5, 0.08, 5], [0.42, 0.72, 9]]) { const mb = SP.mball[0]; g.drawImage(mb, w * x - r, h * y - r, r * 2, r * 2); }
    }, 2);
  }

  function setTrack(T) {
    TR = T; flakes.length = 0; FM.x = null;
    padAt = new Map();
    for (const p of T.pads || []) for (let k = 0; k < p.len; k++) { const i = (p.seg + k) % T.N; (padAt.get(i) || padAt.set(i, []).get(i)).push({ p, k }); }
  }
  function bakeAll(SP, WORLD_W) {
    const M = A.mips;
    SP.mill = M(millHouse()); SP.mwheel = M(millWheel());
    for (let f = 0; f < 3; f++) { SP["pour" + f] = M(pour(f)); SP["churn" + f] = M(churn(f)); SP["pbunt_" + f] = M(bunting(f)); }
    for (let f = 0; f < 4; f++) SP["bub" + f] = M(bubble(f));
    SP.ptower = M(ptower()); SP.panchor = M(panchor());
    for (let v = 0; v < 2; v++) { SP["lasagna" + v] = M(lasagna(v, false)); SP["lasagna" + v + "f"] = M(lasagna(v, true)); SP["wedge" + v] = M(wedge(v)); }
    for (let v = 0; v < 3; v++) { SP["blanket" + v] = M(blanket(v)); SP["bows" + v] = M(bows(v)); for (let f = 0; f < 3; f++) SP["fusilli" + v + "_" + f] = M(fusilli(v, f)); }
    SP.pot = M(pot()); SP.lamp = M(lamp()); SP.cwheel = M(cwheel()); SP.mmount = M(mount()); SP.mball = M(mball()); SP.mpile = M(mpile());
    SP.umbrella = M(umbrella()); SP.basil = M(basil()); SP.tomato = M(tomato()); SP.penne = M(penne());
    SP.psign = M(signBoard("Pasta Picnic", "this way!", 420, 320, (g) => { meatball(g, 52, 52, 30, 4); meatball(g, 368, 52, 30, 4); }));
    SP.msign = M(signBoard("Meatball", "shower ahead!", 320, 300, (g) => meatball(g, 160, 18, 22, 4)));
    SP.vsign = M(signBoard("Cheese Mill", "and the clock", 360, 300, null));
    for (let f = 0; f < 3; f++) SP["pp_rack" + f] = M(rack(f));
    for (let v = 0; v < 3; v++) SP["pp_bits" + v] = M(bits(v));
    SP.pp_fork = M(fork()); SP.pp_bale = M(bale()); SP.pp_grater = M(grater()); SP.pp_garlic = M(garlic()); SP.pp_crate = M(crate()); SP.pp_oil = M(oil());
    SP.ppuff = A.puff();
    Object.assign(WORLD_W, { pp_rack: 3900, pp_fork: 2300, pp_bale: 1150, pp_grater: 640, pp_garlic: 620, pp_crate: 914, pp_oil: 560, pp_bits0: 680, pp_bits1: 680, pp_bits2: 680,
      mill: 10000, ptower: 4940, panchor: 1300, phang: 1300, lasagna0: 2000, lasagna1: 2200, lasagna0f: 2000, lasagna1f: 2200,   // (r3-d2 review: narrower, so each block stands clearly on its own with ground between)
      blanket0: 1500, blanket1: 1500, blanket2: 1500,
      pot: 1700, lamp: 360, pbunt: 3300, psign: 1100, msign: 800, vsign: 900, cwheel: 1700, wedge0: 700, wedge1: 700, mmount: 9000, mpile: 800, umbrella: 1300,
      mbounce: 520, basil: 700, bows0: 640, bows1: 640, bows2: 640, tomato: 520, penne: 900, bubble: 420,
      fusilli0: 950, fusilli1: 880, fusilli2: 920 });
    for (const k in PADS) if (PADS[k][0] && WORLD_W[k]) WORLD_W[k] *= (PADS[k][1] + 2 * PADS[k][0]) / PADS[k][1];   // padded sides: same size art
    WW = WORLD_W; SPR = SP;
    FLAKE = A.bake(16, 16, (g) => { g.beginPath(); g.moveTo(3, 6); g.lineTo(11, 3); g.lineTo(13, 10); g.lineTo(5, 13); g.closePath(); g.fillStyle = "#fff6dc"; g.fill(); g.strokeStyle = "rgba(170,120,70,.6)"; g.lineWidth = 1.2; g.stroke(); }, 1);
  }

  return { bake: bakeAll, setTrack, sky: drawSky, haze: drawHaze, segment, special, obstacle, fx, card };
})();
