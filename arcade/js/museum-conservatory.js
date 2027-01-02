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
  // bottom up, two or three to a terrace (the order also mixes sizes, colours and shapes along the climb; each zone's top
  // terraces are low plants, so the baskets hanging from the great tree's limbs above them have room)
  const ORDER = {
    floor: ["bostonfern", "flytrap", "pitcher", "moss", "maidenhair", "caladium", "rafflesia", "sundew", "peacelily", "butterwort",
      "cobralily", "oxalis", "rajah", "ladyslipper", "mimosa", "corpseflower", "africanviolet", "batflower", "pineapple", "zzplant", "sagopalm", "bonsai"],
    under: ["alocasia", "calathea", "monstera", "anthurium", "strelitzia", "philodendron", "treefern", "heliconia", "banana", "gardenia",
      "torchginger", "camellia", "passionflower", "hibiscus", "cacao", "bleedingheart", "lemon", "coffee", "papaya", "plumeria", "mango",
      "vanilla", "rubbertree", "jasmine", "fiddleleaf", "norfolkpine", "kapok", "cinnamon", "moneytree", "darwinorchid", "dancinglady",
      "begonia", "birdsnestfern", "christmascactus"],
    dry: ["goldenbarrel", "echeveria", "agave", "lithops", "saguaro", "haworthia", "bunnyear", "pricklypear", "mooncactus", "aloevera",
      "welwitschia", "resurrection", "stapelia", "kalanchoe", "snakeplant", "jadeplant", "desertrose", "dragonfruit", "ponytailpalm", "baobab", "dragontree", "olive"],
    canopy: ["bamboo", "travellerspalm", "ginkgo", "fanpalm", "stranglerfig", "wollemi", "coconut"],
  };
  // the pond's planting (x of the plant's middle, its foot's depth below the water line)
  const POND = { papyrus: [66, 70], lotus: [300, 84], bluelily: [100, 146], waterlily: [294, 150] };
  // the games that grow plants for the glasshouse (the welcome card names them all, and its button takes you to one of
  // them: a different one each day)
  const GAMES = [["Hanagrams", "hanagrams"], ["Vine Weaver", "vine-weaver"], ["Garden Strands", "garden-strands"], ["Hedge Slide", "sliding-vines"], ["Word Square Garden", "word-square"]];
  // THE GREAT TREE (the room's spine, as the Bug Zoo's tree is): its limbs carry the epiphytes and the hanging plants.
  // where: "up" (the canopy's upper limbs), "low" (the canopy's lower limbs), "under" (the limbs over the understory),
  // "trunk" (on the trunk itself); side -1 left, 1 right; x of the plant's middle (or its hook); chain length
  // (the long low left limb and the short high right one carry the canopy's epiphytes, spread over both levels so no two
  // pictures sit on each other; the jade vine drapes over the lower right limb, its flowers hanging down)
  const TREE = { pothos: ["up", -1, 62, 2], orchid: ["up", -1, 108, 0], pearls: ["up", -1, 146, 2], tillandsia: ["up", 1, 326, 6],
    bromeliad: ["low", -1, 104, 0], spanishmoss: ["low", 1, 240, 0], jadevine: ["low", 1, 332, 0],
    staghorn: ["trunk", 0, 0, 0], ghostorchid: ["trunk", 0, 0, 0],
    hoya: ["under", -1, 62, 6], stringofhearts: ["under", 1, 318, 6], dancinglady: ["mid", 1, 268, 0], pitcher: ["floor", 1, 282, 0] };
  const BIG = { rafflesia: 1.22 };   // drawn bigger in the room than its picture's own size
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
  // the trunk runs up the middle; the terraces stand either side of it, left and right in turn
  const DOME = 300, BASE = 64, TX = 195, LANE = [[8, 166], [224, 382]], STEP0 = 38, PK = 1.3, CROWN = 336;
  // the trunk's middle: a slow S (leaning left through the understory, right through the floor) with a little wobble
  const tcx = (y) => TX - 34 * Math.sin((y - 1250) * Math.PI / 1250) * Math.min(1, Math.max(0, (y - 380) / 700)) + 4 * Math.sin(y / 97);
  const FORK = DOME + 112;   // where the trunk forks into its three leaders, up into the dome
  function measure(list) {
    const have = new Set(list.map((it) => it.id)), zoneOf = {}; list.forEach((it) => { zoneOf[it.id] = it.zone; });
    const spots = {}, ledges = [], onTree = [];
    const seq = {}; ["floor", "under", "dry", "canopy"].forEach((z) => {
      const o = (ORDER[z] || []).filter((id) => have.has(id) && zoneOf[id] === z && !TREE[id]);
      list.forEach((it) => { if (it.zone === z && !o.includes(it.id) && !TREE[it.id]) o.push(it.id); });
      seq[z] = o; });
    list.forEach((it) => { if (TREE[it.id]) onTree.push(it.id); });
    const vis = (id) => footOf(id) * K;   // how tall a plant stands above its foot
    // ---- the terraces, bottom up (y grows downwards; the first terrace sits on the pond's back edge at y = 0)
    let lane = 0; const R = rnd(1234);
    ["floor", "under", "dry", "canopy"].forEach((z) => {
      const ids = seq[z].slice(); let first = true;
      while (ids.length) {
        const v = R(), [a, b] = lane ? [LANE[1][0] + Math.round(v * 10), LANE[1][1]] : [LANE[0][0], LANE[0][1] - Math.round(v * 10)];
        const stream = z === "floor" && lane === 1 && ledges.filter((l) => l.zone === "floor").length < 7;
        const x0 = a, x1 = stream ? 318 : b, wide = x1 - x0, take = [];
        let sum = 0; while (ids.length && take.length < 4) { const w = boxOf(ids[0])[0] * K * .6; if (take.length && sum + w > wide * 1.16) break; take.push(ids.shift()); sum += w; }
        const Hv = Math.max(...take.map(vis)), inner = Math.min(...take.map(vis));
        // how high: clear the terrace in front in this lane (two down), and the one just below
        const p1 = ledges[ledges.length - 1], p2 = ledges[ledges.length - 2];
        let ly = p1 ? Math.min(p1.y - Math.max(STEP0, p1.inner * .42), p2 ? p2.y - p2.Hv * 1.1 : Infinity) : 0;
        if (first && p1) ly -= 34;   // room for the zone's sign, and a softer change of ground between zones
        if (ledges.length === 1) ly = Math.min(ly, p1.y - 44);
        const L = { zone: z, lane, x0, x1, y: ly, Hv, inner, ids: take, seed: R() * 1000, tilt: 12 + R() * 22, hump: 6 + R() * 12, soil: 5 + R() * 8, first };
        // place: the tallest at the wall end, the shortest by the trunk
        const sorted = take.slice().sort((p, q) => vis(q) - vis(p)), ws = sorted.map((id) => boxOf(id)[0] * K * .6), tot = ws.reduce((s, v) => s + v, 0);
        const free = Math.max(0, wide - tot), gap = free / (sorted.length + 1);
        let x = lane ? x1 - gap * (.5 + R() * .5) : x0 + gap * (.5 + R() * .5);
        sorted.forEach((id, i) => { const wv = ws[i], cx = lane ? x - wv / 2 : x + wv / 2; x += (lane ? -1 : 1) * (wv + gap * (.8 + R() * .4));
          const [bw, bh] = boxOf(id), g = BIG[id] || 1; spots[id] = { cx, foot: 0, w: bw * K * g, h: bh * K * g, ff: footOf(id) / bh, kind: "bed", zone: z, ledge: ledges.length }; });
        // nothing past the glass: a picture at the wall end comes in until its leaves clear the iron columns
        take.forEach((id) => { const sp = spots[id], m = sp.w * .44; sp.cx = Math.max(14 + m, Math.min((stream ? x1 + 6 : W - 14) - m, sp.cx)); });
        ledges.push(L); lane = 1 - lane; first = false;
      } });
    // the ground line of a terrace at x: a mound (higher in its middle), a gentle slope down to the trunk, a soft wave
    const groundY = (L, x) => { const t = Math.max(0, Math.min(1, L.lane ? (L.x1 - x) / (L.x1 - L.x0) : (x - L.x0) / (L.x1 - L.x0)));
      return L.y + L.tilt * t - L.hump * Math.sin(Math.PI * Math.min(1, t * 1.15)) + 2.4 * Math.sin(x / 27 + L.seed); };
    // shift everything so the garden's top sits under the great tree's crown, and the crown under the dome
    const topPlant = Math.min(...ledges.map((L) => L.y - L.Hv)), dy = DOME + CROWN - topPlant;
    ledges.forEach((L) => { L.y += dy; });
    Object.keys(spots).forEach((id) => { const sp = spots[id], L = ledges[sp.ledge]; sp.foot = groundY(L, sp.cx) + 1.5; });
    const zl = (z) => ledges.filter((L) => L.zone === z);
    const pondTop = dy + 40, pondH = 260, herbTop = pondTop + pondH + BASE, H = herbTop + HERB;
    const zones = []; let below = pondTop;
    zones.push({ id: "pond", y0: pondTop - 8, y1: pondTop + pondH });
    ["floor", "under", "dry", "canopy"].forEach((z) => { const ls = zl(z); const top = ls.length ? Math.min(...ls.map((L) => L.y)) - 28 : below - 60;
      zones.push({ id: z, y0: z === "canopy" ? DOME - 20 : top, y1: below }); below = top; });
    zones.forEach((z) => { const d = ZONES.find((q) => q.id === z.id); z.name = d.name; z.sign = d.sign; });
    // ---- the great tree: the trunk from the pond's back edge to the crown; limbs out to both sides
    const zU = zones.find((z) => z.id === "under"), zD = zones.find((z) => z.id === "dry");
    const zF = zones.find((z) => z.id === "floor");
    const yUnder = zU.y0 + 30;
    // uneven limbs: a long low one to the left, a short high one to the right, a lower pair under them; the two over the
    // understory are the old tree's thickest
    const limbs = [
      { key: "up", side: -1, y: DOME + 176, len: 200, rise: 26 }, { key: "up", side: 1, y: DOME + 128, len: 140, rise: 50 },
      { key: "low", side: -1, y: DOME + 346, len: 124, rise: 34 }, { key: "low", side: 1, y: DOME + 216, len: 168, rise: 14 },
      { key: "under", side: -1, y: yUnder + 10, len: 156, rise: 40, thick: 1 }, { key: "under", side: 1, y: yUnder - 12, len: 150, rise: 34, thick: 1 },
      { key: "dry", side: 1, y: Math.round(zD.y0 * .45 + zD.y1 * .55), len: 76, rise: 34, stub: 1 },
      { key: "mid", side: 1, y: Math.round(zU.y0 * .7 + zU.y1 * .3), len: 110, rise: 38 },
      { key: "mid2", side: -1, y: Math.round(zU.y0 * .3 + zU.y1 * .7), len: 70, rise: 30, stub: 1 },
      { key: "floor", side: 1, y: Math.round(zF.y0 * .55 + zF.y1 * .45), len: 130, rise: 36 },
    ];
    // a limb's top (or underside) at x
    const limbY = (lb, x) => { const t = Math.max(0, Math.min(1, Math.abs(x - tcx(lb.y)) / lb.len)); return lb.y - lb.rise * Math.pow(t, 1.8); };
    const limbW = (lb, x) => { const t = Math.max(0, Math.min(1, Math.abs(x - tcx(lb.y)) / lb.len)); return (lb.stub ? 14 : lb.thick ? 34 : 24) * (1 - t * (lb.thick ? .66 : .72)); };
    onTree.forEach((id) => {
      const [where, side, x, ch] = TREE[id], [bw, bh] = boxOf(id), lb = limbs.find((q) => q.key === where && q.side === side);
      if (where === "trunk") {   // the ghost orchid's roots (box 70,105) cling to the trunk; the staghorn hangs on a nail in it
        if (id === "ghostorchid") { const y = DOME + 430; spots[id] = { cx: tcx(y) + (bw / 2 - 70) * K, foot: y + (bh - 105) * K, w: bw * K, h: bh * K, ff: 1, kind: "trunk", zone: zoneOf[id] }; }
        else { const y = DOME + 318, g = (PL(id).grow || 0) * K; spots[id] = { cx: tcx(y), foot: y + bh * K - g, top: y, beam: y, nail: 1, w: bw * K, h: bh * K, ff: 1, kind: "hang", zone: zoneOf[id] }; }
        return; }
      if (!lb) return;
      if (id === "jadevine") {   // draped over the limb: its woody vine lies along the top, the flowers hang below
        const top = limbY(lb, x) - limbW(lb, x) / 2 - 12 * K; spots[id] = { cx: x, foot: top + bh * K, w: bw * K, h: bh * K, ff: 1, kind: "drape", zone: zoneOf[id], limbTop: limbY(lb, x) - limbW(lb, x) / 2 + 3 }; return; }
      if (PL(id).hang) { const beam = limbY(lb, x) + limbW(lb, x) / 2, g = (PL(id).grow || 0) * K;
        spots[id] = { cx: x, foot: beam + ch + bh * K - g, top: beam + ch, beam, w: bw * K, h: bh * K, ff: 1, kind: "hang", zone: zoneOf[id] }; }
      else { const ff = footOf(id) / bh; spots[id] = { cx: x, foot: limbY(lb, x) - limbW(lb, x) / 2 + 3, w: bw * K, h: bh * K, ff, kind: "perch", zone: zoneOf[id] }; }
    });
    // the pond's plants
    list.forEach((it) => { if (it.zone !== "pond") return; const [bw, bh] = boxOf(it.id), [x, d] = POND[it.id] || [60 + 60 * (Object.keys(spots).length % 5), 120];
      spots[it.id] = { cx: x, foot: pondTop + d, w: bw * K * PK, h: bh * K * PK, ff: footOf(it.id) / bh, kind: "pond", zone: "pond" }; });
    return { H, zones, ledges, spots, limbs, limbY, limbW, pondTop, pondH, herbTop, groundY };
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
  const SKY = { canopy: "#e2ebc6", dry: "#f3e1bd", under: "#dde8c6", floor: "#c0d8c4", pond: "#a9cbbf" };
  const MIST = { canopy: ["#d3e2b9", "#c3d7a6"], dry: ["#e7cf9f", "#dcbf8a"], under: ["#c6d8b0", "#b6cc9e"], floor: ["#a6c6ae", "#98bca2"], pond: ["#8fbcaa", "#82b19f"] };

  function scene(M, o) {
    const H = M.H, R = rnd(4242); let s = "";
    s += `<rect width="${W}" height="${H}" fill="#cfe5ec"/>`;
    // the glass walls' light by zone, with wavy boundaries (no bands)
    M.zones.slice().reverse().forEach((z) => { const y0 = z.id === "canopy" ? DOME - 10 : z.y0;
      let d = `M0,${n1(y0)}`; for (let x = 0; x <= W; x += 39) d += ` L${x},${n1(y0 + 14 * Math.sin(x / 50 + z.y0))}`; d += ` V${H} H0Z`;
      s += `<path d="${d}" fill="${SKY[z.id]}"/>`; });
    s += glass(M) + mist(M, R);
    // the light pouring down from the dome (flat pale shafts)
    s += `<path d="M118,150 L196,150 L360,${DOME + 1500} L196,${DOME + 1500} Z M232,160 L262,160 L390,${DOME + 800} L346,${DOME + 900} Z M58,190 L92,182 L130,${DOME + 900} L40,${DOME + 860} Z" fill="#fbe9b8" opacity=".3"/>`;
    s += dome("back") + crown(M, rnd(808), true) + dome("front");
    // the terraces, back (top) to front (bottom)
    const L = M.ledges;
    // THE UNDERSTORY'S BANKS: its terraces pair up (per side), so each side reads as four or five big banks, not eight
    // bands: the upper terrace of a pair is the bank (its face runs down past the lower one), the lower one only a mossy
    // step on that face. Every other bank runs on behind the trunk; one bank half way up has a big mossy outcrop at the
    // wall (it was a pale gap of open mist: Jaime 12-30 read it as a colouring accident)
    { const k = [0, 0]; let majors = 0; L.forEach((l) => { l.minor = false; l.major = false; });
      L.forEach((l, i) => { if (l.zone !== "under") return; const n = k[l.lane]++; if (n % 2 === 0 && L[i + 2] && L[i + 2].zone === "under") l.minor = true; else { l.major = true; l.cross = majors % 2 === 1; majors++; } });
      const mj = L.filter((l) => l.major); const mid = mj[Math.floor(mj.length / 2)]; if (mid) mid.mist = true; }
    for (let i = L.length - 1; i >= 0; i--) { s += bank(L[i], M, i); if (L[i].zone === "dry" && (!L[i - 1] || L[i - 1].zone !== "dry")) s += parapet(M); }
    // the great tree up the middle, its limbs, and the leaves at their tips
    s += tree(M) + crown(M, rnd(909), false) + ladder(M);
    s += waterfall(M) + pond(M) + pondRoots(M) + fountain(M) + herbarium(M);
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
  function dome(part) {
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
      <path d="${rings}" fill="none" stroke="${INK}" stroke-width="6.4"/><path d="${rings}" fill="none" stroke="${IRON}" stroke-width="3.8"/></g>`;
    // the sun, peeping in at the top right (a plaything: tap it)
    s += `<g class="cv-sun"><circle cx="338" cy="58" r="20" fill="#ffd97a" ${S(2.2)}/>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = Math.PI * i / 4; return `<path d="M${n1(338 + Math.cos(a) * 27)},${n1(58 + Math.sin(a) * 27)} L${n1(338 + Math.cos(a) * 34)},${n1(58 + Math.sin(a) * 34)}" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`; }).join("")}</g>`;
    if (part === "back") return s;
    // the front: the dome's arch, the lantern on top, the ring beam (over the crown's leaves)
    s = `<path d="${D}" fill="none" stroke="${INK}" stroke-width="9"/><path d="${D}" fill="none" stroke="${IRON}" stroke-width="5.6"/>`;
    const ly = cy - r * RY;
    s += `<path d="M${cx - 22},${ly + 8} V${ly - 14} Q${cx},${ly - 34} ${cx + 22},${ly - 14} V${ly + 8} Z" fill="#e4f1ee" ${S(2.4)}/>
      <path d="M${cx - 8},${ly + 6} V${ly - 14} M${cx + 8},${ly + 6} V${ly - 14} M${cx - 22},${ly - 6} H${cx + 22}" stroke="${IRON2}" stroke-width="2"/>
      <path d="M${cx - 26},${ly - 12} Q${cx},${ly - 40} ${cx + 26},${ly - 12}" fill="none" ${S(3)}/><path d="M${cx},${ly - 30} V${ly - 46}" ${S(3)}/><circle cx="${cx}" cy="${ly - 49}" r="4.2" fill="${BRASS}" ${S(1.8)}/>
      <path d="M${cx - 26},${ly + 8} H${cx + 26}" ${S(3)}/>`;
    // the dome's foot: the ring beam the glasshouse hangs from, with brass bolts
    s += `<rect x="0" y="${cy - 2}" width="${W}" height="12" fill="${IRON}" ${S(2.4)}/>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<circle cx="${30 + i * 55}" cy="${cy + 4}" r="2" fill="${BRASS}"/>`).join("")}`;
    // a scroll of ironwork under the beam (lace)
    let lace = ""; for (let x = 10; x < W; x += 30) lace += `M${x},${cy + 10} q7,12 15,0 q8,12 15,0 `;
    s += `<path d="${lace}" fill="none" stroke="${INK}" stroke-width="3.2"/><path d="${lace}" fill="none" stroke="${IRON}" stroke-width="1.5"/>`;
    return s;
  }
  // a terrace: its top (moss, loam or sand), its face (earth, a dry-stone wall, sandstone) running down out of sight
  const GCOL = {
    floor: { top: "#86ac5c", top2: "#9cbf6c", face: "#6f9a7e", leaf: ["#628c72", "#7fa78b"], rock: "#a89f90", rock2: "#c2baa9" },
    under: { top: "#8db463", top2: "#a3c574", face: "#8fae7c", leaf: ["#7e9c6a", "#a0bb88"], rock: "#b5a58c", rock2: "#cdbfa5" },
    dry: { top: "#e8cb92", top2: "#f1dbad", face: "#d6aa72", face2: "#c39461", rock: "#d4a06a", rock2: "#e6bc86" },
    canopy: { top: "#8fb565", top2: "#a6c87a", face: "#b4c09b", face2: "#a3b08a", leaf: ["#a2b98a", "#c0d0a6"], rock: "#c9b48c", rock2: "#ddcaa4" },
  };
  function bank(L, M, i) {
    const C = GCOL[L.zone], R = rnd(Math.round(L.seed * 97) + 11), g = (x) => M.groundY(L, x), L2 = M.ledges[L.major && M.ledges[i - 2] && M.ledges[i - 2].minor ? i - 4 : i - 2];
    const depth = L2 ? Math.max(46, L2.y - L.y + 30) : 170;   // down to just behind the terrace in front of it in this lane
    const wallEnd = L.lane ? W + 6 : -6, innerX = tcx(L.y) + (L.lane ? -8 : 8) + (L.cross ? (L.lane ? -120 : 120) : 0), dir = L.lane ? -1 : 1;
    if (L.minor) return step(L, M, C, R, i);
    const bed = L.zone === "canopy" && L.ids.includes("coconut");   // the canopy's one raised palm bed, against the glass
    // the lip from the wall to the inner end, then a rounded end going down, then back along the bottom
    const top = []; for (let k = 0; k <= 12; k++) { const x = wallEnd + (innerX - wallEnd) * k / 12; top.push([x, g(Math.max(L.x0, Math.min(L.x1, x)))]); }
    const e = top[top.length - 1], body = top.concat([[e[0] + dir * 12, e[1] + 14], [e[0] + dir * 8, e[1] + depth * .6], [e[0] - dir * 6, e[1] + depth], [wallEnd, e[1] + depth]]);
    let s = `<path d="${smooth(body, true)}" fill="${bed ? "#d3c19c" : C.face}" ${S(2.2)}/>`;
    // the face's texture: a dry-stone wall (understory), sandstone strata (dry), roots and pebbles (floor, canopy)
    const clipId = `cvB${i}`; let tex = "";
    if (bed) {   // dressed stone blocks in courses, the joints staggered
      for (let r = 0; r < 6; r++) { const yy = e[1] + 12 + r * 18; tex += `<path d="M-6,${n1(yy)} H${W + 6}" stroke="${INK}" stroke-width="1.4" opacity=".55"/>`;
        for (let x = (r % 2) * 22 + 8; x < W; x += 44) tex += `<path d="M${n1(x)},${n1(yy)} v18" stroke="${INK}" stroke-width="1.4" opacity=".55"/>`; }
      tex += `<path d="M-6,${n1(e[1] + 30)} H${W + 6}" stroke="#e6d7b6" stroke-width="3" opacity=".7"/>`; }
    else if (L.zone === "dry") {   // warm sandstone: a few darker patches and pebbles (no lines)
      for (let k = 0; k < 4; k++) { const x = R() * W, yy = e[1] + 22 + R() * depth * .7; tex += `<path d="M${n1(x - 18)},${n1(yy)} q18,-8 36,0 q-18,6 -36,0Z" fill="${C.face2}" opacity=".6"/>`; }
      for (let k = 0; k < 2; k++) { const x = R() * W, yy = e[1] + 16 + R() * depth * .8; tex += `<ellipse cx="${n1(x)}" cy="${n1(yy)}" rx="${n1(3 + R() * 4)}" ry="2.2" fill="${C.rock2}"/>`; } }
    else {
      // undergrowth: soft leaves (no outline) filling the bank, darker than the specimens so they stand out
      for (let k = 0; k < 14; k++) { const x = Math.min(wallEnd, innerX) + R() * Math.abs(innerX - wallEnd), yy = e[1] + 24 + R() * (depth - 20);
        tex += backLeaf(x, yy, -90 + (R() - .5) * 150, 20 + R() * 26, 6 + R() * 5, C.leaf[k % 2]); }
      // the soil under the lip (its depth varies terrace to terrace), roots poking out of it
      const soil = top.map((p) => [p[0], p[1] + 2]).concat(top.slice().reverse().map((p, k) => [p[0], p[1] + L.soil + 3 * Math.sin(k * 1.7 + L.seed)]));
      tex += `<path d="${smooth(soil, true)}" fill="#6b4a34"/>`;
      for (let k = 0; k < 3; k++) { const x = L.x0 + R() * (L.x1 - L.x0), yy = M.groundY(L, x) + L.soil - 2; tex += `<path d="M${n1(x)},${n1(yy)} q${n1(4 + R() * 6)},${n1(8 + R() * 6)} ${n1(2 + R() * 10)},${n1(18 + R() * 10)}" fill="none" stroke="#8a6448" stroke-width="2.4" stroke-linecap="round"/>`; } }
    s += `<clipPath id="${clipId}"><path d="${smooth(body, true)}"/></clipPath><g clip-path="url(#${clipId})">${tex}</g><path d="${smooth(body, true)}" fill="none" ${S(2.2)}/>`;
    // the top: a band of moss (or sand) along the lip, then tufts and stones on it
    const band = top.map((p) => [p[0], p[1] - 3]).concat(top.slice().reverse().map((p, k) => [p[0], p[1] + 6 + 2 * Math.sin(k)]));
    s += `<path d="${smooth(band, true)}" fill="${C.top}"/><path d="${smooth(top.map((p) => [p[0], p[1] - 3]), false)}" fill="none" ${S(2)}/>`;
    s += `<path d="${smooth(top.slice(1, -1).map((p, k) => [p[0], p[1] - 1 + (k % 2)]), false)}" fill="none" stroke="${C.top2}" stroke-width="2" stroke-linecap="round"/>`;
    // a rounded end stone where the terrace stops, a few boulders and tufts along the lip
    if (bed) { const kp = top.map((p) => [p[0], p[1] + 5]); s += `<path d="${smooth(kp, false)}" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="${smooth(kp, false)}" fill="none" stroke="#e4d3ae" stroke-width="7.4" stroke-linecap="round"/><path d="${smooth(kp.map((p) => [p[0], p[1] + 2]), false)}" fill="none" stroke="#c9b48c" stroke-width="2"/>`; }
    if (L.mist) {   // the big mossy outcrop at the wall end, breaking the banks' rhythm
      const wx = L.lane ? W - 30 : 30, wy = e[1] + depth * .55, RK = { rock: "#a99f8c", rock2: "#c6bca8" };
      s += boulder(wx + dir * 30, wy + 26, 20, RK, R) + boulder(wx, wy, 34, RK, R) + boulder(wx + dir * 44, wy + 40, 14, RK, R);
      s += `<path d="M${n1(wx - 30)},${n1(wy - 20)} q14,-12 30,-10 q18,-2 30,10 q-30,-6 -60,0Z" fill="${MOSS}" ${S(1.6)}/>`;
      for (let k = 0; k < 4; k++) s += backFrond(wx + dir * 6, wy - 18, (L.lane ? 200 : -20) + (L.lane ? 1 : -1) * k * 22, 34 + k * 4, "#5f8a46", R);
    }
    else if (L.zone !== "dry" && R() < .5) s += boulder(L.lane ? L.x1 - 10 - R() * 40 : L.x0 + 10 + R() * 40, e[1] + 4, 9 + R() * 4, C, R, true);
    if (L.zone === "dry") { const we = L.lane ? W - 10 : 10; s += rock(we, g(L.lane ? L.x1 : L.x0) + 22, 34 + R() * 14, 26 + R() * 10, R);
      if (R() < .6) s += rock(innerX - dir * (26 + R() * 10), e[1] + 20, 26 + R() * 10, 18 + R() * 6, R);
      if (L.first) for (let k = 0; k < 4; k++) { const x = L.x0 + 10 + R() * (L.x1 - L.x0 - 20); s += tuft(x, g(x) + 4, "floor", R); } }
    else for (let k = 0; k < 4; k++) { const x = L.x0 + 10 + R() * (L.x1 - L.x0 - 20); s += tuft(x, g(x) + 4, L.zone, R); }
    return s;
  }
  // the lower terrace of an understory pair: a mossy step on the bank's face (no outline of its own, just the moss tread
  // its plants stand on, a soft shadow under it, and a few tufts)
  function step(L, M, C, R, i) {
    // it runs from the glass only to just past its innermost plant (a ledge on the bank's face, not a shelf to the trunk)
    const mine = Object.values(M.spots).filter((sp) => sp.ledge === i && sp.kind === "bed");
    const reach = mine.length ? (L.lane ? Math.min(...mine.map((sp) => sp.cx - sp.w * .3)) - 18 : Math.max(...mine.map((sp) => sp.cx + sp.w * .3)) + 18) : TX;
    const g = (x) => M.groundY(L, x), wallEnd = L.lane ? W + 6 : -6, innerX = L.lane ? Math.max(TX - 8, reach) : Math.min(TX + 8, reach);
    const top = []; for (let k = 0; k <= 12; k++) { const x = wallEnd + (innerX - wallEnd) * k / 12; top.push([x, g(Math.max(L.x0, Math.min(L.x1, x)))]); }
    const band = top.map((p) => [p[0], p[1] - 3]).concat(top.slice().reverse().map((p, k) => [p[0], p[1] + 7 + 2 * Math.sin(k)]));
    // (Jaime 12-30: its plants looked like they floated) a real tread: a soft shadow on the face under it, a strip of
    // soil under the lip with roots, the moss on top, outlined along its lip and round its inner end
    const e = top[top.length - 1], dir = L.lane ? -1 : 1;
    const sh = top.map((p) => [p[0], p[1] + 4]).concat([[e[0] + dir * 6, e[1] + 14]], top.slice().reverse().map((p, k) => [p[0], p[1] + 20 + 3 * Math.sin(k * 1.3 + L.seed)]));
    let s = `<path d="${smooth(sh, true)}" fill="#7d9c6c" opacity=".7"/>`;
    const body = top.map((p) => [p[0], p[1] - 3]).concat([[e[0] + dir * 7, e[1] + 3]], top.slice().reverse().map((p, k) => [p[0], p[1] + 10 + 2 * Math.sin(k * 1.7 + L.seed)]));
    s += `<path d="${smooth(body, true)}" fill="#6b4a34" ${S(2)}/><path d="${smooth(band, true)}" fill="${C.top}"/><path d="${smooth(top.map((p) => [p[0], p[1] - 3]), false)}" fill="none" ${S(2)}/>`;
    s += `<path d="${smooth(top.slice(1, -1).map((p, k) => [p[0], p[1] - 1 + (k % 2)]), false)}" fill="none" stroke="${C.top2}" stroke-width="2" stroke-linecap="round"/>`;
    for (let k = 0; k < 3; k++) { const x = L.x0 + R() * (L.x1 - L.x0), yy = g(x) + 9; s += `<path d="M${n1(x)},${n1(yy)} q${n1(3 + R() * 5)},${n1(6 + R() * 5)} ${n1(2 + R() * 8)},${n1(12 + R() * 8)}" fill="none" stroke="#8a6448" stroke-width="2.2" stroke-linecap="round"/>`; }
    for (let k = 0; k < 6; k++) { const x = L.x0 + 10 + R() * (L.x1 - L.x0 - 20); s += tuft(x, g(x) + 4, L.zone, R); }
    return s;
  }
  function boulder(x, y, r, C, R, low) {
    if (low) r *= 1.2;
    const P = []; for (let k = 0; k < 9; k++) { const a = Math.PI + Math.PI * k / 8; P.push([x + Math.cos(a) * r * (1 + (R() - .5) * .18), y + Math.sin(a) * r * (low ? .5 : .72) * (1 + (R() - .5) * .2)]); }
    P.push([x + r * .9, y + r * .18], [x - r * .9, y + r * .18]);
    return `<path d="${smooth(P, true)}" fill="${C.rock}" ${S(2)}/><path d="M${n1(x - r * .5)},${n1(y - r * .38)} q${n1(r * .3)},${n1(-r * .2)} ${n1(r * .62)},${n1(-r * .1)}" fill="none" stroke="${C.rock2}" stroke-width="2.4" stroke-linecap="round"/>`;
  }
  // a sandstone rock for the dry house: flat top, a shaded side, a crack (w, h: its size; x, y: the middle of its foot)
  function rock(x, y, w, h, R) {
    const a = x - w / 2, b = x + w / 2, t = y - h, j = () => (R() - .5) * w * .12;
    const P = [[a, y], [a + w * .06 + j(), t + h * .3], [a + w * .24 + j(), t + j() * .3], [b - w * .2 + j(), t + 2], [b - w * .04, t + h * .34], [b, y]];
    const sh = [[x + w * .16, t + h * .16], [b - w * .04, t + h * .34], [b, y], [x + w * .1, y]];
    return `<path d="${smooth(P.concat([[x, y + 3]]), true)}" fill="#dcae78" ${S(2.2)}/><path d="M${pts(sh).replace(/ /g, " L")}Z" fill="#c8955f" opacity=".85"/>` +
      `<path d="M${n1(a + w * .2)},${n1(t + h * .08)} H${n1(b - w * .22)}" stroke="#efcf9e" stroke-width="3" stroke-linecap="round"/><path d="M${n1(x - w * .1)},${n1(t + h * .2)} l4,${n1(h * .26)} l-3,${n1(h * .22)}" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>`;
  }
  // a small tuft of grass or moss (scenery: soft, low, never a plant you could mistake for a specimen)
  function tuft(x, y, zone, R) {
    const c = zone === "dry" ? "#c9b06c" : "#6e9a4e", c2 = zone === "dry" ? "#dcc483" : "#86ac5c"; let d = "";
    for (let k = -2; k <= 2; k++) d += `M${n1(x + k * 1.6)},${n1(y)} q${n1(k * 1.4)},-4 ${n1(k * 2.6 + (R() - .5) * 2)},${n1(-7 - R() * 4)} `;
    return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${R() < .5 ? c : c2}" stroke-width="1.5" stroke-linecap="round"/>`;
  }
  // the dry house is a room of its own: a low stone parapet along its foot with an iron rail
  function parapet(M) {
    const uL = M.ledges.filter((L) => L.zone === "under"); if (!uL.length || !M.zones.find((z) => z.id === "dry")) return "";
    const y = Math.max(...M.ledges.filter((L) => L.zone === "dry").map((L) => L.y + L.tilt)) + 12, R = rnd(31); let s = "";
    let rail = ""; for (let x = 4; x <= W; x += 28) rail += `M${x},${y - 2} V${y - 30} `;
    rail += `M0,${y - 30} H${W} M0,${y - 12} H${W} `;
    let curl = ""; for (let x = 18; x < W; x += 28) curl += `M${x - 7},${y - 14} q0,-8 7,-8 q7,0 7,8 `;
    s += `<path d="${rail}" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><path d="${rail}" fill="none" stroke="${IRON}" stroke-width="2.4" stroke-linecap="round"/><path d="${curl}" fill="none" stroke="${IRON}" stroke-width="1.8" stroke-linecap="round"/>`;
    for (let x = 4; x <= W; x += 28) s += `<circle cx="${x}" cy="${y - 32}" r="3" fill="${BRASS}" ${S(1.4)}/>`;
    s += `<rect x="-6" y="${y - 3}" width="${W + 12}" height="10" rx="4" fill="#e0cfae" ${S(2.2)}/><rect x="-6" y="${y + 7}" width="${W + 12}" height="150" fill="#cbb48c" ${S(2)}/>`;
    for (let r = 0; r < 4; r++) for (let x = (r % 2) * 50 + 20 + R() * 30; x < W; x += 90 + R() * 40) s += `<path d="M${n1(x)},${y + 8 + r * 36} v34" stroke="${INK}" stroke-width="1.4" opacity=".5"/>`;
    for (let r = 1; r < 4; r++) s += `<path d="M-6,${y + 7 + r * 36} H${W + 6}" stroke="${INK}" stroke-width="1.4" opacity=".5"/>`;
    [[34, -1], [300, 1], [116, 1]].forEach(([x, k]) => { for (let a = -160; a <= -20; a += 28) s += `<path transform="translate(${x} ${y - 2}) rotate(${a + k * 6})" d="M0,0 C6,-3 16,-3 22,0 C16,3 6,3 0,0Z" fill="#8fb58a" ${S(1.2)}/>`;
      s += `<path transform="translate(${x + 4} ${y + 2}) rotate(${70 * k})" d="M0,0 C5,-2 14,-2 20,0 C14,2 5,2 0,0Z" fill="#8fb58a" ${S(1.2)}/>`; });
    return s;
  }
  // THE GREAT TREE: an old fig whose fluted trunk climbs the whole glasshouse from the pond's back edge to the crown
  const BARK = "#9a7656", BARK2 = "#7f5f43", BARK3 = "#b8956c", MOSS = "#86ac5c", MOSS2 = "#9cbf6c";
  // a tapered branch along a centre line (half width w0 at its foot down to w1 at its tip), as one closed outline
  function tapered(P, w0, w1) {
    const n = P.length, A = [], B = [];
    P.forEach((p, i) => { const q0 = P[Math.max(0, i - 1)], q1 = P[Math.min(n - 1, i + 1)], dx = q1[0] - q0[0], dy = q1[1] - q0[1], l = Math.hypot(dx, dy) || 1, w = w0 + (w1 - w0) * i / (n - 1);
      A.push([p[0] - dy / l * w, p[1] + dx / l * w]); B.push([p[0] + dy / l * w, p[1] - dx / l * w]); });
    return smooth(A.concat(B.reverse()), true);
  }
  const trunkHW = (M) => { const yTop = FORK, yBot = M.pondTop + 16;
    // the old fig tapers: its foot nearly twice as wide as where it forks, flaring into buttresses at the very bottom
    return (y) => { const t = Math.max(0, Math.min(1, (y - yTop) / (yBot - yTop))); return (14 + 20 * Math.pow(t, 1.1)) * (1 + .05 * Math.sin(y / 83) + .03 * Math.sin(y / 31)) + 26 * Math.pow(Math.max(0, (y - yBot + 180) / 180), 2.4); }; };
  // the three leaders the trunk forks into, up into the dome (uneven: the middle one climbs highest, the right stays short)
  function leaders() {
    const x0 = tcx(FORK), F = FORK;
    return [
      [[[x0 - 6, F + 34], [x0 - 12, F - 8], [x0 - 38, F - 54], [x0 - 76, DOME - 16], [x0 - 98, DOME - 62]], 11, 3.6],
      [[[x0 + 1, F + 34], [x0 + 3, F - 22], [x0 + 12, F - 74], [x0 + 16, DOME - 46], [x0 + 26, DOME - 118]], 12, 3.6],
      [[[x0 + 8, F + 34], [x0 + 14, F - 4], [x0 + 40, F - 34], [x0 + 74, DOME + 6], [x0 + 96, DOME - 20]], 8.5, 3],
      [[[x0 - 52, DOME - 6], [x0 - 70, DOME - 40], [x0 - 72, DOME - 90]], 4.4, 2.2],   // twigs off the leaders
      [[[x0 + 14, DOME - 30], [x0 + 40, DOME - 60], [x0 + 64, DOME - 80]], 4.2, 2],
    ];
  }
  const leaderArt = () => leaders().map(([P, w0, w1]) => `<path d="${tapered(P, w0, w1)}" fill="${BARK}" ${S(2.4)}/><path d="${smooth(P.slice(1).map((p) => [p[0] - w0 * .3, p[1]]), false)}" fill="none" stroke="${BARK3}" stroke-width="1.8" stroke-linecap="round"/>`).join("");
  function tree(M) {
    const yTop = FORK, yBot = M.pondTop + 16, hw = trunkHW(M);
    const Lp = [], Rp = []; for (let y = yTop - 4; y <= yBot; y += 30) { Lp.push([tcx(y) - hw(y), y]); Rp.push([tcx(y) + hw(y), y]); }
    Lp.push([tcx(yBot) - hw(yBot), yBot]); Rp.push([tcx(yBot) + hw(yBot), yBot]);
    let s = "";
    // the limbs
    M.limbs.forEach((lb) => { const x0 = tcx(lb.y), sd = lb.side, A = [], B = [];
      for (let t = 0; t <= 1.0001; t += .1) { const x = x0 + sd * lb.len * t, y = M.limbY(lb, x), w = M.limbW(lb, x) / 2; A.push([x, y - w]); B.push([x, y + w]); }
      const e = A[A.length - 1], d = `M${n1(x0)},${n1(A[0][1] - 8)} ` + smooth(A, false).replace(/^M[^C]*/, "") + ` Q${n1(e[0] + sd * 4)},${n1((e[1] + B[B.length - 1][1]) / 2)} ${n1(B[B.length - 1][0])},${n1(B[B.length - 1][1])} ` + smooth(B.slice().reverse(), false).replace(/^M[^C]*/, "") + ` L${n1(x0)},${n1(B[0][1] + 10)}Z`;
      s += `<path d="${d}" fill="${BARK}" ${S(2.4)}/><path d="${smooth(B.slice(1, -1).map((p) => [p[0], p[1] - 3]), false)}" fill="none" stroke="${BARK2}" stroke-width="2.2" stroke-linecap="round" opacity=".8"/><path d="${smooth(A.slice(1, -1).map((p) => [p[0], p[1] + 3.4]), false)}" fill="none" stroke="${BARK3}" stroke-width="2" stroke-linecap="round"/>`;
      if (!lb.stub) { const mz = A.slice(1, -1).map((p) => [p[0], p[1] + 1]); s += `<path d="${smooth(mz, false)}" fill="none" stroke="${INK}" stroke-width="6.4" stroke-linecap="round"/><path d="${smooth(mz, false)}" fill="none" stroke="${MOSS}" stroke-width="4" stroke-linecap="round"/>`;
        for (let k = 2; k < B.length - 2; k += 2) s += `<path d="M${n1(B[k][0])},${n1(B[k][1] - 1)} q2,7 -1,${n1(10 + (k % 3) * 5)}" fill="none" stroke="${MOSS2}" stroke-width="2" stroke-linecap="round"/>`; } });
    const bodyS = smooth(Lp.concat(Rp.slice().reverse()), true);
    s += `<path d="${bodyS}" fill="${BARK}" ${S(2.6)}/>`;
    // the fork: the leaders' feet again over the trunk's top, and the trunk's bark run up into them (no seam)
    s += `<clipPath id="cvFork"><rect x="0" y="${DOME + 40}" width="${W}" height="${FORK - DOME}"/></clipPath><g clip-path="url(#cvFork)">${leaderArt()}</g>`;
    { const y0 = FORK - 8, y1 = FORK + 44; let P = []; for (let y = y0; y <= y1; y += 4) P.push([tcx(y) - hw(y) + 2.2, y]); for (let y = y1; y >= y0; y -= 4) P.push([tcx(y) + hw(y) - 2.2, y]);
      s += `<path d="M${pts(P).replace(/ /g, " L")}Z" fill="${BARK}"/>`; }
    // the shady side: a soft darker band down the trunk's right
    { let d = ""; for (let y = yTop + 6; y <= yBot - 30; y += 30) d += (d ? " L" : "M") + `${n1(tcx(y) + hw(y) * .62)},${y}`; s += `<path d="${d}" fill="none" stroke="${BARK2}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity=".45"/>`; }
    // the fluting: carved ridges that follow the trunk's taper and drift a little (never ruler-straight)
    let fl = "", hi = ""; [-.7, -.36, .02, .34, .66].forEach((k, j) => { let d = ""; const y0 = yTop + 24 + j * 37 % 90, y1 = yBot - 40 - (j * 53) % 120;
      for (let y = y0; y <= y1; y += 26) { const x = tcx(y) + hw(y) * k + 3.4 * Math.sin(y / 61 + j * 1.7); d += (d ? " L" : "M") + `${n1(x)},${y}`; }
      fl += d + " "; hi += d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (m, x, y) => `${n1(+x + 2.4)},${y}`) + " "; });
    s += `<path d="${hi}" fill="none" stroke="${BARK3}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="${fl}" fill="none" stroke="${BARK2}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
    // THE BUTTRESSES: three fins flaring out of the foot (left, right and one towards us) and on into the ground
    const x0 = tcx(yBot), ht = 190, fin = (d, ridge) => `<path d="${d}" fill="${BARK}" ${S(2.4)}/><path d="${ridge}" fill="none" stroke="${BARK3}" stroke-width="2.2" stroke-linecap="round"/>`;
    s += fin(`M${n1(x0 - 22)},${n1(yBot - ht)} C${n1(x0 - 30)},${n1(yBot - 70)} ${n1(x0 - 70)},${n1(yBot - 14)} ${n1(x0 - 112)},${n1(yBot + 8)} Q${n1(x0 - 80)},${n1(yBot + 20)} ${n1(x0 - 34)},${n1(yBot + 16)} Z`,
      `M${n1(x0 - 26)},${n1(yBot - ht + 30)} C${n1(x0 - 34)},${n1(yBot - 60)} ${n1(x0 - 66)},${n1(yBot - 8)} ${n1(x0 - 100)},${n1(yBot + 7)}`);
    s += fin(`M${n1(x0 + 20)},${n1(yBot - ht + 20)} C${n1(x0 + 28)},${n1(yBot - 64)} ${n1(x0 + 62)},${n1(yBot - 12)} ${n1(x0 + 100)},${n1(yBot + 10)} Q${n1(x0 + 70)},${n1(yBot + 22)} ${n1(x0 + 30)},${n1(yBot + 16)} Z`,
      `M${n1(x0 + 24)},${n1(yBot - ht + 50)} C${n1(x0 + 30)},${n1(yBot - 56)} ${n1(x0 + 58)},${n1(yBot - 6)} ${n1(x0 + 88)},${n1(yBot + 8)}`);
    s += fin(`M${n1(x0)},${n1(yBot - 150)} C${n1(x0 - 6)},${n1(yBot - 60)} ${n1(x0 - 20)},${n1(yBot - 6)} ${n1(x0 - 30)},${n1(yBot + 20)} L${n1(x0 + 26)},${n1(yBot + 20)} C${n1(x0 + 16)},${n1(yBot - 6)} ${n1(x0 + 6)},${n1(yBot - 60)} ${n1(x0)},${n1(yBot - 150)} Z`,
      `M${n1(x0 - 2)},${n1(yBot - 110)} C${n1(x0 - 3)},${n1(yBot - 50)} ${n1(x0 - 8)},${n1(yBot - 8)} ${n1(x0 - 14)},${n1(yBot + 16)}`);
    s += `<path d="M${n1(x0 - 60)},${n1(yBot + 4)} q8,-5 16,-1 M${n1(x0 + 44)},${n1(yBot + 6)} q8,-5 16,0" fill="none" stroke="${MOSS}" stroke-width="3" stroke-linecap="round"/>`;
    // (no aerial roots hanging off the limbs: at phone size they read as stray sticks)
    for (let y = yTop + 330, j = 0; y < yBot - 200; y += 620, j++) { const x = tcx(y) + (j % 2 ? -1 : 1) * hw(y) * .3;
      s += `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="7" ry="10" fill="${BARK2}" ${S(2)}/><ellipse cx="${n1(x)}" cy="${n1(y + 1)}" rx="3" ry="5" fill="#5f4430"/><path d="M${n1(x - 10)},${n1(y - 14)} q10,-6 20,0 M${n1(x - 10)},${n1(y + 14)} q10,6 20,0" fill="none" stroke="${BARK3}" stroke-width="1.8" stroke-linecap="round"/>`; }
    for (let y = yTop + 120, j = 0; y < yBot - 80; y += 210, j++) { const x = tcx(y) + (j % 2 ? 1 : -1) * hw(y) * .55;
      s += `<path d="M${n1(x - 10)},${n1(y + 4)} q4,-10 10,-8 q6,-6 10,8 q-10,5 -20,0Z" fill="${MOSS}" ${S(1.6)}/><path d="M${n1(x - 4)},${n1(y - 1)} q4,-4 8,0" fill="none" stroke="${MOSS2}" stroke-width="1.6" stroke-linecap="round"/>`; }
    // bracket fungi in little shelves on the shady side
    [[.38, -1], [.62, 1], [.84, -1]].forEach(([f, sd]) => { const y = yTop + (yBot - yTop) * f, x = tcx(y) + sd * (hw(y) - 2);
      for (let k = 0; k < 3; k++) { const yy = y + k * 9 - (k === 1 ? 2 : 0), w = 15 - k * 3; s += `<path d="M${n1(x)},${n1(yy)} q${sd * w},-5 ${sd * w * 1.1},3 q${-sd * w * .5},5 ${-sd * w * 1.1},2Z" fill="${k % 2 ? "#e6c99a" : "#d7b07c"}" ${S(1.5)}/>`; } });
    // a climbing vine spiralling up the trunk through the understory and the forest floor
    { const y0 = M.limbs.find((l) => l.key === "under").y + 20, y1 = yBot - 200; let d = "", lv = "";
      for (let y = y1, j = 0; y >= y0; y -= 12, j++) { const ph = Math.sin(j * .5), x = tcx(y) + hw(y) * .92 * ph; d += (d ? " L" : "M") + `${n1(x)},${y}`;
        if (j % 4 === 2 && Math.cos(j * .5) > -.2) lv += `<path transform="translate(${n1(x)} ${y}) rotate(${ph > 0 ? 50 : -50})" d="M0,0 C6,-4 7,-12 0,-16 C-7,-12 -6,-4 0,0Z" fill="#6e9a52" ${S(1.2)}/>`; }
      s += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#5f8a46" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>${lv}`; }
    return s;
  }
  // two roots from the buttresses reaching down into the pond (drawn over the water)
  function pondRoots(M) {
    const yBot = M.pondTop + 16, x0 = tcx(yBot); let s = "";
    [[[x0 - 104, yBot + 6], [x0 - 132, yBot + 22], [x0 - 150, yBot + 48], [x0 - 172, yBot + 66]], [[x0 + 94, yBot + 8], [x0 + 112, yBot + 30], [x0 + 120, yBot + 58]]].forEach((P) => {
      const e = P[P.length - 1]; s += `<path d="${tapered(P, 7, 3)}" fill="${BARK}" ${S(2.2)}/><path d="${smooth(P.slice(0, -1).map((p) => [p[0] + 1, p[1] - 3]), false)}" fill="none" stroke="${BARK3}" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M${n1(e[0] - 16)},${n1(e[1] + 4)} q16,6 32,0" fill="none" stroke="#9fcfd0" stroke-width="2.4" stroke-linecap="round"/><path d="M${n1(e[0] - 9)},${n1(e[1] + 1)} q9,-3 18,0" fill="#6aa3ad"/>`; });
    return s;
  }
  // the crown: masses of fig leaves under the dome and round the upper limbs (back: a darker, quieter layer behind the
  // trunk; front: leaf sprays at the limb tips)
  function figLeaf(x, y, a, l, col) { const r = a * Math.PI / 180, T = [Math.cos(r), Math.sin(r)], N = [-T[1], T[0]], P = (u, v) => `${n1(x + T[0] * u + N[0] * v)},${n1(y + T[1] * u + N[1] * v)}`;
    return `<path d="M${P(0, 0)} C${P(l * .25, l * .34)} ${P(l * .8, l * .3)} ${P(l, 0)} C${P(l * .8, -l * .3)} ${P(l * .25, -l * .34)} ${P(0, 0)}Z" fill="${col}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/><path d="M${P(l * .1, 0)} L${P(l * .82, 0)}" stroke="${INK}" stroke-width=".8" opacity=".6"/>`; }
  function crown(M, R, back) {
    let s = "";
    const G = back ? ["#6d9450", "#5f8746", "#7da15a"] : ["#7fa85a", "#6e9a4e", "#94b96c"];
    const spray = (cx, cy, rad, n, g) => { for (let k = 0; k < n; k++) { const a = R() * Math.PI * 2, d = Math.sqrt(R()) * rad, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * .7;
      s += figLeaf(x, y, (Math.atan2(y - cy, x - cx) * 180 / Math.PI) + (R() - .5) * 60, 13 + R() * 6, (g || G)[k % 3]); } };
    if (!back) { M.limbs.forEach((lb) => { if (lb.stub) { const x = tcx(lb.y) + lb.side * lb.len; spray(x, M.limbY(lb, x) - 4, 14, 6); return; }
      const x = tcx(lb.y) + lb.side * lb.len; spray(x, M.limbY(lb, x) - 6, lb.key === "up" ? 26 : 20, lb.key === "up" ? 12 : 9); }); return s; }
    // THE CROWN under the dome: leafy masses round the three leaders' tips, uneven (heaviest high in the middle and out
    // over the long left limb, lighter on the right), the leaders and twigs showing between them
    const x0 = tcx(FORK), cl = [[x0 - 104, DOME - 74, 50], [x0 - 60, DOME - 30, 30], [x0 - 150, DOME - 18, 26], [x0 + 26, DOME - 132, 54], [x0 - 22, DOME - 94, 36],
      [x0 + 66, DOME - 88, 28], [x0 + 102, DOME - 30, 34], [x0 + 70, DOME - 4, 18], [x0 - 44, DOME - 156, 22], [x0 + 142, DOME - 56, 16], [x0 - 120, DOME - 120, 20]];
    const blob = (c, col, ow) => { let d = ""; const r = c[2]; for (let k = 0; k < 7; k++) { const a = Math.PI * 2 * k / 7 + c[0], rr = r * (.42 + .1 * Math.sin(k * 2.3 + c[1]));
      d += `M${n1(c[0] + Math.cos(a) * r * .62 + rr)},${n1(c[1] + Math.sin(a) * r * .5)} a${n1(rr)},${n1(rr)} 0 1 0 ${n1(-2 * rr)},0 a${n1(rr)},${n1(rr)} 0 1 0 ${n1(2 * rr)},0 `; }
      d += `M${n1(c[0] + r * .6)},${n1(c[1])} a${n1(r * .6)},${n1(r * .5)} 0 1 0 ${n1(-r * 1.2)},0 a${n1(r * .6)},${n1(r * .5)} 0 1 0 ${n1(r * 1.2)},0`;
      return ow ? `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${ow}"/>` : `<path d="${d}" fill="${col}"/>`; };
    // the far half of the crown (behind the leaders), then the leaders, then the near half
    const far = cl.filter((c, i) => i % 2), near = cl.filter((c, i) => !(i % 2));
    s += far.map((c) => blob(c, 0, 4.4)).join("") + far.map((c) => blob(c, "#5f8746")).join("");
    for (let k = 0; k < 40; k++) { const c = far[k % far.length]; spray(c[0], c[1], c[2] * .8, 1, ["#6d9450", "#7da15a", "#6d9450"]); }
    s += `</g>${leaderArt()}<g clip-path="url(#cvCrown)">`;
    s += near.map((c) => blob(c, 0, 4.4)).join("") + near.map((c) => blob(c, "#7da15a")).join("");
    for (let k = 0; k < 60; k++) { const c = near[k % near.length]; spray(c[0], c[1], c[2] * .85, 1, ["#94b96c", "#86ac5c", "#a3c574"]); }
    const cx = W / 2, r = 205, cy = DOME - 10, D = `M${cx - r},${cy} A${r},${r * .95} 0 0 1 ${cx + r},${cy} Z M0,${cy} H${W} V${DOME + 80} H0Z`;
    return `<clipPath id="cvCrown"><path d="${D}"/></clipPath><g clip-path="url(#cvCrown)">${s}</g>`;
  }
  // the waterfall: from a spring in the rocks high on the right, down over the floor's right-hand terraces, into the pond
  function waterfall(M) {
    const fl = M.ledges.filter((L) => L.zone === "floor" && L.lane === 1).slice(0, 3); if (!fl.length) return "";
    const top = fl[fl.length - 1].y - 34, bot = M.pondTop + 16, R = rnd(77), RK = { rock: "#a89f90", rock2: "#c2baa9" };
    let s = "";
    // the water: a wide spill that pours over a curved lip at each terrace (each step a different drop and overhang),
    // swinging a little left and right; the left edge is one smooth outline, never a staircase
    const ys = fl.map((L) => M.groundY(L, 340) + 2).sort((a, b) => a - b), xs = (y) => 336 + 7 * Math.sin(y / 55);
    const Lp = [[xs(top) + 6, top + 8]];
    ys.forEach((yy, k) => { const o = [10, 2, 18][k % 3], dr = [8, 26, 6][k % 3]; Lp.push([xs(yy) + 4, yy - 10], [xs(yy) - o, yy - 2], [xs(yy) - o - 3, yy + dr]); });
    Lp.push([xs(bot) - 12, bot + 10]);
    const d = smooth(Lp, false) + ` L392,${bot + 10} L392,${top + 8} Z`;
    s += `<path d="${d}" fill="#7fb7bf" ${S(2.2)}/>`;
    s += `<clipPath id="cvFall"><path d="${d}"/></clipPath><g clip-path="url(#cvFall)">`;
    // a darker shade down the inside, then flow lines of different lengths and weights, each following the fall
    s += `<path d="${smooth(Lp.map((p) => [p[0] + 30, p[1]]), false)}" fill="none" stroke="#6aa8b2" stroke-width="14" opacity=".55"/>`;
    // the flow: long streaks that follow the fall from the spring to the pond, their dashes running down (CSS moves the
    // dash offset: .cv-w; reduced motion leaves them still, where they read as the old flow lines)
    const edge = (y) => { for (let k = 1; k < Lp.length; k++) if (y <= Lp[k][1]) { const a = Lp[k - 1], b = Lp[k], t = (y - a[1]) / Math.max(1, b[1] - a[1]); return a[0] + (b[0] - a[0]) * t; } return Lp[Lp.length - 1][0]; };
    for (let k = 0; k < 11; k++) { const f = .04 + k / 10.5, wob = R() * 6; let d2 = "";
      for (let y = top + 8; y <= bot + 12; y += 9) { const x = edge(y) + 5 + f * (388 - edge(y) - 5) + 1.6 * Math.sin(y / 23 + wob); d2 += (d2 ? " L" : "M") + `${n1(x)},${y}`; }
      const thick = k % 3 === 1, a1 = 12 + R() * 30, g1 = 18 + R() * 30, a2 = 8 + R() * 22, g2 = 22 + R() * 36, P = a1 + g1 + a2 + g2;
      s += `<path class="cv-w cv-fl" d="${d2}" fill="none" stroke="${thick ? "#c4e2e8" : "#b5d8e0"}" stroke-width="${thick ? 3.2 : 2}" stroke-linecap="round" stroke-dasharray="${n1(a1)} ${n1(g1)} ${n1(a2)} ${n1(g2)}" style="--p:-${n1(P)}px;animation-duration:${n1(P / (48 + R() * 22))}s;animation-delay:-${n1(R() * 2)}s"/>`; }
    s += `</g>`;
    // foam where it pours over each lip, and the splash where it meets the pond
    ys.forEach((yy, k) => { if (k % 3 === 1) return; const o = [10, 2, 18][k % 3], x = xs(yy) - o - 2, w = k % 3 ? 62 : 30; s += `<path class="cv-w cv-foam" style="animation-delay:-${n1(k * .7)}s" d="M${n1(x)},${n1(yy + 2)} q4,-7 10,-2 q5,-8 11,-1 q6,-6 ${n1(w * .3)},0 q6,-5 ${n1(w * .4)},2 v5 Q${n1(x + w * .5)},${n1(yy + 10)} ${n1(x)},${n1(yy + 6)}Z" fill="#d6ecec" ${S(1.6)}/>`; });
    // a jutting rock half way down: the water parts round it, with foam at its head
    { const yy = (ys[0] + bot) / 2 + 6, xr = xs(yy) + 26; s += boulder(xr, yy + 6, 13, RK, R);
      s += `<path class="cv-w cv-foam" style="animation-delay:-.9s" d="M${xr - 16},${yy - 4} q6,-7 12,-2 q6,-7 12,-1 q6,-5 10,2 q-16,4 -34,1Z" fill="#d6ecec" ${S(1.4)}/><path d="M${xr - 10},${yy + 12} q-3,12 -1,22 M${xr + 12},${yy + 12} q4,12 2,22" fill="none" stroke="#d3ebee" stroke-width="2.4" stroke-linecap="round"/>`; }
    s += `<path class="cv-w cv-foam" style="animation-delay:-1.6s" d="M${n1(xs(bot) - 34)},${bot + 12} q10,-14 22,-6 q8,-14 20,-4 q10,-12 22,-2 q10,-8 24,4 q-40,10 -88,8Z" fill="#d6ecec" ${S(1.8)}/>`;
    for (let k = 0; k < 6; k++) s += `<circle class="cv-w cv-bub" style="animation-delay:-${n1(k * .45)}s" cx="${n1(xs(bot) - 26 + R() * 70)}" cy="${n1(bot - 8 - R() * 14)}" r="${n1(1.6 + R() * 1.6)}" fill="#d6ecec" ${S(1)}/>`;
    // the spring: a mossy outcrop at the top with a fern hanging off it, and stones down the left side
    s += boulder(372, top + 6, 30, RK, R) + boulder(340, top + 16, 18, RK, R);
    s += `<path d="M330,${top - 4} q20,-16 44,-14 q16,0 22,10 q-30,-4 -66,4Z" fill="${MOSS}" ${S(1.8)}/>`;
    for (let k = 0; k < 5; k++) s += backFrond(334 + k * 3, top + 4, 170 - k * 16, 26 + k * 2, "#5f8a46", R);
    ys.forEach((yy, k) => { const o = [10, 2, 18][k % 3]; s += boulder(xs(yy) - o - 10, yy + 8 + k % 2 * 6, 9 + (k % 3) * 3, RK, R); });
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
    for (let j = 0; j < 3; j++) s += `<g class="cv-w cv-rip" style="animation-delay:-${n1(j * 1.1)}s"><ellipse cx="362" cy="${y0 + 24}" rx="34" ry="6" fill="none" stroke="${INK}" stroke-width="3.6"/><ellipse cx="362" cy="${y0 + 24}" rx="34" ry="6" fill="none" stroke="#b6dde0" stroke-width="1.8"/></g>`;
    s += `<ellipse cx="362" cy="${y0 + 22}" rx="26" ry="4.4" fill="none" stroke="#b6dde0" stroke-width="2.4"/><path d="M336,${y0 + 18} q6,-7 12,0 q7,-9 14,0 q7,-8 14,0 q6,-7 12,0 Q362,${y0 + 26} 336,${y0 + 18}Z" fill="#d6ecec" ${S(1.6)}/>`;
    // reeds and rushes at the left edge
    for (let i = 0; i < 5; i++) { const xx = 14 + i * 7, yb = y1 - 30 - i * 8, ht = 60 + (i % 3) * 16;
      s += `<path d="M${xx},${yb} Q${xx + 4},${yb - ht * .6} ${xx + 9 + i},${yb - ht}" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/><path d="M${xx},${yb} Q${xx + 4},${yb - ht * .6} ${xx + 9 + i},${yb - ht}" fill="none" stroke="#7fa65a" stroke-width="2.2" stroke-linecap="round"/>`;
      if (i % 2) s += `<rect x="${xx + 3}" y="${yb - ht * .78}" width="6" height="15" rx="3" fill="#8a5c40" ${S(1.6)}/>`; }
    return s;
  }

  // the Victorian fountain in the middle of the pond (Jaime 12-30: "even fancier"): a wide basin with a carved lip and
  // panelled wall, lily pads and coins in its water; a baluster pedestal with stone leaves at its foot; two gadrooned
  // bowls with scalloped rims; a stone lotus finial. The water always trickles: a little plume from the lotus, a sheet
  // over each bowl's rim, thin strands from the scallops, rings where they land (all solid pale blue, never wire or glass;
  // the light streaks run down by CSS, .cv-w). A tap is a big spray (play("fountain"))
  const FOUNT = { x: 184, d: 152 };
  const FW = { w1: "#8fc8d4", w2: "#c6e5e8", pool: "#86c0cc", st: "#d0b68e", st2: "#a98c66", st3: "#e8d6b2" };
  function fountain(M) {
    const x = FOUNT.x, y = M.pondTop + FOUNT.d, { st, st2, st3 } = FW;
    let s = `<ellipse cx="${x}" cy="${y + 6}" rx="52" ry="8" fill="#8fc2c4" opacity=".8"/>`;
    // a scalloped rim: the bowl's front edge as a run of little arcs (cx, cy: the rim's middle; rx, ry; n scallops; r)
    const scal = (cy, rx, ry, n, r) => { let d = `M${n1(x - rx)},${n1(cy)}`; for (let i = 1; i <= n; i++) { const t = Math.PI - Math.PI * i / n; d += ` A${r},${r} 0 0 0 ${n1(x + Math.cos(t) * rx)},${n1(cy + Math.sin(t) * (ry + 2))}`; }
      return d + ` A${rx},${ry + 2} 0 0 0 ${n1(x - rx)},${n1(cy)} Z`; };
    // ---- the basin: its wall (carved panels), the thick lip, the water with lily pads and coins
    s += `<path d="M${x - 50},${y - 12} V${y + 1} Q${x},${y + 14} ${x + 50},${y + 1} V${y - 12} Z" fill="${st}" ${S(2.2)}/>`;
    for (let i = -2; i <= 2; i++) { const px = x + i * 18, yb = y + 1 + 12 * (1 - (i * 18 / 50) ** 2) - 3, yt = y - 4 + 6 * (1 - (i * 18 / 50) ** 2);
      s += `<path d="M${n1(px - 6)},${n1(yb)} V${n1(yt + 3)} Q${n1(px)},${n1(yt - 2)} ${n1(px + 6)},${n1(yt + 3)} V${n1(yb)} Z" fill="${st2}" ${S(1.2)}/>`; }
    s += `<path d="M${x - 51},${y - 11} Q${x},${y + 5} ${x + 51},${y - 11}" fill="none" ${S(5.4)}/><path d="M${x - 51},${y - 11} Q${x},${y + 5} ${x + 51},${y - 11}" fill="none" stroke="${st3}" stroke-width="3"/>`;
    s += `<ellipse cx="${x}" cy="${y - 12}" rx="51" ry="8" fill="${st3}" ${S(2.2)}/><ellipse cx="${x}" cy="${y - 12}" rx="45" ry="5.8" fill="${FW.pool}" ${S(1.6)}/>`;
    [[-34, -12.6], [30, -11.4]].forEach(([dx, dy], k) => { const px = x + dx, py = y + dy;
      s += `<path d="M${px},${py} m-6.5,0 a6.5,2.6 0 1 0 13,0 a6.5,2.6 0 1 0 -13,0 Z" fill="#7fae5c" ${S(1.2)}/><path d="M${px},${py} l${k ? -5 : 5},-1.6" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>`;
      if (!k) s += `<path d="M${px + 1},${py - 1} q-2.4,-3 0,-6.4 q2.4,3.4 0,6.4Z" fill="#f2b8c4" ${S(1)}/>`; });
    [[-14, -10.4], [12, -9.2], [21, -13.6]].forEach(([dx, dy]) => { s += `<ellipse cx="${x + dx}" cy="${y + dy}" rx="3.2" ry="1.6" fill="${BRASS}" stroke="${INK}" stroke-width="1"/>`; });
    // ---- the pedestal: a plinth, a baluster with a knop, stone leaves curling up at its foot
    s += `<path d="M${x - 9},${y - 16} C${x - 15},${y - 25} ${x - 13},${y - 34} ${x - 6},${y - 40} L${x - 4},${y - 46} H${x + 4} L${x + 6},${y - 40} C${x + 13},${y - 34} ${x + 15},${y - 25} ${x + 9},${y - 16} Z" fill="${st}" ${S(2)}/>`;
    s += `<path d="M${x - 3},${y - 20} C${x - 6},${y - 28} ${x - 5},${y - 34} ${x - 2},${y - 40}" fill="none" stroke="${st3}" stroke-width="2" stroke-linecap="round"/>`;
    [-1, 1].forEach((k) => { s += `<path d="M${x + k * 3},${y - 15} C${x + k * 12},${y - 18} ${x + k * 16},${y - 26} ${x + k * 13},${y - 31} C${x + k * 11},${y - 26} ${x + k * 8},${y - 22} ${x + k * 2},${y - 20} Z" fill="${st3}" ${S(1.4)}/>`; });
    s += `<path d="M${x},${y - 14} C${x - 4},${y - 20} ${x - 3},${y - 27} ${x},${y - 31} C${x + 3},${y - 27} ${x + 4},${y - 20} ${x},${y - 14} Z" fill="${st3}" ${S(1.4)}/>`;
    s += `<rect x="${x - 14}" y="${y - 18}" width="28" height="6" rx="2.5" fill="${st}" ${S(1.8)}/><ellipse cx="${x}" cy="${y - 46}" rx="7.5" ry="2.6" fill="${st3}" ${S(1.6)}/>`;
    // ---- the lower bowl: gadrooned underneath, scalloped rim, its water
    s += `<path d="M${x - 34},${y - 58} C${x - 30},${y - 47} ${x - 14},${y - 45} ${x},${y - 45} C${x + 14},${y - 45} ${x + 30},${y - 47} ${x + 34},${y - 58} Z" fill="${st}" ${S(2)}/>`;
    for (let k = -3; k <= 3; k++) if (k) s += `<path d="M${x + k * 9.5},${y - 56} Q${x + k * 6.4},${y - 50} ${x + k * 3.6},${y - 46}" fill="none" stroke="${st2}" stroke-width="1.4" stroke-linecap="round"/>`;
    s += `<path d="${scal(y - 58, 34, 5, 9, 4.4)}" fill="${st3}" ${S(1.8)}/><ellipse cx="${x}" cy="${y - 58}" rx="30" ry="4.2" fill="${FW.pool}" ${S(1.6)}/>`;
    // ---- the upper stem (a knop), the upper bowl, the lotus finial
    s += `<path d="M${x - 4},${y - 59} C${x - 6},${y - 65} ${x - 6},${y - 70} ${x - 3},${y - 78} H${x + 3} C${x + 6},${y - 70} ${x + 6},${y - 65} ${x + 4},${y - 59} Z" fill="${st}" ${S(1.8)}/><ellipse cx="${x}" cy="${y - 68}" rx="5.4" ry="2" fill="${st3}" ${S(1.4)}/>`;
    s += `<path d="M${x - 19},${y - 86} C${x - 16},${y - 79} ${x - 8},${y - 77} ${x},${y - 77} C${x + 8},${y - 77} ${x + 16},${y - 79} ${x + 19},${y - 86} Z" fill="${st}" ${S(1.8)}/>`;
    for (let k = -2; k <= 2; k++) if (k) s += `<path d="M${x + k * 7},${y - 85} Q${x + k * 4.6},${y - 81} ${x + k * 2.6},${y - 78}" fill="none" stroke="${st2}" stroke-width="1.2" stroke-linecap="round"/>`;
    s += `<path d="${scal(y - 86, 19, 3, 6, 3.4)}" fill="${st3}" ${S(1.6)}/><ellipse cx="${x}" cy="${y - 86}" rx="16" ry="2.6" fill="${FW.pool}" ${S(1.4)}/>`;
    s += `<path d="M${x - 2},${y - 87} V${y - 92} H${x + 2} V${y - 87}Z" fill="${st}" ${S(1.4)}/>`;
    [[-1, 62, 13], [1, 62, 13], [-1, 38, 16], [1, 38, 16], [-1, 15, 18], [1, 15, 18]].forEach(([k, a, l]) => { s += `<path transform="translate(${x} ${y - 92}) rotate(${k * a})" d="M0,0 C-5.6,-3 -5,-${l * .7} 0,-${l} C5,-${l * .7} 5.6,-3 0,0Z" fill="${a > 50 ? st2 : a > 20 ? st : st3}" ${S(1.3)}/>`; });
    s += `<path d="M${x},${y - 92} C${x - 5.4},${y - 97} ${x - 4.4},${y - 106} ${x},${y - 113} C${x + 4.4},${y - 106} ${x + 5.4},${y - 97} ${x},${y - 92}Z" fill="${st3}" ${S(1.4)}/><path d="M${x},${y - 96} V${y - 108}" stroke="${st}" stroke-width="1.4" stroke-linecap="round"/>`;
    // ---- the water. A little plume out of the lotus bud, falling into the upper bowl
    const W1 = FW.w1, W2 = FW.w2;
    const fl = (d, w, P, t, dl) => `<path class="cv-w cv-fl" d="${d}" fill="none" stroke="${W2}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${n1(P * .22)} ${n1(P * .78)}" style="--p:-${P}px;animation-duration:${t}s;animation-delay:-${dl}s"/>`;
    { let jet = ""; const tip = [x, y - 114];
      [[-1, 9, 9], [-1, 15, 15], [1, 9, 9], [1, 15, 15]].forEach(([k, dx, dy]) => { jet += `M${tip[0]},${tip[1]} C${x + k * dx * .3},${tip[1] - 7} ${x + k * dx * .9},${tip[1] - 6} ${x + k * dx},${tip[1] + dy * .55} `; });
      s += `<g class="cv-w cv-bob"><path d="${jet}" fill="none" stroke="${INK}" stroke-width="4.6" stroke-linecap="round"/><path d="${jet}" fill="none" stroke="${W1}" stroke-width="2.4" stroke-linecap="round"/><path d="M${x},${tip[1] + 1} V${tip[1] - 4}" stroke="${INK}" stroke-width="4.6" stroke-linecap="round"/><path d="M${x},${tip[1] + 1} V${tip[1] - 4}" stroke="${W1}" stroke-width="2.4" stroke-linecap="round"/></g>`;
      [[-1, 9, 9], [-1, 15, 15], [1, 9, 9], [1, 15, 15]].forEach(([k, dx, dy], j) => { s += `<path class="cv-w cv-dr" style="--fy:${12 + dy}px;animation-delay:-${n1([0, .8, .4, 1.2][j])}s;animation-duration:${n1(1.3 + j * .1)}s" d="M${x + k * dx},${n1(tip[1] + dy * .55 + 2)} c1.7,2.5 1.9,3.5 1.9,4.1 a1.9,1.9 0 0 1 -3.8,0 c0,-.6 .2,-1.6 1.9,-4.1Z" fill="${W1}" stroke="${INK}" stroke-width="1"/>`; }); }
    // the sheets over each bowl's rim, both sides (each a solid bell of water), with streaks running down them
    const sheet = (y0, r0, r1, y1, bulge) => [-1, 1].map((k) => `M${x + k * r0},${y0} C${x + k * (r0 + bulge)},${y0 + 4} ${x + k * (r1 + 2)},${y1 - 18} ${x + k * r1},${y1} L${x + k * (r1 - 4.4)},${y1} C${x + k * (r1 - 4)},${y1 - 16} ${x + k * (r0 + bulge * .4 - 3)},${y0 + 7} ${x + k * (r0 - 3.6)},${y0 + 2.6} Z`).join(" ");
    s += `<path d="${sheet(y - 86, 17.5, 26, y - 59, 5)}" fill="${W1}" ${S(1.6)}/>`;
    s += `<path d="${sheet(y - 58, 32.5, 40, y - 13, 6)}" fill="${W1}" ${S(1.6)}/>`;
    [-1, 1].forEach((k, j) => { s += fl(`M${x + k * 20.5},${y - 83} q${k * 3},6 ${k * 3.4},22`, 1.6, 16, .55, j * .2) + fl(`M${x + k * 35.5},${y - 54} q${k * 4},12 ${k * 2.6},38`, 1.8, 22, .7, j * .3); });
    // drops trickling off the lower bowl's scallops in front of the pedestal, into the basin (each falls and fades, then
    // the next: never a solid line)
    [-22, -8, 7, 21].forEach((dx, j) => { const yt = y - 52 + 2.5 * (1 - (dx / 34) ** 2), yb = y - 12 + 5 * (1 - (dx / 45) ** 2);
      s += `<path class="cv-w cv-dr" style="--fy:${n1(yb - yt - 3)}px;animation-delay:-${n1([.2, 1.1, .6, 1.5][j])}s;animation-duration:${n1(1.5 + j * .12)}s" d="M${x + dx},${n1(yt)} c2,3 2.2,4.2 2.2,5 a2.2,2.2 0 0 1 -4.4,0 c0,-.8 .2,-2 2.2,-5Z" fill="${W1}" stroke="${INK}" stroke-width="1.1"/>`;
      s += `<g class="cv-w cv-rip" style="animation-delay:${n1(.85 * (1.5 + j * .12) - [.2, 1.1, .6, 1.5][j])}s;animation-duration:${n1(1.5 + j * .12)}s"><ellipse cx="${x + dx}" cy="${n1(yb + 1)}" rx="5" ry="1.4" fill="none" stroke="${INK}" stroke-width="3"/><ellipse cx="${x + dx}" cy="${n1(yb + 1)}" rx="5" ry="1.4" fill="none" stroke="${W2}" stroke-width="1.5"/></g>`; });
    // rings where the sheets land in the lower bowl and the basin
    [-1, 1].forEach((k, j) => { s += `<g class="cv-w cv-rip" style="animation-delay:-${n1(j * .9)}s"><ellipse cx="${x + k * 24}" cy="${y - 57.6}" rx="6" ry="1.4" fill="none" stroke="${INK}" stroke-width="3"/><ellipse cx="${x + k * 24}" cy="${y - 57.6}" rx="6" ry="1.4" fill="none" stroke="${W2}" stroke-width="1.5"/></g>`;
      s += `<g class="cv-w cv-rip" style="animation-delay:-${n1(.4 + j * 1.1)}s"><ellipse cx="${x + k * 38}" cy="${y - 11}" rx="8" ry="2" fill="none" stroke="${INK}" stroke-width="3"/><ellipse cx="${x + k * 38}" cy="${y - 11}" rx="8" ry="2" fill="none" stroke="${W2}" stroke-width="1.5"/></g>`; });
    s += `<path d="M${x - 48},${y - 12} q3,-6 7,-1 q3,-5 6,1 M${x + 35},${y - 12} q3,-6 7,-1 q3,-5 6,1" fill="${W2}" ${S(1.2)}/>`;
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
      if (z.id === "pond") { s += sign(16, M.pondTop + M.pondH - 46, label, z.id, "start"); return; }
      const y = z.id === "canopy" ? DOME + 20 : z.y0 + 8; s += sign(tcx(y) + (z.id === "floor" ? 34 : 0), y, label, z.id, "middle"); });
    // the pond's front rim: flagstones, then the tiled floor
    const y1 = M.pondTop + M.pondH, R = rnd(5);
    let st = ""; for (let x = -12; x < W; x += 40 + R() * 8) st += `<rect x="${n1(x)}" y="${y1 - 4}" width="${n1(38 + R() * 8)}" height="16" rx="6" fill="${R() < .5 ? "#cfc6b6" : "#c3baa8"}" ${S(2)}/>`;
    const lip = (x0, x1) => `<path d="M${x0},${y1 + 2} V${y1 - 14} Q${x0 + 4},${y1 - 22} ${x0 + 16},${y1 - 22} H${x1 - 16} Q${x1 - 4},${y1 - 22} ${x1},${y1 - 14} V${y1 + 2} Z" fill="#cfc6b6" ${S(2)}/><path d="M${x0 + 8},${y1 - 15} H${x1 - 10}" stroke="#e0d9cb" stroke-width="2.4" stroke-linecap="round"/>`;
    { const sp = M.spots.waterlily; if (o.lily && sp) { const k = sp.w / 368, x0 = sp.cx - sp.w / 2, yb = sp.foot - sp.h * sp.ff + sp.h, P = (px, py) => `${n1(x0 + px * k)},${n1(yb - (235 - py) * k)}`;
      s += `<path d="M${P(58, 225)} Q${P(140, 238)} ${P(250, 220)} Q${P(150, 256)} ${P(58, 225)} Z" fill="#6aa3ad"/><path d="M${P(58, 225)} Q${P(140, 238)} ${P(250, 220)}" fill="none" ${S(2)}/><path d="M${P(80, 236)} q${n1(30 * k)},-${n1(4 * k)} ${n1(60 * k)},0 M${P(190, 236)} q${n1(24 * k)},-${n1(4 * k)} ${n1(48 * k)},-${n1(2 * k)}" fill="none" stroke="#8fc2c4" stroke-width="2" stroke-linecap="round"/>`; } }
    s += st + lip(222, 296) + lip(318, 388) + potStack(262, y1 - 18) + base(M.herbTop);
    return `<svg class="cv-fg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" font-family='${FONT}' aria-hidden="true" preserveAspectRatio="xMidYMin meet">${s}</svg>`;
  }
  // a few garden things left about (scenery, never a plant): clay pots stacked by the pond with a trowel, and a wooden
  // ladder leaning on the old tree in the understory
  function potStack(x, y) {
    const pot = (cx, by, w, h, a) => `<g transform="rotate(${a} ${cx} ${by})"><path d="M${cx - w / 2},${by - h} H${cx + w / 2} L${cx + w * .38},${by} H${cx - w * .38} Z" fill="#c9774f" ${S(2)}/><rect x="${cx - w / 2 - 2}" y="${by - h - 5}" width="${w + 4}" height="7" rx="2" fill="#d98a5f" ${S(2)}/><path d="M${cx - w * .3},${by - h + 6} V${by - 3}" stroke="#b5643f" stroke-width="2.4" stroke-linecap="round"/></g>`;
    return pot(x, y, 26, 20, 0) + pot(x + 2, y - 22, 24, 18, -6) + pot(x + 26, y, 20, 15, 8) +
      `<path d="M${x - 40},${y - 2} L${x - 20},${y - 9}" ${S(5)}/><path d="M${x - 40},${y - 2} L${x - 20},${y - 9}" stroke="#a87a4e" stroke-width="3" stroke-linecap="round"/><path d="M${x - 21},${y - 13} l14,-5 q6,4 0,10 l-14,5Z" fill="#b9c3c2" ${S(1.8)}/>`;
  }
  function ladder(M) {
    const lb = M.limbs.find((l) => l.key === "mid2"); if (!lb) return "";
    const yT = lb.y - 70, yB = lb.y + 150, x0 = tcx(yT) - 24, x1 = tcx(yB) - 70;
    const rail = (dx) => `M${n1(x0 + dx)},${n1(yT)} L${n1(x1 + dx)},${n1(yB)}`; let r = "";
    for (let k = 1; k < 8; k++) { const t = k / 8, xa = x0 + (x1 - x0) * t, ya = yT + (yB - yT) * t; r += `M${n1(xa)},${n1(ya)} h22 `; }
    return `<path d="${rail(0)} ${rail(22)}" ${S(6.4)}/><path d="${rail(0)} ${rail(22)}" stroke="#c29a66" stroke-width="3.8" stroke-linecap="round"/><path d="${r}" ${S(5)}/><path d="${r}" stroke="#d4ad78" stroke-width="2.8" stroke-linecap="round"/>`;
  }
  const vineLeaf = (x, y, a) => `<path transform="translate(${n1(x)} ${n1(y)}) rotate(${a})" d="M0,0 C4,-3 6,-8 0,-12 C-6,-8 -4,-3 0,0Z" fill="#6e9a52" ${S(1.2)}/>`;
  // a brass sign on a bracket at the column: the zone's name and its count
  function sign(x, y, text, id, anchor) {
    const w = text.length * 6.2 + 22, x0 = anchor === "end" ? x - w : anchor === "middle" ? x - w / 2 : x;
    return `<g class="cv-sign" data-zone="${id}">${anchor === "middle" ? "" : `<path d="M${anchor === "end" ? x + 10 : x - 10},${y + 10} H${x}" stroke="${INK}" stroke-width="3"/>`}
      <rect x="${n1(x0)}" y="${y + 1.6}" width="${n1(w)}" height="20" rx="5" fill="${INK}"/><rect x="${n1(x0)}" y="${y}" width="${n1(w)}" height="20" rx="5" fill="${BRASS}" ${S(1.8)}/>
      <rect x="${n1(x0 + 3)}" y="${y + 3}" width="${n1(w - 6)}" height="14" rx="3" fill="none" stroke="#cf9f45" stroke-width="1"/>
      <text x="${n1(x0 + w / 2)}" y="${y + 14.2}" font-size="10" font-weight="900" fill="${INK}" text-anchor="middle" letter-spacing=".7">${esc(text)}</text>${anchor === "middle" ? `<circle cx="${n1(x0 + 6)}" cy="${y + 10}" r="1.6" fill="${INK}"/><circle cx="${n1(x0 + w - 6)}" cy="${y + 10}" r="1.6" fill="${INK}"/>` : ""}</g>`;
  }
  // the floor: worn flagstone paving in two warm tones (irregular joints, no repeating tile)
  function base(H) {
    const y = H - BASE, R = rnd(321); let s = `<rect x="0" y="${y}" width="${W}" height="${BASE}" fill="#dccbaa"/>`;
    [[y + 2, 26], [y + 30, 32]].forEach(([yy, h], r) => { for (let x = -10 - r * 22; x < W; ) { const w = 44 + R() * 30;
      s += `<rect x="${n1(x + 2)}" y="${n1(yy + 1)}" width="${n1(w - 4)}" height="${h - 3}" rx="5" fill="${R() < .5 ? "#e6d6b6" : "#d9c6a2"}" ${S(1.8)}/>`;
      if (R() < .4) s += `<path d="M${n1(x + w * .3)},${n1(yy + h * .4)} q${n1(w * .15)},-3 ${n1(w * .3)},1" fill="none" stroke="#c4b08c" stroke-width="1.6" stroke-linecap="round"/>`; x += w; } });
    return s + `<path d="M0,${y} H${W}" ${S(2.6)}/>`;
  }

  // ---------------- the Herbarium (2027-01-02 b): the clovers' own room, below the stone floor ----------------
  // Jaime: "if you just scroll down a little bit more, the clovers have a dedicated section". A low glasshouse wing under
  // the water garden's flagstones: the same glass bays and iron (a riveted beam, columns with climbers), a dressed-stone
  // dado with moss, a flagstone floor. The Clover Cabinet stands large in the middle (MUSEUM_CLOVERS.CASE(), a button);
  // a potting bench with a flower press, twine, a seedling, a seed crate and a watering can on the left; a botanist's
  // desk with a brass lamp (its warm pool of light breathes softly), an open journal and a magnifying glass on the right;
  // framed pressed clovers on the walls, ivy from the beam (one strand sways), clover pots at the cabinet's feet.
  const HERB = 500;
  const HP = (name, o) => (window.HOUSE_PROPS ? HOUSE_PROPS.svg(name, o) : "");
  const HS = { glass: "#b6d3c6", glass2: "#aacbbd", mist: ["#94bca7", "#88b39d"], stone: "#cfc6b6", stone2: "#c3baa8", cope: "#e0d9cb", moss: "#7da55a", moss2: "#97bd6c", oak: "#c48e58", oak2: "#a8743f", oak3: "#d8a874", walnut: "#8a5a3a", walnut2: "#74482d", walnut3: "#9e6c48", paper: "#f6eed9", light: "#fff0c0" };
  function herbFloorY(M) { return M.herbTop + HERB - 44; }
  function mossClump(x, y, w, R) {
    let d = `M${n1(x - w / 2)},${n1(y)}`; const n = Math.max(3, Math.round(w / 7));
    for (let i = 0; i < n; i++) { const x0 = x - w / 2 + w * i / n, x1 = x - w / 2 + w * (i + 1) / n; d += ` Q${n1((x0 + x1) / 2)},${n1(y - 5 - R() * 5)} ${n1(x1)},${n1(y)}`; }
    return `<path d="${d} Z" fill="${HS.moss}" ${S(1.6)}/><path d="M${n1(x - w * .3)},${n1(y - 3)} q${n1(w * .15)},-3 ${n1(w * .3)},0" stroke="${HS.moss2}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  }
  // a pressed clover in a frame, hung from a nail on a cord: oak frame, cream mount, the specimen, a little label
  function herbFrame(x, y, w, h, kind) {
    const cx = x + w / 2; let s = `<path d="M${n1(cx - w * .28)},${y + 3} L${n1(cx)},${y - 14} L${n1(cx + w * .28)},${y + 3}" fill="none" stroke="${INK}" stroke-width="1.4"/><circle cx="${n1(cx)}" cy="${y - 14}" r="2.2" fill="${BRASS}" ${S(1.2)}/>`;
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${HS.oak}" ${S(2.2)}/><rect x="${x + 2.5}" y="${y + 2.5}" width="${w - 5}" height="${h - 5}" rx="1" fill="none" stroke="${HS.oak3}" stroke-width="1.6"/>`;
    s += `<rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${h - 12}" fill="${HS.paper}" ${S(1.4)}/>`;
    s += `<rect x="${n1(cx - w * .22)}" y="${n1(y + h - 17)}" width="${n1(w * .44)}" height="6" rx="1" fill="#efe3c8" stroke="#b89a70" stroke-width="1"/>`;
    const L = `M0 0 C2.2 -4.8 7.4 -9.6 11 -6 C12.6 -4 12 -1 10 0 C12 1 12.6 4 11 6 C7.4 9.6 2.2 4.8 0 0Z`, my = y + (h - 14) / 2 + 1, k = Math.min(w, h) / 46;
    const lf = (px, py, a, sc, col) => `<path transform="translate(${n1(px)} ${n1(py)}) rotate(${a}) scale(${n1(sc)})" d="${L}" fill="${col}" stroke="${INK}" stroke-width="${n1(1.6 / sc)}"/>`;
    const stem = (x0, y0, x1, y1) => `<path d="M${n1(x0)},${n1(y0)} Q${n1((x0 + x1) / 2 + 4)},${n1((y0 + y1) / 2)} ${n1(x1)},${n1(y1)}" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`;
    if (kind === 0) {   // a four-leaf, pressed flat, on its stalk
      s += stem(cx, my + 4, cx - 3 * k, my + 17 * k) + [45, 135, 225, 315].map((a) => lf(cx, my - 2 * k, a, .78 * k, "#86ad5a")).join("");
    } else if (kind === 1) {   // a red clover: a three-leaf and its pink flower head
      s += stem(cx - 2, my + 18 * k, cx + 6 * k, my - 8 * k) + stem(cx - 2, my + 18 * k, cx - 7 * k, my + 2 * k);
      s += [0, 120, 240].map((a) => lf(cx - 7 * k, my + 2 * k, a - 90, .5 * k, "#7fa650")).join("");
      for (let j = 0; j < 7; j++) { const a = j * 2 * Math.PI / 7; s += `<circle cx="${n1(cx + 6 * k + Math.cos(a) * 3.6 * k)}" cy="${n1(my - 9 * k + Math.sin(a) * 3.6 * k)}" r="${n1(2.6 * k)}" fill="#e7a3b8" ${S(1)}/>`; }
      s += `<circle cx="${n1(cx + 6 * k)}" cy="${n1(my - 9 * k)}" r="${n1(2.6 * k)}" fill="#d98aa2" ${S(1)}/>`;
    } else {   // a runner of white clover: three trefoils along a creeping stem
      s += `<path d="M${n1(x + 10)},${n1(my + 8 * k)} Q${n1(cx)},${n1(my + 2 * k)} ${n1(x + w - 10)},${n1(my + 6 * k)}" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`;
      [[-.28, 0], [0, -1], [.28, 0]].forEach(([fx, up]) => { const px = cx + fx * w, py = my + 4 * k - 8 * k + up * 3 * k;
        s += stem(px, my + 5 * k, px, py) + [0, 120, 240].map((a) => lf(px, py, a - 90, .36 * k, "#8fb06a")).join(""); });
    }
    return s;
  }
  function herbarium(M) {
    const T = M.herbTop, F = herbFloorY(M), B = T + HERB, D = F - 118, R = rnd(2027); let s = "";
    // the glass wall: pale bays with round-arched heads, soft foliage far behind (no outlines: the far layer)
    s += `<rect x="0" y="${T}" width="${W}" height="${HERB}" fill="${HS.glass}"/>`;
    for (let k = 0; k < 26; k++) { const x = R() * W, y = T + 50 + R() * (D - T - 30), col = HS.mist[k % 2];
      for (let j = 0; j < 4; j++) s += backLeaf(x + (R() - .5) * 20, y + 40, -90 + (R() - .5) * 120, 34 + R() * 30, 9 + R() * 5, col); }
    let g = ""; for (let x = 0; x <= W; x += 65) g += `M${x},${T + 10} V${D} `;
    for (let x = 0; x < W; x += 65) g += `M${x},${T + 96} A32.5,32.5 0 0 1 ${x + 65},${T + 96} M${x + 32.5},${T + 64} V${D} `;
    g += `M0,${T + 250} H${W} `;
    s += `<path d="${g}" fill="none" stroke="#f4f7ec" stroke-width="4" opacity=".5"/><path d="${g}" fill="none" stroke="${IRON}" stroke-width="1.3" opacity=".3"/>`;
    // the lamp's warm pool on the wall behind the desk (flat, soft; it breathes: .cv-hglow)
    s += `<g class="cv-hglow"><path d="M340,${F - 121} L364,${F - 121} L384,${F - 85} L310,${F - 85} Z" fill="${HS.light}" opacity=".8"/></g>`;
    // the dado: dressed stone in staggered courses, a coping stone along its top, moss in the joints
    s += `<rect x="-6" y="${D}" width="${W + 12}" height="${F - D}" fill="${HS.stone}" ${S(2)}/>`;
    for (let r = 0, y = D + 12; y < F; r++, y += 27) for (let x = -20 + (r % 2) * 30; x < W; ) { const w = 52 + R() * 14;
      s += `<rect x="${n1(x + 1.5)}" y="${n1(y + 1.5)}" width="${n1(w - 3)}" height="${Math.min(24, F - y - 1)}" rx="4" fill="${R() < .5 ? HS.stone : HS.stone2}" ${S(1.5)}/>`; x += w; }
    s += `<rect x="-6" y="${D - 4}" width="${W + 12}" height="14" rx="4" fill="${HS.cope}" ${S(2)}/><path d="M6,${D + 1} H${W - 6}" stroke="#eee8dc" stroke-width="2.4" stroke-linecap="round"/>`;
    [[30, D - 3, 34], [132, D - 3, 22], [262, D - 3, 30], [360, D - 3, 26], [70, D + 38, 18], [320, D + 66, 16]].forEach(([x, y, w]) => { s += mossClump(x, y, w, R); });
    // the floor: flagstones, a little moss between them
    s += `<rect x="0" y="${F}" width="${W}" height="${B - F}" fill="#dccbaa"/>`;
    [[F + 2, 20], [F + 22, 22]].forEach(([yy, h], r) => { for (let x = -14 - r * 26; x < W; ) { const w = 46 + R() * 30;
      s += `<rect x="${n1(x + 2)}" y="${n1(yy + 1)}" width="${n1(w - 4)}" height="${h - 3}" rx="5" fill="${R() < .5 ? "#e6d6b6" : "#d9c6a2"}" ${S(1.8)}/>`; x += w; } });
    s += `<path d="M0,${F} H${W}" ${S(2.6)}/>`;
    // the riveted iron beam under the stone floor above, with a bracket at each bay
    let br = ""; for (let x = 65; x < W; x += 65) br += `<path d="M${x - 14},${T + 12} Q${x},${T + 12} ${x},${T + 28} Q${x},${T + 12} ${x + 14},${T + 12} Z" fill="${IRON}" ${S(1.6)}/>`;
    s += br + `<rect x="-4" y="${T}" width="${W + 8}" height="13" fill="${IRON}" ${S(2.4)}/>` + [0, 1, 2, 3, 4, 5, 6].map((i) => `<circle cx="${30 + i * 55}" cy="${T + 6.5}" r="2" fill="${BRASS}"/>`).join("");
    // the iron columns at the walls, climbers round them
    [6, W - 6].forEach((x, k) => { s += `<rect x="${x - 6}" y="${T + 12}" width="12" height="${F - T - 12}" fill="${IRON}" ${S(2.2)}/><path d="M${x - 2},${T + 16} V${F - 4}" stroke="${IRON2}" stroke-width="2" opacity=".9"/>`;
      let v = `M${x},${F}`, lv = ""; for (let y = F, j = 0; y > T + 60; y -= 34, j++) { v += ` q${j % 2 ? 12 : -12},-17 0,-34`; if (j % 2 === 0) lv += vineLeaf(x + (k ? -7 : 7), y - 12, k ? -40 : 40); }
      s += `<path d="${v}" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><path d="${v}" fill="none" stroke="#5f8a46" stroke-width="2.4" stroke-linecap="round"/>${lv}`; });
    // the room's name: a brass plaque hung on two chains from the beam
    { const w = 196, x0 = W / 2 - w / 2, y = T + 30, n = window.MUSEUM_CLOVERS ? MUSEUM_CLOVERS.count().got : 0;
      s += `<path d="M${x0 + 24},${T + 13} V${y} M${x0 + w - 24},${T + 13} V${y}" stroke="${INK}" stroke-width="2.6" stroke-dasharray="3 2.4"/>`;
      s += `<rect x="${x0}" y="${y + 2}" width="${w}" height="40" rx="7" fill="${INK}"/><rect x="${x0}" y="${y}" width="${w}" height="40" rx="7" fill="${BRASS}" ${S(2)}/><rect x="${x0 + 4}" y="${y + 4}" width="${w - 8}" height="32" rx="4.5" fill="none" stroke="#cf9f45" stroke-width="1.2"/>`;
      s += `<text x="${W / 2}" y="${y + 18}" font-size="13.5" font-weight="900" fill="${INK}" text-anchor="middle" letter-spacing="1.6">THE HERBARIUM</text><text x="${W / 2}" y="${y + 32}" font-size="9.5" font-weight="800" fill="#8a5f1c" text-anchor="middle" letter-spacing=".4">Pressed clovers · ${n} of 20</text>`;
      s += `<circle cx="${x0 + 10}" cy="${y + 20}" r="2" fill="${INK}"/><circle cx="${x0 + w - 10}" cy="${y + 20}" r="2" fill="${INK}"/>`; }
    // framed pressed clovers: two on the left wall, one on the right
    s += herbFrame(26, T + 124, 62, 78, 0) + herbFrame(32, T + 232, 50, 58, 2) + herbFrame(304, T + 122, 60, 72, 1);
    // ---- the potting bench (left): a back board with a little shelf, the top, a lower shelf, square legs
    { const x0 = 14, x1 = 104, top = F - 80;
      s += `<rect x="${x0 + 4}" y="${top - 30}" width="${x1 - x0 - 8}" height="30" fill="${HS.oak2}" ${S(2)}/><path d="M${x0 + 4},${top - 15} H${x1 - 4}" stroke="#946334" stroke-width="1.4"/>`;
      s += `<rect x="${x0 + 1}" y="${top - 34}" width="${x1 - x0 - 2}" height="6" rx="1.5" fill="${HS.oak3}" ${S(1.8)}/>`;
      s += HP("herb-bowl", { x: 36, y: top - 33, size: 30 }) + `<g transform="translate(76 ${top - 34})"><path d="M-7,0 L-8,-10 H8 L7,0 Z" fill="#c9774f" ${S(1.6)}/><rect x="-9.5" y="-13" width="19" height="4" rx="1.2" fill="#d98a5f" ${S(1.4)}/></g>`;
      [x0 + 6, x1 - 12].forEach((x) => { s += `<rect x="${x}" y="${top + 8}" width="8" height="${F - top - 6}" fill="${HS.oak2}" ${S(1.8)}/>`; });
      s += `<rect x="${x0 + 3}" y="${F - 24}" width="${x1 - x0 - 6}" height="6" rx="1.5" fill="${HS.oak}" ${S(1.8)}/>`;
      s += HP("seed-crate", { x: 40, y: F - 23, size: 42 }) + HP("watering-can", { x: 82, y: F - 23, size: 40 });
      s += `<rect x="${x0}" y="${top}" width="${x1 - x0}" height="10" rx="2" fill="${HS.oak}" ${S(2)}/><path d="M${x0 + 4},${top + 3.5} H${x1 - 4}" stroke="${HS.oak3}" stroke-width="2" stroke-linecap="round"/>`;
      // the flower press: two oak boards, the pressing sheets between, four brass bolts with wing nuts
      { const px = 22, pw = 40, pt = top - 16;
        s += `<rect x="${px}" y="${pt + 10}" width="${pw}" height="6" rx="1" fill="${HS.oak2}" ${S(1.6)}/><rect x="${px + 2}" y="${pt + 5}" width="${pw - 4}" height="5" fill="${HS.paper}" ${S(1.2)}/><path d="M${px + 4},${pt + 7.5} H${px + pw - 4}" stroke="#d8c8a4" stroke-width="1"/>`;
        s += `<path transform="translate(${px + pw - 2} ${pt + 8}) rotate(-20)" d="M0,0 C3,-3 7,-3 8,0 C7,3 3,3 0,0Z" fill="#8fb06a" ${S(1)}/>`;
        s += `<rect x="${px}" y="${pt}" width="${pw}" height="6" rx="1" fill="${HS.oak}" ${S(1.6)}/>`;
        [px + 5, px + pw - 5].forEach((bx) => { s += `<path d="M${bx},${pt + 14} V${pt - 5}" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/><path d="M${bx},${pt + 13} V${pt - 4}" stroke="${BRASS}" stroke-width="1.6"/><path d="M${bx - 5},${pt - 6} q2.5,-3 5,0 q2.5,-3 5,0 l-2,3 h-6 Z" fill="${BRASS}" ${S(1.2)}/>`; }); }
      // a ball of twine, its end trailing over the edge
      s += `<path d="M84,${top - 2} q8,6 6,14 q-2,6 3,12" fill="none" stroke="#b89a60" stroke-width="1.6" stroke-linecap="round"/><circle cx="80" cy="${top - 8}" r="8" fill="#e2cf9c" ${S(1.6)}/><path d="M74,${top - 12} q6,4 12,0 M73,${top - 7} q7,5 14,0 M76,${top - 2} q4,-6 8,-13" fill="none" stroke="#b89a60" stroke-width="1.2"/>`;
      s += `<path d="M96,${top} l5,-8 l2,1 l-4,7 Z" fill="#b9c3c2" ${S(1.2)}/>`; }
    // ---- the botanist's desk (right): walnut, a drawer with a brass pull, tapered legs; the lamp, the journal, the glass
    { const x0 = 284, x1 = 380, top = F - 84;
      [x0 + 5, x1 - 13].forEach((x) => { s += `<path d="M${x},${top + 20} H${x + 8} L${x + 6},${F} H${x + 2} Z" fill="${HS.walnut2}" ${S(1.8)}/>`; });
      s += `<rect x="${x0 + 3}" y="${top + 8}" width="${x1 - x0 - 6}" height="16" fill="${HS.walnut}" ${S(1.8)}/><rect x="${x0 + 14}" y="${top + 11}" width="${x1 - x0 - 28}" height="10" rx="1.5" fill="${HS.walnut3}" ${S(1.4)}/><rect x="${(x0 + x1) / 2 - 6}" y="${top + 14.5}" width="12" height="3.4" rx="1.6" fill="${BRASS}" ${S(1)}/>`;
      s += `<rect x="${x0}" y="${top}" width="${x1 - x0}" height="9" rx="2" fill="${HS.walnut3}" ${S(2)}/><path d="M${x0 + 4},${top + 3} H${x1 - 4}" stroke="#b07e58" stroke-width="2" stroke-linecap="round"/>`;
      // the warm pool the lamp throws on the desk top
      s += `<ellipse class="cv-hglow" cx="330" cy="${top + 1}" rx="40" ry="3.5" fill="${HS.light}" opacity=".85"/>`;
      // a short stack of books at the back
      s += HP("book", { x: 297, y: top + 1, size: 32, variant: 2 });
      // the open journal: two cream pages, lines, a pressed clover on the left page
      s += `<path d="M308,${top} L311,${top - 9} Q322,${top - 12} 333,${top - 9} Q344,${top - 12} 355,${top - 9} L358,${top} Q345,${top - 3} 333,${top} Q321,${top - 3} 308,${top} Z" fill="${HS.paper}" ${S(1.6)}/>`;
      s += `<path d="M333,${top - 9} V${top}" stroke="${INK}" stroke-width="1.2"/><path d="M338,${top - 7} h13 M338,${top - 4.5} h11" stroke="#b89a70" stroke-width="1"/>`;
      s += [45, 135, 225, 315].map((a) => `<path transform="translate(320 ${top - 5.5}) rotate(${a}) scale(.26)" d="M0 0 C2.2 -4.8 7.4 -9.6 11 -6 C12.6 -4 12 -1 10 0 C12 1 12.6 4 11 6 C7.4 9.6 2.2 4.8 0 0Z" fill="#86ad5a" stroke="${INK}" stroke-width="3.6"/>`).join("");
      // Lenteja's magnifying glass, lying on the right page: a brass ring, the pale lens, a turned wooden handle
      s += `<path d="M352,${top - 10} L364,${top - 19}" stroke="${INK}" stroke-width="5.4" stroke-linecap="round"/><path d="M352,${top - 10} L364,${top - 19}" stroke="${HS.walnut3}" stroke-width="3.2" stroke-linecap="round"/>`;
      s += `<circle cx="346" cy="${top - 6}" r="7" fill="#e4f0ec" stroke="${INK}" stroke-width="4.4"/><circle cx="346" cy="${top - 6}" r="7" fill="none" stroke="${BRASS}" stroke-width="2"/>`;
      // the brass desk lamp: a round foot, a swan-neck stem, a green banker's shade
      s += `<path d="M362,${top} C362,${top - 5} 376,${top - 5} 376,${top} Z" fill="${BRASS}" ${S(1.6)}/>`;
      s += `<path d="M369,${top - 3} C369,${top - 26} 366,${top - 40} 356,${top - 44}" fill="none" stroke="${INK}" stroke-width="4.6" stroke-linecap="round"/><path d="M369,${top - 3} C369,${top - 26} 366,${top - 40} 356,${top - 44}" fill="none" stroke="${BRASS}" stroke-width="2.4" stroke-linecap="round"/>`;
      s += `<path d="M338,${top - 38} Q346,${top - 52} 362,${top - 48} L366,${top - 38} Z" fill="#4f7a45" ${S(1.8)}/><path d="M342,${top - 42} Q348,${top - 49} 360,${top - 46}" stroke="#6e9a52" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
      s += `<path d="M338,${top - 38} H366" stroke="${BRASS}" stroke-width="2.2"/><path class="cv-hglow" d="M341,${top - 37} Q352,${top - 33} 363,${top - 37} Z" fill="${HS.light}" ${S(1)}/>`;
      // a fern in a pot under the desk
      s += HP("fern-pot", { x: 332, y: F + 2, size: 34 }); }
    return s;
  }
  // over the scene: the cabinet (a button), the clover pots at its feet and a strand of ivy that sway, the ivy on the beam
  function herbFront(M) {
    const T = M.herbTop, F = herbFloorY(M), CC = window.MUSEUM_CLOVERS; let s = "";
    const pot = (x) => { const y = F + 30; let c = `<g transform="translate(${x} ${y}) scale(1.45) translate(${-x} ${-y})"><g class="cv-hsway" style="transform-origin:${x}px ${y - 18}px">`;
      [[-11, -22, -30], [-6, -30, -12], [2, -35, 4], [9, -29, 20], [13, -21, 38], [-2, -24, -40], [5, -23, 34]].forEach(([dx, dy, a]) => { c += `<path d="M${x},${y - 18} Q${x + dx * .4},${y + dy * .5} ${x + dx},${y + dy}" fill="none" stroke="${INK}" stroke-width="1.5"/>` +
        [0, 120, 240].map((b) => `<path transform="translate(${x + dx} ${y + dy}) rotate(${a + b - 90}) scale(.34)" d="M0 0 C2.2 -4.8 7.4 -9.6 11 -6 C12.6 -4 12 -1 10 0 C12 1 12.6 4 11 6 C7.4 9.6 2.2 4.8 0 0Z" fill="${Math.abs(dx) > 6 ? "#7fa650" : "#8fb06a"}" stroke="${INK}" stroke-width="4"/>`).join(""); });
      [[-7, -37], [8, -39]].forEach(([dx, dy]) => { c += `<path d="M${x + dx * .5},${y - 20} Q${x + dx},${y + dy * .6} ${x + dx},${y + dy + 3}" fill="none" stroke="${INK}" stroke-width="1.3"/>`;
        [[0, 0], [-2.4, 1.4], [2.4, 1.4], [-1.4, -1.8], [1.6, -1.6]].forEach(([u, v]) => { c += `<circle cx="${n1(x + dx + u)}" cy="${n1(y + dy + v)}" r="2.2" fill="${u || v ? "#f4efe0" : "#ead9c0"}" ${S(.9)}/>`; }); });
      c += `</g>`;
      return c + `<path d="M${x - 13},${y - 18} H${x + 13} L${x + 10},${y} H${x - 10} Z" fill="#c9774f" ${S(1.6)}/><rect x="${x - 15}" y="${y - 22}" width="30" height="6" rx="2" fill="#d98a5f" ${S(1.4)}/><path d="M${x - 7},${y - 13} V${y - 3}" stroke="#b5643f" stroke-width="2" stroke-linecap="round"/></g>`; };
    // a botanist's field press on the floor: two slatted boards strapped round a thick wad of drying papers
    const press = (x, y) => { let p = `<rect x="${x}" y="${y - 20}" width="58" height="8" rx="1.5" fill="${HS.paper}" ${S(1.4)}/><path d="M${x + 3},${y - 17} H${x + 55} M${x + 3},${y - 14.5} H${x + 55}" stroke="#d8c8a4" stroke-width="1"/>`;
      p += `<rect x="${x - 3}" y="${y - 12}" width="64" height="9" rx="2" fill="${HS.oak2}" ${S(1.6)}/><rect x="${x - 3}" y="${y - 29}" width="64" height="9" rx="2" fill="${HS.oak}" ${S(1.6)}/><path d="M${x + 2},${y - 25} H${x + 56}" stroke="${HS.oak3}" stroke-width="1.6" stroke-linecap="round"/>`;
      [x + 12, x + 44].forEach((sx) => { p += `<rect x="${sx - 3.5}" y="${y - 31}" width="7" height="30" rx="1" fill="#8a5a3a" ${S(1.3)}/><rect x="${sx - 4.5}" y="${y - 27}" width="9" height="6" rx="1" fill="none" stroke="${BRASS}" stroke-width="1.6"/>`; });
      p += `<path transform="translate(${x + 58} ${y - 17}) rotate(-15)" d="M0,0 C3,-3 7,-3 8,0 C7,3 3,3 0,0Z" fill="#8fb06a" ${S(1)}/>`;
      return `<ellipse cx="${x + 29}" cy="${y}" rx="36" ry="3" fill="#5a3e2a" opacity=".15"/>` + p; };
    s += `<g class="cv-hsway2" style="transform-origin:46px ${T + 13}px">${HP("trailing-vine", { x: 46, y: T + 13 + 76, size: 76 })}</g>` + HP("trailing-vine", { x: 352, y: T + 13 + 60, size: 60 });
    // two long ivy strands from the beam, down beside the cabinet's arch (one sways)
    const strand = (x, len, k, cls) => { let v = `M${x},${T + 12}`, lv = ""; for (let y = T + 12, j = 0; y < T + 12 + len; y += 22, j++) { v += ` q${j % 2 ? 7 : -7},11 0,22`; lv += vineLeaf(x + (j % 2 ? -5 : 5) * k, y + 14, (j % 2 ? -1 : 1) * (130 + 20 * k)); }
      return `<g class="${cls}" style="transform-origin:${x}px ${T + 12}px"><path d="${v}" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/><path d="${v}" fill="none" stroke="#5f8a46" stroke-width="1.8" stroke-linecap="round"/>${lv}</g>`; };
    s += strand(98, 132, 1, "cv-hsway") + strand(293, 110, -1, "");
    // a wicker specimen basket by the desk, pressing papers standing up in it
    const basket = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="24" ry="3" fill="#5a3e2a" opacity=".15"/><rect x="${x - 10}" y="${y - 34}" width="14" height="20" fill="${HS.paper}" ${S(1.3)} transform="rotate(-8 ${x} ${y})"/><rect x="${x - 2}" y="${y - 38}" width="14" height="22" fill="#efe3c8" ${S(1.3)} transform="rotate(7 ${x} ${y})"/>` +
      `<path d="M${x - 20},${y - 20} H${x + 20} L${x + 16},${y} H${x - 16} Z" fill="#c9a46c" ${S(1.6)}/><path d="M${x - 18},${y - 13} H${x + 18} M${x - 17},${y - 6} H${x + 17}" stroke="#a8823a" stroke-width="1.3"/><path d="M${x - 10},${y - 19} L${x - 8},${y - 1} M${x},${y - 19} V${y - 1} M${x + 10},${y - 19} L${x + 8},${y - 1}" stroke="#a8823a" stroke-width="1.1"/><rect x="${x - 22}" y="${y - 23}" width="44" height="5" rx="2" fill="#dcbc84" ${S(1.4)}/>`;
    s += press(24, F + 40) + basket(352, F + 40) + pot(92) + pot(298);
    const svg = `<svg class="cv-hfg" viewBox="0 ${T} ${W} ${HERB}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="left:0;top:${pct(T, M.H)};width:100%" preserveAspectRatio="xMidYMin meet">${s}</svg>`;
    const cab = CC && CC.CASE ? `<button type="button" class="cv-toy cv-case" data-cabinet="1" aria-label="The Clover Cabinet, ${CC.count().got} of 20 rare clovers. Open it" style="left:${pct(W / 2 - 100, W)};top:${pct(F + 8 - 371, M.H)};width:${pct(200, W)}">${CC.CASE()}</button>` : "";
    // drawn after the cabinet: the pots stand in front of its feet
    return cab + svg;
  }
  // the pond's floor has a little brass plaque set in its stones: the way down to the Herbarium
  function herbSign(M) {
    const y = M.pondTop + M.pondH + 20, w = 150, x = W - w - 14;
    return `<button type="button" class="cv-toy cv-hsign" data-herb="1" aria-label="The Herbarium: the rare clovers, below. Scroll down" style="left:${pct(x, W)};top:${pct(y, M.H)};width:${pct(w, W)}"><svg viewBox="0 0 150 26" aria-hidden="true"><rect x="1" y="3" width="148" height="22" rx="6" fill="${INK}"/><rect x="1" y="1" width="148" height="22" rx="6" fill="${BRASS}" ${S(1.8)}/><rect x="4" y="4" width="142" height="16" rx="4" fill="none" stroke="#cf9f45" stroke-width="1"/>
      <text x="67" y="16" font-family='${FONT}' font-size="10" font-weight="900" fill="${INK}" text-anchor="middle" letter-spacing=".8">CLOVERS, BELOW</text><path class="cv-hdown" d="M124,9 l6,6 l6,-6" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
  }

  // ---------------- the seed spots (a plant not found yet) ----------------
  const STAKE = `<path d="M30,4 V34" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M30,4 V34" stroke="#c9a26a" stroke-width="2.2" stroke-linecap="round"/><rect x="23" y="2" width="16" height="10" rx="2.4" fill="#f6ead0" ${S(1.6)}/><path d="M26,7 h9" stroke="#b89a70" stroke-width="1.4" stroke-linecap="round"/>`;
  function seedArt(kind, ground, zone, i) {
    const heap = ground === "sand" ? ["#c9a46c", "#dcbc84"] : ground === "moss" ? ["#5f8a44", "#7da55a"] : ["#5e412e", "#7a5a40"];
    const sprout = `<path d="M20,30 C20,24 20,20 21,15" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/><path d="M20,30 C20,24 20,20 21,15" fill="none" stroke="#7fa65a" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M21,16 C16,10 10,12 9,14 C12,18 18,18 21,16Z M21,16 C24,9 31,9 32,11 C30,16 25,17 21,16Z" fill="#8fbf6a" ${S(1.4)}/>`;
    if (kind === "pond") return `<svg viewBox="0 0 44 30"><ellipse cx="22" cy="24" rx="19" ry="4.6" fill="none" stroke="#a9d1d3" stroke-width="2.2"/><ellipse cx="14" cy="23" rx="9" ry="3" fill="#6f9c5a" ${S(1.4)}/>
      <path d="M26,24 C26,18 27,14 27,10" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><path d="M26,24 C26,18 27,14 27,10" fill="none" stroke="#7fa65a" stroke-width="1.6"/><path d="M27,2 C31,6 31,10 27,12 C23,10 23,6 27,2Z" fill="#e7b9bd" ${S(1.4)}/></svg>`;
    if (kind === "hang") return `<svg viewBox="0 0 44 40"><path d="M22,0 L8,18 M22,0 L36,18" stroke="${INK}" stroke-width="1.6"/><path d="M6,18 H38 L34,32 Q22,38 10,32Z" fill="#c9a26a" ${S(1.8)}/><path d="M9,24 q4,-2 8,0 q4,-2 8,0 q4,-2 8,0 M10,29 q4,-2 8,0 q4,-2 8,0 q4,-2 8,0" fill="none" stroke="#a8823a" stroke-width="1.3"/>
      <path d="M8,18 Q22,14 36,18" fill="#6b4a34" ${S(1.4)}/><path d="M22,16 C21,12 22,10 23,8 M23,9 C20,5 16,6 16,8 C18,10 21,10 23,9Z" fill="#8fbf6a" stroke="${INK}" stroke-width="1.2"/></svg>`;
    // the shoot depends on the house: a fern's curled crozier on the floor, a broad pair of leaves in the understory,
    // a little spiny nub in the dry house, the plain seedling elsewhere; only some spots have a label stake
    const curl = `<path d="M20,30 C20,22 22,16 26,14 C31,12 32,19 27,20 C24,21 24,17 26,17" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/><path d="M20,30 C20,22 22,16 26,14 C31,12 32,19 27,20 C24,21 24,17 26,17" fill="none" stroke="#7fa65a" stroke-width="1.8" stroke-linecap="round"/><path d="M20,27 C15,24 12,25 11,27 C14,29 18,29 20,27Z" fill="#8fbf6a" ${S(1.3)}/>`;
    const broad = `<path d="M21,30 C21,25 21,22 21,19" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/><path d="M21,30 C21,25 21,22 21,19" fill="none" stroke="#7fa65a" stroke-width="1.8"/><path d="M21,20 C13,8 4,13 4,18 C9,22 16,23 21,20Z M21,20 C27,6 37,9 38,14 C34,20 27,22 21,20Z" fill="#79ad5c" ${S(1.4)}/><path d="M21,20 L9,16 M21,20 L33,12" stroke="${INK}" stroke-width=".9" opacity=".6"/>`;
    const nub = `<path d="M14,30 C13,20 16,16 21,16 C26,16 29,20 28,30Z" fill="#86b06a" ${S(1.5)}/><path d="M21,17 V30 M17,19 C16,23 16,27 17,30 M25,19 C26,23 26,27 25,30" fill="none" stroke="#6b9452" stroke-width="1.1"/><circle cx="21" cy="15.4" r="2.2" fill="#f2a5b0" ${S(1)}/>`;
        const ros = `<path d="M21,30 L13,18 L19,24 L21,12 L23,24 L29,18 Z" fill="#9cbf8a" ${S(1.4)}/><path d="M21,28 V16" stroke="#7fa06e" stroke-width="1.1"/>`;
    const peb = `<ellipse cx="13" cy="29" rx="5" ry="3.2" fill="#d8c4a0" ${S(1.3)}/><ellipse cx="30" cy="30" rx="4" ry="2.6" fill="#c9b48c" ${S(1.2)}/><path d="M21,30 C21,26 21,24 22,21" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/><path d="M21,30 C21,26 21,24 22,21" fill="none" stroke="#86b06a" stroke-width="1.5" stroke-linecap="round"/><path d="M22,22 C19,18 15,19 15,21 C17,23 20,23 22,22Z" fill="#8fbf6a" ${S(1.2)}/>`;
    const shoot = zone === "floor" ? (i % 2 ? curl : sprout) : zone === "under" ? (i % 2 ? broad : sprout) : zone === "dry" ? [nub, ros, peb][i % 3] : (i % 2 ? broad : sprout);
    return `<svg viewBox="0 0 44 40"><path d="M2,38 C6,29 14,26 22,26 C30,26 38,29 42,38Z" fill="${heap[0]}" ${S(1.8)}/><path d="M9,31 C14,28 30,28 35,31" fill="none" stroke="${heap[1]}" stroke-width="2.4" stroke-linecap="round"/>${shoot}${i % 5 === 0 ? STAKE : ""}</svg>`;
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
    const kind = sp.kind === "hang" ? "hang" : sp.kind === "pond" ? "pond" : "bed", w = kind === "pond" ? 42 : 40, ar = kind === "pond" ? 30 / 44 : 40 / 44;
    const ground = sp.kind === "perch" || sp.kind === "trunk" || sp.kind === "drape" ? "moss" : GROUND[sp.zone] || "loam";
    const top = kind === "hang" ? sp.top : (sp.kind === "drape" ? sp.limbTop : sp.foot) - w * ar + (kind === "pond" ? 6 : 3), cx = sp.kind === "trunk" ? sp.cx - (boxOf(it.id)[0] / 2 - 70) * K + 10 : sp.cx;
    const chain = kind === "hang" ? `<i class="cv-chain" aria-hidden="true" style="left:${pct(cx - 1.5, W)};top:${pct(sp.beam, H)};height:${pct(sp.top - sp.beam + 1, H)}"></i>` : "";
    // where it will grow: the plant's own shape as a faint shadow (a hint of what to look for), the seed in front
    const u = kind === "bed" ? roomUrl(it.id) : "";
    const sil = u ? `<img class="cv-sil${sp.zone === "dry" ? "" : " lt"}" src="${u}" alt="" aria-hidden="true" loading="lazy" decoding="async" style="left:${pct(sp.cx - sp.w / 2, W)};top:${pct(sp.foot - sp.h * sp.ff, H)};width:${pct(sp.w, W)}">` : "";
    return sil + chain + `<button type="button" class="cv-p cv-seed locked" data-i="${i}" aria-label="Not grown yet" style="left:${pct(cx - w / 2, W)};top:${pct(top, H)};width:${pct(w, W)}"><span class="mv">${seedArt(kind, ground, sp.zone, i)}</span><span class="hit"></span></button>`;
  }
  // the playthings: the watering can by the pond (it tips and sprinkles), the pond (ripples), the sun (it beams)
  const CAN = `<svg viewBox="-34 -30 64 40"><g class="cv-can-b"><path d="M-14,-2 L-30,-20" stroke="${INK}" stroke-width="5.4" stroke-linecap="round"/><path d="M-14,-2 L-30,-20" stroke="#7fa3a0" stroke-width="3" stroke-linecap="round"/><ellipse cx="-31" cy="-21" rx="3.4" ry="5" transform="rotate(-40 -31 -21)" fill="#94b6b2" ${S(1.6)}/>
    <path d="M-16,8 V-14 Q0,-20 16,-14 V8 Z" fill="#7fa3a0" ${S(2.2)}/><path d="M-16,-6 Q0,-11 16,-6" fill="none" stroke="#6a8e8b" stroke-width="1.6"/><path d="M-8,-17 Q2,-30 12,-16" fill="none" ${S(3.4)}/><path d="M-8,-17 Q2,-30 12,-16" fill="none" stroke="#94b6b2" stroke-width="1.6"/><rect x="-16" y="6" width="32" height="4" rx="1.5" fill="#6a8e8b" ${S(1.6)}/></g></svg>`;
  function toys(M) {
    const x = 352, y = M.pondTop + M.pondH - 18;
    // the Clover Cabinet (2027-01-02): Clover Journal's rare clovers, in the Herbarium below the pond's stone floor; a brass
    // plaque in the floor points the way down
    const herb = window.MUSEUM_CLOVERS ? herbSign(M) + herbFront(M) : "";
    return herb + `<button type="button" class="cv-toy cv-can" data-cv="can" aria-label="The watering can" style="left:${pct(x - 26, W)};top:${pct(y - 30, M.H)};width:${pct(52, W)}">${CAN}</button>`;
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
    html += front(M, { counts: c, collection: coll, lily: list.some((it) => it.id === "waterlily" && it.found) }) + toys(M);
    // the empty room's welcome card sits over the open water at the front of the pond (clear of the trunk, the waterfall,
    // the fountain and every seed spot), and its button opens one of the plant games (a different one each day)
    if (list.length && !list.some((it) => it.found)) { const g = GAMES[Math.floor(Date.now() / 864e5) % GAMES.length], names = GAMES.map((q) => q[0]);
      html += `<div class="mu-welcome cv-welcome" style="left:${pct(22, W)};top:${pct(M.pondTop + 172, M.H)};width:${pct(290, W)}"><b>No plants here yet</b><span>Every plant you grow in ${esc(names.slice(0, -1).join(", "))} or ${esc(names[names.length - 1])} comes to live in this glasshouse.</span><a href="../${g[1]}/">Play ${esc(g[0])}${api.ICON.next}</a></div>`; }
    if (!list.length) html += `<p class="mu-welcome cv-welcome" style="left:${pct(45, W)};top:${pct(M.herbTop - 420, M.H)};width:${pct(300, W)}"><b>The plants are on their way</b><span>Just a moment.</span></p>`;
    sc.style.removeProperty("--ar");
    sc.style.setProperty("--cvh", M.H / W);
    sc.innerHTML = html;
    sc.setAttribute("aria-label", `The Conservatory: a glasshouse garden from the water garden up to the glass dome. ${list.length} plants ${coll ? "on show" : `, ${list.filter((it) => it.found).length} grown`}.`);
    $("mu-hint").innerHTML = `Tap a plant for its plaque.<span class="bt-links"><span class="cv-try">Try the fountain, the pond, the can and the sun.</span><a class="mu-dig" href="#conservatory/all">The plant book${api.ICON.next}</a>${window.MUSEUM_CLOVERS ? `<a class="mu-dig" href="#conservatory" data-cabinet="1">The Clover Cabinet${api.ICON.next}</a>` : ""}</span>`;
    $("mu-chips").innerHTML = ZONES.map((z, i) => `<button type="button" class="mu-chip${i ? "" : " on"}" data-sec="${i}">${esc(z.name)}</button>`).join("");
    $("mu-chips").setAttribute("aria-label", "The Conservatory's levels, from the pond up");
    const more = $("mu-more"); more.innerHTML = `<i aria-hidden="true"></i>Scroll up for more<i aria-hidden="true"></i>`; more.classList.add("bt-up");
    more.hidden = api.isTried("conservatory", "climb");
    room.onScroll = () => onScroll();
    addEventListener("scroll", room.onScroll, { passive: true }); addEventListener("resize", room.onScroll);
    api.tried("conservatory", "visit");
  }
  // the pond's home: its stone floor at the foot of the screen, the top of the Herbarium (its beam, its name plaque) peeking below
  const homeY = () => { const [b, k] = scale(); return Math.max(0, b.top + scrollY + (room.M.herbTop + 150) * k - innerHeight); };
  // the Herbarium: the scene's foot (its floor) at the foot of the screen
  const herbY = () => { const [b, k] = scale(); return Math.max(0, b.top + scrollY + room.M.H * k - innerHeight + 8); };
  let deep = /[?&]cabinet=1/.test(location.search);   // the game's journal link: open at the Herbarium, once
  function home() { if (!room) return; const d = deep && !!window.MUSEUM_CLOVERS; deep = false; window.scrollTo(0, d ? herbY() : homeY()); if (d) room.opened = true; onScroll(); }
  function toHerb() { if (!room) return; window.scrollTo({ top: herbY(), behavior: calm() ? "auto" : "smooth" }); }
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
    const hy = homeY(), atHome = scrollY >= hy - 8;
    if (scrollY < hy - 40 && room.opened && !room.api.isTried("conservatory", "climb")) { room.api.tried("conservatory", "climb"); $("mu-more").hidden = true; }
    if (atHome) room.opened = true;
    if (scrollY < 60 || scrollY > hy + 60) $("mu-more").hidden = true;   // "scroll up" never over the Herbarium
    else if (!room.api.isTried("conservatory", "climb")) $("mu-more").hidden = false;
    const [b, k] = scale(), bar = chips.getBoundingClientRect().bottom, mid = (bar + innerHeight) / 2, sy = (mid - b.top) / k;
    room.sc.classList.toggle("cv-off", b.top + (room.M.pondTop - 700) * k > innerHeight);   // the water out of sight: it rests
    let on = 0; room.M.zones.forEach((z, i) => { if (sy >= z.y0 && sy < z.y1) on = i; });
    if (sy < room.M.zones[ZONES.length - 1].y0) on = ZONES.length - 1;   // the dome: the top level's chip
    if (sy >= room.M.zones[0].y1) on = 0;
    chips.querySelectorAll(".mu-chip").forEach((el, i) => { el.classList.toggle("on", i === on); if (i === on) el.setAttribute("aria-current", "true"); else el.removeAttribute("aria-current"); });
  }
  // a level lands with its floor at the bottom of the screen (the pond: the very bottom; the canopy: the very top)
  function jump(i) {
    const z = room && room.M.zones[i]; if (!z) return;
    const [b, k] = scale(), de = document.documentElement;
    const y = i === 0 ? homeY() : i === ZONES.length - 1 ? 0 : b.top + scrollY + z.y1 * k - innerHeight + 20;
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
  const JDROP = `<svg viewBox="-4 -6 8 11"><path d="M0,-5 C2.6,-1 3,1 3,2 A3,3 0 0 1 -3,2 C-3,1 -2.6,-1 0,-5Z" fill="${FW.w1}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/></svg>`;
  // the tapped fountain's plume: a tall column of water out of the lotus, opening into a crown that falls back over itself
  const BURST = (() => { let d = "M0,0 V-78 "; [[-1, 11, 12], [-1, 25, 33], [1, 14, 17], [1, 22, 26], [-1, 4, 5], [1, 6, 9]].forEach(([k, dx, dy]) => { d += `M0,-78 C${k * dx * .3},-88 ${k * dx * .9},-87 ${k * dx},${-78 + dy} `; });
    return `<svg viewBox="-30 -92 60 94" overflow="visible"><path d="${d}" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${FW.w1}" stroke-width="3.4" stroke-linecap="round"/><path d="M0,-8 V-70" stroke="${FW.w2}" stroke-width="1.2" stroke-linecap="round" stroke-dasharray="6 9"/></svg>`; })();
  const SPARK = `<svg viewBox="-6 -6 12 12"><path d="M0,-5.5 Q1.3,-1.3 5.5,0 Q1.3,1.3 0,5.5 Q-1.3,1.3 -5.5,0 Q-1.3,-1.3 0,-5.5Z" fill="#fff6c8" stroke="${INK}" stroke-width=".9" stroke-linejoin="round"/></svg>`;
  function flash(el, c, ms) { el.classList.remove(c); void el.getBoundingClientRect(); el.classList.add(c); later(ms, () => el.classList.remove(c)); }
  function play(what, x, y) {
    const r = room, still = calm();
    if (what === "pond") { if (!ready("pond", 350)) return; r.api.tried("conservatory", "t-pond"); snd("plip"); [0, 1, 2].forEach((j) => { if (!still || !j) bit("bt-ring", x, y, 40, RING, 1800, `animation-delay:${j * .28}s`); }); }
    else if (what === "can") { if (!ready("can", 1600)) return; r.api.tried("conservatory", "t-can"); snd("shloop"); const el = r.sc.querySelector(".cv-can"); if (el) flash(el, "go", 1500);
      if (!still) for (let j = 0; j < 5; j++) bit("cv-drop", x - 40 - j * 5, y - 6, 7, DROP, 1700, `animation-delay:${(.35 + j * .1).toFixed(2)}s;--dx:${-4 - j * 2}px`); }
    else if (what === "fountain") { if (!ready("fountain", 1400)) return; r.api.tried("conservatory", "t-fountain"); snd("plip"); const y0 = r.M.pondTop + FOUNT.d;
      // the big spray: a tall plume shoots up out of the lotus and settles, drops fly out in a wide fan and fall into the
      // basin and the pond, and rings spread round it
      if (!still) { bit("cv-burst", FOUNT.x, y0 - 112, 60, BURST, 1400);
        for (let j = 0; j < 12; j++) { const t = (j - 5.5) / 5.5; bit("cv-jet", FOUNT.x + t * 6, y0 - 118, j % 3 ? 6 : 8, JDROP, 1600, `animation-delay:${(.12 + (j % 4) * .08).toFixed(2)}s;--dx:${n1(t * 58)}px;--up:${n1(46 - 22 * Math.abs(t))}px`); } }
      [0, 1, 2].forEach((j) => { if (!still || !j) bit("bt-ring", FOUNT.x + [-64, 64, 0][j], y0 + [8, 8, 24][j], 44, RING, 1900, `animation-delay:${.55 + j * .18}s`); }); }
    else if (what === "sun") { if (!ready("sun", 1500)) return; r.api.tried("conservatory", "t-sun"); snd("twinkle"); const el = r.sc.querySelector("svg.cv-bg .cv-sun"); if (el) flash(el, "go", 1300);
      if (!still) for (let j = 0; j < 6; j++) bit("cv-spark", 338 + Math.cos(j) * 46, 58 + Math.sin(j) * 40 + 10, 14, SPARK, 1500, `animation-delay:${(j * .12).toFixed(2)}s`); }
  }
  function region(x, y) {
    const M = room.M;
    if (Math.hypot(x - 338, y - 58) < 40) return "sun";
    if (Math.abs(x - FOUNT.x) < 50 && y > M.pondTop + FOUNT.d - 126 && y < M.pondTop + FOUNT.d + 10) return "fountain";
    if (y > M.pondTop + 22 && y < M.pondTop + M.pondH - 6 && x > 20 && x < W - 20) return "pond";
    return null;
  }
  function click(e, el) {
    if (!room) return false;
    if (el.closest("#mu-all") || el.closest("#mu-mark") || el.closest("#mu-snd")) return false;
    if (el.closest("[data-cabinet]") && window.MUSEUM_CLOVERS) { e.preventDefault(); snd("tap"); window.MUSEUM_CLOVERS.open(); return true; }
    if (el.closest("[data-herb]")) { snd("tap"); toHerb(); return true; }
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
  // a zone's name for the plaque's chip ("Water garden", "Forest floor", ...)
  const zoneName = (id) => { const z = ZONES.find((q) => q.id === id); return z ? z.sign.charAt(0) + z.sign.slice(1).toLowerCase() : ""; };
  window.MUSEUM_CONS = { draw, home, stop, click, art, thumb, zoneName, ZONES, ORDER, measure, get on() { return !!room; } };
})();
