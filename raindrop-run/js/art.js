/* Raindrop Run art: a garden under rain clouds, drawn in SVG in the house style (flat fills, one #7a4e32 outline, round
 * joins, never pure white). Every cell is 100 units; a cell's drawing is centred on (0, 0). The look follows the
 * approved mock-up: a pale sky strip with long flat clouds over the garden, soft green tiles, muted gutters and leaf
 * chutes that brighten when the rain runs through them, terracotta splitters, grey rocks, soil beds that bloom. The
 * pond along the bottom catches whatever runs off. */
window.ART = (function () {
  "use strict";
  const O = "#7a4e32", CREAM = "#fffaf3", U = 100, M = 22, SKY = 92, POND = 46, SY = -4;
  const ol = (w = 3) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const f1 = (n) => Math.round(n * 10) / 10;
  const WATER = "#8fc6f0", WATER_D = "#5f9fd6", PUDDLE = "#cfe7f8";
  const BOARD = "#cfe6ad", TILE = "#e8f3da", TILE_FIX = "#dbe9c5", TILE_LINE = "#b9d595";
  const SOIL = "#c98f5e", SOIL_D = "#a87148", LEAF = "#7cc46a", LEAF_D = "#5ea94f";
  const PETALS = [["#ff9fb2", "#ffd45e"], ["#ffd45e", "#f08a6e"], ["#f08a6e", "#ffe7a3"], ["#f5a85a", "#fff0c8"]];
  // a piece's colours: [body, groove] when the rain runs through it, and muted when it's dry (so live streams stand out)
  const COL = {
    G: { wet: ["#e2b97f", "#d5a66c"], dry: ["#ecd3ab", "#e0c08f"] },
    L: { wet: [LEAF, LEAF_D], dry: ["#b9dfa2", "#a2d189"] },
    R: { wet: [LEAF, LEAF_D], dry: ["#b9dfa2", "#a2d189"] },
    S: { wet: ["#e59a72", "#c97a55"], dry: ["#efc0a6", "#e3a98a"] },
    B: { wet: ["#a9c3d3", "#86a6ba"], dry: ["#c6d6df", "#aec3cf"] },
  };
  const VEC = { N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0] };

  function rngOf(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* ---------- tiles and pieces ---------- */
  const T = 45;   // a tile's half size
  function tile(fill = TILE, line = true) {
    return `<rect x="${-T}" y="${-T}" width="${2 * T}" height="${2 * T}" rx="13" fill="${fill}"${line ? ` stroke="${TILE_LINE}" stroke-width="2.4"` : ""}/>`;
  }
  // an empty spot in the garden: a dashed "plant here" outline, and now and then a little tuft of grass
  function slot(v = 0) {
    let s = tile(TILE, true) + `<rect x="-35" y="-35" width="70" height="70" rx="10" fill="none" stroke="#cde3b2" stroke-width="2" stroke-dasharray="6 7" stroke-linecap="round"/>`;
    const tuft = [[-30, 34], [28, 34], [30, -26]][v % 3];
    if (v % 4 === 1) s += `<path d="M${tuft[0] - 4} ${tuft[1]}Q${tuft[0] - 5} ${tuft[1] - 6} ${tuft[0] - 7} ${tuft[1] - 8}M${tuft[0]} ${tuft[1]}V${tuft[1] - 9}M${tuft[0] + 4} ${tuft[1]}Q${tuft[0] + 5} ${tuft[1] - 6} ${tuft[0] + 7} ${tuft[1] - 8}" fill="none" stroke="#9fcb7f" stroke-width="2.6" stroke-linecap="round"/>`;
    return s;
  }
  // the ground under a lantern or a caterpillar: plain grass, no "plant here" outline (nothing can go there)
  const ground1 = () => `<rect x="${-T}" y="${-T}" width="${2 * T}" height="${2 * T}" rx="13" fill="${TILE_FIX}" stroke="${TILE_LINE}" stroke-width="2.4"/>`;
  // the outline round a piece's tile (drawn last, so the piece sits inside it)
  const tileRim = (w = 2.6) => `<rect x="${-T}" y="${-T}" width="${2 * T}" height="${2 * T}" rx="13" fill="none" stroke="${O}" stroke-width="${w}"/>`;
  // a fixed piece is screwed down: four little brass screw heads in the tile's corners
  const screws = () => [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => `<circle cx="${a * 33}" cy="${b * 33}" r="4.2" fill="#e8c76a" stroke="${O}" stroke-width="1.8"/><path d="M${a * 33 - 2.4} ${b * 33}H${a * 33 + 2.4}" stroke="${O}" stroke-width="1.5" stroke-linecap="round"/>`).join("");
  // a chute: a thick outlined band along a path, with a groove down its middle
  function chute(d, body, groove, w = 22) {
    return `<path d="${d}" fill="none" stroke="${O}" stroke-width="${w + 5}" stroke-linecap="butt" stroke-linejoin="round"/>` +
      `<path d="${d}" fill="none" stroke="${body}" stroke-width="${w}" stroke-linecap="butt" stroke-linejoin="round"/>` +
      `<path d="${d}" fill="none" stroke="${groove}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  // the gutter: a wooden chute straight across the cell, a bracket holding it at each end
  function gutter(c) {
    const [b, g] = c;
    return chute(`M-${T} ${SY}H${T}`, b, g) +
      `<path d="M-30 ${SY - 13}V${SY + 13}M30 ${SY - 13}V${SY + 13}" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>`;
  }
  // a leaf: a broad leaf blade curling from the top of the cell out to one side (dir -1 left, 1 right). The water runs
  // down its midrib, and a drop hangs off its pointed tip, so the tip shows which way it throws the rain.
  // the leaf blade's outline and veins, worked out once along the midrib curve M0 -T Q0 SY T+1 SY (for a right leaf)
  const [BLADE, VEINS] = (function () {
    const P0 = [0, -T], P1 = [0, SY], P2 = [T + 1, SY], n = 18;
    const at = (t) => [0, 1].map((k) => (1 - t) * (1 - t) * P0[k] + 2 * t * (1 - t) * P1[k] + t * t * P2[k]);
    const dir = (t) => { const d = [0, 1].map((k) => 2 * (1 - t) * (P1[k] - P0[k]) + 2 * t * (P2[k] - P1[k])), L = Math.hypot(d[0], d[1]); return [d[0] / L, d[1] / L]; };
    const wid = (t) => 6 + 13 * Math.sin(Math.PI * Math.min(1, t * 0.95)) ** 0.9 * (t < 0.15 ? t / 0.15 * 0.6 + 0.4 : 1) - (t > 0.9 ? (t - 0.9) * 50 : 0);
    const L = [], R = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, [x, y] = at(t), [dx, dy] = dir(t), w = Math.max(0, wid(t));
      L.push([x - dy * w, y + dx * w]); R.push([x + dy * w, y - dx * w]);
    }
    const tip = [T + 5, SY];
    const pts = [...L, tip, ...R.reverse()];
    const d = "M" + pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join("L") + "Z";
    let v = "";
    [0.3, 0.5, 0.7].forEach((t) => { const [x, y] = at(t), [dx, dy] = dir(t), w = wid(t) * 0.7;
      [1, -1].forEach((sd) => { v += `M${f1(x)} ${f1(y)}L${f1(x + sd * -dy * w + dx * 7)} ${f1(y + sd * dx * w + dy * 7)}`; }); });
    return [d, v];
  })();
  function leafChute(dir, c) {
    const [b, g] = c;
    let s = `<g transform="scale(${dir} 1)">`;
    // the stem at the top
    s += `<path d="M0 -${T}Q-2 -${T + 7} -9 -${T + 6}" fill="none" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M0 -${T}Q-2 -${T + 7} -9 -${T + 6}" fill="none" stroke="${LEAF_D}" stroke-width="2.4" stroke-linecap="round"/>`;
    // the blade: built round the midrib, widest just past its middle and drawn to a point at the tip
    s += `<path d="${BLADE}" fill="${b}" ${ol(2.8)}/>`;
    // the midrib, where the water runs, and the veins off it
    s += `<path d="M0 -${T}Q0 ${SY} ${T + 1} ${SY}" fill="none" stroke="${g}" stroke-width="4" stroke-linecap="round"/>`;
    s += `<path d="${VEINS}" fill="none" stroke="${g}" stroke-width="2.6" stroke-linecap="round"/>`;
    // the drop on the tip
    s += `<path d="M${T - 1} ${SY + 9}C${T - 5} ${SY + 15} ${T - 5} ${SY + 20} ${T - 1} ${SY + 21}C${T + 3} ${SY + 20} ${T + 3} ${SY + 15} ${T - 1} ${SY + 9}Z" fill="${WATER}" ${ol(2)}/>`;
    return s + `</g>`;
  }
  // the splitter: a forked clay channel, a little terracotta trough that parts the rain from above into two runs
  function splitter(c) {
    const [b, g] = c, top = -22;
    const arms = [`M0 -${T}V${top}Q0 ${SY} -${T} ${SY}`, `M0 -${T}V${top}Q0 ${SY} ${T} ${SY}`];
    let s = arms.map((d) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="27" stroke-linecap="butt" stroke-linejoin="round"/>`).join("");
    s += arms.map((d) => `<path d="${d}" fill="none" stroke="${b}" stroke-width="22" stroke-linecap="butt" stroke-linejoin="round"/>`).join("");
    // the crotch between the two arms, filled in, then the two grooves
    s += `<path d="M-8 ${top + 2}Q0 ${SY - 2} 8 ${top + 2}Z" fill="${b}"/>`;
    s += [`M0 -${T - 2}V${top}Q0 ${SY} -${T - 2} ${SY}`, `M0 ${top}Q0 ${SY} ${T - 2} ${SY}`].map((d) => `<path d="${d}" fill="none" stroke="${g}" stroke-width="4" stroke-linecap="round"/>`).join("");
    // a clay rim of little pressed dots along the top
    s += [[-32, SY - 7], [-22, SY - 8], [22, SY - 8], [32, SY - 7], [-7, -36], [7, -36]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.9" fill="${g}"/>`).join("");
    return s;
  }
  // the bucket: a little tin pail with a handle
  function bucket(c) {
    const [b, g] = c;
    return `<path d="M-24 -18Q0 -46 24 -18" fill="none" stroke="${O}" stroke-width="5.6" stroke-linecap="round"/><path d="M-24 -18Q0 -46 24 -18" fill="none" stroke="#c7d3da" stroke-width="2.2" stroke-linecap="round"/>` +
      `<path d="M-28 -16H28L22 32Q21 36 17 36H-17Q-21 36 -22 32Z" fill="${b}" ${ol(2.8)}/>` +
      `<path d="M-26 -4H26M-23 20H23" stroke="${g}" stroke-width="3" stroke-linecap="round"/>` +
      `<ellipse cx="0" cy="-16" rx="28" ry="6" fill="${g}" ${ol(2.6)}/>`;
  }
  // a piece on its tile. state: "dry" | "wet"; fixed: screwed down (part of the garden); ghost: the tray's drag shadow
  function piece(type, state = "dry", fixed = false, water = "") {
    const c = COL[type][state === "wet" ? "wet" : "dry"];
    let s = tile(fixed ? TILE_FIX : TILE, false);
    if (fixed) s += screws();
    if (type === "G") s += gutter(c);
    else if (type === "L") s += leafChute(-1, c);
    else if (type === "R") s += leafChute(1, c);
    else if (type === "S") s += splitter(c);
    else if (type === "B") s += bucket(c);
    if (type === "B" && water) s += `<ellipse cx="0" cy="-15" rx="23" ry="4.4" fill="${WATER}"/>`;
    return s + tileRim(fixed ? 3.4 : 2.6);
  }
  // the tray's picture of a piece (no tile, a little larger)
  function trayPiece(type) {
    const c = COL[type].wet;
    const body = type === "G" ? gutter(c) : type === "L" ? leafChute(-1, c) : type === "R" ? leafChute(1, c) : type === "S" ? splitter(c) : bucket(c);
    return `<svg viewBox="-54 -58 108 108" aria-hidden="true">${body}</svg>`;
  }

  /* ---------- the garden's own things ---------- */
  function rock(v) {
    const shapes = ["M-30 20C-34 6-22-14-4-14C6-22 22-12 22 0C30 2 32 14 28 20Z", "M-28 20C-32 4-20-16-2-16C14-16 28-4 26 8C28 14 28 18 26 20Z", "M-32 20C-30 6-18-6-6-10C2-18 18-16 24-4C30 4 32 14 30 20Z"];
    return `<rect x="${-T}" y="${-T}" width="${2 * T}" height="${2 * T}" rx="13" fill="#d6c3a6" stroke="${O}" stroke-width="2.4"/>` +
      `<path d="${shapes[v % 3]}" fill="#c7bfb2" ${ol(2.6)}/>` +
      `<path d="M-14 -4C-8 -10 2 -11 8 -8" fill="none" stroke="#dcd6cc" stroke-width="5" stroke-linecap="round"/>` +
      `<ellipse cx="${[18, -20, 20][v % 3]}" cy="28" rx="7" ry="5" fill="#b3aa9c" ${ol(2.2)}/>` +
      (v % 2 ? `<path d="M-38 30Q-34 22 -30 30M-34 30L-34 24" fill="none" stroke="${LEAF_D}" stroke-width="2.4" stroke-linecap="round"/>` : "");
  }
  // a flower bed: soil, a sprout, and (stage) 0 a bud, 1 watered and open, 2 in full bloom (the win). look: "" | "dry" | "flood"
  function flowerBed(v, stage = 0, look = "") {
    const [pet, mid] = PETALS[v % PETALS.length];
    let s = `<rect x="${-T}" y="${-T}" width="${2 * T}" height="${2 * T}" rx="13" fill="${SOIL}" ${ol(2.6)}/>`;
    s += `<path d="M-30 26q6-4 12 0M6 32q6-4 12 0M-8 14q5-3 10 0" fill="none" stroke="${SOIL_D}" stroke-width="2.6" stroke-linecap="round"/>`;
    if (look === "flood") s += `<ellipse cx="0" cy="24" rx="38" ry="13" fill="${PUDDLE}" stroke="#7fb4cf" stroke-width="2.6"/>`;
    if (look === "dry") {   // wilting: the stem bends over and a leaf goes yellow
      s += `<path d="M0 30C0 12 4 0 16 0" fill="none" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M0 30C0 12 4 0 16 0" fill="none" stroke="${LEAF_D}" stroke-width="3" stroke-linecap="round"/>`;
      s += `<path d="M16 0c7 0 10 5 8 13c-7 0-10-5-8-13z" fill="#d8c06a" ${ol(2.4)}/>`;
      s += `<path d="M0 20c-5 2-13 1-15 8c7 3 13 0 15-8z" fill="${LEAF}" ${ol(2.4)}/>`;
      return s;
    }
    const top = stage ? -8 : 2;
    s += `<path d="M0 32V${top}" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M0 32V${top}" stroke="${LEAF_D}" stroke-width="3" stroke-linecap="round"/>`;
    s += `<path d="M0 22c-3-8-12-11-18-8c2 7 9 11 18 8z" fill="${LEAF}" ${ol(2.4)}/><path d="M0 18c3-8 12-11 18-8c-2 7-9 11-18 8z" fill="${LEAF}" ${ol(2.4)}/>`;
    if (stage === 0) {   // a closed bud
      s += `<path d="M0 ${top + 2}C-9 ${top - 2} -8 ${top - 16} 0 ${top - 20}C8 ${top - 16} 9 ${top - 2} 0 ${top + 2}Z" fill="${pet}" ${ol(2.4)}/>`;
      s += `<path d="M-5 ${top - 1}L0 ${top - 8}L5 ${top - 1}" fill="none" stroke="${LEAF_D}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
    } else {
      const R = stage === 2 ? 1.18 : 1, cy = top - 14 * R;
      s += `<g transform="translate(0 ${f1(cy)}) scale(${R})">`;
      for (let k = 0; k < 5; k++) { const a = (-90 + k * 72) * Math.PI / 180; s += `<circle cx="${f1(Math.cos(a) * 11)}" cy="${f1(Math.sin(a) * 11)}" r="8.4" fill="${pet}" ${ol(2.4)}/>`; }
      s += `<circle r="6.6" fill="${mid}" ${ol(2.4)}/></g>`;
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
  // the sky strip over the garden (sun: the sky after the rain)
  function sky(p, sun = false) {
    const W = p.w * U;
    return `<rect x="-8" y="${-SKY}" width="${W + 16}" height="${SKY - 8}" rx="18" fill="${sun ? "#cdeefb" : "#d9e7f2"}" ${ol(3)}/>`;
  }
  // the garden board under the sky, and the pond along the bottom that catches the run-off
  function ground(p) {
    const W = p.w * U, H = p.h * U, r = rngOf((p.seed | 0) + 17);
    let s = `<rect x="-8" y="-8" width="${W + 16}" height="${H + 16}" rx="18" fill="${BOARD}" ${ol(3)}/>`;
    s += pond(p);
    // grass tufts along the board's edges
    for (let k = 0; k < p.w; k++) if (r() < 0.6) s += `<path d="M${k * U + 30} ${H + 6}l3-8M${k * U + 36} ${H + 6}v-10M${k * U + 42} ${H + 6}l-3-8" stroke="${LEAF_D}" stroke-width="2.6" stroke-linecap="round"/>`;
    return s;
  }
  function pond(p) {
    const W = p.w * U, H = p.h * U, y = H + 12, h = POND - 4;
    let s = `<path d="M-6 ${y + 8}C${W * 0.2} ${y} ${W * 0.35} ${y + 10} ${W / 2} ${y + 6}C${W * 0.65} ${y + 2} ${W * 0.8} ${y + 10} ${W + 6} ${y + 6}V${y + h - 8}Q${W + 6} ${y + h} ${W - 4} ${y + h}H4Q-6 ${y + h} -6 ${y + h - 8}Z" fill="${WATER}" ${ol(3)}/>`;
    for (let k = 0; k < p.w; k++) s += `<path class="ripple" d="M${k * U + 32} ${y + 24}q9 -5 18 0" fill="none" stroke="#c3e2f7" stroke-width="3" stroke-linecap="round"/>`;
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

  return { O, U, M, SKY, POND, T, WATER, WATER_D, PUDDLE, PETALS, COL, VEC, rngOf, tile, slot, tileRim, piece, trayPiece, rock, flowerBed, lantern, caterpillar, splash, drop, puddle,
    cloud, geometry, sky, ground, pond, streamPath, splitBranches, stopSpot, SY, sparkle, sun, bloom, rainbowBands, thumb, ornament };
})();
