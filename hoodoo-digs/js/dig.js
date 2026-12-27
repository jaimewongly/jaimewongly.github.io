/* Hoodoo Digs: the rock wall itself. Pure logic (no page, no drawing), so it can be tested on its own.
 *
 *   FOSSIL_DIG.make(site, size, found, rand)  -> a new wall { site, size, cols, rows, hp: [], hard: [], finds: [], crack }
 *   FOSSIL_DIG.hit(wall, tool, x, y)           -> what happened: { dug: [cells], cleared: [cells], dud, uncovered: [find indexes], collapsed }
 *   FOSSIL_DIG.maxOf(wall)                     -> how many pebbles fill this wall's Wobble meter
 *   FOSSIL_DIG.isOpen(wall, i)                 -> is find i fully uncovered?
 *
 * Every square has a depth (hp): soft sand takes 1 hit, stone 2 or 3. Hard rock (hard: 1) only gives to the pick.
 * The light hammer takes one layer off a 3 x 3 patch (never hard rock); the fine pick takes two layers off one square.
 * Each hit adds to the Wobble meter: the hammer 2 steps, the pick 1, three steps to a pebble (CRACK below, easy to change).
 * Depth (FOSSIL_FINDS.DEPTH): lost and Western finds are under one layer; fossils and gems two or more; bones three. When the meter is
 * full the wall tumbles and the dig ends with whatever was fully uncovered. */
