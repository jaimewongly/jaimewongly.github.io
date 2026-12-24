  // Lenteja, grey Persian cat (Jaime's friend's cat; look C "Fluffy all round", picked 2026-12-24): the head's own outline
  // is tufted from the ears down, small ears, pale paws and a plume tail. House eyes with a lash each, as Mochi and Daisy
  // have (Jaime, 2026-12-25: no chest ruff, no copper eyes). The body is the house body, untouched.
  A.lenteja = (() => {
    const FUR = "#a6aab3", LIGHT = "#d6d9df";
    const HEAD_L = "M33.1,85.9 L33.9,84.1 L34.8,82.3 L35.8,80.6 L36.9,78.9 L38,77.2 L39.2,75.6 L40.5,74 L41.8,72.5 L43.2,71 L44.6,69.6 L46.2,68.3 L47.7,67 L49.3,65.8 L50.9,64.6 L52.6,63.5 L54.3,62.4 L56.1,61.5 L57.9,60.5 L59.7,59.6 L61.6,58.8 L63.4,58.1 L65.3,57.4 L67.2,56.7 L69.1,56.1 L71.1,55.5 L73,55 L75,54.6 L77,54.1 L78.9,53.8 L80.9,53.4 L82.9,53.1 L84.9,52.9 L86.9,52.6 L88.9,52.5 L90.9,52.3 L92.9,52.2 L95,52.1 L97,52 L99,52 L101,52 L103,52 L105,52.1 L107.1,52.2 L109.1,52.3 L111.1,52.5 L113.1,52.6 L115.1,52.9 L117.1,53.1 L119.1,53.4 L121.1,53.8 L123,54.1 L125,54.6 L127,55 L128.9,55.5 L130.9,56.1 L132.8,56.7 L134.7,57.4 L136.6,58.1 L138.4,58.8 L140.3,59.6 L142.1,60.5 L143.9,61.5 L145.7,62.4 L147.4,63.5 L149.1,64.6 L150.7,65.8 L152.3,67 L153.8,68.3 L155.4,69.6 L156.8,71 L158.2,72.5 L159.5,74 L160.8,75.6 L162,77.2 L163.1,78.9 L164.2,80.6 L165.2,82.3 L166.1,84.1 L166.9,85.9 L165,86.6 Q181.4,93.4 169.3,102 Q183.4,113.8 169.5,120 Q180.2,133.4 165.1,135.3 Q170.6,151.2 154.4,149.6 Q156.1,164.8 141,158.3 Q138.9,173.3 125.8,163.3 Q118.4,178.4 108,165.8 Q97.6,179.8 92,165.8 Q76.3,177.5 74.2,163.3 Q56.7,171.7 59,158.3 Q40.1,162.1 45.6,149.6 Q26.4,147 34.9,135.3 Q18.5,129 30.5,120 Q16.6,108.6 30.7,102 Q19.8,88.9 35,86.6 Z";
    const TAIL = "M129.8,209.3 Q133.5,211 150.9,202.9 Q152.5,198.7 169,187.5 Q174.8,163.7 173.9,166.2 Q173.9,140.5 171.8,142.3 Q175.4,121.3 175.7,126.1 Q188.5,126.6 190.9,143.7 Q204.8,147.1 201.8,162.7 Q214.9,173.7 206.1,186.3 Q214,202.4 201.7,207.7 Q199.7,227.7 187,226.4 Q176.2,242.5 166.8,234.8 Q148.4,243.4 143.2,232 Q124.7,231.3 126.2,218.7 Z";
    return {
      fur: FUR, head: HEAD_L, ears: ["M42,88 C37,72 40,58 48,49 C60,52 73,60 83,69 Z", "M158,88 C163,72 160,58 152,49 C140,52 127,60 117,69 Z"], belly: "#e6e8ec", paws: LIGHT, fullChin: true, brow: [22, 87], ovalBrows: true,
      earIn: `<path d="M51,74 C49,67 50,62 53,58 C58,60 63,63 67,67 Z" fill="#ffc2d0"/><path d="M149,74 C151,67 150,62 147,58 C142,60 137,63 133,67 Z" fill="#ffc2d0"/>`,
      tail: `<g transform="translate(-12 0)"><path d="${TAIL}" fill="${FUR}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>` +
        `<path d="M152,216 C168,214 180,200 182,180 M166,206 C174,198 178,188 179,172" fill="none" stroke="${LIGHT}" stroke-width="4.5" stroke-linecap="round"/></g>`,
      headPatch: `<path d="M93,53 Q95,64 100,58 Q105,64 107,53 Z" fill="${LIGHT}"/>`,
      face: (o) => `<ellipse cx="89" cy="137" rx="13" ry="9.5" fill="${LIGHT}"/><ellipse cx="111" cy="137" rx="13" ry="9.5" fill="${LIGHT}"/>` +
        eyes({ ...o, ey: 114, brow: LIGHT, lash: true }) + cheeks(135, 42) +
        `<path d="M44,128 L21,123 M43,135 L18,136 M156,128 L179,123 M157,135 L182,136" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>` +
        `<path d="M95.5,123 L104.5,123 L100,127.5 Z" fill="#ff8fb0" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>` + wMouth(132, o.open),
      // cover prop (swap for her game's own): a little bowl of lentils in her right paw
      item: `<g transform="translate(171,197)"><path d="M-14,-5 C-10,-15 10,-15 14,-5 Z" fill="#c98a4a" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>` +
        `<circle cx="-5" cy="-8" r="2" fill="#e6b877"/><circle cx="2" cy="-10" r="2" fill="#e6b877"/><circle cx="7" cy="-7" r="2" fill="#e6b877"/>` +
        `<path d="M-18,-5 H18 C18,9 10,17 0,17 C-10,17 -18,9 -18,-5 Z" fill="#fff4dc" stroke="${O}" stroke-width="3.2" stroke-linejoin="round"/>` +
        `<path d="M-12,3 C-6,8 6,8 12,3" fill="none" stroke="#7fc4c0" stroke-width="3" stroke-linecap="round"/></g>`,
    };
  })();
