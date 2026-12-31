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
    mask: 0,     // which carved mask the hero wears (the game picks one per level, in turn): 0 to 5
    MASKS: 6,

    colors: {
      outline: O,
      // the luau box (glow-up 2026-12-31): golden bamboo poles lashed with red twine at the corners, and a deep
      // palm-leaf green floor, so the carved wood and the red mask stand out (it was a dark walnut box on a dark floor)
      wall: "#d6a94e",       // bamboo gold
      wallTop: "#e9c877",    // the bamboo's sunlit inner side
      wallShade: "#b7883a",  // the bamboo's outer, shady side
      joint: "#8a6326",      // the bamboo nodes
      twine: "#c9472f",      // the corner lashings
      floor: "#3a6b3d",
      floorLine: "#335f36",
      woods: ["#b07a48", "#e6cfa8", "#8a5a36", "#c9955e", "#a86f40"],
      grains: ["#7a4e2a", "#b89a70", "#5e3a1f", "#94683a", "#774a26"],
      grain: "#7a4e2a",
      hero: "#d9553f",       // torch red
      carve: "#9e3a2c",      // the mask's carved grooves, brows and nose
      bevel: "#b4402f",      // the carved bevel line just inside the mask's edge (2026-12-27 glow-up)
      heroLite: "#e8775c",   // the bevel's sunlit top edge
      woodGrain: "#c44b37",  // grain lines and chisel marks in the red wood
      bone: "#f4e6cf",       // horns, teeth, eyes
      mouth: "#4e2219",
      eye: "#3d2418",
      flame: "#ef8a4a",      // torch orange
      flameCore: "#f6c35a",
      leaf: "#4c7a4a",       // jungle green
      flower: "#c9502f",     // hibiscus red-orange
      teal: "#5fa8a0",       // lagoon teal
      hint: "#ffd45e",
    },

    // the box: four golden bamboo poles (the right one cut for the gap on the exit row), red twine lashing each corner,
    // a hibiscus tucked in the top-left lashing, and the green floor. n = cells across, exitRow = the gap's row
    box(n, exitRow) {
      const S = ART.S, W = ART.WALL, c = ART.colors, size = n * S;
      const gy = exitRow * S, T = W - 3, o = -W + 1.5;      // pole thickness, and the outer pole's offset
      // one pole: from a to b along its length, at "at" across; vertical or not. Light inner half, shady outer half, nodes
      const pole = (a, b, at, vert, outerSign, cutA, cutB) => {
        const len = b - a;
        const R = (x, y, w, h, rx, fill, extra = "") => vert ? `<rect x="${f2(y)}" y="${f2(x)}" width="${f2(h)}" height="${f2(w)}" rx="${rx}" fill="${fill}" ${extra}/>`
          : `<rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" rx="${rx}" fill="${fill}" ${extra}/>`;
        let g = R(a, at, len, T, T / 2, c.wall, `stroke="${O}" stroke-width="2.6"`);
        // the shady outer half (flat), kept inside the outline
        const sh = outerSign < 0 ? at + 1.6 : at + T / 2;
        g += R(a + 3, sh, len - 6, T / 2 - 1.6, 3, c.wallShade);
        // nodes: a dark ring with a light lip beside it, one per cell boundary
        for (let k = 0; k <= n; k++) {
          const t = k * S + (k === 0 ? S * 0.45 : k === n ? -S * 0.45 : 0);
          if (t < a + 8 || t > b - 8) continue;
          const d1 = vert ? `M${f2(at + 1.5)} ${f2(t)}h${f2(T - 3)}` : `M${f2(t)} ${f2(at + 1.5)}v${f2(T - 3)}`;
          const d2 = vert ? `M${f2(at + 3)} ${f2(t + 2.6)}h${f2(T - 6)}` : `M${f2(t + 2.6)} ${f2(at + 3)}v${f2(T - 6)}`;
          g += `<path d="${d1}" stroke="${c.joint}" stroke-width="2.4" stroke-linecap="round"/><path d="${d2}" stroke="${c.wallTop}" stroke-width="1.5" stroke-linecap="round"/>`;
        }
        // a cut end shows the pale hollow ring of the bamboo
        const cut = (t) => vert ? `<ellipse cx="${f2(at + T / 2)}" cy="${f2(t)}" rx="${f2(T / 2 - 1)}" ry="3.2" fill="#f2dc9e" stroke="${O}" stroke-width="2"/><ellipse cx="${f2(at + T / 2)}" cy="${f2(t)}" rx="${f2(T / 2 - 5)}" ry="1.4" fill="${c.joint}"/>` : "";
        if (cutA) g += cut(a + 2);
        if (cutB) g += cut(b - 2);
        return g;
      };
      let g = "";
      // the floor first, so the poles sit on its edge
      g += `<rect x="-4" y="-4" width="${size + 8}" height="${size + 8}" fill="${c.floor}"/>`;
      // big soft leaf shadows across the floor (big shapes, low contrast, so the blocks still read)
      const leaf = (x, y, r, k) => `<g transform="translate(${f2(x)} ${f2(y)}) rotate(${r}) scale(${k})"><path d="M0 0C24 -30 70 -34 104 -4C70 22 26 22 0 0Z" fill="${c.floorLine}"/>` +
        `<path d="M8 -1Q52 -9 98 -4M34 -5l10 -16M58 -6l12 -17M80 -5l9 -13M36 -3l10 14M60 -4l12 15M82 -4l8 11" stroke="${c.floor}" stroke-width="3" stroke-linecap="round" fill="none"/></g>`;
      g += leaf(-2, size * 0.18, 18, size / 300) + leaf(size + 2, size * 0.62, 196, size / 280) + leaf(size * 0.2, size + 2, -58, size / 340);
      // the side poles, then the top and bottom ones across them
      g += pole(-W + 2, size + W - 2, o, true, -1);
      g += pole(-W + 2, gy - 1, size + 1.5, true, 1, false, true);
      g += pole(gy + S + 1, size + W - 2, size + 1.5, true, 1, true, false);
      g += pole(-W - 1, size + W + 1, o, false, -1);
      g += pole(-W - 1, size + W + 1, size + 1.5, false, 1);
      // the gap: the floor runs out through the cut in the right pole
      g += `<rect x="${size - 2}" y="${gy + 3}" width="${W + 3}" height="${S - 6}" fill="${c.floor}"/>`;
      // red twine lashing each corner: a few wraps crossed over
      const lash = (x, y, r) => `<g transform="translate(${f2(x)} ${f2(y)}) rotate(${r})">` +
        `<rect x="-9" y="-6.5" width="18" height="13" rx="4" fill="${c.twine}" stroke="${O}" stroke-width="2"/>` +
        `<path d="M-4.5 -6v12M0 -6v12M4.5 -6v12" stroke="${c.carve}" stroke-width="1.6"/></g>`;
      const m = -W / 2 + 1.5, M = size + W / 2 - 1.5;
      g += lash(m, m, 45) + lash(M, m, -45) + lash(m, M, -45) + lash(M, M, 45);
      g += `<g transform="translate(${f2(m + 4)} ${f2(m + 2)}) scale(.62)">${hibiscus()}</g>`;
      return g;
    },
    // a little painted arrow on the floor by the gap, with a tiki torch on the wall either side of it
    exitArrow(n, exitRow) {
      const S = ART.S, x = n * S + ART.WALL / 2 - 1, y = exitRow * S + S / 2;
      let g = `<path class="exit-arrow" d="M${x - 5} ${y - 8}L${x + 3} ${y}L${x - 5} ${y + 8}" fill="none" stroke="${ART.colors.flameCore}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;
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
    // the win card picture: the mask leaps out of the box with fire in its eyes and the torches flare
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
  // the glow-up (2026-12-27): a carved bevel line just inside the mask's edge, with a lighter sunlit top edge, plus
  // wood grain running down the face and a few chisel marks. Drawn right after the mask's body, so the face sits on top.
  // shape(attrs) returns the body's own shape; it is shrunk about (cx, cy) by sx, sy to sit inside the edge.
  // grain: [x0, x1, y0, y1] where the grain lines may run; chips: [x, y, flip] chisel marks
  function glow(shape, cx, cy, sx, sy, grain, chips) {
    const c = ART.colors;
    const inset = (dx, dy) => `translate(${f2(cx + dx)} ${f2(cy + dy)}) scale(${sx} ${sy}) translate(${-cx} ${-cy})`;
    let g = "";
    const [x0, x1, y0, y1] = grain;
    for (let i = 0; i < 7; i++) {
      const x = f2(x0 + (x1 - x0) * (i + 0.5) / 7 + ((i * 37) % 5 - 2) * 0.6), L = y1 - y0, a = 1.4 + (i % 3) * 0.7;
      const t0 = y0 + ((i * 13) % 4), t1 = y1 - ((i * 7) % 5);
      g += `<path d="M${x} ${t0}c${-a} ${f2((t1 - t0) * 0.3)} ${a} ${f2((t1 - t0) * 0.6)} 0 ${f2(t1 - t0)}" fill="none" stroke="${c.woodGrain}" stroke-width="1.2" stroke-linecap="round"/>`;
    }
    for (const [x, y, fl] of chips) g += `<path d="M${x} ${y}q${fl ? -2 : 2} 1.6 ${fl ? -4.5 : 4.5} 1.2" fill="none" stroke="${c.bevel}" stroke-width="1.3" stroke-linecap="round"/>`;
    g += `<g transform="${inset(0.5, 0.6)}">${shape(`fill="none" stroke="${c.bevel}" stroke-width="1.5" stroke-linejoin="round"`)}</g>`;
    return g;
  }
  const topLite = (d) => `<path d="${d}" fill="none" stroke="${ART.colors.heroLite}" stroke-width="1.6" stroke-linecap="round"/>`;
  const MASKS = [
    // 0: horned grimace
    () => {
      const c = ART.colors;
      let g = `<path d="M14 18C9 13 4 8 6 1C11 5 18 9 26 14Z" fill="${c.bone}" ${ol()}/><path d="M106 18C111 13 116 8 114 1C109 5 102 9 94 14Z" fill="${c.bone}" ${ol()}/>`;
      g += `<rect x="3.5" y="11" width="113" height="45.5" rx="9" fill="${c.hero}" ${ol(2.8)}/>`;
      g += glow((a) => `<rect x="3.5" y="11" width="113" height="45.5" rx="9" ${a}/>`, 60, 33.75, 0.93, 0.83, [22, 98, 15, 53], [[8, 17, 0], [109, 51, 1], [24, 52, 0], [96, 15, 1]]);
      g += topLite("M14 14.6H106");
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
      // the spiked crown can't simply be shrunk, so its bevel runs up the sides and along the bottom
      g += glow((a) => `<path d="M7.5 21V50.5Q7.5 52.5 9.5 52.5H110.5Q112.5 52.5 112.5 50.5V21" ${a}/>`, 60, 30, 1, 1, [20, 100, 24, 53], [[21, 52, 0], [95, 52, 1]]);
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
      g += glow((a) => `<path d="M3.5 52V3L18 12H102L116.5 3V52Q116.5 56.5 112 56.5H8Q3.5 56.5 3.5 52Z" ${a}/>`, 60, 31, 0.93, 0.84, [22, 98, 16, 53], [[8, 47, 0], [108, 47, 1], [60, 15, 0]]);
      g += topLite("M18 15.4H102");
      g += `<path d="M22 17Q60 31 98 17L98 23Q60 37 22 23Z" fill="${c.carve}" ${ol(1.8)}/>`;
      g += `<g class="pupils"><path d="M27 27L50 32L31 35Z" fill="${c.bone}" ${ol(1.7)}/><path d="M93 27L70 32L89 35Z" fill="${c.bone}" ${ol(1.7)}/><circle cx="38" cy="31.5" r="2.2" fill="${c.eye}"/><circle cx="82" cy="31.5" r="2.2" fill="${c.eye}"/></g>`;
      g += `<path d="M60 26L70 41Q60 44 50 41Z" fill="${c.carve}" ${ol(1.8)}/><path d="M55 40.5q-3 -1 -4 -3M65 40.5q3 -1 4 -3" fill="none" stroke="${O}" stroke-width="1.3" stroke-linecap="round"/>`;
      g += `<rect x="25" y="43" width="70" height="11" rx="4" fill="${c.mouth}" ${ol(2)}/>` + teeth(26, 94, 44, 53, 8.5);
      g += `<path d="M54 49H66V54Q60 58 54 54Z" fill="${c.flame}" ${ol(1.5)}/>`;
      g += `<path d="M9 22H19M8 30H18M9 38H19M101 22H111M102 30H112M101 38H111" stroke="${c.carve}" stroke-width="2.2" stroke-linecap="round"/>`;
      return g;
    },
    // 3: feathered chief: three carved feathers on top, square scowling eyes, striped band and cheeks
    () => {
      const c = ART.colors;
      let g = `<path d="M40 14C36 8 37 3 41 0C46 4 47 9 46 14Z" fill="${c.leaf}" ${ol(1.6)}/><path d="M80 14C84 8 83 3 79 0C74 4 73 9 74 14Z" fill="${c.leaf}" ${ol(1.6)}/><path d="M56 13C54 7 56 2 60 -1C64 2 66 7 64 13Z" fill="${c.flame}" ${ol(1.6)}/>`;
      g += `<rect x="3.5" y="12" width="113" height="44.5" rx="9" fill="${c.hero}" ${ol(2.8)}/>`;
      g += glow((a) => `<rect x="3.5" y="12" width="113" height="44.5" rx="9" ${a}/>`, 60, 34.25, 0.93, 0.83, [22, 98, 20, 53], [[22, 50, 0], [95, 50, 1], [60, 21, 0]]);
      g += `<path d="M10 17H110" stroke="${c.carve}" stroke-width="2.4" stroke-linecap="round"/>`;
      g += `<path d="M27 22L52 27V30L27 26Z" fill="${c.carve}" ${ol(1.5)}/><path d="M93 22L68 27V30L93 26Z" fill="${c.carve}" ${ol(1.5)}/>`;
      g += `<g class="pupils"><rect x="31" y="29" width="18" height="9" rx="2" fill="${c.bone}" ${ol(1.7)}/><rect x="71" y="29" width="18" height="9" rx="2" fill="${c.bone}" ${ol(1.7)}/><rect x="42" y="31" width="5" height="5" rx="1" fill="${c.eye}"/><rect x="73" y="31" width="5" height="5" rx="1" fill="${c.eye}"/></g>`;
      g += `<path d="M60 25L68 41H52Z" fill="${c.carve}" ${ol(1.8)}/>`;
      g += `<rect x="30" y="43" width="60" height="10.5" rx="3" fill="${c.mouth}" ${ol(2)}/>` + teeth(31, 89, 44, 52.5, 7.25);
      for (const x of [9, 101]) g += `<path d="M${x} 26h10M${x} 33h10M${x} 40h10M${x} 47h10" stroke="${c.carve}" stroke-width="2.2" stroke-linecap="round"/>`;
      return g;
    },
    // 4: big-mouth roar: an arched head, tiny fierce eyes, a huge roaring mouth with fangs and a tongue
    () => {
      const c = ART.colors;
      let g = `<path d="M3.5 52V24Q3.5 4 60 3Q116.5 4 116.5 24V52Q116.5 56.5 112 56.5H8Q3.5 56.5 3.5 52Z" fill="${c.hero}" ${ol(2.8)}/>`;
      g += glow((a) => `<path d="M3.5 52V24Q3.5 4 60 3Q116.5 4 116.5 24V52Q116.5 56.5 112 56.5H8Q3.5 56.5 3.5 52Z" ${a}/>`, 60, 30, 0.93, 0.85, [18, 102, 13, 52], [[9, 40, 0], [107, 40, 1], [10, 48, 0], [106, 48, 1]]);
      g += `<path d="M22 11Q60 2 98 11" fill="none" stroke="${c.carve}" stroke-width="2.2" stroke-linecap="round"/>`;
      g += `<path d="M30 15L53 22M90 15L67 22" stroke="${c.carve}" stroke-width="4.5" stroke-linecap="round"/>`;
      g += `<g class="pupils"><circle cx="44" cy="25" r="4.6" fill="${c.bone}" ${ol(1.6)}/><circle cx="76" cy="25" r="4.6" fill="${c.bone}" ${ol(1.6)}/><circle cx="45" cy="25.5" r="2" fill="${c.eye}"/><circle cx="75" cy="25.5" r="2" fill="${c.eye}"/></g>`;
      g += `<path d="M60 21L65.5 31H54.5Z" fill="${c.carve}" ${ol(1.6)}/>`;
      g += `<path d="M20 33H100Q100 55 60 55Q20 55 20 33Z" fill="${c.mouth}" ${ol(2.2)}/>`;
      g += `<path d="${zig(30, 90, 33.8, 5, 6)}Z" fill="${c.bone}" ${ol(1)}/><path d="M24 33.8L29 46L34 33.8ZM86 33.8L91 46L96 33.8Z" fill="${c.bone}" ${ol(1.3)}/>`;
      g += `<path d="M44 53.5L48 47L52 53.5ZM68 53.5L72 47L76 53.5Z" fill="${c.bone}" ${ol(1.1)}/><path d="M52 50Q60 44 68 50Q60 54 52 50Z" fill="${c.flame}" ${ol(1.3)}/>`;
      g += `<path d="M9 26q3 -3 6 0t-3 6M111 26q-3 -3 -6 0t3 6" fill="none" stroke="${c.carve}" stroke-width="2" stroke-linecap="round"/>`;
      return g;
    },
    // 5: lightning and ram horns: horns curl at the sides, a bolt down the forehead, triangle eyes and fangs
    () => {
      const c = ART.colors;
      let g = `<rect x="13" y="3.5" width="94" height="53" rx="9" fill="${c.hero}" ${ol(2.8)}/>`;
      g += glow((a) => `<rect x="13" y="3.5" width="94" height="53" rx="9" ${a}/>`, 60, 30, 0.915, 0.855, [24, 96, 9, 53], [[17, 34, 0], [99, 34, 1], [70, 10, 0], [46, 10, 1]]);
      g += topLite("M23 7.2H97");
      g += `<path d="M14 16C4 12 1 24 6 30C10 35 17 31 14 26C12 23 8 25 9 27" fill="${c.bone}" ${ol(1.8)}/><path d="M106 16C116 12 119 24 114 30C110 35 103 31 106 26C108 23 112 25 111 27" fill="${c.bone}" ${ol(1.8)}/>`;
      g += `<path d="M57 6L63 12L57 16L63 21" fill="none" stroke="${c.carve}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
      g += `<path d="M24 17L54 22L52 26L25 21Z" fill="${c.carve}" ${ol(1.5)}/><path d="M96 17L66 22L68 26L95 21Z" fill="${c.carve}" ${ol(1.5)}/>`;
      g += `<g class="pupils"><path d="M28 25L52 28L40 37Z" fill="${c.bone}" ${ol(1.7)}/><path d="M92 25L68 28L80 37Z" fill="${c.bone}" ${ol(1.7)}/><circle cx="42" cy="29.5" r="2.4" fill="${c.eye}"/><circle cx="78" cy="29.5" r="2.4" fill="${c.eye}"/></g>`;
      g += `<path d="M60 25L68.5 41H51.5Z" fill="${c.carve}" ${ol(1.8)}/>`;
      g += `<rect x="28" y="42.5" width="64" height="10.5" rx="3" fill="${c.mouth}" ${ol(2)}/>` + teeth(29, 91, 43.5, 52, 7.75);
      g += `<path d="M31 43.5L34 51L37 43.5ZM83 43.5L86 51L89 43.5Z" fill="${c.bone}" ${ol(1.2)}/>`;
      g += `<path d="M19 40v10M101 40v10M24 44v6M96 44v6" stroke="${c.carve}" stroke-width="2.2" stroke-linecap="round"/>`;
      return g;
    },
  ];
  // a tall, long-faced tiki mask for small spaces (the title plate), drawn in a 40 x 40 box
  function tallMask() {
    const c = ART.colors, o = (w) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round"`;
    let g = `<path d="M12 9C9 7 7 4 7.5 0.5C10 2.5 13 4 16 5.5Z" fill="${c.bone}" ${o(1.3)}/><path d="M28 9C31 7 33 4 32.5 0.5C30 2.5 27 4 24 5.5Z" fill="${c.bone}" ${o(1.3)}/>`;
    g += `<rect x="10" y="4" width="20" height="35" rx="4" fill="${c.hero}" ${o(1.6)}/>`;
    g += `<path d="M13 22.5c-.6 2 .6 4 0 6M27 22.5c.6 2 -.6 4 0 6M20 33.5v2.6" fill="none" stroke="${c.woodGrain}" stroke-width=".8" stroke-linecap="round"/>`;
    g += `<rect x="11.6" y="5.6" width="16.8" height="31.8" rx="2.8" fill="none" stroke="${c.bevel}" stroke-width=".9"/><path d="M13 6.2H27" stroke="${c.heroLite}" stroke-width=".9" stroke-linecap="round"/>`;
    g += `<path d="M12 10.5L20 13.5L28 10.5V13.5L20 16.5L12 13.5Z" fill="${c.carve}" ${o(1)}/>`;
    g += `<path d="M12.6 15.6L18.8 17.6Q17.6 20.6 15.2 20.2Q12.8 19.4 12.6 15.6Z" fill="${c.bone}" ${o(1)}/><path d="M27.4 15.6L21.2 17.6Q22.4 20.6 24.8 20.2Q27.2 19.4 27.4 15.6Z" fill="${c.bone}" ${o(1)}/>`;
    g += `<circle cx="16.3" cy="18.2" r="1.1" fill="${c.eye}"/><circle cx="23.7" cy="18.2" r="1.1" fill="${c.eye}"/>`;
    g += `<path d="M20 16.5L23.6 27H16.4Z" fill="${c.carve}" ${o(1.1)}/>`;
    g += `<rect x="12.5" y="28.5" width="15" height="7" rx="1.5" fill="${c.mouth}" ${o(1.2)}/>`;
    g += `<path d="M13 29.1L14.7 32L16.4 29.1L18.1 32L19.8 29.1L21.5 32L23.2 29.1L24.9 32L26.6 29.1Z" fill="${c.bone}"/><path d="M14.7 35L16.4 32.6L18.1 35L19.8 32.6L21.5 35L23.2 32.6L24.9 35Z" fill="${c.bone}"/>`;
    g += `<path d="M12.4 20.5v6M27.6 20.5v6M16 37.4h8" stroke="${c.carve}" stroke-width="1.2" stroke-linecap="round"/>`;
    return g;
  }
  const EYES = [[[41, 33], [79, 33]], [[40, 32], [80, 32]], [[39, 31.5], [81, 31.5]], [[40, 33.5], [80, 33.5]], [[44, 25], [76, 25]], [[40, 30], [80, 30]]];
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
  // a hibiscus: five round red petals, a darker throat and a golden stamen, drawn at (0, 0) about 34 units across
  function hibiscus() {
    const c = ART.colors;
    const pet = "M0 0C-6 -3 -11 -10 -9 -15Q-7 -18 -4.5 -16.5Q-2.5 -19 0 -17.6Q2.6 -19 4.6 -16.6Q7.4 -17.8 9 -14.8C11 -10 6 -3 0 0Z";
    let g = "";
    for (let i = 0; i < 5; i++) g += `<path d="${pet}" transform="rotate(${i * 72 - 8})" fill="#e2583f" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>`;
    for (let i = 0; i < 5; i++) g += `<path d="M0 -2L0 -9" transform="rotate(${i * 72 - 8})" stroke="#b8392b" stroke-width="1.6" stroke-linecap="round"/>`;
    g += `<circle r="4.4" fill="#9e2f25"/><path d="M0 0Q6 -7 9.5 -15" fill="none" stroke="${c.flameCore}" stroke-width="2" stroke-linecap="round"/>`;
    g += `<circle cx="9.6" cy="-15.6" r="1.8" fill="${c.flameCore}" stroke="${O}" stroke-width="1"/><circle cx="7.2" cy="-14.4" r="1.4" fill="${c.flameCore}"/><circle cx="11.6" cy="-13.6" r="1.4" fill="${c.flameCore}"/>`;
    return g;
  }
  function torch(s = 1, big) {
    const c = ART.colors;
    const flame = big
      ? `<path d="M0 -40C-14 -24 -12 -10 0 -7C12 -10 14 -24 0 -40Z" fill="${c.flame}" ${ol(1.6)}/><path d="M0 -28C-7 -19 -6 -11 0 -9C6 -11 7 -19 0 -28Z" fill="${c.flameCore}"/>`
      : `<path d="M0 -22C-8 -14 -7 -8 0 -6C7 -8 8 -14 0 -22Z" fill="${c.flame}" ${ol(1.4)}/><path d="M0 -15C-4 -11 -3.5 -8 0 -7C3.5 -8 4 -11 0 -15Z" fill="${c.flameCore}"/>`;
    return `<g transform="scale(${s})"><rect x="-2.5" y="-26" width="5" height="26" rx="2" fill="#b98d5a" ${ol(1.6)}/>` +
      `<path d="M-7 -32h14l-3 7h-8z" fill="#8f6238" ${ol(1.6)}/><g class="flame" transform="translate(0 -26)">${flame}</g></g>`;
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
