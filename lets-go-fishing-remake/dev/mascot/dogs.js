// Let's Go Fishing dogs on Mabel's body (the approved mascot template). Load after proposed.js; adds MASCOTS.A.sheba / jessie / oscar.
(function () {
  "use strict";
  const O = "#7a4e32", SW = 5, A = MASCOTS.A;
  let uid = 900; const id = (p) => p + (++uid);
  const mir = (d) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${+(200 - x).toFixed(1)},${y}`);
  const both = (d) => [d, mir(d)];
  const eyes = (o = {}) => { const y = o.ey || 113, dx = o.edx || 22;
    // house eyes: tall ovals (rx 5.33, ry 10.4) a touch higher than the old dot, with a small highlight up and to the right
    return `<ellipse cx="${100 - dx}" cy="${y - 1}" rx="5.33" ry="10.4" fill="${O}"/><ellipse cx="${100 + dx}" cy="${y - 1}" rx="5.33" ry="10.4" fill="${O}"/>` +
      `<circle cx="${100 - dx + 1.82}" cy="${y - 5.68}" r="1.71" fill="#fff"/><circle cx="${100 + dx + 1.82}" cy="${y - 5.68}" r="1.71" fill="#fff"/>`; };
  const cheeks = (y = 132, dx = 40) => `<ellipse cx="${100 - dx}" cy="${y}" rx="11" ry="6.5" fill="#ffb0c0"/><ellipse cx="${100 + dx}" cy="${y}" rx="11" ry="6.5" fill="#ffb0c0"/>`;
  const wMouth = (y = 134, open) => open ? `<path d="M91,${y + 1} Q100,${y + 13} 109,${y + 1} Z" fill="#e8687f" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`
    : `<path d="M91,${y} Q95.5,${y + 5} 100,${y} Q104.5,${y + 5} 109,${y}" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  const nose = (y, w = 8, h = 5.5) => `<ellipse cx="100" cy="${y}" rx="${w}" ry="${h}" fill="${O}"/><ellipse cx="97.5" cy="${y - 2}" rx="2.2" ry="1.3" fill="#fff" opacity=".7"/>`;
  // a soft tufty outline around an ellipse (k bumps)
  function fluff(cx, cy, rx, ry, k, b = 1.14, rot = 0) {
    let d = ""; const f = (v) => v.toFixed(1);
    for (let i = 0; i <= k; i++) { const sp = (Math.PI * 2) / k, t = i * sp + rot, X = (a, r) => f(cx + rx * r * Math.cos(a)), Y = (a, r) => f(cy + ry * r * Math.sin(a));
      if (!i) { d = `M${X(t, 1)},${Y(t, 1)}`; continue; } const t0 = t - sp;
      d += ` C${X(t0 + sp * 0.12, b)},${Y(t0 + sp * 0.12, b)} ${X(t0 + sp * 0.88, b)},${Y(t0 + sp * 0.88, b)} ${X(t, 1)},${Y(t, 1)}`; }
    return d + "Z";
  }
  const tailOf = (d, fill, marks = "") => { const c = id("dt");
    return `<defs><clipPath id="${c}"><path d="${d}"/></clipPath></defs><path d="${d}" fill="${fill}" stroke="${O}" stroke-width="${SW * 2}" stroke-linejoin="round"/><path d="${d}" fill="${fill}"/><g clip-path="url(#${c})">${marks}</g>`; };
  const PLUME = "M132,216 C158,226 192,212 194,184 C196,164 186,148 172,144 C162,146 160,158 166,166 C172,174 174,184 168,194 C160,204 146,206 134,202 Z";

  // Sheba, tricolour Sheltie: sable brown, a big white mane (tucked under the head, neck rule), a soft white blaze
  // between the eyes that widens into a white muzzle and chin, tan cheeks and brow spots, white chest, front paws and tail tip
  const shebaOf = (BR) => {
    const TAN = "#e6ad78", WH = "#fffaf0";
    const [eL, eR] = both("M42,92 C38,68 42,44 54,30 C58,26 64,26 68,30 C74,38 80,50 88,62 Z");
    const mane = fluff(100, 170, 62, 27, 14, 1.17, 0.22);
    return {
      fur: BR, ears: [eL, eR],
      earIn: `<path d="M54,80 C52,64 54,50 60,42 C66,48 72,56 76,64 Z M146,80 C148,64 146,50 140,42 C134,48 128,56 124,64 Z" fill="#f2b8a6"/>` +
        `<path d="M52,34 C56,28 62,27 66,30 C70,34 72,38 74,42 C66,38 58,36 52,34 Z M148,34 C144,28 138,27 134,30 C130,34 128,38 126,42 C134,38 142,36 148,34 Z" fill="#7a4e32" opacity=".55"/>`,
      tail: tailOf(PLUME, BR, `<ellipse cx="180" cy="158" rx="18" ry="16" fill="${WH}"/>`),
      belly: WH, bellyRx: 26, bellyRy: 30, paws: WH, feet: WH,
      neck: `<path d="${mane}" fill="${WH}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>`,
      headPatch: `<ellipse cx="52" cy="130" rx="26" ry="22" fill="${TAN}"/><ellipse cx="148" cy="130" rx="26" ry="22" fill="${TAN}"/>` +
        `<path d="M97,74 C98,86 96,96 93,104 C84,116 72,124 72,140 C72,158 86,170 100,170 C114,170 128,158 128,140 C128,124 116,116 107,104 C104,96 102,86 103,74 Z" fill="${WH}"/>` +
        `<ellipse cx="78" cy="94" rx="6" ry="4" fill="${TAN}"/><ellipse cx="122" cy="94" rx="6" ry="4" fill="${TAN}"/>`,
      face: (o) => eyes(o) + cheeks(134, 42) + nose(126, 7.5, 5) + wMouth(135, o.open),
    };
  };
  A.sheba = shebaOf("#94603f");
  A.shebaDark = shebaOf("#7d4c31");

  // Jessie, tricolour Papillon: big upright butterfly ears with a soft fringe, a dark cap, tan cheeks around the eyes,
  // a white blaze and muzzle, an all-white body and a white plume tail
  A.jessie = (() => {
    const DK = "#5e4c45", TAN = "#e3a46c", WH = "#fffaf0";
    const [eL, eR] = both("M74,62 C62,44 42,26 20,14 C12,14 9,21 13,27 C5,33 5,43 11,47 C5,55 7,65 15,67 C11,76 18,84 26,83 C30,92 42,96 56,94 Z");
    return {
      fur: DK, headFill: WH, ears: [eL, eR],
      earIn: `<path d="M64,66 C54,52 40,40 26,32 C23,46 27,62 37,74 C43,80 50,82 56,82 Z M136,66 C146,52 160,40 174,32 C177,46 173,62 163,74 C157,80 150,82 144,82 Z" fill="#f2b8a6"/>`,
      tail: tailOf(PLUME, WH),
      body: `<rect x="-60" y="-60" width="320" height="380" fill="${WH}"/>`,
      headPatch: `<rect x="0" y="40" width="200" height="140" fill="${DK}"/>` +
        `<ellipse cx="52" cy="134" rx="26" ry="22" fill="${TAN}"/><ellipse cx="148" cy="134" rx="26" ry="22" fill="${TAN}"/>` +
        `<ellipse cx="78" cy="112" rx="9.5" ry="12" fill="#7d6960"/><ellipse cx="122" cy="112" rx="9.5" ry="12" fill="#7d6960"/>` +
        `<ellipse cx="80" cy="92" rx="7" ry="4.5" fill="${TAN}"/><ellipse cx="120" cy="92" rx="7" ry="4.5" fill="${TAN}"/>` +
        `<path d="M96,52 C97,70 96,88 93,100 C84,114 72,124 72,140 C72,158 86,170 100,170 C114,170 128,158 128,140 C128,124 116,114 107,100 C104,88 103,70 104,52 Z" fill="${WH}"/>`,
      face: (o) => eyes(o) + cheeks(136, 44) + nose(125, 7, 5) + wMouth(134, o.open),
    };
  })();

  // Oscar, Shih Tzu x Peke: wheat, a flat face with a short grey-brown muzzle, wide-set eyes, long mop ears,
  // a topknot with a pink bow and a curled plume tail
  A.oscar = (() => {
    const TUFTS = [
      "M70,60 L72,40 L80,54 L88,34 L96,52 L104,38 L110,54 L120,42 L126,62 Z",
      "M33,122 L16,128 L28,136 L14,146 L32,146 L26,158 L38,150 Z",
      "M167,122 L184,126 L174,136 L188,144 L170,148 L176,160 L162,150 Z",
    ];
    const WHT = "#ecd6ab", EAR = "#d6b27f", MUZ = "#b39a82", CREAM = "#f7e8cc";
    const [eL, eR] = both("M46,72 C28,78 14,100 12,128 C10,146 12,160 16,170 L22,162 L26,178 L34,166 L40,180 L46,168 L54,174 L58,160 C64,136 62,104 58,86 Z");
    return {
      fur: EAR, headFill: WHT, ears: [eL, eR],
      tail: tailOf(PLUME, WHT),
      body: `<rect x="-60" y="-60" width="320" height="380" fill="${WHT}"/><ellipse cx="100" cy="204" rx="24" ry="26" fill="${CREAM}"/>`,
      headPatch: `<ellipse cx="100" cy="132" rx="30" ry="21" fill="${MUZ}"/>`,
      face: (o) => eyes({ ...o, edx: 27, ey: 110 }) + cheeks(130, 50) + nose(122, 9, 6) + wMouth(133, o.open),
      // scruffy: shaggy tufts poking out of the head top and cheeks (one silhouette with the head)
      extra: TUFTS,
      // repaint the tufts in the head colour (the silhouette fills them with the ear colour)
      over: () => `<g fill="${WHT}" transform="translate(0,-6)">${TUFTS.map((d) => `<path d="${d}"/>`).join("")}</g>`,
    };
  })();
})();
