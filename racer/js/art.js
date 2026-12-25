// Tootle Rally (working title): every drawing in the race, baked once into small canvases (never redrawn per frame).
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
  const shade = (hex, k) => {   // k < 0 darker, k > 0 lighter
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, gg = (n >> 8) & 255, b = n & 255;
    const f = (v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
    return "#" + ((1 << 24) | (f(r) << 16) | (f(gg) << 8) | f(b)).toString(16).slice(1);
  };

  // ---------- scenery ----------
  function tree(kind) {
    const greens = [["#8fd18a", "#a9e0a0"], ["#7fc98a", "#9adba2"], ["#a3d67f", "#bde69c"]][kind % 3];
    return bake(220, 290, (g) => {
      ell(g, 110, 280, 70, 9); g.fillStyle = "rgba(0,0,0,.10)"; g.fill();
      rr(g, 96, 170, 28, 110, 8); fs(g, "#c98a52", 6);
      g.beginPath(); g.arc(110, 110, 78, Math.PI * 0.85, Math.PI * 2.15); g.arc(150, 150, 50, -Math.PI * 0.4, Math.PI * 0.6);
      g.arc(110, 170, 40, 0, Math.PI); g.arc(68, 150, 50, Math.PI * 0.4, Math.PI * 1.4); g.closePath();
      fs(g, greens[0], 7);
      ell(g, 84, 78, 22, 14, -0.5); g.fillStyle = greens[1]; g.fill();
      ell(g, 140, 128, 10, 7, -0.3); g.fill();
    });
  }
  function bush() {
    return bake(220, 120, (g) => {
      g.beginPath(); g.moveTo(14, 110); g.arc(50, 82, 38, Math.PI * 0.9, Math.PI * 1.75); g.arc(110, 58, 46, Math.PI * 1.15, Math.PI * 1.85);
      g.arc(170, 80, 40, Math.PI * 1.3, Math.PI * 2.1); g.lineTo(206, 110); g.closePath();
      fs(g, "#86cc85", 6);
      ell(g, 96, 40, 16, 9, -0.4); g.fillStyle = "#a6dea0"; g.fill();
    });
  }
  function flowerBed(seed) {
    const cols = ["#ff9fb2", "#ffd45e", "#fffaf3", "#c7a6f0", "#ff7a6b"];
    return bake(300, 110, (g) => {
      ell(g, 150, 70, 140, 34); fs(g, "#7fbf6e", 6);
      let s = seed * 97 + 13; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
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
  function splat() {   // cream on a friend's head after a pie
    return bake(200, 130, (g) => {
      g.beginPath(); g.moveTo(14, 70);
      g.bezierCurveTo(0, 30, 50, 10, 70, 24); g.bezierCurveTo(90, -4, 130, 4, 136, 26); g.bezierCurveTo(170, 12, 200, 46, 186, 70);
      g.lineTo(178, 104); g.quadraticCurveTo(170, 116, 164, 104); g.lineTo(158, 78); g.lineTo(120, 82); g.lineTo(116, 118); g.quadraticCurveTo(106, 130, 98, 116);
      g.lineTo(92, 82); g.lineTo(52, 80); g.lineTo(46, 100); g.quadraticCurveTo(38, 110, 32, 98); g.lineTo(28, 78); g.closePath(); fs(g, "#fffaf3", 6);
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

  // ---------- karts (seen from behind) ----------
  // The kart canvas is 260 x 300: the driver's head sits on top, the back of the kart covers their body.
  const KW = 260, KH = 300;
  const EMBLEMS = {
    yuzu: (g, x, y) => { circ(g, x, y, 11); fs(g, "#ffcf3f", 3.5); ell(g, x + 6, y - 11, 7, 3.5, -0.5); fs(g, "#8fd18a", 3); },
    prop: (g, x, y) => { ell(g, x - 10, y, 10, 4); fs(g, "#fffaf3", 3); ell(g, x + 10, y, 10, 4); fs(g, "#fffaf3", 3); circ(g, x, y, 4.5); fs(g, "#c98a52", 3); },
    yarn: (g, x, y) => { circ(g, x, y, 11); fs(g, "#ff9fb2", 3.5); g.beginPath(); g.moveTo(x - 8, y - 5); g.quadraticCurveTo(x, y + 2, x + 9, y - 5); g.moveTo(x - 9, y + 3); g.quadraticCurveTo(x, y + 9, x + 8, y + 5); g.strokeStyle = O; g.lineWidth = 2.5; g.stroke(); },
    carrot: (g, x, y) => { g.beginPath(); g.moveTo(x - 9, y - 6); g.lineTo(x + 9, y - 6); g.lineTo(x, y + 13); g.closePath(); fs(g, "#ff9a4d", 3.5); g.beginPath(); g.moveTo(x, y - 7); g.lineTo(x - 6, y - 15); g.moveTo(x, y - 7); g.lineTo(x + 6, y - 15); g.strokeStyle = "#6fb86a"; g.lineWidth = 4; g.stroke(); },
    crown: (g, x, y) => { g.beginPath(); g.moveTo(x - 13, y + 8); g.lineTo(x - 14, y - 8); g.lineTo(x - 6, y - 1); g.lineTo(x, y - 11); g.lineTo(x + 6, y - 1); g.lineTo(x + 14, y - 8); g.lineTo(x + 13, y + 8); g.closePath(); fs(g, "#ffd45e", 3.5); },
    wheel: (g, x, y) => { circ(g, x, y, 11); fs(g, "#cfe8f7", 3.5); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; g.beginPath(); g.moveTo(x + Math.cos(a) * 10, y + Math.sin(a) * 10); g.lineTo(x - Math.cos(a) * 10, y - Math.sin(a) * 10); g.strokeStyle = O; g.lineWidth = 2.5; g.stroke(); } },
    heart: (g, x, y) => { g.beginPath(); g.moveTo(x, y + 11); g.bezierCurveTo(x - 18, y - 2, x - 9, y - 15, x, y - 5); g.bezierCurveTo(x + 9, y - 15, x + 18, y - 2, x, y + 11); fs(g, "#ff9fb2", 3.5); },
    steamer: (g, x, y) => { rr(g, x - 13, y - 7, 26, 16, 5); fs(g, "#e8c48a", 3.5); g.beginPath(); g.moveTo(x - 13, y); g.lineTo(x + 13, y); g.strokeStyle = O; g.lineWidth = 2.5; g.stroke(); ell(g, x, y - 9, 10, 4); fs(g, "#fffaf3", 3); },
    star: (g, x, y) => { star(g, x, y, 12, 5.5); fs(g, "#ffd45e", 3.5); },
  };
  // driver: an Image of the friend's back-of-head drawing (or null while it loads); look: { body, trim, emblem, fins }
  function kart(driver, look) {
    return bake(KW, KH, (g) => {
      ell(g, 130, 290, 124, 10); g.fillStyle = "rgba(60,40,30,.16)"; g.fill();
      // the rear tyres
      for (const x of [10, 198]) {
        rr(g, x, 214, 52, 76, 16); fs(g, "#5b4b4f", 6);
        g.strokeStyle = "#776569"; g.lineWidth = 5; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x + 10, 230 + i * 16); g.lineTo(x + 42, 230 + i * 16); g.stroke(); }
      }
      // side fins on a friend's own kart
      if (look.fins) for (const s of [-1, 1]) {
        g.beginPath(); g.moveTo(130 + s * 76, 214); g.quadraticCurveTo(130 + s * 104, 170, 130 + s * 118, 150); g.quadraticCurveTo(130 + s * 112, 196, 130 + s * 96, 222); g.closePath(); fs(g, look.fins, 6);
      }
      // the seat back, peeking out around the driver
      rr(g, 62, 168, 136, 60, 22); fs(g, shade(look.body, -0.18), 6);
      if (driver) g.drawImage(driver, 0, 0, KW, KW);
      // the back of the kart
      g.beginPath(); g.moveTo(40, 206); g.quadraticCurveTo(130, 190, 220, 206); g.lineTo(234, 258); g.quadraticCurveTo(130, 278, 26, 258); g.closePath(); fs(g, look.body, 7);
      g.beginPath(); g.moveTo(52, 212); g.quadraticCurveTo(130, 199, 208, 212); g.strokeStyle = shade(look.body, 0.35); g.lineWidth = 7; g.stroke();
      rr(g, 92, 222, 76, 30, 11); fs(g, "#fffaf3", 5);
      (EMBLEMS[look.emblem] || EMBLEMS.star)(g, 130, 237);
      rr(g, 30, 254, 200, 20, 10); fs(g, look.trim || shade(look.body, -0.25), 6);
      for (const x of [74, 186]) { circ(g, x, 266, 9); fs(g, "#cfd8e3", 5); circ(g, x, 266, 3.5); g.fillStyle = O; g.fill(); }
    });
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
    gantry, cupcakeStall, cloud, postBox, sweet, greenhouse, pie, jelly, fizz, splat, sparkStar, puff, flag, kart, KW, KH, svgImage, toCanvas, BLIMP, EMBLEMS };
})();
