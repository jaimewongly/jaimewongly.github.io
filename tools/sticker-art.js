/* Sticker Stars art: every piece is drawn in code as flat SVG, in Jaime's house style
   (flat fills, one warm-brown outline #7a4e32, dot eyes, pink cheeks, no gradients).
   Pieces are drawn in "cell units": a cell is 1 x 1 with its centre at 0,0. */
(function () {
  const O = '#7a4e32';
  const C = {
    outline: O,
    page: '#fdf3e7', pageDot: '#efdcc6',          // planner paper with a faint dot grid
    card: '#fffaf2',                              // the paper the board is drawn on
    gold: '#ffcf4a', goldDeep: '#f2b43a', shine: '#fff6d2',
    backing: '#fffdf8',                           // the white die-cut edge of a sticker
    oops: '#ff9fae', oopsDeep: '#f07d90',         // a star that breaks a rule
    cheek: '#ffb0c0', cheekOops: '#ffd0d6',
    dot: '#b8957c',
    grid: 'rgba(122, 78, 50, .16)',
    over: '#e8576b', overSoft: '#ffd7dc',
    ok: '#8fcf7a',
    // pastel planner patches: neighbouring regions never share a colour
    regions: ['#ffd3dc', '#fff0a8', '#cfe3fb', '#c9eed6', '#efd6f5', '#ffdcbc', '#c6ece9', '#e2f3b8', '#dcd8fb', '#efe2cf'],
    tape: [['#ffb7c5', '#ffd3dc'], ['#a9dcc9', '#cfeee2'], ['#ffd57a', '#ffe8a8'], ['#bcd3f5', '#dbe7fa']],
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

  /* A puffy star sticker. state: 'star' | 'oops' | 'joy' | 'plain' (no face, for little pips). */
  function star(state = 'star', opt = {}) {
    const sw = opt.sw || 0.05, r = opt.r || 0.37, d = starPath(r, 0.52);
    const fill = state === 'oops' ? C.oops : C.gold, deep = state === 'oops' ? C.oopsDeep : C.goldDeep;
    let s = '';
    // the sticker's white die-cut edge: a fat outlined stroke under the star
    if (opt.backing !== false) {
      s += `<path d="${d}" fill="${C.backing}" stroke="${O}" stroke-width="${f(0.17 + sw)}" stroke-linejoin="round"/>`;
      s += `<path d="${d}" fill="${C.backing}" stroke="${C.backing}" stroke-width="${f(0.17 - sw)}" stroke-linejoin="round"/>`;
    }
    s += `<path d="${d}" fill="${fill}" stroke="${O}" stroke-width="${f(sw)}" stroke-linejoin="round"/>`;
    // a flat darker crease down the right-hand arms gives it puff without a gradient
    s += `<path d="M0 ${f(r * 0.05)} L${f(r * 0.5)} ${f(r * 0.72)} L${f(r * 0.86)} ${f(-r * 0.25)} Z" fill="${deep}" opacity=".45"/>`;
    s += `<ellipse cx="${f(-r * 0.36)}" cy="${f(-r * 0.3)}" rx="${f(r * 0.13)}" ry="${f(r * 0.07)}" transform="rotate(-35 ${f(-r * 0.36)} ${f(-r * 0.3)})" fill="${C.shine}"/>`;
    if (state === 'plain') return s;
    const ey = r * 0.02, ex = r * 0.24, er = r * 0.075;
    const ck = state === 'oops' ? C.cheekOops : C.cheek;
    s += `<ellipse cx="${f(-ex - r * 0.12)}" cy="${f(ey + r * 0.2)}" rx="${f(r * 0.11)}" ry="${f(r * 0.07)}" fill="${ck}"/>`;
    s += `<ellipse cx="${f(ex + r * 0.12)}" cy="${f(ey + r * 0.2)}" rx="${f(r * 0.11)}" ry="${f(r * 0.07)}" fill="${ck}"/>`;
    const lw = f(sw * 0.95);
    if (state === 'joy') {
      s += `<path d="M${f(-ex - er * 1.4)} ${f(ey + er)} q${f(er * 1.4)} ${f(-er * 2.4)} ${f(er * 2.8)} 0 M${f(ex - er * 1.4)} ${f(ey + er)} q${f(er * 1.4)} ${f(-er * 2.4)} ${f(er * 2.8)} 0" fill="none" stroke="${O}" stroke-width="${lw}" stroke-linecap="round"/>`;
      s += `<path d="M${f(-r * 0.13)} ${f(ey + r * 0.17)} q${f(r * 0.13)} ${f(r * 0.2)} ${f(r * 0.26)} 0 Z" fill="${O}" stroke="${O}" stroke-width="${f(sw * 0.5)}" stroke-linejoin="round"/>`;
    } else {
      s += `<circle cx="${f(-ex)}" cy="${f(ey)}" r="${f(er)}" fill="${O}"/><circle cx="${f(ex)}" cy="${f(ey)}" r="${f(er)}" fill="${O}"/>`;
      if (state === 'oops') s += `<path d="M${f(-r * 0.12)} ${f(ey + r * 0.24)} q${f(r * 0.06)} ${f(-r * 0.08)} ${f(r * 0.12)} 0 q${f(r * 0.06)} ${f(r * 0.08)} ${f(r * 0.12)} 0" fill="none" stroke="${O}" stroke-width="${lw}" stroke-linecap="round"/>`;
      else s += `<path d="M${f(-r * 0.1)} ${f(ey + r * 0.16)} q${f(r * 0.1)} ${f(r * 0.12)} ${f(r * 0.2)} 0" fill="none" stroke="${O}" stroke-width="${lw}" stroke-linecap="round"/>`;
    }
    return s;
  }

  /* the "no star here" mark: a small pencil dot */
  function dot(opt = {}) { return `<circle r="${opt.r || 0.08}" fill="${C.dot}"/>`; }

  /* A star pip for the row / column counters. state: 'empty' | 'full' | 'over' */
  function pip(state = 'empty', opt = {}) {
    const sw = opt.sw || 0.09, d = starPath(0.4, 0.5);
    if (state === 'empty') return `<path d="${d}" fill="${C.card}" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round" opacity=".55"/>`;
    const fill = state === 'over' ? C.over : C.gold;
    return `<path d="${d}" fill="${fill}" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  }

  /* A strip of washi tape, w x h, centred, with flat stripes. */
  function tape(w, h, k = 0, rot = 0) {
    const [a, b] = C.tape[k % C.tape.length], id = 'tp' + k + '_' + Math.round(w * 10);
    let s = `<g transform="rotate(${rot})"><clipPath id="${id}"><path d="${tapeEdge(w, h)}"/></clipPath><path d="${tapeEdge(w, h)}" fill="${a}" opacity=".92"/><g clip-path="url(#${id})">`;
    for (let x = -w; x < w; x += h * 0.55) s += `<path d="M${f(x)} ${f(h / 2)} L${f(x + h * 0.28)} ${f(h / 2)} L${f(x + h * 0.28 + h)} ${f(-h / 2)} L${f(x + h)} ${f(-h / 2)} Z" fill="${b}" opacity=".85"/>`;
    return s + '</g></g>';
  }
  function tapeEdge(w, h) {
    // torn ends: little zigzags
    const x = w / 2, y = h / 2, z = h / 6;
    let d = `M${f(-x)} ${f(-y)} L${f(x)} ${f(-y)}`;
    for (let i = 0; i < 6; i++) d += ` L${f(x + (i % 2 ? 0 : z))} ${f(-y + (i + 1) * h / 6)}`;
    d += ` L${f(-x)} ${f(y)}`;
    for (let i = 0; i < 6; i++) d += ` L${f(-x - (i % 2 ? 0 : z))} ${f(y - (i + 1) * h / 6)}`;
    return d + 'Z';
  }

  /* Region map helpers. rows: array of strings, one letter per region. */
  const regionIndex = (rows) => { const m = {}; let k = 0; for (const r of rows) for (const ch of r) if (!(ch in m)) m[ch] = k++; return m; };

  /* The board, in cell units (0..n). o: { stars:[[r,c,state]], dots:[[r,c]], hint:'letter', over:'letter', sw } */
  function board(rows, o = {}) {
    const n = rows.length, ri = regionIndex(rows), sw = o.sw || 0.05;
    const col = o.colors || ((ch) => C.regions[(o.map ? o.map[ch] : ri[ch]) % C.regions.length]);
    let s = `<rect x="-0.06" y="-0.06" width="${n + 0.12}" height="${n + 0.12}" rx="0.16" fill="${C.card}"/>`;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const ch = rows[r][c];
      s += `<rect x="${c}" y="${r}" width="1.01" height="1.01" fill="${col(ch)}"/>`;
      if (o.over === ch) s += `<rect x="${c}" y="${r}" width="1.01" height="1.01" fill="${C.over}" opacity=".16"/>`;
    }
    // thin grid inside regions
    let g = '';
    for (let i = 1; i < n; i++) g += `M${i} 0V${n}M0 ${i}H${n}`;
    s += `<path d="${g}" stroke="${C.grid}" stroke-width="${f(sw * 0.6)}"/>`;
    // thick borders between regions
    let b = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      if (c < n - 1 && rows[r][c] !== rows[r][c + 1]) b += `M${c + 1} ${r}V${r + 1}`;
      if (r < n - 1 && rows[r][c] !== rows[r + 1][c]) b += `M${c} ${r + 1}H${c + 1}`;
    }
    s += `<path d="${b}" stroke="${O}" stroke-width="${f(sw * 1.7)}" stroke-linecap="round"/>`;
    s += `<rect x="0" y="0" width="${n}" height="${n}" rx="0.14" fill="none" stroke="${O}" stroke-width="${f(sw * 2)}"/>`;
    // a region that has run out of room: pale red outline + "?" badge
    for (const L of [o.hint, o.over].filter(Boolean)) s += regionOutline(rows, L, L === o.over ? C.over : '#f08a99', sw * 1.5);
    if (o.hint) {
      const cells = []; rows.forEach((row, r) => [...row].forEach((ch, c) => ch === o.hint && cells.push([r, c])));
      const [r0, c0] = cells.reduce((a, b) => (b[0] < a[0] || (b[0] === a[0] && b[1] > a[1]) ? b : a));
      s += `<g transform="translate(${c0 + 0.92} ${r0 + 0.08})"><circle r="0.21" fill="#fff4f5" stroke="#e8576b" stroke-width="${f(sw)}"/><text y="0.085" text-anchor="middle" font-size="0.29" font-weight="700" fill="#c63d52" font-family="Fredoka, sans-serif">?</text></g>`;
    }
    for (const [r, c] of o.dots || []) s += `<g transform="translate(${c + 0.5} ${r + 0.5})">${dot()}</g>`;
    for (const [r, c, st] of o.stars || []) s += `<g transform="translate(${c + 0.5} ${r + 0.5})">${star(st || 'star', { sw })}</g>`;
    return s;
  }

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

  /* row / column counter pips around a board. need: stars per line; counts: {rows:[], cols:[]} */
  function counters(n, need, counts, o = {}) {
    let s = '';
    const sc = o.scale || 0.34, gap = sc * 1.02;
    const one = (k, i, horiz) => {
      const have = counts[k][i];
      for (let j = 0; j < need; j++) {
        const st = have > need ? 'over' : j < have ? 'full' : 'empty';
        const off = (j - (need - 1) / 2) * gap;
        const x = horiz ? i + 0.5 + off : -0.36, y = horiz ? -0.36 : i + 0.5 + off;
        s += `<g transform="translate(${f(x)} ${f(y)}) scale(${sc})">${pip(st)}</g>`;
      }
    };
    for (let i = 0; i < n; i++) { one('rows', i, false); one('cols', i, true); }
    return s;
  }

  /* little star confetti and a rosette for the win */
  function sparkle(x, y, r, col = '#fff6d2') {
    return `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z" fill="${col}"/>`;
  }
  function rosette(text = '', opt = {}) {
    const sw = opt.sw || 0.05;
    let s = '';
    // two ribbon tails
    s += `<path d="M-0.42 0.3 L-0.62 1.05 L-0.42 0.92 L-0.3 1.12 L-0.12 0.42 Z" fill="#ff8f9f" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    s += `<path d="M0.42 0.3 L0.62 1.05 L0.42 0.92 L0.3 1.12 L0.12 0.42 Z" fill="#7fc7d9" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    // scalloped badge
    let d = '';
    for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2, rr = i % 2 ? 0.66 : 0.74; d += (i ? 'L' : 'M') + f(Math.cos(a) * rr) + ' ' + f(Math.sin(a) * rr); }
    s += `<path d="${d}Z" fill="#ffcf4a" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    s += `<circle r="0.52" fill="#fffaf2" stroke="${O}" stroke-width="${sw}"/>`;
    // the big star says it all; text is optional
    if (text) {
      s += `<g transform="translate(0 -0.08) scale(0.95)">${star('joy', { sw: sw * 1.1, r: 0.3, backing: false })}</g>`;
      s += `<text y="0.36" text-anchor="middle" font-size="0.15" font-weight="700" fill="${O}" font-family="Fredoka, sans-serif">${text}</text>`;
    } else s += star('joy', { sw: sw * 1.1, r: 0.42, backing: false });
    return s;
  }

  window.Art = { C, star, starPath, dot, pip, tape, board, regionOutline, counters, sparkle, rosette, regionIndex };
})();
