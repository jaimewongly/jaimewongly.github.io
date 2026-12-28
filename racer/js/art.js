// Toot Toot Rally: every drawing in the race, baked once into small canvases (never redrawn per frame).
// Flat house style: flat fills, the house brown outline (#7a4e32), no gradients on the art itself.
// The friends come from the Dress-Up Closet (../dress-up/js/visit.js), so closet outfits show; the karts, props and
// scenery are drawn here. ART.mips(canvas) makes half-size copies, so a far-away sprite is never a shimmering big one.
window.ART = (() => {
  "use strict";
  const O = "#7a4e32";
  const mk = (w, h) => { const c = document.createElement("canvas"); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
  // baked at twice the size, so a hedge right beside the road is still crisp on a phone
  const RES = 2;
  const bake = (w, h, fn, res) => { const k = res || RES, c = mk(w * k, h * k), g = c.getContext("2d"); g.scale(k, k); g.lineJoin = "round"; g.lineCap = "round"; fn(g, w, h); return c; };
  // a chain of smaller copies: [full, 1/2, 1/4, ...] down to about 24 px wide
  function mips(c) {
    const out = [c]; let cur = c;
    while (cur.width > 48) {
      const n = mk(cur.width / 2, cur.height / 2), g = n.getContext("2d");
      g.imageSmoothingQuality = "high"; g.drawImage(cur, 0, 0, n.width, n.height); out.push(n); cur = n;
    }
    return out;
  }
  // the smallest copy that is still at least as wide as it will be drawn
  function pick(m, w) { for (let i = m.length - 1; i >= 0; i--) if (m[i].width >= w) return m[i]; return m[0]; }

  // ---------- little path helpers ----------
  function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); }
  function fs(g, fill, lw) { if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.strokeStyle = O; g.lineWidth = lw; g.stroke(); } }
  function star(g, cx, cy, r, ri) {
    ri = ri || r * 0.5; g.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? ri : r; g.lineTo(cx + q * Math.cos(a), cy + q * Math.sin(a)); }
    g.closePath();
  }
  function circ(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); }
  function ell(g, x, y, rx, ry, rot) { g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); }
  const shadeNew = (hex, k) => {   // k < 0 darker, k > 0 lighter
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, gg = (n >> 8) & 255, b = n & 255;
    const f = (v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
    return "#" + ((1 << 24) | (f(r) << 16) | (f(gg) << 8) | f(b)).toString(16).slice(1);
  };
  // the road's walls ask for the same few shades hundreds of times a frame: each answer is kept (by colour, then by k),
  // so a frame makes no new strings (2026-12-27, the garden's heat pass)
  const SHADES = new Map();
  const shade = (hex, k) => {
    let m = SHADES.get(hex); if (!m) { if (SHADES.size > 2000) SHADES.clear(); SHADES.set(hex, m = new Map()); }
    let v = m.get(k); if (v === undefined) { v = shadeNew(hex, k); if (m.size < 64) m.set(k, v); }
    return v;
  };

  // ---------- scenery ----------
  // (audit 2026-12-25: 'those dang circle trees') a house-style tree: a tapered trunk with a root flare, bark grooves and a
  // branch fork, and a layered, scalloped crown, a shaded underside, a lit body and bright tops on each puff, a few leaf ticks.
  // Three kinds: a round oak, a tall oval, a wide apple-green tree (with a few little fruit).
  function tree(kind) {
    const k = kind % 3, C = [["#5fae6a", "#86cc85", "#b4e6a8"], ["#4fa06e", "#78c48c", "#a8e0b4"], ["#78b85a", "#a3d67f", "#cdeea6"]][k];
    const P = [
      [[60, 150, 44], [160, 150, 44], [110, 170, 46], [110, 110, 62], [72, 96, 40], [150, 96, 40], [110, 56, 40]],
      [[80, 170, 38], [140, 170, 38], [110, 186, 40], [110, 132, 50], [84, 96, 38], [136, 96, 38], [110, 62, 42], [110, 30, 26]],
      [[48, 160, 40], [172, 160, 40], [110, 176, 44], [80, 118, 50], [142, 118, 50], [110, 84, 48], [62, 92, 32], [160, 92, 32]],
    ][k];
    return bake(220, 290, (g) => {
      ell(g, 110, 280, 72, 9); g.fillStyle = "rgba(60,40,20,.13)"; g.fill();
      const trunk = () => { g.beginPath(); g.moveTo(98, 170); g.lineTo(122, 170); g.lineTo(126, 258); g.quadraticCurveTo(130, 274, 148, 280); g.lineTo(72, 280); g.quadraticCurveTo(90, 274, 94, 258); g.closePath(); };
      trunk(); g.fillStyle = "#c98a52"; g.fill(); g.save(); g.clip();
      g.fillStyle = "rgba(110,60,30,.28)"; g.fillRect(114, 160, 30, 130);
      g.strokeStyle = "#a86e3f"; g.lineWidth = 3; for (const [x, y0, y1] of [[103, 190, 250], [111, 222, 276], [117, 184, 230]]) { g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + 3, (y0 + y1) / 2, x - 1, y1); g.stroke(); }
      g.restore(); trunk(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(110, 186); g.quadraticCurveTo(110 + sd * 16, 170, 110 + sd * 30, 150); g.strokeStyle = O; g.lineWidth = 11; g.stroke(); g.strokeStyle = "#c98a52"; g.lineWidth = 5; g.stroke(); }
      // the crown: one outline round all the puffs, then dark, body and light layers
      g.strokeStyle = O; g.lineWidth = 7; for (const [x, y, r] of P) { circ(g, x, y, r); g.stroke(); }
      g.fillStyle = C[0]; for (const [x, y, r] of P) { circ(g, x, y, r); g.fill(); }
      g.fillStyle = C[1]; for (const [x, y, r] of P) { circ(g, x - r * 0.08, y - r * 0.16, r * 0.84); g.fill(); }
      g.fillStyle = C[2]; for (const [x, y, r] of P) { if (y > 150) continue; ell(g, x - r * 0.3, y - r * 0.42, r * 0.36, r * 0.2, -0.45); g.fill(); }
      g.strokeStyle = C[0]; g.lineWidth = 3.5; g.lineCap = "round";
      for (const [x, y, r] of P) { g.beginPath(); g.arc(x + r * 0.15, y + r * 0.2, r * 0.42, 0.3, 1.2); g.stroke(); }
      g.lineCap = "butt";
      if (k === 2) for (const [x, y] of [[74, 128], [146, 112], [118, 160], [96, 86], [160, 150]]) { circ(g, x, y, 7.5); fs(g, "#ff7a6b", 3); ell(g, x - 2, y - 3, 2.4, 1.5); g.fillStyle = "rgba(255,255,255,.75)"; g.fill(); }
    });
  }
  function bush() {
    return bake(220, 114, (g) => {   // 114 tall: the bush's base on the bottom row (it floated 6 rows up)
      g.beginPath(); g.moveTo(14, 110); g.arc(50, 82, 38, Math.PI * 0.9, Math.PI * 1.75); g.arc(110, 58, 46, Math.PI * 1.15, Math.PI * 1.85);
      g.arc(170, 80, 40, Math.PI * 1.3, Math.PI * 2.1); g.lineTo(206, 110); g.closePath();
      fs(g, "#86cc85", 6);
      ell(g, 96, 40, 16, 9, -0.4); g.fillStyle = "#a6dea0"; g.fill();
    });
  }
  function flowerBed(seed) {
    const cols = ["#ff9fb2", "#ffd45e", "#fffaf3", "#c7a6f0", "#ff7a6b"];
    return bake(300, 110, (g) => {
      // (audit 2026-12-25: flat green ovals) a raised bed: a ring of cream cobbles round the edge, dark soil, leafy clumps
      // with a shaded underside and lit tops, then the flowers
      ell(g, 150, 84, 146, 24); g.fillStyle = "rgba(60,40,20,.14)"; g.fill();
      ell(g, 150, 76, 142, 30); fs(g, "#e9dcc4", 6);
      for (let i = 0; i < 26; i++) { const a = Math.PI * (0.02 + i / 25 * 0.96), x = 150 + Math.cos(a) * 136, y = 78 + Math.sin(a) * 26; ell(g, x, y, 11, 7); fs(g, i % 3 ? "#f3e9d6" : "#ddcdb2", 2.5); }
      ell(g, 150, 70, 128, 24); g.fillStyle = "#8a5f42"; g.fill();
      let s = seed * 97 + 13; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
      const cl = []; for (let i = 0; i < 14; i++) { const u = (i + 0.2 + rnd() * 0.6) / 14, x = 40 + u * 220; cl.push([x, 58 + (rnd() - 0.5) * 16, 15 + rnd() * 9 - Math.abs(u - 0.5) * 8]); }
      cl.sort((p, q) => p[1] - q[1]);
      g.strokeStyle = O; g.lineWidth = 4; for (const [x, y, r] of cl) { circ(g, x, y, r); g.stroke(); }
      g.fillStyle = "#5fa85e"; for (const [x, y, r] of cl) { circ(g, x, y, r); g.fill(); }
      g.fillStyle = "#7fc46f"; for (const [x, y, r] of cl) { circ(g, x - r * 0.1, y - r * 0.18, r * 0.8); g.fill(); }
      g.fillStyle = "#a8de90"; for (const [x, y, r] of cl) { ell(g, x - r * 0.32, y - r * 0.45, r * 0.32, r * 0.18, -0.4); g.fill(); }
      for (let i = 0; i < 16; i++) {
        const a = rnd() * Math.PI * 2, rx = rnd(), x = 150 + Math.cos(a) * 118 * rx, y = 66 + Math.sin(a) * 24 * rx - 8;
        const c = cols[Math.floor(rnd() * cols.length)];
        for (let p = 0; p < 5; p++) { const pa = p * Math.PI * 0.4; circ(g, x + Math.cos(pa) * 7, y + Math.sin(pa) * 7, 6.5); fs(g, c, 2.5); }
        circ(g, x, y, 4.5); fs(g, "#ffd45e", 2);
      }
    });
  }
  function tulips() {
    const cols = ["#ff7a6b", "#ff9fb2", "#ffd45e"];
    return bake(160, 130, (g) => {
      for (let i = 0; i < 5; i++) {
        const x = 20 + i * 30, h = 70 + (i % 2) * 18;
        g.beginPath(); g.moveTo(x, 128); g.lineTo(x, 128 - h); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); g.strokeStyle = "#6fb86a"; g.lineWidth = 3; g.stroke();
        g.beginPath(); const y = 128 - h; g.moveTo(x - 13, y - 22); g.lineTo(x - 6, y - 12); g.lineTo(x, y - 24); g.lineTo(x + 6, y - 12); g.lineTo(x + 13, y - 22);
        g.quadraticCurveTo(x + 14, y + 4, x, y + 4); g.quadraticCurveTo(x - 14, y + 4, x - 13, y - 22); g.closePath(); fs(g, cols[i % 3], 4);
      }
    });
  }
  function beetleStatue(col) {
    return bake(170, 230, (g) => {
      ell(g, 85, 222, 66, 8); g.fillStyle = "rgba(0,0,0,.1)"; g.fill();
      rr(g, 30, 150, 110, 72, 10); fs(g, "#efe3d6", 6);
      rr(g, 22, 140, 126, 22, 8); fs(g, "#fffaf3", 6);
      // the beetle: a round shell, a little head, six legs, two feelers (Beetle Match's friends)
      g.strokeStyle = O; g.lineWidth = 6;
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(85 + s * 30, 100 + i * 14); g.lineTo(85 + s * 52, 108 + i * 16); g.stroke(); }
      g.beginPath(); g.moveTo(76, 44); g.quadraticCurveTo(64, 20, 54, 22); g.moveTo(94, 44); g.quadraticCurveTo(106, 20, 116, 22); g.stroke();
      circ(g, 85, 54, 20); fs(g, "#5a4a46", 6);
      ell(g, 85, 102, 48, 44); fs(g, col, 6);
      g.beginPath(); g.moveTo(85, 60); g.lineTo(85, 144); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      ell(g, 62, 84, 12, 7, -0.6); g.fillStyle = "rgba(255,255,255,.55)"; g.fill();
      circ(g, 64, 112, 7); g.fillStyle = shade(col, -0.25); g.fill(); circ(g, 106, 100, 7); g.fill(); circ(g, 104, 126, 5); g.fill();
    });
  }
  function chevron(dir) {   // a bend sign: arrows point the way the road goes
    return bake(150, 170, (g) => {
      rr(g, 66, 70, 18, 98, 5); fs(g, "#c98a52", 5);
      rr(g, 8, 10, 134, 74, 16); fs(g, "#ffd45e", 6);
      g.strokeStyle = O; g.lineWidth = 10;
      for (let i = 0; i < 2; i++) {
        const x = 52 + i * 40; g.beginPath();
        if (dir > 0) { g.moveTo(x - 10, 28); g.lineTo(x + 12, 47); g.lineTo(x - 10, 66); } else { g.moveTo(x + 10, 28); g.lineTo(x - 12, 47); g.lineTo(x + 10, 66); }
        g.stroke();
      }
    });
  }
  function hedge() {
    return bake(260, 110, (g) => {
      g.beginPath(); g.moveTo(8, 104); g.lineTo(8, 46);
      for (let i = 0; i < 6; i++) g.arc(30 + i * 40, 40, 22, Math.PI, 0);
      g.lineTo(252, 104); g.closePath(); fs(g, "#7cbf78", 6);
      for (let i = 0; i < 5; i++) { ell(g, 34 + i * 46, 34, 9, 5, -0.4); g.fillStyle = "#98d494"; g.fill(); }
    });
  }
  function windmillTower() {
    return bake(340, 600, (g) => {
      ell(g, 170, 590, 140, 12); g.fillStyle = "rgba(0,0,0,.1)"; g.fill();
      g.beginPath(); g.moveTo(90, 588); g.lineTo(120, 150); g.lineTo(220, 150); g.lineTo(250, 588); g.closePath(); fs(g, "#fff3e4", 8);
      g.beginPath(); g.moveTo(98, 470); g.lineTo(242, 470); g.strokeStyle = "#efdcc4"; g.lineWidth = 10; g.stroke();
      g.beginPath(); g.moveTo(104, 150); g.quadraticCurveTo(170, 40, 236, 150); g.closePath(); fs(g, "#c98a52", 8);
      rr(g, 140, 500, 60, 88, [30, 30, 4, 4]); fs(g, "#c98a52", 6);
      circ(g, 186, 548, 4); g.fillStyle = O; g.fill();
      rr(g, 150, 250, 40, 52, [20, 20, 4, 4]); fs(g, "#8fc6f0", 6);
      rr(g, 150, 370, 40, 52, [20, 20, 4, 4]); fs(g, "#8fc6f0", 6);
      // a flower box under the low window
      rr(g, 142, 422, 56, 16, 5); fs(g, "#c98a52", 5);
      for (let i = 0; i < 4; i++) { circ(g, 152 + i * 12, 418, 6); fs(g, ["#ff9fb2", "#ffd45e"][i % 2], 3); }
    });
  }
  function windmillSails() {
    return bake(620, 620, (g) => {
      g.translate(310, 310);
      for (let i = 0; i < 4; i++) {
        g.save(); g.rotate(i * Math.PI / 2);
        rr(g, -9, -300, 18, 300, 6); fs(g, "#c98a52", 6);
        rr(g, 9, -290, 74, 220, 8); fs(g, "#fffaf3", 7);
        g.strokeStyle = "#e4cdb1"; g.lineWidth = 5;
        for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(12, -290 + k * 44); g.lineTo(80, -290 + k * 44); g.stroke(); }
        g.beginPath(); g.moveTo(46, -287); g.lineTo(46, -73); g.stroke();
        g.restore();
      }
      circ(g, 0, 0, 30); fs(g, "#c98a52", 7); circ(g, 0, 0, 10); fs(g, "#ffd45e", 4);
    });
  }
  // the start and finish arch: two posts and a banner over the whole road
  function gantry(title) {
    return bake(1200, 420, (g) => {
      for (const x of [30, 1130]) { rr(g, x, 60, 40, 356, 10); fs(g, "#fff3e4", 7); rr(g, x - 10, 396, 60, 22, 8); fs(g, "#c98a52", 6); }
      rr(g, 60, 34, 1080, 130, 34); fs(g, "#ff9fb2", 8);
      rr(g, 84, 54, 1032, 90, 24); fs(g, "#fffaf3", 5);
      // scallops under the banner, and stars at each end
      g.beginPath(); g.moveTo(90, 162);
      for (let i = 0; i < 26; i++) g.arc(110 + i * 39.2, 162, 19.6, Math.PI, 0, true);
      g.lineTo(1112, 162); g.closePath(); fs(g, "#ff9fb2", 6);
      star(g, 150, 99, 34, 15); fs(g, "#ffd45e", 6); star(g, 1050, 99, 34, 15); fs(g, "#ffd45e", 6);
      g.fillStyle = O; g.font = "600 74px Fredoka, Nunito, system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(title, 600, 102);
    });
  }
  function cupcakeStall() {   // the Bakery's cupcake stall by the finish (scalloped awning, no stripes)
    return bake(340, 300, (g) => {
      ell(g, 170, 292, 150, 9); g.fillStyle = "rgba(0,0,0,.1)"; g.fill();
      rr(g, 40, 90, 14, 160, 4); fs(g, "#c98a52", 5); rr(g, 286, 90, 14, 160, 4); fs(g, "#c98a52", 5);
      g.beginPath(); g.moveTo(20, 96); g.lineTo(60, 26); g.lineTo(280, 26); g.lineTo(320, 96);
      for (let i = 0; i < 8; i++) g.arc(300 - i * 37.5, 96, 18.75, 0, Math.PI);
      g.closePath(); fs(g, "#ffb3c4", 7);
      rr(g, 30, 186, 280, 100, 10); fs(g, "#fff3e4", 7);
      rr(g, 30, 186, 280, 24, [10, 10, 0, 0]); fs(g, "#c98a52", 6);
      for (let i = 0; i < 4; i++) {
        const x = 78 + i * 62;
        g.beginPath(); g.moveTo(x - 22, 160); g.lineTo(x - 16, 188); g.lineTo(x + 16, 188); g.lineTo(x + 22, 160); g.closePath(); fs(g, ["#ffd45e", "#8fc6f0", "#c7a6f0", "#8fdc9a"][i], 5);
        g.beginPath(); g.arc(x, 158, 24, Math.PI, 0); g.closePath(); fs(g, ["#ff9fb2", "#fffaf3", "#ffb3c4", "#fff3e4"][i], 5);
        circ(g, x, 132, 7); fs(g, "#ff7a6b", 4);
      }
      g.fillStyle = O; g.font = "600 34px Fredoka, Nunito, system-ui, sans-serif"; g.textAlign = "center"; g.fillText("Cupcakes", 170, 250);
    });
  }
  function cloud() {
    return bake(300, 120, (g) => {
      g.beginPath(); g.moveTo(20, 104); g.arc(70, 78, 34, Math.PI * 0.75, Math.PI * 1.6); g.arc(140, 56, 46, Math.PI * 1.1, Math.PI * 1.9);
      g.arc(214, 72, 38, Math.PI * 1.3, Math.PI * 2.05); g.arc(250, 92, 22, -Math.PI / 2, Math.PI / 2); g.lineTo(20, 114); g.closePath();
      g.globalAlpha = 1; fs(g, "#fffaf3", 6);
    });
  }
  function postBox() {   // a post-office parcel box with a bow (Parcel Post): drive through it for an item
    return bake(150, 150, (g) => {
      ell(g, 75, 142, 52, 7); g.fillStyle = "rgba(0,0,0,.12)"; g.fill();
      rr(g, 18, 52, 114, 84, 12); fs(g, "#ffd9a0", 7);
      rr(g, 64, 52, 22, 84, 3); fs(g, "#ff7a6b", 5);
      rr(g, 12, 40, 126, 26, 10); fs(g, "#ffe8c2", 7);
      rr(g, 62, 40, 26, 26, 3); fs(g, "#ff7a6b", 5);
      ell(g, 54, 30, 22, 14, 0.4); fs(g, "#ff7a6b", 6); ell(g, 96, 30, 22, 14, -0.4); fs(g, "#ff7a6b", 6);
      circ(g, 75, 36, 9); fs(g, "#ff9a8f", 5);
      star(g, 108, 100, 13, 6); fs(g, "#fffaf3", 4);
    });
  }
  // a wrapped sweet: a round middle with a swirl and two twisted wrapper ends (so it reads as a sweet, not a coin)
  function sweet(col, wrap) {
    return bake(170, 84, (g) => {
      for (const s of [-1, 1]) {
        g.beginPath(); g.moveTo(85 + s * 26, 42); g.lineTo(85 + s * 76, 12); g.quadraticCurveTo(85 + s * 66, 26, 85 + s * 80, 34);
        g.quadraticCurveTo(85 + s * 66, 42, 85 + s * 80, 50); g.quadraticCurveTo(85 + s * 66, 58, 85 + s * 76, 72); g.closePath(); fs(g, wrap, 5);
        g.beginPath(); g.moveTo(85 + s * 30, 42); g.lineTo(85 + s * 58, 30); g.moveTo(85 + s * 30, 42); g.lineTo(85 + s * 58, 54); g.strokeStyle = shade(wrap, -0.18); g.lineWidth = 3; g.stroke();
      }
      ell(g, 85, 42, 36, 32); fs(g, col, 6);
      g.beginPath(); for (let a = 0; a < 9.5; a += 0.25) { const r = 3 + a * 2.4; g.lineTo(85 + Math.cos(a) * r, 42 + Math.sin(a) * r * 0.86); }
      g.strokeStyle = "#fffaf3"; g.lineWidth = 6; g.stroke();
      ell(g, 72, 26, 8, 4.5, -0.5); g.fillStyle = "rgba(255,255,255,.8)"; g.fill();
    });
  }
  function greenhouse() {
    return bake(420, 300, (g) => {
      ell(g, 210, 292, 190, 9); g.fillStyle = "rgba(0,0,0,.1)"; g.fill();
      rr(g, 30, 130, 360, 158, 8); fs(g, "#d8f0f2", 7);
      g.beginPath(); g.moveTo(24, 136); g.lineTo(210, 30); g.lineTo(396, 136); g.closePath(); fs(g, "#e8f8f8", 7);
      g.strokeStyle = "#fffaf3"; g.lineWidth = 9;
      for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(30 + i * 60, 130); g.lineTo(30 + i * 60, 288); g.stroke(); }
      g.strokeStyle = O; g.lineWidth = 3;
      for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(30 + i * 60, 130); g.lineTo(30 + i * 60, 288); g.stroke(); }
      for (let i = 0; i < 6; i++) { circ(g, 60 + i * 60, 260, 18); fs(g, ["#8fd18a", "#ff9fb2", "#a3d67f"][i % 3], 4); }
    });
  }

  // ---------- items and effects ----------
  function pie() {
    return bake(150, 100, (g) => {
      g.beginPath(); g.moveTo(14, 54); g.lineTo(30, 90); g.lineTo(120, 90); g.lineTo(136, 54); g.closePath(); fs(g, "#d9a066", 6);
      for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(34 + i * 17, 60); g.lineTo(38 + i * 16, 86); g.strokeStyle = "#b9824e"; g.lineWidth = 3; g.stroke(); }
      g.beginPath(); g.moveTo(10, 56);
      for (let i = 0; i < 6; i++) g.arc(21 + i * 21.6, 50, 11.5, Math.PI, 0);
      g.lineTo(140, 58); g.closePath(); fs(g, "#fffaf3", 6);
      g.beginPath(); g.arc(75, 44, 40, Math.PI, 0); g.closePath(); fs(g, "#fffaf3", 6);
      circ(g, 75, 12, 11); fs(g, "#ff6b7a", 5);
      ell(g, 70, 8, 3, 2); g.fillStyle = "#fff"; g.fill();
    });
  }
  function jelly() {
    return bake(140, 120, (g) => {
      ell(g, 70, 108, 60, 9); g.fillStyle = "rgba(0,0,0,.12)"; g.fill();
      ell(g, 70, 106, 60, 10); fs(g, "#fffaf3", 5);
      g.beginPath(); g.moveTo(18, 102); g.lineTo(28, 30); g.quadraticCurveTo(70, 8, 112, 30); g.lineTo(122, 102); g.quadraticCurveTo(70, 116, 18, 102); g.closePath(); fs(g, "#ff8296", 6);   // strawberry red: it stands out from the grass and says "go round me"
      g.beginPath(); g.moveTo(44, 26); g.lineTo(38, 100); g.moveTo(96, 26); g.lineTo(102, 100); g.strokeStyle = "#ec6178"; g.lineWidth = 5; g.stroke();
      ell(g, 52, 50, 7, 16, 0.15); g.fillStyle = "rgba(255,255,255,.7)"; g.fill();
      // a cheeky "boing!" face: wide eyes, eyebrows up, a little round mouth
      circ(g, 54, 64, 7); fs(g, "#fffaf3", 3); circ(g, 86, 64, 7); fs(g, "#fffaf3", 3);
      circ(g, 55, 65, 3.6); g.fillStyle = O; g.fill(); circ(g, 87, 65, 3.6); g.fill();
      g.beginPath(); g.moveTo(45, 50); g.lineTo(60, 47); g.moveTo(80, 47); g.lineTo(95, 50); g.strokeStyle = O; g.lineWidth = 3.4; g.lineCap = "round"; g.stroke();
      ell(g, 70, 82, 5, 6); fs(g, "#c94a5e", 3);
    });
  }
  function fizz() {   // a fizzy-pop bottle rocket
    return bake(90, 170, (g) => {
      rr(g, 22, 52, 46, 100, 16); fs(g, "#ff9fb2", 6);
      g.beginPath(); g.moveTo(30, 56); g.quadraticCurveTo(32, 24, 38, 20); g.lineTo(52, 20); g.quadraticCurveTo(58, 24, 60, 56); g.closePath(); fs(g, "#ff9fb2", 6);
      rr(g, 34, 6, 22, 18, 5); fs(g, "#ffd45e", 5);
      rr(g, 22, 84, 46, 30, 4); fs(g, "#fffaf3", 4);
      star(g, 45, 99, 10, 4.5); fs(g, "#ffd45e", 3);
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(45 + s * 23, 120); g.lineTo(45 + s * 38, 156); g.lineTo(45 + s * 22, 150); g.closePath(); fs(g, "#8fc6f0", 5); }
    });
  }
  function whistle() {   // the Toot Toot Whistle: a little brass train whistle with a red pull lever and a puff of steam
    return bake(140, 180, (g) => {
      const BR = "#ffcf4d", BRD = "#e9a93a", BRL = "#fff0a8";
      // the steam puff, out of the top
      g.beginPath(); g.arc(34, 34, 15, 0, Math.PI * 2); g.moveTo(66, 22); g.arc(52, 22, 14, 0, Math.PI * 2); g.moveTo(34, 14); g.arc(22, 14, 11, 0, Math.PI * 2);
      g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.fillStyle = "#fffaf3"; g.fill();
      ell(g, 30, 30, 5, 3.5, -0.5); g.fillStyle = "#fff"; g.fill();
      // the lever: a brass arm with a red ball, pulled down a little
      g.beginPath(); g.moveTo(92, 78); g.lineTo(124, 62); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = BRD; g.lineWidth = 5.5; g.stroke();
      circ(g, 126, 61, 9); fs(g, "#ff6b7a", 5); circ(g, 123, 58, 2.6); g.fillStyle = "#fff"; g.fill();
      // the domed bell top and its knob
      circ(g, 70, 44, 8); fs(g, BRD, 5);
      g.beginPath(); g.moveTo(42, 70); g.quadraticCurveTo(44, 46, 70, 46); g.quadraticCurveTo(96, 46, 98, 70); g.closePath(); fs(g, BR, 6);
      // the body: a brass tube with two darker bands and the sound slot
      rr(g, 44, 66, 52, 80, 10); fs(g, BR, 6);
      rr(g, 38, 76, 64, 12, 5); fs(g, BRD, 5);
      rr(g, 38, 124, 64, 12, 5); fs(g, BRD, 5);
      rr(g, 54, 98, 32, 10, 5); fs(g, O);
      rr(g, 50, 70, 7, 52, 3.5); g.fillStyle = BRL; g.fill();   // the shine
      // the mouth pipe underneath
      rr(g, 60, 144, 20, 26, 6); fs(g, BRD, 5);
      rr(g, 54, 164, 32, 10, 5); fs(g, BR, 5);
    });
  }
  function tailwind() {   // the Tailwind: a big autumn leaf riding a curl of breeze
    return bake(170, 150, (g) => {
      // the breeze: two cream swirls behind the leaf
      g.lineCap = "round";
      for (const [y, r, x0] of [[40, 22, 14], [112, 18, 24]]) {
        g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + 70, y); g.arc(x0 + 70, y - r, r, Math.PI / 2, -Math.PI * 0.9, true);
        g.strokeStyle = O; g.lineWidth = 13; g.stroke(); g.strokeStyle = "#fffaf3"; g.lineWidth = 6.5; g.stroke();
      }
      // the leaf: a maple-ish leaf in warm orange, tilted as if flying
      g.save(); g.translate(104, 82); g.rotate(-0.5);
      g.beginPath();
      const pts = [[0, -52], [12, -30], [34, -38], [28, -14], [50, -6], [28, 6], [36, 28], [12, 20], [4, 44], [-4, 44], [-12, 20], [-36, 28], [-28, 6], [-50, -6], [-28, -14], [-34, -38], [-12, -30]];
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); fs(g, "#f29a4a", 6);
      g.beginPath(); g.moveTo(0, 44); g.lineTo(0, -40); g.moveTo(0, 4); g.lineTo(26, -10); g.moveTo(0, 4); g.lineTo(-26, -10); g.moveTo(0, 18); g.lineTo(20, 18); g.moveTo(0, 18); g.lineTo(-20, 18);
      g.strokeStyle = "#c9672e"; g.lineWidth = 4; g.stroke();
      g.beginPath(); g.moveTo(0, 44); g.lineTo(2, 60); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      ell(g, -16, -20, 7, 4, -0.6); g.fillStyle = "#ffc58a"; g.fill();
      g.restore();
    });
  }
  function sleepy() {   // the Sleepy Cloud: a soft little cloud in a nightcap, with a tiny moon, twinkles and "z"s (no face: it's a thing)
    return bake(170, 140, (g) => {
      // the cloud, with a flat lilac underside and a light puff on top
      const body = () => { g.beginPath(); g.arc(52, 84, 30, Math.PI * 0.5, Math.PI * 1.5); g.arc(80, 52, 32, Math.PI, Math.PI * 1.85); g.arc(118, 70, 28, Math.PI * 1.3, Math.PI * 0.5); g.closePath(); };
      body(); g.fillStyle = "#eef1fb"; g.fill();
      g.save(); body(); g.clip(); g.beginPath(); g.moveTo(10, 98); g.quadraticCurveTo(84, 90, 160, 96); g.lineTo(160, 130); g.lineTo(10, 130); g.closePath(); g.fillStyle = "#d6dcf4"; g.fill(); g.restore();
      body(); fs(g, null, 6);
      ell(g, 70, 52, 12, 6, -0.4); g.fillStyle = "#fff"; g.fill();
      // a little crescent moon tucked in the cloud, and two twinkles
      g.beginPath(); g.arc(84, 84, 15, Math.PI * 0.35, Math.PI * 1.65); g.arc(92, 80, 12, Math.PI * 1.55, Math.PI * 0.45, true); g.closePath(); fs(g, "#ffd45e", 4);
      star(g, 52, 76, 7, 3); fs(g, "#ffd45e", 2.5); star(g, 116, 88, 5.5, 2.4); fs(g, "#ffd45e", 2.2);
      // the nightcap, flopped over, with its bobble
      g.beginPath(); g.moveTo(64, 34); g.quadraticCurveTo(84, 0, 120, 12); g.quadraticCurveTo(132, 22, 126, 34); g.quadraticCurveTo(110, 22, 102, 40); g.closePath(); fs(g, "#7d97b5", 5);
      rr(g, 58, 30, 50, 12, 6); fs(g, "#fffaf3", 4.5);
      circ(g, 128, 36, 8); fs(g, "#fffaf3", 4.5);
      // two "z"s, small and big
      const z = (x, y, k) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 16 * k, y); g.lineTo(x, y + 18 * k); g.lineTo(x + 16 * k, y + 18 * k);
        g.strokeStyle = O; g.lineWidth = 9 * Math.max(0.75, k); g.lineJoin = "round"; g.stroke(); g.strokeStyle = "#cfd9f4"; g.lineWidth = 4 * Math.max(0.75, k); g.stroke(); };
      z(140, 70, 1); z(146, 46, 0.6);
    });
  }
  function popper() {   // the Party Popper: a striped paper cone, a burst of streamers and confetti out of the top
    return bake(150, 170, (g) => {
      // streamers
      const st = [["#ff6b7a", -0.9], ["#ffd45e", -0.35], ["#8fc6f0", 0.2], ["#8fd18a", 0.75]];
      for (const [c, a] of st) {
        g.beginPath(); g.moveTo(75, 70);
        g.bezierCurveTo(75 + Math.sin(a) * 30 - 14, 50, 75 + Math.sin(a) * 50 + 14, 30, 75 + Math.sin(a) * 66, 8);
        g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = c; g.lineWidth = 4.5; g.stroke();
      }
      for (const [x, y, c] of [[30, 30, "#ff9fb2"], [120, 22, "#ffd45e"], [104, 56, "#8fc6f0"], [42, 60, "#8fd18a"], [88, 12, "#ff6b7a"]]) { rr(g, x - 5, y - 5, 10, 10, 2); fs(g, c, 3); }
      // the cone, point down, with its candy stripes and a gold rim
      g.save(); g.beginPath(); g.moveTo(44, 78); g.lineTo(106, 78); g.lineTo(80, 162); g.lineTo(70, 162); g.closePath(); g.fillStyle = "#fffaf3"; g.fill(); g.clip();
      g.fillStyle = "#ff8296"; for (let i = -2; i < 6; i++) { g.beginPath(); g.moveTo(30 + i * 26, 70); g.lineTo(46 + i * 26, 70); g.lineTo(16 + i * 26, 170); g.lineTo(0 + i * 26, 170); g.closePath(); g.fill(); }
      g.restore();
      g.beginPath(); g.moveTo(44, 78); g.lineTo(106, 78); g.lineTo(80, 162); g.lineTo(70, 162); g.closePath(); fs(g, null, 6);
      ell(g, 75, 78, 33, 8); fs(g, "#ffcf4d", 5);
      ell(g, 75, 78, 22, 4); g.fillStyle = "#8a5a3a"; g.fill();
    });
  }
  function duck() {   // the Rubber Duck: a squeaky yellow duck with an orange bill and a little shine
    return bake(160, 140, (g) => {
      ell(g, 82, 130, 58, 7); g.fillStyle = "rgba(0,0,0,.1)"; g.fill();
      // the body, its tail flicked up behind
      g.beginPath(); g.moveTo(22, 74); g.quadraticCurveTo(14, 54, 30, 60); g.quadraticCurveTo(44, 70, 60, 72); g.quadraticCurveTo(110, 62, 136, 88); g.quadraticCurveTo(142, 126, 84, 126); g.quadraticCurveTo(26, 126, 22, 74); g.closePath(); fs(g, "#ffd45e", 6);
      // the wing
      g.beginPath(); g.moveTo(56, 90); g.quadraticCurveTo(86, 80, 104, 96); g.quadraticCurveTo(88, 112, 60, 104); g.closePath(); fs(g, "#f2bc3a", 4.5);
      // the head
      circ(g, 106, 48, 30); fs(g, "#ffd45e", 6);
      // the bill
      g.beginPath(); g.moveTo(130, 48); g.quadraticCurveTo(156, 44, 156, 56); g.quadraticCurveTo(150, 66, 130, 62); g.closePath(); fs(g, "#ff9a3c", 5);
      g.beginPath(); g.moveTo(132, 56); g.lineTo(152, 56); g.strokeStyle = "#d9772a"; g.lineWidth = 3; g.stroke();
      // the eye, a cheek, a shine
      circ(g, 112, 40, 5.5); g.fillStyle = O; g.fill(); circ(g, 113.5, 38.5, 1.8); g.fillStyle = "#fff"; g.fill();
      ell(g, 118, 56, 6, 3.5); g.fillStyle = "#ffb0a0"; g.fill();
      ell(g, 94, 32, 8, 4.5, -0.6); g.fillStyle = "#fff2b8"; g.fill();
    });
  }
  function partyHat(col) {   // a little paper party hat (for every racer after a Party Popper), with a pom-pom and dots
    return bake(60, 80, (g) => {
      g.beginPath(); g.moveTo(8, 72); g.lineTo(30, 12); g.lineTo(52, 72); g.quadraticCurveTo(30, 80, 8, 72); g.closePath(); fs(g, col, 4.5);
      for (const [x, y] of [[24, 54], [36, 60], [30, 38], [22, 66], [40, 44]]) { circ(g, x, y, 3); g.fillStyle = "#fffaf3"; g.fill(); }
      circ(g, 30, 12, 8); fs(g, "#fffaf3", 4);
      ell(g, 30, 73, 23, 5); fs(g, "#ffd45e", 3.5);
    });
  }
  function splat(plain) {   // cream on a friend's head after a pie (plain: the drips on your screen, no cherry)
    return bake(200, 130, (g) => {
      g.beginPath(); g.moveTo(14, 70);
      g.bezierCurveTo(0, 30, 50, 10, 70, 24); g.bezierCurveTo(90, -4, 130, 4, 136, 26); g.bezierCurveTo(170, 12, 200, 46, 186, 70);
      g.lineTo(178, 104); g.quadraticCurveTo(170, 116, 164, 104); g.lineTo(158, 78); g.lineTo(120, 82); g.lineTo(116, 118); g.quadraticCurveTo(106, 130, 98, 116);
      g.lineTo(92, 82); g.lineTo(52, 80); g.lineTo(46, 100); g.quadraticCurveTo(38, 110, 32, 98); g.lineTo(28, 78); g.closePath(); fs(g, "#fffaf3", 6);
      if (plain) { ell(g, 70, 40, 22, 9, -0.2); g.fillStyle = "#fff"; g.fill(); return; }   // a flat shine instead of the cherry
      circ(g, 104, 22, 15); fs(g, "#ff6b7a", 5); ell(g, 98, 16, 4, 3); g.fillStyle = "#fff"; g.fill();
    });
  }
  function sparkStar(col) { return bake(48, 48, (g) => { star(g, 24, 24, 20, 9); fs(g, col, 4); }); }
  function puff() { return bake(80, 70, (g) => { g.beginPath(); g.arc(28, 40, 20, Math.PI * 0.6, Math.PI * 1.7); g.arc(46, 26, 18, Math.PI * 1.1, Math.PI * 2); g.arc(56, 44, 16, -Math.PI / 2, Math.PI * 0.7); g.closePath(); fs(g, "#fffaf3", 4); }); }

  // Baba's star flag (the house skips the chequered flag)
  function flag() {
    return bake(150, 220, (g) => {
      rr(g, 10, 6, 12, 210, 5); fs(g, "#c98a52", 5);
      g.beginPath(); g.moveTo(20, 14); g.quadraticCurveTo(80, 0, 140, 18); g.lineTo(140, 104); g.quadraticCurveTo(80, 86, 20, 100); g.closePath(); fs(g, "#fffaf3", 6);
      star(g, 80, 56, 30, 13); fs(g, "#ffd45e", 6);
    });
  }

  // ---------- the cast, and every friend's own kart (seen from behind) ----------
  // The kart canvas is 260 x 300: the driver's back-of-head drawing sits on top (drawn into 260 x 260 from the closet
  // viewBox "-40 -70 280 280"), and the back of the kart covers their body. Paint is bold and saturated (Jaime: racers
  // pop), outlines stay the house brown, and the friends keep their own fur colours.
  const KW = 260, KH = 300;
  // id: closet id; kart: its name; body: the paint (also the mini-map dot); shape: who draws it (KART below)
  const CAST = [
    { id: "capy", name: "Capy", kart: "Bubble Tub", body: "#2fa8f0", trim: "#fffaf3" },
    { id: "pepper", name: "Pepper", kart: "Blimp Buggy", body: "#ff5a4e", trim: "#1fc2b0", tail: ["ring", "#d9652f", "#fff1dc"] },
    { id: "luigi", name: "Luigi", kart: "Yarn Racer", body: "#2f2b3a", trim: "#fffaf3", tail: ["thin", "#7d7a8f"] },
    { id: "daisy", name: "Daisy", kart: "Carrot Rocket", body: "#ff7417", trim: "#2fbf4a", tail: ["puff", "#fffaf3"] },
    { id: "lion", name: "Lion", kart: "Royal Rook", body: "#d81f3c", trim: "#ffc61a", tail: ["tuft", "#ffcf7a", "#e8945a"] },
    { id: "cheese", name: "Cheese", kart: "Hamster Ball", body: "#ffb21a", trim: "#ff8a00" },
    { id: "gator", name: "Pickle", kart: "Swamp Skimmer", body: "#25b04f", trim: "#1b8a3d", tail: ["gator", "#8fd19a", "#5fae6c"] },
    { id: "leelee", name: "Leelee", kart: "Steamer Zoomer", body: "#7cc61e", trim: "#e9b04f", tail: ["puff", "#fffdf8"] },
    { id: "tumble", name: "Tumble", kart: "Sock Drawer Dash", body: "#8a52f0", trim: "#ffc61a", tail: ["ring", "#c9c3d3", "#6f6880"] },
    { id: "baba", name: "Baba", kart: "Choo-Choo Cruiser", body: "#e8302f", trim: "#3a2f36", tail: ["puff", "#8983aa"] },
    { id: "skunky", name: "Skunky", kart: "Cookie Tin", body: "#14bcc4", trim: "#fff1dc" },
    { id: "jingles", name: "Jingles", kart: "Big Top Buggy", body: "#ff2d55", trim: "#ffd21a", tail: ["puff", "#d9a066"] },
    { id: "mabel", name: "Mabel", kart: "Mailbox Zip", body: "#ffc800", trim: "#ff4b3a", tail: ["thin", "#ffb0c0"] },
    { id: "snowball", name: "Pudding", kart: "Starry Sled", body: "#2f45b8", trim: "#fffaf3", tail: ["puff", "#eef3f6"] },
    { id: "hazel", name: "Hazel", kart: "Acorn Roller", body: "#c8641c", trim: "#7a4a22" },
    { id: "lenteja", name: "Lenteja", kart: "Pom-Pom Plush", body: "#e23d9c", trim: "#fff1dc", tail: ["fluff", "#a6aab3", "#c4c8cf"] },
    { id: "pip", name: "Pip", kart: "Beach Bopper", body: "#00b4c8", trim: "#fffaf3", tail: ["flipper", "#a9c6dc"] },
    { id: "snowpig", name: "Snowball", kart: "Ribbon Runner", body: "#2fd09a", trim: "#ff6fae", tail: ["curl", "#ffc9cf"] },
    { id: "blueberry", name: "Blueberry", kart: "Saddle Wagon", body: "#5d3f9e", trim: "#9fc8f5", tail: ["tuft", "#7d72c4", "#5b4fa0"] },
    { id: "camel", name: "Camel", kart: "Parcel Hauler", body: "#f2a51a", trim: "#e2402c", tail: ["tuft", "#eecb92", "#b98a52"] },
    { id: "rosie", name: "Rosie", kart: "Teacup Twirler", body: "#fffaf3", trim: "#ff5fa0" },
  ];

  // ---- the back of every friend's head ----
  // The closet drawing (with any closet outfit) is kept, mirrored (left and right swap from behind), and the face is
  // painted over with the head's own shape in their fur, below a "hat line", so hats, crowns and fruit on top still show.
  // Ears are repainted solid (no pink insides from behind). Then each friend's back-of-head markings go on top.
  // All coordinates are the closet's (the house body: head about x 30-170, y 46-158).
  // Blueberry's mane from behind, "Shaggy Crown, clean" (Jaime, 2026-12-28; it replaces look A2, swept locks): the same
  // shaggy mane the closet draws over his crown (dress-up/tools/blueberry-spec.js, maneBack, printed here), seen from
  // behind as ONE silhouette with one outline, the side mane joined into it, his ears up through it, and a lock at the
  // nape. drop: every path of his front mane (the closet's faceExtra; his ears stay) and of the side mane behind his
  // head (the back silhouette takes it in, so it would only add a second outline).
  const BLUEBERRY_BACK = { late: true, m: "",
    drop: ["M36,84 Q31.9,7", "M52,58 Q61.0,4", "M88,46 Q91,52 ", "M112,46 Q109,5", "M100,56 Q101,7", "M89,60 Q88,68 ", "M111,60 Q112,6", "M100,26 Q101,3", "M48,50 Q44,58 ", "M152,50 Q156,5", "M68,54 Q62,60 ", "M132,54 Q138,6", "M140,52 C164", "M160,62 Q178", "M178,128 Q18", "M166,152 Q17"],
    top: "<g fill=\"#7a4e32\" stroke=\"#7a4e32\" stroke-width=\"9\" stroke-linejoin=\"round\"><path d=\"M32,76 Q30.9,62.5 36,50 Q42.8,38.8 54,32 Q60.4,36.8 64,44 Q70.0,36.0 76,28 Q86.9,17.6 100,10 Q113.1,17.6 124,28 Q130.0,36.0 136,44 Q139.6,36.8 146,32 Q159.6,40.4 168,54 Q178.6,63.1 184,76 Q194.8,90.3 198,108 Q190.5,111.9 182,112 Q191.1,127.8 192,146 Q181.3,145.4 172,140 Q178.8,155.3 178,172 Q165.1,166.6 156,156 Q146.7,139.2 146,120 Q146.1,133.7 140,146 Q129.0,126.4 128,104 Q124.6,116.4 116,126 Q107.6,113.2 106,98 Q99.7,102.7 92,104 Q85.1,97.2 82,88 Q76.5,91.4 70,92 Q63.1,85.2 60,76 Q56.2,78.0 52,78 Q41.8,79.4 32,76 Z\"/></g><g fill=\"#5b4fa0\"><path d=\"M32,76 Q30.9,62.5 36,50 Q42.8,38.8 54,32 Q60.4,36.8 64,44 Q70.0,36.0 76,28 Q86.9,17.6 100,10 Q113.1,17.6 124,28 Q130.0,36.0 136,44 Q139.6,36.8 146,32 Q159.6,40.4 168,54 Q178.6,63.1 184,76 Q194.8,90.3 198,108 Q190.5,111.9 182,112 Q191.1,127.8 192,146 Q181.3,145.4 172,140 Q178.8,155.3 178,172 Q165.1,166.6 156,156 Q146.7,139.2 146,120 Q146.1,133.7 140,146 Q129.0,126.4 128,104 Q124.6,116.4 116,126 Q107.6,113.2 106,98 Q99.7,102.7 92,104 Q85.1,97.2 82,88 Q76.5,91.4 70,92 Q63.1,85.2 60,76 Q56.2,78.0 52,78 Q41.8,79.4 32,76 Z\"/></g><g transform=\"translate(0,-6)\"><path d=\"M68,62 C60,48 61,30 70,14 C82,24 90,40 90,56 Z\" fill=\"#7a4e32\" stroke=\"#7a4e32\" stroke-width=\"10\" stroke-linejoin=\"round\"/><path d=\"M132,62 C140,48 139,30 130,14 C118,24 110,40 110,56 Z\" fill=\"#7a4e32\" stroke=\"#7a4e32\" stroke-width=\"10\" stroke-linejoin=\"round\"/><path d=\"M68,62 C60,48 61,30 70,14 C82,24 90,40 90,56 Z\" fill=\"#93b6ea\"/><path d=\"M132,62 C140,48 139,30 130,14 C118,24 110,40 110,56 Z\" fill=\"#93b6ea\"/></g><defs><mask id=\"bkblueberrym\" maskUnits=\"userSpaceOnUse\" x=\"-60\" y=\"-60\" width=\"320\" height=\"380\"><g transform=\"translate(0,-6)\"><path d=\"M68,62 C60,48 61,30 70,14 C82,24 90,40 90,56 Z\" fill=\"#fff\"/><path d=\"M132,62 C140,48 139,30 130,14 C118,24 110,40 110,56 Z\" fill=\"#fff\"/></g></mask></defs><path d=\"M52,52 Q61.0,42.8 72,36 Q75.6,39.5 78,44 Q81.6,40.5 86,38 Q92.7,43.3 98,50 Q98.7,56.0 98,62 Q75.0,64.8 52,62 Q51.4,57.0 52,52 Z M148,62 Q125.0,64.8 102,62 Q101.3,56.0 102,50 Q107.3,43.3 114,38 Q118.5,40.4 122,44 Q124.5,39.6 128,36 Q139.0,42.8 148,52 Q148.6,57.0 148,62 Z\" fill=\"#5b4fa0\"/><g mask=\"url(#bkblueberrym)\"><path d=\"M52,52 Q61.0,42.8 72,36 Q75.6,39.5 78,44 Q81.6,40.5 86,38 Q92.7,43.3 98,50 Q98.7,56.0 98,62 Q75.0,64.8 52,62 Q51.4,57.0 52,52 Z M148,62 Q125.0,64.8 102,62 Q101.3,56.0 102,50 Q107.3,43.3 114,38 Q118.5,40.4 122,44 Q124.5,39.6 128,36 Q139.0,42.8 148,52 Q148.6,57.0 148,62 Z\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"5\" stroke-linejoin=\"round\"/></g><path d=\"M86,40 Q89,50 90,58\" fill=\"none\" stroke=\"#7d72c4\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M114,40 Q111,50 110,58\" fill=\"none\" stroke=\"#7d72c4\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M128,106 Q132,118 135,126\" fill=\"none\" stroke=\"#7d72c4\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M100,50 Q104,68 104,90\" fill=\"none\" stroke=\"#7d72c4\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M144,64 Q154,100 154,134\" fill=\"none\" stroke=\"#7d72c4\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M76,56 Q72,70 72,84\" fill=\"none\" stroke=\"#7d72c4\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M100,26 Q101,32 100,38\" fill=\"none\" stroke=\"#7d72c4\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M170,68 Q182,86 188,102\" fill=\"none\" stroke=\"#7d72c4\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M178,124 Q184,134 186,140\" fill=\"none\" stroke=\"#7d72c4\" stroke-width=\"3\" stroke-linecap=\"round\"/><g fill=\"#7a4e32\" stroke=\"#7a4e32\" stroke-width=\"9\" stroke-linejoin=\"round\"><path d=\"M88,160 C100,156 116,160 124,170 C132,180 136,192 134,204 C128,198 122,194 116,192 C118,198 116,204 112,208 C104,194 96,182 86,170 Z\"/></g><g fill=\"#5b4fa0\"><path d=\"M88,160 C100,156 116,160 124,170 C132,180 136,192 134,204 C128,198 122,194 116,192 C118,198 116,204 112,208 C104,194 96,182 86,170 Z\"/></g><path d=\"M100,164 Q116,172 124,190\" fill=\"none\" stroke=\"#7d72c4\" stroke-width=\"3\" stroke-linecap=\"round\"/>" };
  const BACKS = {
    tumble: { m: '<path d="M40,96 Q100,70 160,96 L160,40 L40,40 Z" fill="#a8a0b8"/><path d="M60,150 Q100,166 140,150" fill="none" stroke="#e9e4ef" stroke-width="12" stroke-linecap="round"/>' },
    capy: { m: '' },
    baba: { m: '' },
    skunky: { m: '<path d="M86,30 L114,30 L112,170 Q100,176 88,170 Z" fill="#fffaf2"/>' },
    leelee: { ear: "#5e5359", m: '' },
    jingles: { m: '' },
    daisy: { m: '' },
    mabel: { m: '' },
    snowball: { m: '' },
    hazel: { m: '<path d="M54,150 Q100,170 146,150" fill="none" stroke="#f8cfa0" stroke-width="12" stroke-linecap="round"/>' },
    lion: { line: 30, cover: "#e8945a", m: '<g fill="none" stroke="#c9733e" stroke-width="5" stroke-linecap="round"><path d="M70,70 Q80,92 66,112"/><path d="M100,62 Q112,88 98,110"/><path d="M130,70 Q140,92 126,114"/><path d="M80,118 Q92,138 78,152"/><path d="M118,120 Q130,140 116,154"/></g>' },
    pepper: { m: '' },
    lenteja: { head: "M33.1,85.9", m: '<g fill="none" stroke="#c4c8cf" stroke-width="5" stroke-linecap="round"><path d="M64,92 q10,-10 20,0"/><path d="M104,86 q10,-10 20,0"/><path d="M84,120 q10,-10 20,0"/><path d="M58,134 q8,-8 16,0"/><path d="M122,128 q10,-10 20,0"/></g>' },
    pip: { m: '' },
    luigi: { m: '' },
    cheese: { m: '<ellipse cx="100" cy="162" rx="54" ry="26" fill="#ffe7c2"/>' },
    snowpig: { m: '' },
    blueberry: BLUEBERRY_BACK,   // his mane, from behind (above)
    gator: { m: '<g fill="#5fae6c" stroke="#7a4e32" stroke-width="3"><ellipse cx="100" cy="62" rx="6" ry="8"/><ellipse cx="100" cy="84" rx="7" ry="9"/><ellipse cx="100" cy="108" rx="7.5" ry="10"/><ellipse cx="100" cy="134" rx="8" ry="10.5"/></g>' },
    camel: { m: '' },
  };
  const isOutline = (c) => !c || c === "none" || /^#7a4e32$/i.test(c);
  const fillOf = (el) => el.getAttribute("fill") || (el.parentNode && el.parentNode.getAttribute && el.parentNode.getAttribute("fill")) || "";
  const firstY = (d) => { const m = /^\s*M\s*(-?[\d.]+)[ ,]+(-?[\d.]+)/.exec(d || ""); return m ? +m[2] : 999; };
  // svg: the closet drawing string; hat: true when a closet hat may sit on the head (then the top of the head and the
  // ears stay as the closet drew them, so the hat isn't painted over)
  function backView(svg, id, hat) {
    const keepEars = hat;
    let doc;
    try { doc = new DOMParser().parseFromString(svg, "image/svg+xml"); } catch (e) { return svg; }
    const root = doc.documentElement; if (!root || root.nodeName !== "svg") return svg;
    const NS = "http://www.w3.org/2000/svg", B = BACKS[id] || {}, pre = "bk" + id.replace(/\W/g, "");
    let extra = "";
    if (id === "rosie") {
      // the teapot: her face is the last few shapes after the lid; from behind it's just the pot and its pattern
      const kids = [...root.childNodes]; let lastG = -1; kids.forEach((n, i) => { if (n.nodeName === "g") lastG = i; });
      kids.forEach((n, i) => { if (i > lastG && n.nodeName !== "defs" && n.nodeName !== "style") root.removeChild(n); });
    } else {
      if (B.drop) for (const p of [...root.getElementsByTagName("path")]) if (B.drop.some((x) => (p.getAttribute("d") || "").startsWith(x))) p.remove();
      const paths = [...root.getElementsByTagName("path")], hp = B.head || "M100,5";
      const head = paths.find((p) => (p.getAttribute("d") || "").startsWith(hp) && !isOutline(fillOf(p)) && !/url\(/.test(fillOf(p)));
      if (head) {
        const d = head.getAttribute("d"), tf = head.getAttribute("transform") || "", T = tf ? ` transform="${tf}"` : "";
        const fur = B.cover || fillOf(head);
        // the ears: siblings before the head in the outline group, starting high up
        // the ears: shapes in the outline groups (the closet draws the brown outline as a fat stroke under each fill)
        // that start high up, i.e. not the body, arms or feet
        const inOutline = (p) => p.parentNode && p.parentNode.getAttribute && p.parentNode.getAttribute("stroke") === "#7a4e32" && p.parentNode.getAttribute("fill") === "#7a4e32";
        let ears = "";
        if (!keepEars) {
          for (const p of paths) {
            if (!inOutline(p)) continue;
            const pd = p.getAttribute("d"); if (!pd || pd === d || firstY(pd) > 100) continue;
            const twin = paths.find((q) => q !== p && q.getAttribute("d") === pd && !isOutline(fillOf(q)));
            const ef = B.ear || (B.cover ? fur : twin ? fillOf(twin) : fur), pt = p.getAttribute("transform"), PT = pt ? ` transform="${pt}"` : "";
            ears += `<path d="${pd}"${PT} fill="#7a4e32" stroke="#7a4e32" stroke-width="10" stroke-linejoin="round"/><path d="${pd}"${PT} fill="${ef}"/>`;
          }
        }
        const line = hat ? 76 : -300;
        // Capy's fruit always sits on top: lift it out and put it back over the new head
        let fruit = "";
        if (id === "capy") for (const n of [...root.getElementsByTagName("g")]) if (/^translate\(1[01]\d 5\d\)/.test(n.getAttribute("transform") || "")) fruit += new XMLSerializer().serializeToString(n);
        extra = `<defs><clipPath id="${pre}o"><path clip-rule="evenodd" d="M-300,-300H500V500H-300Z ${d}"${T}/></clipPath>` +
          `<clipPath id="${pre}l"><rect x="-300" y="${line}" width="800" height="600"/></clipPath><clipPath id="${pre}h"><path d="${d}"${T}/></clipPath></defs>` +
          (ears ? `<g clip-path="url(#${pre}o)">${ears}</g>` : "") +
          `<g clip-path="url(#${pre}l)"><path d="${d}"${T} fill="none" stroke="#7a4e32" stroke-width="10" stroke-linejoin="round"/><path d="${d}"${T} fill="${fur}"/>` +
          `<g clip-path="url(#${pre}h)">${B.late ? "" : B.m || ""}` +
          // the crown whorl and the nape: what tells you it's the back of a head (B.late: a mane that lies over the nape
          // instead, and hides the whorl; B.top: a piece over the head's edge, e.g. a mane tuft between the ears)
          (B.late ? "" : `<path d="M92,70 q10,4 8,18 M104,68 q9,6 5,19" fill="none" stroke="${shade(fur, -0.1)}" stroke-width="4" stroke-linecap="round"/>`) +
          `<path d="M66,146 q6,8 12,0 q6,8 12,0 q6,8 12,0 q6,8 12,0 q6,8 12,0 q6,8 12,0" fill="none" stroke="${shade(fur, -0.14)}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` +
          `${B.late ? B.m || "" : ""}</g>${B.top || ""}</g>` + (fruit ? `<g${T}>${fruit}</g>` : "");
      }
    }
    const g = doc.createElementNS(NS, "g"); g.setAttribute("transform", "translate(200 0) scale(-1 1)");
    for (const n of [...root.childNodes]) if (n.nodeName !== "style" && n.nodeName !== "defs") g.appendChild(n);
    root.appendChild(g);
    let out = new XMLSerializer().serializeToString(root);
    if (extra) out = out.replace(/<\/svg>\s*$/, `<g transform="translate(200 0) scale(-1 1)">${extra}</g></svg>`);
    return out;
  }

  // ---- kart pieces ----
  const EMBLEMS = {
    yuzu: (g, x, y) => { circ(g, x, y, 11); fs(g, "#ffcf3f", 3.5); ell(g, x + 6, y - 11, 7, 3.5, -0.5); fs(g, "#8fd18a", 3); },
    prop: (g, x, y) => { ell(g, x - 11, y, 11, 4.5, 0.25); fs(g, "#fffaf3", 3); ell(g, x + 11, y, 11, 4.5, 0.25); fs(g, "#fffaf3", 3); circ(g, x, y, 5); fs(g, "#ffc61a", 3); },
    bow: (g, x, y) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x - 15, y - 9); g.lineTo(x - 15, y + 9); g.closePath(); fs(g, "#e8323c", 3); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 15, y - 9); g.lineTo(x + 15, y + 9); g.closePath(); fs(g, "#e8323c", 3); circ(g, x, y, 4.5); fs(g, "#c41f2a", 2.5); },
    carrot: (g, x, y) => { g.beginPath(); g.moveTo(x - 9, y - 6); g.lineTo(x + 9, y - 6); g.lineTo(x, y + 13); g.closePath(); fs(g, "#ff8a1f", 3.5); g.beginPath(); g.moveTo(x, y - 7); g.lineTo(x - 6, y - 15); g.moveTo(x, y - 7); g.lineTo(x + 6, y - 15); g.strokeStyle = "#2fbf4a"; g.lineWidth = 4; g.stroke(); },
    crown: (g, x, y) => { g.beginPath(); g.moveTo(x - 13, y + 8); g.lineTo(x - 14, y - 8); g.lineTo(x - 6, y - 1); g.lineTo(x, y - 11); g.lineTo(x + 6, y - 1); g.lineTo(x + 14, y - 8); g.lineTo(x + 13, y + 8); g.closePath(); fs(g, "#ffc61a", 3.5); },
    wheel: (g, x, y) => { circ(g, x, y, 11); fs(g, "#cfe8f7", 3.5); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; g.beginPath(); g.moveTo(x + Math.cos(a) * 10, y + Math.sin(a) * 10); g.lineTo(x - Math.cos(a) * 10, y - Math.sin(a) * 10); g.strokeStyle = O; g.lineWidth = 2.5; g.stroke(); } },
    hearts: (g, x, y) => { for (const s of [-1, 1]) { const cx = x + s * 9; g.beginPath(); g.moveTo(cx, y + 8); g.bezierCurveTo(cx - 13, y - 1, cx - 7, y - 11, cx, y - 4); g.bezierCurveTo(cx + 7, y - 11, cx + 13, y - 1, cx, y + 8); fs(g, "#ff4f86", 3); } g.beginPath(); g.moveTo(x - 2, y - 2); g.lineTo(x + 2, y - 2); g.strokeStyle = O; g.lineWidth = 3; g.stroke(); },
    dumpling: (g, x, y) => { g.beginPath(); g.moveTo(x - 14, y + 7); g.quadraticCurveTo(x - 14, y - 10, x, y - 10); g.quadraticCurveTo(x + 14, y - 10, x + 14, y + 7); g.closePath(); fs(g, "#fffaf3", 3); g.beginPath(); g.moveTo(x - 5, y - 9); g.lineTo(x - 3, y - 3); g.moveTo(x + 5, y - 9); g.lineTo(x + 3, y - 3); g.moveTo(x, y - 10); g.lineTo(x, y - 3); g.strokeStyle = O; g.lineWidth = 2; g.stroke(); },
    star: (g, x, y, c) => { star(g, x, y, 12, 5.5); fs(g, c || "#ffd45e", 3.5); },
    cookie: (g, x, y) => { circ(g, x, y, 12); fs(g, "#e0a35a", 3.5); g.fillStyle = "#6b4630"; for (const [a, b] of [[-5, -4], [4, -5], [-1, 3], [6, 4], [-6, 5]]) { circ(g, x + a, y + b, 1.9); g.fill(); } },
    letter: (g, x, y) => { rr(g, x - 15, y - 9, 30, 19, 3); fs(g, "#fffaf3", 3); g.beginPath(); g.moveTo(x - 14, y - 8); g.lineTo(x, y + 2); g.lineTo(x + 14, y - 8); g.strokeStyle = O; g.lineWidth = 2.5; g.stroke(); circ(g, x, y + 2, 3.5); fs(g, "#ff4b3a", 2); },
    flake: (g, x, y) => { g.strokeStyle = "#fffaf3"; g.lineWidth = 3.5; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; g.beginPath(); g.moveTo(x + Math.cos(a) * 12, y + Math.sin(a) * 12); g.lineTo(x - Math.cos(a) * 12, y - Math.sin(a) * 12); g.stroke(); } circ(g, x, y, 3); g.fillStyle = "#fffaf3"; g.fill(); },
    leaf: (g, x, y) => { g.beginPath(); g.moveTo(x - 13, y + 6); g.quadraticCurveTo(x - 10, y - 12, x + 13, y - 8); g.quadraticCurveTo(x + 8, y + 10, x - 13, y + 6); fs(g, "#2fbf4a", 3); g.beginPath(); g.moveTo(x - 10, y + 4); g.lineTo(x + 8, y - 5); g.strokeStyle = O; g.lineWidth = 2; g.stroke(); },
    lentil: (g, x, y) => { ell(g, x - 6, y + 2, 7, 5, -0.3); fs(g, "#c9a05a", 2.5); ell(g, x + 6, y - 1, 7, 5, 0.3); fs(g, "#a5b35a", 2.5); ell(g, x, y + 6, 6, 4.5); fs(g, "#d98c52", 2.5); },
    ball: (g, x, y) => { const cols = ["#ff4b3a", "#ffd21a", "#1f8cff", "#fffaf3"]; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x, y); g.arc(x, y, 13, i * Math.PI / 2, (i + 1) * Math.PI / 2); g.closePath(); g.fillStyle = cols[i]; g.fill(); } circ(g, x, y, 13); fs(g, null, 3.5); circ(g, x, y, 3.5); fs(g, "#fffaf3", 2); },
    ribbon: (g, x, y) => { EMBLEMS.bow(g, x, y); },
    parcel: (g, x, y) => { rr(g, x - 13, y - 10, 26, 20, 3); fs(g, "#e2b072", 3); g.beginPath(); g.moveTo(x, y - 10); g.lineTo(x, y + 10); g.moveTo(x - 13, y); g.lineTo(x + 13, y); g.strokeStyle = "#e2402c"; g.lineWidth = 3; g.stroke(); },
    horseshoe: (g, x, y) => { g.beginPath(); g.arc(x, y - 4, 10, -0.25, Math.PI + 0.25); g.lineCap = "round"; g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = "#ffc61a"; g.lineWidth = 4.5; g.stroke();
      g.fillStyle = O; for (const a of [0.35, 1.2, 1.95, 2.8]) { circ(g, x + Math.cos(a) * 10, y - 4 + Math.sin(a) * 10, 1.3); g.fill(); } },
    rose: (g, x, y) => { circ(g, x, y, 10); fs(g, "#ff6fa8", 3); g.beginPath(); g.arc(x, y, 5, 0, 5); g.strokeStyle = "#c73f7a"; g.lineWidth = 2; g.stroke(); ell(g, x - 12, y + 6, 6, 3, 0.4); fs(g, "#5fbf6a", 2); ell(g, x + 12, y + 6, 6, 3, -0.4); fs(g, "#5fbf6a", 2); },
  };
  // the standard body: a wide rounded back panel
  function stdBody(g, col, top) {
    top = top || 206;
    g.beginPath(); g.moveTo(40, top); g.quadraticCurveTo(130, top - 16, 220, top); g.lineTo(234, 258); g.quadraticCurveTo(130, 278, 26, 258); g.closePath(); fs(g, col, 7);
    g.beginPath(); g.moveTo(52, top + 6); g.quadraticCurveTo(130, top - 7, 208, top + 6); g.strokeStyle = shade(col, 0.32); g.lineWidth = 7; g.stroke();
  }
  function plate(g, emblem, x, y, col) { rr(g, (x || 130) - 38, (y || 237) - 15, 76, 30, 11); fs(g, col || "#fffaf3", 5); (EMBLEMS[emblem] || EMBLEMS.star)(g, x || 130, y || 237); }
  function bumper(g, col) { rr(g, 30, 254, 200, 20, 10); fs(g, col, 6); for (const x of [74, 186]) { circ(g, x, 266, 9); fs(g, "#ffe08a", 5); circ(g, x, 266, 3.5); g.fillStyle = "#ff9a2e"; g.fill(); } }
  function tyres(g, kind, col) {
    for (const x of [10, 198]) {
      const cx = x + 26;
      if (kind === "yarn") {
        circ(g, cx, 252, 34); fs(g, col, 6); g.strokeStyle = shade(col, -0.25); g.lineWidth = 3.5;
        for (const [a, r] of [[0.3, 22], [1.4, 26], [2.6, 18], [4, 24]]) { g.beginPath(); g.arc(cx, 252, r, a, a + 1.9); g.stroke(); }
      } else if (kind === "cookie") {
        circ(g, cx, 252, 33); fs(g, "#e0a35a", 6); g.fillStyle = "#6b4630";
        for (const [a, b] of [[-12, -10], [10, -14], [-2, 4], [14, 10], [-14, 14], [2, 22], [-6, -22]]) { circ(g, cx + a, 252 + b, 4); g.fill(); }
      } else {
        rr(g, x, 214, 52, 76, 16); fs(g, "#4f4247", 6);
        g.strokeStyle = "#6e5f64"; g.lineWidth = 5; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x + 10, 230 + i * 16); g.lineTo(x + 42, 230 + i * 16); g.stroke(); }
        if (kind === "star") { circ(g, cx, 252, 15); fs(g, "#ffd21a", 4); star(g, cx, 252, 10, 4.5); fs(g, "#ff2d55", 2.5); }
      }
    }
  }
  function tail(g, t) {
    if (!t) return;
    const [kind, c1, c2] = t;
    const path = (w, col, dash) => { g.beginPath(); g.moveTo(160, 214); g.bezierCurveTo(206, 236, 244, 214, 238, 166); g.lineWidth = w; g.strokeStyle = col; g.setLineDash(dash || []); g.lineCap = dash ? "butt" : "round"; g.stroke(); g.setLineDash([]); g.lineCap = "round"; };
    if (kind === "ring") { path(30, O); path(22, c1); path(22, c2, [9, 13]); }
    else if (kind === "thin") { g.beginPath(); g.moveTo(160, 216); g.bezierCurveTo(214, 240, 236, 190, 222, 168); g.quadraticCurveTo(214, 156, 228, 150); g.lineWidth = 15; g.strokeStyle = O; g.stroke(); g.lineWidth = 8; g.strokeStyle = c1; g.stroke(); }
    else if (kind === "tuft") { g.beginPath(); g.moveTo(160, 216); g.bezierCurveTo(214, 240, 236, 196, 226, 172); g.lineWidth = 15; g.strokeStyle = O; g.stroke(); g.lineWidth = 8; g.strokeStyle = c1; g.stroke(); ell(g, 226, 164, 12, 15, 0.3); fs(g, c2, 5); }
    else if (kind === "curl") { g.beginPath(); g.moveTo(150, 214); g.bezierCurveTo(176, 214, 186, 196, 174, 190); g.bezierCurveTo(162, 184, 160, 204, 176, 204); g.bezierCurveTo(192, 204, 196, 186, 186, 176); g.lineWidth = 14; g.strokeStyle = O; g.stroke(); g.lineWidth = 7; g.strokeStyle = c1; g.stroke(); }
    else if (kind === "puff") { circ(g, 130, 206, 17); fs(g, c1, 6); ell(g, 125, 201, 6, 4, -0.4); g.fillStyle = "rgba(255,255,255,.5)"; g.fill(); }
    else if (kind === "gator") {   // a chunky tail out over the side, with a row of knobbly bumps
      g.beginPath(); g.moveTo(150, 206); g.bezierCurveTo(196, 196, 236, 208, 252, 246); g.quadraticCurveTo(232, 236, 156, 236); g.closePath(); fs(g, c1, 6);
      for (let i = 0; i < 4; i++) { const x = 172 + i * 20, y = 206 + i * 7; g.beginPath(); g.arc(x, y, 6 - i, Math.PI * 1.05, Math.PI * 1.95); g.closePath(); fs(g, c2, 3); }
    }
    else if (kind === "fluff") { g.beginPath(); g.moveTo(156, 214); g.bezierCurveTo(212, 240, 250, 206, 236, 150); g.lineWidth = 46; g.strokeStyle = O; g.stroke(); g.lineWidth = 36; g.strokeStyle = c1; g.stroke(); g.lineWidth = 6; g.strokeStyle = c2; g.beginPath(); g.moveTo(196, 220); g.quadraticCurveTo(222, 204, 226, 176); g.stroke(); }
    else if (kind === "flipper") { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(130 + s * 8, 204); g.quadraticCurveTo(130 + s * 34, 200, 130 + s * 42, 182); g.quadraticCurveTo(130 + s * 22, 186, 130 + s * 6, 196); g.closePath(); fs(g, c1, 5); } }
  }

  // every friend's own kart: back(g) behind the driver, seat(g) the seat back, body(g) the rear panel and its bits
  const KART = {
    capy: { body(g, k) {   // a bathtub with a rolled rim, bubbles and gold feet
      for (const x of [44, 216]) { g.beginPath(); g.moveTo(x - 14, 252); g.quadraticCurveTo(x, 290, x + 14, 252); g.closePath(); fs(g, "#ffc61a", 5); }
      g.beginPath(); g.moveTo(26, 204); g.lineTo(234, 204); g.quadraticCurveTo(232, 268, 180, 270); g.lineTo(80, 270); g.quadraticCurveTo(28, 268, 26, 204); g.closePath(); fs(g, k.body, 7);
      ell(g, 70, 236, 14, 8, -0.4); g.fillStyle = shade(k.body, 0.35); g.fill();
      rr(g, 16, 192, 228, 22, 11); fs(g, "#fffaf3", 6);
      for (const [x, y, r] of [[56, 186, 14], [80, 180, 10], [190, 186, 15], [168, 182, 9], [212, 182, 8]]) { circ(g, x, y, r); fs(g, "rgba(255,255,255,.92)", 4); }
      plate(g, "yuzu", 130, 240);
    } },
    pepper: {   // a blimp gondola with teal tail fins and a propeller
      back(g, k) { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(130 + s * 70, 214); g.lineTo(130 + s * 124, 150); g.quadraticCurveTo(130 + s * 132, 142, 130 + s * 126, 178); g.lineTo(130 + s * 104, 226); g.closePath(); fs(g, k.trim, 6); } },
      body(g, k) {
        g.beginPath(); g.moveTo(30, 214); g.quadraticCurveTo(130, 176, 230, 214); g.quadraticCurveTo(244, 252, 214, 266); g.quadraticCurveTo(130, 284, 46, 266); g.quadraticCurveTo(16, 252, 30, 214); g.closePath(); fs(g, k.body, 7);
        g.beginPath(); g.moveTo(150, 200); g.quadraticCurveTo(144, 236, 152, 274); g.strokeStyle = "#fff1dc"; g.lineWidth = 8; g.stroke();
        for (const s of [-1, 1]) { g.beginPath(); g.moveTo(130 + s * 92, 246); g.lineTo(130 + s * 128, 236); g.lineTo(130 + s * 124, 260); g.closePath(); fs(g, k.trim, 5); }
        circ(g, 104, 242, 22); fs(g, "#fff1dc", 5); EMBLEMS.prop(g, 104, 242);
      } },
    luigi: { wheel: "yarn", wcol: "#ff5c8a",   // tuxedo black with a white shirt front, a red bow tie and yarn-ball wheels
      body(g, k) {
        stdBody(g, k.body);
        g.beginPath(); g.moveTo(98, 200); g.lineTo(162, 200); g.lineTo(150, 270); g.lineTo(110, 270); g.closePath(); fs(g, "#fffaf3", 5);
        EMBLEMS.bow(g, 130, 216); for (const y of [238, 256]) { circ(g, 130, y, 4); fs(g, "#2f2b3a", 0); }
        g.beginPath(); g.moveTo(236, 270); g.bezierCurveTo(252, 280, 246, 296, 258, 296); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); g.strokeStyle = "#ff5c8a"; g.lineWidth = 3; g.stroke();
      } },
    daisy: {   // a carrot: orange with little ridges, and a fan of leaves for fins
      back(g, k) { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const a = (-0.35 - i * 0.32) * s, x0 = 130 + s * 64, y0 = 214; g.save(); g.translate(x0, y0); g.rotate(a + (s > 0 ? 0 : Math.PI) * 0); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * 18, -40, s * 6, -78 + i * 8); g.quadraticCurveTo(-s * 14, -40, 0, 0); fs(g, i % 2 ? "#4fd35f" : k.trim, 5); g.restore(); } },
      body(g, k) {
        g.beginPath(); g.moveTo(34, 204); g.quadraticCurveTo(130, 186, 226, 204); g.quadraticCurveTo(232, 248, 196, 268); g.quadraticCurveTo(130, 288, 64, 268); g.quadraticCurveTo(28, 248, 34, 204); g.closePath(); fs(g, k.body, 7);
        g.strokeStyle = shade(k.body, -0.22); g.lineWidth = 4; for (const [x, y, w] of [[52, 226, 22], [190, 222, 24], [70, 252, 18], [176, 254, 20]]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y + 4, x + w, y); g.stroke(); }
        plate(g, "carrot", 130, 238);
      } },
    lion: {   // a royal rook: castle battlements along the top, gold trim and a crown
      body(g, k) {
        rr(g, 26, 200, 208, 68, 14); fs(g, k.body, 7);
        for (let i = 0; i < 5; i++) { rr(g, 30 + i * 42, 184, 30, 26, 5); fs(g, k.body, 6); }
        rr(g, 26, 206, 208, 10, 4); fs(g, k.trim, 4);
        g.beginPath(); g.moveTo(30, 262); for (let i = 0; i < 10; i++) g.arc(40 + i * 20.2, 262, 10, Math.PI, 0, true); g.lineTo(230, 262); g.closePath(); fs(g, k.trim, 4);
        plate(g, "crown", 130, 236);
      } },
    cheese: {   // a hamster ball on a swiss-cheese base, with a little wheel badge
      body(g, k) {
        rr(g, 30, 206, 200, 62, 26); fs(g, k.body, 7);
        g.fillStyle = shade(k.body, -0.16); for (const [x, y, r] of [[54, 228, 8], [76, 252, 6], [196, 226, 9], [178, 252, 6], [206, 250, 4]]) { circ(g, x, y, r); g.fill(); }
        plate(g, "wheel", 130, 238);
        circ(g, 130, 164, 100); g.fillStyle = "rgba(190,230,255,.22)"; g.fill(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
        circ(g, 130, 164, 93); g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 4; g.stroke();
        g.beginPath(); g.arc(130, 164, 82, Math.PI * 1.1, Math.PI * 1.45); g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 9; g.stroke();
        rr(g, 30, 200, 200, 14, 7); fs(g, k.trim, 5);
      } },
    gator: {   // a swamp skimmer: a boat hull with knobbly ridges, a lily pad and heart glasses on the back
      body(g, k) {
        g.beginPath(); g.moveTo(22, 202); g.lineTo(238, 202); g.quadraticCurveTo(232, 262, 130, 280); g.quadraticCurveTo(28, 262, 22, 202); g.closePath(); fs(g, k.body, 7);
        g.fillStyle = k.trim; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(34 + i * 24, 204, 9, Math.PI, 0); g.closePath(); g.fill(); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); }
        ell(g, 204, 244, 18, 9, 0.2); fs(g, "#6fd36a", 4); circ(g, 208, 238, 6); fs(g, "#ff9fc4", 3);
        plate(g, "hearts", 130, 236);
      } },
    leelee: {   // a dim-sum steamer for a seat, and bamboo panels
      seat(g, k) { ell(g, 130, 196, 96, 34); fs(g, k.trim, 7); g.strokeStyle = shade(k.trim, -0.2); g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(44 + i * 21, 176); g.lineTo(48 + i * 21, 216); g.stroke(); } },
      body(g, k) {
        for (let i = 0; i < 4; i++) { rr(g, 28 + i * 52, 204, 52, 64, 14); fs(g, i % 2 ? shade(k.body, -0.08) : k.body, 6); for (const y of [226, 250]) { g.beginPath(); g.moveTo(32 + i * 52, y); g.lineTo(76 + i * 52, y); g.strokeStyle = shade(k.body, -0.28); g.lineWidth = 4; g.stroke(); } }
        plate(g, "dumpling", 130, 238);
      } },
    tumble: {   // a chest of drawers with gold knobs and a spotty sock hanging out
      body(g, k) {
        rr(g, 26, 198, 208, 72, 10); fs(g, k.body, 7);
        rr(g, 38, 208, 184, 50, 8); fs(g, shade(k.body, 0.12), 5);
        for (const x of [88, 172]) { circ(g, x, 233, 8); fs(g, k.trim, 4); }
        g.beginPath(); g.moveTo(46, 206); g.lineTo(46, 248); g.quadraticCurveTo(46, 262, 60, 262); g.lineTo(74, 262); g.quadraticCurveTo(84, 262, 84, 252); g.quadraticCurveTo(84, 244, 72, 244); g.lineTo(66, 244); g.lineTo(66, 206); g.closePath(); fs(g, "#ff4f86", 5);
        g.fillStyle = "#fffaf3"; for (const [x, y] of [[56, 216], [56, 234], [74, 254], [60, 252]]) { circ(g, x, y, 3.2); g.fill(); }
        rr(g, 110, 222, 40, 22, 6); fs(g, "#fffaf3", 4); EMBLEMS.star(g, 130, 233, "#ffc61a");
      } },
    baba: { wheel: "std",   // a little steam engine: a chimney with a puff, buffers and gold lining
      back(g, k) { rr(g, 196, 104, 26, 104, 6); fs(g, "#3a2f36", 6); rr(g, 190, 96, 38, 16, 6); fs(g, "#ffc61a", 5); g.beginPath(); g.arc(204, 82, 14, Math.PI * 0.6, Math.PI * 1.9); g.arc(222, 72, 12, Math.PI * 1.1, Math.PI * 2.2); g.closePath(); fs(g, "#fffaf3", 4); },
      body(g, k) {
        rr(g, 26, 200, 208, 66, 16); fs(g, k.body, 7);
        rr(g, 26, 200, 208, 18, [16, 16, 0, 0]); fs(g, k.trim, 6);
        rr(g, 38, 226, 184, 30, 10); g.strokeStyle = "#ffc61a"; g.lineWidth = 4; g.stroke();
        for (const x of [40, 220]) { circ(g, x, 268, 13); fs(g, "#3a2f36", 5); circ(g, x, 268, 6); fs(g, "#ffc61a", 3); }
        circ(g, 130, 241, 14); fs(g, "#ffc61a", 4); star(g, 130, 241, 8, 3.6); fs(g, k.body, 2.5);
      } },
    skunky: { wheel: "cookie",   // a cookie tin with a scalloped lid and cookie wheels
      body(g, k) {
        rr(g, 30, 204, 200, 64, 20); fs(g, k.body, 7);
        g.beginPath(); g.moveTo(22, 214); for (let i = 0; i < 9; i++) g.arc(33.5 + i * 24.1, 208, 12, Math.PI, 0); g.lineTo(238, 214); g.closePath(); fs(g, k.trim, 5);
        g.fillStyle = shade(k.body, 0.4); for (const [x, y] of [[52, 238], [208, 236], [62, 258], [196, 258]]) { star(g, x, y, 6, 2.6); g.fill(); }
        plate(g, "cookie", 130, 242);
      } },
    jingles: { wheel: "star",   // the big top: red with yellow scallops, blue pom-poms and a honk horn
      body(g, k) {
        stdBody(g, k.body, 208);
        g.beginPath(); g.moveTo(34, 206); for (let i = 0; i < 8; i++) g.arc(46.5 + i * 24.4, 206, 12.2, Math.PI, 0, true); g.lineTo(228, 206); g.closePath(); fs(g, k.trim, 5);
        for (const x of [36, 224]) { circ(g, x, 200, 13); fs(g, "#2f8cff", 5); }
        g.beginPath(); g.moveTo(222, 236); g.lineTo(252, 222); g.lineTo(252, 252); g.closePath(); fs(g, "#ffd21a", 4); circ(g, 216, 238, 10); fs(g, "#ff2d55", 4);
        plate(g, "star", 130, 240);
      } },
    mabel: {   // a sunny post box with a mail slot, a letter badge and a red flag up
      back(g, k) { rr(g, 214, 128, 8, 84, 3); fs(g, "#7a4e32", 0); g.beginPath(); g.moveTo(222, 130); g.lineTo(254, 138); g.lineTo(222, 154); g.closePath(); fs(g, k.trim, 5); },
      body(g, k) {
        g.beginPath(); g.moveTo(30, 268); g.lineTo(30, 214); g.quadraticCurveTo(30, 194, 60, 194); g.lineTo(200, 194); g.quadraticCurveTo(230, 194, 230, 214); g.lineTo(230, 268); g.closePath(); fs(g, k.body, 7);
        rr(g, 96, 206, 68, 9, 4); fs(g, "#7a4e32", 0);
        plate(g, "letter", 130, 242);
      } },
    snowball: {   // a starry night sled: snow on top, little stars, and silver runners
      body(g, k) {
        for (const s of [-1, 1]) { g.beginPath(); g.moveTo(130 + s * 112, 286); g.lineTo(130 + s * 112, 230); g.quadraticCurveTo(130 + s * 112, 210, 130 + s * 98, 206); g.strokeStyle = O; g.lineWidth = 13; g.stroke(); g.strokeStyle = "#dfe8f2"; g.lineWidth = 6; g.stroke(); }
        stdBody(g, k.body);
        g.beginPath(); g.moveTo(36, 210); g.quadraticCurveTo(130, 186, 224, 210); g.lineTo(226, 216); for (let i = 0; i < 8; i++) { const x = 224 - i * 24; g.quadraticCurveTo(x - 6, 232 - (i % 2) * 6, x - 12, 218); g.quadraticCurveTo(x - 18, 214, x - 24, 218); } g.closePath(); fs(g, "#fffaf3", 5);
        for (const [x, y, r] of [[54, 240, 7], [206, 236, 8], [76, 256, 5], [186, 256, 5]]) { star(g, x, y, r, r * 0.45); fs(g, "#ffd21a", 2); }
        plate(g, "flake", 130, 242, shade(k.body, 0.18));
      } },
    hazel: {   // an acorn: a nut-brown bowl under a scaly acorn cap
      body(g, k) {
        g.beginPath(); g.moveTo(30, 214); g.lineTo(230, 214); g.quadraticCurveTo(228, 270, 130, 280); g.quadraticCurveTo(32, 270, 30, 214); g.closePath(); fs(g, k.body, 7);
        ell(g, 76, 244, 12, 7, -0.5); g.fillStyle = shade(k.body, 0.25); g.fill();
        rr(g, 20, 194, 220, 30, 15); fs(g, k.trim, 6);
        g.strokeStyle = shade(k.trim, 0.25); g.lineWidth = 3; for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(36 + i * 23 + r * 11, 202 + r * 10, 7, 0, Math.PI); g.stroke(); }
        plate(g, "leaf", 130, 248);
      } },
    lenteja: {   // a plush cushion: tufted velvet with a pom-pom fringe and a lentil badge
      body(g, k) {
        rr(g, 26, 198, 208, 66, 30); fs(g, k.body, 7);
        g.fillStyle = shade(k.body, -0.2); for (const [x, y] of [[60, 216], [200, 216], [60, 246], [200, 246]]) { circ(g, x, y, 4); g.fill(); }
        for (let i = 0; i < 9; i++) { circ(g, 38 + i * 23, 268, 10); fs(g, k.trim, 4); }
        plate(g, "lentil", 130, 232);
      } },
    pip: {   // the beach bopper: sea-blue with foam along the bottom and a beach-ball spare wheel
      body(g, k) {
        stdBody(g, k.body);
        g.beginPath(); g.moveTo(28, 254); for (let i = 0; i < 8; i++) g.arc(40.5 + i * 25.5, 256, 12.7, Math.PI, 0); g.lineTo(232, 262); g.quadraticCurveTo(130, 282, 28, 262); g.closePath(); fs(g, "#fffaf3", 5);
        g.save(); g.translate(130, 230); g.scale(1.75, 1.75); EMBLEMS.ball(g, 0, 0); g.restore();
        for (const s of [-1, 1]) { circ(g, 130 + s * 72, 230, 7); fs(g, "#ffe08a", 4); }
      } },
    snowpig: {   // the ribbon runner: mint with a cream frill and a great big pink bow
      body(g, k) {
        stdBody(g, k.body);
        g.beginPath(); g.moveTo(26, 256); for (let i = 0; i < 10; i++) g.arc(36 + i * 20.8, 258, 10.4, Math.PI, 0, true); g.lineTo(234, 262); g.quadraticCurveTo(130, 282, 26, 262); g.closePath(); fs(g, "#fff6ea", 5);
        g.save(); g.translate(130, 228); g.scale(2.1, 2.1); EMBLEMS.bow(g, 0, 0); g.restore();
        g.beginPath(); g.moveTo(124, 234); g.lineTo(112, 256); g.lineTo(122, 252); g.moveTo(136, 234); g.lineTo(148, 256); g.lineTo(138, 252); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = k.trim; g.lineWidth = 5; g.stroke();
      } },
    blueberry: {   // the saddle wagon: berry indigo with a teal saddle blanket, brass studs and a lucky horseshoe
      body(g, k) {
        stdBody(g, k.body);
        rr(g, 58, 214, 144, 26, 9); fs(g, "#5fa59b", 5);
        g.beginPath(); for (let i = 0; i < 6; i++) { const x = 72 + i * 23.2; g.moveTo(x - 7, 227); g.lineTo(x, 220); g.lineTo(x + 7, 227); g.lineTo(x, 234); g.closePath(); } fs(g, "#fff1dc", 2.5);
        for (const x of [46, 214]) { circ(g, x, 238, 6); fs(g, "#ffc61a", 3); }
        plate(g, "horseshoe", 130, 252);
      } },
    camel: {   // the parcel hauler: parcels roped on behind, a saddle blanket and red tassels
      back(g, k) { for (const [x, y, w, h] of [[178, 150, 60, 44], [188, 116, 44, 36]]) { rr(g, x, y, w, h, 5); fs(g, "#e2b072", 5); g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + h); g.moveTo(x, y + h / 2); g.lineTo(x + w, y + h / 2); g.strokeStyle = k.trim; g.lineWidth = 3.5; g.stroke(); } },
      body(g, k) {
        stdBody(g, k.body);
        g.beginPath(); for (let i = 0; i < 7; i++) { const x = 52 + i * 26; g.moveTo(x, 214); g.lineTo(x + 10, 224); g.lineTo(x, 234); g.lineTo(x - 10, 224); g.closePath(); } fs(g, "#fff1dc", 3);
        for (let i = 0; i < 9; i++) { const x = 38 + i * 23; g.beginPath(); g.moveTo(x, 262); g.lineTo(x, 276); g.strokeStyle = O; g.lineWidth = 3; g.stroke(); circ(g, x, 280, 5); fs(g, k.trim, 3); }
        plate(g, "parcel", 130, 246);
      } },
    rosie: {   // a teacup on a saucer: a pink rim, little roses and a handle on the side
      body(g, k) {
        ell(g, 130, 268, 126, 20); fs(g, "#fffaf3", 6); ell(g, 130, 268, 102, 12); g.strokeStyle = k.trim; g.lineWidth = 4; g.stroke();
        g.beginPath(); g.arc(232, 226, 22, -Math.PI * 0.55, Math.PI * 0.55); g.lineWidth = 16; g.strokeStyle = O; g.stroke(); g.lineWidth = 8; g.strokeStyle = "#fffaf3"; g.stroke();
        g.beginPath(); g.moveTo(24, 198); g.lineTo(236, 198); g.quadraticCurveTo(232, 262, 170, 268); g.lineTo(90, 268); g.quadraticCurveTo(28, 262, 24, 198); g.closePath(); fs(g, "#fffaf3", 7);
        rr(g, 18, 190, 224, 16, 8); fs(g, k.trim, 5);
        for (const [x, y] of [[62, 232], [198, 232]]) EMBLEMS.rose(g, x, y);
        EMBLEMS.rose(g, 130, 240);
      } },
  };
  // a town kart in the friend's own colour
  const TOWN = { body(g, k) { stdBody(g, k.body); plate(g, "star", 130, 237); } };

  // f: a CAST entry; driver: the back-of-head drawing (an Image or canvas, or null); own: their own kart (else a town
  // kart); view: 0 straight from behind, 1 or -1 turned a little so that side shows (rivals off to one side, a hard steer)
  function kart(driver, f, own, view, res) {
    const K = own === false ? TOWN : (KART[f.id] || TOWN), s = view || 0;
    const k = { body: f.body, trim: f.trim };
    return bake(KW, KH, (g) => {
      ell(g, 130, 290, 124, 10); g.fillStyle = "rgba(60,40,30,.16)"; g.fill();
      if (s) {   // the near side: a front wheel and the side of the body
        rr(g, 130 + s * 100 - 20, 198, 40, 50, 12); fs(g, "#4f4247", 5);
        g.beginPath(); g.moveTo(130 + s * 92, 214); g.lineTo(130 + s * 124, 200); g.lineTo(130 + s * 126, 236); g.lineTo(130 + s * 100, 260); g.closePath(); fs(g, shade(f.body, -0.22), 6);
      }
      g.save(); g.translate(-s * 5, 0);
      tyres(g, K === TOWN ? "std" : (K.wheel || "std"), K.wcol);
      if (K.back) K.back(g, k);
      if (K.seat) K.seat(g, k); else { rr(g, 62, 168, 136, 60, 22); fs(g, shade(f.body, -0.2), 6); }
      if (driver) g.drawImage(driver, -s * 6, 0, KW, KW);
      K.body(g, k);
      tail(g, f.tail);
      if (K === TOWN || !K.noBumper) { if (K === TOWN || ["luigi", "pepper", "daisy"].includes(f.id)) bumper(g, K === TOWN ? shade(f.body, -0.25) : (f.id === "luigi" ? "#fffaf3" : shade(f.body, -0.25))); }
      g.restore();
    }, res);
  }

  // ---------- svg to image ----------
  function svgImage(svg, w, h) {
    return new Promise((ok) => {
      let s = svg.replace(/(<svg\b[^>]*?)\s(width|height)="[^"]*"/g, "$1").replace(/(<svg\b[^>]*?)\s(width|height)="[^"]*"/g, "$1");
      s = s.replace(/^\s*<svg/, `<svg width="${w}" height="${h}"`);
      if (!/^\s*<svg[^>]*\sxmlns=/.test(s)) s = s.replace(/^\s*<svg/, '<svg xmlns="http://www.w3.org/2000/svg"');
      const img = new Image(); img.onload = () => ok(img); img.onerror = () => ok(null);
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
    });
  }
  function toCanvas(img, w, h) { return bake(w, h, (g) => { if (img) g.drawImage(img, 0, 0, w, h); }); }

  // Pepper's little blimp, from Breezy Blimp (the closet's own drawing of it), with a rescue hook on a rope
  const BLIMP = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-23 -14 40 34"><path d="M0 9 L0 20" stroke="#7a4e32" stroke-width="1"/>' +
    '<path d="M-7 -5.5L-13.5 -10.2Q-16.6 -11.4 -16.6 -8.4L-15.5 -2.5Z" fill="#8fd0c8" stroke="#7a4e32" stroke-width="1.1" stroke-linejoin="round"/><path d="M-7 5.5L-13.5 10.2Q-16.6 11.4 -16.6 8.4L-15.5 2.5Z" fill="#8fd0c8" stroke="#7a4e32" stroke-width="1.1" stroke-linejoin="round"/><rect x="-17.4" y="-1.3" width="6" height="2.6" rx="1.3" fill="#8fd0c8" stroke="#7a4e32" stroke-width="1.1"/><path d="M-17.4 0H-19.6" stroke="#7a4e32" stroke-width=".7"/><ellipse cx="-20" cy="-2.6" rx="1" ry="2.6" fill="#fff3e4" stroke="#7a4e32" stroke-width=".9"/><ellipse cx="-20" cy="2.6" rx="1" ry="2.6" fill="#fff3e4" stroke="#7a4e32" stroke-width=".9"/><circle cx="-20" cy="0" r=".9" fill="#7a4e32"/><rect x="-5" y="5" width="11" height="5" rx="2.2" fill="#fff3e4" stroke="#7a4e32" stroke-width="1"/><circle cx="-2.2" cy="7.9" r=".95" fill="#8fd0c8"/><circle cx="0.5" cy="7.9" r=".95" fill="#8fd0c8"/><circle cx="3.2" cy="7.9" r=".95" fill="#8fd0c8"/><ellipse cx="0" cy="0" rx="14" ry="7" fill="#ff9f87" stroke="#7a4e32" stroke-width="1.15"/><path d="M-4 -6.4Q-6 0 -4 6.4" fill="none" stroke="#fff3e4" stroke-width="1.8"/><ellipse cx="6.4" cy="-1" rx=".9" ry="1.35" fill="#7a4e32"/><ellipse cx="10.2" cy="-1" rx=".9" ry="1.35" fill="#7a4e32"/><ellipse cx="5" cy="2" rx="1.5" ry=".9" fill="#ffb0c0"/><path d="M7.4 1.6q.9 1 1.8 0" fill="none" stroke="#7a4e32" stroke-width=".6" stroke-linecap="round"/>' +
    '<path d="M-3 19 Q-3 23 0 23 Q3 23 3 19" fill="none" stroke="#7a4e32" stroke-width="1.4" stroke-linecap="round"/></svg>';

  return { O, mk, bake, mips, pick, shade, star, rr, fs, circ, ell, tree, bush, flowerBed, tulips, beetleStatue, chevron, hedge, windmillTower, windmillSails,
    gantry, cupcakeStall, cloud, postBox, sweet, greenhouse, pie, jelly, fizz, whistle, tailwind, sleepy, popper, duck, partyHat, splat, sparkStar, puff, flag, kart, KW, KH, svgImage, toCanvas, BLIMP, EMBLEMS, CAST, backView, BACKS };
})();
