// Marble Run level helper (Node): draws a level and its run as text, and searches for builds that win.
//   node tools/solve.js view <level id> [k,c,r,rot ...]     draw the level with these pieces placed (and the run)
//   node tools/solve.js solve <level id> [max pieces]        search for winning builds using the level's tray
// The search follows the marble: each next piece is tried only on cells near where the marble went, so it finds the
// builds a player would find by watching the ghost trail.
const NODE = typeof module !== "undefined" && typeof require !== "undefined";
const P = NODE ? require("../js/physics.js") : MR_PHYS;
const LV = NODE ? require("../js/levels.js") : MR_LEVELS;

function find(id) { const l = LV.LEVELS.find((x) => x.id === id || String(LV.LEVELS.indexOf(x) + 1) === id); if (!l) throw new Error("no level " + id); return l; }
function parse(args) { return args.map((a) => { const [k, c, r, rot] = a.split(","); return { k, c: +c, r: +r, rot: +(rot || 0) }; }); }

function view(lv, placed) {
  const Wd = P.run(lv, placed);
  const S = 8, cols = P.W / S, rows = (P.FLOOR + 8) / S, g = [];
  for (let y = 0; y < rows; y++) g.push(Array(cols).fill(" "));
  const put = (x, y, ch) => { const i = Math.floor(y / S), j = Math.floor(x / S); if (i >= 0 && i < rows && j >= 0 && j < cols) g[i][j] = ch; };
  for (let c = 0; c < P.COLS; c++) for (let r = 0; r < P.ROWS; r++) put(P.cx(c), P.cy(r), ".");
  Wd.segs.forEach((s) => { const L = Math.hypot(s.bx - s.ax, s.by - s.ay), n = Math.ceil(L / 3); for (let j = 0; j <= n; j++) put(s.ax + (s.bx - s.ax) * j / n, s.ay + (s.by - s.ay) * j / n, s.owner && s.owner !== "bench" ? "=" : "#"); });
  Wd.circles.forEach((c) => put(c.x, c.y, "o"));
  Wd.balls.forEach((b) => b.trail.forEach(([x, y]) => put(x, y, b.green ? "g" : "*")));
  (lv.bells || []).forEach((b, i) => put(b.x, b.y, Wd.rung[i] ? "B" : "b"));
  if (lv.disp) put(lv.disp.x, lv.disp.y, "D");
  Wd.pieces.forEach((p) => put(p.x, p.y, p.k[0].toUpperCase()));
  console.log("    " + Array.from({ length: cols }, (_, j) => (j % 5 === 0 ? String((j / 5) % 10) : " ")).join(""));
  g.forEach((row, i) => console.log(String(i * S).padStart(3) + " " + row.join("")));
  console.log(`${lv.id}: ${Wd.won ? "WON" : "not won"} (${Wd.reason}, ${Wd.t.toFixed(2)} s), bells ${Wd.rung.map((x) => (x ? 1 : 0)).join("")}`);
  return Wd;
}

function nearCells(Wd, lv, taken, bl) {
  const set = new Map();
  Wd.balls.forEach((b) => b.trail.forEach(([x, y], ti) => {
    for (let c = 0; c < P.COLS; c++) for (let r = 0; r < P.ROWS; r++) {
      const dx = P.cx(c) - x, dy = P.cy(r) - y;
      if (dx * dx + dy * dy < 46 * 46) { const k = c + "," + r; if (!set.has(k)) set.set(k, ti); }
    }
  }));
  return [...set.keys()].map((k) => k.split(",").map(Number));
}
const score = (Wd) => Wd.rung.filter(Boolean).length;

