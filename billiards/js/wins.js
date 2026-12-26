// Pocket Parlour: the drawings for the win shows (the game runs the timings, see game.js "the wins").
// The parlour lights dim and a lamp's pool of light sweeps onto the table; a brass trophy rises on a walnut plinth with
// its engraving; Pepper (or your 8-ball friend) pops up in a big ta-da pose holding a cue; chalk cubes and snips of
// felt fly; and a carved gold frame closes in round the whole scene for the final "admire it" picture.
// Flat house style: the one outline colour, flat fills, no glows.
window.BL_WINS = (() => {
  "use strict";
  const O = "#7a4e32", TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const easeOut = (k) => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
  // an ease with a little overshoot, for things that pop up and settle
  const easeBack = (k) => { k = clamp(k, 0, 1); const s = 1.5; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); };
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  // ---------- the lights: the room dims, a warm pool of lamplight on the table ----------
  // spot = { x, y, rx, ry } on screen; a = how far dimmed (0..1). The pool's edge steps down in soft bands.
  function dim(c, W, H, spot, a) {
    if (a <= 0) return;
    c.save();
    const steps = 12;
    for (let i = 0; i < steps; i++) {
      const k = 1 + (i / steps) * 0.4;
      c.beginPath(); c.rect(0, 0, W, H);
      c.ellipse(spot.x, spot.y, spot.rx * k, spot.ry * k, 0, 0, TAU);
      c.fillStyle = `rgba(38,22,12,${(0.5 * a) / steps})`;
      c.fill("evenodd");
    }
    // the lamp's warmth on the felt
    c.beginPath(); c.ellipse(spot.x, spot.y, spot.rx, spot.ry, 0, 0, TAU);
    c.fillStyle = `rgba(255,222,150,${0.07 * a})`; c.fill();
    c.restore();
  }

  // ---------- the brass trophy on a walnut plinth ----------
  // drawn with its foot at (x, y), h tall; lines = the engraving on the plinth's plate; glint = 0..1 a shine passing across
  function trophy(c, x, y, h, lines, glint) {
    const s = h / 300;
    c.save(); c.translate(x, y); c.scale(s, s);
    c.lineJoin = "round"; c.lineCap = "round"; c.strokeStyle = O;
    const lw = (n) => Math.max(n, 1.4 / s);
    // contact shadow
    c.fillStyle = "rgba(90,62,42,.22)"; c.beginPath(); c.ellipse(0, -2, 104, 10, 0, 0, TAU); c.fill();
    // the plinth: walnut, a moulded top step, the brass plate
    c.lineWidth = lw(3);
    c.fillStyle = "#74482d"; rr(c, -96, -84, 192, 82, 8); c.fill(); c.stroke();
    c.fillStyle = "#8a5a3a"; rr(c, -96, -84, 192, 14, 6); c.fill(); c.stroke();
    c.fillStyle = "#9e6c48"; c.fillRect(-90, -80, 180, 4);
    c.fillStyle = "#8a5a3a"; rr(c, -78, -102, 156, 20, 6); c.fill(); c.stroke();
    c.fillStyle = "#9e6c48"; c.fillRect(-72, -98, 144, 4);
    // the plate, with its four screws and the engraving
    c.fillStyle = "#e2bb62"; rr(c, -74, -62, 148, 50, 6); c.fill(); c.lineWidth = lw(2.4); c.stroke();
    c.strokeStyle = "#a8823a"; c.lineWidth = lw(1.6); rr(c, -68, -56, 136, 38, 4); c.stroke();
    c.fillStyle = "#a8823a"; for (const [sx, sy] of [[-66, -54], [66, -54], [-66, -20], [66, -20]]) { c.beginPath(); c.arc(sx, sy, 2.6, 0, TAU); c.fill(); }
    c.fillStyle = "#6b4a1c"; c.textAlign = "center"; c.textBaseline = "middle";
    const [l1, l2] = lines;
    c.font = `600 ${l2 ? 21 : 24}px Fredoka, system-ui, sans-serif`; c.fillText(l1, 0, l2 ? -46 : -37, 128);
    if (l2) { c.font = `500 16px Fredoka, system-ui, sans-serif`; c.fillText(l2, 0, -26, 128); }
    c.strokeStyle = O;
    // the stem: a knop and a flared foot
    const brass = "#e2bb62", deep = "#c99a43", hi = "#f1d58a";
    c.lineWidth = lw(3);
    c.fillStyle = brass; c.beginPath(); c.moveTo(-52, -102); c.quadraticCurveTo(-46, -120, -16, -126); c.lineTo(16, -126); c.quadraticCurveTo(46, -120, 52, -102); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = deep; c.beginPath(); c.moveTo(-14, -126); c.lineTo(-10, -168); c.lineTo(10, -168); c.lineTo(14, -126); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = brass; c.beginPath(); c.ellipse(0, -150, 22, 11, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = hi; c.beginPath(); c.ellipse(-8, -153, 7, 3, 0, 0, TAU); c.fill();
    // the handles, behind the bowl's edge
    c.lineWidth = lw(3);
    for (const sd of [-1, 1]) {
      c.beginPath(); c.moveTo(sd * 62, -262); c.bezierCurveTo(sd * 122, -264, sd * 120, -196, sd * 52, -196);
      c.strokeStyle = O; c.lineWidth = 22; c.stroke(); c.strokeStyle = brass; c.lineWidth = 13; c.stroke();
      c.strokeStyle = hi; c.lineWidth = 3.5; c.beginPath(); c.moveTo(sd * 70, -256); c.bezierCurveTo(sd * 108, -254, sd * 108, -214, sd * 74, -206); c.stroke();
    }
    // the bowl
    c.strokeStyle = O; c.lineWidth = lw(3);
    const bowl = () => { c.beginPath(); c.moveTo(-74, -276); c.lineTo(74, -276); c.bezierCurveTo(74, -214, 50, -172, 0, -168); c.bezierCurveTo(-50, -172, -74, -214, -74, -276); c.closePath(); };
    bowl(); c.fillStyle = brass; c.fill();
    c.save(); bowl(); c.clip();
    c.fillStyle = deep; c.beginPath(); c.moveTo(26, -280); c.bezierCurveTo(70, -250, 60, -190, 0, -166); c.lineTo(90, -166); c.lineTo(90, -280); c.closePath(); c.fill();
    c.fillStyle = hi; c.beginPath(); c.moveTo(-52, -262); c.bezierCurveTo(-54, -228, -42, -204, -26, -190); c.lineTo(-36, -188); c.bezierCurveTo(-56, -204, -66, -232, -62, -262); c.closePath(); c.fill();
    // a band of engraved diamonds round the bowl
    c.fillStyle = deep;
    for (let i = -3; i <= 3; i++) { const dx = i * 18, dy = -240 + Math.abs(i) * 1.2; c.beginPath(); c.moveTo(dx, dy - 6); c.lineTo(dx + 5, dy); c.lineTo(dx, dy + 6); c.lineTo(dx - 5, dy); c.closePath(); c.fill(); }
    c.strokeStyle = deep; c.lineWidth = 2; c.beginPath(); c.moveTo(-72, -252); c.quadraticCurveTo(0, -246, 72, -252); c.moveTo(-70, -228); c.quadraticCurveTo(0, -222, 70, -228); c.stroke();
    // one slow shine passing across
    if (glint > 0 && glint < 1) {
      const gx = -110 + glint * 220;
      c.fillStyle = "rgba(255,248,224,.55)"; c.beginPath(); c.moveTo(gx - 10, -290); c.lineTo(gx + 8, -290); c.lineTo(gx - 22, -160); c.lineTo(gx - 40, -160); c.closePath(); c.fill();
    }
    c.restore();
    bowl(); c.strokeStyle = O; c.lineWidth = lw(3); c.stroke();
    // the rim: a rolled lip, seen a touch from above
    c.fillStyle = brass; c.beginPath(); c.ellipse(0, -276, 78, 12, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = "#a8823a"; c.beginPath(); c.ellipse(0, -275, 64, 6.5, 0, 0, TAU); c.fill();
    // a gold star on the bowl's front
    star5(c, 0, -212, 15, "#f6cd57", lw(2.2));
    c.restore();
  }
  function star5(c, x, y, r, fill, lw) {
    c.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.48 : r; c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * q, y + Math.sin(a) * q); }
    c.closePath(); c.fillStyle = fill; c.fill(); c.strokeStyle = O; c.lineWidth = lw; c.stroke();
  }

  // ---------- the carved gold frame round the whole scene ----------
  // k = how far it has closed in (0 = off past the edges, 1 = in place)
  function frame(c, W, H, k) {
    if (k <= 0) return;
    const e = easeOut(k), b = clamp(Math.min(W, H) * 0.035, 10, 22), off = (1 - e) * b * 3.2;
    c.save();
    c.globalAlpha = clamp(k * 2.2, 0, 1);
    c.lineJoin = "round";
    const x0 = -off, y0 = -off, x1 = W + off, y1 = H + off;
    // the moulding: an outer dark edge, the gold, a bright bead, a deeper inner step
    c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.rect(x0 + b, y0 + b, x1 - x0 - 2 * b, y1 - y0 - 2 * b);
    c.fillStyle = "#c9a050"; c.fill("evenodd");
    c.beginPath(); c.rect(x0 + b * 0.62, y0 + b * 0.62, x1 - x0 - b * 1.24, y1 - y0 - b * 1.24); c.rect(x0 + b, y0 + b, x1 - x0 - 2 * b, y1 - y0 - 2 * b);
    c.fillStyle = "#a8823a"; c.fill("evenodd");
    c.strokeStyle = "#f1d58a"; c.lineWidth = Math.max(1.5, b * 0.14);
    c.strokeRect(x0 + b * 0.32, y0 + b * 0.32, x1 - x0 - b * 0.64, y1 - y0 - b * 0.64);
    // a running pattern of little carved leaves along the gold
    c.fillStyle = "#e2bb62";
    const leafAt = (px, py, ang) => { c.save(); c.translate(px, py); c.rotate(ang); c.beginPath(); c.moveTo(-b * 0.22, 0); c.quadraticCurveTo(0, -b * 0.2, b * 0.22, 0); c.quadraticCurveTo(0, b * 0.2, -b * 0.22, 0); c.fill(); c.restore(); };
    const gap = b * 1.3;
    for (let x = x0 + b * 2.4; x < x1 - b * 2.4; x += gap) { leafAt(x, y0 + b * 0.32, 0.5); leafAt(x, y1 - b * 0.32, -0.5); }
    for (let y = y0 + b * 2.4; y < y1 - b * 2.4; y += gap) { leafAt(x0 + b * 0.32, y, Math.PI / 2 + 0.5); leafAt(x1 - b * 0.32, y, Math.PI / 2 - 0.5); }
    c.strokeStyle = O; c.lineWidth = 2;
    c.strokeRect(x0 + 1, y0 + 1, x1 - x0 - 2, y1 - y0 - 2);
    c.strokeRect(x0 + b, y0 + b, x1 - x0 - 2 * b, y1 - y0 - 2 * b);
    // the corner pieces: a carved shell fan with a rosette
    for (const [cxp, cyp, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {
      c.save(); c.translate(cxp + sx * b * 0.5, cyp + sy * b * 0.5); c.scale(sx, sy);
      const R = b * 2.1;
      for (let i = 0; i < 5; i++) {
        const a = (i / 4) * (Math.PI / 2);
        c.save(); c.rotate(a);
        c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(R * 0.5, -R * 0.22, R, 0); c.quadraticCurveTo(R * 0.5, R * 0.22, 0, 0); c.closePath();
        c.fillStyle = i % 2 ? "#e2bb62" : "#c9a050"; c.fill(); c.lineWidth = 1.8; c.strokeStyle = O; c.stroke();
        c.strokeStyle = "#a8823a"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(R * 0.15, 0); c.lineTo(R * 0.8, 0); c.stroke();
        c.restore();
      }
      c.beginPath(); c.arc(0, 0, b * 0.62, 0, TAU); c.fillStyle = "#e2bb62"; c.fill(); c.lineWidth = 2; c.strokeStyle = O; c.stroke();
      c.beginPath(); c.arc(0, 0, b * 0.28, 0, TAU); c.fillStyle = "#a8823a"; c.fill();
      c.restore();
    }
    c.restore();
  }

  // ---------- a friend in a big ta-da pose, holding a cue up ----------
  // img: the friend's cheer drawing (viewBox -40 -50 280 310, feet near the bottom); x = centre, y = the feet; h = tall
  // pose: { hop (px up), lean (radians), dip (0..1, a bow) }
  const VBW = 280, VBH = 310, FOOT = 0.955, PAW = [0.777, 0.69];
  function friend(c, img, x, y, h, pose, cue) {
    if (!img || !img.complete || !img.naturalWidth) return;
    const w = (h * VBW) / VBH;
    c.save();
    // contact shadow stays on the floor while they hop
    c.fillStyle = "rgba(90,62,42,.22)"; c.beginPath(); c.ellipse(x, y - h * 0.02, w * 0.3 * (1 - Math.min(0.4, pose.hop / h)), h * 0.025, 0, 0, TAU); c.fill();
    c.translate(x, y - pose.hop);
    c.rotate(pose.lean);
    const dip = pose.dip || 0;
    c.translate(0, h * 0.08 * dip); c.scale(1, 1 - 0.06 * dip);
    const ox = -w / 2, oy = -h * FOOT;
    if (cue) {
      // the cue, held upright in the paw on the right: tip, ferrule, maple shaft, brass joint, wrapped butt
      const px = ox + w * PAW[0], py = oy + h * PAW[1], L = h * 0.95, cw = Math.max(3, h * 0.026);
      c.save(); c.translate(px, py); c.rotate(0.22);
      const seg = (a, b2, ww, col) => { c.fillStyle = col; rr(c, -ww / 2, -L * b2, ww, L * (b2 - a), Math.min(ww / 2, 3)); c.fill(); c.stroke(); };
      c.strokeStyle = O; c.lineWidth = Math.max(1.4, h * 0.008);
      seg(-0.32, -0.04, cw * 1.35, "#74482d"); seg(-0.24, -0.1, cw * 1.36, "#4a4a48");
      seg(-0.04, 0.0, cw * 1.25, "#c9a050"); seg(0.0, 0.62, cw, "#e6c993");
      seg(0.62, 0.65, cw * 0.95, "#f5ecd6"); seg(0.65, 0.67, cw * 0.95, "#6f8fb8");
      c.restore();
    }
    c.drawImage(img, ox, oy, w, h);
    c.restore();
  }

  // ---------- a speech bubble ----------
  function bubble(c, x, y, text, size, k, W) {
    if (k <= 0) return;
    c.save();
    c.font = `600 ${size}px Fredoka, system-ui, sans-serif`;
    const tw = c.measureText(text).width, pw = tw + size * 1.4, ph = size * 1.9;
    let bx = clamp(x - pw * 0.25, 8, W - pw - 8);
    const e = easeBack(k);
    c.globalAlpha = clamp(k * 3, 0, 1);
    c.translate(x, y); c.scale(e, e); c.translate(-x, -y);
    c.lineJoin = "round"; c.strokeStyle = O; c.lineWidth = 2.6; c.fillStyle = "#fffaf3";
    rr(c, bx, y - ph - size * 0.8, pw, ph, ph / 2); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(x - size * 0.4, y - size * 0.8 - 1.5); c.lineTo(x - size * 0.1, y); c.lineTo(x + size * 0.5, y - size * 0.8 - 1.5); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(x - size * 0.4, y - size * 0.8); c.lineTo(x - size * 0.1, y); c.lineTo(x + size * 0.5, y - size * 0.8); c.stroke();
    c.fillStyle = "#2f7466"; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(text, bx + pw / 2, y - ph / 2 - size * 0.8 + 1);
    c.restore();
  }

  // ---------- confetti: chalk cubes, snips of felt, brass diamonds ----------
  function bit(c, p) {
    c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.globalAlpha = clamp(1.6 - p.t / 2.6, 0, 1);
    c.strokeStyle = O; c.lineWidth = 1.4; c.lineJoin = "round";
    const s = p.s;
    if (p.kind === 0) {   // a cube of blue chalk, its cup worn in the top
      c.fillStyle = "#6f8fb8"; c.fillRect(-s * 0.6, -s * 0.6, s * 1.2, s * 1.2); c.strokeRect(-s * 0.6, -s * 0.6, s * 1.2, s * 1.2);
      c.fillStyle = "#4f6f99"; c.beginPath(); c.arc(0, 0, s * 0.3, 0, TAU); c.fill();
    } else if (p.kind === 1) {   // a snip of felt, cut on the bias
      c.fillStyle = p.c; c.beginPath(); c.moveTo(-s * 0.8, -s * 0.4); c.lineTo(s * 0.7, -s * 0.55); c.lineTo(s * 0.5, s * 0.45); c.lineTo(-s * 0.6, s * 0.5); c.closePath(); c.fill(); c.stroke();
    } else {   // a brass diamond
      c.fillStyle = "#f6cd57"; c.beginPath(); c.moveTo(0, -s * 0.7); c.lineTo(s * 0.45, 0); c.lineTo(0, s * 0.7); c.lineTo(-s * 0.45, 0); c.closePath(); c.fill(); c.stroke();
    }
    c.restore();
  }
  const FELTS = ["#3f8c7d", "#2f7466", "#a86466", "#d4a843", "#7d97b5"];
  function burst(list, n, X, Y, up = true) {
    for (let i = 0; i < n; i++) {
      const a = up ? -Math.PI / 2 + (Math.random() - 0.5) * 2.0 : Math.random() * TAU, sp = 200 + Math.random() * 340;
      list.push({ x: X, y: Y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: Math.random() * TAU, vr: (Math.random() - 0.5) * 7,
        s: 7 + Math.random() * 5, kind: i % 3, c: FELTS[i % FELTS.length], t: 0 });
    }
  }
  function step(list, dt, H) {
    for (const p of list) { p.t += dt; p.vy += 520 * dt; p.vx *= 1 - 0.7 * dt; if (p.vy > 140) p.vy = 140 + (p.vy - 140) * 0.9; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; }
    return list.filter((p) => p.y < H + 30 && p.t < 4.5);
  }

  // ---------- a gentle twinkle: a four-point gold sparkle that swells and fades ----------
  function twinkle(c, x, y, r, k) {
    if (k <= 0 || k >= 1) return;
    const s = Math.sin(k * Math.PI) * r;
    c.save(); c.translate(x, y); c.rotate(k * 0.6);
    c.beginPath();
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, q = i % 2 ? s * 0.28 : s; c[i ? "lineTo" : "moveTo"](Math.cos(a) * q, Math.sin(a) * q); }
    c.closePath(); c.fillStyle = "#fff4cc"; c.fill(); c.strokeStyle = O; c.lineWidth = 1.3; c.stroke();
    c.restore();
  }

  // ---------- the cue ball's lap of honour round the inside of the cushions (table units) ----------
  function lapPath(r) {
    const m = r + 10, x0 = m, y0 = m, x1 = 1000 - m, y1 = 500 - m, cr = 70, pts = [];
    const mids = [];
    const corner = (cx, cy, a0) => { mids.push(pts.length + 4); for (let i = 0; i <= 8; i++) { const a = a0 + (i / 8) * (Math.PI / 2); pts.push([cx + Math.cos(a) * cr, cy + Math.sin(a) * cr]); } };
    // starts at the head spot's rail, goes round once
    pts.push([250, y1]);
    pts.push([x0 + cr, y1]); corner(x0 + cr, y1 - cr, Math.PI / 2);
    pts.push([x0, y0 + cr]); corner(x0 + cr, y0 + cr, Math.PI);
    pts.push([x1 - cr, y0]); corner(x1 - cr, y0 + cr, -Math.PI / 2);
    pts.push([x1, y1 - cr]); corner(x1 - cr, y1 - cr, 0);
    pts.push([250, y1]);
    const acc = [0];
    for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const len = acc[acc.length - 1];
    const fn = (u) => {
      const want = clamp(u, 0, 1) * len;
      let i = 1; while (i < acc.length - 1 && acc[i] < want) i++;
      const q = (want - acc[i - 1]) / Math.max(1e-6, acc[i] - acc[i - 1]);
      return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * q, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * q];
    };
    // the knock at each corner, as a share of the lap (the lap eases in and out, so these are in eased time)
    fn.corners = mids.map((m) => acc[m] / len);
    return fn;
  }

  return { dim, trophy, frame, friend, bubble, bit, burst, step, twinkle, lapPath, easeOut, easeBack };
})();
