/* Trench Lights: the board's rules, with no drawing in them (so tools can test them).
 * The lanterns hang in a hex grid under the rock ceiling. COLS lanterns on a full row, one fewer on a shifted row.
 * Row r is shifted right by half a lantern when (r + par) is odd; a push adds a row on top and flips par, so every
 * lantern keeps its place. Cells hold a colour 0-5, or ROCK (a stone that matches nothing). Specials (BURST, RAINBOW)
 * only fly: they act as they land and never stay in the grid. */
window.TL_GRID = (() => {
  "use strict";
  const COLS = 9, R = 20, D = 2 * R, RH = R * Math.sqrt(3), LIMIT = 12;   // rows 0..LIMIT-1 are safe; row LIMIT is the line
  const ROCK = 6, BURST = 7, RAINBOW = 8;
  const W = COLS * D;   // the board's width between the trench walls

  // ---------- a small seeded dice, so a dive can be saved and carried on ----------
  function rng(seed) {
    let a = seed >>> 0;
    const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    f.state = () => a; f.set = (s) => { a = s >>> 0; };
    return f;
  }

  const shifted = (g, r) => ((r + g.par) & 1) === 1;
  const width = (g, r) => (shifted(g, r) ? COLS - 1 : COLS);
  const cx = (g, r, c) => R + c * D + (shifted(g, r) ? R : 0);
  const cy = (r) => R + r * RH;
  const get = (g, r, c) => (r >= 0 && r < g.rows.length && c >= 0 && c < width(g, r) ? g.rows[r][c] : null);
  const inside = (g, r, c) => r >= 0 && c >= 0 && c < width(g, r);
  function ensureRow(g, r) { while (g.rows.length <= r) g.rows.push(new Array(COLS).fill(null)); }
  function set(g, r, c, v) { ensureRow(g, r); g.rows[r][c] = v; }
  function trim(g) { while (g.rows.length && g.rows[g.rows.length - 1].every((v, c) => v == null || c >= width(g, g.rows.length - 1))) g.rows.pop(); }

  function neighbours(g, r, c) {
    const s = shifted(g, r), out = [[r, c - 1], [r, c + 1]];
    const a = s ? c : c - 1, b = s ? c + 1 : c;
    out.push([r - 1, a], [r - 1, b], [r + 1, a], [r + 1, b]);
    return out.filter(([rr, cc]) => inside(g, rr, cc));
  }
  function each(g, fn) { for (let r = 0; r < g.rows.length; r++) for (let c = 0; c < width(g, r); c++) if (g.rows[r][c] != null) fn(r, c, g.rows[r][c]); }
  function count(g) { let n = 0; each(g, () => n++); return n; }
  function colours(g) { const s = new Set(); each(g, (r, c, v) => { if (v < ROCK) s.add(v); }); return [...s].sort((a, b) => a - b); }
  function lowest(g) { let lo = -1; each(g, (r) => { if (r > lo) lo = r; }); return lo; }

  // ---------- matching and dropping ----------
  function cluster(g, r, c, k) {
    const seen = new Set([r + "," + c]), out = [[r, c]], q = [[r, c]];
    while (q.length) {
      const [rr, cc] = q.pop();
      for (const [nr, nc] of neighbours(g, rr, cc)) {
        const id = nr + "," + nc; if (seen.has(id)) continue; seen.add(id);
        if (get(g, nr, nc) === k) { out.push([nr, nc]); q.push([nr, nc]); }
      }
    }
    return out;
  }
  // every lantern (and stone) not hanging from the ceiling through its neighbours
  function loose(g) {
    const seen = new Set(), q = [];
    for (let c = 0; c < width(g, 0); c++) if (get(g, 0, c) != null) { seen.add("0," + c); q.push([0, c]); }
    while (q.length) {
      const [r, c] = q.pop();
      for (const [nr, nc] of neighbours(g, r, c)) {
        const id = nr + "," + nc; if (seen.has(id) || get(g, nr, nc) == null) continue;
        seen.add(id); q.push([nr, nc]);
      }
    }
    const out = []; each(g, (r, c, v) => { if (!seen.has(r + "," + c)) out.push([r, c, v]); });
    return out;
  }

  // Land a shot of kind k at (r, c): returns { popped: [[r,c,v]...], dropped: [[r,c,v]...], kind, became }
  function land(g, r, c, k) {
    const res = { popped: [], dropped: [], kind: k, became: k, r, c };
    if (k === BURST) {
      const x = cx(g, r, c), y = cy(r);
      each(g, (rr, cc, v) => { if (Math.hypot(cx(g, rr, cc) - x, cy(rr) - y) <= D * 1.8) res.popped.push([rr, cc, v]); });
      res.popped.unshift([r, c, BURST]);
      res.popped.forEach(([rr, cc]) => { if (get(g, rr, cc) != null) g.rows[rr][cc] = null; });
    } else {
      let kk = k;
      if (k === RAINBOW) {   // a rainbow lantern takes the colour that makes the biggest match beside it
        const near = [...new Set(neighbours(g, r, c).map(([a, b]) => get(g, a, b)).filter((v) => v != null && v < ROCK))];
        let best = null, bn = 0;
        near.forEach((v) => { set(g, r, c, v); const n = cluster(g, r, c, v).length; if (n > bn) { bn = n; best = v; } });
        kk = best != null ? best : (colours(g)[0] != null ? colours(g)[0] : 0);
        res.became = kk;
      }
      set(g, r, c, kk);
      const cl = cluster(g, r, c, kk);
      if (cl.length >= 3) { cl.forEach(([rr, cc]) => { res.popped.push([rr, cc, kk]); g.rows[rr][cc] = null; }); }
    }
    if (res.popped.length) { res.dropped = loose(g); res.dropped.forEach(([rr, cc]) => { g.rows[rr][cc] = null; }); }
    trim(g);
    return res;
  }

  // ---------- where a flying shot settles ----------
  function snap(g, x, y, hit) {
    const cand = [];
    if (hit) for (const [r, c] of neighbours(g, hit[0], hit[1])) if (get(g, r, c) == null && r >= 0) cand.push([r, c]);
    const r0 = Math.max(0, Math.round((y - R) / RH));
    for (let r = Math.max(0, r0 - 1); r <= r0 + 1; r++) for (let c = 0; c < width(g, r); c++) if (get(g, r, c) == null) cand.push([r, c]);
    let best = null, bd = 1e9;
    for (const [r, c] of cand) {
      const ok = r === 0 || neighbours(g, r, c).some(([a, b]) => get(g, a, b) != null);   // it must touch something
      if (!ok) continue;
      const d = Math.hypot(cx(g, r, c) - x, cy(r) - y);
      if (d < bd) { bd = d; best = [r, c]; }
    }
    return best;
  }
  // Trace a shot from (x, y) at angle a (radians, 0 = right, -PI/2 = straight up). step: units per step.
  // Returns { path: [[x,y]...], bounces: [[x,y]...], cell: [r,c] }. maxBounce: stop the trace after that many bounces.
  function trace(g, x, y, a, maxBounce = 99, step = 4) {
    let vx = Math.cos(a), vy = Math.sin(a);
    const path = [[x, y]], bounces = [], HIT = D * 0.86;
    for (let i = 0; i < 4000; i++) {
      x += vx * step; y += vy * step;
      if (x < R) { x = 2 * R - x; vx = -vx; bounces.push([x, y]); path.push([x, y]); if (bounces.length > maxBounce) return { path, bounces, cell: null, cut: true }; }
      if (x > W - R) { x = 2 * (W - R) - x; vx = -vx; bounces.push([x, y]); path.push([x, y]); if (bounces.length > maxBounce) return { path, bounces, cell: null, cut: true }; }
      if (y <= R) { path.push([x, R]); return { path, bounces, cell: snap(g, x, R, null), x, y: R }; }
      const r0 = Math.round((y - R) / RH);
      for (let r = Math.max(0, r0 - 1); r <= r0 + 1 && r < g.rows.length; r++) {
        for (let c = 0; c < width(g, r); c++) {
          if (g.rows[r][c] == null) continue;
          if (Math.hypot(cx(g, r, c) - x, cy(r) - y) < HIT) { path.push([x, y]); return { path, bounces, cell: snap(g, x, y, [r, c]), x, y }; }
        }
      }
      if (i % 3 === 0) path.push([x, y]);
    }
    return { path, bounces, cell: null };
  }

  // ---------- the push: a fresh row on top ----------
  // opt.palette: the colours the new row may use (the game passes the colours still on the board, so a nearly
  // cleared board never gets a colour back that's already gone). Without it, any of nCol.
  function push(g, dice, nCol, opt = {}) {
    const pal = opt.palette && opt.palette.length ? opt.palette : null;
    g.par ^= 1;
    const row = new Array(COLS).fill(null);
    g.rows.unshift(row);
    for (let c = 0; c < width(g, 0); c++) {
      const below = get(g, 1, shifted(g, 0) ? c : Math.max(0, c - 1));
      if (c > 0 && dice() < 0.42) row[c] = row[c - 1];
      else if (below != null && below < ROCK && dice() < 0.3) row[c] = below;
      else row[c] = pal ? pal[Math.floor(dice() * pal.length)] : Math.floor(dice() * nCol);
    }
    if (opt.rock && dice() < opt.rock) { const c = 1 + Math.floor(dice() * (width(g, 0) - 2)); row[c] = ROCK; }
  }

  // ---------- a fresh layout ----------
  // Shapes: how deep the lanterns hang at each place across the board (u from 0 at the left wall to 1 at the right).
  const SHAPES = {
    curtain: (u, h) => h,                                                     // a full curtain of lanterns
    hollow: (u, h) => (Math.abs(u - 0.5) < 0.2 ? 2 : h),                     // a cave mouth in the middle
    stalactite: (u, h, d) => h - 1 + Math.round(1.6 * Math.sin(u * 9 + d.p)),   // uneven icicle points
    funnel: (u, h) => Math.round(h + 1 - Math.abs(u - 0.5) * 2 * (h - 1)),    // deepest in the middle
    shelf: (u, h) => Math.round(2 + Math.abs(u - 0.5) * 2 * (h - 1)),         // deep at both walls
    tide: (u, h, d) => Math.round(h - 0.5 + 1.8 * Math.sin(u * 5.2 + d.p)),   // a long slow wave
    twin: (u, h) => (Math.abs(u - 0.27) < 0.17 || Math.abs(u - 0.73) < 0.17 ? h + 1 : 2),   // two hanging gardens
    reef: (u, h, d) => (Math.floor(u * 4.5 + d.p) % 2 ? h : h - 2),           // blocks of deep and shallow
  };
  const SHAPE_IDS = Object.keys(SHAPES);
  function layout(dice, o) {
    // o: { cols: n colours, depth: rows, rocks: n, shape (optional) }
    const g = { rows: [], par: 0 };
    const d = { p: dice() * 6.3 };
    const shape = o.shape || SHAPE_IDS[Math.floor(dice() * SHAPE_IDS.length)];
    const fn = SHAPES[shape], h = o.depth;
    const holes = dice() < 0.4 ? 0.06 : 0;   // some layouts have a few gaps (open water between lanterns)
    for (let r = 0; r < h + 2; r++) {
      ensureRow(g, r);
      for (let c = 0; c < width(g, r); c++) {
        const u = cx(g, r, c) / W, depth = Math.max(1, Math.min(LIMIT - 4, fn(u, h, d)));
        if (r < depth && !(r > 1 && dice() < holes)) g.rows[r][c] = -1;
      }
    }
    // colour it in: clumpy or scattered, one or the other each layout
    const clump = 0.25 + dice() * 0.45;
    each(g, (r, c) => {
      const done = neighbours(g, r, c).map(([a, b]) => get(g, a, b)).filter((v) => v != null && v >= 0);
      g.rows[r][c] = done.length && dice() < clump ? done[Math.floor(dice() * done.length)] : Math.floor(dice() * o.cols);
    });
    // stones: never on the top row, never touching another stone
    for (let n = 0, tries = 0; n < (o.rocks || 0) && tries < 80; tries++) {
      const r = 1 + Math.floor(dice() * Math.max(1, lowest(g) - 1)), c = Math.floor(dice() * width(g, r));
      if (get(g, r, c) == null || get(g, r, c) === ROCK) continue;
      if (neighbours(g, r, c).some(([a, b]) => get(g, a, b) === ROCK)) continue;
      g.rows[r][c] = ROCK; n++;
    }
    loose(g).forEach(([r, c]) => { g.rows[r][c] = null; });
    trim(g);
    // every colour shows at least twice, so none is a lonely leftover
    for (let k = 0; k < o.cols; k++) {
      let have = 0; each(g, (r, c, v) => { if (v === k) have++; });
      for (let i = have; i < 2; i++) {
        const cells = []; each(g, (r, c, v) => { if (v < ROCK) cells.push([r, c]); });
        const [r, c] = cells[Math.floor(dice() * cells.length)]; g.rows[r][c] = k;
      }
    }
    g.shape = shape;
    return g;
  }

  const copy = (g) => ({ rows: g.rows.map((r) => r.slice()), par: g.par, shape: g.shape });

  return { COLS, R, D, RH, W, LIMIT, ROCK, BURST, RAINBOW, rng, shifted, width, cx, cy, get, set, neighbours, each, count,
    colours, lowest, cluster, loose, land, snap, trace, push, layout, copy, SHAPE_IDS };
})();
