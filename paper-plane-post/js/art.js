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

  // ---------- the sky's scenery (purely for looks: physics.js never sees any of it) ----------
  // Everything up here is far away, so it is drawn small and paled toward the sky colour, and it never sits where it
  // could read as something to fly around. Upper-sky things keep to a fraction of the view's height (so a tall phone
  // and a wide iPad both get a full sky) and slide sideways slower than the world (a gentle parallax).
  const fades = {};
  function fade(col, sky, k) {
    const key = col + sky + k;
    if (fades[key]) return fades[key];
    const a = parseInt(col.slice(1), 16), b = parseInt(sky.slice(1), 16), m = (s) => {
      const x = (a >> s) & 255, y = (b >> s) & 255; return Math.round(x + (y - x) * k);
    };
    return (fades[key] = "#" + ((1 << 24) | (m(16) << 16) | (m(8) << 8) | m(0)).toString(16).slice(1));
  }
  // where a thing on a parallax layer lands: base u along a repeating strip `per` wide, the layer moving at p of the
  // camera's speed, plus a drift (world units per second)
  function strip(cam, u, p, per, drift, t) {
    const m = 160, v = ((u - cam.x * p + drift * t) % per + per) % per - m;
    return cam.x + v;
  }
  // how clear a spot is of the things a player must read (wind ribbons, hoops, the window, the launch roof): 0 on top
  // of one, 1 well away. Sky scenery fades out by this, so it slides gently out of the way as the camera pans.
  const keepOut = new WeakMap();
  function clearAt(L, x, y, r) {
    let ob = keepOut.get(L);
    if (!ob) {
      ob = [];
      L.ribbons.forEach((Rb) => Rb.segs.forEach((g) => ob.push({ s: [g.ax, g.ay, g.bx, g.by], pad: Rb.hw + 26 })));
      L.hoops.forEach((h) => ob.push({ s: [h.x, h.y, h.x, h.y], pad: (h.r || 30) + 30 }));
      const w = L.d.win; ob.push({ s: [w.x - 10, w.y + w.h / 2, w.x + w.w + 10, w.y + w.h / 2], pad: w.h / 2 + 50 });
      ob.push({ s: [L.d.start[0] - 40, L.d.start[1], L.d.start[0] + 40, L.d.start[1]], pad: 70 });
      (L.d.deco || []).forEach((o) => { if (o.k === "wheel") { const hub = o.hub || o.r + 40; ob.push({ s: [o.x, hub, o.x, hub], pad: o.r + 30 }); } });
      keepOut.set(L, ob);
    }
    let a = 1;
    for (const o of ob) {
      const [ax, ay, bx, by] = o.s, dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
      const k = l2 ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2)) : 0;
      const d = Math.hypot(x - ax - dx * k, y - ay - dy * k) - o.pad - r;
      a = Math.min(a, Math.max(0, Math.min(1, d / 60)));
      if (!a) return 0;
    }
    return a;
  }
  // draw one far thing whole, at one flat strength, or not at all: never where it would sit on a ribbon, a hoop, the
  // window or the launch roof, on the sun or a near cloud's outline, or with most of it off the edge of the view
  const spots = { sun: null, clouds: [], cam: null, drawn: [] };
  function faded(c, L, x0, y0, r, base, fn, avoid) {
    const cam = spots.cam;
    if (cam && (x0 < cam.x + r * 0.2 || x0 > cam.x + cam.w - r * 0.2)) return false;
    const ok = (x, y) => {
      if (y - r < 240 || (cam && y + r > cam.y + cam.h * 0.9)) return false;   // above the far roofs, below the HUD
      if (clearAt(L, x, y, r) < 0.5) return false;
      if (spots.sun && Math.hypot(x - spots.sun[0], y - spots.sun[1]) < r + 56) return false;
      for (const [cx0, cy0, cw] of spots.clouds) if (x > cx0 - cw * 0.5 - r * 0.6 && x < cx0 + cw * 0.5 + r * 0.6 && y > cy0 - r * 0.6 && y < cy0 + cw * 0.5 + r * 0.6) return false;
      const m = spots.mark; if (m && Math.hypot(x - m[0], y - m[1]) < m[2] + r) return false;
      if (avoid && spots.drawn.some(([dx, dy, dr]) => Math.hypot(x - dx, y - dy) < dr + r + 24)) return false;   // an extra keeps off the others
      return true;
    };
    const step = cam ? cam.h * 0.11 : 60;
    for (const dy of [0, step, -step, 2 * step, -2 * step]) if (ok(x0, y0 + dy)) { c.save(); c.globalAlpha = base; fn(x0, y0 + dy); c.restore(); spots.drawn.push([x0, y0 + dy, r]); return true; }
    return false;
  }
  // a little more sky for a delivery whose sky reads bare (nits 12-29). A pale far cloud (far clouds sit behind
  // everything, like the others), and one more flying thing at the first of its spots (fractions of the view, sliding
  // at a tenth of the camera's pace) where it fits whole by the same rules as the rest. It keeps its spot while it
  // fits there, so it never hops while showing; only once that spot is no good does it look again.
  const EXTRA = {
    "roofs-3": { cloud: [0.9, 0.62, 230], k: "kite", s: 0.8, col: "#6dbf8e", at: [[0.92, 0.8], [0.9, 0.88], [0.95, 0.7], [0.78, 0.66]] },
    "fair-4": { k: "balloon", s: 1.05, cols: ["#6dbf8e", "#fff1d8"], at: [[0.24, 0.66], [0.56, 0.62], [0.16, 0.52], [0.86, 0.58], [0.4, 0.5], [0.12, 0.84]] },
  };
  const extraPick = new WeakMap();
  function extra(c, L, cam, t, Lk) {
    const e = EXTRA[L.d && L.d.id]; if (!e || !e.k) return;
    const put = (n) => {
      const [fx, fy] = e.at[n], x = cam.x * 0.9 + cam.w * fx, y = cam.y + cam.h * fy;
      return e.k === "kite"
        ? faded(c, L, x, y - 20 * e.s, 50 * e.s, 0.8, (x, y) => { c.translate(x, y + 20 * e.s); c.scale(e.s, e.s); kite(c, 0, 0, e.col, Lk.sky, t, 5); }, true)
        : faded(c, L, x, y + Math.sin(t * 0.7 + 3) * 4, 36 * e.s, 0.8, (x, y) => hotAir(c, x, y, e.s, e.cols, Lk.sky), true);
    };
    const pick = extraPick.get(L);
    if (pick != null && put(pick)) return;
    for (let n = 0; n < e.at.length; n++) if (n !== pick && put(n)) { extraPick.set(L, n); return; }
  }
  const SKY = {
    roofs: { sun: "#ffe08a", ray: "#f6c65b", balloons: [["#e8836b", "#ffd166"], ["#6dbf8e", "#fff1d8"], ["#5fa8d3", "#ffd166"]], kites: ["#e8836b", "#5fa8d3", "#ffd166"] },
    fair: { sun: "#ffd98a", ray: "#f6b57a", balloons: [["#e8836b", "#ffd166"], ["#5fa8d3", "#fff1d8"]], party: ["#e8836b", "#5fa8d3", "#ffd166", "#6dbf8e"] },
    harbour: { sun: "#ffe08a", ray: "#f6c65b", sails: ["#fff6ea", "#f7d9c4", "#fff1d8"] },
  };
  // a flat cloud far back: no outline, just a paler shape
  function farCloud(c, x, y, w, col) {
    const h = w * 0.36;
    c.beginPath(); c.moveTo(x - w / 2, y);
    c.bezierCurveTo(x - w / 2, y + h * 0.7, x - w * 0.2, y + h * 0.8, x - w * 0.12, y + h * 0.62);
    c.bezierCurveTo(x - w * 0.02, y + h * 1.2, x + w * 0.3, y + h * 1.1, x + w * 0.26, y + h * 0.55);
    c.bezierCurveTo(x + w * 0.44, y + h * 0.6, x + w / 2, y + h * 0.25, x + w / 2, y);
    c.closePath(); c.fillStyle = col; c.fill();
  }
  function sun(c, x, y, Sk, t) {
    c.save(); c.lineCap = "round";
    const r = 30, a0 = t * 0.04;
    for (let i = 0; i < 10; i++) { const a = a0 + i * TAU / 10; line(c, [[x + Math.cos(a) * (r + 9), y + Math.sin(a) * (r + 9)], [x + Math.cos(a) * (r + 19), y + Math.sin(a) * (r + 19)]], Sk.ray, 4); }
    circ(c, x, y, r, Sk.sun, 2.4);
    c.restore();
  }
  // a hot-air balloon far off: an envelope with one band, a little basket, bobbing
  function hotAir(c, x, y, s, cols, sky) {
    const a = fade(cols[0], sky, 0.25), b = fade(cols[1], sky, 0.25);
    c.save(); c.translate(x, y); c.scale(s, s);
    line(c, [[-7, -24], [-5, -34]], O, 1.6); line(c, [[7, -24], [5, -34]], O, 1.6);
    rr(c, -7, -42, 14, 9, 2, "#c98a55", 1.8);
    c.beginPath(); c.moveTo(-8, -22); c.bezierCurveTo(-30, 0, -26, 30, 0, 30); c.bezierCurveTo(26, 30, 30, 0, 8, -22); c.closePath();
    c.fillStyle = a; c.fill();
    c.save(); c.clip(); c.fillStyle = b; c.fillRect(-30, -2, 60, 10); c.beginPath(); c.ellipse(0, 4, 6, 30, 0, 0, TAU); c.fill(); c.restore();
    c.lineWidth = 2; c.strokeStyle = O; c.stroke();
    c.restore();
  }
  // a diamond kite with a bowed tail and a short string trailing down
  function kite(c, x, y, col, sky, t, i) {
    const f = fade(col, sky, 0.2), sw = Math.sin(t * 1.3 + i * 2) * 0.12;
    c.save(); c.translate(x, y); c.rotate(sw);
    c.save(); c.lineCap = "round";
    c.beginPath(); c.moveTo(0, -20); c.bezierCurveTo(-6, -40, 8, -52, 2, -70); c.lineWidth = 1.6; c.strokeStyle = O; c.stroke();
    [-34, -50].forEach((yy, k) => { const bx = k ? 4 : -2; poly(c, [[bx - 6, yy + 3], [bx + 6, yy - 3], [bx + 6, yy + 3], [bx - 6, yy - 3]], fade(["#ffd166", "#ff8fa8"][k], sky, 0.2), 1.4); });
    c.restore();
    poly(c, [[0, 18], [13, 0], [0, -20], [-13, 0]], f, 2);
    line(c, [[0, 18], [0, -20]], O, 1.4); line(c, [[-13, 0], [13, 0]], O, 1.4);
    c.restore();
    // the string, thin and short, angling down to a hand far below the frame
    c.save(); c.globalAlpha *= 0.3; c.beginPath(); c.moveTo(x, y - 4); c.quadraticCurveTo(x - 20, y - 40, x - 30, y - 80); c.lineWidth = 1.2; c.strokeStyle = O; c.stroke(); c.restore();
  }
  // a gull far off: two bent wings, a little body, a slow flap
  function gull(c, x, y, s, t, i) {
    const f = Math.sin(t * 2.4 + i * 1.7) * 5;
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = "round";
    c.beginPath();
    c.moveTo(0, 0); c.quadraticCurveTo(-8, 8 + f * 0.4, -18, 4 + f); c.quadraticCurveTo(-9, 3 + f * 0.3, 0, -3);
    c.quadraticCurveTo(9, 3 + f * 0.3, 18, 4 + f); c.quadraticCurveTo(8, 8 + f * 0.4, 0, 0);
    c.closePath(); c.fillStyle = "#f6f2ea"; c.fill(); c.lineWidth = 1.4; c.strokeStyle = O; c.stroke();
    poly(c, [[0, -1], [4, -3], [0, -5]], "#ffc061", 1);
    c.restore();
  }
  // a little bunch of party balloons drifting away together
  function partyBunch(c, x, y, cols, sky, t, i) {
    const b = Math.sin(t * 1.1 + i) * 4;
    [[-9, 6], [9, 8], [0, 18]].forEach(([dx, dy], k) => {
      const bx = x + dx, by = y + dy + b;
      line(c, [[bx, by - 11], [x, y - 22 + b]], O, 1.2);
      c.beginPath(); c.ellipse(bx, by, 8, 10, 0, 0, TAU); c.fillStyle = fade(cols[(i + k) % cols.length], sky, 0.25); c.fill(); c.lineWidth = 1.8; c.strokeStyle = O; c.stroke();
    });
  }
  // a pale far-off Ferris wheel (no outline, turning slowly), standing behind the fair's tents
  function farWheel(c, x, r, col, col2, t) {
    const hub = r + 56;
    c.save(); c.lineCap = "round";
    c.lineWidth = 7; c.strokeStyle = col2; c.beginPath(); c.moveTo(x - 56, 0); c.lineTo(x, hub); c.lineTo(x + 56, 0); c.stroke();
    c.lineWidth = 3; c.strokeStyle = col2;
    const a0 = -t * 0.04;
    for (let i = 0; i < 10; i++) { const a = a0 + i * TAU / 10; c.beginPath(); c.moveTo(x, hub); c.lineTo(x + Math.cos(a) * r, hub + Math.sin(a) * r); c.stroke(); }
    c.lineWidth = 7; c.beginPath(); c.arc(x, hub, r, 0, TAU); c.stroke();
    c.fillStyle = col2; c.beginPath(); c.arc(x, hub, 10, 0, TAU); c.fill();
    c.fillStyle = col;
    for (let i = 0; i < 10; i++) { const a = a0 + i * TAU / 10, gx = x + Math.cos(a) * r, gy = hub + Math.sin(a) * r; c.beginPath(); c.roundRect ? c.roundRect(gx - 10, gy - 20, 20, 16, 5) : c.rect(gx - 10, gy - 20, 20, 16); c.fill(); }
    c.restore();
  }
  // a far lighthouse on its own little headland, with a line of flags running down to a post
  function farLighthouse(c, x, Lk, Sk, t) {
    const body = fade("#fff1d8", Lk.sky, 0.5), band = fade("#e8836b", Lk.sky, 0.55), land = Lk.far, dark = Lk.far2;
    c.fillStyle = land; c.beginPath(); c.ellipse(x, 0, 150, 70, 0, Math.PI, 0, true); c.fill();
    const h = 190, bw = 19, tw = 13;
    c.beginPath(); c.moveTo(x - bw, 50); c.lineTo(x - tw, 50 + h); c.lineTo(x + tw, 50 + h); c.lineTo(x + bw, 50); c.closePath(); c.fillStyle = body; c.fill();
    c.save(); c.clip(); c.fillStyle = band; [0.2, 0.52].forEach((k) => c.fillRect(x - 30, 50 + h * k, 60, h * 0.16)); c.restore();
    c.fillStyle = dark; c.fillRect(x - 22, 50 + h, 44, 7);
    c.fillStyle = fade("#ffe08a", Lk.sky, 0.2); c.fillRect(x - 12, 57 + h, 24, 22);
    c.fillStyle = dark; c.fillRect(x - 3, 57 + h, 6, 22);
    c.fillStyle = band; c.beginPath(); c.moveTo(x - 17, 79 + h); c.lineTo(x, 100 + h); c.lineTo(x + 17, 79 + h); c.closePath(); c.fill();
    // one little flag on the lantern's top
    c.fillStyle = dark; c.fillRect(x - 1, 100 + h, 2.4, 18);
    c.fillStyle = fade("#ffd166", Lk.sky, 0.35); c.beginPath(); c.moveTo(x + 1, 118 + h); c.lineTo(x + 15 + Math.sin(t * 2) * 1.5, 113 + h); c.lineTo(x + 1, 108 + h); c.closePath(); c.fill();
  }
  function sailboat(c, x, Lk, col, s) {
    const hull = fade("#c98a55", Lk.sky, 0.35), mast = Lk.far2;
    c.save(); c.translate(x, 6); c.scale(s, s);
    c.fillStyle = hull; c.beginPath(); c.moveTo(-26, 8); c.lineTo(26, 8); c.lineTo(18, -2); c.lineTo(-18, -2); c.closePath(); c.fill();
    c.fillStyle = mast; c.fillRect(-1.5, 8, 3, 56);
    c.fillStyle = fade(col, Lk.sky, 0.2);
    c.beginPath(); c.moveTo(3, 62); c.lineTo(3, 12); c.lineTo(26, 12); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-3, 54); c.lineTo(-3, 12); c.lineTo(-20, 12); c.closePath(); c.fill();
    c.fillStyle = fade("#e8836b", Lk.sky, 0.3); c.beginPath(); c.moveTo(1, 64); c.lineTo(12, 60); c.lineTo(1, 56); c.closePath(); c.fill();
    c.restore();
  }
  // the upper sky: far clouds, the sun, and each neighbourhood's flying things
  // part 0: the far clouds and the sun (behind the near clouds); part 1: the flying things (in front of them)
  function sky(c, L, cam, t, part) {
    const Lk = LOOKS[L.look], Sk = SKY[L.look] || SKY.roofs, Y = (f) => cam.y + cam.h * f;
    if (!part) {
      const fc = fade(Lk.cloud, Lk.sky, 0.5);
      for (let i = 0; i < 8; i++) farCloud(c, strip(cam, i * 190 + rnd(i + 40) * 80, 0.12, 1520, 4, t), Y(0.34 + (i % 4) * 0.15 + rnd(i + 3) * 0.06), 150 + rnd(i + 7) * 120, fc);
      const ex = EXTRA[L.d && L.d.id]; if (ex && ex.cloud) farCloud(c, cam.x * 0.88 + cam.w * ex.cloud[0], Y(ex.cloud[1]), ex.cloud[2], fc);
      spots.sun = null; spots.cam = null; spots.mark = landmarkAt(L);
      const sy = Y(0.8), m = spots.mark;
      for (const f of [0.82, 0.18]) {
        const sx = cam.x + cam.w * f;
        if (clearAt(L, sx, sy, 50) < 0.5 || (m && Math.hypot(sx - m[0], sy - m[1]) < m[2] + 60)) continue;
        sun(c, sx, sy, Sk, t); spots.sun = [sx, sy]; break;
      }
      return;
    }
    const far = (x, y, r, fn) => faded(c, L, x, y, r, 0.8, fn);
    spots.drawn = [];
    if (L.look === "roofs") {
      [0, 1, 2, 3].forEach((i) => { const cols = Sk.balloons[i % 3], x = strip(cam, 120 + i * 260, 0.18, 1040, 5, t), y = Y([0.6, 0.78, 0.44, 0.68][i]) + Math.sin(t * 0.7 + i) * 4, k = [1.2, 0.95, 1.05, 1.1][i]; far(x, y, 36 * k, (x, y) => hotAir(c, x, y, k, cols, Lk.sky)); });
      [0, 1, 2, 3].forEach((i) => { const col = Sk.kites[i % 3], x = strip(cam, 230 + i * 250, 0.3, 1000, 0, t), y = Y([0.7, 0.5, 0.8, 0.6][i]); far(x, y - 20, 50, (x, y) => kite(c, x, y + 20, col, Lk.sky, t, i)); });
    } else if (L.look === "fair") {
      Sk.balloons.forEach((cols, i) => { const x = strip(cam, 420 + i * 450, 0.16, 900, 5, t), y = Y([0.74, 0.58][i]) + Math.sin(t * 0.7 + i) * 4, k = [1.15, 0.95][i]; far(x, y, 36 * k, (x, y) => hotAir(c, x, y, k, cols, Lk.sky)); });
      for (let i = 0; i < 6; i++) { const x = strip(cam, 20 + i * 180, 0.28, 1080, 7, t), y = Y([0.6, 0.5, 0.42, 0.7, 0.8, 0.54][i]), k = [1.35, 1.1, 1.25, 1.0, 1.45, 1.2][i]; far(x, y + 8, 40 * k, (x, y) => { c.translate(x, y - 8); c.scale(k, k); partyBunch(c, 0, 0, Sk.party, Lk.sky, t, i); }); }
    } else if (L.look === "harbour") {
      for (let i = 0; i < 14; i++) { const x = strip(cam, i * 90 + rnd(i + 20) * 50, 0.25 + (i % 2) * 0.1, 1260, 14 + i * 2, t), y = Y(0.38 + ((i * 7) % 10) * 0.048) + Math.sin(t * 0.9 + i) * 5, k = 1 + rnd(i + 5) * 0.6; far(x, y, 22 * k, (x, y) => gull(c, x, y, k, t, i)); }
    }
    extra(c, L, cam, t, Lk);
  }
  // details on the far skyline (same layer and spacing as back()'s): bunting and pigeons on aerials over the roofs,
  // a far wheel, string lights and pennants over the fair's tents, a distant sea with sails and a lighthouse
  function skyline(c, L, cam, t) {
    const Lk = LOOKS[L.look], sky = Lk.sky, lo = cam.x * 0.5 - 200, hi = cam.x * 0.5 + cam.w + 200;
    const H = (x) => 60 + rnd(x * 0.013) * 80;
    const cols = ["#e8836b", "#ffd166", "#5fa8d3", "#6dbf8e"];
    c.save(); c.translate(cam.x * 0.5, 0); c.lineCap = "round";
    if (L.look === "roofs") {
      for (let x = -400; x < L.W + 800; x += 70) {
        if (x < lo || x > hi) continue;
        const h = H(x), n = Math.round(x / 70);
        if (((n % 3) + 3) % 3 === 0) {   // a chimney, and bunting from it to the chimney two houses along
          const h2 = H(x + 140), ax = x + 12, ay = h + 34, bx = x + 152, by = h2 + 34;
          c.fillStyle = Lk.far2; c.fillRect(x + 6, h + 6, 12, 28); c.fillRect(x + 146, h2 + 6, 12, 28);
          const my = Math.min(ay, by) - 22, mx = (ax + bx) / 2;
          c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(mx, my, bx, by); c.lineWidth = 1.4; c.strokeStyle = fade(O, sky, 0.5); c.stroke();
          for (let i = 1; i < 8; i++) {
            const k = i / 8, px = (1 - k) * (1 - k) * ax + 2 * k * (1 - k) * mx + k * k * bx, py = (1 - k) * (1 - k) * ay + 2 * k * (1 - k) * my + k * k * by;
            c.fillStyle = fade(cols[(((i + n) % 4) + 4) % 4], sky, 0.35); c.beginPath(); c.moveTo(px - 5, py); c.lineTo(px + 5, py); c.lineTo(px, py - 11); c.closePath(); c.fill();
          }
        } else if (((n % 6) + 6) % 6 === 4) {   // a TV aerial with a pigeon or two on it
          const ax = x - 2, top = h + 26 + 30;
          c.fillStyle = Lk.far2; c.fillRect(ax - 1.5, h + 20, 3, 36); c.fillRect(ax - 14, top - 2, 28, 3); c.fillRect(ax - 9, top - 10, 18, 3);
          const pg = (px, py, k) => {   // a plump pigeon sitting on the bar
            c.save(); c.translate(px, py);
            c.beginPath(); c.ellipse(0, 6, 7, 5.5, 0, 0, TAU); c.fillStyle = "#c4c9cf"; c.fill(); c.lineWidth = 1.4; c.strokeStyle = O; c.stroke();
            circ(c, 5 * k, 12, 3.6, "#d3d7dc", 1.4); poly(c, [[8.4 * k, 12.6], [11.6 * k, 11.6], [8.4 * k, 10.6]], "#ffc061", 1);
            circ(c, 5.8 * k, 13, 0.9, O, 0);
            c.restore();
          };
          pg(ax - 7, top + 1, -1); if (((n % 12) + 12) % 12 === 4) pg(ax + 7, top + 1, 1);
        }
      }
    } else if (L.look === "fair") {
      for (let x = -400; x < L.W + 800; x += 70) {
        if (x < lo || x > hi) continue;
        const h = H(x) + 20, n = Math.round(x / 70);
        // a little pennant on every tent peak
        c.fillStyle = Lk.far2; c.fillRect(x - 1, h - 2, 2.4, 16);
        c.fillStyle = fade(cols[((n % 4) + 4) % 4], sky, 0.35); c.beginPath(); c.moveTo(x + 1, h + 14); c.lineTo(x + 13 + Math.sin(t * 2 + n) * 1.5, h + 10); c.lineTo(x + 1, h + 6); c.closePath(); c.fill();
        if (((n % 2) + 2) % 2 === 0) {   // string lights to the next peak
          const h2 = H(x + 70) + 20, ax = x, ay = h - 2, bx = x + 70, by = h2 - 2, mx = x + 35, my = Math.min(ay, by) - 26;
          c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(mx, my, bx, by); c.lineWidth = 1.3; c.strokeStyle = fade(O, sky, 0.5); c.stroke();
          for (let i = 1; i < 6; i++) {
            const k = i / 6, px = (1 - k) * (1 - k) * ax + 2 * k * (1 - k) * mx + k * k * bx, py = (1 - k) * (1 - k) * ay + 2 * k * (1 - k) * my + k * k * by;
            c.fillStyle = fade("#ffe08a", sky, 0.15); c.beginPath(); c.arc(px, py - 3, 3, 0, TAU); c.fill();
          }
        }
      }
    } else if (L.look === "harbour") {
      // a far strip of sea along the bottom of the hills, with sailboats drifting along it
      c.fillStyle = fade(Lk.water, sky, 0.45); c.fillRect(lo - 200, 0, hi - lo + 400, 30);
      c.strokeStyle = fade(Lk.ripple, sky, 0.2); c.lineWidth = 2;
      for (let x = Math.floor(lo / 90) * 90; x < hi; x += 90) { c.beginPath(); c.moveTo(x, 16); c.lineTo(x + 18, 16); c.stroke(); }
      for (let i = 0; i < 4; i++) {
        const per = 1400, base = i * 350 + 60, u = ((base + t * (3 + i)) % per + per) % per, x = lo + ((u - lo) % per + per) % per;
        sailboat(c, x, Lk, SKY.harbour.sails[i % 3], [0.9, 0.7, 0.8, 0.6][i]);
      }
    }
    c.restore();
  }
  // the fair's far wheel and the harbour's lighthouse stand on a slower layer still, behind the skyline
  // the fair's far wheel and the harbour's lighthouse: one per delivery, standing still in the world (like the far
  // houses), at one steady pale strength, put where no wind ribbon ever crosses it (left out if there is no such spot)
  const marks = new WeakMap();
  function markX(L, half, top) {
    if (marks.has(L)) return marks.get(L);
    const bad = [];
    L.ribbons.forEach((Rb) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9; Rb.segs.forEach((g) => { x0 = Math.min(x0, g.ax, g.bx); x1 = Math.max(x1, g.ax, g.bx); y0 = Math.min(y0, g.ay, g.by); });
      if (y0 - Rb.hw < top + 20) bad.push([x0 - Rb.hw - half - 30, x1 + Rb.hw + half + 30]); });
    (L.d.deco || []).forEach((o) => { if (o.k === "wheel") bad.push([o.x - o.r - half - 40, o.x + o.r + half + 40]); });
    const w = L.d.win; bad.push([w.x - half - 70, w.x + w.w + half + 70]);
    const want = (L.d.start[0] + L.d.win.x) / 2;
    let best = null;
    for (let x = Math.min(half, 140); x < L.W - Math.min(half, 140); x += 10) if (!bad.some(([a, b]) => x > a && x < b) && (best == null || Math.abs(x - want) < Math.abs(best - want))) best = x;
    marks.set(L, best);
    return best;
  }
  // the landmark's rough circle [x, y, r], for keeping the sun and the flying things off it
  function landmarkAt(L) {
    if (L.look === "fair" && !(L.d.deco || []).some((o) => o.k === "wheel")) { const x = markX(L, 150, 360); return x == null ? null : [x, 206, 160]; }
    if (L.look === "harbour") { const x = markX(L, 150, 310); return x == null ? null : [x, 190, 130]; }
    return null;
  }
  function farBack(c, L, cam, t) {
    const Lk = LOOKS[L.look], sky = Lk.sky;
    if (L.look === "fair" && !(L.d.deco || []).some((o) => o.k === "wheel")) { const x = markX(L, 150, 360); if (x != null) farWheel(c, x, 150, fade(Lk.far, sky, 0.1), fade(Lk.far2, sky, 0.3), t); }
    else if (L.look === "harbour") { const x = markX(L, 150, 310); if (x != null) farLighthouse(c, x, Lk, SKY.harbour, t); }
  }

  // ---------- the whole scene ----------
  // cam: { x, y, w, h } in world units (x, y: the bottom-left corner)
  // far hills behind the town (G3 glow-up 2026-12-31): on a phone held upright the view is tall, and the sky over the
  // roofs read empty. Two soft ridges rise behind the far skyline, paled toward the sky (no outline, like the far clouds),
  // the nearer one with a far-off hill village and round trees; they slide by slower than the town (a gentle parallax).
  // Purely for looks: physics.js never sees them.
  const HILLS = { roofs: ["#8cc47a", "#fff1d8", "#e8836b"], fair: ["#94c67c", "#fff1d8", "#e8a35f"], harbour: ["#9cc48a", "#fff6ea", "#5fa8d3"] };
  function farHills(c, L, cam) {
    const Lk = LOOKS[L.look], Hc = HILLS[L.look] || HILLS.roofs, sky = Lk.sky, x0 = cam.x - 30, x1 = cam.x + cam.w + 30, base = cam.y - 20;
    const ridge = (p, f) => { c.beginPath(); c.moveTo(x0, base); for (let x = x0; x <= x1 + 8; x += 8) c.lineTo(x, f(x - cam.x + cam.x * p)); c.lineTo(x1 + 8, base); c.closePath(); c.fill(); };
    const tall = Math.max(1, Math.min(1.5, cam.h / 900));   // a tall phone view gets taller hills, so the sky over them isn't bare
    const hA = (u) => tall * (300 + 56 * Math.sin(u / 230) + 30 * Math.sin(u / 97 + 2));
    const hB = (u) => tall * (196 + 44 * Math.sin(u / 170 + 1) + 20 * Math.sin(u / 63));
    c.fillStyle = fade(Hc[0], sky, 0.62); ridge(0.16, hA);
    c.fillStyle = fade(Hc[0], sky, 0.44); ridge(0.24, hB);
    // the hill village and trees, standing on ridge B
    const p = 0.24, off = cam.x - cam.x * p, wall = fade(Hc[1], sky, 0.3), roof = fade(Hc[2], sky, 0.42), tree = fade("#5f9e58", sky, 0.42), trunk = fade("#a8743f", sky, 0.5);
    for (let u = Math.floor((x0 - off) / 64) * 64; u < x1 - off; u += 64) {
      const x = u + off, r = rnd(u * 0.031 + 5), g = hB(u) - 4;
      if (r < 0.34) continue;
      if (r < 0.66) {   // a little house: walls, a pitched roof, one window
        c.fillStyle = wall; c.fillRect(x - 11, g - 2, 22, 18);
        c.fillStyle = roof; c.beginPath(); c.moveTo(x - 14, g + 15); c.lineTo(x, g + 28); c.lineTo(x + 14, g + 15); c.closePath(); c.fill();
        c.fillStyle = fade("#ffd98a", sky, 0.35); c.fillRect(x - 3, g + 4, 6, 6);
      } else {          // a round tree
        c.fillStyle = trunk; c.fillRect(x - 2, g - 2, 4, 14);
        c.fillStyle = tree; c.beginPath(); c.arc(x, g + 20, 11 + r * 6, 0, TAU); c.fill();
      }
    }
  }
  function back(c, L, cam, t) {
    const Lk = LOOKS[L.look];
    c.fillStyle = Lk.sky; c.fillRect(cam.x - 10, cam.y - 10, cam.w + 20, cam.h + 20);
    sky(c, L, cam, t, 0);
    farHills(c, L, cam);
    // clouds drift slowly, far back (a gentle parallax)
    spots.clouds = [];
    for (let i = 0; i < 7; i++) {
      const px = 0.35, span = L.W + 900, base = (i * 397 + 120 + t * (6 + i)) % span - 200;
      cloud(c, cam.x + (base - cam.x * px), 330 + rnd(i) * 360, 90 + rnd(i + 9) * 70, Lk.cloud);
      spots.clouds.push([cam.x + (base - cam.x * px), 330 + rnd(i) * 360, 90 + rnd(i + 9) * 70]);
    }
    spots.cam = cam;
    sky(c, L, cam, t, 1);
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
    skyline(c, L, cam, t);
    farBack(c, L, cam, t);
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
