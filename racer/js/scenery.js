// Toot Toot Rally: the beauty layer for the Windmill Garden Loop. A golden-afternoon sky, three rows of hills with far
// windmills turning, the road paint, the roadside friends (cottages, fences, lanterns, bunting, sunflowers...), the
// start arch, and the little extras (petals on the breeze, drift dust, boost twinkles, sweet glints).
// House look like the town: flat fills, the brown outline, soft warm colours. Everything is baked once into small
// canvases; per frame it is only drawImage calls and a handful of road polygons, so it stays quick on a phone.
window.SCENE = (() => {
  "use strict";
  const A = window.ART, O = A.O, bake = A.bake, rr = A.rr, fs = A.fs, circ = A.circ, ell = A.ell;
  // (art round 3, clip audit) bake with a margin, pt on top and pl each side, so a puff, cherry or glow that bulges past
  // the old edge isn't cut flat; the art keeps its size and place (WORLD_W grows with pl, see bakeAll)
  const PADS = {};
  function padBake(key, pl, pt, w, h, fn, res) { if (key) PADS[key] = [pl, w]; return bake(w + 2 * pl, h + pt, (g) => { g.translate(pl, pt); fn(g, w, h); }, res); }
  const INK = O, SOFT = "#9a6e50", CREAM = "#fffdf8", WALL = "#fff1dc", CORAL = "#f08a7a", TEAL = "#7cc9c0",
    YEL = "#ffe08a", WOOD = "#c99560", PINK = "#ffb8c8", BLUE = "#9cc7ea", MINT = "#bfe7e4";
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (v, m) => ((v % m) + m) % m;
  let seed = 11; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);

  // a soft four-point twinkle (the town's star shape)
  function twinkle(g, x, y, r) {
    const k = r * 0.38; g.beginPath();
    g.moveTo(x, y - r); g.quadraticCurveTo(x + k * 0.5, y - k * 0.5, x + r, y); g.quadraticCurveTo(x + k * 0.5, y + k * 0.5, x, y + r);
    g.quadraticCurveTo(x - k * 0.5, y + k * 0.5, x - r, y); g.quadraticCurveTo(x - k * 0.5, y - k * 0.5, x, y - r); g.closePath();
  }
  function blossom(g, x, y, r, col) {
    for (let p = 0; p < 5; p++) { const a = p * Math.PI * 0.4 - Math.PI / 2; circ(g, x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9, r * 0.75); fs(g, col, Math.max(1.5, r * 0.32)); }
    circ(g, x, y, r * 0.5); fs(g, YEL, Math.max(1.2, r * 0.25));
  }
  // the same blossom as a little ready-made picture, for the ones drawn on the road's hedges every frame (12 path fills
  // and strokes each, made once instead: the heat pass, 2026-12-27). One picture per colour and size step (finer steps
  // for the small ones, whose outline is a fixed width), drawn at twice the size and scaled to fit; at most 320 kept.
  // (tune-up: the big ones step 10% (from 6 up a blossom only scales, outline and all, and each is drawn at twice its
  // size), and the cap went 160 -> 320. With 5% steps the four colours needed more than 160 pictures, so the cache
  // emptied itself and made about 6 new canvases a frame all lap: the garden's frame time and garbage.)
  const BLOS = new Map(), BLOS_S = 2;
  function blossomPic(g, x, y, r, col) {
    const rb = r < 6 ? Math.max(0.5, Math.round(r * 4) / 4) : 6 * Math.pow(1.1, Math.round(Math.log(r / 6) / Math.log(1.1)));
    let m = BLOS.get(col); if (!m) BLOS.set(col, m = new Map());
    let c = m.get(rb);
    if (!c) {
      let n = 0; for (const v of BLOS.values()) n += v.size; if (n > 320) { BLOS.clear(); BLOS.set(col, m = new Map()); }
      const h = Math.ceil(rb * 1.65 + Math.max(1.5, rb * 0.32) / 2 + 2), sz = h * 2 * BLOS_S;
      c = document.createElement("canvas"); c.width = c.height = sz; c.h = h;
      const cg = c.getContext("2d"); cg.scale(BLOS_S, BLOS_S); blossom(cg, h, h, rb, col);
      m.set(rb, c);
    }
    const k = r / rb, hk = c.h * k;
    g.drawImage(c, x - hk, y - hk, hk * 2, hk * 2);
  }

  // ---------- roadside art ----------
  function blossomHedge(kind) {   // the hedge, now dotted with blossoms
    const leaf = ["#86c97e", "#7cbf78"][kind], hi = ["#a5dc98", "#98d494"][kind], fl = [[PINK, CREAM], [YEL, CREAM]][kind];
    return bake(260, 116, (g) => {
      ell(g, 130, 108, 126, 8); g.fillStyle = "rgba(90,60,40,.12)"; g.fill();
      g.beginPath(); g.moveTo(8, 106); g.lineTo(8, 48);
      for (let i = 0; i < 6; i++) g.arc(30 + i * 40, 42, 22, Math.PI, 0);
      g.lineTo(252, 106); g.closePath(); fs(g, leaf, 6);
      for (let i = 0; i < 5; i++) { ell(g, 34 + i * 46, 34, 9, 5, -0.4); g.fillStyle = hi; g.fill(); }
      seed = 31 + kind * 7;
      for (let i = 0; i < 9; i++) blossom(g, 26 + i * 25 + rnd() * 10, 50 + rnd() * 40, 6 + rnd() * 2, fl[i % 2]);
    });
  }
  function fence() {   // a cream picket fence with round-topped pickets
    return bake(300, 120, (g) => {
      ell(g, 150, 112, 146, 7); g.fillStyle = "rgba(90,60,40,.12)"; g.fill();
      rr(g, 6, 48, 288, 14, 6); fs(g, "#f3e3cc", 5); rr(g, 6, 82, 288, 14, 6); fs(g, "#f3e3cc", 5);
      for (let i = 0; i < 7; i++) {
        const x = 14 + i * 42; g.beginPath(); g.moveTo(x, 110); g.lineTo(x, 34); g.quadraticCurveTo(x + 13, 12, x + 26, 34); g.lineTo(x + 26, 110); g.closePath(); fs(g, CREAM, 5);
      }
      // a little climbing rose on two of the pickets
      blossom(g, 70, 66, 7, CORAL); blossom(g, 84, 82, 6, PINK); blossom(g, 222, 58, 7, PINK);
      g.beginPath(); g.moveTo(60, 100); g.quadraticCurveTo(66, 84, 80, 76); g.strokeStyle = "#6fb86a"; g.lineWidth = 4; g.stroke();
    });
  }
  // (prop audit) a 2-tone wood post with a stone foot, a knob finial and a curled bracket arm; the house paper lantern
  // hangs from it, big enough to read at race size: ribbed body in 3 tones, a pale warm panel (no glow), caps, a tassel
  function lantern(col) {
    const dk = A.shade(col, -0.2), lt = A.shade(col, 0.3), rib = A.shade(col, -0.36), BR = "#e2a54a", BRD = "#c07f32", WD = "#a8763f";
    return bake(110, 280, (g) => {
      ell(g, 36, 273, 32, 6); g.fillStyle = "rgba(90,60,40,.14)"; g.fill();
      // the post: lit left, a darker right side, two grain lines
      rr(g, 25, 38, 22, 230, 7); g.fillStyle = WOOD; g.fill();
      g.fillStyle = WD; g.fillRect(38, 44, 9, 222);
      g.strokeStyle = WD; g.lineWidth = 2.5; g.beginPath(); g.moveTo(31, 80); g.quadraticCurveTo(33, 120, 31, 160); g.moveTo(32, 190); g.lineTo(32, 236); g.stroke();
      rr(g, 25, 38, 22, 230, 7); fs(g, null, 5);
      // a cream stone foot
      rr(g, 14, 250, 44, 22, 6); fs(g, "#f3e3cc", 5); g.fillStyle = "#dcc7a8"; g.fillRect(43, 253, 12, 16); rr(g, 14, 250, 44, 22, 6); fs(g, null, 5);
      // the bracket arm with a curl under it
      g.beginPath(); g.moveTo(42, 52); g.quadraticCurveTo(62, 40, 78, 44); g.strokeStyle = O; g.lineWidth = 12; g.lineCap = "round"; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 6; g.stroke();
      g.beginPath(); g.moveTo(44, 70); g.quadraticCurveTo(44, 54, 58, 50); g.moveTo(44, 70); g.arc(50, 70, 6, Math.PI, Math.PI * 2.6); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = WD; g.lineWidth = 3.5; g.stroke();
      // the knob finial
      rr(g, 22, 30, 28, 12, 4); fs(g, WD, 4.5); circ(g, 36, 22, 10); fs(g, YEL, 4.5); circ(g, 33, 19, 3.5); g.fillStyle = "#fff0b8"; g.fill();
      // cord, top cap
      g.beginPath(); g.moveTo(76, 46); g.lineTo(76, 62); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      // the paper body: base, darker right, lighter left, a pale warm panel, ribs
      const X = 76, Y = 102, RX = 28, RY = 32;
      const body = () => { g.beginPath(); g.moveTo(X, Y - RY); g.bezierCurveTo(X + RX * 1.35, Y - RY, X + RX * 1.35, Y + RY, X, Y + RY); g.bezierCurveTo(X - RX * 1.35, Y + RY, X - RX * 1.35, Y - RY, X, Y - RY); g.closePath(); };
      body(); g.fillStyle = col; g.fill();
      g.save(); body(); g.clip();
      g.beginPath(); g.ellipse(X + RX * 0.95, Y, RX * 0.62, RY * 1.2, 0, 0, Math.PI * 2); g.fillStyle = dk; g.fill();
      g.beginPath(); g.ellipse(X - RX * 0.95, Y - 4, RX * 0.45, RY * 0.9, 0, 0, Math.PI * 2); g.fillStyle = lt; g.fill();
      g.beginPath(); g.ellipse(X - 2, Y, RX * 0.36, RY * 0.66, 0, 0, Math.PI * 2); g.fillStyle = "#fff1d2"; g.fill();
      g.strokeStyle = rib; g.lineWidth = 3;
      for (const k of [-0.62, 0, 0.62]) { g.beginPath(); g.moveTo(X, Y - RY); g.quadraticCurveTo(X + RX * k * 1.5, Y, X, Y + RY); g.stroke(); }
      g.lineWidth = 2.5; for (const dy of [-0.45, 0.45]) { g.beginPath(); g.moveTo(X - RX * 1.1, Y + RY * dy); g.quadraticCurveTo(X, Y + RY * dy * 1.25, X + RX * 1.1, Y + RY * dy); g.stroke(); }
      g.restore(); body(); fs(g, null, 5);
      // caps and tassel
      rr(g, X - 14, Y - RY - 8, 28, 12, 4); fs(g, BR, 4.5); g.fillStyle = BRD; g.fillRect(X + 4, Y - RY - 5, 7, 6); rr(g, X - 14, Y - RY - 8, 28, 12, 4); fs(g, null, 4.5);
      rr(g, X - 12, Y + RY - 4, 24, 11, 4); fs(g, BR, 4.5); g.fillStyle = BRD; g.fillRect(X + 3, Y + RY - 1, 6, 5); rr(g, X - 12, Y + RY - 4, 24, 11, 4); fs(g, null, 4.5);
      g.beginPath(); g.moveTo(X, Y + RY + 7); g.lineTo(X, Y + RY + 13); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      g.beginPath(); g.moveTo(X - 5, Y + RY + 12); g.lineTo(X + 5, Y + RY + 12); g.lineTo(X + 8, Y + RY + 30); g.quadraticCurveTo(X, Y + RY + 33, X - 8, Y + RY + 30); g.closePath(); fs(g, CORAL, 4);
      g.strokeStyle = "#c9645a"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X - 2, Y + RY + 16); g.lineTo(X - 3, Y + RY + 28); g.moveTo(X + 3, Y + RY + 16); g.lineTo(X + 4, Y + RY + 28); g.stroke();
      g.lineCap = "butt";
    });
  }
  // big pennants on a thick 2-tone rope, with a pole each side of the road (drawn over the whole road, like the arch).
  // (prop audit) eleven pennants in a 3-colour repeat, each with a darker fold down its right half and a hem band where
  // it wraps the rope; thick poles with a darker side, a round knob finial and a little cream stone block at the foot
  function bunting(k) {
    const cols = [[CORAL, TEAL, YEL], [PINK, "#8fbfe8", YEL]][k], WD = "#a8763f";
    return bake(1200, 420, (g) => {
      for (const x of [24, 1130]) {
        ell(g, x + 23, 413, 40, 6); g.fillStyle = "rgba(90,60,40,.14)"; g.fill();
        rr(g, x, 72, 46, 330, 12); g.fillStyle = WOOD; g.fill(); g.fillStyle = WD; g.fillRect(x + 28, 78, 15, 318);
        g.strokeStyle = WD; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 10, 130); g.quadraticCurveTo(x + 13, 190, x + 10, 250); g.moveTo(x + 11, 290); g.lineTo(x + 11, 350); g.stroke();
        rr(g, x, 72, 46, 330, 12); fs(g, null, 6.5);
        rr(g, x - 6, 60, 58, 18, 6); fs(g, WD, 6);
        circ(g, x + 23, 42, 20); fs(g, YEL, 6); g.beginPath(); g.arc(x + 23, 42, 13, Math.PI * 0.05, Math.PI * 0.95); g.strokeStyle = "#e0b04a"; g.lineWidth = 4; g.stroke(); circ(g, x + 16, 35, 5.5); g.fillStyle = "#fff0b8"; g.fill();
        rr(g, x - 10, 384, 66, 28, 7); fs(g, "#f3e3cc", 6); g.fillStyle = "#dcc7a8"; g.fillRect(x + 38, 388, 14, 20); rr(g, x - 10, 384, 66, 28, 7); fs(g, null, 6);
      }
      const x0 = 68, x1 = 1132, sag = (u) => 92 + Math.sin(u * Math.PI) * 58;
      // the rope: outline, tan cord, a darker twist
      g.beginPath(); for (let i = 0; i <= 48; i++) { const u = i / 48; g.lineTo(lerp(x0, x1, u), sag(u)); }
      g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = "#d9b27a"; g.lineWidth = 7; g.stroke();
      g.strokeStyle = "#b98c56"; g.lineWidth = 3; g.setLineDash([7, 11]); g.stroke(); g.setLineDash([]);
      const n = 11;
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n, x = lerp(x0, x1, u), y = sag(u) + 2, sl = Math.cos(u * Math.PI) * 0.17, c = cols[i % 3];
        const hw = 45, L = 132, tx = x - sl * L * 0.5, ty = y + L;
        const flag = () => { g.beginPath(); g.moveTo(x - hw, y - hw * sl); g.lineTo(x + hw, y + hw * sl); g.quadraticCurveTo(x + hw * 0.4, y + L * 0.55, tx + 3, ty - 4); g.quadraticCurveTo(tx, ty + 2, tx - 3, ty - 4); g.quadraticCurveTo(x - hw * 0.4, y + L * 0.55, x - hw, y - hw * sl); g.closePath(); };
        flag(); g.fillStyle = c; g.fill();
        g.save(); flag(); g.clip();
        g.beginPath(); g.moveTo(x + 2, y); g.lineTo(x + hw + 6, y + hw * sl - 4); g.lineTo(tx + 8, ty + 6); g.closePath(); g.fillStyle = A.shade(c, -0.17); g.fill();
        g.beginPath(); g.moveTo(x - hw - 6, y - hw * sl - 12); g.lineTo(x + hw + 6, y + hw * sl - 12); g.lineTo(x + hw + 6, y + hw * sl + 15); g.lineTo(x - hw - 6, y - hw * sl + 15); g.closePath(); g.fillStyle = A.shade(c, -0.26); g.fill();
        g.restore(); flag(); fs(g, null, 5);
      }
      // the rope again over the hems, so each pennant wraps it
      g.beginPath(); for (let i = 0; i <= 48; i++) { const u = i / 48; g.lineTo(lerp(x0, x1, u), sag(u)); }
      g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = "#d9b27a"; g.lineWidth = 6; g.stroke();
      g.strokeStyle = "#b98c56"; g.lineWidth = 2.5; g.setLineDash([7, 11]); g.stroke(); g.setLineDash([]);
    });
  }
  function cottage(v) {   // the town cottage: a round thatch roof, a teal door and a heart
    const roof = ["#ffd98a", "#f6b9a4"][v], door = [TEAL, "#9cc7ea"][v];
    return bake(400, 340, (g) => {
      ell(g, 200, 330, 180, 9); g.fillStyle = "rgba(90,60,40,.13)"; g.fill();
      rr(g, 244, 46, 34, 70, 6); fs(g, CORAL, 7);
      rr(g, 90, 150, 220, 180, 8); fs(g, WALL, 8);
      g.beginPath(); g.moveTo(58, 162); g.quadraticCurveTo(80, 18, 200, 14); g.quadraticCurveTo(320, 18, 342, 162); g.closePath(); fs(g, roof, 8);
      g.strokeStyle = v ? "#d98f7a" : "#d9a94e"; g.lineWidth = 5;
      for (const [x, y] of [[120, 120], [190, 70], [262, 112], [160, 104], [228, 82], [290, 142], [104, 148]]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 11, y + 11, x + 22, y); g.stroke(); }
      g.beginPath(); g.moveTo(170, 330); g.lineTo(170, 268); g.arc(200, 268, 30, Math.PI, 0); g.lineTo(230, 330); g.closePath(); fs(g, door, 7);
      circ(g, 218, 296, 4.5); g.fillStyle = O; g.fill();
      for (const x of [108, 252]) {
        rr(g, x, 196, 46, 46, 8); fs(g, "#a8dcf0", 6); g.beginPath(); g.moveTo(x + 23, 196); g.lineTo(x + 23, 242); g.moveTo(x, 219); g.lineTo(x + 46, 219); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
        rr(g, x - 6, 242, 58, 14, 5); fs(g, WOOD, 5);
        for (let i = 0; i < 4; i++) { circ(g, x + 4 + i * 13, 238, 6); fs(g, [PINK, YEL, CORAL, CREAM][i], 3); }
      }
      // a heart on the wall, flowers by the door
      g.beginPath(); const hx = 200, hy = 196; g.moveTo(hx, hy + 14); g.bezierCurveTo(hx - 22, hy - 2, hx - 12, hy - 20, hx, hy - 7); g.bezierCurveTo(hx + 12, hy - 20, hx + 22, hy - 2, hx, hy + 14); fs(g, "#ff7f9c", 5);
      for (const x of [146, 254]) { circ(g, x, 316, 16); fs(g, "#8fcf8a", 5); blossom(g, x - 4, 308, 5, PINK); }
    });
  }
  function mushrooms() {
    return bake(180, 130, (g) => {
      ell(g, 90, 122, 80, 7); g.fillStyle = "rgba(90,60,40,.13)"; g.fill();
      for (const [x, s, c] of [[54, 1, CORAL], [118, 0.78, "#f6a05c"], [148, 0.55, CORAL]]) {
        const y = 122; rr(g, x - 13 * s, y - 52 * s, 26 * s, 52 * s, 10 * s); fs(g, WALL, 5);
        g.beginPath(); g.moveTo(x - 44 * s, y - 46 * s); g.quadraticCurveTo(x - 42 * s, y - 104 * s, x, y - 106 * s); g.quadraticCurveTo(x + 42 * s, y - 104 * s, x + 44 * s, y - 46 * s); g.closePath(); fs(g, c, 6);
        for (const [dx, dy, r] of [[-20, -70, 7], [10, -88, 6], [22, -60, 5], [-4, -58, 4]]) { circ(g, x + dx * s, y + dy * s, r * s); g.fillStyle = CREAM; g.fill(); }
      }
      for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(20 + i * 46, 122); g.quadraticCurveTo(24 + i * 46, 108, 30 + i * 46, 104); g.strokeStyle = "#6fb86a"; g.lineWidth = 4; g.stroke(); }
    });
  }
  // (prop audit) three house sunflowers (props.js sunflower) at different heights: a thick 2-tone stem, broad pointed
  // leaves with a darker half and a midrib, two rows of golden petals round a brown seeded head, a leafy tuft at the foot
  function sunflowers() {
    const leaf = (g, x, y, len, ang, sc) => {
      g.save(); g.translate(x, y); g.rotate(ang); g.scale(sc, 1);
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(len * 0.3, -len * 0.42, len * 0.78, -len * 0.38, len, 0); g.bezierCurveTo(len * 0.72, len * 0.3, len * 0.3, len * 0.3, 0, 0); g.closePath(); g.fillStyle = "#8fcf8a"; g.fill();
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * 0.55, len * 0.04, len, 0); g.bezierCurveTo(len * 0.72, len * 0.3, len * 0.3, len * 0.3, 0, 0); g.closePath(); g.fillStyle = "#6fae62"; g.fill();
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(len * 0.3, -len * 0.42, len * 0.78, -len * 0.38, len, 0); g.bezierCurveTo(len * 0.72, len * 0.3, len * 0.3, len * 0.3, 0, 0); g.closePath(); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      g.beginPath(); g.moveTo(len * 0.12, 0); g.quadraticCurveTo(len * 0.5, -len * 0.06, len * 0.86, -len * 0.02); g.strokeStyle = "#5d9a52"; g.lineWidth = 2.5; g.stroke();
      g.restore();
    };
    return padBake(null, 0, 20, 200, 300, (g) => {
      ell(g, 100, 292, 86, 7); g.fillStyle = "rgba(90,60,40,.13)"; g.fill();
      for (const [x, h, r, lean] of [[52, 200, 27, -0.06], [140, 240, 31, 0.05], [98, 150, 24, 0]]) {
        const cx = x + lean * h, cy = 292 - h;
        g.beginPath(); g.moveTo(x, 292); g.quadraticCurveTo(x, 292 - h * 0.5, cx, cy); g.strokeStyle = O; g.lineWidth = 13; g.stroke(); g.strokeStyle = "#6fb86a"; g.lineWidth = 8; g.stroke();
        g.beginPath(); g.moveTo(x + 2.5, 290); g.quadraticCurveTo(x + 2.5, 292 - h * 0.5, cx + 2.5, cy + r); g.strokeStyle = "#4f9a4c"; g.lineWidth = 2.5; g.stroke();
        leaf(g, x + lean * h * 0.4, 292 - h * 0.42, 34, -0.35, 1); leaf(g, x + lean * h * 0.62, 292 - h * 0.62, 30, 0.35, -1);
        // back petals (deeper gold), then front petals, then the seed head
        for (let p = 0; p < 10; p++) { const a = p * Math.PI / 5 + Math.PI / 10; ell(g, cx + Math.cos(a) * r * 0.82, cy + Math.sin(a) * r * 0.82, r * 0.46, r * 0.2, a); fs(g, "#e8a93a", 3.5); }
        for (let p = 0; p < 10; p++) { const a = p * Math.PI / 5; ell(g, cx + Math.cos(a) * r * 0.74, cy + Math.sin(a) * r * 0.74, r * 0.42, r * 0.19, a); fs(g, "#ffd45e", 3.5); }
        circ(g, cx, cy, r * 0.5); fs(g, "#8a5a3a", 4.5);
        g.beginPath(); g.arc(cx, cy, r * 0.32, Math.PI * 0.9, Math.PI * 1.75); g.strokeStyle = "#a8744a"; g.lineWidth = Math.max(2, r * 0.1); g.stroke();
        g.fillStyle = "#6a4430"; for (const [dx, dy] of [[0.15, 0.05], [-0.1, 0.22], [0.25, -0.18], [-0.22, -0.02], [0.05, -0.28], [0.3, 0.2], [-0.02, 0.38]]) { circ(g, cx + dx * r, cy + dy * r, Math.max(1.6, r * 0.06)); g.fill(); }
      }
      // a leafy tuft at the foot, so the stems grow out of something
      g.beginPath(); g.moveTo(22, 293); g.quadraticCurveTo(30, 268, 46, 278); g.quadraticCurveTo(58, 256, 72, 276); g.quadraticCurveTo(90, 262, 104, 278); g.quadraticCurveTo(122, 258, 136, 276); g.quadraticCurveTo(152, 262, 166, 280); g.quadraticCurveTo(178, 272, 180, 293); g.closePath(); fs(g, "#7cc46a", 4.5);
      g.strokeStyle = "#5d9a52"; g.lineWidth = 2.5; for (const x of [44, 72, 104, 136]) { g.beginPath(); g.moveTo(x, 290); g.lineTo(x + 3, 282); g.stroke(); }
    });
  }
  function hayBale() {
    return bake(220, 150, (g) => {
      ell(g, 110, 142, 100, 8); g.fillStyle = "rgba(90,60,40,.13)"; g.fill();
      rr(g, 20, 30, 150, 110, 40); fs(g, "#f3d38a", 6);
      ell(g, 160, 85, 42, 55); fs(g, "#f8e2a6", 6);
      g.beginPath(); for (let a = 0; a < 12; a += 0.3) { const r = 4 + a * 2.8; g.lineTo(160 + Math.cos(a) * r * 0.76, 85 + Math.sin(a) * r); } g.strokeStyle = "#d9b061"; g.lineWidth = 3.5; g.stroke();
      g.strokeStyle = "#d9b061"; g.lineWidth = 4; for (const y of [58, 84, 110]) { g.beginPath(); g.moveTo(40, y); g.lineTo(118, y); g.stroke(); }
      blossom(g, 60, 34, 8, PINK); blossom(g, 80, 30, 6, CREAM);
    });
  }
  // (prop audit) a clump of pointed leaves: the rim is a ring of leaf tips (each bulge comes to a point), not round bumps
  function leafClump(g, x, y, r, n, ph) {
    n = Math.max(7, n | 0); const rc = r * 0.8, st = Math.PI * 2 / n;
    g.beginPath();
    for (let k = 0; k <= n; k++) {
      const a0 = (ph || 0) + k * st, am = a0 + st * 0.5, a1 = a0 + st;
      if (!k) g.moveTo(x + Math.cos(a0) * rc, y + Math.sin(a0) * rc);
      if (k === n) break;
      g.quadraticCurveTo(x + Math.cos(a0 + st * 0.12) * r * 1.02, y + Math.sin(a0 + st * 0.12) * r * 1.02, x + Math.cos(am) * r, y + Math.sin(am) * r);
      g.quadraticCurveTo(x + Math.cos(a1 - st * 0.12) * r * 1.02, y + Math.sin(a1 - st * 0.12) * r * 1.02, x + Math.cos(a1) * rc, y + Math.sin(a1) * rc);
    }
    g.closePath();
  }
  // clumps back to front: one outline pass, then a dark under-shade, the mid green and a lit upper-left, darker leaf ticks
  function leafCrown(g, blobs, pal, lw) {
    const list = blobs.slice().sort((a, b) => a[1] - b[1]), nb = (r) => Math.max(8, Math.round(r / 7));
    for (const [x, y, r] of list) { leafClump(g, x, y, r, nb(r), x * 0.02); g.strokeStyle = O; g.lineWidth = lw; g.stroke(); }
    for (const [x, y, r] of list) {
      leafClump(g, x, y, r, nb(r), x * 0.02); g.fillStyle = pal[0]; g.fill();
      leafClump(g, x - r * 0.06, y - r * 0.14, r * 0.8, nb(r * 0.8), x * 0.02 + 0.5); g.fillStyle = pal[1]; g.fill();
      leafClump(g, x - r * 0.22, y - r * 0.36, r * 0.46, nb(r * 0.46), x * 0.02 + 1.1); g.fillStyle = pal[2]; g.fill();
      g.strokeStyle = pal[0]; g.lineWidth = Math.max(2.2, r * 0.05);
      for (const [dx, dy] of [[0.34, 0.12], [-0.4, 0.28], [0.08, 0.44], [0.46, -0.2]]) { const cx = x + dx * r, cy = y + dy * r, q = r * 0.12; g.beginPath(); g.moveTo(cx - q, cy - q * 0.7); g.lineTo(cx, cy); g.lineTo(cx + q, cy - q * 0.7); g.stroke(); }
    }
  }
  // the garden's fancy trees, 0: a pink blossom tree, 1: an apple tree. (prop audit) a barked trunk with a visible branch
  // fork, a crown of pointed leaf clumps in 3 tones over a darker under-canopy band, then the blossoms or cherry-red apples
  function fancyTree(kind) {
    const pal = [["#f59ab2", "#ffc2cf", "#ffdde5"], ["#6fb466", "#8fcf8a", "#b2e3a2"]][kind];
    return bake(220, 290, (g) => {
      ell(g, 110, 281, 72, 9); g.fillStyle = "rgba(90,60,40,.11)"; g.fill();
      const trunk = () => { g.beginPath(); g.moveTo(84, 284); g.quadraticCurveTo(98, 270, 99, 236); g.lineTo(100, 186); g.quadraticCurveTo(84, 166, 66, 150); g.lineTo(78, 140); g.quadraticCurveTo(96, 158, 108, 168); g.quadraticCurveTo(122, 150, 142, 136); g.lineTo(152, 148); g.quadraticCurveTo(132, 162, 120, 186); g.lineTo(121, 236); g.quadraticCurveTo(122, 270, 136, 284); g.closePath(); };
      // the dark under-canopy band behind the branches, then the barked trunk and its fork
      g.beginPath(); g.ellipse(110, 160, 76, 20, 0, 0, Math.PI * 2); g.fillStyle = A.shade(pal[0], -0.22); g.fill(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      barked(g, trunk, 64, 154, 132, 286, "#c98a52", 6);
      leafCrown(g, [[110, 90, 58], [62, 130, 42], [158, 130, 42], [110, 126, 42], [76, 88, 38], [146, 86, 40]], pal, 6.5);
      seed = 77 + kind;
      for (let i = 0; i < 9; i++) {
        const a = rnd() * Math.PI * 2, r = 18 + rnd() * 58, x = 110 + Math.cos(a) * r, y = 116 + Math.sin(a) * r * 0.6;
        if (kind) { g.beginPath(); g.moveTo(x, y - 8); g.quadraticCurveTo(x + 2, y - 13, x + 5, y - 15); g.strokeStyle = O; g.lineWidth = 2.5; g.stroke(); circ(g, x, y, 8.5); fs(g, "#e8574a", 3.5); g.beginPath(); g.arc(x, y, 5.6, Math.PI * 0.05, Math.PI * 0.75); g.strokeStyle = "#c2423a"; g.lineWidth = 2.5; g.stroke(); circ(g, x - 3, y - 3, 2.2); g.fillStyle = "#ff9a8c"; g.fill(); }
        else blossom(g, x, y, 5.5, i % 2 ? CREAM : "#ff8fb0");
      }
    });
  }
  // the start arch: cream columns with star tops, a scalloped pink banner, bunting and flower pots
  function arch(title) {
    const CHECK = "#4b3b3a";
    return bake(1200, 470, (g) => {
      for (const x of [26, 1126]) {
        ell(g, x + 24, 462, 52, 7); g.fillStyle = "rgba(90,60,40,.15)"; g.fill();
        rr(g, x, 92, 48, 360, 12); fs(g, CREAM, 7);
        g.strokeStyle = "#efdcc4"; g.lineWidth = 6; for (let y = 150; y < 440; y += 56) { g.beginPath(); g.moveTo(x + 10, y); g.lineTo(x + 38, y); g.stroke(); }
        rr(g, x - 10, 432, 68, 26, 8); fs(g, WOOD, 6);
        rr(g, x - 6, 84, 60, 20, 8); fs(g, CORAL, 6);
        g.beginPath(); g.moveTo(x + 24, 84); g.lineTo(x + 24, 46); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
        A.star(g, x + 24, 30, 22, 10); fs(g, YEL, 6);
        // a flower pot at each foot
        const px = x < 600 ? x + 80 : x - 32;
        g.beginPath(); g.moveTo(px - 22, 420); g.lineTo(px - 16, 458); g.lineTo(px + 16, 458); g.lineTo(px + 22, 420); g.closePath(); fs(g, "#e8a06a", 5);
        circ(g, px, 408, 22); fs(g, "#8fcf8a", 5); blossom(g, px - 8, 400, 6, PINK); blossom(g, px + 9, 410, 5, CREAM); blossom(g, px + 2, 392, 5, YEL);
      }
      // bunting under the banner
      g.beginPath(); for (let i = 0; i <= 30; i++) { const u = i / 30; g.lineTo(lerp(70, 1130, u), 222 + Math.sin(u * Math.PI) * 38); } g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      const cols = [YEL, MINT, PINK, BLUE, CREAM, CORAL];
      for (let i = 0; i < 16; i++) {
        const u = (i + 0.5) / 16, x = lerp(70, 1130, u), y = 222 + Math.sin(u * Math.PI) * 38;
        g.beginPath(); g.moveTo(x - 22, y); g.lineTo(x + 22, y); g.quadraticCurveTo(x + 6, y + 26, x, y + 46); g.quadraticCurveTo(x - 6, y + 26, x - 22, y); g.closePath(); fs(g, cols[i % cols.length], 4);
      }
      // the banner
      rr(g, 60, 64, 1080, 132, 36); fs(g, "#ff9fb2", 8);
      g.beginPath(); g.moveTo(92, 192);
      for (let i = 0; i < 26; i++) g.arc(111.5 + i * 39, 192, 19.5, Math.PI, 0, true);
      g.lineTo(1108, 192); g.closePath(); fs(g, "#ff9fb2", 6);
      rr(g, 86, 84, 1028, 92, 26); fs(g, CREAM, 5);
      g.strokeStyle = "#ffc9d4"; g.lineWidth = 4; g.setLineDash([2, 14]); rr(g, 98, 96, 1004, 68, 18); g.stroke(); g.setLineDash([]);
      // checkered blocks at each end of the banner and a checkered strip along its bottom (the classic finish look)
      const chk = (x0, y0, cols, rows, sz) => {
        g.fillStyle = CREAM; g.fillRect(x0, y0, cols * sz, rows * sz); g.fillStyle = CHECK;
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if ((r + c) % 2) g.fillRect(x0 + c * sz, y0 + r * sz, sz, sz);
        g.strokeStyle = O; g.lineWidth = 5; g.strokeRect(x0, y0, cols * sz, rows * sz);
      };
      chk(106, 100, 6, 3, 20); chk(974, 100, 6, 3, 20);
      chk(86, 177, 52, 1, 19.77);
      for (const x of [252, 948]) { A.star(g, x, 130, 20, 9); fs(g, YEL, 4); }
      g.fillStyle = O; g.font = "600 76px Fredoka, Nunito, system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(title, 600, 133);
    });
  }

  // ---------- the far view: sky, sun, clouds, three rows of hills ----------
  function cloudArt(k, res) {   // the town cloud: one soft lozenge with a flat bottom
    return bake(240, 98, (g) => {   // (98 tall, puffs 8 lower: the top puff used to touch the canvas top and was cut flat)
      g.translate(120, 58); g.scale(4, 4);
      g.beginPath();
      if (k) { g.moveTo(-24, 6); g.quadraticCurveTo(-29, 6, -28, 0); g.quadraticCurveTo(-27, -5, -20, -4); g.quadraticCurveTo(-16, -11, -6, -9); g.quadraticCurveTo(2, -15, 12, -8); g.quadraticCurveTo(24, -9, 25, 0); g.quadraticCurveTo(26, 6, 20, 6); }
      else { g.moveTo(-22, 6); g.quadraticCurveTo(-28, 6, -27, 0); g.quadraticCurveTo(-26, -6, -17, -5); g.quadraticCurveTo(-12, -14, 0, -11); g.quadraticCurveTo(10, -16, 16, -6); g.quadraticCurveTo(27, -7, 27, 1); g.quadraticCurveTo(27, 6, 21, 6); }
      g.closePath(); g.fillStyle = CREAM; g.fill(); g.strokeStyle = O; g.lineWidth = 0.42; g.stroke();
      g.beginPath(); g.moveTo(-14, -2); g.quadraticCurveTo(-10, -6, -4, -6); g.strokeStyle = "#f1e6da"; g.lineWidth = 1.1; g.stroke();
    }, res);
  }
  function sunArt(res) {
    return bake(200, 200, (g) => {
      circ(g, 100, 100, 96); g.fillStyle = "rgba(255,244,205,.35)"; g.fill();
      circ(g, 100, 100, 74); g.fillStyle = "rgba(255,238,185,.45)"; g.fill();
      circ(g, 100, 100, 50); fs(g, "#ffd86a", 5);
      ell(g, 84, 82, 13, 8, -0.6); g.fillStyle = "rgba(255,255,255,.55)"; g.fill();
    }, res);
  }
  function smallSails() {
    return bake(120, 120, (g) => {
      g.translate(60, 60);
      for (let i = 0; i < 4; i++) {
        g.save(); g.rotate(i * Math.PI / 2);
        rr(g, -3, -57, 6, 57, 2); fs(g, WOOD, 3.5);
        rr(g, 3, -55, 15, 40, 3); fs(g, CREAM, 4);
        g.beginPath(); g.moveTo(3, -42); g.lineTo(18, -42); g.moveTo(3, -29); g.lineTo(18, -29); g.strokeStyle = SOFT; g.lineWidth = 2; g.stroke();
        g.restore();
      }
      circ(g, 0, 0, 8); fs(g, YEL, 4);
    });
  }
  let sky = null;
  function bakeSky(W, H, horizon, DPR) {
    const w = Math.max(1000, Math.round(W * 1.3)), h = Math.round(H * 0.25);
    // baked at full size so it is one plain copy each frame (stretching a thin strip is slow in software drawing)
    const grad = A.bake((W + 40) * DPR, (horizon + 40) * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, (horizon + 40) * DPR);
      gr.addColorStop(0, "#6cc1f0"); gr.addColorStop(0.55, "#aedff4"); gr.addColorStop(0.86, "#f3ecd0"); gr.addColorStop(1, "#ffdcae");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, (horizon + 40) * DPR);
    }, 1);
    const wave = (x, a, b, c, d) => Math.sin(x / w * Math.PI * a + b) * c + Math.sin(x / w * Math.PI * d + b * 2) * c * 0.35;
    const layer = (top, fill, line, extra) => A.bake(w * DPR, h * DPR, (c) => {
      c.scale(DPR, DPR); c.lineJoin = "round"; c.lineCap = "round";
      c.beginPath(); c.moveTo(0, h + 2);
      for (let x = 0; x <= w; x += 6) c.lineTo(x, top(x));
      c.lineTo(w, h + 2); c.closePath(); c.fillStyle = fill; c.fill();
      if (extra) { c.save(); c.clip(); extra(c); c.restore(); }
      c.beginPath(); for (let x = -6; x <= w + 6; x += 6) c.lineTo(x, top(x));   // outline the ridge only, so the tiles join cleanly
      c.strokeStyle = line; c.lineWidth = 2; c.stroke();
    }, 1);
    // far: hazy blue-green hills, faint outline
    const farTop = (x) => h * 0.22 + wave(x, 4, 0.6, h * 0.12, 10);
    const far = layer(farTop, "#c6e4d0", "rgba(122,78,50,.32)", (c) => {
      for (let x = 0; x < w; x += 40) { c.beginPath(); c.ellipse(x, farTop(x) + h * 0.16, 30, 6, 0, 0, Math.PI * 2); c.fillStyle = "rgba(255,255,255,.18)"; c.fill(); }
    });
    // middle: patchwork fields and two windmills on the ridge
    const midTop = (x) => h * 0.46 + wave(x, 6, 2.1, h * 0.1, 14);
    const mills = [];
    const mid = layer(midTop, "#a6da80", "rgba(122,78,50,.6)", (c) => {
      const cols = ["#bde894", "#f1df88", "#9cd476", "#f7df96"];
      seed = 5;
      for (let x = -30; x < w + 30; x += 70 + rnd() * 60) {
        const y = midTop(x) + h * (0.14 + rnd() * 0.18), rw = 40 + rnd() * 40;
        c.beginPath(); c.ellipse(x, y, rw, h * 0.08, (rnd() - 0.5) * 0.2, 0, Math.PI * 2); c.fillStyle = cols[Math.floor(rnd() * 4)]; c.fill();
        c.strokeStyle = "rgba(122,78,50,.25)"; c.lineWidth = 1.2; c.stroke();
      }
      for (let x = 10; x < w; x += 15) { const y = midTop(x) + h * 0.32 + Math.sin(x / 60) * h * 0.05; c.beginPath(); c.arc(x, y, 3.2, 0, Math.PI * 2); c.fillStyle = "#7cbf66"; c.fill(); }
    });
    // the two far windmills: a small tower sprite each, drawn with their turning sails
    const th = h * 0.42, tw = th * 0.42, TWW = Math.ceil(tw + 4), TWH = Math.ceil(th * 1.5 + 4);
    const tower = A.bake(TWW, TWH, (c) => {   // (prop audit) the foreground windmill in small: plank bands, a domed cap, a door
      const x = TWW / 2, y = TWH - 2, lw = Math.max(1.4, th * 0.04);
      c.lineJoin = "round"; c.strokeStyle = O; c.lineWidth = lw;
      const body = () => { c.beginPath(); c.moveTo(x - tw / 2, y); c.lineTo(x - tw * 0.32, y - th); c.lineTo(x + tw * 0.32, y - th); c.lineTo(x + tw / 2, y); c.closePath(); };
      body(); c.fillStyle = WALL; c.fill();
      c.save(); body(); c.clip(); c.fillStyle = "#efd9b8"; c.fillRect(x + tw * 0.08, y - th, tw, th);
      c.fillStyle = "#e6c79c"; for (const f of [0.3, 0.62]) c.fillRect(x - tw, y - th * f - th * 0.04, tw * 2, th * 0.08);
      c.restore(); body(); c.stroke();
      // the domed cap with a darker right side, and the hub boss
      const cap = () => { c.beginPath(); c.moveTo(x - tw * 0.42, y - th); c.quadraticCurveTo(x - tw * 0.44, y - th * 1.32, x, y - th * 1.32); c.quadraticCurveTo(x + tw * 0.44, y - th * 1.32, x + tw * 0.42, y - th); c.closePath(); };
      cap(); c.fillStyle = CORAL; c.fill(); c.save(); cap(); c.clip(); c.fillStyle = "#d9705f"; c.fillRect(x + tw * 0.1, y - th * 1.5, tw, th * 0.6); c.restore(); cap(); c.stroke();
      // an arched door and a window
      c.beginPath(); c.moveTo(x - tw * 0.13, y); c.lineTo(x - tw * 0.13, y - th * 0.14); c.arc(x, y - th * 0.14, tw * 0.13, Math.PI, 0); c.lineTo(x + tw * 0.13, y); c.closePath(); c.fillStyle = WOOD; c.fill(); c.lineWidth = lw * 0.8; c.stroke();
      c.beginPath(); c.arc(x, y - th * 0.46, tw * 0.12, 0, Math.PI * 2); c.fillStyle = "#a8dcf0"; c.fill(); c.stroke();
    }, DPR);
    for (const fx of [0.27, 0.68]) { const x = Math.round(w * fx), y = Math.round(midTop(x) + 6); mills.push({ x, y: y - th * 1.02, r: th * 0.6, tx: x - TWW / 2, ty: y + 2 - TWH }); }
    // near: rounder hills with little trees, a cottage and bushes
    const nearTop = (x) => h * 0.7 + wave(x, 4, 4.2, h * 0.11, 10);   // whole waves per tile, so the tiles join
    const near = layer(nearTop, "#92d26b", O, null);
    const nc = near.getContext("2d"); nc.setTransform(DPR, 0, 0, DPR, 0, 0); nc.lineJoin = "round"; nc.strokeStyle = O; nc.lineWidth = 1.8;
    seed = 9; let nearMin = h;
    for (let x = 24; x < w - 20; x += 46 + rnd() * 70) {
      const y = nearTop(x) + 3, r = h * (0.06 + rnd() * 0.03), kind = rnd();
      nearMin = Math.min(nearMin, y - r * 3.3);
      if (kind < 0.12) {   // a tiny cottage
        const cw = r * 2.4; nc.fillStyle = WALL; nc.fillRect(x - cw / 2, y - cw * 0.6, cw, cw * 0.6); nc.strokeRect(x - cw / 2, y - cw * 0.6, cw, cw * 0.6);
        nc.beginPath(); nc.moveTo(x - cw * 0.66, y - cw * 0.55); nc.quadraticCurveTo(x, y - cw * 1.35, x + cw * 0.66, y - cw * 0.55); nc.closePath(); nc.fillStyle = "#ffcf6e"; nc.fill(); nc.stroke();
      } else if (kind < 0.3) {   // a bush
        nc.beginPath(); nc.moveTo(x - r, y); nc.quadraticCurveTo(x - r, y - r, x, y - r); nc.quadraticCurveTo(x + r, y - r, x + r, y); nc.closePath(); nc.fillStyle = "#82cf74"; nc.fill(); nc.stroke();
      } else {   // a little round tree, like the town's
        nc.fillStyle = WOOD; nc.fillRect(x - 1.8, y - r * 0.9, 3.6, r * 0.9); nc.strokeRect(x - 1.8, y - r * 0.9, 3.6, r * 0.9);
        const tc = kind > 0.85 ? "#ffa9bd" : kind > 0.6 ? "#76c868" : "#8bd477";   // (picky-g) scalloped, two-tone crowns
        scallop(nc, x, y - r * 1.7, r, 8, x); nc.fillStyle = tc; nc.fill(); nc.stroke();
        scallop(nc, x - r * 0.12, y - r * 1.9, r * 0.6, 7, x + 1); nc.fillStyle = A.shade(tc, 0.22); nc.fill();
        nc.beginPath(); nc.moveTo(x - r * 0.45, y - r * 1.85); nc.quadraticCurveTo(x - r * 0.2, y - r * 2.2, x + r * 0.15, y - r * 2.2); nc.strokeStyle = CREAM; nc.lineWidth = 1.4; nc.stroke(); nc.strokeStyle = O; nc.lineWidth = 1.8;
      }
    }
    const hh = Math.round(H * 0.14), haze = A.bake((W + 40) * DPR, hh * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, hh * DPR);
      gr.addColorStop(0, "rgba(255,232,200,0)"); gr.addColorStop(0.3, "rgba(255,232,200,.45)"); gr.addColorStop(0.42, "rgba(255,232,200,.32)"); gr.addColorStop(1, "rgba(255,232,200,0)");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, hh * DPR);
    }, 1);
    // keep only the rows of each layer that can show: from its own top down to where the next layer covers it
    const span = (f, k) => { let v = k > 0 ? -1e9 : 1e9; for (let x = 0; x <= w; x += 3) v = k > 0 ? Math.max(v, f(x)) : Math.min(v, f(x)); return v; };
    const crop = (c, y0, y1) => {
      y0 = Math.max(0, Math.floor(y0 - 3)); y1 = Math.min(h, Math.ceil(y1 + 3));
      const out = A.mk(c.width, (y1 - y0) * DPR); out.getContext("2d").drawImage(c, 0, -y0 * DPR); return { img: out, y: y0, h: y1 - y0 };
    };
    const layers = [crop(far, span(farTop, -1), span(midTop, 1)), crop(mid, span(midTop, -1), span(nearTop, 1)), crop(near, Math.min(nearMin, span(nearTop, -1)), h)];
    const skyRows = horizon - h + 2 + span(farTop, 1) + 24;   // the far hills cover the sky below this
    sky = { key: W + "x" + H + "x" + DPR, grad, layers, mills, tower, w, h, haze, hh, skyRows,
      sun: sunArt(H * 0.4 * DPR / 200), clouds: [0, 1, 2, 3].map((k) => { const cw = W * [0.1, 0.14, 0.17, 0.23][k]; return { img: cloudArt(k % 2, cw * DPR / 240), w: cw }; }) };
  }
  const SKY = {};
  const px = (v, DPR) => Math.round(v * DPR) / DPR;   // snap to whole device pixels: an unscaled copy then needs no resampling
  function drawSky(g, W, H, horizon, skyX, t, DPR) {
    if (!sky || sky.key !== W + "x" + H + "x" + DPR) bakeSky(W, H, horizon, DPR);
    const rows = Math.min(horizon + 40, sky.skyRows + 20);
    g.drawImage(sky.grad, 0, 0, sky.grad.width, rows * DPR, -20, -20, W + 40, rows);
    const sr = H * 0.2, sunX = mod(W * 0.66 - skyX * 0.05, W * 1.6) - W * 0.3;
    g.drawImage(sky.sun, px(sunX - sr, DPR), px(horizon * 0.36 - sr, DPR), sky.sun.width / DPR, sky.sun.height / DPR);
    // two layers of clouds drifting, the far ones smaller and slower
    for (let i = 0; i < 7; i++) {
      const farC = i < 4, cl = sky.clouds[farC ? i % 2 : 2 + (i % 2)], cw = cl.w, sp = farC ? 0.05 : 0.12;
      const x = mod(i * W * 0.41 + (farC ? 90 : 0) - skyX * sp + t * (farC ? 3 : 7), W + cw * 2) - cw;
      const y = horizon * (farC ? 0.1 + (i % 3) * 0.13 : 0.06 + (i % 2) * 0.22);
      g.globalAlpha = farC ? 0.85 : 1; g.drawImage(cl.img, px(x, DPR), px(y, DPR), cl.img.width / DPR, cl.img.height / DPR);
    }
    g.globalAlpha = 1;
    KIT.birds(g, W, H, horizon, t, skyX, 3);   // tiny far-off birds
    const hy = horizon - sky.h + 2, now = performance.now() / 1000;
    [0.12, 0.25, 0.45].forEach((sp, li) => {
      const L = sky.layers[li], off = px(mod(-skyX * sp, sky.w), DPR);
      for (let k = -1; k <= 1; k++) {
        const ox = off + k * sky.w; if (ox > W || ox + sky.w < 0) continue;
        g.drawImage(L.img, ox, hy + L.y, sky.w, L.h);
        if (li === 1) for (const m of sky.mills) {   // the far windmills, sails turning
          const mx = ox + m.x; if (mx < -m.r || mx > W + m.r) continue;
          g.drawImage(sky.tower, px(ox + m.tx, DPR), hy + m.ty, sky.tower.width / DPR, sky.tower.height / DPR);
          g.save(); g.translate(mx, hy + m.y); g.rotate(now * 0.8 + m.x); g.drawImage(SKY.sails, -m.r, -m.r, m.r * 2, m.r * 2); g.restore();
        }
      }
    });
    g.fillStyle = GRASS[0]; g.fillRect(-20, horizon, W + 40, H - horizon + 20);
  }
  function drawHaze(g, W, H, horizon) { if (sky) g.drawImage(sky.haze, -20, horizon - H * 0.04, W + 40, sky.hh); }

  // ---------- the road ----------
  const GRASS = ["#9cd96a", "#8fce5f"], ROAD = ["#dccbb0", "#d1c0a4"], KERB = ["#f0574a", "#fffaf3"], VERGE = "#84c560", PAINT = "#fffaf3", CHECK = "#4b3b3a";
  function poly(g, x1, y1, x2, y2, x3, y3, x4, y4, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.lineTo(x4, y4); g.closePath(); g.fill(); }
  // a matching pair either side of the road (offsets a..b from the middle, in road half-widths), filled in one go
  function pair(g, x1, y1, w1, x2, y2, w2, a, b, col) {
    g.fillStyle = col; g.beginPath();
    g.moveTo(x1 - w1 * b, y1); g.lineTo(x1 - w1 * a, y1); g.lineTo(x2 - w2 * a, y2); g.lineTo(x2 - w2 * b, y2); g.closePath();
    g.moveTo(x1 + w1 * b, y1); g.lineTo(x1 + w1 * a, y1); g.lineTo(x2 + w2 * a, y2); g.lineTo(x2 + w2 * b, y2); g.closePath();
    g.fill();
  }
  const grid = new Map();   // start-grid boxes painted on the road, by road piece
  // (picky-g) the meadow's texture: colour-blocked patches of lighter and deeper grass, clover clumps, daisies and
  // buttercups, a gravel garden path along some stretches (s.path), and the stream under the stone bridge (s.stream)
  const hsh = (i, k) => mod(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453, 1);
  function flat(g, x1, y1, w1, x2, y2, w2, u, pc, r, sq) {
    const w = lerp(w1, w2, pc), rx = r * w, ry = Math.min(rx * (sq || 0.6), r * (y1 - y2) / 0.154), x = lerp(x1, x2, pc) + u * w, y = lerp(y1, y2, pc);
    g.moveTo(x + rx, y); g.ellipse(x, y, rx, Math.max(0.4, ry), 0, 0, Math.PI * 2);
  }
  // each road piece's patches are the same every frame (they come from its own hash), so they're worked out once per
  // piece and kept on it (s.mdw): no new arrays every frame (Jaime's phone stuttered, 2026-12-27)
  function meadowPlan(s) {
    const i = s.i, lo = s.path ? 1.6 : 1.25;
    const pick = (n, k0, span, r0, r1, chance) => { const out = []; for (let k = 0; k < n; k++) { if (hsh(i, k0 + k) > chance) continue; const sd = hsh(i, k0 + k + 40) < 0.5 ? -1 : 1; out.push([sd * (lo + Math.pow(hsh(i, k0 + k + 80), 1.3) * span), hsh(i, k0 + k + 120), r0 + hsh(i, k0 + k + 160) * (r1 - r0)]); } return out; };
    const F = pick(6, 30, 4.5, 0.02, 0.032, 0.75);
    return { path: s.path, P: pick(3, 0, 5, 0.25, 0.6, 0.55), Q: pick(2, 10, 5, 0.2, 0.45, 0.4), C: pick(4, 20, 4.5, 0.05, 0.08, 0.6),
      F0: F.filter((_, k) => k % 3 === 0), F1: F.filter((_, k) => k % 3 === 1), F2: F.filter((_, k) => k % 3 === 2) };
  }
  // (one patch list in one colour: a plain function, not a closure made every call: the heat pass, 2026-12-27)
  function blob(g, L, du, dpc, kr, col, x1, y1, w1, x2, y2, w2) { if (!L.length) return; g.beginPath(); for (let n = 0; n < L.length; n++) { const b = L[n], r = b[2]; flat(g, x1, y1, w1, x2, y2, w2, b[0] + du * r, b[1] + dpc, r * kr); } g.fillStyle = col; g.fill(); }
  function meadow(g, s, x1, y1, w1, x2, y2, w2, W) {
    const dy = y1 - y2; if (dy < 0.35 || w1 < 6) return;
    let m = s.mdw; if (!m || m.path !== s.path) m = s.mdw = meadowPlan(s);
    const P = m.P; blob(g, P, 0, 0, 1, "#86c65a", x1, y1, w1, x2, y2, w2); blob(g, P, -0.12, 0.08, 0.62, "#b4e486", x1, y1, w1, x2, y2, w2);
    const Q = m.Q; blob(g, Q, 0, 0, 1, "#c4e98e", x1, y1, w1, x2, y2, w2); blob(g, Q, 0.1, 0.1, 0.5, "#d9f2a4", x1, y1, w1, x2, y2, w2);
    if (w1 > 26) { const C = m.C; blob(g, C, 0, 0, 1, "#6fb54f", x1, y1, w1, x2, y2, w2); blob(g, C, -0.6, 0.05, 0.7, "#6fb54f", x1, y1, w1, x2, y2, w2); blob(g, C, 0.6, 0.05, 0.7, "#79bf58", x1, y1, w1, x2, y2, w2); }
    if (w1 > 40) { blob(g, m.F0, 0, 0, 1, CREAM, x1, y1, w1, x2, y2, w2); blob(g, m.F1, 0, 0, 1, "#ffd45e", x1, y1, w1, x2, y2, w2); blob(g, m.F2, 0, 0, 1, "#ff9fb2", x1, y1, w1, x2, y2, w2); }
  }
  function streamBand(g, s, x1, y1, x2, y2, W) {   // the stream across the meadow: rolling ripples and a glint
    const wv = Math.floor(s.i / 2 + performance.now() / 1000 * 2.4) % 2;
    g.fillStyle = ["#6cc9ee", "#7fd3f2"][wv]; g.fillRect(0, y2, W, y1 - y2);
    if (s.stream === 1 || s.stream === 3) { g.fillStyle = s.stream === 1 ? "#e9dcc6" : "#e9dcc6"; g.fillRect(0, s.stream === 1 ? y1 - (y1 - y2) * 0.4 : y2, W, (y1 - y2) * 0.4); }
    if (s.i % 2 === 0 && y1 - y2 > 1) { g.fillStyle = "rgba(255,255,255,.45)"; for (let k = 0; k < 5; k++) { const x = mod(k * W * 0.23 + s.i * 37 + performance.now() / 1000 * 30, W + 80) - 40; g.fillRect(x, y2 + (y1 - y2) * 0.4, (y1 - y2) * 6, Math.max(1, (y1 - y2) * 0.18)); } }
  }
  function segment(g, s, p1, p2, W, START) {
    const x1 = p1.x, y1 = p1.y, w1 = p1.w, x2 = p2.x, y2 = p2.y - 0.8, w2 = p2.w, i = s.i;   // a hair of overlap: no seams
    if (s.stream) streamBand(g, s, x1, y1, x2, y2, W);
    else {
      g.fillStyle = GRASS[Math.floor(i / 5) % 2]; g.fillRect(0, y2, W, y1 - y2);
      meadow(g, s, x1, y1, w1, x2, y2, w2, W);
      if (s.path) {   // a gravel garden path beside the road, a stone edge, pebbles
        pair(g, x1, y1, w1, x2, y2, w2, 1.23, 1.52, "#d9c4a0"); pair(g, x1, y1, w1, x2, y2, w2, 1.26, 1.49, ["#f1e2c4", "#ecdbbb"][Math.floor(i / 3) % 2]);
        if (i % 2 === 0 && w1 > 20) { g.beginPath(); for (let k = 0; k < 4; k++) flat(g, x1, y1, w1, x2, y2, w2, (k % 2 ? 1 : -1) * (1.3 + hsh(i, k) * 0.15), hsh(i, k + 9), 0.025); g.fillStyle = "#c9b08a"; g.fill(); }
      }
    }
    // the darker verge, the red and white kerbs, and the house outline along the outside of the kerbs
    // (the kerb is 0.11 of the road's half-width, the verge 0.07 more; the outline at least a pixel wide)
    const o = Math.max(0.6 / Math.max(1, w1), 0.014);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.18, VERGE);
    pair(g, x1, y1, w1, x2, y2, w2, 1, 1.11, KERB[Math.floor(i / 2) % 2]);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.11 + o, SOFT);
    const startLine = i === START || i === START + 1;
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, startLine ? PAINT : ROAD[Math.floor(i / 3) % 2]);
    if (startLine) { checker(g, i - START, x1, y1, w1, x2, y2, w2); return; }   // the start line: a classic checkered band
    // a solid painted edge line just inside each kerb
    pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, PAINT);
    if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, PAINT);   // the lane dashes
    marks(g, i, x1, y1, w1, x2, y2, w2);
  }
  // the checkered finish line: two rows of squares across the road (row 0 and 1), dark on the cream paint
  function checker(g, row, x1, y1, w1, x2, y2, w2) {
    const n = 10; g.fillStyle = CHECK; g.beginPath();
    for (let c = 0; c < n; c++) {
      if ((c + row) % 2 === 0) continue;
      const a = -1 + c * 2 / n, b = a + 2 / n;
      g.moveTo(x1 + w1 * a, y1); g.lineTo(x1 + w1 * b, y1); g.lineTo(x2 + w2 * b, y2); g.lineTo(x2 + w2 * a, y2); g.closePath();
    }
    g.fill();
  }
  // the start-grid boxes painted on the road
  function marks(g, i, x1, y1, w1, x2, y2, w2) {
    const list = grid.get(i);
    if (list) for (const m of list) {
      const P = (pc, off) => [lerp(x1, x2, pc) + off * lerp(w1, w2, pc), lerp(y1, y2, pc)];
      const box = (pa, pb, xa, xb) => { const q1 = P(pa, m.x + xa), q2 = P(pa, m.x + xb), q3 = P(pb, m.x + xb), q4 = P(pb, m.x + xa); poly(g, q1[0], q1[1], q2[0], q2[1], q3[0], q3[1], q4[0], q4[1], PAINT); };
      const back = Math.max(0, m.pc - 0.85);
      box(m.pc, Math.max(0, m.pc - 0.14), -0.22, 0.22);
      box(m.pc, back, -0.22, -0.19); box(m.pc, back, 0.19, 0.22);
    }
  }

  // ---------- little extras: petals, drift dust, boost twinkles, sweet glints ----------
  const ART2 = {};
  function petalArt(col) {   // a blossom petal: round at the base, a little notch at the tip
    return bake(30, 22, (g) => { g.beginPath(); g.moveTo(3, 11); g.bezierCurveTo(4, 1, 20, -1, 27, 6); g.lineTo(23, 11); g.lineTo(27, 16); g.bezierCurveTo(20, 23, 4, 21, 3, 11); g.closePath(); fs(g, col, 2.2); });
  }
  function dustArt() { return bake(80, 70, (g) => { g.beginPath(); g.arc(28, 40, 20, Math.PI * 0.6, Math.PI * 1.7); g.arc(46, 26, 18, Math.PI * 1.1, Math.PI * 2); g.arc(56, 44, 16, -Math.PI / 2, Math.PI * 0.7); g.closePath(); fs(g, "#efe0c6", 4); }); }
  function twinkleArt(col) { return bake(40, 40, (g) => { twinkle(g, 20, 20, 17); fs(g, col, 3); }); }
  // the extras use their own dice, so they never change the race's own random numbers
  let fxSeed = 1; const rand = () => { fxSeed = (fxSeed * 16807) % 2147483647; return fxSeed / 2147483647; };
  const petals = [], dust = [], sparks = [];
  let lastNow = 0, dustAcc = 0, sparkAcc = 0;
  function fx(g, o) {
    const now = performance.now(); let dt = lastNow ? (now - lastNow) / 1000 : 0; lastNow = now; dt = Math.min(0.05, Math.max(0, dt));
    const W = o.W, H = o.H;
    if (o.live) {
      // a few petals on the breeze, blown sideways in the bends
      while (o.petals !== false && petals.length < 10) petals.push({ x: rand() * W, y: -rand() * H * 0.8, vx: 0, vy: 22 + rand() * 26, rot: rand() * 6, vr: (rand() - 0.5) * 3, s: 0.7 + rand() * 0.6, ph: rand() * 6, img: ART2.petal[petals.length % 3] });
      for (const p of petals) {
        p.ph += dt * 2; p.vx = lerp(p.vx, -o.curve * o.speed * 90 + 14 + Math.sin(p.ph) * 18, dt * 2);
        p.x += p.vx * dt; p.y += p.vy * dt * (1 + o.speed * 0.6); p.rot += p.vr * dt;
        if (p.y > H + 20 || p.x < -40 || p.x > W + 40) { p.y = -20; p.x = rand() * W * 1.2 - W * 0.1; }
      }
      // dust from the outside wheel while drifting
      if (o.drift && o.drift.on && o.speed > 0.3) {
        dustAcc += dt * 13;
        while (dustAcc > 1 && dust.length < 24) {
          dustAcc -= 1; const d = o.drift.dir || 1;
          dust.push({ x: o.x - d * o.w * (0.28 + rand() * 0.12), y: o.y - o.w * 0.05, vx: -d * (40 + rand() * 70), vy: -(10 + rand() * 30), t: 0, life: 0.5 + rand() * 0.3, s: o.w * (0.11 + rand() * 0.07) });
        }
      } else dustAcc = 0;
      // twinkles round the kart while boosting
      if (o.boost) {
        sparkAcc += dt * 22;
        while (sparkAcc > 1 && sparks.length < 30) {
          sparkAcc -= 1;
          sparks.push({ x: o.x + (rand() - 0.5) * o.w * 1.2, y: o.y - rand() * o.w * 0.9, vx: (rand() - 0.5) * 40, vy: -(30 + rand() * 60), t: 0, life: 0.35 + rand() * 0.3, s: o.w * (0.06 + rand() * 0.06), img: ART2.tw[Math.floor(rand() * 2)] });
        }
      } else sparkAcc = 0;
      for (const arr of [dust, sparks]) for (let i = arr.length - 1; i >= 0; i--) { const p = arr[i]; p.t += dt; if (p.t >= p.life) { arr.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; }
    }
    for (const p of dust) { const q = p.t / p.life, s = p.s * (1 + q * 1.6); g.globalAlpha = (1 - q) * 0.7; g.drawImage(ART2.dust, p.x - s / 2, p.y - s / 2, s, s * 0.875); }
    for (const p of sparks) { const q = p.t / p.life, s = p.s * Math.sin(q * Math.PI) * 1.4; if (s < 0.5) continue; g.globalAlpha = 1; g.drawImage(p.img, p.x - s / 2, p.y - s / 2, s, s); }
    g.globalAlpha = 0.9;
    const m0 = g.getTransform(), D = m0.a;
    if (o.petals !== false) for (const p of petals) {
      if (p.y < -10) continue; const s = 6.5 * p.s * (0.35 + 0.65 * H / 390), c = Math.cos(p.rot) * D, n = Math.sin(p.rot) * D;
      g.setTransform(c, n, -n, c, m0.e + p.x * D, m0.f + p.y * D); g.drawImage(p.img, -s, -s * 0.66, s * 2, s * 1.33);
    }
    g.setTransform(m0); g.globalAlpha = 1;
  }
  // a little twinkle that blinks on each sweet now and then
  function glint(g, x, y, w, ph) {
    const q = (Math.sin(ph * 2.3) + 1) / 2; if (q < 0.72 || w < 6) return;
    const s = w * 0.22 * (q - 0.72) / 0.28; g.drawImage(ART2.tw[0], x + w * 0.12 - s / 2, y - w * 0.4 - s / 2, s, s);
  }

  // ---------- the set-piece kit (art pass, 2026-12-25): shared by the Sunny Cup tracks ----------
  // fade: a big landmark eases in out of the haze instead of popping in at the edge of the view; it needs sp.seg.
  // clipTo: keeps a live overlay (turning sails, clock hands) behind a hill the same way the sprite itself is.
  // clock: a gold-rimmed face drawn live, showing the real time, the second hand ticking round.
  // pennant: three baked frames of a little flag on a pole, so it flaps. birds: tiny far-off birds as flapping specks.
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const wcol = (c, vi) => (Array.isArray(c) ? c[vi % c.length] : c);
  const WS = { x1: 0, y1: 0, u1: 0, x2: 0, y2: 0, u2: 0 };
  // (tune-up) a wall stretch's point P(t, hw): t along the stretch, hw world units up its face. It answers in one of 64
  // little arrays used in turn (a world's tex keeps a handful of points at once, never 64), so drawing a cake, ice or
  // rock face makes no new arrays each frame; before, every point was a new array: the dessert's and snow's garbage
  const WSP = []; for (let k = 0; k < 64; k++) WSP.push([0, 0]);
  let wspI = 0;
  function wsPoint(t, hw) { const a = WSP[wspI = (wspI + 1) & 63]; a[0] = WS.x1 + (WS.x2 - WS.x1) * t; a[1] = WS.y1 + (WS.y2 - WS.y1) * t - hw * (WS.u1 + (WS.u2 - WS.u1) * t); return a; }
  const KIT = {
    fade(sp) {
      const R = window.__racer, me = R && R.player && R.player(); if (!me || sp.seg == null) return 1;
      const T = R.T, d = mod(sp.seg - T.at(me.z).i, T.N);
      return d > T.N - 30 ? 1 : clamp((204 - d) / 46, 0, 1);
    },
    clipTo(g, clip) { if (clip == null) return false; g.save(); g.beginPath(); g.rect(-4000, -9000, 12000, clip + 9000); g.clip(); return true; },
    clockFace(r, rim) {   // baked: the dial (r in px). (prop audit) a 2-tone bezel (a darker inner band), a cream face,
      // bold hour marks (long brown bars at 12, 3, 6 and 9, shorter ones between) and a fine minute ring
      const rc = rim || "#f2c14e";
      return bake(r * 2 + 16, r * 2 + 16, (g) => {
        const c = r + 8, lw = Math.max(3, r * 0.07);
        circ(g, c, c, r); g.fillStyle = rc; g.fill();
        g.beginPath(); g.arc(c, c, r * 0.9, Math.PI * 0.15, Math.PI * 1.15); g.arc(c, c, r * 0.97, Math.PI * 1.15, Math.PI * 0.15, true); g.closePath(); g.fillStyle = A.shade(rc, 0.22); g.fill();
        circ(g, c, c, r * 0.9); g.fillStyle = A.shade(rc, -0.2); g.fill();
        circ(g, c, c, r); fs(g, null, lw);
        circ(g, c, c, r * 0.8); fs(g, "#fffaf3", Math.max(2, r * 0.04));
        circ(g, c, c, r * 0.74); g.strokeStyle = "#ead8bd"; g.lineWidth = Math.max(1.5, r * 0.025); g.stroke();
        g.lineCap = "round";
        for (let k = 0; k < 12; k++) {
          const a = k * Math.PI / 6, q = k % 3 === 0, r0 = r * (q ? 0.54 : 0.6), r1 = r * 0.7;
          g.beginPath(); g.moveTo(c + Math.cos(a) * r0, c + Math.sin(a) * r0); g.lineTo(c + Math.cos(a) * r1, c + Math.sin(a) * r1);
          g.strokeStyle = q ? O : SOFT; g.lineWidth = Math.max(2, r * (q ? 0.09 : 0.055)); g.stroke();
        }
      });
    },
    clock(g, img, x, y, r) {   // the dial plus live hands (local time)
      const d = new Date(), s = d.getSeconds(), m = d.getMinutes() + s / 60, h = (d.getHours() % 12) + m / 60, k = (r + 8) / r;
      const im = Array.isArray(img) ? A.pick(img, r * 2 * k * 1.5) : img;
      g.drawImage(im, x - r * k, y - r * k, r * 2 * k, r * 2 * k);
      if (r < 5) return;
      const hand = (a, len, w, col) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * len, y - Math.cos(a) * len); g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; g.stroke(); };
      hand(h / 12 * Math.PI * 2, r * 0.42, Math.max(1.5, r * 0.11), O);
      hand(m / 60 * Math.PI * 2, r * 0.62, Math.max(1.2, r * 0.07), O);
      if (r > 9) hand(s / 60 * Math.PI * 2, r * 0.66, Math.max(0.8, r * 0.03), "#e0564a");
      circ(g, x, y, Math.max(1.5, r * 0.08)); g.fillStyle = "#f2c14e"; g.fill();
    },
    pennant(col, f, pole) {   // a pole with a swallow-tail pennant; frame f of 3. (prop audit) a thicker gold pole with a
      // darker side, a gold ball finial, a darker underside fold on the cloth and a sewn hem down the hoist
      const dk = A.shade(col, -0.2), hem = A.shade(col, -0.3);
      return bake(200, 260, (g) => {
        if (pole !== false) {
          rr(g, 15, 40, 18, 216, 6); g.fillStyle = "#f2c14e"; g.fill(); g.fillStyle = "#d9a23a"; g.fillRect(24, 44, 8, 208); rr(g, 15, 40, 18, 216, 6); fs(g, null, 4.5);
          circ(g, 24, 30, 13); fs(g, "#ffd86a", 4.5); g.beginPath(); g.arc(24, 30, 8.5, Math.PI * 0.05, Math.PI * 0.95); g.strokeStyle = "#e0a83e"; g.lineWidth = 3.5; g.stroke(); circ(g, 20, 26, 3.5); g.fillStyle = "#fff0b8"; g.fill();
        }
        const w = [0, 1, 2][f], y0 = 48, sag = [10, -6, 4][w], tip = [150, 160, 154][w];
        const cloth = () => { g.beginPath(); g.moveTo(32, y0); g.quadraticCurveTo(90, y0 + sag - 6, tip + 20, y0 + 10 + sag);
          g.lineTo(tip - 6, y0 + 34 + sag * 0.6); g.lineTo(tip + 20, y0 + 58 + sag * 0.4);
          g.quadraticCurveTo(90, y0 + 70 - sag, 32, y0 + 70); g.closePath(); };
        cloth(); g.fillStyle = col; g.fill();
        g.save(); cloth(); g.clip();
        g.beginPath(); g.moveTo(20, y0 + 44); g.quadraticCurveTo(90, y0 + 42 + sag * 0.3, tip + 30, y0 + 40 + sag * 0.5); g.lineTo(tip + 30, y0 + 90); g.lineTo(20, y0 + 90); g.closePath(); g.fillStyle = dk; g.fill();
        g.fillStyle = hem; g.fillRect(28, y0 - 10, 14, 90);
        g.restore(); cloth(); fs(g, null, 5);
        g.beginPath(); g.moveTo(48, y0 + 8); g.lineTo(48, y0 + 62); g.strokeStyle = hem; g.lineWidth = 3; g.setLineDash([6, 6]); g.stroke(); g.setLineDash([]);
      });
    },
    birds(g, W, H, horizon, t, skyX, n, col) {   // a few loose flocks of specks, flapping as they glide
      g.strokeStyle = col || "rgba(90,70,90,.7)"; g.lineCap = "round"; g.lineJoin = "round";
      for (let f = 0; f < (n || 2); f++) {
        const fx = mod(W * (0.2 + f * 0.63) + t * (12 + f * 5) - skyX * 0.07, W * 1.7) - W * 0.35, fy = horizon * (0.26 + (f % 3) * 0.16) + Math.sin(t * 0.37 + f) * H * 0.02;
        for (let b = 0; b < 3 + (f % 2); b++) {
          const s = H * (0.01 - b * 0.0011), bx = fx - b * H * 0.03 * (b % 2 ? 1 : 0.7), by = fy + (b % 2 ? -1 : 1) * b * H * 0.011, fl = Math.sin(t * 8 + b * 1.9 + f) * s * 0.6;
          g.lineWidth = Math.max(1, s * 0.26); g.beginPath(); g.moveTo(bx - s, by - fl); g.quadraticCurveTo(bx - s * 0.4, by - s * 0.3, bx, by); g.quadraticCurveTo(bx + s * 0.4, by - s * 0.3, bx + s, by - fl); g.stroke();
        }
      }
    },
    sway(g, m, sx, sy, ww, clip, t, ph, amt, draw) {   // a plant swaying in the breeze (sheared about its foot, so it stays planted)
      if (ww < 14) { draw(m, sx, sy, ww, clip); return; }
      const k = Math.sin(t * 1.7 + ph) * (amt || 0.07) + Math.sin(t * 2.9 + ph * 1.3) * (amt || 0.07) * 0.35;
      g.save(); g.transform(1, 0, -k, 1, sx + k * sy, 0); draw(m, 0, sy, ww, clip); g.restore();
    },
    penAt(g, frames, f, x, y, s) {   // a pennant frame with its pole's foot at (x, y); s = size per baked px
      if (s * 200 < 3) return; g.drawImage(A.pick(frames[mod(f, 3)], s * 300), x - 24 * s, y - 256 * s, 200 * s, 260 * s);
    },
    // (prop audit) the bell: a crown loop to hang it by, a gold body with a flat lit left panel and a darker right side
    // (no gloss), a waist bead, a thick lip band, a darker mouth and the clapper; it still hangs from (60, 0)
    bellArt() { return bake(120, 130, (g) => {
      const G = "#f2c14e", GD = "#d9a23a", GL = "#f9d77e", GM = "#b27a2a";
      g.beginPath(); g.arc(60, 12, 7, 0, Math.PI * 2); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = GD; g.lineWidth = 4; g.stroke();
      rr(g, 48, 17, 24, 9, 4); fs(g, GD, 4);
      const body = () => { g.beginPath(); g.moveTo(60, 22); g.quadraticCurveTo(26, 24, 26, 78); g.lineTo(14, 96); g.lineTo(106, 96); g.lineTo(94, 78); g.quadraticCurveTo(94, 24, 60, 22); g.closePath(); };
      ell(g, 60, 104, 42, 10); g.fillStyle = "#6a4428"; g.fill(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      body(); g.fillStyle = G; g.fill();
      g.save(); body(); g.clip();
      g.fillStyle = GD; g.beginPath(); g.moveTo(72, 20); g.quadraticCurveTo(84, 40, 84, 78); g.lineTo(92, 100); g.lineTo(120, 100); g.lineTo(120, 20); g.closePath(); g.fill();
      g.fillStyle = GL; g.beginPath(); g.moveTo(42, 34); g.quadraticCurveTo(34, 50, 34, 76); g.lineTo(42, 76); g.quadraticCurveTo(42, 52, 48, 36); g.closePath(); g.fill();
      g.restore(); body(); fs(g, null, 6);
      g.beginPath(); g.moveTo(28, 64); g.quadraticCurveTo(60, 70, 92, 64); g.strokeStyle = GM; g.lineWidth = 4; g.stroke();
      // the lip band
      g.beginPath(); g.moveTo(16, 90); g.quadraticCurveTo(60, 98, 104, 90); g.lineTo(108, 100); g.quadraticCurveTo(60, 110, 12, 100); g.closePath(); fs(g, GD, 5.5);
      g.beginPath(); g.moveTo(30, 98); g.quadraticCurveTo(60, 103, 90, 98); g.strokeStyle = GM; g.lineWidth = 3; g.stroke();
      // the darker mouth and the clapper
      g.beginPath(); g.moveTo(60, 104); g.lineTo(60, 110); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      circ(g, 60, 116, 9); fs(g, "#c98a2e", 5); circ(g, 57, 113, 2.6); g.fillStyle = "#e6b05a"; g.fill();
    }); },
    puffArt: null,
    smoke(g, x, y, s, t, ph) {   // a lazy curl of chimney smoke: three puffs rising, growing and fading
      if (!KIT.puffArt) KIT.puffArt = bake(60, 60, (c) => { circ(c, 30, 30, 24); c.fillStyle = "rgba(255,253,248,.92)"; c.fill(); c.strokeStyle = "rgba(122,78,50,.35)"; c.lineWidth = 3; c.stroke(); });
      for (let k = 0; k < 3; k++) {
        const q = mod(t * 0.35 + ph + k / 3, 1), r = s * (0.35 + q * 0.9);
        g.globalAlpha = (1 - q) * 0.85; g.drawImage(KIT.puffArt, x + Math.sin(q * 3 + ph) * s * 0.6 + q * s * 0.8 - r, y - q * s * 4 - r, r * 2, r * 2);
      }
      g.globalAlpha = 1;
    },
    // fence: a roadside fence that runs ALONG the road (Jaime, fence sweep: the old fence pictures each faced you, so every
    // piece stuck out sideways from the road like a little row of its own). The track's fence pieces are joined up, a
    // point at every road piece between them, and each point draws its own bit of rail on to the next point (so they
    // stack far to near with everything else), with a post every few pieces. st: { kinds, W (the kind's world width),
    // h (post height), pw (post width), post, cap ("ball", "flat", "round" or a colour), capC, rails: [[height, thick,
    // colour, sag]], every (pieces between posts), gap (most pieces between two fence pieces still joined) }.
    fence(g, sp, sx, sy, ww, clip, st) {
      const R = window.__racer, T = R && R.T; if (!T) return true;
      if (st._T !== T) KIT.fenceIndex(T, st);
      if (sp._seg == null) return true;
      const s = T.segs[sp._seg], P = s.p1.screen, sc = P.scale; if (!sc || s.p1.camera.z <= 0) return true;
      const u = ww / st.W, rw = R.K.roadW, x1 = P.x + u * sp.x * rw, y1 = P.y, O = st.O || "#7a4e32";
      const cl = clip != null && clip < y1 + 2;
      if (cl) { g.save(); g.beginPath(); g.rect(-4000, -4000, 12000, 4000 + clip); g.clip(); }
      const q = sp._nx;
      if (q) {   // this point's bit of rail, on to the next point along the road
        const n = T.segs[q._seg], Q = n.p1.screen, dz = n.p1.camera.z - s.p1.camera.z;
        if (Q.scale && dz > 0 && dz < 200 * 1.6 * (q._seg - sp._seg + (q._seg < sp._seg ? T.N : 0))) {
          const u2 = u * Q.scale / sc, x2 = Q.x + u2 * q.x * rw, y2 = Q.y;
          if (Math.abs(x2 - x1) < 4000) for (const c of st.rails) {
            const a1 = y1 - (c[0] - (c[3] ? c[3] * Math.sin(Math.PI * sp._f) : 0)) * u, a2 = y2 - (c[0] - (c[3] ? c[3] * Math.sin(Math.PI * q._g) : 0)) * u2;
            const t1 = Math.max(0.6, c[1] * u), t2 = Math.max(0.6, c[1] * u2), o1 = Math.max(0.5, t1 * 0.3), o2 = Math.max(0.5, t2 * 0.3);
            g.beginPath(); g.moveTo(x1, a1 - t1 / 2 - o1); g.lineTo(x2, a2 - t2 / 2 - o2); g.lineTo(x2, a2 + t2 / 2 + o2); g.lineTo(x1, a1 + t1 / 2 + o1); g.closePath(); g.fillStyle = O; g.fill();
            g.beginPath(); g.moveTo(x1, a1 - t1 / 2); g.lineTo(x2, a2 - t2 / 2); g.lineTo(x2, a2 + t2 / 2); g.lineTo(x1, a1 + t1 / 2); g.closePath(); g.fillStyle = c[2]; g.fill();
            if (t1 > 2) { g.beginPath(); g.moveTo(x1, a1); g.lineTo(x2, a2); g.strokeStyle = c[2]; g.lineWidth = Math.min(t1, t2) * 0.9; g.stroke(); }   // (one line along the rail under the joins: no light seam where two bits meet)
            if (t1 > 3) { g.beginPath(); g.moveTo(x1, a1 - t1 * 0.25); g.lineTo(x2, a2 - t2 * 0.25); g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = Math.max(1, t1 * 0.18); g.stroke(); }
          }
        }
      }
      if (sp._post) {   // a post, standing at the road's edge
        const w = Math.max(1, st.pw * u), h = st.h * u + (st.top || 0) * u, x = x1 - w / 2, y = y1 - h, ow = Math.max(1, w * 0.16);
        if (h > 1) {
          g.fillStyle = O; g.fillRect(x - ow, y - ow, w + ow * 2, h + ow);
          g.fillStyle = st.post; g.fillRect(x, y, w, h);
          if (w > 3) { g.fillStyle = "rgba(255,255,255,.28)"; g.fillRect(x + w * 0.14, y + w * 0.3, w * 0.2, h - w * 0.4); g.fillStyle = "rgba(0,0,0,.12)"; g.fillRect(x + w * 0.7, y, w * 0.3, h); }
          if (st.cap) { const r = w * (st.cap === "ball" ? 0.75 : 0.62);
            g.beginPath(); if (st.cap === "flat") g.rect(x - w * 0.18, y - w * 0.3, w * 1.36, w * 0.36); else g.arc(x1, y - (st.cap === "ball" ? r * 0.6 : 0), r, st.cap === "round" ? Math.PI : 0, Math.PI * 2);
            g.fillStyle = Array.isArray(st.capC) ? st.capC[Math.floor(sp._seg / (st.every || 3)) % st.capC.length] : st.capC || st.post; g.fill(); g.strokeStyle = O; g.lineWidth = ow; g.stroke(); }
        }
      }
      if (cl) g.restore();
      return true;
    },
    // wall: the fence kit's way for SOLID roadside runs (r3-d2, Jaime: the hedges, stone walls, cake walls and rock walls
    // read as "a bunch of flat images lined up together"). The run's pieces are joined up like a fence's (a point on
    // every road piece), and each point draws its own stretch of wall on to the next: a face along the road's edge, its
    // top seen a little from above (a band set back from the road), a silhouette along the top (a hedge's scallops, a
    // capstone, frosting, crags), the face's texture (leaves, stones, layers) drawn in the stretch's own perspective, a
    // shadow at its foot, a rounded or squared end where a run stops, and piers now and then. A lone piece with no
    // neighbours is left to its picture (returns false). st: { kinds, W (the kind's world width), h (height), d (depth
    // of the top), style ("hedge" | "stone" | "cake" | "rock" | "books"), face: [colours by kind or one], top, dark,
    // every (piece count between piers, 0 none), pier: { h, w, col, cap }, gap, O, fl (blossom colours), tex (fn) }.
    // (inset: world units the wall stands nearer the road than its pieces' x, e.g. at a wide picture's road-side edge)
    wall(g, sp, sx, sy, ww, clip, st) {
      const R = window.__racer, T = R && R.T; if (!T) return true;
      if (st._T !== T) KIT.wallIndex(T, st);
      if (sp._seg == null || sp._dup) return true;
      if (!sp._nx && !sp._pv) return false;   // a lone piece: its picture
      const s = T.segs[sp._seg], P = s.p1.screen, sc = P.scale; if (!sc || s.p1.camera.z <= 0) return true;
      const side = sp.x < 0 ? -1 : 1, off = -side * (st.inset || 0), u1 = ww / st.W, rw = R.K.roadW, x1 = P.x + u1 * (sp.x * rw + off), y1 = P.y, O = st.O || INK;
      const cl = clip != null && clip < y1 + 2;
      const H = st.h, hi1 = H * u1, vi = sp._v || 0;
      const q = sp._nx;
      if (cl) {   // all of it behind a hill (everything it draws, crests, piers and all, stands under 3 heights): nothing to draw
        const hm = st.pic ? 1e9 : 3 * Math.max(H, st.pier ? st.pier.h : 0);
        let up = y1 - hm * u1;
        if (q) { const Q = T.segs[q._seg].p1.screen; if (Q.scale) up = Math.min(up, Q.y - hm * u1 * Q.scale / sc); }
        const pq = sp._pp && T.segs[sp._pp._seg]; if (pq && pq.p1.screen.scale) up = Math.min(up, pq.p1.screen.y - hm * u1 * pq.p1.screen.scale / sc);
        if (up >= clip + 1) return true;
        g.save(); g.beginPath(); g.rect(-4000, -4000, 12000, 4000 + clip); g.clip();
      }
      const face = wcol(st.face, vi), top = wcol(st.top, vi), dark = wcol(st.dark, vi) || (face ? A.shade(face, -0.25) : null);
      if (q) {
        const n = T.segs[q._seg], Q = n.p1.screen, dz = n.p1.camera.z - s.p1.camera.z;
        if (Q.scale && dz > 0 && dz < 200 * 1.6 * (q._seg - sp._seg + (q._seg < sp._seg ? T.N : 0))) {
          const u2 = u1 * Q.scale / sc, x2 = Q.x + u2 * (q.x * rw + off), y2 = Q.y;
          if (Math.abs(x2 - x1) < 4000 && (y1 - y2) > -2) (st.pic ? KIT.wallPic : KIT.wallStrip)(g, st, sp, x1, y1, u1, x2, y2, u2, side, face, top, dark, O);
        }
      }
      // the stretch from the road piece you're on: the game draws nothing there (its near end is behind you), so the
      // first point ahead draws it too, from that piece's near end (pulled to the near plane), so the wall runs right up
      // to the screen's edge instead of stopping short of you
      const pp = sp._pp, ps = pp && T.segs[pp._seg];
      if (ps && ps.p1.screen.scale && Math.abs(s.p1.camera.z - ps.nz - 200) < 2 && ps.p1.camera.z < ps.p1.camera.z + 1 && ps.nz < ps.p1.camera.z - 1e-3) {
        const Z = ps.p1.screen, u0 = u1 * Z.scale / sc, x0 = Z.x + u0 * (pp.x * rw + off), y0 = Z.y;
        if (Math.abs(x0 - x1) < 20000) (st.pic ? KIT.wallPic : KIT.wallStrip)(g, st, pp, x0, y0, u0, x1, y1, u1, side, face, top, dark, O);
      }
      // where a run stops nearest you: its end, seen face-on (a rounded hedge end, a squared stone end)
      // (st.end(g, x1, xo, y1, hi1, u1, sp, side): a world's own finished end instead, e.g. a stack's round edge)
      if (!sp._pv && hi1 > 1.5 && !st.pic && st.end) st.end(g, x1, x1 + side * st.d * u1, y1, hi1, u1, sp, side);
      else if (!sp._pv && hi1 > 1.5 && !st.pic) {
        const dd = st.d * u1, xo = x1 + side * dd, w = Math.abs(xo - x1);
        g.beginPath();
        if (st.style === "hedge") { g.moveTo(x1, y1); g.lineTo(x1, y1 - hi1 * 0.8); g.quadraticCurveTo(x1, y1 - hi1 * 1.06, (x1 + xo) / 2, y1 - hi1 * 1.06); g.quadraticCurveTo(xo, y1 - hi1 * 1.06, xo, y1 - hi1 * 0.8); g.lineTo(xo, y1); }
        else { g.moveTo(x1, y1); g.lineTo(x1, y1 - hi1); g.lineTo(xo, y1 - hi1); g.lineTo(xo, y1); }
        g.closePath(); g.fillStyle = A.shade(face, -0.1); g.fill(); g.strokeStyle = O; g.lineWidth = Math.max(1, 5 * u1); g.stroke();
        if (st.endTex && w > 6) st.endTex(g, x1, xo, y1, hi1, u1, sp);
      }
      if (st.pier && (st.pierAt ? st.pierAt(sp) : st.every && sp._seg % st.every === 0)) KIT.wallPier(g, st, sp, x1, y1, u1, side, O);
      if (cl) g.restore();
      return true;
    },
    // one stretch of wall from (x1, y1) (near, px per unit u1) to (x2, y2) (far, u2)
    // (WS: the stretch's ends, for a world's tex or crown that works its points out itself, with no little arrays)
    wallStrip(g, st, sp, x1, y1, u1, x2, y2, u2, side, face, top, dark, O) {
      WS.x1 = x1; WS.y1 = y1; WS.u1 = u1; WS.x2 = x2; WS.y2 = y2; WS.u2 = u2;
      const H = st.h, q = sp._nx || sp, h1 = H * u1 * (st.hf ? st.hf(sp) : 1), h2 = H * u2 * (st.hf ? st.hf(q) : 1), lw = Math.max(0.8, 5 * u1), d1 = st.d * u1 * side, d2 = st.d * u2 * side;
      const P = wsPoint;   // (WS holds this stretch's ends, set just above)
      // the top, seen from above: set back from the road's edge
      g.beginPath(); g.moveTo(x1, y1 - h1); g.lineTo(x2, y2 - h2); g.lineTo(x2 + d2, y2 - h2); g.lineTo(x1 + d1, y1 - h1); g.closePath(); g.fillStyle = top; g.fill();
      if (st.crown) st.crown(g, st, sp, P, x1, y1, u1, x2, y2, u2, side, h1, h2, d1, d2, O, lw);
      // the face along the road
      // (the face runs a hair past its far end, under the farther stretch's edge, so no hairline seams show; its own
      // texture runs past both ends too, so a nearer stretch never cuts a line through the farther one's pattern)
      { const e = 1.5 / Math.max(1.5, Math.abs(x2 - x1)), xe = x2 + (x2 - x1) * e, ye = y2 + (y2 - y1) * e, he = h2 + (h2 - h1) * e;
        g.beginPath(); g.moveTo(x1, y1); g.lineTo(xe, ye); g.lineTo(xe, ye - he); g.lineTo(x1, y1 - h1); g.closePath(); g.fillStyle = face; g.fill(); }
      if (h1 > 5 && st.tex) {
        if (st.hf) { const ex = (x2 - x1) * 0.02; g.save(); g.beginPath(); g.moveTo(x1 - ex, y1 + 2); g.lineTo(x2 + ex, y2 + 2); g.lineTo(x2 + ex, y2 - h2); g.lineTo(x1 - ex, y1 - h1); g.closePath(); g.clip(); }   // (a hair wider: no seams between stretches)   // (a ragged top: the texture stays inside it)
        st._e = 1.5 / Math.max(1.5, Math.abs(x2 - x1));   // (a pixel and a half of overlap, as a fraction of the stretch)
        st.tex(g, st, sp, P, u1, u2, h1, face, dark, h2);
        if (st.hf) g.restore();
      }
      // a shadow at its foot, the outline along the top and bottom
      // its shadow lies on the GROUND at its foot, toward the road (never over the face: r3-d2 review)
      { const s1 = 90 * u1 * side, s2 = 90 * u2 * side; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x2 - s2, y2 + s2 * 0.08 * side); g.lineTo(x1 - s1, y1 + s1 * 0.08 * side); g.closePath(); g.fillStyle = "rgba(60,35,20,.14)"; g.fill(); }
      g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
      if (!st.crown) { g.beginPath(); g.moveTo(x1 + d1, y1 - h1); g.lineTo(x2 + d2, y2 - h2); g.moveTo(x1, y1 - h1); g.lineTo(x2, y2 - h2); g.stroke(); }
    },
    // picture walls for a world: runs = [{ kinds, W, gap, inset }...]; true if it drew the sprite (call it first thing in
    // the world's special: SCENE.kit.picWalls(g, sp, sx, sy, ww, clip, SP, DPR, RUNS))
    picWalls(g, sp, sx, sy, ww, clip, SP, DPR, runs) {
      for (const st of runs) {
        if (!st.set) { st.set = new Set(st.kinds); st.pic = (k) => SP[k]; st.h = 1; st.d = 0; st.every = 0; }
        if (!st.set.has(sp.kind) || (st.xmax && Math.abs(sp.x) > st.xmax)) continue;
        st.DPR = DPR; return KIT.wall(g, sp, sx, sy, ww, clip, st) !== false;
      }
      return false;
    },
    // the same, for a wall made of an existing picture (st.pic(kind) gives its mip list): the picture is laid along the
    // road like wallpaper, column by thin column, each column in its own place and size, so the row of face-on cards
    // becomes one wall running along the road's edge in perspective, with the picture's own art and top silhouette.
    // Which picture shows changes only every picture-width along the road (st.kinds picked by a hash), where the
    // pictures meet edge to edge as they were drawn to.
    wallPic(g, st, sp, x1, y1, u1, x2, y2, u2) {
      const W = st.W, L = 200, n = Math.max(1, Math.min(st.cols || 80, Math.ceil(Math.abs(x2 - x1) / 3))), s0 = sp._seg * L;
      for (let c = 0; c < n; c++) {
        const ta = c / n, tb = (c + 1) / n, xa = lerp(x1, x2, ta), xb = lerp(x1, x2, tb), ya = lerp(y1, y2, (ta + tb) / 2), us = lerp(u1, u2, (ta + tb) / 2);
        const wa = s0 + ta * L, blk = Math.floor(wa / W), kind = st.kinds[st.one ? 0 : Math.floor(mod(Math.sin(blk * 12.9898 + 4.1) * 43758.5453, 1) * st.kinds.length)];
        const m = st.pic(kind); if (!m) continue;
        const hw = W * m[0].height / m[0].width, hpx = hw * us; if (hpx < 0.5) continue;
        const im = A.pick(m, W * Math.max(u1, u2) * (st.DPR || 2)), iw = im.width, ih = im.height;
        let fa = mod(wa / W, 1), fw = (tb - ta) * L / W; if (st.flip && sp.x > 0) fa = 1 - fa - fw;
        if (st.crop) { const c0 = st.crop[0], c1 = st.crop[1]; fa = c0 + fa * (c1 - c0); fw *= c1 - c0; }   // (leave out the picture's own side outlines, so no card edges repeat along the wall)
        const sx0 = Math.max(0, Math.min(iw - 1, fa * iw)), sw = Math.max(0.5, Math.min(iw - sx0, fw * iw));
        const dx = Math.min(xa, xb), dw = Math.abs(xb - xa) + 0.7;
        g.drawImage(im, sx0, 0, sw, ih, dx, ya - hpx * (st.anchor || 1), dw, hpx);
        if (st.up) { const top = ya - hpx * (st.anchor || 1), mu = top > 0 && st.up(kind); if (mu) {   // (st.up(kind): a column picture carrying the wall on up, out of the top of the view)
          const iu = A.pick(mu, W * Math.max(u1, u2) * (st.DPR || 2)), ux = Math.max(0, Math.min(iu.width - 1, fa * iu.width)), uw = Math.max(0.5, Math.min(iu.width - ux, fw * iu.width));
          g.drawImage(iu, ux, 0, uw, iu.height, dx, -2, dw, top + 2.5); } }
      }
    },
    wallPier(g, st, sp, x1, y1, u1, side, O) {
      const p = st.pier, w = p.w * u1, h = p.h * u1, x = x1 - w * 0.2 + (side > 0 ? 0 : -w * 0.6), y = y1 - h, dd = st.d * 1.1 * u1 * side;
      if (h < 2) return;
      const lw = Math.max(0.8, 5 * u1);
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w + (side > 0 ? dd : 0), y); g.lineTo(x + w + (side > 0 ? dd : 0), y + h); g.lineTo(x + (side < 0 ? dd : 0), y + h); g.lineTo(x + (side < 0 ? dd : 0), y); g.closePath();
      g.fillStyle = A.shade(p.col, -0.12); g.fill(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
      g.fillStyle = p.col; g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h);
      if (h > 14) { g.fillStyle = "rgba(255,255,255,.25)"; g.fillRect(x + w * 0.12, y + h * 0.06, w * 0.16, h * 0.86); }
      if (p.cap) { const cw = w * 1.3, chh = Math.max(1, h * 0.1); g.fillStyle = p.cap; g.fillRect(x - (cw - w) / 2, y - chh, cw, chh); g.strokeRect(x - (cw - w) / 2, y - chh, cw, chh);
        if (p.ball) { g.beginPath(); g.arc(x + w / 2, y - chh - w * 0.32, w * 0.34, 0, Math.PI * 2); g.fillStyle = p.ball; g.fill(); g.stroke(); } }
    },
    wallIndex(T, st) {
      const K0 = new Set(st.kinds), seen = new Set();   // one point a road piece a side: any more are left out of the run (drawn by it)
      for (const s of T.segs) for (const sp of s.sprites) if (K0.has(sp.kind) && !(sp._mid && !sp._dup) && !(st.xmax && Math.abs(sp.x) > st.xmax)) { const key = s.i * 2 + (sp.x < 0 ? 0 : 1); if (seen.has(key)) { sp._dup = true; sp._mid = true; } else { seen.add(key); sp._dup = false; if (sp._mid === true && sp._seg == null) sp._mid = false; } }
      KIT.fenceIndex(T, st);
      const K = new Set(st.kinds);
      for (const s of T.segs) for (const sp of s.sprites) if (K.has(sp.kind)) { sp._v = st.kinds.indexOf(sp.kind); if (sp._nx) { sp._nx._pv = true; sp._nx._pp = sp; } }
    },
    fenceIndex(T, st) {
      st._T = T; const N = T.N, K = new Set(st.kinds), every = st.every || 3, gap = st.gap || 14, pts = [[], []];
      for (const s of T.segs) for (const sp of s.sprites) if (K.has(sp.kind) && !sp._mid && !(st.xmax && Math.abs(sp.x) > st.xmax)) { sp._seg = s.i; sp._nx = null; sp._post = true; sp._f = 0; sp._g = 1; pts[sp.x < 0 ? 0 : 1].push(sp); }
      for (const side of pts) {
        side.sort((a, b) => a._seg - b._seg);
        for (let k = 0; k < side.length; k++) {
          const a = side[k], b = side[(k + 1) % side.length]; if (a === b) continue;
          const d = mod(b._seg - a._seg, N); if (d === 0 || d > gap || Math.abs(a.x - b.x) > 0.8) continue;
          // the points between: one on every road piece, a post every few, the rail sagging between posts if it's a rope
          let prev = a, last = 0, span = d <= every ? d : every;
          for (let j = 1; j < d; j++) {
            const i = (a._seg + j) % N, post = j - last >= every && d - j >= 2, m = { kind: a.kind, x: lerp(a.x, b.x, j / d), _mid: true, _seg: i, _post: post, _nx: null };
            m._f = (j - last) / span; m._g = post ? 1 : m._f; if (post) { last = j; span = Math.min(every, d - j); m._f = 0; }
            T.segs[i].sprites.push(m); prev._nx = m; prev = m;
          }
          b._g = 1; prev._nx = b;
        }
      }
    },
  };

  // ---------- the GRAND WINDMILL: the garden's showstopper, a great windmill you drive right through ----------
  // 1300 x 1700 (1 px = 4 world units); a stone archway over the road at its foot, a balcony stage, a clock above the
  // arch, a coral cap with gold trim and a star weathervane. The sails (GSAILS) turn live round HUB.
  const GM = { w: 1800, h: 2000, hub: [900, 760], sail: 820, clock: [900, 1010, 70], vane: 150 };
  function grandMill() {
    return bake(GM.w, GM.h, (g) => {
      const C = 900, AR = 430, AY = 1630;   // the archway: half-width (1 px = 4 world units, so it clears the kerbs) and springline
      const body = () => { g.beginPath(); g.moveTo(60, 2000); g.lineTo(450, 720); g.lineTo(1350, 720); g.lineTo(1740, 2000);
        g.lineTo(C + AR, 2000); g.lineTo(C + AR, AY); g.arc(C, AY, AR, 0, Math.PI, true); g.lineTo(C - AR, 2000); g.closePath(); };
      body(); g.save(); g.clip();
      g.fillStyle = "#fff3e0"; g.fillRect(0, 0, 1800, 2000);
      // stone courses on the lower part, plaster above with timber bands
      g.fillStyle = "#f1dcc0"; g.fillRect(0, 1420, 1800, 580);
      g.strokeStyle = "#d9bb98"; g.lineWidth = 6;
      for (let r = 0; r < 10; r++) { const y = 1430 + r * 60; g.beginPath(); g.moveTo(0, y); g.lineTo(1800, y); g.stroke(); for (let x = (r % 2) * 70; x < 1800; x += 140) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 60); g.stroke(); } }
      g.fillStyle = "#e9b98a"; for (const y of [880, 1130]) g.fillRect(0, y, 1800, 26);
      g.fillStyle = "#f7e9d6"; for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(520 + k * 30, 900); g.lineTo(560 + k * 30, 1120); g.lineTo(540 + k * 30, 1120); g.closePath(); }
      g.restore();
      body(); fs(g, null, 14);
      // the arch's deep soffit, voussoirs and a gold keystone
      g.beginPath(); g.arc(C, AY, AR, Math.PI, 0); g.lineTo(C + AR, 2000); g.lineTo(C + AR - 40, 2000); g.lineTo(C + AR - 40, AY); g.arc(C, AY, AR - 40, 0, Math.PI, true); g.lineTo(C - AR + 40, 2000); g.lineTo(C - AR, 2000); g.closePath(); fs(g, "#d8b48c", 8);
      for (let k = 0; k <= 12; k++) { const a = Math.PI + k * Math.PI / 12; g.beginPath(); g.moveTo(C + Math.cos(a) * AR, AY + Math.sin(a) * AR); g.lineTo(C + Math.cos(a) * (AR + 80), AY + Math.sin(a) * (AR + 80)); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); }
      g.beginPath(); g.arc(C, AY, AR + 80, Math.PI, 0); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
      g.beginPath(); g.moveTo(C - 50, AY - AR - 96); g.lineTo(C + 50, AY - AR - 96); g.lineTo(C + 36, AY - AR + 6); g.lineTo(C - 36, AY - AR + 6); g.closePath(); fs(g, "#f2c14e", 7);
      A.star(g, C, AY - AR - 44, 22, 10); fs(g, CREAM, 4);
      // ivy and roses climbing the stone each side
      for (const [x, d] of [[260, 1], [1540, -1]]) {
        g.beginPath(); g.moveTo(x, 2000); for (let k = 0; k < 9; k++) g.quadraticCurveTo(x + d * (k % 2 ? 50 : -14), 1930 - k * 64, x + d * 16 * k, 1910 - k * 66); g.strokeStyle = "#5fa85a"; g.lineWidth = 9; g.stroke();
        for (let k = 0; k < 11; k++) { const lx = x + d * 14 * k + (k % 2 ? 26 : -22), ly = 1950 - k * 58; ell(g, lx, ly, 24, 14, d * 0.5); fs(g, k % 3 ? "#86c97e" : "#a5dc98", 5); if (k % 3 === 1) blossom(g, lx + 8, ly - 14, 11, k % 2 ? PINK : CORAL); }
      }
      // two lanterns by the arch
      for (const x of [C - AR - 120, C + AR + 120]) { rr(g, x - 10, 1640, 20, 70, 6); fs(g, "#6b4a32", 5); ell(g, x, 1750, 34, 46); g.fillStyle = "rgba(255,236,180,.6)"; g.fill(); ell(g, x, 1750, 26, 36); fs(g, YEL, 6); }
      // the stage: a wooden balcony ring round the tower, rails and flower boxes
      rr(g, 370, 1270, 1060, 40, 12); fs(g, WOOD, 8);
      for (let x = 392; x <= 1410; x += 42) { g.beginPath(); g.moveTo(x, 1270); g.lineTo(x, 1200); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); }
      rr(g, 378, 1186, 1044, 22, 10); fs(g, WOOD, 7);
      for (const x of [430, 800, 1170]) { rr(g, x, 1232, 200, 34, 10); fs(g, "#e8a06a", 6); for (let k = 0; k < 6; k++) blossom(g, x + 20 + k * 32, 1226, 13, [PINK, YEL, CORAL, CREAM][k % 4]); }
      // round windows with shutters and gold rims, one each side of the clock
      for (const [x, y, r] of [[620, 1010, 56], [1180, 1010, 56], [900, 1360, 60]]) {
        circ(g, x, y, r); fs(g, "#a8dcf0", 8); g.beginPath(); g.moveTo(x - r, y); g.lineTo(x + r, y); g.moveTo(x, y - r); g.lineTo(x, y + r); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
        ell(g, x - r * 0.4, y - r * 0.4, r * 0.18, r * 0.3, 0.6); g.fillStyle = "rgba(255,255,255,.75)"; g.fill();
        circ(g, x, y, r + 12); g.strokeStyle = "#f2c14e"; g.lineWidth = 8; g.stroke();
      }
      // the clock's gold surround (the face and hands are drawn live)
      circ(g, GM.clock[0], GM.clock[1], GM.clock[2] + 26); fs(g, "#ffd86a", 8);
      // a name board under the stage
      rr(g, 610, 1440, 580, 80, 28); fs(g, CORAL, 8);
      g.fillStyle = CREAM; g.font = "600 56px Fredoka, Nunito, system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("Windmill Garden", C, 1482);
      // the cap: a coral dome with gold trim and a scalloped hem
      g.beginPath(); g.moveTo(410, 740); g.quadraticCurveTo(420, 420, 900, 380); g.quadraticCurveTo(1380, 420, 1390, 740); g.closePath(); fs(g, CORAL, 12);
      g.beginPath(); g.moveTo(410, 740); for (let k = 0; k < 14; k++) g.arc(444 + k * 70.6, 740, 35, Math.PI, 0, true); g.lineTo(1390, 740); g.closePath(); fs(g, "#ffd86a", 8);
      for (const x of [560, 730, 900, 1070, 1240]) { g.beginPath(); g.moveTo(x, 715); g.quadraticCurveTo(x + (900 - x) * 0.25, 540, 900 + (x - 900) * 0.15, 394); g.strokeStyle = "#d96c5e"; g.lineWidth = 7; g.stroke(); }
      ell(g, 690, 520, 80, 26, -0.5); g.fillStyle = "rgba(255,255,255,.35)"; g.fill();
      // the weathervane: a gold ball, a spire and a gold star (its pennant flaps live, see special)
      circ(g, 900, 368, 32); fs(g, "#f2c14e", 8);
      g.beginPath(); g.moveTo(900, 338); g.lineTo(900, 120); g.strokeStyle = O; g.lineWidth = 11; g.stroke();
      A.star(g, 900, GM.vane, 50, 21); fs(g, "#ffd86a", 8);
      // the hub's housing on the front of the cap
      circ(g, GM.hub[0], GM.hub[1], 92); fs(g, "#c98a52", 9);
    }, 1);
  }
  function grandSails() {   // four lattice sails, cream canvas, a gold hub with a spiral
    const R = GM.sail, S2 = R * 2 + 40;
    return bake(S2, S2, (g) => {
      g.translate(S2 / 2, S2 / 2);
      for (let i = 0; i < 4; i++) {
        g.save(); g.rotate(i * Math.PI / 2 + 0.06);
        rr(g, -14, -R, 28, R, 8); fs(g, "#b9814f", 7);
        g.beginPath(); g.moveTo(14, -R + 18); g.lineTo(190, -R + 40); g.lineTo(150, -150); g.lineTo(14, -140); g.closePath(); fs(g, "#fffaf0", 8);
        g.strokeStyle = SOFT; g.lineWidth = 5;
        for (let y = -R + 76; y < -160; y += 66) { g.beginPath(); g.moveTo(14, y); g.lineTo(190 - (y + R) * 0.06, y + 4); g.stroke(); }
        g.beginPath(); g.moveTo(100, -R + 30); g.lineTo(84, -146); g.stroke();
        g.beginPath(); g.moveTo(190, -R + 40); g.lineTo(150, -150); g.strokeStyle = CORAL; g.lineWidth = 10; g.stroke();
        g.restore();
      }
      circ(g, 0, 0, 84); fs(g, "#f2c14e", 9);
      g.beginPath(); for (let a = 0; a < 17; a += 0.25) { const r = 4 + a * 4; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.strokeStyle = "#c98a2e"; g.lineWidth = 6; g.stroke();
      ell(g, -22, -24, 14, 8, -0.7); g.fillStyle = "rgba(255,255,255,.6)"; g.fill();
    }, 1);
  }
  // ---------- the village clock tower: a tall cream tower, a gold clock (live), an open belfry with a swinging bell ----------
  const CT = { w: 520, h: 1500, clock: [260, 520, 96], bell: [260, 318] };
  function clockTower() {
    return bake(CT.w, CT.h, (g) => {
      ell(g, 260, 1490, 230, 12); g.fillStyle = "rgba(90,60,40,.14)"; g.fill();
      rr(g, 120, 640, 280, 850, 10); fs(g, WALL, 9);
      g.fillStyle = "#f1dcc0"; g.fillRect(126, 1300, 268, 184); g.strokeStyle = "#d9bb98"; g.lineWidth = 4;
      for (let r = 0; r < 4; r++) { const y = 1306 + r * 46; g.beginPath(); g.moveTo(126, y); g.lineTo(394, y); g.stroke(); }
      rr(g, 120, 640, 280, 850, 10); fs(g, null, 9);
      // a door and two tall windows
      g.beginPath(); g.moveTo(214, 1490); g.lineTo(214, 1390); g.arc(260, 1390, 46, Math.PI, 0); g.lineTo(306, 1490); g.closePath(); fs(g, TEAL, 7);
      circ(g, 290, 1440, 6); g.fillStyle = O; g.fill();
      for (const y of [820, 1060]) { g.beginPath(); g.moveTo(226, y + 120); g.lineTo(226, y + 30); g.arc(260, y + 30, 34, Math.PI, 0); g.lineTo(294, y + 120); g.closePath(); fs(g, "#a8dcf0", 6); rr(g, 214, y + 118, 92, 16, 5); fs(g, WOOD, 5); }
      for (const y of [760, 1000, 1240]) { g.fillStyle = "#e9b98a"; g.fillRect(124, y, 272, 14); }
      // the clock stage: wider, with gold corners
      rr(g, 100, 400, 320, 250, 14); fs(g, "#ffe8c8", 9);
      for (const x of [100, 396]) { rr(g, x, 400, 24, 250, 8); fs(g, "#f2c14e", 6); }
      // the belfry: four posts, the bell hangs live (see special)
      rr(g, 110, 380, 300, 28, 8); fs(g, WOOD, 6);
      for (const x of [130, 370]) { rr(g, x, 230, 20, 160, 6); fs(g, WALL, 6); }
      rr(g, 110, 214, 300, 26, 8); fs(g, WOOD, 6);
      // the pointed roof, coral with gold ridges, and a gold ball and spire
      g.beginPath(); g.moveTo(84, 222); g.lineTo(260, 40); g.lineTo(436, 222); g.closePath(); fs(g, CORAL, 9);
      g.beginPath(); g.moveTo(84, 222); for (let k = 0; k < 8; k++) g.arc(106 + k * 44, 222, 22, Math.PI, 0, true); g.lineTo(436, 222); g.closePath(); fs(g, "#ffd86a", 6);
      g.beginPath(); g.moveTo(260, 44); g.lineTo(260, 210); g.strokeStyle = "#d96c5e"; g.lineWidth = 6; g.stroke();
      circ(g, 260, 34, 18); fs(g, "#f2c14e", 6);
      // flower boxes under the windows
      for (const y of [940, 1180]) for (let k = 0; k < 3; k++) blossom(g, 232 + k * 28, y - 4, 9, [PINK, YEL, CORAL][k]);
    }, 1);
  }
  // ---------- tiered topiary (prop audit): three clipped, rounded cones of hedge stacked up, each with a darker lower
  // edge and leaf ticks, in a terracotta pot (the props.js fern-pot pot: rim band, darker side), a little bow on top ----------
  function topiary(v) {
    const leaf = ["#6fbf6a", "#7cc874"][v], dk = A.shade(leaf, -0.2), lt = A.shade(leaf, 0.24), bow = [CORAL, PINK][v];
    return bake(220, 420, (g) => {
      ell(g, 110, 412, 80, 8); g.fillStyle = "rgba(90,60,40,.14)"; g.fill();
      // the pot: body, darker right side, a rim band with its own shade
      const pot = () => { g.beginPath(); g.moveTo(60, 346); g.lineTo(72, 411); g.lineTo(148, 411); g.lineTo(160, 346); g.closePath(); };
      pot(); g.fillStyle = "#d9825a"; g.fill(); g.save(); pot(); g.clip(); g.fillStyle = "#bb6a48"; g.fillRect(126, 340, 40, 80); g.restore();
      g.beginPath(); g.moveTo(72, 356); g.lineTo(80, 404); g.strokeStyle = "#eaa27e"; g.lineWidth = 4; g.stroke();
      pot(); fs(g, null, 6);
      rr(g, 50, 326, 120, 24, 8); fs(g, "#e8946a", 6); g.fillStyle = "#c97452"; g.fillRect(130, 330, 34, 17); rr(g, 50, 326, 120, 24, 8); fs(g, null, 6);
      g.beginPath(); g.moveTo(60, 334); g.lineTo(112, 334); g.strokeStyle = "#f6b896"; g.lineWidth = 3.5; g.stroke();
      // a little trunk between the tiers
      rr(g, 102, 80, 16, 252, 5); fs(g, "#a8763f", 4.5);
      // three tiers, bottom first: [centre y of the base, half width, height]
      for (const [by, hw, ht] of [[318, 76, 118], [222, 58, 96], [140, 40, 82]]) {
        const tier = () => { g.beginPath(); g.moveTo(110 - hw, by - 12); g.quadraticCurveTo(110 - hw * 0.9, by - ht * 0.75, 110, by - ht); g.quadraticCurveTo(110 + hw * 0.9, by - ht * 0.75, 110 + hw, by - 12); g.quadraticCurveTo(110 + hw * 1.02, by + 6, 110, by + 8); g.quadraticCurveTo(110 - hw * 1.02, by + 6, 110 - hw, by - 12); g.closePath(); };
        tier(); g.fillStyle = leaf; g.fill();
        g.save(); tier(); g.clip();
        g.beginPath(); g.ellipse(110, by + 8, hw * 1.15, ht * 0.26, 0, 0, Math.PI * 2); g.fillStyle = dk; g.fill();
        g.beginPath(); g.ellipse(110 - hw * 0.42, by - ht * 0.6, hw * 0.3, ht * 0.32, 0.35, 0, Math.PI * 2); g.fillStyle = lt; g.fill();
        g.strokeStyle = dk; g.lineWidth = 3;
        for (const [fx, fy] of [[0.35, 0.45], [-0.15, 0.3], [0.1, 0.62], [-0.5, 0.18], [0.55, 0.2], [-0.3, 0.6]]) { const cx = 110 + fx * hw, cy = by - fy * ht, q = 7; g.beginPath(); g.moveTo(cx - q, cy - q * 0.6); g.lineTo(cx, cy); g.lineTo(cx + q, cy - q * 0.6); g.stroke(); }
        g.restore(); tier(); fs(g, null, 6.5);
      }
      // a bow on the tip: two loops, a knot, two tails
      const bx = 110, byy = 62;
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(bx, byy); g.quadraticCurveTo(bx + s * 30, byy - 26, bx + s * 26, byy + 2); g.quadraticCurveTo(bx + s * 16, byy + 8, bx, byy); g.closePath(); fs(g, bow, 4.5); g.beginPath(); g.moveTo(bx + s * 6, byy - 2); g.quadraticCurveTo(bx + s * 16, byy - 10, bx + s * 20, byy - 2); g.strokeStyle = A.shade(bow, -0.22); g.lineWidth = 3; g.stroke(); }
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(bx - 3 * s, byy + 2); g.lineTo(bx + s * 14, byy + 26); g.lineTo(bx + s * 6, byy + 24); g.lineTo(bx + s * 2, byy + 30); g.lineTo(bx + 4 * s, byy + 4); g.closePath(); fs(g, A.shade(bow, -0.12), 4); }
      rr(g, bx - 7, byy - 7, 14, 14, 5); fs(g, A.shade(bow, -0.1), 4.5);
    });
  }

  // ---------- the palm house: a grand glasshouse with a gold-ribbed dome, palms inside, its panes glinting (live) ----------
  const PH = { w: 1500, h: 1000, glints: [[750, 330], [520, 620], [1010, 560], [300, 760], [1220, 740], [760, 640]] };
  function palmHouse() {
    return bake(PH.w, PH.h, (g) => {
      ell(g, 750, 985, 720, 14); g.fillStyle = "rgba(90,60,40,.14)"; g.fill();
      const GLASS = "#bfe8f2", RIB = "#f2c14e";
      const panes = (path, x0, x1, y0, y1, step) => {
        path(); g.save(); g.clip(); g.fillStyle = GLASS; g.fillRect(x0, y0, x1 - x0, y1 - y0);
        // the palms and ferns inside, seen through the glass
        for (let k = 0; k < 9; k++) { const x = x0 + (x1 - x0) * (k + 0.5) / 9, y = y1 - 60 - (k % 3) * 70; ell(g, x, y, 70, 40); g.fillStyle = k % 2 ? "#8fd0a0" : "#a6dcae"; g.fill(); }
        g.strokeStyle = "rgba(255,255,255,.8)"; g.lineWidth = 10; for (let x = x0 - 200; x < x1; x += 140) { g.beginPath(); g.moveTo(x, y1); g.lineTo(x + 160, y0); g.stroke(); }
        g.strokeStyle = O; g.lineWidth = 4; for (let x = x0 + step; x < x1; x += step) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke(); }
        for (let y = y0 + step; y < y1; y += step) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); }
        g.restore(); path(); fs(g, null, 9);
      };
      // the wings
      for (const [x0, x1] of [[60, 560], [940, 1440]]) {
        const p = () => { g.beginPath(); g.moveTo(x0, 980); g.lineTo(x0, 720); g.quadraticCurveTo((x0 + x1) / 2, 560, x1, 720); g.lineTo(x1, 980); g.closePath(); };
        panes(p, x0, x1, 560, 980, 70);
        rr(g, x0 - 10, 950, x1 - x0 + 20, 34, 8); fs(g, CREAM, 6);
      }
      // the great dome on its drum
      const drum = () => { g.beginPath(); g.rect(470, 560, 560, 420); };
      panes(drum, 470, 1030, 560, 980, 80);
      const dome = () => { g.beginPath(); g.moveTo(450, 580); g.bezierCurveTo(450, 200, 1050, 200, 1050, 580); g.closePath(); };
      panes(dome, 450, 1050, 250, 580, 75);
      for (const x of [560, 655, 750, 845, 940]) { g.beginPath(); g.moveTo(x, 580); g.quadraticCurveTo(x + (750 - x) * 0.4, 300, 750, 262); g.strokeStyle = RIB; g.lineWidth = 9; g.stroke(); }
      rr(g, 430, 560, 640, 34, 10); fs(g, RIB, 7);
      g.beginPath(); g.moveTo(430, 594); for (let k = 0; k < 10; k++) g.arc(462 + k * 64, 594, 32, 0, Math.PI); g.lineTo(1070, 594); fs(g, "#ffd86a", 6);
      // a cupola, a gold ball and a flagpole (the pennant flaps live)
      rr(g, 700, 196, 100, 70, 12); fs(g, GLASS, 7);
      g.beginPath(); g.moveTo(690, 200); g.quadraticCurveTo(750, 120, 810, 200); g.closePath(); fs(g, RIB, 7);
      circ(g, 750, 130, 18); fs(g, "#ffd86a", 6);
      // the doors, flower urns
      g.beginPath(); g.moveTo(690, 980); g.lineTo(690, 850); g.arc(750, 850, 60, Math.PI, 0); g.lineTo(810, 980); g.closePath(); fs(g, TEAL, 8);
      g.beginPath(); g.moveTo(750, 790); g.lineTo(750, 980); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      for (const x of [600, 900]) { g.beginPath(); g.moveTo(x - 36, 900); g.lineTo(x - 22, 980); g.lineTo(x + 22, 980); g.lineTo(x + 36, 900); g.closePath(); fs(g, CREAM, 6); circ(g, x, 880, 40); fs(g, "#7cc874", 6); for (let k = 0; k < 4; k++) blossom(g, x - 24 + k * 16, 868 + (k % 2) * 12, 9, [PINK, YEL, CORAL, CREAM][k]); }
    }, 1);
  }

  // ---------- Mr. Picky pass (picky-g, 2026-12-25): the garden brought up to the bar ----------
  // Garden-only art (every key starts with g, drawn by special() from the lazy GH cache, so the shared base set is
  // untouched): scalloped colour-blocked trees with barked trunks, clipped hedges with roses, a stone garden wall (no
  // more picket stripes), raised flower beds, THE ROSE PERGOLA you drive under (paper lanterns swaying), THE FLOWER
  // CLOCK on the hill (its hands run live), the old water mill by the stream (its wheel turns) and the stone bridge.
  const shd = (h, k) => A.shade(h, k);
  function scallop(g, x, y, r, n, ph) {   // a ring of little bumps, so a crown reads as a clump of leaves
    n = Math.max(6, n | 0); const rb = r * Math.sin(Math.PI / n) * 1.3, rc = r - rb * 0.6;
    g.beginPath();
    for (let k = 0; k < n; k++) { const a = (ph || 0) + k / n * Math.PI * 2; g.arc(x + Math.cos(a) * rc, y + Math.sin(a) * rc, rb, a - Math.PI / 2 - 0.25, a + Math.PI / 2 + 0.25); }
    g.closePath();
  }
  function crown(g, blobs, mid, lw) {   // clumps, back to front: an outline pass, then dark under / mid / light top, flicks
    const pal = [shd(mid, -0.2), mid, shd(mid, 0.24), shd(mid, 0.45)], bump = (r) => Math.max(7, Math.round(r / 10));
    const list = blobs.slice().sort((a, b) => a[1] - b[1]);
    for (const [x, y, r] of list) { scallop(g, x, y, r, bump(r), x * 0.013); g.strokeStyle = O; g.lineWidth = lw; g.stroke(); }
    for (const [x, y, r] of list) {
      scallop(g, x, y, r, bump(r), x * 0.013); g.fillStyle = pal[0]; g.fill();
      scallop(g, x - r * 0.05, y - r * 0.13, r * 0.84, bump(r * 0.84), x * 0.017 + 0.6); g.fillStyle = pal[1]; g.fill();
      scallop(g, x - r * 0.16, y - r * 0.36, r * 0.52, bump(r * 0.52), x * 0.021 + 1.3); g.fillStyle = pal[2]; g.fill();
      if (r > 24) { g.strokeStyle = pal[0]; g.lineWidth = Math.max(1.2, r * 0.035); for (const [dx, dy] of [[0.32, 0.18], [-0.38, 0.3], [0.05, 0.46], [0.5, -0.12]]) { const cx = x + dx * r, cy = y + dy * r, q = r * 0.13; g.beginPath(); g.arc(cx, cy - q * 0.5, q, 0.25 * Math.PI, 0.75 * Math.PI); g.stroke(); } }
      for (const [dx, dy, q] of [[-0.3, -0.52, 0.1], [-0.05, -0.6, 0.07], [-0.48, -0.32, 0.06]]) { circ(g, x + dx * r, y + dy * r, r * q); g.fillStyle = pal[3]; g.fill(); }
    }
  }
  function barked(g, path, x0, x1, y0, y1, base, lw) {   // fill a trunk path with bark: shaded side, lit edge, wavy grooves, a knot
    path(); g.save(); g.clip(); g.fillStyle = base; g.fillRect(x0 - 40, y0, x1 - x0 + 80, y1 - y0);
    const w = x1 - x0; g.fillStyle = "rgba(70,36,16,.22)"; g.fillRect(x0 + w * 0.62, y0, w, y1 - y0); g.fillStyle = "rgba(255,226,180,.2)"; g.fillRect(x0 - 40, y0, w * 0.2 + 40, y1 - y0);
    for (let k = 0; k < 4; k++) { const x = x0 + (k + 0.5) * w / 4, ph = k * 1.7; g.beginPath(); for (let y = y0 + 6 + k * 9; y < y1 - 4; y += 10) g.lineTo(x + Math.sin(y / 22 + ph) * w * 0.05, y); g.strokeStyle = "rgba(90,50,26,.5)"; g.lineWidth = Math.max(2, w * 0.05); g.stroke(); }
    ell(g, x0 + w * 0.4, y0 + (y1 - y0) * 0.55, w * 0.1, w * 0.07); g.strokeStyle = "rgba(90,50,26,.6)"; g.lineWidth = 2.5; g.stroke();
    g.restore(); path(); fs(g, null, lw);
  }
  // the garden trees (v 0 apple, 1 blossom, 2 round oak with little flowers, 3 a tall column cypress)
  function gTree(v) {
    const mid = ["#7cc46a", "#ffb3c7", "#97d36a", "#5fb46c"][v];
    return bake(300, 400, (g) => {
      ell(g, 150, 388, 96, 11); g.fillStyle = "rgba(90,60,40,.13)"; g.fill();
      const tw = v === 3 ? 22 : 30, trunk = () => { g.beginPath(); g.moveTo(150 - tw - 14, 390); g.quadraticCurveTo(150 - tw, 372, 150 - tw * 0.7, 300); g.lineTo(150 - tw * 0.55, 200); g.lineTo(150 + tw * 0.55, 200); g.lineTo(150 + tw * 0.7, 300); g.quadraticCurveTo(150 + tw, 372, 150 + tw + 14, 390); g.closePath(); };
      barked(g, trunk, 150 - tw - 14, 150 + tw + 14, 196, 392, "#b87a48", 6);
      const B = v === 3 ? [[150, 300, 62], [150, 236, 64], [150, 172, 58], [150, 114, 50], [150, 66, 36]] : [[150, 126, 80], [90, 168, 60], [210, 168, 60], [150, 196, 64], [108, 104, 50], [196, 108, 50]];
      crown(g, B, mid, 6);
      seed = 41 + v * 13;
      if (v === 0) for (let k = 0; k < 11; k++) { const a = rnd() * 6.28, r = 20 + rnd() * 70, x = 150 + Math.cos(a) * r, y = 150 + Math.sin(a) * r * 0.62; circ(g, x, y, 9); fs(g, "#ef5b4c", 3.5); ell(g, x - 3, y - 3, 3, 2); g.fillStyle = "rgba(255,255,255,.8)"; g.fill(); g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 3, y - 15); g.strokeStyle = O; g.lineWidth = 2.5; g.stroke(); }
      if (v === 1) for (let k = 0; k < 14; k++) { const a = rnd() * 6.28, r = 18 + rnd() * 76, x = 150 + Math.cos(a) * r, y = 148 + Math.sin(a) * r * 0.62; blossom(g, x, y, 6, k % 2 ? CREAM : "#ff8fb0"); }
      if (v === 2) for (let k = 0; k < 9; k++) { const a = rnd() * 6.28, r = 20 + rnd() * 66, x = 150 + Math.cos(a) * r, y = 150 + Math.sin(a) * r * 0.62; blossom(g, x, y, 5, [CREAM, YEL, PINK][k % 3]); }
      if (v === 3) for (let k = 0; k < 6; k++) { circ(g, 132 + (k % 2) * 36, 90 + k * 38, 5); fs(g, "#f2c14e", 2.5); }
    }, 1.6);
  }
  function gBush() {
    return bake(280, 160, (g) => {
      ell(g, 140, 150, 124, 9); g.fillStyle = "rgba(90,60,40,.13)"; g.fill();
      crown(g, [[70, 104, 46], [140, 88, 58], [212, 104, 46]], "#86c97e", 5);
      seed = 9; for (let k = 0; k < 8; k++) blossom(g, 40 + rnd() * 200, 60 + rnd() * 60, 7, [PINK, YEL, CORAL, CREAM][k % 4]);
    });
  }
  function gHedge(v) {   // a clipped hedge: a scalloped top, a leafy front face in two greens, climbing roses
    const mid = ["#73bd6c", "#81c574"][v], fl = [[PINK, CORAL], [YEL, CREAM]][v];
    return bake(300, 150, (g) => {
      ell(g, 150, 142, 146, 8); g.fillStyle = "rgba(90,60,40,.13)"; g.fill();
      rr(g, 8, 52, 284, 90, 12); fs(g, shd(mid, -0.12), 6);
      g.save(); rr(g, 8, 52, 284, 90, 12); g.clip();
      for (let r = 0; r < 4; r++) for (let x = 8 + (r % 2) * 18; x < 300; x += 36) { g.beginPath(); g.arc(x, 70 + r * 22, 16, 0.15 * Math.PI, 0.85 * Math.PI); g.strokeStyle = shd(mid, -0.3); g.lineWidth = 3; g.stroke(); }
      g.fillStyle = "rgba(255,255,255,.1)"; g.fillRect(8, 52, 284, 18); g.restore();
      crown(g, [[42, 54, 27], [96, 48, 30], [150, 52, 28], [204, 48, 30], [258, 54, 27]], mid, 5);
      seed = 3 + v; for (let k = 0; k < 10; k++) blossom(g, 22 + k * 27 + rnd() * 8, 70 + rnd() * 56, 7, fl[k % 2]);
    });
  }
  function gWall() {   // a low stone garden wall: colour-blocked stones, a capstone, ivy and a pot of geraniums
    return bake(300, 150, (g) => {
      ell(g, 150, 142, 146, 8); g.fillStyle = "rgba(90,60,40,.13)"; g.fill();
      rr(g, 8, 60, 284, 82, 6); fs(g, "#e9dcc6", 6);
      g.save(); rr(g, 8, 60, 284, 82, 6); g.clip(); seed = 17;
      for (let r = 0; r < 3; r++) { let x = 8 - (r % 2) * 22; while (x < 292) { const w = 40 + rnd() * 26; rr(g, x + 2, 64 + r * 26, w - 4, 22, 6); g.fillStyle = ["#efe3cf", "#e2d2b8", "#f5ead8", "#dccab0"][Math.floor(rnd() * 4)]; g.fill(); g.strokeStyle = "rgba(122,78,50,.5)"; g.lineWidth = 2.5; g.stroke(); g.beginPath(); g.moveTo(x + 8, 67 + r * 26); g.lineTo(x + w - 10, 67 + r * 26); g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = 2.5; g.stroke(); x += w; } }
      g.restore();
      rr(g, 7, 46, 286, 20, 8); fs(g, "#f7eedf", 5);
      g.beginPath(); g.moveTo(40, 50); g.bezierCurveTo(60, 90, 30, 110, 54, 140); g.moveTo(230, 52); g.bezierCurveTo(250, 80, 220, 104, 246, 128); g.strokeStyle = "#5fa85a"; g.lineWidth = 5; g.stroke();
      for (const [x, y] of [[44, 70], [58, 96], [40, 118], [236, 66], [244, 92], [232, 112], [70, 54], [214, 56]]) { ell(g, x, y, 11, 7, 0.5); fs(g, "#86c97e", 3); }
      g.beginPath(); g.moveTo(128, 46); g.lineTo(134, 18); g.lineTo(166, 18); g.lineTo(172, 46); g.closePath(); fs(g, "#e8885a", 4.5);
      crown(g, [[150, 24, 15]], "#86c97e", 4); for (let k = 0; k < 4; k++) blossom(g, 138 + k * 8, 20 + (k % 2) * 6, 4.5, k % 2 ? CORAL : "#ff6f7f");
    });
  }
  function gBed(v) {   // a raised oval flower bed: a stone kerb, colour-blocked bands of tulips and pansies, a ball topiary
    const bands = [["#ff7f9c", "#ffd45e", "#c7a6f0"], ["#f08a7a", CREAM, "#9cc7ea"]][v];
    return bake(440, 190, (g) => {
      ell(g, 220, 160, 214, 26); fs(g, "#e2d2b8", 6);
      ell(g, 220, 150, 200, 34); fs(g, "#a8774e", 4);
      for (let b = 0; b < 3; b++) { ell(g, 220, 148 - b * 8, 188 - b * 58, 30 - b * 6); g.fillStyle = shd(bands[b], -0.15); g.fill();
        const rx = 188 - b * 58, n = Math.round(rx / 9);
        for (let k = 0; k < n; k++) { const a = Math.PI + k / n * Math.PI, x = 220 + Math.cos(a) * (rx - 10), y = 148 - b * 8 + Math.sin(a) * (24 - b * 6) - 4;
          g.beginPath(); g.moveTo(x, y + 8); g.lineTo(x, y - 6); g.strokeStyle = "#5fa85a"; g.lineWidth = 3; g.stroke();
          g.beginPath(); g.moveTo(x - 7, y - 6); g.quadraticCurveTo(x - 7, y - 20, x, y - 18); g.quadraticCurveTo(x + 7, y - 20, x + 7, y - 6); g.closePath(); fs(g, bands[b], 2.5); } }
      crown(g, [[220, 96, 30]], "#6fbf6a", 5); circ(g, 220, 60, 9); fs(g, "#f2c14e", 4);
    });
  }
  // THE ROSE PERGOLA: a run of rose arches over the road (stone-footed posts, a scalloped climbing-rose arch, a gold
  // finial); paper lanterns hang under each and sway live. 1600 x 1100, 1 px = 4 units.
  const GA = { w: 1600, h: 1100, lamps: [[-300, 470], [0, 360], [300, 470]] };
  function gArch() {
    return bake(GA.w, GA.h, (g) => {
      const C = 800, CY = 660, R = 470;
      for (const s of [-1, 1]) {   // the posts: a white-painted trellis post on a stone plinth, roses climbing up
        const x = C + s * 500;
        rr(g, x - 70, 980, 140, 120, 10); fs(g, "#e9dcc6", 7);
        g.save(); rr(g, x - 70, 980, 140, 120, 10); g.clip(); for (let r = 0; r < 3; r++) for (let k = -1; k < 3; k++) { rr(g, x - 70 + k * 56 + (r % 2) * 28, 984 + r * 40, 52, 36, 6); g.fillStyle = ["#efe3cf", "#e2d2b8", "#f5ead8"][(k + r + 3) % 3]; g.fill(); g.strokeStyle = "rgba(122,78,50,.45)"; g.lineWidth = 3; g.stroke(); } g.restore();
        rr(g, x - 44, CY - 40, 88, 1030 - CY, 10); fs(g, CREAM, 7);
        g.save(); rr(g, x - 44, CY - 40, 88, 1030 - CY, 10); g.clip(); g.strokeStyle = "#e6d6c0"; g.lineWidth = 6;
        for (let y = CY - 80; y < 1040; y += 44) { g.beginPath(); g.moveTo(x - 50, y); g.lineTo(x + 50, y + 44); g.moveTo(x + 50, y); g.lineTo(x - 50, y + 44); g.stroke(); } g.restore();
        g.beginPath(); g.moveTo(x - s * 30, 1000); for (let k = 0; k < 8; k++) g.quadraticCurveTo(x + (k % 2 ? 46 : -46), 960 - k * 44, x + (k % 2 ? -20 : 20), 940 - k * 46); g.strokeStyle = "#4f9a4c"; g.lineWidth = 9; g.stroke();
        for (let k = 0; k < 7; k++) { const lx = x + (k % 2 ? 34 : -34), ly = 960 - k * 48; crown(g, [[lx, ly, 24]], "#7cc46a", 4); blossom(g, lx + 4, ly - 6, 11, k % 3 ? "#ff7f9c" : CORAL); }
        rr(g, x - 60, CY - 64, 120, 34, 10); fs(g, "#f2c14e", 6);
      }
      // the arch itself: a thick band of climbing roses
      const B = []; for (let k = 0; k <= 16; k++) { const a = Math.PI + k / 16 * Math.PI; B.push([C + Math.cos(a) * R, CY + Math.sin(a) * R * 0.92, k % 2 ? 66 : 76]); }
      g.beginPath(); g.arc(C, CY, R, Math.PI, 0); g.strokeStyle = O; g.lineWidth = 46; g.stroke(); g.strokeStyle = "#c99560"; g.lineWidth = 34; g.stroke();
      crown(g, B, "#73bd6c", 7);
      seed = 23; for (let k = 0; k < 30; k++) { const a = Math.PI + rnd() * Math.PI, r = R + (rnd() - 0.5) * 90; blossom(g, C + Math.cos(a) * r, CY + Math.sin(a) * r * 0.92, 13 + rnd() * 5, ["#ff7f9c", CORAL, CREAM, "#ffd45e", PINK][k % 5]); }
      // the finial: a gold ball and star over the top
      circ(g, C, CY - R * 0.92 - 70, 26); fs(g, "#f2c14e", 7); A.star(g, C, CY - R * 0.92 - 122, 30, 13); fs(g, "#ffd86a", 6);
      for (const [lx, ly] of GA.lamps) { g.beginPath(); g.moveTo(C + lx, CY - Math.sqrt(R * R - lx * lx) * 0.92 + 40); g.lineTo(C + lx, ly); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); }
    }, 0.9);
  }
  function gLamp(col) {   // a round paper lantern (the house lantern), hung from its top
    return bake(80, 110, (g) => {
      ell(g, 40, 60, 34, 42); g.fillStyle = "rgba(255,236,180,.55)"; g.fill();
      ell(g, 40, 60, 28, 34); fs(g, col, 4);
      g.beginPath(); g.moveTo(40, 26); g.quadraticCurveTo(24, 60, 40, 94); g.moveTo(40, 26); g.quadraticCurveTo(56, 60, 40, 94); g.strokeStyle = SOFT; g.lineWidth = 2.5; g.stroke();
      rr(g, 28, 16, 24, 12, 3); fs(g, "#f2c14e", 3.5); rr(g, 28, 90, 24, 10, 3); fs(g, "#f2c14e", 3.5);
      ell(g, 32, 46, 5, 9, 0.2); g.fillStyle = "rgba(255,255,255,.7)"; g.fill();
    });
  }
  // THE FLOWER CLOCK: a great clock planted in flowers on the hillside, colour-blocked wedges, gold numerals,
  // a clipped hedge rim and a name board; the hands are drawn live. 1400 x 760, 1 px = 4 units.
  // (r3-d2: Jaime: "a floaty clock that seems a little ungrounded". It now sits planted in a grassy bank that rises
  // from the meadow, wider than the dial, so it reads as a clock laid on a hillside, not a disc in the air.)
  const FC = { w: 1400, h: 760, c: [700, 380], rx: 560, ry: 250 };
  function flowerClock() {
    return bake(FC.w, FC.h, (g) => {
      const [cx, cy] = FC.c, rx = FC.rx, ry = FC.ry;
      // the bank: a soft green rise, its foot the meadow's own green, tufts and a few flowers on it
      g.beginPath(); g.moveTo(0, FC.h); g.bezierCurveTo(60, FC.h - 120, 140, cy - ry * 0.55, 380, cy - ry * 0.95); g.quadraticCurveTo(cx, cy - ry * 1.25, 1020, cy - ry * 0.95);
      g.bezierCurveTo(1260, cy - ry * 0.55, 1340, FC.h - 120, FC.w, FC.h); g.closePath();
      const bg = g.createLinearGradient(0, cy - ry, 0, FC.h); bg.addColorStop(0, "#8fd36a"); bg.addColorStop(1, GRASS[0]); g.fillStyle = bg; g.fill();
      g.save(); g.clip(); g.fillStyle = "rgba(255,255,255,.18)"; g.beginPath(); g.ellipse(cx - 260, cy - ry * 0.7, 360, 90, -0.12, 0, Math.PI * 2); g.fill(); g.restore();
      g.beginPath(); g.moveTo(0, FC.h); g.bezierCurveTo(60, FC.h - 120, 140, cy - ry * 0.55, 380, cy - ry * 0.95); g.quadraticCurveTo(cx, cy - ry * 1.25, 1020, cy - ry * 0.95); g.bezierCurveTo(1260, cy - ry * 0.55, 1340, FC.h - 120, FC.w, FC.h);
      g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      seed = 9; for (let k = 0; k < 26; k++) { const x = 80 + rnd() * 1240, y = cy - ry * 0.5 + rnd() * (FC.h - cy + ry * 0.4); if (Math.abs(x - cx) < rx * 0.9 && y < cy + ry + 80) continue;
        g.beginPath(); g.moveTo(x - 10, y); g.lineTo(x - 4, y - 16); g.lineTo(x, y - 4); g.lineTo(x + 5, y - 18); g.lineTo(x + 10, y); g.strokeStyle = "#6fb655"; g.lineWidth = 4; g.stroke();
        if (k % 3 === 0) blossom(g, x + 14, y - 10, 7, [PINK, YEL, CREAM][k % 3 === 0 ? (k / 3) % 3 : 0]); }
      ell(g, cx, cy + 40, rx + 60, ry + 40); g.fillStyle = "rgba(90,60,40,.12)"; g.fill();
      ell(g, cx, cy + 16, rx + 30, ry + 24); fs(g, "#a8774e", 8);
      const cols = ["#ff7f9c", "#ffd45e", "#f08a7a", CREAM, "#c7a6f0", "#9cc7ea"];
      for (let k = 0; k < 12; k++) { const a0 = k / 12 * Math.PI * 2 - Math.PI / 2 - Math.PI / 12, a1 = a0 + Math.PI / 6;
        g.beginPath(); g.moveTo(cx, cy); g.ellipse(cx, cy, rx, ry, 0, a0, a1); g.closePath(); g.fillStyle = cols[k % 6]; g.fill(); }
      g.save(); ell(g, cx, cy, rx, ry); g.clip(); seed = 5;   // little flower heads all over the wedges, a lighter top on each
      for (let k = 0; k < 420; k++) { const a = rnd() * 6.28, q = Math.sqrt(rnd()), x = cx + Math.cos(a) * rx * q, y = cy + Math.sin(a) * ry * q; circ(g, x, y, 6); g.fillStyle = "rgba(255,255,255,.35)"; g.fill(); circ(g, x + 2, y + 3, 3); g.fillStyle = "rgba(122,78,50,.18)"; g.fill(); }
      g.restore();
      for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2 - Math.PI / 2 - Math.PI / 12; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry); g.strokeStyle = "rgba(122,78,50,.45)"; g.lineWidth = 4; g.stroke(); }
      ell(g, cx, cy, rx * 0.4, ry * 0.4); fs(g, "#9cd476", 6);
      g.save(); ell(g, cx, cy, rx * 0.4, ry * 0.4); g.clip(); for (let k = 0; k < 40; k++) { const a = rnd() * 6.28, q = Math.sqrt(rnd()); g.beginPath(); g.arc(cx + Math.cos(a) * rx * 0.38 * q, cy + Math.sin(a) * ry * 0.38 * q, 9, 0.2 * Math.PI, 0.8 * Math.PI); g.strokeStyle = "#7cbf66"; g.lineWidth = 3; g.stroke(); } g.restore();
      for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2 - Math.PI / 2, x = cx + Math.cos(a) * rx * 0.82, y = cy + Math.sin(a) * ry * 0.82; ell(g, x, y, k % 3 ? 14 : 24, k % 3 ? 8 : 13); fs(g, "#f2c14e", 4); }
      // the hedge rim
      const B = []; for (let k = 0; k < 34; k++) { const a = k / 34 * Math.PI * 2; B.push([cx + Math.cos(a) * (rx + 4), cy + Math.sin(a) * (ry + 2), 26]); }
      crown(g, B, "#6fbf6a", 5);
      rr(g, cx - 210, cy + ry + 6, 420, 64, 22); fs(g, CORAL, 6);
      g.fillStyle = CREAM; g.font = "600 44px Fredoka, Nunito, system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("Flower Clock", cx, cy + ry + 39);
    }, 0.8);
  }
  // THE OLD WATER MILL by the stream: stone walls in colour-blocked courses, a scalloped tile roof, a dovecote, and its
  // great wheel (GWHEEL, turning live, the water splashing off it). 1000 x 900, 1 px = 4 units.
  const WM = { w: 1000, h: 900, hub: [250, 615], r: 230 };
  function waterMill() {
    return bake(WM.w, WM.h, (g) => {
      ell(g, 560, 890, 430, 12); g.fillStyle = "rgba(90,60,40,.14)"; g.fill();
      const wall = () => { g.beginPath(); g.rect(300, 420, 520, 470); };
      wall(); g.save(); g.clip(); seed = 31;
      for (let r = 0; r < 13; r++) { let x = 300 - (r % 2) * 30; while (x < 820) { const w = 54 + rnd() * 40; rr(g, x + 3, 422 + r * 36, w - 6, 32, 8); g.fillStyle = ["#efe3cf", "#e2d2b8", "#f5ead8", "#d8c4a8"][Math.floor(rnd() * 4)]; g.fill(); g.strokeStyle = "rgba(122,78,50,.45)"; g.lineWidth = 3; g.stroke(); x += w; } }
      g.restore(); wall(); fs(g, null, 9);
      for (const [x, y] of [[380, 520], [680, 520], [530, 680]]) { g.beginPath(); g.moveTo(x, y + 90); g.lineTo(x, y + 30); g.arc(x + 40, y + 30, 40, Math.PI, 0); g.lineTo(x + 80, y + 90); g.closePath(); fs(g, "#a8dcf0", 7); g.beginPath(); g.moveTo(x + 40, y - 10); g.lineTo(x + 40, y + 90); g.moveTo(x, y + 44); g.lineTo(x + 80, y + 44); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); rr(g, x - 10, y + 88, 100, 18, 5); fs(g, WOOD, 5); for (let k = 0; k < 4; k++) blossom(g, x + 8 + k * 22, y + 84, 9, [PINK, YEL, CORAL, CREAM][k]); }
      g.beginPath(); g.moveTo(640, 890); g.lineTo(640, 800); g.arc(690, 800, 50, Math.PI, 0); g.lineTo(740, 890); g.closePath(); fs(g, TEAL, 8);
      // the roof: coral tiles in scalloped rows
      const roof = () => { g.beginPath(); g.moveTo(260, 440); g.lineTo(560, 150); g.lineTo(860, 440); g.closePath(); };
      roof(); g.save(); g.clip(); g.fillStyle = CORAL; g.fillRect(250, 140, 620, 310);
      for (let r = 0; r < 10; r++) { const y = 180 + r * 28; for (let x = 250 + (r % 2) * 20; x < 870; x += 40) { g.beginPath(); g.arc(x, y, 20, 0, Math.PI); g.strokeStyle = "#d96c5e"; g.lineWidth = 4; g.stroke(); } }
      g.fillStyle = "rgba(255,255,255,.18)"; g.beginPath(); g.moveTo(560, 150); g.lineTo(300, 404); g.lineTo(340, 404); g.closePath(); g.fill(); g.restore(); roof(); fs(g, null, 9);
      rr(g, 520, 90, 80, 90, 8); fs(g, WALL, 7); g.beginPath(); g.moveTo(506, 96); g.lineTo(560, 40); g.lineTo(614, 96); g.closePath(); fs(g, "#f2c14e", 6); circ(g, 560, 136, 14); g.fillStyle = O; g.fill();
      rr(g, 700, 230, 50, 110, 6); fs(g, "#e2d2b8", 7);
      // the wheel's axle housing and the mill race chute from the top
      rr(g, 40, 380, 300, 36, 8); fs(g, WOOD, 7); for (let x = 60; x < 330; x += 40) { g.beginPath(); g.moveTo(x, 384); g.lineTo(x, 412); g.strokeStyle = "#a9784e"; g.lineWidth = 3; g.stroke(); }
      circ(g, WM.hub[0], WM.hub[1], 40); fs(g, "#8a6a52", 7);
    }, 1);
  }
  function gWheel() {
    const R = WM.r, S = R * 2 + 90;
    return bake(S, S, (g) => {
      g.translate(S / 2, S / 2);
      circ(g, 0, 0, R); g.strokeStyle = O; g.lineWidth = 34; g.stroke(); g.strokeStyle = "#c99560"; g.lineWidth = 24; g.stroke();
      circ(g, 0, 0, R - 50); g.strokeStyle = O; g.lineWidth = 20; g.stroke(); g.strokeStyle = "#b9814f"; g.lineWidth = 12; g.stroke();
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * (R - 10), Math.sin(a) * (R - 10)); g.strokeStyle = O; g.lineWidth = 18; g.stroke(); g.strokeStyle = "#c99560"; g.lineWidth = 10; g.stroke(); }
      for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; g.save(); g.rotate(a); rr(g, R - 12, -12, 34, 24, 4); fs(g, "#a9784e", 4); g.restore(); }
      circ(g, 0, 0, 34); fs(g, "#f2c14e", 6);
    }, 1);
  }
  // THE GOLDEN FOUNTAIN by the greenhouse hairpin: a stone pool, a spiral-fluted pedestal, two gold bowls and a
  // finial; the water jets and falls are drawn live. 700 x 760, 1 px = 4 units.
  const GF = { w: 700, h: 760, top: [350, 150], bowl: [350, 330, 150], pool: [350, 640, 300] };
  function gFountain() {
    return bake(GF.w, GF.h, (g) => {
      ell(g, 350, 740, 330, 18); g.fillStyle = "rgba(90,60,40,.14)"; g.fill();
      rr(g, 30, 620, 640, 120, 40); fs(g, "#e9dcc6", 7);
      g.save(); rr(g, 30, 620, 640, 120, 40); g.clip(); seed = 71;
      for (let r = 0; r < 3; r++) { let x = 30 - (r % 2) * 26; while (x < 670) { const w = 60 + rnd() * 30; rr(g, x + 3, 626 + r * 38, w - 6, 32, 8); g.fillStyle = ["#efe3cf", "#e2d2b8", "#f5ead8"][Math.floor(rnd() * 3)]; g.fill(); g.strokeStyle = "rgba(122,78,50,.45)"; g.lineWidth = 3; g.stroke(); x += w; } }
      g.restore();
      ell(g, 350, 626, 318, 40); fs(g, "#f7eedf", 7); ell(g, 350, 626, 290, 30); fs(g, "#7fd3f2", 4);
      g.beginPath(); g.moveTo(300, 626); g.lineTo(318, 340); g.lineTo(382, 340); g.lineTo(400, 626); g.closePath(); fs(g, CREAM, 7);
      g.save(); g.clip(); for (let k = 0; k < 9; k++) { g.beginPath(); for (let y = 340; y <= 626; y += 8) g.lineTo(290 + k * 15 + Math.sin(y / 30 + k) * 8, y); g.strokeStyle = "#e6d6c0"; g.lineWidth = 5; g.stroke(); } g.restore();
      g.beginPath(); g.moveTo(200, 330); g.quadraticCurveTo(350, 420, 500, 330); g.closePath(); fs(g, "#f2c14e", 7);
      ell(g, 350, 330, 150, 26); fs(g, "#ffd86a", 7); ell(g, 350, 330, 130, 18); fs(g, "#9cdcf5", 4);
      for (let k = 0; k < 8; k++) { circ(g, 220 + k * 37, 352 + Math.sin(k / 7 * Math.PI) * 26, 6); fs(g, "#c98a2e", 2.5); }
      rr(g, 336, 200, 28, 130, 8); fs(g, "#f2c14e", 6);
      ell(g, 350, 200, 70, 14); fs(g, "#ffd86a", 6);
      circ(g, 350, 168, 18); fs(g, "#f2c14e", 5); A.star(g, 350, 134, 20, 9); fs(g, "#ffd86a", 5);
    }, 1);
  }
  function gParapet() {   // the stone bridge's parapet over the stream: rounded copings, colour-blocked stones, a lamp
    return bake(320, 170, (g) => {
      rr(g, 6, 70, 308, 96, 8); fs(g, "#eadfcb", 6);
      g.save(); rr(g, 6, 70, 308, 96, 8); g.clip(); seed = 61;
      for (let r = 0; r < 3; r++) { let x = 6 - (r % 2) * 24; while (x < 314) { const w = 46 + rnd() * 24; rr(g, x + 2, 76 + r * 30, w - 4, 26, 6); g.fillStyle = ["#efe3cf", "#e2d2b8", "#f5ead8"][Math.floor(rnd() * 3)]; g.fill(); g.strokeStyle = "rgba(122,78,50,.5)"; g.lineWidth = 2.5; g.stroke(); x += w; } }
      g.restore();
      rr(g, 5, 56, 310, 22, 10); fs(g, "#f7eedf", 5);
      for (const x of [30, 290]) { rr(g, x - 16, 30, 32, 30, 6); fs(g, "#e2d2b8", 5); circ(g, x, 22, 13); fs(g, "#f2c14e", 4); }
    });
  }

  // ---------- moving things by the road (garden): the grand mill's sails, the clock and bell, smoke, swaying flowers ----------
  // the garden's big pieces are baked only while the garden is raced (one world at a time, so a phone keeps its
  // memory): on first use, and let go again a few seconds after the garden stops being drawn
  // (ghUsed is on the REAL clock: while the road is drawn, game.js swaps in a scene clock that stops while the race is
  // paused, so after a pause of more than 4 s the release timer, which reads the real clock, dropped the pictures every
  // 2 s and the next frame baked them all again: a long freeze every 2 s, all race long. Jaime, 2026-12-27)
  const ghNow = performance.now.bind(performance);
  let GH = null, ghUsed = 0;
  // made in steps, so raceReady (game.js) can take a breath between them while "Warming up the karts..." shows
  const GH_STEPS = [
    (G) => { G.grandmill = A.mips(grandMill()); G.gsails = A.mips(grandSails()); G.clk = A.mips(KIT.clockFace(120)); },
    (G) => { G.clocktower = A.mips(clockTower()); G.bell = A.mips(KIT.bellArt()); G.palmhouse = A.mips(palmHouse()); },
    (G) => { for (let f = 0; f < 3; f++) G["pen" + f] = A.mips(KIT.pennant(CORAL, f)); },
    // the Mr. Picky pass (picky-g): the garden's own trees, hedges, wall, beds and set pieces
    (G) => { for (let v = 0; v < 4; v++) G["gt" + v] = A.mips(gTree(v)); },
    (G) => { G.gbush = A.mips(gBush()); G.ghedge0 = A.mips(gHedge(0)); G.ghedge1 = A.mips(gHedge(1)); G.gwall = A.mips(gWall()); },
    (G) => { G.gbed0 = A.mips(gBed(0)); G.gbed1 = A.mips(gBed(1)); G.gpar = A.mips(gParapet()); },
    (G) => { G.garch = A.mips(gArch()); G.fclock = A.mips(flowerClock()); },
    (G) => { G.gmill = A.mips(waterMill()); G.gfount = A.mips(gFountain()); G.gwheel = A.mips(gWheel()); },
    (G) => { G.glamp = ["#ffcf9e", "#ffc2cf", "#ffe08a", "#bfe7e4"].map((c) => A.mips(gLamp(c))); },
  ];
  const ghSoft = () => new URLSearchParams(location.search).has("soft");
  function ghDone(G) {
    G.pen = [G.pen0, G.pen1, G.pen2];
    GH = G;
    // (not while a garden race is still on, paused or with the app in the background: coming back to it, the first
    // frame baked them all again, one long freeze. Let go once you're off the garden: the menus, or another world.)
    const iv = setInterval(() => {
      const R = window.__racer, st = R && R.state, on = R && R.T && R.T.theme === "garden" && (st === "race" || st === "count" || st === "finish" || st === "results");
      if (ghNow() - ghUsed > 4000 && !on) { GH = null; clearInterval(iv); }
    }, 2000);
    return GH;
  }
  function heroes() {
    ghUsed = ghNow();
    if (GH) return GH;
    const G = {}; GH_STEPS.forEach((f) => f(G));
    if (!ghSoft()) vividAll(G);
    return ghDone(G);
  }
  async function warmGarden(breathe) {
    ghUsed = ghNow();
    if (GH) return;
    const G = {};
    for (const f of GH_STEPS) { f(G); await breathe(); }
    if (!ghSoft()) for (const k of Object.keys(G)) { vividAll({ [k]: G[k] }); await breathe(); }
    if (!GH) ghDone(G);
    ghUsed = ghNow();
  }
  const SWAY = { sunflowers: 0.06, tulips: 0.08, flowers0: 0.035, flowers1: 0.035, flowers2: 0.035, topi0: 0.015, topi1: 0.015 };
  const GSWAY = { gt0: 0.014, gt1: 0.016, gt2: 0.014, gt3: 0.01, gbush: 0.02 };
  const GKIND = new Set(["gt0", "gt1", "gt2", "gt3", "gbush", "ghedge0", "ghedge1", "gwall", "gbed0", "gbed1", "gpar", "garch", "fclock", "gmill", "gfount"]);
  function ahead(sp) {
    const R = window.__racer, me = R && R.player && R.player(); if (!me || sp.seg == null) return 999;
    const T = R.T, d = mod(sp.seg - T.at(me.z).i, T.N); return d > T.N / 2 ? d - T.N : d;
  }
  const nearFade = (sp, d0, d1) => clamp((ahead(sp) - d0) / (d1 - d0), 0, 1);
  // (r3-d2) the garden's hedges and stone walls as continuous runs along the road (KIT.wall), not pictures side by side
  const wh = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const HEDGEC = ["#73bd6c", "#81c574"], HEDGEF = [[PINK, CORAL], [YEL, CREAM]];
  const STONEC = ["#efe3cf", "#e2d2b8", "#f5ead8", "#dccab0"];
  // a wall stretch's stones: [ta, tb (along it), ha, hb (their bottom and top, in world units), colour], made once per piece
  function stonePlan(seg, H) {
    const out = [], gh = 0.035, gt = 0.03;
    for (let r = 0; r < 3; r++) {
      const h0 = H * (0.04 + r * 0.26), hA = h0 + H * 0.26, n = 3, off = (r % 2) * 0.5;
      for (let k = -1; k < n; k++) {
        let ta = (k + off + (wh(seg * 11 + r * 3 + k) - 0.5) * 0.3) / n, tb = (k + 1 + off + (wh(seg * 11 + r * 3 + k + 1) - 0.5) * 0.3) / n;
        ta = Math.max(0, ta) + gt; tb = Math.min(1, tb) - gt; if (tb <= ta) continue;
        out.push(ta, tb, h0 + H * gh, hA - H * gh, Math.floor(wh(seg * 7 + r * 5 + k) * 4));
      }
    }
    return Float64Array.from(out);
  }
  const GWALLS = {
    hedge: { kinds: ["ghedge0", "ghedge1"], W: 1180, h: 380, d: 200, style: "hedge", gap: 7, every: 0,
      face: HEDGEC.map((c) => shd(c, -0.06)), top: HEDGEC.map((c) => shd(c, 0.04)),
      // (the heat pass, 2026-12-27: the same drawing, worked out with no little arrays or Path2Ds each frame, and the
      // leafy arcs and the two highlights each go down as one path. WS holds the stretch's ends; px/py are P(t, hw).)
      crown(g, st, sp, P, x1, y1, u1, x2, y2, u2, side, h1, h2, d1, d2, O, lw) {   // the clipped scallops along the top
        const c = HEDGEC[sp._v || 0], nb = 2, H = st.h;   // (outlined over the top only, so they merge into one edge)
        g.beginPath();
        for (let k = 0; k < nb; k++) { const t = (k + 0.25 + 0.5 * wh(sp._seg * 3 + k)) / nb, u = lerp(u1, u2, t), x = lerp(x1, x2, t), y = lerp(y1, y2, t) - H * u, r = st.h * 0.3 * u * (0.9 + 0.2 * wh(sp._seg + k * 7));
          g.moveTo(x + side * st.d * 0.4 * u - r, y); g.arc(x + side * st.d * 0.4 * u, y, r, Math.PI, Math.PI * 2); }
        g.strokeStyle = O; g.lineWidth = lw * 2; g.stroke();
        g.beginPath();
        for (let k = 0; k < nb; k++) { const t = (k + 0.25 + 0.5 * wh(sp._seg * 3 + k)) / nb, u = lerp(u1, u2, t), x = lerp(x1, x2, t), y = lerp(y1, y2, t) - H * u, r = st.h * 0.3 * u * (0.9 + 0.2 * wh(sp._seg + k * 7));
          g.moveTo(x + side * st.d * 0.4 * u + r, y); g.arc(x + side * st.d * 0.4 * u, y, r, 0, Math.PI * 2); }
        g.fillStyle = c; g.fill();
        if (h1 > 10) { g.beginPath(); for (let k = 0; k < nb; k++) { const t = (k + 0.25 + 0.5 * wh(sp._seg * 3 + k)) / nb, u = lerp(u1, u2, t), x = lerp(x1, x2, t), y = lerp(y1, y2, t) - H * u, r = st.h * 0.3 * u, ex = x + side * st.d * 0.4 * u - r * 0.25, ey = y - r * 0.4;
          g.moveTo(ex + Math.cos(-0.4) * r * 0.4, ey + Math.sin(-0.4) * r * 0.4); g.ellipse(ex, ey, r * 0.4, r * 0.22, -0.4, 0, Math.PI * 2); } g.fillStyle = shd(c, 0.2); g.fill(); }
      },
      tex(g, st, sp, P, u1, u2, h1, face, dark) {   // leafy arcs in rows, a few roses
        if (h1 < 12) return;
        const x1 = WS.x1, y1 = WS.y1, x2 = WS.x2, y2 = WS.y2, a0 = 0.15 * Math.PI, ca = Math.cos(a0), sa = Math.sin(a0);
        g.strokeStyle = shd(HEDGEC[sp._v || 0], -0.24); g.lineWidth = Math.max(0.8, 3 * u1); g.beginPath();
        for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) { const t = (k + (r % 2) * 0.5 + 0.25) / 3; if (t > 1) continue; const x = lerp(x1, x2, t), y = lerp(y1, y2, t) - st.h * (0.16 + r * 0.2) * lerp(u1, u2, t), rr0 = st.h * 0.09 * lerp(u1, u2, t);
          g.moveTo(x + rr0 * ca, y + rr0 * sa); g.arc(x, y, rr0, a0, 0.85 * Math.PI); }
        g.stroke();
        if (h1 > 14) for (let k = 0; k < 3; k++) { const hv = wh(sp._seg * 5 + k); if (hv > 0.75) continue; const t = (k + hv) / 3, br = st.h * 0.05 * lerp(u1, u2, t); if (br < 2.4) continue; blossomPic(g, lerp(x1, x2, t), lerp(y1, y2, t) - st.h * (0.25 + 0.55 * wh(sp._seg + k * 3)) * lerp(u1, u2, t), br, HEDGEF[sp._v || 0][k % 2]); }
      } },
    wall: { kinds: ["gwall"], W: 1180, h: 360, d: 170, style: "stone", gap: 7, every: 18, pier: { w: 120, h: 470, col: "#efe3cf", cap: "#f7eedf" },
      face: "#cdb998", top: "#f7eedf",
      // (the heat pass, 2026-12-27: each stretch's stones never change, so where they fall is worked out once and kept
      // on the piece (sp._stones); each frame they go down one path per stone colour, 4 fills instead of 12. The
      // stones never touch, so it looks just the same.)
      tex(g, st, sp, P, u1, u2, h1) {   // colour-blocked stones in three courses, a capstone, ivy now and then
        const SC = STONEC, x1 = WS.x1, y1 = WS.y1, x2 = WS.x2, y2 = WS.y2;
        let S = sp._stones; if (!S || sp._stH !== st.h) { S = sp._stones = stonePlan(sp._seg, st.h); sp._stH = st.h; }
        for (let c = 0; c < 4; c++) {
          let any = false;
          for (let i = 0; i < S.length; i += 5) {
            if (S[i + 4] !== c) continue;
            if (!any) { g.beginPath(); any = true; }
            const ta = S[i], tb = S[i + 1], ha = S[i + 2], hb = S[i + 3], xa = lerp(x1, x2, ta), xb = lerp(x1, x2, tb), ya = lerp(y1, y2, ta), yb = lerp(y1, y2, tb), ua = lerp(u1, u2, ta), ub = lerp(u1, u2, tb);
            g.moveTo(xa, ya - ha * ua); g.lineTo(xb, yb - ha * ub); g.lineTo(xb, yb - hb * ub); g.lineTo(xa, ya - hb * ua); g.closePath();
          }
          if (any) { g.fillStyle = SC[c]; g.fill(); }
        }
        const ha = st.h * 0.84, hb = st.h, ya = y1 - ha * u1, yb = y2 - ha * u2;   // the capstone
        g.beginPath(); g.moveTo(x1, ya); g.lineTo(x2, yb); g.lineTo(x2, y2 - hb * u2); g.lineTo(x1, y1 - hb * u1); g.closePath(); g.fillStyle = "#f7eedf"; g.fill();
        g.beginPath(); g.moveTo(x1, ya); g.lineTo(x2, yb); g.strokeStyle = "rgba(122,78,50,.55)"; g.lineWidth = Math.max(0.8, 3 * u1); g.stroke();
        if (h1 > 12 && wh(sp._seg * 13) < 0.3) {   // ivy trailing down from the top
          const t0 = 0.2 + 0.6 * wh(sp._seg * 17); g.fillStyle = "#86c97e"; g.strokeStyle = "#5fa85a"; g.lineWidth = Math.max(0.8, 3 * u1);
          for (let k = 0; k < 5; k++) { const t = t0 + (k % 2) * 0.05, x = lerp(x1, x2, t), y = lerp(y1, y2, t) - st.h * (0.9 - k * 0.15) * lerp(u1, u2, t), r = st.h * 0.05 * lerp(u1, u2, t0); g.beginPath(); g.ellipse(x, y, r * 1.5, r, 0.5, 0, Math.PI * 2); g.fill(); g.stroke(); }
        }
      } },
  };
  // (r3-d2 review: the stone bridge over the stream had four face-on parapet blocks a side with gaps: now one low
  // parapet runs along each edge of the bridge, end to end, a pier with its lamp where each block stood)
  GWALLS.par = Object.assign({}, GWALLS.wall, { kinds: ["gpar"], h: 300, d: 150, gap: 8, every: 0, pierAt: (sp) => !sp._mid && !sp.kink,
    pier: { w: 130, h: 400, col: "#efe3cf", cap: "#f7eedf", ball: YEL } });
  function gSpecial(g, sp, sx, sy, ww, clip, t, draw, k) {
    const G = heroes();
    if (k === "gpar") { if (KIT.wall(g, sp, sx, sy, ww, clip, GWALLS.par) !== false) return true; }
    if (k === "gwall" || k === "ghedge0" || k === "ghedge1") { if (KIT.wall(g, sp, sx, sy, ww, clip, k === "gwall" ? GWALLS.wall : GWALLS.hedge) !== false) return true; }
    if (GSWAY[k]) { if (sp.ph == null) sp.ph = (sp.x * 7.3) % 6.28; KIT.sway(g, G[k], sx, sy, ww, clip, t, sp.ph, GSWAY[k], draw); return true; }
    if (k === "garch") {   // the rose pergola: eases in from the haze and out overhead, its lanterns swaying
      const a = Math.min(KIT.fade(sp), nearFade(sp, 1, 5)); if (a <= 0) return true;
      const h = ww * GA.h / GA.w, top = sy - h, u = ww / GA.w;
      g.globalAlpha = a; draw(G.garch, sx, sy, ww, clip);
      const cl = KIT.clipTo(g, clip);
      if (ww > 30) GA.lamps.forEach(([lx, ly], n) => {
        const lw = 84 * u, m = A.pick(G.glamp[(n + (sp.seg || 0)) % 4], lw * 2);
        g.save(); g.translate(sx + lx * u, top + ly * u); g.rotate(Math.sin(t * 1.7 + n * 1.3 + (sp.seg || 0)) * 0.16); g.drawImage(m, -lw / 2, -lw * 0.2, lw, lw * 110 / 80); g.restore();
      });
      if (cl) g.restore(); g.globalAlpha = 1; return true;
    }
    if (k === "fclock") {   // the flower clock: the dial is planted, the hands run (local time), laid back on the slope
      const a = KIT.fade(sp); if (a <= 0) return true;
      const h = ww * FC.h / FC.w, top = sy - h, u = ww / FC.w;
      g.globalAlpha = a; draw(G.fclock, sx, sy, ww, clip);
      const cl = KIT.clipTo(g, clip);
      if (ww > 24) {
        const d = new Date(), s = d.getSeconds(), m = d.getMinutes() + s / 60, hr = (d.getHours() % 12) + m / 60, R = FC.rx * u;
        g.save(); g.translate(sx + (FC.c[0] - FC.w / 2) * u, top + FC.c[1] * u); g.scale(1, FC.ry / FC.rx);
        const hand = (an, len, w, col) => { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(an) * len, -Math.cos(an) * len); g.strokeStyle = O; g.lineWidth = w + Math.max(2, R * 0.02); g.lineCap = "round"; g.stroke(); g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
        hand(hr / 12 * Math.PI * 2, R * 0.46, Math.max(2, R * 0.05), "#f2c14e");
        hand(m / 60 * Math.PI * 2, R * 0.7, Math.max(1.5, R * 0.035), "#f2c14e");
        hand(s / 60 * Math.PI * 2, R * 0.74, Math.max(1, R * 0.012), "#e0564a");
        circ(g, 0, 0, Math.max(2, R * 0.05)); fs(g, "#ffd86a", Math.max(1, R * 0.012));
        g.restore();
      }
      if (cl) g.restore(); g.globalAlpha = 1; return true;
    }
    if (k === "gmill") {   // the water mill: the wheel turns, water sparkles off its paddles
      const a = KIT.fade(sp); if (a <= 0) return true;
      const h = ww * WM.h / WM.w, top = sy - h, u = ww / WM.w;
      g.globalAlpha = a; draw(G.gmill, sx, sy, ww, clip);
      const cl = KIT.clipTo(g, clip);
      const hx = sx + (WM.hub[0] - WM.w / 2) * u, hy = top + WM.hub[1] * u, wr = (WM.r + 45) * u;
      g.save(); g.translate(hx, hy); g.rotate(-t * 0.7); g.drawImage(A.pick(G.gwheel, wr * 3), -wr, -wr, wr * 2, wr * 2); g.restore();
      if (ww > 30) for (let n = 0; n < 4; n++) { const q = mod(t * 0.9 + n / 4, 1), r = (24 + 30 * q) * u; g.globalAlpha = a * (1 - q); g.drawImage(ART2.tw[0], hx - wr * 0.9 + n * 14 * u - r, hy + wr * (0.55 + q * 0.3) - r, r * 2, r * 2); }
      KIT.smoke(g, sx + (725 - WM.w / 2) * u, top + 230 * u, 28 * u, t, 0.4);
      if (cl) g.restore(); g.globalAlpha = 1; return true;
    }
    if (k === "gfount") {   // the fountain: arcs of water from the top bowl and the jet, sparkles in the pool
      const a = KIT.fade(sp); if (a <= 0) return true;
      const h = ww * GF.h / GF.w, top = sy - h, u = ww / GF.w;
      g.globalAlpha = a; draw(G.gfount, sx, sy, ww, clip);
      const cl = KIT.clipTo(g, clip);
      if (ww > 16) {
        g.lineCap = "round"; g.strokeStyle = "rgba(160,225,250,.9)"; g.lineWidth = Math.max(1, 10 * u);
        const jet = (x0, y0, dx, hgt, y1) => { g.beginPath(); g.moveTo(sx + x0 * u, top + y0 * u); g.quadraticCurveTo(sx + (x0 + dx * 0.5) * u, top + (y0 - hgt) * u, sx + (x0 + dx) * u, top + y1 * u); g.stroke(); };
        const wob = Math.sin(t * 6) * 4;
        g.setLineDash([Math.max(2, 26 * u), Math.max(2, 14 * u)]); g.lineDashOffset = -t * 60 * u;
        for (const d of [-1, 1]) { jet(d * 30, 140, d * 140, 70 + wob, 320); jet(d * 130, 330, d * 160, 40 - wob, 620); }
        jet(0, 130, 0, 120 + wob * 2, 130); g.setLineDash([]); g.lineDashOffset = 0;
        for (let n = 0; n < 5; n++) { const q = Math.sin(t * 2.6 + n * 1.7); if (q < 0.5) continue; const r = (16 + 22 * (q - 0.5)) * u; g.drawImage(ART2.tw[0], sx + (-240 + n * 120) * u - r, top + (612 + (n % 2) * 14) * u - r, r * 2, r * 2); }
      }
      if (cl) g.restore(); g.globalAlpha = 1; return true;
    }
    draw(G[k], sx, sy, ww, clip); return true;
  }
  function special(g, sp, sx, sy, ww, clip, t, draw, SP0) {
    if (GKIND.has(sp.kind)) return gSpecial(g, sp, sx, sy, ww, clip, t, draw, sp.kind);
    const k = sp.kind, SP = (k === "grandmill" || k === "clocktower" || k === "palmhouse") ? heroes() : SP0;
    if (k === "grandmill") {
      const a = KIT.fade(sp); if (a <= 0) return true;
      const h = ww * GM.h / GM.w, top = sy - h, u = ww / GM.w;
      g.globalAlpha = a;
      draw(SP.grandmill, sx, sy, ww, clip);
      const cl = KIT.clipTo(g, clip);
      const hx = sx + (GM.hub[0] - GM.w / 2) * u, hy = top + GM.hub[1] * u;
      // the clock over the arch, then the sails turning in front of it all, then the weathervane's pennant
      KIT.clock(g, SP.clk, sx + (GM.clock[0] - GM.w / 2) * u, top + GM.clock[1] * u, GM.clock[2] * u);
      const sr = (GM.sail + 20) * u, im = A.pick(SP.gsails, sr * 2 * 1.5);
      g.save(); g.translate(hx, hy); g.rotate(t * 0.45); g.drawImage(im, -sr, -sr, sr * 2, sr * 2); g.restore();
      KIT.penAt(g, SP.pen, Math.floor(t * 6 + 1), sx, top + (GM.vane - 26) * u, u * 1.5);
      if (cl) g.restore();
      g.globalAlpha = 1;
      return true;
    }
    if (k === "clocktower") {
      const a = KIT.fade(sp); if (a <= 0) return true;
      const h = ww * CT.h / CT.w, top = sy - h, u = ww / CT.w;
      g.globalAlpha = a; draw(SP.clocktower, sx, sy, ww, clip);
      const cl = KIT.clipTo(g, clip);
      KIT.clock(g, SP.clk, sx, top + CT.clock[1] * u, CT.clock[2] * u);
      const bw = 110 * u, sw = Math.sin(t * 2.4) * 0.35;
      g.save(); g.translate(sx, top + 246 * u); g.rotate(sw); g.drawImage(A.pick(SP.bell, bw * 2), -bw / 2, 0, bw, bw * 130 / 120); g.restore();
      KIT.penAt(g, SP.pen, Math.floor(t * 6 + 2), sx, top + 24 * u, u * 0.9);
      if (cl) g.restore();
      g.globalAlpha = 1;
      return true;
    }
    if (k === "palmhouse") {
      const a = KIT.fade(sp); if (a <= 0) return true;
      const h = ww * PH.h / PH.w, top = sy - h, u = ww / PH.w;
      g.globalAlpha = a; draw(SP.palmhouse, sx, sy, ww, clip);
      const cl = KIT.clipTo(g, clip);
      PH.glints.forEach(([x, y], n) => {   // the panes catch the sun one after another
        const q = Math.sin(t * 2.1 + n * 1.9); if (q < 0.6) return;
        const r = (30 + 50 * (q - 0.6) / 0.4) * u; g.drawImage(ART2.tw[0], sx + (x - PH.w / 2) * u - r, top + y * u - r, r * 2, r * 2);
      });
      KIT.penAt(g, SP.pen, Math.floor(t * 6), sx, top + 116 * u, u * 1.2);
      if (cl) g.restore();
      g.globalAlpha = 1;
      return true;
    }
    if (k === "cottage0" || k === "cottage1") {   // a curl of smoke from the chimney
      draw(SP0[k], sx, sy, ww, clip);
      const h = ww * 340 / 400, cx = sx + ww * 0.1525, cy = sy - h * (1 - 46 / 340);
      if (ww > 20 && cy < clip) KIT.smoke(g, cx, cy, ww * 0.05, t, sp.x);
      return true;
    }
    const amt = SWAY[k];
    if (amt) { if (sp.ph == null) sp.ph = (sp.x * 7.3) % 6.28 + Math.random() * 3; KIT.sway(g, SP0[k], sx, sy, ww, clip, t, sp.ph, amt, draw); return true; }
    return false;
  }

  // ---------- bake everything (called once, from the game's own bake) ----------
  // breathe (game.js): a pause between pieces, so the page can draw a frame and follow a turn of the phone mid-bake
  async function bakeAll(SP, WORLD_W, T, breathe = () => Promise.resolve()) {
    SP.topi0 = A.mips(topiary(0)); SP.topi1 = A.mips(topiary(1));
    await breathe();
    Object.assign(WORLD_W, { grandmill: 7200, palmhouse: 5600, clocktower: 2100, topi0: 520, topi1: 520 });
    Object.assign(WORLD_W, { gt0: 1250, gt1: 1250, gt2: 1250, gt3: 1100, gbush: 980, ghedge0: 1180, ghedge1: 1180, gwall: 1180, gbed0: 1500, gbed1: 1500,
      gpar: 1150, garch: 6400, fclock: 5600, gmill: 4000, gfount: 2800 });
    const M = A.mips;
    SP.hedge = M(blossomHedge(0)); SP.hedgeB = M(blossomHedge(1));
    await breathe();
    SP.fence = M(fence());
    await breathe();
    SP.lantern0 = M(lantern("#ffcf9e")); SP.lantern1 = M(lantern("#ffc2cf"));
    SP.bunting0 = M(bunting(0)); SP.bunting1 = M(bunting(1));
    await breathe();
    SP.cottage0 = M(cottage(0)); SP.cottage1 = M(cottage(1));
    await breathe();
    SP.mushrooms = M(mushrooms()); SP.sunflowers = M(sunflowers()); SP.hay = M(hayBale());
    await breathe();
    SP.tree3 = M(fancyTree(0)); SP.tree4 = M(fancyTree(1));
    await breathe();
    SP.gantry = M(arch("Toot Toot Rally"));
    await breathe();
    Object.assign(WORLD_W, { hedgeB: 1150, fence: 1150, lantern0: 330, lantern1: 330, bunting0: 3200, bunting1: 3200, cottage0: 1700, cottage1: 1700,
      mushrooms: 440, sunflowers: 620, hay: 640, tree3: 1000, tree4: 1000 });
    SKY.sails = smallSails();
    ART2.petal = [petalArt(PINK), petalArt(CREAM), petalArt("#ffd6de")]; ART2.dust = dustArt(); ART2.tw = [twinkleArt(CREAM), twinkleArt(YEL)];
    // start grid boxes, just ahead of each friend's starting spot (two columns, 520 apart, 160 staggered)
    for (let k = 0; k < 8; k++) {
      const row = Math.floor(k / 2), col = k % 2, z = T.START * T.SEG - (260 + row * 520 + col * 160) + 70;
      const si = Math.floor(z / T.SEG), m = { x: col ? 0.42 : -0.42, pc: (z % T.SEG) / T.SEG };
      (grid.get(si) || grid.set(si, []).get(si)).push(m);
    }
  }

  // ---------- the bolder look: a one-off colour lift on every baked sprite ----------
  // Jaime (2026-12-25): cute, but less punchy than the racers she knows. This deepens and saturates the light pastel
  // fills (the brown outline, creams and darks are left alone), once, at bake time.
  function vivid(c) {
    if (!c || !c.width || !c.height || c._vivid) return; c._vivid = 1;
    let im; const cg = c.getContext("2d");
    try { im = cg.getImageData(0, 0, c.width, c.height); } catch (e) { return; }
    const d = im.data, u = new Uint32Array(d.buffer, d.byteOffset, d.length >> 2);
    // flat art: a pixel is very often the same colour as the one before it, so that one's answer is reused (same result)
    let lastIn = -1, lastOut = 0;
    for (let i = 0, p = 0; i < d.length; i += 4, p++) {
      if (d[i + 3] === 0) continue;
      const v = u[p];
      if (v === lastIn) { u[p] = lastOut; continue; }
      lastIn = v; lastOut = v;
      const r = d[i], gg = d[i + 1], b = d[i + 2];
      const mx = r > gg ? (r > b ? r : b) : (gg > b ? gg : b), mn = r < gg ? (r < b ? r : b) : (gg < b ? gg : b), ch = mx - mn, l = (mx + mn) >> 1;
      if (ch < 16 || l < 110) continue;
      const w = l > 170 ? 1 : (l - 110) / 60, s = 1 + 0.52 * w, dk = 1 - 0.07 * w * (ch > 60 ? 1 : ch / 60);
      const y = (r * 77 + gg * 150 + b * 29) >> 8;
      d[i] = (y + (r - y) * s) * dk; d[i + 1] = (y + (gg - y) * s) * dk; d[i + 2] = (y + (b - y) * s) * dk;
      lastOut = u[p];
    }
    cg.putImageData(im, 0, 0);
  }
  function vividAll(SP) {
    for (const k in SP) { const v = SP[k]; if (Array.isArray(v)) v.forEach(vivid); else if (v && v.getContext) vivid(v); }
  }
  // ---------- the menu card's little picture ----------
  function card(w, h, SP) {
    return A.bake(w, h, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, h * 0.5); gr.addColorStop(0, "#62bdf2"); gr.addColorStop(1, "#f3ecd0"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = "#a6da80"; g.beginPath(); g.moveTo(0, h * 0.5); g.quadraticCurveTo(w * 0.3, h * 0.3, w * 0.6, h * 0.44); g.quadraticCurveTo(w * 0.85, h * 0.34, w, h * 0.42); g.lineTo(w, h * 0.52); g.lineTo(0, h * 0.52); g.fill();
      g.fillStyle = GRASS[0]; g.fillRect(0, h * 0.5, w, h * 0.5);
      g.fillStyle = KERB[0]; g.beginPath(); g.moveTo(w * 0.44, h * 0.5); g.lineTo(w * 0.56, h * 0.5); g.lineTo(w * 0.95, h); g.lineTo(w * 0.05, h); g.fill();
      g.fillStyle = ROAD[0]; g.beginPath(); g.moveTo(w * 0.455, h * 0.5); g.lineTo(w * 0.545, h * 0.5); g.lineTo(w * 0.9, h); g.lineTo(w * 0.1, h); g.fill();
      const wm = SP.windmill[0], ww = w * 0.26, wh = ww * wm.height / wm.width; g.drawImage(wm, w * 0.06, h * 0.86 - wh, ww, wh);
      const sw = ww * 1.2; g.save(); g.translate(w * 0.06 + ww / 2, h * 0.86 - wh * 0.8); g.rotate(0.3); g.drawImage(SP.sails, -sw / 2, -sw / 2, sw, sw); g.restore();
      const fl = SP.flowers0[0], fw = w * 0.34; g.drawImage(fl, w * 0.66, h * 0.98 - fw * fl.height / fl.width, fw, fw * fl.height / fl.width);
      const tr = SP.tree0[0], tw2 = w * 0.16; g.drawImage(tr, w * 0.72, h * 0.6 - tw2 * tr.height / tr.width, tw2, tw2 * tr.height / tr.width);
    }, 2);
  }

  return { gardenArt: () => heroes(), warm: warmGarden, bake: bakeAll, sky: drawSky, haze: drawHaze, segment, fx, glint, GRASS, checker, marks, vividAll, card, special, kit: KIT,
    parts: { cloudArt, sunArt, twinkle, scallop, crown, barked }, setTrack() {} };
})();
