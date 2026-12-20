// All art is drawn in code as small SVGs (original, no outside assets).
// House style: flat retro chibi. Flat fills, one thick warm-brown outline (#7a4e32),
// dot eyes, pink cheeks, no gradients.
window.ART = (() => {
  const O = "#7a4e32";            // the one outline colour
  const BLUSH = "#ffb0c0";
  const WATER = "#8fdde6";        // flat aqua
  const WATER_LINE = "#3fa9ba";   // wavy surface line
  const CREST = "#d4f6f8";        // thin pale crest just under the surface line
  const GLASS = "#f6fbfa";        // empty tank cell
  const GLASS_TINTS = ["#eef8f6", "#f7f2fb", "#fdf5e8", "#f0f6e9", "#eaf3fb"];
  const GRID = "#d6e6e3";         // thin lines inside a tank
  const AIR = "#c6a58c";
  const RIM = "#fbfefe";          // glass rim inside the walls          // the little "air" cross

  const FISH = {
    coral:  { body: "#ff9f8a", belly: "#ffd6c8", fin: "#ff7f6e" },
    sunny:  { body: "#ffd36b", belly: "#fff0bf", fin: "#f7b43d" },
    lilac:  { body: "#c9b0ee", belly: "#ece2fb", fin: "#a98ad9" },
    mint:   { body: "#9fe0c0", belly: "#ddf6e8", fin: "#6cc79d" },
  };

  // A round chibi fish facing right. mood: "happy" (dot eyes) or "joy" (closed-eye smiles).
  const fish = (name = "coral", mood = "happy", extra = "") => {
    const c = FISH[name] || FISH.coral;
    const eyes = mood === "joy"
      ? `<path d="M25.2 18 C26.2 16 28.8 16 29.8 18" fill="none" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/>`
      : `<circle cx="27.2" cy="17.2" r="2" fill="${O}"/>`;
    return `
<svg viewBox="0 0 40 40" ${extra} aria-hidden="true">
 <g class="f-all">
 <g stroke="${O}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
  <path class="f-tail" d="M13 20.5 C9 14.5 5.5 12 3 13 C4.2 17.4 4.2 23.6 3 28 C5.5 29 9 26.5 13 20.5 Z" fill="${c.fin}"/>
  <path d="M16.5 10.5 C17 5.5 22.5 3.4 27.5 5.6 C26 6.6 25 8 24.6 9.4 Z" fill="${c.fin}"/>
  <path d="M10.5 20.5 C10.5 12.5 16.5 7.5 24 7.5 C31.5 7.5 37 13 37 20.5 C37 27.5 31.5 33 24 33 C16.5 33 10.5 28.5 10.5 20.5 Z" fill="${c.body}"/>
 </g>
 <path d="M12.2 24 C15.5 22.2 21 23.2 24.5 25.4 C28 27.6 32.5 27.6 35.4 25.6 C33.2 30.2 29 32.6 24 32.6 C18.6 32.6 14.2 29.4 12.2 24 Z" fill="${c.belly}"/>
 <path class="f-fin" d="M20.5 22 C18.6 20.4 15.4 21 14.4 24.6 C17.2 25.6 19.8 24.6 20.5 22 Z" fill="${c.fin}" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/>
 <ellipse cx="29.4" cy="22.4" rx="2.7" ry="1.7" fill="${BLUSH}"/>
 ${eyes}
 <path d="M33.4 19.6 C34.2 20.8 35.4 20.8 36 19.8" fill="none" stroke="${O}" stroke-width="1.5" stroke-linecap="round"/>
 </g>
</svg>`;
  };

  const bubble = (extra = "") => `
<svg viewBox="0 0 20 20" ${extra} aria-hidden="true">
 <circle cx="10" cy="10" r="7.5" fill="#eafcfd" stroke="${O}" stroke-width="1.6"/>
 <path d="M6.4 8.6 C6.8 6.8 8 5.8 9.6 5.6" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>
</svg>`;

  // ---- the board ----
  // regions: 2D array of tank ids. water: 2D array 1 = water, -1 = air mark, 0 = empty.
  // opts: { S, clues: {rows, cols}, rowState, colState, tints, showClues, fish: [{r,c,name,flip}] }
  const wavePath = (x0, x1, y, S) => {
    // continuous wave: two bumps per cell, phase from absolute x
    const step = S / 4, amp = S * 0.045;
    let d = `M${x0} ${y}`;
    for (let x = x0, k = Math.round(x0 / step); x < x1 - 0.01; x += step, k++) {
      const up = k % 2 === 0 ? -amp : amp;
      d += ` Q${x + step / 2} ${y + up * 2} ${x + step} ${y}`;
    }
    return d;
  };

  function board(regions, water, opts = {}) {
    const S = opts.S || 50, R = regions.length, C = regions[0].length;
    const showClues = opts.showClues !== false;
    const big = !!opts.bigClues;
    const pad = showClues ? S * (big ? 1.0 : 0.9) : 0;
    const W = pad + C * S, H = pad + R * S;
    const ox = pad, oy = pad;
    const tank = (r, c) => (r < 0 || c < 0 || r >= R || c >= C) ? -1 : regions[r][c];
    const isW = (r, c) => r >= 0 && c >= 0 && r < R && c < C && water[r][c] === 1;
    let s = "";

    // tank colouring (greedy, so neighbouring tanks get different tints)
    let tintOf = {};
    if (opts.tints) {
      const ids = [...new Set(regions.flat())];
      const nb = {};
      ids.forEach(i => nb[i] = new Set());
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        if (c + 1 < C && regions[r][c] !== regions[r][c + 1]) { nb[regions[r][c]].add(regions[r][c + 1]); nb[regions[r][c + 1]].add(regions[r][c]); }
        if (r + 1 < R && regions[r][c] !== regions[r + 1][c]) { nb[regions[r][c]].add(regions[r + 1][c]); nb[regions[r + 1][c]].add(regions[r][c]); }
      }
      ids.forEach(i => {
        const used = new Set([...nb[i]].map(j => tintOf[j]));
        let k = 0; while (used.has(k)) k++;
        tintOf[i] = k;
      });
    }

    // glass (one rect per square, tagged with its tank for hover highlights)
    s += `<rect x="${ox}" y="${oy}" width="${C * S}" height="${R * S}" fill="${GLASS}"/>`;
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++)
      s += `<rect class="g" data-t="${regions[r][c]}" x="${ox + c * S}" y="${oy + r * S}" width="${S + .5}" height="${S + .5}" fill="${opts.tints ? GLASS_TINTS[tintOf[regions[r][c]] % GLASS_TINTS.length] : GLASS}"/>`;

    // water: one group per square so it can rise or drain on its own
    const rise = opts.rise || {};
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      if (!isW(r, c)) continue;
      const x = ox + c * S, y = oy + r * S;
      const open = tank(r - 1, c) === regions[r][c] && !isW(r - 1, c);
      const d = rise[r + "," + c];
      s += `<g class="wc${d !== undefined ? " rise" : ""}"${d !== undefined ? ` style="animation-delay:${d}ms"` : ""}>`;
      if (open) {
        const top = y + S * 0.2;
        const w = wavePath(x - S * 0.25, x + S * 1.25, top, S);
        const body = wavePath(x, x + S, top, S);
        s += `<path d="${body} L${x + S} ${y + S + .5} L${x} ${y + S + .5} Z" fill="${WATER}"/>`;
        s += `<svg x="${x}" y="${y}" width="${S}" height="${S}" viewBox="${x} ${y} ${S} ${S}" overflow="hidden"><g class="wave">` +
          `<path d="${w}" transform="translate(0 ${S * 0.07})" fill="none" stroke="${CREST}" stroke-width="${S * 0.05}" stroke-linecap="round"/>` +
          `<path d="${w}" fill="none" stroke="${WATER_LINE}" stroke-width="${S * 0.05}" stroke-linecap="round"/></g></svg>`;
      } else {
        s += `<rect x="${x}" y="${y}" width="${S + .5}" height="${S + .5}" fill="${WATER}"/>`;
      }
      s += `</g>`;
    }
    (opts.drain || []).forEach(([r, c]) => {
      s += `<rect class="wc drain" x="${ox + c * S}" y="${oy + r * S}" width="${S + .5}" height="${S + .5}" fill="${WATER}"/>`;
    });

    // thin lines inside tanks
    let thin = "";
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const x = ox + c * S, y = oy + r * S;
      if (c + 1 < C && regions[r][c] === regions[r][c + 1]) {
        const col = isW(r, c) && isW(r, c + 1) ? "rgba(255,255,255,.45)" : GRID;
        thin += `<path d="M${x + S} ${y + 4} V${y + S - 4}" stroke="${col}"/>`;
      }
      if (r + 1 < R && regions[r][c] === regions[r + 1][c]) {
        const col = isW(r, c) && isW(r + 1, c) ? "rgba(255,255,255,.45)" : GRID;
        if (!(isW(r + 1, c) && !isW(r, c)))  // the wave already marks a surface
          thin += `<path d="M${x + 4} ${y + S} H${x + S - 4}" stroke="${col}"/>`;
      }
    }
    s += `<g stroke-width="${S * 0.03}" stroke-linecap="round" stroke-dasharray="${S * 0.08} ${S * 0.08}">${thin}</g>`;

    // air marks
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (water[r][c] === -1) {
      const cx = ox + c * S + S / 2, cy = oy + r * S + S / 2, a = S * 0.11;
      s += `<path d="M${cx - a} ${cy - a} L${cx + a} ${cy + a} M${cx + a} ${cy - a} L${cx - a} ${cy + a}" stroke="${AIR}" stroke-width="${S * 0.065}" stroke-linecap="round"/>`;
    }

    // a pouring stream (how-to / animation frames): {c, to} = column, row of the surface
    if (opts.pour) {
      s += `<g class="pour">`;
      const x = ox + opts.pour.c * S + S / 2, y1 = oy + opts.pour.to * S + S * 0.22;
      const y0 = Math.min(oy + (opts.pour.from || 0) * S - S * 0.35, y1 - S * 0.9);
      s += `<path d="M${x} ${y0} V${y1}" stroke="${WATER}" stroke-width="${S * 0.22}" stroke-linecap="round"/>`;
      s += `<path d="M${x - S * 0.02} ${y0 + S * 0.15} V${y1 - S * 0.15}" stroke="#ffffff" stroke-width="${S * 0.035}" stroke-linecap="round" stroke-dasharray="${S*0.12} ${S*0.14}"/>`;
      s += `</g>`;
    }

    // fish (win moment / decoration)
    (opts.fish || []).forEach(f => {
      const fx = ox + f.c * S + S * 0.06, fy = oy + f.r * S + S * 0.08, fs = S * 0.88;
      s += `<g transform="translate(${fx + (f.flip ? fs : 0)} ${fy}) scale(${(f.flip ? -1 : 1) * fs / 40} ${fs / 40})">${fish(f.name, f.mood).replace(/<\/?svg[^>]*>/g, "")}</g>`;
    });
    (opts.bubbles || []).forEach(b => {
      const bs = S * (b.size || 0.3);
      s += `<g transform="translate(${ox + b.x * S - bs / 2} ${oy + b.y * S - bs / 2}) scale(${bs / 20})">${bubble().replace(/<\/?svg[^>]*>/g, "")}</g>`;
    });

    // tank walls: every edge between different tanks, plus the outside
    let walls = "";
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const x = ox + c * S, y = oy + r * S, t = regions[r][c];
      if (tank(r, c + 1) !== t && c + 1 < C) walls += `M${x + S} ${y} V${y + S} `;
      if (tank(r + 1, c) !== t && r + 1 < R) walls += `M${x} ${y + S} H${x + S} `;
    }
    const bw = S * (opts.wall || 0.085);
    // a pale glass rim along every wall, so each tank's water reads as its own body
    const rim = bw + S * (opts.rim ?? 0.09);
    s += `<path d="${walls}" stroke="${RIM}" stroke-width="${rim}" stroke-linecap="round" fill="none"/>`;
    s += `<rect x="${ox}" y="${oy}" width="${C * S}" height="${R * S}" rx="${S * 0.14}" fill="none" stroke="${RIM}" stroke-width="${rim}"/>`;
    s += `<path d="${walls}" stroke="${O}" stroke-width="${bw}" stroke-linecap="round" fill="none"/>`;
    s += `<rect x="${ox}" y="${oy}" width="${C * S}" height="${R * S}" rx="${S * 0.14}" fill="none" stroke="${O}" stroke-width="${bw * 1.25}"/>`;

    // clues
    if (showClues && opts.clues) {
      const pop = opts.pop || new Set();
      const pill = (cx, cy, n, st, key) => {
        const fill = st === "ok" ? "#dff3d4" : st === "over" ? "#ffe1e1" : "#fff6e6";
        const ink = st === "ok" ? "#3f8f3d" : st === "over" ? "#d9605e" : O;
        const ring = st === "ok" ? "#8fcf7d" : st === "over" ? "#f2a3a1" : "#ecd8bd";
        const r = S * (big ? 0.45 : 0.33);
        return `<g class="clue${pop.has(key) ? " pop" : ""}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${ring}" stroke-width="${S * 0.04}"/>` +
          `<text x="${cx}" y="${cy + S * (big ? 0.18 : 0.13)}" text-anchor="middle" font-family="Fredoka, Trebuchet MS, sans-serif" font-weight="600" font-size="${S * (big ? 0.54 : 0.38)}" fill="${ink}">${n}</text></g>`;
      };
      opts.clues.cols.forEach((n, c) => s += pill(ox + c * S + S / 2, pad * 0.48, n, (opts.colState || [])[c], "c" + c));
      opts.clues.rows.forEach((n, r) => s += pill(pad * 0.48, oy + r * S + S / 2, n, (opts.rowState || [])[r], "r" + r));
    }

    s += `<g class="fishlayer"></g>`;
    return `<svg viewBox="${-S * 0.12} ${-S * 0.12} ${W + S * 0.24} ${H + S * 0.24}" class="board-svg" data-ox="${ox}" data-oy="${oy}" data-s="${S}">${s}</svg>`;
  }

  const inner = svg => svg.replace(/<\/?svg[^>]*>/g, "");
  const soundIcon = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>${on
    ? '<path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>'
    : '<path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}</svg>`;
  return { soundIcon, inner, fish, bubble, board, wavePath, FISH, O, WATER, WATER_LINE };
})();
