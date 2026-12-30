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
  // the colour-blind marks: one arcade-wide setting, off unless a player turned it on (How to play has the switch)
  const MARKS_KEY = "cozy.colour-marks";
  const marksOn = () => { try { return localStorage.getItem(MARKS_KEY) === "on"; } catch (e) { return false; } };
  function setMarks(on) { try { localStorage.setItem(MARKS_KEY, on ? "on" : "off"); } catch (e) { /* blocked */ } }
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
    s += `<path d="M-38 33.5C-38 30 -33 29 -26 29H40" fill="none" stroke="${BODY_D}" stroke-width="3" stroke-linecap="round"/>`;   // a soft belly shade
    // the eye stalks, then the shell on the back
    const stalk = (x1, y1, x2, y2) => `<path d="M${x1} ${y1}Q${(x1 + x2) / 2 - 2} ${(y1 + y2) / 2} ${x2} ${y2}" fill="none" stroke="${O}" stroke-width="8.4" stroke-linecap="round"/>` +
      `<path d="M${x1} ${y1}Q${(x1 + x2) / 2 - 2} ${(y1 + y2) / 2} ${x2} ${y2}" fill="none" stroke="${BODY}" stroke-width="3.4" stroke-linecap="round"/>`;
    const E = [[24, -36], [43, -33]];
    s += stalk(31, -10, E[0][0] + 1, E[0][1] + 7) + stalk(39, -11, E[1][0] - 1, E[1][1] + 7);
    s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${S.shell}" ${ol()}/>`;
    s += `<path d="M${cx + 12.5} ${cy}A12.5 12.5 0 0 0 ${cx - 12.5} ${cy}A16 16 0 0 0 ${cx + 19.5} ${cy}A21 21 0 0 0 ${cx - 22.5} ${cy}" fill="none" stroke="${S.dark}" stroke-width="3.3" stroke-linecap="round"/>`;
    // glow-up 2026-12-29: a flat shine along the top of the shell and a glint, so each shell reads as glossy and wet
    s += `<path d="M${cx - 23.5} ${cy - 3}A24 24 0 0 1 ${cx - 6} ${cy - 23.2}" fill="none" stroke="${S.tint}" stroke-width="4.6" stroke-linecap="round"/><circle cx="${cx + 4}" cy="${cy - 22}" r="2.4" fill="${S.tint}"/>`;
    s += marksOn() ? mark(S.mark, cx, cy - 0.5, 10.5, CREAM, O, 1.8)
      : `<path d="M${cx + 7} ${cy}A7 7 0 0 0 ${cx - 7} ${cy}A9.75 9.75 0 0 0 ${cx + 12.5} ${cy}" fill="none" stroke="${S.dark}" stroke-width="3.3" stroke-linecap="round"/>`;   // marks off: the spiral winds on in to the middle
    s += `<circle cx="32" cy="15" r="1.6" fill="${BODY_D}"/><circle cx="37" cy="18" r="1.3" fill="${BODY_D}"/><circle cx="31" cy="21" r="1.2" fill="${BODY_D}"/>`;   // freckles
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
      (marksOn() ? mark(S.mark, 0, 8, 17, S.shell, S.dark, 2.4)
        : `<path d="M8 8A8 8 0 0 0 -8 8A11 11 0 0 0 14 8A14.5 14.5 0 0 0 -15 8" fill="none" stroke="${S.dark}" stroke-width="3.4" stroke-linecap="round" opacity="0.8"/>`);   // marks off: a painted shell spiral, the same on every mat
  }
  // flag: 0 down, 1 up; letter: a letter sticking out of the slot
  function mailbox(i, flag = 0, letter = false) {
    const S = SNAILS[i % SNAILS.length];
    let s = `<g class="mbox" transform="translate(-27 -26) scale(1.25)">`;
    s += `<rect x="-3" y="2" width="6" height="26" rx="2" fill="#b0784c" ${ol(2.4)}/>`;
    s += `<path d="M-7 28.5C-7.5 25 -6 23 -4.5 22.5L-3.5 26 -2 21 0 25.5 2 21.5 3.2 26 4.6 22.6C6.4 23.4 7.5 25.5 7 28.5Z" fill="#7fbf63" ${ol(1.6)}/>`;
    s += `<path d="M-12 4V-10A12 9 0 0 1 12 -10V4Z" fill="${S.shell}" ${ol(2.6)}/>`;
    s += `<path d="M-12 -10A12 9 0 0 1 12 -10" fill="none" stroke="${S.dark}" stroke-width="2"/>`;
    s += `<rect x="-7" y="-6.5" width="14" height="3" rx="1.5" fill="#5a3a22"/>`;
    if (letter) s += `<g transform="translate(0 -6.5) rotate(-8)"><rect x="-7" y="-7" width="14" height="9" rx="1.2" fill="#fff4e0" ${ol(1.6)}/><path d="M-6 -6L0 -2 6 -6" fill="none" stroke="${O}" stroke-width="1.2"/></g>`;
    if (marksOn()) s += mark(S.mark, 0, -0.6 + 0, 3.6, CREAM, O, 1.2);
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
    // glow-up 2026-12-29: each stone has its own bit of garden on it (a moss cap, a pebble friend, lichen spots)
    const fill = ["#b9c0c4", "#c2bdb4", "#b3bcc4"][v % 3];
    let extra = "";
    if (v % 3 === 0) extra = `<path d="M-20 -14C-14 -24 6 -27 18 -17C14 -12 8 -14 4 -10C-2 -14 -8 -8 -14 -11C-17 -9 -21 -11 -20 -14Z" fill="#8cc46f" ${ol(2.4)}/><path d="M-8 -19L-6 -23M2 -21L3 -25M10 -19L12 -22" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/>`;
    else if (v % 3 === 1) extra = `<ellipse cx="34" cy="27" rx="9" ry="6.5" fill="#cfc8bc" ${ol(2.4)}/><path d="M28.5 24.5Q32 22 36 23" fill="none" stroke="#e4ded4" stroke-width="2" stroke-linecap="round"/>`;
    else extra = [[-12, -4, 3.6], [-3, -9, 2.4], [14, 4, 3], [6, 16, 2.2]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#e3d27a" stroke="#b8a64e" stroke-width="1.4"/>`).join("");
    return `<g transform="translate(0 6)"><path d="${shapes[v % 3]}" fill="${fill}" ${ol()}/>` +
      `<path d="${tops[v % 3]}" fill="none" stroke="#dde1e2" stroke-width="7" stroke-linecap="round"/>` +
      `<path d="M-30 25C-12 29 14 29 32 25" fill="none" stroke="#9aa1a6" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M-28 30H32" stroke="${O}" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M-10 12L-2 6M8 18L14 13" stroke="#959ca3" stroke-width="3" stroke-linecap="round"/>` + extra +
      `<path d="M-36 31C-37 27 -35 25 -33 24.5L-32 28 -30 24 -28.5 28 -27 25C-25 26 -24.5 28.5 -25 31Z" fill="#7fbf63" ${ol(1.8)}/></g>`;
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
    if (v % 2 === 0) s += `<path d="M-14 -20Q-14 -30 -8 -34" fill="none" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/><path d="M-8 -34C-2 -38 6 -36 6 -30 0 -27 -5 -29 -8 -34Z" fill="#7fbf63" ${ol(2.2)}/>` +
      `<path d="M-30 -20C-30 -26 -22 -27 -20 -22C-16 -26 -8 -24 -8 -20Z" fill="#8cc46f" ${ol(2)}/>`;   // a moss cushion (glow-up)
    else s += `<path d="M-6 -19V-27" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M-6 -19V-27" stroke="#f3e6cc" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M-17 -26C-17 -36 5 -36 5 -26Z" fill="#e5675b" ${ol(2.2)}/><circle cx="-11" cy="-30" r="2.1" fill="#fff4e0"/><circle cx="-3" cy="-32" r="1.7" fill="#fff4e0"/><circle cx="1" cy="-28.5" r="1.5" fill="#fff4e0"/>`;   // a little toadstool (glow-up)
    s += `<path d="M-36 -14Q-38 -2 -36 12" fill="none" stroke="#95603a" stroke-width="2.4" stroke-linecap="round"/>`;
    return s + `</g>`;
  }
  function block(c, v) { return c === "o" ? stone(v) : c === "p" ? pot(v) : log(v); }

  /* ---------- the ground ---------- */
  function rngOf(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const LEAF_COLS = ["#eaa94e", "#dd7c4c", "#f0c75a", "#c9894a"];
  const leaf = (x, y, rot, c, k = 1, line = O) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${rot | 0}) scale(${k})"><path d="M-9 0C-5 -6.5 5 -6.5 9 0 5 6.5 -5 6.5 -9 0Z" fill="${c}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/><path d="M-13 1L-9 0H7" fill="none" stroke="${line}" stroke-width="1.6" stroke-linecap="round"/></g>`;
  // the page wall's leaves: the same leaves, softly coloured into the lawn (solid, never see-through)
  const WALL_LEAVES = ["#dcd08f", "#d6b98f", "#dfd791", "#cfbf8c"];
  function puddle(x, y, r) {
    return `<g transform="translate(${x} ${y})"><path d="M-36 4C-38 -10 -20 -18 0 -16 22 -18 38 -8 36 6 34 18 14 20 -2 18 -22 20 -34 16 -36 4Z" fill="#a9d6ea" stroke="#7fb4cf" stroke-width="3" stroke-linejoin="round"/>` +
      `<path d="M-20 -6C-12 -10 -2 -10 6 -8" fill="none" stroke="#d6eef7" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M14 -10C18 -10 22 -9 24 -7" fill="none" stroke="#d6eef7" stroke-width="3" stroke-linecap="round"/>` +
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
    // glow-up 2026-12-29: a soft patchwork of lawn shades, seeded (so no two neighbours make a pattern), plus clover
    const SHADES = ["#a9d68f", "#9ecd84", "#b3dc99"], rs = rngOf((p.seed | 0) + 91);
    for (let i = 0; i < p.w * p.h; i++) { const c = SHADES[Math.floor(rs() * 3)]; if (c !== GRASS) s += `<rect x="${(i % p.w) * U}" y="${Math.floor(i / p.w) * U}" width="${U}" height="${U}" fill="${c}"/>`; }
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
    // clover leaves and little daisies on some open cells, low in a corner, small enough never to read as a mark
    for (let i = 0; i < p.w * p.h; i++) {
      if (p.cells[i] !== "." || r() < 0.72) continue;
      const x = (i % p.w) * U + (r() < 0.5 ? 16 : 84), y = Math.floor(i / p.w) * U + 84;
      if (r() < 0.5) s += [0, 120, 240].map((a) => `<circle cx="${f1(x + Math.sin(a * Math.PI / 180) * 4)}" cy="${f1(y - Math.cos(a * Math.PI / 180) * 4)}" r="4" fill="#86c46a" stroke="${O}" stroke-width="1.4"/>`).join("");
      else s += [0, 72, 144, 216, 288].map((a) => `<circle cx="${f1(x + Math.sin(a * Math.PI / 180) * 4.2)}" cy="${f1(y - Math.cos(a * Math.PI / 180) * 4.2)}" r="3.3" fill="#fff4e0" stroke="${O}" stroke-width="1.3"/>`).join("") + `<circle cx="${x}" cy="${y}" r="2.6" fill="#f5c95a"/>`;
    }
    return s;
  }
  // the wooden planter round the garden (glow-up 2026-12-29): boards with seams and grain, a square post with a cap
  // at each corner, nail heads, and grass and clover spilling over the inner lip
  function frame(p) {
    const W = p.w * U, H = p.h * U, r = rngOf(4242 + p.w * 31 + p.h);
    let s = `<path fill-rule="evenodd" d="M${-M + 14} ${-M}H${W + M - 14}Q${W + M} ${-M} ${W + M} ${-M + 14}V${H + M - 14}Q${W + M} ${H + M} ${W + M - 14} ${H + M}H${-M + 14}Q${-M} ${H + M} ${-M} ${H + M - 14}V${-M + 14}Q${-M} ${-M} ${-M + 14} ${-M}Z M0 0V${H}H${W}V0Z" fill="#c28c5c" ${ol(4)}/>`;
    s += `<rect x="${-M + 7}" y="${-M + 7}" width="${W + 2 * M - 14}" height="${H + 2 * M - 14}" rx="10" fill="none" stroke="#d9a878" stroke-width="3"/>`;
    s += `<rect x="-3" y="-3" width="${W + 6}" height="${H + 6}" rx="4" fill="none" stroke="#9c6a40" stroke-width="5"/>`;
    s += `<rect x="0" y="0" width="${W}" height="${H}" fill="none" stroke="${O}" stroke-width="3"/>`;
    // board seams and a few grain lines along each board
    let seams = "", grain = "";
    for (let x = 150; x < W - 40; x += 200) seams += `M${x} ${-M + 3}V-4` + (x + 100 < W - 40 ? `M${x + 100} ${H + 4}V${H + M - 3}` : "");
    for (let y = 150; y < H - 40; y += 200) seams += `M${-M + 3} ${y}H-4` + (y + 100 < H - 40 ? `M${W + 4} ${y + 100}H${W + M - 3}` : "");
    for (let x = 60; x < W - 90; x += 110 + r() * 60) { const l = 26 + r() * 24; grain += `M${f1(x)} ${f1(-M / 2 + 6)}h${f1(l)}M${f1(x + 30)} ${f1(H + M / 2 - 6)}h${f1(l)}`; }
    for (let y = 70; y < H - 90; y += 120 + r() * 60) { const l = 26 + r() * 24; grain += `M${f1(-M / 2 + 6)} ${f1(y)}v${f1(l)}M${f1(W + M / 2 - 6)} ${f1(y + 30)}v${f1(l)}`; }
    s += `<path d="${seams}" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/><path d="${grain}" stroke="#a8743f" stroke-width="2.4" stroke-linecap="round"/>`;
    // little nail heads along the boards
    const nails = [];
    for (let x = 30; x < W; x += 100) nails.push([x + 20, -M / 2], [x + 20, H + M / 2]);
    for (let y = 50; y < H; y += 100) nails.push([-M / 2, y], [W + M / 2, y]);
    s += nails.filter(([x, y]) => x > 20 && x < W - 20 && y > -M && y < H + M).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#9c6a40" stroke="${O}" stroke-width="1.6"/>`).join("");
    // grass and clover spilling over the inner lip (on the boards, never into the garden)
    const tuft = (x, y, rot, k) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${rot}) scale(${k})"><path d="M-9 1C-9.5 -3 -8 -6 -6 -7L-4.5 -2.5 -2.5 -9.5 0 -3 2.5 -9 4 -2.5 6 -7C8 -6 9.5 -3 9 1Z" fill="#8cc46f" ${ol(1.8)}/></g>`;
    const clover = (x, y, k) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${k})">${[0, 120, 240].map((a) => `<circle cx="${f1(Math.sin(a * Math.PI / 180) * 3.6)}" cy="${f1(-Math.cos(a * Math.PI / 180) * 3.6)}" r="3.6" fill="#7fbf63" ${ol(1.4)}/>`).join("")}</g>`;
    let fringe = "";
    for (let x = 40 + r() * 40; x < W - 30; x += 90 + r() * 70) fringe += r() < 0.75 ? tuft(x, -3, 0, 1) : clover(x, -8, 1.1);
    for (let x = 70 + r() * 40; x < W - 30; x += 110 + r() * 80) fringe += tuft(x, H + 9, 0, 0.9);
    for (let y = 60 + r() * 40; y < H - 30; y += 120 + r() * 80) fringe += tuft(-3, y, -90, 0.9) + (r() < 0.5 ? tuft(W + 3, y + 40, 90, 0.9) : clover(W + 9, y + 40, 1));
    s += fringe;
    // a square post with a cap at each corner
    const post = (x, y) => `<rect x="${x - 21}" y="${y - 21}" width="42" height="42" rx="7" fill="#b07a4a" ${ol(3.4)}/><rect x="${x - 14}" y="${y - 14}" width="28" height="28" rx="5" fill="#d2a06c" ${ol(2.4)}/><path d="M${x - 8} ${y - 6}h12" stroke="#e6bd8c" stroke-width="3" stroke-linecap="round"/><circle cx="${x + 5}" cy="${y + 5}" r="2.6" fill="#9c6a40" stroke="${O}" stroke-width="1.4"/>`;
    s += post(-M / 2, -M / 2) + post(W + M / 2, -M / 2) + post(-M / 2, H + M / 2) + post(W + M / 2, H + M / 2);
    return s;
  }
  const geometry = (p) => ({ W: p.w * U, H: p.h * U, vb: `${-M} ${-M} ${p.w * U + 2 * M} ${p.h * U + 2 * M}`, at: (c) => [(c % p.w) * U + 50, Math.floor(c / p.w) * U + 50] });

  /* ---------- the win show's pieces ---------- */
  function envelope(i) {
    const S = SNAILS[i % SNAILS.length];
    return `<rect x="-17" y="-11.5" width="34" height="23" rx="3" fill="#fff4e0" ${ol(2.6)}/><path d="M-15.5 -10L0 1.5 15.5 -10" fill="none" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
      (marksOn() ? mark(S.mark, 0, 3, 5.4, S.shell, O, 1.4) : `<circle cx="0" cy="3" r="4.6" fill="${S.shell}" stroke="${O}" stroke-width="1.4"/><circle cx="0" cy="3" r="2" fill="${S.dark}"/>`);   // marks off: a wax seal
  }
  const sparkle = (x, y, r, c = "#fff0b8") => `<path transform="translate(${f1(x)} ${f1(y)})" d="M0 ${-r}Q${r * 0.18} ${-r * 0.18} ${r} 0Q${r * 0.18} ${r * 0.18} 0 ${r}Q${-r * 0.18} ${r * 0.18} ${-r} 0Q${-r * 0.18} ${-r * 0.18} 0 ${-r}Z" fill="${c}" stroke="${O}" stroke-width="${f1(Math.max(1.4, r * 0.16))}" stroke-linejoin="round"/>`;
  const heart = (x, y, r) => mark("heart", x, y, r, "#ff9db0", O, 1.8);
  // a rainbow arching over the whole garden: flat bands, each its own path so it can draw itself in. Polish 2026-12-29:
  // its feet used to land in the middle of the garden, on the pieces. Now it is laid on the lawn behind every piece
  // (app.js draws it under the mats, snails and stones), its feet tucked under the frame's bottom board, and it
  // makes a proper round bow (half an ellipse, its crown up near the top rows).
  const RAINBOW = ["#ee7a6e", "#f5a85a", "#f5d164", "#8fcf7c", "#7fb6e8", "#a99be0"];
  function rainbowBands(p) {
    const W = p.w * U, H = p.h * U, cx = W / 2, base = H + M / 2, RX = W * 0.46, RY = base - Math.max(100, Math.round((base - Math.min(RX * 1.35, base - 70)) / U) * U);   // the crown on a line between rows, not on a piece
    return RAINBOW.map((c, k) => {
      const a = RX - k * 9, b = RY - k * 9, len = (Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b)))) / 2;   // half the ellipse (Ramanujan)
      return { c, d: `M${f1(cx - a)} ${f1(base)}A${f1(a)} ${f1(b)} 0 0 1 ${f1(cx + a)} ${f1(base)}`, len };
    });
  }
  // the sun coming out from behind a cloud, in the top corner
  function sun(x, y) {
    let s = `<g transform="translate(${x} ${y})">`;
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; s += `<path d="M${f1(Math.cos(a) * 30)} ${f1(Math.sin(a) * 30)}L${f1(Math.cos(a) * 42)} ${f1(Math.sin(a) * 42)}" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M${f1(Math.cos(a) * 30)} ${f1(Math.sin(a) * 30)}L${f1(Math.cos(a) * 42)} ${f1(Math.sin(a) * 42)}" stroke="#f9cf4f" stroke-width="3.4" stroke-linecap="round"/>`; }
    s += `<circle r="24" fill="#f9cf4f" ${ol()}/><circle cx="-8" cy="-2" r="2.8" fill="#4a2f1c"/><circle cx="8" cy="-2" r="2.8" fill="#4a2f1c"/><path d="M-6 7Q0 12 6 7" fill="none" stroke="#4a2f1c" stroke-width="2.4" stroke-linecap="round"/>`;
    return s + `</g>`;
  }

  // The garden beyond the planter (polish 2026-12-29, like the Lofty and Big Top Meadow glow-ups): the spare space a
  // tall phone or iPad leaves under the garden (or under the buttons, held sideways) gets a back hedge of house trees
  // (house/js/trees.js) and a front lawn with house flowers (props.js), stepping stones and fallen leaves. Drawn on the
  // page wall in screen px: x0..x0+w across, the band y0..y0+band holds the trees and flowers, and the front lawn runs
  // on down to y = bottom, behind the arrows and buttons.
  function meadow(x0, y0, w, band, bottom) {
    const T = window.HOUSE_TREES, PR = window.HOUSE_PROPS, r = rngOf(808);
    const yAt = (base, amp, len, ph, x) => base + Math.sin(x / len + ph) * amp + Math.sin(x / (len * 0.43) + ph * 2) * amp * 0.3;
    const wave = (B) => { let d = `M${f1(x0 - 4)} ${f1(bottom + 4)} L${f1(x0 - 4)} ${f1(yAt(...B, x0 - 4))}`; for (let x = x0; x <= x0 + w + 8; x += 8) d += ` L${f1(x)} ${f1(yAt(...B, x))}`; return d + ` L${f1(x0 + w + 4)} ${f1(bottom + 4)} Z`; };
    const B = [y0 + band * 0.46, Math.min(8, band * 0.06), 80, 0.7], F = [y0 + band * 0.8, Math.min(5, band * 0.04), 110, 2.2];
    const big = w >= 700, ts = Math.max(0.75, Math.min(big ? 1.8 : 1.15, (band * 0.5) / 46)), fl = Math.max(20, Math.min(big ? 44 : 32, band * 0.3));
    let back = "", front = "";
    // the back hedge: house trees, spaced along the hill
    const nT = Math.max(2, Math.round(w / (70 * ts))), kinds = ["oak", "apple", "pine", "blossom", "oak", "birch", "apple", "pine"];
    for (let i = 0; i < nT; i++) {
      const x = x0 + ((i + 0.5) / nT) * w + (r() - 0.5) * 18;
      if (T) back += T.svg(kinds[i % kinds.length], f1(x), f1(yAt(...B, x) + 3), +(ts * (0.85 + r() * 0.25)).toFixed(2), (i * 0.37 + 0.1) % 1);
    }
    // the front lawn: grass tufts, stepping stones, fallen leaves and house flowers
    for (let x = x0 + 10; x < x0 + w - 6; x += 20 + r() * 26) {
      const y = yAt(...F, x) + 6 + r() * Math.max(0, Math.min(band * 0.16, bottom - yAt(...F, x) - 10));
      front += `<path d="M${f1(x - 4)} ${f1(y)}Q${f1(x - 3)} ${f1(y - 4)} ${f1(x - 1)} ${f1(y - 5)}M${f1(x)} ${f1(y)}Q${f1(x + 0.5)} ${f1(y - 5)} ${f1(x + 1.5)} ${f1(y - 6.5)}M${f1(x + 3.5)} ${f1(y)}Q${f1(x + 4)} ${f1(y - 3)} ${f1(x + 5.5)} ${f1(y - 4)}" fill="none" stroke="#6fae63" stroke-width="1.6" stroke-linecap="round"/>`;
    }
    const nS = Math.max(2, Math.round(w / 120));
    for (let i = 0; i < nS; i++) {
      const x = x0 + ((i + 0.3 + r() * 0.4) / nS) * w, y = yAt(...F, x) + 10 + r() * Math.min(10, band * 0.08), sw = 10 + r() * 5;
      front += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(sw)}" ry="${f1(sw * 0.45)}" fill="#cfc8bc" ${ol(2)}/><path d="M${f1(x - sw * 0.5)} ${f1(y - sw * 0.12)}Q${f1(x)} ${f1(y - sw * 0.3)} ${f1(x + sw * 0.4)} ${f1(y - sw * 0.14)}" fill="none" stroke="#e4ded4" stroke-width="1.8" stroke-linecap="round"/>`;
    }
    for (let i = 0; i < Math.round(w / 90); i++) { const x = x0 + r() * w; front += leaf(x, yAt(...F, x) + 8 + r() * 12, r() * 180, LEAF_COLS[Math.floor(r() * 4)], 0.75); }
    if (PR) {
      const names = ["tulips", "wildflowers", "tulips", "wildflowers"], nF = Math.max(2, Math.round(w / 95));
      for (let i = 0; i < nF; i++) { const x = x0 + ((i + 0.5) / nF) * w + (r() - 0.5) * 30; front += PR.svg(names[i % names.length], { x: f1(x), y: f1(yAt(...F, x) + 4), size: fl, variant: i }); }
    }
    return `<path d="${wave(B)}" fill="#b5d99a" ${ol(2.5)}/>` + back + `<path d="${wave(F)}" fill="#a6d18e" ${ol(2.5)}/>` + front;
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

  return { O, U, M, SNAILS, BODY, GRASS, mark, marksOn, setMarks, snail, mat, mailbox, block, ground, frame, geometry, envelope, sparkle, heart, rainbowBands, sun, meadow, thumb, ornament, arrow, leaf, LEAF_COLS, WALL_LEAVES, rngOf };
})();
