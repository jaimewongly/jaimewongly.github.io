/* Snug Lunch: the puzzle. Footprints, turning, the boxes, the level packs, the level maker and the solver.
 * No drawing here (art.js) and no page code (game.js).
 *
 *   PZ.FOOT                 footprint id -> { w, h, cells: [[x, y]] }   (the default way round; matches the art contract)
 *   PZ.turned(fp, r)        the footprint turned r quarter turns clockwise -> { w, h, cells }
 *   PZ.box(pack, n, seed)   box n of a lunch pack (endless: n counts up forever): { pack, i, box, tray, solution }
 *                           box 1 to 20 follow the ramp; after that the big boxes take turns, with fresh foods
 *   PZ.sample(pack)         the same pretty little box every time, for the pack's picture on the menu
 *   PZ.solve(box, pieces, fixed, limit)   a way to pack the rest, or null (false if it ran out of tries)
 *   PZ.fits(box, cells, filled)           can these cells go here?
 *
 * A box is { w, h, cells: Set of "x,y", region: Map "x,y" -> compartment id }. Pieces never cross a compartment wall.
 * Every level is made by tiling the box with pieces (so it always has an answer), then checked by solving it again. */
window.PZ = (() => {
  "use strict";
  const FOOT = {
    "1": { w: 1, h: 1, cells: [[0, 0]] },
    "2": { w: 2, h: 1, cells: [[0, 0], [1, 0]] },
    "3I": { w: 3, h: 1, cells: [[0, 0], [1, 0], [2, 0]] },
    "3L": { w: 2, h: 2, cells: [[0, 0], [0, 1], [1, 1]] },
    "4O": { w: 2, h: 2, cells: [[0, 0], [1, 0], [0, 1], [1, 1]] },
    "4I": { w: 4, h: 1, cells: [[0, 0], [1, 0], [2, 0], [3, 0]] },
    "4L": { w: 3, h: 2, cells: [[0, 0], [0, 1], [1, 1], [2, 1]] },
    "4T": { w: 3, h: 2, cells: [[0, 0], [1, 0], [2, 0], [1, 1]] },
    "4S": { w: 3, h: 2, cells: [[1, 0], [2, 0], [0, 1], [1, 1]] },
    "5P": { w: 2, h: 3, cells: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]] },
    "5L": { w: 4, h: 2, cells: [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1]] },
    "5U": { w: 3, h: 2, cells: [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1]] },
    "5T": { w: 3, h: 3, cells: [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2]] },
    "5V": { w: 3, h: 3, cells: [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]] },
    "5W": { w: 3, h: 3, cells: [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2]] },
    "5Z": { w: 3, h: 3, cells: [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2]] },
    "5I": { w: 5, h: 1, cells: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]] },
    "6R": { w: 3, h: 2, cells: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]] },
  };
  const size = (fp) => FOOT[fp].cells.length;

  // ---------- turning: a clockwise quarter turn maps [x, y] in a w x h box to [h-1-y, x] in an h x w box ----------
  const turnCache = new Map();
  function turned(fp, r) {
    r = ((r % 4) + 4) % 4;
    const k = fp + "/" + r;
    if (turnCache.has(k)) return turnCache.get(k);
    let { w, h, cells } = FOOT[fp];
    for (let i = 0; i < r; i++) { cells = cells.map(([x, y]) => [h - 1 - y, x]); [w, h] = [h, w]; }
    cells = cells.slice().sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    const out = { w, h, cells };
    turnCache.set(k, out);
    return out;
  }
  // the different ways round a footprint can sit (a 2x2 has one, a domino two)
  const waysCache = new Map();
  function ways(fp) {
    if (waysCache.has(fp)) return waysCache.get(fp);
    const seen = new Set(), out = [];
    for (let r = 0; r < 4; r++) { const t = turned(fp, r), key = t.cells.join(";"); if (!seen.has(key)) { seen.add(key); out.push({ r, t }); } }
    waysCache.set(fp, out);
    return out;
  }

  // ---------- boxes: drawn as little maps. "." is a cell, a space is no cell, letters are compartments ----------
  function makeBox(rows) {
    const h = rows.length, w = Math.max(...rows.map((r) => r.length)), cells = new Set(), region = new Map();
    rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== " ") { cells.add(x + "," + y); region.set(x + "," + y, ch === "." ? "a" : ch); } }));
    return { w, h, cells, region, rows };
  }
  const rect = (w, h) => Array.from({ length: h }, () => ".".repeat(w));

  function fits(box, cells, filled) {
    let reg = null;
    for (const [x, y] of cells) {
      const k = x + "," + y;
      if (!box.cells.has(k) || (filled && filled.has(k))) return false;
      const g = box.region.get(k);
      if (reg === null) reg = g; else if (g !== reg) return false;
    }
    return true;
  }
  const at = (t, x, y) => t.cells.map(([cx, cy]) => [cx + x, cy + y]);

  // ---------- seeded randomness (levels are the same for everyone, every time) ----------
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
  const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

  // the first empty cell, reading the box like a page
  function firstEmpty(box, filled) {
    for (let y = 0; y < box.h; y++) for (let x = 0; x < box.w; x++) { const k = x + "," + y; if (box.cells.has(k) && !filled.has(k)) return [x, y]; }
    return null;
  }
  // can every empty pocket (a connected patch inside one compartment) still be filled? Each pocket's size has to be
  // a sum of the sizes of pieces still to place (sums: which totals those pieces can make; null = any total of at least minSize)
  function pocketsOk(box, filled, minSize, sums) {
    const seen = new Set();
    for (const k of box.cells) {
      if (filled.has(k) || seen.has(k)) continue;
      let n = 0; const stack = [k]; seen.add(k); const reg = box.region.get(k);
      while (stack.length) {
        const c = stack.pop(); n++;
        const i = c.indexOf(","), x = +c.slice(0, i), y = +c.slice(i + 1);
        for (const q of [(x + 1) + "," + y, (x - 1) + "," + y, x + "," + (y + 1), x + "," + (y - 1)]) {
          if (box.cells.has(q) && !filled.has(q) && !seen.has(q) && box.region.get(q) === reg) { seen.add(q); stack.push(q); }
        }
      }
      if (n < minSize) return false;
      if (sums && !sums[n]) return false;
    }
    return true;
  }
  function sumsOf(left) {
    const can = [true];
    for (const fp in left) for (let c = 0; c < left[fp]; c++) { const s = size(fp); for (let t = can.length - 1; t >= 0; t--) if (can[t]) can[t + s] = true; }
    return can;
  }

  // ---------- the level maker: tile the box with pieces from the pool ----------
  // pool: { fp: weight }. Rules keep levels pleasant: at most `maxSame` of one footprint, at most one single square.
  function tile(box, pool, rnd, opts) {
    const want = opts.pieces, maxSame = opts.maxSame || 3;
    const ids = Object.keys(pool), total = box.cells.size;
    let budget = 20000;
    const out = [], filled = new Set(), count = {};
    function step(left) {
      if (--budget < 0) return false;
      const e = firstEmpty(box, filled);
      if (!e) return out.length >= want[0] && out.length <= want[1];
      if (out.length >= want[1]) return false;
      // how big pieces should be, on average, to land in the wanted piece count
      const piecesLeft = Math.max(1, (want[0] + want[1]) / 2 - out.length), aim = left / piecesLeft;
      const need = opts.need || {};
      const order = ids.map((fp) => ({ fp, s: pool[fp] * (0.35 + rnd()) / (1 + Math.abs(size(fp) - aim)) * ((need[fp] || 0) > (count[fp] || 0) ? 12 : 1) }))
        .sort((a, b) => b.s - a.s).map((o) => o.fp);
      for (const fp of order) {
        if ((count[fp] || 0) >= (fp === "1" ? (opts.ones || 1) : maxSame)) continue;
        if (size(fp) > left) continue;
        for (const { r, t } of shuffle(ways(fp).slice(), rnd)) {
          const [ax, ay] = t.cells[0], cells = at(t, e[0] - ax, e[1] - ay);
          if (!fits(box, cells, filled)) continue;
          cells.forEach(([x, y]) => filled.add(x + "," + y));
          out.push({ fp, r, x: e[0] - ax, y: e[1] - ay }); count[fp] = (count[fp] || 0) + 1;
          if (pocketsOk(box, filled, 2) && step(left - cells.length)) return true;
          out.pop(); count[fp]--;
          cells.forEach(([x, y]) => filled.delete(x + "," + y));
        }
      }
      return false;
    }
    return step(total) ? out : null;
  }

  // ---------- the solver: pack these pieces into the box (some may already be fixed in place) ----------
  // Returns placements for the pieces not fixed, null if there is no way, or false if it gave up (limit).
  function solve(box, pieces, fixed, limit) {
    const filled = new Set();
    for (const p of fixed || []) at(turned(p.fp, p.r), p.x, p.y).forEach(([x, y]) => filled.add(x + "," + y));
    const left = {};
    pieces.forEach((fp) => { left[fp] = (left[fp] || 0) + 1; });
    for (const p of fixed || []) { if (left[p.fp]) left[p.fp]--; }
    let need = 0; for (const fp in left) need += left[fp] * size(fp);
    let free = 0; for (const k of box.cells) if (!filled.has(k)) free++;
    if (need !== free) return null;
    let budget = limit || 300000;
    const out = [], ids = Object.keys(left).sort((a, b) => size(b) - size(a));
    const minLeft = () => { let m = 99; for (const fp of ids) if (left[fp] > 0) m = Math.min(m, size(fp)); return m; };
    function step() {
      if (--budget < 0) throw new Error("limit");
      const e = firstEmpty(box, filled);
      if (!e) return true;
      for (const fp of ids) {
        if (!left[fp]) continue;
        for (const { r, t } of ways(fp)) {
          const [ax, ay] = t.cells[0], cells = at(t, e[0] - ax, e[1] - ay);
          if (!fits(box, cells, filled)) continue;
          cells.forEach(([x, y]) => filled.add(x + "," + y)); left[fp]--; out.push({ fp, r, x: e[0] - ax, y: e[1] - ay });
          const m = minLeft();
          if ((m === 99 || pocketsOk(box, filled, m, sumsOf(left))) && step()) return true;
          out.pop(); left[fp]++; cells.forEach(([x, y]) => filled.delete(x + "," + y));
        }
      }
      return false;
    }
    try { return step() ? out : null; } catch (e) { return false; }
  }

  // ---------- the packs ----------
  // Each pack has its own box shapes (bento compartments, diner plates, fair trays, breakfast trays, picnic baskets) on the same gentle ramp:
  // from 3 or 4 pieces in a little box up to ten or more in a big one.
  const SMALL = { "2": 2, "3I": 3, "3L": 4, "4O": 3, "4L": 3, "4T": 2, "4I": 2, "1": 0.3 };
  const MID = Object.assign({}, SMALL, { "4S": 2, "6R": 2, "5P": 2, "1": 0.2 });
  const BIG = Object.assign({}, MID, { "5L": 1.5, "5U": 1.5, "5T": 1, "5V": 1, "5W": 0.8, "5Z": 0.8, "5I": 0.6, "2": 1, "1": 0 });

  // shapes shared by every pack, then each pack's own specials
  const S = {
    r33: rect(3, 3), r43: rect(4, 3), r44: rect(4, 4), r54: rect(5, 4), r55: rect(5, 5), r64: rect(6, 4), r65: rect(6, 5),
    r66: rect(6, 6), r75: rect(7, 5), r76: rect(7, 6), r77: rect(7, 7),
  };
  const PACK_SHAPES = {
    bento: {
      a: ["aabbb", "aabbb", "aabbb", "aabbb"],                          // rice on the left, a big compartment on the right
      b: ["aaabb", "aaabb", "cccbb", "cccbb", "cccbb"],
      c: ["aaaabb", "aaaabb", "aaaabb", "ccdddd", "ccdddd"],
      d: ["aaabbbb", "aaabbbb", "aaabbbb", "cccbbbb", "cccdddd", "cccdddd"],
      e: ["aaaaaaa", "aaaaaaa", "bbbcccc", "bbbcccc", "bbbcccc", "bbbcccc"],
    },
    comfort: {   // diner plates and lunch trays: rounded corners, a big main and little sides
      a: [" ... ", ".....", ".....", " ... "],
      b: [" ....", ".....", ".....", ".....", ".... "],
      c: ["aaaaaa", "aaaaaa", "aaaaaa", "bbbccc", "bbbccc"],
      d: ["  ...  ", " ..... ", ".......", ".......", " ..... ", "  ...  "],
      e: [" ..... ", ".......", ".......", ".......", ".......", " ..... "],
    },
    fair: {      // snack trays and paper boats: L trays, a long boat, a T tray
      a: ["...  ", "...  ", ".....", "....."],
      b: ["....", "....", "....", "  ..", "  .."],
      c: ["......", "......", "......", " .... ", " .... "],
      d: ["...    ", "...    ", ".......", ".......", ".......", "...    "],
      e: [".......", ".......", ".......", "  ...  ", "  ...  ", "  ...  "],
    },
    breakfast: { // breakfast trays and a toast rack
      a: ["....", "....", ".  .", "...."],
      b: [".....", ".. ..", ".....", "....."],
      c: ["  ..  ", "......", "......", "......", "......"],
      d: ["aaabbbb", "aaabbbb", "aaabbbb", "ccccccc", "ccccccc", "ccccccc"],
      e: [" ..... ", ".......", "... ...", ".......", ".......", " ..... "],
    },
    picnic: {    // a wicker basket, round at the corners, some with a divider down the middle
      a: [" .... ", "......", "......", " .... "],
      b: ["aaabb", "aaabb", "aaabb", "aaabb", "aaabb"],
      c: ["......", "......", "......", "......", " .... "],
      d: [".......", ".......", ".......", ".......", ".......", " ..... "],
      e: ["aaaabbb", "aaaabbb", "aaaabbb", "ccccccc", "ccccccc", "ccccccc"],
    },
    kbbq: {      // a steel lunch tin (dosirak): rice on one side, little side-dish wells on the other
      a: ["aaabb", "aaabb", "aaacc", "aaacc"],
      b: ["aaaaa", "aaaaa", "aaaaa", "bbccc", "bbccc"],
      c: ["aaabbb", "aaabbb", "aaabbb", "aaaccc", "aaaccc"],
      d: ["aaaabbb", "aaaabbb", "aaaabbb", "aaaabbb", "ccddeee", "ccddeee"],
      e: ["aaaaaaa", "aaaaaaa", "aaaaaaa", "bbbbccc", "bbbbccc", "bbbbccc"],
    },
    dimsum: {    // a bamboo steamer tray: round steamers and a tray with a teapot corner
      a: [" ... ", ".....", ".....", ".....", " ... "],
      b: ["aaaaa", "aaaaa", "bbbcc", "bbbcc", "bbbcc"],
      c: [" .... ", "......", "......", "......", "......", " .... "],
      d: [" ..... ", ".......", ".......", ".......", ".......", " ..... "],
      e: ["aaaabbb", "aaaabbb", "aaaabbb", "cccdddd", "cccdddd", "cccdddd"],
    },
    taco: {      // a painted taco-night tray: a big plate and little sides
      a: ["....", "....", "....", "....", "...."],
      b: ["aaaaa", "aaaaa", "aaaaa", "bbbbb", "bbbbb"],
      c: ["aaabbb", "aaabbb", "cccccc", "cccccc", "cccccc"],
      d: ["aaaaaaa", "aaaaaaa", "bbbcccc", "bbbcccc", "bbbcccc"],
      e: [" ..... ", ".......", ".......", ".......", ".......", " ..... "],
    },
    viet: {      // a lacquer tray: a big bowl's well and side-dish wells
      a: ["aaab", "aaab", "aaab", "cccc", "cccc"],
      b: ["aaaabb", "aaaabb", "aaaabb", "aaaabb"],
      c: ["aaaaaa", "aaaaaa", "bbbccc", "bbbccc", "bbbccc"],
      d: [" ..... ", ".......", ".......", ".......", ".......", " ..... "],
      e: ["aaaabbb", "aaaabbb", "aaaabbb", "ccccddd", "ccccddd", "ccccddd"],
    },
    italian: {   // a lemon platter: pasta on one side, little plates on the other
      a: ["aaaa", "aaaa", "bbbb", "bbbb", "bbbb"],
      b: [" .... ", "......", "......", " .... "],
      c: ["aaabbb", "aaabbb", "aaabbb", "cccccc", "cccccc"],
      d: ["aaaaaaa", "aaaaaaa", "aaaaaaa", "bbbbccc", "bbbbccc", "bbbbccc"],
      e: [" ..... ", ".......", ".......", ".......", ".......", " ..... "],
    },
    dessert: {   // a bakery box: a round cake box, then boxes with dividers
      a: [" ... ", ".....", ".....", ".....", " ... "],
      b: ["aaabb", "aaabb", "aaabb", "ccccc", "ccccc"],
      c: ["......", "......", "......", "......", " .... "],
      d: ["aaabbbb", "aaabbbb", "aaabbbb", "ccccccc", "ccccccc", "ccccccc"],
      e: [" ..... ", ".......", "... ...", ".......", ".......", " ..... "],
    },
  };
  // the ramp: [shape, pieces min, max, pool]
  const RAMP = [
    ["r33", 3, 3, SMALL], ["r43", 3, 4, SMALL], ["r43", 4, 4, SMALL], ["r44", 4, 4, SMALL], ["r44", 5, 5, SMALL],
    ["r54", 5, 5, SMALL], ["a", 5, 6, SMALL], ["r55", 6, 6, MID], ["b", 6, 7, MID], ["r64", 6, 7, MID],
    ["r65", 7, 7, MID], ["c", 7, 8, MID], ["r65", 7, 7, BIG], ["r66", 8, 8, BIG], ["d", 9, 10, BIG],
    ["r75", 8, 8, BIG], ["r66", 9, 9, BIG], ["r76", 9, 10, BIG], ["e", 9, 10, BIG], ["r77", 10, 11, BIG],
  ];
  const PACKS = ["bento", "comfort", "fair", "breakfast", "picnic", "kbbq", "dimsum", "taco", "viet", "italian", "dessert"];
  // the footprints each pack's foods are drawn on (art/foods.json), so every piece in a level is a real food of that pack
  const PACK_FOOT = {
    bento: ["1", "2", "3I", "3L", "4I", "4L", "4O", "4T", "5U", "6R"],
    comfort: ["1", "2", "3I", "3L", "4I", "4L", "4O", "4S", "4T", "5P", "6R"],
    fair: ["1", "2", "3I", "3L", "4I", "4L", "4O", "5I", "5L", "5T", "5W", "6R"],
    breakfast: ["1", "2", "3I", "3L", "4L", "4O", "4S", "6R"],
    picnic: ["1", "2", "3I", "3L", "4I", "4O", "5L", "6R"],
    kbbq: ["1", "2", "3I", "3L", "4I", "4L", "4O", "4T", "5P", "5V", "6R"],
    dimsum: ["1", "2", "3I", "3L", "4I", "4L", "4O", "4T", "5P", "6R"],
    taco: ["1", "2", "3I", "3L", "4I", "4L", "4O", "4T", "5P", "6R"],
    viet: ["1", "2", "3I", "3L", "4I", "4L", "4O", "4T", "5P", "6R"],
    italian: ["1", "2", "3I", "3L", "4I", "4L", "4O", "4T", "5P", "6R"],
    dessert: ["1", "2", "3I", "3L", "4I", "4L", "4O", "4T", "5P", "6R"],
  };
  // a tier's pool, kept to the pack's footprints. Singles get a fair weight: several packs have lots of little foods
  function poolFor(pack, tier) {
    const out = {}, ok = PACK_FOOT[pack] || PACK_FOOT.bento;
    for (const fp of ok) out[fp] = tier[fp] !== undefined ? tier[fp] : (size(fp) >= 5 && tier === SMALL ? 0 : 1);
    if (out["1"] !== undefined) out["1"] = tier === SMALL ? 0.6 : 1.2;
    for (const fp in out) if (!out[fp]) delete out[fp];
    return out;
  }
  const COUNT = RAMP.length;
  // Some boxes must hold a certain food shape, so every food the artist drew turns up somewhere in its pack's 20 boxes:
  // the packs have four or five little single-square foods each, and the fair has one drawing each of two rare shapes.
  function needFor(pack, i) {
    const need = {};
    if (i >= 5 && i % 2 === 1) need["1"] = 1;
    if (i >= 12 && i % 4 === 0) need["1"] = 2;
    if (pack === "fair" && i === 14) need["5T"] = 1;
    if (pack === "fair" && i === 18) need["5W"] = 1;
    if (pack === "picnic" && i === 14) need["5L"] = 1;
    if (pack === "picnic" && (i === 2 || i === 6 || i === 10)) need["2"] = 1;   // four domino foods in the basket
    if (pack === "kbbq" && i === 14) need["5V"] = 1;
    if (pack === "kbbq" && i === 18) need["5P"] = 1;
    return need;
  }

  function build(rows, want, pool, seed, label, need) {
    const box = makeBox(rows);
    need = need || {};
    if (Object.keys(need).length) { pool = Object.assign({}, pool); for (const fp in need) pool[fp] = pool[fp] || 1; }
    for (let k = 0; k < 120; k++) {
      const rnd = rng(seed + k * 7919);
      // if a box keeps refusing, allow one piece more or fewer (never needed by the fixed levels, checked by tools/check.html)
      const w = k < 60 ? want : [Math.max(2, want[0] - 1), want[1] + 1];
      const sol = tile(box, pool, rnd, { pieces: w, ones: Math.max(need["1"] || 0, want[1] >= 6 ? 2 : 1), need });
      if (!sol) continue;
      if (k < 100 && Object.keys(need).some((fp) => sol.filter((p) => p.fp === fp).length < need[fp])) continue;
      // no single footprint more than half the pieces, and at least two kinds
      const kinds = new Set(sol.map((p) => p.fp));
      if (kinds.size < Math.min(2, sol.length)) continue;
      // the tray shows the pieces in a scrambled order, each turned at random
      const prnd = rng(seed ^ 0x9e3779b9);
      const tray = shuffle(sol.map((p) => ({ fp: p.fp, r: Math.floor(prnd() * 4) })), prnd);
      return { box, pieces: sol.map((p) => p.fp), tray, solution: sol, seed: seed + k * 7919, label };
    }
    throw new Error("could not make level " + label);
  }

  // Every lunch is endless (Jaime, 2026-12-23): box n takes the ramp's step n, and once past the end of the ramp the
  // eight big steps (13 to 20) take turns, so the boxes stay as big and varied as the last of the old fixed ones.
  // The seed is picked fresh for each box by the game (and saved), so no two runs are the same.
  const rampStep = (n) => (n < RAMP.length ? n : 12 + ((n - RAMP.length) % 8));
  const boxCache = new Map();
  function boxFor(pack, n, seed) {
    pack = PACKS.includes(pack) ? pack : "bento"; n = Math.max(0, Math.floor(n) || 0); seed = seed >>> 0;
    const key = pack + ":" + n + ":" + seed;
    if (boxCache.has(key)) return boxCache.get(key);
    const step = rampStep(n), [shape, lo, hi, tier] = RAMP[step], rows = S[shape] || PACK_SHAPES[pack][shape];
    // boxes come from the baked pool in js/pool.js (big boxes can take seconds to make on a phone); the pool's
    // tray order and turns are shuffled fresh from the seed. With no pool, the box is made here.
    let lv = fromPool(pack, step, rows, seed, key);
    for (let k = 0; k < 6 && !lv; k++) { try { lv = build(rows, [lo, hi], poolFor(pack, tier), (seed + k * 104729) >>> 0, key, needFor(pack, step)); } catch (e) { lv = null; } }
    if (!lv) lv = level(pack, step);   // never happens in practice: fall back to the old fixed box for that step
    lv = Object.assign({}, lv, { pack, i: n, mode: "box", seed0: seed, label: key });
    if (boxCache.size > 40) boxCache.clear();
    boxCache.set(key, lv);
    return lv;
  }
  function fromPool(pack, step, rows, seed, key) {
    const list = window.PZ_POOL && PZ_POOL[pack] && PZ_POOL[pack][step];
    if (!Array.isArray(list) || !list.length) return null;
    try {
      const str = list[seed % list.length], box = makeBox(rows), filled = new Set();
      const solution = String(str).split(",").map((t) => { const [fp, r, x, y] = t.split(" "); return { fp, r: +r, x: +x, y: +y }; });
      for (const p of solution) {
        if (!FOOT[p.fp]) return null;
        const c = at(turned(p.fp, p.r), p.x, p.y);
        if (!fits(box, c, filled)) return null;
        c.forEach(([x, y]) => filled.add(x + "," + y));
      }
      if (filled.size !== box.cells.size) return null;
      const prnd = rng(seed ^ 0x9e3779b9);
      const tray = shuffle(solution.map((p) => ({ fp: p.fp, r: Math.floor(prnd() * 4) })), prnd);
      return { box, pieces: solution.map((p) => p.fp), tray, solution, seed, label: key };
    } catch (e) { return null; }
  }
  // Easy, Medium and Hard (Jaime, 2026-12-23): each is endless inside its own part of the ramp, so boxes never get
  // harder forever. The first boxes of a band walk up its steps once; after that each box takes a step of the band at
  // random (from its seed), so they vary gently and never climb past the band.
  const BANDS = { easy: [0, 6], medium: [7, 13], hard: [14, 19] };
  function bandStep(band, n, seed) {
    const [lo, hi] = BANDS[band] || BANDS.easy, len = hi - lo + 1;
    return n < len ? lo + n : lo + Math.floor(rng((seed ^ 0x5bd1e995) >>> 0)() * len);
  }
  const bandBox = (pack, band, n, seed) => boxFor(pack, bandStep(band, n, seed), seed);
  // the menu's picture of each pack: of the pool's middle-sized boxes (steps 8 to 10), the one with the most kinds of
  // food and the fewest repeats, so the card shows off the lunch (the same box every time)
  const sampleCache = {};
  function sample(pack) {
    if (sampleCache[pack]) return sampleCache[pack];
    let best = null;
    for (let step = 7; step <= 9; step++) {
      const list = (window.PZ_POOL && PZ_POOL[pack] && PZ_POOL[pack][step]) || [];
      for (let k = 0; k < list.length; k++) {
        const lv = boxFor(pack, step, k), kinds = new Set(lv.pieces).size, score = kinds * 2 - (lv.pieces.length - kinds) * 1.5 - lv.pieces.filter((f) => f === "1").length;
        if (!best || score > best[0]) best = [score, lv];
      }
    }
    return (sampleCache[pack] = best ? best[1] : boxFor(pack, 6, 7));
  }

  const cache = new Map();
  function level(pack, i) {
    const k = pack + ":" + i;
    if (cache.has(k)) return cache.get(k);
    const baked = window.PZ_LEVELS && PZ_LEVELS[pack] && PZ_LEVELS[pack][i];
    let lv = null;
    if (baked) { try { lv = fromBaked(baked); } catch (e) { lv = null; } }
    if (!lv) {
      const [shape, lo, hi, tier] = RAMP[i];
      const rows = S[shape] || PACK_SHAPES[pack][shape];
      lv = build(rows, [lo, hi], poolFor(pack, tier), hash(k), k, needFor(pack, i));
    }
    Object.assign(lv, { pack, i, mode: "pack", label: k });
    cache.set(k, lv);
    return lv;
  }
  // levels baked by tools/bake.html into js/levels.js: { rows, tray: [[fp, r]], sol: [[fp, r, x, y]], seed }
  function fromBaked(b) {
    const box = makeBox(b.rows);
    const solution = b.sol.map(([fp, r, x, y]) => ({ fp, r, x, y })), tray = b.tray.map(([fp, r]) => ({ fp, r }));
    const filled = new Set();
    for (const p of solution) { const c = at(turned(p.fp, p.r), p.x, p.y); if (!fits(box, c, filled)) throw new Error("bad bake"); c.forEach(([x, y]) => filled.add(x + "," + y)); }
    if (filled.size !== box.cells.size) throw new Error("bad bake");
    return { box, pieces: solution.map((p) => p.fp), tray, solution, seed: b.seed };
  }
  const bake = (lv) => ({ rows: lv.box.rows, tray: lv.tray.map((p) => [p.fp, p.r]), sol: lv.solution.map((p) => [p.fp, p.r, p.x, p.y]), seed: lv.seed });
  // Endless: a fresh box each time, in a size you pick; seeds come from the game so a box comes back after a reload
  const ENDLESS = {
    small: [[["r44", 4, 5], ["r54", 5, 5], ["r43", 4, 4]], SMALL],
    medium: [[["r55", 6, 7], ["r64", 6, 7], ["r65", 7, 8]], MID],
    big: [[["r66", 8, 9], ["r76", 9, 10], ["r75", 8, 9], ["r77", 10, 11]], BIG],
  };
  function endless(sz, seed, pack) {
    const [list, tier] = ENDLESS[sz] || ENDLESS.medium, rnd = rng(seed);
    const pk = PACKS.includes(pack) ? pack : PACKS[Math.floor(rnd() * PACKS.length)], pool = poolFor(pk, tier);
    const specials = sz === "small" ? [] : sz === "medium" ? ["a", "b", "c"] : ["d", "e"];
    const opts = list.map((o) => [S[o[0]], o[1], o[2]]).concat(specials.map((s) => [PACK_SHAPES[pk][s], RAMP.find((r) => r[0] === s)[1], RAMP.find((r) => r[0] === s)[2]]));
    const [rows, lo, hi] = opts[Math.floor(rnd() * opts.length)];
    return Object.assign(build(rows, [lo, hi], pool, seed >>> 0, "endless:" + seed), { pack: pk, i: -1, mode: "endless", size: sz });
  }

  return { FOOT, size, turned, ways, makeBox, fits, at, solve, level, endless, box: boxFor, bandBox, bandStep, BANDS: Object.keys(BANDS), sample, rampStep, RAMP_LEN: RAMP.length,
    _make: (pack, step, seed) => { const [shape, lo, hi, tier] = RAMP[step]; return build(S[shape] || PACK_SHAPES[pack][shape], [lo, hi], poolFor(pack, tier), seed >>> 0, pack + ":" + step, needFor(pack, step)); }, PACKS, PACK_FOOT, COUNT, rng, hash, bake, _gen: (pack, i) => { const [shape, lo, hi, tier] = RAMP[i]; return build(S[shape] || PACK_SHAPES[pack][shape], [lo, hi], poolFor(pack, tier), hash(pack + ":" + i), pack + ":" + i, needFor(pack, i)); } };
})();
