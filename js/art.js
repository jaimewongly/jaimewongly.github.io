/* Lantern Festival art: every piece is drawn in code as flat SVG, in Jaime's house style
   (flat fills, one warm-brown outline #7a4e32, dot eyes, pink cheeks, no gradients).
   Pieces are drawn in "cell units": a cell is 1 x 1 with its centre at 0,0. */
(function () {
  const O = '#7a4e32';
  const C = {
    outline: O,
    paper: '#f3e6cf', paperRib: '#d6c09f',          // sleepy (unlit) lantern
    lit: '#ff7f66', litRib: '#e2604e', litCap: '#c99560',   // awake lantern
    oops: '#ffa8bd', oopsRib: '#e9849c',              // two lanterns see each other
    glow: '#ffe08a',
    cheek: '#ffb0c0', cheekOnRed: '#ffc9c0',
    tassel: '#ffd36e',
    // "Warm cream" (Jaime's pick 2026-12-19): soft candle-cream lit squares, quiet dusk dark squares on a deep panel
    cellDark: '#433f6e', cellLit: '#fbe8c8', cellWave: '#fffaf0', panel: '#2f2c55',
    dotDark: '#8a80b8', dotLit: '#c9a57a',
    wood: '#5e4036', woodSeam: '#4b322b', roof: '#9a4f45', roofEdge: '#b9675a',
    badge: '#fff4dc', badgeOk: '#c4ecaa', badgeOkText: '#2f6a2a', badgeOver: '#ffb3b3', badgeOverText: '#9a2d33',
    string: '#fbe7c0', bulbs: ['#e2604e', '#ffc65c', '#ff7f66', '#ffe08a'],
  };

  const f = (n) => +n.toFixed(3);
  /* tile geometry in cell units: gap = half the space between tiles, rx = corner radius */
  const GEO = { gap: 0.08, rx: 0.2 };

  /* A paper lantern. state: 'sleep' | 'lit' | 'oops' | 'joy'. Drawn in a 1x1 cell. */
  function lantern(state = 'lit', opt = {}) {
    const sw = opt.sw || 0.06, sm = sw * 0.75;
    const body = state === 'sleep' ? C.paper : state === 'oops' ? C.oops : C.lit;
    const rib = state === 'sleep' ? C.paperRib : state === 'oops' ? C.oopsRib : C.litRib;
    const cheek = state === 'sleep' ? C.cheek : C.cheekOnRed;
    let s = '';
    if ((state === 'lit' || state === 'joy') && opt.glow !== false) s += `<circle r="${state === 'joy' ? 0.5 : 0.46}" fill="${C.glow}" opacity="${state === 'joy' ? 0.55 : 0.42}"/>`;
    // hanging string + top cap
    s += `<path d="M0 -0.5 V-0.36" stroke="${C.string}" stroke-width="${sm}" stroke-linecap="round"/>`;
    s += `<rect x="-0.17" y="-0.37" width="0.34" height="0.1" rx="0.03" fill="${C.litCap}" stroke="${O}" stroke-width="${sm}" stroke-linejoin="round"/>`;
    // tassel
    s += `<path d="M0 0.33 V0.46" stroke="${C.tassel}" stroke-width="${sw * 1.3}" stroke-linecap="round"/>`;
    s += `<rect x="-0.14" y="0.24" width="0.28" height="0.1" rx="0.03" fill="${C.litCap}" stroke="${O}" stroke-width="${sm}" stroke-linejoin="round"/>`;
    // round paper body
    s += `<ellipse cx="0" cy="0" rx="0.37" ry="0.3" fill="${body}" stroke="${O}" stroke-width="${sw}"/>`;
    s += `<path d="M-0.2 -0.25 Q-0.3 0 -0.2 0.25 M0.2 -0.25 Q0.3 0 0.2 0.25" fill="none" stroke="${rib}" stroke-width="${sm}" stroke-linecap="round"/>`;
    // face
    if (opt.face !== false) {
      const ey = -0.02, ex = 0.11;
      s += `<ellipse cx="-0.2" cy="0.08" rx="0.065" ry="0.04" fill="${cheek}"/><ellipse cx="0.2" cy="0.08" rx="0.065" ry="0.04" fill="${cheek}"/>`;
      if (state === 'sleep') {
        s += `<path d="M${-ex - 0.045} ${ey} q0.045 0.04 0.09 0 M${ex - 0.045} ${ey} q0.045 0.04 0.09 0" fill="none" stroke="${O}" stroke-width="${sm}" stroke-linecap="round"/>`;
        s += `<path d="M-0.025 0.1 q0.025 0.02 0.05 0" fill="none" stroke="${O}" stroke-width="${sm * 0.85}" stroke-linecap="round"/>`;
      } else if (state === 'joy') {
        s += `<path d="M${-ex - 0.045} ${ey + 0.015} q0.045 -0.055 0.09 0 M${ex - 0.045} ${ey + 0.015} q0.045 -0.055 0.09 0" fill="none" stroke="${O}" stroke-width="${sm}" stroke-linecap="round"/>`;
        s += `<path d="M-0.06 0.06 q0.06 0.085 0.12 0 Z" fill="${O}" stroke="${O}" stroke-width="${sm * 0.6}" stroke-linejoin="round"/>`;
      } else if (state === 'oops') {
        s += `<circle cx="${-ex}" cy="${ey + 0.01}" r="0.036" fill="${O}"/><circle cx="${ex}" cy="${ey + 0.01}" r="0.036" fill="${O}"/>`;
        s += `<path d="M${-ex - 0.05} ${ey - 0.08} l0.08 -0.03 M${ex + 0.05} ${ey - 0.08} l-0.08 -0.03" stroke="${O}" stroke-width="${sm * 0.85}" stroke-linecap="round"/>`;
        s += `<path d="M-0.04 0.11 q0.04 -0.035 0.08 0" fill="none" stroke="${O}" stroke-width="${sm * 0.85}" stroke-linecap="round"/>`;
      } else {
        s += `<circle cx="${-ex}" cy="${ey}" r="0.038" fill="${O}"/><circle cx="${ex}" cy="${ey}" r="0.038" fill="${O}"/>`;
        s += `<path d="M-0.05 0.075 q0.025 0.035 0.05 0 q0.025 0.035 0.05 0" fill="none" stroke="${O}" stroke-width="${sm * 0.85}" stroke-linecap="round" stroke-linejoin="round"/>`;
      }
    }
    if (state === 'sleep' && opt.zzz) s += `<text x="0.3" y="-0.3" font-size="0.2" font-weight="700" fill="${C.string}" font-family="Fredoka, Trebuchet MS, sans-serif">z</text>`;
    return s;
  }

  /* A wall: a dark wooden post block with a little roof-tile cap. n = number or null.
     state: '' | 'ok' | 'over'. */
  function wall(n, state = '', opt = {}) {
    const sw = opt.sw || 0.06, g = GEO.gap, h = 0.5 - g;
    let s = `<rect x="${-h}" y="${-h}" width="${2 * h}" height="${2 * h}" rx="${GEO.rx}" fill="${C.wood}" stroke="${O}" stroke-width="${sw}"/>`;
    // vertical post seams
    s += `<path d="M-0.15 ${-h + 0.2} V${h - 0.06} M0.15 ${-h + 0.2} V${h - 0.06}" stroke="${C.woodSeam}" stroke-width="${sw * 0.8}" stroke-linecap="round"/>`;
    // roof-tile cap: a scalloped strip along the top
    const top = -h, rh = 0.17, k = 4, wseg = (2 * h) / k;
    let d = `M${-h} ${top + 0.1} Q${-h} ${top} ${-h + 0.1} ${top} H${h - 0.1} Q${h} ${top} ${h} ${top + 0.1} V${top + rh}`;
    for (let i = k - 1; i >= 0; i--) d += ` Q${f(-h + (i + 0.5) * wseg)} ${f(top + rh + 0.09)} ${f(-h + i * wseg)} ${f(top + rh)}`;
    d += 'Z';
    s += `<path d="${d}" fill="${C.roof}" stroke="${O}" stroke-width="${sw * 0.8}" stroke-linejoin="round"/>`;
    if (n !== null && n !== undefined) {
      const bf = state === 'ok' ? C.badgeOk : state === 'over' ? C.badgeOver : C.badge;
      const tf = state === 'ok' ? C.badgeOkText : state === 'over' ? C.badgeOverText : O;
      s += `<circle cx="0" cy="0.06" r="0.3" fill="${bf}" stroke="${O}" stroke-width="${sw * 0.9}"/>`;
      s += `<text x="0" y="0.07" text-anchor="middle" dominant-baseline="central" font-size="0.42" font-weight="700" fill="${tf}" font-family="Fredoka, Trebuchet MS, sans-serif">${n}</text>`;
    }
    return s;
  }

  /* A white cell. lit = bool, wave = bool (brighter, used by the win ripple). */
  function cell(lit, opt = {}) {
    const g = GEO.gap, h = 0.5 - g;
    const fill = opt.wave ? C.cellWave : opt.oops ? '#ffd3dc' : lit ? C.cellLit : C.cellDark;
    return `<rect x="${-h}" y="${-h}" width="${2 * h}" height="${2 * h}" rx="${GEO.rx}" fill="${fill}"/>`;
  }
  function dot(lit) {
    return `<circle r="0.085" fill="${lit ? C.dotLit : C.dotDark}"/>`;
  }

  /* ---- light logic shared with the game ---- */
  // grid: array of rows; each entry: -1 white, 0..4 numbered wall, 9 plain wall
  const isWall = (v) => v !== -1;
  function litMap(grid, lamps) {
    const R = grid.length, K = grid[0].length;
    const lit = grid.map((r) => r.map(() => 0));
    for (const [r, c] of lamps) {
      lit[r][c]++;
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        let y = r + dr, x = c + dc;
        while (y >= 0 && y < R && x >= 0 && x < K && !isWall(grid[y][x])) { lit[y][x]++; y += dr; x += dc; }
      }
    }
    return lit;
  }
  function conflicts(grid, lamps) {
    const set = new Set(lamps.map(([r, c]) => r + ',' + c)), bad = new Set();
    const R = grid.length, K = grid[0].length;
    for (const [r, c] of lamps) for (const [dr, dc] of [[1, 0], [0, 1]]) {
      let y = r + dr, x = c + dc;
      while (y < R && x < K && !isWall(grid[y][x])) {
        if (set.has(y + ',' + x)) { bad.add(r + ',' + c); bad.add(y + ',' + x); }
        y += dr; x += dc;
      }
    }
    return bad;
  }
  function wallState(grid, lamps, r, c) {
    const n = grid[r][c];
    if (n < 0 || n > 4) return '';
    if (n === 0) return ''; // a 0 is always "satisfied"; keeping it cream avoids a board full of green
    const set = new Set(lamps.map(([a, b]) => a + ',' + b));
    let k = 0;
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (set.has((r + dr) + ',' + (c + dc))) k++;
    return k === n ? 'ok' : k > n ? 'over' : '';
  }

  /* Draw a board. opt: u (px per cell), lamps [[r,c]], dots [[r,c]], marks (show mistakes),
     wave {r,c,d} (ripple front at distance d), joy (all lanterns joyful). */
  function board(grid, opt = {}) {
    const u = opt.u || 44, R = grid.length, K = grid[0].length, pad = opt.pad ?? 0.18;
    const lamps = opt.lamps || [], dots = opt.dots || [];
    const lit = litMap(grid, lamps), bad = opt.marks === false ? new Set() : conflicts(grid, lamps);
    const lampSet = new Set(lamps.map(([r, c]) => r + ',' + c)), dotSet = new Set(dots.map(([r, c]) => r + ',' + c));
    const W = (K + 2 * pad) * u, H = (R + 2 * pad) * u;
    const sw = opt.sw || Math.max(0.06, 1.5 / u);
    let s = `<g transform="translate(${f(pad * u)} ${f(pad * u)}) scale(${u})">`;
    let top = '';
    if (C.panel) s += `<rect x="-0.06" y="-0.06" width="${K + 0.12}" height="${R + 0.12}" rx="0.3" fill="${C.panel}"/>`;
    for (let r = 0; r < R; r++) for (let c = 0; c < K; c++) {
      const v = grid[r][c], at = `transform="translate(${c + 0.5} ${r + 0.5})"`;
      if (isWall(v)) {
        s += `<g ${at}>${wall(v <= 4 ? v : null, opt.marks === false ? '' : wallState(grid, lamps, r, c), { sw })}</g>`;
        continue;
      }
      const key = r + ',' + c, wv = opt.wave && Math.abs(r - opt.wave.r) + Math.abs(c - opt.wave.c);
      const isWave = opt.wave && wv <= opt.wave.d && wv > opt.wave.d - 1.5;
      s += `<g ${at}>${cell(lit[r][c] > 0, { wave: isWave })}`;
      if (dotSet.has(key) && !lampSet.has(key)) s += dot(lit[r][c] > 0);
      s += '</g>';
      if (lampSet.has(key)) {
        const st = bad.has(key) ? 'oops' : (opt.joy || (opt.wave && wv <= opt.wave.d)) ? 'joy' : 'lit';
        top += `<g ${at}>${lantern(st, { sw })}</g>`;
      }
    }
    s += top + (opt.over ? opt.over(u) : '') + '</g>';
    return { svg: s, w: W, h: H, lit };
  }

  /* Flat banded dusk sky: Dusk #4a4370 -> dusty rose. */
  const DUSK_PAGE = ['#37345e', '#3d3963', '#433d69', '#4a4370', '#524674', '#5c4a77', '#684f79', '#76547a', '#855a7b'];
  const DUSK_BOARD = ['#302d55', '#34305a', '#39335e', '#3f3763', '#453a66', '#4c3d69', '#54416b', '#5c456d'];
  function bands(x, y, w, h, cols) {
    const bh = h / cols.length;
    return cols.map((c, i) => `<rect x="${f(x)}" y="${f(y + i * bh)}" width="${f(w)}" height="${f(bh + 0.6)}" fill="${c}"/>`).join('');
  }

  /* String of lights: a sagging cord from (x1,y1) to (x2,y2) with round bulbs. */
  function lightString(x1, y1, x2, y2, opt = {}) {
    const sag = opt.sag ?? 14, gap = opt.gap ?? 16, r = opt.r ?? 3.2, lit = opt.lit !== false;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + sag * 2;
    let s = `<path d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}" fill="none" stroke="${C.string}" stroke-width="${opt.cw || 1.4}" opacity=".85"/>`;
    const len = Math.hypot(x2 - x1, y2 - y1), n = Math.max(2, Math.round(len / gap));
    for (let i = 1; i < n; i++) {
      const t = i / n, px = (1 - t) ** 2 * x1 + 2 * t * (1 - t) * mx + t * t * x2, py = (1 - t) ** 2 * y1 + 2 * t * (1 - t) * my + t * t * y2;
      const col = C.bulbs[(i + (opt.shift || 0)) % C.bulbs.length];
      if (lit) s += `<circle cx="${f(px)}" cy="${f(py + r)}" r="${f(r * 2)}" fill="${col}" opacity=".28"/>`;
      s += `<circle class="bk" cx="${f(px)}" cy="${f(py + r)}" r="${r}" fill="${col}" stroke="${O}" stroke-width="${f(r * 0.32)}"/>`;
      // festival bunting: a tiny paper lantern hangs every few bulbs
      if (opt.lanterns && i % opt.lanterns === 2) s += `<g transform="translate(${f(px)} ${f(py + r * 3.6)}) scale(${f(r * 5.4)})">${lantern('lit', { sw: 0.09, glow: false, face: false })}</g>`;
    }
    return s;
  }

  /* A sky lantern (the win): a little paper lantern floating up, flame glowing. */
  function skyLantern(x, y, s = 1, face = true) {
    return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">
      <circle r="18" fill="${C.glow}" opacity=".3"/>
      <path d="M-9 -12 Q0 -16 9 -12 L12 9 Q0 13 -12 9 Z" fill="#ffc65c" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M-4 -13 L-5 10 M4 -13 L5 10" stroke="#e89a3a" stroke-width="1.3" stroke-linecap="round"/>
      <ellipse cx="0" cy="13" rx="4" ry="3" fill="#ff8f5a" stroke="${O}" stroke-width="1.4"/>
      ${face ? `<path d="M-5.5 -1 q1.5 -2 3 0 M2.5 -1 q1.5 -2 3 0" fill="none" stroke="${O}" stroke-width="1.4" stroke-linecap="round"/>
      <ellipse cx="-6.5" cy="3" rx="2" ry="1.3" fill="${C.cheek}"/><ellipse cx="6.5" cy="3" rx="2" ry="1.3" fill="${C.cheek}"/>
      <path d="M-1.6 2.2 q1.6 1.8 3.2 0" fill="none" stroke="${O}" stroke-width="1.2" stroke-linecap="round"/>` : ''}
    </g>`;
  }

  /* A lantern's warm glow on a dark board: flat coral-to-gold rings (cell units). */
  function lanternGlow(k = 1) {
    return `<circle r="${f(0.78 * k)}" fill="#ff8f6b" opacity=".13"/><circle r="${f(0.62 * k)}" fill="#ffa070" opacity=".16"/><circle r="${f(0.48 * k)}" fill="#ffc68a" opacity=".22"/>`;
  }
  /* The win's sky lantern: the board's own coral lantern, beaming, with its glow and a little flame (cell units). */
  function flyingLantern(sw = 0.06) {
    return lanternGlow(1.05) + `<ellipse cx="0" cy="0.5" rx="0.07" ry="0.1" fill="#ffd36e" stroke="${O}" stroke-width="${f(sw * 0.6)}"/>` + lantern('joy', { sw, glow: false });
  }

  /* A flat firework: rays and dots in one colour. */
  function firework(x, y, r, col, rays = 10) {
    let s = `<g transform="translate(${f(x)} ${f(y)})">`;
    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a);
      s += `<path d="M${f(c * r * 0.35)} ${f(sn * r * 0.35)} L${f(c * r * 0.78)} ${f(sn * r * 0.78)}" stroke="${col}" stroke-width="${f(r * 0.09)}" stroke-linecap="round"/>`;
      s += `<circle cx="${f(c * r)}" cy="${f(sn * r)}" r="${f(r * 0.07)}" fill="${col}"/>`;
    }
    return s + `<circle r="${f(r * 0.12)}" fill="#fff6d8"/></g>`;
  }

  function sparkle(x, y, r, col = '#fff6d8') {
    return `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z" fill="${col}"/>`;
  }

  window.Art = { C, GEO, lantern, wall, cell, dot, board, bands, lightString, skyLantern, lanternGlow, flyingLantern, firework, sparkle, litMap, conflicts, wallState, DUSK_PAGE, DUSK_BOARD };
})();
