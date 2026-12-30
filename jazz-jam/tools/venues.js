/* Jazz Jam: the venue behind the band, per crate (for the stage bake only: tools/bake.html loads this after
 * genre-art.js; players get the baked img/stage-<look>.svg). The recipe is docs/ADD-A-VENUE.md.
 *
 * A venue swaps pieces of the museum lounge's drawing (arcade/js/museum-lounge.js, room()): it is
 * window.JJ_GENRE_ART[look].venue = { back, top, board, riser, front, over, drapes, valance }, every piece an SVG
 * string in the lounge's own units (viewBox 0 0 390 630). The game shows y 48 to 404; on a phone only about y 150 to
 * 404 shows (the band covers the middle), so what makes a venue is at the sides (x 0-90, 300-390), the strip above the
 * back row's heads (y 150-200) and the stage front (y 380-404).
 *   back   the wall, y 0 to 380 (drawn first; the groove's dark wash covers it at groove 0 and 1)
 *   top    over the players and under the spotlights (the lamps hang at y 38-64: give them something to hang from)
 *   board  the sign where the lounge's "Now playing" board is (y 84-136); keep id="muJzName" on the song name, or ""
 *   riser  the back row's riser; its first shape keeps class="jz-riser" x="92" y="301" width="206" height="84"
 *   front  the stage front, y 380 to 414;   over: on top of the front (things standing on the stage edge)
 *   drapes, valance: false to drop the lounge's drapes and the valance with its top wood rail
 * Beat classes (the game's CSS drives them, nothing redraws): .jv-a and .jv-b swap on every beat while a song plays
 * (and slowly on their own in the menu and on the card); .jv-g4 shows only at groove 4 and the curtain call;
 * .jv-tw twinkles slowly all the time; .jv-name (a band name drawn in top, over the beams) dims with the room at
 * groove 0 and 1. House style: flat fills, outline #7a4e32, no gradients, no pure white, no
 * stripes or gingham as a background, no real band names, logos or venues. Keep the backdrop calmer and darker than
 * the band, so the friends stay the brightest thing on the stage. */
