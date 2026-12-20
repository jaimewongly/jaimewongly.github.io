/* Round 2 mascot options for Spider Solitaire, built on Mabel's body with the shared mascot kit (tools/mascot-kit.js).
   Mock only: whichever Jaime picks moves into js/art.js. */
(function () {
  const O = '#7a4e32', CH = '#ffb0c0';
  const eyes = (o, y = 112, dx = 24) => o.open
    ? `<path d="M${100 - dx - 8},${y + 1} Q${100 - dx},${y - 9} ${100 - dx + 8},${y + 1} M${100 + dx - 8},${y + 1} Q${100 + dx},${y - 9} ${100 + dx + 8},${y + 1}" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`
    : `<ellipse cx="${100 - dx}" cy="${y}" rx="6" ry="7" fill="${O}"/><ellipse cx="${100 + dx}" cy="${y}" rx="6" ry="7" fill="${O}"/><circle cx="${100 - dx + 2.2}" cy="${y - 2.8}" r="2" fill="#fff"/><circle cx="${100 + dx + 2.2}" cy="${y - 2.8}" r="2" fill="#fff"/>`;
  const cheeks = (y = 130, dx = 42) => `<ellipse cx="${100 - dx}" cy="${y}" rx="12" ry="7" fill="${CH}"/><ellipse cx="${100 + dx}" cy="${y}" rx="12" ry="7" fill="${CH}"/>`;
  const mouth = (o, y = 130) => o.open ? `<path d="M89,${y} Q100,${y + 15} 111,${y} Z" fill="#e8687f" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`
    : `<path d="M91,${y} Q95.5,${y + 5} 100,${y} Q104.5,${y + 5} 109,${y}" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  // a little playing card held in the right paw
  const heldCard = (suitPath, col) => `<g transform="translate(166,190) rotate(14)"><rect x="-15" y="-21" width="30" height="42" rx="5" fill="#fffaf3" stroke="${O}" stroke-width="3.6"/>${suitPath(col)}</g>`;
  const heart = (col) => `<path d="M0,10 C-8,4 -11,-1 -11,-5 C-11,-9 -8,-11 -5,-11 C-2.5,-11 -1,-9.5 0,-7.5 C1,-9.5 2.5,-11 5,-11 C8,-11 11,-9 11,-5 C11,-1 8,4 0,10 Z" fill="${col}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`;
  const bow = (x, y, rot, c1, c2) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0,0 C-9,-13 -26,-13 -26,0 C-26,13 -9,13 0,0 Z M0,0 C9,-13 26,-13 26,0 C26,13 9,13 0,0 Z" fill="${c1}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><circle r="6" fill="${c2}" stroke="${O}" stroke-width="3.4"/></g>`;

  // Option B: Lacey on Mabel's body. Round lilac head, six short bent legs tucked behind the body (three each side), pink bow.
  const LAV = '#c9b8f0', LAV2 = '#b09ee0';
  const legL = 'M72,168 C52,144 30,144 14,162 M66,200 C44,184 18,188 6,210 M66,216 C44,208 20,216 12,240 M72,228 C58,230 46,236 40,246';
  const legR = legL.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${200 - x},${y}`);
  const legs = `<path d="${legL} ${legR}" fill="none" stroke="${O}" stroke-width="20" stroke-linecap="round"/><path d="${legL} ${legR}" fill="none" stroke="${LAV}" stroke-width="10" stroke-linecap="round"/>`;
  const laceyB = {
    fur: LAV, tail: legs, belly: LAV2, bellyRx: 22, bellyRy: 20,
    face: (o) => eyes(o) + cheeks() + mouth(o),
    hat: bow(136, 62, 16, '#ff9fb4', '#ff7f9c') + `<path d="M84,58 C90,52 110,52 116,58" fill="none" stroke="${LAV2}" stroke-width="5" stroke-linecap="round"/>`,
    item: heldCard(heart, '#e4506a'),
  };

  // Option C: Clover, a hamster card dealer (for if a spider isn't wanted at all): honey fur, white muzzle and belly, green dealer visor
  const FUR = '#f2bd7f';
  const ear = (cx) => `M${cx - 17},74 C${cx - 17},60 ${cx - 9},52 ${cx},52 C${cx + 9},52 ${cx + 17},60 ${cx + 17},74 C${cx + 17},86 ${cx + 9},92 ${cx},92 C${cx - 9},92 ${cx - 17},86 ${cx - 17},74 Z`;
  const clover = {
    fur: FUR, ears: [ear(52), ear(148)],
    earIn: `<ellipse cx="52" cy="74" rx="8" ry="9" fill="#ffc2c8"/><ellipse cx="148" cy="74" rx="8" ry="9" fill="#ffc2c8"/>`,
    belly: '#fff4e4', bellyRx: 26, bellyRy: 26, paws: '#fff4e4',
    headPatch: `<path d="M44,140 C52,114 76,104 100,104 C124,104 148,114 156,140 C150,170 50,170 44,140 Z" fill="#fff4e4"/>`,
    face: (o) => eyes(o, 108, 26) + cheeks(128, 46) + `<ellipse cx="100" cy="121" rx="6" ry="4.4" fill="#ff8fa3" stroke="${O}" stroke-width="2.4"/>` + mouth(o, 131),
    // a tiny dealer's top hat, tilted, with a pink band
    hat: `<g transform="translate(124 58) rotate(14)"><ellipse cx="0" cy="0" rx="27" ry="7" fill="#4a4370" stroke="${O}" stroke-width="4"/>` +
      `<path d="M-16,0 V-30 C-16,-34 16,-34 16,-30 V0 C10,3 -10,3 -16,0 Z" fill="#4a4370" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>` +
      `<path d="M-16,-9 C-10,-6 10,-6 16,-9 V-2 C10,1 -10,1 -16,-2 Z" fill="#ff9fb4"/></g>`,
    item: `<g transform="translate(166,192)">` + [-22, 0, 22].map((r, i) => `<g transform="rotate(${r}) translate(0 -10)"><rect x="-13" y="-19" width="26" height="36" rx="4.5" fill="#fffaf3" stroke="${O}" stroke-width="3.4"/>${i === 2 ? heart('#e4506a').replace('<path', '<path transform="scale(.75)"') : ''}</g>`).join('') + `</g>`,
  };
  window.R2MASCOTS = { laceyB, clover };
})();
