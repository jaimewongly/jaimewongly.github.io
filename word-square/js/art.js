/* Word Square Garden art: a raised cedar garden bed seen from above, its soil squares, the letter seeds planted in it,
 * little box hedges (Hard's blocks), the sprouts that come up beside a row or column that reads a word, the flowers
 * of the win, a snail, fireflies, and the flagstone patio behind the page.
 * Flat fills, one outline colour (#7a4e32), round joins, no gradients. Board units: U = 100 a cell. */
(function () {
  "use strict";
  const U = 100, B = 44, PAD = 16;
  const O = "#7a4e32", CREAM = "#fbf1dc";
  const st = (w = 4) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const WOOD = { c: "#c07f4a", d: "#9c6034", l: "#d79a62", post: "#a8693d" };
  const SOIL = { bed: "#6e4a30", cell: "#84593a", fleck: "#5e3f28", furrow: "#734c31" };
  const TILE = { fill: CREAM, ink: "#5a3a22", given: "#ecd9b0", glow: "#e3f4c6", glowInk: "#2f5a26", line: "#ead9b8", glowLine: "#c3e19f" };
  const LEAF = { c: "#6fa24f", l: "#8cbc62", d: "#4f7f37" };
  const BLOOM = [["#f3a0ae", "#e07688", "#ffe08a"], ["#fbe7c6", "#e9c99a", "#f3b54a"], ["#f6a56f", "#e07c47", "#ffe08a"], ["#c9a6e6", "#a07fc6", "#ffe08a"], ["#ffd66b", "#e8b23a", "#c9773a"]];

  function rngOf(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const f1 = (v) => (Math.round(v * 10) / 10).toString();

  function geometry(p) {
    const n = p.n, W = n * U + 2 * B, H = n * U + 2 * B;
    const at = (i) => [B + (i % n) * U + U / 2, B + ((i / n) | 0) * U + U / 2];
    return { n, W, H, at, vb: `${-PAD} ${-PAD} ${W + 2 * PAD} ${H + 2 * PAD}` };
  }
  function leaf(x, y, a, len = 30, wid = 15, col = LEAF) {
    const L = len, Wd = wid / 2;
    const d = `M0 0C${f1(L * 0.25)} ${f1(-Wd * 1.3)} ${f1(L * 0.75)} ${f1(-Wd * 1.1)} ${L} 0C${f1(L * 0.75)} ${f1(Wd * 1.1)} ${f1(L * 0.25)} ${f1(Wd * 1.3)} 0 0Z`;
    const half = `M0 0C${f1(L * 0.25)} ${f1(-Wd * 1.3)} ${f1(L * 0.75)} ${f1(-Wd * 1.1)} ${L} 0Z`;
    return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a)})"><path d="${d}" fill="${col.c}"/><path d="${half}" fill="${col.l}"/><path d="M2 0H${f1(L - 3)}" stroke="${col.d}" stroke-width="2" stroke-linecap="round"/><path d="${d}" fill="none" ${st(2.6)}/></g>`;
  }
  // a flower seen from above: petals (5 or 8) round a middle
  function flower(x, y, r = 14, kind = 0, petals = 5) {
    const [c, d, mid] = BLOOM[kind % BLOOM.length];
    let s = `<g transform="translate(${f1(x)} ${f1(y)})">`;
    for (let k = 0; k < petals; k++) {
      const a = (k / petals) * 360 - 90;
      s += `<g transform="rotate(${f1(a)})"><ellipse cx="${f1(r * 0.62)}" cy="0" rx="${f1(r * 0.62)}" ry="${f1(r * (petals > 5 ? 0.3 : 0.46))}" fill="${c}" ${st(2.2)}/><path d="M${f1(r * 0.3)} 0H${f1(r * 0.85)}" stroke="${d}" stroke-width="1.6" stroke-linecap="round"/></g>`;
    }
    return s + `<circle r="${f1(r * 0.32)}" fill="${mid}" ${st(2)}/></g>`;
  }
  // a seedling seen from above: two round seed leaves on a little stem
  function seedling(x, y, k = 1) {
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${k})">${leaf(0, 0, -150, 18, 12)}${leaf(0, 0, -30, 18, 12)}<circle r="3" fill="${LEAF.d}" ${st(1.6)}/></g>`;
  }
  // a little flower beside a row or column that reads a word, seen from above: two leaves and a five-petal bloom
  function sprout(x, y, k = 1, kind = 0) {
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${k * 1.2})">${leaf(0, 0, -150, 18, 12)}${leaf(0, 0, 30, 18, 12)}${flower(0, 0, 12, kind)}</g>`;
  }
  // a little round clipped box hedge (Hard's blocks), seen from above
  function hedge(x, y, seed = 1) {
    const r = rngOf(seed);
    let s = `<g transform="translate(${x} ${y})"><circle r="40" fill="#4f7a3d" ${st(4)}/>`;
    for (let k = 0; k < 9; k++) {
      const a = r() * Math.PI * 2, rr = 8 + r() * 22;
      s += `<path d="M${f1(Math.cos(a) * rr - 7)} ${f1(Math.sin(a) * rr)}q7 -7 14 0" stroke="#6b9a4f" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    }
    return s + `<path d="M-22 -16a28 28 0 0 1 30 -12" stroke="#7fad5e" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
  }
  // a snail (house critter), facing right
  function snail(x, y, k = 1) {
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${k})"><path d="M-26 12C-30 4 -20 2 -10 4H22C30 4 34 -4 32 -10C36 -10 38 -4 36 2C34 10 26 14 16 14H-20C-24 14 -26 14 -26 12Z" fill="#d9c4a0" ${st(2.6)}/><path d="M28 -9L30 -20M33 -8L38 -18" ${st(2.4)}/><circle cx="30" cy="-21" r="2.6" fill="${O}"/><circle cx="38" cy="-19" r="2.6" fill="${O}"/><circle cx="-4" cy="-6" r="16" fill="#e99a6a" ${st(2.6)}/><path d="M-4 -6m-9 0a9 9 0 1 1 9 9a5 5 0 1 1 -4 -6" fill="none" stroke="#c4703f" stroke-width="2.6" stroke-linecap="round"/><circle cx="26" cy="4" r="2" fill="#ffb0c0"/></g>`;
  }
  function firefly(x, y, k = 1) {
    // a firefly seen from above: a big lemon lantern tail, small folded wings, a little dark head (no glow halo)
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${k})"><ellipse cx="0" cy="5" rx="6.5" ry="8" fill="#ffe066" ${st(2)}/><path d="M-3 6q3 3 6 0" stroke="#f3c235" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
      + `<path d="M0 -6C-6 -6 -8 0 -6 4C-3 2 -1 -2 0 -4C1 -2 3 2 6 4C8 0 6 -6 0 -6Z" fill="#a07850" ${st(1.8)}/><circle cx="0" cy="-8.5" r="3.2" fill="#5a3e28" ${st(1.4)}/><path d="M-1.6 -11L-4 -15M1.6 -11L4 -15" ${st(1.3)}/></g>`;
  }

  // ---------- the bed ----------
  // the cedar frame (four planks with corner posts) and the soil, with a soil square for every cell
  function bed(g, p) {
    const { W, H, n } = g, r = rngOf(p.seed + 5);
    let s = `<rect x="3" y="7" width="${W}" height="${H}" rx="16" fill="#5a3e2a" opacity="0.18"/>`;
    s += `<rect x="0" y="0" width="${W}" height="${H}" rx="14" fill="${WOOD.c}" ${st(4)}/>`;
    // plank joins and grain
    s += `<path d="M${B} ${B}L4 4M${W - B} ${B}L${W - 4} 4M${B} ${H - B}L4 ${H - 4}M${W - B} ${H - B}L${W - 4} ${H - 4}" ${st(3)}/>`;
    s += `<path d="M16 ${B / 2}H${W - 16}M16 ${H - B / 2}H${W - 16}M${B / 2} 16V${H - 16}M${W - B / 2} 16V${H - 16}" stroke="${WOOD.l}" stroke-width="3.4" stroke-linecap="round" opacity="0.8"/>`;
    for (let k = 0; k < 2 * n; k++) {
      const side = k % 4, t = 40 + r() * (W - 120);
      const d = side === 0 ? `M${t} ${B * 0.3}h26` : side === 1 ? `M${t} ${H - B * 0.3}h26` : side === 2 ? `M${B * 0.3} ${t}v26` : `M${W - B * 0.3} ${t}v26`;
      s += `<path d="${d}" stroke="${WOOD.d}" stroke-width="2.6" stroke-linecap="round"/>`;
    }
    s += `<rect x="${B}" y="${B}" width="${n * U}" height="${n * U}" rx="6" fill="${SOIL.bed}" ${st(4)}/>`;
    for (let i = 0; i < n * n; i++) {
      const [x, y] = g.at(i);
      s += `<rect x="${x - 45}" y="${y - 45}" width="90" height="90" rx="14" fill="${SOIL.cell}"/>`;
      for (let k = 0; k < 3; k++) s += `<path d="M${f1(x - 30 + r() * 30)} ${f1(y - 28 + k * 26 + r() * 6)}h${f1(16 + r() * 14)}" stroke="${SOIL.furrow}" stroke-width="3" stroke-linecap="round"/>`;
      for (let k = 0; k < 4; k++) s += `<circle cx="${f1(x - 36 + r() * 72)}" cy="${f1(y - 36 + r() * 72)}" r="${f1(1.6 + r() * 1.6)}" fill="${SOIL.fleck}"/>`;
    }
    // corner posts with brass caps
    for (const [x, y] of [[B / 2, B / 2], [W - B / 2, B / 2], [B / 2, H - B / 2], [W - B / 2, H - B / 2]]) s += `<rect x="${x - 15}" y="${y - 15}" width="30" height="30" rx="7" fill="${WOOD.post}" ${st(3.4)}/><circle cx="${x}" cy="${y}" r="6" fill="#e5c07a" ${st(2.4)}/>`;
    return s;
  }
  // a letter seed, planted: state "in", "glow" (in a word), "given" (planted at the start, with a seedling)
  function tile(x, y, ch, state = "in", given = false) {
    const fill = state === "glow" ? TILE.glow : given ? TILE.given : TILE.fill;
    const ink = state === "glow" ? TILE.glowInk : TILE.ink;
    return `<rect x="${x - 39}" y="${y - 39}" width="78" height="78" rx="18" fill="${fill}" ${st(4)}/>`
      + `<path d="M${x - 29} ${y + 31}H${x + 29}" stroke="${state === "glow" ? TILE.glowLine : TILE.line}" stroke-width="4" stroke-linecap="round"/>`
      + `<text x="${x}" y="${y + 19}" text-anchor="middle" font-family="Fredoka, 'Trebuchet MS', sans-serif" font-weight="600" font-size="54" fill="${ink}">${ch}</text>`
      // a seed planted for you: an inner groove and a seedling badge in its corner, so it reads as fixed
      + (given ? `<rect x="${x - 32}" y="${y - 32}" width="64" height="64" rx="13" fill="none" stroke="${state === "glow" ? "#a9cf86" : "#c9a76e"}" stroke-width="3"/>` + seedling(x - 30, y - 30, 1.15) : "");
  }
  // an empty soil square: a small seed dimple
  function hole(x, y) { return `<ellipse cx="${x}" cy="${y + 2}" rx="11" ry="8" fill="${SOIL.fleck}"/><path d="M${x - 9} ${y - 2}a10 7 0 0 1 18 0" stroke="#9a6c48" stroke-width="2.4" fill="none" stroke-linecap="round"/>`; }

  // ---------- the page wall: a flagstone patio with moss and clover between the stones ----------
  function wall(w, h, seed = 7) {
    const r = rngOf(seed);
    let s = `<rect width="${w}" height="${h}" fill="#7f9a4e"/>`;
    const STONE = ["#d6a982", "#d1a37b", "#dbae88", "#cfa07a"];   // close tones, so the patio stays calm behind the bed
    const cell = 104;
    for (let y = -cell / 2, row = 0; y < h + cell; y += cell * 0.86, row++) {
      for (let x = (row % 2 ? -cell / 2 : 0) - 10; x < w + cell; x += cell) {
        const cx = x + (r() - 0.5) * 14, cy = y + (r() - 0.5) * 12, n = 6 + ((r() * 3) | 0);
        let d = "";
        for (let k = 0; k < n; k++) {
          const a = (k / n) * Math.PI * 2 + r() * 0.4, rr = cell * (0.4 + r() * 0.08);
          d += `${k ? "L" : "M"}${f1(cx + Math.cos(a) * rr)} ${f1(cy + Math.sin(a) * rr * 0.9)}`;
        }
        s += `<path d="${d}Z" fill="${STONE[(r() * STONE.length) | 0]}" stroke="#b88a60" stroke-width="1.8" stroke-linejoin="round"/>`;
        if (r() < 0.4) s += `<path d="M${f1(cx - 14)} ${f1(cy + 4)}q10 -6 22 -2" stroke="#c4946a" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
      }
    }
    // clover and little daisies in the cracks
    for (let k = 0; k < Math.round((w * h) / 14000); k++) {
      const x = r() * w, y = r() * h;
      if (r() < 0.6) s += [0, 120, 240].map((a) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${a + r() * 20})"><path d="M0 0C-6 -4 -6 -12 0 -12C6 -12 6 -4 0 0Z" fill="#8cbc62" stroke="${O}" stroke-width="1.6"/></g>`).join("");
      else s += flower(x, y, 7, 1);
    }
    return s;
  }
  function ornament() {
    return `<svg viewBox="-24 -26 48 48"><g class="orn-sway">${leaf(0, 6, -150, 20, 12)}${leaf(0, 6, -30, 20, 12)}<path d="M0 6V18" ${st(3)}/>${flower(0, -6, 11, 0)}</g></svg>`;
  }

  window.ART = { U, B, O, TILE, LEAF, BLOOM, rngOf, geometry, leaf, flower, seedling, sprout, hedge, snail, firefly, bed, tile, hole, wall, ornament };
})();
