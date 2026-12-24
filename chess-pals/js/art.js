// eye rings: a cream oval behind every open eye, as Tumble has (Jaime, 2026-12-21)
/* Chess Pals: ALL the art lives here (pieces, opponents, ornament), as inline SVG strings, so any of it can be
   swapped later without touching the game. House style: flat fills, one warm-brown outline (#7a4e32),
   dot eyes, pink cheeks, no gradients or gloss.
   Pieces:    Art.piece(type, side)        type 'p','n','b','r','q','k'; side 'w' | 'b'
   Opponents: Art.pal(name, pose)          name 'bunny' | 'lion' | 'baba' (and 'alligator', who only finishes an old saved game); pose 'idle' | 'tada' | 'think' | 'sad'
              Art.palHead(name, pose)      the same, cropped to the head (for small portraits)
   Ornament:  Art.ornament()               the little piece that sits on the title plate */
(function () {
  'use strict';
  const O = '#7a4e32', CH = '#ffb0c0', SW = 5;
  let uid = 0;
  const id = (p) => 'cp' + p + (++uid);

  /* ======================================================================================
     PIECES: "Classic, plain" (Jaime's pick, 2026-12-20). Chunky Staunton silhouettes with no faces, cute
     through shape alone. Every detail is the piece's own colour: one tone darker on the cream side and
     one lighter on the cocoa side (no yellow, no pink). Drawn in a 100x100 box standing on y = 94.
     Outline is the house method: all parts stroked brown at double width, then all filled, so touching
     parts read as one shape with one outline.
     ====================================================================================== */
  const SETS = {
    // f = body, d = collar and disc, t = detail tone (crown band, pearls, jewel, mane)
    classic: { label: 'Classic', w: { f: '#fffaf2', d: '#ecd8c0', t: '#e2c9ad' }, b: { f: '#94603f', d: '#774a30', t: '#b98a66' } },
  };
  const circ = (x, y, r) => `M${x - r},${y} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0 Z`;
  const BASE = 'M18,87 C18,81 22,79 28,79 H72 C78,79 82,81 82,87 C82,92 79,94 74,94 H26 C21,94 18,92 18,87 Z';
  const COLLAR = 'M27,80 C27,74 37,72 50,72 C63,72 73,74 73,80 Z';
  const disc = (y, hw) => `M${50 - hw},${y} C${50 - hw},${y - 4} ${50 - hw * 0.5},${y - 6} 50,${y - 6} C${50 + hw * 0.5},${y - 6} ${50 + hw},${y - 4} ${50 + hw},${y} C${50 + hw},${y + 4} ${50 + hw * 0.5},${y + 5} 50,${y + 5} C${50 - hw * 0.5},${y + 5} ${50 - hw},${y + 4} ${50 - hw},${y} Z`;
  const stem = (top, tw, bw) => `M${50 - bw},75 C${50 - bw + 2},${top + 10} ${50 - tw - 1},${top + 4} ${50 - tw},${top} H${50 + tw} C${50 + tw + 1},${top + 4} ${50 + bw - 2},${top + 10} ${50 + bw},75 Z`;
  const KBAND = 'M33,28 C35,19 42,15 50,15 C58,15 65,19 67,28 C60,25 55,24 50,24 C45,24 40,25 33,28 Z';
  const PARTS = {
    p: [BASE, COLLAR, stem(56, 5, 12), disc(57, 16), circ(50, 38, 15)],
    r: [BASE, COLLAR, 'M31,76 L34,46 H66 L69,76 Z', 'M28,47 V23 Q28,21 30,21 H37 Q39,21 39,23 V29 H45 V23 Q45,21 47,21 H53 Q55,21 55,23 V29 H61 V23 Q61,21 63,21 H70 Q72,21 72,23 V47 Z'],
    b: [BASE, COLLAR, stem(58, 5, 11), disc(59, 15), 'M50,15 C61,23 68,34 66,45 C64,53 58,56 50,56 C42,56 36,53 34,45 C32,34 39,23 50,15 Z', circ(50, 10, 5)],
    q: [BASE, COLLAR, stem(53, 6, 14), disc(55, 18), 'M33,52 L29,28 C37,32 44,34 50,34 C56,34 63,32 71,28 L67,52 Z', circ(50, 21, 6.5)],
    k: [BASE, COLLAR, stem(51, 6, 14), disc(53, 18), 'M34,50 L32,27 C40,30 45,31 50,31 C55,31 60,30 68,27 L66,50 Z', KBAND, 'M46.5,1 H53.5 V5 H57.5 V11 H53.5 V16 H46.5 V11 H42.5 V5 H46.5 Z'],
    n: [BASE, COLLAR, 'M32,76 C31,66 34,59 40,53 C34,53 27,52 23,48 C18,44 19,37 24,33 C29,27 36,22 44,19 L46,9 C46,7 48,6 50,7 L56,15 C68,18 74,29 73,43 C72,57 69,68 68,76 Z'],
  };
  const line = (d, w = 3.4) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

  function piece(type, side = 'w') {
    const S = SETS.classic[side === 'b' ? 'b' : 'w'], P = PARTS[type];
    let o = `<g stroke="${O}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round" fill="${O}">` + P.map((d) => `<path d="${d}"/>`).join('') + `</g>`;
    o += `<g fill="${S.f}">` + P.map((d) => `<path d="${d}"/>`).join('') + `</g>`;
    o += `<path d="${COLLAR}" fill="${S.d}"/>`;
    if (type === 'r') o += `<path d="M34,47 H66" stroke="${S.d}" stroke-width="4"/><path d="M45,76 V67 C45,63 55,63 55,67 V76 Z" fill="${S.d}"/><rect x="47.5" y="52" width="5" height="8" rx="2.5" fill="${S.d}"/>`;
    if (type === 'b') o += `<path d="${disc(59, 15)}" fill="${S.d}"/>` + line('M57,24 L46,37', 3.6);
    if (type === 'q') o += `<path d="${disc(55, 18)}" fill="${S.d}"/>` + [[30, 27], [40, 32], [50, 34], [60, 32], [70, 27]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.2" fill="${S.t}" stroke="${O}" stroke-width="2.6"/>`).join('');
    if (type === 'k') o += `<path d="${disc(53, 18)}" fill="${S.d}"/><path d="${KBAND}" fill="${S.t}"/>` + line('M33,28 C40,25 45,24 50,24 C55,24 60,25 67,28', 2.4) +
      `<path d="M50,16.5 L52.6,19.8 L50,23 L47.4,19.8 Z" fill="${S.f}" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>`;
    if (type === 'n') {
      o += `<path d="M59,17 C67,22 70,32 69,44 C68,56 66,67 65,75 L60,75 C61,64 63,54 63,44 C63,32 61,25 55,20 Z" fill="${S.t}"/>`;
      o += `<path d="M24,33 C21,37 21,42 25,45 C28,48 33,48 37,47 C34,42 31,37 24,33 Z" fill="${S.d}"/><path d="M50,10 L54,15 L50,16 Z" fill="${S.d}"/>`;
      o += `<circle cx="27" cy="39" r="1.7" fill="${O}"/><ellipse cx="45" cy="29" rx="2.6" ry="3" fill="${O}"/>`;
    }
    // pawns stand a little shorter than everyone else
    if (type === 'p') o = `<g transform="translate(50,94) scale(0.88) translate(-50,-94)">${o}</g>`;
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" class="pc"><ellipse cx="50" cy="95" rx="30" ry="3.6" fill="#000" opacity=".1"/>${o}</svg>`;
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
    // soft oval brows (Jaime, 2026-12-22): o.brow = their colour, 26 above the eye's centre; sad, they tip up at the inner ends
    const ov = (cy, t) => o.brow ? [100 - dx, 100 + dx].map((x, i) => `<ellipse cx="${x}" cy="${cy}" rx="6.5" ry="3.6" fill="${o.brow}"${t ? ` transform="rotate(${i ? t : -t} ${x} ${cy})"` : ""}/>`).join("") : "";
    // o.lash: one lash at each eye's outer top corner, tucked behind the eye's white ring
    const ls = (cy) => o.lash ? `<path d="M${100 - dx - 3.98},${cy - 5.81} L${100 - dx - 11.91},${cy - 8.86} M${100 + dx + 3.98},${cy - 5.81} L${100 + dx + 11.91},${cy - 8.86}" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>` : "";
    if (o.happy) return ov(y - 27) + `<path d="M${100 - dx - 8},${y + 1} Q${100 - dx},${y - 9} ${100 - dx + 8},${y + 1} M${100 + dx - 8},${y + 1} Q${100 + dx},${y - 9} ${100 + dx + 8},${y + 1}" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`;
    if (o.sad) return ls(y + 1.13) + `<ellipse cx="${100 - dx}" cy="${y + 1.13}" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="${100 - dx}" cy="${y + 1.13}" rx="4.64" ry="9.06" fill="${O}"/><ellipse cx="${100 + dx}" cy="${y + 1.13}" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="${100 + dx}" cy="${y + 1.13}" rx="4.64" ry="9.06" fill="${O}"/>` +
      (o.brow ? ov(y + 1.13 - 27, 20) : `<path d="M${100 - dx - 9},${y - 13} L${100 - dx + 5},${y - 17} M${100 + dx + 9},${y - 13} L${100 + dx - 5},${y - 17}" stroke="${O}" stroke-width="4" stroke-linecap="round"/>`);
    return ov(y - 27) + ls(y - 1) + `<ellipse cx="${100 - dx}" cy="${y - 1}" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="${100 - dx}" cy="${y - 1}" rx="5.33" ry="10.4" fill="${O}"/><ellipse cx="${100 + dx}" cy="${y - 1}" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="${100 + dx}" cy="${y - 1}" rx="5.33" ry="10.4" fill="${O}"/>` +
      `<circle cx="${100 - dx + 1.82}" cy="${y - 5.68}" r="1.71" fill="#fff"/><circle cx="${100 + dx + 1.82}" cy="${y - 5.68}" r="1.71" fill="#fff"/>`;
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
    // s.headW: a head narrower than the house width about its centre line (Baba's is 92%, as in his own game)
    const hu = s.headW ? `transform="translate(0,-${UP}) translate(100,0) scale(${s.headW},1) translate(-100,0)"` : HU;
    const tfL = up ? `transform="rotate(${RAISE} 64 182)"` : '';
    const ears = s.ears || [];
    const parts = [...ears.map((d) => [d, 1]), [BODY], ...(up ? [[joint(76)]] : []), [ARM_L, 0, tfL], [ARM_R], [s.head || HEAD, 1], ...(s.extra || []).map((d) => [d, 1])];
    const P = ([d, u, tf]) => `<path d="${d}"${u ? ' ' + hu : ''}${tf ? ' ' + tf : ''}/>`;
    const bc = id('bc'), hc = id('hc');
    let o = `<svg viewBox="0 -40 200 290" xmlns="http://www.w3.org/2000/svg" class="pal">`;
    o += `<defs><clipPath id="${bc}"><path d="${BODY}"/><path d="${ARM_L}" ${tfL}/><path d="${ARM_R}"/>${up ? `<path d="${joint(76)}"/>` : ''}</clipPath>` +
      `<clipPath id="${hc}"><path d="${s.head || HEAD}" ${hu}/></clipPath></defs>`;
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
    o += s.neck || '';   // a neckerchief: over the body, tucked under the head
    o += `<path d="${s.head || HEAD}" fill="${s.headFill || s.fur}" ${hu}/>`;
    // chin line (the house neck rule, as in Carrot Patch): the head's lower outline drawn over the body, so the head
    // reads as sitting on top of it. Pals opt in with chin: true (Daisy, 2026-12-21)
    if (s.chin) {
      const oc = id('oh'), hd = s.head || HEAD;
      const hdUp = hd.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${x},${+(y - UP).toFixed(1)}`);
      // with something at the neck, the chin line is drawn only where it crosses that (the house neck rule)
      const nm = id('nm'), full = !s.neck;
      o += `<defs>` + (full ? `<clipPath id="${oc}l"><rect x="-60" y="120" width="320" height="200"/></clipPath>`
        : `<style>.mk-nk *{fill:#fff!important;stroke:#fff!important}</style><mask id="${nm}" maskUnits="userSpaceOnUse" x="-60" y="-60" width="320" height="380"><g class="mk-nk">${s.neck}</g></mask>`) +
        `<clipPath id="${oc}"><path d="M-60,-60 H260 V320 H-60 Z ${hdUp}" clip-rule="evenodd"/></clipPath></defs>` +
        `<g clip-path="url(#${oc})"><g${full ? ` clip-path="url(#${oc}l)"` : ''}><path d="${hd}" fill="none" stroke="${O}" stroke-width="${SW * 2}" stroke-linejoin="round" ${hu}${full ? '' : ` mask="url(#${nm})"`}/></g></g>`;
    }
    o += `<g ${hu}>${s.earIn || ''}</g>`;
    if (s.headPatch) o += `<g clip-path="url(#${hc})"><g ${hu}>${s.headPatch}</g></g>`;
    const f = { happy: pose === 'tada', open: up, think: pose === 'think', sad: pose === 'sad' };
    o += `<g ${hu}>${s.face(f)}${typeof s.hat === 'function' ? s.hat() : s.hat || ''}</g>`;
    o += s.item || '';
    if (pose === 'sad') o += `<path d="M150,90 C146,98 146,104 150,106 C154,104 154,98 150,90 Z" fill="#9fd3f5" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>`;
    return o + `</svg>`;
  }

  const PALS = {};

  // DAISY the BUNNY (easy, Jaime's pick 2026-12-20, replacing the horse). Since 2026-12-21 she is drawn exactly like the
  // Carrot Patch bunny (one house bunny, Jaime's pick): tall rounded ears with pink insides, a little pink triangle nose,
  // three whiskers a side; only her colours are her own (peachy cream). A cotton tail; holds a pawn.
  PALS.bunny = (() => {
    const FUR = '#f8e5d8', IN = '#ffc2d0', BELLY = '#fffaf3';
    return {
      fur: FUR, ears: both('M66,66 C58,40 56,6 62,-16 C66,-30 82,-30 86,-16 C90,6 90,40 86,62 Z'), belly: BELLY, paws: BELLY, chin: true,
      earIn: `<path d="M70,56 C66,34 64,10 68,-8 C70,-16 78,-16 79,-8 C82,10 82,34 80,54 Z" fill="${IN}"/>` +
        `<path d="M130,56 C134,34 136,10 132,-8 C130,-16 122,-16 121,-8 C118,10 118,34 120,54 Z" fill="${IN}"/>`,
      tail: `<circle cx="142" cy="220" r="15" fill="${BELLY}" stroke="${O}" stroke-width="${SW}"/>`,
      face: (o) => eyes({ ...o, ey: 116, brow: "#fffaf2", lash: true }) + cheeks(134) +
        `<path d="M45,127 L23,122 M44,133 L20,133 M45,139 L23,144 M155,127 L177,122 M156,133 L180,133 M155,139 L177,144" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>` +
        `<path d="M95,124 L105,124 L100,129 Z" fill="#ff8fb0" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>` + mouth(133, o),
      item: held('p', 'w', 164, 204, 0.5),
    };
  })();

  // PICKLE the ALLIGATOR (was medium until 2026-12-24, when Lion took Medium and Baba took Hard; kept only so a saved game against him can finish; named by Jaime 2026-12-23, after her own alligator plush; no freckles since then). Mint-green, eyes up on two bumps (like Gordon), a wide rounded snout with nostril dots,
  // a soft belly with scutes, a stubby tail; one smile, no teeth. Holds a bishop.
  PALS.alligator = (() => {
    const FUR = '#8fd19a', BELLY = '#eaf6c9', DARK = '#6fbb7d';
    const bump = (cx) => `M${cx - 22},74 C${cx - 22},58 ${cx - 12},48 ${cx},48 C${cx + 12},48 ${cx + 22},58 ${cx + 22},74 C${cx + 22},86 ${cx + 12},94 ${cx},94 C${cx - 12},94 ${cx - 22},86 ${cx - 22},74 Z`;
    const tail = 'M132,214 C150,222 176,226 196,214 C202,210 200,204 194,204 C176,206 156,202 138,194 Z';
    return {
      fur: FUR, chin: true, ears: [bump(64), bump(136)],
      extra: ['M86,56 C86,44 94,40 100,40 C106,40 114,44 114,56 Z', 'M150,96 C160,92 170,96 172,104 L160,108 Z', 'M50,96 C40,92 30,96 28,104 L40,108 Z'],
      tail: `<path d="${tail}" fill="${FUR}" stroke="${O}" stroke-width="${SW}" stroke-linejoin="round"/><path d="M160,214 L166,206 M176,216 L182,209" stroke="${DARK}" stroke-width="4" stroke-linecap="round"/>`,
      belly: BELLY, bellyRx: 26, bellyRy: 26,
      body: `<path d="M80,192 H120 M78,206 H122 M82,220 H118" stroke="#d3e8a8" stroke-width="3.4" stroke-linecap="round"/>`,
      headPatch: `<path d="M44,128 C44,114 70,108 100,108 C130,108 156,114 156,128 C156,148 132,160 100,160 C68,160 44,148 44,128 Z" fill="#a6dcae"/>` +
        ``,
      face: (o) => (o.happy ? `<path d="M56,74 Q64,65 72,74 M128,74 Q136,65 144,74" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`
        : o.sad ? `<ellipse cx="64" cy="75.13" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="64" cy="75.13" rx="4.64" ry="9.06" fill="${O}"/><ellipse cx="136" cy="75.13" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="136" cy="75.13" rx="4.64" ry="9.06" fill="${O}"/><path d="M54,61 L68,57 M146,61 L132,57" stroke="${O}" stroke-width="4" stroke-linecap="round"/>`
          : `<ellipse cx="64" cy="73" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="64" cy="73" rx="5.33" ry="10.4" fill="${O}"/><ellipse cx="136" cy="73" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="136" cy="73" rx="5.33" ry="10.4" fill="${O}"/><circle cx="65.82" cy="68.32" r="1.71" fill="#fff"/><circle cx="137.82" cy="68.32" r="1.71" fill="#fff"/>`) +
        cheeks(124, 52) + `<ellipse cx="90" cy="118" rx="3" ry="2.2" fill="${O}"/><ellipse cx="110" cy="118" rx="3" ry="2.2" fill="${O}"/>` +
        (o.open ? `<path d="M74,134 Q100,156 126,134 Z" fill="#e8687f" stroke="${O}" stroke-width="3.2" stroke-linejoin="round"/>`
          : o.sad ? `<path d="M82,144 Q100,132 118,144" fill="none" stroke="${O}" stroke-width="3.6" stroke-linecap="round"/>`
            : o.think ? `<path d="M86,138 H114" stroke="${O}" stroke-width="3.6" stroke-linecap="round"/>`
              : `<path d="M70,132 Q100,150 130,132" fill="none" stroke="${O}" stroke-width="3.6" stroke-linecap="round"/><path d="M78,136 L82,143 L86,139 Z M122,136 L118,143 L114,139 Z" fill="#fff" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>`),
      item: held('b', 'w', 164, 200, 0.5),
    };
  })();

  // The LION (medium since 2026-12-24, the "king"; Jaime's own plush). Golden with a big round mane behind the head (scalloped), a little crown,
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
      fur: FUR, chin: true,
      // the ears join the head outline, as every house animal's do (Jaime, 2026-12-21); only the mane sits behind
      ears: ["M46,70 C44,52 52,42 64,44 C74,46 80,56 78,70 Z", "M154,70 C156,52 148,42 136,44 C126,46 120,56 122,70 Z"],
      earIn: `<ellipse cx="62" cy="59" rx="9" ry="10" fill="#ffb6c6"/><ellipse cx="138" cy="59" rx="9" ry="10" fill="#ffb6c6"/>`,
      behind: `<g transform="translate(0,-${UP})"><path d="${mane}" fill="${MANE}" stroke="${O}" stroke-width="${SW}" stroke-linejoin="round"/></g>`,
      tail: `<path d="${tail}" fill="none" stroke="${O}" stroke-width="13" stroke-linecap="round"/><path d="${tail}" fill="none" stroke="${FUR}" stroke-width="5" stroke-linecap="round"/>` +
        `<path d="M182,194 C172,190 172,176 182,172 C188,176 196,180 194,190 C192,196 186,196 182,194 Z" fill="${MANE}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>`,
      belly: '#fff0d0',
      headPatch: `<path d="M68,136 C68,122 84,116 100,124 C116,116 132,122 132,136 C132,150 116,156 100,150 C84,156 68,150 68,136 Z" fill="${MUZ}"/>`,
      face: (o) => eyes({ ...o, ey: 108, edx: 24, brow: "#fffaf2" }) + cheeks(126, 46) +
        `<path d="M92,124 Q100,120 108,124 Q106,131 100,132 Q94,131 92,124 Z" fill="#c9715a" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>` + mouth(138, o) +
        `<path d="M66,134 L46,130 M66,141 L44,143 M134,134 L154,130 M134,141 L156,143" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>`,
      hat: `<g transform="translate(100,50)"><path d="M-20,6 L-22,-12 L-11,-4 L0,-16 L11,-4 L22,-12 L20,6 Z" fill="${GOLD}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><circle cx="0" cy="-2" r="3.6" fill="#ff8fb8" stroke="${O}" stroke-width="2.2"/></g>`,
      item: held('k', 'w', 164, 198, 0.52),
    };
  })();

  // BABA the conductor bear (hard). Drawn exactly as in his own game, Choo-Choo Circuit (slitherlink js/mascot-kit.js,
  // A.conductor): a faded blue-black bear, tan snout, striped conductor's cap, red neckerchief knotted at his side, and a
  // head 92% of the house width. Here he holds a queen in place of his ticket.
  PALS.baba = (() => {
    const FUR = '#8983aa', SNOUT = '#d2a77c', RED = '#e5534b', CAP = '#7fa7d6', CAPD = '#5b7fb4';
    const ear = (cx) => `M${cx - 22},72 C${cx - 22},58 ${cx - 12},48 ${cx},48 C${cx + 12},48 ${cx + 22},58 ${cx + 22},72 C${cx + 22},86 ${cx + 12},94 ${cx},94 C${cx - 12},94 ${cx - 22},86 ${cx - 22},72 Z`;
    const crown = 'M54,80 C50,50 70,30 100,30 C130,30 150,50 146,80 Z';
    let stripes = ''; for (let x = 56; x <= 146; x += 11) stripes += `<rect x="${x}" y="26" width="4.5" height="60" fill="#fffaf3"/>`;
    return {
      fur: FUR, chin: true, headW: 0.92, ears: [ear(40), ear(160)],
      earIn: `<circle cx="40" cy="72" r="11" fill="#c9b3cc"/><circle cx="160" cy="72" r="11" fill="#c9b3cc"/>`,
      belly: '#a29dbf', bellyRx: 22, bellyRy: 22,
      headPatch: `<ellipse cx="100" cy="135" rx="27" ry="20" fill="${SNOUT}"/>`,
      neck: `<path d="M56,148 Q100,162 144,148 L142,168 Q100,186 58,168 Z" fill="${RED}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>` +
        `<path transform="rotate(90 72 172)" d="M72,174 L50,198 L62,204 Z M72,174 L70,206 L82,202 Z" fill="${RED}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>` +
        `<ellipse cx="72" cy="172" rx="9" ry="7.5" fill="#d8433b" stroke="${O}" stroke-width="3.6"/>`,
      face: (o) => eyes({ ...o, brow: '#c9b3cc' }) + cheeks(126, 48) + `<path d="M92,122 Q100,118 108,122 Q105,129 100,130 Q95,129 92,122 Z" fill="#4a3a44" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>` + mouth(137, o),
      // the cap's stripes are clipped to its crown; a fresh clip id for every drawing, as several Babas share a page
      hat: () => { const cc = id('cap'); return `<defs><clipPath id="${cc}"><path d="${crown}"/></clipPath></defs><path d="${crown}" fill="${CAP}"/><g clip-path="url(#${cc})">${stripes}</g>` +
        `<path d="${crown}" fill="none" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>` +
        `<path d="M50,80 Q100,70 150,80 Q154,92 140,92 Q100,84 60,92 Q46,92 50,80 Z" fill="${CAPD}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>` +
        `<rect x="90" y="54" width="20" height="13" rx="3" fill="#ffd166" stroke="${O}" stroke-width="3"/>`; },
      item: held('q', 'w', 164, 198, 0.52),
    };
  })();

  function pal(name, pose = 'idle') { return build(PALS[name], pose); }
  // the head and shoulders only, for small round portraits
  function palHead(name, pose = 'idle') { return pal(name, pose).replace('viewBox="0 -40 200 290"', 'viewBox="-4 -16 208 204"'); }

  function ornament() {
    // a tiny knight that sits on the title plate's corner
    return piece('n', 'w');
  }

  window.Art = { piece, pal, palHead, ornament, SETS, O };
})();
