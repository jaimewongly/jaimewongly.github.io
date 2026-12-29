// Toot Toot Rally: the beauty layer for Starry Moon Run (js/track-moon.js), the space race, the last course.
// THE SKY: deep indigo-violet space with layered starfields, soft nebula colour and a milky band, bright stars twinkling,
// shooting stars, comets with glowing tails, satellites blinking as they drift, a far wheel station turning, a little pink
// planet with its moon, and EARTH rising over the moon's horizon as the race begins. On the ring road the great RINGED
// PLANET sits beside you all the way round (you are driving round it, so it stays put); on the spiral the station's
// great wheel turns overhead; on the swoop home a BEETLE CONSTELLATION draws itself, star by star, line by line.
// ON THE MOON: lilac dust, craters with soft shadows, layered boulders, MOON BASE TRANQUILITY (glass domes with panes and
// round windows, a long module, solar arrays, a radar dish turning, antenna masts blinking, crates, landing pads, little
// moon buggies trundling about), a ROCKET on its launch tower that blasts off in a great whoosh of smoke now and then, the
// arcade town's own observatories as the base's halls (../arcade/js/town-art.js), golden beetle statues (Beetle Match's
// own beetles), and THE CLOCK GATE: the base's great domed gate over the road with the real time on its clock.
// IN SPACE: the road becomes a glowing RIBBON of starlight floating among the stars; STAR LANTERNS float along it (one
// design, four colours); the RAINBOW NEBULA ARCH; THE RINGS (bands of gold and peach and lilac dust either side, with the
// gaps showing the stars, ring rocks and ice tumbling all round; the road itself one of the rings, gold ringlets and ice
// crystals under the karts, the planet huge beside it); THE SPACE STATION (its tower wall going by beside you
// all the way up the spiral, rail lights, solar wings) and its DOCKING RING you drive through; THE STARLIGHT BRIDGE, a
// suspension bridge of light between two asteroids (crystal towers, cables of light drawn live far to near); crystals
// glowing on the asteroids; star dust trailing off your wheels.
// Same house look as the other tracks: flat fills, the chunky brown outline, big pieces baked once (none over 2000 px).
// Big pieces near the camera fade out smoothly rather than popping. Every racer wears a glass bubble space helmet on
// this track: MOON.kartExtra (called by game.js as each kart's three views are baked) draws it over the driver.
window.MOON = (() => {
  "use strict";
  const A = window.ART, O = A.O, bake = A.bake, rr = A.rr, fs = A.fs, circ = A.circ, ell = A.ell;
  const CREAM = "#fffaf3", GOLD = "#ffd45e", GOLDD = "#e0a02a", GOLDL = "#fff0b0", PINK = "#ff9fc4", PINKD = "#f07aa8", PINKL = "#ffd1e6",
    TEAL = "#6fe0d8", TEALD = "#3fbfb8", TEALL = "#c6f6f0", LILAC = "#b99af0", LILACD = "#9a78dc", LILACL = "#e2d4ff", CORAL = "#ff8a7a", CORALD = "#e8665a",
    SKYB = "#8fd4f5", SKYBD = "#5aa8e8", MINT = "#9ff0c8", ORANGE = "#ffa04a", YEL = "#ffe17a",
    MOON0 = "#d4cce4", MOON1 = "#c8bfdb", MOOND = "#a99fc4", MOONDD = "#8f84ad", MOONL = "#ece6f6",
    MET = "#e8e6f2", METD = "#c3bdd8", METDD = "#9d96b8", HULL = "#d9d4ec", NAVY = "#3b3478", ROCK = "#9b8cb8", ROCKD = "#7d6e9c", ROCKL = "#bcb0d4";
  const lerp = (a, b, p) => a + (b - a) * p;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  const sm = (p) => { p = clamp(p, 0, 1); return p * p * (3 - 2 * p); };
  const TAU = Math.PI * 2;
  let seed = 11; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const KIT = () => window.SCENE.kit;
  const twinkle = (g, x, y, r) => window.SCENE.parts.twinkle(g, x, y, r);
  const shadow = (g, x, y, rx, ry) => { ell(g, x, y, rx, ry); g.fillStyle = "rgba(40,30,80,.2)"; g.fill(); };
  function words(g, text, cx, cy, maxW, size, col) {
    g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
    const w = g.measureText(text).width; if (w > maxW) { size *= maxW / w; g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; }
    g.fillStyle = col || O; g.fillText(text, cx, cy + size * 0.04);
  }
  function star5(g, cx, cy, r, ri, rot) {   // a plump five-point star path
    g.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (rot || 0) + i * Math.PI / 5, q = i % 2 ? ri : r; g.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); }
    g.closePath();
  }
  function rivets(g, x0, x1, y, n, r, col) { for (let k = 0; k < n; k++) { circ(g, lerp(x0, x1, n > 1 ? k / (n - 1) : 0.5), y, r); g.fillStyle = col || METDD; g.fill(); } }
  function porthole(g, x, y, r, lit) {   // a round window with a metal rim and a shine
    circ(g, x, y, r); fs(g, METD, Math.max(3, r * 0.16));
    circ(g, x, y, r * 0.72); fs(g, lit ? "#ffe9a8" : "#7fd0f0", Math.max(2, r * 0.08));
    ell(g, x - r * 0.24, y - r * 0.26, r * 0.22, r * 0.13, -0.6); g.fillStyle = "rgba(255,255,255,.85)"; g.fill();
  }
  // a bumpy blob outline (rocks): n bumps round an ellipse
  function bumpy(g, cx, cy, rx, ry, n, amp, sd, flat) {
    g.beginPath();
    for (let k = 0; k <= n * 6; k++) {
      const a = k / (n * 6) * TAU, b = 1 + amp * Math.sin(a * n + sd) + amp * 0.4 * Math.sin(a * n * 2.3 + sd * 1.7);
      let y = cy + Math.sin(a) * ry * b; if (flat && y > cy) y = cy;
      const x = cx + Math.cos(a) * rx * b; k ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.closePath();
  }
  function signBoard(a, b, w, h, col) {   // a moon base sign: a rounded panel on two posts, a star on top, a glow strip
    return bake(w, h, (g) => {
      for (const x of [w * 0.24, w * 0.76]) { rr(g, x - 9, h * 0.46, 18, h * 0.52, 6); fs(g, METD, 5); }
      rr(g, 12, 34, w - 24, h * 0.5, 22); fs(g, col || NAVY, 7);
      rr(g, 24, 44, w - 48, h * 0.5 - 20, 14); g.strokeStyle = GOLD; g.lineWidth = 4; g.stroke();
      words(g, a, w / 2, 34 + h * 0.2, w - 70, h * 0.15, CREAM);
      if (b) words(g, b, w / 2, 34 + h * 0.37, w - 90, h * 0.085, GOLDL);
      star5(g, w / 2, 28, 22, 10); fs(g, GOLD, 5);
      for (const x of [34, w - 34]) { circ(g, x, 34 + h * 0.25, 7); g.fillStyle = PINKL; g.fill(); }
    });
  }
  // (prop audit) small drawing helpers: a shape filled, its inner detail drawn clipped inside it, then outlined once
  function shape(g, P, fill, lw, inside) {
    P(); g.fillStyle = fill; g.fill();
    if (inside) { g.save(); P(); g.clip(); inside(); g.restore(); }
    if (lw) { P(); g.strokeStyle = O; g.lineWidth = lw; g.lineJoin = "round"; g.stroke(); }
  }
  const pts = (g, list) => { g.beginPath(); list.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
  function rockFoot(g, x, yb, rx, ry, sd) {   // a little moon-rock footing: flat on the dust, a lit top plane, a tiny crater
    const P = () => bumpy(g, x, yb, rx, ry, 4, 0.12, sd, true);
    shape(g, P, MOOND, Math.max(4, ry * 0.2), () => {
      ell(g, x - rx * 0.18, yb - ry * 1.02, rx * 0.95, ry * 0.6); g.fillStyle = MOON1; g.fill();
      ell(g, x + rx * 0.42, yb - ry * 0.34, rx * 0.17, ry * 0.17); g.fillStyle = MOONDD; g.fill();
    });
  }
  function flatCrater(g, x, y, r, l, d) {   // a little crater on a rock face: a lit lower lip, a dark bowl
    ell(g, x + r * 0.04, y + r * 0.1, r * 1.1, r * 0.6); g.fillStyle = l; g.fill();
    ell(g, x, y, r, r * 0.5); g.fillStyle = d; g.fill();
  }
  function shard(g, x, yb, w, h, a, c, l, lw) {   // one crystal shard standing at (x, yb): a lit left face, outlined
    g.save(); g.translate(x, yb); g.rotate(a);
    shape(g, () => pts(g, [[-w, 0], [-w, -h * 0.74], [0, -h], [w, -h * 0.74], [w, 0]]), c, lw, () => { pts(g, [[-w, 0], [-w, -h * 0.74], [0, -h], [0, 0]]); g.fillStyle = l; g.fill(); });
    g.restore();
  }
  function facetRock(g, x, yb, r, h, cols, k) {   // a small faceted moon rock: a lit top plane, a darker side plane, the front face
    const [c, l, d] = cols, q = (k * 0.37) % 1;
    const P = [[x - r, yb], [x - r * 0.9, yb - h * (0.45 + q * 0.15)], [x - r * (0.5 - q * 0.2), yb - h], [x + r * (0.3 + q * 0.15), yb - h * (0.86 + q * 0.1)], [x + r * 0.86, yb - h * 0.48], [x + r, yb]];
    const R0 = [x + r * 0.42, yb - h * 0.5], R1 = [x - r * 0.3, yb - h * 0.44];
    shape(g, () => pts(g, P), c, Math.max(3, r * 0.09), () => {
      pts(g, [P[1], P[2], P[3], R0, R1]); g.fillStyle = l; g.fill();
      pts(g, [P[3], P[4], P[5], [x + r * 0.5, yb], R0]); g.fillStyle = d; g.fill();
    });
  }
  function gem(g, cx, cy, s, t) {   // a cut gem (props.js "gem": the classic diamond, a lit crown, a shaded pavilion, a pale table)
    const p = (list) => list.map(([u, v]) => [cx + (u - 20) * s / 40, cy + (v - 20) * s / 40]);
    shape(g, () => pts(g, p([[11, 6], [29, 6], [37.5, 15], [20, 36.5], [2.5, 15]])), t[1], Math.max(2.5, s * 0.08), () => {
      pts(g, p([[11, 6], [29, 6], [37.5, 15], [2.5, 15]])); g.fillStyle = t[0]; g.fill();
      pts(g, p([[20, 15], [37.5, 15], [20, 36.5]])); g.fillStyle = t[2]; g.fill();
      pts(g, p([[17, 8.5], [23, 8.5], [24.6, 13.4], [15.4, 13.4]])); g.fillStyle = t[3]; g.fill();
    });
  }
  function flatWin(g, x, y, r, lit) {   // a round window: a metal rim, warm or blue glass, a small cream glint
    circ(g, x, y, r); fs(g, METD, Math.max(3, r * 0.16));
    circ(g, x, y, r * 0.7); g.fillStyle = lit ? "#ffe9a8" : "#7fd0f0"; g.fill();
    ell(g, x - r * 0.24, y - r * 0.24, r * 0.2, r * 0.13, -0.6); g.fillStyle = CREAM; g.fill();
  }

  // ---------- the moon base ----------
  const DOMEC = [[TEALL, TEAL, "#e9f2ff"], [PINKL, PINK, "#fff2f8"], [LILACL, LILAC, "#f4eeff"]];
  function dome(v) {   // a glass habitat dome: panes in a grid of curving ribs, a ringed metal base, round windows, a door
    const [gl, rib, base] = DOMEC[v];
    return bake(900, 660, (g) => {
      shadow(g, 450, 640, 420, 16);
      // the base ring
      rr(g, 70, 470, 760, 170, 30); fs(g, base, 7);
      rr(g, 50, 450, 800, 40, 18); fs(g, METD, 6); rivets(g, 90, 810, 470, 14, 5, METDD);
      for (const x of [190, 340, 560, 710]) porthole(g, x, 560, 34, x % 3 === 1);
      rr(g, 400, 500, 100, 140, 40); fs(g, rib, 6); rr(g, 418, 520, 64, 120, 30); fs(g, "#ffe9a8", 4);
      // the dome of glass: panes between curved ribs
      const cx = 450, cy = 450, R = 360;
      g.beginPath(); g.arc(cx, cy, R, Math.PI, 0); g.closePath(); fs(g, gl, 7);
      g.save(); g.beginPath(); g.arc(cx, cy, R, Math.PI, 0); g.closePath(); g.clip();
      ell(g, cx + 140, cy + 40, 300, 260); g.fillStyle = "rgba(90,70,150,.1)"; g.fill();   // a soft shade on the far side
      g.strokeStyle = rib; g.lineWidth = 7;
      for (let k = 1; k < 6; k++) { const rx = R * Math.cos(k / 6 * Math.PI / 2 * 1.9 - 0.0); g.beginPath(); g.ellipse(cx, cy, Math.abs(R * (1 - k / 6) + 4), R, 0, Math.PI, 0); g.stroke(); }
      for (const y of [cy - R * 0.32, cy - R * 0.62, cy - R * 0.86]) { const w = Math.sqrt(R * R - (cy - y) * (cy - y)); g.beginPath(); g.moveTo(cx - w, y); g.lineTo(cx + w, y); g.stroke(); }
      g.restore();
      g.beginPath(); g.arc(cx, cy, R, Math.PI, 0); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      // the shine on the glass
      g.beginPath(); g.arc(cx, cy, R * 0.86, Math.PI * 1.16, Math.PI * 1.36); g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 22; g.lineCap = "round"; g.stroke();
      circ(g, cx - R * 0.52, cy - R * 0.62, 12); g.fillStyle = "#fff"; g.fill();
      // plants growing inside (a little greenhouse on the moon), seen through the glass
      for (const [x, c] of [[300, MINT], [380, "#c8f08a"], [560, MINT], [640, PINKL]]) { bumpy(g, x, 440, 44, 34, 5, 0.12, x, true); fs(g, c, 4); }
      // an antenna on top with a light (it blinks live)
      rr(g, cx - 6, cy - R - 58, 12, 64, 5); fs(g, METD, 4);
    }, 1.4);
  }
  function hab() {   // a long module: a rounded cylinder with panels, rivets and round windows, a tube to the next one
    return bake(1100, 560, (g) => {
      shadow(g, 550, 540, 520, 14);
      for (const x of [170, 930]) { rr(g, x - 30, 430, 60, 110, 10); fs(g, METD, 6); }
      rr(g, 40, 170, 1020, 290, 140); fs(g, HULL, 7);
      g.save(); rr(g, 40, 170, 1020, 290, 140); g.clip();
      g.fillStyle = "rgba(90,70,150,.1)"; g.fillRect(40, 380, 1020, 100);
      g.strokeStyle = METD; g.lineWidth = 5;
      for (const x of [230, 420, 680, 870]) { g.beginPath(); g.moveTo(x, 170); g.lineTo(x, 460); g.stroke(); rivets(g, x - 1, x - 1, 0, 1, 0); for (let y = 200; y < 450; y += 40) { circ(g, x + 12, y, 4); g.fillStyle = METDD; g.fill(); } }
      g.restore();
      rr(g, 40, 170, 1020, 290, 140); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      for (const x of [320, 550, 780]) porthole(g, x, 300, 52, x === 550);
      rr(g, 120, 260, 70, 120, 30); fs(g, CORAL, 5);
      rr(g, 920, 270, 60, 60, 14); fs(g, GOLD, 5);
      // a gold band along it, a dish and a beacon on its roof
      rr(g, 120, 395, 860, 22, 11); fs(g, GOLD, 4);
      rr(g, 700, 110, 16, 70, 6); fs(g, METD, 4);
      g.beginPath(); g.ellipse(708, 104, 70, 28, -0.3, Math.PI * 0.05, Math.PI * 1.05); g.closePath(); fs(g, CREAM, 5);
      rr(g, 300, 128, 22, 50, 8); fs(g, METD, 4); circ(g, 311, 118, 16); fs(g, PINK, 4);
    }, 1.2);
  }
  function solar() {   // a solar array: three panels on a post, deep blue cells in gold frames
    return bake(1000, 660, (g) => {
      shadow(g, 500, 640, 400, 14);
      rr(g, 480, 300, 40, 340, 10); fs(g, METD, 6);
      rr(g, 380, 600, 240, 40, 14); fs(g, METDD, 6);
      for (let p = 0; p < 3; p++) {
        const x0 = 40 + p * 310, y0 = 60 + Math.abs(p - 1) * 30;
        g.beginPath(); g.moveTo(x0, y0 + 40); g.lineTo(x0 + 290, y0); g.lineTo(x0 + 290, y0 + 230); g.lineTo(x0, y0 + 270); g.closePath(); fs(g, GOLD, 7);
        g.save(); g.clip();
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
          const u0 = c / 4, u1 = (c + 1) / 4, v0 = r / 4, v1 = (r + 1) / 4, P = (u, v) => [x0 + 290 * u, y0 + 40 * (1 - u) + 230 * v + (40 - 40 * u) * v * 0];
          const q = [P(u0 + 0.02, v0 + 0.03), P(u1 - 0.02, v0 + 0.03), P(u1 - 0.02, v1 - 0.03), P(u0 + 0.02, v1 - 0.03)];
          g.beginPath(); q.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = (r + c + p) % 3 ? "#4a5fc8" : "#5a74dc"; g.fill();
        }
        g.restore();
        g.beginPath(); g.moveTo(x0 + 30, y0 + 70); g.lineTo(x0 + 130, y0 + 52); g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = 8; g.stroke();
      }
      rr(g, 40, 300, 920, 22, 10); fs(g, METD, 5);
    }, 1.2);
  }
  function dishBase() {   // the radar dish's foot (prop audit): thick tripod legs on foot pads, a turret with a window, a two-tone
    // mast up to the dish's pivot (the dish itself turns live, at y 30) and a gold yoke collar under it
    return bake(600, 720, (g) => {
      shadow(g, 300, 702, 250, 12);
      for (const [x0, x1] of [[140, 248], [460, 352]]) {
        g.beginPath(); g.moveTo(x0, 690); g.lineTo(x1, 470); g.strokeStyle = O; g.lineWidth = 40; g.stroke(); g.strokeStyle = METD; g.lineWidth = 26; g.stroke();
        g.beginPath(); g.moveTo(x0 - 5, 686); g.lineTo(x1 - 5, 474); g.strokeStyle = MET; g.lineWidth = 8; g.stroke();
        shape(g, () => rr(g, x0 - 50, 672, 100, 30, 10), METDD, 6, () => { g.fillStyle = METD; g.fillRect(x0 - 50, 672, 100, 10); });
      }
      shape(g, () => rr(g, 276, 44, 48, 360, 14), METD, 6, () => { g.fillStyle = MET; g.fillRect(276, 44, 15, 360); g.fillStyle = METDD; g.fillRect(310, 44, 16, 360); });
      for (const y of [150, 270]) shape(g, () => rr(g, 266, y, 68, 22, 9), GOLD, 5, () => { g.fillStyle = GOLDD; g.fillRect(266, y + 12, 68, 12); });
      shape(g, () => rr(g, 186, 380, 228, 136, 36), HULL, 7, () => { g.fillStyle = METD; g.fillRect(186, 470, 228, 50); g.fillStyle = MET; g.fillRect(186, 380, 228, 18); });
      flatWin(g, 300, 440, 32, true);
      rivets(g, 214, 386, 492, 5, 5);
      shape(g, () => rr(g, 252, 26, 96, 34, 14), GOLD, 6, () => { g.fillStyle = GOLDD; g.fillRect(252, 44, 96, 18); });
    }, 1.2);
  }
  function dishHead() {   // the dish (prop audit): a cream-lilac bowl with ribs, its darker mouth, a gold feed horn on thick
    // struts and a chunky yoke, seen side on (drawn turning live)
    return bake(520, 420, (g) => {
      shape(g, () => rr(g, 228, 236, 64, 96, 16), METD, 6, () => { g.fillStyle = MET; g.fillRect(228, 236, 20, 96); g.fillStyle = METDD; g.fillRect(274, 236, 20, 96); });
      const bowl = () => { g.beginPath(); g.moveTo(40, 100); g.quadraticCurveTo(260, 470, 480, 100); g.closePath(); };
      shape(g, bowl, "#ece4fb", 8, () => {
        g.fillStyle = "#d9cdf3"; g.beginPath(); g.moveTo(330, 100); g.quadraticCurveTo(340, 300, 260, 290); g.quadraticCurveTo(420, 260, 480, 100); g.closePath(); g.fill();   // the shaded side of the bowl
        g.strokeStyle = "#c7b9ea"; g.lineWidth = 8;
        for (const k of [0.32, 0.62]) { g.beginPath(); g.moveTo(40 + 220 * k, 100); g.quadraticCurveTo(260, 100 + 370 * (1 - k) * 0.95, 480 - 220 * k, 100); g.stroke(); }
        for (const x of [150, 260, 370]) { g.beginPath(); g.moveTo(x, 100); g.lineTo(x + (260 - x) * 0.3, 280); g.stroke(); }
      });
      shape(g, () => ell(g, 260, 100, 222, 34), "#cbbdf0", 8, () => { ell(g, 240, 92, 160, 20); g.fillStyle = "#b9a8e6"; g.fill(); });   // the mouth, seen into
      for (const x of [118, 402]) { g.beginPath(); g.moveTo(x, 104); g.lineTo(260, 44); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = METD; g.lineWidth = 8; g.stroke(); }
      shape(g, () => pts(g, [[236, 64], [284, 64], [274, 22], [246, 22]]), GOLD, 6, () => { g.fillStyle = GOLDD; g.fillRect(264, 18, 30, 50); });
      shape(g, () => rr(g, 238, 14, 44, 16, 6), GOLDD, 5);
    }, 1.6);
  }
  function mast() {   // an antenna mast (prop audit): a bold lattice of two-tone legs and X braces on a guy-wire anchor block,
    // a little dish halfway up, a gold platform and a red cap on top (its light blinks live)
    return bake(260, 1040, (g) => {
      shadow(g, 130, 1028, 124, 10);
      const B = 984, T = 150, xl = (y) => lerp(36, 106, (B - y) / (B - T)), xr = (y) => 260 - xl(y);
      for (const [x0, x1] of [[34, 112], [226, 148]]) { g.beginPath(); g.moveTo(x0, 986); g.lineTo(x1, 560); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = "#dcd6ec"; g.lineWidth = 3.5; g.stroke(); }   // guy wires
      g.beginPath();
      for (let k = 0; k < 8; k++) { const y0 = B - k * (B - T) / 8, y1 = y0 - (B - T) / 8; g.moveTo(xl(y0), y0); g.lineTo(xr(y1), y1); g.moveTo(xr(y0), y0); g.lineTo(xl(y1), y1); }
      g.strokeStyle = O; g.lineWidth = 18; g.stroke(); g.strokeStyle = METD; g.lineWidth = 9; g.stroke();
      g.beginPath(); for (let k = 1; k < 8; k++) { const y = B - k * (B - T) / 8; g.moveTo(xl(y), y); g.lineTo(xr(y), y); }
      g.strokeStyle = O; g.lineWidth = 15; g.stroke(); g.strokeStyle = METDD; g.lineWidth = 7; g.stroke();
      for (const sd of [-1, 1]) {
        const xa = sd < 0 ? xl(B) : xr(B), xb = sd < 0 ? xl(T) : xr(T);
        g.beginPath(); g.moveTo(xa, B); g.lineTo(xb, T); g.strokeStyle = O; g.lineWidth = 28; g.stroke(); g.strokeStyle = METD; g.lineWidth = 17; g.stroke();
        g.beginPath(); g.moveTo(xa - 3, B); g.lineTo(xb - 3, T); g.strokeStyle = MET; g.lineWidth = 5; g.stroke();
      }
      // the little dish on its arm, halfway up
      shape(g, () => rr(g, 56, 462, 36, 14, 5), METD, 4);
      shape(g, () => { g.beginPath(); g.ellipse(58, 469, 22, 46, 0, Math.PI * 0.5, Math.PI * 1.5); g.closePath(); }, "#ece4fb", 5, () => { g.fillStyle = "#d9cdf3"; g.fillRect(36, 469, 30, 50); });
      shape(g, () => circ(g, 30, 469, 9), GOLD, 4);
      // the anchor block, with the guy wires' eyes
      shape(g, () => rr(g, 20, 980, 220, 52, 12), METD, 6, () => { g.fillStyle = MET; g.fillRect(20, 980, 220, 15); g.fillStyle = METDD; g.fillRect(198, 980, 44, 60); });
      for (const x of [34, 226]) shape(g, () => circ(g, x, 986, 9), GOLD, 4);
      rivets(g, 70, 190, 1014, 4, 6);
      // the top: a gold platform, a pole, a gold ring, the red cap
      shape(g, () => rr(g, 94, T - 10, 72, 20, 7), GOLD, 5, () => { g.fillStyle = GOLDD; g.fillRect(94, T, 72, 12); });
      shape(g, () => rr(g, 121, 60, 18, 84, 6), METD, 5);
      shape(g, () => rr(g, 108, 90, 44, 16, 7), GOLD, 4);
      shape(g, () => circ(g, 130, 44, 22), CORAL, 5, () => { circ(g, 123, 37, 10); g.fillStyle = "#ffb3a8"; g.fill(); g.fillStyle = CORALD; g.fillRect(108, 54, 44, 14); });
    }, 1.2);
  }
  function lamp() {   // a moon lamp (prop audit): a moon-rock footing, a two-tone column with gold collars, a domed lantern
    // head with a gold rim and a star finial (its glow is live, round y 86)
    return bake(160, 560, (g) => {
      rockFoot(g, 80, 556, 60, 42, 1);
      shape(g, () => rr(g, 46, 490, 68, 30, 10), METDD, 5, () => { g.fillStyle = METD; g.fillRect(46, 490, 68, 10); });
      shape(g, () => rr(g, 61, 140, 38, 360, 13), METD, 5, () => { g.fillStyle = MET; g.fillRect(61, 140, 13, 360); g.fillStyle = METDD; g.fillRect(86, 140, 14, 360); });
      for (const y of [300, 460]) shape(g, () => rr(g, 52, y, 56, 22, 10), GOLD, 4, () => { g.fillStyle = GOLDD; g.fillRect(52, y + 12, 56, 11); });
      shape(g, () => rr(g, 66, 132, 28, 16, 5), METDD, 4);
      shape(g, () => rr(g, 34, 62, 92, 62, 22), "#ffe9a8", 6, () => { g.fillStyle = "#fff6d0"; g.fillRect(34, 62, 34, 62); g.fillStyle = GOLDD; g.fillRect(77, 62, 7, 62); circ(g, 54, 86, 8); g.fillStyle = CREAM; g.fill(); });
      shape(g, () => rr(g, 26, 114, 108, 24, 11), GOLD, 5, () => { g.fillStyle = GOLDD; g.fillRect(26, 127, 108, 12); });
      shape(g, () => { g.beginPath(); g.arc(80, 70, 46, Math.PI, 0); g.closePath(); }, GOLD, 5, () => { ell(g, 62, 48, 15, 8, -0.5); g.fillStyle = GOLDL; g.fill(); g.fillStyle = GOLDD; g.fillRect(100, 20, 30, 52); });
      star5(g, 80, 22, 14, 6.5); fs(g, GOLD, 4);
    }, 2);
  }
  const FLAGC = [[CORAL, CORALD, GOLD], [TEAL, TEALD, CREAM], [LILAC, LILACD, GOLD]];
  function flag(v) {   // a moon flag (prop audit): a waving two-tone flag with a star, a two-tone pole, a gold finial, a little
    // base plate on a moon rock
    const [c, cd, s] = FLAGC[v];
    return bake(240, 580, (g) => {
      rockFoot(g, 42, 576, 30, 22, v + 1);
      shape(g, () => rr(g, 18, 530, 44, 22, 7), METDD, 5, () => { g.fillStyle = METD; g.fillRect(18, 530, 44, 8); });
      shape(g, () => rr(g, 31, 40, 16, 494, 6), METD, 5, () => { g.fillStyle = MET; g.fillRect(31, 40, 6, 494); });
      const F = () => { g.beginPath(); g.moveTo(46, 60); g.bezierCurveTo(100, 38, 160, 86, 226, 62); g.lineTo(222, 192); g.bezierCurveTo(160, 216, 100, 168, 46, 190); g.closePath(); };
      shape(g, F, c, 6, () => { g.beginPath(); g.moveTo(128, 0); g.bezierCurveTo(146, 70, 146, 140, 126, 240); g.lineTo(184, 240); g.bezierCurveTo(202, 140, 202, 70, 184, 0); g.closePath(); g.fillStyle = cd; g.fill(); });
      star5(g, 92, 122, 34, 15); fs(g, s, 4);
      shape(g, () => circ(g, 39, 30, 15), GOLD, 5, () => { circ(g, 34, 25, 6); g.fillStyle = GOLDL; g.fill(); });
    }, 1.4);
  }
  function crater(v) {   // a crater lying in the dust (prop audit): a flat apron, a raised rim lit at the back, a shaded back
    // wall, a darker floor at the front with a little crater in it, pebbles on the rim
    return bake(900, [280, 265, 280][v], (g) => {   // v1 cut to 265 so its rim reaches the bottom row (it floated)
      const cx = 450, cy = 150, rx = [370, 320, 380][v], ry = [96, 84, 104][v];
      ell(g, cx, cy + 6, rx + 26, ry + 24); fs(g, MOON0, 5);
      ell(g, cx, cy - 4, rx + 16, ry + 14); g.fillStyle = MOONL; g.fill();
      shape(g, () => ell(g, cx, cy + 4, rx, ry), MOON1, 6, () => {
        ell(g, cx + rx * 0.04, cy + ry * 0.36, rx * 0.97, ry * 0.86); g.fillStyle = MOOND; g.fill();
        ell(g, cx + rx * 0.08, cy + ry * 0.56, rx * 0.86, ry * 0.7); g.fillStyle = MOONDD; g.fill();
        ell(g, cx - rx * 0.3, cy + ry * 0.66, rx * 0.36, ry * 0.22); g.fillStyle = "#998eb8"; g.fill();
        const sx = cx + rx * (v === 1 ? -0.42 : 0.38), sy = cy + ry * 0.5, sr = rx * 0.1;
        ell(g, sx + sr * 0.05, sy + sr * 0.12, sr * 1.15, sr * 0.5); g.fillStyle = MOOND; g.fill();
        ell(g, sx, sy, sr, sr * 0.38); g.fillStyle = "#766a96"; g.fill();
      });
      for (const a of [-2.5 + v * 0.3, -0.9 - v * 0.2, 2.75]) pebble(g, cx + Math.cos(a) * (rx + 8), cy - 4 + Math.sin(a) * (ry + 6), 20, [MOON1, MOONL, MOOND], 5);
    }, 1.2);
  }
  const BOULC = [[MOON1, MOONL, "#a196c0", "#857aa6"], ["#c4b6d6", "#e2d8f0", "#9f8fbb", "#806f9e"], ["#c0b8d2", "#e4dcef", "#9f96b8", "#827a9e"]];
  function boulder(v) {   // a long moon boulder (prop audit): a chunky faceted slab, a lit top plane, a darker end and foot,
    // two craters on its face, a crystal sprout tucked against it
    const [c, l, d, dd] = BOULC[v], k = [1, 0.86, 1.12][v], Y = (y) => 440 - (440 - y) * k;
    return bake(620, 460, (g) => {
      shadow(g, 310, 440, 280, 16);
      const S = [[36, 440], [50, Y(344)], [112, Y(270)], [232, Y(228)], [372, Y(238)], [484, Y(272)], [566, Y(340)], [590, 440]];
      const R = [[60, Y(350)], [184, Y(318)], [330, Y(326)], [466, Y(338)], [552, Y(362)]];   // the ridge where the top plane meets the face
      shape(g, () => pts(g, S), c, 7, () => {
        pts(g, [S[1], S[2], S[3], S[4], S[5], S[6], R[4], R[3], R[2], R[1], R[0]]); g.fillStyle = l; g.fill();
        pts(g, [R[3], R[4], S[6], S[7], [470, 440]]); g.fillStyle = d; g.fill();
        pts(g, [[0, 440], [620, 440], [620, 416], [300, 420], [0, 412]]); g.fillStyle = d; g.fill();
        flatCrater(g, [180, 290, 180][v], Y(384), 34, l, dd); flatCrater(g, [356, 420, 300][v], Y(398), 21, l, dd);
      });
      const cx = [470, 160, 420][v], cc = [PINK, TEAL, LILAC][v], cl = [PINKL, TEALL, LILACL][v];
      for (const [dx, h, a] of [[-30, 80, -0.4], [32, 70, 0.4], [0, 120, 0]]) shard(g, cx + dx, 444, 16, h, a, cc, cl, 5);
      for (const [px, py, pr] of [[[56, 446, 14], [600, 448, 10]], [[40, 448, 11], [560, 446, 15]], [[60, 446, 15], [596, 449, 10]]][v]) pebble(g, px, py, pr, [c, l, d], 4);
    }, 1.1);
  }
  const ROCKLC = [[MOON1, MOONL, MOOND], ["#c4b6d6", "#ded2ec", "#a696c0"], [MOOND, MOON1, MOONDD]];
  function rockl(v) {   // little rocks by the kerb (prop audit): faceted, each with a lit top and a dark side, a tiny crater on
    // one and a crystal sprout by another (each cut to its rocks' feet so they sit on the dust)
    return bake(320, [157, 156, 161][v], (g) => {
      const list = [[[90, 120, 60], [190, 130, 40], [250, 140, 26]], [[80, 130, 40], [170, 116, 64], [260, 140, 24]], [[110, 126, 56], [220, 140, 34], [40, 144, 20]]][v];
      list.forEach(([x, y, r], n) => { const yb = y + r * 0.38; shadow(g, x + r * 0.1, yb, r * 1.12, r * 0.16); });
      list.forEach(([x, y, r], n) => {
        const yb = y + r * 0.38, cols = ROCKLC[(n + v) % 3];
        facetRock(g, x, yb, r, r * 0.82, cols, n + v * 2);
        if (n === 0) flatCrater(g, x - r * 0.2, yb - r * 0.22, r * 0.16, cols[1], cols[2] === MOONDD ? "#7f749e" : MOONDD);
      });
      const [x1, y1, r1] = list[1], yb1 = y1 + r1 * 0.38;
      shard(g, x1 + r1 * 0.82, yb1 + 1, 6, 26, 0.35, [TEAL, PINK, LILAC][v], [TEALL, PINKL, LILACL][v], 3);
      shard(g, x1 + r1 * 0.68, yb1 + 1, 7, 36, 0.05, [TEAL, PINK, LILAC][v], [TEALL, PINKL, LILACL][v], 3);
    }, 2);
  }
  function rover() {   // a little moon buggy: six mesh wheels, a cream body, a dish and a little light (nobody in it)
    return bake(520, 360, (g) => {
      shadow(g, 260, 344, 230, 12);
      rr(g, 70, 170, 380, 110, 40); fs(g, CREAM, 7);
      rr(g, 90, 190, 340, 30, 14); fs(g, CORAL, 4);
      rr(g, 150, 110, 140, 70, 24); fs(g, TEALL, 6); ell(g, 190, 132, 24, 10, -0.3); g.fillStyle = "rgba(255,255,255,.8)"; g.fill();
      rr(g, 330, 70, 12, 110, 5); fs(g, METD, 4);
      g.beginPath(); g.ellipse(336, 64, 56, 22, 0.4, Math.PI * 0.05, Math.PI * 1.05); g.closePath(); fs(g, CREAM, 5);
      for (const x of [110, 260, 410]) { circ(g, x, 290, 50); fs(g, "#5b4f6e", 7); circ(g, x, 290, 30); fs(g, METD, 5); g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.moveTo(x, 290); g.lineTo(x + Math.cos(a) * 44, 290 + Math.sin(a) * 44); } g.strokeStyle = METDD; g.lineWidth = 4; g.stroke(); circ(g, x, 290, 10); fs(g, GOLD, 4); }
      circ(g, 452, 210, 18); fs(g, "#fff3c4", 5);
    }, 1.6);
  }
  function crates() {   // supply crates (prop audit): cargo boxes with metal corner brackets, latches and a stencil band, a
    // shaded foot; the top one open, its lid tipped back, gems and a moon rock showing
    return bake(520, 420, (g) => {
      shadow(g, 260, 404, 236, 12);
      const box = (x, y, w, h, c, cd, open) => {
        shape(g, () => rr(g, x, y, w, h, 14), c, 7, () => {
          g.fillStyle = cd; g.fillRect(x, y + h * 0.8, w, h * 0.3);
          rr(g, x + 12, y + h * 0.36, w - 24, h * 0.26, 6); g.fill();
          star5(g, x + w / 2, y + h * 0.49, h * 0.1, h * 0.045); g.fillStyle = CREAM; g.fill();
          for (const [bx, by] of [[x, y], [x + w - 32, y], [x, y + h - 32], [x + w - 32, y + h - 32]]) {
            rr(g, bx, by, 32, 32, 4); g.fillStyle = METD; g.fill();
            circ(g, bx + 16, by + 16, 5); g.fillStyle = METDD; g.fill();
          }
        });
        if (!open) shape(g, () => rr(g, x + w / 2 - 16, y - 8, 32, 30, 6), METD, 5, () => { g.fillStyle = METDD; g.fillRect(x + w / 2 - 16, y + 8, 32, 16); });
      };
      box(40, 220, 200, 180, CORAL, CORALD);
      box(252, 232, 190, 170, TEAL, TEALD);
      // the open crate on top: its lid tipped back, what's in it, then its front
      const x = 150, y = 92, w = 184, h = 128;
      shape(g, () => pts(g, [[x + 4, y + 6], [x + w - 4, y + 6], [x + w - 26, y - 42], [x + 22, y - 52]]), GOLDD, 6, () => { g.fillStyle = "#c98a20"; g.fillRect(x, y - 20, w, 30); });
      shape(g, () => rr(g, x + 8, y - 8, w - 16, 22, 6), "#8a5a3a", 5);
      pebble(g, x + 48, y - 2, 22, [MOON1, MOONL, MOOND], 5);
      gem(g, x + 132, y - 4, 40, [TEALL, TEAL, TEALD, "#e6fbf8"]);
      gem(g, x + 92, y - 10, 50, ["#ffd1e0", "#ff8fb0", "#d9557e", "#ffe8ef"]);
      box(x, y, w, h, GOLD, GOLDD, true);
    }, 1.6);
  }
  function pad() {   // a landing pad (prop audit): a darker edge, a bevelled deck, a gold ring and two-tone star, gold landing
    // lights round the rim (they blink live) and a ramp down its front
    return bake(920, 280, (g) => {
      ell(g, 460, 170, 440, 96); fs(g, METDD, 7);
      shape(g, () => ell(g, 460, 150, 440, 96), HULL, 7, () => { ell(g, 456, 144, 410, 82); g.fillStyle = MET; g.fill(); });
      ell(g, 460, 150, 330, 70); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 9; g.stroke();
      g.save(); g.translate(460, 150); g.scale(1, 0.22); star5(g, 0, 0, 260, 110); g.restore(); fs(g, GOLD, 5);
      g.save(); g.translate(452, 146); g.scale(1, 0.22); star5(g, 0, 0, 170, 70); g.restore(); g.fillStyle = GOLDL; g.fill();
      for (let n = 0; n < 8; n++) { const a = n * TAU / 8, lx = 460 + Math.cos(a) * 405, ly = 150 + Math.sin(a) * 95; circ(g, lx, ly, 15); fs(g, GOLD, 4); circ(g, lx - 4, ly - 4, 5); g.fillStyle = GOLDL; g.fill(); }
      shape(g, () => pts(g, [[600, 232], [716, 224], [772, 274], [574, 276]]), METD, 6, () => { g.fillStyle = MET; g.fillRect(560, 224, 230, 12); g.fillStyle = METDD; for (const yy of [248, 262]) g.fillRect(560, yy, 230, 5); });
    }, 1.4);
  }
  // the rocket and its launch tower (the rocket is drawn live: it sits, then launches)
  const RK = { w: 760, h: 1560, padY: 1480, rx: 300 };
  function rocketTower() {   // (prop audit) a concrete pad with a flame trench; a chunky red gantry: two two-tone girder legs,
    // bold cream X braces, swing-arm platforms with gold railings reaching to the rocket, a top deck and a gold beacon
    return bake(RK.w, RK.h, (g) => {
      shadow(g, 380, 1542, 350, 14);
      shape(g, () => rr(g, 40, 1452, 680, 90, 24), METD, 8, () => { g.fillStyle = MET; g.fillRect(40, 1452, 680, 26); g.fillStyle = METDD; g.fillRect(40, 1514, 680, 30); });
      shape(g, () => rr(g, RK.rx - 96, 1486, 192, 50, 14), "#5b4f6e", 6, () => { g.fillStyle = "#463c5a"; g.fillRect(RK.rx - 96, 1486, 192, 18); });   // the flame trench
      rivets(g, 470, 690, 1500, 6, 6);
      const tx = 560, L0 = tx - 100, L1 = tx - 60, R0 = tx + 60, R1 = tx + 100, top = 230, bot = 1460, n = 10, st = (bot - top) / n;
      g.beginPath(); for (let k = 0; k < n; k++) { const y0 = bot - k * st, y1 = y0 - st; g.moveTo(L1, y0); g.lineTo(R0, y1); g.moveTo(R0, y0); g.lineTo(L1, y1); }
      g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = CREAM; g.lineWidth = 12; g.stroke();
      for (let k = 1; k < n; k++) { const y = bot - k * st; shape(g, () => rr(g, L1 - 4, y - 9, R0 - L1 + 8, 18, 6), CORALD, 5); }
      for (const [a, b] of [[L0, L1], [R0, R1]]) shape(g, () => rr(g, a, top, b - a, bot - top, 8), CORAL, 7, () => { g.fillStyle = CORALD; g.fillRect(a + 24, top, 20, bot - top); g.fillStyle = "#ffb3a8"; g.fillRect(a, top, 9, bot - top); });
      for (const y of [520, 900, 1250]) {   // the swing arms, a truss under each, a gold railing along it
        g.beginPath(); g.moveTo(L0, y + 96); g.lineTo(440, y + 28); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = METDD; g.lineWidth = 8; g.stroke();
        for (const x of [412, 436]) shape(g, () => rr(g, x, y - 46, 12, 50, 4), GOLD, 4);
        shape(g, () => rr(g, 404, y - 54, L0 - 404, 14, 6), GOLD, 4);
        shape(g, () => rr(g, 392, y, L0 - 392 + 6, 30, 8), METD, 6, () => { g.fillStyle = MET; g.fillRect(392, y, L0 - 386, 10); });
      }
      // the top deck, its railing, the beacon
      for (const x of [tx - 112, tx - 56, tx + 44, tx + 100]) shape(g, () => rr(g, x, top - 76, 12, 50, 4), GOLD, 4);
      shape(g, () => rr(g, tx - 120, top - 84, 240, 14, 6), GOLD, 4);
      shape(g, () => rr(g, tx - 126, top - 30, 252, 38, 10), GOLD, 6, () => { g.fillStyle = GOLDD; g.fillRect(tx - 126, top - 10, 252, 20); });
      shape(g, () => rr(g, tx - 9, top - 128, 18, 100, 6), METD, 5);
      shape(g, () => circ(g, tx, top - 140, 28), GOLD, 6, () => { circ(g, tx - 9, top - 150, 11); g.fillStyle = GOLDL; g.fill(); g.fillStyle = GOLDD; g.fillRect(tx + 8, top - 170, 30, 60); });
      shape(g, () => rr(g, tx - 20, top - 178, 40, 16, 7), METD, 5);
    }, 1);
  }
  function rocket() {   // a friendly rocket: a cream body, coral fins and nose, round windows, a gold band
    return bake(340, 1000, (g) => {
      const cx = 170;
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(cx + sd * 90, 700); g.quadraticCurveTo(cx + sd * 170, 820, cx + sd * 160, 960); g.lineTo(cx + sd * 80, 900); g.closePath(); fs(g, CORAL, 7); }
      g.beginPath(); g.moveTo(cx - 100, 920); g.quadraticCurveTo(cx - 130, 420, cx, 40); g.quadraticCurveTo(cx + 130, 420, cx + 100, 920); g.closePath(); fs(g, CREAM, 8);
      g.save(); g.clip(); g.fillStyle = CORAL; g.fillRect(0, 0, 340, 230); g.fillStyle = "rgba(90,70,150,.1)"; g.fillRect(cx + 40, 0, 200, 1000);
      g.fillStyle = GOLD; g.fillRect(0, 600, 340, 40); g.restore();
      g.beginPath(); g.moveTo(cx - 100, 920); g.quadraticCurveTo(cx - 130, 420, cx, 40); g.quadraticCurveTo(cx + 130, 420, cx + 100, 920); g.closePath(); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      porthole(g, cx, 360, 54, true); porthole(g, cx, 500, 32, false);
      rr(g, cx - 70, 900, 140, 60, 16); fs(g, METD, 6);
      g.beginPath(); g.moveTo(cx - 60, 90); g.quadraticCurveTo(cx - 78, 300, cx - 70, 520); g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 14; g.lineCap = "round"; g.stroke();
    }, 1);
  }
  function plinth() {   // a beetle statue's plinth (prop audit): a stone drum with a darker side and block joints, a cap with a
    // lit top, a base step, and a gold plaque with a beetle on it (the golden beetle itself is Beetle Match's own art, live)
    return bake(320, 300, (g) => {
      shadow(g, 160, 290, 146, 9);
      shape(g, () => rr(g, 28, 258, 264, 30, 10), METD, 6, () => { g.fillStyle = MET; g.fillRect(28, 258, 264, 9); g.fillStyle = METDD; g.fillRect(250, 258, 44, 32); });
      shape(g, () => rr(g, 42, 124, 236, 140, 26), MOONL, 7, () => {
        g.fillStyle = MOON1; g.fillRect(214, 120, 70, 150);
        g.fillStyle = MOOND; g.fillRect(40, 190, 240, 5); for (const [x, y0] of [[110, 124], [200, 124], [80, 195], [160, 195], [240, 195]]) g.fillRect(x, y0, 5, 66);
      });
      shape(g, () => rr(g, 24, 100, 272, 40, 16), METD, 6, () => { g.fillStyle = MET; g.fillRect(24, 100, 272, 13); g.fillStyle = METDD; g.fillRect(250, 100, 50, 42); });
      shape(g, () => rr(g, 112, 158, 96, 78, 12), GOLD, 5, () => {
        g.fillStyle = GOLDD; g.fillRect(112, 222, 96, 16);
        g.strokeStyle = GOLDD; g.lineWidth = 6; g.lineCap = "round"; g.beginPath();
        for (const sd of [-1, 1]) for (const [y, dx, dy] of [[186, 18, -6], [198, 20, 2], [210, 17, 9]]) { g.moveTo(160 + sd * 8, y); g.lineTo(160 + sd * dx, y + dy); }
        g.stroke();
        ell(g, 160, 199, 13, 17); g.fillStyle = GOLDD; g.fill(); circ(g, 160, 177, 8); g.fill();
        g.fillStyle = GOLD; g.fillRect(157.5, 186, 5, 30);
      });
    }, 2);
  }
  // THE CLOCK GATE: the moon base's great domed gate over the road. 1900 x 1500 (1 px = ~3.9 world)
  const GT = { w: 1900, h: 1500, clock: [950, 330, 130], lights: [], beacons: [[330, 250], [1570, 250]] };
  function gate() {
    GT.lights.length = 0;   // (baked again each time the world is loaded)
    return bake(GT.w, GT.h, (g) => {
      const ax = 950, ay = 1500, ar = 560;   // the opening: a round arch, the road under it
      // the two towers: domed, with panels, round windows and gold bands
      for (const tx of [330, 1570]) {
        rr(g, tx - 210, 560, 420, 940, 40); fs(g, HULL, 10);
        g.save(); rr(g, tx - 210, 560, 420, 940, 40); g.clip();
        g.fillStyle = "rgba(90,70,150,.1)"; g.fillRect(tx + 60, 560, 200, 940);
        g.strokeStyle = METD; g.lineWidth = 6;
        for (let y = 660; y < 1500; y += 120) { g.beginPath(); g.moveTo(tx - 210, y); g.lineTo(tx + 210, y); g.stroke(); rivets(g, tx - 180, tx + 180, y - 16, 8, 5); }
        g.restore();
        rr(g, tx - 210, 560, 420, 940, 40); g.strokeStyle = O; g.lineWidth = 10; g.stroke();
        for (const y of [760, 1000, 1240]) porthole(g, tx, y, 70, y === 1000);
        rr(g, tx - 240, 520, 480, 70, 30); fs(g, GOLD, 9);
        g.beginPath(); g.arc(tx, 520, 210, Math.PI, 0); g.closePath(); fs(g, [TEALL, PINKL][tx > 900 ? 1 : 0], 10);
        g.save(); g.beginPath(); g.arc(tx, 520, 210, Math.PI, 0); g.closePath(); g.clip();
        g.strokeStyle = [TEAL, PINK][tx > 900 ? 1 : 0]; g.lineWidth = 8; for (const k of [0.33, 0.66]) { g.beginPath(); g.ellipse(tx, 520, 210 * k, 210, 0, Math.PI, 0); g.stroke(); }
        g.beginPath(); g.moveTo(tx - 210, 420); g.lineTo(tx + 210, 420); g.stroke(); g.restore();
        g.beginPath(); g.arc(tx, 520, 210, Math.PI, 0); g.strokeStyle = O; g.lineWidth = 10; g.stroke();
        g.beginPath(); g.arc(tx, 520, 176, Math.PI * 1.18, Math.PI * 1.38); g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 18; g.lineCap = "round"; g.stroke();
        rr(g, tx - 10, 250, 20, 80, 8); fs(g, METD, 5);
      }
      // the bridge over the road: a wide band with lights, the arch cut out of it
      g.beginPath(); g.moveTo(480, 640); g.lineTo(1420, 640); g.lineTo(1420, 1500); g.lineTo(ax + ar, ay); g.arc(ax, ay, ar, 0, Math.PI, true); g.lineTo(480, 1500); g.closePath(); fs(g, LILACL, 10);
      g.save(); g.beginPath(); g.moveTo(480, 640); g.lineTo(1420, 640); g.lineTo(1420, 1500); g.lineTo(ax + ar, ay); g.arc(ax, ay, ar, 0, Math.PI, true); g.lineTo(480, 1500); g.closePath(); g.clip();
      g.strokeStyle = "rgba(122,90,190,.35)"; g.lineWidth = 5;
      for (let y = 700; y < 1500; y += 64) { g.beginPath(); g.moveTo(480, y); g.lineTo(1420, y); g.stroke(); }
      for (let y = 700, row = 0; y < 1500; y += 64, row++) for (let x = 480 + (row % 2) * 60; x < 1420; x += 120) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 64); g.stroke(); }
      g.restore();
      // the arch's rim: gold, with lights all round it (they chase live)
      g.beginPath(); g.arc(ax, ay, ar + 30, Math.PI, 0); g.strokeStyle = O; g.lineWidth = 80; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 62; g.stroke();
      g.beginPath(); g.arc(ax, ay, ar + 30, Math.PI, 0); g.strokeStyle = GOLDD; g.lineWidth = 6; g.setLineDash([2, 70]); g.stroke(); g.setLineDash([]);
      for (let k = 0; k <= 16; k++) { const a = Math.PI + k / 16 * Math.PI; GT.lights.push([ax + Math.cos(a) * (ar + 30), ay + Math.sin(a) * (ar + 30)]); }
      // the top: a band of gold, a dome for the clock, a crescent moon on top
      rr(g, 440, 600, 1020, 80, 30); fs(g, GOLD, 10);
      for (let x = 500; x < 1420; x += 80) { star5(g, x, 640, 18, 8); fs(g, CREAM, 3); }
      g.beginPath(); g.arc(950, 600, 300, Math.PI, 0); g.closePath(); fs(g, "#7a64d0", 10);   // (a bright violet, so it shows against the night)
      g.save(); g.beginPath(); g.arc(950, 600, 300, Math.PI, 0); g.closePath(); g.clip();
      for (let k = 0; k < 30; k++) { const a = rnd() * Math.PI, r = rnd() * 280; circ(g, 950 + Math.cos(a) * r, 600 - Math.sin(a) * r, 3 + rnd() * 4); g.fillStyle = k % 4 ? CREAM : GOLD; g.fill(); }
      g.restore();
      g.beginPath(); g.arc(950, 600, 300, Math.PI, 0); g.strokeStyle = O; g.lineWidth = 10; g.stroke();
      g.beginPath(); g.arc(950, 600, 276, Math.PI, 0); g.strokeStyle = GOLD; g.lineWidth = 12; g.stroke();
      circ(g, GT.clock[0], GT.clock[1], GT.clock[2] + 34); fs(g, GOLD, 10);
      // the crescent moon finial
      g.beginPath(); g.arc(950, 150, 80, Math.PI * 0.2, Math.PI * 1.8); g.arc(985, 140, 64, Math.PI * 1.75, Math.PI * 0.25, true); g.closePath(); fs(g, GOLD, 8);
      rr(g, 940, 228, 20, 70, 8); fs(g, METD, 5);
      // the name
      rr(g, 690, 690, 520, 90, 30); fs(g, NAVY, 8); words(g, "Moon Base", 950, 735, 480, 66, GOLDL);
    }, 1);
  }
  function pylon() {   // a light pylon by the launch ramp (prop audit): a tapered two-tone tower on coral fins, gold bands, a
    // gold collar and a gold star light on top (its glow is live, round y 86)
    return bake(180, 760, (g) => {
      const hw = (y) => lerp(36, 10, (748 - y) / 618);
      for (const sd of [-1, 1]) shape(g, () => { g.beginPath(); g.moveTo(90 + sd * 26, 590); g.quadraticCurveTo(90 + sd * 68, 670, 90 + sd * 78, 744); g.lineTo(90 + sd * 30, 744); g.closePath(); }, CORAL, 5, () => { g.fillStyle = CORALD; g.fillRect(sd < 0 ? 0 : 90, 708, 90, 50); });
      shape(g, () => pts(g, [[54, 748], [80, 130], [100, 130], [126, 748]]), HULL, 6, () => {
        pts(g, [[54, 748], [80, 130], [87, 130], [70, 748]]); g.fillStyle = MET; g.fill();
        pts(g, [[108, 748], [94, 130], [100, 130], [126, 748]]); g.fillStyle = METD; g.fill();
      });
      for (const y of [260, 420, 580]) { const w = hw(y) + 7; shape(g, () => rr(g, 90 - w, y, w * 2, 20, 8), GOLD, 4, () => { g.fillStyle = GOLDD; g.fillRect(90 - w, y + 11, w * 2, 10); }); }
      shape(g, () => rr(g, 34, 736, 112, 20, 8), METDD, 5, () => { g.fillStyle = METD; g.fillRect(34, 736, 112, 7); });
      shape(g, () => rr(g, 70, 116, 40, 20, 8), GOLD, 4, () => { g.fillStyle = GOLDD; g.fillRect(70, 127, 40, 10); });
      shape(g, () => star5(g, 90, 80, 50, 24), GOLD, 6, () => { star5(g, 85, 74, 32, 15); g.fillStyle = GOLDL; g.fill(); circ(g, 82, 72, 7); g.fillStyle = CREAM; g.fill(); });
    }, 1.4);
  }

  // ---------- out in space ----------
  const LANTC = [[PINK, PINKL, PINKD], [GOLD, GOLDL, GOLDD], [TEAL, TEALL, TEALD], [LILAC, LILACL, LILACD]];
  function lantern(v) {   // a STAR LANTERN: a puffy five-point paper star with ribs, a gold cap and a tassel
    const [c, l, d] = LANTC[v];
    return bake(260, 340, (g) => {
      rr(g, 122, 6, 16, 40, 6); fs(g, GOLD, 4);
      star5(g, 130, 160, 116, 62); g.lineJoin = "round"; fs(g, c, 7);
      g.save(); star5(g, 130, 160, 116, 62); g.clip();
      ell(g, 150, 190, 100, 90); g.fillStyle = "rgba(255,255,255,.0)"; g.fill();
      g.strokeStyle = d; g.lineWidth = 5;
      for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; g.beginPath(); g.moveTo(130, 160); g.lineTo(130 + Math.cos(a) * 116, 160 + Math.sin(a) * 116); g.stroke(); }
      circ(g, 130, 160, 46); g.fillStyle = l; g.fill();
      g.restore();
      star5(g, 130, 160, 116, 62); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      circ(g, 130, 160, 18); g.fillStyle = "#fffbe6"; g.fill();
      rr(g, 108, 40, 44, 22, 8); fs(g, GOLD, 5);
      g.beginPath(); g.moveTo(130, 262); g.lineTo(130, 296); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      g.beginPath(); g.moveTo(118, 296); g.lineTo(142, 296); g.lineTo(136, 330); g.lineTo(124, 330); g.closePath(); fs(g, GOLD, 4);
      ell(g, 92, 108, 16, 8, -0.7); g.fillStyle = "rgba(255,255,255,.85)"; g.fill();
    }, 1.6);
  }
  function satellite() {   // a satellite: a gold-foil body, two blue solar wings, a little dish (its light blinks live)
    return bake(460, 260, (g) => {
      for (const x0 of [10, 300]) { rr(g, x0, 90, 150, 80, 8); fs(g, "#4a5fc8", 6); g.strokeStyle = "rgba(170,190,255,.6)"; g.lineWidth = 3; for (const x of [x0 + 50, x0 + 100]) { g.beginPath(); g.moveTo(x, 94); g.lineTo(x, 166); g.stroke(); } g.beginPath(); g.moveTo(x0 + 4, 130); g.lineTo(x0 + 146, 130); g.stroke(); }
      rr(g, 160, 124, 140, 12, 5); fs(g, METD, 4);
      rr(g, 180, 70, 100, 120, 18); fs(g, GOLD, 6);
      g.strokeStyle = GOLDD; g.lineWidth = 4; for (const y of [100, 130, 160]) { g.beginPath(); g.moveTo(186, y); g.quadraticCurveTo(230, y + 8, 274, y); g.stroke(); }
      g.beginPath(); g.ellipse(230, 50, 46, 18, 0, Math.PI * 0.05, Math.PI * 0.95); g.closePath(); fs(g, CREAM, 5);
      rr(g, 226, 28, 8, 46, 4); fs(g, METD, 3);
    }, 1.6);
  }
  const RROCKC = [[ROCK, ROCKL, ROCKD], ["#c4a88e", "#e2c8ae", "#a08670"], ["#a8a2c0", "#cac4dc", "#85809e"]];
  // (round 6, Jaime: "these moon rocks, I just know we can make them way better") a chunky faceted space rock with real
  // form: an irregular silhouette, flat facets toned by which way they face the light (upper left), a rim light on the
  // lit edge, layered craters (a raised rim, a dark floor, an inner shadow under the lit side, a bright lip opposite,
  // little craters in the big ones), cracks, pebbles and dust floating round it, frost and a crystal shard on some
  const LIGHT = -2.36;   // the light comes from the upper left
  function pit(g, x, y, r, c, l, d, dd) {
    g.beginPath(); g.ellipse(x, y, r * 1.12, r * 0.92, 0, 0, TAU); g.fillStyle = l; g.fill();
    g.beginPath(); g.ellipse(x, y, r, r * 0.8, 0, 0, TAU); g.fillStyle = d; g.fill();
    g.save(); g.beginPath(); g.ellipse(x, y, r, r * 0.8, 0, 0, TAU); g.clip();
    g.beginPath(); g.ellipse(x - r * 0.3, y - r * 0.28, r, r * 0.8, 0, 0, TAU); g.ellipse(x + r * 0.2, y + r * 0.1, r * 1.05, r * 0.85, 0, 0, TAU, true); g.fillStyle = dd; g.fill("evenodd");
    g.restore();
    g.beginPath(); g.ellipse(x, y, r * 1.02, r * 0.84, 0, -0.2, 1.9); g.strokeStyle = "rgba(255,248,255,.75)"; g.lineWidth = Math.max(1.5, r * 0.12); g.lineCap = "round"; g.stroke();
    g.beginPath(); g.ellipse(x, y, r * 1.12, r * 0.92, 0, 0, TAU); g.strokeStyle = "rgba(60,40,90,.45)"; g.lineWidth = Math.max(1, r * 0.06); g.stroke();
  }
  function richRock(g, cx, cy, rx, ry, cols, sd, frost, lw) {
    const [c, l, d] = cols, dd = "rgba(50,34,80,.55)";
    seed = sd; const n = 11, P = [];
    for (let k = 0; k < n; k++) { const a = k / n * TAU + (rnd() - 0.5) * 0.25, f = 0.78 + rnd() * 0.3; P.push([cx + Math.cos(a) * rx * f, cy + Math.sin(a) * ry * f]); }
    const path = () => { g.beginPath(); P.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
    path(); g.fillStyle = c; g.fill();
    g.save(); path(); g.clip();
    const ox = cx - rx * 0.12, oy = cy - ry * 0.12, Q = P.map(([x, y]) => { const f = 0.5 + rnd() * 0.12; return [ox + (x - ox) * f, oy + (y - oy) * f]; });
    for (let k = 0; k < n; k++) {   // the outer facets (inner ring to the edge), toned by where they face
      const [ax, ay] = P[k], [bx, by] = P[(k + 1) % n], f = Math.cos(Math.atan2((ay + by) / 2 - oy, (ax + bx) / 2 - ox) - LIGHT);
      g.beginPath(); g.moveTo(Q[k][0], Q[k][1]); g.lineTo(ax, ay); g.lineTo(bx, by); g.lineTo(Q[(k + 1) % n][0], Q[(k + 1) % n][1]); g.closePath();
      g.fillStyle = f > 0.55 ? l : f > -0.1 ? c : d; g.fill(); if (f < -0.6) { g.fillStyle = "rgba(40,25,60,.3)"; g.fill(); }
    }
    g.beginPath(); Q.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = c; g.fill();   // the broad front face
    g.save(); g.clip(); g.beginPath(); g.ellipse(ox - rx * 0.18, oy - ry * 0.18, rx * 0.4, ry * 0.32, 0, 0, TAU); g.fillStyle = l; g.globalAlpha = 0.45; g.fill(); g.globalAlpha = 1; g.restore();
    g.strokeStyle = "rgba(60,40,90,.3)"; g.lineWidth = Math.max(1.5, lw * 0.4);
    g.beginPath(); Q.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); for (let k = 0; k < n; k++) { g.moveTo(Q[k][0], Q[k][1]); g.lineTo(P[k][0], P[k][1]); } g.stroke();
    const used = [];
    for (let k = 0, tries = 0; k < 6 && tries < 40; tries++) {   // craters spread over it, a few with little ones in them
      const a = rnd() * TAU, f = 0.15 + rnd() * 0.6, x = cx + Math.cos(a) * rx * f, y = cy + Math.sin(a) * ry * f, r = rx * (0.07 + rnd() * 0.13);
      if (used.some(([ux, uy, ur]) => Math.hypot(ux - x, uy - y) < (ur + r) * 1.15)) continue; used.push([x, y, r]); k++;
      pit(g, x, y, r, c, l, d, dd); if (r > rx * 0.16) pit(g, x + r * 0.35, y + r * 0.2, r * 0.3, c, l, d, dd);
    }
    g.strokeStyle = "rgba(50,34,80,.45)"; g.lineWidth = Math.max(1.5, lw * 0.35); g.lineCap = "round";
    for (let k = 0; k < 3; k++) { const x0 = cx + (rnd() - 0.5) * rx, y0 = cy + (rnd() - 0.5) * ry; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + rx * 0.15, y0 + ry * 0.1); g.lineTo(x0 + rx * 0.22, y0 + ry * 0.24); g.stroke(); }
    if (frost) { g.fillStyle = "rgba(240,252,255,.9)"; for (let k = 0; k < 26; k++) { const a = LIGHT + (rnd() - 0.5) * 1.6, f = 0.55 + rnd() * 0.4; g.beginPath(); g.arc(cx + Math.cos(a) * rx * f, cy + Math.sin(a) * ry * f, 1.5 + rnd() * 3.5, 0, TAU); g.fill(); } }
    g.restore();
    path(); g.strokeStyle = O; g.lineWidth = lw; g.lineJoin = "round"; g.stroke();
    g.strokeStyle = "rgba(255,246,255,.85)"; g.lineWidth = lw * 0.7; g.lineCap = "round";
    for (let k = 0; k < n; k++) { const [ax, ay] = P[k], [bx, by] = P[(k + 1) % n], f = Math.cos(Math.atan2((ay + by) / 2 - cy, (ax + bx) / 2 - cx) - LIGHT); if (f < 0.35) continue; g.beginPath(); g.moveTo(ax + (cx - ax) * 0.035, ay + (cy - ay) * 0.035); g.lineTo(bx + (cx - bx) * 0.035, by + (cy - by) * 0.035); g.stroke(); }
    if (frost) {
      const [px, py] = P[7], a = Math.atan2(py - cy, px - cx);
      g.save(); g.translate(px, py); g.rotate(a + Math.PI / 2);
      g.beginPath(); g.moveTo(-rx * 0.07, rx * 0.05); g.lineTo(-rx * 0.07, -rx * 0.12); g.lineTo(0, -rx * 0.24); g.lineTo(rx * 0.07, -rx * 0.12); g.lineTo(rx * 0.07, rx * 0.05); g.closePath(); g.fillStyle = "#9ef0ff"; g.fill(); g.strokeStyle = O; g.lineWidth = lw * 0.6; g.stroke();
      g.beginPath(); g.moveTo(-rx * 0.025, 0); g.lineTo(-rx * 0.025, -rx * 0.12); g.strokeStyle = "rgba(255,255,255,.8)"; g.lineWidth = lw * 0.5; g.stroke();
      g.restore();
    }
  }
  function pebble(g, x, y, r, cols, lw) {
    g.beginPath(); g.ellipse(x, y, r, r * 0.8, 0.4, 0, TAU); g.fillStyle = cols[2]; g.fill();
    g.beginPath(); g.ellipse(x - r * 0.18, y - r * 0.16, r * 0.66, r * 0.5, 0.4, 0, TAU); g.fillStyle = cols[1]; g.fill();
    g.beginPath(); g.ellipse(x, y, r, r * 0.8, 0.4, 0, TAU); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
  }
  function spaceRock(v) {
    const cols = RROCKC[v];
    return bake(420, 380, (g) => {
      richRock(g, 205, 188, [150, 130, 160][v], [140, 150, 128][v], cols, 30 + v * 7, v === 2, 7);
      seed = 80 + v; for (let k = 0; k < 4; k++) { const a = rnd() * TAU; pebble(g, 210 + Math.cos(a) * 185, 190 + Math.sin(a) * 165, 7 + rnd() * 6, cols, 3.5); }
      g.fillStyle = "rgba(255,246,255,.55)"; for (let k = 0; k < 8; k++) { const a = rnd() * TAU; g.beginPath(); g.arc(210 + Math.cos(a) * (178 + rnd() * 12), 190 + Math.sin(a) * (165 + rnd() * 8), 2.2, 0, TAU); g.fill(); }
    }, 1.4);
  }
  function iceChunk(v) {   // a chunk of ring ice (prop audit): facets in flat blues by where they face (a pale blue top, never
    // white, no gloss streaks), a paler table facet across the middle, a small drawn cream sparkle on one facet
    return bake(300, 300, (g) => {
      const P = v ? [[60, 120], [100, 66], [140, 40], [205, 52], [250, 90], [272, 150], [260, 200], [215, 248], [160, 270], [96, 256], [50, 220], [40, 170]]
        : [[40, 160], [62, 104], [100, 60], [156, 38], [210, 40], [248, 90], [270, 150], [246, 214], [200, 260], [140, 268], [90, 250], [52, 210]];
      const n = P.length, ox = 150, oy = 145;
      const face = (k) => { const [ax, ay] = P[k], [bx, by] = P[(k + 1) % n]; return Math.cos(Math.atan2((ay + by) / 2 - oy, (ax + bx) / 2 - ox) + 2.36); };
      shape(g, () => pts(g, P), "#9fd6f4", 7, () => {
        for (let k = 0; k < n; k++) { const f = face(k); pts(g, [[ox, oy], P[k], P[(k + 1) % n]]); g.fillStyle = f > 0.5 ? "#c4e8fb" : f > 0 ? "#9fd6f4" : f > -0.5 ? "#78bde8" : "#5c9fd6"; g.fill(); }
        pts(g, [[ox - 36, oy - 22], [ox + 20, oy - 40], [ox + 46, oy + 6], [ox - 4, oy + 34]]); g.fillStyle = "#b2e0f8"; g.fill();
        pts(g, [[ox + 20, oy - 40], [ox + 46, oy + 6], [P[5][0], P[5][1]], [P[4][0], P[4][1]]]); g.fillStyle = "#8ccbef"; g.fill();
      });
      twinkle(g, P[2][0] + 16, P[2][1] + 40, 19); fs(g, CREAM, 3);
    }, 1.4);
  }
  // THE RAINBOW NEBULA ARCH: a great arch of rainbow cloud puffs, stars in it (twinkles and shimmer live).
  // 1900 x 1100 (1 px = ~4.7 world); the road runs under the middle
  const NB = { w: 1900, h: 1100, cx: 950, cy: 1100, R: 760, stars: [] };
  function nebula(feet) {   // (prop audit) six continuous rainbow bands with scalloped cloud edges (no separate puffs), each
    // with a flat lighter lip along its top edge, drawn four-point stars set in it, and solid feet: moon-rock mounds where it
    // stands on the ground (feet), cream-lilac cloud banks out in space
    NB.stars.length = 0;   // (baked again each time the world is loaded)
    return bake(NB.w, NB.h, (g) => {
      const bands = [[PINK, PINKL], [ORANGE, "#ffd0a0"], [YEL, "#fff4c0"], [MINT, "#d8fff0"], [SKYB, "#d6f0ff"], [LILAC, LILACL]];
      const { cx, cy } = NB, HW = 38, AMP = 16, rb = (b) => NB.R + 120 - b * 56;
      const edge = (r, sgn, ph, close) => {   // a scalloped arc, left foot to right foot
        const n = Math.round(r / 40); g.beginPath();
        for (let k = 0; k <= 480; k++) { const t = k / 480, a = Math.PI + t * Math.PI, q = r + sgn * AMP * Math.sqrt(Math.abs(Math.sin(t * n * Math.PI + ph))); const x = cx + Math.cos(a) * q, y = cy + Math.sin(a) * q; k ? g.lineTo(x, y) : g.moveTo(x, y); }
        if (close) g.closePath();
      };
      bands.forEach(([c, l], b) => {
        const r = rb(b) + HW, ph = b * 0.9;
        edge(r, 1, ph, true); g.fillStyle = l; g.fill();
        g.save(); g.translate(0, 9); edge(r - 12, 1, ph, true); g.fillStyle = c; g.fill(); g.restore();
        edge(r, 1, ph, false); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      });
      const ri = rb(5) - 18;
      g.globalCompositeOperation = "destination-out"; edge(ri, -1, 0.4, true); g.fill(); g.globalCompositeOperation = "source-over";
      edge(ri, -1, 0.4, false); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      seed = 5;
      for (let k = 0; k < 60; k++) {
        const a = Math.PI + 0.08 + rnd() * (Math.PI - 0.16), r = ri + 30 + rnd() * (rb(0) + HW - ri - 60), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        const s = 6 + rnd() * 12, ph = rnd() * 6; if (y > NB.h - 120) continue;
        NB.stars.push([x, y, s, ph]);
        if (k % 4 === 0) { twinkle(g, x, y, 13 + s * 0.6); fs(g, CREAM, 3); } else { circ(g, x, y, 4.5); g.fillStyle = CREAM; g.fill(); }
      }
      for (const d of [-1, 1]) {   // the feet
        const fx = cx + d * 750, P = () => bumpy(g, fx, NB.h, 170, 128, 5, 0.08, d + 2, true);
        if (feet) shape(g, P, MOON1, 8, () => { ell(g, fx - 36, NB.h - 118, 150, 44); g.fillStyle = MOONL; g.fill(); ell(g, fx + 56, NB.h - 40, 28, 11); g.fillStyle = MOOND; g.fill(); });
        else shape(g, P, "#efe6ff", 8, () => { ell(g, fx - 30, NB.h - 122, 150, 46); g.fillStyle = CREAM; g.fill(); });
      }
      if (feet) {   // on the ground: a shadow round each foot
        g.globalCompositeOperation = "destination-over";
        for (const d of [-1, 1]) { g.beginPath(); g.ellipse(NB.cx + d * 750, NB.h - 6, 200, 22, 0, 0, Math.PI * 2); g.fillStyle = "rgba(70,40,120,.28)"; g.fill(); }
        g.globalCompositeOperation = "source-over";
      }
    }, 1);
  }
  function moonlet() {   // a little moon with craters (its gravity well swirls live round it)
    return bake(520, 520, (g) => {
      circ(g, 260, 260, 220); fs(g, "#e8d2ff", 8);
      g.save(); circ(g, 260, 260, 220); g.clip();
      circ(g, 340, 330, 220); g.fillStyle = "#cbb0f0"; g.fill();
      for (const [x, y, r] of [[180, 180, 46], [320, 150, 30], [260, 300, 60], [150, 330, 30], [370, 260, 22], [230, 110, 16], [120, 250, 18], [300, 380, 24]]) pit(g, x, y, r, "#d6c0f6", "#efe2ff", "#b89ae4", "rgba(80,50,130,.4)");   // (round 6)
      for (let k = 0; k < 4; k++) { circ(g, 340 + k * 6, 330 + k * 4, 220 - k * 8); g.fillStyle = "rgba(70,40,120,.07)"; g.fill(); }   // the night side
      g.restore();
      circ(g, 260, 260, 220); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      g.beginPath(); g.arc(260, 260, 180, Math.PI * 1.12, Math.PI * 1.38); g.strokeStyle = "rgba(255,255,255,.8)"; g.lineWidth = 20; g.lineCap = "round"; g.stroke();
    }, 1.4);
  }
  const HULLC = [[HULL, METD, "#ffe9a8"], ["#e4dcf2", "#c8bede", "#bfefff"], ["#dcd6ee", "#bdb6d6", "#ffd1e6"]];   // the wall's plate tints (drawn live, hullWall)
  function railPost() {   // the spiral ramp's rail post (prop audit): a bollard on a rock footing, a two-tone column with
    // coral reflector bands, a gold socket and a pink star cap (its glow is live, round y 70)
    return bake(130, 420, (g) => {
      rockFoot(g, 65, 416, 50, 24, 2);
      shape(g, () => rr(g, 34, 382, 62, 26, 9), METDD, 5, () => { g.fillStyle = METD; g.fillRect(34, 382, 62, 8); });
      shape(g, () => rr(g, 48, 100, 34, 290, 12), METD, 5, () => { g.fillStyle = MET; g.fillRect(48, 100, 11, 290); g.fillStyle = METDD; g.fillRect(72, 100, 12, 290); });
      for (const y of [150, 196]) shape(g, () => rr(g, 42, y, 46, 26, 8), CORAL, 4, () => { g.fillStyle = PINKL; g.fillRect(42, y + 7, 46, 8); });
      shape(g, () => rr(g, 42, 94, 46, 20, 8), GOLD, 4, () => { g.fillStyle = GOLDD; g.fillRect(42, 105, 46, 10); });
      shape(g, () => star5(g, 65, 64, 44, 21), PINK, 5, () => { star5(g, 60, 58, 30, 14); g.fillStyle = PINKL; g.fill(); });
    }, 2);
  }
  function wingModule() {   // a station module floating with two long solar wings
    return bake(1100, 520, (g) => {
      for (const x0 of [20, 700]) { rr(g, x0, 190, 380, 140, 10); fs(g, "#4a5fc8", 6); g.strokeStyle = "rgba(170,190,255,.6)"; g.lineWidth = 4; for (let x = x0 + 60; x < x0 + 380; x += 60) { g.beginPath(); g.moveTo(x, 194); g.lineTo(x, 326); g.stroke(); } g.beginPath(); g.moveTo(x0 + 4, 260); g.lineTo(x0 + 376, 260); g.stroke(); }
      rr(g, 380, 250, 340, 20, 8); fs(g, METD, 5);
      rr(g, 430, 120, 240, 280, 110); fs(g, HULL, 7); porthole(g, 550, 220, 50, true); rr(g, 450, 330, 200, 20, 8); fs(g, GOLD, 4);
      rr(g, 540, 40, 20, 90, 8); fs(g, METD, 4); circ(g, 550, 36, 16); fs(g, CORAL, 4);
    }, 1.1);
  }
  // THE DOCKING RING: a great ring of panels and lights over the road at the top of the spiral, its feet clamped to the
  // ramp. 1900 x 1700 (1 px = ~4.2 world)
  const DK = { w: 1900, h: 1700, cx: 950, cy: 1080, R: 760, r: 600, lights: [] };
  function dockRing() {
    DK.lights.length = 0;   // (baked again each time the world is loaded)
    return bake(DK.w, DK.h, (g) => {
      const { cx, cy, R, r } = DK, a0 = Math.PI * 0.84, a1 = Math.PI * 2.16;
      const band = () => { g.beginPath(); g.arc(cx, cy, R, a0, a1); g.arc(cx, cy, r, a1, a0, true); g.closePath(); };
      band(); fs(g, HULL, 12);
      g.save(); band(); g.clip();
      g.beginPath(); g.arc(cx, cy, (R + r) / 2, 0, TAU); g.strokeStyle = METD; g.lineWidth = 8; g.stroke();
      for (let k = 0; k < 28; k++) { const a = a0 + (a1 - a0) * k / 28; g.beginPath(); g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.strokeStyle = METD; g.lineWidth = 6; g.stroke();
        const am = a + (a1 - a0) / 56; if (k % 2 === 0) porthole(g, cx + Math.cos(am) * (R + r) / 2, cy + Math.sin(am) * (R + r) / 2, 34, k % 4 === 0); }
      g.beginPath(); g.arc(cx, cy, R - 10, 0, TAU); g.strokeStyle = "rgba(90,70,150,.14)"; g.lineWidth = 36; g.stroke();
      g.restore();
      band(); g.strokeStyle = O; g.lineWidth = 12; g.stroke();
      // a gold rim inside, lights all round it (they chase live)
      g.beginPath(); g.arc(cx, cy, r - 6, a0, a1); g.strokeStyle = O; g.lineWidth = 34; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 22; g.stroke();
      for (let k = 0; k <= 24; k++) { const a = a0 + (a1 - a0) * k / 24; DK.lights.push([cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6)]); }
      // the clamps at its feet, and four docking clamps round it
      for (const sd of [-1, 1]) { const a = sd < 0 ? a0 : a1, x = cx + Math.cos(a) * (R + r) / 2, y = cy + Math.sin(a) * (R + r) / 2; rr(g, x - 110, y - 40, 220, 1700 - y + 40, 30); fs(g, METD, 10); rr(g, x - 80, 1600, 160, 90, 20); fs(g, GOLD, 8); }
      for (const a of [Math.PI * 1.25, Math.PI * 1.5, Math.PI * 1.75]) { const x = cx + Math.cos(a) * (R + 30), y = cy + Math.sin(a) * (R + 30); g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2); rr(g, -70, -50, 140, 80, 20); fs(g, CORAL, 9); circ(g, 0, -10, 18); fs(g, GOLD, 5); g.restore(); }
      rr(g, 650, cy - R - 40, 600, 110, 40); fs(g, NAVY, 9); words(g, "Spiral Station", 950, cy - R + 15, 540, 70, GOLDL);
    }, 0.85);
  }
  // THE STARLIGHT BRIDGE: its towers are pillars of crystal joined by arches of light. 760 x 1250 for 4940 world: the
  // cable saddles sit at x 108 and 652, y 450 (the cable top, 5200 up)
  const BT = { w: 760, h: 1250, sx: [108, 652], sy: 450 };
  function bridgeTower() {   // (prop audit) crystal pillars in flat tones (a pale lit face, a lilac shaded face), gold bands,
    // joined by arches of light
    return bake(BT.w, BT.h, (g) => {
      for (const x of BT.sx) {
        shape(g, () => pts(g, [[x - 46, 1250], [x - 34, 470], [x, 400], [x + 34, 470], [x + 46, 1250]]), LILACL, 8, () => { g.fillStyle = "#f3edff"; g.fillRect(x - 40, 400, 20, 850); g.fillStyle = LILAC; g.fillRect(x + 14, 400, 40, 850); });
        for (const y of [640, 880, 1120]) shape(g, () => rr(g, x - 52, y, 104, 30, 12), GOLD, 5, () => { g.fillStyle = GOLDD; g.fillRect(x - 52, y + 16, 104, 16); });
        circ(g, x, BT.sy, 30); fs(g, GOLD, 6);
        star5(g, x, 360, 40, 18); fs(g, GOLDL, 5);
      }
      for (const [y, h] of [[560, 70], [960, 60]]) {   // the arches of light between them
        g.beginPath(); g.moveTo(BT.sx[0] + 40, y + h); g.quadraticCurveTo(380, y - 60, BT.sx[1] - 40, y + h); g.lineTo(BT.sx[1] - 40, y + h + 34); g.quadraticCurveTo(380, y - 20, BT.sx[0] + 40, y + h + 34); g.closePath(); fs(g, PINKL, 6);
        for (let k = 1; k < 6; k++) { const u = k / 6, x = lerp(BT.sx[0] + 40, BT.sx[1] - 40, u), yy = y + h + 17 - Math.sin(u * Math.PI) * 60; circ(g, x, yy, 8); g.fillStyle = GOLD; g.fill(); }
      }
    }, 1);
  }
  function bridgeAnchor() {   // the cables' anchor pier (prop audit): a rocket-shaped stone pier with a shaded side, stone
    // courses and little fins, a riveted gold cable saddle on top, a base plate on a cratered moon rock
    return bake(300, 320, (g) => {
      shape(g, () => bumpy(g, 150, 316, 132, 52, 5, 0.1, 2, true), ROCK, 6, () => {
        ell(g, 128, 266, 124, 28); g.fillStyle = ROCKL; g.fill();
        for (const [x, y, r] of [[56, 296, 12], [236, 300, 10], [196, 306, 7]]) flatCrater(g, x, y, r, ROCKL, ROCKD);
      });
      shape(g, () => rr(g, 84, 252, 132, 26, 8), METDD, 5, () => { g.fillStyle = METD; g.fillRect(84, 252, 132, 9); });
      for (const sd of [-1, 1]) shape(g, () => pts(g, [[150 + sd * 40, 254], [150 + sd * 70, 254], [150 + sd * 40, 192]]), LILACD, 5);
      const P = () => { g.beginPath(); g.moveTo(106, 254); g.lineTo(106, 120); g.quadraticCurveTo(110, 70, 150, 34); g.quadraticCurveTo(190, 70, 194, 120); g.lineTo(194, 254); g.closePath(); };
      shape(g, P, LILACL, 6, () => { g.fillStyle = LILAC; g.fillRect(162, 0, 60, 260); g.fillStyle = LILACD; g.fillRect(100, 176, 100, 6); g.fillRect(100, 216, 100, 6); g.fillRect(132, 182, 6, 34); g.fillRect(170, 222, 6, 32); });
      shape(g, () => rr(g, 112, 100, 76, 36, 12), GOLD, 5, () => { g.fillStyle = GOLDD; g.fillRect(112, 122, 76, 14); });
      shape(g, () => rr(g, 130, 92, 40, 12, 6), GOLDD, 4);
      for (const x of [124, 150, 176]) { circ(g, x, 113, 4.5); g.fillStyle = GOLDD; g.fill(); }
    }, 2);
  }
  const ASTC = [[ROCK, ROCKL, ROCKD], ["#a08cae", "#c4b2d0", "#806c90"], ["#b0a0c0", "#d0c4dc", "#8e7ea4"]];
  function asterRock(v) {   // the asteroid's own rocks: craggy, layered, a crystal or two
    const [c, l, d] = ASTC[v];
    return bake(620, 460, (g) => {
      shadow(g, 310, 444, 270, 14);
      seed = 90 + v * 5;
      g.beginPath(); g.moveTo(40, 440); for (let k = 0; k <= 8; k++) { const x = 40 + k * 67, y = 440 - Math.sin(k / 8 * Math.PI) * (260 + rnd() * 80) + (k % 2) * 30; g.lineTo(x, y); } g.lineTo(580, 440); g.closePath(); fs(g, c, 7);
      g.save(); g.clip();
      for (let k = 0; k < 4; k++) { const y = 240 + k * 55; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 620; x += 62) g.lineTo(x + 31, y - 14 - rnd() * 10); g.lineTo(620, y + 26); g.lineTo(0, y + 26); g.closePath(); g.fillStyle = d; g.fill(); }
      ell(g, 200, 220, 160, 90); g.fillStyle = l; g.globalAlpha = 0.5; g.fill(); g.globalAlpha = 1;
      for (let k = 0; k < 5; k++) { const x = 110 + rnd() * 400, y = 250 + rnd() * 150, r = 12 + rnd() * 22; pit(g, x, y, r, c, l, d, "rgba(50,34,80,.5)"); }   // (round 6) craters
      g.fillStyle = "rgba(60,40,90,.22)"; g.fillRect(400, 0, 240, 460);   // the shadow side
      g.restore();
      for (const [x, h, cc] of [[[420, 150, TEAL], [460, 100, PINK]], [[180, 130, PINK]], [[300, 170, LILAC], [350, 110, TEAL]]][v]) { g.beginPath(); g.moveTo(x - 20, 440); g.lineTo(x - 20, 440 - h * 0.75); g.lineTo(x, 440 - h); g.lineTo(x + 20, 440 - h * 0.75); g.lineTo(x + 20, 440); g.closePath(); fs(g, cc, 5); }
    }, 1.1);
  }
  function crystal(v) {   // a crystal cluster glowing on the asteroid (the glow pulses live)
    const cs = v ? [TEAL, TEALL, MINT] : [PINK, PINKL, LILAC];
    return bake(360, 360, (g) => {
      shadow(g, 180, 344, 110, 10);
      for (const [dx, h, a, c] of [[0, 300, 0, cs[0]], [-60, 200, -0.35, cs[2]], [62, 180, 0.38, cs[1]], [-20, 120, -0.1, cs[1]]]) {
        g.save(); g.translate(180 + dx, 340); g.rotate(a);
        g.beginPath(); g.moveTo(-26, 0); g.lineTo(-26, -h * 0.78); g.lineTo(0, -h); g.lineTo(26, -h * 0.78); g.lineTo(26, 0); g.closePath(); fs(g, c, 6);
        g.beginPath(); g.moveTo(0, -h); g.lineTo(0, -6); g.strokeStyle = "rgba(122,78,140,.35)"; g.lineWidth = 3; g.stroke();
        g.beginPath(); g.moveTo(-12, -12); g.lineTo(-12, -h * 0.72); g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 6; g.stroke();
        g.restore();
      }
    }, 1.6);
  }

  // ---------- the sky ----------
  let sky = null, now = 0, DPRn = 1, TR = null, WW = null, SPR = null;
  const DEST = { space: 0, alt: 0, ring: 0, station: 0, cons: 0, last: 0 };
  // the space factors per road piece (smoothed along the road, so they change gently as you go)
  function smooth(T, key, before, after) {
    const N = T.N, raw = T.segs.map((s) => +s[key] || 0), out = new Float32Array(N);
    for (let i = 0; i < N; i++) { let m = 0, n = 0; for (let k = -before; k <= after; k += 2) { m += raw[mod(i + k, N)]; n++; } out[i] = m / n; }
    return out;
  }
  let F = null;   // { space, alt, ring, station, cons } per road piece
  function factors(T) {
    if (!T || !T.segs) return null;
    const at = T.stretch, N = T.N;
    const OUT = { ribbon: 1, rings: 1, approach: 1, spiral: 1, dock: 1, ast1: 1, bridge: 1, ast2: 1 };
    for (const s of T.segs) { s._mb = OUT[s.zone] ? 0 : 1; s._ring = s.zone === "rings" ? 1 : 0; s._st = s.zone === "spiral" || s.zone === "dock" ? 1 : 0; s._cn = s.zone === "descent" || s.zone === "touch" ? 1 : 0; }
    const cons = new Float32Array(N);
    for (let i = 0; i < N; i++) { const d = mod(i - at.descent, N); cons[i] = d < 300 ? clamp(d / 220, 0, 1) : 0; }
    return { mb: smooth(T, "_mb", 40, 40), space: smooth(T, "space", 30, 30), alt: smooth(T, "alt", 20, 20), ring: smooth(T, "_ring", 10, 70), station: smooth(T, "_st", 10, 50), cn: smooth(T, "_cn", 10, 60), cons };
  }
  function here() {   // the space factors where the player is (blended between road pieces)
    const R = window.__racer, me = R && R.player && R.player();
    if (!me || !TR || !F || TR !== R.T) return { mb: 1, space: 0, alt: 0, ring: 0, station: 0, cn: 0, cons: 0 };
    const p = (me.z / TR.SEG), i = Math.floor(p) % TR.N, j = (i + 1) % TR.N, f = p - Math.floor(p), b = (a) => lerp(a[i], a[j], f);
    return { mb: b(F.mb), space: b(F.space), alt: b(F.alt), ring: b(F.ring), station: b(F.station), cn: b(F.cn), cons: b(F.cons) };
  }
  function bakeSky(W, H, horizon, DPR) {
    const sw = Math.min(Math.round(W * 1.25), Math.floor(1990 / DPR)), sh = Math.round(H * 1.3);
    // the back: the deep gradient, the nebula's soft colour and the milky band, faint stars (one tile, wrapping sideways)
    const SD = Math.min(DPR, 1.25);   // (the soft starfields need no more sharpness than this: it keeps the world light)
    const back = A.bake(Math.round(sw * SD), Math.round(sh * SD), (c) => {
      c.scale(SD, SD);
      const gr = c.createLinearGradient(0, 0, 0, sh);
      gr.addColorStop(0, "#130f3c"); gr.addColorStop(0.3, "#251a62"); gr.addColorStop(0.5, "#3c2a86"); gr.addColorStop(0.64, "#5a3a9a"); gr.addColorStop(0.78, "#3a2a7c"); gr.addColorStop(1, "#1c1550");
      c.fillStyle = gr; c.fillRect(0, 0, sw, sh);
      seed = 3;
      const blob = (x, y, r, col) => { for (const ox of [-sw, 0, sw]) { const rg = c.createRadialGradient(x + ox, y, 0, x + ox, y, r); rg.addColorStop(0, col); rg.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = rg; c.fillRect(x + ox - r, y - r, r * 2, r * 2); } };
      for (const [fx, fy, fr, col] of [[0.15, 0.25, 0.35, "rgba(255,120,200,.22)"], [0.42, 0.18, 0.3, "rgba(120,200,255,.18)"], [0.7, 0.3, 0.4, "rgba(200,120,255,.22)"], [0.9, 0.55, 0.3, "rgba(255,170,120,.12)"], [0.3, 0.6, 0.28, "rgba(110,230,220,.12)"], [0.6, 0.72, 0.3, "rgba(255,130,190,.14)"]])
        blob(fx * sw, fy * sh, fr * sh, col);
      for (let k = 0; k < 360; k++) {   // the milky band: a soft diagonal river of tiny stars
        const u = rnd(), x = u * sw, y = sh * (0.12 + u * 0.4) + (rnd() - 0.5) * sh * 0.16, r = 0.5 + rnd() * 1.1;
        c.fillStyle = `rgba(255,250,240,${0.25 + rnd() * 0.5})`; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
      }
      for (let k = 0; k < 520; k++) { const x = rnd() * sw, y = rnd() * sh, r = 0.4 + rnd() * 1; c.fillStyle = `rgba(255,255,255,${0.2 + rnd() * 0.5})`; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
    }, 1);
    // the near stars: brighter, a few with little twinkle crosses (a second tile, a touch more parallax)
    const near = A.bake(Math.round(sw * SD), Math.round(sh * SD), (c) => {
      c.scale(SD, SD); seed = 8;
      const cols = ["#fffbe6", "#ffe9a8", "#d6f0ff", "#ffd1e6", "#e2d4ff"];
      for (let k = 0; k < 150; k++) {
        const x = rnd() * sw, y = 14 + rnd() * (sh - 28), r = 0.9 + rnd() * 1.6, col = cols[(rnd() * 5) | 0];
        for (const ox of [-sw, 0, sw]) {
          c.fillStyle = col; c.beginPath(); c.arc(x + ox, y, r, 0, TAU); c.fill();
          if (k % 7 === 0) { c.globalAlpha = 0.6; twinkle(c, x + ox, y, r * 4.5); c.fill(); c.globalAlpha = 1; }
        }
      }
    }, 1);
    // the moon's horizon: lilac hills with crater rims and the far base's little domes and lights
    const hw = sw, hh = Math.round(H * 0.24);
    const hillTop = (x) => hh * 0.5 + Math.sin(x / hw * TAU * 3 + 0.5) * hh * 0.1 + Math.sin(x / hw * TAU * 7 + 1.3) * hh * 0.05 + Math.max(0, Math.sin(x / hw * TAU * 2)) * -hh * 0.12;
    const hills = A.bake(hw * DPR, hh * DPR, (c) => {
      c.scale(DPR, DPR); c.lineJoin = "round"; c.lineCap = "round";
      c.beginPath(); c.moveTo(0, hh + 2); for (let x = 0; x <= hw; x += 4) c.lineTo(x, hillTop(x)); c.lineTo(hw, hh + 2); c.closePath(); c.fillStyle = "#a99ccc"; c.fill();
      c.save(); c.clip();
      seed = 21;
      for (let k = 0; k < 16; k++) { const x = rnd() * hw, y = hillTop(x) + hh * (0.15 + rnd() * 0.3), rx = 14 + rnd() * 30; c.beginPath(); c.ellipse(x, y, rx, rx * 0.22, 0, 0, TAU); c.fillStyle = "#9488ba"; c.fill(); c.strokeStyle = "rgba(230,220,250,.6)"; c.lineWidth = 1.5; c.stroke(); }
      c.fillStyle = "#c2b8d6"; c.fillRect(0, hh * 0.82, hw, hh);
      c.restore();
      c.beginPath(); for (let x = -4; x <= hw + 4; x += 4) c.lineTo(x, hillTop(x)); c.strokeStyle = "rgba(122,78,50,.7)"; c.lineWidth = 2; c.stroke();
      for (const fx of [0.18, 0.21, 0.63, 0.66, 0.69]) {   // far domes with their lights
        const x = fx * hw, y = hillTop(x) + 3, r = hh * (fx % 0.1 > 0.05 ? 0.07 : 0.1);
        c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.closePath(); c.fillStyle = "#d8ecf4"; c.fill(); c.strokeStyle = "rgba(122,78,50,.7)"; c.lineWidth = 1.5; c.stroke();
        c.fillStyle = "#ffe9a8"; c.beginPath(); c.arc(x, y - r * 0.4, 1.6, 0, TAU); c.fill();
      }
    }, 1);
    const hTop = (() => { let v = 1e9; for (let x = 0; x <= hw; x += 3) v = Math.min(v, hillTop(x)); return Math.max(0, Math.floor(v - 4)); })();
    const hzh = Math.round(H * 0.12), haze = A.bake((W + 40) * DPR, hzh * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, hzh * DPR); gr.addColorStop(0, "rgba(220,190,255,0)"); gr.addColorStop(0.5, "rgba(220,190,255,.32)"); gr.addColorStop(1, "rgba(220,190,255,0)");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, hzh * DPR);
    }, 1);
    // the big things in the sky, baked at their size on screen
    const er = Math.round(H * 0.21), earth = A.bake(Math.round(er * 2.6) * DPR, Math.round(er * 2.6) * DPR, (c) => { c.scale(DPR, DPR); drawEarth(c, er * 1.3, er * 1.3, er); }, 1);
    // the ringed planet twice (round 2): far off, small, its rings tilted to show their face; and NEAR, for the ring road,
    // huge beside you with its rings seen almost edge-on (you are driving on them), its middle on the horizon
    const pr = Math.round(H * 0.15), PD = Math.min(DPR, 1990 / Math.round(pr * 3.64)), planet = A.bake(Math.round(pr * 3.64 * PD), Math.round(pr * 2.3 * PD), (c) => { c.scale(PD, PD); drawPlanet(c, pr * 1.82, pr * 1.15, pr); }, 1);
    const pk = Math.round(H * 0.075), pinkP = A.bake(Math.round(pk * 4.2 * DPR), Math.round(pk * 3.2 * DPR), (c) => { c.scale(DPR, DPR); drawPinkPlanet(c, pk * 1.85, pk * 1.85, pk); }, 1);
    const wr = Math.round(H * 0.3), wheel = A.bake((wr * 2 + 20) * DPR, (wr * 2 + 20) * DPR, (c) => { c.scale(DPR, DPR); drawWheel(c, wr + 10, wr + 10, wr); }, 1);
    const tw = A.bake(40, 40, (c) => { twinkle(c, 20, 20, 17); c.fillStyle = "#fffbe6"; c.fill(); }, 1);
    sky = { key: W + "x" + H + "x" + DPR, back, near, sw, sh, hills, hw, hh, hTop, haze, hzh, earth, er, planet, pr, pd: PD, pinkP, pk, wheel, wr, tw };
  }
  function drawEarth(c, x, y, r) {   // EARTH (prop audit: flat, no glow halo or gloss): a flat pale ring of air, blue seas with
    // flat lighter shallows round the coasts, green and cream lands with mountains, cream cloud swirls, the ice caps, a flat
    // lighter crescent on the lit upper left, the night side with little warm town lights
    c.beginPath(); c.arc(x, y, r * 1.07, 0, TAU); c.fillStyle = "rgba(150,210,255,.3)"; c.fill();
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = "#4fa8e8"; c.fill();
    c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
    c.fillStyle = "#3f94dc"; c.beginPath(); c.arc(x + r * 0.2, y + r * 0.25, r * 0.95, 0, TAU); c.fill();
    const blob = (pts, col, line) => { c.beginPath(); pts.forEach(([u, v], n) => { const px = x + u * r, py = y + v * r; if (!n) c.moveTo(px, py); else { const [pu, pv] = pts[n - 1]; c.quadraticCurveTo(x + pu * r, y + pv * r, (px + x + pu * r) / 2, (py + y + pv * r) / 2); } }); c.closePath(); c.fillStyle = col; c.fill(); if (line) { c.strokeStyle = line; c.lineWidth = r * 0.05; c.stroke(); } };
    const lands = [
      [[[-0.78, -0.48], [-0.42, -0.74], [-0.02, -0.52], [0.04, -0.2], [-0.12, -0.04], [-0.42, 0.12], [-0.64, -0.08], [-0.8, -0.3]], "#8fd39a"],
      [[[0.18, -0.24], [0.5, -0.42], [0.8, -0.12], [0.74, 0.18], [0.5, 0.56], [0.24, 0.42], [0.16, 0.1]], "#a6dc8e"],
      [[[-0.46, 0.42], [-0.14, 0.36], [0.02, 0.62], [-0.2, 0.84], [-0.44, 0.74]], "#e8d8a0"]];
    for (const [pts] of lands) blob(pts, "#7cc6ee", "#7cc6ee");   // the shallows round each coast
    for (const [pts, col] of lands) blob(pts, col);
    for (const [u, v, w] of [[-0.42, -0.4, 0.16], [0.52, 0.0, 0.14], [-0.6, -0.16, 0.1]]) { c.beginPath(); c.moveTo(x + (u - w) * r, y + (v + w * 0.5) * r); c.lineTo(x + u * r, y + (v - w * 0.4) * r); c.lineTo(x + (u + w) * r, y + (v + w * 0.5) * r); c.closePath(); c.fillStyle = "#6fb87e"; c.fill(); c.beginPath(); c.moveTo(x + (u - w * 0.3) * r, y + (v - w * 0.1) * r); c.lineTo(x + u * r, y + (v - w * 0.4) * r); c.lineTo(x + (u + w * 0.3) * r, y + (v - w * 0.1) * r); c.closePath(); c.fillStyle = CREAM; c.fill(); }
    for (const [u, v, w] of [[0.36, 0.12, 0.12], [-0.3, 0.6, 0.08]]) { c.beginPath(); c.ellipse(x + u * r, y + v * r, w * r, w * r * 0.6, 0.4, 0, TAU); c.fillStyle = "#c9e89a"; c.fill(); }
    c.fillStyle = "#eef8ff"; c.beginPath(); c.ellipse(x, y - r * 0.98, r * 0.5, r * 0.16, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x + r * 0.1, y + r * 0.99, r * 0.42, r * 0.12, 0, 0, TAU); c.fill();   // the ice caps
    c.strokeStyle = CREAM; c.lineCap = "round";
    for (const [u, v, w, lw] of [[-0.5, -0.25, 0.5, 0.08], [0.1, 0.15, 0.6, 0.08], [-0.2, 0.6, 0.4, 0.07], [0.3, -0.6, 0.35, 0.06], [0.55, 0.42, 0.3, 0.05], [-0.7, 0.3, 0.26, 0.05]]) { c.lineWidth = r * lw; c.beginPath(); c.moveTo(x + (u - w / 2) * r, y + v * r); c.quadraticCurveTo(x + u * r, y + (v - 0.08) * r, x + (u + w / 2) * r, y + v * r); c.stroke(); }
    for (const [u, v, rr0] of [[0.62, -0.3, 0.13], [-0.05, 0.38, 0.1]]) { c.lineWidth = r * 0.045; c.beginPath(); c.arc(x + u * r, y + v * r, rr0 * r, 0.3, 5.2); c.stroke(); c.beginPath(); c.arc(x + u * r, y + v * r, rr0 * r * 0.5, 2, 6.8); c.stroke(); }   // swirls of storm cloud
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.arc(x + r * 0.2, y + r * 0.2, r, 0, TAU, true); c.fillStyle = "rgba(255,250,243,.2)"; c.fill("evenodd");   // the lit crescent
    c.beginPath(); c.arc(x + r * 0.55, y + r * 0.4, r * 1.05, 0, TAU); c.fillStyle = "rgba(20,20,70,.34)"; c.fill();   // night side
    for (const [u, v] of [[0.5, 0.45], [0.3, 0.62], [0.62, 0.2], [0.12, 0.74], [0.44, 0.3]]) { c.beginPath(); c.arc(x + u * r, y + v * r, r * 0.022, 0, TAU); c.fillStyle = "#ffe28c"; c.fill(); }   // town lights
    c.restore();
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.strokeStyle = O; c.lineWidth = Math.max(2, r * 0.03); c.stroke();
  }
  function drawPlanet(c, x, y, r, RK, T, near) {   // THE RINGED PLANET (prop audit: flat, no glow halo or gloss): peach and gold
    // bands with wavy edges and little swirls, storm spots, a flat lighter crescent on the lit upper left; solid tilted rings
    // with gaps, crisply outlined (back half behind, front half over), cream specks of ice in them. RK: how open the rings
    // look (0.26 from afar; near, from on the rings themselves, 0.07: almost edge-on), T their tilt; near: wider rings
    RK = RK || 0.26; T = T == null ? -0.18 : T;
    const ringPath = (k0, k1, front) => { c.beginPath(); c.ellipse(x, y, r * k1, r * k1 * RK, T, front ? 0 : Math.PI, front ? Math.PI : TAU); c.ellipse(x, y, r * k0, r * k0 * RK, T, front ? Math.PI : TAU, front ? 0 : Math.PI, true); c.closePath(); };
    const rings = [[1.18, 1.26, "#f6e2c4"], [1.26, 1.42, "#ffe2aa"], [1.42, 1.47, "#e0b080"], [1.47, 1.6, "#f6c896"],
      [1.64, 1.7, "#fbe6c8"], [1.7, 1.74, "#d8a880"], [1.76, 1.8, "#f4dcb8"]].concat(near ? [[1.84, 2.0, "#f0cfa4"], [2.04, 2.18, "#f6dcbc"]] : []);
    const edges = near ? [1.18, 1.6, 1.64, 1.8, 1.84, 2.18] : [1.18, 1.6, 1.64, 1.8];
    const ringsDraw = (front) => {
      for (const [a, b, col] of rings) { ringPath(a, b, front); c.fillStyle = col; c.fill(); }
      for (let n = 0; n < 26; n++) {   // specks of ice in the rings
        const th = (front ? 0.15 : Math.PI + 0.15) + (n * 0.618 % 1) * (Math.PI - 0.3), k = 1.24 + ((n * 0.37) % 1) * (near ? 0.9 : 0.5);
        const px = x + Math.cos(th) * r * k * Math.cos(T) - Math.sin(th) * r * k * RK * Math.sin(T), py = y + Math.cos(th) * r * k * Math.sin(T) + Math.sin(th) * r * k * RK * Math.cos(T);
        c.fillStyle = n % 3 ? CREAM : "#d6f0ff"; c.beginPath(); c.arc(px, py, Math.max(0.8, r * (n % 4 ? 0.007 : 0.012)), 0, TAU); c.fill();
      }
      c.strokeStyle = O; c.lineWidth = Math.max(1.4, r * 0.014);
      for (const k of edges) { c.beginPath(); c.ellipse(x, y, r * k, r * k * RK, T, front ? 0 : Math.PI, front ? Math.PI : TAU); c.stroke(); }
    };
    ringsDraw(false);
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = "#ffcf9a"; c.fill();
    c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.translate(x, y); c.rotate(T);
    const BANDS = near   // near (round 3): bolder bands, so the globe reads against the pale gold ring road
      ? [[-0.86, 0.1, "#f3a878", 2], [-0.72, 0.12, "#e0805e", 3], [-0.5, 0.18, "#ffe0b0", 4], [-0.24, 0.1, "#d9694e", 5], [-0.08, 0.06, "#fff0d4", 3], [0.06, 0.2, "#f7b27e", 4], [0.32, 0.12, "#c95a4a", 5], [0.52, 0.16, "#ffd9a8", 3], [0.76, 0.14, "#e48a62", 4], [0.9, 0.08, "#f3a878", 2]]
      : [[-0.86, 0.1, "#ffc896", 2], [-0.72, 0.12, "#ffb37a", 3], [-0.5, 0.18, "#ffe0b0", 4], [-0.24, 0.1, "#f7a072", 5], [-0.08, 0.06, "#ffe9c8", 3], [0.06, 0.2, "#ffd8a6", 4], [0.32, 0.12, "#ff9f86", 5], [0.52, 0.16, "#ffe6bc", 3], [0.76, 0.14, "#f3b080", 4], [0.9, 0.08, "#ffc896", 2]];
    for (const [v, h, col, wav] of BANDS) {
      c.fillStyle = col; c.beginPath();
      for (let k = 0; k <= 40; k++) { const u = -1.2 + k * 0.06; c.lineTo(u * r, (v - h * 0.27) * r + Math.sin(u * wav * 3 + v * 9) * r * 0.012); }
      for (let k = 40; k >= 0; k--) { const u = -1.2 + k * 0.06; c.lineTo(u * r, (v + h * 0.27) * r + Math.sin(u * wav * 3 + v * 7 + 1) * r * 0.012); }
      c.closePath(); c.fill();
    }
    for (const [u, v, a, b, col] of [[0.3, 0.12, 0.16, 0.08, "#f08a72"], [-0.42, -0.36, 0.1, 0.05, "#fff0d4"], [0.55, 0.52, 0.07, 0.035, "#f7a072"]]) {   // storm spots, each with a swirl
      c.beginPath(); c.ellipse(u * r, v * r, a * r, b * r, 0, 0, TAU); c.fillStyle = col; c.fill();
      c.beginPath(); c.ellipse(u * r, v * r, a * r * 0.6, b * r * 0.55, 0, 0.4, 5); c.strokeStyle = "#fff0d4"; c.lineWidth = Math.max(1, r * 0.014); c.stroke();
    }
    c.rotate(-T); c.translate(-x, -y);
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.arc(x + r * 0.2, y + r * 0.2, r, 0, TAU, true); c.fillStyle = "rgba(255,250,243,.24)"; c.fill("evenodd");   // the lit crescent
    c.beginPath(); c.ellipse(x - r * 0.05, y + r * 0.18 * RK / 0.26, r * 1.6, r * 1.15 * RK, T, 0, Math.PI); c.fillStyle = "rgba(120,60,90,.16)"; c.fill();   // the rings' shadow across it
    c.beginPath(); c.arc(x + r * 0.45, y + r * 0.3, r * 1.05, 0, TAU); c.fillStyle = near ? "rgba(50,24,80,.36)" : "rgba(60,30,90,.25)"; c.fill();
    c.restore();
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.strokeStyle = O; c.lineWidth = Math.max(2, r * 0.02); c.stroke();
    ringsDraw(true);
  }
  function drawPinkPlanet(c, x, y, r) {   // the far pink planet (prop audit: flat, no glow): wavy bands in rose and coral with a
    // storm, a flat lighter crescent on the lit upper left, the night side, two solid tilted rings crisply outlined (back half
    // behind, front half over), and a little cratered lilac moon with its own shadow side
    const T = -0.32, RINGS = [[1.36, 1.56, "#ffd6ea"], [1.64, 1.76, "#ffbedb"]];
    const half = (k, front) => { c.beginPath(); c.ellipse(x, y, r * k, r * k * 0.24, T, front ? 0 : Math.PI, front ? Math.PI : TAU); };
    const ringDraw = (front) => {
      for (const [k0, k1, col] of RINGS) {
        c.beginPath(); c.ellipse(x, y, r * k1, r * k1 * 0.24, T, front ? 0 : Math.PI, front ? Math.PI : TAU); c.ellipse(x, y, r * k0, r * k0 * 0.24, T, front ? Math.PI : TAU, front ? 0 : Math.PI, true); c.closePath(); c.fillStyle = col; c.fill();
        c.strokeStyle = O; c.lineWidth = Math.max(1.2, r * 0.035); half(k0, front); c.stroke(); half(k1, front); c.stroke();
      }
    };
    ringDraw(false);
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = "#ff9fc4"; c.fill();
    c.save(); c.clip(); c.translate(x, y); c.rotate(T);
    for (const [v, h, col] of [[-0.85, 0.2, "#ffc8dc"], [-0.55, 0.14, "#f07aa8"], [-0.3, 0.2, "#ffd6e6"], [-0.02, 0.12, "#e86a9a"], [0.16, 0.24, "#ffb3cf"], [0.46, 0.14, "#f07aa8"], [0.66, 0.24, "#ffc8dc"]]) {
      c.beginPath(); for (let k = 0; k <= 16; k++) { const u = -1.1 + k * 0.1375; c.lineTo(u * r, v * r + Math.sin(u * 7 + v * 5) * r * 0.04); } for (let k = 16; k >= 0; k--) { const u = -1.1 + k * 0.1375; c.lineTo(u * r, (v + h) * r + Math.sin(u * 6 + v * 3 + 1) * r * 0.04); } c.closePath(); c.fillStyle = col; c.fill();
    }
    c.beginPath(); c.ellipse(r * 0.28, r * 0.24, r * 0.2, r * 0.1, 0, 0, TAU); c.fillStyle = "#fff0f6"; c.fill(); c.beginPath(); c.ellipse(r * 0.28, r * 0.24, r * 0.11, r * 0.05, 0, 0.5, 5.2); c.strokeStyle = "#e86a9a"; c.lineWidth = Math.max(1, r * 0.04); c.stroke();
    c.rotate(-T); c.translate(-x, -y);
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.arc(x + r * 0.2, y + r * 0.2, r, 0, TAU, true); c.fillStyle = "rgba(255,250,243,.26)"; c.fill("evenodd");   // the lit crescent
    c.beginPath(); c.arc(x + r * 0.55, y + r * 0.45, r * 1.02, 0, TAU); c.fillStyle = "rgba(90,30,90,.24)"; c.fill();   // the night side
    c.restore();
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.strokeStyle = O; c.lineWidth = Math.max(1.6, r * 0.05); c.stroke();
    ringDraw(true);
    const mx = x + r * 1.75, my = y - r * 0.95, mr = r * 0.32;
    c.beginPath(); c.arc(mx, my, mr, 0, TAU); c.fillStyle = "#e2d4ff"; c.fill();
    c.save(); c.clip();
    for (const [dx, dy, cr] of [[-0.3, -0.2, 0.26], [0.25, 0.3, 0.18], [0.1, -0.45, 0.12]]) { c.beginPath(); c.arc(mx + dx * mr, my + dy * mr, cr * mr, 0, TAU); c.fillStyle = "#c4b0f0"; c.fill(); c.beginPath(); c.arc(mx + dx * mr + cr * mr * 0.2, my + dy * mr + cr * mr * 0.2, cr * mr * 0.7, 0, TAU); c.fillStyle = "#d6c6fa"; c.fill(); }
    c.beginPath(); c.arc(mx + mr * 0.45, my + mr * 0.4, mr, 0, TAU); c.fillStyle = "rgba(110,80,170,.35)"; c.fill();
    c.restore();
    c.beginPath(); c.arc(mx, my, mr, 0, TAU); c.strokeStyle = O; c.lineWidth = Math.max(1.2, r * 0.035); c.stroke();
  }
  function drawWheel(c, x, y, r) {   // the far wheel station (prop audit): a two-tone ring on spokes round a gold hub, flat gold
    // windows all round it, three coral docking pods on the rim (it turns live)
    c.lineCap = "round";
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86); c.strokeStyle = O; c.lineWidth = r * 0.09; c.stroke(); c.strokeStyle = METD; c.lineWidth = r * 0.05; c.stroke(); }
    c.beginPath(); c.arc(x, y, r * 0.9, 0, TAU); c.strokeStyle = O; c.lineWidth = r * 0.2; c.stroke(); c.strokeStyle = HULL; c.lineWidth = r * 0.15; c.stroke();
    c.beginPath(); c.arc(x, y, r * 0.855, 0, TAU); c.strokeStyle = METD; c.lineWidth = r * 0.05; c.stroke();
    for (let k = 0; k < 18; k++) { const a = k * TAU / 18 + 0.17; c.beginPath(); c.arc(x + Math.cos(a) * r * 0.915, y + Math.sin(a) * r * 0.915, r * 0.034, 0, TAU); c.fillStyle = k % 3 ? GOLD : "#8fe0ff"; c.fill(); }
    for (const a of [0.35, 0.35 + TAU / 3, 0.35 + TAU * 2 / 3]) {
      c.save(); c.translate(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9); c.rotate(a);
      rr(c, -r * 0.075, -r * 0.13, r * 0.15, r * 0.26, r * 0.05); c.fillStyle = CORAL; c.fill(); c.strokeStyle = O; c.lineWidth = r * 0.025; c.stroke();
      c.fillStyle = CORALD; c.fillRect(-r * 0.01, -r * 0.1, r * 0.06, r * 0.2);
      c.beginPath(); c.arc(-r * 0.02, 0, r * 0.035, 0, TAU); c.fillStyle = GOLDL; c.fill();
      c.restore();
    }
    c.beginPath(); c.arc(x, y, r * 0.18, 0, TAU); c.fillStyle = GOLD; c.fill(); c.strokeStyle = O; c.lineWidth = r * 0.03; c.stroke();
    c.beginPath(); c.arc(x + r * 0.04, y + r * 0.04, r * 0.1, 0, TAU); c.fillStyle = GOLDD; c.fill();
  }
  // the beetle constellation's stars (in its own 0..1 box) and the lines between them, in drawing order
  const CON = { s: [[0.5, 0.1], [0.36, -0.04], [0.64, -0.04], [0.32, 0.28], [0.68, 0.28], [0.5, 0.24], [0.22, 0.56], [0.78, 0.56], [0.33, 0.84], [0.67, 0.84], [0.5, 0.94], [0.08, 0.34], [0.92, 0.34], [0.04, 0.66], [0.96, 0.66], [0.16, 0.98], [0.84, 0.98], [0.5, 0.6]],
    e: [[0, 1], [0, 2], [0, 5], [5, 3], [3, 6], [6, 8], [8, 10], [10, 9], [9, 7], [7, 4], [4, 5], [5, 17], [17, 10], [3, 11], [6, 13], [8, 15], [4, 12], [7, 14], [9, 16]] };
  const px = (v, DPR) => Math.round(v * DPR) / DPR;
  let shoot = [];
  const WHS = { x: null, t: 0 };   // the wheel station's glide (see drawSky)
  function drawSky(g, W, H, horizon, skyX, t, DPR) {
    now = performance.now() / 1000; DPRn = DPR; VIEW.k = (H - horizon) / (W / 2);
    if (!sky || sky.key !== W + "x" + H + "x" + DPR) bakeSky(W, H, horizon, DPR);
    const f = here(), sp = f.space, lift = 1 - f.mb;   // lift: how far the moon has sunk away below (out among the rings and the station)
    // the stars all round (below the horizon too: out in space there's nothing under the ribbon but more stars)
    const yb = -sky.sh * 0.18 + f.alt * sky.sh * 0.1;
    for (const [img, k] of [[sky.back, 0.035], [sky.near, 0.07]]) {
      const off = px(mod(-skyX * k, sky.sw), DPR);
      for (let j = -1; j <= 1; j++) { const ox = off + j * sky.sw; if (ox > W || ox + sky.sw < 0) continue; g.drawImage(img, ox, yb * (k > 0.05 ? 1.15 : 1), sky.sw, sky.sh); }
    }
    // bright stars twinkling
    for (let k = 0; k < 18; k++) {
      const x = mod(k * W * 0.377 + 40 - skyX * 0.07, W + 40) - 20, y = mod(k * H * 0.291 + 30, H * 0.95), q = 0.5 + 0.5 * Math.sin(now * (1.3 + (k % 5) * 0.37) + k * 2.1);
      if (sp < 0.5 && y > horizon - 10) continue;
      const s = H * (0.012 + 0.016 * q) * (k % 3 ? 1 : 1.5); g.globalAlpha = 0.5 + 0.5 * q; g.drawImage(sky.tw, x - s, y - s, s * 2, s * 2);
    }
    g.globalAlpha = 1;
    // the far pink planet and the wheel station, turning (steady, true slow parallax)
    const pinkX = mod(W * 0.82 - skyX * 0.03, W * 2.2) - W * 0.4;
    g.drawImage(sky.pinkP, pinkX, horizon * 0.18, sky.pinkP.width / DPR, sky.pinkP.height / DPR);
    // (bgfix: the station's blend comes in over 10 road pieces, so the wheel used to leap across; now it glides)
    const stv = f.station, wxT = lerp(mod(W * 0.3 - skyX * 0.03, W * 2.4) - W * 0.5, W * 0.8, sm(stv)), wdt = clamp(t - WHS.t, 0, 0.2); WHS.t = t;
    if (WHS.x == null || wdt === 0 || (stv === 0 && Math.abs(wxT - WHS.x) > W * 0.9)) WHS.x = wxT;
    else { const lim = W * (stv > 0 ? 0.3 : 0.6) * wdt; WHS.x += clamp((wxT - WHS.x) * Math.min(1, wdt * (stv > 0 ? 2.5 : 8)), -lim, lim); }
    const wx = WHS.x, wy = lerp(horizon * 0.42, horizon * 0.3, sm(stv)), wsc = lerp(0.3, 1, sm(stv)), wrr = sky.wr * wsc;
    g.save(); g.translate(wx, wy); g.rotate(now * 0.12); g.drawImage(sky.wheel, -wrr - 10 * wsc, -wrr - 10 * wsc, (sky.wr * 2 + 20) * wsc, (sky.wr * 2 + 20) * wsc); g.restore();
    // comets: slow, with a glowing tail
    for (let k = 0; k < 2; k++) {
      const per = 34 + k * 13, q = mod(now / per + k * 0.5, 1); if (q > 0.6) continue;
      const u = q / 0.6, cx = lerp(-W * 0.2, W * 1.2, k ? 1 - u : u), cy = horizon * (0.12 + k * 0.2) + u * horizon * 0.15, dir = k ? 1 : -1, L = W * 0.16;
      const gr = g.createLinearGradient(cx, cy, cx + dir * L, cy - L * 0.18); gr.addColorStop(0, "rgba(220,250,255,.75)"); gr.addColorStop(1, "rgba(200,170,255,0)");
      g.fillStyle = gr; g.beginPath(); g.moveTo(cx, cy - H * 0.008); g.lineTo(cx + dir * L, cy - L * 0.18 - H * 0.03); g.lineTo(cx + dir * L, cy - L * 0.18 + H * 0.02); g.lineTo(cx, cy + H * 0.008); g.closePath(); g.fill();
      g.fillStyle = "#f2fdff"; g.beginPath(); g.arc(cx, cy, H * 0.009, 0, TAU); g.fill();
    }
    // shooting stars now and then
    if (shoot.length < 2 && Math.random() < 0.012) shoot.push({ x: Math.random() * W, y: Math.random() * horizon * 0.6, t: 0, d: Math.random() < 0.5 ? -1 : 1 });
    for (let k = shoot.length - 1; k >= 0; k--) {
      const s = shoot[k]; s.t += 1 / 60; if (s.t > 0.7) { shoot.splice(k, 1); continue; }
      const q = s.t / 0.7, x = s.x + s.d * q * W * 0.3, y = s.y + q * H * 0.12, L = W * 0.06 * Math.sin(q * Math.PI);
      g.strokeStyle = `rgba(255,250,230,${0.9 * Math.sin(q * Math.PI)})`; g.lineWidth = Math.max(1.2, H * 0.004); g.lineCap = "round";
      g.beginPath(); g.moveTo(x, y); g.lineTo(x - s.d * L, y - L * 0.4); g.stroke();
    }
    // satellites drifting, their lights blinking
    for (let k = 0; k < 3; k++) {
      const x = mod(k * W * 0.47 + now * (6 + k * 2) - skyX * 0.05, W * 1.4) - W * 0.2, y = horizon * (0.2 + k * 0.17);
      g.fillStyle = "rgba(230,225,250,.9)"; g.fillRect(x - H * 0.012, y - 1, H * 0.024, 2); g.fillRect(x - 2, y - 2, 4, 4);
      if (Math.sin(now * 3 + k * 2) > 0.6) { g.fillStyle = k % 2 ? "#ff8fb0" : "#8fffe0"; g.beginPath(); g.arc(x, y, 2.4, 0, TAU); g.fill(); }
    }
    // THE BEETLE CONSTELLATION, drawing itself on the way home (steady, high on the right)
    if (f.cn > 0.01) constellation(g, W * 0.68, horizon * 0.12, H * 0.42, f.cons, f.cn);
    // EARTH, rising over the moon as the race begins (and riding high out in space)
    // (round 2: already well up over the hills as the race starts, so you see it from the grid, then rising on; it bows
    // out on the ring road, where the ringed planet is the one to look at)
    const rv = sm(f.ring), rise = sm(t / 14), ex = mod(W * 0.7 - skyX * 0.02, W * 1.6) - W * 0.3, ey = Math.max(sky.er * 1.05 + H * 0.02, lerp(horizon - sky.hh * 0.32 - sky.er * 0.6, sky.er * 1.12 + H * 0.05, rise) - sp * horizon * 0.12);
    if (rv < 0.98) { g.globalAlpha = 1 - rv; g.drawImage(sky.earth, px(ex - sky.er * 1.3, DPR), px(ey - sky.er * 1.3, DPR), sky.earth.width / DPR, sky.earth.height / DPR); g.globalAlpha = 1; }
    // THE RINGED PLANET: far and small elsewhere; on the ring road (round 2) HUGE right beside the road, its middle on the
    // horizon and its rings running out flat along it, the very rings you're driving on (you're going round it, so it
    // stays put); its lower half shows below through the gaps between the rings
    // (round 4/5) the far one keeps to its own steady parallax (it only wraps far off screen) and fades as you come onto
    // the ring road; there the GIANT planet is part of the world (see planetWall), nestled in the curve of the road
    const far = 1 - sm(clamp(rv / 0.5, 0, 1));
    if (far > 0.002) { const plx = mod(W * 0.3 - skyX * 0.025, W * 2.4) - W * 0.5, ply = horizon * 0.46, pw = sky.planet.width / sky.pd, ph = sky.planet.height / sky.pd; g.globalAlpha = far; g.drawImage(sky.planet, plx - pw / 2, ply - ph / 2, pw, ph); }
    g.globalAlpha = 1;
    // the moon's horizon (sinking away below as you climb into space, rising back as you come home)
    if (lift < 0.999) {
      const sink = sm(lift) * (H - horizon + sky.hh), hy = horizon - sky.hh + 2 + sink, off = px(mod(-skyX * 0.1, sky.hw), DPR);
      for (let j = -1; j <= 1; j++) { const ox = off + j * sky.hw; if (ox > W || ox + sky.hw < 0) continue; g.drawImage(sky.hills, 0, sky.hTop * DPR, sky.hills.width, (sky.hh - sky.hTop) * DPR, ox, hy + sky.hTop, sky.hw, sky.hh - sky.hTop); }
      g.fillStyle = "#c2b8d6"; g.fillRect(-20, hy + sky.hh - 1, W + 40, H);   // the moon below you, out to its horizon
    }
  }
  function constellation(g, x0, y0, s, p, a) {
    const P = (k) => [x0 + (CON.s[k][0] - 0.5) * s, y0 + CON.s[k][1] * s];
    g.globalAlpha = a;
    const ls = clamp((p - 0.15) / 0.65, 0, 1), ne = CON.e.length, done = ls * ne;
    if (p > 0.82) {   // the golden beetle glows in behind the lines once it's all drawn
      const q = clamp((p - 0.82) / 0.18, 0, 1) * (0.75 + 0.25 * Math.sin(now * 2));
      g.globalAlpha = a * q * 0.32; g.fillStyle = GOLD;
      g.beginPath(); g.ellipse(x0, y0 + s * 0.6, s * 0.3, s * 0.38, 0, 0, TAU); g.fill();
      g.beginPath(); g.arc(x0, y0 + s * 0.14, s * 0.12, 0, TAU); g.fill();
      g.globalAlpha = a;
    }
    g.strokeStyle = "rgba(255,236,170,.85)"; g.lineWidth = Math.max(1.2, s * 0.008); g.lineCap = "round"; g.beginPath();
    for (let k = 0; k < Math.ceil(done); k++) { const [i, j] = CON.e[k], u = Math.min(1, done - k), A0 = P(i), B0 = P(j); g.moveTo(A0[0], A0[1]); g.lineTo(lerp(A0[0], B0[0], u), lerp(A0[1], B0[1], u)); }
    g.stroke();
    for (let k = 0; k < CON.s.length; k++) {
      const q = clamp(p * 6 - k * 0.3, 0, 1); if (q <= 0) continue;
      const [x, y] = P(k), r = s * (k < 3 ? 0.026 : 0.032) * q * (0.85 + 0.15 * Math.sin(now * 3 + k));
      g.drawImage(sky.tw, x - r * 1.6, y - r * 1.6, r * 3.2, r * 3.2);
    }
    g.globalAlpha = 1;
  }
  function drawHaze(g, W, H, horizon) {
    if (!sky) return; const f = here(), a = 1 - f.space;
    if (a > 0.01) { g.globalAlpha = a; g.drawImage(sky.haze, -20, horizon - sky.hzh * 0.6, W + 40, sky.hzh); g.globalAlpha = 1; }
  }

  // ---------- the road ----------
  const DUST = ["#c9c0dc", "#c2b8d6"], DUSTL = "#d8d0e8", ROAD = ["#e1dbec", "#d8d1e6"], KERB = ["#ff9fc4", "#fffaf3"], PAINT = "#fffaf3", VERGE = "#b2a6cc",
    RIB = ["#f6eeff", "#ede2fd"], RIBK = ["#ff9fd8", "#8ff0e8"], DECK = ["#dedaee", "#d2cde6"], DECKK = [GOLD, "#8f86c8"], BRD = ["#fff1d0", "#f8e6c0"], ASTG = ["#8f80ad", "#8779a6"];
  const RINGS = [[1.2, 1.9, "rgba(255,226,170,.92)"], [1.9, 2.7, "rgba(240,196,150,.9)"], [2.7, 2.95, "rgba(255,240,210,.55)"], [3.25, 4.6, "rgba(250,214,166,.88)"], [4.6, 5.3, "rgba(222,170,128,.86)"],
    [5.75, 7.6, "rgba(246,206,160,.82)"], [7.6, 8.1, "rgba(210,160,124,.8)"], [8.1, 11, "rgba(240,200,156,.6)"], [11.4, 14, "rgba(255,226,190,.4)"], [14.6, 19, "rgba(240,200,156,.3)"], [19.6, 26, "rgba(255,226,190,.2)"]];
  // the ring road itself (round 2): the ring's bright gold-cream band, ringlets along it, an icy edge
  // (r3-d3) the same bands made solid over the disc's base colour, for the inside, where the disc is always under them,
  // so each piece's band can overlap the next with no seam (a see-through band would double up or leave a hairline)
  const RINGSO = RINGS.map(([a, b, c]) => { const m = c.match(/[\d.]+/g).map(Number), al = m[3], base = [0xe2, 0xb8, 0x90];
    return [a, b, "#" + base.map((v, i) => Math.round(m[i] * al + v * (1 - al)).toString(16).padStart(2, "0")).join("")]; });
  const RINGU = "#e2b890", RINGR = ["#ffe4b4", "#fbdcaa"], ICEK = ["#eaf8ff", "#b8e2f5"],
    RINGROAD = [[0.12, 0.15, "rgba(230,170,110,.35)"], [0.42, 0.47, "rgba(255,248,230,.6)"], [0.58, 0.6, "rgba(230,170,110,.3)"], [0.72, 0.78, "rgba(246,200,150,.5)"]],
    RINGL = [[1.5, 1.53], [2.2, 2.24], [3.8, 3.84], [4.2, 4.23], [6.4, 6.45], [9.2, 9.26]];
  function poly(g, x1, y1, x2, y2, x3, y3, x4, y4, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.lineTo(x4, y4); g.closePath(); g.fill(); }
  function pair(g, x1, y1, w1, x2, y2, w2, a, b, col) {
    g.fillStyle = col; g.beginPath();
    g.moveTo(x1 - w1 * b, y1); g.lineTo(x1 - w1 * a, y1); g.lineTo(x2 - w2 * a, y2); g.lineTo(x2 - w2 * b, y2); g.closePath();
    g.moveTo(x1 + w1 * b, y1); g.lineTo(x1 + w1 * a, y1); g.lineTo(x2 + w2 * a, y2); g.lineTo(x2 + w2 * b, y2); g.closePath();
    g.fill();
  }
  function side(g, x1, y1, w1, x2, y2, w2, a, b, col, sd) {   // one side of the road only (sd -1 left, 1 right)
    // (r3-d3: the ring read as "square tiles": a hairline seam showed between every piece's bands) each band now runs
    // a hair past the far end of its piece, so piece meets piece with no seam and the rings sweep round unbroken
    const dy = (y1 - y2) > 0.5 && col[0] === "#" ? 0.9 : 0, f = dy / Math.max(1e-6, y1 - y2), X2 = x2 + (x2 - x1) * f, W2 = w2 + (w2 - w1) * f, Y2 = y2 - dy;
    g.fillStyle = col; g.beginPath(); g.moveTo(x1 + sd * w1 * b, y1); g.lineTo(x1 + sd * w1 * a, y1); g.lineTo(X2 + sd * W2 * a, Y2); g.lineTo(X2 + sd * W2 * b, Y2); g.closePath(); g.fill();
  }
  // ---------- THE GIANT PLANET (round 5): a world object, nestled in the curve of the ring road ----------
  // Each ring-road piece carries a slice of the planet's surface (sprite m_pw, js/track-moon.js), drawn with the roadside
  // things far to near: the slice between this piece and the one just beyond it, from the ring plane up the globe's
  // curve (latitude bands: phi from the equator up; the surface leans away as it climbs, a sphere R road half-widths
  // round), so piece after piece the planet's limb curves away with the road. Its bands wave gently along the ring,
  // storms drift in them, the rings' shadow lies across it just above the equator, the limb on top is lit and outlined.
  const PW_R = 9.4, PW_EQ = "#e8956a";
  const PW_B = ["#c95a4a", "#ffe0b0", "#ee9a6a", "#fff0d4", "#d2694c", "#ffd9a8", "#f0a070", "#ffe6bc", "#c45848", "#f7b886", "#ffe9c8", "#dc7a56", "#ffd9a8", "#e48a62", "#fff0d4", "#f3a878"];
  const PW_PHI = [0, 0.012, 0.03, 0.06, 0.1, 0.15, 0.21, 0.28, 0.36, 0.45, 0.55, 0.66, 0.78, 0.91, 1.05, 1.2, 1.36, 1.46, 1.54];
  const PW = { t: -1, seg: -1, sx: 0, sy: 0, w: 0, U: 0 };
  function pwPhi(k, i) { return k === 0 ? 0 : PW_PHI[k] + 0.012 * Math.sin(i * 0.045 + k * 1.7) + 0.008 * Math.sin(i * 0.11 + k * 0.6); }
  function planetWall(g, F, N, a, W) {
    const KV = VIEW.k, pts = (P, i, k) => { const ph = pwPhi(k, i), h = PW_R * Math.sin(ph), d = P.U + PW_R * (1 - Math.cos(ph)); return [P.sx - d * P.w, P.sy - h * P.w * KV]; };
    const step = N.w < 2.5 ? 2 : 1, n = PW_PHI.length - 1;
    g.globalAlpha = a;
    // (r3-d3: a hairline seam showed between every slice, so the planet and its bands read as tiles) each slice's far
    // edge reaches a pixel past it, under the next slice, so the globe's bands run on unbroken
    const fx = (f, nn) => { const dx = f[0] - nn[0], dy = f[1] - nn[1], L = Math.hypot(dx, dy); return L < 0.5 ? f : [f[0] + dx / L * 1.2, f[1] + dy / L * 1.2]; };
    let f0 = fx(pts(F, F.i, 0), pts(N, N.i, 0)), n0 = pts(N, N.i, 0);
    for (let k = step; k <= n; k += step) {
      const n1 = pts(N, N.i, k), f1 = fx(pts(F, F.i, k), n1);
      if (Math.max(f0[0], n0[0]) < -4 || Math.min(f1[0], n1[0]) > W + 4) { f0 = f1; n0 = n1; continue; }
      poly(g, n0[0], n0[1], f0[0], f0[1], f1[0], f1[1], n1[0], n1[1], PW_B[(k - 1) % PW_B.length]);
      if (k === 2) poly(g, n0[0], n0[1], f0[0], f0[1], f1[0], f1[1], n1[0], n1[1], "rgba(90,40,70,.35)");   // the rings' shadow
      if (k >= 4 && k <= 12 && (N.i * 7 + k * 13) % 53 === 0) {   // a storm, with a swirl
        const cx = (n0[0] + n1[0] + f0[0] + f1[0]) / 4, cy = (n0[1] + n1[1] + f0[1] + f1[1]) / 4, ry = Math.abs(n1[1] - n0[1]) * 0.42, rx = Math.max(ry * 2.2, Math.abs(n0[0] - f0[0]) * 3);
        if (ry > 1) { g.beginPath(); g.ellipse(cx, cy, rx * 1.2, ry * 1.25, 0, 0, TAU); g.fillStyle = "rgba(255,240,220,.35)"; g.fill(); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.fillStyle = k % 2 ? "#f08a72" : "#fff0d4"; g.fill();
          g.beginPath(); g.ellipse(cx, cy, rx * 0.6, ry * 0.55, 0, 0.4, 5); g.strokeStyle = "rgba(255,250,240,.7)"; g.lineWidth = Math.max(1, ry * 0.12); g.stroke(); }
      }
      if (k > 2 && N.w > 4) {   // a fine light streak along the band
        g.strokeStyle = "rgba(255,248,232,.3)"; g.lineWidth = Math.max(0.8, Math.abs(n1[1] - n0[1]) * 0.08);
        g.beginPath(); g.moveTo((n0[0] + n1[0]) / 2, (n0[1] + n1[1]) / 2); g.lineTo((f0[0] + f1[0]) / 2, (f0[1] + f1[1]) / 2); g.stroke();
      }
      f0 = f1; n0 = n1;
      if (Math.max(f1[1], n1[1]) < -20) break;   // the rest is above the top of the view
    }
    if (f0[1] > -20 || n0[1] > -20) {   // the lit limb on top, outlined
      const lw = Math.max(1, N.w * 0.03);
      g.lineCap = "round"; g.strokeStyle = O; g.lineWidth = lw * 2.4; g.beginPath(); g.moveTo(f0[0], f0[1]); g.lineTo(n0[0], n0[1]); g.stroke();
      g.strokeStyle = "rgba(255,246,222,.95)"; g.lineWidth = lw; g.beginPath(); g.moveTo(f0[0], f0[1] + lw * 1.2); g.lineTo(n0[0], n0[1] + lw * 1.2); g.stroke();
    }
    g.globalAlpha = 1;
  }
  let padAt = new Map();
  function segment(g, s, p1, p2, W, START) {
    const x1 = p1.x, y1 = p1.y, w1 = p1.w, x2 = p2.x, y2 = p2.y - 0.8, w2 = p2.w, i = s.i, fl = s.floor, k3 = Math.floor(i / 3) % 2;
    const o = Math.max(0.6 / Math.max(1, w1), 0.014), far = y1 - y2 < 3;
    if (fl === "moon" || fl === "ast") {
      g.fillStyle = (fl === "ast" ? ASTG : DUST)[Math.floor(i / 5) % 2]; g.fillRect(0, y2, W, y1 - y2);
      if (!far && fl === "moon" && i % 7 < 2) pair(g, x1, y1, w1, x2, y2, w2, 1.6 + mod(i * 0.37, 2), 2.4 + mod(i * 0.37, 2), DUSTL);   // footprint-soft dust ripples
      if (!far && fl === "moon") dust(g, i, x1, y1, w1, x2, y2, w2, y1 - y2);
      pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.18, VERGE);
      pair(g, x1, y1, w1, x2, y2, w2, 1, 1.11, KERB[Math.floor(i / 2) % 2]);
      pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.11 + o, O);
      const startLine = i === START || i === START + 1;
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, startLine ? PAINT : ROAD[k3]);
      if (startLine) { window.SCENE.checker(g, i - START, x1, y1, w1, x2, y2, w2); return; }
      if (far) return;
      if (s.zone === "base" || s.zone === "home") hexes(g, i, x1, y1, w1, x2, y2, w2);
      pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, PAINT);
      if (k3 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, GOLD);
      window.SCENE.marks(g, i, x1, y1, w1, x2, y2, w2);
      pads(g, s, x1, y1, w1, x2, y2, w2); ramp(g, s, x1, y1, w1, x2, y2, w2);
      return;
    }
    if (fl === "ring") {   // THE RING ROAD (round 2: Jaime wants to DRIVE ON THE RINGS, unmistakably): the road IS one of the
      // planet's rings: its brightest band, gold and cream ringlets running along it, ice crystals glittering in the dust
      // under the karts, an icy edge; the other rings run on either side of it, gaps between them showing the stars and
      // the planet's lower half far below, ice and dust glinting all over them
      const dh = y1 - y2, U = s.pU || 99, gap = U - 0.55;
      // (round 6, Jaime's screenshot: on the way onto the ring the inside showed empty space where "the planet's ring
      // should be continuous as it wraps around the planet"): the ring floor is solid ring dust right out to the planet
      side(g, x1, y1, w1, x2, y2, w2, 1.1, gap, RINGU, -1);
      for (const [a, b, col] of RINGS) {
        if (far && a > 8) break;
        side(g, x1, y1, w1, x2, y2, w2, a, b, col, 1);
        if (a < gap) side(g, x1, y1, w1, x2, y2, w2, a, Math.min(b, gap), col, -1);
      }
      if (U < 40) {   // (round 5) the dark gap between the ring and the planet, two fine ringlets in it, the planet's equator
        side(g, x1, y1, w1, x2, y2, w2, gap, U, "#8a5c70", -1);   // the ring in the planet's shadow, right at its foot (ring, not space)
        for (const [a, b] of [[gap + 0.12, gap + 0.15], [gap + 0.3, gap + 0.32]]) side(g, x1, y1, w1, x2, y2, w2, a, b, "rgba(255,236,200,.5)", -1);
        poly(g, x1 - U * w1, y1, -20, y1, -20, y2, x2 - U * w2, y2, PW_EQ);
      }
      if (!far) {
        for (const [a, b] of RINGL) pair(g, x1, y1, w1, x2, y2, w2, a, b, "rgba(255,250,235,.38)");   // ringlets inside the bands
        const h = (k) => mod(i * 0.6180339 * k + k * 0.37, 1);
        for (let n = 0; n < 4; n++) { const u = 1.25 + h(n + 1) * (n < 2 ? 4 : 10), r = dh * (0.18 + h(n + 7) * 0.2); if (r < 0.5) continue; g.fillStyle = n % 2 ? "rgba(255,255,255,.8)" : "rgba(200,240,255,.85)"; const xm = (x1 + x2) / 2, wm = (w1 + w2) / 2, ym = (y1 + y2) / 2; g.beginPath(); g.ellipse(xm + (h(n + 3) < 0.5 ? -1 : 1) * u * wm, ym, r * 1.6, r, 0, 0, TAU); g.fill(); }   // ice motes on the rings
        if (i % 4 === 0 && sky) { const tw = Math.sin(now * 2.2 + i * 1.3); if (tw > 0.3) { const xm = (x1 + x2) / 2, wm = (w1 + w2) / 2, u = (i % 8 ? -1 : 1) * (1.6 + mod(i * 0.61, 5)), r = wm * 0.06 * (tw - 0.3) + 1; g.drawImage(sky.tw, xm + u * wm - r, (y1 + y2) / 2 - r, r * 2, r * 2); } }
      }
      pair(g, x1, y1, w1, x2, y2, w2, 1, 1.1, ICEK[Math.floor(i / 2) % 2]);
      pair(g, x1, y1, w1, x2, y2, w2, 1.1, 1.1 + o, O);
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, RINGR[k3]);
      if (far) return;
      for (const [a, b, col] of RINGROAD) { pair(g, x1, y1, w1, x2, y2, w2, a, b, col); }   // the ringlets running along the road
      pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.95, "rgba(255,255,255,.75)");
      const xm = (x1 + x2) / 2, wm = (w1 + w2) / 2, ym = (y1 + y2) / 2, h = (k) => mod(i * 0.7548776 * k + k * 0.21, 1);
      for (let n = 0; n < 5; n++) {   // ice crystals and glitter lying in the ring dust under the karts
        const u = -0.86 + h(n + 1) * 1.72, r = Math.min(dh * 0.32, wm * (0.012 + h(n + 11) * 0.02)); if (r < 0.5) continue;
        const cx = xm + u * wm;
        if (n < 2 && r > 2) { g.fillStyle = n ? "#d6f2ff" : "#ffffff"; g.beginPath(); g.moveTo(cx, ym - r * 1.4); g.lineTo(cx + r * 1.3, ym); g.lineTo(cx, ym + r * 0.9); g.lineTo(cx - r * 1.3, ym); g.closePath(); g.fill(); g.fillStyle = "rgba(120,170,210,.5)"; g.beginPath(); g.moveTo(cx, ym - r * 1.4); g.lineTo(cx + r * 1.3, ym); g.lineTo(cx, ym); g.closePath(); g.fill(); }
        else { g.fillStyle = n % 2 ? "rgba(255,255,255,.85)" : "rgba(190,235,255,.85)"; g.beginPath(); g.ellipse(cx, ym, r * 1.4, r * 0.7, 0, 0, TAU); g.fill(); }
      }
      if (k3 === 0) for (const u of [-1 / 3, 1 / 3]) pair(g, x1, y1, w1, x2, y2, w2, Math.abs(u) - 0.02, Math.abs(u) + 0.02, "rgba(255,255,255,.7)");   // lane dashes of packed ice
      if (i % 6 === 0 && sky) { const tw = Math.sin(now * 3 + i * 0.7); if (tw > 0.2) { const u = -0.7 + mod(i * 0.37, 1.4), r = wm * 0.05 * (tw - 0.2) + 1; g.drawImage(sky.tw, xm + u * wm - r, ym - r, r * 2, r * 2); } }
      pads(g, s, x1, y1, w1, x2, y2, w2); ramp(g, s, x1, y1, w1, x2, y2, w2);
      return;
    }
    if (fl === "deck") {   // the spiral ramp: a metal deck with an edge beam and lights under the rail
      if (s.zone === "spiral" && VIEW.k) hullWall(g, s, x1, y1, w1, x2, y2, w2, W);
      pair(g, x1, y1, w1, x2, y2, w2, 1.12, 1.32, "#5a4f8a");
      if (!far && i % 3 === 0) pair(g, x1, y1, w1, x2, y2, w2, 1.18, 1.24, "#ffe9a8");
      pair(g, x1, y1, w1, x2, y2, w2, 1, 1.12, DECKK[Math.floor(i / 2) % 2]);
      pair(g, x1, y1, w1, x2, y2, w2, 1.12, 1.12 + o, O);
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, DECK[k3]);
      if (far) return;
      if (i % 4 === 0) poly(g, x1 - w1, y1, x1 + w1, y1, x1 + w1, y1 - Math.max(0.6, (y1 - y2) * 0.12), x1 - w1, y1 - Math.max(0.6, (y1 - y2) * 0.12), "#b8b2d0");
      pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, GOLD);
      pads(g, s, x1, y1, w1, x2, y2, w2);
      return;
    }
    if (fl === "bridge") {   // the bridge of light: glowing planks, gold edges
      pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.5, "rgba(255,220,150,.14)");
      pair(g, x1, y1, w1, x2, y2, w2, 1, 1.12, i % 2 ? GOLD : GOLDL);
      pair(g, x1, y1, w1, x2, y2, w2, 1.12, 1.12 + o, O);
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, BRD[i % 2]);
      if (far) return;
      poly(g, x1 - w1, y1, x1 + w1, y1, x1 + w1, y1 - Math.max(0.6, (y1 - y2) * 0.1), x1 - w1, y1 - Math.max(0.6, (y1 - y2) * 0.1), "#e8c890");
      pads(g, s, x1, y1, w1, x2, y2, w2);
      return;
    }
    // THE RIBBON OF STARLIGHT: a soft glow either side, glowing kerbs, a cream-lilac road with gold sparkles down it
    if (s.ringIn) {   // (round 6/7) coming onto the ring: its disc lies beside you on the inside, its outer edge a great arc
      const a0 = s.ringIn, e = (v) => v + 0.08 + v * 0.012;
      side(g, x1, y1, w1, x2, y2, w2, a0, 200, RINGU, -1);
      for (const [a, b, col] of RINGSO) if (b > a0) side(g, x1, y1, w1, x2, y2, w2, Math.max(a, a0), b, col, -1);
      if (a0 > 1.2) { side(g, x1, y1, w1, x2, y2, w2, a0, e(a0), "rgba(255,246,222,.9)", -1); side(g, x1, y1, w1, x2, y2, w2, a0 + 0.25 + a0 * 0.02, a0 + 0.31 + a0 * 0.025, "rgba(255,236,200,.5)", -1); }   // its bright edge, a ringlet inside
      if (s.ringOut) {   // ahead of where the edge crosses the road, the outer rings on the right too, out to the edge
        const r0 = s.ringOut;
        for (const [a, b, col] of RINGS) if (a < r0) side(g, x1, y1, w1, x2, y2, w2, a, Math.min(b, r0), col, 1);
        if (r0 > 1.3) side(g, x1, y1, w1, x2, y2, w2, r0 - 0.08 - r0 * 0.012, r0, "rgba(255,246,222,.9)", 1);
      }
    }
    pair(g, x1, y1, w1, x2, y2, w2, 1.1, 1.55, "rgba(255,190,240,.14)");
    pair(g, x1, y1, w1, x2, y2, w2, 1.1, 1.26, "rgba(255,210,250,.22)");
    pair(g, x1, y1, w1, x2, y2, w2, 1, 1.1, RIBK[Math.floor(i / 2) % 2]);
    pair(g, x1, y1, w1, x2, y2, w2, 1.1, 1.1 + o, O);
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, RIB[k3]);
    if (far) return;
    pair(g, x1, y1, w1, x2, y2, w2, 0.88, 0.91, "#ffe9f6");
    const q = Math.sin(i * 0.9 + now * 2.4);
    if (q > 0.4) pair(g, x1, y1, w1, x2, y2, w2, 0.25 + mod(i * 0.29, 0.5), 0.33 + mod(i * 0.29, 0.5), "rgba(255,214,110,.6)");
    if (k3 === 0) poly(g, x1 - w1 * 0.025, y1, x1 + w1 * 0.025, y1, x2 + w2 * 0.025, y2, x2 - w2 * 0.025, y2, GOLD);
    pads(g, s, x1, y1, w1, x2, y2, w2); ramp(g, s, x1, y1, w1, x2, y2, w2);
  }
  // THE STATION'S WALL beside the spiral ramp (Mr. Picky pass: drawn as one continuous curved wall, road piece by road
  // piece, instead of flat panels that showed steps between them up close): hull plates in three tints, a darker base,
  // seams with rivets, a gold light strip, round windows (some lit warm, some blue glass), its top edge; only near (far
  // round the spiral it would float as a strip), easing in
  const VIEW = { k: 0, me: -1, t: -1 };
  function hullWall(g, s, x1, y1, w1, x2, y2, w2, W) {
    if (VIEW.t !== now) { VIEW.t = now; const R = window.__racer, me = R && R.player && R.player(); VIEW.me = me && TR ? TR.at(me.z).i : -1; }
    if (VIEW.me < 0) return;
    let d = mod(s.i - VIEW.me, TR.N); if (d > TR.N / 2) d -= TR.N;
    if (d < -2 || d > 92) return;
    const U = 2.25, Hw = 4300, k = VIEW.k / 1300, bx1 = x1 + U * w1, bx2 = x2 + U * w2, h1 = Hw * w1 * k, h2 = Hw * w2 * k;
    if (bx1 > W + 40 && bx2 > W + 40) return;
    const j = s.i - TR.stretch.spiral, a = clamp((92 - d) / 30, 0, 1);
    const Y1 = (f) => y1 - h1 * f, Y2 = (f) => y2 - h2 * f;
    const face = (f0, f1, col) => poly(g, bx1, Y1(f0), bx2, Y2(f0), bx2, Y2(f1), bx1, Y1(f1), col);
    g.globalAlpha = a;
    face(0, 1, HULLC[Math.floor(j / 6) % 3][0]);
    face(0, 0.06, METDD); face(0.06, 0.075, METD);
    for (const f of [0.27, 0.53, 0.79]) face(f - 0.007, f + 0.007, METD);
    face(0.44, 0.458, GOLD);
    const dx = Math.abs(bx1 - bx2), seamW = Math.max(1, w1 * 0.006);
    if (j % 6 === 0) { g.strokeStyle = METD; g.lineWidth = seamW * 1.4; g.beginPath(); g.moveTo(bx1, Y1(0.06)); g.lineTo(bx1, Y1(1)); g.stroke(); }
    if (dx > 3) {
      const xm = (bx1 + bx2) / 2, ym = (f) => (Y1(f) + Y2(f)) / 2, sc = (h1 + h2) / 2 / Hw;
      for (const f of [0.27, 0.53, 0.79]) for (const e of [-0.02, 0.02]) { g.fillStyle = METDD; g.beginPath(); g.ellipse(xm, ym(f + e), Math.max(0.6, dx * 0.06), Math.max(0.6, 26 * sc), 0, 0, TAU); g.fill(); }
      if (j % 2 === 1) for (const [f, row] of [[0.18, 0], [0.36, 1], [0.66, 2]]) {
        const rx = dx * 0.46, ry = 210 * sc, cy = ym(f), lit = (j + row * 2) % 5 < 2;
        g.beginPath(); g.ellipse(xm, cy, rx, ry, 0, 0, TAU); g.fillStyle = METD; g.fill(); g.strokeStyle = O; g.lineWidth = Math.max(0.8, ry * 0.12); g.stroke();
        g.beginPath(); g.ellipse(xm, cy, rx * 0.72, ry * 0.72, 0, 0, TAU); g.fillStyle = lit ? "#ffe9a8" : "#7fd0f0"; g.fill();
        if (ry > 4) { g.beginPath(); g.ellipse(xm - rx * 0.2, cy - ry * 0.26, rx * 0.2, ry * 0.14, 0, 0, TAU); g.fillStyle = "rgba(255,255,255,.85)"; g.fill(); }
        if (lit && ry > 3) glow(g, xm, cy, ry * 1.5, "#ffe9a8", 0.18 * a);
      }
    }
    g.strokeStyle = O; g.lineWidth = Math.max(1, w1 * 0.006); g.beginPath(); g.moveTo(bx1, Y1(1)); g.lineTo(bx2, Y2(1)); g.stroke();
    g.globalAlpha = 1;
  }
  // THE MOON'S DUST, road piece by road piece (Mr. Picky pass): a rover's twin wheel tracks wandering beside the road,
  // little pits and craters of several sizes (a shaded bowl, a lit rim), scattered pebbles, crystal glints twinkling
  function dust(g, i, x1, y1, w1, x2, y2, w2, dh) {
    const q = (ua, ub, ua2, ub2, col) => poly(g, x1 + ua * w1, y1, x1 + ub * w1, y1, x2 + ub2 * w2, y2, x2 + ua2 * w2, y2, col);
    for (const [sd, base, f] of [[-1, 1.7, 0.043], [1, 2.3, 0.031]]) {   // the rover tracks (a pair of wheel ruts with tread marks)
      const u = (k) => base + Math.sin(k * f + sd) * 0.45 + Math.sin(k * f * 2.7) * 0.12, a = u(i), b = u(i + 1);
      for (const off of [0, 0.3]) {
        q(sd * (a + off), sd * (a + off + 0.1), sd * (b + off), sd * (b + off + 0.1), "rgba(140,126,180,.62)");
        if (dh > 2.2 && i % 2 === 0) poly(g, x1 + sd * (a + off) * w1, y1, x1 + sd * (a + off + 0.1) * w1, y1, x1 + sd * (a + off + 0.1) * w1, y1 - Math.max(0.5, dh * 0.18), x1 + sd * (a + off) * w1, y1 - Math.max(0.5, dh * 0.18), "rgba(130,116,170,.4)");
      }
    }
    const xm = (x1 + x2) / 2, ym = (y1 + y2) / 2, wm = (w1 + w2) / 2;
    const pit = (u, r) => {   // a little crater lying in the dust, kept inside this road piece
      const rx = r * wm, ry = Math.min(dh * 0.48, rx * 0.32); if (ry < 0.6) return;
      const cx = xm + u * wm;
      g.beginPath(); g.ellipse(cx, ym, rx * 1.18, ry * 1.18, 0, 0, TAU); g.fillStyle = DUSTL; g.fill();
      g.beginPath(); g.ellipse(cx, ym, rx, ry, 0, 0, TAU); g.fillStyle = "#a99fc4"; g.fill();
      g.beginPath(); g.ellipse(cx, ym + ry * 0.2, rx * 0.8, ry * 0.7, 0, 0, TAU); g.fillStyle = "#b6acd0"; g.fill();
      if (rx > 4) { g.beginPath(); g.ellipse(cx, ym, rx, ry, 0, Math.PI * 1.05, Math.PI * 1.95); g.strokeStyle = "rgba(122,78,50,.45)"; g.lineWidth = Math.max(0.8, ry * 0.14); g.stroke(); }
    };
    const h = (k) => mod(i * 0.6180339 * k, 1);
    if (i % 5 === 2) pit((h(1) < 0.5 ? -1 : 1) * (1.45 + h(2) * 3.6), 0.1 + h(3) * 0.16);
    if (i % 11 === 7) pit((h(4) < 0.5 ? -1 : 1) * (2.6 + h(5) * 4), 0.26 + h(6) * 0.22);
    if (dh > 1.2) for (let n = 0; n < 3; n++) { const u = (h(7 + n) < 0.5 ? -1 : 1) * (1.3 + h(10 + n) * 5); g.fillStyle = n % 2 ? "#9d93bb" : "#b0a6cc"; g.beginPath(); g.ellipse(xm + u * wm, ym, Math.max(0.6, wm * 0.025), Math.max(0.4, Math.min(dh * 0.3, wm * 0.012)), 0, 0, TAU); g.fill(); }   // pebbles
    if (i % 7 === 3 && sky) {   // a crystal glint, twinkling now and then
      const tw = Math.sin(now * 2.6 + i * 1.7); if (tw > 0.2) { const u = (h(13) < 0.5 ? -1 : 1) * (1.5 + h(14) * 4), r = wm * 0.05 * (tw - 0.2) + 1; g.globalAlpha = 0.9; g.drawImage(sky.tw, xm + u * wm - r, ym - r * 1.2, r * 2, r * 2); g.globalAlpha = 1; }
    }
  }
  // THE MOON BASE'S HEX PAVING (round 2, the fancy road stretch): the base's plaza road laid in hexagonal moon-stone
  // tiles, a few in a paler stone, each joint with a lit bevel beside it, a little blue light set in a tile now and then.
  // Two road pieces make a row: the tiles' straight sides in the first, the zigzag of their points in the second (so every
  // joint lies inside its own road piece and nothing is painted over by the next one)
  const HEXW = 0.4;
  function hexes(g, i, x1, y1, w1, x2, y2, w2) {
    const dh = y1 - y2; if (dh < 0.9) return;
    const q = (ua, ub, ua2, ub2, col) => poly(g, x1 + ua * w1, y1, x1 + ub * w1, y1, x2 + ub2 * w2, y2, x2 + ua2 * w2, y2, col);
    const r = Math.floor(i / 2), part = i % 2, off = (r % 2) * HEXW / 2, th = Math.max(0.012, 0.7 / Math.max(1, w1)), J = "rgba(120,104,160,.55)", L = "rgba(255,255,255,.4)";
    for (let k = -3; k <= 3; k++) {
      const u = off + k * HEXW; if (u < -1.02 || u > 1.02) continue;
      const tint = mod(r * 7 + k * 3, 11);
      if (part === 0) {
        if (tint < 2 && u + HEXW < 1) q(u + th, u + HEXW - th, u + th, u + HEXW - th, "rgba(255,255,255,.18)");   // a paler stone
        q(u - th, u + th, u - th, u + th, J); q(u + th, u + th * 2.4, u + th, u + th * 2.4, L);
        if (tint === 5 && dh > 2 && u + HEXW < 1) { const xm = (x1 + x2) / 2 + (u + HEXW / 2) * (w1 + w2) / 2, ym = (y1 + y2) / 2, rr0 = Math.min(dh * 0.3, w1 * 0.035); g.fillStyle = Math.sin(now * 2 + r) > 0 ? "#bff4ff" : "#8fd4f5"; g.beginPath(); g.ellipse(xm, ym, rr0 * 1.6, rr0, 0, 0, TAU); g.fill(); }
      } else {
        for (const d of [-1, 1]) { const ub = u + d * HEXW / 2; q(u - th, u + th, ub - th, ub + th, J); if (d > 0) q(u + th, u + th * 2.4, ub + th, ub + th * 2.4, L); }
      }
    }
  }
  // a launch ramp, painted on the road: a gold wedge across it, chevrons lighting up towards the lip, a lilac lip
  let rampAt = new Map();
  function ramp(g, s, x1, y1, w1, x2, y2, w2) {
    const k = rampAt.get(s.i); if (k == null || y1 - y2 < 0.5) return;
    const P = (pc, u) => [lerp(x1, x2, pc) + u * lerp(w1, w2, pc), lerp(y1, y2, pc)];
    const q = (pa, pb, ua, ub, col) => { const a = P(pa, ua), b = P(pa, ub), c = P(pb, ub), d = P(pb, ua); poly(g, a[0], a[1], b[0], b[1], c[0], c[1], d[0], d[1], col); };
    q(0, 1, -0.98, 0.98, k === 5 ? LILACD : O); q(0, k === 5 ? 0.5 : 1, -0.94, 0.94, k % 2 ? GOLD : YEL);
    const lit = Math.floor(now * 8) % 6 === k;
    for (const u of [-0.6, -0.2, 0.2, 0.6]) { g.fillStyle = lit ? "#fffbe6" : k % 2 ? CREAM : GOLDL; g.beginPath(); [[-0.12, 0.15], [0, 0.85], [0.12, 0.15], [0.05, 0.15], [0, 0.5], [-0.05, 0.15]].forEach(([du, v], n) => { const pt = P(v, u + du); n ? g.lineTo(pt[0], pt[1]) : g.moveTo(pt[0], pt[1]); }); g.closePath(); g.fill(); }
  }
  // the boost pads: a star pad, its arrows lighting up one after another
  const PADC = [GOLD, PINKL, TEALL, CREAM];
  function pads(g, s, x1, y1, w1, x2, y2, w2) {
    const list = padAt.get(s.i); if (!list) return;
    for (const { p, k } of list) {
      const P = (pc, off) => [lerp(x1, x2, pc) + (p.x + off) * lerp(w1, w2, pc), lerp(y1, y2, pc)];
      const q = (pa, pb, xa, xb, col) => { const a = P(pa, xa), b = P(pa, xb), c = P(pb, xb), d = P(pb, xa); poly(g, a[0], a[1], b[0], b[1], c[0], c[1], d[0], d[1], col); };
      const hw = 0.26, e = Math.max(0.012, 0.9 / Math.max(1, w1));
      q(0, 1, -hw - e, hw + e, O);
      q(k === 0 ? 0.06 : 0, k === p.len - 1 ? 0.94 : 1, -hw, hw, "#6a4ac0");
      const lit = Math.floor(now * 9) % p.len === k;
      g.fillStyle = lit ? "#fffbe6" : PADC[k % 4]; g.beginPath();
      [[-0.17, 0.12], [0, 0.55], [0.17, 0.12], [0.17, 0.42], [0, 0.88], [-0.17, 0.42]].forEach(([u, v], n) => { const pt = P(v, u); n ? g.lineTo(pt[0], pt[1]) : g.moveTo(pt[0], pt[1]); }); g.closePath(); g.fill();
    }
  }

  // ---------- moving things (returns true if it drew the sprite itself) ----------
  function ahead(sp) {
    const R = window.__racer, me = R && R.player && R.player(); if (!me || !TR || sp.seg == null) return 999;
    const d = mod(sp.seg - TR.at(me.z).i, TR.N); return d > TR.N / 2 ? d - TR.N : d;
  }
  const nearFade = (sp, d0, d1) => clamp((ahead(sp) - d0) / (d1 - d0), 0, 1);
  const bigFade = (sp, d0, d1) => Math.min(KIT().fade(sp), nearFade(sp, d0, d1));
  function vScale(g, ww, kind) { const cw = g.canvas.width / DPRn, chh = g.canvas.height / DPRn; return ww / WW[kind] * (chh * 0.58) / (cw / 2); }
  function glow(g, x, y, r, col, a) { g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.globalAlpha = 1; }
  function spin(g, m, x, y, w, rot, clip) {   // a picture drawn round its middle, turned (for the tumbling rocks)
    if (!m || w < 2) return;
    const im = A.pick(m, w * DPRn), h = w * m[0].height / m[0].width;
    if (y - h > clip) return;
    if (w < 16) { g.drawImage(im, x - w / 2, y - h / 2, w, h); return; }
    g.save(); g.translate(x, y); g.rotate(rot); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore();
  }
  function puffs(g, x, y, s, t, ph, n, rise, a) {   // a rising curl of smoke (the rocket's launch)
    if (!SPR || !SPR.m_smoke) return;
    for (let j = 0; j < n; j++) {
      const q = mod(t * 0.6 + j / n + ph, 1), r = s * (0.5 + q * 1.4);
      g.globalAlpha = (a == null ? 1 : a) * (1 - q) * 0.9; g.drawImage(SPR.m_smoke, x + Math.sin(q * 5 + j * 2) * s * 1.6 - r, y - q * rise - r, r * 2, r * 2);
    }
    g.globalAlpha = 1;
  }
  const BEETLES = { imgs: [], tried: false };
  function special(g, sp, sx, sy, ww, clip, t, draw, SP, DPR) {
    const k = sp.kind;
    if (sp.ph == null) sp.ph = ((sp.seg || 0) * 0.37 + sp.x) % 6.28;
    DPRn = DPR;
    if (k === "m_pw") {   // a slice of the giant planet (between this piece and the one just beyond it, met just before)
      const N = { sx, sy, w: ww, U: sp.U, i: sp.seg };
      if (PW.t === t && PW.seg === sp.seg + 1 && VIEW.k) planetWall(g, PW, N, sp.a, g.canvas.width / DPR);
      PW.t = t; PW.seg = sp.seg; PW.sx = sx; PW.sy = sy; PW.w = ww; PW.U = sp.U; PW.i = sp.seg;
      return true;
    }
    if (k === "m_gate") {   // THE CLOCK GATE: the real time on its clock, its arch lights chasing, beacons blinking
      const a = bigFade(sp, 1, 7); if (a <= 0) return true;
      const h = ww * GT.h / GT.w, top = sy - h, u = ww / GT.w;
      g.globalAlpha = a; draw(SP.m_gate, sx, sy, ww, clip);
      const cl = KIT().clipTo(g, clip);
      KIT().clock(g, SP.m_clk, sx + (GT.clock[0] - GT.w / 2) * u, top + GT.clock[1] * u, GT.clock[2] * u);
      if (ww > 40) GT.lights.forEach(([lx, ly], n) => { const on = (Math.floor(t * 8) - n) % 4 === 0; glow(g, sx + (lx - GT.w / 2) * u, top + ly * u, 22 * u * (on ? 1.6 : 1), on ? "#fff6c8" : "#ffe08a", a * (on ? 0.95 : 0.6)); });
      for (const [bx, by] of GT.beacons) if (Math.sin(t * 3 + bx) > 0.3) glow(g, sx + (bx - GT.w / 2) * u, top + by * u, 26 * u, "#ff8fb0", a * 0.9);
      if (cl) g.restore(); g.globalAlpha = 1;
      return true;
    }
    if (k === "m_rocket") {   // the rocket on its tower: it sits a while, steams, then BLASTS OFF; a fresh one rises into place
      const h = ww * RK.h / RK.w, u = ww / RK.w, top = sy - h;
      draw(SP.m_rtower, sx, sy, ww, clip);
      if (ww < 4) return true;
      const cyc = mod(t + 3, 18), rw = 340 * u, rh = 1000 * u, rx = sx + (RK.rx - RK.w / 2) * u, base = top + (RK.padY - 20) * u;
      let lift = 0, a = 1;
      if (cyc > 9 && cyc < 15) { const q = (cyc - 9) / 6; lift = q * q * h * 3.2; }
      else if (cyc >= 15) { a = (cyc - 15) / 3; lift = 0; }
      const cl = KIT().clipTo(g, clip);
      if (cyc > 7 && cyc < 15) puffs(g, rx, base, 80 * u, t * 1.6, 0, 7, 260 * u + lift * 0.2);   // steam, then the great whoosh of smoke
      if (cyc > 9 && cyc < 15 && ww > 8) {   // the flame
        const fy = base - lift, fl = (120 + Math.sin(t * 40) * 30) * u;
        g.fillStyle = "#ffd45e"; g.beginPath(); g.moveTo(rx - 50 * u, fy); g.quadraticCurveTo(rx, fy + fl * 2.2, rx + 50 * u, fy); g.closePath(); g.fill();
        g.fillStyle = "#fff6c8"; g.beginPath(); g.moveTo(rx - 24 * u, fy); g.quadraticCurveTo(rx, fy + fl * 1.2, rx + 24 * u, fy); g.closePath(); g.fill();
      }
      if (cl) g.restore();
      g.globalAlpha = a; g.drawImage(A.pick(SP.m_rocketb, rw * DPR), rx - rw / 2, base - rh - lift, rw, rh); g.globalAlpha = 1;
      if (Math.sin(t * 4) > 0.2 && cyc < 9) glow(g, rx, base - rh * 0.64, 20 * u, "#ffe9a8", 0.7);
      return true;
    }
    if (k === "m_dish") {   // the radar dish turning slowly to and fro
      draw(SP.m_dishb, sx, sy, ww, clip);
      const h = ww * 720 / 600, u = ww / 600; if (ww < 6 || sy - h > clip) return true;
      const cl = KIT().clipTo(g, clip), dw = 520 * u, dh = 420 * u;
      g.save(); g.translate(sx, sy - 690 * u); g.rotate(Math.sin(t * 0.5 + sp.ph) * 0.5); g.drawImage(A.pick(SP.m_dishh, dw * DPR), -dw / 2, -dh * 0.7, dw, dh); g.restore();
      if (cl) g.restore();
      return true;
    }
    if (k === "m_mast" || k === "m_dome0" || k === "m_dome1" || k === "m_dome2" || k === "m_hab") {   // a blinking light on top
      const big = k === "m_dome2" ? 1.3 : k === "m_dome1" ? 0.8 : 1;
      draw(SP[k === "m_dome2" ? "m_dome2" : k], sx, sy, ww, clip);
      if (ww < 10) return true;
      const h = ww * SP[k][0].height / SP[k][0].width, ty = k === "m_mast" ? sy - h * (1 - 40 / 1040) : k === "m_hab" ? sy - h * (1 - 118 / 560) : sy - h * (1 - 30 / 660);
      if (ty < clip && Math.sin(t * 2.6 + (sp.ph || 0)) > 0) glow(g, sx + (k === "m_hab" ? -ww * 0.217 : 0), ty, ww * (k === "m_mast" ? 0.09 : 0.025) * big, k === "m_mast" ? "#ff8fb0" : "#8fffe0", 0.95);
      return true;
    }
    if (k === "m_lamp" || k === "m_pylon" || k === "m_post") {   // a soft glow round the lamp
      draw(SP[k], sx, sy, ww, clip);
      const h = ww * SP[k][0].height / SP[k][0].width, oy = sy - h * (k === "m_lamp" ? 1 - 86 / 560 : k === "m_pylon" ? 1 - 86 / 760 : 1 - 70 / 420);
      if (ww > 3 && oy < clip) { const q = 0.5 + 0.5 * Math.sin(t * 2 + (sp.ph || 0)); glow(g, sx, oy, ww * (k === "m_post" ? 0.7 : 0.55), k === "m_post" ? "#ffd1e6" : "#fff0b0", 0.16 + q * 0.12); }
      return true;
    }
    if (k === "m_rover") {   // a little buggy trundling to and fro, bumping over the dust
      const q = Math.sin(t * 0.3 + sp.ph), x = sx + q * ww * 0.9, b = Math.abs(Math.sin(t * 6 + sp.ph)) * ww * 0.015;
      if (Math.cos(t * 0.3 + sp.ph) < 0) { g.save(); g.translate(x, 0); g.scale(-1, 1); draw(SP.m_rover, 0, sy - b, ww, clip); g.restore(); }
      else draw(SP.m_rover, x, sy - b, ww, clip);
      return true;
    }
    if (k === "m_pad") {   // its lights blinking round in turn
      draw(SP.m_pad, sx, sy, ww, clip);
      if (ww < 10) return true;
      const h = ww * 280 / 920, cy = sy - h * (1 - 150 / 280);
      if (cy > clip) return true;
      for (let n = 0; n < 8; n++) { const a = n * TAU / 8, on = Math.floor(t * 6) % 8 === n; glow(g, sx + Math.cos(a) * ww * 0.44, cy + Math.sin(a) * h * 0.34, ww * 0.02 * (on ? 1.8 : 1), on ? "#fff6c8" : "#ffd45e", 0.9); }
      return true;
    }
    if (k === "m_beetle") {   // a golden beetle statue on its plinth (Beetle Match's own beetles), glinting
      draw(SP.m_plinth, sx, sy, ww, clip);
      const h = ww * 300 / 320, bi = BEETLES.imgs[sp.v || 0] || BEETLES.imgs[0];
      if (!bi || ww < 4) return true;
      const bw = ww * 0.9, bh = bw * bi.height / bi.width, by = sy - h * (1 - 100 / 300);
      if (by - bh > clip) return true;
      const cl = KIT().clipTo(g, clip);
      g.save(); g.translate(sx, by - bh * 0.5 + Math.sin(t * 1.2 + sp.ph) * bh * 0.02); g.rotate(Math.sin(t * 0.7 + sp.ph) * 0.05); g.drawImage(bi, -bw / 2, -bh / 2, bw, bh); g.restore();
      const q = Math.sin(t * 2.2 + sp.ph); if (q > 0.6) { const s = ww * 0.3 * (q - 0.6) / 0.4; g.drawImage(SP.m_tw, sx + bw * 0.2 - s / 2, by - bh * 0.7 - s / 2, s, s); }
      if (cl) g.restore();
      return true;
    }
    if (k.startsWith("m_lant")) {   // a star lantern floating, bobbing and turning a little, its glow pulsing
      const L = (sp.lift || 500) * vScale(g, ww, k), y = sy - L + Math.sin(t * 0.9 + sp.ph) * ww * 0.12;
      if (ww < 1.5 || y - ww > clip) return true;
      const q = 0.5 + 0.5 * Math.sin(t * 2 + sp.ph), col = ["#ffb8dc", "#ffe9a8", "#b8fff4", "#e2d4ff"][+k.slice(6) || 0];
      if (ww > 4) glow(g, sx, y - ww * 0.18, ww * (0.75 + q * 0.12), col, 0.18 + q * 0.1);
      g.save(); g.translate(sx, y); g.rotate(Math.sin(t * 0.7 + sp.ph) * 0.12); draw(SP[k], 0, ww * 0.65, ww, null); g.restore();
      return true;
    }
    if (k === "m_sat") {   // a satellite drifting and turning, its light blinking
      const L = sp.lift * vScale(g, ww, k), y = sy - L + Math.sin(t * 0.5 + sp.ph) * ww * 0.2; if (y - ww > clip) return true;
      spin(g, SP.m_sat, sx + Math.sin(t * 0.2 + sp.ph) * ww * 0.5, y, ww, Math.sin(t * 0.3 + sp.ph) * 0.5, clip);
      if (ww > 8 && Math.sin(t * 3 + sp.ph) > 0.5) glow(g, sx + Math.sin(t * 0.2 + sp.ph) * ww * 0.5, y - ww * 0.15, ww * 0.06, "#ff8fb0", 0.95);
      return true;
    }
    if (k.startsWith("m_rrock") || k.startsWith("m_ice")) {   // ring rocks and ice tumbling slowly (the big asteroids too)
      const big = sp.big ? 7 : 1, w = ww * big, L = (sp.lift || 0) * vScale(g, ww, k), y = sy - L - w * 0.5 + Math.sin(t * 0.6 + sp.ph) * ww * 0.1;
      if (w < 1.5) return true;
      spin(g, SP[k], sx, y, w, Math.sin(t * (0.25 + (sp.ph % 1) * 0.2) + sp.ph) * 0.35, sp.big ? 1e9 : clip);   // (round 6) a slow wobble, not a full spin, so their light stays on the upper left
      return true;
    }
    if (k === "m_neb") {   // THE RAINBOW NEBULA ARCH: shimmering, its stars twinkling
      const a = bigFade(sp, 0, 6); if (a <= 0) return true;
      const sc = sp.v ? 0.8 : 1, w2 = ww * sc, h = w2 * NB.h / NB.w, top = sy - h, u = w2 / NB.w;
      g.globalAlpha = a; draw(sp.v ? SP.m_neb1 : SP.m_neb, sx, sy, w2, clip);   // solid (no see-through shimmer); the stars do the twinkling
      g.globalAlpha = 1;
      if (ww > 60) { const cl = KIT().clipTo(g, clip); for (const [x, y, r, ph] of NB.stars) { const q = Math.sin(t * 2.2 + ph); if (q < 0.4) continue; const s = r * u * 3 * q; g.globalAlpha = a; g.drawImage(SP.m_tw, sx + (x - NB.w / 2) * u - s / 2, top + y * u - s / 2, s, s); } if (cl) g.restore(); }
      g.globalAlpha = 1;
      return true;
    }
    if (k === "m_moonlet") {   // a little moonlet hovering by the ring road, its gravity well swirling round it
      const L = sp.lift * vScale(g, ww, k), y = sy - L - ww * 0.5 + Math.sin(t * 0.7) * ww * 0.04; if (ww < 2) return true;
      g.lineWidth = Math.max(1, ww * 0.025); g.lineCap = "round";
      for (let j = 0; j < 4; j++) { const a0 = t * 1.2 + j * Math.PI / 2; g.strokeStyle = `rgba(220,180,255,${0.6 - j * 0.1})`; g.beginPath(); g.ellipse(sx, y, ww * (0.75 + j * 0.15), ww * (0.22 + j * 0.05), 0, a0, a0 + 1.4); g.stroke(); }
      spin(g, SP.m_moonlet, sx, y, ww, t * 0.1, 1e9);
      return true;
    }
    if (k === "m_well") {   // the gravity well's swirl on the road: rings turning in, the way it pulls you
      if (ww < 4 || sy > clip) return true;
      const rx = ww * 0.42, ry = rx * 0.2, e = Math.sin(sp.u * Math.PI);
      g.lineWidth = Math.max(1, ww * 0.018); g.lineCap = "round";
      for (let j = 0; j < 3; j++) {
        const q = mod(t * 0.8 * -sp.sd + j / 3, 1), r = 1 - q;
        g.strokeStyle = `rgba(200,150,255,${(0.25 + 0.5 * e) * Math.sin(q * Math.PI)})`;
        g.beginPath(); g.ellipse(sx, sy, rx * r, ry * r, 0, 0, TAU); g.stroke();
      }
      return true;
    }
    if (k === "m_dock") {   // THE DOCKING RING: its lights chasing round
      const a = bigFade(sp, 1, 7); if (a <= 0) return true;
      const h = ww * DK.h / DK.w, top = sy - h, u = ww / DK.w;
      g.globalAlpha = a; draw(SP.m_dock, sx, sy, ww, clip);
      if (ww > 40) { const cl = KIT().clipTo(g, clip); DK.lights.forEach(([lx, ly], n) => { const on = (Math.floor(t * 10) + n) % 5 === 0; glow(g, sx + (lx - DK.w / 2) * u, top + ly * u, 20 * u * (on ? 1.7 : 1), on ? "#bff8ff" : "#8fe0ff", a * (on ? 0.95 : 0.55)); }); if (cl) g.restore(); }
      g.globalAlpha = 1;
      return true;
    }
    if (k === "m_wing") { const L = sp.lift * vScale(g, ww, k), y = sy - L; if (ww < 2 || y - ww > clip) return true; spin(g, SP.m_wing, sx, y, ww, Math.sin(t * 0.15 + sp.ph) * 0.2, 1e9); return true; }
    if (k === "m_crys0" || k === "m_crys1") {   // a crystal cluster, its glow pulsing
      draw(SP[k], sx, sy, ww, clip);
      const h = ww * 360 / 360; if (ww > 6 && sy - h < clip) { const q = 0.5 + 0.5 * Math.sin(t * 1.6 + sp.ph); glow(g, sx, sy - h * 0.5, ww * 0.6, k === "m_crys0" ? "#ffb8dc" : "#b8fff4", 0.12 + q * 0.12); }
      return true;
    }
    if (k === "m_bhang") { cable(g, sp, sx, sy, ww, clip, t, draw, SP); return true; }
    if (k.startsWith("m_town")) { const m = SP[k]; if (m) draw(m, sx, sy, ww, clip); return true; }
    return false;
  }
  // ---------- the starlight bridge's cables (drawn from the sprite pass, far to near) ----------
  let cT = -1, prev = null;
  function cable(g, sp, sx, sy, ww, clip, t, draw, SP) {
    const Wv = g.canvas.width / DPRn, LWX = Wv * 0.011;   // (no gigantic cables right by the camera)
    if (t !== cT) { cT = t; prev = null; }
    const B = TR && TR.BRIDGE; if (!B) return;
    const rw = ww * 1300 / WW[sp.kind], vk = ww / WW[sp.kind], P = prev;
    if (!sp.tower && !sp.anchor && rw < 4 && sp.n % 6 !== 1) return;
    if (sp.tower) { g.globalAlpha = 1; draw(SP.m_btower, sx, sy, ww, clip); }
    const wob = !sp.tower && !sp.anchor ? Math.sin(t * 1.4 + sp.n * 0.25) * 30 : 0;
    const off = B.cx * rw, yT = sy - (sp.h + wob) * vk, yR = sy - B.rail * vk, xl = sx - off, xr = sx + off;
    const clipIt = clip < sy - 1;
    if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, Wv + 40, clip + 20); g.clip(); }
    g.lineCap = "round"; const fadeA = Math.max(0, Math.min(1, (Wv * 2.4 - rw) / (Wv * 1.1)));
    if (fadeA <= 0) { if (clipIt) g.restore(); prev = { xl, xr, yT, yR, rw, tower: !!sp.tower }; return; }
    g.globalAlpha = fadeA;
    if (!sp.tower && !sp.anchor && rw > 2.5) {   // the hangers: thin threads of light
      g.beginPath(); g.moveTo(xl, sy); g.lineTo(xl, yT); g.moveTo(xr, sy); g.lineTo(xr, yT);
      g.strokeStyle = "rgba(255,226,250,.75)"; g.lineWidth = Math.min(Math.max(0.7, rw * 0.02), LWX); g.stroke();
    }
    if (P) {   // the main cables: glowing gold with a soft pink halo
      const lw = Math.min(Wv * 0.0062, Math.max(1.2, (rw + P.rw) / 2 * 0.06));
      g.beginPath(); g.moveTo(P.xl, P.yT); g.lineTo(xl, yT); g.moveTo(P.xr, P.yT); g.lineTo(xr, yT);
      g.strokeStyle = "rgba(255,170,230,.3)"; g.lineWidth = Math.min(lw * 3, LWX); g.stroke();
      g.strokeStyle = O; g.lineWidth = Math.min(lw + Math.max(1, lw * 0.5), LWX); g.stroke();
      g.strokeStyle = GOLDL; g.lineWidth = Math.min(lw, LWX); g.stroke();
      if (!sp.tower && !P.tower) {   // the hand rail: a bar of pink light
        g.beginPath(); g.moveTo(P.xl, P.yR); g.lineTo(xl, yR); g.moveTo(P.xr, P.yR); g.lineTo(xr, yR);
        g.strokeStyle = O; g.lineWidth = Math.min(Math.max(1.2, rw * 0.045), LWX); g.stroke(); g.strokeStyle = PINKL; g.lineWidth = Math.min(Math.max(0.8, rw * 0.028), LWX); g.stroke();
      }
    }
    if (!sp.tower && !sp.anchor && rw > 2) for (const x of [xl, xr]) { g.beginPath(); g.moveTo(x, sy); g.lineTo(x, yR); g.strokeStyle = LILAC; g.lineWidth = Math.min(Math.max(0.8, rw * 0.03), LWX); g.stroke(); }
    if (sp.anchor) for (const x of [xl, xr]) draw(SP.m_banchor, x, sy, rw * 420 / 1300, clip);
    if (!sp.tower && !sp.anchor && sp.n % 8 === 3 && rw > 3) {   // a little star hanging off the cable here and there, twinkling
      const s = Math.max(3, rw * 0.13), q = 0.6 + 0.4 * Math.sin(t * 3 + sp.n);
      for (const x of [xl, xr]) g.drawImage(SP.m_tw, x - s * q / 2, yT + s * 0.3, s * q, s * q);
    }
    g.globalAlpha = 1; if (clipIt) g.restore();
    prev = { xl, xr, yT, yR, rw, tower: !!sp.tower };
  }

  // ---------- the drifting space rocks (js/track-moon.js): a rock floating over the road, its glow on the road ----------
  function obstacle(g, o, ox, oy, sc, clip, DPR, SP) {
    if (o.kind !== "rock" || !o.on) return;
    const rb = 1300 * (TR ? TR.rock.COL : 0.24) * sc; if (rb < 0.8) return;
    const cw = g.canvas.width / DPR, chh = g.canvas.height / DPR, pxw = sc * (chh * 0.58) / (cw / 2);
    const clipIt = clip < oy + rb; if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, cw + 40, clip + 20); g.clip(); }
    const q = 0.5 + 0.5 * Math.sin(now * 4 + o.ph);
    g.fillStyle = `rgba(255,150,200,${0.18 + q * 0.14})`; g.beginPath(); g.ellipse(ox, oy, rb * 1.3, rb * 0.3, 0, 0, TAU); g.fill();
    g.fillStyle = "rgba(40,20,80,.22)"; g.beginPath(); g.ellipse(ox, oy, rb * 0.9, rb * 0.2, 0, 0, TAU); g.fill();
    const y = oy - (260 + Math.sin(now * 1.6 + o.ph) * 40) * pxw - rb * 0.9;
    spin(g, SP["m_rrock" + (o.v || 0)], ox, y, rb * 2.2, now * o.spin + o.ph, 1e9);
    if (clipIt) g.restore();
  }

  // ---------- atmosphere over the view: star dust drifting past, star dust trailing off your wheels ----------
  let fxSeed = 23; const rand = () => { fxSeed = (fxSeed * 16807) % 2147483647; return fxSeed / 2147483647; };
  const motes = [], trail = [];
  let last = 0, trailAcc = 0;
  function fx(g, o) {
    const tnow = performance.now(); let dt = last ? (tnow - last) / 1000 : 0; last = tnow; dt = Math.min(0.05, Math.max(0, dt));
    const W = o.W, H = o.H, f = here();
    if (o.live) {
      while (motes.length < 20) motes.push({ x: rand() * W, y: rand() * H, v: 0.3 + rand() * 0.7, s: H * (0.004 + rand() * 0.008), ph: rand() * 6 });
      for (const p of motes) {   // star dust streaming past, out from the middle of the view (faster with speed)
        const dx = p.x - W / 2, dy = p.y - H * 0.42, d = Math.hypot(dx, dy) || 1, sp = (40 + o.speed * 260) * p.v;
        p.x += (dx / d * sp - o.curve * o.speed * 100) * dt; p.y += dy / d * sp * dt; p.ph += dt * 3;
        if (p.x < -20 || p.x > W + 20 || p.y < -20 || p.y > H + 20) { p.x = W / 2 + (rand() - 0.5) * W * 0.5; p.y = H * 0.42 + (rand() - 0.5) * H * 0.3; }
      }
      if (o.speed > 0.4) {   // star dust off your back wheels
        trailAcc += dt * 26 * o.speed;
        while (trailAcc > 1 && trail.length < 40) { trailAcc -= 1; const sd = rand() < 0.5 ? -1 : 1; trail.push({ x: W / 2 + sd * W * (0.06 + rand() * 0.03), y: H * (0.95 + rand() * 0.03), vx: sd * (20 + rand() * 50) + o.curve * o.speed * 60, vy: 30 + rand() * 60, t: 0, life: 0.5 + rand() * 0.4, s: H * (0.012 + rand() * 0.012), c: (rand() * 3) | 0 }); }
      } else trailAcc = 0;
      for (let i = trail.length - 1; i >= 0; i--) { const p = trail[i]; p.t += dt; if (p.t >= p.life) { trail.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; }
    }
    if (!SPR || !SPR.m_tw) return;
    const a = 0.35 + 0.5 * f.space;
    for (const p of motes) { const s = p.s * (0.7 + 0.3 * Math.sin(p.ph)); g.globalAlpha = a; g.drawImage(SPR.m_dot, p.x - s, p.y - s, s * 2, s * 2); }
    for (const p of trail) { const q = p.t / p.life, s = p.s * (1 - q * 0.6); g.globalAlpha = (1 - q) * 0.9; g.drawImage(SPR.m_tws[p.c], p.x - s, p.y - s, s * 2, s * 2); }
    g.globalAlpha = 1;
  }

  // ---------- THE BUBBLE SPACE HELMET (every racer, this track only) ----------
  // game.js calls MOON.kartExtra(canvas, back, friend, view) as it bakes each kart's three views (straight from behind,
  // turned left, turned right), after the driver is drawn: a round glass dome over the driver's head (sized to fit their
  // ears, mane, crown or teapot lid: it grows to fit), a soft shine, and a slim ring collar sat on the kart. The glass is
  // clear, so the friend shows straight through it. Sizes are in the kart picture's own units (260 x 300, art.js).
  const HB = {};
  const COLLAR = 194;   // the collar sits here, on the kart's back (art.js: the kart's body starts at about y 190)
  // the dome that fits a friend's head: the head's outline row by row (ears, mane, crown, teapot lid and all; not tails
  // or trunks, which stay out beside the glass), then the smallest half-ellipse on the collar that holds all of it with
  // a little room, growing taller if it would get too wide for the kart (cached per friend)
  function fit(back, id) {
    if (HB[id]) return HB[id];
    let out = { cx: 130, rx: 84, ry: 120 };
    try {
      const k = back.width / A.KW, w = back.width, h = Math.round(176 * k), d = back.getContext("2d").getImageData(0, 0, w, h).data, rows = [];
      for (let y = 0; y < h; y += 2) {
        let mn = -1, mx = -1;
        for (let x = Math.round(26 * k); x < Math.round(234 * k); x += 2) if (d[(y * w + x) * 4 + 3] > 110) { if (mn < 0) mn = x; mx = x; }
        if (mn >= 0) rows.push([y / k, mn / k, mx / k]);
      }
      if (rows.length) {
        const top = Math.min(...rows.map((r) => r[0])), l = Math.min(...rows.map((r) => r[1])), r = Math.max(...rows.map((r) => r[2])), cx = (l + r) / 2;
        let ry = Math.max(96, COLLAR - top + 9), rx = 0;
        for (let n = 0; n < 12; n++) {
          rx = 70;
          for (const [y, a, b] of rows) { const q = (COLLAR - y) / ry; if (q >= 1) { rx = 999; break; } rx = Math.max(rx, (Math.max(cx - a, b - cx) + 6) / Math.sqrt(1 - q * q)); }
          if (rx <= 122 || ry >= COLLAR - 6) break;
          ry = Math.min(COLLAR - 6, ry + 8);
        }
        out = { cx, rx: Math.min(rx, 126), ry };
      }
    } catch (e) { /* a picture we can't read: the standard size */ }
    return (HB[id] = out);
  }
  function kartExtra(c, back, f, view) {
    const res = c.width / A.KW, g = c.getContext("2d"), s = view || 0;
    const F0 = back ? fit(back, f.id) : { cx: 130, rx: 84, ry: 120 }, cx = F0.cx - s * 11, rx = F0.rx, ry = F0.ry;
    // where something of the kart pokes out through the glass (Baba's smokestack, Camel's parcel, a tail): find it now,
    // before the glass is drawn, so a little gold seal ring can go round it there (it reads as a port made for it)
    const ports = [];
    try {
      const d = g.getImageData(0, 0, c.width, c.height).data, a = (x, y) => { const X = Math.round(x * res), Y = Math.round(y * res); return X < 0 || Y < 0 || X >= c.width || Y >= c.height ? 0 : d[(Y * c.width + X) * 4 + 3]; };
      let run = null;
      for (let q = 0; q <= 90; q++) {
        const th = Math.PI + 0.1 + q / 90 * (Math.PI - 0.2), co = Math.cos(th), si = Math.sin(th);
        const hit = a(cx + (rx + 6) * co, COLLAR + (ry + 6) * si) > 150 && a(cx + (rx - 6) * co, COLLAR + (ry - 6) * si) > 150 && a(cx + rx * co, COLLAR + ry * si) > 150;
        if (hit) { if (!run) run = [th, th]; else run[1] = th; } else if (run) { ports.push(run); run = null; }
      }
      if (run) ports.push(run);
      for (let n = ports.length - 1; n > 0; n--) if (ports[n][0] - ports[n - 1][1] < 0.14) { ports[n - 1][1] = ports[n][1]; ports.splice(n, 1); }   // one ring for one thing
      for (let n = ports.length - 1; n >= 0; n--) { const [t0, t1] = ports[n]; if (t1 - t0 > 0.5 || t1 - t0 < 0.06 || t1 < Math.PI + 0.3 || t0 > TAU - 0.3) ports.splice(n, 1); }   // only a thing poking up through it, not a long brush along the side
    } catch (e) { /* a picture we can't read: no ports */ }
    g.save(); g.setTransform(res, 0, 0, res, 0, 0); g.lineJoin = "round"; g.lineCap = "round";
    const domeP =() => { g.beginPath(); g.ellipse(cx, COLLAR, rx, ry, 0, Math.PI, TAU); g.closePath(); };
    // the glass: a faint blue tint, a pale rim inside, the outline
    domeP(); g.fillStyle = "rgba(200,236,255,.2)"; g.fill();
    g.save(); domeP(); g.clip();
    g.beginPath(); g.ellipse(cx, COLLAR, rx, ry, 0, Math.PI, TAU); g.strokeStyle = "rgba(255,255,255,.45)"; g.lineWidth = 9; g.stroke();
    ell(g, cx + rx * 0.42, COLLAR - ry * 0.32, rx * 0.5, ry * 0.6); g.fillStyle = "rgba(150,190,255,.12)"; g.fill();   // the far side a touch bluer
    g.restore();
    domeP(); g.strokeStyle = "rgba(122,78,50,.9)"; g.lineWidth = 4; g.stroke();
    // the shine: a soft curved streak up on the left and a little bright dot, and a thin glint on the right
    g.beginPath(); g.ellipse(cx, COLLAR, rx * 0.8, ry * 0.84, 0, Math.PI + 0.32, Math.PI + 1.02); g.strokeStyle = "rgba(255,255,255,.88)"; g.lineWidth = 9; g.stroke();
    const da = Math.PI + 1.24; circ(g, cx + Math.cos(da) * rx * 0.8, COLLAR + Math.sin(da) * ry * 0.84, 4.6); g.fillStyle = "rgba(255,255,255,.95)"; g.fill();
    g.beginPath(); g.ellipse(cx, COLLAR, rx * 0.84, ry * 0.86, 0, TAU - 0.95, TAU - 0.3); g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 4.5; g.stroke();
    // the seal rings round whatever pokes out through the glass: a gold ring with little studs
    for (const [t0, t1] of ports) {
      const pad = 0.07, a0 = t0 - pad, a1 = t1 + pad;
      g.beginPath(); g.ellipse(cx, COLLAR, rx, ry, 0, a0, a1); g.strokeStyle = O; g.lineWidth = 13; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 7.5; g.stroke();
      g.beginPath(); g.ellipse(cx, COLLAR, rx + 1.5, ry + 1.5, 0, a0 + 0.02, a1 - 0.02); g.strokeStyle = GOLDL; g.lineWidth = 2; g.stroke();
      for (const th of [a0 + 0.02, a1 - 0.02]) { circ(g, cx + rx * Math.cos(th), COLLAR + ry * Math.sin(th), 3.4); g.fillStyle = GOLDD; g.fill(); g.strokeStyle = O; g.lineWidth = 1.5; g.stroke(); }
    }
    // the ring collar: a slim silver ring with gold studs, clamped to the kart
    rr(g, cx - rx - 7, COLLAR - 8, rx * 2 + 14, 16, 8); g.fillStyle = "#e4e0f2"; g.fill(); g.strokeStyle = O; g.lineWidth = 3.6; g.stroke();
    g.beginPath(); g.moveTo(cx - rx + 2, COLLAR - 3); g.lineTo(cx + rx - 2, COLLAR - 3); g.strokeStyle = "rgba(255,255,255,.8)"; g.lineWidth = 2.6; g.stroke();
    for (let k = 0; k < 5; k++) { circ(g, cx - rx * 0.8 + k * rx * 0.4, COLLAR + 2, 2.6); g.fillStyle = GOLD; g.fill(); }
    g.restore();
  }

  // ---------- the menu card's little picture: the ribbon road among the stars, the ringed planet, a star lantern ----------
  function card(w, h, SP) {
    return A.bake(w, h, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#1c1550"); gr.addColorStop(0.6, "#4a3290"); gr.addColorStop(1, "#2a1f68"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      seed = 2; for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(255,250,240,${0.4 + rnd() * 0.6})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 0.4 + rnd() * 0.9, 0, TAU); g.fill(); }
      drawPlanet(g, w * 0.22, h * 0.32, h * 0.2);
      drawEarth(g, w * 0.82, h * 0.2, h * 0.09);
      g.fillStyle = "rgba(255,190,240,.25)"; g.beginPath(); g.moveTo(w * 0.42, h * 0.55); g.lineTo(w * 0.58, h * 0.55); g.lineTo(w, h); g.lineTo(0, h); g.fill();
      g.fillStyle = "#ff9fd8"; g.beginPath(); g.moveTo(w * 0.455, h * 0.55); g.lineTo(w * 0.545, h * 0.55); g.lineTo(w * 0.9, h); g.lineTo(w * 0.1, h); g.fill();
      g.fillStyle = "#f6eeff"; g.beginPath(); g.moveTo(w * 0.465, h * 0.55); g.lineTo(w * 0.535, h * 0.55); g.lineTo(w * 0.85, h); g.lineTo(w * 0.15, h); g.fill();
      g.fillStyle = GOLD; for (let k = 0; k < 4; k++) { const y0 = h * (0.58 + k * 0.1), y1 = y0 + h * 0.05, q0 = (y0 - h * 0.55) / (h * 0.45), q1 = (y1 - h * 0.55) / (h * 0.45); g.beginPath(); g.moveTo(w / 2 - w * 0.004 * (1 + q0 * 4), y0); g.lineTo(w / 2 + w * 0.004 * (1 + q0 * 4), y0); g.lineTo(w / 2 + w * 0.004 * (1 + q1 * 4), y1); g.lineTo(w / 2 - w * 0.004 * (1 + q1 * 4), y1); g.fill(); }
      for (const [x, y, s, v] of [[0.08, 0.6, 0.12, 0], [0.88, 0.58, 0.1, 1], [0.72, 0.5, 0.06, 2]]) { const m = SP["m_lant" + v]; if (m) { const lw = w * s; g.drawImage(m[0], w * x - lw / 2, h * y - lw * 0.65, lw, lw * 340 / 260); } }
    }, 2);
  }

  function setTrack(T) {
    TR = T; F = factors(T); motes.length = 0; trail.length = 0; shoot = [];
    padAt = new Map(); rampAt = new Map();
    for (const j of (T && T.jumps) || []) for (let k = 0; k < 6; k++) rampAt.set((j.seg - 6 + k + T.N) % T.N, k);
    for (const p of (T && T.pads) || []) for (let k = 0; k < p.len; k++) { const i = (p.seg + k) % T.N; (padAt.get(i) || padAt.set(i, []).get(i)).push({ p, k }); }
  }
  // the borrowed pictures: the arcade town's observatories (as the moon base's halls) and Beetle Match's golden beetles
  const TOWN = [["observatory", "dome"], ["observatory", "planetarium"], ["observatory", "moon"], ["observatory", "startower"], ["observatory", "rocket"]];
  let borrowed = null;
  function borrow() {
    if (borrowed) return borrowed;
    borrowed = { town: [], ready: false };
    fetch("../arcade/js/town-art.js").then((r) => (r.ok ? r.text() : "")).then(async (src) => {
      if (!src) return;
      const win = {}; new Function("window", src)(win);
      const TA = win.TOWN_ART; if (!TA || !TA.icon) return;
      for (let v = 0; v < TOWN.length; v++) {
        let svg = ""; try { svg = TA.icon(TOWN[v][0], TOWN[v][1], 300); } catch (e) { svg = ""; }
        const vb = /viewBox="([-\d.\s]+)"/.exec(svg); if (!vb) continue;
        const [, , bw, bh] = vb[1].trim().split(/\s+/).map(Number), w = 300, h = Math.round(300 * bh / bw);
        svg = svg.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ').replace(/ style="[^"]*"/, "").replace(/width="[^"]*" height="[^"]*"/, `width="${w}" height="${h}"`);
        const im = await A.svgImage(svg, w * 2, h * 2); if (!im) continue;
        const c0 = A.toCanvas(im, w, h), m = Math.round(c0.width * 0.07), cnv = document.createElement("canvas");   // a little room round it (the telescopes reach right up to the picture's edge)
        cnv.width = c0.width + m * 2; cnv.height = c0.height + m; cnv.getContext("2d").drawImage(c0, m, m);
        if (window.SCENE && SCENE.vividAll && !/[?&]soft\b/.test(location.search)) SCENE.vividAll({ cnv });
        borrowed.town[v] = A.mips(cnv);
        if (SPR && WW && WW.m_town0) SPR["m_town" + v] = borrowed.town[v];
      }
    }).catch(() => {});
    for (const [n, name] of ["golden", "rainbow-scarab"].entries()) {
      fetch(`../beetle-match/img/beetles/${name}.svg`).then((r) => (r.ok ? r.text() : "")).then((svg) => {
        if (!/<svg/.test(svg)) return;
        if (!/xmlns=/.test(svg)) svg = svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
        return A.svgImage(svg, 400, 400).then((im) => { if (im) BEETLES.imgs[n] = A.toCanvas(im, 200, 200); });
      }).catch(() => {});
    }
    return borrowed;
  }
  function bakeAll(SP, WORLD_W) {
    const M = A.mips, K = KIT();
    for (let v = 0; v < 3; v++) {
      SP["m_dome" + v] = M(dome(v)); SP["m_crater" + v] = M(crater(v)); SP["m_boulder" + v] = M(boulder(v)); SP["m_rockl" + v] = M(rockl(v));
      SP["m_flag" + v] = M(flag(v)); SP["m_rrock" + v] = M(spaceRock(v)); SP["m_aster" + v] = M(asterRock(v));
    }
    for (let v = 0; v < 4; v++) SP["m_lant" + v] = M(lantern(v));
    for (let v = 0; v < 3; v++) SP["m_cratS" + v] = SP["m_crater" + v];   // the same craters, small, close by the road
    for (let v = 0; v < 2; v++) { SP["m_ice" + v] = M(iceChunk(v)); SP["m_crys" + v] = M(crystal(v)); }
    SP.m_hab = M(hab()); SP.m_solar = M(solar()); SP.m_dishb = M(dishBase()); SP.m_dishh = M(dishHead()); SP.m_dish = SP.m_dishb; SP.m_mast = M(mast());
    SP.m_lamp = M(lamp()); SP.m_rover = M(rover()); SP.m_crates = M(crates()); SP.m_pad = M(pad());
    SP.m_rtower = M(rocketTower()); SP.m_rocketb = M(rocket()); SP.m_rocket = SP.m_rtower; SP.m_plinth = M(plinth()); SP.m_beetle = SP.m_plinth;
    SP.m_gate = M(gate()); SP.m_clk = M(K.clockFace(110)); SP.m_pylon = M(pylon());
    SP.m_sat = M(satellite()); SP.m_neb = M(nebula()); SP.m_neb1 = M(nebula(true)); SP.m_moonlet = M(moonlet()); SP.m_post = M(railPost()); SP.m_wing = M(wingModule());
    SP.m_dock = M(dockRing()); SP.m_btower = M(bridgeTower()); SP.m_banchor = M(bridgeAnchor()); SP.m_bhang = SP.m_btower;
    SP.m_sign0 = M(signBoard("Moon Base", "Tranquility", 460, 330, NAVY));
    SP.m_sign1 = M(signBoard("Up to the stars!", "hold on tight", 380, 300, "#5a3a9a"));
    SP.m_sign2 = M(signBoard("Ring Road", "round the planet", 360, 300, "#8a4a7a"));
    SP.m_sign3 = M(signBoard("Spiral Station", "round and up", 380, 300, NAVY));
    SP.m_sign4 = M(signBoard("Starlight Bridge", "mind the gap", 380, 300, "#5a3a9a"));
    SP.m_sign5 = M(signBoard("Home to the Moon", "look up!", 380, 300, NAVY));
    SP.m_tw = A.bake(40, 40, (g) => { twinkle(g, 20, 20, 17); fs(g, "#fffbe6", 3); });
    SP.m_tws = [GOLDL, PINKL, TEALL].map((c) => A.bake(40, 40, (g) => { twinkle(g, 20, 20, 17); g.fillStyle = c; g.fill(); twinkle(g, 18.5, 18.5, 7); g.fillStyle = CREAM; g.fill(); }, 2));   // (prop audit) crisp flat stars, a flat cream centre
    SP.m_dot = A.bake(24, 24, (g) => { circ(g, 12, 12, 9); g.fillStyle = "#fff3c4"; g.fill(); circ(g, 10.5, 10.5, 4.5); g.fillStyle = CREAM; g.fill(); }, 2);
    SP.m_smoke = A.bake(60, 60, (c) => { const L = [[30, 34, 15], [17, 35, 10], [43, 35, 10], [22, 24, 10], [37, 23, 11]], all = () => { c.beginPath(); for (const [x, y, r] of L) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } }; all(); c.strokeStyle = O; c.lineWidth = 6; c.stroke(); all(); c.fillStyle = "#f1ebf7"; c.fill(); for (const [x, y, r] of L) { circ(c, x - r * 0.15, y - r * 0.18, r * 0.72); c.fillStyle = CREAM; c.fill(); } });   // (prop audit) a solid lobed puff, no fading rim
    const B = borrow(); for (let v = 0; v < TOWN.length; v++) if (B.town[v]) SP["m_town" + v] = B.town[v];
    Object.assign(WORLD_W, { m_pw: 1300, m_dome0: 2700, m_dome1: 2000, m_dome2: 3300, m_hab: 3200, m_solar: 2500, m_dish: 1500, m_mast: 760, m_lamp: 360,
      m_flag0: 560, m_flag1: 560, m_flag2: 560, m_cratS0: 800, m_cratS1: 640, m_cratS2: 1000, m_crater0: 2400, m_crater1: 2000, m_crater2: 2600, m_boulder0: 1500, m_boulder1: 1300, m_boulder2: 1700,
      m_rockl0: 520, m_rockl1: 520, m_rockl2: 520, m_rover: 1100, m_crates: 1000, m_pad: 2400, m_rocket: 2600, m_beetle: 700, m_gate: 7400,
      m_town0: 2600, m_town1: 2600, m_town2: 2600, m_town3: 2600, m_town4: 2600, m_pylon: 520, m_lant0: 640, m_lant1: 640, m_lant2: 640, m_lant3: 640,
      m_sat: 900, m_rrock0: 900, m_rrock1: 760, m_rrock2: 1000, m_ice0: 560, m_ice1: 620, m_neb: 9200, m_moonlet: 1500, m_well: 1300,
      m_post: 300, m_wing: 3200, m_dock: 8000, m_bhang: 4940,
      m_aster0: 1600, m_aster1: 1400, m_aster2: 1800, m_crys0: 820, m_crys1: 820,
      m_sign0: 1100, m_sign1: 900, m_sign2: 860, m_sign3: 900, m_sign4: 900, m_sign5: 900 });
    WW = WORLD_W; SPR = SP;
  }

  return { bake: bakeAll, setTrack, sky: drawSky, haze: drawHaze, segment, special, obstacle, fx, card, kartExtra, helmet: true };
})();
