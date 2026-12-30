// All art is drawn in code as small SVGs (original, no outside assets).
// House style: flat retro chibi. Flat fills, one thick warm-brown outline (#7a4e32),
// dot eyes, pink cheeks, no gradients.
window.ART = (() => {
  const O = "#7a4e32";            // the one outline colour
  const BLUSH = "#ffb0c0";
  // (glow-up 2, 2026-12-30) out of the pale palette: deep, clear aquarium water, one flat colour (no gradient)
  const WATER = "#45b3c8";        // flat deep aqua
  const WATER_LINE = "#1f6f80";   // wavy surface line
  const CREST = "#a6e6ee";        // thin pale crest just under the surface line
  const GLASS = "#9dd4c4";        // empty tank cell
  // clear aquarium glass, tinted tank to tank, well apart from the water
  const GLASS_TINTS = ["#9dd4c4", "#c8c1e4", "#c4d98e", "#b4d0ea", "#e8cf8c"];
  const LIGHT = "#8fdbe6";        // the light patterns on the water when the tank lights come on (the win)
  const GRAVEL = ["#e8806a", "#4fa8d0", "#f7d98a", "#9a80d8", "#c99a68", "#5fc48a"];
  let boardN = 0;
  const GRID = "#7aa29e";         // thin lines inside a tank
  const AIR = "#a8743f";          // the little "air" cross
  const SAND = "#e8c98a";         // the strip of sand along every tank's floor
  const SAND_LINE = "#d9a95a";
  const WEED = "#4fbf86", WEED_2 = "#2f9f6a";
  const WOOD = "#c98a4f", WOOD_DARK = "#a8743f";   // the oak frame round all the tanks
  const CAB = "#2d7480", CAB_LITE = "#3f8a96";   // the painted aquarium cabinet the tanks stand in (deep sea teal)
  const BUBBLE = "#bfeef3";
  const GLINT = "#f4fbfb";        // glass glints (never pure white)
  const RIM = "#eef8f7";          // glass rim inside the walls

  const FISH = {
    coral:  { body: "#ff8466", belly: "#ffd0bf", fin: "#f2604c", ray: "#c9443a" },
    sunny:  { body: "#ffc53a", belly: "#ffeeb0", fin: "#f29d1c", ray: "#c97d0c" },
    lilac:  { body: "#b28cec", belly: "#e6d9fb", fin: "#9068d8", ray: "#6e4bb8" },
    mint:   { body: "#5fd29c", belly: "#cdf2de", fin: "#2fb47a", ray: "#1f8e5e" },
  };

  // A round chibi fantail fish facing right, on Double Bubble's Goldfish shape (round egg body, double
  // flowing tail, tall back fin, side and lower fins). Drawn in a 100-unit box, scaled into 40x40.
  // mood: "happy" (dot eye, smile below) or "joy" (closed-eye arc).
  const F_BODY = "M30 54 C30 39 44 31 58 31 C72 31 82 41 82 54 C82 67 72 76 58 76 C44 76 30 69 30 54 Z";
  const F_TAIL = "M34 51 C26 38 16 32 6 34 C8 41 12 45 17 48 C11 50 9 54 10 58 C14 57 18 57 21 58 C15 63 11 69 8 76 C18 78 28 70 34 58 Z";
  const F_BACK = "M64 34 C62 23 53 16 42 15 C44 22 43 30 40 37 Z";
  const F_LOW = "M52 74 C50 81 45 85 38 86 C40 82 40 78 41 73 Z";
  const F_SIDE = "M60 63 C58 71 51 74 49 70 C52 66 56 64 60 63 Z";
  const F_BELLY = "M33.5 63 Q56 74 79.5 61.5 C77 70 68.5 75.5 58 75.5 C46.5 75.5 37 70.5 33.5 63 Z";
  const fp = (d, fill, sw = 5) => `<path d="${d}" fill="${fill}" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const fr = (d, col) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="2.3" stroke-linecap="round"/>`;
  const fish = (name = "coral", mood = "happy", extra = "") => {
    const c = FISH[name] || FISH.coral;
    const eye = mood === "joy"
      ? `<path d="M61.6 49.6 Q66 43.6 70.4 49.6" fill="none" stroke="${O}" stroke-width="3.4" stroke-linecap="round"/>`
      : `<circle cx="66" cy="48" r="4.7" fill="${O}"/>`;
    return `
<svg viewBox="0 0 40 40" ${extra} aria-hidden="true">
 <g class="f-all"><g transform="translate(-0.7 -2.4) scale(0.45)">
  <g class="f-tail">${fp(F_TAIL, c.fin)}${fr("M31 52 L12 38 M30 54 L13 54 M31 56 L12 72", c.ray)}</g>
  ${fp(F_BACK, c.fin, 4)}${fr("M59 33 L52 21 M53 34 L47 20 M46 35 L44.5 23", c.ray)}
  ${fp(F_LOW, c.fin, 3.6)}
  <path d="${F_BODY}" fill="${c.body}"/>
  <path d="${F_BELLY}" fill="${c.belly}"/>
  <path d="${F_BODY}" fill="none" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
  <g class="f-fin">${fp(F_SIDE, c.fin, 3.4)}</g>
  <ellipse cx="59.6" cy="57.4" rx="5" ry="3.1" fill="${BLUSH}"/>
  ${eye}
  <path d="M67.6 57.2 Q70.6 60.6 73.6 57.2" fill="none" stroke="${O}" stroke-width="3.4" stroke-linecap="round"/>
 </g></g>
</svg>`;
  };

  const bubble = (extra = "") => `
<svg viewBox="0 0 20 20" ${extra} aria-hidden="true">
 <circle cx="10" cy="10" r="7.5" fill="#d4f4f7" stroke="${O}" stroke-width="1.6"/>
 <path d="M6.4 8.6 C6.8 6.8 8 5.8 9.6 5.6" fill="none" stroke="${GLINT}" stroke-width="1.8" stroke-linecap="round"/>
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

  // the top square of water with its wavy surface line (also lent to a lid-full tank while it sloshes at the win)
  const surface = (x, y, S, fill = WATER) => {
    const top = y + S * 0.2;
    const w = wavePath(x - S * 0.25, x + S * 1.25, top, S);
    const body = wavePath(x, x + S, top, S);
    return `<path d="${body} L${x + S} ${y + S + .5} L${x} ${y + S + .5} Z" fill="${fill}"/>` +
      `<svg x="${x}" y="${y}" width="${S}" height="${S}" viewBox="${x} ${y} ${S} ${S}" overflow="hidden"><g class="wave">` +
      `<path d="${w}" transform="translate(0 ${S * 0.07})" fill="none" stroke="${CREST}" stroke-width="${S * 0.05}" stroke-linecap="round"/>` +
      `<path d="${w}" fill="none" stroke="${WATER_LINE}" stroke-width="${S * 0.062}" stroke-linecap="round"/></g></svg>`;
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
    // a steady pick for each square's decoration: the same puzzle always gets the same plants and pebbles
    const pick = (r, c, k) => { let h = Math.imul(r + 11, 73856093) ^ Math.imul(c + 7, 19349663) ^ Math.imul(k + 3, 83492791); h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; };
    let s = "";
    const WF = WATER;
    // (glow-up 2) the walnut cabinet the tanks stand in: the clue tags hang on it, so they read on any wall
    if (showClues) {
      const cx0 = -S * 0.08, cy0 = -S * 0.08, cw = W + S * 0.26, ch = H + S * 0.26, cr = S * 0.3, sw = S * 0.05;
      s += `<rect x="${cx0}" y="${cy0}" width="${cw}" height="${ch}" rx="${cr}" fill="${CAB}" stroke="${O}" stroke-width="${sw}"/>`;
      s += `<rect x="${cx0 + S * 0.1}" y="${cy0 + S * 0.1}" width="${cw - S * 0.2}" height="${ch - S * 0.2}" rx="${cr * 0.7}" fill="none" stroke="${CAB_LITE}" stroke-width="${S * 0.035}"/>`;
      // a brass screw in each corner of the cabinet
      [[cx0 + S * 0.24, cy0 + S * 0.24], [cx0 + cw - S * 0.24, cy0 + S * 0.24], [cx0 + S * 0.24, cy0 + ch - S * 0.24], [cx0 + cw - S * 0.24, cy0 + ch - S * 0.24]].forEach(([x, y]) =>
        s += `<circle cx="${x}" cy="${y}" r="${S * 0.07}" fill="#c9a050" stroke="${O}" stroke-width="${S * 0.025}"/><path d="M${x - S * 0.04} ${y + S * 0.03} L${x + S * 0.04} ${y - S * 0.03}" stroke="#a8823a" stroke-width="${S * 0.02}" stroke-linecap="round"/>`);
    }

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
      // top: the open surface of a part-filled tank; brim: the top square of a tank filled to the lid
      const lip = open ? " top" : tank(r - 1, c) !== regions[r][c] ? " brim" : "";
      s += `<g class="wc${lip}${d !== undefined ? " rise" : ""}" data-c="${c}"${d !== undefined ? ` style="animation-delay:${d}ms"` : ""}>`;
      if (open) {
        s += surface(x, y, S, WF);
      } else {
        s += `<rect x="${x}" y="${y}" width="${S + .5}" height="${S + .5}" fill="${WF}"/>`;
        // a couple of still bubbles in some of the deep squares, a strand of light now and then
        if (pick(r, c, 7) % 3 === 0)
          s += `<circle cx="${x + S * 0.7}" cy="${y + S * 0.32}" r="${S * 0.055}" fill="${BUBBLE}" stroke="${GLINT}" stroke-width="${S * 0.012}"/><circle cx="${x + S * 0.58}" cy="${y + S * 0.52}" r="${S * 0.035}" fill="${BUBBLE}"/><circle cx="${x + S * 0.66}" cy="${y + S * 0.12}" r="${S * 0.025}" fill="${BUBBLE}"/>`;
        else if (pick(r, c, 7) % 5 === 1)
          s += `<path d="M${x + S * 0.2} ${y} L${x + S * 0.36} ${y + S}" stroke="#5cbfd1" stroke-width="${S * 0.07}"/>`;
      }
      s += `</g>`;
    }
    (opts.drain || []).forEach(([r, c]) => {
      s += `<rect class="wc drain" x="${ox + c * S}" y="${oy + r * S}" width="${S + .5}" height="${S + .5}" fill="${WF}"/>`;
    });

    // thin lines inside tanks
    let thin = "";
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const x = ox + c * S, y = oy + r * S;
      if (c + 1 < C && regions[r][c] === regions[r][c + 1]) {
        const col = isW(r, c) && isW(r, c + 1) ? "#73c6d6" : GRID;
        thin += `<path d="M${x + S} ${y + 4} V${y + S - 4}" stroke="${col}"/>`;
      }
      if (r + 1 < R && regions[r][c] === regions[r + 1][c]) {
        const col = isW(r, c) && isW(r + 1, c) ? "#73c6d6" : GRID;
        if (!(isW(r + 1, c) && !isW(r, c)))  // the wave already marks a surface
          thin += `<path d="M${x + 4} ${y + S} H${x + S - 4}" stroke="${col}"/>`;
      }
    }
    s += `<g stroke-width="${S * (C >= 10 ? 0.042 : 0.032)}" stroke-linecap="round" stroke-dasharray="${S * 0.08} ${S * 0.08}">${thin}</g>`;

    // tank floors: sand along the bottom of every tank, with a plant, pebbles or a shell here and there.
    // They sit low and to the side, clear of the air marks, and show through water and air alike.
    if (opts.floor !== false) {
      let sand = "", weedO = "", weedF = "", bits = "", orn = "";
      const dw = S * 0.03;
      // (glow-up) one ornament per tank, on its lowest floor square nearest the middle: a rock pile, a little castle,
      // a treasure chest, a tipped clay pot or a starfish. They keep to one side of the square, clear of the air marks.
      const ornAt = {};
      { const best = {};
        for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
          const t = regions[r][c]; if (tank(r + 1, c) === t) continue;
          const sc = r * 100 - Math.abs(c - (C - 1) / 2);
          if (!best[t] || sc > best[t][0]) best[t] = [sc, r, c];
        }
        for (const t in best) ornAt[best[t][1] + "," + best[t][2]] = pick(best[t][1], best[t][2], 4) % 5;
      }
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        if (tank(r + 1, c) === regions[r][c]) continue;
        const x = ox + c * S, yb = oy + r * S + S, yt = yb - S * 0.17, a = S * 0.035;
        const top = `Q${x + S * 0.25} ${yt - a * 2} ${x + S * 0.5} ${yt} T${x + S} ${yt}`;
        sand += `<path d="M${x} ${yb + .5} V${yt} ${top} V${yb + .5} Z" fill="${SAND}"/><path d="M${x} ${yt} ${top}" fill="none" stroke="${SAND_LINE}" stroke-width="${dw}"/>`;
        // aquarium gravel: little coloured stones scattered over the sand
        for (let g2 = 0; g2 < 9; g2++) { const h = pick(r, c, 20 + g2); sand += `<ellipse cx="${x + S * (0.05 + (h % 91) / 100)}" cy="${yt + S * (0.05 + ((h >>> 8) % 9) / 100)}" rx="${S * 0.045}" ry="${S * 0.03}" fill="${GRAVEL[(h >>> 4) % GRAVEL.length]}"/>`; }
        const ok = ornAt[r + "," + c];
        if (ok !== undefined) {
          const o0 = orn.length;
          const right = pick(r, c, 2) % 2 === 0, cx = x + S * (right ? 0.7 : 0.3), by = yt + S * 0.04, q = S, st = `stroke="${O}" stroke-width="${dw}" stroke-linejoin="round"`;
          if (ok === 0) orn += `<ellipse cx="${cx - q * 0.05}" cy="${by - q * 0.05}" rx="${q * 0.11}" ry="${q * 0.075}" fill="#b9c4ca" ${st}/><ellipse cx="${cx + q * 0.07}" cy="${by - q * 0.03}" rx="${q * 0.07}" ry="${q * 0.055}" fill="#d3dbdf" ${st}/><ellipse cx="${cx - q * 0.01}" cy="${by - q * 0.14}" rx="${q * 0.06}" ry="${q * 0.045}" fill="#c9d2d6" ${st}/><path d="M${cx - q * 0.11} ${by - q * 0.08} q${q * 0.04} ${-q * 0.04} ${q * 0.08} ${-q * 0.03}" stroke="${GLINT}" stroke-width="${dw}" fill="none" stroke-linecap="round"/>`;
          else if (ok === 1) orn += `<path d="M${cx - q * 0.1} ${by} V${by - q * 0.2} h${q * 0.04} v${q * 0.03} h${q * 0.03} v${-q * 0.03} h${q * 0.06} v${q * 0.03} h${q * 0.03} v${-q * 0.03} h${q * 0.04} V${by} Z" fill="#f1dcc3" ${st}/><path d="M${cx - q * 0.035} ${by} v${-q * 0.07} a${q * 0.035} ${q * 0.035} 0 0 1 ${q * 0.07} 0 v${q * 0.07} Z" fill="#6b4a36"/><rect x="${cx - q * 0.065}" y="${by - q * 0.15}" width="${q * 0.03}" height="${q * 0.035}" rx="${q * 0.01}" fill="#6b4a36"/><path d="M${cx + q * 0.035} ${by - q * 0.2} v${-q * 0.07} l${q * 0.05} ${q * 0.02} l${-q * 0.05} ${q * 0.02}" fill="#ff9f8a" ${st}/>`;
          else if (ok === 2) orn += `<path d="M${cx - q * 0.12} ${by} V${by - q * 0.1} H${cx + q * 0.12} V${by} Z" fill="#c48d58" ${st}/><path d="M${cx - q * 0.12} ${by - q * 0.1} Q${cx} ${by - q * 0.21} ${cx + q * 0.12} ${by - q * 0.1} Z" fill="#dba873" ${st}/><path d="M${cx - q * 0.02} ${by - q * 0.15} V${by} M${cx + q * 0.02} ${by - q * 0.15} V${by}" stroke="#f2c14e" stroke-width="${dw * 1.2}"/><circle cx="${cx + q * 0.15}" cy="${by - q * 0.02}" r="${q * 0.03}" fill="#f2c14e" ${st}/>`;
          else if (ok === 3) orn += `<ellipse cx="${cx}" cy="${by - q * 0.07}" rx="${q * 0.12}" ry="${q * 0.075}" fill="#e59a74" ${st} transform="rotate(-14 ${cx} ${by - q * 0.07})"/><ellipse cx="${cx + q * 0.115}" cy="${by - q * 0.1}" rx="${q * 0.025}" ry="${q * 0.04}" fill="#7a4e32" transform="rotate(-14 ${cx + q * 0.115} ${by - q * 0.1})"/><path d="M${cx - q * 0.08} ${by - q * 0.09} q${q * 0.08} ${-q * 0.04} ${q * 0.15} ${-q * 0.03}" stroke="#f6c3a8" stroke-width="${dw}" fill="none" stroke-linecap="round"/>`;
          else { let d = ""; for (let k2 = 0; k2 < 10; k2++) { const ang = -Math.PI / 2 + k2 * Math.PI / 5, rr2 = k2 % 2 ? q * 0.04 : q * 0.1; d += (k2 ? "L" : "M") + (cx + Math.cos(ang) * rr2).toFixed(2) + " " + (by - q * 0.09 + Math.sin(ang) * rr2 * 0.8).toFixed(2); } orn += `<path d="${d}Z" fill="#ffb08a" ${st}/><circle cx="${cx}" cy="${by - q * 0.09}" r="${q * 0.015}" fill="#fff3d8"/>`; }
          orn = orn.slice(0, o0) + `<g transform="translate(${cx} ${by}) scale(1.65) translate(${-cx} ${-by})">` + orn.slice(o0) + `</g>`;
          continue;
        }
        const k = pick(r, c, 1) % 8, left = pick(r, c, 2) % 2 === 0;
        if (k === 0 || k === 4) {            // a little water plant: two blades
          const wx = x + S * (left ? 0.24 : 0.76), by = yt + S * 0.03, sd = left ? 1 : -1;
          const blade = (dx, h, lean) => `M${wx + dx} ${by} C${wx + dx - lean} ${by - h * 0.35} ${wx + dx + lean} ${by - h * 0.65} ${wx + dx + lean * 0.3} ${by - h} `;
          const d1 = blade(0, S * 0.36, S * 0.09 * sd), d2 = blade(S * 0.1 * sd, S * 0.22, -S * 0.07 * sd);
          weedO += d1 + d2;
          weedF += `<path d="${d1}" stroke="${WEED}"/><path d="${d2}" stroke="${WEED_2}"/>`;
        } else if (k === 1) {                // two pebbles
          const px = x + S * (left ? 0.3 : 0.62), py = yt + S * 0.03;
          bits += `<ellipse cx="${px}" cy="${py}" rx="${S * 0.085}" ry="${S * 0.055}" fill="#d8c8b4" stroke="${O}" stroke-width="${dw}"/>` +
            `<ellipse cx="${px + S * 0.13}" cy="${py + S * 0.015}" rx="${S * 0.055}" ry="${S * 0.04}" fill="#f3e9da" stroke="${O}" stroke-width="${dw}"/>`;
        } else if (k === 2) {                // a fan shell
          const cx = x + S * (left ? 0.3 : 0.7), cy = yt + S * 0.05, q = S * 0.085;
          bits += `<path d="M${cx - q} ${cy} A${q} ${q} 0 0 1 ${cx + q} ${cy} Z" fill="#ffc9b8" stroke="${O}" stroke-width="${dw}" stroke-linejoin="round"/>` +
            `<path d="M${cx} ${cy} V${cy - q * 0.8} M${cx} ${cy} L${cx - q * 0.55} ${cy - q * 0.6} M${cx} ${cy} L${cx + q * 0.55} ${cy - q * 0.6}" stroke="${O}" stroke-width="${dw * 0.7}" stroke-linecap="round"/>`;
        }
      }
      s += `<g class="floor">${sand}<path d="${weedO}" fill="none" stroke="${O}" stroke-width="${S * 0.12}" stroke-linecap="round"/>` +
        `<g fill="none" stroke-width="${S * 0.066}" stroke-linecap="round">${weedF}</g>${bits}${orn}</g>`;
    }
    // (glow-up) a glint of glass in each tank's top corner
    { const seen = {}; let gl = "";
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        const t = regions[r][c]; if (seen[t]) continue; seen[t] = 1;
        if (!isW(r, c)) continue;   // a glint only where the glass has water behind it
        const x = ox + c * S, y = oy + r * S;
        gl += `M${x + S * 0.12} ${y + S * 0.34} L${x + S * 0.34} ${y + S * 0.12} M${x + S * 0.12} ${y + S * 0.5} L${x + S * 0.2} ${y + S * 0.42}`;
      }
      s += `<path d="${gl}" stroke="${GLINT}" stroke-opacity=".8" stroke-width="${S * 0.045}" stroke-linecap="round" fill="none" pointer-events="none"/>`;
    }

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
      s += `<path d="M${x - S * 0.02} ${y0 + S * 0.15} V${y1 - S * 0.15}" stroke="${GLINT}" stroke-width="${S * 0.035}" stroke-linecap="round" stroke-dasharray="${S*0.12} ${S*0.14}"/>`;
      s += `</g>`;
      // (glow-up 2) where the stream meets the water: a splash of droplets, and a fizz of bubbles in the new water
      let sp = "";
      [[-0.22, -0.55, 0.05], [0.2, -0.6, 0.045], [-0.08, -0.75, 0.035], [0.1, -0.42, 0.04]].forEach(([dx, dy, rr], i) =>
        sp += `<circle class="splash" style="--sy:${(dy * S).toFixed(1)}px;animation-delay:${i * 30}ms" cx="${x + dx * S}" cy="${y1}" r="${S * rr}" fill="${CREST}" stroke="${O}" stroke-width="${S * 0.018}"/>`);
      const fz = Object.keys(rise);
      fz.slice(0, 6).forEach((k, i) => {
        const [r, c] = k.split(",").map(Number), bx = ox + c * S + S * (0.3 + (i % 3) * 0.2), by = oy + r * S + S * 0.85;
        sp += `<circle class="fizz" style="--fy:${(-S * 0.6).toFixed(1)}px;animation-delay:${120 + i * 70}ms" cx="${bx}" cy="${by}" r="${S * 0.04}" fill="${BUBBLE}" stroke="${GLINT}" stroke-width="${S * 0.012}"/>`;
      });
      s += `<g pointer-events="none">${sp}</g>`;
    }

    // (glow-up 2) the tank lights' ripple patterns on every water square, hidden until the win switches them on
    { let lp = "";
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        if (!isW(r, c)) continue;
        const x = ox + c * S, y = oy + r * S, top = tank(r - 1, c) === regions[r][c] && !isW(r - 1, c);
        const y0 = y + S * (top ? 0.45 : 0.22), h = pick(r, c, 9) % 3;
        lp += `M${x + S * 0.12} ${y0 + S * 0.06 * h} q${S * 0.12} ${-S * 0.1} ${S * 0.24} 0 t${S * 0.24} 0`;
        if (!top) lp += ` M${x + S * 0.4} ${y + S * 0.62} q${S * 0.1} ${-S * 0.08} ${S * 0.2} 0 t${S * 0.2} 0`;
      }
      s += `<path class="lights" d="${lp}" fill="none" stroke="${LIGHT}" stroke-width="${S * 0.045}" stroke-linecap="round" pointer-events="none"/>`;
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
    // the wooden shelf frame round all the tanks: a flat band of wood, outlined on both edges
    const fw = S * 0.16, fo = S * 0.055;
    const rr = (x, y, w, h, q) => `M${x + q} ${y} H${x + w - q} Q${x + w} ${y} ${x + w} ${y + q} V${y + h - q} Q${x + w} ${y + h} ${x + w - q} ${y + h} H${x + q} Q${x} ${y + h} ${x} ${y + h - q} V${y + q} Q${x} ${y} ${x + q} ${y} Z`;
    const outer = rr(ox - fw, oy - fw, C * S + fw * 2, R * S + fw * 2, S * 0.2), inner = rr(ox, oy, C * S, R * S, S * 0.1);
    s += `<path d="${outer} ${inner}" fill="${WOOD}" fill-rule="evenodd" stroke="${O}" stroke-width="${fo}" stroke-linejoin="round"/>`;
    // a few short grain lines in the wood
    let grain = "";
    for (let c = 0; c < C; c++) if (pick(-1, c, 5) % 2 === 0) grain += `M${ox + c * S + S * 0.25} ${oy - fw / 2} h${S * 0.3} M${ox + c * S + S * 0.5} ${oy + R * S + fw / 2} h${S * 0.28} `;
    for (let r = 0; r < R; r++) if (pick(r, -1, 5) % 2 === 0) grain += `M${ox - fw / 2} ${oy + r * S + S * 0.3} v${S * 0.3} M${ox + C * S + fw / 2} ${oy + r * S + S * 0.45} v${S * 0.28} `;
    s += `<path d="${grain}" fill="none" stroke="${WOOD_DARK}" stroke-width="${S * 0.028}" stroke-linecap="round"/>`;

    // clues
    if (showClues && opts.clues) {
      const pop = opts.pop || new Set();
      const pill = (cx, cy, n, st, key) => {
        const fill = st === "ok" ? "#dff3d4" : st === "over" ? "#ffe1e1" : "#fff6e6";
        const ink = st === "ok" ? "#3f8f3d" : st === "over" ? "#d9605e" : O;
        const r = S * (big ? 0.4 : 0.3);
        // a round number tag with the house outline (2 px on screen at any board size)
        const ping = pop.has(key) && st === "ok" ? `<circle class="ping" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#7fd36a" stroke-width="${S * 0.06}" pointer-events="none"/>` : "";
        return ping + `<g class="clue${pop.has(key) ? " pop" : ""}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${O}" stroke-width="2" vector-effect="non-scaling-stroke"/>` +
          `<text x="${cx}" y="${cy + S * (big ? 0.17 : 0.125)}" text-anchor="middle" font-family="Fredoka, Trebuchet MS, sans-serif" font-weight="600" font-size="${S * (big ? 0.5 : 0.36)}" fill="${ink}">${n}</text></g>`;
      };
      const cp = pad - fw - S * (big ? 0.46 : 0.36);
      opts.clues.cols.forEach((n, c) => s += pill(ox + c * S + S / 2, cp, n, (opts.colState || [])[c], "c" + c));
      opts.clues.rows.forEach((n, r) => s += pill(cp, oy + r * S + S / 2, n, (opts.rowState || [])[r], "r" + r));
    }

    s += `<g class="fishlayer"></g>`;
    return `<svg viewBox="${-S * 0.12} ${-S * 0.12} ${W + S * 0.34} ${H + S * 0.34}" class="board-svg" data-ox="${ox}" data-oy="${oy}" data-s="${S}">${s}</svg>`;
  }

  const inner = svg => svg.replace(/<\/?svg[^>]*>/g, "");
  const soundIcon = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>${on
    ? '<path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>'
    : '<path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}</svg>`;
  return { soundIcon, inner, fish, bubble, board, wavePath, surface, FISH, O, WATER, WATER_LINE };
})();
