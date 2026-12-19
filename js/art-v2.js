// Art v2: everything drawn in Chef Rory's style (warm brown outline, soft gradient shading,
// a blurred highlight, bead eyes with a catchlight). Each function returns an SVG string.
// Every picture is a separate <svg>, so gradient ids can repeat between pictures.

const ART2 = {};

(function () {
  const OL = '#5b3b1f';       // Rory's outline colour, used everywhere
  const f = n => +(+n).toFixed(1);
  function shade(hexStr, amt) {
    const n = parseInt(hexStr.slice(1), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
    r = Math.round(r + (t - r) * p); g = Math.round(g + (t - g) * p); b = Math.round(b + (t - b) * p);
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }
  function rng(seed) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  const svg = (w, h, vb, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}">${body}</svg>`;
  const blur = (id, d) => `<filter id="${id}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="${d}"/></filter>`;
  const rad = (id, c, k1 = 0.32, k2 = -0.14, cx = '38%', cy = '30%') => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="75%"><stop offset="0" stop-color="${shade(c, k1)}"/><stop offset=".62" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, k2)}"/></radialGradient>`;
  const lin = (id, c, k1 = 0.25, k2 = -0.16, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${shade(c, k1)}"/><stop offset="1" stop-color="${shade(c, k2)}"/></linearGradient>`;
  ART2.shade = shade;

  // A long floppy limb, exactly like Rory's: outline stroke, fill stroke, a light streak, a paw.
  function limb(x1, y1, cx, cy, x2, y2, w, fill, paw) {
    return `<path d="M${x1},${y1} Q${cx},${cy} ${x2},${y2}" stroke="${OL}" stroke-width="${w + 5}" stroke-linecap="round" fill="none"/>
      <path d="M${x1},${y1} Q${cx},${cy} ${x2},${y2}" stroke="${fill}" stroke-width="${w}" stroke-linecap="round" fill="none"/>
      <path d="M${x1 - 2},${y1 + 3} Q${cx - 2},${cy} ${x2 - 2},${y2 - 3}" stroke="#fff" stroke-opacity=".28" stroke-width="${w * 0.25}" stroke-linecap="round" fill="none"/>
      ${paw ? `<ellipse cx="${x2}" cy="${y2}" rx="${w * 0.62}" ry="${w * 0.55}" fill="${paw}" stroke="${OL}" stroke-width="2.5"/>` : ''}`;
  }

  // =====================================================================
  // Customers: upper body, 200 x 240. Head centre (100, 96). Moods: wait, meh, grumpy, happy, wow.
  // =====================================================================
  // What each customer wears (the top uses their shirt colour from data.js; b = the bottoms colour)
  const OUTFITS = {
    Pip: { top: 'tee', bottom: 'shorts', b: '#5f86c8', overalls: true },
    Bramble: { top: 'hoodie', bottom: 'trousers', b: '#5d6a7e' },
    Lily: { top: 'dress', bottom: 'skirt' },
    Miso: { top: 'tee', bottom: 'skirt', b: '#6a5aa8', stripes: true },
    Waddles: { top: 'tee', bottom: 'shorts', b: '#4f86c6' },
    Truffle: { top: 'tee', bottom: 'trousers', b: '#8a6a4a', overalls: true },
    Coco: { top: 'dress', bottom: 'skirt', apron: true },
    Juniper: { top: 'shirt', bottom: 'trousers', b: '#4b5363', tucked: true },
    Biscuit: { top: 'tee', bottom: 'shorts', b: '#7d8f4e', stripes: true },
    Clover: { top: 'dress', bottom: 'skirt' },
    Sprout: { top: 'hoodie', bottom: 'shorts', b: '#c98a4a' },
    Mochi: { top: 'shirt', bottom: 'skirt', b: '#d96f8a', tucked: true },
  };
  ART2.critter = function (c, mood, opts = {}) {
    const mini = !!opts.mini;
    const hx = 100, hy = 100, fur = c.fur, inner = c.inner, shirt = c.shirt, kind = c.kind;
    const brow = shade(fur, -0.5), furDark = shade(fur, -0.18);
    const st = `stroke="${OL}" stroke-width="${mini ? 4 : 3}" stroke-linejoin="round"`;
    let s = `<defs>${rad('fur', fur)}${rad('inner', inner, 0.3, -0.08)}${lin('shirt', shirt, 0.22, -0.18)}
      <radialGradient id="muz" cx="45%" cy="35%" r="70%"><stop offset="0" stop-color="#fffdf8"/><stop offset="1" stop-color="#efe5d4"/></radialGradient>
      <linearGradient id="limb" x1="0" x2="1"><stop offset="0" stop-color="${shade(fur, 0.12)}"/><stop offset="1" stop-color="${shade(fur, -0.14)}"/></linearGradient>
      ${blur('soft', 3)}${blur('b2', 2)}</defs>`;

    // ---- body: Rory's slim proportions, wearing a real outfit (different for each customer) ----
    // Pieces of one colour are merged (outline drawn underneath, fill on top) so nothing looks stuck on.
    const lw = mini ? 4.2 : 3.2;
    const O = OUTFITS[c.name] || { top: 'tee', bottom: 'shorts', b: '#5b6b8a' };
    const dress = O.top === 'dress', hoodie = O.top === 'hoodie';
    const bot = dress ? shirt : O.b, topDark = shade(shirt, -0.3), botDark = shade(bot, -0.3);
    s += `<defs><linearGradient id="topU" gradientUnits="userSpaceOnUse" x1="60" y1="128" x2="140" y2="236"><stop offset="0" stop-color="${shade(shirt, 0.2)}"/><stop offset="1" stop-color="${shade(shirt, -0.12)}"/></linearGradient>
      <linearGradient id="botU" gradientUnits="userSpaceOnUse" x1="60" y1="200" x2="140" y2="292"><stop offset="0" stop-color="${shade(bot, 0.12)}"/><stop offset="1" stop-color="${shade(bot, -0.16)}"/></linearGradient>
      <linearGradient id="furU" gradientUnits="userSpaceOnUse" x1="30" y1="0" x2="170" y2="0"><stop offset="0" stop-color="${shade(fur, 0.1)}"/><stop offset="1" stop-color="${shade(fur, -0.1)}"/></linearGradient></defs>`;
    const U = (shapes, fill) => `<g stroke="${OL}" stroke-width="${lw * 2}" stroke-linejoin="round" stroke-linecap="round" fill="${OL}">${shapes}</g><g fill="${fill}">${shapes}</g>`;

    // legs and feet (behind the clothes)
    s += `<ellipse cx="100" cy="302" rx="50" ry="7" fill="#3a2418" opacity=".16"/>`;
    const legD = x => `M${x - 12},224 L${x - 12},284 Q${x},293 ${x + 12},284 L${x + 12},224 Z`;
    const foot = (x, d) => kind === 'duck'
      ? `<path d="M${x - 2 * d},288 l${-16 * d},12 q${2 * d},4 ${8 * d},2 l${4 * d},-4 l${2 * d},6 q${5 * d},2 ${8 * d},-2 l0,-6 l${6 * d},4 q${5 * d},-2 ${3 * d},-6 Z"/>`
      : `<ellipse cx="${x + 3 * d}" cy="294" rx="17" ry="10"/>`;
    [[85, -1], [115, 1]].forEach(([x, d]) => {
      s += U(`<path d="${legD(x)}"/>`, 'url(#furU)') + U(foot(x, d), kind === 'duck' ? '#ffa53d' : 'url(#furU)');
      if (kind !== 'duck') s += `<ellipse cx="${x + 3 * d}" cy="297" rx="9" ry="4.5" fill="${inner}" opacity=".8"/>`;
    });

    // clothes
    const topH = hoodie ? 222 : 214;
    const topD = `M84,136 Q100,130 116,136 C130,140 140,150 142,166 C144,184 145,200 145,${topH} Q100,${topH + 6} 55,${topH} C55,200 56,184 58,166 C60,150 70,140 84,136 Z`;
    const BOT = {
      shorts: `M56,204 L144,204 C146,222 147,236 148,246 Q126,250 104,247 L100,232 L96,247 Q74,250 52,246 C53,236 54,222 56,204 Z`,
      trousers: `M56,204 L144,204 C145,236 143,262 140,289 Q122,292 104,289 L100,236 L96,289 Q78,292 60,289 C57,262 55,236 56,204 Z`,
      skirt: `M57,204 L143,204 C148,222 151,236 154,250 Q100,256 46,250 C49,236 52,222 57,204 Z`,
    };
    const botD = BOT[O.bottom];
    // arms: the sleeve comes off a rounded shoulder; the arm is one smooth tapered shape with a mitten paw
    const SH = [[80, 148], [120, 148]];
    const P = {
      wait: [[[54, 188], [57, 212]], [[146, 188], [143, 212]]],
      meh: [[[54, 188], [57, 212]], [[168, 178], [148, 204]]],
      grumpy: [[[60, 206], [118, 198]], [[140, 208], [82, 202]]],
      happy: [[[54, 188], [57, 212]], [[172, 150], [164, 104]]],
      wow: [[[32, 150], [44, 104]], [[168, 150], [156, 104]]],
    }[mood];
    const arms = P.map(([C, Pw], k) => {
      const [sx, sy] = SH[k], m0 = Math.hypot(C[0] - sx, C[1] - sy), dx = (C[0] - sx) / m0, dy = (C[1] - sy) / m0;
      const L = hoodie ? 14 : 26, E = [sx + dx * L, sy + dy * L];
      const A = [sx + dx * (hoodie ? 4 : 16), sy + dy * (hoodie ? 4 : 16)];
      const Lp = [], Rp = [];
      for (let n = 0; n <= 14; n++) {
        const t = n / 14, u = 1 - t;
        const x = u * u * A[0] + 2 * u * t * C[0] + t * t * Pw[0], y = u * u * A[1] + 2 * u * t * C[1] + t * t * Pw[1];
        const tx = 2 * u * (C[0] - A[0]) + 2 * t * (Pw[0] - C[0]), ty = 2 * u * (C[1] - A[1]) + 2 * t * (Pw[1] - C[1]), mm = Math.hypot(tx, ty) || 1;
        const w = (hoodie ? 11.5 : 10) - 2.5 * t;
        Lp.push(f(x - ty / mm * w) + ',' + f(y + tx / mm * w)); Rp.unshift(f(x + ty / mm * w) + ',' + f(y - tx / mm * w));
      }
      const ang = f(Math.atan2(Pw[1] - C[1], Pw[0] - C[0]) * 180 / Math.PI);
      return { S: [sx, sy], E, d: [dx, dy], arm: `<path d="M${Lp.join(' L')} L${Rp.join(' L')} Z"/>`,
        paw: `<ellipse cx="${Pw[0]}" cy="${Pw[1]}" rx="11.5" ry="10.5" transform="rotate(${ang} ${Pw[0]} ${Pw[1]})"/>`, P: Pw };
    });
    const sleeve = (a, layer) => `<circle cx="${a.S[0]}" cy="${a.S[1]}" r="13" ${layer === 'o' ? '' : ''}/><path d="M${a.S[0]},${a.S[1]} L${f(a.E[0])},${f(a.E[1])}" stroke-width="${layer === 'o' ? 26 + lw * 2 : 26}" stroke-linecap="butt" stroke="${layer === 'o' ? OL : 'url(#topU)'}" fill="none"/>`;

    if (hoodie) s += U(`<path d="M68,152 C60,126 78,118 100,120 C122,118 140,126 132,152 Z"/>`, shade(shirt, -0.12));     // the hood, behind the neck
    if (!O.tucked && !dress && !O.overalls) s += U(`<path d="${botD}"/>`, 'url(#botU)');
    // the top and its sleeves as one piece (a dress includes its skirt)
    const topShapes = `<path d="${topD}"/>${dress ? `<path d="${botD}"/>` : ''}`;
    s += `<g stroke="${OL}" stroke-width="${lw * 2}" stroke-linejoin="round" fill="${OL}">${topShapes}${arms.map(a => sleeve(a, 'o')).join('')}</g>
      <g fill="url(#topU)">${topShapes}${arms.map(a => sleeve(a, 'f')).join('')}</g>`;
    if (O.stripes) s += `<clipPath id="tc"><path d="${topD}"/></clipPath><g clip-path="url(#tc)" stroke="${shade(shirt, 0.5)}" stroke-width="${mini ? 7 : 6}">${(mini ? [160, 184, 208] : [156, 172, 188, 204]).map(y => `<path d="M40,${y} L160,${y}"/>`).join('')}</g>`;
    if (O.tucked) s += U(`<path d="${botD}"/>`, 'url(#botU)') + `<path d="M57,207 L143,207" stroke="${OL}" stroke-width="6"/><path d="M57,207 L143,207" stroke="#6b4a32" stroke-width="3.4"/><rect x="94" y="202" width="12" height="10" rx="2" fill="#ffd25e" stroke="${OL}" stroke-width="1.6"/>`;
    // outfit details
    if (O.top === 'tee') s += `<path d="M86,137 Q100,148 114,137" fill="none" stroke="${topDark}" stroke-width="5" stroke-linecap="round"/>`;
    if (O.top === 'shirt') s += `<path d="M100,146 L100,202" stroke="${topDark}" stroke-width="2"/>${(mini ? [166, 188] : [160, 176, 192]).map(y => `<circle cx="104" cy="${y}" r="${mini ? 3.4 : 2.6}" fill="${shade(shirt, 0.55)}" stroke="${topDark}" stroke-width="1.3"/>`).join('')}
      <path d="M85,133 L100,145 L89,154 Z M115,133 L100,145 L111,154 Z" fill="${shade(shirt, 0.6)}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`;
    if (hoodie) s += `<path d="M72,194 Q100,190 128,194 L132,216 Q100,220 68,216 Z" fill="${shade(shirt, 0.08)}" stroke="${topDark}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M93,142 L91,166 M107,142 L109,166" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="91" cy="168" r="2.6" fill="#fff"/><circle cx="109" cy="168" r="2.6" fill="#fff"/>`;
    if (dress) s += `<path d="M57,207 Q100,213 143,207" fill="none" stroke="${topDark}" stroke-width="3" stroke-linecap="round"/>
      <path d="M86,136 q4,10 14,8 q10,2 14,-8" fill="#fffaf2" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`;
    if (O.overalls) s += U(`<path d="${botD}"/><path d="M84,170 Q100,167 116,170 L118,210 L82,210 Z"/>`, 'url(#botU)')
      + `<path d="M56,206 Q100,211 144,206" fill="none" stroke="${botDark}" stroke-width="2.4" stroke-dasharray="4 3"/>
      <path d="M93,180 h14 v9 q0,4 -4,4 h-6 q-4,0 -4,-4 Z" fill="none" stroke="${botDark}" stroke-width="2"/>`;
    if (O.apron) s += `<path d="M86,178 Q82,154 90,138 M114,178 Q118,154 110,138" fill="none" stroke="#b9ab9c" stroke-width="6.4" stroke-linecap="round"/><path d="M86,178 Q82,154 90,138 M114,178 Q118,154 110,138" fill="none" stroke="#fffaf2" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M56,206 q-10,-8 -12,2 q4,8 12,-2 M56,207 q-8,6 -6,18 M58,207 q-2,8 2,16" fill="#fffaf2" stroke="#b9ab9c" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
    if (O.apron) s += `<path d="M84,176 L116,176 L118,206 C132,212 136,230 137,246 Q100,252 63,246 C64,230 68,212 82,206 Z" fill="#fffaf2" stroke="#b9ab9c" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M58,207 L82,207 M118,207 L142,207" stroke="#fffaf2" stroke-width="4"/><path d="M90,222 h20 v8 q0,4 -4,4 h-12 q-4,0 -4,-4 Z" fill="none" stroke="#d9cfc2" stroke-width="2"/>`;
    if (!mini && !O.stripes) s += `<path d="M66,160 q-6,22 -6,44" stroke="#fff" stroke-opacity=".28" stroke-width="6" fill="none" stroke-linecap="round" filter="url(#b2)"/>`;
    // arms on top, then the sleeves again over the arm tops, with a soft hem
    arms.forEach(a => {
      if (hoodie) s += U(a.arm, 'url(#topU)') + U(a.paw, 'url(#furU)');
      else s += U(a.arm + a.paw, 'url(#furU)');
      if (!mini) s += `<ellipse cx="${a.P[0] - 3}" cy="${a.P[1] - 4}" rx="4.5" ry="2.6" fill="#fff" opacity=".35"/>`;
    });
    const straps = O.overalls ? `<path d="M88,172 Q87,152 86,138 M112,172 Q113,152 114,138" stroke="${OL}" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M88,172 Q87,152 86,138 M112,172 Q113,152 114,138" stroke="${bot}" stroke-width="4.6" stroke-linecap="round" fill="none"/>
      <circle cx="88" cy="174" r="3" fill="#ffd25e" stroke="${OL}" stroke-width="1.4"/><circle cx="112" cy="174" r="3" fill="#ffd25e" stroke="${OL}" stroke-width="1.4"/>` : '';
    arms.forEach(a => {
      const [dx, dy] = a.d, nx = -dy * 13, ny = dx * 13, B = [a.S[0] + dx * 8, a.S[1] + dy * 8];
      s += `<path d="M${f(B[0])},${f(B[1])} L${f(a.E[0])},${f(a.E[1])}" stroke="url(#topU)" stroke-width="26" stroke-linecap="${hoodie ? 'round' : 'butt'}"/>`;
      if (!hoodie) s += `<path d="M${f(a.E[0] + nx)},${f(a.E[1] + ny)} Q${f(a.E[0] + dx * 5)},${f(a.E[1] + dy * 5)} ${f(a.E[0] - nx)},${f(a.E[1] - ny)}" fill="none" stroke="${OL}" stroke-width="${lw}" stroke-linecap="round"/>`;
    });
    s += straps;

    // ears / head shapes behind the head
    switch (kind) {
      case 'bunny': {
        const ear = (bx, a, len) => `<g transform="rotate(${a} ${bx} ${hy - 28})"><path d="M${bx - 11},${hy - 24} C${bx - 16},${hy - 60} ${bx - 12},${hy - 28 - len} ${bx},${hy - 28 - len} C${bx + 12},${hy - 28 - len} ${bx + 16},${hy - 60} ${bx + 11},${hy - 24} Z" fill="url(#fur)" ${st}/>
          <path d="M${bx - 5},${hy - 34} C${bx - 8},${hy - 62} ${bx - 6},${hy - 18 - len} ${bx},${hy - 18 - len} C${bx + 6},${hy - 18 - len} ${bx + 8},${hy - 62} ${bx + 5},${hy - 34} Z" fill="url(#inner)"/></g>`;
        s += ear(hx - 20, -10, 78) + ear(hx + 20, 16, 72);
        break;
      }
      case 'bear':
        s += [-1, 1].map(d => `<circle cx="${hx + 36 * d}" cy="${hy - 36}" r="16" fill="url(#fur)" ${st}/><circle cx="${hx + 36 * d}" cy="${hy - 35}" r="8.5" fill="url(#inner)"/>`).join('');
        break;
      case 'mouse':
        s += [-1, 1].map(d => `<circle cx="${hx + 42 * d}" cy="${hy - 34}" r="25" fill="url(#fur)" ${st}/><circle cx="${hx + 42 * d}" cy="${hy - 32}" r="15" fill="url(#inner)"/>`).join('');
        break;
      case 'cat': case 'fox': {
        const t = kind === 'fox' ? 1.3 : 1;
        s += [-1, 1].map(d => `<path d="M${hx + 42 * d},${hy - 6} Q${hx + 48 * d},${hy - 40 * t} ${hx + 38 * d},${hy - 62 * t} Q${hx + 22 * d},${hy - 54 * t} ${hx + 8 * d},${hy - 40} Z" fill="url(#fur)" ${st}/>
          <path d="M${hx + 36 * d},${hy - 22} Q${hx + 39 * d},${hy - 42 * t} ${hx + 35 * d},${hy - 52 * t} Q${hx + 24 * d},${hy - 46 * t} ${hx + 16 * d},${hy - 38} Z" fill="url(#inner)"/>
          ${kind === 'fox' ? `<path d="M${hx + 38 * d},${hy - 62 * t} Q${hx + 42 * d},${hy - 54 * t} ${hx + 41 * d},${hy - 48 * t} Q${hx + 32 * d},${hy - 52 * t} ${hx + 30 * d},${hy - 57 * t} Z" fill="#4a3035"/>` : `<path d="M${hx + 30 * d},${hy - 46} l${3 * d},-8 M${hx + 26 * d},${hy - 44} l${1 * d},-7" stroke="${shade(inner, 0.4)}" stroke-width="1.6" stroke-linecap="round"/>`}`).join('');
        break;
      }
      case 'pig':
        s += [-1, 1].map(d => `<path d="M${hx + 22 * d},${hy - 34} Q${hx + 46 * d},${hy - 58} ${hx + 50 * d},${hy - 34} Q${hx + 50 * d},${hy - 18} ${hx + 38 * d},${hy - 14} Z" fill="url(#inner)" ${st}/>`).join('');
        break;
      case 'frog':
        s += [-1, 1].map(d => `<circle cx="${hx + 25 * d}" cy="${hy - 34}" r="20" fill="url(#fur)" ${st}/>`).join('');
        break;
      case 'duck':
        s += `<path d="M96,58 C88,40 96,30 104,34 C100,40 108,40 110,34 C116,40 110,52 104,58 Z" fill="url(#fur)" ${st}/>`;
        break;
    }

    // head (with a soft shadow on the collar under the chin)
    const ry = kind === 'frog' ? 36 : 42;
    s += `<ellipse cx="${hx}" cy="${hy + ry - 2}" rx="32" ry="9" fill="#3a2418" opacity=".22" filter="url(#b2)"/>
      <ellipse cx="${hx}" cy="${hy}" rx="46" ry="${ry}" fill="url(#fur)" ${st}/>
      <ellipse cx="${hx - 16}" cy="${hy - 22}" rx="16" ry="7" fill="#fff" opacity=".3" filter="url(#soft)"/>`;
    // face markings
    if (kind === 'fox') s += `<path d="M${hx - 45},${hy + 4} Q${hx - 22},${hy + 2} ${hx - 6},${hy + 14} Q${hx},${hy + 6} ${hx + 6},${hy + 14} Q${hx + 22},${hy + 2} ${hx + 45},${hy + 4} Q${hx + 38},${hy + 36} ${hx},${hy + 41} Q${hx - 38},${hy + 36} ${hx - 45},${hy + 4} Z" fill="url(#muz)"/>`;
    if (kind === 'cat' && c.name !== 'Mochi') s += `<path d="M${hx - 8},${hy - 41} l3,10 M${hx},${hy - 42} l0,11 M${hx + 8},${hy - 41} l-3,10" stroke="${furDark}" stroke-width="3" stroke-linecap="round"/>`;
    if (kind === 'bunny' || kind === 'mouse' || kind === 'cat' || kind === 'bear') {
      const big = kind === 'bear';
      s += `<ellipse cx="${hx}" cy="${hy + (big ? 20 : 19)}" rx="${big ? 22 : 18}" ry="${big ? 15 : 12}" fill="url(#muz)" stroke="#cdbfa8" stroke-width="1.8"/>`;
    }
    if (kind === 'duck') s += `<ellipse cx="${hx}" cy="${hy + 22}" rx="32" ry="16" fill="${shade(fur, 0.35)}" opacity=".6" filter="url(#b2)"/>`;

    // eyes
    const frog = kind === 'frog';
    const ex = frog ? 25 : 18, ey = frog ? hy - 36 : hy - 2, er = frog ? 6.5 : 5;
    if (frog) s += [-1, 1].map(d => `<circle cx="${hx + ex * d}" cy="${ey}" r="12" fill="#fffdf6" stroke="${OL}" stroke-width="2"/>`).join('');
    const eye = (x, y, r, mood) => {
      if (mood === 'happy') return `<path d="M${x - r * 1.3},${y + 1.5} q${r * 1.3},${-r * 1.8} ${r * 2.6},0" stroke="#1d1715" stroke-width="3.4" stroke-linecap="round" fill="none"/>`;
      let e = `<circle cx="${x}" cy="${y}" r="${mood === 'wow' ? r * 1.3 : r}" fill="#1d1715"/>`;
      if (mood === 'wow') e += `<path d="M${x + 1},${y - r * 1.05} l1.1,2.2 2.3,.3 -1.7,1.6 .4,2.3 -2.1,-1.1 -2.1,1.1 .4,-2.3 -1.7,-1.6 2.3,-.3Z" fill="#fff"/><circle cx="${x - r * 0.5}" cy="${y + r * 0.5}" r="1.2" fill="#fff" opacity=".85"/>`;
      else e += `<circle cx="${x + r * 0.35}" cy="${y - r * 0.38}" r="${f(r * 0.32)}" fill="#fff"/>`;
      if (mood === 'meh') e += `<path d="M${x - r - 2},${y - 1} Q${x},${y - r * 1.8} ${x + r + 2},${y - 1} L${x + r + 2},${y - r - 4} L${x - r - 2},${y - r - 4} Z" fill="${frog ? '#fffdf6' : fur}"/><path d="M${x - r - 1},${y - 0.5} L${x + r + 1},${y - 0.5}" stroke="#1d1715" stroke-width="2.2" stroke-linecap="round"/>`;
      return e;
    };
    s += eye(hx - ex, ey, er, mood) + eye(hx + ex, ey, er, mood);

    // brows: where most of the feeling shows
    if (!frog) {
      const by = hy - 15;
      const B = (x1, y1, x2, y2) => `<path d="M${x1},${y1} Q${(x1 + x2) / 2},${Math.min(y1, y2) - 3} ${x2},${y2}" stroke="${brow}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
      if (mood === 'grumpy') s += kind === 'duck' ? B(hx - 25, by - 4, hx - 11, by) + B(hx + 11, by, hx + 25, by - 4) : B(hx - 26, by - 6, hx - 10, by + 2) + B(hx + 10, by + 2, hx + 26, by - 6);
      else if (mood === 'meh') s += B(hx - 26, by + 1, hx - 11, by - 1) + B(hx + 11, by - 3, hx + 26, by - 1);
      else if (mood === 'wow') s += B(hx - 26, by - 6, hx - 11, by - 9) + B(hx + 11, by - 9, hx + 26, by - 6);
      else s += B(hx - 25, by - 2, hx - 11, by - 4) + B(hx + 11, by - 4, hx + 25, by - 2);
    }
    // cheeks
    s += [-1, 1].map(d => `<ellipse cx="${hx + 30 * d}" cy="${hy + 14}" rx="9" ry="5.5" fill="${mood === 'grumpy' ? '#ff6b6b' : '#ff8fab'}" opacity="${mood === 'happy' || mood === 'wow' ? 0.7 : 0.45}" filter="url(#b2)"/>`).join('');

    // nose / snout / beak
    const ny = hy + 12;
    if (kind === 'duck') {
      s += `<path d="M${hx - 20},${ny + 4} Q${hx},${ny - 6} ${hx + 20},${ny + 4} Q${hx},${ny + 12} ${hx - 20},${ny + 4} Z" fill="#ffa53d" stroke="#b86a1c" stroke-width="2.2" stroke-linejoin="round"/>
        <ellipse cx="${hx - 5}" cy="${ny + 1}" rx="6" ry="2" fill="#fff" opacity=".55"/><circle cx="${hx - 5}" cy="${ny + 2}" r="1.3" fill="#8a4a14"/><circle cx="${hx + 5}" cy="${ny + 2}" r="1.3" fill="#8a4a14"/>`;
      if (mood === 'happy' || mood === 'wow') s += `<path d="M${hx - 14},${ny + 8} Q${hx},${ny + 22} ${hx + 14},${ny + 8} Z" fill="#e8822a" stroke="#b86a1c" stroke-width="2" stroke-linejoin="round"/>`;
      else if (mood === 'grumpy') s += `<path d="M${hx - 9},${ny + 8} Q${hx},${ny + 4} ${hx + 9},${ny + 8} Q${hx},${ny + 15} ${hx - 9},${ny + 8} Z" fill="#e8822a" stroke="#b86a1c" stroke-width="2" stroke-linejoin="round"/>`
        + [-1, 1].map(d => `<circle cx="${hx + 29 * d}" cy="${hy + 12}" r="10" fill="${shade(fur, 0.15)}" stroke="${OL}" stroke-width="1.6" stroke-opacity=".35"/>`).join('');
    } else if (kind === 'pig') {
      s += `<ellipse cx="${hx}" cy="${ny + 4}" rx="15" ry="10" fill="url(#inner)" stroke="${OL}" stroke-width="2.2"/><ellipse cx="${hx - 5}" cy="${ny + 4}" rx="2.6" ry="4" fill="#b0506a"/><ellipse cx="${hx + 5}" cy="${ny + 4}" rx="2.6" ry="4" fill="#b0506a"/><ellipse cx="${hx - 4}" cy="${ny - 1}" rx="5" ry="1.8" fill="#fff" opacity=".5"/>`;
    } else if (!frog) {
      const pink = ['bunny', 'mouse', 'cat'].includes(kind);
      s += `<path d="M${hx - 6},${ny} q6,-3 12,0 q0,6 -6,8 q-6,-2 -6,-8Z" fill="${pink ? '#f58aa5' : '#1f1a17'}" stroke="${pink ? '#c4647e' : '#1f1a17'}" stroke-width="1.4" stroke-linejoin="round"/><ellipse cx="${hx - 1.5}" cy="${ny + 1}" rx="2.4" ry="1.1" fill="#fff" opacity=".65"/>`;
      if (kind === 'cat' || kind === 'mouse') s += [-1, 1].map(d => `<path d="M${hx + 14 * d},${ny + 6} l${16 * d},-3 M${hx + 14 * d},${ny + 10} l${16 * d},2" stroke="#b8a78c" stroke-width="1.5" stroke-linecap="round"/>`).join('');
    }

    // mouth
    if (kind !== 'duck') {
      const my = kind === 'pig' ? hy + 26 : frog ? hy + 10 : hy + 23, w = frog ? 16 : 9;
      const ms = `stroke="#5a3d3a" stroke-width="2.6" stroke-linecap="round" fill="none"`;
      if (mood === 'happy') s += `<path d="M${hx - w - 2},${my - 2} Q${hx},${my + 16} ${hx + w + 2},${my - 2} Z" fill="#7a2f3a" stroke="#5a3d3a" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="${hx}" cy="${my + 7}" rx="${w * 0.5}" ry="3" fill="#ff8fab"/>${kind === 'bunny' ? `<rect x="${hx - 4}" y="${my - 2}" width="8" height="5" rx="1.5" fill="#fff"/>` : ''}`;
      else if (mood === 'wow') s += `<ellipse cx="${hx}" cy="${my + 4}" rx="${w * 0.62}" ry="8" fill="#7a2f3a" stroke="#5a3d3a" stroke-width="2.2"/><ellipse cx="${hx}" cy="${my + 8}" rx="${w * 0.4}" ry="3" fill="#ff8fab"/>`;
      else if (mood === 'grumpy') s += `<path d="M${hx - w},${my + 6} Q${hx},${my - 4} ${hx + w},${my + 6}" ${ms}/>`;
      else if (mood === 'meh') s += `<path d="M${hx - w + 2},${my + 3} L${hx + w - 1},${my + 1}" ${ms}/>`;
      else s += kind === 'cat' || kind === 'bunny' || kind === 'mouse' || kind === 'bear'
        ? `<path d="M${hx},${my - 4} v3 M${hx - w},${my} q${w / 2},${5} ${w},0 q${w / 2},5 ${w},0" ${ms}/>`
        : `<path d="M${hx - w},${my} Q${hx},${my + 9} ${hx + w},${my}" ${ms}/>`;
    }

    // little extras that sell the mood
    if (mood === 'grumpy') s += `<g transform="translate(${hx + 50} ${hy - 30})"><path d="M-10,4 a6,6 0 0 1 4,-10 a7,7 0 0 1 12,0 a6,6 0 0 1 4,10 Z" fill="#fff" stroke="#b9aaa0" stroke-width="2"/><path d="M-16,10 l-6,4 M-14,2 l-7,0" stroke="#b9aaa0" stroke-width="2.4" stroke-linecap="round"/></g>`;
    if (mood === 'meh') s += `<path d="M${hx + 44},${hy - 18} q6,9 0,13 q-6,-4 0,-13Z" fill="#9fd8ff" stroke="#5a9fd0" stroke-width="1.6"/>`;
    if (mood === 'wow') s += [[34, 40, 7], [170, 52, 6], [160, 18, 4]].map(([x, y, r]) => `<path d="M${x},${y - r} Q${x},${y} ${x + r},${y} Q${x},${y} ${x},${y + r} Q${x},${y} ${x - r},${y} Q${x},${y} ${x},${y - r}Z" fill="#ffd25e" stroke="#c9862a" stroke-width="1.2"/>`).join('');
    if (mood === 'happy') s += `<path d="M184,86 q8,4 10,12 M186,112 q8,0 12,6" stroke="${OL}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".55"/>`;
    if (mood === 'happy') s += `<path d="M160,40 c-5,-8 -15,-2 -8,6 l8,8 8,-8 c7,-8 -3,-14 -8,-6Z" fill="#ff8fab" stroke="#c4647e" stroke-width="1.6"/>`;
    return svg(200, 340, '0 -30 200 340', s);
  };

  // A cozy armchair, 200 x 200 in the customer's frame (head at 100, 100). Tufted back, rolled arms,
  // a plump cushion and little wooden feet. part: 'back' (behind the customer), 'front', or 'whole'.
  ART2.chair = function (part = 'whole', col = '#e8706a') {
    // A club armchair, seen a little from above and to the side: a tall padded back, two padded arms
    // (lower than the back) running front to back along the seat with flat tops, a thick seat cushion
    // between them, a pleated skirt and short tapered legs.
    const light = shade(col, 0.3), mid = shade(col, 0.08), dark = shade(col, -0.2), darker = shade(col, -0.34);
    const g = (id, a, b, x1, y1, x2, y2) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
    const defs = `<defs>${g('bk', shade(col, 0.14), shade(col, -0.12), 0, 50, 0, 190)}${g('tp', light, mid, 0, 120, 0, 156)}${g('fr', mid, dark, 0, 150, 0, 246)}
      ${g('st', shade(col, 0.24), shade(col, 0.02), 0, 176, 0, 200)}${g('sf', mid, shade(col, -0.1), 0, 196, 0, 226)}
      <radialGradient id="bp" gradientUnits="userSpaceOnUse" cx="96" cy="100" r="80"><stop offset="0" stop-color="${shade(col, 0.16)}"/><stop offset="1" stop-color="${shade(col, -0.06)}"/></radialGradient>${blur('cs2', 5)}</defs>`;
    const S = `stroke="${OL}" stroke-width="3" stroke-linejoin="round"`;
    const leg = x => `<path d="M${x - 6},240 L${x + 6},240 L${x + 3},258 Q${x},260 ${x - 3},258 Z" fill="#9a6338" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>`;
    const tuft = [[70, 84], [100, 78], [130, 84], [84, 116], [116, 116]];
    let b = [18, 44, 152, 178].map(leg).join('');
    // the back: right side, top edge, then the padded front with buttons and creases
    b += `<path d="M166,80 L174,70 L174,176 L166,184 Z" fill="${darker}" ${S}/>
      <path d="M36,80 C36,58 52,46 100,46 C148,46 166,58 166,80 L174,70 C174,48 158,36 108,36 C58,36 42,48 42,70 Z" fill="url(#tp)" ${S}/>
      <path d="M36,186 L36,80 C36,58 52,46 100,46 C148,46 166,58 166,80 L166,186 Z" fill="url(#bk)" ${S}/>
      <path d="M44,182 L44,84 C44,64 60,56 100,56 C140,56 158,64 158,84 L158,182 Z" fill="url(#bp)" opacity=".9"/>
      ${tuft.map(([x, y]) => `<path d="M${x - 10},${y - 6} Q${x},${y + 2} ${x + 10},${y - 6}" stroke="${dark}" stroke-width="1.6" fill="none" opacity=".6"/><circle cx="${x}" cy="${y}" r="3.6" fill="${dark}" stroke="${darker}" stroke-width="1"/><circle cx="${x - 1}" cy="${y - 1}" r="1.3" fill="${light}"/>`).join('')}
      <ellipse cx="72" cy="66" rx="22" ry="7" fill="#fff" opacity=".3" filter="url(#cs2)"/>`;
    // left arm's inner side (facing the seat), the seat cushion, the skirt
    b += `<path d="M50,152 L58,128 L58,214 L50,236 Z" fill="${dark}" ${S}/>
      <path d="M50,198 L58,178 L146,178 L144,198 Z" fill="url(#st)" ${S}/>
      <path d="M50,198 L144,198 L144,224 Q97,229 50,224 Z" fill="url(#sf)" ${S}/>
      <path d="M53,203 Q97,206 141,203" fill="none" stroke="${dark}" stroke-width="2" stroke-dasharray="4 3" opacity=".8"/>
      <path d="M62,186 Q100,182 138,186" fill="none" stroke="#fff" stroke-width="2.4" opacity=".45" stroke-linecap="round"/>
      <path d="M50,224 Q97,229 144,224 L144,242 L50,242 Z" fill="${dark}" ${S}/>
      ${[66, 82, 98, 114, 130].map(x => `<path d="M${x},229 L${x},242" stroke="${darker}" stroke-width="1.6" opacity=".6"/>`).join('')}`;
    // the two arms: a flat padded top you could rest an arm on, a rolled front, the outer side on the right
    const armTop = x => `<path d="M${x},152 C${x - 1},142 ${x + 4},130 ${x + 12},128 L${x + 46},128 C${x + 50},130 ${x + 48},144 ${x + 40},152 Z" fill="url(#tp)" ${S}/>
      <path d="M${x + 10},140 L${x + 42},139" stroke="#fff" stroke-width="2.6" opacity=".45" stroke-linecap="round"/>`;
    const armFront = x => `<path d="M${x},160 C${x},154 ${x + 4},151 ${x + 10},151 L${x + 30},151 C${x + 36},151 ${x + 40},154 ${x + 40},160 L${x + 40},244 L${x},244 Z" fill="url(#fr)" ${S}/>
      <path d="M${x + 4},162 Q${x + 20},156 ${x + 36},162" fill="none" stroke="${light}" stroke-width="2.4" opacity=".7" stroke-linecap="round"/>
      <path d="M${x + 8},200 q2,16 0,34" fill="none" stroke="${darker}" stroke-width="1.8" opacity=".4" stroke-linecap="round"/>`;
    b += armTop(10) + armFront(10);
    b += `<path d="M184,152 L192,128 L192,224 L184,244 Z" fill="${darker}" ${S}/>` + armTop(144) + armFront(144);
    return svg(200, 340, '0 -30 200 340', defs + `<g transform="translate(-2 42)">${b}</g>`);
  };

  // The food critic's beret and monocle, laid on a customer (same frame).
  ART2.critic = () => svg(200, 340, '0 -30 200 340', `<defs><radialGradient id="b" cx="40%" cy="30%" r="70%"><stop offset="0" stop-color="#4a4250"/><stop offset="1" stop-color="#1f1a24"/></radialGradient></defs>
    <g transform="translate(0 4)"><g transform="rotate(-12 92 46)"><ellipse cx="92" cy="50" rx="50" ry="17" fill="url(#b)" stroke="#120e16" stroke-width="2.6"/><circle cx="92" cy="33" r="5" fill="#2f2a33" stroke="#120e16" stroke-width="2"/><ellipse cx="76" cy="44" rx="18" ry="4" fill="#fff" opacity=".15"/></g>
    <circle cx="118" cy="94" r="12" fill="#fff" fill-opacity=".2" stroke="#c9a227" stroke-width="3.2"/><path d="M128,102 q10,18 -2,36" stroke="#c9a227" stroke-width="1.8" fill="none"/></g>`);

  // =====================================================================
  // Toppings, 40 x 40 around (0, 0). Outlined like Rory.
  // =====================================================================
  const TOP = {
    pepperoni: `<defs><radialGradient id="g" cx="36%" cy="32%" r="72%"><stop offset="0" stop-color="#f27a62"/><stop offset=".6" stop-color="#d8402f"/><stop offset="1" stop-color="#a62a1f"/></radialGradient></defs>
      <circle r="15" fill="url(#g)" stroke="#7c1d14" stroke-width="2"/>
      <circle r="11.5" fill="none" stroke="#f08a72" stroke-opacity=".45" stroke-width="1.6"/>
      ${[[-6, -3, 2.2], [4, -7, 1.8], [7, 3, 2.3], [-3, 7, 2], [-8, 5, 1.5], [1, 1, 1.5]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.75}" fill="#f6a493" opacity=".85"/>`).join('')}
      <ellipse cx="-5" cy="-8" rx="5.5" ry="2.4" fill="#fff" opacity=".55" transform="rotate(-28 -5 -8)"/>`,
    mushroom: `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8eddc"/><stop offset="1" stop-color="#dcc29e"/></linearGradient><linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c98f5f"/><stop offset="1" stop-color="#a06a40"/></linearGradient></defs>
      <path d="M-15,2 C-15,-10 -8,-15 0,-15 C8,-15 15,-10 15,2 Z" fill="url(#c)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M-15,2 C-10,5 -7,3 -5.5,3 L-6,12 C-6,15.5 6,15.5 6,12 L5.5,3 C7,3 10,5 15,2 C10,0 -10,0 -15,2Z" fill="url(#g)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
      ${[-11, -8, -5, 5, 8, 11].map(x => `<path d="M${x},2.6 l${x < 0 ? 0.6 : -0.6},2" stroke="#c39e74" stroke-width="1"/>`).join('')}
      <ellipse cx="-5" cy="-9" rx="5" ry="2.2" fill="#fff" opacity=".45"/>`,
    olive: `<defs><radialGradient id="g" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#6e6178"/><stop offset=".55" stop-color="#3a3242"/><stop offset="1" stop-color="#211b27"/></radialGradient></defs>
      <path d="M0,-12 A12,12 0 1 1 0,12 A12,12 0 1 1 0,-12Z M0,-4.6 A4.6,4.6 0 1 0 0,4.6 A4.6,4.6 0 1 0 0,-4.6Z" fill="url(#g)" fill-rule="evenodd" stroke="#120e16" stroke-width="2"/>
      <circle r="5.8" fill="none" stroke="#8a7d93" stroke-opacity=".7" stroke-width="1.2"/>
      <path d="M-8.4,-3 A9,9 0 0 1 -2,-8.8" stroke="#fff" stroke-opacity=".7" stroke-width="2.2" stroke-linecap="round" fill="none"/>`,
    // a real bell-pepper ring: three lobes, a pale inner wall and a couple of seeds
    pepper: (() => {
      const P = k => { let d = ''; for (let i = 0; i <= 36; i++) { const a = i / 36 * Math.PI * 2 - Math.PI / 2, r = k * (1 + 0.07 * Math.cos(4 * a + 0.4)); d += (i ? 'L' : 'M') + f(Math.cos(a) * r * 1.06) + ',' + f(Math.sin(a) * r * 0.92); } return d + 'Z'; };
      return `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6fcf5e"/><stop offset=".55" stop-color="#3a9e3e"/><stop offset="1" stop-color="#26772c"/></linearGradient></defs>
        <path d="${P(14.5)} ${P(9.5)}" fill="url(#g)" fill-rule="evenodd" stroke="#1d5a23" stroke-width="2" stroke-linejoin="round"/>
        <path d="${P(10.2)}" fill="none" stroke="#c8efb4" stroke-width="2"/>
        <ellipse cx="3" cy="2" rx="1.6" ry="2.4" fill="#f4f0c8" transform="rotate(20 3 2)"/><ellipse cx="-3" cy="4" rx="1.4" ry="2.2" fill="#f4f0c8" transform="rotate(-30 -3 4)"/>
        <path d="M-10,-6 A12,12 0 0 1 -3,-12" stroke="#fff" stroke-opacity=".75" stroke-width="2" stroke-linecap="round" fill="none"/>`;
    })(),
    // a chunky pineapple wedge with its rind along the top
    pineapple: `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2a8"/><stop offset=".55" stop-color="#ffd44f"/><stop offset="1" stop-color="#f2ae2c"/></linearGradient></defs>
      <path d="M-14,-6 Q0,-13 14,-6 L3,13 Q0,15.5 -3,13 Z" fill="url(#g)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M-14,-6 Q0,-13 14,-6 L12.4,-2.6 Q0,-9 -12.4,-2.6 Z" fill="#d9952a" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M-6,-1 L0,11 M6,-1 L0,11 M0,-3 L0,11" stroke="#e8a52a" stroke-opacity=".6" stroke-width="1.2"/>
      <ellipse cx="-4" cy="0" rx="3.2" ry="1.6" fill="#fff" opacity=".6"/>`,
    basil: `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6fd277"/><stop offset=".5" stop-color="#2f8f47"/><stop offset="1" stop-color="#1f6b35"/></linearGradient></defs>
      <path d="M-14,0 C-10,-9 4,-12 15,0 C4,12 -10,9 -14,0Z" fill="url(#g)" stroke="#164a24" stroke-width="2" stroke-linejoin="round"/>
      <path d="M-14,0 Q0,-0.8 13,0" stroke="#b0ecaa" stroke-opacity=".85" stroke-width="1.3" fill="none"/>
      ${[-7, -1, 5].map(x => `<path d="M${x},-0.4 q3,-3 6,-4 M${x},0.4 q3,3 6,4" stroke="#b0ecaa" stroke-opacity=".6" stroke-width=".9" fill="none"/>`).join('')}
      <path d="M-14,0 L-18,1.5" stroke="#164a24" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse cx="-3" cy="-5" rx="6" ry="1.6" fill="#fff" opacity=".4" transform="rotate(-8 -3 -5)"/>`,
  };
  ART2.topping = id => svg(64, 64, '-20 -20 40 40', TOP[id]);
  ART2.toppingBody = id => TOP[id];

  // =====================================================================
  // Ovens, 176 x 140 (body 0..128). The pizza window is x 18..158, y 42..112 in every tier.
  // =====================================================================
  ART2.oven = function (tier) {
    const T = [
      { body: '#ef6f5e', trim: '#f7e9d7', name: 'cozy' },
      { body: '#c9774f', trim: '#e9d2b4', name: 'brick' },
      { body: '#7fc8c0', trim: '#e8eef2', name: 'super' },
    ][Math.min(2, tier)];
    let deco = '';
    if (tier === 1) {
      // bricks across the face, around the window
      for (let r = 0; r < 7; r++) for (let c = -1; c < 9; c++) {
        const x = c * 22 + (r % 2 ? 11 : 0) + 2, y = 4 + r * 18;
        deco += `<rect x="${x}" y="${y}" width="20" height="16" rx="3" fill="${r % 3 === 1 && c % 3 === 0 ? '#b8643e' : '#d38759'}" stroke="#a5583a" stroke-width="1.2"/>`;
      }
      deco = `<g clip-path="url(#bodyClip)">${deco}</g>`;
    }
    if (tier === 2) deco = [12, 164].map(x => [14, 116].map(y => `<circle cx="${x}" cy="${y}" r="3.2" fill="#f4f8fa" stroke="${OL}" stroke-width="1.2"/>`).join('')).join('')
      + `<rect x="112" y="10" width="44" height="18" rx="5" fill="#24343a" stroke="${OL}" stroke-width="1.6"/><path d="M118,19 h6 M127,19 h6 M136,19 h6 M145,19 h6" stroke="#6ff2d8" stroke-width="3" stroke-linecap="round"/>`;
    const dials = tier === 2 ? '' : `<rect x="110" y="11" width="46" height="16" rx="8" fill="${T.trim}" stroke="${OL}" stroke-width="1.8"/><circle cx="122" cy="19" r="3" fill="#e0483e"/><circle cx="134" cy="19" r="3" fill="#ffc94d"/><circle cx="146" cy="19" r="3" fill="#7bd3b6"/>`;
    return svg(176, 140, '0 0 176 140', `<defs>
        ${lin('body', T.body, 0.22, -0.2)}
        <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#523838"/><stop offset="1" stop-color="#1e1414"/></linearGradient>
        <radialGradient id="glow" cx="50%" cy="100%" r="80%"><stop offset="0" stop-color="#ff9a4a" stop-opacity=".5"/><stop offset="1" stop-color="#ff9a4a" stop-opacity="0"/></radialGradient>
        <linearGradient id="chrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#c9d2da"/><stop offset="1" stop-color="#8b97a3"/></linearGradient>
        <clipPath id="bodyClip"><rect x="0" y="0" width="176" height="128" rx="24"/></clipPath>
        ${blur('soft', 4)}
      </defs>
      <ellipse cx="88" cy="134" rx="80" ry="6" fill="#5a3020" opacity=".18"/>
      <rect x="18" y="122" width="22" height="14" rx="5" fill="${shade(T.body, -0.35)}" stroke="${OL}" stroke-width="2.4"/>
      <rect x="136" y="122" width="22" height="14" rx="5" fill="${shade(T.body, -0.35)}" stroke="${OL}" stroke-width="2.4"/>
      <rect x="1.5" y="1.5" width="173" height="125" rx="24" fill="url(#body)"/>
      ${deco}
      <rect x="1.5" y="1.5" width="173" height="125" rx="24" fill="none" stroke="${OL}" stroke-width="3"/>
      <ellipse cx="42" cy="14" rx="30" ry="6" fill="#fff" opacity=".3" filter="url(#soft)"/>
      <circle cx="24" cy="19" r="8.5" fill="${T.trim}" stroke="${OL}" stroke-width="2"/><path d="M24,19 l0,-5.5" stroke="${OL}" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="48" cy="19" r="8.5" fill="${T.trim}" stroke="${OL}" stroke-width="2"/><path d="M48,19 l4,-4" stroke="${OL}" stroke-width="2.4" stroke-linecap="round"/>
      ${dials}
      <rect x="12" y="35" width="152" height="84" rx="16" fill="${shade(T.body, -0.42)}" stroke="${OL}" stroke-width="2.4"/>
      <rect x="18" y="42" width="140" height="70" rx="11" fill="url(#glass)"/>
      <rect x="18" y="42" width="140" height="70" rx="11" fill="url(#glow)"/>
      <path d="M26,104 h124" stroke="#8a4a32" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>
      <path d="M28,50 q34,-6 66,0" stroke="#fff" stroke-opacity=".28" stroke-width="3.5" stroke-linecap="round" fill="none"/>
      <rect x="58" y="29" width="60" height="7" rx="3.5" fill="url(#chrome)" stroke="${OL}" stroke-width="1.6"/>
      ${tier === 1 ? `<path d="M88,122 q-8,-6 -3,-13 q2,4 5,2 q3,5 -2,11Z" fill="#ffb347" stroke="${OL}" stroke-width="1.4"/>` : ''}`);
  };

  // =====================================================================
  // Dough maker, 150 x 104 (body 0..96). Dough sits at (69, 54); the gauge at (127, 22).
  // =====================================================================
  ART2.maker = () => svg(150, 104, '0 0 150 104', `<defs>
      ${lin('b', '#8fd3bd', 0.25, -0.2)}
      <radialGradient id="plate" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e3efe9"/></radialGradient>
      ${blur('soft', 3)}
    </defs>
    <ellipse cx="75" cy="100" rx="70" ry="5" fill="#2f5d4e" opacity=".18"/>
    <rect x="1.5" y="1.5" width="147" height="93" rx="20" fill="url(#b)" stroke="${OL}" stroke-width="3"/>
    <ellipse cx="38" cy="12" rx="26" ry="5" fill="#fff" opacity=".35" filter="url(#soft)"/>
    <ellipse cx="69" cy="57" rx="55" ry="31" fill="#4f9a82" stroke="${OL}" stroke-width="2.2"/>
    <ellipse cx="69" cy="54" rx="50" ry="27" fill="url(#plate)" stroke="#9cc9b9" stroke-width="1.6"/>
    ${[[40, 46], [92, 62], [58, 70], [96, 44], [48, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#fff8e6"/>`).join('')}
    <circle cx="127" cy="22" r="16.5" fill="#fffdf8" stroke="${OL}" stroke-width="2.4"/>
    <circle cx="127" cy="22" r="12" fill="none" stroke="#d7ece3" stroke-width="1.4" stroke-dasharray="2 3"/>
    <circle cx="137" cy="70" r="5.5" fill="#ffd166" stroke="${OL}" stroke-width="1.8"/><circle cx="137" cy="84" r="5.5" fill="#ef6f5e" stroke="${OL}" stroke-width="1.8"/>
    <path d="M10,86 h118" stroke="#5fae95" stroke-width="2" opacity=".6"/>`);

  // =====================================================================
  // Topping table, 226 x 132. The cutting board is centred at (58, 54).
  // =====================================================================
  ART2.table = () => {
    let planks = '';
    for (let x = 30; x < 220; x += 42) planks += `<path d="M${x},4 v104" stroke="#b5733c" stroke-width="1.6" opacity=".5"/>`;
    const R = rng(9); let knots = '';
    for (let i = 0; i < 6; i++) knots += `<ellipse cx="${f(110 + R() * 110)}" cy="${f(14 + R() * 86)}" rx="${f(3 + R() * 3)}" ry="1.4" fill="#c58448" opacity=".55"/>`;
    return svg(226, 132, '0 0 226 132', `<defs>
      ${lin('top', '#eeb57a', 0.15, -0.12)}${lin('front', '#c2834b', 0.05, -0.2)}
      <radialGradient id="board" cx="42%" cy="38%" r="62%"><stop offset="0" stop-color="#f6d9a8"/><stop offset="1" stop-color="#dfb27a"/></radialGradient>
      ${blur('soft', 3)}
    </defs>
    <ellipse cx="113" cy="128" rx="108" ry="5" fill="#5a3020" opacity=".18"/>
    <rect x="1.5" y="12" width="223" height="114" rx="18" fill="url(#front)" stroke="${OL}" stroke-width="3"/>
    <rect x="1.5" y="1.5" width="223" height="107" rx="18" fill="url(#top)" stroke="${OL}" stroke-width="3"/>
    ${planks}${knots}
    <rect x="12" y="6" width="200" height="7" rx="3.5" fill="#fff" opacity=".3"/>
    <circle cx="58" cy="58" r="48" fill="#a86f3d" opacity=".35"/>
    <path d="M102,48 h12 a6,6 0 0 1 0,12 h-12 Z" fill="#d6a56c" stroke="${OL}" stroke-width="2"/>
    <circle cx="58" cy="54" r="47" fill="url(#board)" stroke="${OL}" stroke-width="2.4"/>
    <circle cx="58" cy="54" r="40" fill="none" stroke="#c99a62" stroke-width="1.2" opacity=".6"/>
    <path d="M24,38 a40,40 0 0 1 30,-22" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round" fill="none"/>`);
  };

  // A topping tub: a little ceramic bowl the topping sits in.
  ART2.bin = (w, h) => svg(w, h + 4, `0 0 ${w} ${h + 4}`, `<defs>
      <linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e4ecf4"/></linearGradient></defs>
    <rect x="1.5" y="4" width="${w - 3}" height="${h - 2}" rx="10" fill="#5a3020" opacity=".14"/>
    <rect x="1.5" y="1.5" width="${w - 3}" height="${h - 3}" rx="10" fill="url(#b)" stroke="${OL}" stroke-width="2.2"/>
    <rect x="5" y="5" width="${w - 10}" height="5" rx="2.5" fill="#fff"/>
    <path d="M4,${h - 9} h${w - 8}" stroke="#8fb4d8" stroke-width="2.4" stroke-linecap="round"/>`);

  // The trash bin, 78 x 112.
  ART2.trash = () => svg(78, 112, '0 0 78 112', `<defs>
      <linearGradient id="b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b9c4ce"/><stop offset=".45" stop-color="#e4e9ee"/><stop offset="1" stop-color="#8f9ba8"/></linearGradient>
      <linearGradient id="lid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9b4bf"/><stop offset="1" stop-color="#77838f"/></linearGradient></defs>
    <ellipse cx="39" cy="108" rx="30" ry="4" fill="#3a3a3a" opacity=".18"/>
    <path d="M9,26 L69,26 L63,102 Q62,107 57,107 L21,107 Q16,107 15,102 Z" fill="url(#b)" stroke="${OL}" stroke-width="2.8" stroke-linejoin="round"/>
    ${[27, 39, 51].map(x => `<path d="M${x},36 L${x + (x - 39) * 0.08},96" stroke="#7d8996" stroke-width="3.4" stroke-linecap="round" opacity=".45"/>`).join('')}
    <rect x="3" y="14" width="72" height="15" rx="7.5" fill="url(#lid)" stroke="${OL}" stroke-width="2.6"/>
    <path d="M30,14 v-5 a3,3 0 0 1 3,-3 h12 a3,3 0 0 1 3,3 v5" fill="none" stroke="${OL}" stroke-width="3"/>
    <circle cx="39" cy="66" r="13" fill="#fff" stroke="${OL}" stroke-width="1.8" opacity=".95"/>
    <path d="M32,70 a7.5,7.5 0 1 1 12,-8 M44,62 l.8,-5 M44,62 l-5,-.6" stroke="#4fae74" stroke-width="3" stroke-linecap="round" fill="none"/>`);

  // =====================================================================
  // The shelf (top right) and the chalkboard menu, drawn into the room.
  // =====================================================================
  ART2.shelf = () => `
    <g transform="translate(1100 82)">
      <path d="M18,70 l0,22 l14,-22 Z M150,70 l0,22 l-14,-22 Z" fill="#9c6438" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="4" y="64" width="166" height="11" rx="4" fill="#b57a4c" stroke="${OL}" stroke-width="2.4"/>
      <rect x="8" y="66" width="158" height="3" rx="1.5" fill="#fff" opacity=".25"/>
      <!-- tomato sauce tin -->
      <rect x="10" y="30" width="30" height="35" rx="4" fill="#e85a4a" stroke="${OL}" stroke-width="2.2"/>
      <rect x="10" y="40" width="30" height="15" fill="#fff4e4" stroke="${OL}" stroke-width="1.4"/>
      <circle cx="25" cy="47.5" r="5" fill="#e85a4a"/><path d="M24,42 q1,-2 3,-1" stroke="#4fae74" stroke-width="1.6" fill="none"/>
      <rect x="9" y="27" width="32" height="5" rx="2.5" fill="#c9d2da" stroke="${OL}" stroke-width="1.6"/>
      <!-- olive jar -->
      <rect x="48" y="22" width="34" height="43" rx="9" fill="#e9f5f0" fill-opacity=".85" stroke="${OL}" stroke-width="2.2"/>
      <circle cx="58" cy="50" r="5" fill="#3a3242"/><circle cx="70" cy="42" r="5" fill="#3a3242"/><circle cx="71" cy="55" r="5" fill="#3a3242"/><circle cx="59" cy="37" r="4.5" fill="#3a3242"/>
      ${[[58, 50], [70, 42], [71, 55], [59, 37]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#8a7d93"/>`).join('')}
      <rect x="46" y="15" width="38" height="9" rx="3" fill="#7bd3b6" stroke="${OL}" stroke-width="2"/>
      <path d="M53,28 q0,14 0,30" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>
      <!-- flour sack -->
      <path d="M92,65 Q88,40 96,32 L94,24 Q104,20 114,24 L112,32 Q120,40 116,65 Z" fill="#f6ecd9" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M95,30 q9,-4 18,0" stroke="#c9a56f" stroke-width="2" fill="none"/>
      <text x="104" y="54" font-family="Fredoka, Segoe UI, sans-serif" font-weight="700" font-size="6.6" fill="#b0845a" text-anchor="middle" letter-spacing=".3">FLOUR</text>
      <!-- basil in a pot -->
      <path d="M128,65 L131,46 L157,46 L160,65 Z" fill="#e58f65" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="128" y="42" width="32" height="7" rx="3" fill="#d27a52" stroke="${OL}" stroke-width="2"/>
      <path d="M144,42 C136,32 132,20 138,14 C144,20 146,30 144,42 Z" fill="#4fb36b" stroke="#1f6b35" stroke-width="1.8"/>
      <path d="M144,42 C152,30 160,26 164,30 C160,38 152,42 144,42 Z" fill="#3fa05c" stroke="#1f6b35" stroke-width="1.8"/>
      <path d="M144,42 C140,34 128,30 124,34 C128,40 136,42 144,42 Z" fill="#5cc277" stroke="#1f6b35" stroke-width="1.8"/>
    </g>`;

  ART2.chalkboard = () => `
    <g transform="translate(146 88)">
      <rect x="0" y="0" width="200" height="118" rx="12" fill="#a86f45" stroke="${OL}" stroke-width="2.6"/>
      <rect x="9" y="9" width="182" height="100" rx="7" fill="#3f5b4a" stroke="#2d4236" stroke-width="2"/>
      <path d="M16,16 q40,-4 80,2" stroke="#fff" stroke-opacity=".08" stroke-width="10" stroke-linecap="round"/>
      <!-- a slice the right way up: crust on top, point down, pepperoni on the cheese -->
      <g stroke="#fff" stroke-opacity=".85" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" fill="none">
        <path d="M22,32 Q46,24 70,32 L46,92 Z"/>
        <path d="M24,38 Q46,31 68,38"/>
        <path d="M33,60 q2,6 -1,10" stroke-opacity=".5"/>
      </g>
      <circle cx="40" cy="50" r="5" fill="none" stroke="#ff9e9e" stroke-width="2.2"/>
      <circle cx="54" cy="48" r="4.5" fill="none" stroke="#ff9e9e" stroke-width="2.2"/>
      <circle cx="47" cy="66" r="4" fill="none" stroke="#ff9e9e" stroke-width="2.2"/>
      <text x="132" y="38" font-family="Segoe Print, Comic Sans MS, cursive" font-size="17" fill="#fff" fill-opacity=".9" text-anchor="middle">Pizza!</text>
      <path d="M92,56 h70 M92,72 h56 M92,88 h64" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round" stroke-dasharray="9 6"/>
      <path d="M150,104 h24" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>
      <path d="M60,0 q-16,-14 40,-14 q56,0 40,14" stroke="${OL}" stroke-width="2" fill="none"/>
    </g>`;

  // =====================================================================
  // Shop and upgrade icons, 120 x 120, centred. A soft round backdrop is drawn by the shop.
  // =====================================================================
  const badge = (kind) => kind === 'plus'
    ? `<circle cx="92" cy="92" r="15" fill="#7bd3b6" stroke="${OL}" stroke-width="2.6"/><path d="M92,84 v16 M84,92 h16" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>`
    : `<circle cx="92" cy="92" r="15" fill="#ffd25e" stroke="${OL}" stroke-width="2.6"/><path d="M95,80 L85,94 L92,94 L89,104 L100,89 L93,89 Z" fill="#fff" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>`;
  const embed = (inner, w, h, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${inner.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g>`;
  // ids inside embedded pictures must not clash with each other, so prefix them
  const scope = (svgText, p) => svgText.replace(/id="([^"]+)"/g, `id="${p}$1"`).replace(/url\(#([^)]+)\)/g, `url(#${p}$1)`);
  ART2.icon = function (id) {
    let body = '';
    switch (id) {
      case 'oven': body = embed(scope(ART2.oven(0), 'o'), 176, 140, 10, 22, 0.56) + badge('plus'); break;
      case 'ovenSpeed': body = embed(scope(ART2.oven(1), 'o'), 176, 140, 10, 22, 0.56) + badge('bolt'); break;
      case 'dough': body = embed(scope(ART2.maker(), 'm'), 150, 104, 10, 30, 0.62) + badge('plus'); break;
      case 'doughSpeed': body = embed(scope(ART2.maker(), 'm'), 150, 104, 10, 30, 0.62) + badge('bolt'); break;
      case 'table': body = embed(scope(ART2.table(), 't'), 226, 132, 6, 38, 0.44) + badge('plus'); break;
      case 'topSpeed': body = embed(scope(ART2.table(), 't'), 226, 132, 6, 38, 0.44)
        + `<g transform="translate(40 26) scale(.8)">${scope(TOP.pepperoni, 'p1')}</g><g transform="translate(64 20) scale(.8)">${scope(TOP.mushroom, 'p2')}</g>` + badge('bolt'); break;
      case 'shoes': body = `<defs>${lin('sh', '#ef6f5e', 0.2, -0.2)}</defs>
        <ellipse cx="60" cy="96" rx="44" ry="6" fill="#5a3020" opacity=".15"/>
        <path d="M18,86 C16,62 30,48 46,50 C54,60 66,62 78,64 C94,66 104,74 104,84 L104,90 L18,90 Z" fill="url(#sh)" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M16,86 h90 a4,4 0 0 1 0,8 h-90 a4,4 0 0 1 0,-8Z" fill="#fff" stroke="${OL}" stroke-width="2.6"/>
        <path d="M46,58 l10,-6 M50,64 l12,-6 M56,68 l11,-5" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
        <path d="M76,70 q10,4 20,10" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/>
        <path d="M8,60 h14 M4,70 h14 M10,50 h10" stroke="#ffb34d" stroke-width="3" stroke-linecap="round"/>`; break;
      case 'tray': body = `<defs><radialGradient id="tr" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#d9e0e6"/><stop offset="1" stop-color="#9aa6b2"/></radialGradient></defs>
        <ellipse cx="60" cy="78" rx="48" ry="16" fill="#5a3020" opacity=".15"/>
        <ellipse cx="60" cy="70" rx="48" ry="18" fill="url(#tr)" stroke="${OL}" stroke-width="3"/>
        <ellipse cx="60" cy="67" rx="38" ry="12" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>
        <ellipse cx="46" cy="60" rx="20" ry="8" fill="#f2c27a" stroke="${OL}" stroke-width="2.2"/><ellipse cx="46" cy="59" rx="15" ry="5.5" fill="#ffd65c"/><circle cx="42" cy="58" r="2.6" fill="#d8402f"/><circle cx="51" cy="60" r="2.6" fill="#d8402f"/>
        <ellipse cx="74" cy="52" rx="20" ry="8" fill="#f2c27a" stroke="${OL}" stroke-width="2.2"/><ellipse cx="74" cy="51" rx="15" ry="5.5" fill="#ffd65c"/><circle cx="70" cy="50" r="2.6" fill="#3a9e3e"/><circle cx="79" cy="52" r="2.6" fill="#d8402f"/>`; break;
      case 'chairs': body = embed(scope(ART2.chair('whole'), 'c'), 200, 340, 12, -30, 0.48); break;
      case 'chairsOld': body = `<defs>${lin('ch', '#ef7a72', 0.18, -0.18)}</defs>
        <ellipse cx="60" cy="100" rx="44" ry="6" fill="#5a3020" opacity=".15"/>
        <rect x="28" y="20" width="64" height="62" rx="20" fill="url(#ch)" stroke="${OL}" stroke-width="3"/>
        <rect x="36" y="28" width="48" height="22" rx="10" fill="#f6a39c" stroke="${OL}" stroke-width="2"/>
        <rect x="30" y="64" width="60" height="22" rx="9" fill="#fff3ea" stroke="${OL}" stroke-width="2.4"/>
        <rect x="14" y="50" width="22" height="44" rx="10" fill="#de625c" stroke="${OL}" stroke-width="2.6"/>
        <rect x="84" y="50" width="22" height="44" rx="10" fill="#de625c" stroke="${OL}" stroke-width="2.6"/>
        <path d="M30,94 v8 M90,94 v8" stroke="${OL}" stroke-width="5" stroke-linecap="round"/>`; break;
      case 'lights': {
        const cols = ['#ffd166', '#ff8fab', '#7bd3b6', '#a0c4ff', '#ffa96b'];
        body = `<defs>${blur('gl', 4)}</defs><path d="M8,34 Q34,70 60,40 Q86,70 112,34" stroke="${OL}" stroke-width="2.6" fill="none"/>`
          + [[20, 50], [38, 60], [60, 46], [82, 60], [100, 50]].map(([x, y], i) => `<circle cx="${x}" cy="${y + 10}" r="11" fill="${cols[i]}" opacity=".45" filter="url(#gl)"/><rect x="${x - 3.5}" y="${y - 2}" width="7" height="6" rx="1.5" fill="#8a6a4a" stroke="${OL}" stroke-width="1.4"/><ellipse cx="${x}" cy="${y + 10}" rx="7" ry="9" fill="${cols[i]}" stroke="${OL}" stroke-width="2"/><ellipse cx="${x - 2}" cy="${y + 7}" rx="2" ry="3" fill="#fff" opacity=".7"/>`).join('');
        break;
      }
      default:
        if (TOP[id]) body = `<g transform="translate(60 60) scale(2.4)">${TOP[id]}</g>`;
    }
    return svg(120, 120, '0 0 120 120', body);
  };
})();
