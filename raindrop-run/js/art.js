/* Drip Drop art (was Raindrop Run; the grotto redraw 2026-12-31): a dripping cave under the hills, drawn in SVG in the
 * house style (flat fills, one #7a4e32 outline, round joins, never pure white). Every cell is 100 units; a cell's
 * drawing is centred on (0, 0). Jaime's pick from the rework mocks: light blue water on dark blue stone. Drips fall
 * from stalactites in the cave roof; sandstone ledges turn them, stone pipes carry them sideways, a crystal splits
 * them, a stone basin catches them; cave flowers sit in little stone pools and want one drip each; the candle lantern
 * and Baba, asleep for the winter, must stay dry. The underground pool along the bottom catches whatever runs off.
 * Only the drawing changed: every name the game's code uses is the same as before. */
window.ART = (function () {
  "use strict";
  const O = "#7a4e32", CREAM = "#fffaf3", U = 100, M = 22, SKY = 92, POND = 62, SY = -4;
  const ol = (w = 3) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const f1 = (n) => Math.round(n * 10) / 10;
  const WATER = "#5fd3ee", WATER_D = "#2f9fc0", PUDDLE = "#9be6f5";
  // the cave: dark slate tiles with a deeper lip, set in darker rock
  const BOARD = "#22325a", TILE = "#3a5386", TILE_LIP = "#2b416c", TILE_FIX = "#34497a", TILE_FIX_LIP = "#283c66", TILE_LINE = "#5470a6";
  const LEAF = "#7cc46a", LEAF_D = "#5ea94f", LEAF_L = "#a6dc8c";
  // the cave flowers' crystal petals and their middles (four colours)
  const PETALS = [["#8fe8f2", "#ffe08a"], ["#f4a6d0", "#fff0c8"], ["#c8b6f2", "#ffe08a"], ["#ffd27a", "#fff3d6"]];
  // a piece's colours: [body, shade, light]
  const COL = {
    G: { wet: ["#d8c59c", "#ad9670", "#eee2c4"], dry: ["#d8c59c", "#ad9670", "#eee2c4"] },
    L: { wet: ["#ddb98a", "#b48e62", "#f3dbb2"], dry: ["#ddb98a", "#b48e62", "#f3dbb2"] },
    R: { wet: ["#ddb98a", "#b48e62", "#f3dbb2"], dry: ["#ddb98a", "#b48e62", "#f3dbb2"] },
    S: { wet: ["#b9a2e2", "#8f78c4", "#ddd0f7"], dry: ["#b9a2e2", "#8f78c4", "#ddd0f7"] },
    B: { wet: ["#97a7cf", "#71809f", "#b8c5e2"], dry: ["#97a7cf", "#71809f", "#b8c5e2"] },
  };
  const VEC = { N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0] };
  function rngOf(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* ---------- tiles and pieces ---------- */
  const T = 45;   // a tile's half size
  // a slate tile: flat top, a deeper lip along its bottom so it reads as a raised block of stone
  function tile(fill = TILE, line = true, lip = TILE_LIP) {
    return `<rect x="${-T}" y="${-T}" width="${2 * T}" height="${2 * T}" rx="13" fill="${lip}"/>` +
      `<rect x="${-T}" y="${-T}" width="${2 * T}" height="${2 * T - 7}" rx="13" fill="${fill}"/>` +
      (line ? `<rect x="${-T}" y="${-T}" width="${2 * T}" height="${2 * T}" rx="13" fill="none" stroke="${TILE_LINE}" stroke-width="2.4"/>` : "");
  }
  // an empty spot: a dashed "set a piece here" outline, and now and then a crystal chip or a pebble or a drip mark
  function slot(v = 0) {
    // (2026-12-31: a hollow carved into the stone, in place of the old dashed outline: a darker socket with a shadow
    // under its top edge and a lit lip along its bottom, so it reads as "a piece sits in here")
    let s = tile(TILE, true) + `<rect x="-33" y="-34" width="66" height="62" rx="11" fill="#30477a"/>` +
      `<path d="M-33 -23V-23Q-33 -34 -22 -34H22Q33 -34 33 -23" fill="none" stroke="#24375f" stroke-width="5" stroke-linecap="round"/>` +
      `<path d="M-27 28H27" stroke="#5d79b0" stroke-width="3" stroke-linecap="round"/>` +
      `<rect x="-33" y="-34" width="66" height="62" rx="11" fill="none" stroke="#24375f" stroke-width="1.6"/>`;
    const dv = Math.imul(Math.abs(v | 0) + 11, 2654435761) >>> 0;
    // a tiny crystal glint in a corner (lilac or gold, never blue, so it is never read as a drip)
    if (dv % 5 === 2) { const [x, y] = [[27, -27], [-27, 25], [27, 24], [-27, -27]][(dv >>> 3) % 4]; s += `<path transform="translate(${x} ${y})" d="M0 -10Q1.6 -1.6 10 0Q1.6 1.6 0 10Q-1.6 1.6 -10 0Q-1.6 -1.6 0 -10Z" fill="${(dv >>> 6) % 2 ? "#c8b6f2" : "#ffd27a"}" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/>`; }
    const k = v % 4;
    if (k === 1) { const [x, y] = [[-30, 30], [28, 30], [30, -28]][v % 3]; s += `<ellipse cx="${x}" cy="${y}" rx="5" ry="3.4" fill="#4a5f8f" stroke="#22325a" stroke-width="1.4"/><ellipse cx="${x + 7}" cy="${y + 2}" rx="3" ry="2.2" fill="#4a5f8f" stroke="#22325a" stroke-width="1.2"/>`; }
    else if (k === 3) { const [x, y] = [[26, 30], [-28, -28], [-30, 30]][v % 3]; s += `<path d="M${x - 6} ${y}q6 -4 12 0" fill="none" stroke="#405584" stroke-width="2.4" stroke-linecap="round"/>`; }
    return s;
  }
  // the floor under a lantern or Baba: plain stone, no "set a piece here" outline (nothing can go there)
  const ground1 = () => tile(TILE_FIX, true, TILE_FIX_LIP);
  const tileRim = (w = 2.6) => `<rect x="${-T}" y="${-T}" width="${2 * T}" height="${2 * T}" rx="13" fill="none" stroke="${O}" stroke-width="${w}"/>`;
  // a fixed piece is bolted down: four little brass bolt heads in the tile's corners
  const screws = () => [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => `<circle cx="${a * 33}" cy="${b * 33 - (b > 0 ? 3 : 0)}" r="6" fill="#d9a93e" stroke="${O}" stroke-width="2.2"/><path d="M${a * 33 - 3.4} ${b * 33 - (b > 0 ? 3 : 0)}H${a * 33 + 3.4}" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/>`).join("");
  // a bold arrow (cream, outlined) from a to b, for the way a piece sends the water
  const arrowIn = (x1, y1, x2, y2, w = 1) => {
    const a = Math.atan2(y2 - y1, x2 - x1), c = Math.cos(a), n = Math.sin(a), hx = x2 - c * 9 * w, hy = y2 - n * 9 * w;
    const head = `M${f1(x2 + c * 4 * w)} ${f1(y2 + n * 4 * w)}L${f1(hx - n * 8 * w)} ${f1(hy + c * 8 * w)}L${f1(hx + n * 8 * w)} ${f1(hy - c * 8 * w)}Z`;
    return `<path d="M${f1(x1)} ${f1(y1)}L${f1(hx)} ${f1(hy)}" stroke="${O}" stroke-width="${f1(8 * w)}" stroke-linecap="round"/><path d="M${f1(x1)} ${f1(y1)}L${f1(hx)} ${f1(hy)}" stroke="${CREAM}" stroke-width="${f1(4 * w)}" stroke-linecap="round"/><path d="${head}" fill="${CREAM}" ${ol(2.2)}/>`;
  };

  // the pipe: a carved stone pipe straight across the cell, open at both ends (you can see the dark hollow inside),
  // a channel cut along its top so the water shows running through it, an iron band near each end
  function gutter(c, wet) {
    const [b, g, l] = c, y0 = SY - 17, y1 = SY + 15;
    let s = `<rect x="-47" y="${y0}" width="94" height="${y1 - y0}" rx="7" fill="${b}" ${ol(2.8)}/>`;
    s += `<rect x="-45" y="${y0 + 2}" width="90" height="6" rx="3" fill="${l}"/><path d="M-40 ${y1 - 4}H40" stroke="${g}" stroke-width="3" stroke-linecap="round"/>`;
    s += `<rect x="-30" y="${SY - 8}" width="60" height="15" rx="7.5" fill="${wet ? WATER : "#1d2b4c"}" ${ol(2)}/>`;
    if (wet) s += `<path d="M-22 ${SY - 2}h12M6 ${SY - 2}h8" stroke="#e4f8fd" stroke-width="2.6" stroke-linecap="round"/>`;
    // the two open ends
    s += [-1, 1].map((m) => `<ellipse cx="${m * 44}" cy="${SY - 1}" rx="6.5" ry="16" fill="${l}" ${ol(2.4)}/><ellipse cx="${m * 44}" cy="${SY - 1}" rx="3.2" ry="10.5" fill="${wet ? WATER_D : "#14203a"}"/>`).join("");
    s += [-34, 34].map((x) => `<rect x="${x - 3.5}" y="${y0 - 2}" width="7" height="${y1 - y0 + 4}" rx="2" fill="#8a93a8" ${ol(2)}/><circle cx="${x}" cy="${y0 + 4}" r="1.5" fill="${O}"/>`).join("");
    s += `<path d="M-14 ${y1 - 9}l5 -2M16 ${y0 + 12}l6 2" stroke="${g}" stroke-width="1.8" stroke-linecap="round"/>`;
    return s;
  }
  // the ledge: a slab of sandstone slanting right across the cell, high on one side and low on the other (k 1: low on
  // the right, so the water leaves by the right; -1: by the left). A bold arrow along it shows the way. Drawn from
  // mirrored numbers, never with a mirroring transform.
  function leafChute(k, c, wet) {
    const [b, g, l] = c, X = (x) => f1(x * k);
    // the top face runs from (-46, -44) down to (46, 0); the slab is 20 thick, its ends cut square
    let s = `<path d="M${X(-30)} 40Q${X(10)} 34 ${X(40)} 40" fill="none" stroke="#22325a" stroke-width="7" stroke-linecap="round"/>`;
    s += `<path d="M${X(-47)} -44L${X(47)} 0L${X(47)} 20L${X(-47)} -24Z" fill="${b}" ${ol(2.8)}/>`;
    s += `<path d="M${X(-45)} -42L${X(45)} 1L${X(45)} 6L${X(-45)} -36Z" fill="${l}"/>`;
    s += `<path d="M${X(-45)} -30L${X(45)} 13L${X(45)} 18L${X(-45)} -25Z" fill="${g}"/>`;
    s += `<path d="M${X(-47)} -44L${X(47)} 0L${X(47)} 20L${X(-47)} -24Z" fill="none" ${ol(2.8)}/>`;
    // chips and a strata line in the stone, a tuft of moss on the high end
    s += `<path d="M${X(-30)} -27L${X(-14)} -19.5M${X(18)} -4L${X(26)} -0.5" stroke="${g}" stroke-width="1.8" stroke-linecap="round"/>`;
    s += `<path d="M${X(-46)} -44Q${X(-40)} -51 ${X(-33)} -44Q${X(-28)} -49 ${X(-22)} -41" fill="#8fc070" ${ol(1.8)}/>`;
    if (wet) s += `<path d="M${X(-4)} -24L${X(44)} -2" stroke="${WATER}" stroke-width="5" stroke-linecap="round"/>`;
    s += arrowIn(-30 * k, -19.5, 36 * k, 11.5, 0.95);
    return s;
  }
  // the splitter: a cut crystal standing on its point, its peak parts the drip into two runs down its two faces
  function splitter(c, wet) {
    const [b, g, l] = c;
    let s = `<path d="M0 -32L46 2L22 36H-22L-46 2Z" fill="${b}" ${ol(2.8)}/>`;
    s += `<path d="M0 -32L-46 2H-16Z" fill="${l}"/><path d="M0 -32L46 2H16Z" fill="${g}"/><path d="M-16 2H16L0 -32Z" fill="#cbb9ef"/>`;
    s += `<path d="M-46 2H46M-16 2L-8 36M16 2L8 36" fill="none" stroke="${O}" stroke-width="1.6"/>`;
    s += `<path d="M0 -32L46 2L22 36H-22L-46 2Z" fill="none" ${ol(2.8)}/>`;
    s += `<path d="M-30 -6l8 -6" stroke="#f3edff" stroke-width="3" stroke-linecap="round"/>`;
    if (wet) s += `<path d="M-4 -32L-40 -6M4 -32L40 -6" stroke="${WATER}" stroke-width="4.4" stroke-linecap="round"/>`;
    s += arrowIn(-10, 20, -40, 20, 0.85) + arrowIn(10, 20, 40, 20, 0.85);
    return s;
  }
  // the basin: a round stone basin that catches a stream, chisel marks round its side
  function bucket(c, wet, full) {
    const [b, g, l] = c;
    let s = `<ellipse cx="0" cy="34" rx="30" ry="5" fill="#22325a"/>`;
    s += `<path d="M-34 -12H34L26 30Q24 35 18 35H-18Q-24 35 -26 30Z" fill="${b}" ${ol(2.8)}/>`;
    s += `<path d="M-30 -8L-22 30" stroke="${l}" stroke-width="5" stroke-linecap="round"/><path d="M26 -6L20 30" stroke="${g}" stroke-width="4" stroke-linecap="round"/>`;
    s += `<path d="M-12 6l4 4M6 18l4 3M-4 24l3 2" stroke="${g}" stroke-width="2" stroke-linecap="round"/>`;
    s += `<ellipse cx="0" cy="-12" rx="34" ry="8" fill="${l}" ${ol(2.6)}/><ellipse cx="0" cy="-11" rx="27" ry="5" fill="${full ? WATER : "#1d2b4c"}"/>`;
    if (full) s += `<path d="M-14 -12h8" stroke="#e4f8fd" stroke-width="2" stroke-linecap="round"/>`;
    return s;
  }
  // a piece on its tile. state: "dry" | "wet"; fixed: bolted down (part of the cave); water: the basin holds a stream
  function piece(type, state = "dry", fixed = false, water = "") {
    const wet = state === "wet", c = COL[type][wet ? "wet" : "dry"];
    let s = fixed ? tile(TILE_FIX, false, TILE_FIX_LIP) : tile(TILE, false);
    if (type === "G") s += gutter(c, wet);
    else if (type === "L") s += leafChute(-1, c, wet);
    else if (type === "R") s += leafChute(1, c, wet);
    else if (type === "S") s += splitter(c, wet);
    else if (type === "B") s += bucket(c, wet, !!water);
    if (fixed) s += screws();
    return s + tileRim(fixed ? 3.4 : 2.6);
  }
  // the tray's picture of a piece (no tile, a little larger)
  // spent: every one of this piece is in the cave (a cream, flat picture, so the tray never shows a faded piece)
  function trayPiece(type, spent = false) {
    const c = spent ? ["#efe3cf", "#cdb796", "#f7efe2"] : COL[type].dry;
    const body = type === "G" ? gutter(c) : type === "L" ? leafChute(-1, c) : type === "R" ? leafChute(1, c) : type === "S" ? splitter(c) : bucket(c);
    return `<svg viewBox="-54 -54 108 104" aria-hidden="true">${body}</svg>`;
  }

  /* ---------- the cave's own things ---------- */
  // a boulder: a rounded lump of blue-grey rock with a light side, a crack and a pebble beside it
  function rock(v) {
    const shapes = ["M-32 26C-38 6-24-22 0-24C22-26 36-6 32 26Z", "M-30 26C-34 2-18-24 4-22C26-20 36 4 30 26Z", "M-34 26C-34 0-22-18-2-20C18-24 36-8 34 26Z"];
    return tile(TILE_FIX, false, TILE_FIX_LIP) + `<rect x="${-T}" y="${-T}" width="${2 * T}" height="${2 * T}" rx="13" fill="none" stroke="${O}" stroke-width="2.4"/>` +
      `<ellipse cx="0" cy="28" rx="34" ry="5" fill="#1d2b4c"/>` +
      `<path d="${shapes[v % 3]}" fill="#6f7fa6" ${ol(2.6)}/>` +
      `<path d="M-22 4C-20 -10 -10 -16 0 -17" fill="none" stroke="#8d9cc2" stroke-width="6" stroke-linecap="round"/>` +
      `<path d="M8 -4l6 10l-4 8M18 -12l6 -2" fill="none" stroke="#56658c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<ellipse cx="${[-34, 34, -32][v % 3]}" cy="30" rx="6" ry="4.4" fill="#7f8db2" ${ol(2)}/>`;
  }
  // a face (happy when watered, a sleepy wait as a bud, sad when dry, worried when flooded)
  function face(cx, cy, mood, k = 1) {
    const e = 2.6 * k, dx = 3.6 * k;
    const eyes = mood === "sad" ? `<path d="M${f1(cx - dx - 2.2 * k)} ${f1(cy - 0.6 * k)}q${f1(2.2 * k)} ${f1(1.8 * k)} ${f1(4.4 * k)} 0M${f1(cx + dx - 2.2 * k)} ${f1(cy - 0.6 * k)}q${f1(2.2 * k)} ${f1(1.8 * k)} ${f1(4.4 * k)} 0" fill="none" stroke="#4a2f1c" stroke-width="${f1(1.6 * k)}" stroke-linecap="round"/>`
      : `<ellipse cx="${f1(cx - dx)}" cy="${f1(cy - 0.8 * k)}" rx="${f1(e * 0.62)}" ry="${f1(e * 0.85)}" fill="#4a2f1c"/><ellipse cx="${f1(cx + dx)}" cy="${f1(cy - 0.8 * k)}" rx="${f1(e * 0.62)}" ry="${f1(e * 0.85)}" fill="#4a2f1c"/>`;
    const mouth = mood === "happy" ? `<path d="M${f1(cx - 2.4 * k)} ${f1(cy + 2.2 * k)}Q${f1(cx)} ${f1(cy + 4.8 * k)} ${f1(cx + 2.4 * k)} ${f1(cy + 2.2 * k)}" fill="none" stroke="#4a2f1c" stroke-width="${f1(1.5 * k)}" stroke-linecap="round"/>`
      : mood === "worried" ? `<ellipse cx="${f1(cx)}" cy="${f1(cy + 3.2 * k)}" rx="${f1(1.5 * k)}" ry="${f1(1.3 * k)}" fill="#4a2f1c"/>` : "";
    return eyes + mouth + `<ellipse cx="${f1(cx - dx - 2.4 * k)}" cy="${f1(cy + 2.4 * k)}" rx="${f1(1.7 * k)}" ry="${f1(1.1 * k)}" fill="#ff9fb0"/><ellipse cx="${f1(cx + dx + 2.4 * k)}" cy="${f1(cy + 2.4 * k)}" rx="${f1(1.7 * k)}" ry="${f1(1.1 * k)}" fill="#ff9fb0"/>`;
  }
  // a cave flower in its little stone pool: a sprout with (stage) 0 a closed crystal bud, 1 watered and open, 2 in full
  // bloom (the win). look: "" | "dry" (the pool dried out, the flower wilts) | "flood" (the pool spills over)
  function flowerBed(v, stage = 0, look = "") {
    const [pet, mid] = PETALS[v % PETALS.length], full = stage > 0 || look === "flood";
    let s = tile(TILE_FIX, false, TILE_FIX_LIP) + `<rect x="${-T}" y="${-T}" width="${2 * T}" height="${2 * T}" rx="13" fill="none" ${ol(2.6)}/>`;
    // the pool: a ring of stone, water in it once it has its drip
    if (look === "flood") s += `<path d="M-40 30C-44 22 -30 18 -20 22C-8 16 10 18 22 22C34 18 46 24 40 32C30 38 -30 38 -40 30Z" fill="${PUDDLE}" stroke="#2f9fc0" stroke-width="2.4"/>`;
    s += `<ellipse cx="0" cy="20" rx="36" ry="15" fill="#8a9bc4" ${ol(2.6)}/><ellipse cx="0" cy="17" rx="27" ry="9" fill="${full ? WATER : "#1d2b4c"}" ${ol(1.8)}/>`;
    s += `<path d="M-30 24q4 4 10 5M18 30q8 -2 12 -6" fill="none" stroke="#6f7fa8" stroke-width="2" stroke-linecap="round"/>`;
    if (full) s += `<path d="M-16 13q6 -3 12 -2" fill="none" stroke="#e4f8fd" stroke-width="2.2" stroke-linecap="round"/>`;
    if (look === "dry") {   // the pool is dry and cracked; the stem bends over and the bud droops with a sad face
      s += `<path d="M-10 15l5 3l-2 4M8 14l-4 4l5 2" fill="none" stroke="#3a4c74" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
      s += `<path d="M0 17C0 0 4 -10 16 -10" fill="none" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M0 17C0 0 4 -10 16 -10" fill="none" stroke="${LEAF_D}" stroke-width="3" stroke-linecap="round"/>`;
      s += `<path d="M16 -11L27 -6L25 6L15 4Z" fill="#b9b2c8" ${ol(2.4)}/>`;
      s += face(21, -2, "sad", 0.85);
      s += `<path d="M0 8c-5 2-13 1-15 8c7 3 13 0 15-8z" fill="#c9b86a" ${ol(2.2)}/>`;
      return s;
    }
    const top = stage ? -16 : -8;
    s += `<path d="M0 17V${top}" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M0 17V${top}" stroke="${LEAF_D}" stroke-width="3" stroke-linecap="round"/>`;
    s += `<path d="M0 10c-3-8-12-11-18-8c2 7 9 11 18 8z" fill="${LEAF}" ${ol(2.2)}/><path d="M0 6c3-8 12-11 18-8c-2 7-9 11-18 8z" fill="${LEAF}" ${ol(2.2)}/>`;
    s += `<path d="M-4 7c-3-3-7-4-10-3M4 3c3-3 7-4 10-3" fill="none" stroke="${LEAF_L}" stroke-width="2" stroke-linecap="round"/>`;
    if (stage === 0) {   // a closed crystal bud, its point up, a pale facet
      s += `<path d="M0 ${top + 4}L-10 ${top - 8}L0 ${top - 26}L10 ${top - 8}Z" fill="${pet}" ${ol(2.4)}/><path d="M0 ${top - 26}L-10 ${top - 8}H0Z" fill="#fffaf3" opacity=".55"/><path d="M0 ${top - 26}V${top + 4}" stroke="${O}" stroke-width="1.4"/>`;
      if (look === "flood") s += face(0, top - 9, "worried", 0.8);
    } else {
      // open: five pointed crystal petals round a face (the win's full bloom is bigger, with a second ring)
      const R = stage === 2 ? 1.18 : 1, cy = f1(top - 14 * R);
      const petal = (a, len, w, fill) => `<path transform="translate(0 ${cy}) rotate(${a})" d="M0 ${f1(-3 * R)}L${f1(w * R)} ${f1(-len * 0.5 * R)}L0 ${f1(-len * R)}L${f1(-w * R)} ${f1(-len * 0.5 * R)}Z" fill="${fill}" ${ol(2.2)}/>`;
      if (stage === 2) for (let k = 0; k < 5; k++) s += petal(36 + k * 72, 24, 7, mid);
      for (let k = 0; k < 5; k++) s += petal(k * 72, 22, 8, pet);
      s += `<circle cx="0" cy="${cy}" r="${f1(8.4 * R)}" fill="${mid}" ${ol(2.4)}/>`;
      s += face(0, +cy, "happy", 0.82 * R);
    }
    return s;
  }
  // the candle lantern on a flat stone (keep it dry). look: "" | "splash" (put out)
  function lantern(look = "") {
    // (2026-12-31 round 3: a clearer lantern: a brass carriage lantern with a hanging ring, a peaked cap, glass panes
    // framed by brass posts and bars, a candle with its flame inside and a stepped base; warm light pools under it)
    const out = look === "splash", B = "#d9a93e", BD = "#a87a2a", BL = "#f0cf7c";
    let s = ground1();
    if (!out) s += `<ellipse cx="0" cy="31" rx="36" ry="9" fill="#6a6478"/><ellipse cx="0" cy="31" rx="24" ry="5.6" fill="#9a8a6e"/>`;
    s += `<g class="lan" transform="${out ? "translate(4 2) rotate(7)" : ""}">`;
    // the ring and the cap
    s += `<circle cx="0" cy="-38.5" r="5" fill="none" stroke="${O}" stroke-width="6"/><circle cx="0" cy="-38.5" r="5" fill="none" stroke="${B}" stroke-width="2.6"/>`;
    s += `<path d="M-6 -33H6L4 -36H-4Z" fill="${BD}" ${ol(2)}/>`;
    s += `<path d="M0 -34L-21 -22H21Z" fill="${B}" ${ol(2.6)}/><path d="M0 -34L-21 -22H-6Z" fill="${BL}"/><path d="M0 -34L-21 -22H21Z" fill="none" ${ol(2.6)}/>`;
    s += `<rect x="-19" y="-23" width="38" height="5" rx="2" fill="${BD}" ${ol(2.2)}/>`;
    // the glass, lit warm (or dark once the candle is out), the candle and its flame
    s += `<rect x="-15" y="-18" width="30" height="32" fill="${out ? "#8f9cba" : "#ffe7a3"}" ${ol(2.4)}/>`;
    if (!out) s += `<rect x="-11" y="-14" width="22" height="24" fill="#fff3c8"/>`;
    s += `<rect x="-4.5" y="0" width="9" height="14" rx="1.5" fill="#fffaf3" ${ol(1.6)}/><path d="M-4.5 3h9" stroke="#e9dcc4" stroke-width="1.4"/>`;
    if (out) s += `<path d="M0 -1q-4 -5 0 -9q4 -4 0 -9" fill="none" stroke="#e6eaf2" stroke-width="2.2" stroke-linecap="round"/>`;
    else s += `<path d="M0 -1C-5.5 -5 -4.5 -11 0 -16C4.5 -11 5.5 -5 0 -1Z" fill="#ff9a3c" ${ol(1.6)}/><path d="M0 -4C-2.2 -6.5 -2 -9 0 -11.5C2 -9 2.2 -6.5 0 -4Z" fill="#ffe08a"/>`;
    // the brass frame: corner posts, a middle bar across the glass, little rivets
    s += `<rect x="-19" y="-19" width="6" height="35" rx="2" fill="${B}" ${ol(2.2)}/><rect x="13" y="-19" width="6" height="35" rx="2" fill="${B}" ${ol(2.2)}/>`;
    s += `<path d="M-13 -2H-5M5 -2H13" stroke="${O}" stroke-width="4.2" stroke-linecap="round"/><path d="M-13 -2H-5M5 -2H13" stroke="${B}" stroke-width="1.8" stroke-linecap="round"/>`;
    s += `<path d="M-16 -15v26" stroke="${BL}" stroke-width="1.6" stroke-linecap="round"/>`;
    // the stepped base and its feet
    s += `<rect x="-20" y="14" width="40" height="7" rx="2" fill="${B}" ${ol(2.4)}/><rect x="-16" y="21" width="32" height="6" rx="2" fill="${BD}" ${ol(2.2)}/>`;
    s += `<path d="M-14 27v3M14 27v3" stroke="${O}" stroke-width="4" stroke-linecap="round"/>`;
    s += `</g>`;
    if (out) s += splash(-2, -12);
    return s;
  }
  // Baba, the black bear (Choo-Choo Circuit's conductor, here without his cap), curled up asleep for the winter on a bed
  // of moss and dry leaves (keep him dry). Lying on his side, head on his paws at the front, round ears, tan snout.
  // look: "" asleep | "splash" woken with a start | "awake" (the win: awake and happy)
  function caterpillar(look = "") {
    // (2026-12-31 detail pass: a soft nightcap with a bobble, a leaf quilt tucked over him, toe beans, a shaded muzzle,
    // lashes on his closed eyes and a little "z" bubble)
    const FUR = "#8983aa", FUR_D = "#6f6992", FUR_L = "#a29dbf", SNOUT = "#d2a77c", SNOUT_D = "#b88d64", EAR = "#c9b3cc";
    const CAP = "#5b6fb8", BOB = "#fff3dc";
    let s = ground1();
    // the bed: a mound of moss, a couple of dry leaves
    s += `<path d="M-44 36C-46 25 -32 20 -18 23C-6 18 14 18 28 21C40 20 47 28 43 36Z" fill="#7fae62" ${ol(2.4)}/>`;
    s += `<path d="M-36 31q4 -3 8 0M30 31q4 -3 8 0" fill="none" stroke="#a6d08a" stroke-width="2" stroke-linecap="round"/>`;
    s += `<path d="M-34 33l7 -3l4 4l-7 2zM28 33l7 -2l2 5l-7 1z" fill="#d79a52" ${ol(1.4)}/>`;
    // the body, a round loaf lying behind, a stub of a tail
    s += `<path d="M-14 26C-26 22 -24 -6 -4 -10C14 -14 38 -6 40 12C42 26 30 30 16 29Z" fill="${FUR}" ${ol(2.6)}/>`;
    s += `<circle cx="40" cy="8" r="4.4" fill="${FUR}" ${ol(2)}/>`;
    s += `<path d="M2 -7C14 -11 28 -6 33 2" fill="none" stroke="${FUR_L}" stroke-width="4" stroke-linecap="round"/>`;
    // the leaf quilt tucked over his back: a big green leaf with its midrib and veins, its edge turned down
    s += `<path d="M-6 6C4 -4 26 -6 41 8C44 18 38 28 22 30H-4C-10 22 -10 12 -6 6Z" fill="#78b85f" ${ol(2.4)}/>`;
    s += `<path d="M-4 20C8 12 24 10 40 12" fill="none" stroke="#5e9a4a" stroke-width="2.2" stroke-linecap="round"/>`;
    s += `<path d="M6 16l-3 -8M16 13l-2 -9M26 12l0 -8M12 15l3 9M22 13l4 10M32 12l4 8" fill="none" stroke="#5e9a4a" stroke-width="1.6" stroke-linecap="round"/>`;
    s += `<path d="M0 6C10 -1 24 -2 36 6" fill="none" stroke="#a6d68c" stroke-width="2.6" stroke-linecap="round"/>`;
    // the back paw peeking out under the quilt, with toe beans
    s += `<ellipse cx="34" cy="27" rx="8" ry="5.4" fill="${FUR}" ${ol(2.2)}/><ellipse cx="36" cy="27.5" rx="3.2" ry="2.4" fill="${EAR}"/><circle cx="31" cy="25" r="1.1" fill="${EAR}"/><circle cx="34" cy="23.6" r="1.1" fill="${EAR}"/>`;
    // the head at the front, resting low; round ears with pink insides (the right one under the cap)
    const hx = -20, hy = 8;
    s += `<circle cx="${hx - 12}" cy="${hy - 14}" r="7.2" fill="${FUR}" ${ol(2.4)}/><circle cx="${hx - 12}" cy="${hy - 14}" r="3.4" fill="${EAR}"/>`;
    s += `<ellipse cx="${hx}" cy="${hy}" rx="19" ry="17" fill="${FUR}" ${ol(2.6)}/>`;
    s += `<path d="M${hx - 14} ${hy - 9}Q${hx - 6} ${hy - 15} ${hx + 4} ${hy - 14}" fill="none" stroke="${FUR_L}" stroke-width="3" stroke-linecap="round"/>`;
    // the nightcap: a soft cone over the top of his head, flopped over his back with a cream bobble
    s += `<path d="M${hx - 13} ${hy - 9}C${hx - 10} ${hy - 22} ${hx + 6} ${hy - 26} ${hx + 18} ${hy - 22}C${hx + 30} ${hy - 20} ${hx + 36} ${hy - 12} ${hx + 40} ${hy - 4}L${hx + 34} ${hy - 6}C${hx + 30} ${hy - 12} ${hx + 24} ${hy - 14} ${hx + 16} ${hy - 12}C${hx + 6} ${hy - 12} ${hx - 2} ${hy - 9} ${hx - 13} ${hy - 9}Z" fill="${CAP}" ${ol(2.4)}/>`;
    s += `<path d="M${hx + 2} ${hy - 20}C${hx + 12} ${hy - 24} ${hx + 26} ${hy - 20} ${hx + 34} ${hy - 10}" fill="none" stroke="#7d8fd0" stroke-width="2.6" stroke-linecap="round"/>`;
    s += `<path d="M${hx - 15} ${hy - 8}Q${hx + 2} ${hy - 15} ${hx + 19} ${hy - 11}" fill="none" stroke="${BOB}" stroke-width="5" stroke-linecap="round"/><path d="M${hx - 15} ${hy - 8}Q${hx + 2} ${hy - 15} ${hx + 19} ${hy - 11}" fill="none" stroke="${O}" stroke-width="1.4" stroke-linecap="round" stroke-dasharray="0.1 30"/>`;
    s += `<circle cx="${hx + 40}" cy="${hy - 2}" r="5" fill="${BOB}" ${ol(2.2)}/>`;
    // the muzzle, shaded underneath, a heart-ish nose
    s += `<ellipse cx="${hx - 2}" cy="${hy + 8}" rx="9.5" ry="7" fill="${SNOUT}" ${ol(2)}/><path d="M${hx - 9} ${hy + 11}Q${hx - 2} ${hy + 16} ${hx + 5} ${hy + 11}" fill="none" stroke="${SNOUT_D}" stroke-width="2.4" stroke-linecap="round"/>`;
    s += `<path d="M${hx - 6} ${hy + 4}Q${hx - 2} ${hy + 1} ${hx + 2} ${hy + 4}Q${hx} ${hy + 8} ${hx - 2} ${hy + 8}Q${hx - 4} ${hy + 8} ${hx - 6} ${hy + 4}Z" fill="#4a3a44"/><circle cx="${hx - 3.4}" cy="${hy + 3.6}" r="0.9" fill="#f3e6ee"/>`;
    s += `<ellipse cx="${hx - 13}" cy="${hy + 6}" rx="3.6" ry="2.3" fill="#ffb0c0"/><ellipse cx="${hx + 10}" cy="${hy + 5}" rx="3.6" ry="2.3" fill="#ffb0c0"/>`;
    // a front paw tucked under the chin, with toe beans
    s += `<ellipse cx="${hx + 12}" cy="${hy + 17}" rx="10" ry="6.4" fill="${FUR}" ${ol(2.4)}/><path d="M${hx + 8} ${hy + 19}v3M${hx + 13} ${hy + 19}v3" stroke="${FUR_D}" stroke-width="1.8" stroke-linecap="round"/>`;
    if (look === "splash") {
      s += `<ellipse cx="${hx - 7}" cy="${hy - 4}" rx="3.4" ry="4.6" fill="#fffaf2" ${ol(1.6)}/><ellipse cx="${hx + 5}" cy="${hy - 4}" rx="3.4" ry="4.6" fill="#fffaf2" ${ol(1.6)}/>`;
      s += `<circle cx="${hx - 7}" cy="${hy - 3.4}" r="1.7" fill="#4a2f1c"/><circle cx="${hx + 5}" cy="${hy - 3.4}" r="1.7" fill="#4a2f1c"/>`;
      s += `<ellipse cx="${hx - 2}" cy="${hy + 13.4}" rx="2" ry="1.6" fill="#4a2f1c"/>`;
      s += splash(hx - 2, hy - 20);
    } else if (look === "awake") {
      s += `<ellipse cx="${hx - 7}" cy="${hy - 3}" rx="2.4" ry="3.6" fill="#4a2f1c"/><ellipse cx="${hx + 5}" cy="${hy - 3}" rx="2.4" ry="3.6" fill="#4a2f1c"/><circle cx="${hx - 6.2}" cy="${hy - 4.4}" r="0.9" fill="#fffaf3"/><circle cx="${hx + 5.8}" cy="${hy - 4.4}" r="0.9" fill="#fffaf3"/>`;
      s += `<path d="M${hx - 5} ${hy + 13}Q${hx - 2} ${hy + 16} ${hx + 1} ${hy + 13}" fill="none" stroke="#4a2f1c" stroke-width="1.8" stroke-linecap="round"/>`;
    } else {   // asleep: closed eyes with lashes, and a little "z" bubble drifting up
      s += `<path d="M${hx - 11} ${hy - 4}Q${hx - 7} ${hy - 1} ${hx - 3} ${hy - 4}M${hx + 1} ${hy - 4}Q${hx + 5} ${hy - 1} ${hx + 9} ${hy - 4}" fill="none" stroke="#4a2f1c" stroke-width="2.2" stroke-linecap="round"/>`;
      s += `<path d="M${hx - 11} ${hy - 4}l-2 1.4M${hx + 9} ${hy - 4}l2 1.4" stroke="#4a2f1c" stroke-width="1.5" stroke-linecap="round"/>`;
      s += `<g class="zz"><circle cx="${hx + 24}" cy="${hy - 34}" r="9.5" fill="#e6ecfa" ${ol(2)}/><circle cx="${hx + 14}" cy="${hy - 24}" r="2.6" fill="#e6ecfa" ${ol(1.4)}/>` +
        `<path d="M${hx + 20} ${hy - 38}h7l-7 7h7" fill="none" stroke="#4a5c9e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    }
    return s;
  }

  // splash drops flying up off something that got wet
  function splash(x, y) {
    return [[-16, -14, 0.7, -30], [14, -16, 0.65, 30], [-24, 0, 0.5, -60], [22, -2, 0.5, 60]].map(([dx, dy, k, rot]) => drop(x + dx, y + dy, k, rot)).join("");
  }
  function drop(x, y, k = 1, rot = 0, fill = WATER) {
    return `<path transform="translate(${f1(x)} ${f1(y)}) rotate(${rot}) scale(${k})" d="M0 -11C5 -4 8 0 8 4A8 8 0 0 1 -8 4C-8 0 -5 -4 0 -11Z" fill="${fill}" stroke="${O}" stroke-width="${f1(2.2 / k)}" stroke-linejoin="round"/>`;
  }
  // a little puddle where a stream stopped
  function puddle(x, y, k = 1) {
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${k})"><path d="M-22 2C-26 -6 -12 -11 0 -9C12 -12 26 -6 22 3C18 9 -16 9 -22 2Z" fill="${PUDDLE}" stroke="${O}" stroke-width="2.2"/>` +
      `<path d="M-10 -3C-5 -5 2 -5 6 -4" fill="none" stroke="#effbfe" stroke-width="2.6" stroke-linecap="round"/></g>`;
  }

  /* ---------- the cave roof, the stalactites, the pool ---------- */
  // a stalactite hanging from the cave roof over a column, the drip forming at its tip. Its root sits up at the roof
  // (y - 44); its tip comes to y + 20. look: "" waiting | "rain" (dripping: a drop on the tip) | "happy" (the win: a
  // sparkle on the tip). The function keeps its old name (the code calls these "clouds").
  function cloud(x, y, look = "") {
    let s = `<g transform="translate(${f1(x)} ${f1(y)})">`;
    s += `<path d="M-30 -44H30C26 -34 20 -30 16 -22C12 -10 6 6 2 18Q0 22 -2 18C-6 6 -12 -10 -16 -22C-20 -30 -26 -34 -30 -44Z" fill="#8a9bc4" ${ol(3)}/>`;
    s += `<path d="M-26 -42C-20 -32 -14 -26 -10 -14C-7 -4 -4 6 -2 12" fill="none" stroke="#b5c2e2" stroke-width="5" stroke-linecap="round"/>`;
    s += `<path d="M8 -30l-3 8M12 -40l-2 5M-6 -36h8" stroke="#6f7fa8" stroke-width="2.2" stroke-linecap="round"/>`;
    s += `<path d="M-30 -44Q-38 -40 -40 -44M30 -44Q38 -40 40 -44" fill="#8a9bc4" ${ol(2.4)}/>`;
    if (look === "rain") s += drop(0, 30, 0.7);
    else if (look === "happy") s += sparkle(0, 26, 7, "#fff0b8");
    else s += `<path d="M0 21C2 24 3 26 3 27A3 3 0 0 1 -3 27C-3 26 -2 24 0 21Z" fill="${WATER}" ${ol(1.4)}/>`;
    return s + `</g>`;
  }
  const geometry = (p) => {
    const W = p.w * U, H = p.h * U;
    return { W, H, vb: `${-M} ${-SKY - M} ${W + 2 * M} ${H + SKY + POND + 2 * M}`, at: (i) => [(i % p.w) * U + 50, Math.floor(i / p.w) * U + 50], cloudY: -SKY / 2 - 2 };
  };
  // the cave roof over the board: a band of dark rock the stalactites hang from, a few small ones of its own and a
  // crystal glint (sun: after the win, a crack of light opens in the roof and the rock is lit a shade lighter)
  function sky(p, sun = false) {
    const W = p.w * U, y0 = -SKY - 14, h = 40;
    const c = sun ? "#4d6190" : "#3a4b73", c2 = sun ? "#6377a8" : "#4d6190";
    let d = `M-19 ${y0}H${W + 19}V${y0 + h - 8}`;
    for (let x = W + 19; x > -19; x -= 26) d += `Q${x - 13} ${y0 + h + 6 + ((x / 26) % 2 ? 6 : 0)} ${x - 26} ${y0 + h - 8}`;
    let s = `<path d="${d}Z" fill="${c}" ${ol(3)}/>`;
    s += `<path d="M-10 ${y0 + 10}H${W * 0.3}M${W * 0.55} ${y0 + 14}H${W + 8}" stroke="${c2}" stroke-width="4" stroke-linecap="round"/>`;
    // two little stalactites of the roof's own near the corners, and a crystal glint
    [[30, 18], [W - 30, 22]].forEach(([x, l]) => { s += `<path d="M${x - 9} ${y0 + h - 4}L${x} ${y0 + h + l}L${x + 9} ${y0 + h - 4}Z" fill="${c}" ${ol(2.4)}/>`; });
    s += `<path d="M${W * 0.5 - 6} ${y0 + 6}l6 -6l6 6l-6 8z" fill="#c8b6f2" ${ol(1.6)}/>`;
    if (sun) s += `<path d="M${W - 110} ${y0}L${W - 96} ${y0 + h}L${W - 70} ${y0 + h}L${W - 60} ${y0}Z" fill="#fff0b8" opacity=".85"/>`;
    return s;
  }
  // the board: slate tiles set in dark rock, edged all round with rough cave stones, and the underground pool along the
  // bottom that catches the run-off
  function ground(p) {
    const W = p.w * U, H = p.h * U, r = rngOf((p.seed | 0) + 17);
    let s = pond(p);
    s += `<rect x="-8" y="-8" width="${W + 16}" height="${H + 16}" rx="18" fill="${BOARD}" ${ol(3)}/>`;
    for (let y = 1; y < p.h; y++) for (let x = 1; x < p.w; x++) if (r() < 0.5) s += `<circle cx="${x * U + (r() - 0.5) * 3}" cy="${y * U + (r() - 0.5) * 3}" r="2.6" fill="#30477a"/>`;
    s += stones(W, H, r);
    return s;
  }
  const STONE = [["#6f86b6", "#8ea3cf"], ["#667db0", "#8399c8"], ["#7890bf", "#97abd6"]];
  // a frame of rough cave stones laid along the board's edge, a square stone at each corner, crystals between a few
  function stones(W, H, r) {
    const A = -19, B = 0, th = B - A;
    let s = `<path d="M${A - 1} ${A + 11}Q${A - 1} ${A - 1} ${A + 11} ${A - 1}H${W - A - 11}Q${W - A + 1} ${A - 1} ${W - A + 1} ${A + 11}V${H - A - 11}Q${W - A + 1} ${H - A + 1} ${W - A - 11} ${H - A + 1}H${A + 11}Q${A - 1} ${H - A + 1} ${A - 1} ${H - A - 11}Z` +
      `M${B} ${B}V${H - B}H${W - B}V${B}Z" fill="#1d2b4c" fill-rule="evenodd" ${ol(2.6)}/>`;
    const stone = (x, y, w, h, k) => {
      const [c, l] = STONE[k % 3], hor = w > h;
      let q = `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="6" fill="${c}" ${ol(2.4)}/>`;
      q += hor ? `<path d="M${f1(x + 5)} ${f1(y + 4)}H${f1(x + w * 0.55)}" stroke="${l}" stroke-width="2.6" stroke-linecap="round"/>`
        : `<path d="M${f1(x + 4)} ${f1(y + 5)}V${f1(y + h * 0.55)}" stroke="${l}" stroke-width="2.6" stroke-linecap="round"/>`;
      if (k % 4 === 1) q += hor ? `<circle cx="${f1(x + w * 0.78)}" cy="${f1(y + h * 0.6)}" r="1.6" fill="#4f6493"/>` : `<circle cx="${f1(x + w * 0.6)}" cy="${f1(y + h * 0.75)}" r="1.6" fill="#3e4f78"/>`;
      return q;
    };
    const run = (from, to, place) => {
      let x = from, k = 0;
      while (to - x > 8) {
        let len = 42 + r() * 18; if (to - x - len < 30) len = to - x;
        s += place(x, len - 3, k++ + Math.floor(r() * 3)); x += len;
      }
    };
    const g = 2;
    run(B + g, W - B - g, (x, w, k) => stone(x, A + r() * 1.2, w, th - 1, k));
    run(B + g, W - B - g, (x, w, k) => stone(x, H + B + 0.6 - r() * 1.2, w, th - 1, k));
    run(B + g, H - B - g, (y, h, k) => stone(A + r() * 1.2, y, th - 1, h, k));
    run(B + g, H - B - g, (y, h, k) => stone(W + B + 0.6 - r() * 1.2, y, th - 1, h, k));
    [[A, A], [W, A], [A, H], [W, H]].forEach(([x, y], k) => { s += stone(x - 1, y - 1, th + 2, th + 2, k + 1); });
    // little crystals tucked between a few stones down the sides
    for (let k = 0; k < Math.round((W + H) / 200); k++) {
      const t = 0.1 + r() * 0.8, x = r() < 0.5 ? A + 9 : W + 9, y = H * t, cc = ["#c8b6f2", "#8fe8f2", "#f4a6d0"][k % 3];
      s += `<path d="M${f1(x - 5)} ${f1(y + 4)}L${f1(x - 3)} ${f1(y - 8)}L${f1(x)} ${f1(y - 12)}L${f1(x + 3)} ${f1(y - 8)}L${f1(x + 5)} ${f1(y + 4)}Z" fill="${cc}" ${ol(1.8)}/>`;
    }
    return s;
  }
  // the underground pool: still teal water with ripples, a few flat stones and pale crystals standing at each end
  // a cluster of three cut crystals on a rock at the pool's end (m: 1 leans right, -1 left): each a six-sided prism
  // with a pointed top, its left faces lit and its right faces in shade, standing in a little rock base
  const CRYS = [["#8fe8f2", "#c9f5fa", "#5fbfd6"], ["#c8b6f2", "#e6dcfa", "#9f8ad6"], ["#f4a6d0", "#fbd2e8", "#d67fae"]];
  function crystal(x, y, hh, wd, rot, c) {
    const [b, l, d] = c, t = -hh, s = -hh + wd * 1.1;
    return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${rot})">` +
      `<path d="M${-wd} 0V${f1(s)}L0 ${t}L${wd} ${f1(s)}V0Z" fill="${b}" ${ol(2)}/>` +
      `<path d="M${-wd} 0V${f1(s)}L0 ${t}L${f1(-wd * 0.25)} ${f1(s + 2)}V0Z" fill="${l}"/>` +
      `<path d="M${wd} 0V${f1(s)}L0 ${t}L${f1(wd * 0.35)} ${f1(s + 3)}V0Z" fill="${d}"/>` +
      `<path d="M${f1(-wd * 0.25)} ${f1(s + 2)}L0 ${t}L${f1(wd * 0.35)} ${f1(s + 3)}" fill="none" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>` +
      `<path d="M${f1(-wd * 0.6)} ${f1(s + 4)}V${f1(-3)}" stroke="#fffaf3" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>` +
      `<path d="M${-wd} 0V${f1(s)}L0 ${t}L${wd} ${f1(s)}V0Z" fill="none" ${ol(2)}/></g>`;
  }
  function crystals(x, y, m, k = 1.45) { return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${k}) translate(${f1(-x)} ${f1(-y)})">${crystals0(x, y, m)}</g>`; }
  function crystals0(x, y, m) {
    let s = crystal(x - m * 9, y - 3, 17, 5, -m * 18, CRYS[1]) + crystal(x + m * 10, y - 3, 14, 4.5, m * 22, CRYS[2]) + crystal(x, y - 4, 26, 6.5, m * 4, CRYS[0]);
    s += `<path d="M${f1(x - 18)} ${f1(y + 1)}Q${f1(x - 16)} ${f1(y - 8)} ${f1(x - 6)} ${f1(y - 6)}Q${x} ${f1(y - 10)} ${f1(x + 7)} ${f1(y - 6)}Q${f1(x + 17)} ${f1(y - 7)} ${f1(x + 18)} ${f1(y + 1)}Z" fill="#6f86b6" ${ol(2.2)}/>`;
    return s + `<path d="M${f1(x - 12)} ${f1(y - 4)}q5 -3 10 -1" fill="none" stroke="#97abd6" stroke-width="2" stroke-linecap="round"/>`;
  }
  function pond(p) {
    const W = p.w * U, H = p.h * U, y = H + 12, h = POND - 4;
    // (2026-12-31: a proper stone basin sunk in the cave floor: a rim of lit stones with rounded corners, the water
    // inside it, a paler band where the light catches its surface)
    const yb = y + h + 4, ri = 8;
    let s = `<path d="M-19 ${y - 12}H${W + 19}V${yb - 20}Q${W + 19} ${yb} ${W - 1} ${yb}H-1Q-19 ${yb} -19 ${yb - 20}Z" fill="#6f86b6" ${ol(3)}/>`;
    for (let x = 30; x < W; x += 58) s += `<path d="M${x} ${yb - ri}V${yb}" stroke="#55699a" stroke-width="2"/>`;
    s += `<path d="M-19 ${yb - 14}V${y + 4}M${W + 19} ${yb - 14}V${y + 4}" stroke="#8ea3cf" stroke-width="3" stroke-linecap="round" opacity="0"/>`;
    s += `<path d="M${-19 + ri} ${y - 12}H${W + 19 - ri}V${yb - ri - 14}Q${W + 19 - ri} ${yb - ri} ${W + 5 - ri} ${yb - ri}H${-5 + ri}Q${-19 + ri} ${yb - ri} ${-19 + ri} ${yb - ri - 14}Z" fill="#2f8fa8" ${ol(2.4)}/>`;
    s += `<rect x="${-19 + ri + 2}" y="${y + 2}" width="${W + 38 - 2 * ri - 4}" height="7" rx="3.5" fill="#46aac2"/>`;
    s += `<path d="M${-12} ${yb - 3}H${W * 0.3}M${W * 0.55} ${yb - 3}H${W + 10}" stroke="#8ea3cf" stroke-width="2.4" stroke-linecap="round"/>`;
    for (let k = 0; k < p.w; k++) s += `<path class="ripple" d="M${k * U + 32} ${y + 26}q9 -5 18 0" fill="none" stroke="#7fd8ea" stroke-width="3" stroke-linecap="round"/>`;
    // flat stepping stones in the water
    [[W * 0.28, y + 32, 15], [W * 0.52, y + 38, 11], [W * 0.74, y + 31, 13]].forEach(([x, py, rr]) => { s += `<ellipse cx="${f1(x)}" cy="${f1(py)}" rx="${rr}" ry="${f1(rr * 0.45)}" fill="#6f7fa6" ${ol(2.2)}/><path d="M${f1(x - rr * 0.5)} ${f1(py - 1)}h${f1(rr * 0.5)}" stroke="#8d9cc2" stroke-width="2.2" stroke-linecap="round"/>`; });
    s += crystals(24, yb - ri - 4, 1) + crystals(W - 24, yb - ri - 4, -1);
    return s;
  }

  /* ---------- the water's path through a cell ---------- */
  // a stream from the side it comes in to where it goes (cell-local, centred on 0, 0). Returns the path's d.
  // Side water always runs at the pipe's level (SY), so streams join up from cell to cell. On a ledge the drip lands on
  // its top face and runs straight down the slant; on the crystal it runs down its two faces.
  function streamPath(seg, type) {
    const from = seg.from, to = seg.to, ax = from === "W" ? -50 : 50;
    if (to === "S") return from === "N" ? "M0 -50V50" : `M${ax} ${SY}Q0 ${SY} 0 50`;
    if (to === "W" || to === "E") {
      const bx = to === "W" ? -50 : 50;
      return from === "N" ? `M0 -50V-28L${bx} ${SY}` : `M${ax} ${SY}H${bx}`;
    }
    if (to === "WE") return "M0 -50V-36";   // the crystal: onto its peak (the two branches are splitBranches)
    // it stops here: in the pool, on the lantern or Baba, in the basin, or on a boulder or a piece's back
    if (from === "N") {
      const y = to === "drink" ? -26 : to === "splash" ? -30 : to === "catch" ? -22 : type === "#" ? -26 : type === "G" ? -24 : type === "S" ? -36 : -36;
      return `M0 -50V${y}`;
    }
    const k = to === "drink" ? 0.55 : to === "catch" ? 0.62 : 0.5;
    return `M${ax} ${SY}H${f1(ax * k)}`;
  }
  const splitBranches = () => [`M0 -36L-50 ${SY}`, `M0 -36L50 ${SY}`];
  // where the little puddle goes when a stream stops on something
  function stopSpot(seg, type) {
    if (seg.from === "N") return type === "#" ? [0, -24] : type === "G" ? [0, -22] : type === "S" ? [0, -34] : [0, -34];
    return [(seg.from === "W" ? -50 : 50) * 0.42, 6];
  }

  /* ---------- the win ---------- */
  const sparkle = (x, y, r, c = "#fff0b8") => `<path transform="translate(${f1(x)} ${f1(y)})" d="M0 ${-r}Q${r * 0.18} ${-r * 0.18} ${r} 0Q${r * 0.18} ${r * 0.18} 0 ${r}Q${-r * 0.18} ${r * 0.18} ${-r} 0Q${-r * 0.18} ${-r * 0.18} 0 ${-r}Z" fill="${c}" stroke="${O}" stroke-width="${f1(Math.max(1.4, r * 0.16))}" stroke-linejoin="round"/>`;
  // the big moonstone that lights up for the win (it takes the place of the old sun): a round gem with a happy face and
  // gold sparkles round it
  function sun(x, y, k = 1) {
    let s = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${k})">`;
    for (let a = 0; a < 8; a++) { const t = (a * Math.PI) / 4, c = Math.cos(t), n = Math.sin(t); s += sparkle(c * 36, n * 36, a % 2 ? 5 : 7.5); }
    s += `<path d="M0 -26L22 -12L22 12L0 26L-22 12L-22 -12Z" fill="#ffe9a8" ${ol()}/><path d="M0 -26L-22 -12L-8 -6Z" fill="#fff6d8"/><path d="M0 -26L22 -12L8 -6Z" fill="#f5d27a"/>`;
    s += `<path d="M-12 -2q4 -5 8 0M4 -2q4 -5 8 0" fill="none" stroke="#4a2f1c" stroke-width="2.6" stroke-linecap="round"/><path d="M-6 7Q0 12 6 7" fill="none" stroke="#4a2f1c" stroke-width="2.4" stroke-linecap="round"/>`;
    s += `<ellipse cx="-14" cy="6" rx="4" ry="2.6" fill="#ffb0a0"/><ellipse cx="14" cy="6" rx="4" ry="2.6" fill="#ffb0a0"/>`;
    return s + `</g>`;
  }
  // a little crystal flower that pops up round the cave for the win (one of four colours)
  function bloom(x, y, v, k = 1) {
    const [pet, mid] = PETALS[v % PETALS.length];
    let s = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${k})"><path d="M0 14V0" stroke="${O}" stroke-width="5.6" stroke-linecap="round"/><path d="M0 14V0" stroke="${LEAF_D}" stroke-width="2.2" stroke-linecap="round"/>`;
    s += `<path d="M0 10c-2-6-8-8-12-6c1 5 6 8 12 6z" fill="${LEAF}" ${ol(2)}/>`;
    for (let a = 0; a < 5; a++) s += `<path transform="translate(0 -6) rotate(${a * 72})" d="M0 -2L4 -7L0 -13L-4 -7Z" fill="${pet}" ${ol(1.8)}/>`;
    return s + `<circle cy="-6" r="4" fill="${mid}" ${ol(2)}/></g>`;
  }
  const RAINBOW = ["#ee7a6e", "#f5a85a", "#f5d164", "#8fcf7c", "#7fb6e8", "#b4a6e0"];
  // the rainbow: a round arch over the cave, its feet in the pool on either side (each band as its two halves)
  function rainbowBands(p) {
    const W = p.w * U, H = p.h * U, cx = W / 2, base = H + 18, RX = W / 2 - 16, RY = Math.min(RX * 1.08, H + 18);
    return RAINBOW.map((c, k) => { const rx = RX - k * 10, ry = RY - k * 10; const top = f1(base - ry);   // two halves, each from its foot up to the top, so it grows from both feet at once
      return { c, d: [`M${f1(cx - rx)} ${base}A${f1(rx)} ${f1(ry)} 0 0 1 ${cx} ${top}`, `M${f1(cx + rx)} ${base}A${f1(rx)} ${f1(ry)} 0 0 0 ${cx} ${top}`] }; });
  }

  // the win card's picture: a cave flower in full bloom under a stalactite with the moonstone shining
  function thumb() {
    return `<svg viewBox="-80 -86 160 150" aria-hidden="true"><rect x="-80" y="-86" width="160" height="150" rx="16" fill="#1d2b4c"/>${sun(42, -50, 0.62)}${cloud(-18, -42, "happy")}` +
      `<g transform="translate(0 16) scale(0.95)">${flowerBed(0, 2)}</g>${bloom(-58, 52, 1, 1)}${bloom(58, 50, 2, 0.9)}` +
      `${sparkle(-56, -12, 7)}${sparkle(60, 4, 5)}</svg>`;
  }
  // the title plate's ornament: a little stalactite with a drip falling from it
  function ornament() { return `<svg viewBox="-56 -48 112 106" aria-hidden="true"><g class="orn-bob"><g transform="translate(0 4) scale(0.95)">${cloud(0, 0, "x")}</g><g class="orn-drop">${drop(0, 40, 1.15)}</g></g></svg>`; }

  return { O, U, M, SKY, POND, T, WATER, WATER_D, PUDDLE, PETALS, COL, VEC, rngOf, tile, slot, tileRim, piece, trayPiece, rock, flowerBed, lantern, caterpillar, splash, drop, puddle,
    cloud, geometry, sky, ground, pond, streamPath, splitBranches, stopSpot, SY, sparkle, sun, bloom, rainbowBands, thumb, ornament };
})();
