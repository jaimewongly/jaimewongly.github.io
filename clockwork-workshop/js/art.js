/* Clockwork Workshop art: flat drawings in SVG strings. One wall unit is U = 40 drawing units.
 * Gears (three sizes, all the same tooth size), the crank, pegs, clock faces, the pegboard wall, the cuckoo clock
 * for the win, and the little pictures for How to play. House style: flat fills, one brown outline, no gradients. */
window.ART = (function () {
  "use strict";
  const U = 40, INK = "#7a4e32";
  const COL = {
    // mixed metals: copper small gears, brass middle ones, blued steel big ones; the crank is polished walnut
    s: { fill: "#e27c48", deep: "#b95c30", shine: "#f5a983", name: "small" },
    m: { fill: "#f2c24f", deep: "#d29f2e", shine: "#fbe39a", name: "middle" },
    l: { fill: "#a3b3c0", deep: "#7c8fa0", shine: "#d4dee6", name: "big" },
    crank: { fill: "#a8653a", deep: "#874c2a", shine: "#c88a5c" },
    board: "#efd7a8", hole: "#d6b27a", frame: "#83452a", frameIn: "#a35a35", frameHi: "#b9703f",
    peg: "#e8b443", dial: "#fff4e0", hand: "#4a2f1c", way: "#3f6fb5", wayBack: "#2f8a5e", good: "#5fae6b", bad: "#d9574b", cream: "#fffaf3",
  };
  const KR = { s: 1, m: 2, l: 4 }, KT = { s: 8, m: 16, l: 32 };
  const f1 = (n) => Math.round(n * 10) / 10;

  // the outline of a gear: T teeth on pitch radius R (teeth stick out and dip in 0.15 U, so meshed gears interleave)
  const pathCache = {};
  function gearPath(k) {
    if (pathCache[k]) return pathCache[k];
    const R = KR[k] * U, T = KT[k], ro = R + 0.15 * U, rr = R - 0.15 * U, a = (2 * Math.PI) / T;
    const pt = (r, t) => `${f1(r * Math.sin(t))} ${f1(-r * Math.cos(t))}`;
    let d = "";
    for (let i = 0; i < T; i++) {
      const c = i * a;
      d += (i ? "L" : "M") + pt(rr, c - 0.3 * a) + "L" + pt(ro, c - 0.16 * a) + "L" + pt(ro, c + 0.16 * a) + "L" + pt(rr, c + 0.3 * a);
      d += `A${f1(rr)} ${f1(rr)} 0 0 1 ` + pt(rr, c + 0.7 * a);
    }
    return (pathCache[k] = d + "Z");
  }
  // a whole gear, centred on 0,0 (it turns as one piece): teeth, a flat inner ring, round holes, a brass hub
  function gear(k, o = {}) {
    const c = o.crank ? COL.crank : COL[k], R = KR[k] * U, sw = o.sw || 2.6;
    let s = `<path d="${gearPath(k)}" fill="${c.fill}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    s += `<circle r="${f1(R - 0.42 * U)}" fill="none" stroke="${c.deep}" stroke-width="${k === "s" ? 2.2 : 3}"/>`;
    const holes = k === "s" ? 0 : k === "m" ? 4 : 6, hr = k === "m" ? 0.3 * U : 0.62 * U, hd = k === "m" ? 0.95 * U : 2.05 * U;
    for (let i = 0; i < holes; i++) {
      const t = (i / holes) * 2 * Math.PI + Math.PI / holes;
      s += `<circle cx="${f1(hd * Math.sin(t))}" cy="${f1(-hd * Math.cos(t))}" r="${f1(hr)}" fill="${c.deep}" stroke="${INK}" stroke-width="2"/>`;
    }
    if (k === "s") s += `<circle cx="0" cy="${f1(-0.52 * U)}" r="3" fill="${c.deep}"/>`;   // a dot, so a small gear's turning shows
    s += `<circle r="${f1(0.27 * U)}" fill="#f8dc8a" stroke="${INK}" stroke-width="2.2"/><circle r="3.4" fill="${INK}"/>`;
    return s;
  }
  // a flat highlight on a gear's rim, top left (drawn over the gear but not turned with it, so the light stays put)
  function gearShine(k, o = {}) {
    const c = o.crank ? COL.crank : COL[k], R = KR[k] * U, r = R - (k === "s" ? 0.27 : 0.3) * U, w = k === "s" ? 3.4 : k === "m" ? 4.6 : 6;
    const a0 = (-160 * Math.PI) / 180, a1 = (-110 * Math.PI) / 180;
    return `<path d="M${f1(r * Math.cos(a0))} ${f1(r * Math.sin(a0))}A${f1(r)} ${f1(r)} 0 0 1 ${f1(r * Math.cos(a1))} ${f1(r * Math.sin(a1))}" fill="none" stroke="${c.shine}" stroke-width="${w}" stroke-linecap="round" pointer-events="none"/>`;
  }
  // the crank's handle: a wooden arm over the crank gear with a cream knob (turns with the gear)
  function crankArm() {
    const L = 1.45 * U;
    return `<path d="M-7 0L-5 ${-L}L5 ${-L}L7 0Z" fill="#e0a940" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<path d="M-3.4 -6L-2.6 ${f1(-L + 8)}" stroke="#fbe39a" stroke-width="2.4" stroke-linecap="round"/>` +
      `<circle r="11" fill="#e0a940" stroke="${INK}" stroke-width="2.4"/>` +
      `<circle cy="${-L}" r="${f1(0.36 * U)}" fill="#b5413a" stroke="${INK}" stroke-width="2.6"/><path d="M-6 ${f1(-L - 4)}A8 8 0 0 1 -1 ${f1(-L - 8.5)}" fill="none" stroke="#e98a7c" stroke-width="2.6" stroke-linecap="round"/>` +
      `<circle r="4" fill="${INK}"/>`;
  }
  // a brass peg on the wall
  function peg(x, y, faint) {
    return `<circle cx="${x}" cy="${y}" r="${f1(0.24 * U)}" fill="${faint ? "#e3c487" : COL.peg}" stroke="${INK}" stroke-width="2.2"/><path d="M${f1(x - 5.5)} ${f1(y - 2)}A6 6 0 0 1 ${f1(x - 1)} ${f1(y - 6.2)}" fill="none" stroke="#fbe39a" stroke-width="2" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="3" fill="${INK}"/>`;
  }
  // a small curved arrow: the way the clock must turn (dir 1 = clockwise), centred on 0,0, radius r
  function wayArrow(dir, r, col = COL.way, w = 3.2) {
    const a0 = -200, a1 = 20, p = (a) => [f1(r * Math.cos((a * Math.PI) / 180)), f1(r * Math.sin((a * Math.PI) / 180))];
    const [x0, y0] = p(dir > 0 ? a0 : a1), [x1, y1] = p(dir > 0 ? a1 : a0);
    const end = dir > 0 ? a1 : a0, tx = -Math.sin((end * Math.PI) / 180) * dir, ty = Math.cos((end * Math.PI) / 180) * dir;   // the way it points
    const nx = -ty, ny = tx, h = w * 1.9;
    const tip = [f1(x1 + tx * h * 1.2), f1(y1 + ty * h * 1.2)], b1 = [f1(x1 + nx * h), f1(y1 + ny * h)], b2 = [f1(x1 - nx * h), f1(y1 - ny * h)];
    return `<path d="M${x0} ${y0}A${r} ${r} 0 1 ${dir > 0 ? 1 : 0} ${x1} ${y1}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
      `<path d="M${b1.join(" ")}L${tip.join(" ")}L${b2.join(" ")}Z" fill="${col}" stroke="${col}" stroke-width="1.4" stroke-linejoin="round"/>`;
  }
  // a clock face (fixed to its peg; the gear behind it turns the hand). The plate by it says its way and speed.
  // Each clock in a workshop gets its own case: a brass bezel with beads, a carved walnut ring, a copper rope rim or a
  // screwed steel one, each with its own coloured hand and quarter marks. All stay inside the dial's circle, so a
  // neighbouring gear's teeth are never covered.
  const DIAL = 0.84 * U;
  const CASES = [
    { rim: "#e0a940", rimIn: "#fbe39a", hand: "#2d3f7a", q: "#b5413a", bead: "#b98222" },
    { rim: "#8a4b2c", rimIn: "#b9703f", hand: "#3a2414", q: "#2d3f7a", bead: "#5e2f1a" },
    { rim: "#d27a4a", rimIn: "#f0a477", hand: "#8a2f3a", q: "#2f6a4a", bead: "#a3532c" },
    { rim: "#a9bfcc", rimIn: "#dbe7ee", hand: "#2a3550", q: "#b5413a", bead: "#6f8a9b" },
  ];
  function dial(clock, label, style = 0) {
    const C = CASES[((style % 4) + 4) % 4], F = DIAL - 6.5;
    let s = `<circle r="${DIAL}" fill="${C.rim}" stroke="${INK}" stroke-width="2.8"/>`;
    s += `<path d="M${f1(-DIAL * 0.72)} ${f1(-DIAL * 0.5)}A${f1(DIAL - 3)} ${f1(DIAL - 3)} 0 0 1 ${f1(-DIAL * 0.2)} ${f1(-DIAL * 0.85)}" fill="none" stroke="${C.rimIn}" stroke-width="2.4" stroke-linecap="round"/>`;
    // the rim's detail: beads, carved notches, rope twists or four screws
    if (style % 4 === 0) for (let i = 0; i < 12; i++) { const t = ((i + 0.5) / 12) * 2 * Math.PI; s += `<circle cx="${f1((DIAL - 3.3) * Math.sin(t))}" cy="${f1(-(DIAL - 3.3) * Math.cos(t))}" r="1.3" fill="${C.bead}"/>`; }
    if (style % 4 === 1) for (let i = 0; i < 8; i++) { const t = ((i + 0.5) / 8) * 2 * Math.PI, a = DIAL - 1.6, b = DIAL - 5; s += `<path d="M${f1(a * Math.sin(t))} ${f1(-a * Math.cos(t))}L${f1(b * Math.sin(t))} ${f1(-b * Math.cos(t))}" stroke="${C.bead}" stroke-width="1.8" stroke-linecap="round"/>`; }
    if (style % 4 === 2) for (let i = 0; i < 16; i++) { const t = (i / 16) * 2 * Math.PI, t2 = t + 0.22, a = DIAL - 1.8, b = DIAL - 5; s += `<path d="M${f1(a * Math.sin(t))} ${f1(-a * Math.cos(t))}L${f1(b * Math.sin(t2))} ${f1(-b * Math.cos(t2))}" stroke="${C.bead}" stroke-width="1.5" stroke-linecap="round"/>`; }
    if (style % 4 === 3) [45, 135, 225, 315].forEach((d) => { const t = (d * Math.PI) / 180, x = f1((DIAL - 3.3) * Math.sin(t)), y = f1(-(DIAL - 3.3) * Math.cos(t)); s += `<circle cx="${x}" cy="${y}" r="1.9" fill="${C.rimIn}" stroke="${C.bead}" stroke-width="1"/>`; });
    s += `<circle r="${f1(F)}" fill="${COL.dial}" stroke="${INK}" stroke-width="2"/>`;
    for (let i = 0; i < 12; i++) {
      const t = (i / 12) * 2 * Math.PI, big = i % 3 === 0;
      if (big) { const r = F - 5; s += `<path d="M${f1((r + 3.4) * Math.sin(t))} ${f1(-(r + 3.4) * Math.cos(t))}L${f1(r * Math.sin(t) + 2.6 * Math.cos(t))} ${f1(-r * Math.cos(t) + 2.6 * Math.sin(t))}L${f1((r - 3.4) * Math.sin(t))} ${f1(-(r - 3.4) * Math.cos(t))}L${f1(r * Math.sin(t) - 2.6 * Math.cos(t))} ${f1(-r * Math.cos(t) - 2.6 * Math.sin(t))}Z" fill="${i ? INK : C.q}"/>`; }
      else { const r0 = F - 6, r1 = F - 2.5; s += `<path d="M${f1(r0 * Math.sin(t))} ${f1(-r0 * Math.cos(t))}L${f1(r1 * Math.sin(t))} ${f1(-r1 * Math.cos(t))}" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>`; }
    }
    return s;
  }
  // the plate above a clock: [arrow  x2]
  const PW = 2.0 * U, PH = 0.82 * U;
  // where a clock's plate sits: [dx, dy] from the clock's centre, in the plate's own units (it is drawn scaled by sc
  // round the clock's centre). Above it, unless a gear the wall's answer puts beside it (or the crank, another clock,
  // another plate or the frame's edge) would be under the plate; then below, then to a side, whichever covers least.
  // A plate always sits nearer its own clock than any other, so no plate can be read as a neighbour's.
  const spotCache = {};
  function plateSpots(p, sc = 1) {
    const key = JSON.stringify([p.w, p.h, p.crank, p.pegs, p.answer, f1(sc)]);
    if (spotCache[key]) return spotCache[key];
    const ans = p.answer || [], w = PW * sc, h = PH * sc, off = DIAL + PH * 0.62, F = 0.62 * U, out = {}, plates = [];
    // (the last two, low to a side, only win when every other spot would sit on something)
    const spots = [[0, -off], [0, off], [-(DIAL + PW * 0.42), -DIAL * 0.75], [DIAL + PW * 0.42, -DIAL * 0.75], [-(DIAL + PW * 0.42), DIAL * 0.75], [DIAL + PW * 0.42, DIAL * 0.75]];
    const clocks = p.pegs.map((g, i) => (g.clock ? i : -1)).filter((i) => i >= 0);
    clocks.forEach((i) => {
      const g = p.pegs[i], discs = [];
      p.pegs.forEach((q, j) => {
        if (j === i) return;
        if (ans[j]) discs.push([q.x * U, q.y * U, (KR[ans[j]] + 0.15) * U + 8]);
        if (q.clock) discs.push([q.x * U, q.y * U, DIAL + 4]);
        else discs.push([q.x * U, q.y * U, 0.24 * U * sc + 12, 4]);   // a bare peg: the plate keeps well clear of it (a plate over a spare peg hides it)
      });
      discs.push([p.crank.x * U, p.crank.y * U, (KR.m + 0.15) * U + 5, 3]);   // the crank draws over plates: a plate under it would be hidden
      let best = spots[0], bs = Infinity, bb = null;
      spots.forEach(([dx, dy], n) => {
        const cx = g.x * U + dx * sc, cy = g.y * U + dy * sc, box = [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2];
        let bad = n * 0.5;   // ties: above first
        discs.forEach(([x, y, r, wt = 1]) => {   // how deep each disc reaches into the plate
          const nx = Math.max(box[0], Math.min(x, box[2])), ny = Math.max(box[1], Math.min(y, box[3])), d = Math.hypot(nx - x, ny - y);
          if (d < r) bad += (r - d + 10) * wt;
        });
        plates.forEach((b) => { if (box[0] < b[2] + 4 && b[0] < box[2] + 4 && box[1] < b[3] + 4 && b[1] < box[3] + 4) bad += 400; });
        const own = Math.hypot(dx * sc, dy * sc);
        clocks.forEach((j) => { if (j !== i && Math.hypot(cx - p.pegs[j].x * U, cy - p.pegs[j].y * U) < own + 6) bad += 300; });
        const out = Math.max(0, -F - box[0], box[2] - p.w * U - F, -F - 2 - box[1], box[3] - p.h * U - F);
        bad += out * 4 + (n >= 4 && out > 0 ? 1000 : 0);   // off the frame (the two low side spots: never)
        if (bad < bs) { bs = bad; best = [dx, dy]; bb = box; }
      });
      out[i] = best; plates.push(bb);
    });
    return (spotCache[key] = out);
  }
  const plateSpot = (p, i, sc = 1) => plateSpots(p, sc)[i];
  function plate(clock, label, spot) {
    const w = PW, h = PH, [px, py] = spot || [0, -DIAL - h * 0.62];
    return `<g transform="translate(${f1(px)} ${f1(py)})"><rect x="${f1(-w / 2)}" y="${f1(-h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h / 2)}" fill="#f8e2a0" stroke="${INK}" stroke-width="2.4"/>` +
      `<path d="M${f1(-w / 2 + h * 0.45)} ${f1(-h / 2 + 4)}H${f1(w / 2 - h * 0.45)}" stroke="#fdf0c4" stroke-width="2.2" stroke-linecap="round"/>` +
      `<g transform="translate(${f1(-w / 2 + h * 0.6)} 1.5)">${wayArrow(clock.dir, h * 0.31, clock.dir > 0 ? COL.way : COL.wayBack, 3.8)}</g>` +
      `<text x="${f1(h * 0.42)}" y="${f1(h * 0.2)}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="${f1(h * 0.62)}" fill="#4a2f1c">${label}</text></g>`;
  }
  function hand(style = 0) {
    const L = DIAL - 10, c = CASES[((style % 4) + 4) % 4].hand;
    return `<path d="M-3.2 6L-1.5 ${-L + 8}L-3.6 ${-L + 4.5}L0 ${-L}L3.6 ${-L + 4.5}L1.5 ${-L + 8}L3.2 6Z" fill="${c}" stroke="${c}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<circle r="6" fill="#f2c24f" stroke="${INK}" stroke-width="2"/>`;
  }
  // a mark by a clock after a test: a green tick or a red cross in a round badge
  function mark(ok) {
    const c = ok ? COL.good : COL.bad;
    const sym = ok ? `<path d="M-5.5 0.5L-1.5 4.5L6 -4.5" fill="none" stroke="${COL.cream}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`
      : `<path d="M-4.5 -4.5L4.5 4.5M4.5 -4.5L-4.5 4.5" fill="none" stroke="${COL.cream}" stroke-width="3.4" stroke-linecap="round"/>`;
    return `<g transform="scale(1.3)"><circle r="12" fill="${c}" stroke="${INK}" stroke-width="2.4"/>${sym}</g>`;
  }
  // a four-point glint
  function glint(r, col = "#fff4d0") {
    const q = r * 0.28;
    return `<path d="M0 ${-r}Q${q} ${-q} ${r} 0Q${q} ${q} 0 ${r}Q${-q} ${q} ${-r} 0Q${-q} ${-q} 0 ${-r}Z" fill="${col}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`;
  }

  // the wall: a polished walnut frame round a pegboard, brass corner plates and a little brass maker's plaque; small holes
  // on every wall spot help count how far apart pegs are
  function wall(W, H) {
    const F = 0.62 * U, w = W * U, h = H * U;
    let s = `<rect x="${-F}" y="${-F}" width="${w + 2 * F}" height="${h + 2 * F}" rx="12" fill="${COL.frame}" stroke="${INK}" stroke-width="3"/>`;
    // a flat sheen along the frame's top and left, and a carved line round the inside
    s += `<path d="M${f1(-F + 9)} ${f1(h + F - 14)}V${f1(-F + 12)}Q${f1(-F + 9)} ${f1(-F + 9)} ${f1(-F + 12)} ${f1(-F + 9)}H${f1(w + F - 14)}" fill="none" stroke="${COL.frameHi}" stroke-width="3.4" stroke-linecap="round"/>`;
    s += `<rect x="-12" y="-12" width="${w + 24}" height="${h + 24}" rx="8" fill="${COL.frameIn}" stroke="${INK}" stroke-width="2.4"/>`;
    s += `<rect x="-6" y="-6" width="${w + 12}" height="${h + 12}" rx="5" fill="${COL.board}" stroke="${INK}" stroke-width="2.6"/>`;
    // engraved in the board, one tone darker: a big clock dial and a gear behind it, and corner flourishes
    const ER = Math.min(w, h) * 0.36, ex = w / 2, ey = h / 2, ET = "#dfbd84";
    s += `<g fill="none" stroke="${ET}" stroke-width="3" stroke-linecap="round" transform="translate(${f1(ex)} ${f1(ey)})">`;
    s += `<circle r="${f1(ER)}"/><circle r="${f1(ER * 0.86)}" stroke-width="2"/>`;
    for (let i = 0; i < 12; i++) { const t = (i / 12) * 2 * Math.PI, a = ER * (i % 3 ? 0.78 : 0.72), b = ER * 0.84; s += `<path d="M${f1(a * Math.sin(t))} ${f1(-a * Math.cos(t))}L${f1(b * Math.sin(t))} ${f1(-b * Math.cos(t))}" stroke-width="${i % 3 ? 2.4 : 4}"/>`; }
    s += `<path transform="scale(${f1((ER * 0.5) / (2.15 * U))})" d="${gearPath("m")}" stroke-width="${f1(3 / ((ER * 0.5) / (2.15 * U)))}"/></g>`;
    const fl = (x, y, sx, sy) => `<path d="M${f1(x)} ${f1(y + sy * 34)}Q${f1(x)} ${f1(y)} ${f1(x + sx * 34)} ${f1(y)}M${f1(x + sx * 8)} ${f1(y + sy * 22)}Q${f1(x + sx * 9)} ${f1(y + sy * 9)} ${f1(x + sx * 22)} ${f1(y + sy * 8)}" fill="none" stroke="${ET}" stroke-width="2.6" stroke-linecap="round"/>`;
    s += fl(U * 0.5, U * 0.5, 1, 1) + fl(w - U * 0.5, U * 0.5, -1, 1) + fl(U * 0.5, h - U * 0.5, 1, -1) + fl(w - U * 0.5, h - U * 0.5, -1, -1);
    let d = "";
    for (let y = 0; y <= H; y++) for (let x = 0; x <= W; x++) d += `M${x * U - 2.6} ${y * U}a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0`;
    s += `<path d="${d}" fill="${COL.hole}"/>`;
    // brass corner plates: an L of brass over each corner of the frame, with two screws
    const L = Math.min(1.5 * U, w / 4, h / 4), T = F - 4;
    [[-F, -F, 1, 1], [w + F, -F, -1, 1], [-F, h + F, 1, -1], [w + F, h + F, -1, -1]].forEach(([x, y, sx, sy]) => {
      const X = (v) => f1(x + sx * v), Y = (v) => f1(y + sy * v);
      s += `<path d="M${X(2)} ${Y(2)}H${X(L)}Q${X(L + 6)} ${Y(T / 2 + 1)} ${X(L)} ${Y(T)}H${X(T)}V${Y(L)}Q${X(T / 2 + 1)} ${Y(L + 6)} ${X(2)} ${Y(L)}Z" fill="#e0a940" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`;
      s += `<path d="M${X(6)} ${Y(T - 6)}V${Y(8)}Q${X(6)} ${Y(6)} ${X(8)} ${Y(6)}H${X(L - 4)}" fill="none" stroke="#fbe39a" stroke-width="2" stroke-linecap="round"/>`;
      [[T / 2 + 2, L - 7], [L - 7, T / 2 + 2]].forEach(([a, b]) => { s += `<circle cx="${X(a)}" cy="${Y(b)}" r="3.2" fill="#f5d27a" stroke="${INK}" stroke-width="1.5"/><path d="M${f1(x + sx * a - 1.8)} ${f1(y + sy * b - 1.8)}l3.6 3.6" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>`; });
    });
    // the maker's plaque, middle of the bottom rail: brass, with a little gear and two engraved lines
    const pw = Math.min(3.2 * U, w * 0.4), ph = F - 8, py = h + F / 2 + 1;
    s += `<rect x="${f1(w / 2 - pw / 2)}" y="${f1(py - ph / 2)}" width="${f1(pw)}" height="${f1(ph)}" rx="${f1(ph / 2)}" fill="#e8b443" stroke="${INK}" stroke-width="2.2"/>`;
    s += `<g transform="translate(${f1(w / 2 - pw / 2 + ph / 2 + 2)} ${f1(py)}) scale(0.24)"><path d="${gearPath("s")}" fill="#b98222"/><circle r="12" fill="#e8b443"/></g>`;
    s += `<path d="M${f1(w / 2 - pw / 2 + ph + 4)} ${f1(py - 2.6)}H${f1(w / 2 + pw / 2 - ph / 2 - 2)}M${f1(w / 2 - pw / 2 + ph + 4)} ${f1(py + 2.6)}H${f1(w / 2 + pw / 2 - ph - 6)}" stroke="#a87418" stroke-width="2" stroke-linecap="round"/>`;
    // a brass hanger at the top: the board hangs on the wall from it
    s += `<path d="M${f1(w / 2 - 14)} ${f1(-F + 1)}Q${f1(w / 2)} ${f1(-F - 6)} ${f1(w / 2 + 14)} ${f1(-F + 1)}" fill="none" stroke="#b98222" stroke-width="3.4" stroke-linecap="round"/>`;
    s += `<circle cx="${f1(w / 2)}" cy="${f1(-F / 2)}" r="6" fill="#e8b443" stroke="${INK}" stroke-width="2"/><circle cx="${f1(w / 2)}" cy="${f1(-F / 2)}" r="2.2" fill="${INK}"/>`;
    return s;
  }

  // the cuckoo clock for the win: a little wooden house with a clock face, two doors and a bird on a spring.
  // Parts are returned separately so the doors can swing and the bird can pop out. Centred on 0,0 at the face.
  function cuckoo() {
    const body = `<path d="M-56 -30L-56 74L56 74L56 -30Z" fill="#8a4b2c" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
      `<path d="M-48 -22L-48 66L48 66L48 -22Z" fill="none" stroke="#b9703f" stroke-width="3"/>` +
      // the gable behind the doorway, then the roof: two slopes with a little carved ridge
      `<path d="M-60 -18L0 -74L60 -18Z" fill="#8a4b2c" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
      `<path d="M-74 -22L0 -88L74 -22L62 -14L0 -70L-62 -14Z" fill="#b5413a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
      `<circle cx="0" cy="-92" r="7" fill="#e8b443" stroke="${INK}" stroke-width="2.4"/>` +
      // the doorway above the face
      `<path d="M-17 -12L-17 -44A17 17 0 0 1 17 -44L17 -12Z" fill="#4a2f1c" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` +
      // the face
      `<circle cx="0" cy="26" r="30" fill="${COL.dial}" stroke="${INK}" stroke-width="3"/>` +
      [0, 1, 2, 3].map((i) => { const t = (i / 4) * 2 * Math.PI; return `<path d="M${f1(23 * Math.sin(t))} ${f1(26 - 23 * Math.cos(t))}L${f1(27 * Math.sin(t))} ${f1(26 - 27 * Math.cos(t))}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`; }).join("") +
      `<path d="M0 26L0 6M0 26L12 30" stroke="${COL.hand}" stroke-width="3.4" stroke-linecap="round"/><circle cx="0" cy="26" r="4" fill="#f2c24f" stroke="${INK}" stroke-width="1.8"/>` +
      // carved leaves under the house, and the two pine-cone weights on chains
      `<path d="M-40 74Q-20 92 0 78Q20 92 40 74Z" fill="#8cae5a" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` +
      `<path d="M-22 78V120M22 78V108" stroke="#b98222" stroke-width="2.4" stroke-dasharray="4 3"/>` +
      `<path d="M-29 120Q-22 112 -15 120L-15 138Q-22 146 -29 138Z" fill="#7d4f30" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<path d="M15 108Q22 100 29 108L29 126Q22 134 15 126Z" fill="#7d4f30" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`;
    const doorL = `<path d="M-17 -12L-17 -44A17 17 0 0 1 0 -61L0 -12Z" fill="#e0a940" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="-5" cy="-30" r="2.4" fill="${INK}"/>`;
    const doorR = `<path d="M17 -12L17 -44A17 17 0 0 0 0 -61L0 -12Z" fill="#e0a940" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="5" cy="-30" r="2.4" fill="${INK}"/>`;
    // the bird, facing the player: a round body with a cream belly patch, one small beak, tall-oval eyes
    const bird = `<path d="M-4 0V-26" stroke="#b98222" stroke-width="3"/>` +
      `<path d="M-15 -36Q-24 -30 -20 -22L-11 -28Z" fill="#8a5a36" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="M15 -36Q24 -30 20 -22L11 -28Z" fill="#8a5a36" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
      `<ellipse cx="0" cy="-34" rx="15" ry="14" fill="#b5643a" stroke="${INK}" stroke-width="2.6"/>` +
      `<ellipse cx="0" cy="-29" rx="8" ry="7" fill="#f8e2c0"/>` +
      `<ellipse cx="-5.5" cy="-39" rx="3.6" ry="4.6" fill="${COL.cream}"/><ellipse cx="5.5" cy="-39" rx="3.6" ry="4.6" fill="${COL.cream}"/>` +
      `<ellipse cx="-5.5" cy="-38.6" rx="2" ry="3" fill="#3a2414"/><ellipse cx="5.5" cy="-38.6" rx="2" ry="3" fill="#3a2414"/>` +
      `<path d="M-4 -34L0 -28L4 -34Z" fill="#f2c24f" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<circle cx="-10" cy="-33" r="2.4" fill="#ffb0c0"/><circle cx="10" cy="-33" r="2.4" fill="#ffb0c0"/>` +
      `<path d="M-3 -48Q0 -55 3 -48" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`;
    return { body, doorL, doorR, bird };
  }

  // the header ornament: a little gold gear that turns slowly
  function ornament() {
    return `<svg viewBox="-100 -100 200 200" aria-hidden="true"><g class="orn-turn">${gear("m", { sw: 7 })}</g></svg>`;
  }

  // a small picture of one gear for the tray chips
  function chipGear(k) {
    const R = KR[k] * U + 0.15 * U + 3;
    return `<svg viewBox="${-R} ${-R} ${2 * R} ${2 * R}" aria-hidden="true">${gear(k, { sw: k === "l" ? 5 : k === "m" ? 3.6 : 2.6 })}${gearShine(k)}</svg>`;
  }

  // every gear's resting angle (degrees), so meshed teeth sit between each other: worked out from the crank outwards.
  // place[i] = the kind on peg i or null; returns { c: crank angle, <peg index>: angle }
  function phases(p, place) {
    const G = window.Gears, pos = (i) => (i === "c" ? p.crank : p.pegs[i]), k = (i) => (i === "c" ? G.CRANK : place[i]);
    const nodes = ["c"].concat(p.pegs.map((_, i) => i).filter((i) => place[i]));
    const ph = {}, adj = {};
    nodes.forEach((i) => { adj[i] = []; });
    for (let a = 0; a < nodes.length; a++) for (let b = a + 1; b < nodes.length; b++) {
      const i = nodes[a], j = nodes[b];
      if (G.touch(pos(i), k(i), pos(j), k(j)) === 1) { adj[i].push(j); adj[j].push(i); }
    }
    for (const s of nodes) {
      if (s in ph) continue;
      ph[s] = 0; const q = [s];
      while (q.length) {
        const i = q.shift();
        for (const j of adj[i]) {
          if (j in ph) continue;
          const A = pos(i), B = pos(j), al = (Math.atan2(B.x - A.x, -(B.y - A.y)) * 180) / Math.PI;   // 0 = straight up, clockwise
          const Ta = KT[k(i)], Tb = KT[k(j)], ua = ((((al - ph[i]) * Ta) / 360) % 1 + 1) % 1;
          ph[j] = al + 180 - ((0.5 - ua) * 360) / Tb;
          q.push(j);
        }
      }
    }
    return ph;
  }
  // each clock on a wall gets its own case, in peg order: { <peg index>: style }
  function clockStyles(p) { const o = {}; let n = 0; p.pegs.forEach((g, i) => { if (g.clock) o[i] = n++; }); return o; }
  // the whole wall as one still picture (the win card, the cover board): frame, pegs, gears, clock faces and plates
  function scene(p, place, o = {}) {
    const ph = phases(p, place), sw = o.sw || 2.6;
    let s = wall(p.w, p.h);
    s += p.pegs.map((g) => peg(g.x * U, g.y * U)).join("");
    const g1 = (g, k, a) => `<g transform="translate(${g.x * U} ${g.y * U})"><g transform="rotate(${(a || 0).toFixed(1)})">${gear(k, { sw })}</g>${gearShine(k)}</g>`;
    p.pegs.forEach((g, i) => { if (place[i]) s += g1(g, place[i], ph[i]); });
    const cs = clockStyles(p);
    p.pegs.forEach((g, i) => { if (g.clock) s += `<g transform="translate(${g.x * U} ${g.y * U})">${dial(g.clock, null, cs[i])}${hand(cs[i])}${o.plates === false ? "" : plate(g.clock, window.Gears.SPEED[g.clock.k], plateSpot(p, i))}</g>`; });
    s += `<g transform="translate(${p.crank.x * U} ${p.crank.y * U})"><g transform="rotate(${(ph.c || 0).toFixed(1)})">${gear("m", { crank: true, sw })}</g>${gearShine("m", { crank: true })}${crankArm()}</g>`;
    const F = 0.62 * U;
    return { svg: s, viewBox: `${-F - 4} ${-F - 4} ${p.w * U + 2 * F + 8} ${p.h * U + 2 * F + 8}` };
  }

  return { phases, scene, clockStyles, plateSpot, gearShine, CASES, U, INK, COL, KR, KT, DIAL, gearPath, gear, crankArm, peg, wayArrow, dial, plate, hand, mark, glint, wall, cuckoo, ornament, chipGear };
})();
