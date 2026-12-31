/* Raindrop Run art: a garden under rain clouds, drawn in SVG in the house style (flat fills, one #7a4e32 outline, round
 * joins, never pure white). Every cell is 100 units; a cell's drawing is centred on (0, 0). The look follows the
 * approved mock-up: a pale sky strip with long flat clouds over the garden, soft green tiles, muted gutters and leaf
 * chutes that brighten when the rain runs through them, terracotta splitters, grey rocks, soil beds that bloom. The
 * pond along the bottom catches whatever runs off. */
window.ART = (function () {
  "use strict";
  const O = "#7a4e32", CREAM = "#fffaf3", U = 100, M = 22, SKY = 92, POND = 62, SY = -4;
  const ol = (w = 3) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const f1 = (n) => Math.round(n * 10) / 10;
  const WATER = "#8fc6f0", WATER_D = "#5f9fd6", PUDDLE = "#cfe7f8";
  const BOARD = "#a97c52", TILE = "#cbe7a6", TILE_LIP = "#93c46c", TILE_FIX = "#bfdd9a", TILE_FIX_LIP = "#86b862", TILE_LINE = "#82b35e";   // G2 (2026-12-31): deeper turf squares set in soil
  const SOIL = "#c98f5e", SOIL_D = "#a87148", SOIL_LIP = "#b07a4c", LEAF = "#7cc46a", LEAF_D = "#5ea94f", LEAF_L = "#a6dc8c";
  const PETALS = [["#ff9fb2", "#ffd45e"], ["#ffd45e", "#f08a6e"], ["#f08a6e", "#ffe7a3"], ["#f5a85a", "#fff0c8"]];
  // a piece's colours: [body, groove, light]. Glow-up 2026-12-29: dry pieces are their own full colours (no washed-out
  // look); a wet piece shows the rain in its groove and a few beads of water instead
  const COL = {
    G: { wet: ["#e2b97f", "#c99a62", "#f0d3a4"], dry: ["#e2b97f", "#c99a62", "#f0d3a4"] },
    L: { wet: [LEAF, LEAF_D, LEAF_L], dry: [LEAF, LEAF_D, LEAF_L] },
    R: { wet: [LEAF, LEAF_D, LEAF_L], dry: [LEAF, LEAF_D, LEAF_L] },
    S: { wet: ["#e59a72", "#c47552", "#f3bc9c"], dry: ["#e59a72", "#c47552", "#f3bc9c"] },
    B: { wet: ["#a9c3d3", "#86a6ba", "#cfdde6"], dry: ["#a9c3d3", "#86a6ba", "#cfdde6"] },
  };
  const VEC = { N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0] };

  function rngOf(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* ---------- tiles and pieces ---------- */
  const T = 45;   // a tile's half size
  // a turf square: flat top, a deeper lip along its bottom so it reads as a raised square of lawn (glow-up 2026-12-29)
  function tile(fill = TILE, line = true, lip = TILE_LIP) {
    return `<rect x="${-T}" y="${-T}" width="${2 * T}" height="${2 * T}" rx="13" fill="${lip}"/>` +
      `<rect x="${-T}" y="${-T}" width="${2 * T}" height="${2 * T - 7}" rx="13" fill="${fill}"/>` +
      (line ? `<rect x="${-T}" y="${-T}" width="${2 * T}" height="${2 * T}" rx="13" fill="none" stroke="${TILE_LINE}" stroke-width="2.4"/>` : "");
  }
  // an empty spot in the garden: a dashed "plant here" outline, and now and then a tuft of grass or a clover
  function slot(v = 0) {
    let s = tile(TILE, true) + `<rect x="-34" y="-35" width="68" height="64" rx="10" fill="none" stroke="#a3cf80" stroke-width="2.2" stroke-dasharray="6 7" stroke-linecap="round"/>`;
    // a dew glint on some squares: a small cream four-point spark (never blue, so it is never read as a raindrop; G2)
    const dv = Math.imul(Math.abs(v | 0) + 11, 2654435761) >>> 0;
    if (dv % 5 === 2) { const [x, y] = [[26, -26], [-27, 24], [25, 22], [-26, -25]][(dv >>> 3) % 4]; s += `<path transform="translate(${x} ${y})" d="M0 -7Q1.2 -1.2 7 0Q1.2 1.2 0 7Q-1.2 1.2 -7 0Q-1.2 -1.2 0 -7Z" fill="#fffaf3" stroke="#82b35e" stroke-width="1.5" stroke-linejoin="round"/>`; }
    const tuft = [[-30, 33], [28, 33], [30, -27]][v % 3];
    if (v % 4 === 1) s += `<path d="M${tuft[0] - 4} ${tuft[1]}Q${tuft[0] - 5} ${tuft[1] - 6} ${tuft[0] - 7} ${tuft[1] - 8}M${tuft[0]} ${tuft[1]}V${tuft[1] - 9}M${tuft[0] + 4} ${tuft[1]}Q${tuft[0] + 5} ${tuft[1] - 6} ${tuft[0] + 7} ${tuft[1] - 8}" fill="none" stroke="#8fc070" stroke-width="2.6" stroke-linecap="round"/>`;
    else if (v % 4 === 3) { const [x, y] = [[26, 30], [-28, -28], [-30, 30]][v % 3]; s += [0, 120, 240].map((a) => `<circle cx="${f1(x + Math.cos(a * Math.PI / 180) * 3.6)}" cy="${f1(y + Math.sin(a * Math.PI / 180) * 3.6)}" r="3.4" fill="#a6d48a" stroke="#7fb262" stroke-width="1.4"/>`).join(""); }
    return s;
  }
  // the ground under a lantern or a caterpillar: plain turf, no "plant here" outline (nothing can go there)
  const ground1 = () => tile(TILE_FIX, true, TILE_FIX_LIP);
  // the outline round a piece's tile (drawn last, so the piece sits inside it)
  const tileRim = (w = 2.6) => `<rect x="${-T}" y="${-T}" width="${2 * T}" height="${2 * T}" rx="13" fill="none" stroke="${O}" stroke-width="${w}"/>`;
  // a fixed piece is screwed down: four little brass screw heads in the tile's corners
  const screws = () => [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => `<circle cx="${a * 33}" cy="${b * 33 - (b > 0 ? 3 : 0)}" r="6" fill="#d9a93e" stroke="${O}" stroke-width="2.2"/><path d="M${a * 33 - 3.4} ${b * 33 - (b > 0 ? 3 : 0)}H${a * 33 + 3.4}" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/>`).join("");
  // a chute: a thick outlined band along a path, with a groove down its middle (blue water in it when it's wet)
  function chute(d, body, groove, w = 22, wet = false) {
    return `<path d="${d}" fill="none" stroke="${O}" stroke-width="${w + 5}" stroke-linecap="butt" stroke-linejoin="round"/>` +
      `<path d="${d}" fill="none" stroke="${body}" stroke-width="${w}" stroke-linecap="butt" stroke-linejoin="round"/>` +
      `<path d="${d}" fill="none" stroke="${wet ? WATER : groove}" stroke-width="${wet ? 6 : 4}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  // the gutter: a wooden trough straight across the cell, its end grain showing, an iron strap and nail at each end
  function gutter(c, wet) {
    const [b, g, l] = c;
    let s = chute(`M-${T} ${SY}H${T}`, b, g, 24, wet);
    s += `<path d="M-38 ${SY - 8}H-24M6 ${SY - 8}H20M-12 ${SY + 8}H2M24 ${SY + 8}H36" stroke="${l}" stroke-width="2.6" stroke-linecap="round"/>`;
    s += [-30, 30].map((x) => `<rect x="${x - 4}" y="${SY - 15}" width="8" height="30" rx="2.5" fill="#9aa3a8" stroke="${O}" stroke-width="2.2"/><circle cx="${x}" cy="${SY - 9}" r="1.7" fill="${O}"/><circle cx="${x}" cy="${SY + 9}" r="1.7" fill="${O}"/>`).join("");
    return s;
  }
  // a leaf: a broad leaf blade curling from the top of the cell out to one side (dir -1 left, 1 right). The water runs
  // down its midrib, and a drop hangs off its pointed tip, so the tip shows which way it throws the rain. The left leaf
  // is drawn from mirrored numbers, never with a mirroring transform (the pop-in flip, 2026-12-29).
  // the blade's outline and veins, worked out once along the midrib curve M0 -T Q0 SY T+1 SY (for a right leaf)
  const LEAFGEO = (function () {
    const P0 = [0, -T], P1 = [0, SY], P2 = [T - 4, SY], n = 18;
    const at = (t) => [0, 1].map((k) => (1 - t) * (1 - t) * P0[k] + 2 * t * (1 - t) * P1[k] + t * t * P2[k]);
    const dir = (t) => { const d = [0, 1].map((k) => 2 * (1 - t) * (P1[k] - P0[k]) + 2 * t * (P2[k] - P1[k])), L = Math.hypot(d[0], d[1]); return [d[0] / L, d[1] / L]; };
    const wid = (t) => 6 + 14 * Math.sin(Math.PI * Math.min(1, t * 0.95)) ** 0.9 * (t < 0.15 ? t / 0.15 * 0.6 + 0.4 : 1) - (t > 0.9 ? (t - 0.9) * 50 : 0);
    const L = [], R = [], light = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, [x, y] = at(t), [dx, dy] = dir(t), w = Math.max(0, wid(t));
      L.push([x - dy * w, y + dx * w]); R.push([x + dy * w, y - dx * w]);
      if (t >= 0.2 && t <= 0.62) light.push([x + dy * w * 0.78, y - dx * w * 0.78]);
    }
    const blade = [...L, [T, SY], ...R.reverse()];
    // the sunny half's light patch (between the midrib and the upper edge, flat, no outline)
    const lp = [...light, ...light.slice().reverse().map(([x, y], k) => { const t = 0.62 - k * (0.42 / (light.length - 1)), [mx, my] = at(t); return [(x + mx * 2) / 3, (y + my * 2) / 3]; })];
    const veins = [];
    [0.3, 0.5, 0.7].forEach((t) => { const [x, y] = at(t), [dx, dy] = dir(t), w = wid(t) * 0.7;
      [1, -1].forEach((sd) => veins.push([[x, y], [x + sd * -dy * w + dx * 7, y + sd * dx * w + dy * 7]])); });
    return { blade, lp, veins };
  })();
  const pts = (list, k) => list.map(([x, y]) => `${f1(x * k)} ${f1(y)}`).join("L");
  function leafChute(k, c, wet) {
    const [b, g, l] = c, X = (x) => f1(x * k);
    let s = "";
    // the stem at the top, curling back
    const stem = `M0 -${T}Q${X(-2)} -${T + 7} ${X(-10)} -${T + 5}Q${X(-14)} -${T + 3} ${X(-12)} -${T}`;
    s += `<path d="${stem}" fill="none" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="${stem}" fill="none" stroke="${LEAF_D}" stroke-width="2.4" stroke-linecap="round"/>`;
    s += `<path d="M${pts(LEAFGEO.blade, k)}Z" fill="${b}" ${ol(2.8)}/>`;
    s += `<path d="M${pts(LEAFGEO.lp, k)}Z" fill="${l}"/>`;
    // the midrib, where the water runs, and the veins off it
    s += `<path d="M0 -${T}Q0 ${SY} ${X(T - 4)} ${SY}" fill="none" stroke="${wet ? WATER : g}" stroke-width="${wet ? 6 : 4}" stroke-linecap="round"/>`;
    s += `<path d="${LEAFGEO.veins.map(([[x1, y1], [x2, y2]]) => `M${X(x1)} ${f1(y1)}L${X(x2)} ${f1(y2)}`).join("")}" fill="none" stroke="${g}" stroke-width="2.6" stroke-linecap="round"/>`;
    // the drop on the tip
    s += `<path d="M${X(T - 6)} ${SY + 9}C${X(T - 10)} ${SY + 15} ${X(T - 10)} ${SY + 20} ${X(T - 6)} ${SY + 21}C${X(T - 2)} ${SY + 20} ${X(T - 2)} ${SY + 15} ${X(T - 6)} ${SY + 9}Z" fill="${WATER}" ${ol(2)}/>`;
    return s;
  }
  // the splitter: a forked clay channel, a little terracotta trough that parts the rain from above into two runs
  function splitter(c, wet) {
    const [b, g, l] = c, top = -22;
    const arms = [`M0 -${T}V${top}Q0 ${SY} -${T} ${SY}`, `M0 -${T}V${top}Q0 ${SY} ${T} ${SY}`];
    let s = arms.map((d) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="27" stroke-linecap="butt" stroke-linejoin="round"/>`).join("");
    s += arms.map((d) => `<path d="${d}" fill="none" stroke="${b}" stroke-width="22" stroke-linecap="butt" stroke-linejoin="round"/>`).join("");
    s += `<path d="M-8 ${top + 2}Q0 ${SY - 2} 8 ${top + 2}Z" fill="${b}"/>`;
    // the clay's lighter top lip on each arm
    s += `<path d="M-6 ${-T + 2}V${top - 2}M-40 ${SY - 7}Q-14 ${SY - 8} -9 ${top + 6}M40 ${SY - 7}Q14 ${SY - 8} 9 ${top + 6}" fill="none" stroke="${l}" stroke-width="3" stroke-linecap="round"/>`;
    s += [`M0 -${T - 2}V${top}Q0 ${SY} -${T - 2} ${SY}`, `M0 ${top}Q0 ${SY} ${T - 2} ${SY}`].map((d) => `<path d="${d}" fill="none" stroke="${wet ? WATER : g}" stroke-width="${wet ? 6 : 4}" stroke-linecap="round"/>`).join("");
    s += [[-30, SY + 8], [-20, SY + 8.5], [20, SY + 8.5], [30, SY + 8], [7, -36], [7, -28]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.9" fill="${g}"/>`).join("");
    return s;
  }
  // the bucket: a little tin pail with a handle, two rivets and a ridge
  function bucket(c, wet, full) {
    const [b, g, l] = c;
    let s = `<path d="M-24 -18Q0 -46 24 -18" fill="none" stroke="${O}" stroke-width="5.6" stroke-linecap="round"/><path d="M-24 -18Q0 -46 24 -18" fill="none" stroke="#c7d3da" stroke-width="2.2" stroke-linecap="round"/>`;
    s += `<path d="M-28 -16H28L22 32Q21 36 17 36H-17Q-21 36 -22 32Z" fill="${b}" ${ol(2.8)}/>`;
    s += `<path d="M-19 -6L-15 30" stroke="${l}" stroke-width="5" stroke-linecap="round"/>`;
    s += `<path d="M-26 -2H26M-23 22H23" stroke="${g}" stroke-width="3" stroke-linecap="round"/>`;
    s += `<circle cx="-24" cy="-12" r="2.6" fill="${g}" ${ol(1.6)}/><circle cx="24" cy="-12" r="2.6" fill="${g}" ${ol(1.6)}/>`;
    s += `<ellipse cx="0" cy="-16" rx="28" ry="6" fill="${g}" ${ol(2.6)}/>`;
    if (full) s += `<ellipse cx="0" cy="-15" rx="23" ry="4.2" fill="${WATER}"/><path d="M-12 -15.5h7" stroke="#cfe8f8" stroke-width="2" stroke-linecap="round"/>`;
    return s;
  }
  // a piece on its tile. state: "dry" | "wet"; fixed: screwed down (part of the garden); water: the bucket holds rain
  function piece(type, state = "dry", fixed = false, water = "") {
    const wet = state === "wet", c = COL[type][wet ? "wet" : "dry"];
    let s = fixed ? tile(TILE_FIX, false, TILE_FIX_LIP) : tile(TILE, false);
    if (fixed) s += screws();
    if (type === "G") s += gutter(c, wet);
    else if (type === "L") s += leafChute(-1, c, wet);
    else if (type === "R") s += leafChute(1, c, wet);
    else if (type === "S") s += splitter(c, wet);
    else if (type === "B") s += bucket(c, wet, !!water);
    return s + tileRim(fixed ? 3.4 : 2.6);
  }
  // the tray's picture of a piece (no tile, a little larger)
  // spent: every one of this piece is in the garden (a cream, flat picture, so the tray never shows a faded piece)
  function trayPiece(type, spent = false) {
    const c = spent ? ["#efe3cf", "#cdb796", "#f7efe2"] : COL[type].dry;
    const body = type === "G" ? gutter(c) : type === "L" ? leafChute(-1, c) : type === "R" ? leafChute(1, c) : type === "S" ? splitter(c) : bucket(c);
    return `<svg viewBox="-54 -58 108 108" aria-hidden="true">${body}</svg>`;
  }

  /* ---------- the garden's own things ---------- */
  function rock(v) {
    const shapes = ["M-30 20C-34 6-22-14-4-14C6-22 22-12 22 0C30 2 32 14 28 20Z", "M-28 20C-32 4-20-16-2-16C14-16 28-4 26 8C28 14 28 18 26 20Z", "M-32 20C-30 6-18-6-6-10C2-18 18-16 24-4C30 4 32 14 30 20Z"];
    return tile("#dcc9ab", false, "#c9b290") + `<rect x="${-T}" y="${-T}" width="${2 * T}" height="${2 * T}" rx="13" fill="none" stroke="${O}" stroke-width="2.4"/>` +
      `<path d="${shapes[v % 3]}" fill="#c7bfb2" ${ol(2.6)}/>` +
      `<path d="M-14 -4C-8 -10 2 -11 8 -8" fill="none" stroke="#e3ddd2" stroke-width="5" stroke-linecap="round"/>` +
      // a cap of moss on its top, and a pebble beside it
      `<path d="${["M-18 -9C-12 -16 -2 -17 4 -13C2 -9 -8 -7 -18 -9Z", "M-14 -11C-6 -18 6 -18 12 -13C8 -9 -4 -8 -14 -11Z", "M-6 -9C0 -16 12 -16 18 -9C12 -6 2 -5 -6 -9Z"][v % 3]}" fill="#8fc070" ${ol(2)}/>` +
      `<ellipse cx="${[18, -20, 20][v % 3]}" cy="28" rx="7" ry="5" fill="#b3aa9c" ${ol(2.2)}/>` +
      (v % 2 ? `<path d="M-38 30Q-34 22 -30 30M-34 30L-34 24" fill="none" stroke="${LEAF_D}" stroke-width="2.4" stroke-linecap="round"/>` : "");
  }
  // a flower's face (glow-up 2026-12-29): happy when watered, a sleepy wait as a bud, sad when dry, worried when flooded
  function face(cx, cy, mood, k = 1) {
    const e = 2.6 * k, dx = 3.6 * k;
    const eyes = mood === "sad" ? `<path d="M${f1(cx - dx - 2.2 * k)} ${f1(cy - 0.6 * k)}q${f1(2.2 * k)} ${f1(1.8 * k)} ${f1(4.4 * k)} 0M${f1(cx + dx - 2.2 * k)} ${f1(cy - 0.6 * k)}q${f1(2.2 * k)} ${f1(1.8 * k)} ${f1(4.4 * k)} 0" fill="none" stroke="#4a2f1c" stroke-width="${f1(1.6 * k)}" stroke-linecap="round"/>`
      : `<ellipse cx="${f1(cx - dx)}" cy="${f1(cy - 0.8 * k)}" rx="${f1(e * 0.62)}" ry="${f1(e * 0.85)}" fill="#4a2f1c"/><ellipse cx="${f1(cx + dx)}" cy="${f1(cy - 0.8 * k)}" rx="${f1(e * 0.62)}" ry="${f1(e * 0.85)}" fill="#4a2f1c"/>`;
    const mouth = mood === "happy" ? `<path d="M${f1(cx - 2.4 * k)} ${f1(cy + 2.2 * k)}Q${f1(cx)} ${f1(cy + 4.8 * k)} ${f1(cx + 2.4 * k)} ${f1(cy + 2.2 * k)}" fill="none" stroke="#4a2f1c" stroke-width="${f1(1.5 * k)}" stroke-linecap="round"/>`
      : mood === "worried" ? `<ellipse cx="${f1(cx)}" cy="${f1(cy + 3.2 * k)}" rx="${f1(1.5 * k)}" ry="${f1(1.3 * k)}" fill="#4a2f1c"/>` : "";
    return eyes + mouth + `<ellipse cx="${f1(cx - dx - 2.4 * k)}" cy="${f1(cy + 2.4 * k)}" rx="${f1(1.7 * k)}" ry="${f1(1.1 * k)}" fill="#ff9fb0"/><ellipse cx="${f1(cx + dx + 2.4 * k)}" cy="${f1(cy + 2.4 * k)}" rx="${f1(1.7 * k)}" ry="${f1(1.1 * k)}" fill="#ff9fb0"/>`;
  }
  // a flower bed: soil, a sprout, and (stage) 0 a bud, 1 watered and open, 2 in full bloom (the win). look: "" | "dry" | "flood"
  function flowerBed(v, stage = 0, look = "") {
    const [pet, mid] = PETALS[v % PETALS.length];
    let s = `<rect x="${-T}" y="${-T}" width="${2 * T}" height="${2 * T}" rx="13" fill="${SOIL_LIP}"/><rect x="${-T}" y="${-T}" width="${2 * T}" height="${2 * T - 7}" rx="13" fill="${SOIL}"/><rect x="${-T}" y="${-T}" width="${2 * T}" height="${2 * T}" rx="13" fill="none" ${ol(2.6)}/>`;
    s += `<path d="M-30 26q6-4 12 0M6 30q6-4 12 0M-8 14q5-3 10 0M18 -30q5-3 10 0M-34 -22q5-3 10 0" fill="none" stroke="${SOIL_D}" stroke-width="2.6" stroke-linecap="round"/>`;
    s += `<circle cx="-30" cy="-34" r="2.2" fill="${SOIL_D}"/><circle cx="32" cy="12" r="2" fill="${SOIL_D}"/>`;
    if (look === "flood") s += `<ellipse cx="0" cy="24" rx="38" ry="13" fill="${PUDDLE}" stroke="#7fb4cf" stroke-width="2.6"/>`;
    if (look === "dry") {   // wilting: the stem bends over, the bud droops with a sad face and a leaf goes yellow
      s += `<path d="M0 30C0 12 4 0 16 0" fill="none" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M0 30C0 12 4 0 16 0" fill="none" stroke="${LEAF_D}" stroke-width="3" stroke-linecap="round"/>`;
      s += `<path d="M16 -1C26 -2 30 6 26 14C20 18 12 12 16 -1Z" fill="${pet}" ${ol(2.4)}/>`;
      s += face(21, 6, "sad", 0.9);
      s += `<path d="M0 20c-5 2-13 1-15 8c7 3 13 0 15-8z" fill="#d8c06a" ${ol(2.4)}/>`;
      return s;
    }
    const top = stage ? -8 : 2;
    s += `<path d="M0 32V${top}" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M0 32V${top}" stroke="${LEAF_D}" stroke-width="3" stroke-linecap="round"/>`;
    s += `<path d="M0 22c-3-8-12-11-18-8c2 7 9 11 18 8z" fill="${LEAF}" ${ol(2.4)}/><path d="M0 18c3-8 12-11 18-8c-2 7-9 11-18 8z" fill="${LEAF}" ${ol(2.4)}/>`;
    s += `<path d="M-4 18c-3-3-7-4-10-3M4 14c3-3 7-4 10-3" fill="none" stroke="${LEAF_L}" stroke-width="2" stroke-linecap="round"/>`;
    if (stage === 0) {   // a closed bud
      s += `<path d="M0 ${top + 2}C-10 ${top - 2} -9 ${top - 18} 0 ${top - 22}C9 ${top - 18} 10 ${top - 2} 0 ${top + 2}Z" fill="${pet}" ${ol(2.4)}/>`;
      s += `<path d="M-5 ${top - 1}L0 ${top - 8}L5 ${top - 1}" fill="none" stroke="${LEAF_D}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
      if (look === "flood") s += face(0, top - 12, "worried", 0.85);
    } else {
      // open: five rounded petals round a face (the full bloom of the win is bigger, with a second ring of petals)
      const R = stage === 2 ? 1.18 : 1, cy = f1(top - 14 * R);
      const petal = (a, r, len, fill) => { const t = (a * Math.PI) / 180, x = Math.cos(t) * len * R, y = Math.sin(t) * len * R;
        return `<ellipse cx="${f1(x)}" cy="${f1(cy + y)}" rx="${f1(r * R)}" ry="${f1(r * 0.78 * R)}" transform="rotate(${a} ${f1(x)} ${f1(cy + y)})" fill="${fill}" ${ol(2.4)}/>`; };
      if (stage === 2) for (let k = 0; k < 5; k++) s += petal(-54 + k * 72, 7.4, 14.5, mid);
      for (let k = 0; k < 5; k++) s += petal(-90 + k * 72, 9.6, 11.5, pet);
      s += `<circle cx="0" cy="${cy}" r="${f1(8.4 * R)}" fill="${mid}" ${ol(2.4)}/>`;
      s += face(0, +cy, "happy", 0.82 * R);
    }
    return s;
  }
  // the paper lantern on a little shepherd's-hook stake (don't splash it). look: "" | "splash"
  function lantern(look = "") {
    let s = ground1();
    s += `<path d="M-22 40V-30Q-22 -40 -12 -40Q-2 -40 -2 -32" fill="none" stroke="${O}" stroke-width="6.4" stroke-linecap="round"/><path d="M-22 40V-30Q-22 -40 -12 -40Q-2 -40 -2 -32" fill="none" stroke="#b5875a" stroke-width="2.6" stroke-linecap="round"/>`;
    const d = look === "splash" ? `translate(4 4) rotate(8)` : "";
    s += `<g class="lan" transform="${d}"><path d="M-2 -32V-24" stroke="${O}" stroke-width="2.4"/>`;
    s += `<rect x="-11" y="-26" width="18" height="6" rx="2" fill="#e8c76a" ${ol(2.2)}/>`;
    s += `<ellipse cx="-2" cy="-4" rx="20" ry="19" fill="${look === "splash" ? "#d8806f" : "#f08a6e"}" ${ol(2.8)}/>`;
    s += `<path d="M-2 -22C-12 -14 -12 6 -2 15M-2 -22C8 -14 8 6 -2 15" fill="none" stroke="#c9604c" stroke-width="2.4"/>`;
    s += `<path d="M-20 -4H16" stroke="#f7b39f" stroke-width="2.6" stroke-linecap="round"/>`;
    s += `<rect x="-11" y="12" width="18" height="6" rx="2" fill="#e8c76a" ${ol(2.2)}/><path d="M-2 18V26" stroke="#e8c76a" stroke-width="3" stroke-linecap="round"/></g>`;
    if (look === "splash") s += splash(-2, -6);
    return s;
  }
  // a sleeping caterpillar asleep on a mossy log (don't splash him). look: "" asleep | "splash" woken with a start | "awake" (the win)
  function caterpillar(look = "") {
    let s = ground1();
    // a little mossy log he's asleep on
    s += `<rect x="-40" y="17" width="74" height="20" rx="10" fill="#c79a6a" ${ol(2.6)}/><ellipse cx="34" cy="27" rx="7" ry="10" fill="#e2bf8c" ${ol(2.4)}/><ellipse cx="34" cy="27" rx="2.8" ry="4.4" fill="none" stroke="#b5875a" stroke-width="2"/>`;
    s += `<path d="M-30 29H-8M2 32H18" stroke="#a87b4f" stroke-width="2.4" stroke-linecap="round"/><path d="M-34 18Q-30 12 -24 17Q-20 12 -14 17" fill="#9fcb7f" ${ol(2)}/>`;
    const segs = [[-24, 16], [-12, 10], [0, 9], [12, 11]];
    segs.forEach(([x, y], k) => { s += `<circle cx="${x}" cy="${y}" r="10" fill="${k % 2 ? "#a8d96c" : "#94cc5c"}" ${ol(2.4)}/>`; });
    s += `<circle cx="-18" cy="22" r="0" fill="none"/>`;
    // the head, on the right, with little antennae
    const hx = 25, hy = 2;
    s += `<path d="M${hx - 4} ${hy - 11}Q${hx - 8} ${hy - 22} ${hx - 13} ${hy - 22}M${hx + 4} ${hy - 11}Q${hx + 6} ${hy - 22} ${hx + 12} ${hy - 22}" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>`;
    s += `<circle cx="${hx - 13}" cy="${hy - 22}" r="2.6" fill="#f5c95a" ${ol(1.6)}/><circle cx="${hx + 12}" cy="${hy - 22}" r="2.6" fill="#f5c95a" ${ol(1.6)}/>`;
    s += `<circle cx="${hx}" cy="${hy}" r="13" fill="#b6e07a" ${ol(2.6)}/>`;
    s += `<ellipse cx="${hx - 7}" cy="${hy + 5}" rx="3" ry="2" fill="#ffb0c0"/><ellipse cx="${hx + 8}" cy="${hy + 5}" rx="3" ry="2" fill="#ffb0c0"/>`;
    if (look === "splash") {
      s += `<ellipse cx="${hx - 4}" cy="${hy - 2}" rx="3" ry="4" fill="#fffaf2" ${ol(1.6)}/><ellipse cx="${hx + 5}" cy="${hy - 2}" rx="3" ry="4" fill="#fffaf2" ${ol(1.6)}/>`;
      s += `<circle cx="${hx - 4}" cy="${hy - 1.5}" r="1.5" fill="#4a2f1c"/><circle cx="${hx + 5}" cy="${hy - 1.5}" r="1.5" fill="#4a2f1c"/>`;
      s += `<ellipse cx="${hx + 0.5}" cy="${hy + 6}" rx="2.4" ry="2" fill="#4a2f1c"/>`;
      s += splash(hx - 6, hy - 10);
    } else if (look === "awake") {
      s += `<ellipse cx="${hx - 4}" cy="${hy - 2}" rx="2.4" ry="3.6" fill="#4a2f1c"/><ellipse cx="${hx + 5}" cy="${hy - 2}" rx="2.4" ry="3.6" fill="#4a2f1c"/>`;
      s += `<path d="M${hx - 3} ${hy + 4}Q${hx + 0.5} ${hy + 8} ${hx + 4} ${hy + 4}" fill="none" stroke="#4a2f1c" stroke-width="2" stroke-linecap="round"/>`;
    } else {   // asleep: closed eyes, and a little "z" curl drifting up
      s += `<path d="M${hx - 7} ${hy - 2}Q${hx - 4} ${hy + 1} ${hx - 1} ${hy - 2}M${hx + 2} ${hy - 2}Q${hx + 5} ${hy + 1} ${hx + 8} ${hy - 2}" fill="none" stroke="#4a2f1c" stroke-width="2.2" stroke-linecap="round"/>`;
      s += `<g class="zz"><path d="M${hx + 12} ${hy - 30}h7l-7 7h7" fill="none" stroke="${O}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g>`;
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
      `<path d="M-10 -3C-5 -5 2 -5 6 -4" fill="none" stroke="#f2f9fd" stroke-width="2.6" stroke-linecap="round"/></g>`;
  }

  /* ---------- the sky, the clouds, the pond ---------- */
  // a long flat cloud (one bumpy shape, flat bottom), sleepy eyes; look: "" sleepy | "rain" | "happy"
  function cloud(x, y, look = "") {
    const fill = look === "rain" ? "#e4e9f0" : CREAM;
    let s = `<g transform="translate(${f1(x)} ${f1(y)})">`;
    s += `<path d="M-40 14C-52 14 -52 -2 -39 -4C-33 -20 -14 -24 -4 -16C6 -28 30 -24 36 -6C50 -6 52 14 40 14Z" fill="${fill}" ${ol(3)}/>`;
    if (look === "happy") s += `<path d="M-14 0q4 -5 8 0M6 0q4 -5 8 0" fill="none" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/><path d="M-4 5q4 4 8 0" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>`;
    else s += `<path d="M-14 0q4 4 8 0M6 0q4 4 8 0" fill="none" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>`;
    s += `<ellipse cx="-20" cy="6" rx="4" ry="2.6" fill="#ffc4cf"/><ellipse cx="20" cy="6" rx="4" ry="2.6" fill="#ffc4cf"/>`;
    return s + `</g>`;
  }
  const geometry = (p) => {
    const W = p.w * U, H = p.h * U;
    return { W, H, vb: `${-M} ${-SKY - M} ${W + 2 * M} ${H + SKY + POND + 2 * M}`, at: (i) => [(i % p.w) * U + 50, Math.floor(i / p.w) * U + 50], cloudY: -SKY / 2 - 2 };
  };
  // the sky strip over the garden (sun: the sky after the rain), with two far-off flat clouds in its corners
  function sky(p, sun = false) {
    const W = p.w * U, y0 = -SKY, h = SKY - 6;   // as wide as the stone kerb, its foot tucked under the kerb's top run
    let s = `<rect x="-19" y="${y0}" width="${W + 38}" height="${h}" rx="18" fill="${sun ? "#cdeefb" : "#d6e5f1"}" ${ol(3)}/>`;
    const far = sun ? "#e2f5fd" : "#e3edf6";
    s += `<path d="M6 ${y0 + h - 2}C4 ${y0 + h - 16} 18 ${y0 + h - 22} 28 ${y0 + h - 16}C34 ${y0 + h - 30} 58 ${y0 + h - 30} 62 ${y0 + h - 14}C72 ${y0 + h - 16} 80 ${y0 + h - 8} 78 ${y0 + h - 2}Z" fill="${far}"/>`;
    s += `<path d="M${W - 4} ${y0 + h - 2}C${W - 2} ${y0 + h - 14} ${W - 16} ${y0 + h - 20} ${W - 26} ${y0 + h - 14}C${W - 32} ${y0 + h - 26} ${W - 54} ${y0 + h - 26} ${W - 58} ${y0 + h - 12}C${W - 66} ${y0 + h - 14} ${W - 72} ${y0 + h - 7} ${W - 70} ${y0 + h - 2}Z" fill="${far}"/>`;
    return s;
  }
  // the garden board under the sky: a lawn bed edged all round with round garden stones and tufts of moss
  // (glow-up 2026-12-29), and the lily pond along the bottom that catches the run-off
  function ground(p) {
    const W = p.w * U, H = p.h * U, r = rngOf((p.seed | 0) + 17);
    let s = pond(p);
    s += `<rect x="-8" y="-8" width="${W + 16}" height="${H + 16}" rx="18" fill="${BOARD}" ${ol(3)}/>`;
    // the soil between the turf squares: a few crumbs where four squares meet (G2)
    for (let y = 1; y < p.h; y++) for (let x = 1; x < p.w; x++) if (r() < 0.5) s += `<circle cx="${x * U + (r() - 0.5) * 3}" cy="${y * U + (r() - 0.5) * 3}" r="2.6" fill="#8a6040"/>`;
    s += stones(W, H, r);
    return s;
  }
  const STONE = [["#d9d1c4", "#ebe5da"], ["#cdc4b5", "#e0dacd"], ["#ddd1bc", "#ece3d1"]];
  // a kerb of flat flagstones laid along the bed's edge, end to end with small gaps, a square stone at each corner
  function stones(W, H, r) {
    const A = -19, B = 0, th = B - A;   // the kerb runs from 19 units outside the garden to its edge
    // the soil the kerb is set in shows only in the gaps between the stones (the lawn stays inside)
    let s = `<path d="M${A - 1} ${A + 11}Q${A - 1} ${A - 1} ${A + 11} ${A - 1}H${W - A - 11}Q${W - A + 1} ${A - 1} ${W - A + 1} ${A + 11}V${H - A - 11}Q${W - A + 1} ${H - A + 1} ${W - A - 11} ${H - A + 1}H${A + 11}Q${A - 1} ${H - A + 1} ${A - 1} ${H - A - 11}Z` +
      `M${B} ${B}V${H - B}H${W - B}V${B}Z" fill="#a8835e" fill-rule="evenodd" ${ol(2.6)}/>`;
    const stone = (x, y, w, h, k) => {
      const [c, l] = STONE[k % 3], hor = w > h;
      let q = `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="5.5" fill="${c}" ${ol(2.4)}/>`;
      q += hor ? `<path d="M${f1(x + 5)} ${f1(y + 4)}H${f1(x + w * 0.55)}" stroke="${l}" stroke-width="2.6" stroke-linecap="round"/>`
        : `<path d="M${f1(x + 4)} ${f1(y + 5)}V${f1(y + h * 0.55)}" stroke="${l}" stroke-width="2.6" stroke-linecap="round"/>`;
      if (k % 4 === 1) q += hor ? `<circle cx="${f1(x + w * 0.78)}" cy="${f1(y + h * 0.6)}" r="1.6" fill="#b9ae9c"/>` : `<circle cx="${f1(x + w * 0.6)}" cy="${f1(y + h * 0.75)}" r="1.6" fill="#b9ae9c"/>`;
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
    run(B + g, W - B - g, (x, w, k) => stone(x, A + r() * 1.2, w, th - 1, k));          // the top
    run(B + g, W - B - g, (x, w, k) => stone(x, H + B + 0.6 - r() * 1.2, w, th - 1, k));   // the bottom
    run(B + g, H - B - g, (y, h, k) => stone(A + r() * 1.2, y, th - 1, h, k));          // the left
    run(B + g, H - B - g, (y, h, k) => stone(W + B + 0.6 - r() * 1.2, y, th - 1, h, k));   // the right
    [[A, A], [W, A], [A, H], [W, H]].forEach(([x, y], k) => { s += stone(x - 1, y - 1, th + 2, th + 2, k + 1); });
    // moss tufts tucked between a few stones
    for (let k = 0; k < Math.round((W + H) / 200); k++) {
      const onTop = false, t = 0.1 + r() * 0.8, x = onTop ? W * t : (r() < 0.5 ? A + 3 : W + 3), y = onTop ? (r() < 0.5 ? A + 2 : H + 2) : H * t;
      s += `<path d="M${f1(x - 4)} ${f1(y + 3)}l-2 -6M${f1(x)} ${f1(y + 3)}v-8M${f1(x + 4)} ${f1(y + 3)}l2 -6" stroke="${O}" stroke-width="4.6" stroke-linecap="round"/><path d="M${f1(x - 4)} ${f1(y + 3)}l-2 -6M${f1(x)} ${f1(y + 3)}v-8M${f1(x + 4)} ${f1(y + 3)}l2 -6" stroke="#7fbf62" stroke-width="2.2" stroke-linecap="round"/>`;
    }
    return s;
  }
  // the lily pond: water with ripples, two lily pads (one with a water-lily), and reeds with cattails at each end
  function pond(p) {
    const W = p.w * U, H = p.h * U, y = H + 12, h = POND - 4;
    let s = `<path d="M-6 ${y + 8}C${W * 0.2} ${y} ${W * 0.35} ${y + 10} ${W / 2} ${y + 6}C${W * 0.65} ${y + 2} ${W * 0.8} ${y + 10} ${W + 6} ${y + 6}V${y + h - 8}Q${W + 6} ${y + h} ${W - 4} ${y + h}H4Q-6 ${y + h} -6 ${y + h - 8}Z" fill="${WATER}" ${ol(3)}/>`;
    for (let k = 0; k < p.w; k++) s += `<path class="ripple" d="M${k * U + 32} ${y + 26}q9 -5 18 0" fill="none" stroke="#c3e2f7" stroke-width="3" stroke-linecap="round"/>`;
    // a lily pad: a round pad with a wedge cut to its middle, and a vein or two; one carries a water-lily
    const pad = (x, py, k, lily, a0 = 0) => {
      const R2 = 13, t1 = (a0 - 18) * Math.PI / 180, t2 = (a0 + 18) * Math.PI / 180;
      let q = `<g transform="translate(${f1(x)} ${f1(py)}) scale(${k} ${f1(k * 0.62)})"><path d="M0 0L${f1(Math.cos(t2) * R2)} ${f1(Math.sin(t2) * R2)}A${R2} ${R2} 0 1 1 ${f1(Math.cos(t1) * R2)} ${f1(Math.sin(t1) * R2)}Z" fill="#7cc46a" stroke="${O}" stroke-width="${f1(2.2 / k)}" stroke-linejoin="round"/>` +
        `<path d="M0 0L${f1(-Math.cos(t1 + 0.3) * 9)} ${f1(-Math.sin(t1 + 0.3) * 9)}M0 0L${f1(-Math.cos(t2 - 0.9) * 8)} ${f1(-Math.sin(t2 - 0.9) * 8)}" stroke="${LEAF_D}" stroke-width="${f1(1.8 / k)}" stroke-linecap="round"/></g>`;
      if (lily) q += `<g transform="translate(${f1(x - 2)} ${f1(py - 6)})">` + [-150, -110, -70, -30, -90].map((a) => `<path transform="rotate(${a + 90})" d="M0 0C-4 -4 -3.5 -11 0 -13C3.5 -11 4 -4 0 0Z" fill="#ffc2cf" ${ol(1.6)}/>`).join("") + `<circle cy="-1" r="2.8" fill="#ffd45e" ${ol(1.4)}/></g>`;
      return q;
    };
    s += pad(W * 0.24, y + 30, 1.25, false, 30) + pad(W * 0.52, y + 36, 1, false, 150) + pad(W * 0.76, y + 30, 1.35, true, 60);
    // reeds and cattails standing in the pond's two ends
    const R1 = y + h - 4, reedD = (x, m) => `M${x} ${R1}Q${x - m * 2} ${y + 14} ${x - m * 7} ${y + 6}M${x + m * 6} ${R1}Q${x + m * 6} ${y + 10} ${x + m * 4} ${y + 1}M${x + m * 12} ${R1}Q${x + m * 13} ${y + 18} ${x + m * 18} ${y + 12}`;
    const reeds = (x, m) => `<path d="${reedD(x, m)}" fill="none" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="${reedD(x, m)}" fill="none" stroke="#6fb85e" stroke-width="3.6" stroke-linecap="round"/>` +
      `<rect x="${f1(x + m * 5 - 3.4)}" y="${y + 6}" width="6.8" height="13" rx="3.4" fill="#a8744a" ${ol(2)}/>`;
    s += reeds(14, 1) + reeds(W - 14, -1);
    return s;
  }

  /* ---------- the rain's path through a cell ---------- */
  // a stream from the side it comes in to where it goes (cell-local, centred on 0, 0). Returns the path's d.
  // Side water always runs at the gutter's level (SY), so streams join up from cell to cell.
  function streamPath(seg, type) {
    const from = seg.from, to = seg.to, ax = from === "W" ? -50 : 50;
    if (to === "S") return from === "N" ? "M0 -50V50" : `M${ax} ${SY}Q0 ${SY} 0 50`;
    if (to === "W" || to === "E") {
      const bx = to === "W" ? -50 : 50;
      return from === "N" ? `M0 -50Q0 ${SY} ${bx} ${SY}` : `M${ax} ${SY}H${bx}`;
    }
    if (to === "WE") return "M0 -50V-22";   // the splitter: onto its peak (the two branches are splitBranches)
    // it stops here: in the flower bed, on the lantern or caterpillar, in the bucket, or on a rock or a piece's back
    if (from === "N") {
      const y = to === "drink" ? -30 : to === "splash" ? -24 : to === "catch" ? -20 : type === "#" ? -18 : type === "G" ? -14 : type === "S" ? -30 : -36;
      return `M0 -50V${y}`;
    }
    const k = to === "drink" ? 0.55 : to === "catch" ? 0.62 : 0.5;
    return `M${ax} ${SY}H${f1(ax * k)}`;
  }
  const splitBranches = () => [`M0 -22Q0 ${SY} -50 ${SY}`, `M0 -22Q0 ${SY} 50 ${SY}`];
  // where the little puddle goes when a stream stops on something
  function stopSpot(seg, type) {
    if (seg.from === "N") return type === "#" ? [0, -16] : type === "G" ? [0, -11] : type === "S" ? [0, -30] : [0, -34];
    return [(seg.from === "W" ? -50 : 50) * 0.42, 6];
  }

  /* ---------- the win ---------- */
  const sparkle = (x, y, r, c = "#fff0b8") => `<path transform="translate(${f1(x)} ${f1(y)})" d="M0 ${-r}Q${r * 0.18} ${-r * 0.18} ${r} 0Q${r * 0.18} ${r * 0.18} 0 ${r}Q${-r * 0.18} ${r * 0.18} ${-r} 0Q${-r * 0.18} ${-r * 0.18} 0 ${-r}Z" fill="${c}" stroke="${O}" stroke-width="${f1(Math.max(1.4, r * 0.16))}" stroke-linejoin="round"/>`;
  function sun(x, y, k = 1) {
    let s = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${k})">`;
    for (let a = 0; a < 8; a++) { const t = (a * Math.PI) / 4, c = Math.cos(t), n = Math.sin(t); s += `<path d="M${f1(c * 30)} ${f1(n * 30)}L${f1(c * 42)} ${f1(n * 42)}" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M${f1(c * 30)} ${f1(n * 30)}L${f1(c * 42)} ${f1(n * 42)}" stroke="#f9cf4f" stroke-width="3.4" stroke-linecap="round"/>`; }
    s += `<circle r="24" fill="#f9cf4f" ${ol()}/><path d="M-12 -2q4 -5 8 0M4 -2q4 -5 8 0" fill="none" stroke="#4a2f1c" stroke-width="2.6" stroke-linecap="round"/><path d="M-6 7Q0 12 6 7" fill="none" stroke="#4a2f1c" stroke-width="2.4" stroke-linecap="round"/>`;
    s += `<ellipse cx="-14" cy="6" rx="4" ry="2.6" fill="#ffb0a0"/><ellipse cx="14" cy="6" rx="4" ry="2.6" fill="#ffb0a0"/>`;
    return s + `</g>`;
  }
  // a little flower that pops up in the grass for the win (one of four colours)
  function bloom(x, y, v, k = 1) {
    const [pet, mid] = PETALS[v % PETALS.length];
    let s = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${k})"><path d="M0 14V0" stroke="${O}" stroke-width="5.6" stroke-linecap="round"/><path d="M0 14V0" stroke="${LEAF_D}" stroke-width="2.2" stroke-linecap="round"/>`;
    s += `<path d="M0 10c-2-6-8-8-12-6c1 5 6 8 12 6z" fill="${LEAF}" ${ol(2)}/>`;
    for (let a = 0; a < 5; a++) { const t = (-90 + a * 72) * Math.PI / 180; s += `<circle cx="${f1(Math.cos(t) * 7)}" cy="${f1(Math.sin(t) * 7 - 6)}" r="5.6" fill="${pet}" ${ol(2)}/>`; }
    return s + `<circle cy="-6" r="4.4" fill="${mid}" ${ol(2)}/></g>`;
  }
  const RAINBOW = ["#ee7a6e", "#f5a85a", "#f5d164", "#8fcf7c", "#7fb6e8", "#b4a6e0"];
  // the rainbow: a round arch over the garden, its feet in the pond on either side (each band as its two halves)
  function rainbowBands(p) {
    const W = p.w * U, H = p.h * U, cx = W / 2, base = H + 18, RX = W / 2 - 16, RY = Math.min(RX * 1.08, H + 18);
    return RAINBOW.map((c, k) => { const rx = RX - k * 10, ry = RY - k * 10; const top = f1(base - ry);   // two halves, each from its foot up to the top, so it grows from both feet at once
      return { c, d: [`M${f1(cx - rx)} ${base}A${f1(rx)} ${f1(ry)} 0 0 1 ${cx} ${top}`, `M${f1(cx + rx)} ${base}A${f1(rx)} ${f1(ry)} 0 0 0 ${cx} ${top}`] }; });
  }

  // the win card's picture: a flower bed in full bloom under a little cloud with the sun peeking out
  function thumb() {
    return `<svg viewBox="-80 -86 160 150" aria-hidden="true">${sun(42, -56, 0.62)}${cloud(-14, -56, "happy")}` +
      `<g transform="translate(0 16) scale(0.95)">${flowerBed(0, 2)}</g>${bloom(-58, 52, 1, 1)}${bloom(58, 50, 2, 0.9)}` +
      `${sparkle(-56, -12, 7)}${sparkle(60, 4, 5)}</svg>`;
  }
  // the title plate's ornament: a little cloud with a raindrop falling from it
  function ornament() { return `<svg viewBox="-56 -34 112 92" aria-hidden="true"><g class="orn-bob">${cloud(0, 0)}<g class="orn-drop">${drop(0, 36, 1.15)}</g></g></svg>`; }


  // the windmill on the hill behind the hedge (Windmill Garden; G2 2026-12-31): a plastered tower with a light and a
  // shade side and stone courses, a shingled cap, four lattice sails, a braced door, a lit window with a flower box.
  // Stands on (0, 0), about 120 tall.
  function windmill() {
    let s = `<ellipse cx="0" cy="1" rx="30" ry="4" fill="#8fb878"/>`;
    s += `<path d="M-24 0L-16 -70H16L24 0Z" fill="#efe4cf" ${ol(2.6)}/><path d="M-24 0L-16 -70H-6L-10 0Z" fill="#f8f0e0"/><path d="M10 0L8 -70H16L24 0Z" fill="#d9c9ac"/><path d="M-24 0L-16 -70H16L24 0Z" fill="none" ${ol(2.6)}/>`;
    s += `<path d="M-21.5 -22H21.5M-19 -46H19" stroke="#c9b693" stroke-width="1.6" stroke-linecap="round"/><path d="M-12 -34h6M6 -58h6M-14 -10h5" stroke="#c9b693" stroke-width="1.6" stroke-linecap="round"/>`;
    s += `<path d="M-7 0V-14A7 7 0 0 1 7 -14V0Z" fill="#a8743f" ${ol(2.2)}/><path d="M-4 -3L4 -12" stroke="#8a5a3a" stroke-width="1.6"/><path d="M-7 -7h3" stroke="#e0bd72" stroke-width="2" stroke-linecap="round"/><circle cx="4" cy="-6" r="1.2" fill="#e0bd72"/>`;
    s += `<rect x="-5" y="-50" width="10" height="11" rx="5" fill="#ffe08a" ${ol(2)}/><path d="M0 -50V-39" stroke="${O}" stroke-width="1.4"/><rect x="-8" y="-39" width="16" height="5" rx="1.5" fill="#c48e58" ${ol(1.8)}/><circle cx="-4" cy="-40.5" r="2" fill="#ff9fb2" ${ol(1.2)}/><circle cx="1" cy="-41" r="2" fill="#ffd45e" ${ol(1.2)}/><circle cx="5" cy="-40.5" r="2" fill="#ff9fb2" ${ol(1.2)}/>`;
    s += `<path d="M-20 -68Q0 -100 20 -68Z" fill="#e8806b" ${ol(2.6)}/><path d="M-12 -77Q0 -94 4 -92" fill="none" stroke="#f3a593" stroke-width="2.4" stroke-linecap="round"/><path d="M-15 -73Q0 -80 15 -73M-9 -82Q0 -87 9 -82" fill="none" stroke="#c9604c" stroke-width="1.5"/>`;
    const blade = (a) => `<g transform="rotate(${a})"><path d="M0 0V-46" ${ol(2.4)}/><rect x="1.5" y="-46" width="12" height="32" rx="1" fill="#fffaf3" ${ol(1.8)}/><path d="M1.5 -38h12M1.5 -30h12M1.5 -22h12M7.5 -46v32" stroke="#b98c5a" stroke-width="1.2"/></g>`;
    s += `<g class="mill-sails" transform="translate(0 -74)"><g>${blade(20)}${blade(110)}${blade(200)}${blade(290)}</g><circle r="5" fill="#f2c66d" ${ol(2.2)}/><circle r="1.6" fill="${O}"/></g>`;
    return s;
  }
  return { windmill, O, U, M, SKY, POND, T, WATER, WATER_D, PUDDLE, PETALS, COL, VEC, rngOf, tile, slot, tileRim, piece, trayPiece, rock, flowerBed, lantern, caterpillar, splash, drop, puddle,
    cloud, geometry, sky, ground, pond, streamPath, splitBranches, stopSpot, SY, sparkle, sun, bloom, rainbowBands, thumb, ornament };
})();