(function () {
  const G = window.JJ_GENRE_ART; if (!G) return;
  const INK = "#7a4e32", CRM = "#fff1dc", STEEL = "#cfd3da", BLK = "#2e2628";
  const S = (w = 2.2) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const R = (x, y, w, h, f, rx = 0, sw = 2.2, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${rx ? ` rx="${rx}"` : ""} fill="${f}" ${sw ? S(sw) : ""}${extra}/>`;
  const P = (d, f, sw = 2.2, extra = "") => `<path d="${d}" fill="${f}" ${sw ? S(sw) : ""}${extra}/>`;
  const L = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const T = (x, y, t, size, fill, o = {}) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${o.w || 700}" fill="${fill}" text-anchor="middle"${o.ls ? ` letter-spacing="${o.ls}"` : ""}${o.id ? ` id="${o.id}"` : ""}${o.tf ? ` transform="${o.tf}"` : ""}>${t}</text>`;
  const cls = (c, s) => `<g class="${c}">${s}</g>`;
  const f1 = (n) => +n.toFixed(1);
  // a four-point sparkle; a heart; a flame
  const spark = (x, y, r, f, sw = 1.6) => P(`M${x},${y - r} Q${f1(x + r * .18)},${f1(y - r * .18)} ${x + r},${y} Q${f1(x + r * .18)},${f1(y + r * .18)} ${x},${y + r} Q${f1(x - r * .18)},${f1(y + r * .18)} ${x - r},${y} Q${f1(x - r * .18)},${f1(y - r * .18)} ${x},${y - r} Z`, f, sw);
  const heart = (x, y, r, f, sw = 1.8) => P(`M${x},${f1(y + r * .9)} C${f1(x - r * 1.3)},${f1(y - r * .1)} ${f1(x - r * .9)},${f1(y - r * 1.05)} ${x},${f1(y - r * .45)} C${f1(x + r * .9)},${f1(y - r * 1.05)} ${f1(x + r * 1.3)},${f1(y - r * .1)} ${x},${f1(y + r * .9)} Z`, f, sw);
  // a sagging string of lights from (x0,y0) to (x1,y1), n bulbs, alternate bulbs in .jv-a and .jv-b
  function lights(x0, y0, x1, y1, sag, n, cA, cB, r = 3.6, off = "#5b4636") {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + sag * 2;
    const at = (t) => [(1 - t) ** 2 * x0 + 2 * (1 - t) * t * mx + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * my + t * t * y1];
    let base = L(`M${x0},${y0} Q${mx},${my} ${x1},${y1}`, INK, 1.8), a = "", b = "";
    for (let i = 0; i < n; i++) {
      const [x, y] = at((i + 0.5) / n), cx = f1(x), cy = f1(y + r * 0.9);
      base += R(f1(cx - 2), f1(y - 1), 4, 3.4, "#4a3a36", 1, 1.2) + `<ellipse cx="${cx}" cy="${cy}" rx="${r * .82}" ry="${r}" fill="${off}" ${S(1.4)}/>`;
      const lit = `<ellipse cx="${cx}" cy="${cy}" rx="${r * .82}" ry="${r}" fill="${i % 2 ? cB : cA}" ${S(1.4)}/>`;
      if (i % 2) b += lit; else a += lit;
    }
    return base + cls("jv-a", a) + cls("jv-b", b);
  }
  // a truss: two rails and a zigzag between (horizontal from x0 to x1 at y, or vertical from y0 to y1 at x)
  function trussH(x0, x1, y, h, col) {
    let z = `M${x0},${y + h}`; for (let x = x0, k = 0; x < x1; x += h, k++) z += ` L${x + h},${k % 2 ? y + h : y}`;
    return L(z, INK, 4.4) + L(z, col, 2) + R(x0, y - 2, x1 - x0, 4.4, col, 2, 1.8) + R(x0, y + h - 2, x1 - x0, 4.4, col, 2, 1.8);
  }
  function trussV(x, w, y0, y1, col) {
    let z = `M${x},${y0}`; for (let y = y0, k = 0; y < y1; y += w, k++) z += ` L${k % 2 ? x : x + w},${y + w}`;
    return L(z, INK, 4.4) + L(z, col, 2) + R(x - 2, y0, 4.4, y1 - y0, col, 2, 1.8) + R(x + w - 2, y0, 4.4, y1 - y0, col, 2, 1.8);
  }
  const RISER = (fill, extra = "") => R(92, 301, 206, 84, fill, 4, 2.4, ` class="jz-riser"`) + extra;

  // ================= METAL: Rumble Arena =================
  // a big arena stage: a dark red backdrop banner with our own band's name, amp stacks, truss towers with PAR cans
  // that flash red and amber on the beat, a lighting truss for the spotlights, and flame jets at groove 4
  (function () {
    const WALL = "#1c1a20", BAN = "#40161e", CAB = "#242022";
    const defs = `<defs><pattern id="jvGrM" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#302a2c"/><circle cx="3" cy="3" r="1.2" fill="#282224"/></pattern></defs>`;
    const cab = (x, y) => R(x, y, 60, 60, CAB, 4, 2.4) + R(x + 6, y + 6, 48, 44, "url(#jvGrM)", 2, 1.6) + R(x + 22, y + 52, 16, 4.6, "#b98a2c", 1.5, 1.2);
    const head = (x, y) => R(x, y, 60, 24, CAB, 4, 2.4) + R(x + 5, y + 5, 50, 12, "#3a3034", 2, 1.4)
      + [0, 1, 2, 3, 4].map((k) => `<circle cx="${x + 12 + k * 8}" cy="${y + 11}" r="2.4" fill="${STEEL}" ${S(1)}/>`).join("")
      + cls("jv-a", `<circle cx="${x + 52}" cy="${y + 11}" r="2.2" fill="#ff6a5a" ${S(1)}/>`);
    const stack = (x) => head(x, 172) + cab(x, 198) + cab(x, 258) + cab(x, 318);
    // a PAR can on a tower, facing in (dir 1: lens to the right)
    const par = (x, y, dir, k) => { const lx = x + dir * 13;
      return R(dir > 0 ? x - 4 : x - 12, y - 8, 16, 16, CAB, 3, 2) + `<ellipse cx="${lx}" cy="${y}" rx="3.4" ry="7.4" fill="#4a3a3e" ${S(1.6)}/>`
        + cls(k % 2 ? "jv-b" : "jv-a", `<ellipse cx="${lx}" cy="${y}" rx="3.4" ry="7.4" fill="${k % 2 ? "#ffad5c" : "#ff6a5a"}" ${S(1.6)}/>`); };
    const bolt = (x, y, k) => P(`M${x + 3 * k},${y - 14 * k} L${x - 6 * k},${y + 2 * k} L${x},${y + 2 * k} L${x - 3 * k},${y + 14 * k} L${x + 7 * k},${y - 3 * k} L${x + 1 * k},${y - 3 * k} Z`, "#b8404a", 1.8);
    let hem = "M60,40 H330 V286"; for (let x = 330; x > 60; x -= 30) hem += ` L${x - 15},280 L${x - 30},286`; hem += " Z";
    const back = defs + R(0, 0, 390, 380, WALL, 0, 0)
      + P(hem, BAN, 2.4) + [74, 130, 195, 260, 316].map((x) => `<circle cx="${x}" cy="48" r="3" fill="${STEEL}" ${S(1.2)}/>`).join("")
      + `<circle cx="195" cy="110" r="34" fill="#5a1e26" ${S(2.2)}/>` + bolt(195, 110, 1.6)
      + bolt(80, 192, 0.75) + bolt(310, 192, 0.75)
      + stack(30) + stack(300)
      + trussV(3, 18, 44, 380, "#6a6e78") + trussV(369, 18, 44, 380, "#6a6e78")
      + [120, 200, 280].map((y, i) => par(30, y, 1, i) + par(360, y, -1, i + 1)).join("");
    const flame = (x, tall) => { const h = tall ? 64 : 40;
      return P(`M${x},380 C${x - 16},${380 - h * .3} ${x - 10},${380 - h * .6} ${x - 2},${380 - h} C${x + 2},${380 - h * .7} ${x + 14},${380 - h * .55} ${x + 12},${380 - h * .28} C${x + 16},${380 - h * .2} ${x + 12},${380 - h * .05} ${x},380 Z`, "#ff8a3a", 2.2)
        + P(`M${x},380 C${x - 8},${380 - h * .2} ${x - 4},${380 - h * .45} ${x},${380 - h * .62} C${x + 4},${380 - h * .45} ${x + 8},${380 - h * .2} ${x},380 Z`, "#ffd45e", 1.6); };
    G.metal.venue = {
      drapes: false, valance: false, back,
      // (the band name sits over the spotlight beams, so they never slice it)
      top: trussH(-4, 394, 24, 16, "#6a6e78") + `<text class="jv-name" x="195" y="199" font-size="23" font-weight="800" fill="#d8828a" stroke="${INK}" stroke-width="3.4" paint-order="stroke" stroke-linejoin="round" text-anchor="middle" letter-spacing="1.5">IRON WHISKERS</text>`,
      board: `<g transform="translate(195 110)">${R(-80, -28, 160, 54, "#140e10", 6, 2.4)}${R(-72, -21, 144, 40, "#2a1418", 3, 1.6)}${T(0, -8, "NOW PLAYING", 8.5, "#ff8a7a", { ls: 1.8, w: 800 })}${T(0, 10, "", 14, "#ffc9a8", { id: "muJzName", w: 800 })}</g>`,
      riser: RISER(CAB, L("M92,309 H298", STEEL, 2.4) + [104, 150, 196, 242, 288].map((x) => `<circle cx="${x}" cy="318" r="2" fill="${STEEL}" ${S(1)}/>`).join("")),
      front: R(-4, 380, 398, 34, "#241c20", 0, 2.6) + L("M-4,383 H394", "#8a8f98", 3)
        + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((k) => `<circle cx="${13 + k * 26}" cy="396" r="2.6" fill="#4a2a2e" ${S(1)}/>`).join("")
        + cls("jv-a", [0, 2, 4, 6, 8, 10, 12, 14].map((k) => `<circle cx="${13 + k * 26}" cy="396" r="2.6" fill="#ff6a5a" ${S(1)}/>`).join(""))
        + cls("jv-b", [1, 3, 5, 7, 9, 11, 13].map((k) => `<circle cx="${13 + k * 26}" cy="396" r="2.6" fill="#ffad5c" ${S(1)}/>`).join("")),
      over: [46, 344].map((x) => P(`M${x - 22},380 L${x - 17},364 L${x + 17},360 L${x + 22},380 Z`, "#4a4248", 2.2) + P(`M${x - 15},376 L${x - 12},366 L${x + 12},363 L${x + 15},376 Z`, "url(#jvGrM)", 1.4) + L(`M${x - 17},364 L${x + 17},360`, "#8a8f98", 2)).join("")
        + cls("jv-g4", cls("jv-a", flame(14, true) + flame(376, false)) + cls("jv-b", flame(14, false) + flame(376, true))),
    };
  })();

  // ================= COUNTRY: Chinook Rodeo =================
  // an open-air rodeo stage at dusk: a wooden frame with string lights, the mountains and foothills behind, the
  // arena fence, hay bales at the sides, a lasso and a lantern. (No barns, ever.)
  (function () {
    const SKY = "#3c4a7e", WOOD = "#a06d4b", WOOD2 = "#8a5c40", HAY = "#c9a052", HAY2 = "#a8823e";
    const bale = (x, y, w, h) => R(x, y, w, h, HAY, 5, 2.2) + L(`M${x + w * .3},${y + 2} V${y + h - 2} M${x + w * .7},${y + 2} V${y + h - 2}`, "#9a7434", 2)
      + L(`M${x + 7},${y + h * .35} l5,-2 M${x + w * .48},${y + h * .62} l5,2 M${x + w - 12},${y + h * .3} l4,3 M${x + 10},${y + h * .75} l4,1`, HAY2, 1.6);
    const stars = (ids) => ids.map(([x, y, r]) => spark(x, y, r, "#fff1c9", 1.2)).join("");
    const post = (x) => R(x, 20, 20, 362, WOOD, 3, 2.4) + L(`M${x + 6},60 q3,10 0,20 M${x + 13},150 q-3,12 0,24 M${x + 7},250 q3,10 0,20 M${x + 12},320 q-3,10 0,20`, WOOD2, 1.6);
    let fence = "";
    [0, 64, 128, 192, 256, 320, 384].forEach((x) => { fence += R(x - 4, 292, 8, 50, WOOD2, 2, 2); });
    fence = R(-4, 300, 398, 7, WOOD, 2, 1.8) + R(-4, 318, 398, 7, WOOD, 2, 1.8) + fence;
    const back = R(0, 0, 390, 380, SKY, 0, 0)
      + cls("jv-a", stars([[56, 74, 4], [250, 60, 4.4], [100, 150, 3.6], [352, 172, 3.6]]))
      + cls("jv-b", stars([[140, 54, 3.6], [330, 96, 4.4], [298, 146, 3.6], [44, 176, 4]]))
      + P("M318,64 a20,20 0 1 0 22,28 a16,16 0 1 1 -22,-28 Z", "#f6e3b0", 2)
      + P("M-10,232 C60,206 130,214 195,200 C262,188 330,206 400,194 V320 H-10 Z", "#b97a68", 0)
      + P("M-10,268 L34,214 L62,236 L116,178 L166,240 L206,204 L246,238 L300,172 L348,230 L400,198 V320 H-10 Z", "#262e56", 2.2)
      + P("M34,214 L24,226 L30,223 L35,227 L41,223 L47,224 Z M116,178 L102,193 L109,189 L116,194 L123,189 L130,196 Z M300,172 L287,188 L294,184 L300,189 L306,184 L313,188 Z", "#c9ced8", 1.6)
      + P("M-10,292 C40,272 90,286 140,276 C200,264 250,284 300,272 C340,264 370,274 400,268 V340 H-10 Z", "#2c4a44", 2.2)
      + fence
      + post(4) + post(366)
      + `<g transform="translate(14 206)"><ellipse cx="0" cy="0" rx="13" ry="16" fill="none" stroke="${INK}" stroke-width="5.4"/><ellipse cx="0" cy="0" rx="13" ry="16" fill="none" stroke="#e8c069" stroke-width="2.6"/><ellipse cx="0" cy="3" rx="9" ry="12" fill="none" stroke="${INK}" stroke-width="5"/><ellipse cx="0" cy="3" rx="9" ry="12" fill="none" stroke="#e8c069" stroke-width="2.4"/>${L("M0,-16 V-28", INK, 3)}${L("M8,12 C12,24 4,34 10,48", INK, 5)}${L("M8,12 C12,24 4,34 10,48", "#e8c069", 2.4)}</g>`
      + `<g transform="translate(376 214)">${L("M0,-30 V-18", INK, 2.4)}${R(-9, -18, 18, 6, "#4e3a32", 2, 1.8)}${R(-8, -12, 16, 22, "#4e3a32", 3, 2)}${cls("jv-tw", R(-5, -9, 10, 15, "#ffe08a", 2, 1.4))}${R(-9, 10, 18, 5, "#4e3a32", 2, 1.8)}</g>`
      + bale(22, 346, 72, 34) + bale(32, 320, 52, 26) + bale(296, 346, 72, 34) + bale(306, 320, 52, 26)
;
    const B = [["#d8323f", 0], ["#e8c069", 1], ["#3a8f86", 2]];
    let bunt = ""; for (let x = -2, k = 0; x < 392; x += 22, k++) bunt += P(`M${x + 2},384 L${x + 18},384 L${x + 10},394 Z`, B[k % 3][0], 1.4);
    G.country.venue = {
      drapes: false, valance: false, back,
      top: R(-4, 20, 398, 22, WOOD2, 3, 2.4) + L("M10,31 H380", WOOD, 2) + lights(14, 42, 195, 42, 26, 9, "#ffe08a", "#ffad5c") + lights(195, 42, 376, 42, 26, 9, "#ffad5c", "#ffe08a"),
      board: `<g transform="translate(195 112)">${L("M-48,-70 V-24 M48,-70 V-24", INK, 2.6)}${R(-74, -24, 148, 48, WOOD, 6, 2.4)}${L("M-66,-2 H66", WOOD2, 1.6)}${T(0, -8, "TONIGHT ON STAGE", 8.5, "#ffe0b0", { ls: 1.6, w: 800 })}${T(0, 12, "", 14, CRM, { id: "muJzName", w: 800 })}</g>`,
      riser: RISER(WOOD, L("M92,309 H298", "#e8c069", 2.4) + L("M96,330 H294 M96,352 H294", WOOD2, 1.6) + [104, 196, 288].map((x) => `<circle cx="${x}" cy="320" r="1.8" fill="#6b4636"/><circle cx="${x}" cy="341" r="1.8" fill="#6b4636"/>`).join("")),
      front: R(-4, 380, 398, 34, WOOD2, 0, 2.6) + L("M-4,402 H394", "#6b4636", 1.6) + bunt,
    };
  })();

  // ================= IDOL POP: Starlight Stage =================
  // a pastel idol stage: an LED-panel wall whose heart beats on the beat (two pictures, swapped), a pink arch with
  // heart lights that chase, sparkles, and pastel confetti at the sides at groove 4
  (function () {
    const WALL = "#2a2850", CELL = "#312f5e", PINK = "#ff9fb2", BUT = "#ffe08a", MINT = "#8fdcc8";
    const X0 = 33, Y0 = 46, ST = 22, CW = 18, COLS = 15, ROWS = 15;
    const cell = (c, r, f) => `<rect x="${X0 + c * ST}" y="${Y0 + r * ST}" width="${CW}" height="${CW}" rx="4" fill="${f}"/>`;
    let grid = ""; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if ((c * 7 + r * 11) % 9 > 2) grid += cell(c, r, CELL);   // a few cells off: a screen, not tiles
    // a heart of cells around (c0, r0), size k
    const heartCells = (c0, r0, k, f) => { let s = ""; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const x = (c - c0) / k, y = -(r - r0) / k; if ((x * x + y * y - 1) ** 3 - x * x * y ** 3 <= 0) s += cell(c, r, f); } return s; };
    const dots = (list, f) => list.map(([c, r]) => cell(c, r, f)).join("");
    const big = heartCells(7, 5.6, 4.6, "#8e5478"), small = heartCells(7, 5.6, 3.4, "#8e5478");
    const back = R(0, 0, 390, 380, WALL, 0, 0) + grid
      + cls("jv-a", big + heartCells(1.4, 8.6, 1.9, "#8e5478") + heartCells(12.6, 8.6, 1.9, "#8e5478"))
      + cls("jv-b", small + heartCells(1.4, 8.4, 1.45, "#7a4a6e") + heartCells(12.6, 8.4, 1.45, "#7a4a6e"))
      + cls("jv-tw", spark(52, 160, 9, BUT) + spark(340, 236, 8, BUT)) + cls("jv-a", spark(70, 272, 6, MINT)) + cls("jv-b", spark(322, 172, 6, PINK));
    // the arch: two pink pillars and a round top, with heart lights down each pillar
    const arch = P("M-6,382 V120 C-6,40 80,22 195,22 C310,22 396,40 396,120 V382 H368 V124 C368,66 300,48 195,48 C90,48 22,66 22,124 V382 Z", "#f0a0b4", 2.6)
      + L("M8,382 V124 C8,58 88,35 195,35 C302,35 382,58 382,124 V382", "#fff1dc", 2.4);
    let hl = "", ha = "", hb = "";
    [150, 196, 242, 288, 334].forEach((y, i) => { [8, 382].forEach((x, j) => { hl += heart(x, y, 7.4, "#c86a88"); const lit = heart(x, y, 7.4, (i + j) % 2 ? CRM : BUT); if ((i + j) % 2) hb += lit; else ha += lit; }); });
    const confetti = (seed) => { let s = ""; const cs = [PINK, BUT, MINT, "#8fc6f0"]; for (let i = 0; i < 14; i++) { const sx = (i * 29 + seed * 23) % 62, x = i % 2 ? 300 + sx + 12 : 28 + sx, y = 150 + ((i * 37 + seed * 17) % 180), a = (i * 47 + seed * 13) % 180;
      s += i % 3 ? `<rect x="${x - 3}" y="${y - 5}" width="6" height="10" rx="1.6" fill="${cs[i % 4]}" ${S(1.3)} transform="rotate(${a} ${x} ${y})"/>` : `<circle cx="${x}" cy="${y}" r="3.4" fill="${cs[i % 4]}" ${S(1.3)}/>`; } return s; };
    G.idol.venue = {
      drapes: false, valance: false, back,
      top: arch + hl + cls("jv-a", ha) + cls("jv-b", hb) + cls("jv-g4", cls("jv-a", confetti(1)) + cls("jv-b", confetti(2))),
      board: `<g transform="translate(195 112)">${R(-78, -26, 156, 50, PINK, 14, 2.4)}${R(-70, -19, 140, 36, WALL, 9, 1.6)}${heart(-60, -1, 5, BUT, 1.4)}${heart(60, -1, 5, BUT, 1.4)}${T(0, -6, "ON STAGE NOW", 8.5, BUT, { ls: 1.6, w: 800 })}${T(0, 11, "", 13, CRM, { id: "muJzName", w: 800 })}</g>`,
      riser: RISER("#f6c6cf", L("M92,309 H298", "#ff7a6b", 2.4) + [110, 150, 190, 230, 270].map((x) => heart(x + 10, 330, 5, PINK, 1.4)).join("")),
      front: R(-4, 380, 398, 34, "#f6c6cf", 0, 2.6) + L("M-4,384 H394", "#e88aa0", 4)
        + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((k) => `<circle cx="${15 + k * 30}" cy="398" r="4" fill="#e0a8b4" ${S(1.4)}/>`).join("")
        + cls("jv-a", [0, 2, 4, 6, 8, 10, 12].map((k) => `<circle cx="${15 + k * 30}" cy="398" r="4" fill="${BUT}" ${S(1.4)}/>`).join(""))
        + cls("jv-b", [1, 3, 5, 7, 9, 11].map((k) => `<circle cx="${15 + k * 30}" cy="398" r="4" fill="${PINK}" ${S(1.4)}/>`).join("")),
    };
  })();

  // ================= EMO: The Basement =================
  // a small basement gig: a brick wall, a low ceiling with a pipe and fairy lights, the band's own banner (Sad
  // Socks, our band), gig posters for our other made-up bands (two with words, two pictures only), a little combo amp and a floor lamp
  (function () {
    const MORTAR = "#3a2a2e", BRICK = "#4e3438";
    const defs = `<defs><pattern id="jvBrE" width="40" height="28" patternUnits="userSpaceOnUse"><rect width="40" height="28" fill="${MORTAR}"/><rect x="1" y="1" width="38" height="12" rx="1.6" fill="${BRICK}"/><rect x="-19" y="15" width="38" height="12" rx="1.6" fill="${BRICK}"/><rect x="21" y="15" width="38" height="12" rx="1.6" fill="${BRICK}"/></pattern>
      <pattern id="jvGrE" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#4a4044"/><circle cx="3" cy="3" r="1.2" fill="#2e2628"/></pattern></defs>`;
    const poster = (x, y, w, h, a, fill, lines, art) => `<g transform="rotate(${a} ${x + w / 2} ${y + h / 2})">${R(x, y, w, h, fill, 2, 2)}${art || ""}${lines.map(([t, s, dy]) => T(x + w / 2, y + dy, t, s, "#3a2a26", { w: 800 })).join("")}${R(x + w / 2 - 7, y - 3, 14, 6, "#b8b2a8", 1, 1.2, ` transform="rotate(-6 ${x + w / 2} ${y})"`)}</g>`;
    const moon = (x, y) => P(`M${x},${y - 8} a8,8 0 1 0 7,12 a6,6 0 1 1 -7,-12 Z`, "#fff1dc", 1.4);
    const sock = (x, y, k) => P(`M${x},${y - 9 * k} H${x + 7 * k} V${y + 2 * k} C${x + 7 * k},${y + 4 * k} ${x + 9 * k},${y + 5 * k} ${x + 11 * k},${y + 6 * k} C${x + 14 * k},${y + 8 * k} ${x + 12 * k},${y + 12 * k} ${x + 8 * k},${y + 11 * k} L${x + 1 * k},${y + 9 * k} C${x - 1 * k},${y + 8 * k} ${x},${y + 5 * k} ${x},${y + 3 * k} Z`, "#8fc6f0", 1.6);
    let collars = ""; [40, 136, 232, 328].forEach((x) => { collars += R(x, 124, 10, 20, "#6a7a6e", 2, 1.8) + L(`M${x + 5},110 V124`, INK, 2.6); });
    const back = defs + R(0, 0, 390, 380, "url(#jvBrE)", 0, 0)
      + R(0, 0, 390, 112, "#2a2026", 0, 0) + L("M0,112 H390", INK, 2.6)
      + R(-4, 127, 398, 14, "#56665a", 7, 2.2) + collars
      + `<g transform="translate(0 12)">${P("M104,150 H286 V196 C240,202 150,202 104,196 Z", BLK, 2.4)}${sock(114, 172, 1)}${sock(262, 172, 1)}`
      + R(98, 146, 16, 7, "#b8b2a8", 1, 1.2, ` transform="rotate(-20 106 150)"`) + R(276, 146, 16, 7, "#b8b2a8", 1, 1.2, ` transform="rotate(20 284 150)"`) + `</g>`
      + poster(38, 178, 52, 62, -5, "#6a7f98", [["LATE", 15, 24], ["BUS", 15, 41], ["FRI", 9, 55]])
      + poster(32, 252, 46, 52, 4, "#a88e58", [], moon(55, 278) + spark(44, 264, 3.4, "#fff1dc", 1.1) + spark(68, 294, 2.8, "#fff1dc", 1.1))
      + poster(310, 182, 52, 62, 4, "#9a6a74", [["SOFT", 14, 26], ["STATIC", 12, 42], ["SAT", 9, 55]])
      + poster(330, 250, 40, 44, -4, "#6a9a8e", [], heart(350, 272, 9, "#e88aa0", 1.6))
      + L("M40,330 V324 H66 V330", INK, 3.4) + R(24, 330, 58, 50, BLK, 4, 2.4) + R(30, 336, 46, 30, "#8a7a68", 2, 1.4) + L("M34,346 H72 M34,356 H72", "#6b5a4a", 1.2) + [38, 48, 58].map((x) => `<circle cx="${x}" cy="372" r="2.2" fill="${STEEL}" ${S(1)}/>`).join("")
      + L("M358,312 V378 M348,380 H368", INK, 3.6) + L("M358,312 V378", "#8a8f98", 1.6) + P("M344,292 H372 L378,314 H338 Z", "#e8c88a", 2.2) + cls("jv-tw", P("M346,308 H370 L372,314 H344 Z", "#ffe08a", 1.4));
    let fairy = ""; [[0, 70], [70, 140], [140, 205], [205, 270], [270, 335], [335, 395]].forEach(([a, b], i) => { fairy += lights(a, 141, b, 141, 8, 3, i % 2 ? "#ff9fb2" : "#ffe08a", i % 2 ? "#ffe08a" : "#ff9fb2", 3.2); });
    G.emo.venue = {
      drapes: false, valance: false, back, board: "",
      // (the band name sits over the spotlight beams, so they never slice it)
      top: fairy + `<text class="jv-name" x="195" y="198" font-size="24" font-weight="800" fill="#ffb0c0" stroke="${INK}" stroke-width="3.4" paint-order="stroke" stroke-linejoin="round" text-anchor="middle" letter-spacing="2">SAD SOCKS</text>`,
      riser: RISER("#9a7a5a", L("M92,309 H298", "#c9a87a", 2.4) + [104, 196, 288].map((x) => `<circle cx="${x}" cy="322" r="1.8" fill="#6b4636"/>`).join("")),
      front: R(-4, 380, 398, 34, "#8a6a4a", 0, 2.6) + L("M-4,384 H394", "#a8845a", 2)
        + R(70, 386, 52, 9, "#8a8f98", 1, 1.4),
    };
  })();

  // ================= CHIPTUNE: Pixel Arcade =================
  // a pixel arcade stage at night: a blocky skyline whose windows blink on the beat, pixel stars and moon, two
  // arcade cabinets (our own, no brand) whose screen hearts hop on the beat, a pixel girder and a block stage front
  (function () {
    const SKY = "#161a36", B1 = "#252b58", B2 = "#2c336a", WIN0 = "#1c2046";
    const pix = (x, y, s, f) => `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${f}"/>`;
    const pstar = (x, y, f) => pix(x - 2, y - 7, 4, f) + pix(x - 7, y - 2, 4, f) + pix(x + 3, y - 2, 4, f) + pix(x - 2, y + 3, 4, f);
    // buildings: [x, width, top]
    const BLD = [[-4, 46, 210], [42, 38, 244], [80, 52, 188], [132, 40, 226], [172, 58, 200], [230, 36, 236], [266, 54, 192], [320, 34, 230], [354, 44, 204]];
    let blds = "", wa = "", wb = "", w0 = "";
    BLD.forEach(([x, w, top], i) => {
      blds += R(x, top, w, 380 - top, i % 2 ? B2 : B1, 0, 2.2) + R(x + w / 2 - 6, top - 8, 12, 8, i % 2 ? B2 : B1, 0, 2);
      for (let y = top + 10; y < 324; y += 14) for (let wx = x + 7; wx + 6 < x + w - 4; wx += 12) {
        const h = (wx * 7 + y * 13 + i * 5) % 10; const sq = pix(wx, y, 6, h < 2 ? "#c9a24e" : h < 4 ? "#6fb08a" : h < 5 ? "#c8708a" : WIN0);
        if (h < 5) { w0 += pix(wx, y, 6, WIN0); if (h % 2) wb += sq; else wa += sq; } else w0 += sq;
      }
    });
    const screenA = (x, y) => { let s = ""; ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"].forEach((row, r) => [...row].forEach((v, c) => { if (v === "1") s += pix(x + c * 4, y + r * 4, 4, "#ff9fb2"); })); return s; };
    const icon = (x, y, rows, f) => { let s = ""; rows.forEach((row, r) => [...row].forEach((v, c) => { if (v === "1") s += pix(x + c * 3, y + r * 3, 3, f); })); return s; };
    const NOTE = ["00110", "00101", "00100", "11100", "11100"], STAR = ["00100", "01110", "11111", "01110", "01010"];
    const cabinet = (x, body, trim, mark) => R(x, 230, 66, 150, body, 4, 2.4) + R(x - 3, 226, 72, 26, trim, 4, 2.2) + R(x + 22, 229, 22, 20, "#1c2046", 3, 1.4) + icon(x + 26, 232, mark, "#fff1dc")
      + R(x + 7, 258, 52, 46, BLK, 4, 2.2) + R(x + 12, 263, 42, 36, "#1c2046", 2, 1.4)
      + cls("jv-a", screenA(x + 19, 270)) + cls("jv-b", screenA(x + 19, 266))
      + P(`M${x - 2},318 L${x + 4},308 H${x + 62} L${x + 68},318 Z`, "#2e3a8a", 2.2)
      + L(`M${x + 18},312 V302`, INK, 3) + `<circle cx="${x + 18}" cy="300" r="4.4" fill="#ff7a6b" ${S(1.6)}/><circle cx="${x + 40}" cy="313" r="3.4" fill="#ffd45e" ${S(1.4)}/><circle cx="${x + 51}" cy="313" r="3.4" fill="#8fdc9a" ${S(1.4)}/>`
      + R(x + 14, 332, 38, 36, trim, 3, 2) + [0, 1, 2].map((k) => R(x + 20, 338 + k * 10, 26, 4, BLK, 1, 0)).join("");
    let moon = ""; ["0011100", "0111110", "1111111", "1111111", "1111111", "0111110", "0011100"].forEach((row, r) => [...row].forEach((v, c) => { if (v === "1" && !(c >= 4 && r >= 1 && r <= 4 && c - 4 < r)) moon += pix(300 + c * 6, 72 + r * 6, 6, "#e8d08a"); }));
    const back = R(0, 0, 390, 380, SKY, 0, 0)
      + cls("jv-a", pstar(60, 80, "#d9dde3") + pstar(170, 64, "#d9dde3") + pstar(240, 160, "#d9dde3") + pstar(28, 176, "#d9dde3"))
      + cls("jv-b", pstar(120, 120, "#ffd45e") + pstar(262, 92, "#ffd45e") + pstar(362, 150, "#ffd45e") + pstar(110, 170, "#ffd45e"))
      + moon + blds + w0 + cls("jv-a", wa) + cls("jv-b", wb)
      + R(-4, 324, 398, 56, "#1c2046", 0, 2.2)
      + `<g transform="translate(40 380) scale(.8) translate(-47 -380)">${cabinet(14, "#2c6e67", "#c9a24e", NOTE)}</g><g transform="translate(350 380) scale(.8) translate(-343 -380)">${cabinet(310, "#9a4e66", "#6fb08a", STAR)}</g>`;
    let blocks = ""; for (let x = -4, k = 0; x < 394; x += 26, k++) blocks += R(x, 380, 26, 17, "#2c6e67", 0, 2) + R(x - 13, 397, 26, 17, "#245a54", 0, 2);
    let gird = R(-4, 22, 398, 20, "#2e3a8a", 0, 2.4); for (let x = 6; x < 390; x += 24) gird += pix(x, 29, 6, "#8fdc9a");
    G.chiptune.venue = {
      drapes: false, valance: false, back, top: gird,
      board: `<g transform="translate(195 112)">${R(-78, -26, 156, 50, "#8fdc9a", 0, 2.4)}${R(-71, -19, 142, 36, "#1c2046", 0, 1.6)}${T(0, -6, "NOW PLAYING", 8.5, "#8fdc9a", { ls: 1.8, w: 800 })}${T(0, 11, "", 13, "#ffd45e", { id: "muJzName", w: 800 })}</g>`,
      riser: RISER("#2e3a8a", L("M92,309 H298", "#8fdc9a", 2.4) + [104, 130, 156, 182, 208, 234, 260, 286].map((x) => pix(x - 3, 318, 6, "#3a4aa0")).join("")),
      front: blocks + L("M-4,380 H394", INK, 3.4),
    };
  })();
  // ================= BALLADS: Lantern Roof Garden =================
  // a rooftop garden at night: a wooden pergola with vines, paper lanterns strung across (they glow on the beat),
  // the moon and the town's rooftops behind, planters with flowers, a few fireflies
  (function () {
    const SKY = "#262a4e", FAR = "#30345a", FAR2 = "#2b2f52", WOOD = "#8a6448", WOOD2 = "#6e4e3a", LEAF = "#3d6b5a", LEAF2 = "#4f8a6a";
    // a round paper lantern hanging at (x, y)
    const lantern = (x, y, r, f, sw = 1.8) => R(f1(x - r * .4), f1(y - r * .95), f1(r * .8), f1(r * .3), "#4a3a36", 1, 1.2)
      + `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f1(r * .82)}" fill="${f}" ${S(sw)}/>`
      + L(`M${f1(x - r * .45)},${f1(y - r * .72)} Q${f1(x - r * .8)},${y} ${f1(x - r * .45)},${f1(y + r * .72)} M${f1(x + r * .45)},${f1(y - r * .72)} Q${f1(x + r * .8)},${y} ${f1(x + r * .45)},${f1(y + r * .72)}`, "#c0705a", 1.1)
      + R(f1(x - r * .35), f1(y + r * .7), f1(r * .7), f1(r * .26), "#4a3a36", 1, 1.2);
    function lanterns(x0, y0, x1, y1, sag, n, r, layer) {
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + sag * 2;
      const at = (t) => [(1 - t) ** 2 * x0 + 2 * (1 - t) * t * mx + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * my + t * t * y1];
      let base = L(`M${x0},${y0} Q${mx},${my} ${x1},${y1}`, INK, 1.6), a = "", b = "";
      for (let i = 0; i < n; i++) {
        const [x, y] = at((i + 0.5) / n), cx = f1(x), cy = f1(y + r + 2);
        base += L(`M${cx},${f1(y)} V${f1(cy - r * .9)}`, INK, 1.3) + lantern(cx, cy, r, i % 2 ? "#a8604e" : "#a88a4e");
        const lit = lantern(cx, cy, r, i % 2 ? "#f09a70" : "#f0c860");
        if ((i + layer) % 2) b += lit; else a += lit;
      }
      return base + cls("jv-a", a) + cls("jv-b", b);
    }
    const stars = (ids) => ids.map(([x, y, r]) => spark(x, y, r, "#e8dcc0", 1.1)).join("");
    // the town's rooftops: [x, w, top]
    let roofs = "", wins = "";
    [[-6, 44, 236], [38, 40, 256], [104, 52, 230], [160, 40, 248], [206, 50, 226], [262, 36, 250], [300, 46, 238], [346, 50, 252]].forEach(([x, w, t], i) => {
      roofs += R(x, t, w, 300 - t, i % 2 ? FAR : FAR2, 0, 2);
      for (let y = t + 10; y < 290; y += 16) for (let wx = x + 8; wx + 7 < x + w - 4; wx += 14) if ((wx * 3 + y * 7 + i) % 5 === 0) wins += R(wx, y, 7, 8, "#a88a4e", 1, 0);
    });
    roofs += R(326, 196, 34, 30, FAR, 4, 2) + L("M330,226 L326,238 M356,226 L360,238 M343,226 V238", INK, 2.2) + P("M322,198 L343,184 L364,198 Z", FAR2, 2);   // a water tower
    // vines up a pergola post
    const vine = (x, y0, y1) => { let s = L(`M${x},${y0} C${x - 8},${y0 + 40} ${x + 8},${y0 + 80} ${x},${y0 + 120} S${x - 6},${y1 - 30} ${x},${y1}`, "#2c5143", 2.6);
      for (let y = y0 + 12, k = 0; y < y1; y += 22, k++) s += `<ellipse cx="${x + (k % 2 ? 6 : -6)}" cy="${y}" rx="6" ry="3.6" fill="${k % 3 ? LEAF2 : LEAF}" ${S(1.3)} transform="rotate(${k % 2 ? -30 : 30} ${x + (k % 2 ? 6 : -6)} ${y})"/>`;
      return s; };
    const flower = (x, y, f) => [0, 72, 144, 216, 288].map((a) => `<circle cx="${f1(x + 3.4 * Math.cos(a * Math.PI / 180))}" cy="${f1(y + 3.4 * Math.sin(a * Math.PI / 180))}" r="2.6" fill="${f}" ${S(1)}/>`).join("") + `<circle cx="${x}" cy="${y}" r="1.8" fill="#ffe08a" ${S(.8)}/>`;
    const bush = (x, y, w) => { let s = ""; for (let k = 0; k < 5; k++) s += `<circle cx="${f1(x + w * (k + .5) / 5)}" cy="${y - (k % 2 ? 8 : 2)}" r="${f1(w / 6.5 + (k % 2) * 2)}" fill="${k % 2 ? LEAF2 : LEAF}" ${S(1.6)}/>`; return s; };
    const planter = (x, w, fl) => bush(x + 2, 344, w - 4) + fl + R(x, 344, w, 36, WOOD, 3, 2.2) + L(`M${x + 4},356 H${x + w - 4}`, WOOD2, 1.6);
    const fl = (pts) => pts.map(([x, y, f]) => flower(x, y, f)).join("");
    const fern = (x, y) => [-50, -25, 0, 25, 50].map((a, k) => `<ellipse cx="${x}" cy="${y - 15}" rx="4" ry="15" fill="${k % 2 ? LEAF : LEAF2}" ${S(1.4)} transform="rotate(${a} ${x} ${y})"/>`).join("");
    const fireflies = (pts) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="#ffe08a" ${S(1.2)}/>`).join("");
    const back = R(0, 0, 390, 380, SKY, 0, 0)
      + cls("jv-tw", stars([[120, 70, 3.4], [276, 54, 3.8], [360, 120, 3.2], [40, 176, 3], [222, 112, 2.8]]))
      + P("M58,180 a17,17 0 1 0 18,24 a13,13 0 1 1 -18,-24 Z", "#f6e3b0", 2)
      + roofs + cls("jv-tw", wins)
      + R(-4, 290, 398, 90, "#4a3e52", 0, 2.2) + R(-4, 286, 398, 10, "#6a5a70", 3, 2.2)
      + R(4, 20, 18, 362, WOOD, 3, 2.4) + R(368, 20, 18, 362, WOOD, 3, 2.4) + vine(22, 60, 340) + vine(368, 80, 330)
      + lanterns(-6, 156, 196, 160, 10, 5, 9, 0) + lanterns(194, 160, 396, 156, 10, 5, 9, 1)
      + planter(24, 66, fl([[36, 334, "#ff9fb2"], [58, 328, "#fff1dc"], [78, 336, "#ff9fb2"]]))
      + fern(318, 346) + fern(340, 346)
      + planter(300, 66, fl([[352, 332, "#fff1dc"], [362, 338, "#ff9fb2"]]))
      + cls("jv-a", fireflies([[40, 302], [82, 270], [312, 296], [354, 266]])) + cls("jv-b", fireflies([[62, 286], [28, 254], [338, 282], [370, 300]]));
    const pot = (x, f1c, f2c) => P(`M${x - 13},366 H${x + 13} L${x + 10},382 H${x - 10} Z`, "#c0704a", 2) + R(x - 15, 362, 30, 6, "#d0805a", 2, 1.8)
      + bush(x - 14, 362, 28) + flower(x - 6, 352, f1c) + flower(x + 7, 354, f2c);
    G.ballad.venue = {
      drapes: false, valance: false, back,
      top: R(-4, 18, 398, 22, WOOD, 3, 2.4) + L("M8,29 H382", WOOD2, 1.8) + [60, 130, 195, 260, 330].map((x) => R(x - 5, 14, 10, 30, WOOD2, 2, 2)).join("")
        + lanterns(26, 42, 195, 42, 14, 6, 8, 0) + lanterns(195, 42, 364, 42, 14, 6, 8, 1),
      board: `<g transform="translate(195 112)">${L("M-46,-70 V-24 M46,-70 V-24", INK, 2.4)}${R(-74, -24, 148, 48, WOOD, 8, 2.4)}${T(0, -8, "UNDER THE MOON", 8.5, "#ffe0b0", { ls: 1.6, w: 800 })}${T(0, 12, "", 14, CRM, { id: "muJzName", w: 800 })}</g>`,
      riser: RISER(WOOD, L("M92,309 H298", "#c9a87a", 2.4) + L("M96,334 H294 M96,358 H294", WOOD2, 1.4)),
      front: R(-4, 380, 398, 34, WOOD2, 0, 2.6) + L("M-4,384 H394", WOOD, 2.4),
      over: pot(26, "#ff9fb2", "#fff1dc") + pot(364, "#fff1dc", "#ffe08a"),
    };
  })();

  // ================= LATIN: Sunset Plaza =================
  // a town plaza's bandstand at sunset: terracotta rooftops and arched windows, the sun going down, papel picado
  // strung across (it flutters on the beat), a scalloped bandstand canopy on painted posts, potted palms, painted tiles
  (function () {
    const SKY = "#6e3434", SKY2 = "#8e4636", SUN = "#d88a44", WALL = "#a86a52", WALL2 = "#8e5848", ROOF = "#b8503a", TC = "#c0663e", TC2 = "#9a4e32";
    const PP = ["#7fd3c8", "#ffd45e", "#ff9fb2", "#ffad5c", "#8fdc9a"];
    // one papel picado flag, cut-outs in the sky's colour
    const flag = (x, y, w, h, f, hole) => { const q = w / 4;
      return P(`M${x},${y} H${x + w} V${y + h - 4} L${f1(x + w - q / 2)},${y + h} L${f1(x + w - q)},${y + h - 4} L${f1(x + w - 1.5 * q)},${y + h} L${f1(x + w - 2 * q)},${y + h - 4} L${f1(x + q * 1.5)},${y + h} L${f1(x + q)},${y + h - 4} L${f1(x + q / 2)},${y + h} L${x},${y + h - 4} Z`, f, 1.5)
        + P(`M${f1(x + w / 2)},${f1(y + h * .28)} L${f1(x + w * .68)},${f1(y + h * .48)} L${f1(x + w / 2)},${f1(y + h * .68)} L${f1(x + w * .32)},${f1(y + h * .48)} Z`, hole, 0)
        + `<circle cx="${f1(x + w * .22)}" cy="${f1(y + h * .2)}" r="1.6" fill="${hole}"/><circle cx="${f1(x + w * .78)}" cy="${f1(y + h * .2)}" r="1.6" fill="${hole}"/><circle cx="${f1(x + w * .22)}" cy="${f1(y + h * .74)}" r="1.4" fill="${hole}"/><circle cx="${f1(x + w * .78)}" cy="${f1(y + h * .74)}" r="1.4" fill="${hole}"/>`; };
    function picado(x0, y0, x1, y1, sag, n, w, h, hole, k0 = 0) {
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + sag * 2;
      const at = (t) => [(1 - t) ** 2 * x0 + 2 * (1 - t) * t * mx + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * my + t * t * y1];
      let a = "", b = "";
      for (let i = 0; i < n; i++) {
        const [x, y] = at((i + 0.5) / n), cx = f1(x), cy = f1(y), f = PP[(i + k0) % PP.length], fg = flag(f1(cx - w / 2), cy, w, h, f, hole);
        a += `<g transform="rotate(${i % 2 ? -5 : 4} ${cx} ${cy})">${fg}</g>`; b += `<g transform="rotate(${i % 2 ? 4 : -5} ${cx} ${cy})">${fg}</g>`;
      }
      return cls("jv-a", a) + cls("jv-b", b) + L(`M${x0},${y0} Q${mx},${my} ${x1},${y1}`, INK, 1.6);
    }
    // a house with a terracotta roof and arched windows: [x, w, top]
    let town = "", lit = ["", ""];
    [[-10, 70, 222], [60, 56, 244], [118, 44, 232], [228, 48, 236], [276, 58, 246], [330, 70, 220]].forEach(([x, w, t], i) => {
      town += R(x, t, w, 320 - t, i % 2 ? WALL : WALL2, 0, 2.2) + P(`M${x - 5},${t + 2} L${x + w / 2},${t - 16} L${x + w + 5},${t + 2} Z`, ROOF, 2.2) + L(`M${x - 2},${t - 2} H${x + w + 2}`, TC2, 1.4);
      for (let wx = x + 10; wx + 12 < x + w - 4; wx += 22) { const wn = (yy, f) => P(`M${wx},${yy + 16} V${yy + 6} A6,6 0 0 1 ${wx + 12},${yy + 6} V${yy + 16} Z`, f, 1.6);
        town += wn(t + 16, "#4a2e36"); if ((wx + i) % 3 === 0) lit[(wx + i) % 2] += wn(t + 16, "#f0c060"); }
    });
    // a potted palm standing on the stage floor at x
    const leaf = (cx, cy, ang, len, f) => { const a = ang * Math.PI / 180, ex = cx + Math.cos(a) * len, ey = cy + Math.sin(a) * len + len * .22, px = -Math.sin(a), py = Math.cos(a), mx = (cx + ex) / 2, my = (cy + ey) / 2 - len * .12;
      return P(`M${f1(cx)},${f1(cy)} Q${f1(mx + px * 9)},${f1(my + py * 9 - 6)} ${f1(ex)},${f1(ey)} Q${f1(mx - px * 4)},${f1(my - py * 4)} ${f1(cx)},${f1(cy)} Z`, f, 1.8); };
    const palm = (x, top) => { const c = [x, top];
      return L(`M${x},346 C${x - 4},${top + 60} ${x + 5},${top + 30} ${x},${top}`, INK, 9) + L(`M${x},346 C${x - 4},${top + 60} ${x + 5},${top + 30} ${x},${top}`, "#a07a52", 5.4)
        + [[200, 44, "#3d7a56"], [230, 40, "#4f8a5a"], [320, 40, "#4f8a5a"], [345, 44, "#3d7a56"], [270, 30, "#5a9a62"], [160, 36, "#4f8a5a"], [20, 36, "#4f8a5a"]].map(([a, l, f]) => leaf(c[0], c[1], a, l, f)).join("")
        + P(`M${x - 17},350 H${x + 17} L${x + 13},380 H${x - 13} Z`, TC, 2.2) + R(x - 20, 344, 40, 9, "#d07a4e", 3, 2) + L(`M${x - 14},364 H${x + 14}`, TC2, 1.6); };
    const back = R(0, 0, 390, 380, SKY, 0, 0)
      + P("M-10,150 C60,140 120,156 195,146 C270,138 330,152 400,144 V320 H-10 Z", SKY2, 0)
      + `<circle cx="195" cy="262" r="32" fill="${SUN}" ${S(2.2)}/>`
      + P("M48,96 h30 a8,8 0 0 0 -10,-10 a10,10 0 0 0 -16,2 a7,7 0 0 0 -4,8 Z", "#c0707a", 1.6) + P("M300,74 h36 a8,8 0 0 0 -10,-10 a11,11 0 0 0 -18,2 a7,7 0 0 0 -8,8 Z", "#c0707a", 1.6)
      + town + cls("jv-a", lit[0]) + cls("jv-b", lit[1])
      + R(-4, 300, 398, 80, "#6b3e36", 0, 2.2) + R(-4, 296, 398, 9, "#d07a4e", 2, 2)
            + picado(-6, 150, 196, 156, 10, 7, 22, 26, SKY, 0) + picado(194, 156, 396, 150, 10, 7, 22, 26, SKY, 3)
      + palm(42, 232) + palm(350, 228);
    // the bandstand posts and the scalloped canopy
    const post = (x) => R(x, 40, 18, 342, "#d8c4a4", 3, 2.4) + R(x - 3, 40, 24, 12, TC, 3, 2.2) + R(x - 3, 370, 24, 12, TC, 3, 2.2) + L(`M${x + 9},60 V360`, "#b8a284", 1.6);
    let scal = `M-4,40 H394 V46`; for (let x = 394; x > -4; x -= 26) scal += ` A13,10 0 0 1 ${x - 26},46`; scal += " Z";
    let tiles = ""; for (let x = -4, k = 0; x < 394; x += 26, k++) tiles += R(x + 2, 386, 22, 22, "#f0dcc0", 2, 1.6) + P(`M${x + 13},${389} L${x + 20},397 L${x + 13},405 L${x + 6},397 Z`, k % 2 ? "#3a8f86" : "#4a6aa8", 1.2) + `<circle cx="${x + 13}" cy="397" r="2.2" fill="#ffd45e" ${S(.8)}/>`;
    G.latin.venue = {
      drapes: false, valance: false, back,
      top: post(4) + post(368) + R(-4, 16, 398, 26, ROOF, 3, 2.4) + P(scal, TC, 2.2) + L("M-4,27 H394", "#d07a4e", 2) + picado(22, 50, 195, 52, 8, 6, 18, 22, SKY, 1) + picado(195, 52, 368, 50, 8, 6, 18, 22, SKY, 4),
      board: `<g transform="translate(195 112)">${R(-76, -26, 152, 50, TC, 8, 2.4)}${R(-69, -19, 138, 36, "#f0dcc0", 5, 1.6)}${T(0, -6, "EN LA PLAZA", 8.5, TC2, { ls: 1.8, w: 800 })}${T(0, 11, "", 13, "#5b3b30", { id: "muJzName", w: 800 })}</g>`,
      riser: RISER(TC, L("M92,309 H298", "#ffd45e", 2.4) + L("M96,336 H294 M96,362 H294", TC2, 1.4)),
      front: R(-4, 380, 398, 34, TC2, 0, 2.6) + tiles,
    };
  })();

  // ================= ROCKABILLY: Comet Diner =================
  // a fifties diner stage: a teal wall over cherry panelling with a chrome rail, a sign in flat neon tubes, a
  // jukebox whose bubble tubes change colour on the beat, a soda counter with stools, an atomic clock, gold records
  (function () {
    const WALL = "#244448", PANEL = "#6a2430", CHR = "#cfd3da", CHR2 = "#9aa0aa", RED = "#b83a44";
    const tube = (d, c, w = 3) => L(d, INK, w + 2.6) + L(d, c, w);
    const jbox = (x) => {   // a jukebox 70 wide, standing on the floor at x
      const arch = (inset, top) => `M${x + inset},380 V${top + 34 - inset} A${35 - inset},${34 - inset} 0 0 1 ${x + 70 - inset},${top + 34 - inset} V380`;
      return P(arch(0, 226) + " Z", "#6e2430", 2.4) + L(arch(6, 226), INK, 7) + L(arch(6, 226), CHR2, 3.6)
        + L(arch(16, 226), INK, 8) + L(arch(16, 226), "#7a5a36", 4.6)
        + cls("jv-a", L(arch(16, 226), "#d8844a", 4.6)) + cls("jv-b", L(arch(16, 226), "#d8b45a", 4.6))
        + R(x + 22, 270, 26, 30, "#1e3436", 3, 1.8) + `<circle cx="${x + 30}" cy="292" r="9" fill="${BLK}" ${S(1.4)}/><circle cx="${x + 30}" cy="292" r="2.6" fill="#ff9fb2" ${S(.8)}/><circle cx="${x + 42}" cy="294" r="8" fill="${BLK}" ${S(1.4)}/>`
        + R(x + 22, 306, 26, 7, CHR, 2, 1.4) + [0, 1, 2, 3].map((k) => R(x + 24 + k * 6, 308, 4, 3, "#ff9fb2", .6, 0)).join("")
        + R(x + 22, 320, 26, 44, "#5a1e28", 3, 1.8) + [0, 1, 2].map((r) => [0, 1, 2].map((c) => `<circle cx="${x + 28 + c * 7}" cy="${330 + r * 11}" r="2" fill="${CHR2}"/>`).join("")).join("");
    };
    // an atomic starburst clock
    const clock = (x, y) => [0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const r = a % 90 ? 18 : 24, ex = f1(x + r * Math.cos(a * Math.PI / 180)), ey = f1(y + r * Math.sin(a * Math.PI / 180));
      return L(`M${x},${y} L${ex},${ey}`, INK, 3.6) + L(`M${x},${y} L${ex},${ey}`, "#c9a24e", 1.6) + `<circle cx="${ex}" cy="${ey}" r="2.6" fill="#ffd45e" ${S(1.2)}/>`; }).join("")
      + `<circle cx="${x}" cy="${y}" r="10" fill="#f0e2c8" ${S(2)}/>` + L(`M${x},${y} V${y - 7} M${x},${y} L${x + 5},${y + 2}`, INK, 1.8);
    const record = (x, y) => R(x - 20, y - 22, 40, 44, "#3a2a2e", 3, 2) + `<circle cx="${x}" cy="${y - 2}" r="14" fill="#e0b84e" ${S(1.6)}/><circle cx="${x}" cy="${y - 2}" r="9" fill="none" stroke="#b8902e" stroke-width="1.2"/><circle cx="${x}" cy="${y - 2}" r="3.4" fill="${RED}" ${S(1)}/>` + R(x - 12, y + 14, 24, 4, "#cfc0a0", 1, 0);
    const shake = (x) => P(`M${x - 8},284 H${x + 8} L${x + 5},308 H${x - 5} Z`, "#ffc0cc", 1.8) + `<ellipse cx="${x}" cy="283" rx="9" ry="4" fill="#fff1dc" ${S(1.6)}/>` + L(`M${x + 2},282 L${x + 6},266`, "#ff7a6b", 2.4) + `<circle cx="${x - 2}" cy="278" r="3" fill="${RED}" ${S(1.2)}/>` + R(x - 6, 308, 12, 4, CHR, 1, 1.2);
    const stool = (x) => L(`M${x},356 V378`, INK, 5) + L(`M${x},356 V378`, CHR, 2.6) + R(x - 10, 377, 20, 4, CHR, 2, 1.4) + R(x - 14, 344, 28, 12, RED, 6, 2.2) + L(`M${x - 10},349 H${x + 10}`, "#d8606a", 1.6);
    const back = R(0, 0, 390, 380, WALL, 0, 0) + R(-4, 248, 398, 132, PANEL, 0, 2.2) + R(-4, 243, 398, 7, CHR2, 3, 2.2)
      + record(46, 186) + clock(354, 212)
      + spark(98, 150, 5, "#8fdcc8", 1.2) + spark(296, 148, 5, "#8fdcc8", 1.2)
      + jbox(6)
      + R(294, 312, 100, 70, "#2e5a5e", 0, 2.2) + R(290, 306, 104, 9, CHR, 3, 2)
      + shake(318) + P("M346,306 C346,282 382,282 382,306 Z", "#d8e4e8", 1.8) + P("M352,306 L372,306 L364,296 Z", "#e0a05a", 1.4) + R(362, 278, 6, 5, CHR, 1.5, 1.2)
      + stool(322) + stool(372);
    // the neon sign, in flat tubes, over the beams (dims with the room at groove 0 and 1)
    const neon = `<g class="jv-name"><text x="186" y="192" font-size="27" font-weight="800" fill="none" stroke="${INK}" stroke-width="6" stroke-linejoin="round" text-anchor="middle" letter-spacing="3">COMET</text>`
      + `<text x="186" y="192" font-size="27" font-weight="800" fill="none" stroke="#ff9fb2" stroke-width="2.8" stroke-linejoin="round" text-anchor="middle" letter-spacing="3">COMET</text>`
      + tube("M268,170 L271,163 L274,170 L281,171 L276,176 L278,183 L271,179 L264,183 L266,176 L261,171 Z", "#ffe08a", 2.4)
      + cls("jv-a", tube("M282,176 Q298,186 312,182", "#8fdcc8", 2.6)) + cls("jv-b", tube("M282,176 Q300,190 320,188", "#ffe08a", 2.6)) + `</g>`;
    let lightsF = "", la = "", lb = "";
    for (let k = 0; k < 13; k++) { const x = 15 + k * 30; lightsF += `<circle cx="${x}" cy="399" r="4" fill="#5a2e36" ${S(1.4)}/>`; const l = `<circle cx="${x}" cy="399" r="4" fill="${k % 2 ? "#fff1dc" : "#ff9fb2"}" ${S(1.4)}/>`; if (k % 2) lb += l; else la += l; }
    G.rockabilly.venue = {
      drapes: false, valance: false, back,
      top: R(-4, 18, 398, 22, CHR, 3, 2.4) + L("M-4,30 H394", RED, 3) + neon,
      board: `<g transform="translate(195 112)">${R(-76, -26, 152, 50, CHR, 25, 2.4)}${R(-68, -19, 136, 36, "#1e3436", 18, 1.6)}${T(0, -6, "ON THE JUKEBOX", 8.5, "#8fdcc8", { ls: 1.6, w: 800 })}${T(0, 11, "", 13, "#ffc0cc", { id: "muJzName", w: 800 })}</g>`,
      riser: RISER("#8a5c40", L("M92,309 H298", CHR, 2.6) + [104, 150, 196, 242, 288].map((x) => `<circle cx="${x}" cy="320" r="2.2" fill="${CHR}" ${S(1)}/>`).join("")),
      front: R(-4, 380, 398, 34, "#6e4a34", 0, 2.6) + L("M-4,384 H394", CHR, 3.4) + lightsF + cls("jv-a", la) + cls("jv-b", lb),
    };
  })();

  // ================= METALCORE: The Steel Yard =================
  // a cold warehouse gig: riveted steel columns and a beam, tall factory windows with moonlit panes, cool blue LED
  // bars that flash on the beat, road cases, an extractor fan whose blades turn on the beat, a crowd barrier, and
  // cold smoke jets at groove 4
  (function () {
    const WALL = "#1a2030", STL = "#4a5466", STL2 = "#3a4252", PANE = "#1e3a4e", PANE2 = "#2e5a6e", RUST = "#9a5a3a", BLU = "#5ab0f0", ICE = "#a8e4f4";
    const column = (x) => R(x, -4, 26, 388, RUST, 0, 2.4) + R(x + 8, -4, 10, 388, "#7a4630", 0, 0) + L(`M${x + 8},-4 V384 M${x + 18},-4 V384`, INK, 1.6)
      + [60, 140, 220, 300].map((y) => `<circle cx="${x + 4}" cy="${y}" r="1.8" fill="#c08a5a"/><circle cx="${x + 22}" cy="${y}" r="1.8" fill="#c08a5a"/>`).join("");
    const win = (x, y, w, h, cols, rows) => { let s = R(x, y, w, h, STL2, 2, 2.4); const pw = (w - 6) / cols, ph = (h - 6) / rows;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) s += R(f1(x + 3 + c * pw + 1.5), f1(y + 3 + r * ph + 1.5), f1(pw - 3), f1(ph - 3), (c * 5 + r * 3) % 7 === 1 ? PANE2 : PANE, 1, 0);
      return s; };
    const ledbar = (x, y, n, k0) => { let s = R(x, y, n * 12 + 4, 10, BLK, 2, 2), a = "", b = ""; for (let i = 0; i < n; i++) { s += R(x + 3 + i * 12, y + 2.5, 10, 5, "#2a3a5a", 1, 0); const c = R(x + 3 + i * 12, y + 2.5, 10, 5, (i + k0) % 2 ? ICE : BLU, 1, 0); if ((i + k0) % 2) b += c; else a += c; } return s + cls("jv-a", a) + cls("jv-b", b); };
    const rcase = (x, y, w, h) => R(x, y, w, h, "#262a34", 3, 2.2) + [[x, y], [x + w - 8, y], [x, y + h - 8], [x + w - 8, y + h - 8]].map(([cx, cy]) => R(cx, cy, 8, 8, "#8a94a6", 1.5, 1.2)).join("") + R(x + w / 2 - 9, y + h / 2 - 3, 18, 6, "#8a94a6", 2, 1.2);
    const blades = (x, y, r, a0) => [0, 90, 180, 270].map((a) => `<path d="M${x},${y} Q${f1(x + r * .9 * Math.cos((a + a0 - 30) * Math.PI / 180))},${f1(y + r * .9 * Math.sin((a + a0 - 30) * Math.PI / 180))} ${f1(x + r * Math.cos((a + a0) * Math.PI / 180))},${f1(y + r * Math.sin((a + a0) * Math.PI / 180))} Q${f1(x + r * .5 * Math.cos((a + a0 + 20) * Math.PI / 180))},${f1(y + r * .5 * Math.sin((a + a0 + 20) * Math.PI / 180))} ${x},${y} Z" fill="#6a7486" ${S(1.6)}/>`).join("");
    const fan = (x, y) => `<circle cx="${x}" cy="${y}" r="26" fill="${STL2}" ${S(2.4)}/><circle cx="${x}" cy="${y}" r="21" fill="#141a26" ${S(1.6)}/>` + cls("jv-a", blades(x, y, 19, 0)) + cls("jv-b", blades(x, y, 19, 45)) + `<circle cx="${x}" cy="${y}" r="4" fill="#8a94a6" ${S(1.4)}/>`;
    const brace = (x0, x1, y0, y1) => L(`M${x0},${y0} L${x1},${y1} M${x0},${y1} L${x1},${y0}`, INK, 6.4) + L(`M${x0},${y0} L${x1},${y1} M${x0},${y1} L${x1},${y0}`, RUST, 3.4);
    const back = R(0, 0, 390, 380, WALL, 0, 0)
      + win(118, 52, 154, 88, 6, 3)
      + win(30, 96, 58, 128, 3, 5) + ledbar(30, 230, 5, 0)
      + brace(26, 92, 248, 304) + brace(298, 364, 248, 304)
      + fan(330, 174) + ledbar(302, 212, 5, 1)
      + rcase(28, 316, 62, 64) + rcase(36, 292, 46, 24) + R(48, 280, 22, 12, BLK, 2, 1.8) + cls("jv-a", R(52, 283, 14, 6, ICE, 1, 1)) + cls("jv-b", R(52, 283, 14, 6, BLU, 1, 1))
      + R(302, 322, 32, 58, RUST, 3, 2.2) + L("M302,338 H334 M302,364 H334", "#7a4630", 2.2)
      + rcase(336, 330, 30, 50)
      + column(0) + column(364);
    // a cold-spark fountain: a box on the floor and sparks thrown up from it
    const sparks = (x, k) => R(x - 10, 370, 20, 12, BLK, 2, 2) + R(x - 4, 366, 8, 5, "#8a94a6", 1, 1.4)
      + [[0, 14, 5], [-4, 30, 4.6], [4, 46, 4.4], [-3, 62, 4], [5, 78, 3.6], [-6, 94, 3.4], [2, 110, 3]].map(([dx, dy, r], i) => spark(x + (k ? -dx : dx), 364 - dy - (k ? 8 : 0), r, i % 2 ? ICE : "#e8f4f8", 1.3)).join("");
    G.metalcore.venue = {
      drapes: false, valance: false, back,
      top: R(-4, 18, 398, 24, RUST, 0, 2.4) + L("M-4,23 H394 M-4,37 H394", INK, 1.6) + [20, 70, 120, 170, 220, 270, 320, 370].map((x) => `<circle cx="${x}" cy="30" r="2" fill="#8a94a6"/>`).join("")
        + ledbar(130, 40, 11, 0)
        + `<text class="jv-name" x="195" y="197" font-size="23" font-weight="800" fill="#a8d8f0" stroke="${INK}" stroke-width="3.4" paint-order="stroke" stroke-linejoin="round" text-anchor="middle" letter-spacing="1.5">HOLLOW HALO</text>`,
      board: `<g transform="translate(195 112)">${L("M-56,-72 V-26 M56,-72 V-26", "#8a94a6", 2)}${R(-78, -26, 156, 50, BLK, 4, 2.4)}${R(-71, -19, 142, 36, "#141a26", 2, 1.6)}${T(0, -6, "NOW PLAYING", 8.5, BLU, { ls: 1.8, w: 800 })}${T(0, 11, "", 13, ICE, { id: "muJzName", w: 800 })}</g>`,
      riser: RISER("#2a303c", L("M92,309 H298", "#8a94a6", 2.4) + [104, 150, 196, 242, 288].map((x) => `<circle cx="${x}" cy="318" r="2" fill="#8a94a6" ${S(1)}/>`).join("")),
      front: R(-4, 380, 398, 34, "#202634", 0, 2.6) + L("M-4,383 H394", "#6a7486", 3),
      // the crowd barrier along the front, and cold smoke at groove 4
      over: R(-4, 386, 398, 16, "#3a4252", 0, 2.4) + L("M-4,388 H394", "#a8b0be", 3) + [6, 54, 102, 150, 198, 246, 294, 342, 390].map((x) => R(x - 3, 386, 6, 22, "#8a94a6", 1, 1.6)).join("")
        + cls("jv-g4", cls("jv-a", sparks(40, 0) + sparks(350, 1)) + cls("jv-b", sparks(40, 1) + sparks(350, 0))),
    };
  })();

  // ================= POP: Studio Seven =================
  // a TV studio show: a chunky LED arch whose cells chase mint, butter and coral on the beat, a flat light grid
  // overhead, a camera crane and a pedestal camera, an ON AIR light, the studio screen for the song name
  (function () {
    const WALL = "#1e2a44", CELL0 = "#24384a", MINT = "#8fdcc8", BUT = "#ffd45e", CORAL = "#ff9a7a", CAM = "#2a303e";
    // the arch: square cells along a portal (two posts and an elliptical top)
    const pts = []; for (let y = 366; y > 128; y -= 21) pts.push([14, y]);
    for (let t = 0; t <= 1.0001; t += 1 / 18) { const a = Math.PI * (1 - t); pts.push([f1(195 + 181 * Math.cos(a)), f1(128 - 98 * Math.sin(a))]); }
    for (let y = 128 + 21; y <= 370; y += 21) pts.push([376, y]);
    let arch = "", aa = "", ab = ""; const CS = [MINT, BUT, CORAL];
    pts.forEach(([x, y], i) => { arch += R(f1(x - 7), f1(y - 7), 14, 14, CELL0, 3, 1.6); const c = R(f1(x - 7), f1(y - 7), 14, 14, CS[Math.floor(i / 2) % 3], 2.4, 1.6); if (i % 2) ab += c; else aa += c; });
    const archBand = L(`M14,380 V128 A181,98 0 0 1 376,128 V380`, INK, 24) + L(`M14,380 V128 A181,98 0 0 1 376,128 V380`, "#3a4668", 20);
    // a camera crane at the left, a pedestal camera at the right
    const camL = R(20, 362, 60, 14, "#3a4252", 3, 2) + `<circle cx="30" cy="378" r="4" fill="${BLK}" ${S(1.2)}/><circle cx="70" cy="378" r="4" fill="${BLK}" ${S(1.2)}/>`
      + R(46, 246, 8, 118, "#8a94a6", 2, 2) + L("M12,276 L92,214", INK, 8) + L("M12,276 L92,214", "#6a7486", 4.4) + R(4, 270, 18, 20, "#3a4252", 3, 2) + `<circle cx="50" cy="245" r="5" fill="#8a94a6" ${S(1.6)}/>`
      + R(76, 196, 30, 22, CAM, 4, 2) + L("M80,212 H100", MINT, 2) + R(104, 200, 9, 14, "#3a4252", 2, 1.6) + R(82, 190, 12, 6, CAM, 2, 1.4) + cls("jv-tw", `<circle cx="84" cy="207" r="3" fill="#ff6a5a" ${S(1)}/>`);
    const camR = L("M343,300 L322,378 M343,300 L364,378 M343,300 V378", INK, 5) + L("M343,300 L322,378 M343,300 L364,378 M343,300 V378", "#8a94a6", 2.4) + R(326, 372, 34, 6, "#3a4252", 2, 1.4)
      + R(318, 258, 50, 40, CAM, 5, 2.2) + L("M324,290 H362", MINT, 2.4) + R(302, 264, 18, 28, "#3a4252", 3, 2) + `<ellipse cx="302" cy="278" rx="4" ry="10" fill="#4a6aa8" ${S(1.4)}/>` + R(332, 246, 26, 12, "#3a4252", 3, 1.8) + L("M366,272 L382,268 M366,286 L382,290", INK, 3)
      + cls("jv-tw", `<circle cx="360" cy="266" r="3.2" fill="#ff6a5a" ${S(1)}/>`);
    const onair = R(296, 156, 64, 28, "#8a3034", 5, 2.2) + T(328, 175, "ON AIR", 13, "#c87a6a", { w: 800, ls: 1 }) + cls("jv-a", T(328, 175, "ON AIR", 13, "#ffd0b8", { w: 800, ls: 1 }));
    const burst = (x, y, r, f) => P([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => { const a = (k * 36 - 90) * Math.PI / 180, rr = k % 2 ? r * .5 : r; return `${k ? "L" : "M"}${f1(x + rr * Math.cos(a))},${f1(y + rr * Math.sin(a))}`; }).join(" ") + " Z", f, 1.8);
    const back = R(0, 0, 390, 380, WALL, 0, 0)
      + cls("jv-a", burst(62, 120, 12, "#3a4a78") + burst(330, 110, 9, "#3a4a78")) + cls("jv-b", burst(62, 120, 8, "#4a5a8a") + burst(330, 110, 13, "#4a5a8a"))
      + R(-4, 316, 398, 64, "#26324e", 0, 2.2) + L("M-4,316 H394", "#3a4668", 2)
      + camR + onair;
    // the flat light grid overhead
    let grid = R(-4, 14, 398, 6, "#8a94a6", 1.5, 1.8) + R(-4, 38, 398, 6, "#8a94a6", 1.5, 1.8), ga = "", gb = "";
    for (let x = 0; x <= 390; x += 39) grid += R(x - 2, 14, 4, 30, "#8a94a6", 1, 1.4);
    for (let k = 0; k < 10; k++) { const x = 19.5 + k * 39; grid += `<circle cx="${x}" cy="29" r="5.4" fill="#4a5470" ${S(1.4)}/>`; const l = `<circle cx="${x}" cy="29" r="5.4" fill="${k % 2 ? BUT : "#fff1dc"}" ${S(1.4)}/>`; if (k % 2) gb += l; else ga += l; }
    let cellsF = "", fa = "", fb = "";
    for (let k = 0; k < 20; k++) { const x = 4 + k * 20; cellsF += R(x, 386, 12, 8, CELL0, 2, 1.4); const c = R(x, 386, 12, 8, CS[Math.floor(k / 2) % 3], 2.4, 1.4); if (k % 2) fb += c; else fa += c; }
    G.pop.venue = {
      drapes: false, valance: false, back,
      // (the crane camera sits over the beams, clear of the band, so the light never washes it out)
      top: camL + archBand + arch + cls("jv-a", aa) + cls("jv-b", ab) + grid + cls("jv-a", ga) + cls("jv-b", gb)
        + `<text class="jv-name" x="195" y="197" font-size="23" font-weight="800" fill="#ffd45e" stroke="${INK}" stroke-width="3.4" paint-order="stroke" stroke-linejoin="round" text-anchor="middle" letter-spacing="1.5">GLITTER PAWS</text>`,
      board: `<g transform="translate(195 112)">${R(-80, -28, 160, 54, "#3a4252", 6, 2.4)}${R(-72, -21, 144, 40, "#141c30", 3, 1.6)}${T(0, -7, "LIVE IN STUDIO", 8.5, MINT, { ls: 1.8, w: 800 })}${T(0, 11, "", 13, BUT, { id: "muJzName", w: 800 })}</g>`,
      riser: RISER("#2e6e7a", L("M92,309 H298", MINT, 2.4) + L("M96,340 H294", "#285e68", 1.6)),
      front: R(-4, 380, 398, 34, "#25304e", 0, 2.6) + L("M-4,384 H394", "#8a94a6", 2.4) + cellsF + cls("jv-a", fa) + cls("jv-b", fb),
    };
  })();
})();
