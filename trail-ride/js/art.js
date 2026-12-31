/* Trail Ride: all the drawings, as SVG strings. Flat fills, the house outline #7a4e32, no gradients or glow.
 *
 *  TrailArt.pony(phase, opts)  the pony, facing right, box 100 x 90 with the hooves on y = 83. phase = null stands;
 *                              a number (0..1) is a point in the walking trot (diagonal legs move together)
 *  TrailArt.scene(L)           the whole cliff for a layout L (see game.js layout()): sky, rock, ramps, ledges, ranch,
 *                              lookout, plants and birds. Drawn once per layout; the words and the pony go on top.
 *  TrailArt.word(...)          a row of letter tiles
 *  TrailArt.sheriff(cx, cy, r) the six-point sheriff's star with balls on the tips (sheriffShape: just its geometry)
 *
 * The pony's name: Blueberry (Jaime's pick, 2026-12-27). The code calls him PONY_NAME (never shown in the game).
 */
window.TrailArt = (function () {
  "use strict";
  const O = "#7a4e32";
  const PONY_NAME = "Blueberry";   // Jaime named him (2026-12-27); not shown in the game
  const f2 = (n) => Math.round(n * 100) / 100;

  // ---------------------------------------------------------------- the pony (Blueberry, option A, 2026-12-27)
  // periwinkle coat, an ink flowing mane (2026-12-30, like his closet mane), the teal blanket.
  // Body, neck, head and muzzle are ONE silhouette:
  // an outline pass first, then the fill pass on top, so there are no seams at the neck.
  const PC = { coat: "#93b6ea", far: "#7294cf", mane: "#2f2b4e", maneD: "#514c7c", muz: "#cfe0f7", hoof: "#5d4a3a",
    ear: "#f4b9c9", blush: "#f6a7c0", blanket: "#5fa59b", blanket2: "#8fcbc1", saddle: "#a8743f" };
  const BODY = `<ellipse cx="42" cy="54" rx="25" ry="14"/>`;
  const NECK = `<path d="M45 52 C47 40 53 31 60 27 L80 35 C78 46 73 53 66.5 57.5 C61 61.5 55 63 49 62 Z"/><ellipse cx="60" cy="53.5" rx="9.5" ry="9"/>`;
  const HEAD = `<ellipse cx="72" cy="27" rx="21" ry="18.5"/>`, MUZZLE = `<ellipse cx="87" cy="36" rx="12.2" ry="9.4"/>`;
  const EYES = [[73, 25, 4.3, 6.2], [86.5, 23.5, 3, 5]];                       // near eye, far eye
  const NOSTRILS = [[89, 32.6, 1.5, 2.1, -20], [95.2, 31.6, 1.2, 1.8, -10]];
  // a hand-drawn hair shape: one outlined path, plus a few inner strand lines in the lighter mane shade
  const hair = (d, lines) => `<path d="${d}" fill="${PC.mane}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>` +
    lines.map((q) => `<path d="${q}" fill="none" stroke="${PC.maneD}" stroke-width="1.7" stroke-linecap="round"/>`).join("");
  // the flowing tail, behind the body
  const TAIL = hair("M24 45 C12 40 2 47 1 57 C0.5 63 2 68 5.5 71.5 C6 68.5 8 67 11 67.5 C11.5 66 14 64 16.5 64.5 C17 60 20 56 25 54 Z",
    ["M19 47 Q8 53 6.5 66", "M22 51 Q15 57 13.5 63"]);
  // the neck mane (sways a little as he walks) and the swooping forelock
  const mane = (sw) => `<g transform="rotate(${f2(sw * 0.35)} 60 12)">` +
    hair("M66 6 C60 3.5 53 6 51.5 11.5 C46.5 12.5 44.5 17 46 21.5 C42.5 23.5 41 28 42.8 31.5 C39.5 34.5 38.5 38.5 41 42 C39.5 45 41.5 48 45.5 48.5 L49 45 C50 40 53 33 57 27 C59 22 62 17 66 13 Z",
      ["M61 10 Q54 13.5 49.5 19.5", "M58 18 Q51 22.5 46.5 29", "M55 27 Q49 32 44.5 39"]) + `</g>` +
    hair("M62 9 C66 2.5 78 2 83.5 6.5 C87.5 10 88.5 15 86.6 18.4 C86 15.5 84 13 80.5 12.5 C77 12.2 74.5 14.5 72.8 17 C71.5 14.5 69 13 66 13.4 C64 12.5 62 11 62 9 Z",
      ["M67 7 Q78 5.5 84.5 12.5", "M66.5 10.5 Q71 10.5 73.5 13.5"]);
  const EARS = `<ellipse cx="62.5" cy="7" rx="5" ry="10" fill="${PC.coat}" stroke="${O}" stroke-width="2.6" transform="rotate(-18 62.5 7)"/><ellipse cx="63.4" cy="8" rx="2" ry="5.5" fill="${PC.ear}" transform="rotate(-18 63.4 8)"/>` +
    `<ellipse cx="76" cy="6" rx="5" ry="10" fill="${PC.coat}" stroke="${O}" stroke-width="2.6" transform="rotate(16 76 6)"/><ellipse cx="75.4" cy="7" rx="2" ry="5.5" fill="${PC.ear}" transform="rotate(16 75.4 7)"/>`;
  const OUTLINE = `fill="${O}" stroke="${O}" stroke-width="6" stroke-linejoin="round"`;
  // a slightly tapered leg hanging from its hip (x, 58), swung by deg (positive swings the hoof back)
  function leg(x, fill, deg) {
    return `<g transform="rotate(${f2(deg)} ${x} 58)"><path d="M${x - 5.5} 56 L${x - 4.5} 80 a2.5 2.5 0 0 0 2.5 2.5 h4 a2.5 2.5 0 0 0 2.5 -2.5 L${x + 5.5} 56 Z" fill="${fill}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>` +
      `<path d="M${x - 4.6} 77 h9.2 v3 a2.5 2.5 0 0 1 -2.5 2.5 h-4.2 a2.5 2.5 0 0 1 -2.5 -2.5 Z" fill="${PC.hoof}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/></g>`;
  }
  // phase: null = standing; 0..1 = the trot. opts.blink closes the eyes for a moment.
  function pony(phase, opts = {}) {
    const walking = phase !== null && phase !== undefined;
    const s = walking ? Math.sin(phase * Math.PI * 2) : 0, A = 15;
    // the trot: near-front with far-back, then near-back with far-front
    const nb = walking ? A * s : 3, fb = walking ? -A * s : -3, nf = walking ? -A * s : 2, ff = walking ? A * s : -3;
    const bob = walking ? -1.6 * Math.abs(Math.cos(phase * Math.PI * 2)) : 0;   // the body lifts between footfalls
    const nod = walking ? 2.2 * Math.sin(phase * Math.PI * 4) : 0;
    const swish = walking ? 6 * Math.sin(phase * Math.PI * 2 + 1) : 0;
    const sway = walking ? 3 * Math.sin(phase * Math.PI * 4 + 0.6) : 0;
    const eyes = EYES.map(([x, y, rx, ry], i) => opts.blink
      ? `<path d="M${f2(x - rx)} ${f2(y + 1)} Q${x} ${f2(y + 4)} ${f2(x + rx)} ${f2(y + 1)}" fill="none" stroke="${O}" stroke-width="${i ? 1.9 : 2.2}" stroke-linecap="round"/>`
      : `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fffaf2"/><ellipse cx="${f2(x + rx * 0.1)}" cy="${y}" rx="${f2(rx * 0.68)}" ry="${f2(ry * 0.78)}" fill="${O}"/><circle cx="${f2(x + rx * 0.36)}" cy="${f2(y - ry * 0.38)}" r="${f2(rx * 0.28)}" fill="#fff"/>`).join("");
    const nos = NOSTRILS.map(([x, y, rx, ry, r]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${O}" transform="rotate(${r} ${x} ${y})"/>`).join("");
    const head = (inner) => `<g transform="rotate(${f2(nod)} 56 46)">${inner}</g>`;
    return `<g class="pony">` +
      `<g transform="translate(0 ${f2(bob * 0.4)})">${leg(34, PC.far, fb)}${leg(62, PC.far, ff)}</g>` +
      `<g transform="translate(0 ${f2(bob * 0.4)})">${leg(21, PC.coat, nb)}${leg(52, PC.coat, nf)}</g>` +
      `<g transform="translate(0 ${f2(bob)})">` +
      `<g transform="rotate(${f2(swish)} 20 50)">${TAIL}</g>` +
      head(EARS) +
      `<g ${OUTLINE}>${BODY}</g>` + head(`<g ${OUTLINE}>${NECK}${HEAD}${MUZZLE}</g>`) +
      `<g fill="${PC.coat}">${BODY}</g>` + head(`<g fill="${PC.coat}">${NECK}${HEAD}</g><g fill="${PC.muz}">${MUZZLE}</g>`) +
      head(`<ellipse cx="66" cy="34.5" rx="4.4" ry="2.6" fill="${PC.blush}"/>` + eyes + nos +
        `<path d="M85 40 Q89.5 43.2 94 39.6" fill="none" stroke="${O}" stroke-width="2.1" stroke-linecap="round"/>` + mane(sway)) +
      // the saddle blanket and a little saddle (over the foot of the mane)
      `<path d="M28 41 h22 v15 a3 3 0 0 1 -3 3 h-16 a3 3 0 0 1 -3 -3 Z" fill="${PC.blanket}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<path d="M31 45 h16" stroke="${PC.blanket2}" stroke-width="2" stroke-linecap="round"/>` +
      `<path d="M31 40 C34 34 46 34 49 40 V45 H31 Z" fill="${PC.saddle}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>` +
      `</g></g>`;
  }

  // ---------------------------------------------------------------- small pieces
  // the star's outline path and its six tip balls ([x, y, r] each), shared by the drawing and the win showcase's shine
  function sheriffShape(cx, cy, r) {
    let d = "";
    for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + i * Math.PI / 6, q = i % 2 ? r * 0.55 : r; d += (i ? "L" : "M") + f2(cx + q * Math.cos(a)) + " " + f2(cy + q * Math.sin(a)); }
    const balls = [];
    for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * Math.PI / 3; balls.push([f2(cx + r * Math.cos(a)), f2(cy + r * Math.sin(a)), f2(r * 0.17)]); }
    return { d: d + "Z", balls };
  }
  function sheriff(cx, cy, r, fill = "#ffd45e", dot = "#e2a93c") {
    const { d, balls } = sheriffShape(cx, cy, r);
    const b = balls.map(([x, y, br]) => `<circle cx="${x}" cy="${y}" r="${br}" fill="${fill}" stroke="${O}" stroke-width="${f2(r * 0.11)}"/>`).join("");
    return `<path d="${d}" fill="${fill}" stroke="${O}" stroke-width="${f2(r * 0.13)}" stroke-linejoin="round"/>${b}<circle cx="${cx}" cy="${cy}" r="${f2(r * 0.22)}" fill="${dot}"/>`;
  }
  // tile size for a word length (5-letter words get slightly smaller tiles so the pony fits beside them)
  const tileSize = (n) => (n >= 5 ? { T: 34, G: 4 } : n === 4 ? { T: 38, G: 4 } : { T: 40, G: 5 });
  const wordWidth = (n) => { const { T, G } = tileSize(n); return n * T + (n - 1) * G; };
  // a row of tiles centred on cx, cy. opt: kind ("word" | "goal" | "active" | "ghost"), changed (index), sel (index),
  // hint (index), hide (true: just the empty slots). Each tile has data-i so a tap knows which letter it is.
  function word(w, cx, cy, opt = {}) {
    const n = w.length, { T, G } = tileSize(n), x0 = cx - wordWidth(n) / 2;
    let g = "";
    for (let i = 0; i < n; i++) {
      const x = f2(x0 + i * (T + G)), y = f2(cy - T / 2), ch = w[i].toUpperCase();
      const sel = opt.sel === i, chg = opt.changed === i;
      let fill = "#fffaf3", ink = "#4a3426", dash = "";
      if (opt.kind === "goal") fill = "#fbe3a0";
      if (chg) fill = "#cfe6dc";
      if (opt.kind === "active") { fill = sel ? "#fff3df" : "#fffaf3"; }
      if (opt.kind === "ghost") { fill = "#f6e3c4"; ink = "#a88a6c"; dash = ` stroke-dasharray="5 4"`; }
      g += `<g class="tile${opt.kind === "active" ? " tap" : ""}${sel ? " sel" : ""}" data-i="${i}">`;
      if (opt.kind === "active") g += `<rect x="${f2(x - 6)}" y="${f2(y - 6)}" width="${T + 12}" height="${T + 12}" fill="transparent" stroke="none"/>`;   // a bigger tap area
      if (sel) g += `<rect x="${f2(x - 4)}" y="${f2(y - 4)}" width="${T + 8}" height="${T + 8}" rx="11" fill="#dd8a4a" stroke="${O}" stroke-width="2.4"/>`;
      g += `<rect x="${x}" y="${y}" width="${T}" height="${T}" rx="8" fill="${fill}" stroke="${O}" stroke-width="2.6"${dash}/>`;
      if (!sel && opt.kind !== "ghost") g += `<path d="M${f2(x + 5)} ${f2(y + T - 2.6)} h${T - 10}" stroke="#ead6bb" stroke-width="2" stroke-linecap="round"/>`;
      if (chg) g += `<path d="M${f2(x + 7)} ${f2(y + T - 6)} h${T - 14}" stroke="#4f9087" stroke-width="3" stroke-linecap="round"/>`;
      const glyph = sel ? "?" : ch;
      g += `<text x="${f2(x + T / 2)}" y="${f2(y + T / 2 + T * 0.22)}" text-anchor="middle" font-family="Fredoka, 'Trebuchet MS', sans-serif" font-weight="600" font-size="${f2(T * 0.6)}" fill="${sel ? "#b39c80" : ink}">${glyph}</text>`;
      g += `</g>`;
    }
    return g;
  }
  // the hint: a small yellow arrow pointing down at a tile
  function hintArrow(x, y) {
    return `<g class="hint-arrow" transform="translate(${f2(x)} ${f2(y)})"><g class="bob"><path d="M-11 -14 H11 V-3 H6 L0 5 L-6 -3 H-11 Z" fill="#ffd45e" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/></g></g>`;
  }
  const tag = (x, y, t, w = 54) => `<g transform="translate(${f2(x)} ${f2(y)})"><rect x="${-w / 2}" y="-10" width="${w}" height="20" rx="10" fill="#fffaf3" stroke="${O}" stroke-width="2"/><text y="4.6" text-anchor="middle" font-family="Fredoka, 'Trebuchet MS', sans-serif" font-weight="600" font-size="13.5" fill="#6f5a49">${t}</text></g>`;

  // a small steady dice, so each ledge keeps the same plants every time it is drawn
  function dice(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // ---- scenery bits (all flat, outlined) ----
  const tuft = (x, y, s = 1, c = "#8fbf7a") => `<path d="M${f2(x - 6 * s)} ${y} C${f2(x - 6 * s)} ${f2(y - 5 * s)} ${f2(x - 4 * s)} ${f2(y - 8 * s)} ${f2(x - 3 * s)} ${f2(y - 10 * s)} C${f2(x - 2 * s)} ${f2(y - 6 * s)} ${f2(x - 1 * s)} ${f2(y - 5 * s)} ${x} ${f2(y - 12 * s)} C${f2(x + 1 * s)} ${f2(y - 6 * s)} ${f2(x + 2.5 * s)} ${f2(y - 6 * s)} ${f2(x + 4 * s)} ${f2(y - 9 * s)} C${f2(x + 5 * s)} ${f2(y - 5 * s)} ${f2(x + 6 * s)} ${f2(y - 3 * s)} ${f2(x + 6 * s)} ${y} Z" fill="${c}" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>`;
  const pebble = (x, y, r = 3.2, c = "#d9b98a") => `<ellipse cx="${f2(x)}" cy="${f2(y - r * 0.6)}" rx="${f2(r * 1.3)}" ry="${f2(r * 0.85)}" fill="${c}" stroke="${O}" stroke-width="1.6"/>`;
  const flower = (x, y, c = "#f59ab0", h = 11) => `<path d="M${x} ${y} V${y - h}" stroke="#6fa36a" stroke-width="2" stroke-linecap="round"/><path d="M${x} ${y - 4} q4 -1 5 -5 q-4 0 -5 3" fill="#8fbf7a" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>` +
    [0, 1, 2, 3, 4].map((k) => { const a = k * Math.PI * 2 / 5 - Math.PI / 2; return `<circle cx="${f2(x + 3.2 * Math.cos(a))}" cy="${f2(y - h + 3.2 * Math.sin(a))}" r="2.4" fill="${c}" stroke="${O}" stroke-width="1.1"/>`; }).join("") +
    `<circle cx="${x}" cy="${y - h}" r="1.7" fill="#ffd45e" stroke="${O}" stroke-width="1"/>`;
  const sage = (x, y, s = 1) => `<path d="M${f2(x - 13 * s)} ${y} C${f2(x - 15 * s)} ${f2(y - 8 * s)} ${f2(x - 8 * s)} ${f2(y - 13 * s)} ${f2(x - 3 * s)} ${f2(y - 11 * s)} C${f2(x)} ${f2(y - 16 * s)} ${f2(x + 9 * s)} ${f2(y - 14 * s)} ${f2(x + 9 * s)} ${f2(y - 9 * s)} C${f2(x + 15 * s)} ${f2(y - 9 * s)} ${f2(x + 15 * s)} ${f2(y - 2 * s)} ${f2(x + 13 * s)} ${y} Z" fill="#a9c29a" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M${f2(x - 5 * s)} ${f2(y - 5 * s)} q3 -3 6 -2 M${f2(x + 3 * s)} ${f2(y - 8 * s)} q3 -2 5 0" fill="none" stroke="#8aa77c" stroke-width="1.6" stroke-linecap="round"/>`;
  const cactus = (x, y, h) => `<path d="M${x - 6} ${y} V${y - h + 6} a6 6 0 0 1 12 0 V${y} Z" fill="#8fbf7a" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
    `<path d="M${x - 6} ${f2(y - h * 0.42)} H${x - 11} a3.5 3.5 0 0 1 -3.5 -3.5 V${f2(y - h * 0.72)} a3.5 3.5 0 0 1 7 0 V${f2(y - h * 0.5)} H${x - 6}" fill="#8fbf7a" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
    `<path d="M${x + 6} ${f2(y - h * 0.56)} H${x + 10} a3.5 3.5 0 0 0 3.5 -3.5 V${f2(y - h * 0.82)} a3.5 3.5 0 0 0 -7 0 V${f2(y - h * 0.62)} H${x + 6}" fill="#8fbf7a" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
    `<path d="M${x} ${f2(y - h + 9)} V${y - 3}" stroke="#78a866" stroke-width="1.6" stroke-linecap="round"/>` +
    `<circle cx="${x}" cy="${f2(y - h + 1.5)}" r="2.6" fill="#f59ab0" stroke="${O}" stroke-width="1.2"/>`;
  // a prickly pear: flat paddles with a little yellow flower
  const pear = (x, y) => `<ellipse cx="${x}" cy="${y - 8}" rx="8" ry="9" fill="#8fbf7a" stroke="${O}" stroke-width="2"/><ellipse cx="${x + 9}" cy="${y - 17}" rx="5.5" ry="6.5" fill="#8fbf7a" stroke="${O}" stroke-width="2" transform="rotate(25 ${x + 9} ${y - 17})"/>` +
    `<circle cx="${x + 11}" cy="${y - 24}" r="2.6" fill="#ffd45e" stroke="${O}" stroke-width="1.2"/><circle cx="${x - 2}" cy="${y - 10}" r=".9" fill="${O}"/><circle cx="${x + 3}" cy="${y - 6}" r=".9" fill="${O}"/>`;
  const pine = (x, y, h) => `<rect x="${x - 3}" y="${y - 8}" width="6" height="10" fill="#8a5a3a" stroke="${O}" stroke-width="2"/>` +
    `<path d="M${x} ${y - h} L${f2(x + h * 0.36)} ${f2(y - h * 0.45)} H${f2(x + h * 0.2)} L${f2(x + h * 0.46)} ${y - 6} H${f2(x - h * 0.46)} L${f2(x - h * 0.2)} ${f2(y - h * 0.45)} H${f2(x - h * 0.36)} Z" fill="#6fa36a" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>` +
    `<path d="M${f2(x - h * 0.16)} ${f2(y - h * 0.62)} l${f2(h * 0.1)} -${f2(h * 0.08)} M${f2(x + h * 0.06)} ${f2(y - h * 0.3)} l${f2(h * 0.12)} -${f2(h * 0.08)}" stroke="#5b8f58" stroke-width="2" stroke-linecap="round"/>`;
  // grass hanging from under a ledge's lip
  const hang = (x, y, len) => `<path d="M${x - 3} ${y} C${x - 4} ${y + len * 0.5} ${x - 1} ${y + len * 0.8} ${x + 1} ${y + len} C${x + 1} ${y + len * 0.6} ${x + 3} ${y + len * 0.3} ${x + 4} ${y} Z" fill="#8fbf7a" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>`;
  // a little wooden trail marker with an arrow board
  const marker = (x, y, right) => `<rect x="${x - 2.5}" y="${y - 24}" width="5" height="24" rx="1.5" fill="#a8743f" stroke="${O}" stroke-width="1.8"/>` +
    `<path d="${right ? `M${x - 9} ${y - 22} H${x + 7} L${x + 12} ${y - 17.5} L${x + 7} ${y - 13} H${x - 9} Z` : `M${x + 9} ${y - 22} H${x - 7} L${x - 12} ${y - 17.5} L${x - 7} ${y - 13} H${x + 9} Z`}" fill="#c48e58" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>` +
    `<path d="M${x - 5} ${y - 17.5} H${x + 5}" stroke="#8a5a3a" stroke-width="1.4" stroke-linecap="round"/>`;
  // a horseshoe lying on the ground (a lucky one, open end up)
  const shoe = (x, y) => `<path d="M${x - 5} ${y - 9} C${x - 6} ${y - 2} ${x - 3} ${y} ${x} ${y} C${x + 3} ${y} ${x + 6} ${y - 2} ${x + 5} ${y - 9}" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M${x - 5} ${y - 9} C${x - 6} ${y - 2} ${x - 3} ${y} ${x} ${y} C${x + 3} ${y} ${x + 6} ${y - 2} ${x + 5} ${y - 9}" fill="none" stroke="#cfd8e3" stroke-width="2.4" stroke-linecap="round"/>`;
  // a lantern on a short post
  const lantern = (x, y) => `<rect x="${x - 2}" y="${y - 26}" width="4" height="26" rx="1.5" fill="#a8743f" stroke="${O}" stroke-width="1.6"/><path d="M${x} ${y - 26} h7 v3" fill="none" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/>` +
    `<rect x="${x + 3.5}" y="${y - 22}" width="7" height="9" rx="2" fill="#ffe08a" stroke="${O}" stroke-width="1.6"/><path d="M${x + 3} ${y - 22} h8 M${x + 3} ${y - 13} h8" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/>`;
  // a little perching sparrow (a small bird is fine): round body, one eye, a tiny beak, facing `dir`
  const sparrow = (x, y, dir = 1, cls = "") => `<g class="sparrow ${cls}" transform="translate(${x} ${y}) scale(${dir} 1)"><g class="sp-body">` +
    `<path d="M-7 -4 L-13 -2 L-8 0 Z" fill="#8a5a3a" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>` +
    `<ellipse cx="0" cy="-5" rx="7.5" ry="6" fill="#b98a5e" stroke="${O}" stroke-width="1.8"/>` +
    `<ellipse cx="1.5" cy="-3.4" rx="4.4" ry="3.4" fill="#f3e0c4"/>` +
    `<path d="M-4 -7 C-2 -10 2 -9 3 -6" fill="none" stroke="#8a5a3a" stroke-width="1.8" stroke-linecap="round"/>` +
    `<circle cx="4" cy="-7.6" r="1.2" fill="${O}"/><path d="M7 -6.4 L10.4 -5.4 L7 -4.4 Z" fill="#f2b04c" stroke="${O}" stroke-width="1" stroke-linejoin="round"/>` +
    `<path d="M-1 1 v2.5 M2 1 v2.5" stroke="${O}" stroke-width="1.2" stroke-linecap="round"/></g></g>`;
  // a far bird gliding: a small flat swallow shape
  const glider = (x, y, s, cls) => `<g class="glider ${cls}" transform="translate(${x} ${y}) scale(${s})"><g class="flap"><path d="M-9 -1 C-6 -5 -2 -5 0 -1 C2 -5 6 -5 9 -1 C6 -2.5 2 -1.5 0 1 C-2 -1.5 -6 -2.5 -9 -1 Z" fill="#8a5a3a" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/></g></g>`;

  // ---------------------------------------------------------------- the cliff for one layout
  // L = { W, H, FL (lookout floor), floors: [ranch floor, ledge 1 floor, ...] (index 0 = ranch), M (ledges), side(i) ->
  //       1 (ramp up from level i on the right) or -1 (left), len, tileW, hidden (Set of levels that are past the top) }
  function scene(L) {
    const { W, H, FL, floors, M } = L, s = [], R = dice(7 + L.len * 13);
    // ---- the sky over the lookout: a warm sunset, a cloud bank, the sun, mesas and far hills
    const SKY = FL + 40;
    s.push(`<rect class="sky" width="${W}" height="${SKY}" fill="#f8c9a4"/>`);
    s.push(`<path class="sky-low" d="M0 ${FL - 58} C40 ${FL - 66} 70 ${FL - 52} 110 ${FL - 60} C150 ${FL - 68} 190 ${FL - 54} 230 ${FL - 62} C270 ${FL - 70} 320 ${FL - 56} ${W} ${FL - 64} V${SKY} H0 Z" fill="#fde0a6"/>`);
    s.push(`<g class="sun"><circle cx="364" cy="${FL - 78}" r="23" fill="#ffc35c" stroke="${O}" stroke-width="2.6"/><path d="M350 ${FL - 82} a15 15 0 0 1 10 -11" fill="none" stroke="#ffe08a" stroke-width="3" stroke-linecap="round"/></g>`);
    // long flat clouds, pink and lilac, outlined
    const cloud = (x, y, w, c) => `<path d="M${x} ${y} h${w} a6 6 0 0 0 0 -12 h-${f2(w * 0.25)} a8 8 0 0 0 -15 -4 a7 7 0 0 0 -12 3 h-${f2(w * 0.75 - 27)} a6.5 6.5 0 0 0 0 13 Z" fill="${c}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>`;
    s.push(cloud(222, FL - 74, 70, "#f4b3b0"), cloud(36, FL - 98, 54, "#e9bfd6"), cloud(150, FL - 92, 46, "#f6c2b6"));
    // far hills (mauve), then flat-topped mesas (the Western ones), all behind the lookout
    s.push(`<path d="M150 ${FL - 4} L176 ${FL - 30} L204 ${FL - 18} L238 ${FL - 40} L272 ${FL - 16} L306 ${FL - 34} L340 ${FL - 14} L370 ${FL - 30} L${W} ${FL - 20} V${SKY} H150 Z" fill="#d9a3b4" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`);
    s.push(`<path d="M196 ${FL + 2} V${FL - 16} L204 ${FL - 22} H236 L244 ${FL - 16} V${FL + 2} Z M318 ${FL + 2} V${FL - 10} L326 ${FL - 18} H350 L356 ${FL - 10} V${FL + 2} Z" fill="#e6a786" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`);
    s.push(`<path d="M206 ${FL - 14} H234 M328 ${FL - 8} H348" stroke="#d08f6c" stroke-width="2" stroke-linecap="round"/>`);
    // two far birds gliding over the hills
    s.push(glider(250, FL - 104, 0.8, "g1"), glider(196, FL - 82, 0.62, "g2"));

    // ---- the cliff face: a big sandstone wall from the lookout rock down to the ranch, with rock strata
    const top = FL - 70;
    const cliff = `M0 ${top} C30 ${top - 6} 80 ${top - 8} 130 ${top - 2} C150 ${top} 160 ${top + 8} 170 ${FL - 30} L182 ${FL + 2} L${W} ${FL + 2} V${H} H0 Z`;
    s.push(`<path d="${cliff}" fill="#e3a577" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`);
    s.push(`<clipPath id="trRock"><path d="${cliff}"/></clipPath><g clip-path="url(#trRock)">`);
    // the strata: wavy bands of sandstone in a few tones, a thin darker line on each top edge
    const TONES = ["#ebb687", "#d8935f", "#e7ad7d", "#d28c5e", "#eebd90"];
    for (let y = top + 28, k = 0; y < H + 40; y += 34 + Math.round(R() * 20), k++) {
      const a = 4 + R() * 6, ph = R() * 6, path = [];
      for (let x = 0; x <= W; x += 30) path.push(`${x} ${f2(y + a * Math.sin(x / 70 + ph))}`);
      s.push(`<path d="M${path.join(" L")} L${W} ${H + 60} L0 ${H + 60} Z" fill="${TONES[k % TONES.length]}"/>`);
      s.push(`<path d="M${path.join(" L")}" fill="none" stroke="#bd7c4f" stroke-width="2" stroke-linejoin="round"/>`);
    }
    // cracks, little holes and embedded stones on the wall, kept to the sides and between the ledges
    const wall = (y0, y1) => {
      if (y1 - y0 < 14) return;
      const n = 2 + Math.floor(R() * 2);
      for (let k = 0; k < n; k++) {
        const left = R() < 0.5, x = left ? 14 + R() * 70 : W - 84 + R() * 70, y = y0 + 4 + R() * (y1 - y0 - 8), pick = R();
        if (pick < 0.4) s.push(`<path d="M${f2(x)} ${f2(y)} l${f2(6 + R() * 6)} ${f2(5 + R() * 4)} l-2 ${f2(7 + R() * 5)}" stroke="#c48557" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
        else if (pick < 0.65) s.push(`<ellipse cx="${f2(x)}" cy="${f2(y)}" rx="${f2(4 + R() * 3)}" ry="${f2(2.6 + R() * 1.4)}" fill="#b97a50"/>`);
        else s.push(`<ellipse cx="${f2(x)}" cy="${f2(y)}" rx="${f2(4 + R() * 3)}" ry="${f2(3 + R() * 1.5)}" fill="#efc18f" stroke="#c48557" stroke-width="1.6"/>`);
      }
    };
    for (let i = 0; i < floors.length; i++) {
      const lo = floors[i] - 50, hi = (i + 1 < floors.length ? floors[i + 1] : FL) + 18;
      wall(hi, lo);
    }
    s.push(`</g>`);
    // a twisted juniper growing out of a crack, low on the wall
    if (floors.length > 1) {
      const y = floors[1] + 22, x = L.side(0) > 0 ? 22 : W - 22, d = x < W / 2 ? 1 : -1;
      s.push(`<path d="M${x} ${y + 20} C${x + d * 4} ${y + 12} ${x} ${y + 6} ${x + d * 8} ${y}" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M${x} ${y + 20} C${x + d * 4} ${y + 12} ${x} ${y + 6} ${x + d * 8} ${y}" fill="none" stroke="#8a5a3a" stroke-width="2.4" stroke-linecap="round"/>`);
      s.push(`<ellipse cx="${x + d * 12}" cy="${y - 3}" rx="11" ry="7" fill="#7fae74" stroke="${O}" stroke-width="2"/><ellipse cx="${x + d * 3}" cy="${y + 2}" rx="7" ry="5" fill="#8fbf7a" stroke="${O}" stroke-width="2"/>`);
    }

    // ---- the little waterfall: from a notch under the lookout's lip, down to the top ledge, on the side with no ramp
    const topSide = L.side(M);   // the ramp up to the lookout is on this side
    const wx = topSide > 0 ? 40 : W - 40, wTop = FL + 14, wBot = floors[M] - 6;
    if (wBot - wTop > 20) {
      s.push(`<path d="M${wx - 13} ${wTop} C${wx - 13} ${wTop + 30} ${wx - 12} ${wBot - 30} ${wx - 14} ${wBot} H${wx + 14} C${wx + 12} ${wBot - 30} ${wx + 13} ${wTop + 30} ${wx + 13} ${wTop} Z" fill="#8fc6f0" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`);
      s.push(`<g class="falls"><path d="M${wx - 6} ${wTop + 6} V${wTop + 22} M${wx + 3} ${wTop + 14} V${wTop + 34} M${wx - 2} ${wTop + 40} V${wTop + 54} M${wx + 7} ${wTop + 50} V${wTop + 62}" stroke="#e6f2fb" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>`);
      s.push(`<path d="M${wx - 22} ${wBot} C${wx - 20} ${wBot - 8} ${wx - 12} ${wBot - 10} ${wx - 8} ${wBot - 4} C${wx - 4} ${wBot - 11} ${wx + 5} ${wBot - 11} ${wx + 8} ${wBot - 4} C${wx + 12} ${wBot - 10} ${wx + 20} ${wBot - 8} ${wx + 22} ${wBot} Z" fill="#e6f2fb" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>`);
    }

    // ---- ramps: a carved trail band from each level up to the next, on alternating sides, with steps cut in
    for (let i = 0; i <= M; i++) {
      const y1 = floors[i] - 3, y2 = i + 1 <= M ? floors[i + 1] : FL, sd = L.side(i);
      const xa = sd > 0 ? L.rampLow.r : L.rampLow.l, xb = sd > 0 ? L.rampTop.r : L.rampTop.l, w = 16;
      s.push(`<path d="M${xa - w} ${y1} L${xb - w} ${y2} L${xb + w} ${y2} L${xa + w} ${y1} Z" fill="#efc791" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>`);
      for (let k = 1; k < 6; k++) {
        const t = k / 6, y = y1 + (y2 - y1) * t, x = xa + (xb - xa) * t;
        s.push(`<path d="M${f2(x - w + 4)} ${f2(y)} H${f2(x + w - 4)}" stroke="#d9a86e" stroke-width="2" stroke-linecap="round"/>`);
      }
      // a few stones on the ramp's outer edge
      s.push(pebble(xb + sd * (w - 2), y2 + (y1 - y2) * 0.35, 2.6, "#e4c595"));
    }

    // ---- the ranch at the bottom: dusty ground, a corral fence with a gap where the trail starts, a little brown stable
    const F0 = floors[0];
    s.push(`<path d="M0 ${F0} C80 ${F0 - 3} 160 ${F0 + 2} 240 ${F0 - 1} C300 ${F0 - 3} 350 ${F0 + 1} ${W} ${F0} V${H} H0 Z" fill="#ecd3a0" stroke="${O}" stroke-width="2.6"/>`);
    s.push(`<path d="M24 ${F0 + 18} q8 -2 14 0 M120 ${F0 + 24} q10 -2 18 0 M258 ${F0 + 20} q8 -2 14 0 M330 ${F0 + 26} q10 -2 16 0" stroke="#d8b87e" stroke-width="2" stroke-linecap="round" fill="none"/>`);
    // the corral fence along the back, from the stable to the trail gap
    const fence = (x1, x2, y) => {
      let g = `<path d="M${x1} ${y - 22} H${x2} M${x1} ${y - 11} H${x2}" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M${x1} ${y - 22} H${x2} M${x1} ${y - 11} H${x2}" stroke="#c48e58" stroke-width="3.6" stroke-linecap="round"/>`;
      for (let x = x1; x <= x2 + 0.1; x += (x2 - x1) / Math.max(1, Math.round((x2 - x1) / 30))) g += `<rect x="${f2(x - 4)}" y="${y - 30}" width="8" height="30" rx="2" fill="#c48e58" stroke="${O}" stroke-width="2.4"/>`;
      return g;
    };
    s.push(fence(64, 286, F0 + 2));
    // the little brown stable (not a barn): one door, a horseshoe over it, a shingle roof
    s.push(`<g transform="translate(8 ${F0 - 62})">` +
      `<path d="M4 62 V24 L28 6 L52 24 V62 Z" fill="#a8743f" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>` +
      `<path d="M10 34 H46 M10 44 H46 M10 54 H46" stroke="#946233" stroke-width="2"/>` +
      `<path d="M-1 26 L28 3 L57 26" fill="none" stroke="${O}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M-1 26 L28 3 L57 26" fill="none" stroke="#74482d" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M18 62 V38 a10 10 0 0 1 20 0 V62 Z" fill="#74482d" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><path d="M28 31 V62" stroke="${O}" stroke-width="1.8"/>` +
      `<path d="M24.5 22 c-1 5 7 5 7 0" fill="none" stroke="${O}" stroke-width="3.6" stroke-linecap="round"/><path d="M24.5 22 c-1 5 7 5 7 0" fill="none" stroke="#cfd8e3" stroke-width="1.6" stroke-linecap="round"/>` +
      `</g>`);
    // a hay bale and a water trough by the stable, a cactus and a trail marker at the gap
    s.push(`<g transform="translate(70 ${F0})"><rect x="0" y="-15" width="26" height="15" rx="3" fill="#f2cf72" stroke="${O}" stroke-width="2.2"/><path d="M4 -10 h7 M14 -6 h8 M5 -4 h5" stroke="#d6aa4a" stroke-width="1.8" stroke-linecap="round"/><path d="M8 -15 V0 M18 -15 V0" stroke="#b88a3a" stroke-width="1.6"/></g>`);
    s.push(marker(L.rampLow.r - 26, F0 + 1, true));
    s.push(tuft(108, F0 + 4, 0.9), tuft(292, F0 + 3, 0.8, "#7fae74"), pebble(60, F0 + 14), pebble(350, F0 + 18, 2.6), shoe(152, F0 + 22));
    s.push(sparrow(L.sparrowX, F0 - 29, -1, "perch"));
    if (!L.menu) s.push(tag(W / 2, F0 + 17, "start"));

    // ---- the ledges, each with a lip and a few plants; empty ones wait for the trail ahead
    for (let i = 1; i <= M; i++) {
      const y = floors[i], r = dice(100 + i * 31 + L.len);
      const x1 = 10, x2 = W - 10;
      s.push(`<path d="M${x1} ${y + 1} H${x2} L${x2 - 7} ${y + 15} H${x1 + 7} Z" fill="#c98a5c" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>`);
      s.push(`<path d="M${x1 + 30} ${y + 9} h22 M${x2 - 90} ${y + 8} h16 M${W / 2 - 10} ${y + 10} h18" stroke="#b97a50" stroke-width="2" stroke-linecap="round"/>`);
      // grass hanging under the lip
      for (let k = 0; k < 3; k++) { const hx = 26 + r() * (W - 52); s.push(hang(f2(hx), y + 14, 6 + r() * 8)); }
      s.push(`<rect x="${x1}" y="${y - 8}" width="${x2 - x1}" height="10" rx="4" fill="#f3d3a2" stroke="${O}" stroke-width="2.6"/>`);
      // plants and little things on top, in the room beside the word (not where the pony rests or the ramps start)
      const sd = L.side(i), restSide = sd, freeX = restSide > 0 ? [L.edgeIn.l, L.wordL - 10] : [L.wordR + 10, L.edgeIn.r];
      const spots = [freeX[0] + (freeX[1] - freeX[0]) * 0.3, freeX[0] + (freeX[1] - freeX[0]) * 0.75];
      const things = [
        (x) => tuft(x, y - 7, 0.9), (x) => flower(x, y - 7, r() < 0.5 ? "#f59ab0" : "#ffd45e"), (x) => sage(x, y - 7, 0.7),
        (x) => cactus(x, y - 7, 26), (x) => pear(x - 4, y - 7), (x) => pebble(x, y - 7, 3), (x) => lantern(x - 4, y - 7), (x) => shoe(x, y - 7),
      ];
      spots.forEach((x, k) => { if (freeX[1] - freeX[0] > 18) s.push(things[Math.floor(r() * things.length)](f2(x))); });
      // a tuft at the outer edge on the pony's side too
      s.push(tuft(restSide > 0 ? x2 - 6 : x1 + 6, y - 7, 0.7, "#7fae74"));
      // now and then a sparrow resting by the word on the quiet side
      if (i % 3 === 2 && freeX[1] - freeX[0] > 30) s.push(sparrow(f2(restSide > 0 ? freeX[1] - 8 : freeX[0] + 8), y - 11.5, restSide > 0 ? 1 : -1, "perch"));
    }

    // ---- the lookout at the top: a broad flat rock, two pines, sagebrush, and the flag post (its flag comes in the win)
    s.push(`<path d="M6 ${FL + 1} H${W - 6} L${W - 14} ${FL + 16} H14 Z" fill="#c98a5c" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>`);
    s.push(`<path d="M40 ${FL + 9} h26 M${W - 120} ${FL + 9} h20" stroke="#b97a50" stroke-width="2" stroke-linecap="round"/>`);
    s.push(hang(70, FL + 15, 9), hang(W - 70, FL + 15, 12));
    s.push(`<rect x="6" y="${FL - 8}" width="${W - 12}" height="10" rx="4" fill="#f3d3a2" stroke="${O}" stroke-width="2.6"/>`);
    // pines and sage at the right end of the lookout, by the flag; the goal tag on the left
    s.push(pine(W - 24, FL - 6, 50), pine(W - 46, FL - 4, 34), sage(20, FL - 7, 0.6));
    s.push(flower(L.wordL - 10, FL - 7, "#ffd45e", 10));
    // (the goal tag is drawn with the words, game.js renderWords, since it moves on the last step)
    return s.join("");
  }

  // the flag post on the lookout; `t` 0 = furled at the foot of the post, 1 = flying at the top
  function flag(x, y, t, star) {
    const top = y - 80, h = 22, w = f2(34 * Math.min(1, t * 1.2)), up = f2((1 - Math.min(1, t)) * 40);
    let g = `<rect x="${x - 2.5}" y="${top}" width="5" height="80" rx="2" fill="#a8743f" stroke="${O}" stroke-width="2"/><circle cx="${x}" cy="${top - 2}" r="4" fill="#ffd45e" stroke="${O}" stroke-width="2"/>`;
    if (t <= 0) {
      // folded at the post's foot, waiting
      g += `<path d="M${x + 4} ${y - 2} h14 a3 3 0 0 0 0 -6 h-14 Z" fill="#e0574b" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M${x + 8} ${y - 5} h7" stroke="#f5a08a" stroke-width="1.6" stroke-linecap="round"/>`;
    } else {
      const fy = top + 4 + +up;
      g += `<g class="flag-cloth"><path d="M${x + 2} ${fy} h${w} l-6 ${h / 2} l6 ${h / 2} h-${w} Z" fill="#e0574b" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>`;
      if (t >= 1) g += `<path d="M${x + 2} ${fy + 4} h${w - 4}" stroke="#f5a08a" stroke-width="2" stroke-linecap="round"/>` + (star ? `<g transform="translate(${x + 15} ${fy + h / 2})">${sheriff(0, 0, 6.4)}</g>` : `<circle cx="${x + 15}" cy="${fy + h / 2}" r="4.4" fill="#fffaf3" stroke="${O}" stroke-width="1.8"/>`);
      g += `</g>`;
    }
    return g;
  }

  // ---------------------------------------------------------------- the layout of a cliff
  // 390 units wide. FLMIN: the lookout's floor at least this far down (room for the sunset sky); ledges SMIN..SMAX apart;
  // BOT: the ranch ground under the start word.
  const W = 390, FLMIN = 124, SMIN = 80, SMAX = 104, BOT = 34;
  // M ledges between the ranch and the lookout: par - 1 of them (the par-th word is the goal, on the lookout), more if needed
  function layout(len, M, viewH) {
    let s = (viewH - BOT - FLMIN) / (M + 1);
    s = Math.min(SMAX, Math.max(SMIN, s));
    const H = Math.max(viewH, FLMIN + (M + 1) * s + BOT), F0 = H - BOT, FL = F0 - (M + 1) * s;
    const floors = []; for (let i = 0; i <= M; i++) floors.push(F0 - i * s);
    const ww = wordWidth(len), wordL = W / 2 - ww / 2, wordR = W / 2 + ww / 2;
    const Lx = {
      W, H, FL, F0, floors, M, len, S: s, wordL, wordR,
      side: (i) => (i % 2 === 0 ? 1 : -1),
      rampLow: { r: 334, l: 56 }, rampTop: { r: 360, l: 30 }, rest: { r: 322, l: 68 }, edgeIn: { l: 50, r: 340 },
      flagX: wordR + 20, sparrowX: Math.max(286, wordR + 14),
    };
    Lx.lookEnd = Lx.flagX + 40;
    // the floor of level i: 0 = the ranch, 1..M the ledges, M + 1 the lookout (the last step lands there)
    Lx.at = (i) => (i <= M ? floors[i] : FL);
    // the trail the pony walks: rest i, ramp foot i, ramp top (on level i+1), ... then the spot by the flag
    const P = [];
    for (let i = 0; i <= M; i++) {
      const sd = Lx.side(i), up = i + 1 <= M ? floors[i + 1] : FL;
      P.push({ x: sd > 0 ? Lx.rest.r : Lx.rest.l, y: floors[i], ramp: false });
      P.push({ x: sd > 0 ? Lx.rampLow.r : Lx.rampLow.l, y: floors[i], ramp: true });
      P.push({ x: sd > 0 ? Lx.rampTop.r : Lx.rampTop.l, y: up, ramp: false });
    }
    P.push({ x: Lx.lookEnd, y: FL, ramp: false });
    Lx.P = P;
    return Lx;
  }
  return { PONY_NAME, layout, pony, sheriff, sheriffShape, word, wordWidth, tileSize, hintArrow, scene, flag, tag, sparrow };
})();
