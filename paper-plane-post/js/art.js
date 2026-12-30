// Paper Plane Post: everything drawn on the canvas. Flat fills, one warm-brown outline (#7a4e32), round joins, no
// gradients. World units with y UP (the game sets the transform); things drawn "picture way up" (trees, friends) flip
// locally. The same kinds as physics.js shapesOf, so what you see is what the plane hits.
window.PPP_ART = (() => {
  "use strict";
  const O = "#7a4e32", PAPER = "#fffaf3";
  const TAU = Math.PI * 2;

  // ---------- the neighbourhoods' colours ----------
  const LOOKS = {
    roofs: { sky: "#cfe6f2", cloud: "#f3f9fb", far: "#b9d6e4", far2: "#a9cbdc", ground: "#d9c4a3", stone: "#c9b08c", grass: "#9fd18c",
      water: "#8ecbe0", ripple: "#bfe4ef", walls: ["#f6dcae", "#f6dcae", "#cfe5c4", "#f5cabb", "#cadcf0", "#e8d4f0"],
      roofsC: ["#d9785a", "#d9785a", "#b8708f", "#7f9db6", "#d9785a", "#8f7ab8"] },
    fair: { sky: "#fde4cc", cloud: "#fff6ec", far: "#f6cdb0", far2: "#efbf9f", ground: "#a9d68e", stone: "#93c67a", grass: "#a9d68e",
      water: "#8ecbe0", ripple: "#bfe4ef", walls: ["#fff1d8", "#fff1d8", "#cfe5c4", "#f5cabb", "#cadcf0", "#e8d4f0"],
      roofsC: ["#e8836b", "#e8836b", "#5fa8d3", "#f2b84b", "#9a7cc9", "#6dbf8e"] },
    harbour: { sky: "#d2ebf6", cloud: "#f4fafc", far: "#b4d7e6", far2: "#9fc9dc", ground: "#d5c2a4", stone: "#c3ab88", grass: "#9fd18c",
      water: "#6fb5d6", ripple: "#a9d9ee", walls: ["#f6dcae", "#f3e6cc", "#cfe5c4", "#f5cabb", "#cadcf0", "#e8d4f0"],
      roofsC: ["#d9785a", "#5f8fb3", "#b8708f", "#7f9db6", "#d9785a", "#6a9a7d"] },
  };
  const PLANE_C = {
    dart: { top: "#fffaf3", side: "#e6d8c2", line: "#e0574b" },
    glider: { top: "#d4e9f7", side: "#a8cbe6", line: "#4f86c6" },
    looper: { top: "#ffd6df", side: "#f0aebf", line: "#d0587a" },
  };

  // ---------- little helpers ----------
  function poly(c, pts, fill, lw = 3) {
    c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (lw) { c.lineWidth = lw; c.strokeStyle = O; c.stroke(); }
  }
  function rr(c, x, y, w, h, r, fill, lw = 3) {
    c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (lw) { c.lineWidth = lw; c.strokeStyle = O; c.stroke(); }
  }
  function circ(c, x, y, r, fill, lw = 3) {
    c.beginPath(); c.arc(x, y, r, 0, TAU);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (lw) { c.lineWidth = lw; c.strokeStyle = O; c.stroke(); }
  }
  function line(c, pts, col = O, lw = 3) {
    c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.lineWidth = lw; c.strokeStyle = col; c.stroke();
  }
  // a seeded wobble, so every scene looks the same each visit
  const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  // a bumpy cloud with a flat bottom (Wobble Rock's shape), drawn y up
  function cloud(c, x, y, w, col) {
    const h = w * 0.42;
    c.beginPath();
    c.moveTo(x - w / 2, y);
    c.bezierCurveTo(x - w / 2 - h * 0.3, y + h * 0.6, x - w * 0.25, y + h * 0.9, x - w * 0.12, y + h * 0.7);
    c.bezierCurveTo(x - w * 0.05, y + h * 1.25, x + w * 0.25, y + h * 1.2, x + w * 0.22, y + h * 0.66);
    c.bezierCurveTo(x + w * 0.42, y + h * 0.8, x + w / 2 + h * 0.2, y + h * 0.3, x + w / 2, y);
    c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 2.2; c.strokeStyle = O; c.stroke();
  }

  // ---------- the plane ----------
  // drawn at the origin, nose along +x, y up, `sz` units long. A paper plane seen from the side and a little above:
  // the near wing (the big triangle), the keel under it, and the centre fold. The glider's wing is broad with a
  // turned-up tip; the looper's tail flap is bent up (that's what makes it loop).
  function plane(c, kind, sz = 46, flap = 0) {
    const P = PLANE_C[kind], k = sz / 46;
    c.save(); c.scale(k, k); c.lineJoin = "round"; c.lineCap = "round";
    if (kind === "dart") {
      poly(c, [[23, 0], [-21, -8], [-17, 0]], P.side, 2.6);            // keel
      poly(c, [[23, 0], [-23, 9], [-17, 0]], P.top, 2.6);              // wing
      line(c, [[21, 0.6], [-19, 4.6]], P.line, 1.8);
    } else if (kind === "glider") {
      poly(c, [[21, -1], [-15, -9], [-11, -1]], P.side, 2.6);
      poly(c, [[21, 0], [-20, 15], [-23, 11], [-12, 0]], P.top, 2.6);
      poly(c, [[-20, 15], [-25, 21], [-23, 11]], P.side, 2.2);          // the turned-up wing tip
      line(c, [[18, 1.2], [-16, 9.5]], P.line, 1.8);
    } else {
      poly(c, [[21, -1], [-15, -9], [-11, -1]], P.side, 2.6);
      poly(c, [[21, 0], [-19, 12], [-13, 0]], P.top, 2.6);
      poly(c, [[-19, 12], [-25, 15 + flap * 4], [-21, 7], [-13, 0]], P.side, 2.2);   // the bent-up tail flap
      line(c, [[18, 1.2], [-16, 7.5]], P.line, 1.8);
    }
    c.restore();
  }

  // ---------- friends at their windows ----------
  const imgs = {};
  function friendImg(id) {
    if (imgs[id]) return imgs[id];
    const svg = (window.PPP_FRIENDS || {})[id];
    if (!svg) return null;
    const im = new Image(); im.decoding = "async";
    im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    imgs[id] = im; return im;
  }
  // the friend's drawing (viewBox -20 -40 240 290) with its top-centre at (x, y), `w` units wide, picture way up
  function friend(c, id, x, y, w) {
    const im = friendImg(id); if (!im || !im.complete || !im.naturalWidth) return;
    const s = w / 240;
    c.save(); c.translate(x, y); c.scale(s, -s); c.drawImage(im, -120, 0, 240, 290); c.restore();
  }

  // ---------- the window target ----------
  // side "L": an open window at a building's left edge, shutters swung out; "T": a skylight hatch in a flat roof.
  // state: { bob (0..1 idle), pop (0..1 the delivery hop), lit (0..1 lamp on) }
  function windowBack(c, w, st) {
    const lit = st.lit || 0;
    if (w.side === "T") {
      rr(c, w.x - 4, w.y + w.h - 6, w.w + 8, 10, 3, "#a87a52", 2.6);
      c.fillStyle = lit > 0.5 ? "#ffe08a" : "#6e4d3c"; c.fillRect(w.x, w.y + w.h - 4, w.w, 6);
      return;
    }
    c.fillStyle = lit > 0.5 ? "#ffe08a" : "#f3cf86"; c.fillRect(w.x, w.y, w.w, w.h);
    // a little lamp inside
    c.fillStyle = "#e9a55b"; c.beginPath(); c.arc(w.x + w.w - 10, w.y + w.h - 8, 5, 0, Math.PI); c.fill();
  }
  function windowFriend(c, w, id, st) {
    const fw = w.side === "T" ? w.w * 0.95 : w.w * 1.12, hop = Math.sin((st.pop || 0) * Math.PI) * 16, bob = Math.sin((st.t || 0) * 2.2) * 1.2;
    c.save();
    if (w.side === "T") {
      c.beginPath(); c.rect(w.x - 30, w.y + w.h - 2, w.w + 60, 200); c.clip();
      friend(c, id, w.x + w.w / 2, w.y + w.h + fw * 1.05 + hop + bob, fw);
    } else {
      c.beginPath(); c.rect(w.x, w.y, w.w, w.h + 2); c.clip();
      friend(c, id, w.x + w.w / 2, w.y + w.h + 4 + hop + bob - (st.pop ? 0 : 0), fw);
    }
    c.restore();
  }
  function windowFront(c, w, look, st) {
    if (w.side === "T") return;
    // frame, sill with a flower box, the two shutters swung open
    c.lineJoin = "round";
    rr(c, w.x, w.y, w.w, w.h, 2, null, 3.2);
    rr(c, w.x - 5, w.y - 8, w.w + 10, 9, 3, PAPER, 2.6);
    rr(c, w.x - 2, w.y - 20, w.w + 4, 12, 3, "#c98a55", 2.4);
    [[w.x + 8, "#ff8fa8"], [w.x + w.w / 2, "#ffd166"], [w.x + w.w - 8, "#9fd0ff"]].forEach(([fx, col], i) => {
      circ(c, fx, w.y - 4 + (i % 2), 4.2, col, 1.8); circ(c, fx, w.y - 4 + (i % 2), 1.5, "#fffaf3", 0);
    });
    const sh = (x0, dir) => { poly(c, [[x0, w.y + 2], [x0 + dir * 15, w.y - 3], [x0 + dir * 15, w.y + w.h + 3], [x0, w.y + w.h - 2]], "#7fb6c9", 2.4); line(c, [[x0 + dir * 7.5, w.y + 4], [x0 + dir * 7.5, w.y + w.h - 4]], "#5f97ab", 1.6); };
    sh(w.x - 1, -1);
    // the envelope-shaped post sign over the window: this is the house you're delivering to
    const ex = w.x + w.w / 2, ey = w.y + w.h + 22 + Math.sin((st.t || 0) * 2) * 2;
    if (!st.done) { rr(c, ex - 12, ey - 8, 24, 16, 2.5, PAPER, 2.4); line(c, [[ex - 11, ey + 7], [ex, ey - 1], [ex + 11, ey + 7]], O, 2); circ(c, ex, ey - 1, 2.6, "#e0574b", 0); }
  }

  // ---------- buildings and other solids ----------
  function houseWindows(c, x, y, w, h, look, skip) {
    const cols = Math.max(1, Math.floor((w - 20) / 46)), rows = Math.max(1, Math.floor((h - 26) / 62));
    const gx = (w - cols * 26) / (cols + 1), gy = (h - 20 - rows * 30) / (rows + 0.6);
    for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
      const wx = x + gx + q * (26 + gx), wy = y + h - gy - (r + 1) * 30 - r * gy * 0.6;
      if (skip && wx < skip.x + skip.w + 14 && wx + 26 > skip.x - 18 && wy < skip.y + skip.h + 26 && wy + 30 > skip.y - 24) continue;
      if (wy < y + 8) continue;
      rr(c, wx, wy, 26, 30, 3, "#a9d3e8", 2.4);
      line(c, [[wx + 13, wy + 2], [wx + 13, wy + 28]], O, 1.8); line(c, [[wx + 2, wy + 15], [wx + 24, wy + 15]], O, 1.8);
      rr(c, wx - 3, wy - 4, 32, 5, 2, PAPER, 1.8);
    }
  }
  function door(c, x, y, col) { rr(c, x, y, 26, 42, [10, 10, 2, 2], col, 2.6); circ(c, x + 20, y + 20, 1.8, O, 0); }
  function roofTiles(c, pts, col) {
    // scallop rows across a roof shape, clipped to it (purposeful tiles, not a background)
    c.save(); c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.clip();
    const ys = pts.map((p) => p[1]), xs = pts.map((p) => p[0]), y0 = Math.min(...ys), y1 = Math.max(...ys), x0 = Math.min(...xs), x1 = Math.max(...xs);
    c.strokeStyle = col; c.lineWidth = 2;
    for (let y = y0 + 12, r = 0; y < y1; y += 13, r++) {
      c.beginPath();
      for (let x = x0 - 10 + (r % 2) * 8; x < x1 + 10; x += 16) { c.moveTo(x, y); c.arc(x + 8, y, 8, Math.PI, 0, true); }
      c.stroke();
    }
    c.restore();
  }
  const darker = (hex, f = 0.82) => { const n = parseInt(hex.slice(1), 16); const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255; return "#" + [r, g, b].map((v) => Math.round(v * f).toString(16).padStart(2, "0")).join(""); };

  function solid(c, s, look, win, t) {
    const Lk = LOOKS[look], wall = Lk.walls[s.c || 1], roofC = Lk.roofsC[s.c || 1], y = s.y || 0;
    c.lineJoin = "round"; c.lineCap = "round";
    switch (s.k) {
      case "post": {   // the post office: where every letter starts
        rr(c, s.x, y, s.w, s.h, 2, "#e88a6a", 3);
        rr(c, s.x - 5, y + s.h, s.w + 10, 9, 2, "#c96f55", 3);
        rr(c, s.x + s.w - 46, y + s.h - 34, 36, 24, 3, PAPER, 2.4);   // the post sign: a little envelope
        line(c, [[s.x + s.w - 44, y + s.h - 12], [s.x + s.w - 28, y + s.h - 24], [s.x + s.w - 12, y + s.h - 12]], O, 2.2);
        if (s.h > 70) door(c, s.x + s.w - 40, 0, "#a9d3e8");
        houseWindows(c, s.x, y, s.w - 50, s.h - 10, look);
        return;
      }
      case "house": {
        const top = y + s.h, o = s.eave == null ? 10 : s.eave, b = s.look;
        let roof = null;
        if (s.roof === "gable" || s.roof === "point") roof = [[s.x - o, top], [s.x + s.w + o, top], [s.x + s.w / 2, top + s.rh]];
        if (s.roof === "hip") roof = [[s.x - o, top], [s.x + s.w + o, top], [s.x + s.w - s.rh * 0.8, top + s.rh], [s.x + s.rh * 0.8, top + s.rh]];
        const wallC = b === "warehouse" ? "#d98c6a" : b === "shed" ? "#9fc3d8" : b === "tent" ? PAPER : wall;
        rr(c, s.x, y, s.w, s.h, 2, wallC, 3);
        if (b === "warehouse") {
          c.strokeStyle = darker(wallC, 0.88); c.lineWidth = 2;
          for (let yy = y + 14; yy < top - 4; yy += 14) { c.beginPath(); c.moveTo(s.x + 3, yy); c.lineTo(s.x + s.w - 3, yy); c.stroke(); }
          rr(c, s.x + s.w / 2 - 30, 0, 60, 70, 3, "#a87a52", 3);
        } else if (b === "tent") {
          c.fillStyle = roofC; c.fillRect(s.x + 2, y + 2, 16, s.h - 4); c.fillRect(s.x + s.w - 18, y + 2, 16, s.h - 4);
          rr(c, s.x + s.w / 2 - 20, 0, 40, 56, [18, 18, 0, 0], darker(roofC), 2.6);
        } else if (b === "booth") {
          rr(c, s.x + 54, 40, 44, 34, 3, "#a9d3e8", 2.4);
          rr(c, s.x - 4, 34, s.w + 8, 10, 3, "#f2b84b", 2.6);
        } else if (b === "carousel") {
          for (let i = 0; i < 6; i++) { const px = s.x + 20 + i * (s.w - 40) / 5; line(c, [[px, 6], [px, top - 4]], "#e9b44c", 4); circ(c, px, 40 + (i % 2) * 14, 6, "#f5cabb", 2); }
          rr(c, s.x - 6, 0, s.w + 12, 10, 3, "#e9b44c", 2.6);
        } else {
          houseWindows(c, s.x, y, s.w, s.h, look, win);
          if (!y) door(c, s.x + s.w - 44, 0, darker(roofC, 1.05));
          if (b === "shop") { rr(c, s.x + 60, 60, 80, 14, 3, "#5fa8d3", 2.4); }
        }
        if (roof) { poly(c, roof, roofC, 3); roofTiles(c, roof, darker(roofC, 0.86)); poly(c, roof, null, 3); }
        if (s.roof === "point") { line(c, [[s.x + s.w / 2, top + s.rh], [s.x + s.w / 2, top + s.rh + 22]], O, 2.6); poly(c, [[s.x + s.w / 2, top + s.rh + 22], [s.x + s.w / 2 + 16, top + s.rh + 17], [s.x + s.w / 2, top + s.rh + 12]], "#ffd166", 2.2); }
        if (s.roof === "flat") { rr(c, s.x - 5, top, s.w + 10, 9, 2, darker(wallC, 0.86), 3); }
        if (s.roof === "dome") {
          const n = 16, cx = s.x + s.w / 2, r = s.w / 2 + o, pts = [];
          for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; pts.push([cx + Math.cos(a) * r, top + Math.sin(a) * s.rh]); }
          poly(c, pts, roofC, 3);
          // a scalloped valance around the bottom of the canopy
          c.beginPath(); for (let x = s.x - o; x < s.x + s.w + o - 1; x += 20) { c.moveTo(x, top); c.arc(x + 10, top, 10, Math.PI, 0, false); }
          c.fillStyle = "#ffd166"; c.fill(); c.lineWidth = 2.4; c.strokeStyle = O; c.stroke();
          line(c, [[cx, top + s.rh], [cx, top + s.rh + 20]], O, 2.6); circ(c, cx, top + s.rh + 22, 5, "#ffd166", 2.2);
        }
        return;
      }
      case "box": {
        const b = s.look;
        if (b === "chimney") { rr(c, s.x, y, s.w, s.h, 1, "#c96f55", 3); rr(c, s.x - 4, y + s.h - 8, s.w + 8, 9, 2, "#a8573f", 3); return; }
        if (b === "wall") {   // a garden wall of warm stone with a cap and a climbing rose
          rr(c, s.x, y, s.w, s.h - 8, 2, "#e6d2b2", 3);
          c.strokeStyle = "#cdb38e"; c.lineWidth = 2;
          for (let yy = y + 16, r = 0; yy < y + s.h - 12; yy += 16, r++) { c.beginPath(); c.moveTo(s.x + 3, yy); c.lineTo(s.x + s.w - 3, yy); c.moveTo(s.x + (r % 2 ? 14 : 28), yy); c.lineTo(s.x + (r % 2 ? 14 : 28), yy + 16); c.stroke(); }
          rr(c, s.x - 5, y + s.h - 10, s.w + 10, 10, 3, "#d4bb95", 3);
          c.beginPath(); c.moveTo(s.x + s.w - 4, 0); c.bezierCurveTo(s.x + s.w + 8, s.h * 0.3, s.x + s.w - 14, s.h * 0.55, s.x + s.w - 2, s.h * 0.85); c.lineWidth = 3; c.strokeStyle = "#5ea94f"; c.stroke();
          [[0.3, "#ff8fa8"], [0.55, "#ffb0c0"], [0.8, "#ff8fa8"]].forEach(([k, col], i) => { const fx = s.x + s.w - 6 + (i % 2 ? 6 : -4), fy = s.h * k; circ(c, fx, fy, 5.5, col, 2); circ(c, fx, fy, 2, "#ffd166", 0); });
          return;
        }
        if (b === "hedge") {
          rr(c, s.x, y, s.w, s.h - 10, 6, "#6fb15f", 3);
          for (let yy = y + 22; yy < s.h; yy += 34) { circ(c, s.x + 8, yy, 9, "#86c46f", 0); circ(c, s.x + s.w - 12, yy + 14, 8, "#86c46f", 0); }
          c.beginPath(); for (let i = 0; i < 4; i++) { const cx = s.x + 6 + i * (s.w - 12) / 3; c.moveTo(cx + 9, s.h - 6); c.arc(cx, s.h - 6, 9, 0, Math.PI, false); }
          c.fillStyle = "#6fb15f"; c.fill(); c.lineWidth = 3; c.strokeStyle = O; c.stroke();
          return;
        }
        if (b === "stall" || b === "stall2") {
          const col = b === "stall" ? "#5fa8d3" : "#9a7cc9";
          rr(c, s.x, y, s.w, s.h * 0.55, 2, PAPER, 3);
          line(c, [[s.x + 6, y + s.h * 0.55], [s.x + 6, y + s.h - 6]], O, 3); line(c, [[s.x + s.w - 6, y + s.h * 0.55], [s.x + s.w - 6, y + s.h - 6]], O, 3);
          rr(c, s.x - 8, y + s.h - 14, s.w + 16, 14, 3, col, 3);
          c.beginPath(); for (let x = s.x - 8; x < s.x + s.w + 7; x += 16) { c.moveTo(x, y + s.h - 14); c.arc(x + 8, y + s.h - 14, 8, Math.PI, 0, false); }
          c.fillStyle = col; c.fill(); c.lineWidth = 2.4; c.strokeStyle = O; c.stroke();
          if (b === "stall") { for (let i = 0; i < 3; i++) circ(c, s.x + 22 + i * 30, y + s.h * 0.55 + 10, 8, ["#ffd166", "#ff8fa8", "#9fd0ff"][i], 2); }
          else rr(c, s.x + 70, y + 6, 50, s.h * 0.55 - 12, 3, "#ffd166", 2.4);
          return;
        }
        if (b === "caravan") {
          rr(c, s.x, y, s.w, s.h, [16, 30, 8, 8], "#f5cabb", 3);
          rr(c, s.x + 70, y + 40, 50, 38, 3, "#a9d3e8", 2.4);
          circ(c, s.x + 40, y - 4, 16, "#a87a52", 3); circ(c, s.x + 40, y - 4, 5, "#e9b44c", 2); circ(c, s.x + s.w - 40, y - 4, 16, "#a87a52", 3); circ(c, s.x + s.w - 40, y - 4, 5, "#e9b44c", 2);
          return;
        }
        if (b === "gondola") {
          line(c, [[s.x + s.w / 2, y + s.h], [s.x + s.w / 2, y + s.h + 26]], O, 4);
          rr(c, s.x, y, s.w, s.h, [10, 10, 16, 16], "#6dbf8e", 3);
          rr(c, s.x - 6, y + s.h - 10, s.w + 12, 12, 6, "#f2b84b", 3);
          return;
        }
        if (b === "crates") {
          const n = Math.round(s.h / 50), hh = s.h / n;
          for (let i = 0; i < n; i++) { const off = (i % 2) * 6 - 3; rr(c, s.x + off, y + i * hh, s.w, hh, 2, ["#c98a55", "#d9a066", "#b9794a"][i % 3], 3); line(c, [[s.x + off + 4, y + i * hh + 4], [s.x + off + s.w - 4, y + (i + 1) * hh - 4]], O, 2); }
          return;
        }
        if (b === "crane") {
          rr(c, s.x, y, s.w, s.h, 1, "#f2b84b", 3);
          c.strokeStyle = O; c.lineWidth = 2; c.beginPath();
          for (let yy = y; yy < y + s.h - 20; yy += 26) { c.moveTo(s.x, yy); c.lineTo(s.x + s.w, yy + 26); c.moveTo(s.x + s.w, yy); c.lineTo(s.x, yy + 26); }
          c.stroke(); return;
        }
        if (b === "cab") { rr(c, s.x, y, s.w, s.h, 4, "#e8836b", 3); rr(c, s.x - 4, y + s.h - 6, s.w + 8, 8, 3, "#a8573f", 3); return; }
        if (b === "arm") {
          rr(c, s.x, y, s.w, s.h, 1, "#f2b84b", 3);
          c.strokeStyle = O; c.lineWidth = 2; c.beginPath(); for (let x = s.x; x < s.x + s.w - 10; x += 22) { c.moveTo(x, y); c.lineTo(x + 11, y + s.h); c.lineTo(x + 22, y); } c.stroke();
          return;
        }
        if (b === "bridge") { rr(c, s.x, y, s.w, s.h, 2, "#c98a55", 3); line(c, [[s.x + 4, y + s.h / 2], [s.x + s.w - 4, y + s.h / 2]], darker("#c98a55"), 2); return; }
        if (b === "pier") { rr(c, s.x, y - 30, s.w, s.h + 30, 2, "#a87a52", 3); return; }
        if (b === "pier2") {
          rr(c, s.x, y + s.h - 12, s.w, 12, 2, "#c98a55", 3);
          for (let x = s.x + 10; x < s.x + s.w; x += 46) rr(c, x, y - 30, 12, s.h + 18, 2, "#a87a52", 2.6);
          return;
        }
        rr(c, s.x, y, s.w, s.h, 3, wall, 3);
        return;
      }
      case "tower": {
        const t2 = s.top || s.w * 0.7, pts = [[s.x, y], [s.x + s.w, y], [s.x + s.w / 2 + t2 / 2, y + s.h], [s.x + s.w / 2 - t2 / 2, y + s.h]];
        if (s.look === "lighthouse") {
          poly(c, pts, PAPER, 3);
          c.save(); c.beginPath(); pts.forEach(([x, yy], i) => (i ? c.lineTo(x, yy) : c.moveTo(x, yy))); c.closePath(); c.clip();
          c.fillStyle = "#e8836b"; for (let yy = y + 40; yy < y + s.h - 60; yy += 80) c.fillRect(s.x - 10, yy, s.w + 20, 40);
          c.restore(); poly(c, pts, null, 3);
          const cx = s.x + s.w / 2, top = y + s.h;
          rr(c, cx - t2 / 2 - 8, top, t2 + 16, 10, 2, "#7f9db6", 3);
          rr(c, cx - t2 / 2 + 6, top + 10, t2 - 12, 36, 4, "#ffe08a", 3);
          line(c, [[cx, top + 12], [cx, top + 44]], O, 2);
          poly(c, [[cx - t2 / 2, top + 46], [cx + t2 / 2, top + 46], [cx, top + 78]], "#e8836b", 3);
        } else {   // the helter-skelter: a tower with a slide winding round it
          poly(c, pts, "#f5cabb", 3);
          c.save(); c.beginPath(); pts.forEach(([x, yy], i) => (i ? c.lineTo(x, yy) : c.moveTo(x, yy))); c.closePath(); c.clip();
          c.strokeStyle = O; c.lineWidth = 3; c.fillStyle = "#f2b84b";
          for (let yy = y + 20; yy < y + s.h; yy += 70) { c.beginPath(); c.moveTo(s.x - 20, yy); c.lineTo(s.x + s.w + 20, yy + 34); c.lineTo(s.x + s.w + 20, yy + 48); c.lineTo(s.x - 20, yy + 14); c.closePath(); c.fill(); c.stroke(); }
          c.restore(); poly(c, pts, null, 3);
          const cx = s.x + s.w / 2, top = y + s.h;
          poly(c, [[cx - t2 / 2 - 10, top], [cx + t2 / 2 + 10, top], [cx, top + 64]], "#e8836b", 3);
          line(c, [[cx, top + 64], [cx, top + 86]], O, 2.6); poly(c, [[cx, top + 86], [cx + 16, top + 81], [cx, top + 76]], "#ffd166", 2.2);
        }
        return;
      }
      case "tree": {
        if (!window.HOUSE_TREES) { circ(c, s.x, 29 * s.s + y, 15 * s.s, "#62c07c"); return; }
        c.save(); c.translate(s.x, y); c.scale(s.s, -s.s); HOUSE_TREES.draw(c, s.kind || "oak", s.look || 0); c.restore();
        return;
      }
      case "poly": {
        if (s.look === "bigtop") {
          poly(c, s.pts, "#e8836b", 3);
          c.save(); c.beginPath(); s.pts.forEach(([x, yy], i) => (i ? c.lineTo(x, yy) : c.moveTo(x, yy))); c.closePath(); c.clip();
          c.strokeStyle = "#cf6b55"; c.lineWidth = 2.4;
          const top = s.pts[3]; for (let i = 0; i <= 6; i++) { c.beginPath(); c.moveTo(top[0], top[1]); c.lineTo(240 + i * 460 / 6, 0); c.stroke(); }
          c.restore();
          poly(c, [[440, 0], [500, 0], [470, 90]], "#7a4e32", 0);
          rr(c, 440, 0, 60, 70, [30, 30, 0, 0], "#6e4d3c", 3);
          // the scalloped trim along the eaves
          const tr = (ax, ay, bx, by) => { const n = 10; c.beginPath(); for (let i = 0; i < n; i++) { const x0 = ax + (bx - ax) * i / n, y0 = ay + (by - ay) * i / n, x1 = ax + (bx - ax) * (i + 1) / n, y1 = ay + (by - ay) * (i + 1) / n; c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 - 12, x1, y1); } c.lineWidth = 3; c.strokeStyle = "#ffd166"; c.stroke(); };
          const [, , pr, pk, pl] = s.pts; tr(pl[0], pl[1], pk[0], pk[1]); tr(pk[0], pk[1], pr[0], pr[1]);
          poly(c, s.pts, null, 3);
          return;
        }
        if (s.look === "sail") {   // a sailing boat's sail on its mast
          const [p0, p1, p2] = s.pts;
          line(c, [[p2[0], p0[1] - 10], [p2[0], p2[1] + 14]], O, 5); line(c, [[p2[0], p0[1] - 10], [p2[0], p2[1] + 14]], "#c98a55", 2);
          poly(c, s.pts, "#fbefd9", 3);
          line(c, [[p2[0] + 2, p2[1] - 30], [(p0[0] + p1[0]) / 2 + 8, p0[1] + 6]], "#e3cdb4", 2);
          poly(c, [[p2[0], p2[1] + 14], [p2[0] + 18, p2[1] + 9], [p2[0], p2[1] + 4]], "#e8836b", 2.2);
          return;
        }
        if (s.look === "rocks") {
          poly(c, s.pts, "#b7a99a", 3);
          circ(c, 600, 30, 10, "#a2968a", 0); circ(c, 760, 40, 8, "#a2968a", 0); circ(c, 700, 20, 6, "#a2968a", 0);
          return;
        }
        poly(c, s.pts, wall, 3); return;
      }
      case "boat": {
        const h = s.h || 26, hull = [[s.x, y + h], [s.x + 14, y - 4], [s.x + s.w - 10, y - 4], [s.x + s.w + 8, y + h]];
        poly(c, hull, "#5f8fb3", 3); line(c, [[s.x + 6, y + h - 9], [s.x + s.w + 3, y + h - 9]], PAPER, 3);
        rr(c, s.x + s.cx, y + h, s.cw, s.ch, [8, 8, 0, 0], PAPER, 3);
        rr(c, s.x + s.cx - 6, y + h + s.ch - 4, s.cw + 12, 8, 3, "#e8836b", 3);
        for (let i = 0; i < 2; i++) circ(c, s.x + s.cx + s.cw - 22 - i * 26, y + h + s.ch / 2, 7, "#a9d3e8", 2.4);
        return;
      }
      default: return;
    }
  }

  // ---------- deco (never touches the plane) ----------
  function deco(c, o, look, t) {
    const Lk = LOOKS[look];
    switch (o.k) {
      case "far": {   // a pale house far behind (drawn in the back layer)
        c.fillStyle = Lk.far; c.fillRect(o.x, 0, o.w, o.h);
        c.beginPath(); c.moveTo(o.x - 6, o.h); c.lineTo(o.x + o.w / 2, o.h + o.w * 0.4); c.lineTo(o.x + o.w + 6, o.h); c.closePath(); c.fillStyle = Lk.far2; c.fill();
        c.fillStyle = Lk.far2; for (let yy = 30; yy < o.h - 20; yy += 46) for (let xx = o.x + 14; xx < o.x + o.w - 20; xx += 34) c.fillRect(xx, yy, 16, 20);
        return;
      }
      case "lamp": {
        line(c, [[o.x, 0], [o.x, 92]], O, 6); line(c, [[o.x, 0], [o.x, 92]], "#5f7f95", 2.6);
        rr(c, o.x - 9, 92, 18, 20, 4, "#ffe08a", 2.6); poly(c, [[o.x - 12, 112], [o.x + 12, 112], [o.x, 124]], "#5f7f95", 2.4);
        return;
      }
      case "flowers": {
        for (let i = 0; i < 5; i++) { const fx = o.x + i * 14 - 28; line(c, [[fx, 0], [fx, 14 + (i % 2) * 6]], "#5ea94f", 2.4); circ(c, fx, 16 + (i % 2) * 6, 5, ["#ff8fa8", "#ffd166", "#b9a3e3"][i % 3], 2); }
        return;
      }
      case "pads": {
        for (let x = o.x0 + 30, i = 0; x < o.x1 - 20; x += 90 + rnd(i) * 50, i++) {
          c.beginPath(); c.ellipse(x, -6, 20, 6, 0, 0.35, TAU - 0.2); c.lineTo(x, -6); c.closePath(); c.fillStyle = "#7cc46a"; c.fill(); c.lineWidth = 2.2; c.strokeStyle = O; c.stroke();
          if (i % 2) { circ(c, x + 6, -3, 4, "#ffb8cc", 1.8); }
        }
        return;
      }
      case "line": {   // a washing line with socks and a shirt pegged on
        const sag = 22, mid = (o.x0 + o.x1) / 2;
        c.beginPath(); c.moveTo(o.x0, o.y); c.quadraticCurveTo(mid, o.y - sag * 2, o.x1, o.y); c.lineWidth = 2; c.strokeStyle = O; c.stroke();
        const yAt = (x) => { const k = (x - o.x0) / (o.x1 - o.x0); return o.y - sag * 4 * k * (1 - k); };
        [[0.25, "#ff8fa8", "sock"], [0.45, "#9fd0ff", "shirt"], [0.68, "#ffd166", "sock"]].forEach(([k, col, kind]) => {
          const x = o.x0 + (o.x1 - o.x0) * k, yy = yAt(x), sw = Math.sin(t * 2 + k * 9) * 2;
          if (kind === "sock") poly(c, [[x - 5 + sw, yy], [x + 5 + sw, yy], [x + 5 + sw, yy - 18], [x + 14 + sw, yy - 24], [x + 10 + sw, yy - 30], [x - 5 + sw, yy - 24]], col, 2.2);
          else poly(c, [[x - 16 + sw, yy], [x + 16 + sw, yy], [x + 22 + sw, yy - 10], [x + 12 + sw, yy - 12], [x + 12 + sw, yy - 32], [x - 12 + sw, yy - 32], [x - 12 + sw, yy - 12], [x - 22 + sw, yy - 10]], col, 2.2);
        });
        return;
      }
      case "bunting": {
        const sag = 18, mid = (o.x0 + o.x1) / 2;
        c.beginPath(); c.moveTo(o.x0, o.y); c.quadraticCurveTo(mid, o.y - sag * 2, o.x1, o.y); c.lineWidth = 2; c.strokeStyle = O; c.stroke();
        const n = Math.floor((o.x1 - o.x0) / 34), cols = ["#e8836b", "#ffd166", "#5fa8d3", "#6dbf8e", "#b9a3e3"];
        for (let i = 1; i < n; i++) { const k = i / n, x = o.x0 + (o.x1 - o.x0) * k, yy = o.y - sag * 4 * k * (1 - k); poly(c, [[x - 9, yy + 1], [x + 9, yy + 1], [x, yy - 18]], cols[i % 5], 2); }
        return;
      }
      case "wheel": {   // the big wheel behind everything (its gondola, if any, is a solid)
        const hub = o.hub || o.r + 40;
        c.lineWidth = 5; c.strokeStyle = O; c.beginPath(); c.moveTo(o.x - 60, 0); c.lineTo(o.x, hub); c.lineTo(o.x + 60, 0); c.stroke();
        c.lineWidth = 2.4; c.strokeStyle = "#e9b44c"; c.beginPath(); c.moveTo(o.x - 60, 0); c.lineTo(o.x, hub); c.lineTo(o.x + 60, 0); c.stroke();
        const a0 = t * 0.05;
        c.lineWidth = 2.2; c.strokeStyle = "#d69a4a";
        for (let i = 0; i < 12; i++) { const a = a0 + i * TAU / 12; c.beginPath(); c.moveTo(o.x, hub); c.lineTo(o.x + Math.cos(a) * o.r, hub + Math.sin(a) * o.r); c.stroke(); }
        c.beginPath(); c.arc(o.x, hub, o.r, 0, TAU); c.lineWidth = 6; c.strokeStyle = O; c.stroke(); c.lineWidth = 3; c.strokeStyle = "#e9b44c"; c.stroke();
        circ(c, o.x, hub, 9, "#e9b44c", 2.6);
        if (!o.hub) for (let i = 0; i < 12; i += 2) { const a = a0 + i * TAU / 12, gx = o.x + Math.cos(a) * o.r, gy = hub + Math.sin(a) * o.r; rr(c, gx - 11, gy - 22, 22, 18, 5, ["#6dbf8e", "#e8836b", "#5fa8d3"][i % 3], 2.2); }
        return;
      }
      case "flag": { line(c, [[o.x, o.y], [o.x, o.y + 30]], O, 2.6); poly(c, [[o.x, o.y + 30], [o.x + 20, o.y + 24], [o.x, o.y + 18]], "#ffd166", 2.2); return; }
      case "buoy": { const b = Math.sin(t * 1.6 + o.x) * 2; poly(c, [[o.x - 10, -4 + b], [o.x + 10, -4 + b], [o.x + 5, 22 + b], [o.x - 5, 22 + b]], "#e8836b", 2.6); rr(c, o.x - 7, 6 + b, 14, 6, 1, PAPER, 0); circ(c, o.x, 26 + b, 4, "#ffd166", 2); return; }
      case "posts": { for (let x = o.x0 + 50; x < o.x1; x += 120) rr(c, x, -40, 12, 56, 3, "#a87a52", 2.6); return; }
      case "mast": { line(c, [[o.x, 20], [o.x, o.h]], O, 5); line(c, [[o.x, 20], [o.x, o.h]], "#c98a55", 2); poly(c, [[o.x, o.h], [o.x + 24, o.h - 8], [o.x, o.h - 16]], "#ffd166", 2.2); return; }
      case "hook": { line(c, [[o.x, o.y], [o.x, o.y - 80]], O, 2); c.beginPath(); c.arc(o.x, o.y - 88, 8, -Math.PI * 0.1, Math.PI * 1.1, true); c.lineWidth = 3; c.strokeStyle = O; c.stroke(); return; }
      case "rail": { line(c, [[o.x0, o.y + 18], [o.x1, o.y + 18]], O, 3); for (let x = o.x0 + 6; x < o.x1; x += 22) line(c, [[x, o.y], [x, o.y + 18]], O, 2.4); return; }
      default: return;
    }
  }

  // ---------- wind ribbons and hoops ----------
  // a ribbon: three dashed lines along its path, flowing the way the wind blows (warm air is peach, breezes cream)
  function ribbon(c, R, t, glow) {
    const pts = R.r.pts, col = R.r.warm ? "#f6b57a" : "#fffaf3", hw = R.hw;
    c.save(); c.lineCap = "round"; c.lineJoin = "round";
    // the band, very faint, so you can see where the wind is
    const path = () => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); };
    c.globalAlpha = glow ? 0.2 : 0.12; c.lineWidth = hw * 2 + 6; c.strokeStyle = R.r.warm ? "#e8a36b" : "#7fb4cf"; path(); c.stroke();
    c.globalAlpha = glow ? 0.42 : 0.32; c.lineWidth = hw * 2; c.strokeStyle = R.r.warm ? "#ffd9b0" : "#fffaf3"; path(); c.stroke();
    c.globalAlpha = 0.9;
    [-0.55, 0, 0.55].forEach((off, j) => {
      c.beginPath();
      R.segs.forEach((g, i) => { const nx = -g.ty * hw * off, ny = g.tx * hw * off; if (!i) c.moveTo(g.ax + nx, g.ay + ny); c.lineTo(g.bx + nx, g.by + ny); });
      c.setLineDash([16, 22]); c.lineDashOffset = -t * (R.s > 700 ? 90 : 60) - j * 13;
      c.lineWidth = 4; c.strokeStyle = col; c.stroke();
    });
    c.setLineDash([]); c.restore();
  }
  // a hoop seen almost edge-on: the back half, then (after the plane) the front half
  function hoop(c, o, half, used, t) {
    const a = (o.a || 0) * Math.PI / 180, r = o.r || 30;
    c.save(); c.translate(o.x, o.y); c.rotate(a);
    const col = used ? "#ffe9a8" : o.look === "balloon" ? "#ff8fa8" : "#f6c65b";
    c.beginPath(); c.ellipse(0, 0, r * 0.32, r, 0, half === "back" ? Math.PI / 2 : -Math.PI / 2, half === "back" ? Math.PI * 1.5 : Math.PI / 2);
    c.lineWidth = 9; c.strokeStyle = O; c.stroke(); c.lineWidth = 5; c.strokeStyle = col; c.stroke();
    if (half === "front" && o.look === "balloon") {
      [[-1, "#ffd166"], [1, "#5fa8d3"]].forEach(([k, bc], i) => { const bx = 6 * k, by = r + 16 + Math.sin(t * 2 + i) * 2; line(c, [[0, r], [bx, by - 8]], O, 1.6); c.beginPath(); c.ellipse(bx, by, 7, 9, 0, 0, TAU); c.fillStyle = bc; c.fill(); c.lineWidth = 2; c.strokeStyle = O; c.stroke(); });
    }
    if (half === "front" && !used) { const k = (Math.sin(t * 4) + 1) / 2; c.globalAlpha = 0.5 + k * 0.4; c.fillStyle = "#fff3c4"; for (let i = 0; i < 3; i++) { const yy = -r + 8 + i * r * 0.8; c.beginPath(); c.arc(r * 0.32 * Math.cos(Math.asin(Math.max(-1, Math.min(1, yy / r)))), yy, 2, 0, TAU); c.fill(); } c.globalAlpha = 1; }
    c.restore();
  }

  // ---------- the whole scene ----------
  // cam: { x, y, w, h } in world units (x, y: the bottom-left corner)
  function back(c, L, cam, t) {
    const Lk = LOOKS[L.look];
    c.fillStyle = Lk.sky; c.fillRect(cam.x - 10, cam.y - 10, cam.w + 20, cam.h + 20);
    // clouds drift slowly, far back (a gentle parallax)
    for (let i = 0; i < 7; i++) {
      const px = 0.35, span = L.W + 900, base = (i * 397 + 120 + t * (6 + i)) % span - 200;
      cloud(c, cam.x + (base - cam.x * px), 330 + rnd(i) * 360, 90 + rnd(i + 9) * 70, Lk.cloud);
    }
    // a soft far skyline that moves at half speed
    c.save(); c.translate(cam.x * 0.5, 0);
    c.fillStyle = Lk.far2;
    for (let x = -400; x < L.W + 800; x += 70) {
      const h = 60 + rnd(x * 0.013) * 80;
      if (L.look === "harbour") { c.beginPath(); c.ellipse(x, 0, 90, h * 0.8, 0, Math.PI, 0, true); c.fill(); }
      else if (L.look === "fair") { c.beginPath(); c.moveTo(x - 30, 0); c.lineTo(x, h + 20); c.lineTo(x + 30, 0); c.fill(); }
      else { c.fillRect(x - 28, 0, 52, h); c.beginPath(); c.moveTo(x - 32, h); c.lineTo(x - 2, h + 26); c.lineTo(x + 28, h); c.fill(); }
    }
    c.restore();
    (L.d.deco || []).forEach((o) => { if (o.k === "far" || o.k === "wheel") deco(c, o, L.look, t); });
  }
  function ground(c, L, cam) {
    const Lk = LOOKS[L.look], x0 = cam.x - 20, x1 = cam.x + cam.w + 20;
    c.fillStyle = Lk.ground; c.fillRect(x0, cam.y - 20, x1 - x0, -cam.y + 20);
    c.fillStyle = Lk.grass; c.fillRect(x0, -9, x1 - x0, 9);
    line(c, [[x0, 0], [x1, 0]], O, 3);
    // a few stones in the bank
    c.fillStyle = Lk.stone;
    for (let x = Math.floor(x0 / 60) * 60; x < x1; x += 60) { const r = rnd(x); c.beginPath(); c.ellipse(x + r * 30, -26 - r * 20, 10 + r * 6, 5, 0, 0, TAU); c.fill(); }
    L.water.forEach(([a, b]) => {
      if (b < x0 || a > x1) return;
      c.fillStyle = Lk.water; c.fillRect(a, cam.y - 20, b - a, -cam.y + 20 - 4);
      line(c, [[a, -4], [b, -4]], O, 3); line(c, [[a, -4], [a, cam.y - 20]], O, 3); line(c, [[b, -4], [b, cam.y - 20]], O, 3);
      c.strokeStyle = Lk.ripple; c.lineWidth = 2.4; c.lineCap = "round";
      for (let x = a + 30, i = 0; x < b - 30; x += 70, i++) { const yy = -18 - (i % 3) * 14; c.beginPath(); c.moveTo(x, yy); c.quadraticCurveTo(x + 10, yy + 6, x + 20, yy); c.stroke(); }
    });
  }

  // the little picture of each plane for the picker and How to play (an SVG string)
  function planeSvg(kind, w = 54) {
    const cv = { paths: [] };
    void cv;
    const P = PLANE_C[kind];
    const S = (pts, f) => `<path d="M${pts.map((p) => p[0] + " " + (-p[1])).join(" L")} Z" fill="${f}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>`;
    const Ln = (a, b, col) => `<path d="M${a[0]} ${-a[1]} L${b[0]} ${-b[1]}" stroke="${col}" stroke-width="1.8" stroke-linecap="round"/>`;
    let body = "";
    if (kind === "dart") body = S([[23, 0], [-21, -8], [-17, 0]], P.side) + S([[23, 0], [-23, 9], [-17, 0]], P.top) + Ln([21, 0.6], [-19, 4.6], P.line);
    else if (kind === "glider") body = S([[21, -1], [-15, -9], [-11, -1]], P.side) + S([[21, 0], [-20, 15], [-23, 11], [-12, 0]], P.top) + S([[-20, 15], [-25, 21], [-23, 11]], P.side) + Ln([18, 1.2], [-16, 9.5], P.line);
    else body = S([[21, -1], [-15, -9], [-11, -1]], P.side) + S([[21, 0], [-19, 12], [-13, 0]], P.top) + S([[-19, 12], [-25, 15], [-21, 7], [-13, 0]], P.side) + Ln([18, 1.2], [-16, 7.5], P.line);
    return `<svg viewBox="-28 -25 56 38" width="${w}" height="${Math.round(w * 38 / 56)}" aria-hidden="true"><g transform="rotate(-8)">${body}</g></svg>`;
  }

  return { O, PAPER, LOOKS, PLANE_C, plane, planeSvg, friend, friendImg, windowBack, windowFriend, windowFront, solid, deco, ribbon, hoop, back, ground, cloud, poly, rr, circ, line, rnd };
})();
