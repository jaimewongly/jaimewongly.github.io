// Toy Box art: EVERYTHING the game looks like lives here (plus the page colours in css/style.css :root).
// Theme: honey-wood toy blocks in a wooden toy box, and one little red toy car that wants out through
// the gap in the side. House style: flat fills, warm-brown #7a4e32 outlines, no gradients, gloss or blur.
(function () {
  "use strict";
  const O = "#7a4e32";
  const f2 = (v) => +v.toFixed(2);

  const ART = {
    // the game's display name: the one place to change it (page title and title plate read it)
    NAME: "Tiki Getaway",
    TAG: "a sliding block puzzle",
    hero: "red car",
    winTitle: "Out of the box!",

    S: 60,       // one cell in board units
    WALL: 20,    // the toy box wall around the board

    colors: {
      outline: O,
      wall: "#d9b48c",
      wallTop: "#e6c59e",
      floor: "#f2e0c4",
      floorLine: "#ead3b1",
      // a mix of woods: honey, light maple, warm walnut, deeper honey, light maple (each with its own grain)
      woods: ["#f3d6a4", "#f9e8c8", "#dcab74", "#efcd92", "#f9e8c8"],
      grains: ["#c99560", "#d2ab7c", "#a8723f", "#c99560", "#d2ab7c"],
      grain: "#c99560",
      hero: "#e8685b",
      wheel: "#5c4a63",
      glass: "#bfe3ee",
      light: "#ffe08a",
      star: "#fff3d6",
      hint: "#ffd45e",
    },

    // the toy box: the wall (with the gap on the exit row) and the floor. n = cells across, exitRow = the gap's row
    box(n, exitRow) {
      const S = ART.S, W = ART.WALL, c = ART.colors, size = n * S;
      const gy = exitRow * S;
      let g = `<rect x="${-W}" y="${-W}" width="${size + 2 * W}" height="${size + 2 * W}" rx="22" fill="${c.wall}" stroke="${O}" stroke-width="3"/>`;
      // a lighter strip along the top of each wall (flat, like the edge of the plank)
      g += `<rect x="${-W + 5}" y="${-W + 5}" width="${size + 2 * W - 10}" height="${size + 2 * W - 10}" rx="17" fill="none" stroke="${c.wallTop}" stroke-width="3"/>`;
      g += `<rect x="-2" y="-2" width="${size + 4}" height="${size + 4}" rx="8" fill="${c.floor}" stroke="${O}" stroke-width="2.4"/>`;
      for (let k = 1; k < n; k++) g += `<path d="M2 ${k * S}H${size - 2}" stroke="${c.floorLine}" stroke-width="2"/>`;   // floor planks
      // the gap: cut through the right wall on the exit row
      g += `<rect x="${size - 1.5}" y="${gy + 3}" width="${W + 4}" height="${S - 6}" fill="${c.floor}"/>`;
      g += `<path d="M${size + 1} ${gy + 3}H${size + W + 2}M${size + 1} ${gy + S - 3}H${size + W + 2}" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>`;
      g += `<path d="M${size + 1} ${gy + 3}V${gy - 1}M${size + 1} ${gy + S - 3}V${gy + S + 1}" stroke="${c.floor}" stroke-width="3"/>`;
      return g;
    },
    // a little painted arrow on the floor by the gap
    exitArrow(n, exitRow) {
      const S = ART.S, x = n * S + ART.WALL / 2 - 1, y = exitRow * S + S / 2;
      return `<path class="exit-arrow" d="M${x - 5} ${y - 8}L${x + 3} ${y}L${x - 5} ${y + 8}" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    },

    // one block drawn at (0, 0): w x h board units. kind "hero" or "wood"; seed picks its wood and grain
    block(w, h, kind, seed = 0) {
      const c = ART.colors, p = 3.5, x = p, y = p, bw = w - 2 * p, bh = h - 2 * p;
      if (kind === "hero") return car(w, h);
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

    // the title plate's ornament: a tiny red toy car that rocks to and fro
    ornament() {
      return `<svg viewBox="0 0 40 40"><g class="orn-swing" transform="translate(2 11)">${miniCar(36, 19)}</g></svg>`;
    },
    // the win card picture: the red toy car hopping out of an open toy box
    winArt() {
      const c = ART.colors;
      return `<svg viewBox="0 0 120 70" aria-hidden="true">
        <path d="M14 36H86V62a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6Z" fill="${c.wall}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M10 30H90V38H10Z" fill="${c.wallTop}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>
        <g transform="translate(22 14) rotate(-8)">${smallBlock(26, 18, c.woods[0])}</g>
        <g transform="translate(46 16) rotate(6)">${smallBlock(18, 16, c.woods[1])}</g>
        <g class="win-hop" transform="translate(74 4) rotate(-14)">${miniCar(40, 21)}</g>
      </svg>`;
    },
  };

  // the red toy car, seen from above and facing right (towards the gap), drawn in a w x h cell space
  // (made for 120 x 60; it scales with w and h). Wheels peek out top and bottom, two windows, two headlights.
  function car(w, h) {
    const c = ART.colors, p = 3.5, bw = w - 2 * p, bh = h - 2 * p;
    const sx = w / 120, sy = h / 60, X = (v) => f2(v * sx), Y = (v) => f2(v * sy);
    let g = "";
    for (const wx of [18, 80]) for (const wy of [0.5, 51.5]) {   // wheels, under the body so only their edges peek out
      g += `<rect x="${X(wx)}" y="${Y(wy)}" width="${X(22)}" height="${Y(8)}" rx="${Y(3)}" fill="${c.wheel}" stroke="${O}" stroke-width="2"/>`;
    }
    g += `<rect x="${p}" y="${p}" width="${bw}" height="${bh}" rx="${Y(12)}" fill="${c.hero}" stroke="${O}" stroke-width="2.8"/>`;
    g += `<path d="M${X(13)} ${Y(10.5)}H${X(24)}" stroke="#f08a7e" stroke-width="${f2(3 * sy)}" stroke-linecap="round"/>`;   // a flat painted shine line
    // the back window, then the windscreen (wider, spanning nearly the whole width of the car)
    g += `<rect x="${X(31)}" y="${Y(11)}" width="${X(13)}" height="${Y(38)}" rx="${Y(5)}" fill="${c.glass}" stroke="${O}" stroke-width="2.2"/>`;
    g += `<rect x="${X(62)}" y="${Y(9)}" width="${X(20)}" height="${Y(42)}" rx="${Y(7)}" fill="${c.glass}" stroke="${O}" stroke-width="2.2"/>`;
    g += `<g class="hero-lights">` + [17, 43].map((ly) => `<circle cx="${X(108)}" cy="${Y(ly)}" r="${f2(3.6 * sy)}" fill="${c.light}" stroke="${O}" stroke-width="1.6"/>`).join("") + `</g>`;
    return `<g class="car">${g}</g>`;
  }

  // a simpler car for small pictures (title ornament, win card): fewer parts, so the outlines stay readable
  function miniCar(w, h) {
    const c = ART.colors, wl = w * 0.24, wh = h * 0.2;
    let g = "";
    for (const wx of [w * 0.14, w * 0.6]) for (const wy of [-wh * 0.35, h - wh * 0.65]) {
      g += `<rect x="${f2(wx)}" y="${f2(wy)}" width="${f2(wl)}" height="${f2(wh)}" rx="${f2(wh * 0.4)}" fill="${c.wheel}" stroke="${O}" stroke-width="1.6"/>`;
    }
    g += `<rect x="0" y="0" width="${w}" height="${h}" rx="${f2(h * 0.24)}" fill="${c.hero}" stroke="${O}" stroke-width="2.2"/>`;
    g += `<rect x="${f2(w * 0.52)}" y="${f2(h * 0.12)}" width="${f2(w * 0.18)}" height="${f2(h * 0.76)}" rx="${f2(h * 0.12)}" fill="${c.glass}" stroke="${O}" stroke-width="1.6"/>`;
    g += `<rect x="${f2(w * 0.22)}" y="${f2(h * 0.17)}" width="${f2(w * 0.12)}" height="${f2(h * 0.66)}" rx="${f2(h * 0.1)}" fill="${c.glass}" stroke="${O}" stroke-width="1.6"/>`;
    g += [0.27, 0.73].map((t) => `<circle cx="${f2(w * 0.9)}" cy="${f2(h * t)}" r="${f2(h * 0.08)}" fill="${c.light}"/>`).join("");
    return g;
  }

  function smallBlock(w, h, fill) {
    return `<rect x="0" y="0" width="${w}" height="${h}" rx="4" fill="${fill}" stroke="${O}" stroke-width="2.2"/>` +
      `<path d="M4 ${f2(h * 0.4)}q${f2(w * 0.25)} -3 ${f2(w * 0.5)} 0t${f2(w * 0.4)} 0" fill="none" stroke="${ART.colors.grain}" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>`;
  }

  // wood grain: two or three gentle wavy lines running along the block, and sometimes a little knot
  function grain(x, y, w, h, along, seed, col) {
    const c = ART.colors, R = (k) => { const s = Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };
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
