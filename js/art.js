/* Yarn Paws: all the art, drawn in code on a canvas, in Jaime's house style (flat fills, one
   warm-brown outline, dot eyes, pink cheeks). Pieces draw in a 40 x 40 box; Mochi in a 250 box. */
window.Art = (() => {
  const OUT = '#7a4e32', BLUSH = '#ffb0c0', NOSE = '#ff8fa8', INNER = '#ffc2d0';

  // one colour per yarn; Ink and Cocoa are kept light enough that the brown outline still reads
  const YARN = [
    ['Rose', '#ff8fb8'], ['Cherry', '#f26b6b'], ['Tangerine', '#ffa552'], ['Butter', '#ffd84d'],
    ['Pear', '#b9d84a'], ['Clover', '#5fc26a'], ['Lagoon', '#3fc1c9'], ['Sky', '#6aa8f5'],
    ['Ink', '#8391e6'], ['Lilac', '#b597f2'], ['Plum', '#e070d0'], ['Cocoa', '#d6a477'],
  ];
  const FURS = [
    { name: 'Cream', fur: '#fffaf2', mark: '#f1dcc4' },
    { name: 'Ginger', fur: '#ffc994', mark: '#f2a468' },
    { name: 'Grey', fur: '#d9d3df', mark: '#bcb3c8' },
    { name: 'Biscuit', fur: '#f2d6b3', mark: '#dab489' },
    // tuxedo: glossy black with a white blaze, muzzle and chin, yellow-green eyes, white whiskers
    { name: 'Tuxedo', fur: '#36313c', mark: '#36313c', tux: true, white: '#fffaf2', eye: '#cfe06b', shine: '#47414f' },
  ];
  const SHAPES = ['heart', 'star', 'diamond', 'dot', 'triangle', 'square', 'plus', 'ring', 'drop', 'flower', 'bar', 'chevron'];

  function mix(a, b, t) {
    const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const A = p(a), B = p(b);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
  }
  const shade = (c) => mix(c, OUT, 0.3), tint = (c) => mix(c, '#ffffff', 0.42);

  function outlined(g, path, fill, lw) {
    g.lineJoin = 'round'; g.lineCap = 'round';
    g.beginPath(); path(); g.strokeStyle = OUT; g.lineWidth = lw * 2; g.stroke();
    g.fillStyle = fill; g.fill();
  }

  // ---------- kitten head ("all head", like the Carrot Patch moles) ----------
  function headPath(g) {
    g.moveTo(20, 36);
    g.bezierCurveTo(10, 36, 4.5, 31, 4.5, 24);
    g.bezierCurveTo(4.5, 19, 6, 15.5, 8, 13.5);
    g.lineTo(8.5, 5.8); g.quadraticCurveTo(8.8, 4.1, 10.4, 4.9);
    g.lineTo(16, 9.7); g.quadraticCurveTo(20, 8.7, 24, 9.7);
    g.lineTo(29.6, 4.9); g.quadraticCurveTo(31.2, 4.1, 31.5, 5.8);
    g.lineTo(32, 13.5);
    g.bezierCurveTo(34, 15.5, 35.5, 19, 35.5, 24);
    g.bezierCurveTo(35.5, 31, 30, 36, 20, 36);
    g.closePath();
  }
  function heart(g, x, y, s, fill, lw = 0) {
    const p = () => {
      g.moveTo(x, y + s * 0.9);
      g.bezierCurveTo(x - s * 1.3, y + s * 0.1, x - s * 1.0, y - s * 0.9, x, y - s * 0.35);
      g.bezierCurveTo(x + s * 1.0, y - s * 0.9, x + s * 1.3, y + s * 0.1, x, y + s * 0.9);
      g.closePath();
    };
    if (lw) outlined(g, p, fill, lw); else { g.beginPath(); p(); g.fillStyle = fill; g.fill(); }
  }
  function bow(g, x, y, s, color, lw) {
    outlined(g, () => { g.moveTo(x, y); g.lineTo(x - 6 * s, y - 3.6 * s); g.lineTo(x - 6 * s, y + 3.6 * s); g.closePath(); }, color, lw);
    outlined(g, () => { g.moveTo(x, y); g.lineTo(x + 6 * s, y - 3.6 * s); g.lineTo(x + 6 * s, y + 3.6 * s); g.closePath(); }, color, lw);
    outlined(g, () => g.arc(x, y, 1.9 * s, 0, 7), color, lw);
  }
  // mood: 'calm' | 'happy' | 'sleepy' | 'blink'
  // the tuxedo kitten's white blaze (a narrow point up the forehead), muzzle, chin and chest,
  // and the little black whisker-pad spots beside the muzzle
  function tuxedo(g, fur) {
    g.save(); g.beginPath(); headPath(g); g.clip();
    g.fillStyle = fur.white; g.beginPath();
    g.moveTo(20, 11.6);
    g.quadraticCurveTo(18.9, 16.4, 18.4, 20.4);
    g.bezierCurveTo(15.4, 20.8, 12.6, 23.2, 12.8, 26.6);
    g.bezierCurveTo(12.9, 30, 10.6, 33, 8, 38);
    g.lineTo(32, 38);
    g.bezierCurveTo(29.4, 33, 27.1, 30, 27.2, 26.6);
    g.bezierCurveTo(27.4, 23.2, 24.6, 20.8, 21.6, 20.4);
    g.quadraticCurveTo(21.1, 16.4, 20, 11.6);
    g.closePath(); g.fill();
    g.fillStyle = fur.fur;
    for (const x of [15.1, 24.9]) { g.beginPath(); g.ellipse(x, 27.9, 0.95, 0.7, 0, 0, 7); g.fill(); }
    // a soft gloss on the black, top of the head
    g.strokeStyle = fur.shine; g.lineWidth = 1.1; g.lineCap = 'round';
    g.beginPath(); g.arc(20, 24, 11.6, Math.PI * 1.24, Math.PI * 1.32); g.stroke();
    g.restore();
  }
  function kitten(g, fur, yarn, mood = 'calm', lw = 1.15, bowOn = true) {
    outlined(g, () => headPath(g), fur.fur, lw);
    g.fillStyle = INNER;
    g.beginPath(); g.moveTo(10, 8.2); g.lineTo(10.6, 13.2); g.lineTo(14.6, 10.6); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(30, 8.2); g.lineTo(29.4, 13.2); g.lineTo(25.4, 10.6); g.closePath(); g.fill();
    if (fur.tux) tuxedo(g, fur);
    else {
      g.strokeStyle = fur.mark; g.lineWidth = 1.5; g.lineCap = 'round';
      for (const [a, b, c, d] of [[17, 12.6, 17.6, 15.2], [20, 11.6, 20, 14.8], [23, 12.6, 22.4, 15.2]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
    }
    g.fillStyle = BLUSH;
    for (const x of [10.4, 29.6]) { g.beginPath(); g.ellipse(x, 25.6, 2.6, 1.6, 0, 0, 7); g.fill(); }
    // whiskers: two short strokes on each cheek, stopping clear of the outline
    g.strokeStyle = fur.tux ? fur.white : OUT; g.lineWidth = 0.95; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(12.2, 24.4); g.lineTo(7.4, 23.4); g.moveTo(12.2, 26.4); g.lineTo(7.4, 27.2);
    g.moveTo(27.8, 24.4); g.lineTo(32.6, 23.4); g.moveTo(27.8, 26.4); g.lineTo(32.6, 27.2);
    g.stroke();
    const eye = fur.tux ? fur.eye : OUT;
    g.fillStyle = eye; g.strokeStyle = eye; g.lineWidth = 1.4;
    for (const x of [14, 26]) {
      g.beginPath();
      if (mood === 'calm' && fur.tux) {
        // on black fur the eyes are yellow-green, with a dark pupil and a tiny shine
        g.arc(x, 21.6, 1.95, 0, 7); g.fill();
        g.fillStyle = '#231f28'; g.beginPath(); g.ellipse(x, 21.7, 0.72, 1.35, 0, 0, 7); g.fill();
        g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x + 0.6, 21, 0.42, 0, 7); g.fill();
        g.fillStyle = eye;
      }
      else if (mood === 'calm') { g.arc(x, 21.6, 1.75, 0, 7); g.fill(); }
      else if (mood === 'happy') { g.arc(x, 22.6, 1.9, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
      else if (mood === 'blink') { g.moveTo(x - 1.7, 21.8); g.lineTo(x + 1.7, 21.8); g.stroke(); }
      else { g.arc(x, 21.2, 1.9, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); }
    }
    g.fillStyle = NOSE;
    g.beginPath(); g.moveTo(18.7, 23.5); g.lineTo(21.3, 23.5); g.lineTo(20, 25); g.closePath(); g.fill();
    g.strokeStyle = OUT; g.lineWidth = 1.1;
    g.beginPath(); g.arc(18.9, 25.5, 1.1, 0.1, Math.PI - 0.1); g.stroke();
    g.beginPath(); g.arc(21.1, 25.5, 1.1, 0.1, Math.PI - 0.1); g.stroke();
    if (bowOn) bow(g, 20, 35, 0.85, yarn, 0.85);
  }

  // ---------- yarn ball, with an optional colour-help shape ----------
  function symbol(g, kind, x, y, s, color) {
    g.fillStyle = color; g.strokeStyle = color; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath();
    switch (kind) {
      case 'heart': heart(g, x, y + s * 0.05, s * 0.95, color); return;
      case 'star': for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? s * 0.48 : s * 1.1; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); return;
      case 'diamond': g.moveTo(x, y - s); g.lineTo(x + s * 0.8, y); g.lineTo(x, y + s); g.lineTo(x - s * 0.8, y); g.closePath(); g.fill(); return;
      case 'dot': g.arc(x, y, s * 0.8, 0, 7); g.fill(); return;
      case 'triangle': g.moveTo(x, y - s); g.lineTo(x + s, y + s * 0.75); g.lineTo(x - s, y + s * 0.75); g.closePath(); g.fill(); return;
      case 'square': g.rect(x - s * 0.72, y - s * 0.72, s * 1.44, s * 1.44); g.fill(); return;
      case 'plus': g.lineWidth = s * 0.6; g.moveTo(x - s * 0.85, y); g.lineTo(x + s * 0.85, y); g.moveTo(x, y - s * 0.85); g.lineTo(x, y + s * 0.85); g.stroke(); return;
      case 'ring': g.lineWidth = s * 0.45; g.arc(x, y, s * 0.68, 0, 7); g.stroke(); return;
      case 'drop': g.moveTo(x, y - s * 1.1); g.quadraticCurveTo(x + s * 0.95, y + s * 0.1, x, y + s * 0.85); g.quadraticCurveTo(x - s * 0.95, y + s * 0.1, x, y - s * 1.1); g.fill(); return;
      case 'flower': for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; g.moveTo(x + Math.cos(a) * s * 0.55 + s * 0.42, y + Math.sin(a) * s * 0.55); g.arc(x + Math.cos(a) * s * 0.55, y + Math.sin(a) * s * 0.55, s * 0.42, 0, 7); } g.fill(); return;
      case 'bar': g.lineWidth = s * 0.7; g.moveTo(x - s * 0.8, y); g.lineTo(x + s * 0.8, y); g.stroke(); return;
      case 'chevron': g.lineWidth = s * 0.5; g.moveTo(x - s * 0.85, y + s * 0.4); g.lineTo(x, y - s * 0.45); g.lineTo(x + s * 0.85, y + s * 0.4); g.stroke(); return;
    }
  }
  function ball(g, color, k = -1, lw = 1.15, tail = true) {
    if (tail) {
      g.lineCap = 'round';
      g.strokeStyle = OUT; g.lineWidth = 2.6 + lw * 2;
      g.beginPath(); g.moveTo(27, 30); g.quadraticCurveTo(31, 36.5, 37, 35); g.stroke();
      g.strokeStyle = color; g.lineWidth = 2.6; g.stroke();
    }
    outlined(g, () => g.arc(20, 20.5, 13.2, 0, 7), color, lw);
    // wound strands: wraps going one way round the ball, then a cap on one side wound the other way
    const R = 13.2, line = shade(color);
    g.save(); g.beginPath(); g.arc(20, 20.5, 12.6, 0, 7); g.clip();
    g.strokeStyle = line; g.lineWidth = 1.25;
    for (const ry of [2.2, 5.6, 9, 12.2]) { g.beginPath(); g.ellipse(20, 20.5, R, ry, -0.62, 0, 7); g.stroke(); }
    const r0 = 4.2;
    g.translate(20, 20.5); g.rotate(0.95);
    g.beginPath(); g.rect(-R - 2, -R - 2, 2 * R + 4, R + 2); g.clip();
    g.beginPath(); g.rect(-R - 2, -R - 2, 2 * R + 4, 2 * R + 4); g.ellipse(0, 0, R + 0.4, r0, 0, 0, 7); g.clip('evenodd');
    g.fillStyle = color; g.fillRect(-R - 2, -R - 2, 2 * R + 4, 2 * R + 4);
    for (const ry of [r0, r0 + 3.4, r0 + 6.6]) { g.beginPath(); g.ellipse(0, 0, R, ry, 0, 0, 7); g.stroke(); }
    g.restore();
    if (k >= 0) {
      g.fillStyle = '#fffaf2'; g.beginPath(); g.arc(20, 20.5, 6, 0, 7); g.fill();
      symbol(g, SHAPES[k], 20, 20.5, 3.4, shade(color));
    }
  }

  /* A yarn strand through square centres (in pixels). `cell` sets the thickness.
     One brown outline, the flat colour, then soft slanted twist ticks. */
  function strand(g, pts, color, cell, glow = 0) {
    if (pts.length < 2) return;
    const line = () => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); };
    g.lineJoin = 'round'; g.lineCap = 'round';
    if (glow) { line(); g.strokeStyle = `rgba(255,255,255,${0.75 * glow})`; g.lineWidth = cell * 0.62; g.stroke(); }
    line(); g.strokeStyle = OUT; g.lineWidth = cell * 0.42; g.stroke();
    line(); g.strokeStyle = color; g.lineWidth = cell * 0.3; g.stroke();
    g.strokeStyle = tint(color); g.lineWidth = Math.max(1, cell * 0.05); g.lineCap = 'round';
    const gap = cell * 0.2, half = cell * 0.09;
    let carry = gap / 2;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], len = Math.hypot(bx - ax, by - ay);
      if (!len) continue;
      const ux = (bx - ax) / len, uy = (by - ay) / len;
      let d = carry;
      for (; d < len; d += gap) {
        const cx = ax + ux * d, cy = ay + uy * d, tx = ux * 0.7 - uy, ty = uy * 0.7 + ux;
        g.beginPath(); g.moveTo(cx - tx * half, cy - ty * half); g.lineTo(cx + tx * half, cy + ty * half); g.stroke();
      }
      carry = d - len;
    }
  }

  // ---------- Mochi, the mascot (250-unit box) ----------
  // Built like Mabel in Parcel Post: a rounded body with two foot bumps and short arms that swing
  // up at the shoulder for "ta-da". Body, shoulder joints and arms are one silhouette (stroked
  // together, then filled together), so only the outer edge has an outline. Drawn in Mabel's
  // 200 x 250 units, centred in the 250 box.
  function mochi(g, mood = 'happy') {
    const fur = FURS[1], pink = YARN[0][1], PAD = '#fff1e2', HS = 4.645, VIS = 3.4;
    g.save(); g.translate(25, 0); g.lineCap = 'round'; g.lineJoin = 'round';
    // ta-da sparkles
    g.strokeStyle = '#f7cf55'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(10, 104); g.lineTo(19, 101); g.moveTo(15, 87); g.lineTo(23, 90);
    g.moveTo(190, 104); g.lineTo(181, 101); g.moveTo(185, 87); g.lineTo(177, 90); g.stroke();
    // a thick striped tail curling up from her hip, behind everything
    const tail = () => { g.beginPath(); g.moveTo(128, 218); g.bezierCurveTo(158, 226, 182, 212, 180, 188); g.bezierCurveTo(179, 176, 186, 168, 194, 170); };
    tail(); g.strokeStyle = OUT; g.lineWidth = 15 + VIS * 2; g.stroke();
    tail(); g.strokeStyle = fur.fur; g.lineWidth = 15; g.stroke();
    g.strokeStyle = fur.mark; g.lineWidth = 4.2;
    g.beginPath(); g.moveTo(171, 200); g.lineTo(184, 205); g.moveTo(174, 186); g.lineTo(186, 184); g.stroke();
    // body + raised arms, one silhouette
    const body = 'M70,158 C60,182 56,206 60,222 C63,236 90,238 96,230 L104,230 C110,238 137,236 140,222 C144,206 140,182 130,158 Z';
    const armR = 'M116,159 C134,157 150,167 160,181 C166,190 172,196 170,204 C168,212 158,214 154,208 C150,203 146,196 140,190 Z';
    const armL = 'M84,159 C66,157 50,167 40,181 C34,190 28,196 30,204 C32,212 42,214 46,208 C50,203 54,196 60,190 Z';
    const joint = (cx) => `M${cx - 11},168 a11,11 0 1,0 22,0 a11,11 0 1,0 -22,0 Z`;
    const turn = (cx, cy, deg) => new DOMMatrix().translate(cx, cy).rotate(deg).translate(-cx, -cy);
    const mR = turn(136, 182, -80), mL = turn(64, 182, 80);
    const P = (d, m) => { const p = new Path2D(); p.addPath(new Path2D(d), m || new DOMMatrix()); return p; };
    const parts = [P(body), P(joint(76)), P(joint(124)), P(armL, mL), P(armR, mR)];
    g.strokeStyle = OUT; g.fillStyle = OUT; g.lineWidth = VIS * 2;
    for (const p of parts) { g.stroke(p); g.fill(p); }
    g.fillStyle = fur.fur; for (const p of parts) g.fill(p);
    // cream tummy
    g.save(); g.clip(parts[0]); g.fillStyle = PAD; g.beginPath(); g.ellipse(100, 204, 25, 27, 0, 0, 7); g.fill(); g.restore();
    // drawn in an arm's own (unraised) shape, then swung up with it
    const onArm = (m, fn) => { g.save(); g.setTransform(g.getTransform().multiply(m)); fn(); g.restore(); };
    const lines = (pts, color, w) => { g.strokeStyle = color; g.lineWidth = w; g.beginPath(); for (const [a, b, c, d] of pts) { g.moveTo(a, b); g.lineTo(c, d); } g.stroke(); };
    onArm(mR, () => { lines([[156, 199, 161, 205], [162, 194, 167, 199]], OUT, 2.6); lines([[134, 168, 128, 180], [144, 174, 138, 186]], fur.mark, 4); });
    onArm(mL, () => { lines([[44, 199, 39, 205], [38, 194, 33, 199]], OUT, 2.6); lines([[66, 168, 72, 180], [56, 174, 62, 186]], fur.mark, 4); });
    lines([[74, 227, 74, 233], [82, 227, 82, 233], [118, 227, 118, 233], [126, 227, 126, 233]], OUT, 2.6);
    // her yarn ball at her feet
    const bs = 22 / 13.2; g.save(); g.translate(32 - 20 * bs, 216 - 20.5 * bs); g.scale(bs, bs); ball(g, pink, -1, VIS / bs); g.restore();
    // her head (the same kitten head, as wide as Mabel's) and the bow on her ear
    g.save(); g.translate(100 - 20 * HS, -5.2); g.scale(HS, HS); kitten(g, fur, pink, mood, VIS / HS, false); g.restore();
    g.save(); g.translate(151.6, 46.4); g.rotate(0.35); bow(g, 0, 0, 4.0, pink, VIS); g.restore();
    g.restore();
  }

  // draw something made in a `box`-unit square into a canvas element, crisp on any screen
  function paintCanvas(cv, cssSize, box, fn) {
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    cv.width = cv.height = Math.round(cssSize * dpr);
    cv.style.width = cv.style.height = cssSize + 'px';
    const g = cv.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    g.scale(cv.width / box, cv.height / box);
    fn(g);
  }

  return { OUT, YARN, FURS, SHAPES, mix, shade, tint, kitten, ball, heart, strand, mochi, bow, paintCanvas };
})();
