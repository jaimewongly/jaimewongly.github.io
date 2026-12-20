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
  function kitten(g, fur, yarn, mood = 'calm', lw = 1.15, bowOn = true) {
    outlined(g, () => headPath(g), fur.fur, lw);
    g.fillStyle = INNER;
    g.beginPath(); g.moveTo(10, 8.2); g.lineTo(10.6, 13.2); g.lineTo(14.6, 10.6); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(30, 8.2); g.lineTo(29.4, 13.2); g.lineTo(25.4, 10.6); g.closePath(); g.fill();
    g.strokeStyle = fur.mark; g.lineWidth = 1.5; g.lineCap = 'round';
    for (const [a, b, c, d] of [[17, 12.6, 17.6, 15.2], [20, 11.6, 20, 14.8], [23, 12.6, 22.4, 15.2]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
    g.fillStyle = BLUSH;
    for (const x of [10.4, 29.6]) { g.beginPath(); g.ellipse(x, 25.6, 2.6, 1.6, 0, 0, 7); g.fill(); }
    g.fillStyle = OUT; g.strokeStyle = OUT; g.lineWidth = 1.4;
    for (const x of [14, 26]) {
      g.beginPath();
      if (mood === 'calm') { g.arc(x, 21.6, 1.75, 0, 7); g.fill(); }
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
    g.save(); g.beginPath(); g.arc(20, 20.5, 12.6, 0, 7); g.clip();
    g.strokeStyle = shade(color); g.lineWidth = 1.25;
    for (const r of [9, 13.5, 18]) { g.beginPath(); g.arc(4, 33, r, -Math.PI * 0.5, 0.15); g.stroke(); }
    for (const r of [10, 15]) { g.beginPath(); g.arc(36, 8, r, Math.PI * 0.55, Math.PI * 1.05); g.stroke(); }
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
  function mochi(g, mood = 'calm') {
    const fur = FURS[1], LWM = 2.6, pink = YARN[0][1];
    g.lineCap = 'round'; g.lineJoin = 'round';
    const tail = () => { g.beginPath(); g.moveTo(170, 218); g.bezierCurveTo(222, 222, 238, 182, 214, 152); };
    tail(); g.strokeStyle = OUT; g.lineWidth = 24 + LWM * 2; g.stroke();
    tail(); g.strokeStyle = fur.fur; g.lineWidth = 24; g.stroke();
    g.strokeStyle = fur.mark; g.lineWidth = 7; g.beginPath(); g.moveTo(222, 196); g.lineTo(206, 190); g.moveTo(226, 172); g.lineTo(211, 172); g.stroke();
    outlined(g, () => {
      g.moveTo(88, 112);
      g.bezierCurveTo(62, 136, 52, 186, 60, 220);
      g.quadraticCurveTo(64, 238, 84, 238); g.quadraticCurveTo(100, 238, 104, 228);
      g.lineTo(146, 228);
      g.quadraticCurveTo(150, 238, 166, 238); g.quadraticCurveTo(186, 238, 190, 220);
      g.bezierCurveTo(198, 186, 188, 136, 162, 112);
      g.closePath();
    }, fur.fur, LWM);
    g.fillStyle = '#fff1e2'; g.beginPath(); g.ellipse(125, 182, 30, 38, 0, 0, 7); g.fill();
    g.save(); g.translate(53, -6); g.scale(3.6, 3.6); kitten(g, fur, pink, mood, LWM / 3.6, false); g.restore();
    g.save(); g.translate(165, 34); g.rotate(0.35); bow(g, 0, 0, 3.1, pink, LWM); g.restore();
    g.save(); g.translate(92, 166); g.scale(1.75, 1.75); ball(g, pink, -1, LWM / 1.75); g.restore();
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
