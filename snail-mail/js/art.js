/* Snail Mail art: the garden after the rain, drawn in SVG in the house style (flat fills, one #7a4e32 outline, round
 * joins, never pure white). Every cell is 100 units; drawings for a cell are centred on (0, 0). The snails face the
 * player (a big round shell, the head in front, eyes on stalks), so they never have to turn round to slide. The flower
 * pots are the house fern pot (house/js/props.js). */
window.ART = (function () {
  "use strict";
  const O = "#7a4e32", CREAM = "#fffaf3", U = 100, M = 30;
  const ol = (w = 3) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const f1 = (n) => Math.round(n * 10) / 10;
  // the snails: shell colour, its darker spiral, the mailbox mat's tint, and the shape mark (colour-blind friendly)
  const SNAILS = [
    { name: "coral", mark: "heart", shell: "#f08a7e", dark: "#cf6458", tint: "#f9d3cb" },
    { name: "blue", mark: "star", shell: "#7fb6e8", dark: "#558fc6", tint: "#d3e6f6" },
    { name: "yellow", mark: "leaf", shell: "#f5c95a", dark: "#d2a032", tint: "#f8e6b2" },
    { name: "green", mark: "drop", shell: "#8fd3bd", dark: "#5fae95", tint: "#d2eee3" },
  ];
  const BODY = "#f6dcb2", BODY_D = "#e8c28f";
  const GRASS = "#a9d68f", GRASS_D = "#97c87d", GRASS_L = "#b8de9f";

  // the shape marks, about r across, centred on (x, y)
  function markPath(kind, x, y, r) {
    const s = r / 10, T = (d) => `<path transform="translate(${f1(x)} ${f1(y)}) scale(${f1(s * 100) / 100})" d="${d}"`;
    if (kind === "heart") return T("M0 9C-6 4.6-10 1-10-3.4A5.2 5.2 0 0 1 0-6.4 5.2 5.2 0 0 1 10-3.4C10 1 6 4.6 0 9Z");
    if (kind === "star") return T("M0-10L2.9-3.9 9.5-3.1 4.6 1.4 5.9 8.1 0 4.8-5.9 8.1-4.6 1.4-9.5-3.1-2.9-3.9Z");
    if (kind === "leaf") return T("M-7.5 7.5C-9.5-2.5-3.5-9 8.5-9.5 8.5 2.5 2 9-7.5 7.5Z");
    return T("M0-10C4 -4.5 7.5-0.5 7.5 3.2A7.5 7.5 0 0 1-7.5 3.2C-7.5-0.5-4-4.5 0-10Z");   // drop
  }
  const mark = (kind, x, y, r, fill, line = O, w = 1.8) => markPath(kind, x, y, r) + ` fill="${fill}" stroke="${line}" stroke-width="${f1(w * 10 / r)}" stroke-linejoin="round"/>` + (kind === "leaf" ? `<path transform="translate(${f1(x)} ${f1(y)}) scale(${f1(r / 10 * 100) / 100})" d="M-5.5 5.5L4.5-5" fill="none" stroke="${line}" stroke-width="${f1(w * 8 / r)}" stroke-linecap="round"/>` : "");

  /* ---------- a snail, side on with its face turned to the player ---------- */
  // The snails are tipped about by the garden rather than crawling, so they always face the same way (no turning).
  // look: "" usual, "happy" closed smiling eyes (home), "bump" squinting for a moment
  function snail(i, look = "") {
    const S = SNAILS[i % SNAILS.length];
    const cx = -8, cy = 4, R = 27;
    let s = `<g transform="translate(-1 4) scale(0.84)">`;   // inside its own cell, with a strip of the mat still showing
    // the body: a soft tail on the left, the neck and head rising on the right
    s += `<path d="M-42 35C-44 28 -36 25 -24 25H16C18 12 20 -2 26 -10 33 -19 46 -16 47 -4 48 8 44 20 43 35Z" fill="${BODY}" ${ol()}/>`;
    // the eye stalks, then the shell on the back
    const stalk = (x1, y1, x2, y2) => `<path d="M${x1} ${y1}Q${(x1 + x2) / 2 - 2} ${(y1 + y2) / 2} ${x2} ${y2}" fill="none" stroke="${O}" stroke-width="8.4" stroke-linecap="round"/>` +
      `<path d="M${x1} ${y1}Q${(x1 + x2) / 2 - 2} ${(y1 + y2) / 2} ${x2} ${y2}" fill="none" stroke="${BODY}" stroke-width="3.4" stroke-linecap="round"/>`;
    const E = [[24, -36], [43, -33]];
    s += stalk(31, -10, E[0][0] + 1, E[0][1] + 7) + stalk(39, -11, E[1][0] - 1, E[1][1] + 7);
    s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${S.shell}" ${ol()}/>`;
    s += `<path d="M${cx + 12.5} ${cy}A12.5 12.5 0 0 0 ${cx - 12.5} ${cy}A16 16 0 0 0 ${cx + 19.5} ${cy}A21 21 0 0 0 ${cx - 22.5} ${cy}" fill="none" stroke="${S.dark}" stroke-width="3.3" stroke-linecap="round"/>`;
    s += mark(S.mark, cx, cy - 0.5, 10.5, CREAM, O, 1.8);
    // the eyes at the tips of the stalks
    E.forEach(([ex, ey]) => {
      s += `<ellipse cx="${ex}" cy="${ey}" rx="7.2" ry="8.8" fill="#fffaf2" ${ol(2.6)}/>`;
      if (look === "happy") s += `<path d="M${ex - 4} ${ey + 1.8}Q${ex} ${ey - 4.4} ${ex + 4} ${ey + 1.8}" fill="none" stroke="#4a2f1c" stroke-width="2.6" stroke-linecap="round"/>`;
      else if (look === "bump") s += `<path d="M${ex - 3.8} ${ey}H${ex + 3.8}" stroke="#4a2f1c" stroke-width="2.7" stroke-linecap="round"/>`;
      else s += `<ellipse cx="${ex - 0.6}" cy="${ey + 1}" rx="3.4" ry="5.2" fill="#4a2f1c"/><circle cx="${ex + 0.6}" cy="${ey - 1.5}" r="1.25" fill="#fffaf2"/>`;
    });
    // the face on the head: a cheek and a little mouth
    s += `<ellipse cx="41" cy="6" rx="3.6" ry="2.5" fill="#ffb0c0"/><ellipse cx="25" cy="6" rx="3.6" ry="2.5" fill="#ffb0c0"/>`;
    s += look === "happy" ? `<path d="M29 3Q33 10.5 37 3Z" fill="#d9776f" stroke="#4a2f1c" stroke-width="2" stroke-linejoin="round"/>`
      : `<path d="M30 4Q33 7.5 36 4" fill="none" stroke="#4a2f1c" stroke-width="2.2" stroke-linecap="round"/>`;
    // a little shine line along the foot (it's wet out)
    s += `<path d="M-30 30H6" stroke="${BODY_D}" stroke-width="2.4" stroke-linecap="round"/>`;
    return s + `</g>`;
  }

  /* ---------- a snail's home: a mat with its mark, and a little mailbox at the back ---------- */
  function mat(i) {
    const S = SNAILS[i % SNAILS.length];
    return `<rect x="-42" y="-36" width="84" height="80" rx="20" fill="${S.tint}" stroke="${S.dark}" stroke-width="3.5" stroke-dasharray="9 7" stroke-linecap="round"/>` +
      mark(S.mark, 0, 8, 17, S.shell, S.dark, 2.4);
  }
  // flag: 0 down, 1 up; letter: a letter sticking out of the slot
  function mailbox(i, flag = 0, letter = false) {
    const S = SNAILS[i % SNAILS.length];
    let s = `<g class="mbox" transform="translate(-27 -26) scale(1.25)">`;
    s += `<rect x="-3" y="2" width="6" height="26" rx="2" fill="#b0784c" ${ol(2.4)}/>`;
    s += `<path d="M-12 4V-10A12 9 0 0 1 12 -10V4Z" fill="${S.shell}" ${ol(2.6)}/>`;
    s += `<path d="M-12 -10A12 9 0 0 1 12 -10" fill="none" stroke="${S.dark}" stroke-width="2"/>`;
    s += `<rect x="-7" y="-6.5" width="14" height="3" rx="1.5" fill="#5a3a22"/>`;
    if (letter) s += `<g transform="translate(0 -6.5) rotate(-8)"><rect x="-7" y="-7" width="14" height="9" rx="1.2" fill="#fff4e0" ${ol(1.6)}/><path d="M-6 -6L0 -2 6 -6" fill="none" stroke="${O}" stroke-width="1.2"/></g>`;
    s += mark(S.mark, 0, -0.6 + 0, 3.6, CREAM, O, 1.2);
    // the flag on the right side, above the snail's shell: down along the box, or up
    s += `<g class="flag" transform="translate(12.5 -2) rotate(${flag ? -90 : 0})"><path d="M0 0H9" stroke="${O}" stroke-width="4.4" stroke-linecap="round"/><path d="M0 0H9" stroke="#e5534b" stroke-width="2" stroke-linecap="round"/><rect x="5" y="-5" width="6.5" height="6" rx="1.4" fill="#e5534b" ${ol(1.8)}/></g>`;
    return s + `</g>`;
  }

  /* ---------- the things a snail bumps into ---------- */
  function stone(v) {
    const shapes = [
      "M-34 30C-40 14-36-6-22-18 -8-30 14-28 26-16 38-4 40 16 34 30Z",
      "M-36 30C-38 10-26-14-6-20 14-26 32-12 36 6 38 18 36 26 34 30Z",
      "M-30 30C-38 18-34 -2-20-12-8-20 4-24 16-18 32-10 38 10 32 30Z",
    ];
    const tops = ["M-24 -8C-12-22 10-24 22-12", "M-24 -6C-14-16 0-20 14-16", "M-20 -6C-10-16 4-18 16-12"];
    return `<g transform="translate(0 6)"><path d="${shapes[v % 3]}" fill="#b6c0c9" ${ol()}/>` +
      `<path d="${tops[v % 3]}" fill="none" stroke="#d4dbe1" stroke-width="7" stroke-linecap="round"/>` +
      `<path d="M-28 30H32" stroke="${O}" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M-10 12L-2 6M8 18L14 13" stroke="#97a2ad" stroke-width="3" stroke-linecap="round"/>` +
      `<ellipse cx="${[-6, 4, -2][v % 3]}" cy="-14" rx="3.4" ry="2.2" fill="#eef3f5"/></g>`;
  }
  function pot(v) {
    if (window.HOUSE_PROPS && HOUSE_PROPS.names().includes("fern-pot")) return HOUSE_PROPS.svg("fern-pot", { x: 0, y: 40, size: 88, variant: v % 2 });
    return `<path d="M-22 -6H22L16 36H-16Z" fill="#e48a5a" ${ol()}/><rect x="-26" y="-14" width="52" height="12" rx="4" fill="#ee9d6c" ${ol()}/>`;
  }
  function log(v) {
    const y = 8;
    let s = `<g transform="translate(0 ${y})">`;
    s += `<rect x="-40" y="-20" width="74" height="40" rx="14" fill="#b67d4f" ${ol()}/>`;
    s += `<path d="M-30 -8H-4M-22 6H10M2 -12H20" stroke="#95603a" stroke-width="3" stroke-linecap="round"/>`;
    s += `<ellipse cx="30" cy="0" rx="11" ry="20" fill="#ecc896" ${ol()}/>`;
    s += `<ellipse cx="30" cy="0" rx="5.5" ry="10.5" fill="none" stroke="#c99862" stroke-width="2.4"/>`;
    // a little sprout on top
    if (v % 2 === 0) s += `<path d="M-14 -20Q-14 -30 -8 -34" fill="none" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/><path d="M-8 -34C-2 -38 6 -36 6 -30 0 -27 -5 -29 -8 -34Z" fill="#7fbf63" ${ol(2.2)}/>`;
    return s + `</g>`;
  }
  function block(c, v) { return c === "o" ? stone(v) : c === "p" ? pot(v) : log(v); }

  /* ---------- the ground ---------- */
  function rngOf(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const LEAF_COLS = ["#eaa94e", "#dd7c4c", "#f0c75a", "#c9894a"];
  const leaf = (x, y, rot, c, k = 1) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${rot | 0}) scale(${k})"><path d="M-9 0C-5 -6.5 5 -6.5 9 0 5 6.5 -5 6.5 -9 0Z" fill="${c}" ${ol(2)}/><path d="M-13 1L-9 0H7" fill="none" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/></g>`;
  function puddle(x, y, r) {
    return `<g transform="translate(${x} ${y})"><path d="M-36 4C-38 -10 -20 -18 0 -16 22 -18 38 -8 36 6 34 18 14 20 -2 18 -22 20 -34 16 -36 4Z" fill="#a9d6ea" stroke="#7fb4cf" stroke-width="3" stroke-linejoin="round"/>` +
      `<path d="M-20 -6C-12 -10 -2 -10 6 -8" fill="none" stroke="#d6eef7" stroke-width="4" stroke-linecap="round"/>` +
      `<ellipse class="ripple" cx="${f1(10 + r() * 6)}" cy="5" rx="9" ry="4" fill="none" stroke="#7fb8d4" stroke-width="2"/></g>`;
  }
  // moss: a flat, low mossy patch in the ground (snails slide onto it and stick), a dotted edge and a few dewdrops
  function moss(x, y) {
    let s = `<g transform="translate(${x} ${y})"><rect x="-42" y="-42" width="84" height="84" rx="22" fill="#86b96d"/>`;
    s += `<rect x="-42" y="-42" width="84" height="84" rx="22" fill="none" stroke="#5f9149" stroke-width="3.4" stroke-dasharray="2 7" stroke-linecap="round"/>`;
    [[-22, -18], [8, -24], [24, -2], [-14, 8], [12, 20], [-26, 24], [28, 26]].forEach(([a, b], k) => {
      s += `<path d="M${a - 5} ${b + 3}L${a - 2} ${b - 3}M${a} ${b + 3}V${b - 5}M${a + 5} ${b + 3}L${a + 2} ${b - 3}" stroke="${k % 2 ? "#679a50" : "#a2cf88"}" stroke-width="2.6" stroke-linecap="round"/>`;
    });
    s += [[-4, -6], [18, 10], [-24, 2]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.6" fill="#e6f3f6" stroke="#7fb4cf" stroke-width="1.2"/>`).join("");
    return s + `</g>`;
  }
  // the lawn, the cell lines, puddles, moss and fallen leaves (a garden's own seed keeps them in place)
  function ground(p) {
    const W = p.w * U, H = p.h * U, r = rngOf((p.seed | 0) + 17);
    let s = `<rect x="0" y="0" width="${W}" height="${H}" fill="${GRASS}"/>`;
    // the soft cell lines
    for (let x = 1; x < p.w; x++) s += `<path d="M${x * U} 6V${H - 6}" stroke="${GRASS_D}" stroke-width="2.4"/>`;
    for (let y = 1; y < p.h; y++) s += `<path d="M6 ${y * U}H${W - 6}" stroke="${GRASS_D}" stroke-width="2.4"/>`;
    // grass tufts here and there
    for (let i = 0; i < p.w * p.h; i++) {
      if (p.cells[i] !== "." || r() < 0.45) continue;
      const x = (i % p.w) * U + 18 + r() * 64, y = Math.floor(i / p.w) * U + 22 + r() * 60;
      s += `<path d="M${f1(x - 6)} ${f1(y)}L${f1(x - 3)} ${f1(y - 8)}M${f1(x)} ${f1(y)}L${f1(x)} ${f1(y - 11)}M${f1(x + 6)} ${f1(y)}L${f1(x + 3)} ${f1(y - 8)}" stroke="${GRASS_D}" stroke-width="3" stroke-linecap="round"/>`;
    }
    for (let i = 0; i < p.w * p.h; i++) {
      const cx = (i % p.w) * U + 50, cy = Math.floor(i / p.w) * U + 50;
      if (p.cells[i] === "~") s += puddle(cx, cy + 4, r);
      else if (p.cells[i] === "m") s += moss(cx, cy);
    }
    // wet fallen leaves on some open cells, kept to the corners so they never look like a mark
    for (let i = 0; i < p.w * p.h; i++) {
      if (p.cells[i] !== "." || r() < 0.7) continue;
      const cx = (i % p.w) * U, cy = Math.floor(i / p.w) * U, corner = Math.floor(r() * 4);
      const x = cx + (corner % 2 ? 80 : 20), y = cy + (corner < 2 ? 22 : 80);
      s += leaf(x, y, r() * 180, LEAF_COLS[Math.floor(r() * 4)], 1.35);
    }
    return s;
  }
  // the wooden planter frame round the garden
  function frame(p) {
    const W = p.w * U, H = p.h * U;
    let s = `<path fill-rule="evenodd" d="M${-M + 14} ${-M}H${W + M - 14}Q${W + M} ${-M} ${W + M} ${-M + 14}V${H + M - 14}Q${W + M} ${H + M} ${W + M - 14} ${H + M}H${-M + 14}Q${-M} ${H + M} ${-M} ${H + M - 14}V${-M + 14}Q${-M} ${-M} ${-M + 14} ${-M}Z M0 0V${H}H${W}V0Z" fill="#c28c5c" ${ol(4)}/>`;
    s += `<rect x="${-M + 7}" y="${-M + 7}" width="${W + 2 * M - 14}" height="${H + 2 * M - 14}" rx="10" fill="none" stroke="#d9a878" stroke-width="3"/>`;
    s += `<rect x="-3" y="-3" width="${W + 6}" height="${H + 6}" rx="4" fill="none" stroke="#9c6a40" stroke-width="5"/>`;
    s += `<rect x="0" y="0" width="${W}" height="${H}" fill="none" stroke="${O}" stroke-width="3"/>`;
    // little nail heads along the boards
    const nails = [];
    for (let x = 30; x < W; x += 100) nails.push([x + 20, -M / 2], [x + 20, H + M / 2]);
    for (let y = 50; y < H; y += 100) nails.push([-M / 2, y], [W + M / 2, y]);
    s += nails.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#9c6a40" stroke="${O}" stroke-width="1.6"/>`).join("");
    return s;
  }
  const geometry = (p) => ({ W: p.w * U, H: p.h * U, vb: `${-M} ${-M} ${p.w * U + 2 * M} ${p.h * U + 2 * M}`, at: (c) => [(c % p.w) * U + 50, Math.floor(c / p.w) * U + 50] });

  /* ---------- the win show's pieces ---------- */
  function envelope(i) {
    const S = SNAILS[i % SNAILS.length];
    return `<rect x="-17" y="-11.5" width="34" height="23" rx="3" fill="#fff4e0" ${ol(2.6)}/><path d="M-15.5 -10L0 1.5 15.5 -10" fill="none" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
      mark(S.mark, 0, 3, 5.4, S.shell, O, 1.4);
  }
  const sparkle = (x, y, r, c = "#fff0b8") => `<path transform="translate(${f1(x)} ${f1(y)})" d="M0 ${-r}Q${r * 0.18} ${-r * 0.18} ${r} 0Q${r * 0.18} ${r * 0.18} 0 ${r}Q${-r * 0.18} ${r * 0.18} ${-r} 0Q${-r * 0.18} ${-r * 0.18} 0 ${-r}Z" fill="${c}" stroke="${O}" stroke-width="${f1(Math.max(1.4, r * 0.16))}" stroke-linejoin="round"/>`;
  const heart = (x, y, r) => mark("heart", x, y, r, "#ff9db0", O, 1.8);
  // a rainbow arching over the whole garden: flat bands, each its own path so it can draw itself in
  const RAINBOW = ["#ee7a6e", "#f5a85a", "#f5d164", "#8fcf7c", "#7fb6e8", "#a99be0"];
  function rainbowBands(p) {
    const W = p.w * U, cx = W / 2, base = p.h * U * 0.6, R0 = W * 0.42;
    return RAINBOW.map((c, k) => { const r = R0 - k * 9; return { c, d: `M${f1(cx - r)} ${f1(base)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(cx + r)} ${f1(base)}`, len: Math.PI * r }; });
  }
  // the sun coming out from behind a cloud, in the top corner
  function sun(x, y) {
    let s = `<g transform="translate(${x} ${y})">`;
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; s += `<path d="M${f1(Math.cos(a) * 30)} ${f1(Math.sin(a) * 30)}L${f1(Math.cos(a) * 42)} ${f1(Math.sin(a) * 42)}" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M${f1(Math.cos(a) * 30)} ${f1(Math.sin(a) * 30)}L${f1(Math.cos(a) * 42)} ${f1(Math.sin(a) * 42)}" stroke="#f9cf4f" stroke-width="3.4" stroke-linecap="round"/>`; }
    s += `<circle r="24" fill="#f9cf4f" ${ol()}/><circle cx="-8" cy="-2" r="2.8" fill="#4a2f1c"/><circle cx="8" cy="-2" r="2.8" fill="#4a2f1c"/><path d="M-6 7Q0 12 6 7" fill="none" stroke="#4a2f1c" stroke-width="2.4" stroke-linecap="round"/>`;
    return s + `</g>`;
  }

  // the win card's picture: a snail beside its mailbox with a letter
  function thumb() {
    return `<svg viewBox="-70 -62 150 116" aria-hidden="true"><ellipse cx="4" cy="38" rx="68" ry="12" fill="${GRASS}" ${ol(2.6)}/>` +
      `<g transform="translate(18 0) scale(1.15)">${mailbox(0, 1, true)}</g><g transform="translate(-16 4)">${snail(0, "happy")}</g>` +
      sparkle(-50, -42, 7) + sparkle(56, -48, 5) + `</svg>`;
  }
  // the title plate's ornament: a little snail
  function ornament() { return `<svg viewBox="-46 -48 92 92" aria-hidden="true"><g class="orn-bob">${snail(1)}</g></svg>`; }
  // the arrow on a tilt button (the house arrow shape, turned to face its way)
  const ROT = { right: 0, down: 90, left: 180, up: 270 };
  function arrow(dir) {
    return `<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(${ROT[dir]} 12 12)"><path d="M4.6 12h10.6" stroke="${O}" stroke-width="5.2" stroke-linecap="round"/><path d="M4.6 12h10.6" stroke="${CREAM}" stroke-width="2.2" stroke-linecap="round"/><path d="M14 6.6l6.2 5.4-6.2 5.4Z" fill="${CREAM}" ${ol(1.8)}/></g></svg>`;
  }

  return { O, U, M, SNAILS, BODY, GRASS, mark, snail, mat, mailbox, block, ground, frame, geometry, envelope, sparkle, heart, rainbowBands, sun, thumb, ornament, arrow, leaf, LEAF_COLS, rngOf };
})();
