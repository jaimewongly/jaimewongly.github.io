/* Lantern Manor: the spooky look for Lantern Festival (Jaime, 2026-12-31: "cute by day, spooky by night").
   A candlelit teal parlour. Walls are old furniture (a wardrobe, a chest of drawers, a trunk) with paper number tags,
   lamps are brass chambersticks, lit squares are a warm rug with a little diamond, and shy ghosts lurk faintly in
   the dark squares (squeezing their eyes shut next to the light). The room below the board has a grandfather
   clock, the moon window the ghosts leave by at the win, a cold fireplace with a ghost asleep in it, and a bookcase.
   Flat colour only, no gradients. The night outline #3a2a2a is used on the furniture and the room.
   This file only adds drawings: art.js's wall() and lantern() hand over to it while Art.theme is 'manor'.
   Board pieces are drawn in cell units (a cell is 1 x 1, centre 0,0), like art.js. */
(function () {
  const D = '#3a2a2a';
  const f = (n) => +(+n).toFixed(3);
  const C = {
    wall: '#1f3640', wallD: '#1a2e36', trim: '#2f5160', sky: '#2c4a63', skyD: '#3a5a75',
    panel: '#162a31', dark: '#22404b', darkL: '#294b57', lit: '#f4d79c', litB: '#e9b46a', halo: '#fdeec4',
    ghost: '#2c4d5a', ghostEye: '#1a323b', ghostShy: '#4a7686',
    wood: '#7a4a32', woodL: '#965e40', woodD: '#5c3626', oak: '#a0663f', oakL: '#bd8152', oakD: '#7e4c2c', drawers: '#6c3f2b',
    brass: '#c9a050', brassL: '#e0bd72', brassD: '#a8823a',
    wax: '#f2e6cc', waxS: '#ddcfb0', flame: '#f0a04a', flameIn: '#ffe9a8',
    tag: '#efe2c6', ok: '#c4ecaa', okText: '#2f6a2a', over: '#ffb3b3', overText: '#9a2d33',
    pale: '#e6eee9', paleS: '#c9d8d4', cheek: '#f4b4bc',
    stone: '#7c8a8e', stoneL: '#97a4a8', stoneD: '#65737a', soot: '#1a1414', rug: '#2c5a6a', gold: '#f0a85a', plum: '#7a3e4a', plumL: '#8e4c58',
  };

  /* ---------------- the board pieces ---------------- */

  /* A brass chamberstick (a candle on a dish with a ring handle). state: sleep | lit | oops | joy */
  function candle(state = 'lit', opt = {}) {
    const k = 1 / 44, sw = (opt.sw || 0.06) / k * 0.9, s2 = sw * 0.7;
    const wax = state === 'oops' ? '#ffa8bd' : C.wax, waxS = state === 'oops' ? '#e9849c' : C.waxS;
    let s = '';
    if (state !== 'sleep' && opt.glow !== false) s += `<circle cy="-0.03" r="0.43" fill="${state === 'oops' ? '#ffd3dc' : C.halo}"/>`;
    s += `<g transform="translate(0 0.37) scale(${f(k)})">`;
    // the ring handle on the right, then the dish
    s += `<path d="M10 -3.5 C17 -4.5 19.5 -9 16.5 -12.2 C14 -14.6 10.4 -12.6 11.6 -9.6" fill="none" stroke="${D}" stroke-width="${f(sw * 2.2)}" stroke-linecap="round"/>`;
    s += `<path d="M10 -3.5 C17 -4.5 19.5 -9 16.5 -12.2 C14 -14.6 10.4 -12.6 11.6 -9.6" fill="none" stroke="${C.brass}" stroke-width="${f(sw * 1.05)}" stroke-linecap="round"/>`;
    s += `<path d="M-15 -4 Q-15 0 0 0 Q15 0 15 -4 Q15 -5.6 12 -5.6 H-12 Q-15 -5.6 -15 -4 Z" fill="${C.brass}" stroke="${D}" stroke-width="${f(sw)}" stroke-linejoin="round"/>`;
    s += `<path d="M-11 -3.4 Q0 -1.6 11 -3.4" fill="none" stroke="${C.brassD}" stroke-width="${f(s2)}" stroke-linecap="round"/>`;
    // the cup the candle stands in
    s += `<path d="M-5.6 -5.6 L-4.6 -10 H4.6 L5.6 -5.6 Z" fill="${C.brassL}" stroke="${D}" stroke-width="${f(sw * 0.9)}" stroke-linejoin="round"/>`;
    // the wax, a drip down its side, its shaded right side
    s += `<path d="M-4.4 -10 V-26 Q0 -27.6 4.4 -26 V-10 Z" fill="${wax}" stroke="${D}" stroke-width="${f(sw)}" stroke-linejoin="round"/>`;
    s += `<path d="M1.6 -25.6 V-11 H3.6 V-25.8 Z" fill="${waxS}"/>`;
    s += `<path d="M-4.4 -24.8 Q-2.4 -25.4 -2.4 -23 V-19.4 Q-2.4 -18 -3.4 -18 Q-4.4 -18 -4.4 -19.4" fill="${wax}" stroke="${D}" stroke-width="${f(s2)}" stroke-linejoin="round"/>`;
    s += `<path d="M0 -26.8 V-29" stroke="${D}" stroke-width="${f(s2 * 1.1)}" stroke-linecap="round"/>`;
    if (state !== 'sleep') {
      const tall = state === 'joy' ? 1.25 : 1, top = -29 - 11 * tall;
      s += `<path class="cflame" d="M0 ${f(top)} C-4.6 ${f(-33 - 3.5 * tall)} -4.4 -29.4 0 -28.6 C4.4 -29.4 4.6 ${f(-33 - 3.5 * tall)} 0 ${f(top)} Z" fill="${C.flame}" stroke="${D}" stroke-width="${f(s2)}" stroke-linejoin="round"/>`;
      s += `<path d="M0 ${f(top + 4.6)} C-2 ${f(-32 - 1.6 * tall)} -1.8 -30.4 0 -30 C1.8 -30.4 2 ${f(-32 - 1.6 * tall)} 0 ${f(top + 4.6)} Z" fill="${C.flameIn}"/>`;
    }
    return s + '</g>';
  }

  /* Old furniture for a wall: three kinds only, so the board reads at a glance. n = number or null. */
  function furniture(n, state = '', opt = {}) {
    const k = 1 / 44, sw = (opt.sw || 0.06) / k, s2 = sw * 0.7, kind = opt.kind || 0;
    let s = `<g transform="scale(${f(k)})">`;
    const L = `stroke="${D}" stroke-width="${f(sw)}" stroke-linejoin="round"`;
    if (kind === 0) {
      // a wardrobe: two tall doors under a little crown, brass knobs
      s += `<path d="M-18 20 V-13 Q-18 -16 -15 -16 H15 Q18 -16 18 -13 V20 Z" fill="${C.wood}" ${L}/>`;
      s += `<path d="M-20 -14.5 V-17 Q-20 -20 -17 -20 H17 Q20 -20 20 -17 V-14.5 Z" fill="${C.woodD}" ${L}/>`;
      s += `<path d="M-14.6 -12.4 H-10.4 V14 H-14.6 Z" fill="${C.woodL}"/>`;
      s += `<path d="M0 -13 V16.4 M-15 16.6 H15" fill="none" stroke="${C.woodD}" stroke-width="${f(s2 * 1.2)}" stroke-linecap="round"/>`;
      s += `<circle cx="-3.2" cy="1.5" r="1.7" fill="${C.brass}" stroke="${D}" stroke-width="${f(s2 * 0.8)}"/><circle cx="3.2" cy="1.5" r="1.7" fill="${C.brass}" stroke="${D}" stroke-width="${f(s2 * 0.8)}"/>`;
    } else if (kind === 1) {
      // a chest of drawers: a lighter top, three drawers with brass pulls, little feet
      s += `<path d="M-17 20 V17 M17 20 V17" stroke="${D}" stroke-width="${f(sw * 1.8)}" stroke-linecap="round"/>`;
      s += `<path d="M-17 17.4 V-14 H17 V17.4 Z" fill="${C.drawers}" ${L}/>`;
      s += `<path d="M-20 -13.4 V-17.6 Q-20 -19.6 -18 -19.6 H18 Q20 -19.6 20 -17.6 V-13.4 Z" fill="${C.woodL}" ${L}/>`;
      s += `<path d="M-14 -11 H14 V-2.6 H-14 Z M-14 0.2 H14 V7.6 H-14 Z M-14 10.4 H14 V15 H-14 Z" fill="${C.wood}"/>`;
      s += `<path d="M-14 -11 H-11 V15 H-14 Z" fill="${C.woodL}" opacity=".55"/>`;
      for (const y of [-6.8, 3.9, 12.7]) s += `<path d="M-3.2 ${y} H3.2" stroke="${C.brass}" stroke-width="${f(sw * 1.1)}" stroke-linecap="round"/>`;
    } else {
      // a travelling trunk: a domed lid, two brass bands and a lock plate
      s += `<path d="M-19 19 V-3 Q-19 -17 0 -17 Q19 -17 19 -3 V19 Z" fill="${C.oak}" ${L}/>`;
      s += `<path d="M-15.6 -6 Q-15 -13 -6 -14.4 L-6 -11.6 Q-11.6 -10.6 -12.2 -6 Z" fill="${C.oakL}"/>`;
      s += `<path d="M-19 -1.4 H19" stroke="${C.oakD}" stroke-width="${f(s2 * 1.3)}"/>`;
      s += `<path d="M-10.5 -15.4 V18.6 M10.5 -15.4 V18.6" stroke="${D}" stroke-width="${f(sw * 2.6)}"/><path d="M-10.5 -15.2 V18.4 M10.5 -15.2 V18.4" stroke="${C.brass}" stroke-width="${f(sw * 1.3)}"/>`;
      s += `<path d="M-3.4 -3.6 H3.4 V3.4 Q0 5.6 -3.4 3.4 Z" fill="${C.brassL}" stroke="${D}" stroke-width="${f(s2)}" stroke-linejoin="round"/>`;
    }
    if (n !== null && n !== undefined) {
      const bf = state === 'ok' ? C.ok : state === 'over' ? C.over : C.tag;
      const tf = state === 'ok' ? C.okText : state === 'over' ? C.overText : D;
      s += `<rect x="-12.6" y="-11.4" width="25.2" height="24.4" rx="6" fill="${bf}" stroke="${D}" stroke-width="${f(sw * 0.95)}"/>`;
      s += `<text x="0" y="1.4" text-anchor="middle" dominant-baseline="central" font-size="19" font-weight="700" fill="${tf}" font-family="Fredoka, Trebuchet MS, sans-serif">${n}</text>`;
    }
    return s + '</g>';
  }
  // which piece stands on a wall square: a fixed scatter, so neighbours are usually different
  const kindAt = (r, c) => ((r * 7 + c * 11 + r * c * 5) >>> 0) % 3;

  /* the ghost outline: round head, wavy hem; origin at the hem's middle, about 30 tall */
  const GHOST = 'M-11 7 C-11.6 0 -12 -6 -10 -12 C-8 -19 -4 -21.4 0 -21.4 C4 -21.4 8 -19 10 -12 C12 -6 11.6 0 11 7 Q9.6 4.4 7.6 6.4 Q5.6 9.4 3.8 7 Q1.9 4.6 0 7 Q-1.9 9.4 -3.8 7 Q-5.6 4.6 -7.6 6.6 Q-9.6 9.2 -11 7 Z';
  /* a faint ghost for a dark square: open eyes and a little "o", or (next to the light) eyes squeezed shut */
  function boardGhost(lean) {
    const k = 0.021;
    let s = `<g class="ghost"><g transform="translate(0 0.27) scale(${k})">`;
    s += `<path class="gb" d="${GHOST}" transform="translate(${lean * 0.6} 0) skewX(${-lean * 2})"/>`;
    s += `<g class="g-open"><ellipse cx="-3.6" cy="-11" rx="1.8" ry="2.5"/><ellipse cx="3.6" cy="-11" rx="1.8" ry="2.5"/><ellipse cx="0" cy="-5.4" rx="1.4" ry="1.8"/></g>`;
    s += `<g class="g-shy"><path d="M-6.4 -10.4 Q-4 -13.6 -1.6 -10.4 M1.6 -10.4 Q4 -13.6 6.4 -10.4" fill="none" stroke-width="1.7" stroke-linecap="round"/></g>`;
    return s + '</g></g>';
  }
  const haunted = (r, c) => (r * 7 + c * 13 + ((r + c) % 2) * 2) % 5 < 2;

  /* extras on each white square (only drawn in the manor): the rug diamond, and maybe a ghost */
  function tileExtra(r, c) {
    let s = `<path class="motif" d="M0 -0.13 L0.13 0 L0 0.13 L-0.13 0 Z"/>`;
    if (haunted(r, c)) s += boardGhost(c % 2 ? 1 : -1);
    return s;
  }
  /* the board's frame: a carved dark-wood rim round the parlour floor */
  function panel(n, pad) {
    return `<rect x="${f(-pad + 0.04)}" y="${f(-pad + 0.1)}" width="${f(n + 2 * pad - 0.08)}" height="${f(n + 2 * pad - 0.08)}" rx="0.42" fill="#2a1c16"/>` +
      `<rect class="mpanel" x="${f(-pad + 0.04)}" y="${f(-pad + 0.04)}" width="${f(n + 2 * pad - 0.08)}" height="${f(n + 2 * pad - 0.08)}" rx="0.42" fill="${C.woodD}" stroke="${D}" stroke-width="0.05"/>` +
      `<rect x="${f(-pad + 0.15)}" y="${f(-pad + 0.15)}" width="${f(n + 2 * pad - 0.3)}" height="${f(n + 2 * pad - 0.3)}" rx="0.3" fill="${C.panel}"/>`;
  }

  /* ---------------- the room ---------------- */

  const bat = (x, y, k, flap = 0, col = '#3f6472') => `<path transform="translate(${f(x)} ${f(y)}) scale(${k})" fill="${col}" d="M0 -2C1.6 -2 2.2 -0.6 2.4 0C4 ${-3 - flap} 8 ${-5 - flap} 12 ${-3 - flap}C10.6 -1 11 1 11.6 2.6C10 1.4 8.4 1.6 7.4 3C6.4 1.8 5 1.8 4 3C3.2 2 2 2.2 0 4.4C-2 2.2 -3.2 2 -4 3C-5 1.8 -6.4 1.8 -7.4 3C-8.4 1.6 -10 1.4 -11.6 2.6C-11 1 -10.6 -1 -12 ${-3 - flap}C-8 ${-5 - flap} -4 ${-3 - flap} -2.4 0C-2.2 -0.6 -1.6 -2 0 -2Z"/>`;

  /* the cornice along the top of the page (in place of the festival's string of lights) */
  function cornice(w) {
    return `<rect width="${w}" height="16" fill="${C.wallD}"/><path d="M0 17.5 H${w}" stroke="${C.trim}" stroke-width="3"/><path d="M0 23 H${w}" stroke="${C.trim}" stroke-width="1.2"/>` +
      bat(26, 34, 0.85, 1) + bat(w - 30, 31, 0.75, 2);
  }

  /* a standing ghost for the room and the win (pale, chibi: dot eyes, pink cheeks); asleep = eyes shut */
  function paleGhost(opt = {}) {
    let s = `<g class="pg-arm pg-armL"><ellipse cx="-11.4" cy="-4" rx="3.4" ry="2.6" fill="${C.pale}" stroke="${D}" stroke-width="1.5"/></g>`;
    s += `<g class="pg-arm pg-armR"><ellipse cx="11.4" cy="-4" rx="3.4" ry="2.6" fill="${C.pale}" stroke="${D}" stroke-width="1.5"/></g>`;
    s += `<path d="${GHOST}" fill="${C.pale}" stroke="${D}" stroke-width="1.6" stroke-linejoin="round"/>`;
    s += `<path d="M6.4 -17 C9.6 -13 10.4 -4 10 4.6 Q9 4 7.6 5.2 C8.2 -2 7.6 -11 6.4 -17 Z" fill="${C.paleS}"/>`;
    if (opt.asleep) s += `<path d="M-6 -10.6 Q-3.8 -8.4 -1.6 -10.6 M1.6 -10.6 Q3.8 -8.4 6 -10.6" fill="none" stroke="${D}" stroke-width="1.3" stroke-linecap="round"/>`;
    else s += `<ellipse cx="-3.6" cy="-11" rx="1.5" ry="2" fill="${D}"/><ellipse cx="3.6" cy="-11" rx="1.5" ry="2" fill="${D}"/>`;
    s += `<ellipse cx="-6.6" cy="-6.6" rx="2.2" ry="1.3" fill="${C.cheek}"/><ellipse cx="6.6" cy="-6.6" rx="2.2" ry="1.3" fill="${C.cheek}"/>`;
    s += opt.asleep ? `<ellipse cx="0" cy="-5.4" rx="1.2" ry="0.9" fill="${D}"/>` : `<path d="M-1.6 -6 Q0 -4.2 1.6 -6" fill="none" stroke="${D}" stroke-width="1.2" stroke-linecap="round"/>`;
    return s;
  }

  // a room candlestick (mantel): unlit until the win lights it
  function mantelCandle(x, y, k) {
    const L = `stroke="${D}" stroke-width="1.4" stroke-linejoin="round"`;
    return `<g transform="translate(${x} ${y}) scale(${k})">` +
      `<path d="M-7 0 H7 L4 -4 H-4 Z" fill="${C.brass}" ${L}/><path d="M-2.4 -4 H2.4 V-14 H-2.4 Z" fill="${C.brass}" ${L}/>` +
      `<path d="M-6 -14 H6 L4 -17 H-4 Z" fill="${C.brassL}" ${L}/><path d="M-3.2 -17 V-31 Q0 -32.4 3.2 -31 V-17 Z" fill="${C.wax}" ${L}/>` +
      `<path d="M0.8 -30 V-18 H2.6 V-30 Z" fill="${C.waxS}"/><path d="M0 -31.6 V-33.4" stroke="${D}" stroke-width="1.1"/>` +
      `<g class="mflame"><path d="M0 -42 C-4 -38 -4 -34 0 -33.4 C4 -34 4 -38 0 -42 Z" fill="${C.flame}" ${L}/><path d="M0 -39 C-1.6 -37 -1.4 -35 0 -34.4 C1.4 -35 1.6 -37 0 -39 Z" fill="${C.flameIn}"/></g></g>`;
  }

  /* The room under the board: drawn in a 390 x 150 box, scaled to fit and centred; wall and floor run the full width.
     Returns the svg markup; the moon window's glass is #mwin and its sill #msill (the win's ghosts leave that way).
     Polish pass 2 (Jaime, 2026-12-31: "a little more polish on that stuff at the bottom"): flat wallpaper with little
     diamond sprigs over a panelled dado, a gilt ghost portrait over the mantel, the walnut moon-dial grandfather clock from
     Spot of Tea, a carved marble fireplace with a grate of embers, the Book Nook's banded book spines, and a bordered rug
     with the board's candlelit diamond. */
  const RL = (w = 2) => `stroke="${D}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const R2 = {
    paper: '#1a2e36', sprig: '#22404b', sprigD: '#1f3943', dado: '#1d3540', dadoP: '#22404b', dadoL: '#2a4d59', skirt: '#162a31',
    glass: '#16262d', glint: '#24414c', back: '#3a2218', marble: '#8a989c', marbleL: '#a3b0b3', marbleD: '#6c7a80', vein: '#b4c0c2',
    soot: '#1a1414', fireback: '#241b19', coal: '#4a302a', ember: '#c8603e', emberL: '#e8884a', iron: '#3c3c3e', ironL: '#55575a',
    label: '#d8cdb4', fringe: '#d8c9a8', field: '#2c5a6a', fieldM: '#346a7c', board: '#3a2e2a', boardJ: '#2f2523',
  };
  // a book standing on a shelf (the Book Nook's upBook2, recoloured for the night): a spine with a rounded head cap, raised
  // bands, a title label with lettering marks or a gilt diamond, and a shaded edge
  function spine(x, base, w, h, c, c2, band, v) {
    const t = base - h;
    let s = `<path d="M${f(x)} ${base} V${f(t + 1.6)} Q${f(x + w / 2)} ${f(t - 1)} ${f(x + w)} ${f(t + 1.6)} V${base} Z" fill="${c}" ${RL(1.1)}/>`;
    s += `<path d="M${f(x + w - 1.8)} ${f(t + 1.4)} H${f(x + w - 0.6)} V${base - 0.6} H${f(x + w - 1.8)} Z" fill="${c2}"/>`;
    s += `<path d="M${f(x + 0.6)} ${f(t + 3.6)} H${f(x + w - 0.6)} M${f(x + 0.6)} ${f(t + 5.4)} H${f(x + w - 0.6)} M${f(x + 0.6)} ${base - 3} H${f(x + w - 0.6)}" stroke="${band}" stroke-width="0.8"/>`;
    if (v === 1) s += `<path d="M${f(x + w / 2)} ${f(t + h * 0.42)} l${f(w * 0.28)} ${f(h * 0.08)} l${f(-w * 0.28)} ${f(h * 0.08)} l${f(-w * 0.28)} ${f(-h * 0.08)} Z" fill="${band}"/>`;
    else if (v === 0) s += `<path d="M${f(x + 1.3)} ${f(t + h * 0.36)} H${f(x + w - 1.9)} V${f(t + h * 0.36 + Math.min(6.5, h * 0.3))} H${f(x + 1.3)} Z" fill="${R2.label}"/>` +
      `<path d="M${f(x + 2.2)} ${f(t + h * 0.36 + 1.8)} H${f(x + w - 2.8)} M${f(x + 2.2)} ${f(t + h * 0.36 + 3.6)} H${f(x + w - 3.4)}" stroke="${D}" stroke-width="0.6"/>`;
    return s;
  }
  // a book lying flat, its spine to the front
  const flat = (x, y, w, h, c, band) => `<path d="M${x} ${y} H${x + w} Q${x + w + 1.2} ${y + h / 2} ${x + w} ${y + h} H${x} Z" fill="${c}" ${RL(1.1)}/>` +
    `<path d="M${x + 2.4} ${y + 0.6} V${y + h - 0.6} M${x + w - 2.4} ${y + 0.6} V${y + h - 0.6}" stroke="${band}" stroke-width="0.8"/>`;
  const BK = [['#9e4a3c', '#7e3a30'], ['#3e5272', '#33445e'], ['#b88f35', '#94722a'], ['#6a7a46', '#56643a'], ['#74486a', '#5e3a56'], ['#b8643e', '#9a5232'], ['#4f6e6b', '#405a58']];

  function wallAndFloor(x0, x1, yTop = -12) {
    let o = '';
    // flat wallpaper: little diamond sprigs (the board's diamond with four dots) in offset rows, low contrast
    // (yTop: how far up the wall goes; on phones the wall runs up to the controls above the room)
    const r0 = Math.floor((yTop + 12) / 15);
    for (let r = r0, y = -12 + r0 * 15; y < 74; r++, y += 15) for (let x = x0 - (((r % 2) + 2) % 2) * 9; x < x1; x += 18)
      o += `<path d="M${x} ${y - 2.6} L${x + 2.6} ${y} L${x} ${y + 2.6} L${x - 2.6} ${y} Z" fill="${R2.sprig}"/><circle cx="${x}" cy="${y - 5.2}" r="0.9" fill="${R2.sprigD}"/><circle cx="${x}" cy="${y + 5.2}" r="0.9" fill="${R2.sprigD}"/><circle cx="${x - 5.2}" cy="${y}" r="0.9" fill="${R2.sprigD}"/><circle cx="${x + 5.2}" cy="${y}" r="0.9" fill="${R2.sprigD}"/>`;
    // the panelled dado: a chair rail, raised panels, a skirting board
    o += `<path d="M${x0} 76 H${x1} V112 H${x0} Z" fill="${R2.dado}"/>`;
    for (let x = x0 + 4; x < x1; x += 28) o += `<path d="M${x} 82 H${x + 22} V104 H${x} Z" fill="${R2.dadoP}" stroke="${R2.skirt}" stroke-width="1.2"/><path d="M${x + 1.2} 83.4 H${x + 20.8}" stroke="${R2.dadoL}" stroke-width="1"/>`;
    o += `<path d="M${x0} 74 H${x1} V78 H${x0} Z" fill="${C.trim}" ${RL(1.4)}/><path d="M${x0} 76 H${x1}" stroke="${R2.dadoL}" stroke-width="0.8"/>`;
    o += `<path d="M${x0} 106.5 H${x1} V112 H${x0} Z" fill="${R2.skirt}"/><path d="M${x0} 106.5 H${x1}" stroke="${C.trim}" stroke-width="1"/>`;
    return o;
  }

  // the gilt portrait over the mantel: great-grandghost in a bow tie, a head-and-shoulders bust painted on a plum
  // backdrop, kept inside a cream mat and a moulded gilt frame (clipped, so nothing pokes out), hung on a nail
  function portrait(cx, cy) {
    let o = `<path d="M${cx - 9} ${cy - 14} L${cx} ${cy - 19} L${cx + 9} ${cy - 14}" fill="none" stroke="${C.brassD}" stroke-width="0.9"/><circle cx="${cx}" cy="${cy - 19}" r="1.2" fill="${C.brass}" ${RL(0.8)}/>`;
    // the frame: a gilt moulding with a light inner bevel and corner rosettes
    o += `<path d="M${cx - 16} ${cy - 15} H${cx + 16} V${cy + 15} H${cx - 16} Z" fill="${C.brass}" ${RL(1.6)}/>`;
    o += `<path d="M${cx - 13.4} ${cy - 12.4} H${cx + 13.4} V${cy + 12.4} H${cx - 13.4} Z" fill="${C.brassD}" ${RL(0.9)}/>`;
    o += `<path d="M${cx - 14.6} ${cy - 13.6} H${cx + 14.6}" stroke="${C.brassL}" stroke-width="0.9" stroke-linecap="round"/>`;
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) o += `<circle cx="${cx + a * 14.5}" cy="${cy + b * 13.5}" r="1.4" fill="${C.brassL}" ${RL(0.7)}/>`;
    // the mat, then the painting: a plum backdrop with a soft lighter oval behind the sitter
    o += `<path d="M${cx - 12.4} ${cy - 11.4} H${cx + 12.4} V${cy + 11.4} H${cx - 12.4} Z" fill="${C.wax}"/>`;
    o += `<clipPath id="mportrait"><path d="M${cx - 9.8} ${cy - 8.8} H${cx + 9.8} V${cy + 8.8} H${cx - 9.8} Z"/></clipPath>`;
    o += `<g clip-path="url(#mportrait)"><path d="M${cx - 9.8} ${cy - 8.8} H${cx + 9.8} V${cy + 8.8} H${cx - 9.8} Z" fill="${C.plum}"/>`;
    o += `<ellipse cx="${cx}" cy="${cy - 1.6}" rx="7.6" ry="8.4" fill="${C.plumL}"/>`;
    o += `<g transform="translate(${cx} ${cy + 8.4}) scale(0.6)">${paleGhost({})}<path d="M-4.6 -1.6 L0 0.4 L4.6 -1.6 V3 L0 1 L-4.6 3 Z" fill="${C.brass}" ${RL(1.2)}/></g></g>`;
    o += `<path d="M${cx - 9.8} ${cy - 8.8} H${cx + 9.8} V${cy + 8.8} H${cx - 9.8} Z" fill="none" stroke="${C.waxS}" stroke-width="0.9"/>`;
    return o;
  }

  // the walnut moon-dial grandfather clock (Spot of Tea's showpiece, made chunkier and night-coloured): bracket feet, a
  // plinth with a fan inlay, the trunk's arched glass door with two weights on chains and the swinging pendulum, the hood
  // with a brass dial plate, a numbered chapter ring and a painted moon arch, carved dome and three finials
  function gClock() {
    const L = RL;
    let o = '';
    o += `<path d="M16 112 V108 H23 Q23 110.4 25 112 Z M56 112 V108 H49 Q49 110.4 47 112 Z" fill="${C.woodD}" ${L(1.5)}/>`;
    o += `<rect x="14.5" y="104.5" width="43" height="4" rx="1.4" fill="${C.woodD}" ${L(1.6)}/>`;
    o += `<rect x="17" y="91" width="38" height="14" rx="1.2" fill="${C.wood}" ${L(2)}/><rect x="20.4" y="93.8" width="31.2" height="8.6" rx="1" fill="none" stroke="${C.woodD}" stroke-width="1"/>`;
    o += `<path d="M30.4 102.4 A5.6 5.6 0 0 1 41.6 102.4 Z" fill="${C.oak}" ${L(1)}/><path d="M36 102.4 V97.4 M36 102.4 L32.6 98.8 M36 102.4 L39.4 98.8" stroke="${D}" stroke-width="0.7"/>`;
    o += `<rect x="18.5" y="88" width="35" height="4" rx="1.4" fill="${C.woodD}" ${L(1.6)}/>`;
    // the trunk and its grain
    o += `<rect x="21" y="36" width="30" height="53" fill="${C.wood}" ${L(2)}/>`;
    o += `<path d="M23.6 40 C24.8 52 22.4 62 23.8 74 C24.6 80 23.4 84 23.8 87 M48.4 39 C47.4 50 49.4 60 48.2 72 C47.6 79 48.8 83 48.4 87" fill="none" stroke="${C.woodL}" stroke-width="1" stroke-linecap="round"/>`;
    o += `<path d="M25.2 44 C26 54 24.6 60 25.4 70 M46.8 52 C46 60 47.2 68 46.6 80" fill="none" stroke="${C.woodD}" stroke-width="0.8" stroke-linecap="round"/>`;
    // the glass door: dark glass, two weights on chains, the pendulum (it swings from 36,43: the css pivot)
    o += `<path d="M27 85 V47 Q27 40 36 40 Q45 40 45 47 V85 Z" fill="${C.woodD}" ${L(1.4)}/><path d="M28.6 83.6 V47.4 Q28.6 41.6 36 41.6 Q43.4 41.6 43.4 47.4 V83.6 Z" fill="${R2.glass}"/>`;
    o += `<path d="M31 43 V55 M41 43 V61" stroke="${C.brassD}" stroke-width="0.8" stroke-dasharray="1.2 0.8"/><rect x="29.4" y="55" width="3.2" height="8" rx="1" fill="${C.brass}" ${L(0.9)}/><rect x="39.4" y="61" width="3.2" height="8" rx="1" fill="${C.brass}" ${L(0.9)}/>`;
    o += `<g class="mpend"><path d="M36 43 V74" stroke="${D}" stroke-width="2.6" stroke-linecap="round"/><path d="M36 43 V74" stroke="${C.brass}" stroke-width="1.2" stroke-linecap="round"/><circle cx="36" cy="77" r="4.8" fill="${C.brass}" ${L(1.2)}/><circle cx="36" cy="77" r="2.4" fill="none" stroke="${C.brassL}" stroke-width="0.9"/></g>`;
    o += `<path d="M30 46 Q30.6 43.6 33 43" fill="none" stroke="${R2.glint}" stroke-width="1.2" stroke-linecap="round"/><circle cx="47.6" cy="63" r="0.9" fill="${C.brass}"/>`;
    // the hood: a cove under it, the case, slim brass-capped columns
    o += `<path d="M21 36.5 H17.5 Q17.5 33.5 20 32.5 H52 Q54.5 33.5 54.5 36.5 H51 Z" fill="${C.woodD}" ${L(1.4)}/>`;
    o += `<rect x="16" y="30" width="40" height="4" rx="1.4" fill="${C.oakD}" ${L(1.6)}/>`;
    o += `<rect x="18" y="5" width="36" height="25.5" fill="${C.wood}" ${L(2)}/>`;
    o += `<rect x="18.6" y="7" width="3" height="22" fill="${C.oak}" ${L(0.9)}/><rect x="50.4" y="7" width="3" height="22" fill="${C.oak}" ${L(0.9)}/>`;
    o += `<rect x="18.2" y="5.6" width="3.8" height="2" fill="${C.brass}"/><rect x="50" y="5.6" width="3.8" height="2" fill="${C.brass}"/><rect x="18.2" y="27.6" width="3.8" height="2" fill="${C.brass}"/><rect x="50" y="27.6" width="3.8" height="2" fill="${C.brass}"/>`;
    // the carved dome with a painted moon arch, the finials
    o += `<path d="M16.4 6 Q16.6 -5.6 36 -6.6 Q55.4 -5.6 55.6 6 Z" fill="${C.wood}" ${L(2)}/>`;
    o += `<path d="M19.6 4 Q20.4 -3.4 36 -4.2" fill="none" stroke="${C.woodL}" stroke-width="1.1" stroke-linecap="round"/><path d="M52.4 4 Q51.6 -3.4 36 -4.2" fill="none" stroke="${C.woodD}" stroke-width="1.1" stroke-linecap="round"/>`;
    o += `<path d="M24.6 6.4 Q25 -1.4 36 -2 Q47 -1.4 47.4 6.4 Z" fill="${C.sky}" ${L(1.1)}/>`;
    o += `<circle cx="38.4" cy="2" r="2.5" fill="${C.brassL}"/><circle cx="39.8" cy="1" r="2.1" fill="${C.sky}"/><circle cx="30" cy="2.6" r="0.7" fill="${C.wax}"/><circle cx="33" cy="0" r="0.55" fill="${C.wax}"/><circle cx="43.6" cy="4" r="0.55" fill="${C.wax}"/>`;
    for (const [x, y, r] of [[19, -1.6, 2], [53, -1.6, 2], [36, -9.6, 2.4]]) o += `<path d="M${x} ${y + r} V${y + r + 2.6}" stroke="${D}" stroke-width="2.2"/><circle cx="${x}" cy="${y}" r="${r}" fill="${C.brass}" ${L(1.1)}/><circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.3}" fill="${C.brassL}"/>`;
    // the brass dial plate with little corner spandrels, the chapter ring, numerals and ticks, spade hands
    o += `<rect x="23.4" y="8.4" width="25.2" height="21.6" rx="1.2" fill="${C.brass}" ${L(1.2)}/>`;
    for (const [a, b] of [[25.4, 10.4], [46.6, 10.4], [25.4, 28], [46.6, 28]]) o += `<circle cx="${a}" cy="${b}" r="1" fill="${C.brassD}"/>`;
    o += `<circle class="mface" cx="36" cy="19.2" r="9.8" fill="${C.wax}" ${L(1.2)}/><circle cx="36" cy="19.2" r="6.2" fill="none" stroke="${C.waxS}" stroke-width="0.6"/>`;
    for (let i = 0; i < 12; i++) if (i % 3) o += `<path d="M36 ${f(19.2 - 9.2)} V${f(19.2 - 7.8)}" stroke="${D}" stroke-width="0.7" transform="rotate(${i * 30} 36 19.2)"/>`;
    for (const [t, x, y] of [['12', 36, 12.6], ['3', 43.2, 20.6], ['6', 36, 28.2], ['9', 28.8, 20.6]]) o += `<text x="${x}" y="${y}" font-size="3.6" font-weight="700" text-anchor="middle" fill="${D}" font-family="Fredoka, Trebuchet MS, sans-serif">${t}</text>`;
    o += `<path d="M36 19.2 V12.2" stroke="${D}" stroke-width="0.9" stroke-linecap="round"/><path d="M36 19.2 L40 21.6" stroke="${D}" stroke-width="1.4" stroke-linecap="round"/><circle cx="39" cy="21" r="0.9" fill="${D}"/><circle cx="36" cy="19.2" r="1" fill="${C.brass}" ${L(0.5)}/>`;
    return o;
  }

  // the moon window: arched, heavy curtains on a brass rod with rings and ball ends, rope tie-backs with tassels, a sill on brackets
  function moonWindow() {
    const L = RL;
    let o = `<path class="mhalo" d="M66 110 V40 A44 44 0 0 1 154 40 V110 Z" fill="${C.gold}"/>`;
    o += `<path d="M73 102 V40 A37 37 0 0 1 147 40 V102 Z" fill="${C.woodD}" ${L(2)}/><path d="M75.4 101 V40.4 A34.6 34.6 0 0 1 144.6 40.4 V101" fill="none" stroke="${C.wood}" stroke-width="1.2"/>`;
    o += `<g id="mwin"><path d="M78 100 V42 A32 32 0 0 1 142 42 V100 Z" fill="${C.sky}"/></g>`;
    o += `<path class="mfan" d="M78 42 A32 32 0 0 1 142 42 Z" fill="${C.skyD}"/>`;
    for (const [x, y, r] of [[96, 50, 1.6], [134, 84, 1.3], [88, 62, 1], [129, 48, 1]]) o += `<path d="M${x} ${y - r * 2} L${x + r * 0.5} ${y - r * 0.5} L${x + r * 2} ${y} L${x + r * 0.5} ${y + r * 0.5} L${x} ${y + r * 2} L${x - r * 0.5} ${y + r * 0.5} L${x - r * 2} ${y} L${x - r * 0.5} ${y - r * 0.5} Z" fill="${C.wax}"/>`;
    o += `<circle cx="121" cy="62" r="11" fill="${C.wax}" ${L(1.6)}/><circle cx="117" cy="59" r="2.2" fill="${C.waxS}"/><circle cx="124" cy="66" r="1.6" fill="${C.waxS}"/><circle cx="119.6" cy="67.4" r="1" fill="${C.waxS}"/><path d="M113.6 55.6 Q116 53 119 52.6" fill="none" stroke="#fffaf0" stroke-width="1.2" stroke-linecap="round"/>`;
    o += `<path d="M84 82 Q84 74 93 74 Q97 66 106 70 Q116 70 114 82 Z" fill="${C.skyD}"/>` + bat(100, 54, 0.5, 1, '#1f3640');
    o += `<path d="M78 100 Q92 88 108 92 Q124 86 142 94 V100 Z" fill="#24405a"/>`;
    // the win: the whole pane fills with candlelight evenly (Jaime 12-31: only the arch used to glow)
    o += `<path class="mglow" d="M78 100 V42 A32 32 0 0 1 142 42 V100 Z" fill="${C.lit}"/>`;
    o += `<path d="M78 42 H142 M110 10 V100 M78 71 H142" fill="none" stroke="${C.woodD}" stroke-width="3"/><path d="M110 10 V42" stroke="${C.woodD}" stroke-width="3"/>`;
    o += `<circle cx="110" cy="42" r="1.8" fill="${C.brass}" ${L(0.8)}/>`;
    // the sill and its two little brackets
    o += `<path d="M74 107 H80 Q80 112 76 112 Z M146 107 H140 Q140 112 144 112 Z" fill="${C.woodD}" ${L(1.3)}/>`;
    o += `<path id="msill" d="M68 100 H152 V107 H68 Z" fill="${C.wood}" ${L(2)}/><path d="M70 102.4 H150" stroke="${C.woodL}" stroke-width="1"/>`;
    // the rod with ball ends and rings
    o += `<path d="M59 5 H161" stroke="${D}" stroke-width="5.4" stroke-linecap="round"/><path d="M59 5 H161" stroke="${C.brass}" stroke-width="3" stroke-linecap="round"/>`;
    o += `<circle cx="57" cy="5" r="3.4" fill="${C.brass}" ${L(1.3)}/><circle cx="163" cy="5" r="3.4" fill="${C.brass}" ${L(1.3)}/><circle cx="56" cy="4" r="1" fill="${C.brassL}"/><circle cx="162" cy="4" r="1" fill="${C.brassL}"/>`;
    // the curtains: folds, a rope tie-back with a tassel, a hem that pools a little
    const curtain = (m) => {
      const X = (x) => m < 0 ? x : 220 - x;
      let s = `<path d="M${X(62)} 6 H${X(80)} Q${X(73)} 36 ${X(78)} 58 Q${X(74)} 66 ${X(78)} 72 Q${X(74)} 90 ${X(83)} 102 Q${X(74)} 105 ${X(60)} 103 Q${X(64)} 80 ${X(66)} 66 Q${X(62)} 40 ${X(62)} 6 Z" fill="${C.plum}" ${L(2)}/>`;
      s += `<path d="M${X(67)} 8 Q${X(65)} 36 ${X(69)} 62 M${X(73)} 8 Q${X(70)} 36 ${X(73)} 62 M${X(69)} 70 Q${X(68)} 88 ${X(66)} 101 M${X(75)} 72 Q${X(75)} 88 ${X(78)} 101" fill="none" stroke="#5e2e38" stroke-width="1.5" stroke-linecap="round"/>`;
      s += `<path d="M${X(64)} 8 Q${X(63)} 30 ${X(64.6)} 58" fill="none" stroke="${C.plumL}" stroke-width="1.6" stroke-linecap="round"/>`;
      s += `<path d="M${X(63)} 64 Q${X(71)} 68 ${X(79)} 64" fill="none" stroke="${D}" stroke-width="3.6" stroke-linecap="round"/><path d="M${X(63)} 64 Q${X(71)} 68 ${X(79)} 64" fill="none" stroke="${C.gold}" stroke-width="2" stroke-linecap="round"/>`;
      s += `<circle cx="${X(64)}" cy="66" r="1.8" fill="${C.gold}" ${L(1)}/><path d="M${X(64) - 2} 74 Q${X(64) - 2.4} 69 ${X(64)} 67.6 Q${X(64) + 2.4} 69 ${X(64) + 2} 74 Z" fill="${C.gold}" ${L(1)}/><path d="M${X(64) - 1} 70.6 V73.4 M${X(64) + 1} 70.6 V73.4" stroke="#c4843e" stroke-width="0.6"/>`;
      for (let i = 0; i < 3; i++) s += `<circle cx="${X(64 + i * 6)}" cy="5.6" r="1.7" fill="none" stroke="${C.brassD}" stroke-width="1"/>`;
      return s;
    };
    return o + curtain(-1) + curtain(1);
  }

  // the carved marble fireplace: a moulded mantel shelf with dentils and scroll corbels, a frieze with a shell, panelled
  // jambs, an arch of stones with a keystone; inside, a grate of embers and a low flat fire, and the ghost asleep beside it
  function fireplace() {
    const L = RL, M = R2;
    let o = `<path d="M174 112 V38 H294 V112 Z" fill="${M.marble}" ${L(2.2)}/>`;
    // marble veins
    o += `<path d="M178 62 Q184 70 180 80 Q178 90 184 100 M288 58 Q284 68 289 78 M200 44 Q210 46 214 42 M254 45 Q262 42 268 46" fill="none" stroke="${M.vein}" stroke-width="0.8" stroke-linecap="round"/>`;
    // the arch of stones, its keystone, the dark firebox
    o += `<path d="M195 112 V80 A39 24 0 0 1 273 80 V112 Z" fill="${M.marbleL}" ${L(1.6)}/>`;
    for (const a of [20, 45, 70, 110, 135, 160]) { const r = (a * Math.PI) / 180, c = Math.cos(r), s2 = Math.sin(r); o += `<path d="M${f(234 - 34 * c)} ${f(80 - 19 * s2)} L${f(234 - 39 * c)} ${f(80 - 24 * s2)}" stroke="${M.marbleD}" stroke-width="1"/>`; }
    o += `<path d="M195 92 H200 M268 92 H273" stroke="${M.marbleD}" stroke-width="1"/>`;
    o += `<path d="M200 112 V80 A34 19 0 0 1 268 80 V112 Z" fill="${M.soot}" ${L(1.8)}/>`;
    o += `<path d="M208 112 V86 A26 13 0 0 1 260 86 V112 Z" fill="${M.fireback}"/>`;
    o += `<path d="M228.6 54.4 H239.4 L238 63.4 H230 Z" fill="${M.marbleL}" ${L(1.4)}/><path d="M232 57 H236" stroke="${M.marbleD}" stroke-width="0.9" stroke-linecap="round"/>`;
    // the fire: a warm patch, coals, low flat flames and two sparks, in an iron basket grate
    o += `<path d="M206 106 Q208 92 222 90 Q236 92 238 106 Z" fill="#3a2420"/>`;
    o += `<path d="M211 102 Q216 97 222 99 Q228 96 234 102 Z" fill="${M.ember}" ${L(1.1)}/>`;
    o += `<path d="M213 101 Q215 86 219.4 92 Q221 82 224.6 92 Q229 87 231.4 101 Z" fill="${C.flame}" ${L(1.2)}/><path d="M217.4 101 Q218.4 93 220.6 96 Q222 90 224 96 Q226 93 227.4 101 Z" fill="${C.flameIn}"/>`;
    o += `<circle cx="215" cy="102" r="2.6" fill="${M.coal}" ${L(0.9)}/><circle cx="222" cy="103" r="3" fill="${M.coal}" ${L(0.9)}/><circle cx="229.6" cy="102" r="2.6" fill="${M.coal}" ${L(0.9)}/><path d="M220.6 102 Q222 101 223.4 102.4 M214 101.4 Q215 100.8 216 101.6" fill="none" stroke="${M.emberL}" stroke-width="0.9" stroke-linecap="round"/>`;
    o += `<circle cx="217" cy="82" r="0.8" fill="${M.emberL}"/><circle cx="227" cy="78" r="0.7" fill="${C.flameIn}"/>`;
    o += `<path d="M207.6 103.6 H236.4 M208.6 107.6 H235.4" stroke="${D}" stroke-width="3"/><path d="M207.6 103.6 H236.4 M208.6 107.6 H235.4" stroke="${M.ironL}" stroke-width="1.4"/>`;
    o += `<path d="M207.4 100 V112 M236.6 100 V112 M222 103.6 V107.6 M215 103.6 V107.6 M229 103.6 V107.6" stroke="${D}" stroke-width="2.6" stroke-linecap="round"/><path d="M207.4 100.6 V111 M236.6 100.6 V111" stroke="${M.iron}" stroke-width="1.2"/>`;
    o += `<circle cx="207.4" cy="99" r="1.8" fill="${C.brass}" ${L(0.9)}/><circle cx="236.6" cy="99" r="1.8" fill="${C.brass}" ${L(0.9)}/>`;
    // the ghost asleep beside the fire on a little plum cushion
    o += `<path d="M242 111.6 Q242 106.4 254 106 Q266 106.4 266 111.6 Z" fill="${C.plum}" ${L(1.4)}/><path d="M246 108.4 Q254 107 262 108.4" fill="none" stroke="${C.plumL}" stroke-width="1"/>`;
    o += `<g transform="translate(254 102.6) scale(0.68)">${paleGhost({ asleep: true })}</g>`;
    o += `<text x="257" y="88" font-size="8" font-weight="700" fill="#8fb0ba" font-family="Fredoka, Trebuchet MS, sans-serif">z</text><text x="261.6" y="81.4" font-size="5.8" font-weight="700" fill="#8fb0ba" font-family="Fredoka, Trebuchet MS, sans-serif">z</text>`;
    // the panelled jambs with capitals and bases
    for (const x of [176, 274]) {
      o += `<path d="M${x} 52 H${x + 18} V107 H${x} Z" fill="${M.marble}" ${L(1.4)}/><path d="M${x + 3.4} 57 H${x + 14.6} V102 H${x + 3.4} Z" fill="${M.marbleL}" stroke="${M.marbleD}" stroke-width="1"/>`;
      o += `<path d="M${x + 9} 62 L${x + 12} 66 L${x + 9} 70 L${x + 6} 66 Z" fill="${M.marble}" ${L(0.9)}/>`;
      o += `<rect x="${x - 1.6}" y="48.6" width="21.2" height="4" rx="1" fill="${M.marbleL}" ${L(1.3)}/><rect x="${x - 1.6}" y="106" width="21.2" height="6" rx="1" fill="${M.marbleL}" ${L(1.3)}/>`;
    }
    // the frieze: an inset panel and a carved shell in the middle; scroll corbels at the ends
    o += `<path d="M198 40.6 H270 V47 H198 Z" fill="none" stroke="${M.marbleD}" stroke-width="1"/>`;
    o += `<path d="M227 47.4 A7 6 0 0 1 241 47.4 Z" fill="${M.marbleL}" ${L(1.1)}/><path d="M234 47.4 V42.2 M234 47.4 L230.2 43.6 M234 47.4 L237.8 43.6 M234 47.4 L228.4 46 M234 47.4 L239.6 46" stroke="${M.marbleD}" stroke-width="0.7"/>`;
    for (const x of [177, 283]) o += `<path d="M${x} 38 H${x + 8} V41 Q${x + 8} 48.6 ${x + 4} 48.6 Q${x} 48.6 ${x} 45 Z" fill="${M.marbleL}" ${L(1.2)}/><circle cx="${x + 4}" cy="44.6" r="1.8" fill="none" stroke="${M.marbleD}" stroke-width="0.9"/>`;
    // the mantel shelf: a moulding with dentils under a top slab
    o += `<path d="M168 31 H300 V38 H168 Z" fill="${M.marble}" ${L(1.6)}/>`;
    for (let x = 171; x < 298; x += 5.4) o += `<rect x="${f(x)}" y="33.2" width="2.8" height="2.8" fill="${M.marbleD}"/>`;
    o += `<path d="M164 25 H304 V31 H164 Z" fill="${M.marbleL}" ${L(2)}/><path d="M166 27 H302" stroke="${M.vein}" stroke-width="0.9"/>`;
    // the hearth slab
    o += `<path d="M166 112 H302 V117 H166 Z" fill="${M.marbleD}" ${L(1.8)}/><path d="M168 113.6 H300" stroke="${M.marble}" stroke-width="0.9"/>`;
    o += mantelCandle(182, 25, 0.62) + mantelCandle(286, 25, 0.62);
    return o;
  }

  // the bookcase: a carved crown with a scalloped frieze and a rosette, three shelves of banded spines (some leaning), an
  // hourglass and a little globe, the house book stack on the bottom shelf, a plinth; a shy ghost peeps out from behind it
  function bookcase() {
    const L = RL;
    let o = `<g transform="translate(313 106) scale(0.78) rotate(-8)">${paleGhost({})}</g>`;
    o += `<path d="M316 112 V8 H386 V112 Z" fill="${C.woodD}" ${L(2.2)}/><path d="M322 13 H380 V104 H322 Z" fill="${R2.back}"/>`;
    o += `<path d="M318.6 14 C319.6 40 317.8 70 318.8 104 M383.4 18 C382.4 46 384 76 383.2 102" fill="none" stroke="${C.wood}" stroke-width="1" stroke-linecap="round"/>`;
    // shelf 1 (base 40)
    const b1 = [[323, 6, 18, 0, 0], [329, 7, 20, 2, 1], [336, 5, 16, 1, 2], [341, 7, 19, 3, 0], [348, 6, 17, 4, 1]];
    for (const [x, w, h, k, v] of b1) o += spine(x, 40, w, h, BK[k][0], BK[k][1], k === 2 ? D : C.brassL, v);
    o += `<g transform="rotate(-16 359 40)">${spine(359, 40, 6, 18, BK[6][0], BK[6][1], C.brassL, 0)}</g>`;
    // a brass hourglass
    o += `<path d="M368 40 H379 V38 H368 Z M368 24 H379 V26 H368 Z" fill="${C.brass}" ${L(1)}/><path d="M370 26 Q370 31 373.5 32 Q370 33 370 38 H377 Q377 33 373.5 32 Q377 31 377 26 Z" fill="#3f6472" ${L(1)}/>`;
    o += `<path d="M371.2 37.4 Q373.5 33.6 375.8 37.4 Z M372 27.6 H375 Q374.4 29.6 373.5 30.4 Q372.6 29.6 372 27.6 Z" fill="${C.gold}"/><path d="M373.5 31.6 V36" stroke="${C.gold}" stroke-width="0.5"/>`;
    // shelf 2 (base 72)
    const b2 = [[323, 7, 22, 1, 0], [330, 6, 24, 5, 1], [336, 6, 19, 3, 2], [342, 7, 23, 0, 0]];
    for (const [x, w, h, k, v] of b2) o += spine(x, 72, w, h, BK[k][0], BK[k][1], C.brassL, v);
    o += `<g transform="rotate(-14 352 72)">${spine(352, 72, 6, 21, BK[4][0], BK[4][1], C.brassL, 1)}</g>`;
    o += flat(357, 68, 20, 4, BK[2][0], D) + flat(358.4, 64, 17, 4, BK[1][0], C.brassL);
    // a little globe on its brass stand
    o += `<path d="M363 64 H373 L371 62 H365 Z" fill="${C.brass}" ${L(0.9)}/><path d="M368 62 V60" stroke="${D}" stroke-width="1.6"/>`;
    o += `<circle cx="368" cy="54.6" r="5" fill="#3f6472" ${L(1.1)}/><path d="M365 52 Q367 50.4 368.6 52 Q370 54 368 55.4 Q366.4 56 365.4 54.6 Z M369.6 57 Q371.6 56 372 58" fill="#6a7a46"/>`;
    o += `<path d="M362 54.6 A6.2 6.2 0 0 0 374.2 54.6" fill="none" stroke="${C.brass}" stroke-width="1.2"/>`;
    // shelf 3 (base 104): tall books, one leaning, the house book stack
    const b3 = [[323, 7, 24, 0, 1], [330, 6, 26, 6, 0], [336, 7, 22, 2, 2]];
    for (const [x, w, h, k, v] of b3) o += spine(x, 104, w, h, BK[k][0], BK[k][1], k === 2 ? D : C.brassL, v);
    o += `<g transform="rotate(-18 346 104)">${spine(346, 104, 6, 22, BK[3][0], BK[3][1], C.brassL, 0)}</g>`;
    if (window.HOUSE_PROPS) o += HOUSE_PROPS.svg('book', { x: 364, y: 104, size: 32, variant: 2 }).replace(/#7a4e32/g, D);
    // the shelves, the plinth with a scalloped apron, the crown with its frieze and rosette
    for (const y of [40, 72]) o += `<path d="M321 ${y} H381 V${y + 4} H321 Z" fill="${C.wood}" ${L(1.4)}/>`;
    o += `<path d="M314 104 H388 V112 H314 Z" fill="${C.wood}" ${L(1.8)}/><path d="M317 106.6 H385" stroke="${C.woodL}" stroke-width="1"/>`;
    let hem = 'M322 13 H380 V16';
    for (let i = 6; i > 0; i--) hem += ` Q${f(322 + (i - 0.5) * 58 / 6)} 21.4 ${f(322 + (i - 1) * 58 / 6)} 16`;
    o += `<path d="${hem} Z" fill="${C.woodD}" ${L(1.2)}/>`;
    for (let i = 0; i < 6; i++) o += `<path d="M${f(322 + (i + 0.22) * 58 / 6)} 16.6 Q${f(322 + (i + 0.5) * 58 / 6)} 13.8 ${f(322 + (i + 0.78) * 58 / 6)} 16.6" fill="none" stroke="${C.oak}" stroke-width="0.9" stroke-linecap="round"/>`;
    o += `<path d="M312 2 H390 V8.4 H312 Z" fill="${C.wood}" ${L(1.8)}/><path d="M315 4.8 H387" stroke="${C.woodL}" stroke-width="1"/><path d="M314 8.4 H388 V10.6 H314 Z" fill="${C.oakD}" ${L(1.2)}/>`;
    o += `<path d="M343 2 Q345 -3.4 351 -4.2 Q357 -3.4 359 2 Z" fill="${C.wood}" ${L(1.4)}/><circle cx="351" cy="-0.6" r="2.2" fill="${C.oak}" ${L(1)}/><circle cx="351" cy="-0.6" r="0.8" fill="${C.woodD}"/>`;
    return o;
  }

  // the rug in front of the fire, in the floor's perspective, with clear floor all round it (Jaime 12-31): a cream
  // fringe knotted onto both short ends, a plum border of candlelit diamonds (the board's own lit-square motif) between
  // gold dots on all four sides, a gold guard line, a teal field with a little diamond lattice and a medallion in its middle
  function rug() {
    const cx = 234, y0 = 121.5, y1 = 147.5, hw0 = 82, hw1 = 96;
    const P = (u, v) => { const t = (v + 1) / 2; return f(cx + u * (hw0 + (hw1 - hw0) * t)) + ' ' + f(y0 + t * (y1 - y0)); };
    const xy = (u, v) => { const t = (v + 1) / 2; return [cx + u * (hw0 + (hw1 - hw0) * t), y0 + t * (y1 - y0)]; };
    const quad = (u0, v0, u1, v1) => `M${P(u0, v0)} L${P(u1, v0)} L${P(u1, v1)} L${P(u0, v1)} Z`;
    const dia = (u, v, ru, rv, fill, extra = '') => `<path d="M${P(u, v - rv)} L${P(u + ru, v)} L${P(u, v + rv)} L${P(u - ru, v)} Z" fill="${fill}" ${extra}/>`;
    const bu = 0.075, bv = 0.42, gu = 0.016, gv = 0.09;
    // the fringe: little cream tassels knotted along the two short ends, hanging out onto the floor (drawn first, so
    // the rug's edge covers their roots)
    let o = '';
    for (const s of [-1, 1]) {
      for (let i = 0; i <= 14; i++) {
        const v = -0.94 + i * 1.88 / 14, [x, y] = xy(s, v);
        o += `<path d="M${f(x - s * 1)} ${f(y)} l${f(s * 4.2)} ${i % 2 ? 0.5 : -0.3}" stroke="${D}" stroke-width="2.3" stroke-linecap="round"/>`;
        o += `<path d="M${f(x - s * 1)} ${f(y)} l${f(s * 4.2)} ${i % 2 ? 0.5 : -0.3}" stroke="${R2.fringe}" stroke-width="1" stroke-linecap="round"/>`;
      }
    }
    o += `<path d="${quad(-1, -1, 1, 1)}" fill="${C.plum}" ${RL(1.8)}/>`;
    for (const vb of [-1 + bv / 2, 1 - bv / 2]) for (let i = 0; i < 15; i++) { const u = -1 + bu + (2 - 2 * bu) * (i + 0.5) / 15; o += i % 2 ? dia(u, vb, 0.01, 0.06, C.gold) : dia(u, vb, 0.034, 0.15, C.lit) + dia(u, vb, 0.014, 0.06, C.litB); }
    for (let i = 0; i < 5; i++) { const v = -0.4 + i * 0.2; for (const s of [-1, 1]) o += i % 2 ? dia(s * (1 - bu / 2), v, 0.01, 0.05, C.gold) : dia(s * (1 - bu / 2), v, 0.026, 0.11, C.lit) + dia(s * (1 - bu / 2), v, 0.011, 0.05, C.litB); }
    o += `<path d="${quad(-1 + bu, -1 + bv, 1 - bu, 1 - bv)}" fill="${C.gold}"/><path d="${quad(-1 + bu + gu, -1 + bv + gv, 1 - bu - gu, 1 - bv - gv)}" fill="${R2.field}"/>`;
    // the lattice: two rows of little diamonds, clear of the medallion
    for (const v of [-0.24, 0.24]) for (let i = 0; i < 11; i++) { const u = -0.78 + i * 0.156; if (Math.abs(u) < 0.42) continue; o += dia(u, v, 0.018, 0.09, R2.fieldM); }
    // the medallion: centred in the field (v 0), clear of the guard line all round
    o += dia(0, 0, 0.3, 0.42, C.plum, RL(1.1)) + dia(0, 0, 0.235, 0.32, C.gold) + dia(0, 0, 0.205, 0.27, R2.field) + dia(0, 0, 0.1, 0.15, C.lit, RL(0.9)) + dia(0, 0, 0.045, 0.065, C.litB);
    for (const u of [-0.36, 0.36]) o += dia(u, 0, 0.02, 0.09, C.lit);
    return o;
  }

  /* the wide-screen armchair: the Book Nook's reading chair (arcade/js/room-booknook2.js, its "chair" slot), drawn the
     same way (curved high back, a seat cushion, rolled arms with round caps, four tapered legs) in the manor's plum
     velvet. Drawn in the Book Nook's own units, the floor at y 434, and scaled down; centre x 222. */
  function armchair(x, k) {
    const CX = 222, FL = 410, L = RL(2.2 / k * 0.8), Ls = RL(1.8 / k * 0.8), fab = C.plum, arm = C.plumL, sh = '#5e2e38';
    let o = `<g transform="translate(${x} 112) scale(${k}) translate(-${CX} -${FL + 24})">`;
    o += [CX - 66, CX - 52, CX + 52, CX + 66].map((lx) => `<path d="M${lx - 4} ${FL + 6} H${lx + 4} L${lx + 3} ${FL + 24} H${lx - 3} Z" fill="${C.woodD}" ${Ls}/>`).join('');
    o += `<path d="M${CX - 62} 360 C${CX - 68} 300 ${CX - 56} 270 ${CX} 268 C${CX + 56} 270 ${CX + 68} 300 ${CX + 62} 360 Z" fill="${fab}" ${L}/>`;
    o += `<path d="M${CX + 10} 270 C${CX + 56} 272 ${CX + 68} 300 ${CX + 62} 360 H${CX + 30} C${CX + 34} 320 ${CX + 30} 290 ${CX + 10} 270 Z" fill="${sh}" opacity="0.55"/>`;
    o += `<path d="M${CX - 48} 356 C${CX - 52} 312 ${CX - 42} 290 ${CX} 288 C${CX + 42} 290 ${CX + 52} 312 ${CX + 48} 356" fill="none" stroke="${sh}" stroke-width="5"/>`;
    // a few buttons tufting the back
    for (const [bx, by] of [[-24, 306], [0, 300], [24, 306], [-12, 330], [12, 330]]) o += `<circle cx="${CX + bx}" cy="${by}" r="3.2" fill="${sh}"/>`;
    o += `<path d="M${CX - 72} ${FL + 8} V376 C${CX - 72} 362 ${CX - 62} 356 ${CX - 50} 356 H${CX + 50} C${CX + 62} 356 ${CX + 72} 362 ${CX + 72} 376 V${FL + 8} Z" fill="${fab}" ${L}/>`;
    o += `<path d="M${CX - 52} 380 C${CX - 52} 368 ${CX - 44} 364 ${CX - 34} 364 H${CX + 34} C${CX + 44} 364 ${CX + 52} 368 ${CX + 52} 380 Z" fill="${arm}" ${Ls}/>`;
    o += `<path d="M${CX - 86} ${FL + 6} V350 C${CX - 86} 332 ${CX - 56} 332 ${CX - 56} 350 V${FL + 6} Z" fill="${fab}" ${L}/><path d="M${CX + 56} ${FL + 6} V350 C${CX + 56} 332 ${CX + 86} 332 ${CX + 86} 350 V${FL + 6} Z" fill="${fab}" ${L}/>`;
    o += `<path d="M${CX + 56} 350 C${CX + 56} 336 ${CX + 72} 334 ${CX + 80} 340 V${FL + 6} H${CX + 56} Z" fill="${sh}" opacity="0.55"/>`;
    o += `<ellipse cx="${CX - 71}" cy="346" rx="15" ry="7" fill="${arm}" ${Ls}/><ellipse cx="${CX + 71}" cy="346" rx="15" ry="7" fill="${arm}" ${Ls}/>`;
    o += `<path d="M${CX - 52} 396 H${CX + 52}" stroke="${sh}" stroke-width="4"/>`;
    return o + '</g>';
  }
  /* the wide-screen side table: the Book Nook's round tripod table (same file, "the side table"), in walnut, with the
     house teapot on it */
  function sideTable(x, k) {
    const TX = 336, TY = 438, L = RL(2 / k * 0.8);
    let o = `<g transform="translate(${x} 112) scale(${k}) translate(-${TX} -${TY + 64})">`;
    o += `<path d="M${TX - 26} ${TY + 6} L${TX - 30} ${TY + 62} M${TX + 26} ${TY + 6} L${TX + 30} ${TY + 62} M${TX} ${TY + 8} V${TY + 64}" stroke="${D}" stroke-width="7" stroke-linecap="round"/>`;
    o += `<path d="M${TX - 26} ${TY + 6} L${TX - 30} ${TY + 62} M${TX + 26} ${TY + 6} L${TX + 30} ${TY + 62} M${TX} ${TY + 8} V${TY + 64}" stroke="${C.woodD}" stroke-width="3.6" stroke-linecap="round"/>`;
    o += `<path d="M${TX - 28} ${TY + 40} H${TX + 28}" stroke="${D}" stroke-width="6.4"/><path d="M${TX - 27} ${TY + 40} H${TX + 27}" stroke="${C.woodD}" stroke-width="3.2"/>`;
    o += `<ellipse cx="${TX}" cy="${TY + 4}" rx="44" ry="10" fill="${C.woodD}" ${L}/><ellipse cx="${TX}" cy="${TY}" rx="44" ry="10" fill="${C.wood}" ${L}/>`;
    o += `<path d="M${TX - 36} ${TY - 2} C${TX - 20} ${TY - 7} ${TX + 10} ${TY - 7} ${TX + 30} ${TY - 3}" fill="none" stroke="${C.woodL}" stroke-width="3"/></g>`;
    const top = 112 - 64 * k;
    if (window.HOUSE_PROPS) o += HOUSE_PROPS.svg('teapot', { x, y: f(top + 2 * k), size: 30 }).replace(/#7a4e32/g, D);
    return o;
  }

  function room(W, H) {
    const s = Math.min(H / 164, 1.4, W / 390), ox = (W - 390 * s) / 2, oy = H - 150 * s;
    const L = RL;
    const extra = (W - 390 * s) / s / 2, x0 = Math.floor(-extra - 12), x1 = Math.ceil(390 + extra + 12);
    let o = `<rect width="${W}" height="${H}" fill="${R2.paper}"/>`;
    // the floor: dark boards with staggered joints, full width
    const fy = oy + 112 * s;
    o += `<rect y="${f(fy)}" width="${W}" height="${f(H - fy + 1)}" fill="${R2.board}"/>`;
    for (let k = 1; k < 4; k++) o += `<path d="M0 ${f(fy + k * 11 * s)} H${W}" stroke="${R2.boardJ}" stroke-width="${f(1.4 * s)}"/>`;
    for (let k = 0; k < 4; k++) for (let x = ((k * 37) % 70) * s; x < W; x += 70 * s) o += `<path d="M${f(x)} ${f(fy + k * 11 * s + 1)} V${f(fy + (k + 1) * 11 * s - 1)}" stroke="${R2.boardJ}" stroke-width="${f(1.2 * s)}"/>`;
    o += `<g transform="translate(${f(ox)} ${f(oy)}) scale(${f(s)})">`;
    o += wallAndFloor(x0, x1);
    o += `</g><path d="M0 ${f(fy)} H${W}" stroke="${D}" stroke-width="${f(2 * s)}"/><path d="M0 1.5 H${W}" stroke="${C.trim}" stroke-width="3"/>`;
    o += `<g transform="translate(${f(ox)} ${f(oy)}) scale(${f(s)})">`;
    // wide screens: an armchair on the far left and a side table with a teapot on the far right
    if (extra > 90) o += armchair(-34, 0.33) + sideTable(428, 0.55);
    o += rug() + portrait(234, 8) + gClock() + moonWindow() + fireplace() + bookcase();
    o += '</g>';
    return o;
  }

  /* Phones (Jaime's option A, 2026-12-31): the board stands on the parlour floor in front of the hearth. The room fills
     a W x H box from just under the status strip to the bottom of the screen: the wall with the clock, moon window,
     fireplace and bookcase standing on a floor line at y = Hv, then floorboards all the way down under the board and
     the Undo / Hint / Restart buttons, which stand on the floor. */
  function phoneRoom(W, H, Hv) {
    const s = Math.min(Hv / 126, W / 390), ox = (W - 390 * s) / 2, oy = Hv - 112 * s;
    const extra = (W - 390 * s) / s / 2, x0 = Math.floor(-extra - 12), x1 = Math.ceil(390 + extra + 12);
    let o = `<rect width="${W}" height="${H}" fill="${R2.paper}"/>`;
    // the floor: dark boards with staggered joints, from the floor line to the bottom
    o += `<rect y="${f(Hv)}" width="${W}" height="${f(H - Hv + 1)}" fill="${R2.board}"/>`;
    for (let k = 1, y = Hv + 11 * s; y < H; k++, y += 11 * s) o += `<path d="M0 ${f(y)} H${W}" stroke="${R2.boardJ}" stroke-width="${f(1.4 * s)}"/>`;
    for (let k = 0, y = Hv; y < H; k++, y += 11 * s) for (let x = ((k * 37) % 70) * s; x < W; x += 70 * s) o += `<path d="M${f(x)} ${f(y + 1)} V${f(y + 11 * s - 1)}" stroke="${R2.boardJ}" stroke-width="${f(1.2 * s)}"/>`;
    o += `<g transform="translate(${f(ox)} ${f(oy)}) scale(${f(s)})">` + wallAndFloor(x0, x1, -oy / s - 12) + '</g>';
    o += `<path d="M0 ${f(Hv)} H${W}" stroke="${D}" stroke-width="${f(2 * s)}"/><path d="M0 1 H${W}" stroke="${C.trim}" stroke-width="2"/>`;
    o += `<g transform="translate(${f(ox)} ${f(oy)}) scale(${f(s)})">`;
    if (extra > 90) o += armchair(-34, 0.33) + sideTable(428, 0.55);
    o += portrait(234, 8) + gClock() + moonWindow() + fireplace() + bookcase();
    return o + '</g>';
  }

  /* the toggle's two little pictures */
  function iconFestival() { return `<svg viewBox="-0.47 -0.52 0.94 0.98" aria-hidden="true">${Art._lantern('lit', { sw: 0.07, glow: false })}</svg>`; }
  function iconManor() { return `<svg viewBox="-0.44 -0.54 0.94 0.94" aria-hidden="true">${candle('lit', { sw: 0.07, glow: false })}</svg>`; }

  window.MANOR = { C, D, candle, furniture, kindAt, haunted, tileExtra, panel, cornice, room, phoneRoom, paleGhost, GHOST, iconFestival, iconManor };

  /* ---- hand-over: while Art.theme is 'manor', walls and lamps are drawn here ---- */
  const A = window.Art;
  A.theme = 'festival';
  A._lantern = A.lantern; A._wall = A.wall;
  A.lantern = (state, opt = {}) => A.theme === 'manor' ? candle(state, opt) : A._lantern(state, opt);
  A.wall = (n, state, opt = {}) => {
    if (A.theme !== 'manor') return A._wall(n, state, opt);
    const i = opt.i, nn = opt.n || 7;
    return furniture(n, state, Object.assign({}, opt, { kind: i == null ? 0 : kindAt((i / nn) | 0, i % nn) }));
  };
  A.tileExtra = (r, c) => A.theme === 'manor' ? tileExtra(r, c) : '';
  A.panelExtra = (n, pad) => A.theme === 'manor' ? panel(n, pad) : '';
})();
