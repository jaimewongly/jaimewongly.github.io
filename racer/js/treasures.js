// Toot Toot Rally: one treasure per world, in place of the sweets. Flat house style: flat fills, the house brown
// outline (#7a4e32), no gradients, plump shapes, a twinkle. Gold-forward: the gold ones get a cream twinkle; the
// non-gold ones (strawberry, pearl, mango) get gold bits (seeds, a gold shell rim, gold freckles) and a gold twinkle,
// so the set reads as one family. Same job as the sweets: each one nudges your top speed up a little, up to 10 a race.
//
//   TREASURES.KINDS                 the list (id, name, one, world, tracks, pitch)
//   TREASURES.forTrack(trackId)     the kind for a track (falls back to the strawberry for any other track: every new
//                                   track needs its own kind here, see racer/docs/NEW-TRACK-CHECKLIST.md)
//   TREASURES.draw(g, id, s, o)     draw into a 2d context at size s (o: { shadow, twinkle, lw })
//   TREASURES.bake(id, px, o)       a canvas px x px (baked at 2x)
//   TREASURES.road(id)              the road sprite as mips (baked once per kind, then cached): no shadow, the game
//                                   draws TREASURES.shadow() on the road under the bob
//   TREASURES.icon(id, px)          a data URL for the HUD counter (thicker outline, no shadow, no twinkle)
//   TREASURES.hud(kind)             swap the counter's picture and title to this kind
//   TREASURES.count(n, kind)        "3 gold nuggets", "1 pearl"
window.TREASURES = (() => {
  "use strict";
  const O = "#7a4e32", CREAM = "#fffaf3";
  const GOLD = "#ffd45e", GOLD_M = "#f6b93f", GOLD_D = "#e39a2e", GOLD_L = "#fff0b8";

  // pitch: the pick-up chime per treasure (1 = the old sweet chime)
  const KINDS = [
    { id: "strawberry", name: "Strawberries", one: "strawberry", world: "Windmill Garden", tracks: ["garden"], pitch: 1 },
    { id: "pearl", name: "Pearls", one: "pearl", world: "Seaside Harbour", tracks: ["harbour"], pitch: 1.12 },
    { id: "nugget", name: "Gold Nuggets", one: "gold nugget", world: "Tumbleweed Gulch", tracks: ["west"], pitch: 0.89 },
    { id: "ticket", name: "Golden Tickets", one: "golden ticket", world: "Fairground", tracks: ["fair", "fairground"], pitch: 1.06 },
    { id: "leaf", name: "Gold Maple Leaves", one: "gold maple leaf", world: "Rocky Mountain Trek", tracks: ["mountain"], pitch: 0.94 },
    { id: "mango", name: "Mangos", one: "mango", world: "Jungle", tracks: ["jungle"], pitch: 0.84 },
    { id: "star", name: "Gold Stars", one: "gold star", world: "Cloud Castle", tracks: ["sky", "clouds", "castle"], pitch: 1.19 },
    { id: "acorn", name: "Gold Acorns", one: "gold acorn", world: "Treetop City", tracks: ["treetop", "tree"], pitch: 1.0 },
    { id: "bowtie", name: "Golden Bow-Ties", one: "golden bow-tie", world: "Pasta Picnic", tracks: ["pasta"], pitch: 1.1 },
    { id: "macaron", name: "Golden Macarons", one: "golden macaron", world: "Dessert Mountain", tracks: ["dessert"], pitch: 1.15 },
    { id: "pumpkin", name: "Golden Pumpkins", one: "golden pumpkin", world: "Autumn Harvest Farm", tracks: ["farm"], pitch: 0.97 },
    { id: "pineapple", name: "Golden Pineapples", one: "golden pineapple", world: "Aloha Volcano Island", tracks: ["volcano"], pitch: 0.98 },
    { id: "doubloon", name: "Gold Doubloons", one: "gold doubloon", world: "Pirate Treasure Cove", tracks: ["pirate"], pitch: 1.03 },
    { id: "sakura", name: "Golden Sakura Blossoms", one: "golden sakura blossom", world: "Cherry Blossom Valley", tracks: ["blossom"], pitch: 1.08 },
    { id: "shell", name: "Golden Seashells", one: "golden seashell", world: "Under the Sea Tunnel", tracks: ["sea"], pitch: 1.08 },
    { id: "bell", name: "Golden Sleigh Bells", one: "golden sleigh bell", world: "Snowy Holiday Village", tracks: ["snow"], pitch: 1.16 },
    { id: "sparkler", name: "Golden Sparklers", one: "golden sparkler", world: "Twinkle City Rooftops", tracks: ["city"], pitch: 1.13 },
    { id: "gem", name: "Rainbow Gems", one: "rainbow gem", world: "Crystal Gem Mine", tracks: ["mine"], pitch: 1.24 },
    { id: "moon", name: "Golden Moons", one: "golden moon", world: "Starry Moon Run", tracks: ["moon"], pitch: 1.13 },
    { id: "quill", name: "Golden Quills", one: "golden quill", world: "Giant Library", tracks: ["library"], pitch: 1.08 },
    { id: "seed", name: "Sunflower Seeds", one: "sunflower seed", world: "Hamster Hideaway", tracks: ["hamster"], pitch: 1.18 },   // [hamster]
    { id: "ammonite", name: "Golden Ammonites", one: "golden ammonite", world: "Hoodoo Badlands", tracks: ["hoodoo"], pitch: 0.96 },   // HOODOO
    // the Daydream Cup (cup 7)
    { id: "pancake", name: "Golden Pancakes", one: "golden pancake", world: "Pancake Peaks", tracks: ["pancake"], pitch: 1.02 },
    { id: "watch", name: "Golden Pocket Watches", one: "golden pocket watch", world: "Tick Tock Speedway", tracks: ["clock"], pitch: 1.2 },
    { id: "duck", name: "Golden Rubber Ducks", one: "golden rubber duck", world: "Splash Slide Park", tracks: ["splash"], pitch: 1.14 },
    { id: "egg", name: "Golden Eggs", one: "golden egg", world: "Up the Beanstalk", tracks: ["beanstalk"], pitch: 1.06 },
  ];
  const forTrack = (t) => KINDS.find((k) => k.tracks.includes(t)) || KINDS[0];

  // ---------- path helpers ----------
  function circ(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); }
  function ell(g, x, y, rx, ry, rot) { g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); }
  function poly(g, pts) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); }
  // a polygon with every corner rounded (plump, never spiky)
  function roundPoly(g, pts, r) {
    const n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    g.beginPath(); const m0 = mid(pts[n - 1], pts[0]); g.moveTo(m0[0], m0[1]);
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n], m = mid(p, q); g.arcTo(p[0], p[1], m[0], m[1], Array.isArray(r) ? r[i] : r); }
    g.closePath();
  }
  function starPts(cx, cy, r, ri, n) {
    const out = []; n = n || 5;
    for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? ri : r; out.push([cx + q * Math.cos(a), cy + q * Math.sin(a)]); }
    return out;
  }
  // fill a shape, then shade a crescent of it (flat: two flat colours, no gradient)
  function shadeIn(g, pathFn, col, dx, dy, ox, oy, rx, ry) {
    g.save(); pathFn(); g.clip();
    ell(g, ox + dx, oy + dy, rx, ry); g.fillStyle = col; g.fill();
    g.restore();
  }
  function outline(g, lw) { g.strokeStyle = O; g.lineWidth = lw; g.stroke(); }
  // a four-point twinkle
  function twinkle(g, x, y, r, fill, lw) {
    const k = r * 0.2; g.beginPath(); g.moveTo(x, y - r);
    g.quadraticCurveTo(x + k, y - k, x + r, y); g.quadraticCurveTo(x + k, y + k, x, y + r);
    g.quadraticCurveTo(x - k, y + k, x - r, y); g.quadraticCurveTo(x - k, y - k, x, y - r); g.closePath();
    g.fillStyle = fill; g.fill(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
  }
  function shine(g, x, y, rx, ry, rot) { ell(g, x, y, rx, ry, rot); g.fillStyle = "rgba(255,255,255,.9)"; g.fill(); }

  // ---------- the treasures, each in a 100 x 100 box, standing on y ~ 88 ----------
  const ART = {
    strawberry(g, L) {
      const body = () => { g.beginPath(); g.moveTo(50, 90); g.bezierCurveTo(26, 82, 12, 58, 17, 41); g.bezierCurveTo(21, 27, 37, 24, 50, 29);
        g.bezierCurveTo(63, 24, 79, 27, 83, 41); g.bezierCurveTo(88, 58, 74, 82, 50, 90); g.closePath(); };
      body(); g.fillStyle = "#ff5f73"; g.fill();
      shadeIn(g, body, "#e8465d", 0, 0, 66, 70, 26, 24);
      shadeIn(g, body, "#ff5f73", 0, 0, 56, 56, 28, 27);
      body(); outline(g, L);
      // gold seeds
      for (const [x, y, a] of [[33, 44, -0.4], [50, 42, 0], [67, 44, 0.4], [27, 58, -0.5], [42, 56, -0.2], [58, 56, 0.2], [73, 58, 0.5], [36, 70, -0.3], [50, 70, 0], [64, 70, 0.3], [50, 82, 0]]) {
        ell(g, x, y, 2.4, 3.6, a); g.fillStyle = GOLD; g.fill(); g.strokeStyle = "#c9733a"; g.lineWidth = 1.2; g.stroke();
      }
      shine(g, 30, 42, 4.5, 8, 0.5);
      // leafy cap and stem
      g.fillStyle = "#86d07e";
      for (const [x, y, rx, ry, a] of [[36, 28, 13, 5.5, -0.35], [64, 28, 13, 5.5, 0.35], [44, 24, 5.5, 10, -0.5], [56, 24, 5.5, 10, 0.5]]) { ell(g, x, y, rx, ry, a); g.fill(); outline(g, L * 0.8); }
      ell(g, 50, 27, 9, 5); g.fillStyle = "#86d07e"; g.fill();
      g.beginPath(); g.moveTo(50, 24); g.quadraticCurveTo(50, 14, 55, 9); g.strokeStyle = O; g.lineWidth = L * 1.9; g.stroke(); g.strokeStyle = "#5faa58"; g.lineWidth = L * 0.8; g.stroke();
    },
    pearl(g, L) {
      const lidEdge = (move) => {   // the scalloped top edge of the lid (behind the pearl)
        const cx = 50, cy = 66, R = 40, n = 6, a0 = Math.PI * 1.1, a1 = Math.PI * 1.9;
        for (let i = 0; i <= n; i++) {
          const a = a0 + (a1 - a0) * (i / n), x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
          if (i === 0) { move ? g.moveTo(x, y) : g.lineTo(x, y); continue; }
          const am = a0 + (a1 - a0) * ((i - 0.5) / n); g.quadraticCurveTo(cx + (R + 7) * Math.cos(am), cy + (R + 7) * Math.sin(am), x, y);
        }
      };
      // the lid
      const lid = () => { g.beginPath(); g.moveTo(50, 80); g.lineTo(50 + 40 * Math.cos(Math.PI * 1.1), 66 + 40 * Math.sin(Math.PI * 1.1)); lidEdge(false); g.closePath(); };
      lid(); g.fillStyle = "#ffd3dc"; g.fill(); outline(g, L);
      g.strokeStyle = "#f2aebd"; g.lineWidth = 2.4;
      for (let i = 1; i < 6; i++) { const a = Math.PI * 1.1 + Math.PI * 0.8 * (i / 6); g.beginPath(); g.moveTo(50, 74); g.lineTo(50 + 34 * Math.cos(a), 66 + 34 * Math.sin(a)); g.stroke(); }
      // gold rim on the lid
      g.beginPath(); lidEdge(true); g.strokeStyle = O; g.lineWidth = L + 4; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 3.6; g.stroke();
      // the pearl
      const pearl = () => circ(g, 50, 52, 19);
      pearl(); g.fillStyle = "#f7f1fb"; g.fill();
      shadeIn(g, pearl, "#e3d5ef", 0, 0, 58, 60, 18, 18);
      shadeIn(g, pearl, "#f7f1fb", 0, 0, 52, 54, 19, 18);
      pearl(); outline(g, L);
      shine(g, 43, 45, 6, 4, -0.6); circ(g, 56, 60, 1.8); g.fillStyle = "rgba(255,255,255,.9)"; g.fill();
      // the front of the shell, with a gold rim
      const front = () => { g.beginPath(); g.moveTo(9, 61); g.bezierCurveTo(30, 73, 70, 73, 91, 61); g.bezierCurveTo(89, 80, 68, 92, 50, 92); g.bezierCurveTo(32, 92, 11, 80, 9, 61); g.closePath(); };
      front(); g.fillStyle = "#ffc0cd"; g.fill();
      shadeIn(g, front, "#f5a3b5", 0, 0, 50, 98, 40, 12);
      g.save(); front(); g.clip(); g.strokeStyle = "#ef9fb1"; g.lineWidth = 2.4;
      for (let i = -3; i <= 3; i++) { if (!i) continue; g.beginPath(); g.moveTo(50, 92); g.lineTo(50 + i * 13, 66); g.stroke(); }
      g.beginPath(); g.moveTo(50, 92); g.lineTo(50, 70); g.stroke(); g.restore();
      front(); outline(g, L);
      g.beginPath(); g.moveTo(9, 61); g.bezierCurveTo(30, 73, 70, 73, 91, 61); g.strokeStyle = O; g.lineWidth = L + 4; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 3.6; g.stroke();
      circ(g, 50, 90, 4); g.fillStyle = GOLD; g.fill(); outline(g, L * 0.6);
    },
    nugget(g, L) {
      const P = [[18, 56], [26, 34], [46, 20], [68, 24], [84, 42], [82, 64], [62, 80], [34, 78]];
      const body = () => roundPoly(g, P, 9);
      body(); g.fillStyle = GOLD; g.fill();
      g.save(); body(); g.clip();
      poly(g, [[52, 50], [90, 38], [90, 90], [30, 90], [38, 70]]); g.fillStyle = GOLD_M; g.fill();
      poly(g, [[60, 66], [92, 52], [92, 92], [44, 92]]); g.fillStyle = GOLD_D; g.fill();
      poly(g, [[22, 40], [44, 18], [56, 30], [50, 46], [30, 50]]); g.fillStyle = GOLD_L; g.fill();
      g.restore();
      // facet lines
      g.strokeStyle = "#c9842a"; g.lineWidth = 2;
      g.beginPath(); g.moveTo(30, 50); g.lineTo(50, 46); g.lineTo(52, 50); g.lineTo(60, 66); g.moveTo(52, 50); g.lineTo(80, 40); g.stroke();
      body(); outline(g, L);
      // a little nugget buddy
      const bud = () => roundPoly(g, [[70, 78], [76, 68], [88, 68], [92, 80], [84, 88], [72, 88]], 4);
      bud(); g.fillStyle = GOLD; g.fill();
      g.save(); bud(); g.clip(); poly(g, [[82, 76], [96, 72], [96, 94], [72, 94]]); g.fillStyle = GOLD_D; g.fill(); g.restore();
      bud(); outline(g, L * 0.85);
      shine(g, 36, 38, 7, 4.2, -0.7); shine(g, 76, 72, 2.5, 1.6, -0.6);
    },
    ticket(g, L) {
      g.save(); g.translate(50, 54); g.rotate(-0.22); g.translate(-50, -54);
      const x0 = 10, x1 = 90, y0 = 32, y1 = 76, b = 7;
      const t = () => {
        g.beginPath(); g.moveTo(x0 + b, y0); g.lineTo(x1 - b, y0); g.arc(x1, y0, b, Math.PI, Math.PI / 2, true);
        g.lineTo(x1, y1 - b); g.arc(x1, y1, b, Math.PI * 1.5, Math.PI, true);
        g.lineTo(x0 + b, y1); g.arc(x0, y1, b, 0, Math.PI * 1.5, true);
        g.lineTo(x0, y0 + b); g.arc(x0, y0, b, Math.PI / 2, 0, true); g.closePath();
      };
      t(); g.fillStyle = GOLD; g.fill();
      g.save(); t(); g.clip(); g.fillStyle = GOLD_M; g.fillRect(0, y1 - 8, 100, 20); g.restore();
      t(); outline(g, L);
      // inner border and the tear-off line
      g.strokeStyle = GOLD_D; g.lineWidth = 2.4; g.setLineDash([]);
      g.beginPath(); g.roundRect ? g.roundRect(x0 + 8, y0 + 7, 52, y1 - y0 - 14, 4) : g.rect(x0 + 8, y0 + 7, 52, y1 - y0 - 14); g.stroke();
      g.setLineDash([3.2, 3.6]); g.strokeStyle = O; g.lineWidth = 2.2; g.beginPath(); g.moveTo(68, y0 + 4); g.lineTo(68, y1 - 4); g.stroke(); g.setLineDash([]);
      // a star in the middle, a dot on the stub
      roundPoly(g, starPts(36, 54, 13, 6.2), 2); g.fillStyle = CREAM; g.fill(); outline(g, L * 0.7);
      circ(g, 79, 54, 4.6); g.fillStyle = CREAM; g.fill(); outline(g, L * 0.6);
      shine(g, 22, 38, 5, 2.4, 0);
      g.restore();
    },
    leaf(g, L) {
      const R = [[50, 6], [58, 22], [66, 17], [64, 37], [79, 26], [76, 40], [93, 41], [81, 52], [86, 58], [64, 63], [67, 72], [52, 66]];
      // right side down to the stem, then the left side (mirrored) back up
      const pts = R.concat([[48, 66]]).concat(R.slice(1, -1).reverse().map(([x, y]) => [100 - x, y]));
      const body = () => roundPoly(g, pts, 2.6);
      // stem first (behind)
      g.beginPath(); g.moveTo(50, 60); g.quadraticCurveTo(51, 78, 56, 90); g.strokeStyle = O; g.lineWidth = L * 2.1; g.stroke(); g.strokeStyle = GOLD_D; g.lineWidth = L * 0.9; g.stroke();
      body(); g.fillStyle = GOLD; g.fill();
      g.save(); body(); g.clip(); g.fillStyle = GOLD_M; g.fillRect(50, 0, 60, 100); g.restore();
      // veins
      g.strokeStyle = GOLD_D; g.lineWidth = 2.4;
      for (const [x, y] of [[50, 14], [84, 43], [16, 43], [72, 30], [28, 30]]) { g.beginPath(); g.moveTo(50, 62); g.lineTo(50 + (x - 50) * 0.82, 62 + (y - 62) * 0.82); g.stroke(); }
      body(); outline(g, L);
      shine(g, 33, 40, 5, 2.6, -0.6);
    },
    mango(g, L) {
      // a plump kidney bean, lying on a slant: round shoulder up top right, a gentle dip along the bottom left
      g.save(); g.translate(50, 58); g.rotate(-0.62);
      const body = () => { g.beginPath(); g.moveTo(-40, 2); g.bezierCurveTo(-42, -24, 2, -34, 30, -22); g.bezierCurveTo(48, -14, 48, 12, 32, 22);
        g.bezierCurveTo(18, 30, 4, 18, -8, 22); g.bezierCurveTo(-24, 28, -39, 20, -40, 2); g.closePath(); };
      body(); g.fillStyle = "#ffc23f"; g.fill();
      shadeIn(g, body, "#ff8c5a", 0, 0, 30, -18, 26, 20);       // a rosy blush on the shoulder
      shadeIn(g, body, "#ef9e2f", 0, 0, -2, 40, 46, 18);        // a darker underside
      body(); outline(g, L);
      for (const [x, y] of [[22, -16], [32, -8], [36, -20], [24, -4]]) { circ(g, x, y, 1.8); g.fillStyle = GOLD_L; g.fill(); }   // gold freckles
      shine(g, -24, -6, 4.2, 8.5, 1.2);
      g.restore();
      // stem and leaf at the shoulder
      g.beginPath(); g.moveTo(68, 25); g.quadraticCurveTo(69, 17, 75, 12); g.strokeStyle = O; g.lineWidth = L * 1.9; g.stroke(); g.strokeStyle = "#a9713f"; g.lineWidth = L * 0.8; g.stroke();
      const leaf = () => { g.beginPath(); g.moveTo(72, 15); g.quadraticCurveTo(70, 1, 50, 4); g.quadraticCurveTo(55, 18, 72, 15); g.closePath(); };
      leaf(); g.fillStyle = "#86d07e"; g.fill(); outline(g, L * 0.8);
      g.beginPath(); g.moveTo(69, 13); g.quadraticCurveTo(62, 7, 54, 6); g.strokeStyle = "#5faa58"; g.lineWidth = 2; g.stroke();
      ell(g, 68, 25, 5.5, 3, -0.5); g.fillStyle = GOLD; g.fill(); outline(g, L * 0.6);   // a gold cap where the stem meets the fruit
    },
    star(g, L) {
      const pts = starPts(50, 53, 43, 21);
      const body = () => roundPoly(g, pts, 6);
      body(); g.fillStyle = GOLD; g.fill();
      g.save(); body(); g.clip();
      for (let i = 0; i < 5; i++) { const tip = pts[i * 2], inner = pts[i * 2 + 1]; poly(g, [[50, 53], tip, inner]); g.fillStyle = GOLD_M; g.fill(); }
      g.restore();
      body(); outline(g, L);
      shine(g, 36, 40, 5, 3, -0.6); circ(g, 50, 21, 2.4); g.fillStyle = "rgba(255,255,255,.9)"; g.fill();
    },
    acorn(g, L) {
      // the nut: a plump gold egg, a little point at the bottom
      const nut = () => { g.beginPath(); g.moveTo(22, 46); g.bezierCurveTo(20, 70, 36, 86, 50, 91); g.bezierCurveTo(64, 86, 80, 70, 78, 46); g.closePath(); };
      nut(); g.fillStyle = GOLD; g.fill();
      shadeIn(g, nut, GOLD_M, 0, 0, 70, 74, 24, 30);
      nut(); outline(g, L);
      shine(g, 34, 60, 4, 8, 0.3);
      // the cap: a darker gold dome with a criss-cross of scales and a stalk
      const cap = () => { g.beginPath(); g.moveTo(14, 50); g.bezierCurveTo(12, 26, 34, 16, 50, 16); g.bezierCurveTo(66, 16, 88, 26, 86, 50); g.quadraticCurveTo(50, 58, 14, 50); g.closePath(); };
      cap(); g.fillStyle = GOLD_D; g.fill();
      g.save(); cap(); g.clip(); g.strokeStyle = "#c9842a"; g.lineWidth = 2.2;
      for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(50 + k * 12 - 20, 14); g.lineTo(50 + k * 12 + 20, 56); g.moveTo(50 + k * 12 + 20, 14); g.lineTo(50 + k * 12 - 20, 56); g.stroke(); }
      ell(g, 40, 26, 14, 5, -0.3); g.fillStyle = "rgba(255,240,184,.7)"; g.fill();
      g.restore();
      cap(); outline(g, L);
      g.beginPath(); g.moveTo(50, 17); g.quadraticCurveTo(51, 8, 58, 5); g.strokeStyle = O; g.lineWidth = L * 1.9; g.stroke(); g.strokeStyle = GOLD_D; g.lineWidth = L * 0.8; g.stroke();
    },
    bowtie(g, L) {
      // a golden farfalle: two fan-shaped wings pinched in the middle, ruffled outer edges, a little knot
      const wing = (s) => { g.beginPath(); g.moveTo(50, 50); g.bezierCurveTo(50 + s * 10, 30, 50 + s * 26, 18, 50 + s * 40, 22);
        for (let k = 0; k < 5; k++) { const y = 22 + k * 12; g.quadraticCurveTo(50 + s * (49 + (k % 2) * 2), y + 6, 50 + s * 40, y + 12); }
        g.bezierCurveTo(50 + s * 26, 86, 50 + s * 10, 72, 50, 50); g.closePath(); };
      for (const s of [-1, 1]) {
        wing(s); g.fillStyle = GOLD; g.fill();
        shadeIn(g, () => wing(s), GOLD_M, 0, 0, 50 + s * 30, 74, 26, 16);
        g.save(); wing(s); g.clip(); g.strokeStyle = GOLD_D; g.lineWidth = 2.4;
        for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(50 + s * 8, 50); g.quadraticCurveTo(50 + s * 24, 50 - 22 + k * 11, 50 + s * 42, 22 + k * 15); g.stroke(); }
        g.restore();
        wing(s); outline(g, L);
      }
      ell(g, 50, 50, 9, 14); g.fillStyle = GOLD_D; g.fill(); outline(g, L);
      g.beginPath(); g.moveTo(46, 40); g.lineTo(54, 40); g.moveTo(45, 50); g.lineTo(55, 50); g.moveTo(46, 60); g.lineTo(54, 60); g.strokeStyle = "#c9842a"; g.lineWidth = 2; g.stroke();
      shine(g, 30, 34, 6, 3, -0.6); shine(g, 66, 32, 4, 2.4, 0.5);
    },
    pineapple(g, L) {
      // a golden pineapple: a plump oval body crossed with diamond scales (each with a little dot), a green crown of
      // pointy leaves on top
      const body = () => { ell(g, 50, 64, 27, 32); };
      const leafP = (x0, tx, ty, w) => { g.beginPath(); g.moveTo(x0 - w, 36); g.quadraticCurveTo((x0 + tx) / 2 - w * 0.6, (36 + ty) / 2, tx, ty); g.quadraticCurveTo((x0 + tx) / 2 + w * 0.6, (36 + ty) / 2, x0 + w, 36); g.closePath(); };
      for (const [x0, tx, ty, w, c] of [[44, 20, 14, 6, "#3f9a5a"], [56, 80, 14, 6, "#3f9a5a"], [47, 34, 4, 6, "#5fbf6a"], [53, 66, 4, 6, "#5fbf6a"], [50, 50, -2, 7, "#7ad67e"]]) { leafP(x0, tx, ty, w); g.fillStyle = c; g.fill(); outline(g, L * 0.8); }
      body(); g.fillStyle = GOLD; g.fill();
      shadeIn(g, body, GOLD_M, 0, 0, 68, 86, 26, 22);
      g.save(); body(); g.clip(); g.strokeStyle = GOLD_D; g.lineWidth = 2.4;
      for (let k = -4; k <= 4; k++) { g.beginPath(); g.moveTo(50 + k * 12 - 30, 30); g.lineTo(50 + k * 12 + 30, 98); g.stroke(); g.beginPath(); g.moveTo(50 + k * 12 + 30, 30); g.lineTo(50 + k * 12 - 30, 98); g.stroke(); }
      g.fillStyle = "#c9842a"; for (let r = 0; r < 6; r++) for (let c = -3; c <= 3; c++) { const x = 50 + c * 12 + (r % 2) * 6, y = 40 + r * 10; circ(g, x, y, 1.6); g.fill(); }
      g.restore();
      body(); outline(g, L);
      shine(g, 36, 48, 6, 3.4, -0.5); shine(g, 34, 66, 3.4, 2, -0.4);
    },
    macaron(g, L) {
      // a golden macaron: two domed gold shells with their ruffled feet, a fat swirl of strawberry cream between
      const top = () => { g.beginPath(); g.moveTo(14, 50); g.bezierCurveTo(14, 26, 32, 20, 50, 20); g.bezierCurveTo(68, 20, 86, 26, 86, 50); g.closePath(); };
      const bot = () => { g.beginPath(); g.moveTo(16, 62); g.lineTo(84, 62); g.bezierCurveTo(84, 78, 70, 84, 50, 84); g.bezierCurveTo(30, 84, 16, 78, 16, 62); g.closePath(); };
      // the cream: ruffled edges peeking out between the shells
      g.beginPath(); g.moveTo(12, 52); for (let k = 0; k < 8; k++) g.quadraticCurveTo(15 + k * 9.5, 64, 21 + k * 9.5, 56); g.lineTo(88, 52); g.closePath();
      g.fillStyle = "#ffb3cb"; g.fill(); outline(g, L * 0.8);
      bot(); g.fillStyle = GOLD; g.fill(); shadeIn(g, bot, GOLD_M, 0, 0, 66, 84, 30, 14); bot(); outline(g, L);
      top(); g.fillStyle = GOLD; g.fill(); shadeIn(g, top, GOLD_M, 0, 0, 70, 52, 26, 14); top(); outline(g, L);
      // the ruffled feet along each shell's edge
      for (const y of [50, 62]) { g.beginPath(); g.moveTo(16, y); for (let k = 0; k < 9; k++) g.quadraticCurveTo(19 + k * 7.6, y + (y < 55 ? 5 : -5), 23.6 + k * 7.6, y); g.strokeStyle = GOLD_D; g.lineWidth = 2.6; g.stroke(); }
      shine(g, 34, 30, 7, 3.4, -0.4); shine(g, 30, 70, 4, 2, -0.3);
    },
    pumpkin(g, L) {
      // a golden pumpkin: round and ribbed, a curly stem, one little leaf and a tendril
      const body = () => ell(g, 50, 60, 38, 30);
      body(); g.fillStyle = GOLD; g.fill();
      shadeIn(g, body, GOLD_M, 0, 0, 66, 74, 30, 20);
      g.save(); body(); g.clip(); g.strokeStyle = GOLD_D; g.lineWidth = 2.6;
      for (const k of [-0.62, -0.25, 0.25, 0.62]) { g.beginPath(); g.moveTo(50 + k * 18, 31); g.quadraticCurveTo(50 + k * 62, 60, 50 + k * 18, 90); g.stroke(); }
      g.restore();
      body(); outline(g, L);
      shine(g, 32, 48, 6, 3.4, -0.5);
      g.beginPath(); g.moveTo(47, 33); g.quadraticCurveTo(45, 20, 52, 13); g.lineTo(57, 16); g.quadraticCurveTo(52, 22, 54, 33); g.closePath(); g.fillStyle = GOLD_D; g.fill(); outline(g, L);
      g.beginPath(); g.moveTo(55, 30); g.quadraticCurveTo(68, 16, 78, 24); g.quadraticCurveTo(68, 34, 55, 30); g.closePath(); g.fillStyle = GOLD_M; g.fill(); outline(g, L);
      g.beginPath(); g.moveTo(45, 30); g.quadraticCurveTo(34, 26, 34, 18); g.quadraticCurveTo(36, 12, 40, 16); g.strokeStyle = O; g.lineWidth = L * 0.7; g.stroke();
    },
    doubloon(g, L) {
      // a gold doubloon, a fat coin tipped a little towards you: its thick milled edge, a raised rim with a ring of
      // beads, and the cove's own emblem stamped in the middle (a heart over an anchor, like the jolly flag)
      const face = () => ell(g, 50, 50, 37, 33);
      g.beginPath(); g.ellipse(50, 58, 37, 33, 0, 0, Math.PI); g.lineTo(13, 50); g.ellipse(50, 50, 37, 33, 0, Math.PI, Math.PI * 2); g.closePath();
      g.fillStyle = GOLD_D; g.fill(); outline(g, L);
      for (let k = 1; k < 12; k++) { const a = Math.PI * k / 12, x = 50 - Math.cos(a) * 37, y = 50 + Math.sin(a) * 33; g.beginPath(); g.moveTo(x, y + 1.5); g.lineTo(x, y + 7); g.strokeStyle = GOLD_M; g.lineWidth = 2; g.stroke(); }
      face(); g.fillStyle = GOLD; g.fill(); shadeIn(g, face, GOLD_M, 0, 0, 66, 66, 30, 26); face(); outline(g, L);
      ell(g, 50, 50, 28, 25); g.strokeStyle = GOLD_D; g.lineWidth = 2.6; g.stroke();
      for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; circ(g, 50 + Math.cos(a) * 32.5, 50 + Math.sin(a) * 29, 1.6); g.fillStyle = GOLD_L; g.fill(); }
      // the emblem: an anchor with a little heart on its ring
      g.strokeStyle = GOLD_D; g.lineCap = "round"; g.lineWidth = 4.4;
      g.beginPath(); g.moveTo(50, 40); g.lineTo(50, 66); g.moveTo(41, 46); g.lineTo(59, 46); g.moveTo(36, 58); g.quadraticCurveTo(38, 68, 50, 68); g.quadraticCurveTo(62, 68, 64, 58); g.stroke();
      g.beginPath(); g.moveTo(50, 37); g.bezierCurveTo(46, 31, 39, 34, 42, 39); g.lineTo(50, 45); g.lineTo(58, 39); g.bezierCurveTo(61, 34, 54, 31, 50, 37); g.closePath(); g.fillStyle = "#ff8a8a"; g.fill(); g.strokeStyle = O; g.lineWidth = 2; g.stroke();
      shine(g, 32, 34, 7, 3.6, -0.6); shine(g, 66, 70, 3, 1.6, -0.6);
    },
    sakura(g, L) {
      // a golden cherry blossom: five round petals, each with the little notch at its tip, a dark gold heart with stamens
      const petal = (k) => { const a = -Math.PI / 2 + k * Math.PI * 2 / 5; g.save(); g.translate(50, 54); g.rotate(a + Math.PI / 2);
        g.beginPath(); g.moveTo(0, -4); g.bezierCurveTo(-16, -12, -20, -32, -9, -40); g.lineTo(0, -35); g.lineTo(9, -40); g.bezierCurveTo(20, -32, 16, -12, 0, -4); g.closePath(); g.restore(); };
      for (let k = 0; k < 5; k++) {
        petal(k); g.fillStyle = GOLD; g.fill();
        const a = -Math.PI / 2 + k * Math.PI * 2 / 5; shadeIn(g, () => petal(k), GOLD_M, 0, 0, 50 + Math.cos(a + 0.5) * 30, 54 + Math.sin(a + 0.5) * 30, 14, 10);
        petal(k); outline(g, L);
        g.save(); g.translate(50, 54); g.rotate(a + Math.PI / 2); g.beginPath(); g.moveTo(0, -10); g.lineTo(0, -26); g.strokeStyle = GOLD_D; g.lineWidth = 2.2; g.stroke(); g.restore();
      }
      circ(g, 50, 54, 10); g.fillStyle = GOLD_D; g.fill(); outline(g, L * 0.8);
      for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; g.beginPath(); g.moveTo(50 + Math.cos(a) * 6, 54 + Math.sin(a) * 6); g.lineTo(50 + Math.cos(a) * 15, 54 + Math.sin(a) * 15); g.strokeStyle = "#c9842a"; g.lineWidth = 2; g.stroke(); circ(g, 50 + Math.cos(a) * 16, 54 + Math.sin(a) * 16, 2.4); g.fillStyle = "#fff1b0"; g.fill(); }
      shine(g, 36, 26, 5, 2.6, -0.5); shine(g, 22, 52, 4, 2, -1.2);
    },
    shell(g, L) {
      // a golden seashell: a plump spiral nautilus, its whorls curling in to the middle, ribs fanning round it
      const body = () => { g.beginPath(); g.moveTo(80, 82); g.bezierCurveTo(88, 60, 84, 30, 58, 20); g.bezierCurveTo(34, 12, 14, 30, 14, 52); g.bezierCurveTo(14, 70, 28, 84, 46, 86); g.lineTo(80, 82); g.closePath(); };
      body(); g.fillStyle = GOLD; g.fill();
      shadeIn(g, body, GOLD_M, 0, 0, 62, 80, 30, 18);
      body(); outline(g, L);
      // the ribs, fanning out from the spiral's heart
      g.save(); body(); g.clip();
      for (let k = 0; k < 9; k++) { const a = -2.9 + k * 0.42; g.beginPath(); g.moveTo(46 + Math.cos(a) * 14, 54 + Math.sin(a) * 14); g.lineTo(46 + Math.cos(a) * 44, 54 + Math.sin(a) * 44); g.strokeStyle = GOLD_D; g.lineWidth = 2.6; g.stroke(); }
      g.restore();
      // the spiral: whorls curling in
      g.beginPath(); for (let k = 0; k <= 60; k++) { const a = k / 60 * Math.PI * 3.2 + 0.4, r = 22 * Math.pow(0.62, k / 60 * 3.2 / 1.2); const x = 46 + Math.cos(a) * r, y = 54 + Math.sin(a) * r; k ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.strokeStyle = O; g.lineWidth = L * 0.75; g.stroke();
      ell(g, 47, 54, 5, 5); g.fillStyle = GOLD_M; g.fill(); outline(g, L * 0.6);
      // the opening's lip, a soft pink
      g.beginPath(); g.moveTo(80, 82); g.quadraticCurveTo(70, 70, 56, 84); g.quadraticCurveTo(68, 88, 80, 82); g.closePath(); g.fillStyle = "#ffc2b5"; g.fill(); outline(g, L * 0.7);
      shine(g, 30, 36, 7, 3.6, -0.7); shine(g, 66, 30, 3.4, 2, 0.5);
    },
    bell(g, L) {
      // a pair of golden sleigh bells on a red ribbon bow: round bells, a band round each middle, the slot and the ball
      const one = (cx, cy, r, rot) => {
        g.save(); g.translate(cx, cy); g.rotate(rot);
        const body = () => { g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.closePath(); };
        body(); g.fillStyle = GOLD; g.fill();
        shadeIn(g, body, GOLD_M, 0, 0, r * 0.4, r * 0.5, r * 0.9, r * 0.8);
        body(); outline(g, L);
        g.beginPath(); g.moveTo(-r, -r * 0.08); g.quadraticCurveTo(0, r * 0.16, r, -r * 0.08); g.strokeStyle = GOLD_D; g.lineWidth = L * 1.1; g.stroke();
        g.beginPath(); g.moveTo(-r * 0.62, r * 0.42); g.quadraticCurveTo(0, r * 0.74, r * 0.62, r * 0.42); g.strokeStyle = O; g.lineWidth = L * 0.9; g.stroke();
        ell(g, 0, r * 0.7, r * 0.15, r * 0.12); g.fillStyle = O; g.fill();
        ell(g, 0, -r * 1.02, r * 0.22, r * 0.16); g.fillStyle = GOLD_D; g.fill(); outline(g, L * 0.6);
        shine(g, -r * 0.42, -r * 0.42, r * 0.26, r * 0.14, -0.7);
        g.restore();
      };
      one(33, 62, 21, -0.25); one(67, 62, 21, 0.25);
      // the red ribbon bow on top, its tails hanging down between the bells
      const R = "#e2524a", RD = "#b83c36";
      g.beginPath(); g.moveTo(50, 30); g.quadraticCurveTo(44, 44, 40, 52); g.lineTo(46, 52); g.lineTo(50, 40); g.lineTo(54, 52); g.lineTo(60, 52); g.quadraticCurveTo(56, 44, 50, 30); g.closePath(); g.fillStyle = R; g.fill(); outline(g, L * 0.8);
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(50, 28); g.quadraticCurveTo(50 + s * 20, 8, 50 + s * 24, 24); g.quadraticCurveTo(50 + s * 20, 36, 50, 28); g.closePath(); g.fillStyle = R; g.fill(); outline(g, L * 0.8);
        g.beginPath(); g.moveTo(50 + s * 6, 27); g.quadraticCurveTo(50 + s * 15, 20, 50 + s * 18, 25); g.strokeStyle = RD; g.lineWidth = L * 0.5; g.stroke(); }
      ell(g, 50, 28, 6, 5); g.fillStyle = R; g.fill(); outline(g, L * 0.8);
      // a holly sprig
      for (const s of [-1, 1]) { ell(g, 50 + s * 9, 36, 7, 3.4, s * 0.5); g.fillStyle = "#3f9a6a"; g.fill(); outline(g, L * 0.5); }
      for (const [x, y] of [[47, 38], [53, 38], [50, 41]]) { ell(g, x, y, 2.6, 2.6); g.fillStyle = "#ff6b6b"; g.fill(); outline(g, L * 0.4); }
    },
    moon(g, L) {
      // a golden moon: a plump crescent with soft round craters, a sleepy smile of a curve along its inner edge
      const body = () => { g.beginPath(); g.arc(46, 52, 36, Math.PI * 0.32, Math.PI * 1.68); g.bezierCurveTo(52, 20, 36, 34, 38, 52); g.bezierCurveTo(40, 70, 56, 84, 69, 82); g.closePath(); };
      body(); g.fillStyle = GOLD; g.fill();
      shadeIn(g, body, GOLD_M, 0, 0, 40, 76, 26, 14);
      body(); outline(g, L);
      g.save(); body(); g.clip();
      for (const [x, y, r] of [[24, 42, 6], [22, 62, 4.5], [34, 76, 4], [33, 26, 3.4]]) { circ(g, x, y, r); g.fillStyle = GOLD_M; g.fill(); g.strokeStyle = GOLD_D; g.lineWidth = 2; g.stroke(); circ(g, x - r * 0.25, y - r * 0.25, r * 0.45); g.fillStyle = "rgba(255,246,200,.8)"; g.fill(); }
      g.restore();
      shine(g, 28, 28, 6, 3, -0.8); shine(g, 16, 52, 2.6, 4.5, 0);
    },
  };
  ART.gem = function (g, L) {
    // a rainbow gem: a plump brilliant cut seen from the side, its crown facets in five jewel colours (ruby, topaz,
    // emerald, sapphire, amethyst), a pale table on top, the pavilion coming to a point, and a white sparkle
    const all = [[16, 40], [30, 24], [70, 24], [84, 40], [50, 86]];
    const COL = [["#f0606f", "#c8414f"], ["#ffcb3d", "#e3a21e"], ["#4cc386", "#2c9963"], ["#4f9bf0", "#2f70c6"], ["#a06ce0", "#7647b6"]];
    const body = () => roundPoly(g, all, [3, 3, 3, 3, 4]);
    body(); g.fillStyle = COL[0][0]; g.fill();
    g.save(); body(); g.clip();
    const xs = [16, 30, 43, 57, 70, 84];   // the pavilion: five long facets down to the point, each its own colour
    for (let k = 0; k < 5; k++) { poly(g, [[xs[k], 40], [xs[k + 1], 40], [50, 88]]); g.fillStyle = COL[k][k % 2]; g.fill(); }
    const tx = (x) => 30 + (x - 16) / 68 * 40;   // the crown: a band of lighter facets up to the table
    for (let k = 0; k < 5; k++) { poly(g, [[xs[k], 40], [xs[k + 1], 40], [tx(xs[k + 1]), 24], [tx(xs[k]), 24]]); g.fillStyle = COL[(k + 2) % 5][0]; g.fill(); }
    g.fillStyle = "rgba(255,255,255,.32)"; poly(g, [[16, 40], [30, 40], [50, 88]]); g.fill();
    g.restore();
    poly(g, [[36, 24], [64, 24], [60, 31], [40, 31]]); g.fillStyle = "#f3ecff"; g.fill(); g.strokeStyle = "rgba(122,78,50,.5)"; g.lineWidth = L * 0.4; g.stroke();
    g.strokeStyle = "rgba(122,78,50,.55)"; g.lineWidth = L * 0.42; g.beginPath(); g.moveTo(16, 40); g.lineTo(84, 40);
    for (const x of [30, 43, 57, 70]) { g.moveTo(x, 40); g.lineTo(50, 86); }
    for (const x of [30, 43, 57, 70]) { g.moveTo(x, 40); g.lineTo(tx(x), 24); } g.stroke();
    body(); outline(g, L);
    shine(g, 28, 36, 5, 2.6, -0.6); shine(g, 36, 52, 3, 7, 0.4);
  };
  ART.sparkler = function (g, L) {
      // a golden sparkler, fizzing: the wire handle, the thick gold coating, and at its tip a plump round burst of
      // eight soft rays with a bright cream heart and little sparks flying off it
      g.beginPath(); g.moveTo(26, 90); g.lineTo(40, 66); g.strokeStyle = O; g.lineWidth = 7.5; g.stroke(); g.strokeStyle = GOLD_D; g.lineWidth = 3.6; g.stroke();
      g.beginPath(); g.moveTo(40, 66); g.lineTo(58, 36); g.strokeStyle = O; g.lineWidth = 13; g.stroke(); g.strokeStyle = GOLD_M; g.lineWidth = 8.2; g.stroke();
      for (let k = 0; k < 4; k++) { const q = 0.12 + k * 0.22, x = lerpN(40, 58, q), y = lerpN(66, 36, q); g.beginPath(); g.moveTo(x - 3, y - 1.5); g.lineTo(x + 3, y + 1.5); g.strokeStyle = GOLD_D; g.lineWidth = 2; g.stroke(); }
      const burst = () => roundPoly(g, starPts(62, 30, 26, 14, 8), 4.5);
      burst(); g.fillStyle = GOLD; g.fill(); shadeIn(g, burst, GOLD_L, 0, 0, 56, 22, 14, 10); burst(); outline(g, L);
      circ(g, 62, 30, 9); g.fillStyle = "#fff6d0"; g.fill(); outline(g, L * 0.6);
      for (const [x, y, r] of [[90, 16, 3.2], [92, 44, 2.6], [36, 12, 2.6], [78, 60, 2.4], [30, 40, 2]]) { circ(g, x, y, r); g.fillStyle = GOLD_L; g.fill(); g.strokeStyle = O; g.lineWidth = 1.6; g.stroke(); }
      shine(g, 52, 20, 4, 2.2, -0.6);
  };
  const lerpN = (a, b, q) => a + (b - a) * q;
  ART.quill = function (g, L) {
    // a golden quill: a plump feather leaning to the right, two little splits in its vane, a pale gold shaft and a nib
    g.save(); g.translate(51, 45); g.rotate(0.55);
    const vane = () => { g.beginPath(); g.moveTo(0, 30); g.bezierCurveTo(-23, 12, -21, -27, 2, -45); g.bezierCurveTo(23, -27, 21, 12, 0, 30); g.closePath(); };
    vane(); g.fillStyle = GOLD; g.fill(); shadeIn(g, vane, GOLD_M, 0, 0, 15, 2, 12, 42);
    g.strokeStyle = GOLD_D; g.lineWidth = 2.4;
    for (const [y, d] of [[-30, 1], [-14, -1], [4, 1], [14, -1]]) { g.beginPath(); g.moveTo(d * 1.5, y); g.quadraticCurveTo(d * 8, y + 3, d * 14, y + 9); g.stroke(); }
    vane(); outline(g, L);
    g.beginPath(); g.moveTo(2, -41); g.quadraticCurveTo(0, 0, 0, 43); g.strokeStyle = O; g.lineWidth = L + 2.8; g.stroke(); g.strokeStyle = GOLD_L; g.lineWidth = 2.8; g.stroke();
    g.beginPath(); g.moveTo(-4.4, 41); g.lineTo(4.4, 41); g.lineTo(0, 53); g.closePath(); g.fillStyle = GOLD_D; g.fill(); outline(g, L * 0.7);
    shine(g, -8, -16, 3.6, 7, 0.15);
    g.restore();
  };
  // [hamster] a sunflower seed, Hamster Tubes' own striped seed: plump, leaning, its cream stripes, a little shine
  ART.seed = function (g, L) {
    g.save(); g.translate(50, 52); g.rotate(0.42);
    const hull = () => { g.beginPath(); g.moveTo(0, -40); g.bezierCurveTo(24, -24, 24, 22, 0, 40); g.bezierCurveTo(-24, 22, -24, -24, 0, -40); g.closePath(); };
    hull(); g.fillStyle = "#6e625c"; g.fill();
    g.save(); hull(); g.clip(); g.fillStyle = "#5c514c"; g.fillRect(8, -44, 20, 88); g.restore();
    g.strokeStyle = "#efe5d6"; g.lineCap = "round";
    for (const [x, w] of [[-8, 4.6], [8, 4.6]]) { g.lineWidth = w; g.beginPath(); g.moveTo(x, -25); g.quadraticCurveTo(x * 1.25, 0, x, 26); g.stroke(); }
    g.lineWidth = 2.6; g.globalAlpha = 0.7; g.beginPath(); g.moveTo(0, -33); g.lineTo(0, 33); g.stroke(); g.globalAlpha = 1;
    hull(); outline(g, L);
    shine(g, -11, -14, 3.2, 7, 0.2);
    g.restore();
  };
  ART.ammonite = function (g, L) {   // HOODOO: a golden ammonite, Hoodoo Digs' fossil: a fat coiled shell, its ribs curving round the coil
    const R = 38, cx = 50, cy = 52;
    const shell = () => circ(g, cx, cy, R);
    shell(); g.fillStyle = GOLD; g.fill(); shadeIn(g, shell, GOLD_M, 0, 0, 66, 68, 32, 30); shell(); outline(g, L);
    // the coil: a spiral line in to the middle, ribs across each whorl
    g.beginPath(); for (let a = 0; a <= Math.PI * 4.2; a += 0.12) { const r = R * Math.pow(0.78, a / (Math.PI / 2)) * 0.96; const x = cx + Math.cos(-a - 0.6) * r, y = cy + Math.sin(-a - 0.6) * r; a ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.strokeStyle = O; g.lineWidth = L * 0.8; g.lineCap = "round"; g.stroke();
    g.strokeStyle = GOLD_D; g.lineWidth = 2.4;
    for (let a = 0.3; a <= Math.PI * 3.4; a += 0.42) { const r1 = R * Math.pow(0.78, a / (Math.PI / 2)) * 0.96, r0 = r1 * 0.62; const ang = -a - 0.6; g.beginPath(); g.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0); g.quadraticCurveTo(cx + Math.cos(ang - 0.18) * (r0 + r1) / 2, cy + Math.sin(ang - 0.18) * (r0 + r1) / 2, cx + Math.cos(ang) * (r1 - 2.5), cy + Math.sin(ang) * (r1 - 2.5)); g.stroke(); }
    circ(g, cx + 2, cy - 1, 4.4); g.fillStyle = GOLD_D; g.fill(); outline(g, L * 0.5);
    shine(g, 32, 34, 7, 3.6, -0.6); shine(g, 70, 74, 3, 1.6, -0.6);
  };
  // ---------- the Daydream Cup (cup 7) treasures ----------
  // Pancake Peaks: a golden pancake stack, three plump cakes, a pat of butter on top and syrup running down the sides
  ART.pancake = function (g, L) {
    const cx = 50, RY = 8.5, H = 11;
    const SIDE = GOLD, SYR = "#d9822b", SYR_D = "#b8641f";
    const slab = (cy, rx) => { g.beginPath(); g.moveTo(cx - rx, cy); g.lineTo(cx - rx, cy + H); g.ellipse(cx, cy + H, rx, RY, 0, Math.PI, 0, true); g.lineTo(cx + rx, cy); g.ellipse(cx, cy, rx, RY, 0, 0, Math.PI, true); g.closePath(); };
    const cakes = [[70, 40], [57, 38], [44, 39]];   // bottom to top: [the top face's middle y, half-width]
    for (const [cy, rx] of cakes) {
      slab(cy, rx); g.fillStyle = SIDE; g.fill();
      shadeIn(g, () => slab(cy, rx), GOLD_M, 0, 0, cx + rx * 0.55, cy + H + 4, rx * 0.7, RY + 2);
      g.beginPath(); g.ellipse(cx, cy + H - 1, rx - 1, RY, 0, Math.PI * 0.15, Math.PI * 0.85); g.strokeStyle = GOLD_D; g.lineWidth = 2.2; g.stroke();   // the browned rim under each cake   // a browned underside on the right
      slab(cy, rx); outline(g, L);
    }
    // the top cake's face: golden brown, a paler middle
    const top = () => ell(g, cx, 44, 39, RY);
    top(); g.fillStyle = GOLD_D; g.fill(); ell(g, cx - 4, 43, 26, 5); g.fillStyle = GOLD_M; g.fill(); top(); outline(g, L);
    // syrup: a pool on top and three short round drips down the front (each thins at the top, a fat round drop at the end)
    const edge = (x) => 44 + RY * Math.sqrt(Math.max(0, 1 - ((x - cx) / 39) ** 2)) - 0.5;
    const drip = (x0, w, len) => { const e = edge(x0); g.lineTo(x0 + w * 0.7, edge(x0 + w * 0.7));
      g.bezierCurveTo(x0 + w * 0.6, e + len * 0.45, x0 + w * 1.15, e + len * 0.55, x0 + w * 1.15, e + len - w * 1.15);
      g.arc(x0, e + len - w * 1.15, w * 1.15, 0, Math.PI);
      g.bezierCurveTo(x0 - w * 1.15, e + len * 0.55, x0 - w * 0.6, e + len * 0.45, x0 - w * 0.7, edge(x0 - w * 0.7)); };
    const syrup = () => {
      g.beginPath(); g.moveTo(23, 45); g.bezierCurveTo(22, 36, 78, 35, 77, 45);
      drip(68, 3.6, 13); drip(48, 4.2, 22); drip(30, 3.4, 10); g.closePath();
    };
    syrup(); g.fillStyle = SYR; g.fill(); shadeIn(g, syrup, SYR_D, 0, 0, 74, 62, 12, 22); syrup(); outline(g, L * 0.85);
    shine(g, 46.6, 66, 1.4, 2.4, 0);
    // a pat of butter, a little tipped
    g.save(); g.translate(52, 40); g.rotate(-0.12);
    const pat = () => { g.beginPath(); g.roundRect ? g.roundRect(-11, -8, 22, 13, 3.5) : g.rect(-11, -8, 22, 13); };
    g.beginPath(); g.roundRect ? g.roundRect(-11, -3, 22, 8, 3) : g.rect(-11, -3, 22, 8); g.fillStyle = "#f5d76e"; g.fill();
    pat(); g.fillStyle = "#fff3b4"; g.fill(); g.beginPath(); g.roundRect ? g.roundRect(-11, 0, 22, 5, [0, 0, 3.5, 3.5]) : g.rect(-11, 0, 22, 5); g.fillStyle = "#f5d76e"; g.fill();
    pat(); outline(g, L * 0.8); ell(g, -4, -4.5, 4, 1.6); g.fillStyle = "rgba(255,255,255,.9)"; g.fill();
    g.restore();
  };
  // Tick Tock Speedway: a golden pocket watch, a fat case with a milled rim, a cream face smiling at ten past ten, the
  // crown and its ring on top
  ART.watch = function (g, L) {
    const cx = 50, cy = 58, R = 33;
    // the ring and the crown (behind the case)
    circ(g, cx, 15, 8.5); g.strokeStyle = O; g.lineWidth = L + 4.6; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 4.6; g.stroke();
    g.beginPath(); g.roundRect ? g.roundRect(cx - 5, 21, 10, 8, 2) : g.rect(cx - 5, 21, 10, 8); g.fillStyle = GOLD_M; g.fill(); outline(g, L * 0.8);
    g.beginPath(); g.roundRect ? g.roundRect(cx - 8.5, 25, 17, 6, 2.5) : g.rect(cx - 8.5, 25, 17, 6); g.fillStyle = GOLD_D; g.fill(); outline(g, L * 0.8);
    // the case
    const cs = () => circ(g, cx, cy, R);
    cs(); g.fillStyle = GOLD; g.fill(); shadeIn(g, cs, GOLD_M, 0, 0, cx + 14, cy + 16, R, R * 0.9); cs(); outline(g, L);
    for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12; g.beginPath(); g.moveTo(cx + Math.cos(a) * (R - 1.5), cy + Math.sin(a) * (R - 1.5)); g.lineTo(cx + Math.cos(a) * (R - 5), cy + Math.sin(a) * (R - 5)); g.strokeStyle = GOLD_D; g.lineWidth = 1.8; g.stroke(); }
    // the face
    const fc = () => circ(g, cx, cy, 21);
    fc(); g.fillStyle = "#fff7dc"; g.fill(); shadeIn(g, fc, "#fbe7a8", 0, 0, cx + 8, cy + 10, 22, 20); fc(); outline(g, L * 0.75);
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, big = k % 3 === 0; circ(g, cx + Math.cos(a) * 16.5, cy + Math.sin(a) * 16.5, big ? 2.3 : 1.2); g.fillStyle = big ? GOLD_D : "#e0a24a"; g.fill(); }
    // the hands at ten past ten, and the middle pin
    g.lineCap = "round"; g.strokeStyle = O;
    g.lineWidth = 3.6; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx - 8.5, cy - 5); g.stroke();
    g.lineWidth = 2.8; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + 11.5, cy - 7); g.stroke();
    circ(g, cx, cy, 3.6); g.fillStyle = GOLD_D; g.fill(); outline(g, L * 0.5);
    shine(g, 30, 42, 6.5, 3.4, -0.7); shine(g, 72, 76, 2.8, 1.5, -0.7);
  };
  // Splash Slide Park: a golden rubber duck bobbing on a little blue splash, rosy cheek, orange beak
  ART.duck = function (g, L) {
    const WATER = "#8fd6f2", WATER_D = "#5fb8e0";
    // the splash behind
    ell(g, 50, 84, 41, 8); g.fillStyle = WATER; g.fill(); outline(g, L * 0.8);
    // the body: a plump boat, tail up at the back (left)
    const body = () => { g.beginPath(); g.moveTo(14, 47); g.bezierCurveTo(18, 54, 30, 57, 44, 56); g.lineTo(66, 54);
      g.bezierCurveTo(86, 53, 92, 68, 82, 79); g.bezierCurveTo(72, 89, 30, 89, 20, 80); g.bezierCurveTo(12, 72, 9, 58, 14, 47); g.closePath(); };
    body(); g.fillStyle = GOLD; g.fill(); shadeIn(g, body, GOLD_M, 0, 0, 58, 90, 34, 12); body(); outline(g, L);
    // the wing
    const wing = () => { g.beginPath(); g.moveTo(28, 63); g.bezierCurveTo(30, 54, 50, 54, 55, 63); g.bezierCurveTo(58, 72, 48, 76, 42, 74); g.bezierCurveTo(36, 73, 27, 70, 28, 63); g.closePath(); };
    wing(); g.fillStyle = GOLD_M; g.fill(); outline(g, L * 0.75);
    // the head
    const hd = () => circ(g, 60, 37, 18.5);
    hd(); g.fillStyle = GOLD; g.fill(); shadeIn(g, hd, GOLD_M, 0, 0, 68, 50, 16, 9); hd(); outline(g, L);
    // the beak
    const beak = () => { g.beginPath(); g.moveTo(74, 37); g.bezierCurveTo(84, 33, 92, 36, 91, 41); g.bezierCurveTo(90, 46, 80, 47, 74, 44); g.closePath(); };
    beak(); g.fillStyle = "#ff9a3c"; g.fill(); outline(g, L * 0.8);
    g.beginPath(); g.moveTo(77, 41.5); g.quadraticCurveTo(84, 42, 89, 40.5); g.strokeStyle = "#d9702a"; g.lineWidth = 1.8; g.stroke();
    // the eye and a rosy cheek
    ell(g, 63, 32, 3, 3.8); g.fillStyle = O; g.fill(); circ(g, 64, 30.6, 1.2); g.fillStyle = "#fff"; g.fill();
    ell(g, 66, 42, 4, 2.4); g.fillStyle = "#ffab9e"; g.fill();
    // the splash in front, a wavy rim over the duck's bottom
    const wave = () => { g.beginPath(); g.moveTo(12, 83); for (let k = 0; k < 6; k++) g.quadraticCurveTo(18.5 + k * 13, 77 + (k % 2) * 3, 25 + k * 13, 82); g.quadraticCurveTo(80, 92, 50, 92); g.quadraticCurveTo(20, 92, 12, 83); g.closePath(); };
    wave(); g.fillStyle = WATER; g.fill(); shadeIn(g, wave, WATER_D, 0, 0, 50, 98, 40, 8); wave(); outline(g, L * 0.8);
    shine(g, 52, 28, 4.5, 2.6, -0.6); shine(g, 26, 58, 3.4, 2, -0.4);
  };
  // Up the Beanstalk: the golden goose's golden egg, cupped in two bean leaves, a curly tendril
  ART.egg = function (g, L) {
    const LF = "#78d06a", LF_D = "#55a85a";
    // a tendril curling up behind on the left
    g.beginPath(); g.moveTo(30, 78); g.bezierCurveTo(14, 70, 12, 52, 20, 46); g.bezierCurveTo(26, 42, 30, 50, 24, 52);
    g.strokeStyle = O; g.lineWidth = L * 1.5; g.stroke(); g.strokeStyle = LF_D; g.lineWidth = L * 0.6; g.stroke();
    // the egg
    const egg = () => { g.beginPath(); g.moveTo(50, 14); g.bezierCurveTo(70, 14, 80, 46, 80, 60); g.bezierCurveTo(80, 76, 67, 86, 50, 86); g.bezierCurveTo(33, 86, 20, 76, 20, 60); g.bezierCurveTo(20, 46, 30, 14, 50, 14); g.closePath(); };
    egg(); g.fillStyle = GOLD; g.fill(); shadeIn(g, egg, GOLD_M, 0, 0, 64, 70, 24, 24); egg(); outline(g, L);
    shine(g, 37, 34, 4.4, 8.5, 0.35); circ(g, 40, 50, 2); g.fillStyle = "rgba(255,255,255,.9)"; g.fill();
    for (const [x, y, r] of [[60, 30, 2.4], [66, 44, 1.8], [56, 46, 1.5], [62, 58, 2]]) { circ(g, x, y, r); g.fillStyle = GOLD_L; g.fill(); }   // pale gold speckles
    // two bean leaves cupping it
    for (const s of [-1, 1]) {
      const lf = () => { g.beginPath(); g.moveTo(50, 90); g.bezierCurveTo(50 + s * 22, 93, 50 + s * 42, 82, 50 + s * 47, 58); g.bezierCurveTo(50 + s * 30, 60, 50 + s * 8, 72, 50, 90); g.closePath(); };
      lf(); g.fillStyle = LF; g.fill(); shadeIn(g, lf, LF_D, 0, 0, 50 + s * 20, 96, 26, 8); lf(); outline(g, L * 0.85);
      g.beginPath(); g.moveTo(50 + s * 4, 87); g.quadraticCurveTo(50 + s * 24, 80, 50 + s * 41, 63); g.strokeStyle = LF_D; g.lineWidth = 2.2; g.stroke();
    }
  };
  const GOLDEN = { nugget: 1, ticket: 1, leaf: 1, star: 1, acorn: 1, bowtie: 1, macaron: 1, pumpkin: 1, pineapple: 1, doubloon: 1, sakura: 1, shell: 1, bell: 1, sparkler: 1, moon: 1, quill: 1, ammonite: 1, pancake: 1, watch: 1, duck: 1, egg: 1 };   // HOODOO: ammonite
  // where the twinkle sits, per treasure (kept clear of the outline)
  const TW = { strawberry: [84, 22], pearl: [87, 22], nugget: [86, 22], ticket: [88, 22], leaf: [88, 16], mango: [20, 30], star: [88, 16], acorn: [86, 22], bowtie: [90, 16], macaron: [88, 18], pumpkin: [88, 34], pineapple: [86, 34], doubloon: [88, 18], sakura: [86, 16], shell: [86, 16], gem: [84, 20], bell: [88, 16], sparkler: [16, 62], moon: [80, 22], quill: [22, 26], seed: [84, 22], ammonite: [86, 20],
    pancake: [86, 20], watch: [84, 22], duck: [26, 22], egg: [86, 22] };

  function draw(g, id, s, o) {
    o = o || {};
    const L = o.lw || 4.6;
    g.save(); g.scale(s / 100, s / 100); g.lineJoin = "round"; g.lineCap = "round";
    if (o.shadow !== false) { ell(g, 50, 94, 30, 4.6); g.fillStyle = "rgba(90,60,40,.16)"; g.fill(); }
    ART[id](g, L);
    if (o.twinkle !== false) { const [x, y] = TW[id]; twinkle(g, x, y, 8.5, GOLDEN[id] ? CREAM : GOLD, 2.2); twinkle(g, x - 9, y + 13, 4, GOLDEN[id] ? CREAM : GOLD, 1.6); }
    g.restore();
  }
  const mk = (w, h) => { const c = document.createElement("canvas"); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
  function bake(id, px, o) { const c = mk(px * 2, px * 2), g = c.getContext("2d"); g.scale(2, 2); draw(g, id, px, o); return c; }
  // the road sprite: just the treasure (its shadow is drawn on the road by the game, so it stays put while it bobs)
  const ROAD = {};
  function road(id) {
    if (!ROAD[id]) {
      const c = bake(id, 130, { shadow: false });
      ROAD[id] = window.ART && ART.mips ? ART.mips(c) : [c];
    }
    return ROAD[id];
  }
  let SHADOW = null;
  function shadow() {
    if (!SHADOW) {
      const c = mk(120, 24), g = c.getContext("2d");
      ell(g, 60, 12, 58, 10); g.fillStyle = "rgba(90,60,40,.26)"; g.fill();
      SHADOW = window.ART && ART.mips ? ART.mips(c) : [c];
    }
    return SHADOW;
  }
  const ICON = {};
  function icon(id, px) { const k = id + (px || 48); return ICON[k] || (ICON[k] = bake(id, px || 48, { shadow: false, twinkle: false, lw: 6.5 }).toDataURL()); }
  // the counter pill (top left) shows the world's treasure
  function hud(kind) {
    const pill = document.getElementById("jarPill"); if (!pill) return;
    const old = pill.querySelector("svg"); if (old) old.remove();
    let img = pill.querySelector("img.treasure");
    if (!img) { img = document.createElement("img"); img.className = "treasure"; img.alt = ""; img.setAttribute("aria-hidden", "true"); pill.insertBefore(img, pill.firstChild); }
    img.src = icon(kind.id, 48);
    pill.title = kind.name + ": each one nudges your top speed up a little";
  }
  const count = (n, kind) => n + " " + (n === 1 ? kind.one : kind.name.toLowerCase());

  return { KINDS, forTrack, draw, bake, road, shadow, icon, hud, count };
})();
