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
      + (given ? `<rect x="${x - 32}" y="${y - 32}" width="64" height="64" rx="13" fill="none" stroke="${state === "glow" ? "#a9cf86" : "#c9a76e"}" stroke-width="3"/>` + seedling(x - 29, y - 29, 1.4) : "");
  }
  // an empty soil square: a small seed dimple
  function hole(x, y) { return `<ellipse cx="${x}" cy="${y + 2}" rx="11" ry="8" fill="${SOIL.fleck}"/><path d="M${x - 9} ${y - 2}a10 7 0 0 1 18 0" stroke="#9a6c48" stroke-width="2.4" fill="none" stroke-linecap="round"/>`; }

  // ---------- the page wall: a flagstone patio in a garden, seen from above ----------
  // mixed warm flagstones with speckles and worn edges, moss and creeping thyme in the cracks, clover and daisies,
  // fallen petals, terracotta pots round the edges and a lush flower bed along the foot. The stones keep close tones
  // so the patio stays calmer than the bed.
  function wall(w, h, seed = 7) {
    const r = rngOf(seed);
    let s = `<rect width="${w}" height="${h}" fill="#7f9a4e"/>`;
    const STONE = ["#d6a982", "#d1a37b", "#dbae88", "#cfa07a", "#d8b08e", "#cba383", "#dfb48c"];
    const cell = 104, stones = [];
    for (let y = -cell / 2, row = 0; y < h + cell; y += cell * 0.86, row++) {
      for (let x = (row % 2 ? -cell / 2 : 0) - 10; x < w + cell; x += cell) {
        const cx = x + (r() - 0.5) * 14, cy = y + (r() - 0.5) * 12, n = 6 + ((r() * 3) | 0), k = 0.4 + r() * 0.08;
        let d = "", pts = [];
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + r() * 0.4, rr = cell * (k + r() * 0.06);
          pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.9]);
        }
        pts.forEach(([px, py], i) => { d += `${i ? "L" : "M"}${f1(px)} ${f1(py)}`; });
        stones.push([cx, cy, pts]);
        s += `<path d="${d}Z" fill="${STONE[(r() * STONE.length) | 0]}" stroke="#a87c55" stroke-width="2.2" stroke-linejoin="round"/>`;
        // a lighter worn top face inset in the stone, so each flag has a little thickness
        let d2 = "";
        pts.forEach(([px, py], i) => { d2 += `${i ? "L" : "M"}${f1(cx + (px - cx) * 0.8 - 2)} ${f1(cy + (py - cy) * 0.8 - 3)}`; });
        if (r() < 0.55) s += `<path d="${d2}Z" fill="#e2bb94" opacity="0.55"/>`;
        // speckles, a crack or a worn dip
        const t = r();
        for (let q = 0; q < 4; q++) s += `<circle cx="${f1(cx + (r() - 0.5) * 60)}" cy="${f1(cy + (r() - 0.5) * 50)}" r="${f1(1.2 + r() * 1.4)}" fill="#b98c63"/>`;
        if (t < 0.3) s += `<path d="M${f1(cx - 18)} ${f1(cy + 6)}l10 -6l8 4l12 -8" stroke="#b0835a" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
        else if (t < 0.5) s += `<path d="M${f1(cx - 14)} ${f1(cy + 4)}q10 -6 22 -2" stroke="#c4946a" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
      }
    }
    // moss cushions and creeping thyme tucked against stone edges
    for (const [cx, cy, pts] of stones) {
      if (r() < 0.45) {
        const [px, py] = pts[(r() * pts.length) | 0], mx = px + (px - cx) * 0.08, my = py + (py - cy) * 0.08, k = 0.7 + r() * 0.6;
        s += `<path transform="translate(${f1(mx)} ${f1(my)}) scale(${f1(k)})" d="M-14 2q-2 -9 6 -10q2 -7 10 -5q7 -4 11 3q7 1 5 9q2 6 -5 8q-5 5 -12 2q-8 3 -12 -2q-6 -1 -3 -5z" fill="${r() < 0.5 ? "#6f8f3e" : "#89a94e"}" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/>`;
        if (r() < 0.5) for (let q = 0; q < 4; q++) s += `<circle cx="${f1(mx + (r() - 0.5) * 18 * k)}" cy="${f1(my + (r() - 0.5) * 12 * k)}" r="2" fill="${r() < 0.5 ? "#d6a6e0" : "#f6e3a0"}"/>`;
      }
    }
    // clover, little daisies and fallen petals between the stones
    for (let k = 0; k < Math.round((w * h) / 11000); k++) {
      const x = r() * w, y = r() * h, t = r();
      if (t < 0.5) s += [0, 120, 240].map((a) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${a + r() * 20})"><path d="M0 0C-6 -4 -6 -12 0 -12C6 -12 6 -4 0 0Z" fill="#8cbc62" stroke="${O}" stroke-width="1.6"/></g>`).join("");
      else if (t < 0.75) s += flower(x, y, 7, r() < 0.7 ? 1 : 4);
      else s += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="5" ry="3" transform="rotate(${f1(r() * 180)} ${f1(x)} ${f1(y)})" fill="${r() < 0.5 ? "#f3a0ae" : "#fbe7c6"}" stroke="${O}" stroke-width="1.2"/>`;
    }
    // terracotta pots, seen from above: a rim, dark soil and a plant
    const pot = (x, y, k, kind) => {
      let o = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(k)})"><ellipse cx="3" cy="5" rx="34" ry="32" fill="#5a3e2a" opacity="0.16"/><circle r="32" fill="#c9774a" stroke="${O}" stroke-width="3"/><circle r="25" fill="#6e4a30" stroke="#a85f38" stroke-width="3"/><path d="M-24 -14a28 28 0 0 1 20 -16" stroke="#e09a6c" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
      if (kind === 0) { for (let i = 0; i < 6; i++) o += leaf(0, 0, i * 60 + 15, 24, 13); o += flower(0, 0, 11, 0) + flower(10, 8, 8, 2); }
      else if (kind === 1) { for (let i = 0; i < 8; i++) o += `<g transform="rotate(${i * 45})"><path d="M0 0C-4 -8 -3 -18 0 -24C3 -18 4 -8 0 0Z" fill="#8aa66a" stroke="${O}" stroke-width="1.6"/></g>`; o += `<circle r="5" fill="#a98bd6" stroke="${O}" stroke-width="1.4"/>`; for (let i = 0; i < 5; i++) o += `<circle cx="${f1(Math.cos(i * 1.3) * 14)}" cy="${f1(Math.sin(i * 1.3) * 14)}" r="3.4" fill="#a98bd6" stroke="${O}" stroke-width="1.2"/>`; }
      else { for (let i = 0; i < 5; i++) o += leaf(0, 0, i * 72 - 10, 22, 14, { c: "#5f8d4f", l: "#7aa865", d: "#46703d" }); o += flower(0, 0, 12, 4, 8); }
      return o + `</g>`;
    };
    const pk = Math.max(0.95, Math.min(1.25, w / 480));
    s += pot(26 * pk, h * 0.22, pk, 0) + pot(w - 30 * pk, h * 0.25, pk * 0.85, 1);
    if (w > 600) s += pot(w * 0.08, h * 0.55, pk, 2) + pot(w * 0.92, h * 0.5, pk, 0) + pot(w * 0.12, h * 0.8, pk * 0.8, 1) + pot(w * 0.88, h * 0.82, pk * 0.85, 2);
    // big leafy clumps spilling in from the sides (hosta and fern, seen from above), half off the screen
    const clump = (x, y, k, fern) => {
      let o = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(k)})">`;
      const col = fern ? { c: "#6c9a48", l: "#86b45c", d: "#4f7f37" } : { c: "#5f8d4f", l: "#7fae62", d: "#46703d" };
      for (let i = 0; i < 9; i++) o += leaf(0, 0, i * 40 + r() * 16, fern ? 46 : 40, fern ? 14 : 26, col);
      return o + `</g>`;
    };
    for (let y = h * 0.3 + r() * 40, i = 0; y < h * 0.85; y += 170 + r() * 90, i++) s += clump(i % 2 ? w + 6 : -6, y, pk * (0.85 + r() * 0.3), i % 3 === 1) + clump(i % 2 ? -8 : w + 8, y + 80, pk * (0.75 + r() * 0.3), i % 3 !== 1);
    // the flower bed along the foot: a soil edge with leafy clumps and blooms, seen from above
    const fy = h - Math.min(96, h * 0.11);
    let edge = `M-10 ${f1(fy)}`;
    for (let x = -10; x < w + 30; x += 30) edge += `Q${f1(x + 15)} ${f1(fy - 10 - r() * 6)} ${f1(x + 30)} ${f1(fy)}`;
    s += `<path d="${edge}V${h + 10}H-10Z" fill="#6e4a30" stroke="${O}" stroke-width="3"/>`;
    for (let x = 4; x < w + 10; x += 22 + r() * 16) {
      const y = fy + 10 + r() * 22, kind = (r() * 5) | 0;
      for (let i = 0; i < 4; i++) s += leaf(x, y, i * 90 + r() * 40, 20 + r() * 6, 12);
      if (kind < 4) s += flower(x + (r() - 0.5) * 6, y - 2, 9 + r() * 3, kind === 3 ? 3 : kind);
    }
    return s;
  }
  function ornament() {
    return `<svg viewBox="-24 -26 48 48"><g class="orn-sway">${leaf(0, 6, -150, 20, 12)}${leaf(0, 6, -30, 20, 12)}<path d="M0 6V18" ${st(3)}/>${flower(0, -6, 11, 0)}</g></svg>`;
  }

  window.ART = { U, B, O, TILE, LEAF, BLOOM, rngOf, geometry, leaf, flower, seedling, sprout, hedge, snail, firefly, bed, tile, hole, wall, ornament };
})();
