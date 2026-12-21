// Tiki Getaway art: EVERYTHING the game looks like lives here (plus the page colours in css/style.css :root).
// Theme: coconut and carved-wood blocks in a bamboo box, and one fierce red tiki mask that wants out through
// the gap in the side. House style: flat fills, warm-brown #7a4e32 outlines, no gradients, gloss or blur.
(function () {
  "use strict";
  const O = "#7a4e32";
  const f2 = (v) => +v.toFixed(2);

  const ART = {
    // the game's display name: the one place to change it (page title and title plate read it)
    NAME: "Tiki Getaway",
    TAG: "a sliding block puzzle",
    hero: "tiki mask",
    winTitle: "Getaway!",

    S: 60,       // one cell in board units
    WALL: 20,    // the bamboo wall around the board
    mask: 0,     // which carved mask the hero wears (the game picks one per level): 0, 1 or 2
    MASKS: 3,

    colors: {
      outline: O,
      wall: "#cfa86e",       // bamboo tan
      wallTop: "#e2c48f",
      floor: "#efe0bd",
      floorLine: "#dfcb9f",
      // coconut and carved-wood browns: husk, coconut flesh, deep shell, light carved wood, warm wood (each with its grain)
      woods: ["#c99a6b", "#f4e6cf", "#a87449", "#e2bd8a", "#d6ab78"],
      grains: ["#94653c", "#c9a57a", "#6f4626", "#b0804c", "#a0703f"],
      grain: "#94653c",
      hero: "#d9553f",       // torch red
      carve: "#9e3a2c",      // the mask's carved grooves, brows and nose
      bone: "#f4e6cf",       // horns, teeth, eyes
      mouth: "#4e2219",
      eye: "#3d2418",
      flame: "#ef8a4a",      // torch orange
      flameCore: "#f6c35a",
      leaf: "#4c7a4a",       // jungle green
      flower: "#e8775a",
      teal: "#5fa8a0",       // lagoon teal
      hint: "#ffd45e",
    },

    // the box: the bamboo wall (with the gap on the exit row) and the floor. n = cells across, exitRow = the gap's row
    box(n, exitRow) {
      const S = ART.S, W = ART.WALL, c = ART.colors, size = n * S;
      const gy = exitRow * S;
      let g = `<rect x="${-W}" y="${-W}" width="${size + 2 * W}" height="${size + 2 * W}" rx="22" fill="${c.wall}" stroke="${O}" stroke-width="3"/>`;
      // a lighter strip along the top of each wall, and little bamboo joints along it
      g += `<rect x="${-W + 5}" y="${-W + 5}" width="${size + 2 * W - 10}" height="${size + 2 * W - 10}" rx="17" fill="none" stroke="${c.wallTop}" stroke-width="3"/>`;
      for (let k = 1; k < n; k++) {
        const t = k * S;
        g += `<path d="M${t} ${-W + 3}v${W - 5}M${t} ${size + 2}v${W - 5}M${-W + 3} ${t}h${W - 5}" stroke="#b8925a" stroke-width="2.2" stroke-linecap="round"/>`;
        if (k !== exitRow && k !== exitRow + 1) g += `<path d="M${size + 2} ${t}h${W - 5}" stroke="#b8925a" stroke-width="2.2" stroke-linecap="round"/>`;
      }
      g += `<rect x="-2" y="-2" width="${size + 4}" height="${size + 4}" rx="8" fill="${c.floor}" stroke="${O}" stroke-width="2.4"/>`;
      for (let k = 1; k < n; k++) g += `<path d="M2 ${k * S}H${size - 2}" stroke="${c.floorLine}" stroke-width="2"/>`;   // floor planks
      // the gap: cut through the right wall on the exit row
      g += `<rect x="${size - 1.5}" y="${gy + 3}" width="${W + 4}" height="${S - 6}" fill="${c.floor}"/>`;
      g += `<path d="M${size + 1} ${gy + 3}H${size + W + 2}M${size + 1} ${gy + S - 3}H${size + W + 2}" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>`;
      g += `<path d="M${size + 1} ${gy + 3}V${gy - 1}M${size + 1} ${gy + S - 3}V${gy + S + 1}" stroke="${c.floor}" stroke-width="3"/>`;
      return g;
    },
    // a little painted arrow on the floor by the gap, with a tiki torch on the wall either side of it
    exitArrow(n, exitRow) {
      const S = ART.S, x = n * S + ART.WALL / 2 - 1, y = exitRow * S + S / 2;
      let g = `<path class="exit-arrow" d="M${x - 5} ${y - 8}L${x + 3} ${y}L${x - 5} ${y + 8}" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;
      const tx = n * S + ART.WALL / 2;
      if (exitRow > 0) g += `<g class="torch" transform="translate(${tx} ${exitRow * S - 22})">${torch(0.9)}</g>`;
      if (exitRow < n - 1) g += `<g class="torch" transform="translate(${tx} ${(exitRow + 1) * S + 30})">${torch(0.9)}</g>`;
      return g;
    },

    // one block drawn at (0, 0): w x h board units. kind "hero" or "wood"; seed picks its wood and grain
    block(w, h, kind, seed = 0) {
      const c = ART.colors, p = 3.5, x = p, y = p, bw = w - 2 * p, bh = h - 2 * p;
      if (kind === "hero") return `<g class="mask" transform="scale(${f2(w / 120)} ${f2(h / 60)})">${MASKS[ART.mask % MASKS.length]()}${eyeFire(ART.mask)}</g>`;
      const wood = c.woods[seed % c.woods.length];
      let g = `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="10" fill="${wood}" stroke="${O}" stroke-width="2.8"/>`;
      g += grain(x, y, bw, bh, w >= h, seed, c.grains[seed % c.grains.length]);
      return g;
    },

    // the "slide this one" glow for a hint, and the way to slide it
    hintRing(w, h) {
      return `<rect class="hint-ring" x="-2" y="-2" width="${w + 4}" height="${h + 4}" rx="14" fill="none" stroke="${ART.colors.hint}" stroke-width="5"/>`;
    },
    hintArrow(w, h, dir) {   // dir: "left" | "right" | "up" | "down"
      const cx = w / 2, cy = h / 2, k = 9;
      const pts = { right: [[cx - k, cy - k], [cx + k, cy], [cx - k, cy + k]], left: [[cx + k, cy - k], [cx - k, cy], [cx + k, cy + k]],
        down: [[cx - k, cy - k], [cx, cy + k], [cx + k, cy - k]], up: [[cx - k, cy + k], [cx, cy - k], [cx + k, cy + k]] }[dir];
      const d = `M${pts[0]}L${pts[1]}L${pts[2]}`;
      return `<g class="hint-arrow"><path d="${d}" fill="none" stroke="${O}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path d="${d}" fill="none" stroke="${ART.colors.hint}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    },

    // the title plate's ornament: a tall carved tiki mask with horns that rocks to and fro
    ornament() {
      return `<svg viewBox="0 0 40 40"><g class="orn-swing">${tallMask()}</g></svg>`;
    },
    // the win card picture: the mask leaps out of the box with fire in its eyes, the torches flare,
    // and leaves and flowers burst out
    winArt() {
      const c = ART.colors;
      return `<svg viewBox="0 0 170 80" aria-hidden="true">
        <rect x="24" y="24" width="56" height="48" rx="8" fill="${c.wall}" stroke="${O}" stroke-width="2.4"/>
        <rect x="31" y="31" width="42" height="34" rx="5" fill="${c.floor}" stroke="${O}" stroke-width="2"/>
        <rect x="76" y="39" width="7" height="18" fill="${c.floor}"/>
        <path d="M73 39h8M73 57h8" stroke="${O}" stroke-width="2" stroke-linecap="round"/>
        <path d="M64 42h-12M66 48h-16M64 54h-12" stroke="${c.grain}" stroke-width="2.2" stroke-linecap="round"/>
        <g class="win-flare"><g transform="translate(10 76) scale(.85)">${torch(1, true)}</g></g>
        <g class="win-flare b"><g transform="translate(161 76) scale(.85)">${torch(1, true)}</g></g>
        <g class="win-burst">${leaf(124, 10, -25, 0.55)}${leaf(92, 12, 200, 0.5)}${leaf(100, 74, 12, 0.55)}${flower(142, 64, 0.6)}${flower(140, 12, 0.5, c.flame)}${flower(122, 70, 0.45)}
          <circle cx="132" cy="58" r="1.8" fill="${c.flameCore}"/><circle cx="106" cy="6" r="1.6" fill="${c.flameCore}"/><circle cx="150" cy="30" r="1.6" fill="${c.flameCore}"/></g>
        <g class="win-hop"><g transform="translate(84 24) rotate(-8) scale(.5)">${MASKS[ART.mask % MASKS.length]()}${eyeFire(ART.mask, true)}</g></g>
      </svg>`;
    },
  };

  // ---------- the tiki masks: each drawn in a 120 x 60 block, facing the viewer ----------
  const ol = (w = 2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round"`;
  const zig = (x0, x1, y, dy, step) => { let d = `M${x0} ${y}`; for (let x = x0; x < x1; x += step) d += `L${f2(x + step / 2)} ${f2(y + dy)}L${f2(x + step)} ${y}`; return d; };
  function teeth(x0, x1, y0, y1, step) {   // jagged teeth top and bottom in a mouth
    const c = ART.colors;
    return `<path d="${zig(x0, x1, y0, (y1 - y0) * 0.55, step)}Z" fill="${c.bone}" ${ol(1.2)}/>` +
      `<path d="${zig(x0 + step / 2, x1 - step / 2, y1, -(y1 - y0) * 0.42, step)}Z" fill="${c.bone}" ${ol(1.2)}/>`;
  }
  const MASKS = [
    // 0: horned grimace
    () => {
      const c = ART.colors;
      let g = `<path d="M14 18C9 13 4 8 6 1C11 5 18 9 26 14Z" fill="${c.bone}" ${ol()}/><path d="M106 18C111 13 116 8 114 1C109 5 102 9 94 14Z" fill="${c.bone}" ${ol()}/>`;
      g += `<rect x="3.5" y="11" width="113" height="45.5" rx="9" fill="${c.hero}" ${ol(2.8)}/>`;
      g += `<path d="M17 21V50M103 21V50M11 26V45M109 26V45M53 15.5h14" stroke="${c.carve}" stroke-width="2.2" stroke-linecap="round"/>`;
      g += `<path d="M25 17L54 24L53 29L26 23Z" fill="${c.carve}" ${ol(1.6)}/><path d="M95 17L66 24L67 29L94 23Z" fill="${c.carve}" ${ol(1.6)}/>`;
      g += `<g class="pupils"><path d="M29 25L52 30Q50 38 41 38Q31 37 29 25Z" fill="${c.bone}" ${ol(1.8)}/><circle cx="44" cy="32.5" r="3.2" fill="${c.eye}"/>`;
      g += `<path d="M91 25L68 30Q70 38 79 38Q89 37 91 25Z" fill="${c.bone}" ${ol(1.8)}/><circle cx="76" cy="32.5" r="3.2" fill="${c.eye}"/></g>`;
      g += `<path d="M60 24L69 41H51Z" fill="${c.carve}" ${ol(1.8)}/>`;
      g += `<rect x="29" y="42.5" width="62" height="11" rx="3" fill="${c.mouth}" ${ol(2)}/>` + teeth(30, 90, 43.5, 52.5, 7.5);
      return g;
    },
    // 1: spiked crown, round staring eyes, fangs
    () => {
      const c = ART.colors;
      let g = `<path d="M3.5 52V19L13 4L23 15L35 2L47 15L60 0.5L73 15L85 2L97 15L107 4L116.5 19V52Q116.5 56.5 112 56.5H8Q3.5 56.5 3.5 52Z" fill="${c.hero}" ${ol(2.8)}/>`;
      g += `<path d="${zig(10, 110, 19, 4, 8)}" fill="none" stroke="${c.carve}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
      g += `<g class="pupils">`;
      for (const cx of [40, 80]) g += `<circle cx="${cx}" cy="32" r="8.5" fill="${c.bone}" ${ol(1.8)}/><circle cx="${cx}" cy="32" r="5" fill="none" stroke="${c.carve}" stroke-width="1.8"/><circle cx="${cx}" cy="32" r="2.4" fill="${c.eye}"/>`;
      g += `</g><path d="M28 25L50 29M92 25L70 29" stroke="${c.carve}" stroke-width="4" stroke-linecap="round"/>`;
      g += `<path d="M60 28L67.5 42H52.5Z" fill="${c.carve}" ${ol(1.8)}/>`;
      g += `<path d="M30 44H90Q90 55 60 55Q30 55 30 44Z" fill="${c.mouth}" ${ol(2)}/>`;
      g += `<path d="${zig(40, 80, 44.6, 4.5, 5)}Z" fill="${c.bone}" ${ol(1)}/>`;
      g += `<path d="M33 44.6L36.5 53L40 44.6ZM80 44.6L83.5 53L87 44.6Z" fill="${c.bone}" ${ol(1.3)}/>`;
      for (const x of [10, 104]) for (let y = 27; y < 52; y += 8) g += `<path d="M${x} ${y}l3 4l3 -4" fill="none" stroke="${c.carve}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
      return g;
    },
    // 2: horn corners, heavy brow ridge, slit eyes, tongue out
    () => {
      const c = ART.colors;
      let g = `<path d="M3.5 52V3L18 12H102L116.5 3V52Q116.5 56.5 112 56.5H8Q3.5 56.5 3.5 52Z" fill="${c.hero}" ${ol(2.8)}/>`;
      g += `<path d="M22 17Q60 31 98 17L98 23Q60 37 22 23Z" fill="${c.carve}" ${ol(1.8)}/>`;
      g += `<g class="pupils"><path d="M27 27L50 32L31 35Z" fill="${c.bone}" ${ol(1.7)}/><path d="M93 27L70 32L89 35Z" fill="${c.bone}" ${ol(1.7)}/><circle cx="38" cy="31.5" r="2.2" fill="${c.eye}"/><circle cx="82" cy="31.5" r="2.2" fill="${c.eye}"/></g>`;
      g += `<path d="M60 26L70 41Q60 44 50 41Z" fill="${c.carve}" ${ol(1.8)}/><path d="M55 40.5q-3 -1 -4 -3M65 40.5q3 -1 4 -3" fill="none" stroke="${O}" stroke-width="1.3" stroke-linecap="round"/>`;
      g += `<rect x="25" y="43" width="70" height="11" rx="4" fill="${c.mouth}" ${ol(2)}/>` + teeth(26, 94, 44, 53, 8.5);
      g += `<path d="M54 49H66V54Q60 58 54 54Z" fill="${c.flame}" ${ol(1.5)}/>`;
      g += `<path d="M9 22H19M8 30H18M9 38H19M101 22H111M102 30H112M101 38H111" stroke="${c.carve}" stroke-width="2.2" stroke-linecap="round"/>`;
      return g;
    },
  ];
  // a tall, long-faced tiki mask for small spaces (the title plate), drawn in a 40 x 40 box
  function tallMask() {
    const c = ART.colors, o = (w) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round"`;
    let g = `<path d="M12 9C9 7 7 4 7.5 0.5C10 2.5 13 4 16 5.5Z" fill="${c.bone}" ${o(1.3)}/><path d="M28 9C31 7 33 4 32.5 0.5C30 2.5 27 4 24 5.5Z" fill="${c.bone}" ${o(1.3)}/>`;
    g += `<rect x="10" y="4" width="20" height="35" rx="4" fill="${c.hero}" ${o(1.6)}/>`;
    g += `<path d="M12 10.5L20 13.5L28 10.5V13.5L20 16.5L12 13.5Z" fill="${c.carve}" ${o(1)}/>`;
    g += `<path d="M12.6 15.6L18.8 17.6Q17.6 20.6 15.2 20.2Q12.8 19.4 12.6 15.6Z" fill="${c.bone}" ${o(1)}/><path d="M27.4 15.6L21.2 17.6Q22.4 20.6 24.8 20.2Q27.2 19.4 27.4 15.6Z" fill="${c.bone}" ${o(1)}/>`;
    g += `<circle cx="16.3" cy="18.2" r="1.1" fill="${c.eye}"/><circle cx="23.7" cy="18.2" r="1.1" fill="${c.eye}"/>`;
    g += `<path d="M20 16.5L23.6 27H16.4Z" fill="${c.carve}" ${o(1.1)}/>`;
    g += `<rect x="12.5" y="28.5" width="15" height="7" rx="1.5" fill="${c.mouth}" ${o(1.2)}/>`;
    g += `<path d="M13 29.1L14.7 32L16.4 29.1L18.1 32L19.8 29.1L21.5 32L23.2 29.1L24.9 32L26.6 29.1Z" fill="${c.bone}"/><path d="M14.7 35L16.4 32.6L18.1 35L19.8 32.6L21.5 35L23.2 32.6L24.9 35Z" fill="${c.bone}"/>`;
    g += `<path d="M12.4 20.5v6M27.6 20.5v6M16 37.4h8" stroke="${c.carve}" stroke-width="1.2" stroke-linecap="round"/>`;
    return g;
  }
  const EYES = [[[41, 33], [79, 33]], [[40, 32], [80, 32]], [[39, 31.5], [81, 31.5]]];
  // fire in the mask's eyes: hidden until the getaway (the page shows it), or always when lit
  function eyeFire(m, lit) {
    const c = ART.colors;
    let g = "";
    for (const [x, y] of EYES[m % EYES.length]) {
      g += `<path d="M${x} ${y - 10}C${x - 7} ${y - 3} ${x - 6} ${y + 5} ${x} ${y + 6}C${x + 6} ${y + 5} ${x + 7} ${y - 3} ${x} ${y - 10}Z" fill="${c.flame}" ${ol(1.4)}/>` +
        `<path d="M${x} ${y - 3}C${x - 3} ${y} ${x - 3} ${y + 4} ${x} ${y + 4.5}C${x + 3} ${y + 4} ${x + 3} ${y} ${x} ${y - 3}Z" fill="${c.flameCore}"/>`;
    }
    return `<g class="eye-fire${lit ? " lit" : ""}">${g}</g>`;
  }

  // a tiki torch standing at (0, 0) (the bottom of its pole). big: a flared flame
  function torch(s = 1, big) {
    const c = ART.colors;
    const flame = big
      ? `<path d="M0 -40C-14 -24 -12 -10 0 -7C12 -10 14 -24 0 -40Z" fill="${c.flame}" ${ol(1.6)}/><path d="M0 -28C-7 -19 -6 -11 0 -9C6 -11 7 -19 0 -28Z" fill="${c.flameCore}"/>`
      : `<path d="M0 -22C-8 -14 -7 -8 0 -6C7 -8 8 -14 0 -22Z" fill="${c.flame}" ${ol(1.4)}/><path d="M0 -15C-4 -11 -3.5 -8 0 -7C3.5 -8 4 -11 0 -15Z" fill="${c.flameCore}"/>`;
    return `<g transform="scale(${s})"><rect x="-2.5" y="-26" width="5" height="26" rx="2" fill="#b98d5a" ${ol(1.6)}/>` +
      `<path d="M-7 -32h14l-3 7h-8z" fill="#8f6238" ${ol(1.6)}/><g class="flame" transform="translate(0 -26)">${flame}</g></g>`;
  }
  function leaf(x, y, r, s = 1) {
    const col = ART.colors.leaf;
    return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0Q14 -10 30 -4" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round"/>` +
      [6, 12, 18, 24].map((t, i) => `<path d="M${t} ${f2(-5 + i * 0.4)}l-3 -10l7 7z" fill="${col}"/><path d="M${t} ${f2(-4 + i * 0.4)}l1 9l5 -6z" fill="${col}"/>`).join("") + `</g>`;
  }
  function flower(x, y, s = 1, col = ART.colors.flower) {
    return `<g transform="translate(${x} ${y}) scale(${s})">` + [0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-6" rx="5" ry="6.5" fill="${col}" transform="rotate(${a})"/>`).join("") +
      `<circle r="2.6" fill="${ART.colors.flameCore}"/></g>`;
  }

  // wood grain: two or three gentle wavy lines running along the block, and sometimes a little knot
  function grain(x, y, w, h, along, seed, col) {
    const R = (k) => { const s = Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };
    let g = "";
    const lines = (along ? h : w) > 50 ? 3 : 2;
    for (let i = 0; i < lines; i++) {
      const t = (i + 1) / (lines + 1) + (R(i) - 0.5) * 0.12;
      const amp = 2 + R(i + 5) * 2.5, start = 0.12 + R(i + 9) * 0.1, end = 0.9 - R(i + 13) * 0.12;
      if (along) {
        const yy = y + h * t, x0 = x + w * start, x1 = x + w * end, L = x1 - x0;
        g += `<path d="M${f2(x0)} ${f2(yy)}c${f2(L * 0.25)} ${f2(-amp)} ${f2(L * 0.5)} ${f2(amp)} ${f2(L)} 0" fill="none" stroke="${col}" stroke-width="1.7" stroke-linecap="round" opacity=".6"/>`;
      } else {
        const xx = x + w * t, y0 = y + h * start, y1 = y + h * end, L = y1 - y0;
        g += `<path d="M${f2(xx)} ${f2(y0)}c${f2(-amp)} ${f2(L * 0.25)} ${f2(amp)} ${f2(L * 0.5)} 0 ${f2(L)}" fill="none" stroke="${col}" stroke-width="1.7" stroke-linecap="round" opacity=".6"/>`;
      }
    }
    if (R(21) < 0.45) {   // a knot in the wood
      const kx = x + w * (0.3 + R(22) * 0.4), ky = y + h * (0.3 + R(23) * 0.4);
      g += `<ellipse cx="${f2(kx)}" cy="${f2(ky)}" rx="${along ? 4.5 : 3}" ry="${along ? 3 : 4.5}" fill="none" stroke="${col}" stroke-width="1.6" opacity=".6"/>`;
    }
    return g;
  }

  window.ART = ART;
})();
