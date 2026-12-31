  // Blueberry, the horse (Jaime, 2026-12-27; id "blueberry"): Trail Ride's pony standing up as a cast member, look
  // "B+ final" from his style sheets. The house body, untouched; his own head that rounds out a little at the muzzle;
  // tall leaf ears; an ink mohawk over his crown ("Ink mohawk, full mane", below) and a long mane that falls behind
  // his head on his right side; Lion's house brows in his pale muzzle blue; a swishing tail at the hip. No neck piece or prop of his
  // own: the closet dresses him. Ball caps sit 18 higher on him (closet HEAD.at), so the brim clears his brows.
  A.blueberry = (() => {
    const COAT = "#93b6ea", MANE = "#2f2b4e", MANE2 = "#514c7c", MUZ = "#d6e5f8", HOOF = "#5d4a3a", EARIN = "#f4b9c9";
    const HEAD_B = "M100,52 C142,52 164,72 166,102 C167,114 172,124 172,138 C172,160 142,172 100,172 C58,172 28,160 28,138 C28,124 33,114 34,102 C36,72 58,52 100,52 Z";
    const mirX = (d) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${+(200 - x).toFixed(1)},${y}`);
    const EAR = "M68,62 C60,48 61,30 70,14 C82,24 90,40 90,56 Z", EAR_IN = "M72,53 C67,43 68,33 71,24 C78,31 83,41 83,50 Z";
    const hair = (d, lines = [], w = 5) => `<path d="${d}" fill="${MANE}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round"/>` +
      lines.map((q) => `<path d="${q}" fill="none" stroke="${MANE2}" stroke-width="3" stroke-linecap="round"/>`).join("");
    // His mane, "Ink mohawk, full mane" (Jaime, 2026-12-30, #26 of her hair sheets; was "Shaggy Crown, clean", then the
    // swept crest and forelock flick): a short soft-pointed mohawk between his ears (FRONT) and a long full mane down
    // the back of his neck on his right (BACK), ink with lighter lock lines; his tail is the same ink. Cheeks lowered
    // to 144 (were 126), between nose and mouth like the rest of the cast. maneBack: the same, from behind.
    const jag = (pts, bow = 0.12) => {
      let d = `M${pts[0][0]},${pts[0][1]}`;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length], bw = b[2] != null ? b[2] : bow;
        const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1];
        d += ` Q${(mx + dy * bw).toFixed(1)},${(my - dx * bw).toFixed(1)} ${b[0]},${b[1]}`;
      }
      return d + " Z";
    };
    const hl = (qs) => qs.map((q) => `<path d="${q}" fill="none" stroke="${MANE2}" stroke-width="3" stroke-linecap="round"/>`).join("");
    // one silhouette from several shapes: brown strokes (w) under all, then all fills; visible edge = w/2, like his body
    const merged = (ds, w = 10) => `<g fill="${O}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round">${ds.map((d) => `<path d="${d}"/>`).join("")}</g>` +
      `<g fill="${MANE}">${ds.map((d) => `<path d="${d}"/>`).join("")}</g>`;
    const T6 = ' transform="translate(0,-6)"';
    const HAWK = [[88, 66], [86, 50], [92, 44], [90, 32], [98, 30], [100, 18], [106, 28], [112, 32], [110, 44], [114, 50], [112, 66]];
    const LONG = "M134,52 C164,52 186,74 190,104 C194,132 190,160 178,186 C168,168 162,140 156,112 C152,90 144,72 134,62 Z";
    const FRONT = merged([jag(HAWK, .14)]) + hl(["M100,30 Q101,44 100,58"]);
    const BACK_LONG = merged([LONG]) + hl(["M156,62 Q176,82 180,112", "M172,124 Q180,150 176,172"]);
    // from behind (Jaime, 2026-12-30): the mohawk on top of a full crest of hair that covers the back of his crown and
    // flows down his neck to his right, into the long mane: the same hair as the front, one outline (drawn 6 up, the
    // head space). side: the front paths the back view drops (racer/js/art.js, arcade/js/museum-backs.js print this)
    const maneBack = { late: true, m: "", side: ["M88,66 Q", "M100,30 Q101,4", "M134,52 C164", "M156,62 Q176", "M172,124 Q18"],
      top: `<g${T6}>` + merged([jag(HAWK, .14), "M82,56 C88,38 132,38 142,56 C162,80 172,120 178,186 C160,170 140,152 122,142 C106,122 92,96 82,56 Z", LONG], 9) +
        hl(["M100,30 Q101,44 100,58", "M96,64 Q112,100 132,130", "M116,58 Q136,90 156,130", "M156,62 Q176,82 180,112", "M172,124 Q180,150 176,172"]) + "</g>" };
    const TAIL = hair("M134,182 C156,176 178,182 188,196 C194,206 194,218 200,226 C190,232 178,228 172,220 C170,228 166,232 160,234 C160,220 152,208 134,202 Z",
      ["M150,186 Q176,190 184,212", "M156,198 Q168,210 166,226"]);
    const eye = (x) => `<ellipse cx="${x}" cy="104" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="${x}" cy="104" rx="5.33" ry="10.4" fill="${O}"/><circle cx="${x + 1.82}" cy="99.3" r="1.71" fill="#fff"/>`;
    const nostril = (x, r) => `<ellipse cx="${x}" cy="134" rx="2.4" ry="4.4" fill="${O}" transform="rotate(${r} ${x} 134)"/>`;
    return {
      fur: COAT, head: HEAD_B, ears: [EAR, mirX(EAR)], belly: MUZ, paws: HOOF, feet: HOOF, brow: [26, 86],
      earIn: `<path d="${EAR_IN}" fill="${EARIN}"/><path d="${mirX(EAR_IN)}" fill="${EARIN}"/>`,
      // the mane behind his head, and his tail, drawn first (behind the body); the head-space shift is the kit's 6 up
      tail: `<g transform="translate(0,-6)">${BACK_LONG}</g>` + TAIL,
      headPatch: `<path d="M38,142 C38,122 68,114 100,114 C132,114 162,122 162,142 C162,162 136,174 100,174 C64,174 38,162 38,142 Z" fill="${MUZ}"/>`,
      face: (o) => (o.happy ? `<path d="M66,105 Q74,95 82,105 M118,105 Q126,95 134,105" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>` : eye(74) + eye(126)) +
        (o.worried ? "" : `<ellipse cx="74" cy="78" rx="6.5" ry="3.6" fill="${MUZ}"/><ellipse cx="126" cy="78" rx="6.5" ry="3.6" fill="${MUZ}"/>`) +
        `<ellipse cx="46" cy="144" rx="11" ry="6.5" fill="${CH}"/><ellipse cx="154" cy="144" rx="11" ry="6.5" fill="${CH}"/>` +
        nostril(82, -34) + nostril(118, 34) +
        (o.worried ? `<ellipse cx="100" cy="160" rx="3.6" ry="4.2" fill="${O}"/>` : o.open ? `<path d="M90,156 Q100,169 110,156 Z" fill="#e8687f" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`
          : `<path d="M90,156 Q100,163 110,156" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round"/>`),
      faceExtra: FRONT, maneBack,
    };
  })();