function solve(lv, maxN = 3, limit = 20) {
  const tray = Object.entries(lv.tray), sols = [], bl = P.blocked(lv);
  let tried = 0;
  function rec(placed, Wd, left) {
    if (Wd.won) { sols.push(placed.slice()); return; }
    if (placed.length >= maxN || sols.length >= limit) return;
    const taken = new Set(placed.map((p) => p.c + "," + p.r));
    const cells = nearCells(Wd, lv, taken, bl);
    const base = score(Wd);
    for (const [k, n] of tray) {
      if ((left[k] | 0) <= 0) continue;
      for (const [c, r] of cells) {
        if (!P.fits(lv, k, c, r, taken, bl)) continue;
        for (let rot = 0; rot < P.TURNS[k]; rot++) {
          const p = { k, c, r, rot }, next = placed.concat([p]);
          // keep builds canonical (pieces in a fixed order) so each set is tried once
          const W2 = P.run(lv, next); tried++;
          if (!W2.pieces[W2.pieces.length - 1].touched) continue;   // the marble never touched it
          if (W2.won) { sols.push(next); if (sols.length >= limit) return; continue; }
          if (placed.length + 1 < maxN && score(W2) >= base) { left[k]--; rec(next, W2, left); left[k]++; }
          if (sols.length >= limit) return;
        }
      }
    }
  }
  const W0 = P.run(lv, []);
  if (W0.won) console.log("EMPTY BOARD WINS");
  rec([], W0, Object.assign({}, lv.tray));
  const uniq = new Map();
  sols.forEach((s) => { const key = s.map((p) => `${p.k},${p.c},${p.r},${p.rot}`).sort().join(" "); uniq.set(key, s); });
  const sizes = {}; [...uniq.values()].forEach((s) => { sizes[s.length] = (sizes[s.length] || 0) + 1; });
  console.log(`${lv.id} ${lv.name}: tried ${tried}, ${uniq.size} winning builds by size ${JSON.stringify(sizes)}`);
  [...uniq.keys()].slice(0, limit).forEach((k) => console.log("  " + k));
  return [...uniq.values()];
}

