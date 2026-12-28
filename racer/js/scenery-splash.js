// Toot Toot Rally: the beauty layer for Splash Slide Park (js/track-splash.js), a giant summer water park.
// A bright summer sky (deep blue up high, aqua, a warm cream at the horizon), puffy clouds, far green hills with the
// park's other slides looping on them, cabana roofs and palms, and THE SLIDE TOWER: a tall tower wrapped in tangled
// slide tubes (yellow, coral, purple, green), seen from the gates growing as you come, and coming round into view
// across the wave pool on the way home (the reveal).
// Up the tower: the tower's wall on your right all the way up (portholes, painted bands), the white railing on your
// left, steel legs going down, slide tubes looping out over the road, and the park sinking away below you (its pools
// and umbrellas shrinking to dots, drawn under the horizon as you climb). The big drop: an open slide, water running
// down it with you, its yellow lips either side, nothing but the park far below. The whirlpool: a pale funnel wall on
// your right, the swirling water and the plughole fountain on your left, floats circling. The splash tunnel: a tube
// slide, orange and yellow rings, dim inside, the daylight growing at its mouth, and the flight over the splash pool.
// The lazy river: water by the road, floats drifting, mushroom fountains raining, a looping slide on stilts. THE
// SPLASH FORT (the live setpiece): its giant bucket fills, tips and pours, the water running down the fort's chutes
// into waterfalls either side of the road (never over it). The wave pool: the boardwalk deck, waves rolling in under
// it, floats riding them, lifeguard chairs and the wave machine house. Home past the giant floats on the lagoon.
// House look: flat fills, the house brown outline (#7a4e32), baked once; per frame only drawImage calls and a handful
// of road polygons.
window.SPLASH = (() => {
  "use strict";
  const A = window.ART, O = A.O, rr = A.rr, fs = A.fs, circ = A.circ, ell = A.ell;
  const bake = (w, h, fn, res) => A.bake(w, h, fn, res || 2);
  const CREAM = "#fffaf3", CORAL = "#ff8a7a", CORALD = "#ef6f62", YEL = "#ffd45e", YELD = "#f2b63a", TEAL = "#5fcfd0", TEALD = "#3fb4b8",
    AQUA = "#8fe3f0", AQUAL = "#c8f4fa", AQUAD = "#4cc2dc", POOL = "#5ed0ea", POOLD = "#3fb8d8", LILAC = "#b9a2ef", LILACD = "#9b82e0",
    MINT = "#9fe6b8", LEAF = "#6cc46a", LEAFD = "#4fa556", SAND = "#f6dca6", SANDD = "#ecc98a", WOOD = "#d9a56a", WOODD = "#b9834e",
    PINK = "#ffb3c8", PINKD = "#f58fae", WHITE = "#ffffff", SKYB = "#7cc8f4", ORANGE = "#ffa04a", ORANGED = "#f08436", GREEN = "#7fd36a",
    STEEL = "#8fc4dc", STEELD = "#6aa6c4", SOFT = "#9a6e50";
  const lerp = (a, b, p) => a + (b - a) * p;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  let seed = 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const hsh = (n) => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
  const foot = (g, x, y, rx, ry) => { ell(g, x, y, rx, ry); g.fillStyle = "rgba(60,90,110,.16)"; g.fill(); };
  const FONT = "Fredoka, Nunito, system-ui, sans-serif";
  function words(g, text, cx, cy, maxW, size, col) {
    g.font = `600 ${size}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
    let s = size; while (g.measureText(text).width > maxW && s > 8) { s -= 2; g.font = `600 ${s}px ${FONT}`; }
    g.fillStyle = col || CREAM; g.fillText(text, cx, cy);
  }
  let TR = null, WW = {}, SPR = null, DPRn = 1, now = 0, alt = 0;

  // ---------- the park's things ----------
  function palm(v) {   // a palm: a curved ringed trunk, a crown of drooping fronds, coconuts (v1 taller, leaning the other way)
    const W = 440, H = v ? 600 : 520, C0 = 220;
    return bake(W, H, (g) => {
      foot(g, C0, H - 10, 70, 9);
      const lean = v ? -60 : 50, tx = C0 + lean, ty = 120;
      g.beginPath(); g.moveTo(C0 - 14, H - 8); g.quadraticCurveTo(C0 - 10 + lean * 0.2, H * 0.55, tx - 10, ty); g.lineTo(tx + 12, ty + 4); g.quadraticCurveTo(C0 + 10 + lean * 0.25, H * 0.55, C0 + 16, H - 8); g.closePath(); fs(g, "#d9a46a", 6);
      for (let k = 1; k < 9; k++) { const p = k / 9, y = lerp(H - 14, ty + 10, p), x = lerp(C0, tx, p * p) + lean * 0.05; g.beginPath(); g.moveTo(x - 14 + p * 4, y); g.quadraticCurveTo(x, y + 6, x + 14 - p * 4, y); g.strokeStyle = "#b9834e"; g.lineWidth = 4; g.stroke(); }
      const fr = (a, len, droop, col) => { const ex = tx + Math.cos(a) * len, ey = ty + Math.sin(a) * len * 0.5 + droop;
        g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(tx + Math.cos(a) * len * 0.5, ty - 40 + Math.sin(a) * 20, ex, ey);
        g.quadraticCurveTo(tx + Math.cos(a) * len * 0.55, ty - 6 + Math.sin(a) * 28, tx, ty + 8); g.closePath(); fs(g, col, 5);
        g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(tx + Math.cos(a) * len * 0.5, ty - 30 + Math.sin(a) * 22, ex, ey); g.strokeStyle = "rgba(60,120,60,.55)"; g.lineWidth = 3; g.stroke(); };
      const L = [[Math.PI + 0.25, 130, 70, LEAFD], [-0.25, 130, 70, LEAFD], [Math.PI + 0.9, 110, 40, LEAF], [-0.9, 110, 40, LEAF], [Math.PI - 0.15, 140, 110, LEAF], [0.15, 140, 110, LEAF], [-Math.PI / 2 - 0.3, 90, 10, "#86d47a"], [-Math.PI / 2 + 0.3, 90, 10, "#86d47a"]];
      for (const [a, l, d, c] of L) fr(a, l, d, c);
      for (const [dx, dy] of [[-12, 16], [10, 18], [0, 26]]) { circ(g, tx + dx, ty + dy, 11); fs(g, "#a8743e", 4); }
    });
  }
  function umbrella(v) {   // a beach umbrella: a scalloped canopy in two colours (panels, no stripes), a pole, a sandy base
    const C = [[CORAL, CREAM], [TEAL, YEL], [LILAC, CREAM]][v];
    return bake(300, 300, (g) => {
      foot(g, 150, 292, 80, 8);
      g.beginPath(); g.moveTo(148, 290); g.lineTo(148, 96); g.lineTo(156, 96); g.lineTo(156, 290); g.closePath(); fs(g, WOOD, 4);
      g.beginPath(); g.moveTo(20, 120); g.quadraticCurveTo(150, -10, 280, 120); g.closePath(); fs(g, C[0], 6);
      for (let k = 0; k < 4; k++) { const x0 = 20 + k * 65, x1 = x0 + 65; if (k % 2) { g.beginPath(); g.moveTo(152, 56); g.lineTo(x0, 120); g.lineTo(x1, 120); g.closePath(); g.fillStyle = C[1]; g.fill(); } }
      g.beginPath(); g.moveTo(20, 120); for (let k = 0; k < 4; k++) g.quadraticCurveTo(52 + k * 65, 138, 85 + k * 65, 120); g.lineTo(150, 56); g.closePath(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      g.beginPath(); g.moveTo(20, 120); for (let k = 0; k < 4; k++) g.quadraticCurveTo(52 + k * 65, 138, 85 + k * 65, 120); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      circ(g, 152, 52, 9); fs(g, YEL, 4);
      rr(g, 128, 278, 48, 14, 6); fs(g, SANDD, 4);
    });
  }
  function lounger() {   // a sun lounger with a folded towel and a little drink
    return bake(320, 150, (g) => {
      foot(g, 160, 142, 140, 7);
      for (const x of [50, 270]) { g.beginPath(); g.moveTo(x, 140); g.lineTo(x + 6, 96); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = CREAM; g.lineWidth = 4; g.stroke(); }
      g.beginPath(); g.moveTo(30, 100); g.lineTo(220, 100); g.lineTo(290, 50); g.lineTo(304, 62); g.lineTo(236, 112); g.lineTo(30, 112); g.closePath(); fs(g, TEAL, 5);
      rr(g, 120, 88, 80, 16, 6); fs(g, PINK, 4);
      rr(g, 70, 116, 20, 26, 4); fs(g, YEL, 3); g.beginPath(); g.moveTo(84, 116); g.lineTo(92, 102); g.strokeStyle = CORAL; g.lineWidth = 3; g.stroke();
    });
  }
  function flowers(v) {   // a planter of tropical flowers (hibiscus) and big leaves
    return bake(240, 160, (g) => {
      foot(g, 120, 152, 110, 7);
      rr(g, 20, 96, 200, 58, 14); fs(g, v ? "#f6c79a" : "#cfe9ef", 6);
      for (let k = 0; k < 5; k++) { ell(g, 40 + k * 40, 90, 26, 16, (k - 2) * 0.3); fs(g, k % 2 ? LEAF : LEAFD, 4); }
      const F = v ? [CORAL, YEL, PINK] : [PINK, CORAL, "#ffffff"];
      for (let k = 0; k < 6; k++) { const x = 36 + k * 34, y = 62 + (k % 2) * 16;
        for (let p = 0; p < 5; p++) { const a = p * 1.2566 - 1.57; circ(g, x + Math.cos(a) * 9, y + Math.sin(a) * 9, 8); g.fillStyle = F[k % 3]; g.fill(); }
        for (let p = 0; p < 5; p++) { const a = p * 1.2566 - 1.57; circ(g, x + Math.cos(a) * 9, y + Math.sin(a) * 9, 8); g.strokeStyle = O; g.lineWidth = 2.5; g.stroke(); }
        circ(g, x, y, 4); fs(g, YEL, 2); }
    });
  }
  function rock(v) {   // smooth sunny rocks at the water's edge (v1 with a fern)
    return bake(280, 170, (g) => {
      foot(g, 140, 162, 120, 7);
      g.beginPath(); g.moveTo(20, 164); g.quadraticCurveTo(10, 90, 80, 70); g.quadraticCurveTo(140, 40, 190, 80); g.quadraticCurveTo(268, 96, 262, 164); g.closePath(); fs(g, "#d9c7ae", 6);
      g.beginPath(); g.moveTo(60, 100); g.quadraticCurveTo(110, 74, 160, 84); g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = 7; g.stroke();
      g.beginPath(); g.moveTo(150, 164); g.quadraticCurveTo(160, 120, 210, 110); g.quadraticCurveTo(250, 120, 246, 164); g.closePath(); fs(g, "#c9b49a", 5);
      if (v) for (let k = 0; k < 5; k++) { const a = -2.6 + k * 0.5; g.beginPath(); g.moveTo(90, 80); g.quadraticCurveTo(90 + Math.cos(a) * 40, 80 + Math.sin(a) * 50, 90 + Math.cos(a) * 70, 80 + Math.sin(a) * 40 + 20); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = LEAF; g.lineWidth = 5; g.stroke(); }
    });
  }
  function booth() {   // a round ticket booth: a scalloped roof, a window with a shell sign
    return bake(360, 440, (g) => {
      foot(g, 180, 432, 130, 9);
      rr(g, 70, 200, 220, 232, 20); fs(g, CREAM, 7);
      rr(g, 100, 236, 160, 100, 18); fs(g, AQUAL, 6);
      rr(g, 90, 336, 180, 20, 8); fs(g, WOOD, 5);
      rr(g, 70, 380, 220, 52, 14); fs(g, TEAL, 6);
      g.beginPath(); g.moveTo(40, 210); g.quadraticCurveTo(180, 40, 320, 210); g.closePath(); fs(g, CORAL, 7);
      g.beginPath(); g.moveTo(40, 210); for (let k = 0; k < 6; k++) g.arc(63 + k * 46.7, 210, 23.3, Math.PI, 0, true); g.closePath(); fs(g, YEL, 6);
      circ(g, 180, 92, 16); fs(g, YEL, 5);
      words(g, "Tickets", 180, 406, 190, 30);
    });
  }
  function kiosk() {   // a shaved-ice kiosk: a little cart with an umbrella roof and three cones of shaved ice
    return bake(400, 420, (g) => {
      foot(g, 200, 412, 160, 9);
      for (const x of [110, 290]) { circ(g, x, 380, 26); fs(g, "#8f9ab0", 6); circ(g, x, 380, 9); fs(g, CREAM, 4); }
      rr(g, 60, 240, 280, 140, 16); fs(g, PINK, 7);
      rr(g, 80, 262, 240, 40, 12); fs(g, CREAM, 5);
      words(g, "Shaved ice", 200, 284, 220, 30, PINKD);
      g.beginPath(); g.moveTo(196, 240); g.lineTo(196, 110); g.lineTo(206, 110); g.lineTo(206, 240); g.closePath(); fs(g, CREAM, 4);
      g.beginPath(); g.moveTo(40, 130); g.quadraticCurveTo(200, 0, 360, 130); g.closePath(); fs(g, TEAL, 7);
      g.beginPath(); g.moveTo(40, 130); for (let k = 0; k < 5; k++) g.quadraticCurveTo(72 + k * 64, 150, 104 + k * 64, 130); g.lineTo(200, 40); g.closePath(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      const C = [["#ff7aa0", "#ffd0dc"], ["#7ac8ff", "#d6eeff"], ["#ffd45e", "#fff0b8"]];
      for (let k = 0; k < 3; k++) { const x = 140 + k * 60; g.beginPath(); g.moveTo(x - 16, 226); g.lineTo(x + 16, 226); g.lineTo(x, 262); g.closePath(); fs(g, "#f3d29a", 4);
        g.beginPath(); g.arc(x, 222, 20, Math.PI, 0); g.closePath(); fs(g, C[k][0], 4); ell(g, x - 6, 212, 6, 4); g.fillStyle = C[k][1]; g.fill(); }
    });
  }
  function signBoard(top, bottom, col) {   // a sign on two posts, a wave along its top
    return bake(380, 300, (g) => {
      foot(g, 190, 292, 140, 8);
      for (const x of [110, 270]) { rr(g, x - 10, 150, 20, 146, 6); fs(g, WOOD, 5); }
      rr(g, 30, 40, 320, 150, 26); fs(g, col || TEAL, 7);
      g.beginPath(); g.moveTo(30, 70); for (let k = 0; k < 5; k++) g.quadraticCurveTo(62 + k * 64, 40 + (k % 2 ? 14 : -10), 94 + k * 64, 60); g.lineTo(350, 66); g.lineTo(350, 66); g.strokeStyle = CREAM; g.lineWidth = 6; g.stroke();
      words(g, top, 190, bottom ? 100 : 116, 300, 58);
      if (bottom) words(g, bottom, 190, 154, 300, 40);
    });
  }
  function levelSign(n) {   // a round level marker on a post: a gold disc, the level number in a tower shape
    return bake(220, 320, (g) => {
      foot(g, 110, 312, 50, 6);
      rr(g, 100, 150, 20, 166, 6); fs(g, CREAM, 5);
      circ(g, 110, 110, 92); fs(g, YEL, 7);
      circ(g, 110, 110, 70); fs(g, CORAL, 5);
      words(g, String(n + 2), 110, 104, 100, 84);
      words(g, "up!", 110, 160, 90, 26, CREAM);
    });
  }
  function shroom(v) {   // a mushroom fountain: a chunky stalk, a big domed cap with spots (the water rains off its rim live)
    const cap = v ? CORAL : LILAC, capD = v ? CORALD : LILACD;
    return bake(420, 460, (g) => {
      foot(g, 210, 450, 150, 10);
      ell(g, 210, 446, 140, 14); fs(g, AQUA, 5);
      rr(g, 176, 180, 68, 268, 30); fs(g, CREAM, 7);
      g.beginPath(); g.moveTo(230, 200); g.quadraticCurveTo(240, 320, 232, 440); g.strokeStyle = "rgba(122,78,50,.25)"; g.lineWidth = 8; g.stroke();
      g.beginPath(); g.moveTo(20, 200); g.quadraticCurveTo(210, -60, 400, 200); g.quadraticCurveTo(210, 236, 20, 200); g.closePath(); fs(g, cap, 8);
      g.beginPath(); g.moveTo(40, 196); g.quadraticCurveTo(210, 226, 380, 196); g.strokeStyle = capD; g.lineWidth = 10; g.stroke();
      for (const [x, y, r] of [[130, 120, 26], [250, 90, 30], [320, 150, 20], [90, 170, 16], [200, 160, 18]]) { ell(g, x, y, r, r * 0.8); fs(g, CREAM, 4); }
    });
  }
  const SHR = { w: 420, h: 460, rim: [40, 380], y: 202 };
  function floatArt(v) {   // pool floats: 0 a pink donut with sprinkles, 1 a watermelon slice, 2 a yellow star, 3 a blue ring, 4 a beach ball
    return bake(260, 170, (g) => {
      ell(g, 130, 140, 120, 22); g.fillStyle = "rgba(255,255,255,.55)"; g.fill();   // the ripple it sits in
      if (v === 0 || v === 3) {
        const c = v ? "#7ac8ff" : "#ffb3c8", d = v ? "#4fa8e8" : "#f58fae";
        ell(g, 130, 110, 110, 52); ell(g, 130, 104, 44, 18); g.fillStyle = c; g.fill("evenodd"); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
        g.beginPath(); g.ellipse(130, 120, 106, 44, 0, 0.15, Math.PI - 0.15); g.strokeStyle = d; g.lineWidth = 8; g.stroke();
        ell(g, 130, 104, 44, 18); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
        if (!v) { const SC = ["#ffffff", "#7ac8ff", "#ffd45e", "#9fe6b8"]; for (let k = 0; k < 14; k++) { const a = k * 0.45 + 0.2, x = 130 + Math.cos(a) * 78, y = 100 + Math.sin(a) * 30 - 6; if (Math.sin(a) > 0.6) continue; g.save(); g.translate(x, y); g.rotate(a * 2); rr(g, -8, -3, 16, 6, 3); g.fillStyle = SC[k % 4]; g.fill(); g.restore(); } }
        else for (const a of [0.6, 2.5, 3.9, 5.6]) { const x = 130 + Math.cos(a) * 78, y = 106 + Math.sin(a) * 34; rr(g, x - 10, y - 12, 20, 24, 6); fs(g, CREAM, 3); }
      } else if (v === 1) {
        g.beginPath(); g.moveTo(24, 92); g.quadraticCurveTo(130, 190, 236, 92); g.closePath(); fs(g, "#7fd36a", 6);
        g.beginPath(); g.moveTo(40, 92); g.quadraticCurveTo(130, 170, 220, 92); g.closePath(); fs(g, "#fffaf0", 0);
        g.beginPath(); g.moveTo(50, 92); g.quadraticCurveTo(130, 160, 210, 92); g.closePath(); fs(g, "#ff6f7e", 0);
        g.beginPath(); g.moveTo(24, 92); g.lineTo(236, 92); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
        for (let k = 0; k < 6; k++) { ell(g, 80 + k * 20, 110 + (k % 2) * 10, 4, 7); g.fillStyle = "#5a3a2a"; g.fill(); }
      } else if (v === 2) {
        g.save(); g.translate(130, 110); g.scale(1, 0.5); A.star(g, 0, 0, 100, 48); fs(g, YEL, 10); A.star(g, 0, 0, 64, 30); g.strokeStyle = YELD; g.lineWidth = 10; g.stroke(); g.restore();
        g.save(); g.translate(130, 122); g.scale(1, 0.5); g.beginPath(); g.ellipse(0, 0, 100, 20, 0, 0, Math.PI); g.restore(); g.strokeStyle = YELD; g.lineWidth = 6; g.stroke();
      } else {
        circ(g, 130, 86, 66); fs(g, CREAM, 6);
        const BC = [CORAL, "#7ac8ff", YEL];
        for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(130, 20); g.quadraticCurveTo(130 + (k - 1) * 110 + 40, 86, 130, 152); g.quadraticCurveTo(130 + (k - 1) * 110 - 10, 86, 130, 20); g.closePath(); g.fillStyle = BC[k]; g.fill(); }
        circ(g, 130, 86, 66); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); circ(g, 130, 30, 9); fs(g, CREAM, 3);
      }
    });
  }
  function jetBase() {   // a splash-pad jet: a little round brass nozzle set in a ring of tiles
    return bake(160, 60, (g) => { ell(g, 80, 40, 70, 16); fs(g, "#bfe6f0", 4); ell(g, 80, 36, 22, 8); fs(g, YEL, 4); });
  }
  function startGate() {   // the slide's start gate over the launch deck: two posts, a wave-topped board, "Big Drop!"
    return bake(1500, 760, (g) => {
      for (const x of [140, 1360]) { rr(g, x - 40, 200, 80, 560, 18); fs(g, TEAL, 9); for (let y = 280; y < 740; y += 110) { rr(g, x - 40, y, 80, 22, 8); g.fillStyle = CREAM; g.fill(); } }
      rr(g, 60, 70, 1380, 220, 60); fs(g, CORAL, 10);
      g.beginPath(); g.moveTo(80, 120); for (let k = 0; k < 10; k++) g.quadraticCurveTo(140 + k * 134, 80 + (k % 2 ? 30 : -20), 210 + k * 134, 110); g.strokeStyle = CREAM; g.lineWidth = 10; g.stroke();
      words(g, "BIG DROP!", 750, 196, 1100, 140);
      for (const x of [280, 1220]) { A.star(g, x, 190, 44, 20); fs(g, YEL, 6); }
    }, 1);
  }
  function parkGate() {   // the park's entrance arch: two shell-topped towers, a big wave-shaped sign, a seashell on top
    return bake(1700, 980, (g) => {
      for (const x of [170, 1530]) {
        rr(g, x - 110, 320, 220, 660, 30); fs(g, CREAM, 10);
        for (let y = 380; y < 960; y += 120) { rr(g, x - 110, y, 220, 34, 10); g.fillStyle = AQUAL; g.fill(); }
        rr(g, x - 110, 320, 220, 660, 30); fs(g, null, 10);
        circ(g, x, 440, 50); fs(g, AQUA, 8);
        g.beginPath(); g.moveTo(x - 140, 330); g.quadraticCurveTo(x, 170, x + 140, 330); g.closePath(); fs(g, CORAL, 9);
        for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(x + k * 52, 326); g.quadraticCurveTo(x + k * 26, 240, x, 220); g.strokeStyle = CORALD; g.lineWidth = 7; g.stroke(); }
      }
      g.beginPath(); g.moveTo(170, 340); g.quadraticCurveTo(850, 40, 1530, 340); g.lineTo(1530, 470); g.quadraticCurveTo(850, 230, 170, 470); g.closePath(); fs(g, TEAL, 12);
      g.beginPath(); g.moveTo(220, 380); g.quadraticCurveTo(850, 110, 1480, 380); g.strokeStyle = CREAM; g.lineWidth = 9; g.stroke();
      g.save(); g.translate(850, 290); words(g, "Splash Slide Park", 0, 0, 1000, 104); g.restore();
      // the seashell on top
      g.beginPath(); g.moveTo(850, 40); g.quadraticCurveTo(720, 70, 740, 170); g.lineTo(960, 170); g.quadraticCurveTo(980, 70, 850, 40); g.closePath(); fs(g, PINK, 9);
      for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(850, 52); g.lineTo(850 + k * 44, 166); g.strokeStyle = PINKD; g.lineWidth = 6; g.stroke(); }
      rr(g, 790, 160, 120, 30, 12); fs(g, PINKD, 7);
    }, 1);
  }
  // a slide tube arc over the tower ramp: out of the tower wall on the right, up over the road, and away down past the
  // railing on the left (three colours), with a ring band now and then and a shine along it
  const ARCC = [[YEL, YELD], [LILAC, LILACD], [GREEN, "#5dbb52"]];
  function slideArc(v) {
    const [c, d] = ARCC[v];
    return bake(1700, 1000, (g) => {
      const path = () => { g.beginPath(); g.moveTo(1590, 560); g.bezierCurveTo(1270, 40, 400, 20, 160, 600); g.quadraticCurveTo(110, 800, 110, 1000); };
      path(); g.strokeStyle = O; g.lineWidth = 130; g.stroke();
      path(); g.strokeStyle = c; g.lineWidth = 112; g.stroke();
      g.beginPath(); g.moveTo(1550, 520); g.bezierCurveTo(1260, 20, 420, 4, 190, 560); g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 18; g.stroke();
      g.beginPath(); g.moveTo(1600, 610); g.bezierCurveTo(1290, 110, 420, 80, 140, 650); g.strokeStyle = d; g.lineWidth = 20; g.stroke();
      // the ring bands round the tube
      for (const [x, y, a] of [[1460, 280, -1.0], [1120, 116, -0.35], [700, 110, 0.3], [330, 330, 0.95]]) { g.save(); g.translate(x, y); g.rotate(a); rr(g, -14, -64, 28, 128, 10); fs(g, CREAM, 7); g.restore(); }
      // a bracket into the tower wall (right) and a steel prop under the far end (left), down to the ground
      rr(g, 1550, 500, 90, 140, 16); fs(g, CREAM, 8);
    }, 1);
  }
  function loopSlide() {   // a looping slide on stilts beside the lazy river: a tall frame, a loop, a run-out into a pool
    return bake(1400, 1200, (g) => {
      foot(g, 700, 1186, 600, 14);
      ell(g, 1040, 1150, 300, 46); fs(g, POOL, 9); ell(g, 1040, 1144, 240, 30); g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = 8; g.stroke();
      for (const x of [220, 400, 600, 760]) { rr(g, x - 18, 300 + (x - 220) * 0.4, 36, 900 - (x - 220) * 0.4, 10); fs(g, STEEL, 7); }
      g.beginPath(); g.moveTo(220, 470); g.lineTo(760, 690); g.moveTo(220, 760); g.lineTo(760, 960); g.strokeStyle = STEELD; g.lineWidth = 14; g.stroke();
      rr(g, 120, 220, 220, 260, 20); fs(g, CREAM, 9);
      g.beginPath(); g.moveTo(100, 236); g.quadraticCurveTo(230, 120, 360, 236); g.closePath(); fs(g, CORAL, 9);
      const tube = (w, col) => { g.beginPath(); g.moveTo(320, 420); g.bezierCurveTo(600, 460, 900, 200, 860, 380); g.bezierCurveTo(830, 560, 560, 520, 640, 380); g.bezierCurveTo(720, 260, 980, 600, 900, 820); g.quadraticCurveTo(860, 1000, 1000, 1130); g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
      tube(104, O); tube(86, ORANGE); tube(14, "rgba(255,255,255,.55)");
    }, 1);
  }
  // THE SPLASH FORT: two chunky towers either side of the road joined by a deck high over it, chutes down the towers'
  // outsides into pools, a pivot frame on top (the bucket hangs in it, drawn live)
  const FORT = { w: 1600, h: 1500, piv: [800, 250], bucket: 640 };
  function fort() {
    return bake(FORT.w, FORT.h, (g) => {
      for (const sd of [-1, 1]) {
        const x = 800 + sd * 560;
        ell(g, x + sd * 40, 1462, 140, 26); fs(g, POOL, 8);
        rr(g, x - 150, 620, 300, 850, 26); fs(g, sd < 0 ? CREAM : "#fff3dc", 10);
        for (const y of [760, 1200]) { rr(g, x - 150, y, 300, 60, 12); g.fillStyle = sd < 0 ? TEAL : CORAL; g.fill(); }
        rr(g, x - 150, 620, 300, 850, 26); fs(g, null, 10);
        rr(g, x - 70, 840, 140, 170, 60); fs(g, AQUA, 8);
        // the chute down its outside (the water runs down it live)
        g.beginPath(); g.moveTo(x + sd * 130, 640); g.quadraticCurveTo(x + sd * 240, 900, x + sd * 170, 1430); g.strokeStyle = O; g.lineWidth = 72; g.stroke(); g.strokeStyle = YEL; g.lineWidth = 56; g.stroke();
        // the roof: a peaked coral cap with a flag pole
        g.beginPath(); g.moveTo(x - 180, 630); g.lineTo(x, 470); g.lineTo(x + 180, 630); g.closePath(); fs(g, CORAL, 10);
        g.beginPath(); g.moveTo(x, 470); g.lineTo(x, 380); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
        g.beginPath(); g.moveTo(x, 384); g.lineTo(x + sd * 70, 404); g.lineTo(x, 424); g.closePath(); fs(g, YEL, 6);
      }
      // the deck between them, high over the road, with a railing and the "Splash Fort" board
      rr(g, 220, 560, 1160, 90, 24); fs(g, WOOD, 10);
      for (let x = 260; x <= 1340; x += 60) { g.beginPath(); g.moveTo(x, 562); g.lineTo(x, 500); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); }
      rr(g, 230, 486, 1140, 24, 10); fs(g, TEAL, 7);
      rr(g, 520, 650, 560, 110, 40); fs(g, TEAL, 10);
      words(g, "Splash Fort", 800, 706, 500, 70);
      // the bucket's frame: two legs up from the deck, a crossbar with the pivot
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(800 + sd * 300, 500); g.lineTo(800 + sd * 200, 230); g.strokeStyle = O; g.lineWidth = 46; g.stroke(); g.strokeStyle = STEEL; g.lineWidth = 32; g.stroke(); }
      rr(g, 560, 210, 480, 44, 18); fs(g, STEEL, 9);
      circ(g, 800, 250, 26); fs(g, YEL, 7);
      // a wide funnel roof under the bucket that splits the water to the two chutes
      g.beginPath(); g.moveTo(420, 500); g.quadraticCurveTo(800, 400, 1180, 500); g.lineTo(1180, 520); g.quadraticCurveTo(800, 440, 420, 520); g.closePath(); fs(g, YEL, 8);
    }, 1);
  }
  function bucket(level) {   // the giant bucket (its water level baked in 4 steps), handle at the top, hung by the pivot
    return bake(440, 400, (g) => {
      g.beginPath(); g.moveTo(40, 80); g.lineTo(400, 80); g.lineTo(350, 380); g.lineTo(90, 380); g.closePath(); fs(g, ORANGE, 10);
      g.save(); g.beginPath(); g.moveTo(40, 80); g.lineTo(400, 80); g.lineTo(350, 380); g.lineTo(90, 380); g.closePath(); g.clip();
      g.fillStyle = ORANGED; g.fillRect(260, 80, 200, 320);
      for (const y of [150, 300]) { g.fillStyle = YEL; g.fillRect(0, y, 440, 26); }
      g.restore();
      g.beginPath(); g.moveTo(40, 80); g.lineTo(400, 80); g.lineTo(350, 380); g.lineTo(90, 380); g.closePath(); fs(g, null, 10);
      ell(g, 220, 80, 182, 34); fs(g, "#ffc08a", 8);
      ell(g, 220, 82, 160, 24); fs(g, "#e9a26a", 5);
      if (level > 0) { const k = 0.45 + level * 0.18; ell(g, 220, 82 + (1 - k) * 18, 160 * k, 24 * k); fs(g, POOL, 4); ell(g, 200, 80 + (1 - k) * 18, 56 * k, 7 * k); g.fillStyle = "rgba(255,255,255,.7)"; g.fill(); }
      g.beginPath(); g.moveTo(52, 80); g.quadraticCurveTo(220, -30, 388, 80); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = STEEL; g.lineWidth = 8; g.stroke();
    });
  }
  function waveHouse() {   // the wave machine house at the far end of the wave pool: a long low building, a wave sign, vents
    return bake(1300, 720, (g) => {
      foot(g, 650, 706, 600, 12);
      rr(g, 80, 260, 1140, 450, 24); fs(g, CREAM, 10);
      for (let k = 0; k < 6; k++) { rr(g, 150 + k * 170, 470, 110, 200, 30); fs(g, AQUA, 7); for (let y = 500; y < 660; y += 36) { g.beginPath(); g.moveTo(160 + k * 170, y); g.lineTo(250 + k * 170, y); g.strokeStyle = AQUAD; g.lineWidth = 6; g.stroke(); } }
      g.beginPath(); g.moveTo(50, 270); g.lineTo(650, 120); g.lineTo(1250, 270); g.closePath(); fs(g, TEAL, 10);
      rr(g, 360, 300, 580, 130, 40); fs(g, CORAL, 9);
      words(g, "Wave Pool", 650, 366, 520, 84);
      g.beginPath(); g.moveTo(420, 418); for (let k = 0; k < 5; k++) g.quadraticCurveTo(460 + k * 96, 400 + (k % 2 ? 26 : -10), 500 + k * 96, 418); g.strokeStyle = CREAM; g.lineWidth = 7; g.stroke();
    }, 1);
  }
  function chair() {   // a tall lifeguard chair on a little round platform, a red-and-cream life ring, a shade umbrella
    return bake(300, 560, (g) => {
      ell(g, 150, 540, 120, 18); fs(g, CREAM, 6);
      for (const [x0, x1] of [[60, 110], [240, 190]]) { g.beginPath(); g.moveTo(x0, 536); g.lineTo(x1, 250); g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 12; g.stroke(); }
      for (let k = 0; k < 4; k++) { const y = 480 - k * 60, p = (536 - y) / 286; g.beginPath(); g.moveTo(lerp(60, 110, p), y); g.lineTo(lerp(240, 190, p), y); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 6; g.stroke(); }
      rr(g, 90, 220, 120, 40, 10); fs(g, WOOD, 7);
      rr(g, 100, 160, 100, 64, 12); fs(g, CREAM, 7);
      circ(g, 150, 330, 40); circ(g, 150, 330, 20); g.fillStyle = CORAL; g.fill("evenodd"); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); circ(g, 150, 330, 20); g.stroke();
      for (const a of [0.3, 1.9, 3.5, 5.1]) { g.save(); g.translate(150 + Math.cos(a) * 30, 330 + Math.sin(a) * 30); g.rotate(a); g.fillStyle = CREAM; g.fillRect(-6, -10, 12, 20); g.restore(); }
      g.beginPath(); g.moveTo(150, 160); g.lineTo(150, 70); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      g.beginPath(); g.moveTo(40, 90); g.quadraticCurveTo(150, -20, 260, 90); g.closePath(); fs(g, YEL, 7);
    });
  }
  function vortexIsle() {   // the plughole: a little round fountain island in the middle of the whirlpool, its spout live
    return bake(520, 260, (g) => {
      ell(g, 260, 210, 250, 44); g.fillStyle = "rgba(40,120,160,.35)"; g.fill();
      ell(g, 260, 196, 200, 36); fs(g, CREAM, 8);
      ell(g, 260, 186, 150, 26); fs(g, AQUA, 6);
      rr(g, 236, 130, 48, 60, 14); fs(g, YEL, 6);
      ell(g, 260, 132, 34, 10); fs(g, YELD, 5);
    });
  }
  // THE SLIDE TOWER, far off (baked low-res; it is only ever seen far): a tall cream and teal tower, a red cap and flag,
  // the spiral ramp round it, slide tubes tangling down round it in four colours, splash pools at its foot
  const TWR = { w: 900, h: 1700 };
  function towerFar() {
    return bake(TWR.w, TWR.h, (g) => {
      const C = 450;
      ell(g, C, 1640, 420, 60); fs(g, POOL, 8);
      ell(g, C, 1630, 340, 40); g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = 8; g.stroke();
      rr(g, C - 150, 200, 300, 1440, 30); fs(g, CREAM, 10);
      g.save(); rr(g, C - 150, 200, 300, 1440, 30); g.clip();
      for (let y = 300; y < 1640; y += 180) { g.fillStyle = TEAL; g.fillRect(C - 160, y, 320, 70); }
      g.fillStyle = "rgba(120,80,60,.12)"; g.fillRect(C + 60, 200, 100, 1440);
      g.restore(); rr(g, C - 150, 200, 300, 1440, 30); fs(g, null, 10);
      for (let y = 420; y < 1600; y += 180) { circ(g, C - 60, y, 24); fs(g, AQUAL, 6); circ(g, C + 60, y + 90, 24); fs(g, AQUAL, 6); }
      // the spiral ramp (our road) wrapping round it, with its railing
      for (let k = 0; k < 6; k++) { const y = 1520 - k * 220; g.beginPath(); g.moveTo(C - 230, y + 70); g.quadraticCurveTo(C, y + 140, C + 230, y - 40); g.strokeStyle = O; g.lineWidth = 40; g.stroke(); g.strokeStyle = "#f7e4c6"; g.lineWidth = 26; g.stroke(); g.strokeStyle = CREAM; g.lineWidth = 6; g.beginPath(); g.moveTo(C - 230, y + 52); g.quadraticCurveTo(C, y + 120, C + 230, y - 58); g.stroke(); }
      // the tangled slides: four tubes looping down round it
      const tube = (pts, col) => { for (const [w, c] of [[64, O], [50, col], [10, "rgba(255,255,255,.55)"]]) { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let k = 2; k < pts.length; k += 6) g.bezierCurveTo(pts[k], pts[k + 1], pts[k + 2], pts[k + 3], pts[k + 4], pts[k + 5]); g.strokeStyle = c; g.lineWidth = w; g.stroke(); } };
      tube([C + 140, 300, C + 420, 360, C + 400, 640, C + 200, 700, C - 40, 760, C - 420, 740, C - 400, 1000, C - 380, 1240, C - 60, 1300, C + 240, 1560], YEL);
      tube([C - 140, 380, C - 440, 440, C - 400, 760, C - 160, 820, C + 160, 880, C + 430, 980, C + 380, 1240, C + 340, 1440, C + 80, 1520, C - 200, 1600], CORAL);
      tube([C + 140, 560, C + 360, 600, C + 360, 820, C + 160, 860, C + 360, 1020, C + 440, 1300, C + 360, 1580], LILAC);
      tube([C - 140, 900, C - 380, 940, C - 400, 1180, C - 200, 1220, C - 420, 1380, C - 440, 1560, C - 300, 1610], GREEN);
      // the cap: a red dome with a scalloped hem, a flag on top
      g.beginPath(); g.moveTo(C - 190, 210); g.quadraticCurveTo(C, 30, C + 190, 210); g.closePath(); fs(g, CORAL, 10);
      g.beginPath(); g.moveTo(C - 190, 210); for (let k = 0; k < 6; k++) g.arc(C - 158 + k * 63.3, 210, 31.7, Math.PI, 0, true); g.closePath(); fs(g, YEL, 8);
      g.beginPath(); g.moveTo(C, 100); g.lineTo(C, 10); g.strokeStyle = O; g.lineWidth = 10; g.stroke();
      g.beginPath(); g.moveTo(C, 14); g.lineTo(C + 90, 36); g.lineTo(C, 60); g.closePath(); fs(g, TEAL, 7);
    }, 1);
  }

  // ---------- the sky ----------
  let sky = null;
  function bakeSky(W, H, horizon, DPR) {
    const SC = window.SCENE.parts, w = Math.max(1000, Math.round(W * 1.3)), h = Math.round(H * 0.3);
    const grad = A.bake((W + 40) * DPR, (horizon + 40) * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, (horizon + 40) * DPR);
      gr.addColorStop(0, "#3a9be8"); gr.addColorStop(0.45, "#6cc2f2"); gr.addColorStop(0.8, "#b8e9f6"); gr.addColorStop(1, "#fff3d6");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, (horizon + 40) * DPR);
    }, 1);
    const layer = (top, fill, line, extra, lw) => A.bake(w * DPR, h * DPR, (c) => {
      c.scale(DPR, DPR); c.lineJoin = "round"; c.lineCap = "round";
      c.beginPath(); c.moveTo(0, h + 2); for (let x = 0; x <= w; x += 4) c.lineTo(x, top(x)); c.lineTo(w, h + 2); c.closePath(); c.fillStyle = fill; c.fill();
      if (extra) { c.save(); c.clip(); extra(c); c.restore(); }
      c.beginPath(); for (let x = -4; x <= w + 4; x += 4) c.lineTo(x, top(x)); c.strokeStyle = line; c.lineWidth = lw || 2; c.stroke();
    }, 1);
    const TAU = Math.PI * 2;
    // far: soft blue-green hills
    const farTop = (x) => h * 0.5 - (Math.sin(x / w * TAU * 2 + 0.6) * 0.5 + 0.5) * h * 0.2 - (Math.sin(x / w * TAU * 5) * 0.5 + 0.5) * h * 0.06;
    const far = layer(farTop, "#a9dcc6", "rgba(90,130,120,.4)");
    // mid: green hills with the park's other slides looping over them (little tubes on frames) and cabana roofs
    seed = 17;
    const midTop = (x) => h * 0.72 - (Math.sin(x / w * TAU * 3 + 2) * 0.5 + 0.5) * h * 0.12;
    const mid = layer(midTop, "#8fd47a", "rgba(70,120,60,.55)", (c) => {
      for (let k = 0; k < 7; k++) {   // a little slide: a frame and a looping tube
        const x = (k + 0.3 + rnd() * 0.4) * w / 7, y = midTop(x) + 2, s = h * (0.12 + rnd() * 0.08), col = [YEL, CORAL, LILAC, TEAL, ORANGE][k % 5];
        c.fillStyle = "#cfe6ee"; c.fillRect(x - s * 0.06, y - s * 1.3, s * 0.12, s * 1.3);
        c.beginPath(); c.moveTo(x, y - s * 1.3); c.bezierCurveTo(x + s * 0.9, y - s * 1.5, x + s * 0.9, y - s * 0.5, x + s * 0.3, y - s * 0.6); c.bezierCurveTo(x - s * 0.3, y - s * 0.7, x + s * 0.4, y, x + s * 1.1, y);
        c.strokeStyle = "rgba(122,78,50,.6)"; c.lineWidth = s * 0.16; c.stroke(); c.strokeStyle = col; c.lineWidth = s * 0.1; c.stroke();
      }
    }, 2);
    // near: a low hedge band with palms and cabana roofs peeking over
    const nearTop = (x) => h * 0.9 + Math.sin(x / w * TAU * 6 + 1) * h * 0.02;
    const near = layer(nearTop, "#6fc46a", O, null, 2);
    const nc = near.getContext("2d"); nc.setTransform(DPR, 0, 0, DPR, 0, 0); nc.lineJoin = "round"; nc.lineCap = "round";
    let nearMin = h;
    for (let x = 30; x < w - 30; x += 70 + rnd() * 90) {
      const y = nearTop(x) + 2, s = h * (0.08 + rnd() * 0.05);
      nearMin = Math.min(nearMin, y - s * 1.6);
      if (rnd() < 0.5) {   // a palm
        nc.beginPath(); nc.moveTo(x, y); nc.quadraticCurveTo(x + s * 0.2, y - s * 0.7, x + s * 0.1, y - s * 1.3); nc.strokeStyle = O; nc.lineWidth = 3.4; nc.stroke(); nc.strokeStyle = "#d9a46a"; nc.lineWidth = 1.8; nc.stroke();
        for (let k = 0; k < 5; k++) { const a = Math.PI + 0.3 + k * 0.62; nc.beginPath(); nc.moveTo(x + s * 0.1, y - s * 1.3); nc.quadraticCurveTo(x + s * 0.1 + Math.cos(a) * s * 0.4, y - s * 1.55 + Math.sin(a) * s * 0.2, x + s * 0.1 + Math.cos(a) * s * 0.7, y - s * 1.2 + Math.abs(Math.cos(a)) * s * 0.2); nc.strokeStyle = O; nc.lineWidth = 4.4; nc.stroke(); nc.strokeStyle = LEAF; nc.lineWidth = 2.6; nc.stroke(); }
      } else {   // a cabana roof
        nc.beginPath(); nc.moveTo(x - s * 0.7, y - s * 0.3); nc.lineTo(x, y - s * 0.9); nc.lineTo(x + s * 0.7, y - s * 0.3); nc.closePath(); nc.fillStyle = [CORAL, TEAL, YEL][(rnd() * 3) | 0]; nc.fill(); nc.strokeStyle = O; nc.lineWidth = 1.8; nc.stroke();
        nc.fillStyle = CREAM; nc.fillRect(x - s * 0.5, y - s * 0.3, s, s * 0.3); nc.strokeRect(x - s * 0.5, y - s * 0.3, s, s * 0.3);
      }
    }
    const hh = Math.round(H * 0.12), haze = A.bake((W + 40) * DPR, hh * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, hh * DPR);
      gr.addColorStop(0, "rgba(240,252,255,0)"); gr.addColorStop(0.4, "rgba(240,252,255,.5)"); gr.addColorStop(1, "rgba(240,252,255,0)");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, hh * DPR);
    }, 1);
    const span = (f, k) => { let v = k > 0 ? -1e9 : 1e9; for (let x = 0; x <= w; x += 3) v = k > 0 ? Math.max(v, f(x)) : Math.min(v, f(x)); return v; };
    const crop = (c, y0, y1) => {
      y0 = Math.max(0, Math.floor(y0 - 3)); y1 = Math.min(h, Math.ceil(y1 + 3));
      const out = A.mk(c.width, (y1 - y0) * DPR); out.getContext("2d").drawImage(c, 0, -y0 * DPR); return { img: out, y: y0, h: y1 - y0 };
    };
    const layers = [crop(far, span(farTop, -1), h), crop(mid, span(midTop, -1) - h * 0.32, h), crop(near, Math.min(nearMin, span(nearTop, -1)), h)];
    // the park far below (seen from up the tower): lawns, paths, pools with white rims, umbrellas and loungers, rows
    // getting bigger towards the bottom of the view; it tiles side to side
    const pw = w, ph = Math.round(H * 0.62);
    const pano = A.bake(pw * DPR, ph * DPR, (c) => {
      c.scale(DPR, DPR); c.lineJoin = "round";
      c.fillStyle = "#94d77a"; c.fillRect(0, 0, pw, ph);
      seed = 29;
      for (let r = 0; r < 9; r++) {
        const y0 = ph * Math.pow(r / 9, 1.5), y1 = ph * Math.pow((r + 1) / 9, 1.5), k = 0.14 + (r / 9) * 0.42, hgt = y1 - y0;
        if (r % 3 === 1) { c.fillStyle = "#f3e3c4"; for (let x = 0; x < pw; x += (300 + rnd() * 400) * k) { const L = (120 + rnd() * 200) * k; c.fillRect(x, y0 + hgt * (0.3 + rnd() * 0.4), L, Math.max(1, 3 * k)); } }   // bits of path
        for (let x = rnd() * 60 * k; x < pw; x += (70 + rnd() * 120) * k) {
          const q = rnd();
          if (q < 0.4) {   // a pool
            const pwid = (50 + rnd() * 90) * k, phh = pwid * 0.3;
            const py = y0 + hgt * (0.2 + rnd() * 0.6); c.beginPath(); c.ellipse(x + pwid / 2, py, pwid / 2 + 3 * k, phh / 2 + 2 * k, 0, 0, Math.PI * 2); c.fillStyle = CREAM; c.fill();
            c.beginPath(); c.ellipse(x + pwid / 2, py, pwid / 2, phh / 2, 0, 0, Math.PI * 2); c.fillStyle = POOL; c.fill(); c.strokeStyle = "rgba(122,78,50,.35)"; c.lineWidth = 1; c.stroke();
            c.fillStyle = "rgba(255,255,255,.55)"; c.fillRect(x + pwid * 0.3, py - phh * 0.15, pwid * 0.3, Math.max(1, phh * 0.12));
          } else if (q < 0.75) {   // umbrellas
            for (let u = 0; u < 3; u++) { c.beginPath(); c.arc(x + u * 14 * k, y0 + hgt * (0.7 + (u % 2) * 0.12), 5 * k, 0, Math.PI * 2); c.fillStyle = [CORAL, YEL, TEAL, LILAC][(u + r) % 4]; c.fill(); c.strokeStyle = "rgba(122,78,50,.4)"; c.lineWidth = 1; c.stroke(); }
          } else {   // a palm from above: a star of fronds
            c.beginPath(); for (let a = 0; a < 6; a++) { const aa = a * 1.047; c.moveTo(x, y0 + hgt * 0.75); c.lineTo(x + Math.cos(aa) * 9 * k, y0 + hgt * 0.75 + Math.sin(aa) * 5 * k); }
            c.strokeStyle = LEAFD; c.lineWidth = 3 * k; c.stroke();
          }
        }
      }
    }, 1);
    sky = { key: W + "x" + H + "x" + DPR, grad, layers, w, h, haze, hh, pano, pw, ph,
      sun: SC.sunArt(H * 0.4 * DPR / 200),
      clouds: [0, 1, 2, 3].map((k) => { const cw = W * [0.11, 0.14, 0.18, 0.23][k]; return { img: SC.cloudArt(k % 2, cw * DPR / 240), w: cw }; }) };
  }
  const px = (v, D) => Math.round(v * D) / D;
  function drawSky(g, W, H, horizon, skyX, t, DPR) {
    now = performance.now() / 1000; DPRn = DPR;
    if (!sky || sky.key !== W + "x" + H + "x" + DPR) bakeSky(W, H, horizon, DPR);
    const R = window.__racer, me = R && R.player && R.player();
    if (me && TR) { const s = TR.at(me.z); alt = Math.abs(s.alt - alt) > 0.25 ? s.alt : alt + (s.alt - alt) * 0.05; }
    g.drawImage(sky.grad, 0, 0, sky.grad.width, (horizon + 20) * DPR, -20, -20, W + 40, horizon + 20);
    const sr = H * 0.2, sunX = mod(W * 0.82 - skyX * 0.05, W * 1.6) - W * 0.3;
    g.drawImage(sky.sun, px(sunX - sr, DPR), px(horizon * 0.26 - sr, DPR), sky.sun.width / DPR, sky.sun.height / DPR);
    for (let i = 0; i < 5; i++) {   // puffy clouds; up the tower the nearer ones sink down past you
      const farC = i < 3, cl = sky.clouds[farC ? i % 2 : 2 + (i % 2)], cw = cl.w, sp = farC ? 0.05 : 0.12;
      const x = mod(i * W * 0.53 + 60 - skyX * sp + t * (farC ? 3 : 6), W + cw * 2) - cw;
      const y = horizon * (farC ? 0.06 + (i % 3) * 0.1 : 0.05 + (i % 2) * 0.16) + alt * horizon * (farC ? 0.3 : 0.7);
      g.globalAlpha = farC ? 0.92 : 1; g.drawImage(cl.img, px(x, DPR), px(y, DPR), cl.img.width / DPR, cl.img.height / DPR);
    }
    g.globalAlpha = 1;
    window.SCENE.kit.birds(g, W, H, horizon + alt * horizon * 0.4, t, skyX, 2, "rgba(80,90,120,.6)");
    const sink = alt * sky.h * 0.9, hy = horizon - sky.h + 2;
    for (let li = 0; li < 3; li++) {
      const L = sky.layers[li], spd = li === 0 ? 0.08 : li === 1 ? 0.2 : 0.4, off = px(mod(-skyX * spd, sky.w), DPR), dy = sink * (0.45 + li * 0.4);
      for (let k = -1; k <= 1; k++) { const ox = off + k * sky.w; if (ox > W || ox + sky.w < 0) continue; g.drawImage(L.img, ox, hy + L.y + dy, sky.w, L.h); }
      if (li === 1) farTower(g, W, H, horizon, t, skyX);
    }
    const vq = vortexQ();
    if (vq > 0.01) whirl(g, W, H, horizon, t, vq);
    if (vq > 0.99) return;
    if (vq > 0.01) g.globalAlpha = 1 - vq;
    if (alt > 0.02) {   // up the tower: the park far below, under the horizon (the ramp's edge and the drop show it)
      const off = px(mod(-skyX * 0.5, sky.pw), DPR), y0 = horizon + sink * 0.2;
      g.fillStyle = "#94d77a"; g.fillRect(-20, horizon, W + 40, H - horizon + 20);
      for (let k = -1; k <= 1; k++) { const ox = off + k * sky.pw; if (ox > W || ox + sky.pw < 0) continue; g.drawImage(sky.pano, ox, y0, sky.pw, sky.ph); }
      if (y0 + sky.ph < H) { g.fillStyle = "#9edd84"; g.fillRect(-20, y0 + sky.ph - 1, W + 40, H - y0 - sky.ph + 2); }
      // a soft summer haze over it, thicker up high
      g.fillStyle = HAZE[Math.min(9, Math.round(alt * 9))]; g.fillRect(-20, horizon, W + 40, H - horizon + 20);
    } else { g.fillStyle = "#8fd47a"; g.fillRect(-20, horizon, W + 40, H - horizon + 20); }
    g.globalAlpha = 1;
  }
  const HAZE = []; for (let k = 0; k <= 9; k++) HAZE.push(`rgba(230,248,255,${(0.2 + k / 9 * 0.3).toFixed(3)})`);
  // how much of the view under the horizon is the whirlpool: in from the last stretch of the drop, all through the bowl
  function vortexQ() {
    const R = window.__racer, me = R && R.player && R.player(); if (!me || !TR) return 0;
    const st = TR.stretch, ci = TR.at(me.z - 840).i;
    if (ci >= st.bowl && ci < st.tube + 6) return 1;
    if (ci >= st.drop + 30 && ci < st.bowl) return (ci - st.drop - 30) / (st.bowl - st.drop - 30);
    return 0;
  }
  // THE WHIRLPOOL, under the horizon on the inside of the bowl: the water swirling round and down to the plughole,
  // rings of foam turning, floats riding round, and the fountain spouting out of the middle
  const WCOL = ["#45b8d2", "#56c6de", "#3aa8c6", "#6ad2e8", "#2f98ba"];
  function whirl(g, W, H, horizon, t, a) {
    const cx = W * 0.2, cy = horizon + (H - horizon) * 0.36, rx = W * 1.1, ry = (H - horizon) * 0.95;
    g.globalAlpha = a; g.fillStyle = WCOL[0]; g.fillRect(-20, horizon, W + 40, H - horizon + 20);
    for (let k = 0; k < 5; k++) { const f = 1 - k * 0.19; g.beginPath(); g.ellipse(cx, cy + (1 - f) * ry * 0.08, rx * f, ry * f, 0, 0, Math.PI * 2); g.fillStyle = WCOL[k]; g.fill(); }
    g.lineCap = "round";
    for (let arm = 0; arm < 4; arm++) {   // the swirl's arms: foam spiralling in, turning
      g.beginPath();
      for (let s = 0; s <= 24; s++) { const p = s / 24, r = 1 - p * 0.92, ang = t * 1.4 + arm * Math.PI / 2 + p * 4.2; const x = cx + Math.cos(ang) * rx * r, y = cy + Math.sin(ang) * ry * r; if (s) g.lineTo(x, y); else g.moveTo(x, y); }
      g.strokeStyle = "rgba(225,250,255,.7)"; g.lineWidth = Math.max(1.5, H * 0.012); g.stroke();
    }
    // the plughole and its fountain
    g.beginPath(); g.ellipse(cx, cy, rx * 0.06, ry * 0.05, 0, 0, Math.PI * 2); g.fillStyle = "#1f7fa6"; g.fill(); g.strokeStyle = O; g.lineWidth = 2; g.stroke();
    g.globalAlpha = 1;
  }
  function drawHaze(g, W, H, horizon) { if (sky) g.drawImage(sky.haze, -20, horizon - H * 0.035, W + 40, sky.hh); }
  // the slide tower far off: it stands on the horizon from the gates, growing as you come, and glides (speed-limited)
  // over to where the spiral starts as you near it; you're on it from the foot of the ramp to the bottom of the drop, so
  // it's gone; it comes back out of the haze round the wave pool (the reveal) and grows all the way home
  const FT = { x: null, h: 0, b: 0, t: 0 };
  function farTower(g, W, H, horizon, t, skyX) {
    const R = window.__racer, me = R && R.player && R.player();
    if (!me || !TR || !SPR || !SPR.wptowerfar) return;
    const st = TR.stretch, N = TR.N, i = TR.at(me.z).i, dA = mod(st.tower - i, N);
    let a, rise = 0;
    if (i >= st.tower && i < st.wave) a = 0;
    else if (i >= st.wave && i < st.wave + 120) a = clamp((i - st.wave - 30) / 70, 0, 1), rise = 1 - a, a = a > 0 ? 1 : 0;
    else a = clamp(dA / 26, 0, 1);
    if (a <= 0.01) { FT.x = null; return; }
    const farX = mod(W * 0.4 - skyX * 0.05, W * 1.6) - W * 0.3;
    const th = dA > 240 ? horizon * (0.9 + 0.5 * clamp(1 - (dA - 240) / 900, 0, 1)) : horizon * lerp(2.6, 1.4, Math.pow(dA / 240, 1.4));
    const wid0 = th * TWR.w / TWR.h, w = clamp((460 - dA) / 240, 0, 1);
    let tx = farX, tb = horizon + th * 0.02;
    if (w > 0) {   // close: it stands just right of where the ramp starts
      const s = TR.segs[(i + Math.min(dA, 200)) % N], ok = s.p1.camera.z > 1, pull = clamp((320 - dA) / 140, 0, 1);
      const road = ok ? clamp(s.p1.screen.x + wid0 * 0.28, -W * 0.6, W * 1.6) : W * 0.55;
      tx = lerp(farX, lerp(W * 0.55, road, pull), w * (0.5 + 0.5 * pull));
      if (ok && dA < 200) tb = lerp(tb, Math.max(horizon, s.p1.screen.y), w * pull);
    }
    const dt = clamp(t - FT.t, 0, 0.2); FT.t = t;
    if (FT.x == null || dt === 0 || (w === 0 && Math.abs(tx - FT.x) > W * 0.9)) { FT.x = tx; FT.h = th; FT.b = tb; }
    else { const lim = W * (w > 0 ? 0.22 : 0.5) * dt, k = Math.min(1, dt * 3); FT.x += clamp((tx - FT.x) * Math.min(1, dt * (w > 0 ? 2 : 6)), -lim, lim); FT.h += (th - FT.h) * k; FT.b += (tb - FT.b) * k; }
    const hgt = FT.h, wid = hgt * TWR.w / TWR.h, x0 = (w > 0 ? FT.x : clamp(FT.x, W * 0.12 + wid / 2, W * 0.88 - wid / 2)) - wid / 2, y0 = FT.b - hgt + rise * rise * hgt * 0.9;
    if (x0 > W || x0 + wid < 0) return;
    const cut = rise > 0.001;
    if (cut) { g.save(); g.beginPath(); g.rect(-10, -10, W + 20, FT.b + 10); g.clip(); }
    g.globalAlpha = a; g.drawImage(A.pick(SPR.wptowerfar, wid * DPRn), px(x0, 1), px(y0, 1), wid, hgt); g.globalAlpha = 1;
    if (cut) g.restore();
  }

  // ---------- the road ----------
  const ROAD = ["#f1dcc2", "#eacfb2"], KERB = [CORAL, CREAM], PAINT = CREAM, PAVE = ["#f7ead2", "#f1e1c4"], LAWN = ["#8fd47a", "#86cc70"],
    RAMP = ["#f7e4c6", "#f0d8b6"], RAMPE = TEAL, LIP = [YEL, "#ffe9a0"], SLIDE = ["#7fd8ec", "#74d0e6"], STREAK = "#e6fbff", SWIRL = ["#4fc4dc", "#45b8d2"],
    TUBEF = ["#ffb35a", "#ffa648"], DECK = ["#dfae74", "#d6a268"], DECKB = "#a9784e", WAVE = ["#5ed0ea", "#56c8e4"], CREST = "#c8f4fa", SANDG = [SAND, "#f2d49a"],
    RIVER = ["#6fd8ec", "#66d0e6"], BANK = "#e9d7b8";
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
  // the river or lagoon by the road: a sandy bank with a lip, water flowing (its bands slide along), a ripple now and then
  const flow = (i, C, v) => C[mod(Math.floor(i / 3 - now * v), 2)];
  function water(g, x1, y1, w1, x2, y2, w2, side, r, i, W) {
    const o = Math.max(0.6 / Math.max(1, w1), 0.014), far = side < 0 ? (x1 + 20) / Math.max(1, w1) + 2 : (W - x1 + 20) / Math.max(1, w1) + 2;
    band(g, x1, y1, w1, x2, y2, w2, side, r[0] - 0.16, r[0], BANK);
    band(g, x1, y1, w1, x2, y2, w2, side, r[0], r[0] + o * 2, O);
    band(g, x1, y1, w1, x2, y2, w2, side, r[0] + o * 2, Math.max(r[1], Math.min(far, 40)), flow(i, RIVER, 2.2));
    band(g, x1, y1, w1, x2, y2, w2, side, r[0] + o * 2, r[0] + 0.12 + 0.05 * Math.sin(i * 0.4 + now * 2.4), AQUAL);
    if (mod(i, 6) === 0) band(g, x1, y1, w1, x2, y2, w2, side, r[0] + 0.6 + mod(i * 0.37, 2), r[0] + 0.95 + mod(i * 0.37, 2), "rgba(255,255,255,.45)");
  }
  // the paving: big square tiles in rows, a little lighter now and then, lawn beyond
  function paving(g, s, x1, y1, w1, x2, y2, w2, out) {
    const i = s.i, row = Math.floor(i / 4), k5 = Math.floor(i / 5) % 2;
    pair(g, x1, y1, w1, x2, y2, w2, 1.18, out, PAVE[row % 2]);
    if (y1 - y2 > 1.4 && i % 4 === 0) pair(g, x1, y1, w1, x2, y2, w2, 1.18, out, "#e8d6b6");
    if (y1 - y2 > 1.6) { const h = hsh(row * 3.1); if (h > 0.55) { const u = 1.4 + h * (out - 1.8); pair(g, x1, y1, w1, x2, y2, w2, u, u + 0.4, "#fbf2e2"); } }
    pair(g, x1, y1, w1, x2, y2, w2, out, out + 0.08, "#d9c7a6");
    return k5;
  }
  // the splash pad: wet blue rings round the jets on the paving
  function wetSpots(g, s, x1, y1, w1, x2, y2, w2) {
    if (y1 - y2 < 1.1) return;
    const h = hsh(s.i * 0.37);
    if (h > 0.6) { const u = 1.5 + hsh(s.i * 1.7) * 1.6, sd = h > 0.8 ? 1 : -1; band(g, x1, y1, w1, x2, y2, w2, sd, u, u + 0.5, "#cdeef5"); }
  }
  // water running down the slide (the big drop, the whirlpool, the tube floor): streaks sliding along with the flow
  function slideWater(g, s, x1, y1, w1, x2, y2, w2, spd) {
    const i = s.i;
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, SLIDE[mod(Math.floor(i / 2 - now * spd), 2)]);
    const q = mod(i * 0.7 - now * spd * 1.6, 5);
    if (q < 1.2 && y1 - y2 > 0.6) { const c = (hsh(Math.floor(i / 5) * 2.3) - 0.5) * 1.2, wd = 0.08 + hsh(i * 0.9) * 0.1; poly(g, x1 + (c - wd) * w1, y1, x1 + (c + wd) * w1, y1, x2 + (c + wd) * w2, y2, x2 + (c - wd) * w2, y2, STREAK); }
    if (mod(i, 4) === 0) pair(g, x1, y1, w1, x2, y2, w2, 0.6, 0.66, "rgba(255,255,255,.4)");
  }
  let padAt = new Map();
  function segment(g, s, p1, p2, W, START) {
    const x1 = p1.x, y1 = p1.y, w1 = p1.w, x2 = p2.x, y2 = p2.y - 0.8, w2 = p2.w, i = s.i, z = s.zone, k5 = Math.floor(i / 5) % 2;
    const o = Math.max(0.6 / Math.max(1, w1), 0.014);
    if (z === "tower" || z === "top") {   // the ramp: a deck with a teal edge, nothing below it but the park far down
      if (z === "top") pair(g, x1, y1, w1, x2, y2, w2, 1.12, 1.62, RAMP[(i + 1) % 2]);
      else { band(g, x1, y1, w1, x2, y2, w2, -1, 1.12, 1.36, RAMP[(i + 1) % 2]); band(g, x1, y1, w1, x2, y2, w2, 1, 1.12, 1.6, "#d8eef0"); }
      band(g, x1, y1, w1, x2, y2, w2, -1, z === "top" ? 1.62 : 1.36, (z === "top" ? 1.62 : 1.36) + 0.1, RAMPE);
      band(g, x1, y1, w1, x2, y2, w2, -1, (z === "top" ? 1.62 : 1.36) + 0.1, (z === "top" ? 1.62 : 1.36) + 0.1 + o, O);
      pair(g, x1, y1, w1, x2, y2, w2, 1, 1.12, KERB[Math.floor(i / 2) % 2]);
      pair(g, x1, y1, w1, x2, y2, w2, 1.12, 1.12 + o, O);
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, ROAD[Math.floor(i / 3) % 2]);
      if (i % 3 === 0) poly(g, x1 - w1, y1, x1 + w1, y1, x1 + w1, y1 - Math.max(0.5, (y1 - y2) * 0.1), x1 - w1, y1 - Math.max(0.5, (y1 - y2) * 0.1), "#e2c6a4");
      pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, PAINT);
      if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, PAINT);
      pads(g, s, x1, y1, w1, x2, y2, w2);
      return;
    }
    if (z === "drop" || z === "bowl" || z === "tube") {   // the slide: water running down it, a yellow lip each side
      if (z === "tube" && TR && i > TR.stretch.tube && i < TR.stretch.kick + 8) poly(g, x1 - w1 * 1.5, y1, x1 + w1 * 1.5, y1, x2 + w2 * 1.5, y2, x2 - w2 * 1.5, y2, TUBEF[Math.floor(i / 2) % 2]);
      if (z === "bowl") {   // the funnel's surface sloping down to the whirlpool on the left (the funnel wall covers the right)
        band(g, x1, y1, w1, x2, y2, w2, -1, 1.2, Math.max(2.6, Math.min((x1 + 20) / Math.max(1, w1) + 2, 60)), SWIRL[mod(Math.floor(i / 3 + now * 5), 2)]);
        const q = mod(i * 0.5 + now * 6, 7);
        if (q < 1.3) band(g, x1, y1, w1, x2, y2, w2, -1, 1.5 + q * 0.4, 1.9 + q * 0.4, "rgba(220,250,255,.6)");
        band(g, x1, y1, w1, x2, y2, w2, 1, 1.2, 1.4, "#d6f4f6");
      }
      pair(g, x1, y1, w1, x2, y2, w2, 1, 1.2, LIP[Math.floor(i / 3) % 2]);
      pair(g, x1, y1, w1, x2, y2, w2, 1.2, 1.2 + o, O);
      slideWater(g, s, x1, y1, w1, x2, y2, w2, z === "drop" ? 9 : 6);
      return;
    }
    if (s.gap || (z === "pool" && TR && i <= TR.stretch.lip + 12)) {   // the splash pool under the flight: water right across
      g.fillStyle = WAVE[mod(Math.floor(i / 2 + now * 3), 2)]; g.fillRect(0, y2, W, y1 - y2);
      if (mod(i, 3) === 0) pair(g, x1, y1, w1, x2, y2, w2, 0.2 + mod(i * 0.3, 1), 0.5 + mod(i * 0.3, 1), "rgba(255,255,255,.45)");
      if (!s.gap) { pair(g, x1, y1, w1, x2, y2, w2, 1, 1.14, "#fff3dc"); poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, ROAD[Math.floor(i / 3) % 2]); }
      
      return;
    }
    if (s.deck) {   // the wave pool boardwalk: the waves rolling in under it, planks, a dark beam at the edge
      g.fillStyle = WAVE[k5]; g.fillRect(0, y2, W, y1 - y2);
      const q = mod(i + now * 7, 16);
      if (q < 2.2) { g.fillStyle = q < 1 ? CREST : "#9fe4f2"; g.fillRect(0, y2, W, y1 - y2); }
      if (mod(i, 5) === 2) pair(g, x1, y1, w1, x2, y2, w2, 1.8 + mod(i * 0.41, 4), 2.3 + mod(i * 0.41, 4), "rgba(255,255,255,.35)");
      pair(g, x1, y1, w1, x2, y2, w2, 1.2, 1.32, "rgba(40,110,150,.28)");
      pair(g, x1, y1, w1, x2, y2, w2, 1.12, 1.2, DECKB);
      pair(g, x1, y1, w1, x2, y2, w2, 1.2, 1.2 + o, O);
      pair(g, x1, y1, w1, x2, y2, w2, 1, 1.12, DECK[(i + 1) % 2]);
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, DECK[i % 2]);
      if (i % 2 === 0) poly(g, x1 - w1, y1, x1 + w1, y1, x1 + w1, y1 - Math.max(0.6, (y1 - y2) * 0.12), x1 - w1, y1 - Math.max(0.6, (y1 - y2) * 0.12), "#c48f58");
      if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, "rgba(255,250,243,.85)");
      return;
    }
    // on the ground: lawn, paving (sand on the beach), the river or lagoon
    const beach = z === "beach" || z === "home";
    g.fillStyle = beach ? SANDG[k5] : LAWN[k5]; g.fillRect(0, y2, W, y1 - y2);
    if (!beach) paving(g, s, x1, y1, w1, x2, y2, w2, z === "plaza" || z === "pad" || z === "fort" ? 3.6 : 2.2);
    else if (y1 - y2 > 1.3 && hsh(i * 0.71) > 0.7) { const u = 1.6 + hsh(i * 2.1) * 3, sd = hsh(i * 1.3) > 0.5 ? 1 : -1; band(g, x1, y1, w1, x2, y2, w2, sd, u, u + 0.3, SANDD); }
    if (z === "pad" || z === "fort") wetSpots(g, s, x1, y1, w1, x2, y2, w2);
    if (s.rivL) water(g, x1, y1, w1, x2, y2, w2, -1, s.rivL, i, W);
    if (s.rivR) water(g, x1, y1, w1, x2, y2, w2, 1, s.rivR, i, W);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.18, beach ? SANDD : "#e2cfae");
    pair(g, x1, y1, w1, x2, y2, w2, 1, 1.11, KERB[Math.floor(i / 2) % 2]);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.11 + o, O);
    const startLine = i === START || i === START + 1;
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, startLine ? PAINT : ROAD[Math.floor(i / 3) % 2]);
    if (startLine) { window.SCENE.checker(g, i - START, x1, y1, w1, x2, y2, w2); return; }
    if (z === "pool" || z === "fort") { if (y1 - y2 > 1.2 && hsh(i * 0.53) > 0.72) { const c = (hsh(i * 3.3) - 0.5) * 1.2; poly(g, x1 + (c - 0.12) * w1, y1, x1 + (c + 0.12) * w1, y1, x2 + (c + 0.12) * w2, y2, x2 + (c - 0.12) * w2, y2, "#cfe6e8"); } }   // wet patches
    pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, PAINT);
    if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, PAINT);
    window.SCENE.marks(g, i, x1, y1, w1, x2, y2, w2);
  }
  // the boost pads: a bright pad with chevrons lighting up one after another, running forwards
  const PADC = [CORAL, ORANGE, YEL, GREEN], PADP = [-0.17, 0.12, 0, 0.55, 0.17, 0.12, 0.17, 0.42, 0, 0.88, -0.17, 0.42];
  function pads(g, s, x1, y1, w1, x2, y2, w2) {
    const list = padAt.get(s.i); if (!list) return;
    for (const { p, k } of list) {
      const X = (pc, off) => lerp(x1, x2, pc) + (p.x + off) * lerp(w1, w2, pc), Y = (pc) => lerp(y1, y2, pc);
      const q = (pa, pb, xa, xb, col) => poly(g, X(pa, xa), Y(pa), X(pa, xb), Y(pa), X(pb, xb), Y(pb), X(pb, xa), Y(pb), col);
      const hw = 0.26, e = Math.max(0.012, 0.9 / Math.max(1, w1));
      q(0, 1, -hw - e, hw + e, O);
      q(k === 0 ? 0.06 : 0, k === p.len - 1 ? 0.94 : 1, -hw, hw, TEALD);
      const lit = Math.floor(now * 9) % p.len === k;
      g.fillStyle = lit ? "#fffbe6" : PADC[k % 4]; g.beginPath();
      for (let n = 0; n < 6; n++) { const u = PADP[n * 2], v = PADP[n * 2 + 1]; if (n) g.lineTo(X(v, u), Y(v)); else g.moveTo(X(v, u), Y(v)); }
      g.closePath(); g.fill();
    }
  }

  // ---------- walls and rails laid along the road (js/scenery.js kit) ----------
  const KIT = () => window.SCENE.kit;
  // a band along a wall stretch between heights (ha, hb) at its near end and (ha2, hb2) at its far end
  function wband(g, P, e, ha, hb, ha2, hb2, col, lw) {
    const a = P(-e, ha), b = P(1 + e, ha2); if (a[1] < -1 && b[1] < -1) return; const ax = a[0], ay = a[1], bx = b[0], by = b[1];
    const c = P(1 + e, hb2), d = P(-e, hb); g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.closePath(); g.fillStyle = col; g.fill();
    if (lw) { g.strokeStyle = O; g.lineWidth = lw; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.moveTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.stroke(); }
  }
  const CORE = { kinds: ["wpcore"], W: 1300, h: 9000, d: 260, style: "stone", face: CREAM, top: CREAM, dark: "#efe0c8", every: 0, gap: 6,
    // the tower's wall: teal bands on cream (as it looks from far off), and two slide tubes climbing round it
    tex(g, st, sp, P, u1, u2, h1) {
      const e = st._e || 0, um = (u1 + u2) / 2, lw = Math.max(0.8, 5 * um);
      wband(g, P, e, 0, 300, 0, 300, TEAL, 0);
      for (let y = 1700; y < 9000; y += 2600) wband(g, P, e, y, y + 520, y, y + 520, TEAL, 0);
      wband(g, P, e, 3000, 3120, 3000, 3120, CORAL, 0);
      if (h1 < 14) return;
      const n = sp._seg | 0;
      if (n % 4 === 0) for (const hy of [1050, 2450]) {   // portholes: a cream rim, the glass, a shine
        const p = P(0.5, hy), r = 230 * um; if (p[1] + r < 0 || r < 1.5) continue;
        g.beginPath(); g.ellipse(p[0], p[1], r * 0.8, r, 0, 0, Math.PI * 2); g.fillStyle = TEAL; g.fill(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
        g.beginPath(); g.ellipse(p[0], p[1], r * 0.52, r * 0.66, 0, 0, Math.PI * 2); g.fillStyle = AQUAL; g.fill(); g.stroke();
        g.beginPath(); g.ellipse(p[0] - r * 0.15, p[1] - r * 0.2, r * 0.14, r * 0.2, 0, 0, Math.PI * 2); g.fillStyle = WHITE; g.fill();
      }
      for (let k = 0; k < 2; k++) {   // a tube: rises 26 world units a road piece along the wall, into the wall at the top of each turn
        const per = 120, q = mod(n + k * 60, per), y0 = 700 + q * 40, y1 = y0 + 40; if (q === per - 1) continue;
        wband(g, P, e, y0, y0 + 420, y1, y1 + 420, k ? CORAL : YEL, lw);
        wband(g, P, e, y0 + 260, y0 + 320, y1 + 260, y1 + 320, "rgba(255,255,255,.5)", 0);
      }
    } };
  const LIPW = { kinds: ["wplip"], W: 1300, h: 340, d: 120, style: "stone", face: YEL, top: "#fff2b0", dark: YELD, every: 0, gap: 6 };
  const FUN = { kinds: ["wpfunnel"], W: 1300, h: 2600, d: 300, style: "stone", face: "#5cbcd8", top: CREAM, dark: "#4aa6c8", every: 0, gap: 6,
    hf(sp) { const st = TR.stretch, n = sp._seg; return clamp((n - st.bowl + 2) / 34, 0.06, 1) * clamp((st.tube + 2 - n) / 26, 0.06, 1); },
    // the funnel's wall: rings round it (lighter bands), water sheeting round in slanting streaks that slide along,
    // a yellow rim along the top
    tex(g, st, sp, P, u1, u2, h1, face, dark, h2) {
      const e = st._e || 0, H = st.h, f1 = h1 / (H * u1), f2 = h2 / (H * u2);
      wband(g, P, e, 0, 300, 0, 300, "#3f9cc0", 0);
      for (const y of FUN.rings) wband(g, P, e, y * f1 * H, (y + 0.06) * f1 * H, y * f2 * H, (y + 0.06) * f2 * H, "#86d4e8", 0);
      wband(g, P, e, 0.95 * f1 * H, f1 * H, 0.95 * f2 * H, f2 * H, YEL, 0);
      if (h1 < 10) return;
      const n = sp._seg | 0;
      for (let k = 0; k < 3; k++) {   // three streaks round the wall, sliding along with the swirl
        const q = mod(n * 0.5 + k * 1.7 - now * 4.5, 5); if (q > 1.4) continue;
        const y = (0.18 + k * 0.24) * H, dy = 0.06 * H;
        wband(g, P, e, y * f1, (y + 140) * f1, (y + dy) * f2, (y + dy + 140) * f2, "rgba(255,255,255,.75)", 0);
      }
    }, rings: [0.3, 0.55, 0.78] };
  const RAIL = { kinds: ["wprail"], W: 1300, h: 300, pw: 30, post: CREAM, cap: "round", capC: [CORAL, YEL, TEAL], rails: [[300, 26, CREAM, 0], [160, 18, CREAM, 0]], every: 3, gap: 8 };
  const DRAIL = { kinds: ["wpdrail"], W: 1300, h: 280, pw: 30, post: TEAL, cap: "ball", capC: [CORAL, CREAM], rails: [[280, 24, CREAM, 0], [140, 16, CREAM, 0]], every: 3, gap: 8 };

  // ---------- the splash tunnel's rings (drawn from the sprite pass, far to near; js/scenery-mountain.js's way) ----------
  const TW = 1.5, SH = 300, CROWN = 2700, NA = 10, PTS = NA + 3;
  const bufA = new Float32Array(PTS * 2), bufB = new Float32Array(PTS * 2);
  let farBuf = bufA, nearBuf = bufB, have = false, ringT = -1, exitArch = null, toOut = 999;
  function arch(buf, cx, sy, w1, vk) {
    const hw = TW * w1, sh = SH * vk, cr = (CROWN - SH) * vk;
    let n = 0; buf[n++] = cx - hw * 0.84; buf[n++] = sy; buf[n++] = cx - hw; buf[n++] = sy - sh;
    for (let k = 1; k < NA; k++) { const a = Math.PI + Math.PI * k / NA; buf[n++] = cx + Math.cos(a) * hw; buf[n++] = sy - sh + Math.sin(a) * cr; }
    buf[n++] = cx + hw; buf[n++] = sy - sh; buf[n++] = cx + hw * 0.84; buf[n++] = sy;
    return hw;
  }
  function archPath(g, buf, rev) {
    if (!rev) { g.moveTo(buf[0], buf[1]); for (let k = 1; k < PTS; k++) g.lineTo(buf[k * 2], buf[k * 2 + 1]); }
    else for (let k = PTS - 1; k >= 0; k--) g.lineTo(buf[k * 2], buf[k * 2 + 1]);
  }
  const TUBEC = ["#ff9f43", "#ffc94a", "#ff9f43", "#ffb347"], TUBEFAR = [214, 130, 70];
  const RC = new Map();
  function ringCol(n, f, ex) {   // the band colour: orange and yellow by turns (the slide's stripes), dimmer far in, the daylight near the mouth
    const key = (n % 4) * 1000 + Math.round(f * 20) * 30 + Math.round(ex * 20);
    let c = RC.get(key); if (c) return c;
    const h = TUBEC[n % 4], r = parseInt(h.slice(1, 3), 16), gg = parseInt(h.slice(3, 5), 16), b = parseInt(h.slice(5, 7), 16);
    const mx = (a, t, p) => Math.round(a + (t - a) * p);
    let R2 = mx(r, TUBEFAR[0], f), G2 = mx(gg, TUBEFAR[1], f), B2 = mx(b, TUBEFAR[2], f);
    R2 = mx(R2, 255, ex * 0.6); G2 = mx(G2, 246, ex * 0.6); B2 = mx(B2, 220, ex * 0.6);
    c = `rgb(${R2},${G2},${B2})`; RC.set(key, c); return c;
  }
  const CAMD = 1 / Math.tan(50 * Math.PI / 180);
  function ring(g, sp, sx, sy, ww, clip, t, DPR) {
    if (t !== ringT) { ringT = t; have = false; exitArch = null; }
    if (!sp.last && ww < 40 && sp.n % 6 !== 1) return;   // far off: every third ring is plenty
    const cw = g.canvas.width / DPR, chh = g.canvas.height / DPR, hz = Math.round(chh * 0.42);
    const w1 = ww, vk = w1 / (1300 * cw / 2) * (chh - hz);
    const hw = arch(nearBuf, sx, sy, w1, vk), scale = w1 / (1300 * cw / 2);
    const clipIt = clip < sy - 1;
    if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, cw + 40, clip + 20); g.clip(); }
    if (have && sy - (CROWN * vk) < chh + 50) {
      const f = clamp((CAMD / Math.max(1e-6, scale) - 1500) / 30000, 0, 1) * 0.8, ex = sp.toExit < 16 ? 1 - sp.toExit / 16 : 0;
      g.beginPath(); archPath(g, nearBuf, false); archPath(g, farBuf, true); g.closePath();
      g.fillStyle = ringCol(Math.floor(sp.n / 4), f, ex); g.fill();
      if (sp.n % 8 === 1 && w1 > 2) { g.beginPath(); archPath(g, nearBuf, false); g.strokeStyle = "rgba(122,78,50,.35)"; g.lineWidth = Math.max(1, w1 * 0.03); g.stroke(); }
    }
    if (sp.last) {   // the mouth: a thick rim round the open end, the daylight beyond
      exitArch = { x: sx, y: sy - CROWN * vk * 0.5, r: hw * 1.3 };
      g.beginPath(); archPath(g, nearBuf, false); g.strokeStyle = O; g.lineWidth = Math.max(2, w1 * 0.2); g.stroke(); g.strokeStyle = YEL; g.lineWidth = Math.max(1, w1 * 0.13); g.stroke();
    }
    if (clipIt) g.restore();
    const tmp = farBuf; farBuf = nearBuf; nearBuf = tmp; have = true;
  }
  // the tunnel's way in: a big yellow rim on the bowl's bottom, a sign plate on top ("Splash Tunnel")
  function mouth(g, sp, sx, sy, ww, clip, DPR) {
    const cw = g.canvas.width / DPR, chh = g.canvas.height / DPR, hz = Math.round(chh * 0.42), w1 = ww / (WW.wpmouth / 1300), vk = w1 / (1300 * cw / 2) * (chh - hz);
    arch(nearBuf, sx, sy, w1, vk);
    const cl = KIT().clipTo(g, clip);
    g.beginPath(); archPath(g, nearBuf, false); g.strokeStyle = O; g.lineWidth = Math.max(2.5, w1 * 0.36); g.stroke(); g.strokeStyle = ORANGE; g.lineWidth = Math.max(1.5, w1 * 0.28); g.stroke();
    g.beginPath(); archPath(g, nearBuf, false); g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = Math.max(1, w1 * 0.06); g.stroke();
    const top = sy - CROWN * vk, pw = w1 * 1.5, ph = pw * 0.32;
    if (pw > 8 && SPR.wptplate) g.drawImage(A.pick(SPR.wptplate, pw * DPR), sx - pw / 2, top - ph * 0.92, pw, ph);
    if (cl) g.restore();
    have = false;
  }

  // ---------- the moving things by the road (true if it drew the sprite itself) ----------
  const WALLS = [CORE, LIPW, FUN];
  function special(g, sp, sx, sy, ww, clip, t, draw, SP, DPR) {
    const k = sp.kind;
    DPRn = DPR;
    if (k === "wprail") return KIT().fence(g, sp, sx, sy, ww, clip, RAIL);
    if (k === "wpdrail") return KIT().fence(g, sp, sx, sy, ww, clip, DRAIL);
    if (k === "wpcore") return KIT().wall(g, sp, sx, sy, ww, clip, CORE) !== false || true;
    if (k === "wplip") return KIT().wall(g, sp, sx, sy, ww, clip, LIPW) !== false || true;
    if (k === "wpfunnel") {   // (the run's first piece is drawn low, so its end, seen face-on, rises out of the lip instead of standing full height)
      if (sp._pv) { KIT().wall(g, sp, sx, sy, ww, clip, FUN); return true; }
      const h0 = FUN.h; FUN.h = h0 * FUN.hf(sp); KIT().wall(g, sp, sx, sy, ww, clip, FUN); FUN.h = h0; return true;
    }
    if (k === "wptube") { ring(g, sp, sx, sy, ww, clip, t, DPR); return true; }
    if (k === "wpmouth") { mouth(g, sp, sx, sy, ww, clip, DPR); return true; }
    if (k === "wpleg") {   // a steel leg from the ramp's edge down toward the park (behind the nearer ramp it's hidden)
      const s = TR.segs[sp.seg], u = ww / WW.wpleg, hgt = s.p1.world.y * u, w = Math.max(1, 110 * u);
      if (hgt < 2 || clip <= sy) return true;
      const bot = Math.min(clip, sy + hgt);
      g.fillStyle = O; g.fillRect(sx - w / 2 - Math.max(0.6, w * 0.14), sy, w + Math.max(1.2, w * 0.28), bot - sy);
      g.fillStyle = STEEL; g.fillRect(sx - w / 2, sy, w, bot - sy);
      g.fillStyle = STEELD; g.fillRect(sx + w * 0.15, sy, w * 0.35, bot - sy);
      for (let y = sy + 700 * u; y < bot; y += 1100 * u) { g.fillStyle = O; g.fillRect(sx - w * 0.9, y - Math.max(1, w * 0.2), w * 1.8, Math.max(2, w * 0.4)); g.fillStyle = YEL; g.fillRect(sx - w * 0.8, y - Math.max(0.5, w * 0.12), w * 1.6, Math.max(1, w * 0.24)); }
      return true;
    }
    if (k.startsWith("wparc")) {   // a slide tube looping over the road: solid all the way as you pass under it
      const a = KIT().fade(sp); if (a <= 0) return true;
      g.globalAlpha = a; draw(SP[k], sx, sy, ww, clip); g.globalAlpha = 1;
      return true;
    }
    if (k === "wpgate" || k === "wpstart" || k === "wploop" || k === "wpwavehouse" || k === "wpchair") {
      const a = KIT().fade(sp); if (a <= 0) return true;
      g.globalAlpha = a;
      if (k === "wpchair") { const r = ww * 0.6; g.drawImage(RIPPLE, sx - r, sy - r * 0.18, r * 2, r * 0.36); }
      draw(SP[k], sx, sy, ww, clip); g.globalAlpha = 1;
      return true;
    }
    if (k === "wpfort") { fortLive(g, sp, sx, sy, ww, clip, t, draw, SP); return true; }
    if (k === "wpvortex") {   // the plughole island, its fountain spouting
      if (ww < 2) return true;
      draw(SP.wpvortex, sx, sy, ww, clip);
      const u = ww / 520, cl = KIT().clipTo(g, clip);
      spout(g, sx, sy - 132 * u * (260 / 260), 60 * u, 300 * u, t, sp.ph);
      if (cl) g.restore();
      return true;
    }
    if (k.startsWith("wpfloat") || k.startsWith("wpgiant")) {   // floats: bobbing on the water (drifting round in the whirlpool)
      if (ww < 1.5) return true;
      const ph = sp.ph || 0, amp = sp.wave ? 0.08 : 0.035, bob = Math.sin(t * (sp.wave ? 1.9 : 1.3) + ph) * ww * amp;
      let x = sx; if (sp.swirl) x += Math.sin(t * 0.7 + ph) * ww * 0.6; else if (!k.startsWith("wpgiant")) x += Math.sin(t * 0.35 + ph) * ww * 0.12;
      const m = SP[k]; if (!m) return true;
      if (sp.swirl || sp.wave) { const rot = Math.sin(t * 1.1 + ph) * 0.12, h = ww * m[0].height / m[0].width, py = sy + bob - h * 0.3; g.save(); g.translate(x, py); g.rotate(rot); draw(m, 0, h * 0.3, ww, clip == null ? null : clip - py); g.restore(); }
      else draw(m, x, sy + bob, ww, clip);
      return true;
    }
    if (k === "wpshroom") {   // the mushroom fountain: water raining off the rim of its cap in a ring of drops
      draw(SP["wpshroom" + (sp.v || 0)], sx, sy, ww, clip);
      if (ww < 12) return true;
      const u = ww / SHR.w, top = sy - ww * SHR.h / SHR.w, cl = KIT().clipTo(g, clip);
      g.fillStyle = "#e6fbff"; g.strokeStyle = "rgba(60,150,190,.6)"; g.lineWidth = Math.max(0.6, u * 3);
      g.beginPath();
      for (let n = 0; n < 9; n++) {
        const xx = sx + (SHR.rim[0] + (SHR.rim[1] - SHR.rim[0]) * (n / 8) - SHR.w / 2) * u, q = mod(t * 1.6 + n * 0.37 + (sp.ph || 0), 1), yy = top + (SHR.y + q * 240) * u, r = Math.max(0.8, 9 * u);
        g.moveTo(xx + r, yy); g.ellipse(xx, yy, r * 0.7, r, 0, 0, Math.PI * 2);
      }
      g.fill(); g.stroke();
      if (cl) g.restore();
      return true;
    }
    if (k === "wpjet") {   // a splash-pad jet: a column of water popping up and falling back, on and off
      draw(SP.wpjet, sx, sy, ww, clip);
      if (ww < 6) return true;
      const u = ww / 160, q = mod(t * 0.45 + (sp.ph || 0) * 0.31, 1), on = q < 0.62 ? Math.sin(q / 0.62 * Math.PI) : 0;
      if (on > 0.05) { const cl = KIT().clipTo(g, clip); spout(g, sx, sy - 30 * u, (sp.big ? 90 : 64) * u, (sp.big ? 420 : 340) * u * on, t, sp.ph || 0); if (cl) g.restore(); }
      return true;
    }
    if (k === "wpflag") {
      const s = ww / 200, f = Math.floor(t * 6 + (sp.ph || 0) * 3);
      if (s * 200 < 3) return true;
      const cl = KIT().clipTo(g, clip);
      KIT().penAt(g, SP.wppen, f, sx, sy, s); if (cl) g.restore();
      return true;
    }
    if (k === "wppalm0" || k === "wppalm1" || k === "wpumb0" || k === "wpumb1" || k === "wpumb2") {   // (no stamped rows) each its own size, some face the other way
      const hv = Math.sin(sp.x * 91.37 + (sp.ph || 0)) * 43758.5453, q = hv - Math.floor(hv), z = 0.78 + q * 0.5, w = ww * z;
      if (k.startsWith("wppalm")) { KIT().sway(g, SP[k], sx, sy, w, clip, t, sp.ph || 0, 0.035, draw); return true; }
      if (q * 7 % 1 < 0.5) { draw(SP[k], sx, sy, w, clip); return true; }
      g.save(); g.translate(sx, 0); g.scale(-1, 1); draw(SP[k], 0, sy, w, clip); g.restore(); return true;
    }
    return false;
  }
  // a fountain spout: a column of water rising, a crown of drops falling off its top (in screen units)
  function spout(g, x, y, w, h, t, ph) {
    if (h < 2 || w < 0.5) return;
    const wob = Math.sin(t * 9 + ph) * w * 0.12;
    g.beginPath(); g.moveTo(x - w * 0.5, y); g.quadraticCurveTo(x - w * 0.35 + wob, y - h * 0.6, x - w * 0.25, y - h); g.lineTo(x + w * 0.25, y - h); g.quadraticCurveTo(x + w * 0.35 + wob, y - h * 0.6, x + w * 0.5, y); g.closePath();
    g.fillStyle = "#e6fbff"; g.fill(); g.strokeStyle = "rgba(60,150,190,.6)"; g.lineWidth = Math.max(0.6, w * 0.08); g.stroke();
    g.beginPath();
    for (let n = 0; n < 6; n++) { const a = n / 5 - 0.5, q = mod(t * 1.4 + n * 0.21 + ph, 1), dx = a * w * 3 * q, dy = -h + h * 0.5 * q * q - Math.sin(q * Math.PI) * h * 0.12, r = Math.max(0.6, w * 0.18); g.moveTo(x + dx + r, y + dy); g.arc(x + dx, y + dy, r, 0, Math.PI * 2); }
    g.fill(); g.stroke();
  }
  // THE SPLASH FORT, live: the bucket fills (its level rising in steps), tips over, pours, and swings back; the water
  // runs down the funnel roof into the two chutes and off their feet as waterfalls into the pools either side of the
  // road (never across it). Times from performance.now, so a paused race holds still.
  const BK = { period: 9, tip: 6.4, pour: 7.0, back: 8.2 };
  const FALLP = new Float32Array(16);
  function fortLive(g, sp, sx, sy, ww, clip, t, draw, SP) {
    const a = KIT().fade(sp); if (a <= 0) return;
    const u = ww / FORT.w, top = sy - FORT.h * u, q = mod(t, BK.period);
    g.globalAlpha = a;
    draw(SP.wpfort, sx, sy, ww, clip);
    const cl = KIT().clipTo(g, clip);
    // the bucket: level 0..3 by the fill time; its tip angle
    const ang = q < BK.tip ? Math.sin(q * 3.1) * 0.02 : q < BK.pour ? -2.1 * Math.sin((q - BK.tip) / (BK.pour - BK.tip) * Math.PI / 2) : q < BK.back ? -2.1 : -2.1 * (1 - (1 - Math.cos((q - BK.back) / (BK.period - BK.back) * Math.PI)) / 2);
    const lvl = q < BK.tip ? Math.min(3, Math.floor(q / BK.tip * 4)) : 0;
    const bw = FORT.bucket * u, bh = bw * 400 / 440, pvx = sx + (FORT.piv[0] - FORT.w / 2) * u, pvy = top + FORT.piv[1] * u;
    if (bw > 2) {
      g.save(); g.translate(pvx, pvy); g.rotate(ang); g.drawImage(A.pick(SP["wpbucket" + Math.min(3, lvl)], bw * DPRn), -bw / 2, -bh * 0.02, bw, bh); g.restore();
      if (q < BK.tip) { const tw = 22 * u, th2 = 120 * u; g.fillStyle = "#cdf3fa"; g.fillRect(pvx - tw / 2 + 60 * u, top + 60 * u, tw, th2); }   // the filling pipe's trickle
    }
    // the pour: a great tongue of water out of the tipped bucket onto the roof, then down both chutes and off their feet
    if (q > BK.tip + 0.25 && q < BK.back + 0.6) {
      const p = clamp((q - BK.tip - 0.25) / 0.5, 0, 1) * clamp((BK.back + 0.6 - q) / 0.7, 0, 1);
      g.fillStyle = "#e6fbff"; g.strokeStyle = "rgba(60,150,190,.7)"; g.lineWidth = Math.max(0.8, 6 * u);
      // the tongue from the bucket's lip (to the left, where it tipped) onto the funnel roof
      g.beginPath(); g.moveTo(pvx - 220 * u, pvy + 40 * u); g.quadraticCurveTo(pvx - 330 * u, pvy + 120 * u, pvx - 260 * u * p - 60 * u, top + 470 * u); g.lineTo(pvx + 200 * u * p, top + 470 * u); g.quadraticCurveTo(pvx - 120 * u, pvy + 150 * u, pvx - 150 * u, pvy + 60 * u); g.closePath(); g.fill(); g.stroke();
      for (const sd of FSIDES) {   // the chutes running and the falls off their feet
        const x0 = sx + sd * 690 * u, x1 = sx + sd * 730 * u, yb = top + 1430 * u;
        g.beginPath(); g.moveTo(x0 - 26 * u * sd, top + 640 * u); g.quadraticCurveTo(sx + sd * 790 * u, top + 900 * u, x1 + 20 * u * sd, yb); g.lineTo(x1 + 70 * u * sd * p, yb + 80 * u); g.lineTo(x1 - 40 * u * sd, yb + 80 * u); g.quadraticCurveTo(sx + sd * 760 * u, top + 900 * u, x0 + 10 * u * sd, top + 640 * u); g.closePath(); g.fill(); g.stroke();
        g.beginPath();
        for (let n = 0; n < 8; n++) { const qq = mod(t * 2.2 + n / 8, 1), dx = sd * (60 + n * 22) * u * qq * p, dy = -qq * (1 - qq) * 520 * u, r = Math.max(0.8, (14 + n % 3 * 6) * u); g.moveTo(x1 + dx + r, yb + 60 * u + dy); g.arc(x1 + dx, yb + 60 * u + dy, r, 0, Math.PI * 2); }
        g.fill(); g.stroke();
      }
    }
    if (cl) g.restore();
    g.globalAlpha = 1;
  }
  const FSIDES = [-1, 1];
  function obstacle() { }

  // ---------- atmosphere over the view: spray, the tunnel's dim, the splash ----------
  let fxSeed = 9; const rand = () => { fxSeed = (fxSeed * 16807) % 2147483647; return fxSeed / 2147483647; };
  const drops = [];
  let last = 0, dark = 0, muffled = false, wasAir = false, sprayAcc = 0, VIGN = null, BLOOM = null, DROP = null, RIPPLE = null;
  function setMuffle(on) { if (on === muffled) return; muffled = on; try { if (window.MUSIC && MUSIC.muffle) MUSIC.muffle(on); } catch (e) { /* no matter */ } }
  function tubeDepth(ci) {   // how deep in the splash tunnel the camera is: in over 40 road pieces, out over the last 72 (smoothstepped)
    const st = TR.stretch, end = st.kick + 8, din = ci - st.tube, dout = end - ci;
    toOut = dout;
    if (din <= 0 || dout <= 0) { toOut = 999; return 0; }
    const p = clamp(Math.min(din / 40, dout / 72), 0, 1);
    return p * p * (3 - 2 * p);
  }
  function burst(W, H, n, side) {
    for (let k = 0; k < n && drops.length < 70; k++) drops.push({ x: side ? (side < 0 ? -10 : W + 10) : W * (0.1 + rand() * 0.8), y: H * (0.55 + rand() * 0.4), vx: side ? -side * (60 + rand() * 140) : (rand() - 0.5) * 360, vy: -(120 + rand() * 260), t: 0, life: 0.7 + rand() * 0.7, r: H * (0.008 + rand() * 0.012) });
  }
  function fx(g, o) {
    const tn = performance.now(); let dt = last ? (tn - last) / 1000 : 0; last = tn; dt = Math.min(0.05, Math.max(0, dt));
    const W = o.W, H = o.H;
    const R = window.__racer, me = R && R.player && R.player();
    let inTube = false;
    if (me && TR) {
      const camZ = me.z - 840, ci = mod(camZ / TR.SEG, TR.N), cs = TR.at(camZ), ps = TR.at(me.z);
      inTube = cs.zone === "tube";
      if (o.live) {
        dark += (tubeDepth(ci) - dark) * Math.min(1, dt * 10); if (dark < 0.002) dark = 0;
        // the landing in the splash pool's far bank: a big splash of drops
        const air = !!me.air;
        if (wasAir && !air && ps.zone === "pool") burst(W, H, 34, 0);
        wasAir = air;
        // down the drop and round the whirlpool: spray off the slide's lips
        if ((ps.zone === "drop" || ps.zone === "bowl") && o.speed > 0.3) { sprayAcc += dt * 14; while (sprayAcc > 1) { sprayAcc -= 1; burst(W, H, 1, rand() < 0.5 ? -1 : 1); } } else sprayAcc = 0;
      }
    }
    setMuffle(!!(o.live && inTube));
    if (o.live) for (let i = drops.length - 1; i >= 0; i--) { const p = drops[i]; p.t += dt; if (p.t > p.life) { drops.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; }
    if (dark > 0.01) {   // in the tube: dimmer round the edges, the mouth's daylight growing (and easing away as it opens)
      if (inTube && exitArch && ringT >= 0) { const r = exitArch.r * 2.4, big = clamp((W * 0.95 - r) / (W * 0.6), 0, 1); g.globalAlpha = 0.5 * clamp((200 - toOut) / 80, 0, 1) * big * big; if (g.globalAlpha > 0.01) g.drawImage(BLOOM, exitArch.x - r, exitArch.y - r, r * 2, r * 2); g.globalAlpha = 1; }
      g.globalAlpha = dark * 0.75; g.drawImage(VIGN, -2, -2, W + 4, H + 4); g.globalAlpha = 1;
    }
    for (const p of drops) { const q = p.t / p.life; g.globalAlpha = (1 - q) * 0.9; const r = p.r * (1 + q * 0.5); g.drawImage(DROP, p.x - r, p.y - r, r * 2, r * 2); }
    g.globalAlpha = 1;
  }

  // ---------- the menu card's little picture ----------
  function card(w, h, SP) {
    return A.bake(w, h, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, h * 0.55); gr.addColorStop(0, "#3a9be8"); gr.addColorStop(1, "#fff3d6"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = "#8fd47a"; g.fillRect(0, h * 0.5, w, h * 0.5);
      g.fillStyle = WAVE[0]; g.fillRect(0, h * 0.5, w, h * 0.5);
      g.fillStyle = DECK[0]; g.beginPath(); g.moveTo(w * 0.44, h * 0.5); g.lineTo(w * 0.58, h * 0.5); g.lineTo(w * 0.98, h); g.lineTo(w * 0.04, h); g.fill();
      const tw = SP.wptowerfar[0], th = h * 0.8, tww = th * tw.width / tw.height; g.drawImage(tw, w * 0.66 - tww / 2, h * 0.56 - th, tww, th);
      const f = SP.wpfloat0[0], fw = w * 0.18; g.drawImage(f, w * 0.06, h * 0.7, fw, fw * f.height / f.width);
    }, 2);
  }

  function setTrack(T) {
    TR = T; alt = 0; drops.length = 0; dark = 0; wasAir = false; FT.x = null;
    padAt = new Map();
    for (const p of T.pads || []) for (let k = 0; k < p.len; k++) { const i = (p.seg + k) % T.N; (padAt.get(i) || padAt.set(i, []).get(i)).push({ p, k }); }
  }
  function bakeAll(SP, WORLD_W) {
    const M = A.mips;
    for (let v = 0; v < 2; v++) { SP["wppalm" + v] = M(palm(v)); SP["wpflower" + v] = M(flowers(v)); SP["wprock" + v] = M(rock(v)); SP["wpshroom" + v] = M(shroom(v)); }
    for (let v = 0; v < 3; v++) { SP["wpumb" + v] = M(umbrella(v)); SP["wparc" + v] = M(slideArc(v)); SP["wplevel" + v] = M(levelSign(v)); }
    for (let v = 0; v < 5; v++) SP["wpfloat" + v] = M(floatArt(v));
    for (let v = 0; v < 5; v++) SP["wpgiant" + v] = SP["wpfloat" + v];   // the same floats, drawn giant on the lagoon
    for (let v = 0; v < 4; v++) SP["wpbucket" + v] = M(bucket(v));
    SP.wpshroom = SP.wpshroom0;
    SP.wplounge = M(lounger()); SP.wpbooth = M(booth()); SP.wpkiosk = M(kiosk()); SP.wpjet = M(jetBase());
    SP.wpgate = M(parkGate()); SP.wpstart = M(startGate()); SP.wploop = M(loopSlide()); SP.wpfort = M(fort());
    SP.wpwavehouse = M(waveHouse()); SP.wpchair = M(chair()); SP.wpvortex = M(vortexIsle()); SP.wptowerfar = M(towerFar());
    SP.wpsign0 = M(signBoard("Splash Slide Park", "come back soon!", CORAL));
    SP.wpsign1 = M(signBoard("Slide Tower", "up you go!", TEAL));
    SP.wpsign2 = M(signBoard("Splash Tunnel", "hold on!", ORANGE));
    SP.wpsign3 = M(signBoard("Splash Fort", "the bucket tips!", LILACD));
    SP.wptplate = M(bake(420, 130, (g) => { rr(g, 10, 10, 400, 110, 40); fs(g, TEAL, 7); words(g, "Splash Tunnel", 210, 66, 340, 54); }));
    SP.wppen = [0, 1, 2].map((f) => M(window.SCENE.kit.pennant(TEAL, f)));
    Object.assign(WORLD_W, { wppalm0: 1500, wppalm1: 1560, wpflower0: 640, wpflower1: 640, wprock0: 700, wprock1: 700, wpshroom0: 1500, wpshroom1: 1500, wpshroom: 1500,
      wpumb0: 900, wpumb1: 900, wpumb2: 900, wparc0: 5600, wparc1: 5600, wparc2: 5600, wplevel0: 600, wplevel1: 600, wplevel2: 600,
      wpfloat0: 700, wpfloat1: 700, wpfloat2: 700, wpfloat3: 700, wpfloat4: 600, wpgiant0: 2600, wpgiant1: 2600, wpgiant2: 2400, wpgiant3: 2400, wpgiant4: 2000,
      wplounge: 820, wpbooth: 1200, wpkiosk: 1300, wpjet: 380, wpgate: 7400, wpstart: 5400, wploop: 7200, wpfort: 8400, wpwavehouse: 9000, wpchair: 1100,
      wpvortex: 3600, wptowerfar: 4000, wpsign0: 1400, wpsign1: 1300, wpsign2: 1300, wpsign3: 1300, wpflag: 700,
      wpcore: CORE.W, wplip: LIPW.W, wpfunnel: FUN.W, wprail: RAIL.W, wpdrail: DRAIL.W, wptube: 1300, wpmouth: 1300, wpleg: 1300 });
    WW = WORLD_W; SPR = SP;
    const radial = (size, stops) => A.bake(size, size, (g) => { const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); stops.forEach(([p, c]) => gr.addColorStop(p, c)); g.fillStyle = gr; g.fillRect(0, 0, size, size); }, 1);
    BLOOM = radial(128, [[0, "rgba(255,252,236,.95)"], [0.45, "rgba(255,248,225,.45)"], [1, "rgba(255,246,220,0)"]]);
    VIGN = A.bake(256, 180, (g) => { const gr = g.createRadialGradient(128, 90, 40, 128, 90, 160); gr.addColorStop(0, "rgba(90,40,10,0)"); gr.addColorStop(0.6, "rgba(90,40,10,.25)"); gr.addColorStop(1, "rgba(70,30,10,.7)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 180); }, 1);
    DROP = A.bake(40, 40, (g) => { circ(g, 20, 20, 15); g.fillStyle = "#e6fbff"; g.fill(); g.strokeStyle = "rgba(60,150,190,.7)"; g.lineWidth = 3; g.stroke(); ell(g, 15, 14, 4, 3); g.fillStyle = WHITE; g.fill(); }, 1);
    RIPPLE = A.bake(200, 40, (g) => { ell(g, 100, 20, 94, 16); g.fillStyle = "rgba(255,255,255,.6)"; g.fill(); }, 1);
  }

  return { bake: bakeAll, setTrack, sky: drawSky, haze: drawHaze, segment, special, obstacle, fx, card };
})();
