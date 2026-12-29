// Toot Toot Rally: the beauty layer for the Fairground (the town's fair, js/track-fair.js).
// A bright sky over soft far hills with far tents and a far big wheel turning; by the road striped tents with flapping
// pennants, the big wheel, the carousel, the helter-skelter, the bandstand, sweet stalls (candy floss, toffee apples),
// carnival games (the duck gallery, ring toss, the coconut shy, the high striker, a prize stall), a fortune teller in a
// glass cabinet, the Bonk-a-Clown booth and a clown on stilts (the clowns are the real Bonk-a-Clown drawings, from
// ../bonk-a-clown/img/art.json; simple stand-ins until they load), fairy lights and balloon sellers.
// The showpieces are big: THE GIANT WHEEL standing right over the road (you drive under it between its legs while the
// gondolas swing round overhead; its hub is a clock telling the real time, a chase of gold bulbs round its rim), the carousel, two great big tops (flags flying, bulbs chasing round their scallops), the helter-skelter
// (someone sliding down the spiral on a mat) and two swing rides with their chairs flying round on their chains.
// Moving all the time: the wheel and carousel turn, pennants flap, the fairy lights twinkle, ducks glide, clowns slide
// and get bonked, the striker's puck rings the bell, the crystal ball glows, notes float up off the bandstand, balloons
// float up into the sky and confetti puffs pop overhead.
// Art round 2 (Jaime: "not just tiny tents spread out"): a full midground: rows of game booths side by side under a
// bunting canopy with lamp posts and balloon bunches, tall fair lamps, balloon carts, bigger tents in the back rows.
// The gimmick: conveyor belts across the road (moving slats and arrows that light up the way they push) and the
// carousel turntable (it spins under you). Same house look: flat fills, the brown outline. Baked once; per frame it is
// drawImage calls and road polygons, like js/scenery-harbour.js.
window.FAIRGROUND = (() => {
  "use strict";
  const A = window.ART, O = A.O, bake = A.bake, rr = A.rr, fs = A.fs, circ = A.circ, ell = A.ell;
  // (art round 3, clip audit) bake with a margin, pt on top and pl each side, so a puff, cherry or glow that bulges past
  // the old edge isn't cut flat; the art keeps its size and place (WORLD_W grows with pl, see bakeAll)
  const PADS = {};
  function padBake(key, pl, pt, w, h, fn, res) { if (key) PADS[key] = [pl, w]; return bake(w + 2 * pl, h + pt, (g) => { g.translate(pl, pt); fn(g, w, h); }, res); }
  const CRM = "#fffaf3", BEAN = "#ff8fa8", GOLDD = "#d9962a", GOLDL = "#ffe08a";   // (prop audit) house cream, toe beans, gold shade and light
  const SOFT = "#9a6e50", CREAM = "#fffdf8", WALL = "#fff1dc", CORAL = "#f08a7a", TEAL = "#5fc3bb", YEL = "#ffd45e", GOLD = "#ffc145",
    WOOD = "#c99560", WOODL = "#f9dfb0", PINK = "#ffb8c8", BLUE = "#8fc6f0", MINT = "#bfe7d4", PLUM = "#8d6fb0", APPLE = "#e9574b", TOFFEE = "#c7843f";
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (v, m) => ((v % m) + m) % m;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  let seed = 9; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const shadow = (g, x, y, rx, ry) => { ell(g, x, y, rx, ry); g.fillStyle = "rgba(90,60,40,.13)"; g.fill(); };
  const tw = (g, x, y, r) => { const k = r * 0.38; g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x + k * 0.5, y - k * 0.5, x + r, y); g.quadraticCurveTo(x + k * 0.5, y + k * 0.5, x, y + r); g.quadraticCurveTo(x - k * 0.5, y + k * 0.5, x - r, y); g.quadraticCurveTo(x - k * 0.5, y - k * 0.5, x, y - r); g.closePath(); };
  // a scalloped valance: a band with round scallops hanging under it, colours taking turns
  function valance(g, x, y, w, h, n, cols, lw) {
    rr(g, x, y, w, h, 6); fs(g, cols[0], lw || 6);
    const r = w / n / 2;
    for (let i = 0; i < n; i++) { g.beginPath(); g.arc(x + r + i * r * 2, y + h, r, Math.PI, 0, true); g.closePath(); fs(g, cols[(i % (cols.length - 1)) + 1], (lw || 6) * 0.7); }
  }
  const sign = (g, txt, x, y, px, col) => {
    g.font = `600 ${px}px Fredoka, Nunito, system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
    g.lineWidth = px * 0.26; g.strokeStyle = O; g.strokeText(txt, x, y); g.fillStyle = col || CREAM; g.fillText(txt, x, y);
  };

  // ---------- the clowns from Bonk-a-Clown ----------
  const CLOWNS = ["bear", "bunny", "cat", "panda", "fox", "koala", "penguin"];
  const LOOKS = [[CORAL, CREAM, BLUE], [BLUE, YEL, CORAL], [TEAL, CREAM, YEL], [YEL, BLUE, TEAL], ["#f79a4b", TEAL, BLUE], [TEAL, YEL, CORAL], [BLUE, CREAM, CORAL]];
  const PIC = {};   // "bear-stand" -> a canvas 240 x 312 (two times the 120 x 156 drawing, feet at 2 x (60, 150))
  function standIn(look, fr) {   // a simple animal clown until the real drawings load
    const [suit, ruff, hat] = LOOKS[look % LOOKS.length];
    return bake(120, 156, (g) => {
      if (fr === "tipped") { g.translate(60, 150); g.rotate(-1.2); g.translate(-60, -150); }
      rr(g, 34, 92, 52, 58, 18); fs(g, suit, 3);
      ell(g, 60, 92, 32, 9); fs(g, ruff, 3);
      circ(g, 40, 50, 11); fs(g, WOODL, 3); circ(g, 80, 50, 11); fs(g, WOODL, 3);
      circ(g, 60, 66, 25); fs(g, WOODL, 3);
      g.beginPath(); g.moveTo(44, 46); g.lineTo(60, 14); g.lineTo(76, 46); g.closePath(); fs(g, hat, 3);
      circ(g, 60, 13, 5); fs(g, CREAM, 2.5);
      circ(g, 51, 63, 2.6); circ(g, 69, 63, 2.6); g.fillStyle = O; g.fill();
      circ(g, 60, 72, 5); fs(g, "#e0574b", 2.5);
      g.beginPath(); g.arc(60, 76, 8, 0.3, Math.PI - 0.3); g.strokeStyle = O; g.lineWidth = 2.5; g.stroke();
    });
  }
  const clownPic = (n, fr) => PIC[CLOWNS[n % 7] + "-" + fr] || PIC[CLOWNS[n % 7] + "-stand"] || (PIC["si" + n + fr] = PIC["si" + n + fr] || standIn(n, fr));
  let clownsIn = false, onClowns = null;
  function loadClowns() {
    if (!window.fetch) return;
    fetch("../bonk-a-clown/img/art.json").then((r) => (r.ok ? r.json() : null)).then((pack) => {
      if (!pack || !pack.pieces) return;
      const want = []; CLOWNS.forEach((n) => ["stand", "hit", "tipped", "cheer"].forEach((f) => want.push(n + "-" + f)));
      return Promise.all(want.map((id) => new Promise((done) => {
        const p = pack.pieces[id]; if (!p || !p.svg) return done();
        const im = new Image();
        const svg = p.svg.replace(/<svg([^>]*?)\swidth="[\d.]+"\sheight="[\d.]+"/, "<svg$1").replace("<svg", `<svg width="${p.w * 2}" height="${p.h * 2}"`);
        im.onload = () => { try { const c = A.mk(p.w * 2, p.h * 2); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); PIC[id] = c; } catch (e) { /* keep the stand-in */ } done(); };
        im.onerror = () => done();
        im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
      })));
    }).then(() => { if (Object.keys(PIC).some((k) => !k.startsWith("si"))) { clownsIn = true; if (onClowns) onClowns(); } }).catch(() => {});
  }
  loadClowns();
  // a clown standing at (x, y) (feet), h tall
  function clownAt(g, n, fr, x, y, h, rot) {
    const c = clownPic(n, fr), s = h / 156;
    if (rot) { g.save(); g.translate(x, y); g.rotate(rot); g.drawImage(c, -60 * s, -150 * s, 120 * s, 156 * s); g.restore(); }
    else g.drawImage(c, x - 60 * s, y - 150 * s, 120 * s, 156 * s);
  }

  // ---------- roadside art ----------
  function tent(v) {   // a striped tent (stripes are fine for tents), a scalloped trim, an open door
    const [c1, c2] = [[CORAL, CREAM], [TEAL, CREAM], [YEL, CORAL]][v];
    return bake(260, 290, (g) => {
      shadow(g, 130, 282, 118, 8);
      const wall = () => { g.beginPath(); g.moveTo(44, 140); g.lineTo(216, 140); g.lineTo(230, 280); g.lineTo(30, 280); g.closePath(); };
      wall(); g.fillStyle = c2; g.fill();
      g.save(); wall(); g.clip(); g.fillStyle = c1;
      for (let k = 0; k < 8; k += 2) { const a = k / 8, b = (k + 1) / 8; g.beginPath(); g.moveTo(44 + 172 * a, 140); g.lineTo(44 + 172 * b, 140); g.lineTo(30 + 200 * b, 280); g.lineTo(30 + 200 * a, 280); g.closePath(); g.fill(); }
      g.restore(); wall(); fs(g, null, 7);
      // (prop audit) each tent has its own trim colour, door flaps tied back with a rope, and a little sign over the door
      // (0 popcorn, 1 a star, 2 a balloon); the pennant on the knob is drawn live
      const trim = [TEAL, YEL, TEAL][v];
      const door = () => { g.beginPath(); g.moveTo(102, 280); g.lineTo(102, 226); g.quadraticCurveTo(130, 194, 158, 226); g.lineTo(158, 280); g.closePath(); };
      door(); g.fillStyle = "#c98a52"; g.fill(); g.save(); door(); g.clip(); g.fillStyle = "#b07644"; g.fillRect(100, 262, 60, 20); g.restore(); door(); fs(g, null, 5);
      for (const sd of [-1, 1]) {
        const ex = 130 + sd * 28;
        g.beginPath(); g.moveTo(ex, 226); g.quadraticCurveTo(130 + sd * 6, 214, 130, 206); g.quadraticCurveTo(130 + sd * 8, 236, 130 + sd * 18, 250); g.quadraticCurveTo(130 + sd * 14, 266, ex, 280); g.closePath(); fs(g, c1, 4);
        g.beginPath(); g.moveTo(130 + sd * 18, 250); g.quadraticCurveTo(130 + sd * 24, 252, ex, 248); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 3; g.stroke();
        circ(g, ex, 248, 4); fs(g, GOLD, 2.2);
      }
      // the sign
      rr(g, 108, 168, 44, 32, 8); fs(g, CRM, 4.5);
      if (v === 0) {   // a popcorn tub
        for (const [x, y, r] of [[122, 180, 6], [130, 177, 6.5], [138, 180, 6]]) { circ(g, x, y, r); fs(g, "#fff3c4", 2.2); }
        g.beginPath(); g.moveTo(118, 182); g.lineTo(142, 182); g.lineTo(139, 197); g.lineTo(121, 197); g.closePath(); fs(g, CORAL, 2.6);
        g.fillStyle = CRM; g.fillRect(128, 183, 4, 13);
      } else if (v === 1) { A.star(g, 130, 185, 12, 5.4); fs(g, YEL, 2.6); }
      else {
        g.beginPath(); g.moveTo(130, 192); g.quadraticCurveTo(126, 194, 129, 198); g.strokeStyle = O; g.lineWidth = 2; g.stroke();
        ell(g, 130, 182, 8, 10); fs(g, CORAL, 2.6); ell(g, 127, 178, 2, 3.4, 0.4); g.fillStyle = "#f8b8ac"; g.fill();
      }
      const roof = () => { g.beginPath(); g.moveTo(20, 152); g.quadraticCurveTo(84, 118, 130, 32); g.quadraticCurveTo(176, 118, 240, 152); g.closePath(); };
      roof(); g.fillStyle = c2; g.fill(); g.save(); roof(); g.clip(); g.fillStyle = c1;
      for (let k = 0; k < 10; k += 2) { g.beginPath(); g.moveTo(130, 30); g.lineTo(18 + 224 * k / 10, 156); g.lineTo(18 + 224 * (k + 1) / 10, 156); g.closePath(); g.fill(); }
      g.restore(); roof(); fs(g, null, 7);
      rr(g, 18, 140, 224, 14, 6); fs(g, trim, 4.5);
      for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(34 + i * 27, 153, 13.5, Math.PI, 0, true); g.closePath(); fs(g, i % 2 ? trim : CRM, 4.5); }
      g.beginPath(); g.moveTo(122, 168); g.lineTo(118, 160); g.moveTo(138, 168); g.lineTo(142, 160); g.strokeStyle = O; g.lineWidth = 3; g.stroke();
      circ(g, 130, 30, 9); fs(g, YEL, 4.5);
    });
  }
  function pennant(col, f) {   // a little flag on a stub of pole; three frames so it flaps
    // (prop audit) a lighter upper band, a darker fold by the pole, a cream dot, a gold ball finial on the pole
    return bake(80, 64, (g) => {
      g.beginPath(); g.moveTo(8, 62); g.lineTo(8, 12); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      const w1 = [-6, 4, 10][f], w2 = [8, -6, 2][f];
      const flag = () => { g.beginPath(); g.moveTo(10, 10); g.quadraticCurveTo(36, 10 + w1, 74, 23 + w2 * 0.6); g.quadraticCurveTo(38, 29 + w2, 10, 39); g.closePath(); };
      flag(); g.fillStyle = col; g.fill();
      g.save(); flag(); g.clip();
      g.beginPath(); g.moveTo(0, 0); g.lineTo(80, 0); g.lineTo(80, 19 + w2 * 0.4); g.quadraticCurveTo(36, 16 + w1 * 0.6, 0, 19); g.closePath(); g.fillStyle = A.shade(col, 0.42); g.fill();
      g.fillStyle = A.shade(col, -0.16); g.fillRect(0, 0, 18, 64);
      g.restore();
      circ(g, 34, 22 + (w1 + w2) * 0.2, 4); g.fillStyle = CRM; g.fill();
      flag(); fs(g, null, 4);
      circ(g, 8, 8, 4.6); fs(g, GOLD, 2.6);
    });
  }
  function bigtop() {   // the circus big top, far back
    return bake(560, 430, (g) => {
      shadow(g, 280, 420, 260, 10);
      const wall = () => { g.beginPath(); g.moveTo(52, 230); g.lineTo(508, 230); g.lineTo(530, 416); g.lineTo(30, 416); g.closePath(); };
      wall(); g.fillStyle = CREAM; g.fill(); g.save(); wall(); g.clip(); g.fillStyle = CORAL;
      for (let k = 0; k < 14; k += 2) { const a = k / 14, b = (k + 1) / 14; g.beginPath(); g.moveTo(52 + 456 * a, 230); g.lineTo(52 + 456 * b, 230); g.lineTo(30 + 500 * b, 416); g.lineTo(30 + 500 * a, 416); g.closePath(); g.fill(); }
      g.restore(); wall(); fs(g, null, 8);
      g.beginPath(); g.moveTo(230, 416); g.lineTo(230, 320); g.quadraticCurveTo(280, 270, 330, 320); g.lineTo(330, 416); g.closePath(); fs(g, "#ffe3b0", 6);
      const roof = () => { g.beginPath(); g.moveTo(24, 240); g.quadraticCurveTo(170, 200, 280, 48); g.quadraticCurveTo(390, 200, 536, 240); g.closePath(); };
      roof(); g.fillStyle = CREAM; g.fill(); g.save(); roof(); g.clip(); g.fillStyle = CORAL;
      for (let k = 0; k < 16; k += 2) { g.beginPath(); g.moveTo(280, 46); g.lineTo(20 + 520 * k / 16, 250); g.lineTo(20 + 520 * (k + 1) / 16, 250); g.closePath(); g.fill(); }
      g.restore(); roof(); fs(g, null, 8);
      for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(44 + i * 43, 236, 21.5, Math.PI, 0, true); g.closePath(); fs(g, i % 2 ? YEL : TEAL, 5); }
      circ(g, 280, 46, 12); fs(g, YEL, 5);
      A.star(g, 280, 160, 28, 12); fs(g, YEL, 5);
    });
  }
  // the carousel: the body (platform, column, canopy); the horses and the canopy bulbs go round per frame
  function carouselBody() {
    return bake(520, 560, (g) => {
      shadow(g, 260, 548, 250, 10);
      ell(g, 260, 508, 244, 36); fs(g, CORAL, 7);
      rr(g, 20, 470, 480, 38, 10); fs(g, CORAL, 7);
      for (let i = 0; i < 8; i++) { circ(g, 52 + i * 59, 489, 8); fs(g, YEL, 3); }
      ell(g, 260, 470, 240, 28); fs(g, WOODL, 6);
      rr(g, 236, 186, 48, 290, 10); fs(g, CREAM, 6);
      for (const y of [240, 330, 420]) { rr(g, 232, y, 56, 18, 6); fs(g, MINT, 4.5); }
      rr(g, 46, 186, 428, 54, 8); fs(g, WALL, 6);
      for (let i = 0; i < 5; i++) { ell(g, 92 + i * 84, 213, 22, 15); fs(g, BLUE, 4); }
      g.beginPath(); g.moveTo(10, 196); g.quadraticCurveTo(150, 170, 260, 36); g.quadraticCurveTo(370, 170, 510, 196); g.closePath(); fs(g, YEL, 8);
      g.beginPath(); g.moveTo(130, 186); g.quadraticCurveTo(200, 140, 260, 40); g.moveTo(390, 186); g.quadraticCurveTo(320, 140, 260, 40); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(31.7 + i * 41.4, 194, 20.7, Math.PI, 0, true); g.closePath(); fs(g, i % 2 ? MINT : CREAM, 5); }
      circ(g, 260, 36, 12); fs(g, CORAL, 5);
      g.beginPath(); g.moveTo(260, 26); g.lineTo(260, 2); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      g.beginPath(); g.moveTo(262, 2); g.lineTo(300, 12); g.lineTo(262, 22); g.closePath(); fs(g, CORAL, 4);
    });
  }
  // (prop audit) a carousel horse facing right in the classic gallop: front legs tucked and reaching, hind legs swept
  // back, hooves; a curled mane and a flowing tail in two tones, a saddle on a blanket with a gold tassel, a gold bridle,
  // gold collars where the pole (drawn live) goes through. A cream or honey body, never white.
  function horse(body, mane) {
    const dk = A.shade(body, -0.14), lt = A.shade(body, 0.55), md = A.shade(mane, -0.24), seat = mane === TEAL ? CORAL : TEAL, HOOF = "#8a5a3a";
    return bake(140, 110, (g) => {
      const leg = (a, b, c, d, e, f, col) => { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(c, d, e, f); g.strokeStyle = O; g.lineWidth = 12.5; g.stroke(); g.strokeStyle = col; g.lineWidth = 6.5; g.stroke(); };
      const hoof = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); rr(g, -5, -4, 10, 8, 3); fs(g, HOOF, 2.6); g.restore(); };
      // the far legs (darker), then the near ones, all behind the body
      leg(52, 64, 36, 76, 20, 80, dk); hoof(18, 80, 0.5);
      leg(92, 62, 108, 64, 108, 80, dk); hoof(108, 82, 0);
      leg(42, 64, 30, 84, 14, 92, body); hoof(12, 93, 0.9);
      leg(86, 64, 108, 74, 122, 64, body); hoof(124, 62, -1.1);
      // the tail: a flowing curl, a darker inner sweep
      g.beginPath(); g.moveTo(30, 46); g.bezierCurveTo(14, 40, 4, 52, 7, 66); g.bezierCurveTo(9, 78, 22, 82, 23, 72); g.bezierCurveTo(16, 70, 15, 60, 27, 58); g.closePath(); fs(g, mane, 3.5);
      g.beginPath(); g.moveTo(26, 50); g.bezierCurveTo(15, 50, 11, 60, 14, 70); g.strokeStyle = md; g.lineWidth = 2.6; g.stroke();
      // the body, lit on top, shaded underneath
      const bd = () => ell(g, 64, 55, 40, 17);
      bd(); g.fillStyle = body; g.fill();
      g.save(); bd(); g.clip(); ell(g, 68, 75, 46, 10); g.fillStyle = dk; g.fill(); ell(g, 44, 45, 16, 4.5, -0.15); g.fillStyle = lt; g.fill(); g.restore();
      bd(); fs(g, null, 4.5);
      // the neck and head
      const hd = () => { g.beginPath(); g.moveTo(84, 46); g.bezierCurveTo(88, 30, 96, 18, 106, 12); g.bezierCurveTo(112, 8, 120, 10, 125, 17); g.lineTo(131, 29);
        g.quadraticCurveTo(133, 37, 126, 38); g.lineTo(117, 36); g.bezierCurveTo(111, 41, 106, 50, 104, 62); g.closePath(); };
      hd(); g.fillStyle = body; g.fill(); g.save(); hd(); g.clip(); g.beginPath(); g.moveTo(104, 64); g.bezierCurveTo(106, 50, 112, 40, 120, 37); g.lineTo(122, 44); g.lineTo(110, 66); g.closePath(); g.fillStyle = dk; g.fill(); g.restore();
      hd(); fs(g, null, 4.5);
      g.beginPath(); g.moveTo(108, 14); g.lineTo(111, 3.5); g.lineTo(117, 12); g.closePath(); fs(g, body, 3.2);
      // the curled mane down the neck, and a forelock
      g.beginPath(); g.moveTo(110, 9); g.bezierCurveTo(99, 3, 90, 12, 95, 19); g.bezierCurveTo(85, 21, 82, 31, 89, 34); g.bezierCurveTo(79, 38, 80, 49, 88, 50);
      g.lineTo(91, 42); g.bezierCurveTo(93, 30, 98, 20, 108, 14); g.closePath(); fs(g, mane, 3.2);
      g.beginPath(); g.moveTo(99, 12); g.quadraticCurveTo(95, 15, 97, 19); g.moveTo(90, 25); g.quadraticCurveTo(86, 29, 90, 33); g.moveTo(88, 38); g.quadraticCurveTo(84, 42, 87, 46); g.strokeStyle = md; g.lineWidth = 2.4; g.stroke();
      g.beginPath(); g.moveTo(113, 11); g.bezierCurveTo(118, 9, 121, 14, 117, 18); g.bezierCurveTo(116, 15, 114, 13, 113, 11); g.closePath(); fs(g, mane, 2.4);
      // the bridle, a rosette, a rein back to the saddle
      g.beginPath(); g.moveTo(116, 14); g.lineTo(121, 35); g.moveTo(119, 30); g.lineTo(131, 28); g.moveTo(121, 35); g.quadraticCurveTo(110, 42, 98, 38); g.strokeStyle = GOLD; g.lineWidth = 3; g.stroke();
      circ(g, 118.5, 24, 3.4); fs(g, seat, 2);
      circ(g, 121, 20, 2.5); g.fillStyle = O; g.fill();
      circ(g, 129, 33, 1.5); g.fillStyle = A.shade(body, -0.35); g.fill();
      // the blanket and saddle, the tassel, the pole collars
      g.beginPath(); g.moveTo(50, 40); g.quadraticCurveTo(66, 34, 84, 40); g.lineTo(82, 56); g.quadraticCurveTo(67, 60, 52, 56); g.closePath(); fs(g, mane, 3.2);
      g.beginPath(); g.moveTo(52, 53); g.quadraticCurveTo(67, 57, 82, 53); g.strokeStyle = md; g.lineWidth = 2.4; g.stroke();
      g.beginPath(); g.moveTo(54, 40); g.quadraticCurveTo(58, 32, 64, 38); g.quadraticCurveTo(72, 40, 78, 34); g.quadraticCurveTo(82, 38, 80, 44); g.quadraticCurveTo(66, 46, 54, 44); g.closePath(); fs(g, seat, 3.2);
      g.beginPath(); g.moveTo(57, 57); g.lineTo(57, 63); g.strokeStyle = O; g.lineWidth = 2.4; g.stroke();
      g.beginPath(); g.moveTo(54.5, 63); g.lineTo(59.5, 63); g.lineTo(61, 71); g.lineTo(53, 71); g.closePath(); fs(g, GOLD, 2.2);
      ell(g, 70, 37, 6.5, 2.8); fs(g, GOLD, 2.4); ell(g, 70, 72, 6, 2.6); fs(g, GOLD, 2.4);
    });
  }
  function helter() {   // the helter-skelter: a tower with a yellow slide winding round it
    // (prop audit) a broad tapering tower with little arched windows and an entry door, the slide a thick ribbon (a lighter
    // top surface, a darker underside, rounded where it wraps round behind), a run-out onto a landing mat, a cabin at the
    // top under a peaked roof with a flag. The mat rider (live) slides along each pass's top edge as before.
    return bake(320, 900, (g) => {
      shadow(g, 160, 890, 140, 10);
      ell(g, 160, 874, 136, 16); fs(g, "#9fd6bd", 5);
      ell(g, 160, 866, 124, 14); fs(g, MINT, 5);
      const tower = () => { g.beginPath(); g.moveTo(88, 866); g.lineTo(120, 176); g.lineTo(200, 176); g.lineTo(232, 866); g.closePath(); };
      tower(); g.fillStyle = CRM; g.fill();
      g.save(); tower(); g.clip(); g.beginPath(); g.moveTo(184, 170); g.lineTo(240, 170); g.lineTo(240, 870); g.lineTo(206, 870); g.closePath(); g.fillStyle = "#f0e1c9"; g.fill(); g.restore();
      tower(); fs(g, null, 8);
      // little arched windows in the gaps between the passes
      for (let k = 0; k < 5; k++) {
        const y = 210 + k * 108, wl = 116 - k * 4 - 30, wr = 204 + k * 4 + 30, wx = 140 + (k % 2) * 40, wy = y + 60 * (wx - wl) / (wr - wl) + 72;
        g.beginPath(); g.moveTo(wx - 9, wy + 13); g.lineTo(wx - 9, wy - 4); g.arc(wx, wy - 4, 9, Math.PI, 0); g.lineTo(wx + 9, wy + 13); g.closePath(); fs(g, BLUE, 4);
        g.beginPath(); g.moveTo(wx - 4, wy - 6); g.lineTo(wx - 4, wy + 6); g.strokeStyle = "#cfe6f8"; g.lineWidth = 3; g.stroke();
      }
      // the entry door with its step
      g.beginPath(); g.moveTo(138, 864); g.lineTo(138, 842); g.arc(160, 842, 22, Math.PI, 0); g.lineTo(182, 864); g.closePath(); fs(g, CORAL, 6);
      g.beginPath(); g.moveTo(146, 860); g.lineTo(146, 844); g.arc(160, 844, 14, Math.PI, 0); g.lineTo(174, 860); g.closePath(); g.fillStyle = "#d9695a"; g.fill();
      circ(g, 169, 852, 3.2); fs(g, GOLD, 2);
      rr(g, 128, 860, 64, 10, 4); fs(g, WOOD, 4);
      // the slide: six front passes
      for (let k = 0; k < 6; k++) {
        const y = 210 + k * 108, wl = 116 - k * 4 - 30, wr = 204 + k * 4 + 30, T = 40;
        const rib = () => { g.beginPath(); g.moveTo(wl, y); g.lineTo(wr, y + 60); g.quadraticCurveTo(wr + 14, y + 60 + T / 2, wr, y + 60 + T); g.lineTo(wl, y + T); g.quadraticCurveTo(wl - 14, y + T / 2, wl, y); g.closePath(); };
        rib(); g.fillStyle = YEL; g.fill();
        g.save(); rib(); g.clip();
        g.beginPath(); g.moveTo(wl - 20, y - 4); g.lineTo(wr + 20, y + 56); g.lineTo(wr + 20, y + 72); g.lineTo(wl - 20, y + 12); g.closePath(); g.fillStyle = "#ffeaa0"; g.fill();
        g.beginPath(); g.moveTo(wl - 20, y + T - 10); g.lineTo(wr + 20, y + 50 + T); g.lineTo(wr + 20, y + 80 + T); g.lineTo(wl - 20, y + T + 20); g.closePath(); g.fillStyle = "#e9b437"; g.fill();
        g.restore();
        rib(); fs(g, null, 6);
        g.beginPath(); g.moveTo(wl + 4, y + 14); g.lineTo(wr - 4, y + 74); g.strokeStyle = CORAL; g.lineWidth = 4; g.stroke();
      }
      // the run-out at the bottom and the landing mat
      g.beginPath(); g.moveTo(236, 812); g.quadraticCurveTo(262, 846, 300, 852); g.lineTo(300, 868); g.quadraticCurveTo(256, 864, 232, 846); g.closePath(); fs(g, YEL, 6);
      g.beginPath(); g.moveTo(240, 818); g.quadraticCurveTo(264, 848, 298, 856); g.strokeStyle = "#ffeaa0"; g.lineWidth = 4; g.stroke();
      rr(g, 252, 866, 60, 12, 5); fs(g, CORAL, 4); for (let i = 0; i < 3; i++) { circ(g, 266 + i * 16, 872, 2.8); g.fillStyle = CRM; g.fill(); }
      // the cabin at the top, the roof and the flag
      rr(g, 104, 112, 112, 68, 8); fs(g, CORAL, 7);
      rr(g, 126, 128, 26, 30, [13, 13, 4, 4]); fs(g, BLUE, 4); rr(g, 168, 128, 26, 30, [13, 13, 4, 4]); fs(g, BLUE, 4);
      rr(g, 104, 166, 112, 14, [0, 0, 8, 8]); g.fillStyle = "#d9695a"; g.fill(); rr(g, 104, 112, 112, 68, 8); fs(g, null, 7);
      const roof = () => { g.beginPath(); g.moveTo(88, 120); g.lineTo(160, 30); g.lineTo(232, 120); g.closePath(); };
      roof(); g.fillStyle = TEAL; g.fill(); g.save(); roof(); g.clip(); g.beginPath(); g.moveTo(80, 124); g.lineTo(160, 24); g.lineTo(140, 124); g.closePath(); g.fillStyle = "#7fd3cb"; g.fill(); g.restore(); roof(); fs(g, null, 7);
      g.beginPath(); g.moveTo(160, 24); g.lineTo(160, 6); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      g.beginPath(); g.moveTo(162, 6); g.lineTo(190, 13); g.lineTo(162, 20); g.closePath(); fs(g, CORAL, 3.5);
      circ(g, 160, 28, 8); fs(g, YEL, 4);
    });
  }
  function stall(kind) {   // the sweet stalls: candy floss or toffee apples, a scalloped canopy (no stripes), a big sign on top
    const floss = kind === "floss", canopy = floss ? PINK : CORAL;
    return padBake(null, 0, 40, 300, 340, (g) => {
      shadow(g, 150, 332, 140, 8);
      rr(g, 40, 150, 14, 120, 4); fs(g, WOODL, 4); rr(g, 246, 150, 14, 120, 4); fs(g, WOODL, 4);
      rr(g, 54, 160, 192, 80, 6); fs(g, WALL, 5);
      rr(g, 24, 240, 252, 86, 10); fs(g, floss ? MINT : YEL, 7);
      rr(g, 24, 240, 252, 18, [10, 10, 0, 0]); fs(g, CREAM, 5);
      valance(g, 20, 120, 260, 34, 7, [canopy, CREAM, canopy], 6);
      if (floss) {
        for (const [x, c] of [[90, PINK], [150, BLUE], [210, "#e7c6ff"]]) {
          g.beginPath(); g.moveTo(x - 9, 236); g.lineTo(x, 200); g.lineTo(x + 9, 236); g.closePath(); fs(g, CREAM, 3.5);
          for (const [dx, dy, r] of [[-12, 192, 13], [10, 190, 14], [0, 178, 15]]) { circ(g, x + dx, dy, r); g.fillStyle = c; g.fill(); }
          circ(g, x, 186, 22); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); circ(g, x - 6, 182, 15); g.fillStyle = c; g.fill();
        }
        g.beginPath(); g.moveTo(150, 116); g.lineTo(150, 64); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = CREAM; g.lineWidth = 3.5; g.stroke();
        for (const [dx, dy, r] of [[-24, 46, 24], [22, 44, 26], [0, 22, 28], [0, 52, 24]]) { circ(g, 150 + dx, dy, r); fs(g, PINK, 5); }
        for (const [dx, dy, r] of [[-24, 46, 20], [22, 44, 22], [0, 22, 24], [0, 52, 20]]) { circ(g, 150 + dx, dy, r); g.fillStyle = PINK; g.fill(); }
        ell(g, 136, 28, 9, 5, -0.5); g.fillStyle = "rgba(255,255,255,.7)"; g.fill();
      } else {
        for (let i = 0; i < 5; i++) {
          const x = 78 + i * 36;
          g.beginPath(); g.moveTo(x, 214); g.lineTo(x, 180); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 2.5; g.stroke();
          circ(g, x, 222, 15); fs(g, APPLE, 4); g.beginPath(); g.arc(x, 222, 15, Math.PI * 1.05, Math.PI * 1.95); g.lineTo(x + 8, 214); g.quadraticCurveTo(x, 222, x - 8, 214); g.closePath(); fs(g, TOFFEE, 3);
        }
        g.beginPath(); g.moveTo(150, 118); g.lineTo(150, 52); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 4; g.stroke();
        circ(g, 150, 80, 36); fs(g, APPLE, 6);
        g.beginPath(); g.moveTo(116, 70); g.quadraticCurveTo(150, 30, 184, 70); g.quadraticCurveTo(176, 84, 168, 74); g.quadraticCurveTo(158, 90, 148, 76); g.quadraticCurveTo(136, 88, 128, 76); g.quadraticCurveTo(120, 84, 116, 70); g.closePath(); fs(g, TOFFEE, 5);
        ell(g, 134, 92, 7, 10, 0.4); g.fillStyle = "rgba(255,255,255,.55)"; g.fill();
      }
    });
  }
  function booth(back, canopy, w, h) {   // the shared frame for the game stalls: posts, a back wall, a counter, a valance
    return (g) => {
      shadow(g, w / 2, h - 8, w / 2 - 10, 8);
      rr(g, 22, 70, 18, h - 120, 5); fs(g, CORAL, 5); rr(g, w - 40, 70, 18, h - 120, 5); fs(g, CORAL, 5);
      rr(g, 40, 80, w - 80, h - 170, 4); fs(g, back, 5);
      valance(g, 12, 44, w - 24, 34, 8, [canopy, CREAM, canopy], 6);
    };
  }
  const counter = (g, w, h, col) => { rr(g, 14, h - 92, w - 28, 80, 10); fs(g, col, 7); rr(g, 14, h - 92, w - 28, 16, [10, 10, 0, 0]); fs(g, CREAM, 5); };
  function coconut() {
    return bake(380, 300, (g) => {
      booth(TEAL, YEL, 380, 300)(g);
      for (let i = 0; i < 5; i++) { A.star(g, 80 + i * 55, 108 + (i % 2) * 18, 9, 4); fs(g, CREAM, 2.5); }
      g.beginPath(); g.moveTo(44, 196); g.lineTo(336, 196); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 4; g.stroke();
      for (let i = 0; i < 5; i++) {
        const x = 80 + i * 55; rr(g, x - 9, 168, 18, 28, 4); fs(g, CORAL, 4);
        circ(g, x, 152, 17); fs(g, "#9b6b44", 5);
        g.strokeStyle = "#7d5333"; g.lineWidth = 2; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x - 9 + k * 7, 140); g.lineTo(x - 11 + k * 7, 150); g.stroke(); }
        circ(g, x - 5, 156, 2.5); circ(g, x + 5, 156, 2.5); circ(g, x, 162, 2.5); g.fillStyle = "#5e3c26"; g.fill();
      }
      counter(g, 380, 300, CORAL);
      rr(g, 260, 196, 80, 28, 10); fs(g, WOOD, 5);
      for (let i = 0; i < 3; i++) { circ(g, 280 + i * 20, 194, 9); fs(g, [CREAM, YEL, BLUE][i], 3); }
      sign(g, "Coconut Shy", 190, 61, 22);
    });
  }
  function duckGallery() {   // the duck shooting gallery: the ducks glide along the water per frame
    return bake(440, 320, (g) => {
      booth(BLUE, CORAL, 440, 320)(g);
      for (let i = 0; i < 6; i++) { const x = 74 + i * 58, y = 110 + (i % 2) * 16; circ(g, x, y, 13); fs(g, CREAM, 3.5); circ(g, x, y, 7); fs(g, CORAL, 2.5); }
      rr(g, 40, 190, 360, 42, 4); fs(g, TEAL, 5);
      g.beginPath(); for (let x = 44; x < 396; x += 24) { g.moveTo(x, 204); g.quadraticCurveTo(x + 6, 198, x + 12, 204); g.quadraticCurveTo(x + 18, 210, x + 24, 204); } g.strokeStyle = CREAM; g.lineWidth = 3.5; g.stroke();
      counter(g, 440, 320, YEL);
      sign(g, "Duck Pond", 220, 61, 22);
      for (const x of [110, 330]) { rr(g, x - 30, 246, 60, 14, 6); fs(g, TEAL, 4); }
    });
  }
  function duck() {
    return bake(70, 60, (g) => {
      ell(g, 32, 40, 26, 15); fs(g, YEL, 4);
      g.beginPath(); g.moveTo(8, 34); g.quadraticCurveTo(0, 26, 6, 22); g.quadraticCurveTo(12, 30, 16, 32); g.closePath(); fs(g, YEL, 3.5);
      circ(g, 46, 20, 13); fs(g, YEL, 4);
      g.beginPath(); g.moveTo(57, 20); g.quadraticCurveTo(68, 20, 66, 26); g.quadraticCurveTo(60, 28, 56, 26); g.closePath(); fs(g, "#ff9a4a", 3);
      circ(g, 49, 17, 2.5); g.fillStyle = O; g.fill();
      ell(g, 30, 38, 11, 6, -0.3); fs(g, "#ffe79a", 2.5);
    });
  }
  function ringToss() {
    return bake(340, 290, (g) => {
      booth(WALL, TEAL, 340, 290)(g);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 5 - (r % 2); c++) {
        const x = 78 + c * 46 + (r % 2) * 23, y = 196 - r * 34, col = [TEAL, CORAL, YEL, BLUE][(r + c) % 4];
        rr(g, x - 9, y - 26, 18, 28, 6); fs(g, col, 3.5); rr(g, x - 4, y - 36, 8, 12, 3); fs(g, col, 3);
        if ((r * 5 + c) % 4 === 1) { ell(g, x, y - 18, 15, 5); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); g.strokeStyle = PINK; g.lineWidth = 3; g.stroke(); }
      }
      counter(g, 340, 290, TEAL);
      for (let i = 0; i < 3; i++) { ell(g, 110 + i * 60, 214, 20, 7); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); g.strokeStyle = [CORAL, YEL, PINK][i]; g.lineWidth = 3.5; g.stroke(); }
      sign(g, "Ring Toss", 170, 61, 22);
    });
  }
  function striker() {   // the high striker: the puck flies up and rings the bell per frame
    // (prop audit) a wide cream column in coloured zones (cool at the bottom, hot at the top) with bold ticks and a groove
    // for the puck (drawn live), a big gold bell with a red cap in a star burst, a sturdy base with the strike pad, and a
    // wooden mallet leaning on it
    return bake(170, 640, (g) => {
      shadow(g, 85, 630, 76, 8);
      const col = () => rr(g, 55, 96, 60, 496, 10);
      col(); g.fillStyle = CRM; g.fill();
      g.save(); col(); g.clip();
      ["#ffc4b8", "#ffdca0", "#fff0b0", "#d6f0c6", "#bfe7e2"].forEach((c, i) => { g.fillStyle = c; g.fillRect(55, 96 + i * 99, 60, 99); });
      rr(g, 72, 96, 26, 496, 6); g.fillStyle = "rgba(122,78,50,.10)"; g.fill();
      g.fillStyle = "rgba(122,78,50,.12)"; g.fillRect(104, 96, 11, 496);
      for (let i = 1; i < 20; i++) { g.fillStyle = i % 4 ? "rgba(122,78,50,.28)" : "rgba(122,78,50,.45)"; g.fillRect(55, 96 + i * 24.75 - 2, i % 4 ? 11 : 15, 4); }
      g.restore(); col(); fs(g, null, 6);
      for (let i = 1; i < 5; i++) { A.star(g, 108, 96 + i * 99, 6, 2.6); fs(g, [CORAL, GOLD, YEL, TEAL][i - 1], 2); }
      // the bell in its star burst
      g.beginPath(); for (let i = 0; i < 24; i++) { const a = -Math.PI / 2 + i * Math.PI / 12, q = i % 2 ? 30 : 46; g.lineTo(85 + Math.cos(a) * q, 60 + Math.sin(a) * q); } g.closePath(); fs(g, "#ffeaa0", 4);
      const bell = () => { g.beginPath(); g.moveTo(56, 86); g.quadraticCurveTo(64, 82, 63, 64); g.bezierCurveTo(63, 40, 74, 32, 85, 32); g.bezierCurveTo(96, 32, 107, 40, 107, 64); g.quadraticCurveTo(106, 82, 114, 86); g.closePath(); };
      bell(); g.fillStyle = GOLD; g.fill();
      g.save(); bell(); g.clip(); g.fillStyle = GOLDD; g.fillRect(94, 28, 30, 60); ell(g, 74, 52, 5, 12, 0.25); g.fillStyle = GOLDL; g.fill(); g.restore();
      bell(); fs(g, null, 5);
      rr(g, 52, 84, 66, 10, 5); fs(g, GOLDD, 4);
      circ(g, 85, 98, 5.5); fs(g, GOLDD, 3);
      rr(g, 74, 22, 22, 12, 5); fs(g, CORAL, 4); circ(g, 85, 19, 5); fs(g, CORAL, 3);
      // the base and the strike pad
      rr(g, 14, 588, 142, 40, 10); fs(g, CORAL, 6); rr(g, 14, 588, 142, 13, [10, 10, 0, 0]); fs(g, "#f7a597", 5);
      for (const x of [36, 134]) { A.star(g, x, 614, 7, 3); fs(g, YEL, 2.4); }
      ell(g, 85, 592, 30, 8); fs(g, YEL, 4); ell(g, 80, 590, 12, 3); g.fillStyle = GOLDL; g.fill();
      // the mallet leaning on the base
      g.beginPath(); g.moveTo(156, 622); g.lineTo(138, 516); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 4.5; g.stroke();
      g.save(); g.translate(137, 506); g.rotate(-0.17);
      rr(g, -19, -12, 38, 24, 7); fs(g, WOOD, 5); rr(g, -19, -12, 9, 24, [7, 0, 0, 7]); fs(g, "#a8743f", 4); rr(g, 10, -12, 9, 24, [0, 7, 7, 0]); fs(g, "#a8743f", 4);
      rr(g, -8, -9, 16, 5, 2); g.fillStyle = WOODL; g.fill();
      g.restore();
    });
  }
  function plush(g, kind, x, y, s) {   // a little hanging prize plushie
    g.save(); g.translate(x, y); g.scale(s, s);
    g.beginPath(); g.moveTo(0, -30); g.lineTo(0, -16); g.strokeStyle = O; g.lineWidth = 3; g.stroke();
    const col = [WOODL, CREAM, PINK, BLUE][kind];
    if (kind === 1) { ell(g, -8, -16, 5, 13); fs(g, col, 3); ell(g, 8, -16, 5, 13); fs(g, col, 3); }
    else { circ(g, -12, -8, 7); fs(g, col, 3); circ(g, 12, -8, 7); fs(g, col, 3); }
    ell(g, 0, 22, 16, 14); fs(g, col, 3.5);
    circ(g, 0, 2, 16); fs(g, col, 3.5);
    circ(g, -5, 0, 2); circ(g, 5, 0, 2); g.fillStyle = O; g.fill();
    ell(g, 0, 7, 4, 3); g.fillStyle = "#e9556b"; g.fill();
    g.restore();
  }
  function prizes() {   // a prize stall: plushies hanging on a line, and two of the clowns as prizes too
    return bake(360, 300, (g) => {
      booth(WALL, CORAL, 360, 300)(g);
      g.beginPath(); g.moveTo(44, 98); g.quadraticCurveTo(180, 118, 316, 98); g.strokeStyle = O; g.lineWidth = 3; g.stroke();
      [0, 1, 2, 3, 0].forEach((k, i) => plush(g, k, 70 + i * 55, 132 + (i % 2) * 6, 1));
      plush(g, 2, 182, 184, 0.9);
      clownAt(g, 1, "cheer", 114, 210, 76); clownAt(g, 5, "stand", 250, 210, 76);
      counter(g, 360, 300, BLUE);
      sign(g, "Prizes!", 180, 61, 24);
    });
  }
  function fortune() {   // the fortune teller's glass cabinet (the cat inside, without her paws: they move per frame)
    return bake(240, 430, (g) => {
      shadow(g, 120, 422, 104, 8);
      rr(g, 24, 270, 192, 146, 10); fs(g, WOOD, 7);
      rr(g, 40, 290, 160, 50, 8); fs(g, PLUM, 5);
      sign(g, "Your fortune", 120, 315, 17, YEL);
      rr(g, 98, 356, 44, 12, 5); fs(g, O, 0); rr(g, 104, 380, 32, 8, 3); fs(g, GOLD, 3);
      rr(g, 30, 98, 180, 176, 8); fs(g, PLUM, 7);
      for (let i = 0; i < 6; i++) { A.star(g, 50 + (i * 37) % 150, 116 + ((i * 53) % 60), 5, 2.2); g.fillStyle = "#ffe7a8"; g.fill(); }
      // the fortune teller: a friendly cat in a headscarf with a star
      ell(g, 120, 238, 52, 40); fs(g, CORAL, 5);
      g.beginPath(); g.moveTo(94, 140); g.lineTo(100, 116); g.lineTo(112, 134); g.closePath(); fs(g, WOODL, 4);
      g.beginPath(); g.moveTo(146, 140); g.lineTo(140, 116); g.lineTo(128, 134); g.closePath(); fs(g, WOODL, 4);
      circ(g, 120, 168, 34); fs(g, WOODL, 5);
      g.beginPath(); g.moveTo(84, 160); g.quadraticCurveTo(120, 112, 156, 160); g.quadraticCurveTo(120, 146, 84, 160); g.closePath(); fs(g, TEAL, 4.5);
      A.star(g, 120, 140, 9, 4); fs(g, YEL, 3);
      g.beginPath(); g.arc(108, 172, 5, Math.PI * 1.1, Math.PI * 1.9); g.moveTo(127, 170); g.arc(132, 172, 5, Math.PI * 1.1, Math.PI * 1.9); g.strokeStyle = O; g.lineWidth = 3.5; g.stroke();
      ell(g, 120, 182, 4, 3); g.fillStyle = "#e9556b"; g.fill();
      g.beginPath(); g.arc(114, 186, 6, 0.2, Math.PI - 0.2); g.moveTo(132, 186); g.arc(126, 186, 6, 0.2, Math.PI - 0.2); g.strokeStyle = O; g.lineWidth = 3; g.stroke();
      ell(g, 98, 182, 8, 5); ell(g, 142, 182, 8, 5); g.fillStyle = "rgba(255,140,150,.45)"; g.fill();
      // the crystal ball on its stand
      rr(g, 98, 252, 44, 18, 6); fs(g, GOLD, 4);
      circ(g, 120, 228, 27); fs(g, "#cfe9ff", 5);
      ell(g, 110, 218, 7, 10, 0.5); g.fillStyle = "rgba(255,255,255,.8)"; g.fill();
      // the glass, and the top with its sign
      rr(g, 30, 98, 180, 176, 8); g.fillStyle = "rgba(255,255,255,.08)"; g.fill();
      g.beginPath(); g.moveTo(50, 112); g.lineTo(76, 112); g.lineTo(46, 160); g.closePath(); g.fillStyle = "rgba(255,255,255,.28)"; g.fill();
      rr(g, 30, 98, 180, 176, 8); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      g.beginPath(); g.moveTo(18, 100); g.quadraticCurveTo(120, 20, 222, 100); g.closePath(); fs(g, GOLD, 7);
      A.star(g, 120, 62, 16, 7); fs(g, CREAM, 4);
      for (let i = 0; i < 7; i++) { const a = Math.PI * (1.12 + i * 0.127); circ(g, 120 + Math.cos(a) * 92, 104 + Math.sin(a) * 66, 5); fs(g, CREAM, 2.5); }
    });
  }
  // (prop audit 2026-12-28) the fortune teller's paw, pads out: a round paw lit from the upper left, one big pad and
  // three pink toe beans
  function paw() {
    return bake(40, 30, (g) => {
      const fur = () => ell(g, 20, 15.5, 15.5, 12);
      fur(); g.fillStyle = WOODL; g.fill();
      g.save(); fur(); g.clip();
      ell(g, 27, 25, 16, 9, -0.35); g.fillStyle = "#ecc690"; g.fill();
      ell(g, 12.5, 8.5, 8, 4.6, -0.5); g.fillStyle = CRM; g.fill();
      g.restore();
      fur(); fs(g, null, 2.4);
      g.beginPath(); g.moveTo(20, 14.5); g.bezierCurveTo(26, 14.5, 29, 19, 27, 22); g.bezierCurveTo(25.2, 24.6, 22.2, 23.2, 20, 23.2);
      g.bezierCurveTo(17.8, 23.2, 14.8, 24.6, 13, 22); g.bezierCurveTo(11, 19, 14, 14.5, 20, 14.5); g.closePath(); fs(g, BEAN, 1.8);
      ell(g, 17, 17.4, 2.3, 1.4, -0.4); g.fillStyle = "#ffd0da"; g.fill();
      for (const [x, y, r] of [[11.4, 12.2, 2.9], [20, 8.8, 3.2], [28.6, 12.2, 2.9]]) { ell(g, x, y, r, r * 1.18); fs(g, BEAN, 1.8); }
    });
  }
  function bonkBooth() {   // the Bonk-a-Clown booth: the clowns slide along the shelf and get bonked per frame
    return bake(400, 330, (g) => {
      booth("#fff1cf", TEAL, 400, 330)(g);
      for (let i = 0; i < 9; i++) { circ(g, 56 + i * 36, 94, 5); fs(g, "#f1e0bb", 2); }
      rr(g, 40, 212, 320, 14, 4); fs(g, "#d7a368", 4);
      counter(g, 400, 330, CORAL);
      rr(g, 140, 228, 120, 26, 10); fs(g, "#8a5a3c", 4);
      for (let i = 0; i < 4; i++) { circ(g, 162 + i * 25, 230, 10); fs(g, [CORAL, YEL, TEAL, BLUE][i], 3); }
      // the marquee
      rr(g, 70, 4, 260, 46, 14); fs(g, CORAL, 6);
      for (let i = 0; i < 12; i++) { circ(g, 84 + i * 21.5, 10, 4); fs(g, YEL, 2); }
      sign(g, "Bonk-a-Clown", 200, 30, 24);
    });
  }
  function stiltClown(fr) {   // a clown on stilts (long trousers down to the stilts), waving
    return bake(180, 480, (g) => {
      shadow(g, 90, 472, 46, 6);
      g.beginPath(); g.moveTo(74, 300); g.lineTo(68, 470); g.moveTo(106, 300); g.lineTo(112, 470); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 6; g.stroke();
      g.beginPath(); g.moveTo(62, 176); g.lineTo(118, 176); g.lineTo(122, 400); g.lineTo(96, 400); g.lineTo(90, 250); g.lineTo(84, 400); g.lineTo(58, 400); g.closePath(); fs(g, TEAL, 6);
      for (const [x, y] of [[74, 220], [106, 260], [72, 320], [108, 350], [76, 380]]) { circ(g, x, y, 6); fs(g, YEL, 2.5); }
      rr(g, 52, 396, 36, 14, 6); fs(g, CORAL, 4); rr(g, 92, 396, 36, 14, 6); fs(g, CORAL, 4);
      clownAt(g, 4, fr, 90, 196, 172);
    });
  }
  function bandstand() {
    return bake(460, 430, (g) => {
      shadow(g, 230, 420, 220, 9);
      rr(g, 40, 336, 380, 64, 10); fs(g, CREAM, 7);
      rr(g, 180, 384, 100, 32, 6); fs(g, WOODL, 5);
      for (let i = 0; i < 6; i++) { A.star(g, 70 + i * 64, 366, 8, 3.5); fs(g, CORAL, 2.5); }
      for (const x of [62, 146, 230, 314, 398]) { rr(g, x - 8, 170, 16, 170, 5); fs(g, CREAM, 5); }
      g.beginPath(); g.moveTo(62, 290); g.lineTo(398, 290); g.moveTo(62, 316); g.lineTo(398, 316); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = TEAL; g.lineWidth = 3.5; g.stroke();
      // a drum and a music stand inside
      rr(g, 120, 270, 60, 46, 8); fs(g, CORAL, 5); ell(g, 150, 270, 30, 8); fs(g, CREAM, 4);
      g.beginPath(); g.moveTo(290, 320); g.lineTo(290, 262); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); rr(g, 268, 246, 44, 24, 4); fs(g, CREAM, 4);
      g.beginPath(); g.moveTo(16, 186); g.quadraticCurveTo(110, 168, 230, 40); g.quadraticCurveTo(350, 168, 444, 186); g.closePath(); fs(g, TEAL, 8);
      for (let i = 0; i < 10; i++) { g.beginPath(); g.arc(39.8 + i * 42.8, 184, 21.4, Math.PI, 0, true); g.closePath(); fs(g, i % 2 ? YEL : CREAM, 5); }
      A.star(g, 230, 34, 16, 7); fs(g, YEL, 5);
    });
  }
  // the swing ride (chair-o-planes): a platform, a tall pole and a scalloped canopy with a gold finial; the chairs fly
  // round on their chains per frame. 600 x 820.
  function swingBase() {
    // (prop audit) a stepped platform with a lighter top face, a thick cream mast with gold bands, the canopy with a lit
    // left panel, a gold rim band of bulbs, hanging scallops and gold-bobbed tassels
    return bake(600, 820, (g) => {
      shadow(g, 300, 808, 280, 10);
      ell(g, 300, 786, 264, 20); fs(g, "#3a958e", 6);
      ell(g, 300, 770, 250, 32); fs(g, TEAL, 7); rr(g, 50, 736, 500, 34, 10); fs(g, TEAL, 7);
      for (let i = 0; i < 9; i++) { circ(g, 82 + i * 54, 753, 7); fs(g, YEL, 3); }
      ell(g, 300, 736, 246, 26); fs(g, "#fff0d2", 6);
      ell(g, 300, 738, 196, 18); g.fillStyle = WOODL; g.fill(); ell(g, 300, 739, 130, 11); g.fillStyle = "#fff0d2"; g.fill();
      const mast = () => rr(g, 272, 200, 56, 540, 12);
      mast(); g.fillStyle = CRM; g.fill(); g.save(); mast(); g.clip(); g.fillStyle = "rgba(122,78,50,.12)"; g.fillRect(310, 200, 20, 540); g.restore(); mast(); fs(g, null, 6);
      ell(g, 300, 738, 46, 10); fs(g, GOLD, 4.5);
      for (const y of [300, 440, 580]) { rr(g, 264, y, 72, 24, 8); fs(g, GOLD, 5); rr(g, 270, y + 15, 60, 5, 2); g.fillStyle = GOLDD; g.fill(); }
      const can = () => { g.beginPath(); g.moveTo(110, 214); g.quadraticCurveTo(200, 170, 300, 70); g.quadraticCurveTo(400, 170, 490, 214); g.closePath(); };
      can(); g.fillStyle = CORAL; g.fill();
      g.save(); can(); g.clip(); g.beginPath(); g.moveTo(100, 220); g.quadraticCurveTo(200, 170, 300, 66); g.quadraticCurveTo(240, 160, 190, 222); g.closePath(); g.fillStyle = "#f7a597"; g.fill();
      g.beginPath(); g.moveTo(410, 222); g.quadraticCurveTo(360, 160, 300, 66); g.quadraticCurveTo(400, 170, 500, 220); g.closePath(); g.fillStyle = "#d9695a"; g.fill(); g.restore();
      can(); fs(g, null, 8);
      g.beginPath(); g.moveTo(190, 205); g.quadraticCurveTo(240, 160, 300, 74); g.moveTo(410, 205); g.quadraticCurveTo(360, 160, 300, 74); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(131 + i * 42.2, 214, 21.1, Math.PI, 0, true); g.closePath(); fs(g, i % 2 ? YEL : CRM, 5); }
      for (let i = 0; i < 8; i++) { const x = 152.1 + i * 42.2; g.beginPath(); g.moveTo(x, 216); g.lineTo(x, 232); g.strokeStyle = O; g.lineWidth = 3; g.stroke(); circ(g, x, 236, 5); fs(g, GOLD, 2.6); }
      rr(g, 102, 198, 396, 20, 9); fs(g, GOLD, 5);
      for (let i = 0; i < 12; i++) { circ(g, 122 + i * 32.4, 208, 5); fs(g, i % 2 ? CRM : "#fff3b0", 2.2); }
      circ(g, 300, 64, 14); fs(g, GOLD, 5); ell(g, 295, 59, 4.5, 3, -0.6); g.fillStyle = GOLDL; g.fill(); A.star(g, 300, 34, 16, 7); fs(g, GOLD, 4.5);
    });
  }
  // (prop audit) a swing-ride chair seen from the front: a rounded back with a star, a lighter cushion, arm rests, a
  // footrest, and the two chains rising from the arms (the live chains carry on from their tops at (20, 15) and (40, 15))
  function swingChair(col) {
    const dk = A.shade(col, -0.18), lt = A.shade(col, 0.45);
    return bake(60, 60, (g) => {
      rr(g, 17, 13, 26, 24, [11, 11, 3, 3]); fs(g, col, 3);
      rr(g, 20, 16, 7, 16, [6, 2, 2, 2]); g.fillStyle = lt; g.fill();
      A.star(g, 31, 24, 5.4, 2.4); fs(g, CRM, 1.8);
      rr(g, 13, 39, 34, 9, [2, 2, 8, 8]); fs(g, dk, 3);
      rr(g, 10, 32, 40, 9, 4.5); fs(g, lt, 3);
      for (const x of [9, 51]) { rr(g, x - 3.5, 28, 7, 10, 3); fs(g, col, 2.4); }
      rr(g, 23, 48, 14, 5, 2.5); fs(g, GOLD, 2.2);
      g.beginPath(); g.moveTo(20, 15); g.lineTo(9, 29); g.moveTo(40, 15); g.lineTo(51, 29); g.strokeStyle = O; g.lineWidth = 2.6; g.stroke();
    });
  }
  // (prop audit) a pair of joined quavers off the bandstand, gold with a lighter upper-left on each head
  function note() {
    return bake(40, 50, (g) => {
      g.beginPath(); g.moveTo(14.5, 38); g.lineTo(14.5, 10); g.moveTo(32.5, 34); g.lineTo(32.5, 6); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      g.beginPath(); g.moveTo(13, 7.5); g.lineTo(34, 3); g.lineTo(34, 11); g.lineTo(13, 15.5); g.closePath(); fs(g, GOLD, 2.6);
      for (const [x, y] of [[9, 40], [27, 36]]) {
        ell(g, x, y, 7.4, 5.6, -0.4); fs(g, GOLD, 2.8);
        ell(g, x - 2.4, y - 1.8, 2.8, 1.6, -0.4); g.fillStyle = GOLDL; g.fill();
      }
    });
  }
  const BULBS = [YEL, CORAL, TEAL, PINK, BLUE, GOLD, MINT];
  // (prop audit) a fairy-light bulb hanging from (x, y): a brass cap and a teardrop glass, a darker lower right, a small
  // flat light spot when lit (no halo); unlit it is a pale tint of its colour
  function bulb(g, x, y, col, lit) {
    const drop = () => { g.beginPath(); g.moveTo(x - 3.4, y + 5); g.bezierCurveTo(x - 9.5, y + 9, x - 8.5, y + 20, x, y + 20); g.bezierCurveTo(x + 8.5, y + 20, x + 9.5, y + 9, x + 3.4, y + 5); g.closePath(); };
    drop(); g.fillStyle = lit ? col : A.shade(col, 0.62); g.fill();
    g.save(); drop(); g.clip(); ell(g, x + 4.5, y + 17, 6.5, 5.5); g.fillStyle = A.shade(col, lit ? -0.2 : 0.3); g.fill(); g.restore();
    if (lit) { ell(g, x - 2.8, y + 11, 1.9, 3.2, 0.3); g.fillStyle = A.shade(col, 0.72); g.fill(); }
    drop(); fs(g, null, 2.6);
    rr(g, x - 4, y - 1, 8, 7, 2); fs(g, "#d9a441", 2.2);
  }
  function lights(v, f) {   // fairy lights on two little posts; two frames so they twinkle
    return bake(300, 150, (g) => {
      shadow(g, 150, 142, 146, 6);
      const xs = [24, 276];
      for (const x of xs) {
        const post = () => rr(g, x - 7, 44, 14, 96, 5);
        post(); g.fillStyle = v ? CRM : WOODL; g.fill(); g.save(); post(); g.clip(); g.fillStyle = "rgba(122,78,50,.14)"; g.fillRect(x + 2, 40, 6, 104); g.restore(); post(); fs(g, null, 4.5);
        rr(g, x - 11, 134, 22, 10, 4); fs(g, GOLD, 3.5);
        rr(g, x - 10, 40, 20, 8, 3); fs(g, GOLD, 3.5);
        circ(g, x, 21, 3.4); fs(g, GOLD, 2.4);
        circ(g, x, 32, 8.5); fs(g, v ? CORAL : TEAL, 3.5); ell(g, x - 3, 29, 2.6, 1.8, -0.6); g.fillStyle = A.shade(v ? CORAL : TEAL, 0.45); g.fill();
      }
      g.beginPath(); g.moveTo(24, 46); g.quadraticCurveTo(150, 100, 276, 46); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); g.strokeStyle = "#4f7a45"; g.lineWidth = 2; g.stroke();
      for (let n = 0; n < 9; n++) {
        const p = (n + 1) / 10, x = (1 - p) * (1 - p) * 24 + 2 * (1 - p) * p * 150 + p * p * 276, y = (1 - p) * (1 - p) * 46 + 2 * (1 - p) * p * 100 + p * p * 46;
        bulb(g, x, y, BULBS[(n + v * 3) % BULBS.length], (n + f) % 2 === 0);
      }
    });
  }
  function balloonSeller() {
    return bake(160, 330, (g) => {
      // (prop audit) weighted by a little sandbag tied with a bow; crinkled strings, a knot on each balloon, a flat light
      // spot (no gloss)
      shadow(g, 80, 322, 40, 6);
      const tie = [80, 290], bs = [[44, 96, CORAL], [80, 64, YEL], [118, 96, TEAL], [58, 150, PINK], [104, 146, BLUE]];
      g.strokeStyle = O; g.lineWidth = 2.5;
      for (const [x, y] of bs) {
        g.beginPath(); g.moveTo(tie[0], tie[1]);
        for (let i = 1; i <= 8; i++) { const p = i / 8, q = (i - 0.5) / 8, w = (i % 2 ? 4 : -4); g.quadraticCurveTo(lerp(tie[0], x, q) + w, lerp(tie[1], y + 36, q), lerp(tie[0], x, p), lerp(tie[1], y + 36, p)); }
        g.stroke();
      }
      for (const [x, y, c] of bs) {
        ell(g, x, y, 25, 30); g.fillStyle = c; g.fill();
        g.save(); ell(g, x, y, 25, 30); g.clip(); ell(g, x + 10, y + 14, 22, 20); g.fillStyle = A.shade(c, -0.12); g.fill(); g.restore();
        ell(g, x - 9, y - 11, 5, 9, 0.5); g.fillStyle = A.shade(c, 0.55); g.fill();
        ell(g, x, y, 25, 30); fs(g, null, 4.5);
        g.beginPath(); g.moveTo(x - 6, y + 36); g.lineTo(x + 6, y + 36); g.lineTo(x, y + 28); g.closePath(); fs(g, c, 2.5);
      }
      // the sandbag
      const bag = () => { g.beginPath(); g.moveTo(72, 296); g.bezierCurveTo(58, 300, 56, 322, 66, 322); g.lineTo(94, 322); g.bezierCurveTo(104, 322, 102, 300, 88, 296); g.closePath(); };
      bag(); g.fillStyle = "#d9b27c"; g.fill(); g.save(); bag(); g.clip(); ell(g, 92, 318, 14, 10); g.fillStyle = "#c39a62"; g.fill(); ell(g, 68, 306, 4, 7, 0.3); g.fillStyle = "#ead0a2"; g.fill(); g.restore(); bag(); fs(g, null, 4);
      g.beginPath(); g.moveTo(74, 296); g.lineTo(72, 288); g.lineTo(88, 288); g.lineTo(86, 296); g.closePath(); fs(g, "#d9b27c", 3);
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(80, 293); g.quadraticCurveTo(80 + sd * 10, 284, 80 + sd * 14, 290); g.quadraticCurveTo(80 + sd * 10, 298, 80, 293); g.closePath(); fs(g, CORAL, 2.6); }
      circ(g, 80, 293, 3.4); fs(g, CORAL, 2.4);
    });
  }
  function floatBalloon(c) { return bake(44, 100, (g) => { g.beginPath(); g.moveTo(22, 58); g.quadraticCurveTo(28, 76, 18, 98); g.strokeStyle = O; g.lineWidth = 2; g.stroke(); ell(g, 22, 30, 18, 23); fs(g, c, 3.5); g.beginPath(); g.moveTo(18, 54); g.lineTo(26, 54); g.lineTo(22, 50); g.closePath(); fs(g, c, 2); ell(g, 16, 22, 4, 7, 0.5); g.fillStyle = "rgba(255,255,255,.6)"; g.fill(); }); }

  // ---------- ART ROUND 2: the giant wheel you drive underneath, and a full, bustling midway ----------
  // THE GIANT WHEEL (Jaime: "drive underneath the Ferris wheel"): it stands right over the road, its two lattice legs
  // splayed either side, a "Big Wheel" banner across between them, and you drive under it while the gondolas swing round
  // overhead. Frame units: 1000 x 1000, the ground at y 1000, the hub at (500, 440), the rim radius 330 (its lowest point
  // 230 up, the lowest gondola about 90 up: still well over the karts, about 55 up). World width GW = 7800 (1 unit = 7.8
  // world; the feet 1.8 road half-widths out, the banner's bottom 120 up).
  const GW = 7800, GHUB = [500, 440], GR = 330, GG = 1000, GBY = GG - 210;
  function gwFrame() {
    return bake(1000, GG, (g) => {
      const leg = (s) => {   // a tapered lattice leg from the hub down to its foot
        const fx = 500 + s * 235, w0 = 14, w1 = 40, ax = GHUB[0] + s * 14, ay = GHUB[1] + 30;
        const P = (u, side) => { const x = lerp(ax, fx, u) + side * lerp(w0, w1, u), y = lerp(ay, GG - 40, u); return [x, y]; };
        g.lineCap = "round";
        for (const side of [-1, 1]) { g.beginPath(); const a = P(0, side), b = P(1, side); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = TEAL; g.lineWidth = 12; g.stroke(); g.strokeStyle = "rgba(255,255,255,.4)"; g.lineWidth = 3.5; g.stroke(); }
        g.beginPath();
        for (let k = 0; k < 14; k++) { const u0 = k / 14, u1 = (k + 1) / 14, a = P(u0, k % 2 ? 1 : -1), b = P(u1, k % 2 ? -1 : 1); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); }
        g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = "#8fe0d6"; g.lineWidth = 4; g.stroke();
        for (let k = 1; k < 14; k += 2) { const a = P(k / 14, -1), b = P(k / 14, 1); circ(g, a[0], a[1], 5); fs(g, YEL, 2.5); circ(g, b[0], b[1], 5); fs(g, YEL, 2.5); }
        // the foot: a coral plinth with a gold band and a little lamp
        rr(g, fx - 60, GG - 50, 120, 50, 10); fs(g, CORAL, 6); rr(g, fx - 60, GG - 50, 120, 12, [10, 10, 0, 0]); fs(g, GOLD, 4);
        for (let x = fx - 39; x <= fx + 39; x += 26) { circ(g, x, GG - 18, 5); fs(g, CREAM, 2.5); }
      };
      shadow(g, 500, GG - 4, 400, 8);
      leg(-1); leg(1);
      // the ticket booth at the left foot, a flower planter at the right
      const T0 = GG - 140;
      rr(g, 40, T0, 120, 136, [16, 16, 4, 4]); fs(g, WALL, 6);
      valance(g, 30, T0 - 26, 140, 30, 4, [CORAL, CREAM, CORAL], 5);
      rr(g, 60, T0 + 30, 80, 46, 8); fs(g, BLUE, 4.5); rr(g, 56, T0 + 90, 88, 18, 5); fs(g, YEL, 4);
      sign(g, "Tickets", 100, T0 - 42, 26, CREAM);
      rr(g, 848, GG - 60, 120, 56, 12); fs(g, WOOD, 5);
      for (const [x, y, c] of [[868, GG - 72, CORAL], [896, GG - 84, YEL], [924, GG - 74, PINK], [950, GG - 68, TEAL]]) { circ(g, x, y, 15); fs(g, c, 3.5); circ(g, x, y, 5); g.fillStyle = CREAM; g.fill(); }
      // the banner across between the legs, high over the road
      const by = GBY;
      rr(g, 288, by - 6, 424, 22, 8); fs(g, GOLD, 5);
      rr(g, 320, by + 12, 360, 62, 22); fs(g, CREAM, 7);
      valance(g, 320, by + 68, 360, 18, 8, [CORAL, TEAL, YEL], 4);
      sign(g, "Big Wheel", 500, by + 43, 42, CORAL);
      for (const x of [344, 656]) { A.star(g, x, by + 43, 12, 5); fs(g, YEL, 3); }
      // the hub: a big gold star medallion (the clock face is drawn live on it)
      circ(g, GHUB[0], GHUB[1], 64); fs(g, CORAL, 8);
      for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; circ(g, GHUB[0] + Math.cos(a) * 53, GHUB[1] + Math.sin(a) * 53, 4.5); fs(g, YEL, 2); }
    }, 1.4);
  }
  function gwRim() {   // the giant rim: double rails with lattice between, sixteen spoke pairs, gold bosses (turns per frame)
    return bake(720, 720, (g) => {
      g.translate(360, 360);
      for (let i = 0; i < 16; i++) {
        const a = i * Math.PI / 8;
        for (const d of [-0.03, 0.03]) { g.beginPath(); g.moveTo(Math.cos(a) * 40, Math.sin(a) * 40); g.lineTo(Math.cos(a + d) * GR, Math.sin(a + d) * GR); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = CREAM; g.lineWidth = 4; g.stroke(); }
      }
      const R2 = GR - 50;
      g.beginPath(); for (let i = 0; i < 64; i++) { const a0 = i * Math.PI / 32, a1 = (i + 1) * Math.PI / 32; g.moveTo(Math.cos(a0) * GR, Math.sin(a0) * GR); g.lineTo(Math.cos(a1) * R2, Math.sin(a1) * R2); }
      g.strokeStyle = O; g.lineWidth = 7; g.stroke(); g.strokeStyle = "#ffe6a6"; g.lineWidth = 3; g.stroke();
      circ(g, 0, 0, GR); g.strokeStyle = O; g.lineWidth = 26; g.stroke(); g.strokeStyle = YEL; g.lineWidth = 15; g.stroke(); g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 4; circ(g, 0, 0, GR - 4); g.stroke();
      circ(g, 0, 0, R2); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = CORAL; g.lineWidth = 7; g.stroke();
      circ(g, 0, 0, 120); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = TEAL; g.lineWidth = 5; g.stroke();
      for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; circ(g, Math.cos(a) * R2, Math.sin(a) * R2, 9); fs(g, GOLD, 3); }
    }, 1.6);
  }
  function gwCab(col) {   // a gondola: a domed roof with a finial, a cream car with a lit window, a scalloped trim (120 x 150)
    return bake(120, 150, (g) => {
      g.beginPath(); g.moveTo(60, 4); g.lineTo(60, 34); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); circ(g, 60, 8, 6); fs(g, GOLD, 3);
      g.beginPath(); g.moveTo(12, 58); g.quadraticCurveTo(60, 14, 108, 58); g.closePath(); fs(g, col, 5);
      for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(20 + i * 20, 58, 10, 0, Math.PI); g.closePath(); fs(g, i % 2 ? CREAM : col, 3.5); }
      rr(g, 18, 66, 84, 74, [6, 6, 24, 24]); fs(g, CREAM, 5);
      rr(g, 28, 76, 64, 30, 8); fs(g, "#fff3b0", 4); g.beginPath(); g.moveTo(60, 78); g.lineTo(60, 104); g.strokeStyle = O; g.lineWidth = 3; g.stroke();
      rr(g, 18, 112, 84, 14, 4); fs(g, col, 3.5);
      A.star(g, 60, 132, 6, 2.6); fs(g, YEL, 2);
    });
  }
  // the midway: a long row of game booths side by side under a bunting canopy, lamp posts between them, balloon bunches
  // tied to the posts, prizes hanging, lights along the eaves (three variants, 1100 x 460, world 3600)
  function midway(v) {
    seed = 31 + v * 17;
    return bake(1100, 460, (g) => {
      shadow(g, 550, 452, 540, 9);
      const cols = [[CORAL, TEAL, YEL], [TEAL, PINK, BLUE], [YEL, CORAL, MINT], [PINK, YEL, TEAL], [BLUE, MINT, CORAL], [MINT, CORAL, PINK]][v];
      for (let b = 0; b < 3; b++) {
        const x = 30 + b * 350, w = 320, c = cols[b];
        rr(g, x + 10, 150, 16, 290, 5); fs(g, c, 4.5); rr(g, x + w - 26, 150, 16, 290, 5); fs(g, c, 4.5);
        rr(g, x + 26, 170, w - 52, 180, 4); fs(g, [WALL, "#e7f6ff", "#fff0f4"][b], 5);
        // what's on the back wall: prizes, targets or bottles
        if ((b + v) % 3 === 0) for (let k = 0; k < 5; k++) plush(g, k % 4, x + 60 + k * 50, 230, 0.9);
        else if ((b + v) % 3 === 1) for (let k = 0; k < 4; k++) { const cx = x + 80 + k * 54, cy = 250; circ(g, cx, cy, 22); fs(g, CREAM, 4); circ(g, cx, cy, 14); fs(g, CORAL, 3); circ(g, cx, cy, 6); fs(g, CREAM, 2.5); }
        else for (let k = 0; k < 6; k++) { const cx = x + 70 + k * 36; rr(g, cx - 9, 262 - (k % 2) * 4, 18, 48, [6, 6, 3, 3]); fs(g, [TEAL, YEL, PINK][k % 3], 3.5); rr(g, cx - 4, 248 - (k % 2) * 4, 8, 16, 3); fs(g, CREAM, 2.5); }
        rr(g, x + 6, 330, w - 12, 100, 10); fs(g, c, 6); rr(g, x + 6, 330, w - 12, 18, [10, 10, 0, 0]); fs(g, CREAM, 4.5);
        for (let k = 0; k < 4; k++) { A.star(g, x + 60 + k * 66, 392, 12, 5); fs(g, CREAM, 3); }
        // a peaked canopy with a scalloped valance and a little flag
        // (audit 2026-12-25: stamped rows) the canopy differs booth to booth: a peak, an onion dome, or a low scalloped awning
        const cv = (b * 2 + v) % 3, top = cv === 0 ? 84 : cv === 1 ? 70 : 118;
        const can = () => { g.beginPath(); g.moveTo(x - 6, 150);
          if (cv === 0) g.lineTo(x + w / 2, 84);
          else if (cv === 1) { g.bezierCurveTo(x - 6, 104, x + w / 2 - 70, 118, x + w / 2, 70); g.bezierCurveTo(x + w / 2 + 70, 118, x + w + 6, 104, x + w + 6, 150); }
          else { g.quadraticCurveTo(x + w / 2, 104, x + w + 6, 150); }
          g.lineTo(x + w + 6, 150); g.closePath(); };
        can(); fs(g, c, 6);
        g.save(); can(); g.clip(); g.fillStyle = "rgba(255,255,255,.28)"; g.fillRect(x, 60, w / 2, 100); g.fillStyle = "rgba(90,40,30,.10)"; g.fillRect(x, 138, w + 10, 14); g.restore();
        valance(g, x - 4, 146, w + 8, 18, 8, [CREAM, c, CREAM], 4.5);
        g.beginPath(); g.moveTo(x + w / 2, top); g.lineTo(x + w / 2, top - 34); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
        if (cv === 1) { circ(g, x + w / 2, top - 36, 9); fs(g, GOLD, 3.5); }
        else { g.beginPath(); g.moveTo(x + w / 2 + 2, top - 34); g.lineTo(x + w / 2 + 34, top - 26); g.lineTo(x + w / 2 + 2, top - 16); g.closePath(); fs(g, cols[(b + 1) % 3], 3); }
        for (let k = 0; k < 8; k++) { circ(g, x + 24 + k * 39, 180, 5); fs(g, k % 2 ? "#fff3b0" : CREAM, 2); }   // bulbs under the eaves
      }
      // lamp posts between the booths, a balloon bunch tied to each
      for (const x of [20, 370, 720, 1080]) {
        rr(g, x - 7, 120, 14, 330, 5); fs(g, CREAM, 4); rr(g, x - 14, 430, 28, 22, 6); fs(g, GOLD, 4);
        circ(g, x, 108, 18); fs(g, "#fff3b0", 4.5); rr(g, x - 14, 86, 28, 10, 4); fs(g, GOLD, 3.5);
        if (rnd() < 0.75) {
          const n = 4 + Math.floor(rnd() * 3);
          for (let k = 0; k < n; k++) { const bx = x + (k - (n - 1) / 2) * 22 + (rnd() - 0.5) * 8, byy = 40 + (k % 2) * 22 + rnd() * 10; g.beginPath(); g.moveTo(x, 130); g.quadraticCurveTo((x + bx) / 2, 100, bx, byy + 22); g.strokeStyle = O; g.lineWidth = 1.8; g.stroke(); ell(g, bx, byy, 15, 19); fs(g, [CORAL, YEL, TEAL, PINK, BLUE][Math.floor(rnd() * 5)], 3); ell(g, bx - 5, byy - 6, 3, 5, 0.5); g.fillStyle = "rgba(255,255,255,.6)"; g.fill(); }
        }
      }
      // the bunting canopy along the top, post to post
      for (let s2 = 0; s2 < 3; s2++) {
        const x0 = 20 + s2 * 350, x1 = x0 + 350;
        g.beginPath(); g.moveTo(x0, 96); g.quadraticCurveTo((x0 + x1) / 2, 136, x1, 96); g.strokeStyle = O; g.lineWidth = 2.5; g.stroke();
        for (let k = 1; k < 9; k++) { const p = k / 9, bx = lerp(x0, x1, p), byy = 96 + 80 * p * (1 - p); g.beginPath(); g.moveTo(bx - 11, byy); g.lineTo(bx + 11, byy); g.lineTo(bx, byy + 24); g.closePath(); fs(g, BULBS[(k + s2 + v) % BULBS.length], 2.5); }
      }
    }, 1.7);
  }
  // a hanging lantern from (x, y): a hook, a little gold roof with a knob, a lit glass body (light left, shade right,
  // a frame bar), a bottom cap and a drop (props.js lantern's parts, no halo)
  function hangLantern(g, x, y) {
    g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 12); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
    const body = () => rr(g, x - 13, y + 24, 26, 34, 5);
    body(); g.fillStyle = "#ffe48a"; g.fill();
    g.save(); body(); g.clip(); g.fillStyle = "#fff4c8"; g.fillRect(x - 13, y + 24, 9, 34); g.fillStyle = "#f4c55a"; g.fillRect(x + 5, y + 24, 8, 34); g.restore();
    g.beginPath(); g.moveTo(x, y + 26); g.lineTo(x, y + 56); g.strokeStyle = GOLDD; g.lineWidth = 2.6; g.stroke();
    body(); fs(g, null, 4);
    g.beginPath(); g.moveTo(x - 18, y + 26); g.lineTo(x - 8, y + 12); g.lineTo(x + 8, y + 12); g.lineTo(x + 18, y + 26); g.closePath(); fs(g, GOLD, 4);
    g.beginPath(); g.moveTo(x - 6, y + 15); g.lineTo(x - 12, y + 23); g.strokeStyle = GOLDL; g.lineWidth = 2.6; g.stroke();
    circ(g, x, y + 10, 4); fs(g, GOLD, 3);
    rr(g, x - 11, y + 56, 22, 8, 3); fs(g, GOLD, 3.5);
    circ(g, x, y + 68, 3.6); fs(g, GOLD, 2.5);
  }
  // (prop audit) a tall fair lamp: a thick cream post with a red candy twist on a fluted gold base, gold collars, scroll
  // arms each side with a lantern, a ball finial and a little pennant on top
  function fairLamp() {
    return bake(200, 520, (g) => {
      shadow(g, 100, 512, 50, 5);
      for (const sd of [-1, 1]) {   // the scroll arms (drawn first: they come out of the post)
        g.beginPath(); g.moveTo(100, 150); g.bezierCurveTo(100 + sd * 26, 122, 100 + sd * 52, 120, 100 + sd * 62, 136);
        g.moveTo(100, 198); g.bezierCurveTo(100 + sd * 30, 198, 100 + sd * 42, 178, 100 + sd * 32, 164); g.bezierCurveTo(100 + sd * 24, 154, 100 + sd * 14, 164, 100 + sd * 20, 172);
        g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 4.5; g.stroke();
      }
      const post = () => rr(g, 82, 118, 36, 362, 8);
      post(); g.fillStyle = CRM; g.fill();
      g.save(); post(); g.clip(); g.fillStyle = CORAL;
      for (let y = 96; y < 500; y += 46) { g.beginPath(); g.moveTo(80, y + 20); g.lineTo(120, y); g.lineTo(120, y + 16); g.lineTo(80, y + 36); g.closePath(); g.fill(); }
      g.fillStyle = "rgba(122,78,50,.13)"; g.fillRect(108, 110, 12, 380);
      g.restore(); post(); fs(g, null, 5);
      // the fluted base on a plinth
      g.beginPath(); g.moveTo(80, 476); g.lineTo(120, 476); g.quadraticCurveTo(122, 496, 138, 500); g.lineTo(62, 500); g.quadraticCurveTo(78, 496, 80, 476); g.closePath(); fs(g, GOLD, 5);
      g.beginPath(); for (const x of [90, 100, 110]) { g.moveTo(x, 482); g.lineTo(x + (x - 100) * 0.7, 496); } g.strokeStyle = GOLDD; g.lineWidth = 3; g.stroke();
      g.beginPath(); g.moveTo(84, 482); g.lineTo(78, 494); g.strokeStyle = GOLDL; g.lineWidth = 3; g.stroke();
      rr(g, 54, 498, 92, 14, 5); fs(g, CORAL, 5);
      for (const [y, w] of [[466, 50], [300, 46], [112, 50]]) { rr(g, 100 - w / 2, y, w, 14, 5); fs(g, GOLD, 4); }
      for (const sd of [-1, 1]) hangLantern(g, 100 + sd * 62, 136);
      // the top: a ball finial, a pennant on a stub of pole
      g.beginPath(); g.moveTo(100, 104); g.lineTo(100, 60); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      g.beginPath(); g.moveTo(102, 62); g.quadraticCurveTo(122, 64, 140, 72); g.quadraticCurveTo(122, 78, 102, 84); g.closePath(); fs(g, CORAL, 4);
      circ(g, 100, 104, 10); fs(g, GOLD, 4); ell(g, 96.5, 100.5, 3.4, 2.2, -0.6); g.fillStyle = GOLDL; g.fill();
      circ(g, 100, 57, 5); fs(g, GOLD, 3);
    });
  }
  // ---------- (prop audit 2026-12-28) the Bakery's cupcake stall, fair copy ----------
  // The house cupcake (house/js/props.js "cupcake": pleated liner, three-tier swirl, cherry / sprinkles / strawberry),
  // its SVG paths drawn straight into canvas with Path2D so it is the same item. base point (x, y), size = its 40-box
  // width, lw = the outline in px.
  const CUPS = [
    { l: ["#c98478", "#ad6a5f"], f: ["#f2e6c8", "#d8c8a0"], hi: "#fffaf0", top: 0, spr: 0 },
    { l: ["#8a5a3a", "#6e4630"], f: ["#8a5a3a", "#6a4430"], hi: "#b07a52", top: -1, spr: 1 },
    { l: ["#a3b58e", "#8a9c76"], f: ["#e2a69a", "#c98478"], hi: "#fffaf0", top: 1, spr: 0 },
  ];
  const CUP_P = {};
  const cupPath = (d) => CUP_P[d] || (CUP_P[d] = new Path2D(d));
  function cupcakeArt(g, v, x, y, size, lw) {
    const C = CUPS[v % 3], k = size / 40, S = 0.545, L = lw / (k * S);
    const fill = (d, c, a) => { g.globalAlpha = a || 1; g.fillStyle = c; g.fill(cupPath(d)); g.globalAlpha = 1; };
    const line = (d, c, w, a) => { g.globalAlpha = a || 1; g.strokeStyle = c; g.lineWidth = w; g.stroke(cupPath(d)); g.globalAlpha = 1; };
    g.save(); g.translate(x, y); g.scale(k, k); g.save(); g.scale(S, S);
    const LINER = "M-19,0 L-23,-24 H23 L19,0Z";
    fill(LINER, C.l[0]);
    for (let i = 1; i < 6; i += 2) { const t0 = -23 + i * 46 / 6, t1 = t0 + 46 / 6, b0 = -19 + i * 38 / 6, b1 = b0 + 38 / 6; fill(`M${t0},-23.5 L${t1},-23.5 L${b1},-.5 L${b0},-.5Z`, C.l[1], 0.55); }
    line("M-14.7,-1 L-17.3,-23 M-8.3,-1 L-9.7,-23 M-2,-1 L-2.2,-23 M4.3,-1 L4.9,-23 M10.6,-1 L12.3,-23", C.l[1], 2.2, 0.8);
    fill("M10,-23.4 H22.6 L18.8,-.6 H8.8Z", "#3a2a1a", 0.12);
    line(LINER, O, L);
    const T1 = "M-26,-24 C-30,-34 -20,-38 -14,-36 C-12,-42 12,-42 14,-36 C20,-38 30,-34 26,-24Z";
    const T2 = "M-19,-36 C-22,-45 -12,-49 -6,-46 C-2,-51 8,-50 10,-45 C18,-47 22,-40 18,-35 C8,-37 -8,-37 -19,-36Z";
    const T3 = "M-10,-46 C-12,-55 -2,-60 2,-56 C8,-58 12,-52 9,-46 C3,-47 -4,-47 -10,-46Z";
    fill(T1, C.f[0]); fill("M-26,-24 C-27,-28 -25,-30 -22,-30 C-10,-27 10,-27 22,-30 C25,-30 27,-28 26,-24Z", C.f[1], 0.8); fill("M26,-24 C30,-34 20,-38 16,-36.5 C22,-34 23,-29 20,-25Z", C.f[1], 0.8);
    line("M-21,-33 C-18,-36 -15,-36 -13,-35", C.hi, 3, 0.7); line(T1, O, L);
    fill(T2, C.f[0]); fill("M-19,-36 C-20,-39 -18,-41 -15,-40 C-5,-38 7,-38 16,-40 C19,-40 19,-37 18,-35 C8,-37 -8,-37 -19,-36Z", C.f[1], 0.8);
    line("M-15,-43 C-12,-46 -9,-46 -7,-45", C.hi, 3, 0.7); line("M-19,-36 C-22,-45 -12,-49 -6,-46 C-2,-51 8,-50 10,-45 C18,-47 22,-40 18,-35", O, L);
    fill(T3, C.f[0]); fill("M-10,-46 C-10,-48 -8,-50 -6,-49 C-1,-48 4,-48 7,-49 C9,-49 9,-47 9,-46 C3,-47 -4,-47 -10,-46Z", C.f[1], 0.8);
    line("M-6,-53 C-4,-55 -2,-55 -1,-54", C.hi, 3, 0.7); line("M2,-56 C4,-60 1,-63 -1,-62", O, L * 0.9); line("M-10,-46 C-12,-55 -2,-60 2,-56 C8,-58 12,-52 9,-46", O, L);
    if (C.spr) {
      const SC = ["#e8a33a", "#8fb8d8", "#d9574a", "#efe4cc", "#97b872", "#c98478"];
      [[-14, -30, 20], [10, -33, 140], [-2, -40, 70], [15, -42, 30], [-12, -45, 110], [4, -50, 160], [-20, -35, 60], [20, -31, 100], [2, -31, 10]].forEach(([sx, sy, a], i) => {
        const r = a * Math.PI / 180, dx = Math.cos(r) * 3, dy = Math.sin(r) * 3;
        g.beginPath(); g.moveTo(sx - dx, sy - dy); g.lineTo(sx + dx, sy + dy); g.strokeStyle = SC[i % SC.length]; g.lineWidth = 3.4; g.stroke();
      });
    }
    g.restore();
    const L2 = lw / k;
    if (C.top === 0) {   // a cherry on a stem
      line("M0,-33.6 C.4,-36 2,-37.6 4.4,-38.4", O, L2 * 1.9); line("M0,-33.6 C.4,-36 2,-37.6 4.4,-38.4", "#8a9a4a", L2 * 0.8);
      circ(g, 0, -30.6, 3.7); g.fillStyle = "#b8363c"; g.fill();
      g.save(); circ(g, 0, -30.6, 3.7); g.clip(); circ(g, 1.6, -29, 3.4); g.fillStyle = "#8e2630"; g.fill(); ell(g, -1.4, -32, 1, 0.6, -0.7); g.fillStyle = "#f0c8c0"; g.fill(); g.restore();
      circ(g, 0, -30.6, 3.7); g.strokeStyle = O; g.lineWidth = L2; g.stroke();
    } else if (C.top === 1) {   // a strawberry, tip down
      g.save(); g.translate(0, -28.4); g.scale(0.3, 0.3);
      const SB = "M0,-1 C-8,-3 -14.5,-12 -14,-21 C-13.6,-27.5 -8,-30.5 0,-28.6 C8,-30.5 13.6,-27.5 14,-21 C14.5,-12 8,-3 0,-1Z";
      fill(SB, "#c8453c"); fill("M14,-21 C14.5,-12 8,-3 0,-1 C5.5,-4.5 9.5,-11 10.4,-19.5 C10.6,-22 12,-23 14,-21Z", "#a3342f");
      for (const [sx, sy] of [[-7, -20], [0, -22], [7, -20], [-4, -13], [4, -13], [0, -7]]) { ell(g, sx, sy, 1.2, 1.8); g.fillStyle = "#ecd28a"; g.fill(); }
      line(SB, O, L2 / 0.3);
      for (const a of [-0.9, 0, 0.9]) { g.save(); g.translate(0, -28.4); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(4, -5, 0, -10); g.quadraticCurveTo(-4, -5, 0, 0); g.fillStyle = "#6e9a52"; g.fill(); g.strokeStyle = O; g.lineWidth = L2 / 0.3 * 0.8; g.stroke(); g.restore(); }
      g.restore();
    }
    g.restore();
  }
  // (prop audit) the cupcake stall: a pink scalloped awning lit on the left with a small sign, a back wall with dots, the
  // house cupcakes on a counter with a cake stand in the middle (a big cupcake on it), a cloth trim on the counter
  function cupcakeStall() {
    return bake(340, 300, (g) => {
      ell(g, 170, 292, 150, 8); g.fillStyle = "rgba(90,60,40,.13)"; g.fill();
      for (const x of [40, 286]) { rr(g, x, 90, 14, 160, 4); fs(g, "#c98a52", 5); rr(g, x + 3, 96, 4, 150, 2); g.fillStyle = "#e0a970"; g.fill(); }
      rr(g, 54, 100, 232, 96, 4); fs(g, "#d9f0e6", 4);
      for (let i = 0; i < 18; i++) { circ(g, 70 + (i % 6) * 40 + (Math.floor(i / 6) % 2) * 20, 116 + Math.floor(i / 6) * 22, 3.2); g.fillStyle = "#bfe2d2"; g.fill(); }
      // the awning
      const aw = () => { g.beginPath(); g.moveTo(20, 96); g.lineTo(60, 26); g.lineTo(280, 26); g.lineTo(320, 96); g.closePath(); };
      aw(); g.fillStyle = "#ffb3c4"; g.fill();
      g.save(); aw(); g.clip(); g.beginPath(); g.moveTo(14, 100); g.lineTo(58, 22); g.lineTo(108, 22); g.lineTo(76, 100); g.closePath(); g.fillStyle = "#ffd0da"; g.fill(); g.fillStyle = "#f497ab"; g.fillRect(0, 84, 340, 14); g.restore();
      aw(); fs(g, null, 7);
      for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(38.75 + i * 37.5, 95, 18.75, 0, Math.PI); g.closePath(); fs(g, i % 2 ? "#ffb3c4" : CRM, 5); }
      rr(g, 108, 36, 124, 36, 10); fs(g, CRM, 5);
      g.font = "600 24px Fredoka, Nunito, system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = O; g.fillText("Cupcakes", 170, 55);
      // the counter, its cloth trim
      rr(g, 30, 196, 280, 90, 10); fs(g, "#fff3e4", 7);
      rr(g, 30, 196, 280, 22, [10, 10, 0, 0]); fs(g, "#c98a52", 6);
      for (let i = 0; i < 10; i++) { g.beginPath(); g.arc(46 + i * 27.1, 218, 13.5, 0, Math.PI); g.closePath(); fs(g, "#ffb3c4", 4); }
      for (const x of [84, 256]) { A.star(g, x, 262, 10, 4.5); fs(g, GOLD, 3); }
      ell(g, 170, 262, 22, 15); fs(g, "#ffb3c4", 3.5); ell(g, 164, 257, 6, 3.5, -0.5); g.fillStyle = "#ffd0da"; g.fill();
      // the cake stand and the cupcakes
      ell(g, 170, 196, 22, 5); fs(g, "#bfe7e2", 3.5);
      rr(g, 164, 170, 12, 26, 3); fs(g, "#bfe7e2", 3.5);
      ell(g, 170, 170, 38, 7); fs(g, "#bfe7e2", 4); ell(g, 162, 168, 18, 2.5); g.fillStyle = "#e3f6f3"; g.fill();
      cupcakeArt(g, 2, 170, 170, 60, 3.6);
      [[78, 1], [122, 0], [218, 0], [262, 1]].forEach(([x, v]) => cupcakeArt(g, v, x, 196, 56, 3.6));
    });
  }
  function balloonCart() {   // a balloon seller's cart with a whole crowd of balloons tied to it
    return bake(300, 440, (g) => {
      shadow(g, 150, 432, 120, 7);
      seed = 77;
      const tie = [150, 300], B = [];
      for (let k = 0; k < 15; k++) B.push([150 + (rnd() - 0.5) * 230, 50 + rnd() * 170 + (k % 3) * 10, [CORAL, YEL, TEAL, PINK, BLUE, MINT][k % 6]]);
      B.sort((a, b) => b[1] - a[1]);
      g.strokeStyle = O; g.lineWidth = 2; for (const [x, y] of B) { g.beginPath(); g.moveTo(tie[0], tie[1]); g.quadraticCurveTo((x + tie[0]) / 2, (y + tie[1]) / 2 + 20, x, y + 26); g.stroke(); }
      for (const [x, y, c] of B) { ell(g, x, y, 22, 27); fs(g, c, 4); g.beginPath(); g.moveTo(x - 5, y + 28); g.lineTo(x + 5, y + 28); g.lineTo(x, y + 23); g.closePath(); fs(g, c, 2.5); ell(g, x - 8, y - 9, 4.5, 8, 0.5); g.fillStyle = "rgba(255,255,255,.6)"; g.fill(); }
      rr(g, 70, 300, 160, 90, 12); fs(g, CORAL, 6); rr(g, 70, 300, 160, 18, [12, 12, 0, 0]); fs(g, CREAM, 4);
      for (let k = 0; k < 3; k++) { A.star(g, 110 + k * 40, 352, 10, 4.5); fs(g, YEL, 3); }
      for (const x of [100, 200]) { circ(g, x, 400, 26); fs(g, WOOD, 6); circ(g, x, 400, 8); fs(g, GOLD, 3); }
    });
  }

  // ---------- the far view: sky, sun, clouds, soft far hills with far tents and a far big wheel turning ----------
  let sky = null, now = 0, frameId = 0;
  function bakeSky(W, H, horizon, DPR) {
    const SC = window.SCENE.parts, w = Math.max(1000, Math.round(W * 1.3)), h = Math.round(H * 0.22);
    const grad = A.bake((W + 40) * DPR, (horizon + 40) * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, (horizon + 40) * DPR);
      gr.addColorStop(0, "#5ab9f2"); gr.addColorStop(0.55, "#95d3f6"); gr.addColorStop(0.86, "#dcf1f7"); gr.addColorStop(1, "#fff3e0");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, (horizon + 40) * DPR);
    }, 1);
    const top = (x) => { const u = x / w * Math.PI * 2; return h * 0.72 - (Math.sin(u * 2 + 0.4) * 0.5 + Math.sin(u * 3 + 2.1) * 0.3 + 0.8) * h * 0.2; };
    const wx = w * 0.58, wr = h * 0.3, wy = top(wx) - wr * 1.12;
    const far = A.bake(w * DPR, h * DPR, (c) => {
      c.scale(DPR, DPR); c.lineJoin = "round"; c.lineCap = "round";
      // the far wheel's legs (the wheel itself turns per frame)
      c.strokeStyle = "rgba(122,78,50,.45)"; c.lineWidth = 2.6; c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx - wr * 0.6, top(wx) + 4); c.moveTo(wx, wy); c.lineTo(wx + wr * 0.6, top(wx) + 4); c.stroke();
      c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 6) c.lineTo(x, top(x)); c.lineTo(w, h); c.closePath(); c.fillStyle = "#c4e3c6"; c.fill();
      c.beginPath(); for (let x = -6; x <= w + 6; x += 6) c.lineTo(x, top(x)); c.strokeStyle = "rgba(122,78,50,.5)"; c.lineWidth = 2; c.stroke();
      seed = 13;
      for (let x = 30; x < w - 30; x += 30 + rnd() * 60) {   // far striped tents and little trees on the hills
        if (Math.abs(x - wx) < wr * 1.1) continue;
        const y = top(x) + h * 0.05 + rnd() * h * 0.06, r = h * (0.05 + rnd() * 0.03);
        if (rnd() < 0.55) {
          const col = ["#f4b7ac", "#a8dcd5", "#ffe6a6"][Math.floor(rnd() * 3)];
          c.beginPath(); c.moveTo(x - r, y); c.lineTo(x - r * 0.8, y - r * 0.9); c.lineTo(x, y - r * 1.9); c.lineTo(x + r * 0.8, y - r * 0.9); c.lineTo(x + r, y); c.closePath();
          c.fillStyle = col; c.fill(); c.strokeStyle = "rgba(122,78,50,.5)"; c.lineWidth = 1; c.stroke();
          c.fillStyle = "rgba(255,250,243,.8)"; c.fillRect(x - r * 0.15, y - r * 1.75, r * 0.3, r * 1.75);
        } else {   // (prop audit) a far tree clump: pointed leafy lobes in a second, deeper green (no round blob)
          const q = r * 0.95; c.beginPath(); c.moveTo(x - q, y); c.lineTo(x - q * 0.62, y - q * 1.05); c.lineTo(x - q * 0.25, y - q * 0.82); c.lineTo(x + q * 0.08, y - q * 1.85);
          c.lineTo(x + q * 0.42, y - q * 0.92); c.lineTo(x + q * 0.78, y - q * 1.2); c.lineTo(x + q, y); c.closePath(); c.fillStyle = "#94c896"; c.fill(); c.strokeStyle = "rgba(122,78,50,.45)"; c.lineWidth = 1.1; c.stroke();
        }
      }
      // a far helter-skelter
      const hx = w * 0.2, hy0 = top(hx) + 4, hw = h * 0.05;
      c.beginPath(); c.moveTo(hx - hw, hy0); c.lineTo(hx - hw * 0.6, hy0 - h * 0.42); c.lineTo(hx + hw * 0.6, hy0 - h * 0.42); c.lineTo(hx + hw, hy0); c.closePath(); c.fillStyle = "#fff6ea"; c.fill(); c.strokeStyle = "rgba(122,78,50,.5)"; c.lineWidth = 1.1; c.stroke();
      c.beginPath(); c.moveTo(hx - hw * 1.2, hy0 - h * 0.42); c.lineTo(hx, hy0 - h * 0.56); c.lineTo(hx + hw * 1.2, hy0 - h * 0.42); c.closePath(); c.fillStyle = "#a8dcd5"; c.fill(); c.stroke();
      c.strokeStyle = "#ffe6a6"; c.lineWidth = 2; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(hx - hw * 1.1, hy0 - h * (0.36 - k * 0.09)); c.lineTo(hx + hw * 1.1, hy0 - h * (0.31 - k * 0.09)); c.stroke(); }
    }, 1);
    const hh = Math.round(H * 0.1), haze = A.bake((W + 40) * DPR, hh * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, hh * DPR);
      gr.addColorStop(0, "rgba(250,246,236,0)"); gr.addColorStop(0.35, "rgba(250,246,236,.5)"); gr.addColorStop(1, "rgba(250,246,236,0)");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, hh * DPR);
    }, 1);
    let mn = h; for (let x = 0; x <= w; x += 3) mn = Math.min(mn, top(x));
    const y0 = Math.max(0, Math.floor(Math.min(mn, wy - wr) - 4) - Math.ceil(h * 0.1)), crop = A.mk(far.width, (h - y0) * DPR); crop.getContext("2d").drawImage(far, 0, -y0 * DPR);
    const fw = A.bake(120, 120, (c) => {   // the far wheel, hazy
      c.translate(60, 60); c.strokeStyle = "rgba(122,78,50,.5)";
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 54, Math.sin(a) * 54); c.lineWidth = 1.6; c.stroke(); }
      c.beginPath(); c.arc(0, 0, 54, 0, Math.PI * 2); c.lineWidth = 5; c.strokeStyle = "#ffe6a6"; c.stroke(); c.lineWidth = 1.4; c.strokeStyle = "rgba(122,78,50,.5)"; c.stroke();
      for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; c.beginPath(); c.arc(Math.cos(a) * 54, Math.sin(a) * 54, 5, 0, Math.PI * 2); c.fillStyle = ["#f4b7ac", "#a8dcd5", "#fff6ea"][i % 3]; c.fill(); c.lineWidth = 1; c.stroke(); }
    }, DPR * wr * 2 / 120);
    sky = { key: W + "x" + H + "x" + DPR, grad, far: crop, fy: y0, fh: h - y0, w, h, haze, hh, fw, wx, wy, wr, skyRows: horizon + 4,
      sun: SC.sunArt(H * 0.4 * DPR / 200), clouds: [0, 1, 2, 3].map((k) => { const cw = W * [0.1, 0.14, 0.17, 0.23][k]; return { img: SC.cloudArt(k % 2, cw * DPR / 240), w: cw }; }) };
  }
  const px = (v, DPR) => Math.round(v * DPR) / DPR;
  function drawSky(g, W, H, horizon, skyX, t, DPR) {
    now = performance.now() / 1000; frameId++;
    if (!sky || sky.key !== W + "x" + H + "x" + DPR) bakeSky(W, H, horizon, DPR);
    g.drawImage(sky.grad, -20, -20, W + 40, horizon + 40);
    const sr = H * 0.2, sunX = mod(W * 0.72 - skyX * 0.05, W * 1.6) - W * 0.3;
    g.drawImage(sky.sun, px(sunX - sr, DPR), px(horizon * 0.2 - sr, DPR), sky.sun.width / DPR, sky.sun.height / DPR);
    for (let i = 0; i < 6; i++) {
      const farC = i < 3, cl = sky.clouds[farC ? i % 2 : 2 + (i % 2)], cw = cl.w, sp = farC ? 0.05 : 0.12;
      const x = mod(i * W * 0.47 + 40 - skyX * sp + t * (farC ? 4 : 9), W + cw * 2) - cw;
      const y = horizon * (farC ? 0.14 + (i % 3) * 0.12 : 0.04 + (i % 2) * 0.2);
      g.globalAlpha = farC ? 0.9 : 1; g.drawImage(cl.img, px(x, DPR), px(y, DPR), cl.img.width / DPR, cl.img.height / DPR);
    }
    g.globalAlpha = 1;
    const hy = horizon - sky.h + 2, off = px(mod(-skyX * 0.16, sky.w), DPR);
    for (let k = -1; k <= 1; k++) {
      const ox = off + k * sky.w; if (ox > W || ox + sky.w < 0) continue;
      const cx = ox + sky.wx;   // the far wheel turning behind its hill
      if (cx > -sky.wr && cx < W + sky.wr) { g.save(); g.translate(cx, hy + sky.wy); g.rotate(now * 0.25); g.drawImage(sky.fw, -sky.wr, -sky.wr, sky.wr * 2, sky.wr * 2); g.restore(); }
      g.drawImage(sky.far, ox, hy + sky.fy, sky.w, sky.fh);
    }
    g.fillStyle = GRASS[0]; g.fillRect(-20, horizon, W + 40, H - horizon + 20);
  }
  function drawHaze(g, W, H, horizon) { if (sky) g.drawImage(sky.haze, -20, horizon - H * 0.035, W + 40, sky.hh); }

  // ---------- the road: grass, the sawdust walkway, kerbs, the belts and the turntable ----------
  const GRASS = ["#9ed870", "#93cf65"], DUST = ["#f6dcaa", "#f0d39c"], ROAD = ["#d6d0c6", "#cec8bd"],
    KERB = ["#f0574a", "#fffaf3"], VERGE = "#8ccb63", PAINT = "#fffaf3",
    BELT = ["#45aaa3", "#3fa29b"], SLAT = "#8fdad0", ARROW = "#ffc93c", ARROW_LIT = "#fff6c9";
  function poly(g, x1, y1, x2, y2, x3, y3, x4, y4, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.lineTo(x4, y4); g.closePath(); g.fill(); }
  function pair(g, x1, y1, w1, x2, y2, w2, a, b, col) {
    g.fillStyle = col; g.beginPath();
    g.moveTo(x1 - w1 * b, y1); g.lineTo(x1 - w1 * a, y1); g.lineTo(x2 - w2 * a, y2); g.lineTo(x2 - w2 * b, y2); g.closePath();
    g.moveTo(x1 + w1 * b, y1); g.lineTo(x1 + w1 * a, y1); g.lineTo(x2 + w2 * a, y2); g.lineTo(x2 + w2 * b, y2); g.closePath();
    g.fill();
  }
  let TT = null, tableSegs = null, ttFrame = -1, ttNear = 0, ttDone = true;
  function setTrack(T) {
    TT = T; tableSegs = null;
    if (T.table) { const n = Math.ceil(T.table.R * 1300 / T.SEG) + 1; tableSegs = { lo: T.table.seg - n, hi: T.table.seg + n, far: Math.floor(T.table.seg + 0.5 + T.table.R * 1300 / T.SEG) }; }
  }
  function segment(g, s, p1, p2, W, START) {
    const x1 = p1.x, y1 = p1.y, w1 = p1.w, x2 = p2.x, y2 = p2.y - 0.8, w2 = p2.w, i = s.i;
    g.fillStyle = GRASS[Math.floor(i / 5) % 2]; g.fillRect(0, y2, W, y1 - y2);
    if (s.path) pair(g, x1, y1, w1, x2, y2, w2, 1.15, 2.05, DUST[Math.floor(i / 4) % 2]);
    const o = Math.max(0.6 / Math.max(1, w1), 0.014);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.18, VERGE);
    pair(g, x1, y1, w1, x2, y2, w2, 1, 1.11, KERB[Math.floor(i / 2) % 2]);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.11 + o, SOFT);
    const startLine = i === START || i === START + 1;
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, startLine ? PAINT : ROAD[Math.floor(i / 3) % 2]);
    if (startLine) { window.SCENE.checker(g, i - START, x1, y1, w1, x2, y2, w2); return; }
    pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, PAINT);
    if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, PAINT);
    window.SCENE.marks(g, i, x1, y1, w1, x2, y2, w2);
    if (!TT) return;
    if (tableSegs && ttFrame === frameId && !ttDone && i > tableSegs.far) disc(g);   // its far pieces were too thin to draw
    const bl = TT.beltAt && TT.beltAt.get(i);
    if (bl) for (const { b, k } of bl) belt(g, b, k, x1, y1, w1, x2, y2, w2);
    if (tableSegs && i >= tableSegs.lo && i <= tableSegs.hi) turntable(g, s);
  }
  // a conveyor belt piece: the belt, slats sliding the way it pushes, rollers at each end, arrows lighting up in turn
  function belt(g, b, k, x1, y1, w1, x2, y2, w2) {
    const P = (pc, off) => [lerp(x1, x2, pc) + off * lerp(w1, w2, pc), lerp(y1, y2, pc)];
    const q = (pa, pb, xa, xb, xc, xd) => { const a = P(pa, xa), bb = P(pa, xb), c = P(pb, xc == null ? xb : xc), d = P(pb, xd == null ? xa : xd); g.moveTo(a[0], a[1]); g.lineTo(bb[0], bb[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.closePath(); };
    const e = Math.max(0.012, 0.9 / Math.max(1, w1)), X0 = Math.max(-1.12, b.x0), X1 = Math.min(1.12, b.x1);
    g.fillStyle = O; g.beginPath(); q(0, 1, X0 - e, X1 + e); g.fill();
    g.fillStyle = BELT[k % 2]; g.beginPath(); q(0, 1, X0, X1); g.fill();
    if (w1 > 6) {   // the slats: lines along the road, sliding sideways with the belt
      const sp = 0.17, off = mod(now * b.v * b.dir, sp), th = 0.03;
      g.fillStyle = SLAT; g.beginPath();
      for (let x = X0 + off; x < X1 - th; x += sp) q(0, 1, x, x + th);
      g.fill();
    }
    if (k === 0 || k === b.len - 1) {   // the rollers at each end
      const pa = k === 0 ? 0 : 0.55, pb = k === 0 ? 0.45 : 1;
      g.fillStyle = O; g.beginPath(); q(pa, pb, X0 - e, X1 + e); g.fill();
      g.fillStyle = ARROW; g.beginPath(); q(pa + 0.08, pb - 0.08, X0, X1); g.fill();
    }
    // chevrons four pieces long, pointing the way the belt pushes; they light up one after another that way
    const ck = k % 8; if (ck < 2 || ck > 5 || w1 < 3) return;
    const wid = X1 - X0, n = Math.max(1, Math.round(wid / 0.62)), lit = Math.floor(now * 3.5) % (n + 1), th = 0.075;
    for (let m = 0; m < n; m++) {
      const cx = X0 + wid * (m + 0.5) / n, order = b.dir > 0 ? m : n - 1 - m;
      const xa = (v) => (v <= 2 ? cx - b.dir * 0.13 + b.dir * 0.26 * (v / 2) : cx + b.dir * 0.13 - b.dir * 0.26 * ((v - 2) / 2));
      const va = ck - 2, vb = va + 1;
      g.fillStyle = O; g.beginPath(); q(0, 1, xa(va) - th - e, xa(va) + th + e, xa(vb) + th + e, xa(vb) - th - e); g.fill();
      g.fillStyle = order === lit ? ARROW_LIT : ARROW; g.beginPath(); q(0, 1, xa(va) - th, xa(va) + th, xa(vb) + th, xa(vb) - th); g.fill();
    }
  }
  // the carousel turntable: wedges spinning, a gold rim with bulbs going round, a hub in the middle
  const WEDGE = [CORAL, CREAM, YEL, CREAM, CORAL, CREAM, TEAL, CREAM];
  function turntable(g, s) {
    const tb = TT.table, R = tb.R, RW = 1300 / TT.SEG, om = tb.v / R, tz = tb.seg + 0.5;
    if (s._tt !== frameId) { s._tt = frameId; if (ttFrame !== frameId) { ttFrame = frameId; ttNear = s.i; ttDone = false; } }
    if (s.i === tableSegs.far) disc(g);
  }
  function disc(g) {
    if (ttDone) return; ttDone = true;
    const tb = TT.table, R = tb.R, RW = 1300 / TT.SEG, om = tb.v / R, tz = tb.seg + 0.5;
    // the whole platform at once, with the farthest piece: every point placed on the road pieces drawn this frame
    const P = (x, z) => {
      let f = tz + z * RW; if (f < ttNear) f = ttNear;
      const si = Math.floor(f), sg = TT.segs[((si % TT.N) + TT.N) % TT.N], pc = f - si, a1 = sg.p1.screen, a2 = sg.p2.screen, ww = lerp(a1.w, a2.w, pc);
      return [lerp(a1.x, a2.x, pc) + x * ww, lerp(a1.y, a2.y, pc), ww];
    };
    const ring = (r, n) => { g.beginPath(); for (let j = 0; j <= n; j++) { const a = j * Math.PI * 2 / n, p = P(Math.cos(a) * r, Math.sin(a) * r); j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.closePath(); };
    const near = P(0, -R), lw = Math.max(1, near[2] * 0.012);
    ring(R, 48); g.fillStyle = GOLD; g.fill(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    const rot = -tb.dir * om * now, nw = WEDGE.length;
    for (let j = 0; j < nw; j++) {
      const a0 = rot + j * Math.PI * 2 / nw; g.beginPath(); const c = P(0, 0); g.moveTo(c[0], c[1]);
      for (let q = 0; q <= 6; q++) { const a = a0 + q / 6 * Math.PI * 2 / nw, p = P(Math.cos(a) * R * 0.86, Math.sin(a) * R * 0.86); g.lineTo(p[0], p[1]); }
      g.closePath(); g.fillStyle = WEDGE[j]; g.fill();
    }
    ring(R * 0.86, 40); g.strokeStyle = O; g.lineWidth = lw * 0.8; g.stroke();
    ring(R * 0.16, 20); g.fillStyle = CORAL; g.fill(); g.strokeStyle = O; g.lineWidth = lw * 0.8; g.stroke();
    ring(R * 0.07, 12); g.fillStyle = YEL; g.fill();
    for (let j = 0; j < 20; j++) {   // the bulbs round the rim, going round with it
      const a = rot + j * Math.PI * 2 / 20, p = P(Math.cos(a) * R * 0.93, Math.sin(a) * R * 0.93), r = p[2] * 0.04;
      if (r < 0.8) continue;
      ell(g, p[0], p[1], r, r * 0.5); g.fillStyle = (j + Math.floor(now * 2)) % 2 ? CREAM : "#fff6c9"; g.fill(); g.strokeStyle = O; g.lineWidth = Math.max(0.6, r * 0.25); g.stroke();
    }
  }

  // ---------- moving things by the road ----------
  const clipOn = (g, clip) => { if (clip == null) return false; g.save(); g.beginPath(); g.rect(-1e5, -1e5, 2e5, clip + 1e5); g.clip(); return true; };
  const pickW = (m, w, DPR) => A.pick(m, w * DPR);
  // a chase of bulbs: a wave of lit gold ones travelling along n bulbs (at(i) gives each one's place)
  function chase(g, t, n, at, r) {
    if (r < 0.7) return;
    const head = Math.floor(t * 9);
    for (let i = 0; i < n; i++) {
      const [x, y] = at(i), lit = mod(i - head, 6) < 2;   // (prop audit) no glow halo: a lit bulb is just a pale flat one
      circ(g, x, y, r); g.fillStyle = lit ? "#fff3b0" : (i % 2 ? CORAL : TEAL); g.fill(); g.strokeStyle = O; g.lineWidth = Math.max(0.6, r * 0.3); g.stroke();
    }
  }
  function clock(g, x, y, R) {   // a round clock face with a gold rim and real hands
    if (R < 2.5) return;
    const lw = Math.max(0.8, R * 0.09);
    circ(g, x, y, R); g.fillStyle = CREAM; g.fill(); g.lineWidth = lw * 2.4; g.strokeStyle = GOLD; g.stroke(); g.lineWidth = lw; g.strokeStyle = O; g.stroke();
    if (R > 6) for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, r0 = R * (k % 3 ? 0.78 : 0.66); g.beginPath(); g.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); g.lineTo(x + Math.cos(a) * R * 0.86, y + Math.sin(a) * R * 0.86); g.stroke(); }
    const d = new Date(), mi = d.getMinutes() + d.getSeconds() / 60, hr = (d.getHours() % 12) + mi / 60;
    for (const [a, l, w] of [[hr / 12, 0.5, 1.7], [mi / 60, 0.74, 1.1]]) { const an = a * Math.PI * 2 - Math.PI / 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(an) * R * l, y + Math.sin(an) * R * l); g.lineWidth = lw * w; g.stroke(); }
    circ(g, x, y, R * 0.11); g.fillStyle = CORAL; g.fill();
  }
  function special(g, sp, sx, sy, ww, clip, t, draw, SP, DPR) {
    const k = sp.kind; if (k.charCodeAt(0) !== 102 || k[1] !== "_") return false;   // "f_..." only
    if (k === "f_gwheel") { giantWheel(g, sx, sy, ww, clip, t, SP, DPR); return true; }
    const m = SP[k]; if (!m) return true;
    const BW = m[0].width / 2, BH = m[0].height / 2, s = ww / BW;
    const X = (bx) => sx + (bx - BW / 2) * s, Y = (by) => sy - (BH - by) * s;
    if (ww < 14) { draw(m, sx, sy, ww, clip); return true; }
    if (k.startsWith("f_tent")) {
      draw(m, sx, sy, ww, clip);
      const ay = Y(30); if (ay > clip) return true;
      const pw = 80 * s, im = pickW(SP["f_pen" + (k.charCodeAt(6) - 48) + mod(Math.floor(t * 7 + sp.ph), 3)], pw, DPR);
      g.drawImage(im, X(130) - 8 * s, ay - 62 * s, pw, 64 * s);
      return true;
    }
    if (k === "f_swing") {   // the chairs fly round on their chains, swung right out
      const om = t * 1.4 + sp.ph, on = clipOn(g, clip), lw = Math.max(0.8, 3 * s);
      const chairs = (front) => {
        for (let j = 0; j < 10; j++) {
          const a = om + j * Math.PI / 5, d = Math.sin(a); if ((d >= 0) !== front) continue;
          const tx = X(300 + Math.cos(a) * 160), ty = Y(214 + d * 10), cx = X(300 + Math.cos(a) * 272), cy = Y(440 + d * 22);
          g.beginPath(); g.moveTo(tx, ty); g.lineTo(cx - 10 * s, cy); g.moveTo(tx, ty); g.lineTo(cx + 10 * s, cy); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
          const cw = 60 * s * (0.85 + 0.15 * d); g.save(); g.translate(cx, cy); g.rotate(-Math.cos(a) * 0.35); g.drawImage(pickW(SP["f_chair" + (j % 4)], cw, DPR), -cw / 2, -cw * 0.25, cw, cw); g.restore();
        }
      };
      if (Y(440) < (clip == null ? 1e9 : clip)) chairs(false);
      if (on) g.restore();
      draw(m, sx, sy, ww, clip);
      const on2 = clipOn(g, clip); if (Y(440) < (clip == null ? 1e9 : clip)) chairs(true);
      const fw = 80 * s; g.drawImage(pickW(SP["f_pen1" + mod(Math.floor(t * 7 + sp.ph), 3)], fw, DPR), X(300), Y(18) - 60 * s, fw, 64 * s);
      if (on2) g.restore();
      return true;
    }
    if (k === "f_bigtop") {   // flags flying from the peak, and a chase of bulbs round the scalloped edge
      draw(m, sx, sy, ww, clip);
      if (Y(50) > clip) return true;
      const on = clipOn(g, clip), fw = 80 * s;
      g.drawImage(pickW(SP["f_pen0" + mod(Math.floor(t * 6 + sp.x), 3)], fw, DPR), X(282) - 8 * s, Y(36) - 62 * s, fw, 64 * s);
      chase(g, t, 12, (i) => [X(44 + i * 43), Y(252)], 9 * s);
      if (on) g.restore();
      return true;
    }
    if (k === "f_helter") {   // someone sliding down the spiral on a mat, round and round
      draw(m, sx, sy, ww, clip);
      if (Y(170) > clip || ww < 24) return true;
      const on = clipOn(g, clip), u = mod(t * 0.55 + sp.x, 7), kk = Math.floor(u), f = u - kk;
      if (kk < 6) {
        const wl = 116 - kk * 4 - 30, wr = 204 + kk * 4 + 30, bx = lerp(wl, wr, f), by = 210 + kk * 108 + 60 * f + 6;
        g.save(); g.translate(X(bx), Y(by)); g.rotate(Math.atan2(60, wr - wl));
        rr(g, -22 * s, -12 * s, 44 * s, 14 * s, 6 * s); g.fillStyle = CORAL; g.fill(); g.strokeStyle = O; g.lineWidth = Math.max(0.8, 3 * s); g.stroke();
        A.star(g, 0, -5 * s, 6 * s, 2.6 * s); g.fillStyle = CREAM; g.fill(); g.restore();
      }
      chase(g, t, 6, (i) => [X(110 + i * 20), Y(120)], 7 * s);
      if (on) g.restore();
      return true;
    }
    if (k === "f_carousel") {
      draw(m, sx, sy, ww, clip);
      if (Y(190) > clip) return true;
      const on = clipOn(g, clip), om = t * 0.9;
      for (let j = 0; j < 6; j++) {
        const a = om + j * Math.PI / 3, d = Math.sin(a); if (d < -0.05) continue;
        const bx = 260 + Math.cos(a) * 200, al = clamp((d + 0.05) * 4, 0, 1), hs = 0.86 + 0.14 * d, bob = Math.sin(t * 2.4 + j * 1.7) * 20;
        g.globalAlpha = al;
        g.fillStyle = GOLD; g.strokeStyle = O; g.lineWidth = Math.max(1, 4 * s);
        g.beginPath(); g.rect(X(bx) - 4 * s, Y(196), 8 * s, (470 - 196) * s); g.fill(); g.stroke();
        const hw = 140 * s * hs, hh = 110 * s * hs, im = pickW(SP["f_horse" + (j % 2)], hw, DPR);
        g.save(); g.translate(X(bx), Y(380 + bob)); g.scale(-1, 1); g.drawImage(im, -hw / 2, -hh / 2, hw, hh); g.restore();
      }
      g.globalAlpha = 1;
      for (let j = 0; j < 14; j++) {   // bulbs going round the canopy's edge
        const a = om + j * Math.PI / 7, d = Math.sin(a); if (d < 0) continue;
        const lit = mod(j - Math.floor(t * 8), 4) < 2; circ(g, X(260 + Math.cos(a) * 236), Y(214 + d * 8), 6 * s); g.fillStyle = lit ? "#fff3b0" : j % 2 ? CREAM : "#f6d9a8"; g.fill(); g.strokeStyle = O; g.lineWidth = Math.max(0.7, 2 * s); g.stroke();
      }
      if (on) g.restore();
      return true;
    }
    if (k.startsWith("f_lights")) { draw(SP[k + mod(Math.floor(t * 1.3 + sp.ph), 2)], sx, sy, ww, clip); return true; }
    if (k === "f_balloons" || k === "f_stilts") {
      const r = Math.sin(t * (k === "f_stilts" ? 1.5 : 1.1) + sp.ph) * (k === "f_stilts" ? 0.05 : 0.04);
      const mm = k === "f_stilts" ? SP["f_stilts" + (Math.floor(t * 2.4 + sp.ph) % 2)] : m;
      g.save(); g.translate(sx, sy); g.rotate(r); draw(mm, 0, 0, ww, clip == null ? null : clip - sy); g.restore();
      return true;
    }
    draw(m, sx, sy, ww, clip);
    if (Y(60) > clip) return true;
    const on = clipOn(g, clip);
    if (k === "f_fortune") {   // the crystal ball glows, and her paws circle over it
      const pu = 0.5 + 0.5 * Math.sin(t * 2.2), tr = (7 + pu * 6) * s;   // (prop audit) a twinkle on the ball, not a glow halo
      g.globalAlpha = 0.45 + 0.55 * pu; g.drawImage(TW, X(108) - tr, Y(216) - tr, tr * 2, tr * 2); g.globalAlpha = 1;
      for (const sd of [-1, 1]) { const a = t * 2.4 + (sd > 0 ? Math.PI : 0); g.drawImage(pickW(SP.f_paw, 40 * s, DPR), X(120 + sd * 30 + Math.cos(a) * 7) - 20 * s, Y(206 + Math.sin(a) * 6) - 15 * s, 40 * s, 30 * s); }
    } else if (k === "f_ducks") {   // the ducks glide along the water
      g.save(); g.beginPath(); g.rect(X(42), Y(150), 356 * s, 84 * s); g.clip();
      const dw = 62 * s, dm = pickW(SP.f_duck, dw, DPR);
      for (let j = 0; j < 5; j++) { const bx = 30 + mod(t * 46 + j * 80, 400); g.drawImage(dm, X(bx) - dw / 2, Y(206 + Math.sin(t * 3 + j) * 2) - dw * 0.62, dw, dw * 60 / 70); }
      g.restore();
    } else if (k === "f_bonk") {   // the clowns slide along the shelf, and now and then one gets bonked
      g.save(); g.beginPath(); g.rect(X(40), Y(80), 320 * s, 134 * s); g.clip();
      const slide = Math.sin(t * 0.9 + sp.x) * 34;
      for (let j = 0; j < 3; j++) {
        const cyc = mod(t + j * 1.7 + sp.x, 5.1), fr = cyc < 0.35 ? "hit" : cyc < 1.1 ? "tipped" : "stand";
        clownAt(g, j + (sp.x > 0 ? 0 : 3), fr, X(110 + j * 90 + slide), Y(214), 96 * s);
      }
      g.restore();
    } else if (k === "f_striker") {   // the puck shoots up and rings the bell
      const c = mod(t + sp.x * 3, 3.4), up = c < 0.5 ? 1 - Math.pow(1 - c / 0.5, 2) : c < 1.4 ? 1 : c < 2 ? 1 - (c - 1.4) / 0.6 : 0, py = lerp(586, 92, up);
      if (c > 0.45 && c < 1.4) {   // (prop audit) the bell rings: two twinkles pop either side of it (no glow halo)
        const q = (c - 0.45) / 0.95, tr = (12 + q * 10) * s; g.globalAlpha = 1 - q;
        g.drawImage(TW, X(30) - tr, Y(44) - tr, tr * 2, tr * 2); g.drawImage(TW, X(140) - tr, Y(36) - tr, tr * 2, tr * 2); g.globalAlpha = 1;
      }
      rr(g, X(68), Y(py) - 10 * s, 34 * s, 20 * s, 6 * s); g.fillStyle = CORAL; g.fill(); g.strokeStyle = O; g.lineWidth = Math.max(1, 3 * s); g.stroke();
    } else if (k === "f_bandstand") {   // notes floating up
      for (let j = 0; j < 4; j++) {
        const c = mod(t * 0.45 + j * 0.25, 1), nw = 40 * s * (0.8 + c * 0.4);
        g.globalAlpha = Math.min(1, c * 5) * (1 - c); g.drawImage(pickW(SP.f_note, nw, DPR), X(150 + j * 46 + Math.sin(t * 2 + j) * 14) - nw / 2, Y(250 - c * 260) - nw, nw, nw * 1.25);
      }
      g.globalAlpha = 1;
    }
    if (on) g.restore();
    return true;
  }

  // the giant wheel over the road: the rim turning, sixteen gondolas swinging as they go round, the bulbs chasing round
  // the rim, then the legs and the banner in front, the hub's clock. It fades in from the far end of the view and fades
  // out once it's overhead (by then it's all off the top and sides of the screen), so it never pops on or off.
  function giantWheel(g, sx, sy, ww, clip, t, SP, DPR) {
    const W = g.canvas.width / DPR, r = ww / W, a = clamp((r - 0.075) / 0.06, 0, 1) * clamp((3.2 - r) / 1, 0, 1);
    if (a <= 0.01) return;
    const s = ww / 1000, X = (bx) => sx + (bx - 500) * s, Y = (by) => sy - (GG - by) * s;
    if (X(1000) < 0 || X(0) > W) return;
    const on = clipOn(g, clip); g.globalAlpha = a;
    const hx = X(GHUB[0]), hy = Y(GHUB[1]), rs = GR * s, spin = t * 0.22;
    if (hy - rs * 1.1 < (clip == null ? 1e9 : clip)) {
      g.save(); g.translate(hx, hy); g.rotate(spin); const rw = 720 * s; g.drawImage(pickW(SP.f_gwrim, rw, DPR), -rw / 2, -rw / 2, rw, rw); g.restore();
      if (ww > 40) {
        const cw = 106 * s, chh = 132 * s;
        for (let j = 0; j < 16; j++) {
          const an = spin + j * Math.PI / 8, cx = hx + Math.cos(an) * rs, cy = hy + Math.sin(an) * rs;
          if (cx < -cw || cx > W + cw || cy - chh > H0(g, DPR)) continue;
          g.save(); g.translate(cx, cy); g.rotate(Math.sin(t * 1.4 + j * 0.9) * 0.09 - Math.cos(an) * 0.04); g.drawImage(pickW(SP["f_gcab" + (j % 4)], cw, DPR), -cw / 2, -6 * s, cw, chh); g.restore();
        }
        chase(g, t, 32, (i) => { const an = spin + i * Math.PI / 16; return [hx + Math.cos(an) * rs, hy + Math.sin(an) * rs]; }, 9 * s);
      }
    }
    const fm = SP.f_gwframe; g.drawImage(pickW(fm, ww, DPR), X(0), Y(0), ww, GG * s);
    if (ww > 60) clock(g, hx, hy, 44 * s);
    if (ww > 50) chase(g, t + 0.5, 13, (i) => [X(296 + i * 34), Y(GBY + 5)], 6 * s);   // bulbs along the banner's top
    g.globalAlpha = 1; if (on) g.restore();
  }
  const H0 = (g, DPR) => g.canvas.height / DPR;

  // ---------- atmosphere over the view: balloons floating up into the sky, confetti puffs popping overhead ----------
  let fxSeed = 7; const rand = () => { fxSeed = (fxSeed * 16807) % 2147483647; return fxSeed / 2147483647; };
  const balloons = [], conf = []; let last = 0, confT = 1.5;
  const CONF = [CORAL, YEL, TEAL, PINK, BLUE, CREAM];
  function fx(g, o) {
    const tnow = performance.now(); let dt = last ? (tnow - last) / 1000 : 0; last = tnow; dt = Math.min(0.05, Math.max(0, dt));
    const W = o.W, H = o.H, hz = o.horizon, sc = H / 390;
    if (o.live) {
      while (balloons.length < 7) balloons.push({ x: rand() * W, y: hz + rand() * H * 0.15, v: (12 + rand() * 12) * sc, ph: rand() * 6, c: Math.floor(rand() * 4), s: 0.7 + rand() * 0.5 });
      for (let i = balloons.length - 1; i >= 0; i--) {
        const b = balloons[i]; b.ph += dt; b.y -= b.v * dt; b.x += (Math.sin(b.ph * 0.8) * 8 * sc - o.curve * o.speed * 60) * dt;
        if (b.y < -40 * sc || b.x < -60 || b.x > W + 60) balloons.splice(i, 1);
      }
      confT -= dt;
      if (confT <= 0) {   // a confetti puff pops somewhere up high
        confT = 2 + rand() * 1.8;
        const cx = W * (0.12 + rand() * 0.76), cy = hz * (0.25 + rand() * 0.45);
        for (let n = 0; n < 16; n++) { const a = rand() * Math.PI * 2, sp = (40 + rand() * 90) * sc; conf.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30 * sc, r: rand() * 6, vr: (rand() - 0.5) * 12, t: 0, life: 1.3 + rand() * 0.7, c: CONF[n % CONF.length], s: (3 + rand() * 3) * sc }); }
        conf.push({ star: true, x: cx, y: cy, t: 0, life: 0.45, s: 16 * sc });
      }
      for (let i = conf.length - 1; i >= 0; i--) { const p = conf[i]; p.t += dt; if (p.t > p.life) { conf.splice(i, 1); continue; } if (p.star) continue; p.vx *= Math.exp(-dt * 1.8); p.vy = p.vy * Math.exp(-dt * 1.8) + 40 * sc * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; }
    }
    for (const b of balloons) { const w = 22 * sc * b.s; g.drawImage(FLOAT[b.c], b.x - w / 2, b.y - w * 0.7, w, w * 100 / 44); }
    const m0 = g.getTransform();
    for (const p of conf) {
      const q = p.t / p.life;
      if (p.star) { const r = p.s * (0.5 + q); g.globalAlpha = 1 - q; g.drawImage(TW, p.x - r, p.y - r, r * 2, r * 2); continue; }
      g.globalAlpha = q > 0.7 ? (1 - q) / 0.3 : 1;
      g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); g.setTransform(m0);
    }
    g.globalAlpha = 1;
  }

  // ---------- the menu card's little picture ----------
  function card(w, h, SP) {
    return A.bake(w, h, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, h * 0.5); gr.addColorStop(0, "#5ab9f2"); gr.addColorStop(1, "#dcf1f7"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = "#c4e3c6"; g.beginPath(); g.moveTo(0, h * 0.5); g.quadraticCurveTo(w * 0.3, h * 0.36, w * 0.6, h * 0.46); g.quadraticCurveTo(w * 0.85, h * 0.38, w, h * 0.44); g.lineTo(w, h * 0.52); g.lineTo(0, h * 0.52); g.fill();
      g.fillStyle = GRASS[0]; g.fillRect(0, h * 0.5, w, h * 0.5);
      const fm = SP.f_gwframe[0], bw = w * 0.42, k2 = bw / 1000, bx = w * 0.66, by = h * 0.86, hx = bx + (GHUB[0] - 500) * k2, hy = by - (GG - GHUB[1]) * k2;
      g.drawImage(SP.f_gwrim[0], hx - 360 * k2, hy - 360 * k2, 720 * k2, 720 * k2);
      for (let j = 0; j < 16; j++) { const a = j * Math.PI / 8, cw = 106 * k2; g.drawImage(SP["f_gcab" + (j % 4)][0], hx + Math.cos(a) * GR * k2 - cw / 2, hy + Math.sin(a) * GR * k2, cw, cw * 1.25); }
      g.drawImage(fm, bx - bw / 2, by - GG * k2, bw, GG * k2);
      g.fillStyle = KERB[0]; g.beginPath(); g.moveTo(w * 0.44, h * 0.5); g.lineTo(w * 0.56, h * 0.5); g.lineTo(w * 0.95, h); g.lineTo(w * 0.05, h); g.fill();
      g.fillStyle = ROAD[0]; g.beginPath(); g.moveTo(w * 0.455, h * 0.5); g.lineTo(w * 0.545, h * 0.5); g.lineTo(w * 0.9, h); g.lineTo(w * 0.1, h); g.fill();
      // a belt across the road with its arrows
      g.fillStyle = O; g.beginPath(); g.moveTo(w * 0.27, h * 0.7); g.lineTo(w * 0.73, h * 0.7); g.lineTo(w * 0.8, h * 0.84); g.lineTo(w * 0.2, h * 0.84); g.closePath(); g.fill();
      g.fillStyle = BELT[0]; g.beginPath(); g.moveTo(w * 0.28, h * 0.71); g.lineTo(w * 0.72, h * 0.71); g.lineTo(w * 0.79, h * 0.83); g.lineTo(w * 0.21, h * 0.83); g.closePath(); g.fill();
      for (let m = 0; m < 3; m++) { const cx = w * (0.34 + m * 0.16); g.fillStyle = m === 2 ? ARROW_LIT : ARROW; g.strokeStyle = O; g.lineWidth = 1.2; g.beginPath(); g.moveTo(cx - w * 0.03, h * 0.72); g.lineTo(cx + w * 0.03, h * 0.77); g.lineTo(cx - w * 0.03, h * 0.82); g.lineTo(cx - w * 0.055, h * 0.82); g.lineTo(cx + w * 0.005, h * 0.77); g.lineTo(cx - w * 0.055, h * 0.72); g.closePath(); g.fill(); g.stroke(); }
      const cb = SP.f_carousel[0], cw2 = w * 0.3; g.drawImage(cb, -w * 0.02, h * 0.96 - cw2 * cb.height / cb.width, cw2, cw2 * cb.height / cb.width);
      const hm = SP.f_horse0[0], hw2 = cw2 * 0.27; g.drawImage(hm, w * 0.08, h * 0.96 - cw2 * 0.4, hw2, hw2 * hm.height / hm.width);
      const tn = SP.f_tent1[0], tw2 = w * 0.14; g.drawImage(tn, w * 0.3, h * 0.58 - tw2 * tn.height / tn.width, tw2, tw2 * tn.height / tn.width);
      for (let j = 0; j < 3; j++) g.drawImage(FLOAT[j], w * (0.18 + j * 0.3), h * (0.08 + (j % 2) * 0.08), w * 0.04, w * 0.09);
    }, 2);
  }

  let FLOAT = null, TW = null, SPR = null;
  function bakeClownThings(SP) {   // the sprites that show the clowns (baked again once the real drawings arrive)
    const M = A.mips, fresh = { f_bonk: M(bonkBooth()), f_prizes: M(prizes()), f_stilts0: M(stiltClown("cheer")), f_stilts1: M(stiltClown("stand")) };
    fresh.f_stilts = fresh.f_stilts0;
    if (clownsIn && window.SCENE && SCENE.vividAll && !/[?&]soft/.test(location.search)) SCENE.vividAll(fresh);
    Object.assign(SP, fresh);
  }
  function bakeAll(SP, WORLD_W) {
    const M = A.mips; SPR = SP;
    for (let v = 0; v < 3; v++) SP["f_tent" + v] = M(tent(v));
    [YEL, CORAL, TEAL].forEach((c, ci) => { for (let f = 0; f < 3; f++) SP["f_pen" + ci + f] = M(pennant(c, f)); });
    SP.f_bigtop = M(bigtop());
    SP.f_gwframe = M(gwFrame()); SP.f_gwrim = M(gwRim()); [CORAL, TEAL, YEL, PINK].forEach((c, i) => { SP["f_gcab" + i] = M(gwCab(c)); });
    for (let v = 0; v < 6; v++) SP["f_row" + v] = M(midway(v));
    SP.f_lamp = M(fairLamp()); SP.f_bcart = M(balloonCart());
    SP.f_carousel = M(carouselBody()); SP.f_horse0 = M(horse("#fbecd2", TEAL)); SP.f_horse1 = M(horse(WOODL, CORAL));
    SP.f_helter = M(helter()); SP.f_floss = M(stall("floss")); SP.f_apples = M(stall("apples"));
    SP.f_coconut = M(coconut()); SP.f_ducks = M(duckGallery()); SP.f_duck = M(duck()); SP.f_rings = M(ringToss());
    SP.f_striker = M(striker()); SP.f_fortune = M(fortune()); SP.f_paw = M(paw()); SP.f_bandstand = M(bandstand()); SP.f_note = M(note());
    for (let v = 0; v < 2; v++) { for (let f = 0; f < 2; f++) SP["f_lights" + v + f] = M(lights(v, f)); SP["f_lights" + v] = SP["f_lights" + v + "0"]; }
    SP.f_balloons = M(balloonSeller());
    SP.stall = M(cupcakeStall());   // (prop audit) the fair's own copy of the Bakery's stall, with the house cupcakes (put back when the world goes)
    SP.f_swing = M(swingBase()); [CORAL, TEAL, YEL, BLUE].forEach((c, i) => { SP["f_chair" + i] = M(swingChair(c)); });
    bakeClownThings(SP);
    onClowns = () => { if (SPR) bakeClownThings(SPR); };
    Object.assign(WORLD_W, { f_tent0: 1600, f_tent1: 1600, f_tent2: 1600, f_bigtop: 6200, f_carousel: 3300, f_helter: 1700, f_swing: 2600,
      f_floss: 950, f_apples: 950, f_coconut: 1200, f_ducks: 1350, f_rings: 1100, f_striker: 470, f_prizes: 1150, f_fortune: 680,
      f_bonk: 1250, f_stilts: 520, f_stilts0: 520, f_stilts1: 520, f_bandstand: 1700, f_gwheel: GW, f_row0: 3600, f_row1: 3600, f_row2: 3600, f_row3: 3600, f_row4: 3600, f_row5: 3600, f_lamp: 700, f_bcart: 900, f_lights0: 1150, f_lights1: 1150, f_lights00: 1150, f_lights01: 1150, f_lights10: 1150, f_lights11: 1150, f_balloons: 480 });
    FLOAT = [CORAL, YEL, TEAL, PINK].map(floatBalloon);
    TW = A.bake(40, 40, (g) => { tw(g, 20, 20, 17); fs(g, CREAM, 3); });
  }

  return { bake: bakeAll, setTrack, sky: drawSky, haze: drawHaze, segment, special, fx, card };
})();
