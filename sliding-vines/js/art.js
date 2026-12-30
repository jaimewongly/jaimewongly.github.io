/* Sliding Vines art: a cedar pergola with letter vines hanging from its beam, the reading frame across the middle,
 * leaves along every vine, blossoms and fireflies for the win, and the honey-stone garden wall behind the page.
 * Flat fills, one outline colour (#7a4e32), round joins, no gradients. Board units: U = 100 a slot. */
(function () {
  "use strict";
  const U = 100, P = 30, BEAM = 64, TOP = 92, BOT = 46;
  const O = "#7a4e32", CREAM = "#fbf1dc";
  const st = (w = 4) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const WOOD = { beam: "#c07f4a", beamD: "#9c6034", beamL: "#d79a62", post: "#b07142", postD: "#8e5530", inside: "#a8693d", insideL: "#b87a4a", grain: "#975c33" };
  const HEDGE = { back: "#4e7a44", leaf: "#5f8d4f", leafD: "#46703d", lat: "#a9744a", latD: "#86552f" };
  const LEAF = { c: "#6fa24f", l: "#8cbc62", d: "#4f7f37" };
  const STEM = "#4a7a33";
  const TILE = { in: CREAM, out: "#e7d6b6", ink: "#5a3a22", outInk: "#80604a", glow: "#e3f4c6", glowInk: "#2f5a26", band: "#9ccf68", bandD: "#7cb24e" };
  const BLOOM = [["#f3a0ae", "#e07688", "#ffe08a"], ["#fbe7c6", "#e9c99a", "#f3b54a"], ["#f6a56f", "#e07c47", "#ffe08a"], ["#c9a6e6", "#a07fc6", "#ffe08a"]];

  function rngOf(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const f1 = (v) => (Math.round(v * 10) / 10).toString();

  // where everything sits. slots: rows + 2 * extra; the window is slots extra .. extra + rows - 1
  function geometry(p) {
    const S = p.rows + 2 * p.extra, W = p.len * U + 2 * P, H = TOP + S * U + BOT;
    const slotY = (s) => TOP + s * U + U / 2;
    const colX = (j) => P + j * U + U / 2;
    const win = { x: P - 8, y: TOP + p.extra * U - 2, w: p.len * U + 16, h: p.rows * U + 4 };
    return { U, S, W, H, slotY, colX, win, vb: `-14 -8 ${W + 28} ${H + 14}` };
  }

  // a leaf: an almond with a lighter half and a midrib, pointing along angle a (degrees, 0 = right)
  function leaf(x, y, a, len = 30, wid = 15, col = LEAF) {
    const L = len, Wd = wid / 2;
    const d = `M0 0C${f1(L * 0.25)} ${f1(-Wd * 1.3)} ${f1(L * 0.75)} ${f1(-Wd * 1.1)} ${L} 0C${f1(L * 0.75)} ${f1(Wd * 1.1)} ${f1(L * 0.25)} ${f1(Wd * 1.3)} 0 0Z`;
    const half = `M0 0C${f1(L * 0.25)} ${f1(-Wd * 1.3)} ${f1(L * 0.75)} ${f1(-Wd * 1.1)} ${L} 0Z`;
    return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a)})"><path d="${d}" fill="${col.c}"/><path d="${half}" fill="${col.l}"/><path d="M2 0H${f1(L - 3)}" stroke="${col.d}" stroke-width="2" stroke-linecap="round"/><path d="${d}" fill="none" ${st(2.6)}/></g>`;
  }
  // an ivy leaf (three soft lobes), for the wall and the beam
  function ivy(x, y, a, k = 1, col = LEAF) {
    const d = "M0 0C-6 -4 -16 -2 -18 -10C-14 -14 -8 -13 -6 -16C-8 -22 -4 -28 0 -30C4 -28 8 -22 6 -16C8 -13 14 -14 18 -10C16 -2 6 -4 0 0Z";
    return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a)}) scale(${k})"><path d="${d}" fill="${col.c}"/><path d="M0 0C-6 -4 -16 -2 -18 -10C-14 -14 -8 -13 -6 -16C-8 -22 -4 -28 0 -30Z" fill="${col.l}"/><path d="M0 -2V-24M0 -6L-10 -11M0 -6L10 -11" stroke="${col.d}" stroke-width="1.8" stroke-linecap="round" fill="none"/><path d="${d}" fill="none" ${st(2.4 / k)}/></g>`;
  }
  // a five-petal blossom seen from the front
  function blossom(x, y, r = 12, kind = 0) {
    const [c, d, mid] = BLOOM[kind % BLOOM.length];
    let s = `<g transform="translate(${f1(x)} ${f1(y)})">`;
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * 360 - 90;
      s += `<g transform="rotate(${a})"><ellipse cx="${f1(r * 0.62)}" cy="0" rx="${f1(r * 0.62)}" ry="${f1(r * 0.46)}" fill="${c}" ${st(2.2)}/><path d="M${f1(r * 0.3)} 0H${f1(r * 0.85)}" stroke="${d}" stroke-width="1.6" stroke-linecap="round"/></g>`;
    }
    return s + `<circle r="${f1(r * 0.32)}" fill="${mid}" ${st(2)}/></g>`;
  }
  function bud(x, y, r = 7, kind = 0) {
    const [c] = BLOOM[kind % BLOOM.length];
    return `<g transform="translate(${f1(x)} ${f1(y)})"><path d="M0 ${f1(r)}C${f1(-r)} ${f1(r * 0.4)} ${f1(-r * 0.8)} ${f1(-r * 0.8)} 0 ${f1(-r * 1.3)}C${f1(r * 0.8)} ${f1(-r * 0.8)} ${f1(r)} ${f1(r * 0.4)} 0 ${f1(r)}Z" fill="${c}" ${st(2.2)}/><path d="M${f1(-r * 0.6)} ${f1(r * 0.6)}Q0 ${f1(-r * 0.1)} ${f1(r * 0.6)} ${f1(r * 0.6)}" fill="${LEAF.c}" ${st(2)}/></g>`;
  }
  // a firefly: a little beetle with a lit tail (flat yellow, no glow)
  function firefly(x, y, k = 1) {
    // a firefly seen from above: a big lemon lantern tail, small folded wings, a little dark head (no glow halo)
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${k})"><ellipse cx="0" cy="5" rx="6.5" ry="8" fill="#ffe066" ${st(2)}/><path d="M-3 6q3 3 6 0" stroke="#f3c235" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
      + `<path d="M0 -6C-6 -6 -8 0 -6 4C-3 2 -1 -2 0 -4C1 -2 3 2 6 4C8 0 6 -6 0 -6Z" fill="#a07850" ${st(1.8)}/><circle cx="0" cy="-8.5" r="3.2" fill="#5a3e28" ${st(1.4)}/><path d="M-1.6 -11L-4 -15M1.6 -11L4 -15" ${st(1.3)}/></g>`;
  }

  // ---------- the board's still parts ----------
  // the trellis back: deep green with a diagonal cedar lattice (outside the reading frame), the posts and the beam
  function back(g, p) {
    const { W, H, win } = g, y0 = BEAM - 6, y1 = H - BOT + 14;
    const id = `sv-back-${p.len}-${p.rows}-${p.extra}`;
    let s = `<defs><clipPath id="${id}"><rect x="${P - 14}" y="${y0}" width="${W - 2 * P + 28}" height="${y1 - y0}"/></clipPath></defs>`;
    s += `<rect x="${P - 14}" y="${y0}" width="${W - 2 * P + 28}" height="${y1 - y0}" fill="${HEDGE.back}"/>`;
    s += `<g clip-path="url(#${id})">`;
    // the lattice: thin cedar laths both ways
    let lat = "";
    for (let x = -H; x < W + H; x += 64) lat += `M${x} ${y0}L${x + (y1 - y0)} ${y1}M${x} ${y1}L${x + (y1 - y0)} ${y0}`;
    s += `<path d="${lat}" stroke="${HEDGE.latD}" stroke-width="9" fill="none"/><path d="${lat}" stroke="${HEDGE.lat}" stroke-width="5" fill="none"/>`;
    // a few leaves of the hedge peeking through the lattice
    const r = rngOf(p.seed + 3);
    for (let k = 0; k < Math.round(W / 26); k++) {
      const x = P - 10 + r() * (W - 2 * P + 20), yy = y0 + r() * (y1 - y0);
      if (yy > win.y - 16 && yy < win.y + win.h + 16) continue;
      s += ivy(x, yy, r() * 360, 0.55 + r() * 0.25, { c: HEDGE.leaf, l: "#6d9c5b", d: HEDGE.leafD });
    }
    s += `</g><rect x="${P - 14}" y="${y0}" width="${W - 2 * P + 28}" height="${y1 - y0}" fill="none" ${st(4)}/>`;
    // the posts left and right, standing on the ground
    for (const x of [P - 26, W - P + 4]) {
      s += `<rect x="${x}" y="${BEAM - 10}" width="22" height="${H - BEAM + 2}" rx="4" fill="${WOOD.post}" ${st(4)}/><path d="M${x + 15} ${BEAM}V${H - 12}" stroke="${WOOD.postD}" stroke-width="4" stroke-linecap="round"/>`;
    }
    return s;
  }
  // the reading frame: warm cedar boards behind the rows, a thick frame and thin rails between the rows
  function frame(g, p) {
    const { win } = g;
    let s = `<rect x="${win.x}" y="${win.y}" width="${win.w}" height="${win.h}" rx="10" fill="${WOOD.inside}"/>`;
    const r = rngOf(p.seed + 9);
    for (let k = 0; k < p.rows * 3; k++) {   // a little grain, short marks only
      const x = win.x + 14 + r() * (win.w - 60), y = win.y + 18 + r() * (win.h - 36);
      s += `<path d="M${f1(x)} ${f1(y)}q14 -3 ${f1(22 + r() * 18)} 0" stroke="${WOOD.grain}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    }
    for (let i = 1; i < p.rows; i++) { const y = win.y + 2 + i * U; s += `<path d="M${win.x + 6} ${y}H${win.x + win.w - 6}" stroke="${WOOD.insideL}" stroke-width="5" stroke-linecap="round"/><path d="M${win.x + 6} ${y + 3}H${win.x + win.w - 6}" stroke="${WOOD.grain}" stroke-width="1.6" stroke-linecap="round"/>`; }
    return s;
  }
  function frameTop(g) {
    const { win } = g;
    const r = (k) => `<rect x="${win.x - 2}" y="${win.y - 2}" width="${win.w + 4}" height="${win.h + 4}" rx="12" fill="none" ${k}/>`;
    // a flat shade over the trellis above and below the frame (only the rows inside count)
    const veil = `<path d="M${P - 14} ${BEAM}H${g.W - P + 14}V${win.y - 2}H${P - 14}Z M${P - 14} ${win.y + win.h + 2}H${g.W - P + 14}V${g.H - BOT + 14}H${P - 14}Z" fill="#2c4626" opacity="0.26"/>`;
    return veil + r(`stroke="${O}" stroke-width="22"`) + r(`stroke="${WOOD.beam}" stroke-width="14"`) + r(`stroke="${WOOD.beamL}" stroke-width="3"`)
      + [[win.x - 2, win.y - 2], [win.x + win.w + 2, win.y - 2], [win.x - 2, win.y + win.h + 2], [win.x + win.w + 2, win.y + win.h + 2]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="#e5c07a" ${st(3.6)}/>`).join("");
  }
  // the row bands that turn green when a row reads a word
  function band(g, p, i) {
    const { win } = g;
    return `<rect x="${win.x + 7}" y="${win.y + 2 + i * U + 5}" width="${win.w - 14}" height="${U - 10}" rx="16" fill="${TILE.band}" stroke="${TILE.bandD}" stroke-width="3"/>`;
  }
  // the pergola beam across the top, with ivy trailing over it
  function beam(g, p) {
    const { W } = g;
    let s = `<path d="M-10 ${BEAM - 34}H${W + 10}V${BEAM - 6}Q${W + 10} ${BEAM + 2} ${W + 2} ${BEAM + 2}H-2Q-10 ${BEAM + 2} -10 ${BEAM - 6}Z" fill="${WOOD.beam}" ${st(4)}/>`;
    s += `<path d="M-6 ${BEAM - 8}H${W + 6}" stroke="${WOOD.beamD}" stroke-width="7" stroke-linecap="round"/><path d="M0 ${BEAM - 28}H${W}" stroke="${WOOD.beamL}" stroke-width="3.4" stroke-linecap="round"/>`;
    // end caps, cut in the old pergola way
    for (const [x, sg] of [[-10, -1], [W + 10, 1]]) s += `<path d="M${x} ${BEAM - 34}q${sg * 12} 4 ${sg * 12} 16q0 10 ${-sg * 12} 18" fill="${WOOD.beamD}" ${st(4)}/>`;
    const r = rngOf(p.seed + 21);
    for (let x = 10; x < W - 10; x += 34 + r() * 26) s += ivy(x, BEAM - 30 + r() * 6, -20 + r() * 40, 0.7 + r() * 0.2);
    return s;
  }
  // the hook each vine hangs from
  function hook(x) { return `<path d="M${x} ${BEAM - 4}v10" ${st(4)}/><circle cx="${x}" cy="${BEAM + 9}" r="6" fill="none" stroke="#c99c4e" stroke-width="4"/><circle cx="${x}" cy="${BEAM + 9}" r="6" fill="none" ${st(1.4)}/>`; }

  // ---------- a vine (drawn at offset 0 position; the app moves it) ----------
  // n letters, top tile at y = top. Stem from far above (hidden under the beam) to a tendril below the last tile.
  function vine(g, p, j, letters, top) {
    const x = g.colX(j), n = letters.length, r = rngOf(p.seed * 7 + j * 131);
    const yEnd = top + (n - 1) * U + 58;
    // the stem runs up past the beam (the beam is drawn over it), so it never shows a gap as the vine slides
    const yStart = top - (p.extra + 1) * U - 40;
    let d = `M${x} ${yStart}`;
    for (let y = yStart; y < yEnd; y += 50) d += `Q${f1(x + (((y / 50) | 0) % 2 ? 7 : -7))} ${y + 25} ${x} ${Math.min(yEnd, y + 50)}`;
    let s = `<path d="${d}" fill="none" stroke="${O}" stroke-width="16" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${STEM}" stroke-width="9.5" stroke-linecap="round"/>`;
    // leaves in every gap between tiles, and a few up the stem
    for (let k = -p.extra - 1; k < n; k++) {
      const y = top + k * U + U / 2, sd = (k + j) % 2 ? 1 : -1;
      if (k >= n - 1) { s += `<path d="M${x} ${yEnd - 4}q${sd * 16} 10 ${sd * 8} 22q-8 6 ${-sd * 6} 0" fill="none" ${st(3)}/>`; s += leaf(x, yEnd - 14, sd > 0 ? 160 : 20, 26, 13); break; }
      s += leaf(x + sd * 3, y - 2, sd > 0 ? -28 + r() * 10 : 208 - r() * 10, 30, 15);
      s += leaf(x - sd * 3, y + 6, sd > 0 ? 200 - r() * 10 : -20 + r() * 10, 25, 13);
    }
    return s;
  }
  // a letter tile: state "in" (in the frame), "out" (hanging outside), "glow" (in a row that reads a word)
  function tile(x, y, ch, state = "in") {
    if (state === "out") {   // hanging outside the frame: a smaller, duller tile, so the counting rows stand out
      return `<g opacity="0.82"><rect x="${x - 32}" y="${y - 32}" width="64" height="64" rx="15" fill="${TILE.out}" ${st(3.6)}/>`
        + `<text x="${x}" y="${y + 16}" text-anchor="middle" font-family="Fredoka, 'Trebuchet MS', sans-serif" font-weight="600" font-size="44" fill="${TILE.outInk}">${ch}</text></g>`;
    }
    const fill = state === "glow" ? TILE.glow : TILE.in;
    const ink = state === "glow" ? TILE.glowInk : state === "out" ? TILE.outInk : TILE.ink;
    return `<rect x="${x - 38}" y="${y - 38}" width="76" height="76" rx="18" fill="${fill}" ${st(4)}/>`
      + `<path d="M${x - 28} ${y + 30}H${x + 28}" stroke="${state === "glow" ? "#c3e19f" : state === "out" ? "#d7c19c" : "#ead9b8"}" stroke-width="4" stroke-linecap="round"/>`
      + `<text x="${x}" y="${y + 19}" text-anchor="middle" font-family="Fredoka, 'Trebuchet MS', sans-serif" font-weight="600" font-size="54" fill="${ink}">${ch}</text>`;
  }

  // ---------- the page wall: an old honey-stone garden wall in dappled sun ----------
  // weathered blocks of mixed size and tone with chips and moss in the joints, wisteria swagged along the top,
  // ivy and roses climbing the sides, leaf-shade dappling, a flower border at the foot, and on wide screens two
  // arched openings looking out on the garden. Flat fills only; the wall stays a calm mid-tone behind the board.
  function wall(w, h, seed = 7) {
    const r = rngOf(seed);
    const MORTAR = "#b98d58", JOINT = "#a77a47";
    let s = `<rect width="${w}" height="${h}" fill="${MORTAR}"/>`;
    const STONE = ["#e2bf86", "#d9b177", "#e9cc98", "#d3a86d", "#dcb77f", "#e3b98c", "#cfae7e", "#e6c48f"];
    const MOSS = ["#7f9a4a", "#6d8a3e", "#93ad57"];
    const blocks = [];
    for (let y = -14, row = 0; y < h + 40; row++) {
      const sh = 34 + r() * 26;
      for (let x = -((row * 41) % 70) - 24; x < w + 40;) {
        const sw = (r() < 0.22 ? 40 + r() * 26 : 70 + r() * 80);
        blocks.push([x, y, sw, sh]);
        const bx = x + 2.5, by = y + 2.5, bw = sw - 5, bh = sh - 5, rad = 6 + r() * 9;
        s += `<rect x="${f1(bx)}" y="${f1(by)}" width="${f1(bw)}" height="${f1(bh)}" rx="${f1(rad)}" fill="${STONE[(r() * STONE.length) | 0]}" stroke="${JOINT}" stroke-width="2"/>`;
        // a lit upper lip on some stones, a worn shadow along the foot of others
        const k = r();
        if (k < 0.4) s += `<path d="M${f1(bx + rad)} ${f1(by + 4)}H${f1(bx + bw - rad)}" stroke="#f0d6a6" stroke-width="2.6" stroke-linecap="round"/>`;
        else if (k < 0.7) s += `<path d="M${f1(bx + rad)} ${f1(by + bh - 4)}H${f1(bx + bw - rad)}" stroke="#c79c62" stroke-width="3" stroke-linecap="round"/>`;
        // weathering: a hairline crack, a chipped corner or a few pits
        const t = r();
        if (t < 0.22) s += `<path d="M${f1(bx + bw * (0.3 + r() * 0.4))} ${f1(by + 3)}l${f1(-4 + r() * 8)} ${f1(bh * 0.35)}l${f1(6 - r() * 12)} ${f1(bh * 0.25)}" stroke="#b48650" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
        else if (t < 0.38) s += `<path d="M${f1(bx + bw - 3)} ${f1(by + bh - 14)}l-10 11h10z" fill="${MORTAR}"/>`;
        else if (t < 0.6) for (let q = 0; q < 3; q++) s += `<circle cx="${f1(bx + 8 + r() * (bw - 16))}" cy="${f1(by + 7 + r() * (bh - 14))}" r="${f1(1.4 + r() * 1.4)}" fill="#c4975c"/>`;
        x += sw;
      }
      y += sh;
    }
    // moss settled in the joints: little cushions where blocks meet
    for (const [x, y, sw, sh] of blocks) {
      if (r() < 0.2) {
        const mx = x + sw * (0.2 + r() * 0.6), my = y + sh, c = MOSS[(r() * MOSS.length) | 0], k = 0.7 + r() * 0.6;
        s += `<path d="M${f1(mx - 16 * k)} ${f1(my + 1)}q${f1(3 * k)} ${f1(-7 * k)} ${f1(8 * k)} ${f1(-5 * k)}q${f1(4 * k)} ${f1(-6 * k)} ${f1(9 * k)} ${f1(-2 * k)}q${f1(5 * k)} ${f1(-5 * k)} ${f1(9 * k)} ${f1(1 * k)}q${f1(6 * k)} ${f1(-2 * k)} ${f1(6 * k)} ${f1(6 * k)}z" fill="${c}" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>`;
        if (r() < 0.5) s += `<circle cx="${f1(mx + 2)}" cy="${f1(my - 3 * k)}" r="1.6" fill="#f3d36b"/>`;
      }
    }
    // dappled shade: soft leaf-shadow shapes thrown by the garden trees (flat, see-through)
    const LS = "M0 0C6 -10 20 -12 30 0C20 12 6 10 0 0Z";
    const dap = (x, y, k) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(r() * 360)}) scale(${f1(k)})" fill="#7d5a2f" opacity="0.12"><path d="${LS}"/><path d="${LS}" transform="rotate(120)"/><path d="${LS}" transform="rotate(240)"/><circle r="7"/></g>`;
    for (let k = 0; k < Math.round((w * h) / 16000); k++) s += dap(r() * w, r() * h, 0.8 + r() * 0.9);
    // sun spots: a few brighter coins of light
    for (let k = 0; k < Math.round((w * h) / 22000); k++) s += `<ellipse cx="${f1(r() * w)}" cy="${f1(r() * h)}" rx="${f1(8 + r() * 16)}" ry="${f1(5 + r() * 9)}" fill="#fbe3b2" opacity="0.32"/>`;

    // arched openings onto the garden (only where the screen leaves room beside the board)
    const arch = (cx, cy, aw, ah) => {
      const x0 = cx - aw / 2, x1 = cx + aw / 2, top = cy - ah / 2, bot = cy + ah / 2;
      const d = `M${f1(x0)} ${f1(bot)}V${f1(top + aw / 2)}A${f1(aw / 2)} ${f1(aw / 2)} 0 0 1 ${f1(x1)} ${f1(top + aw / 2)}V${f1(bot)}Z`;
      const id = `sv-arch-${Math.round(cx)}`;
      let o = `<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs>`;
      o += `<path d="${d}" fill="#f4dcb2" stroke="${O}" stroke-width="10" stroke-linejoin="round"/>`;
      o += `<g clip-path="url(#${id})"><rect x="${f1(x0)}" y="${f1(top)}" width="${f1(aw)}" height="${f1(ah)}" fill="#cfe3e6"/>`;
      o += `<path d="M${f1(x0 + aw * 0.15)} ${f1(top + ah * 0.28)}q10 -12 22 -4q8 -8 18 0q8 2 6 8h-46z" fill="#eef1e6"/>`;
      o += `<path d="M${f1(x0 - 4)} ${f1(top + ah * 0.62)}Q${f1(cx - aw * 0.2)} ${f1(top + ah * 0.48)} ${f1(cx + aw * 0.1)} ${f1(top + ah * 0.58)}T${f1(x1 + 4)} ${f1(top + ah * 0.55)}V${f1(bot)}H${f1(x0 - 4)}Z" fill="#9bbd6a" stroke="${O}" stroke-width="2"/>`;
      o += `<path d="M${f1(x0 - 4)} ${f1(top + ah * 0.78)}Q${f1(cx)} ${f1(top + ah * 0.68)} ${f1(x1 + 4)} ${f1(top + ah * 0.76)}V${f1(bot)}H${f1(x0 - 4)}Z" fill="#7fa456" stroke="${O}" stroke-width="2"/>`;
      for (let k = 0; k < 3; k++) { const tx = x0 + aw * (0.2 + k * 0.3), ty = top + ah * (0.6 + (k % 2) * 0.05); o += `<path d="M${f1(tx)} ${f1(ty + 14)}V${f1(ty)}" stroke="#8a5a36" stroke-width="4" stroke-linecap="round"/><circle cx="${f1(tx)}" cy="${f1(ty - 6)}" r="${f1(12 + (k % 2) * 4)}" fill="${k === 1 ? "#f3b8c4" : "#6f9a4a"}" stroke="${O}" stroke-width="2"/>`; }
      for (let k = 0; k < 6; k++) o += `<circle cx="${f1(x0 + r() * aw)}" cy="${f1(top + ah * (0.82 + r() * 0.14))}" r="3" fill="${["#f3a0ae", "#ffe08a", "#c9a6e6"][k % 3]}" stroke="${O}" stroke-width="1.2"/>`;
      o += `</g><path d="${d}" fill="none" stroke="#d9b07a" stroke-width="5" stroke-linejoin="round"/>`;
      // the keystone and a sill
      o += `<path d="M${f1(cx - 10)} ${f1(top - 6)}h20l-4 18h-12z" fill="#e9cc98" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`;
      o += `<rect x="${f1(x0 - 12)}" y="${f1(bot - 2)}" width="${f1(aw + 24)}" height="14" rx="5" fill="#e2bf86" stroke="${O}" stroke-width="2.6"/>`;
      // a pot of lavender on the sill
      o += `<path d="M${f1(cx - 12)} ${f1(bot - 2)}l3 -18h18l3 18z" fill="#c9774a" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>`;
      for (let k = -2; k <= 2; k++) o += `<path d="M${f1(cx + k * 4)} ${f1(bot - 20)}q${f1(k * 2)} -12 ${f1(k * 3)} -22" stroke="#6d8a3e" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="${f1(cx + k * 7)}" cy="${f1(bot - 40 + Math.abs(k) * 3)}" rx="3" ry="7" fill="#a98bd6" stroke="${O}" stroke-width="1.2"/>`;
      return o;
    };
    if (w >= 700) {   // the board is a tall narrow trellis, so wide screens leave room at the sides
      const side = (w - Math.min(w * 0.5, h * 0.4)) / 2;
      if (side >= 160) { const aw = Math.min(150, side * 0.55), ah = aw * 1.55; s += arch(side / 2, h * 0.42, aw, ah) + arch(w - side / 2, h * 0.6, aw, ah); }
    }

    // ivy trailing down from the top corners and climbing up from the bottom, with a few roses
    const trail = (x0, y0, dx, dy, n) => {
      let d = `M${x0} ${y0}`, x = x0, y = y0, out = "";
      for (let k = 0; k < n; k++) { const nx = x + dx * (0.7 + r() * 0.6), ny = y + dy * (0.7 + r() * 0.6); d += `Q${f1(x + (r() - 0.5) * 50)} ${f1((y + ny) / 2)} ${f1(nx)} ${f1(ny)}`; x = nx; y = ny; }
      out += `<path d="${d}" fill="none" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#6d8e3e" stroke-width="3.4" stroke-linecap="round"/>`;
      x = x0; y = y0;
      for (let k = 0; k < n * 3; k++) {
        const t = k / (n * 3);
        const lx = x0 + dx * n * t + (r() - 0.5) * 36, ly = y0 + dy * n * t + (r() - 0.5) * 20;
        out += ivy(lx, ly, r() * 360, 0.8 + r() * 0.4);
        if (r() < 0.22) out += blossom(lx + 10, ly - 6, 10, 0);
      }
      return out;
    };
    // wisteria swagged along the top: a twisting woody vine with hanging lilac clusters
    const wis = (x, y, len, k) => {
      let o = "";
      for (let i = 0; i < 7; i++) {
        const t = i / 6, yy = y + t * len, rr = (1 - t * 0.6) * 7 * k;
        o += `<circle cx="${f1(x + Math.sin(i * 1.7) * 3 * k)}" cy="${f1(yy)}" r="${f1(rr)}" fill="${i % 2 ? "#c3a6e3" : "#a98bd6"}" stroke="${O}" stroke-width="1.4"/>`;
      }
      return `<path d="M${f1(x)} ${f1(y - 8)}V${f1(y)}" stroke="#6d5a3a" stroke-width="2.4"/>` + o;
    };
    let sw = `M-20 ${f1(18 + r() * 10)}`, wx = -20, hang = [];
    while (wx < w + 20) { const nx = wx + 70 + r() * 60, ny = 14 + r() * 26; sw += `Q${f1((wx + nx) / 2)} ${f1(ny + 30)} ${f1(nx)} ${f1(ny)}`; hang.push([(wx + nx) / 2, ny + 22]); wx = nx; }
    s += `<path d="${sw}" fill="none" stroke="${O}" stroke-width="9" stroke-linecap="round"/><path d="${sw}" fill="none" stroke="#8a6a44" stroke-width="5" stroke-linecap="round"/>`;
    for (const [hx, hy] of hang) {
      s += ivy(hx - 16, hy - 8, 200 + r() * 40, 0.65) + ivy(hx + 18, hy - 10, 140 - r() * 40, 0.6);
      for (let q = -1; q <= 1; q++) s += wis(hx + q * 16 + (r() - 0.5) * 6, hy + 4 + Math.abs(q) * -4, 34 + r() * 26, 0.85 + r() * 0.3);
    }
    s += trail(-14, -10, 12, 80, Math.ceil(h / 160));
    s += trail(w + 14, -10, -12, 84, Math.ceil(h / 200));
    s += trail(10, h + 10, 14, -70, 3);
    s += trail(w - 10, h + 10, -14, -70, 3);

    // a flower border at the foot of the wall: a soil strip with clumps of lavender, daisies and pinks
    const fy = h - Math.min(64, h * 0.075);
    s += `<path d="M-10 ${fy}Q${f1(w * 0.25)} ${fy - 8} ${f1(w * 0.5)} ${fy - 2}T${w + 10} ${fy - 4}V${h + 10}H-10Z" fill="#8a5d3a" stroke="${O}" stroke-width="3"/>`;
    for (let x = 6; x < w; x += 26 + r() * 22) {
      const kind = (r() * 3) | 0, by = fy + 2 + r() * 6;
      s += `<path d="M${f1(x - 14)} ${f1(by)}q5 -26 14 -28q9 2 14 28z" fill="#6f9a4a" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/><path d="M${f1(x)} ${f1(by - 2)}V${f1(by - 22)}" stroke="#4f7f37" stroke-width="2" stroke-linecap="round"/>`;
      if (kind === 0) for (let q = -1; q <= 1; q++) s += `<ellipse cx="${f1(x + q * 7)}" cy="${f1(by - 34 + Math.abs(q) * 5)}" rx="3.6" ry="10" fill="#a98bd6" stroke="${O}" stroke-width="1.3"/>`;
      else { s += blossom(x - 4, by - 28, 8, kind === 1 ? 1 : 0); if (r() < 0.6) s += blossom(x + 8, by - 18, 6.5, kind === 1 ? 0 : 2); }
    }
    return s;
  }

  // the title plate's ornament: a little sprig of the vine with a bud
  function ornament() {
    return `<svg viewBox="-24 -8 48 64"><g class="orn-sway"><path d="M0 -4C6 10 -6 22 0 36C4 44 2 50 -2 54" fill="none" ${st(6)}/><path d="M0 -4C6 10 -6 22 0 36C4 44 2 50 -2 54" fill="none" stroke="${STEM}" stroke-width="3" stroke-linecap="round"/>${leaf(1, 12, -30, 22, 12)}${leaf(-1, 26, 205, 22, 12)}${leaf(1, 40, -25, 18, 10)}${bud(-2, 56, 6, 0)}</g></svg>`;
  }
  // a small picture of a vine, for How to play and the win card when no plant can be drawn
  function vineThumb(letters, glow = false) {
    const g = { colX: () => 50, extra: 1 };
    const pseudo = { seed: 3, extra: 1 };
    let s = vine(g, pseudo, 0, letters.split(""), 70);
    letters.split("").forEach((ch, k) => { s += tile(50, 70 + k * U, ch, glow ? "glow" : "in"); });
    return s;
  }

  window.ART = { U, P, BEAM, TOP, O, TILE, LEAF, STEM, rngOf, geometry, leaf, ivy, blossom, bud, firefly, back, frame, frameTop, band, beam, hook, vine, tile, wall, ornament, vineThumb };
})();
