/* Cozy Arcade rooms: the Conservatory by the Windmill (room.html?b=conservatory). Unlisted (Jaime, 2026-12-26 night).
 *
 * Jaime: "maybe we should have gone with a... conservatory instead of a garden. That would be so stunning", and the
 * Studio Ghibli direction: "whimsical, lots of detail, beautiful things", less kid-ish. Drawn in the REFINED look
 * from the start (REFINED.md in the hub notes; room-cottage2.js is the worked example).
 *
 * A Victorian glass house: an iron frame with arched panes over a low knee wall, a glass roof, a tiled floor, lush
 * plants, a wicker chair with a plushie, a little tea table, and a potting bench.
 *
 * The games, each with a nod:
 *   Tile Garden       the floor tiles (the first pick is a tile with a flower in the middle)
 *   Carrot Patch      the potting bench: seed trays of carrot tops and seedlings, and a watering can
 *   Lantern Festival  the paper lanterns hanging from the roof (the lanterns' first pick)
 *   Beetle Match      beetles you have found visiting the leaves (read only: finds only, no counts)
 *
 * Movement (all off with reduced motion): leaves stir, lanterns sway, the light drifts, rain runs down the glass
 * (the weather slot), steam from the teapot.
 *
 * Scene: 390 x 600, a front view. The knee wall meets the floor at y 420. The light comes from the upper left. */
