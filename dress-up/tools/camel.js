// Camel directions for the cast (mock, 2026-12-23). Specs for the house mascot kit's build(spec, pose, opt),
// the same shape as Cheese's spec in dress-up/tools/gen.html: build({ ...CAMELS.a, hat: "@HAT@", neck: "@NECK@" }, "idle", { vb }).
// All head art is in house-kit head coordinates (head top y 52, centre x 100).
(function () {
  "use strict";
  const O = "#7a4e32", CH = "#ffb0c0";
  const SAND = "#eecb92", CREAM = "#fff3dc", LID = "#dcb277", WOOL = "#d9a865", FOOT = "#c4915a";
  const mir = (d) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${+(200 - x).toFixed(1)},${y}`);
  // scale an "x,y" path about the head-top point (100,52), so a smaller head still sits where hats expect it
  const scl = (d, k) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${+(100 + (x - 100) * k).toFixed(1)},${+(52 + (y - 52) * k).toFixed(1)}`);
  const n = (v) => +v.toFixed(2);

  // one heavy-lidded eye: the house eye (cream ring, brown oval, shine), a sand lid over its top third with a
  // lid line that dips to the outer corner, and three long lashes. side: -1 left, 1 right. wide: no lid (worried).
  let uid = 0;
  function eye(cx, cy, side, wide) {
    const id = "cml" + (++uid);
    let s = `<ellipse cx="${cx}" cy="${cy}" rx="8.4" ry="12.6" fill="#fffaf2"/><ellipse cx="${cx}" cy="${cy + 0.6}" rx="5.6" ry="10" fill="${O}"/><circle cx="${cx + 1.9}" cy="${cy + 0.4}" r="1.8" fill="#fff"/>`;
    if (wide) return s;
    const ox = cx + side * 8.8, ix = cx - side * 8.8, ly = cy - 1.5;
    s += `<defs><clipPath id="${id}"><ellipse cx="${cx}" cy="${cy}" rx="8.4" ry="12.6"/></clipPath></defs>` +
      `<g clip-path="url(#${id})"><path d="M${ix},${ly} Q${cx},${ly - 7} ${ox},${ly} V${cy - 20} H${ix} Z" fill="${LID}"/></g>` +
      `<path d="M${ix},${ly} Q${cx},${ly - 7} ${ox},${ly}" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round"/>` +
      `<path d="M${ox},${ly} l${side * 8},${-3.6} M${ox - side * 0.4},${ly + 1.4} l${side * 8.4},${2.2} M${ox - side * 2.6},${ly - 2.6} l${side * 5.6},${-7}" fill="none" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>`;
    return s;
  }
  // the soft muzzle: two slanted slit nostrils, a cleft down to the mouth (the split upper lip), a wide soft smile
  const lips = (y, o) => `<path d="M90.5,${y - 12} l5,5 M109.5,${y - 12} l-5,5" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round"/>` +
    `<path d="M100,${y - 5} V${y + 2}" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>` +
    (o.worried ? `<ellipse cx="100" cy="${y + 7}" rx="3.6" ry="4.2" fill="${O}"/>`
      : o.open ? `<path d="M87,${y + 2} Q93.5,${y + 7} 100,${y + 2} Q106.5,${y + 7} 113,${y + 2} Q100,${y + 20} 87,${y + 2} Z" fill="#e8687f" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`
      : `<path d="M87,${y + 1} Q93.5,${y + 8} 100,${y + 2} Q106.5,${y + 8} 113,${y + 1}" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`);
  const cheeks = (y, dx) => `<ellipse cx="${100 - dx}" cy="${y}" rx="10" ry="6" fill="${CH}"/><ellipse cx="${100 + dx}" cy="${y}" rx="10" ry="6" fill="${CH}"/>`;
  // the forelock: a three-curl tuft of darker wool on the crown (a hat simply sits over it)
  const tuft = (k = 1) => `<g transform="translate(100 57) scale(${k})"><path d="M-20,2 C-27,-7 -17,-17 -8,-12 C-5,-21 8,-21 10,-12 C19,-17 27,-7 20,2 C23,11 12,15 7,8 C4,14 -4,14 -7,8 C-12,15 -23,11 -20,2 Z" fill="${WOOL}" stroke="${O}" stroke-width="${n(4 / k)}" stroke-linejoin="round"/></g>`;
  // two-toed feet (clipped inside the body by the kit)
  const LEGS = `<path d="M76,225 V240 M124,225 V240" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>`;
  const base = { fur: SAND, belly: CREAM, bellyRx: 25, bellyRy: 25, paws: FOOT, feet: FOOT, body: LEGS, fullChin: true };

  // the camel head: a narrow crown that swells into wide soft jowls (a pear, the opposite of Capy's wide flat oval)
  const PEAR = "M100,52 C130,52 149,66 151,92 C152,105 170,115 170,138 C170,160 140,170 100,170 C60,170 30,160 30,138 C30,115 48,105 49,92 C51,66 70,52 100,52 Z";
  const EAR = "M58,84 C44,84 32,74 34,63 C36,54 50,55 58,63 C63,68 65,75 64,80 Z";
  const EARIN_P = "M54,77 C46,76 40,71 41,66 C43,62 50,64 54,68 C57,71 57,75 56,77 Z";
  const MUZZLE = "M50,148 C50,124 74,111 100,111 C126,111 150,124 150,148 C150,170 126,180 100,180 C74,180 50,170 50,148 Z";
  const faceA = (o) => eye(73, 95, -1, o.worried) + eye(127, 95, 1, o.worried) + cheeks(133, 56) + lips(137, o) + tuft(1);

  // A. "Pear head": house proportions; the camel is all in the head (no hump shows behind a head this big)
  const a = { ...base, head: PEAR, ears: [EAR, mir(EAR)], earIn: `<path d="${EARIN_P} ${mir(EARIN_P)}" fill="${LID}"/>`,
    headPatch: `<path d="${MUZZLE}" fill="${CREAM}"/>`, face: faceA, brow: [27, 80], ovalBrows: true };

  // B. "Long neck, two humps": the same head at 3/4 size on a neck, two humps peeking over the shoulders
  const K = 0.74, T = `transform="translate(100 52) scale(${K}) translate(-100 -52)"`;
  const hump = (d) => `<path d="${d}" fill="${SAND}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>`;
  const BACK_B = "M46,184 C30,172 32,136 54,136 C68,136 72,152 80,164 L120,164 C128,152 132,136 146,136 C168,136 170,172 154,184 Z";
  const capL = "M38,152 C40,142 46,136 54,136 C62,136 68,142 71,151 C66,148 62,153 55,148 C50,153 44,148 38,152 Z";
  const b = { ...base, head: scl(PEAR, K), ears: [scl(EAR, K), scl(mir(EAR), K)],
    extra: ["M86,122 C87,142 86,153 72,161 L72,176 L128,176 L128,161 C114,153 113,142 114,122 Z"],
    earIn: `<g ${T}><path d="${EARIN_P} ${mir(EARIN_P)}" fill="${LID}"/></g>`,
    headPatch: `<g ${T}><path d="${MUZZLE}" fill="${CREAM}"/></g>`,
    face: (o) => `<g ${T}>${faceA(o)}</g>`,
    tail: hump(BACK_B) + `<path d="${capL} ${mir(capL)}" fill="${WOOL}"/>`,
    hatT: `translate(100 52) scale(${K + 0.06}) translate(-100 -52)` };

  // C. "Long face": the head keeps the house height but goes narrow, a long nose down to a soft muzzle; that leaves
  // room either side of it for two hump tops
  const LONG = "M100,52 C126,52 142,64 144,86 C145,100 153,112 153,137 C153,159 130,170 100,170 C70,170 47,159 47,137 C47,112 55,100 56,86 C58,64 74,52 100,52 Z";
  const EAR_C = "M64,80 C50,80 39,70 41,60 C43,52 56,53 63,60 C68,65 70,71 69,76 Z";
  const EARIN_C = "M60,74 C53,73 47,68 48,63 C50,60 56,62 60,65 C62,68 62,71 61,74 Z";
  const MUZZLE_C = "M58,146 C58,124 78,114 100,114 C122,114 142,124 142,146 C142,170 122,180 100,180 C78,180 58,170 58,146 Z";
  const BACK_C = "M44,184 C24,170 24,128 45,128 C58,128 64,150 72,164 L128,164 C136,150 142,128 155,128 C176,128 176,170 156,184 Z";
  const capC = "M29,146 C31,135 37,128 45,128 C52,128 57,134 60,144 C56,141 52,146 46,141 C41,146 35,142 29,146 Z";
  const c = { ...base, head: LONG, ears: [EAR_C, mir(EAR_C)], earIn: `<path d="${EARIN_C} ${mir(EARIN_C)}" fill="${LID}"/>`,
    headPatch: `<path d="${MUZZLE_C}" fill="${CREAM}"/>`, brow: [23, 76], ovalBrows: true,
    face: (o) => eye(77, 91, -1, o.worried) + eye(123, 91, 1, o.worried) + cheeks(126, 43) + lips(141, o) + tuft(0.92),
    tail: hump(BACK_C) + `<path d="${capC} ${mir(capC)}" fill="${WOOL}"/>` };

  window.CAMELS = { a, b, c };
})();
