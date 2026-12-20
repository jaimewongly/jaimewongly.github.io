// The sea behind the game: flat water bands, a sandy floor, kelp swaying in the
// bottom corners and two pale fish shadows (the same shape as the game's fish)
// drifting slowly past. All flat shapes, low contrast, behind everything.
// Motion stops for players who ask for reduced motion (see css/style.css).
(() => {
  const r6 = n => +n.toFixed(1);
  const rng = seed => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };

  // a wavy band from y down to the bottom of a W x H box
  function waveBand(W, H, y, amp, len) {
    let d = `M0 ${H} L0 ${y}`;
    for (let x = 0; x <= W + len; x += len / 2) {
      const k = Math.round(x / (len / 2)) % 2 ? -1 : 1;
      d += ` Q${x + len / 4} ${y + amp * k} ${x + len / 2} ${y}`;
    }
    return d + ` L${W + len} ${H} Z`;
  }
  // a tall wavy kelp ribbon with leaf blades, growing up from (0,0)
  function kelp(h, w, amp, seed) {
    const r = rng(seed), n = 14, L = [], R = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, y = -h * t, cx = Math.sin(t * 5 + seed) * amp * t, half = (w / 2) * (1 - t * 0.75);
      L.push([cx - half, y]); R.push([cx + half, y]);
    }
    let d = `M${r6(L[0][0])} 0`;
    L.forEach(([x, y]) => (d += ` L${r6(x)} ${r6(y)}`));
    d += ` Q${r6((L[n][0] + R[n][0]) / 2)} ${r6(L[n][1] - w * 0.9)} ${r6(R[n][0])} ${r6(R[n][1])}`;
    for (let i = n; i >= 0; i--) d += ` L${r6(R[i][0])} ${r6(R[i][1])}`;
    d += " Z";
    for (let i = 3; i < n - 1; i += 3) {
      const side = i % 2 ? 1 : -1, [x, y] = (side > 0 ? R : L)[i];
      const lx = x + side * (w * 1.7 + r() * w), ly = y - w * (1.2 + r());
      d += ` M${r6(x)} ${r6(y)} Q${r6((x + lx) / 2 + side * 2)} ${r6(y + w * 0.6)} ${r6(lx)} ${r6(ly)} Q${r6((x + lx) / 2 - side * 2)} ${r6(ly - w * 0.2)} ${r6(x)} ${r6(y - w * 0.9)} Z`;
    }
    return d;
  }
  const pebble = (x, y, w, h) =>
    `M${x - w / 2} ${y} C${x - w / 2} ${y - h * 0.9} ${x + w / 2} ${y - h * 1.1} ${x + w / 2} ${y} C${x + w * 0.4} ${y + h * 0.35} ${x - w * 0.4} ${y + h * 0.35} ${x - w / 2} ${y} Z`;

  // The game's fish (js/art.js, the Goldfish shape) as one flat silhouette: fantail, back fin, lower fin
  // and body, in art.js's 100-unit box (drawn with the same scale(0.45) into 40 units). Faces right.
  const FISH = "M34 51 C26 38 16 32 6 34 C8 41 12 45 17 48 C11 50 9 54 10 58 C14 57 18 57 21 58 C15 63 11 69 8 76 C18 78 28 70 34 58 Z " +
    "M64 34 C62 23 53 16 42 15 C44 22 43 30 40 37 Z " +
    "M52 74 C50 81 45 85 38 86 C40 82 40 78 41 73 Z " +
    "M30 54 C30 39 44 31 58 31 C72 31 82 41 82 54 C82 67 72 76 58 76 C44 76 30 69 30 54 Z";
  // A shadow sits at x (vw) when still; when moving it loops across the screen from there.
  function shadow({ x, y, w, op, t, dir }) {
    const start = dir > 0 ? -25 : 115, end = dir > 0 ? 115 : -25;
    const f = (x - start) / (end - start), d = -(f * t).toFixed(1);
    const flip = dir > 0 ? "" : ' transform="translate(40 0) scale(-1 1)"';
    return `<div class="sea-swim" style="left:${x}vw;top:${y}vh;--from:${start - x}vw;--to:${end - x}vw;--t:${t}s;--d:${d}s">` +
      `<svg class="sea-bob" style="width:${w}px;height:${r6(w * 0.85)}px" viewBox="0 3 40 34"><g fill="#2a8798" fill-opacity="${op}"${flip}><path d="${FISH}" transform="translate(-0.7 -2.4) scale(0.45)"/></g></svg></div>`;
  }

  const W = 1600, H = 300;
  const kelpSet = list => list.map(([x, h, w, seed], i) =>
    `<g transform="translate(${x} 262)"><path class="sea-sway" style="--t:${6 + i}s;--d:-${i}s;--a:${2 + (i % 3)}deg" d="${kelp(h, w, 10, seed)}" fill="#5fb592" fill-opacity=".22"/></g>`).join("");
  const pebbles = [[300, 262, 40, 16], [340, 268, 24, 10], [1180, 258, 48, 18], [1225, 266, 26, 10]]
    .map(p => `<path d="${pebble(...p)}" fill="#e2d2b6" fill-opacity=".7"/>`).join("");

  const sea = document.createElement("div");
  sea.className = "sea-bg";
  sea.setAttribute("aria-hidden", "true");
  sea.innerHTML =
    shadow({ x: 10, y: 24, w: 70, op: 0.08, t: 120, dir: 1 }) +
    shadow({ x: 80, y: 47, w: 48, op: 0.08, t: 95, dir: -1 }) +
    `<svg style="left:0;bottom:0;width:220px;height:${H}px" viewBox="0 0 220 ${H}">${kelpSet([[34, 230, 18, 1], [82, 170, 15, 2], [124, 120, 12, 3]])}</svg>` +
    `<svg style="right:0;bottom:0;width:220px;height:${H}px" viewBox="0 0 220 ${H}">${kelpSet([[186, 250, 18, 4], [140, 180, 15, 5], [98, 110, 12, 6]])}</svg>` +
    `<svg style="left:0;bottom:0;width:100%;height:90px" viewBox="0 180 ${W} 120" preserveAspectRatio="xMidYMax slice">` +
    `<path d="${waveBand(W, H, 200, 10, 320)}" fill="#f3e8d3"/><path d="${waveBand(W, H, 238, 7, 210)}" fill="#efe1c8"/>${pebbles}</svg>`;
  document.body.prepend(sea);
})();