(function () {
  "use strict";
  const R = window.COZY_ROOMS, INK = R.INK;
  const S = (w = 2.2) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const W = 390, H = 600, FLOOR = 420, EAVE = 96, KNEE = 336;
  const SUN = "#fff3d6", DIM = "#3a2a1a";
  const g = (x, y, k, s) => `<g transform="translate(${x} ${y})${k === 1 ? "" : ` scale(${k})`}">${s}</g>`;
  const inner = (svg) => svg.replace(/^<svg[^>]*>|<\/svg>$/g, "");
  // contact shadows: the shared refined helper (rooms.js rooms8), with the same look drawn here if it is missing
  const contact = (cx, cy, rx, ry) => R.refined ? R.refined.contactShadow({ cx, cy, rx, ry }) : `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#5a3e2a" opacity=".16"/>`;
  const G1 = "#4f7a45", G2 = "#6e9a52", G3 = "#97b872", G4 = "#5d8a50", GD = "#3f6338";

  // ---------- options ----------
  // the iron frame: a base, its shade, its light edge
  const FRAMES = [
    { id: "verdigris", name: "Verdigris", a: "#7fa39a", b: "#5f8279", c: "#a3c2b8" },
    { id: "white", name: "Painted White", a: "#ece6d8", b: "#c9c1ae", c: "#faf6ec" },
    { id: "sage", name: "Sage Green", a: "#9aa886", b: "#7b8a68", c: "#b9c4a6" },
    { id: "iron", name: "Black Iron", a: "#4a4a48", b: "#33332f", c: "#6a6a66" },
    { id: "cream", name: "Cream and Brass", a: "#e6d5b0", b: "#c4ad80", c: "#f4e8cc" },
  ];
  const PLANTS = [
    { id: "classic", name: "Palm and Citrus" },
    { id: "fernery", name: "Fernery" },
    { id: "tropical", name: "Monstera and Orchids" },
    { id: "lemons", name: "Lemon Trees" },
  ];
  const TILES = [
    { id: "garden", name: "Tile Garden", a: "#e2d4b4", b: "#a86a4c", c: "#4f6688", d: "#c9a050" },
    { id: "terracotta", name: "Terracotta", a: "#c47a52", b: "#a8603e", c: "#d89a70", d: "#e6c49a" },
    { id: "slate", name: "Slate and Cream", a: "#e8dfca", b: "#5a6470", c: "#8a96a0", d: "#c9bfa6" },
    { id: "green", name: "Green Glaze", a: "#e6dcc0", b: "#5d8a6a", c: "#3f6a55", d: "#c9a050" },
    { id: "rose", name: "Dusty Rose", a: "#ecdcc8", b: "#b87a6e", c: "#8a5a5a", d: "#d9b878" },
  ];
  const CHAIRS = [
    { id: "peacock", name: "Peacock Chair" },
    { id: "wicker", name: "Wicker Armchair" },
    { id: "bistro", name: "Iron Bistro Chair" },
    { id: "rocker", name: "Rocking Chair" },
  ];
  const CUSHIONS = [
    { id: "madder", name: "Madder", a: "#c98478", b: "#a86a5c" },
    { id: "indigo", name: "Indigo", a: "#4f6688", b: "#3e5270" },
    { id: "mustard", name: "Mustard", a: "#d4a843", b: "#b08a30" },
    { id: "moss", name: "Moss", a: "#7d8f55", b: "#65763f" },
    { id: "linen", name: "Linen", a: "#efe4cc", b: "#d2c3a0" },
  ];
  const SETTINGS = [
    { id: "tea", name: "Tea for Two" },
    { id: "cake", name: "Cake Stand" },
    { id: "citrus", name: "Bowl of Oranges" },
    { id: "books", name: "Books and Spectacles" },
    { id: "posy", name: "A Little Posy" },
  ];
  const LANTERNS = [
    { id: "paper", name: "Paper Lanterns" },
    { id: "brass", name: "Brass Lanterns" },
    { id: "globes", name: "Glass Globes" },
    { id: "none", name: "No Lanterns" },
  ];
  const STUFFIES = [
    { id: "lion", name: "Lion" }, { id: "baba", name: "Baba" }, { id: "jingles", name: "Jingles" },
    { id: "cheese", name: "Cheese" }, { id: "skunky", name: "Skunky" }, { id: "snowpig", name: "Snowball" },
  ];
  // the knee wall under the glass
  const WALLS = [
    { id: "brick", name: "Old Brick", a: "#b8735a", b: "#9a5a44", c: "#d0957a" },
    { id: "stone", name: "Pale Stone", a: "#d6cbb2", b: "#b5a88a", c: "#e8dfca" },
    { id: "tile", name: "Green Tile", a: "#7f9f86", b: "#62826a", c: "#a3bfa8" },
    { id: "panel", name: "Painted Panels", a: "#c9d0b4", b: "#a7b090", c: "#dde2cc" },
  ];
  const WEATHER = [
    { id: "sun", name: "Sunny" },
    { id: "rain", name: "Soft Rain" },
    { id: "dusk", name: "Evening" },
  ];

  // ---------- plants (each drawn with its foot at 0,0) ----------
  const leafP = (l, w) => `M0,0 C${w},${-l * .3} ${w},${-l * .75} 0,${-l} C${-w},${-l * .75} ${-w},${-l * .3} 0,0Z`;
  const leaf = (x, y, r, l, w, f, cls = "") => `<g transform="translate(${x} ${y}) rotate(${r})"><path class="${cls}" d="${leafP(l, w)}" fill="${f}" ${S(1.4)}/><path d="M0,-2 V${-l + 3}" stroke="${GD}" stroke-opacity=".5" stroke-width="1.1"/></g>`;
  // a pot: terracotta, a rim; w wide, h tall, foot at 0
  const pot = (w, h, f = "#b87048", rim = "#c98a5a") => `<path d="M${-w / 2},${-h} L${-w / 2 + 5},0 H${w / 2 - 5} L${w / 2},${-h}Z" fill="${f}" ${S(1.8)}/><rect x="${-w / 2 - 3}" y="${-h - 8}" width="${w + 6}" height="9" rx="1.5" fill="${rim}" ${S(1.6)}/>` +
    `<path d="M${w / 2 - 7},${-h + 2} L${w / 2 - 10},-2" stroke="${DIM}" stroke-opacity=".16" stroke-width="6"/>`;
  // a palm frond: a curved rib with leaflets
  function frond(len, ang, A) {
    // an arching rib; broad leaflets hang from both sides (a kentia palm)
    const pt = (t) => [len * .55 * Math.sin(t * Math.PI * .8), -len * (t - .35 * t * t)];
    let lo = "", hi = "";
    for (let i = 1; i <= 9; i++) {
      const t = i / 10, [x, y] = pt(t), l = 34 * (1 - t * .45);
      lo += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${-150 + t * 30})"><path d="${leafP(l, l * .2)}" fill="${G1}"/></g>`;
      hi += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${150 - t * 50})"><path d="${leafP(l, l * .2)}" fill="${i % 2 ? G2 : G3}"/><path d="M0,-2 V${(-l + 4).toFixed(1)}" stroke="${GD}" stroke-opacity=".35" stroke-width="1"/></g>`;
    }
    const d = [0, .25, .5, .75, 1].map(pt).map((q) => q.map((n) => n.toFixed(1)).join(",")).join(" L");
    return `<g transform="rotate(${ang})">${lo}<path d="M${d}" fill="none" stroke="${GD}" stroke-width="2"/>${hi}</g>`;
  }
  const palm = (A) => contact(0, 2, 34, 5) + `<g class="${A}cv-sway" transform="translate(0 -96)">` + [[-74, 110], [-44, 140], [-16, 156], [12, 150], [40, 124], [66, 100], [-98, 84]].map(([a, l]) => frond(l, a, A)).join("") + `</g>` +
    `<path d="M-3,-40 C-6,-70 -4,-100 -2,-120 M3,-40 C3,-70 4,-100 2,-120" stroke="#7a5a3e" stroke-width="3"/>` + g(0, 0, 1, pot(56, 46));
  const citrusTree = (fruit, A) => contact(0, 2, 30, 5) + `<path d="M0,-44 C-2,-80 2,-110 0,-130" stroke="#6a4a34" stroke-width="5"/><path d="M0,-100 L-18,-120 M0,-110 L20,-128" stroke="#6a4a34" stroke-width="3"/>` +
    `<g class="${A}cv-sway">` + [[-30, -150, 34], [6, -168, 38], [32, -142, 30], [-8, -128, 32], [22, -116, 26], [-34, -116, 24]].map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 2 ? G4 : G2}" ${S(1.6)}/>`).join("") +
    [[-40, -150], [-22, -170], [4, -186], [22, -160], [40, -134], [-14, -132], [10, -122], [-30, -110], [30, -112]].map(([x, y], i) => leaf(x, y, i * 40 - 120, 14, 5, i % 2 ? G3 : G1)).join("") +
    [[-26, -138], [14, -150], [32, -126], [-6, -168], [-36, -118], [18, -108]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${fruit}" ${S(1.4)}/><path d="M${x - 3},${y - 3} a4,4 0 0 1 4,-2" fill="none" stroke="#fff3d6" stroke-opacity=".6" stroke-width="1.6"/>`).join("") + `</g>` +
    g(0, 0, 1, pot(50, 42, "#d9cdb2", "#e8dfca"));
  const treeFern = (A) => contact(0, 2, 32, 5) + `<path d="M-6,-40 C-8,-80 -4,-112 -2,-128 H6 C6,-110 8,-80 6,-40Z" fill="#7a5a3e" ${S(1.6)}/><path d="M-4,-60 h8 M-4,-80 h8 M-3,-100 h8" stroke="#5a4030" stroke-width="1.6"/>` +
    `<g class="${A}cv-sway" transform="translate(0 -126)">` + [-150, -120, -90, -60, -30, 0, 30, 60].map((a) => fernFrond(96, a + 90)).join("") + `</g>` + g(0, 0, 1, pot(54, 42));
  // a fern frond lying along +x rotated by a
  function fernFrond(len, a) {
    let s = `<g transform="rotate(${a})"><path d="M0,0 Q${len * .5},${-len * .12} ${len},${len * .1}" fill="none" stroke="${G1}" stroke-width="1.8"/>`;
    for (let i = 1; i < 11; i++) {
      const t = i / 11, x = len * t, y = -len * .12 * 2 * t * (1 - t) * 2 + len * .1 * t * t, l = 14 * (1 - t * .6);
      s += `<path d="M${x.toFixed(1)},${y.toFixed(1)} l${(l * .3).toFixed(1)},${(-l).toFixed(1)} M${x.toFixed(1)},${y.toFixed(1)} l${(l * .3).toFixed(1)},${(l * .9).toFixed(1)}" stroke="${i % 2 ? G2 : G4}" stroke-width="4" stroke-linecap="round"/>`;
    }
    return s + `</g>`;
  }
  const bostonFern = (A) => contact(0, 2, 30, 5) + `<g class="${A}cv-sway" transform="translate(0 -60)">` + [-170, -150, -125, -100, -80, -55, -30, -10].map((a) => fernFrond(70, a)).join("") + `</g>` +
    `<path d="M-26,-50 H26 L22,-2 H-22Z" fill="#c9a050" ${S(1.6)}/><path d="M-30,-58 H30 V-48 H-30Z" fill="#a8823a" ${S(1.4)}/>` + contact(0, 2, 30, 4) +
    `<path d="M-18,-2 L-22,40 M18,-2 L22,40 M0,-2 V40" stroke="#4a4a48" stroke-width="2.6"/><path d="M-20,20 H20" stroke="#4a4a48" stroke-width="1.8"/>`;
  const monstera = (A) => {
    const mleaf = (x, y, r, k) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})"><path d="M0,0 C-26,-6 -34,-34 -18,-52 C-8,-62 10,-62 20,-50 C34,-32 26,-6 0,0Z" fill="${G4}" ${S(1.6)}/>` +
      `<path d="M0,-2 C-2,-20 0,-40 2,-56" fill="none" stroke="${GD}" stroke-width="1.4"/><path d="M-22,-24 l10,4 M-26,-38 l12,6 M22,-24 l-10,4 M24,-38 l-12,6 M-16,-50 l8,8 M16,-50 l-8,8" stroke="#e8f2ee" stroke-opacity=".0" stroke-width="3"/>` +
      `<path d="M-21,-20 l9,3 M-25,-36 l11,5 M21,-20 l-9,3 M24,-36 l-11,5" stroke="${GD}" stroke-width="3.4" stroke-linecap="round"/></g>`;
    return contact(0, 2, 34, 5) + [[-10, -50, -30, 1], [8, -60, 20, 1.1], [-2, -90, -5, 1.15], [20, -96, 40, .9], [-26, -84, -55, .9]].map(([x, y, r, k]) => `<path d="M0,-40 Q${x / 2},${(y - 40) / 2} ${x},${y}" fill="none" stroke="${G1}" stroke-width="2.4"/>`).join("") +
      `<g class="${A}cv-sway">` + [[-10, -50, -30, 1], [8, -60, 20, 1.1], [-2, -90, -5, 1.15], [20, -96, 40, .9], [-26, -84, -55, .9]].map(([x, y, r, k]) => mleaf(x, y, r, k)).join("") + `</g>` + g(0, 0, 1, pot(54, 44, "#4f6688", "#6a7fa0"));
  };
  const orchids = (A) => {
    const bloom = (x, y, f) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((r) => `<ellipse cx="0" cy="-5.5" rx="4" ry="6" fill="${f}" transform="rotate(${r})" ${S(1)}/>`).join("")}<circle r="2.6" fill="#d4a843" ${S(.9)}/></g>`;
    return contact(0, 2, 28, 4) + `<g class="${A}cv-sway"><path d="M-10,-40 C-16,-90 -6,-130 18,-140 M8,-40 C10,-80 26,-104 44,-108" fill="none" stroke="#6a7a4a" stroke-width="2"/>` +
      [[10, -138], [-2, -128], [-10, -112], [-14, -96], [30, -108], [42, -104], [20, -100]].map(([x, y], i) => bloom(x, y, i % 3 === 2 ? "#e6cc96" : i % 2 ? "#efe4cc" : "#c9a0b8")).join("") + `</g>` +
      leaf(-6, -40, -70, 30, 9, G2) + leaf(6, -40, 70, 30, 9, G4) + leaf(0, -42, -20, 24, 8, G1) + g(0, 0, 1, pot(40, 38, "#e6dcc4", "#efe4cc"));
  };
  // a hanging basket on a chain from the eave beam: x, the length of chain
  const basket = (x, len, kind, A) => {
    let s = `<path d="M${x},${EAVE + 8} V${EAVE + len}" stroke="#6a6a66" stroke-width="1.4"/><path d="M${x},${EAVE + len} L${x - 20},${EAVE + len + 22} M${x},${EAVE + len} L${x + 20},${EAVE + len + 22}" stroke="#6a6a66" stroke-width="1.2"/>`;
    const y = EAVE + len + 22;
    let hang = "";
    if (kind === "ivy" || kind === "orchid") for (let i = 0; i < 5; i++) {
      const sx = x - 18 + i * 9, l = 40 + (i * 23) % 36;
      hang += `<path d="M${sx},${y + 6} C${sx - 4},${y + l * .4} ${sx + 4},${y + l * .7} ${sx},${y + l}" fill="none" stroke="${G4}" stroke-width="1.4"/>` +
        [.3, .55, .8, 1].map((t, j) => leaf(sx + (j % 2 ? 3 : -3), y + l * t, j % 2 ? 150 : -150, 9, 4, j % 2 ? G2 : G3)).join("");
    } else hang += [-150, -120, -60, -30, 160, 130, 100, 80, 50, 20].map((a, i) => g(x, y + 4, 1, fernFrond(i < 4 ? 30 : 46, a))).join("");
    if (kind === "orchid") hang += [[x - 8, y - 12], [x + 6, y - 16], [x + 14, y - 8]].map(([bx, by]) => `<circle cx="${bx}" cy="${by}" r="5" fill="#c9a0b8" ${S(1)}/>`).join("");
    s += `<g class="${A}cv-sway">${hang}</g><path d="M${x - 22},${y} C${x - 22},${y + 16} ${x + 22},${y + 16} ${x + 22},${y}Z" fill="#a8823a" ${S(1.6)}/><path d="M${x - 18},${y + 6} H${x + 18} M${x - 12},${y + 11} H${x + 12}" stroke="#8a6a30" stroke-width="1.2"/>`;
    return s;
  };
  // which plants a pick puts where: the big one on the left, the right one, the hanging baskets
  const plantSet = (id, A) => ({
    classic: { L: palm(A), Rt: citrusTree("#e8a33a", A), hang: "fern" },
    fernery: { L: treeFern(A), Rt: bostonFern(A), hang: "fern" },
    tropical: { L: monstera(A), Rt: orchids(A), hang: "orchid" },
    lemons: { L: citrusTree("#e6cc5a", A), Rt: citrusTree("#e6cc5a", A), hang: "ivy" },
  })[id] || { L: palm(A), Rt: citrusTree("#e8a33a", A), hang: "fern" };

  // ---------- the lanterns hanging from the roof ribs ----------
  function lantern(id, x, y, lit) {
    const glow = lit ? `<circle cx="${x}" cy="${y + 14}" r="22" fill="${SUN}" opacity=".25"/>` : "";
    if (id === "paper") {
      const f = ["#d9574a", "#e8a33a", "#c98478"][Math.round(x) % 3];
      return glow + `<path d="M${x},${y - 30} V${y}" stroke="#6a4a34" stroke-width="1.2"/><rect x="${x - 6}" y="${y - 2}" width="12" height="4" fill="#4a4a48"/>` +
        `<ellipse cx="${x}" cy="${y + 14}" rx="13" ry="14" fill="${lit ? "#f0b860" : f}" ${S(1.6)}/><path d="M${x - 12},${y + 9} Q${x},${y + 5} ${x + 12},${y + 9} M${x - 12},${y + 19} Q${x},${y + 23} ${x + 12},${y + 19}" fill="none" stroke="${DIM}" stroke-opacity=".22" stroke-width="1.2"/>` +
        `<rect x="${x - 6}" y="${y + 27}" width="12" height="4" fill="#4a4a48"/><path d="M${x},${y + 31} V${y + 40}" stroke="#d4a843" stroke-width="2"/>`;
    }
    if (id === "brass") return glow + `<path d="M${x},${y - 30} V${y}" stroke="#6a6a66" stroke-width="1.2"/><path d="M${x - 8},${y + 4} L${x},${y - 2} L${x + 8},${y + 4}Z" fill="#c9a050" ${S(1.4)}/>` +
      `<rect x="${x - 8}" y="${y + 4}" width="16" height="20" fill="${lit ? "#f6d890" : "#e8f2ee"}" ${S(1.4)}/><path d="M${x},${y + 4} V${y + 24}" stroke="#a8823a" stroke-width="1.4"/><rect x="${x - 10}" y="${y + 24}" width="20" height="4" fill="#c9a050" ${S(1.4)}/>` +
      `<rect x="${x - 2}" y="${y + 12}" width="4" height="8" fill="${lit ? "#e8a33a" : "#efe4cc"}"/>`;
    if (id === "globes") return glow + `<path d="M${x},${y - 30} V${y + 2}" stroke="#6a6a66" stroke-width="1.2"/><rect x="${x - 4}" y="${y}" width="8" height="5" fill="#a8823a" ${S(1.2)}/>` +
      `<circle cx="${x}" cy="${y + 15}" r="10" fill="${lit ? "#f6d890" : "#e2eee8"}" ${S(1.4)}/><path d="M${x - 5},${y + 10} a6,6 0 0 1 5,-3" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.6"/>`;
    return "";
  }

  // ---------- the chair (seat top at about y 470, middle x 0) ----------
  function chair(id, cu) {
    const wv = (d, f = "#c9a46a") => `<path d="${d}" fill="${f}" ${S(1.8)}/>`, weave = (x0, x1, y0, y1, st = 8) => {
      let s = ""; for (let y = y0 + st; y < y1; y += st) s += `<path d="M${x0},${y} H${x1}" stroke="#a8823a" stroke-width="1.1"/>`;
      return s;
    };
    const cushion = `<path d="M-40,-6 C-40,-16 40,-16 40,-6 C40,4 -40,4 -40,-6Z" fill="${cu.a}" ${S(1.6)}/><path d="M-36,-2 C-20,2 20,2 36,-2" fill="none" stroke="${cu.b}" stroke-width="2"/>`;
    if (id === "peacock") {
      const back = "M-14,-10 C-70,-30 -86,-120 -50,-170 C-30,-196 30,-196 50,-170 C86,-120 70,-30 14,-10Z";
      let fan = ""; for (let a = -70; a <= 70; a += 14) fan += `<path d="M0,-30 L${(Math.sin(a * Math.PI / 180) * 70).toFixed(1)},${(-30 - Math.cos(a * Math.PI / 180) * 140).toFixed(1)}" stroke="#a8823a" stroke-width="1.4"/>`;
      return wv(back) + fan + [-60, -100, -140].map((y) => `<path d="M${-56 - y * .1},${y} Q0,${y - 20} ${56 + y * .1},${y}" fill="none" stroke="#a8823a" stroke-width="1.2"/>`).join("") +
        `<path d="${back}" fill="${DIM}" opacity=".08"/>` + `<path d="M-30,6 C-36,30 -32,56 -40,80 H40 C32,56 36,30 30,6Z" fill="#c9a46a" ${S(1.8)}/>` +
        `<path d="M-34,40 Q0,30 34,40 M-36,62 Q0,52 36,62" fill="none" stroke="#a8823a" stroke-width="1.3"/><path d="M-30,6 C-36,30 -32,56 -40,80 H40 C32,56 36,30 30,6Z" fill="${DIM}" opacity=".12"/>` +
        `<path d="M-46,-4 C-46,-14 46,-14 46,-4 L42,8 H-42Z" fill="#d8b47a" ${S(1.8)}/>` + cushion;
    }
    if (id === "wicker") return wv("M-52,-8 C-56,-60 -50,-100 -40,-108 H40 C50,-100 56,-60 52,-8Z") + weave(-50, 50, -106, -10) + `<path d="M-52,-8 C-56,-60 -50,-100 -40,-108 H40 C50,-100 56,-60 52,-8Z" fill="${DIM}" opacity=".1"/>` +
      `<path d="M-30,-90 C-30,-96 30,-96 30,-90 V-20 H-30Z" fill="${cu.a}" ${S(1.6)}/><path d="M-22,-80 C-10,-76 10,-76 22,-80" fill="none" stroke="${cu.b}" stroke-width="2"/>` +
      wv("M-64,-60 C-70,-60 -70,-46 -64,-44 V40 H-48 V-44 C-46,-52 -54,-60 -64,-60Z") + wv("M64,-60 C70,-60 70,-46 64,-44 V40 H48 V-44 C46,-52 54,-60 64,-60Z") +
      wv("M-48,-4 H48 V50 C30,56 -30,56 -48,50Z") + weave(-46, 46, -2, 52, 9) + `<path d="M-48,-4 H48 V50 C30,56 -30,56 -48,50Z" fill="${DIM}" opacity=".12"/>` + cushion;
    if (id === "bistro") return `<path d="M-30,-6 C-34,-50 -30,-90 -20,-104 C-6,-114 6,-114 20,-104 C30,-90 34,-50 30,-6" fill="none" stroke="#4a4a48" stroke-width="4"/>` +
      `<path d="M-20,-96 C-10,-70 10,-70 20,-96 M-22,-60 C-8,-44 8,-44 22,-60 M0,-108 V-20" fill="none" stroke="#4a4a48" stroke-width="2.4"/><circle cx="-12" cy="-80" r="5" fill="none" stroke="#4a4a48" stroke-width="2"/><circle cx="12" cy="-80" r="5" fill="none" stroke="#4a4a48" stroke-width="2"/>` +
      `<ellipse cx="0" cy="-4" rx="40" ry="9" fill="#5a5a56" ${S(1.8)}/><path d="M-30,0 L-40,70 M30,0 L40,70 M-10,4 L-16,72 M10,4 L16,72" stroke="#4a4a48" stroke-width="3.2"/><path d="M-34,40 Q0,50 34,40" fill="none" stroke="#4a4a48" stroke-width="2"/>` + cushion;
    // the rocking chair: walnut, spindles, curved rockers
    return `<path d="M-40,-6 V-120 M40,-6 V-120" stroke="#74482d" stroke-width="7"/><path d="M-44,-124 C-20,-134 20,-134 44,-124 V-110 C20,-120 -20,-120 -44,-110Z" fill="#8a5a3a" ${S(1.6)}/>` +
      [-24, -8, 8, 24].map((x) => `<path d="M${x},-112 V-10" stroke="#8a5a3a" stroke-width="4"/>`).join("") +
      `<path d="M-46,-4 H46 L42,8 H-42Z" fill="#8a5a3a" ${S(1.8)}/><path d="M-38,8 L-42,60 M38,8 L42,60" stroke="#74482d" stroke-width="6"/><path d="M-70,58 Q0,76 70,58" fill="none" stroke="#74482d" stroke-width="6" stroke-linecap="round"/>` +
      `<path d="M-30,-100 C-30,-106 30,-106 30,-100 V-24 H-30Z" fill="${cu.a}" opacity=".9" ${S(1.4)}/>` + cushion;
  }

  // ---------- the tea table (top at y 0, middle x 0) and what is set on it ----------
  const table = (fr) => contact(0, 96, 46, 6) + `<ellipse cx="0" cy="4" rx="50" ry="13" fill="${DIM}" opacity=".18"/><ellipse cx="0" cy="0" rx="50" ry="13" fill="${fr.a}" ${S(1.8)}/><path d="M-50,0 V5 C-50,22 50,22 50,5 V0" fill="${fr.b}" ${S(1.6)}/>` +
    `<path d="M0,16 V80 M0,80 C-10,84 -24,88 -34,96 M0,80 C10,84 24,88 34,96 M0,80 V96" fill="none" stroke="${fr.b}" stroke-width="4"/><path d="M0,16 V80" stroke="${INK}" stroke-width="1" stroke-opacity=".3"/>` +
    `<path d="M-8,40 C-20,46 -20,60 -8,62 M8,40 C20,46 20,60 8,62" fill="none" stroke="${fr.b}" stroke-width="2.4"/>`;
  function setting(id, A) {
    const cup = (x, f = "#efe4cc") => `<ellipse cx="${x}" cy="-1" rx="11" ry="3" fill="#e6dcc4" ${S(1.2)}/><path d="M${x - 7},-12 H${x + 7} L${x + 5},-3 H${x - 5}Z" fill="${f}" ${S(1.3)}/><path d="M${x + 6},-10 c5,0 5,6 0,6" fill="none" ${S(1.2)}/><path d="M${x - 4},-11 H${x + 4}" stroke="#7a5a3a" stroke-width="2"/>`;
    if (id === "tea") return cup(-30, "#e6dcc4") + cup(30, "#c9d6c8") + `<path d="M-14,-4 C-18,-24 18,-24 14,-4Z" fill="#7d97b5" ${S(1.6)}/><path d="M14,-14 C24,-16 24,-22 28,-24" fill="none" ${S(2)}/><path d="M-14,-16 C-22,-16 -22,-8 -14,-8" fill="none" ${S(1.6)}/>` +
      `<ellipse cx="0" cy="-20" rx="7" ry="2.4" fill="#5f7a9c" ${S(1.2)}/><circle cx="0" cy="-23" r="2.4" fill="#d4a843" ${S(1)}/><path class="${A ? "cv-steam" : ""}" d="M28,-28 c-3,-5 3,-8 0,-13" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.8" stroke-linecap="round"/>`;
    if (id === "cake") return `<ellipse cx="0" cy="-2" rx="22" ry="4" fill="#efe4cc" ${S(1.4)}/><path d="M0,-2 V-40" stroke="#c9a050" stroke-width="2"/><ellipse cx="0" cy="-26" rx="16" ry="3" fill="#efe4cc" ${S(1.2)}/>` +
      [[-12, -6, "#c98478"], [0, -6, "#e6cc96"], [12, -6, "#97b872"], [-6, -29, "#a99ab8"], [6, -29, "#c98478"]].map(([x, y, f]) => `<path d="M${x - 5},${y} L${x - 4},${y - 6} H${x + 4} L${x + 5},${y}Z" fill="#c48e58" ${S(1)}/><circle cx="${x}" cy="${y - 8}" r="4.4" fill="${f}" ${S(1)}/>`).join("") +
      `<circle cx="0" cy="-42" r="3" fill="#c9a050" ${S(1)}/>` + cup(-36) + cup(36, "#c9d6c8");
    if (id === "citrus") return `<path d="M-26,-4 C-26,-20 26,-20 26,-4Z" fill="#7d97b5" ${S(1.6)}/>` + [[-14, -14], [0, -18], [14, -14], [-6, -24], [8, -25]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7.5" fill="#e8a33a" ${S(1.3)}/>`).join("") +
      leaf(10, -30, 40, 12, 4, G2) + `<circle cx="34" cy="-5" r="6" fill="#e6cc5a" ${S(1.2)}/>` + cup(-36);
    if (id === "books") return `<rect x="-34" y="-10" width="40" height="8" fill="#4f6688" ${S(1.3)}/><rect x="-30" y="-18" width="34" height="8" fill="#b85a4a" ${S(1.3)}/><rect x="-28" y="-25" width="30" height="7" fill="#7d8f55" ${S(1.3)}/>` +
      `<path d="M-6,-28 a4,3 0 1 0 0.1,0 M6,-28 a4,3 0 1 0 0.1,0 M-2,-28 H2" fill="none" stroke="#a8823a" stroke-width="1.4"/>` + cup(28);
    return `<path d="M-6,-2 L-8,-22 H8 L6,-2Z" fill="#cfe3e6" ${S(1.4)}/><path d="M0,-20 C-6,-30 -14,-34 -16,-40 M0,-20 C4,-32 10,-36 14,-42 M0,-20 V-44" fill="none" stroke="${G1}" stroke-width="1.4"/>` +
      [[-16, -42, "#c98478"], [14, -44, "#e6cc96"], [0, -46, "#efe4cc"], [-8, -36, "#a99ab8"], [8, -34, "#d9574a"]].map(([x, y, f]) => `<circle cx="${x}" cy="${y}" r="4.6" fill="${f}" ${S(1.1)}/>`).join("") + cup(30);
  }

  // ---------- the floor tiles in perspective ----------
  function floor(t, api) {
    const vx = (u, y) => 195 + (u - 195) * (1 + (y - FLOOR) / 220), rows = [FLOOR, 436, 456, 482, 514, 552, 600, 650];
    let s = `<rect x="0" y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="${t.a}"/>`;
    for (let r = 0; r < rows.length - 1; r++) {
      const y0 = rows[r], y1 = rows[r + 1];
      for (let i = -7; i <= 7; i++) {
        const u0 = 195 + (i - .5) * 34, u1 = u0 + 34, p = [[vx(u0, y0), y0], [vx(u1, y0), y0], [vx(u1, y1), y1], [vx(u0, y1), y1]];
        const cx = (p[0][0] + p[1][0] + p[2][0] + p[3][0]) / 4, cy = (y0 + y1) / 2, hw = (p[1][0] - p[0][0] + p[2][0] - p[3][0]) / 4, hh = (y1 - y0) / 2;
        const odd = (r + i) % 2 !== 0;
        if (t.id === "terracotta") {
          s += `<path d="M${p.map((q) => q[0].toFixed(1) + "," + q[1]).join(" L")}Z" fill="${odd ? t.a : t.c}"/>`;
        } else if (odd) {
          // the plain tile
          s += `<path d="M${p.map((q) => q[0].toFixed(1) + "," + q[1]).join(" L")}Z" fill="${t.a}"/>`;
        } else {
          // the patterned tile: a diamond, and a four-petal flower in the middle (Tile Garden)
          s += `<path d="M${p.map((q) => q[0].toFixed(1) + "," + q[1]).join(" L")}Z" fill="${t.d}" opacity=".35"/>` +
            `<path d="M${cx.toFixed(1)},${(cy - hh).toFixed(1)} L${(cx + hw).toFixed(1)},${cy} L${cx.toFixed(1)},${(cy + hh).toFixed(1)} L${(cx - hw).toFixed(1)},${cy}Z" fill="${t.b}"/>`;
          if (t.id === "garden" || t.id === "green" || t.id === "rose") s += [[0, -.5], [.5, 0], [0, .5], [-.5, 0]].map(([dx, dy]) => `<ellipse cx="${(cx + dx * hw).toFixed(1)}" cy="${(cy + dy * hh).toFixed(1)}" rx="${(hw * .22).toFixed(1)}" ry="${(hh * .22).toFixed(1)}" fill="${t.a}"/>`).join("") +
            `<ellipse cx="${cx.toFixed(1)}" cy="${cy}" rx="${(hw * .16).toFixed(1)}" ry="${(hh * .16).toFixed(1)}" fill="${t.c}"/>`;
          else s += `<path d="M${cx.toFixed(1)},${(cy - hh * .5).toFixed(1)} L${(cx + hw * .5).toFixed(1)},${cy} L${cx.toFixed(1)},${(cy + hh * .5).toFixed(1)} L${(cx - hw * .5).toFixed(1)},${cy}Z" fill="${t.c}"/>`;
        }
      }
      s += `<path d="M0,${y1} H${W}" stroke="${DIM}" stroke-opacity=".22" stroke-width="1.2"/>`;
    }
    for (let i = -7; i <= 8; i++) { const u = 195 + (i - .5) * 34; s += `<path d="M${vx(u, FLOOR).toFixed(1)},${FLOOR} L${vx(u, H).toFixed(1)},${H}" stroke="${DIM}" stroke-opacity=".22" stroke-width="1.2"/>`; }
    return s + `<path d="M0,${FLOOR} H${W}" ${S(1.8)}/>`;
  }

  // ---------- the glass house ----------
  const MULL = [8, 72, 136, 195, 254, 318, 382];
  function glasshouse(fr, wl, wx, A) {
    const dusk = wx.id === "dusk", sky = dusk ? "#d9b8a8" : wx.id === "rain" ? "#c9d4d4" : "#dcece8", far = dusk ? "#8a8a78" : "#9fbf98", near = dusk ? "#6a7a5e" : "#7d9a64";
    let s = `<rect width="${W}" height="${KNEE}" fill="${sky}"/>`;
    if (dusk) s += `<path d="M0,180 H${W} V${KNEE} H0Z" fill="#e8c49a" opacity=".6"/><circle cx="300" cy="230" r="24" fill="#f0d0a0" opacity=".8"/>`;
    // the garden outside: far trees, a hedge, the windmill's sails far off (the zone's own windmill)
    s += `<path d="M0,250 C40,226 70,240 100,230 C140,214 170,236 210,226 C250,214 300,232 330,222 C360,214 380,226 ${W},222 V${KNEE} H0Z" fill="${far}"/>` +
      `<g transform="translate(300 214)"><path d="M-6,0 L-4,-30 H4 L6,0Z" fill="${dusk ? "#a89a8a" : "#e6dcc4"}" ${S(1.2)}/><g class="${A}cv-sails"><path d="M0,-30 L-16,-46 M0,-30 L16,-46 M0,-30 L-16,-14 M0,-30 L16,-14" stroke="${dusk ? "#7a6a5a" : "#a8743f"}" stroke-width="3"/></g></g>` +
      [[30, 220, 46], [110, 238, 34], [250, 236, 30], [372, 210, 50]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${dusk ? "#5a6a50" : "#5d8a50"}"/><circle cx="${x + r * .4}" cy="${y + r * .3}" r="${r * .7}" fill="${dusk ? "#4f5e46" : "#4f7a45"}"/>`).join("") +
      `<path d="M0,290 C30,276 60,284 90,278 C130,270 160,286 200,280 C240,272 280,288 320,280 C350,274 370,282 ${W},280 V${KNEE} H0Z" fill="${near}"/>`;
    if (!dusk) s += `<g class="${A}cv-cloud"><path d="M40,60 c0,-8 10,-10 14,-5 c3,-8 17,-7 17,1 c6,0 6,8 1,8 h-28 c-6,0 -6,-4 -4,-4z" fill="#f2f6f2"/><path d="M200,110 c0,-6 8,-8 11,-4 c2,-6 13,-5 13,1 c5,0 5,6 1,6 h-22 c-5,0 -5,-3 -3,-3z" fill="#f2f6f2"/></g>`;
    // the glass itself: a pale tint, a few gleams
    s += `<rect width="${W}" height="${KNEE}" fill="#cfe3e6" opacity=".22"/>`;
    // the roof: ribs fanning up from the eave to a ridge above the top; a purlin
    s += `<path d="M0,${EAVE} H${W} V0 H0Z" fill="#e8f2ee" opacity=".25"/>`;
    for (let i = 0; i <= 8; i++) { const x = -60 + i * 64; s += `<path d="M${x},${EAVE} L${195 + (x - 195) * .35},-4" stroke="${fr.b}" stroke-width="6"/><path d="M${x},${EAVE} L${195 + (x - 195) * .35},-4" stroke="${fr.a}" stroke-width="3.6"/>`; }
    s += `<path d="M0,44 Q195,34 ${W},44" fill="none" stroke="${fr.b}" stroke-width="5"/><path d="M0,44 Q195,34 ${W},44" fill="none" stroke="${fr.a}" stroke-width="3"/>`;
    // the eave beam
    s += `<rect x="0" y="${EAVE - 4}" width="${W}" height="14" fill="${fr.a}" ${S(1.8)}/><path d="M0,${EAVE + 8} H${W}" stroke="${fr.b}" stroke-width="3"/><path d="M0,${EAVE - 2} H${W}" stroke="${fr.c}" stroke-width="1.6"/>` +
      [40, 104, 166, 224, 286, 350].map((x) => `<path d="M${x - 14},${EAVE + 10} Q${x},${EAVE + 26} ${x + 14},${EAVE + 10}" fill="none" stroke="${fr.a}" stroke-width="3"/>`).join("");
    // a climbing jasmine along the eave beam and down two mullions
    let vine = `<path d="M0,${EAVE + 14} C60,${EAVE + 26} 120,${EAVE + 8} 195,${EAVE + 18} C260,${EAVE + 26} 320,${EAVE + 10} ${W},${EAVE + 18}" fill="none" stroke="${G1}" stroke-width="2"/>`;
    for (let x = 6; x < W; x += 13) { const y = EAVE + 16 + Math.sin(x / 31) * 6; vine += leaf(x, y, (x * 37) % 360, 11, 4, (x / 13) % 3 < 1 ? G3 : (x / 13) % 3 < 2 ? G2 : G4); }
    [30, 92, 160, 230, 300, 360].forEach((x, i) => { const y = EAVE + 14 + Math.sin(x / 31) * 6; vine += [[0, 0], [5, 4], [-4, 5]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy + 6}" r="2.6" fill="#f5ecd6" ${S(.9)}/>`).join(""); });
    [[72, 1], [318, -1]].forEach(([x, k]) => { vine += `<path d="M${x},${EAVE + 16} C${x + 8 * k},${EAVE + 60} ${x - 6 * k},${EAVE + 100} ${x + 4 * k},${EAVE + 150}" fill="none" stroke="${G1}" stroke-width="1.6"/>` + [40, 70, 100, 130].map((d, j) => leaf(x + (j % 2 ? 5 : -5) * k, EAVE + 16 + d, j % 2 ? 140 : -140, 10, 4, j % 2 ? G2 : G3)).join(""); });
    const vineOut = vine;
    // the wall glazing: mullions, an arched head in every bay, a transom bar
    MULL.forEach((x) => { s += `<rect x="${x - 4}" y="${EAVE + 10}" width="8" height="${KNEE - EAVE - 10}" fill="${fr.a}" ${S(1.6)}/><path d="M${x + 2.5},${EAVE + 12} V${KNEE}" stroke="${fr.b}" stroke-width="2"/>`; });
    for (let i = 0; i < MULL.length - 1; i++) {
      const a = MULL[i] + 4, b = MULL[i + 1] - 4, m = (a + b) / 2, r = (b - a) / 2;
      s += `<path d="M${a},${EAVE + 10} V${EAVE + 22 + r} A${r},${r} 0 0 1 ${b},${EAVE + 22 + r} V${EAVE + 10}Z" fill="${fr.a}" ${S(1.2)}/>` +
        `<path d="M${a},${EAVE + 22 + r} A${r},${r} 0 0 1 ${b},${EAVE + 22 + r}" fill="none" stroke="${fr.b}" stroke-width="2"/>` +
        `<circle cx="${m}" cy="${EAVE + 20}" r="4" fill="none" stroke="${fr.b}" stroke-width="1.6"/>` +
        `<path d="M${a},236 H${b}" stroke="${fr.a}" stroke-width="5"/><path d="M${a},238 H${b}" stroke="${fr.b}" stroke-width="1.6"/>` +
        `<path d="M${a + 8},${EAVE + 60} L${a + 20},${EAVE + 46} M${a + 8},${EAVE + 78} L${a + 30},${EAVE + 54}" stroke="#fff" stroke-opacity=".35" stroke-width="3"/>`;
    }
    // the knee wall (tap it)
    let kw = `<rect x="0" y="${KNEE}" width="${W}" height="${FLOOR - KNEE}" fill="${wl.a}"/>`;
    if (wl.id === "brick") for (let y = KNEE + 10, r = 0; y < FLOOR; y += 12, r++) { kw += `<path d="M0,${y} H${W}" stroke="${wl.b}" stroke-width="1.6"/>`; for (let x = (r % 2) * 14; x < W; x += 28) kw += `<path d="M${x},${y - 12} V${y}" stroke="${wl.b}" stroke-width="1.4"/>`; }
    else if (wl.id === "stone") for (let y = KNEE + 22, r = 0; y < FLOOR + 10; y += 24, r++) { kw += `<path d="M0,${y} H${W}" stroke="${wl.b}" stroke-width="1.6"/>`; for (let x = (r % 2) * 30 + 10; x < W; x += 60) kw += `<path d="M${x},${y - 24} V${y}" stroke="${wl.b}" stroke-width="1.4"/>`; }
    else if (wl.id === "tile") for (let x = 0; x < W; x += 16) kw += `<path d="M${x},${KNEE + 8} V${FLOOR}" stroke="${wl.b}" stroke-width="1.2"/>` + (x % 32 ? "" : `<path d="M${x},${KNEE + 30} h16 M${x + 16},${KNEE + 56} h16" stroke="${wl.b}" stroke-width="1.2"/>`);
    else for (let x = 14; x < W; x += 64) kw += `<rect x="${x}" y="${KNEE + 18}" width="50" height="${FLOOR - KNEE - 32}" fill="none" stroke="${wl.b}" stroke-width="2"/><path d="M${x + 1},${FLOOR - 15} V${KNEE + 19} H${x + 49}" fill="none" stroke="${wl.c}" stroke-width="1.6"/>`;
    kw += `<rect x="0" y="${KNEE - 2}" width="${W}" height="10" fill="${wl.c}" ${S(1.6)}/><path d="M0,${KNEE + 8} H${W}" stroke="${wl.b}" stroke-width="2.4"/>`;
    return { glass: s, knee: kw, vine: vineOut };
  }

  // the potting bench against the knee wall (Carrot Patch): seed trays, carrot tops, little pots, a trowel
  function bench(A) {
    let s = contact(195, 422, 80, 4) + `<rect x="118" y="352" width="154" height="9" fill="#a8743f" ${S(1.8)}/><path d="M120,354 H270" stroke="#c48e58" stroke-width="1.6"/>` +
      `<path d="M126,361 V420 M264,361 V420 M126,396 H264" stroke="#8a5a3a" stroke-width="5"/>`;
    // a seed tray of carrot tops
    s += `<rect x="194" y="338" width="70" height="14" fill="#8a5a3a" ${S(1.6)}/><path d="M196,340 H262" stroke="#5a3e2a" stroke-width="3"/>` +
      `<g class="${A}cv-sway">` + [202, 212, 222, 232, 242, 252, 258].map((x, i) => `<path d="M${x},340 C${x - 5},328 ${x - 8},322 ${x - 7},${314 - (i % 2) * 5} M${x},340 C${x + 3},328 ${x + 6},322 ${x + 8},${316 - (i % 3) * 4} M${x},340 V${316 - (i % 2) * 5}" fill="none" stroke="${i % 2 ? G2 : G3}" stroke-width="2.4" stroke-linecap="round"/>`).join("") + `</g>` +
      [206, 226, 246].map((x) => `<path d="M${x - 5},339 C${x - 5},333 ${x + 5},333 ${x + 5},339Z" fill="#e8a33a" ${S(1.1)}/>`).join("");
    // little pots of seedlings
    s += [[140, "#b87048"], [158, "#c98a5a"], [176, "#b87048"]].map(([x, f], i) => g(x, 352, 1, pot(14, 12, f, "#d9a070")) + `<path d="M${x},${332} C${x - 6},${326 - i * 2} ${x - 8},${324 - i * 2} ${x - 7},${320 - i * 2} M${x},332 C${x + 5},${326 - i} ${x + 8},${324 - i} ${x + 7},${321 - i}" fill="none" stroke="${G2}" stroke-width="1.8"/>` +
      leaf(x - 7, 322 - i * 2, -60, 8, 3.4, G3) + leaf(x + 7, 322 - i, 60, 8, 3.4, G2)).join("");
    // a trowel and seed packets
    s += `<path d="M270,350 L276,336" stroke="#8a5a3a" stroke-width="3"/><path d="M276,336 L281,324 C285,326 285,332 280,338Z" fill="#a8a8a2" ${S(1.2)}/>` +
      `<g transform="rotate(-8 140 400)"><rect x="134" y="384" width="16" height="12" fill="#efe4cc" ${S(1.1)}/><circle cx="142" cy="390" r="3" fill="#e8a33a"/></g><rect x="156" y="384" width="16" height="12" fill="#c9d6c8" ${S(1.1)}/><circle cx="164" cy="390" r="3" fill="${G2}"/>` +
      `<path d="M186,396 L196,374 H232 L240,396Z" fill="#b87048" ${S(1.4)}/><path d="M200,374 C202,366 226,366 228,374" fill="none" stroke="#c4a263" stroke-width="2.4"/>`;
    return s;
  }
  // a watering can on the floor (the Garden's own, in brass and copper)
  const can = `<path d="M-20,0 L-18,-30 H18 L20,0Z" fill="#b87048" ${S(1.8)}/><path d="M-18,-22 H18" stroke="#9a5a38" stroke-width="2"/><path d="M18,-24 L42,-44 L46,-40 L22,-14" fill="#b87048" ${S(1.6)}/>` +
    `<ellipse cx="45" cy="-43" rx="4" ry="6" transform="rotate(-40 45 -43)" fill="#c9a050" ${S(1.4)}/><path d="M-12,-30 C-12,-48 12,-48 12,-30" fill="none" stroke="#8a5a38" stroke-width="3.4"/><path d="M-14,-6 V-26" stroke="#d49a70" stroke-width="2.6" stroke-opacity=".7"/>`;

  // the little glass house for the top bar
  const MARK = `<svg viewBox="0 0 60 46" width="56" height="43" aria-hidden="true"><path d="M8,20 C8,8 52,8 52,20 V42 H8Z" fill="#dcece8" ${S(2.2)}/><path d="M18,12 V42 M30,8 V42 M42,12 V42 M8,26 H52" stroke="#7fa39a" stroke-width="2"/>` +
    `<path d="M8,32 H52 V42 H8Z" fill="#b8735a" ${S(2)}/><path d="M20,30 C16,22 24,18 26,24 M38,30 C40,20 46,22 44,28" fill="none" stroke="#5d8a50" stroke-width="2.4"/></svg>`;

  function draw(api) {
    const P = (id) => api.pick(id);
    const fr = P("frame"), pl = P("plants"), tl = P("tiles"), ch = P("chair"), cu = P("cushion"), se = P("setting"), ln = P("lanterns"), st = P("stuffy"), wl = P("wall"), wx = P("weather");
    const live = !api.reduced, A = live ? "rm-anim " : "", lit = wx.id === "dusk", set = plantSet(pl.id, A), gh = glasshouse(fr, wl, wx, A);
    let s = `<defs><style>.rm-anim.cv-sway{animation:cv-sway 6s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}` +
      `.rm-anim.cv-swing{animation:cv-swing 5s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 0}.rm-anim.cv-light{animation:cv-light 12s ease-in-out infinite}` +
      `.rm-anim.cv-rain{animation:cv-rain 1.6s linear infinite}.rm-anim.cv-rain.b{animation-delay:-.8s}.rm-anim .cv-steam,.cv-steam.rm-anim{animation:cv-steam 3s ease-in-out infinite}` +
      `.rm-anim.cv-cloud{animation:cv-cloud 50s linear infinite}.rm-anim.cv-sails{animation:cv-spin 14s linear infinite;transform-origin:0 -30px}` +
      `@keyframes cv-sway{0%,100%{transform:rotate(-1.2deg)}50%{transform:rotate(1.2deg)}}@keyframes cv-swing{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}` +
      `@keyframes cv-light{0%,100%{transform:translateX(0);opacity:1}50%{transform:translateX(8px);opacity:.75}}@keyframes cv-rain{from{transform:translateY(-60px);opacity:0}15%{opacity:.8}to{transform:translateY(120px);opacity:0}}` +
      `@keyframes cv-steam{0%,100%{opacity:.2;transform:translateY(2px)}50%{opacity:.85;transform:translateY(-3px)}}@keyframes cv-cloud{from{transform:translateX(-60px)}to{transform:translateX(120px)}}@keyframes cv-spin{to{transform:rotate(360deg)}}</style></defs>`;

    // the glass and the frame (tap the frame or the glass for the frame colour; the sky for the weather)
    s += `<g data-slot="frame" data-hop="frame">${gh.glass}</g>`;
    if (wx.id === "rain") {
      let rn = "";
      for (let i = 0; i < 22; i++) { const x = 14 + (i * 53) % 370, y = 110 + (i * 37) % 200; rn += `<path class="${A}cv-rain${i % 2 ? " b" : ""}" d="M${x},${y} v10" stroke="#f2f6f6" stroke-opacity=".85" stroke-width="1.6" stroke-linecap="round"/>`; }
      s += `<g pointer-events="none">${rn}<rect width="${W}" height="${KNEE}" fill="#8a9aa0" opacity=".12"/></g>`;
    }
    s += `<g pointer-events="none" class="${A}cv-sway">${gh.vine}</g>`;
    // the hanging baskets from the eave beam
    s += `<g data-slot="plants">${basket(58, 26, set.hang, A)}${basket(334, 40, set.hang, A)}</g>`;
    // the lanterns from the roof ribs (Lantern Festival)
    if (ln.id !== "none") s += `<g data-slot="lanterns" data-hop="lanterns">` + [[118, 58], [195, 44], [272, 58], [156, 70], [234, 70]].map(([x, y], i) => `<g class="${A}cv-swing" style="animation-delay:-${i * .9}s">${lantern(ln.id, x, y, lit)}</g>`).join("") + `</g>`;
    else s += `<g data-slot="lanterns" data-hop="lanterns"><path d="M150,44 V60 M240,44 V60" stroke="#6a6a66" stroke-width="1.4"/><circle cx="150" cy="62" r="3" fill="none" stroke="#6a6a66" stroke-width="1.4"/><circle cx="240" cy="62" r="3" fill="none" stroke="#6a6a66" stroke-width="1.4"/></g>`;
    // the knee wall, and the potting bench against it (Carrot Patch)
    s += `<g data-slot="wall" data-hop="wall">${gh.knee}</g>` + `<g data-say="bench">${bench(A)}</g>`;
    // the floor tiles (Tile Garden)
    s += `<g data-slot="tiles" data-hop="tiles">${floor(tl, api)}</g>`;
    // the shade side and the floor under the far plants
    s += `<path d="M300,${FLOOR} H${W} V${H} H360Z" fill="${DIM}" opacity=".1" pointer-events="none"/><path d="M0,${FLOOR} H${W} V${FLOOR + 10} H0Z" fill="${DIM}" opacity=".12" pointer-events="none"/>`;
    // the big plants left and right
    s += `<g data-slot="plants" data-hop="plants">${g(46, 470, .95, set.L)}${g(350, 452, .92, set.Rt)}</g>`;
    // visiting beetles you have found (read only), on the palm's pot rim and the bench
    const got = api.found.beetles().slice(-3), spots = [[70, 418, -20], [244, 346, 10], [336, 404, 15]];
    got.forEach((b, i) => { const [x, y, r] = spots[i]; s += `<g pointer-events="none" transform="rotate(${r} ${x} ${y})"><image href="${b.img}" x="${x - 13}" y="${y - 22}" width="26" height="26"/></g>`; });
    // the watering can by the bench
    s += contact(200, 540, 30, 5) + g(196, 540, 1.05, can);
    // the tea table (left front) and its setting
    s += `<g data-slot="setting" data-hop="setting">${g(118, 488, 1, table(fr) + setting(se.id, live))}</g>`;
    // the chair (right front), its cushion, and the plushie on it
    s += contact(296, 584, 56, 7) + `<g data-slot="chair" data-hop="chair">${g(296, 520, .8, chair(ch.id, cu))}</g>`;
    s += `<g data-slot="stuffy" data-say="stuffy"><g data-hop="stuffy"><svg x="258" y="440" width="78" height="90" viewBox="-34 -50 268 306" overflow="visible">${inner(api.plush(st.id))}</svg></g></g>`;
    // a fern in a pot at the front left, cropped by the edge, for depth
    s += `<g pointer-events="none">${g(-6, 612, 1.1, `<g class="${A}cv-sway">` + [-160, -140, -115, -90, -70, -45, -25].map((a) => fernFrond(64, a)).join("") + `</g>` + pot(50, 34))}</g>`;
    // the light from the upper left: two layered shafts, a pool on the floor
    if (!lit) s += `<g pointer-events="none"><g class="${A}cv-light"><path d="M20,0 L160,0 L330,600 L120,600Z" fill="${SUN}" opacity="${wx.id === "rain" ? .08 : .16}"/><path d="M60,0 L130,0 L260,600 L170,600Z" fill="${SUN}" opacity="${wx.id === "rain" ? .06 : .14}"/></g></g>`;
    else s += `<rect width="${W}" height="${H}" fill="#3a2a4a" opacity=".12" pointer-events="none"/>`;
    return s;
  }

  // ---------- picker tiles (viewBox 0 0 80 80) ----------
  const clip = (api, bg, body) => { const id = api.uid("cvt"); return `<defs><clipPath id="${id}"><rect x="6" y="6" width="68" height="68" rx="12"/></clipPath></defs><g clip-path="url(#${id})"><rect x="6" y="6" width="68" height="68" fill="${bg}"/>${body}</g><rect x="6" y="6" width="68" height="68" rx="12" fill="none" ${S(2.2)}/>`; };
  const frameTile = (o, api) => clip(api, "#dcece8", `<path d="M22,74 V36 A18,18 0 0 1 58,36 V74" fill="none" stroke="${o.b}" stroke-width="8"/><path d="M22,74 V36 A18,18 0 0 1 58,36 V74" fill="none" stroke="${o.a}" stroke-width="5"/><path d="M40,18 V74 M22,52 H58" stroke="${o.a}" stroke-width="4"/>`);
  const plantTile = (o, api) => clip(api, "#dcece8", g(40, 74, .34, plantSet(o.id, "").L));
  const tileTile = (o, api) => clip(api, o.a, `<path d="M40,14 L66,40 L40,66 L14,40Z" fill="${o.b}"/>` + (o.id === "terracotta" ? `<path d="M6,40 H74 M40,6 V74" stroke="${o.c}" stroke-width="3"/>` : [[40, 27], [53, 40], [40, 53], [27, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${o.a}"/>`).join("") + `<circle cx="40" cy="40" r="5" fill="${o.c}"/>`));
  const chairTile = (o, api) => g(40, 50, .36, chair(o.id, api.pick("cushion")));
  const cushionTile = (o) => `<path d="M10,46 C10,30 70,30 70,46 C70,60 10,60 10,46Z" fill="${o.a}" ${S(2)}/><path d="M16,50 C30,56 50,56 64,50" fill="none" stroke="${o.b}" stroke-width="3"/>`;
  const settingTile = (o) => g(40, 54, 1, setting(o.id, false));
  const lanternTile = (o, api) => o.id === "none" ? clip(api, "#dcece8", `<path d="M40,6 V30" stroke="#6a6a66" stroke-width="2"/><circle cx="40" cy="34" r="4" fill="none" stroke="#6a6a66" stroke-width="2"/>`) : clip(api, "#dcece8", g(40, 0, 1.3, lantern(o.id, 0, 22, false)));
  const plushTile = (o, api) => `<svg x="-2" y="0" width="84" height="80" viewBox="-34 -50 268 306">${inner(api.plush(o.id))}</svg>`;
  const wallTile = (o, api) => clip(api, o.a, `<rect x="6" y="6" width="68" height="10" fill="${o.c}"/>` + (o.id === "brick" ? [28, 40, 52, 64].map((y, r) => `<path d="M6,${y} H74" stroke="${o.b}" stroke-width="2"/>` + [0, 1, 2].map((k) => `<path d="M${(r % 2) * 12 + 12 + k * 24},${y - 12} V${y}" stroke="${o.b}" stroke-width="2"/>`).join("")).join("") : `<rect x="16" y="26" width="48" height="38" fill="none" stroke="${o.b}" stroke-width="3"/>`));
  const weatherTile = (o, api) => clip(api, o.id === "dusk" ? "#d9b8a8" : o.id === "rain" ? "#c9d4d4" : "#dcece8", `<path d="M6,56 C26,46 46,58 74,48 V74 H6Z" fill="${o.id === "dusk" ? "#6a7a5e" : "#7d9a64"}"/>` +
    (o.id === "sun" ? `<circle cx="54" cy="26" r="9" fill="#f4dc9a" ${S(1.6)}/>` : o.id === "rain" ? [20, 34, 48, 62].map((x, i) => `<path d="M${x},${18 + i * 5} v12" stroke="#7d97b5" stroke-width="2.4" stroke-linecap="round"/>`).join("") : `<circle cx="52" cy="38" r="10" fill="#f0d0a0"/>` + lantern("paper", 24, 14, true)));

  R.add({
    id: "conservatory", title: "Conservatory", sub: "by the Windmill", building: "windmill", view: [W, H], mark: MARK, needs: ["plush", "beetles"],
    slots: [
      { id: "plants", label: "Plants", options: PLANTS, tile: plantTile, pickTitle: "Pick the plants" },
      { id: "stuffy", label: "Stuffy", options: STUFFIES, tile: plushTile, pickTitle: "Who's sitting in the chair?" },
      { id: "chair", label: "Chair", options: CHAIRS, tile: chairTile, pickTitle: "Pick your chair" },
      { id: "cushion", label: "Cushion", options: CUSHIONS, tile: cushionTile, pickTitle: "Pick the cushion" },
      { id: "setting", label: "Table", options: SETTINGS, tile: settingTile, pickTitle: "What's on the table?" },
      { id: "frame", label: "Frame", options: FRAMES, tile: frameTile, pickTitle: "Pick the frame colour" },
      { id: "lanterns", label: "Lanterns", options: LANTERNS, tile: lanternTile, pickTitle: "Pick the lanterns" },
      { id: "weather", label: "Weather", options: WEATHER, tile: weatherTile, pickTitle: "What's it like outside?" },
      { id: "wall", label: "Low Wall", options: WALLS, tile: wallTile, pickTitle: "Pick the low wall" },
      { id: "tiles", label: "Floor", options: TILES, tile: tileTile, pickTitle: "Pick the floor tiles" },
    ],
    groups: [
      { id: "green", label: "Plants", slots: ["plants", "stuffy", "chair", "cushion", "setting"] },
      { id: "house", label: "Glass House", slots: ["frame", "lanterns", "weather", "wall", "tiles"] },
    ],
    talk: {
      stuffy: (api) => ["It's like summer in here.", "Listen... you can hear the leaves.", "Tea's still warm. Want some?", `${api.pick("stuffy").name} loves this chair.`,
        "I think the lemons are nearly ripe.", api.pick("weather").id === "rain" ? "I love the sound of rain on the glass." : "Mmm, the sun's lovely through the glass."],
      bench: () => ["Little carrot tops, coming along nicely.", "Seeds today, a garden tomorrow.", "The seedlings say thank you for the water.", "Shh, they're growing."],
    },
    draw,
  });
})();
