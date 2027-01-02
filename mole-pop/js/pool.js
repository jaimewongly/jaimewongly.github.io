/* Tide Peekers: everything the game draws besides the creatures themselves (those are in tide-art.js): a pool and who is in
   it, the beach at low tide, the little effects, the How to play pictures and the title's shell.
   (The moles in art.js stay in this folder because Toot Toot Rally borrows them for its roadside.) */
window.TP_ART = (() => {
  "use strict";
  const T = window.TIDE_ART, O = T.O, S = T.S, LIST = T.LIST;
  const n = (v) => +(+v).toFixed(1);
  let uid = 0;
  // who pops up as what: nine worth 10, the hermit crab (two taps), the gold garibaldi, and the clam to leave alone
  const PEEKERS = ["star", "octopus", "urchin", "crab", "sculpin", "sunstar", "anemone", "brittle", "shrimp"];
  const ID = { hermit: "hermit", gold: "fish", clam: "clam" };

  // ---------------- a pool: the back rim, the water, whoever is up (cut at the waterline), the front rim ----------------
  function pool(i, inner = "", up = false) {
    const u = "tp" + (++uid), [d1, d2] = T.DECO[i % T.DECO.length];
    return `<svg viewBox="0 -20 120 170" aria-hidden="true"><defs><clipPath id="${u}"><path d="${T.WL}"/></clipPath></defs>${T.BACK}${d1}${T.POOL}` +
      `<path data-calm d="M38 121 Q50 125 62 121 M70 117 Q77 120 84 117" fill="none" stroke="#eefbfd" stroke-width="3" stroke-linecap="round"${up ? ' display="none"' : ""}/>` +
      `<g clip-path="url(#${u})"><g data-crit>${inner}</g></g><g data-ripple></g>${T.LIP}${d2}</svg>`;
  }
  const critter = (id, face) => T.draw(id, face);
  const ripple = (id) => T.ripple(id);

  // ---------------- small things ----------------
  const scallop = (x, y, k, c = "#f7c3a4", r = "#dd9a7a", a = 0) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${a}) scale(${n(k * 10) / 10})"><path d="M-5 8 L-12 -2 C-12 -14 12 -14 12 -2 L5 8 Z" fill="${c}" ${S(2.4)}/><path d="M0 5 V-8 M-3 5 L-7 -5 M3 5 L7 -5" stroke="${r}" stroke-width="1.8" stroke-linecap="round"/></g>`;
  const whelk = (x, y, k, a = 0) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${a}) scale(${k})"><path d="M-14 3 C-13 -7 -3 -10 4 -7 C10 -6 14 -3 19 0 C14 4 9 6 3 7 C-4 10 -13 10 -14 3 Z" fill="#e9c9a4" ${S(2.4)}/><path d="M-2 -8 Q2 0 -2 8 M6 -6 Q9 0 6 6" fill="none" stroke="#c48d68" stroke-width="2" stroke-linecap="round"/></g>`;
  const dollar = (x, y, k) => `<g transform="translate(${n(x)} ${n(y)}) scale(${k} ${n(k * 7) / 10})"><circle r="11" fill="#f6ead6" ${S(2.4)}/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-5" rx="1.9" ry="3.6" transform="rotate(${a})" fill="#d8bc98"/>`).join("")}</g>`;
  const drift = (x, y, k, a = -6) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${a}) scale(${k})"><path d="M-34 4 C-36 -4 -28 -7 -20 -6 L-4 -7 L2 -18 L8 -17 L7 -7 C20 -7 32 -5 35 0 C36 6 28 8 18 7 L-22 8 C-29 9 -33 8 -34 4 Z" fill="#cbb095" ${S(2.6)}/><path d="M-24 1 H-6 M4 0 H22" stroke="#a98a6c" stroke-width="2.2" stroke-linecap="round"/></g>`;
  const kelp = (x, y, k, a = 0) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${a}) scale(${k})"><path d="M-26 4 C-16 -8 -8 10 4 0 C12 -7 20 2 28 -4 C26 6 16 10 8 7 C-4 14 -14 4 -26 4 Z" fill="#7d9a55" ${S(2.4)}/><circle cx="-10" cy="5" r="4" fill="#a3bb6d" ${S(2)}/><circle cx="15" cy="3" r="3.6" fill="#a3bb6d" ${S(2)}/></g>`;
  const grass = (x, y, k) => `<g transform="translate(${n(x)} ${n(y)}) scale(${k})"><path d="M-14 0 C-15 -12 -20 -20 -25 -25 C-15 -23 -10 -14 -8 -7 C-8 -19 -9 -28 -7 -37 C0 -28 0 -16 0 -7 C3 -18 8 -26 15 -31 C14 -20 10 -10 11 -5 C15 -12 20 -15 26 -17 C22 -9 18 -4 15 0 Z" fill="#9fc07a" ${S(2.5)}/></g>`;

  // ---------------- the beach at low tide ----------------
  // W x H stage px; sand: where the beach starts; spots: the pools [x, y, s]. All flat shapes, nothing busy near a pool.
  function scene(W, H, sand, still, spots = []) {
    const u = Math.max(0.75, Math.min(1.7, Math.min(W / 364, sand / 150))), s0 = spots[0] ? spots[0][2] : 1;
    const sea = sand * 0.55, band = (sand - sea) / 3, R = (i, a) => (i * a) % 1;
    const cloud = (x, y, k) => `<path transform="translate(${n(x)} ${n(y)}) scale(${n(k * 10) / 10})" d="M-34 0 C-36 -11 -25 -17 -16 -13 C-11 -26 9 -28 15 -16 C25 -21 37 -12 34 0 Z" fill="#fffaf3" ${S(2.4)}/>`;
    const gull = (x, y, k) => `<path transform="translate(${n(x)} ${n(y)}) scale(${k})" d="M-13 -4 C-8 -9 -3 -7 0 0 C3 -7 8 -9 13 -4" fill="none" ${S(2.8)}/>`;
    const wave = (x, y, c = "#eefbfd", k = 1) => `<path transform="translate(${n(x)} ${n(y)}) scale(${k})" d="M0 0 q6 -5 12 0 t12 0 t12 0" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/>`;
    // a wavy edge across the whole stage
    const edge = (y, a, len, ph) => { let d = `M-10 ${n(y)}`, x = -10 - ph; const k = Math.ceil((W + 20 + ph) / len) + 1; d = `M${n(x)} ${n(y)}`; for (let i = 0; i < k; i++, x += len) d += ` Q${n(x + len / 2)} ${n(y + (i % 2 ? a : -a))} ${n(x + len)} ${n(y)}`; return [d, x]; };
    const sheet = (y, a, len, ph, fill, line = "") => { const [d, x] = edge(y, a, len, ph); return `<path d="${d} V${H + 10} H${n(-10 - ph)} Z" fill="${fill}" ${line}/>`; };

    // the headland and its lighthouse (right), a far green shore (left), two sea stacks and a little boat between them
    const lx = W - 50 * u, ly = sea - 2 * u, k = Math.min(u, (ly - 8) / 88);
    const land = `<path d="M-8 ${n(sea + 4)} V${n(sea - 20 * u)} C${n(W * 0.06)} ${n(sea - 33 * u)} ${n(W * 0.13)} ${n(sea - 26 * u)} ${n(W * 0.17)} ${n(sea - 15 * u)} C${n(W * 0.22)} ${n(sea - 18 * u)} ${n(W * 0.27)} ${n(sea - 8 * u)} ${n(W * 0.3)} ${n(sea + 4)} Z" fill="#b4d6a3" ${S(2.4)}/><path d="M${n(W * 0.03)} ${n(sea - 14 * u)} Q${n(W * 0.08)} ${n(sea - 20 * u)} ${n(W * 0.13)} ${n(sea - 13 * u)}" fill="none" stroke="#99c189" stroke-width="3" stroke-linecap="round"/>`;
    const cq = Math.min(1, band * 1.1 / (31 * u));   // the cliff's cracks stay on the cliff when the sea is narrow
    const head = `<path d="M${n(lx - 92 * u)} ${n(sea + band * 1.25)} C${n(lx - 84 * u)} ${n(sea + 2 * u)} ${n(lx - 66 * u)} ${n(ly + 15 * u)} ${n(lx - 46 * u)} ${n(ly + 5 * u)} L${W + 10} ${n(ly)} V${n(sea + band * 1.5)} C${n(W - 20 * u)} ${n(sea + band * 1.75)} ${n(lx - 40 * u)} ${n(sea + band * 1.05)} ${n(lx - 92 * u)} ${n(sea + band * 1.25)} Z" fill="#d9b598" ${S(2.8)}/>` +
      `<path d="M${n(lx - 40 * u)} ${n(ly + 20 * u)} L${n(lx - 43 * u)} ${n(ly + (20 + 8 * cq) * u)} M${n(lx - 4 * u)} ${n(ly + 19 * u)} L${n(lx - 7 * u)} ${n(ly + (19 + 13 * cq) * u)} M${n(lx + 28 * u)} ${n(ly + 17 * u)} V${n(ly + (17 + 13 * cq) * u)}" stroke="#bd967b" stroke-width="3.4" stroke-linecap="round"/>` +
      `<path d="M${n(lx - 54 * u)} ${n(ly + 8 * u)} C${n(lx - 42 * u)} ${n(ly - 9 * u)} ${n(lx + 22 * u)} ${n(ly - 9 * u)} ${W + 10} ${n(ly - 7 * u)} V${n(ly + 9 * u)} C${n(lx + 26 * u)} ${n(ly + 6 * u)} ${n(lx + 2 * u)} ${n(ly + 17 * u)} ${n(lx - 18 * u)} ${n(ly + 8 * u)} C${n(lx - 30 * u)} ${n(ly + 15 * u)} ${n(lx - 46 * u)} ${n(ly + 15 * u)} ${n(lx - 54 * u)} ${n(ly + 8 * u)} Z" fill="#a6d888" ${S(2.4)}/>` +
      `<g class="tp-light" transform="translate(${n(lx)} ${n(ly - 2 * u)}) scale(${n(k * 100) / 100})"><path d="M-12 0 L-8 -50 H8 L12 0 Z" fill="#fffaf3" ${S(2.8)}/><path d="M-10.6 -17 L-9.3 -33 H9.3 L10.6 -17 Z" fill="#e8705a" ${S(2.3)}/><path d="M-4 0 V-8 C-4 -13 4 -13 4 -8 V0 Z" fill="#b98455" ${S(2)}/><rect x="-7" y="-64" width="14" height="12" fill="#ffe08a" ${S(2.4)}/><rect x="-12" y="-54" width="24" height="5" rx="2" fill="#e8d6bd" ${S(2.2)}/><path d="M-10 -64 C-8 -76 8 -76 10 -64 Z" fill="#e8705a" ${S(2.4)}/></g>`;
    const st = (x, y, k, w = 1) => `<g transform="translate(${n(x)} ${n(y)}) scale(${n(k * w * 100) / 100} ${n(k * 100) / 100})"><path d="M-20 4 C-20 -12 -15 -18 -14 -32 C-9 -42 5 -42 9 -32 C12 -18 19 -14 21 4 Z" fill="#d9b598" ${S(2.6)}/><path d="M-14 -30 C-10 -42 6 -42 9 -32 C6 -26 2 -31 -2 -27 C-6 -24 -10 -32 -14 -30 Z" fill="#a6d888" ${S(2.2)}/><path d="M6 -18 L9 -6 M-9 -16 L-11 -6" stroke="#bd967b" stroke-width="3" stroke-linecap="round"/><path d="M-25 5 Q-12 0 0 5 T25 5" fill="none" stroke="#eefbfd" stroke-width="3" stroke-linecap="round"/></g>`;
    const boat = `<g class="tp-boat"><g transform="translate(${n(W * 0.44)} ${n(sea + band * 0.95)}) scale(${n(u * 90) / 100})"><path d="M0 -6 V-40" ${S(3)}/><path d="M3 -38 C14 -30 19 -18 20 -9 H3 Z" fill="#ffd45e" ${S(2.4)}/><path d="M-3 -32 C-10 -25 -14 -17 -15 -9 H-3 Z" fill="#fffaf3" ${S(2.4)}/><path d="M-20 -5 H24 C21 4 16 7 10 7 H-9 C-15 6 -18 2 -20 -5 Z" fill="#e8705a" ${S(2.6)}/><path d="M-26 9 Q-13 5 0 9 T28 9" fill="none" stroke="#eefbfd" stroke-width="3" stroke-linecap="round"/></g></g>`;
    let waves = ""; for (let i = 0; i < Math.ceil(W / 62); i++) { const x = (i + R(i + 1, 0.618)) * 62, r = i % 3; if (r === 0 && Math.abs(x + 18 - W * 0.44) < 46 * u) continue; if (x > lx - 126 * u && r < 2) continue; if (r < 2 && x + 36 > W * 0.25 - 26 * u && x < W * 0.315 + 22 * u) continue; waves += wave(x, sea + band * (r + 0.55), r === 2 ? "#fffdf7" : "#c6ebf3", r === 2 ? 1 : 0.8); }

    // the sand: wet by the water, then dry, with soft wind ripples and things the tide left behind, all clear of the pools
    const clear = (x, y, m) => spots.every(([a, b, s]) => Math.abs(x - a) > (66 + m) * s || y < b - 118 * s || y > b + (30 + m) * s);
    const between = (x, y, m) => spots.every(([a, b, s]) => Math.hypot((x - a) / 1.25, y - b) > (48 + m) * s) ;
    let marks = "", bits = "", placed = [];
    for (let i = 1; i < 60; i++) { const x = R(i, 0.618034) * W, y = sand + 30 + R(i, 0.414214) * (H - sand - 40);
      if (i % 3 === 0 && between(x, y, 14)) marks += `<path d="M${n(x - 15)} ${n(y)} q7.5 -4.5 15 0 t15 0" fill="none" stroke="#e5c78f" stroke-width="3" stroke-linecap="round"/>`;
      else marks += `<circle cx="${n(x)}" cy="${n(y)}" r="${1.5 + (i % 3) * 0.5}" fill="${i % 2 ? "#d9b87c" : "#fcecc9"}"/>`; }
    // in the gaps between the pools, one small find each; bigger ones where a wide screen leaves open sand
    const finds = [(x, y, k) => scallop(x, y, 0.8 * k, "#f4a9a0", "#d97f78", -14), (x, y, k) => whelk(x, y, 0.8 * k, -12), (x, y, k) => dollar(x, y, 0.85 * k), (x, y, k) => scallop(x, y, 0.75 * k, "#ffd9a8", "#dba468", 16), (x, y, k) => kelp(x, y, 0.62 * k, 8), (x, y, k) => T.stone(x, y, 7 * k)];
    if (spots.length === 9) { let q = 0;
      for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) { const a = spots[r * 3 + c], b = spots[r * 3 + c + 1], d = spots[r * 3 + c + 3]; bits += finds[(q++ * 5 + 1) % 6]((a[0] + b[0]) / 2, a[1] + (d[1] - a[1]) * 0.47, s0); }
      const side = spots[0][0] - 64 * s0;   // open sand left of the first pool, and the same on the right
      if (side > 54) { const big = Math.min(1.5, Math.max(0.8, side / 90)), ys = [0.2, 0.5, 0.82].map((t) => sand + (H - sand) * t);
        bits += grass(side * 0.4, ys[0] + 8, big) + drift(side * 0.5, ys[1], Math.min(big, side / 84)) + scallop(side * 0.34, ys[2], big, "#f4a9a0", "#d97f78", -14) + dollar(side * 0.68, ys[2] + 14, big * 0.8) +
          T.stone(W - side * 0.62, ys[0] + 10, 13 * big) + T.stone(W - side * 0.36, ys[0] + 14, 9 * big) + whelk(W - side * 0.55, ys[1], big, -14) + grass(W - side * 0.5, ys[2] + 20, big * 0.95); } }
    const gulls = gull(W * 0.33, sea * 0.3, 0.9 * u) + gull(W * 0.4, sea * 0.44, 0.65 * u);
    return `<svg class="tp-scene" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><rect width="${W}" height="${H}" fill="#cfeaf5"/><rect y="${n(sea * 0.62)}" width="${W}" height="${n(sea)}" fill="#def1f2"/>` +
      `<circle cx="${n(W * 0.56)}" cy="${n(sea * 0.36)}" r="${n(15 * u)}" fill="#ffd45e" ${S(2.6)}/>${cloud(W * 0.17, sea * 0.44, 0.78 * u)}${cloud(W * 0.68, sea * 0.62, 0.55 * u)}${gulls}` +
      land + `<rect x="-5" y="${n(sea)}" width="${W + 10}" height="${H}" fill="#6dbcd6" ${S(2.6)}/>` + sheet(sea + band * 1.1, 3, 46, 10, "#84cbe0") + st(W * 0.25, sea + band * 0.9, 0.8 * u) + st(W * 0.315, sea + band * 1.1, 0.5 * u, 1.1) + boat + head +
      sheet(sea + band * 2.05, 3.5, 58, 24, "#a5dce8") + waves + sheet(sand - 6, 6, 92, 30, "#fffdf7", S(0.01)) + sheet(sand, 6, 92, 30, "#e6c795") + sheet(sand + 15, 5, 120, 64, "#f3dcae") + marks + bits + `</svg>`;
  }

  // ---------------- effects ----------------
  const BURST = [0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M0 -36 V-48" transform="rotate(${a})" stroke="${O}" stroke-width="8" stroke-linecap="round"/><path d="M0 -36 V-48" transform="rotate(${a})" stroke="#dff6fb" stroke-width="4" stroke-linecap="round"/>`).join("");
  const drop = (x, y, r, a, c) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 ${-r * 1.35} C${r * 0.5} ${-r * 0.5} ${r * 0.9} 0 ${r * 0.9} ${r * 0.35} A${r * 0.9} ${r * 0.9} 0 0 1 ${-r * 0.9} ${r * 0.35} C${-r * 0.9} 0 ${-r * 0.5} ${-r * 0.5} 0 ${-r * 1.35} Z" fill="${c}" ${S(2.2)}/>`;
  const STARS = (gold) => { const c = gold ? "#ffd45e" : "#a5e0ee"; return drop(-28, 4, 7, -28, c) + drop(0, -10, 8.5, 0, c) + drop(28, 4, 7, 28, c); };
  const SPLASH = `<svg viewBox="-40 -24 80 34"><path d="M-30 6 C-32 -2 -26 -8 -20 -4 C-18 -14 -8 -16 -5 -7 C0 -18 10 -14 10 -5 C16 -12 26 -8 24 0 C32 -2 34 5 28 8 Z" fill="#c9eef6" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/></svg>`;

  // ---------------- How to play: 1 tap a creature, 2 leave the clam, 3 the gold garibaldi, 4 the hermit crab ----------------
  function howto(k) {
    const who = { 1: "star", 2: "clam", 3: "fish", 4: "hermit" }[k];
    const over = { 1: `<g transform="translate(14 28)"><g class="tp-how-finger"><path d="M76 58 C76 50 87 50 87 58 V80 C93 76 101 78 101 86 V104 C101 118 92 126 81 126 C70 126 63 119 61 110 L55 94 C53 88 61 84 65 90 L76 100 Z" fill="#fffaf3" ${S(3)}/></g></g>`,
      2: `<g transform="translate(18 8)"><circle r="16" fill="#fffaf3" ${S(3)}/><path d="M-8 -8 L8 8 M8 -8 L-8 8" stroke="#e8705a" stroke-width="5" stroke-linecap="round"/></g>`,
      3: `<g transform="translate(60 -4)"><rect x="-27" y="-15" width="54" height="29" rx="14.5" fill="#fffaf3" ${S(2.6)}/><text x="0" y="6.5" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="18" fill="#d9663f">+50</text></g>`,
      4: `<g transform="translate(60 -4)"><rect x="-27" y="-15" width="54" height="29" rx="14.5" fill="#fffaf3" ${S(2.6)}/><text x="0" y="6.5" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="18" fill="#2b8580">x2</text></g>` }[k];
    return `<svg viewBox="-4 -26 128 176" aria-hidden="true"><rect x="-10" y="-30" width="140" height="190" fill="#d9f0f6"/><rect x="-10" y="70" width="140" height="90" fill="#f3dcae"/><path d="M-10 70 H130" ${S(2.6)}/>${pool(k, critter(who, "up"), true).replace("<svg ", '<svg x="0" y="-20" width="120" height="170" overflow="visible" ')}${over}</svg>`;
  }
  const ORN = `<svg viewBox="-16 -16 32 28" aria-hidden="true"><path d="M-5 8 L-12 -2 C-12 -14 12 -14 12 -2 L5 8 Z" fill="#f4a9a0" ${S(2.6)}/><path d="M0 5 V-8 M-3 5 L-7 -5 M3 5 L7 -5" stroke="#d97f78" stroke-width="2" stroke-linecap="round"/></svg>`;
  return { PEEKERS, ID, pool, critter, ripple, scene, BURST, STARS, SPLASH, howto, ORN, O };
})();
