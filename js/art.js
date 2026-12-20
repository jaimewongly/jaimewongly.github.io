/* Chess Pals: ALL the art lives here (pieces, opponents, ornament), as inline SVG strings, so any of it can be
   swapped later without touching the game. House style: flat fills, one warm-brown outline (#7a4e32),
   dot eyes, pink cheeks, no gradients or gloss.
   Pieces:    Art.piece(type, side, look)  type 'p','n','b','r','q','k'; side 'w' | 'b'; look = { set, faces }
   Opponents: Art.pal(name, pose)          name 'horse' | 'alligator' | 'lion'; pose 'idle' | 'tada' | 'think' | 'sad'
              Art.palHead(name, pose)      the same, cropped to the head (for small portraits)
   Ornament:  Art.ornament()               the little piece that sits on the title plate */
(function () {
  'use strict';
  const O = '#7a4e32', CH = '#ffb0c0', SW = 5;
  let uid = 0;
  const id = (p) => 'cp' + p + (++uid);

  /* ======================================================================================
     PIECES: drawn in a 100x100 box, standing on y = 93. Every part is a silhouette path; the
     outline is the house method (all parts stroked brown at double width, then all filled), so
     touching parts read as one shape with one outline.
     ====================================================================================== */
  const SETS = {
    // name: [white side, black side]; each side: fill, accent (crowns, mane), detail (mitre slit, crenel shadow)
    cocoa: { label: 'Cream & Cocoa', w: { fill: '#fffaf2', acc: '#ffd166', det: '#f1dcc4' }, b: { fill: '#b07a5a', acc: '#ffd166', det: '#94603f' } },
    charcoal: { label: 'Cream & Charcoal', w: { fill: '#fffaf2', acc: '#ffd166', det: '#f1dcc4' }, b: { fill: '#8a8592', acc: '#ffd166', det: '#706a7a' } },
    berry: { label: 'Strawberry & Blueberry', w: { fill: '#ffd6e2', acc: '#ffd166', det: '#ffb3c8' }, b: { fill: '#8fa6e8', acc: '#ffd166', det: '#7088d4' } },
  };
  const BASE = 'M22,87 C22,81 26,79 31,79 H69 C74,79 78,81 78,87 C78,92 75,94 71,94 H29 C25,94 22,92 22,87 Z';
  const PARTS = {
    p: { parts: [BASE, 'M37,80 C39,68 42,61 45,57 H55 C58,61 61,68 63,80 Z', 'M33,58 C33,53 40,51 50,51 C60,51 67,53 67,58 C67,62 60,63 50,63 C40,63 33,62 33,58 Z', 'M50,22 C60,22 66,29 66,38 C66,47 59,53 50,53 C41,53 34,47 34,38 C34,29 40,22 50,22 Z'], face: [50, 39, 7.5] },
    r: { parts: [BASE, 'M33,80 L36,46 H64 L67,80 Z', 'M29,47 V25 C29,23 30,22 32,22 H38 C40,22 41,23 41,25 V31 H45 V25 C45,23 46,22 48,22 H52 C54,22 55,23 55,25 V31 H59 V25 C59,23 60,22 62,22 H68 C70,22 71,23 71,25 V47 Z'], face: [50, 60, 9], det: '<path d="M37,47 H63" stroke="DET" stroke-width="3"/>' },
    b: { parts: [BASE, 'M37,80 C39,69 42,62 44,58 H56 C58,62 61,69 63,80 Z', 'M34,59 C34,55 41,53 50,53 C59,53 66,55 66,59 C66,63 59,64 50,64 C41,64 34,63 34,59 Z', 'M50,15 C60,23 68,34 66,45 C64,53 58,56 50,56 C42,56 36,53 34,45 C32,34 40,23 50,15 Z', 'M50,4 C53,4 55,6 55,9 C55,12 53,14 50,14 C47,14 45,12 45,9 C45,6 47,4 50,4 Z'], face: [50, 43, 7], det: '<path d="M56,24 L47,35" stroke="DET" stroke-width="3.4" stroke-linecap="round"/>' },
    // queen: a pink-pearl tiara sitting on her head
    q: { parts: [BASE, 'M35,80 C38,67 41,59 43,54 H57 C59,59 62,67 65,80 Z', 'M32,56 C32,51 40,49 50,49 C60,49 68,51 68,56 C68,60 60,62 50,62 C40,62 32,60 32,56 Z', 'M50,22 C60,22 67,29 67,38 C67,47 60,52 50,52 C40,52 33,47 33,38 C33,29 40,22 50,22 Z'], face: [50, 41, 8],
      crown: 'M35,30 L37,19 L44,25 L50,15 L56,25 L63,19 L65,30 C60,28 55,27 50,27 C45,27 40,28 35,30 Z', gems: [[37, 17], [50, 13], [63, 17]] },
    // king: the tallest, a gold crown with a heart on top
    k: { parts: [BASE, 'M34,80 C37,66 40,58 42,53 H58 C60,58 63,66 66,80 Z', 'M31,55 C31,50 40,48 50,48 C60,48 69,50 69,55 C69,59 60,61 50,61 C40,61 31,59 31,55 Z', 'M50,22 C61,22 68,29 68,38 C68,47 61,52 50,52 C39,52 32,47 32,38 C32,29 39,22 50,22 Z'], face: [50, 41, 8],
      crown: 'M33,31 L32,14 L42,21 L50,11 L58,21 L68,14 L67,31 C62,29 56,28 50,28 C44,28 38,29 33,31 Z', heart: [50, 6] },
    // the knight: a chibi pony's head and neck, facing left
    n: { parts: [BASE, 'M34,80 C33,68 37,58 43,52 C37,51 31,50 26,46 C21,42 22,35 27,31 C32,25 38,20 46,17 L47,8 C47,6 49,5 51,6 L57,14 C68,17 73,28 72,42 C71,56 68,68 67,80 Z', 'M53,15 L57,4 C58,2 60,3 60,5 L61,16 Z'], face: null },
  };
  const heart = (x, y, s, fill) => `<path d="M${x},${y + 4 * s} C${x - 7 * s},${y - 1 * s} ${x - 5 * s},${y - 7 * s} ${x},${y - 3.6 * s} C${x + 5 * s},${y - 7 * s} ${x + 7 * s},${y - 1 * s} ${x},${y + 4 * s} Z" fill="${fill}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>`;

  function piece(type, side = 'w', look = {}) {
    const L = Object.assign({ set: 'cocoa', faces: true }, look);
    const S = (SETS[L.set] || SETS.cocoa)[side === 'b' ? 'b' : 'w'];
    const P = PARTS[type];
    let o = `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" class="pc">`;
    o += `<ellipse cx="50" cy="95" rx="30" ry="3.6" fill="#000" opacity=".1"/>`;
    // pawns stand a little shorter than everyone else
    const sc = type === 'p' ? ' transform="translate(50,94) scale(0.88) translate(-50,-94)"' : '';
    o += `<g${sc}>`;
    o += `<g stroke="${O}" stroke-width="9" stroke-linejoin="round" fill="${O}">` + P.parts.map((d) => `<path d="${d}"/>`).join('') + `</g>`;
    o += `<g fill="${S.fill}">` + P.parts.map((d) => `<path d="${d}"/>`).join('') + `</g>`;
    // crowns sit on top of the head
    if (P.crown) o += `<path d="${P.crown}" fill="${type === 'q' ? '#ffe7a8' : S.acc}" stroke="${O}" stroke-width="4.2" stroke-linejoin="round"/>`;
    if (P.det) o += P.det.replace(/DET/g, S.det);
    if (type === 'q') o += P.gems.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.2" fill="#ff8fb8" stroke="${O}" stroke-width="2.6"/>`).join('');
    if (type === 'k') o += heart(P.heart[0], P.heart[1], 1.15, '#ff8fb8');
    if (type === 'n') {
      // mane down the back of the neck, ear inside, muzzle
      o += `<path d="M58,17 C66,22 69,32 68,44 C67,56 65,68 64,79 L59,79 C60,66 62,54 62,44 C62,32 60,24 54,19 Z" fill="${S.acc === '#ffd166' ? (side === 'b' ? '#7d5340' : '#ffb3c8') : S.acc}"/>`;
      o += `<path d="M49,9 L53,14 L49,15 Z" fill="#ffb8c8"/>`;
      o += `<path d="M27,31 C24,35 23,40 27,44 C30,47 35,48 39,47 C36,42 33,36 27,31 Z" fill="${S.det}"/>`;
      if (L.faces) o += `<ellipse cx="45" cy="29" rx="2.9" ry="3.3" fill="${O}"/><ellipse cx="40" cy="38" rx="4.2" ry="2.5" fill="${CH}"/>`;
      else o += `<ellipse cx="45" cy="29" rx="2.6" ry="2.9" fill="${O}"/>`;
      o += `<circle cx="28" cy="38" r="1.8" fill="${O}"/>`;
    } else if (L.faces && P.face) {
      const [x, y, dx] = P.face;
      o += `<ellipse cx="${x - dx}" cy="${y}" rx="2.7" ry="3.1" fill="${O}"/><ellipse cx="${x + dx}" cy="${y}" rx="2.7" ry="3.1" fill="${O}"/>`;
      o += `<ellipse cx="${x - dx - 5}" cy="${y + 6}" rx="4" ry="2.4" fill="${CH}"/><ellipse cx="${x + dx + 5}" cy="${y + 6}" rx="4" ry="2.4" fill="${CH}"/>`;
      o += `<path d="M${x - 3},${y + 5} Q${x - 1.5},${y + 7.5} ${x},${y + 5} Q${x + 1.5},${y + 7.5} ${x + 3},${y + 5}" fill="none" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/>`;
    }
    return o + `</g></svg>`;
  }

  /* ======================================================================================
     OPPONENTS: the house mascot template (Mabel's body from Parcel Post): same 200x250 box, body,
     short shoulder arms, round paws, 80-degree ta-da arm, one outlined silhouette. Each animal adds its
     own head, face, colours, and holds a chess piece in its paw (never its mouth).
     ====================================================================================== */
  const mir = (d) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${+(200 - x).toFixed(1)},${y}`);
  const both = (d) => [d, mir(d)];
  const BODY = 'M70,158 C60,182 56,206 60,222 C63,236 90,238 96,230 L104,230 C110,238 137,236 140,222 C144,206 140,182 130,158 Z';
  const ARM_R = 'M116,159 C134,157 150,167 160,181 C166,190 172,196 170,204 C168,212 158,214 154,208 C150,203 146,196 140,190 Z';
  const ARM_L = 'M84,159 C66,157 50,167 40,181 C34,190 28,196 30,204 C32,212 42,214 46,208 C50,203 54,196 60,190 Z';
  const HEAD = 'M100,52 C146,52 172,74 172,112 C172,150 142,168 100,168 C58,168 28,150 28,112 C28,74 54,52 100,52 Z';
  const RAISE = 80, UP = 6, HU = `transform="translate(0,-${UP})"`;
  const joint = (cx) => `M${cx - 11},168 C${cx - 11},162 ${cx - 6},157 ${cx},157 C${cx + 6},157 ${cx + 11},162 ${cx + 11},168 C${cx + 11},174 ${cx + 6},179 ${cx},179 C${cx - 6},179 ${cx - 11},174 ${cx - 11},168 Z`;
  const PAW_R = '<ellipse cx="160" cy="203" rx="13" ry="11"/>', PAW_L = '<ellipse cx="40" cy="203" rx="13" ry="11"/>';
  const FEET = '<path d="M50,222 C58,214 92,214 100,226 L100,250 L50,250 Z M150,222 C142,214 108,214 100,226 L100,250 L150,250 Z"/>';

  const eyes = (o = {}) => {
    const y = o.ey || 113, dx = o.edx || 22;
    if (o.happy) return `<path d="M${100 - dx - 8},${y + 1} Q${100 - dx},${y - 9} ${100 - dx + 8},${y + 1} M${100 + dx - 8},${y + 1} Q${100 + dx},${y - 9} ${100 + dx + 8},${y + 1}" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`;
    if (o.sad) return `<ellipse cx="${100 - dx}" cy="${y + 2}" rx="5" ry="5.4" fill="${O}"/><ellipse cx="${100 + dx}" cy="${y + 2}" rx="5" ry="5.4" fill="${O}"/>` +
      `<path d="M${100 - dx - 9},${y - 10} L${100 - dx + 5},${y - 14} M${100 + dx + 9},${y - 10} L${100 + dx - 5},${y - 14}" stroke="${O}" stroke-width="4" stroke-linecap="round"/>`;
    return `<ellipse cx="${100 - dx}" cy="${y}" rx="5.4" ry="6.2" fill="${O}"/><ellipse cx="${100 + dx}" cy="${y}" rx="5.4" ry="6.2" fill="${O}"/>` +
      `<circle cx="${100 - dx + 2}" cy="${y - 2.5}" r="1.7" fill="#fff"/><circle cx="${100 + dx + 2}" cy="${y - 2.5}" r="1.7" fill="#fff"/>`;
  };
  const cheeks = (y = 132, dx = 40) => `<ellipse cx="${100 - dx}" cy="${y}" rx="11" ry="6.5" fill="${CH}"/><ellipse cx="${100 + dx}" cy="${y}" rx="11" ry="6.5" fill="${CH}"/>`;
  const mouth = (y, o) => o.open ? `<path d="M90,${y + 1} Q100,${y + 14} 110,${y + 1} Z" fill="#e8687f" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`
    : o.sad ? `<path d="M92,${y + 6} Q100,${y - 1} 108,${y + 6}" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round"/>`
      : o.think ? `<path d="M93,${y + 3} H107" stroke="${O}" stroke-width="3.2" stroke-linecap="round"/>`
        : `<path d="M91,${y} Q95.5,${y + 5} 100,${y} Q104.5,${y + 5} 109,${y}" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;

  // a chess piece held in the right paw (drawn small, house outline)
  const held = (type, side, x, y, s, rot = -12) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s}) translate(-50,-60)">${piece(type, side, { faces: false }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '').replace(/<ellipse cx="50" cy="95"[^>]*\/>/, '')}</g>`;

  // pose: 'idle' | 'tada' (raised arm, open mouth) | 'think' (paw up to chin, flat mouth) | 'sad' (lost)
  function build(s, pose = 'idle') {
    const up = pose === 'tada';
    const tfL = up ? `transform="rotate(${RAISE} 64 182)"` : '';
    const ears = s.ears || [];
    const parts = [...ears.map((d) => [d, 1]), [BODY], ...(up ? [[joint(76)]] : []), [ARM_L, 0, tfL], [ARM_R], [s.head || HEAD, 1], ...(s.extra || []).map((d) => [d, 1])];
    const P = ([d, u, tf]) => `<path d="${d}"${u ? ' ' + HU : ''}${tf ? ' ' + tf : ''}/>`;
    const bc = id('bc'), hc = id('hc');
    let o = `<svg viewBox="0 -40 200 290" xmlns="http://www.w3.org/2000/svg" class="pal">`;
    o += `<defs><clipPath id="${bc}"><path d="${BODY}"/><path d="${ARM_L}" ${tfL}/><path d="${ARM_R}"/>${up ? `<path d="${joint(76)}"/>` : ''}</clipPath>` +
      `<clipPath id="${hc}"><path d="${s.head || HEAD}" ${HU}/></clipPath></defs>`;
    o += `<ellipse cx="100" cy="238" rx="52" ry="7" fill="#000" opacity=".08"/>`;
    o += s.behind || '';
    o += s.tail || '';
    o += `<g stroke="${O}" stroke-width="${SW * 2}" stroke-linejoin="round" fill="${O}">` + parts.map(P).join('') + `</g>`;
    o += `<g fill="${s.fur}">` + parts.map(P).join('') + `</g>`;
    let b = '';
    if (s.belly) b += `<ellipse cx="100" cy="204" rx="${s.bellyRx || 24}" ry="${s.bellyRy || 24}" fill="${s.belly}"/>`;
    if (s.paws) b += `<g fill="${s.paws}"><g ${tfL}>${PAW_L}</g>${PAW_R}</g>`;
    if (s.feet) b += `<g fill="${s.feet}">${FEET}</g>`;
    b += s.body || '';
    o += `<g clip-path="url(#${bc})">${b}</g>`;
    o += `<path d="${s.head || HEAD}" fill="${s.headFill || s.fur}" ${HU}/>`;
    o += `<g ${HU}>${s.earIn || ''}</g>`;
    if (s.headPatch) o += `<g clip-path="url(#${hc})"><g ${HU}>${s.headPatch}</g></g>`;
    const f = { happy: pose === 'tada', open: up, think: pose === 'think', sad: pose === 'sad' };
    o += `<g ${HU}>${s.face(f)}${s.hat || ''}</g>`;
    o += s.item || '';
    if (pose === 'sad') o += `<path d="M150,90 C146,98 146,104 150,106 C154,104 154,98 150,90 Z" fill="#9fd3f5" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>`;
    if (pose === 'think') o += `<g fill="#fffaf2" stroke="${O}" stroke-width="3"><circle cx="176" cy="30" r="5"/><circle cx="188" cy="12" r="7"/></g>`;
    return o + `</svg>`;
  }

  const PALS = {};

  // Hazel? no names yet: the HORSE (easy). A cream pony with a pink mane and forelock, soft muzzle, holds a pawn.
  PALS.horse = (() => {
    const FUR = '#f7e2c8', MANE = '#ff9fbd', MUZ = '#fff6ea', HOOF = '#c99a7a';
    const [eL, eR] = both('M54,70 C44,56 42,38 48,26 C60,30 72,44 78,58 Z');
    return {
      fur: FUR, ears: [eL, eR],
      earIn: '<path d="M56,60 C50,50 50,40 52,34 C60,38 66,46 70,54 Z M144,60 C150,50 150,40 148,34 C140,38 134,46 130,54 Z" fill="#ffc2d0"/>',
      paws: HOOF, feet: HOOF, belly: '#fff3e6',
      headPatch: `<ellipse cx="100" cy="140" rx="36" ry="24" fill="${MUZ}"/>`,
      // forelock tuft on the forehead, a mane flowing down behind the head
      behind: `<path d="M126,58 C150,60 166,84 168,112 C170,136 160,156 146,164 C152,140 150,112 138,90 C132,78 126,70 120,64 Z" fill="${MANE}" stroke="${O}" stroke-width="${SW}" stroke-linejoin="round"/>`,
      hat: `<path d="M84,58 C86,44 98,40 104,46 C110,38 124,44 120,58 C114,66 100,68 92,66 C88,64 85,62 84,58 Z" fill="${MANE}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>`,
      face: (o) => eyes({ ...o, ey: 108, edx: 24 }) + cheeks(124, 48) +
        `<ellipse cx="88" cy="136" rx="3.4" ry="2.6" fill="${O}"/><ellipse cx="112" cy="136" rx="3.4" ry="2.6" fill="${O}"/>` + mouth(146, o),
      item: held('p', 'w', 164, 204, 0.5),
    };
  })();

  // The ALLIGATOR (medium). Mint-green, eyes up on two bumps (like Gordon), a wide rounded snout with nostril dots,
  // a soft belly with scutes, a stubby tail; one smile, no teeth. Holds a bishop.
  PALS.alligator = (() => {
    const FUR = '#8fd19a', BELLY = '#eaf6c9', DARK = '#6fbb7d';
    const bump = (cx) => `M${cx - 22},74 C${cx - 22},58 ${cx - 12},48 ${cx},48 C${cx + 12},48 ${cx + 22},58 ${cx + 22},74 C${cx + 22},86 ${cx + 12},94 ${cx},94 C${cx - 12},94 ${cx - 22},86 ${cx - 22},74 Z`;
    const tail = 'M132,214 C150,222 176,226 196,214 C202,210 200,204 194,204 C176,206 156,202 138,194 Z';
    return {
      fur: FUR, ears: [bump(64), bump(136)],
      extra: ['M86,56 C86,44 94,40 100,40 C106,40 114,44 114,56 Z', 'M150,96 C160,92 170,96 172,104 L160,108 Z', 'M50,96 C40,92 30,96 28,104 L40,108 Z'],
      tail: `<path d="${tail}" fill="${FUR}" stroke="${O}" stroke-width="${SW}" stroke-linejoin="round"/><path d="M160,214 L166,206 M176,216 L182,209" stroke="${DARK}" stroke-width="4" stroke-linecap="round"/>`,
      belly: BELLY, bellyRx: 26, bellyRy: 26,
      body: `<path d="M80,192 H120 M78,206 H122 M82,220 H118" stroke="#d3e8a8" stroke-width="3.4" stroke-linecap="round"/>`,
      headPatch: `<path d="M44,128 C44,114 70,108 100,108 C130,108 156,114 156,128 C156,148 132,160 100,160 C68,160 44,148 44,128 Z" fill="#a6dcae"/>` +
        `<circle cx="70" cy="86" r="3" fill="${DARK}"/><circle cx="130" cy="86" r="3" fill="${DARK}"/><circle cx="100" cy="80" r="3" fill="${DARK}"/>`,
      face: (o) => (o.happy ? `<path d="M56,74 Q64,65 72,74 M128,74 Q136,65 144,74" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`
        : o.sad ? `<ellipse cx="64" cy="76" rx="5" ry="5.4" fill="${O}"/><ellipse cx="136" cy="76" rx="5" ry="5.4" fill="${O}"/><path d="M54,64 L68,60 M146,64 L132,60" stroke="${O}" stroke-width="4" stroke-linecap="round"/>`
          : `<ellipse cx="64" cy="74" rx="5.4" ry="6.2" fill="${O}"/><ellipse cx="136" cy="74" rx="5.4" ry="6.2" fill="${O}"/><circle cx="66" cy="71.5" r="1.7" fill="#fff"/><circle cx="138" cy="71.5" r="1.7" fill="#fff"/>`) +
        cheeks(124, 52) + `<ellipse cx="90" cy="118" rx="3" ry="2.2" fill="${O}"/><ellipse cx="110" cy="118" rx="3" ry="2.2" fill="${O}"/>` +
        (o.open ? `<path d="M74,134 Q100,156 126,134 Z" fill="#e8687f" stroke="${O}" stroke-width="3.2" stroke-linejoin="round"/>`
          : o.sad ? `<path d="M82,144 Q100,132 118,144" fill="none" stroke="${O}" stroke-width="3.6" stroke-linecap="round"/>`
            : o.think ? `<path d="M86,138 H114" stroke="${O}" stroke-width="3.6" stroke-linecap="round"/>`
              : `<path d="M70,132 Q100,150 130,132" fill="none" stroke="${O}" stroke-width="3.6" stroke-linecap="round"/><path d="M78,136 L82,143 L86,139 Z M122,136 L118,143 L114,139 Z" fill="#fff" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>`),
      item: held('b', 'w', 164, 200, 0.5),
    };
  })();

  // The LION (hard, the "king"). Golden with a big round mane behind the head (scalloped), a little crown,
  // cream muzzle and a tail tuft. Holds the king.
  PALS.lion = (() => {
    const FUR = '#ffcf7a', MANE = '#e8945a', MUZ = '#fff2d8', GOLD = '#ffd166';
    let mane = '';
    const cx = 100, cy = 106, n = 14;
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * Math.PI * 2, r = 86;
      const P = [cx + r * Math.cos(t), cy + r * 0.92 * Math.sin(t)];
      if (!i) { mane = `M${P[0].toFixed(1)},${P[1].toFixed(1)}`; continue; }
      const tm = ((i - 0.5) / n) * Math.PI * 2, R = 100;
      mane += ` Q${(cx + R * Math.cos(tm)).toFixed(1)},${(cy + R * 0.92 * Math.sin(tm)).toFixed(1)} ${P[0].toFixed(1)},${P[1].toFixed(1)}`;
    }
    mane += 'Z';
    const tail = 'M134,216 C160,224 178,214 182,194';
    return {
      fur: FUR,
      ears: [], // the ears sit on the mane, drawn in `behind`
      behind: `<g transform="translate(0,-${UP})"><path d="${mane}" fill="${MANE}" stroke="${O}" stroke-width="${SW}" stroke-linejoin="round"/>` +
        `<path d="M46,66 C44,52 52,42 64,44 C74,46 78,56 74,66 Z M154,66 C156,52 148,42 136,44 C126,46 122,56 126,66 Z" fill="${FUR}" stroke="${O}" stroke-width="${SW}" stroke-linejoin="round"/>` +
        `<path d="M54,62 C54,54 58,50 64,51 C69,52 70,58 68,63 Z M146,62 C146,54 142,50 136,51 C131,52 130,58 132,63 Z" fill="#ffb6c6"/></g>`,
      tail: `<path d="${tail}" fill="none" stroke="${O}" stroke-width="13" stroke-linecap="round"/><path d="${tail}" fill="none" stroke="${FUR}" stroke-width="5" stroke-linecap="round"/>` +
        `<path d="M182,194 C172,190 172,176 182,172 C188,176 196,180 194,190 C192,196 186,196 182,194 Z" fill="${MANE}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>`,
      belly: '#fff0d0',
      headPatch: `<path d="M68,136 C68,122 84,116 100,124 C116,116 132,122 132,136 C132,150 116,156 100,150 C84,156 68,150 68,136 Z" fill="${MUZ}"/>`,
      face: (o) => eyes({ ...o, ey: 108, edx: 24 }) + cheeks(126, 46) +
        `<path d="M92,124 Q100,120 108,124 Q106,131 100,132 Q94,131 92,124 Z" fill="#c9715a" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>` + mouth(138, o) +
        `<path d="M66,134 L46,130 M66,141 L44,143 M134,134 L154,130 M134,141 L156,143" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>`,
      hat: `<g transform="translate(100,50)"><path d="M-20,6 L-22,-12 L-11,-4 L0,-16 L11,-4 L22,-12 L20,6 Z" fill="${GOLD}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><circle cx="0" cy="-2" r="3.6" fill="#ff8fb8" stroke="${O}" stroke-width="2.2"/></g>`,
      item: held('k', 'w', 164, 198, 0.52),
    };
  })();

  function pal(name, pose = 'idle') { return build(PALS[name], pose); }
  // the head and shoulders only, for small round portraits
  function palHead(name, pose = 'idle') { return pal(name, pose).replace('viewBox="0 -40 200 290"', 'viewBox="-4 -16 208 204"'); }

  function ornament() {
    // a tiny knight that sits on the title plate's corner
    return piece('n', 'w', { set: 'cocoa', faces: true });
  }

  window.Art = { piece, pal, palHead, ornament, SETS, O };
})();
