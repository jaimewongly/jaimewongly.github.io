  // Blueberry, the horse (Jaime, 2026-12-27; id "blueberry"): Trail Ride's pony standing up as a cast member, look
  // "B+ final" from his style sheets. The house body, untouched; his own head that rounds out a little at the muzzle;
  // tall leaf ears; a shaggy indigo mane over his crown ("Shaggy Crown, clean", below) that falls behind his head on
  // his right side; Lion's house brows in his pale muzzle blue; a swishing tail at the hip. No neck piece or prop of his
  // own: the closet dresses him. Ball caps sit 18 higher on him (closet HEAD.at), so the brim clears his brows.
  A.blueberry = (() => {
    const COAT = "#93b6ea", MANE = "#5b4fa0", MANE2 = "#7d72c4", MUZ = "#d6e5f8", HOOF = "#5d4a3a", EARIN = "#f4b9c9";
    const HEAD_B = "M100,52 C142,52 164,72 166,102 C167,114 172,124 172,138 C172,160 142,172 100,172 C58,172 28,160 28,138 C28,124 33,114 34,102 C36,72 58,52 100,52 Z";
    const mirX = (d) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${+(200 - x).toFixed(1)},${y}`);
    const EAR = "M68,62 C60,48 61,30 70,14 C82,24 90,40 90,56 Z", EAR_IN = "M72,53 C67,43 68,33 71,24 C78,31 83,41 83,50 Z";
    const hair = (d, lines = [], w = 5) => `<path d="${d}" fill="${MANE}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round"/>` +
      lines.map((q) => `<path d="${q}" fill="none" stroke="${MANE2}" stroke-width="3" stroke-linecap="round"/>`).join("");
    // His mane, "Shaggy Crown, clean" (Jaime, 2026-12-28; was the swept crest and forelock flick): the hair over his
    // crown is ONE silhouette with one outline at his head and body's weight (every hair shape's fat brown stroke first,
    // then every fill, so overlapping locks merge with no doubled seams), side locks at the temples, a tip beside each
    // ear, a centre tuft and a 3-point forelock; light purple lock lines inside the fill. His ears are drawn again over
    // the hair, then the front locks once more only where they lie over an ear (a mask of the ears), so the lock tips
    // wrap the ear bases with one clean edge. BEHIND: the side mane behind his head, falling on his right.
    // maneBack: the same mane seen from behind (the back view's BACKS.blueberry in racer/js/art.js and
    // arcade/js/museum-backs.js is this, printed; its drop list is every front path start except his ears').
    const jag = (pts, bow = 0.12) => {
      let d = `M${pts[0][0]},${pts[0][1]}`;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length], bw = b[2] != null ? b[2] : bow;
        const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1];
        d += ` Q${(mx + dy * bw).toFixed(1)},${(my - dx * bw).toFixed(1)} ${b[0]},${b[1]}`;
      }
      return d + " Z";
    };
    const up = (pts, k) => pts.map(([x, y, b]) => [x, y + k, b]);
    const hl = (qs) => qs.map((q) => `<path d="${q}" fill="none" stroke="${MANE2}" stroke-width="3" stroke-linecap="round"/>`).join("");
    // one silhouette from several shapes: brown strokes (w) under all, then all fills; visible edge = w/2, like his body
    const merged = (ds, w = 10) => `<g fill="${O}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round">${ds.map((d) => `<path d="${d}"/>`).join("")}</g>` +
      `<g fill="${MANE}">${ds.map((d) => `<path d="${d}"/>`).join("")}</g>`;
    const EL = EAR, ER = mirX(EAR), PL = EAR_IN, PR = mirX(EAR_IN);
    const ears = (pink, T = "") => `<g${T}><path d="${EL}" fill="${O}" stroke="${O}" stroke-width="10" stroke-linejoin="round"/><path d="${ER}" fill="${O}" stroke="${O}" stroke-width="10" stroke-linejoin="round"/>` +
      `<path d="${EL}" fill="${COAT}"/><path d="${ER}" fill="${COAT}"/>${pink ? `<path d="${PL}" fill="${EARIN}"/><path d="${PR}" fill="${EARIN}"/>` : ""}</g>`;
    // the front locks again, only over the ears (the ear and its outline band), with their own edge where they cross
    const overEars = (id, d, T = "") => `<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="-60" y="-60" width="320" height="380"><g${T}>` +
      `<path d="${EL}" fill="#fff"/><path d="${ER}" fill="#fff"/></g></mask></defs>` +
      `<path d="${d}" fill="${MANE}"/><g mask="url(#${id})"><path d="${d}" fill="none" stroke="${O}" stroke-width="5" stroke-linejoin="round"/></g>`;
    // the crown as ONE drawn silhouette (the forelock points blunted a hair so their tips don't blob)
    const S = [[36, 84], [34, 58], [54, 38], [64, 50], [76, 34, 0], [100, 16, .06], [124, 34, .06], [136, 50, 0], [146, 38], [166, 58], [170, 88],
      [156, 64, .08], [144, 74, .04], [136, 60, .04], [124, 58, .05], [112.8, 79.5, 0], [111.2, 80, .02], [105, 70], [101, 91.5], [99, 91.5, .02], [95, 70], [88.8, 80], [87.2, 79.5, .02], [76, 58, 0], [64, 60, .05], [56, 74, .04], [46, 64, .04]];
    // from behind the side mane is part of the same silhouette (its own drawing is dropped there, so no second outline)
    const Sb = [[32, 76], [36, 50], [54, 32], [64, 44], [76, 28, 0], [100, 10, .06], [124, 28, .06], [136, 44, 0], [146, 32], [168, 54], [184, 76],
      [198, 108], [182, 112], [192, 146], [172, 140], [178, 172], [156, 156], [146, 120], [140, 146], [128, 104], [116, 126], [106, 98], [92, 104], [82, 88], [70, 92], [60, 76], [52, 78]];
    const EAR_LOCK = [[52, 58], [72, 42], [78, 50, .08], [86, 44], [98, 56], [98, 68], [52, 68]];
    const mir = (pts) => pts.map(([x, y, b]) => [200 - x, y, b]).reverse();
    const dE = jag(EAR_LOCK, .06) + " " + jag(mir(EAR_LOCK), .06), dEb = jag(up(EAR_LOCK, -6), .06) + " " + jag(up(mir(EAR_LOCK), -6), .06);
    const SIDE = "M140,52 C164,52 182,68 186,90 C188,102 192,110 198,116 C190,122 184,122 178,120 C184,132 188,142 194,152 C186,156 178,154 172,150 C176,160 180,168 186,176 C174,180 162,176 154,166 L144,90 Z";
    const BACK = merged([SIDE]) + hl(["M160,62 Q178,78 182,100", "M178,128 Q184,140 190,148", "M166,152 Q172,162 178,170"]);
    const NAPE = "M88,160 C100,156 116,160 124,170 C132,180 136,192 134,204 C128,198 122,194 116,192 C118,198 116,204 112,208 C104,194 96,182 86,170 Z";
    const T6 = ' transform="translate(0,-6)"';
    const FHL = ["M100,56 Q101,70 100,84", "M89,60 Q88,68 89,76", "M111,60 Q112,68 111,76", "M100,26 Q101,34 100,42", "M48,50 Q44,58 44,66", "M152,50 Q156,58 156,66", "M68,54 Q62,60 58,68", "M132,54 Q138,60 142,68"];
    const BHL = ["M100,50 Q104,68 104,90", "M144,64 Q154,100 154,134", "M76,56 Q72,70 72,84", "M100,26 Q101,32 100,38", "M170,68 Q182,86 188,102", "M178,124 Q184,134 186,140"];
    const FRONT = merged([jag(S)]) + ears(true) + overEars("bbmanef", dE) +
      hl(["M88,46 Q91,52 92,60", "M112,46 Q109,52 108,60"]) + hl(FHL);
    // the back view's mask id starts "bkblueberry", so the Jazz Lounge's per-copy id renaming reaches it too
    const maneBack = { late: true, m: "", side: ["M140,52 C164", "M160,62 Q178", "M178,128 Q18", "M166,152 Q17"],
      top: merged([jag(Sb)], 9) + ears(false, T6) + overEars("bkblueberrym", dEb, T6) +
        hl(["M86,40 Q89,50 90,58", "M114,40 Q111,50 110,58", "M128,106 Q132,118 135,126"]) + hl(BHL) +
        merged([NAPE], 9) + hl(["M100,164 Q116,172 124,190"]) };
    const TAIL = hair("M134,182 C156,176 178,182 188,196 C194,206 194,218 200,226 C190,232 178,228 172,220 C170,228 166,232 160,234 C160,220 152,208 134,202 Z",
      ["M150,186 Q176,190 184,212", "M156,198 Q168,210 166,226"]);
    const eye = (x) => `<ellipse cx="${x}" cy="104" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="${x}" cy="104" rx="5.33" ry="10.4" fill="${O}"/><circle cx="${x + 1.82}" cy="99.3" r="1.71" fill="#fff"/>`;
    const nostril = (x, r) => `<ellipse cx="${x}" cy="134" rx="2.4" ry="4.4" fill="${O}" transform="rotate(${r} ${x} 134)"/>`;
    return {
      fur: COAT, head: HEAD_B, ears: [EAR, mirX(EAR)], belly: MUZ, paws: HOOF, feet: HOOF, brow: [26, 86],
      earIn: `<path d="${EAR_IN}" fill="${EARIN}"/><path d="${mirX(EAR_IN)}" fill="${EARIN}"/>`,
      // the mane behind his head, and his tail, drawn first (behind the body); the head-space shift is the kit's 6 up
      tail: `<g transform="translate(0,-6)">${BACK}</g>` + TAIL,
      headPatch: `<path d="M38,142 C38,122 68,114 100,114 C132,114 162,122 162,142 C162,162 136,174 100,174 C64,174 38,162 38,142 Z" fill="${MUZ}"/>`,
      face: (o) => (o.happy ? `<path d="M66,105 Q74,95 82,105 M118,105 Q126,95 134,105" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>` : eye(74) + eye(126)) +
        (o.worried ? "" : `<ellipse cx="74" cy="78" rx="6.5" ry="3.6" fill="${MUZ}"/><ellipse cx="126" cy="78" rx="6.5" ry="3.6" fill="${MUZ}"/>`) +
        `<ellipse cx="46" cy="126" rx="11" ry="6.5" fill="${CH}"/><ellipse cx="154" cy="126" rx="11" ry="6.5" fill="${CH}"/>` +
        nostril(82, -34) + nostril(118, 34) +
        (o.worried ? `<ellipse cx="100" cy="160" rx="3.6" ry="4.2" fill="${O}"/>` : o.open ? `<path d="M90,156 Q100,169 110,156 Z" fill="#e8687f" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`
          : `<path d="M90,156 Q100,163 110,156" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round"/>`),
      faceExtra: FRONT, maneBack,
    };
  })();
