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
     Returns the svg markup; the moon window's glass is #mwin and its sill #msill (the win's ghosts leave that way). */
  function room(W, H) {
    const s = Math.min(H / 164, 1.4, W / 390), ox = (W - 390 * s) / 2, oy = H - 150 * s;
    const L = (w = 2) => `stroke="${D}" stroke-width="${w}" stroke-linejoin="round"`;
    let o = `<rect width="${W}" height="${H}" fill="${C.wallD}"/><path d="M0 1.5 H${W}" stroke="${C.trim}" stroke-width="3"/>`;
    // the floor: dark boards, full width
    const fy = oy + 112 * s;
    o += `<rect y="${f(fy)}" width="${W}" height="${f(H - fy + 1)}" fill="#3a2e2a"/>`;
    for (let k = 1; k < 4; k++) o += `<path d="M0 ${f(fy + k * 11 * s)} H${W}" stroke="#33282a" stroke-width="${f(1.4 * s)}"/>`;
    o += `<path d="M0 ${f(fy)} H${W}" stroke="${D}" stroke-width="${f(2 * s)}"/>`;
    o += `<g transform="translate(${f(ox)} ${f(oy)}) scale(${f(s)})">`;
    // wide screens: an armchair on the far left and a side table with a lantern on the far right
    const extra = (W - 390 * s) / s / 2;
    if (extra > 90) {
      o += `<g transform="translate(-74 0)"><path d="M14 112 V78 Q14 64 30 64 H62 Q78 64 78 78 V112 Z" fill="${C.plum}" ${L(2.2)}/>` +
        `<path d="M6 88 Q6 80 15 80 Q24 80 24 88 V112 H6 Z M68 88 Q68 80 77 80 Q86 80 86 88 V112 H68 Z" fill="${C.plumL}" ${L(2)}/>` +
        `<path d="M24 96 H68" stroke="#5e2e38" stroke-width="1.8"/><path d="M22 70 Q26 68 34 68 V74 H24 Z" fill="${C.plumL}"/></g>`;
      o += `<g transform="translate(398 0)"><path d="M10 112 V82 M48 112 V82" stroke="${D}" stroke-width="4.6" stroke-linecap="round"/><path d="M10 112 V82 M48 112 V82" stroke="${C.woodD}" stroke-width="2.4" stroke-linecap="round"/>` +
        `<path d="M2 82 H56 V76 H2 Z" fill="${C.wood}" ${L(2)}/>` +
        (window.HOUSE_PROPS ? HOUSE_PROPS.svg('teapot', { x: 29, y: 76, size: 34 }).replace(/#7a4e32/g, D) : '') + `</g>`;
    }
    // the rug in front of the fire
    o += `<path d="M86 150 L104 118 H300 L318 150 Z" fill="${C.rug}" ${L(2)}/><path d="M100 147 L113 123 H291 L304 147" fill="none" stroke="${C.gold}" stroke-width="1.4"/>`;
    // the grandfather clock (from option A), with a shy ghost peeping out from behind it
    o += `<path d="M16 34 V16 Q16 4 36 4 Q56 4 56 16 V34 Z" fill="${C.woodD}" ${L(2.2)}/><circle cx="36" cy="2.6" r="2.6" fill="${C.brass}" ${L(1.2)}/>`;
    o += `<circle class="mface" cx="36" cy="20" r="10" fill="${C.wax}" ${L(1.6)}/>`;
    for (const [a, b] of [[36, 12.4], [43.6, 20], [36, 27.6], [28.4, 20]]) o += `<circle cx="${a}" cy="${b}" r="0.9" fill="${D}"/>`;
    o += `<path d="M36 20 V14.4 M36 20 L40 22.4" stroke="${D}" stroke-width="1.4" stroke-linecap="round"/>`;
    o += `<path d="M20 34 H52 V96 H20 Z" fill="${C.wood}" ${L(2.2)}/><path d="M22.6 37 H26 V93 H22.6 Z" fill="${C.woodL}"/>`;
    o += `<path d="M28 42 H44 V86 Q36 90 28 86 Z" fill="${C.wallD}" ${L(1.6)}/>`;
    o += `<g class="mpend"><path d="M36 43 V74" stroke="${C.brass}" stroke-width="1.6"/><circle cx="36" cy="77" r="4.4" fill="${C.brass}" ${L(1.3)}/></g>`;
    o += `<path d="M15 96 H57 V112 H15 Z" fill="${C.woodD}" ${L(2.2)}/><path d="M19 100 H53" stroke="${C.wood}" stroke-width="1.4"/>`;
    // the moon window: arched, heavy curtains, a wide sill
    o += `<path class="mhalo" d="M66 110 V40 A44 44 0 0 1 154 40 V110 Z" fill="${C.gold}"/>`;
    o += `<path d="M73 102 V40 A37 37 0 0 1 147 40 V102 Z" fill="${C.woodD}" ${L(2)}/>`;
    o += `<g id="mwin"><path d="M78 100 V42 A32 32 0 0 1 142 42 V100 Z" fill="${C.sky}"/></g>`;
    o += `<path class="mfan" d="M78 42 A32 32 0 0 1 142 42 Z" fill="${C.skyD}"/>`;
    o += `<circle cx="121" cy="62" r="11" fill="${C.wax}" ${L(1.6)}/><circle cx="117" cy="59" r="2.2" fill="${C.waxS}"/><circle cx="124" cy="66" r="1.6" fill="${C.waxS}"/>`;
    o += `<path d="M84 82 Q84 74 93 74 Q97 66 106 70 Q116 70 114 82 Z" fill="${C.skyD}"/>` + bat(100, 54, 0.5, 1, '#1f3640');
    o += `<path d="M78 42 H142 M110 10 V100 M78 71 H142" fill="none" stroke="${C.woodD}" stroke-width="3"/><path d="M110 10 V42" stroke="${C.woodD}" stroke-width="3"/>`;
    o += `<path d="M78 42 L94 18 M142 42 L126 18" stroke="${C.woodD}" stroke-width="2.4"/>`;
    o += `<path id="msill" d="M68 100 H152 V107 H68 Z" fill="${C.wood}" ${L(2)}/>`;
    o += `<path d="M60 5 H160" stroke="${D}" stroke-width="5.4" stroke-linecap="round"/><path d="M60 5 H160" stroke="${C.brass}" stroke-width="3" stroke-linecap="round"/>`;
    o += `<path d="M62 6 H80 Q74 46 82 100 Q76 104 62 102 Z" fill="${C.plum}" ${L(2)}/><path d="M67 8 Q66 50 69 100" fill="none" stroke="#5e2e38" stroke-width="1.6"/>`;
    o += `<path d="M158 6 H140 Q146 46 138 100 Q144 104 158 102 Z" fill="${C.plum}" ${L(2)}/><path d="M153 8 Q154 50 151 100" fill="none" stroke="#5e2e38" stroke-width="1.6"/>`;
    o += `<circle cx="76" cy="64" r="2.6" fill="${C.gold}" ${L(1.2)}/><circle cx="144" cy="64" r="2.6" fill="${C.gold}" ${L(1.2)}/>`;
    // the fireplace: a stone surround, mantel candlesticks, a ghost asleep in the cold grate
    o += `<path d="M174 112 V38 H294 V112 Z" fill="${C.stone}" ${L(2.2)}/><path d="M178 42 H186 V110 H178 Z" fill="${C.stoneL}"/>`;
    o += `<path d="M196 112 V78 Q234 56 272 78 V112 Z" fill="${C.soot}" ${L(2)}/>`;
    o += `<path d="M166 28 H302 V38 H166 Z" fill="${C.stoneL}" ${L(2.2)}/><path d="M168 38 H300" stroke="${C.stoneD}" stroke-width="1.4"/>`;
    o += `<path d="M168 112 H300 V116 H168 Z" fill="${C.stoneD}" ${L(1.8)}/>`;
    o += `<path d="M206 112 Q214 100 228 105 Q240 98 254 105 Q262 102 264 112 Z" fill="#4a3a34" ${L(1.6)}/>`;
    o += `<g transform="translate(234 104) scale(0.78)">${paleGhost({ asleep: true })}</g>`;
    o += `<text x="252" y="84" font-size="9" font-weight="700" fill="#8fb0ba" font-family="Fredoka, Trebuchet MS, sans-serif">z</text><text x="258" y="76" font-size="6.5" font-weight="700" fill="#8fb0ba" font-family="Fredoka, Trebuchet MS, sans-serif">z</text>`;
    o += mantelCandle(182, 28, 0.62) + mantelCandle(286, 28, 0.62);
    // the bookcase at the right, a shy ghost peeping out from behind it
    o += `<g transform="translate(314 106) scale(0.78) rotate(-8)">${paleGhost({})}</g>`;
    o += `<path d="M318 112 V8 H384 V112 Z" fill="${C.woodD}" ${L(2.2)}/>`;
    const spines = [[324, 14, '#b85a4a'], [332, 17, '#4f6688'], [340, 13, '#d4a843'], [348, 16, '#7d8f55'], [366, 15, '#8a5a7a'], [374, 18, '#b85a4a'],
      [324, 47, '#8a5a7a'], [332, 45, '#d4a843'], [340, 49, '#4f6688'], [366, 46, '#7d8f55'], [374, 44, '#b85a4a'],
      [326, 80, '#4f6688'], [334, 77, '#b85a4a']];
    for (const [x, y, c] of spines) { const base = y < 38 ? 38 : y < 70 ? 70 : 104; o += `<path d="M${x} ${base} V${y} H${x + 7} V${base} Z" fill="${c}" ${L(1.2)}/>`; }
    o += `<path d="M354 38 L360 18 L366 20 L360 38 Z" fill="#4f6688" ${L(1.2)}/>`;
    if (window.HOUSE_PROPS) o += HOUSE_PROPS.svg('book', { x: 362, y: 104, size: 34, variant: 2 }).replace(/#7a4e32/g, D);
    o += `<path d="M320 38 H382 M320 70 H382" stroke="${D}" stroke-width="2.4"/><path d="M320 40 H382 M320 72 H382" stroke="#4a2c20" stroke-width="1.4"/>`;
    o += `<path d="M314 112 H388 V116 H314 Z M314 8 H388 V3 H314 Z" fill="${C.wood}" ${L(1.8)}/>`;
    o += '</g>';
    return o;
  }

  /* the toggle's two little pictures */
  function iconFestival() { return `<svg viewBox="-0.47 -0.52 0.94 0.98" aria-hidden="true">${Art._lantern('lit', { sw: 0.07, glow: false })}</svg>`; }
  function iconManor() { return `<svg viewBox="-0.44 -0.54 0.94 0.94" aria-hidden="true">${candle('lit', { sw: 0.07, glow: false })}</svg>`; }

  window.MANOR = { C, D, candle, furniture, kindAt, haunted, tileExtra, panel, cornice, room, paleGhost, GHOST, iconFestival, iconManor };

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
