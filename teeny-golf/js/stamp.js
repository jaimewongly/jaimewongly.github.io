// Teeny Golf: the scorecard stamp. When a world's card arrives, a rubber stamp in the world's own shape and ink
// thunks down on its corner: "New best!", "Under par!" or "Well played!". Flat drawn shapes only: one ink colour,
// the house outline, a pale inner ring, and a few paper-coloured specks where the ink did not take.
window.TG_STAMP = (() => {
  'use strict';
  const OUT = '#7a4e32', PAPER = '#fffaf3', TAU = Math.PI * 2;
  const f = (v) => +v.toFixed(1);
  // a closed outline from a radius that changes with the angle (cogs, scallops, flowers, stars)
  const polar = (r, n = 180, turn = 0) => {
    let d = '';
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU - Math.PI / 2 + turn, R = r(a + Math.PI / 2 - turn, i); d += (i ? 'L' : 'M') + f(50 + Math.cos(a) * R) + ' ' + f(50 + Math.sin(a) * R); }
    return d + 'Z';
  };
  const wave = (base, amp, k) => polar((a) => base + amp * Math.cos(a * k));
  const points = (k, outer, inner) => polar((a, i) => (i % 2 ? inner : outer), k * 2);
  const SHAPES = {
    // the Cuckoo Workshop: a cog
    cog: polar((a) => { const p = ((a / TAU) * 12) % 1; return p < 0.5 ? 46 : 39; }, 240),
    // the station: a ticket with a bite out of each side
    ticket: 'M12 20H88Q94 20 94 26V40A10 10 0 0 0 94 60V74Q94 80 88 80H12Q6 80 6 74V60A10 10 0 0 0 6 40V26Q6 20 12 20Z',
    // the chocolate box: a pleated paper cup
    cup: wave(43, 3.4, 12),
    // the castle: a shield
    shield: 'M10 12Q50 4 90 12V46Q90 78 50 95Q10 78 10 46Z',
    // the treetop: a leaf
    leaf: 'M50 4Q92 22 90 56Q86 88 50 96Q14 88 10 56Q8 22 50 4Z',
    // space: a ringed planet
    planet: 'M50 12A38 38 0 0 1 86.6 40Q99 46 97 53Q94 60 87.6 58.5A38 38 0 0 1 12.4 58.5Q6 60 3 53Q1 46 13.4 40A38 38 0 0 1 50 12Z',
    // the tea party: a lace doily
    doily: wave(43.5, 2.6, 18),
    // the harbour: a ship's wheel
    wheel: polar((a) => { const p = ((a / TAU) * 8 + 0.5) % 1; return Math.abs(p - 0.5) < 0.13 ? 47 : 39; }, 240),
    // the carousel: a balloon with its knot
    balloon: 'M50 5Q90 5 90 42Q90 74 56 86L61 96H39L44 86Q10 74 10 42Q10 5 50 5Z',
    // the bakery: a slice of toast
    toast: 'M22 34Q6 30 10 18Q16 6 34 10Q50 2 66 10Q84 6 90 18Q94 30 78 34V84Q78 92 70 92H30Q22 92 22 84Z',
    // the dim sum kitchen: a bamboo steamer from above
    steamer: polar(() => 46, 8, TAU / 16),
    // the toy shop: a fat star
    star: points(5, 50, 33),
    // the skyport: a cloud
    cloud: 'M24 82Q4 82 4 64Q4 48 20 46Q20 26 40 24Q52 8 70 20Q90 20 90 42Q98 48 96 64Q96 82 76 82Z',
    // the ski lodge: a snowflake's six points
    flake: points(6, 48, 34),
    // the aquarium: a scallop shell
    shell: 'M50 94Q40 94 36 84Q8 74 6 44Q8 30 18 30Q20 14 34 16Q40 4 50 8Q60 4 66 16Q80 14 82 30Q92 30 94 44Q92 74 64 84Q60 94 50 94Z',
    // the greenhouse: a flower
    flower: wave(41, 6, 8),
    // the night market: a paper lantern
    lantern: 'M36 6H64V14Q94 22 94 50Q94 78 64 86V94H36V86Q6 78 6 50Q6 22 36 14Z',
    // the music room: a record
    record: polar(() => 46, 90),
  };
  const WORLDS = {
    clock: ['cog', '#b9772e'], train: ['ticket', '#c9483f'], choc: ['cup', '#93573a'], castle: ['shield', '#4f74b8'],
    tree: ['leaf', '#4f9a44'], space: ['planet', '#7460bd'], tea: ['doily', '#d9708f'], harbour: ['wheel', '#3a6b9c'],
    fair: ['balloon', '#2a9d94'], bakery: ['toast', '#c6822c'], dimsum: ['steamer', '#bf5a36'], toys: ['star', '#dc8420'],
    sky: ['cloud', '#4d94cf'], ski: ['flake', '#3f8fba'], sea: ['shell', '#2493a3'], garden: ['flower', '#e0604a'],
    market: ['lantern', '#cf3f3a'], music: ['record', '#8756a3'],
  };
  // where the words sit in each shape (centre y), and how big they can be
  const FIT = { shield: [44, 0.92], leaf: [52, 0.92], balloon: [42, 0.92], toast: [56, 0.84], star: [53, 0.72], flake: [50, 0.88], cloud: [55, 0.94], shell: [48, 0.94], ticket: [50, 1], lantern: [50, 1], planet: [50, 0.94] };
  // specks of bare paper, the same handful turned a different way for each world
  const SPECKS = [[22, 30, 1.5], [74, 24, 1.1], [81, 62, 1.6], [30, 76, 1.2], [58, 82, 1], [16, 52, 1], [66, 14, 0.9], [44, 20, 0.8]];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // the words for this round
  function words(total, par, prevBest) {
    if (prevBest && total < prevBest) return ['New', 'best!'];
    if (total < par) return ['Under', 'par!'];
    return ['Well', 'played!'];
  }
  function svg(wid, lines) {
    const ids = Object.keys(WORLDS), n = Math.max(0, ids.indexOf(wid));
    const [shape, ink] = WORLDS[wid] || ['doily', '#c9483f'], d = SHAPES[shape], [cy, k] = FIT[shape] || [50, 1];
    const long = Math.max(...lines.map((l) => l.length)), size = Math.min(19, 92 / long) * k;
    const turn = (n * 67) % 360;
    const specks = SPECKS.map(([x, y, r], i) => (i % 3 === 2
      ? `<path d="M${x - r * 1.6} ${y}h${f(r * 3.2)}" stroke="${PAPER}" stroke-width="${f(r * 1.1)}" stroke-linecap="round" transform="rotate(${(i * 50 + turn) % 180} ${x} ${y})"/>`
      : `<circle cx="${x}" cy="${y}" r="${r}" fill="${PAPER}"/>`)).join('');
    const cid = 'tg-stamp-clip-' + (wid || 'card');
    return `<svg viewBox="-3 -3 106 106" role="img" aria-label="${esc(lines.join(' '))}"><defs><clipPath id="${cid}"><path d="${d}"/></clipPath></defs>` +
      `<path d="${d}" fill="${ink}" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>` +
      `<path d="${d}" fill="none" stroke="${PAPER}" stroke-width="1.8" stroke-linejoin="round" stroke-dasharray="46 3 18 2.4 60 3.4" transform="translate(50 ${cy}) scale(0.87) translate(-50 -${cy})"/>` +
      `<g clip-path="url(#${cid})"><g transform="rotate(${turn} 50 50)">${specks}</g></g>` +
      `<g font-family="Fredoka, sans-serif" font-weight="600" font-size="${f(size)}" fill="${PAPER}" text-anchor="middle" style="text-transform:uppercase;letter-spacing:.4px">` +
      lines.map((l, i) => `<text x="50" y="${f(cy + (i - (lines.length - 1) / 2) * size * 1.02 + size * 0.35)}">${esc(l)}</text>`).join('') + '</g></svg>';
  }
  return { svg, words, WORLDS };
})();
