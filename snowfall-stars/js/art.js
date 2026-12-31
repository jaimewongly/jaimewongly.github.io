/* Snowfall Stars art: every piece is drawn in code as flat SVG, in Jaime's house style
   (flat fills, one warm-brown outline #7a4e32, dot eyes, pink cheeks, no gradients).
   Pieces are drawn in "cell units": a cell is 1 x 1 with its centre at 0,0. */
(function () {
  const O = '#7a4e32';
  const C = {
    outline: O,
    page: '#e8f1fb', snow: '#ffffff',
    card: '#fbf8f3',                                // the painted inside of the window frame
    wood: '#c08a62', woodDeep: '#a8744e', sill: '#b07a52',
    ice: '#8ccbf5', iceDeep: '#5fb0ee', iceLine: '#ffffff', shine: '#ffffff',
    backing: '#ffffff',                             // the snowy white edge round each star
    oops: '#ff9fb4', oopsDeep: '#f07d96', oopsLine: '#ffe3ea',
    joy: '#fff6d6', joyDeep: '#ffe49a', joyLine: '#f2b43a',
    cheek: '#ffb0c0', cheekOops: '#ffd6de',
    dot: '#4d5f8f',
    grid: 'rgba(255, 255, 255, .85)',
    over: '#e8576b',
    pipFull: '#8fc8f0',
    scarf: '#e8576b', penguin: '#4f5b8c', belly: '#fff6ec', beak: '#ffad5c', muff: '#ffb7c5',
    // frosted panes in soft winter tints; lightness varies too, so neighbours differ for colour-blind players
    // glow-up 2026-12-31 b (twilight): deeper tints so the patches read at a glance on the darker page
    regions: ['#c4dcf6', '#d3c0f2', '#a8e2c8', '#f5bfd1', '#bcc4f6', '#a3dde6', '#f1dfa8', '#dfe8f6', '#e3c2e9', '#c3e3b6'],
    // the same panes lit warm from inside, for the win
    glow: ['#ffe2a2', '#ffd59c', '#ffe9b6', '#ffd9ad', '#ffe6b0', '#ffd3a0', '#fff0c4', '#ffeec0', '#ffdcb6', '#ffe8a8'],
  };
  const f = (n) => +(+n).toFixed(3);

  /* a rounded five-point star path, radius r */
  function starPath(r = 0.36, inner = 0.5, rot = -90) {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = (rot + i * 36) * Math.PI / 180, rr = i % 2 ? r * inner : r;
      d += (i ? 'L' : 'M') + f(Math.cos(a) * rr) + ' ' + f(Math.sin(a) * rr);
    }
    return d + 'Z';
  }

  /* the Puffy star (picked 2026-12-20): a five-point star whose points and dips are rounded with soft curves.
     tip / dip: how much of each side bends into the curve at the points / between them (0..0.5) */
  function puffyPath(r = 0.42, inner = 0.57, tip = 0.42, dip = 0.2) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = (-90 + i * 36) * Math.PI / 180, rr = i % 2 ? r * inner : r;
      pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
    }
    const L = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    let d = '';
    for (let i = 0; i < 10; i++) {
      const pt = pts[i], k = i % 2 ? dip : tip, a = L(pt, pts[(i + 9) % 10], k), b = L(pt, pts[(i + 1) % 10], k);
      d += (i ? 'L' : 'M') + f(a[0]) + ' ' + f(a[1]) + 'Q' + f(pt[0]) + ' ' + f(pt[1]) + ' ' + f(b[0]) + ' ' + f(b[1]);
    }
    return d + 'Z';
  }

  /* little dot-eyes face with pink cheeks. st: 'star' | 'oops' | 'joy'; s scales it.
     roomy (the stars): eyes raised and a touch wider apart, cheeks out to the sides, mouth below with clear space */
  function face(st, s = 1, sw = 0.033, ey = 0.02, roomy = false) {
    const ex = (roomy ? 0.0924 : 0.085) * s, er = 0.028 * s, lw = f(sw * s);
    const ck = st === 'oops' ? C.cheekOops : C.cheek;
    const cx = roomy ? 0.157 * s : ex + 0.045 * s, cy = ey + (roomy ? 0.064 : 0.07) * s, crx = (roomy ? 0.044 : 0.042) * s, cry = (roomy ? 0.0286 : 0.027) * s;
    let o = `<ellipse cx="${f(-cx)}" cy="${f(cy)}" rx="${f(crx)}" ry="${f(cry)}" fill="${ck}"/><ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(crx)}" ry="${f(cry)}" fill="${ck}"/>`;
    if (st === 'joy') {
      // happy arc eyes: hw half-width, eh arc height, by the line they sit on; then the open smile
      const hw = roomy ? 0.0429 * s : er * 1.4, eh = roomy ? 0.0714 * s : er * 2.4, by = roomy ? ey - 0.0075 * s : ey + er;
      const my = ey + (roomy ? 0.0592 : 0.058) * s, mw = (roomy ? 0.038 : 0.045) * s, md = (roomy ? 0.063 : 0.075) * s;
      o += `<path d="M${f(-ex - hw)} ${f(by)} q${f(hw)} ${f(-eh)} ${f(hw * 2)} 0 M${f(ex - hw)} ${f(by)} q${f(hw)} ${f(-eh)} ${f(hw * 2)} 0" fill="none" stroke="${O}" stroke-width="${lw}" stroke-linecap="round"/>`;
      o += `<path d="M${f(-mw)} ${f(my)} q${f(mw)} ${f(md)} ${f(mw * 2)} 0 Z" fill="${O}" stroke="${O}" stroke-width="${f(lw * 0.5)}" stroke-linejoin="round"/>`;
      return o;
    }
    const dy = roomy ? ey - 0.025 * s : ey;
    o += `<circle cx="${f(-ex)}" cy="${f(dy)}" r="${f(er)}" fill="${O}"/><circle cx="${f(ex)}" cy="${f(dy)}" r="${f(er)}" fill="${O}"/>`;
    o += st === 'oops'
      ? `<path d="M${f(-0.048 * s)} ${f(ey + (roomy ? 0.08 : 0.088) * s)} q${f(0.024 * s)} ${f(-0.032 * s)} ${f(0.048 * s)} 0 q${f(0.024 * s)} ${f(0.032 * s)} ${f(0.048 * s)} 0" fill="none" stroke="${O}" stroke-width="${lw}" stroke-linecap="round"/>`
      : `<path d="M${f(-0.036 * s)} ${f(ey + (roomy ? 0.06 : 0.056) * s)} q${f(0.036 * s)} ${f(0.042 * s)} ${f(0.072 * s)} 0" fill="none" stroke="${O}" stroke-width="${lw}" stroke-linecap="round"/>`;
    return o;
  }

  function sparkle(x, y, r, col = '#ffffff') {
    return `<path d="M${f(x)} ${f(y - r)} Q${f(x)} ${f(y)} ${f(x + r)} ${f(y)} Q${f(x)} ${f(y)} ${f(x)} ${f(y + r)} Q${f(x)} ${f(y)} ${f(x - r)} ${f(y)} Q${f(x)} ${f(y)} ${f(x)} ${f(y - r)}Z" fill="${col}"/>`;
  }
  const sparkleO = (x, y, r, col, sw) => `<path d="M${f(x)} ${f(y - r)} Q${f(x)} ${f(y)} ${f(x + r)} ${f(y)} Q${f(x)} ${f(y)} ${f(x)} ${f(y + r)} Q${f(x)} ${f(y)} ${f(x - r)} ${f(y)} Q${f(x)} ${f(y)} ${f(x)} ${f(y - r)}Z" fill="${col}" stroke="${O}" stroke-width="${f(sw)}" stroke-linejoin="round"/>`;

  /* A Puffy star: flat ice fill, soft rounded points and a roomy face (no shine: house style has no gloss).
     state: 'star' | 'oops' (breaks a rule) | 'joy' (window done) | 'plain' (no face) */
  function star(state = 'star', opt = {}) {
    const sw = opt.sw || 0.05, r = opt.r || 0.42, d = puffyPath(r);
    const fill = state === 'oops' ? C.oops : state === 'joy' ? C.joy : C.ice;
    let s = `<path d="${d}" fill="${fill}" stroke="${O}" stroke-width="${f(sw * 1.2)}" stroke-linejoin="round"/>`;
    if (state === 'plain') return s;
    s = `<path d="${d}" fill="${C.backing}" stroke="${C.backing}" stroke-width="${f(sw * 3.6)}" stroke-linejoin="round"/>` + s;
    s += face(state, r / 0.4, sw * 0.68, r * 0.09, true);
    if (state === 'joy') s += sparkleO(r * 0.78, -r * 0.74, r * 0.2, '#fff', sw * 0.5);
    return s;
  }

  /* the "no star here" mark: a small blue-grey dot, like a fingertip pressed into frost */
  function dot(opt = {}) { return `<circle r="${opt.r || 0.08}" fill="${C.dot}"/>`; }

  /* A star pip for the row / column counters. state: 'empty' | 'full' | 'over' */
  function pip(state = 'empty', opt = {}) {
    const sw = opt.sw || 0.09, d = puffyPath(0.44, 0.55);
    if (state === 'empty') return `<path d="${d}" fill="#e3ebf6" stroke="#a88a76" stroke-width="${sw}" stroke-linejoin="round"/>`;
    const fill = state === 'over' ? C.over : C.pipFull;
    return `<path d="${d}" fill="${fill}" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  }

  /* a six-armed snowflake with a brown outline, centred, radius r */
  function snowflake(r = 0.5, col = '#fff', sw, edge = O) {
    let d = '';
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3, cx = Math.cos(a), cy = Math.sin(a);
      d += `M0 0L${f(cx * r)} ${f(cy * r)}M${f(cx * r * 0.58)} ${f(cy * r * 0.58)}l${f(Math.cos(a + 0.75) * r * 0.32)} ${f(Math.sin(a + 0.75) * r * 0.32)}M${f(cx * r * 0.58)} ${f(cy * r * 0.58)}l${f(Math.cos(a - 0.75) * r * 0.32)} ${f(Math.sin(a - 0.75) * r * 0.32)}`;
    }
    const w = sw || r * 0.3;
    return `<path d="${d}" stroke="${edge}" stroke-width="${f(w)}" stroke-linecap="round"/><path d="${d}" stroke="${col}" stroke-width="${f(w * 0.5)}" stroke-linecap="round"/>`;
  }

  /* Region map helpers. rows: array of strings, one letter per region. */
  const regionIndex = (rows) => { const m = {}; let k = 0; for (const r of rows) for (const ch of r) if (!(ch in m)) m[ch] = k++; return m; };
  /* mix two #rrggbb colours */
  const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');

  /* The board, in cell units (0..n): frosted panes, white glazing lines, thick wooden frames between patches.
     o: { map: letter -> colour index, sw, frost (curls), glow (add the hidden warm layer) } */
  function board(rows, o = {}) {
    const n = rows.length, ri = regionIndex(rows), sw = o.sw || 0.05;
    const idx = (ch) => (o.map ? o.map[ch] : ri[ch]) % C.regions.length;
    let s = `<rect x="-0.06" y="-0.06" width="${n + 0.12}" height="${n + 0.12}" rx="0.16" fill="${C.card}"/>`;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) s += `<rect x="${c}" y="${r}" width="1.01" height="1.01" fill="${C.regions[idx(rows[r][c])]}"/>`;
    // the warm light for the win: one group per patch, each pane a slightly different warmth
    if (o.glow) {
      const groups = {};
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        const ch = rows[r][c], base = C.glow[idx(ch)], h = ((r * 7 + c * 13) % 5) / 4;
        const col = h < 0.5 ? mix(base, '#ffc98a', 0.12 + h * 0.2) : mix(base, '#fff6dc', (h - 0.5) * 0.5);
        (groups[ch] = groups[ch] || []).push(`<rect x="${c}" y="${r}" width="1.01" height="1.01" fill="${col}"/>`);
      }
      s += `<g class="glow">${Object.keys(groups).map((ch) => `<g class="gp" data-g="${ch.charCodeAt(0) - 97}">${groups[ch].join('')}</g>`).join('')}</g>`;
    }
    // frost (picked 2026-12-20): soft scalloped drifts in the window's corners, biggest at the bottom,
    // plus a light sprinkle of tiny frosted dots. Only filled shapes, never lines, so it can't read as cracks.
    if (o.frost !== false) s += frost(n);
    // (the glass glint streaks of 2026-12-31 were taken off the same day: Jaime doesn't like gleam effects)
    // white glazing lines between panes
    let g = '';
    for (let i = 1; i < n; i++) g += `M${i} 0V${n}M0 ${i}H${n}`;
    s += `<path d="${g}" stroke="${C.grid}" stroke-width="${f(sw * 0.8)}"/>`;
    // thick wooden frames between patches, with a lighter wood centre
    let b = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      if (c < n - 1 && rows[r][c] !== rows[r][c + 1]) b += `M${c + 1} ${r}V${r + 1}`;
      if (r < n - 1 && rows[r][c] !== rows[r + 1][c]) b += `M${c} ${r + 1}H${c + 1}`;
    }
    s += `<path d="${b}" stroke="${O}" stroke-width="${f(sw * 1.9)}" stroke-linecap="round"/>`;
    s += `<path d="${b}" stroke="${C.wood}" stroke-width="${f(sw * 0.7)}" stroke-linecap="round"/>`;
    s += `<rect x="0" y="0" width="${n}" height="${n}" rx="0.14" fill="none" stroke="${O}" stroke-width="${f(sw * 2)}"/>`;
    return s;
  }

  function frost(n) {
    const drift = (x, y, sx, sy, R) => {
      const k = 5; let d = `M${x} ${y}L${f(x + sx * R)} ${y}`;
      for (let i = 1; i <= k; i++) {
        const a = (i / k) * Math.PI / 2, ma = ((i - 0.5) / k) * Math.PI / 2, rr = R * (i % 2 ? 0.8 : 1);
        d += `Q${f(x + sx * Math.cos(ma) * rr * 0.86)} ${f(y + sy * Math.sin(ma) * rr * 0.86)} ${f(x + sx * Math.cos(a) * R)} ${f(y + sy * Math.sin(a) * R)}`;
      }
      return `<path d="${d}Z" fill="#fff" opacity=".72" stroke="#b9d3ec" stroke-width="0.03" stroke-linejoin="round"/>` +
        `<path d="M${x} ${y}L${f(x + sx * R * 0.55)} ${y}Q${f(x + sx * R * 0.5)} ${f(y + sy * R * 0.5)} ${x} ${f(y + sy * R * 0.55)}Z" fill="#fff" opacity=".85"/>`;
    };
    const R = 0.62 + 0.05 * n;
    let s = `<g class="frost">` + drift(0, n, 1, -1, R) + drift(n, n, -1, -1, R * 0.8) + drift(0, 0, 1, 1, R * 0.48) + drift(n, 0, -1, 1, R * 0.6);
    // the sprinkle: about three soft dots a pane, placed by a fixed seed so a window always looks the same
    let seed = 7 + n;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++)
      for (let j = 0; j < 3; j++) s += `<circle cx="${f(c + 0.1 + rnd() * 0.8)}" cy="${f(r + 0.1 + rnd() * 0.8)}" r="${f(0.018 + rnd() * 0.02)}" fill="#fff" opacity=".7"/>`;
    return s + '</g>';
  }

  /* The cabin window round the board (glow-up 2026-12-31): real joinery. Mitred corners, grain, a lit and a shaded
     side, two hinges and a brass latch, a deeper sill with a pine sprig, snow piled on top and along the sill.
     x0..x1, y0..y1: the frame's outer edges in cell units; t: frame thickness */
  function windowFrame(x0, y0, x1, y1, t, sw, tl = t) {
    // tl: the top and left rails are wider (2026-12-31 c): they carry the string of counter bulbs (counters())
    const w = x1 - x0, h = y1 - y0, W = "#c08a62", Wl = "#d9a97c", Wd = "#a8744e", G = "#a4714b";
    let s = `<rect x="${f(x0)}" y="${f(y0)}" width="${f(w)}" height="${f(h)}" rx="${f(t * .5)}" fill="${W}" stroke="${O}" stroke-width="${f(sw)}"/>`;
    // lit top and left rails, shaded bottom and right rails (flat bands inside the outline)
    const e = t * 0.22;
    s += `<path d="M${f(x0 + e)} ${f(y1 - e)} V${f(y0 + e)} H${f(x1 - e)} L${f(x1 - t)} ${f(y0 + tl)} H${f(x0 + tl)} V${f(y1 - t)} Z" fill="${Wl}"/>`;
    s += `<path d="M${f(x1 - e)} ${f(y0 + e)} V${f(y1 - e)} H${f(x0 + e)} L${f(x0 + tl)} ${f(y1 - t)} H${f(x1 - t)} V${f(y0 + tl)} Z" fill="${Wd}"/>`;
    // mitred corners
    s += `<path d="M${f(x0)} ${f(y0)} L${f(x0 + tl)} ${f(y0 + tl)} M${f(x1)} ${f(y0)} L${f(x1 - t)} ${f(y0 + tl)} M${f(x0)} ${f(y1)} L${f(x0 + tl)} ${f(y1 - t)} M${f(x1)} ${f(y1)} L${f(x1 - t)} ${f(y1 - t)}" stroke="${O}" stroke-width="${f(sw * .55)}" stroke-linecap="round"/>`;
    // wood grain on each rail
    const gr = (xa, ya, xb, yb) => `<path d="M${f(xa)} ${f(ya)} Q${f((xa + xb) / 2 + (yb - ya) * .02)} ${f((ya + yb) / 2 + (xb - xa) * .02)} ${f(xb)} ${f(yb)}" fill="none" stroke="${G}" stroke-width="${f(sw * .35)}" stroke-linecap="round" opacity=".8"/>`;
    s += gr(x0 + w * .18, y0 + tl * .2, x0 + w * .46, y0 + tl * .24) + gr(x0 + w * .6, y0 + tl * .18, x0 + w * .82, y0 + tl * .22);
    s += gr(x0 + tl * .2, y0 + h * .3, x0 + tl * .24, y0 + h * .55) + gr(x1 - t * .5, y0 + h * .2, x1 - t * .45, y0 + h * .4);
    s += gr(x0 + w * .25, y1 - t * .5, x0 + w * .55, y1 - t * .45);
    // the inside edge of the frame (the panes fill it right up to the rails: no painted band any more)
    // a red painted bead round the inside edge (Christmas, 2026-12-31 c)
    const bd = Math.min(0.07, t * 0.3);
    s += `<rect x="${f(x0 + tl - bd)}" y="${f(y0 + tl - bd)}" width="${f(w - tl - t + 2 * bd)}" height="${f(h - tl - t + 2 * bd)}" rx="${f(t * 0.5 + bd)}" fill="#d23a48" stroke="${O}" stroke-width="${f(sw * 0.6)}"/>`;
    s += `<rect x="${f(x0 + tl)}" y="${f(y0 + tl)}" width="${f(w - tl - t)}" height="${f(h - tl - t)}" rx="${f(t * 0.5)}" fill="${C.card}" stroke="${O}" stroke-width="${f(sw * 0.8)}"/>`;
    // the pine garland round the top, left and right of the frame (the counter bulbs on the top and left hang from it),
    // coloured lights twinkling down the right side, a wreath in the top-left corner and a big red bow at the top right
    const gw = Math.min(0.2, t * 0.85), gi = gw * 0.3;
    const gx0 = x0 + gi, gy0 = y0 + gi, gx1 = x1 - gi;
    s += rope(`M${f(gx0)} ${f(y1 - t * 0.6)} V${f(gy0)} H${f(gx1)} V${f(y1 - t * 0.6)}`, gw, sw);
    {
      const ya = gy0 + 0.75, yb = y1 - t * 1.2, k = Math.max(2, Math.round((yb - ya) / 0.75)), st = (yb - ya) / k;
      for (let i = 0; i <= k; i++) s += light(gx1, ya + st * i, Math.min(0.11, gw * 0.6), (i + 1) % XB.length, sw, i, 0, true);
    }
    s += wreath(x0 + tl / 2 + 0.01, y0 + tl / 2 + 0.01, tl * 0.5, sw);
    s += bow(gx1, gy0, 0.2, sw);
    // the sill: a top, a front face in shade, end brackets
    const sh = t * 1.25, sx = x0 - t * 0.9, sy = y1 - t * 0.35, sW = w + t * 1.8;
    s += `<rect x="${f(sx)}" y="${f(sy)}" width="${f(sW)}" height="${f(sh)}" rx="${f(sh * 0.3)}" fill="${C.sill}" stroke="${O}" stroke-width="${f(sw)}"/>`;
    s += `<path d="M${f(sx + sh * .3)} ${f(sy + sh * .62)} H${f(sx + sW - sh * .3)}" stroke="#9a6842" stroke-width="${f(sh * .3)}" stroke-linecap="butt"/><path d="M${f(sx + sh * .3)} ${f(sy + sh * .22)} H${f(sx + sW - sh * .3)}" stroke="#cf9c74" stroke-width="${f(sh * .12)}" stroke-linecap="round"/>`;
    // snow piled on the top of the frame and along the sill: soft bumps with a blue shade underneath
    const bumps = (xa, xb, y, bh) => {
      const k = Math.max(3, Math.round((xb - xa) / (bh * 2.6))), bw = (xb - xa) / k;
      let d = `M${f(xa)} ${f(y + bh * 0.5)}`;
      for (let i = 0; i < k; i++) d += ` q${f(bw * 0.5)} ${f(-bh * (i % 3 === 1 ? 1.25 : 1))} ${f(bw)} 0`;
      d += ` L${f(xb)} ${f(y + bh * 0.95)} L${f(xa)} ${f(y + bh * 0.95)} Z`;
      return `<path d="${d}" fill="#fbfdff" stroke="${O}" stroke-width="${f(sw * 0.8)}" stroke-linejoin="round"/>` +
        `<path d="M${f(xa + bh * .4)} ${f(y + bh * .78)} H${f(xb - bh * .4)}" stroke="#d6e6f6" stroke-width="${f(bh * .22)}" stroke-linecap="round"/>`;
    };
    {
      const bh = 0.27;
      s += bumps(x0 + tl * 0.55, x1 - 0.2, gy0 - gw * 0.15 - bh * 0.95, bh);
    }
    s += bumps(sx + t * 0.1, sx + sW - t * 0.1, sy - t * 0.75, t * 1.05);
    // a thick pine garland swagged along the front of the sill, a bright light at the foot of every swag and a red
    // bow at every hook (Christmas, 2026-12-31 c)
    {
      const xa = sx + sh * 0.35, xb = sx + sW - sh * 0.35, k = Math.max(4, Math.round((xb - xa) / 0.8)), sg = (xb - xa) / k, y = sy + sh * 0.1;
      let d = `M${f(xa)} ${f(y)}`;
      for (let i = 0; i < k; i++) d += ` Q${f(xa + sg * (i + 0.5))} ${f(y + sh * 0.7)} ${f(xa + sg * (i + 1))} ${f(y)}`;
      s += rope(d, gw * 0.9, sw);
      for (let i = 0; i < k; i++) s += light(xa + sg * (i + 0.5), y + sh * 0.35, Math.min(0.1, sh * 0.3), (i + 2) % XB.length, sw, i + 3, 0, true);
      for (let i = 0; i <= k; i++) s += bow(xa + sg * i, y, 0.13, sw);
    }
    // a pine sprig with two berries tucked in the sill snow (right end)
    const px = sx + sW - t * 3.2, py = sy - t * .35;
    s += `<g transform="translate(${f(px)} ${f(py)}) scale(${f(t * .9)})">` +
      `<path d="M-1.6 .2 Q0 -.4 1.8 -.2" fill="none" stroke="#7a5a3a" stroke-width=".16" stroke-linecap="round"/>` +
      [-1.3, -.8, -.3, .2, .7, 1.2].map((q, i) => `<path d="M${q} ${f(-.1 - q * .05)} l${i % 2 ? .3 : -.3} -.5" stroke="#5f9a5a" stroke-width=".2" stroke-linecap="round"/><path d="M${q} ${f(-.1 - q * .05)} l${i % 2 ? -.2 : .25} .4" stroke="#4f8a4c" stroke-width=".18" stroke-linecap="round"/>`).join("") +
      `<circle cx="-.2" cy=".1" r=".26" fill="#e8576b" stroke="${O}" stroke-width=".08"/><circle cx=".25" cy=".22" r=".22" fill="#e8576b" stroke="${O}" stroke-width=".08"/><circle cx="-.28" cy=".02" r=".07" fill="#ffd6de"/></g>`;
    return s;
  }

  /* Christmas, bolder (2026-12-31 c). rope: a thick pine garland along a path (outline, dark and light needles, a few
     red berries); light: one round coloured light on a socket, its centre twinkles (.xb); wreath; bow */
  function rope(d, gw, sw) {
    return `<path d="${d}" fill="none" stroke="${O}" stroke-width="${f(gw + sw * 1.6)}" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="${d}" fill="none" stroke="#2f6e4c" stroke-width="${f(gw)}" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="${d}" fill="none" stroke="#4f9a64" stroke-width="${f(gw * 0.62)}" stroke-dasharray="${f(gw * 0.22)} ${f(gw * 0.3)}" stroke-linejoin="round"/>` +
      `<path d="${d}" fill="none" stroke="#7cc07e" stroke-width="${f(gw * 0.2)}" stroke-dasharray="${f(gw * 0.12)} ${f(gw * 0.7)}" stroke-dashoffset="${f(gw * 0.2)}" stroke-linejoin="round"/>` +
      `<path d="${d}" fill="none" stroke="#e8434f" stroke-width="${f(gw * 0.3)}" stroke-dasharray="0 ${f(gw * 3.1)}" stroke-linecap="round"/>`;
  }
  function light(x, y, r, ci, sw, i, rot = 0, centred = false) {
    const [c, lit] = XB[ci % XB.length], cy = centred ? 0 : r * 1.25;
    return `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot})">` + (centred ? '' : `<rect x="${f(-r * 0.45)}" y="${f(-r * 0.2)}" width="${f(r * 0.9)}" height="${f(r * 0.55)}" rx="${f(r * 0.15)}" fill="#2f5a43" stroke="${O}" stroke-width="${f(sw * 0.4)}"/>`) +
      `<circle cx="0" cy="${f(cy)}" r="${f(r * 1.6)}" fill="${lit}" opacity=".35"/>` +
      `<circle cx="0" cy="${f(cy)}" r="${f(r)}" fill="${c}" stroke="${O}" stroke-width="${f(sw * 0.5)}"/>` +
      `<circle class="xb" style="animation-delay:-${f((i * 0.71) % 2.4)}s" cx="0" cy="${f(cy - r * 0.05)}" r="${f(r * 0.5)}" fill="${lit}"/></g>`;
  }
  function wreath(x, y, R, sw) {
    const g = R * 0.42, rr = R - g / 2;
    let s = `<g transform="translate(${f(x)} ${f(y)})"><circle r="${f(rr)}" fill="#d9a97c" stroke="${O}" stroke-width="${f(g + sw * 1.6)}"/>` +
      `<circle r="${f(rr)}" fill="none" stroke="#2f6e4c" stroke-width="${f(g)}"/>` +
      `<circle r="${f(rr)}" fill="none" stroke="#4f9a64" stroke-width="${f(g * 0.6)}" stroke-dasharray="${f(g * 0.25)} ${f(g * 0.3)}"/>`;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      s += `<circle cx="${f(Math.cos(a) * rr)}" cy="${f(Math.sin(a) * rr)}" r="${f(g * 0.2)}" fill="#e8434f" stroke="${O}" stroke-width="${f(sw * 0.35)}"/>`;
    }
    return s + `</g>` + bow(x, y + rr, R * 0.42, sw);
  }
  function bow(x, y, r, sw) {
    return `<g transform="translate(${f(x)} ${f(y)})"><path d="M0 0 L${f(-r * 0.6)} ${f(r * 1.5)} M0 0 L${f(r * 0.6)} ${f(r * 1.5)}" stroke="${O}" stroke-width="${f(r * 0.5)}" stroke-linecap="round"/><path d="M0 0 L${f(-r * 0.6)} ${f(r * 1.5)} M0 0 L${f(r * 0.6)} ${f(r * 1.5)}" stroke="#e8434f" stroke-width="${f(r * 0.28)}" stroke-linecap="round"/>` +
      `<path d="M0 0 C${f(-r * 0.4)} ${f(-r * 0.9)} ${f(-r * 1.4)} ${f(-r * 0.7)} ${f(-r * 1.2)} 0 C${f(-r * 1.4)} ${f(r * 0.7)} ${f(-r * 0.4)} ${f(r * 0.6)} 0 0 Z M0 0 C${f(r * 0.4)} ${f(-r * 0.9)} ${f(r * 1.4)} ${f(-r * 0.7)} ${f(r * 1.2)} 0 C${f(r * 1.4)} ${f(r * 0.7)} ${f(r * 0.4)} ${f(r * 0.6)} 0 0 Z" fill="#e8434f" stroke="${O}" stroke-width="${f(sw * 0.5)}" stroke-linejoin="round"/>` +
      `<circle r="${f(r * 0.32)}" fill="#c9343f" stroke="${O}" stroke-width="${f(sw * 0.45)}"/></g>`;
  }

  /* the Christmas light colours: [glass, bright centre] */
  const XB = [['#e8434f', '#ffb3a8'], ['#f2b43a', '#fff1b8'], ['#3f9a62', '#c8f5cf'], ['#4f8ad8', '#cfeaff'], ['#d9609e', '#ffd3ee']];

  /* an inset outline around one region (for hints and mistakes) */
  function regionOutline(rows, L, colr, w) {
    const n = rows.length, in_ = (r, c) => r >= 0 && c >= 0 && r < n && c < n && rows[r][c] === L, e = 0.09;
    let d = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      if (!in_(r, c)) continue;
      if (!in_(r - 1, c)) d += `M${c + (in_(r, c - 1) ? 0 : e)} ${r + e}H${c + 1 - (in_(r, c + 1) ? 0 : e)}`;
      if (!in_(r + 1, c)) d += `M${c + (in_(r, c - 1) ? 0 : e)} ${r + 1 - e}H${c + 1 - (in_(r, c + 1) ? 0 : e)}`;
      if (!in_(r, c - 1)) d += `M${c + e} ${r + (in_(r - 1, c) ? 0 : e)}V${r + 1 - (in_(r + 1, c) ? 0 : e)}`;
      if (!in_(r, c + 1)) d += `M${c + 1 - e} ${r + (in_(r - 1, c) ? 0 : e)}V${r + 1 - (in_(r + 1, c) ? 0 : e)}`;
    }
    return `<path d="${d}" fill="none" stroke="${colr}" stroke-width="${f(w)}" stroke-linecap="round"/>`;
  }

  /* One Christmas bulb on the counter light string, hanging straight down from its socket at 0,0 (rotate it for the
     left rail). state: 'off' (dark glass) | 'on' (lit warm) | 'over' (too many: lit red, blinks); s: size */
  function bulb(state = 'off', s = 1, sw = 0.03) {
    const rx = 0.145 * s, ry = 0.16 * s, cap = 0.08 * s, cy = cap + ry * 0.92;
    const glass = state === 'on' ? '#ffd35c' : state === 'over' ? '#ef3f4f' : '#4a4f6e';
    let o = '';
    if (state !== 'off') o += `<circle class="bl-halo" cx="0" cy="${f(cy)}" r="${f(ry * 1.4)}" fill="${state === 'on' ? '#fff0b0' : '#ffb3ba'}" opacity=".5"/>`;
    o += `<path d="M0 ${f(cap * 0.6)} C${f(rx * 1.25)} ${f(cap + ry * 0.3)} ${f(rx * 1.05)} ${f(cy + ry * 0.75)} 0 ${f(cy + ry)} C${f(-rx * 1.05)} ${f(cy + ry * 0.75)} ${f(-rx * 1.25)} ${f(cap + ry * 0.3)} 0 ${f(cap * 0.6)} Z" fill="${glass}" stroke="${O}" stroke-width="${f(sw)}" stroke-linejoin="round"/>`;
    if (state !== 'off') o += `<ellipse cx="0" cy="${f(cy + ry * 0.05)}" rx="${f(rx * 0.42)}" ry="${f(ry * 0.5)}" fill="${state === 'on' ? '#fff6d0' : '#ffd0d4'}"/>`;
    o += `<rect x="${f(-rx * 0.55)}" y="${f(-cap * 0.15)}" width="${f(rx * 1.1)}" height="${f(cap * 1.05)}" rx="${f(cap * 0.25)}" fill="#2f5a43" stroke="${O}" stroke-width="${f(sw * 0.8)}"/>`;
    return o;
  }

  /* The row / column counters (2026-12-31 c): a string of Christmas bulbs along the top and left rails of the window,
     one bulb per column and per row (two on the two-star windows). A bulb lights up warm once its line has its star;
     a line with too many lights red and blinks. need: stars per line; counts: {rows:[], cols:[]};
     o.edge: how far out from the board the rail's middle sits (cell units, > 0) */
  function counters(n, need, counts, o = {}) {
    const E = o.edge || 0.3, sw = o.sw || 0.03, s1 = 1, gap = 0.4;
    const wireAt = -E - 0.17;        // the wire runs along the outer half of the rail; the bulbs hang in towards the board
    // the wire: a gentle droop between bulbs, top rail then left rail, from the corner
    let w = `M0 ${f(wireAt)}`, wl = `M${f(wireAt)} 0`;
    const step = 1 / need;
    for (let i = 0; i < n * need; i++) {
      const a = i * step, b = (i + 1) * step;
      w += ` Q${f(a + step / 2)} ${f(wireAt + 0.09)} ${f(i === n * need - 1 ? n - 0.02 : b)} ${f(wireAt)}`;
      wl += ` Q${f(wireAt + 0.09)} ${f(a + step / 2)} ${f(wireAt)} ${f(i === n * need - 1 ? n - 0.02 : b)}`;
    }
    let s = `<path d="${w}" fill="none" stroke="#2f5a43" stroke-width="${f(sw * 1.4)}" stroke-linecap="round"/><path d="${wl}" fill="none" stroke="#2f5a43" stroke-width="${f(sw * 1.4)}" stroke-linecap="round"/>`;
    let k = 0;
    const one = (key, i, horiz) => {
      const have = counts[key][i];
      for (let j = 0; j < need; j++) {
        const st = have > need ? 'over' : j < have ? 'on' : 'off';
        const off = (j - (need - 1) / 2) * gap;
        const along = i + 0.5 + off;
        const tr = horiz ? `translate(${f(along)} ${f(wireAt + 0.03)})` : `translate(${f(wireAt + 0.03)} ${f(along)}) rotate(-90)`;
        s += `<g class="bulb ${st}" transform="${tr}"${st === 'over' ? ` style="animation-delay:-${f((k++ * 0.37) % 1)}s"` : ''}>${bulb(st, s1, sw)}</g>`;
      }
    };
    for (let i = 0; i < n; i++) { one('cols', i, true); one('rows', i, false); }
    return s;
  }

  /* The first Pom (before the mascot pass), kept only for tools/polish-options.html. Pom in the game is js/pom.js.
     Pom the penguin, in earmuffs and a red scarf. state: 'calm' (holding cocoa) | 'cheer' (flippers up).
     The flippers grow out of the body: every body shape is drawn once fat in the outline colour, then
     again in the body colour on top, so they share one outline. Fits in about -0.6..0.6 x -0.62..0.6. */
  function penguin(state = 'calm', opt = {}) {
    const sw = opt.sw || 0.045, cheer = state === 'cheer', P = C.penguin;
    const parts = cheer
      ? [['ellipse', 'cx="0" cy="0.05" rx="0.37" ry="0.46"'],
         ['path', 'd="M-0.3 -0.04 C-0.42 -0.12 -0.55 -0.3 -0.52 -0.4 C-0.44 -0.42 -0.3 -0.26 -0.22 -0.12 Z"'],
         ['path', 'd="M0.3 -0.04 C0.42 -0.12 0.55 -0.3 0.52 -0.4 C0.44 -0.42 0.3 -0.26 0.22 -0.12 Z"']]
      : [['ellipse', 'cx="0" cy="0.05" rx="0.37" ry="0.46"'],
         ['path', 'd="M-0.33 -0.02 C-0.46 0.08 -0.5 0.26 -0.44 0.36 C-0.36 0.34 -0.28 0.2 -0.24 0.08 Z"'],
         ['path', 'd="M0.33 -0.02 C0.46 0.08 0.5 0.26 0.44 0.36 C0.36 0.34 0.28 0.2 0.24 0.08 Z"']];
    let s = '';
    // feet, behind
    s += `<ellipse cx="-0.13" cy="0.5" rx="0.12" ry="0.06" fill="${C.beak}" stroke="${O}" stroke-width="${f(sw * 0.8)}"/><ellipse cx="0.13" cy="0.5" rx="0.12" ry="0.06" fill="${C.beak}" stroke="${O}" stroke-width="${f(sw * 0.8)}"/>`;
    s += parts.map(([t, a]) => `<${t} ${a} fill="${O}" stroke="${O}" stroke-width="${f(sw * 2)}" stroke-linejoin="round"/>`).join('');
    s += parts.map(([t, a]) => `<${t} ${a} fill="${P}"/>`).join('');
    // white face and belly
    s += `<path d="M0 -0.19 C-0.2 -0.36 -0.32 -0.12 -0.24 0.02 C-0.3 0.3 -0.16 0.44 0 0.44 C0.16 0.44 0.3 0.3 0.24 0.02 C0.32 -0.12 0.2 -0.36 0 -0.19 Z" fill="${C.belly}"/>`;
    // earmuffs
    s += `<path d="M-0.34 -0.17 Q0 -0.64 0.34 -0.17" fill="none" stroke="${O}" stroke-width="${f(sw * 2.3)}" stroke-linecap="round"/><path d="M-0.34 -0.17 Q0 -0.64 0.34 -0.17" fill="none" stroke="${C.scarf}" stroke-width="${f(sw * 1.1)}" stroke-linecap="round"/>`;
    s += `<circle cx="-0.36" cy="-0.14" r="0.095" fill="${C.muff}" stroke="${O}" stroke-width="${f(sw * 0.8)}"/><circle cx="0.36" cy="-0.14" r="0.095" fill="${C.muff}" stroke="${O}" stroke-width="${f(sw * 0.8)}"/>`;
    s += `<g transform="translate(0 -0.12) scale(1.6)">${face(cheer ? 'joy' : 'star', 1, 0.033, 0)}</g>`;
    s += `<path d="M-0.045 -0.06 L0.045 -0.06 L0 0.005 Z" fill="${C.beak}" stroke="${O}" stroke-width="${f(sw * 0.55)}" stroke-linejoin="round"/>`;
    // scarf with a hanging end and white stripes
    s += `<path d="M-0.3 0.07 Q0 0.17 0.3 0.07 L0.3 0.17 Q0 0.27 -0.3 0.17 Z" fill="${C.scarf}" stroke="${O}" stroke-width="${f(sw * 0.8)}" stroke-linejoin="round"/>`;
    s += `<path d="M0.12 0.18 L0.2 0.42 L0.08 0.43 L0.03 0.2 Z" fill="${C.scarf}" stroke="${O}" stroke-width="${f(sw * 0.8)}" stroke-linejoin="round"/>`;
    s += `<path d="M-0.15 0.115 v0.095 M0 0.13 v0.1 M0.15 0.115 v0.095" stroke="#fff" stroke-width="${f(sw * 0.8)}"/>`;
    if (!cheer) {
      // a mug of cocoa, steaming
      s += `<rect x="-0.13" y="0.23" width="0.22" height="0.18" rx="0.04" fill="#fff4dc" stroke="${O}" stroke-width="${f(sw * 0.8)}"/><path d="M0.09 0.27 q0.08 0 0.08 0.05 q0 0.05 -0.08 0.05" fill="none" stroke="${O}" stroke-width="${f(sw * 0.7)}"/><rect x="-0.11" y="0.24" width="0.18" height="0.04" fill="#9a5a3a"/>`;
      s += `<path d="M-0.06 0.19 q-0.04 -0.06 0 -0.11 M0.03 0.19 q0.04 -0.06 0 -0.12" stroke="#fff" stroke-width="${f(sw * 0.7)}" fill="none" stroke-linecap="round"/>`;
    } else {
      s += sparkleO(-0.56, -0.5, 0.07, '#ffe49a', sw * 0.5) + sparkleO(0.58, -0.52, 0.06, '#ffe49a', sw * 0.5);
    }
    return s;
  }

  window.Art = { C, star, starPath, puffyPath, dot, pip, bulb, snowflake, sparkle, board, windowFrame, regionOutline, counters, penguin, face, regionIndex, mix };
})();
