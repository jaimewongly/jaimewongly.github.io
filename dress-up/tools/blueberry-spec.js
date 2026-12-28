  // Blueberry, the horse (Jaime, 2026-12-27; id "blueberry"): Trail Ride's pony standing up as a cast member, look
  // "B+ final" from his style sheets. The house body, untouched; his own head that rounds out a little at the muzzle;
  // tall leaf ears; a swept-back indigo crest over his crown that falls behind his head on his right side; a small
  // forelock flick; Lion's house brows in his pale muzzle blue; a swishing tail at the hip. No neck piece or prop of his
  // own: the closet dresses him. Ball caps sit 18 higher on him (closet HEAD.at), so the brim clears his brows.
  A.blueberry = (() => {
    const COAT = "#93b6ea", MANE = "#5b4fa0", MANE2 = "#7d72c4", MUZ = "#d6e5f8", HOOF = "#5d4a3a", EARIN = "#f4b9c9";
    const HEAD_B = "M100,52 C142,52 164,72 166,102 C167,114 172,124 172,138 C172,160 142,172 100,172 C58,172 28,160 28,138 C28,124 33,114 34,102 C36,72 58,52 100,52 Z";
    const mirX = (d) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${+(200 - x).toFixed(1)},${y}`);
    const EAR = "M68,62 C60,48 61,30 70,14 C82,24 90,40 90,56 Z", EAR_IN = "M72,53 C67,43 68,33 71,24 C78,31 83,41 83,50 Z";
    const hair = (d, lines = [], w = 5) => `<path d="${d}" fill="${MANE}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round"/>` +
      lines.map((q) => `<path d="${q}" fill="none" stroke="${MANE2}" stroke-width="3" stroke-linecap="round"/>`).join("");
    const BACK = hair("M134,56 C166,60 188,84 190,110 C192,128 198,142 204,152 C192,160 178,156 172,148 C174,160 170,172 158,176 L148,100 Z",
      ["M154,68 Q180,92 182,126", "M182,132 Q190,146 198,152", "M166,120 Q170,150 164,168"]);
    const FRONT = hair("M66,58 C74,30 114,24 138,36 C156,46 166,62 166,82 C158,72 148,66 138,64 C142,67 142,70 139,73 C130,66 118,61 106,59 C96,58 86,60 76,64 C70,62 66,60 66,58 Z",
      ["M82,44 Q118,32 152,52", "M108,50 Q126,55 134,66"]) +
      hair("M96,52 C84,50 74,56 72,67 C78,63 86,63 92,67 C92,61 94,56 96,52 Z", [], 4.4);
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
      faceExtra: FRONT,
    };
  })();
