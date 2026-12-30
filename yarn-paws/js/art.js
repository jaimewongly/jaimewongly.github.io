/* Yarn Paws: all the art, drawn in code on a canvas, in Jaime's house style (flat fills, one
   warm-brown outline, dot eyes, pink cheeks). Pieces draw in a 40 x 40 box. */
window.Art = (() => {
  const OUT = '#7a4e32', BLUSH = '#ffb0c0', NOSE = '#ff8fa8', INNER = '#ffc2d0';

  // one colour per yarn; Ink and Cocoa are kept light enough that the brown outline still reads.
  // Puzzles use them in this order, so Sky comes second: every puzzle has a Sky yarn for the tuxedo kitten
  // (Rose stays first, as the logo's colour and the win's yarn)
  const YARN = [
    ['Rose', '#ff8fb8'], ['Sky', '#6aa8f5'], ['Cherry', '#f26b6b'], ['Tangerine', '#ffa552'],
    ['Butter', '#ffd84d'], ['Pear', '#b9d84a'], ['Clover', '#5fc26a'], ['Lagoon', '#3fc1c9'],
    ['Ink', '#8391e6'], ['Lilac', '#b597f2'], ['Plum', '#e070d0'], ['Cocoa', '#d6a477'],
  ];
  const FURS = [
    { name: 'Cream', fur: '#fffaf2', mark: '#f1dcc4' },
    // Lenteja, the grey Persian (Jaime, 2026-12-24: she takes the ginger kitten's place when Mochi retired): fluffy
    // tufted cheeks, small ears, a pale muzzle and forehead tuft, and a lash on each eye
    { name: 'Lenteja', fur: '#a6aab3', mark: '#d6d9df', fluffy: true },
    { name: 'Grey', fur: '#d9d3df', mark: '#bcb3c8' },
    { name: 'Biscuit', fur: '#f2d6b3', mark: '#dab489' },
    // tuxedo: charcoal (lighter than the outline, so the dot eyes still read) with a white blaze,
    // muzzle and chin, and white whiskers
    { name: 'Tuxedo', fur: '#8a8592', mark: '#8a8592', tux: true, white: '#fffaf2' },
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
  // Lenteja's head: the same head with small ears and a tufted, scalloped edge from the ears down
  function fluffyPath(g) {
    const L = [[16.6, 38, 14, 35.3], [10.6, 36.8, 9.2, 33.1], [4.9, 33.2, 6, 29.3], [2.2, 27.7, 4.6, 24.1], [1.9, 21.1, 5.2, 18.7], [4.2, 15.7, 8, 13.6]];
    g.moveTo(20, 36.3);
    for (const [a, b, c, d] of L) g.quadraticCurveTo(a, b, c, d);
    g.lineTo(8.9, 7.6); g.quadraticCurveTo(9.2, 6.1, 10.7, 6.8);
    g.lineTo(15.6, 10.3); g.quadraticCurveTo(20, 9.1, 24.4, 10.3);
    g.lineTo(29.3, 6.8); g.quadraticCurveTo(30.8, 6.1, 31.1, 7.6);
    g.lineTo(32, 13.6);
    for (let i = L.length - 1; i >= 0; i--) { const [a, b] = L[i], [c, d] = i ? [L[i - 1][2], L[i - 1][3]] : [20, 36.3]; g.quadraticCurveTo(40 - a, b, 40 - c, d); }
    g.closePath();
  }
  function headPath(g, fur) {
    if (fur && fur.fluffy) return fluffyPath(g);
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
  // the tuxedo kitten's white blaze (a narrow point up the forehead), muzzle, chin and chest
  function tuxedo(g, fur) {
    g.save(); g.beginPath(); headPath(g, fur); g.clip();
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
    g.restore();
  }
  function kitten(g, fur, yarn, mood = 'calm', lw = 1.15, bowOn = true) {
    outlined(g, () => headPath(g, fur), fur.fur, lw);
    g.fillStyle = INNER;
    const ei = fur.fluffy ? [10.3, 9.6, 10.8, 13.2, 14, 11.1] : [10, 8.2, 10.6, 13.2, 14.6, 10.6];
    g.beginPath(); g.moveTo(ei[0], ei[1]); g.lineTo(ei[2], ei[3]); g.lineTo(ei[4], ei[5]); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(40 - ei[0], ei[1]); g.lineTo(40 - ei[2], ei[3]); g.lineTo(40 - ei[4], ei[5]); g.closePath(); g.fill();
    if (fur.tux) tuxedo(g, fur);
    else if (fur.fluffy) {
      // her pale forehead tuft and muzzle
      g.fillStyle = fur.mark;
      g.beginPath(); g.moveTo(18, 10.4); g.quadraticCurveTo(18.8, 13.8, 20, 12.2); g.quadraticCurveTo(21.2, 13.8, 22, 10.4); g.closePath(); g.fill();
      for (const x of [17.9, 22.1]) { g.beginPath(); g.ellipse(x, 25.9, 2.7, 2, 0, 0, 7); g.fill(); }
    }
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
    // cast eyes (Jaime, 2026-12-23): a pale brow above each eye, and a cream ring behind the open oval, as on the cast
    g.fillStyle = '#fffaf2';
    for (const x of [14, 26]) {
      g.beginPath(); g.ellipse(x, 16.2, 1.85, 1, 0, 0, 7); g.fill();
      if (mood === 'calm') { g.beginPath(); g.ellipse(x, 21.32, 2.3, 3.75, 0, 0, 7); g.fill(); }
    }
    if (fur.fluffy && mood !== 'sleepy') {   // a lash at the outer corner of each eye
      g.strokeStyle = OUT; g.lineWidth = 0.75; g.lineCap = 'round'; g.beginPath();
      g.moveTo(12.9, 19.9); g.lineTo(11.2, 19.1); g.moveTo(27.1, 19.9); g.lineTo(28.8, 19.1); g.stroke();
    }
    g.fillStyle = OUT; g.strokeStyle = OUT; g.lineWidth = 1.4;
    for (const x of [14, 26]) {
      g.beginPath();
      if (mood === 'calm') { // house tall-oval eyes (s = 1.75/6.2), with the white glint
        g.ellipse(x, 21.32, 1.505, 2.935, 0, 0, 7); g.fill();
        g.fillStyle = '#fffaf2'; g.beginPath(); g.arc(x + 0.45, 20, 0.55, 0, 7); g.fill(); g.fillStyle = OUT;
      }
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
    if (glow) { line(); g.strokeStyle = `rgba(255,250,242,${0.75 * glow})`; g.lineWidth = cell * 0.62; g.stroke(); }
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

  /* ---------- the knitting nook behind the page (glow-up 5, 2026-12-29) ----------
     A flat sky-blue wall with a sparse print of little yarn balls and paw prints, a butter panelled wainscot under a
     cream chair rail, a skirting board and a honey plank floor with a round braided rug. On the floor: a woven
     basket of yarn with two needles (left) and the house fern (props.js, right). On open wall only: an embroidery
     hoop with a stitched heart. Props go only where they keep clear of every hole (screen rects of the controls).
       room(w, h, { wainTop, floorTop, holes, rugX }) -> SVG markup, 0..w x 0..h */
  // the wall (2026-12-30): sky blue, a cream-paw and butter/pink yarn-ball print, and a butter panel strip under the rail
  const NOOK = { wall: '#c6e0f6', wain: '#f6e2a8', panel: '#fbeabb', panelLine: '#e2c47c', rail: '#fbefdc', railDark: '#e6cfaa',
    floor: '#e6b67c', floorDark: '#d29c5e', floorLight: '#f0c991', basket: '#d49a5c', basketDark: '#b07a42', hoop: '#e7bd84', linen: '#fbf3e4' };
  const sv = (w) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const f1 = (v) => (+v).toFixed(1);
  // an SVG yarn ball like the board's: a flat ball, three wraps one way and a little cap the other way, a loose tail
  function svgBall(x, y, r, color, tail = 1) {
    const ln = shade(color), k = r / 13;
    let g = '';
    if (tail) g += `<path d="M${f1(x + r * 0.55)} ${f1(y + r * 0.75)} q${f1(r * 0.4 * tail)} ${f1(r * 0.6)} ${f1(r * 0.95 * tail)} ${f1(r * 0.45)}" fill="none" stroke="${OUT}" stroke-width="${f1(4.6 * k)}" stroke-linecap="round"/>` +
      `<path d="M${f1(x + r * 0.55)} ${f1(y + r * 0.75)} q${f1(r * 0.4 * tail)} ${f1(r * 0.6)} ${f1(r * 0.95 * tail)} ${f1(r * 0.45)}" fill="none" stroke="${color}" stroke-width="${f1(2.2 * k)}" stroke-linecap="round"/>`;
    g += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${color}" ${sv(f1(2.2 * k))}/>`;
    const cid = 'ypBl' + (++uid);
    g += `<clipPath id="${cid}"><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r - 1.4 * k)}"/></clipPath><g clip-path="url(#${cid})" fill="none" stroke="${ln}" stroke-width="${f1(1.3 * k)}" stroke-linecap="round">` +
      [0.25, 0.5, 0.78].map((q) => `<path d="M${f1(x - r * 0.92)} ${f1(y - r * (0.1 - q * 0.9))} Q${f1(x)} ${f1(y - r * (0.75 - q * 1.2))} ${f1(x + r * 0.7)} ${f1(y - r * (0.8 - q * 0.5))}"/>`).join('') +
      `<path d="M${f1(x + r * 0.15)} ${f1(y - r * 0.96)} Q${f1(x + r * 0.62)} ${f1(y - r * 0.2)} ${f1(x + r * 0.2)} ${f1(y + r * 0.95)}"/></g>`;
    return g;
  }
  // a woven basket of yarn, 104 x 64, base centre at (x, y): three balls peeking out, two knitting needles crossed
  // behind them with a little knitted swatch, the basket itself with a woven texture (short offset stakes) and a rim
  function basketSvg(x, y, k = 1) {
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${k})">`;
    g += `<ellipse cx="0" cy="1" rx="54" ry="5" fill="${NOOK.floorDark}"/>`;
    // needles: wooden, each with a round knob, crossed in an X and stuck into the rose ball
    g += `<path d="M-26 -40 L14 -102" ${sv(6.4)}/><path d="M-26 -40 L14 -102" stroke="#f3d79e" stroke-width="3.2" stroke-linecap="round"/><circle cx="15.2" cy="-104" r="4.6" fill="#6aa8f5" ${sv(2)}/>`;
    g += `<path d="M26 -40 L-12 -100" ${sv(6.4)}/><path d="M26 -40 L-12 -100" stroke="#f3d79e" stroke-width="3.2" stroke-linecap="round"/><circle cx="-13.2" cy="-102" r="4.6" fill="#ff8fb8" ${sv(2)}/>`;
    // the half-knitted swatch hangs from the blue needle near its tip, its loose bottom resting on the balls
    const sw = YARN[4][1];
    const swp = 'M4 -86 L12 -98 L27 -76 C22 -68 16 -63 12 -61 Z', scid = 'ypSw' + (++uid);
    g += `<path d="${swp}" fill="${sw}" ${sv(2.2)}/><clipPath id="${scid}"><path d="${swp}"/></clipPath>`;
    g += `<g clip-path="url(#${scid})">`;
    for (const [vx, vy] of [[9, -86], [15, -88], [11, -80], [17, -82], [22, -78], [13, -74], [19, -72], [15, -67]]) g += `<path d="M${vx - 2} ${vy - 1.6} L${vx} ${vy + 1.6} L${vx + 2} ${vy - 1.6}" fill="none" stroke="${shade(sw)}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`;
    g += '</g>';
    // the balls, back to front
    g += svgBall(-24, -40, 15, YARN[4][1], 0) + svgBall(22, -42, 14, YARN[7][1], 0) + svgBall(-1, -46, 16, YARN[0][1], 0);
    // the basket: tapered body, woven texture clipped inside, then the rim
    const body = 'M-46 -34 H46 L38 -2 Q37 0 34 0 H-34 Q-37 0 -38 -2 Z';
    g += `<path d="${body}" fill="${NOOK.basket}" ${sv(2.6)}/>`;
    let wv = '';
    for (let r = 0; r < 4; r++) for (let c = -6; c <= 6; c++) { const wx = c * 8 + (r % 2 ? 4 : 0), wy = -27 + r * 7.2; wv += `<path d="M${wx - 2.6} ${f1(wy)} Q${wx} ${f1(wy + 2.6)} ${wx + 2.6} ${f1(wy)}" />`; }
    g += `<clipPath id="ypBk${++uid}"><path d="${body}"/></clipPath><g clip-path="url(#ypBk${uid})" fill="none" stroke="${NOOK.basketDark}" stroke-width="1.8" stroke-linecap="round">${wv}</g>`;
    g += `<rect x="-50" y="-39" width="100" height="9" rx="4.5" fill="${NOOK.basketDark}" ${sv(2.6)}/><path d="M-44 -34.6 H44" stroke="${NOOK.basket}" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="5 4"/>`;
    // a loose strand from the rose ball spilling over the rim to the floor
    const dr = 'M12 -32 C30 -36 46 -38 47 -30 C49 -20 44 -10 48 -3 C51 1 60 1 64 -2 C67 -4 64 -8 61 -6';
    g += `<path d="${dr}" fill="none" stroke="${OUT}" stroke-width="5" stroke-linecap="round"/><path d="${dr}" fill="none" stroke="#ff8fb8" stroke-width="2.6" stroke-linecap="round"/>`;
    return g + '</g>';
  }
  // an embroidery hoop on a nail, 64 across, centre (x, y): a wooden ring with its brass screw, cream linen, a
  // stitched heart in cross-stitch rose and a little running-stitch border
  function hoopSvg(x, y, k = 1) {
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${k})">`;
    g += `<path d="M0 -48 L-8 -31 M0 -48 L8 -31" fill="none" stroke="${OUT}" stroke-width="1.8" stroke-linecap="round"/><circle cx="0" cy="-49" r="3.2" fill="#c9923a" ${sv(1.6)}/>`;
    g += `<circle cx="0" cy="0" r="31" fill="${NOOK.hoop}" ${sv(2.6)}/><circle cx="0" cy="0" r="25" fill="${NOOK.linen}" ${sv(2)}/>`;
    g += `<rect x="-6" y="-35" width="12" height="7" rx="2.4" fill="#f2c25e" ${sv(1.8)}/>`;
    // running stitches round the edge
    g += `<circle cx="0" cy="0" r="20" fill="none" stroke="#9cc58a" stroke-width="1.8" stroke-dasharray="3.2 3" stroke-linecap="round"/>`;
    // the heart, in little crosses on a 4-unit grid
    const H = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
    H.forEach((row, r) => [...row].forEach((ch, c) => {
      if (ch !== 'X') return;
      const cx = -12 + c * 4, cy = -10 + r * 4;
      g += `<path d="M${cx - 1.5} ${cy - 1.5} L${cx + 1.5} ${cy + 1.5} M${cx + 1.5} ${cy - 1.5} L${cx - 1.5} ${cy + 1.5}" stroke="#e2679a" stroke-width="1.5" stroke-linecap="round"/>`;
    }));
    return g + '</g>';
  }
  // the braided rag rug: an oval of plaited rings (rose, butter, sky, sage), each ring a run of short slanted plaits
  function rugSvg(cx, cy, rx, ry) {
    // muted oat, sage and terracotta rounds with one thin rose round; each round's edge is a chain of little
    // beads (the plait), in a shade of that round
    const rings = ['#e8c99a', '#bcd3a0', '#e6a27c', '#e8c99a', '#bcd3a0', '#e6a27c'];   // ends in an oat round, never a bullseye core
    let g = `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${rings[0]}" ${sv(2.4)}/>`;
    const n = Math.max(4, Math.min(rings.length, Math.floor(ry / 5)));
    for (let i = 0; i < n; i++) {
      const q = 1 - i / n, qn = 1 - (i + 1) / n;
      if (i) g += `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx * q)}" ry="${f1(ry * q)}" fill="${rings[i]}"/>`;
      const qm = (q + qn) / 2, bead = Math.max(2.2, Math.min(3.4, (ry / n) * 0.55));
      g += `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx * qm)}" ry="${f1(ry * qm)}" fill="none" stroke="${mix(rings[i], OUT, 0.22)}" stroke-width="${f1(bead)}" stroke-dasharray="0.1 ${f1(bead * 1.6)}" stroke-linecap="round"/>`;
    }
    return g;
  }
  let uid = 0;
  function room(w, h, o = {}) {
    const R = NOOK, holes = o.holes || [];
    const ft = Math.round(Math.max(h * 0.3, Math.min(h - 14, o.floorTop))), wt = Math.round(Math.min(ft - 14, o.wainTop != null ? o.wainTop : ft - 70));
    const pid = 'ypWall' + (++uid);
    // the wallpaper print: little cream paws and butter and pink yarn balls, far apart
    // the print's rows are lined up so the wall's lower edge (the rail, or the skirting) falls in a gap between them
    const edge = o.bare ? h + 66 : o.plain ? ft - 10 : wt, py = (((edge - 66) % 132) + 132) % 132;
    let g = `<defs><pattern id="${pid}" width="132" height="132" y="${f1(py)}" patternUnits="userSpaceOnUse">` +
      `<path d="M35.0 38.8 q3.6 6.3 9.5 4.5" fill="none" stroke="#fdf0c2" stroke-width="2.2" stroke-linecap="round"/><circle cx="30" cy="32" r="9" fill="#fdf0c2"/><path d="M22.8 30.6 Q30.0 26.6 36.8 27.9 M22.4 34.7 Q30.0 31.1 37.6 32.5 M24.6 38.1 Q30.0 35.1 36.3 36.5" fill="none" stroke="#c6e0f6" stroke-width="1.4" stroke-linecap="round"/><g fill="#eef6fd"><ellipse cx="98" cy="32" rx="6.1" ry="5.1"/><circle cx="91.5" cy="25.7" r="2.4"/><circle cx="95.7" cy="22.9" r="2.4"/><circle cx="100.3" cy="22.9" r="2.4"/><circle cx="104.5" cy="25.7" r="2.4"/></g><g fill="#eef6fd"><ellipse cx="32" cy="102" rx="6.1" ry="5.1"/><circle cx="25.5" cy="95.7" r="2.4"/><circle cx="29.7" cy="92.9" r="2.4"/><circle cx="34.3" cy="92.9" r="2.4"/><circle cx="38.5" cy="95.7" r="2.4"/></g><path d="M103.0 106.8 q3.6 6.3 9.5 4.5" fill="none" stroke="#fbd3e2" stroke-width="2.2" stroke-linecap="round"/><circle cx="98" cy="100" r="9" fill="#fbd3e2"/><path d="M90.8 98.7 Q98.0 94.6 104.8 96.0 M90.3 102.7 Q98.0 99.1 105.7 100.5 M92.6 106.1 Q98.0 103.2 104.3 104.5" fill="none" stroke="#c6e0f6" stroke-width="1.4" stroke-linecap="round"/></pattern></defs>`;
    g += `<rect width="${w}" height="${h}" fill="${R.wall}"/>`;
    if (o.bare) return g + `<rect width="${w}" height="${h}" fill="url(#${pid})"/>`;   // no room for a floor: just the papered wall
    g += `<rect width="${w}" height="${wt}" fill="url(#${pid})"/>`;
    // the wainscot: raised panels under a cream chair rail
    g += `<rect x="-4" y="${wt}" width="${w + 8}" height="${ft - wt}" fill="${R.wain}"/>`;
    if (o.plain) { g += `<rect width="${w}" height="${ft}" fill="url(#${pid})"/>`; }
    const pw = 84, np = Math.max(1, Math.round(w / pw)), step = w / np;
    if (!o.plain && ft - wt >= 44) for (let i = 0; i < np; i++) g += `<rect x="${f1(i * step + 9)}" y="${wt + 14}" width="${f1(step - 18)}" height="${Math.max(8, ft - wt - 30)}" rx="6" fill="${R.panel}" stroke="${R.panelLine}" stroke-width="2"/>`;
    if (!o.plain) g += `<rect x="-4" y="${wt - 3}" width="${w + 8}" height="9" rx="3" fill="${R.rail}" ${sv(2.4)}/><path d="M0 ${wt + 3.6} H${w}" stroke="${R.railDark}" stroke-width="1.6"/>`;
    // skirting board, then the floor: planks with staggered joints and a few knots
    g += `<rect x="-4" y="${ft - 10}" width="${w + 8}" height="12" fill="${R.rail}" ${sv(2.4)}/>`;
    g += `<rect x="-4" y="${ft + 2}" width="${w + 8}" height="${Math.max(0, h - ft + 4)}" fill="${R.floor}" ${sv(2.4)}/>`;
    const fh = h - ft - 2, rows = Math.max(1, Math.min(7, Math.round(fh / 15))), rh = fh / rows;
    for (let r = 0; r < rows; r++) {   // long narrow boards with staggered butt joints
      const y = ft + 2 + r * rh;
      if (r) g += `<path d="M0 ${f1(y)} H${w}" stroke="${R.floorDark}" stroke-width="1.6"/>`;
      for (let x = [60, 170, 115, 225][r % 4]; x < w; x += 220) g += `<path d="M${x} ${f1(y)} V${f1(y + rh)}" stroke="${R.floorDark}" stroke-width="1.6"/>`;
    }
    const clearOf = (x, y, bw, bh, m) => !holes.some(([hx, hy, hw, hh]) => x < hx + hw + m && x + bw > hx - m && y < hy + hh + m && y + bh > hy - m);
    // gap from a box to the nearest hole (and the screen edges)
    const room4 = (x, y, bw, bh) => Math.min(x, w - x - bw, y, ...holes.map(([hx, hy, hw, hh]) => Math.max(hx - (x + bw), x - (hx + hw), hy - (y + bh), y - (hy + hh))));
    // the floor's own span: the whole width, or (sideways) the side column only
    const [L, Rt] = o.side ? o.side : [0, w], span = Rt - L;
    if (fh >= 30) {
      const rx = Math.min(span * 0.22, 150), ry = Math.min(fh * 0.28, 26);
      g += rugSvg(L + span / 2 + (o.side ? 22 : 0), ft + 2 + fh * 0.55, rx, ry);
    }
    g += '<g class="decor">';
    if (fh >= 44) {
      const k = o.scale || Math.min(1, Math.max(0.78, fh / 80)), by = Math.min(h - 6, ft + 2 + fh * 0.7);
      // the basket: as far left as fits in the clear, never over a hole
      for (const bx of [L + Math.max(54 * k + 16, span * 0.12), L + 54 * k + 14]) if (clearOf(bx - 54 * k, by - 108 * k, 120 * k, 108 * k, 6)) { g += basketSvg(bx, by, k); break; }
      if (window.HOUSE_PROPS && HOUSE_PROPS.names().includes('fern-pot')) {
        const fs = 70 * k, fx = Rt - Math.max(44 * k, span * 0.1);
        if (clearOf(fx - fs * 0.6, by - fs * 1.1, fs * 1.2, fs * 1.1, 6)) g += HOUSE_PROPS.svg('fern-pot', { x: fx, y: by, size: fs });
      }
    }
    // the hoop, in the roomiest bit of open wall above the rail (if there is one): at least 24px clear of everything
    let best = null;
    for (let y = 46; y + 34 < wt - 10; y += 4) for (let x = 40; x + 36 < w; x += 6) {
      const hk = o.side ? 1.3 : 1, c = room4(x - 36 * hk, y - 56 * hk, 72 * hk, 92 * hk);
      if (c < 24) continue;
      // a little above the chair rail, as near the side column's middle as fits
      const score = Math.min(c, 40) - Math.abs(y - (wt - 70)) * 0.4 - Math.abs(x - (L + span / 2)) * 0.15;
      if (!best || score > best[2]) best = [x, y, score];
    }
    if (best && o.hoop !== false) g += hoopSvg(best[0], best[1], o.side ? 1.3 : 1);
    return g + '</g>';
  }

  return { OUT, YARN, FURS, SHAPES, mix, shade, tint, kitten, ball, heart, strand, bow, paintCanvas, room, NOOK };
})();
