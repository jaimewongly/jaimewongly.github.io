// Tiki Getaway art: EVERYTHING the game looks like lives here (plus the page colours in css/style.css :root).
// Theme: coconut and carved-wood blocks in a bamboo box, and one carved red-cedar tiki totem head that wants out through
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
      // torch-lit dusk: a dark walnut box, and warm-lit coconut and carved-wood blocks that stand out on its dark floor
      wall: "#6b4527",
      wallTop: "#86593a",
      joint: "#4e301b",      // the bamboo joints along the wall
      floor: "#4a3221",
      floorLine: "#3e2a1b",
      woods: ["#b07a48", "#e6cfa8", "#8a5a36", "#c9955e", "#a86f40"],
      grains: ["#7a4e2a", "#b89a70", "#5e3a1f", "#94683a", "#774a26"],
      grain: "#7a4e2a",
      hero: "#c45a36",       // the tiki: red cedar, warm and torch-lit, so it stands out from the other woods
      heroLite: "#e08a58",   // its paler crest and the bevel just inside its chiselled edge
      grainHero: "#a2462a",  // its wood grain
      carve: "#7c3020",      // its carved grooves, eye rims and chevrons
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

    // the box: the bamboo wall (with the gap on the exit row) and the floor. n = cells across, exitRow = the gap's row
    box(n, exitRow) {
      const S = ART.S, W = ART.WALL, c = ART.colors, size = n * S;
      const gy = exitRow * S;
      let g = `<rect x="${-W}" y="${-W}" width="${size + 2 * W}" height="${size + 2 * W}" rx="22" fill="${c.wall}" stroke="${O}" stroke-width="3"/>`;
      // a lighter strip along the top of each wall, and little bamboo joints along it
      g += `<rect x="${-W + 5}" y="${-W + 5}" width="${size + 2 * W - 10}" height="${size + 2 * W - 10}" rx="17" fill="none" stroke="${c.wallTop}" stroke-width="3"/>`;
      for (let k = 1; k < n; k++) {
        const t = k * S;
        g += `<path d="M${t} ${-W + 3}v${W - 5}M${t} ${size + 2}v${W - 5}M${-W + 3} ${t}h${W - 5}" stroke="${c.joint}" stroke-width="2.2" stroke-linecap="round"/>`;
        if (k !== exitRow && k !== exitRow + 1) g += `<path d="M${size + 2} ${t}h${W - 5}" stroke="${c.joint}" stroke-width="2.2" stroke-linecap="round"/>`;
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
  // Mr. Picky redraw (Jaime, 2026-12-26): the hero is a carved wooden tiki totem head, plainly an OBJECT and not a
  // person: a chiselled, bevelled slab of red cedar with wood grain, a notched crest, big carved eyes in thick rims, a
  // wide block-toothed mouth and geometric chevron bands. Six crests and eye carvings take turns, puzzle by puzzle.
  const CRESTS = [
    // 0: sawtooth crown
    () => { let d = "M8 16L8 9"; for (let x = 8; x < 112; x += 13) d += `L${x + 6.5} 1.5L${x + 13} 9`; return d + "L112 16Z"; },
    // 1: stepped crest (three tiers)
    () => "M10 16V10H24V5H40V1H80V5H96V10H110V16Z",
    // 2: castellated crest (block notches)
    () => { let d = "M8 16V4"; for (let x = 8; x < 104; x += 13) d += `H${x + 7.5}V9H${x + 13}V4`; return d + "H112V16Z"; },
    // 3: three tall leaf-blade points
    () => "M10 16L16 9L28 12L40 2L52 11L60 -1L68 11L80 2L92 12L104 9L110 16Z",
    // 4: arched crest with notches cut in its rim
    () => "M8 16Q8 1 60 1Q112 1 112 16ZM24 6l3 5l3 -6.4M44 2.6l3 5l3 -5.2M70 2.4l3 5l3 -5M90 4.8l3 5l3 -6.2",
    // 5: twin horns of carved wood with a notched bar between
    () => "M8 16L4 1L22 9H98L116 1L112 16Z",
  ];
  function crestBands(m) {   // carved chevrons running along the crest
    const c = ART.colors;
    let g = "";
    for (let x = 22; x < 100; x += 12) g += `<path d="M${x} 13.2l4 -3.4l4 3.4" fill="none" stroke="${c.carve}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
    return m === 4 ? g.replace(/stroke-width="1.6"/g, 'stroke-width="1.4"') : g;
  }
  function eye(cx, cy, m) {   // a big carved eye: a thick rim cut into the wood, a bone inlay, a carved spiral or rings
    const c = ART.colors;
    let g = `<ellipse cx="${cx}" cy="${cy}" rx="13.5" ry="9.5" fill="${c.carve}" ${ol(1.8)}/>`;
    g += `<ellipse cx="${cx}" cy="${cy}" rx="10" ry="6.4" fill="${c.bone}" ${ol(1.3)}/>`;
    if (m % 2 === 0) {   // a carved spiral
      g += `<path d="M${cx} ${cy}m0 0q3 -0.2 2.6 2.4q-0.8 3.2 -4.8 2.4q-4.4 -1.2 -3.4 -5.6q1.4 -4.6 6.8 -3.8q5.4 1 5 5.4" fill="none" stroke="${c.eye}" stroke-width="1.7" stroke-linecap="round"/>`;
    } else {             // rings, like a growth-ring knot
      g += `<ellipse cx="${cx}" cy="${cy}" rx="6" ry="4" fill="none" stroke="${c.carve}" stroke-width="1.5"/><circle cx="${cx}" cy="${cy}" r="2.4" fill="${c.eye}"/>`;
    }
    return g;
  }
  function tiki(m) {
    const c = ART.colors;
    // the crest, in a paler wood, behind the head
    let g = `<path d="${CRESTS[m]().split("Z")[0]}Z" fill="${c.heroLite}" ${ol(2.4)}/>`;
    if (m === 4) g += `<path d="${CRESTS[4]().split("Z")[1]}" fill="none" stroke="${c.carve}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
    else g += crestBands(m);
    // the head: a chiselled slab with bevelled corners, a lighter bevel inside the edge, and wood grain
    g += `<path d="M10 14.5H110L116.5 21V50L110 56.5H10L3.5 50V21Z" fill="${c.hero}" ${ol(2.8)}/>`;
    g += `<path d="M11.5 18H108.5L113 22.5V48.5L108.5 53H11.5L7 48.5V22.5Z" fill="none" stroke="${c.heroLite}" stroke-width="1.4" opacity=".8"/>`;
    g += `<path d="M9 27q12 -2 22 1M88 25q12 -2 23 0M8 42q10 2 16 0M98 44q8 -2 14 1M52 22q8 -1.6 16 0" fill="none" stroke="${c.grainHero}" stroke-width="1.2" stroke-linecap="round" opacity=".85"/>`;
    // a carved band of chevrons across the brow
    g += `<path d="M24 19.6H96" stroke="${c.carve}" stroke-width="1.4" stroke-linecap="round"/>`;
    for (let x = 30; x < 92; x += 8) g += `<path d="M${x} 21.4l4 2.6l4 -2.6" fill="none" stroke="${c.carve}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    // the eyes, and a carved diamond between them (no nose: it's a carving, not a face)
    g += `<g class="pupils">${eye(38, 33, m)}${eye(82, 33, m)}</g>`;
    g += `<path d="M60 27l4.5 6l-4.5 6l-4.5 -6Z" fill="${c.heroLite}" ${ol(1.4)}/><path d="M60 30.6l1.8 2.4l-1.8 2.4l-1.8 -2.4Z" fill="${c.carve}"/>`;
    // the cheeks: stacked carved chevrons
    for (const x of [13, 101]) for (let y = 26; y < 50; y += 6.5) g += `<path d="M${x} ${y}l3 3.2l3 -3.2" fill="none" stroke="${c.carve}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
    // the mouth: a wide carved rectangle with block teeth top and bottom
    g += `<rect x="27" y="43.5" width="66" height="10.5" rx="1.6" fill="${c.mouth}" ${ol(2)}/>`;
    for (let x = 29.5; x < 90; x += 7.6) g += `<rect x="${f2(x)}" y="44.6" width="5.4" height="3.8" rx=".6" fill="${c.bone}" ${ol(0.9)}/><rect x="${f2(x + 1.6)}" y="49.4" width="5.4" height="3.6" rx=".6" fill="${c.bone}" ${ol(0.9)}/>`;
    return g;
  }
  const MASKS = [0, 1, 2, 3, 4, 5].map((m) => () => tiki(m));
  // a tall carved tiki totem for small spaces (the title plate), drawn in a 40 x 40 box
  function tallMask() {
    const c = ART.colors, o = (w) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round"`;
    let g = `<path d="M11 9V3.5L14.4 6L17.2 1L20 5L22.8 1L25.6 6L29 3.5V9Z" fill="${c.heroLite}" ${o(1.3)}/>`;
    g += `<path d="M12 8H28L30 10.5V37L28 39H12L10 37V10.5Z" fill="${c.hero}" ${o(1.6)}/>`;
    g += `<path d="M13.6 12.2l1.6 1.4l1.6 -1.4l1.6 1.4l1.6 -1.4l1.6 1.4l1.6 -1.4l1.6 1.4l1.6 -1.4" fill="none" stroke="${c.carve}" stroke-width=".9" stroke-linecap="round" stroke-linejoin="round"/>`;
    for (const x of [15.6, 24.4]) g += `<ellipse cx="${x}" cy="18.5" rx="3.7" ry="3.1" fill="${c.carve}" ${o(1)}/><ellipse cx="${x}" cy="18.5" rx="2.4" ry="1.9" fill="${c.bone}"/><circle cx="${x}" cy="18.5" r=".95" fill="${c.eye}"/>`;
    g += `<path d="M20 21.4l1.7 2.3l-1.7 2.3l-1.7 -2.3Z" fill="${c.heroLite}" ${o(0.8)}/>`;
    g += `<rect x="13" y="28" width="14" height="7" rx=".8" fill="${c.mouth}" ${o(1.1)}/>`;
    for (let x = 14; x < 26; x += 3) g += `<rect x="${x}" y="28.7" width="2.1" height="2.4" fill="${c.bone}"/><rect x="${x + 0.9}" y="31.9" width="2.1" height="2.4" fill="${c.bone}"/>`;
    g += `<path d="M11.6 23v3M28.4 23v3M14 37.2h12" stroke="${c.carve}" stroke-width="1" stroke-linecap="round"/>`;
    return g;
  }
  const EYES = [[[38, 33], [82, 33]]];   // every carving has its eyes in the same place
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
