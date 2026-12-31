// Paper Plane Post: the big show when a whole neighbourhood is delivered (about 10.6 s, skippable after the grace).
// The street of six friends' houses pops up; one paper plane visits every window in turn and each lamp comes on as its
// friend gets the letter; the three planes fly past in formation (the Looper loops); letters flutter down and the
// neighbourhood's postmark stamps on. Everything is a function of the show's clock, so a skip just jumps to the end.
window.PPP_SHOW = (() => {
  "use strict";
  const ART = PPP_ART, O = ART.O, TAU = Math.PI * 2;
  const LEN = 10.6, VISIT = 0.6, STEP = 1.0, FORM = 6.7, RAIN = 8.6;
  const ease = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
  const back = (k) => { if (k <= 0) return 0; if (k >= 1) return 1; const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };

  function start(n, save, opt = {}) {
    const S = { n, t: 0, len: LEN, over: false, reduce: !!opt.reduce };
    S.plan = { visits: n.deliveries.map((_, i) => VISIT + STEP * (i + 0.85)), form: FORM, stamp: RAIN + 0.35, end: LEN - 0.4 };
    S.haptics = [[VISIT + 0.85, "medium"], [VISIT + 2.85, "light"], [VISIT + 4.85, "light"], [FORM + 0.9, "light"], [RAIN + 0.35, "medium"], [LEN - 0.3, "success"]];
    S.skip = () => { S.t = LEN; };
    S.env = Array.from({ length: 22 }, (_, i) => ({ x: ART.rnd(i * 3.1), d: 0.6 + ART.rnd(i * 7.7) * 0.6, sp: 55 + ART.rnd(i + 2) * 45, ph: ART.rnd(i + 5) * TAU, c: i % 4 }));
    return S;
  }
  function tick(S, dt) { if (S.t < LEN) S.t = Math.min(LEN, S.t + dt); }

  // the street: six houses, in one row (wide screens) or two (a phone held upright)
  function layout(S, W, H) {
    const cols = W / H > 0.95 ? 6 : 3, VW = cols * 150 + 50, s = W / VW, VH = H / s;
    const hs = S.n.deliveries.map((d, i) => {
      const row = cols === 6 ? 0 : (i < 3 ? 1 : 0), col = cols === 6 ? i : i % 3;
      const base = row ? Math.min(VH * 0.34, 250) : 0, h = 150 + ((i * 37) % 3) * 26 - (row ? 20 : 0);
      const x = 40 + col * 150 + (row ? 18 : 0);
      return { x, base, h, w: 112, i, row, d, win: { x: x + 34, y: base + h - 76, w: 44, h: 48, side: "L" } };
    });
    return { cols, VW, VH, s, hs };
  }
  function pathAt(S, Ly, t) {
    // the visiting plane: a smooth curve from window to window, one second each
    const pts = [[-60, Ly.VH * 0.55]].concat(Ly.hs.map((h) => [h.win.x + h.win.w / 2, h.win.y + h.win.h / 2])).concat([[Ly.VW + 80, Ly.VH * 0.7]]);
    const u = (t - VISIT) / STEP, i = Math.max(0, Math.min(pts.length - 2, Math.floor(u))), k = Math.max(0, Math.min(1, u - i));
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const cr = (a, b, c, d, k) => 0.5 * ((2 * b) + (-a + c) * k + (2 * a - 5 * b + 4 * c - d) * k * k + (-a + 3 * b - 3 * c + d) * k * k * k);
    const lift = Math.sin(k * Math.PI) * 60;
    const x = cr(p0[0], p1[0], p2[0], p3[0], k), y = cr(p0[1], p1[1], p2[1], p3[1], k) + lift;
    const x2 = cr(p0[0], p1[0], p2[0], p3[0], Math.min(1, k + 0.02)), y2 = cr(p0[1], p1[1], p2[1], p3[1], Math.min(1, k + 0.02)) + Math.sin(Math.min(1, k + 0.02) * Math.PI) * 60;
    return [x, y, Math.atan2(y2 - y, x2 - x)];
  }

  function draw(c, W, H, dpr, S) {
    if (!S) return;
    const t = S.t, Ly = layout(S, W, H), look = S.n.look, Lk = ART.LOOKS[look];
    c.setTransform(dpr * Ly.s, 0, 0, -dpr * Ly.s, 0, H * dpr - 40 * dpr);   // y up, the ground 40 px above the bottom
    const VW = Ly.VW, VH = Ly.VH;
    c.fillStyle = Lk.sky; c.fillRect(-20, -60, VW + 40, VH + 120);
    for (let i = 0; i < 4; i++) ART.cloud(c, ((i * 260 + t * 14) % (VW + 300)) - 150, VH * 0.6 + ART.rnd(i) * VH * 0.3, 110, Lk.cloud);
    // the back row's hill
    if (Ly.cols === 3) { const hy = Ly.hs[3].base; c.beginPath(); c.moveTo(-20, hy - 20); c.quadraticCurveTo(VW / 2, hy + 30, VW + 20, hy - 20); c.lineTo(VW + 20, 0); c.lineTo(-20, 0); c.closePath(); c.fillStyle = Lk.grass; c.fill(); c.lineWidth = 3; c.strokeStyle = O; c.stroke(); }
    // the ground
    c.fillStyle = Lk.ground; c.fillRect(-20, -60, VW + 40, 60); c.fillStyle = Lk.grass; c.fillRect(-20, -9, VW + 40, 9);
    c.beginPath(); c.moveTo(-20, 0); c.lineTo(VW + 20, 0); c.lineWidth = 3; c.strokeStyle = O; c.stroke();
    // the houses pop up, back row first
    const order = Ly.hs.slice().sort((a, b) => b.row - a.row);
    for (const h of order) {
      const k = S.reduce ? 1 : back(Math.min(1, (t - 0.05 - h.i * 0.07) / 0.45));
      if (k <= 0) continue;
      c.save(); c.translate(h.x + h.w / 2, h.base); c.scale(1, k); c.translate(-(h.x + h.w / 2), -h.base);
      const s = { k: "house", x: h.x, y: h.base, w: h.w, h: h.h, roof: "gable", rh: 46, c: (h.i % 5) + 1 };
      const vis = S.plan.visits[h.i], got = t >= vis, pop = got ? Math.min(1, (t - vis) / 0.6) : 0;
      const st = { t, pop: pop < 1 ? pop : 0, lit: got ? 1 : 0, done: true };
      ART.solid(c, s, look, h.win, t);
      ART.windowBack(c, h.win, st);
      ART.windowFriend(c, h.win, h.d.friend, st);
      ART.windowFront(c, h.win, look, st);
      if (got) {   // the letter in the window, and a sparkle over the roof for each one delivered (a star until 2026-12-30)
        const ex = h.win.x + h.win.w / 2 + 9, ey = h.win.y + 9 + Math.sin(Math.min(1, pop) * Math.PI) * 12;
        ART.rr(c, ex - 9, ey - 6, 18, 12, 2, ART.PAPER, 2.2); ART.line(c, [[ex - 8, ey + 5], [ex, ey - 1], [ex + 8, ey + 5]], O, 1.6);
        const sk = back(Math.min(1, (t - vis - 0.15) / 0.4)); if (sk > 0) sparkleAt(c, h.x + h.w / 2, h.base + h.h + 46 + 22, 13 * sk);
      }
      c.restore();
    }
    // the visiting plane and its dotted trail
    if (t > VISIT && t < VISIT + STEP * (Ly.hs.length + 1)) {
      c.fillStyle = "rgba(255,250,243,0.9)";
      for (let tt = Math.max(VISIT, t - 1.4); tt < t - 0.04; tt += 0.06) { const [x, y] = pathAt(S, Ly, tt); c.beginPath(); c.arc(x, y, 2.4, 0, TAU); c.fill(); }
      const [x, y, a] = pathAt(S, Ly, t);
      c.save(); c.translate(x, y); c.rotate(a); ART.plane(c, "looper", 50); c.restore();
    }
    // the formation: all three planes across the sky, the Looper loops in the middle
    if (t > FORM && t < FORM + 2.4) {
      const k = (t - FORM) / 2.2;
      [["dart", 0.78, 0], ["glider", 0.66, -0.06], ["looper", 0.9, -0.12]].forEach(([kind, hy, lag]) => {
        const kk = k + lag; if (kk <= 0 || kk >= 1.1) return;
        let x = -80 + (VW + 160) * kk, y = VH * hy + Math.sin(kk * 6) * 10, a = Math.cos(kk * 6) * 0.12;
        if (kind === "looper" && kk > 0.4 && kk < 0.62) { const q = (kk - 0.4) / 0.22, ang = q * TAU; x = -80 + (VW + 160) * 0.4 + Math.sin(ang) * 60 + q * (VW + 160) * 0.22 * 0.3; y = VH * hy + 60 - Math.cos(ang) * 60; a = ang; }
        c.fillStyle = "rgba(255,250,243,0.85)";
        for (let j = 1; j < 9; j++) { c.beginPath(); c.arc(x - Math.cos(a) * j * 14, y - Math.sin(a) * j * 14, 2.2, 0, TAU); c.fill(); }
        c.save(); c.translate(x, y); c.rotate(a); ART.plane(c, kind, 56, kind === "looper" ? 1 : 0); c.restore();
      });
    }
    // letters flutter down (a fixed pool: built once, only moved)
    if (t > RAIN) {
      const k = t - RAIN;
      S.env.forEach((e, i) => {
        const tt = k - e.d * 0.6; if (tt <= 0) return;
        const x = e.x * VW + Math.sin(tt * 2 + e.ph) * 22, y = VH + 20 - tt * e.sp;
        if (y < 20) return;
        c.save(); c.translate(x, y); c.rotate(Math.sin(tt * 2.4 + e.ph) * 0.5);
        ART.rr(c, -11, -7, 22, 14, 2, ["#fffaf3", "#ffe9a8", "#d4e9f7", "#ffd6df"][e.c], 2.2); ART.line(c, [[-10, 6], [0, -1], [10, 6]], O, 1.6);
        c.restore(); void i;
      });
    }
    // the postmark stamp
    if (t > RAIN + 0.35) {
      const k = S.reduce ? 1 : Math.min(1, (t - RAIN - 0.35) / 0.35), sc = 1.5 - 0.5 * back(k);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      stamp(c, W / 2, Math.min(H * 0.3, 160), Math.min(1, W / 360) * sc, S.n, Math.min(1, k * 1.5));
    }
  }
  function sparkleAt(c, x, y, r) {   // a four-point sparkle, the same size the star was
    c.beginPath();
    for (let i = 0; i < 8; i++) { const a = Math.PI / 2 + i * Math.PI / 4, rr = i % 2 ? r * 0.3 : r * 1.1; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    c.closePath(); c.fillStyle = "#ffd166"; c.fill(); c.lineWidth = 2.6; c.strokeStyle = O; c.lineJoin = "round"; c.stroke();
  }
  // a postage stamp with a scalloped edge, the plane and the neighbourhood's name (screen space, y down)
  function stamp(c, x, y, s, n, alpha) {
    const Lk = ART.LOOKS[n.look], w = 190, h = 118;
    c.save(); c.globalAlpha = alpha; c.translate(x, y); c.scale(s, s); c.rotate(-0.06);
    c.beginPath();
    const r = 6;
    for (let i = 0; i <= 12; i++) { const px = -w / 2 + i * w / 12; i ? c.arc(px - w / 24, -h / 2, r, Math.PI, 0, true) : c.moveTo(px, -h / 2); }
    for (let i = 1; i <= 8; i++) { const py = -h / 2 + i * h / 8; c.arc(w / 2, py - h / 16, r, -Math.PI / 2, Math.PI / 2, true); }
    for (let i = 11; i >= 0; i--) { const px = -w / 2 + i * w / 12; c.arc(px + w / 24, h / 2, r, 0, Math.PI, true); }
    for (let i = 7; i >= 0; i--) { const py = -h / 2 + i * h / 8; c.arc(-w / 2, py + h / 16, r, Math.PI / 2, -Math.PI / 2, true); }
    c.closePath(); c.fillStyle = ART.PAPER; c.fill(); c.lineWidth = 3; c.strokeStyle = O; c.stroke();
    ART.rr(c, -w / 2 + 14, -h / 2 + 12, w - 28, h - 24, 6, Lk.sky, 2.6);
    c.save(); c.translate(-50, 26); c.scale(1, -1); c.rotate(0.35); ART.plane(c, "dart", 44); c.restore();
    c.fillStyle = "#d2694f"; c.font = "600 22px Fredoka, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(n.name, 0, -24);
    c.fillStyle = "#5a4636"; c.font = "500 14px Fredoka, sans-serif"; c.fillText("all delivered", 0, 0);
    // the postmark's wavy lines
    c.strokeStyle = "rgba(122,78,50,0.55)"; c.lineWidth = 2.2;
    for (let i = 0; i < 3; i++) { c.beginPath(); for (let k = 0; k <= 10; k++) { const px = -8 + k * 8, py = 22 + i * 9 + Math.sin(k * 1.4) * 3; k ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); }
    c.restore();
  }
  // the win card's picture: the same stamp as an SVG
  function stampSvg(n) {
    const Lk = ART.LOOKS[n.look];
    const plane = ART.planeSvg("dart", 70).replace(/^<svg[^>]*>|<\/svg>$/g, "");
    let edge = "M10 10";
    for (let i = 0; i < 12; i++) edge += ` a6 6 0 0 0 12 0`;
    edge = "";
    const sc = [];
    for (let i = 0; i < 13; i++) { sc.push(`<circle cx="${10 + i * 12}" cy="8" r="5" fill="#fffaf3"/>`, `<circle cx="${10 + i * 12}" cy="96" r="5" fill="#fffaf3"/>`); }
    for (let i = 0; i < 8; i++) { sc.push(`<circle cx="8" cy="${12 + i * 12}" r="5" fill="#fffaf3"/>`, `<circle cx="160" cy="${12 + i * 12}" r="5" fill="#fffaf3"/>`); }
    void edge;
    return `<svg viewBox="0 0 168 104" aria-hidden="true"><rect x="8" y="8" width="152" height="88" rx="4" fill="#ffe9a8" stroke="#7a4e32" stroke-width="3"/>${sc.join("")}` +
      `<rect x="20" y="18" width="128" height="68" rx="6" fill="${Lk.sky}" stroke="#7a4e32" stroke-width="2.6"/>` +
      `<g transform="translate(58 54) rotate(-14) scale(1.2)">${plane}</g>` +
      `<g fill="none" stroke="#7a4e32" stroke-opacity="0.5" stroke-width="2"><path d="M92 40 q6 -4 12 0 t12 0 t12 0"/><path d="M92 50 q6 -4 12 0 t12 0 t12 0"/><path d="M92 60 q6 -4 12 0 t12 0 t12 0"/></g>` +
      `<circle cx="110" cy="50" r="22" fill="none" stroke="#e0574b" stroke-width="2.6" stroke-opacity="0.8"/></svg>`;
  }
  return { start, tick, draw, stampSvg, LEN };
})();
