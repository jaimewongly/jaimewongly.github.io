/* Cozy Arcade Museum: the Conservatory (museum.html#conservatory). Redesigned 2026-12-30 (Jaime: the first one "looks like
 * shop shelves"): ONE continuous garden inside a tall Victorian glasshouse that you climb, the way the Bug Zoo is one tree.
 * From the bottom: the water garden (one pond, a waterfall tumbling into it down the right-hand rocks), the forest floor
 * (mossy banks, roots, stones), the understory (big leaves and fruit trees on stone-walled terraces), the Dry House (a
 * sunny sandy rockery among sandstone boulders), and the canopy (palms and trees on the top terraces, an old mossy tree
 * with orchids on its branch, baskets hanging on chains from the dome) up to the glass dome. A stone stair zigzags up
 * between the terraces. Like the Bug Zoo it OPENS AT THE BOTTOM: floor-guide chips in climbing order, "Scroll up for more".
 *
 * The plants are the house's own drawings (../house/js/plants-*.js), BAKED by arcade/tools/plants/bake_plants.py
 * (window.MUSEUM_PLANTS in js/museum-plants.js). The room shows each plant's ROOM picture, img/plants/<id>-bed.webp: no
 * pot, no water dish, growing from a low heap of the room's own ground (its index entry: bed, the hash, and soil, where
 * the heap is). Plants with no room picture (they have their own ground or a hanging pot) show their mini.
 *
 * THE LAYOUT IS DATA + A FEW RULES. ORDER lists each zone's plants from the bottom up. The terraces alternate left and
 * right (two lanes overlapping in the middle, so it reads as a zigzag hillside, never rows): each terrace takes the next
 * two or three plants, the tallest at the wall end and the shortest at the inner end, and each terrace sits high enough
 * that the plants two terraces down (in front of it) only brush its feet. A plant missing from ORDER is added at the end
 * of its zone. Hanging plants (data.hang) hang by chains: the canopy's from the dome's ring beam, the understory's from
 * the iron tie-beam over it. Epiphytes (PERCH) sit on the old tree's branch or trunk. Pond plants stand in the one pond.
 * Everything is at ONE shared scale (K scene units a plant unit), so sizes stay true to life.
 *
 * Found or not: a found plant shows its picture; one not found yet is a tended seed spot in the same place (a little
 * sprout in a heap of the ground with a label stake; an empty basket on its chain; a bud on a ripple in the pond; a
 * moss cushion on the branch), still tappable for its plaque. So a nearly empty room is still a garden being grown.
 *
 * js/museum.js hands the room over (MUSEUM_CONS.draw) and passes it every tap in the room first (MUSEUM_CONS.click); the
 * plaque cards and the plant book (#conservatory/all) stay museum.js's. Sets window.MUSEUM_CONS. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const W = 390, K = .5, INK = "#7a4e32", IRON = "#4f6f5f", IRON2 = "#7f9e8c", BRASS = "#e8c069";
  const FONT = 'ui-rounded, "SF Pro Rounded", "Nunito", "Varela Round", "Segoe UI", system-ui, sans-serif';
  const S = (w = 2.2) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const n1 = (v) => Math.round(v * 10) / 10;
  const pct = (v, of) => (100 * v / of).toFixed(3) + "%";
  const pts = (a) => a.map((p) => `${n1(p[0])},${n1(p[1])}`).join(" ");
  // a smooth closed or open path through points (Catmull-Rom as cubic Beziers)
  function smooth(P, closed) {
    const n = P.length, g = (i) => closed ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))];
    let d = `M${n1(P[0][0])},${n1(P[0][1])}`;
    for (let i = 0; i < (closed ? n : n - 1); i++) { const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      d += ` C${n1(p1[0] + (p2[0] - p0[0]) / 6)},${n1(p1[1] + (p2[1] - p0[1]) / 6)} ${n1(p2[0] - (p3[0] - p1[0]) / 6)},${n1(p2[1] - (p3[1] - p1[1]) / 6)} ${n1(p2[0])},${n1(p2[1])}`; }
    return d + (closed ? "Z" : "");
  }
  function rnd(seed) { let s = seed % 2147483647 || 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

  // ---------------- the zones (climbing order) and the planting order ----------------
  const ZONES = [
    { id: "pond", name: "Pond", sign: "WATER GARDEN" },
    { id: "floor", name: "Floor", sign: "FOREST FLOOR" },
    { id: "under", name: "Understory", sign: "UNDERSTORY" },
    { id: "dry", name: "Dry house", sign: "DRY HOUSE" },
    { id: "canopy", name: "Canopy", sign: "CANOPY" },
  ];
  // bottom up, two or three to a terrace (the order also mixes sizes, colours and shapes along the climb)
  const ORDER = {
    floor: ["bostonfern", "flytrap", "pitcher", "moss", "maidenhair", "caladium", "rafflesia", "sundew", "peacelily", "butterwort",
      "cobralily", "oxalis", "rajah", "ladyslipper", "mimosa", "corpseflower", "africanviolet", "batflower", "zzplant", "pineapple", "sagopalm", "bonsai"],
    under: ["alocasia", "begonia", "calathea", "monstera", "anthurium", "birdsnestfern", "strelitzia", "christmascactus", "philodendron",
      "treefern", "gardenia", "heliconia", "camellia", "passionflower", "torchginger", "dancinglady", "hibiscus", "bleedingheart", "banana",
      "darwinorchid", "jasmine", "coffee", "vanilla", "cacao", "lemon", "plumeria", "moneytree", "papaya", "fiddleleaf", "mango",
      "rubbertree", "cinnamon", "kapok", "norfolkpine"],
    dry: ["goldenbarrel", "echeveria", "agave", "lithops", "saguaro", "haworthia", "bunnyear", "pricklypear", "mooncactus", "aloevera",
      "welwitschia", "resurrection", "stapelia", "kalanchoe", "snakeplant", "jadeplant", "desertrose", "dragonfruit", "ponytailpalm", "baobab", "dragontree", "olive"],
    canopy: ["jadevine", "bamboo", "travellerspalm", "ginkgo", "fanpalm", "stranglerfig", "wollemi", "coconut"],
  };
  // the pond's planting (x of the plant's middle, its foot's depth below the water line), the epiphytes' perches
  const POND = { papyrus: [66, 70], lotus: [290, 84], bluelily: [112, 168], waterlily: [248, 196] };
  const PERCH = ["ghostorchid", "orchid", "bromeliad"];
  // the hanging plants: x of the hook (canopy: from the dome's ring beam; understory: from the tie-beam), chain length
  const HANG = { pothos: [44, 26], tillandsia: [122, 70], spanishmoss: [196, 14], pearls: [276, 12], staghorn: [346, 22], hoya: [150, 14], stringofhearts: [246, 26] };
  const GROUND = { floor: "loam", under: "loam", dry: "sand", canopy: "loam" };

  // ---------------- the pictures ----------------
  const IDX = {}; ((window.MUSEUM_PLANTS || {}).list || []).forEach((p) => { IDX[p.id] = p; });
  const PL = (id) => IDX[id] || {};
  function url(id, mini) { const p = IDX[id]; return p ? `img/plants/${id}${mini ? "" : "-big"}.webp?v=${mini ? p.h : p.hb}` : ""; }
  // the room's picture: no pot (the bed picture) when there is one
  function roomUrl(id) { const p = IDX[id]; return !p ? "" : p.bed ? `img/plants/${id}-bed.webp?v=${p.bed}` : url(id, true); }
  // the plaque's and the book's picture
  function art(id, mini) { const u = url(id, mini); return u ? `<img src="${u}" alt="" loading="lazy" decoding="async">` : `<svg viewBox="0 0 10 10"></svg>`; }
  // the room picture's box (plant units): the bed picture's own when there is one
  const boxOf = (id) => { const p = PL(id); return (p.bed && p.bedbox) || p.box || [200, 200]; };
  // where the plant meets its ground, in box units from the top: the earth heap (soil), else near the box's foot
  function footOf(id) { const p = PL(id), b = boxOf(id); if (p.soil) return p.soil[0]; return p.zone === "pond" ? b[1] - 8 : b[1] - 2; }

  // ---------------- the layout ----------------
  // returns { H, zones: [{ id, y0, y1 }], ledges: [...], spots: { id: { cx, foot, w, h, ff, kind } }, girders, snag, pond, ... }
  const DOME = 300, BASE = 64, LANE = [[2, 262], [128, 388]], STEP0 = 40, PK = 1.3;   // PK: the pond's plants a little bigger (as before)
  function measure(list) {
    const have = new Set(list.map((it) => it.id)), zoneOf = {}; list.forEach((it) => { zoneOf[it.id] = it.zone; });
    const spots = {}, ledges = [], hangs = { canopy: [], under: [] };
    // which plants stand on terraces, in order (anything not in ORDER joins the end of its zone)
    const seq = {}; ["floor", "under", "dry", "canopy"].forEach((z) => {
      const o = (ORDER[z] || []).filter((id) => have.has(id) && zoneOf[id] === z && !PL(id).hang && !PERCH.includes(id));
      list.forEach((it) => { if (it.zone === z && !o.includes(it.id) && !PL(it.id).hang && !PERCH.includes(it.id) && !(z === "pond")) o.push(it.id); });
      seq[z] = o; });
    list.forEach((it) => { if (PL(it.id).hang && hangs[it.zone === "canopy" ? "canopy" : "under"]) hangs[it.zone === "canopy" ? "canopy" : "under"].push(it.id); });
    const vis = (id) => footOf(id) * K;   // how tall a plant stands above its foot
    // ---- the terraces, bottom up (y grows downwards; the first terrace sits on the pond's back edge at y = 0)
    let lane = 0, y = 0, zoneTops = {}, zoneBots = {};
    const R = rnd(1234);
    ["floor", "under", "dry", "canopy"].forEach((z, zi) => {
      const ids = seq[z].slice(); let first = true;
      if (z === "canopy" && have.has("ghostorchid") + have.has("orchid") + have.has("bromeliad") > 0) ids.push("#snag");   // the old tree tops the garden on its side
      while (ids.length) {
        // fill a terrace: up to three, within the lane's width (the floor's right lane leaves room for the waterfall)
        const v = R(), [a, b] = lane ? [LANE[1][0] + Math.round((v - .5) * 60), LANE[1][1]] : [LANE[0][0], LANE[0][1] + Math.round((v - .5) * 60)], stream = z === "floor" && lane === 1 && ledges.filter((l) => l.zone === "floor").length < 6;
        const x0 = a, x1 = stream ? 338 : b, wide = x1 - x0, take = [];
        if (ids[0] === "#snag") { take.push(ids.shift()); }
        else { let sum = 0; while (ids.length && ids[0] !== "#snag" && take.length < 3) { const w = boxOf(ids[0])[0] * K * .62; if (take.length && sum + w > wide * .96) break; take.push(ids.shift()); sum += w; } }
        const snag = take[0] === "#snag", Hv = snag ? 240 : Math.max(...take.map(vis)), inner = snag ? 40 : Math.min(...take.map(vis));
        // how high: clear the terrace in front in this lane (two down), and the one just below in the middle
        const p1 = ledges[ledges.length - 1], p2 = ledges[ledges.length - 2];
        let ly = p1 ? Math.min(p1.y - Math.max(STEP0, p1.inner * .5), p2 ? p2.y - p2.Hv * .9 : Infinity) : 0;
        if (first && p1) { ly -= 30; }   // room for the zone's sign between zones
        if (!p1) ly = 0; else if (ledges.length === 1) ly = Math.min(ly, p1.y - 44);
        const L = { zone: z, lane, x0, x1, y: ly, Hv, inner, ids: snag ? [] : take, snag, seed: R() * 1000, tilt: 4 + R() * 10 };
        // place: tallest at the wall end
        if (!snag) {
          const sorted = take.slice().sort((p, q) => vis(q) - vis(p)), ws = sorted.map((id) => boxOf(id)[0] * K * .62), sum = ws.reduce((s, v) => s + v, 0);
          const free = Math.max(0, wide - sum), gap = free / (sorted.length + 1);
          let x = lane ? x1 - gap * (.6 + R() * .5) : x0 + gap * (.6 + R() * .5);
          sorted.forEach((id, i) => { const wv = ws[i], cx = lane ? x - wv / 2 : x + wv / 2; x += (lane ? -1 : 1) * (wv + gap * (.8 + R() * .4));
            const [bw, bh] = boxOf(id); spots[id] = { cx, foot: 0, w: bw * K, h: bh * K, ff: footOf(id) / bh, kind: "bed", zone: z, ledge: ledges.length }; });
        }
        ledges.push(L); lane = 1 - lane; first = false;
      }
      zoneBots[z] = zi; });
    // the ground line of a terrace at x (a gentle slope down towards the inner end, a soft wave)
    const groundY = (L, x) => { const t = L.lane ? (L.x1 - x) / (L.x1 - L.x0) : (x - L.x0) / (L.x1 - L.x0); return L.y + L.tilt * Math.max(0, Math.min(1, t)) + 3.2 * Math.sin(x / 29 + L.seed); };
    // shift everything so the top of the garden sits under the dome, with the canopy's hangers' room
    const topPlant = Math.min(...ledges.map((L) => L.y - L.Hv)), hangRoom = hangs.canopy.length ? Math.max(...hangs.canopy.map((id) => (HANG[id] || [0, 20])[1] + boxOf(id)[1] * K)) - 30 : 20;
    const dy = DOME + hangRoom - topPlant;
    ledges.forEach((L) => { L.y += dy; });
    Object.keys(spots).forEach((id) => { const sp = spots[id], L = ledges[sp.ledge]; sp.foot = groundY(L, sp.cx) + 1.5; });
    // the zones: each from its lowest terrace's front up to its highest terrace's back (the pond below the first terrace)
    const zl = (z) => ledges.filter((L) => L.zone === z);
    const pondTop = dy + 40, pondH = 250, H = pondTop + pondH + BASE;
    const zones = []; let below = pondTop;
    zones.push({ id: "pond", y0: pondTop - 8, y1: pondTop + pondH });
    ["floor", "under", "dry", "canopy"].forEach((z) => { const ls = zl(z); const top = ls.length ? Math.min(...ls.map((L) => L.y)) - 26 : below - 60;
      zones.push({ id: z, y0: z === "canopy" ? DOME - 20 : top, y1: below }); below = top; });
    zones.forEach((z) => { const d = ZONES.find((q) => q.id === z.id); z.name = d.name; z.sign = d.sign; });
    // the old mossy tree (the snag): its trunk, branch and the epiphytes' perches
    let snag = null; const sl = ledges.find((L) => L.snag);
    if (sl) { const tx = sl.lane ? 330 : 64, sd = sl.lane ? -1 : 1, gy = groundY(sl, tx);
      snag = { tx, sd, gy, top: gy - 170, by: gy - 128, bx1: tx + sd * 196, L: sl };
      const at = (id, cx, footY, kind) => { if (!have.has(id)) return; const [bw, bh] = boxOf(id); spots[id] = { cx, foot: footY, w: bw * K, h: bh * K, ff: footOf(id) / bh, kind, zone: "canopy" }; };
      const brY = (x) => snag.by - 6 * Math.abs(x - tx) / 196 + 1;   // the branch rises a little to its tip
      at("orchid", tx + sd * 86, brY(tx + sd * 86) - 4, "perch");
      at("bromeliad", tx + sd * 160, brY(tx + sd * 160) - 4, "perch");
      // the ghost orchid's roots (box 70,105) cling to the trunk
      if (have.has("ghostorchid")) { const [bw, bh] = boxOf("ghostorchid"); spots.ghostorchid = { cx: tx + (bw / 2 - 70) * K, foot: gy - 66 + (bh - 105) * K, w: bw * K, h: bh * K, ff: 1, kind: "trunk", zone: "canopy" }; }
    }
    // the hangers: canopy from the dome's ring beam, understory from the tie-beam at the understory's top
    const girders = [];
    const zU = zones.find((z) => z.id === "under");
    if (hangs.under.length && zU) girders.push({ y: zU.y0 + 18, zone: "under" });
    const hangAt = (id, beamY) => { const [bw, bh] = boxOf(id), [hx, ch] = HANG[id] || [60 + 70 * (Object.keys(spots).length % 4), 20];
      const g = (PL(id).grow || 0) * K;   // the picture grew above its hook: lift it so the chain still meets the hook
      spots[id] = { cx: hx, foot: beamY + ch + bh * K - g, top: beamY + ch, beam: beamY, w: bw * K, h: bh * K, ff: 1, kind: "hang", zone: zoneOf[id] }; };
    hangs.canopy.forEach((id) => hangAt(id, DOME - 4));
    hangs.under.forEach((id) => hangAt(id, girders[0].y + 4));
    // the pond's plants
    list.forEach((it) => { if (it.zone !== "pond") return; const [bw, bh] = boxOf(it.id), [x, d] = POND[it.id] || [60 + 80 * (Object.keys(POND).length % 4), 60];
      spots[it.id] = { cx: x, foot: pondTop + d, w: bw * K * PK, h: bh * K * PK, ff: footOf(it.id) / bh, kind: "pond", zone: "pond" }; });
    return { H, zones, ledges, spots, girders, snag, pondTop, pondH, groundY };
  }

  // ---------------- the scene (one still SVG behind the plants) ----------------
  // a soft flat leaf with no outline (scenery behind the plants)
  function backLeaf(x, y, ang, len, wid, col) {
    const a = ang * Math.PI / 180, T = [Math.cos(a), Math.sin(a)], N = [-T[1], T[0]], P = (u, v) => `${n1(x + T[0] * u + N[0] * v)},${n1(y + T[1] * u + N[1] * v)}`;
    return `<path d="M${P(0, 0)} C${P(len * .3, wid)} ${P(len * .75, wid * .8)} ${P(len, 0)} C${P(len * .75, -wid * .8)} ${P(len * .3, -wid)} ${P(0, 0)}Z" fill="${col}"/>`;
  }
  // a soft palm frond silhouette (scenery)
  function backFrond(x, y, ang, len, col, R) {
    const a = ang * Math.PI / 180; let s = `<path d="M${n1(x)},${n1(y)} Q${n1(x + Math.cos(a) * len * .5)},${n1(y + Math.sin(a) * len * .5 - 6)} ${n1(x + Math.cos(a) * len)},${n1(y + Math.sin(a) * len + 6)}" stroke="${col}" stroke-width="2.4" fill="none"/>`;
    for (let t = .2; t < 1; t += .12) { const px = x + Math.cos(a) * len * t, py = y + Math.sin(a) * len * t - 6 * Math.sin(t * Math.PI) + 6 * t * t;
      s += backLeaf(px, py, ang - 70, len * .3 * (1.1 - t * .6), 3.2, col) + backLeaf(px, py, ang + 70, len * .3 * (1.1 - t * .6), 3.2, col); }
    return s;
  }
  // the zones' light: pale gold at the top, sandy for the Dry House, deeper greens down to the pond (the glass behind)
  const SKY = { canopy: "#e9f0d4", dry: "#f3e1bd", under: "#cfe0c2", floor: "#b3cfaa", pond: "#a9cbbf" };
  const MIST = { canopy: ["#d3e2b9", "#c3d7a6"], dry: ["#e7cf9f", "#dcbf8a"], under: ["#b4d1a4", "#a3c595"], floor: ["#95bb8c", "#86af7f"], pond: ["#8fbcaa", "#82b19f"] };

  function scene(M, o) {
    const H = M.H, R = rnd(4242); let s = "";
    s += `<rect width="${W}" height="${H}" fill="#cfe5ec"/>`;
    // the glass walls' light by zone, with wavy boundaries (no bands)
    M.zones.slice().reverse().forEach((z) => { const y0 = z.id === "canopy" ? DOME - 10 : z.y0;
      let d = `M0,${n1(y0)}`; for (let x = 0; x <= W; x += 39) d += ` L${x},${n1(y0 + 10 * Math.sin(x / 50 + z.y0))}`; d += ` V${H} H0Z`;
      s += `<path d="${d}" fill="${SKY[z.id]}"/>`; });
    s += glass(M) + mist(M, R);
    // the light pouring down from the dome (flat pale shafts)
    s += `<path d="M118,150 L196,150 L360,${DOME + 1500} L196,${DOME + 1500} Z M232,160 L262,160 L390,${DOME + 800} L346,${DOME + 900} Z M58,190 L92,182 L130,${DOME + 900} L40,${DOME + 860} Z" fill="#fbe9b8" opacity=".3"/>`;
    s += dome();
    // the terraces, back (top) to front (bottom), each with its stair down to the one below
    const L = M.ledges;
    for (let i = L.length - 1; i >= 0; i--) { s += bank(L[i], M, i); if (L[i].snag && M.snag) s += snagArt(M.snag); if (i > 0 && i % 2) s += stair(L[i], L[i - 1], M); }
    // the tie-beams over the understory (in front of the terraces behind them, behind the plants)
    M.girders.forEach((g) => { s += girder(g.y); });
    s += waterfall(M) + pond(M) + fountain(M);
    return `<svg class="cv-bg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" preserveAspectRatio="xMidYMin meet">${s}</svg>`;
  }
  // the glasshouse wall behind: tall bays with round-arched heads, faint white-green iron
  function glass(M) {
    let d = ""; const bot = M.pondTop + 20;
    for (let x = 0; x <= W; x += 65) d += `M${x},${DOME} V${bot} `;
    for (let y = DOME + 300; y < bot; y += 300) { d += `M0,${y} H${W} `;
      for (let x = 0; x < W; x += 65) d += `M${x},${y + 70} A32.5,32.5 0 0 1 ${x + 65},${y + 70} `; }
    for (let y = DOME + 150; y < bot; y += 300) for (let x = 0; x < W; x += 65) d += `M${x + 32.5},${y - 40} V${y + 40} `;
    return `<path d="${d}" fill="none" stroke="#f4f7ec" stroke-width="4" opacity=".45"/><path d="${d}" fill="none" stroke="${IRON}" stroke-width="1.3" opacity=".28"/>`;
  }
  // misty foliage far behind (two soft tones, outline-free, like the Bug Zoo's far trees)
  function mist(M, R) {
    let s = "";
    M.zones.forEach((z) => { if (z.id === "pond") return; const [c1, c2] = MIST[z.id], y0 = z.id === "canopy" ? DOME + 40 : z.y0 + 20, y1 = z.y1;
      for (let y = y0; y < y1; y += 70) for (let k = 0; k < 3; k++) { const x = R() * W, yy = y + R() * 60, col = (k + Math.round(y)) % 2 ? c1 : c2;
        if (z.id === "dry") { // tall soft cactus and agave shapes
          if (R() < .5) s += `<path d="M${n1(x - 7)},${n1(yy + 60)} V${n1(yy + 6)} a7,7 0 0 1 14,0 V${n1(yy + 60)} Z M${n1(x + 7)},${n1(yy + 32)} h8 a5,5 0 0 0 5,-5 v-12 a5,5 0 0 1 10,0 v14 a10,10 0 0 1 -10,10 h-13Z" fill="${col}"/>`;
          else for (let a = -150; a <= -30; a += 24) s += backLeaf(x, yy + 50, a, 30 + R() * 16, 4.5, col); }
        else if (z.id === "canopy" || R() < .3) s += backFrond(x, yy + 10, -90 + (R() - .5) * 140, 50 + R() * 30, col, R);
        else for (let j = 0; j < 4; j++) s += backLeaf(x + (R() - .5) * 20, yy + 50, -90 + (R() - .5) * 110, 40 + R() * 40, 11 + R() * 6, col); } });
    return s;
  }
  function dome() {
    const cx = W / 2, r = 205, cy = DOME - 10, RY = .95;
    let s = `<path d="M-40,60 h80 M300,40 h70" stroke="#e8f3f5" stroke-width="10" stroke-linecap="round"/><path d="M-10,96 h60 M320,80 h50" stroke="#e8f3f5" stroke-width="7" stroke-linecap="round"/>`;
    const D = `M${cx - r},${cy} A${r},${r * RY} 0 0 1 ${cx + r},${cy} Z`;
    s += `<path d="${D}" fill="#e4f1ee"/>`;
    let panes = ""; for (let i = 0; i < 12; i++) { const a0 = Math.PI * i / 12, a1 = Math.PI * (i + 1) / 12, P = (a, k) => `${n1(cx - Math.cos(a) * r * k)},${n1(cy - Math.sin(a) * r * RY * k)}`;
      panes += `<path d="M${cx},${n1(cy - r * RY + 22)} L${P(a0, 1)} L${P(a1, 1)} Z" fill="${i % 2 ? "#d6ebe6" : "#e9f4ef"}"/>`; }
    s += `<clipPath id="cvDome0"><path d="${D}"/></clipPath><g clip-path="url(#cvDome0)">${panes}</g>`;
    let ribs = ""; for (let i = 1; i < 12; i++) { const a = Math.PI * i / 12; ribs += `M${cx},${cy - r * RY + 22} L${n1(cx - Math.cos(a) * r)},${n1(cy - Math.sin(a) * r * RY)} `; }
    const rings = [.45, .72].map((k) => `M${n1(cx - r * k)},${cy - .5} A${n1(r * k)},${n1(r * RY * k)} 0 0 1 ${n1(cx + r * k)},${cy - .5}`).join(" ");
    s += `<clipPath id="cvDome"><path d="${D}"/></clipPath><g clip-path="url(#cvDome)">
      <path d="M${cx - 60},0 L${cx - 10},0 L${cx + 70},${cy} L${cx - 10},${cy} Z M${cx + 40},0 L${cx + 62},0 L${cx + 150},${cy} L${cx + 112},${cy} Z" fill="#f6fbf7" opacity=".8"/>
      <path d="${ribs}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="${ribs}" stroke="${IRON}" stroke-width="4.2" stroke-linecap="round"/>
      <path d="${rings}" fill="none" stroke="${INK}" stroke-width="6.4"/><path d="${rings}" fill="none" stroke="${IRON}" stroke-width="3.8"/></g>
      <path d="${D}" fill="none" stroke="${INK}" stroke-width="9"/><path d="${D}" fill="none" stroke="${IRON}" stroke-width="5.6"/>`;
    const ly = cy - r * RY;
    s += `<path d="M${cx - 22},${ly + 8} V${ly - 14} Q${cx},${ly - 34} ${cx + 22},${ly - 14} V${ly + 8} Z" fill="#e4f1ee" ${S(2.4)}/>
      <path d="M${cx - 8},${ly + 6} V${ly - 14} M${cx + 8},${ly + 6} V${ly - 14} M${cx - 22},${ly - 6} H${cx + 22}" stroke="${IRON2}" stroke-width="2"/>
      <path d="M${cx - 26},${ly - 12} Q${cx},${ly - 40} ${cx + 26},${ly - 12}" fill="none" ${S(3)}/><path d="M${cx},${ly - 30} V${ly - 46}" ${S(3)}/><circle cx="${cx}" cy="${ly - 49}" r="4.2" fill="${BRASS}" ${S(1.8)}/>
      <path d="M${cx - 26},${ly + 8} H${cx + 26}" ${S(3)}/>`;
    // the sun, peeping in at the top right (a plaything: tap it)
    s += `<g class="cv-sun"><circle cx="338" cy="58" r="20" fill="#ffd97a" ${S(2.2)}/>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = Math.PI * i / 4; return `<path d="M${n1(338 + Math.cos(a) * 27)},${n1(58 + Math.sin(a) * 27)} L${n1(338 + Math.cos(a) * 34)},${n1(58 + Math.sin(a) * 34)}" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`; }).join("")}</g>`;
    // the dome's foot: the ring beam the glasshouse hangs from, with brass bolts
    s += `<rect x="0" y="${cy - 2}" width="${W}" height="12" fill="${IRON}" ${S(2.4)}/>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<circle cx="${30 + i * 55}" cy="${cy + 4}" r="2" fill="${BRASS}"/>`).join("")}`;
    // a scroll of ironwork under the beam (lace)
    let lace = ""; for (let x = 10; x < W; x += 30) lace += `M${x},${cy + 10} q7,12 15,0 q8,12 15,0 `;
    s += `<path d="${lace}" fill="none" stroke="${INK}" stroke-width="3.2"/><path d="${lace}" fill="none" stroke="${IRON}" stroke-width="1.5"/>`;
    return s;
  }
  // an iron tie-beam across the glasshouse with a lacy truss under it (the understory's baskets hang from it)
  function girder(y) {
    let s = `<rect x="0" y="${y - 4}" width="${W}" height="8" fill="${IRON}" ${S(2.2)}/>`;
    let tr = ""; for (let x = 0; x < W; x += 26) tr += `M${x},${y + 4} L${x + 13},${y + 14} L${x + 26},${y + 4} `;
    s += `<path d="${tr}M0,${y + 14} H${W}" fill="none" stroke="${INK}" stroke-width="3"/><path d="${tr}M0,${y + 14} H${W}" fill="none" stroke="${IRON}" stroke-width="1.4"/>`;
    return s;
  }
  // a terrace: its top (moss, loam or sand), its face (earth, a dry-stone wall, sandstone) running down out of sight
  const GCOL = {
    floor: { top: "#86ac5c", top2: "#9cbf6c", face: "#58794a", leaf: ["#4b6a40", "#679055"], rock: "#a89f90", rock2: "#c2baa9" },
    under: { top: "#86ac5c", top2: "#9cbf6c", face: "#64875a", leaf: ["#56784d", "#76a065"], rock: "#b5a58c", rock2: "#cdbfa5" },
    dry: { top: "#e8cb92", top2: "#f1dbad", face: "#d6aa72", face2: "#c39461", rock: "#d4a06a", rock2: "#e6bc86" },
    canopy: { top: "#8fb565", top2: "#a6c87a", face: "#759a63", leaf: ["#668a55", "#88ad72"], rock: "#b5a58c", rock2: "#cdbfa5" },
  };
  function bank(L, M, i) {
    const C = GCOL[L.zone], R = rnd(Math.round(L.seed * 97) + 11), g = (x) => M.groundY(L, x), depth = 150;
    const wallEnd = L.lane ? W + 6 : -6, innerX = L.lane ? L.x0 : L.x1, dir = L.lane ? -1 : 1;
    // the lip from the wall to the inner end, then a rounded end going down, then back along the bottom
    const top = []; for (let k = 0; k <= 12; k++) { const x = wallEnd + (innerX - wallEnd) * k / 12; top.push([x, g(Math.max(L.x0, Math.min(L.x1, x)))]); }
    const e = top[top.length - 1], body = top.concat([[e[0] + dir * 12, e[1] + 14], [e[0] + dir * 8, e[1] + depth * .6], [e[0] - dir * 6, e[1] + depth], [wallEnd, e[1] + depth]]);
    let s = `<path d="${smooth(body, true)}" fill="${C.face}" ${S(2.2)}/>`;
    // the face's texture: a dry-stone wall (understory), sandstone strata (dry), roots and pebbles (floor, canopy)
    const clipId = `cvB${i}`; let tex = "";
    if (L.zone === "dry") { for (let r = 0; r < 5; r++) { const yy = e[1] + 14 + r * 20; tex += `<path d="M-10,${n1(yy)} C100,${n1(yy - 6)} 220,${n1(yy + 6)} 400,${n1(yy - 3)}" fill="none" stroke="${C.face2}" stroke-width="2" opacity=".7"/>`; }
      for (let k = 0; k < 4; k++) { const x = R() * W, yy = e[1] + 20 + R() * 80; tex += `<ellipse cx="${n1(x)}" cy="${n1(yy)}" rx="${n1(4 + R() * 4)}" ry="2.4" fill="${C.rock2}"/>`; } }
    else {
      // undergrowth: soft leaves (no outline) filling the bank, darker than the specimens so they stand out
      for (let k = 0; k < 16; k++) { const x = (L.lane ? innerX : wallEnd) + R() * (L.x1 - L.x0 + 20) * (L.lane ? 1 : 1), yy = e[1] + 26 + R() * 110;
        tex += backLeaf(x, yy, -90 + (R() - .5) * 150, 22 + R() * 26, 6 + R() * 5, C.leaf[k % 2]); }
      // the soil under the lip, roots poking out of it, and on some understory terraces a low dry-stone wall
      const soil = top.map((p) => [p[0], p[1] + 2]).concat(top.slice().reverse().map((p, k) => [p[0], p[1] + 15 + 3 * Math.sin(k * 1.7 + L.seed)]));
      tex += `<path d="${smooth(soil, true)}" fill="#6b4a34"/>`;
      if (L.zone === "under" && i % 3 === 0) { const yy = e[1] + 8; for (let r = 0; r < 2; r++) for (let x = (r % 2) * 17 - 30; x < W + 30; x += 33 + R() * 6) tex += `<rect x="${n1(x)}" y="${n1(Math.min(top[0][1], e[1]) + 6 + r * 13)}" width="${n1(30 + R() * 5)}" height="12" rx="5" fill="${R() < .5 ? C.rock : C.rock2}" ${S(1.5)}/>`; }
      else for (let k = 0; k < 3; k++) { const x = L.x0 + R() * (L.x1 - L.x0), yy = M.groundY(L, Math.max(L.x0, Math.min(L.x1, x))) + 12; tex += `<path d="M${n1(x)},${n1(yy)} q${n1(4 + R() * 6)},${n1(8 + R() * 6)} ${n1(2 + R() * 10)},${n1(18 + R() * 10)}" fill="none" stroke="#8a6448" stroke-width="2.4" stroke-linecap="round"/>`; } }
    s += `<clipPath id="${clipId}"><path d="${smooth(body, true)}"/></clipPath><g clip-path="url(#${clipId})">${tex}</g><path d="${smooth(body, true)}" fill="none" ${S(2.2)}/>`;
    // the top: a band of moss (or sand) along the lip, then tufts and stones on it
    const band = top.map((p) => [p[0], p[1] - 3]).concat(top.slice().reverse().map((p, k) => [p[0], p[1] + 6 + 2 * Math.sin(k)]));
    s += `<path d="${smooth(band, true)}" fill="${C.top}"/><path d="${smooth(top.map((p) => [p[0], p[1] - 3]), false)}" fill="none" ${S(2)}/>`;
    s += `<path d="${smooth(top.slice(1, -1).map((p, k) => [p[0], p[1] - 1 + (k % 2)]), false)}" fill="none" stroke="${C.top2}" stroke-width="2" stroke-linecap="round"/>`;
    // a rounded end stone where the terrace stops, a few boulders and tufts along the lip
    s += boulder(e[0] - dir * 8, e[1] + 6, 13 + R() * 4, C, R);
    if (L.zone === "dry") { for (let k = 0; k < 2; k++) { const x = L.x0 + 20 + R() * (L.x1 - L.x0 - 40); s += boulder(x, g(x) + 9, 9 + R() * 6, C, R); } }
    else for (let k = 0; k < 5; k++) { const x = L.x0 + 10 + R() * (L.x1 - L.x0 - 20); s += tuft(x, g(x) + 4, L.zone, R); }
    return s;
  }
  function boulder(x, y, r, C, R) {
    const P = []; for (let k = 0; k < 9; k++) { const a = Math.PI + Math.PI * k / 8; P.push([x + Math.cos(a) * r * (1 + (R() - .5) * .18), y + Math.sin(a) * r * .72 * (1 + (R() - .5) * .2)]); }
    P.push([x + r * .9, y + r * .18], [x - r * .9, y + r * .18]);
    return `<path d="${smooth(P, true)}" fill="${C.rock}" ${S(2)}/><path d="M${n1(x - r * .5)},${n1(y - r * .38)} q${n1(r * .3)},${n1(-r * .2)} ${n1(r * .62)},${n1(-r * .1)}" fill="none" stroke="${C.rock2}" stroke-width="2.4" stroke-linecap="round"/>`;
  }
  // a small tuft of grass or moss (scenery: soft, low, never a plant you could mistake for a specimen)
  function tuft(x, y, zone, R) {
    const c = zone === "dry" ? "#c9b06c" : "#6e9a4e", c2 = zone === "dry" ? "#dcc483" : "#86ac5c"; let d = "";
    for (let k = -2; k <= 2; k++) d += `M${n1(x + k * 1.6)},${n1(y)} q${n1(k * 1.4)},-4 ${n1(k * 2.6 + (R() - .5) * 2)},${n1(-7 - R() * 4)} `;
    return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${R() < .5 ? c : c2}" stroke-width="1.5" stroke-linecap="round"/>`;
  }
  // the stone stair from a terrace down to the one below it, in the middle where the two lanes meet
  function stair(up, down, M) {
    const x = 192 + 34 * Math.sin(up.seed * 3.1), y0 = M.groundY(up, x), y1 = M.groundY(down, x), n = Math.max(2, Math.round((y1 - y0) / 14));
    if (y1 - y0 < 18 || up.zone !== down.zone && up.zone === "canopy") return "";
    const C = GCOL[up.zone], stone = up.zone === "dry" ? "#e6c896" : "#cfc6b4", stone2 = up.zone === "dry" ? "#d0ae78" : "#b3a995";
    let s = "";
    for (let k = 0; k < n; k++) { const t = (k + .5) / n, yy = y0 + (y1 - y0) * t, xx = x + (up.lane ? 1 : -1) * 22 * (t - .5), w = 34 - 6 * Math.abs(t - .5);
      s += `<path d="M${n1(xx - w / 2)},${n1(yy - 3)} h${n1(w)} v7 h${n1(-w)}Z" fill="${stone2}" ${S(1.8)}/><path d="M${n1(xx - w / 2)},${n1(yy - 6)} h${n1(w)} v4 h${n1(-w)}Z" fill="${stone}" ${S(1.8)}/>`; }
    return s + (C ? "" : "");
  }
  // the old mossy tree in the canopy: a trunk from its terrace up, one long branch out over the garden, moss on top
  function snagArt(T) {
    const { tx, sd, gy, top, by, bx1 } = T, col = "#8c6a44", col2 = "#a88458", moss = "#86ac5c", moss2 = "#9cbf6c";
    const trunk = [[tx - 15, gy + 4], [tx - 13, gy - 60], [tx - 11, by - 8], [tx - 7, top + 6], [tx, top - 4], [tx + 7, top + 6], [tx + 11, by - 8], [tx + 13, gy - 60], [tx + 16, gy + 4]];
    let s = `<path d="${smooth(trunk, true)}" fill="${col}" ${S(2.4)}/><path d="M${tx - 4},${gy} C${tx - 6},${gy - 60} ${tx - 2},${by} ${tx - 3},${top + 10} M${tx + 6},${gy - 4} C${tx + 7},${gy - 50} ${tx + 4},${by + 20} ${tx + 5},${by - 20}" fill="none" stroke="${col2}" stroke-width="2.2" stroke-linecap="round"/>`;
    // roots spreading onto the terrace
    s += `<path d="M${tx - 14},${gy} q-12,2 -22,8 M${tx + 15},${gy} q12,3 20,9" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M${tx - 14},${gy} q-12,2 -22,8 M${tx + 15},${gy} q12,3 20,9" fill="none" stroke="${col}" stroke-width="4.2" stroke-linecap="round"/>`;
    // the branch: thick at the trunk, thinning to its tip, rising a little, a stub on the other side
    const br = [[tx + sd * 4, by + 8], [tx + sd * 60, by + 6], [tx + sd * 130, by + 1], [bx1, by - 6], [bx1 + sd * 4, by - 10], [bx1 - sd * 2, by - 13], [tx + sd * 130, by - 7], [tx + sd * 60, by - 8], [tx + sd * 4, by - 14]];
    s += `<path d="${smooth(br, true)}" fill="${col}" ${S(2.4)}/><path d="M${tx + sd * 20},${by - 2} C${tx + sd * 80},${by - 2} ${tx + sd * 140},${by - 4} ${bx1 - sd * 10},${by - 8}" fill="none" stroke="${col2}" stroke-width="2" stroke-linecap="round"/>`;
    s += `<path d="M${tx - sd * 8},${by - 40} q${-sd * 18},-6 ${-sd * 30},-22" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M${tx - sd * 8},${by - 40} q${-sd * 18},-6 ${-sd * 30},-22" fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round"/>`;
    // moss along the branch's top and on the trunk, and a hanging fringe of moss
    const mz = [[tx + sd * 10, by - 13], [tx + sd * 60, by - 12], [tx + sd * 130, by - 10], [bx1 - sd * 6, by - 14]];
    s += `<path d="${smooth(mz, false)}" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="${smooth(mz, false)}" fill="none" stroke="${moss}" stroke-width="4.4" stroke-linecap="round"/>`;
    for (let k = 1; k < 6; k++) { const x = tx + sd * k * 32, y = by + 6 - k * .6; s += `<path d="M${n1(x)},${n1(y)} q2,8 -1,${n1(12 + (k % 3) * 5)}" fill="none" stroke="${moss2}" stroke-width="2" stroke-linecap="round"/>`; }
    s += `<path d="M${tx - 13},${gy - 30} q8,-14 4,-34 M${tx + 12},${by + 30} q-6,-10 -2,-26" fill="none" stroke="${moss}" stroke-width="4" stroke-linecap="round"/>`;
    return s;
  }
  // the waterfall: from a spring in the rocks high on the right, down over the floor's right-hand terraces, into the pond
  function waterfall(M) {
    const fl = M.ledges.filter((L) => L.zone === "floor" && L.lane === 1).slice(0, 3); if (!fl.length) return "";
    const top = fl[fl.length - 1].y - 30, bot = M.pondTop + 14, x0 = 346, x1 = 378;
    let s = "";
    // the rocks it runs between
    const RK = { rock: "#a89f90", rock2: "#c2baa9" }, R = rnd(77);
    // the water: a ribbon stepping down at each terrace's lip (a little pool, then a fall)
    const ys = fl.map((L) => M.groundY(L, 340) + 2).sort((a, b) => a - b);
    let d = `M${x0 + 4},${top + 8}`; let prev = top + 8;
    ys.forEach((yy) => { d += ` L${x0 + 2},${n1(yy - 4)} L${x0 - 6},${n1(yy + 4)}`; prev = yy; });
    d += ` L${x0 - 6},${bot + 12} L${x1 + 8},${bot + 12}`;
    ys.slice().reverse().forEach((yy) => { d += ` L${x1 + 8},${n1(yy + 4)} L${x1},${n1(yy - 4)}`; });
    d += ` L${x1 - 2},${top + 8} Z`;
    s += `<path d="${d}" fill="#7fb7bf" ${S(2.2)}/>`;
    // falling streaks and foam at each step
    let st = ""; for (let x = x0 + 4; x < x1; x += 7) st += `M${x},${top + 14} V${bot} `;
    s += `<path d="${st}" stroke="#b6dde0" stroke-width="2" stroke-dasharray="14 10" opacity=".9"/>`;
    ys.forEach((yy) => { s += `<path d="M${x0 - 4},${n1(yy + 4)} q6,-5 12,0 q6,-5 12,0 q6,-5 12,0" fill="#dff1ef" ${S(1.6)}/>`; });
    // the spring's rocks at the top, and stones along both sides
    s += boulder(362, top + 10, 24, RK, R) + boulder(340, top + 16, 14, RK, R);
    ys.forEach((yy, k) => { s += boulder(x0 - 8, yy + 2, 9 + k % 2 * 3, RK, R) + boulder(x1 + 10, yy - 2, 11, RK, R); });
    return s;
  }
  // the water garden: ONE pond across the whole floor (the waterfall pours into it), a back bank of stones, open water,
  // ripples and reeds; the front rim of flagstones is in the front layer
  function pond(M) {
    const y0 = M.pondTop, y1 = M.pondTop + M.pondH, R = rnd(91);
    let top = []; for (let x = -10; x <= W + 10; x += 30) top.push([x, y0 + 10 + (x > 320 ? 2 : 5 * Math.sin(x / 40))]);
    const d = smooth(top, false) + ` L${W + 10},${y1 + 10} L-10,${y1 + 10} Z`;
    let s = `<path d="${d}" fill="#6aa3ad" ${S(2.4)}/>`;
    s += `<clipPath id="cvPond"><path d="${d}"/></clipPath><g clip-path="url(#cvPond)"><path d="${smooth(top.map((p) => [p[0], p[1] + 8]), false)}" fill="none" stroke="#4f8b97" stroke-width="8" opacity=".55"/>`;
    for (let k = 0; k < 14; k++) { const x = R() * W, y = y0 + 30 + R() * (M.pondH - 50), l = 16 + R() * 26; s += `<path d="M${n1(x)},${n1(y)} q${n1(l / 2)},-4 ${n1(l)},0" fill="none" stroke="#8fc2c4" stroke-width="2.2" stroke-linecap="round"/>`; }
    s += `</g>`;
    // stones along the back edge
    for (let x = 6; x < 330; x += 26 + R() * 20) s += boulder(x, y0 + 14 + 4 * Math.sin(x / 40), 9 + R() * 6, { rock: "#b3aa9a", rock2: "#cdc5b5" }, R);
    // where the waterfall lands: foam and rings
    s += `<ellipse cx="362" cy="${y0 + 22}" rx="30" ry="5" fill="none" stroke="#b6dde0" stroke-width="2.4"/><path d="M336,${y0 + 18} q6,-7 12,0 q7,-9 14,0 q7,-8 14,0 q6,-7 12,0 Q362,${y0 + 26} 336,${y0 + 18}Z" fill="#e3f2ef" ${S(1.6)}/>`;
    // reeds and rushes at the left edge
    for (let i = 0; i < 5; i++) { const xx = 14 + i * 7, yb = y1 - 30 - i * 8, ht = 60 + (i % 3) * 16;
      s += `<path d="M${xx},${yb} Q${xx + 4},${yb - ht * .6} ${xx + 9 + i},${yb - ht}" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/><path d="M${xx},${yb} Q${xx + 4},${yb - ht * .6} ${xx + 9 + i},${yb - ht}" fill="none" stroke="#7fa65a" stroke-width="2.2" stroke-linecap="round"/>`;
      if (i % 2) s += `<rect x="${xx + 3}" y="${yb - ht * .78}" width="6" height="15" rx="3" fill="#8a5c40" ${S(1.6)}/>`; }
    return s;
  }

  // the Victorian fountain in the middle of the pond: a stone basin, a fluted pedestal, two bowls, water falling in arcs
  const FOUNT = { x: 186, d: 128 };
  function fountain(M) {
    const x = FOUNT.x, y = M.pondTop + FOUNT.d, st = "#d8d0bf", st2 = "#bfb6a4", wat = "#a9d6e0";
    let s = `<ellipse cx="${x}" cy="${y + 4}" rx="46" ry="7" fill="#8fc2c4" opacity=".8"/>`;
    // the basin's wall standing in the water
    s += `<path d="M${x - 40},${y - 10} V${y + 2} Q${x},${y + 12} ${x + 40},${y + 2} V${y - 10} Z" fill="${st}" ${S(2.2)}/><ellipse cx="${x}" cy="${y - 10}" rx="40" ry="6.5" fill="#7fb7bf" ${S(2.2)}/>`;
    s += `<path d="M${x - 40},${y - 4} Q${x},${y + 6} ${x + 40},${y - 4}" fill="none" stroke="${st2}" stroke-width="2"/>`;
    // the pedestal and the lower bowl
    s += `<path d="M${x - 7},${y - 10} C${x - 5},${y - 26} ${x - 9},${y - 36} ${x - 5},${y - 48} H${x + 5} C${x + 9},${y - 36} ${x + 5},${y - 26} ${x + 7},${y - 10} Z" fill="${st}" ${S(2)}/><path d="M${x - 2},${y - 14} V${y - 44} M${x + 2.4},${y - 14} V${y - 44}" stroke="${st2}" stroke-width="1.4"/>`;
    s += `<path d="M${x - 30},${y - 54} Q${x},${y - 34} ${x + 30},${y - 54} Z" fill="${st}" ${S(2)}/><ellipse cx="${x}" cy="${y - 54}" rx="30" ry="4.6" fill="#7fb7bf" ${S(2)}/>`;
    // the upper stem, bowl and finial
    s += `<path d="M${x - 4},${y - 56} C${x - 3},${y - 66} ${x - 6},${y - 72} ${x - 3},${y - 80} H${x + 3} C${x + 6},${y - 72} ${x + 3},${y - 66} ${x + 4},${y - 56} Z" fill="${st}" ${S(1.8)}/>`;
    s += `<path d="M${x - 16},${y - 84} Q${x},${y - 72} ${x + 16},${y - 84} Z" fill="${st}" ${S(1.8)}/><ellipse cx="${x}" cy="${y - 84}" rx="16" ry="3" fill="#7fb7bf" ${S(1.8)}/>`;
    s += `<path d="M${x},${y - 86} V${y - 96}" ${S(3)}/><circle cx="${x}" cy="${y - 99}" r="3.4" fill="${st}" ${S(1.6)}/>`;
    // the water: a jet from the top, falling in arcs over each bowl's rim
    const arcs = `M${x},${y - 100} Q${x - 10},${y - 112} ${x - 15},${y - 86} M${x},${y - 100} Q${x + 10},${y - 112} ${x + 15},${y - 86} M${x - 16},${y - 84} Q${x - 26},${y - 80} ${x - 29},${y - 56} M${x + 16},${y - 84} Q${x + 26},${y - 80} ${x + 29},${y - 56} M${x - 30},${y - 54} Q${x - 42},${y - 46} ${x - 40},${y - 12} M${x + 30},${y - 54} Q${x + 42},${y - 46} ${x + 40},${y - 12}`;
    s += `<path d="${arcs}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" opacity=".55"/><path d="${arcs}" fill="none" stroke="${wat}" stroke-width="2.4" stroke-linecap="round"/>`;
    return `<g class="cv-fount">${s}</g>`;
  }

  // ---------------- the front layer (over the plants: never takes a tap) ----------------
  function front(M, o) {
    const H = M.H; let s = "";
    // the iron columns at both walls, with climbers spiralling up them
    const colTop = DOME + 4, colBot = M.pondTop + M.pondH;
    [6, W - 6].forEach((x, k) => { s += `<rect x="${x - 6}" y="${colTop}" width="12" height="${colBot - colTop}" fill="${IRON}" ${S(2.2)}/><path d="M${x - 2},${colTop + 4} V${colBot - 4}" stroke="${IRON2}" stroke-width="2" opacity=".9"/>`;
      let v = `M${x},${colBot}`, lv = ""; for (let y = colBot, j = 0; y > colTop + 30; y -= 34, j++) { v += ` q${j % 2 ? 12 : -12},-17 0,-34`;
        if (j % 2 === 0) lv += vineLeaf(x + (k ? -7 : 7), y - 12, k ? -40 : 40) + (j % 4 === 0 ? vineLeaf(x + (k ? 6 : -6), y - 26, k ? 50 : -50) : ""); }
      s += `<path d="${v}" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><path d="${v}" fill="none" stroke="#5f8a46" stroke-width="2.4" stroke-linecap="round"/>${lv}`; });
    // a leafy climber swagged along under the dome's ring beam, from column to column
    { const ys = DOME + 14, sw = `M8,${ys} Q60,${ys + 34} 112,${ys + 10} Q160,${ys + 36} 208,${ys + 8} Q262,${ys + 34} 300,${ys + 10} Q346,${ys + 32} 384,${ys}`;
      let lv = ""; for (let t = .03; t < 1; t += .045) { const x = 8 + 376 * t, y = ys + 16 + 12 * Math.sin(t * Math.PI * 7.6 - .3); lv += vineLeaf(x, y + 2, (t * 520) % 100 - 50); }
      s += `<path d="${sw}" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/><path d="${sw}" fill="none" stroke="#5f8a46" stroke-width="2.2" stroke-linecap="round"/>${lv}`; }
    // the zones' brass signs, on the columns (left and right in turn)
    M.zones.forEach((z, i) => { const c = o.counts[z.id] || [0, 0], label = o.collection ? `${z.sign} · ${c[1]}` : `${z.sign} · ${c[0]} of ${c[1]}`;
      const y = z.id === "pond" ? M.pondTop + M.pondH - 34 : z.id === "canopy" ? DOME + 14 : z.y0 + 6;
      s += sign(i % 2 ? W - 16 : 16, y, label, z.id, i % 2 ? "end" : "start"); });
    // the pond's front rim: flagstones, then the tiled floor
    const y1 = M.pondTop + M.pondH, R = rnd(5);
    let st = ""; for (let x = -12; x < W; x += 40 + R() * 8) st += `<rect x="${n1(x)}" y="${y1 - 4}" width="${n1(38 + R() * 8)}" height="16" rx="6" fill="${R() < .5 ? "#cfc6b6" : "#c3baa8"}" ${S(2)}/>`;
    s += st + base(H);
    return `<svg class="cv-fg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" font-family='${FONT}' aria-hidden="true" preserveAspectRatio="xMidYMin meet">${s}</svg>`;
  }
  const vineLeaf = (x, y, a) => `<path transform="translate(${n1(x)} ${n1(y)}) rotate(${a})" d="M0,0 C4,-3 6,-8 0,-12 C-6,-8 -4,-3 0,0Z" fill="#6e9a52" ${S(1.2)}/>`;
  // a brass sign on a bracket at the column: the zone's name and its count
  function sign(x, y, text, id, anchor) {
    const w = text.length * 6.4 + 24, x0 = anchor === "end" ? x - w : x;
    return `<g class="cv-sign" data-zone="${id}"><path d="M${anchor === "end" ? x + 10 : x - 10},${y + 10} H${anchor === "end" ? x : x}" stroke="${INK}" stroke-width="3"/>
      <rect x="${n1(x0)}" y="${y + 1.6}" width="${n1(w)}" height="20" rx="5" fill="${INK}"/><rect x="${n1(x0)}" y="${y}" width="${n1(w)}" height="20" rx="5" fill="${BRASS}" ${S(1.8)}/>
      <rect x="${n1(x0 + 3)}" y="${y + 3}" width="${n1(w - 6)}" height="14" rx="3" fill="none" stroke="#cf9f45" stroke-width="1"/>
      <text x="${n1(x0 + w / 2)}" y="${y + 14.2}" font-size="10" font-weight="900" fill="${INK}" text-anchor="middle" letter-spacing=".7">${esc(text)}</text></g>`;
  }
  // the floor: warm encaustic tiles (a flower in each, no checkerboard)
  function base(H) {
    const y = H - BASE; let s = `<rect x="0" y="${y}" width="${W}" height="${BASE}" fill="#e6d2ad"/><path d="M0,${y} H${W}" ${S(2.6)}/>`;
    for (let x = 0; x < W; x += 39) for (let r = 0; r < 2; r++) { const cy = y + 18 + r * 30, cx = x + 19.5 + (r ? 19.5 : 0);
      s += `<path d="M${cx},${cy - 9} l9,9 l-9,9 l-9,-9 Z" fill="#c98a68" opacity=".55"/><circle cx="${cx}" cy="${cy}" r="2.2" fill="#7fa65a" opacity=".8"/>`; }
    return s;
  }

  // ---------------- the seed spots (a plant not found yet) ----------------
  const STAKE = `<path d="M30,4 V34" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M30,4 V34" stroke="#c9a26a" stroke-width="2.2" stroke-linecap="round"/><rect x="23" y="2" width="16" height="10" rx="2.4" fill="#f6ead0" ${S(1.6)}/><path d="M26,7 h9" stroke="#b89a70" stroke-width="1.4" stroke-linecap="round"/>`;
  function seedArt(kind, ground) {
    const heap = ground === "sand" ? ["#dcbc84", "#ead1a0"] : ground === "moss" ? ["#6f9a4e", "#8fb565"] : ["#6b4a34", "#86ac5c"];
    const sprout = `<path d="M20,30 C20,24 20,20 21,15" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/><path d="M20,30 C20,24 20,20 21,15" fill="none" stroke="#7fa65a" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M21,16 C16,10 10,12 9,14 C12,18 18,18 21,16Z M21,16 C24,9 31,9 32,11 C30,16 25,17 21,16Z" fill="#8fbf6a" ${S(1.4)}/>`;
    if (kind === "pond") return `<svg viewBox="0 0 44 30"><ellipse cx="22" cy="24" rx="19" ry="4.6" fill="none" stroke="#a9d1d3" stroke-width="2.2"/><ellipse cx="14" cy="23" rx="9" ry="3" fill="#6f9c5a" ${S(1.4)}/>
      <path d="M26,24 C26,18 27,14 27,10" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><path d="M26,24 C26,18 27,14 27,10" fill="none" stroke="#7fa65a" stroke-width="1.6"/><path d="M27,2 C31,6 31,10 27,12 C23,10 23,6 27,2Z" fill="#e7b9bd" ${S(1.4)}/></svg>`;
    if (kind === "hang") return `<svg viewBox="0 0 44 40"><path d="M22,0 L8,18 M22,0 L36,18" stroke="${INK}" stroke-width="1.6"/><path d="M6,18 H38 L34,32 Q22,38 10,32Z" fill="#c9a26a" ${S(1.8)}/><path d="M9,24 q4,-2 8,0 q4,-2 8,0 q4,-2 8,0 M10,29 q4,-2 8,0 q4,-2 8,0 q4,-2 8,0" fill="none" stroke="#a8823a" stroke-width="1.3"/>
      <path d="M8,18 Q22,14 36,18" fill="#6b4a34" ${S(1.4)}/><path d="M22,16 C21,12 22,10 23,8 M23,9 C20,5 16,6 16,8 C18,10 21,10 23,9Z" fill="#8fbf6a" stroke="${INK}" stroke-width="1.2"/></svg>`;
    return `<svg viewBox="0 0 44 40"><path d="M2,38 C6,29 14,26 22,26 C30,26 38,29 42,38Z" fill="${heap[0]}" ${S(1.8)}/><path d="M9,31 C14,28 30,28 35,31" fill="none" stroke="${heap[1]}" stroke-width="2.4" stroke-linecap="round"/>${sprout}${STAKE}</svg>`;
  }

  // ---------------- the room at run time ----------------
  let room = null;   // { sc, list, api, M, t: [], onScroll }
  const MORE0 = (() => { const m = $("mu-more"); return m ? m.innerHTML : ""; })();
  const calm = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
  const buzz = (k) => { try { if (window.cozyHaptic) window.cozyHaptic(k); } catch (x) { /* fine */ } };
  let ac = null;
  // soft sounds through the museum's own audio and sound switch (the Bug Zoo's voices: one sound kit for the museum)
  function snd(kind) {
    buzz(kind === "tap" ? "select" : "light");
    const M = window.MUSEUM_MUSIC, BZ = window.MUSEUM_BUGZOO; if ((M && !M.isOn()) || !BZ || !BZ.voice) return;
    try { if (navigator.userActivation && !navigator.userActivation.isActive) return;
      ac = (M && M.ctx()) || ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume();
      BZ.voice(ac, ac.destination, kind, ac.currentTime + .005); } catch (e) { /* no sound, no matter */ }
  }
  const later = (ms, fn) => { if (!room) return; const r = room; r.t.push(setTimeout(() => { if (room === r && document.contains(r.sc)) fn(); }, ms)); };

  function counts(list) { const c = {}; ZONES.forEach((z) => { c[z.id] = [0, 0]; }); list.forEach((it) => { if (!c[it.zone]) return; c[it.zone][1]++; if (it.found) c[it.zone][0]++; }); return c; }
  function plantHtml(it, i, sp, H) {
    if (!it.found) return seedHtml(it, i, sp, H);
    const u = roomUrl(it.id); if (!u) return "";
    const left = sp.cx - sp.w / 2, top = sp.foot - sp.h * sp.ff;
    const chain = sp.kind === "hang" ? `<i class="cv-chain" aria-hidden="true" style="left:${pct(sp.cx - 1.5, W)};top:${pct(sp.beam, H)};height:${pct(sp.top - sp.beam + 1, H)}"></i>` : "";
    // the tap target: the plant's middle, from near its top down to its foot (not the empty corners of its picture)
    const hb = Math.max(0, 100 - sp.ff * 100 - 1).toFixed(1);
    return chain + `<button type="button" class="cv-p cv-${sp.kind}" data-i="${i}" aria-label="${esc(it.name)}" style="left:${pct(left, W)};top:${pct(top, H)};width:${pct(sp.w, W)}">
      <span class="mv"><img src="${u}" alt="" loading="lazy" decoding="async"></span><span class="hit" style="bottom:${hb}%"></span></button>`;
  }
  function seedHtml(it, i, sp, H) {
    const kind = sp.kind === "hang" ? "hang" : sp.kind === "pond" ? "pond" : "bed", w = kind === "pond" ? 40 : 36, ar = kind === "pond" ? 30 / 44 : 40 / 44;
    const ground = sp.kind === "perch" || sp.kind === "trunk" ? "moss" : GROUND[sp.zone] || "loam";
    const top = kind === "hang" ? sp.top : sp.foot - w * ar + (kind === "pond" ? 6 : 3), cx = sp.kind === "trunk" ? sp.cx - (boxOf(it.id)[0] / 2 - 70) * K + 10 : sp.cx;
    const chain = kind === "hang" ? `<i class="cv-chain" aria-hidden="true" style="left:${pct(cx - 1.5, W)};top:${pct(sp.beam, H)};height:${pct(sp.top - sp.beam + 1, H)}"></i>` : "";
    return chain + `<button type="button" class="cv-p cv-seed locked" data-i="${i}" aria-label="Not grown yet" style="left:${pct(cx - w / 2, W)};top:${pct(top, H)};width:${pct(w, W)}"><span class="mv">${seedArt(kind, ground)}</span><span class="hit"></span></button>`;
  }
  // the playthings: the watering can by the pond (it tips and sprinkles), the pond (ripples), the sun (it beams)
  const CAN = `<svg viewBox="-34 -30 64 40"><g class="cv-can-b"><path d="M-14,-2 L-30,-20" stroke="${INK}" stroke-width="5.4" stroke-linecap="round"/><path d="M-14,-2 L-30,-20" stroke="#7fa3a0" stroke-width="3" stroke-linecap="round"/><ellipse cx="-31" cy="-21" rx="3.4" ry="5" transform="rotate(-40 -31 -21)" fill="#94b6b2" ${S(1.6)}/>
    <path d="M-16,8 V-14 Q0,-20 16,-14 V8 Z" fill="#7fa3a0" ${S(2.2)}/><path d="M-16,-6 Q0,-11 16,-6" fill="none" stroke="#6a8e8b" stroke-width="1.6"/><path d="M-8,-17 Q2,-30 12,-16" fill="none" ${S(3.4)}/><path d="M-8,-17 Q2,-30 12,-16" fill="none" stroke="#94b6b2" stroke-width="1.6"/><rect x="-16" y="6" width="32" height="4" rx="1.5" fill="#6a8e8b" ${S(1.6)}/></g></svg>`;
  function toys(M) {
    const x = 352, y = M.pondTop + M.pondH - 2;
    return `<button type="button" class="cv-toy cv-can" data-cv="can" aria-label="The watering can" style="left:${pct(x - 26, W)};top:${pct(y - 30, M.H)};width:${pct(52, W)}">${CAN}</button>`;
  }

  function draw(sc, o) {
    stop();
    const list = o.list || [], api = o.api, M = measure(list), coll = !!o.collection;
    room = { sc, list, api, M, t: [] };
    const c = counts(list);
    let html = scene(M, { counts: c, collection: coll });
    // back to front: higher feet are further back; hanging baskets in front of the leaves round them
    const key = (sp) => sp.foot + (sp.kind === "hang" ? 400 : sp.kind === "perch" || sp.kind === "trunk" ? 60 : 0);
    html += list.map((it, i) => [it, i]).filter(([it]) => M.spots[it.id]).sort((a, b) => key(M.spots[a[0].id]) - key(M.spots[b[0].id])).map(([it, i]) => plantHtml(it, i, M.spots[it.id], M.H)).join("");
    html += front(M, { counts: c, collection: coll }) + toys(M);
    if (!list.length) html += `<p class="mu-welcome cv-welcome" style="left:${pct(45, W)};top:${pct(M.H - 420, M.H)};width:${pct(300, W)}"><b>The plants are on their way</b><span>Just a moment.</span></p>`;
    sc.style.removeProperty("--ar");
    sc.style.setProperty("--cvh", M.H / W);
    sc.innerHTML = html;
    sc.setAttribute("aria-label", `The Conservatory: a glasshouse garden from the water garden up to the glass dome. ${list.length} plants ${coll ? "on show" : `, ${list.filter((it) => it.found).length} grown`}.`);
    $("mu-hint").innerHTML = `Tap a plant for its plaque.<span class="bt-links"><span class="cv-try">Try the fountain, the pond, the watering can and the sun too.</span><a class="mu-dig" href="#conservatory/all">The plant book${api.ICON.next}</a></span>`;
    $("mu-chips").innerHTML = ZONES.map((z, i) => `<button type="button" class="mu-chip${i ? "" : " on"}" data-sec="${i}">${esc(z.name)}</button>`).join("");
    $("mu-chips").setAttribute("aria-label", "The Conservatory's levels, from the pond up");
    const more = $("mu-more"); more.innerHTML = `<i aria-hidden="true"></i>Scroll up for more<i aria-hidden="true"></i>`; more.classList.add("bt-up");
    more.hidden = api.isTried("conservatory", "climb");
    room.onScroll = () => onScroll();
    addEventListener("scroll", room.onScroll, { passive: true }); addEventListener("resize", room.onScroll);
    api.tried("conservatory", "visit");
  }
  function home() { if (!room) return; window.scrollTo(0, document.documentElement.scrollHeight); onScroll(); }
  function stop() {
    if (!room) return;
    room.t.forEach(clearTimeout);
    removeEventListener("scroll", room.onScroll); removeEventListener("resize", room.onScroll);
    room = null;
    const m = $("mu-more"); if (m) { m.innerHTML = MORE0; m.classList.remove("bt-up"); m.hidden = true; }
    const ch = $("mu-chips"); if (ch) ch.setAttribute("aria-label", "The Dinosaur Hall's sections");
  }
  const scale = () => { const b = room.sc.getBoundingClientRect(); return [b, b.width / W]; };
  function onScroll() {
    if (!room) return;
    const chips = $("mu-chips"), top = document.querySelector(".mu-top"); chips.style.top = (top ? top.offsetHeight : 64) + "px";
    const de = document.documentElement, atBottom = innerHeight + scrollY >= de.scrollHeight - 8;
    if (!atBottom && room.opened && !room.api.isTried("conservatory", "climb")) { room.api.tried("conservatory", "climb"); $("mu-more").hidden = true; }
    if (atBottom) room.opened = true;
    if (scrollY < 60) $("mu-more").hidden = true;
    const [b, k] = scale(), bar = chips.getBoundingClientRect().bottom, mid = (bar + innerHeight) / 2, sy = (mid - b.top) / k;
    let on = 0; room.M.zones.forEach((z, i) => { if (sy >= z.y0 && sy < z.y1) on = i; });
    if (sy < room.M.zones[ZONES.length - 1].y0) on = ZONES.length - 1;   // the dome: the top level's chip
    if (sy >= room.M.zones[0].y1) on = 0;
    chips.querySelectorAll(".mu-chip").forEach((el, i) => { el.classList.toggle("on", i === on); if (i === on) el.setAttribute("aria-current", "true"); else el.removeAttribute("aria-current"); });
  }
  // a level lands with its floor at the bottom of the screen (the pond: the very bottom; the canopy: the very top)
  function jump(i) {
    const z = room && room.M.zones[i]; if (!z) return;
    const [b, k] = scale(), de = document.documentElement;
    const y = i === 0 ? de.scrollHeight : i === ZONES.length - 1 ? 0 : b.top + scrollY + z.y1 * k - innerHeight + 20;
    window.scrollTo({ top: Math.max(0, y), behavior: calm() ? "auto" : "smooth" });
  }
  // something small laid over the scene for a moment
  function bit(cls, x, y, w, html, ms, style) {
    const r = room; if (!r) return null; const el = document.createElement("i"); el.className = cls; el.setAttribute("aria-hidden", "true");
    el.style.left = pct(x, W); el.style.top = pct(y, r.M.H); if (w) el.style.width = pct(w, W); if (style) el.setAttribute("style", el.getAttribute("style") + ";" + style);
    el.innerHTML = html || ""; r.sc.appendChild(el); later(ms, () => el.remove()); return el;
  }
  const rest = {}, ready = (k, ms) => { const t = Date.now(); if ((rest[k] || 0) > t) return false; rest[k] = t + ms; return true; };
  const RING = `<svg viewBox="-20 -7 40 14"><ellipse rx="18" ry="5" fill="none" stroke="#f4f0e2" stroke-width="2.2"/></svg>`;
  const DROP = `<svg viewBox="-4 -6 8 11"><path d="M0,-5 C2.6,-1 3,1 3,2 A3,3 0 0 1 -3,2 C-3,1 -2.6,-1 0,-5Z" fill="#a9d6e0" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/></svg>`;
  const SPARK = `<svg viewBox="-6 -6 12 12"><path d="M0,-5.5 Q1.3,-1.3 5.5,0 Q1.3,1.3 0,5.5 Q-1.3,1.3 -5.5,0 Q-1.3,-1.3 0,-5.5Z" fill="#fff6c8" stroke="${INK}" stroke-width=".9" stroke-linejoin="round"/></svg>`;
  function flash(el, c, ms) { el.classList.remove(c); void el.getBoundingClientRect(); el.classList.add(c); later(ms, () => el.classList.remove(c)); }
  function play(what, x, y) {
    const r = room, still = calm();
    if (what === "pond") { if (!ready("pond", 350)) return; r.api.tried("conservatory", "t-pond"); snd("plip"); [0, 1, 2].forEach((j) => { if (!still || !j) bit("bt-ring", x, y, 40, RING, 1800, `animation-delay:${j * .28}s`); }); }
    else if (what === "can") { if (!ready("can", 1600)) return; r.api.tried("conservatory", "t-can"); snd("shloop"); const el = r.sc.querySelector(".cv-can"); if (el) flash(el, "go", 1500);
      if (!still) for (let j = 0; j < 5; j++) bit("cv-drop", x - 40 - j * 5, y - 6, 7, DROP, 1700, `animation-delay:${(.35 + j * .1).toFixed(2)}s;--dx:${-4 - j * 2}px`); }
    else if (what === "fountain") { if (!ready("fountain", 1400)) return; r.api.tried("conservatory", "t-fountain"); snd("plip"); const y0 = r.M.pondTop + FOUNT.d;
      if (!still) for (let j = 0; j < 7; j++) bit("cv-jet", FOUNT.x + (j - 3) * 5, y0 - 100, 7, DROP, 1500, `animation-delay:${(j * .07).toFixed(2)}s;--dx:${(j - 3) * 9}px`);
      [0, 1].forEach((j) => { if (!still || !j) bit("bt-ring", FOUNT.x + (j ? 30 : -30), y0 + 4, 40, RING, 1800, `animation-delay:${.5 + j * .2}s`); }); }
    else if (what === "sun") { if (!ready("sun", 1500)) return; r.api.tried("conservatory", "t-sun"); snd("twinkle"); const el = r.sc.querySelector("svg.cv-bg .cv-sun"); if (el) flash(el, "go", 1300);
      if (!still) for (let j = 0; j < 6; j++) bit("cv-spark", 338 + Math.cos(j) * 46, 58 + Math.sin(j) * 40 + 10, 14, SPARK, 1500, `animation-delay:${(j * .12).toFixed(2)}s`); }
  }
  function region(x, y) {
    const M = room.M;
    if (Math.hypot(x - 338, y - 58) < 40) return "sun";
    if (Math.abs(x - FOUNT.x) < 44 && y > M.pondTop + FOUNT.d - 104 && y < M.pondTop + FOUNT.d + 8) return "fountain";
    if (y > M.pondTop + 22 && y < M.pondTop + M.pondH - 6 && x > 20 && x < W - 20) return "pond";
    return null;
  }
  function click(e, el) {
    if (!room) return false;
    if (el.closest("#mu-all") || el.closest("#mu-mark") || el.closest("#mu-snd")) return false;
    const sec = el.closest("[data-sec]"); if (sec) { snd("tap"); jump(+sec.dataset.sec); return true; }
    if (el.closest("#mu-more")) { snd("tap"); jump(1); room.api.tried("conservatory", "climb"); $("mu-more").hidden = true; return true; }
    if (el.closest(".bt-links a")) return false;
    const sc = el.closest("#mu-scene"); if (!sc) return false;
    if (el.closest(".mu-welcome")) return false;
    const [b, k] = scale(), x = (e.clientX - b.left) / k, y = (e.clientY - b.top) / k;
    const toy = el.closest("[data-cv]"); if (toy) { play(toy.dataset.cv, x, y); return true; }
    let p = el.closest(".cv-p");
    if (!p && e.detail) {   // a near miss still finds its plant: the nearest tap target within 20px
      let bd = 20; sc.querySelectorAll(".cv-p .hit").forEach((q) => { const r = q.getBoundingClientRect(), d = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)); if (d < bd) { bd = d; p = q.parentNode; } });
    }
    if (!p) { const what = e.detail ? region(x, y) : null; if (what) { play(what, x, y); return true; } }
    if (p) { snd("tap"); room.api.openCard(+p.dataset.i); return true; }
    return true;
  }

  // the hall card's picture (a monstera), and the plaque/book art
  function thumb() { return art("monstera", true); }
  window.MUSEUM_CONS = { draw, home, stop, click, art, thumb, ZONES, ORDER, measure, get on() { return !!room; } };
})();