window.FOSSIL_DIG = (() => {
  "use strict";
  const SIZES = {
    little: { cols: 8, rows: 7, finds: [2, 3], name: "Little wall" },
    big: { cols: 10, rows: 9, finds: [3, 4], name: "Big wall" },
  };
  // the Wobble meter, in pebbles: how many fill it on each wall, and how many each tool adds (Jaime's defaults until she
  // says otherwise: hammer 2, pick 1). The pebble counts were tuned with tools/sim.html so a careful dig usually gets
  // everything and a hasty one doesn't.
  // The meter shows a few big pebbles; each pebble is GRAIN steps, so the hammer can still cost twice the pick and the
  // digs stay about as long as before (13 and 19 pebbles were tuned with tools/sim.html after the depth change: a
  // careful bot clears the whole wall about 3 times in 4).
  const CRACK = { pebbles: { little: 13, big: 19 }, grain: 3, hammer: 2, pick: 1 };
  const pebblesOf = (w) => CRACK.pebbles[w.size] || CRACK.pebbles.little;
  const maxOf = (w) => pebblesOf(w) * CRACK.grain;
  const PICK_DEPTH = 2, HARD_HP = 3;

  function rngFrom(seed) {   // a small steady random (mulberry32), for tests
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const F = () => window.FOSSIL_FINDS;

  // ---------- what's in this wall ----------
  // leaning towards things not found yet, so the collection fills up; at least one dinosaur piece in every wall
  function weighted(list, w, rand) {
    const tot = list.reduce((a, x) => a + Math.max(0, w(x)), 0);
    if (tot <= 0) return list[Math.floor(rand() * list.length)];
    let r = rand() * tot;
    for (const x of list) { r -= Math.max(0, w(x)); if (r <= 0) return x; }
    return list[list.length - 1];
  }
  const geodeDone = (found) => F().GEODES.every((g) => found[g.id]);
  const isNew = (f, found) => (f.id === "geode" ? !geodeDone(found) : !found[f.id]);
  function dinoPiece(site, found, avoid, rand) {
    const sets = F().SETS;
    // sets with pieces still to find come first; a set already started is a little more likely, to finish it
    const set = weighted(sets, (s) => {
      const ps = F().piecesOf(s.id), have = ps.filter((p) => found[p.id]).length, left = ps.length - have;
      return (s.sites[site] || 1) * (left ? (have ? 1.6 : 1) : 0.25);
    }, rand);
    const ps = F().piecesOf(set.id).filter((p) => !avoid.includes(p.id));
    if (!ps.length) return null;
    return weighted(ps, (p) => (found[p.id] ? 0.3 : 1), rand);
  }
  function pickFinds(site, n, found, rand) {
    const out = [];
    const first = dinoPiece(site, found, [], rand);
    if (first) out.push(first);
    const others = F().FINDS.filter((f) => !f.set);
    let guard = 0;
    while (out.length < n && guard++ < 50) {
      const roll = rand();
      let f = null;
      if (roll < 0.3) f = dinoPiece(site, found, out.map((x) => x.id), rand);
      else f = weighted(others.filter((o) => !out.includes(o)), (o) => (o.sites[site] || 0) * (isNew(o, found) ? 2.2 : 1), rand);
      if (f && !out.includes(f)) out.push(f);
    }
    return out;
  }

  // ---------- making a wall ----------
  function make(site, size, found, rand) {
    rand = rand || Math.random; found = found || {};
    const Z = SIZES[size] || SIZES.little, cols = Z.cols, rows = Z.rows, N = cols * rows;
    // strata: three or four bands of rock, top to bottom, each a little harder than the last, with wavy edges
    const nb = rows >= 9 ? 4 : 3, cuts = [];
    let left = rows;
    for (let b = 0; b < nb; b++) { const h = b === nb - 1 ? left : Math.max(1, Math.min(left - (nb - 1 - b), Math.round(rows / nb + (rand() * 2 - 1)))); cuts.push(h); left -= h; }
    const base = cuts.map((_, b) => (b === 0 ? (rand() < 0.7 ? 1 : 2) : b === nb - 1 ? (rand() < 0.6 ? 3 : 2) : rand() < 0.5 ? 2 : (rand() < 0.5 ? 1 : 3)));
    const wave = []; let o = 0;
    for (let x = 0; x < cols; x++) { if (rand() < 0.45) o = Math.max(-1, Math.min(1, o + (rand() < 0.5 ? -1 : 1))); wave.push(o); }
    const bandAt = (y) => { let acc = 0; for (let b = 0; b < nb; b++) { acc += cuts[b]; if (y < acc) return b; } return nb - 1; };
    const hp = [], hard = [], band = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const b = bandAt(Math.max(0, Math.min(rows - 1, y + wave[x])));
      let h = base[b];
      if (rand() < 0.18) h += rand() < 0.5 ? -1 : 1;
      hp.push(Math.max(1, Math.min(3, h))); hard.push(0); band.push(b);
    }
    // the finds, biggest first, never overlapping
    const nF = Z.finds[0] + (rand() < 0.5 ? 1 : 0);
    const want = pickFinds(site, nF, found, rand).sort((a, b) => b.w * b.h - a.w * a.h);
    const taken = new Array(N).fill(-1), finds = [];
    for (const f of want) {
      for (let t = 0; t < 200; t++) {
        const x = Math.floor(rand() * (cols - f.w + 1)), y = Math.floor(rand() * (rows - f.h + 1));
        let ok = true;
        for (let j = 0; j < f.h && ok; j++) for (let i = 0; i < f.w; i++) if (taken[(y + j) * cols + x + i] >= 0) { ok = false; break; }
        if (!ok) continue;
        const k = finds.length;
        // depth: lost and Western finds sit just under the surface (one layer); fossils and gems deeper; bones deepest
        const deep = F().DEPTH[f.group] || 2;
        for (let j = 0; j < f.h; j++) for (let i = 0; i < f.w; i++) { const c = (y + j) * cols + x + i; taken[c] = k; hp[c] = deep === 1 ? 1 : Math.max(hp[c], deep); }
        finds.push({ id: f.id, x, y, w: f.w, h: f.h });
        break;
      }
    }
    // camouflage: the rock's layers must not trace a find's outline. Blur the edges of each find's patch (some squares
    // around it get the same depth) and add a few look-alike patches elsewhere, so a deep patch might be nothing at all.
    finds.forEach((q) => {
      const deep = F().DEPTH[(F().FIND[q.id] || {}).group] || 2;
      for (let j = -1; j <= q.h; j++) for (let i = -1; i <= q.w; i++) {
        const a = q.x + i, b = q.y + j; if (a < 0 || b < 0 || a >= cols || b >= rows) continue;
        const c = b * cols + a; if (taken[c] >= 0 || rand() < 0.45) continue;
        hp[c] = deep === 1 ? 1 : Math.max(hp[c], deep);
      }
    });
    const decoys = size === "big" ? 3 : 2;
    for (let d = 0; d < decoys; d++) {
      const dw = 2 + Math.floor(rand() * 2), dh = 1 + Math.floor(rand() * 2), x0 = Math.floor(rand() * (cols - dw + 1)), y0 = Math.floor(rand() * (rows - dh + 1));
      const v = rand() < 0.65 ? 3 : 1;
      for (let j = 0; j < dh; j++) for (let i = 0; i < dw; i++) { const c = (y0 + j) * cols + x0 + i; if (taken[c] < 0) hp[c] = v; }
    }
    // a few lumps of hard rock (never over a find, so every find can be reached with either tool)
    const lumps = size === "big" ? 3 : 2;
    for (let l = 0; l < lumps; l++) {
      let c = -1;
      for (let t = 0; t < 40 && c < 0; t++) { const k = Math.floor(rand() * N); if (taken[k] < 0 && !hard[k]) c = k; }
      if (c < 0) continue;
      const grow = 2 + Math.floor(rand() * 3);
      for (let g = 0; g < grow && c >= 0; g++) {
        hard[c] = 1; hp[c] = HARD_HP;
        const x = c % cols, y = Math.floor(c / cols);
        const next = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [x + dx, y + dy]).filter(([a, b]) => a >= 0 && b >= 0 && a < cols && b < rows)
          .map(([a, b]) => b * cols + a).filter((k) => taken[k] < 0 && !hard[k]);
        c = next.length ? next[Math.floor(rand() * next.length)] : -1;
      }
    }
    return { v: 1, site, size: SIZES[size] ? size : "little", cols, rows, hp, hard, band, finds, crack: 0, hits: 0 };
  }

  // ---------- digging ----------
  const isOpen = (w, i) => { const f = w.finds[i]; for (let j = 0; j < f.h; j++) for (let k = 0; k < f.w; k++) if (w.hp[(f.y + j) * w.cols + f.x + k] > 0) return false; return true; };
  function hit(w, tool, x, y) {
    const res = { dug: [], cleared: [], dud: "", uncovered: [], collapsed: false, crackBefore: w.crack };
    if (x < 0 || y < 0 || x >= w.cols || y >= w.rows) { res.dud = "empty"; return res; }
    const was = w.finds.map((_, i) => isOpen(w, i));
    if (tool === "hammer") {
      let hardSeen = false;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const a = x + dx, b = y + dy; if (a < 0 || b < 0 || a >= w.cols || b >= w.rows) continue;
        const c = b * w.cols + a; if (w.hp[c] <= 0) continue;
        if (w.hard[c]) { hardSeen = true; continue; }
        w.hp[c]--; res.dug.push(c); if (w.hp[c] === 0) res.cleared.push(c);
      }
      if (!res.dug.length) { res.dud = hardSeen ? "hard" : "empty"; if (!hardSeen) return res; }
      w.crack += CRACK.hammer;
    } else {
      const c = y * w.cols + x;
      if (w.hp[c] <= 0) { res.dud = "empty"; return res; }
      w.hp[c] = Math.max(0, w.hp[c] - PICK_DEPTH); res.dug.push(c); if (w.hp[c] === 0) res.cleared.push(c);
      w.crack += CRACK.pick;
    }
    w.crack = Math.min(maxOf(w), w.crack); w.hits++;
    w.finds.forEach((_, i) => { if (!was[i] && isOpen(w, i)) res.uncovered.push(i); });
    res.collapsed = w.crack >= maxOf(w);
    return res;
  }
  // a saved wall, checked over, or null
  function check(w) {
    if (!w || typeof w !== "object" || !SIZES[w.size]) return null;
    const Z = SIZES[w.size], N = Z.cols * Z.rows;
    if (w.cols !== Z.cols || w.rows !== Z.rows) return null;
    if (!F().SITES.some((s) => s.id === w.site)) return null;
    const arr = (a, ok) => Array.isArray(a) && a.length === N && a.every(ok);
    if (!arr(w.hp, (v) => Number.isInteger(v) && v >= 0 && v <= 3) || !arr(w.hard, (v) => v === 0 || v === 1) || !arr(w.band, (v) => Number.isInteger(v) && v >= 0 && v < 4)) return null;
    if (!Array.isArray(w.finds) || !w.finds.length || w.finds.length > 5) return null;
    for (const f of w.finds) {
      const d = F().FIND[f && f.id];
      if (!d || d.w !== f.w || d.h !== f.h || !Number.isInteger(f.x) || !Number.isInteger(f.y) || f.x < 0 || f.y < 0 || f.x + f.w > Z.cols || f.y + f.h > Z.rows) return null;
    }
    if (!Number.isInteger(w.crack) || w.crack < 0 || w.crack >= CRACK.pebbles[w.size]) return null;
    return { v: 1, site: w.site, size: w.size, cols: Z.cols, rows: Z.rows, hp: w.hp.slice(), hard: w.hard.slice(), band: w.band.slice(),
      finds: w.finds.map((f) => ({ id: f.id, x: f.x, y: f.y, w: f.w, h: f.h })), crack: w.crack, hits: Number.isInteger(w.hits) ? w.hits : 0 };
  }
  return { SIZES, CRACK, maxOf, pebblesOf, make, hit, isOpen, check, rngFrom, isNew };
})();