// where along the run's path (as shares of its length) a bell could hang, and how near the empty board's run comes
function place(lv, fracs, placed) {
  const Wd = view(lv, placed), E = P.run(lv, []);
  const pts = [].concat(...Wd.balls.map((b) => b.trail.map((p) => [p[0], p[1], b.id])));
  const ball0 = Wd.balls.map((b) => b.trail);
  fracs.split(",").forEach((f) => {
    const [bi, fr] = f.includes(":") ? f.split(":").map(Number) : [0, +f];
    const tr = ball0[bi], q = tr[Math.min(tr.length - 1, Math.floor(fr * tr.length))];
    let dmin = 1e9; E.balls.forEach((b) => b.trail.forEach(([x, y]) => { dmin = Math.min(dmin, Math.hypot(x - q[0], y - q[1])); }));
    console.log(`bell at { x: ${Math.round(q[0])}, y: ${Math.round(q[1] - 4)} }  (empty run passes ${Math.round(dmin)} away)`);
  });
}
// choose bell spots on the intended build's path: in each window of the path (shares of its length), the point
// farthest from where the marble goes with any piece of the build left out (so every piece is needed)
function autobells(lv, wins, placed, quiet) {
  const Wd = P.run(lv, placed);
  const others = [P.run(lv, [])];
  placed.forEach((_, i) => others.push(P.run(lv, placed.filter((__, j) => j !== i))));
  const far = (x, y) => { let d = 1e9; others.forEach((o) => o.balls.forEach((b) => b.trail.forEach(([a, c]) => { const e = (a - x) ** 2 + (c - y) ** 2; if (e < d) d = e; }))); return Math.sqrt(d); };
  const out = [];
  wins.split(",").forEach((w) => {
    let [bi, rng] = w.includes(":") ? [+w.split(":")[0], w.split(":")[1]] : [0, w];
    const [a, b] = rng.split("-").map(Number), tr = (Wd.balls[bi] || Wd.balls[0]).trail;
    let best = null;
    for (let i = Math.floor(a * tr.length); i < Math.min(tr.length, Math.ceil(b * tr.length)); i++) {
      const [x, y] = tr[i];
      if (x < 30 || x > 290 || y < 50 || y > 372) continue;
      if (out.some((o) => Math.hypot(o.x - x, o.y + 4 - y) < 64)) continue;
      const d = far(x, y);
      if (!best || d > best.d) best = { x: Math.round(x), y: Math.round(y - 4), d: Math.round(d) };
    }
    if (best) out.push(best);
  });
  const touched = Wd.pieces.map((p) => (p.touched ? "y" : "N")).join("");
  if (!quiet) console.log(lv.id + " touched " + touched + " end " + Wd.reason + " bells: " + JSON.stringify(out.map(({ x, y }) => ({ x, y }))).replace(/"/g, "") + "   clearance " + out.map((o) => o.d).join(","));
  return out;
}
// design helper: try many builds that use every tray piece (each touched, in a chain), hang bells on each with
// autobells, and print the builds whose bells stay farthest from every shortcut
function design(lv, per = 18, keep = 3) {
  const kinds = []; Object.entries(lv.tray).forEach(([k, n]) => { for (let i = 0; i < n; i++) kinds.push(k); });
  const need = lv.bonus || kinds.length, bl = P.blocked(lv), builds = [];
  function rec(placed, Wd, left) {
    if (placed.length === need) { builds.push(placed.slice()); return; }
    const taken = new Set(placed.map((p) => p.c + "," + p.r)), cells = nearCells(Wd, lv, taken, bl), cand = [];
    for (const k of [...new Set(left)]) for (const [c, r] of cells) {
      if (!P.fits(lv, k, c, r, taken, bl)) continue;
      for (let rot = 0; rot < P.TURNS[k]; rot++) {
        const next = placed.concat([{ k, c, r, rot }]), W2 = P.run(lv, next);
        if (!W2.pieces[W2.pieces.length - 1].touched) continue;
        if (W2.t < 1.2) continue;
        cand.push([next, W2, k]);
      }
    }
    const step = Math.max(1, Math.floor(cand.length / per));
    for (let i = 0; i < cand.length; i += step) { const [next, W2, k] = cand[i]; const l2 = left.slice(); l2.splice(l2.indexOf(k), 1); rec(next, W2, l2); }
  }
  rec([], P.run(lv, []), kinds);
  const scored = builds.map((b) => {
    const bells = autobells(lv, lv.fr, b, true), n = lv.fr.split(",").length;
    if (bells.length < n) return { b, bells, score: -1 };
    // every shortcut (the empty board, the build less any one piece) must miss at least one bell by a good margin
    const others = [P.run(lv, []), P.run(lv, b.map((p) => Object.assign({}, p, { rot: 0 })))].concat(b.map((_, i) => P.run(lv, b.filter((__, j) => j !== i))));
    if (b.every((p) => !p.rot)) return { b, bells, score: -2 };
    const sc = Math.min(...others.map((o) => Math.max(...bells.map((bl) => { let d = 1e9; o.balls.forEach((x) => x.trail.forEach(([a, c]) => { d = Math.min(d, Math.hypot(a - bl.x, c - bl.y - 4)); })); return d; }))));
    return { b, bells, score: Math.round(sc) };
  });
  scored.sort((a, b) => b.score - a.score);
  console.log(`${lv.id}: ${builds.length} builds`);
  scored.slice(0, keep).forEach((s) => console.log(`  ${s.score}  sol: ${JSON.stringify(s.b.map((p) => [p.k, p.c, p.r, p.rot]))}  bells: ${JSON.stringify(s.bells.map(({ x, y }) => ({ x, y }))).replace(/"/g, "")}`));
}
function main([cmd, id, ...rest]) {
  const lv = ["all", "placeall", "check", "auto", "design"].includes(cmd) ? null : find(id);
  if (cmd === "view") view(lv, rest.length ? parse(rest) : (lv.sol ? lv.sol.map(([k, c, r, rot]) => ({ k, c, r, rot })) : []));
  else if (cmd === "empty") view(lv, []);
  else if (cmd === "design") LV.LEVELS.forEach((l) => { if (l.fr && (id === "*" || id.split(",").includes(l.id))) design(l, +(rest[0] || 18), +(rest[1] || 3)); });
  else if (cmd === "auto") LV.LEVELS.forEach((l) => { if (l.fr && (!id || id === "*" || l.id.startsWith(id))) autobells(l, l.fr, l.sol.map(([k, c, r, rot]) => ({ k, c, r, rot }))); });
  else if (cmd === "placeall") LV.LEVELS.forEach((l) => { if (l.fr && (!id || id === "*" || l.id.startsWith(id))) { console.log("=== " + l.id); place(l, l.fr, l.sol.map(([k, c, r, rot]) => ({ k, c, r, rot }))); } });
  else if (cmd === "place") place(lv, rest[0], parse(rest.slice(1)));
  else if (cmd === "solve") solve(lv, +(rest[0] || 3), +(rest[1] || 20));
  else if (cmd === "all") LV.LEVELS.forEach((l) => { if (!id || id === "*" || l.id.startsWith(id)) solve(l, +(rest[0] || 3), +(rest[1] || 8)); });
}
if (NODE && require.main === module) main(process.argv.slice(2));
else if (typeof ARGS !== "undefined") main(ARGS);
if (NODE) module.exports = { view, solve };
