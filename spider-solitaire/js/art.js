/* Spider Solitaire: all the art, drawn in code (flat house style, warm-brown outline).
   Everything that draws lives here so a deck can be swapped without touching the game.
   Cards use a 100 x 140 viewBox. Characters use their own units and are placed with transforms.

   Art.card(card, deck)  -> <svg> for a face-up card   (card = { suit, rank })  rank 1..13
   Art.back(deck)        -> <svg> for a card back
   Art.pip(suit, x, y, size, colour, outline)
   Art.lacey(pose)       -> <svg> of Lacey the spider, the game's mascot ('idle' | 'tada' | 'peek')
   Art.DECKS             -> the deck options (court-card concept, back, suit colours)            */
window.Art = (() => {
  const O = '#7a4e32';          // the one outline colour
  const CREAM = '#fffaf3', BLUSH = '#ffb0c0', PINK = '#ffb8c8';
  const SUITS = ['spades', 'hearts', 'diamonds', 'clubs'];
  const RANKS = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  let uid = 0;
  const id = (s) => `ss${s}${++uid}`;

  /* ---------- suit colours ---------- */
  const COLOURS = {
    classic: { hearts: '#e4506a', diamonds: '#e4506a', spades: '#4a4370', clubs: '#4a4370' },
    four:    { hearts: '#e4506a', diamonds: '#ee8a32', spades: '#4a4370', clubs: '#3c9467' },
  };
  // the soft tint behind each suit's court portrait
  const TINT = { hearts: '#ffe3e6', diamonds: '#ffead6', spades: '#e8e4f6', clubs: '#ddf1e4' };
  const TINT4 = TINT, TINT2 = { hearts: '#ffe3e6', diamonds: '#ffe3e6', spades: '#e8e4f6', clubs: '#e8e4f6' };

  /* ---------- suit shapes, in a unit box centred on 0,0 ---------- */
  const SHAPES = {
    hearts: [['path', 'M0,0.42 C-0.12,0.32 -0.5,0.08 -0.5,-0.14 C-0.5,-0.34 -0.33,-0.45 -0.18,-0.43 C-0.08,-0.42 -0.02,-0.36 0,-0.29 C0.02,-0.36 0.08,-0.42 0.18,-0.43 C0.33,-0.45 0.5,-0.34 0.5,-0.14 C0.5,0.08 0.12,0.32 0,0.42 Z']],
    diamonds: [['path', 'M0,-0.49 C0.1,-0.33 0.24,-0.15 0.39,0 C0.24,0.15 0.1,0.33 0,0.49 C-0.1,0.33 -0.24,0.15 -0.39,0 C-0.24,-0.15 -0.1,-0.33 0,-0.49 Z']],
    spades: [['path', 'M0,-0.47 C0.12,-0.33 0.48,-0.13 0.48,0.07 C0.48,0.26 0.31,0.34 0.18,0.32 C0.11,0.31 0.06,0.27 0.04,0.23 Q0.06,0.36 0.17,0.45 H-0.17 Q-0.06,0.36 -0.04,0.23 C-0.06,0.27 -0.11,0.31 -0.18,0.32 C-0.31,0.34 -0.48,0.26 -0.48,0.07 C-0.48,-0.13 -0.12,-0.33 0,-0.47 Z']],
    clubs: [['circle', 0, -0.23, 0.205], ['circle', -0.235, 0.07, 0.205], ['circle', 0.235, 0.07, 0.205], ['circle', 0, 0.02, 0.12],
      ['path', 'M-0.055,0.1 Q-0.04,0.33 -0.17,0.45 H0.17 Q0.04,0.33 0.055,0.1 Z']],
  };
  const shapeEl = (p, attrs) => (p[0] === 'path' ? `<path d="${p[1]}" ${attrs}/>` : `<circle cx="${p[1]}" cy="${p[2]}" r="${p[3]}" ${attrs}/>`);
  /* a suit pip with one clean outline all round (outline drawn underneath at double width, fill on top) */
  // house eyes (Jaime, 2026-12-20): tall ovals at +30%. r = the old round dot's radius; s = r / 6.2 (house-eyes-spec.md)
  const r4 = (n) => Math.round(n * 1e4) / 1e4;
  function eye(cx, cy, r, fill, hl = false) {
    const k = r / 6.2;
    let e = `<ellipse cx="${r4(cx)}" cy="${r4(cy - k)}" rx="${r4(5.33 * k)}" ry="${r4(10.4 * k)}" fill="${fill}"/>`;
    if (hl) e += `<circle cx="${r4(cx + 1.82 * k)}" cy="${r4(cy - 5.68 * k)}" r="${r4(1.71 * k)}" fill="#fff"/>`;
    return e;
  }
  function pip(suit, x, y, size, colour, outline = 1.4, face = false, rot = 0) {
    const w = outline / size;
    let s = `<g transform="translate(${x} ${y}) scale(${size})${rot ? ` rotate(${rot})` : ''}">`;
    if (outline > 0) s += SHAPES[suit].map((p) => shapeEl(p, `fill="${O}" stroke="${O}" stroke-width="${2 * w}" stroke-linejoin="round"`)).join('');
    s += SHAPES[suit].map((p) => shapeEl(p, `fill="${colour}"`)).join('');
    if (face) {
      // a little face for the aces: dot eyes, pink cheeks, a tiny smile (cream eyes on the dark suits)
      const dark = colour === COLOURS.classic.spades || colour === COLOURS.four.clubs;
      const ink = dark ? '#fff4e6' : (FACE_INK[colour] || O), fy = suit === 'spades' || suit === 'clubs' ? 0.05 : -0.06;
      s += eye(-0.13, fy, 0.045, ink) + eye(0.13, fy, 0.045, ink);
      s += `<ellipse cx="-0.23" cy="${fy + 0.09}" rx="0.06" ry="0.035" fill="${BLUSH}" opacity="${dark ? 0.85 : 1}"/><ellipse cx="0.23" cy="${fy + 0.09}" rx="0.06" ry="0.035" fill="${BLUSH}" opacity="${dark ? 0.85 : 1}"/>`;
      s += `<path d="M-0.05,${fy + 0.07} Q-0.025,${fy + 0.11} 0,${fy + 0.075} Q0.025,${fy + 0.11} 0.05,${fy + 0.07}" fill="none" stroke="${ink}" stroke-width="0.022" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    return s + '</g>';
  }

  /* ---------- number-card pip layouts (x, y in card units) ---------- */
  const L = 31, M = 50, R = 69;
  const LAYOUT = {
    2: [[M, 54], [M, 120]],
    3: [[M, 52], [M, 87], [M, 122]],
    4: [[L, 54], [R, 54], [L, 120], [R, 120]],
    5: [[L, 54], [R, 54], [M, 87], [L, 120], [R, 120]],
    6: [[L, 54], [R, 54], [L, 87], [R, 87], [L, 120], [R, 120]],
    7: [[L, 54], [R, 54], [M, 70.5], [L, 87], [R, 87], [L, 120], [R, 120]],
    8: [[L, 54], [R, 54], [M, 70.5], [L, 87], [R, 87], [M, 103.5], [L, 120], [R, 120]],
    9: [[L, 51], [R, 51], [L, 74], [R, 74], [M, 87], [L, 100], [R, 100], [L, 123], [R, 123]],
    10: [[L, 51], [R, 51], [M, 62.5], [L, 74], [R, 74], [L, 100], [R, 100], [M, 111.5], [L, 123], [R, 123]],
  };

  /* ---------- characters for the court cards ----------
     Busts in their own units: head centred on 0,0 (about 48 wide), shoulders below to y≈62.
     Flat fills, brown outline, dot eyes, pink cheeks. Accessories tuck under the head (neck rule). */
  const SW = 2.4, SW2 = 1.8;
  const ln = (w = SW) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const HEAD = 'M-25,2 C-25,-17 -13,-25 0,-25 C13,-25 25,-17 25,2 C25,16 13,23 0,23 C-13,23 -25,16 -25,2 Z';
  const mirror = (d) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${(-x).toString()},${y}`);
  const face = (opt = {}) => {
    const ey = opt.ey ?? 3, ex = opt.ex ?? 9, ink = opt.ink || O;
    let s = `<ellipse cx="${-ex - 6}" cy="${ey + 7}" rx="4.6" ry="2.8" fill="${BLUSH}"/><ellipse cx="${ex + 6}" cy="${ey + 7}" rx="4.6" ry="2.8" fill="${BLUSH}"/>`;
    if (opt.sleepy) s += `<path d="M${-ex - 3},${ey} Q${-ex},${ey + 3} ${-ex + 3},${ey} M${ex - 3},${ey} Q${ex},${ey + 3} ${ex + 3},${ey}" fill="none" ${ln(SW2)} stroke="${ink}"/>`;
    else s += eye(-ex, ey, 2.6, ink) + eye(ex, ey, 2.6, ink);
    if (opt.muzzle) s += `<ellipse cx="0" cy="${ey + 8}" rx="8" ry="5.6" fill="${opt.muzzle}"/>`;
    if (opt.nose) s += `<path d="M-2.6,${ey + 5.4} H2.6 L0,${ey + 8} Z" fill="${opt.nose}" ${ln(1.2)}/>`;
    s += `<path d="M-3.2,${ey + 9} Q-1.6,${ey + 11.4} 0,${ey + 9.4} Q1.6,${ey + 11.4} 3.2,${ey + 9}" fill="none" ${ln(1.5)} stroke="${ink}"/>`;
    return s;
  };

  // shoulders in the suit's colour with a cream trim; drawn before the head so the head's outline is the only chin line
  function robe(col, trim = CREAM, extra = '') {
    return `<path d="M-36,64 C-37,40 -25,24 0,24 C25,24 37,40 36,64 Z" fill="${col}" ${ln()}/>` +
      `<path d="M-14,25.5 L0,44 L14,25.5 C9,24.4 4,24 0,24 C-4,24 -9,24.4 -14,25.5 Z" fill="${trim}" ${ln(SW2)}/>` + extra;
  }
  // two round paws holding the suit's pip in front of the robe
  function holding(suit, col, fur) {
    return pip(suit, 0, 39, 16, col, 1.3) +
      `<ellipse cx="-9" cy="43" rx="4.6" ry="4" fill="${fur}" ${ln(SW2)}/><ellipse cx="9" cy="43" rx="4.6" ry="4" fill="${fur}" ${ln(SW2)}/>`;
  }
  // rank headwear: Jack a little cap with a feather, Queen a tiara, King a crown; each carries the suit's colour
  function hat(rank, col, y = -22) {
    if (rank === 11) return `<g transform="translate(0 ${y})"><path d="M14,-6 C20,-14 26,-14 28,-9 C24,-10 20,-7 16,-2 Z" fill="${CREAM}" ${ln(SW2)}/>` +
      `<path d="M-19,4 C-19,-9 -9,-14 1,-14 C12,-14 20,-8 20,2 C10,-1 -8,-1 -19,4 Z" fill="${col}" ${ln()}/>` +
      `<circle cx="1" cy="-14.5" r="3" fill="${CREAM}" ${ln(SW2)}/></g>`;
    if (rank === 12) return `<g transform="translate(0 ${y + 1})"><path d="M-15,3 L-13,-8 L-6,-2 L0,-13 L6,-2 L13,-8 L15,3 C5,0 -5,0 -15,3 Z" fill="#ffd36a" ${ln(SW2)}/>` +
      `<circle cx="0" cy="-4" r="3.2" fill="${col}" ${ln(1.3)}/></g>`;
    return `<g transform="translate(0 ${y - 2})"><path d="M-17,5 L-18,-12 L-9,-4 L0,-16 L9,-4 L18,-12 L17,5 C6,2 -6,2 -17,5 Z" fill="#ffd36a" ${ln()}/>` +
      `<circle cx="-18" cy="-13" r="2.4" fill="${CREAM}" ${ln(1.2)}/><circle cx="18" cy="-13" r="2.4" fill="${CREAM}" ${ln(1.2)}/><circle cx="0" cy="-17" r="2.6" fill="${CREAM}" ${ln(1.2)}/>` +
      `<rect x="-4" y="-5" width="8" height="7" rx="2.5" fill="${col}" ${ln(1.3)}/></g>`;
  }

  // each kind draws: [behind the robe, ears/behind the head, the head itself, on top of the head]
  const KINDS = {
    bunny: { fur: '#fffdf8', paw: '#fffdf8',
      ears: () => { const e = 'M-11,-19 C-18,-40 -13,-50 -6,-48 C0,-45 0,-32 -2,-21 Z', i = 'M-9,-24 C-13,-38 -10,-45 -7,-44 C-3,-41 -3,-33 -4,-26 Z';
        return `<path d="${e}" fill="#fffdf8" ${ln()}/><path d="${mirror(e)}" fill="#fffdf8" ${ln()}/><path d="${i}" fill="${PINK}"/><path d="${mirror(i)}" fill="${PINK}"/>`; },
      head: () => `<path d="${HEAD}" fill="#fffdf8" ${ln()}/>` + face({ nose: '#ff7f9c' }) },
    kitty: { fur: '#ffd3a1', paw: '#ffd3a1',
      ears: () => { const e = 'M-22,-8 C-24,-22 -23,-32 -20,-36 C-14,-32 -8,-26 -4,-22 Z', i = 'M-18,-14 L-18,-29 L-9,-21 Z';
        return `<path d="${e}" fill="#ffd3a1" ${ln()}/><path d="${mirror(e)}" fill="#ffd3a1" ${ln()}/><path d="${i}" fill="${PINK}"/><path d="${mirror(i)}" fill="${PINK}"/>`; },
      head: () => `<path d="${HEAD}" fill="#ffd3a1" ${ln()}/><path d="M-4,-24 C-3,-19 -3,-16 -4,-13 M4,-24 C3,-19 3,-16 4,-13 M0,-25 V-14" fill="none" stroke="#f2ae6e" stroke-width="2.6" stroke-linecap="round"/>` +
        face({ nose: '#ff7f9c' }) + `<path d="M-23,9 L-31,8 M-23,12 L-30,14 M23,9 L31,8 M23,12 L30,14" ${ln(1.2)}/>` },
    bear: { fur: '#dcae7e', paw: '#dcae7e',
      ears: () => `<circle cx="-18" cy="-19" r="8.5" fill="#dcae7e" ${ln()}/><circle cx="18" cy="-19" r="8.5" fill="#dcae7e" ${ln()}/><circle cx="-18" cy="-19" r="4.2" fill="#f3dcc0"/><circle cx="18" cy="-19" r="4.2" fill="#f3dcc0"/>`,
      head: () => `<path d="${HEAD}" fill="#dcae7e" ${ln()}/>` + face({ muzzle: '#f3dcc0', nose: '#7a4e32' }) },
    puppy: { fur: '#f6e6cf', paw: '#f6e6cf',
      ears: () => '',
      head: () => { const e = 'M-19,-18 C-31,-19 -35,-2 -30,10 C-27,15 -21,13 -19,6 C-17,-2 -15,-10 -14,-15 Z';
        return `<path d="${HEAD}" fill="#f6e6cf" ${ln()}/><path d="M6,-24 C14,-24 19,-17 18,-9 C13,-12 8,-16 6,-24 Z" fill="#d9a878"/>` +
          face({ nose: '#7a4e32', muzzle: '#fffaf0' }) + `<path d="${e}" fill="#c99560" ${ln()}/><path d="${mirror(e)}" fill="#c99560" ${ln()}/>`; } },
    kitten: { fur: '#e3dff0', paw: '#e3dff0',
      ears: () => { const e = 'M-22,-8 C-24,-22 -23,-32 -20,-36 C-14,-32 -8,-26 -4,-22 Z', i = 'M-18,-14 L-18,-29 L-9,-21 Z';
        return `<path d="${e}" fill="#e3dff0" ${ln()}/><path d="${mirror(e)}" fill="#e3dff0" ${ln()}/><path d="${i}" fill="${PINK}"/><path d="${mirror(i)}" fill="${PINK}"/>`; },
      head: () => `<path d="${HEAD}" fill="#e3dff0" ${ln()}/><path d="M-12,9 C-12,2 -6,-1 0,-1 C6,-1 12,2 12,9 C12,16 6,20 0,20 C-6,20 -12,16 -12,9 Z" fill="#fffaf3"/>` +
        face({ nose: '#ff7f9c' }) + `<path d="M-23,9 L-31,8 M-23,12 L-30,14 M23,9 L31,8 M23,12 L30,14" ${ln(1.2)}/>` },
    lion: { fur: '#ffd27a', paw: '#ffd27a',
      ears: () => {
        let m = 'M0,-37 ';
        for (let k = 1; k <= 12; k++) { const a0 = (k - 0.5) / 12 * Math.PI * 2, a1 = k / 12 * Math.PI * 2;
          m += `Q${(Math.sin(a0) * 44).toFixed(1)},${(-Math.cos(a0) * 42).toFixed(1)} ${(Math.sin(a1) * 35).toFixed(1)},${(-Math.cos(a1) * 34).toFixed(1)} `; }
        return `<path d="${m}Z" fill="#f2a44c" ${ln()} transform="translate(0 1)"/><circle cx="-17" cy="-20" r="6.5" fill="#ffd27a" ${ln()}/><circle cx="17" cy="-20" r="6.5" fill="#ffd27a" ${ln()}/>`; },
      head: () => `<path d="${HEAD}" fill="#ffd27a" ${ln()}/>` + face({ muzzle: '#fff1d6', nose: '#7a4e32' }) },
    // the bug garden: a bee, a ladybird and a spider (Lacey's family)
    bee: { fur: '#ffd95e', paw: '#ffd95e',
      behind: () => `<path d="M-30,34 C-46,22 -50,6 -42,2 C-34,-1 -28,14 -26,28 Z M30,34 C46,22 50,6 42,2 C34,-1 28,14 26,28 Z" fill="#dff1fb" ${ln(SW2)}/>`,
      ears: () => `<path d="M-8,-23 C-10,-34 -15,-40 -19,-42 M8,-23 C10,-34 15,-40 19,-42" fill="none" ${ln(SW2)}/><circle cx="-20" cy="-43" r="3.6" fill="#4a4370" ${ln(1.3)}/><circle cx="20" cy="-43" r="3.6" fill="#4a4370" ${ln(1.3)}/>`,
      head: () => `<path d="${HEAD}" fill="#ffd95e" ${ln()}/>` + face() },
    ladybird: { fur: '#fff1e2', paw: '#fff1e2',
      ears: () => `<path d="M-7,-23 C-9,-33 -13,-38 -17,-40 M7,-23 C9,-33 13,-38 17,-40" fill="none" ${ln(SW2)}/><circle cx="-17.5" cy="-40.5" r="3.2" fill="#4a4370" ${ln(1.2)}/><circle cx="17.5" cy="-40.5" r="3.2" fill="#4a4370" ${ln(1.2)}/>`,
      head: () => `<path d="${HEAD}" fill="#fff1e2" ${ln()}/><path d="M-24.5,-3 C-24,-18 -13,-25 0,-25 C13,-25 24,-18 24.5,-3 C14,-9 -14,-9 -24.5,-3 Z" fill="#ef5f5f" ${ln()}/>` +
        `<circle cx="-11" cy="-15" r="3" fill="#4a4370"/><circle cx="11" cy="-15" r="3" fill="#4a4370"/><circle cx="0" cy="-20" r="2.6" fill="#4a4370"/><path d="M0,-25 V-7" ${ln(1.4)}/>` + face({ ey: 5 }) },
    spider: { fur: '#c3b2ea', paw: '#c3b2ea',
      legs: () => { const leg = 'M-18,-6 C-30,-16 -40,-14 -45,-6 M-21,4 C-34,0 -42,6 -45,15 M-19,13 C-30,14 -37,22 -38,31';
        return `<path d="${leg}" fill="none" stroke="${O}" stroke-width="9.4" stroke-linecap="round"/><path d="${leg}" fill="none" stroke="#c3b2ea" stroke-width="4.6" stroke-linecap="round"/>` +
          `<path d="${mirror(leg)}" fill="none" stroke="${O}" stroke-width="9.4" stroke-linecap="round"/><path d="${mirror(leg)}" fill="none" stroke="#c3b2ea" stroke-width="4.6" stroke-linecap="round"/>`; },
      ears: function () { return this.legs(); },
      head: () => `<path d="${HEAD}" fill="#c3b2ea" ${ln()}/><path d="M-6,-22 C-4,-18 4,-18 6,-22" fill="none" stroke="#a894d8" stroke-width="2.4" stroke-linecap="round"/>` + face({ ex: 8.5 }) },
  };

  // court styles (round 2 options): arch (round 1), mirror (classic double-ended), big (large friend, no frame), buddy (the pip itself, crowned)
  function court(card, deck, colour, tint) {
    const st = deck.courtStyle || 'arch';
    if (st === 'mirror') return courtMirror(card, deck, colour, tint);
    if (st === 'big') return courtBig(card, deck, colour, tint);
    if (st === 'buddy') return courtBuddy(card, deck, colour, tint);
    return courtArch(card, deck, colour, tint);
  }
  const kindOf = (card, deck) => deck.court[card.rank - 11];
  // Storybook: like a traditional court card, two half-portraits mirrored about the middle, with a second index upside down
  function courtMirror(card, deck, colour, tint) {
    const k = kindOf(card, deck), K = KINDS[k];
    const robeCol = mix(colour, '#ffffff', 0.38);
    const ch = (K.behind ? K.behind() : '') + robe(robeCol) + holding(card.suit, colour, K.paw) + K.ears() + K.head() + hat(card.rank, colour, kindHatY(k));
    const half = `<svg x="8" y="36" width="84" height="50" viewBox="8 36 84 50" overflow="hidden"><rect x="8" y="36" width="84" height="50" fill="${tint}"/>${sparkles(card.rank).replace(/<path d="M(17|84),(92|100)[^>]*>/g, '')}<g transform="translate(50 70) scale(0.86)">${ch}</g></svg>`;
    return `<rect x="8" y="36" width="84" height="98" rx="7" fill="${tint}"/>` + half +
      `<g transform="rotate(180 50 85)">${half}</g>` +
      `<path d="M8,85 H92" stroke="${O}" stroke-width="1.3" stroke-dasharray="2 2.4"/>` +
      `<rect x="8" y="36" width="84" height="98" rx="7" fill="none" ${ln(1.6)}/>`;
  }
  // Big Friends: one large friend peeking up from the bottom edge, holding the suit like a sign; no frame
  function courtBig(card, deck, colour, tint) {
    const k = kindOf(card, deck), K = KINDS[k];
    const robeCol = mix(colour, '#ffffff', 0.45);
    const body = `<path d="M-30,64 C-33,40 -21,22 0,22 C21,22 33,40 30,64 Z" fill="${robeCol}" ${ln()}/>`;
    const sign = pip(card.suit, 0, 40, 21, colour, 1.4) + `<ellipse cx="-11" cy="46" rx="5" ry="4.4" fill="${K.paw}" ${ln(SW2)}/><ellipse cx="11" cy="46" rx="5" ry="4.4" fill="${K.paw}" ${ln(SW2)}/>`;
    const ch = (K.behind ? K.behind() : '') + body + sign + K.ears() + K.head() + hat(card.rank, colour, kindHatY(k));
    return `<circle cx="50" cy="92" r="38" fill="${tint}"/>` +
      `<svg x="2" y="27" width="96" height="111" viewBox="2 27 96 111" overflow="hidden"><g transform="translate(50 84) scale(1.12)">${ch}</g></svg>`;
  }
  // round 3 headwear for the Suit Buddies (mock sets a, b, c); local units: the band sits on y 0..5, about 36 wide
  const GOLD = '#ffd36a', GOLD2 = '#f5bf4f';
  const shine = (d) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".75"/>`;
  function buddyHat(rank, col, set, suit) {
    const band = (y0 = -1, h = 5) => `<path d="M-17,${y0 + h} L-17,${y0} C-6,${y0 - 2.6} 6,${y0 - 2.6} 17,${y0} L17,${y0 + h} C6,${y0 + h - 2.6} -6,${y0 + h - 2.6} -17,${y0 + h} Z" fill="${GOLD}" ${ln(SW2)}/>`;
    // round 9 mocks (2026-12-20): headwear that floats just above the suit, no pearls; the accent is the other suit colour
    // (lilac on the red suits, rose on the lilac ones) so nothing is red on red
    if (set === 'd' || set === 'e' || set === 'f' || set === 'g' || set === 'h') {
      const red = suit === 'hearts' || suit === 'diamonds', acc = red ? '#8f8bbb' : '#f27f98', soft = red ? '#d9d6f0' : '#ffd3dc';
      const capBand = `<path d="M-18,3 C-8,-1 9,-1 19,2 L18.6,6 C9,2.6 -8,2.6 -17.6,7 Z" fill="${GOLD}" ${ln(1.3)}/>`;
      const cap = (fill) => `<path d="M-18,3 C-21,-8 -8,-15 3,-14 C14,-13 22,-6 19,2 C9,-1 -8,-1 -18,3 Z" fill="${fill}" ${ln()}/>` + shine('M-11,-8 C-6,-11 0,-12 5,-11.4');
      const flower = (x, y, r, c) => `<g transform="translate(${x} ${y})">${[0, 90, 180, 270].map((t) => `<ellipse cx="0" cy="${-r * 0.55}" rx="${r * 0.45}" ry="${r * 0.6}" fill="${CREAM}" ${ln(1)} transform="rotate(${t + 45})"/>`).join('')}<circle r="${r * 0.32}" fill="${c}" ${ln(0.9)}/></g>`;
      // round 10 mocks: Storybook with a gold circlet for the Jack, a plainer little cousin of the Queen's tiara
      if ((set === 'g' || set === 'h') && rank === 11) {
        const band = `<path d="M-15,5 C-5,2 5,2 15,5 L15,0.6 C5,-2.4 -5,-2.4 -15,0.6 Z" fill="${GOLD}" ${ln(1.3)}/>`;
        if (set === 'g') return band + `<path d="M-6,-0.6 C-6,-6 -3,-9.6 0,-10.6 C3,-9.6 6,-6 6,-0.6 C2,-1.6 -2,-1.6 -6,-0.6 Z" fill="${GOLD}" ${ln(1.2)}/>` + pip(suit, 0, -3.6, 5.6, acc, 0.9) + shine('M-11.5,1.6 L-8,0.6');
        return band + `<path d="M-5.4,-0.8 L0,-8.4 L5.4,-0.8 C2,-1.6 -2,-1.6 -5.4,-0.8 Z" fill="${GOLD}" ${ln(1.2)}/>` + pip(suit, 0, -2.8, 4.8, acc, 0.9) + shine('M-12,1.6 L-8.6,0.8');
      }
      if (set === 'g' || set === 'h') set = 'd';
      if (set === 'd') {   // Storybook: the knave's feathered cap, a pointed tiara, a tall crown with the suit on top
        if (rank === 11) return `<g transform="rotate(-9)"><path d="M11,-8 C14,-19 23,-25 31,-23 C29,-15 22,-9 14,-4 Z" fill="${CREAM}" ${ln(1.3)}/><path d="M13,-6 C18,-14 23,-19 29,-21.5" fill="none" stroke="${O}" stroke-width="1.2" stroke-linecap="round"/>` + cap(soft) + capBand + `</g>`;
        if (rank === 12) return `<path d="M-15,4 C-15,-1 -13,-4 -11,-7 C-9,-3 -6,-2 -4,-4 C-3,-9 -1,-13 0,-15 C1,-13 3,-9 4,-4 C6,-2 9,-3 11,-7 C13,-4 15,-1 15,4 C5,1 -5,1 -15,4 Z" fill="${GOLD}" ${ln(1.4)}/>` +
          pip(suit, 0, -3.4, 6.6, acc, 1) + shine('M-11,-1.4 C-10,-3 -9.4,-4 -9.4,-4');
        return `<path d="M-17,5 L-18,-11 L-11,-4 L-6,-13 L0,-6 L6,-13 L11,-4 L18,-11 L17,5 C6,2 -6,2 -17,5 Z" fill="${GOLD}" ${ln()}/>` +
          `<path d="M-17,5 L-17,0 C-6,-2.6 6,-2.6 17,0 L17,5 C6,2.4 -6,2.4 -17,5 Z" fill="${GOLD2}" ${ln(1.2)}/>` +
          [-9, 0, 9].map((x) => `<path d="M${x},${-0.6} l2,2 l-2,2 l-2,-2 Z" fill="${acc}" ${ln(0.8)}/>`).join('') + pip(suit, 0, -10, 7, acc, 1) + shine('M-14.5,-4 L-15.2,-8');
      }
      if (set === 'e') {   // Garden: a leafy cap, a crown of four-petal flowers (like the card back), a soft gold crown with a flower
        const leaf = (x, y, r) => `<path d="M0,0 C3,-5 9,-6 12,-3 C9,1 4,2 0,0 Z" fill="#9fd0ad" ${ln(1)} transform="translate(${x} ${y}) rotate(${r})"/>`;
        if (rank === 11) return `<g transform="rotate(-9)">` + leaf(12, -9, -50) + leaf(12, -9, -95) + cap('#fff4e6') + capBand + `</g>`;
        if (rank === 12) return leaf(-13, -1, -160) + leaf(13, -1, -20) + `<path d="M-15,3 C-6,-1 6,-1 15,3" fill="none" stroke="#7fbb92" stroke-width="2.6" stroke-linecap="round"/>` +
          [[-11, -2, 8], [0, -6, 10], [11, -2, 8]].map(([x, y, r]) => flower(x, y, r, acc)).join('');
        return `<path d="M-17,5 L-17,-6 C-14,-12 -10,-12 -8.5,-6 C-6,-14 -2,-15 0,-15 C2,-15 6,-14 8.5,-6 C10,-12 14,-12 17,-6 L17,5 C6,2 -6,2 -17,5 Z" fill="${GOLD}" ${ln()}/>` +
          flower(0, -3, 11, acc) + shine('M-14.5,-3 L-14.8,-6.5');
      }
      // set f, Velvet: soft velvet caps under gold rims, like a real deck's royals
      const velvet = (h) => `<path d="M-13,0 C-13,${-h} 13,${-h} 13,0 Z" fill="${acc}" ${ln()}/>` + shine(`M-8,${(-h * 0.55).toFixed(1)} C-6,${(-h * 0.75).toFixed(1)} -3,${(-h * 0.82).toFixed(1)} 0,${(-h * 0.84).toFixed(1)}`);
      if (rank === 11) return `<g transform="rotate(-9)">` + cap(acc) + capBand + `<path d="M-2.4,-1 l2.4,-3 l2.4,3 l-2.4,3 Z" fill="${CREAM}" ${ln(0.9)} transform="translate(-8 2.2)"/></g>`;
      if (rank === 12) return velvet(16) + `<path d="M-15,5 L-15,-3 L-9,1 L-4.5,-7 L0,0 L4.5,-7 L9,1 L15,-3 L15,5 C5,2 -5,2 -15,5 Z" fill="${GOLD}" ${ln(1.4)}/>` + pip('hearts', 0, 2.2, 4.6, acc, 0.9);
      return velvet(21) + `<path d="M-17,6 L-17,-6 L-10,-1 L-5,-10 L0,-3 L5,-10 L10,-1 L17,-6 L17,6 C6,3 -6,3 -17,6 Z" fill="${GOLD}" ${ln()}/>` +
        `<path d="M0,-15 V-26 M-4.4,-22 H4.4" stroke="${O}" stroke-width="4.6" stroke-linecap="round"/><path d="M0,-15 V-26 M-4.4,-22 H4.4" stroke="${GOLD}" stroke-width="2.2" stroke-linecap="round"/>` +
        [-9, 0, 9].map((x) => `<path d="M${x},${1} l2,2 l-2,2 l-2,-2 Z" fill="${acc}" ${ln(0.8)}/>`).join('');
    }
    if (set === 'a') {
      if (rank === 11) return `<g transform="rotate(-10)"><path d="M-21,3 C-27,-5 -16,-15 1,-15 C18,-15 28,-7 21,2 C10,-1 -10,-1 -21,3 Z" fill="${col}" ${ln()}/>` +
        `<path d="M1,-15 C1,-19 3,-21 6.5,-20.5" fill="none" stroke="${O}" stroke-width="2.8" stroke-linecap="round"/>` + shine('M-13,-9 C-7,-12 0,-12.8 7,-11.6') + `</g>`;
      if (rank === 12) return `<path d="M-16,4 L-15,-2 C-14,-9 -8,-10 -6,-4 C-5,-12 5,-12 6,-4 C8,-10 14,-9 15,-2 L16,4 C6,1 -6,1 -16,4 Z" fill="${GOLD}" ${ln(SW2)}/>` +
        [[-10.6, -10], [0, -13.6], [10.6, -10]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${CREAM}" ${ln(1.2)}/>`).join('') +
        pip(suit, 0, -2.4, 7.5, col, 1.1);
      return `<path d="M-17,5 L-18,-10 L-9,-3 L0,-14 L9,-3 L18,-10 L17,5 C6,2 -6,2 -17,5 Z" fill="${GOLD}" ${ln()}/>` + band(-0.5, 5.5) +
        [[-18, -11.5], [0, -15.6], [18, -11.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.7" fill="${CREAM}" ${ln(1.2)}/>`).join('') +
        [-9, 0, 9].map((x) => `<circle cx="${x}" cy="${x ? 2.4 : 1.9}" r="1.9" fill="${col}" ${ln(1)}/>`).join('') + shine('M-12.5,-4.5 L-13.5,-8');
    }
    if (set === 'b') {
      if (rank === 11) return `<path d="M7,-6 C13,-15 24,-18 30,-13 C26,-7 18,-3 10,-1 Z" fill="${CREAM}" ${ln(SW2)}/><path d="M10,-4 C16,-10 22,-13.5 27.5,-13" fill="none" stroke="${O}" stroke-width="1.3" stroke-linecap="round"/>` +
        `<path d="M-16,4 L-15,-6 C-14,-13 14,-13 15,-6 L16,4 C6,1 -6,1 -16,4 Z" fill="${col}" ${ln()}/>` +
        `<path d="M-16,4 L-15.7,-0.6 C-6,-3.2 6,-3.2 15.7,-0.6 L16,4 C6,1.2 -6,1.2 -16,4 Z" fill="${GOLD}" ${ln(1.4)}/>` + shine('M-10,-8 C-6,-10 -1,-10.6 3,-10.6');
      if (rank === 12) return band(-1, 5) + [[-10, -5, 7], [0, -7.4, 9], [10, -5, 7]].map(([x, y, z]) => pip(suit, x, y, z, col, 1.1)).join('') +
        `<circle cx="-5" cy="1.4" r="1.4" fill="${CREAM}" ${ln(0.9)}/><circle cx="5" cy="1.4" r="1.4" fill="${CREAM}" ${ln(0.9)}/>`;
      return `<path d="M-14,-1 C-15,-17 15,-17 14,-1 Z" fill="${col}" ${ln()}/>` +
        `<path d="M-2.2,-1 V-15.4 H2.2 V-1 Z" fill="${GOLD}" ${ln(1.2)}/><circle cx="0" cy="-18.4" r="3.4" fill="${GOLD}" ${ln(1.3)}/>` + band(-1.5, 6) +
        [-9, 0, 9].map((x) => `<circle cx="${x}" cy="${x ? 2.3 : 1.7}" r="1.8" fill="${CREAM}" ${ln(1)}/>`).join('') + shine('M-9,-5 C-9,-9 -7,-11.5 -4.5,-12.5');
    }
    // set c: a plain band for the Jack, a little circlet, a bubbly round crown (narrower on the pointed suits, so it sits instead of floating)
    const pointy = suit === 'spades' || suit === 'diamonds';
    if (rank === 11 && pointy) return `<g transform="translate(0 1.5) scale(0.7 1)">${buddyHat(11, col, 'c', 'hearts')}</g>`;
    if (rank === 12 && pointy) return `<g transform="translate(0 1) scale(0.8 1)">${buddyHat(12, col, 'c', 'hearts')}</g>`;
    if (rank === 11) return `<path d="M-19,3 C-10,-2 10,-2 19,3 L18.5,-2.4 C9,-7.4 -9,-7.4 -18.5,-2.4 Z" fill="${col}" ${ln()}/>` +
      `<circle cx="0" cy="-3" r="4.2" fill="${GOLD}" ${ln(1.2)}/>` + pip(suit, 0, -3, 4.4, col, 0);
    if (rank === 12) return band(0, 4) + `<circle cx="0" cy="-4.4" r="5.4" fill="${GOLD}" ${ln(1.3)}/>` + pip(suit, 0, -4.4, 6, col, 0) +
      `<circle cx="-9.5" cy="-1.4" r="2" fill="${CREAM}" ${ln(1)}/><circle cx="9.5" cy="-1.4" r="2" fill="${CREAM}" ${ln(1)}/>`;
    return [[-14, -5, 4], [-7, -8.6, 4.4], [0, -10.4, 4.8], [7, -8.6, 4.4], [14, -5, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${GOLD}" ${ln(1.3)}/>`).join('') +
      band(-2, 7) + [-9, 0, 9].map((x) => `<circle cx="${x}" cy="${x ? 2.2 : 1.6}" r="1.9" fill="${col}" ${ln(1)}/>`).join('') + shine('M-1.6,-12.6 C-0.4,-13.4 1,-13.4 2,-12.8');
  }
  // Suit Buddies: the suit symbol itself has a face and wears the rank's headwear, in a little wreath of pips
  function courtBuddy(card, deck, colour, tint) {
    let ring = '';
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; ring += pip(card.suit, 50 + Math.sin(a) * 37, 88 - Math.cos(a) * 41, 7, mix(colour, '#ffffff', 0.45), 0); }
    const capY = { spades: 65, hearts: 69, diamonds: 64, clubs: 64 }[card.suit];
    const T = (!deck.four && deck.tune) || {}, jewel = colour === '#4a4370' || (T.colours && colour === T.colours.spades) ? (T.jewel || '#ff9fb4') : colour;
    let hatSvg = deck.hats ? buddyHat(card.rank, jewel, deck.hats, card.suit) : card.rank === 11 ? buddyHat(11, jewel, 'c', card.suit) : hat(card.rank, jewel, 0);
    if (T.gold) hatSvg = hatSvg.split(GOLD).join(T.gold).split(GOLD2).join(T.gold2 || T.gold);
    const fl = deck.hats && 'defgh'.includes(deck.hats) ? { spades: 6, hearts: 11, clubs: 9, diamonds: 7 }[card.suit] : 0;   // round 9: the new headwear floats a little above the suit
    const spark = (x, y, r) => `<path d="M${x},${y - r} Q${x + r * .2},${y - r * .2} ${x + r},${y} Q${x + r * .2},${y + r * .2} ${x},${y + r} Q${x - r * .2},${y + r * .2} ${x - r},${y} Q${x - r * .2},${y - r * .2} ${x},${y - r} Z" fill="#fff" stroke="${O}" stroke-width="0.9" stroke-linejoin="round"/>`;
    return `<ellipse cx="50" cy="88" rx="44" ry="48" fill="${tint}"/>${ring}` +
      pip(card.suit, 50, 92, 50, colour, 2.2, true) +
      `<g transform="translate(50 ${capY - fl}) scale(1.25)">${hatSvg}</g>` + (fl ? spark(24, capY - fl + 2, 3.2) + spark(77, capY - fl + 6, 2.4) : '');
  }
  // round 1: suit-tinted arch frame with the character inside (Jack, Queen or King)
  function courtArch(card, deck, colour, tint) {
    const K = KINDS[deck.court[card.rank - 11]];
    const robeCol = mix(colour, '#ffffff', 0.38);
    let ch = (K.behind ? K.behind() : '') + robe(robeCol) + holding(card.suit, colour, K.paw) + K.ears() + K.head() + hat(card.rank, colour, kindHatY(deck.court[card.rank - 11]));
    // clipped without ids (the same picture appears many times on a page): a nested viewport for the box,
    // then the arch's top corners painted over in the card colour
    const frame = 'M9,132 V52 C9,43 16,38 25,38 H75 C84,38 91,43 91,52 V132 Z';
    return `<path d="${frame}" fill="${tint}"/>` +
      `<svg x="9" y="38" width="82" height="94" viewBox="9 38 82 94" overflow="hidden">${sparkles(card.rank)}<g transform="translate(50 86) scale(0.9)">${ch}</g></svg>` +
      `<path d="M8,37 H92 V53 C92,43 84,37 75,37 H25 C16,37 8,43 8,53 Z" fill="${deck.face || CREAM}"/>` +
      `<path d="${frame}" fill="none" ${ln(1.6)}/>`;
  }
  const kindHatY = (k) => ({ bunny: -22, bee: -23, ladybird: -23 }[k] ?? -22);
  // a few tiny flat sparkles behind the portrait
  function sparkles(rank) {
    const pts = [[20, 50], [80, 56], [17, 92], [84, 100]];
    return pts.map(([x, y], i) => `<path d="M${x},${y - 3.4} Q${x + 0.6},${y - 0.6} ${x + 3.4},${y} Q${x + 0.6},${y + 0.6} ${x},${y + 3.4} Q${x - 0.6},${y + 0.6} ${x - 3.4},${y} Q${x - 0.6},${y - 0.6} ${x},${y - 3.4} Z" fill="#fff" opacity="${i % 2 ? 0.9 : 0.75}"/>`).join('');
  }

  // round 7 mocks: Suit Buddies tuned to sit with the dusk-navy Lacey, the Four petals back and the wallpaper (?buddy=1|2|3)
  const FACE_INK = { '#7672aa': '#4a2f20' };   // round 8 mock: a deeper brown for eyes on the in-between lilac
  const BUDDY_TUNES = {
    1: { name: 'Dusk', colours: { spades: '#5d5a99', clubs: '#5d5a99', hearts: '#e0607c', diamonds: '#e0607c' },
      tint: { spades: '#e6e4f5', clubs: '#e6e4f5', hearts: '#fde7eb', diamonds: '#fde7eb' }, jewel: '#ffb3c4', gold: '#f7d77f', gold2: '#ecc160' },
    2: { name: 'Garden', tint: { spades: '#dcefe2', clubs: '#dcefe2', hearts: '#fbe6e6', diamonds: '#fbe6e6' }, jewel: '#7fbb92' },
    3: { name: 'Moonlight', colours: { spades: '#4b4a80', clubs: '#4b4a80' }, tint: { spades: '#ebeaf5', clubs: '#ebeaf5', hearts: '#fbe9ec', diamonds: '#fbe9ec' },
      jewel: '#8f8bbb', gold: '#dcdcf0', gold2: '#c6c5e3' },
    // round 8 mocks (2026-12-20): Dusk lightened toward Lacey, so the faces read; brown eyes like Lacey's own
    4: { name: 'Dusk, a step lighter', colours: { spades: '#7672aa', clubs: '#7672aa', hearts: '#e0607c', diamonds: '#e0607c' },
      tint: { spades: '#efedf8', clubs: '#efedf8', hearts: '#fde7eb', diamonds: '#fde7eb' }, jewel: '#ffb3c4', gold: '#f7d77f', gold2: '#ecc160' },
    5: { name: 'Dusk, Lacey lilac', colours: { spades: '#8f8bbb', clubs: '#8f8bbb', hearts: '#e0607c', diamonds: '#e0607c' },
      tint: { spades: '#f1eff9', clubs: '#f1eff9', hearts: '#fde7eb', diamonds: '#fde7eb' }, jewel: '#ffb3c4', gold: '#f7d77f', gold2: '#ecc160' },
  };

  /* ---------- colour helper ---------- */
  function mix(a, b, t) {
    const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const A = p(a), B = p(b);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
  }

  /* ---------- a whole face-up card ---------- */
  const FONT = `font-family="Fredoka, 'Trebuchet MS', system-ui, sans-serif" font-weight="600"`;
  function cardFace(card, deck) {
    const T = !deck.four && deck.tune;   // a colour tune (Suit Buddies: Lacey lilac); the four-colour deck keeps its own colours
    const colour = (T && T.colours && T.colours[card.suit]) || deck.colours[card.suit], tint = (T && T.tint && T.tint[card.suit]) || (deck.four ? TINT4 : TINT2)[card.suit];
    const r = card.rank, label = RANKS[r];
    let s = `<rect x="1.2" y="1.2" width="97.6" height="137.6" rx="9" fill="${deck.face || CREAM}" stroke="${O}" stroke-width="2.4"/>`;
    // the corner index: big and clear, readable when cards overlap and on a small phone;
    // in the eyes' dark brown so it never fades into the card (Jaime's pick B, 2026-12-21); the pip beside it carries the suit colour
    s += `<text x="${r === 10 ? 4.5 : 7}" y="31" ${FONT} font-size="${r === 10 ? 31 : 33}" letter-spacing="${r === 10 ? -2.2 : 0}" fill="${O}">${label}</text>`;
    s += pip(card.suit, 81, 17.5, 22, colour, 1.4);
    if (r === 1) s += pip(card.suit, 50, 86, 56, colour, 2.2, true);
    else if (r <= 10) s += LAYOUT[r].map(([x, y]) => pip(card.suit, x, y, r <= 8 ? 20.5 : 18, colour, 1.5)).join('');   // art pass: chunkier pips, easier to read on a phone
    else s += court(card, deck, colour, tint);
    return s;
  }
  const svg = (inner, cls = '') => `<svg class="${cls}" viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
  const card = (c, deck) => svg(cardFace(c, deck), 'cardface');

  /* ---------- card backs ---------- */
  const BACKS = {
    // Lacey's web: lavender with a soft web and Lacey dangling on her thread
    web: (b) => {
      const cx = 50, cy = 64;
      let web = '';
      for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; web += `M${cx},${cy} L${(cx + Math.cos(a) * 60).toFixed(1)},${(cy + Math.sin(a) * 60).toFixed(1)} `; }
      for (const rr of [10, 20, 31, 43]) {
        let d = '';
        for (let k = 0; k <= 8; k++) { const a = k / 8 * Math.PI * 2, x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
          if (!k) d += `M${x.toFixed(1)},${y.toFixed(1)} `; else { const am = (k - 0.5) / 8 * Math.PI * 2; d += `Q${(cx + Math.cos(am) * rr * 0.84).toFixed(1)},${(cy + Math.sin(am) * rr * 0.84).toFixed(1)} ${x.toFixed(1)},${y.toFixed(1)} `; } }
        web += d;
      }
      return `<rect x="1.2" y="1.2" width="97.6" height="137.6" rx="9" fill="#cdbdf0"/>` +
        `<svg x="7" y="7" width="86" height="126" viewBox="7 7 86 126" overflow="hidden"><path d="${web}" fill="none" stroke="#f4efff" stroke-width="1.5" stroke-linecap="round" opacity=".9"/></svg>` +
        `<path d="M50,8 V93" stroke="${O}" stroke-width="1.1"/>` +
        `<g transform="translate(50 104) scale(0.2)">${laceyBody('hang')}</g>`;
    },
    // gingham: mint check with a daisy in the middle
    gingham: () => {
      let g = '';
      for (let i = 0; i < 9; i++) g += `<rect x="${3 + i * 11}" y="3" width="5.5" height="134" fill="#bfe6cf" opacity=".75"/><rect x="3" y="${3 + i * 16}" width="94" height="8" fill="#bfe6cf" opacity=".75"/>`;
      let petals = '';
      for (let k = 0; k < 8; k++) petals += `<ellipse cx="0" cy="-11" rx="5.4" ry="9" fill="#fffaf3" ${ln(1.6)} transform="rotate(${k * 45})"/>`;
      return `<rect x="1.2" y="1.2" width="97.6" height="137.6" rx="9" fill="#e3f5ea"/>${g}` +
        `<circle cx="50" cy="70" r="26" fill="#e3f5ea" ${ln(1.6)}/><g transform="translate(50 70)">${petals}<circle r="7.5" fill="#ffd36a" ${ln(1.6)}/></g>`;
    },
    // starry night: navy with little stars and a crescent moon
    stars: () => {
      const st = [[18, 22], [80, 18], [30, 50], [72, 46], [16, 86], [84, 92], [28, 118], [70, 122], [50, 28], [52, 112]];
      return `<rect x="1.2" y="1.2" width="97.6" height="137.6" rx="9" fill="#4e5590"/>` +
        st.map(([x, y], i) => pip('diamonds', x, y, i % 3 ? 7 : 9, '#ffe38f', 0)).join('') +
        `<path d="M58,52 C44,52 36,62 36,72 C36,84 46,92 58,90 C48,88 42,80 42,71 C42,62 48,55 58,52 Z" fill="#ffe38f" ${ln(1.6)}/>`;
    },
    // Coral star (art pass, 2026-12-24): warm coral with a butter star in a cream scalloped badge, so the backs pop off the green felt
    // Coral star (glow-up 2026-12-25): a richer back. A cream-threaded diamond trellis with tiny four-petal flowers at
    // every crossing, butter stars in the corners, a dotted inner frame and the star in a double scalloped badge
    coralStar: () => {
      let lat = '', fl = '';
      for (let k = -12; k <= 12; k++) { const a = k * 14; lat += `M${a - 70},-20 L${a + 70},160 M${a + 70},-20 L${a - 70},160 `; }
      for (let n = 0; n <= 14; n++) for (let q = 0; q <= 16; q++) {
        if ((n + q) % 2) continue;
        const x = n * 7, y = q * 9;
        if (x < 6 || x > 94 || y < 6 || y > 134) continue;
        if (Math.hypot(x - 50, (y - 70) * 0.9) < 33) continue;
        fl += `<g transform="translate(${x} ${y})"><circle cx="0" cy="-1.7" r="1.3"/><circle cx="1.7" cy="0" r="1.3"/><circle cx="0" cy="1.7" r="1.3"/><circle cx="-1.7" cy="0" r="1.3"/></g>`;
      }
      const cornerStar = (x, y) => `<path d="M0,-4.6 L1.35,-1.5 L4.6,-1.2 L2.1,1 L2.85,4.3 L0,2.6 L-2.85,4.3 L-2.1,1 L-4.6,-1.2 L-1.35,-1.5 Z" transform="translate(${x} ${y})" fill="#ffd36a" ${ln(1.1)}/>`;
      return ground('#f06a55') + clipIn(
        `<rect x="0" y="0" width="100" height="140" fill="#f4775f"/>` +
        `<path d="${lat}" fill="none" stroke="#ffb09c" stroke-width="1.1" opacity=".85"/>` +
        `<g fill="#ffe0d4">${fl}</g>` +
        // soft shaded corners, like the back is printed on thick card
        `<circle cx="7" cy="7" r="16" fill="#e45a47" opacity=".55"/><circle cx="93" cy="7" r="16" fill="#e45a47" opacity=".55"/><circle cx="7" cy="133" r="16" fill="#e45a47" opacity=".55"/><circle cx="93" cy="133" r="16" fill="#e45a47" opacity=".55"/>`) +
        `<rect x="11.5" y="11.5" width="77" height="117" rx="4" fill="none" stroke="#fffaf3" stroke-width="1.3" stroke-dasharray="0.1 3.2" stroke-linecap="round" opacity=".95"/>` +
        cornerStar(16, 16) + cornerStar(84, 16) + cornerStar(16, 124) + cornerStar(84, 124) +
        `<path d="${ring(31, 14, 0.1)}" transform="translate(50 70)" fill="#ffd36a" ${ln(1.7)}/>` +
        `<path d="${ring(27, 12, 0.13)}" transform="translate(50 70)" fill="#fffaf3" ${ln(1.8)}/>` +
        `<circle cx="50" cy="70" r="19.5" fill="none" stroke="#f4775f" stroke-width="1.2" stroke-dasharray="0.1 3" stroke-linecap="round"/>` +
        `<path d="M50.00,54.00L54.82,64.37L66.17,65.75L57.80,73.53L59.99,84.75L50.00,79.20L40.01,84.75L42.20,73.53L33.83,65.75L45.18,64.37Z" fill="#ffc93c" ${ln(1.8)}/>` +
        `<path d="M46.2,63.2 L48.6,58.4" stroke="#fff3c4" stroke-width="1.8" stroke-linecap="round"/>`;
    },
    // sweethearts: pink with rows of little hearts
    hearts: () => {
      let h = '';
      for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) { const x = 14 + c * 18 + (r % 2 ? 9 : 0), y = 16 + r * 18.5; if (x < 92) h += pip('hearts', x, y, 9, r % 2 ? '#ffffff' : '#ff9fb2', 0); }
      return `<rect x="1.2" y="1.2" width="97.6" height="137.6" rx="9" fill="#ffd0da"/>${h}`;
    },
  };
  /* ornamental backs in the pastel felt greens (2026-12-20): Jaime picked the lattice as the default */
  const clipIn = (inner) => `<svg x="7" y="7" width="86" height="126" viewBox="7 7 86 126" overflow="hidden">${inner}</svg>`;
  const ground = (c) => `<rect x="1.2" y="1.2" width="97.6" height="137.6" rx="9" fill="${c}"/>`;
  // one damask flourish: a pointed centre leaf with a vein, curled side leaves, low leaves and a bud; accent colours the seed
  function damaskMed(x, y, k, L, G, accent) {
    const leaf = 'M4,-2 C14,-17 31,-13 29,2 C28,11 18,13 14,6 C20,6 22,0 18,-3 C14,-6 8,-2 4,-2 Z';
    const low = 'M3,15 C10,10 21,14 21,23 C15,20 9,20 3,23 Z';
    return `<g transform="translate(${x} ${y}) scale(${k})">` +
      `<path d="${leaf}" fill="${L}"/><path d="${mirror(leaf)}" fill="${L}"/><path d="${low}" fill="${L}"/><path d="${mirror(low)}" fill="${L}"/>` +
      `<path d="M0,-46 C4.5,-41 4.5,-36 0,-33 C-4.5,-36 -4.5,-41 0,-46 Z" fill="${L}"/><circle cx="-7" cy="-36" r="2" fill="${L}"/><circle cx="7" cy="-36" r="2" fill="${L}"/>` +
      `<path d="M0,-30 C11,-18 11,10 0,27 C-11,10 -11,-18 0,-30 Z" fill="${L}"/>` +
      `<path d="M0,-19 C4.5,-10 4.5,6 0,17 C-4.5,6 -4.5,-10 0,-19 Z" fill="${G}"/><circle cx="0" cy="-1" r="${accent ? 3 : 2.2}" fill="${accent || L}"/>` +
      `<circle cx="20" cy="0" r="2.4" fill="${G}"/><circle cx="-20" cy="0" r="2.4" fill="${G}"/><circle cx="0" cy="33" r="2.6" fill="${accent || L}"/></g>`;
  }
  Object.assign(BACKS, {
    // brocade: little pomegranate motifs with side leaves, staggered, a gold seed in each
    brocade: () => {
      const motif = (x, y) => `<g transform="translate(${x} ${y})">` +
        `<path d="M6,0 C10,-4 13,-2 14,1 C11,2 8,2 6,0 Z M-6,0 C-10,-4 -13,-2 -14,1 C-11,2 -8,2 -6,0 Z" fill="#c4e9d0"/>` +
        `<path d="M0,-9 C4,-9 6,-5 6,-1 C6,4 3,7 0,9 C-3,7 -6,4 -6,-1 C-6,-5 -4,-9 0,-9 Z" fill="#e4f6ea"/>` +
        `<path d="M-3,-8.6 L-1.6,-12.4 L0,-9.6 L1.6,-12.4 L3,-8.6" fill="#e4f6ea"/>` +
        `<circle cx="0" cy="0" r="2.3" fill="#ffd36a"/><path d="M0,9 V14" stroke="#c4e9d0" stroke-width="1.4"/></g>`;
      let m = '';
      for (let r = -1; r < 6; r++) for (let c = -1; c < 5; c++) m += motif(13 + c * 26 + (r % 2 ? 13 : 0), 16 + r * 27);
      // an onion-shaped (ogee) frame around every motif, the classic brocade repeat
      let t = '';
      for (let r = -1; r < 6; r++) for (let c = -1; c < 5; c++) { const x = 13 + c * 26 + (r % 2 ? 13 : 0), y = 16 + r * 27;
        t += `M${x},${y - 20} C${x + 3},${y - 15} ${x + 13},${y - 10} ${x + 13},${y} C${x + 13},${y + 10} ${x + 3},${y + 15} ${x},${y + 20} C${x - 3},${y + 15} ${x - 13},${y + 10} ${x - 13},${y} C${x - 13},${y - 10} ${x - 3},${y - 15} ${x},${y - 20} Z `; }
      return ground('#7fbf95') + clipIn(`<path d="${t}" stroke="#a7dbb7" stroke-width="1.3" fill="none"/>${m}`);
    },
    // damask: one big tone-on-tone medallion, quarter medallions in the corners
    // damask I: the classic wallpaper repeat, small tone-on-tone medallions staggered all over
    damask: () => {
      const L = '#dff3e6', G = '#8fc8a1';
      let m = '';
      for (let r = -1; r < 8; r++) for (let c = -1; c < 5; c++) {
        const x = 16 + c * 34 + (r % 2 ? 17 : 0), y = 10 + r * 25;
        m += damaskMed(x, y, 0.5, L, G) + `<path d="M${x + 17},${y - 3} l2.4,3 l-2.4,3 l-2.4,-3 Z" fill="${L}"/>`;
      }
      return ground(G) + clipIn(m);
    },
    // damask II: one rich centrepiece in a scalloped frame, cream on a deeper green, a touch of gold
    damask2: () => {
      const L = '#f2faf4', G = '#74b488';
      let frame = '';
      const n = 22, rx = 36, ry = 52;
      for (let k = 0; k <= n; k++) { const a = k / n * Math.PI * 2, x = 50 + Math.sin(a) * rx, y = 70 - Math.cos(a) * ry;
        if (!k) frame += `M${x.toFixed(2)},${y.toFixed(2)} `; else { const am = (k - 0.5) / n * Math.PI * 2; frame += `Q${(50 + Math.sin(am) * (rx + 4)).toFixed(2)},${(70 - Math.cos(am) * (ry + 4)).toFixed(2)} ${x.toFixed(2)},${y.toFixed(2)} `; } }
      return ground(G) + clipIn(damaskMed(7, 7, 0.62, '#9fd0ae', G) + damaskMed(93, 7, 0.62, '#9fd0ae', G) + damaskMed(7, 133, 0.62, '#9fd0ae', G) + damaskMed(93, 133, 0.62, '#9fd0ae', G) +
        `<path d="${frame}Z" fill="#83bf96" stroke="${L}" stroke-width="1.6"/>` + damaskMed(50, 72, 0.98, L, '#83bf96', '#ffd36a') +
        [[50, 12.5], [50, 127.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#ffd36a"/>`).join(''));
    },
    // lattice: a cream trellis on soft green, a little flower at every crossing
    lattice: () => {
      let t = '', f = '';
      for (let k = -8; k < 12; k++) t += `M${k * 14},0 L${k * 14 + 140},140 M${k * 14 + 140},0 L${k * 14},140 `;
      for (let r = 0; r < 11; r++) for (let c = 0; c < 8; c++) {
        const x = 1 + c * 14 + (r % 2 ? 7 : 0), y = 7 + r * 14;
        f += `<g transform="translate(${x} ${y})">` + [0, 90, 180, 270].map((a) => `<ellipse cx="0" cy="-2.3" rx="1.6" ry="2.3" fill="#fffaf3" transform="rotate(${a + 45})"/>`).join('') + `<circle r="1.3" fill="#ffd36a"/></g>`;
      }
      return ground('#a9d9b8') + clipIn(`<path d="${t}" stroke="#fffaf3" stroke-width="2.4" fill="none" opacity=".9"/>${f}`);
    },
    // lace doily: a scalloped cream doily with eyelet holes on sage, lace fans in the corners (for Lacey)
    lace: () => {
      const scallop = (r, n, bump) => { let d = ''; for (let k = 0; k <= n; k++) { const a = k / n * Math.PI * 2, x = Math.cos(a) * r, y = Math.sin(a) * r;
        if (!k) d += `M${x.toFixed(2)},${y.toFixed(2)} `; else { const am = (k - 0.5) / n * Math.PI * 2; d += `Q${(Math.cos(am) * (r + bump)).toFixed(2)},${(Math.sin(am) * (r + bump)).toFixed(2)} ${x.toFixed(2)},${y.toFixed(2)} `; } } return d + 'Z'; };
      let holes = '';
      for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; holes += `<circle cx="${(Math.cos(a) * 27).toFixed(2)}" cy="${(Math.sin(a) * 27).toFixed(2)}" r="2.1" fill="#86c39b"/>`; }
      for (let k = 0; k < 8; k++) { const a = (k + 0.5) / 8 * Math.PI * 2; holes += `<ellipse cx="${(Math.cos(a) * 14).toFixed(2)}" cy="${(Math.sin(a) * 14).toFixed(2)}" rx="1.6" ry="3.2" fill="#86c39b" transform="rotate(${(a * 180 / Math.PI + 90).toFixed(1)} ${(Math.cos(a) * 14).toFixed(2)} ${(Math.sin(a) * 14).toFixed(2)})"/>`; }
      const fan = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="${scallop(16, 16, 3.2)}" fill="#e9f7ee"/><circle r="9" fill="#86c39b"/><circle r="5" fill="#e9f7ee"/></g>`;
      let dots = '';
      for (let r = 0; r < 10; r++) for (let c = 0; c < 7; c++) dots += `<circle cx="${10 + c * 14 + (r % 2 ? 7 : 0)}" cy="${10 + r * 14}" r="1" fill="#a6d6b5"/>`;
      return ground('#86c39b') + clipIn(dots + fan(7, 7, 0) + fan(93, 7, 0) + fan(7, 133, 0) + fan(93, 133, 0) +
        `<g transform="translate(50 70)"><path d="${scallop(34, 18, 4.5)}" fill="#fffaf3"/>${holes}` +
        `<path d="${scallop(19, 10, 3)}" fill="none" stroke="#a6d6b5" stroke-width="1.4"/>` +
        [0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="0" cy="-4.6" rx="2.6" ry="4.4" fill="#ffd36a" opacity=".85" transform="rotate(${a})"/>`).join('') + `<circle r="2.6" fill="#ffb8c8"/></g>`);
    },
  });
  /* round 5 back mocks (Jaime, 2026-12-20: "we can do better" than the lattice; classic playing-card feel). Not in Settings. */
  const scallopRect = (x, y, w, h, n, m, b) => {   // a rounded rectangle edged with little scallops: n across, m down, bump b
    let d = `M${x},${y} `;
    const run = (x0, y0, x1, y1, k, nx, ny) => { for (let i = 1; i <= k; i++) { const t0 = (i - 1) / k, t1 = i / k, xm = x0 + (x1 - x0) * (t0 + t1) / 2, ym = y0 + (y1 - y0) * (t0 + t1) / 2;
      d += `Q${(xm + nx * b).toFixed(2)},${(ym + ny * b).toFixed(2)} ${(x0 + (x1 - x0) * t1).toFixed(2)},${(y0 + (y1 - y0) * t1).toFixed(2)} `; } };
    run(x, y, x + w, y, n, 0, -1); run(x + w, y, x + w, y + h, m, 1, 0); run(x + w, y + h, x, y + h, n, 0, 1); run(x, y + h, x, y, m, -1, 0);
    return d + 'Z';
  };
  const bowArt = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">` +
    `<path d="M-2,0 C-10,-11 -24,-12 -24,-1 C-24,10 -10,10 -2,0 Z" fill="#ffb0c0" ${ln(1.6 / k)}/>` +
    `<path d="M2,0 C10,-11 24,-12 24,-1 C24,10 10,10 2,0 Z" fill="#ffb0c0" ${ln(1.6 / k)}/>` +
    `<path d="M-3,2 L-9,15 L-4,13 L-2,17 Z M3,2 L9,15 L4,13 L2,17 Z" fill="#ff9fb2" ${ln(1.4 / k)}/>` +
    `<path d="M-8,-3 C-12,-6 -17,-6 -18,-2 M8,-3 C12,-6 17,-6 18,-2" stroke="#fffaf3" stroke-width="${1.6 / k}" stroke-linecap="round" fill="none" opacity=".8"/>` +
    `<rect x="-4.5" y="-5" width="9" height="9" rx="3.5" fill="#ff9fb2" ${ln(1.6 / k)}/></g>`;
  Object.assign(BACKS, {
    // classic: a mirrored ornamental back, scalloped frame, a heart-and-leaves medallion, corner fans
    classic: () => {
      const G = '#86c39b', L = '#eaf7ef', M = '#a6d6b5';
      const fan = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0,0 L16,0 A16,16 0 0 1 0,16 Z" fill="${L}"/>` +
        [22.5, 45, 67.5].map((a) => `<path d="M0,0 L${(Math.cos(a * Math.PI / 180) * 15).toFixed(2)},${(Math.sin(a * Math.PI / 180) * 15).toFixed(2)}" stroke="${M}" stroke-width="1.3"/>`).join('') + `<circle r="4" fill="${M}"/></g>`;
      const sprig = 'M0,-30 C7,-36 15,-34 17,-28 C11,-27 6,-26 0,-30 Z M0,-30 C-7,-36 -15,-34 -17,-28 C-11,-27 -6,-26 0,-30 Z';
      const half = (flip) => `<g transform="translate(50 70) scale(1 ${flip})">` +
        `<path d="${sprig}" fill="${L}"/><circle cx="0" cy="-36" r="3" fill="${L}"/>` +
        `<path d="M0,-41 C3,-44 3,-47 0,-49 C-3,-47 -3,-44 0,-41 Z" fill="#ffd36a"/></g>`;
      return ground(G) + clipIn(fan(9.5, 9.5, 0) + fan(90.5, 9.5, 90) + fan(90.5, 130.5, 180) + fan(9.5, 130.5, 270) +
        `<path d="${scallopRect(17, 20, 66, 100, 8, 12, 2.6)}" fill="none" stroke="${L}" stroke-width="1.6"/>` +
        half(1) + half(-1) +
        `<g transform="translate(50 70)"><path d="${(() => { let d = ''; for (let k = 0; k <= 16; k++) { const t = k / 16 * Math.PI * 2, x = Math.cos(t) * 21, y = Math.sin(t) * 21; if (!k) d += `M${x.toFixed(2)},${y.toFixed(2)} `; else { const m = (k - .5) / 16 * Math.PI * 2; d += `Q${(Math.cos(m) * 24.5).toFixed(2)},${(Math.sin(m) * 24.5).toFixed(2)} ${x.toFixed(2)},${y.toFixed(2)} `; } } return d + 'Z'; })()}" fill="${L}"/></g>`+
        `<circle cx="50" cy="70" r="1" fill="none"/><circle cx="50" cy="70" r="18" fill="none" stroke="${M}" stroke-width="1.2" stroke-dasharray="2 2.4"/>` +
        pip('hearts', 50, 70, 13, '#ff9fb2', 1.4) +
        [[50, 13], [50, 127]].map(([x, y]) => pip('diamonds', x, y, 5, '#ffd36a', 0)).join(''));
    },
    // suits: tiny hearts, spades, clubs and diamonds in two greens, in diagonal rows
    suits: () => {
      const order = ['hearts', 'spades', 'diamonds', 'clubs'];
      let m = '';
      for (let r = 0; r < 10; r++) for (let c = 0; c < 6; c++) {
        const x = 11 + c * 16 + (r % 2 ? 8 : 0), y = 12 + r * 13.2;
        m += pip(order[(c + r) % 4], x, y, 6.2, (c + r) % 2 ? '#eaf7ef' : '#7dbb91', 0);
      }
      return ground('#b4dfc1') + clipIn(m);
    },
    // Lacey's bow: her pink bow in a scalloped cream frame, tiny hearts scattered around (no spiders)
    bow: () => {
      let h = '';
      for (let r = 0; r < 9; r++) for (let c = 0; c < 6; c++) { const x = 10 + c * 16 + (r % 2 ? 8 : 0), y = 12 + r * 15.5; h += pip('hearts', x, y, 4.2, '#e3f4e8', 0); }
      return ground('#a3d5b3') + clipIn(h +
        `<path d="${scallopRect(20, 34, 60, 72, 6, 7, 3.2)}" fill="#fffaf3" ${ln(1.6)}/>` +
        `<rect x="25" y="39" width="50" height="62" rx="5" fill="none" stroke="#b4dfc1" stroke-width="1.3" stroke-dasharray="2.4 2.2"/>` +
        bowArt(50, 66, 1.05) +
        pip('hearts', 50, 92, 5, '#ff9fb2', 0));
    },
    // quilt: puffy quilted diamonds with running-stitch seams and a tiny cross-stitch where they meet
    quilt: () => {
      const s = 30, h = 40, V = (a, b) => [a * s / 2 + b * s / 2, (b - a) * h / 2 + 70];   // diamond corners from the two seam families
      let puff = '', x2 = '', seam = '';
      for (let a = -12; a < 12; a++) for (let b = -12; b < 12; b++) {
        const [x, y] = V(a, b); if (x < -10 || x > 110 || y < -10 || y > 150) continue;
        x2 += `<path d="M${x - 1.7},${y - 1.7} l3.4,3.4 m0,-3.4 l-3.4,3.4" stroke="#ff9fb2" stroke-width="1.1" stroke-linecap="round"/>`;
        const [cx, cy] = V(a + 0.5, b + 0.5);
        puff += `<path d="M${cx},${cy - h / 2 + 2.4} L${cx + s / 2 - 2.4},${cy} L${cx},${cy + h / 2 - 2.4} L${cx - s / 2 + 2.4},${cy} Z" fill="#a9d9b8"/><ellipse cx="${cx - 1.4}" cy="${cy - 2.4}" rx="2.6" ry="3.2" fill="#c9ead3"/>`;
      }
      for (let k = -12; k < 12; k++) { const [x0, y0] = V(k, -12), [x1, y1] = V(k, 12), [u0, v0] = V(-12, k), [u1, v1] = V(12, k); seam += `M${x0},${y0} L${x1},${y1} M${u0},${v0} L${u1},${v1} `; }
      return ground('#95cba6') + clipIn(`${puff}<path d="${seam}" stroke="#eaf7ef" stroke-width="1.2" stroke-dasharray="2.6 2.2" fill="none"/>${x2}`);
    },
    // wreath (my idea): a ring of little leaves and blossoms around a gold-edged ace of hearts card
    wreath: () => {
      let w = '';
      for (let k = 0; k < 20; k++) { const a = k / 20 * Math.PI * 2, x = 50 + Math.cos(a) * 27, y = 70 + Math.sin(a) * 33, deg = a * 180 / Math.PI;
        w += `<ellipse cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" rx="2.6" ry="5.6" fill="#e3f4e8" transform="rotate(${(deg + 18).toFixed(1)} ${x.toFixed(2)} ${y.toFixed(2)})"/>`; }
      for (let k = 0; k < 6; k++) { const a = (k / 6 + 1 / 12) * Math.PI * 2, x = 50 + Math.cos(a) * 27, y = 70 + Math.sin(a) * 33;
        w += [0, 72, 144, 216, 288].map((r) => `<ellipse cx="${x.toFixed(2)}" cy="${(y - 2.4).toFixed(2)}" rx="1.7" ry="2.5" fill="${k % 2 ? '#ffd0da' : '#fffaf3'}" transform="rotate(${r} ${x.toFixed(2)} ${y.toFixed(2)})"/>`).join('') + `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="1.4" fill="#ffd36a"/>`; }
      let dots = '';
      for (let r = 0; r < 10; r++) for (let c = 0; c < 7; c++) dots += `<circle cx="${10 + c * 14 + (r % 2 ? 7 : 0)}" cy="${10 + r * 14}" r="0.9" fill="#9ccfab"/>`;
      return ground('#86c39b') + clipIn(dots + w +
        `<g transform="translate(50 70) rotate(-8)"><rect x="-11" y="-15" width="22" height="30" rx="3.5" fill="#fffaf3" ${ln(1.4)}/>` +
        `<text x="-7.6" y="-6.4" font-family="Fredoka, sans-serif" font-weight="600" font-size="8" fill="#ff6f8a">A</text>` +
        pip('hearts', 0, 3, 8.5, '#ff7a93', 0) + `</g>`);
    },
  });
  /* round 6: more Classic backs (Jaime: "we're on to something"), greens, cream and the spade navy only */
  const CN = '#4a4370', CL = '#f4f9f1', CM = '#a6d6b5';
  const ring = (r, n, b) => { let d = ''; for (let k = 0; k <= n; k++) { const t = k / n * Math.PI * 2, x = Math.cos(t) * r, y = Math.sin(t) * r;
    if (!k) d += `M${x.toFixed(2)},${y.toFixed(2)} `; else { const m = (k - .5) / n * Math.PI * 2; d += `Q${(Math.cos(m) * (r + b)).toFixed(2)},${(Math.sin(m) * (r + b)).toFixed(2)} ${x.toFixed(2)},${y.toFixed(2)} `; } } return d + 'Z'; };
  const arch = (x0, y0, x1, y1, h) => `M${x0},${y1 - h} V${y0 + h} A${(x1 - x0) / 2},${h} 0 0 1 ${x1},${y0 + h} V${y1 - h} A${(x1 - x0) / 2},${h} 0 0 1 ${x0},${y1 - h} Z`;
  const cFan = (x, y, r, col) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0,0 L15,0 A15,15 0 0 1 0,15 Z" fill="${col}"/>` +
    [22.5, 45, 67.5].map((a) => `<path d="M0,0 L${(Math.cos(a * Math.PI / 180) * 14).toFixed(2)},${(Math.sin(a * Math.PI / 180) * 14).toFixed(2)}" stroke="${CM}" stroke-width="1.2"/>`).join('') + `<circle r="3.6" fill="${CM}"/></g>`;
  const fans = (col) => cFan(9.5, 9.5, 0, col) + cFan(90.5, 9.5, 90, col) + cFan(90.5, 130.5, 180, col) + cFan(9.5, 130.5, 270, col);
  const leafPair = (y, flip, col) => `<g transform="translate(50 ${y}) scale(1 ${flip})"><path d="M0,0 C7,-6 15,-4 17,2 C11,3 6,3 0,0 Z M0,0 C-7,-6 -15,-4 -17,2 C-11,3 -6,3 0,0 Z" fill="${col}"/><circle cx="0" cy="-5" r="2.4" fill="${col}"/></g>`;
  Object.assign(BACKS, {
    // B: a navy spade in a scalloped cream medallion, scalloped frame, corner fans
    classicSpade: () => ground('#86c39b') + clipIn(fans(CL) +
      `<path d="${scallopRect(17, 20, 66, 100, 8, 12, 2.6)}" fill="none" stroke="${CL}" stroke-width="1.6"/>` +
      leafPair(40, 1, CL) + leafPair(100, -1, CL) +
      `<g transform="translate(50 70)"><path d="${ring(19, 14, 3.4)}" fill="${CL}"/><circle r="15.5" fill="none" stroke="${CM}" stroke-width="1.1" stroke-dasharray="2 2.2"/></g>` +
      pip('spades', 50, 70, 13, CN, 0) + [[50, 13], [50, 127]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="${CL}"/>`).join('')),
    // C: a navy club on a cream oval in an arched (window) frame, little leaves in the corners
    classicClub: () => {
      const leaf = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0,0 C4,-7 12,-8 15,-4 C12,1 5,2 0,0 Z" fill="${CL}"/><path d="M0,0 C-1,-7 3,-13 8,-14 C9,-9 5,-3 0,0 Z" fill="${CM}"/></g>`;
      return ground('#7fbb92') + clipIn(leaf(10, 13, 20) + leaf(90, 13, 160) + leaf(10, 127, -20) + leaf(90, 127, 200) +
        `<path d="${arch(18, 16, 82, 124, 18)}" fill="#93c9a3" stroke="${CL}" stroke-width="1.8"/>` +
        `<path d="${arch(23, 22, 77, 118, 15)}" fill="none" stroke="${CL}" stroke-width="1" stroke-dasharray="2.2 2.2"/>` +
        `<ellipse cx="50" cy="70" rx="17" ry="21" fill="${CL}"/>` + pip('clubs', 50, 70, 12.5, CN, 0) +
        `<path d="M50,30 l3,4 l-3,4 l-3,-4 Z M50,102 l3,4 l-3,4 l-3,-4 Z" fill="${CL}"/>`);
    },
    // D: a tall diamond lozenge with a navy diamond, double scalloped frame, quarter rounds in the corners
    classicLozenge: () => ground('#8ec6a0') + clipIn(
      [[7, 7], [93, 7], [93, 133], [7, 133]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="${CL}"/><circle cx="${x}" cy="${y}" r="8" fill="${CM}"/>`).join('') +
      `<path d="${scallopRect(16, 19, 68, 102, 8, 12, 2.4)}" fill="none" stroke="${CL}" stroke-width="1.6"/>` +
      `<rect x="21" y="24" width="58" height="92" rx="4" fill="none" stroke="${CL}" stroke-width="1" opacity=".8"/>` +
      `<path d="M50,30 L74,70 L50,110 L26,70 Z" fill="${CL}"/><path d="M50,38 L69,70 L50,102 L31,70 Z" fill="none" stroke="${CM}" stroke-width="1.3"/>` +
      pip('diamonds', 50, 70, 12, CN, 0) +
      [[50, 49], [50, 91]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="${CN}"/>`).join('')),
    // E: an eight-point star rosette with a navy ring of dots, a plain double frame, corner fans
    classicStar: () => {
      let star = ''; for (let k = 0; k < 16; k++) { const r = k % 2 ? 13 : 27, t = k / 16 * Math.PI * 2 - Math.PI / 2; star += (k ? 'L' : 'M') + (50 + Math.cos(t) * r).toFixed(2) + ',' + (70 + Math.sin(t) * r).toFixed(2); }
      let dots = ''; for (let k = 0; k < 12; k++) { const t = k / 12 * Math.PI * 2; dots += `<circle cx="${(50 + Math.cos(t) * 9).toFixed(2)}" cy="${(70 + Math.sin(t) * 9).toFixed(2)}" r="1.5" fill="${CN}"/>`; }
      return ground('#86c39b') + clipIn(fans(CL) +
        `<rect x="16" y="19" width="68" height="102" rx="7" fill="none" stroke="${CL}" stroke-width="1.8"/><rect x="21" y="24" width="58" height="92" rx="4" fill="none" stroke="${CL}" stroke-width="1"/>` +
        `<path d="${star}Z" fill="${CL}"/><circle cx="50" cy="70" r="12" fill="${CM}"/>${dots}<circle cx="50" cy="70" r="4" fill="${CN}"/>` +
        leafPair(35, 1, CL) + leafPair(105, -1, CL));
    },
    // F: a four-petal flower (quatrefoil) with a navy heart-free centre, an arched scalloped frame
    classicPetal: () => {
      const petals = [0, 90, 180, 270].map((a) => `<ellipse cx="0" cy="-13" rx="11" ry="14" fill="${CL}" transform="rotate(${a})"/>`).join('');
      const small = [45, 135, 225, 315].map((a) => `<ellipse cx="0" cy="-19" rx="3.2" ry="5.6" fill="${CM}" transform="rotate(${a})"/>`).join('');
      return ground('#7fbb92') + clipIn(
        [[50, 9], [50, 131], [9, 70], [91, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${CL}"/>`).join('') +
        `<path d="${arch(16, 17, 84, 123, 20)}" fill="none" stroke="${CL}" stroke-width="1.8"/>` +
        `<g transform="translate(50 70)">${small}${petals}<circle r="10" fill="${CM}"/>` +
        [0, 90, 180, 270].map((a) => `<ellipse cx="0" cy="-4.6" rx="2.4" ry="3.8" fill="${CN}" transform="rotate(${a})"/>`).join('') + `<circle r="2" fill="${CL}"/></g>` +
        leafPair(36, 1, CL) + leafPair(104, -1, CL));
    },
  });
  /* round 9 mocks (2026-12-20): more Four petals backs, greens and cream with Lacey's lilac instead of the old navy */
  const LL = '#8f8bbb';
  const bigPetal = (cx, cy, k, centre) => `<g transform="translate(${cx} ${cy}) scale(${k})">` +
    [45, 135, 225, 315].map((a) => `<ellipse cx="0" cy="-19" rx="3.2" ry="5.6" fill="${CM}" transform="rotate(${a})"/>`).join('') +
    [0, 90, 180, 270].map((a) => `<ellipse cx="0" cy="-13" rx="11" ry="14" fill="${CL}" transform="rotate(${a})"/>`).join('') + `<circle r="10" fill="${CM}"/>` +
    [0, 90, 180, 270].map((a) => `<ellipse cx="0" cy="-4.6" rx="2.4" ry="3.8" fill="${centre}" transform="rotate(${a})"/>`).join('') + `<circle r="2" fill="${CL}"/></g>`;
  const tinyPetal = (x, y, r, c, p = CL) => `<g transform="translate(${x} ${y})">${[0, 90, 180, 270].map((a) => `<ellipse cx="0" cy="${-r * .55}" rx="${r * .42}" ry="${r * .58}" fill="${p}" transform="rotate(${a})"/>`).join('')}<circle r="${r * .28}" fill="${c}"/></g>`;
  Object.assign(BACKS, {
    // 1: today's Four petals, the navy heart of the flower turned to Lacey's lilac
    petalLilac: () => ground('#7fbb92') + clipIn(
      [[50, 9], [50, 131], [9, 70], [91, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${CL}"/>`).join('') +
      `<path d="${arch(16, 17, 84, 123, 20)}" fill="none" stroke="${CL}" stroke-width="1.8"/>` + bigPetal(50, 70, 1, LL) + leafPair(36, 1, CL) + leafPair(104, -1, CL)),
    // 2: a meadow of little four-petal flowers, the big one in a cream ring
    petalField: () => { let f = ''; for (let r = 0; r < 9; r++) for (let c = 0; c < 6; c++) f += tinyPetal(12 + c * 16 + (r % 2 ? 8 : 0), 12 + r * 15.5, 6, r % 3 ? CM : LL, '#a9d9b8');
      return ground('#7fbb92') + clipIn(f + `<circle cx="50" cy="70" r="27" fill="#7fbb92"/><circle cx="50" cy="70" r="27" fill="none" stroke="${CL}" stroke-width="2"/><circle cx="50" cy="70" r="23" fill="none" stroke="${CL}" stroke-width="1" stroke-dasharray="2 2"/>` + bigPetal(50, 70, 0.88, LL)); },
    // 3: a garland: an oval ring of leaves with little lilac-hearted flowers around the big flower
    petalGarland: () => { let w = '';
      for (let k = 0; k < 22; k++) { const a = k / 22 * Math.PI * 2, x = 50 + Math.cos(a) * 31, y = 70 + Math.sin(a) * 45, d = a * 180 / Math.PI;
        w += `<ellipse cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" rx="2.4" ry="5.4" fill="${CM}" transform="rotate(${(d + 30).toFixed(1)} ${x.toFixed(2)} ${y.toFixed(2)})"/>`; }
      for (let k = 0; k < 6; k++) { const a = (k / 6 + 1 / 12) * Math.PI * 2; w += tinyPetal(50 + Math.cos(a) * 31, 70 + Math.sin(a) * 45, 8, LL); }
      return ground('#7fbb92') + clipIn([[11, 11], [89, 11], [11, 129], [89, 129]].map(([x, y]) => tinyPetal(x, y, 8, LL)).join('') + w + bigPetal(50, 70, 0.95, LL)); },
    // 4: quilted: a soft diamond lattice with a tiny flower at every crossing
    petalQuilt: () => { let l = '', f = '';
      for (let k = -8; k < 10; k++) l += `M${k * 16},0 L${k * 16 + 140},140 M${k * 16 + 140},0 L${k * 16},140 `;
      for (let r = 0; r < 10; r++) for (let c = -1; c < 8; c++) { const x = c * 16 + (r % 2 ? 8 : 0) + 2, y = r * 8 * 2 - 6; if (Math.hypot(x - 50, (y - 70) * .75) > 28) f += tinyPetal(x, y, 5.4, LL); }
      return ground('#86c39b') + clipIn(`<path d="${l}" stroke="#a9d9b8" stroke-width="1.4"/>` + f + `<circle cx="50" cy="70" r="25" fill="${CL}" opacity=".35"/>` + bigPetal(50, 70, 0.9, LL)); },
    // 5: a cream panel in the middle, the flower turned green on cream, so the card shows on any felt
    petalPanel: () => ground('#7fbb92') + clipIn(
      [[50, 11], [50, 129]].map(([x, y]) => tinyPetal(x, y, 7, LL)).join('') +
      `<path d="${arch(17, 19, 83, 121, 20)}" fill="${CL}"/><path d="${arch(21, 23, 79, 117, 17)}" fill="none" stroke="${CM}" stroke-width="1.2" stroke-dasharray="2.2 2"/>` +
      `<g transform="translate(50 70)">${[45, 135, 225, 315].map((a) => `<ellipse cx="0" cy="-19" rx="3.2" ry="5.6" fill="#cfe9d6" transform="rotate(${a})"/>`).join('')}` +
      [0, 90, 180, 270].map((a) => `<ellipse cx="0" cy="-13" rx="11" ry="14" fill="#7fbb92" transform="rotate(${a})"/>`).join('') + `<circle r="10" fill="${CL}"/>` +
      [0, 90, 180, 270].map((a) => `<ellipse cx="0" cy="-4.6" rx="2.4" ry="3.8" fill="${LL}" transform="rotate(${a})"/>`).join('') + `<circle r="2" fill="${CL}"/></g>` +
      leafPair(37, 1, '#a6d6b5') + leafPair(103, -1, '#a6d6b5')),
  });
  // Tiny Suits as the page wallpaper (Jaime, 2026-12-20: "pretty cute, maybe bigger"); tools/wall.html saves it as img/suits.svg
  function suitsWall(tone = 1, k = 1.4) {
    const c = tone === 1 ? ['#d3e5cd', '#dbe9d6'] : ['#c4dcbd', '#d1e4cb'];
    const order = ['hearts', 'spades', 'diamonds', 'clubs'], W = Math.round(88 * k), H = Math.round(76 * k);
    let m = '';
    for (let r = 0; r < 4; r++) for (let c2 = 0; c2 < 4; c2++) m += pip(order[(c2 + r) % 4], (9 + c2 * 22 + (r % 2 ? 11 : 0)) * k, (9 + r * 19) * k, 6.4 * k, (c2 + r) % 2 ? c[1] : c[0], 0);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${m}</svg>`;
  }
  // the Settings picker, in order, five then four (Garland first, Jaime 2026-12-20) (damask II stays reachable with ?back=damask2)
  // Four petals is the default (Jaime, 2026-12-20); the web back left the picker (no spiders)
  const SHOWN_BACKS = ['coralStar', 'petalGarland', 'classicPetal', 'lattice', 'damask', 'brocade', 'lace', 'gingham', 'stars', 'hearts'];
  const BACK_NAMES = { coralStar: 'Coral star', petalGarland: 'Garland', classicPetal: 'Four petals', lattice: 'Lattice', damask: 'Damask', brocade: 'Brocade', lace: 'Lace doily', gingham: 'Daisy', stars: 'Starry night', hearts: 'Sweethearts' };
  function back(deck) {
    const inner = (BACKS[deck.back] || BACKS.classicPetal)({});
    return svg(`${inner}` +
      `<rect x="7" y="7" width="86" height="126" rx="6" fill="none" stroke="#fffaf3" stroke-width="2.6"/>` +
      `<rect x="1.2" y="1.2" width="97.6" height="137.6" rx="9" fill="none" stroke="${O}" stroke-width="2.4"/>`, 'cardback');
  }

  /* ---------- Lacey, the mascot: a little round dusk-navy spider (her pink bow retired, 2026-12-20; the bolder redraw, 2026-12-24) ----------
     200-unit art centred on 0,0 (head-body about 120 tall). Mabel's rounded build, short arms from
     the shoulders and round paws; six little legs. Poses: idle, tada (arms up), hang (on a thread), peek. */
  const LAV0 = '#8f8bbb', LAV2 = '#a894d8';   // dusk navy, a faint spade navy (Jaime, 2026-12-20; was lavender #c3b2ea)
  // round 3 mock shapes (Jaime: rounder and shorter, no shadow under the chin, as soft as can be)
  const LACEY_V = {
    a: { w: 62, top: -52, bot: 60, legs: 'M-52,4 C-64,-12 -77,-9 -79,8 M-55,22 C-69,12 -80,19 -80,36 M-49,40 C-62,36 -73,46 -73,61', lw: 12, toes: 1, bold: 1 },   // the bolder Lacey (Jaime's pick, 2026-12-24): a wider mochi body, chunky legs with pink toe beans, big eyes with lashes, a heart on her forehead
    b: { w: 60, top: -52, bot: 60, legs: 'M-54,2 C-66,-8 -77,-4 -80,8 M-57,22 C-70,18 -80,26 -81,37 M-50,40 C-60,42 -68,50 -68,59', lw: 11, toes: 1 },
    c: { w: 65, top: -46, bot: 54, legs: 'M-59,2 C-68,-2 -74,3 -76,9 M-62,22 C-71,22 -77,29 -77,35 M-55,39 C-62,43 -66,49 -65,54', lw: 12, toes: 1 },
  };
  function laceyBody(pose = 'idle', v = 'a', look) {   // look = { fill, bow: true }: colour mocks
    const LAV = (look && look.fill) || LAV0;   // shape A, rounder, is Lacey now (Jaime, 2026-12-20); v = 'old' draws the round 1 egg
    const sw = 5, V = LACEY_V[v];
    const legs = V ? V.legs : 'M-48,8 C-64,-10 -80,-6 -84,14 M-50,26 C-68,14 -84,22 -86,42 M-44,44 C-60,38 -76,48 -76,66';
    const lw = V ? V.lw : 8, dy = V ? Math.round((V.bot - 74) * 0.75) : 0;
    let s = `<g>`;
    s += `<path d="${legs}" fill="none" stroke="${O}" stroke-width="${sw * 2 + lw}" stroke-linecap="round"/><path d="${legs}" fill="none" stroke="${LAV}" stroke-width="${lw}" stroke-linecap="round"/>`;
    s += `<path d="${mirror(legs)}" fill="none" stroke="${O}" stroke-width="${sw * 2 + lw}" stroke-linecap="round"/><path d="${mirror(legs)}" fill="none" stroke="${LAV}" stroke-width="${lw}" stroke-linecap="round"/>`;
    if (V && V.toes) {
      // a little pink toe bean at the end of each leg
      const ends = legs.split('M').filter(Boolean).map((seg) => seg.trim().split(/[ ,C]+/).filter(Boolean).slice(-2).map(Number));
      ends.forEach(([x, y]) => { s += `<circle cx="${x}" cy="${y}" r="${lw * (V.bold ? 0.36 : 0.32)}" fill="${PINK}"/><circle cx="${-x}" cy="${y}" r="${lw * (V.bold ? 0.36 : 0.32)}" fill="${PINK}"/>`; });
    }
    // one soft round body-head
    const body = V ? `M-${V.w},6 C-${V.w},${V.top + 18} -${V.w * 0.55},${V.top} 0,${V.top} C${V.w * 0.55},${V.top} ${V.w},${V.top + 18} ${V.w},6 C${V.w},${V.bot - 18} ${V.w * 0.55},${V.bot} 0,${V.bot} C-${V.w * 0.55},${V.bot} -${V.w},${V.bot - 18} -${V.w},6 Z`
      : 'M-56,10 C-56,-34 -30,-58 0,-58 C30,-58 56,-34 56,10 C56,52 30,74 0,74 C-30,74 -56,52 -56,10 Z';
    s += `<path d="${body}" fill="${LAV}" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    // today's shaded chin; the round 3 shapes use the house chin line instead: the head's lower outline over the body
    if (!V) s += `<path d="M-30,40 C-24,58 24,58 30,40 C22,50 -22,50 -30,40 Z" fill="${LAV2}"/>`;
    else { const y0 = V.bot - 27, x0 = V.w * 0.87; s += `<path d="M-${x0},${y0} C-${V.w * 0.5},${V.bot - 7} ${V.w * 0.5},${V.bot - 7} ${x0},${y0}" fill="none" stroke="${O}" stroke-width="${sw}" stroke-linecap="round"/>`; }
    // face
    s += `<ellipse cx="-30" cy="22" rx="9" ry="5.6" fill="${BLUSH}"/><ellipse cx="30" cy="22" rx="9" ry="5.6" fill="${BLUSH}"/>`;
    if (pose === 'tada') s += `<path d="M-24,6 Q-18,-1 -12,6 M12,6 Q18,-1 24,6" fill="none" stroke="${O}" stroke-width="4.4" stroke-linecap="round"/>`;
    else if (pose === 'doze') s += `<path d="M-27,5 Q-19,12 -11,5 M11,5 Q19,12 27,5" fill="none" stroke="${O}" stroke-width="4.4" stroke-linecap="round"/>`;   // asleep
    else if (V && V.bold) {
      // big eyes with two shines and two little lashes each
      for (const k of [-1, 1]) s += `<ellipse cx="${k * 19}" cy="5" rx="7" ry="9.6" fill="${O}"/><circle cx="${k * 19 + 2.2}" cy="1" r="2.3" fill="#fff"/><circle cx="${k * 19 - 2}" cy="9.4" r="1.2" fill="#fff"/>` +
        `<path d="M${k * 29},0 L${k * 35},-3 M${k * 29.5},6.5 L${k * 36},6.5" fill="none" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>`;
    }
    else s += eye(-18, 6, 6.1, O, true) + eye(18, 6, 6.1, O, true);
    s += pose === 'tada' ? `<path d="M-9,20 Q0,33 9,20 Z" fill="#ff8fa3" stroke="${O}" stroke-width="3.4" stroke-linejoin="round"/>`
      : `<path d="M-7,20 Q-3.5,25 0,21 Q3.5,25 7,20" fill="none" stroke="${O}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`;
    // a little pink heart on her forehead
    if (V && V.bold) s += `<path d="M0,${V.top + 26} C-11,${V.top + 18.5} -8.5,${V.top + 11.5} -4.2,${V.top + 11.5} C-2,${V.top + 11.5} -0.6,${V.top + 12.8} 0,${V.top + 14.6} C0.6,${V.top + 12.8} 2,${V.top + 11.5} 4.2,${V.top + 11.5} C8.5,${V.top + 11.5} 11,${V.top + 18.5} 0,${V.top + 26} Z" fill="${PINK}"/>`;
    // bow on top
    if (look && look.bow) s += `<g transform="translate(26 ${V ? V.top + 7 : -50}) rotate(14)"><path d="M0,0 C-8,-12 -24,-12 -24,0 C-24,12 -8,12 0,0 Z M0,0 C8,-12 24,-12 24,0 C24,12 8,12 0,0 Z" fill="#ff9fb4" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><circle r="5.6" fill="#ff7f9c" stroke="${O}" stroke-width="3.4"/></g>`;
    // arms: short, from the shoulders, round paws
    const ax = V ? V.w - 56 : 0;
    const arm = pose === 'tada' ? [`M${-46 - ax},12 C${-58 - ax},-2 ${-66 - ax},-14 ${-70 - ax},-26`, [-71 - ax, -30]] : pose === 'hang' ? [`M${-50 - ax},20 C${-62 - ax},12 ${-68 - ax},4 ${-70 - ax},-6`, [-71 - ax, -10]]
      : [`M${-46 - ax},${30 + dy} C${-46 - ax},${46 + dy} -38,${54 + dy} -24,${56 + dy}`, [-20, 56 + dy]];
    s += `<path d="${arm[0]}" fill="none" stroke="${O}" stroke-width="${sw * 2 + 9}" stroke-linecap="round"/><path d="${arm[0]}" fill="none" stroke="${LAV}" stroke-width="9" stroke-linecap="round"/>`;
    s += `<path d="${mirror(arm[0])}" fill="none" stroke="${O}" stroke-width="${sw * 2 + 9}" stroke-linecap="round"/><path d="${mirror(arm[0])}" fill="none" stroke="${LAV}" stroke-width="9" stroke-linecap="round"/>`;
    if (pose === 'idle') s += `<g transform="translate(0 ${50 + dy + (V && V.bold ? 9 : 0)}) rotate(-6)"><rect x="-15" y="-20" width="30" height="40" rx="5" fill="#fffaf3" stroke="${O}" stroke-width="4"/>${V && V.bold ? pip('spades', 0, 1, 18, '#7f7bb5', 0) : pip('hearts', 0, 1, 17, '#e4506a', 0)}</g>`;
    s += `<circle cx="${arm[1][0]}" cy="${arm[1][1]}" r="9" fill="${LAV}" stroke="${O}" stroke-width="${sw}"/><circle cx="${-arm[1][0]}" cy="${arm[1][1]}" r="9" fill="${LAV}" stroke="${O}" stroke-width="${sw}"/>`;
    return s + '</g>';
  }
  function lacey(pose = 'idle', v = 'a', look) {
    return `<svg viewBox="-92 -84 184 184" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="lacey ${pose}">${laceyBody(pose, v, look)}</svg>`;
  }

  /* ---------- the card table's still life (glow-up 2026-12-25, Mr. Picky round 2): drawn under the deal, behind the cards ---------- */
  const TL = (w = 2.2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  function teacup() {
    return `<svg viewBox="0 0 120 92" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">` +
      `<ellipse cx="58" cy="76" rx="50" ry="12" fill="#5c8a4e" opacity=".22"/>` +
      // saucer
      `<ellipse cx="56" cy="70" rx="48" ry="13" fill="#fffaf3" ${TL()}/><ellipse cx="56" cy="68.5" rx="31" ry="7" fill="#f3e6f2" ${TL(1.6)}/>` +
      `<path d="M14,72 Q56,86 98,72" fill="none" stroke="#c9b4e4" stroke-width="2" stroke-dasharray="0.1 5" stroke-linecap="round"/>` +
      // cup and handle
      `<path d="M83,38 C99,36 100,58 80,59" fill="none" stroke="${O}" stroke-width="9" stroke-linecap="round"/><path d="M83,38 C99,36 100,58 80,59" fill="none" stroke="#fffaf3" stroke-width="4.4" stroke-linecap="round"/>` +
      `<path d="M27,32 H87 C87,52 78,68 57,68 C36,68 27,52 27,32 Z" fill="#fffaf3" ${TL()}/>` +
      `<path d="M30.5,45 C40,49 74,49 84,45" fill="none" stroke="#ff9fb4" stroke-width="2.4" stroke-linecap="round"/>` +
      pip('hearts', 57, 55, 9, '#ff9fb4', 1.2) +
      // tea
      `<ellipse cx="57" cy="32" rx="30" ry="6.5" fill="#d8955a" ${TL()}/><ellipse cx="50" cy="31" rx="10" ry="2.2" fill="#f2b97c"/>` +
      `<path d="M33,40 C34,52 38,58 44,62" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/>` +
      // steam
      `<g class="ss-steam" fill="none" stroke="#fffaf3" stroke-width="3.2" stroke-linecap="round" opacity=".85"><path d="M48,22 C42,15 54,10 47,2"/><path d="M63,22 C57,14 69,9 62,0"/></g>` +
      `</svg>`;
  }
  function scorepad() {
    let rows = '';
    for (let k = 0; k < 5; k++) rows += `<path d="M18,${44 + k * 11} H76" stroke="#bcd3ec" stroke-width="1.4"/>`;
    const tally = (x, y, n) => Array.from({ length: n }, (_, k) => `<path d="M${x + k * 4},${y} l-1,8"/>`).join('') + (n === 5 ? '' : '');
    return `<svg viewBox="0 0 100 118" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">` +
      `<rect x="14" y="16" width="70" height="94" rx="5" fill="#5c8a4e" opacity=".22" transform="rotate(-6 50 60)"/>` +
      `<g transform="rotate(-7 50 60)">` +
      `<rect x="10" y="12" width="70" height="94" rx="5" fill="#f1e2c6" ${TL()}/>` +
      `<rect x="8" y="10" width="70" height="94" rx="5" fill="#fffdf6" ${TL()}/>` +
      `<rect x="8" y="10" width="70" height="17" rx="5" fill="#ffb8c8" ${TL()}/><path d="M8,22 H78 V27 H8 Z" fill="#ffb8c8"/><path d="M8,27 H78" ${TL()}/>` +
      Array.from({ length: 6 }, (_, k) => `<circle cx="${17 + k * 11.2}" cy="13.5" r="2.4" fill="#fffaf3" ${TL(1.3)}/>`).join('') +
      `<path d="M40,30 V100" stroke="#ffb8c8" stroke-width="1.4"/>` + rows +
      `<g fill="none" stroke="#7a6aa8" stroke-width="2" stroke-linecap="round">` +
      `<path d="M16,36 l3,-4 l3,4 M17,35 h4"/><path d="M47,32 c4,-2 7,2 3,5 c4,1 3,6 -2,5"/>` +
      tally(20, 46, 4) + `<path d="M18,50 l16,-2"/>` + tally(47, 46, 3) +
      tally(20, 57, 2) + tally(47, 57, 4) + `<path d="M45,61 l16,-2"/>` +
      `<path d="M20,69 l4,6 l7,-10"/>` +
      `</g>` +
      pip('spades', 66, 96, 10, '#8f8bbb', 1.2) +
      `</g>` +
      // the pencil
      `<g transform="rotate(32 70 70)">` +
      `<rect x="64" y="22" width="11" height="66" rx="2" fill="#ffd36a" ${TL()}/><path d="M68.5,24 V86" stroke="#f5bf4f" stroke-width="2"/>` +
      `<rect x="64" y="14" width="11" height="10" rx="2.5" fill="#ff9fb4" ${TL()}/><rect x="63.5" y="22" width="12" height="4" fill="#c9b4e4" ${TL(1.6)}/>` +
      `<path d="M64,88 L69.5,102 L75,88 Z" fill="#f4dcb6" ${TL()}/><path d="M67.6,97 L69.5,102 L71.4,97 Z" fill="${O}"/>` +
      `</g></svg>`;
  }
  function dozing() {
    // Lacey asleep on a little round cushion, a drawn Z floating up
    return `<svg viewBox="-110 -120 220 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">` +
      `<ellipse cx="0" cy="66" rx="96" ry="16" fill="#5c8a4e" opacity=".22"/>` +
      `<path d="M-92,46 C-92,22 -60,16 0,16 C60,16 92,22 92,46 C92,70 60,76 0,76 C-60,76 -92,70 -92,46 Z" fill="#ffd0da" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>` +
      `<path d="M-78,46 C-40,58 40,58 78,46" fill="none" stroke="#ff9fb4" stroke-width="4" stroke-dasharray="0.1 11" stroke-linecap="round"/>` +
      `<circle cx="0" cy="54" r="5" fill="#ff9fb4" stroke="${O}" stroke-width="3"/>` +
      `<g transform="translate(0 -10) scale(0.8)">${laceyBody('doze')}</g>` +
      `<g class="ss-z" fill="none" stroke="#fffaf3" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M44,-82 h16 l-16,18 h16"/><path d="M70,-108 h11 l-11,12 h11" stroke-width="5"/></g>` +
      `</svg>`;
  }
  function cookies() {
    // a little plate of suit-shaped shortbread with pink and lilac icing
    const ck = (suit, x, y, r, ice) => pip(suit, x, y, 30, '#e9b877', 2.2, false, r) + pip(suit, x, y - 1, 19, ice, 0, false, r) +
      `<circle cx="${x - 4}" cy="${y - 4}" r="1.6" fill="#fffaf3"/><circle cx="${x + 3}" cy="${y + 2}" r="1.3" fill="#fffaf3"/>`;
    return `<svg viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">` +
      `<ellipse cx="62" cy="62" rx="54" ry="14" fill="#5c8a4e" opacity=".22"/>` +
      `<ellipse cx="60" cy="54" rx="54" ry="20" fill="#fffaf3" ${TL()}/><ellipse cx="60" cy="52" rx="38" ry="12" fill="#eef5fb" ${TL(1.6)}/>` +
      `<ellipse cx="60" cy="54" rx="47" ry="16.5" fill="none" stroke="#97c0e0" stroke-width="2.2" stroke-dasharray="0.1 6" stroke-linecap="round"/>` +
      ck('diamonds', 60, 37, 4, '#ffd36a') + ck('hearts', 35, 47, -14, '#ffb8c8') + ck('spades', 85, 46, 12, '#c3b2ea') + ck('clubs', 60, 58, -6, '#ffb8c8') +
      `</svg>`;
  }
  // the whole still life: the lamp's pool of light, the stitched felt edge, the teacup, the scorepad and Lacey
  const tableScene = () => `<div class="ss-rail"></div><div class="ss-glow"></div><div class="ss-stitch"></div>` +
    `<div class="ss-it ss-cookies">${cookies()}</div><div class="ss-it ss-cup">${teacup()}</div><div class="ss-it ss-pad">${scorepad()}</div><div class="ss-it ss-lacey">${dozing()}</div>`;

  /* ---------- small drawn UI icons (no emoji anywhere): 24 units, flat fills, brown outline ---------- */
  const IL = `stroke="${O}" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"`;
  const ICONS = {
    // the house Hint bulb: yellow glass, lilac screw base, a white shine
    hint: `<path d="M12 2.8 C7.9 2.8 5.2 5.8 5.2 9.3 C5.2 12 6.8 13.5 8 14.7 C8.7 15.4 8.9 16.1 8.9 16.9 H15.1 C15.1 16.1 15.3 15.4 16 14.7 C17.2 13.5 18.8 12 18.8 9.3 C18.8 5.8 16.1 2.8 12 2.8 Z" fill="#ffe08a" ${IL}/>` +
      `<rect x="8.9" y="16.9" width="6.2" height="2.9" rx="1" fill="#d9cbe9" ${IL}/><path d="M10.4 19.8 H13.6 L13 21.4 H11 Z" fill="${O}"/>` +
      `<path d="M8.6 9 C8.7 7.3 9.8 6.1 11.2 5.8" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/>`,
    // undo: a round arrow curling back to the left
    undo: `<path d="M9.2 5.6 L4.4 10 L9.2 14.4 Z" fill="#cfe7d6" ${IL}/><path d="M6 10 H13.6 C17 10 19.6 12.6 19.6 15.8 C19.6 18.2 18 19.8 16 20" fill="none" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>`,
    // a new deal: two cards, the front one with a heart
    deal: `<rect x="3.6" y="5" width="10.5" height="14.5" rx="2.2" fill="#cdbdf0" ${IL} transform="rotate(-12 8.8 12.2)"/>` +
      `<rect x="9.6" y="4.4" width="10.5" height="14.5" rx="2.2" fill="#fffaf3" ${IL} transform="rotate(8 14.8 11.6)"/>` +
      `<path d="M14.9 15 C12.9 13.6 12 12.6 12 11.6 C12 10.8 12.6 10.3 13.3 10.3 C13.9 10.3 14.4 10.7 14.9 11.3 C15.4 10.7 15.9 10.3 16.5 10.3 C17.2 10.3 17.8 10.8 17.8 11.6 C17.8 12.6 16.9 13.6 14.9 15 Z" fill="#e4506a" transform="rotate(8 14.8 11.6)"/>`,
    // Classic mode: a little fan of three cards
    classic: `<rect x="5.6" y="5.2" width="8.6" height="12.4" rx="1.8" fill="#cdbdf0" ${IL} transform="rotate(-20 9.9 18)"/><rect x="7.7" y="4.4" width="8.6" height="12.4" rx="1.8" fill="#cfe7d6" ${IL}/>` +
      `<rect x="9.8" y="5.2" width="8.6" height="12.4" rx="1.8" fill="#fffaf3" ${IL} transform="rotate(20 14.1 18)"/>`,
    // Daily mode: a smiling sun
    daily: `<g ${IL}><path d="M12 1.8 V4.2 M12 19.8 V22.2 M1.8 12 H4.2 M19.8 12 H22.2 M4.8 4.8 L6.5 6.5 M17.5 17.5 L19.2 19.2 M4.8 19.2 L6.5 17.5 M17.5 6.5 L19.2 4.8" fill="none" stroke-width="2.1"/></g>` +
      `<circle cx="12" cy="12" r="5.8" fill="#ffd66b" ${IL}/><circle cx="10" cy="11.4" r=".9" fill="${O}"/><circle cx="14" cy="11.4" r=".9" fill="${O}"/><path d="M10.4 13.6 Q12 15 13.6 13.6" fill="none" stroke="${O}" stroke-width="1.2" stroke-linecap="round"/>`,
    star: `<path d="M12 3.2 L14.6 8.6 L20.4 9.3 L16.1 13.3 L17.3 19.1 L12 16.2 L6.7 19.1 L7.9 13.3 L3.6 9.3 L9.4 8.6 Z" fill="#ffd66b" ${IL}/>`,
    check: `<circle cx="12" cy="12" r="8.6" fill="#c8eec0" ${IL}/><path d="M8 12.3 L11 15.2 L16.2 9.2" fill="none" stroke="${O}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>`,
    sound: `<path d="M4 9.4 H7.6 L12.4 5.4 V18.6 L7.6 14.6 H4 Z" fill="#fffaf3" ${IL}/><path d="M15.4 9 C16.6 10.4 16.6 13.6 15.4 15 M17.8 6.8 C20.4 9.6 20.4 14.4 17.8 17.2" fill="none" stroke="${O}" stroke-width="1.9" stroke-linecap="round"/>`,
  };
  const icon = (name) => `<svg class="ic-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;
  // a suit symbol drawn inline in text (so it never turns into an emoji on a phone or iPad)
  const suitIcon = (suit, colour) => `<svg class="ic-suit" viewBox="0 0 24 24" aria-hidden="true">${pip(suit, 12, 12, 19, colour, 1.2)}</svg>`;

  /* ---------- the deck options ---------- */
  const DECKS = {
    // Jaime's pick (2026-12-20): the suit itself is the court card; Jacks wear the plain band, Queens and Kings the round 1 tiara and crown
    // Jaime's round 8 pick (2026-12-20): spades and clubs in Lacey's own lilac, rose hearts, pink gems
    buddies: { name: 'Suit Buddies', courtStyle: 'buddy', court: ['bunny', 'kitty', 'bear'], back: 'petalGarland', colours: COLOURS.classic, four: false, tune: BUDDY_TUNES[5], hats: 'h' },   // hats 'h' (Jaime, round 10): Storybook Queen and King, a gold circlet Jack, all floating
  };
  const withColours = (deck, four) => Object.assign({}, deck, { colours: four ? COLOURS.four : COLOURS.classic, four });

  return { BUDDY_TUNES, suitsWall, O, SUITS, RANKS, COLOURS, KINDS, DECKS, BACKS: SHOWN_BACKS, BACK_NAMES, card, back, pip, lacey, laceyBody, tableScene, mix, withColours, svg, icon, suitIcon, ICONS: Object.keys(ICONS) };
})();
